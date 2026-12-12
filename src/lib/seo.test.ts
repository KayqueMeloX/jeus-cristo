import { describe, expect, it } from "vitest";
import { SHARE_IMAGE, pageMeta, pageUrl } from "./seo";

const find = (tags: ReturnType<typeof pageMeta>, key: string) =>
  tags.find((t) => ("property" in t && t.property === key) || ("name" in t && t.name === key));

describe("page share metadata", () => {
  it("points og:url at the page on the public domain", () => {
    expect(pageUrl("/offer")).toBe("https://jesuscristoapp.com/offer");
    expect(find(pageMeta({ title: "T", description: "D", path: "/checkout/77" }), "og:url")).toEqual({
      property: "og:url",
      content: "https://jesuscristoapp.com/checkout/77",
    });
  });

  it("uses the site share image with a large card on every page", () => {
    const tags = pageMeta({ title: "T", description: "D", path: "/" });
    expect(SHARE_IMAGE).toBe("https://jesuscristoapp.com/og-image.jpg");
    expect(find(tags, "og:image")).toEqual({ property: "og:image", content: SHARE_IMAGE });
    expect(find(tags, "twitter:image")).toEqual({ name: "twitter:image", content: SHARE_IMAGE });
    expect(find(tags, "twitter:card")).toEqual({ name: "twitter:card", content: "summary_large_image" });
  });

  it("carries the page title and description into the share card", () => {
    const tags = pageMeta({ title: "Choose Your Prayer Kit — My Faith Sanctuary", description: "Desc", path: "/offer" });
    expect(tags[0]).toEqual({ title: "Choose Your Prayer Kit — My Faith Sanctuary" });
    expect(find(tags, "og:title")).toEqual({ property: "og:title", content: "Choose Your Prayer Kit — My Faith Sanctuary" });
    expect(find(tags, "og:description")).toEqual({ property: "og:description", content: "Desc" });
  });
});
