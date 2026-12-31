import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ds24Signature, formFields } from "./ds24-ipn";
import { handleDs24Ipn } from "./ds24-ipn.server";

const passphrase = "test-only-ds24-passphrase";
const inserted: unknown[] = [];

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      insert: async (row: unknown) => {
        inserted.push(row);
        return { error: null };
      },
    }),
  },
}));
vi.mock("@/lib/meta-capi", () => ({ sendMetaConversionEvent: vi.fn(async () => undefined) }));
vi.mock("@/lib/utmify-order", async (importOriginal) => {
  const original = await importOriginal<typeof import("./utmify-order")>();
  return { ...original, sendUtmifyOrder: vi.fn(async () => ({ ok: true, status: 200, body: "OK" })) };
});
vi.mock("@/lib/delivery-access.server", () => ({ recordDeliveryOrder: vi.fn(async () => undefined) }));

async function post(fields: Record<string, string>, secret = passphrase): Promise<Response> {
  const body = new URLSearchParams(fields);
  if (!fields["sha_sign"]) body.set("sha_sign", await ds24Signature(secret, Object.fromEntries(body.entries())));
  return handleDs24Ipn(new Request("https://jesuscristoapp.com/api/public/ds24-ipn", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  }));
}

describe("Digistore24 IPN", () => {
  beforeEach(() => {
    inserted.length = 0;
    vi.stubEnv("DS24_IPN_PASSPHRASE", passphrase);
    vi.stubEnv("LOVABLE_API_KEY", "");
    vi.stubEnv("BREVO_API_KEY", "");
    vi.stubEnv("UTMIFY_API_TOKEN", "");
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  it("signs the official field string", async () => {
    const fields = { event: "connection_test", order_id: "", api_mode: "test" };
    const sign = await ds24Signature("secret", fields);
    expect(sign).toHaveLength(128);
    expect(sign).toBe(sign.toUpperCase());
    expect(await ds24Signature("secret", { ...fields, sha_sign: "ignored" })).toBe(sign);
  });

  it("answers a connection test with plain OK", async () => {
    const response = await post({ event: "connection_test" });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("OK");
    expect(inserted).toHaveLength(0);
  });

  it("logs a payment and rejects a bad signature", async () => {
    const paid = await post({
      event: "on_payment",
      order_id: "DS-100",
      product_id: "789712",
      product_name: "Essential Blessing Kit",
      buyer_email: "buyer@example.test",
      buyer_first_name: "Ana",
      buyer_last_name: "Costa",
      amount_brutto: "27.00",
      currency: "USD",
      custom: "utm_source=ad&utm_campaign=spring",
    });
    expect(paid.status).toBe(200);
    expect(await paid.text()).toBe("OK");
    expect(inserted).toEqual([expect.objectContaining({
      order_id: "DS-100", product_id: "789712", email: "buyer@example.test", name: "Ana Costa", amount: 27, currency: "USD", event: "on_payment",
    })]);

    const forged = formFields("event=on_payment&order_id=DS-100&sha_sign=NOPE");
    const denied = await handleDs24Ipn(new Request("https://jesuscristoapp.com/api/public/ds24-ipn", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(forged),
    }));
    expect(denied.status).toBe(403);
  });

  it("logs a refund without treating it as a new payment delivery", async () => {
    const response = await post({
      event: "on_refund",
      order_id: "DS-100",
      product_id: "789712",
      buyer_email: "buyer@example.test",
      amount_brutto: "27.00",
      currency: "USD",
    });
    expect(response.status).toBe(200);
    expect(inserted[0]).toEqual(expect.objectContaining({ event: "on_refund", order_id: "DS-100" }));
  });
});
