import { browserLookupKeys, emailLookupKey } from "./meta-signals";

/** Browser half of the server-side Lead / InitiateCheckout copy. Call only in the browser. */
export interface MetaBeaconEvent { eventName: "Lead" | "InitiateCheckout"; eventId: string; value?: number; currency?: "USD" }

const SAFE_COOKIE = /^[A-Za-z0-9._-]+$/;

function cookieValue(header: string, name: string): string | undefined {
  const match = new RegExp(`(?:^|;\\s*)${name}=([^;]+)`).exec(header);
  if (!match?.[1]) return undefined;
  try { return decodeURIComponent(match[1]); } catch { return match[1]; }
}

function fit(value: string | undefined, max: number): string | undefined {
  if (!value || value.length > max || !SAFE_COOKIE.test(value)) return undefined;
  return value;
}

export interface MetaClickIds { fbp?: string; fbc?: string }

/**
 * _fbp and _fbc from the cookie, the UTMify lead, or fbclid on the URL.
 * Meta's click cookie is fb.1.<time>.<fbclid> when the pixel has not written _fbc yet.
 */
export function metaClickIds(input: { cookie: string; search: string; leadJson?: string | null; now?: number }): MetaClickIds {
  let leadFbp: string | undefined;
  let leadFbc: string | undefined;
  try {
    const lead = JSON.parse(input.leadJson || "null") as { fbp?: unknown; fbc?: unknown } | null;
    if (lead && typeof lead.fbp === "string") leadFbp = lead.fbp;
    if (lead && typeof lead.fbc === "string") leadFbc = lead.fbc;
  } catch { /* unreadable lead: cookies and the URL still work */ }
  const fbp = fit(cookieValue(input.cookie, "_fbp") ?? leadFbp, 200);
  let fbc = fit(cookieValue(input.cookie, "_fbc") ?? leadFbc, 600);
  if (!fbc) {
    const fbclid = new URLSearchParams(input.search).get("fbclid");
    if (fbclid && /^[A-Za-z0-9_-]+$/.test(fbclid)) fbc = fit(`fb.1.${input.now ?? Date.now()}.${fbclid}`, 600);
  }
  return { ...(fbp ? { fbp } : {}), ...(fbc ? { fbc } : {}) };
}

/** Adds fbp/fbc to the payment query without removing the UTMs already being forwarded. */
export function appendMetaClickParams(params: URLSearchParams, ids: MetaClickIds): void {
  if (ids.fbp && !params.has("fbp")) params.set("fbp", ids.fbp);
  if (ids.fbc && !params.has("fbc")) params.set("fbc", ids.fbc);
}

function pageLocation(): { search: string; href: string } {
  let search = window.location.search;
  let href = window.location.href;
  try {
    if (window.top && window.top !== window) {
      if (window.top.location.search) search = window.top.location.search;
      href = window.top.location.href;
    }
  } catch { /* a cross-origin frame keeps its own URL */ }
  return { search, href };
}

function leadJson(): string | null {
  try { return localStorage.getItem("lead"); } catch { return null; }
}

/** Writes _fbc when we built it from fbclid, so the pixel and the next page see the same click id. */
export function rememberBuiltFbc(cookieHeader: string, fbc: string | undefined): void {
  if (!fbc || /(?:^|;\s*)_fbc=/.test(cookieHeader)) return;
  try { document.cookie = `_fbc=${encodeURIComponent(fbc)}; path=/; max-age=7776000; SameSite=Lax`; } catch { /* ignore */ }
}

/** Reads the browser's click ids and stores a built _fbc cookie. Call only in the browser. */
export function captureMetaClickIds(now = Date.now()): MetaClickIds & { search: string; href: string; leadJson: string | null } {
  const loc = pageLocation();
  const lead = leadJson();
  const ids = metaClickIds({ cookie: document.cookie, search: loc.search, leadJson: lead, now });
  rememberBuiltFbc(document.cookie, ids.fbc);
  return { ...ids, search: loc.search, href: loc.href, leadJson: lead };
}

function leadEmail(json: string | null): string | undefined {
  try {
    const lead = JSON.parse(json || "null") as { email?: unknown } | null;
    return lead && typeof lead.email === "string" ? lead.email : undefined;
  } catch { return undefined; }
}

/** Sends the event with the id the pixel used, so Meta counts it once. Never throws. */
export function sendMetaEventBeacon({ eventName, eventId, value, currency }: MetaBeaconEvent): void {
  try {
    const captured = captureMetaClickIds();
    void deliver(captured, { eventName, eventId, value, currency });
  } catch { /* tracking must never block the checkout */ }
}

async function deliver(
  captured: MetaClickIds & { search: string; href: string; leadJson: string | null },
  event: MetaBeaconEvent,
): Promise<void> {
  try {
    const emailKey = await emailLookupKey(leadEmail(captured.leadJson));
    const keys = browserLookupKeys({ search: captured.search, leadJson: captured.leadJson, fbc: captured.fbc ?? null, emailKey });
    const body = JSON.stringify({
      event_name: event.eventName, event_id: event.eventId,
      ...(event.value !== undefined ? { value: event.value } : {}),
      ...(event.currency ? { currency: event.currency } : {}),
      event_source_url: captured.href.slice(0, 2000),
      ...(captured.fbp ? { fbp: captured.fbp } : {}),
      ...(captured.fbc ? { fbc: captured.fbc } : {}),
      ...(keys.length ? { keys } : {}),
    });
    const url = "/api/public/meta-event";
    const queued = typeof navigator.sendBeacon === "function" && navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
    if (!queued) void fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => undefined);
  } catch { /* tracking must never block the checkout */ }
}
