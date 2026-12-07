import { Gift, Smartphone } from "lucide-react";
import { APP_FEATURES, KIT_BONUSES } from "@/lib/offer-kits";

/** Everything a buyer receives besides the Sacred Prayers guide, shown above the kits. */
export function BonusStack() {
  const extras = KIT_BONUSES.length + APP_FEATURES.length;
  return (
    <section aria-labelledby="bonus-stack-heading" className="theme-sanctuary mx-auto max-w-[640px] rounded-2xl border-2 border-primary bg-card/85 p-5 text-left font-sans text-foreground">
      <p className="text-center text-sm font-bold uppercase tracking-widest text-primary">Not just a list of prayers</p>
      <h2 id="bonus-stack-heading" className="mt-1 text-center font-serif text-2xl font-bold sm:text-3xl">
        Every Seed of Faith includes <span className="text-primary">{extras} free extras</span>
      </h2>
      <p className="mt-2 text-center text-base text-muted-foreground">Your Sacred Prayers guide, plus all of this at no extra cost — whichever seed you choose.</p>

      <h3 className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-lg font-bold text-primary">
        <Gift aria-hidden="true" className="h-5 w-5 shrink-0" />{KIT_BONUSES.length} free bonus guides (PDF)
      </h3>
      <ul className="mt-2 space-y-2 text-[15px] leading-snug">
        {KIT_BONUSES.map((b) => (
          <li key={b.pdf} className="rounded-lg border border-border bg-background/60 p-3"><b>{b.title}</b> — {b.summary}</li>
        ))}
      </ul>

      <h3 className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-lg font-bold text-primary">
        <Smartphone aria-hidden="true" className="h-5 w-5 shrink-0" />Unlocked in your members app
      </h3>
      <ul className="mt-2 grid grid-cols-1 gap-2 text-[15px] leading-snug sm:grid-cols-2">
        {APP_FEATURES.map((f) => (
          <li key={f.title} className="rounded-lg border border-border bg-background/60 p-3"><b>{f.title}</b> — {f.summary}</li>
        ))}
      </ul>
    </section>
  );
}
