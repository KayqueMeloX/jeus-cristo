import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { Route as activation } from "@/routes/faith-activation";
import { Route as journey } from "@/routes/faith-journey";
import { Route as protection } from "@/routes/faith-protection";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/lib/upsell-flow", () => ({
  rememberPurchase: vi.fn(),
  upsellCheckoutUrl: () => "/checkout",
  memberAppUrl: () => "/faith-app",
}));

afterEach(cleanup);

// Digistore24 requires upsell pages to read as a completed order with a visible price from the first paint.
const FORBIDDEN = [/do not close/i, /not yet complete/i, /keep watching/i, /instead of/i, /regular price/i, /\$97.*\$47|\$47.*\$97/, /% off/i];

describe("upsell offers", () => {
  it.each([
    { route: activation, label: "Yes — add my 90-Day Activation Plan for $97", price: "$97" },
    { route: journey, label: "Yes! Claim My Sanctuary Pass ($37)", price: "$37" },
    { route: protection, label: "Yes — add the 7 Holy Seals for $47", price: "$47" },
  ])("shows $price and the Yes button immediately, with no incomplete-order wording", ({ route, label, price }) => {
    const Page = route.options.component as ComponentType;
    const { container } = render(<Page />);
    expect(screen.getAllByRole("link", { name: label }).length).toBeGreaterThan(0);
    const text = container.textContent ?? "";
    expect(text).toContain(price);
    expect(text).toMatch(/Your order is confirmed/);
    expect(container.querySelector("video")).toBeNull();
    expect(text).not.toMatch(/Your video has already started|Click to listen|Click below to order now/i);
    for (const re of FORBIDDEN) expect(text).not.toMatch(re);
  });

  it("journey states 12 months of online access", () => {
    const Page = journey.options.component as ComponentType;
    const { container } = render(<Page />);
    expect(container.textContent).toMatch(/12 months of online access/);
    expect(container.textContent).toMatch(/No subscription required\. One payment of \$37/);
    expect(container.textContent).not.toMatch(/If the video mentions a subscription/);
  });
});
