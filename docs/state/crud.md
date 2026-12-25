---
title: CRUD
layout: doc
slug: crud
reviewed: 2026-12-24
---

# CRUD

> - Create, read, update and delete: the same four operations for every entity
> - Each one that calls the server has three phases: request, success and failure
> - The failure path is what goes missing, so test it together with the request

## Key Insight

CRUD is the set of four operations (create, read, update, delete) that a state slice repeats for every kind of record it keeps. The set never changes, so you design it once, on your first entity, and later entities are copies with new names. Two things do differ between operations: when the list on screen changes, and how it is put back when the server says no.

Those are the decisions to write down. An agent can produce the rest from one finished slice, but a prompt such as "add delete to projects" says nothing about failure.

## Detailed Description

A record here is anything with an id that the server also keeps: a todo, a project, an invoice. In the Elegant templates each kind gets one folder, `src/state/<entity>/` (`src/app/state/` in Angular), and `state/todo` is the sample.

### Four operations, three phases

An operation that calls the server is three [actions](actions.html). The saga templates spell them `DELETE_TODO`, `DELETE_TODO_SUCCESS` and `DELETE_TODO_ERROR`. Redux Toolkit's `createAsyncThunk` generates `pending`, `fulfilled` and `rejected`.

Two names in `todo.type.js` look like exceptions:

- **`TOGGLE_TODO`** is an update with its own name and its own three phases. Ticking a box and rewriting the text are different intentions, and each needs its own way back.
- **`EDIT_TODO`** has one phase. It copies a row into the form and never leaves the browser, so nothing can fail.

### Which files one operation touches

In the saga template, a new operation is always the same edit:

| File | What it gains |
| --- | --- |
| `todo.type.js` | Three constants |
| `todo.actions.js` | Three creators |
| `todo.reducer.js` | Three cases |
| `todo.operations.js` | An API function, a worker, a watcher line |
| `TodoListContainer.jsx` | One entry in `events` |

A new entity also adds a line to `rootReducer.js` and to `rootSagas.js`. In the Zustand template, the first four rows shrink to one method and its API function in `todo.slice.js`. The store setup never changes, so if "add archive" edits `src/state/index.js`, ask why.

### Decide when the list changes

Waiting for the server is simple and feels slow. Changing the list on the request feels instant, and then you owe the user a way back. Decide for each operation. This is a sensible start:

| Operation | Method | List changes | If it fails |
| --- | --- | --- | --- |
| Create | POST | on success | show the error |
| Read | GET | on success | keep the old rows |
| Update | PATCH | on request | restore the old fields |
| Delete | DELETE | on request | put the row back |

Wait for success on any write that fails often or is hard to take back, such as a payment.

Choose the method by what you send. [PUT replaces the record](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.4) and PATCH changes part of it. The saga templates send `{ id, text }` with PUT, which works only because the mock API in `src/utils/api.js` merges the fields. A real server may treat the missing `completed` as removed.

Create has one more question: who makes the id? The saga templates call `crypto.randomUUID()` before the request, so the row has its final id from the start. If your server assigns ids, wait for the response, or show a temporary id and swap it later.

### Undo one row, not the list

On a toggle or a delete, the saga templates copy the whole list into `previousStateTodoItems` and restore it on failure. That holds for one write at a time. Two writes in flight share the one slot: when a toggle succeeds it clears the slot, and a delete that fails a moment later sets `todoItems` to `undefined`. Every row disappears, not only the deleted one.

If writes can overlap, let each action carry the row it needs to undo itself, or read the list again after a failure. The [RTK Query docs](https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates) say the second is often the simplest and safest when requests overlap. The watcher matters as well: with `takeLatest`, a second delete silences the failure of the first. [Operations](operations.html) covers that choice.

### Array or table

The templates keep `todoItems` as an array, and that is fine while an entity lives in one list. Move to a table keyed by id when the same record shows up in two places, so that an update has one copy to change. Do not write the table by hand: `createEntityAdapter` in Redux Toolkit and `@ngrx/entity` supply the shape and its add, update and remove functions. To see what goes into one, try the practice question [Normalise a nested API response](../practice/normalize-entities.html).

If the records are only a cache of the server, you may not need the slice. RTK Query or TanStack Query can own all four operations, and the [Redux style guide](https://redux.js.org/style-guide/#use-rtk-query-for-data-fetching) recommends RTK Query as the default for fetching data. The templates write the phases out so that you can see them. Pick one way for the whole app.

### What an agent gets wrong here

Ask for "delete for projects" and you get a filter in the reducer, a request, and a `catch` that stores a message. It demos well, because the mock API behind `fetchApi` never sends an error. Look for three faults:

- The error case records a message and leaves the list changed.
- The request case keeps the previous error, so a retry that works still shows the old message.
- The second entity gets new names for the same phases, because nobody said which slice to copy.

## Code Examples

### Basic Example: Delete, from request to rollback

Every template that calls an API removes the row at once. Read each tab for its failure branch. `chota-wc-saga` and `stencil-wc-saga` share the first one.

{::nomarkdown}<div class="code-tabs">{:/}

Redux Saga
```js
// templates/chota-react-saga/src/state/todo/todo.reducer.js
// ...
case DELETE_TODO:
  todoItems = state.todoItems.filter(
    (todo) => todo.id !== action.payload.id
  );
  return {
    ...state,
    previousStateTodoItems: [...state.todoItems],
    todoItems,
    currentTodoItem: intialTodoState.currentTodoItem,
  };
case TOGGLE_TODO_SUCCESS:
case DELETE_TODO_SUCCESS:
  return {
    ...state,
    previousStateTodoItems: undefined,
    isLoading: false,
  };
case TOGGLE_TODO_ERROR:
case DELETE_TODO_ERROR:
  return {
    ...state,
    previousStateTodoItems: undefined,
    isLoading: false,
    error: action.error,
    todoItems: action.payload,
  };
```

Zustand
```js
// templates/chota-react-zustand/src/state/todo/todo.slice.js
// ...
deleteTodo: async (id) => {
  const payload = { id };
  set(
    (state) => ({
      todo: {
        ...state.todo,
        previousStateTodoItems: [...state.todo.todoItems],
        todoItems: state.todo.todoItems.filter(
          (todo) => todo.id !== payload.id
        ),
        currentTodoItem: intialTodoState.currentTodoItem,
      },
    }),
    false,
    "todo/deleteTodo"
  );
  try {
    await deleteTodoApi(payload);
    get().setTodo(
      { previousStateTodoItems: undefined, isLoading: false },
      "todo/deleteTodoSuccess"
    );
  } catch (error) {
    await delay(500);
    set(
      (state) => ({
        todo: {
          ...state.todo,
          previousStateTodoItems: undefined,
          isLoading: false,
          error: error.toString(),
          todoItems: state.todo.previousStateTodoItems,
        },
      }),
      false,
      "todo/deleteTodoError"
    );
  }
},
```

NgRx
```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.reducer.ts
// ...
on(deleteTodoRequest, (state, { id }) => ({
  ...state,
  isActionLoading: true,
  error: '',
  todoItems: state.todoItems.filter((todo) => todo.id !== id),
  currentTodoItem: initialTodoState.currentTodoItem,
})),
on(deleteTodoFail, (state, { error }) => ({ ...state, isActionLoading: false, error })),
```

Pinia
```js
// templates/chota-vue-pinia/src/state/todo/todo.actions.js
// ...
export function deleteTodo(id) {
  this.previousStateTodoItems = [...this.todoItems];
  this.todoItems = this.todoItems.filter(
    (todo) => todo.id !== id
  );
  this.currentTodoItem = intialTodoState.currentTodoItem;
}

export function deleteTodoSuccess() {
  this.previousStateTodoItems = undefined;
  this.isLoading = false;
}

export function deleteTodoError(payload, error) {
  this.todoItems = [...this.previousStateTodoItems];
  this.previousStateTodoItems = undefined;
  this.isLoading = false;
  this.error = error;
}
```

{::nomarkdown}</div>{:/}

- **The way back.** Saga, Zustand and Pinia restore the saved list. The NgRx reducer only records the error, so the row stays hidden until the next read.
- **The old error.** Only NgRx clears `error` on the request.
- **Where the phase is named.** In the action type for Saga and NgRx, in the DevTools label for Zustand, in the method name for Pinia.

`chota-react-redux` and `chota-react-rtk` keep todos in memory. Their delete is one case, because there is no server to refuse it.

### Practical Example: one test for every failure path

A reducer test usually checks each case alone. This one runs a request and its error as a pair and asks for the original list. Add it next to the slice:

```js
// src/state/todo/todo.rollback.test.js
import todo from "./todo.reducer";
import initial from "./todo.initial";
import {
  deleteTodo, deleteTodoError, toggleTodo, toggleTodoError, updateTodo, updateTodoError,
} from "./todo.actions";

const rows = [{ id: 1, text: "Buy milk", completed: false }];

it.each([
  ["toggle", toggleTodo(rows[0]), (s) => toggleTodoError(s.previousStateTodoItems, "offline")],
  ["delete", deleteTodo(1), (s) => deleteTodoError(s.previousStateTodoItems, "offline")],
  ["update", updateTodo({ id: 1, text: "Buy tea" }), () => updateTodoError("offline")],
])("a failed %s leaves the list as it was", (_name, request, fail) => {
  const during = todo({ ...initial, todoItems: rows }, request);
  const after = todo(during, fail(during));
  expect(after.todoItems).toEqual(rows);
});
```

Against `chota-react-saga`, toggle and delete pass and **update fails**. `UPDATE_TODO` changes the text on the request, saves no copy of the old text, and `UPDATE_TODO_ERROR` leaves "Buy tea" on screen. The 23 existing reducer tests pass, because none of them runs the two cases in sequence.

### Advanced Example: an entity adapter that undoes one row

This is not from a template. It is the delete above for a second entity, with Redux Toolkit doing the list work.

```js
import { createAsyncThunk, createEntityAdapter, createSlice } from "@reduxjs/toolkit";
import * as api from "./project.api";

export const readProjects = createAsyncThunk("project/read", async () => api.readProjects());
export const deleteProject = createAsyncThunk("project/delete", async (project) => {
  await api.deleteProject(project.id);
});

const projects = createEntityAdapter({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const projectSlice = createSlice({
  name: "project",
  initialState: projects.getInitialState({ error: "" }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(readProjects.fulfilled, projects.setAll)
      .addCase(readProjects.rejected, (state, { error }) => {
        state.error = error.message;
      })
      .addCase(deleteProject.pending, (state, { meta }) => {
        state.error = "";
        projects.removeOne(state, meta.arg.id);
      })
      .addCase(deleteProject.rejected, (state, { meta, error }) => {
        projects.addOne(state, meta.arg);
        state.error = error.message;
      });
  },
});
```

The caller passes the whole project, and Redux Toolkit repeats it as `meta.arg` in every phase. The rejected case therefore knows which row to return without a saved copy of the list, and the sort puts it back in its place. A delete that succeeds needs no case, because the row has already gone.

## Context Engineering

One finished slice teaches the pattern. It cannot teach the choices, so those go in the task.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/todo/` with its tests | File set, names and phases, in under 400 lines before tests |
| `src/containers/TodoListContainer.jsx` | The call the UI makes for each operation |
| `src/utils/api.js` | What a request resolves to, and what it throws |
| [`state-crud`](/skills/state-crud/SKILL.md) skill | The naming and rollback rules |
| One line per operation: method, when the list changes, what failure restores | The only part that no file holds |

**Leave out** `src/state/filters` and `src/state/config`. They sit beside `todo` and are shorter, so they look like the better sample, but neither makes a request. A slice modelled on them has no failure path. Leave out the form and list components too: they only call `events`.

### A rule worth writing down

```markdown
## CRUD slices (src/state/<entity>)
- Copy the files and names of state/todo and replace the noun.
- A server operation has three types: X, X_SUCCESS, X_ERROR.
- Every type has a case in the reducer, or a comment that says why not. The request case clears `error`.
- If the request case changes the list, the error case puts that row back.
  UPDATE_TODO does not do this yet. Do not copy it.
- X_SUCCESS stores the row the server returned, not the form values.
- Local actions such as EDIT_TODO have one type and make no request.
- Each optimistic operation has a test: request, then error, equals the start.
```

Three of these lines correct the sample: its request cases never clear `error`, `UPDATE_TODO` has no way back, and `CREATE_TODO_SUCCESS` stores what was sent. "Copy this folder" copies those gaps as well, so repair the sample first if you can.

### How to check the result

- **Phases.** Every operation that calls the server has three cases. In `chota-react-saga` all five print 3:

  ```bash
  for op in CREATE READ UPDATE TOGGLE DELETE; do
    echo "$op $(grep -c "case ${op}_TODO" src/state/todo/todo.reducer.js)"
  done
  ```

- **Failure.** The count shows that an error case exists, not that it works: `UPDATE` prints 3 and still fails the pair test above. Ask for that test in the same change.
- **By hand.** With a real API, set the DevTools Network panel to Offline and delete a row. The row returns with a message. Go online and delete again, and the message goes.
- **Reach.** `git diff --stat` for one new operation lists the files in the table above, their tests and the component that calls it.

## Common Mistakes

### 1. An error case that only stores the error
**Mistake:** The request changes the list, and the failure forgets that it did.

```js
// ❌ BAD: the new name stays on screen after the server refused it
// replaceRow(rows, row) swaps in the row with the same id
case UPDATE_PROJECT:
  return { ...state, projectItems: replaceRow(state.projectItems, action.payload) };
case UPDATE_PROJECT_ERROR:
  return { ...state, error: action.error };
```

```js
// ✅ GOOD: the action carries both versions of the row
case UPDATE_PROJECT:
  return {
    ...state,
    error: "",
    projectItems: replaceRow(state.projectItems, action.payload.next),
  };
case UPDATE_PROJECT_ERROR:
  return {
    ...state,
    error: action.error,
    projectItems: replaceRow(state.projectItems, action.payload.previous),
  };
```

**Why it matters:** The user sees an error and the new name together and cannot tell which is true. A reload settles it, and the edit is gone.

### 2. A new vocabulary for the second entity
**Mistake:** The agent invents names because the prompt described projects and never mentioned todos.

```js
// ❌ BAD: the same operation, spelled a second way
export const REMOVE_PROJECT_OK = "projects/removed";
const initialProjectState = { status: "idle", items: [], failure: null };
```

```js
// ✅ GOOD: state/todo with the noun replaced
export const DELETE_PROJECT_SUCCESS = "DELETE_PROJECT_SUCCESS";
const initialProjectState = {
  isActionLoading: false, isContentLoading: false, error: "", projectItems: [],
};
```

**Why it matters:** `TodoList` reads `isContentLoading`, `isActionLoading` and `error`. Keep those names and the second list can use the same skeleton, form and alert, and one search checks both slices.

### 3. Storing what you sent
**Mistake:** Passing the request body to the success action.

```js
// ❌ BAD: the list shows the form values
yield call(addProjectApi, action.payload);
yield put(createProjectSuccess(action.payload));
```

```js
// ✅ GOOD: the list shows what was saved
const response = yield call(addProjectApi, action.payload);
const project = yield call([response, "json"]);
yield put(createProjectSuccess(project));
```

**Why it matters:** A real server trims text, fills in defaults and sets dates. The saga templates use the first form safely, because their mock API stores the row unchanged. Copied onto a real API, it gives you rows that change on reload. The NgRx template's effect uses the server's row.

## Quick Quiz

{% include quiz.html id="crud-1"
   question="A reducer removes the row on <code>DELETE_PROJECT</code>. Its <code>DELETE_PROJECT_ERROR</code> case only sets <code>error</code>. The request fails. What does the user see?"
   options="A|The row comes back next to an error message;;B|An error, with the row missing until the next read;;C|The row, untouched, because nothing was deleted on the server"
   correct="B"
   explanation="The request case already changed the list, and nothing changed it back. The server still has the row, so it returns on the next read, which makes the bug hard to report." %}

{% include quiz.html id="crud-2"
   question="An agent will add a projects entity to the saga template. Which existing code is the best sample to give it?"
   options="A|The filters slice, because it is the shortest complete example;;B|Every slice, so that it can work out the average pattern;;C|The store setup in <code>src/state/index.js</code>, because new state is registered there;;D|The todo slice and its tests"
   correct="D"
   explanation="Only todo has the three phases. Filters and config never call a server, so a slice copied from them has no failure path. The store setup does not change for a new entity." %}

{% include quiz.html id="crud-3"
   question="A toggle and a delete are in flight together, and both save the old list in one <code>previousItems</code> field. The toggle succeeds, then the delete fails. What goes wrong?"
   options="A|The toggle cleared the field, so the delete has nothing to restore;;B|The delete cancels the toggle, so the checkbox flips back on the server;;C|Nothing, because the two operations have different action types"
   correct="A"
   explanation="One field cannot hold two undo steps. Let each action carry its own row, or read the list again when a write fails." %}

{% include quiz.html id="crud-4"
   question="Which test shows that an optimistic update is safe?"
   options="A|The request case changes the text of the right row and no other;;B|The error case stores the message it was given;;C|The request case followed by the error case returns the original list;;D|The success case clears the loading flag"
   correct="C"
   explanation="The other three can all pass while the new text stays on screen after a failure. Only the pair compares the list before the request with the list after the error." %}

{% include quiz.html id="crud-5"
   question="Your update sends <code>{ id, text }</code> for a record that also has <code>completed</code> and <code>dueDate</code>. What should you change in a call that uses PUT?"
   options="A|Nothing, since an update is always a PUT;;B|Use PATCH, or send the whole record;;C|Use POST, because the request has a body"
   correct="B"
   explanation="PUT asks the server to replace the record with what you sent, so the missing fields may be lost. PATCH describes a partial change." %}

## References

- [Concurrent Optimistic Updates in React Query](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query), Dominik Dorfmeister, April 2025: what breaks when two writes overlap
- [Manual Cache Updates](https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates), Redux Toolkit documentation: rolling back a patch, or refetching instead
- [Normalizing State Shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape), Redux documentation, updated September 2026
- [`createEntityAdapter`](https://redux-toolkit.js.org/api/createEntityAdapter), Redux Toolkit documentation
- [RFC 9110, section 9: HTTP methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9), and [RFC 5789](https://www.rfc-editor.org/rfc/rfc5789.html) for PATCH
- [Reducer](reducer.html): the pure function that holds the three cases
- [Operations](operations.html): the workers that make the request
