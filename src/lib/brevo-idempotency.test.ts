import { describe, expect, it } from "vitest";
import { isBrevoIdempotencyKey, mundpayBrevoIdempotencyKey } from "./brevo-idempotency";

describe("Brevo idempotency keys", () => {
  it("builds a stable UUID that Brevo will accept", async () => {
    const orderId = "01a2c9b9-f86f-71a3-b621-f06575c6c3de";
    const delivery = await mundpayBrevoIdempotencyKey("delivery", orderId);
    const again = await mundpayBrevoIdempotencyKey("delivery", orderId);
    const recovery = await mundpayBrevoIdempotencyKey("recovery", orderId);
    expect(isBrevoIdempotencyKey(delivery)).toBe(true);
    expect(delivery).toBe(again);
    expect(recovery).not.toBe(delivery);
    expect(isBrevoIdempotencyKey(`mundpay-delivery-${orderId}`)).toBe(false);
  });
});
