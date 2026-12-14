import { createFileRoute } from "@tanstack/react-router";
import { DsUpsellOffer } from "@/components/ds/DsFrame";
import { DS_VIP, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/vip-pass")({
  component: DsVipPass,
  head: () =>
    dsHead(
      "Sanctuary VIP Pass — $37",
      "A PDF devotional and a web app that opens in the browser. Digistore24 emails both links after purchase. One payment of $37. No subscription. 60-day money-back guarantee.",
      "/ds/vip-pass",
    ),
});

function DsVipPass() {
  return <DsUpsellOffer product={DS_VIP} yesLabel="Yes, add the Sanctuary VIP Pass for $37" />;
}
