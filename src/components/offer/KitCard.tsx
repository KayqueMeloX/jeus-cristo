import type { MouseEvent } from "react";
import { Check } from "lucide-react";
import { KIT_BONUSES, type OfferKit } from "@/lib/offer-kits";

export interface KitCardProps {
  kit: OfferKit;
  /** In-site checkout URL carrying the visitor's campaign parameters. */
  href: string;
  /** Final payment URL, exposed for the tracking scripts. */
  checkoutUrl: string;
  onCheckout: (amt: string, e: MouseEvent<HTMLAnchorElement>) => void;
}

/** One front-offer kit: picture, name and price, what it contains and its buy button. */
export function KitCard({ kit, href, checkoutUrl, onCheckout }: KitCardProps) {
  const headingId = `kit-${kit.amt}`;
  const price = <span translate="no" className="notranslate">{kit.price}</span>;
  const lines = [
    <><b>{kit.prayers} Sacred Prayers</b> guide (PDF) — {kit.rhythm.toLowerCase()}</>,
    <><b>{KIT_BONUSES.length} free bonus guides</b> (PDF)</>,
    <><b>Members app</b> with guided prayer audios</>,
  ];
  return (
    <article aria-labelledby={headingId} className="theme-sanctuary mx-auto flex w-full max-w-[420px] flex-col gap-3 text-foreground">
      <a
        href={href}
        onClick={(e) => onCheckout(kit.amt, e)}
        data-checkout-url={checkoutUrl}
        className="checkout-btn go-to-checkout relative block w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-primary shadow-[0_0_28px_-8px_var(--primary)] transition-transform hover:brightness-105 active:scale-[0.98]"
      >
        {kit.badge ? (
          <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-b-lg bg-primary px-3 py-1 font-sans text-xs font-bold uppercase tracking-wide text-primary-foreground">
            ★ {kit.badge}
          </span>
        ) : null}
        <img
          src={kit.img}
          alt={`${kit.title} ${kit.price} — ${kit.name}`}
          width={420}
          height={420}
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(kit.fallback)) e.currentTarget.src = kit.fallback;
          }}
          className="aspect-square w-full object-cover"
        />
      </a>

      <h3 id={headingId} className="text-center font-serif text-2xl text-primary">{kit.title} — {price}</h3>

      <ul className="space-y-2 rounded-xl border border-primary/40 bg-card/80 p-4 text-left font-sans text-base leading-snug">
        {lines.map((line, i) => (
          <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
            <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <span>{line}</span>
          </li>
        ))}
      </ul>

      <a
        href={href}
        onClick={(e) => onCheckout(kit.amt, e)}
        data-checkout-url={checkoutUrl}
        className="checkout-btn go-to-checkout block w-full cursor-pointer rounded-xl bg-primary px-3 py-4 text-center font-sans text-lg font-bold text-primary-foreground no-underline transition-transform hover:brightness-105 active:translate-y-0.5"
      >
        Choose this Seed – {price} USD
      </a>
      <p className="text-center font-sans text-sm text-muted-foreground">
        One-time charge of {price}. No subscription · 30-day money-back guarantee
      </p>
    </article>
  );
}
