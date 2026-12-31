/**
 * Digistore24 IPN signature and field reading.
 * The signature string is every non-empty field except sha_sign, keys sorted A–Z,
 * each piece `key=value` followed immediately by the passphrase, then SHA-512 upper hex.
 */

const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#039": "'", "#39": "'" };

export function decodeIpnValue(value: string): string {
  return value.replace(/&(#039|#39|amp|lt|gt|quot|apos);/g, (all, name: string) => ENTITY[name] ?? all);
}

export async function ds24Signature(passphrase: string, fields: Record<string, string>): Promise<string> {
  let material = "";
  for (const key of Object.keys(fields).filter((name) => name !== "sha_sign").sort()) {
    const value = decodeIpnValue(fields[key] ?? "");
    if (value === "") continue;
    material += `${key}=${value}${passphrase}`;
  }
  const buf = await crypto.subtle.digest("SHA-512", new TextEncoder().encode(material));
  return Array.from(new Uint8Array(buf), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function signaturesMatch(left: string, right: string): boolean {
  if (left.length !== right.length || left.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export function formFields(body: string): Record<string, string> {
  const fields: Record<string, string> = {};
  new URLSearchParams(body).forEach((value, key) => { fields[key] = value; });
  return fields;
}

/** Main product plus product_id_2, product_id_3, … One empty id when the notice names none. */
export function productIds(fields: Record<string, string>): string[] {
  const ids: string[] = [];
  const push = (value: string | undefined) => {
    const id = (value ?? "").trim();
    if (id && !ids.includes(id)) ids.push(id);
  };
  push(fields["product_id"]);
  for (const key of Object.keys(fields).sort()) {
    if (/^product_id_\d+$/.test(key)) push(fields[key]);
  }
  return ids.length > 0 ? ids : [""];
}

export function buyerEmail(fields: Record<string, string>): string {
  return (fields["buyer_email"] || fields["email"] || "").trim();
}

export function buyerName(fields: Record<string, string>): string {
  const joined = [fields["buyer_first_name"], fields["buyer_last_name"]].map((part) => (part ?? "").trim()).filter(Boolean).join(" ");
  return joined || (fields["address_first_name"] ?? "").trim();
}

/** Gross amount the buyer paid, when Digistore24 sends it. */
export function paidAmount(fields: Record<string, string>): number | null {
  const raw = fields["amount_brutto"] || fields["amount"] || fields["transaction_amount"] || "";
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** UTMs we placed in the order-form `custom` value, plus any utm_* Digistore24 echoed as its own field. */
export function trackingFromIpn(fields: Record<string, string>): Partial<Record<(typeof UTM_KEYS)[number], string>> {
  const out: Partial<Record<(typeof UTM_KEYS)[number], string>> = {};
  const custom = new URLSearchParams(fields["custom"] ?? "");
  for (const key of UTM_KEYS) {
    const value = (fields[key] || custom.get(key) || "").trim();
    if (value) out[key] = value;
  }
  return out;
}

export const DS24_EVENTS = ["on_payment", "on_refund", "on_chargeback", "on_payment_missed", "connection_test"] as const;
