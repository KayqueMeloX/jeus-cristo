/**
 * Checkout destinations. Mundpay URLs stay here so CHECKOUT_PROVIDER = "mundpay"
 * restores them. Digistore24 uses the product ids in src/config/checkout.ts.
 */
import { CHECKOUT_PROVIDER, DS24_PRODUCT_IDS, type CheckoutKey } from "@/config/checkout";

export const MUNDPAY_LINKS: Record<string, string> = {
  "27": "https://checkout.mundpay.com/01a20f28-5c62-7096-b0dc-ad271dfb3b93",
  "47": "https://checkout.mundpay.com/01a213d2-be00-736c-aab1-b861e17e4ea9",
  "77": "https://checkout.mundpay.com/01a213da-ea60-7399-a43b-6999815c8937",
  "100": "https://checkout.mundpay.com/01a213df-e59f-71ec-b914-859eeb17cb34",
  activation: "https://checkout.mundpay.com/01a213ef-53cf-717b-9f77-c552791d6456",
  activationDiscount: "https://checkout.mundpay.com/01a213fa-643b-73f7-a5f4-63c80913b32f",
  journey: "https://checkout.mundpay.com/01a21917-8712-73dc-af0f-ed41e90f0dda?ref=",
  protection: "https://checkout.mundpay.com/01a26a66-df6d-729c-8292-c65950962e9d?ref=",
};

/** USD amounts shared by checkout entry points and post-purchase offers. */
export const UPSELL_VALUES: Readonly<Record<string, number>> = { activation: 97, activationDiscount: 47, journey: 37, protection: 47 };

export const FALLBACK_CHECKOUT = "/support";

export function checkoutLink(key: string): string {
  if (CHECKOUT_PROVIDER === "digistore24") {
    const id = DS24_PRODUCT_IDS[key as CheckoutKey];
    return id ? `https://www.checkout-ds24.com/product/${id}` : FALLBACK_CHECKOUT;
  }
  return MUNDPAY_LINKS[key] || FALLBACK_CHECKOUT;
}

const CHECKOUT_SKIP = new Set(["plan", "seed", "id", "tier", "amt"]);

/** Page query forwarded onto the processor URL. Digistore24 also receives utm_* inside `custom`, which the IPN returns. */
export function forwardCheckoutQuery(base: string, pageSearch: string): string {
  const params = new URLSearchParams(pageSearch.startsWith("?") ? pageSearch.slice(1) : pageSearch);
  const forward = new URLSearchParams();
  params.forEach((value, key) => {
    if (!CHECKOUT_SKIP.has(key)) forward.append(key, value);
  });
  if (CHECKOUT_PROVIDER === "digistore24" && !forward.has("custom")) {
    const utm = new URLSearchParams();
    params.forEach((value, key) => {
      if (key.toLowerCase().startsWith("utm_") && value) utm.append(key, value);
    });
    const custom = utm.toString();
    if (custom) forward.set("custom", custom.slice(0, 200));
  }
  const query = forward.toString();
  return query ? `${base}${base.includes("?") ? "&" : "?"}${query}` : base;
}
