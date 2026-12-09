import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { KIT_BONUSES, OFFER_KITS } from "./offer-kits";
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
    expect(productForOffer({ name: kit?.mundpayName ?? "", price: 4700, type: "up_sell" })).toEqual({ kind: "tier", count: 120 });
  });
  it("every kit comes with three free bonus guides, and each file exists on the site", () => {
    expect(KIT_BONUSES).toHaveLength(3);
    for (const b of KIT_BONUSES) expect(existsSync(`public/media/ebooks/${b.pdf}`)).toBe(true);
  });
  it("the paid 7 Holy Seals study is not given away as a bonus", () => {
    expect(KIT_BONUSES.map((b) => b.pdf)).not.toContain("The-7-Holy-Seals-Family-Prayer-Study.pdf");
  });
});

describe("free bonus delivery", () => {
  const bonusPdfs = KIT_BONUSES.map((b) => b.pdf);
  it.each([60, 120, 180, 240] as const)("a %i-prayer kit is emailed with every free bonus", (count) => {
    expect(deliveryFilesFor([{ kind: "tier", count }]).map((f) => f.pdf)).toEqual([
      `The-${count}-Sacred-Prayers-Archangel-Michael.pdf`, ...bonusPdfs,
    ]);
  });
  it("an upsell bought alone does not get the bonus", () => {
    expect(deliveryFilesFor([{ kind: "upsell", key: "protection" }]).map((f) => f.pdf)).toEqual(["The-7-Holy-Seals-Family-Prayer-Study.pdf"]);
  });
  it("a kit with an order bump delivers kit, bump and each bonus once", () => {
    expect(deliveryFilesFor([{ kind: "tier", count: 180 }, { kind: "upsell", key: "protection" }])).toHaveLength(5);
  });
  it.each(["27", "47", "77", "100"])("the $%s confirmation page offers every bonus download", (item) => {
    expect(deliveryFor(item).bonuses?.map((b) => b.pdf)).toEqual(bonusPdfs);
  });
  it("the upsell confirmation pages do not offer the bonus", () => {
    expect(deliveryFor("activation").bonuses).toBeUndefined();
    expect(deliveryFor("protection").bonuses).toBeUndefined();
  });
});

describe("prayers promised by each kit", () => {
  interface Reader { getTierInfo: (seed: string) => { count: number; filename: string; prayers: { body: string }[] } }
  const reader = {} as Reader;
  new Function("window", readFileSync("public/media/prayers-data.js", "utf8"))(reader);

  it.each([["27", 60], ["47", 120], ["77", 180], ["100", 240]] as const)("the $%s kit promises %i prayers", (amt, prayers) => {
    expect(OFFER_KITS.find((k) => k.amt === amt)?.prayers).toBe(prayers);
  });
  it.each(OFFER_KITS.map((k) => [k.amt, k.prayers] as const))("the $%s kit really delivers its %i prayers, in the app and as a file", (amt, prayers) => {
    const tier = reader.getTierInfo(amt);
    expect(tier.prayers).toHaveLength(prayers);
    expect(new Set(tier.prayers.map((p) => p.body)).size).toBe(prayers);
    expect(existsSync(`public/media/ebooks/${tier.filename}`)).toBe(true);
    expect(deliveryFor(amt).pdf).toBe(tier.filename);
    expect(deliveryFilesFor([{ kind: "tier", count: prayers }])[0]?.pdf).toBe(tier.filename);
  });
});

describe("what each offer card lists", () => {
  it.each([
    ["27", ["Faith & Abundance Blueprint – biblical study guide (PDF)", "Members area access"]],
    ["47", ["Everything in Seed of Faith", "7 daily devotional prayer audios (MP3)"]],
    ["77", ["Everything in Roots of Faith", "Guided family reflection material"]],
    ["100", ["Everything in Harvest of Faith", "Full devotional collection for the family"]],
  ] as const)("the $%s card shows the wording the owner chose", async (amt, lines) => {
    const { kitLines } = await import("@/components/offer/KitCard");
    const kit = OFFER_KITS.find((k) => k.amt === amt);
    expect(kit && kitLines(kit)).toEqual(lines);
  });
});
