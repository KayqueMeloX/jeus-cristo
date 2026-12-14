import { describe, expect, it } from "vitest";
import {
  DS_ACTIVATION,
  DS_ACTIVATION_OFFER,
  DS_BILLING_SENTENCE,
  DS_GUARANTEE_LINE,
  DS_KITS,
  DS_PSALM91,
  DS_SEALS,
  DS_VIP,
  ds24AnswerUrl,
  ds24ProductUrl,
  isDigistorePath,
} from "./ds24";

describe("Digistore24 links", () => {
  it("builds one-time product order forms", () => {
    expect(DS_KITS.map((kit) => [kit.id, kit.price])).toEqual([
      [789712, 27],
      [789713, 47],
      [789714, 77],
      [789715, 100],
    ]);
    expect(ds24ProductUrl(789712)).toBe("https://www.checkout-ds24.com/product/789712");
    expect(ds24ProductUrl(DS_PSALM91.id)).toBe("https://www.checkout-ds24.com/product/789716");
    expect([DS_ACTIVATION.id, DS_ACTIVATION_OFFER.id, DS_VIP.id, DS_SEALS.id]).toEqual([789717, 789718, 789719, 789720]);
  });

  it("forwards utm parameters and leaves other parameters off the order form", () => {
    const href = ds24ProductUrl(789714, "?utm_source=newsletter&utm_campaign=review&fbclid=abc&utm_content=kit");
    const url = new URL(href);
    expect(url.origin + url.pathname).toBe("https://www.checkout-ds24.com/product/789714");
    expect(url.searchParams.get("utm_source")).toBe("newsletter");
    expect(url.searchParams.get("utm_campaign")).toBe("review");
    expect(url.searchParams.get("utm_content")).toBe("kit");
    expect(url.searchParams.has("fbclid")).toBe(false);
  });

  it("keeps the Digistore24 yes template and adds utm parameters", () => {
    expect(ds24AnswerUrl("no")).toBe("https://www.checkout-ds24.com/answer/no");
    const yes = new URL(ds24AnswerUrl("yes", "utm_source=panel&utm_medium=email"));
    expect(yes.origin + yes.pathname).toBe("https://www.checkout-ds24.com/answer/yes");
    expect(yes.searchParams.get("template")).toBe("light");
    expect(yes.searchParams.get("utm_source")).toBe("panel");
    expect(yes.searchParams.get("utm_medium")).toBe("email");
  });

  it("uses the billing sentence Digistore24 asked for, and states a 60-day guarantee", () => {
    expect(DS_BILLING_SENTENCE).toBe(
      "Billing is handled by Digistore24, and the charge will appear on your statement as Digistore24.",
    );
    expect(DS_GUARANTEE_LINE.startsWith("60-day money-back guarantee")).toBe(true);
  });

  it("describes format, contents and email delivery for every product, without lifetime wording", () => {
    const products = [...DS_KITS, DS_PSALM91, DS_ACTIVATION, DS_ACTIVATION_OFFER, DS_VIP, DS_SEALS];
    const text = products
      .map((product) => [product.name, product.format, product.delivery, ...product.includes].join(" "))
      .join("\n")
      .toLowerCase();
    expect(text).toContain("after purchase, digistore24 emails");
    expect(text).toContain("pdf");
    for (const word of ["lifetime", "permanent", "forever", "coaching"]) {
      expect(text).not.toContain(word);
    }
    expect(products).toHaveLength(9);
  });

  it("recognises only the /ds funnel", () => {
    expect(isDigistorePath("/ds")).toBe(true);
    expect(isDigistorePath("/ds/order-confirmed")).toBe(true);
    expect(isDigistorePath("/")).toBe(false);
    expect(isDigistorePath("/offer")).toBe(false);
    expect(isDigistorePath("/quiz")).toBe(false);
    expect(isDigistorePath("/dsupport")).toBe(false);
  });
});
