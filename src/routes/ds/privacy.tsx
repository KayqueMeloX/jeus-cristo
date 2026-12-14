import { createFileRoute } from "@tanstack/react-router";
import { DsFrame } from "@/components/ds/DsFrame";
import { DS_SUPPORT_EMAIL, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/privacy")({
  component: DsPrivacy,
  head: () => dsHead("Privacy policy", "How My Faith Sanctuary and Digistore24 handle information for the digital products sold on these pages.", "/ds/privacy"),
});

function DsPrivacy() {
  return (
    <DsFrame>
      <h1 className="font-serif text-3xl font-semibold">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">These pages: jesuscristoapp.com/ds</p>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Who we are</h2>
        <p>The pages under /ds describe digital prayer guides sold through Digistore24. For a privacy question, email <a className="underline" href={`mailto:${DS_SUPPORT_EMAIL}`}>{DS_SUPPORT_EMAIL}</a>.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Payments</h2>
        <p>Digistore24 Inc. is the retailer. Digistore24 collects the name, email and payment details needed to complete the order. We do not store card numbers. Digistore24 may send us the buyer’s name and email so we can help with a download or a refund.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">What these pages collect</h2>
        <p>These pages do not include an advertising pixel. The sales page and the thank-you page load Digistore24’s trusted-badge script from digistore24.com, which Digistore24 uses to display its retailer badge. The web server may log the usual technical data for a page request, such as IP address, browser and the page requested.</p>
        <p>If you email us, we use that message to answer you.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Sharing and retention</h2>
        <p>We do not sell personal information. We keep order correspondence for as long as we need it to deliver a file, handle a refund, or meet a legal duty.</p>
      </section>

      <section className="mt-8 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-semibold">Your request</h2>
        <p>Email us to ask for a copy of the information we hold, a correction, or deletion, and we will respond as the law requires. Payment records held by Digistore24 are requested from Digistore24.</p>
      </section>
    </DsFrame>
  );
}
