---
title: DOM
layout: doc
slug: dom
reviewed: 2026-12-24
---

# DOM

> - The browser's live tree of the page, rewritten by every render
> - Output of your state, never the place to look state up
> - A few exits are legitimate: focus, measurement, nodes outside the root

## Key Insight

The DOM is the browser's live tree of the page, and in a component app it is output: state decides what it holds and the framework writes it. Your HTML file only starts it off. That is why "View Source" and the Elements panel show different things.

Treat it like a compiled file. You may look at it, and you may measure it, but you do not edit it by hand and you do not read it to find out what the program knows. Code that does either is right only until the next render. It is also the code an agent reaches for when nobody has shown it where the state lives.

## Detailed Description

The browser parses HTML into a tree of nodes: the document, its [elements](element.html), and the text between them. JavaScript can read and change that tree, and the screen follows. With a framework, a second author arrives. It creates the nodes under one root element and keeps them in step with your state.

### Two authors, one tree

A framework compares each render with its own previous render, not with the page. So it does not notice what you changed by hand, and three things can follow:

- **Your change survives by accident.** Add a class with `classList.add` and React leaves it there for as long as the `className` prop stays the same.
- **Your change disappears later.** The first render with a different `className` overwrites the whole attribute, and the class goes with it.
- **The app crashes.** Remove a node React drew, and React throws a `NotFoundError` when it tries to remove that node itself.

None of these fails at the line that caused it. That makes hand-written DOM changes hard to review and harder to debug.

### The exits

Some work has no declarative form. These are the cases where code may touch a real node:

- **Mounting.** `src/index.jsx` finds `#root` once and hands it to React.
- **Nodes outside the root.** A class on `body`, or the target of a portal. In the templates one [container](../server/container.html), `ConfigContainer`, sets the class.
- **Focus, scroll and text selection.** The browser owns this state, so you have to ask it.
- **Measurement.** `getBoundingClientRect`, or better, a `ResizeObserver`.
- **A third-party widget.** Give it an element that your component always renders empty, and clean up on unmount.

For all but the first two, take the node from a ref or from the event itself. A ref points to the node this instance drew. A selector points to whatever matches today.

| Framework | How to hold a node | When it is ready |
| --- | --- | --- |
| React | `useRef()` | Event handler or effect |
| Vue | `useTemplateRef()` | `onMounted` |
| Angular | `viewChild()` | `afterNextRender` |
| Lit | `@query` | `firstUpdated` |

### Markup from a string is the security line

Frameworks escape text. The escaping stops when you hand them HTML: `innerHTML`, React's `dangerouslySetInnerHTML`, Vue's `v-html` and Lit's `unsafeHTML` all parse the string and insert the result. Angular sanitises `[innerHTML]` by default, until somebody calls `bypassSecurityTrustHtml`.

The decision is short. If the value is text, render it as text. If it really is HTML, from a CMS for example, sanitise it at that line with a library such as DOMPurify. The browser's own answer is `setHTML()`, which drops scripts and event handlers from the string. Chrome and Firefox shipped it in early 2026. Safari has not, so you still need the library.

### What an agent gets wrong here

Ask for "focus the field when I press Edit" and the shortest answer is `document.querySelector("input").focus()`. In `chota-react-redux` it even works, because the form happens to be drawn before the checkboxes in the list. Move the form below the list and it focuses a checkbox.

In the web component templates the same line fails from the first day. The input sits inside a shadow root, and `document.querySelector` does not look inside one, so it returns `null`.

What was missing is one fact: `Input` passes a ref through to the real element. Without it, an agent falls back on the only API that needs no knowledge of your components.

## Code Examples

### Basic Example: the one DOM write in the app

The theme lives in the store, but the dark palette hangs on `body`, which no component draws. `ConfigContainer` renders nothing. It carries that one value across.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/containers/ConfigContainer.js
import { useEffect } from "react";
import { useSelector } from "react-redux";
export default function ConfigContainer() {
  const configData = useSelector((state) => state.config);
  useEffect(() => {
    const bodyClass = document.body.classList;
    configData.theme === 'dark'
      ? bodyClass.add("dark")
      : bodyClass.remove("dark");
  }, [configData.theme]);
  return null;
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/containers/ConfigContainer.ts
// ...
export default class ConfigContainerComponent implements OnInit, OnDestroy {
  private sub = new Subscription();

  constructor(private store: Store<AppState>) {}

  ngOnInit() {
    this.sub = this.store.select(getTheme).subscribe((theme) => {
      if (theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}
```

Vue
```js
// templates/chota-vue-pinia/src/containers/ConfigContainer.vue
// ...
  watch: {
    'configData.config.theme': {
      // ...
      handler(newVal, oldVal) {
        const bodyClass = document.body.classList;
        if (newVal !== oldVal) {
          if (newVal === 'dark') {
            bodyClass.add("dark");
          } else {
            bodyClass.remove("dark");
          }
        }
      },
      deep: true
    }
  }
```

Web Components
```tsx
// templates/stencil-wc-saga/src/containers/ConfigContainer.tsx
// ...
/** Draws nothing: it keeps Ionic's dark palette in step with the store. */
@Component({ tag: 'config-container' })
export class ConfigContainer {
  private disconnect: () => void;

  connectedCallback() {
    this.disconnect = connect(({ config }) => {
      document.documentElement.classList.toggle('ion-palette-dark', config.theme === 'dark');
    });
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    return <Host hidden></Host>;
  }
}
```

{::nomarkdown}</div>{:/}

The direction is the same in all four: state in, class out. Nothing ever asks `body` which theme is active. Two details differ:

- **First run.** React, Angular and Stencil apply the class on mount. The Vue watcher waits for a change, so it needs `immediate: true` on the day you restore a saved theme.
- **Target.** The chota templates write to `body`. Ionic's palette expects its class on the `html` element.

### Practical Example: moving focus through a ref

`AddTodoForm` receives `todoValue` when somebody presses Edit. This is the change that was asked for above, written with a ref:

```jsx
// AddTodoForm.component.jsx, with one addition
const inputRef = useRef(null);

useEffect(() => {
  if (todoValue) inputRef.current?.focus();
}, [todoValue]);

// ...
<Input ref={inputRef} value={inputValue} /* and the props it already has */ />
```

The effect runs when the text changes, so a second Edit on the same todo does not move the focus again. `Input` needs no edit. React 19 passes `ref` as an ordinary prop, and `Input` already spreads its props onto the real `<input>`. An atom that lists its props one by one has to pass `ref` on by name.

### Advanced Example: starting from the event

A handler often has the node already. In the Stencil template the arrow keys move focus along a row of filters, inside a shadow root:

```tsx
// templates/stencil-wc-saga/src/ui/molecules/FilterGroup/FilterGroup.component.tsx
// ...
  private handleKeyDown = (e: KeyboardEvent) => {
    // ...
    e.preventDefault();
    const button = e.target as HTMLIonSegmentButtonElement;
    const isNext = (e.key === 'ArrowRight') !== (document.dir === 'rtl');
    const sibling = isNext ? button.nextElementSibling : button.previousElementSibling;
    (sibling as HTMLIonSegmentButtonElement | null)?.setFocus();
  };
```

It starts at `e.target` and takes one step sideways, so it can only reach a neighbour. The comment above it in the file explains why Ionic's own handler fails there: it asks `document.activeElement`, which cannot see into a shadow root either.

## Context Engineering

An agent writes DOM code to fill a gap: it knows the effect you want and not the component that owns the node. Close that gap and most of this code is never written.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The component that draws the node | The fix belongs in its state or its ref |
| `src/ui/atoms/Input/Input.component.jsx` | Shows whether a ref reaches the real element |
| `src/containers/ConfigContainer.js` | The pattern for any write outside the root |
| [`ui-dom`](/skills/ui-dom/SKILL.md) skill | The list of allowed exits |

**Leave out** HTML copied from the Elements panel when you ask for a change. It is the output, with every trace of the component, the prop and the state removed. The class names in it come back to you as selectors. Paste it only as evidence, when the rendered result is wrong and the component looks right, and name the component next to it.

### A rule worth writing down

```markdown
## DOM access
- State decides what is on screen. Never read the DOM for something the store or props know.
- No querySelector or getElementById in src/ui or src/containers. Use a ref or the event target.
- Through a ref: focus, scroll, measure, or start a widget in an empty element. Nothing else.
- Writes outside the root live in containers/ConfigContainer and follow state. Portals are fine.
- No innerHTML, dangerouslySetInnerHTML, v-html or unsafeHTML without a sanitiser on that line.
- When measuring several nodes: all reads first, then all writes.
```

### How to check the result

- **Exits.** List every place that touches the document:

  ```bash
  grep -rnE "document\.|querySelector|[iI]nnerHTML" src \
    --include='*.js' --include='*.jsx' --exclude='*.test.*'
  ```

  In `chota-react-redux` this prints two lines: the mount in `src/index.jsx` and the class in `ConfigContainer.js`. A third needs a reason from the list of exits.
- **Escaping.** Save a todo called `<img src=x onerror=alert(1)>`. It must show up as exactly that text.
- **State in, DOM out.** `ConfigContainer.test.jsx` starts a store with `theme: 'dark'` and expects the class on `body`. Ask for one such test per exit.
- **Layout.** Record the interaction in the DevTools Performance panel. The "Forced reflow" insight should not name your files.

## Common Mistakes

### 1. Reading the answer off the page
**Mistake:** Counting or checking rendered nodes, because they are visible and the state is somewhere else.

```jsx
// ❌ BAD: counts what is drawn, not what is true
const ClearButton = ({ onClear }) => {
  const done = document.querySelectorAll(".todo-item input:checked").length;
  return <Button onClick={onClear}>Clear {done} completed</Button>;
};
```

```jsx
// ✅ GOOD: the container selects the number, the component draws it
const ClearButton = ({ completedCount, onClear }) => (
  <Button onClick={onClear}>Clear {completedCount} completed</Button>
);
```

**Why it matters:** Set the filter to Active and the completed rows are not in the DOM, so the ❌ version offers to clear 0. Even with every row visible, its count is one step behind, because during a render the page still shows the previous one. The number belongs in a [selector](../state/selectors.html).

### 2. Removing a node the framework drew
**Mistake:** Taking the row out by hand so that the interface feels instant.

```jsx
// ❌ BAD: React still believes the row is there
const handleDelete = (e, id) => {
  e.currentTarget.closest("li").remove();
  onTodoDelete(id);
};
```

```jsx
// ✅ GOOD: the row goes because the state no longer has it
const handleDelete = (id) => onTodoDelete(id);
```

**Why it matters:** When the state catches up, React removes the same row and throws. If the request fails instead, nothing can bring the row back. An instant delete is an optimistic update, and that is a change to state. See [CRUD](../state/crud.html).

### 3. Building markup to style part of a text
**Mistake:** Switching to an HTML string for a highlight, a bold word or a line break.

{% raw %}

```jsx
// ❌ BAD: the todo's own text is now parsed as HTML
const Highlight = ({ text, query }) => {
  const html = text.replace(query, `<mark>${query}</mark>`);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};
```

{% endraw %}

```jsx
// ✅ GOOD: split the string and let React create the nodes
const Highlight = ({ text, query }) => {
  const start = text.indexOf(query);
  if (!query || start < 0) return <span>{text}</span>;
  const end = start + query.length;
  return (
    <span>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </span>
  );
};
```

**Why it matters:** Anyone whose text reaches this component can now run code in the session of whoever reads it. The usual quick test hides it: a `<script>` inserted this way does not run, but the `onerror` of a broken image does.

### 4. Reading layout inside a loop that writes
**Mistake:** Blaming the number of DOM changes, and missing the read between them.

```js
// ❌ BAD: each read makes the browser redo the layout the last write changed
cards.forEach((card) => {
  card.style.width = `${list.offsetWidth / 2}px`;
});
```

```js
// ✅ GOOD: one read, then the writes
const width = list.offsetWidth / 2;
cards.forEach((card) => {
  card.style.width = `${width}px`;
});
```

**Why it matters:** Browsers already batch writes. In a test for this page, appending 100 rows in Chromium 159 caused one layout, with or without a `DocumentFragment`. Reading `offsetHeight` inside the same loop made it 100. Ask first whether CSS can do the job, as `width: 50%` does here.

## Quick Quiz

{% include quiz.html id="dom-1"
   question="A button should say how many todos are completed. Where does the number come from?"
   options="A|A count of the checked boxes in the list;;B|A <code>data-count</code> attribute that the list keeps up to date;;C|The todos in state, through a selector;;D|A MutationObserver on the list"
   correct="C"
   explanation="The list shows what the current filter allows, so the page can only tell you what is drawn. The state knows every todo, and the count follows from it." %}

{% include quiz.html id="dom-2"
   question="You call <code>classList.add(&quot;open&quot;)</code> on a node React drew. The next render passes the same <code>className</code> as before. What happens to the class?"
   options="A|React removes it, because it is not in the JSX;;B|It stays until <code>className</code> changes;;C|React throws an error about the mismatch"
   correct="B"
   explanation="React compares the new prop with the old prop and finds no difference, so it does not touch the attribute. The bug appears later, in a render that has nothing to do with your line." %}

{% include quiz.html id="dom-3"
   question="An agent has to move focus to the text field when editing starts. What do you give it?"
   options="A|The source of <code>AddTodoForm</code> and <code>Input</code>;;B|The HTML of the form, copied from the Elements panel while it is open for editing;;C|The reducer that handles the edit action"
   correct="A"
   explanation="Those two files show when editing starts and that a ref reaches the real input. The copied HTML contains neither fact, and it invites a selector." %}

{% include quiz.html id="dom-4"
   question="A reviewer saves a todo that contains a &lt;script&gt; tag to test a new <code>dangerouslySetInnerHTML</code>. Nothing runs. What does that prove?"
   options="A|React sanitised the value before it inserted it;;B|The content security policy blocked the script;;C|Todo titles are escaped when they are saved;;D|Very little: an <code>onerror</code> handler would still run"
   correct="D"
   explanation="Scripts inserted as an HTML string are never executed, so this test passes on unsafe code. An image with a broken source and an onerror handler is the honest test." %}

{% include quiz.html id="dom-5"
   question="The search for DOM access prints one new line after an agent's change. Which one can you accept?"
   options="A|<code>document.querySelector(&quot;.modal&quot;).style.display = &quot;none&quot;</code>;;B|<code>createPortal(children, document.body)</code>;;C|<code>document.getElementById(&quot;todo-&quot; + id).remove()</code>"
   correct="B"
   explanation="The portal names a node outside the root and leaves React in charge of everything inside it. The other two change nodes that a component drew, behind its back." %}

## References

- [DOM Standard](https://dom.spec.whatwg.org/), WHATWG
- [Element: setHTML()](https://developer.mozilla.org/en-US/docs/Web/API/Element/setHTML), MDN, updated December 2026: the safe replacement for `innerHTML`, with current browser support
- [Avoid large, complex layouts and layout thrashing](https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing), web.dev, updated May 2025
- [Manipulating the DOM with Refs](https://react.dev/learn/manipulating-the-dom-with-refs), React documentation
- [Using DOM APIs](https://angular.dev/guide/components/dom-apis), Angular documentation: when to, and when not to
- [Security: HTML injection](https://vuejs.org/guide/best-practices/security.html#html-injection), Vue documentation
- [Element](element.html): choosing the node in the first place
- [Events](events.html): delegation, and cleaning up listeners
