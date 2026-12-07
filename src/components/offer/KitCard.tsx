import type { MouseEvent } from "react";
import { BookOpen, Check, Gift, Smartphone } from "lucide-react";
import { APP_FEATURES, KIT_BONUSES, KIT_INCLUDES, type OfferKit } from "@/lib/offer-kits";

export interface KitCardProps {
  kit: OfferKit;
  /** In-site checkout URL carrying the visitor's campaign parameters. */
  href: string;
  /** Final payment URL, exposed for the tracking scripts. */
  checkoutUrl: string;
  onCheckout: (amt: string, e: MouseEvent<HTMLAnchorElement>) => void;
}

/** One front-offer kit: what it contains, the free bonus and its buy button. */
export function KitCard({ kit, href, checkoutUrl, onCheckout }: KitCardProps) {
  const headingId = `kit-${kit.amt}`;
  return (
    <article aria-labelledby={headingId} className="theme-sanctuary mx-auto flex w-full max-w-[420px] flex-col gap-4 rounded-2xl border-2 border-primary bg-card/85 p-4 text-left font-sans text-foreground">
      <a
        href={href}
        onClick={(e) => onCheckout(kit.amt, e)}
        data-checkout-url={checkoutUrl}
        className="checkout-btn go-to-checkout block w-full cursor-pointer overflow-hidden rounded-xl transition-transform hover:brightness-105 active:scale-[0.98]"
      >
        <img
          src={kit.img}
          alt={`Seed of Faith ${kit.price} — ${kit.name}`}
          width={420}
          height={420}
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(kit.fallback)) e.currentTarget.src = kit.fallback;
          }}
          className="aspect-square w-full object-cover"
        />
      </a>

      <div className="text-center">
        <h3 id={headingId} className="font-serif text-2xl font-bold text-primary">{kit.name}</h3>
        <p className="mt-1 text-base font-semibold">{kit.price} · one-time payment · no subscription</p>
      </div>

      <ul className="space-y-2.5 text-[15px] leading-snug">
        <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
          <BookOpen aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <span><b>{kit.prayers} Sacred Prayers guide (PDF)</b> — {kit.rhythm.toLowerCase()}</span>
        </li>
        {KIT_INCLUDES.map((line) => (
          <li key={line} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
            <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <span>{line}</span>
          </li>
        ))}
      </ul>

      <div className="space-y-2.5 rounded-xl border border-primary bg-primary/10 p-3 text-[15px] leading-snug">
        <p className="text-center text-sm font-bold uppercase tracking-wide text-primary">Also included — free</p>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
          <Gift aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <span><b>{KIT_BONUSES.length} bonus guides:</b> {KIT_BONUSES.map((b) => b.title).join(" · ")}</span>
        </p>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
          <Smartphone aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <span><b>Members app:</b> {APP_FEATURES.map((f) => f.title).join(" · ")}</span>
        </p>
      </div>

      <a
        href={href}
        onClick={(e) => onCheckout(kit.amt, e)}
        data-checkout-url={checkoutUrl}
        className="checkout-btn go-to-checkout block w-full cursor-pointer rounded-2xl bg-primary px-3 py-4 text-center font-serif text-xl font-bold text-primary-foreground no-underline transition-transform hover:brightness-105 active:translate-y-0.5 sm:text-2xl"
      >
        This is the life I choose — {kit.price}
      </a>
      <p className="text-center text-sm text-muted-foreground">30-day money-back guarantee</p>
    </article>
  );
}
