/**
 * A token you decoded is not a token you verified.
 *
 * A JWT's payload is base64, so reading a name out of it proves nothing: anyone
 * can type one. Every identity on this site goes through verifyToken(), on
 * every page load and not only at sign-in.
 */
export function refusal(message, code) {
  return Object.assign(new Error(message), { code });
}

export function toBytes(base64url) {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
}

export function toBase64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const readJSON = (part) => JSON.parse(new TextDecoder().decode(toBytes(part)));

const ALGORITHMS = {
  ES256: {
    fits: (key) => key.kty === "EC" && key.crv === "P-256",
    jwk: ({ kty, crv, x, y }) => ({ kty, crv, x, y }),
    imported: { name: "ECDSA", namedCurve: "P-256" },
    verified: { name: "ECDSA", hash: "SHA-256" },
  },
  RS256: {
    fits: (key) => key.kty === "RSA",
    jwk: ({ kty, n, e }) => ({ kty, n, e }),
    imported: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    verified: { name: "RSASSA-PKCS1-v1_5" },
  },
};

/**
 * Resolves to the token's claims, or rejects with why it was refused.
 *
 * The order matters: signature first, then who it is from and for, then whether
 * it is still alive. A caller that checks `exp` on an unverified token has
 * checked a number the attacker chose.
 *
 * `getKeys` resolves to the issuer's published JWKS.
 */
export async function verifyToken(token, { algorithm, getKeys, issuer, audience }) {
  const parts = String(token ?? "").split(".");
  let header;
  try {
    if (parts.length !== 3) throw new Error("not three parts");
    header = readJSON(parts[0]);
  } catch {
    throw refusal("That is not a sign-in token.", "malformed");
  }
  // `none`, or a swap to a symmetric algorithm, is the oldest JWT attack there is.
  if (header.alg !== algorithm) throw refusal(`Unexpected token algorithm: ${header.alg}`, "alg");

  const { fits, jwk, imported, verified } = ALGORITHMS[algorithm];
  const keys = ((await getKeys())?.keys ?? []).filter(fits);
  // With a kid, only that key may verify; without one, try the first that fits.
  const published = header.kid ? keys.find((key) => key.kid === header.kid) : keys[0];
  if (!published) throw refusal("The identity provider published no matching signing key.", "nokey");

  const key = await crypto.subtle.importKey("jwk", jwk(published), imported, false, ["verify"]);
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  let good = false;
  try {
    good = await crypto.subtle.verify(verified, key, toBytes(parts[2]), signed);
  } catch {
    // A signature that is not even base64 is a bad signature.
  }
  if (!good) throw refusal("The sign-in could not be verified.", "signature");

  const claims = readJSON(parts[1]);
  if (claims.iss !== issuer) throw refusal("That sign-in came from somewhere else.", "issuer");
  if (![].concat(claims.aud).includes(audience)) throw refusal("That sign-in was not for this site.", "audience");
  if (!claims.sub) throw refusal("That token names nobody.", "subject");
  if (!claims.exp || claims.exp <= Math.floor(Date.now() / 1000)) {
    throw refusal("That sign-in has expired — please sign in again.", "expired");
  }
  return claims;
}
