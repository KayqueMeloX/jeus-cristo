import { describe, expect, it } from "vitest";
import { authorizeMundpayWebhook, mundpayWebhookSchema } from "./mundpay-webhook-security";

const testSecret = "test-only-mundpay-shared-token-00000001";
const endpoint = "https://example.test/api/public/mundpay-webhook";
const paidSale = {
  id: "01a20f28-5c62-7096-b0dc-ad271dfb3b93",
  amount: "2700", currency: "USD", status: "paid",
  customer: { email: "buyer@example.test", name: "Buyer" },
  offers: [{ id: "01a20f28-5c62-7096-b0dc-ad271dfb3b93", price: 2700, type: "principal" }],
  tracking: { utm_campaign: "validation", utm_content: "creative-123", src: null },
};

describe("Mundpay webhook security", () => {
  it("accepts the shared token without a Mundpay API key", async () => {
    const request = new Request(`${endpoint}?token=${testSecret}`, { method: "POST" });
    expect(await authorizeMundpayWebhook(request, testSecret)).toBeNull();
  });
  it("rejects missing credentials before processing a purchase", async () => {
    expect((await authorizeMundpayWebhook(new Request(endpoint), testSecret))?.status).toBe(401);
  });
  it("rejects a forged token", async () => {
    expect((await authorizeMundpayWebhook(new Request(`${endpoint}?token=forged`), testSecret))?.status).toBe(401);
  });
  it("does not enable unauthenticated purchases when no secret is saved", async () => {
    expect(await authorizeMundpayWebhook(new Request(endpoint), undefined)).toBeNull();
  });
  it("accepts the documented paid payload and preserves campaign attribution", () => {
    const result = mundpayWebhookSchema.safeParse(paidSale);
    expect(result.success).toBe(true);
    if (!result.success || !("tracking" in result.data)) throw new Error("Expected flat sale");
    expect(result.data.tracking?.["utm_content"]).toBe("creative-123");
  });
  it("accepts the supported envelope", () => {
    expect(mundpayWebhookSchema.safeParse({ data: paidSale }).success).toBe(true);
  });
  it("rejects a purchase without a valid customer email", () => {
    expect(mundpayWebhookSchema.safeParse({ ...paidSale, customer: { email: "invalid" } }).success).toBe(false);
  });
  it("accepts a bumped order with numeric tracking and offer fields", () => {
    const result = mundpayWebhookSchema.safeParse({
      ...paidSale,
      customer: { email: "buyer@example.test", name: "Buyer", phone: 5511999999999 },
      offers: [
        { name: "Seed of Faith — 60 Sacred Prayers", price: 2700, type: "principal", sku: 1001 },
        { id: 55, name: "Psalm 91 Divine Shield & Emergency Warfare Prayer Pack", price: 1700, type: "order_bump", sku: 2002 },
      ],
      tracking: { utm_campaign: "camp", utm_content: "creative", utm_id: 123456789 },
    });
    expect(result.success).toBe(true);
    if (!result.success || !("tracking" in result.data)) throw new Error("Expected flat sale");
    expect(result.data.tracking?.["utm_id"]).toBe("123456789");
    expect(result.data.offers[1]?.sku).toBe("2002");
    expect(result.data.offers[1]?.id).toBe("55");
    expect(result.data.customer.phone).toBe("5511999999999");
  });
  it("turns a missing offer list into an empty one", () => {
    const missing = mundpayWebhookSchema.safeParse({ ...paidSale, offers: undefined });
    expect(missing.success).toBe(true);
    if (!missing.success || !("offers" in missing.data)) throw new Error("Expected flat sale");
    expect(missing.data.offers).toEqual([]);
    const empty = mundpayWebhookSchema.safeParse({ ...paidSale, offers: [] });
    expect(empty.success).toBe(true);
    const absent = { ...paidSale } as { offers?: unknown };
    delete absent.offers;
    expect(mundpayWebhookSchema.safeParse(absent).success).toBe(true);
  });
  it("rejects a negative amount", () => {
    expect(mundpayWebhookSchema.safeParse({ ...paidSale, amount: -2700 }).success).toBe(false);
  });
  it("accepts a $129 Legacy of Faith order with two order bumps", () => {
    const result = mundpayWebhookSchema.safeParse({
      id: "01a2bfb1-1a68-731d-8ab3-b11e56de4aa7",
      event_type: "order.paid",
      status: "paid",
      amount: "12900",
      currency: "USD",
      customer: { email: "buyer@example.test", name: "Buyer" },
      offers: [
        { name: "Legacy of Faith", price: 10000, type: "principal" },
        { name: "Psalm 91 Divine Shield & Emergency Warfare Prayer Pack", price: 1700, type: "offer_bump" },
        { name: "Family & Loved Ones Blessing & Protection Prayer Pack", price: 1200, type: "offer_bump" },
      ],
      tracking: { src: null, utm_source: "FBjLj6b331a61167d196cc57c6fd5" },
    });
    expect(result.success).toBe(true);
    if (!result.success || !("offers" in result.data)) throw new Error("Expected flat sale");
    expect(result.data.offers).toHaveLength(3);
  });
  it("accepts bumps sent beside offers as offer_bumps, including nested offer objects", () => {
    const result = mundpayWebhookSchema.safeParse({
      ...paidSale,
      id: "two-bump-offer-bumps",
      amount: "12900",
      offers: { id: "kit", name: "Legacy of Faith", price: 10000, type: "principal" },
      offer_bumps: [
        { offer: { name: "Psalm 91 Divine Shield & Emergency Warfare Prayer Pack", price: "US$ 17.00" }, type: "offer_bump" },
        { offer: { name: "Family & Loved Ones Blessing & Protection Prayer Pack", price: { amount: 1200 } }, type: "offer_bump" },
      ],
    });
    expect(result.success).toBe(true);
    if (!result.success || !("offers" in result.data)) throw new Error("Expected flat sale");
    expect(result.data.offers.map((offer) => offer.name)).toEqual([
      "Legacy of Faith",
      "Psalm 91 Divine Shield & Emergency Warfare Prayer Pack",
      "Family & Loved Ones Blessing & Protection Prayer Pack",
    ]);
  });
});