---
name: server-pwa
description: Progressive Web Apps — web app manifest fields and icon sizes, service-worker lifecycle (register/install/wait/activate/fetch) with `skipWaiting` and an update prompt, cache strategies (cache-first, network-first, stale-while-revalidate), offline fallbacks and cache trimming, Background Sync via IndexedDB, Push + Notifications with VAPID, `beforeinstallprompt`, and the PRPL pattern. Use when making a site installable, adding or debugging a service worker, choosing a cache strategy, or shipping offline/push behaviour.
when_to_use: Writing or reviewing a `manifest.json`/`manifest.webmanifest`; registering or versioning a service worker; picking a cache strategy per resource type; adding an offline fallback page; queueing offline form submissions with Background Sync; wiring web push with VAPID keys; building a custom install button; diagnosing why the install prompt never fires or why users are stuck on a stale worker.
paths:
  - "**/manifest.{json,webmanifest}"
  - "**/{sw,service-worker,serviceWorker}.{js,ts}"
  - "**/workbox-config.{js,cjs,mjs}"
---

# Progressive Web App

## What is a PWA?

A Progressive Web App is an ordinary website that adds three things: a **service worker** (a background script acting as a programmable network proxy), a **web app manifest** (JSON describing name, icons, `start_url`, `display`), and **HTTPS** (required for both). The manifest alone is enough to install the app; the worker adds offline support and push notifications.

## Key Principles

1. **The Service Worker Is a Proxy, Not a Cache**: It intercepts every `fetch` and *decides* the response — cache, network, a race between them, or a synthesised fallback. The Cache Storage API is just its backing store.

2. **Lifecycle Governs Updates**: Register → install (pre-cache) → activate (purge old caches) → fetch. Any byte change in `sw.js` installs a new worker, which waits until every controlled tab closes; a reload is not enough. `skipWaiting()` ends the wait, so call it only after the user accepts. `caches.match()` searches the oldest cache first, so one that is not purged keeps answering.

3. **Strategy Follows Content Type**: Hashed immutable assets want cache-first. HTML names those assets, so precache both from one build or fetch HTML network-first. Unhashed images want stale-while-revalidate. API reads go to the network, or network-first when an old answer is harmless. Writes, credentials and per-user answers are network-only.

4. **Installability Is the Manifest**: HTTPS and a manifest with `name` or `short_name`, `start_url`, `display` and 192px+512px icons. Chromium no longer asks for a service worker, and Safari on iOS 26 asks for nothing. `beforeinstallprompt` is Chromium only.

## Best Practices

✅ **DO**:
- Let the build write the precache list, and delete non-current caches on `activate`
- Keep the worker's URL fixed at the app root; register it in production builds only
- Match a strategy to each request type in one `fetch` handler that dispatches by URL/destination
- Pre-cache an `offline.html` and a placeholder image during `install`
- Bound every runtime cache with a size cap or timestamp expiry
- Provide a separate maskable 512px icon and honest `theme_color`/`background_color`
- Defer `beforeinstallprompt` and surface your own install button

❌ **DON'T**:
- Cache API responses in the same bucket as the app shell
- Let a runtime cache grow unbounded — it fills device storage
- Cache authenticated or personalised responses
- Call `skipWaiting()` in `install`: the open page loses its lazy chunks
- Delete `sw.js` to remove a worker: a 404 keeps the old one. Ship one that clears the caches and unregisters
- Ship a stock manifest with placeholder names and no maskable icons
- Assume Background Sync or Push exist — feature-detect and degrade

## Code Patterns

### Web App Manifest

```json
{
  "name": "Elegant Todo",
  "short_name": "Todo",
  "description": "Offline-capable todo app",
  "start_url": ".",
  "scope": "/",
  "display": "standalone",
  "theme_color": "#000000",
  "background_color": "#ffffff",
  "icons": [
    { "src": "favicon.ico", "sizes": "64x64 32x32 16x16", "type": "image/x-icon" },
    { "src": "logo192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "logo512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "maskable512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Link it from the host document alongside the iOS affordances:

```html
<link rel="manifest" href="/manifest.json" />
<link rel="apple-touch-icon" href="/logo192.png" />
<meta name="theme-color" content="#000000" />
```

### Lifecycle and Cache Versioning

```javascript
// sw.js, built by vite-plugin-pwa with strategies: 'injectManifest'
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);   // the build fills in the list

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();   // sent after the user accepts
});
```

### Strategy Dispatch

```javascript
// The other safe design: HTML is not precached, so it comes from the network first
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') return event.respondWith(networkFirst(request, 'pages-v1'));
  if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(request));   // hashed
  if (request.destination === 'image') event.respondWith(staleWhileRevalidate(request));
  // the API and everything else: the network, as if there were no worker
});

async function networkFirst(request, name, timeout = 3000) {
  const cache = await caches.open(name);
  try {
    const res = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeout)),
    ]);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    return (await cache.match(request)) ?? (await caches.match('/offline.html')) ?? Response.error();
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open('images-v1');
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then((res) => { if (res.ok) cache.put(request, res.clone()); return res; })
    .catch(() => Response.error());
  return cached ?? fresh;
}
```

### Background Sync and Push

```javascript
// Page: queue offline, then ask the browser to replay
async function submit(data) {
  try { return await fetch('/api/submit', { method: 'POST', body: JSON.stringify(data) }); }
  catch { await queueInIndexedDB(data); }   // navigator.onLine can be true without a connection
  const reg = await navigator.serviceWorker.ready;
  if ('sync' in reg) await reg.sync.register('sync-forms');   // Chromium only: also retry in the page
}

// sw.js: replay on reconnect, then show what arrived by push
self.addEventListener('sync', (e) => {
  if (e.tag === 'sync-forms') e.waitUntil(drainQueue());
});

self.addEventListener('push', (e) => {
  const { title = 'Update', body = '', url = '/' } = e.data?.json() ?? {};
  e.waitUntil(self.registration.showNotification(title, { body, icon: '/logo192.png', data: { url } }));
});
```

Push is transport (server → worker, authenticated with a VAPID key pair); the Notifications API is the UI. Either can be used without the other.

### Custom Install Prompt

```javascript
let deferred;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();          // suppress the browser's own mini-infobar
  deferred = event;
  installButton.hidden = false;    // surface your own affordance
});

installButton.addEventListener('click', async () => {
  deferred?.prompt();
  await deferred?.userChoice;
  deferred = null;
  installButton.hidden = true;
});
```

Load order follows **PRPL**: *preload* critical resources (`<link rel="preload">`, inlined critical CSS), *render* the initial route immediately, *pre-cache* remaining routes in the worker's `install`, *lazy-load* the rest via `import()` per route.

### In the elegant templates

The four `chota-react-*` templates are **installable but not offline-capable**. Each ships `public/manifest.json` with `start_url: "."`, `display: "standalone"` and 192px/512px icons, linked from `index.html`, and that passes Chromium's install check. The names are placeholders (`short_name: "React App"`, `name: "Create React App Sample"`), so replace them and add a maskable icon. **No template registers a service worker**: `chota-wc-saga/src/sw.js` is empty, unregistered and not part of the build, and `stencil-wc-saga` sets `serviceWorker: null`. To add one, use `vite-plugin-pwa` with `registerType: 'prompt'` and show the update button from a container beside `ConfigContainer`. The templates share `localhost:3000`, so a worker registered in development also answers for the next project. `vite.config.js` sets `base: './'`, and a worker's `scope` follows its own path, so verify registration when the build is hosted from a subdirectory.

## Related Terminologies

- **App Shell** (Server) - The pre-cached skeleton a PWA paints instantly
- **Index File** (Server) - Host document links the manifest and registers the worker
- **Skeleton** (UI) - Shown while cached shell awaits data
- **SEO** (Server) - Installability and Core Web Vitals overlap on Page Experience
- **Images** (Server) - Icon sizes and cache-first image strategy

## Quality Gates

- [ ] Served over HTTPS with a valid manifest (name, `start_url`, `display`, 192+512 icons)
- [ ] Manifest values customised per app — no framework placeholder names
- [ ] `sw.js` is in the build output (`ls dist/sw.js`), registered in one place; old caches deleted on `activate`
- [ ] Two builds served in turn on one port: after one reload the update button shows, the old page still opens a lazy route, and accepting shows the new version
- [ ] A distinct strategy per resource type (assets vs API vs navigation)
- [ ] Offline fallback page pre-cached and reachable
- [ ] Runtime caches size-capped or expiring; no cached mutations or personalised responses

**Source**: `/docs/server/pwa.md`
