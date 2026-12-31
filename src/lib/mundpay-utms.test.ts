import { describe, expect, it } from "vitest";
import {
  applyMundpayUtmFallback,
  extractMundpayUtms,
  hasUsableMundpayUtms,
  mundpayUtmDispatchNote,
  usableUtmValue,
} from "./mundpay-utms";

describe("Mundpay UTM usability", () => {
  it("treats empty, whitespace and N/A as unusable", () => {
    expect(usableUtmValue("")).toBeNull();
    expect(usableUtmValue("  ")).toBeNull();
    expect(usableUtmValue("N/A")).toBeNull();
    expect(usableUtmValue("n/a")).toBeNull();
    expect(usableUtmValue("NA")).toBeNull();
    expect(usableUtmValue("FB")).toBe("FB");
  });
  it("keeps only usable attribution fields, including src and sck", () => {
    expect(
      extractMundpayUtms({
        utm_source: "FB",
        utm_campaign: "N/A",
        utm_content: "Ad|1",
        src: "  ",
        sck: "lead",
        fbclid: "click",
      }),
    ).toEqual({ utm_source: "FB", utm_content: "Ad|1", sck: "lead" });
  });
  it("reports no usable UTMs when every field is empty or N/A", () => {
    expect(hasUsableMundpayUtms({})).toBe(false);
    expect(
      hasUsableMundpayUtms({
        utm_source: "N/A",
        utm_campaign: "N/A",
        utm_medium: "N/A",
        utm_content: "N/A",
        utm_term: "N/A",
        src: "N/A",
        sck: "",
      }),
    ).toBe(false);
    expect(hasUsableMundpayUtms({ utm_campaign: "Campaign|1" })).toBe(true);
  });
  it("lets real UTMs on the order win over a stored fallback", () => {
    const tracking = { utm_source: "FB", utm_content: "live-ad", fbclid: "click" };
    expect(applyMundpayUtmFallback(tracking, { utm_source: "old", utm_content: "old-ad" })).toEqual(
      tracking,
    );
  });
  it("fills empty or N/A UTMs from the stored fallback without dropping other tracking", () => {
    expect(
      applyMundpayUtmFallback(
        { utm_source: "N/A", utm_campaign: "N/A", fbclid: "click" },
        { utm_source: "FB", utm_campaign: "Campaign|1", utm_content: "Ad|2", sck: "lead" },
      ),
    ).toEqual({
      utm_source: "FB",
      utm_campaign: "Campaign|1",
      utm_content: "Ad|2",
      sck: "lead",
      fbclid: "click",
    });
  });
  it("records original, fallback and none in the dispatch note", () => {
    expect(mundpayUtmDispatchNote({ kind: "original" })).toBe("utms=original");
    expect(mundpayUtmDispatchNote({ kind: "fallback", orderId: "order-refused" })).toBe(
      "utms=fallback:order-refused",
    );
    expect(mundpayUtmDispatchNote({ kind: "none" })).toBe("utms=none");
  });
});
