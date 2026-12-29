import { z } from "zod";

// Mundpay sends null for absent optional fields, so secondary fields accept null or undefined.
const cents = z.union([z.number(), z.string().regex(/^\d+(?:\.\d+)?$/)])
  .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0);
/** Numbers become strings so numeric Mundpay ids, skus and phones are accepted. */
const text = (max: number) => z.preprocess((value) => {
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return value;
}, z.string().max(max).nullish());

const offerSchema = z.object({
  id: text(100),
  name: z.string().max(500).nullish(),
  price: cents.nullish(),
  type: z.string().max(40).nullish(),
  sku: text(100),
}).passthrough();

/** Nested tracking values stay rejected. Numeric scalars are stored as short strings. */
function trackingInput(value: unknown): unknown {
  if (value == null || typeof value !== "object" || Array.isArray(value)) return value;
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (item == null) out[key] = null;
    else if (typeof item === "number" || typeof item === "boolean") out[key] = String(item);
    else out[key] = item;
  }
  return out;
}

const LINE_ITEM_KEYS = ["offers", "items", "products", "offer_bumps", "order_bumps", "bumps", "orderBumps"] as const;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function clip(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

function coerceText(value: unknown, max: number): string | null | undefined {
  if (value == null) return value;
  if (typeof value === "number" || typeof value === "boolean") return clip(String(value), max);
  if (typeof value === "string") return clip(value, max);
  const rec = asRecord(value);
  if (!rec) return undefined;
  for (const key of ["name", "title", "en", "pt", "label"] as const) {
    const nested = rec[key];
    if (typeof nested === "string" && nested.trim()) return clip(nested, max);
  }
  return undefined;
}

/** Accepts cents, dollar strings and Mundpay formatted prices so a bump never fails the sale. */
function coercePrice(value: unknown): unknown {
  if (value == null || typeof value === "number") return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d+(?:\.\d+)?$/.test(trimmed)) return trimmed;
    const normalized = trimmed.replace(/,/g, ".");
    const match = normalized.match(/\d+(?:\.\d+)?/);
    return match?.[0] ?? value;
  }
  const rec = asRecord(value);
  if (!rec) return value;
  return coercePrice(rec["amount"] ?? rec["value"] ?? rec["price"] ?? rec["total"] ?? rec["unit_price"]);
}

function normalizeOffer(value: unknown): unknown {
  if (typeof value === "string" && value.trim()) return { name: clip(value.trim(), 500) };
  const rec = asRecord(value);
  if (!rec) return value;
  const nested = asRecord(rec["offer"] ?? rec["product"] ?? rec["plan"]) ?? {};
  return {
    ...rec,
    id: coerceText(rec["id"] ?? nested["id"], 100),
    name: coerceText(rec["name"] ?? rec["title"] ?? rec["product_name"] ?? rec["offer_name"] ?? nested["name"] ?? nested["title"], 500),
    price: coercePrice(rec["price"] ?? rec["amount"] ?? rec["unit_price"] ?? rec["value"] ?? rec["total"] ?? nested["price"] ?? nested["amount"]),
    type: coerceText(rec["type"] ?? rec["role"] ?? rec["offer_type"], 40),
    sku: coerceText(rec["sku"] ?? nested["sku"], 100),
  };
}

/** Turns any Mundpay line-item collection into an array of offer objects. */
function offerList(value: unknown): unknown[] {
  if (value == null) return [];
  if (Array.isArray(value)) return value.map(normalizeOffer);
  if (typeof value === "string" && value.trim()) return [normalizeOffer(value)];
  const rec = asRecord(value);
  if (!rec) return [];
  for (const key of LINE_ITEM_KEYS) {
    if (key in rec) {
      const nested = offerList(rec[key]);
      if (nested.length) return nested;
    }
  }
  if (["id", "name", "title", "price", "amount", "type", "sku", "offer", "product", "plan"].some((key) => key in rec)) {
    return [normalizeOffer(rec)];
  }
  const mapped = Object.values(rec);
  if (mapped.length && mapped.every((item) => item && typeof item === "object")) return mapped.map(normalizeOffer);
  return [];
}

/**
 * Mundpay may put the kit in `offers` and the bumps in `offer_bumps` / `items`,
 * or send `offers` as a single object. Collect every line item before validation
 * so a two-bump paid order is never rejected as an invalid payload.
 */
function normalizeSaleLineItems(value: unknown): unknown {
  const rec = asRecord(value);
  if (!rec) return value;
  const collected: unknown[] = [];
  const seen = new Set<string>();
  for (const key of LINE_ITEM_KEYS) {
    for (const offer of offerList(rec[key])) {
      const stamp = JSON.stringify(offer);
      if (seen.has(stamp)) continue;
      seen.add(stamp);
      collected.push(offer);
    }
  }
  return collected.length ? { ...rec, offers: collected } : { ...rec, offers: rec["offers"] == null ? rec["offers"] : offerList(rec["offers"]) };
}

const saleSchema = z.preprocess(normalizeSaleLineItems, z.object({
  id: z.preprocess((value) => {
    const textValue = typeof value === "number" || typeof value === "boolean" ? String(value) : value;
    return typeof textValue === "string" ? textValue.trim() : textValue;
  }, z.string().min(1).max(100)),
  status: z.string().max(60).nullish(),
  event_type: z.string().max(60).nullish(),
  amount: cents.nullish(),
  currency: z.string().regex(/^[A-Za-z]{3}$/).nullish(),
  customer: z.object({
    email: z.string().trim().email().max(254),
    name: z.string().max(200).nullish(),
    phone: text(50),
  }).passthrough(),
  offers: z.array(offerSchema).max(30).nullish().transform((value) => value ?? []),
  tracking: z.preprocess(trackingInput, z.record(z.union([z.string().max(2000), z.null()])).nullish()),
}).passthrough());

/** Accept the documented flat payload and the previously supported data envelope. */
export const mundpayWebhookSchema = z.union([
  saleSchema.refine((body) => Boolean(body.status || body.event_type)),
  z.object({ event: z.string().max(60).nullish(), data: saleSchema })
    .refine((body) => Boolean(body.data.status || body.data.event_type || body.event)),
]);

/**
 * Mundpay offers no signing secret. When MUNDPAY_WEBHOOK_SECRET is configured the
 * ?token= URL credential is enforced; otherwise the strictly validated payload is accepted.
 */
export async function authorizeMundpayWebhook(
  request: Request,
  secret: string | undefined,
): Promise<Response | null> {
  if (!secret) return null;
  const supplied = new URL(request.url).searchParams.get("token");
  if (!supplied || supplied.length > 512) {
    return new Response("Unauthorized", { status: 401 });
  }
  // Compare fixed-length digests without an early mismatch exit.
  const encoder = new TextEncoder();
  const [expected, actual] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(secret)),
    crypto.subtle.digest("SHA-256", encoder.encode(supplied)),
  ]);
  const expectedBytes = new Uint8Array(expected);
  const actualBytes = new Uint8Array(actual);
  let difference = 0;
  for (let i = 0; i < expectedBytes.length; i += 1) {
    difference |= (expectedBytes[i] ?? 0) ^ (actualBytes[i] ?? 0);
  }
  return difference === 0 ? null : new Response("Unauthorized", { status: 401 });
}
