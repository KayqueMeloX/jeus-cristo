import { checkoutPath } from "./checkout-path";

/** Recovery is limited to one display per tab; storage failures leave navigation untouched. */
export const RECOVERY_USED_KEY = "faith_recovery_used";
export const CHECKOUT_RETURN_KEY = "faith_checkout_return";
const GUARD_KEY = "faith_back_guard";
const FRONT_TIERS = new Set(["27", "47", "77", "100"]);
const ATTRIBUTION_KEYS = ["fbclid", "fbc", "fbp", "xcod", "sck", "src", "client_reference_id"];

export function attributionParams(search: string): URLSearchParams {
  const out = new URLSearchParams();
  new URLSearchParams(search).forEach((value, key) => {
    if (key.startsWith("utm_") || ATTRIBUTION_KEYS.includes(key)) out.set(key, value);
  });
  return out;
}

export function recoveryUrl(search: string): string {
  const query = attributionParams(search).toString();
  return `/payment-help${query ? `?${query}` : ""}`;
}

export function recoveryCheckoutUrl(search: string): string {
  const params = attributionParams(search);
  return checkoutPath("47", params.toString());
}

export function claimRecovery(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">): boolean {
  try {
    if (storage.getItem(RECOVERY_USED_KEY)) return false;
    storage.setItem(RECOVERY_USED_KEY, "1");
    storage.removeItem(CHECKOUT_RETURN_KEY);
    return true;
  } catch { return false; }
}

export function rememberCheckoutReturn(storage: Storage, tier: string, search: string): void {
  try {
    if (FRONT_TIERS.has(tier) && !storage.getItem(RECOVERY_USED_KEY)) {
      storage.setItem(CHECKOUT_RETURN_KEY, attributionParams(search).toString());
    }
  } catch { /* Do not block payment when storage is unavailable. */ }
}

/** Handles both normal Back and a return from the external checkout, including BFCache. */
export function installOfferBackRedirect(win: Window): () => void {
  let storage: Storage;
  try {
    storage = win.sessionStorage;
    if (storage.getItem(RECOVERY_USED_KEY)) return () => {};
    storage.setItem("faith_recovery_storage_check", "1");
    storage.removeItem("faith_recovery_storage_check");
  } catch { return () => {}; }

  const offerSearch = win.location.search;
  let armed = Boolean(win.history.state?.[GUARD_KEY]);
  let redirected = false;
  const redirect = (search: string) => {
    if (redirected || !claimRecovery(storage)) return;
    redirected = true;
    win.location.replace(recoveryUrl(search));
  };
  const onReturn = () => {
    try {
      const pending = storage.getItem(CHECKOUT_RETURN_KEY);
      if (pending !== null && win.location.pathname === "/offer") redirect(pending);
    } catch { /* Keep normal navigation. */ }
  };
  const arm = () => {
    try {
      if (armed || redirected || storage.getItem(RECOVERY_USED_KEY)) return;
      const state = win.history.state ?? {};
      win.history.pushState({ ...state, [GUARD_KEY]: true,
        ...(typeof state.__TSR_index === "number" ? { __TSR_index: state.__TSR_index + 1 } : {}),
      }, "", win.location.href);
      armed = true;
    } catch { /* Restricted history must never prevent the visitor from leaving. */ }
  };
  const onBack = () => { if (armed) redirect(offerSearch); };
  onReturn();
  win.addEventListener("pageshow", onReturn);
  win.addEventListener("popstate", onBack);
  // Set up before a buyer interacts: changing history during pointerdown can cancel the click.
  arm();
  return () => {
    win.removeEventListener("pageshow", onReturn);
    win.removeEventListener("popstate", onBack);
  };
}