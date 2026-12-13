import { UPSELL_VALUES } from "@/lib/checkout-links";

const ID_KEY = "meta_ic_id";
const SENT_KEY = "meta_ic_sent";
/** Long enough for the pixel request to leave, short enough that checkout still feels immediate. */
export const IC_REDIRECT_CAP_MS = 1200;

interface IcWindow extends Window {
  fbq?: (...args: unknown[]) => void;
  __icBrowserEventId?: string;
  __icPixelWait?: Promise<void>;
}

export function checkoutAmount(seed: string): number {
  const named = UPSELL_VALUES[seed];
  if (named !== undefined) return named;
  const n = Number(seed);
  return Number.isFinite(n) && n > 0 ? n : 27;
}

function storage(): Storage | null {
  try { return window.sessionStorage; } catch { return null; }
}

/** Same id for the browser pixel and the server copy: ic_<price>_<id>. Reused for this price until the price changes. */
export function checkoutEventId(price: string, now = Date.now()): string {
  const clean = price.replace(/[^A-Za-z0-9]/g, "") || "27";
  const store = storage();
  try {
    const saved = JSON.parse(store?.getItem(ID_KEY) || "null") as { price?: unknown; id?: unknown } | null;
    if (saved && saved.price === clean && typeof saved.id === "string" && /^ic_[A-Za-z0-9]+_\d+$/.test(saved.id)) return saved.id;
  } catch { /* a new id replaces an unreadable one */ }
  const id = `ic_${clean}_${now}`;
  try { store?.setItem(ID_KEY, JSON.stringify({ price: clean, id })); } catch { /* tracking must not block checkout */ }
  return id;
}

function pixelAlreadySent(id: string): boolean {
  try { return storage()?.getItem(SENT_KEY) === id; } catch { return false; }
}

function markPixelSent(id: string): void {
  try { storage()?.setItem(SENT_KEY, id); } catch { /* ignore */ }
}

function isMetaCollect(url: unknown): boolean {
  return String(url ?? "").includes("facebook.com/tr");
}

/**
 * Calls fbq, then resolves when that InitiateCheckout request finishes
 * (image load, beacon, fetch, or XHR), or when maxMs elapses.
 * The sent-callback runs once the request has actually been handed to the browser.
 */
function watchMetaCollect(maxMs: number, fire: () => void, onSent: () => void): Promise<void> {
  return new Promise((resolve) => {
    let finished = false;
    let noted = false;
    const cleanups: Array<() => void> = [];
    const finish = () => {
      if (finished) return;
      finished = true;
      for (const cleanup of cleanups) {
        try { cleanup(); } catch { /* restoring a hook must not block the redirect */ }
      }
      resolve();
    };
    const note = () => {
      if (noted) return;
      noted = true;
      try { onSent(); } catch { /* ignore */ }
    };
    const timer = window.setTimeout(finish, maxMs);
    (timer as unknown as { unref?: () => void }).unref?.();
    cleanups.push(() => window.clearTimeout(timer));

    const started = typeof performance !== "undefined" ? performance.now() : 0;
    if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
      const poll = window.setInterval(() => {
        const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        const hit = entries.some((entry) => isMetaCollect(entry.name) && entry.responseEnd > 0 && entry.startTime >= started - 20);
        if (hit) { note(); finish(); }
      }, 40);
      (poll as unknown as { unref?: () => void }).unref?.();
      cleanups.push(() => window.clearInterval(poll));
    }

    const origBeacon = navigator.sendBeacon?.bind(navigator);
    if (origBeacon) {
      navigator.sendBeacon = (url, data) => {
        const ok = origBeacon(url, data);
        if (isMetaCollect(url)) { note(); finish(); }
        return ok;
      };
      cleanups.push(() => { navigator.sendBeacon = origBeacon; });
    }

    const imageProto = window.HTMLImageElement?.prototype;
    const imageSrc = imageProto ? Object.getOwnPropertyDescriptor(imageProto, "src") : undefined;
    if (imageProto && imageSrc?.get && imageSrc.set) {
      const setSrc = imageSrc.set;
      Object.defineProperty(imageProto, "src", {
        configurable: true,
        enumerable: imageSrc.enumerable,
        get: imageSrc.get,
        set(value: string) {
          setSrc.call(this, value);
          if (!isMetaCollect(value)) return;
          note();
          const done = () => finish();
          this.addEventListener("load", done, { once: true });
          this.addEventListener("error", done, { once: true });
        },
      });
      cleanups.push(() => Object.defineProperty(imageProto, "src", imageSrc));
    }

    const origFetch = window.fetch?.bind(window);
    if (origFetch) {
      window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        const pending = origFetch(input, init);
        if (isMetaCollect(url)) { note(); void pending.then(finish, finish); }
        return pending;
      }) as typeof fetch;
      cleanups.push(() => { window.fetch = origFetch; });
    }

    const XHR = window.XMLHttpRequest;
    if (XHR) {
      const origOpen = XHR.prototype.open;
      const origSend = XHR.prototype.send;
      XHR.prototype.open = function (this: XMLHttpRequest & { __metaUrl?: string }, method: string, url: string | URL, async?: boolean, username?: string | null, password?: string | null) {
        this.__metaUrl = String(url);
        return origOpen.call(this, method, url, async ?? true, username ?? null, password ?? null);
      };
      XHR.prototype.send = function (this: XMLHttpRequest & { __metaUrl?: string }, body?: Document | XMLHttpRequestBodyInit | null) {
        if (isMetaCollect(this.__metaUrl)) {
          note();
          this.addEventListener("loadend", () => finish());
        }
        return origSend.call(this, body);
      };
      cleanups.push(() => { XHR.prototype.open = origOpen; XHR.prototype.send = origSend; });
    }

    try { fire(); } catch { finish(); }
  });
}

/**
 * Fires one browser InitiateCheckout for this event id.
 * A second call in the same tab (the offer click, then /checkout) does not fire again.
 * A full reload fires again only when the first request never left, still with the same id.
 */
export function fireBrowserInitiateCheckout(price: string, value: number, now = Date.now()): string {
  const id = checkoutEventId(price, now);
  const w = window as IcWindow;
  if (w.__icBrowserEventId === id || pixelAlreadySent(id)) return id;
  if (typeof w.fbq !== "function") return id;
  w.__icBrowserEventId = id;
  w.__icPixelWait = watchMetaCollect(IC_REDIRECT_CAP_MS, () => {
    w.fbq!("track", "InitiateCheckout", { value, currency: "USD" }, { eventID: id });
  }, () => markPixelSent(id));
  return id;
}

/** Resolves when the in-flight pixel request finishes, and never later than maxMs. */
export function waitForInitiateCheckout(maxMs = IC_REDIRECT_CAP_MS): Promise<void> {
  const pending = (window as IcWindow).__icPixelWait ?? Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, maxMs);
    (timer as unknown as { unref?: () => void }).unref?.();
    void pending.then(() => { window.clearTimeout(timer); resolve(); }, () => { window.clearTimeout(timer); resolve(); });
  });
}
