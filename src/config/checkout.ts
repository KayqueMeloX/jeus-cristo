/**
 * One switch for the live checkout. Set this to "mundpay" to restore the previous processor.
 * Mundpay URLs stay in src/lib/checkout-links.ts and src/lib/mundpay-upsell-links.ts.
 */
export type CheckoutProvider = "digistore24" | "mundpay";

export const CHECKOUT_PROVIDER: CheckoutProvider = "digistore24";

export const MONEY_BACK_DAYS = CHECKOUT_PROVIDER === "digistore24" ? 60 : 30;

/** Exact sentence Digistore24 asked to show where the buyer is told who bills them. */
export const DS24_BILLING_SENTENCE =
  "Billing is handled by Digistore24, and the charge will appear on your statement as Digistore24.";

/** Digistore24 product ids. Front kits, the Psalm 91 add-on, and the upsell steps. */
export const DS24_PRODUCT_IDS = {
  "27": 789712,
  "47": 789713,
  "77": 789714,
  "100": 789715,
  psalm91: 789716,
  activation: 789717,
  activationDiscount: 789718,
  journey: 789719,
  protection: 789720,
} as const;

export type CheckoutKey = keyof typeof DS24_PRODUCT_IDS;

export function isDigistoreCheckout(): boolean {
  return CHECKOUT_PROVIDER === "digistore24";
}
