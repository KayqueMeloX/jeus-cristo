/** In-memory cache so a burst of IPNs does not read the secret on every request. */
const TTL_MS = 5 * 60 * 1000;

const cache = new Map<string, { value: string | null; at: number }>();

export function clearAppSecretCache(): void {
  cache.clear();
}

/**
 * Reads one secret from public.app_secrets with the service-role client.
 * A missing row is cached. A database error is not, and nothing about the value is logged.
 */
export async function readAppSecret(name: string): Promise<string | null> {
  const now = Date.now();
  const hit = cache.get(name);
  if (hit && now - hit.at < TTL_MS) return hit.value;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("app_secrets").select("value").eq("name", name).maybeSingle();
  if (error) {
    console.error("[app-secrets] lookup failed");
    return null;
  }
  const value = typeof data?.value === "string" && data.value.trim() ? data.value.trim() : null;
  cache.set(name, { value, at: now });
  return value;
}

/** Env first, then the app_secrets row of the same name. */
export async function ds24IpnPassphrase(): Promise<string | null> {
  const fromEnv = process.env["DS24_IPN_PASSPHRASE"]?.trim();
  if (fromEnv) return fromEnv;
  return readAppSecret("DS24_IPN_PASSPHRASE");
}
