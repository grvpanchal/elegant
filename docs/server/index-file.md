---
title: Index file
layout: doc
slug: index-file
reviewed: 2026-12-24
---

# Index File

> - The first file the browser reads, before any of your code runs
> - Small enough to review line by line, and skipped by the type checker and the tests
> - Its other half is in other files: the build config, the mount call, the server

## Key Insight

The index file is the HTML document that tells the browser how to read, name and start your app before any of your code runs. It sets the character encoding and the viewport, gives the page its title, and points at one script and one mount node. In most templates it is under twenty lines.

Your usual checks skip it. The type checker and the unit tests never open the file, and the browser forgives most of what is wrong in it. Each line is also half of an agreement with another file: the build config, the mount call or the server. So review it from both ends, and test the version that the build wrote.

## Detailed Description

The name comes from web servers: ask for a folder, and you get the `index.html` inside it. In a single-page app there is usually one such file, and every URL gets the same copy.

### Where it lives

| Template | Source file | Who decides |
| --- | --- | --- |
| React with Vite, Vue, Lit | `index.html` in the project root | Vite's convention |
| Next.js | No file: the layout writes the document | `src/app/layout.jsx` |
| Angular | `src/index.html` | `angular.json` |
| Stencil | `src/index.html` | `srcDir` in `stencil.config.ts` |

It is source code and not a static asset. The build reads it, rewrites its paths and adds tags of its own. The [router](router.html), the providers and the [app shell](app-shell.html) all start later, inside the mount node, so none of their markup belongs here.

### What breaks, and who tells you

| Line | When it is wrong | The console says |
| --- | --- | --- |
| `<meta charset>` | `café` can turn into `cafÃ©` | Nothing |
| Viewport | A phone gets the desktop width | Nothing |
| Title, description | Bad tab name and search result | Nothing |
| Mount node | Blank page | An error in React, nothing for a mistyped element tag |
| Script path | Blank page | One error |
| Font preload without `crossorigin` | The font downloads twice | One warning |

The build and the tests report none of these, with one exception: Vite stops when the script path in the source points at no file. The rest you have to look for.

### What earns a line here

Ask one question: does the browser need this before the bundle arrives? Encoding, viewport, title, description, icons and the entry script do. So does the small inline script that applies a saved [theme](../ui/theme.html) before the first paint. Under a strict Content-Security-Policy, that script needs a hash or a nonce.

A stylesheet from an npm package does not. Import it from JavaScript, and the build adds the tag. Preload is for files the browser would find late, such as a font named inside a stylesheet. A script or image already tagged in this file needs none.

### Order matters twice

The charset has to sit within the first 1024 bytes, so make it the first tag. A Content-Security-Policy in a `<meta>` tag covers only what comes after it, so it goes next, above every script and stylesheet.

Beyond that, order is a small gain. In [benchmarks from March 2026](https://unhead.unjs.io/learn/research/capo-performance-research), the worst order cost a head of 8 or 15 tags at most 12 ms of first paint. A head of 36 tags on slow 3G lost 212 ms. Remove tags first, then sort them.

Do not worry about where the script goes. `type="module"` waits until the document is parsed, so it is safe in the head.

### One document for every URL

Every route shares this title and description until JavaScript changes them, and the services that draw link previews often do not run JavaScript. If each [page](page.html) needs its own preview, the HTML has to differ per URL, which is the job of [SSG](ssg.html) or [SSR](ssr.html).

### The other index files

`import store from "./state"` in `App.jsx` finds `src/state/index.js`. That is the bundler's convention. Node's own ES modules refuse it with `ERR_UNSUPPORTED_DIR_IMPORT`, so write the full path in scripts that Node runs directly.

An `index.js` that re-exports a folder is called a barrel. Use it at the edge of the folder and never inside it: a file that imports its neighbour through the barrel creates a circular import. A published package names its entry in the `exports` field of `package.json`.

### What an agent gets wrong here

It writes the file for a different tool. Years of React tutorials put it in `public/index.html`, with `%PUBLIC_URL%` in the paths and no script tag. That was Create React App, deprecated in February 2025. Vite uses the file in the project root and has no such placeholder.

It also treats the head as the place where things get installed. "Add analytics" or "use this font" ends as one more tag, because a tag works at once and needs no knowledge of your build. Unless you show it the build config, it cannot know that there is another way.

## Code Examples

### Basic Example: the index file across frameworks

{::nomarkdown}<div class="code-tabs">{:/}

React
```html
<!-- templates/chota-react-redux/index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Elegant React + Redux todo app" />
    <link rel="apple-touch-icon" href="/logo192.png" />
    <link rel="manifest" href="/manifest.json" />
    <title>Todo App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
    <script type="module" src="/src/index.jsx"></script>
  </body>
</html>
```

Angular
```html
<!-- templates/chota-angular-ngrx/src/index.html -->
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Todos App</title>

  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body>
  <app-root></app-root>
</body>
</html>
```

Vue
```html
<!-- templates/chota-vue-pinia/index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <!-- ... one stylesheet tag, see Common Mistakes 2 -->
    <title>Todo App</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./src/main.ts"></script>
  </body>
</html>
```

Web Components
```html
<!-- templates/stencil-wc-saga/src/index.html -->
<!DOCTYPE html>
<html dir="ltr" lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="description" content="Todo app: Stencil and Ionic web components with Redux Saga" />
    <title>Todo App</title>
    <link rel="icon" type="image/svg+xml" href="./assets/favicon.svg" />
    <link rel="stylesheet" href="./build/app.css" />
    <script type="module" src="./build/app.esm.js"></script>
  </head>
  <body>
    <todo-page></todo-page>
  </body>
</html>
```

{::nomarkdown}</div>{:/}

Follow each file to its other half:

- **React and Vue** name a source file. That file looks up the same id: `getElementById('root')` or `mount('#app')`.
- **Angular** has no script tag, because the CLI adds it from `angular.json`. The mount node is the selector of the root component.
- **Stencil** names files that exist only after a build. An agent that searches the repository for `app.esm.js` finds nothing and may "repair" a correct line. The name comes from `namespace` in `stencil.config.ts`.

### Practical Example: what the build writes

`vite build` changes the React file in three places. The icon stands for all three asset links, which change the same way.

```diff
-    <link rel="icon" href="/favicon.ico" />
+    <link rel="icon" href="./favicon.ico" />
     ...
     <title>Todo App</title>
+    <script type="module" crossorigin src="./assets/index-BH8DgN7L.js"></script>
+    <link rel="stylesheet" crossorigin href="./assets/index-BImJibsA.css">
   </head>
     ...
-    <script type="module" src="/src/index.jsx"></script>
```

The paths became relative because the template sets `base: './'` in `vite.config.js`. The stylesheet tag is there because `App.jsx` imports two CSS files. Both names carry a hash, so they change whenever the content does.

### Advanced Example: what the server has to agree to

Hashed names only help if the file that lists them is fresh. This nginx version covers a Vite build:

```nginx
root /srv/app;

# Hashed names: cache for ever, and a missing file is a real 404
location /assets/ {
  try_files $uri =404;
  add_header Cache-Control "public, max-age=31536000, immutable";
}

# Names the current hashes: ask the server before every use
location = /index.html {
  add_header Cache-Control "no-cache";
}

# Any other path is a route in the app
location / {
  try_files $uri /index.html;
}
```

Without the first block, a missing script is answered with HTML and status 200, and your monitoring sees nothing wrong. The caching rules for the rest are in [Protocol](protocol.html).

## Context Engineering

An agent can read all eighteen lines and still not know which of them another file depends on. Give it the other halves.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The `index.html` that the build reads, by path | The Angular and Lit templates each hold a second one that nothing uses |
| `vite.config.js` or `angular.json` | Sets the base path, the entry and the output folder |
| `src/index.jsx` | Looks up the mount node by id |
| The server's fallback, cache and CSP rules | Often live outside the repository, so paste them |
| [`server-index-file`](/skills/server-index-file/SKILL.md) skill | The order rules and the limit on tags |

**Leave out** the built file when you want an edit. Its hashed names and inlined styles belong to the build, and they come back pasted into the source. Show it when the question is a blank page or a CSP error, because that is the file the browser got. Leave out most of `chota-wc-saga/index.html` too: 1,060 of its 1,079 lines are one inline script holding a copy of the stylesheets.

### A rule worth writing down

```markdown
## index.html
- One source file, at the path the build config names. No copy in public/.
- `<meta charset="utf-8">` is the first tag in head. A CSP meta tag comes next.
- One mount node and one `<script type="module">`. Packages come from npm, never from a CDN tag.
- An inline script has a comment saying what it must do before first paint.
- No preload for a file this document already tags. Font preloads carry `crossorigin`.
- Title and description describe this app. No scaffold text.
- With more than one route, the asset base starts with `/`.
```

### How to check the result

- **One source.** `git ls-files '*index.html'` should list one path. In `chota-angular-ngrx` it lists two, and the one in the root loads `dist/inline.bundle.js`, a file that today's build no longer writes. Delete such a file before an agent edits it.
- **Deep link.** Build, serve the output with the real server rules, and open a URL two levels down, such as `/products/42`, straight from the address bar. The heading must appear.
- **Policy.** Load the built page with the production CSP header. Chrome's console must not contain "Content Security Policy".
- **Tags.** Count the scripts and stylesheets in the source file:

  ```bash
  grep -cE '<script|rel="stylesheet"' index.html
  ```

  This prints `1` in all the React templates that have the file. Next.js has none: it writes the document from `src/app/layout.jsx`. It prints `2` in `chota-vue-pinia`, and the extra tag is a stylesheet from a CDN.

## Common Mistakes

### 1. Relative asset paths in an app with routes
**Mistake:** Adding a [router](router.html) and leaving the base path as it was.

```js
// ❌ BAD: vite.config.js, in an app that now has /products/:id
export default defineConfig({ base: './' });
// At /products/42 the browser asks for /products/assets/index-BH8DgN7L.js
```

```js
// ✅ GOOD: the folder the app is served from, starting with a slash
export default defineConfig({ base: '/' });
```

**Why it matters:** The Vite dev server treats `./` as `/`, so this works until it is built. Then a refresh on `/products/42` gives a blank page. With a catch-all fallback every response is a 200: the script request receives HTML, and the browser refuses to run it. The Vite templates use `./` because they have a single page and are copied into a subfolder.

### 2. Installing a package with a tag
**Mistake:** Pasting the CDN line from a library's README.

```html
<!-- ❌ BAD: resolved again for every visitor, and absent from package.json -->
<link rel="stylesheet" href="https://unpkg.com/chota@latest">
```

```jsx
// ✅ GOOD: App.jsx, pinned by the lockfile and hashed by the build
import "chota/dist/chota.css"
import "./ui/theme.css";
```

**Why it matters:** `@latest` redirects to whatever was published last, so a new major version can restyle production without a commit. The page also cannot paint until a second host has answered. `chota-vue-pinia` and `chota-wc-saga` still carry this line. The React templates show the fix.

### 3. Writing a security policy from the source file
**Mistake:** Seeing no inline script in `src/index.html` and turning on `script-src 'self'`.

```html
<!-- ❌ BAD: Angular's production build added this handler, and the policy blocks it -->
<link rel="stylesheet" href="styles-DGYGISAG.css" media="print" onload="this.media='all'">
```

```jsonc
// ✅ GOOD: angular.json, build options: no inline handler is written
"optimization": { "styles": { "inlineCritical": false } }
```

**Why it matters:** The handler is what switches the stylesheet from print to screen. With it blocked, the CSS arrives and never applies. The app still runs on the few rules that were inlined, so it looks half-styled and not broken. Angular's security guide also describes a nonce and `autoCsp`, if you want to keep the inlined CSS.

### 4. Expecting `<noscript>` to cover a failed script
**Mistake:** Treating the "enable JavaScript" line as the message for every failure.

```html
<!-- ❌ BAD: if the bundle answers 404, the visitor sees an empty page -->
<noscript>You need to enable JavaScript to run this app.</noscript>
<div id="root"></div>
```

```html
<!-- ✅ GOOD: visible until the framework draws over it -->
<noscript>You need to enable JavaScript to run this app.</noscript>
<div id="root"><p>Loading the app. If this text stays, reload the page.</p></div>
```

**Why it matters:** `<noscript>` appears only when scripting is off. When a stale `index.html` asks for a deleted bundle, scripting is on, so the message stays hidden. React clears the mount node on its first render, so the text inside it goes away as soon as the app draws.

## Quick Quiz

{% include quiz.html id="index-file-1"
   question="An agent adds the route <code>/products/:id</code>. It works in development. In production, opening <code>/products/42</code> directly shows a blank page, and every request answers 200. What do you check first?"
   options="A|Whether the server falls back to <code>index.html</code> for unknown paths;;B|Whether the script path in the built file is relative;;C|Whether the route is registered in the router"
   correct="B"
   explanation="The fallback works, which is the reason for all the 200s. A relative path asked for the script under /products/ and got HTML back. A wrong route would still run the bundle and draw something." %}

{% include quiz.html id="index-file-2"
   question="Which of these belongs in <code>index.html</code>?"
   options="A|A script that sets the saved theme before the first paint;;B|The site header, so that it shows before the bundle has loaded;;C|The stylesheet of a date picker you installed from npm;;D|A preload for the entry script"
   correct="A"
   explanation="Only the theme script has to run before the bundle. The header belongs to the app shell, the package CSS is imported from JavaScript, and the entry script is already tagged in the file." %}

{% include quiz.html id="index-file-3"
   question="You ask an agent to add a description to the Angular template, which holds two files called <code>index.html</code>. Which context prevents the wrong edit?"
   options="A|A screenshot of the page;;B|The HTML copied from the running site;;C|The root component and its template;;D|<code>angular.json</code>"
   correct="D"
   explanation="The build config names the file that is read. Both HTML files look plausible, and the copied HTML is build output, so it does not say which source it came from." %}

{% include quiz.html id="index-file-4"
   question="Your security team plans to send <code>script-src 'self'</code>. What do you read to learn what it will break?"
   options="A|The source <code>index.html</code> in the repository;;B|The list of packages in <code>package.json</code>;;C|The <code>index.html</code> from a production build"
   correct="C"
   explanation="The policy meets the file that is served. A build can add inline handlers and styles that the source does not have, as Angular's critical CSS step does." %}

{% include quiz.html id="index-file-5"
   question="After a release, a visitor has a cached <code>index.html</code> that names a deleted bundle. The page has a <code>&lt;noscript&gt;</code> message and an empty mount node. What do they see?"
   options="A|The <code>&lt;noscript&gt;</code> message;;B|A blank page;;C|The previous version of the app;;D|The browser's own error page"
   correct="B"
   explanation="Scripting is on, so the message stays hidden, and nothing fills the mount node. Serve index.html with no-cache, and put a line of text in the mount node for the times it still happens." %}

## References

- [HTML Standard: specifying the document's character encoding](https://html.spec.whatwg.org/multipage/semantics.html#charset), WHATWG
- [Does Head Tag Order Actually Affect Performance?](https://unhead.unjs.io/learn/research/capo-performance-research), Harlan Wilton, March 2026: 120 page loads, and how little order changes on a short head
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), MDN, updated December 2026: header or `<meta>` tag, nonces and hashes
- [index.html and project root](https://vite.dev/guide/#index-html-and-project-root) and [public base path](https://vite.dev/guide/build#public-base-path), Vite documentation
- [Security: Content Security Policy](https://angular.dev/best-practices/security#content-security-policy), Angular documentation
- [Don't fight the browser preload scanner](https://web.dev/articles/preload-scanner), web.dev: when a preload helps
- [App shell](app-shell.html): what is drawn first inside the mount node
- [Protocol](protocol.html): cache and security headers for everything else
