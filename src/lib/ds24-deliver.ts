import type { PrayerCount } from "@/lib/prayer-tiers";
import { deliveryFilesFor, deliveryLinksFor, type DeliveryFile } from "@/lib/mundpay-delivery";
import type { MundpayProduct } from "@/lib/mundpay";
import { DS24_PRODUCT_IDS } from "@/config/checkout";

const TIER_COUNT: Record<string, PrayerCount> = { "27": 60, "47": 120, "77": 180, "100": 240 };

function productForId(productId: string): MundpayProduct | null {
  const id = Number(productId);
  if (id === DS24_PRODUCT_IDS.psalm91) return { kind: "bump", key: "psalm91" };
  if (id === DS24_PRODUCT_IDS.activation || id === DS24_PRODUCT_IDS.activationDiscount) {
    return { kind: "upsell", key: id === DS24_PRODUCT_IDS.activationDiscount ? "activationDiscount" : "activation" };
  }
  if (id === DS24_PRODUCT_IDS.journey) return { kind: "upsell", key: "journey" };
  if (id === DS24_PRODUCT_IDS.protection) return { kind: "upsell", key: "protection" };
  const tier = (["27", "47", "77", "100"] as const).find((key) => DS24_PRODUCT_IDS[key] === id);
  return tier ? { kind: "tier", count: TIER_COUNT[tier]! } : null;
}

/** Same files the Mundpay order would email, without a "free" label on the included guides. */
export function filesForDsProduct(productId: string): DeliveryFile[] {
  const product = productForId(productId);
  if (!product) return [];
  return deliveryFilesFor([product]).map((file) => ({
    ...file,
    title: file.title.replace(/^Free Bonus:\s*/, "Included guide: "),
  }));
}

export function linksForDsProduct(productId: string, buyerName?: string) {
  const product = productForId(productId);
  return product ? deliveryLinksFor([product], buyerName) : [];
}

export function isFrontKitProduct(productId: string): boolean {
  const product = productForId(productId);
  return product?.kind === "tier";
}
