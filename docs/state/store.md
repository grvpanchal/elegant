---
title: Store
layout: doc
slug: store
reviewed: 2026-12-24
---

# Store

> - One state tree, one way to read it, one way to change it
> - The setup is written once: a feature adds a slice, never a second store
> - The tree's keys and field names are the schema an agent codes against

## Key Insight

A store is the single place that holds an application's shared state, with one way to read it and one way to change it. Its setup is a few lines, written once. What grows afterwards is the state tree, with one key per domain. Each of those is called a slice.

Every selector, reducer and container is written against that tree, so treat it as the schema of your application. With the tree in view, an agent adds a feature by adding a slice. Without it, the agent writes a second store that works on its own and that no other screen can read.

## Detailed Description

A store holds what several parts of the interface need at once. In the Elegant templates that is the todo list, the visibility filter and the configuration with the theme. Which state belongs there, and which stays in a component, is the subject of [State](state.html). This page is about the shape of the tree and how it is wired.

### More than a global object

Four properties separate a store from a variable that everyone imports:

- **Central.** There is one tree, so there is one place to look.
- **Predictable.** State changes only through dispatched actions or store actions. DevTools can list each change and the state it left behind.
- **Reachable.** Any container can read it at any depth, without passing values through the parents in between.
- **Observable.** Subscribers hear about changes, and a hook such as `useSelector` re-renders its component only when the selected part is different.

### Where it sits

- `src/state/index.js` creates the store. It is finished on the first day.
- `src/state/rootReducer.js` names the domains.
- `src/state/<domain>/` holds one domain each: initial state, actions, reducer and [selectors](selectors.html).

Angular creates the store in `app.config.ts`, and Vue in `main.ts`. The domain folders are the same.

In the four React templates built on Redux, one file imports the store: `App.jsx`, which hands it to `<Provider>`. The web component templates and the Zustand ones built with Vite have no store provider, so their [containers](../server/container.html) import the store directly. In none of them does a component under `src/ui` import anything from `src/state`, not even a type.

### The shape is the contract

All eleven templates have the same three keys at the top: `todo`, `filters` and `config`. Because the tree did not move, the library could. `todo.initial.js` and `filters.selectors.js` hold the same code in all ten templates with JavaScript state, whether they run on Redux, Redux Toolkit, Zustand or Pinia.

So the shape deserves the time that people spend on choosing a library:

- **Name a key after its data.** The Redux style guide recommends `{auth, posts, users, ui}` over `{loginScreen, usersList, postsList}`. Screens change, and several of them need the same data.
- **Repeat the field names.** `todo` has `isLoading` and `error`. A second slice with `loading` and `errorMessage` makes every reader look it up.
- **Choose list or table.** `todoItems` is an array, which is enough for a list shown in one place. When two slices refer to the same entity, store it once as `{ ids, entities }` and keep only its id elsewhere. [`createEntityAdapter`](https://redux.js.org/toolkit/api/createEntityAdapter) produces that shape.
- **Keep it plain.** Objects, arrays, strings, numbers, booleans and null. A function, a `Date` or a class instance breaks saving, restoring and time travel.

### One definition, one or more instances

"One store per app" is advice about the browser, where one person uses the page. All the templates but one run in the browser only, so the store in `src/state/index.js` can be a plain module variable.

A server renders for many people from the same process, and a test wants a clean start. Both need a function that builds a new store from the same root reducer. The `chota-react-*` templates do this for tests in `TestProvider.jsx`, and `shadcn-next-zustand` does it for every visit in `StoreProvider.jsx`. The definition stays single. Only the instances multiply.

### Choosing the library

- **Redux Toolkit** is the choice for new Redux code. Its `configureStore` also adds development checks: a mutated state throws, and a value that cannot be serialised is logged with its path.
- **`createStore`** has been marked deprecated since Redux 4.2. It still works and will not be removed. Four of the templates use it, and moving one to `configureStore` is a change of its own.
- **Zustand** keeps the single tree and drops the provider, action objects and reducers. It suits an app where nothing has to see every action, as [middleware](middleware.html) does.
- **Pinia** has a `defineStore` per domain, but all of them hang from one `createPinia()`. Read a `defineStore` as a slice.
- **NgRx** is the Redux pattern registered through Angular's dependency injection.
- **React context** is not a store. Every component that reads a context re-renders when its value changes, so it fits a theme better than a list that changes often.

### What an agent gets wrong here

Ask for "a cart with Redux" and the answer often opens the way the library's guide opens, with a `configureStore` call. The guide has no store yet. Your repository does, and unless the task names it, the agent may not look for it.

The other two failures are quieter. A slice gets the name of the screen in the task, and a new async slice gets field names that differ from its neighbours. Each file is correct by itself. Only the tree shows the mistake, and the tree was not in the prompt.

## Code Examples

### Basic Example: Creating the store across state libraries

The setup from five templates, shortened only for Angular and Vue. The two web component templates use the same saga setup as React.

{::nomarkdown}<div class="code-tabs">{:/}

Redux Toolkit
```js
// templates/chota-react-rtk/src/state/index.js
import { configureStore } from '@reduxjs/toolkit';

import rootReducer  from "./rootReducer";

const store = configureStore({
  reducer: rootReducer,
  // window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__()
});

export default store;
```

Classic Redux
```js
// templates/chota-react-redux/src/state/index.js
import { createStore } from "redux";

import reducer from "./rootReducer";

const store = createStore(
  reducer,
  window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__()
);

export default store;
```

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

NgRx
```ts
// templates/chota-angular-ngrx/src/app/app.config.ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
// ...
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
// ...
import { reducers } from './state';
import { TodoEffects } from './state/todo/todo.effects';
import { environment } from '../environments/environment';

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

Pinia
```ts
// templates/chota-vue-pinia/src/main.ts
import { createApp, reactive } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
// ...
const app = createApp(App)
// ...
app.use(createPinia()).mount('#app')
```

```js
// templates/chota-vue-pinia/src/state/todo/index.js
// ...
export const useTodoStore = defineStore('todo', {
  state: () => ({ ...intialTodoState }),
  // getters ...
  actions: {
    getTodos,
    addTodos,
    editTodo,
    updateTodos,
    updateToggleTodos,
    deleteTodos,
  },
})
```

{::nomarkdown}</div>{:/}

Look for what is missing: no tab mentions a todo's text or the current filter. The setup knows a root reducer and the tools around it, which is why a new feature has no reason to open this file. Pinia has no root reducer, so the list of domains is the set of folders in `src/state`. The commented line in the Redux Toolkit version is not needed, because `configureStore` connects the DevTools itself.

### Practical Example: The tree in two files

The first file is the list of domains. The second is the shape of one of them.

```js
// templates/chota-react-saga/src/state/rootReducer.js
// ...
import { combineReducers } from "redux";
import todo from "./todo/todo.reducer";
import filters from "./filters/filters.reducer";
import config from "./config/config.reducer";

export default combineReducers({
  todo,
  filters,
  config,
});
```

```js
// templates/chota-react-saga/src/state/todo/todo.initial.js
// ...
const intialTodoState = {
  isLoading: false,
  isActionLoading: false,
  isContentLoading: false,
  error: '',
  todoItems: [],
  currentTodoItem: {
    text: '',
    id: ''
  }
};

export default intialTodoState;
```

The keys you pass to `combineReducers` become the keys of the tree. Every field a screen reads is present from the start, with an empty value of the right type, so a selector does not have to guard against a missing one. In Angular the same information is an interface, `AppState` in `src/app/state/index.ts`, and the compiler checks it.

### Advanced Example: One definition, many instances

The Zustand template exports the function that builds the store, and then calls it once for the app.

```js
// templates/chota-react-zustand/src/state/index.js
// ...
export const createAppStore = (preloadedState = {}) =>
  create(
    devtools(
      (set, get, api) => {
        const base = createRootSlice(set, get, api);
        return {
          ...base,
          todo: { ...base.todo, ...(preloadedState.todo || {}) },
          filters: preloadedState.filters || base.filters,
          config: { ...base.config, ...(preloadedState.config || {}) },
        };
      },
      { name: "elegant-zustand" }
    )
  );

// The app-wide singleton store. Components read it via the `useStore` hook.
const useStore = createAppStore();
```

A test calls `createAppStore({ config: { theme: "dark" } })` and gets a store nobody else has touched.

## Context Engineering

The store is large in use and small to describe. In `chota-react-saga` the root reducer and the three `*.initial.js` files are 54 of the 554 lines in `src/state`, tests aside. Those 54 lines are the context.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/rootReducer.js` | Every domain that exists, in 10 lines |
| `src/state/todo/todo.initial.js` | The field names an async slice uses, so the next one matches |
| `src/state/config/` | The smallest finished slice: a folder to copy |
| `src/state/index.js` | Shows that a store exists. To read, not to edit |
| [`state-store`](/skills/state-store/SKILL.md) skill | Shape and naming rules, loaded when a file under `state/` is open |

**Leave out** the library's getting-started guide, the other domains' reducers and the screen that will use the data. The guide starts by creating a store, and the screen invites a slice named after it. If the repository still holds an abandoned store, delete it first. A search for `createStore` finds both, and nothing marks the dead one.

### A rule worth writing down

```markdown
## Store (src/state)
- One store. Only src/state/index.js creates it. TestProvider builds its own from the same rootReducer.
- A feature adds src/state/<domain>/ and one key in rootReducer.js. It does not edit index.js.
- Name a key after its data (todo, filters, config), never after a screen or component.
- Async slices use isLoading, isActionLoading, isContentLoading and error. No synonyms.
- State survives JSON.stringify: no functions, Dates, Maps or class instances.
- Do not store a value that a selector can compute.
- Files in src/ui import nothing from src/state, not even a type.
```

### How to check the result

- **Count the stores.** This should print one line:

  ```bash
  grep -rnE "\b(createStore|configureStore|createPinia|provideStore|create)\(" src \
    --exclude='*.test.*' --exclude='*.spec.*' --exclude='*.stories.*' --exclude='TestProvider*'
  ```

  It does in all eleven templates. The Lit one used to print two: a store from an earlier version, with a different tree, that one view still subscribed to while the containers used the real one. Nothing on the screen looked wrong.
- **Compare the keys exactly.** `npx vitest run src/state/rootReducer.test.js` in `stencil-wc-saga` reports 5 passed, but the tests only ask about the three keys, so a fourth would pass unseen. Make the list strict, and every new slice becomes a line you approve:

  ```js
  const state = rootReducer(undefined, { type: "@@INIT" });
  expect(Object.keys(state)).toEqual(["todo", "filters", "config"]);
  ```
- **Read two diffs first.** For a feature in a Redux template, `git diff src/state/index.js` is empty and `rootReducer.js` gains two lines: an import and a key.
- **Round-trip it.** `expect(JSON.parse(JSON.stringify(state))).toEqual(state)` passes. If it does not, something in the tree is not plain data.

## Common Mistakes

### 1. A second store for a new feature
**Mistake:** The feature arrives with its own setup because the task never mentioned the existing store.

```js
// ❌ BAD: cartStore.js, a second tree with one key
import { configureStore } from "@reduxjs/toolkit";
import cart from "./cart.reducer";

export const cartStore = configureStore({ reducer: { cart } });
```

```js
// ✅ GOOD: rootReducer.js gains an import and a key
import cart from "./cart/cart.reducer";

export default combineReducers({
  todo,
  filters,
  config,
  cart,
});
```

**Why it matters:** The cart passes its demo. Then checkout needs the language from `config`, and that value lives in a tree the cart cannot read. The next step is code that copies state between the two stores, and now neither is the source of truth.

### 2. One slice per screen
**Mistake:** The tree mirrors the navigation, because the task was described screen by screen.

```js
// ❌ BAD: the same todos twice, and two names for "loading"
const state = {
  homePage: { todos: [], isLoading: false, userName: "" },
  archivePage: { todos: [], loading: false, userName: "" },
};
```

```js
// ✅ GOOD: grouped by data, each fact stored once
const state = {
  todo: { todoItems: [], isLoading: false, error: "" },
  user: { name: "" },
};
```

**Why it matters:** An edit on the home page leaves the archive out of date, because it holds its own copy. With one `todo` slice, the archive is a [selector](selectors.html) over the same list and no code has to keep them in step. A flat tree of `userName`, `cartTotal` and `productsLoading` fails in another way: no reducer can own a domain that has no key.

### 3. A module-level store on a server
**Mistake:** Copying the browser setup into Next.js, where the module outlives the request.

```js
// ❌ BAD: every request in this process shares one store
export const store = configureStore({ reducer: rootReducer });
```

```jsx
// ✅ GOOD: lib/store.js exports a function
export const makeStore = () => configureStore({ reducer: rootReducer });

// app/StoreProvider.jsx, a "use client" file, calls it once per mount
export default function StoreProvider({ children }) {
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}
```

**Why it matters:** What one request writes, the next one can read, and the next one may belong to somebody else. You will not see it on your own machine, where there is one user. The pattern comes from the [Redux guide for Next.js](https://redux.js.org/usage/nextjs). See [SSR](../server/ssr.html) for the rest of that boundary.

### 4. Initial state that is not fresh
**Mistake:** Returning one shared object from a store that mutates its state, as Pinia does.

```js
// ❌ BAD: updateConfig writes into the shared constant
const initialConfig = { config: { theme: "light" } };

export const useConfigStore = defineStore("config", {
  state: () => initialConfig,
  actions: {
    updateConfig(payload) { this.config.theme = payload.theme; },
  },
});
```

```js
// ✅ GOOD: a new object, with new nested objects, on every call
const createConfig = () => ({ config: { theme: "light" } });

export const useConfigStore = defineStore("config", {
  state: createConfig,
  actions: {
    updateConfig(payload) { this.config.theme = payload.theme; },
  },
});
```

**Why it matters:** In Pinia 3, after one change to dark, `$reset()` returns dark, and so does a new `createPinia()` in the next test. A spread is not enough either: `{ ...intialTodoState }` in the Pinia example above still shares its `todoItems` array. Redux avoids this because a [reducer](reducer.html) never writes to the state it was given.

## Quick Quiz

{% include quiz.html id="store-1"
   question="An agent adds a cart to a Redux template that already has a store. Which diff do you expect in <code>src/state</code>?"
   options="A|A new <code>cartStore.js</code> and a second <code>&lt;Provider&gt;</code> around the cart page;;B|A <code>cart/</code> folder, plus an import and a key in <code>rootReducer.js</code>;;C|Cart fields added to <code>todo.initial.js</code>, since that slice already handles requests;;D|A new <code>index.js</code> that calls <code>configureStore</code> with all the reducers"
   correct="B"
   explanation="A feature is a slice. The setup file does not change, and the root reducer shows the new domain in two lines. A second store cannot read the first one's state." %}

{% include quiz.html id="store-2"
   question="Which set of top-level keys suits a blog application best?"
   options="A|<code>homePage</code>, <code>postPage</code>, <code>profilePage</code>;;B|<code>data</code>, <code>loading</code>, <code>errors</code>;;C|<code>posts</code>, <code>users</code>, <code>auth</code>;;D|<code>postsReducer</code>, <code>usersReducer</code>, <code>authReducer</code>"
   correct="C"
   explanation="Keys name the data. Screens share data and change more often than it does. Grouping by loading and errors splits one domain over three places, and the word reducer describes the code, not the state." %}

{% include quiz.html id="store-3"
   question="You move a client-only Redux app to Next.js with server rendering. What has to change in the store setup?"
   options="A|It exports a function that builds a store, called for each request;;B|Nothing, because each visitor's browser creates its own store anyway;;C|It must be split into one store for the server components and one for the client components"
   correct="A"
   explanation="Evaluated once is the problem: every request would share that instance and could read another user's state. The root reducer stays the same. Server components should not read or write the store at all." %}

{% include quiz.html id="store-4"
   question="An agent will write a new <code>orders</code> slice that loads from an API. Which file does most to make it consistent with the rest?"
   options="A|The Redux Toolkit getting-started page, because it shows the current syntax;;B|<code>TodoList.component.jsx</code>, because it shows how the list is drawn;;C|<code>src/state/index.js</code>, because everything passes through it;;D|<code>todo.initial.js</code>, because it shows the fields of an async slice"
   correct="D"
   explanation="Consistency here means the same names for loading and error. Those are in the initial state of an existing slice. The setup file has no domain fields, and a getting-started page brings its own names." %}

{% include quiz.html id="store-5"
   question="A pull request titled &quot;Add due dates&quot; also replaces <code>createStore</code> with <code>configureStore</code>. All tests pass. What do you do?"
   options="A|Merge it, because <code>createStore</code> is deprecated and the tests pass;;B|Ask for the migration as a separate change;;C|Reject the migration, because the two functions create different kinds of store"
   correct="B"
   explanation="The migration is a good idea and a different review. It adds thunk and development checks to the whole store. createStore is deprecated, but the Redux team says it will not be removed, so there is no hurry." %}

## References

- [Redux Style Guide](https://redux.js.org/style-guide/), Redux documentation, updated September 2026: one store per app, and slices named after data
- [Redux Toolkit Setup with Next.js](https://redux.js.org/usage/nextjs), Redux documentation, updated November 2026: a store per request
- [`configureStore`](https://redux.js.org/toolkit/api/configureStore), Redux Toolkit API: what the setup does for you
- [State](https://pinia.vuejs.org/core-concepts/state.html), Pinia documentation: why state is a function
- [Setup with Next.js](https://zustand.docs.pmnd.rs/learn/guides/nextjs), Zustand documentation, updated December 2026: when a global store is safe
- [Store](https://ngrx.io/guide/store), NgRx documentation
- [Reducer](reducer.html): the function that computes each slice
- [Selectors](selectors.html): how the rest of the application reads the tree
