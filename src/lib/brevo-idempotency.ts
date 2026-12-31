/**
 * Brevo accepts `headers.idempotencyKey` only when the value is a UUID.
 * A prefixed order id such as `mundpay-delivery-<order>` is rejected, so the
 * access or recovery email never leaves. UUID v5 keeps the key stable for the
 * same order and distinct for delivery versus recovery.
 */

const NAMESPACE = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type MundpayBrevoScope = "delivery" | "recovery";

export function isBrevoIdempotencyKey(value: string): boolean {
  return UUID_RE.test(value);
}

function uuidToBytes(uuid: string): Uint8Array {
  const hex = uuid.replace(/-/g, "");
  const out = new Uint8Array(16);
  for (let i = 0; i < 16; i += 1) out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function bytesToUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/** Stable UUID for one Mundpay order and email kind. */
export async function mundpayBrevoIdempotencyKey(
  scope: MundpayBrevoScope,
  orderId: string,
): Promise<string> {
  const name = new TextEncoder().encode(`mundpay-${scope}:${orderId}`);
  const namespace = uuidToBytes(NAMESPACE);
  const data = new Uint8Array(namespace.length + name.length);
  data.set(namespace, 0);
  data.set(name, namespace.length);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-1", data));
  hash[6] = (hash[6]! & 0x0f) | 0x50;
  hash[8] = (hash[8]! & 0x3f) | 0x80;
  return bytesToUuid(hash.slice(0, 16));
}

/** Provider error text without customer fields. */
export async function brevoFailureMessage(response: Response): Promise<string> {
  try {
    const body = (await response.clone().json()) as { code?: unknown; message?: unknown };
    const code = typeof body.code === "string" ? body.code : "";
    const message = typeof body.message === "string" ? body.message : "";
    const text = [code, message].filter(Boolean).join(": ");
    if (text) return text.slice(0, 300);
  } catch {
    /* keep the status-only fallback */
  }
  return `HTTP ${response.status}`;
}
