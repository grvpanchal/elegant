---
title: Widget
layout: doc
slug: widget
reviewed: 2026-12-24
---
# Widget

> - One feature that lives in somebody else's page
> - The host's CSS, scripts and errors are part of your runtime
> - Its callers are outside your repository, so nothing warns you when you break them

## Key Insight

A widget is a self-contained feature that runs inside a page you do not own, and its attributes, events and URL are the contract with that page. A review summary in a shop is one. So is a booking form on a clinic's site.

The host's code is not in your repository. Rename an attribute and the type check passes, the tests pass, and a search finds no other use, while the feature stops working on a customer's page. An agent sees the same green result. So you do two things: isolate what the widget draws, and keep one strange host page in the repository to stand in for the real ones.

## Detailed Description

### Where it sits in the architecture

A widget is a second entry point, next to `src/index.jsx`. It reuses `ui/`, `state/` and one or two [containers](container.html). It does not reuse the parts that assume they own the page: `App.jsx`, `pages/`, `ConfigContainer` and the global stylesheet.

A [micro frontend](mfe.html) uses the same techniques between teams who can talk to each other. A widget's host never comes to your meetings.

No Elegant template ships a widget. `stencil-wc-saga` comes closest: its `dist-custom-elements` target writes every component as a standalone module. Those modules still import `@stencil/core`, so a page without a bundler cannot load them until you set `externalRuntime: false`.

### What a shadow root lets through

A shadow root stops selectors in both directions. People expect more from it than that:

- **Inherited text styles come in.** Colour, font and letter spacing arrive from the element around the widget. Put `all: initial` on a wrapper inside the root. On `:host` it does not hold, because a page rule for the element beats `:host`.
- **`rem` belongs to the host.** Chota sets the root font size to 62.5%, so `1.6rem` is 16px in a template. In a page with the browser default it is 25.6px. Set px on the wrapper and em below it. Zoom still works, but a reader's larger default font size does not.
- **Custom properties come in.** This one is useful: they are how a host themes you.
- **JavaScript is not stopped.** Host scripts can read your nodes, and `mode: "closed"` is not a security boundary. An error you do not catch lands in the host's error monitoring.

Your own CSS changes too. `:root`, `html` and `body` match nothing inside a shadow root, and `import './Button.style.css'` puts the styles in the document, where the root cannot use them.

### Shadow root or iframe

| Question | Shadow root | Iframe on your origin |
| --- | --- | --- |
| Host CSS | Inherited values come in | Stays out |
| Host scripts | Can read your DOM and watch your requests | Cannot |
| Your API calls | Sent from the host's origin, so CORS applies | Sent from yours |
| `localStorage` | The host's | Yours, kept apart per host site |
| Height | Follows the content | Has to be passed on |

Take the shadow root by default. Take the iframe when the widget holds something the host must not read, such as a [session](session.html) or a card number. Do not count on your login cookie there: Safari blocks it and [Firefox partitions it](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/State_Partitioning) by host site. Ask the host's server for a short-lived token, and send it in a message. A token in the iframe's URL ends up in logs.

### The public surface

Four things are public the day somebody pastes your tag:

- **Attributes** bring configuration in. Events named after the tag, such as `acme-todo:change`, report out.
- **Custom properties** you document are the theme. Undocumented ones can change.
- **The URL** carries the major version: `/v1/acme-todo.js`. Cache it for minutes and let it import hashed files that you cache for a year. A fix then reaches every host, and a breaking change goes to `/v2/`. Do not hand out an `integrity` hash for this file: after the next fix the browser would refuse it.
- **The CSP entries** a host needs. Its policy decides whether your script, your API and your styles work at all. With `style-src 'self'` a `<style>` element is blocked, and a constructed stylesheet is not.

A custom element also saves you the mounting code. The tag may be in the page before the script arrives, ten times if the host likes, and the browser starts each one when the definition lands. A global `init()` function needs a queue for calls made too early. Either way, load it with `type="module"` or `async`, so that a slow CDN does not hold up the host's page. A module from another origin also needs a CORS header on your CDN.

### A new host: the chat window

[MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) let a server return an interface that a chat client draws inside the conversation. It is a widget by another name: a sandboxed iframe, JSON-RPC over `postMessage`, a declared list of allowed domains, and theme colours passed in as CSS variables. There the host chooses the isolation for you. The messages, the height and the theme are still your job.

### What an agent gets wrong here

Ask for "an embeddable version of the todo list" and an agent mounts `App.jsx` in a new element. In your own demo page it looks right, because the demo has your reset, your font size and nothing to collide with. The repository shows the agent only an app that owns its page, with no example of code that does not. The missing context is the host, and only you can supply it.

## Code Examples

### Basic Example: a feature behind one tag

A React feature packaged as a custom element. `TodoWidget` is a `Provider` with a store of its own around `TodoListContainer`. The React templates built with Vite create their store once, in a module, and two widgets on a page would share it.

```jsx
// src/widget.jsx: a second entry, beside src/index.jsx
import { createRoot } from "react-dom/client";
import TodoWidget from "./TodoWidget";
import css from "./widget.css?inline"; // @imports the component styles it needs

const sheet = new CSSStyleSheet();
sheet.replaceSync(css);

class AcmeTodo extends HTMLElement {
  static observedAttributes = ["theme"];
  #root;

  connectedCallback() {
    const shadow = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    shadow.adoptedStyleSheets = [sheet];
    this.#root = createRoot(shadow, {
      onUncaughtError: (error) => this.#emit("error", { message: error.message }),
    });
    this.#draw();
  }

  disconnectedCallback() {
    this.#root.unmount();
    this.#root = undefined;
  }

  attributeChangedCallback() {
    this.#draw();
  }

  #emit(name, detail) {
    this.dispatchEvent(new CustomEvent(`acme-todo:${name}`, { detail }));
  }

  #draw() {
    this.#root?.render(
      <TodoWidget
        theme={this.getAttribute("theme") ?? "light"}
        onChange={(detail) => this.#emit("change", detail)}
      />
    );
  }
}

if (!customElements.get("acme-todo")) {
  customElements.define("acme-todo", AcmeTodo);
}
```

```css
/* src/widget.css: .root is the div that TodoWidget draws first */
.root {
  all: initial;
  display: block;
  container: acme-todo / inline-size;
  font: 16px/1.5 system-ui, sans-serif;
  color: var(--acme-todo-text, #333);
}
```

```html
<!-- everything a host has to paste -->
<script type="module" src="https://cdn.acme.example/v1/acme-todo.js"></script>
<acme-todo theme="dark"></acme-todo>
```

- **The guard on the last lines** is for a page that loads two builds, such as `/v1/` in the footer and `/v2/` in an article. The first one wins. `chota-wc-saga` has no guard, and a second copy of its bundle throws "has already been used with this registry".
- **Inner tags collide as well.** If the widget draws `app-button`, so may the host. A [scoped registry](https://developer.chrome.com/blog/scoped-registries), available in all major browsers since October 2026, keeps your definitions inside your root.
- **Other frameworks.** Vue's [`defineCustomElement()`](https://vuejs.org/guide/extras/web-components.html) and Angular's [`createCustomElement()`](https://angular.dev/guide/elements) write this class for you. A Lit or Stencil component is one already.

### Practical Example: an iframe that reports its height

```js
// embed.js, loaded by the host page
const WIDGET_ORIGIN = "https://widget.acme.example";

export function mount(target, { siteKey, onBooked }) {
  const frame = document.createElement("iframe");
  frame.src = `${WIDGET_ORIGIN}/v1/booking?site=${encodeURIComponent(siteKey)}`;
  frame.title = "Book a visit";

  const onMessage = (event) => {
    if (event.origin !== WIDGET_ORIGIN || event.source !== frame.contentWindow) return;
    if (event.data?.type === "resize") frame.style.height = `${event.data.height}px`;
    if (event.data?.type === "booked") onBooked?.(event.data.id);
  };

  window.addEventListener("message", onMessage);
  target.append(frame);
  return () => {
    window.removeEventListener("message", onMessage);
    frame.remove();
  };
}
```

```js
// inside the iframe
// The server looks up the site key and writes the registered origin into <html>.
const { hostOrigin } = document.documentElement.dataset;
const send = (message) => window.parent.postMessage(message, hostOrigin);

new ResizeObserver(() => {
  send({ type: "resize", height: document.body.offsetHeight });
}).observe(document.body);
```

Checking `event.source` as well as the origin keeps two widgets on one page apart. Measure the body, not `documentElement.scrollHeight`. That value is never smaller than the frame, so in a test for this page a frame that grew to 700px stayed there when its content shrank to 200px.

Chrome 154 can do the sizing itself. The host sets `frame-sizing: content-height`, and your page opts in with a `responsive-embedded-sizing` meta tag. Firefox and Safari do not have it yet, so keep the message as the fallback.

### Advanced Example: a test that plays the host

```js
// e2e/host-page.spec.js (Playwright). host.html has hostile CSS and an empty #slot.
import { test, expect } from "@playwright/test";

const SNIPPET = '<acme-todo theme="dark"></acme-todo>'; // as customers pasted it

const traces = () => ({
  globals: Object.getOwnPropertyNames(window),
  html: document.documentElement.cloneNode().outerHTML,
  body: document.body.cloneNode().outerHTML,
  children: document.body.children.length,
  styleSheets: document.styleSheets.length + document.adoptedStyleSheets.length,
  storage: Object.keys(localStorage),
});

test("leaves the host page as it found it", async ({ page }) => {
  await page.goto("/embed/host.html");
  const before = await page.evaluate(traces);

  await page.locator("#slot").evaluate((slot, html) => (slot.innerHTML = html), SNIPPET);
  await page.addScriptTag({ url: "/embed/v1.js", type: "module" });
  await expect(page.locator("acme-todo .root")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("textbox").fill("Buy milk");
  await page.getByRole("button", { name: "Add" }).click();
  await page.evaluate(() => document.querySelector("acme-todo").remove());

  expect(await page.evaluate(traces)).toEqual(before);
});
```

For this page, the test ran against the class above and passed. The same comparison was then made for the whole app from each web component template, bundled into one file. Neither was written to be embedded, and the test says why:

| Left in the host after removal | `stencil-wc-saga` | `chota-wc-saga` |
| --- | --- | --- |
| On `window` | `Ionic` | Four Lit globals |
| On `html` or `body` | `mode`, four classes | `dark`, once used |
| In `localStorage` | `todo` | `todo` |

One of the four classes is `ion-palette-dark`. Press the theme button, remove the widget, and the host page keeps the class.

## Context Engineering

For most changes the repository shows an agent who calls the code. Here it cannot, so you put a caller in: a test with a strange host page and the snippet exactly as customers pasted it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `host-page.spec.js` and its `host.html` | The only caller of the public API that can fail in CI |
| `src/containers/TodoListContainer.jsx` | The feature to wrap, already free of page concerns |
| `src/ui/theme.css` | Its `:root` and `body.dark` rules must be rewritten for a shadow root |
| [`server-widget`](/skills/server-widget/SKILL.md) skill | Isolation, messages and versioning in one place |

**Leave out** `App.jsx`, `ConfigContainer.js`, `index.html` and `pages/`. They show how the app takes over a page, and that is the pattern you do not want copied. Leave out a customer's stylesheet too. Given one, an agent writes `!important` overrides against that site, and the next host breaks in a new way.

### A rule worth writing down

```markdown
## Widget (src/widget.jsx)
- Never write to document, body, html or localStorage. Draw inside the shadow root only.
- Never import App.jsx, pages/, ConfigContainer or global CSS.
- One store per element, created on connect. Unmount on disconnect.
- Font sizes in px on .root, em below it. No rem, no vw, no @media (width).
- Attributes, event names and --acme-* properties are public. Add, never rename.
- Never edit SNIPPET in host-page.spec.js to make a test pass. A breaking change is /v2/.
- Compare whole origins, with === or a list. Never post user data to "*".
```

### How to check the result

- **Traces.** The host-page test above passes, and neither `SNIPPET` nor `host.html` is in the diff.
- **Weight.** Pick a budget, such as 50 kB, and compare it with `gzip -c v1.js | wc -c`. The bundled `chota-wc-saga` app is 27 kB. The `stencil-wc-saga` app is 115 kB, and its `app-button` alone is 99 kB, because one import registers twenty Ionic components. Load secondary features with `import()`.
- **Width.** Set the slot to 280px and then 1200px in the same window. The layout must change although the viewport did not.
- **Page habits.** List the code that assumes it owns the page:

  ```bash
  grep -rnE "document\.(body|documentElement)|(local|session)Storage|^(:root|html|body)" src \
    --include='*.js' --include='*.jsx' --include='*.css' --exclude='*.test.*'
  ```

  In `chota-react-redux` this prints three lines: two rules in `theme.css` and the class in `ConfigContainer.js`. None of them may reach the bundle.

## Common Mistakes

### 1. Bringing the app's habits along
**Mistake:** Reusing the container that sets the theme, because it already works.

```jsx
// templates/chota-react-redux/src/containers/ConfigContainer.js
// ❌ BAD in a widget: this body belongs to the host
  useEffect(() => {
    const bodyClass = document.body.classList;
    configData.theme === 'dark'
      ? bodyClass.add("dark")
      : bodyClass.remove("dark");
  }, [configData.theme]);
```

```jsx
// ✅ GOOD: the theme stops at the widget's own first element
const TodoWidget = ({ theme, onChange }) => (
  <div className="root" data-theme={theme}>
    {/* the Provider with its own store, and TodoListContainer */}
  </div>
);
```

**Why it matters:** `dark` is a class name many sites use. A click in your widget can switch the customer's whole page, or their own toggle can switch yours. The same goes for a dialog or toast that a library moves to `body`: it leaves the shadow root and loses its styles.

### 2. Checking the sender with a string search
**Mistake:** An origin check that the real host passes, and so does an attacker.

```js
// ❌ BAD: https://acme.example.evil.test passes too
window.addEventListener("message", (event) => {
  if (!event.origin.startsWith("https://acme.example")) return;
  setToken(event.data.token);
});
```

```js
// ✅ GOOD: whole origins, from a list
const HOSTS = new Set(["https://acme.example", "https://shop.acme.example"]);

window.addEventListener("message", (event) => {
  if (!HOSTS.has(event.origin)) return;
  if (event.data?.type === "token") setToken(event.data.token);
});
```

**Why it matters:** Any page can frame your widget and post to it. Both versions pass every test you run from the real host, so read this line in review. A CSP with `frame-ancestors` and the same list stops other sites from framing it at all.

### 3. Tidying the public API
**Mistake:** Renaming an attribute in a refactor, because a search finds no other use.

```jsx
// ❌ BAD: every page that says theme="dark" turns light
static observedAttributes = ["color-scheme"];
// ...
theme={this.getAttribute("color-scheme") ?? "light"}
```

```jsx
// ✅ GOOD: v1 keeps understanding what v1 pages say
static observedAttributes = ["color-scheme", "theme"];
// ...
theme={this.getAttribute("color-scheme") ?? this.getAttribute("theme") ?? "light"}
```

**Why it matters:** Nothing throws. The widget falls back to its default, and you hear about it from a customer. The search was right about your repository, which is the wrong place to look for callers.

### 4. Asking the viewport how wide the slot is
**Mistake:** Copying the breakpoints of the app.

```css
/* ❌ BAD: a 280px sidebar on a desktop gets the wide layout */
@media (min-width: 480px) {
  form { display: flex; }
}
```

```css
/* ✅ GOOD: .root is the container, so its width decides */
@container acme-todo (min-width: 480px) {
  form { display: flex; }
}
```

**Why it matters:** The host chooses the slot, and the viewport says nothing about it. In a full-width demo both rules give the same picture. See [Responsive Web Design](../ui/rwd.html).

## Quick Quiz

{% include quiz.html id="widget-1"
   question="Your widget lives in a shadow root. On one customer's site its text is serif, red and too large. What happened?"
   options="A|The host uses <code>!important</code>, which crosses the shadow boundary;;B|Inherited styles and the host's <code>rem</code> came in, and nothing reset them;;C|The shadow root was opened with <code>mode: &quot;open&quot;</code>;;D|The browser does not support constructed stylesheets"
   correct="B"
   explanation="A shadow root stops selectors. Colour and font are inherited from the element around the widget, and rem follows the host's root font size. Reset on a wrapper inside the root and size in px." %}

{% include quiz.html id="widget-2"
   question="A clinic's site embeds your booking form, which shows a patient's earlier visits. The site also runs six marketing scripts. What do you pick?"
   options="A|A shadow root with <code>mode: &quot;closed&quot;</code>, because scripts cannot reach inside;;B|A shadow root, with class names that are hard to guess;;C|An iframe on your own origin"
   correct="C"
   explanation="Every script on the page shares the document with a shadow root, and closed mode is not a security boundary. Only another origin keeps the visits out of their reach." %}

{% include quiz.html id="widget-3"
   question="An agent will refactor <code>src/widget.jsx</code>. Which file makes a renamed attribute fail in CI?"
   options="A|The host-page test;;B|The type definitions of the widget;;C|The story of the organism inside it;;D|The end-to-end test of the app's own pages"
   correct="A"
   explanation="Types and stories change together with the code, so they agree with the new name. The test holds the snippet as customers pasted it, and that is why it can object." %}

{% include quiz.html id="widget-4"
   question="The iframe grows when a panel opens and stays tall after it closes. Where do you look first?"
   options="A|At the origin check in the host's listener;;B|At the <code>max-height</code> of the host's container;;C|At a missing <code>removeEventListener</code>;;D|At how the widget measures its height"
   correct="D"
   explanation="Messages arrive, because growing works. documentElement.scrollHeight is never smaller than the frame, so it cannot report the smaller content. Measure the body." %}

{% include quiz.html id="widget-5"
   question="Which context makes an agent more likely to write to the host's <code>body</code>?"
   options="A|<code>TodoListContainer.jsx</code>;;B|<code>App.jsx</code> and <code>ConfigContainer.js</code>;;C|The host-page test"
   correct="B"
   explanation="Those two files show the app taking over its page: global CSS, one shared store and a class on body. It is correct code for an app and the wrong example for an embed." %}

## References

- [Responsive iframes in Chrome 154](https://developer.chrome.com/blog/responsive-iframes), Chrome for Developers, September 2026: `frame-sizing`, the opt-in tag and the fallback
- [Make custom elements behave with scoped registries](https://developer.chrome.com/blog/scoped-registries), Chrome for Developers, March 2026
- [Using shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM), MDN: what is encapsulated, and why closed is not secure
- [Window: postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage#security_concerns), MDN: security concerns
- [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview), Model Context Protocol documentation
- [dist-custom-elements](https://stenciljs.com/docs/custom-elements), Stencil documentation: the build target used here
- [Micro Frontend](mfe.html): the same boundary between teams that share a release calendar
- [Protocol](protocol.html): CORS and the security headers a host may send
