---
title: "Middleware: the pipeline between dispatch and reducer"
layout: lesson
course: state-layer
slug: middleware
term: state/middleware
skill: state-middleware
practice: middleware-order
description: "Middleware is for rules that cover every feature. Learn the store => next => action shape, why order matters, and what each template already has installed."
insight: "Middleware sees every action between dispatch and the reducer, which makes it the home for rules that cover the whole app, such as logging, analytics and crash reports. It is a pipeline, not a switch: its order and its calls to next() decide what every later step sees."
---

## The shape

Middleware has one signature: `store => next => action => { … }`. Inside it, you can read the state, dispatch new actions, inspect the current one, pass on a changed copy, or stop it altogether. Calling `next(action)` passes the action on to the next middleware, and from the last one to the reducer. The [Middleware]({{ '/state/middleware.html' | relative_url }}) doc splits the inner function at that call: code before it sees the old state, and code after it sees the new one.

```js
const logger = (store) => (next) => (action) => {
  console.log('dispatching', action.type);
  const result = next(action);   // the rest of the chain, then the reducer
  console.log('next state', store.getState());
  return result;
};
```

## Middleware or operation?

Ask how many features the rule covers. If it covers actions of any feature, write a middleware. If one feature reacts to its own action, such as saving a new todo, write an operation in that feature's folder. No template contains a hand-written middleware. What they start with decides which code an agent may write:

- **Saga.** `templates/chota-react-saga/src/state/index.js` installs one middleware, with `applyMiddleware(sagaMiddleware)`. It runs `addTodos` from `todo/todo.operations.js`. Dispatching a function throws, because there is no thunk.
- **NgRx.** There is no chain. The effects in `templates/chota-angular-ngrx/src/app/state/todo/todo.effects.ts` run after the reducer, so they cannot block an action or change it.
- **Pinia.** There is no chain either. The request is an `async` store action, in `templates/chota-vue-pinia/src/state/todo/todo.operations.js`.
- **RTK.** `configureStore` already includes thunk, plus checks in development.

## Order and next()

The practice quiz tests the contract behind three things agents get wrong:

1. **A guard clause that swallows the rest.** `if (!events[action.type]) return;` skips `next(action)`, so every other action stops there. The reducer never sees it, and the UI silently does nothing.
2. **`next` and `dispatch` swapped.** Send a new action with `store.dispatch()`, which starts at the top of the chain. Pass the current one along with `next`. Dispatching the current action again sends it back through this same middleware, over and over.
3. **The wrong order.** The chain works like an onion: the action passes in through every layer, then control unwinds back out. With `applyMiddleware(logger, thunk)`, the logger receives the raw thunk function instead of an action. So the logger goes last, and a crash reporter goes first, where its `try`/`catch` covers the rest.

## Review checklist

- Each custom middleware serves more than one feature. One feature's request lives in its operations, effects or thunks.
- Every middleware calls `next(action)` once, synchronously, and returns its result, unless blocking the action is the documented intent.
- New actions go out through `store.dispatch`, and the current action is passed on with `next`.
- On RTK, the defaults are extended with `getDefaultMiddleware().concat()`, not replaced.
- Analytics and logs list the action types they report, and send no payload.
