import { describe, expect, it } from "vitest";
import { MUNDPAY_LINKS, checkoutLink, forwardCheckoutQuery, UPSELL_VALUES } from "./checkout-links";

describe("Mundpay checkout mapping", () => {
  it("routes the $27 tier to its supplied checkout", () => {
    expect(MUNDPAY_LINKS["27"]).toBe("https://checkout.mundpay.com/01a20f28-5c62-7096-b0dc-ad271dfb3b93");
    expect(checkoutLink("27")).toBe("https://www.checkout-ds24.com/product/789712");
  });
  it("routes the $47 tier to its supplied checkout", () => {
    expect(checkoutLink("47")).toBe("https://www.checkout-ds24.com/product/789713");
  });
  it("routes the $77 tier to its supplied checkout", () => {
    expect(checkoutLink("77")).toBe("https://www.checkout-ds24.com/product/789714");
  });
  it("routes the $100 tier to its supplied checkout", () => {
    expect(checkoutLink("100")).toBe("https://www.checkout-ds24.com/product/789715");
  });
  it("routes the $97 upsell to the activation checkout", () => {
    expect(checkoutLink("activation")).toBe("https://www.checkout-ds24.com/product/789717");
  });
  it("routes the $47 wheel downsell to its distinct checkout", () => {
    expect(checkoutLink("activationDiscount")).toBe("https://www.checkout-ds24.com/product/789718");
  });
  it("routes the $37 Sanctuary pass to the repurposed checkout", () => {
    expect(MUNDPAY_LINKS["journey"]).toBe("https://checkout.mundpay.com/01a21917-8712-73dc-af0f-ed41e90f0dda?ref=");
    expect(checkoutLink("journey")).toBe("https://www.checkout-ds24.com/product/789719");
    expect(UPSELL_VALUES["journey"]).toBe(37);
  });
  it("routes the $47 Holy Seals to its replacement checkout, not Sanctuary", () => {
    expect(checkoutLink("protection")).toBe("https://www.checkout-ds24.com/product/789720");
    const tracked = new URL(forwardCheckoutQuery(checkoutLink("27"), "?utm_source=ad&utm_campaign=spring&fbclid=abc"));
    expect(tracked.searchParams.get("utm_source")).toBe("ad");
    expect(tracked.searchParams.get("custom")).toBe("utm_source=ad&utm_campaign=spring");
    expect(tracked.searchParams.has("fbclid")).toBe(true);
    expect(UPSELL_VALUES["protection"]).toBe(47);
    expect(checkoutLink("protection")).not.toBe(checkoutLink("journey"));
  });
});