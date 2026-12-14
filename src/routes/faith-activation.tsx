import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OfferCard, UpsellShell } from "@/components/upsell/UpsellShell";
import vslCover from "@/assets/faith_activation_cover.jpg.asset.json";
import vslVideo from "@/assets/faith_activation_message.mp4.asset.json";
import { isDigistoreCheckout, MONEY_BACK_DAYS } from "@/config/checkout";
import { DigistoreUpsell } from "@/components/ds/DigistoreScript";
import { upsellActionHref } from "@/lib/funnel-upsell";
import { MUNDPAY_UPSELL_SCRIPT, followUpsellLink, funnelKit, type FunnelKit } from "@/lib/mundpay-upsell-links";

export const Route = createFileRoute("/faith-activation")({
  component: FaithActivation,
  head: () => ({
    scripts: isDigistoreCheckout() ? [] : [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    meta: [
      { title: "90-Day Faith & Abundance Activation Plan" },
      { name: "description", content: "Optional add-on: a guided 90-day daily path of prayer, scripture and declarations. One-time payment." },
      { property: "og:title", content: "90-Day Faith & Abundance Activation Plan" },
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
  const [second, setSecond] = useState(false);
  const [search, setSearch] = useState("");
  const [kit, setKit] = useState<FunnelKit | null>(null);
  useEffect(() => {
    setSearch(window.location.search);
    const k = funnelKit(window.location.search);
    setKit(k);
    // After a declined first offer the buyer returns here with d=1 (Mundpay) or the Digistore24 follow-up URL:
    // show the $47 plan. It is a separate product with its own $47 price, not a discount.
    if (new URLSearchParams(window.location.search).get("d") === "1" && (isDigistoreCheckout() || k)) setSecond(true);
  }, []);

  const plan = second ? "activationDiscount" : "activation";
  const step = second ? "d1" : "u1";
  const price = second ? "$47" : "$97";

  return (
    <>
    <UpsellShell
      eyebrow="Optional add-on"
      title={<>90-Day Activation Plan — <span className="text-primary">{price}</span>, one-time payment</>}
      videoSrc={vslVideo.url}
      videoPoster={vslCover.url}
    >
      <OfferCard
        price={price}
        buyHref={upsellActionHref({ kit, step, plan, search }) ?? ""}
        onBuyClick={isDigistoreCheckout() || kit ? (e) => followUpsellLink(e, plan) : undefined}
        declineHref={upsellActionHref({ kit, step, plan, search, decline: true })}
        buyLabel={`Yes — add my 90-Day Activation Plan for ${price}`}
        declineLabel="No thanks, continue without this add-on"
        onDecline={() => (second ? navigate({ to: "/faith-journey" }) : setSecond(true))}
        note={`One-time payment of ${price} · Digital PDF plan sent by email · ${MONEY_BACK_DAYS}-day money-back guarantee`}
      >
        <ul className="space-y-2 text-left text-sm">
          {INCLUDES.map((i) => <li key={i}>✓ {i}</li>)}
        </ul>
      </OfferCard>
    </UpsellShell>
    {isDigistoreCheckout() ? <DigistoreUpsell key={search || "ds"} /> : null}
    </>
  );
}
