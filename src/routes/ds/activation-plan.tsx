import { createFileRoute } from "@tanstack/react-router";
import { DsUpsellOffer } from "@/components/ds/DsFrame";
import { DS_ACTIVATION, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/activation-plan")({
  component: DsActivationPlan,
  head: () =>
    dsHead(
      "90-Day Faith Activation Plan — $97",
      "A digital PDF prayer plan with 90 days of written morning prayers, a daily scripture and reflection, weekly declarations and a printable tracker. Emailed after purchase. One payment of $97. 60-day money-back guarantee.",
      "/ds/activation-plan",
    ),
});

function DsActivationPlan() {
  return <DsUpsellOffer product={DS_ACTIVATION} yesLabel="Yes, add the 90-Day Faith Activation Plan for $97" />;
}
