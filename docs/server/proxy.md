---
title: Proxy
layout: doc
slug: proxy
reviewed: 2026-12-24
---

# Proxy

> - One origin for the browser, any number of services behind it
> - Configured twice: in the dev server and on the production host
> - The closest point to the browser where a key can stay secret

## Key Insight

A proxy is a server on your own origin that takes a request from the browser and forwards it to the service that can answer it. The browser talks to one address only. So CORS never comes up, cookies stay first-party, and the API's location and keys stay out of the bundle.

You need it twice. One proxy runs inside the dev server and is gone after the build, because a build is a folder of files. The other is a rule on the production host. They live in different files, often in different repositories, and nothing compares them. The bugs to expect here are differences between the two, so treat both as one contract.

## Detailed Description

The proxy on this page stands in front of servers, so it is a reverse proxy. A forward proxy stands in front of clients, like the one in an office network.

### What the browser sees

An origin is scheme, host and port. A page on `localhost:3000` that calls `localhost:8080` is cross-origin, so the browser looks for CORS headers from the API before it hands over the answer. Two details matter when you read such an error:

- **The request may have run.** A plain `GET` reaches the API, and the browser only withholds the response from your code. With a JSON body or an `Authorization` header the browser asks first, in an `OPTIONS` preflight, and stops when the answer is no.
- **Only the API can grant access.** Nothing you add to the request changes that.

With a proxy the page calls `/api/todos` on its own origin. The second leg runs between two servers, and CORS is a rule that only browsers apply.

### Proxy or CORS headers

| Situation | Choice |
| --- | --- |
| Your app and your API, with a session cookie | Proxy |
| Your API, called from many sites | CORS headers on the API |
| Another company's API that needs your key | Proxy that adds the key |
| A static host that cannot forward | CORS headers, or another host |

The Angular template shows the direct way. Its service calls `jsonplaceholder.typicode.com` from the browser, and that API sends the headers that allow it.

The extra hop has a price. Every request travels one more leg, and the service behind it may see all your users as one IP address. If it limits requests per address, they share one limit.

### Where it sits

A proxy has no folder under `src/`. The development half is `server.proxy` in `vite.config.js`. The production half is a rule on the host: a `location` block in Nginx, `rewrites` in `next.config.js` or `vercel.json`, a line in `_redirects` on Netlify. The app itself knows only a relative prefix such as `/api`, and only in its [API layer](api.html). Code that renders [on the server](ssr.html) needs no hop. It calls the service directly, and a relative URL would fail there.

The production host often does more: it ends HTTPS, spreads requests over several servers, caches, and limits rates. An API gateway is the same idea as a product, with keys and quotas per client.

No Elegant template ships a proxy, because none ships a back end. In the saga, Zustand, Pinia and web component templates, `fetchApi` answers from `localStorage`. So the proxy is new on the day a real service arrives, and there is no sibling in the repository to copy.

### Two configurations, one contract

Two rules that look the same do not behave the same, because the defaults differ:

| Decision | Vite | Nginx |
| --- | --- | --- |
| Path prefix | Kept, unless you add `rewrite` | Kept, unless `proxy_pass` ends in a path, even `/` |
| `Host` sent on | The browser's, or the target's with `changeOrigin` | The upstream's name |
| Slow answer | Waits | 504 after 60 seconds of silence |
| WebSocket | `ws: true` | `Upgrade` and `Connection` headers, plus `proxy_http_version 1.1` before 1.29.7 |

The table describes Vite's object form. The short form, `"/api/": "http://localhost:8080"`, switches `changeOrigin` on.

Decide each row once and write it down for both sides. For the prefix, the simplest contract is to keep it. Then the path in DevTools, in the proxy's log and in the API's routes is the same string.

`vite preview` does not test the production half. Its `preview.proxy` setting takes its default from `server.proxy`, so a build can work on your machine through a rule that the host does not have.

### The hop can hold a key

Everything in the bundle is public. Vite copies a variable with the `VITE_` prefix into the JavaScript wherever your code reads it, so `VITE_WEATHER_KEY` becomes a string anybody can search for. A proxy can read the key on the server and add the header there.

That hides the key, not the access. Whoever can call `/api/weather` can spend your quota. So the hop also checks the [session](session.html), accepts only the input it expects, and calls fixed addresses. A plain forwarding rule passes the visitor's cookies on as well. That is right for your own API and a leak for another company's.

When the hop holds a user's access token in place of a shared key, the pattern is called Backend for Frontend: the browser keeps a cookie and never sees the token.

### What an agent gets wrong here

Paste a CORS error and ask for a fix, and the edit lands in `src/`, because nothing in `src/` says that a hop exists. You get one of these:

- `Access-Control-Allow-Origin` added to the request. That is a response header. On a request it only adds a preflight.
- `mode: "no-cors"`. The error is gone, and so is the response: your code can read neither its status nor its body.
- An absolute API address for production. This moves the CORS error from your machine to your users.

The word is a trap too. Next.js 16 renamed `middleware.ts` to `proxy.ts`, a function that runs before a route to redirect, rewrite or set headers. Its documentation says it is not meant for slow data fetching or as a full authorisation solution. In a Next.js repository, ask for "a rewrite" or "a route handler" when you mean the hop on this page.

## Code Examples

### Basic Example: the one place that knows the address

Both files are the seam where a real service goes in. Everything else in the app asks for `/todos`.

{::nomarkdown}<div class="code-tabs">{:/}

React
```js
// templates/chota-react-saga/src/utils/api.js
// const config = {
//   apiEndpoint: "http://localhost:3000/api",
// };
// ...
export default function fetchApi(
  path = "",
  options = { method: "GET", body: {} }
) {
  // return fetch(config.apiEndpoint + path, options);
  if (path === "/todos" && options.method === "GET") {
    return getTodo();
    // ...
```

Angular
```ts
// templates/chota-angular-ngrx/src/environments/environment.ts
// ...
export const environment = {
  production: false,
  api: 'https://jsonplaceholder.typicode.com'
};
```

{::nomarkdown}</div>{:/}

The commented address is worth a second look, because an agent asked to "connect the API" will bring it back. Port 3000 is also where this template's own dev server runs. In development the address is therefore same-origin and works through a proxy. In the build it sends every visitor to their own machine.

What belongs there is a path. In Angular that is `api: '/api'`, in both environment files. The React file also needs new default options, because `fetch` throws on a `GET` with a body:

```js
// src/utils/api.js, once there is a service
export default function fetchApi(path = "", { method = "GET", body } = {}) {
  return fetch(`/api${path}`, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
}
```

### Practical Example: the same rule, twice

The development half goes into the dev server's configuration:

{::nomarkdown}<div class="code-tabs">{:/}

Vite
```js
// vite.config.js: path and Host are passed on unchanged
export default defineConfig({
  // ...
  server: {
    port: 3000,
    proxy: {
      "/api/": { target: "http://localhost:8080" },
    },
  },
});
```

Angular
```json
{
  "/api/**": { "target": "http://localhost:8080" }
}
```

{::nomarkdown}</div>{:/}

Angular reads this from a file that `proxyConfig` in `angular.json` points to. Stencil's dev server has no proxy option, so there the API has to allow `http://localhost:3000`, or a `requestListenerPath` module does the forwarding.

The production half repeats each decision:

```nginx
# nginx.conf
upstream todo-api {
  server 10.0.0.5:8080;
}

server {
  # ... listen, server_name, certificate, root

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api/ {
    proxy_pass http://todo-api;   # no slash at the end, so /api/ is kept
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

HTTPS ends at this server, so the API learns the original scheme and the visitor's address from the two `X-Forwarded` headers. The address is overwritten, not appended, because a visitor can send that header as well.

Now remove the `location /api/` block. Nginx reports no error. `GET /api/todos` falls through to `try_files` and returns `index.html` with status 200, and the app fails later with `Unexpected token '<'`.

### Advanced Example: a hop that holds a key

Plain forwarding is configuration. Checking a session and limiting what goes in and out takes code. This is a Next.js route handler:

```js
// app/api/weather/route.js
import { getSession } from "@/lib/session";

const UPSTREAM = "https://api.weather.example/v1/current";

export async function GET(request) {
  if (!(await getSession())) {
    return Response.json({ error: "signed_out" }, { status: 401 });
  }
  const city = new URL(request.url).searchParams.get("city")?.trim();
  if (!city || city.length > 60) {
    return Response.json({ error: "invalid_city" }, { status: 400 });
  }
  try {
    const answer = await fetch(`${UPSTREAM}?${new URLSearchParams({ city })}`, {
      headers: { Authorization: `Bearer ${process.env.WEATHER_KEY}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!answer.ok) throw new Error(`weather answered ${answer.status}`);
    const { temperature, conditions } = await answer.json();
    return Response.json({ temperature, conditions });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "weather_unavailable" }, { status: 502 });
  }
}
```

The visitor chooses a city and nothing else. The host is a constant, the city is encoded as one query value, and the upstream's own error text stays in the server log.

## Context Engineering

The production rule is often outside the repository the agent works in, and then the agent sees only half of the contract. Paste in the other half.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `vite.config.js` | The development half, and the port the app runs on |
| The `/api` rule from the host | The production half. Paste it when it lives in another repository |
| `src/utils/api.js` | The only file in `src/` that may know the prefix |
| One real route of the API, such as `GET /api/todos` | Settles whether the prefix is kept or stripped |
| [`server-proxy`](/skills/server-proxy/SKILL.md) skill | Both halves in one place, with matching paths |

**Leave out** the values in `.env`. The name `WEATHER_KEY` tells an agent what to read, and the value can only end up in a test, a log or a commit. Do not paste a CORS error on its own either. Put the two rules next to it, or you will get a change to the request.

### A rule worth writing down

```markdown
## Proxy (/api)
- Browser code calls relative paths. No API host in src/, not even localhost.
- Only src/utils/api.js knows the /api prefix.
- The prefix is passed on unchanged, in vite.config.js and in nginx.conf.
- A change to one of those two files changes the other in the same pull request.
- A secret never gets a VITE_ or NEXT_PUBLIC_ name. The server adds it to the request.
- A hop calls hosts written in its own code or config, never one taken from the request.
- A CORS error is fixed in the proxy or on the API. Never with mode: "no-cors".
```

### How to check the result

- **Addresses.** Search for hosts in the browser code:

  ```bash
  grep -rnE "https?://" src --exclude='*.stories.*' --exclude='*.test.*' --exclude='*.spec.*' \
    | grep -vE "w3\.org|feathericons"
  ```

  In `chota-react-saga` this prints one line, the commented `apiEndpoint` in `src/utils/api.js`. In `chota-angular-ngrx` it prints both `environment` files. After you connect a service it must print nothing that a request uses.
- **Production half.** Ask the deployed site, and read the type too:

  ```bash
  curl -s -o /dev/null -w '%{http_code} %{content_type}\n' https://your-site.example/api/todos
  ```

  `200 text/html` means that the rule is missing and you received the app's own page.
- **Secrets.** Build, then run `grep -rF "${WEATHER_KEY:?}" build` with the real key in the variable. It must find nothing.
- **One origin.** In the DevTools Network panel every API call goes to the page's own host, and there is no `OPTIONS` request.

## Common Mistakes

### 1. A proxy in development, another origin in production
**Mistake:** Switching to the API's address in the build because the dev proxy is not there.

```js
// ❌ BAD: same-origin for you, cross-origin for every user
const API = import.meta.env.PROD ? "https://api.example.com" : "/api";
```

```js
// ✅ GOOD: one path, and the host forwards it as the dev server does
const API = "/api";
```

**Why it matters:** The first real preflight, and the first request that needs `credentials: "include"`, happen after the deploy. An agent proposes this version because it can finish it without touching the host. If the browser should call the API directly, do that in development too, so that the CORS setup is used every day.

### 2. The two halves disagree about the prefix
**Mistake:** Copying each half from a different example.

```nginx
# ❌ BAD: Vite sends /api/todos, this sends /todos
location /api/ {
  proxy_pass http://todo-api/;
}
```

```nginx
# ✅ GOOD: both send /api/todos
location /api/ {
  proxy_pass http://todo-api;
}
```

**Why it matters:** One slash decides whether the API sees the prefix. The API then answers 404 in production for a route that works on every laptop, and a review of `vite.config.js` alone shows nothing wrong.

### 3. A secret with a public name
**Mistake:** Adding the prefix because the variable was `undefined` in the browser without it.

```js
// ❌ BAD: the key is now a string in the bundle
fetch("https://api.weather.example/v1/current?city=Oslo", {
  headers: { Authorization: `Bearer ${import.meta.env.VITE_WEATHER_KEY}` },
});
```

```js
// ✅ GOOD: the browser names the city, the hop adds the key
fetch("/api/weather?city=Oslo");
```

**Why it matters:** `undefined` was Vite protecting you. The prefix makes the error disappear and publishes the key with the next deploy. A later fix does not take back a leaked key. Replace it.

### 4. A proxy that goes where it is told
**Mistake:** Writing one general route so that the next API needs no new code.

```js
// ❌ BAD: the visitor picks the address
export async function GET(request) {
  const url = new URL(request.url).searchParams.get("url");
  return fetch(url);
}
```

```js
// ✅ GOOD: the visitor picks from a list
const FEEDS = {
  news: "https://news.example/feed.json",
  status: "https://status.example/feed.json",
};

export async function GET(request) {
  const name = new URL(request.url).searchParams.get("feed");
  if (!Object.hasOwn(FEEDS, name)) return new Response(null, { status: 404 });
  const feed = await fetch(FEEDS[name]);
  return Response.json(await feed.json());
}
```

**Why it matters:** The first route runs inside your network, so a stranger can use it to read internal addresses that the internet cannot reach. This is server-side request forgery. If the hop also adds a token, it sends that token to any host the visitor names.

## Quick Quiz

{% include quiz.html id="proxy-1"
   question="After a deploy, <code>GET /api/todos</code> returns 200 and the app fails with <code>Unexpected token '&lt;'</code>. It works in development. What is the likely cause?"
   options="A|The API needs CORS headers for the production domain;;B|The host has no rule for <code>/api</code> and returned <code>index.html</code>;;C|The API changed the shape of its JSON;;D|The build removed the fetch call"
   correct="B"
   explanation="The first character of an HTML page is &lt;, and a single-page app's fallback answers unknown paths with index.html and status 200. A CORS problem would show up as a failed request, not as a page." %}

{% include quiz.html id="proxy-2"
   question="Vite proxies <code>/api/</code> without a rewrite. Nginx has <code>location /api/</code> with <code>proxy_pass http://todo-api/;</code>. What does the API receive for <code>/api/todos</code> in production?"
   options="A|<code>/todos</code>;;B|<code>/api/todos</code>;;C|<code>/api/api/todos</code>;;D|Nothing, because Nginx refuses to start"
   correct="A"
   explanation="The slash at the end of proxy_pass is a path, and Nginx replaces the matched prefix with it. Vite keeps the prefix, so development and production now call two different routes." %}

{% include quiz.html id="proxy-3"
   question="An agent has to fix a CORS error between your app and your own API. Which addition to its context changes the answer most?"
   options="A|The full stack trace from the browser console, with the preflight request;;B|The component that starts the request, and the container around it;;C|The value of the API key;;D|The <code>/api</code> rules from <code>vite.config.js</code> and from the host"
   correct="D"
   explanation="The fix belongs in one of those two rules. Without them the agent sees only the request, and so it changes the request. The error text repeats the symptom, and the value of a key never belongs in the context." %}

{% include quiz.html id="proxy-4"
   question="You moved a paid API's key from the bundle into a route handler. What still needs a decision?"
   options="A|Nothing, because the key can no longer be read in the browser;;B|Which CORS headers the paid API should send to your users' browsers;;C|Who may call the route, and how often;;D|Whether to encrypt the key before the browser receives it"
   correct="C"
   explanation="The route spends your quota for anyone who can reach it. Check the session, limit the rate and accept only the input you expect. The browser no longer talks to the paid API, so its CORS headers do not matter." %}

{% include quiz.html id="proxy-5"
   question="An agent reports that the production proxy works. Which evidence should you accept?"
   options="A|The built app loads its todos in vite preview;;B|Its mocked API tests pass;;C|A curl of the deployed <code>/api/todos</code> shows <code>application/json</code>;;D|The rule in <code>vite.config.js</code> matches the API documentation line by line"
   correct="C"
   explanation="Only a request to the deployed host goes through the production rule. vite preview reuses server.proxy by default, mocks never leave the test, and the Vite file is the other half." %}

## References

- [`server.proxy`](https://vite.dev/config/server-options#server-proxy) and [`preview.proxy`](https://vite.dev/config/preview-options#preview-proxy), Vite documentation
- [`proxy_pass`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass), Nginx documentation: when the path is kept and when it is replaced
- [Proxying to a backend server](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server), Angular documentation
- [Cross-Origin Resource Sharing](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS), MDN: simple requests, preflights and credentials
- [RFC 10017: OAuth 2.0 for Browser-Based Applications](https://www.rfc-editor.org/rfc/rfc10017.html#section-6.1), IETF, August 2026: the Backend for Frontend, and why it must check every destination host
- [Next.js 16](https://nextjs.org/blog/next-16), October 2025: `middleware.ts` becomes `proxy.ts`. The forwarding on this page is in its guide to [proxying to a backend](https://nextjs.org/docs/app/guides/backend-for-frontend#proxying-to-a-backend)
- [API](api.html): the one file in the app that calls the proxy
- [Session](session.html): the cookie that a same-origin call carries
