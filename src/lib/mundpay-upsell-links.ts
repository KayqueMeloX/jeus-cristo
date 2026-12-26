import { useEffect, useLayoutEffect, useState, type MouseEvent } from "react";
import { useRouterState } from "@tanstack/react-router";
import { UPSELL_VALUES } from "@/lib/checkout-links";
import { sendMetaEventBeacon } from "@/lib/meta-browser-signals";
import type { UpsellKey } from "@/lib/upsell-flow";

/** Mundpay native 1-click upsells: one link set per front kit, so the buyer's saved card is charged without a new checkout. */
export type FunnelKit = "seed" | "roots" | "harvest" | "legacy";
export type FunnelStep = "u1" | "d1" | "u2" | "u3";

export const MUNDPAY_UPSELL_SCRIPT = "https://upsell.mundpay.com/link.js";

export const MUNDPAY_UPSELL_LINKS: Record<FunnelKit, Record<FunnelStep, string>> = {
  seed: { u1: "01a2ab1f-b1d0-70f3-a4ee-808cd85da3d7", d1: "01a2ab1f-f632-739e-872c-56635a753af3", u2: "01a2ab20-17ac-71a7-b6b6-fd7aaddf23d3", u3: "01a2ab20-3774-7053-8696-15e353f20475" },
  roots: { u1: "01a2ab22-86a1-7345-938a-640d570218f1", d1: "01a2ab23-1bd5-71a8-ad49-4e26eb809289", u2: "01a2ab23-3968-71dc-bbae-dd8032922bf0", u3: "01a2ab23-7910-7359-b6e5-4d902d6e957e" },
  harvest: { u1: "01a2ab24-71e7-732c-a6e3-76f9e69ea12d", d1: "01a2ab24-8f76-7078-8447-028eda2fa810", u2: "01a2ab24-cdcd-729e-b920-273450ededb6", u3: "01a2ab24-eb5f-736b-b51c-5b17e1dcd4fb" },
  legacy: { u1: "01a2ab26-688f-7371-82c1-955ecfa6220b", d1: "01a2ab26-b5d0-70a4-8d7b-58591b869ebe", u2: "01a2ab26-d337-727e-8239-303aae0625d9", u3: "01a2ab26-f192-70dc-9aaa-110a216cc249" },
};

const KIT_STORAGE_KEY = "jc_upsell_k";

function isFunnelKit(value: string | null): value is FunnelKit {
  return value === "seed" || value === "roots" || value === "harvest" || value === "legacy";
}

/** Kit named by `?k=` (remembered for the rest of the funnel), else the remembered one, else null. Browser only. */
export function funnelKit(search: string): FunnelKit | null {
  const fromUrl = new URLSearchParams(search).get("k");
  if (isFunnelKit(fromUrl)) {
    try { sessionStorage.setItem(KIT_STORAGE_KEY, fromUrl); } catch { /* storage unavailable */ }
    return fromUrl;
  }
  try {
    const stored = sessionStorage.getItem(KIT_STORAGE_KEY);
    return isFunnelKit(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Mundpay 1-click accept (or decline) URL for one step of a kit's funnel. */
export function oneClickUrl(kit: FunnelKit, step: FunnelStep, decline = false): string {
  return "https://checkout.mundpay.com/upsell-payment?l=" + MUNDPAY_UPSELL_LINKS[kit][step] + (decline ? "&action=decline" : "");
}

function kitFromUrl(search: string): FunnelKit | null {
  const fromUrl = new URLSearchParams(search).get("k");
  return isFunnelKit(fromUrl) ? fromUrl : null;
}

/**
 * Resolve `?k=` during SSR and the first client render so Mundpay 1-click hrefs
 * are in the HTML link.js scans. A remembered kit is applied after mount.
 */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useFunnelKit(): { kit: FunnelKit | null; search: string } {
  const routerSearch = useRouterState({ select: (state) => state.location.searchStr });
  const search = routerSearch || (typeof window !== "undefined" ? window.location.search : "");
  const urlKit = kitFromUrl(search);
  const [rememberedKit, setRememberedKit] = useState<FunnelKit | null>(urlKit);
  useIsomorphicLayoutEffect(() => {
    setRememberedKit(funnelKit(window.location.search || search));
  }, [search]);
  return { kit: urlKit ?? rememberedKit, search };
}

/** Buy click on a 1-click link: sends the InitiateCheckout the /checkout page would have sent, then follows the link. */
export function followUpsellLink(e: MouseEvent<HTMLAnchorElement>, plan: UpsellKey): void {
  e.preventDefault();
  // Read at click time: Mundpay's link.js rewrites the href after render.
  const href = e.currentTarget.href;
  const value = UPSELL_VALUES[plan];
  const eventId = `ic_${plan}_${Date.now()}`;
  try {
    const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
    fbq?.("track", "InitiateCheckout", { ...(value !== undefined ? { value } : {}), currency: "USD" }, { eventID: eventId });
  } catch {
    // Tracking must never block the purchase.
  }
  sendMetaEventBeacon({ eventName: "InitiateCheckout", eventId, ...(value !== undefined ? { value } : {}), currency: "USD" });
  window.setTimeout(() => { window.location.href = href; }, 300);
}
