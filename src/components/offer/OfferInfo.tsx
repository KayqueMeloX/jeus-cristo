import { LockKeyhole, Mail, Smartphone, type LucideIcon } from "lucide-react";
import { KIT_BONUSES } from "@/lib/offer-kits";

const ASSURANCES: readonly { label: string; Icon: LucideIcon }[] = [
  { label: "Delivered by email after payment", Icon: Mail },
  { label: "100% digital – no shipping", Icon: Smartphone },
  { label: "Secure checkout", Icon: LockKeyhole },
];

/** Short "what you receive" summary; it lists only what every kit really delivers. */
export function OfferInfo() {
  return (
    <section id="cleanInfo" aria-label="What you receive" className="theme-sanctuary mx-auto my-8 flex max-w-[440px] flex-col gap-2.5">
      <p className="rounded-xl border border-primary/40 bg-card/80 px-4 py-4 text-lg leading-relaxed text-foreground">
        <b className="text-primary">What you receive:</b> your Sacred Prayers guide (PDF), <b className="text-primary">{KIT_BONUSES.length} free bonus guides</b> and
        the <b className="text-primary">members app</b> with guided prayer audios.
      </p>
      <ul className="flex flex-col gap-2.5">
        {ASSURANCES.map(({ label, Icon }) => (
          <li key={label} className="flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-card/80 px-3 py-2.5 font-sans text-base text-foreground">
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
            {label}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-base italic text-primary">
        Backed by our 30-day money-back guarantee – see our{" "}
        <a href="/refund" className="font-bold underline">Refund Policy</a>
      </p>
    </section>
  );
}
