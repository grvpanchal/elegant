---
title: "Operations: every request is a lifecycle"
layout: lesson
course: state-layer
slug: operations
term: state/operations
skill: state-operations
practice: retry-with-backoff
description: "Operations are the async layer between a UI event and the store. Learn the request/success/fail contract, optimistic rollback and cancellation."
insight: "Reducers describe what changes; operations describe how it gets done. Every await and try/catch lives in an operation that ends in exactly one success or fail action. That keeps reducers replayable while the app still gets real network calls, optimistic updates and cancellation."
---

## Where the await goes

An operation is the async function that sits between a UI event and the store. The container dispatches a plain action, and the operation runs the fetch and dispatches the outcome. The [Operations]({{ '/state/operations.html' | relative_url }}) doc's rule is one request, one ending: a success, a failure, or a cancel you chose. Request, success and fail drive three UI states: loading, data and error.

The templates that call an API keep each operation next to its slice, under different names. The saga and Pinia templates call the file `todo.operations.js` (in `templates/chota-react-saga/src/state/todo/` and `templates/chota-vue-pinia/src/state/todo/`). NgRx calls it `todo.effects.ts`. The role is the same and only the ceremony differs.

## Optimistic, with a way back

The saga template's toggle shows the pattern, and a trap. An optimistic update shows the change before the server confirms it, so the code has to be able to undo it.

1. On `TOGGLE_TODO`, the reducer flips the checkbox at once and saves the old list as `previousStateTodoItems`.
2. `updateToggleTodos` in `todo.operations.js` then calls the API. On success it dispatches `toggleTodoSuccess()` with `put`.
3. On failure, it waits 500 ms, reads the saved list with `select`, and dispatches `toggleTodoError(previous, error)`, which restores it.

The trap is in `watchTodos`, which registers the operation with `takeLatest`. Tick two todos quickly, and the second cancels the first saga, though not its HTTP request. If the first request then fails, its rollback never runs and that todo stays ticked. So choose the watcher by what a second action should do: `takeLatest` for reads, `takeEvery` for writes, `takeLeading` for a submit. With `takeEvery`, undo one row instead of restoring the saved list, because one snapshot holds one undo.

## The four ways it breaks

The doc's Common Mistakes are the failures an agent produces when asked to "add an API call":

1. **The same watcher for reads and writes.** It copies `takeLatest` from the line above and loses the ending of a save.
2. **The catch logs the error and dispatches nothing.** The loading flag stays on, and neither the user nor DevTools sees the failure.
3. **The error is caught on the wrong stream.** In NgRx, a `catchError` at the end of the effect reports the first failure and then completes the effect.
4. **The result is shown from inside the operation.** A toast or a redirect belongs to the screen. Dispatch the ending instead.

The second looks finished and passes every test in which the server answers. Treat the ending as a contract.

## Retries belong one level down

An automatic retry goes below the operation, inside the API call, so the store sees one request and one outcome. The naive version is `setTimeout(fn, 1000)` in a loop, which makes every client retry in lockstep during an outage. The practice question asks for the grown-up version:

- Back off exponentially, up to a capped maximum delay.
- Add full jitter, so the delay is random within that limit.
- Retry only network errors, `5xx` and `429`.
- Stop the moment an `AbortSignal` fires.

A brief you can hand an agent:

```text
Add loadProducts as an operation next to the products slice.
Dispatch request, then exactly one of success or fail.
This is a read: a newer load replaces the older one.
Retry in the API client: only network errors, 5xx and 429, capped backoff, jitter.
The reducer stays pure; no fetch outside the operation.
```
