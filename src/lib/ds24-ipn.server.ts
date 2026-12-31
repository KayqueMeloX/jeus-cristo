import { ds24IpnPassphrase } from "@/lib/app-secrets.server";
import { DS24_BILLING_SENTENCE } from "@/config/checkout";
import { filesForDsProduct, isFrontKitProduct, linksForDsProduct } from "@/lib/ds24-deliver";
import { buyerEmail, buyerName, ds24Signature, formFields, paidAmount, productIds, signaturesMatch, trackingFromIpn } from "@/lib/ds24-ipn";
import { gatingSecret, memberToken, readGatingEnv, signedDownloadPath } from "@/lib/delivery-gating";
import { sendMetaConversionEvent } from "@/lib/meta-capi";
import { buildUtmifyOrder, sendUtmifyOrder } from "@/lib/utmify-order";

const SITE = "https://jesuscristoapp.com";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/brevo";
const OK = () => new Response("OK", { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
const esc = (value: string) => value.replace(/[<>&"']/g, "");

export interface Ds24OrderRow {
  order_id: string;
  product_id: string;
  email: string | null;
  name: string | null;
  amount: number | null;
  currency: string | null;
  event: string;
  raw: Record<string, string>;
}

/** Persists one IPN row. Returns false when this order/product/event was already stored. */
async function storeOrder(row: Ds24OrderRow): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("ds24_orders").insert(row);
  if (!error) return true;
  if (error.code === "23505") return false;
  throw new Error(`ds24 order save failed: ${error.code}`);
}

async function deliverPayment(fields: Record<string, string>, productId: string): Promise<void> {
  const email = buyerEmail(fields);
  const name = buyerName(fields) || "there";
  const files = filesForDsProduct(productId);
  const links = linksForDsProduct(productId, name);
  const amount = paidAmount(fields) ?? 0;
  const orderId = fields["order_id"] || "";
  const eventName = isFrontKitProduct(productId) ? "Purchase" : "UpsellPurchase";
  try {
    await sendMetaConversionEvent({
      eventName,
      ...(orderId ? { eventId: orderId } : {}),
      eventSourceUrl: `${SITE}/order-complete`,
      userData: { email, externalId: email, ...(name !== "there" ? { name } : {}) },
      customData: { value: amount, currency: fields["currency"] || "USD" },
    });
  } catch (error) {
    console.error("[ds24] meta error", error instanceof Error ? error.message : "Unknown failure");
  }

  const utmifyToken = process.env["UTMIFY_API_TOKEN"];
  if (utmifyToken && orderId && email) {
    try {
      const order = buildUtmifyOrder({
        orderId: productId ? `${orderId}:${productId}` : orderId,
        email,
        name,
        amount,
        prayerCount: 0,
        productName: fields["product_name"] || `Digistore24 ${productId}`,
        platform: "Digistore24",
        approvedAt: new Date(),
        tracking: trackingFromIpn(fields),
      });
      const sent = await sendUtmifyOrder(utmifyToken, order);
      if (!sent.ok) console.error(`[ds24] UTMify failed [${sent.status}]`);
    } catch (error) {
      console.error("[ds24] UTMify error", error instanceof Error ? error.message : "Unknown failure");
    }
  }

  const lovableKey = process.env["LOVABLE_API_KEY"];
  const brevoKey = process.env["BREVO_API_KEY"];
  if (!lovableKey || !brevoKey || !email || files.length === 0) return;
  const secret = gatingSecret(readGatingEnv());
  const delivered = await Promise.all(files.map(async (file) => ({
    ...file,
    url: secret ? `${SITE}${await signedDownloadPath(file.pdf, secret)}` : `${SITE}/media/ebooks/${file.pdf}`,
  })));
  if (secret && orderId) {
    try {
      const { recordDeliveryOrder } = await import("@/lib/delivery-access.server");
      await recordDeliveryOrder(orderId, delivered);
    } catch (error) {
      console.error("[ds24] delivery order not saved", error instanceof Error ? error.message : "Unknown failure");
    }
  }
  const buttons = delivered.map((file) => `<p><a href="${file.url}">Download: ${esc(file.title)}</a></p>`).join("");
  const pages = links.map((link) => `<p><a href="${SITE}${link.path}">Open: ${esc(link.title)}</a></p>`).join("");
  const appUrl = secret ? `${SITE}/faith-app?mt=${await memberToken(secret)}&delivery=1` : `${SITE}/faith-app?delivery=1`;
  const response = await fetch(`${GATEWAY_URL}/smtp/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": brevoKey },
    body: JSON.stringify({
      sender: { name: "My Faith Sanctuary", email: "support.fakko.solutions@gmail.com" },
      to: [{ email, name }],
      subject: `Your download — My Faith Sanctuary`,
      htmlContent: `<div style="font-family:Georgia,serif;max-width:580px;margin:auto;padding:28px"><p>Your order is confirmed. The files below are digital downloads.</p>${buttons}${pages}<p><a href="${appUrl}">Open the web devotional</a></p><p>${esc(DS24_BILLING_SENTENCE)}</p><p>60-day money-back guarantee. Reply to this email if you need help.</p></div>`,
    }),
  });
  if (!response.ok) console.error(`[ds24] Brevo failed [${response.status}]`);
}

export async function handleDs24Ipn(request: Request): Promise<Response> {
  const passphrase = await ds24IpnPassphrase();
  if (!passphrase) return new Response("DS24_IPN_PASSPHRASE is not set", { status: 503 });
  let fields: Record<string, string>;
  try {
    fields = formFields(await request.text());
  } catch {
    return new Response("Bad form", { status: 400 });
  }
  const expected = await ds24Signature(passphrase, fields);
  if (!signaturesMatch(expected, (fields["sha_sign"] ?? "").toUpperCase())) {
    return new Response("Invalid signature", { status: 403 });
  }
  const event = (fields["event"] ?? "").trim();
  if (event === "connection_test") return OK();
  const orderId = (fields["order_id"] ?? "").trim();
  if (!orderId) return OK();
  const email = buyerEmail(fields);
  const name = buyerName(fields);
  const amount = paidAmount(fields);
  const currency = (fields["currency"] ?? "").trim() || null;
  for (const productId of productIds(fields)) {
    let fresh = false;
    try {
      fresh = await storeOrder({
        order_id: orderId,
        product_id: productId,
        email: email || null,
        name: name || null,
        amount,
        currency,
        event: event || "unknown",
        raw: fields,
      });
    } catch (error) {
      console.error("[ds24] save error", error instanceof Error ? error.message : "Unknown failure");
      return new Response("Order not saved", { status: 500 });
    }
    if (fresh && event === "on_payment") {
      try { await deliverPayment(fields, productId); } catch (error) {
        console.error("[ds24] delivery error", error instanceof Error ? error.message : "Unknown failure");
      }
    }
  }
  return OK();
}
