import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { UPSELL_VALUES } from "@/lib/checkout-links";
import { sendMetaEventBeacon } from "@/lib/meta-browser-signals";
import {
  VIP_REVEAL_SECONDS,
  VIP_TIER_LIST,
  VIP_UNLOCK_KEY,
  VIP_VIDEO_POSTER,
  VIP_VIDEO_SRC,
  vipCheckoutHref,
  vipUnlockedFromSearch,
  type VipKey,
  type VipTier,
} from "@/lib/vip-blessing";

export const Route = createFileRoute("/vip-blessing")({
  component: VipBlessingPage,
  head: () => ({
    meta: [
      { title: "VIP Blessing Sanctuary — My Faith Sanctuary" },
      { name: "description", content: "Watch your private VIP Blessing message, then choose the 40-Day Breakthrough Sanctuary, the 365-Day Royal Covenant Vault, or the Inner Circle collection." },
      { property: "og:title", content: "VIP Blessing Sanctuary — Private Invitation" },
      { property: "og:description", content: "A private member invitation to the VIP Blessing Sanctuary collections, delivered by email after checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
});

function persistUnlock(): void {
  try { localStorage.setItem(VIP_UNLOCK_KEY, "1"); } catch { /* storage unavailable */ }
}

function alreadyUnlocked(): boolean {
  try { return localStorage.getItem(VIP_UNLOCK_KEY) === "1"; } catch { return false; }
}

function currentSearch(): string {
  if (typeof window === "undefined") return "";
  let search = window.location.search || "";
  try {
    if (window.top && window.top !== window && window.top.location.search) search = window.top.location.search;
  } catch { /* cross-origin parent */ }
  return search;
}

const VIP_PAGE_CSS = `
  @keyframes vipReveal { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  html, body { background: #0b1426; }
  .vip-sanctuary {
    --vip-bg: #0b1426;
    --vip-card: #101a2e;
    --vip-card-2: #152238;
    --vip-gold: #f3c96b;
    --vip-gold-deep: #d9902f;
    --vip-ink: #1a1208;
    --vip-muted: #b7c0d1;
    --vip-line: rgba(243, 201, 107, 0.38);
    background:
      radial-gradient(1200px 520px at 50% -80px, rgba(243, 201, 107, 0.16), transparent 58%),
      radial-gradient(700px 380px at 100% 20%, rgba(217, 144, 47, 0.08), transparent 50%),
      var(--vip-bg);
    color: #f4f1ea;
    font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  }
  .vip-display { font-family: "Cormorant Garamond", Georgia, serif; }
  .vip-kicker {
    letter-spacing: 0.18em;
    text-transform: uppercase;
    font-size: 0.72rem;
    font-weight: 800;
    color: var(--vip-gold);
  }
  .vip-hero .vip-kicker { color: #3a2408; }
  .vip-hero {
    position: relative;
    overflow: hidden;
    border-radius: 22px;
    border: 1px solid rgba(255, 236, 190, 0.55);
    background: linear-gradient(135deg, #f6d27a 0%, #e8b14a 42%, #d9902f 100%);
    box-shadow: 0 0 0 1px rgba(243, 201, 107, 0.25), 0 18px 48px rgba(217, 144, 47, 0.28), 0 0 60px rgba(243, 201, 107, 0.18);
    color: var(--vip-ink);
  }
  .vip-hero-rays {
    position: absolute;
    left: -18px;
    top: 50%;
    width: 168px;
    height: 168px;
    transform: translateY(-50%);
    background: repeating-conic-gradient(from 0deg, rgba(255,255,255,0.34) 0 8deg, transparent 8deg 18deg);
    mask-image: radial-gradient(circle, #000 0 42%, transparent 72%);
    pointer-events: none;
  }
  .vip-card {
    border-radius: 20px;
    border: 1px solid var(--vip-line);
    background: linear-gradient(180deg, var(--vip-card-2) 0%, var(--vip-card) 100%);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
  }
  .vip-card-featured {
    border-color: rgba(243, 201, 107, 0.72);
    box-shadow: 0 0 0 1px rgba(243, 201, 107, 0.18), 0 16px 40px rgba(217, 144, 47, 0.18), 0 0 36px rgba(243, 201, 107, 0.12);
  }
  .vip-gold-btn {
    display: block;
    width: 100%;
    border-radius: 999px;
    background: linear-gradient(180deg, #f6d27a 0%, #e0a43a 100%);
    color: var(--vip-ink);
    font-weight: 700;
    text-align: center;
    text-decoration: none;
    box-shadow: 0 8px 22px rgba(217, 144, 47, 0.38), 0 0 18px rgba(243, 201, 107, 0.22);
  }
  .vip-gold-btn:hover { filter: brightness(1.05); }
  .vip-play {
    background: linear-gradient(180deg, #f6d27a 0%, #d9902f 100%);
    color: var(--vip-ink);
    box-shadow: 0 0 28px rgba(243, 201, 107, 0.55);
  }
`;

export function VipBlessingPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const nextSearch = currentSearch();
    setSearch(nextSearch);
    if (vipUnlockedFromSearch(nextSearch) || alreadyUnlocked()) {
      persistUnlock();
      setRevealed(true);
    }
  }, []);

  const unlock = () => {
    persistUnlock();
    setRevealed(true);
  };

  const playMessage = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    const play = video.play();
    if (play && play.catch) play.catch(() => {});
    setStarted(true);
  };

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || revealed) return;
    if (video.currentTime >= VIP_REVEAL_SECONDS) unlock();
  };

  const checkoutHref = (key: VipKey) => vipCheckoutHref(key, search);

  const onCheckout = (tier: VipTier, event: MouseEvent<HTMLAnchorElement>) => {
    try {
      const w = window as Window & { fbq?: (...args: unknown[]) => void; __icEventId?: string; __icFired?: boolean; __icBeaconSent?: boolean };
      const value = UPSELL_VALUES[tier.key] ?? tier.usd;
      const eventId = w.__icEventId || (w.__icEventId = `ic_${tier.key}_${Date.now()}`);
      if (typeof w.fbq === "function" && !w.__icFired) {
        w.__icFired = true;
        w.fbq("track", "InitiateCheckout", { value, currency: "USD" }, { eventID: eventId });
      }
      if (!w.__icBeaconSent) {
        w.__icBeaconSent = true;
        sendMetaEventBeacon({ eventName: "InitiateCheckout", eventId, value, currency: "USD" });
      }
    } catch { /* tracking must never block checkout */ }
    try {
      if (window.top && window.top !== window) {
        event.preventDefault();
        window.top.location.href = checkoutHref(tier.key);
      }
    } catch { /* stay on the in-page link */ }
  };

  return (
    <div className="vip-sanctuary relative isolate min-h-screen w-full">
      <style>{VIP_PAGE_CSS}</style>
      <header className="mx-auto max-w-5xl px-4 pt-6">
        <div className="vip-hero px-5 py-6 sm:px-8 sm:py-7">
          <div className="vip-hero-rays" aria-hidden="true" />
          <div className="relative z-10 flex items-center gap-3 sm:gap-5">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center sm:h-16 sm:w-16" aria-hidden="true">
              <span className="text-3xl drop-shadow-[0_4px_10px_rgba(80,40,0,0.25)] sm:text-4xl">🎁</span>
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="vip-kicker">My Faith Sanctuary · Private VIP Invitation</p>
              <h1 className="vip-display mt-1.5 text-[1.85rem] font-bold leading-[1.05] text-[#1a1208] sm:mt-2 sm:text-5xl">
                Your Private VIP Blessing Sanctuary
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#3d2a10] sm:mt-3 sm:text-base">
                Watch this short message first. Then choose the sacred print-ready collection prepared for you and your household.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <div className="vip-card relative mx-auto aspect-video w-full max-w-3xl overflow-hidden border-[rgba(243,201,107,0.55)] bg-[#0b1426] shadow-[0_0_40px_rgba(243,201,107,0.16)]">
          <video
            ref={videoRef}
            src={VIP_VIDEO_SRC}
            poster={VIP_VIDEO_POSTER}
            playsInline
            preload="metadata"
            controls={started}
            onTimeUpdate={onTimeUpdate}
            onEnded={unlock}
            className="h-full w-full object-cover"
          />
          {!started && (
            <button
              type="button"
              onClick={playMessage}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0b1426]/50 p-6 text-center"
            >
              <span className="vip-play flex h-20 w-20 items-center justify-center rounded-full text-4xl">▶</span>
              <span className="vip-gold-btn max-w-[min(100%,22rem)] px-5 py-3 text-[0.95rem] leading-snug sm:text-base">
                Tap to Watch Your Private Blessing Message
              </span>
            </button>
          )}
        </div>

        {!revealed && (
          <p className="mt-6 text-center text-sm font-semibold text-[var(--vip-muted,#b7c0d1)]">
            Keep watching — your 3 private paths will appear below in a moment.
          </p>
        )}

        {revealed && (
          <section id="vip-plans" className="mt-10" style={{ animation: "vipReveal 0.6s ease-out" }}>
            <h2 className="vip-display text-center text-3xl font-bold text-white sm:text-4xl">
              Make Your Choice Now
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5">
              {VIP_TIER_LIST.map((tier) => (
                <VipPlanCard key={tier.key} tier={tier} href={checkoutHref(tier.key)} onCheckout={onCheckout} />
              ))}
            </div>
          </section>
        )}

        <section className="vip-card mx-auto mt-12 max-w-3xl p-6 text-center">
          <h2 className="vip-display text-2xl font-bold text-white sm:text-3xl">30-Day Peace-of-Mind Guarantee</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#b7c0d1]">
            If a collection is not right for you, write to support within 30 days and we will refund your payment. Every PDF is delivered by email after Mundpay confirms the order.
          </p>
          <p className="mt-4 text-sm font-semibold text-[#f3c96b]">🔒 Secure checkout · One-time payment · Instant digital delivery</p>
        </section>

        <p className="mt-8 text-center">
          <a href="/app" className="text-sm font-semibold text-[#f3c96b] underline underline-offset-4 hover:text-[#f6d27a]">
            Back to My Faith Sanctuary
          </a>
        </p>
      </main>
    </div>
  );
}

function VipPlanCard({
  tier,
  href,
  onCheckout,
}: {
  tier: VipTier;
  href: string;
  onCheckout: (tier: VipTier, event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const headingId = `vip-${tier.key}`;
  const price = <span translate="no" className="notranslate">${tier.usd}</span>;
  return (
    <article aria-labelledby={headingId} className={`vip-card relative flex flex-col gap-3 p-4 ${tier.featured ? "vip-card-featured" : ""}`}>
      {tier.badge ? (
        <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#f3c96b] bg-[#0b1426] px-4 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#f3c96b] shadow-[0_0_16px_rgba(243,201,107,0.28)]">
          {tier.badge}
        </span>
      ) : null}
      <a href={href} onClick={(e) => onCheckout(tier, e)} data-checkout-url={href} className="checkout-btn go-to-checkout block w-full cursor-pointer">
        <img
          src={tier.img}
          alt={`${tier.name} $${tier.usd}`}
          width={420}
          height={420}
          className="aspect-square w-full rounded-2xl border border-[rgba(243,201,107,0.45)] object-cover"
        />
      </a>
      <h3 id={headingId} className="vip-display text-2xl font-bold leading-tight text-white">
        {tier.name} — {price}
      </h3>
      <ul className="flex flex-1 flex-col gap-1.5 rounded-2xl border border-[rgba(243,201,107,0.22)] bg-[#0b1426]/70 p-4 text-left text-sm text-[#d5dbe8]">
        {tier.deliverables.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-[#f3c96b]">✓</span>
            <span className="min-w-0">{line}</span>
          </li>
        ))}
      </ul>
      <a
        href={href}
        onClick={(e) => onCheckout(tier, e)}
        data-checkout-url={href}
        className="checkout-btn go-to-checkout vip-gold-btn cursor-pointer px-4 py-4 text-lg"
      >
        This is the path I choose — {price}
      </a>
      <p className="text-center text-xs text-[#b7c0d1]">One-time charge of {price}. No subscription · 30-day money-back guarantee.</p>
    </article>
  );
}
