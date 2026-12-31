import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildUtmifyResendOrder,
  UTMIFY_RESEND_NOTE,
  UTMIFY_RESEND_ORDER_ID,
} from "./utmify-resend";

interface RouteConfig {
  server: {
    handlers: {
      GET: (context: { request: Request }) => Promise<Response>;
      POST: (context: { request: Request }) => Promise<Response>;
    };
  };
}

const state = vi.hoisted(() => ({
  config: undefined as RouteConfig | undefined,
  utmify: vi.fn(),
  dispatch: vi.fn(),
  meta: vi.fn(),
  recovery: vi.fn(),
  closeRecovery: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (config: RouteConfig) => {
    state.config = config;
    return config;
  },
}));
vi.mock("@/lib/utmify-order", async (importOriginal) => {
  const original = await importOriginal<typeof import("./utmify-order")>();
  return { ...original, sendUtmifyOrder: state.utmify };
});
vi.mock("@/lib/mundpay-dispatch-log.server", () => ({ recordMundpayDispatch: state.dispatch }));
vi.mock("@/lib/meta-capi", () => ({ sendMetaConversionEvent: state.meta }));
vi.mock("@/lib/mundpay-recovery.server", () => ({
  sendMundpayRecovery: state.recovery,
  closeMundpayRecovery: state.closeRecovery,
}));

import { authorizeUtmifyResend } from "./utmify-resend";
import "@/routes/api/public/utmify-resend";

const EXPECTED_ORDER = {
  orderId: UTMIFY_RESEND_ORDER_ID,
  platform: "Mundpay",
  paymentMethod: "credit_card",
  status: "paid",
  createdAt: "2026-12-31 05:47:16",
  approvedDate: "2026-12-31 05:47:16",
  refundedAt: null,
  customer: { name: "Davis H Lee", email: "davislee592@gmail.com", phone: null, document: null },
  products: [
    {
      id: "seed_129",
      name: "Seed of Faith — 240 Sacred Prayers + Psalm 91 Divine Shield & Emergency Warfare Prayer Pack + Family & Loved Ones Blessing & Protection Prayer Pack",
      planId: "seed_129",
      planName: "$129",
      quantity: 1,
      priceInCents: 12900,
    },
  ],
  trackingParameters: {
    src: null,
    sck: null,
    utm_source: "FB",
    utm_campaign: "MUNDPAY | JC TESTE 24/12 1-1-1 V03 - BID 60|120253317946640551",
    utm_medium: "CJ 01 - V03|120253317946700551",
    utm_content: "crtv 24/12 V03 v01|120253317946950551",
    utm_term: "Facebook_Mobile_Feed",
  },
  commission: {
    totalPriceInCents: 12900,
    gatewayFeeInCents: 0,
    userCommissionInCents: 12900,
    currency: "USD",
  },
  isTest: false,
};

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function call(method: "GET" | "POST", token?: string): Promise<Response> {
  const handler = state.config?.server.handlers[method];
  if (!handler) throw new Error("Route handler was not registered");
  const headers: Record<string, string> = {};
  if (token !== undefined) headers["x-resend-token"] = token;
  return handler({
    request: new Request("https://jesuscristoapp.com/api/public/utmify-resend", {
      method,
      headers,
    }),
  });
}

describe("UTMify resend payload", () => {
  it("matches the webhook shape for the $129 Legacy kit with both bumps", () => {
    expect(buildUtmifyResendOrder()).toEqual(EXPECTED_ORDER);
  });
});

describe("UTMify resend auth", () => {
  it("rejects a missing token", async () => {
    expect(
      await authorizeUtmifyResend(
        new Request("https://jesuscristoapp.com/api/public/utmify-resend", { method: "POST" }),
      ),
    ).toBe(false);
  });
  it("rejects a token whose SHA-256 hex does not match", async () => {
    const wrong = "not-the-resend-token";
    expect(await sha256Hex(wrong)).not.toBe(
      "a897b04659e500ac09ca3224b59363b9cff77223cf8c5193dfd5e84822442e0d",
    );
    expect(
      await authorizeUtmifyResend(
        new Request("https://jesuscristoapp.com/api/public/utmify-resend", {
          method: "POST",
          headers: { "x-resend-token": wrong },
        }),
      ),
    ).toBe(false);
  });
});

describe("POST /api/public/utmify-resend", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("UTMIFY_API_TOKEN", "test-only-utmify");
    state.utmify.mockResolvedValue({ ok: true, status: 200, body: "OK" });
    state.dispatch.mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 401 without a token and does not send", async () => {
    expect((await call("POST")).status).toBe(401);
    expect((await call("GET")).status).toBe(401);
    expect(state.utmify).not.toHaveBeenCalled();
    expect(state.dispatch).not.toHaveBeenCalled();
    expect(state.meta).not.toHaveBeenCalled();
  });
  it("returns 401 for a wrong token and does not send", async () => {
    expect((await call("POST", "wrong-token")).status).toBe(401);
    expect(state.utmify).not.toHaveBeenCalled();
    expect(state.dispatch).not.toHaveBeenCalled();
  });
});

describe("authorized UTMify resend", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("UTMIFY_API_TOKEN", "test-only-utmify");
    state.utmify.mockResolvedValue({ ok: true, status: 200, body: "OK" });
    state.dispatch.mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("sends the hardcoded order twice without Meta, Brevo, or recovery", async () => {
    vi.resetModules();
    vi.doMock("@/lib/utmify-resend", async (importOriginal) => {
      const original = await importOriginal<typeof import("./utmify-resend")>();
      return { ...original, authorizeUtmifyResend: async () => true };
    });
    const routeState = { config: undefined as RouteConfig | undefined };
    vi.doMock("@tanstack/react-router", () => ({
      createFileRoute: () => (config: RouteConfig) => {
        routeState.config = config;
        return config;
      },
    }));
    await import("@/routes/api/public/utmify-resend");
    const post = routeState.config?.server.handlers.POST;
    if (!post) throw new Error("Authorized POST handler was not registered");

    const first = await post({
      request: new Request("https://jesuscristoapp.com/api/public/utmify-resend", {
        method: "POST",
      }),
    });
    const second = await post({
      request: new Request("https://jesuscristoapp.com/api/public/utmify-resend", {
        method: "POST",
      }),
    });
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(await first.json()).toEqual({ status: "sent", httpStatus: 200 });
    expect(await second.json()).toEqual({ status: "sent", httpStatus: 200 });
    expect(state.utmify).toHaveBeenCalledTimes(2);
    expect(state.utmify).toHaveBeenCalledWith("test-only-utmify", EXPECTED_ORDER);
    expect(state.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: UTMIFY_RESEND_ORDER_ID,
        channel: "utmify",
        ok: true,
        statusCode: 200,
        message: `sent; ${UTMIFY_RESEND_NOTE}`,
      }),
    );
    expect(state.meta).not.toHaveBeenCalled();
    expect(state.recovery).not.toHaveBeenCalled();
    expect(state.closeRecovery).not.toHaveBeenCalled();
    expect(
      JSON.stringify(
        await (
          await post({
            request: new Request("https://jesuscristoapp.com/api/public/utmify-resend", {
              method: "POST",
            }),
          })
        ).json(),
      ),
    ).not.toContain("test-only-utmify");
  });
});
