import { afterEach, describe, expect, it, vi } from "vitest";

const insert = vi.fn();
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert }) },
}));

import { recordMundpayDispatch } from "./mundpay-dispatch-log.server";

describe("Mundpay dispatch log", () => {
  afterEach(() => {
    insert.mockReset();
    vi.restoreAllMocks();
  });
  it("stores the channel result for the order", async () => {
    insert.mockResolvedValue({ error: null });
    await recordMundpayDispatch({
      orderId: "01a2c9b9-f86f-71a3-b621-f06575c6c3de",
      channel: "access_email",
      ok: false,
      statusCode: 400,
      message: "invalid_parameter: idempotencyKey must be a UUID",
    });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        order_id: "01a2c9b9-f86f-71a3-b621-f06575c6c3de",
        channel: "access_email",
        ok: false,
        status_code: 400,
      }),
    );
  });
  it("does not throw when the log table is unavailable", async () => {
    insert.mockRejectedValue(new Error("relation does not exist"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      recordMundpayDispatch({ orderId: "order-1", channel: "utmify", ok: true }),
    ).resolves.toBeUndefined();
  });
});
