---
title: "Progressive web apps: the service worker is the hard part"
slug: progressive-web-apps-and-service-workers
date: 2026-07-16
layout: post
author: The Elegant team
category: architecture
tags: [server, pwa, offline, caching]
description: 'A PWA is a website that behaves like an installed app — offline, installable, fast on repeat visits. A manifest makes it installable. The rest comes from a service worker sitting between your page and the network.'
cover: /assets/img/diagrams/server-system-diagram.png
reading_minutes: 5
related_practice: [offline-first-list, cache-headers-basics]
---

A progressive web app is a website that behaves like an installed app — it works
offline, it can be added to the home screen, and it loads instantly on repeat visits.
That sounds like a big pile of technology, and it comes from two pieces. A
**manifest**, a small JSON file, makes the site installable. A **service worker** does
the rest: it is a script the browser runs in the background, sitting between your page
and the network. It can intercept every request your app makes and
decide whether to answer from a cache, from the network, or from a mix — which is what
makes offline and instant loads possible. It is also the piece that can go wrong,
because it stays on the device after your next deploy.

<figure class="blog-figure" data-blog-diagram>
<svg viewBox="0 0 640 180" role="img" aria-labelledby="pw-t pw-d" class="blog-figure__svg">
  <title id="pw-t">A service worker intercepts requests and answers from cache or network</title>
  <desc id="pw-d">The page makes a request; the service worker intercepts it and either serves a cached response instantly or falls through to the network, updating the cache.</desc>
  <rect x="30" y="75" width="90" height="40" rx="6" fill="#f3f6fa" stroke="#155799" stroke-width="2"/><text x="75" y="99" text-anchor="middle" fill="#155799" font-size="10">page</text>
  <path d="M120 95 L180 95" stroke="#819198" stroke-width="2" marker-end="url(#pw-a)"/><text x="150" y="87" text-anchor="middle" fill="#819198" font-size="8">fetch</text>
  <rect x="180" y="72" width="130" height="46" rx="8" fill="#fff4ec" stroke="#fe854c" stroke-width="2.5"/><text x="245" y="92" text-anchor="middle" fill="#c2571a" font-size="10" font-weight="700">service worker</text><text x="245" y="108" text-anchor="middle" fill="#819198" font-size="8">intercepts every request</text>
  <path d="M310 82 L400 55" stroke="#157878" stroke-width="2" marker-end="url(#pw-a)"/><text x="355" y="55" fill="#157878" font-size="8">cache hit → instant</text>
  <path d="M310 108 L400 135" stroke="#819198" stroke-width="2" marker-end="url(#pw-a)"/><text x="360" y="140" fill="#819198" font-size="8">miss → network</text>
  <rect x="400" y="40" width="100" height="30" rx="5" fill="#e8f0f8" stroke="#157878"/><text x="450" y="59" text-anchor="middle" fill="#157878" font-size="9">cache</text>
  <rect x="400" y="120" width="100" height="30" rx="5" fill="#f3f6fa" stroke="#155799"/><text x="450" y="139" text-anchor="middle" fill="#155799" font-size="9">network</text>
  <defs><marker id="pw-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#819198"/></marker></defs>
</svg>
<figcaption>Every request passes through the service worker, which can answer from cache (instant, offline-capable) or fall through to the network — the interception is the whole mechanism.</figcaption>
</figure>

## Register it, then intercept fetches

A service worker is registered once, installs, and from then on the browser routes the
page's requests through its `fetch` handler. That handler is where offline and speed
come from — you decide what each request returns. Start with page loads:

```js
// page: register the worker once
navigator.serviceWorker.register("/sw.js");

// sw.js: a page load asks the network first, and falls back to the last copy
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(networkFirst(e.request));
});

async function networkFirst(request) {
  const cache = await caches.open("pages");
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) ?? Response.error();   // offline
  }
}
```

Without a network, the user gets the last copy of that page instead of an error. With one,
they get the HTML of the current deploy.

## Strategy per request type

"Cache first" is not right for everything, and the power of the service worker is
choosing a strategy *per resource*. HTML is network first, because it names the scripts
of the current build. (The other safe design is to precache the whole build as one
unit.) Files with a hash in their name never change, so they are cache first. API
reads and personal data go to the network, because a cache is keyed by URL and not by who
asked:

```js
// pick a strategy by request type — not one policy for everything
self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  if (request.mode === "navigate") e.respondWith(networkFirst(request));
  else if (url.pathname.startsWith("/assets/")) e.respondWith(cacheFirst(request));
  // anything else, the API included, goes to the network as usual
});
```

Data that has to be there offline is not a cache entry. It belongs in IndexedDB, with a
queue of the changes that still have to be sent.

`cacheFirst` is the reverse of `networkFirst`: it answers from the cache, and fetches and
stores what is missing.

This per-type control, and an answer when the network is gone, is what a plain HTTP
cache cannot give you. It is why the service worker, not the manifest, needs the care.

## The manifest and the honest caveats

Installing is lightweight by comparison, and it needs no worker. A **web app manifest** (a JSON file
with the app's name, icons, and theme) is what enables "add to home screen" and a
standalone, app-like window — real, but small next to the service worker. And two
caveats keep you honest: a service worker requires HTTPS (it can rewrite responses, so
the browser demands a secure origin), and updates are a real hazard. A new
worker waits until every tab of the old one has closed. So show a "new version" button,
call `skipWaiting()` when the user presses it, and delete the old caches when the new
worker activates. If you precache, let the build write the list of files. Get the
per-type strategies right, add a manifest, mind the updates, and an ordinary website
becomes installable, offline-capable, and fast on return. The offline-first-list and cache-headers
exercises build the caching decisions the service worker depends on.
