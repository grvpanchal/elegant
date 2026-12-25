---
title: "Events: the contract coming out"
layout: lesson
course: ui-layer
slug: events
term: ui/events
skill: ui-events
practice: event-delegation
description: "Name what a component reports, where its listener lives and what the browser does by default: the three event decisions agents leave implicit."
insight: "Events are how the browser, and your components, say that something happened. The browser's own travel: capturing down, the target, bubbling up. A component's stop at the parent, which decides what to pass on. Tell an agent each event's name, its payload and the layer that adds the id, because the code does not say."
---

## One idea, four spellings

Props are the half of the contract that goes in. Events are the half that comes
out. The same Button atom reports a click in every template. React passes
`onClick` as a prop. Angular declares
`@Output() onClick = new EventEmitter<Event>()` in
`templates/chota-angular-ngrx/src/ui/atoms/Button/Button.component.ts`. Vue calls
`$emit('onClick')` in `templates/chota-vue-pinia/src/ui/atoms/Button/Button.component.vue`.
The Web Components template sends a `CustomEvent` through
`templates/chota-wc-saga/src/utils/events/emit.js`. That event neither bubbles
nor crosses a shadow root, so only a listener on the component itself hears it.
Four conduits, one model: the component reports what happened, and the parent
decides what it means.

The React `TodoList` organism makes the split visible. It destructures five
callbacks from its `events` prop (`onTodoCreate`, `onTodoEdit`, `onTodoUpdate`,
`onTodoToggleUpdate`, `onTodoDelete`) and never dispatches anything itself. Ask
an agent for the event names as part of the interface, or you will get a
component that reaches for the store to do the parent's job.

## Where the listener lives

A DOM event moves in three phases: capturing from the window down to the target,
the target itself, then bubbling back up. Bubbling is what makes
**delegation** work. You attach one listener to a stable ancestor and resolve
the source with `event.target.closest(...)`, as the `ui-events` skill shows.
Delegation also covers rows added later, because the listener sits on the
container rather than on rows that did not exist yet.

It is for DOM code you write by hand and for rows the server renders. In
framework code a handler on each row is normal, and all the templates have one:
React attaches its handlers at the root anyway, and the molecule that maps over
the todos already knows each id.

The practice quiz makes the placement precise. For a hand-written list of a
thousand rows, the listener belongs on the `<ul>` or `<table>`, the nearest
common ancestor, not on `document` or `window`. Delegation does not cancel the
browser's default action; that is a separate call.

## Defaults and cleanup

`preventDefault()` stops what the browser would do (follow a link, submit a
form). `stopPropagation()` stops every ancestor from hearing the event. They
are not interchangeable. A submit handler with no `preventDefault()` reloads the
page and throws away the single-page app. `AddTodoForm` calls
`e.preventDefault()` on its first line for that reason.

One of the doc's Common Mistakes is a cleanup that removes nothing, because it
passes a new arrow function to `removeEventListener`. The doc's fix is an
`AbortController` whose `signal` removes every listener at once.

## Review checklist

- Are the component's events named in its interface, with their payloads?
- From the molecule up, does each event carry an id, a value or the item, and
  never the DOM event?
- Does every `addEventListener` have a cleanup that really removes it?
- Does each submit handler call `preventDefault()`, and is every
  `stopPropagation()` justified?
- Are wheel and touch listeners `{ passive: true }`, and is every click target a
  native button or link, so that the keyboard works without a key handler?
