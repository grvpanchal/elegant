---
title: Server Side Rendering
layout: doc
slug: ssr
reviewed: 2026-12-24
---

# Server Side Rendering

> - The server renders the page for each request, the browser takes it over
> - One component body, two runs, one answer
> - `window` and the clock stay on one side, secrets on the other

## Key Insight

Server-side rendering runs your components on the server for each request and sends finished HTML, which the same components then take over in the browser. The second step is called hydration, and it only works if both runs produce the same markup.

So the work is mostly sorting. The request, the cookies and the database belong to the server. `window`, storage and the clock belong to the browser. The component body in the middle may use neither, because it runs in both places. An ordinary component file shows none of this. An agent that is not told will write code for the browser it assumes, and then repair the crash instead of the design.

## Detailed Description

One Elegant template renders on the server: `shadcn-next-zustand`. It has the components of `shadcn-react-zustand`, and sharing them took two changes: a store for each visit, and a mock API that no longer reads `localStorage` while its module loads. In the other React templates, `index.html` ships an empty `#root` and `src/index.jsx` fills it. They still show what the change costs, because of where the obstacles sit. In `chota-react-redux` the pages, the containers and almost all of `src/ui` render under Node as they are. One line in the store and one line in an atom do not.

### Three places for a line of code

| Where it runs | Put here | Keep out |
| --- | --- | --- |
| Server only | Cookies, secrets, database reads, the store for this request | Anything a browser file imports |
| Both: component bodies, except Server Components | Markup worked out from props and state | `window`, the clock, random values, the user's locale |
| Browser only | Effects, event handlers, storage, measuring | Text the visitor or a crawler must see first |

The name "Client Component" hides the middle row. In React and Next.js it means "also runs in the browser", and the server still renders it for the first HTML. Only a Server Component stays on one side.

The frameworks agree on the split and differ in the names:

| Framework | Takes over with | Browser-only code goes in |
| --- | --- | --- |
| React | `hydrateRoot` | `useEffect` |
| Vue | `createSSRApp` | `onMounted` |
| Angular | `provideClientHydration` | `afterNextRender` |
| Lit (Labs) | `@lit-labs/ssr-client` | `updated` |

### The first browser render is a promise

Hydration walks the HTML that is already there and expects to find what the first browser render describes. React treats a difference in one of two ways:

- **Different text or elements.** React throws the HTML away up to the nearest `Suspense` boundary and builds it again. Anything typed into a field in that part before hydration is lost.
- **Different attributes.** React keeps the server's value. It warns in development and says nothing in production, so a wrong `className` stays wrong until that prop changes.

A value that only the browser knows therefore needs a second render. The first one repeats the server's answer, and the next one corrects it.

### What crosses over

The browser needs the data the server rendered with, so it travels in the page next to the HTML. That has two consequences. It must survive serialisation: a function cannot cross, and in plain JSON a `Date` arrives as a string. And it is public. Every field you pass can be read in the page source, whether or not it is drawn.

### When it is worth a server

Ask two questions about the route. Does the HTML depend on the request? Does somebody need the content before your JavaScript has run, such as a [crawler](seo.html), a link preview or a visitor on a slow phone?

- **Both:** render per request.
- **Only the second:** build it once with [static generation](ssg.html).
- **Not the second**, like a dashboard behind a login: client rendering is simpler and cheaper.

The bill has three lines. The first byte waits for your slowest query. The page looks ready before it can answer a click. And you now run a server that needs patching: in December 2025 a [flaw in React Server Components](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components) let an anonymous request run code on it.

### Streaming fixes the wait and freezes the status

With streaming, the server sends everything outside the `Suspense` boundaries first and the slow parts later. The status code leaves with the first byte. A product that turns out to be missing after that is [a 200 with a not-found message](https://nextjs.org/docs/app/guides/streaming#the-http-contract). Decide on 404 and redirects before the first fallback renders.

### What an agent gets wrong here

The error says `window is not defined`, and the shortest edit that silences it is `typeof window !== "undefined"`. Now the server takes one branch and the browser takes the other. The crash has become a mismatch, which is harder to see. Angular's documentation warns about the same move with `isPlatformBrowser` in a template.

The second favourite is adding `"use client"`. The crash stays, because that component is rendered on the server too. Both edits follow from the same gap: nothing in the file says that the function runs twice.

## Code Examples

### Basic Example: one app, two entry points

This is how the React templates built with Vite start. Everything happens in the browser:

```jsx
// templates/chota-react-rtk/src/index.jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const root = createRoot(document.getElementById('root'));

root.render(<App />);
```

The server version needs four small files, and `vite build --ssr` compiles `entry-server.jsx`. The store becomes a function, because each request needs its own. `App` takes that store as a prop instead of importing one.

```js
// state/index.js
import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./rootReducer";

export const createAppStore = (preloadedState) =>
  configureStore({ reducer: rootReducer, preloadedState });
```

```jsx
// entry-server.jsx: called once per request
import { renderToString } from "react-dom/server";
import App from "./App";
import { createAppStore } from "./state";

export function render(preloadedState) {
  const store = createAppStore(preloadedState);
  const html = renderToString(<App store={store} />);
  const state = JSON.stringify(store.getState()).replace(/</g, "\\u003c");
  return { html, state };
}
```

```js
// server.js: page is index.html with two markers in it
app.get("/", async (req, res) => {
  const todoItems = await loadTodos(req);
  const { html, state } = render({ todo: { ...initialTodo, todoItems } });
  const script = `<script>window.__PRELOADED_STATE__ = ${state}</script>`;
  res.send(
    page.replace("<!--app-->", () => html).replace("<!--state-->", () => script),
  );
});
```

```jsx
// entry-client.jsx: takes the place of index.jsx
import { hydrateRoot } from "react-dom/client";
import App from "./App";
import { createAppStore } from "./state";

const store = createAppStore(window.__PRELOADED_STATE__);

hydrateRoot(document.getElementById("root"), <App store={store} />);
```

Three details decide whether this works:

- **`hydrateRoot`, not `createRoot`.** `createRoot` would discard the server's HTML and draw the page again.
- **The same state on both sides.** Start the browser store empty and the first render shows no todos, which is a mismatch.
- **The escaped `<`.** A todo is user input. Without the `replace`, a todo called `</script><script>…` ends your script and starts its own.

`renderToString` waits for nothing, so load the data first. To stream, use `renderToPipeableStream`, or let a framework do it.

### Practical Example: a page that chooses what crosses

In the Next.js `app/` directory the boundary is a file. This page runs on the server only, and `BuyButton` starts with `"use client"`:

```jsx
// app/products/[id]/page.jsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import BuyButton from "@/ui/BuyButton";
import Reviews from "@/ui/Reviews";

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main>
      <h1>{product.name}</h1>
      <BuyButton productId={product.id} inStock={product.stock > 0} />
      <Suspense fallback={<p>Loading reviews</p>}>
        <Reviews productId={product.id} />
      </Suspense>
    </main>
  );
}
```

- **Two plain values cross.** The browser learns that the product is in stock. The stock count, the supplier and the margin stay behind.
- **`notFound()` runs before the first fallback**, so the visitor gets a real 404. A `loading.js` beside this page is a fallback too, and it would turn that into a 200. With the `cacheComponents` option the first bytes leave even earlier, so the check has to move to `proxy.ts`.
- **`lib/products.js` begins with `import "server-only"`.** The build then fails if a client file ever imports it.

### Advanced Example: when the server has no answer

Sometimes no honest first value exists. The server cannot know the visitor's time zone, and guessing one shows a wrong time for a moment. React 19.3 has a call for this case. The templates still lock 19.2, so upgrade first:

```jsx
import { Suspense, use } from "react";
import { browser } from "react-dom";

function TimeZone() {
  use(browser("The time zone is a browser setting."));
  return <p>{Intl.DateTimeFormat().resolvedOptions().timeZone}</p>;
}

export default function EventTime() {
  return (
    <Suspense fallback={<p>Loading your time zone</p>}>
      <TimeZone />
    </Suspense>
  );
}
```

On the server, `use(browser())` stops and leaves the fallback in the HTML. In the browser it returns at once. It needs a `Suspense` boundary above it, and without one the server render fails. Give the fallback the size of the final content, as you would a [skeleton](../ui/skeleton.html).

## Context Engineering

A component file looks the same whether it runs in one place or two. The files that do say so are the entry point and the store, and an agent asked to "fix this component" has no reason to open them.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/index.jsx` and `src/App.jsx` | Mount or hydrate, and who creates the store |
| `src/state/index.js` | One shared store, or a function that makes one |
| `src/utils/api.js` | In the saga template it reads `localStorage` on import, so Node cannot load it |
| `package.json` | The framework and its major version |
| [`server-ssr`](/skills/server-ssr/SKILL.md) skill | The rules for each side |

**Leave out** examples written for another data model. `getServerSideProps` belongs to the Next.js `pages/` directory, and `app/` replaced it with async components. One old page in the context is enough to bring it back. Say which directory you use. Leave out `.env` as well: the agent needs the names of the variables and which side may read them, never the values.

### A rule worth writing down

```markdown
## Server rendering
- A client component's body runs on the server and in the browser. No window, document,
  localStorage, Date.now() or Math.random() in it.
- Read browser values in an effect, or with useSyncExternalStore and a server snapshot.
- Never branch markup on typeof window. "use client" does not skip the server render.
- Ids come from useId() or from the data.
- Create the store inside the request handler. No per-user value in a module variable.
- Client components receive named fields, never a whole record.
- Escape < in JSON that goes into a script tag.
- Decide 404 and redirects before the first Suspense fallback.
```

### How to check the result

- **Render twice in Node.** Put this test beside `App.jsx`:

  ```jsx
  // @vitest-environment node
  import { renderToString } from "react-dom/server";
  import App from "./App";

  test("the server markup is stable", () => {
    const first = renderToString(<App />);
    expect(renderToString(<App />)).toBe(first);
  });
  ```

  In `chota-react-redux` it fails twice, each time for a real reason. First `window is not defined`, from the devtools line in `src/state/index.js`. With that line guarded, the two strings differ in the id of the text field. With `useId` in `Input`, it passes.
- **Search for browser values.** In the same template this prints four lines. The mount in `index.jsx` and the effect in `ConfigContainer.js` may stay. The other two are the failures above:

  ```bash
  grep -rnE "\b(window|document|localStorage)\b|Math\.random|Date\.now|new Date" \
    src --include='*.js' --include='*.jsx' --exclude='*.test.*'
  ```
- **Read the response, not the screen.** `curl -s <url>` must contain the page's main text. The Elements panel shows the page after hydration, so it looks right even when the server sent an empty `#root`.
- **Zero mismatches.** Load the page in development: the console must stay clean. In production, report `onRecoverableError` from `hydrateRoot`. It catches rebuilt markup, but not attributes.

## Common Mistakes

### 1. Guarding the crash with typeof window
**Mistake:** Giving the server its own branch, so that the error goes away.

```jsx
// ❌ BAD: the server says 0, the first browser render says 7
const SavedCount = () => {
  const saved =
    typeof window === "undefined" ? "0" : localStorage.getItem("saved") ?? "0";
  return <span>{saved} saved</span>;
};
```

```jsx
// ✅ GOOD: both first renders say 0, then React corrects it
const subscribe = (onChange) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

const SavedCount = () => {
  const saved = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("saved") ?? "0", // browser
    () => "0", // server and hydration
  );
  return <span>{saved} saved</span>;
};
```

**Why it matters:** The first version works on every click-through, because navigation inside the app never hydrates. It fails on a direct visit, for people who have something saved. That is rarely the person testing it.

### 2. A fresh random value on each render
**Mistake:** Making an id in the component body, because it only has to be unique.

```jsx
// ❌ BAD: templates/chota-react-redux/src/ui/atoms/Input/Input.component.jsx
export default function Input(props) {
  let id = props.id;
  if (!id) {
    id = Math.random();
  }
  // ...
}
```

```jsx
// ✅ GOOD: the same id in both runs
import { useId } from "react";

export default function Input(props) {
  const generated = useId();
  const id = props.id || generated;
  // ...
}
```

**Why it matters:** In a client-rendered app nobody notices this line. After hydration the label and the field still share the server's number, so the form works too. What you lose is the clean console: this warning appears on every load, and the next one, about something that matters, goes unread. Vue 3.5 has `useId()` as well.

### 3. One store for every visitor
**Mistake:** Keeping the module-level store that worked in the browser.

```js
// ❌ BAD: the module loads once, so all requests share this store
import store from "./state";

app.get("/", async (req, res) => {
  store.dispatch(setTodos(await loadTodos(req)));
  store.dispatch(setProfile(await loadProfile(req)));
  res.send(renderPage(store));
});
```

```js
// ✅ GOOD: the store lives as long as the request
import { createAppStore } from "./state";

app.get("/", async (req, res) => {
  const store = createAppStore();
  store.dispatch(setTodos(await loadTodos(req)));
  store.dispatch(setProfile(await loadProfile(req)));
  res.send(renderPage(store));
});
```

**Why it matters:** In a browser, a module belongs to one visitor. On a server it belongs to all of them. While the first request waits for its profile, a second one replaces the todos, and the first visitor gets a page with somebody else's list. You will not see it alone on your machine. A module-level counter is a related trap. `chota-react-redux` and `chota-react-rtk` number todos with `let nextTodoId = 0`. The browser's counter starts at 0 whatever the server loaded, so the first new todo collides with a loaded todo that has id 0.

### 4. Passing the whole record across
**Mistake:** Handing the database row to an interactive component, because it is already there.

```jsx
// ❌ BAD: email, role and password hash are now in the page source
const user = await getUser(session.userId);
return <ProfileMenu user={user} />;
```

```jsx
// ✅ GOOD: the menu gets what it draws
const user = await getUser(session.userId);
return <ProfileMenu name={user.name} avatarUrl={user.avatarUrl} />;
```

**Why it matters:** Nothing looks wrong on screen, because the menu draws only the name. The rest sits in the HTML as text. A review of the component will not find it either, since the leak is in the caller.

## Quick Quiz

{% include quiz.html id="ssr-1"
   question="A comment shows &quot;3 minutes ago&quot;, worked out from <code>Date.now()</code> in the component body. The console reports a mismatch. What is the fix?"
   options="A|Add <code>&quot;use client&quot;</code> so that only the browser works it out;;B|Render the stored date string first and compute the relative text after hydration;;C|Skip the clock on the server with <code>typeof window</code>, and leave the text empty there;;D|Set the server to the visitor's time zone"
   correct="B"
   explanation="Both first renders must give the same text, and the stored date is the same everywhere. Options A and C still leave the two runs with different answers. The time zone is not the problem, because the two clocks are read at different moments." %}

{% include quiz.html id="ssr-2"
   question="An agent fixes <code>window is not defined</code> by adding <code>&quot;use client&quot;</code> to the chart component. The error stays. Why?"
   options="A|Client components are rendered on the server too;;B|The directive needs a rebuild of the server bundle before it applies;;C|The chart library has to be imported in <code>layout.jsx</code>;;D|The directive only works in <code>pages/</code>"
   correct="A"
   explanation="The directive ships the component to the browser as well. It does not remove the server render that produces the first HTML. Move the read into an effect, or opt the component out with use(browser())." %}

{% include quiz.html id="ssr-3"
   question="You ask an agent to check that no visitor can see another visitor's data. Which file does it need first?"
   options="A|<code>index.html</code>;;B|<code>src/App.jsx</code> with all its tests;;C|<code>src/state/index.js</code>;;D|<code>src/pages/index.jsx</code>"
   correct="C"
   explanation="That file shows whether the module exports one finished store or a function that makes one. A finished store is shared by every request that the server process handles." %}

{% include quiz.html id="ssr-4"
   question="An agent reports that the product page is now server-rendered. Which evidence settles it?"
   options="A|The product name is visible in the Elements panel;;B|A screenshot taken right after the page loads;;C|The page component is an async function;;D|The product name is in the body that <code>curl</code> prints"
   correct="D"
   explanation="curl runs no JavaScript, so it shows what the server sent. The Elements panel and a screenshot show the page after the browser has worked on it." %}

{% include quiz.html id="ssr-5"
   question="The server renders <code>class=&quot;light&quot;</code> and the first browser render says <code>dark</code>. Production logs show no error. What does the visitor get?"
   options="A|The dark theme, because the browser render comes last;;B|The light theme, until that prop changes;;C|A blank page while React builds the tree again"
   correct="B"
   explanation="React does not repair attributes during hydration. It keeps the server value, and it only warns in development. A difference in text would have caused a rebuild and a call to onRecoverableError." %}

## References

- [React 19.3: browser](https://react.dev/blog/2026/09/09/react-19-3#browser), React blog, September 2026: opting one component out of the server render
- [hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot), React documentation: the usual causes of a mismatch
- [The Server and Client Boundary](https://nextjs.org/docs/app/guides/server-and-client-boundary), Next.js documentation, updated October 2026
- [Server Rendering](https://redux.js.org/usage/server-rendering), Redux documentation, updated September 2026: a store per request, and escaping the state
- [Server-Side Rendering](https://vuejs.org/guide/scaling-up/ssr.html), Vue documentation: state that leaks between requests
- [Rendering on the Web](https://web.dev/articles/rendering-on-the-web), web.dev, updated January 2026: what each strategy costs
- [Static Site Generation](ssg.html): the same HTML, built once
- [Page](page.html): the component that asks for the data
