---
title: Actions
layout: doc
slug: actions
reviewed: 2026-12-24
---

# Actions

> - An action says what happened. The reducer decides what changes
> - Work that can fail needs three words: requested, succeeded, failed
> - The list of action types describes a whole feature in a few lines

## Key Insight

An action is a plain object that says what happened in the app: a `type` that names the event, plus the data that belongs to it. It never says what the state should become. The reducer decides that, so the code that reports an event does not need to know which fields depend on it.

Together, the types are the vocabulary of a feature. The todo feature in the saga template has 16 of them, and those 16 lines tell you what a user can do, what goes to the API and what can fail. Give an agent the list and it extends your vocabulary. Without the list it invents words, and a word that no reducer knows fails without an error.

## Detailed Description

### Events, not setters

Take the moment when a list arrives from the server. You can dispatch `READ_TODO_SUCCESS` with the todos, or `SET_TODOS` followed by `SET_LOADING`. The first reports an event. In the saga template the reducer answers it by filling the list and clearing two loading flags. The second tells the store which fields to overwrite, so every caller has to know all of them. The first caller to forget one leaves a spinner on the screen.

To test a name, read it without the code. If it answers "what happened?", it is an event. If it answers "which field?", it is a setter.

Tense matters less. `CREATE_TODO` sounds like a command, but it reports a fact: the user asked for a new todo. `UPDATE_CONFIG`, in the same templates, is closer to a setter. The log shows that some setting changed, and you have to open the payload to learn that someone switched the theme.

### Three words for anything that can fail

A request can end in two ways, so it needs three types. The saga templates write `CREATE_TODO`, `CREATE_TODO_SUCCESS` and `CREATE_TODO_ERROR`. The NgRx template ends its names in `Request`, `Success` and `Fail`, though a finished delete is plain `deleteTodo`. In Redux Toolkit, `createAsyncThunk` generates `pending`, `fulfilled` and `rejected` for you. Any of these works. A mix does not.

The first word comes from a [container](../server/container.html), because a person did something or a screen opened. The other two come from the [operation](operations.html) that made the call. An event that cannot fail needs one word: `EDIT_TODO` puts a todo in the form, and that is the end of it.

### What goes in the object

- **One key per meaning.** The saga creators put data under `payload` and messages under `error`, but the chosen filter under `filter`. NgRx spreads its props next to `type`. Redux recommends the [Flux Standard Action](https://redux.js.org/style-guide/#write-actions-using-the-flux-standard-action-convention) keys: `payload`, `error` and `meta`. There `error` is a flag, set to `true` when the payload holds the error. The creator is the only place that settles this, and a reducer that guesses the key reads `undefined`.
- **Data that survives JSON.** No functions, promises, class instances, `Error` or `Response` objects. The sagas send `error.toString()`. Redux Toolkit's `configureStore` logs an error in development when a value breaks this rule. The templates built on `createStore` have no such check.
- **What the reducer cannot work out.** A reducer must give the same answer for the same action, so a new id or a timestamp has to be in the object already.
- **Nothing the reducer can work out.** `deleteTodo(id)` sends the id. It does not send the list that remains.

### Where the words live

Each feature has a folder in `src/state/` (`src/app/state/` in Angular). For todos, `todo.type.js` holds the strings and `todo.actions.js` holds the creators, the small functions that build the objects. The creators import the types and nothing else: no store, no API client, no component. Containers dispatch what the creators return. UI components report clicks and do not know that actions exist.

Redux Toolkit merges the two files, because `createSlice` derives both type and creator from the name of a case reducer. A thunk is not an action. It is a function that dispatches actions later, so it belongs with [operations](operations.html).

[Pinia](https://pinia.vuejs.org/core-concepts/actions.html) and Zustand use the word differently: there an action is a method that changes the store, and no object is sent. The vocabulary survives in the method names, and in Zustand also in the label passed to `set` for the DevTools log.

### What an agent gets wrong here

A reducer returns the state unchanged for any type it does not know. It has to, because it receives every feature's actions. So a wrong type is not an error. In a feature that says `DELETE_TODO`, dispatching `{ type: "REMOVE_TODO" }` runs, shows up in the log and changes nothing.

Agents end up there when all they were shown is the component. The button says "Remove", so the action becomes `REMOVE_TODO`. Constants close that hole. Import a name that `todo.type.js` does not export and the Vite build stops with a missing-export error.

The other gap is the third word. In most of the templates the API is a mock over `localStorage` that always answers. A demo on it never needs `_ERROR`, and nobody notices the gap until a real request fails.

## Code Examples

### Basic Example: "a new todo" in six templates

The same event, spelled the way each state library wants it.

{::nomarkdown}<div class="code-tabs">{:/}

Redux Saga
```js
// templates/chota-react-saga/src/state/todo/todo.actions.js
// ...
export const createTodo = (text) => ({
  type: CREATE_TODO,
  payload: {
    text,
    completed: false,
  },
});

export const createTodoSuccess = (payload) => ({
  type: CREATE_TODO_SUCCESS,
  payload,
});

export const createTodoError = (error) => ({
  type: CREATE_TODO_ERROR,
  error,
});
```

Classic Redux
```js
// templates/chota-react-redux/src/state/todo/todo.actions.js
// ...
let nextTodoId = 0;
export const createTodo = (text) => ({
  type: CREATE_TODO,
  payload: {
    id: nextTodoId++,
    text,
  },
});
```

Redux Toolkit
```js
// templates/chota-react-rtk/src/state/todo/todo.reducer.js
// ...
let nextTodoId = 0;
export const todoSlice = createSlice({
  name: "todo",
  initialState: intialTodoState,
  reducers: {
    createTodo: (state, action) => {
      state.todoItems.push({
        text: action.payload,
        completed: false,
        id: nextTodoId++,
      });
    },
    // ...
  },
});
```

```js
// templates/chota-react-rtk/src/state/todo/todo.actions.js
// ...
export const {
  createTodo,
  editTodo,
  updateTodo,
  deleteTodo,
  toggleTodo,
} = todoSlice.actions;
```

NgRx
```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.actions.ts
// ...
export const addTodoRequest = createAction(
  '[Todo] AddTodoRequest',
  props<{ text: string }>()
);
export const addTodoSuccess = createAction('[Todo] AddTodoSuccess');
export const addTodoFail = createAction(
  '[Todo] AddTodoFail',
  props<{ error: string }>()
);
```

Pinia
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

Zustand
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
      // ... adds the todo, labelled "todo/createTodoSuccess"
    } catch (error) {
      // ... keeps the message, labelled "todo/createTodoError"
    }
  },
```

{::nomarkdown}</div>{:/}

What to compare:

- **Who writes the type.** You do in Redux and NgRx. Redux Toolkit builds `todo/createTodo` from the slice name and the key. In Pinia, `addTodos` is the action on the store, and the three functions it calls are helpers.
- **How many words.** The Classic Redux and Redux Toolkit templates never call an API, so one word is enough. In NgRx, `addTodoSuccess` carries no todo. A separate `createTodo` delivers it, so one reply costs two actions. The saga template does it with one.
- **Where the id is made.** Classic Redux makes it in the creator, and most of the others next to the API call. The Redux Toolkit template makes it inside the reducer, which is the weak spot of that file. The advanced example fixes it.

### Practical Example: a feature in 16 lines

This is the whole type file of the saga template.

```js
// templates/chota-react-saga/src/state/todo/todo.type.js
export const CREATE_TODO = "CREATE_TODO"
export const CREATE_TODO_SUCCESS = "CREATE_TODO_SUCCESS"
export const CREATE_TODO_ERROR = "CREATE_TODO_ERROR"
export const READ_TODO = "READ_TODO"
export const READ_TODO_SUCCESS = "READ_TODO_SUCCESS"
export const READ_TODO_ERROR = "READ_TODO_ERROR"
export const EDIT_TODO = "EDIT_TODO"
export const UPDATE_TODO = "UPDATE_TODO"
export const UPDATE_TODO_SUCCESS = "UPDATE_TODO_SUCCESS"
export const UPDATE_TODO_ERROR = "UPDATE_TODO_ERROR"
export const TOGGLE_TODO = "TOGGLE_TODO"
export const TOGGLE_TODO_SUCCESS = "TOGGLE_TODO_SUCCESS"
export const TOGGLE_TODO_ERROR = "TOGGLE_TODO_ERROR"
export const DELETE_TODO = "DELETE_TODO"
export const DELETE_TODO_SUCCESS = "DELETE_TODO_SUCCESS"
export const DELETE_TODO_ERROR = "DELETE_TODO_ERROR"
```

Read it as a specification. Five things go to the API, and each can fail. Editing is local, because it has one word. New work starts with "create", not "add". You can review a planned feature in this form before any other code exists.

### Advanced Example: an id the reducer does not invent

`createSlice` accepts a `prepare` function that runs before the reducer and builds the payload.

```js
import { createSlice, nanoid } from "@reduxjs/toolkit";

const todoSlice = createSlice({
  name: "todo",
  initialState: { todoItems: [] },
  reducers: {
    createTodo: {
      prepare: (text) => ({ payload: { id: nanoid(), text } }),
      reducer: (state, action) => {
        state.todoItems.push({ ...action.payload, completed: false });
      },
    },
  },
});

export const { createTodo } = todoSlice.actions;
// createTodo("Buy milk")
// → { type: "todo/createTodo", payload: { id: "…", text: "Buy milk" } }
```

The difference shows when the log is replayed. Skip one action in Redux DevTools and the ones after it run through the reducer again. If the [reducer](reducer.html) hands out ids, the todos come back with new ones, and a later `deleteTodo` points at an id that no longer exists. With the id in the action, the replay matches the first run.

## Context Engineering

The type list is the smallest file that describes a feature, so it is the first thing to show and the first thing to write. [NgRx's guide](https://ngrx.io/guide/store/actions) tells teams to write actions before they build the feature. That order suits an agent too: once the words are agreed, the reducer cases, the operation and the tests already have their names.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/todo/todo.type.js` | Every event in the feature, the verbs in use and the spelling of the suffixes |
| `src/state/todo/todo.actions.js` | Which key each value travels under |
| [`state-actions`](/skills/state-actions/SKILL.md) skill | Events over setters, and what may go in a payload |
| The new types, written out by you | What the user can do and what can fail: a product decision, not typing |

**Leave out** the component and its labels, because button text turns into action names. In the NgRx and Pinia templates, leave out `todo.type` as well. Nothing imports it there, and NgRx dispatches `[Todo] CreateTodo` while that file says `CREATE_TODO`. Show `todo.actions` instead.

### A rule worth writing down

```markdown
## Actions (src/state/<feature>)
- Read <feature>.type.js before you add a type. Reuse its verbs and suffixes.
- Name what happened (READ_TODO_SUCCESS), never a field to set (SET_LOADING).
- A request type always comes with its _SUCCESS and _ERROR types.
- Every type has one creator and at least one reducer case.
- Import types as constants. Dispatch creators, never inline objects.
- Payloads are plain JSON data. Send an error as a string.
- Make ids and timestamps before dispatch, never in a reducer.
```

### How to check the result

- **Every word is wired.** Run this in `templates/chota-react-saga`. It prints nothing today. A line of output is a type that nothing creates or nothing handles:

  ```bash
  for t in $(grep -oE '[A-Z_]+ =' src/state/todo/todo.type.js | tr -d ' ='); do
    grep -q "type: $t," src/state/todo/todo.actions.js || echo "no creator: $t"
    grep -q "case $t:" src/state/todo/todo.reducer.js || echo "no case: $t"
  done
  ```

- **No loose words.** `grep -rnE "dispatch\(\{|type: ?['\"]" src/state src/containers | grep -v '\.test\.'` also prints nothing there. A hit is an action that skipped the vocabulary.
- **Payloads are data.** In the creator's test, add `expect(JSON.parse(JSON.stringify(action))).toEqual(action)`. It fails for functions, dates, promises and `Error` objects. A class instance slips through, so look for `new` in the creators.
- **The third word is used.** Make the call fail once: go offline in DevTools, or throw in the mock API. The action log should show the request and then its `_ERROR`, and the loading flag should be `false` again.

## Common Mistakes

### 1. Setters that narrate the code
**Mistake:** One dispatch per field, in the order you would call `useState` setters.

```js
// ❌ BAD: four commands, and the caller knows the state shape
dispatch({ type: "SET_LOADING", payload: true });
const todos = await getTodos();
dispatch({ type: "SET_TODOS", payload: todos });
dispatch({ type: "SET_ERROR", payload: null });
dispatch({ type: "SET_LOADING", payload: false });
```

```js
// ✅ GOOD: two events, and the reducer knows the state shape
dispatch(readTodo());
// later, from the operation
dispatch(readTodoSuccess(todos));
```

**Why it matters:** Between two setters the state is half updated, with new todos next to an old error, and components can render it. If `getTodos` throws, the last line never runs. The log is no help either: it lists assignments and leaves you to guess the cause.

### 2. A second word for the same event
**Mistake:** Naming the action after the button, without reading the type file.

```js
// ❌ BAD: the reducer listens for DELETE_TODO, so nothing happens
const onRemoveClick = (id) =>
  dispatch({ type: "REMOVE_TODO", payload: { id } });
```

```js
// ✅ GOOD: the existing word, through its creator
import { deleteTodo } from "../state/todo/todo.actions";

const onTodoDelete = (id) => dispatch(deleteTodo(id));
```

**Why it matters:** The silent failure is the lucky case, because you notice it. If the agent adds a `REMOVE_TODO` case as well, everything works. Then two events mean one thing, and the next saga or analytics hook listens to only one of them.

### 3. A payload that is not data
**Mistake:** Passing the caught error, or a callback, along with the event.

```js
// ❌ BAD: neither value survives a log, a reload or a replay
dispatch(createTodo({ text, onSuccess: () => setOpen(false) }));
dispatch(createTodoError(error));
```

```js
// ✅ GOOD: plain values
dispatch(createTodo(text));
dispatch(createTodoError(error.toString()));
```

**Why it matters:** `JSON.stringify(new Error("Offline"))` is `{}`, so the message is gone from any saved log. The callback is worse, because it hides a consequence inside the request. Whatever has to follow a success should react to `CREATE_TODO_SUCCESS`.

### 4. A request that can only succeed
**Mistake:** Adding the types the demo needs and stopping there.

```js
// ❌ BAD: no word for the other outcome
export const ARCHIVE_TODO = "ARCHIVE_TODO"
export const ARCHIVE_TODO_SUCCESS = "ARCHIVE_TODO_SUCCESS"
```

```js
// ✅ GOOD: the whole set, before any code uses it
export const ARCHIVE_TODO = "ARCHIVE_TODO"
export const ARCHIVE_TODO_SUCCESS = "ARCHIVE_TODO_SUCCESS"
export const ARCHIVE_TODO_ERROR = "ARCHIVE_TODO_ERROR"
```

**Why it matters:** `ARCHIVE_TODO` turned a loading flag on. When the request fails, no event exists to turn it off, and the person waits for something that already ended. A missing line in a list of three is easy to see in review. A missing `catch` is not.

## Quick Quiz

{% include quiz.html id="actions-1"
   question="The todos have arrived from the server. Which dispatch fits?"
   options="A|<code>SET_TODOS</code> with the list, then <code>SET_LOADING</code> with <code>false</code>;;B|<code>READ_TODO_SUCCESS</code> with the list;;C|<code>UPDATE_STORE</code> with the complete next state"
   correct="B"
   explanation="One event reports what happened, and the reducer fills the list and clears the flags together. The other two make the caller responsible for the shape of the state." %}

{% include quiz.html id="actions-2"
   question="The feature uses <code>DELETE_TODO</code>. A generated button dispatches <code>{ type: &quot;REMOVE_TODO&quot; }</code>. What do you see?"
   options="A|Redux throws an error about an unknown type;;B|The build fails with a missing export;;C|The todo is deleted, because the payload matches;;D|Nothing changes and there is no error"
   correct="D"
   explanation="Reducers return the current state for types they do not know. The build only catches the mistake when the type is an imported constant, which is why the string should never be typed inline." %}

{% include quiz.html id="actions-3"
   question="An agent will add &quot;archive a todo&quot; to the saga template. What do you give it first?"
   options="A|The three new type names, together with <code>todo.type.js</code>;;B|A screenshot of the list with the new button marked on it;;C|The reducers of all features, so that it can match their style"
   correct="A"
   explanation="The names settle what can happen and what can fail, and the existing file shows the spelling. A screenshot suggests names from labels, and other reducers say nothing about this feature." %}

{% include quiz.html id="actions-4"
   question="Where should the id of a new todo be made?"
   options="A|In the reducer, because it owns the list;;B|In the selector that reads the list;;C|Before dispatch: in the creator, a <code>prepare</code> function or the operation"
   correct="C"
   explanation="The reducer must give the same result for the same action. An id in the payload is part of the event, so a replayed log rebuilds the same todos." %}

{% include quiz.html id="actions-5"
   question="A generated archive feature works in the demo. Which check is most likely to expose a missing failure action?"
   options="A|Searching for inline type strings;;B|Making the API call fail once and reading the action log;;C|Reloading the page to see whether the change was saved;;D|Checking that the payload survives <code>JSON.stringify</code>"
   correct="B"
   explanation="A failed call has to end in an error action. If the log stops after the request, the third word is missing. The other checks are useful but only cover the path that works." %}

## References

- [Redux Style Guide: model actions as events, not setters](https://redux.js.org/style-guide/#model-actions-as-events-not-setters), last updated September 2026, with the rules on naming and serialisable values
- [Redux Toolkit: customizing generated action creators](https://redux.js.org/toolkit/api/createSlice#customizing-generated-action-creators): the `prepare` function
- [Redux Toolkit: serializability middleware](https://redux.js.org/toolkit/api/serializabilityMiddleware): what `configureStore` checks for you
- [NgRx: Actions](https://ngrx.io/guide/store/actions): write them upfront, and capture events, not commands
- [Announcing Events Plugin for NgRx SignalStore](https://dev.to/ngrx/announcing-events-plugin-for-ngrx-signalstore-a-modern-take-on-flux-architecture-4dhn), Marko Stanimirović, May 2025: why a store built on methods gained events again
- [Reducer](reducer.html): what each action does to the state
- [Operations](operations.html): where the success and failure actions come from
