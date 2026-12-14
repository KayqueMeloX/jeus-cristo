import { createFileRoute } from "@tanstack/react-router";
import { DsUpsellOffer } from "@/components/ds/DsFrame";
import { DS_SEALS, dsHead } from "@/lib/ds24";

export const Route = createFileRoute("/ds/holy-seals")({
  component: DsHolySeals,
  head: () =>
    dsHead(
      "The 7 Holy Seals — $47",
      "A digital PDF prayer study with seven written family prayers, one for each day of the week. Emailed after purchase. One payment of $47. 60-day money-back guarantee.",
      "/ds/holy-seals",
    ),
});

function DsHolySeals() {
  return <DsUpsellOffer product={DS_SEALS} yesLabel="Yes, add The 7 Holy Seals for $47" />;
}
