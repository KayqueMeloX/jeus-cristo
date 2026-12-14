import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { OfferCard, UpsellShell } from "@/components/upsell/UpsellShell";
import { isDigistoreCheckout, MONEY_BACK_DAYS } from "@/config/checkout";
import { DigistoreUpsell } from "@/components/ds/DigistoreScript";
import { upsellActionHref } from "@/lib/funnel-upsell";
import { MUNDPAY_UPSELL_SCRIPT, followUpsellLink, funnelKit, type FunnelKit } from "@/lib/mundpay-upsell-links";
import vslVideo from "@/assets/faith_journey_message.mp4.asset.json";
import vslCover from "@/assets/faith_journey_cover.jpg.asset.json";
import phoneImg from "@/assets/faith_sanctuary_phone.jpg.asset.json";

export const Route = createFileRoute("/faith-journey")({
  component: FaithJourney,
  head: () => ({
    scripts: isDigistoreCheckout() ? [] : [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    meta: [
      { title: "Sanctuary VIP Pass — $37 One-Time" },
      { name: "description", content: `Get the Faith Daily Sanctuary for one payment of $37. No subscription, no monthly fees, with a ${MONEY_BACK_DAYS}-day money-back guarantee.` },
      { property: "og:title", content: "Sanctuary VIP Pass — $37 One-Time" },
      { property: "og:description", content: `Your daily faith companion. One payment of $37, no monthly fees, and a ${MONEY_BACK_DAYS}-day guarantee.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

const FEATURES = [
  { title: "Sunrise Word", text: "A verse, a short reflection and a declaration to speak over your day — in under 5 minutes." },
  { title: "Sanctuary SOS", text: "Worry, panic, lost hope, a restless night — open a ready prayer for that exact moment." },
  { title: "Answered-Prayer Journal", text: "Write each request, tap \"answered\" when God moves, and watch your record of His faithfulness grow." },
  { title: "Your Private Vault", text: "Your guidance and every plan you unlock, with a built-in audio player." },
];
const ALONE = ["The habit fades after 3–4 busy mornings", "Anxiety wins the late-night battles", "Your materials get lost in your inbox", "No record of how God has answered you"];
const WITH = ["5 quiet minutes ready every morning", "An SOS prayer in your pocket for hard moments", "Everything you own in one place", "A growing journal of answered prayers"];
const FAQ = [
  { q: "Will I be charged today?", a: "Yes. You pay $37 once for your Sanctuary VIP Pass. There is no trial, subscription or automatic renewal." },
  { q: "Do I need to download anything?", a: "No. The Sanctuary opens right in your phone's browser." },
  { q: "Will I ever pay a monthly fee?", a: "No. Your pass is one payment. No monthly or annual fees." },
  { q: "How long does the Sanctuary stay open?", a: "Online access is for 12 months from the purchase date. The PDF is yours to download and keep." },
  { q: "What if it is not right for me?", a: `Your purchase is covered by our ${MONEY_BACK_DAYS}-day money-back guarantee. Contact support within ${MONEY_BACK_DAYS} days to request a refund.` },
  { q: "Is this different from my 90-Day Plan?", a: "Yes. The plan is a guide you download. The Sanctuary is a daily companion." },
];

function FaithJourney() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [kit, setKit] = useState<FunnelKit | null>(null);
  useEffect(() => {
    setSearch(window.location.search);
    setKit(funnelKit(window.location.search));
  }, []);
  const offer = (
    <OfferCard
      price="$37"
      buyHref={upsellActionHref({ kit, step: "u2", plan: "journey", search }) ?? ""}
      onBuyClick={isDigistoreCheckout() || kit ? (e) => followUpsellLink(e, "journey") : undefined}
      declineHref={upsellActionHref({ kit, step: "u2", plan: "journey", search, decline: true })}
      buyLabel="Yes! Claim My Sanctuary Pass ($37)"
      note={`One-time payment · No monthly fees · ${MONEY_BACK_DAYS}-day money-back guarantee`}
      declineLabel="No thanks, continue without this add-on"
      onDecline={() => navigate({ to: "/faith-protection" })}
    >
      <h2 className="text-xl font-semibold text-primary">Sanctuary VIP Pass</h2>
      <p className="text-sm text-muted-foreground">No subscription required. One payment of $37.</p>
      <ul className="space-y-1 text-left text-sm">
        <li>✓ 12 months of online access to the Sanctuary web app, opened in your phone's browser</li>
        <li>✓ The Faith Daily Sanctuary Devotional (PDF), yours to download and keep</li>
      </ul>
    </OfferCard>
  );
  return (
    <>
    <UpsellShell
      eyebrow="Optional add-on"
      title={<>Your daily Sanctuary. <span className="text-primary">One payment of $37.</span></>}
      videoSrc={vslVideo.url}
      videoPoster={vslCover.url}
    >
      <div className="space-y-10">
        <p className="rounded-xl border border-primary bg-card p-4 text-sm font-semibold text-primary">If the video mentions a subscription: this is a single payment of <span translate="no">$37</span>. No trial and no recurring charges. Online access lasts 12 months.</p>
        <img src={phoneImg.url} alt="Faith Daily Sanctuary app on a phone" width={420} height={420} className="mx-auto w-full max-w-sm rounded-2xl border-2 border-primary" />
        {offer}
        <div className="grid grid-cols-1 gap-4 text-left md:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-semibold text-primary">{f.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 text-left md:grid-cols-2">
          <ul className="space-y-2 rounded-xl border border-border bg-card p-5">
            <li className="font-bold">Walking alone</li>
            {ALONE.map((t) => <li key={t} className="flex gap-2 text-sm"><span className="text-destructive">✕</span>{t}</li>)}
          </ul>
          <ul className="space-y-2 rounded-xl border-2 border-primary bg-card p-5">
            <li className="font-bold text-primary">With the Sanctuary</li>
            {WITH.map((t) => <li key={t} className="flex gap-2 text-sm"><span className="text-primary">✓</span>{t}</li>)}
          </ul>
        </div>
        <dl className="space-y-4 text-left">
          {FAQ.map((f) => (
            <div key={f.q} className="rounded-xl border border-border bg-card p-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
        {offer}
      </div>
    </UpsellShell>
    {isDigistoreCheckout() ? <DigistoreUpsell key={search || "ds"} /> : null}
    </>
  );
}
