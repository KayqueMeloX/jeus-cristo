/** Live site only. Lovable previews and localhost must not send Meta events. */
const PRODUCTION_HOSTS = new Set(["jesuscristoapp.com", "www.jesuscristoapp.com"]);

export function isProductionHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  return PRODUCTION_HOSTS.has(host);
}

/** Hostname of an absolute URL, or null when the value is absent or not a URL. */
export function hostnameOf(value: string | null | undefined): string | null {
  if (!value || value === "null") return null;
  try { return new URL(value).hostname; } catch { return null; }
}

/**
 * Whether a server event may be sent to Meta.
 * A present source whose host is not the live site blocks the send.
 * Absent sources are ignored, so a Mundpay webhook (no browser origin) still sends
 * when its event_source_url is the live site or was not taken from a browser.
 * An unparseable present URL blocks the send.
 */
export function allowsProductionMetaSend(sources: {
  eventSourceUrl?: string | null;
  origin?: string | null;
  referer?: string | null;
}): boolean {
  for (const raw of [sources.eventSourceUrl, sources.origin, sources.referer]) {
    if (!raw || raw === "null") continue;
    let host: string;
    try { host = new URL(raw).hostname; } catch { return false; }
    if (!isProductionHost(host)) return false;
  }
  return true;
}
