import { DS_GUARANTEE_LINE, DS_SUPPORT_EMAIL } from "@/lib/ds24";

/** Same 60-day Digistore24 policy on /refund and /ds/refund. */
export function RefundPolicy({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  return (
    <>
      <h1 className="font-serif text-3xl font-semibold">Refund policy</h1>
      <p className="mt-4 text-lg font-semibold">{DS_GUARANTEE_LINE}</p>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">The guarantee</h2>
        <p>Every product sold on these pages is covered by a 60-day money-back guarantee, counted from the date of purchase. You can request a full refund within those 60 days.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Who issues the refund</h2>
        <p>Digistore24 is the retailer, so Digistore24 issues the refund to the original payment method.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">How to request a refund</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Use the link in your Digistore24 order email, or</li>
          <li>Contact Digistore24 at <a className="underline" href="https://www.digistore24.com/support" rel="noopener noreferrer">https://www.digistore24.com/support</a>, or</li>
          <li>Email <a className="underline" href={`mailto:${DS_SUPPORT_EMAIL}`}>{DS_SUPPORT_EMAIL}</a>. We reply within 24 hours.</li>
        </ul>
      </section>

      <p className="mt-8 text-sm">
        <a href={backHref} className="underline">{backLabel}</a>
      </p>
    </>
  );
}
