import { checkoutLink } from "@/lib/checkout-links";
import { checkoutTier } from "@/lib/checkout-path";
import { useEffect, useState } from "react";
import { buildClientReferenceId, readTrackingGetter } from "@/lib/stripe-attribution";
import { appendMetaClickParams, captureMetaClickIds, sendMetaEventBeacon } from "@/lib/meta-browser-signals";
import { checkoutAmount, fireBrowserInitiateCheckout, waitForInitiateCheckout } from "@/lib/meta-ic";

export interface CheckoutHandoffProps { readonly tier?: string }

export function CheckoutHandoff({ tier }: CheckoutHandoffProps) {
  const [targetUrl, setTargetUrl] = useState(checkoutLink("27"));

  useEffect(() => {
    if (typeof window !== "undefined") {
      const search = window.location.search || "";
      const params = new URLSearchParams(search);
      const seed = checkoutTier(params, tier);
      const baseStripe = checkoutLink(seed.trim());

      const forwardParams = new URLSearchParams();
      params.forEach((val, key) => {
        if (key !== "plan" && key !== "seed" && key !== "id" && key !== "tier" && key !== "amt") {
          forwardParams.append(key, val);
        }
      });

      // UTMify reads the creative only from Stripe's client_reference_id
      const ref = buildClientReferenceId(readTrackingGetter(params));
      if (ref && !forwardParams.get("client_reference_id")) forwardParams.set("client_reference_id", ref);
      // fbp/fbc ride along as extra params Mundpay can echo. The site's own /checkout URL is unchanged.
      try { appendMetaClickParams(forwardParams, captureMetaClickIds()); } catch (e) {}

      const queryString = forwardParams.toString();
      const finalUrl = queryString ? `${baseStripe}${baseStripe.includes("?") ? "&" : "?"}${queryString}` : baseStripe;
      setTargetUrl(finalUrl);

      // Same InitiateCheckout id the offer button used, so the browser and the server copy dedupe.
      try {
        const value = checkoutAmount(seed);
        const eventId = fireBrowserInitiateCheckout(seed, value);
        sendMetaEventBeacon({ eventName: "InitiateCheckout", eventId, value, currency: "USD" });
      } catch (e) {}

      // UTMify InitiateCheckout is captured by its own pixel (URL rule) — no manual send, to avoid duplicates.

      // Direct navigation to Stripe (escapes all iframes, no-referrer strips origin)
      const doRedirect = () => {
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

      // Wait until the pixel request finishes, and never longer than the cap, before leaving.
      let cancelled = false;
      void waitForInitiateCheckout().then(() => { if (!cancelled) doRedirect(); });
      return () => { cancelled = true; };
    }
    return undefined;
  }, [tier]);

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
          target="_top"
          className="checkout-btn go-to-checkout inline-block w-full bg-[#f3c34e] hover:bg-[#e0a91d] text-[#121008] font-bold text-base py-3 px-5 rounded-xl shadow-lg transition-colors"
        >
          Proceed to Checkout &rarr;
        </a>
      </div>
      <footer className="mt-8 text-center text-xs text-gray-500 max-w-sm leading-relaxed">
        <p>&copy; 2026 Time to Thrive. All rights reserved.</p>
      </footer>
    </div>
  );
}
