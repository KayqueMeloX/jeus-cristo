import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  existing: null as Record<string, unknown> | null,
  rows: [] as Record<string, unknown>[],
  upsert: vi.fn(),
  fail: false,
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            if (db.fail) throw new Error("database unavailable");
            return { data: db.existing, error: null };
          },
          gte: () => ({
            order: () => ({
              limit: async () => {
                if (db.fail) throw new Error("database unavailable");
                return { data: db.rows, error: null };
              },
            }),
          }),
        }),
      }),
      upsert: db.upsert,
    }),
  },
}));

import { persistMundpayOrderUtms, resolveMundpayPaidTracking } from "./mundpay-utms.server";

const sale = {
  orderId: "paid-empty",
  email: "Buyer@Example.Test",
  status: "paid",
  tracking: { utm_source: "N/A", utm_campaign: "N/A" },
};

describe("Mundpay UTM persistence and fallback", () => {
  beforeEach(() => {
    db.existing = null;
    db.rows = [];
    db.fail = false;
    db.upsert.mockReset();
    db.upsert.mockResolvedValue({ error: null });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("stores usable UTMs from any webhook status, keyed by order and lowercased email", async () => {
    await persistMundpayOrderUtms({
      orderId: "refused-1",
      email: "Buyer@Example.Test",
      status: "refused",
      tracking: {
        utm_source: "FB",
        utm_campaign: "Campaign|1",
        utm_content: "Ad|2",
        src: "src-1",
        sck: "sck-1",
      },
    });
    expect(db.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        order_id: "refused-1",
        email: "buyer@example.test",
        status: "refused",
        utm_source: "FB",
        utm_campaign: "Campaign|1",
        utm_content: "Ad|2",
        src: "src-1",
        sck: "sck-1",
      }),
      { onConflict: "order_id" },
    );
  });

  it("does not wipe previously stored UTMs when a later event for the same order is empty", async () => {
    db.existing = {
      order_id: "paid-empty",
      email: "buyer@example.test",
      utm_source: "FB",
      utm_campaign: "Campaign|1",
      utm_medium: null,
      utm_content: "Ad|2",
      utm_term: null,
      src: null,
      sck: null,
    };
    await persistMundpayOrderUtms(sale);
    expect(db.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        order_id: "paid-empty",
        utm_source: "FB",
        utm_campaign: "Campaign|1",
        utm_content: "Ad|2",
      }),
      { onConflict: "order_id" },
    );
  });

  it("reuses the most recent usable UTMs for the same buyer when the paid order has none", async () => {
    db.rows = [
      {
        order_id: "paid-empty",
        email: "buyer@example.test",
        utm_source: null,
        utm_campaign: "N/A",
        utm_medium: null,
        utm_content: null,
        utm_term: null,
        src: null,
        sck: null,
      },
      {
        order_id: "refused-1",
        email: "buyer@example.test",
        utm_source: "FB",
        utm_campaign: "Campaign|1",
        utm_medium: "Adset|3",
        utm_content: "Ad|2",
        utm_term: "feed",
        src: null,
        sck: "lead",
      },
    ];
    const resolved = await resolveMundpayPaidTracking(sale);
    expect(resolved.origin).toEqual({ kind: "fallback", orderId: "refused-1" });
    expect(resolved.tracking).toMatchObject({
      utm_source: "FB",
      utm_campaign: "Campaign|1",
      utm_medium: "Adset|3",
      utm_content: "Ad|2",
      utm_term: "feed",
      sck: "lead",
    });
  });

  it("keeps original UTMs and does not look up a fallback", async () => {
    const resolved = await resolveMundpayPaidTracking({
      ...sale,
      tracking: { utm_campaign: "live-campaign", utm_content: "live-ad" },
    });
    expect(resolved).toEqual({
      tracking: { utm_campaign: "live-campaign", utm_content: "live-ad" },
      origin: { kind: "original" },
    });
  });

  it("leaves the paid order unchanged when no stored UTMs exist", async () => {
    const resolved = await resolveMundpayPaidTracking(sale);
    expect(resolved.origin).toEqual({ kind: "none" });
    expect(resolved.tracking).toEqual(sale.tracking);
  });

  it("fails open when the UTM table is unavailable", async () => {
    db.fail = true;
    await expect(persistMundpayOrderUtms(sale)).resolves.toBeUndefined();
    await expect(resolveMundpayPaidTracking(sale)).resolves.toEqual({
      tracking: sale.tracking,
      origin: { kind: "none" },
    });
  });
});
