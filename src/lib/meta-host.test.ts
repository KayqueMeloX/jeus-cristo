import { describe, expect, it } from "vitest";
import { allowsProductionMetaSend, isProductionHost } from "./meta-host";

describe("live Meta host", () => {
  it("accepts only the production domain", () => {
    expect(isProductionHost("jesuscristoapp.com")).toBe(true);
    expect(isProductionHost("WWW.jesuscristoapp.com.")).toBe(true);
    expect(isProductionHost("127.0.0.1")).toBe(false);
    expect(isProductionHost("localhost")).toBe(false);
    expect(isProductionHost("id-preview--2bad1215-3252-4cdb-a8e1-36d7683abee7.lovable.app")).toBe(false);
    expect(isProductionHost("preview--site.lovable.app")).toBe(false);
    expect(isProductionHost("godjesus.lovable.app")).toBe(false);
    expect(isProductionHost("project.lovableproject.com")).toBe(false);
    expect(isProductionHost("app.lovable.dev")).toBe(false);
  });
  it("blocks a send when any present source is not the live site, and allows a webhook with no browser source", () => {
    expect(allowsProductionMetaSend({})).toBe(true);
    expect(allowsProductionMetaSend({ eventSourceUrl: "https://jesuscristoapp.com/faith-app" })).toBe(true);
    expect(allowsProductionMetaSend({ origin: "https://www.jesuscristoapp.com", referer: "https://jesuscristoapp.com/offer" })).toBe(true);
    expect(allowsProductionMetaSend({ eventSourceUrl: "https://jesuscristoapp.com/checkout/27", origin: "https://preview--x.lovable.app" })).toBe(false);
    expect(allowsProductionMetaSend({ referer: "http://127.0.0.1:5173/offer" })).toBe(false);
    expect(allowsProductionMetaSend({ eventSourceUrl: "not a url" })).toBe(false);
    expect(allowsProductionMetaSend({ origin: "null", eventSourceUrl: "https://www.jesuscristoapp.com/quiz" })).toBe(true);
  });
});
