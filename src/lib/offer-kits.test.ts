import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { KIT_BONUS, OFFER_KITS } from "./offer-kits";
import { productForOffer } from "./mundpay";
import { deliveryFilesFor } from "./mundpay-delivery";
import { deliveryFor } from "./order-delivery";

describe("offer kits", () => {
  it.each(OFFER_KITS.map((k) => [k.mundpayName, k.amt, k.prayers] as const))(
    "Mundpay name %s is still recognised as the $%s kit with %i prayers",
    (name, amt, prayers) => {
      expect(productForOffer({ name, price: Number(amt) * 100, type: "principal" })).toEqual({ kind: "tier", count: prayers });
    },
  );
  it("the renamed $47 kit is not confused with the other $47 products", () => {
    const kit = OFFER_KITS.find((k) => k.amt === "47");
    expect(productForOffer({ name: kit?.mundpayName ?? "", price: 4700, type: "up_sell" })).toEqual({ kind: "tier", count: 40 });
  });
  it("the free bonus file exists on the site", () => {
    expect(existsSync(`public/media/ebooks/${KIT_BONUS.pdf}`)).toBe(true);
  });
});

describe("free bonus delivery", () => {
  it.each([20, 40, 60, 80] as const)("a %i-prayer kit is emailed with the free bonus", (count) => {
    expect(deliveryFilesFor([{ kind: "tier", count }]).map((f) => f.pdf)).toEqual([
      `The-${count}-Sacred-Prayers-Archangel-Michael.pdf`, KIT_BONUS.pdf,
    ]);
  });
  it("an upsell bought alone does not get the bonus", () => {
    expect(deliveryFilesFor([{ kind: "upsell", key: "protection" }]).map((f) => f.pdf)).toEqual(["The-7-Holy-Seals-Family-Prayer-Study.pdf"]);
  });
  it("a kit with an order bump delivers kit, bump and bonus once each", () => {
    expect(deliveryFilesFor([{ kind: "tier", count: 60 }, { kind: "upsell", key: "protection" }])).toHaveLength(3);
  });
  it.each(["27", "47", "77", "100"])("the $%s confirmation page offers the bonus download", (item) => {
    expect(deliveryFor(item).bonus?.pdf).toBe(KIT_BONUS.pdf);
  });
  it("the upsell confirmation pages do not offer the bonus", () => {
    expect(deliveryFor("activation").bonus).toBeUndefined();
    expect(deliveryFor("protection").bonus).toBeUndefined();
  });
});
