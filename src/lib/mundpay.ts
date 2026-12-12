import type { PrayerCount } from "@/lib/prayer-tiers";
import type { UpsellKey } from "@/lib/whop-webhook";
import { bumpForName, bumpForPrice, type BumpKey } from "@/lib/order-bumps";

/** What the buyer receives for a Mundpay offer. */
export type MundpayProduct = { kind: "tier"; count: PrayerCount } | { kind: "upsell"; key: UpsellKey } | { kind: "bump"; key: BumpKey };

export interface MundpayOffer { id?: string; name?: string; price?: number | string; type?: string; sku?: string }
export interface MundpaySale {
  orderId: string; status: string; email: string; name: string; phone: string;
  amount: number; currency: string; offers: MundpayOffer[]; tracking: Record<string, string>;
}

/**
 * Converts a Mundpay amount to US dollars. Mundpay documents cents, but a value
 * below 1000 cannot be cents for this catalog (cheapest offer is 2700 cents), so it is
 * read as dollars; this keeps "77" and "7700" both as $77.
 */
export function toUsd(raw: unknown): number {
  const n = Number(raw ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n < 1000 ? n : n / 100;
}

/** Every status Mundpay (or its variants) uses for a successfully paid order. */
const PAID_STATUSES = new Set(["paid", "approved", "completed", "complete", "authorized", "succeeded", "success", "confirmed"]);
export function isPaidStatus(status: string): boolean {
  return PAID_STATUSES.has(status.trim().toLowerCase());
}

/** Normalises the Mundpay sales webhook JSON. */
export function parseMundpaySale(body: unknown): MundpaySale {
  const b = (body ?? {}) as Record<string, unknown>;
  const data = (b["data"] && typeof b["data"] === "object" ? b["data"] : b) as Record<string, unknown>;
  const customer = (data["customer"] || {}) as Record<string, unknown>;
  const trackingRaw = (data["tracking"] || {}) as Record<string, unknown>;
  const tracking: Record<string, string> = {};
  for (const [k, v] of Object.entries(trackingRaw)) if (typeof v === "string" && v) tracking[k] = v;
  return {
    orderId: String(data["id"] ?? ""),
    status: String(data["status"] || data["event_type"] || b["event"] || "").replace(/^order\./, "").trim().toLowerCase(),
    email: String(customer["email"] ?? "").trim().toLowerCase(),
    name: String(customer["name"] ?? "").trim() || "Blessed Friend",
    phone: String(customer["phone"] ?? ""),
    amount: toUsd(data["amount"]),
    currency: String(data["currency"] ?? "USD").toUpperCase(),
    offers: Array.isArray(data["offers"]) ? (data["offers"] as MundpayOffer[]) : [],
    tracking,
  };
}

const TIER_BY_PRICE: Record<number, PrayerCount> = { 27: 60, 47: 120, 77: 180, 100: 240 };
/** Counts printed in product names: the current ones, plus the names used before the kits were enlarged. */
const TIER_BY_NAMED_COUNT: Record<number, PrayerCount> = { 20: 60, 40: 120, 80: 240, 120: 120, 180: 180, 240: 240 };

/** Prayers delivered for a product named "<n> Sacred Prayers", so an old name still gets today's larger guide. */
function tierForNamedCount(n: number, usd: number): PrayerCount | undefined {
  // "60" was the $77 kit before the enlargement and is the $27 kit now; only the price tells them apart.
  if (n === 60) return usd === 77 ? 180 : 60;
  return TIER_BY_NAMED_COUNT[n];
}

/**
 * Identifies the product. Product names win over price, because the $47 tier,
 * the $47 activation downsell and the $47 Holy Seals share a price.
 */
export function productForOffer(offer: MundpayOffer): MundpayProduct | null {
  const usd = Math.round(toUsd(offer.price));
  const name = (offer.name ?? "").toLowerCase();
  // Order bumps first: their names are unique, and their copy may mention words other products are matched by.
  const bump = bumpForName(name);
  if (bump) return { kind: "bump", key: bump };
  if (name.includes("sanctuary") || name.includes("lifetime pass")) return { kind: "upsell", key: "journey" };
  if (name.includes("seal") || name.includes("protection")) return { kind: "upsell", key: "protection" };
  if (name.includes("activation")) {
    if (usd === 97) return { kind: "upsell", key: "activation" };
    return { kind: "upsell", key: "activationDiscount" };
  }
  const named = name.match(/(\d{2,3})\s+sacred\s+prayers/);
  const namedCount = named ? tierForNamedCount(Number(named[1]), usd) : undefined;
  if (namedCount) return { kind: "tier", count: namedCount };
  // No recognisable name: fall back to the offer role and price.
  if (usd === 37) return { kind: "upsell", key: "journey" };
  const bumpByPrice = bumpForPrice(usd);
  if (bumpByPrice) return { kind: "bump", key: bumpByPrice };
  if (offer.type === "up_sell" && usd === 97) return { kind: "upsell", key: "activation" };
  if (offer.type === "down_sell" && usd === 47) return { kind: "upsell", key: "activationDiscount" };
  if (offer.type === "up_sell" && usd === 47) return { kind: "upsell", key: "protection" };
  const count = TIER_BY_PRICE[usd];
  return count ? { kind: "tier", count } : null;
}

/** Every distinct product bought in one order (main offer plus order bumps). */
export function productsForSale(offers: MundpayOffer[]): MundpayProduct[] {
  const seen = new Set<string>();
  const out: MundpayProduct[] = [];
  for (const offer of offers) {
    const p = productForOffer(offer);
    if (!p) continue;
    const key = p.kind === "tier" ? `tier-${p.count}` : `${p.kind}-${p.key}`;
    if (!seen.has(key)) { seen.add(key); out.push(p); }
  }
  return out;
}

/**
 * Products for a paid sale, never empty when the total matches a known price:
 * when no offer is recognised, the order total picks the tier so the sale is not dropped.
 */
export function productsForPaidSale(sale: Pick<MundpaySale, "offers" | "amount">): MundpayProduct[] {
  const found = productsForSale(sale.offers);
  if (found.length > 0) return found;
  const byTotal = productForOffer({ price: Math.round(sale.amount * 100) });
  return byTotal ? [byTotal] : [];
}
