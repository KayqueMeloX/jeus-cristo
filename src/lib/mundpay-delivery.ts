import type { MundpayProduct } from "@/lib/mundpay";
import { KIT_BONUSES, kitGuidesFor, kitLinksFor, type KitLink } from "@/lib/offer-kits";
import { pdfFileFor } from "@/lib/prayer-tiers";
import { UPSELL_NAMES, UPSELL_PDFS } from "@/lib/whop-webhook";

export interface DeliveryFile { title: string; pdf: string; /** False for a product named in the email subject, true for a guide or bonus that comes with it. */ bonus: boolean }

/**
 * Files emailed for a paid order: one per product, plus, whenever a front-offer kit is in
 * the order, the guides that kit includes and the free bonus guides. Duplicated PDFs are sent once.
 */
export function deliveryFilesFor(products: readonly MundpayProduct[]): DeliveryFile[] {
  const files: DeliveryFile[] = products.map((p) => p.kind === "tier"
    ? { title: `Your ${p.count} Sacred Prayers`, pdf: pdfFileFor(p.count), bonus: false }
    : { title: UPSELL_NAMES[p.key], pdf: UPSELL_PDFS[p.key], bonus: false });
  for (const p of products) {
    if (p.kind === "tier") for (const g of kitGuidesFor(p.count)) files.push({ title: g.title, pdf: g.pdf, bonus: true });
  }
  if (products.some((p) => p.kind === "tier")) {
    for (const b of KIT_BONUSES) files.push({ title: `Free Bonus: ${b.title}`, pdf: b.pdf, bonus: true });
  }
  return files.filter((f, i, all) => all.findIndex((o) => o.pdf === f.pdf) === i);
}

/** Pages emailed for a paid order (personal Script, prayer audios), taken from the largest kit bought. */
export function deliveryLinksFor(products: readonly MundpayProduct[], buyerName?: string): KitLink[] {
  const counts = products.flatMap((p) => (p.kind === "tier" ? [p.count] : []));
  if (counts.length === 0) return [];
  return kitLinksFor(counts.reduce((a, b) => (b > a ? b : a)), buyerName);
}
