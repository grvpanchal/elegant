---
title: State Basics
layout: doc
slug: state
reviewed: 2026-12-24
---

# State Basics

> - Every changing value has one owner: a component, the URL, the store or the server
> - What you can compute is not state, so it is never stored
> - The store is the fourth place to look, not the first

## Key Insight

State is any value that can change while the app runs, and each one needs a single owner: a component, the URL, the store or the server. The exception is a value you can compute from others: it is not stored as state, so it needs no owner. When two places hold the same fact, one of them falls behind, and that is the bug you end up chasing.

Choosing the owner takes one short question per value, and it has to happen before any code. Leave it to an agent and a new value goes where the last one went. In a Redux repository that means another slice field, whatever the value is.

## Detailed Description

A todo app already has every kind of state. The words in the input belong to the input. The list belongs to the server that saves it. The chosen filter could belong to the address bar. The number of open todos belongs to nobody, because you can count them.

### Four homes, and one that is nowhere

| Kind | Home | Lasts until | In the React templates |
| --- | --- | --- | --- |
| Local | One component | It unmounts | `inputValue` in `AddTodoForm` |
| Shared | A slice in `src/state` | The page reloads | `config.theme`, `filters` |
| Server | A slice or a query cache, as a copy | The next fetch | `todoItems` in `chota-react-saga` |
| URL | The path or search params | The address changes | None yet |
| Derived | Nowhere | The next render | The visible todos |

The name of a field does not tell you its kind. In `chota-react-redux`, `todoItems` has no API behind it: the store owns the list and a reload empties it. In `chota-react-saga` the same field is filled from `utils/api.js`, so the slice only holds a copy. That is why the saga version has to use `isContentLoading`, `isActionLoading` and `error`, and the plain Redux version never sets them.

### Ask in this order

Take the first yes and stop.

1. **Can you compute it from props or other state?** Then compute it.
2. **Does the server own it?** Keep one copy, with its loading and error state. See [Ajax](ajax.html).
3. **Should a reload, a shared link or the Back button bring it back?** Put it in the URL. See [Router](../server/router.html).
4. **Do several [containers](../server/container.html) need it?** Give it a slice in the [store](store.html).
5. **None of these?** Keep it in the component that uses it, or in the closest parent when two siblings share it.

The order matters. API data is usually needed in several places, so if you ask about sharing first, every response looks like shared state and nobody asks how old it is.

The templates bend question 4 once. `currentTodoItem`, the todo being edited, is used under one container only. It sits in the slice, where the action that saves or deletes a todo can clear it in the same step.

Some values must outlive a reload but do not belong in a link. The theme is one. Keep its owner in the store and save a copy with [middleware](middleware.html). The templates do not do this, so their theme goes back to light on every reload.

### Store the smallest fact

Once a value has a home, store as little of it as you can.

- **An id, not a copy.** `currentTodoItem` holds the whole todo. Click edit on "bread", then tick it as done: `todoItems` says it is completed and `currentTodoItem` still says it is not. Nothing reads the second one today. The first feature that does will be wrong.
- **One value for one choice.** The `filters` slice keeps a `selected` flag on each of its three entries. Dispatch an id that does not exist and all three turn false. A single `selectedId` cannot disagree with itself.
- **Each entity once.** When the same user appears in posts and in comments, store users by id and refer to them. [Normalise your API responses](/blog/normalize-your-api-responses.html) shows how.

Wherever the value lives, replace it instead of changing it in place. React and Redux compare references, so a changed field on the same object goes unnoticed. The [reducer](reducer.html) doc covers that rule.

### Moving a value is cheap if the boundary holds

In the templates nothing under `src/ui` knows where a value lives. An organism receives plain data and an `events` object, so a value can move from the store to the URL while the interface stays as it is. The second example below does exactly that.

React context does not add another home. It carries a value that lives somewhere else. `AtomicProvider` selects the theme from the store and hands it down through context, so an [atom](../ui/atom.html) can read the theme without knowing that a store exists.

### What an agent gets wrong here

Ask for "state for the delete dialog" and the phrase matches a folder called `src/state`. The result is a tidy field, a type, an action, a reducer case and a selector for a boolean that one component reads. Every file follows the repository's conventions, so the review has nothing to point at except the decision itself.

The other habit is keeping copies in step. Asked to show a filtered list, an agent will often keep the filtered list in state too and add an effect that refreshes it. The code looks careful. The effect is there only because the value was stored twice.

## Code Examples

### Basic Example: three decisions in one feature

This is the add and edit form in `chota-react-redux`. The slice holds what the app has to agree on.

```js
// templates/chota-react-redux/src/state/todo/todo.initial.js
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
```

The letters being typed are not in it. They stay in the molecule, and only the finished text goes up.

```jsx
// templates/chota-react-redux/src/ui/molecules/AddTodoForm/AddTodoForm.component.jsx
// ...
const [inputValue, setInputValue] = useState(todoValue || '');
// ...
if(todoValue) {
  onTodoUpdate(inputValue);
} else {
  onTodoAdd(inputValue);
}
setInputValue('');
```

There is no `isEditing` flag either. The organism works out the button's label from what the slice already says.

{% raw %}
```jsx
// templates/chota-react-redux/src/ui/organisms/TodoList/TodoList.component.jsx
// ...
buttonInfo={{
  label: todoData.currentTodoItem.text ? "Save" : "Add",
  variant: "primary",
}}
```
{% endraw %}

One feature, three answers: shared, local, derived. A stored `isEditing` would need setting on edit and clearing on save and on delete, and one forgotten case leaves a "Save" button on an empty form.

### Practical Example: move the filter to the URL

In every template a reload puts the filter back to "All". If your users share filtered views, [the URL is the better home](/blog/the-url-is-state-too.html). This is not template code: it is the same container with React Router's `useSearchParams`. The React templates built with Vite have no router, so install `react-router` and wrap the app in one first.

```jsx
// containers/TodoFiltersContainer.jsx, with the filter in the URL
import { useSearchParams } from "react-router";
import { SHOW_ACTIVE, SHOW_ALL, SHOW_COMPLETED } from "../state/filters/filters.type";
import TodoFilters from "../ui/organisms/TodoFilters/TodoFilters.component";

const FILTERS = [
  { id: SHOW_ALL, label: "All" },
  { id: SHOW_COMPLETED, label: "Completed" },
  { id: SHOW_ACTIVE, label: "Active" },
];

// TodoListContainer calls this too, so both read the same value.
export function useTodoFilter() {
  const [params, setParams] = useSearchParams();
  const wanted = params.get("show");
  const selectedId = FILTERS.some(({ id }) => id === wanted) ? wanted : SHOW_ALL;

  const selectFilter = (id) =>
    setParams((prev) => {
      prev.set("show", id);
      return prev;
    });

  return [selectedId, selectFilter];
}

export default function TodoFiltersContainer() {
  const [selectedId, selectFilter] = useTodoFilter();
  const filtersData = FILTERS.map((filter) => ({
    ...filter,
    selected: filter.id === selectedId,
  }));
  const events = { onTodoFilterUpdate: selectFilter };

  return <TodoFilters filtersData={filtersData} events={events} />;
}
```

`TodoFilters` gets the same props as before, so it does not change. The `filters` reducer has to go, because leaving it would give the value two homes. Two details are easy to miss:

- **The URL is user input.** Anyone can type `?show=banana`, and `getVisibleTodos` throws on an unknown filter. The hook falls back to "All".
- **Search params are shared.** `setParams({ show: id })` would drop every other param on the page. The callback form keeps them.

## Context Engineering

The code shows where earlier values went. It does not show why, or how long the next one has to last. That part has to come from you, and it fits in a few lines.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/state/*/*.initial.js` | Everything the app already shares: 41 lines in `chota-react-redux` |
| `src/state/*/*.selectors.js` | What is already computed from it |
| [`state-state`](/skills/state-state/SKILL.md) skill | The questions, in order |
| Your list of new values, each with how long it must last | Only you know whether a filter should survive a reload |

**Leave out** the reducers, the sagas and the store setup until that list is agreed. They show in detail how to add a field to the store, which makes the store the easy answer to a question nobody has asked yet. Bring them in afterwards, for the values that did land there.

### A rule worth writing down

```markdown
## Where a value lives: take the first yes
1. Computable from props or other state: compute it, do not store it.
2. Owned by the server: one copy, in a slice or a query cache, never both.
3. Must survive a reload, a shared link or Back: URL search params.
4. Needed by several containers: a slice in src/state.
5. Anything else: local state in the component that uses it.
- Point to an entity by id. Do not keep a second copy of it.
- No effect or watcher whose only job is to copy props or state into state.
- Before writing code, list each new value with its home.
```

### How to check the result

- **Local state.** `grep -rn "useState(" src/ui --include='*.component.jsx'` prints two lines in `chota-react-redux`: the draft in `AddTodoForm` and the visibility of an `Alert`. Each new line should be a value that no other component needs.
- **Stored results.** This prints nothing in `chota-react-redux`. Treat a hit as a question to ask, since "count" also matches "account":

  ```bash
  grep -rnEi "count|total|visible|filtered|sorted" src/state --include='*.initial.js'
  ```

- **One action, one change.** Toggle a todo in `chota-react-redux` and read the Diff tab in Redux DevTools: only `completed` on that item changes. A second changed field is a copy that needs a reason. The saga template has one, `previousStateTodoItems`, kept for rollback and then cleared.
- **Reload.** Pick a filter, switch the theme, type half a todo and reload. In the React templates all three are gone. Compare what came back with your list.

## Common Mistakes

### 1. A slice field for one component's business
**Mistake:** Putting a flag in the store because the request used the word "state".

```js
// ❌ BAD: one dialog reads this, and every row of the list shares it
const todoState = {
  todoItems: [],
  isDeleteDialogOpen: false,
  // plus a type, an action, a reducer case and a selector
};
```

```jsx
// ✅ GOOD: the component that shows the dialog owns it
const [pendingDeleteId, setPendingDeleteId] = useState(null);

<ConfirmDialog
  isOpen={pendingDeleteId !== null}
  onConfirm={() => {
    onTodoDelete(pendingDeleteId);
    setPendingDeleteId(null);
  }}
  onCancel={() => setPendingDeleteId(null)}
/>
```

**Why it matters:** Stored globally, the dialog stays open when the user leaves the page and comes back, because nothing unmounts a slice. The flag also cannot say which todo is meant. The local id answers both questions, and deleting the component deletes its state.

### 2. An effect that keeps a copy in step
**Mistake:** Storing a result, then adding code to refresh it.

```jsx
// ❌ BAD: visible is a second copy of todos, one render late
const [visible, setVisible] = useState([]);

useEffect(() => {
  setVisible(todos.filter((todo) => !todo.completed));
}, [todos]);
```

```jsx
// ✅ GOOD: computed while rendering, so it cannot disagree
const visible = todos.filter((todo) => !todo.completed);
```

**Why it matters:** The first version renders the old list, then renders again with the new one. In a slice the same mistake is a `remaining` field that every reducer case has to remember. Compute it in a [selector](selectors.html), and memoise it there if it is slow.

### 3. One entity in two caches
**Mistake:** Fetching with a query library, then copying the response into the store so that "everyone can use it".

```jsx
// ❌ BAD: tick a todo in the slice, and the query still says it is open
const { data } = useQuery({ queryKey: ["todos"], queryFn: fetchTodos });

useEffect(() => {
  if (data) dispatch(readTodoSuccess(data));
}, [data, dispatch]);
```

```jsx
// ✅ GOOD: any container asks the same cache for the same key
const { data: todos = [], isPending, error } = useQuery({
  queryKey: ["todos"],
  queryFn: fetchTodos,
});
```

**Why it matters:** This is what you get when a repository holds both patterns and nobody said which one owns todos. A slice is a fine cache, and the saga template uses one. So is a query library. Pick one per entity and write it down. [Server state is not client state](/blog/server-state-is-not-client-state.html) explains what a cache owes you.

### 4. A prop copied into state
**Mistake:** Seeding a draft from a prop and using an effect to notice when the prop changes.

```jsx
// ❌ BAD: the effect runs when the text changes, not when the todo changes
const [inputValue, setInputValue] = useState(todoValue);
useEffect(() => setInputValue(todoValue), [todoValue]);
```

```jsx
// ✅ GOOD: another todo is another form, so its draft starts fresh
<AddTodoForm key={currentTodoItem.id} todoValue={currentTodoItem.text} />

// inside AddTodoForm, no effect
const [inputValue, setInputValue] = useState(todoValue);
```

**Why it matters:** The React templates carry the bad version. Take two todos called "milk". Edit the first, type "milk, 2 litres", then click edit on the second without saving. The text did not change, so the effect does not run, and Save writes the first draft to the second todo. If `AddTodoForm` is the example you give an agent, fix this line first.

## Quick Quiz

{% include quiz.html id="state-1"
   question="People want to send a colleague a product list in the order they sorted it. Where does the sort order live?"
   options="A|In a slice, because the list and the toolbar both need it;;B|In the URL search params;;C|In localStorage, so that it survives a reload;;D|In the list component"
   correct="B"
   explanation="A colleague only receives the address. A slice and localStorage both stay in the sender's browser. That two components need the value is true, but it comes later in the order of questions." %}

{% include quiz.html id="state-2"
   question="The header must show how many todos are left. What do you add to the todo slice?"
   options="A|A <code>remaining</code> field, updated in every reducer case;;B|A <code>remaining</code> field, set by an effect when the list changes;;C|Nothing;;D|A second list that holds only the open todos"
   correct="C"
   explanation="The slice already holds the todos, so the number can be counted in a selector. Each of the other answers is a copy that somebody has to keep in step." %}

{% include quiz.html id="state-3"
   question="Your app loads the user with a query library. An agent adds a <code>user</code> slice, filled from an effect, so that the header can read it too. What do you ask for?"
   options="A|Remove the slice and use the same query in the header;;B|Keep the slice, since two components need the user;;C|Keep both, and refresh the slice after each mutation;;D|Move the copy from the slice into a React context"
   correct="A"
   explanation="The server owns the user and the query cache already holds the one copy. Two components asking for the same key get the same data. Context would only be another way to deliver a second copy." %}

{% include quiz.html id="state-4"
   question="You ask an agent to plan where the values of a new feature live. Which context helps most at that point?"
   options="A|The reducers and sagas of the most similar feature, as a pattern to follow;;B|The store setup and its middleware;;C|The documentation of the state library in your <code>package.json</code>;;D|The initial state files, and how long each new value must last"
   correct="D"
   explanation="The initial state shows what the app already shares, and the lifetime decides between component, URL and store. Reducers and setup show how to use the store, which suggests an answer before the question is asked." %}

{% include quiz.html id="state-5"
   question="A diff adds <code>isFilterPanelOpen</code> to the config slice. Only the panel reads it, and nobody asked for it to be remembered. What is the most useful review comment?"
   options="A|Move it into the panel;;B|Read it through a selector, so the panel does not know the shape;;C|Rename it to match the other flags in the slice;;D|Save it to localStorage, so the panel stays as the user left it"
   correct="A"
   explanation="One reader and no need to outlive the panel means local state. A selector and a better name improve code that should not be there, and saving it adds a requirement nobody stated." %}

## References

- [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure), React documentation: redundant, duplicated and contradictory state, with fixes
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect), React documentation
- [Redux Style Guide](https://redux.js.org/style-guide/), Redux documentation, updated September 2026: see "Evaluate Where Each Piece of State Should Live" and "Keep State Minimal"
- [useSearchParams](https://reactrouter.com/api/hooks/useSearchParams), React Router documentation
- [React State Management in 2025: What You Actually Need](https://www.developerway.com/posts/react-state-management-2025), Nadia Makarevich, September 2025: remote, URL, local and shared state taken one at a time
- [Your URL Is Your State](https://alfy.blog/2025/10/31/your-url-is-your-state.html), Ahmad Alfy, October 2025
- [Store](store.html): what happens to the values that do belong there
- [Selectors](selectors.html): where the computed ones live
