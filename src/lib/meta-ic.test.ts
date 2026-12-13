import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkoutEventId, fireBrowserInitiateCheckout, waitForInitiateCheckout } from "./meta-ic";

interface IcWindow extends Window { fbq?: (...args: unknown[]) => void; __icBrowserEventId?: string; __icPixelWait?: Promise<void> }

describe("InitiateCheckout event id", () => {
  beforeEach(() => {
    sessionStorage.clear();
    const w = window as IcWindow;
    delete w.fbq;
    delete w.__icBrowserEventId;
    delete w.__icPixelWait;
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reuses ic_<price>_<id> until the price changes", () => {
    expect(checkoutEventId("27", 1_700_000_000_000)).toBe("ic_27_1700000000000");
    expect(checkoutEventId("27", 1_800_000_000_000)).toBe("ic_27_1700000000000");
    expect(checkoutEventId("100", 1_800_000_000_000)).toBe("ic_100_1800000000000");
  });

  it("fires one browser InitiateCheckout for an id and waits no longer than the cap", async () => {
    const fbq = vi.fn();
    (window as IcWindow).fbq = fbq;
    const id = fireBrowserInitiateCheckout("47", 47, 1_700_000_000_000);
    expect(fireBrowserInitiateCheckout("47", 47, 9)).toBe(id);
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith("track", "InitiateCheckout", { value: 47, currency: "USD" }, { eventID: "ic_47_1700000000000" });
    let settled = false;
    const pending = waitForInitiateCheckout().then(() => { settled = true; });
    await vi.advanceTimersByTimeAsync(1199);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(settled).toBe(true);
  });
});
