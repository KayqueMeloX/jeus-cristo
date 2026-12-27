import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ContentsOffer, UpsellShell } from "@/components/upsell/UpsellShell";
import { BlessingWheel } from "@/components/upsell/BlessingWheel";
import vslCover from "@/assets/faith_activation_cover.jpg.asset.json";
import vslVideo from "@/assets/faith_activation_message.mp4.asset.json";
import { upsellCheckoutUrl } from "@/lib/upsell-flow";
import { MUNDPAY_UPSELL_SCRIPT, followUpsellLink, oneClickUrl, useFunnelKit } from "@/lib/mundpay-upsell-links";

export const Route = createFileRoute("/faith-activation")({
  component: FaithActivation,
  head: () => ({
    scripts: [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    meta: [
      { title: "Your 90-Day Faith & Abundance Activation Plan" },
      { name: "description", content: "One-time offer for new members: a guided 90-day daily path of prayer, scripture and declarations." },
      { property: "og:title", content: "Your 90-Day Faith & Abundance Activation Plan" },
      { property: "og:description", content: "A guided 90-day daily path of prayer, scripture and declarations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap" },
    ],
  }),
});

const RECEIVE_TODAY = [
  { icon: "📖", lead: "The 90-Day Sacred Activation Plan", rest: " — a 39-page daily guided journey" },
  { icon: "🌊", lead: "Three 30-day waves:", rest: " Wealth, Health and Love" },
  { icon: "🌅", lead: "Every day:", rest: " an Anchor Verse and a Morning Decree to speak aloud" },
  { icon: "✋", lead: "A small Daily Action", rest: " to put your faith into practice" },
  { icon: "🌙", lead: "An Evening Sealing Prayer", rest: " and a one-line gratitude note" },
  { icon: "📱", lead: "Added to your Members app", rest: " — instant access, also sent by email" },
] as const;

function FaithActivation() {
  const navigate = useNavigate();
  const [wheel, setWheel] = useState(false);
  const { kit, search } = useFunnelKit();
  useEffect(() => {
    // Mundpay sends the buyer back here with d=1 after a declined first offer: open the wheel right away.
    if (kit && new URLSearchParams(window.location.search).get("d") === "1") setWheel(true);
  }, [kit]);

  return (
    <>
    <UpsellShell
      eyebrow="A private message for you"
      title={<>Watch this short message from the Archangel <span className="text-primary">before you continue.</span></>}
      videoSrc={vslVideo.url}
      videoPoster={vslCover.url}
      revealAfter={60}
    >
      <ContentsOffer
        title="What you receive today"
        items={RECEIVE_TODAY}
        cardNote="One-time payment · Instant digital access · 7-day money-back guarantee"
        buyHref={kit ? oneClickUrl(kit, "u1") : upsellCheckoutUrl("activation", search)}
        onBuyClick={kit ? (e) => followUpsellLink(e, "activation") : undefined}
        declineHref={kit ? oneClickUrl(kit, "u1", true) : undefined}
        buyLabel="YES — I want to continue my journey"
        declineLabel="No thanks, I'll try to apply my Blueprint on my own"
        onDecline={() => setWheel(true)}
      />
    </UpsellShell>
    {/* Outside the shell so it can open before the video reveals the offer; same theme tokens as the shell. */}
    <div className="theme-sanctuary text-foreground">
      <BlessingWheel
        open={wheel}
        buyHref={kit ? oneClickUrl(kit, "d1") : upsellCheckoutUrl("activationDiscount", search)}
        onBuyClick={kit ? (e) => followUpsellLink(e, "activationDiscount") : undefined}
        declineHref={kit ? oneClickUrl(kit, "d1", true) : undefined}
        onDecline={() => navigate({ to: "/faith-journey" })}
      />
    </div>
    </>
  );
}
