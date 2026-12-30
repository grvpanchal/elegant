---
title: Middleware
layout: doc
slug: middleware
reviewed: 2026-12-24
---

# Middleware

> - The one place in a store that sees every action from every feature
> - For rules that cover the whole app: logging, analytics, crash reports
> - An ordered list, where one missing `next(action)` stops everything after it

## Key Insight

Middleware is code inside the store that every dispatched action passes through before it reaches a reducer, whichever feature sent it. That reach is the reason to use it and the reason to be careful with it. Logging, analytics and crash reports need it: written once, they also cover features nobody has built yet. The request that saves a todo does not need it, and belongs in that feature's operations.

For an agent, the installed middleware is also a fact it cannot guess. Dispatching a thunk works in one of our Redux templates and throws in the others, and the difference is a few lines in `src/state/index.js`. Show it that file first.

## Detailed Description

A Redux middleware is three nested functions: `store => next => action`. The outer one receives `getState` and `dispatch`. The middle one receives `next`, which is the rest of the chain. The inner one runs for every action. Code before `next(action)` sees the old state, and code after it sees the new one.

This page is about store middleware. The request middleware of Express and Next.js shares only the name, and Next.js 16 renamed its version to [proxy](../server/proxy.html). In a prompt, write "store middleware".

### What it may do with an action

- **Pass it on.** Call `next(action)` and return the result. Loggers and analytics do only this.
- **Change it.** Pass a copy to `next`, for example with a timestamp in `meta`. Mutating the original also changes the object the caller still holds.
- **Stop it.** Do not call `next`. Thunk does this on purpose: it runs the dispatched function, and the reducer never receives it.
- **Start another.** Send a new action with `store.dispatch`, so that it enters at the top of the chain. Sent with `next`, it skips every middleware placed earlier. Never dispatch the action you just received: it comes back to the same line until the stack overflows.

A middleware that only passes actions on is easy to review and easy to remove. One that changes or stops them alters features that never mention it, so write down why it exists.

### Middleware or operation?

Ask how many features the rule covers.

- **One feature reacts to its own action.** Write a saga, an effect or a thunk in that feature's [operations](operations.html).
- **The rule covers actions of any feature.** Write a middleware.
- **The rule needs the state and does not care which action changed it**, such as remembering the theme. Use `store.subscribe`, or a helper such as Zustand's `persist`.
- **Several slices change on one action.** Let each [reducer](reducer.html) handle that action. No middleware is needed.

Thunk, Redux Saga and Redux Toolkit's listener middleware are themselves middleware: one general entry in the chain that runs the rules of many features. The Redux documentation advises against a custom middleware per feature, because every middleware runs on every dispatch.

Sagas and NgRx effects hear about an action after the reducer has handled it. They can follow it up, but they cannot block it or change it.

### Order is part of the design

With `applyMiddleware(a, b, c)`, `a` is the outermost. An action goes in through `a`, `b` and `c` to the reducer, then control comes back out in reverse.

| Middleware | Place | Reason |
| --- | --- | --- |
| Crash reporter | First | Its `try`/`catch` covers the middleware after it and the reducers |
| Listener middleware | Before RTK's serialisability check | Its own actions carry functions |
| Thunk | Before anything that reads `action.type` | It turns a function into plain actions |
| Analytics, logger | Last | They see what the reducer sees |

A crash reporter at the end of the chain misses errors thrown by the middleware before it. Wherever it sits, it catches only synchronous errors. An uncaught error in a saga goes to the `onError` option of `createSagaMiddleware`, and a rejected thunk goes to whoever awaits it.

### What is already in the chain

No template contains a hand-written middleware. What they start with differs, and that decides which code an agent may write:

| Template | In the chain |
| --- | --- |
| `chota-react-redux` | Nothing. Dispatching a function throws |
| The two Redux Toolkit templates | Thunk, plus three checks in development |
| The three saga templates | Redux Saga only. Dispatching a function throws |
| `chota-angular-ngrx` | No chain. Effects run after the reducer, meta-reducers wrap it |
| The three Zustand templates | `devtools`, wrapped around `set` |
| `chota-vue-pinia` | No chain. A plugin can watch store actions |

### What an agent gets wrong here

Ask for "save the todo when it is created" in a store with a visible middleware list, and you may get a `todoMiddleware`. A middleware holds the action, the state and `dispatch` in one function, so it is the shortest place to put a request.

It works. But a todo rule now runs when someone toggles the theme, and it sits in the store setup, away from the todo folder. Give every feature its own middleware, and every action is checked against the `if` of every feature.

## Code Examples

### Basic Example: Where each template declares its chain

{::nomarkdown}<div class="code-tabs">{:/}

Redux Saga
```js
// templates/chota-react-saga/src/state/index.js
import { composeWithDevTools } from '@redux-devtools/extension'
import { createStore, applyMiddleware } from 'redux'
import createSagaMiddleware from "redux-saga";

import reducer from "./rootReducer";
import sagas from "./rootSagas";

// create the saga middleware
const sagaMiddleware = createSagaMiddleware();
// mount it on the Store
const enhancer = applyMiddleware(sagaMiddleware)
const enhancers = [enhancer];
const composedEnhancers = composeWithDevTools(...enhancers)

const store = createStore(reducer, composedEnhancers);

// then run the saga
sagaMiddleware.run(sagas);

export default store;
```

Redux Toolkit
```js
// templates/chota-react-rtk/src/state/index.js
import { configureStore } from '@reduxjs/toolkit';

import rootReducer  from "./rootReducer";

const store = configureStore({
  reducer: rootReducer,
  // ...
});

export default store;
```

NgRx
```ts
// templates/chota-angular-ngrx/src/app/app.config.ts
// ...
export const appConfig: ApplicationConfig = {
  providers: [
    // ...
    provideStore(reducers),
    provideEffects([TodoEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: environment.production,
    }),
    // ...
  ],
};
```

Zustand
```js
// templates/chota-react-zustand/src/state/index.js
// ...
export const createAppStore = (preloadedState = {}) =>
  create(
    devtools(
      (set, get, api) => {
        const base = createRootSlice(set, get, api);
        // ...
      },
      { name: "elegant-zustand" }
    )
  );
```

Pinia
```js
// Not in the template: a plugin that watches the actions of every store
const pinia = createPinia();

pinia.use(({ store }) => {
  store.$onAction(({ name, after, onError }) => {
    after(() => track(`${store.$id}/${name}`));
    onError((error) => report(error));
  });
});
```

{::nomarkdown}</div>{:/}

- **Redux Saga** has a chain of one. `sagaMiddleware` is created, mounted, and only then run.
- **Redux Toolkit** shows no chain, because `configureStore` installs the defaults when you leave `middleware` out. An agent that reads only this file can miss that thunk is there.
- **Zustand** wraps the function that writes state, so its middleware sees changes, not actions. The slices pass a name as the third argument of `set`, and that is what DevTools lists.
- **Pinia** reports the store's own actions. In our template that means `addTodos`, not the `createTodoSuccess` helper it calls. `onError` stays silent too, because `addTodos` catches its own error.

### Practical Example: Analytics for every feature

This is new code for the Redux Toolkit template. The middleware names no feature. It receives the list of events and the function that sends them.

```js
// src/state/middleware/analytics.js (new file)
const createAnalytics = (events, track) => () => (next) => (action) => {
  const result = next(action);
  const event = events[action.type];
  if (event) track(event);
  return result;
};

export default createAnalytics;
```

The store setup owns the list, so one file answers "what do we track?":

```js
// src/state/index.js (changed; the new imports are left out)
const analytics = createAnalytics(
  {
    [createTodo.type]: "todo_created",
    [deleteTodo.type]: "todo_deleted",
  },
  track
);

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(analytics),
});
```

A middleware is only functions, so its test needs no store:

```js
// src/state/middleware/analytics.test.js (new file)
import createAnalytics from "./analytics";

const setup = () => {
  const next = vi.fn(() => "result");
  const track = vi.fn();
  const events = { "todo/createTodo": "todo_created" };
  return { next, track, run: createAnalytics(events, track)()(next) };
};

it("reports a listed action by name only", () => {
  const { track, run } = setup();
  run({ type: "todo/createTodo", payload: "Milk" });
  expect(track.mock.calls).toEqual([["todo_created"]]);
});

it("passes every action on, unchanged, and returns the result", () => {
  const { next, track, run } = setup();
  const action = { type: "UPDATE_CONFIG" };
  expect(run(action)).toBe("result");
  expect(next).toHaveBeenCalledTimes(1);
  expect(next.mock.calls[0][0]).toBe(action);
  expect(track).not.toHaveBeenCalled();
});
```

The second test matters more. It uses an action the middleware has no interest in, which is where a broken chain shows.

## Context Engineering

The whole chain fits in one short file, so it costs little to show. Leaving it out costs more: the agent then assumes a chain, usually one with thunk in it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/index.js` | What is installed, and in which order |
| `src/utils/providers/TestProvider.jsx` | In the `chota-react-*` templates built on Redux, it builds a second store. A middleware added only to the app's store never runs in these tests |
| `src/state/todo/todo.operations.js`, where the template has one | Shows where one feature's requests already live |
| The action types to watch, from `todo.type.js` or the slice | The exact strings. A mistyped one matches nothing and reports no error |
| [`state-middleware`](/skills/state-middleware/SKILL.md) skill | The `next` contract and the order |

**Leave out** the reducers, selectors and components of the features it will watch. An agent that has read the todo reducer may reach for `state.todo.todoItems` inside the analytics middleware, and then a change to that slice breaks your analytics. Leave out Express and Next.js pages too. They answer a different question under the same word.

### A rule worth writing down

```markdown
## Store middleware (src/state/index.js)
- Write one only for a concern that covers several features.
- One feature's request goes in its operations file or thunk, never here.
- Call next(action) at most once, synchronously, and return its result.
- Changing or stopping an action needs a comment that says why.
- Send new actions with store.dispatch, never with next.
- Analytics and logs list the action types they report. Never send a payload.
- Redux Toolkit: extend getDefaultMiddleware() with concat or prepend.
- Order: crash reporter first, analytics and logger last.
```

### How to check the result

- **Count the chains.** In `chota-react-saga` this lists four files: the app's store, `TestProvider.jsx` and two container tests. Each builds its own chain, so decide for each one whether the new middleware belongs in it.

  ```bash
  grep -rlE "(applyMiddleware|configureStore)\(" src
  ```

- **Count the hand-written middleware.** `grep -rnE "\(?next\)? *=>" src` prints nothing in any template today. After a change, each line is one middleware, and each should serve more than one feature.
- **Test an action it should ignore.** `next` is called once with the same object, and its result is returned, as in the test above.
- **Look at Redux DevTools.** Toggle the theme. The action appears in the log and the state changes. If the action is missing, a middleware stopped it.

## Common Mistakes

### 1. A middleware for one feature
**Mistake:** Putting a feature's request in the chain because the action, the state and `dispatch` are all there.

```js
// ❌ BAD: a todo rule that runs for every action in the app
const todoMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  if (action.type === CREATE_TODO) {
    addTodoApi(action.payload)
      .then(() => store.dispatch(createTodoSuccess(action.payload)))
      .catch((error) => store.dispatch(createTodoError(error.toString())));
  }
  return result;
};
```

```js
// templates/chota-react-saga/src/state/todo/todo.operations.js
// ✅ GOOD: the rule lives with its feature, and one saga middleware runs it
export function* addTodos(action) {
  try {
    const payload = { ...action.payload, id: window.crypto.randomUUID() };
    yield call(addTodoApi, payload);
    yield put(createTodoSuccess(payload));
  } catch (error) {
    yield put(createTodoError(error.toString()));
  }
}
// ...
export function* watchTodos() {
  yield takeLatest(CREATE_TODO, addTodos);
  // ...
}
```

**Why it matters:** With the saga, everything about todos is in the todo folder, and deleting the folder's watcher removes the behaviour. The middleware version has to be found in the store setup, and nothing in the todo folder mentions it.

### 2. A guard clause that swallows the rest
**Mistake:** Returning early for actions the middleware does not care about.

```js
// ❌ BAD: every action that is not in the list stops here
const analytics = () => (next) => (action) => {
  if (!events[action.type]) return;
  track(events[action.type]);
  return next(action);
};
```

```js
// ✅ GOOD: the condition covers the side effect, never next
const analytics = () => (next) => (action) => {
  if (events[action.type]) track(events[action.type]);
  return next(action);
};
```

**Why it matters:** An early return is a good habit in most functions, which is how it gets in here. The tracked actions still work, so a demo of the new feature passes. Everything else in the app stops responding, with no error in the console.

### 3. An async middleware
**Mistake:** Marking the inner function `async` in order to await something in it.

```js
// ❌ BAD: dispatch now returns a Promise for every action
const audit = () => (next) => async (action) => {
  const result = next(action);
  if (audited.has(action.type)) await sendAudit(action.type);
  return result;
};
```

```js
// ✅ GOOD: start the work and do not wait. sendAudit handles its own errors
const audit = () => (next) => (action) => {
  const result = next(action);
  if (audited.has(action.type)) void sendAudit(action.type);
  return result;
};
```

**Why it matters:** One word changes `dispatch` for the whole app. A reducer error now rejects that Promise. A `try`/`catch` around `dispatch` misses it, and if nobody awaits the call, the rejection is unhandled. The Redux documentation warns that this breaks other middleware, RTK Query's included. With an `await` before `next`, the state is still the old one on the line after `dispatch`.

### 4. Replacing Redux Toolkit's defaults
**Mistake:** Returning a list that holds only the new middleware.

```js
// ❌ BAD: thunk and the development checks are gone
configureStore({
  reducer: rootReducer,
  middleware: () => [logger],
});
```

```js
// ✅ GOOD: the defaults, then yours
configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger),
});
```

**Why it matters:** Older examples pass a plain array. Redux Toolkit 2 rejects that with "`middleware` field must be a callback", and the quickest repair is the bad version above. The error disappears, the next thunk throws, and nobody is warned about mutated state any more.

### 5. Sending whole actions to another service
**Mistake:** Reporting by prefix, payload included.

```js
// ❌ BAD: reports whatever a user/ action carries, now and later
if (action.type.startsWith("user/")) track(action.type, action.payload);
```

```js
// ✅ GOOD: a list of names, and no payload
const events = { "user/signedIn": "signed_in" };
if (events[action.type]) track(events[action.type]);
```

**Why it matters:** Middleware sees every payload that passes: email addresses, tokens, the password in a login action. A prefix also picks up actions written next year, and nobody reviews that. With a list, each new event is one visible line in a diff.

## Quick Quiz

{% include quiz.html id="middleware-1"
   question="Certain actions of every feature must be reported to analytics, including features not built yet. Where does the code go?"
   options="A|In the operations file of each feature;;B|In one middleware with a list of events;;C|In each container, next to the dispatch call;;D|In the reducers, where the state changes"
   correct="B"
   explanation="The rule covers the whole app, so it belongs where every action passes. The list keeps the middleware free of feature logic, and a new feature adds one line to it." %}

{% include quiz.html id="middleware-2"
   question="A generated analytics middleware starts with <code>if (!events[action.type]) return;</code>. What will a user notice?"
   options="A|Tracked actions are reported twice;;B|Nothing, because the reducer has already run;;C|The console shows an error on every dispatch;;D|Everything that is not tracked stops working"
   correct="D"
   explanation="The early return skips next(action), so the reducer never receives those actions. No error appears, and the tracked feature still works, which is why a demo does not reveal it." %}

{% include quiz.html id="middleware-3"
   question="A crash reporter must also catch errors thrown by the other middleware. Where does it go in <code>applyMiddleware(...)</code>?"
   options="A|First;;B|Last, next to the reducer;;C|Anywhere, because order only affects logging"
   correct="A"
   explanation="The first middleware wraps all the others, so its try/catch surrounds them and the reducers. In last place it surrounds only the reducers." %}

{% include quiz.html id="middleware-4"
   question="You ask an agent to load data in <code>chota-react-saga</code>. Which file keeps it from writing a thunk that throws?"
   options="A|<code>src/state/todo/todo.reducer.js</code>;;B|<code>src/state/todo/todo.selectors.js</code>;;C|<code>src/state/index.js</code>;;D|<code>src/state/rootReducer.js</code>"
   correct="C"
   explanation="It shows that the saga middleware is the only one installed. Without thunk, a dispatched function reaches the store, and Redux throws: actions must be plain objects." %}

{% include quiz.html id="middleware-5"
   question="An agent adds a middleware to <code>src/state/index.js</code> in the Redux Toolkit template, and all container tests still pass. What does that tell you about the middleware?"
   options="A|It calls next for every action;;B|Nothing, because those tests build their own stores;;C|It is in the right place in the chain, after thunk and the checks"
   correct="B"
   explanation="Each container test calls configureStore itself, so the new middleware never ran. Test it directly with a fake next, and add it to the test store where it matters." %}

## References

- [Writing Custom Middleware](https://redux.js.org/usage/writing-custom-middleware), Redux documentation, updated September 2026: when to write one, the `next` contract and the async trap
- [Side Effects Approaches](https://redux.js.org/usage/side-effects-approaches), Redux documentation, updated September 2026: why a middleware per feature is a bad idea
- [Middleware](https://redux.js.org/understanding/history-and-design/middleware), Redux documentation: how the three nested functions came about, step by step
- [getDefaultMiddleware](https://redux-toolkit.js.org/api/getDefaultMiddleware), Redux Toolkit: what is installed in development and in production
- [createSagaMiddleware](https://redux-saga.js.org/docs/api/#createsagamiddlewareoptions), Redux Saga: `onError` and where the saga middleware sits
- [Subscribing to actions](https://pinia.vuejs.org/core-concepts/actions.html#Subscribing-to-actions), Pinia
- [Operations](operations.html): where one feature's side effects go
- [Store](store.html): the file that owns the chain
