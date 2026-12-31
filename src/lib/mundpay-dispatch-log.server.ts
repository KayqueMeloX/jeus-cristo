/** Records each access email, recovery email and UTMify forward. Never throws. */

export type MundpayDispatchChannel = "access_email" | "recovery_email" | "utmify";

export interface MundpayDispatchResult {
  orderId: string;
  channel: MundpayDispatchChannel;
  ok: boolean;
  statusCode?: number | null;
  message?: string | null;
}

export async function recordMundpayDispatch(result: MundpayDispatchResult): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        insert: (row: Record<string, unknown>) => Promise<{ error: { code: string } | null }>;
      };
    };
    const { error } = await db.from("mundpay_dispatch_results").insert({
      order_id: result.orderId,
      channel: result.channel,
      ok: result.ok,
      status_code: result.statusCode ?? null,
      message: result.message ? result.message.slice(0, 300) : null,
    });
    if (error) console.error("[mundpay] dispatch log failed", error.code);
  } catch (error) {
    console.error(
      "[mundpay] dispatch log failed",
      error instanceof Error ? error.message : "Unknown failure",
    );
  }
}
