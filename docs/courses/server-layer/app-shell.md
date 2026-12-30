---
title: "App shell: draw the frame before the data"
layout: lesson
course: server-layer
slug: app-shell
term: server/app-shell
skill: server-app-shell
practice: harness-bundle-budget
description: "The frame every route shares, what it may draw before data arrives, when to cache it, and the size budget that keeps it small enough to be instant."
insight: "An app shell is what every route shares and can draw before data arrives: the providers, the header and navigation, the loading and error boundaries. Caching it with a service worker is a separate decision. Either way it works only while it waits for nothing, holds nothing personal and stays small."
---

## The frame, and what fills it

The [App Shell doc]({{ '/server/app-shell.html' | relative_url }}) draws one
line. The **shell** is what every route shares: the providers, the header and
navigation, the loading and error boundaries. The **page** is what changes, and
it asks for its own data. The test of a shell is to hold every request and look
at what is left on the screen.

In the React templates the shell is `src/App.jsx`, and with Next.js
`src/app/layout.jsx`. They have one screen, so the page still places the header, and no template has an error boundary. Add one
together with your second route, around the page and below the header. Then a
page that crashes leaves the navigation standing.

Many guides use the same name for that frame cached by a service worker. This is
a separate decision, worth it when people open the app daily or need it offline.
No template registers a worker; `templates/chota-wc-saga/src/sw.js` is an empty
file. If you add one, serve the HTML and its scripts from the same build, because
old HTML asks for files the new deploy has deleted.

## What an agent gets wrong

The doc names four mistakes:

- a provider that returns a spinner while the session loads, so no page draws
- one error boundary around everything, so one broken page removes the menu
- one page's provider mounted at the root, where its state outlives the page
- stylesheet imports reordered in a tidy-up, so `chota.css` overrides the theme

The skill's DON'T list adds four: the shell edited as part of a feature task,
personalised content baked into it, API responses cached alongside it, and render
blocked on resources that are not critical.

## Budget the shell

"Instant" is a size claim, so give it a number. The practice question builds the
check: a `performance-budget.json` declaring a gzipped ceiling per entry point
and a smaller one for the **critical path** — the shell plus the first route.
Measure gzipped transfer size, not the file on disk. When the check fails, it
must name what grew (`+38kb: moment@2.30 (locales)`), because a total with no
cause gets answered by raising the budget. Raising it means editing the budget
file in the same pull request, so the increase is reviewed alongside the feature
that needed it. Start from today's number plus a small margin; a budget copied
from a Lighthouse recommendation is red on day one and gets bypassed.

## Brief it, then review it

```text
Move the header into a Shell that stays mounted while pages change.
Put ErrorBoundary and Suspense around the page, below the header, and
reset the error when the path changes. Providers render their children
at once. Show the skeleton until data arrives. No service worker.
```

1. The header is visible while every request hangs, and after a page crashes.
2. Nothing user-specific is in the shell, and nothing serves one page only.
3. Skeletons show while content loads. If the shell is cached, HTML and scripts
   come from one build.
4. The critical path sits under a declared, gzipped budget.
