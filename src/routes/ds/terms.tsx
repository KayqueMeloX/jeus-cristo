import { createFileRoute } from "@tanstack/react-router";
import { DsFrame } from "@/components/ds/DsFrame";
import { DS_SUPPORT_EMAIL, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/terms")({
  component: DsTerms,
  head: () => dsHead("Terms of sale", "Terms for the digital prayer guides sold on these pages through Digistore24.", "/ds/terms"),
});

function DsTerms() {
  return (
    <DsFrame>
      <h1 className="font-serif text-3xl font-semibold">Terms of sale</h1>
      <p className="mt-2 text-sm text-muted-foreground">These pages: jesuscristoapp.com/ds</p>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">The products</h2>
        <p>We sell digital files: PDF prayer guides and, on some kits, MP3 audio. The Sanctuary VIP Pass also includes a web app that opens in a browser. Online access to that web app is for 12 months from the purchase date. The PDF is yours to download and keep. Nothing is shipped. The sales page lists the price and the files for each product. Each price is a single payment in USD. These products are not a subscription.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Who sells them</h2>
        <p>Digistore24 Inc. is the retailer and the merchant of record. Digistore24 charges the card, shows the receipt, and emails the download link. Digistore24’s own terms apply to the payment.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">What the files are</h2>
        <p>The files are written prayers and readings for personal use. They are not financial, medical, legal or psychological advice, and they are not a promise of income, health, or any other result.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Refunds</h2>
        <p>The <a className="underline" href="/ds/refund">refund policy</a> is a 60-day money-back guarantee. Digistore24 issues the refund.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Use of the files</h2>
        <p>The files are for your personal use. Please do not resell or redistribute them.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Contact</h2>
        <p>Email <a className="underline" href={`mailto:${DS_SUPPORT_EMAIL}`}>{DS_SUPPORT_EMAIL}</a>.</p>
      </section>
    </DsFrame>
  );
}
