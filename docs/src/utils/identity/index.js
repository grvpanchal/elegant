/**
 * Which identity providers this deployment has, and their clients.
 *
 * The project is in _config.yml and arrives as data in the page. A global wins
 * over it, so an embedder, or a test with no network, can point the site at its
 * own. With neither, the site works as it does in a fork with no project:
 * device profiles only.
 *
 * A client is loaded when it is first needed, so a visitor who never signs in
 * never downloads one.
 */
import { pageData } from "elegant/utils/pageData.js";

export function getIdentityConfig() {
  const configured = pageData("identity-config");
  return {
    supabase: globalThis.ELEGANT_SUPABASE ?? configured.supabase ?? null,
    oidc: globalThis.ELEGANT_OIDC ?? configured.oidc ?? null,
  };
}

/** onChange is where a client reports who is signed in. */
export function createIdentity(config = getIdentityConfig()) {
  let supabase;
  let oidc;
  return {
    config,
    supabase(onChange) {
      supabase ??= import("elegant/utils/identity/supabase.js").then((module) =>
        module.createSupabase(config.supabase, onChange),
      );
      return supabase;
    },
    oidc(onChange) {
      oidc ??= import("elegant/utils/identity/oidc.js").then((module) => module.createOidc(config.oidc, onChange));
      return oidc;
    },
  };
}
