import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each(["27", "47", "77", "100"])("matches the dedicated $%s checkout", (tier) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(`/checkout/${tier}`).at(-1)?.routeId).toBe("/checkout_/$tier");
  });

  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/ds", "/ds/"],
    ["/ds/activation-plan", "/ds/activation-plan"],
    ["/ds/activation-offer", "/ds/activation-offer"],
    ["/ds/vip-pass", "/ds/vip-pass"],
    ["/ds/holy-seals", "/ds/holy-seals"],
    ["/ds/order-confirmed", "/ds/order-confirmed"],
    ["/ds/refund", "/ds/refund"],
    ["/ds/privacy", "/ds/privacy"],
    ["/ds/terms", "/ds/terms"],
  ])("matches %s on the Digistore24 path", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(routeId);
  });

  it("matches /imprint so old bookmarks still resolve", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/imprint").at(-1)?.routeId).toBe("/imprint");
  });

  it.each(["/psalm-91-audios", "/family-blessing-audios"])("matches the buyer audio page %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
  });

  it("matches the VIP Blessing Sanctuary offer", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/vip-blessing").at(-1)?.routeId).toBe("/vip-blessing");
  });
});
