---
title: "Proxy: one origin, and why CORS stops"
layout: lesson
course: server-layer
slug: proxy
term: server/proxy
skill: server-proxy
practice: proxy-and-cors
description: "What a dev proxy and a production reverse proxy actually do, why CORS is granted by the server and never by the request, and what to check in an agent's fix."
insight: "A proxy makes the browser talk to one origin: it forwards /api/* to the backend server-to-server, where CORS does not apply. The dev-server proxy is a local convenience that vanishes in the production build, so production needs a reverse proxy, or an API that explicitly grants your origin."
---

## Same origin, by construction

Browsers enforce the same-origin policy, where an origin is protocol, domain
and port together. An app on `localhost:3000` calling an API on
`localhost:5000` is cross-origin — only the port differs, and that is enough.
With a [proxy]({{ '/server/proxy.html' | relative_url }}),
`fetch('/api/users')` goes to `localhost:3000`, the dev server forwards it to
`:5000` and hands back the response. The browser never applies CORS, because
nothing cross-origin happened in the browser.

The doc separates the two kinds. A **forward** proxy hides the client — a
corporate proxy, a VPN. A **reverse** proxy hides the server — Nginx,
Cloudflare. Frontend dev proxies are the reverse kind, and in production a
reverse proxy also terminates SSL, balances load, caches and absorbs attacks.

## The fix that is not a fix

"Every frontend team hits this in week one and half of them ship the
workaround," the practice quiz begins. Shown a missing
`Access-Control-Allow-Origin` error, an agent will try the request side: add a
header to `fetch()`, switch to `XMLHttpRequest`, or set `mode: "no-cors"`, which
hides the error and the response with it. None of it can work. CORS is enforced by the browser and granted by the server, so the
fix is on the API, which must allow your origin, or a same-origin proxy.

Two details decide whether the real fix holds:

- A JSON body with an `Authorization` header makes the request non-simple, so
  the browser sends an `OPTIONS` **preflight** first. The server must answer it
  with the allowed origin, methods and headers.
- Cookies on a cross-origin call need `credentials: 'include'`,
  `Access-Control-Allow-Credentials: true` and an **explicit** origin, because
  the wildcard is rejected with credentials. If the API is on another site, the
  cookie also needs `SameSite=None; Secure`. A same-origin proxy turns those
  four coordinated settings into none.

## Mistakes that reach production

A dev proxy exists only inside the dev server, so production needs its own rule.
Forget it and nothing reports an error: the single-page-app fallback answers
`GET /api/todos` with `index.html` and status 200, and the app fails on
`Unexpected token '<'`. The doc names four mistakes:

- **Another origin in production**, so the first real preflight happens after
  the deploy.
- **Two halves that disagree about the prefix.** One slash after `proxy_pass`
  makes Nginx strip the `/api` that Vite keeps.
- **A secret with a public name.** `VITE_WEATHER_KEY` is copied into the bundle.
  The proxy can hold the key instead.
- **A proxy that goes where it is told**, to any URL the visitor sends.

The skill adds: proxy WebSocket connections too, and set timeouts for slow
endpoints.

## Review checklist for an agent's CORS fix

1. Frontend code calls relative URLs such as `/api/users`, never
   `http://localhost:5000`.
2. The change is on the API or a proxy, never a header added to the request.
3. Production has a rule with the same prefix as the dev proxy, and a deployed
   `/api` route returns JSON, not `text/html`. Or the API grants the deployed
   origin by name.
4. Credentialed cross-origin calls name an explicit origin, never `*`.
5. WebSocket proxying and timeouts are configured where the app needs them.
