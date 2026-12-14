import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OfferCard, UpsellShell } from "@/components/upsell/UpsellShell";
import { BlessingWheel } from "@/components/upsell/BlessingWheel";
import vslCover from "@/assets/faith_activation_cover.jpg.asset.json";
import vslVideo from "@/assets/faith_activation_message.mp4.asset.json";
import { isDigistoreCheckout } from "@/config/checkout";
import { DigistoreUpsell } from "@/components/ds/DigistoreScript";
import { upsellActionHref } from "@/lib/funnel-upsell";
import { MUNDPAY_UPSELL_SCRIPT, followUpsellLink, funnelKit, type FunnelKit } from "@/lib/mundpay-upsell-links";

export const Route = createFileRoute("/faith-activation")({
  component: FaithActivation,
  head: () => ({
    scripts: isDigistoreCheckout() ? [] : [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    meta: [
      { title: "Your 90-Day Faith & Abundance Activation Plan" },
      { name: "description", content: "One-time offer for new members: a guided 90-day daily path of prayer, scripture and declarations." },
      { property: "og:title", content: "Your 90-Day Faith & Abundance Activation Plan" },
      { property: "og:description", content: "A guided 90-day daily path of prayer, scripture and declarations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

const INCLUDES = [
  "90 days of guided morning prayers",
  "A daily scripture and reflection",
  "Spoken declarations for each week",
  "Printable 90-day progress tracker",
];

function FaithActivation() {
  const navigate = useNavigate();
  const [wheel, setWheel] = useState(false);
  const [search, setSearch] = useState("");
  const [kit, setKit] = useState<FunnelKit | null>(null);
  useEffect(() => {
    setSearch(window.location.search);
    const k = funnelKit(window.location.search);
    setKit(k);
    // A declined first offer returns here with d=1 (Mundpay) or the Digistore24 downsell URL: open the wheel.
    if (new URLSearchParams(window.location.search).get("d") === "1" && (isDigistoreCheckout() || k)) setWheel(true);
  }, []);

  return (
    <>
    <UpsellShell
      eyebrow="A private message for you"
      title={<>Watch this short message from the Archangel <span className="text-primary">before you continue.</span></>}
      videoSrc={vslVideo.url}
      videoPoster={vslCover.url}
      revealAfter={120}
    >
      <OfferCard
        regularPrice="$197"
        price="$97"
        buyHref={upsellActionHref({ kit, step: "u1", plan: "activation", search }) ?? ""}
        onBuyClick={isDigistoreCheckout() || kit ? (e) => followUpsellLink(e, "activation") : undefined}
        declineHref={upsellActionHref({ kit, step: "u1", plan: "activation", search, decline: true })}
        buyLabel="Yes — add my 90-Day Activation Plan for $97"
        declineLabel="No thanks, I'll try to apply my Blueprint on my own"
        onDecline={() => setWheel(true)}
      >
        <ul className="space-y-2 text-left text-sm">
          {INCLUDES.map((i) => <li key={i}>✓ {i}</li>)}
        </ul>
      </OfferCard>
    </UpsellShell>
    {/* Outside the shell so it can open before the video reveals the offer; same theme tokens as the shell. */}
    <div className="theme-sanctuary text-foreground">
      <BlessingWheel
        open={wheel}
        buyHref={upsellActionHref({ kit, step: "d1", plan: "activationDiscount", search }) ?? ""}
        onBuyClick={isDigistoreCheckout() || kit ? (e) => followUpsellLink(e, "activationDiscount") : undefined}
        declineHref={upsellActionHref({ kit, step: "d1", plan: "activationDiscount", search, decline: true })}
        onDecline={() => navigate({ to: "/faith-journey" })}
      />
    </div>
    {isDigistoreCheckout() ? <DigistoreUpsell key={search || "ds"} /> : null}
    </>
  );
}
