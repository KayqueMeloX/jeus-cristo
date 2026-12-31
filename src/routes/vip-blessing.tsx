import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type MouseEvent } from "react";
import { VslPlayer } from "@/components/upsell/VslPlayer";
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
      { title: "Your VIP Blessing Sanctuary — Private Member Access" },
      {
        name: "description",
        content:
          "Watch this short message first. Then choose the sacred collection prepared for you and your family below.",
      },
      { property: "og:title", content: "Your VIP Blessing Sanctuary" },
      {
        property: "og:description",
        content: "A private member blessing. Watch the message, then choose your sacred collection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
});

const SUPPORT_EMAIL = "support.fakko.solutions@gmail.com";

interface OfferCopy {
  heading: string;
  image: string;
  badge?: string;
  featured?: boolean;
  features: readonly string[];
  bonusesTitle: string;
  bonuses: readonly string[];
}

const OFFER_COPY: Record<VipKey, OfferCopy> = {
  vip147: {
    heading: "The 40-Day Breakthrough Audio Sanctuary",
    image: "/media/vip/vip-147-offer.jpg",
    features: [
      "40 Guided Breakthrough Prayer Audios — 40-day sanctuary audio series + Listening Guide (Start Here PDF)",
    ],
    bonusesTitle: "3 Free Bonuses Included:",
    bonuses: [
      "Bonus #1: 40-Page 40-Day Sacred Companion Journal & Prayer Guide",
      "Bonus #2: 7 Emergency Peace & Protection Scripture Cards",
      "Bonus #3: The Midnight Watch (4:39 sleep & peace prayer audio)",
    ],
  },
  vip197: {
    heading: "The 365-Day Royal Covenant & Family Vault",
    image: "/media/vip/vip-197-offer.jpg",
    badge: "MOST COMPLETE – BEST CHOICE",
    featured: true,
    features: [
      "Everything in the $147 Plan Included (all 40 Breakthrough Audios + Listening Guide + 3 Free Bonuses)",
      "365-Page 365-Day Royal Covenant Devotional & Prayer Book + Royal Vault Start Guide",
    ],
    bonusesTitle: "4 Additional Free Bonuses Included:",
    bonuses: [
      "Bonus #1: The Family & Home Decrees Workbook (12-page printable guide)",
      "Bonus #2: Morning & Evening Sacred Audio Library (4 MP3 prayers)",
      "Bonus #3: Royal Family Covenant Blessing Certificate (printable keepsake)",
      "Bonus #4: 7-Day Financial & Peace Reset Guide (17 pages)",
    ],
  },
  vip297: {
    heading: "The Inner Circle (1-Year VIP Blessing)",
    image: "/media/vip/vip-297-offer.jpg",
    badge: "VIP – INNER CIRCLE",
    features: [
      "Everything in Both $147 & $197 Plans Included (complete 40-Day Audio Sanctuary + complete 365-Day Royal Covenant Vault)",
      "12 Monthly Prophetic Blessing & Prayer Letters — a full year of pastoral letters + Inner Circle Guide",
    ],
    bonusesTitle: "5 Exclusive Free VIP Bonuses Included:",
    bonuses: [
      "Bonus #1: 12-Month Sacred Audio Blessings (12 monthly spoken blessings, January–December)",
      "Bonus #2: 50-Page Legacy Family Prayer Heirloom Book",
      "Bonus #3: VIP Inner Circle Welcome & Priority Prayer Request Pass",
      "Bonus #4: Scripture Wall Art Collection (12 printable 8×10 in posters)",
      "Bonus #5: Lifetime VIP Access Pass (priority access to all future releases)",
    ],
  },
};

function persistUnlock(): void {
  try {
    localStorage.setItem(VIP_UNLOCK_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

function alreadyUnlocked(): boolean {
  try {
    return localStorage.getItem(VIP_UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

function currentSearch(): string {
  if (typeof window === "undefined") return "";
  let search = window.location.search || "";
  try {
    if (window.top && window.top !== window && window.top.location.search) search = window.top.location.search;
  } catch {
    /* cross-origin parent */
  }
  return search;
}

export function VipBlessingPage() {
  const [revealed, setRevealed] = useState(false);
  const [search, setSearch] = useState("");
  const featured = VIP_TIER_LIST[0]!;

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

  const onVideoProgress = (seconds: number) => {
    if (!revealed && seconds >= VIP_REVEAL_SECONDS) unlock();
  };

  const checkoutHref = (key: VipKey) => vipCheckoutHref(key, search);

  const onCheckout = (tier: VipTier, event: MouseEvent<HTMLAnchorElement>) => {
    try {
      const w = window as Window & {
        fbq?: (...args: unknown[]) => void;
        __icEventId?: string;
        __icFired?: boolean;
        __icBeaconSent?: boolean;
      };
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
    } catch {
      /* tracking must never block checkout */
    }
    try {
      if (window.top && window.top !== window) {
        event.preventDefault();
        window.top.location.href = checkoutHref(tier.key);
      }
    } catch {
      /* stay on the in-page link */
    }
  };

  return (
    <div
      className="min-h-screen text-[#f6efe2]"
      style={{
        backgroundColor: "#1a120c",
        backgroundImage:
          "radial-gradient(ellipse at 50% -10%, #3a2818 0%, #1a120c 42%, #100c09 100%), radial-gradient(rgba(255,255,255,0.035) 0.6px, transparent 0.6px)",
        backgroundSize: "auto, 3px 3px",
        fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <header className="mx-auto max-w-[32rem] px-4 pt-4">
        <div className="flex items-center justify-between gap-2">
          <a
            href="/faith-app"
            className="inline-flex items-center rounded-full border border-[#c9a24a]/70 bg-[#1c140e]/80 px-2.5 py-1 text-[10px] font-semibold text-[#f0d78a]"
          >
            ← Back to Members Area
          </a>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#c9a24a]/70 bg-[#1c140e]/80 px-2 py-1 text-[8px] font-bold tracking-[0.08em] text-[#f0d78a]">
            <span aria-hidden="true">🔒</span> PRIVATE MEMBER BLESSING
          </span>
        </div>
        <div className="mt-3 flex flex-col items-center">
          <svg viewBox="0 0 64 40" className="h-8 w-12" aria-hidden="true">
            <path
              d="M30 36c-1-7-4-11-7-16-1-2 0-4 2-4 1 0 3 2 5 6 0-7 1-13 3-18 1 4 2 10 2 16 1-3 2-6 4-8 2-1 4 0 4 2-1 4-5 9-7 14-.5 3-1 6-1 8h-5Z"
              fill="#e8b84a"
            />
            <path
              d="M34 36c1-7 4-11 7-16 1-2 0-4-2-4-1 0-3 2-5 6 0-7-1-13-3-18-1 4-2 10-2 16-1-3-2-6-4-8-2-1-4 0-4 2 1 4 5 9 7 14 .5 3 1 6 1 8h5Z"
              fill="#f0c14b"
            />
          </svg>
          <p className="mt-0.5 text-[8px] font-bold tracking-[0.18em] text-[#e8c56a]">TIME TO THRIVE</p>
        </div>
      </header>

      <main className="mx-auto max-w-[32rem] px-4 pb-14 pt-3">
        <div className="text-center">
          <h1
            className="text-[1.85rem] leading-tight text-white"
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
          >
            Your VIP Blessing Sanctuary
          </h1>
          <p className="mx-auto mt-2 max-w-[20rem] text-[13px] leading-relaxed text-[#d9cbb3]">
            Watch this short message first. Then choose the sacred collection prepared for you and your family below.
          </p>
        </div>

        <div className="mt-4">
          <VslPlayer
            src={VIP_VIDEO_SRC}
            poster={VIP_VIDEO_POSTER}
            autoPlayMuted={false}
            onProgress={onVideoProgress}
            onEnded={unlock}
            progressPlacement="below"
            className="relative mx-auto aspect-video w-full overflow-hidden rounded-xl border border-[#c9a24a] bg-black shadow-[0_0_24px_rgba(201,162,74,0.28)]"
            startOverlay={
              <span className="flex h-full w-full flex-col items-center justify-center gap-3 bg-black/45 px-6 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f0c14b] text-[#1a1208] shadow-2xl">
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-7 w-7" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="text-sm font-semibold text-white drop-shadow">
                  Tap to Watch Your Private Blessing Message
                </span>
              </span>
            }
            pitchOverlay={
              revealed ? (
                <>
                  <div className="absolute left-1/2 top-2.5 -translate-x-1/2 rounded-full border border-[#c9a24a]/80 bg-black/60 px-3 py-1 text-[8px] font-bold tracking-[0.12em] text-[#f0d78a]">
                    PRIVATE INVITATION UNLOCKED BELOW
                  </div>
                  <p
                    className="absolute left-1/2 top-[36%] -translate-x-1/2 text-center text-[1.65rem] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                    style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                  >
                    for ${featured.usd}.
                  </p>
                  <a
                    href={checkoutHref(featured.key)}
                    onClick={(event) => onCheckout(featured, event)}
                    data-checkout-url={checkoutHref(featured.key)}
                    className="pointer-events-auto absolute bottom-2.5 left-2.5 w-[48%] max-w-[12.5rem] rounded-lg border border-[#c9a24a] bg-[#2a1c10]/92 px-2 py-1.5 text-center shadow-lg"
                  >
                    <p className="text-[9px] font-semibold leading-tight text-[#f6efe2]">
                      The 40-Day Breakthrough Audio Sanctuary
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#f0c14b]">${featured.usd}</p>
                    <span className="mt-1 inline-flex w-full items-center justify-center rounded-full bg-[#f0c14b] px-2 py-1 text-[9px] font-bold tracking-wide text-[#1a1208]">
                      CHOOSE THIS PATH
                    </span>
                  </a>
                </>
              ) : null
            }
          />
        </div>

        {!revealed && (
          <p className="mt-3 text-center text-sm text-[#d9cbb3]">
            Keep watching — your 3 private paths will appear below in a moment.
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-[#efe4cc]">
          <p>☁ Delivered instantly by email</p>
          <p>🔒 100% digital – instant access</p>
          <p>🔒 Secure checkout</p>
        </div>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-[#cbb892]">
          Every collection is delivered immediately by email with organized direct links to your PDFs, journals, and MP3 prayer audios.
        </p>
        <p className="mt-2 text-center text-[11px] text-[#e0c98a]">
          One-time payment · 7-day money-back guarantee · Instant access
        </p>

        {revealed && (
          <section id="vip-plans" className="mt-6">
            <h2
              className="text-center text-[1.85rem] text-[#f3d27a]"
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
            >
              Make Your Choice Now
            </h2>
            <div className="mt-5 space-y-6">
              {VIP_TIER_LIST.map((tier) => {
                const copy = OFFER_COPY[tier.key];
                const href = checkoutHref(tier.key);
                return (
                  <article
                    key={tier.key}
                    className={`relative rounded-2xl bg-[#0d1524] px-4 pb-4 pt-5 ${
                      copy.featured
                        ? "border-2 border-[#f0c14b] shadow-[0_0_22px_rgba(240,193,75,0.38)]"
                        : "border border-[#c9a24a]/55"
                    }`}
                  >
                    {copy.badge ? (
                      <span className="absolute -top-3 left-4 rounded-full bg-[#f0c14b] px-3 py-1 text-[10px] font-bold tracking-wide text-[#1a1208]">
                        {copy.badge}
                      </span>
                    ) : null}
                    <img
                      src={copy.image}
                      alt={copy.heading}
                      width={640}
                      height={640}
                      className="mx-auto mt-1 aspect-square w-[58%] rounded-lg border border-[#c9a24a] object-cover"
                    />
                    <h3
                      className="mt-3 text-[1.15rem] leading-snug text-white"
                      style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                    >
                      {copy.heading}
                    </h3>
                    <p className="mt-1">
                      <span className="text-xl font-bold text-[#f0c14b]">${tier.usd}</span>
                      <span className="text-[11px] text-[#d9cbb3]"> · one-time payment</span>
                    </p>
                    <ul className="mt-3 space-y-2 text-[12px] leading-snug text-[#e7dcc8]">
                      {copy.features.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-0.5 text-[#3dcc6e]" aria-hidden="true">
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-[12px] font-semibold text-[#f0c14b]">🎁 {copy.bonusesTitle}</p>
                    <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-[#d5c7ae]">
                      {copy.bonuses.map((item) => (
                        <li key={item} className="flex gap-2 pl-1">
                          <span aria-hidden="true">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={href}
                      onClick={(event) => onCheckout(tier, event)}
                      data-checkout-url={href}
                      className="mt-4 flex w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#f6d56a] to-[#e0b03a] px-4 py-3 text-sm font-bold text-[#1a1208]"
                    >
                      This is the path I choose — ${tier.usd}
                    </a>
                    <p className="mt-2 text-center text-[10px] text-[#b9a888]">
                      One-time payment · 7-day money-back guarantee
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <footer className="mt-8 text-center text-[11px] text-[#d7c49a]">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <a href="/faith-app">Members Area</a>
            <span aria-hidden="true">·</span>
            <a href="/terms">Terms of Use</a>
            <span aria-hidden="true">·</span>
            <a href="/privacy">Privacy Policy</a>
            <span aria-hidden="true">·</span>
            <a href="/refund">Refund Policy</a>
            <span aria-hidden="true">·</span>
            <a href="/support">Support</a>
          </p>
          <p className="mt-3 text-[10px] text-[#b9a888]">
            © 2026 My Faith Sanctuary. All rights reserved. 30-Day Peace-of-Mind Guarantee
          </p>
          <p className="mt-2 text-[10px] text-[#b9a888]">
            Support:{" "}
            <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>{" "}
            Digital product delivered by email after purchase.
          </p>
          <p className="mx-auto mt-2 max-w-[22rem] text-[9px] leading-relaxed text-[#8d7d62]">
            Educational and inspirational content. Results vary from person to person. This is not financial, medical, or professional advice.
          </p>
        </footer>
      </main>
    </div>
  );
}
