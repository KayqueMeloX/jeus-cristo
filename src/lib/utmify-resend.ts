import { productsForPaidSale } from "@/lib/mundpay";
import { productLabel } from "@/lib/mundpay-delivery";
import { buildUtmifyOrder } from "@/lib/utmify-order";

/** Temporary owner-approved resend of one paid Mundpay order. Remove after the UTMify upsert. */
export const UTMIFY_RESEND_ORDER_ID = "01a2caa3-1a38-714f-9c58-c8b134824900";
export const UTMIFY_RESEND_TOKEN_SHA256 =
  "a897b04659e500ac09ca3224b59363b9cff77223cf8c5193dfd5e84822442e0d";
export const UTMIFY_RESEND_NOTE = "utms=manual:01a2caaf";

const APPROVED_AT = new Date("2026-12-31T05:47:16.000Z");
const AMOUNT_USD = 129;
/** Same line items the webhook uses to name a $129 Legacy kit with both order bumps. */
const RESEND_OFFERS = [
  { name: "Legacy of Faith", price: 10000, type: "principal" },
  {
    name: "Psalm 91 Divine Shield & Emergency Warfare Prayer Pack",
    price: 1700,
    type: "offer_bump",
  },
  {
    name: "Family & Loved Ones Blessing & Protection Prayer Pack",
    price: 1200,
    type: "offer_bump",
  },
] as const;

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Timing-safe compare of two equal-length hex digests. */
function timingSafeEqualHex(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i += 1) {
    difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return difference === 0;
}

/** True only when `x-resend-token` hashes to the owner-approved digest. */
export async function authorizeUtmifyResend(request: Request): Promise<boolean> {
  const supplied = request.headers.get("x-resend-token");
  if (!supplied || supplied.length > 512) return false;
  return timingSafeEqualHex(await sha256Hex(supplied), UTMIFY_RESEND_TOKEN_SHA256);
}

/** UTMify payload for the one hardcoded paid order, in the same shape as the Mundpay webhook. */
export function buildUtmifyResendOrder() {
  const products = productsForPaidSale({ amount: AMOUNT_USD, offers: [...RESEND_OFFERS] });
  const kit = products.find((p) => p.kind === "tier");
  return buildUtmifyOrder({
    orderId: UTMIFY_RESEND_ORDER_ID,
    email: "davislee592@gmail.com",
    name: "Davis H Lee",
    amount: AMOUNT_USD,
    prayerCount: kit?.kind === "tier" ? kit.count : 0,
    productName: products.length ? products.map(productLabel).join(" + ") : "Seed of Faith",
    platform: "Mundpay",
    approvedAt: APPROVED_AT,
    tracking: {
      utm_source: "FB",
      utm_campaign: "MUNDPAY | JC TESTE 24/12 1-1-1 V03 - BID 60|120253317946640551",
      utm_medium: "CJ 01 - V03|120253317946700551",
      utm_content: "crtv 24/12 V03 v01|120253317946950551",
      utm_term: "Facebook_Mobile_Feed",
    },
  });
}
