import { describe, expect, it } from "vitest";
import { claimRecovery, rememberCheckoutReturn, recoveryCheckoutUrl, recoveryUrl, CHECKOUT_RETURN_KEY } from "./back-redirect";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => { map.set(key, value); },
    removeItem: (key) => { map.delete(key); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null,
    get length() { return map.size; } };
}

describe("back redirect safeguards", () => {
  it("shows recovery only once per tab", () => {
    const storage = memoryStorage();
    expect(claimRecovery(storage)).toBe(true);
    expect(claimRecovery(storage)).toBe(false);
  });
  it("preserves creative attribution and never carries payment confirmation", () => {
    const url = recoveryUrl("?utm_content=creative%7C123&fbclid=click1&sck=ad123&paid=true&order_id=abc&email=private");
    expect(url).toBe("/payment-help?utm_content=creative%7C123&fbclid=click1&sck=ad123");
  });
  it("uses the existing $47 tier instead of the original $100 or upsell", () => {
    expect(recoveryCheckoutUrl("?seed=100&plan=activation&utm_campaign=Christmas")).toBe("/checkout?utm_campaign=Christmas&seed=47");
  });
  it("remembers a front checkout return and clears it on recovery", () => {
    const storage = memoryStorage();
    rememberCheckoutReturn(storage, "100", "?utm_content=winner");
    expect(storage.getItem(CHECKOUT_RETURN_KEY)).toBe("utm_content=winner");
    claimRecovery(storage);
    expect(storage.getItem(CHECKOUT_RETURN_KEY)).toBeNull();
  });
  it("does not intercept post-purchase upsell returns", () => {
    const storage = memoryStorage();
    rememberCheckoutReturn(storage, "activation", "?utm_source=FB");
    expect(storage.getItem(CHECKOUT_RETURN_KEY)).toBeNull();
  });
  it("fails open when storage is blocked", () => {
    const storage = memoryStorage();
    storage.setItem = () => { throw new Error("Blocked"); };
    expect(claimRecovery(storage)).toBe(false);
  });
});