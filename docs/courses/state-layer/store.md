---
title: "Store: one source of truth, one way in"
layout: lesson
course: state-layer
slug: store
term: state/store
skill: state-store
practice: simple-store
description: "What separates a store from a global object, how each template wires one up, and how to stop an agent turning it into a junk drawer."
insight: "A store is the single source of truth for shared state. Its rules are what make it more than a global object: one location, changes only through a defined surface, and subscriptions by slice. Review an agent's store against those rules, not by whether the code runs."
---

## Four properties, not one object

The [Store]({{ '/state/store.html' | relative_url }}) doc lists four properties that separate a store from any other global object:

1. **Central.** There is one tree, so there is one place to look.
2. **Predictable.** State changes only through dispatched actions or store actions.
3. **Reachable.** Any container at any depth can read state without passing it down through props.
4. **Observable.** Subscribers hear about changes, and a component re-renders only when the part it selected is different.

Those properties are what make time-travel debugging, action replay, undo/redo and crash reports possible, since every change arrives as a recorded action. Now picture a module-level `let user = {}` that an agent imports into five files. Every file can reach it, but nothing controls a change to it or announces one.

## The same store, five spellings

Every template sets up its store in a few lines, and comparing them shows what is essential:

- `templates/chota-react-redux/src/state/index.js` calls `createStore(reducer, …)` and connects the DevTools extension.
- `templates/chota-react-rtk/src/state/index.js` calls `configureStore({ reducer: rootReducer })`, which sets up DevTools and thunk middleware for you.
- `templates/chota-react-saga/src/state/index.js` uses `createStore` with `applyMiddleware(sagaMiddleware)`, then `sagaMiddleware.run(sagas)`.
- `templates/chota-angular-ngrx/src/app/app.config.ts` registers `provideStore(reducers)` and `provideEffects([TodoEffects])` through Angular's dependency injection.
- `templates/chota-vue-pinia/src/main.ts` calls `createPinia()` once. Each `defineStore('todo', { state, getters, actions })` under `src/state` hangs from it, so read a `defineStore` as a slice. There is no root reducer.

What they share is the essential part. State is organised by domain (`todo`, `filters`, `config`), and there is exactly one way to change it.

## What to reject in review

Together, the doc's Common Mistakes and the skill's DON'T list make a review checklist:

- Component-local UI state such as `modalOpen` or `inputValue` in the store. Move it back to the component.
- A reducer that calls `state.items.push(...)` and then returns `state`. It hands back the same reference, so no subscriber sees the change.
- A slice per screen, such as `homePage` and `archivePage`, or a flat store with `userName` and `cartTotal` side by side. Group state by domain, so each fact is stored once and has one reducer.
- Values computed from other state but stored anyway, or values that cannot be serialised, such as functions and class instances.
- A second store created "just for this feature". It cannot read the first one's state.
- A module-level store in server-rendered code, where one request can read what another wrote.

## Build the smallest one

The practice question strips a store down to its contract. `getState()` reads the state. `dispatch(action)` runs the reducer and notifies listeners. `subscribe(listener)` returns a function that unsubscribes. On creation, the store dispatches `@@INIT` so reducers can set their initial state. Once you have written those three methods, any store an agent produces is readable, whether it is Redux, NgRx or Pinia. Each one is the same three ideas in different syntax.

A prompt that uses the term precisely:

```text
Add a cart slice to the existing store. Do not create a new store.
Cart state is { items: [], isLoading: false, error: '' }, the flag names todo uses.
Derive the total in a selector.
State changes only through actions; no component mutates cart state.
```
