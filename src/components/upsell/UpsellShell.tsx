import { useEffect, type MouseEvent, type ReactNode } from "react";
import { DS24_BILLING_SENTENCE, isDigistoreCheckout, MONEY_BACK_DAYS } from "@/config/checkout";
import { VslPlayer } from "./VslPlayer";
import { rememberPurchase } from "@/lib/upsell-flow";

export interface UpsellShellProps {
  eyebrow: string;
  title: ReactNode;
  /** Optional video (mp4/hosted video URL). The offer is always visible, with or without it. */
  videoSrc?: string;
  videoPoster?: string;
  children: ReactNode;
}

/** Shared layout for upsell pages: order confirmation, headline, optional video, and the offer (always visible). */
export function UpsellShell({ eyebrow, title, videoSrc, videoPoster, children }: UpsellShellProps) {

  useEffect(() => {
    // Meta events for this page come from /purchase-tracker.js, loaded once in the root layout.
    rememberPurchase(window.location.search);
  }, []);

  return (
    <div className="theme-sanctuary min-h-screen bg-background text-foreground">
      <div className="border-b border-border bg-card px-4 py-3 text-center text-sm">
        ✅ Your order is confirmed. Your download link was sent to your email. Here is an optional add-on — you do not need it to keep your purchase.
      </div>
      <main className="mx-auto max-w-2xl px-4 py-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
        {videoSrc && <VslPlayer src={videoSrc} poster={videoPoster} />}
        <div className="mt-8">{children}</div>
      </main>
      <footer className="pb-8 text-center text-xs text-muted-foreground">
        <p>{isDigistoreCheckout() ? DS24_BILLING_SENTENCE : "Billing is processed securely by Mundpay."}</p>
        <p className="mt-1">Your product download link is sent to your checkout email. {MONEY_BACK_DAYS}-day money-back guarantee.</p>
        <p className="mt-2"><a href="/terms" className="underline">Terms</a> · <a href="/privacy" className="underline">Privacy</a> · <a href="/refund" className="underline">Refund</a> · <a href="/imprint" className="underline">Imprint</a></p>
      </footer>
    </div>
  );
}

export interface OfferCardProps {
  price: string;
  buyHref: string;
  buyLabel: string;
  note?: string;
  declineLabel: string;
  onDecline: () => void;
  children?: ReactNode;
  /** Optional custom buy button replacing the default link. */
  oneClick?: ReactNode;
  /** Runs on the default buy link's click (Mundpay 1-click links). */
  onBuyClick?: ((e: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  /** When set, the decline is a link to this URL instead of a button. */
  declineHref?: string | undefined;
}

/** Price box with buy button and "no thanks" link. */
export function OfferCard({ price, buyHref, buyLabel, note, declineLabel, onDecline, children, oneClick, onBuyClick, declineHref }: OfferCardProps) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border-2 border-primary bg-card p-6">
      {children}
      <p className="text-5xl font-bold text-primary">{price}</p>
      {oneClick ?? (
        <a key={buyHref} href={buyHref} onClick={onBuyClick} className="block w-full rounded-xl bg-primary px-5 py-4 text-base font-bold text-primary-foreground shadow-lg transition-opacity hover:opacity-90">
          {buyLabel}
        </a>
      )}
      <p className="text-xs text-muted-foreground">{note ?? `Instant digital access · Secure checkout · ${MONEY_BACK_DAYS}-day money-back guarantee`}</p>
      {declineHref ? (
        <a key={declineHref} href={declineHref} className="text-xs text-muted-foreground underline underline-offset-4">
          {declineLabel}
        </a>
      ) : (
        <button type="button" onClick={onDecline} className="text-xs text-muted-foreground underline underline-offset-4">
          {declineLabel}
        </button>
      )}
    </div>
  );
}
