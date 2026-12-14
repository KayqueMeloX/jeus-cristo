import { createFileRoute } from "@tanstack/react-router";
import { DsBuyLink, DsFrame, DsOrderBox, DsProductFacts } from "@/components/ds/DsFrame";
import { DS_GUARANTEE_LINE, DS_KITS, DS_PSALM91, DS_SUPPORT_EMAIL, dsHead, type DsProduct } from "@/lib/ds24";

const TITLE = "Seed of Faith — Digital Prayer Guides";
const DESC =
  "Four digital prayer kits in PDF, from $27 to $100, one payment each. Download after purchase. 60-day money-back guarantee. Orders are billed by Digistore24.";

export const Route = createFileRoute("/ds/")({
  component: DsSalesPage,
  head: () => dsHead(TITLE, DESC, "/ds"),
});

const FAQ = [
  {
    q: "What am I buying?",
    a: "A digital prayer kit: PDF files, and MP3 audio on the $47, $77 and $100 kits. Nothing is shipped. You can read or play the files on a phone, tablet or computer.",
  },
  {
    q: "What do the four kits cost?",
    a: "Essential Blessing Kit $27 (60 prayers). Family & Provision Kit $47 (120 prayers). Restoration Kit $77 (180 prayers). Complete Kingdom Kit $100 (240 prayers). Each price is a single payment in USD. There is no subscription.",
  },
  {
    q: "When do I receive the files?",
    a: "After payment, Digistore24 shows a receipt page with your download link and emails that link to the address you entered at checkout.",
  },
  {
    q: "Who charges my card?",
    a: "Digistore24 Inc. is the retailer and charges the card. The charge on your statement appears as Digistore24.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes. Every product on this page has a 60-day money-back guarantee, counted from the purchase date. See the refund policy.",
  },
  {
    q: "Is the Psalm 91 pack required?",
    a: "No. It is a separate $17 digital add-on (one PDF and three MP3 files). Buy it only if you want it.",
  },
];

function DsSalesPage() {
  return (
    <DsFrame badge="sales">
      <p className="text-sm uppercase tracking-widest text-muted-foreground">Digital devotional downloads</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight">Seed of Faith prayer guides</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Written prayer guides in PDF, sold as four kits. You pay once, in US dollars, on a Digistore24 order form. After purchase, Digistore24 emails the download link. Nothing is shipped. {DS_GUARANTEE_LINE}
      </p>

      <section className="mt-10" aria-labelledby="kits-title">
        <h2 id="kits-title" className="font-serif text-2xl font-semibold">
          The four kits
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">Choose one kit. Each button opens that kit’s Digistore24 order form.</p>
        <div id="kits" className="mt-6 space-y-6">
          {DS_KITS.map((kit) => (
            <KitOffer key={kit.id} kit={kit} />
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="addon-title">
        <h2 id="addon-title" className="font-serif text-2xl font-semibold">
          Optional add-on
        </h2>
        <KitOffer kit={DS_PSALM91} />
      </section>

      <section className="mt-10" aria-labelledby="delivery-title">
        <h2 id="delivery-title" className="font-serif text-2xl font-semibold">
          How delivery works
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Choose a kit and pay on the Digistore24 order form. The price on the button is the price of that product.</li>
          <li>Digistore24 shows your receipt with the download link.</li>
          <li>Digistore24 also emails the download link to the address used at checkout.</li>
        </ol>
      </section>

      <section id="guarantee" className="mt-10 rounded-xl border border-border p-5" aria-labelledby="guarantee-title">
        <h2 id="guarantee-title" className="font-serif text-2xl font-semibold">
          60-day money-back guarantee
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {DS_GUARANTEE_LINE} Digistore24 issues the refund to the original payment method. The same guarantee is printed in each order box above. Details are on the <a href="/ds/refund" className="underline">refund policy</a>.
        </p>
      </section>

      <section id="faq" className="mt-10" aria-labelledby="faq-title">
        <h2 id="faq-title" className="font-serif text-2xl font-semibold">
          Questions
        </h2>
        <dl className="mt-4 space-y-4">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-xl border border-border p-4">
              <dt className="font-semibold">{item.q}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="contact" className="mt-10" aria-labelledby="contact-title">
        <h2 id="contact-title" className="font-serif text-2xl font-semibold">
          Contact
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Questions about an order or a download: email <a className="underline" href={`mailto:${DS_SUPPORT_EMAIL}`}>{DS_SUPPORT_EMAIL}</a>. We reply within 24 hours. For a receipt or a refund, you can also write to Digistore24 at <a className="underline" href="https://www.digistore24.com/support" rel="noopener noreferrer">digistore24.com/support</a>.
        </p>
      </section>
    </DsFrame>
  );
}

function KitOffer({ kit }: { kit: DsProduct }) {
  return (
    <article className="rounded-xl border border-border p-5">
      <h3 className="font-serif text-xl font-semibold">{kit.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{kit.summary}</p>
      <p className="mt-4 text-3xl font-semibold">
        ${kit.price} <span className="text-base font-normal text-muted-foreground">USD, one time</span>
      </p>
      <DsProductFacts product={kit} />
      <DsOrderBox>
        <DsBuyLink productId={kit.id}>Buy for ${kit.price}</DsBuyLink>
      </DsOrderBox>
    </article>
  );
}
