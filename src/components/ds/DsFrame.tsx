import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { DS_GUARANTEE_LINE, DS_RETAILER_DISCLAIMER, DS_SUPPORT_EMAIL, DS24_SALES_BADGE, DS24_THANKYOU_BADGE, ds24AnswerUrl, ds24ProductUrl, type DsProduct } from "@/lib/ds24";
import { DigistoreScript, DigistoreUpsell } from "./DigistoreScript";

export function DsFrame({ badge, children }: { badge?: "sales" | "thankyou"; children: ReactNode }) {
  const src = badge === "sales" ? DS24_SALES_BADGE : badge === "thankyou" ? DS24_THANKYOU_BADGE : undefined;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <nav className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-5 py-4" aria-label="Digistore24 pages">
          <a href="/ds" className="font-serif text-lg font-semibold">
            My Faith Sanctuary
          </a>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <a href="/ds#kits" className="hover:text-foreground">
              Kits
            </a>
            <a href="/ds#guarantee" className="hover:text-foreground">
              Guarantee
            </a>
            <a href="/ds#faq" className="hover:text-foreground">
              FAQ
            </a>
            <a href="/ds#contact" className="hover:text-foreground">
              Contact
            </a>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10">{children}</main>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-3xl space-y-4 px-5 py-8 text-sm text-muted-foreground">
          <p>{DS_RETAILER_DISCLAIMER}</p>
          <nav className="flex flex-wrap gap-4" aria-label="Legal">
            <a href="/ds/privacy" className="hover:text-foreground">
              Privacy
            </a>
            <a href="/ds/terms" className="hover:text-foreground">
              Terms
            </a>
            <a href="/ds/refund" className="hover:text-foreground">
              Refund
            </a>
            <a href="/imprint" className="hover:text-foreground">
              Imprint
            </a>
            <a href={`mailto:${DS_SUPPORT_EMAIL}`} className="hover:text-foreground">
              Contact
            </a>
          </nav>
          <p>© 2026 My Faith Sanctuary. Digital products. Nothing is shipped.</p>
        </div>
        {src ? <DigistoreScript src={src} /> : null}
      </footer>
    </div>
  );
}

export function DsBuyLink({ productId, children }: { productId: number; children: ReactNode }) {
  const search = useRouterState({ select: (state) => state.location.searchStr });
  return (
    <a
      href={ds24ProductUrl(productId, search)}
      className="inline-block rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground hover:opacity-90"
    >
      {children}
    </a>
  );
}

/** Digistore24 upsell answers. digistoreUpsell() adds the order to these links when the buyer arrives from checkout. */
export function DsYesNo({ yesLabel, noLabel }: { yesLabel: string; noLabel: string }) {
  const search = useRouterState({ select: (state) => state.location.searchStr });
  return (
    <div className="space-y-3">
      <a href={ds24AnswerUrl("yes", search)} className="block rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground hover:opacity-90">
        {yesLabel}
      </a>
      <a href={ds24AnswerUrl("no", search)} className="block rounded-lg border border-border px-5 py-3 text-center text-sm font-semibold hover:bg-muted">
        {noLabel}
      </a>
      <DigistoreUpsell />
    </div>
  );
}

export function DsIncludes({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Format, file list and email delivery. Shown on the sales page and every upsell. */
export function DsProductFacts({ product }: { product: DsProduct }) {
  return (
    <div className="mt-4 space-y-3 text-sm">
      <p>
        <strong>Format:</strong> {product.format}
      </p>
      <div>
        <p className="font-semibold">What you receive</p>
        <div className="mt-1">
          <DsIncludes items={product.includes} />
        </div>
      </div>
      <p>
        <strong>Delivery:</strong> {product.delivery}
      </p>
    </div>
  );
}

/** The buy box: guarantee sits with the payment button. */
export function DsOrderBox({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 space-y-3 rounded-xl border-2 border-primary p-4">
      <h3 className="text-sm font-semibold">Order</h3>
      <p className="text-sm font-semibold">{DS_GUARANTEE_LINE}</p>
      {children}
    </div>
  );
}

/** Upsell page: format, contents, email delivery, and the Yes/No order box with the guarantee. */
export function DsUpsellOffer({ product, note, yesLabel }: { product: DsProduct; note?: string; yesLabel: string }) {
  return (
    <DsFrame badge="sales">
      <p className="rounded-lg border border-border bg-muted/40 px-4 py-2 text-sm">✅ Your order is confirmed. Here is an optional add-on.</p>
      <p className="mt-6 text-sm uppercase tracking-widest text-muted-foreground">Optional add-on</p>
      <h1 className="mt-3 font-serif text-3xl font-semibold">{product.name}</h1>
      <p className="mt-3 text-muted-foreground">{product.summary}</p>
      {note ? <p className="mt-3 text-sm text-muted-foreground">{note}</p> : null}
      <p className="mt-6 text-4xl font-semibold">
        ${product.price} <span className="text-base font-normal text-muted-foreground">USD, one time</span>
      </p>
      <DsProductFacts product={product} />
      <DsOrderBox>
        <p className="text-sm text-muted-foreground">Yes adds this product through Digistore24. No continues without it.</p>
        <DsYesNo yesLabel={yesLabel} noLabel="No, thanks" />
      </DsOrderBox>
    </DsFrame>
  );
}
