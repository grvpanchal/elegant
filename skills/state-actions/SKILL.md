---
name: state-actions
description: Redux/NgRx/RTK action design — plain-object events describing what happened, FSA-compliant structure, and request/success/error patterns for async flows. Use when writing action creators, RTK slices, or reviewing action-type naming and payload shape.
when_to_use: Authoring or reviewing action creators, type constants, or RTK slice reducers; designing async action triples (request/success/error); enforcing FSA compliance and serialisable payloads.
paths:
  - "**/state/**/*.{js,ts}"
  - "**/store/**/*.{js,ts}"
  - "**/actions/**/*.{js,ts}"
  - "**/*Actions*.{js,ts}"
  - "**/*slice*.{js,ts}"
---

# Actions

## What are Actions?

Actions are plain JavaScript objects describing "what happened"—not how state should change, just that a user clicked login or an API returned data. They're the only source of information for the store, creating an audit trail of every event in your application.

## Key Principles

1. **Descriptive, Not Imperative**: Actions say "user logged in" not "set user to X". They describe events, not commands.

2. **Plain Serializable Objects**: Actions must be plain objects (no functions, Promises, classes). This enables logging, replay, and persistence.

3. **Single Type Property**: Every action has a `type` string identifying it. Follow the convention the repository already uses: `CREATE_TODO` in the Redux templates, `[Todo] CreateTodo` in NgRx, `'todo/createTodo'` from `createSlice`.

## Best Practices

✅ **DO**:
- Read the feature's type list first and reuse its verbs and suffixes
- Use descriptive type names (`'todos/addTodo'`)
- Follow FSA (Flux Standard Action) format in new code; elsewhere use the keys the existing creators use
- Use action creators to encapsulate creation
- Define type constants to prevent typos
- Use request/success/error for async actions, declared together
- Create ids and timestamps before dispatch (creator, `prepare` or operation)

❌ **DON'T**:
- Put non-serializable values in actions
- Make action types too generic (`'UPDATE'`) or name a field to set (`SET_LOADING`)
- Type an action string inline: a reducer ignores an unknown type without an error
- Dispatch from reducers (dispatch from components/middleware)
- Mutate actions after creation
- Skip action creators for complex payloads

## Code Patterns

### Action Types & Creators

```javascript
// Traditional pattern
export const ADD_TODO = 'todos/add';
export const TOGGLE_TODO = 'todos/toggle';
export const DELETE_TODO = 'todos/delete';

// Action creators
let nextId = 0;

export function addTodo(text) {
  return {
    type: ADD_TODO,
    payload: {
      id: nextId++,
      text,
      completed: false
    }
  };
}

export function toggleTodo(id) {
  return { type: TOGGLE_TODO, payload: id };
}

export function deleteTodo(id) {
  return { type: DELETE_TODO, payload: id };
}
```

### Redux Toolkit (Preferred)

```javascript
// RTK creates action types + creators automatically
import { createSlice, nanoid } from '@reduxjs/toolkit';

const todosSlice = createSlice({
  name: 'todos',
  initialState: [],
  reducers: {
    // Action creator: todosSlice.actions.addTodo
    // Action type: 'todos/addTodo'
    addTodo: {
      reducer(state, action) {
        state.push(action.payload);
      },
      prepare(text) {
        return { payload: { id: nanoid(), text, completed: false } };
      }
    },
    toggleTodo(state, action) {
      const todo = state.find(t => t.id === action.payload);
      if (todo) todo.completed = !todo.completed;
    }
  }
});

export const { addTodo, toggleTodo } = todosSlice.actions;
```

### Async Action Pattern

```javascript
// Request/Success/Error pattern
export const fetchUsers = createAsyncThunk(
  'users/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getUsers();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Reducer handles all three states
extraReducers: (builder) => {
  builder
    .addCase(fetchUsers.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(fetchUsers.fulfilled, (state, action) => {
      state.loading = false;
      state.items = action.payload;
    })
    .addCase(fetchUsers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
}
```

### Dispatching Actions

```jsx
import { useDispatch } from 'react-redux';
import { addTodo, toggleTodo } from './todosSlice';

function TodoForm() {
  const dispatch = useDispatch();
  
  const handleSubmit = (text) => {
    dispatch(addTodo(text));  // Dispatch action
  };
  
  const handleToggle = (id) => {
    dispatch(toggleTodo(id));
  };
}
```

## FSA (Flux Standard Action)

```javascript
// Compliant action structure
{
  type: 'users/fetchSuccess',  // Required
  payload: [...users],         // Data for update
  meta: { timestamp: Date.now() },  // Optional metadata
  error: false                 // true if action represents error
}
```

## In the Zustand template (`chota-react-zustand`)

Zustand keeps no separate action creators or type constants — actions are functions on the store that call `set()`. The request/success/error triple collapses into one async action (optimistic `set` → await API → confirm or roll back). The 3rd argument to `set` is the DevTools action label, so traces still read like Redux:

```js
updateConfig: (payload) =>
  set((state) => ({ config: { ...state.config, ...payload } }), false, 'config/updateConfig'),
```

## Related Terminologies

- **Reducer** (State) - Handles actions to update state
- **Store** (State) - Receives dispatched actions
- **Middleware** (State) - Intercepts actions
- **CRUD** (State) - Action naming for create/read/update/delete

## Quality Gates

- [ ] Actions are plain objects
- [ ] Type names an event, in the convention of the existing type list
- [ ] Every type has a creator and a reducer case, checked with a search for each constant
- [ ] No inline `type: '...'` or `dispatch({` in `state/` or `containers/` outside tests
- [ ] Payloads are serializable: `JSON.parse(JSON.stringify(action))` equals the action
- [ ] Async uses request/success/error, and a failed call was seen to dispatch the error
- [ ] Action creators used for complex actions
- [ ] TypeScript types for actions

**Source**: `/docs/state/actions.md`
