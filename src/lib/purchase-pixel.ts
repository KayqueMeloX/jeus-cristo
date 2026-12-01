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
export function purchasePayloadFromSearch(search: string): PurchasePixelPayload | null {
  const p = new URLSearchParams(search);
  if (p.get("paid") !== "true") return null;
  const value = Number(p.get("amt") ?? "");
  if (!Number.isFinite(value) || value <= 0) return null;
  const orderId = ORDER_ID_PARAMS.map((k) => p.get(k)).find((v): v is string => !!v);
  // Without an order id, a stable per-amount id still blocks refresh duplicates on this device.
  const eventId = orderId ?? `web-${value}-${p.get("email") ?? "anon"}`;
  return { eventId, value, currency: (p.get("currency") ?? "USD").toUpperCase() };
}

/** Fires Purchase once per eventId on this device; returns true when it fired. */
export function firePurchasePixel(search: string, storage: Pick<Storage, "getItem" | "setItem">, fbq: unknown): boolean {
  const payload = purchasePayloadFromSearch(search);
  if (!payload || typeof fbq !== "function") return false;
  let fired: string[] = [];
  try { fired = JSON.parse(storage.getItem(FIRED_KEY) ?? "[]") as string[]; } catch { fired = []; }
  if (fired.includes(payload.eventId)) return false;
  (fbq as (...a: unknown[]) => void)("track", "Purchase", { value: payload.value, currency: payload.currency, content_type: "product" }, { eventID: payload.eventId });
  try { storage.setItem(FIRED_KEY, JSON.stringify([...fired, payload.eventId].slice(-20))); } catch { /* storage unavailable */ }
  return true;
}
