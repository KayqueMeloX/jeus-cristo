import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OFFER_KITS } from "@/lib/offer-kits";
import { OfferPage } from "@/routes/offer";

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("offer page", () => {
  it("links the top button to the $77 kit with the same checkout link as its card", () => {
    window.history.replaceState(null, "", "/offer?utm_source=fb&utm_content=ad1&fbclid=abc&src=x&sck=y");
    render(<OfferPage />);
    const top = screen.getByRole("link", { name: /Get the Most Popular Kit/ });
    const card = screen.getByRole("link", { name: /Choose this Seed – \$77 USD/ });
    expect(top.getAttribute("href")).toBe(card.getAttribute("href"));
    expect(top.getAttribute("href")).toContain("/checkout/77");
    for (const p of ["utm_source=fb", "utm_content=ad1", "fbclid=abc", "src=x", "sck=y"]) {
      expect(top.getAttribute("href")).toContain(p);
    }
    expect(top.getAttribute("data-checkout-url")).toBe(card.getAttribute("data-checkout-url"));
    expect(top.textContent).toContain("$77");
  });

  it("offers a jump to the four kits and no dated promise", () => {
    render(<OfferPage />);
    expect(screen.getByRole("link", { name: /See all 4 kits/ }).getAttribute("href")).toBe("#seeds");
    expect(document.getElementById("seeds")).not.toBeNull();
    expect(document.body.textContent).not.toContain("first day of your new reality");
  });

  it("keeps all four kits and marks the $77 kit as Most Popular", () => {
    expect(OFFER_KITS.map((k) => k.price)).toEqual(["$27", "$47", "$77", "$100"]);
    expect(OFFER_KITS.filter((k) => k.badge).map((k) => [k.amt, k.badge])).toEqual([["77", "Most Popular"]]);
  });

  it("loads only the video metadata up front", () => {
    render(<OfferPage />);
    expect(document.querySelector("video")?.getAttribute("preload")).toBe("metadata");
  });

  it("greets the visitor by the quiz name under the new key, and still under the previous one", () => {
    window.sessionStorage.setItem("mfs_offer", JSON.stringify({ fromQuiz: true, name: "Mary" }));
    render(<OfferPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("MARY");
    cleanup();
    window.sessionStorage.clear();
    window.sessionStorage.setItem(["plan", "faith_offer"].join(""), JSON.stringify({ fromQuiz: true, name: "Ruth" }));
    render(<OfferPage />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("RUTH");
  });
});
