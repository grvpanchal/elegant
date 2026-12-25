---
title: "Session: where tokens live, and what logout means"
layout: lesson
course: server-layer
slug: session
term: server/session
skill: server-session
practice: session-and-tokens
description: "Cookies, memory and web storage each have one job in a session: learn the split, the refresh race between tabs, and why logout is a server operation."
insight: "HTTP forgets you after every request; a session is the layered pretence that it does not. Secrets go in httpOnly cookies, short-lived access tokens stay in memory, only non-sensitive UI state goes in web storage, and anything you must be able to revoke needs server-side truth."
---

## Three things, three places

The [Session doc]({{ '/server/session.html' | relative_url }}) sorts what has to
outlive a request. **Who you are** is a record on the server, found through a
random id in an `httpOnly` cookie. This is the session. **Work in progress**,
such as a draft, goes in `sessionStorage` and ends with its tab.
**Preferences** go in `localStorage`, because nobody can impersonate you with a
theme. Only when the API is on another site do you need a token pair: an access
token in memory and a refresh token in a cookie.

An identity provider keeps a session of its own. Logging out of your app does
not log anybody out of Google, so the next "Continue with Google" may let them
straight back in.

The rule behind the split: an injected `<script>` can read everything in
`localStorage`, but it cannot read an `httpOnly` cookie.

## The plausible answer is the insecure one

An agent asked to keep a user signed in after a reload reaches for
`localStorage`, because it works. The practice quiz names the risk: any script
on your origin can read it, so one compromised dependency or one XSS and the
token leaves with the attacker. Moving to an `httpOnly` cookie does not finish
the job either — the browser now attaches the cookie automatically, which is
what makes CSRF possible. `SameSite=Lax` stops other sites but not your own
subdomains, so the server also checks `Sec-Fetch-Site: same-origin`, or a CSRF
token, on state-changing requests.

The skill's other rules are the ones a confident agent skips:

- **Regenerate the session id at login** and on privilege change. Reusing the
  pre-login id is session fixation.
- **Two clocks**: an idle timeout and an absolute cap, both enforced on the
  server. Never trust a client-reported "last activity".
- **Logout is a server operation.** `accessToken = null` is cosmetic; revoke the
  session or refresh-token family and clear the cookie.
- **A JWT is signed, not encrypted.** No secrets or personal data in its payload,
  and it cannot be revoked before it expires.

## The refresh race

This one is for token pairs only. Two tabs hit expiry at the same moment and both
refresh. With refresh-token rotation, the second presents a token the server has
already retired — the signal of theft — and the user is logged out. The fix is
one refresh at a time: a shared promise covers one tab, and a Web Lock covers
them all.

```js
let refreshing = null;
function refreshOnce(refresh) {
  refreshing ??= navigator.locks             // one per browser
    .request("refresh-token", refresh)
    .finally(() => { refreshing = null; });  // one per tab
  return refreshing;
}
```

## Review checklist for agent session code

1. No token or session secret is written to `localStorage` or `sessionStorage`.
2. Session cookies have a `__Host-` name and set `httpOnly`, `Secure`,
   `SameSite` and an explicit `Max-Age`.
3. The session id changes at login.
4. Logout calls the server, then tells every tab (`BroadcastChannel`). The old
   cookie value, sent again, gets a 401.
5. Concurrent 401s share a single refresh, across tabs too.
