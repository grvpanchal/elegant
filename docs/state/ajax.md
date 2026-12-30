---
title: AJAX
layout: doc
slug: ajax
reviewed: 2026-12-24
---

# AJAX

> - A request the page makes without navigating, tracked in the store from start to end
> - Three endings to plan for: it succeeds, it fails, or a newer request replaces it
> - `try/catch` handles a failure only if something throws, and `fetch` does not throw on a 500

## Key Insight

AJAX is any HTTP request a page makes without navigating, and in the state layer each one is a lifecycle: it starts, then it succeeds, fails or is cancelled. The network call is one line. The rest of the work is making sure that every start reaches an end the user can see.

The end that goes missing is failure. The saga, Zustand and Pinia operations in the templates each wrap their call in `try/catch`, so they look safe in review. But the `catch` runs only when something throws, and plain `fetch` resolves on a 500. A 500 with a JSON error body then arrives as a success action, and the todo list calmly says "Nothing to display here. Carry on."

## Detailed Description

The X in the name stands for XML, which JSON has mostly replaced. Today the word covers `fetch` and clients such as Axios or Angular's `HttpClient`. One difference between them matters here: Axios and `HttpClient` treat a non-2xx status as an error, and `fetch` leaves that check to you.

How the request is built, meaning URLs, headers and tokens, belongs to the [API](../server/api.html) layer in `src/utils/api.js`. This page is about what the store does while the answer is on its way.

### Where the call lives

A container asks for data by dispatching a request action or calling a store action. An [operation](operations.html) next to the slice makes the call. No component and no reducer touches the network.

| Template | Request starts in | Two reads overlap |
| --- | --- | --- |
| React, Lit and Stencil with Saga | `todo.operations` | Newest wins, the old request still runs |
| Angular NgRx | `todo.effects.ts` with `todo.service.ts` | Newest wins, the old request is aborted |
| React Zustand | `todo.slice.js` | Whichever answer lands last wins |
| Vue Pinia | `todo.operations.js` | Whichever answer lands last wins |
| React Redux, React RTK | Nowhere | These two keep todos in memory |

The third column is where the templates really differ. `takeLatest` cancels the older saga, not its HTTP request. `switchMap` unsubscribes, and `HttpClient` aborts when that happens. Zustand and Pinia actions are plain async functions, so the order is up to the network until you add a rule.

### What the store records

The templates keep two loading flags for a reason. `isContentLoading` is for reading the list, and it swaps the list for a [skeleton](../ui/skeleton.html). `isActionLoading` is for saving, and it disables the form while the list stays in place. (The Vue template sets both for the read too.) Ask for "a loading state" and you tend to get a single `isLoading`, which blanks the whole list on every save.

One state is missing from both flags: "not asked yet". Before the first request, `todoItems` is empty and nothing is loading, which looks the same as a list that loaded with no items. If that difference shows on your screen, use one `status` field with `idle`, `loading`, `ready` and `failed`.

### Cancel reads, let writes finish

Cancelling a read is free, because the user no longer wants the answer. A write is different. Aborting it stops your page from listening, while the server may already have saved the change.

`takeLatest` on a create shows the effect. When we ran the Saga template's operations against a stub, two quick `CREATE_TODO` actions left two todos on the server and one in the store. The Add form hides this by disabling itself during a save. Decide it per operation, as [Operations](operations.html) explains.

### Timeouts and retries

`fetch` has no timeout option. If the server never answers, no action follows the request and the skeleton stays. Pass `AbortSignal.timeout(ms)`, so that silence becomes a failure like any other.

An automatic retry belongs below the operation, inside the API call. The store should see one request and one outcome, however many attempts that took. When the user presses "Try again", dispatch the same request action again. Repeat a write only if the server can recognise a duplicate.

### When to stop writing this by hand

Hand-written lifecycles suit an app with a few requests, where you want each step visible in DevTools. Once several screens share a resource and you need caching, deduplication and refetching, use a query library. The Redux team recommends RTK Query as the default for data fetching. Pick one owner per resource. The same list in a query cache and in a slice will drift apart.

## Code Examples

### Basic Example: loading the list in four templates

{::nomarkdown}<div class="code-tabs">{:/}

React Saga
```js
// templates/chota-react-saga/src/state/todo/todo.operations.js
// ...
export function getTodoApi() {
  return fetchApi('/todos');
}
// ...
export function* getTodos() {
  try {
    const todoResponse = yield call(getTodoApi);
    const todoData = yield call([todoResponse, 'json']);
    const mappedTodoData = mapTodoData(todoData);
    yield put(readTodoSuccess(mappedTodoData));
  } catch (error) {
    yield put(readTodoError(error.toString()));
  }
}
// ...
export function* watchTodos() {
  // ...
  yield takeLatest(READ_TODO, getTodos);
  // ...
}
```

React Zustand
```js
// templates/chota-react-zustand/src/state/todo/todo.slice.js
// ...
readTodo: async () => {
  get().setTodo(
    { isLoading: true, isContentLoading: true },
    "todo/readTodo"
  );
  try {
    const todoResponse = await getTodoApi();
    const todoData = await todoResponse.json();
    get().setTodo(
      {
        isLoading: false,
        isContentLoading: false,
        todoItems: mapTodoData(todoData),
      },
      "todo/readTodoSuccess"
    );
  } catch (error) {
    get().setTodo(
      { isLoading: false, isContentLoading: false, error: error.toString() },
      "todo/readTodoError"
    );
  }
},
```

Vue Pinia
```js
// templates/chota-vue-pinia/src/state/todo/todo.operations.js
// ...
export async function getTodos() {
  try {
    readTodo.bind(this)();
    const todoResponse = await getTodoApi();
    const todoData = await todoResponse.json();
    const mappedTodoData = mapTodoData(todoData);
    readTodoSuccess.bind(this)(mappedTodoData);
  } catch (error) {
    readTodoError.bind(this)(error.toString());
  }
}
```

Angular NgRx
```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.effects.ts
// ...
loadTodosRequest$ = createEffect(() =>
  this.actions$.pipe(
    ofType(TodoActions.loadTodosRequest),
    switchMap(() =>
      this.todoService.getAllTodos().pipe(
        mergeMap((todos) => [
          TodoActions.loadTodos({ todos }),
          TodoActions.loadTodosSuccess(),
        ]),
        catchError((error) =>
          of(TodoActions.loadTodosFail({ error: error.message || 'Failed to load todos' }))
        )
      )
    )
  )
);
```

{::nomarkdown}</div>{:/}

All four have the same shape: a start that sets the flag, and a success and a failure that clear it. In Saga and NgRx you do not see the start here, because the reducer has already handled the request action by the time the operation runs.

Now look for the HTTP status. The three JavaScript versions never check it. They depend on `fetchApi`, which in the templates is a stand-in over `localStorage` that throws when it fails. Angular calls a real API, and `HttpClient` does the throwing.

### Practical Example: a search with createAsyncThunk

The RTK template has no requests, so this is the shape to add. `createAsyncThunk` dispatches the start and both endings for you. What it cannot know is which request the screen still cares about. The snippet assumes a `fetchApi` that throws on a 500 and passes `signal` on, like the one in mistake 1 below.

```js
export const searchTodos = createAsyncThunk(
  "todo/search",
  async (query, { signal }) => {
    const response = await fetchApi(`/todos?q=${encodeURIComponent(query)}`, { signal });
    return response.json();
  }
);

// in createSlice
extraReducers: (builder) => {
  builder
    .addCase(searchTodos.pending, (state, action) => {
      state.requestId = action.meta.requestId;
      state.status = "loading";
      state.error = null;
    })
    .addCase(searchTodos.fulfilled, (state, action) => {
      if (action.meta.requestId !== state.requestId) return;
      state.status = "ready";
      state.todoItems = action.payload;
    })
    .addCase(searchTodos.rejected, (state, action) => {
      if (action.meta.requestId !== state.requestId) return;
      const { aborted } = action.meta;
      state.status = aborted ? "idle" : "failed";
      state.error = aborted ? null : action.error.message;
    });
},

// in the container
useEffect(() => {
  const request = dispatch(searchTodos(query));
  return () => request.abort();
}, [dispatch, query]);
```

The `requestId` checks are easy to leave out. An aborted thunk still dispatches `rejected`, and it does so after the next search has started. Without the check, each keystroke would end the loading state of the search that replaced it.

### Advanced Example: make takeLatest cancel the request too

`takeLatest` already keeps old answers out of the store. This version also aborts the old request, and gives up on a silent server after ten seconds.

```js
import { call, cancelled, put } from "redux-saga/effects";

export function* searchTodos(action) {
  const controller = new AbortController();
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]);
  try {
    const response = yield call(searchTodosApi, action.payload, signal);
    const todos = yield call([response, "json"]);
    yield put(searchTodosSuccess(todos));
  } catch (error) {
    yield put(searchTodosError(error.toString()));
  } finally {
    if (yield cancelled()) controller.abort();
  }
}
```

A saga that `takeLatest` cancels jumps straight to `finally`, so a replaced search never reaches the `catch` and no error flashes up. A timeout does reach it.

## Context Engineering

`yield call(getTodoApi)` inside a `try/catch` looks finished on its own. Whether a 500 ever reaches that `catch` is decided in a different file, and an agent that cannot see the file will assume that it does.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/utils/api.js` | Shows whether a failed response throws. Nothing else in the state layer does |
| `src/state/todo/todo.operations.js` | One complete start, success and failure to copy |
| `src/state/todo/todo.reducer.js` | The flags each action must set and clear |
| One real error response, status and body | The failure shape is not in the repository |
| [`state-ajax`](/skills/state-ajax/SKILL.md) skill | Where requests may start, and the check for a 500 |

**Leave out** the components that show the data. The store's flags are all they read, and with `TodoList` open the request tends to end up in a `useEffect` beside the JSX. Leave out HAR exports from the Network panel too. They can hold cookies and tokens, along with every unrelated request on the page. Paste the one response you need.

### A rule worth writing down

```markdown
## Requests (src/state/<slice>)
- Start requests in <slice>.operations.js, never in a component or reducer.
- fetchApi throws on a non-2xx status. Operations do not read response.status.
- The request action sets its loading flag and clears `error`.
- Success and error both clear the flag. Nothing may leave it on for good.
- isContentLoading is for reading a list, isActionLoading is for saving.
- Overlapping reads: the newest wins, the older one is aborted.
- Never abort a write that has been sent.
- Every operation has a test in which the API answers 500.
```

### How to check the result

- **Where requests start.** Run this in `chota-react-saga` and it prints two files, `src/state/todo/todo.operations.js` and `src/utils/api.js`. A component in the list is a failed review:

  ```bash
  grep -rlE "fetch(Api)?\(|axios|XMLHttpRequest" src \
    --include='*.js' --include='*.jsx' --exclude='*.test.*'
  ```

- **A 500 fails.** Stub `fetchApi` with a response that resolves, `new Response('{"message":"down"}', { status: 500 })`, and dispatch `READ_TODO`. We ran this on the `chota-wc-saga` operations and got `READ_TODO_SUCCESS`, with the error body stored as `todoItems`. Stub `fetch` below a `fetchApi` that checks `ok`, and the last action is `READ_TODO_ERROR`.
- **A failure clears.** In that same test, let the next request succeed. `error` must be empty and the loading flag must be false.
- **Old searches stop.** Throttle the Network panel and type five letters. The replaced requests show as cancelled, and the list matches the text in the box.

## Common Mistakes

### 1. A catch that never runs
**Mistake:** Replacing the stand-in API with real `fetch` and trusting the `try/catch` that is already there.

```js
// ❌ BAD: a 500 resolves, so the operation dispatches its success action
export default function fetchApi(path, options) {
  return fetch(config.apiEndpoint + path, options);
}
```

```js
// ✅ GOOD: one check, in the one file that every operation goes through
export default async function fetchApi(path, options = { method: "GET" }) {
  const response = await fetch(config.apiEndpoint + path, {
    ...options,
    headers: { "Content-Type": "application/json" },
    body: options.body && JSON.stringify(options.body),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}
```

**Why it matters:** The templates' `api.js` carries that `fetch` line as a comment, so uncommenting it is the obvious move. Reads then break at once, because the default options give a GET a body and `fetch` refuses that. Fix the body, and the failures go quiet. Writes suffer most: `addTodos` ignores the response, so a refused save appears in the list as saved.

### 2. The whole lifecycle in a component
**Mistake:** Three `useState` calls and a `fetch`, because the task said "show the todos on this page".

```jsx
// ❌ BAD: this lifecycle exists only here, and only until the component unmounts
const [todos, setTodos] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  fetch("/api/todos")
    .then((response) => response.json())
    .then(setTodos)
    .catch(setError)
    .finally(() => setLoading(false));
}, []);
```

```jsx
// ✅ GOOD: templates/chota-react-saga/src/containers/TodoListContainer.jsx
useEffect(() => {
  dispatch(readTodo());
}, [dispatch])
```

**Why it matters:** The second screen that needs todos gets a second copy, a second request and its own idea of an error. In the store, both screens read one lifecycle, and DevTools shows every step of it.

### 3. The last answer wins
**Mistake:** Assuming that answers come back in the order the requests went out.

```js
// ❌ BAD: "ip" can answer after "iphone" and replace its results
searchTodos: async (query) => {
  const response = await searchTodosApi(query);
  get().setTodo({ todoItems: await response.json() });
},
```

```js
// ✅ GOOD: each search aborts the one before it, and an aborted one writes nothing
// `let current;` sits at the top of the slice file
searchTodos: async (query) => {
  current?.abort();
  const controller = new AbortController();
  current = controller;
  get().setTodo({ isContentLoading: true, error: "" });
  try {
    const response = await searchTodosApi(query, controller.signal);
    get().setTodo({ isContentLoading: false, todoItems: await response.json() });
  } catch (error) {
    if (controller.signal.aborted) return;
    get().setTodo({ isContentLoading: false, error: error.toString() });
  }
},
```

**Why it matters:** A local server usually answers in order, so this passes a demo. We overlapped two reads in the Zustand slice, the first one slower, and the older answer stayed in the store. The Pinia operation has the same gap.

### 4. An error that outlives its request
**Mistake:** Setting `error` on failure and never clearing it.

```js
// ❌ BAD: the retry works, and the old alert stays above the new list
case READ_TODO:
  return { ...state, isContentLoading: true };
```

```ts
// ✅ GOOD: templates/chota-angular-ngrx/src/app/state/todo/todo.reducer.ts
on(loadTodosRequest, (state) => ({
  ...state,
  isContentLoading: true,
  error: '',
})),
```

**Why it matters:** The test for a failure passes, and so does the test for a success. Only a failure followed by a success shows the bug. The Saga, Zustand and Pinia templates still have it, so do not copy that part from them.

## Quick Quiz

{% include quiz.html id="ajax-1"
   question="You point <code>fetchApi</code> at a real server and add no status check. A read is answered with a 500 and a JSON error body. What does the user see?"
   options="A|An alert with the error message;;B|A skeleton that never goes away;;C|The empty-list message;;D|The previous list, unchanged"
   correct="C"
   explanation="<code>fetch</code> resolves on a 500, so the operation dispatches success and stores the error body as the list. That object has no length, so the list draws its empty message. The alert needs something to throw." %}

{% include quiz.html id="ajax-2"
   question="An agent is adding an operation to a saga template. Which file tells it whether it has to check the HTTP status itself?"
   options="A|<code>src/utils/api.js</code>;;B|<code>src/state/todo/todo.reducer.js</code>;;C|<code>src/state/rootSagas.js</code>;;D|<code>src/ui/organisms/TodoList/TodoList.component.jsx</code>"
   correct="A"
   explanation="Only the API helper knows whether a failed response throws. The reducer and the alert describe what happens after an error action, and they look the same whether or not one can ever arrive." %}

{% include quiz.html id="ajax-3"
   question="A Pinia action fetches search results on every keystroke, with no guard. What decides which results stay on screen?"
   options="A|The last request sent;;B|The last response to arrive;;C|The first response to arrive;;D|Pinia, which keeps the result of the newest action call"
   correct="B"
   explanation="A Pinia action is a plain async function. Each one writes when its answer lands, so a slow early request can replace a newer result. Abort the previous request, or ignore any answer that is not for the current query." %}

{% include quiz.html id="ajax-4"
   question="A save is in flight when the user moves to another page. What should happen to the request?"
   options="A|Abort it in the effect cleanup, like any other request;;B|Abort it and dispatch the error action;;C|Abort it and send it again from the next page;;D|Let it finish and let the store take the result"
   correct="D"
   explanation="Aborting stops your page from listening. It does not undo what the server has already done. The operation runs outside the component, so it can finish and leave the store correct." %}

{% include quiz.html id="ajax-5"
   question="A generated operation has one test, for success. Which extra test tells you most about its error handling?"
   options="A|fetch rejects with a TypeError, and the error action follows;;B|fetch resolves with status 500, and the error action follows;;C|The reducer sets error when it receives the error action"
   correct="B"
   explanation="A rejected fetch reaches the catch even when nobody checks the status, so that test passes on the broken version. The resolved 500 is the case that fails until something checks response.ok." %}

## References

- [Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch), MDN, last modified December 2026: status checks and cancelling a request
- [AbortSignal.any()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static), MDN, last modified September 2026: one signal from a cancel button and a timeout
- [createAsyncThunk](https://redux-toolkit.js.org/api/createAsyncThunk), Redux Toolkit documentation: `requestId`, `condition` and `abort()`
- [Side Effects Approaches](https://redux.js.org/usage/side-effects-approaches), Redux documentation: when to use thunks, sagas or RTK Query
- [Making HTTP requests](https://angular.dev/guide/http/making-requests), Angular documentation: errors, timeouts, and aborting by unsubscribing
- [API](../server/api.html): how the request is built, and where status checks and retries live
- [Operations](operations.html): choosing between `takeLatest`, `takeEvery` and their equivalents
