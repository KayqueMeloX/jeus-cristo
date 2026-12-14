import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ds24Signature } from "./ds24-ipn";

const state = vi.hoisted(() => ({
  reads: 0,
  value: null as string | null,
  error: null as { code: string } | null,
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            state.reads += 1;
            return { data: state.value == null ? null : { value: state.value }, error: state.error };
          },
        }),
      }),
    }),
  },
}));

import { clearAppSecretCache, ds24IpnPassphrase } from "./app-secrets.server";
import { handleDs24Ipn } from "./ds24-ipn.server";

const TABLE_SECRET = "table-only-passphrase";

async function connectionTest(passphrase: string): Promise<Response> {
  const fields = { event: "connection_test" };
  const body = new URLSearchParams({ ...fields, sha_sign: await ds24Signature(passphrase, fields) });
  return handleDs24Ipn(new Request("https://jesuscristoapp.com/api/public/ds24-ipn", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  }));
}

describe("DS24 IPN passphrase", () => {
  beforeEach(() => {
    state.reads = 0;
    state.value = null;
    state.error = null;
    clearAppSecretCache();
    vi.unstubAllEnvs();
    delete process.env["DS24_IPN_PASSPHRASE"];
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("uses the environment variable and does not read the table", async () => {
    vi.stubEnv("DS24_IPN_PASSPHRASE", "env-passphrase");
    state.value = TABLE_SECRET;
    expect(await ds24IpnPassphrase()).toBe("env-passphrase");
    const response = await connectionTest("env-passphrase");
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("OK");
    expect(state.reads).toBe(0);
  });

  it("reads the Supabase row when the env var is missing, and caches it", async () => {
    state.value = TABLE_SECRET;
    expect(await ds24IpnPassphrase()).toBe(TABLE_SECRET);
    const first = await connectionTest(TABLE_SECRET);
    const second = await connectionTest(TABLE_SECRET);
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(state.reads).toBe(1);
  });

  it("treats a blank env var as missing and uses the table", async () => {
    vi.stubEnv("DS24_IPN_PASSPHRASE", "   ");
    state.value = TABLE_SECRET;
    expect(await ds24IpnPassphrase()).toBe(TABLE_SECRET);
    expect(state.reads).toBe(1);
  });

  it("answers 503 when neither source has a passphrase, without revealing a value", async () => {
    const logged: unknown[][] = [];
    vi.spyOn(console, "error").mockImplementation((...args) => { logged.push(args); });
    const response = await connectionTest("anything");
    expect(response.status).toBe(503);
    const text = await response.text();
    expect(text).toBe("DS24_IPN_PASSPHRASE is not set");
    expect(text).not.toContain(TABLE_SECRET);
    expect(JSON.stringify(logged)).not.toContain(TABLE_SECRET);
  });

  it("does not cache a database error and does not log the secret", async () => {
    state.value = TABLE_SECRET;
    state.error = { code: "42P01" };
    const logged: unknown[][] = [];
    vi.spyOn(console, "error").mockImplementation((...args) => { logged.push(args); });
    expect(await ds24IpnPassphrase()).toBeNull();
    expect(await ds24IpnPassphrase()).toBeNull();
    expect(state.reads).toBe(2);
    expect(JSON.stringify(logged)).not.toContain(TABLE_SECRET);
    expect(JSON.stringify(logged)).toContain("lookup failed");
  });
});
