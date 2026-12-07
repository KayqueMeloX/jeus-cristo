import { KIT_BONUSES } from "@/lib/offer-kits";

/** Maps a purchased item (from the thank-you URL) to its downloadable guide. Public, no login. */
export interface DeliveryItem { title: string; pdf: string; bonuses?: readonly { title: string; pdf: string }[] }

const ITEMS: Record<string, DeliveryItem> = {
  "27": { title: "Faith Activation – 60 Daily Prayers", pdf: "The-60-Sacred-Prayers-Archangel-Michael.pdf", bonuses: KIT_BONUSES },
  "47": { title: "Faith Activation – 120 Daily Prayers", pdf: "The-120-Sacred-Prayers-Archangel-Michael.pdf", bonuses: KIT_BONUSES },
  "77": { title: "Faith Activation – 180 Daily Prayers", pdf: "The-180-Sacred-Prayers-Archangel-Michael.pdf", bonuses: KIT_BONUSES },
  "100": { title: "Faith Activation – 240 Daily Prayers", pdf: "The-240-Sacred-Prayers-Archangel-Michael.pdf", bonuses: KIT_BONUSES },
  activation: { title: "90-Day Faith Activation Plan", pdf: "90-Day-Faith-Activation-Plan.pdf" },
  protection: { title: "Faith Protection Prayers", pdf: "The-7-Holy-Seals-Family-Prayer-Study.pdf" },
};

export function deliveryFor(item: string | null | undefined): DeliveryItem {
  return ITEMS[item ?? ""] ?? ITEMS["27"]!;
}
