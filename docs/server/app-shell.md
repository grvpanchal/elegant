---
title: App Shell
layout: doc
slug: app-shell
reviewed: 2026-12-24
---
# App Shell

> - What every route shares, and what can be drawn before any data
> - Boundaries go below the header, so a broken page leaves a way out
> - A feature should not need to change it. If one does, review that first

## Key Insight

The app shell is what every route shares and can draw before data arrives: the providers, the header and navigation, and the loading and error boundaries. No page owns it. A mistake in it appears on all of them, and the tests of a single page do not look for it.

A feature request rarely mentions the shell, yet `App.jsx` is often the quickest place to make a feature work. Everything is in scope there and it is mounted once. So tell an agent where its change belongs, and handle a diff that touches the shell as a separate change with its own checks.

## Detailed Description

### One name, four meanings

Ask for "an app shell" and a service worker is a fair answer, because the best-known use of the name is the caching pattern. Say which one you mean:

| Where you read it | What it means |
| --- | --- |
| This site | The code around every page |
| [PWA](pwa.html) guides | The files of that frame, cached by a service worker |
| React's streaming docs | Everything outside a `<Suspense>` boundary |
| Next.js 16 prefetching | The part of one route that does not depend on the URL |

In all four, the shell is the part you can show while the rest is still on its way.

### Where it sits

In the React templates built with Vite the shell is `src/App.jsx`. It mounts `ConfigContainer`, sets up the theme and, with Redux, wraps the page in the store's `Provider`. In `shadcn-next-zustand` it is two files: `src/app/layout.jsx`, which writes `<html>` and `<body>` on the server, and `providers.jsx`. Angular splits the job between `app.config.ts` and `app.component.ts`, and Vue between `main.ts` and `App.vue`.

The shell may import the store, the routes, global CSS and the [containers](container.html) that every page needs. Only the entry file and the shell's own test import the shell.

The templates have one screen, so their shell is thinner than yours will be. The page places the header itself, and no template has an error boundary or a `Suspense` boundary. Add both, and move the header into the shell, on the day you add a second [route](router.html).

### Before data, not before JavaScript

In `chota-react-saga` the header, the form and the filters are on screen while the todos load. The header draws from the initial state in `config.initial.js`, so it needs no request. That is the test of a shell: hold every request and look at what is left.

JavaScript is another matter. `index.html` ships an empty `<div id="root">`, so nothing appears until the bundle has run. Whatever the shell imports is in that bundle for every route, which is a good reason to load pages with `lazy()` and to give the shell a [size budget](../practice/harness-bundle-budget.html).

If that first paint is too late, render the shell at build time. Angular has `ng generate app-shell` for this, and React Router's SPA mode writes the root route into `index.html`. The shell then also runs where there is no `window`, and the rules of [SSR](ssr.html) apply to it.

### Which side of the header

An error boundary handles a page that crashes. A `Suspense` boundary handles a page whose code has not arrived. Their position decides what survives. These results come from a test for this page, in Chromium with React 19:

| Boundaries around | The page crashes | First visit, page code still loading |
| --- | --- | --- |
| Nothing | Blank screen | Blank screen |
| The whole app | Message, no header | Placeholder, no header |
| The page only | Header and message | Header and placeholder |

The first row is what the React templates built with Vite do today. In `chota-react-saga`, run `localStorage.setItem("todo", "[null]")` in the console and reload. The header shows for half a second, the todos arrive, and React removes the whole tree. The Lit and Stencil templates keep their header with the same bad record, because each custom element renders on its own.

Neither inner boundary catches an error in the header itself. Keep one more around the whole app, with a plain message that needs no provider. On a server, React has no HTML to send when the shell throws, so `onShellError` has to answer with a static page.

### What belongs in a provider

Put a value in a shell provider when every page can use it and it changes rarely: the store, the theme, the language, the user. `AtomicProvider` carries the theme, and one [atom](../ui/atom.html), `IconButton`, reads it through `atomicContext`. A draft, a filter or an open panel belongs to a page.

A provider also has to draw its children at once. "We do not know the user yet" is a value to pass down, not a reason to wait.

When other teams deliver the pages, the shell becomes the host: it owns the router, the session and the design tokens. See [MFE](mfe.html).

### Caching it is a separate decision

No template registers a service worker. `src/sw.js` in `chota-wc-saga` is an empty file, and the Stencil config sets `serviceWorker: null`. Cache the shell when people open the app daily or need it offline. A page that is read once gains more from [SSG](ssg.html).

If you do cache it, two rules come first:

- **Nothing personal in it.** The cached copy is drawn before you know who is there.
- **HTML and scripts from the same build.** An old `index.html` asks for page chunks that the new deploy has deleted. Vite reports that as a `vite:preloadError` event.

Update strategies are covered in [PWA](pwa.html), and cache headers in [Protocol](protocol.html).

### What an agent gets wrong here

The shell collects code that was written for one page: a provider for one form's draft, a `useEffect` that loads one screen's data, a check such as `pathname !== "/checkout"` around the header. Each of them is right for the page in the request. The prompt did not say which other pages exist.

The existing test will not object. `App.test.jsx` in `chota-react-redux` looks for the text "Todo App". Remove `ConfigContainer` from `App.jsx` and that text is still there, while the dark theme has stopped working.

## Code Examples

### Basic Example: the shell across frameworks

This is all that surrounds the page in each template.

{::nomarkdown}<div class="code-tabs">{:/}

React
{% raw %}
```jsx
// templates/chota-react-redux/src/App.jsx
import { Provider } from "react-redux";
import HomePage from "./pages";
import store from "./state";
import ConfigContainer from "./containers/ConfigContainer";
import AtomicProvider from "./utils/providers/AtomicProvider";

import "chota/dist/chota.css"
import "./ui/theme.css";

const App = () => <HomePage />;

const RootApp = () => {
  return (
    <Provider store={store}>
      <AtomicProvider components={{}} modules={{}}>
        <ConfigContainer />
        <App />
      </AtomicProvider>
    </Provider>
  );
};

export default RootApp;
```
{% endraw %}

Angular
```ts
// templates/chota-angular-ngrx/src/app/app.config.ts
// ... imports
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    provideStore(reducers),
    provideEffects([TodoEffects]),
    { provide: ATOMIC_CONTEXT, useExisting: AtomicService },
    // ... devtools
    { provide: 'API_URL', useValue: environment.api },
  ],
};
```

```ts
// templates/chota-angular-ngrx/src/app/app.component.ts
// ... imports
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ConfigContainerComponent],
  template: `
    <app-config-container></app-config-container>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}
```

Vue
```ts
// templates/chota-vue-pinia/src/main.ts
// ...
import App from './App.vue'
import './ui/theme.css'

// ... $theme, a global property for the icons

app.use(createPinia()).mount('#app')
```

```vue
<!-- templates/chota-vue-pinia/src/App.vue -->
<template>
  <Layout>
    <config-container />
    <site-header-container />
    <todo-list-container />
    <todo-filters-container />
  </Layout>
</template>
```

Web Components
```html
<!-- templates/stencil-wc-saga/src/index.html -->
<!-- ... -->
    <link rel="stylesheet" href="./build/app.css" />
    <script type="module" src="./build/app.esm.js"></script>
  </head>
  <body>
    <todo-page></todo-page>
  </body>
</html>
```

{::nomarkdown}</div>{:/}

Three things to notice:

- **The state library shows.** `App.jsx` in `chota-react-zustand` is the same file without `Provider` and the store import. The web components import their store as a module, so they need no wrapper either.
- **Only Angular has a router.** Its `<router-outlet>` marks the line between shell and page. In Vue, `App.vue` is both.
- **Order carries meaning.** `AtomicProvider` reads the store, so it goes inside `Provider`. `theme.css` overrides Chota, so it comes second.

### Practical Example: a shell for more than one page

This is a new file, and it needs two things the templates lack. Install `react-error-boundary`. Give `Layout` the `header` region described in [Template](../ui/template.html), because the shipped one takes only `children` and would drop the header. The pages then no longer place one.

```jsx
// Shell.jsx: stays mounted while pages come and go
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import SiteHeaderContainer from "./containers/SiteHeaderContainer";
import Layout from "./ui/templates/Layout/Layout.component";
import Skeleton from "./ui/skeletons/Skeleton/Skeleton.component";

export default function Shell({ path, children }) {
  return (
    <Layout header={<SiteHeaderContainer />}>
      <ErrorBoundary
        resetKeys={[path]}
        fallback={<p role="alert">This page failed. Try another one.</p>}
      >
        <Suspense fallback={<Skeleton height="24px" />}>{children}</Suspense>
      </ErrorBoundary>
    </Layout>
  );
}
```

`resetKeys` clears the error when the path changes. Leave it out and the message stays on every page the user opens next. A page chunk that fails to download ends up in the same boundary.

With React Router, `path` is `useLocation().pathname` and `children` is `<Outlet />`. Errors thrown by a route's loader do not reach this boundary. They go to the closest route with an `ErrorBoundary`, so define one on the page routes too.

### Advanced Example: testing the shell

Each test takes something away from the page and expects the header to stay. The templates keep their todos in `localStorage`, so these tests are for an app with a real `/api`.

```js
// e2e/shell.spec.js
import { test, expect } from "@playwright/test";

test("paints while every request hangs", async ({ page }) => {
  await page.route("**/api/**", () => {}); // never answered
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
});

test("outlives a page that crashes", async ({ page }) => {
  await page.route("**/api/todos", (route) => route.fulfill({ json: [null] }));
  await page.goto("/");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
});

test("is the same node after navigation", async ({ page }) => {
  await page.goto("/");
  const header = await page.getByRole("banner").elementHandle();
  await page.getByRole("link", { name: "Archive" }).click();
  await expect(page).toHaveURL(/archive/);
  expect(await header.evaluate((node) => node.isConnected)).toBe(true);
});
```

The third one fails when each page draws its own header. Such a header looks identical, and it loses its open menu on every navigation.

## Context Engineering

The risky tasks for a shell are the ones about something else. So this context has two parts: a short rule that every task sees, and the files below for the rare task that is about the shell.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/App.jsx` and `src/index.jsx` | The order of providers and stylesheets that has to survive |
| The routes: `src/pages/`, or `src/app/app.routes.ts` in Angular | The pages that the change will reach |
| `src/state/config/config.initial.js` | What the header can draw before any request |
| `src/ui/templates/Layout/` | The frame and its regions. The shell fills them and draws no frame of its own |
| [`server-app-shell`](/skills/server-app-shell/SKILL.md) skill | Where the boundaries go |

**Leave out** the feature that made you open the shell. Write "so that the editor can keep drafts" and you get a shell shaped for the editor. Describe what every page gets, make that a task of its own, and merge it before the feature.

### A rule worth writing down

```markdown
## App shell (App.jsx, Shell.jsx, index.jsx)
- A feature task does not edit these files. If it seems to need that, stop and say why.
- Provider order: store, AtomicProvider, ConfigContainer, then the page.
- chota.css is imported before theme.css, in App.jsx. Never sort or move them.
- A provider renders its children on the first render. No early return while loading.
- ErrorBoundary and Suspense wrap the page, below the header.
- State that one page uses gets its provider in that page.
- No request for one page's data, and no branch on the current path.
- e2e/shell.spec.js passes without being edited.
```

### How to check the result

- **Waiting.** This prints nothing in the React templates that have an `App.jsx`. A session request is a fair reason for a line. An early return after it is not:

  ```bash
  grep -rnE "fetch\(|await |[lL]oading" src/App.jsx src/utils/providers
  ```

- **Imports.** `grep -hE "^import" src/App.jsx` prints seven lines in `chota-react-redux`: two providers, the store, one page, one container and two stylesheets. Ask about every new line, and compare the order.
- **Crash.** Repeat the `[null]` reload from above. The header has to stay, with a message below it.
- **The three tests.** They pass with the `Shell` on this page. Against a page that brings its own header and has no boundary, the second and third fail.

## Common Mistakes

### 1. A provider that waits
**Mistake:** Holding back the whole tree until the session is known.

```jsx
// ❌ BAD: no header and no page until the request answers
function SessionProvider({ children }) {
  const { user, isLoading } = useSession();
  if (isLoading) return <Loader />;
  return <SessionContext value={user}>{children}</SessionContext>;
}
```

```jsx
// ✅ GOOD: "pending" is a value, and one small component deals with it
function SessionProvider({ children }) {
  const session = useSession(); // { status, user }
  return <SessionContext value={session}>{children}</SessionContext>;
}

function UserMenuContainer() {
  const { status, user } = useContext(SessionContext);
  if (status === "pending") return <Skeleton width="80px" height="24px" />;
  return <UserMenu user={user} />;
}
```

**Why it matters:** The header needed a name, and every page paid for it. The problem also comes back later: when a refresh sets `isLoading` to true again, React unmounts every page. In a test, half a sentence typed into a field was gone afterwards.

### 2. One boundary around everything
**Mistake:** Adding error handling in the first place that works, outside the app.

```jsx
// ❌ BAD: index.jsx, as the only boundary
root.render(
  <ErrorBoundary fallback={<p role="alert">Something went wrong</p>}>
    <App />
  </ErrorBoundary>
);
```

```jsx
// ✅ GOOD: inside the shell, below the header
<Layout header={<SiteHeaderContainer />}>
  <ErrorBoundary resetKeys={[path]} fallback={<p role="alert">This page failed.</p>}>
    {children}
  </ErrorBoundary>
</Layout>
```

**Why it matters:** One broken page takes away the links to the working ones. Reloading may not help either, because the bad record is still stored. The outer boundary is worth having as a last resort, next to the inner one.

### 3. Mounting a page's provider at the root
**Mistake:** Reading "must be used within DraftProvider" as "wrap the app".

{% raw %}

```jsx
// ❌ BAD: App.jsx gains a wrapper with every feature
<AtomicProvider components={{}} modules={{}}>
  <DraftProvider>
    <App />
  </DraftProvider>
</AtomicProvider>
```

{% endraw %}

```jsx
// ✅ GOOD: the page that edits drafts provides them
export default function EditorPage() {
  return (
    <DraftProvider>
      <EditorContainer />
    </DraftProvider>
  );
}
```

**Why it matters:** The error says a parent is missing and not which one, and the root is the parent that always works. But now the draft lives as long as the tab. Leave the editor, open another document, and the old draft is waiting there.

### 4. Tidying the imports
**Mistake:** Moving the stylesheets while cleaning up, because their order looks accidental.

```jsx
// ❌ BAD: index.jsx. App.jsx still imports chota.css, which now loads last
import "./ui/theme.css";
import App from "./App";
```

```jsx
// ✅ GOOD: App.jsx, with the reason next to the lines
// theme.css overrides chota.css, so it comes second
import "chota/dist/chota.css";
import "./ui/theme.css";
```

**Why it matters:** Both files set the same custom properties on `:root`, and the last one wins. With the bad version, primary buttons in `chota-react-redux` turn from blue `#3b48a6` to Chota's green `#14854f`. There is no error. Providers in the wrong order are safer in that respect: `AtomicProvider` outside `Provider` crashes at once.

## Quick Quiz

{% include quiz.html id="app-shell-1"
   question="A new page fails with &quot;useDraft must be used within DraftProvider&quot;. Where do you mount the provider?"
   options="A|In <code>App.jsx</code>, so that the error cannot come back on any page;;B|In the page that edits drafts;;C|In <code>Layout</code>, around the main region"
   correct="B"
   explanation="Only one page uses drafts, so the draft should start and end with that page. At the root it outlives the page, and Layout would have to know what a draft is." %}

{% include quiz.html id="app-shell-2"
   question="The session request takes two seconds. What should the header show in that time?"
   options="A|Nothing, because the shell waits for the user;;B|The signed-out version, until the answer arrives;;C|Everything it has, and a placeholder for the user menu;;D|The name from the last visit, out of the service worker's cache"
   correct="C"
   explanation="The shell draws without data, and a placeholder says that something is not known yet. The signed-out version is a wrong answer that flickers, and a cached name may belong to somebody else." %}

{% include quiz.html id="app-shell-3"
   question="The only error boundary is in <code>index.jsx</code>, around <code>App</code>. One todo arrives as null and its row throws. What is on screen?"
   options="A|The fallback message and nothing else;;B|The header, and the message where the list was;;C|Everything except the broken row;;D|A blank page"
   correct="A"
   explanation="React replaces all children of the closest boundary, and here that is the whole app. Move the boundary below the header and only the page is replaced." %}

{% include quiz.html id="app-shell-4"
   question="You asked an agent to add an archive page. Which file in the diff do you ask about first?"
   options="A|<code>ArchivePage.jsx</code>;;B|<code>ArchiveListContainer.jsx</code>;;C|The route table;;D|<code>AtomicProvider.jsx</code>"
   correct="D"
   explanation="The first three are what a new page consists of. The provider wraps every page, so a change to it reaches screens that the request never mentioned." %}

{% include quiz.html id="app-shell-5"
   question="After a cleanup of <code>App.jsx</code>, <code>App.test.jsx</code> still passes. What does that tell you?"
   options="A|The shell still works, because the test renders all of it;;B|The title is still drawn. Colours and dark mode may be broken;;C|The providers and stylesheets are in the right order"
   correct="B"
   explanation="The test looks for one text. It would notice a missing store, because that crashes. It cannot notice swapped stylesheets or a deleted ConfigContainer." %}

## References

- [Making Navigations Instant in v0](https://nextjs.org/blog/making-v0-navigations-instant), Next.js, August 2026: an agent moves data access below a `Suspense` boundary and out of the root layout, starting each fix from a failing test
- [Optimizing the static shell](https://nextjs.org/docs/app/guides/optimizing-the-static-shell), Next.js documentation, updated November 2026: where to place the boundaries, with before and after code
- [Service workers and the application shell model](https://developer.chrome.com/docs/workbox/app-shell-model), Chrome for Developers: the original meaning, and when it fits
- [Specifying what goes into the shell](https://react.dev/reference/react-dom/server/renderToPipeableStream#specifying-what-goes-into-the-shell), React documentation: also covers an error inside the shell
- [Catching rendering errors with an Error Boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary), React documentation
- [App shell pattern](https://angular.dev/ecosystem/service-workers/app-shell), Angular documentation: rendering the shell at build time
- [Page](page.html): what goes inside the shell
- [Router](router.html): the table that decides which page that is
