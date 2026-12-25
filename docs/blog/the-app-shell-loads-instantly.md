---
title: "The app shell: load the frame instantly, fill it after"
layout: post
slug: the-app-shell-loads-instantly
date: 2026-08-17
author: The Elegant team
category: architecture
tags: [server, performance, pwa, caching]
description: 'The app shell is the frame every page shares — header, navigation, loading and error boundaries — drawn before any data arrives. Caching it with a service worker is a second decision, for apps people open daily or need offline.'
cover: /assets/img/diagrams/server-system-diagram.png
reading_minutes: 6
related_practice: [offline-first-list, cache-headers-basics, skeleton-list]
---

The app shell is the *frame* that every page of your app shares — the navigation, the
layout, the header, and the loading and error boundaries around the page. It can draw
**before any data arrives**, so the user has visible structure while the content is
still on its way. Many guides use the same name for that frame *cached by a service
worker*. This is a second decision, and it is the pattern behind apps that feel
native: open them again and you immediately see the familiar interface, not a blank
white page, because the frame came from cache and only the data had to travel.

<figure class="blog-figure" data-blog-diagram>
<svg viewBox="0 0 640 200" role="img" aria-labelledby="as-t as-d" class="blog-figure__svg">
  <title id="as-t">The cached shell paints the frame instantly; content fills the main region after</title>
  <desc id="as-d">A browser frame with a header and sidebar labelled shell from cache, painted instantly, and a main content area labelled fetched after, filled from the network.</desc>
  <rect x="120" y="30" width="400" height="150" rx="8" fill="none" stroke="#155799" stroke-width="2"/>
  <rect x="120" y="30" width="400" height="34" rx="8" fill="#e8f0f8" stroke="#157878" stroke-width="2"/><text x="320" y="52" text-anchor="middle" fill="#157878" font-size="10">header (shell, from cache)</text>
  <rect x="120" y="64" width="110" height="116" fill="#e8f0f8" stroke="#157878" stroke-width="2"/><text x="175" y="126" text-anchor="middle" fill="#157878" font-size="10">nav</text>
  <rect x="230" y="64" width="290" height="116" fill="#fff4ec" stroke="#fe854c" stroke-width="2.5" stroke-dasharray="5 4"/><text x="375" y="118" text-anchor="middle" fill="#c2571a" font-size="11">content</text><text x="375" y="136" text-anchor="middle" fill="#819198" font-size="9">fetched after</text>
  <text x="70" y="52" fill="#157878" font-size="9" text-anchor="middle">instant</text><path d="M75 60 L118 55" stroke="#157878" stroke-width="1.5" marker-end="url(#as-a)"/>
  <defs><marker id="as-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#157878"/></marker></defs>
</svg>
<figcaption>The teal frame is the cached shell and paints on open. Only the orange content region waits on the network — so the app never looks blank.</figcaption>
</figure>

## Cache the shell with a service worker

Keep everything personal out of the shell and it is the same for every user, so a
service worker can serve it without hitting the network. Its HTML names the hashed
scripts of one build, so the HTML and the scripts are cached together, as one unit.
Only the build knows those names, so let it write the list:

```js
// sw.js, with vite-plugin-pwa and strategies: "injectManifest"
import { createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

precacheAndRoute(self.__WB_MANIFEST);   // the build fills in the files

// every page load gets the cached frame; the API still goes to the network
registerRoute(new NavigationRoute(createHandlerBoundToURL("index.html"), {
  denylist: [/^\/api\//],
}));
```

Now the second visit — and every offline visit — paints the frame with zero
network latency.

## Fill the content region separately

With the frame cached, the content becomes a separate, later concern. The shell
renders immediately with a skeleton in the content area, then the data fetch
resolves and replaces it:

```js
// the shell is already on screen; fetch just the data for the main region
async function loadContent() {
  const main = document.querySelector("#content");
  main.innerHTML = renderSkeleton();                 // structure while we wait
  const data = await fetch("/api/feed").then((r) => r.json());
  main.innerHTML = renderFeed(data);                 // swap in real content
}
```

The user is looking at a real, familiar interface the entire time — the perceived
performance is dominated by the instant shell, not the content fetch.

## Where the shell pattern fits

The app shell is the natural architecture for a **progressive web app**: an
installable, offline-capable app that should launch like a native one. It pairs
with a rule per resource type — the build precached, images from the cache and then
refreshed, API reads from the network — so the app degrades gracefully rather than
showing a dinosaur when the connection drops. It is less relevant for a
mostly-static content site (SSG already gives you a fast first paint) and most
valuable for app-like experiences the user opens repeatedly. The trade to
remember is updates: a new worker waits until every tab of the old version is closed,
so users keep seeing the old shell. Show a "new version" button, and let the new
worker take over when the user presses it, not before. The offline-first-list and
cache-headers exercises build the caching decisions the shell depends on, which is
where the pattern stops being a diagram and becomes a working, offline-tolerant
app.
