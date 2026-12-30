---
title: Micro Frontend
layout: doc
slug: mfe
reviewed: 2026-12-24
---

# Micro Frontend

> - One team can release its part of the page without asking anyone
> - You gain independent releases and lose the compiler at the seam
> - The contract is a file in the repository, because nobody sees both sides

## Key Insight

A micro frontend is a part of a web app that one team builds, releases and rolls back without waiting for any other team. The browser still shows one product. Behind it are several builds, each with its own release day.

What you give up is the check at the seam. Inside one app, the type checker catches a renamed event. Between two apps nothing does: both teams' tests pass, and a part of the page goes quiet in production. An agent works in one repository and has the same blind spot. So the contract between the parts must be written down in a file that both a compiler and an agent can read.

## Detailed Description

### The test, and when not to split

Ask one question: can this team put a visible change in front of users on a day when no other team does anything? If the host has to update a version and build again, you have a package. Packages are fine, but they are not this.

- **One team, or a messy codebase.** Do not split. Folders and import rules give you the same boundaries and you can move them later. Every Elegant template is a single app on purpose.
- **Several teams waiting for one release.** This is the case it was made for. The [blog post on splitting by team](/blog/micro-frontends-split-by-team.html) makes that argument in full.

Cut along the business: search, checkout, account. A "components team" and a "data team" are part of every feature, so neither can release alone.

### Choose where the parts meet

| Meet in | Pick it when |
| --- | --- |
| The URL: each path is its own app | Users rarely cross over. The simplest, so start here |
| The server or CDN, as HTML fragments | First paint and search matter |
| The browser: Module Federation, or ES modules | Two teams share one screen |
| An `iframe` | You do not trust the code |

Module Federation is a bundler plugin, for webpack, Rspack and Vite among others. It loads modules from another build at runtime and settles which copy of a shared package is used. Plain ES modules work too, and the Code Examples section uses those.

The live demos on this site use the first row: eleven apps under `/demos/`, each built alone, none aware of the others. The third row needs the most care, and the rest of this page is about it. There, the [app shell](app-shell.html) hosts the other parts, which are called remotes. It owns the top of the [route table](router.html) and gives each remote a path prefix.

### The contract is four lists

1. **What goes in:** a tag or a mount function, its properties, its path prefix.
2. **What comes out:** events, with the shape of their data.
3. **What the page must supply:** shared packages with version ranges, and CSS custom properties.
4. **What the part claims for itself:** custom element names, storage keys, classes on `<html>`.

The fourth list is the one that is usually missing. Add a todo in the React Saga demo, then open the Vue, Lit or Stencil demo: it is already there. All four keep their data under the key `todo`, and one origin has one `localStorage`. No import shows that link, and no type does.

### Two versions are always live

You release at ten. A tab opened at nine still runs the old shell and may ask for your new part an hour later. So every change to the contract starts as an addition: add the new name, let the shells move, and remove the old one later. A new property is optional, because an older shell will not pass it.

Keep the version out of the shell's code as well, or every release needs the shell team again. One way is a fixed address, `/todo/todo-remote.js`, with a temporary redirect to the folder of the current version. Relative imports follow the final address, and a rollback is one redirect.

### Share little

Every shared package is a version that all teams must move together. Share React when remotes render inside the shell's React tree, because hooks break with two copies. For most other packages, measure first. The compiled `todo-page.js` of `stencil-wc-saga`, with everything it imports, is 96 kB gzipped when the shell supplies the Stencil runtime and 106 kB with its own copy. Ten kilobytes may be a fair price for never discussing the version.

Set the size budget for the route and not for the part. Five parts that each meet their own limit can still make a slow page.

### What an agent gets wrong here

- **It tidies the contract.** In one repository an event called `openCount`, which reports how many todos are open, looks like any other name. The agent renames it, updates every use it can find, and the tests pass. The use it cannot find is in the shell.
- **It invents the other side.** Ask for "the cart total in the header" and you get `import { store } from 'cart/store'`, or a read from `window`. Both guess at something that belongs to another team.
- **It takes over the page.** Code written for a whole app sets classes on `<body>` and calls its button `app-button`.

## Code Examples

### Basic Example: one build, two outputs

`stencil-wc-saga` is the template that comes closest. It builds the app, and also each component as a module for use elsewhere.

```ts
// templates/stencil-wc-saga/stencil.config.ts
// ...
  outputTargets: [
    {
      type: 'www',
      dir: 'dist',
      serviceWorker: null,
      copy: [{ src: 'assets', dest: 'assets' }],
    },
    // The components as standalone modules, for use outside this app. Storybook
    // compiles through this target too, so it must stay.
    {
      type: 'dist-custom-elements',
      dir: 'dist-custom-elements',
      customElementsExportBehavior: 'auto-define-custom-elements',
    },
  ],
```

Three facts turn this into a contract:

- **The runtime is not inside.** The modules import `@stencil/core/internal/client` by name. Load `todo-page.js` from a plain page and Chromium answers `Failed to resolve module specifier`. Either the shell supplies the runtime, which for a file loaded by URL means an import map, or you set `externalRuntime: false` and ship your own.
- **The theme is not inside either.** Stencil adds `globalStyle` in the app build only, so the page has to supply those colours.
- **Everything is public.** The build exports 21 components. Each tag that another team starts to use is a name you can no longer change.

### Practical Example: an edge the shell may know

So give the shell one tag. This component is not in the template. It wraps the page and is the only place where private state becomes a public event:

```tsx
// src/remote/todo-remote.tsx, added to stencil-wc-saga
import { Component, Event, EventEmitter, h } from '@stencil/core';
import connect from '../utils/connect';

/** The edge of this app. The shell knows this tag and nothing behind it. */
@Component({ tag: 'todo-remote' })
export class TodoRemote {
  /** How many todos are open. The shell draws the badge. */
  @Event({ bubbles: false, composed: false }) openCount: EventEmitter<number>;

  private disconnect: () => void;

  connectedCallback() {
    this.disconnect = connect(({ todo }) => {
      this.openCount.emit(todo.todoItems.filter((item) => !item.completed).length);
    });
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    return <todo-page></todo-page>;
  }
}
```

The next build writes the event into `src/components.d.ts`, as `"openCount": number`. That file is generated and committed, so the contract now shows up in every diff.

### Advanced Example: a shell that outlives its parts

A part released by somebody else can be missing, slow or broken. The shell has to work without it.

```js
// shell/src/remotes.js
const remotes = {
  todo: { url: '/todo/todo-remote.js', tag: 'todo-remote' },
};

const tooSlow = (ms) =>
  new Promise((_, reject) => setTimeout(reject, ms, new Error(`no answer in ${ms} ms`)));

export async function mount(name, slot, events = {}) {
  const { url, tag } = remotes[name];
  try {
    await Promise.race([import(/* @vite-ignore */ url), tooSlow(5000)]);
    const element = document.createElement(tag);
    for (const [type, handler] of Object.entries(events)) {
      element.addEventListener(type, handler);
    }
    slot.replaceChildren(element);
  } catch (error) {
    console.error(`remote "${name}" failed`, error);
    slot.textContent = 'This part of the page is not available right now.';
  }
}
```

In a test for this page the file was missing, blocked, and then never answered. The header stayed each time, and the log named the remote. A React remote loaded with `lazy` needs its own error boundary as well, because an uncaught render error removes the whole React tree.

## Context Engineering

You cannot show an agent the whole system here, and you should not try. Show it the edge. An agent that can read the contract does not need the code on the other side.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/components.d.ts` | Every tag, property and event, written by the build |
| `stencil.config.ts` | What is exported, and who supplies the runtime |
| `src/utils/api.js`, `src/containers/ConfigContainer.tsx` | Claims on the page: a storage key and a class on `<html>` |
| [`server-mfe`](/skills/server-mfe/SKILL.md) skill | The rules for changing a contract |

**Leave out** the other team's repository. With both checked out side by side, an agent fixes a mismatch by editing both ends in one go. That change looks complete and cannot be released as one: the two halves go live at different times. Give it the published types of the other app, and let the task cover one side.

### A rule worth writing down

```markdown
## Boundary with the shell (src/remote)
- The shell may use the tag, properties and events in src/remote/. All else is private.
- Never rename or remove one of them. Add the new name, mark the old one @deprecated, keep both.
- A new property is optional and has a default. Older shells do not pass it.
- Never import from another app, read its store, or look for it on window.
- Do not write to <html>, <body> or history. Prefix tags and storage keys with `todo-`.
- A new shared package or a new version range needs a yes from the shell team.
- Commit src/components.d.ts with the change. A removed line about todo-remote is a breaking change.
```

### How to check the result

- **The contract is up to date.** Build, then compare:

  ```bash
  npm run build && git diff --exit-code src/components.d.ts
  ```

  In `stencil-wc-saga` the build reproduces the committed file, so nothing is printed. In review, read the lines that this file's diff removes first. New ones are fine. Rename the event above and two old ones disappear, which is a no.
- **Agreed packages.** After the same build, list what the page has to supply:

  ```bash
  grep -ohE 'from ?"@?[a-z][^"]*"' dist-custom-elements/*.js | sort -u
  ```

  It prints one line, `from"@stencil/core/internal/client"`. A second line is a new agreement with the shell.
- **Missing part.** Block the remote's address in the DevTools Network panel and reload. Header and navigation must work, with a message in the empty slot.
- **Mixed versions.** Run the new part inside the shell that is in production now. A staging system where everything is new never tests what users get.

## Common Mistakes

### 1. Renaming across the boundary in one step
**Mistake:** Treating a public name like a private one, because this repository has only one use of it.

```tsx
// ❌ BAD: every test in this repository passes, and the badge in the shell stops
@Event({ bubbles: false, composed: false }) openTodos: EventEmitter<number>;
```

```tsx
// ✅ GOOD: both names are sent until no shell listens to the old one
/** How many todos are open. */
@Event({ bubbles: false, composed: false }) openTodos: EventEmitter<number>;
/** @deprecated Use openTodos. */
@Event({ bubbles: false, composed: false }) openCount: EventEmitter<number>;

// in connectedCallback, for every change
this.openTodos.emit(open);
this.openCount.emit(open);
```

**Why it matters:** An event that nobody hears is not an error. No log and no test shows it, only a number that no longer moves. The same goes for a property that is no longer passed.

### 2. Reading the shell's store
**Mistake:** Importing the store, or finding it on `window`, because the value is in there somewhere.

```jsx
// ❌ BAD: depends on the shell's state library and on the shape of its state
import { store } from 'shell/store';

const userId = store.getState().session.user.id;
```

```jsx
// ✅ GOOD: the shell passes what was agreed, the remote reports what happened
export default function TodoRemote({ userId, onOpenCount }) {
  // ...
}
```

**Why it matters:** The shell team moves a slice and your app fails without a change of its own. Two teams that share a [store](../state/store.html) share a release again. Pass the user's identity in, and leave the [session](session.html) to the shell.

### 3. Sharing every dependency
**Mistake:** Handing the whole `package.json` to Module Federation to avoid duplicates.

```js
// ❌ BAD: every library is now an agreement between all teams
new ModuleFederationPlugin({
  name: 'todo',
  exposes: { './App': './src/App' },
  shared: dependencies,
});
```

```js
// ✅ GOOD: only what breaks when it is loaded twice
new ModuleFederationPlugin({
  name: 'todo',
  exposes: { './App': './src/App' },
  shared: {
    react: { singleton: true, requiredVersion: '^19.0.0' },
    'react-dom': { singleton: true, requiredVersion: '^19.0.0' },
  },
});
```

**Why it matters:** With `singleton`, everyone gets the same copy, normally the highest version on offer. The team it does not suit gets a warning in the console and nothing else. webpack's `strictVersion: true` turns that warning into an error, which is what you want on staging.

### 4. Moving a whole app in unchanged
**Mistake:** Mounting an app that was written as the only one on the page.

```js
// ❌ BAD: claims the page, and names that others will choose too
document.documentElement.classList.toggle('dark', theme === 'dark');
localStorage.setItem('todo', JSON.stringify(todos));
customElements.define('app-button', AppButton);
```

```js
// ✅ GOOD: styles its own element, and prefixes what is global
host.classList.toggle('dark', theme === 'dark');
localStorage.setItem('todo-remote:items', JSON.stringify(todos));
customElements.define('todo-button', TodoButton);
```

**Why it matters:** This repository's Lit and Stencil templates both register `app-layout`. Load Stencil first and the Lit app dies with an error. Load Lit first and there is no error at all: the Stencil page is drawn with Lit's components. Two versions of one Stencil app fail just as quietly, and the first one loaded wins. [Scoped registries](https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry/CustomElementRegistry) remove the need for prefixes, but they only reached every current browser in October 2026.

## Quick Quiz

{% include quiz.html id="mfe-1"
   question="One team owns a large app. Files are hard to find and features leak into each other. Releases go out daily without trouble. What do you suggest?"
   options="A|One micro frontend per feature, so that each can be released on its own;;B|Folders per domain, with import rules between them;;C|A components app and a data app, joined by Module Federation"
   correct="B"
   explanation="The pain is structure, and folders fix that at no cost to users. Independent releases solve waiting between teams, and here nobody waits." %}

{% include quiz.html id="mfe-2"
   question="An agent with both repositories open renames an event in the remote and in the shell. Both changes are merged and released within the same hour. Who is affected?"
   options="A|Nobody, because both sides agree again;;B|Only users of old browsers;;C|Only the next developer, who has to learn the new name;;D|Users whose tab still runs the old shell"
   correct="D"
   explanation="An open tab keeps the shell it started with and can load the new remote later. Two releases are never one moment, so the old name has to keep working for a while." %}

{% include quiz.html id="mfe-3"
   question="A remote asks for React 18 and the shell brings React 19. Both share it with <code>singleton: true</code>. What do you see?"
   options="A|One React runs, and the console shows a warning;;B|Two Reacts run, each with its own part;;C|The remote refuses to start, and the shell shows its fallback"
   correct="A"
   explanation="A singleton means one copy, whether it fits or not. The mismatch is only a warning, so it reaches production unless somebody turns on strictVersion or reads the console." %}

{% include quiz.html id="mfe-4"
   question="An agent has to show the number of items in the cart, which belongs to another team. What do you give it?"
   options="A|The cart repository, checked out next to yours;;B|A screenshot of the cart page;;C|The type file the cart team publishes;;D|The cart's reducer, so that it knows the state"
   correct="C"
   explanation="The types name what the cart team promised to keep. The repository and the reducer show what happens to be true today, and code written against that breaks with their next refactor." %}

{% include quiz.html id="mfe-5"
   question="You review the diff of the generated <code>components.d.ts</code>. Which change do you send back?"
   options="A|A new optional property on the public tag;;B|A second event next to the first;;C|A changed comment on an event;;D|An event line that is gone"
   correct="D"
   explanation="Additions are safe, because shells that do not know them ignore them. A missing line means that somebody's listener has just gone quiet." %}

## References

- [Micro Frontends](https://martinfowler.com/articles/micro-frontends.html), Cam Jackson, June 2019: still the reference for the idea and its costs
- [Microfrontends Need a Platform, Not Just a Boundary](https://calendly.com/blog/microfrontends-need-a-platform-not-just-a-boundary), Kevin Glover, Calendly, September 2026: a real migration, and what agents miss at a repository boundary
- [ModuleFederationPlugin](https://webpack.js.org/plugins/module-federation-plugin/), webpack documentation: how `singleton`, `requiredVersion` and `strictVersion` behave
- [Module Federation 2.0 Reaches Stable Release](https://www.infoq.com/news/2026/04/module-federation-2-stable/), InfoQ, April 2026: support beyond webpack, and types generated from remotes
- [Custom Elements with Stencil](https://stenciljs.com/docs/custom-elements), Stencil documentation: the output target used above
- [Import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap), MDN, updated November 2026
- [Widget](widget.html): the same problem on a page that you do not own
- [App Shell](app-shell.html): the part that hosts the others
