---
title: "Selectors: derive, don't store"
layout: lesson
course: state-layer
slug: selectors
term: state/selectors
skill: state-selectors
practice: memoized-selector
description: "Selectors are the read layer between store and UI. Learn why memoisation depends on reference equality, and how to spot the selector that re-renders everything."
insight: "Selectors are a store's computed properties. They turn raw state into exactly what a component needs, and memoisation means the work runs again only when an input changes by reference. They also hide the shape of state, so a refactor touches selectors instead of every component."
---

## The read layer

Every lesson so far has covered the write path. Selectors are the read path: pure functions that take state and return the shape a component renders. The [Selectors]({{ '/state/selectors.html' | relative_url }}) doc calls them the read API of the store. They give you:

- a stable reference, when a memoised selector's inputs have not changed
- reuse of the same logic across components
- view models that combine several slices
- a hidden state shape, so components don't depend on it
- testability, because they are pure functions

The `state-selectors` skill turns that into rules. Compute derived data in selectors and never store it. Components never read `state.todos.items` directly. Keep each selector next to its slice, and keep the prefix your repository has: the templates use `getXxx`, Redux recommends `selectXxx`.

## Read the template's selector

The Redux-family templates all ship the same `getVisibleTodos(todo, filter)`; see `templates/chota-react-redux/src/state/todo/todo.selectors.js`. It switches on `SHOW_ALL`, `SHOW_COMPLETED` and `SHOW_ACTIVE`, filters `todoItems`, throws on an unknown filter, and returns `{ ...todo, todoItems: visibleTodos }`. Pinia exposes the same logic as a `visibleTodos` getter on the todo store, and NgRx wraps it in `createSelector` from `@ngrx/store`.

That return statement deserves a second look. It builds a new object on every call, so any subscriber that compares by reference sees a change every time. In the doc's measurement, ten theme changes render a component using it ten more times, although it never reads the theme. With a short list you will not notice. With the practice question's 5,000 items, every store update filters the list again.

## Memoisation is reference equality

A memoised selector is built with `createSelector(...inputSelectors, resultFn)`. When the state changes, it runs each input selector, and if every result is `===` to the one it remembers, it returns the cached result without calling `resultFn`. So memoise a selector that returns a new array or object. A plain lookup is already stable. Three consequences are easy to miss:

- **Memoisation only works if the reducers are immutable.** A mutated array keeps its reference, so the selector keeps returning stale data.
- **Input selectors must only look up.** Filter inside one and it returns a new array after every action, so the cache never helps. Filter in `resultFn`.
- **How much is remembered depends on the library.** Reselect 5 keeps a result per distinct set of arguments, so one shared parametrised selector serves every caller. NgRx remembers only the last call, as Reselect 4 did, so there you still need a selector factory.

The doc's boundary completes the picture. A selector returns data, never handlers. An `addTodo: (text) => dispatch(...)` inside a selector's result belongs in the component.

## Ask for it like this

```text
Add selectVisibleProducts(state) in products.selectors.js using createSelector.
Inputs: selectProducts, selectFilter, selectSearchTerm. No derived field in state.
Containers use the selector, never state.products directly.
Test: change another slice, expect the same reference (toBe),
and recomputations() still at 1.
```

The practice question has you build that `createSelector` yourself, `recomputations()` counter included. Once you have written the cache by hand, you can tell from a diff whether an agent's selector will ever hit it.
