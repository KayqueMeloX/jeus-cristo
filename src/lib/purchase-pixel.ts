/** Browser-side Meta Pixel Purchase, deduplicated with the Mundpay webhook CAPI event via eventID. */
const FIRED_KEY = "fs_purchase_fired";
/** Params Mundpay (or our redirects) may carry the order id in; first match wins. */
const ORDER_ID_PARAMS = ["order_id", "orderId", "transaction_id", "sale_id", "id"] as const;

export interface PurchasePixelPayload {
  eventId: string;
  value: number;
  currency: string;
}

/** Builds the payload from the thank-you URL, or null when this is not a confirmed purchase. */
export function purchasePayloadFromSearch(search: string, fallbackValue?: string | null): PurchasePixelPayload | null {
  const p = new URLSearchParams(search);
  const orderId = ORDER_ID_PARAMS.map((k) => p.get(k)).find((v): v is string => !!v);
  // A redirect carrying an order id is a confirmed purchase even without paid=true.
  if (p.get("paid") !== "true" && !orderId) return null;
  // Amount from the URL, else the seed the buyer chose on /offer.
  const value = Number(p.get("amt") ?? p.get("value") ?? fallbackValue ?? "");
  if (!Number.isFinite(value) || value <= 0) return null;
  // Without an order id, a stable per-amount id still blocks refresh duplicates on this device.
  const eventId = orderId ?? `web-${value}-${p.get("email") ?? "anon"}`;
  return { eventId, value, currency: (p.get("currency") ?? "USD").toUpperCase() };
}

/** Fires Purchase once per eventId on this device; returns true when it fired. */
export function firePurchasePixel(search: string, storage: Pick<Storage, "getItem" | "setItem">, fbq: unknown): boolean {
  let fallback: string | null = null;
  try { fallback = storage.getItem("faith_selected_seed"); } catch { fallback = null; }
  const payload = purchasePayloadFromSearch(search, fallback);
  if (!payload || typeof fbq !== "function") return false;
  let fired: string[] = [];
  try { fired = JSON.parse(storage.getItem(FIRED_KEY) ?? "[]") as string[]; } catch { fired = []; }
  if (fired.includes(payload.eventId)) return false;
  (fbq as (...a: unknown[]) => void)("track", "Purchase", { value: payload.value, currency: payload.currency, content_type: "product" }, { eventID: payload.eventId });
  try { storage.setItem(FIRED_KEY, JSON.stringify([...fired, payload.eventId].slice(-20))); } catch { /* storage unavailable */ }
  return true;
}
