import { describe, it, expect } from "vitest";
import { parseMundpaySale, productForOffer } from "./mundpay";

describe("mundpay", () => {
  it("converts cents and reads customer", () => {
    const s = parseMundpaySale({ id: "a", amount: "2700", currency: "usd", status: "paid", customer: { email: "X@Y.com", name: "Ann" }, offers: [], tracking: { utm_source: "FB", src: null } });
    expect(s.amount).toBe(27);
    expect(s.email).toBe("x@y.com");
    expect(s.tracking).toEqual({ utm_source: "FB" });
  });
  it("maps $27/$47/$77/$100 to 20/40/60/80 prayers", () => {
    expect(productForOffer({ price: 2700, type: "principal" })).toEqual({ kind: "tier", count: 60 });
    expect(productForOffer({ price: 4700, type: "principal" })).toEqual({ kind: "tier", count: 120 });
    expect(productForOffer({ price: 7700, type: "principal" })).toEqual({ kind: "tier", count: 180 });
    expect(productForOffer({ price: 10000, type: "principal" })).toEqual({ kind: "tier", count: 240 });
  });
  it("maps upsells by role", () => {
    expect(productForOffer({ price: 9700, type: "up_sell" })).toEqual({ kind: "upsell", key: "activation" });
    expect(productForOffer({ price: 4700, type: "down_sell" })).toEqual({ kind: "upsell", key: "activationDiscount" });
  });
});

describe("mundpay product names", () => {
  it.each([
    ["Seed of Faith", 60],
    ["Roots of Faith", 120],
    ["Harvest of Faith", 180],
    ["Legacy of Faith", 240],
  ] as const)("maps the exact name %s only when the price is missing or zero", (name, count) => {
    expect(productForOffer({ name })).toEqual({ kind: "tier", count });
    expect(productForOffer({ name: `  ${name.toUpperCase()}  `, price: 0 })).toEqual({ kind: "tier", count });
    expect(productForOffer({ name, price: "0" })).toEqual({ kind: "tier", count });
    expect(productForOffer({ name, price: 7700 })).toEqual({ kind: "tier", count: 180 });
    expect(productForOffer({ name, price: 3700 })).toEqual({ kind: "upsell", key: "journey" });
    expect(productForOffer({ name, price: 2800 })).toBeNull();
  });
  it("keeps existing named-count matching for a non-exact kit name without a price", () => {
    expect(productForOffer({ name: "Seed of Faith — Essential Blessing Kit (60 Sacred Prayers + Bonus)" })).toEqual({ kind: "tier", count: 60 });
    expect(productForOffer({ name: "Seed of Faith — Essential Blessing Kit" })).toBeNull();
  });
  it("identifies the Sanctuary lifetime pass by name before price", () => {
    expect(productForOffer({ name: "Sanctuary VIP Lifetime Pass", price: 3700, type: "principal" })).toEqual({ kind: "upsell", key: "journey" });
    expect(productForOffer({ name: "Faith Daily Sanctuary", price: 4700, type: "principal" })).toEqual({ kind: "upsell", key: "journey" });
  });
  it("recognizes the $37 pass when Mundpay omits its name", async () => {
    const { productsForPaidSale } = await import("./mundpay");
    expect(productsForPaidSale({ offers: [], amount: 37 })).toEqual([{ kind: "upsell", key: "journey" }]);
  });
  it("tells the three $47 products apart by name", () => {
    expect(productForOffer({ price: 4700, type: "principal", name: "Seed of Faith — 120 Sacred Prayers" })).toEqual({ kind: "tier", count: 120 });
    expect(productForOffer({ price: 4700, type: "principal", name: "90-Day Faith Activation Plan 50%" })).toEqual({ kind: "upsell", key: "activationDiscount" });
    expect(productForOffer({ price: 4700, type: "principal", name: "The 7 Holy Seals — Family Prayer Study)" })).toEqual({ kind: "upsell", key: "protection" });
  });
  it("maps the $97 plan by name", () => {
    expect(productForOffer({ price: 9700, type: "principal", name: "90-Day Faith Activation Plan" })).toEqual({ kind: "upsell", key: "activation" });
  });
  it("delivers every product in an order with bumps", async () => {
    const { productsForSale } = await import("./mundpay");
    const items = productsForSale([
      { price: 7700, type: "principal", name: "Seed of Faith — 180 Sacred Prayers" },
      { price: 4700, type: "order_bump", name: "The 7 Holy Seals — Family Prayer Study" },
    ]);
    expect(items).toEqual([{ kind: "tier", count: 180 }, { kind: "upsell", key: "protection" }]);
  });
});

describe("paid order safety net", () => {
  it("accepts every paid status variant", async () => {
    const { isPaidStatus } = await import("./mundpay");
    for (const s of ["paid", "approved", "completed", "authorized", "succeeded"]) expect(isPaidStatus(s)).toBe(true);
    for (const s of ["refunded", "chargeback", "pending"]) expect(isPaidStatus(s)).toBe(false);
  });
  it("reads $77 whether sent as 77 or 7700", async () => {
    const { toUsd } = await import("./mundpay");
    expect(toUsd(77)).toBe(77);
    expect(toUsd("7700")).toBe(77);
  });
  it("falls back to the order total when no offer is recognised", async () => {
    const { productsForPaidSale } = await import("./mundpay");
    expect(productsForPaidSale({ offers: [{ name: "Unknown" }], amount: 77 })).toEqual([{ kind: "tier", count: 180 }]);
  });
});

describe("enlarged prayer kits", () => {
  it.each([[2700, 60], [4700, 120], [7700, 180], [10000, 240]] as const)("a kit sold for %i cents delivers %i prayers", (price, count) => {
    expect(productForOffer({ price, type: "principal", name: `Seed of Faith — ${count} Sacred Prayers` })).toEqual({ kind: "tier", count });
  });
  it.each([[2700, 20, 60], [4700, 40, 120], [7700, 60, 180], [10000, 80, 240]] as const)(
    "a %i-cent order still named \"%i Sacred Prayers\" in Mundpay gets the %i-prayer guide",
    (price, oldCount, count) => {
      expect(productForOffer({ price, type: "principal", name: `Seed of Faith — ${oldCount} Sacred Prayers` })).toEqual({ kind: "tier", count });
    },
  );
});
