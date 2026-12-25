---
title: "SSR: HTML per request, and the hydration bill"
layout: lesson
course: server-layer
slug: ssr
term: server/ssr
skill: server-ssr
practice: render-strategy-choice
description: "What server rendering buys, what it costs on every request, and three mistakes agents make in SSR code: browser APIs, unescaped state, an empty store."
insight: "SSR sends a fully rendered HTML document for each request, so people and crawlers see content before any JavaScript runs, and the same components then hydrate in the browser. The price is a server render per request and a contract: the client must start from exactly the state the server rendered with."
---

## What SSR is, precisely

With client-side rendering the browser receives an empty shell and waits for
JavaScript to build the page. With [SSR]({{ '/server/ssr.html' | relative_url }})
the server generates the full HTML for every request, and the browser can paint
text and images immediately. The code is *universal*: the same components render
under Node and in the browser, and the client then **hydrates** — attaches its
event listeners to the HTML that is already there instead of rebuilding it.

The doc's Redux example shows the whole sequence. Load the data first, because
`renderToString` waits for nothing. Create a store for this request, since a
module-level store is shared by every visitor. Render the app with it, then embed
`store.getState()` in the page as `window.__PRELOADED_STATE__`. The browser
creates its own store from that state and calls `hydrateRoot`.

## Three mistakes, in code an agent will write

1. **Browser APIs on the server.** Reading `window.innerWidth` during render
   crashes Node, which has no `window`. Move it into `useEffect`, which only runs
   in the browser. A `typeof window` guard turns the crash into a mismatch, and
   `"use client"` does not skip the server render.
2. **Unescaped serialised state.** The safe line escapes `<`:

   ```js
   window.__PRELOADED_STATE__ = ${JSON.stringify(state).replace(/</g, '\\u003c')}
   ```

   Without the `replace`, a user-supplied string containing `</script>` closes
   the tag and whatever follows it runs. It is an XSS hole in the most innocent
   line on the page.
3. **An empty store on the client.** `createStore(reducer)` without the preloaded
   state renders different content from the server's, so React discards the
   server HTML and renders again. You pay for SSR and get client rendering.

## When not to use it

The skill's DON'T list is the most useful part of any brief: don't server-render
highly personalised pages that nobody needs to find in search, don't use SSR
where SSG would work (static is faster), and don't ignore the server CPU each
request costs.

The practice quiz turns that into four briefs. A logged-in analytics dashboard
is not an SSR page: nothing on it is crawlable and nothing is shared between
users, so an app shell that streams data wins. A news homepage *is* SSR, but
behind a short edge cache with `stale-while-revalidate`, because uncached SSR
makes every reader in a traffic spike a server render. And the cost teams find
late is cache invalidation and capacity: personalising the HTML splits the cache
key per user and quietly turns a cached page into an uncached one.

## Review checklist for agent-written SSR

1. Data is fetched in the server-side step, before render, not in a client
   effect.
2. No component body reads `window`, `document`, `localStorage` or the clock,
   guarded or not.
3. Serialised state escapes `<`.
4. The server creates a store per request, and the client store starts from the
   preloaded state.
5. The HTML depends on the request, and somebody needs it before JavaScript runs.
   If only the second is true, use SSG.
