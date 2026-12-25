---
name: state-store
description: Redux store architecture — configureStore setup, slice organisation by domain, normalised state shape, Provider wiring, typed hooks (useAppDispatch/useAppSelector), and DevTools. Use when scaffolding a new Redux store, splitting state into slices, or auditing state shape for normalisation and serialisability.
when_to_use: Scaffolding a new configureStore; organising slices by domain; enforcing a single-store rule; shaping state as `{ byId, allIds }`; wiring `<Provider>` and typed hooks at the app root.
paths:
  - "**/state/**/*.{js,ts}"
  - "**/store/**/*.{js,ts}"
  - "**/redux/**/*.{js,ts}"
  - "**/*Store*.{js,ts}"
  - "**/*slice*.{js,ts}"
---

# Store

## What is a Store?

A store is your application's single source of truth—a centralized JavaScript object where all shared state lives. Any container can read it without prop drilling, and updates follow predictable rules (dispatch action → reducer → new state).

## Key Principles

1. **Single Source of Truth**: One store per app in the browser, one per request on a server. Every piece of shared data has one authoritative location.

2. **State is Read-Only**: Only way to change state is dispatching actions. No direct mutations. This enables time-travel debugging and predictability.

3. **Pure Reducer Updates**: Reducers are pure functions (state + action → newState). Same inputs always produce same outputs.

## Best Practices

✅ **DO**:
- Organize state by domain (users, products, ui), never by screen
- Reuse the field names of existing slices (`isLoading`, `error`)
- Return a fresh initial object from a function in stores that mutate state (Pinia)
- Keep state normalized (avoid nested duplicates)
- Use Redux Toolkit for less boilerplate
- Initialize with meaningful default values
- Subscribe components only to needed state slices

❌ **DON'T**:
- Mutate state directly (always return new objects)
- Store derived data (calculate with selectors)
- Put non-serializable values (functions, classes) in store
- Create a second store for a feature: add a slice (in Pinia, a `defineStore` under the one `createPinia()`)
- Store local-only UI state globally (use local state)

## Code Patterns

### Redux Toolkit Store Setup

```typescript
// store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import usersReducer from './usersSlice';
import productsReducer from './productsSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    users: usersReducer,
    products: productsReducer,
    ui: uiReducer
  },
  // Middleware auto-included: thunk, serializableCheck, immutableCheck
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### Slice Pattern (RTK)

```javascript
// store/todosSlice.js
import { createSlice } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: {
    items: [],
    isLoading: false,
    error: null
  },
  reducers: {
    addTodo: (state, action) => {
      // RTK uses Immer - "mutations" are safe
      state.items.push(action.payload);
    },
    toggleTodo: (state, action) => {
      const todo = state.items.find(t => t.id === action.payload);
      if (todo) todo.completed = !todo.completed;
    },
    removeTodo: (state, action) => {
      state.items = state.items.filter(t => t.id !== action.payload);
    }
  }
});

export const { addTodo, toggleTodo, removeTodo } = todosSlice.actions;
export default todosSlice.reducer;
```

### Provider Setup

```jsx
// index.jsx
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
);
```

### Typed Hooks

```typescript
// store/hooks.ts
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

## State Shape Guidelines

```javascript
// Good: Normalized, flat structure (createEntityAdapter names these { ids, entities })
{
  users: {
    byId: { '1': { id: '1', name: 'John' } },
    allIds: ['1'],
    isLoading: false
  },
  posts: {
    byId: { 'a': { id: 'a', authorId: '1', title: '...' } },
    allIds: ['a']
  }
}

// Bad: Nested, denormalized
{
  users: [
    { id: '1', name: 'John', posts: [{ id: 'a', title: '...' }] }
  ]
}
```

## In the Zustand template (`chota-react-zustand`)

Zustand is a single store too — but with no `<Provider>`, no dispatch, and no reducer. `create()` wraps a store creator, per-domain slices `(set, get) => ({ ... })` are merged in a `rootStore` (the `combineReducers` analogue), and components read it with the `useStore` hook. State stays namespaced (`todo`, `filters`, `config`) so the same selectors work as in the Redux templates.

```js
// state/index.js
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import createRootSlice from './rootStore';

export const createAppStore = (preloadedState = {}) =>
  create(devtools((set, get, api) => ({ ...createRootSlice(set, get, api) }), { name: 'elegant-zustand' }));

const useStore = createAppStore(); // usage: useStore((s) => s.todo.todoItems)
export default useStore;
```

## Related Terminologies

- **Actions** (State) - Events that trigger state changes
- **Reducer** (State) - Functions that update state
- **Selectors** (State) - Extract data from store
- **Middleware** (State) - Intercept actions for async/logging

## Quality Gates

- [ ] Single store: a search for `createStore|configureStore|createPinia|provideStore|create(` finds one call, tests aside
- [ ] A feature adds one root reducer key and leaves the store setup file unchanged
- [ ] State organized by domain
- [ ] No direct mutations
- [ ] TypeScript types for state
- [ ] DevTools configured
- [ ] Local vs global state appropriate

**Source**: `/docs/state/store.md`
