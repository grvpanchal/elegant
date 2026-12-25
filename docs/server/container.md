---
title: Container
layout: doc
slug: container
reviewed: 2026-12-24
---

# Container

> - One section of the screen, one container, one organism inside it
> - State goes down as data, events come back up as actions
> - It needs the most context of any file, so it should hold the least logic

## Key Insight

A container connects one section of the interface to the store: it selects the data, turns events into actions, and draws nothing itself. On one side are the words of the state, such as slices, selectors and actions. On the other are the words of the screen: what to show, and what the user did. The container translates, so neither side has to learn the other's language.

It is the only component with both the data and `dispatch` in reach. That makes it the easiest place to put a rule, a request or a heading, and the wrong place for all three. Keep it so thin that a review is a matter of reading two lists.

## Detailed Description

### Three jobs

- **It turns state into props.** [Selectors](../state/selectors.html) supply the values, and that page explains how to keep them stable. The container passes them on as one data prop.
- **It turns events into actions.** The organism reports `onTodoDelete`, and the container dispatches `deleteTodo`. Sometimes it adds a fact that only the state knows: the form reports the new text, and the container supplies the id of the todo being edited.
- **It asks for the data.** When the section appears, somebody has to dispatch the first load.

A line that does none of these belongs in another file:

| The line | Its place |
| --- | --- |
| Filters, sorts or counts | A selector |
| Decides whether a change is allowed | The [reducer](../state/reducer.html) or [operation](../state/operations.html) |
| Calls the API, handles a failure | The operation |
| Picks a skeleton, an error or an empty text | The [organism](../ui/organism.html) |
| Has an HTML tag or a class name | The organism |
| Reads the id in the path | The [page](page.html) |

You will often read that the container handles loading and errors. Here it only passes `isContentLoading` and `error` along, and the organism decides what they look like.

### Where it sits

Containers live in `src/containers/`, named after the organism they feed: `TodoList` has `TodoListContainer`. Each template has four. One of them, `ConfigContainer`, has no organism and only carries the theme to the page, as [DOM](../ui/dom.html) explains.

- **It may use** selectors, actions or the store's hook, and one organism.
- **It may not use** atoms, molecules, a stylesheet or the API client.

Its caller is the page. The templates pass it no props at all. If a section has to know which record to show, let the page pass the id from the URL, never the record.

Two other places touch the store with good reason. `AtomicProvider` reads the theme so that an atom can ask for it, and Angular's `HomePage` dispatches the first load. Write such exceptions down, or nobody can tell them from an accident. The Lit template has such an accident: `todo-view.js` still subscribes to an old store that nothing else uses.

### One per section

One container per organism is the starting point. Larger is a mistake, shown below. Smaller can be right: the [Redux style guide](https://redux.js.org/style-guide/#connect-more-components-to-read-data-from-the-store) prefers a list that selects only ids, with rows that each select their own entry. That pays off when single rows of a long list change often. Give such a row its own small container, the one kind that draws a row instead of an organism. Pass it to the list as a render prop, so the row and the list still draw from props.

### Hooks did not remove it

`connect()` needed a wrapper component. `useSelector` does not, and you will read that containers went away with it. The wrapper went. The job is still there.

A custom hook such as `useTodoList()` can hold the wiring, but some component has to call it, and that component is the container. Extract the hook when two containers need the same wiring. If the organism calls it, the organism has become the container, and its story now needs a store.

### The same job with other tools

- **A query library.** `useQuery` belongs in the container, which turns `isPending`, `data` and `error` into the organism's data prop. Do not pass the query object down, or every section learns the library's names.
- **Server components.** An async server component that awaits data and renders a section does the reading half. It cannot do the other half, because an ordinary function [cannot be passed](https://react.dev/reference/rsc/use-client#serializable-types) from a server to a client component. The `events` object is built in a client component. See [SSR](ssr.html).

### Who asks for the data

In five templates `TodoListContainer` asks when it appears. Angular asks in the page, and the other two have no API to ask. Either place works while one section needs the data. When a second container needs the same list, both will ask, so move the request up to the page.

React's `<StrictMode>` runs effects twice in development. The templates do not turn it on. With it on and the Saga template's container, we saw two `READ_TODO` actions. That is harmless, because `takeLatest` keeps only the newest. Do not let an agent hide it with a `useRef` flag: the [React documentation advises against that](https://react.dev/learn/synchronizing-with-effects#dont-use-refs-to-prevent-effects-from-firing).

### What an agent gets wrong here

Ask it to stop people adding the same todo twice, and the check lands in `onTodoCreate`. The text, the list and `dispatch` meet there and nowhere else, so it is the shortest diff. It is also a bug, as the first mistake below shows.

The React templates set a second trap. In `onTodoToggleUpdate: (id) => dispatch(toggleTodo(id))` the argument is the whole todo, whatever its name says. In the Redux template we made the edit that the name invites, `toggleTodo({ id })`. The checkbox stops working, and no error says why. Only the organism and the molecule below it show what is really sent.

## Code Examples

### Basic Example: TodoListContainer across frameworks

The same section wired up in four templates. Read each one as two lists: what comes out of the store, and what goes back in.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/containers/TodoListContainer.jsx
import TodoList from "../ui/organisms/TodoList/TodoList.component";
import { useDispatch, useSelector } from "react-redux";
import {
  createTodo,
  deleteTodo,
  editTodo,
  toggleTodo,
  updateTodo,
} from "../state/todo/todo.actions";
import { getSelectedFilter } from "../state/filters/filters.selectors";
import { getVisibleTodos } from "../state/todo/todo.selectors";

export default function TodoListContainer() {
  const dispatch = useDispatch();
  const selectedFilter = useSelector(getSelectedFilter);
  const todoData = useSelector((state) =>
    getVisibleTodos(state.todo, selectedFilter.id)
  );

  const events = {
    onTodoCreate: (payload) => dispatch(createTodo(payload)),
    onTodoEdit: (payload) => dispatch(editTodo(payload)),
    onTodoUpdate: (text) =>
      dispatch(updateTodo({ id: todoData.currentTodoItem.id, text })),
    onTodoToggleUpdate: (id) => dispatch(toggleTodo(id)),
    onTodoDelete: (payload) => dispatch(deleteTodo(payload)),
  };

  return <TodoList todoData={todoData} events={events} />;
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/containers/TodoListContainer.ts
// ...
@Component({
  selector: 'app-todo-list-container',
  standalone: true,
  imports: [TodoListComponent, AsyncPipe],
  template: `
    @if (todoData$ | async; as todoData) {
      <app-todo-list
        [todoData]="todoData"
        [events]="events"
      ></app-todo-list>
    }
  `,
})
export default class TodoListContainerComponent {
  todoData$ = this.store.select(getVisibleTodos);

  events = {
    onTodoCreate: (text: string) => {
      this.store.dispatch(addTodoRequest({ text }));
    },
    onTodoEdit: (todo: Todo) => {
      this.store.dispatch(editTodo({ id: todo.id, text: todo.text }));
    },
    // ... onTodoUpdate reads the id of the todo being edited first
    onTodoToggleUpdate: (todo: Todo) => {
      this.store.dispatch(toggleTodo({ id: todo.id }));
    },
    onTodoDelete: (id: number) => {
      this.store.dispatch(deleteTodoRequest({ id }));
    },
  };

  constructor(private store: Store<AppState>) {}
}
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/containers/TodoListContainer.vue -->
<template>
  <TodoList :todoData="todoData.visibleTodos" :events="events" />
</template>

<script>
// ... imports
export default defineComponent({
  components: {
    TodoList
  },
  props: [],
  setup() {
    const filtersData = useFiltersStore();
    const todoData = useTodoStore();
    todoData.getTodos();
    const events = {
      onTodoCreate: (payload) => todoData.addTodos(payload),
      onTodoEdit: (payload) => todoData.editTodo(payload),
      onTodoUpdate: (text) =>
        todoData.updateTodos({ id: todoData.currentTodoItem.id, text }),
      onTodoToggleUpdate: (todo) => todoData.updateToggleTodos(todo),
      onTodoDelete: (payload) => todoData.deleteTodos(payload),
    };
    // ... return the three of them
  },
})
</script>
```

Web Components
```tsx
// templates/stencil-wc-saga/src/containers/TodoListContainer.tsx
// ...
@Component({ tag: 'todo-list-container' })
export class TodoListContainer {
  @State() todoData: TodoState;

  private disconnect: () => void;

  private events = {
    onTodoCreate: (text: string) => store.dispatch(createTodo(text)),
    onTodoEdit: (todo: Todo) => store.dispatch(editTodo(todo)),
    onTodoUpdate: (text: string) =>
      store.dispatch(updateTodo({ id: this.todoData.currentTodoItem.id as string, text })),
    onTodoToggleUpdate: (todo: Todo) => store.dispatch(toggleTodo(todo)),
    onTodoDelete: (id: string) => store.dispatch(deleteTodo(id)),
  };

  connectedCallback() {
    this.disconnect = connect((state) => {
      this.todoData = getVisibleTodos(state.todo, getSelectedFilter(state)?.id);
    });
    store.dispatch(readTodo());
  }

  disconnectedCallback() {
    this.disconnect();
  }

  render() {
    return <app-todo-list todoData={this.todoData} events={this.events}></app-todo-list>;
  }
}
```

{::nomarkdown}</div>{:/}

The left side of each `events` object is the same in all four files. The right side is not: creating a todo is `createTodo` in React, `addTodoRequest` in Angular and `addTodos` in Vue. That is the translation, and no organism ever sees it.

The subscription differs too. A hook, the `async` pipe and Pinia end theirs for you. In Stencil you write the `disconnectedCallback`, or a removed element keeps listening.

### Practical Example: the same organism on another store

The Zustand template has no actions to dispatch. Its container calls functions from the store and hands down the same two props:

```jsx
// templates/chota-react-zustand/src/containers/TodoListContainer.jsx
// ...
export default function TodoListContainer() {
  const selectedFilter = useStore(getSelectedFilter);
  const todoState = useStore((state) => state.todo);
  const todoData = getVisibleTodos(todoState, selectedFilter.id);

  const readTodo = useStore((state) => state.readTodo);
  const createTodo = useStore((state) => state.createTodo);
  // ... edit, update, toggle and delete in the same way

  useEffect(() => {
    readTodo();
  }, [readTodo])

  const events = {
    onTodoCreate: (payload) => createTodo(payload),
    // ... the other four
  };

  return <TodoList todoData={todoData} events={events} />;
}
```

Compare the two templates that differ only in their store. `diff -rq chota-react-saga/src/ui chota-react-zustand/src/ui` prints nothing, and neither does the same command for `src/pages`. Outside `src/state`, the other library reached the containers, `App.jsx` and two providers.

## Context Engineering

A container is where two pieces of work meet, so ask for it last. Agree on the data prop and the `events` first. Then the slice and the organism can be written separately, even by two agents at once, and the container joins them in some thirty lines. If it needs many more, one of the two sides does not fit.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/ui/organisms/TodoList/TodoList.component.jsx` | The contract to fill: one data prop, five callbacks |
| `src/ui/molecules/TodoItems/TodoItems.component.jsx` | What a callback is really called with: a todo or an id |
| `src/state/todo/todo.actions.js` | What can be dispatched, and what each creator expects |
| `src/state/todo/todo.selectors.js` | The reads that already exist |
| `src/containers/SiteHeaderContainer.jsx` | A finished container in 20 lines |

**Leave out** the design and the stylesheets. A container has nothing to draw, and a screenshot in the request comes back as a wrapper and a heading. Leave out the operations and the API client as well. Next to them, a one-line handler grows an `await` and a `catch` of its own.

Write the file name in the request, not "the container". In these templates `.container` is also Chota's class on `Layout`.

### A rule worth writing down

```markdown
## Containers (src/containers)
- One per organism, named after it: TodoList -> TodoListContainer.
- Returns that organism, or null. No HTML tag, no className.
- Passes `<name>Data` and `events`. Never dispatch, the store or a query object.
- One event, one action. No rule, await or try/catch in a handler.
- Passes loading and error flags down. The organism draws them.
- Props, if any, are ids from the page. Never records.
- Store hooks appear only here and in AtomicProvider.
- One test per event, with the real reducer and a fresh store.
```

### How to check the result

- **Who touches the store.** In `chota-react-redux` this prints two lines, both in `AtomicProvider.jsx`. A third is a component that skipped its container:

  ```bash
  grep -rnE "useSelector|useDispatch|useStore" src \
    --include='*.js' --include='*.jsx' --exclude='*.test.*' \
    | grep -vE "^src/(containers|state)/"
  ```

- **No markup.** `grep -nE "className|<[a-z]" src/containers/*Container.js*` prints nothing in any of the four React templates.
- **The wiring.** `npx vitest run src/pages` in `stencil-wc-saga` passes 3 tests that click through all four containers on the real store. They never tick a checkbox, so an empty toggle handler would still pass. To see what your own tests check, empty one handler at a time and run them. One has to fail.
- **Size.** The longest of the 32 containers in the templates has 57 lines, and in React 37. Past 60, take the extra lines to the table under Three jobs.

## Common Mistakes

### 1. A rule inside an event handler
**Mistake:** Checking the change in the container, because the list is already there.

```jsx
// ❌ BAD: todoData holds what the filter shows, not every todo
onTodoCreate: (text) => {
  const name = text.trim();
  if (todoData.todoItems.some((todo) => todo.text === name)) return;
  dispatch(createTodo(name));
},
```

```js
// ✅ GOOD: the container reports the event, and todo.reducer.js decides
case CREATE_TODO: {
  const text = action.payload.text.trim();
  if (state.todoItems.some((todo) => todo.text === text)) return state;
  // ... add a todo with this text
}
```

**Why it matters:** We ran the first version with "milk" completed and the filter on Active. The second "milk" was added, because the first was not in the container's list. The reducer version refused it. A rule in a handler also guards a single form. The next way to add a todo, such as an import, goes around it.

### 2. A little markup around the organism
**Mistake:** Adding the heading to the file that was named in the request.

```jsx
// ❌ BAD: a wrapper and a heading that no story shows
return (
  <section className="card">
    <h2>Todos ({todoData.todoItems.length})</h2>
    <TodoList todoData={todoData} events={events} />
  </section>
);
```

```jsx
// ✅ GOOD: TodoList draws its own heading from the data it already has
return <TodoList todoData={todoData} events={events} />;
```

**Why it matters:** The organism's story now shows less than the user sees, so a visual review approves something that does not exist. The heading also says 0 while the list is loading. The organism handles that state, and the container never looked at it.

### 3. One container for the page
**Mistake:** Selecting everything once at the top and passing it out.

```jsx
// ❌ BAD: every change to the state redraws every section
export default function HomePageContainer() {
  const state = useStore();
  // ... three data objects and three events objects
  return (
    <Layout>
      <SiteHeader headerData={headerData} events={headerEvents} />
      <TodoList todoData={todoData} events={todoEvents} />
      <TodoFilters filtersData={state.filters} events={filterEvents} />
    </Layout>
  );
}
```

```jsx
// ✅ GOOD: the page places sections, and each one selects for itself
// templates/chota-react-zustand/src/pages/index.jsx
// ...
    <Layout>
      <SiteHeaderContainer />
      <TodoListContainer />
      <TodoFiltersContainer />
    </Layout>
```

**Why it matters:** We changed the theme ten times in both versions of the Zustand template. With one container, all three sections rendered again each time. With three, only the header did. The other cost appears in review: every feature on the page now edits the same file.

### 4. A test that mocks the store away
**Mistake:** Replacing the hooks so that the container renders without a provider.

```jsx
// ❌ BAD: no action reaches a reducer, so no handler is checked
vi.mock("react-redux", async (importOriginal) => ({
  ...(await importOriginal()),
  useDispatch: () => vi.fn(),
  useSelector: (selector) => selector(mockState),
}));

it("renders the todos", () => {
  render(<TodoListContainer />);
  expect(screen.getByText("Test todo")).toBeInTheDocument();
});
```

```jsx
// ✅ GOOD: a click goes in, a new state comes out
// templates/chota-react-redux/src/containers/TodoListContainer.test.jsx
// ...
  it('Handles todo toggle event', () => {
    const store = createTestStore(defaultState);
    render(
      <Provider store={store}>
        <TodoListContainer />
      </Provider>,
    );
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    const state = store.getState();
    expect(state.todo.todoItems[0].completed).toBe(true);
  });
```

**Why it matters:** Wiring is all a container has, and the mock removes it. `chota-react-saga` tests `TodoListContainer` in the first way today. We emptied all five of its handlers, and the four tests still passed. The same edit fails five of the thirteen tests in `chota-react-redux`.

## Quick Quiz

{% include quiz.html id="container-1"
   question="A user may have at most 20 open todos. Where should an agent put the check?"
   options="A|In <code>onTodoCreate</code>, where the list and <code>dispatch</code> are both available;;B|In <code>AddTodoForm</code>, before it reports the text;;C|Where the create action is handled;;D|In the page, so that every section can use the result"
   correct="C"
   explanation="The reducer or the operation sees every todo and every way of adding one. The container sees the filtered list, and the form sees only its own text." %}

{% include quiz.html id="container-2"
   question="A pull request deletes <code>TodoListContainer</code> and calls a new <code>useTodoList()</code> hook inside <code>TodoList</code>. What has changed?"
   options="A|Nothing important, since hooks replaced the container pattern years ago;;B|<code>TodoList</code> is the container now, and it needs a store to be drawn;;C|The wiring can no longer be shared with other components"
   correct="B"
   explanation="The hook holds the wiring, and whoever calls it is connected to the store. Keep the hook if it helps, and call it from a container." %}

{% include quiz.html id="container-3"
   question="The cart slice and the <code>Cart</code> organism exist. What do you give an agent that has to write <code>CartContainer</code>?"
   options="A|The organism, the selectors and the action creators;;B|The design of the cart, so that the result matches it;;C|The reducer, the operations and the API client, because they show how the cart is loaded and saved"
   correct="A"
   explanation="The container joins the names on both sides, so it needs both lists of names. The design and the request code answer questions that this file must not ask." %}

{% include quiz.html id="container-4"
   question="All container tests pass. What is the quickest way to learn whether they check the wiring?"
   options="A|Look at the coverage report for <code>src/containers</code>;;B|Add a snapshot of what each container renders;;C|Render each one a second time with an empty store;;D|Empty one event handler and run them again"
   correct="D"
   explanation="A handler counts as covered when a test runs it, even if nobody looks at the result. If no test fails without the handler, no test was watching it." %}

{% include quiz.html id="container-5"
   question="A new statistics section needs the same todos as the list. Both containers dispatch the first load when they mount. What do you change?"
   options="A|Add a <code>useRef</code> flag to each container;;B|Dispatch the load once, in the page;;C|Let <code>TodoListContainer</code> render the statistics too, since it has the todos"
   correct="B"
   explanation="The data now belongs to the screen and not to one section, so the page asks for it. A flag in each container cannot see the other one, and a shared container ties two sections together." %}

## References

- [Writing Tests: connected components](https://redux.js.org/usage/writing-tests#integration-testing-connected-components-and-redux-logic), Redux documentation, updated November 2026: test with a real store, and why not to mock the hooks
- [Connect More Components to Read Data from the Store](https://redux.js.org/style-guide/#connect-more-components-to-read-data-from-the-store), Redux style guide, updated September 2026
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components), Next.js, updated November 2026: passing data across the server boundary
- [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks), React documentation: a hook shares logic, not state
- [Organism](../ui/organism.html): what the container feeds
- [Page](page.html): what places it
