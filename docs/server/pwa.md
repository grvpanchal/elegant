---
title: Progressive Web App
layout: doc
slug: pwa
reviewed: 2026-12-24
---

# Progressive Web App

> - A manifest makes a site installable, a service worker makes it work offline
> - The worker already on the device decides what your next deploy may show
> - One caching rule per kind of request, one file list written by the build

## Key Insight

A Progressive Web App (PWA) is a website that can be installed like an app, and that can use a service worker to keep working without a network. The manifest does the first job. It is a small JSON file, and you fix a mistake in it with the next deploy.

The service worker does the second job, and nothing else you ship behaves like it. It is a script that stays on the user's device and answers the page's requests, including the request for your HTML. A wrong caching rule can therefore outlive the deploy that fixes it. Decide what may be cached, and how an update takes over, before anyone writes the worker.

## Detailed Description

### Installing and working offline are separate jobs

**Installing** needs a manifest. Chromium browsers ask for a name, a 192px and a 512px icon, a `start_url`, a `display` mode and HTTPS. Chrome [stopped asking for a service worker](https://developer.chrome.com/blog/update-install-criteria), and it ignores empty `fetch` handlers. Safari asks for nothing: from iOS 26, every site added to the Home Screen opens as a web app by default.

**Working offline** needs a service worker. It sits between the page and the network, receives a `fetch` event for each request, and answers from a cache or from the network. It also needs HTTPS, or localhost.

You can have one without the other. The `chota-react-*` templates pass Chromium's install check today, and they contain no worker at all.

### Where the two files live

Both belong to the whole app, beside the [index file](index-file.html), and never to a component. The manifest sits in `public/` and is linked from the head. The worker must be served from the root of the app, because by default it controls only its own folder and what is below it.

`chota-wc-saga` shows the trap. It has a `src/sw.js`, but the file is empty, nothing registers it, and the Vite build does not publish it. Registered in development, it would control `/src/`, where there is no page. Treat that file as missing, not as a starting point.

### Each kind of request needs its own rule

| Request | Answer from | Because |
| --- | --- | --- |
| HTML | The precached build, or network first | It names the hashed files |
| `/assets/*` with a hash | Cache first | The content never changes under that name |
| Images without a hash | Cache, then refresh it (stale-while-revalidate) | One old view does no harm |
| API reads | Network. Network first only for public data that may be old | The user may act on a stale answer |
| Writes, sign-in, personal data | Network only | They must never be replayed or shared |

The first two rows are one decision. A Vite build names each script after its content, so only `index.html` knows the current names, and a deploy usually removes the old files. Old HTML without its old scripts is a blank page.

That leaves two safe designs. Precache the whole build as one unit, so old HTML always finds its own scripts. Or fetch HTML from the network first and cache only hashed files, which works offline from the second visit instead of the first.

Data that must survive offline is not a cache entry. It belongs in IndexedDB with a queue of pending changes, as in the [offline-first list](../practice/offline-first-list.html) question.

### Updates wait, on purpose

When the user opens a page, the browser fetches `sw.js` again and compares the bytes. If they changed, the new worker installs beside the old one and then waits until every tab of the old one has closed. A reload does not end the wait.

The wait protects open pages, whose scripts are still in the old cache. `skipWaiting()` ends it at once. So show a button when a new version is waiting, and call `skipWaiting()` when the user presses it.

When the new worker activates, it has to delete the old cache. `caches.match()` looks through the oldest cache first, so a forgotten one keeps answering with the old files.

### Let the build write the worker

Only the build knows the file names, so let it produce the list. You keep the decisions: the rules above, the update button, and the way out if a bad worker ships.

| Template | What writes the worker | Update signal |
| --- | --- | --- |
| React, Vue, Lit | [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/guide/prompt-for-update.html) | `needRefresh` |
| Angular | `ng add @angular/pwa` | `SwUpdate.versionUpdates` |
| Stencil | `serviceWorker` in `stencil.config.ts`, now `null` | `swUpdate` on `window` |

The precache list covers your own build and nothing else. The Vue and Lit templates link their base stylesheet, chota, from unpkg, so offline they would lose those styles. Import the npm package first, as the `chota-react-*` templates do; the Vue template has to install it.

### Extras, each with a catch

- **Background Sync** lets the worker resend queued work after the tab closes. Only Chromium has it, so keep a retry in the page.
- **Push** sends a message from your server, signed with a VAPID key, and the worker shows it. On an iPhone it works only for an app on the Home Screen.
- **An install button** can use `beforeinstallprompt`, or the experimental `navigator.install()` from Chrome 158. Both are Chromium only. On an iPhone, people use the Share menu.
- **Storage is not permanent.** Safari deletes a site's script-created data after seven days of browser use without a tap or click there.

### What an agent gets wrong here

Ask to "make this app a PWA" and you tend to get the tutorial worker: a cache named `v1`, a typed list of files, cache first for every request, and `skipWaiting()` in `install`. It passes a demo, because a demo has one visit and no second deploy.

Two facts were missing. The agent saw `src/` and not the build output, so its list names files the build never writes. And nobody told it what should happen to a page that is open while version two arrives.

## Code Examples

### Basic Example: the half the templates already have

The four `chota-react-*` templates link a manifest and ship it from `public/`. These two files are enough to install the app.

```html
<!-- templates/chota-react-saga/index.html -->
<!-- ... -->
    <meta name="theme-color" content="#000000" />
    <!-- ... -->
    <link rel="apple-touch-icon" href="/logo192.png" />
    <link rel="manifest" href="/manifest.json" />
```

```jsonc
// templates/chota-react-saga/public/manifest.json
{
  "short_name": "React App",
  "name": "Create React App Sample",
  "icons": [
    // ...
    {
      "src": "logo192.png",
      "type": "image/png",
      "sizes": "192x192"
    },
    {
      "src": "logo512.png",
      "type": "image/png",
      "sizes": "512x512"
    }
  ],
  "start_url": ".",
  "display": "standalone",
  "theme_color": "#000000",
  "background_color": "#ffffff"
}
```

They are also enough to install it under the wrong name. Change both names and the colours in your copy. Add an `id`, so that a later change of `start_url` does not make it a different app. Add one icon with `"purpose": "maskable"` and space around the logo, or Android draws yours small on a white disc.

### Advanced Example: a generated worker with an update button

No template has this yet. After `npm install -D vite-plugin-pwa`, the config holds your decisions, and the plugin writes `sw.js` from the files of each build.

```js
// vite.config.js of chota-react-saga, with the plugin added
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // a new version waits for the user
      manifest: false, // keep public/manifest.json
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png}'],
        // Every other page load gets index.html, so exclude server routes.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  base: './',
  // ...
});
```

The signal that an update is waiting is state from outside the UI, so a [container](container.html) reads it. That container sits next to `ConfigContainer` in `App.jsx`, and the button stays an ordinary atom.

```jsx
// UpdateContainer.jsx, a new file in src/containers
import { useRegisterSW } from "virtual:pwa-register/react";
import Button from "../ui/atoms/Button/Button.component";

export default function UpdateContainer() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div role="status">
      {needRefresh && (
        <Button className="button primary" onClick={() => updateServiceWorker()}>
          New version ready. Reload
        </Button>
      )}
    </div>
  );
}
```

## Context Engineering

Most of what the worker depends on is not in `src/`. It is in the build output, and in decisions that only you can make.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The file list of a finished build | The real, hashed names. Without it the precache list is a guess |
| `vite.config.js` | `base`, `outDir` and the port decide the worker's URL and scope |
| `index.html` and `public/manifest.json` | What is linked already, and which names are still placeholders |
| Your table of requests and rules | Only you know which answers may be old and which are personal |
| [`server-pwa`](/skills/server-pwa/SKILL.md) skill | The update flow and the way out, loaded when a worker is open |

**Leave out** the components, the containers and the store. A worker sees URLs, not components. Delete the empty `src/sw.js` from your copy of `chota-wc-saga` as well, or an agent will fill in a file that never ships.

### A rule worth writing down

```markdown
## Service worker (one per app, served as /sw.js)
- The build writes the precache list. Never type a file name into it.
- The URL stays /sw.js: no hash and no version in the name.
- HTML is precached with its scripts, or it is network first.
- Never cache a write, /api/auth, or an answer that differs per user.
- skipWaiting() runs only after the user accepts the update.
- Register in production builds only. Our React, Lit and Stencil dev servers share localhost:3000.
- To remove the worker, ship one that clears the caches and unregisters.
```

The port matters because a worker belongs to an origin, not to a project. Register one from a React template in development, and it also answers for the Lit template when that runs next.

### How to check the result

- **Does it ship?** In `chota-wc-saga`, `npx vite build` writes `index.html` and one file in `dist/assets/`. There is no `sw.js`, although the source has one. After your change, `ls dist/sw.js` has to find it.
- **Who registers it?** `grep -rlE "serviceWorker|[rR]egisterSW" src index.html` prints nothing in any of the Vite templates today. Afterwards it should name one file.
- **Two deploys.** Build, serve and open the app. Change a visible word, build again, and serve on the same port. After one reload the button must appear, the old page must still open a lazy route, and one press must show the new word.
- **Offline.** After one visit, tick Offline in the DevTools Network panel and reload. The app must draw. Do not ask for a Lighthouse PWA score, because Chrome removed that category.

## Common Mistakes

### 1. One rule for every request
**Mistake:** Answering everything from the cache, the HTML included.

```js
// ❌ BAD: the first HTML this device saw is the last
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((hit) => hit ?? fetch(event.request))
  );
});
```

```js
// ✅ GOOD: fresh HTML names the current files, and hashed files never change
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  if (request.mode === "navigate") event.respondWith(networkFirst(request));
  else if (url.pathname.startsWith("/assets/")) event.respondWith(cacheFirst(request));
  // Anything else, the API included, goes to the network as usual.
});
```

**Why it matters:** In a test in Chromium 159, a new build went out while `sw.js` stayed the same. Five reloads and a new tab later, the worker still served the old HTML. The script it named was gone from the server, so the page was blank.

### 2. Typing the precache list
**Mistake:** Listing the files a build usually has.

```js
// ❌ BAD: Vite never writes these two files
const FILES = ["/", "/static/js/main.js", "/styles.css"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open("app-v1").then((cache) => cache.addAll(FILES)));
});
```

```js
// ✅ GOOD: with strategies: 'injectManifest', the build fills in the list
import { precacheAndRoute } from "workbox-precaching";

precacheAndRoute(self.__WB_MANIFEST);
```

**Why it matters:** One missing file fails the whole install, and it fails quietly: `register()` still resolves, so your `catch` never runs. A server that answers unknown paths with `index.html` is worse. The install succeeds, and your HTML is stored as `/styles.css`.

### 3. Taking over a page that is still open
**Mistake:** Calling `skipWaiting()` in `install`, with a cleanup in `activate`.

```js
// ❌ BAD: the old cache is deleted under a page that still uses it
self.addEventListener("install", () => self.skipWaiting());
```

```js
// ✅ GOOD: the page sends this after the user presses the button
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
```

**Why it matters:** The open page is version one, and its lazy chunks are now in neither the cache nor the server. The next route the user opens fails with "Failed to fetch dynamically imported module". A forced reload is no better when a form is half filled in.

### 4. Caching an answer that belongs to one user
**Mistake:** Storing API reads so that the app "works offline".

```js
// ❌ BAD: the cache is keyed by URL, not by who asked
if (url.pathname.startsWith("/api/")) {
  event.respondWith(networkFirst(request));
}
```

```js
// ✅ GOOD: only answers that are the same for everyone
if (url.pathname === "/api/categories") {
  event.respondWith(networkFirst(request));
}
```

**Why it matters:** Signing out clears the [session](session.html), not the caches. On a shared device, the next person who goes offline can be shown the previous person's data, even when the new request carries a different token.

### 5. Deleting the worker to get rid of it
**Mistake:** Removing `sw.js` and its registration from the repository.

```bash
# ❌ BAD: the server now answers 404, and the old worker stays
git rm public/sw.js
```

```js
// ✅ GOOD: public/sw.js, at the same URL, for as long as old visitors may return
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) await caches.delete(name);
    await self.registration.unregister();
    for (const tab of await clients.matchAll({ type: "window" })) tab.navigate(tab.url);
  })());
});
```

**Why it matters:** A browser that gets a 404 keeps the worker it has, old cache and all. Only a changed script at the same URL replaces it. With `vite-plugin-pwa`, the option is `selfDestroying: true`.

## Quick Quiz

{% include quiz.html id="pwa-1"
   question="Users report the old version after a deploy, even in a new tab. The worker answers every request from its cache, and <code>sw.js</code> did not change. What reaches them?"
   options="A|A shorter <code>Cache-Control</code> time on the HTML;;B|A changed <code>sw.js</code> at the same URL;;C|Removing <code>sw.js</code> from the server;;D|A new hash in the script file names"
   correct="B"
   explanation="The browser compares <code>sw.js</code> byte for byte, so a changed file is the one thing that gets past the old worker. The HTML never reaches the network, so its headers and its new script names are not seen. A 404 leaves the old worker in place." %}

{% include quiz.html id="pwa-2"
   question="Your team wants the app on people's home screens. Offline use is not a goal. What do you add?"
   options="A|A manifest with a name, icons, <code>start_url</code> and <code>display</code>;;B|A manifest and a service worker with an empty <code>fetch</code> handler;;C|A service worker that precaches the build, and an install button"
   correct="A"
   explanation="Chromium and Safari install an app that has no worker, and Chrome ignores an empty handler. A worker you do not need is one more thing that can serve an old version." %}

{% include quiz.html id="pwa-3"
   question="An agent will set up precaching for a Vite app. Which context prevents the most likely bug?"
   options="A|The component and container folders;;B|A finished service worker from another project;;C|The file list of a real build, and <code>vite.config.js</code>;;D|The store and the API client"
   correct="C"
   explanation="The file names carry hashes that exist only in the build output. Seen from <code>src/</code>, any list is a guess, and one wrong name stops the worker from installing. A worker from another project brings that project's names." %}

{% include quiz.html id="pwa-4"
   question="A new worker has installed while someone is halfway through a form. What should happen?"
   options="A|It takes over at once and reloads the page;;B|It takes over at once, and the page stays open;;C|It deletes the old cache, then waits;;D|It waits, and the page offers a reload button"
   correct="D"
   explanation="Waiting keeps the open page and its scripts on the same version. Taking over without a reload leaves old code asking for files that are gone, and a forced reload loses the form." %}

{% include quiz.html id="pwa-5"
   question="A generated worker loads the app offline on the first try. Which check is most likely to show what is wrong with it?"
   options="A|Installing the app on a phone;;B|Two builds served one after the other on the same port;;C|Running the unit tests again;;D|Reloading offline a second time"
   correct="B"
   explanation="Most worker bugs concern the change from one version to the next: stale HTML, missing chunks, an update that never arrives. A single build cannot show any of them." %}

## References

- [Service Workers](https://w3c.github.io/ServiceWorker/), W3C: the specification of install, waiting and activation
- [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), MDN, updated December 2026: what each browser asks for
- [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), WebKit, September 2025: every site can be a web app on iOS
- [Caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching), MDN, updated June 2025: the strategies, with code
- [The service worker lifecycle](https://web.dev/articles/service-worker-lifecycle), web.dev: why the new worker waits
- [Removing buggy service workers](https://developer.chrome.com/docs/workbox/remove-buggy-service-workers), Chrome for Developers
- [App shell](app-shell.html): the part of the page that is worth precaching
- [Index file](index-file.html): where the manifest is linked