import { createFileRoute } from "@tanstack/react-router";
import { DsUpsellOffer } from "@/components/ds/DsFrame";
import { DS_ACTIVATION_OFFER, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/activation-offer")({
  component: DsActivationOffer,
  head: () =>
    dsHead(
      "90-Day Faith Activation Plan — $47",
      "The same digital PDF prayer plan that is also sold for $97. On this page the price is $47, one time. Emailed after purchase. 60-day money-back guarantee.",
      "/ds/activation-offer",
    ),
});

function DsActivationOffer() {
  return (
    <DsUpsellOffer
      product={DS_ACTIVATION_OFFER}
      note="The same plan is sold on its own for $97. The price on this page is $47."
      yesLabel="Yes, add the 90-Day Faith Activation Plan for $47"
    />
  );
}
