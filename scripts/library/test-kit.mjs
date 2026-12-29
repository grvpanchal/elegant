/**
 * What the tests in docs/src need around them: a browser's storage, address bar
 * and document, and a Supabase project that signs its tokens with a real key,
 * so the checks that must refuse a forged one are run against real forgeries.
 */
import { webcrypto } from "node:crypto";

// A session books its own renewal an hour ahead. A test that has passed must not
// wait for it.
const realTimeout = globalThis.setTimeout;
globalThis.setTimeout = (...args) => realTimeout(...args).unref();

class Storage {
  #items = new Map();
  getItem = (key) => this.#items.get(key) ?? null;
  setItem = (key, text) => void this.#items.set(key, String(text));
  removeItem = (key) => void this.#items.delete(key);
  clear = () => this.#items.clear();
}

/** A fresh browser tab at `address`. */
export function openTab(address = "https://site.test/account/") {
  globalThis.localStorage = new Storage();
  globalThis.sessionStorage = new Storage();
  globalThis.document = { title: "", getElementById: () => null };
  visit(address);
}

/** The same tab, on another page. What it stored stays. */
export function visit(address) {
  const url = new URL(address, "https://site.test/");
  const { origin, pathname, search, hash } = url;
  globalThis.location = { origin, pathname, search, hash };
  globalThis.history = { replaceState: (_state, _title, to) => visit(new URL(to, url).href) };
}

const encode = (value) => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
const now = () => Math.floor(Date.now() / 1000);

/** A Supabase project with one user, ada@example.test, whose password is "correct horse". */
export async function createProject(url = "https://project.test") {
  const pair = () => webcrypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const [own, forger] = [await pair(), await pair()];
  const { kty, crv, x, y } = await webcrypto.subtle.exportKey("jwk", own.publicKey);
  const issuer = `${url}/auth/v1`;

  /** A token. `claims` and `header` override; `forged` signs it with somebody else's key. */
  async function sign({ claims, header, forged } = {}) {
    const parts = [
      { alg: "ES256", typ: "JWT", kid: "own", ...header },
      { iss: issuer, aud: "authenticated", sub: "user-ada", email: "ada@example.test", exp: now() + 3600, ...claims },
    ].map(encode);
    const signature = await webcrypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      (forged ? forger : own).privateKey,
      Buffer.from(parts.join(".")),
    );
    return [...parts, Buffer.from(signature).toString("base64url")].join(".");
  }

  const session = async () => ({ access_token: await sign(), refresh_token: `refresh-${(project.refreshes += 1)}` });
  const refuse = (status, error_code) => ({ status, body: { error_code } });

  const routes = {
    "GET /auth/v1/.well-known/jwks.json": () => ({ body: { keys: [{ kty, crv, x, y, kid: "own", alg: "ES256" }] } }),
    "POST /auth/v1/token?grant_type=password": async ({ email, password }) =>
      email === "ada@example.test" && password === project.password
        ? { body: await session() }
        : refuse(400, "invalid_credentials"),
    "POST /auth/v1/token?grant_type=refresh_token": async ({ refresh_token }) =>
      refresh_token?.startsWith("refresh-") ? { body: await session() } : refuse(400, "refresh_token_not_found"),
    "POST /auth/v1/signup": ({ email }) =>
      email === "ada@example.test" ? refuse(422, "user_already_exists") : { body: { id: "user-new", email } },
    "POST /auth/v1/otp": () => ({ body: {} }),
    "POST /auth/v1/recover": () => ({ body: {} }),
    "POST /auth/v1/resend": () => ({ body: {} }),
    "PUT /auth/v1/user": ({ password }) => {
      if (password === project.password) return refuse(422, "same_password");
      project.password = password;
      return { body: {} };
    },
    "POST /auth/v1/logout?scope=local": () => ({ status: 204 }),
    "GET /rest/v1/progress": () =>
      project.hasTable
        ? { body: Object.entries(project.rows).map(([slug, row]) => ({ slug, ...row })) }
        : { status: 404, body: { code: "PGRST205" } },
    "POST /rest/v1/progress": (rows) => {
      if (!project.hasTable) return { status: 404, body: { code: "PGRST205" } };
      for (const { slug, done, updated_at } of rows) project.rows[slug] = { done, updated_at };
      return { status: 201 };
    },
  };

  const project = {
    url,
    config: { url, anonKey: "sb_publishable_test" },
    password: "correct horse",
    hasTable: true,
    isOffline: false,
    rows: {},
    refreshes: 0,
    calls: [],
    sign,

    /** Answer one request, for fetch() here or an HTTP server in a browser test. */
    async answer(method, address, headers = {}, body) {
      const { pathname, search } = new URL(address, url);
      project.calls.push({ method, path: pathname + search, headers, body });
      const route = routes[`${method} ${pathname}${search}`] ?? routes[`${method} ${pathname}`];
      return route ? { status: 200, body: {}, ...(await route(body)) } : { status: 404, body: {} };
    },

    async fetch(address, { method = "GET", headers, body } = {}) {
      if (project.isOffline) throw new TypeError("Failed to fetch");
      const answer = await project.answer(method, address, headers, body && JSON.parse(body));
      return new Response([204, 304].includes(answer.status) ? null : JSON.stringify(answer.body), answer);
    },
  };
  return project;
}

/** Until `check()` is truthy: for work a page starts and does not wait for. */
export async function until(check) {
  for (let i = 0; i < 200; i += 1) {
    if (check()) return;
    await new Promise((resolve) => realTimeout(resolve, 5));
  }
  throw new Error(`Never happened: ${check}`);
}

// state/store.js reads the page as soon as it is imported, so there is always one.
openTab();
