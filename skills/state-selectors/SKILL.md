---
name: state-selectors
description: Selector functions for reading state — plain selector functions colocated with slices, optional Reselect/createSelector memoisation, input-selector composition, and parameterised selector factories. Use when extracting state into components, avoiding redundant re-renders from filtered lists, or abstracting state shape behind selector helpers.
when_to_use: Writing selector helpers colocated with slices; deriving data (filtered/sorted lists, aggregated stats), optionally memoising with createSelector; factoring parameterised selectors; replacing raw `state.x.y` access in components.
paths:
  - "**/state/**/*.{js,ts}"
  - "**/store/**/*.{js,ts}"
  - "**/selectors/**/*.{js,ts}"
  - "**/*Selectors*.{js,ts}"
  - "**/*slice*.{js,ts}"
---

# Selectors

## What are Selectors?

Selectors are pure functions that extract and compute derived data from state. They're the "read layer" between raw Redux state and components—transforming, filtering, and memoizing data so components get exactly what they need without re-computing on every render.

## Key Principles

1. **Computed Properties**: Selectors derive data (filter active todos, calculate totals) from raw state. Never store derived data—compute it with selectors.

2. **Memoization**: `createSelector` (Reselect, Redux Toolkit, NgRx) returns the same reference until an input changes. Use it when a selector returns a new array or object, or does slow work.

3. **State Shape Abstraction**: Components use selectors, not raw state paths. When you refactor state structure, update selectors—not every component.

## Best Practices

✅ **DO**:
- Use `createSelector` for selectors that return a new array or object
- Keep input selectors to plain lookups; filter and map in the last function
- Take the root state first, then at most one argument
- Colocate selectors with slices, and search them before adding one
- Keep the repository's prefix: the templates use `getXxx`, Redux recommends `selectXxx`

❌ **DON'T**:
- Access state directly in components (`state.todos.items`)
- Compute derived data in components
- Create selectors that return new objects every time
- Memoize plain lookups, or fall back to a literal (`?? []`), which is new every time
- Make selectors impure: no hooks, `dispatch`, `Date.now()` or in-place `sort()`

## Code Patterns

### Basic Input Selectors

```javascript
// Simple extraction - no memoization needed
export const selectTodos = (state) => state.todos.items;
export const selectTodosLoading = (state) => state.todos.loading;
export const selectFilter = (state) => state.todos.filter;
export const selectSearchTerm = (state) => state.todos.searchTerm;
```

### Memoized Derived Selectors

```javascript
import { createSelector } from 'reselect';

// Memoized: only recalculates when inputs change
export const selectFilteredTodos = createSelector(
  [selectTodos, selectFilter, selectSearchTerm],
  (todos, filter, searchTerm) => {
    let filtered = todos;
    
    // Filter by status
    if (filter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (filter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }
    
    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(t =>
        t.text.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  }
);

// A number compares by value, so it needs no memoising
export const selectCompletedCount = (state) =>
  selectTodos(state).filter(t => t.completed).length;

// A new object on every call, so this one does
export const selectTodoStats = createSelector(
  [selectTodos],
  (todos) => ({
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length
  })
);
```

### Parameterized Selectors

```javascript
// Reselect 5 keeps a result per argument, so share one selector. A factory per
// component is only needed with Reselect 4, lruMemoize or NgRx.
export const selectTodosMatching = createSelector(
  [selectTodos, (_, text) => text],
  (todos, text) => todos.filter(t => t.text.includes(text))
);

// Usage in component
const todos = useSelector(state => selectTodosMatching(state, text));
```

### RTK Integration

```javascript
// todosSlice.js
import { createSlice, createSelector } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [], filter: 'all' },
  reducers: { /* ... */ }
});

// Colocated selectors
export const selectTodosState = (state) => state.todos;

export const selectAllTodos = (state) => state.todos.items; // a lookup, not memoised

export const selectVisibleTodos = createSelector(
  [selectAllTodos, selectTodosState],
  (todos, { filter }) => {
    switch (filter) {
      case 'active': return todos.filter(t => !t.completed);
      case 'completed': return todos.filter(t => t.completed);
      default: return todos;
    }
  }
);
```

### Usage in Components

```jsx
import { useSelector } from 'react-redux';
import { selectFilteredTodos, selectTodoStats } from './todosSelectors';

function TodoList() {
  // Memoized selector - only re-renders when filtered list changes
  const todos = useSelector(selectFilteredTodos);
  const { total, completed } = useSelector(selectTodoStats);
  
  return (
    <div>
      <p>{completed} of {total} completed</p>
      {todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}
    </div>
  );
}
```

## In the Zustand template (`chota-react-zustand`)

Because selectors are plain functions of state, the elegant templates reuse the **same** ones across Redux and Zustand. `chota-react-zustand` keeps the identical `state.todo/filters/config` shape and calls the same `getVisibleTodos`/`getSelectedFilter` selectors with the `useStore` hook, no rewrite. Subscribe to the slice and derive afterwards: called inside `useStore`, `getVisibleTodos` returns a new object each time and Zustand 5 loops:

```js
const selectedFilter = useStore(getSelectedFilter);
const todoState = useStore((s) => s.todo);
const todoData = getVisibleTodos(todoState, selectedFilter.id);
```

## Related Terminologies

- **Store** (State) - Selectors read from store
- **Reducer** (State) - Produces state selectors read
- **Container** (Server) - Uses selectors for data
- **Props** (UI) - Selectors provide component props

## Quality Gates

- [ ] Input selectors for raw state paths
- [ ] `createSelector` for selectors that return a new array or object
- [ ] A test changes another slice and expects the same reference (`toBe`)
- [ ] Selectors colocated with slices
- [ ] No direct state access in components
- [ ] One naming prefix across the repository

**Source**: `/docs/state/selectors.md`
