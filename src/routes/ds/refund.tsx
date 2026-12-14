import { createFileRoute } from "@tanstack/react-router";
import { DsFrame } from "@/components/ds/DsFrame";
import { RefundPolicy } from "@/components/ds/RefundPolicy";
import { dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/refund")({
  component: DsRefund,
  head: () => dsHead("Refund policy — 60-day money-back guarantee", "Every Digistore24 product on this site can be refunded within 60 days of purchase. Digistore24 issues the refund.", "/ds/refund"),
});

function DsRefund() {
  return (
    <DsFrame>
      <RefundPolicy backHref="/ds" backLabel="Back to the kits" />
    </DsFrame>
  );
}
