---
title: "Actions: describe what happened, not what to set"
layout: lesson
course: state-layer
slug: actions
term: state/actions
skill: state-actions
practice: action-creators
description: "Actions are your app's event log. Learn their shape, how to name them, and the request/success/error triple an agent's code must follow."
insight: "An action announces that something happened, such as 'todo created' or 'request failed'. It does not tell the state what to become. Keep actions plain, serialisable and consistently named, and the action log becomes a replayable record of every change."
---

## Events, not setters

The [Actions]({{ '/state/actions.html' | relative_url }}) doc draws one contrast. `SET_TODOS` followed by `SET_LOADING` tells the store which fields to overwrite, so every caller has to know them all. `READ_TODO_SUCCESS` says what happened, and the reducer decides what that means. In a Redux store, actions are the only way to change state, so every change gets logged, can be traced, and can be reproduced. Replay the sequence and you rebuild the state at any point in time.

Five characteristics make an action an action:

- It is a plain object: no functions, classes or Promises.
- It has a `type` string that names an event.
- It may carry data the reducer cannot work out, such as a new id.
- It uses one key per meaning. Redux recommends the Flux Standard Action keys (`payload`, `error`, `meta`). In an existing codebase, use the keys its creators use.
- Nothing changes it after it is created.

## Read the templates' triple

Open `templates/chota-react-saga/src/state/todo/todo.type.js`. Every async event comes in threes: `CREATE_TODO`, `CREATE_TODO_SUCCESS` and `CREATE_TODO_ERROR`, and the same pattern for `READ`, `UPDATE`, `TOGGLE` and `DELETE`. The creators in `todo.actions.js` are one-liners. Each returns a `type` with its data under `payload`, and a failure puts its message under `error`.

NgRx expresses the same idea with `createAction` and a `[Todo]` prefix that names where the action came from, in `templates/chota-angular-ngrx/src/app/state/todo/todo.actions.ts`: `loadTodosRequest`, `loadTodosSuccess` and `loadTodosFail`, with the list itself in a separate `loadTodos`. The reducer turns them into the loading, data and error states of the UI.

Now compare `templates/chota-react-redux/src/state/todo/todo.actions.js`. There, `createTodo` builds its payload by incrementing a module-level `nextTodoId`. Call it twice with the same text and you get two different actions, so the creator is no longer a pure function of its arguments. That is a fair trade: the id has to exist before dispatch, because a reducer must not invent it. The practice question asks for the strict version: same arguments, same action.

## What agents get wrong

The doc's four Common Mistakes are the ones you will catch most often:

1. **Setters that narrate the code.** One dispatch per field leaves the state half updated in between, and the log lists assignments instead of causes.
2. **A second word for the same event.** The button says "Remove", so the agent dispatches `REMOVE_TODO` where the reducer listens for `DELETE_TODO`. Nothing changes and nothing reports an error. Any convention works, whether `CREATE_TODO`, `[Todo] CreateTodo` or `todo/createTodo`. A mix does not.
3. **A payload that is not data.** A callback or the caught `Error` object ends up in the action and does not survive a log or a replay. Send `error.toString()`.
4. **A request that can only succeed.** The `_ERROR` type is missing, so a failed call leaves the loading flag on.

## Review checklist for agent output

- Every `type` follows the codebase's single naming convention and is defined once as a constant, not typed inline as a string.
- Payloads are plain data that `JSON.stringify` could round-trip without loss.
- Every async operation has request, success and error actions, and the error action is actually dispatched.
- No action creator reads the store or calls the network.
- Any value that varies between calls, such as an id or a timestamp, is generated in exactly one named place, before dispatch and never inside a reducer.
