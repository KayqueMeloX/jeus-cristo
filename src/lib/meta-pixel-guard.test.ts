import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { META_PIXEL_GUARD_SCRIPT } from "./meta-pixel-guard";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), file), "utf8");

describe("pixel host guard", () => {
  it("is the same script on the app shell, the quiz and the members frame", () => {
    expect(read("src/routes/__root.tsx")).toContain("META_PIXEL_GUARD_SCRIPT");
    for (const file of ["public/funnel.html", "public/index.html", "public/faith-app.html"]) {
      expect(read(file)).toContain(META_PIXEL_GUARD_SCRIPT);
    }
    expect(META_PIXEL_GUARD_SCRIPT).not.toContain("utms/latest.js");
    expect(read("public/funnel.html")).toContain('src="https://cdn.utmify.com.br/scripts/utms/latest.js"');
  });
  it("skips PageView inside the members iframe", () => {
    const faith = read("public/faith-app.html");
    expect(faith).toContain("window.self!==window.top");
    expect(faith).toContain("if(_faithAppFrame)");
    expect(faith).toContain("args[1]==='PageView'");
    expect(faith).toContain("window.parent.fbq.apply");
    const direct = faith.slice(faith.indexOf("}else{"));
    expect(direct).toContain("fbq('track', 'PageView')");
  });
});
