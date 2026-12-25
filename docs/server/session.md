---
title: Session
layout: doc
slug: session
reviewed: 2026-12-24
---

# Session

> - The server keeps the record, the browser keeps an id it cannot read
> - Two deadlines and one early end, all decided on the server
> - The front end knows who is signed in and never holds the proof

## Key Insight

A session is the server's memory of who you are between requests, found again through an id that the browser sends each time. HTTP treats every request as the first one, so without that id you would log in on every click.

While it lasts, the id is worth as much as a password. That leaves three questions: who can read it, when it stops working, and who can end it early. The good answers are all on the server. An agent that sees only the front-end repository answers with `localStorage`, because that is the only place it can reach.

## Detailed Description

Anything that must outlive a request has to be kept somewhere. Three things usually do, and they belong in different places:

- **Who you are.** On the server, found through a cookie. This is the session.
- **Work in progress.** A draft or a wizard step goes in `sessionStorage`, which belongs to one tab and ends with it.
- **Preferences.** Theme and language go in `localStorage`. Nobody can impersonate you with them.

This page is about the first. How you prove who you are is [Authentication](authentication.html). The session starts once that has succeeded.

### Where it sits

The templates have no server, so none of them has a session. In five of the eight, `src/utils/api` stands in for a backend and keeps the todos in `localStorage`, in one list for everybody who uses that browser. When a real backend replaces it, the session touches few places:

- **The server** owns the record and the cookie.
- **`src/utils/api.js`** is the only front-end file that knows what a 401 means.
- **`src/state/session/`** is a new domain beside `todo` and `config`. It holds a status, and the user's id and name.
- **[Containers](container.html)** read that domain. Components under `src/ui` get a name to draw.

Nothing on the front-end side holds the id. The browser adds the cookie to every same-origin `fetch` without any code of yours.

### Who holds the truth

| | The browser holds | End it now? | Choose it when |
| --- | --- | --- | --- |
| **Server record** | A random id in a cookie | Yes, delete the record | Your own API is on the same site |
| **Sealed cookie** | The user's data, signed or encrypted | No, it runs until it expires | You have no store, and a short life is fine |
| **Token pair** | An access token in memory, a refresh token in a cookie | At the next refresh | The API is on another site |

Start with the first row. RFC 10017, the current advice on OAuth in browser apps, says that simple applications are too often "made needlessly complex by using OAuth to replace the concept of session management".

If a provider does issue tokens to you, a small backend can keep them and give the browser a cookie instead. That is the backend for frontend, one of the jobs of a [proxy](proxy.html).

### What the cookie line decides

```http
Set-Cookie: __Host-sid=Zk3v...; Max-Age=43200; Path=/; Secure; HttpOnly; SameSite=Lax
```

- **`HttpOnly`** hides the value from JavaScript. An injected script can still send requests while the page is open, but it cannot take the id away.
- **`Secure`** keeps it off plain HTTP. Chrome and Firefox make an exception for `localhost`, so do not remove it for development. Safari makes none and needs local HTTPS.
- **`SameSite=Lax`** keeps it out of requests from other sites, except when somebody follows a link to yours.
- **`__Host-`** makes the browser insist on `Secure`, `Path=/` and no `Domain`. Another subdomain can neither receive this cookie nor plant one.
- **`Max-Age`** tells the browser when to forget. It is not a timeout, because anyone can send an old value.

`SameSite` is about the site, not the origin. In a test for this page, Chromium 159 withheld a `Lax` cookie when a form was posted from another domain, and sent it when the form was on `shop.` and the target on `app.` of the same domain. So a neighbouring subdomain can still forge requests (CSRF, cross-site request forgery). The `Sec-Fetch-Site` request header tells the server which of these it is looking at, so check it on every change.

### Two deadlines and an early end

- **Idle.** The session ends after a time without requests. This covers the laptop left open.
- **Absolute.** It ends some hours after login, however busy it was. This limits a stolen id.
- **Early.** Logout deletes the record at once. A changed password or a lost phone deletes every record of that user.

NIST's 2025 guideline recommends at most 30 days for a basic sign-in, and at most 24 hours with one idle hour where two factors are required. Choose your pair and write it down, or an agent will invent one.

The id also has to change at login. Otherwise anyone who knew the visitor's old id shares the signed-in session. This attack is called session fixation.

An identity provider keeps a session of its own. Logging out of your app does not log anybody out of Google, so the next "Continue with Google" may let them straight back in.

### What an agent gets wrong here

Ask for "keep the user signed in after a reload" in a front-end repository. The fix is a response header, written in a repository the agent does not have. What it can see is a variable that loses its value and a storage API that does not. So the token goes into `localStorage`, and the demo works.

Development adds a second push. With the app on port 3000 and the API on 4000, the browser sees two origins. The cookie now needs `credentials: "include"` and CORS headers, and until both are right the login looks broken. A token just works. One `server.proxy` entry in `vite.config.js` puts both behind one origin and removes the reason to switch.

## Code Examples

### Basic Example: a session the server owns

Use your framework's session library in production. Read this version to know what to look for in it.

```js
// server/session.js, on web-standard Request and Response
import { randomBytes } from "node:crypto";
import { store } from "./store.js"; // Redis or a table: get, set, touch, delete

const MINUTE = 60_000;
const IDLE = 30 * MINUTE;
const ABSOLUTE = 12 * 60 * MINUTE;

const cookie = (value, maxAge) =>
  `__Host-sid=${value}; Max-Age=${maxAge}; Path=/; Secure; HttpOnly; SameSite=Lax`;

const readId = (request) =>
  request.headers.get("cookie")?.match(/(?:^|; )__Host-sid=([\w-]+)/)?.[1];

export async function startSession(user) {
  const id = randomBytes(32).toString("base64url"); // new at every login
  const now = Date.now();
  await store.set(id, { userId: user.id, startedAt: now, lastSeen: now });
  return cookie(id, ABSOLUTE / 1000);
}

export async function readSession(request) {
  const id = readId(request);
  const session = id && (await store.get(id));
  if (!session) return null;

  const now = Date.now();
  if (now - session.lastSeen > IDLE || now - session.startedAt > ABSOLUTE) {
    await store.delete(id);
    return null;
  }
  await store.touch(id, now); // updates lastSeen, never creates a record
  return session;
}

export async function endSession(request) {
  await store.delete(readId(request)); // this is the logout, and no record is fine too
  return cookie("", 0); // this is tidying up
}

export const isForged = (request) =>
  !["GET", "HEAD"].includes(request.method) &&
  request.headers.get("sec-fetch-site") !== "same-origin";
```

Three details are easy to lose when this is rewritten:

- **`touch` must not create.** A request that is still running during a logout would otherwise write the session back.
- **One function builds the cookie.** The browser only clears a cookie when the attributes fit, so login and logout must not differ.
- **`isForged` runs before every route.** It also refuses a request with no `Sec-Fetch-Site` header. Major browsers have sent it since March 2023.

### Practical Example: the front end's half

The session is one resource: `POST /session` signs in, `GET` asks who this is, `DELETE` signs out. The answer to `GET` is a user or `null`, so "nobody" is not an error.

```js
// src/state/session/session.initial.js, a new domain beside todo/ and config/
const initialSessionState = {
  status: "unknown", // then "signedIn" or "signedOut"
  user: null, // { id, name }
  error: "",
};
```

```js
// src/state/session/session.operations.js, in the style of todo.operations.js
export function* readSession() {
  try {
    const response = yield call(fetchApi, "/session");
    const user = yield response.json();
    yield put(readSessionSuccess(user)); // a user: signedIn, null: signedOut
  } catch (error) {
    yield put(readSessionError(error.toString())); // status stays "unknown"
  }
}
```

```js
// src/utils/api.js, once a server replaces the mock
export default async function fetchApi(path, { method = "GET", body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (response.status === 401 && path !== "/session") {
    window.location.assign("/login"); // a full load also empties the store
  }
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
  return response;
}
```

Look for what is missing: no token, no `Authorization` header, no expiry timer. A failed request is not a sign-out either: somebody without signal is still signed in, so show the error and offer a retry.

### Advanced Example: one refresh at a time, in every tab

This is for the third row of the table only. The refresh token is in a cookie, and the server replaces it on every use. An old one that comes back looks like theft, and the usual reaction is to end the session. Two of your own tabs can cause that.

```js
let accessToken = null; // memory only, gone after a reload
let refreshing = null;

async function refresh() {
  const response = await fetch("/api/refresh", { method: "POST" });
  if (!response.ok) throw new Error("The session has ended");
  ({ accessToken } = await response.json());
  return accessToken;
}

export function renewToken() {
  refreshing ??= navigator.locks // one per browser
    .request("refresh-token", refresh)
    .finally(() => { refreshing = null; }); // one per tab
  return refreshing;
}
```

The shared promise is the usual fix, and it covers one tab. In a test for this page, two tabs renewed at the same moment. Without the lock, the server saw the old token twice and ended the session. With it, both tabs got a token.

## Context Engineering

The flags, the deadlines and the record are invisible from a front-end repository. Bring those facts in, and keep every real session out.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The `Set-Cookie` line of the login response, value removed | Proves that the browser already keeps the id |
| `src/utils/api.js` | The one place that handles a 401 |
| `vite.config.js` | Shows whether app and API share an origin in development |
| `src/state/todo/` | The pattern for `src/state/session/` |
| [`server-session`](/skills/server-session/SKILL.md) skill | Flags, deadlines and the order of a logout |

**Leave out** anything that is itself a session: a live cookie or token, the signing secret in `.env`, a saved Playwright login. The common leak is "Copy as cURL" in Chrome DevTools, which includes the cookie. Whoever reads that transcript can act as you until the session ends. Paste the method, the path, the status and the header names instead. If the agent has to use a signed-in page, give it a test account.

### A rule worth writing down

```markdown
## Session
- The server owns the session. The browser holds one opaque id in a cookie:
  __Host-sid; Path=/; Secure; HttpOnly; SameSite=Lax.
- No token or session id in localStorage, sessionStorage, the store, a URL or a log.
- Only src/utils/api.js handles a 401. No component or container reads a cookie.
- state/session holds a status (unknown, signedIn, signedOut) and the user's id and name.
- Login creates a new id. Logout deletes the record, then clears the cookie.
- Deadlines are checked on the server: 30 minutes idle, 12 hours in total.
- POST, PUT, PATCH and DELETE are refused unless Sec-Fetch-Site is same-origin.
- Every response that depends on the session sends Cache-Control: no-store.
```

### How to check the result

- **Storage.** List every place that could keep or send an id:

  ```bash
  grep -rnE "(local|session)Storage|document\.cookie|Authorization" src \
    --include='*.js' --include='*.jsx' --exclude='*.test.*'
  ```

  In `chota-react-saga` this prints four lines, all in `src/utils/api.js` and all about the `todo` key. A login must not add a fifth.
- **Replay.** Copy the cookie, log out, and send the old value to `/api/todos` with `curl -i --cookie "__Host-sid=<value>"`. It should return data before logout. Only a 401 afterwards proves that logout happened on the server.
- **Deadlines.** Ask for two server tests: one moves `lastSeen` back 31 minutes, the other moves `startedAt` back 13 hours. Both expect a 401.
- **Forgery.** Send a `POST` with a valid cookie and `Sec-Fetch-Site: same-site`. It must be refused.

## Common Mistakes

### 1. Keeping the token so that it survives a reload
**Mistake:** Storing the proof of identity where every script on the page can read it.

```js
// ❌ BAD: one compromised dependency can send this anywhere
const { token } = await response.json();
localStorage.setItem("token", token);
```

```js
// ✅ GOOD: the login response sets the cookie, so there is nothing to keep
const response = await fetchApi("/session", { method: "POST", body: credentials });
const user = await response.json(); // { id, name }
```

**Why it matters:** A stolen token works from the attacker's own machine until it expires. `sessionStorage` is no safer, and encrypting the token does not help when the key is on the same page. The exception is a site with no server to set a cookie. This training site is static, so if you sign in here, your tokens are in `localStorage`. Access tokens are short-lived and checked on every page load, but the stored refresh token can fetch more.

### 2. Two values for three states
**Mistake:** Starting with "not signed in" before anybody has asked the server.

```jsx
// ❌ BAD: false means "nobody" and also "not asked yet"
const isAuthenticated = useSelector((state) => state.session.isAuthenticated);
if (!isAuthenticated) return <Navigate to="/login" replace />;
```

```jsx
// ✅ GOOD: nobody is sent away before the answer is in
const status = useSelector((state) => state.session.status);
if (status === "unknown") return <Skeleton />;
if (status === "signedOut") return <Navigate to="/login" replace />;
```

**Why it matters:** The first render always comes before the answer. The bad version sends signed-in users to the login page on every reload. The usual repair is a copy of the user in `localStorage`, which is stale as soon as the session ends. Draw a [skeleton](../ui/skeleton.html) meanwhile. With SSR the server has the cookie, so it can answer before the first paint.

### 3. A logout that only forgets
**Mistake:** Clearing what the browser knows and leaving the record alive.

```js
// ❌ BAD: the cookie and the record still work
const logout = () => {
  dispatch(signedOut());
  navigate("/login");
};
```

```js
// ✅ GOOD: the server first, then the other tabs, then this one
const tabs = new BroadcastChannel("session");
tabs.onmessage = () => window.location.assign("/login");

const logout = async () => {
  await fetchApi("/session", { method: "DELETE" }); // 204, even if the session had ended
  tabs.postMessage("ended");
  window.location.assign("/login");
};
```

**Why it matters:** If the request fails, the user is still signed in, and the screen should say so. The full page load matters too, because a client-side route change leaves the last user's todos in the store for the next one. On the server, clear the cookie with the attributes it was set with. In our test, Chromium 159 ignored a deletion of `__Host-sid` that lacked `Secure`, and the user stayed signed in.

### 4. A personal answer that a cache may keep
**Mistake:** Returning one user's data without saying that it belongs to one user.

```js
// ❌ BAD: to a CDN this looks like any other JSON
return Response.json(await todosOf(session.userId));
```

```js
// ✅ GOOD: nobody keeps a copy
return Response.json(await todosOf(session.userId), {
  headers: { "Cache-Control": "no-store" },
});
```

**Why it matters:** By default, a shared cache must not reuse the response to a request that carried an `Authorization` header. A cookie gives no such protection, and neither does `Set-Cookie` on the response. So a CDN rule that was harmless with tokens can hand one user's list to the next. The same goes for a page rendered with the user's name in it. See [SSR](ssr.html).

## Quick Quiz

{% include quiz.html id="session-1"
   question="Your app and your API share one domain. Support must be able to sign out a stolen laptop at once. What does the browser hold?"
   options="A|A signed token with the user's id and role, valid for 12 hours;;B|A random id in a cookie, with the record on the server;;C|An access token in memory and a refresh token in a cookie"
   correct="B"
   explanation="Delete the record and the next request is refused. A signed token stays valid until it expires, and an access token until the next refresh. With one domain and one API, you gain nothing in return." %}

{% include quiz.html id="session-2"
   question="Since the last change, each reload sends signed-in users to <code>/login</code>. The cookie is valid. What do you ask for?"
   options="A|A longer <code>Max-Age</code>, so that the cookie survives the reload;;B|A copy of the user in <code>localStorage</code>, read before the first render;;C|A third state for “not answered yet”;;D|<code>SameSite=None</code> on the cookie"
   correct="C"
   explanation="The guard runs before the server has said who this is, and it reads the starting value as an answer. A copy in localStorage hides the redirect, and it is wrong as soon as the session has ended on the server." %}

{% include quiz.html id="session-3"
   question="An agent in the front-end repository has to fix the login. What do you paste?"
   options="A|The method, path, status and <code>Set-Cookie</code> line, with the value removed;;B|&quot;Copy as cURL&quot; of a request that works in your browser;;C|The backend's <code>.env</code> file, so that it can sign its own test sessions"
   correct="A"
   explanation="The flags and the status are the facts it lacks. The cURL command contains your live cookie, and the .env file contains the secret behind everybody's." %}

{% include quiz.html id="session-4"
   question="The session cookie on <code>app.example.com</code> has <code>SameSite=Lax</code>. Which request can still change data as the user?"
   options="A|A form on <code>evil.com</code> that posts to your API;;B|A <code>fetch()</code> with <code>POST</code> from an advert on another site;;C|An image tag on <code>evil.com</code> that points to your API;;D|A form on <code>blog.example.com</code> that posts to your API"
   correct="D"
   explanation="Lax compares sites, and every subdomain of example.com is the same site. If somebody can add HTML to the blog, they can post to the app. A check for Sec-Fetch-Site: same-origin refuses it." %}

{% include quiz.html id="session-5"
   question="An agent reports that logout is done. Which evidence do you accept?"
   options="A|The app shows the login page, and Back does not return to the list;;B|The cookie is gone from the Application panel in DevTools;;C|The old cookie value, sent again with curl, gets a 401;;D|<code>document.cookie</code> is empty"
   correct="C"
   explanation="The other three describe this browser. A copy of the id somewhere else keeps working until the server deletes the record. document.cookie never showed an HttpOnly cookie in the first place." %}

## References

- [OAuth 2.0 for Browser-Based Applications](https://datatracker.ietf.org/doc/rfc10017/), RFC 10017, August 2026: cookie rules, token storage, and when you do not need OAuth
- [Session management](https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Session_management), MDN, updated February 2026: server records and signed tokens compared
- [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), OWASP
- [Digital Identity Guidelines: Session Management](https://pages.nist.gov/800-63-4/sp800-63b/session/), NIST SP 800-63B-4, 2025
- [Cross-site request forgery](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF), MDN, updated September 2026: `Sec-Fetch-Site` and the alternatives
- [Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API), MDN
- [Authentication](authentication.html): what happens before a session starts
- [Proxy](proxy.html): one origin for the app and its API
