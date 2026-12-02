import { describe, it, expect, vi } from "vitest";
import { firePurchasePixel, purchasePayloadFromSearch } from "./purchase-pixel";

function memStorage() { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; }

describe("purchase pixel", () => {
  it("ignores pages without a confirmed purchase", () => {
    expect(purchasePayloadFromSearch("?amt=27")).toBeNull();
  });
  it("uses the order id as eventID for CAPI deduplication", () => {
    expect(purchasePayloadFromSearch("?paid=true&amt=27&order_id=abc")).toEqual({ eventId: "abc", value: 27, currency: "USD" });
  });
  it("fires only once per order on refresh", () => {
    const fbq = vi.fn(); const s = memStorage();
    expect(firePurchasePixel("?paid=true&amt=47&order_id=x1", s, fbq)).toBe(true);
    expect(firePurchasePixel("?paid=true&amt=47&order_id=x1", s, fbq)).toBe(false);
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith("track", "Purchase", expect.objectContaining({ value: 47 }), { eventID: "x1" });
  });
  it("fires from an order id alone, using the chosen seed as value", () => {
    expect(purchasePayloadFromSearch("?order_id=o9", "77")).toEqual({ eventId: "o9", value: 77, currency: "USD" });
  });
  it("still ignores a page with no paid flag and no order id", () => {
    expect(purchasePayloadFromSearch("?utm_source=fb", "77")).toBeNull();
  });
});
