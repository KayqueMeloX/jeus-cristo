import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), "public", file), "utf8");
const quiz = read("funnel.html");

/** The quiz's own pixel bootstrap scripts, run against a fake page. */
function bootPixels(parentFbq: unknown, hostname = "jesuscristoapp.com") {
  const guardAt = quiz.indexOf("window.__metaPixelGuard");
  const guard = quiz.slice(quiz.lastIndexOf("<script>", guardAt), quiz.indexOf("</script>", guardAt)).replace(/<\/?script[^>]*>/g, "\n");
  const start = quiz.indexOf("window.pixelId");
  const end = quiz.indexOf("<noscript>", start);
  const code = quiz.slice(start, end).replace(/<\/?script[^>]*>|<!--.*?-->/g, "\n");
  const added: string[] = [];
  const proto = {};
  Object.defineProperty(proto, "src", {
    configurable: true, enumerable: true,
    get() { return (this as { _src?: string })._src; },
    set(v: string) { (this as { _src?: string })._src = v; added.push(v); },
  });
  const script = () => {
    const el = { attrs: {} as Record<string, string>, setAttribute(k: string, v: string) { if (k === "src") (this as { src: string }).src = v; else this.attrs[k] = v; } };
    Object.setPrototypeOf(el, proto);
    return el;
  };
  const doc = {
    createElement: script, head: { appendChild: () => undefined },
    getElementsByTagName: () => [{ parentNode: { insertBefore: () => undefined } }],
  };
  const win: Record<string, unknown> = {
    parent: { fbq: parentFbq }, location: { hostname }, document: doc,
    HTMLScriptElement: { prototype: proto }, HTMLImageElement: { prototype: {} },
  };
  new Function("window", "document", "_inIframe", `with (window) { ${guard}\n${code} }`)(win, doc, parentFbq !== null);
  return { win, added };
}

describe("quiz tracking inside the /quiz frame", () => {
  it("keeps both entry files identical", () => {
    expect(read("index.html")).toBe(quiz);
  });
  it("loads no second pixel and forwards Lead once to the parent's pixel", () => {
    const parentFbq = vi.fn();
    const { win, added } = bootPixels(parentFbq);
    expect(added).toEqual([]);
    const fbq = win["fbq"] as (...args: unknown[]) => void;
    fbq("init", "29015918781408333");
    fbq("init", "1328178869180593");
    fbq("trackSingle", "1328178869180593", "Lead");
    expect(parentFbq).not.toHaveBeenCalled();
    fbq("track", "Lead", { content_name: "faith_quiz_complete" }, { eventID: "lead_1" });
    expect(parentFbq).toHaveBeenCalledOnce();
    expect(parentFbq).toHaveBeenCalledWith("track", "Lead", { content_name: "faith_quiz_complete" }, { eventID: "lead_1" });
  });
  it("keeps its own Meta and UTMify pixels on a direct visit to the live site", () => {
    const { added } = bootPixels(null, "jesuscristoapp.com");
    expect(added).toEqual(["https://cdn.utmify.com.br/scripts/pixel/pixel.js", "https://connect.facebook.net/en_US/fbevents.js"]);
    expect(bootPixels(null, "www.jesuscristoapp.com").added).toEqual(added);
  });
  it("does not load the Meta or UTMify pixel off the live site", () => {
    for (const host of ["127.0.0.1", "localhost", "preview--app.lovable.app", "id-preview--x.lovable.app", "project.lovableproject.com", "app.lovable.dev"]) {
      expect(bootPixels(null, host).added).toEqual([]);
    }
  });
  it("still loads the UTMify UTM script and keeps the ids", () => {
    expect(quiz).toContain('src="https://cdn.utmify.com.br/scripts/utms/latest.js"');
    expect(quiz).toContain('window.pixelId = "6aeba9286e9f16208dd93510"');
    expect(quiz).toContain("fbq('init', '29015918781408333')");
  });
  it("sends the Lead to the server with the pixel's event id before leaving", () => {
    const go = quiz.slice(quiz.indexOf("function gotoOffer()"));
    expect(go).toContain("fbq('track','Lead',{content_name:'faith_quiz_complete'},{eventID:leadId})");
    expect(go).toContain("sendLeadBeacon(leadId)");
    expect(go).toMatch(/setTimeout\(function\(\)\{[\s\S]*?\}, 500\)/);
    expect(quiz).toContain("event_name:'Lead', event_id:eventId, content_name:'faith_quiz_complete'");
    expect(quiz).toContain("'/api/public/meta-event'");
  });
});
