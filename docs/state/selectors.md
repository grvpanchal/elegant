---
title: Selectors
layout: doc
slug: selectors
reviewed: 2026-12-24
---

# Selectors

> - The read API of the store: components know its names, never its shape
> - Compute on read whatever can be computed, and store only the facts
> - Memoise a selector when it returns a new reference, not by habit

## Key Insight

A selector is a function that takes the state and returns what a component needs, so the component never has to know how that state is shaped. Together, your selectors are the read API of the [store](store.html). Move a field, and you edit one file instead of every container that shows it.

What comes back matters as much as the name. React Redux, Zustand and NgRx compare results by reference, so a selector that builds a new array on every call reports a change on every call. The list on screen is correct, and it renders again each time some unrelated part of the state moves. You will not see that by reading the output, so it needs a rule and a test.

## Detailed Description

A [reducer](reducer.html) writes a slice and its selectors read it. Those two know where a value is kept. Everyone else asks by name: `getSelectedFilter`, `getVisibleTodos`.

### Where the boundary sits

A selector lives beside the reducer whose shape it knows, in `src/state/<feature>/<feature>.selectors.js`.

- **It may use** constants from the state folder, `createSelector`, and the selectors of other features. The NgRx `getVisibleTodos` takes `getSelectedFilter` as an input.
- **It may not use** the store instance, `dispatch`, a hook, a request or the clock. The same state must give the same answer, and that answer is data, never a handler.
- **Its callers are [containers](../server/container.html)** and providers. Organisms and everything below them get the result as props.
- **Its name** starts with `get` in these templates, while the [Redux style guide](https://redux.js.org/style-guide/#name-selector-functions-as-selectthing) recommends `select`. Keep the prefix your repository has, because it is what people and agents search for.

### Derive it, do not store it

If a value can be computed from the state, it is not state. An open-todo count kept in the slice has to be updated by every reducer case that touches the list, and the one case that forgets shows a wrong number. So "add a count to the header" asks for a selector, not for a field. Joins work the same way: keep posts and authors by id, and let a selector [put them together](/blog/normalize-your-api-responses.html). [State](state.html) covers how to tell the facts from the rest.

### What a selector takes

The templates show two signatures, and you should pick one on purpose.

- **A slice and an argument.** `getVisibleTodos(todo, filter)` knows nothing about the store around it, which is why the same file ships unchanged in five templates. The price is that each container must know `state.todo` and look the filter up first.
- **The root state.** The NgRx version is `getVisibleTodos(state)`. The container names it and is done.

Inside one application, take the root state. Redux Toolkit gives you both: selectors listed in `createSlice({ selectors })` are written against the slice and exported against the root.

### When to memoise

A memoised selector returns the same reference until its inputs change. `createSelector` does this in Reselect, Redux Toolkit and NgRx, and a Pinia getter does it by being a Vue `computed`. The Redux documentation [advises against memoising everything](https://redux.js.org/usage/deriving-data-selectors#balance-selector-usage). What the selector returns decides:

| The selector returns | Memoise? |
| --- | --- |
| Something already in the state: `state.config.theme`, `items.find(…)` | No, the reference is stable |
| A number, string or boolean it computes | Only if computing it is slow |
| A new array or object: `filter`, `map`, a spread | Yes, if a component subscribes to it |

### What goes wrong in generated code

Ask for "a list of open todos" with only the container in view, and the shortest correct answer is `useSelector((state) => state.todo.todoItems.filter(…))`. That line copies the shape into a component and returns a new array after every action.

The other failure is a selector nobody finds. In `chota-react-redux`, `getTheme` exists and has a test, but no component imports it. `AtomicProvider` reads `state.config.theme` by hand. Both work today, so nothing complains until the field moves.

## Code Examples

### Basic Example: getVisibleTodos in four stores

The same question, "which todos match the active filter?", and how each container subscribes to the answer.

{::nomarkdown}<div class="code-tabs">{:/}

Redux
```js
// templates/chota-react-redux/src/state/todo/todo.selectors.js
import { SHOW_ACTIVE, SHOW_ALL, SHOW_COMPLETED } from "../filters/filters.type";

export const getVisibleTodos = (todo, filter) => {
  let visibleTodos = [];
  switch (filter) {
    case SHOW_ALL:
      visibleTodos = todo.todoItems;
      break;
    case SHOW_COMPLETED:
      visibleTodos = todo.todoItems.filter((t) => t.completed);
      break;
    case SHOW_ACTIVE:
      visibleTodos = todo.todoItems.filter((t) => !t.completed);
      break;
    default:
      throw new Error("Unknown filter: " + filter);
  }

  return {
    ...todo,
    todoItems: visibleTodos,
  }
};
```

```jsx
// templates/chota-react-redux/src/containers/TodoListContainer.jsx
// ...
  const selectedFilter = useSelector(getSelectedFilter);
  const todoData = useSelector((state) =>
    getVisibleTodos(state.todo, selectedFilter.id)
  );
```

Zustand
```jsx
// templates/chota-react-zustand/src/containers/TodoListContainer.jsx
// ...
// getVisibleTodos is the same file as in the Redux tab.
  const selectedFilter = useStore(getSelectedFilter);
  const todoState = useStore((state) => state.todo);
  const todoData = getVisibleTodos(todoState, selectedFilter.id);
```

NgRx
```ts
// templates/chota-angular-ngrx/src/app/state/todo/todo.selectors.ts
import { createSelector } from '@ngrx/store';
import { AppState } from '../index';
import { getSelectedFilter } from '../filters/filters.selectors';

export const getTodoState = (state: AppState) => state.todo;

export const getVisibleTodos = createSelector(
  getTodoState,
  getSelectedFilter,
  (todoState, selectedFilter) => {
    const { todoItems } = todoState;
    switch (selectedFilter?.id) {
      case 'SHOW_COMPLETED':
        return { ...todoState, todoItems: todoItems.filter((t) => t.completed) };
      case 'SHOW_ACTIVE':
        return { ...todoState, todoItems: todoItems.filter((t) => !t.completed) };
      default:
        return todoState;
    }
  }
);
```

```ts
// templates/chota-angular-ngrx/src/containers/TodoListContainer.ts
// ...
  todoData$ = this.store.select(getVisibleTodos);
```

Pinia
```js
// templates/chota-vue-pinia/src/state/todo/index.js
// ...
export const useTodoStore = defineStore('todo', {
  state: () => ({ ...intialTodoState }),
  getters: {
    /* istanbul ignore next */
    visibleTodos: (state) => {
      const filtersData = useFiltersStore();
      const selectedFilter = getSelectedFilter(filtersData);
      return getVisibleTodos(state, selectedFilter.id);
    }
  },
  // ...
```

{::nomarkdown}</div>{:/}

The filtering is the same everywhere. What differs is the reference each subscriber compares:

- **Redux** subscribes to the result, which is a new object on every call. With the template's own reducers, ten theme changes render a component holding these two hooks ten more times, although it never uses the theme.
- **Zustand** subscribes to `state.todo`, which a theme change leaves alone, and derives afterwards. It has to. Call `getVisibleTodos` inside `useStore` and React stops with "Maximum update depth exceeded".
- **NgRx** keeps the last inputs and the last result, so an unrelated action emits nothing.
- **Pinia** caches the getter too. But `state` there is the whole store, so the spread also copies its actions and the getter's own previous result. Return only the fields the list needs.

### Practical Example: a version that is safe to subscribe to

The Redux selector again, taking the root state and keeping its result.

```js
import { createSelector } from "reselect"; // or "@reduxjs/toolkit"
import { SHOW_ACTIVE, SHOW_ALL, SHOW_COMPLETED } from "../filters/filters.type";
import { getSelectedFilter } from "../filters/filters.selectors";

const getTodo = (state) => state.todo;

export const getVisibleTodos = createSelector(
  [getTodo, getSelectedFilter],
  (todo, filter) => {
    switch (filter.id) {
      case SHOW_ALL:
        return todo;
      case SHOW_COMPLETED:
        return { ...todo, todoItems: todo.todoItems.filter((t) => t.completed) };
      case SHOW_ACTIVE:
        return { ...todo, todoItems: todo.todoItems.filter((t) => !t.completed) };
      default:
        throw new Error("Unknown filter: " + filter.id);
    }
  }
);
```

The container becomes `useSelector(getVisibleTodos)`, and the same ten theme changes cause no extra render. The input selectors only look things up. All the work sits in the last function, which runs when `todo` or the filter is a new reference. That is also why a reducer that mutates the list leaves this selector returning stale data.

### Advanced Example: a selector with an argument

```js
import { createSelector } from "reselect";

const getItems = (state) => state.todo.todoItems;

// Returns an object that is already in the state. Nothing to memoise.
export const getTodoById = (state, id) =>
  getItems(state).find((todo) => todo.id === id);

// Builds a new array, so it is memoised, once per search text.
export const getTodosMatching = createSelector(
  [getItems, (_state, text) => text],
  (items, text) => items.filter((todo) => todo.text.includes(text))
);
```

Many older examples wrap the second one in a `makeGetTodosMatching` factory and create a copy per component with `useMemo`. That was needed while Reselect remembered only its last arguments. Since version 5 it keeps a result per distinct set of arguments, so one shared selector serves every caller. NgRx still remembers only the last call, so there a factory is right.

The cost has moved to memory: free text leaves one cached result per string typed. Reselect 5.3 added a [`maxSize` option](https://reselect.js.org/api/weakMapMemoize#bounding-cache-size-with-maxsize) for that case. With `createSelector`, set it in both `memoizeOptions` and `argsMemoizeOptions`, or the argument cache still grows.

## Context Engineering

A selector file has two readers, and each needs a different half. To write a container, an agent needs the selectors' names and signatures. To write a selector, it needs the shape of the state as well.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/todo/todo.selectors.js` | The reads that already exist, and the place for a new one |
| `src/state/todo/todo.initial.js` | The real field names. The list is `todoItems`, not `todos` or `items` |
| `src/state/filters/filters.selectors.js` | The other slice's read API, ready to be an input |
| `package.json` | Whether `createSelector` is there: `chota-react-redux` does not install Reselect |

**Leave out** `todo.initial.js` when the task is a container. With the initial state in view, a path such as `state.todo.todoItems` is the shortest answer. With only `getVisibleTodos` in view, calling it is. Leave out the [operations](operations.html) in both cases, because how a value got into the state does not change how it is read.

### A rule worth writing down

```markdown
## Selectors (src/state/*/*.selectors.*)
- Search the *.selectors.* files before writing one. Extend, do not duplicate.
- Containers read the store through a named selector, never `state.x`.
- Take the root state first, then at most one argument.
- Pure: no hook, dispatch, request, Date.now() or in-place sort.
- If a selector can compute it, do not add it to the state.
- Returns a new array or object: createSelector. A plain lookup: no memoising.
- Input selectors only look up. Filter and map in the last function.
- Test the reference: change another slice, expect the same result with toBe.
```

### How to check the result

- **Leaked shape.** In `chota-react-redux` this prints five lines today, four in containers and one in the theme provider. A change must not add a sixth:

  ```bash
  grep -rnE "\bstate\.[a-z]" src/containers src/ui src/utils src/pages \
    --include='*.js' --include='*.jsx' --exclude='*.test.*'
  ```

- **Stable reference.** Comparing two calls with the same state proves little, because `createSelector` answers from its cache before it looks at your inputs. Change another slice: `expect(getX({ ...state, config: {} })).toBe(getX(state))`.
- **Values are not enough.** `npx web-test-runner --files='src/state/todo/todo.selectors.test.js'` in `chota-wc-saga` reports 5 passed, for a selector that returns a new object every time.
- **Console.** In development React Redux warns that a selector "returned a different result when called with the same parameters". Load the screen once and treat that line as a failure.

## Common Mistakes

### 1. A fallback that is new every time
**Mistake:** Guarding against missing data with a literal.

```jsx
// ❌ BAD: each call without data returns a different empty array
const todos = useSelector((state) => state.todo.todoItems ?? []);
```

```jsx
// ✅ GOOD: one empty array, shared by every call
const NO_TODOS = [];
export const getTodos = (state) => state.todo.todoItems ?? NO_TODOS;

const todos = useSelector(getTodos);
```

**Why it matters:** `?? []` looks like care, so it passes review. It only bites while the data is missing, which is during loading and never in a test with a full list. Redux renders more than it should. Zustand 5 loops until React stops it.

### 2. Filtering in the input selector
**Mistake:** Wrapping the code in `createSelector` and putting the work in the wrong half.

```js
// ❌ BAD: a new input array after every action, so the cache never helps
export const getOpenTodos = createSelector(
  [(state) => state.todo.todoItems.filter((t) => !t.completed)],
  (open) => ({ items: open, count: open.length })
);
```

```js
// ✅ GOOD: look up first, compute last
export const getOpenTodos = createSelector(
  [(state) => state.todo.todoItems],
  (items) => {
    const open = items.filter((t) => !t.completed);
    return { items: open, count: open.length };
  }
);
```

**Why it matters:** The diff says `createSelector`, so it reads as memoised. After ten unrelated actions the first version has recomputed eleven times and the second once. `getOpenTodos.recomputations()` tells you which one you have.

### 3. Storing what a selector can compute
**Mistake:** Adding a field because the reducer was the file in view.

```js
// ❌ BAD: every case that touches the list must remember the count
case DELETE_TODO:
  return {
    ...state,
    todoItems: state.todoItems.filter((t) => t.id !== action.payload.id),
  }; // openCount is now wrong
```

```js
// ✅ GOOD: there is nothing to keep in step
export const getOpenCount = (state) =>
  state.todo.todoItems.filter((t) => !t.completed).length;
```

**Why it matters:** The stored count is right in the case the agent wrote and wrong in the ones it did not open. The selector returns a number, and equal numbers are equal, so it needs no memoising.

### 4. Sorting the state in place
**Mistake:** Calling `sort()` on an array that belongs to the store.

```js
// ❌ BAD: reorders the array inside the store
export const getTodosByText = createSelector([getItems], (items) =>
  items.sort((a, b) => a.text.localeCompare(b.text))
);
```

```js
// ✅ GOOD: sorts a copy
export const getTodosByText = createSelector([getItems], (items) =>
  items.toSorted((a, b) => a.text.localeCompare(b.text))
);
```

**Why it matters:** A read has become a write that no action records. Redux Toolkit freezes its state, so there it throws. In plain Redux it works silently, and every other list changes order. `filter` and `map` copy, so `sort`, `reverse` and `splice` are the ones to look for.

## Quick Quiz

{% include quiz.html id="selectors-1"
   question="You rename the <code>todo</code> slice to <code>todos</code>. In a codebase with a proper read API, which files change?"
   options="A|The root reducer and the todo selectors;;B|Every container that shows a todo, because each one subscribes to the slice;;C|The organisms, because their props come from the slice"
   correct="A"
   explanation="Only the reducer and the selectors know where the slice is kept. If containers show up in the diff, they were reading the state directly." %}

{% include quiz.html id="selectors-2"
   question="An agent wraps a selector that returns the number of open todos in <code>createSelector</code>, &quot;to avoid re-renders&quot;. The list has 50 items. What do you say?"
   options="A|Right, every derived value has to be memoised;;B|Right, but it also needs a factory for each component;;C|Not needed, equal numbers compare as equal and counting 50 items is cheap;;D|Not needed, the count should be stored in the slice instead"
   correct="C"
   explanation="Memoising protects a reference or saves slow work, and a small count involves neither. Storing the count would give every reducer case one more thing to forget." %}

{% include quiz.html id="selectors-3"
   question="You ask an agent for a container that lists the completed todos. Which file is most likely to stop it from writing the filter again?"
   options="A|<code>todo.initial.js</code>, because it shows the whole shape of the state;;B|<code>todo.selectors.js</code>;;C|<code>todo.reducer.js</code>;;D|<code>TodoList.component.jsx</code>"
   correct="B"
   explanation="The selector file shows that the read already exists and what it is called. The initial state does the opposite: it invites a path such as state.todo.todoItems into the container." %}

{% include quiz.html id="selectors-4"
   question="A generated selector filters inside an input selector. Which test catches it?"
   options="A|The result contains the right items;;B|Two calls with the same state object return the same reference;;C|The selector throws on an unknown filter;;D|A call after another slice has changed returns the same reference"
   correct="D"
   explanation="With the same state object, createSelector answers from its cache and never runs the inputs, so that test passes. A new root state makes the inputs run, and the unstable one shows itself." %}

{% include quiz.html id="selectors-5"
   question="On Reselect 5, a diff adds <code>makeGetTodosMatching</code> and a <code>useMemo</code> in each of 50 rows, &quot;so the rows do not evict each other&quot;. What is the best review?"
   options="A|Approve, a memoised selector remembers only its last call;;B|Ask for one shared selector, since Reselect 5 keeps a result for each argument;;C|Ask for the filtered lists to be stored in the slice"
   correct="B"
   explanation="The factory solved a limit of Reselect 4. It is still right in NgRx, which remembers only the last arguments." %}

## References

- [Deriving Data with Selectors](https://redux.js.org/usage/deriving-data-selectors), Redux documentation, updated September 2026: when to memoise, and what changed in Reselect 5
- [Hooks: development mode checks](https://react-redux.js.org/api/hooks#development-mode-checks), React Redux: the warning for unstable results
- [weakMapMemoize](https://reselect.js.org/api/weakMapMemoize), Reselect: how the default cache works and how to bound it
- [createSlice: selectors](https://redux-toolkit.js.org/api/createSlice#selectors), Redux Toolkit
- [Selectors](https://ngrx.io/guide/store/selectors), NgRx: `createSelector`, factories and `release()`
- [Migrating to v5: stable selector outputs](https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5#requiring-stable-selector-outputs), Zustand: the infinite loop and `useShallow`
- [Reducer](reducer.html): the write side of the same file pair
- [Container](../server/container.html): the caller of almost every selector
