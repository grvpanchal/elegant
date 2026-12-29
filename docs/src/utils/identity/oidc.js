/**
 * Accounts from any OpenID Connect issuer: Authorization Code + PKCE.
 *
 * A static site is a public client. It cannot keep a secret, so it must not
 * pretend to, and PKCE exists for exactly that case: go to the issuer with an
 * S256 challenge, a state and a nonce; come back with a code; exchange it with
 * the verifier; and verify the ID token before it means anything.
 *
 * No issuer is configured on this site. Set `oidc` in _config.yml, or
 * window.ELEGANT_OIDC = { issuer, clientId }, to use one.
 */
import { refusal, toBase64url, verifyToken } from "elegant/utils/identity/jwt.js";
import { forget, readJSON, writeJSON } from "elegant/utils/storage.js";

export const SESSION_KEY = "elegant.oidc.session.v1";
const PKCE_KEY = "elegant.oidc.pkce.v1";

const random = (length) => toBase64url(crypto.getRandomValues(new Uint8Array(length))).slice(0, length);

export function createOidc({ issuer, clientId }, onChange) {
  const base = issuer.replace(/\/+$/, "");
  const back = `${location.origin}/account/`;
  const getKeys = () => fetch(`${base}/.well-known/jwks.json`).then((response) => response.json());
  const verify = (token) => verifyToken(token, { algorithm: "RS256", getKeys, issuer: base, audience: clientId });

  async function adopt(token, nonce) {
    const claims = await verify(token);
    if (nonce && claims.nonce !== nonce) throw refusal("Nonce did not match — this token was replayed.", "nonce");
    writeJSON(SESSION_KEY, { id_token: token });
    onChange({ id: claims.sub, name: claims.name || claims.email || claims.sub, email: claims.email, provider: "oidc" });
  }

  return {
    async signIn() {
      const pkce = { verifier: random(64), state: random(32), nonce: random(32) };
      const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pkce.verifier));
      writeJSON(PKCE_KEY, pkce);
      const query = new URLSearchParams({
        response_type: "code",
        client_id: clientId,
        redirect_uri: back,
        scope: "openid profile email",
        state: pkce.state,
        nonce: pkce.nonce,
        code_challenge: toBase64url(new Uint8Array(hash)),
        code_challenge_method: "S256",
      });
      location.assign(`${base}/authorize?${query}`);
    },

    /** Finish a sign-in the issuer sent back here with ?code=…&state=…. */
    async exchange(code, state) {
      history.replaceState({}, "", location.pathname);
      const pkce = readJSON(PKCE_KEY);
      forget(PKCE_KEY);
      if (pkce?.state !== state) throw refusal("State did not match — this sign-in was not started here.", "state");
      const response = await fetch(`${base}/token`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: back,
          client_id: clientId,
          code_verifier: pkce.verifier,
        }),
      });
      const answer = await response.json();
      if (!answer.id_token) throw refusal(answer.error_description || "The token exchange failed.", "exchange");
      await adopt(answer.id_token, pkce.nonce);
    },

    /** A stored token is verified again, and dropped when it is not good. */
    async restore() {
      const saved = readJSON(SESSION_KEY);
      if (saved?.id_token) await adopt(saved.id_token).catch(() => forget(SESSION_KEY));
    },

    signOut() {
      forget(SESSION_KEY);
      onChange(null);
    },
  };
}
