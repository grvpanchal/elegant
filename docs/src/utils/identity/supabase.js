/**
 * Accounts and synced progress, backed by a Supabase project.
 *
 * Only the email provider is enabled there, so the ways in are:
 *   - sign up with email and password (a confirmation email first, so there is
 *     no session until the link is followed)
 *   - sign in with email and password
 *   - a magic link (POST /otp)
 *   - a password reset (POST /recover), whose link returns with a session that
 *     may set a new password (PUT /user)
 *
 * The publishable key is not a secret: it is designed to ship in client code.
 * It is safe only while row-level security is on, because the key alone is what
 * the database sees. See docs/account/index.md and supabase/README.md.
 *
 * The verified session is kept in localStorage, as supabase-js does by default,
 * because a static site has no server to set an httpOnly cookie. That trade is
 * why tokens are short-lived, verified again on every load, refreshed rather
 * than extended, and never written into a URL, a log or the store: whoever asks
 * for `onChange` gets a name, not a token.
 */
import { refusal, verifyToken } from "elegant/utils/identity/jwt.js";
import { forget, readJSON, writeJSON } from "elegant/utils/storage.js";

export const SESSION_KEY = "elegant.supabase.session.v1";
const RECOVERY_KEY = "elegant.supabase.recovery.v1"; // sessionStorage: a reset link was followed

const ENDED = "That sign-in has ended. Please sign in again.";
const TAKEN = "There is already an account for that email. Sign in, or reset the password.";
const NO_MATCH = "That email and password do not match an account.";

/** Supabase's error codes as something a person can act on. */
const FRIENDLY = {
  invalid_credentials: NO_MATCH,
  invalid_grant: NO_MATCH,
  email_not_confirmed: "Confirm your email first — the link is in your inbox. You can resend it below.",
  over_email_send_rate_limit: "Too many emails were sent just now. Wait a minute, then try again.",
  over_request_rate_limit: "Too many attempts. Wait a minute, then try again.",
  user_already_exists: TAKEN,
  email_exists: TAKEN,
  weak_password: "Choose a stronger password: at least 8 characters, not a common one.",
  same_password: "That is your current password. Choose a new one.",
  signup_disabled: "New sign-ups are closed on this project right now.",
  otp_expired: "That email link has expired or was already used. Request a new one.",
  otp_disabled: "Email links are not enabled on this project.",
  email_address_invalid: "That email address cannot receive mail from the project.",
  session_not_found: ENDED,
  refresh_token_not_found: ENDED,
  refresh_token_already_used: ENDED,
};

function failure({ body, status }) {
  const code = body.error_code || body.error || "";
  const said = body.msg || body.error_description || body.message;
  return refusal(FRIENDLY[code] || said || `The identity provider said no (${status}).`, code || String(status));
}

/**
 * PostgREST answers 404 + PGRST205 (or 42P01 from Postgres) until the migration
 * in supabase/migrations/ has been run. That is not an error a learner can fix.
 */
function syncReason({ status, body }) {
  if (status === 404 || ["PGRST205", "42P01"].includes(body.code)) return "missing";
  if (status === 401 || status === 403 || body.code === "42501") return "denied";
  return "error";
}

const seconds = () => Math.floor(Date.now() / 1000);

/**
 * `onChange(user | null, recovering)` is called when who is signed in changes,
 * not on every refresh. `recovering`: they came by a password-reset link and
 * have not set a new password yet.
 */
export function createSupabase({ url, anonKey, redirectTo }, onChange) {
  const base = url.replace(/\/+$/, "");
  const auth = `${base}/auth/v1`;
  const rest = `${base}/rest/v1`;
  // The project's Auth settings must allow this under Redirect URLs.
  const back = redirectTo || `${location.origin}/account/`;

  let session = null; // only ever a VERIFIED session
  let keys = null;
  let refreshing = null;
  let timer = null;

  const recovering = () => readJSON(RECOVERY_KEY, 0, "sessionStorage") === 1;

  const user = () => session && { id: session.id, name: session.name, email: session.email, provider: "supabase" };

  /**
   * The publishable key goes in `apikey` only: it is not a JWT and must never be
   * sent as a bearer. The verified access token is, on calls that act as the user.
   */
  async function call(method, address, { body, headers, asUser } = {}) {
    let response;
    try {
      response = await fetch(address, {
        method,
        headers: {
          apikey: anonKey,
          "content-type": "application/json",
          ...headers,
          ...(asUser && session ? { authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw refusal("Could not reach the identity provider. Check your connection.", "offline");
    }
    const answer = response.status === 204 ? {} : await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, body: answer ?? {} };
  }

  async function ask(method, address, options) {
    const response = await call(method, address, options);
    if (!response.ok) throw failure(response);
    return response.body;
  }

  const mail = (path, body) =>
    ask("POST", `${auth}/${path}?redirect_to=${encodeURIComponent(back)}`, { body });

  function getKeys() {
    keys ??= fetch(`${auth}/.well-known/jwks.json`, { headers: { apikey: anonKey } })
      .then((response) => {
        if (!response.ok) throw new Error(`jwks ${response.status}`);
        return response.json();
      })
      .catch(() => {
        keys = null;
        throw refusal("Could not reach the identity provider.", "offline");
      });
    return keys;
  }

  const verify = (token) =>
    verifyToken(token, { algorithm: "ES256", getKeys, issuer: auth, audience: "authenticated" });

  function become(next) {
    const before = session?.id;
    session = next;
    clearTimeout(timer);
    if (session) {
      writeJSON(SESSION_KEY, session);
      scheduleRefresh();
    } else {
      forget(SESSION_KEY);
    }
    // A reset link matters to someone already signed in, too.
    const isRecovering = Boolean(session) && recovering();
    if (before !== session?.id || isRecovering) onChange(user(), isRecovering);
  }

  async function adopt({ access_token, refresh_token }) {
    const claims = await verify(access_token);
    become({
      access_token,
      refresh_token: refresh_token || session?.refresh_token || null,
      expires_at: claims.exp,
      id: claims.sub,
      name: claims.email || claims.sub,
      email: claims.email || null,
    });
  }

  function scheduleRefresh() {
    if (!session?.refresh_token) return;
    const wait = (session.expires_at - 60) * 1000 - Date.now();
    timer = setTimeout(async () => {
      try {
        await refresh();
      } catch (error) {
        // Offline is not signed out: try again in a minute.
        if (error.code === "offline") timer = setTimeout(scheduleRefresh, 60_000);
      }
    }, Math.max(wait, 5000));
  }

  /** Swap the refresh token for a new access token, verified like any other. */
  function refresh(source = session) {
    if (!source?.refresh_token) return Promise.reject(refusal("Nothing to refresh.", "norefresh"));
    refreshing ??= ask("POST", `${auth}/token?grant_type=refresh_token`, {
      body: { refresh_token: source.refresh_token },
    })
      .then(adopt)
      .catch((error) => {
        // A refused refresh token means the sign-in is over. Offline means
        // nothing yet.
        if (error.code !== "offline") become(null);
        throw error;
      })
      .finally(() => {
        refreshing = null;
      });
    return refreshing;
  }

  /** Resolves once the access token is good for at least the next 30 seconds. */
  async function fresh() {
    if (!session) throw refusal("Not signed in.", "signedout");
    if (session.expires_at - 30 <= seconds()) await refresh();
  }

  /** Sync never rejects: a failure must leave the page working device-only. */
  async function sync(work) {
    if (!session) return { ok: false, reason: "signedout" };
    try {
      await fresh();
      const response = await work();
      return response.ok ? { ok: true, body: response.body } : { ok: false, reason: syncReason(response) };
    } catch (error) {
      return { ok: false, reason: error.code === "offline" ? "offline" : "auth" };
    }
  }

  return {
    /** Verify a stored session again. An expired one is refreshed, a bad one dropped. */
    async restore() {
      const saved = readJSON(SESSION_KEY);
      if (!saved?.access_token) return;
      try {
        const claims = await verify(saved.access_token);
        become({ ...saved, id: claims.sub, expires_at: claims.exp });
      } catch (error) {
        if (error.code === "expired" && saved.refresh_token) await refresh(saved).catch(() => {});
        // Unreachable means unverifiable: signed out for this page, but the
        // stored session is kept for the next one.
        else if (error.code !== "offline") become(null);
      }
    },

    /** Adopt what an email link brought (utils/identity/link.js). */
    async follow({ token, refreshToken, type, code, description }) {
      if (!token) return { ok: false, code, message: FRIENDLY[code] || description || "That email link did not work." };
      if (type === "recovery") writeJSON(RECOVERY_KEY, 1, "sessionStorage");
      try {
        await adopt({ access_token: token, refresh_token: refreshToken });
      } catch (error) {
        forget(RECOVERY_KEY, "sessionStorage");
        return { ok: false, code: error.code, message: error.message };
      }
      return { ok: true, type };
    },

    async signIn(email, password) {
      await adopt(await ask("POST", `${auth}/token?grant_type=password`, { body: { email, password } }));
    },

    /** Resolves to whether a confirmation email has to be followed first. */
    async signUp(email, password) {
      const answer = await mail("signup", { email, password });
      if (answer.access_token) await adopt(answer);
      return { pending: !answer.access_token };
    },

    /** Works for a new address too: following the link creates the account. */
    sendMagicLink: (email) => mail("otp", { email, create_user: true }),

    /** The answer is the same whether or not the address has an account. */
    sendPasswordReset: (email) => mail("recover", { email }),

    resendConfirmation: (email) => mail("resend", { type: "signup", email }),

    async updatePassword(password) {
      await fresh();
      await ask("PUT", `${auth}/user`, { body: { password }, asUser: true });
      forget(RECOVERY_KEY, "sessionStorage");
    },

    signOut() {
      const token = session?.access_token;
      forget(RECOVERY_KEY, "sessionStorage");
      become(null);
      // scope=local ends this browser's session only: signing out here must not
      // sign the same person out of their other devices.
      if (token) {
        fetch(`${auth}/logout?scope=local`, {
          method: "POST",
          headers: { apikey: anonKey, authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
    },

    /** { ok: true, rows: { slug: updated_at } } or { ok: false, reason }. */
    async pull() {
      const result = await sync(() => call("GET", `${rest}/progress?select=slug,done,updated_at`, { asUser: true }));
      if (!result.ok) return result;
      const rows = (Array.isArray(result.body) ? result.body : []).filter((row) => row?.slug && row.done);
      return { ok: true, rows: Object.fromEntries(rows.map((row) => [row.slug, row.updated_at || true])) };
    },

    /** Rows are [{ slug, done, at }]. */
    push(rows) {
      return sync(() =>
        call("POST", `${rest}/progress?on_conflict=user_id,slug`, {
          asUser: true,
          headers: { prefer: "resolution=merge-duplicates,return=minimal" },
          body: rows.map(({ slug, done, at }) => ({
            user_id: session.id,
            slug,
            done,
            updated_at: Number.isNaN(Date.parse(at)) ? new Date().toISOString() : at,
          })),
        }),
      );
    },
  };
}
