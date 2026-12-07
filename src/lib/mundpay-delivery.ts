import type { MundpayProduct } from "@/lib/mundpay";
import { KIT_BONUS } from "@/lib/offer-kits";
import { pdfFileFor } from "@/lib/prayer-tiers";
import { UPSELL_NAMES, UPSELL_PDFS } from "@/lib/whop-webhook";

export interface DeliveryFile { title: string; pdf: string }

/**
 * Files emailed for a paid order: one per product, plus the free bonus whenever
 * a front-offer kit is in the order. Duplicated PDFs are sent once.
 */
export function deliveryFilesFor(products: readonly MundpayProduct[]): DeliveryFile[] {
  const files: DeliveryFile[] = products.map((p) => p.kind === "tier"
    ? { title: `Your ${p.count} Sacred Prayers`, pdf: pdfFileFor(p.count) }
    : { title: UPSELL_NAMES[p.key], pdf: UPSELL_PDFS[p.key] });
  if (products.some((p) => p.kind === "tier")) files.push({ title: `Free Bonus: ${KIT_BONUS.title}`, pdf: KIT_BONUS.pdf });
  return files.filter((f, i, all) => all.findIndex((o) => o.pdf === f.pdf) === i);
}
