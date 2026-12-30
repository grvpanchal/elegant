---
title: Authentication
layout: doc
slug: authentication
reviewed: 2026-12-24
---

# Authentication

> - Authentication proves who is asking, authorisation decides what they may do
> - Hiding a button is a courtesy. The endpoint behind it makes the decision
> - Let a library or a provider do the proving, and read the permission rules yourself

## Key Insight

Authentication proves who is making a request; authorisation decides what that person may do, and both answers belong to the server. The browser collects the proof and shows the result. Everything it holds, including a hidden button, a route guard and a decoded token, can be changed by the person using it.

That split matters when an agent writes the code. A sign-in form and a guarded page look finished in a demo, while the endpoint behind them still does whatever any caller asks. You only see the gap when you ask as a different user.

## Detailed Description

### Two questions, in order

Every protected request answers two questions. Who is asking? May they do this, to this record? The status code tells the interface which of them failed:

| Status | What it means | What the interface does |
| --- | --- | --- |
| `401` | We do not know who you are | Renew the [session](session.html) once, then offer sign-in |
| `403` | We know you, and the answer is no | Explain. Do not send them to sign in |
| `404` | Not found, or not yours to know about | Show "not found" |

The last row is deliberate. [HTTP lets a server answer `404`](https://www.rfc-editor.org/rfc/rfc9110.html#name-403-forbidden) when it wants to hide that a forbidden record exists. Use it for private records, where a `403` would confirm the guess.

The second question has a trap of its own. A role such as `admin` holds for the whole application, but ownership holds for one record. A check that never looks at the record cannot tell your invoice from mine.

### Where each answer is enforced

- **Database and endpoint.** This is the decision. Check as close to the data as you can, because every route to the data then passes the check.
- **`proxy.js` in Next.js, or any layer in front.** A quick redirect for people who are plainly signed out. It cannot see the record, and a path left out of its matcher is not covered at all.
- **[Router](router.html) guard.** Spares a signed-out user a page of errors.
- **[Container](container.html).** Reads the server's answer and passes a plain prop down. Components under `src/ui` never learn what a role is.

Only the first one is security. The other three make the application pleasant, and each may be wrong without anybody losing data.

So send the interface the answer, not the rule. An endpoint that returns `can: { delete: false }` next to the project leaves no `user.role === "admin"` to copy from component to component.

### Choosing the proof

| Proof | Fits when | What you take on |
| --- | --- | --- |
| Provider (OpenID Connect) | Users have a work or social account | Redirect, callback, linking accounts |
| Passkey | You want no password to steal or phish | Recovery after a lost device |
| Email link | People sign in rarely | Their mailbox becomes the key |
| Password | Nothing above fits | Hashing, reset, rate limits, blocklists |

A passkey is a key pair. The private key stays with the user's device or password manager, and the browser offers it only to the site it was made for. That is why a lookalike domain gets nothing.

If you do keep passwords, check which rules your sign-up form enforces. "Eight characters, one capital, one number, one symbol" is what a generated sign-up form tends to ask for. NIST's current guideline says the opposite: no composition rules, at least 15 characters when the password is the only factor, and a check against known weak or leaked passwords.

### You may not need a token in the browser

Access tokens were made for calling somebody else's API. When your frontend and your backend share a domain, the backend can run the sign-in and then set a session cookie. The IETF's guidance for browser applications, published in August 2026, says OAuth between such a pair is often not needed.

When you do call other APIs, the same guidance puts the backend-for-frontend first: the server keeps the tokens and forwards the calls. Cookie flags, expiry and renewal belong to [Session](session.html).

### What an agent gets wrong here

Ask for "admins can delete projects" and you get a prop, a condition around the button and perhaps a guarded route. All of it is visible, so all of it gets written. The missing check is on a server that the agent was not shown, and nothing on the screen says it is missing.

In the Elegant templates the gap is wider, because there is no back end. `src/utils/api.js`, where a template has one, imitates it with `localStorage` inside the browser. An agent told to "add login" has nowhere else to compare a password, so it does it there. The demo works, the test passes, and nothing is protected.

### Lines a person must read

An agent can draft most of this. Do not merge these parts on a green test run:

- **Permission rules** and database policies. Only you know who should be allowed.
- **Verification settings:** algorithm, issuer, audience, origin, challenge.
- **Every redirect target**, both the registered callback and `returnTo`.
- **Account recovery and linking.** The weakest way in sets the strength of the account.

And some code should not be written at all, by anyone on your team: password hashing, token signing, and the OAuth exchange. Libraries have done them, and been attacked, for years.

## Code Examples

### Basic Example: Two questions, one endpoint

A Next.js 16 route handler. The shape is the same in any framework: `401`, find the record, ask about that record, act.

```js
// app/api/projects/[id]/route.js
import { currentUser } from "@/server/session";
import { can } from "@/server/permissions";
import { projects } from "@/server/db";

export async function DELETE(request, { params }) {
  const user = await currentUser(); // who is asking? (from the session cookie)
  if (!user) return new Response(null, { status: 401 });

  const { id } = await params;
  const project = await projects.find(id);
  if (!project || !can(user, "read", project)) { // do not say that it exists
    return new Response(null, { status: 404 });
  }
  if (!can(user, "delete", project)) return new Response(null, { status: 403 }); // may they?

  await projects.remove(id);
  return new Response(null, { status: 204 });
}
```

```js
// server/permissions.js: the only file that knows the rules
const isAdmin = (user) => user.role === "admin";
const rules = {
  read: (user, project) => project.memberIds.includes(user.id) || isAdmin(user),
  delete: (user, project) => project.ownerId === user.id || isAdmin(user),
};

export function can(user, action, project) {
  // an action nobody wrote a rule for is refused
  return Object.hasOwn(rules, action) && rules[action](user, project);
}
```

`user` comes from the session and `project` from the database. Neither comes from the request body, where the caller could write anything.

If the browser talks to the database directly, the rule moves into the database. These lines are from the migration behind this site's own progress table, in its repository:

```sql
-- supabase/migrations/0001_progress.sql
alter table public.progress enable row level security;

create policy "progress: owner can read" on public.progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "progress: owner can insert" on public.progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
```

The key that this site ships to every browser is public, so policies like these are all that separates one learner's rows from another's.

### Practical Example: Sign-in with a provider

OpenID Connect sends the user away and gets them back with a one-time code. PKCE ties that code to the visit that asked for it, so a stolen code is useless on its own. This runs on the server, with `openid-client` 6:

```js
// server/sign-in.js
import * as client from "openid-client";
import { users } from "./db";

const config = await client.discovery(
  new URL(process.env.OIDC_ISSUER),
  process.env.OIDC_CLIENT_ID,
  process.env.OIDC_CLIENT_SECRET,
);

export async function startSignIn(session) {
  // new values for every attempt, kept on the server
  session.codeVerifier = client.randomPKCECodeVerifier();
  session.nonce = client.randomNonce();

  return client.buildAuthorizationUrl(config, {
    redirect_uri: "https://app.example.com/callback",
    scope: "openid email",
    code_challenge: await client.calculatePKCECodeChallenge(session.codeVerifier),
    code_challenge_method: "S256",
    nonce: session.nonce,
  });
}

export async function finishSignIn(callbackUrl, session) {
  const tokens = await client.authorizationCodeGrant(config, callbackUrl, {
    pkceCodeVerifier: session.codeVerifier,
    expectedNonce: session.nonce,
  });
  const { iss, sub } = tokens.claims();
  return users.findOrCreate({ iss, sub });
}
```

Two lines deserve your attention in review. The account is keyed on `iss` and `sub`, because the specification promises that only this pair is unique and stable. An email address can change hands. And the secret is read on the server. Vite copies any variable whose name starts with `VITE_` into the bundle when the frontend reads it, so a secret must never get that prefix.

Once the user is known, issue a new session id. One that was planted before sign-in is then worthless.

### Advanced Example: Sign-in with a passkey

The browser asks the device to sign a challenge. It cannot judge the result, so it passes it on.

```js
// passkey.js, in the browser
export async function signInWithPasskey() {
  const options = await fetch("/passkey/options", { method: "POST" });
  const credential = await navigator.credentials.get({
    publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(await options.json()),
  });
  const result = await fetch("/passkey/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credential),
  });
  return result.ok;
}
```

```js
// server/passkey.js, with @simplewebauthn/server 14
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { passkeys } from "./db";

export async function userFromPasskey(response, session) {
  const expectedChallenge = session.challenge;
  delete session.challenge; // one challenge, one attempt

  const passkey = await passkeys.find(response.id);
  if (!passkey || !expectedChallenge) return null;

  // throws on a wrong origin or challenge, and a bad signature gives verified: false
  const { verified, authenticationInfo } = await verifyAuthenticationResponse({
    response,
    expectedChallenge,
    expectedOrigin: "https://app.example.com",
    expectedRPID: "app.example.com",
    credential: passkey,
  });
  if (!verified) return null;

  await passkeys.update(passkey.id, { counter: authenticationInfo.newCounter });
  return passkey.userId;
}
```

Look at where the three `expected` values come from. If generated code takes any of them from the request, the check compares the caller's claim with itself.

## Context Engineering

Most tasks need the agent to see a pattern. This one needs it to see an absence: which side the server is on, and what happens when nobody checks. A repository shows neither, so you have to say it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/utils/api.js` | Every request leaves here. Say that it is a mock, so no check inside it counts |
| `server/permissions.js`, or a table of who may do what | A product decision that no code can reveal |
| The provider's `/.well-known/openid-configuration` | The real issuer, endpoints and PKCE support, with nothing to guess |
| The auth library and version in `package.json` | `openid-client` 6 was a complete rewrite, so examples for 5 do not run |
| [`server-authentication`](/skills/server-authentication/SKILL.md) skill | The order of the checks, and the list of code not to write |

**Leave out** anything that still works as a key: `.env`, a client secret, a real token, or a request saved with "Copy as cURL", which carries your cookies, so whoever reads it is signed in as you. Describe the shape of the token instead, or replace the values first.

### A rule worth writing down

```markdown
## Authentication and permissions
- Every handler, loader and server action calls currentUser() first, or has a `// public:` comment that says why not.
- Then it calls can(user, action, record). Never take a user id or a role from the request.
- Rules live in server/permissions.js. Components read record.can, never user.role.
- Signed out: 401. Refused: 403, or 404 when the record itself is private.
- Verify tokens with the library: signature, algorithm, issuer, audience, expiry.
- Do not write password hashing, token signing or an OAuth exchange.
- No secret in a variable that starts with VITE_ or NEXT_PUBLIC_.
- Name every change to a rule, a policy or a redirect in the pull request.
```

### How to check the result

- **What is new.** Run this before and after the change. In `chota-react-saga` it prints nothing today, because the template has no sign-in. Every line it prints afterwards is one to read, and a `.role` under `src/ui` is a rule in the wrong place.

  ```bash
  grep -rniE "password|jwt|bearer|atob\(|isadmin|\.role\b|client_secret" src
  ```

- **Three callers.** Call each protected endpoint with no session, as another user, and as the owner. The handler in the basic example answers `401`, `404` and `204`, in that order. Ask for this as a test per endpoint, and look for the middle one. A suite written from the screen has no second user.
- **A forged token.** Change one character in the middle of a token and send it. Anything but `401` means that the server decodes and does not verify.
- **The redirect.** In the DevTools Network panel, the request to the provider has `response_type=code` and `code_challenge_method=S256`. The URL that comes back has a `code` and never an `access_token`.

## Common Mistakes

### 1. A rule in the component, a session check on the server
**Mistake:** The button knows who may delete. The endpoint only knows that somebody is signed in.

```jsx
// ❌ BAD: any signed-in user can send this request without the button
{user.role === "admin" && <Button onClick={() => removeProject(id)}>Delete</Button>}

export async function DELETE(request, { params }) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  await projects.remove((await params).id);
  return new Response(null, { status: 204 });
}
```

```jsx
// ✅ GOOD: the GET handler sends the answer for this record
return Response.json({ ...project, can: { delete: can(user, "delete", project) } });

// The component shows that answer, and DELETE asks can() again
{project.can.delete && <Button onClick={() => removeProject(project.id)}>Delete</Button>}
```

**Why it matters:** Broken access control is number one in the OWASP Top 10 for 2025, and this is its everyday form. The bad version passes every click-through, because the person clicking is an admin.

### 2. One check at the front door
**Mistake:** Relying on `proxy.js` (`middleware.js` before Next.js 16) for the whole admin area.

```js
// ❌ BAD: the page is covered, the action is a separate way in
// proxy.js
export function proxy(request) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}
export const config = { matcher: "/admin/:path*" };

// app/actions.js ("use server")
export async function removeUser(id) {
  await users.remove(id);
}
```

```js
// ✅ GOOD: the action checks its own caller, with a removeUser rule in permissions.js
export async function removeUser(id) {
  const user = await currentUser();
  const target = await users.find(id);
  if (!user || !target || !can(user, "removeUser", target)) throw new Error("Not allowed");
  await users.remove(id);
}
```

**Why it matters:** An exported server action answers a direct `POST`. Import it on a page outside `/admin` and the matcher no longer covers it. The check above is also satisfied by any cookie called `session`. And in March 2025 Vercel patched a flaw that let one request header skip this layer on self-hosted Next.js applications.

### 3. Decoding a token and calling it verified
**Mistake:** Reading the claims, checking the date, and trusting the rest.

```js
// ❌ BAD: anyone can type this payload
const claims = JSON.parse(atob(token.split(".")[1]));
if (claims.exp * 1000 > Date.now()) {
  request.user = { id: claims.sub, role: claims.role };
}
```

```js
// ✅ GOOD: signature first, then who issued it and for whom (jose 6)
import { createRemoteJWKSet, jwtVerify } from "jose";

const keys = createRemoteJWKSet(new URL(process.env.OIDC_JWKS_URI));

const { payload } = await jwtVerify(token, keys, {
  issuer: process.env.OIDC_ISSUER,
  audience: "https://api.example.com",
  algorithms: ["RS256"],
  requiredClaims: ["sub", "exp"],
});
```

**Why it matters:** The payload of a JWT is base64, not encryption and not proof. Hand the first version a token with the role `admin` and the word `anything` as its signature, and it lets you in. Decoding is fine for showing a name. It must never decide anything.

### 4. Following `returnTo` wherever it points
**Mistake:** Sending the user "back" to an address taken from the URL.

```js
// ❌ BAD: /login?returnTo=https://evil.example starts on your domain
window.location.assign(params.get("returnTo") || "/");
```

```js
// ✅ GOOD: same origin, or home
export function safeReturnTo(value, origin = window.location.origin) {
  const home = new URL("/", origin);
  if (!value || !URL.canParse(value, origin)) return home.href;
  const target = new URL(value, origin);
  return target.origin === home.origin ? target.href : home.href;
}
```

**Why it matters:** The link looks like yours, the sign-in is real, and the next page asks for the password "again". Testing for a leading `/` is not enough: the browser reads `//evil.example` and `/\evil.example` as other sites. Parse the address and compare origins.

## Quick Quiz

{% include quiz.html id="authentication-1"
   question="A generated change hides &quot;Delete project&quot; from everyone but the owner. What do you check first?"
   options="A|That the button is also gone from the keyboard tab order;;B|That the route guard redirects people who are signed out;;C|What the endpoint answers when another signed-in user calls it;;D|That the user's role is read from the store and not passed down through props"
   correct="C"
   explanation="The button is a courtesy. The endpoint decides, and it has to look at this user and this project. A, B and D all concern what is shown." %}

{% include quiz.html id="authentication-2"
   question="Your page decodes a JWT and finds <code>role: admin</code> and an expiry next week. What do you know?"
   options="A|That the user is an admin until next week;;B|Only what the token says about itself;;C|That the provider issued it, since the claims are readable"
   correct="B"
   explanation="Anyone can write a payload. Only a verified signature, from the right issuer and for your audience, turns a claim into a fact." %}

{% include quiz.html id="authentication-3"
   question="You ask an agent to add sign-in to <code>chota-react-saga</code>. Which sentence changes the result most?"
   options="A|<code>src/utils/api.js</code> is a mock in the browser, so the check needs a real server;;B|Follow the folder structure and naming of the todo feature, including its sagas and tests;;C|Use JWTs with a short-lived access token and a refresh token that rotates;;D|Make sure that the login page is accessible and works in dark mode"
   correct="A"
   explanation="Without that fact, the shortest working answer compares a password inside the mock. B gives you tidy files around a check that protects nothing." %}

{% include quiz.html id="authentication-4"
   question="Someone signs in with a second provider that reports an email you already have on file. What identifies the account?"
   options="A|The email address, since it is unique in your table;;B|The email, if the provider marks it as verified;;C|The access token;;D|The issuer together with the subject"
   correct="D"
   explanation="OpenID Connect promises that only <code>iss</code> and <code>sub</code> together are unique and stable. Link a second provider only after the person has signed in to the first account." %}

{% include quiz.html id="authentication-5"
   question="An agent needs an example request to debug a <code>401</code>. What do you give it?"
   options="A|&quot;Copy as cURL&quot; from DevTools, so that nothing is missing;;B|The method, path and header names, with the cookie and token values replaced;;C|Your <code>.env</code> file, so that it can sign in for itself"
   correct="B"
   explanation="A copied request carries your live session. The shape of the request is what helps with the diagnosis. The secret inside it does not." %}

## References

- [RFC 10017: OAuth 2.0 for Browser-Based Applications](https://www.rfc-editor.org/rfc/rfc10017.html), IETF, August 2026: which architecture to choose, in order of security
- [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html), IETF, January 2025: why PKCE, and which grants to stop using
- [A01:2025 Broken Access Control](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/), OWASP Top 10
- [SP 800-63B-4: Authentication](https://pages.nist.gov/800-63-4/sp800-63b.html), NIST, August 2025: the password rules quoted above
- [Passkeys](https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Passkeys), MDN, updated September 2026
- [Postmortem on Next.js Middleware bypass](https://vercel.com/blog/postmortem-on-next-js-middleware-bypass), Vercel, March 2025
- [Data Security](https://nextjs.org/docs/app/guides/data-security), Next.js documentation: checks inside server actions
- [Session](session.html): what happens after sign-in, from cookie flags to signing out
