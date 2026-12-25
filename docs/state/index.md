---
title: The State Side
layout: topics
slug: state
description: What the application remembers, and the one path every change takes through it
---
## The approach

The state side is plain JavaScript or TypeScript with no markup in it. React, Vue, Angular and web components can all sit on the same state, which is how the Elegant templates share theirs. You can replace the interface and keep the business rules.

Its value is that every change takes one path. When you know the path, you can review a generated change by checking each step, without running the application in your head.

### Folder structure

Each domain has one folder, and each file has one job. This is `todo` in the [chota-react-saga](https://github.com/grvpanchal/elegant/tree/master/templates/chota-react-saga) template.

```text
src/state/
├── index.js                creates the store
├── rootReducer.js          one line per domain
├── rootSagas.js            one line per domain
└── todo/
    ├── todo.type.js        the names of everything that can happen
    ├── todo.actions.js     functions that build those messages
    ├── todo.initial.js     the shape, with its starting values
    ├── todo.reducer.js     how each message changes the shape
    ├── todo.selectors.js   the only way to read it
    ├── todo.operations.js  requests and other side effects
    └── todo.helper.js      pure functions the others share
```

A domain with nothing asynchronous has no operations file. `filters` and `config` are examples. Redux Toolkit, Zustand and Pinia merge some of these files, and the jobs stay the same.

## How the parts fit together

<img src="/assets/img/diagrams/state-system-diagram.png" alt="Actions carry action types to the reducer and to middleware. Middleware runs async operations, personalization, analytics and localization. The reducer updates the store, and selectors read from it." width="931" height="663" />

1. A container dispatches an [action](actions.html), which says what happened.
2. [Middleware](middleware.html) sees it on the way to the reducer. [Operations](operations.html) start here: they call the API and dispatch the result as another action.
3. The [reducer](reducer.html) takes the old state and the action, and returns the new state. Nothing else writes to the [store](store.html).
4. [Selectors](selectors.html) read the store and give the container what it needs, including values worked out from other values.

## What to load for a task

| Task | Files an agent needs | Read first |
| --- | --- | --- |
| Add an entity | One complete sibling domain, the API response | [CRUD](crud.html), [Store](store.html) |
| Add an action to a domain | `type`, `actions`, `reducer` and its test | [Actions](actions.html), [Reducer](reducer.html) |
| Call an endpoint | `operations`, `utils/api.js` | [Operations](operations.html), [AJAX](ajax.html) |
| Show a total or a filtered list | `initial`, `selectors` | [Selectors](selectors.html) |
| Decide where a value lives | None yet: answer the question first | [State Basics](state.html) |

## Before you accept the result

1. Nothing in the store can be worked out from something else in the store.
2. The reducer has no request, no date, no random number and no mutation.
3. Every request has a success action, a failure action and a way for the user to see the failure.
4. Nothing outside `state/` reaches inside a slice. A container takes the whole slice or calls a selector.
