import { createFileRoute } from "@tanstack/react-router";
import { DsFrame } from "@/components/ds/DsFrame";
import { RefundPolicy } from "@/components/ds/RefundPolicy";

export const Route = createFileRoute("/refund")({
  component: Refund,
  head: () => ({
    meta: [
      { title: "Refund policy — 60-day money-back guarantee" },
      { name: "description", content: "Every product can be refunded within 60 days of purchase. Digistore24 issues the refund." },
    ],
  }),
});

/** Rendered here, not in an iframe, so /refund itself contains the policy. */
function Refund() {
  return (
    <DsFrame>
      <RefundPolicy backHref="/" backLabel="Back" />
    </DsFrame>
  );
}
