import { MUNDPAY_LINKS, checkoutLink } from "@/lib/checkout-links";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { buildClientReferenceId, readTrackingGetter } from "@/lib/stripe-attribution";
import { rememberCheckoutReturn } from "@/lib/back-redirect";

const STRIPE_LINKS: Record<string, string> = { ...MUNDPAY_LINKS, journey: "/faith-protection" };

const UPSELL_VALUE: Record<string, number> = { activation: 97, activationDiscount: 47, journey: 0, protection: 47 };

export const Route = createFileRoute("/checkout")({
  component: CheckoutSlug,
  head: () => ({
    meta: [
      { title: "Seed of Faith — Secure Mundpay Checkout" },
      { name: "description", content: "Continue to the secure Mundpay checkout for your Seed of Faith guide." },
      { property: "og:title", content: "Seed of Faith — Secure Checkout" },
      { property: "og:description", content: "Secure payment for your digital Seed of Faith prayer guide." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "referrer", content: "no-referrer" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
  }),
});

function CheckoutSlug() {
  const [targetUrl, setTargetUrl] = useState(checkoutLink("27"));

  useEffect(() => {
    if (typeof window !== "undefined") {
      const search = window.location.search || "";
      const params = new URLSearchParams(search);
      const seed = params.get("plan") || params.get("seed") || params.get("id") || params.get("tier") || params.get("amt") || "27";
      const baseStripe = STRIPE_LINKS[seed.trim()] || checkoutLink("27");

      const forwardParams = new URLSearchParams();
      params.forEach((val, key) => {
        if (key !== "plan" && key !== "seed" && key !== "id" && key !== "tier" && key !== "amt") {
          forwardParams.append(key, val);
        }
      });

      // UTMify reads the creative only from Stripe's client_reference_id
      const ref = buildClientReferenceId(readTrackingGetter(params));
      if (ref && !forwardParams.get("client_reference_id")) forwardParams.set("client_reference_id", ref);

      const queryString = forwardParams.toString();
      const finalUrl = queryString ? `${baseStripe}${baseStripe.includes("?") ? "&" : "?"}${queryString}` : baseStripe;
      setTargetUrl(finalUrl);

      // Track InitiateCheckout
      try {
        const w = window as any;
        if (typeof w.fbq === "function" && !w.__icFired) {
          w.__icFired = true;
          w.fbq("track", "InitiateCheckout", {
            value: UPSELL_VALUE[seed] ?? (Number(seed) || 27),
            currency: "USD",
          }, { eventID: `ic_${seed}_${Date.now()}` });
        }
      } catch (e) {}

      // UTMify InitiateCheckout is captured by its own pixel (URL rule) — no manual send, to avoid duplicates.

      // Direct navigation to Stripe (escapes all iframes, no-referrer strips origin)
      const doRedirect = () => {
        try { rememberCheckoutReturn(window.sessionStorage, seed.trim(), search); } catch { /* Do not block checkout. */ }
        try {
          if (window.top && window.top !== window) {
            window.top.location.href = finalUrl;
            return;
          }
        } catch (e) {}
        try {
          window.location.replace(finalUrl);
        } catch (e) {
          window.location.href = finalUrl;
        }
      };

      const timer = setTimeout(doRedirect, 400);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#e0e2ec] flex flex-col items-center justify-center p-5 font-sans">
      <div className="bg-[#141721] border border-[#232738] rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
        <div className="w-12 h-12 border-4 border-amber-400/20 border-t-[#f3c34e] rounded-full animate-spin mx-auto mb-5" />
        <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full px-3.5 py-1 text-xs font-semibold mb-4">
          256-bit SSL Encrypted Connection
        </span>
        <h1 className="text-xl font-bold text-white mb-2">Securing Your Checkout</h1>
        <p className="text-sm text-gray-400 mb-6">Please wait while we connect you to our encrypted payment gateway...</p>
        <a
          href={targetUrl}
          onClick={() => {
            const params = new URLSearchParams(window.location.search);
            const tier = params.get("plan") || params.get("seed") || params.get("id") || params.get("tier") || params.get("amt") || "27";
            try { rememberCheckoutReturn(window.sessionStorage, tier.trim(), window.location.search); } catch { /* Keep manual checkout usable. */ }
          }}
          target="_top"
          className="checkout-btn go-to-checkout inline-block w-full bg-[#f3c34e] hover:bg-[#e0a91d] text-[#121008] font-bold text-base py-3 px-5 rounded-xl shadow-lg transition-colors"
        >
          Proceed to Checkout &rarr;
        </a>
      </div>
      <footer className="mt-8 text-center text-xs text-gray-500 max-w-sm leading-relaxed">
        <p>&copy; 2026 Time to Thrive. All rights reserved. <a href="/imprint" className="underline">Imprint</a></p>
      </footer>
    </div>
  );
}
