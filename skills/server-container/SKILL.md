---
name: server-container
description: Container/presentational component split — "smart" containers select from the store, turn events into actions, and trigger the first load; "dumb" organisms render the props, including loading/error/empty states. Use when extracting data logic from views, introducing custom hooks, or reviewing `*Container` components.
when_to_use: Splitting a component into container + presentational pair; connecting a view to Redux/NgRx/Pinia; extracting reusable data logic into a custom hook; reviewing whether a presentational component accidentally imports store code.
paths:
  - "**/containers/**/*.{js,jsx,ts,tsx,vue}"
  - "**/*Container*.{js,jsx,ts,tsx,vue}"
---

# Container

## What is a Container Component?

A container connects one organism to the store: it selects the data, turns events into actions, and draws nothing itself. Rules live in reducers and operations, and requests live in operations.

## Key Principles

1. **Smart vs Dumb Separation**: Containers know the selectors and actions of the store. Presentational components only know about props and rendering.

2. **Translation**: Containers trigger the first load, pass data and the loading/error flags down, and dispatch one action per event. The organism draws the states.

3. **Reusability Through Separation**: Presentational components become reusable across different data sources; containers can swap presentational components.

## Best Practices

✅ **DO**:
- Connect to Redux store in containers
- Pass loading and error flags down, and let the organism draw them
- Derive data with selectors, not inside the container
- Keep containers focused on one feature
- Use custom hooks to extract container logic

❌ **DON'T**:
- Put data fetching in presentational components
- Put HTML tags, class names or styling in containers
- Put a rule, `await` or `try/catch` in an event handler (the container only sees filtered data)
- Create containers that are too large (split them)
- Duplicate logic across similar containers (extract hooks)

## Code Patterns

### Container/Presentational Pattern

The container is the **connection point**: it reads the store, builds a `data` value and an `events` object, and passes them to a purely presentational organism. The organism (`TodoList`) never connects to state directly — state → container → organism.

```jsx
// TodoListContainer.jsx - SMART (Container), connects state to the organism
import TodoList from '../ui/organisms/TodoList/TodoList.component';  // DUMB organism
import { useDispatch, useSelector } from 'react-redux';
import { createTodo, deleteTodo, readTodo, toggleTodo } from '../state/todo/todo.actions';
import { getSelectedFilter } from '../state/filters/filters.selectors';
import { getVisibleTodos } from '../state/todo/todo.selectors';
import { useEffect } from 'react';

export default function TodoListContainer() {
  const dispatch = useDispatch();
  const selectedFilter = useSelector(getSelectedFilter);
  const todoData = useSelector((state) =>
    getVisibleTodos(state.todo, selectedFilter.id)
  );

  useEffect(() => {
    dispatch(readTodo());
  }, [dispatch]);

  const events = {
    onTodoCreate: (payload) => dispatch(createTodo(payload)),
    onTodoToggleUpdate: (todo) => dispatch(toggleTodo(todo)),
    onTodoDelete: (payload) => dispatch(deleteTodo(payload)),
  };

  // Container passes `data` + `events` to the presentational organism
  return <TodoList todoData={todoData} events={events} />;
}

// TodoList.component.jsx - DUMB (Presentational organism): props in, events out, no store
const TodoList = ({ todoData, events }) => (
  <ul>
    {todoData.todoItems.map((todo) => (
      <TodoItem
        key={todo.id}
        todo={todo}
        onToggle={() => events.onTodoToggleUpdate(todo)}
      />
    ))}
  </ul>
);
```

The same shape applies with Zustand — only the store-read changes (`useStore` instead of `useSelector`/`useDispatch`), while the `data` + `events` hand-off to the organism is identical:

```jsx
// TodoListContainer.jsx (Zustand variant)
import useStore from '../state';

export default function TodoListContainer() {
  const selectedFilter = useStore(getSelectedFilter);
  const todoState = useStore((state) => state.todo);
  const todoData = getVisibleTodos(todoState, selectedFilter.id);

  const readTodo = useStore((state) => state.readTodo);
  const toggleTodo = useStore((state) => state.toggleTodo);

  useEffect(() => { readTodo(); }, [readTodo]);

  const events = { onTodoToggleUpdate: (todo) => toggleTodo(todo) };
  return <TodoList todoData={todoData} events={events} />;
}
```

A container can also be side-effect only — reading state and returning `null` (e.g. `ConfigContainer.js` toggles the `dark` body class from `state.config.theme`).

### Modern Hook-Based Pattern

```jsx
// Custom hook extracts container logic. Call it from a container, never from the organism.
function useTodoList() {
  const dispatch = useDispatch();
  const selectedFilter = useSelector(getSelectedFilter);
  const todoData = useSelector((state) => getVisibleTodos(state.todo, selectedFilter.id));
  const events = { onTodoToggleUpdate: (todo) => dispatch(toggleTodo(todo)) };
  return { todoData, events };
}

// Container becomes thin wrapper
const TodoListContainer = () => <TodoList {...useTodoList()} />;
```

### Testing Benefits

```jsx
// Presentational organism easy to test (Vitest)
test('TodoList renders items', () => {
  const todoData = { todoItems: [{ id: 1, text: 'Test', completed: false }] };

  render(<TodoList todoData={todoData} events={{ onTodoToggleUpdate: vi.fn() }} />);

  expect(screen.getByText('Test')).toBeInTheDocument();
});

// No store mocking needed for presentational organisms!
```

## Related Terminologies

- **Organism** (UI) - Each container feeds one organism
- **Store** (State) - Containers connect to store
- **Component** (UI) - Presentational components
- **Selectors** (State) - Containers use selectors

## Quality Gates

- [ ] Data logic in container, rendering in presentational
- [ ] Loading and error flags passed down; the organism draws loading, error and empty
- [ ] No HTML tag or `className`: `grep -nE "className|<[a-z]" src/containers/*Container.js*` prints nothing (React)
- [ ] Each event tested with the real reducer and a fresh store, never with mocked store hooks
- [ ] Store hooks only in `src/containers` and `AtomicProvider`; presentational components have no store connection
- [ ] Logic extracted to custom hooks when reusable
- [ ] Clear naming convention (*Container suffix)

**Source**: `/docs/server/container.md`
