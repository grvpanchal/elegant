---
name: state-operations
description: Async operation patterns — explicit idle/loading/succeeded/failed status tracking, optimistic updates with rollback, debouncing/batching, and race-condition handling via request cancellation. Use when designing async workflows, wiring createAsyncThunk pending/fulfilled/rejected handlers, or fixing stale-data bugs from out-of-order responses.
when_to_use: Tracking loading/success/error per operation; implementing optimistic UI with rollback on failure; debouncing search/autosave; cancelling stale requests to avoid race conditions; showing skeleton/error/empty states uniformly.
paths:
  - "**/state/**/*.{js,ts}"
  - "**/store/**/*.{js,ts}"
  - "**/operations/**/*.{js,ts}"
  - "**/*thunk*.{js,ts}"
---

# Operations

## What are Operations?

Operations are async workflows that coordinate actions, API calls, and state updates. They handle the complexity of loading states, error handling, optimistic updates, and batching—keeping components simple and state predictable.

## Key Principles

1. **Explicit State Management**: Every async operation tracks three states: loading (pending), success (fulfilled), error (rejected). Components react to these states.

2. **Optimistic Updates**: Update UI immediately, sync with server in background. Roll back on failure. Creates snappy user experience.

3. **Batching & Debouncing**: Group frequent mutations to reduce network requests. Debounce search inputs, batch related updates.

## Best Practices

✅ **DO**:
- Track loading/success/error for each operation
- Implement optimistic updates for responsive UX
- Debounce frequent operations (search, autosave)
- In RTK use createAsyncThunk, or RTK Query for plain fetching; elsewhere use the slice's operations or effects file
- Choose what a second call does: `takeLatest` for reads, `takeEvery` for writes, `takeLeading` for submits
- End every operation in exactly one success or one error action
- Undo one row on failure when writes can overlap; a snapshot of the whole list holds only one undo

❌ **DON'T**:
- Ignore error states (always show feedback)
- Skip loading indicators (users need feedback)
- Forget to handle race conditions
- Cancel a write: the server may have accepted it, and a cancelled saga dispatches neither ending
- Open a toast, navigate or touch the DOM from an operation; dispatch the ending instead
- Make too many sequential requests (batch them)
- Leave stale data after mutations

## Code Patterns

### Explicit State Management

```javascript
// todosSlice.js
const initialState = {
  items: [],
  status: 'idle',  // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

// Async thunk
export const fetchTodos = createAsyncThunk(
  'todos/fetch',
  async () => await api.getTodos()
);

// Slice
const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  }
});
```

### Optimistic Updates

```javascript
// optimisticToggle.js
export const toggleTodo = createAsyncThunk(
  'todos/toggle',
  async (id, { dispatch, getState, rejectWithValue }) => {
    const todo = getState().todos.items.find(t => t.id === id);
    
    // Optimistic update
    dispatch(todosSlice.actions.optimisticToggle(id));
    
    try {
      await api.updateTodo(id, { completed: !todo.completed });
      return { id, completed: !todo.completed };
    } catch (error) {
      // Rollback on failure
      dispatch(todosSlice.actions.optimisticToggle(id));
      return rejectWithValue(error.message);
    }
  }
);

// In slice reducers
reducers: {
  optimisticToggle(state, action) {
    const todo = state.items.find(t => t.id === action.payload);
    if (todo) todo.completed = !todo.completed;
  }
}
```

### Debounced Search

```javascript
// useDebounce hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  
  return debouncedValue;
}

// SearchComponent
function Search() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const dispatch = useDispatch();
  
  useEffect(() => {
    if (debouncedQuery) {
      dispatch(searchProducts(debouncedQuery));
    }
  }, [debouncedQuery, dispatch]);
  
  return <input value={query} onChange={e => setQuery(e.target.value)} />;
}
```

### Race Condition Handling

```javascript
// Cancel outdated requests
export const searchProducts = createAsyncThunk(
  'products/search',
  async (query, { signal }) => {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal });
    return response.json();
  }
);

// In component - abort previous request
// An aborted thunk still dispatches rejected: skip it when action.meta.aborted
const searchPromiseRef = useRef();

const handleSearch = (query) => {
  searchPromiseRef.current?.abort();
  searchPromiseRef.current = dispatch(searchProducts(query));
};
```

### Component Usage

```jsx
function TodoList() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector(state => state.todos);
  
  useEffect(() => {
    dispatch(fetchTodos());
  }, [dispatch]);
  
  if (status === 'loading') return <LoadingSpinner />;
  if (status === 'failed') return <ErrorMessage message={error} />;
  if (items.length === 0) return <EmptyState />;
  
  return items.map(todo => <TodoItem key={todo.id} todo={todo} />);
}
```

## In the Zustand template (`chota-react-zustand`)

The Zustand template runs the same idle → loading → succeeded/failed flow with optimistic updates and rollback, but inside a single async store action: it `set`s the optimistic state, awaits `utils/api`, then confirms on success or (on failure) waits `500ms` and restores the `previousStateTodoItems` snapshot it saved. It is the saga request/success/error operation collapsed into one function — no watcher, no effect middleware. Every call therefore runs, and overlapping toggles share one snapshot.

## Related Terminologies

- **Ajax** (State) - HTTP requests in operations
- **Middleware** (State) - Async thunk middleware
- **Actions** (State) - Pending/fulfilled/rejected
- **CRUD** (State) - Operation types for data

## Quality Gates

- [ ] Loading/error/success states tracked
- [ ] Optimistic updates where appropriate
- [ ] Debouncing for frequent operations
- [ ] Race conditions handled
- [ ] Error feedback to users
- [ ] Request cancellation on unmount (reads only)
- [ ] Every operation dispatches one success or one error, checked with `grep -oE "put\(\w+(Success|Error)"`
- [ ] Each write tested with two overlapping calls: two calls, two endings

**Source**: `/docs/state/operations.md`
