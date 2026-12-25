---
title: Events
layout: doc
slug: events
reviewed: 2026-12-24
---

# Events

> - Data goes down through props, news comes up through events
> - DOM events climb the tree by themselves, component events go up one level
> - A name and a payload: write both down before anyone writes the handler

## Key Insight

An event is a message that something happened, sent upward by an element or a component that does not decide what the news means. The browser sends its own events up the whole DOM tree. Component events do not travel like that. In every Elegant template a layer hears only its direct child, then chooses what to pass on.

That step in the middle is where "the button was clicked" becomes "todo 7 should go". It is also the part you have to specify. An agent can write a handler in any style you like, but it cannot know the event's name, its payload or the layer that adds the id. Those three belong in the request.

## Detailed Description

[Props](props.html) are the half of a component's contract that goes in. Events are the half that comes out. The component announces, the parent interprets, and neither needs to know how the other works.

### Two kinds of event

**DOM events** are sent by the browser. A click goes down from `window` to the element (capturing), reaches it, and comes back up (bubbling), so any ancestor can listen. `event.target` is the innermost element that was hit. `event.currentTarget` is the one holding the listener. They are often different.

**Component events** are sent by your code, and they stop at the parent. In React the event is a function passed as a prop. The [Vue](https://vuejs.org/guide/components/events.html) and [Angular](https://angular.dev/guide/components/outputs) documentation both say that component events do not bubble. A `CustomEvent` does not bubble either, unless you ask it to. Stencil's `@Event()` does ask: its events bubble and leave the shadow root by default.

Shadow DOM adds a question: can the event leave the shadow root? A native `click` or `input` can, because it is *composed*. A native `change` cannot, so a web component that wraps an input has to send its own event for it.

### One click, one level at a time

This is what happens in the React template when somebody deletes a todo:

| Layer | Event it reports | Payload |
| --- | --- | --- |
| `<button>` | `click` | DOM event |
| `IconButton` atom | `onClick` | DOM event |
| `TodoItem` atom | `onDeleteClick` | DOM event |
| `TodoItems` molecule | `onDeleteClick` | `todo.id` |
| `TodoList` organism | `onTodoDelete` | `todo.id` |
| [Container](../server/container.html) | dispatches `deleteTodo` | `{ id }` |

The molecule is the important row. It maps over the todos, so it is the first layer that knows which one was clicked. It drops the DOM event and sends the id. Everything above it works with plain values, which is why a test can call `onTodoDelete(7)` without faking a click.

Events have no folder of their own. The names live in each component's props, and the handlers live in `src/containers`, collected in one `events` object that the organism receives.

### Naming

Name what happened, never what should be done about it. `onDeleteClick` leaves the decision with the parent. `dispatchDelete` or `setTodos` has already made it.

- **Atoms** use the native name: `onClick`, `onChange`.
- **Molecules** add the subject: `onDeleteClick`, `onTodoAdd`. If a shortcut or a swipe can cause it too, `onDelete` will age better than `onDeleteClick`.
- **Organisms** use the words of the feature: `onTodoCreate`, `onTodoToggleUpdate`. The [action](../state/actions.html) comes after that, in the container.

The Angular guide advises against the `on` prefix. The Angular template keeps it, so that one event has one name in every framework. Either choice works. Two conventions in one repository do not. In Stencil you declare `deleteClick`, and its JSX adds the `on`.

Do not reuse a native name for a custom event. A component that re-emits `click` can report the same click twice: once from your code and once from the browser. Vue has this problem when `click` is missing from `emits`, and web components have it because the native event is composed.

### Where the listener lives

**In a list**, a handler on each row is normal framework code, and all the templates do it. [React attaches its handlers at the root](https://react.dev/reference/react-dom/components/common#react-event-object) anyway. Delegation, meaning one listener on the parent that finds the row with `event.target.closest("[data-id]")`, is for DOM code you write by hand and for rows the server renders.

**On `window` or `document`**, a framework cleans up only what it added itself, such as an Angular `(window:resize)` binding. A listener you add with `addEventListener` is yours to remove. No template has one today, so an agent finds no example to follow and you should give it one.

**On an event bus**, almost never. A global emitter hides who listens to what. If two distant parts of the page care about the same event, that is a job for the [store](../state/store.html).

### Defaults and propagation

`preventDefault()` and `stopPropagation()` are often swapped. `preventDefault()` cancels what the browser would do next: send the form, follow the link. `stopPropagation()` hides the event from every ancestor, including click-outside handlers and analytics, and cancels nothing. The first belongs in every submit handler that replaces the browser's. The second needs a reason. The templates use it once, in Stencil's `FilterGroup`, with a comment explaining which listener must not hear it.

### Events that fire all the time

`input`, `scroll` and `pointermove` can fire many times a second. Update what the user is looking at straight away, and debounce the expensive part, such as a search request. A slow click or key handler shows up in [Interaction to Next Paint](https://web.dev/articles/inp), where 200 ms or less is good.

Add `wheel` and touch listeners with `passive: true` unless you must cancel them, so the browser can scroll without waiting for your code. React already registers `onWheel`, `onTouchStart` and `onTouchMove` as passive. Calling `preventDefault()` in one of those does nothing except log an error. Use a ref and `addEventListener` with `passive: false` instead.

### What generated code gets wrong here

Each of these passes a mouse click in a demo:

- **The whole event goes up.** With no payload in the request, the shortest code passes `e` along, and the container ends up reading `e.target.value`.
- **The event is made to bubble.** A custom event does not reach a distant listener, and adding `composed: true` looks like the fix. The missing fact is that the layer in between was meant to pass it on.
- **A key handler joins a click handler.** "Make it [accessible](accessibility.html)" becomes `onKeyDown` on a `<button>` that already answers to the keyboard.
- **The name crosses frameworks, the moment does not.** React's `onChange` fires on every keystroke. The native `change` that the Lit `Input` forwards as `onChange` waits until the user leaves the field or presses Enter.

## Code Examples

### Basic Example: TodoItems, where a click gets its id

The same molecule in four templates. Look at the delete line in each: it receives an event with no useful payload and reports a new one that carries `todo.id`.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/molecules/TodoItems/TodoItems.component.jsx
// ...
const TodoItems = ({ todos, isDisabled, onToggleClick, onEditClick, onDeleteClick }) => {
  return todos && todos.length ? (
    <ul className="todo-items">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          id={todo.id}
          {...todo}
          isDisabled={isDisabled}
          onToggleClick={() => onToggleClick(todo)}
          onEditClick={() => onEditClick(todo)}
          onDeleteClick={() => onDeleteClick(todo.id)}
        />
      ))}
    </ul>
  ) : (
    <p className="text-center empty-text">Nothing to display here. Carry on.</p>
  );
};
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/molecules/TodoItems/TodoItems.component.ts
// ...
export default class TodoItemsComponent {
  @Input() todos: any[] = [];
  @Input() isDisabled = false;

  @Output() onToggleClick = new EventEmitter<any>();
  @Output() onEditClick = new EventEmitter<any>();
  @Output() onDeleteClick = new EventEmitter<any>();
}
```

```html
<!-- templates/chota-angular-ngrx/src/ui/molecules/TodoItems/TodoItems.component.html -->
@if (todos && todos.length) {
  <ul class="todo-items">
    @for (todo of todos; track todo.id) {
      <app-todo-item
        [id]="todo.id"
        [text]="todo.text"
        [completed]="todo.completed"
        [isDisabled]="isDisabled"
        (onToggleClick)="onToggleClick.emit(todo)"
        (onEditClick)="onEditClick.emit(todo)"
        (onDeleteClick)="onDeleteClick.emit(todo.id)"
      ></app-todo-item>
    }
  </ul>
} @else {
  <p class="text-center empty-text">Nothing to display here. Carry on.</p>
}
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/molecules/TodoItems/TodoItems.component.vue -->
<template>
  <div>
    <ul v-if="todos && todos.length" class="todo-items">
      <template v-for="todo in todos" v-bind:key="todo.id" >
        <TodoItem :id="todo.id" :completed="todo.completed" :text="todo.text" @onToggleClick="$emit('onToggleClick', todo)" @onEditClick="$emit('onEditClick', todo)" @onDeleteClick="$emit('onDeleteClick', todo.id)" />
      </template>
    </ul>
    <p v-else class="text-center empty-text">Nothing to display here. Carry on.</p>
  </div>
</template>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/molecules/TodoItems/TodoItems.component.js
// ...
function TodoItems({ todos, isDisabled }) {
  useComputedStyles(this, [style]);

  return todos && todos.length ? html`
    <ul class="todo-items">
      ${todos.map((todo) => html`
        <app-todo-item
          .key=${todo.id}
          .id=${todo.id}
          .text=${todo.text}
          .completed =${todo.completed}
          .isDisabled=${isDisabled}
          @onToggleClick=${() => emit(this, "onToggleClick", todo)}
          @onEditClick=${() => emit(this, "onEditClick", todo)}
          @onDeleteClick=${() => emit(this, "onDeleteClick", todo.id)}
        ></app-todo-item>
      `)}
    </ul>
  ` : html`
    <p class="text-center empty-text">Nothing to display here. Carry on.</p>
  `;
};
```

{::nomarkdown}</div>{:/}

React's version is a plain function call. The other three send an event under the same name. In the Lit template the container still unwraps `e.detail` itself. Stencil's `TodoList` does that in the organism, so its container receives plain values, and that is the better of the two.

### Practical Example: an event that must stop at the boundary

Stencil makes `@Event()` bubble and cross shadow roots by default. The template turns both off, and says why where the next author will see it.

```tsx
// templates/stencil-wc-saga/src/ui/atoms/TodoItem/TodoItem.component.tsx
// ...
export class AppTodoItem {
  @Prop() text = '';
  @Prop() completed = false;

  // Not bubbling and not composed: TodoItems listens on each item and emits an
  // event of the same name with the todo in it. A composed event also fires on
  // every shadow host it crosses, so this one would arrive there too, empty.
  @Event({ bubbles: false, composed: false }) toggleClick: EventEmitter<void>;
  @Event({ bubbles: false, composed: false }) editClick: EventEmitter<void>;
  @Event({ bubbles: false, composed: false }) deleteClick: EventEmitter<void>;
  // ...
}
```

The type is part of the contract. `EventEmitter<void>` says that the atom has nothing to add, and the molecule's `EventEmitter<string>` on `deleteClick` says that it adds the id.

### Advanced Example: a listener on window

A keyboard shortcut has no element to live on, so it needs a hook that cleans up after itself. This one is not from a template. It needs React 19.2 for `useEffectEvent`.

```jsx
import { useEffect, useEffectEvent } from "react";

export default function useShortcut(key, onPress) {
  const onKeyDown = useEffectEvent((event) => {
    if (event.key !== key || event.isComposing) return;
    if (event.target.closest("input, textarea, [contenteditable]")) return;
    event.preventDefault();
    onPress();
  });

  useEffect(() => {
    const controller = new AbortController();
    window.addEventListener("keydown", onKeyDown, { signal: controller.signal });
    return () => controller.abort();
  }, []);
}
```

The listener is added once and still calls the latest `onPress`, so the caller can pass an inline function. Aborting the controller removes every listener that was given its signal, with no need to repeat the arguments.

## Context Engineering

Most of an event is invisible in one file. `TodoItem` shows a name, and the payload is decided in another file. Give the agent the chain, or it will invent one.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/ui/molecules/TodoItems/` | The layer where an event gets its payload, and the pattern to copy |
| `src/containers/TodoListContainer.jsx` | The `events` object: the names and arguments the top of the chain expects |
| `src/ui/organisms/TodoList/TodoList.type.ts` (Stencil) | The same contract as a type: five names, five payloads |
| `src/utils/events/emit.js` (Lit) | Eight lines that show custom events neither bubble nor compose |
| [`ui-events`](/skills/ui-events/SKILL.md) skill | Defaults, cleanup and keyboard rules |

**Leave out** the reducers, the sagas and the action types. No component mentions `DELETE_TODO`, and a prop named after it would describe the store's work instead of what the user did.

In the request itself, write the events as signatures: `onCancelClick()`, `onQuantityChange(quantity: number)`. One line settles the name, the payload and which layer has to know the id.

### A rule worth writing down

```markdown
## Events (src/ui)
- Name an event `on` + what happened: onDeleteClick, onTodoAdd. Never setX, dispatchX.
- Before writing a component, list its events with their payloads.
- DOM events stop at the molecule. From there up, pass an id, a value or the item.
- Custom events use bubbles: false, composed: false. Each layer re-emits.
- Never give a custom event a native name such as click or change.
- No key handler for Enter or Space on a button: the browser already clicks it.
- Every addEventListener has a cleanup in the same function.
- stopPropagation needs a comment naming the listener it protects.
```

### How to check the result

- **Once, with the payload.** `npx vitest run src/ui/molecules/TodoItems` in `templates/stencil-wc-saga` passes 3 tests in a real Chromium. Make the three events in `TodoItem` bubble and compose, and one test fails: the handler gets a second call with `null`. Assert the full list of calls, because "was called" cannot see that.
- **No DOM events in containers.** `grep -rnE "\be(vent)?\.(target|currentTarget)" src/containers` prints nothing in any template.
- **Keyboard.** Focus the control in a test, press Enter once, and expect exactly one call. A click test passes either way.
- **Leaks.** Run `getEventListeners(window)` in the Chrome DevTools console, open and close the screen three times, and run it again. The counts should match.

## Common Mistakes

### 1. Reading the id back from the click
**Mistake:** Storing the id in the markup and asking `event.target` for it.

```jsx
// ❌ BAD: a click on the icon has the <img> as its target, and that has no id
<button data-id={todo.id} onClick={(e) => onDeleteClick(e.target.dataset.id)}>
  <img src={trashIcon} alt="remove" />
</button>
```

```jsx
// ✅ GOOD: the layer that maps over the todos already has the id
<IconButton iconName="trash-2" alt="remove" onClick={() => onDeleteClick(todo.id)} />
```

**Why it matters:** It works if you hit the button's padding and fails if you hit the icon. Even then `dataset` returns the string `"7"`. The Redux template's ids are numbers, so the strict comparison in its reducer never matches and nothing is deleted. In hand-written DOM code use `currentTarget` or `closest()`.

### 2. Making a custom event bubble so that it arrives
**Mistake:** The listener two levels up hears nothing, so the event is opened to the whole page.

```js
// ❌ BAD: now it also fires on every host on the way up
const emit = (el, eventName, data) => {
  el.dispatchEvent(new CustomEvent(eventName, {
    detail: data, bubbles: true, composed: true,
  }));
};
```

```js
// ✅ GOOD: one level, then the parent decides
// templates/chota-wc-saga/src/utils/events/emit.js
const emit = (el, eventName, data) => {
  let event = new CustomEvent(eventName, {
    detail: data
  });
  el.dispatchEvent(event);
}
```

**Why it matters:** We made this change in a copy of the Lit template. One click on a todo's bin icon called the delete handler four times, twice with the id and twice with an event object. Nothing in the diff looks wrong, and with a request behind the handler those are four requests.

### 3. A key handler on a native button
**Mistake:** Adding keyboard support that the element already has.

```jsx
// ❌ BAD: Enter fires keydown, then the browser's own click
<button
  onClick={onSave}
  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onSave(); }}
>
  Save
</button>
```

```jsx
// ✅ GOOD: a click is a click, whatever caused it
<button type="button" onClick={onSave}>Save</button>
```

**Why it matters:** Each key press saves twice, and only for the people who use the keyboard. If a key handler seems necessary, the element is probably a `<div>`: change the [element](element.html), not the events.

### 4. A cleanup that removes nothing
**Mistake:** Passing a new function to `removeEventListener`.

```jsx
// ❌ BAD: the second arrow is a different function from the first
useEffect(() => {
  window.addEventListener("resize", () => onResize(window.innerWidth));
  return () => window.removeEventListener("resize", () => onResize(window.innerWidth));
}, [onResize]);
```

```jsx
// ✅ GOOD: abort the signal, and there is nothing to match
useEffect(() => {
  const controller = new AbortController();
  window.addEventListener("resize", () => onResize(window.innerWidth), {
    signal: controller.signal,
  });
  return () => controller.abort();
}, [onResize]);
```

**Why it matters:** The bad version has a cleanup, so it passes a review that looks for one. We ran it with an inline `onResize` in Strict Mode: after three re-renders, one resize called the handler five times.

## Quick Quiz

{% include quiz.html id="events-1"
   question="A click on a bin icon has to end as a delete action for one todo. Which layer should add the id to the event?"
   options="A|The IconButton atom, through a data attribute;;B|The molecule that maps over the todos;;C|The container, by reading event.target;;D|The reducer, from the last selected todo"
   correct="B"
   explanation="TodoItems is the first layer that knows which todo the row belongs to. It drops the DOM event and reports the id. An atom has no idea what it is used for, and a container that reads event.target depends on the markup below it." %}

{% include quiz.html id="events-2"
   question="A page does not hear a custom event sent three shadow roots down. An agent suggests bubbles: true, composed: true. What do you ask for instead?"
   options="A|A listener on window, removed on disconnect;;B|A store dispatch inside the component that sends it;;C|Each layer in between re-emits it with what it knows;;D|The same flags, plus stopPropagation() at the page"
   correct="C"
   explanation="A composed event fires on every host it crosses, so a layer that also re-emits the name delivers it more than once. Passing it on one level at a time keeps each payload deliberate." %}

{% include quiz.html id="events-3"
   question="To make a &lt;button&gt; accessible, generated code adds onKeyDown for Enter and Space next to its onClick. What is the effect?"
   options="A|Keyboard users trigger the action twice;;B|Nothing, because React merges the two events;;C|Screen readers now announce the shortcut;;D|The button can finally be used without a mouse"
   correct="A"
   explanation="The browser already turns Enter and Space on a button into a click. The extra handler runs as well, so each press counts twice. A test that only clicks will not notice." %}

{% include quiz.html id="events-4"
   question="You are about to ask an agent for an OrderRow component. Which line saves the most rework?"
   options="A|Follow best practices for event handling;;B|Here is <code>orders.reducer.js</code>, so you can see how cancelling an order works;;C|Use event delegation for all clicks;;D|Events: <code>onCancelClick()</code>, <code>onQuantityChange(quantity: number)</code>"
   correct="D"
   explanation="Names and payloads are the part the repository cannot supply. The reducer invites names that describe the store, and delegation solves a problem that framework code does not have." %}

{% include quiz.html id="events-5"
   question="An effect adds a resize listener. Which check best shows that its cleanup works?"
   options="A|Searching the file for removeEventListener;;B|Comparing getEventListeners(window) before and after three mounts and unmounts;;C|The component renders without a warning"
   correct="B"
   explanation="A cleanup can be present and still remove nothing, for example when it passes a new arrow function. Counting the listeners tests the result, not the text." %}

## References

- [DOM Standard: Events](https://dom.spec.whatwg.org/#events), WHATWG: how an event is dispatched, bubbles and crosses shadow roots
- [EventTarget: addEventListener()](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener), MDN: `passive`, `once` and `signal`
- [Event: composed](https://developer.mozilla.org/en-US/docs/Web/API/Event/composed), MDN
- [Responding to Events](https://react.dev/learn/responding-to-events), React documentation: naming handler props, and passing handlers instead of relying on propagation
- [React 19.2](https://react.dev/blog/2025/10/01/react-19-2), The React Team, October 2025: `useEffectEvent`, which separates an event from the effect that listens for it
- [Stop Using CustomEvent](https://justinfagnani.com/2025/06/25/stop-using-custom-event/), Justin Fagnani, June 2025: the case for a typed `Event` subclass over `detail`
- [Props](props.html): the half of the contract that goes in
- [Actions](../state/actions.html): what an event becomes once a container has interpreted it
