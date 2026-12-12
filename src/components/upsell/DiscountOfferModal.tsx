export interface DiscountOfferModalProps {
  open: boolean;
  /** Checkout link of the discounted plan. */
  buyHref: string;
  /** Continues the funnel without buying. */
  onDecline: () => void;
}

/** Plain second offer shown when the buyer declines the 90-Day Activation Plan: same plan, lower price, no game. */
export function DiscountOfferModal({ open, buyHref, onDecline }: DiscountOfferModalProps) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="discount-offer-title" className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 text-center shadow-2xl">
        <h2 id="discount-offer-title" className="text-2xl font-bold">
          Special offer: get the 90-Day Activation Plan for <span translate="no">$47</span>
        </h2>
        <p className="text-sm text-muted-foreground">The same 90-day plan, at a lower price. One-time payment, covered by the 30-day money-back guarantee.</p>
        <a href={buyHref} className="block w-full rounded-xl bg-primary px-5 py-4 font-bold text-primary-foreground">
          Get my plan for <span translate="no">$47</span>
        </a>
        <button type="button" onClick={onDecline} className="text-xs text-muted-foreground underline underline-offset-4">
          No thanks
        </button>
      </div>
    </div>
  );
}
