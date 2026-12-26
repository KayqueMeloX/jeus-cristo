import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MUNDPAY_UPSELL_LINKS,
  MUNDPAY_UPSELL_SCRIPT,
  followUpsellLink,
  funnelKit,
  oneClickUrl,
  type FunnelKit,
  type FunnelStep,
} from "./mundpay-upsell-links";

const LIVE_LINKS: Record<FunnelKit, Record<FunnelStep, string>> = {
  seed: {
    u1: "01a2ab1f-b1d0-70f3-a4ee-808cd85da3d7",
    d1: "01a2ab1f-f632-739e-872c-56635a753af3",
    u2: "01a2ab20-17ac-71a7-b6b6-fd7aaddf23d3",
    u3: "01a2ab20-3774-7053-8696-15e353f20475",
  },
  roots: {
    u1: "01a2ab22-86a1-7345-938a-640d570218f1",
    d1: "01a2ab23-1bd5-71a8-ad49-4e26eb809289",
    u2: "01a2ab23-3968-71dc-bbae-dd8032922bf0",
    u3: "01a2ab23-7910-7359-b6e5-4d902d6e957e",
  },
  harvest: {
    u1: "01a2ab24-71e7-732c-a6e3-76f9e69ea12d",
    d1: "01a2ab24-8f76-7078-8447-028eda2fa810",
    u2: "01a2ab24-cdcd-729e-b920-273450ededb6",
    u3: "01a2ab24-eb5f-736b-b51c-5b17e1dcd4fb",
  },
  legacy: {
    u1: "01a2ab26-688f-7371-82c1-955ecfa6220b",
    d1: "01a2ab26-b5d0-70a4-8d7b-58591b869ebe",
    u2: "01a2ab26-d337-727e-8239-303aae0625d9",
    u3: "01a2ab26-f192-70dc-9aaa-110a216cc249",
  },
};

const kits = Object.keys(LIVE_LINKS) as FunnelKit[];
const steps: FunnelStep[] = ["u1", "d1", "u2", "u3"];

afterEach(() => {
  sessionStorage.clear();
});

describe("Mundpay 1-click upsell mapping", () => {
  it("loads the Mundpay upsell script", () => {
    expect(MUNDPAY_UPSELL_SCRIPT).toBe("https://upsell.mundpay.com/link.js");
  });

  it.each(kits.flatMap((kit) => steps.map((step) => ({ kit, step, id: LIVE_LINKS[kit][step] }))))(
    "routes $kit $step to its live jesuscristoapp.com link",
    ({ kit, step, id }) => {
      expect(MUNDPAY_UPSELL_LINKS[kit][step]).toBe(id);
      expect(oneClickUrl(kit, step)).toBe(`https://checkout.mundpay.com/upsell-payment?l=${id}`);
      expect(oneClickUrl(kit, step, true)).toBe(
        `https://checkout.mundpay.com/upsell-payment?l=${id}&action=decline`,
      );
    },
  );

  it("keeps every kit and step on a distinct link", () => {
    const ids = kits.flatMap((kit) => steps.map((step) => MUNDPAY_UPSELL_LINKS[kit][step]));
    expect(new Set(ids).size).toBe(16);
  });
});

describe("funnel kit for 1-click vs email visits", () => {
  it("uses the kit named by ?k= so 1-click stays available", () => {
    expect(funnelKit("?k=harvest")).toBe("harvest");
    expect(funnelKit("?paid=true&k=seed")).toBe("seed");
  });

  it("returns no kit on a direct visit without ?k=, so the page can fall back to checkout", () => {
    expect(funnelKit("")).toBeNull();
    expect(funnelKit("?utm_source=email")).toBeNull();
    expect(funnelKit("?k=unknown")).toBeNull();
  });

  it("remembers a kit from earlier in the same tab session", () => {
    expect(funnelKit("?k=roots")).toBe("roots");
    expect(funnelKit("")).toBe("roots");
  });
});

describe("followUpsellLink", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reads the href Mundpay rewrote at click time, including mps_s and mps_pv", () => {
    vi.useFakeTimers();
    const rewritten = `${oneClickUrl("roots", "u1")}&mps_s=3&mps_pv=pv_test`;
    const anchor = document.createElement("a");
    anchor.href = rewritten;
    const preventDefault = vi.fn();
    const assign = vi.fn();
    vi.stubGlobal("location", { href: "https://jesuscristoapp.com/faith-activation?k=roots" });
    Object.defineProperty(window.location, "href", {
      configurable: true,
      set: assign,
      get: () => "https://jesuscristoapp.com/faith-activation?k=roots",
    });

    followUpsellLink(
      { preventDefault, currentTarget: anchor } as unknown as Parameters<typeof followUpsellLink>[0],
      "activation",
    );

    expect(preventDefault).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(300);
    expect(assign).toHaveBeenCalledWith(expect.stringContaining("mps_s=3"));
    expect(assign).toHaveBeenCalledWith(expect.stringContaining("mps_pv=pv_test"));
  });
});
