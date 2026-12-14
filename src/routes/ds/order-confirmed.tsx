import { createFileRoute } from "@tanstack/react-router";
import { DsFrame } from "@/components/ds/DsFrame";
import { DS_BILLING_SENTENCE, DS_GUARANTEE_LINE, DS_SUPPORT_EMAIL, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/order-confirmed")({
  component: DsOrderConfirmed,
  head: () => dsHead("Order confirmed", "Your Digistore24 receipt and email contain the download link. The charge on your statement appears as Digistore24.", "/ds/order-confirmed"),
});

function DsOrderConfirmed() {
  return (
    <DsFrame badge="thankyou">
      <h1 className="font-serif text-3xl font-semibold">Thank you. Your order is confirmed.</h1>
      <section className="mt-6 space-y-3 text-sm text-muted-foreground">
        <h2 className="font-serif text-xl font-semibold text-foreground">How to open your download</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Digistore24 shows a receipt page after payment. The download link is on that page.</li>
          <li>Digistore24 also emails the link to the address used at checkout. Check the spam folder if it is not in the inbox.</li>
          <li>If the email does not arrive, write to us and we will help you find the order.</li>
        </ol>
      </section>
      <section className="mt-6 space-y-2 text-sm text-muted-foreground">
        <p>The product is a digital download. Digistore24 emails the download link after purchase. Nothing is shipped.</p>
        <p>
          <strong className="text-foreground">{DS_BILLING_SENTENCE}</strong>
        </p>
        <p>
          <strong className="text-foreground">{DS_GUARANTEE_LINE}</strong> See the <a href="/ds/refund" className="underline">refund policy</a>.
        </p>
        <p>
          <strong className="text-foreground">Support:</strong> email <a className="underline" href={`mailto:${DS_SUPPORT_EMAIL}`}>{DS_SUPPORT_EMAIL}</a>. We reply within 24 hours. Digistore24 support: <a className="underline" href="https://www.digistore24.com/support" rel="noopener noreferrer">https://www.digistore24.com/support</a>.
        </p>
      </section>
    </DsFrame>
  );
}
