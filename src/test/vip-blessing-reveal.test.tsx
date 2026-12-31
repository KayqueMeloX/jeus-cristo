import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { Route as vipBlessing } from "@/routes/vip-blessing";
import { VIP_REVEAL_SECONDS, VIP_UNLOCK_KEY } from "@/lib/vip-blessing";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));

afterEach(cleanup);

describe("VIP Blessing Sanctuary offer reveal", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/vip-blessing");
  });

  it("hides the three plan cards until the VSL pitch, then keeps them unlocked", () => {
    expect(VIP_REVEAL_SECONDS).toBe(48);
    const Page = vipBlessing.options.component as ComponentType;
    const { container } = render(<Page />);
    expect(screen.getByText("Tap to Watch Your Private Blessing Message")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Your VIP Blessing Sanctuary" })).toBeTruthy();
    expect(screen.getByText("← Back to Members Area")).toBeTruthy();
    expect(screen.getByText("PRIVATE MEMBER BLESSING")).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "The 40-Day Breakthrough Audio Sanctuary" })).toBeNull();
    expect(screen.getByText("Keep watching — your 3 private paths will appear below in a moment.")).toBeTruthy();
    expect(screen.queryByText("Delivered instantly by email")).toBeNull();
    expect(screen.queryByText(/Every collection is delivered immediately by email/)).toBeNull();
    expect(screen.queryByText("One-time payment · 7-day money-back guarantee · Instant access")).toBeNull();
    expect(screen.queryByRole("link", { name: "Terms of Use" })).toBeNull();
    expect(screen.queryByText(/30-Day Peace-of-Mind Guarantee/)).toBeNull();
    expect(screen.queryByText("for $147.")).toBeNull();
    const video = container.querySelector("video");
    if (!video) throw new Error("The VIP video must exist");
    expect(video.getAttribute("src")).toBe("/media/videos/vip-blessing-vsl.mp4");
    expect(video).not.toHaveAttribute("controls");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("disablepictureinpicture");
    expect(video.getAttribute("controlslist")).toContain("nodownload");
    expect(video.getAttribute("controlslist")).toContain("nofullscreen");
    expect(video.getAttribute("controlslist")).toContain("noremoteplayback");
    Object.defineProperty(video, "currentTime", { configurable: true, value: VIP_REVEAL_SECONDS - 1 });
    fireEvent.timeUpdate(video);
    expect(screen.queryByText("MOST COMPLETE – BEST CHOICE")).toBeNull();
    Object.defineProperty(video, "currentTime", { configurable: true, value: VIP_REVEAL_SECONDS });
    fireEvent.timeUpdate(video);
    expect(screen.getByRole("heading", { name: "The 40-Day Breakthrough Audio Sanctuary" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "The 365-Day Royal Covenant & Family Vault" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "The Inner Circle (1-Year VIP Blessing)" })).toBeTruthy();
    expect(screen.getByText("MOST COMPLETE – BEST CHOICE")).toBeTruthy();
    expect(screen.getByText("VIP – INNER CIRCLE")).toBeTruthy();
    expect(screen.queryByText("for $147.")).toBeNull();
    expect(screen.queryByText("CHOOSE THIS PATH")).toBeNull();
    expect(screen.queryByText("PRIVATE INVITATION UNLOCKED BELOW")).toBeNull();
    expect(screen.getByText("Make Your Choice Now")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Terms of Use" })).toBeTruthy();
    expect(screen.getByText(/7-Day Money-Back Guarantee/)).toBeTruthy();
    expect(screen.queryByText(/30-Day Peace-of-Mind Guarantee/)).toBeNull();
    const images = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(images).toEqual([
      "/media/vip/vip-147-offer.jpg",
      "/media/vip/vip-197-offer.jpg",
      "/media/vip/vip-297-offer.jpg",
    ]);
    const hrefs = [...container.querySelectorAll("a[data-checkout-url]")].map((link) => link.getAttribute("href"));
    expect(hrefs.some((href) => href?.includes("01a28f75-f2ff-7051-8b9c-b25310f60060"))).toBe(true);
    expect(hrefs.some((href) => href?.includes("01a28f76-ee92-723c-8e47-d06bc6b38cb1"))).toBe(true);
    expect(hrefs.some((href) => href?.includes("01a28f77-5855-70d5-960c-c198f36a0d08"))).toBe(true);
    expect(localStorage.getItem(VIP_UNLOCK_KEY)).toBe("1");
    Object.defineProperty(video, "currentTime", { configurable: true, value: 0 });
    fireEvent.timeUpdate(video);
    expect(screen.getByRole("heading", { name: "The 40-Day Breakthrough Audio Sanctuary" })).toBeTruthy();
  });

  it("shows the plans immediately for returning visitors and ?unlock=1", () => {
    localStorage.setItem(VIP_UNLOCK_KEY, "1");
    const Page = vipBlessing.options.component as ComponentType;
    render(<Page />);
    expect(screen.getByRole("heading", { name: "The 40-Day Breakthrough Audio Sanctuary" })).toBeTruthy();
    cleanup();
    localStorage.clear();
    window.history.replaceState({}, "", "/vip-blessing?unlock=1");
    render(<Page />);
    expect(screen.getByRole("heading", { name: "The 365-Day Royal Covenant & Family Vault" })).toBeTruthy();
  });

  it("snaps a skip-ahead seek back so the three paths cannot appear early", () => {
    const Page = vipBlessing.options.component as ComponentType;
    const { container } = render(<Page />);
    const video = container.querySelector("video");
    if (!video) throw new Error("The VIP video must exist");
    let currentTime = 10;
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => currentTime,
      set: (value: number) => {
        currentTime = value;
      },
    });
    fireEvent.timeUpdate(video);
    currentTime = VIP_REVEAL_SECONDS;
    fireEvent.seeking(video);
    expect(currentTime).toBe(10);
    fireEvent.timeUpdate(video);
    expect(screen.queryByRole("heading", { name: "The 40-Day Breakthrough Audio Sanctuary" })).toBeNull();
    expect(screen.getByText("Keep watching — your 3 private paths will appear below in a moment.")).toBeTruthy();
  });
});
