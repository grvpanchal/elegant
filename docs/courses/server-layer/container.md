---
title: "Containers: where data meets the UI"
layout: lesson
course: server-layer
slug: container
term: server/container
skill: server-container
practice: presentational-vs-container
description: "Keep store reads and dispatches in a thin container, with no rules or markup, so every component an agent writes below it stays props in, events out."
insight: "A container translates between the store and the screen: it selects data, turns events into actions and draws nothing, and the component it renders knows only props. When an agent puts a fetch and a page of JSX in one file, it has written a component nobody can reuse, test or put in Storybook."
---

## The split, as the templates ship it

Every `chota-*` template has a `src/containers` folder, and the files in it are
short. `templates/chota-react-redux/src/containers/TodoListContainer.jsx` reads
two values with `useSelector` — the selected filter, and the visible todos from
`getVisibleTodos` — wraps five dispatches in an `events` object, and returns one
line: `<TodoList todoData={todoData} events={events} />`. The Vue version,
`templates/chota-vue-pinia/src/containers/TodoListContainer.vue`, swaps the
selectors for two Pinia stores and keeps exactly the same `todoData` + `events`
hand-off. The `TodoList` organism underneath never imports the store.

State flows container to organism, in that direction only. The page above them,
`src/pages/index.jsx` in the React template, does even less: it places
`SiteHeaderContainer`, `TodoListContainer` and `TodoFiltersContainer` inside the
`Layout` template.

That is the whole definition. A container turns state into props, turns events
into actions and asks for the first load. The request itself lives in an
operation, and the rules live in the reducer. A presentational component renders
the props it is given, including the loading, error and empty states, and calls
back when the user does something.

## What an agent gets wrong

Ask an agent for "a user list page" and it will often put a `useEffect` calling
`fetch` beside eighty lines of JSX. Once the split exists, look for the four
mistakes the [Container doc]({{ '/server/container.html' | relative_url }}) names:

- **A rule inside an event handler.** The container sees only what the filter
  shows, so a duplicate check there misses the hidden todos.
- **A little markup around the organism.** The heading is on the screen and
  missing from the story.
- **One container for the page.** Every change redraws every section.
- **A test that mocks the store away.** Wiring is all a container has, and the
  mock removes it.

The skill adds that a container carries no styling, and that logic duplicated
across similar containers is extracted into a custom hook instead of copied. A
hook such as `useTodoList()` does not replace the container: whichever component
calls it is the container, so never call it from the organism.

## Brief it, then review it

```text
Create UserListContainer in src/containers. It reads users and the
request status from the store, dispatches the load on mount, and
renders the UserList organism with two props: userData (items,
isLoading, error) and events (onUserSelect). UserList must not
import the store or call fetch.
```

Then check what came back:

1. Does any file under `src/ui/` import from `src/state/` or call `fetch`? That
   is a container in disguise.
2. Does the container return a single presentational component, with no HTML
   tag or class name of its own?
3. Are the loading and error flags passed down as data, and drawn by the
   organism?
4. Does the name carry the `Container` suffix, and could the presentational
   component render in Storybook from hardcoded props alone?
