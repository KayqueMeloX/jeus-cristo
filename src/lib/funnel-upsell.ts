import { isDigistoreCheckout } from "@/config/checkout";
import { ds24AnswerUrl } from "@/lib/ds24";
import { oneClickUrl, type FunnelKit, type FunnelStep } from "@/lib/mundpay-upsell-links";
import { upsellCheckoutUrl, type UpsellKey } from "@/lib/upsell-flow";

export interface UpsellAction {
  kit: FunnelKit | null;
  step: FunnelStep;
  plan: UpsellKey;
  search: string;
  decline?: boolean;
}

/**
 * Accept/decline URL for one upsell step.
 * Digistore24 uses the same Yes/No answer links for every kit; the panel decides the product.
 * Mundpay keeps the per-kit 1-click link, and a full checkout when the kit is unknown.
 */
export function upsellActionHref({ kit, step, plan, search, decline = false }: UpsellAction): string | undefined {
  if (isDigistoreCheckout()) return ds24AnswerUrl(decline ? "no" : "yes", search);
  if (!kit) return decline ? undefined : upsellCheckoutUrl(plan, search);
  return oneClickUrl(kit, step, decline);
}
