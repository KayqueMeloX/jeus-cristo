import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(resolve(process.cwd(), "public", file), "utf8");
const quiz = read("funnel.html");
/** Joined at runtime so the retired names never appear in the source tree, this file included. */
const j = (...parts: string[]) => parts.join("");

describe("static quiz compliance", () => {
  it("serves the same quiz on every entry path", () => {
    expect(read("index.html")).toBe(quiz);
    expect(read("2/index.html")).toBe(quiz);
  });

  it("opens with a neutral choice question instead of asking for a bank balance", () => {
    expect(quiz).toContain("which area of your life would you most like to bring to God in prayer right now?");
    expect(quiz).toContain('options:["Finances and provision","Family and relationships","Peace of mind","Purpose and direction"]');
    expect(quiz).not.toMatch(/bank account|type:"number"/);
  });

  it("keeps twenty questions", () => {
    const block = quiz.slice(quiz.indexOf("const questions = ["), quiz.indexOf("function tagFor"));
    expect(block.match(/type:"choice"/g)).toHaveLength(20);
  });

  it("promises no outcome in questions, badges or the progress display", () => {
    for (const banned of [
      j("Spiritual", " Balance"), j("Dream Car Is", " Reserved"), "Perfect Health Is Activated", "Dream Home Is on Its Way",
      "Multiplied by 100x", "100x Multiplication", "All Mental Blocks Have Been Removed", "I receive 100x more",
      "I feel cursed", "I don't feel worthy", "emptiness in your chest", "perfect health",
      "Your energy is aligning with the divine...", "$0.00",
    ]) expect(quiz).not.toContain(banned);
    expect(quiz).toContain("Faith Journey");
    expect(quiz).toContain("Your faith journey is progressing...");
  });

  it("always shows the devotional disclaimer", () => {
    expect(quiz).toContain("For inspirational and devotional purposes only. Results vary. Not financial, medical or professional advice.");
  });

  it("captures src with the campaign parameters and hands the name to the offer under the new key", () => {
    expect(quiz).toMatch(/var KEYS = \[[^\]]*'sck','src'\]/);
    expect(quiz).toContain("sessionStorage.setItem('mfs_offer'");
  });

  it("carries no leftovers from the copied site", () => {
    const leftovers = [j("plan", "faith"), j("mymichael", "guide"), j("god-", "thrive"), j("Kash", "Pay"), j("Time to", " Thrive"), j("Plan", " Faith")];
    for (const term of leftovers) expect(quiz.toLowerCase()).not.toContain(term.toLowerCase());
    expect(quiz).toContain("fbq('init', '29015918781408333')");
  });
});
