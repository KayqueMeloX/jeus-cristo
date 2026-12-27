import { createFileRoute } from "@tanstack/react-router";
import { ContentsOffer, UpsellShell } from "@/components/upsell/UpsellShell";
import { memberAppUrl, upsellCheckoutUrl } from "@/lib/upsell-flow";
import { MUNDPAY_LINKS } from "@/lib/checkout-links";
import { MUNDPAY_UPSELL_SCRIPT, followUpsellLink, oneClickUrl, useFunnelKit } from "@/lib/mundpay-upsell-links";
import vslVideo from "@/assets/faith_protection_message.mp4.asset.json";
import vslCover from "@/assets/faith_protection_cover.jpg.asset.json";

/** Seconds of VSL before the offer appears. */
const REVEAL_AFTER = 60;

export const Route = createFileRoute("/faith-protection")({
  component: FaithProtection,
  head: () => ({
    scripts: [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    meta: [
      { title: "The 7 Holy Seals — Family Prayer Study" },
      { name: "description", content: "One-time offer for new members: a guided prayer study for your family's protection and peace." },
      { property: "og:title", content: "The 7 Holy Seals — Family Prayer Study" },
      { property: "og:description", content: "A guided prayer study for your family's protection and peace." },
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

const HEAVENLY_SHIELD = [
  { icon: "🛡️", lead: "The Seal of the Blood", rest: " — Home and family" },
  { icon: "🛡️", lead: "The Seal of the Name", rest: " — Authority over fear" },
  { icon: "🛡️", lead: "The Seal of the Word", rest: " — Mind and decisions" },
  { icon: "🛡️", lead: "The Seal of the Spirit", rest: " — Inner peace" },
  { icon: "🛡️", lead: "The Seal of the Armor", rest: " — Spiritual battles" },
  { icon: "🛡️", lead: "The Seal of the Angels", rest: " — Travel and daily protection" },
  { icon: "🛡️", lead: "The Seal of Provision", rest: " — Finances and work" },
  { icon: "🙏", lead: "Every seal includes", rest: " a verse, a prayer, a daily decree and a reflection" },
  { icon: "🌙", lead: "Psalm 91 closing prayer", rest: " for any night you feel afraid" },
] as const;

function FaithProtection() {
  const { kit, search } = useFunnelKit();
  return (
    <UpsellShell eyebrow="One final message for you" title={<>Watch this before you <span className="text-primary">enter your Sanctuary.</span></>}
      videoSrc={vslVideo.url}
      videoPoster={vslCover.url}
      revealAfter={REVEAL_AFTER}
    >
      <ContentsOffer
        title="Inside Heavenly Shield"
        items={HEAVENLY_SHIELD}
        cardNote="A 7-day prayer journey · Instant digital access · also sent by email"
        price="$47"
        chargeNote="One-time charge of $47."
        note="Instant digital access · Secure checkout · 7-day money-back guarantee"
        buyHref={kit ? oneClickUrl(kit, "u3") : upsellCheckoutUrl("protection", search)}
        onBuyClick={kit ? (e) => followUpsellLink(e, "protection") : undefined}
        declineHref={kit ? oneClickUrl(kit, "u3", true) : undefined}
        buyLabel="Yes — add the 7 Holy Seals for $47"
        oneClick={!MUNDPAY_LINKS["protection"] ? <button type="button" disabled className="block w-full rounded-xl bg-muted px-5 py-4 text-base font-bold text-muted-foreground">Holy Seals checkout temporarily unavailable</button> : undefined}
        declineLabel="No thanks, take me to my Sanctuary"
        onDecline={() => { window.location.href = memberAppUrl(); }}
      />
    </UpsellShell>
  );
}
