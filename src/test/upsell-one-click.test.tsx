import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { Route as activation } from "@/routes/faith-activation";
import { Route as journey } from "@/routes/faith-journey";
import { Route as protection } from "@/routes/faith-protection";
import { MUNDPAY_UPSELL_LINKS, MUNDPAY_UPSELL_SCRIPT, oneClickUrl, type FunnelKit } from "@/lib/mundpay-upsell-links";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => vi.fn(),
  useRouterState: ({ select }: { select: (state: { location: { searchStr: string } }) => unknown }) =>
    select({ location: { searchStr: window.location.search } }),
}));

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  window.history.replaceState({}, "", "/");
});

function reveal(route: { options: { component?: unknown } }, seconds: number) {
  const Page = route.options.component as ComponentType;
  const { container } = render(<Page />);
  const video = container.querySelector("video");
  if (!video) throw new Error("The upsell video must exist");
  Object.defineProperty(video, "currentTime", { configurable: true, value: seconds });
  fireEvent.timeUpdate(video);
}

type UpsellHead = () => { scripts?: Array<{ src: string; defer?: boolean }> };

describe("upsell head scripts", () => {
  it.each([
    { path: "/faith-activation", route: activation },
    { path: "/faith-journey", route: journey },
    { path: "/faith-protection", route: protection },
  ])("loads Mundpay link.js on $path", ({ route }) => {
    const head = (route.options as unknown as { head?: UpsellHead }).head;
    expect(head?.()).toMatchObject({
      scripts: [{ src: MUNDPAY_UPSELL_SCRIPT, defer: true }],
    });
  });
});

function mundpayHrefs(container: HTMLElement): string[] {
  return [...container.querySelectorAll('a[href*="checkout.mundpay.com/upsell-payment"]')].map(
    (a) => (a as HTMLAnchorElement).getAttribute("href") ?? "",
  );
}

describe("1-click links mount before the VSL reveal", () => {
  it.each(["seed", "roots", "harvest", "legacy"] as FunnelKit[])(
    "puts /faith-activation?k=%s U1 and D1 Mundpay links in the DOM on first render",
    (kit) => {
      window.history.replaceState({}, "", `/faith-activation?k=${kit}`);
      const Page = activation.options.component as ComponentType;
      const { container } = render(<Page />);
      const hrefs = mundpayHrefs(container);
      expect(hrefs).toEqual(expect.arrayContaining([
        oneClickUrl(kit, "u1"),
        oneClickUrl(kit, "u1", true),
        oneClickUrl(kit, "d1"),
        oneClickUrl(kit, "d1", true),
      ]));
      expect(screen.queryByRole("link", { name: "Yes — add my 90-Day Activation Plan for $97" })).toBeNull();
      expect(screen.getByText("Keep watching — your next step will appear below the video.")).toBeInTheDocument();
    },
  );

  it("puts /faith-journey?k=roots U2 Mundpay links in the DOM on first render", () => {
    window.history.replaceState({}, "", "/faith-journey?k=roots");
    const Page = journey.options.component as ComponentType;
    const { container } = render(<Page />);
    const hrefs = mundpayHrefs(container);
    expect(hrefs.filter((h) => h === oneClickUrl("roots", "u2")).length).toBeGreaterThan(0);
    expect(hrefs.filter((h) => h === oneClickUrl("roots", "u2", true)).length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: "Yes! Claim My Lifetime Sanctuary Pass ($37)" })).toBeNull();
  });

  it("puts /faith-protection?k=roots U3 Mundpay links in the DOM on first render", () => {
    window.history.replaceState({}, "", "/faith-protection?k=roots");
    const Page = protection.options.component as ComponentType;
    const { container } = render(<Page />);
    expect(mundpayHrefs(container)).toEqual(expect.arrayContaining([
      oneClickUrl("roots", "u3"),
      oneClickUrl("roots", "u3", true),
    ]));
    expect(screen.queryByRole("link", { name: "Yes — add the 7 Holy Seals for $47" })).toBeNull();
  });

  it("keeps the buyer on /faith-activation with roots U1 links when paid=true", () => {
    window.history.replaceState({}, "", "/faith-activation?paid=true&k=roots&amt=47");
    const Page = activation.options.component as ComponentType;
    const { container } = render(<Page />);
    expect(window.location.pathname).toBe("/faith-activation");
    expect(window.location.search).toBe("?paid=true&k=roots&amt=47");
    expect(mundpayHrefs(container)).toEqual(expect.arrayContaining([
      oneClickUrl("roots", "u1"),
      oneClickUrl("roots", "u1", true),
    ]));
    expect(MUNDPAY_UPSELL_LINKS.roots.u1).toBe("01a2ab22-86a1-7345-938a-640d570218f1");
  });

  it("opens the D1 wheel on ?d=1 without dropping the roots kit", () => {
    window.history.replaceState({}, "", "/faith-activation?k=roots&d=1");
    const Page = activation.options.component as ComponentType;
    const { container } = render(<Page />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(mundpayHrefs(container)).toEqual(expect.arrayContaining([
      oneClickUrl("roots", "d1"),
      oneClickUrl("roots", "d1", true),
    ]));
  });

  it("reuses a remembered kit when the next upsell URL has no ?k=", () => {
    window.history.replaceState({}, "", "/faith-activation?k=legacy");
    const Activation = activation.options.component as ComponentType;
    render(<Activation />);
    cleanup();
    window.history.replaceState({}, "", "/faith-journey?upsell_paid=true");
    const Journey = journey.options.component as ComponentType;
    const { container } = render(<Journey />);
    expect(mundpayHrefs(container)).toEqual(expect.arrayContaining([
      oneClickUrl("legacy", "u2"),
      oneClickUrl("legacy", "u2", true),
    ]));
  });
});

describe("1-click when ?k= is present", () => {
  it("sends the $97 activation buy and decline to the seed u1 link", async () => {
    window.history.replaceState({}, "", "/faith-activation?k=seed");
    reveal(activation, 120);
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "Yes — add my 90-Day Activation Plan for $97" }),
      ).toHaveAttribute("href", oneClickUrl("seed", "u1"));
    });
    expect(
      screen.getByRole("link", { name: "No thanks, I'll try to apply my Blueprint on my own" }),
    ).toHaveAttribute("href", oneClickUrl("seed", "u1", true));
  });

  it("sends the $37 Sanctuary buy and decline to the roots u2 link", async () => {
    window.history.replaceState({}, "", "/faith-journey?k=roots");
    reveal(journey, 180);
    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: "Yes! Claim My Lifetime Sanctuary Pass ($37)" })[0],
      ).toHaveAttribute("href", oneClickUrl("roots", "u2"));
    });
    expect(
      screen.getAllByRole("link", { name: "No thanks, I'll walk my journey alone" })[0],
    ).toHaveAttribute("href", oneClickUrl("roots", "u2", true));
  });

  it("sends the $47 Holy Seals buy and decline to the harvest u3 link", async () => {
    window.history.replaceState({}, "", "/faith-protection?k=harvest");
    reveal(protection, 120);
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "Yes — add the 7 Holy Seals for $47" }),
      ).toHaveAttribute("href", oneClickUrl("harvest", "u3"));
    });
    expect(
      screen.getByRole("link", { name: "No thanks, take me to my Sanctuary" }),
    ).toHaveAttribute("href", oneClickUrl("harvest", "u3", true));
  });
});

describe("direct email visits without ?k=", () => {
  it("falls back to the activation checkout instead of a 1-click link", async () => {
    window.history.replaceState({}, "", "/faith-activation?utm_source=email");
    reveal(activation, 120);
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "Yes — add my 90-Day Activation Plan for $97" }),
      ).toHaveAttribute("href", "/checkout?plan=activation&utm_source=email");
    });
    expect(
      screen.getByRole("button", { name: "No thanks, I'll try to apply my Blueprint on my own" }),
    ).toBeInTheDocument();
  });

  it("falls back to the Sanctuary checkout instead of a 1-click link", async () => {
    window.history.replaceState({}, "", "/faith-journey");
    reveal(journey, 180);
    await waitFor(() => {
      expect(
        screen.getAllByRole("link", { name: "Yes! Claim My Lifetime Sanctuary Pass ($37)" })[0],
      ).toHaveAttribute("href", "/checkout?plan=journey");
    });
    expect(
      screen.getAllByRole("button", { name: "No thanks, I'll walk my journey alone" }).length,
    ).toBeGreaterThan(0);
  });

  it("falls back to the Holy Seals checkout instead of a 1-click link", async () => {
    window.history.replaceState({}, "", "/faith-protection");
    reveal(protection, 120);
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "Yes — add the 7 Holy Seals for $47" }),
      ).toHaveAttribute("href", "/checkout?plan=protection");
    });
    expect(
      screen.getByRole("button", { name: "No thanks, take me to my Sanctuary" }),
    ).toBeInTheDocument();
  });
});
