import type { MundpaySale } from "./mundpay";
import {
  applyMundpayUtmFallback,
  extractMundpayUtms,
  hasUsableMundpayUtms,
  MUNDPAY_UTM_LOOKBACK_MS,
  type MundpayUtmOrigin,
  type MundpayUtms,
} from "./mundpay-utms";

type UtmRow = {
  order_id: string;
  email: string;
  utm_source: string | null;
  utm_campaign: string | null;
  utm_medium: string | null;
  utm_content: string | null;
  utm_term: string | null;
  src: string | null;
  sck: string | null;
};

function rowUtms(row: UtmRow): MundpayUtms {
  return extractMundpayUtms({
    ...(row.utm_source ? { utm_source: row.utm_source } : {}),
    ...(row.utm_campaign ? { utm_campaign: row.utm_campaign } : {}),
    ...(row.utm_medium ? { utm_medium: row.utm_medium } : {}),
    ...(row.utm_content ? { utm_content: row.utm_content } : {}),
    ...(row.utm_term ? { utm_term: row.utm_term } : {}),
    ...(row.src ? { src: row.src } : {}),
    ...(row.sck ? { sck: row.sck } : {}),
  });
}

async function utmTable() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as {
    from: (table: string) => {
      select: (columns: string) => {
        eq: (
          column: string,
          value: string,
        ) => {
          maybeSingle: () => Promise<{ data: UtmRow | null; error: { code: string } | null }>;
          gte: (
            column: string,
            value: string,
          ) => {
            order: (
              column: string,
              options: { ascending: boolean },
            ) => {
              limit: (
                count: number,
              ) => Promise<{ data: UtmRow[] | null; error: { code: string } | null }>;
            };
          };
        };
      };
      upsert: (
        row: Record<string, unknown>,
        options: { onConflict: string },
      ) => Promise<{ error: { code: string } | null }>;
    };
  };
}

/**
 * Saves UTMs from every Mundpay postback. Empty/N/A events never wipe UTMs
 * already stored for the same order. Never throws: a sale is not blocked.
 */
export async function persistMundpayOrderUtms(
  sale: Pick<MundpaySale, "orderId" | "email" | "status" | "tracking">,
): Promise<void> {
  const orderId = sale.orderId.trim();
  const email = sale.email.trim().toLowerCase();
  if (!orderId || orderId.length > 100 || !email) return;
  try {
    const db = await utmTable();
    const incoming = extractMundpayUtms(sale.tracking);
    const incomingUsable = hasUsableMundpayUtms(incoming);
    const { data: existing } = await db
      .from("mundpay_order_utms")
      .select(
        "order_id, email, utm_source, utm_campaign, utm_medium, utm_content, utm_term, src, sck",
      )
      .eq("order_id", orderId)
      .maybeSingle();
    const keepExisting = Boolean(
      !incomingUsable && existing && hasUsableMundpayUtms(rowUtms(existing)),
    );
    const utms = keepExisting && existing ? rowUtms(existing) : incoming;
    const { error } = await db.from("mundpay_order_utms").upsert(
      {
        order_id: orderId,
        email,
        status: sale.status.slice(0, 40),
        utm_source: utms.utm_source ?? null,
        utm_campaign: utms.utm_campaign ?? null,
        utm_medium: utms.utm_medium ?? null,
        utm_content: utms.utm_content ?? null,
        utm_term: utms.utm_term ?? null,
        src: utms.src ?? null,
        sck: utms.sck ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "order_id" },
    );
    if (error) console.error("[mundpay] utm persist failed", error.code);
  } catch (error) {
    console.error(
      "[mundpay] utm persist failed",
      error instanceof Error ? error.message : "Unknown failure",
    );
  }
}

/**
 * Paid orders with no usable UTMs reuse the buyer's most recent stored UTMs
 * from the last 30 days. Lookup failures leave the order unchanged.
 */
export async function resolveMundpayPaidTracking(
  sale: Pick<MundpaySale, "orderId" | "email" | "tracking">,
  now = Date.now(),
): Promise<{ tracking: Record<string, string>; origin: MundpayUtmOrigin }> {
  if (hasUsableMundpayUtms(sale.tracking)) {
    return { tracking: { ...sale.tracking }, origin: { kind: "original" } };
  }
  const email = sale.email.trim().toLowerCase();
  if (!email) return { tracking: { ...sale.tracking }, origin: { kind: "none" } };
  try {
    const db = await utmTable();
    const { data, error } = await db
      .from("mundpay_order_utms")
      .select(
        "order_id, email, utm_source, utm_campaign, utm_medium, utm_content, utm_term, src, sck",
      )
      .eq("email", email)
      .gte("updated_at", new Date(now - MUNDPAY_UTM_LOOKBACK_MS).toISOString())
      .order("updated_at", { ascending: false })
      .limit(20);
    if (error || !data) return { tracking: { ...sale.tracking }, origin: { kind: "none" } };
    const match = data.find((row) => hasUsableMundpayUtms(rowUtms(row)));
    if (!match) return { tracking: { ...sale.tracking }, origin: { kind: "none" } };
    return {
      tracking: applyMundpayUtmFallback(sale.tracking, rowUtms(match)),
      origin: { kind: "fallback", orderId: match.order_id },
    };
  } catch (error) {
    console.error(
      "[mundpay] utm fallback failed",
      error instanceof Error ? error.message : "Unknown failure",
    );
    return { tracking: { ...sale.tracking }, origin: { kind: "none" } };
  }
}
