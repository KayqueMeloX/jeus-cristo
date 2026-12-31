/** UTM fields Mundpay may send, including UTMify src/sck when present. */
export const MUNDPAY_UTM_KEYS = [
  "utm_source",
  "utm_campaign",
  "utm_medium",
  "utm_content",
  "utm_term",
  "src",
  "sck",
] as const;
export type MundpayUtmKey = (typeof MUNDPAY_UTM_KEYS)[number];
export type MundpayUtms = Partial<Record<MundpayUtmKey, string>>;

export type MundpayUtmOrigin =
  { kind: "original" } | { kind: "fallback"; orderId: string } | { kind: "none" };

const LOOKBACK_DAYS = 30;
export const MUNDPAY_UTM_LOOKBACK_MS = LOOKBACK_DAYS * 86_400_000;

/** Empty, whitespace and Mundpay's "N/A" placeholder are not usable attribution. */
export function usableUtmValue(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^n\/?a$/i.test(trimmed)) return null;
  return trimmed;
}

/** Pulls only the attribution fields from a webhook tracking object. */
export function extractMundpayUtms(tracking: Readonly<Record<string, string>>): MundpayUtms {
  const out: MundpayUtms = {};
  for (const key of MUNDPAY_UTM_KEYS) {
    const value = usableUtmValue(tracking[key]);
    if (value) out[key] = value;
  }
  return out;
}

/** True when at least one UTM/src/sck value can attribute the sale. */
export function hasUsableMundpayUtms(
  tracking: Readonly<Record<string, string>> | MundpayUtms,
): boolean {
  return MUNDPAY_UTM_KEYS.some((key) => usableUtmValue(tracking[key]) !== null);
}

/**
 * Real UTMs on the paid order always win. Fallback fills only when the order
 * itself has nothing usable (empty or every field is N/A).
 */
export function applyMundpayUtmFallback(
  tracking: Readonly<Record<string, string>>,
  fallback: MundpayUtms | null,
): Record<string, string> {
  if (hasUsableMundpayUtms(tracking) || !fallback || !hasUsableMundpayUtms(fallback)) {
    return { ...tracking };
  }
  const out: Record<string, string> = { ...tracking };
  for (const key of MUNDPAY_UTM_KEYS) {
    const value = usableUtmValue(fallback[key]);
    if (value) out[key] = value;
  }
  return out;
}

/** Dispatch-log suffix: original, fallback from an earlier order, or none. */
export function mundpayUtmDispatchNote(origin: MundpayUtmOrigin): string {
  if (origin.kind === "fallback") return `utms=fallback:${origin.orderId}`;
  return `utms=${origin.kind}`;
}
