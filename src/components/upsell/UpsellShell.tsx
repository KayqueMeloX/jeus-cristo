import { useEffect, useState, type ReactNode } from "react";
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

/** Shared layout for upsell pages: thank-you note, headline, optional VSL with timed offer reveal. */
export function UpsellShell({ eyebrow, title, videoSrc, videoPoster, revealAfter = 0, children }: UpsellShellProps) {
  const [revealed, setRevealed] = useState(!videoSrc || revealAfter <= 0);

  useEffect(() => {
    // Meta events for this page come from /purchase-tracker.js, loaded once in the root layout.
    rememberPurchase(window.location.search);
  }, []);

  return (
    <div className="theme-sanctuary min-h-screen bg-background text-foreground">
      <div className="border-b border-border bg-card px-4 py-3 text-center text-sm">
        Thank you — one more step to complete your setup. Your guide will be sent to the email used at checkout.
      </div>
      <main className="mx-auto max-w-2xl px-4 py-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
        {videoSrc && (
          <VslPlayer src={videoSrc} poster={videoPoster} onProgress={(t) => { if (!revealed && t >= revealAfter) setRevealed(true); }} />
        )}
        <div className="mt-8">
          {revealed ? children : (
            <p className="text-sm text-muted-foreground">Keep watching — your next step will appear below the video.</p>
          )}
        </div>
      </main>
      <footer className="pb-8 text-center text-xs text-muted-foreground">
        <p>Billing is processed securely by Mundpay.</p>
        <p className="mt-1">Your product download link is sent to your checkout email. 30-day money-back guarantee.</p>
        <p className="mt-2"><a href="/imprint" className="underline">Imprint</a> · <a href="/terms" className="underline">Terms</a> · <a href="/privacy" className="underline">Privacy</a> · <a href="/refund" className="underline">Refund</a></p>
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
}

/** Price box with buy button and "no thanks" link. */
export function OfferCard({ price, buyHref, buyLabel, note, declineLabel, onDecline, children, oneClick }: OfferCardProps) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border-2 border-primary bg-card p-6">
      {children}
      <p className="text-5xl font-bold text-primary">{price}</p>
      {oneClick ?? (
        <a href={buyHref} className="block w-full rounded-xl bg-primary px-5 py-4 text-base font-bold text-primary-foreground shadow-lg transition-opacity hover:opacity-90">
          {buyLabel}
        </a>
      )}
      <p className="text-xs text-muted-foreground">{note ?? "Instant digital access · Secure checkout · 30-day money-back guarantee"}</p>
      <button type="button" onClick={onDecline} className="text-xs text-muted-foreground underline underline-offset-4">
        {declineLabel}
      </button>
    </div>
  );
}
