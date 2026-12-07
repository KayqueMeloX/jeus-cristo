import { KIT_BONUS } from "@/lib/offer-kits";

/** Maps a purchased item (from the thank-you URL) to its downloadable guide. Public, no login. */
export interface DeliveryItem { title: string; pdf: string; bonus?: { title: string; pdf: string } }

const BONUS = { title: KIT_BONUS.title, pdf: KIT_BONUS.pdf };

const ITEMS: Record<string, DeliveryItem> = {
  "27": { title: "Faith Activation – 20 Daily Prayers", pdf: "The-20-Sacred-Prayers-Archangel-Michael.pdf", bonus: BONUS },
  "47": { title: "Faith Activation – 40 Daily Prayers", pdf: "The-40-Sacred-Prayers-Archangel-Michael.pdf", bonus: BONUS },
  "77": { title: "Faith Activation – 60 Daily Prayers", pdf: "The-60-Sacred-Prayers-Archangel-Michael.pdf", bonus: BONUS },
  "100": { title: "Faith Activation – 80 Daily Prayers", pdf: "The-80-Sacred-Prayers-Archangel-Michael.pdf", bonus: BONUS },
  activation: { title: "90-Day Faith Activation Plan", pdf: "90-Day-Faith-Activation-Plan.pdf" },
  protection: { title: "Faith Protection Prayers", pdf: "The-7-Holy-Seals-Family-Prayer-Study.pdf" },
};

export function deliveryFor(item: string | null | undefined): DeliveryItem {
  return ITEMS[item ?? ""] ?? ITEMS["27"]!;
}
