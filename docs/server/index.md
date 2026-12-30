---
title: The Server Side
layout: topics
slug: server
description: Everything around the UI, from the first request and the URL to the session and the data it needs
---
## The approach

The server side is the part of a frontend that faces outwards. It decides how a page reaches the browser, what its URL means, who the user is, and how data gets in and out. The UI and the state do not change when you move from a client-rendered page to a server-rendered one. The files on this side do.

It is also where a mistake is hardest to see. A leaked key, a cached private page or a missing check on the server looks fine on screen.

### Folder structure

This is `src` in the [chota-react-saga](https://github.com/grvpanchal/elegant/tree/master/templates/chota-react-saga) template, with the UI and State sides folded.

```text
├── index.html              what the browser gets first
├── vite.config.js
└── src/
    ├── index.jsx           mounts the app
    ├── App.jsx             the shell: store, providers, theme
    ├── pages/
    │   └── index.jsx       one URL: a layout and its containers
    ├── containers/
    │   ├── SiteHeaderContainer.jsx
    │   ├── TodoListContainer.jsx
    │   └── TodoFiltersContainer.jsx
    ├── utils/
    │   ├── api.js          the only file that sends requests
    │   └── providers/
    ├── constants/
    │   └── translations/
    ├── state/              see The State Side
    └── ui/                 see The UI Side
```

- **[Containers](container.html)** are the only files that know both sides. They select state, dispatch actions and pass plain props to an organism.
- **[Pages](page.html)** choose a template and place containers in it. They hold no logic.
- **`utils/api.js`** is the only file that sends a request, so there is one place for the base URL, errors and headers.
- **`App.jsx`** is the [app shell](app-shell.html). A change here reaches every page.

This template is a client-rendered application. A framework such as Next.js or Nuxt replaces `index.html`, the entry file and the router, and leaves `ui/`, `state/` and `containers/` where they are. Compare `shadcn-react-zustand` with `shadcn-next-zustand` to see it: `src/ui` and `src/state` are the same files.

## How the parts fit together

<img src="/assets/img/diagrams/server-system-diagram.png" alt="Containers and pages feed the app shell, which feeds the index file. Providers for routing, authentication, forms, links, images and localization feed the shell. SSR and SSG render the page. API services and the session sit behind a proxy. PWA, SEO and protocol headers feed the index file." width="973" height="693" />

The upper half can run on a server. A page and its containers are rendered by [SSR](ssr.html) or [SSG](ssg.html), wrapped by the providers for [routes](router.html), [authentication](authentication.html) and [localization](localization.html). The [API services](api.html) and the [session](session.html) reach the backend through a [proxy](proxy.html). The lower half is what the browser receives: the shell, the [index file](index-file.html), and the headers that decide [security and caching](protocol.html), [search](seo.html) and [offline use](pwa.html).

## What to load for a task

| Task | Files an agent needs | Read first |
| --- | --- | --- |
| Show data on a page | The container, the organism's props, the selectors | [Container](container.html) |
| Add a URL | The route table, one sibling page | [Router](router.html), [Page](page.html) |
| Call a new endpoint | `utils/api.js`, the response schema | [API](api.html), [Proxy](proxy.html) |
| Move rendering to the server | The page, its data loading, any browser API in use | [SSR](ssr.html), [SSG](ssg.html) |
| Touch sign-in | The session code and the server's own rules | [Session](session.html), [Auth](authentication.html) |

## Before you accept the result

1. No key or secret is in the client bundle. Search the build output, not the source.
2. Every permission is enforced on the server, even when the button is hidden.
3. A request made outside `utils/api.js` has a reason you can say aloud.
4. The page still says something useful when the request fails.
