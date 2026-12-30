---
title: Reducers
layout: doc
slug: reducer
reviewed: 2026-12-24
---

# Reducer

> - Takes the current state and an action, returns the next state, touches nothing else
> - New objects along the changed path, the same references everywhere else
> - Easy to prove correct, as long as the test freezes the input

## Key Insight

A reducer is a pure function that takes the current state and an action, and returns the next state. It is the only code that decides how its slice changes. It needs no store, no mock and no browser, so you can check all of it by calling it.

That makes it the best file in the state layer to hand to an agent, with one warning. Two failures are easy to miss: changing the old state in place and making up a value inside. Both return an answer that looks right, so a test that reads only the result lets them through.

## Detailed Description

The name comes from `Array.reduce`. Take the initial state, apply the reducer to each action in turn, and you arrive at the current state. Redux DevTools relies on this: to show you an earlier moment, it can run the reducer over the recorded actions again.

### Where it sits

A slice keeps its reducer in `src/state/<slice>/<slice>.reducer.js`, or under `src/app/state` in the Angular template. The root reducer combines them, one key per slice.

- **It may import** the slice's initial state, its action types and small pure helpers. The saga templates use `toggleCheckedState` from `todo.helper.js`.
- **It may not import** the API client, the store or a component.

The Pinia and Zustand templates have no reducer: their [store](store.html) actions change the state themselves. React's `useReducer` takes the same kind of function for state that one component owns, and the same rules apply.

### What "pure" rules out

The result may depend on `state` and `action`, and on nothing else. That excludes requests, storage, the clock, random values and a counter at the top of the file. Each of them has another home:

- **Ids and timestamps** arrive in the payload. In the classic template the `createTodo` [action creator](actions.html) adds the id. In the saga templates `addTodos` does it before dispatching the success action.
- **Requests and storage** belong to [operations](operations.html). The reducer only sees the actions they send.
- **Values you can compute**, such as the visible todos, belong to [selectors](selectors.html).

### New objects along the changed path

Subscribers compare references to find out what changed. So a case returns a new object for everything between the slice and the changed field, and the old reference for the rest. Toggle one todo, and the state, the list and that todo are new. The other todos are the same objects as before.

Copying everything with `structuredClone` avoids mutation and is still wrong. Every reference is new, so everything that reads an object or a list believes its data changed.

`createSlice` runs each case through Immer, so assigning to `state` is safe there. One limit remains: a case either changes the draft or returns a new value, never both.

### Who works out the new value

The action says what happened, and the reducer decides what that means. `TOGGLE_TODO` names a todo, and the reducer flips `completed`.

Be careful with `return { ...state, ...action.payload }`. It is short, and it gives control of the state's shape to whoever dispatched. Each Redux and NgRx template does it once, in the config slice, where any setting may change. For todos, name the fields.

### Every slice sees every action

`combineReducers` sends each action to all the slices. Two things follow:

- **`default` returns `state` itself.** A copy would announce a change that did not happen. A missing `default` returns `undefined`, and `combineReducers` throws. `createSlice` and NgRx's `createReducer` handle this for you.
- **Several slices may answer one action.** A single `LOGOUT` can empty the todos and reset the settings. You do not need one dispatch per slice.

### What an agent gets wrong here

`todo.completed = true` is correct inside `createSlice` and a bug inside a plain `switch`. Both files are called `todo.reducer.js`. The Redux documentation recommends the first style, so that is what you tend to get from an agent that has not seen your slice. In the wrong file it raises no error.

The other gap is the case nobody mentioned. Ask for "load the todos" and you get a request case and a success case. The failure case is in your list of action types, not in your sentence.

## Code Examples

### Basic Example: the same slice in four libraries

The first two tabs show changes that happen at once. The last two show the three cases of a request.

{::nomarkdown}<div class="code-tabs">{:/}

Classic Redux
```javascript
// templates/chota-react-redux/src/state/todo/todo.reducer.js
// ...
const todo = (state = intialTodoState, action) => {
  let todoItems = [];

  switch (action.type) {
    case CREATE_TODO:
      return {
        ...state,
        todoItems: [
          ...state.todoItems,
          {
            id: action.payload.id,
            text: action.payload.text,
            completed: false,
          },
        ],
      };
    // ... EDIT_TODO, UPDATE_TODO
    case TOGGLE_TODO:
      todoItems = state.todoItems.map((todo) => {
        return todo.id === action.payload.id
          ? { ...todo, completed: !todo.completed }
          : todo
      });
      return {
        ...state,
        todoItems,
      };
    // ... DELETE_TODO
    default:
      return state;
  }
};
```

Redux Toolkit
```javascript
// templates/chota-react-rtk/src/state/todo/todo.reducer.js
// ...
export const todoSlice = createSlice({
  name: "todo",
  initialState: intialTodoState,
  reducers: {
    // ... createTodo: see mistake 2 below
    editTodo: (state, action) => {
      state.currentTodoItem = action.payload;
    },
    // ... updateTodo
    toggleTodo: (state, action) => {
      state.todoItems = state.todoItems.map((todo) => {
        return todo.id === action.payload.id
          ? { ...todo, completed: !todo.completed }
          : todo;
      });
    },
    // ... deleteTodo
  },
});

export default todoSlice.reducer;
```

Redux Saga
```javascript
// templates/chota-react-saga/src/state/todo/todo.reducer.js
// ...
const todo = (state = intialTodoState, action) => {
  let todoItems = [];

  switch (action.type) {
    // Standard Content Loading
    case READ_TODO:
      return {
        ...state,
        isLoading: true,
        isContentLoading: true,
      };
    case READ_TODO_SUCCESS:
      return {
        ...state,
        isLoading: false,
        isContentLoading: false,
        todoItems: action.payload,
      };
    case READ_TODO_ERROR:
      return {
        ...state,
        isLoading: false,
        isContentLoading: false,
        error: action.error,
      };
    // ... three cases each for create, update, toggle and delete, the last two with an undo
    default:
      return state;
  }
};
```

NgRx
```typescript
// templates/chota-angular-ngrx/src/app/state/todo/todo.reducer.ts
// ...
export const todoReducer = createReducer(
  initialTodoState,

  on(loadTodosRequest, (state) => ({
    ...state,
    isContentLoading: true,
    error: '',
  })),
  on(loadTodosSuccess, (state) => ({
    ...state,
    isContentLoading: false,
  })),
  on(loadTodosFail, (state, { error }) => ({
    ...state,
    isContentLoading: false,
    error,
  })),
  on(loadTodos, (state, { todos }) => ({
    ...state,
    todoItems: todos,
  })),
  // ... add, update, toggle and delete
);
```

{::nomarkdown}</div>{:/}

Compare the request cases in the last two tabs. NgRx clears `error` when a request starts. The saga reducer never clears it, so the alert from a failed save is still there after the next save succeeds. Copy the NgRx version.

### Advanced Example: one test for three failures

`todo.type.js` already lists every action the reducer must handle, so let it drive the test.

```javascript
import todo from "./todo.reducer";
import initialTodoState from "./todo.initial";
import * as types from "./todo.type";

const deepFreeze = (value) => {
  if (value && typeof value === "object") Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
};

const state = deepFreeze({
  ...initialTodoState,
  todoItems: [{ id: "1", text: "Old", completed: false }],
});

it.each(Object.values(types))("%s follows the reducer contract", (type) => {
  const action = deepFreeze({ type, payload: { id: "1", text: "New" } });
  const next = todo(state, action);

  expect(next).not.toBe(state);
  expect(todo(state, action)).toEqual(next);
});
```

Each part catches one failure:

- **The frozen input** throws as soon as a case writes to the old state.
- **`not.toBe(state)`** fails when a type has no case, because `default` returns the same reference.
- **The second call** fails when a random id or a counter is made inside. It can miss a clock read, because both calls may land in the same millisecond. The grep below looks for that.

It passes for the 5 types of the classic slice and the 16 of the saga slice. We then rewrote the classic reducer so that updating and toggling changed the todo in place and returned `{ ...state }`. The template's own 16 tests still passed. This one failed on both cases.

With `createSlice`, take the types from the slice: `Object.values(todoSlice.actions).map((a) => a.type)`. For the filters slice, write the list by hand, because `filters.type.js` also exports the filter ids.

## Context Engineering

The contract of a reducer fits in two short files: what can happen, and what the state looks like. With both in view, there is little left to guess in the case bodies.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/todo/todo.type.js` (`todo.actions.ts` in NgRx, the slice itself in RTK) | The list of cases. Without it the failure cases go missing |
| `src/state/todo/todo.initial.js` | Every field and flag a case may set, so none is invented |
| `src/state/todo/todo.reducer.js` | Shows which style is right here: `switch`, `createSlice` or `createReducer` |
| [`state-reducer`](/skills/state-reducer/SKILL.md) skill | The purity rules, loaded when a file under `state/` is open |

**Leave out** the API client and the component that dispatches. With the response in view, the easy edit is to reshape it inside the success case, and then the reducer depends on the server's field names. The saga templates do that work in `mapTodoData`, before the success action is sent. Leave out slices written in another Redux style too.

### A rule worth writing down

```markdown
## Reducers (src/state/*/*.reducer.js)
- Import only the slice's initial state, action types and pure helpers.
- No Date, Math.random, randomUUID, counter, fetch, storage or await.
- Ids and timestamps arrive in action.payload.
- Assign to state only inside createSlice. Elsewhere return new objects.
- Every action type of the slice has a case. default returns state itself.
- A request case sets its flag and clears error. Success and error reset the flag.
- Take named fields from the payload. Only the config slice may spread it.
- Test every type against a deep-frozen state.
```

### How to check the result

- **Purity.** This prints nothing in five of the seven templates that have reducers. In the two built on Redux Toolkit it prints one line, `id: nextTodoId++`, and that line is a defect:

  ```bash
  grep -rnE "Date|Math\.random|randomUUID|fetch\(|Storage|await |\+\+" \
    src --include='*.reducer.[jt]s'
  ```

- **Contract.** The frozen-state test above passes once for every type in `todo.type.js`: 5 in the classic template, 16 in the saga ones.
- **Diff.** A new action adds one type, one creator, one case and one test. If an existing case changed as well, ask why.
- **Run time.** In development, Redux Toolkit's `configureStore` and NgRx both report mutated state by default. The classic and saga templates use `createStore`, which checks nothing, so there the frozen test is your only guard.

## Common Mistakes

### 1. A new state around an old item
**Mistake:** Copying the outer object and changing the todo inside it.

```javascript
// ❌ BAD: the state is new, the todo is the old one, changed in place
case TOGGLE_TODO: {
  const item = state.todoItems.find((t) => t.id === action.payload.id);
  item.completed = !item.completed;
  return { ...state };
}
```

```javascript
// ✅ GOOD: new state, new list, new todo, and only that todo
case TOGGLE_TODO:
  return {
    ...state,
    todoItems: state.todoItems.map((t) =>
      t.id === action.payload.id ? { ...t, completed: !t.completed } : t
    ),
  };
```

**Why it matters:** The value is correct, so a quick test passes. But `todoItems` is the same array as before, and a memoised selector or list keeps showing the old result. This is Immer style in a file where Immer is not running.

### 2. Making the id inside the reducer
**Mistake:** Counting or generating a value in the case that stores it. Our own Redux Toolkit template does this.

```javascript
// ❌ BAD: templates/chota-react-rtk/src/state/todo/todo.reducer.js
let nextTodoId = 0;
export const todoSlice = createSlice({
  // ...
    createTodo: (state, action) => {
      state.todoItems.push({
        text: action.payload,
        completed: false,
        id: nextTodoId++,
      });
    },
```

```javascript
// ✅ GOOD: prepare runs once, when the action is created
import { createSlice, nanoid } from "@reduxjs/toolkit";

export const todoSlice = createSlice({
  name: "todo",
  initialState: intialTodoState,
  reducers: {
    createTodo: {
      prepare: (text) => ({ payload: { id: nanoid(), text } }),
      reducer: (state, action) => {
        state.todoItems.push({ ...action.payload, completed: false });
      },
    },
  },
});
```

**Why it matters:** Run the same actions again and the todo gets a different id. A later `toggleTodo` that carries the first id then matches nothing. With `prepare`, the id is part of the recorded action.

### 3. A request that can only succeed
**Mistake:** Writing the two cases from the happy path.

```javascript
// ❌ BAD: a failed request leaves the skeleton on screen for good
case READ_TODO:
  return { ...state, isContentLoading: true };
case READ_TODO_SUCCESS:
  return { ...state, isContentLoading: false, todoItems: action.payload };
```

```javascript
// ✅ GOOD: every way out resets the flag, and a new attempt clears the old error
case READ_TODO:
  return { ...state, isContentLoading: true, error: "" };
case READ_TODO_SUCCESS:
  return { ...state, isContentLoading: false, todoItems: action.payload };
case READ_TODO_ERROR:
  return { ...state, isContentLoading: false, error: action.error };
```

**Why it matters:** The unhandled action falls through to `default`, which is legal, so nothing warns you. On a developer's machine the request rarely fails, so nobody sees the skeleton that never leaves.

## Quick Quiz

{% include quiz.html id="reducer-1"
   question="An agent writes <code>state.todoItems.push(action.payload)</code> in a reducer. When is that correct?"
   options="A|When the case returns state on the next line;;B|When the file uses createSlice;;C|When the list was empty before;;D|Never"
   correct="B"
   explanation="Inside <code>createSlice</code>, <code>state</code> is an Immer draft and the push becomes an immutable update. In a plain <code>switch</code> the same line changes the old array, and returning <code>state</code> hides the change from every subscriber." %}

{% include quiz.html id="reducer-2"
   question="A generated reducer passes all its tests, but a toggled todo does not redraw. What did the tests most likely miss?"
   options="A|That the input state was left unchanged;;B|That the action type was spelled correctly;;C|That the initial state has the right fields and default values;;D|That the store was created"
   correct="A"
   explanation="A case that changes the todo in place returns the right value, so a test on the result passes. Freeze the input state and the write throws." %}

{% include quiz.html id="reducer-3"
   question="Each new todo needs a <code>createdAt</code> timestamp. Where do you read the clock?"
   options="A|In the case that adds the todo, because that is where it is stored;;B|In the selector that lists the todos;;C|In the component that shows the date;;D|In the action creator, or in the operation that dispatches"
   correct="D"
   explanation="The time becomes part of the action, so running the action again gives the same state. Read inside the reducer, it would change on every replay." %}

{% include quiz.html id="reducer-4"
   question="You ask an agent to add loading of comments to the state layer. Which file makes a forgotten failure case least likely?"
   options="A|The component that will show the comments;;B|The API client with its base URL and error handling;;C|The action types file, with request, success and error listed"
   correct="C"
   explanation="Each type needs a case, so the list is the specification. The API client shows how a request fails, not which state must follow, and it invites the reducer to reshape the response." %}

{% include quiz.html id="reducer-5"
   question="What should a reducer return for an action type it does not handle?"
   options="A|A fresh copy of the state, so that nobody can mutate it;;B|The same state reference;;C|undefined;;D|The initial state"
   correct="B"
   explanation="Every slice receives every action, so this is the usual case. The same reference says that nothing changed. A copy would make subscribers work for nothing, and <code>undefined</code> makes <code>combineReducers</code> throw." %}

## References

- [Redux Fundamentals, Part 3: State, Actions, and Reducers](https://redux.js.org/tutorials/fundamentals/part-3-state-actions-reducers#rules-of-reducers), Redux documentation, updated September 2026: the rules of reducers
- [Redux Style Guide: Reducers Must Not Have Side Effects](https://redux.js.org/style-guide/#reducers-must-not-have-side-effects) and [Reducers Should Own the State Shape](https://redux.js.org/style-guide/#reducers-should-own-the-state-shape), updated September 2026
- [Writing Reducers with Immer](https://redux-toolkit.js.org/usage/immer-reducers), Redux Toolkit: what you may and may not do with a draft
- [createSlice: customising action creators](https://redux-toolkit.js.org/api/createSlice#customizing-generated-action-creators), Redux Toolkit: the `prepare` callback
- [Runtime checks](https://ngrx.io/guide/store/configuration/runtime-checks), NgRx: the immutability check that is on by default
- [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer), React documentation: when `useReducer` is enough
- [Actions](actions.html): the messages a reducer answers
- [Operations](operations.html): where the side effects go
