import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OfferCard, UpsellShell } from "@/components/upsell/UpsellShell";
import { isDigistoreCheckout } from "@/config/checkout";
import { DigistoreUpsell } from "@/components/ds/DigistoreScript";
import { upsellActionHref } from "@/lib/funnel-upsell";
import { memberAppUrl } from "@/lib/upsell-flow";
import { MUNDPAY_UPSELL_SCRIPT, followUpsellLink, funnelKit, type FunnelKit } from "@/lib/mundpay-upsell-links";
import vslVideo from "@/assets/faith_protection_message.mp4.asset.json";
import vslCover from "@/assets/faith_protection_cover.jpg.asset.json";

export const Route = createFileRoute("/faith-protection")({
  component: FaithProtection,
  head: () => ({
    scripts: isDigistoreCheckout() ? [] : [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    meta: [
      { title: "The 7 Holy Seals — Family Prayer Study" },
      { name: "description", content: "One-time offer for new members: a guided prayer study for your family's protection and peace." },
      { property: "og:title", content: "The 7 Holy Seals — Family Prayer Study" },
      { property: "og:description", content: "A guided prayer study for your family's protection and peace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function FaithProtection() {
  const [search, setSearch] = useState("");
  const [kit, setKit] = useState<FunnelKit | null>(null);
  useEffect(() => {
    setSearch(window.location.search);
    setKit(funnelKit(window.location.search));
  }, []);
  return (
    <>
    <UpsellShell eyebrow="Optional add-on" title={<>The 7 Holy Seals — <span className="text-primary">$47</span>, one-time payment</>}
      videoSrc={vslVideo.url}
      videoPoster={vslCover.url}
    >
      <OfferCard
        price="$47"
        buyHref={upsellActionHref({ kit, step: "u3", plan: "protection", search }) ?? ""}
        onBuyClick={isDigistoreCheckout() || kit ? (e) => followUpsellLink(e, "protection") : undefined}
        declineHref={upsellActionHref({ kit, step: "u3", plan: "protection", search, decline: true })}
        buyLabel="Yes — add the 7 Holy Seals for $47"
        declineLabel="No thanks, take me to my Sanctuary"
        onDecline={() => { window.location.href = memberAppUrl(); }}
      >
        <p className="text-sm text-muted-foreground">A digital PDF prayer study with seven written prayers, one for each day of the week, to read at home with your family. Sent to your email.</p>
      </OfferCard>
    </UpsellShell>
    {isDigistoreCheckout() ? <DigistoreUpsell key={search || "ds"} /> : null}
    </>
  );
}
