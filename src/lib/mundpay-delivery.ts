import type { MundpayProduct } from "@/lib/mundpay";
import { KIT_BONUSES } from "@/lib/offer-kits";
import { pdfFileFor } from "@/lib/prayer-tiers";
import { UPSELL_NAMES, UPSELL_PDFS } from "@/lib/whop-webhook";

export interface DeliveryFile { title: string; pdf: string; /** True for a free bonus, false for a purchased product. */ bonus: boolean }

/**
 * Files emailed for a paid order: one per product, plus the free bonus guides whenever
 * a front-offer kit is in the order. Duplicated PDFs are sent once.
 */
export function deliveryFilesFor(products: readonly MundpayProduct[]): DeliveryFile[] {
  const files: DeliveryFile[] = products.map((p) => p.kind === "tier"
    ? { title: `Your ${p.count} Sacred Prayers`, pdf: pdfFileFor(p.count), bonus: false }
    : { title: UPSELL_NAMES[p.key], pdf: UPSELL_PDFS[p.key], bonus: false });
  if (products.some((p) => p.kind === "tier")) {
    for (const b of KIT_BONUSES) files.push({ title: `Free Bonus: ${b.title}`, pdf: b.pdf, bonus: true });
  }
  return files.filter((f, i, all) => all.findIndex((o) => o.pdf === f.pdf) === i);
}
