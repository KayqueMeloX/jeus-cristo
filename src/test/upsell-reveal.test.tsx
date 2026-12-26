import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { Route as activation } from "@/routes/faith-activation";
import { Route as journey } from "@/routes/faith-journey";
import { Route as protection } from "@/routes/faith-protection";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => vi.fn(),
  useRouterState: ({
    select,
  }: {
    select: (state: { location: { searchStr: string } }) => unknown;
  }) => select({ location: { searchStr: window.location.search } }),
}));
vi.mock("@/lib/upsell-flow", () => ({
  rememberPurchase: vi.fn(),
  upsellCheckoutUrl: () => "/checkout",
  memberAppUrl: () => "/faith-app",
}));

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/");
});

describe("earlier upsell offers", () => {
  it.each([
    { route: activation, seconds: 60, label: "Yes — add my 90-Day Activation Plan for $97" },
    { route: journey, seconds: 60, label: "Yes! Claim My Lifetime Sanctuary Pass ($37)" },
    { route: protection, seconds: 60, label: "Yes — add the 7 Holy Seals for $47" },
  ])("reveals $label at $seconds seconds of video, not before", ({ route, seconds, label }) => {
    const Page = route.options.component as ComponentType;
    const { container } = render(<Page />);
    const video = container.querySelector("video");
    if (!video) throw new Error("The upsell video must exist");
    Object.defineProperty(video, "currentTime", { configurable: true, value: seconds - 1 });
    fireEvent.timeUpdate(video);
    expect(screen.queryAllByRole("link", { name: label })).toHaveLength(0);
    Object.defineProperty(video, "currentTime", { configurable: true, value: seconds });
    fireEvent.timeUpdate(video);
    expect(screen.getAllByRole("link", { name: label }).length).toBeGreaterThan(0);
    // Restarting the video after reveal must not hide the buyer's offer again.
    Object.defineProperty(video, "currentTime", { configurable: true, value: 0 });
    fireEvent.timeUpdate(video);
    expect(screen.getAllByRole("link", { name: label }).length).toBeGreaterThan(0);
  });

  it.each([
    {
      route: activation,
      path: "/faith-activation?k=roots",
      seconds: 60,
      hrefPart: "01a2ab22-86a1-7345-938a-640d570218f1",
    },
    {
      route: journey,
      path: "/faith-journey?k=roots",
      seconds: 60,
      hrefPart: "01a2ab23-3968-71dc-bbae-dd8032922bf0",
    },
    {
      route: protection,
      path: "/faith-protection?k=roots",
      seconds: 60,
      hrefPart: "01a2ab23-7910-7359-b6e5-4d902d6e957e",
    },
  ])(
    "keeps $path 1-click links in the DOM while the offer is still hidden",
    ({ route, path, seconds, hrefPart }) => {
      window.history.replaceState({}, "", path);
      const Page = route.options.component as ComponentType;
      const { container } = render(<Page />);
      const hiddenLinks = [...container.querySelectorAll(`a[href*="${hrefPart}"]`)];
      expect(hiddenLinks.length).toBeGreaterThan(0);
      expect(screen.queryAllByRole("link", { name: /Yes/ })).toHaveLength(0);
      expect(
        screen.getByText("Keep watching — your next step will appear below the video."),
      ).toBeInTheDocument();

      const video = container.querySelector("video");
      if (!video) throw new Error("The upsell video must exist");
      Object.defineProperty(video, "currentTime", { configurable: true, value: seconds });
      fireEvent.timeUpdate(video);
      expect(screen.getAllByRole("link", { name: /Yes/ }).length).toBeGreaterThan(0);
      expect(
        screen.queryByText("Keep watching — your next step will appear below the video."),
      ).toBeNull();
    },
  );

  it("keeps the 60-second reveal after the viewer pauses and resumes", () => {
    const Page = activation.options.component as ComponentType;
    const { container } = render(<Page />);
    const video = container.querySelector("video");
    if (!video) throw new Error("The upsell video must exist");
    let currentTime = 30;
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => currentTime,
      set: (value: number) => {
        currentTime = value;
      },
    });
    fireEvent.timeUpdate(video);
    fireEvent.pause(video);
    fireEvent.timeUpdate(video);
    expect(
      screen.queryAllByRole("link", { name: "Yes — add my 90-Day Activation Plan for $97" }),
    ).toHaveLength(0);
    fireEvent.play(video);
    currentTime = 60;
    fireEvent.timeUpdate(video);
    expect(
      screen.getAllByRole("link", { name: "Yes — add my 90-Day Activation Plan for $97" }).length,
    ).toBeGreaterThan(0);
  });
});

describe("upsell VSL player matches /offer", () => {
  it.each([activation, journey, protection])(
    "lets the viewer play and pause without native seek controls",
    (route) => {
      const Page = route.options.component as ComponentType;
      const { container } = render(<Page />);
      const video = container.querySelector("video");
      if (!video) throw new Error("The upsell video must exist");
      expect(video).not.toHaveAttribute("controls");
      expect(video).toHaveAttribute("playsinline");
      expect(video).toHaveAttribute("disablepictureinpicture");
      expect(video.getAttribute("controlslist")).toContain("nodownload");
      expect(video.getAttribute("controlslist")).toContain("noplaybackrate");
    },
  );

  it("snaps a skip-ahead seek back so the offer cannot be revealed early", () => {
    const Page = activation.options.component as ComponentType;
    const { container } = render(<Page />);
    const video = container.querySelector("video");
    if (!video) throw new Error("The upsell video must exist");
    let currentTime = 10;
    Object.defineProperty(video, "currentTime", {
      configurable: true,
      get: () => currentTime,
      set: (value: number) => {
        currentTime = value;
      },
    });
    fireEvent.timeUpdate(video);
    currentTime = 60;
    fireEvent.seeking(video);
    expect(currentTime).toBe(10);
    fireEvent.timeUpdate(video);
    expect(
      screen.queryAllByRole("link", { name: "Yes — add my 90-Day Activation Plan for $97" }),
    ).toHaveLength(0);
    expect(
      screen.getByText("Keep watching — your next step will appear below the video."),
    ).toBeInTheDocument();
  });
});
