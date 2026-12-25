---
title: Skeleton
layout: doc
slug: skeleton
reviewed: 2026-12-24
---

# Skeleton

> - A placeholder with the size of the content it stands in for
> - One of four states a component owes you: loading, loaded, empty, error
> - Easy to check: nothing moves when the data arrives

## Key Insight

A skeleton is a placeholder drawn where content is still loading, taking the same space the content will take. The space is what you are really building. A list that arrives into a gap of the wrong height pushes everything below it, often just as somebody goes to tap.

That makes the loading state part of a component's contract, next to its loaded, empty and error states. An agent given only sample data writes the loaded state and stops. List the other states, and give it the real row to measure against.

## Detailed Description

### Where it sits

Every Elegant template has a `src/ui/skeletons/` folder beside `atoms/`. It holds one `Skeleton`, a plain block that takes a `variant`, a `height` and a `width`. It knows nothing about users, todos or requests.

The [organism](organism.html) decides when to draw it. `TodoList` receives `isContentLoading` from its [container](../server/container.html) and chooses between skeletons and rows. The container only passes the flag on, and no skeleton reads the store.

### A skeleton is a promise about size

These are the heights of `TodoList` in `chota-react-redux`, measured in Chromium from the bottom of its form to whatever comes next:

| State | What is drawn | Height |
| --- | --- | --- |
| Loading | Three 24px bars | 164px |
| Loaded, 3 todos | Three 42px rows | 158px |
| Loaded, 10 todos | Ten 42px rows | 452px |
| Empty | One sentence | 57px |

Three bars are a good promise for three rows. For ten rows, everything below drops 288px. So the number of placeholders is a decision: use the page size, or the count you showed last time. If the count varies and you have neither, use the most common one.

A centred spinner makes no such promise. It has its own height, and that is never the list's height.

### Four states, and one before them

A component that waits for data can be loading, loaded, empty or failed. Empty and failed need different words: "No todos yet" invites an action, and "Could not load" needs a way to retry. Each request has its own four states. A page with two requests needs two skeletons, or the fast part waits for the slow one.

There is also the moment before the request leaves. If the flag starts at `false` and the request starts in an effect, the first render claims the list is empty. A component that always loads on arrival should start in its loading state.

### When a skeleton is the wrong answer

- **Someone pressed a button.** The layout is already there. The templates keep a separate `isActionLoading` flag, and `Button` shows a `Loader` for it.
- **The content is already on screen.** Keep the old rows during a refresh.
- **The content came in the HTML.** With [server rendering](../server/ssr.html) there may be nothing to wait for. A part that streams in later still needs its placeholder.
- **The wait is very short or very long.** Nielsen Norman Group finds a skeleton unnecessary under one second, and asks for a progress bar over ten.

There is no agreed number for "very short". [TanStack Router](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading) waits one second by default, then keeps its pending view for at least 500ms. [Vercel's guidelines](https://vercel.com/design/guidelines) suggest a delay of 150 to 300ms. This page uses 200ms. Pick one and write it down.

### Separate shapes, or the real markup?

Three plain bars are enough for a one-line row. When a row has an avatar and two lines, build the placeholder from the row's own classes, so both get their size from the same CSS. When heights vary a lot, go further and style the real elements while they are busy, with no placeholder component at all. Chrome's current guide recommends this last form.

### What it says to a screen reader

A skeleton has nothing to read, so hide it with `aria-hidden="true"` and mark its region `aria-busy="true"`. Then say "Loading" once, in a `role="status"` element (see [Accessibility](accessibility.html)). That element must be on the page, empty, before its text changes, so it belongs in the layout and not in the list.

### What an agent gets wrong here

The type in the task says `Todo[]`, the sample data is an array, and the screenshot shows a full list. Nothing in that says the array takes time to arrive, so the agent writes `todos.map(...)`. Ask for "a loading state" afterwards and you get a spinner, or bars with an invented height, because `TodoItem.style.css` says 36px for the checkbox and no file says that the finished row is 42px.

### What the templates leave to you

Copy the placement, not every detail. The `chota-*` blocks pulse between two fixed greys, so they glare on the dark theme and ignore a request for less motion. No template announces that the list is loading. And when the first load fails, `TodoList` shows its alert above "Nothing to display here. Carry on.", as if the list were known to be empty.

## Code Examples

### Basic Example: the Skeleton block across frameworks

One block, two variants, and a size chosen by the caller.

{::nomarkdown}<div class="code-tabs">{:/}

React
{% raw %}
```jsx
// templates/chota-react-redux/src/ui/skeletons/Skeleton/Skeleton.component.jsx
import "./Skeleton.style.css";

export default function Skeleton({ variant, height, width, style }) {
  return (
    <div
      className={`skeleton skeleton-${variant ? variant : "text"}`}
      style={{
        ...style,
        height,
        width,
      }}
    ></div>
  );
}
```
{% endraw %}

Angular
```ts
// templates/chota-angular-ngrx/src/ui/skeletons/Skeleton/Skeleton.component.ts
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  templateUrl: './Skeleton.component.html',
  styleUrls: ['./Skeleton.style.css'],
})
export default class SkeletonComponent {
  @Input()
  width = "100%";

  @Input()
  height = "1rem";

  @Input()
  style = {};

  @Input()
  variant = "text";

  get classes() {
    return `skeleton skeleton-${this.variant}`;
  }

  get styles() {
    return { ...this.style, height: this.height, width: this.width };
  }
}
```

```html
<!-- Skeleton.component.html -->
<div
  [style]="styles"
  [class]="classes"
></div>
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/skeletons/Skeleton/Skeleton.component.vue -->
<template>
  <div :class="getSkeletonClass()" :style="getSkeletonStyle()"></div>
</template>
<script>
import { defineComponent } from 'vue'

export default defineComponent({
  props: ['variant', 'height', 'width', 'style'],
  methods: {
    getSkeletonStyle() {
      return `
      height: ${this.height};
      width: ${this.width};
      `;
    },
    getSkeletonClass() {
      return `skeleton skeleton-${this.variant ? this.variant : 'text'}`;
    }
  }
})
</script>

<style scoped src="./Skeleton.style.css"></style>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/skeletons/Skeleton/Skeleton.component.js
import { html } from "lit";
import styles from "./Skeleton.style";
import useComputedStyles from "../../../utils/theme/hooks/useComputedStyles";

export default function Skeleton({ variant, height, width, styleCSS }) {
  useComputedStyles(this, [styles]);
  return html`
    <div
      class=${`skeleton skeleton-${variant ? variant : "text"}`}
      style=${`
        ${styleCSS || ''}
        height: ${height};
        width: ${width};
      `}
    ></div>
  `;
}
```

{::nomarkdown}</div>{:/}

There is no `loading` prop. The block is either in the tree or it is not, and the caller decides which. `stencil-wc-saga` keeps `variant`, `height` and `width`, and draws Ionic's `ion-skeleton-text`.

### Advanced Example: where the space comes from

```jsx
// templates/chota-react-redux/src/ui/organisms/TodoList/TodoList.component.jsx
// ...
export default function TodoList({ todoData, events }) {
  // ... the alert and the form, drawn in every state
      {todoData.isContentLoading ? (
        <>
          <br />
          <Skeleton height="24px" />
          <br />
          <Skeleton height="24px" />
          <br />
          <Skeleton height="24px" />
        </>
      ) : (
        // ... TodoItems, which draws the rows or the empty message
      )}
    </>
  );
}
```

The three bars add up to 72px. The other 92px of the reserved space comes from the `<br />` lines and the margin under each bar. Tidy the breaks away and 164px becomes 87px, while the test that counts three skeletons still passes.

Nothing is fetched in `chota-react-redux`, so its `Loading` story is the only place you will see these bars. In `chota-react-saga`, the `READ_TODO` action turns them on.

### Advanced Example: a skeleton that cannot drift from its row

For a row with an avatar, reuse the classes of the real row and let the text line keep its own height.

```jsx
// UserListSkeleton.component.jsx
export default function UserListSkeleton({ rows }) {
  return (
    <ul className="user-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="user-row">
          <span className="user-avatar skeleton" />
          <span className="user-name skeleton">&nbsp;</span>
        </li>
      ))}
    </ul>
  );
}
```

```css
/* Skeleton.style.css: .user-row and .user-avatar belong to the real row */
.skeleton {
  background-color: color-mix(in srgb, var(--font-color) 15%, var(--bg-color));
  /* The space is taken at once. The shape shows after 200ms. */
  animation: skeleton-wait 0s 200ms backwards;
}

@media (prefers-reduced-motion: no-preference) {
  .skeleton {
    animation: skeleton-wait 0s 200ms backwards,
      skeleton-pulse 1s 200ms infinite alternate;
  }
}

@keyframes skeleton-wait { from { opacity: 0; } }
@keyframes skeleton-pulse { to { opacity: 0.4; } }
```

Change the padding of `.user-row`, or its layout at a breakpoint, and both states follow. The colour is mixed from the [theme](theme.html), so it works under `body.dark`. The pulse animates `opacity`, which [avoids the repaint](https://web.dev/articles/animations-guide) that a moving gradient causes.

## Context Engineering

Sample data shows the loaded state. The other three exist only if you name them, and the finished height of a row shows up only in a browser.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/ui/organisms/TodoList/` (component, stories) | The state list, already written as props, and the place that chooses between the states |
| `src/ui/atoms/TodoItem/` (component, style) | The box to reserve. Add the measured height, which no file states |
| `src/ui/skeletons/Skeleton/` | The one block to reuse, so it does not draw a second kind |
| Rows per page and the delay | Two numbers it will otherwise invent |

**Leave out** the saga and the API client. A skeleton does not care what it is waiting for, and an agent that sees the request tends to start it, or time it, inside the component. Also leave out the skeletons of other components with a different shape. Their heights are correct for their own rows and get copied as if they were a standard.

### A rule worth writing down

```markdown
## Loading states (src/ui/skeletons)
- A component that waits for data has four stories: Default, Loading, Empty, Error.
- The organism picks the state. A skeleton imports no state and fetches nothing.
- The Loading story is as tall as Default with a full page of rows.
- Reuse the real row's class before typing a height.
- Skeleton on the first load only. On a refresh, keep the rows on screen.
- Take the space at once. Show the shape after 200ms, in CSS.
- aria-hidden on the skeleton, aria-busy on its region.
- Colour from theme.css. Pulse only under prefers-reduced-motion: no-preference.
```

### How to check the result

- **Stories.** This lists every component that draws a skeleton and has no `Loading` story. It prints nothing in `chota-react-redux`. In `chota-wc-saga` it names `TodoFilters`, which has a loading branch and no story file:

  ```bash
  for f in $(grep -rl "skeletons/" src/ui --include='*.component.*'); do
    grep -qs "const Loading" "$(dirname "$f")"/*.stories.* || echo "$f"
  done
  ```

- **Height.** Open the `Loading` and `Default` stories and compare the list's height in DevTools. `TodoList` differs by 6px with three todos. More than half a row means the count or the row height is wrong.
- **Layout shift.** Throttle the network, reload with the Performance panel open and read CLS. [web.dev](https://web.dev/articles/cls) calls 0.1 or less good, but the list itself should add nothing. Shifts within 500ms of a click are left out of the score, so do not skip the height check.
- **Motion.** Emulate `prefers-reduced-motion: reduce` in the DevTools Rendering panel. The blocks should stay visible and hold still.

## Common Mistakes

### 1. One boolean for four states
**Mistake:** Adding `loading` to the happy path and calling the states done.

```jsx
// ❌ BAD: a failed request and an empty list both draw nothing
const UserList = ({ loading, users }) => {
  if (loading) return <Spinner />;
  return users.map((user) => <UserRow key={user.id} user={user} />);
};
```

```jsx
// ✅ GOOD: one value names the state, and each state has an answer
const UserList = ({ status, users, onRetry }) => {
  if (status === "loading") return <UserListSkeleton rows={PAGE_SIZE} />;
  if (status === "error") return <LoadError onRetry={onRetry} />;
  if (users.length === 0) return <p>No users yet.</p>;
  return (
    <ul className="user-list">
      {users.map((user) => <UserRow key={user.id} user={user} />)}
    </ul>
  );
};
```

**Why it matters:** The bad version passes every demo, because in a demo the request works and there are users. The missing branches show up later as a blank area with no reason given and no way to retry.

### 2. Starting as "not loading"
**Mistake:** Turning the flag on inside the effect that sends the request.

```jsx
// ❌ BAD: the first render says "No users yet."
const [status, setStatus] = useState("idle");

useEffect(() => {
  setStatus("loading");
  fetchUsers().then(/* ... */);
}, []);
```

```jsx
// ✅ GOOD: nothing has arrived, so the first render is the skeleton
const [status, setStatus] = useState("loading");

useEffect(() => {
  fetchUsers().then(/* ... */);
}, []);
```

**Why it matters:** The effect runs after the first render, so people can see the empty message flash before the skeleton. If that render happens on the server, the message is in the HTML until the JavaScript runs. `chota-react-saga` has this order too: `isContentLoading` starts at `false` in `todo.initial.js`.

### 3. Returning nothing while you decide
**Mistake:** Avoiding a flash by drawing `null` for the first 200ms.

```jsx
// ❌ BAD: the page jumps when the skeleton appears
if (loading && !delayPassed) return null;
if (loading) return <UserListSkeleton rows={6} />;
```

```jsx
// ✅ GOOD: the space is held from the first frame, CSS delays the colour
if (loading) return <UserListSkeleton rows={6} />;
```

**Why it matters:** The flash is fixed and the layout shift it was meant to prevent is back. It also adds a timer, which has to be reset for every new request. The `skeleton-wait` animation above does the same job with no state.

### 4. Hiding rows people are reading
**Mistake:** Showing the skeleton whenever a request is running, refreshes included.

```jsx
// ❌ BAD: returning to the tab wipes the list
const { data: users, isFetching } = useQuery(usersQuery);
if (isFetching) return <UserListSkeleton rows={6} />;
```

```jsx
// ✅ GOOD: skeleton only while there is nothing to show
const { data: users, isPending, isLoadingError, isFetching } = useQuery(usersQuery);
if (isPending) return <UserListSkeleton rows={6} />;
if (isLoadingError) return <LoadError />;
return <UserRows users={users} aria-busy={isFetching} />;
```

**Why it matters:** By default TanStack Query refetches stale data when the window regains focus, so the bad version blanks the list each time somebody comes back to the tab. React's `Suspense` does the same to content that suspends again, unless the update is wrapped in `startTransition`.

## Quick Quiz

{% include quiz.html id="skeleton-1"
   question="A list shows 10 rows per page and its skeleton draws three bars of the right height. What happens when the data arrives?"
   options="A|Nothing visible, because the bars have the right height;;B|Everything below the list moves down;;C|The rows are cut off after the third;;D|The skeleton repeats until 10 rows are ready"
   correct="B"
   explanation="The reserved space is rows times height, and only the height was right. Seven rows of space are missing, so whatever follows the list is pushed down by that much." %}

{% include quiz.html id="skeleton-2"
   question="An agent must write a skeleton for a todo row. Which file helps it most to get the size right?"
   options="A|<code>Skeleton.component.jsx</code>, which draws the block;;B|<code>todo.operations.js</code>, which loads the todos;;C|<code>TodoItem.style.css</code>, which styles the row;;D|<code>todo.initial.js</code>, which holds the loading flag"
   correct="C"
   explanation="The size belongs to the real row, so start from the row's stylesheet, and add its measured height if you have it. The Skeleton file shows which props exist, but the caller has to supply the height. The other two say when to wait, and not how much space to hold." %}

{% include quiz.html id="skeleton-3"
   question="Someone presses Refresh on a list that is already loaded. What should the list show while the request runs?"
   options="A|The rows it had, marked as busy;;B|The skeleton, because a request is running;;C|An empty list, because the old rows may be out of date;;D|A spinner in place of the rows"
   correct="A"
   explanation="A skeleton holds space when there is nothing to show. Here there is something, and people may be reading it. Keep the rows, set <code>aria-busy</code> and swap them when the new data is in." %}

{% include quiz.html id="skeleton-4"
   question="An agent reports that the loading state is done. Which evidence best shows that the skeleton does its main job?"
   options="A|A test that finds three <code>.skeleton</code> elements;;B|A screenshot of the Loading story;;C|A smooth pulse at 60 frames per second;;D|Loading and Default stories of equal height"
   correct="D"
   explanation="The main job is to hold the space. A test that counts blocks passes with blocks of any size, and a screenshot of one state cannot show a difference between two." %}

{% include quiz.html id="skeleton-5"
   question="Most responses take 120ms, and the skeleton flashes. What is the best fix?"
   options="A|Return <code>null</code> for the first 200ms;;B|Render it at once and delay its colour in CSS;;C|Hold every response back until 500ms have passed;;D|Replace the skeleton with a small spinner, which is less noticeable when it flashes"
   correct="B"
   explanation="The space must exist from the first frame, and only the colour can wait. Returning null brings the layout shift back, and holding fast responses back makes everybody wait for the slow ones." %}

## References

- [Skeleton loading pattern](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/skeleton), Chrome for Developers, December 2026: written for coding agents. Styles the real elements in place, with the accessibility and motion rules
- [Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/), Nielsen Norman Group, 2023, last reviewed September 2026: when a skeleton, a spinner or a progress bar fits
- [Optimize Cumulative Layout Shift](https://web.dev/articles/optimize-cls), web.dev: reserving space for content that arrives late
- [aria-busy](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy), MDN
- [Suspense](https://react.dev/reference/react/Suspense#preventing-already-revealed-content-from-hiding), React documentation: fallbacks, and keeping content that is already on screen
- [Background Fetching Indicators](https://tanstack.com/query/latest/docs/framework/react/guides/background-fetching-indicators), TanStack Query documentation
- [Story](story.html): where the four states become something you can open and measure
- [Organism](organism.html): the level that chooses between them
