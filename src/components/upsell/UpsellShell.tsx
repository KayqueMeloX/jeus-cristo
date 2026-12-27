import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { VslPlayer } from "./VslPlayer";
import { rememberPurchase } from "@/lib/upsell-flow";

export interface UpsellShellProps {
  eyebrow: string;
  title: ReactNode;
  /** Optional VSL (mp4/hosted video URL). Without it the offer shows immediately. */
  videoSrc?: string;
  videoPoster?: string;
  /** Seconds of video before the offer appears. */
  revealAfter?: number;
  children: ReactNode;
}

/** Shared layout for upsell pages: warning bar, headline, optional VSL with timed offer reveal. */
export function UpsellShell({ eyebrow, title, videoSrc, videoPoster, revealAfter = 0, children }: UpsellShellProps) {
  const [revealed, setRevealed] = useState(!videoSrc || revealAfter <= 0);

  useEffect(() => {
    // Meta events for this page come from /purchase-tracker.js, loaded once in the root layout.
    rememberPurchase(window.location.search);
  }, []);

  return (
    <div className="theme-sanctuary min-h-screen bg-background text-foreground">
      <div className="bg-red-600 px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
        ⚠ Do not close this page or press the back button. Your spiritual journey is not yet complete.
      </div>
      <div className="border-b border-border bg-card px-4 py-3 text-center text-sm">
        ✅ Your order is confirmed. Your guide was sent to your email.
      </div>
      <main className="mx-auto max-w-2xl px-4 py-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
        {videoSrc && (
          <VslPlayer src={videoSrc} poster={videoPoster} onProgress={(t) => { if (!revealed && t >= revealAfter) setRevealed(true); }} />
        )}
        <div className="mt-8">
          {!revealed && (
            <p className="text-sm text-muted-foreground">Keep watching — your next step will appear below the video.</p>
          )}
          {/* Keep Mundpay 1-click anchors in the DOM so link.js can resolve them before the VSL reveal. */}
          <div className={revealed ? "block" : "hidden"} hidden={!revealed}>
            {children}
          </div>
        </div>
      </main>
      <footer className="pb-8 text-center text-xs text-muted-foreground">
        <p>Billing is processed securely by Mundpay.</p>
        <p className="mt-1">Your product download link is sent to your checkout email. 30-day money-back guarantee.</p>
        <p className="mt-2"><a href="/terms" className="underline">Terms</a> · <a href="/privacy" className="underline">Privacy</a> · <a href="/refund" className="underline">Refund</a></p>
      </footer>
    </div>
  );
}

export interface OfferCardProps {
  price: string;
  regularPrice?: string;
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
export function OfferCard({ price, regularPrice, buyHref, buyLabel, note, declineLabel, onDecline, children, oneClick, onBuyClick, declineHref }: OfferCardProps) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border-2 border-primary bg-card p-6">
      {children}
      {regularPrice && (
        <p className="text-muted-foreground">Regular price <span className="line-through">{regularPrice}</span></p>
      )}
      <p className="text-5xl font-bold text-primary">{price}</p>
      {oneClick ?? (
        <a key={buyHref} href={buyHref} onClick={onBuyClick} className="block w-full rounded-xl bg-primary px-5 py-4 text-base font-bold text-primary-foreground shadow-lg transition-opacity hover:opacity-90">
          {buyLabel}
        </a>
      )}
      <p className="text-xs text-muted-foreground">{note ?? "Instant digital access · Secure checkout · 30-day money-back guarantee"}</p>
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

export interface ContentsOfferItem {
  icon: string;
  lead: string;
  rest?: string;
}

export interface ContentsOfferProps {
  title: string;
  items: readonly ContentsOfferItem[];
  cardNote: string;
  /** Shown below the card when the offer still displays a price. */
  price?: string;
  chargeNote?: string;
  buyHref: string;
  buyLabel: string;
  note?: string;
  declineLabel: string;
  onDecline: () => void;
  /** Optional custom buy button replacing the default link. */
  oneClick?: ReactNode;
  /** Runs on the default buy link's click (Mundpay 1-click links). */
  onBuyClick?: ((e: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  /** When set, the decline is a link to this URL instead of a button. */
  declineHref?: string | undefined;
}

const CONTENTS_BUY_CLASS =
  "block w-full rounded-xl bg-primary px-5 py-4 text-base font-bold text-primary-foreground shadow-[0_0_28px_color-mix(in_oklab,var(--primary)_55%,transparent)] transition-opacity hover:opacity-90";

/** Contents card with the buy button and decline link below, used by the first and last upsells. */
export function ContentsOffer({
  title,
  items,
  cardNote,
  price,
  chargeNote,
  buyHref,
  buyLabel,
  note,
  declineLabel,
  onDecline,
  oneClick,
  onBuyClick,
  declineHref,
}: ContentsOfferProps) {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="rounded-2xl border border-primary/50 bg-card px-5 py-6 text-left shadow-[0_0_24px_color-mix(in_oklab,var(--primary)_12%,transparent)]">
        <h2 className="font-display text-center text-2xl font-semibold text-primary">{title}</h2>
        <ul className="mt-5 space-y-2.5">
          {items.map((item) => (
            <li key={item.lead} className="flex gap-2.5 text-sm leading-snug text-foreground">
              <span aria-hidden="true" className="mt-0.5 shrink-0">
                {item.icon}
              </span>
              <span>
                <strong className="font-semibold">{item.lead}</strong>
                {item.rest}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-center text-xs text-muted-foreground">{cardNote}</p>
      </div>
      {price && <p className="font-display text-5xl font-bold text-primary">{price}</p>}
      {oneClick ?? (
        <a key={buyHref} href={buyHref} onClick={onBuyClick} className={CONTENTS_BUY_CLASS}>
          {buyLabel}
        </a>
      )}
      {chargeNote && <p className="text-xs text-muted-foreground">{chargeNote}</p>}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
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
