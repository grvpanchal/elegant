---
title: Operations
layout: doc
slug: operations
reviewed: 2026-12-24
---

# Operations

> - The async function that does the work an action asks for
> - Every request ends in one success or one error, or in a cancel you chose
> - One word in the watcher decides what a second request does to the first

## Key Insight

An operation is the async function that does the work an action asks for: it calls the API, then dispatches one success or one error. Every `await`, delay and `try/catch` of the state layer lives here, so reducers stay pure and components stay unaware of the network.

The request itself is the easy part. The decision sits in the line that starts the operation: when the same action arrives again before the first request has finished, should the new one replace the old one, run beside it, wait, or be ignored? `takeLatest` is right for loading a list and loses results when it guards a save. That choice is the part you make, and the part you write down.

## Detailed Description

A [reducer](reducer.html) is the *what*, an operation is the *how*. The reducer says what the state looks like after `CREATE_TODO_SUCCESS`. The operation does everything needed to earn that action: it makes the id, sends the request, waits, and handles the failure.

### Where it lives

Operations sit in the slice they serve, in one file per slice:

| Template | File |
| --- | --- |
| Saga (React, Lit, Stencil) | `todo.operations.js`, the same file in all three |
| Pinia | `todo.operations.js` |
| NgRx | `todo.effects.ts` |
| Zustand | inside `todo.slice.js` |

`chota-react-redux` and `chota-react-rtk` have none. Their todos never leave the browser, so an action goes straight to the reducer.

- **It may use** its slice's action creators and helpers, the current state, and the API client: `src/utils/api.js`, or `todo.service.ts` in Angular. The client's own rules are in [AJAX](ajax.html) and [API](../server/api.html).
- **It may not use** components, toasts, the router or the DOM. When a save fails, the operation dispatches `updateTodoError`, the reducer stores the message, and `TodoList` shows an `Alert`.

In the saga templates only `rootSagas.js` imports the file. A [container](../server/container.html) dispatches `createTodo(text)` and never learns that an operation exists.

### One request, one ending

The request action has already changed the screen: a loading flag is on, or an optimistic edit is showing. Only the success or the error action settles it, so an operation that ends in neither leaves the screen like that for good. This is why each operation has its own `try/catch`: success is the last line of `try`, error is the last line of `catch`.

An error that escapes does more damage than one lost message. In Redux-Saga it climbs from the operation to the root saga and stops every watcher in the application. The page still looks alive and new actions reach the store, but no operation answers them. NgRx is more forgiving: it reports the error and restarts the effect, by default up to ten times. The error action is still missing.

### When the action arrives twice

This is the decision the code cannot make for you. Four answers exist, and each has a name:

| The second action should | Saga | NgRx | Fits |
| --- | --- | --- | --- |
| replace the first | `takeLatest` | `switchMap` | a list, a search |
| run beside it | `takeEvery` | `mergeMap` | edits to separate rows |
| be ignored | `takeLeading` | `exhaustMap` | submit, payment |
| wait its turn | `actionChannel` | `concatMap` | edits to one row |

Thunks, Pinia actions and Zustand actions have no such word. Every call runs, as in the second row, and any other behaviour is a guard you add. `createAsyncThunk` gives you two: a `condition` option that skips a call, and an `abort()` on the returned promise.

Replacing is safe for a read, because the old answer has no value. For a write, the old answer says whether the change was saved. Cancelling stops your code from listening; it does not undo what the server has already accepted. A cancelled saga also skips its `catch`, so it dispatches neither success nor error.

### What an agent gets wrong here

The saga templates show the trap. `watchTodos` starts all five operations with `takeLatest`. Loading is a read, so that is correct. Creating and updating are writes, but the form is disabled while `isActionLoading` is true, so a second one cannot start. Toggling and deleting have no such guard.

Tick two todos quickly and let the first request fail. The second tick cancels the first operation, so its rollback never runs: the first todo stays ticked, the server never saved it, and `error` is empty. An agent that adds a sixth operation to this file is likely to give it a sixth `takeLatest`, because nothing in the file says why the first five are there.

### When a library does this for you

The Redux documentation recommends RTK Query for fetching data, and advises against sagas for that job. A library like it takes over loading flags, caching and repeated reads. You still decide what happens to overlapping writes.

## Code Examples

### Basic Example: creating a todo

Four of these come from the templates. The fifth shows where the same work goes if you add a server to `chota-react-rtk`.

{::nomarkdown}<div class="code-tabs">{:/}

React Saga
```js
// templates/chota-react-saga/src/state/todo/todo.operations.js
// ...
export function addTodoApi(payload) {
  return fetchApi('/todos', { method: 'POST', body: payload });
}

// ...

export function* addTodos(action) {
  try {
    const payload = { ...action.payload, id: window.crypto.randomUUID() };
    yield call(addTodoApi, payload);
    yield put(createTodoSuccess(payload));
  } catch (error) {
    yield put(createTodoError(error.toString()));
  }
}
```

React Zustand
```js
// templates/chota-react-zustand/src/state/todo/todo.slice.js
// ...
  createTodo: async (text) => {
    get().setTodo(
      {
        isLoading: true,
        isActionLoading: true,
        currentTodoItem: { text, completed: false },
      },
      "todo/createTodo"
    );
    try {
      const payload = { text, completed: false, id: window.crypto.randomUUID() };
      await addTodoApi(payload);
      // ... append the todo and clear the flags: "todo/createTodoSuccess"
    } catch (error) {
      get().setTodo(
        {
          isLoading: false,
          isActionLoading: false,
          error: error.toString(),
          currentTodoItem: intialTodoState.currentTodoItem,
        },
        "todo/createTodoError"
      );
    }
  },
```

Angular
```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.effects.ts
// ...
  addTodoRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TodoActions.addTodoRequest),
      switchMap(({ text }) =>
        this.todoService.createTodo(text).pipe(
          mergeMap((todo) => [
            TodoActions.createTodo({ id: todo.id, text: todo.text }),
            TodoActions.addTodoSuccess(),
          ]),
          catchError((error) =>
            of(TodoActions.addTodoFail({ error: error.message || 'Failed to add todo' }))
          )
        )
      )
    )
  );
```

Vue
```js
// templates/chota-vue-pinia/src/state/todo/todo.operations.js
// ...
export async function addTodos(text) {
  try {
    createTodo.bind(this)(text);
    const payload = { ...this.currentTodoItem, id: window.crypto.randomUUID() };
    await addTodoApi(payload);
    createTodoSuccess.bind(this)(payload);
  } catch (error) {
    createTodoError.bind(this)(error.toString());
  }
}
```

Redux Toolkit
```js
// Not in a template: chota-react-rtk makes no requests.
import { createAsyncThunk } from "@reduxjs/toolkit";
import fetchApi from "../../utils/api";

export const addTodo = createAsyncThunk(
  "todo/addTodo",
  async (text, { rejectWithValue }) => {
    try {
      const payload = { text, completed: false, id: crypto.randomUUID() };
      await fetchApi("/todos", { method: "POST", body: payload });
      return payload; // dispatches todo/addTodo/fulfilled
    } catch (error) {
      return rejectWithValue(error.toString()); // todo/addTodo/rejected
    }
  }
);
```

{::nomarkdown}</div>{:/}

Two differences matter when you review one:

- **Who starts the loading state.** In Saga and NgRx the request action has already reached the reducer when this code runs. In Pinia and Zustand nothing has happened yet, so the operation must make the first change itself.
- **Where the id comes from.** A random id gives a different result on every call, so it is made here or by the server, never in the reducer.

The Angular effect uses `switchMap` on a create, which is a write. It is safe only because the form is disabled while `isActionLoading` is true.

### Advanced Example: a toggle with an undo, and its watcher

The reducer flips the checkbox on `TOGGLE_TODO` and keeps the old list in `previousStateTodoItems`. The operation confirms the change or puts the old list back.

```js
// templates/chota-react-saga/src/state/todo/todo.operations.js
// ...
export function* updateToggleTodos(action) {
  try {
    yield call(updateTodoApi, toggleCheckedState(action.payload));
    yield put(toggleTodoSuccess());
  } catch (error) {
    yield delay(500);
    const mappedTodoData = yield select((state) => state.todo.previousStateTodoItems);
    yield put(toggleTodoError(mappedTodoData, error.toString()));
  }
}

// ...

export function* watchTodos() {
  yield takeLatest(CREATE_TODO, addTodos);
  yield takeLatest(READ_TODO, getTodos);
  yield takeLatest(UPDATE_TODO, updateTodos);
  yield takeLatest(TOGGLE_TODO, updateToggleTodos);
  yield takeLatest(DELETE_TODO, deleteTodos);
}
```

Read on its own, `updateToggleTodos` is correct: both endings are there, and the short delay lets the user see the tick before it goes away. The fault is in the watcher at the bottom of the file. Review the two together.

### Advanced Example: a test that dispatches twice

A generator test steps through one run, so it cannot see an overlap. This one can. It fails on the watcher above and passes once `TOGGLE_TODO` uses `takeEvery`.

```js
// Add beside todo.operations.test.js in chota-react-saga
import { runSaga, stdChannel } from "redux-saga";
import { watchTodos } from "./todo.operations";
import { toggleTodo } from "./todo.actions";
import { TOGGLE_TODO_SUCCESS } from "./todo.type";
import fetchApi from "../../utils/api";

vi.mock("../../utils/api");

it("reports an outcome for each of two overlapping toggles", async () => {
  fetchApi.mockResolvedValue({});
  const channel = stdChannel();
  const outcomes = [];
  runSaga({ channel, dispatch: (action) => outcomes.push(action.type) }, watchTodos);

  channel.put(toggleTodo({ id: 1, completed: false }));
  channel.put(toggleTodo({ id: 2, completed: false }));

  await vi.waitFor(() =>
    expect(outcomes).toEqual([TOGGLE_TODO_SUCCESS, TOGGLE_TODO_SUCCESS])
  );
});
```

## Context Engineering

An existing operations file teaches the shape of the next operation. It cannot teach the reason for the watcher, so that has to come from you.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/todo/todo.operations.js` | API wrapper, operation and watcher in one finished file |
| `src/state/todo/todo.actions.js` | The exact payload each ending must carry |
| `src/state/todo/todo.reducer.js` | Which flags each ending clears, and what is saved for an undo |
| `src/utils/api.js` | What a call returns, and what it throws |
| Your answer to "what if it arrives twice?" | Not written anywhere in the repository |

**Leave out** the component that starts the action. With the form in view, an agent tends to reset it, or open a toast, from inside the operation. State the one fact it holds: the form is disabled while a save runs. Leave out examples from another async library too. A thunk shown in a saga project gives the slice a second place where requests begin.

### A rule worth writing down

```markdown
## Operations (src/state/*/*.operations.js)
- Every await, delay and API call in src/state lives in an operations file.
- One operation per request action, started once in the slice's watcher.
- Each operation has its own try/catch: success ends try, error ends catch.
- Reads use takeLatest. Writes use takeEvery; a submit uses takeLeading.
- A watcher that breaks that rule says why in a comment on the same line.
- No toast, navigation or DOM access. Dispatch the ending, let the UI show it.
- Test success and error. For a write, also test two overlapping calls.
```

### How to check the result

- **Endings come in pairs.** In `chota-react-saga` this prints ten lines, one success and one error for each of the five operations. A name without its partner is a lost ending:

  ```bash
  grep -oE "put\(\w+(Success|Error)" src/state/todo/todo.operations.js | sort
  ```

- **No effects elsewhere.** This prints one line in the same template, the `all` import in `rootSagas.js`:

  ```bash
  grep -rnE "fetch(Api)?\(|setTimeout|redux-saga/effects" src/state src/containers src/ui \
    --include='*.js' --include='*.jsx' --exclude='*.test.*' --exclude='*.operations.js'
  ```

- **Tests.** `npx vitest run src/state/todo/todo.operations.test.js` passes with 15 tests. They pass with the toggle fault in place, so ask for the overlap test as well.
- **The action log.** Tick two todos within half a second and open Redux DevTools. Each `TOGGLE_TODO` needs its own ending. The template shows two toggles and one `TOGGLE_TODO_SUCCESS`.

## Common Mistakes

### 1. The same watcher for reads and writes
**Mistake:** Copying `takeLatest` from the line above, for an action that changes data.

```js
// ❌ BAD: the second toggle cancels the first one's ending
yield takeLatest(TOGGLE_TODO, updateToggleTodos);
```

```js
// ✅ GOOD: both run, and a failure undoes only its own row
yield takeEvery(TOGGLE_TODO, updateToggleTodos);

// in updateToggleTodos: action.payload is the todo as it was before the toggle
yield put(toggleTodoError(action.payload, error.toString()));

// in the reducer, for TOGGLE_TODO_ERROR
todoItems: state.todoItems.map((todo) =>
  todo.id === action.payload.id ? action.payload : todo
),
```

**Why it matters:** Change both parts or neither. Give `TOGGLE_TODO_ERROR` its own case, because it shares one with `DELETE_TODO_ERROR` today. The template keeps one snapshot of the whole list, and any toggle that succeeds clears it. With `takeEvery` alone, a toggle that fails while another succeeds restores `undefined`, and the list disappears. [CRUD](crud.html) covers the undo itself.

### 2. A catch that only logs
**Mistake:** Handling the error for the developer and forgetting the store.

```js
// ❌ BAD: isActionLoading stays true
export function* addTodos(action) {
  try {
    yield call(addTodoApi, action.payload);
    yield put(createTodoSuccess(action.payload));
  } catch (error) {
    console.error(error);
  }
}
```

```js
// ✅ GOOD: the error is an ending like any other
  } catch (error) {
    yield put(createTodoError(error.toString()));
  }
```

**Why it matters:** The code looks finished and passes every test in which the server answers. In the templates one failed request then leaves the add form disabled until the page is reloaded.

### 3. Catching the error on the wrong stream
**Mistake:** Adding `catchError` at the end of the effect, where it reads like a `try/catch` around everything.

```ts
// ❌ BAD: the first failure completes the effect
this.actions$.pipe(
  ofType(TodoActions.addTodoRequest),
  switchMap(({ text }) => this.todoService.createTodo(text)),
  map((todo) => TodoActions.createTodo(todo)),
  catchError((error) => of(TodoActions.addTodoFail({ error: error.message })))
);
```

```ts
// ✅ GOOD: the failure ends one request, the effect keeps listening
this.actions$.pipe(
  ofType(TodoActions.addTodoRequest),
  switchMap(({ text }) =>
    this.todoService.createTodo(text).pipe(
      map((todo) => TodoActions.createTodo(todo)),
      catchError((error) => of(TodoActions.addTodoFail({ error: error.message })))
    )
  )
);
```

**Why it matters:** The first failure is reported correctly, which is why the bad version survives a review. After it, the effect has completed and every later `addTodoRequest` is ignored. NgRx does not restart it, because the stream finished without an error. A test in which the first request fails and the second succeeds finds this.

### 4. Showing the result from inside the operation
**Mistake:** Opening a toast or changing the page because the operation is the first to know.

```js
// ❌ BAD: the operation now needs a browser, a router and a toast library
yield call(updateTodoApi, action.payload);
toast.success("Saved");
router.navigate("/todos");
```

```js
// ✅ GOOD: say what happened
yield call(updateTodoApi, action.payload);
yield put(updateTodoSuccess(action.payload));
```

**Why it matters:** The same operation may run from a form, a keyboard shortcut or a background sync, and only the first wants a toast. Keep the ending in the store, and each screen decides how to show it.

## Quick Quiz

{% include quiz.html id="operations-1"
   question="A customer presses Pay twice while the first request is still running. Which watcher fits?"
   options="A|<code>takeLatest</code>, so that only the newest request counts;;B|<code>takeEvery</code>, so that no request is lost;;C|<code>takeLeading</code>, so that the second press is ignored"
   correct="C"
   explanation="The second press is not a second purchase. <code>takeEvery</code> would send it. So would <code>takeLatest</code>, and it would stop listening to the first payment, which the server may already have taken." %}

{% include quiz.html id="operations-2"
   question="In a saga template, the action log shows two <code>TOGGLE_TODO</code> and one <code>TOGGLE_TODO_SUCCESS</code>. What is the likely cause?"
   options="A|The reducer has no case for the second toggle;;B|The second toggle cancelled the first operation;;C|The first request failed and its <code>catch</code> dispatched nothing;;D|React combined the two updates into one render"
   correct="B"
   explanation="With <code>takeLatest</code> a cancelled operation dispatches neither ending. A silent <code>catch</code> gives a similar log, but in the saga templates every <code>catch</code> dispatches an error action." %}

{% include quiz.html id="operations-3"
   question="You ask an agent for an operation that archives an invoice. What must you write, because the code cannot show it?"
   options="A|What a second archive should do while the first is running;;B|How <code>fetchApi</code> is called and what it returns;;C|That <code>catch</code> has to end in an error action"
   correct="A"
   explanation="One look at the existing file settles the API call and the error path. The watcher it copies was chosen for another action, and nothing in the file explains why." %}

{% include quiz.html id="operations-4"
   question="An NgRx effect reports the first failed request, then ignores every later action. Where do you look?"
   options="A|At <code>switchMap</code>, which should be <code>mergeMap</code>;;B|At the reducer, which never clears <code>error</code>;;C|At the service, which returns the same observable twice;;D|At <code>catchError</code>, which sits on the outer stream"
   correct="D"
   explanation="On the outer stream, <code>catchError</code> replaces the effect with one last action and then completes. Inside the flattening operator it ends one request only." %}

{% include quiz.html id="operations-5"
   question="An agent adds a save operation for notes. Its success and error tests pass. Which test do you still ask for?"
   options="A|One that checks the text of the error message;;B|One that starts two saves before the first ends;;C|One that renders the note form and types into it"
   correct="B"
   explanation="Success and error each step through a single run. Only overlapping calls show whether the watcher drops an ending." %}

## References

- [Side Effects Approaches](https://redux.js.org/usage/side-effects-approaches), Redux documentation, updated September 2026: which tool the Redux team recommends for which job
- [Concurrent Optimistic Updates in React Query](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query), Dominik Dorfmeister, April 2025: the same overlap in a data-fetching library
- [Redux-Saga API: `takeEvery`, `takeLatest`, `takeLeading`](https://redux-saga.js.org/docs/api/)
- [Redux-Saga: Error handling](https://redux-saga.js.org/docs/basics/ErrorHandling): how an uncaught error reaches the root saga
- [NgRx: Effects](https://ngrx.io/guide/effects): why the error is handled inside the flattening operator
- [`createAsyncThunk`](https://redux.js.org/toolkit/api/createAsyncThunk), Redux Toolkit: `condition`, `abort` and `rejectWithValue`
- [Middleware](middleware.html): the layer that runs sagas, effects and thunks
- [CRUD](crud.html): the operations every entity repeats, and how to undo one
