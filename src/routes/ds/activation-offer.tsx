import { createFileRoute } from "@tanstack/react-router";
import { DsUpsellOffer } from "@/components/ds/DsFrame";
import { DS_ACTIVATION_OFFER, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/activation-offer")({
  component: DsActivationOffer,
  head: () =>
    dsHead(
      "90-Day Activation Plan — $47",
      "A digital PDF prayer plan with 90 days of written morning prayers, a daily scripture and reflection, weekly declarations and a printable tracker. One-time payment of $47. Emailed after purchase. 60-day money-back guarantee.",
      "/ds/activation-offer",
    ),
});

function DsActivationOffer() {
  return (
    <DsUpsellOffer
      product={DS_ACTIVATION_OFFER}
      yesLabel="Yes, add the 90-Day Faith Activation Plan for $47"
    />
  );
}
