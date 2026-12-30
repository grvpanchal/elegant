---
title: Protocol
layout: doc
slug: protocol
reviewed: 2026-12-24
---

# Protocol and Security

> - The contract between two systems, read by every browser and cache in between
> - Choose HTTP, SSE or WebSocket by who speaks and how often
> - Methods and headers are behaviour, and your source files show only half of it

## Key Insight

A protocol is the contract between two systems: what one may send, what the other answers, and what the software in between may do with both. Browsers, CDNs and crawlers act on the method and the headers of a message without ever running your code.

So one header can decide how fresh a list is, and one word can decide whether a link deletes data. Neither shows up in a component or a type. An agent that debugs a stale list from your source files alone is missing the line that made it stale, and it will change something else.

## Detailed Description

A frontend meets the contract in three places:

- **The call.** The [API](api.html) module picks the method, the URL and the body.
- **The host.** Its configuration, such as `firebase.json` in the Angular template, sets caching and security headers for your files.
- **The other side.** Somebody else's server answers. Its half is in your repository only if a person put it there.

Components, reducers and containers know nothing about any of this.

### Choose by the shape of the data

Ask who speaks, and how often. Then take the first row that fits:

| The flow | Use | You take on |
| --- | --- | --- |
| The page asks, the server answers | An HTTP request | Nothing extra |
| The answer changes now and then | The same request, repeated | A short delay |
| The server keeps telling the page | Server-Sent Events | One open connection per tab |
| Both sides talk, often | WebSocket | Reconnecting and missed messages |

Server-Sent Events (SSE) are one HTTP response that stays open. The browser reconnects by itself and says which message it saw last. A WebSocket stops being HTTP after the handshake, so you write both of those yourself.

SSE has one known trap. Over HTTP/1.1 a browser opens six connections per host, and every stream holds one. With six streams open, our seventh request was still waiting after three seconds. Serve streams over HTTP/2.

WebTransport has worked in every major browser since March 2026. It suits games and media, where a late message is worthless.

### REST, GraphQL or gRPC

All three run over HTTP. They differ in how much HTTP can still see.

- **REST** gives each thing its own URL, so caches, logs and status codes work without help. Start here.
- **GraphQL** gives you a typed schema, and each screen picks its fields. Queries usually go out as `POST`, which almost no HTTP cache stores. A partial failure arrives as a 200 with an `errors` array.
- **gRPC** generates both sides from a `.proto` file and suits calls between services. Browser code cannot speak it directly. It needs gRPC-Web, and a server or proxy that understands it.

### Methods are promises

`GET` promises that nothing changes, so a browser may prefetch it and a cache may answer it. `PUT` and `DELETE` promise that twice has the same effect as once. `POST` and `PATCH` promise neither, which is why [retries](api.html) depend on the method.

One gap has closed. A search too large for a URL used to go out as a `POST`. In June 2026, RFC 10008 defined `QUERY`: a body like `POST`, with the promises of `GET`. Check that your server, your CDN and your CORS rules accept it before you use it.

### Caching is part of the answer

`Cache-Control` belongs to each response. Four cases cover most apps:

| Response | Header |
| --- | --- |
| A file with a hash in its name | `max-age=31536000, immutable` |
| HTML, and any file whose name stays the same | `no-cache` |
| Public data | `max-age=60`, or as stale as you accept |
| Data about one user | `private, no-cache`, or `no-store` if it is sensitive |

`no-cache` does not mean "do not store". It means "ask before you reuse it", and an unchanged file then costs an empty 304. `private` keeps the answer out of shared caches, which could otherwise hand it to the next user. The [index file](index-file.html) shows the first two rows as a server config, and a [practice question](/practice/cache-headers-basics.html) covers the trade-offs.

### HTTPS is the floor

HTTPS is HTTP inside TLS. Nobody on the network can read or change a message, and a certificate proves which server sent it. An HTTPS page upgrades `http://` images and blocks `http://` scripts and API calls.

It is also a feature switch. Many browser APIs exist only in a secure context, which means `https://` or `localhost`. Service workers, the clipboard and `crypto.randomUUID` are among them. Seven of the templates call `randomUUID` to add a todo.

We built `chota-wc-saga` and opened it over `http://` on a network address, as you would from a phone. Adding a todo failed with `window.crypto.randomUUID is not a function`. On `localhost` it worked. To test on a device, use a certificate from `mkcert` and install its root on that device.

The rest is host configuration that you check once:

- **Certificates** should renew without a person. Let's Encrypt is [cutting its 90-day certificates to 45 days](https://letsencrypt.org/2025/12/02/from-90-to-45) by 2028.
- **HSTS**, the `Strict-Transport-Security` header, stops browsers from trying plain HTTP again. Raise its `max-age` in steps.
- **HTTP/2 and HTTP/3** send many requests over one connection. Neither needs a change in your code.

### What an agent gets wrong here

It treats the visible half as the whole contract. Two requests show it best.

"Make the list update live" tends to come back as a WebSocket, although only the server has something to say. You now own a second server protocol, a reconnect loop and a way to catch up on what was missed.

"The list is stale after a reload" tends to come back as a new effect, a cleared store or a timestamp in the URL. The cause is often a response header, and nobody pasted the headers.

## Code Examples

### Basic Example: what one header does to a service

Angular is the one template that calls a real server. Its service looks complete:

```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.service.ts
// ...
  getAllTodos(): Observable<Todo[]> {
    return this.http.get<any[]>(`${this.apiUrl}/todos`).pipe(
      // ...
    );
  }
  // ...
  updateTodo(id: number, text: string): Observable<Todo> {
    return this.http
      .patch<any>(`${this.apiUrl}/todos/${id}`, { title: text })
      .pipe(map((t) => ({ id: t.id, text: t.title || text, completed: t.completed })));
  }

  deleteTodo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/todos/${id}`);
  }
```

The other half is one line in the server's answer to `/todos`: `Cache-Control: max-age=43200`. That is twelve hours. We sent the same header from a test server and counted the requests Chromium made:

- **A second read** sent nothing, even after a page reload.
- **A `POST` to `/todos`** made the next read go to the server. A write clears the cached answer for its own URL.
- **A `DELETE` to `/todos/1`** did not. That is another URL, so the next read brought the old list back from the cache.

With this header on your own API, a deleted todo would return on reload. The service, the effect and the reducer would all be correct.

### Practical Example: a live list over SSE

The server's half is an ordinary route that does not end. `todoLog` stands for your own record of recent changes, which can list everything after a given id:

```js
app.get("/api/todos/events", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  res.flushHeaders();
  const send = ({ id, todo }) =>
    res.write(`id: ${id}\nevent: todo\ndata: ${JSON.stringify(todo)}\n\n`);

  todoLog.since(req.get("Last-Event-ID")).forEach(send); // empty on a first visit
  todoLog.on("todo", send);
  res.on("close", () => todoLog.off("todo", send));
});
```

The page's half hands each message to the store and returns its own cleanup:

```js
export function listenToTodos(onTodo) {
  const source = new EventSource("/api/todos/events");
  source.addEventListener("todo", (event) => onTodo(JSON.parse(event.data)));
  return () => source.close();
}
```

The `id` line is what makes this reliable. We cut the connection and saved a todo while the page was offline. The browser came back with `Last-Event-ID: 1`, and the missed todo arrived. `EventSource` cannot set headers, so sign the user in with a [session](session.html) cookie.

## Context Engineering

The other half of the contract runs on a machine the agent cannot open. You have to carry it in, and one recorded exchange carries most of it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| One real exchange, from `curl -i` | Status, headers and body, as sent |
| The OpenAPI file or GraphQL schema | Every operation, not only the one you recorded |
| `firebase.json`, or your host's config | The headers on your own files |
| Who sends what, and how often | It decides the transport, and no file says it |
| [`server-protocol`](/skills/server-protocol/SKILL.md) skill | The caching and header rules |

**Leave out** the `localStorage` stand-in, `src/utils/api.js`, when the task is about a real endpoint. It sends no status and no headers, and it accepts a `DELETE` whose id is only in the body. Leave out security header lists from old articles too. Remove cookies and tokens from the exchange before you paste it.

### A rule worth writing down

```markdown
## HTTP and live data
- GET never changes anything on the server. That includes logout and unsubscribe links.
- One item, one URL: /todos/:id. An id never travels only in the body.
- Hashed files: max-age=31536000, immutable. HTML: no-cache. User data: private, no-cache.
- Stale data: read the response headers first. No timestamps in URLs.
- Server to page: EventSource. A WebSocket needs a written reason.
- Every live connection has a test in which it drops and catches up.
- Security headers live in the host config. No 'unsafe-inline' in script-src.
```

### How to check the result

- **Cache rules.** In `chota-angular-ngrx`, list what the host is told:

  ```bash
  grep -E '"(source|value)"' firebase.json
  ```

  It prints four lines, and they do not match the table above. No rule names the HTML, so the host's default decides how long an old deploy lives. Hashed scripts get seven days, not a year. And 404 pages get `max-age=2592000`, 30 days, under a comment that says 5 minutes.

- **Real headers.** Run `curl -sI` on the deployed page, a hashed script and one API call. Each `cache-control` must match its row in the table above. A config file only shows what you meant.
- **A dropped connection.** Restart the API while the page is open, and change a todo before the page reconnects. The change must appear without a reload.
- **Plain HTTP.** `curl -sI http://your.site/` must answer with a redirect to `https://`.

## Common Mistakes

### 1. A timestamp in the URL to cure stale data
**Mistake:** Making every request unique, because the list was old after a reload.

```ts
// ❌ BAD: a new URL each time, so no answer is ever reused
return this.http.get<any[]>(`${this.apiUrl}/todos?t=${Date.now()}`);
```

```js
// ✅ GOOD: the server says who may keep the answer, and that they must ask first
app.get("/api/todos", (req, res) => {
  res.set("Cache-Control", "private, no-cache");
  res.json(readTodos(req.user));
});
```

**Why it matters:** The timestamp downloads the full list every time and leaves copies nobody will read again. The next screen that calls the plain URL is stale as before. With `no-cache` and an `ETag`, which Express adds by itself, an unchanged list costs a 304. If the API is not yours, `fetch(url, { cache: "no-cache" })` asks for the same check.

### 2. A GET that does something
**Mistake:** Turning an action into a link, because a link needs no JavaScript.

```js
// ❌ BAD: whatever opens this URL clears the list
app.get("/api/todos/clear-completed", (req, res) => {
  clearCompleted(req.user);
  res.redirect("/");
});
```

```js
// ✅ GOOD: no prefetch, crawler or mail scanner sends a DELETE
app.delete("/api/todos/completed", (req, res) => {
  clearCompleted(req.user);
  res.sendStatus(204);
});
```

**Why it matters:** `GET` tells everyone that looking is free. We put a prefetch hint for a logout URL on a page, and Chromium requested it with no click. A link on another site can trigger it too, because a `SameSite=Lax` cookie travels with it.

### 3. A socket with no plan for the day it closes
**Mistake:** Writing the handler for messages and none for the end of the connection.

```js
// ❌ BAD: after the first network change this page is silently out of date
const socket = new WebSocket("wss://example.com/board");
socket.onmessage = (event) => applyMove(JSON.parse(event.data));
```

```js
// ✅ GOOD: reconnect, and start again from the server's current state
function connect(delay = 1000) {
  const socket = new WebSocket("wss://example.com/board");
  socket.onopen = () => {
    delay = 1000;
    readBoard();
  };
  socket.onmessage = (event) => applyMove(JSON.parse(event.data));
  socket.onclose = () => setTimeout(connect, delay, Math.min(delay * 2, 30_000));
}
```

**Why it matters:** Laptops sleep, and servers restart on every deploy. The bad version passes each demo, because nobody unplugs anything in a demo. Our test socket received nothing after one drop, while an `EventSource` beside it recovered. If only the server speaks, use that and delete this function.

### 4. Security headers from an old checklist
**Mistake:** Pasting a list that everybody pastes, without asking what each line does today.

```js
// ❌ BAD: one dead header, one risky promise, one policy with a hole in it
res.set({
  "X-XSS-Protection": "1; mode=block",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'",
});
```

```js
// ✅ GOOD: every line states a decision about this app
res.set({
  "Strict-Transport-Security": "max-age=31536000", // after shorter steps, from minutes up
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy":
    "default-src 'self'; connect-src 'self' https://api.example.com; frame-ancestors 'none'",
});
```

**Why it matters:** Browsers dropped the XSS filter, and MDN warns that the header can create holes. `preload` offers the domain, with every subdomain, to a browser list that takes months to leave. `'unsafe-inline'` runs the injected script the policy was there to stop. It gets added because it silences an error: `chota-wc-saga` has an inline script in `index.html`, and a strict policy blocks it. Move the script to a file instead.

## Quick Quiz

{% include quiz.html id="protocol-1"
   question="An order page shows the courier's status, which changes a few times an hour. The page never sends anything back. What do you ask for?"
   options="A|Server-Sent Events, or a request repeated every minute;;B|A WebSocket, because the data is live;;C|gRPC streaming from the browser;;D|WebTransport"
   correct="A"
   explanation="Only the server speaks, and rarely. SSE covers it, and so does polling if a minute's delay is fine. A socket adds a reconnect loop and a catch-up step for a direction nobody uses." %}

{% include quiz.html id="protocol-2"
   question="A user deletes a todo and it is back after a reload. The DELETE answered 204 and the server's list is correct. What do you give the agent first?"
   options="A|The reducer and its tests;;B|The container that dispatches the delete;;C|The response headers of the GET for the list;;D|A screenshot of the list before and after"
   correct="C"
   explanation="The server is right and the page is wrong, so something between them answered. A max-age on the list explains it: a DELETE to /todos/1 does not clear the cached answer for /todos." %}

{% include quiz.html id="protocol-3"
   question="Your app works on <code>localhost</code>. On a phone, over <code>http://192.168.1.20:3000</code>, adding an item fails because <code>crypto.randomUUID</code> is not a function. What is going on?"
   options="A|The phone's browser is too old for the API;;B|The page is not in a secure context there;;C|CORS blocks the request from another device;;D|The development build left out a polyfill that the phone's browser needs"
   correct="B"
   explanation="Browsers offer this API only over HTTPS or on localhost. A network address over plain HTTP is neither. Use a trusted local certificate for device tests." %}

{% include quiz.html id="protocol-4"
   question="Which <code>Cache-Control</code> value fits <code>index.html</code> in an app whose scripts have hashed names?"
   options="A|<code>max-age=31536000, immutable</code>;;B|<code>max-age=604800</code>, the same as the images;;C|<code>no-store</code>;;D|<code>no-cache</code>"
   correct="D"
   explanation="The HTML names the current scripts, so it must be checked on every load. no-cache does that and still allows a 304. no-store also stays fresh, but it downloads the file every time." %}

{% include quiz.html id="protocol-5"
   question="An agent adds a Content-Security-Policy. The console reports a blocked inline script, and the agent offers a one-line fix. Which one do you refuse?"
   options="A|Move the inline script to its own file;;B|Add the script's hash to <code>script-src</code>;;C|Add <code>'unsafe-inline'</code> to <code>script-src</code>"
   correct="C"
   explanation="It silences the message by allowing every inline script, including an injected one. A separate file or a hash allows exactly the script you wrote." %}

## References

- [HTTP Semantics, method properties](https://www.rfc-editor.org/rfc/rfc9110.html#name-common-method-properties), RFC 9110: safe, idempotent and cacheable
- [The HTTP QUERY Method](https://www.rfc-editor.org/rfc/rfc10008.html), RFC 10008, June 2026: with a table that compares it to GET and POST
- [Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control), MDN, last modified December 2026
- [Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), MDN, last modified September 2026: the message format and the limit of six
- [HTTPS by default](https://security.googleblog.com/2025/10/https-by-default.html), Chrome Security Team, October 2025: why Chrome 154 asks before it opens a public site over HTTP
- [HSTS preload list](https://hstspreload.org/): how to raise `max-age` in steps, and why preloading is not recommended
- [API](api.html): the module that makes the calls, with retries and errors
- [Proxy](proxy.html): what changes when the browser sees one origin
