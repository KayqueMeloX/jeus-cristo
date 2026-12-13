import { describe, expect, it } from "vitest";
import { appendMetaClickParams, metaClickIds } from "./meta-browser-signals";

describe("browser click ids carried to checkout", () => {
  it("builds fbc from fbclid and keeps an existing cookie", () => {
    expect(metaClickIds({ cookie: "", search: "?utm_source=facebook&fbclid=IwAR0abc_DEF-1", now: 1700000000000 })).toEqual({
      fbc: "fb.1.1700000000000.IwAR0abc_DEF-1",
    });
    expect(metaClickIds({
      cookie: "_fbp=fb.1.1.9; _fbc=fb.1.1.cookie",
      search: "?fbclid=other",
      leadJson: JSON.stringify({ fbp: "fb.1.9.lead", fbc: "fb.1.9.lead" }),
      now: 1,
    })).toEqual({ fbp: "fb.1.1.9", fbc: "fb.1.1.cookie" });
  });
  it("uses the lead's ids when the cookies are missing", () => {
    expect(metaClickIds({ cookie: "", search: "", leadJson: JSON.stringify({ fbp: "fb.1.2.3", fbc: "fb.1.2.click" }) })).toEqual({
      fbp: "fb.1.2.3", fbc: "fb.1.2.click",
    });
  });
  it("adds fbp and fbc without dropping the UTMs", () => {
    const params = new URLSearchParams("utm_source=facebook&utm_campaign=faith&fbclid=click1");
    appendMetaClickParams(params, { fbp: "fb.1.1.9", fbc: "fb.1.1.click1" });
    expect(params.get("utm_source")).toBe("facebook");
    expect(params.get("utm_campaign")).toBe("faith");
    expect(params.get("fbclid")).toBe("click1");
    expect(params.get("fbp")).toBe("fb.1.1.9");
    expect(params.get("fbc")).toBe("fb.1.1.click1");
    appendMetaClickParams(params, { fbp: "fb.1.other", fbc: "fb.1.other" });
    expect(params.get("fbp")).toBe("fb.1.1.9");
  });
});
