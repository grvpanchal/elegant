---
name: state-crud
description: CRUD patterns for state slices — consistent `domain/create|read|update|delete` action naming, request/success/error triples per operation, and normalised `{ byId, allIds }` entity shapes for O(1) lookups. Use when designing a new entity slice, standardising action-type names, or refactoring array-shaped state.
when_to_use: Designing a new entity slice (todos, users, products); standardising request/success/error naming across async operations; normalising state from arrays to byId/allIds; wiring async thunks, sagas, or Zustand store actions for all four CRUD ops.
paths:
  - "**/state/**/*.{js,ts}"
  - "**/store/**/*.{js,ts}"
  - "**/slices/**/*.{js,ts}"
  - "**/*Actions*.{js,ts}"
---

# CRUD

## What is CRUD?

CRUD (Create, Read, Update, Delete) are the four basic operations for persistent data. In state management, CRUD patterns standardize action naming and reducer logic for consistent data manipulation across your application.

## Key Principles

1. **Consistent Naming**: Use `domain/operation` pattern—`todos/create`, `todos/read`, `todos/update`, `todos/delete`. Consistency aids debugging. If the repository already spells them another way (`CREATE_TODO`, `CREATE_TODO_SUCCESS`, `CREATE_TODO_ERROR` in the saga templates), copy that slice.

2. **Request/Success/Error**: Each CRUD operation needs three action types for async handling: `todos/createRequest`, `todos/createSuccess`, `todos/createError`.

3. **Normalized State**: When a record appears in more than one place, store it once by ID: `{ byId: { '1': {...} }, allIds: ['1'] }`. An array is fine for one list, and is what the templates use. RTK's `createEntityAdapter` writes the table for you as `{ ids, entities }`.

## Best Practices

✅ **DO**:
- Follow `domain/operationName` convention
- Define action types as constants
- Use request/success/error for async
- Normalize state for entities
- Decide per operation when the list changes. If it changes on the request, the error case undoes it
- Clear `error` in the request case
- Store the row the server returned, not the form values

❌ **DON'T**:
- Use generic names (`UPDATE`, `SET_DATA`)
- Mix naming conventions
- Forget error handling in CRUD operations
- Keep two copies of one record in two arrays
- Share one saved list between writes that can overlap; undo the one row, or read the list again
- Skip loading/error states

## Code Patterns

### Action Naming Convention

```javascript
// Constants prevent typos
const TODO_ACTIONS = {
  CREATE_REQUEST: 'todos/createRequest',
  CREATE_SUCCESS: 'todos/createSuccess',
  CREATE_ERROR: 'todos/createError',
  
  READ_REQUEST: 'todos/readRequest',
  READ_SUCCESS: 'todos/readSuccess',
  READ_ERROR: 'todos/readError',
  
  UPDATE_REQUEST: 'todos/updateRequest',
  UPDATE_SUCCESS: 'todos/updateSuccess',
  UPDATE_ERROR: 'todos/updateError',
  
  DELETE_REQUEST: 'todos/deleteRequest',
  DELETE_SUCCESS: 'todos/deleteSuccess',
  DELETE_ERROR: 'todos/deleteError',
};
```

### RTK CRUD Slice

```javascript
import { createSlice, createAsyncThunk, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';

// Async thunks for CRUD
export const createTodo = createAsyncThunk(
  'todos/create',
  async (todoData) => await api.createTodo(todoData)
);

export const fetchTodos = createAsyncThunk(
  'todos/read',
  async () => await api.getTodos()
);

export const updateTodo = createAsyncThunk(
  'todos/update',
  async ({ id, changes }) => await api.updateTodo(id, changes)
);

export const deleteTodo = createAsyncThunk(
  'todos/delete',
  async (id) => { await api.deleteTodo(id); return id; }
);

const thunks = [createTodo, fetchTodos, updateTodo, deleteTodo];

const todosSlice = createSlice({
  name: 'todos',
  initialState: {
    byId: {},
    allIds: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // CREATE
      .addCase(createTodo.fulfilled, (state, action) => {
        const todo = action.payload;
        state.byId[todo.id] = todo;
        state.allIds.push(todo.id);
      })
      // READ
      .addCase(fetchTodos.fulfilled, (state, action) => {
        action.payload.forEach(todo => {
          state.byId[todo.id] = todo;
          if (!state.allIds.includes(todo.id)) {
            state.allIds.push(todo.id);
          }
        });
      })
      // UPDATE
      .addCase(updateTodo.fulfilled, (state, action) => {
        const { id, ...changes } = action.payload;
        state.byId[id] = { ...state.byId[id], ...changes };
      })
      // DELETE
      .addCase(deleteTodo.fulfilled, (state, action) => {
        const id = action.payload;
        delete state.byId[id];
        state.allIds = state.allIds.filter(i => i !== id);
      })
      // LOADING and ERROR, the same for all four (matchers go after cases)
      .addMatcher(isPending(...thunks), (state) => { state.loading = true; state.error = null; })
      .addMatcher(isFulfilled(...thunks), (state) => { state.loading = false; })
      .addMatcher(isRejected(...thunks), (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  }
});
```

### Component Usage

```jsx
function TodoManager() {
  const dispatch = useDispatch();
  
  useEffect(() => {
    dispatch(fetchTodos());  // READ
  }, [dispatch]);
  
  const handleCreate = (text) => {
    dispatch(createTodo({ text, completed: false }));
  };
  
  const handleUpdate = (id, changes) => {
    dispatch(updateTodo({ id, changes }));
  };
  
  const handleDelete = (id) => {
    dispatch(deleteTodo(id));
  };
  
  return (
    <TodoList
      onAdd={handleCreate}
      onEdit={handleUpdate}
      onDelete={handleDelete}
    />
  );
}
```

### Normalized State Shape

```javascript
// Good: Normalized
{
  todos: {
    byId: {
      '1': { id: '1', text: 'Learn Redux', completed: false },
      '2': { id: '2', text: 'Build app', completed: true }
    },
    allIds: ['1', '2']
  }
}

// Fine for one list: an array
{
  todos: [
    { id: '1', text: 'Learn Redux', completed: false },
    { id: '2', text: 'Build app', completed: true }
  ]
}
```

## In the Zustand template (`chota-react-zustand`)

`chota-react-zustand` implements all four CRUD operations as async store actions (`createTodo` / `readTodo` / `updateTodo` / `deleteTodo`) on a per-domain slice. `createTodo` and `readTodo` wait for `utils/api` before they change the list. `toggleTodo` and `deleteTodo` change it first and roll back on failure. `updateTodo` changes it first and does not roll back, so do not copy that one. Same phases as the Redux-saga template, without action-type constants.

## Related Terminologies

- **Actions** (State) - CRUD actions trigger state changes
- **Reducer** (State) - Handles CRUD action cases
- **Ajax** (State) - CRUD typically involves API calls
- **Operations** (State) - Async CRUD handling

## Quality Gates

- [ ] Consistent naming convention
- [ ] Request/success/error for async
- [ ] Normalized state for entities that appear in more than one place
- [ ] Loading/error states handled
- [ ] Every optimistic operation has a test: request, then error, returns the original list
- [ ] Action type constants used

**Source**: `/docs/state/crud.md`
