---
title: Page
layout: doc
slug: page
reviewed: 2026-12-24
---

# Page

> - One file per URL pattern: a template, its containers and a title
> - The only component that reads the path parameters
> - Says what happens when the address points at nothing

## Key Insight

A page is the component behind one URL: it picks a template, puts a container in each region and gives the document its title. It holds no state and no rules of its own. The home page in the React templates is four imports and four elements.

What a page does own is everything that is true of the address: which parameter it carries, what the browser tab says, and what the visitor gets when that address points at nothing. A request for "a page that shows one todo" mentions none of the three. Leave them out and an agent hands you a page that works for the first todo you open.

## Detailed Description

### Where the boundary sits

Pages live in `src/pages/` in the React, Angular and Stencil templates, in `src/views/` in `chota-wc-saga`, and in `src/app/` in `shadcn-next-zustand`, where the folder is the URL. The Vue template has one URL and no pages folder, so `App.vue` is the page and the shell at once.

- **A page may import** one [template](../ui/template.html), any number of [containers](container.html), and the router's hooks.
- **It may not import** organisms, actions, selectors or the API client. Those stay behind a container.

The [router](router.html) decides which page an address gets. The [app shell](app-shell.html) holds what every address needs, and the templates show how easily that line blurs. `ConfigContainer` applies the theme and draws nothing. React and Angular mount it in the shell. Vue, Lit and Stencil place it in the page, which is fine for one URL. Move it up before you add a second, or every new page has to remember it.

In Atomic Design a page means something slightly different: a template filled with [real content](https://atomicdesign.bradfrost.com/chapter-2/#pages), to see whether the design holds with one item in the cart and with ten. Keep that idea for tests and stories. In this repository a page is the file behind a URL.

### One file, many addresses

`/todos/:todoId` is one page and a thousand addresses. The page reads the id and hands it to a container as a plain prop. A container that calls `useParams` itself works only on routes that happen to use the same parameter name. The query string is different: a filter container may read its own `?show=`, because that works at any address.

Two facts about that id are easy to miss:

- **It is a string.** The Redux, RTK and Angular templates number their todos, so a strict comparison with the parameter finds nothing. Convert it in the page.
- **It changes under a page that stays mounted.** Follow a link from `/todos/1` to `/todos/2` and React Router, [Vue Router](https://router.vuejs.org/guide/essentials/dynamic-matching.html#Reacting-to-Params-Changes) and Angular all keep the same component instance. Code that ran on mount does not run again.

### Who starts the loading

| Data | Who asks for it |
| --- | --- |
| Decides whether the page exists, or what it is called | The server page or the route's loader. Without either, the main container |
| Fills one region | The container in that region |
| Needed at every address | The app shell |

The templates never meet the first row, because a todo list always exists. In seven of them `TodoListContainer` asks for the todos as it starts. Redux and RTK keep theirs in memory. Angular is the exception to the import rule above: `HomePage` dispatches `loadTodosRequest` itself, so `TodoListContainer` stays empty on any other page that forgets to.

On a server the page can wait for data before it answers. Let it wait for that first record only. Every further `await` at the top of a page holds back all the regions for the sake of one.

### The title

Every template sets one static `<title>`: in its [index file](index-file.html), or in `src/app/layout.jsx` for Next.js. With a second page that stops being enough, because history, bookmarks and tabs all show the same words. A title that describes the page is a [WCAG Level A](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) requirement.

In React 19 you render `<title>` anywhere and React moves it to the head, in front of the static one. Angular takes a `title` on the route, and Next.js a `metadata` export. If the title needs loaded data, a client-rendered page does not have it. Place a small container that renders the title and nothing else.

### When nothing is there

"Not found" is an answer the page gives, and it is easy to confuse with two others: not loaded yet, and failed to load. On a server it is also a status code. Next.js can send a 404 only until the response starts. A `loading.js` beside the page starts it early, so a missing record then gets a 200 with a `noindex` tag.

The Angular template sends every unknown path to the home page. That suits a demo. In a product it hides broken links from you and from the visitor.

### What an agent gets wrong here

"Add a page that shows one todo" puts a route, a request and a screen in one sentence, so all three tend to land in one file. The page works. It also ignores the store, the header container and the row that already exist.

The same sentence hides a decision. Only the Angular and Next.js templates have a router. In the other React ones `App.jsx` renders `HomePage` directly, so the second page brings a dependency with it. Choose that yourself, before you ask for the page.

## Code Examples

### Basic Example: the home page across frameworks

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-saga/src/pages/index.jsx
import SiteHeaderContainer from "../containers/SiteHeaderContainer";
import TodoFiltersContainer from "../containers/TodoFiltersContainer";
import TodoListContainer from "../containers/TodoListContainer";
import Layout from "../ui/templates/Layout/Layout.component";
export default function HomePage() {
  return (
    <Layout>
      <SiteHeaderContainer />
      <TodoListContainer />
      <TodoFiltersContainer />
    </Layout>
  );
}
```

Angular
```html
<!-- templates/chota-angular-ngrx/src/pages/HomePage.component.html -->
<app-layout>
  <app-site-header-container></app-site-header-container>
  <app-todo-list-container></app-todo-list-container>
  <app-todo-filters-container></app-todo-filters-container>
</app-layout>
```

```ts
// templates/chota-angular-ngrx/src/pages/HomePage.component.ts
// ... imports and @Component
export default class HomePageComponent implements OnInit {
  constructor(private store: Store<AppState>) {}

  ngOnInit() {
    this.store.dispatch(loadTodosRequest());
  }
}
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/App.vue -->
<template>
  <Layout>
    <config-container />
    <site-header-container />
    <todo-list-container />
    <todo-filters-container />
  </Layout>
</template>
```

Web Components
```tsx
// templates/stencil-wc-saga/src/pages/todo-page.tsx
import { Component, h } from '@stencil/core';

@Component({ tag: 'todo-page' })
export class TodoPage {
  render() {
    return (
      <app-layout>
        <config-container></config-container>
        <site-header-container slot="header"></site-header-container>
        <todo-list-container></todo-list-container>
        <todo-filters-container></todo-filters-container>
      </app-layout>
    );
  }
}
```

{::nomarkdown}</div>{:/}

Each one reads as a table of contents. No page passes data to a container, because nothing in this address says which data. The next example is the first page where the address does.

### Practical Example: a second page, for one todo

The route is `/todos/:todoId`, with React Router 8. The page reads the address once and places three containers.

```jsx
// TodoPage.jsx, a new page
import { useParams } from "react-router";
import Layout from "../ui/templates/Layout/Layout.component";
import SiteHeaderContainer from "../containers/SiteHeaderContainer";
import TodoDetailContainer from "../containers/TodoDetailContainer";
import TodoTitleContainer from "../containers/TodoTitleContainer";

export default function TodoPage() {
  const { todoId } = useParams();
  return (
    <Layout>
      <TodoTitleContainer todoId={todoId} />
      <SiteHeaderContainer />
      <TodoDetailContainer key={todoId} todoId={todoId} />
    </Layout>
  );
}
```

```jsx
// TodoTitleContainer.jsx: selects the todo, renders only a title
// ... imports
export default function TodoTitleContainer({ todoId }) {
  const todo = useSelector((state) => getTodoById(state.todo, todoId));
  return <title>{todo ? `${todo.text} | Todo App` : "Todo App"}</title>;
}
```

The `key` makes the second todo a new container, with a fresh mount and empty local state. In a test for this page, text typed into a field on `/todos/1` was still there on `/todos/2` without it.

`getTodoById` is a new selector, not one the templates ship. The id stays a string here, which suits the string ids in `chota-react-saga`. In Redux and RTK, convert it with `Number(todoId)` in the page before you pass it down.

### Advanced Example: the same page on a server

In Next.js 16 the page can load the record before it answers, so the title and the 404 move into it. It calls `fetchTodo` itself, which a client-rendered page would leave to a container.

```tsx
// app/todos/[id]/page.tsx
import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
// ... Layout, containers and fetchTodo

const getTodo = cache(fetchTodo); // one request for both functions below

export async function generateMetadata(
  { params }: PageProps<"/todos/[id]">
): Promise<Metadata> {
  const todo = await getTodo((await params).id);
  return { title: todo?.text ?? "Todo not found" };
}

export default async function TodoPage({ params }: PageProps<"/todos/[id]">) {
  const todo = await getTodo((await params).id);
  if (!todo) notFound();
  return (
    <Layout>
      <SiteHeaderContainer />
      <TodoDetailContainer initialTodo={todo} />
    </Layout>
  );
}
```

`params` is a promise. `PageProps` is a global type that Next.js generates from your routes, so a wrong parameter name fails the build. When that work runs, per request or at build time, is the subject of [SSR](ssr.html) and [SSG](ssg.html).

## Context Engineering

A page is quick to write and quick to specify. The specification is the part that is missing, because an agent can read what a page looks like from its sibling and cannot read what your address means.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| A brief: path, title, template, containers, what a missing record shows | None of it is in the repository |
| `src/pages/index.jsx` | Shows how little a page contains |
| The route table, `src/app/app.routes.ts` in Angular | A page without a route is dead code |
| Output of `ls src/containers` | Names to place, so that nothing is written twice |
| [`server-page`](/skills/server-page/SKILL.md) skill | The boundary, loaded when a file under `pages/` is open |

**Leave out** the organisms, the reducers and the API client. A page places containers by name, and showing it their insides invites the work to move up into the page. If the request comes with a mock-up of the whole screen, translate it into a list of containers first.

### A rule worth writing down

```markdown
## Pages (src/pages)
- One file per URL pattern. Add its route in the same change.
- Import one template, containers and router hooks. Nothing else.
- No useState, useEffect, useSelector, useDispatch or fetch in a page.
- Only the page reads path parameters. It passes them down as props.
- A container that receives an id also gets key={id}.
- Every page sets its own title, as one string.
- A server page awaits only the record that decides its title or its 404.
- What every page needs goes in App.jsx, not in a page.
```

### How to check the result

- **No logic.** This prints nothing in all the React templates that have `src/pages`:

  ```bash
  grep -rnE "use(State|Effect|Selector|Dispatch)|fetch\(" src/pages
  ```

- **Journeys.** `npx vitest run src/pages` in `stencil-wc-saga` passes with 3 tests: edit a todo, filter the list, switch the theme. Ask for tests like these. Four of the six in Angular's `HomePage` spec only assert that a child element is present, which repeats the page file.
- **The second address.** Start at `/todos/1` and follow a link to `/todos/2`. The title, the content and the request must all change. Reloading does not test this.
- **The missing address.** On a server-rendered page, `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/todos/nope` must print 404.

## Common Mistakes

### 1. The page that does everything
**Mistake:** Request, loading state and markup are written where the address is read.

```jsx
// ❌ BAD: a second copy of a todo the store already has
export default function TodoPage() {
  const { todoId } = useParams();
  const [todo, setTodo] = useState(null);

  useEffect(() => {
    fetch(`/api/todos/${todoId}`)
      .then((res) => res.json())
      .then(setTodo);
  }, [todoId]);

  if (!todo) return <p>Loading</p>;
  return <h1>{todo.text}</h1>;
}
```

```jsx
// ✅ GOOD: the page translates an address into props
export default function TodoPage() {
  const { todoId } = useParams();
  return (
    <Layout>
      <TodoTitleContainer todoId={todoId} />
      <SiteHeaderContainer />
      <TodoDetailContainer key={todoId} todoId={todoId} />
    </Layout>
  );
}
```

**Why it matters:** Add a rename to this page and the list still shows the old text. Logic in a page also outlives its reason. In `chota-wc-saga`, `todo-view.js` renders five elements. Until December 2026 it also carried a store subscription and six handlers from an earlier version. Nothing on the screen used them, and they talked to a second store that no container knew. An agent given such a file as an example is likely to copy all of it.

### 2. Loading once for an address that changes
**Mistake:** The home page's load-on-init is copied to a page with a parameter.

```ts
// ❌ BAD: runs for the first id only
export default class TodoPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private store = inject(Store);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.store.dispatch(loadTodoRequest({ id }));
  }
}
```

```ts
// ✅ GOOD: the page passes the id on, and the container's action follows it
@Component({
  // ...
  template: `<app-todo-detail-container [todoId]="id()" />`,
})
export default class TodoPageComponent {
  // Filled from the route by withComponentInputBinding()
  readonly id = input.required({ transform: numberAttribute });
}

export default class TodoDetailContainerComponent {
  readonly todoId = input.required<number>();

  constructor(store: Store) {
    store.dispatch(() => loadTodoRequest({ id: this.todoId() }));
  }
}
```

**Why it matters:** The address bar says 2 and the screen shows 1. A reviewer who pastes each URL into the browser sees two correct pages, because a fresh load always reads the current id. Given a function, NgRx dispatches again each time a signal inside it changes.

### 3. A title written like any other text
**Mistake:** Mixing words and braces inside `<title>`, as you would in a heading.

```jsx
// ❌ BAD: two children, so the tab has no title at all
<title>{todo.text} | Todo App</title>
```

```jsx
// ✅ GOOD: one string
<title>{`${todo.text} | Todo App`}</title>
```

**Why it matters:** In a test for this page with React 19.3, the first version left `document.title` empty and the browser console stayed silent. React's documentation asks for a single string, and for a single `<title>` at a time. If a page and a container both render one, the head gets both.

### 4. Showing "not found" while still loading
**Mistake:** Treating an absent record as a missing one.

```jsx
// ❌ BAD: in the container, shown to everybody until the data arrives
if (!todo) return <NotFound />;
```

```jsx
// ✅ GOOD: say "not found" only after an answer
if (todo) return <TodoDetail todo={todo} events={events} />;
if (error) return <Alert variant="error" show message={error} />;
return hasLoaded ? <NotFound /> : <Skeleton height="24px" />;
```

**Why it matters:** The flash is short on a fast machine, so it gets past a demo. Most templates cannot tell the cases apart yet. Their initial state is `isContentLoading: false` with an empty list, and "loaded, nothing there" looks the same. `shadcn-next-zustand` starts with `true`, because the server answers before anybody has read the todos. Add a flag such as `hasLoaded`, set by the success action, before you build a page on an id.

## Quick Quiz

{% include quiz.html id="page-1"
   question="A server-rendered page for <code>/todos/:id</code> shows the todo and its comments. What should the page itself wait for?"
   options="A|Both, so that the content does not arrive in pieces;;B|Neither, because pages never load data;;C|The todo, because it decides the title and the 404;;D|The comments, because they take the longest"
   correct="C"
   explanation="The page has to know whether the address is valid before it answers. The comments fill one region, so they can load in that region and not hold back the rest." %}

{% include quiz.html id="page-2"
   question="You paste <code>/todos/1</code> and then <code>/todos/2</code> into the address bar. Both pages are right. Which bug can still be there?"
   options="A|The id is compared as a string;;B|The page keeps showing todo 1 when you follow a link to todo 2;;C|The page is missing from the route table"
   correct="B"
   explanation="Each paste is a fresh load, so code that runs on mount reads the right id. A link inside the app keeps the page mounted. The other two bugs would show at once." %}

{% include quiz.html id="page-3"
   question="An agent is about to add the page for one todo. Which file helps it least?"
   options="A|<code>TodoList.component.jsx</code>, the organism;;B|<code>src/pages/index.jsx</code>;;C|The route table;;D|A listing of <code>src/containers</code>"
   correct="A"
   explanation="A page never imports an organism, and its source suggests that it should. The sibling page, the routes and the names of the containers are what the new file is made of." %}

{% include quiz.html id="page-4"
   question="A page renders <code>&lt;title&gt;Todo {id}&lt;/title&gt;</code> in React 19 and the tab has no title. Why?"
   options="A|The title in <code>index.html</code> takes precedence over it;;B|Only the app shell may render a title;;C|The id is undefined during the first render;;D|The element gets two children, and it takes one string"
   correct="D"
   explanation="The word and the expression reach React as an array. A template literal makes them one string. The static title is not the cause: React puts its own in front of it." %}

{% include quiz.html id="page-5"
   question="In the Vue template, <code>ConfigContainer</code> sits in <code>App.vue</code> next to the header and the list. You split that file to add a second page. Where does it go?"
   options="A|In both pages, because each one needs the theme;;B|In the shell, above the pages;;C|In <code>Layout</code>, so that every page gets it"
   correct="B"
   explanation="It draws nothing and every address needs it, so it belongs to the shell. A copy in each page is one more thing to forget, and a layout must not know about the store." %}

## References

- [page.js](https://nextjs.org/docs/app/api-reference/file-conventions/page), Next.js documentation, updated December 2026: what a page receives, and the `PageProps` type
- [loading.js: status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading#status-codes), Next.js documentation, updated October 2026: when a missing page can still answer 404
- [`title` component](https://react.dev/reference/react-dom/components/title), React documentation: where React puts it, and why it needs one string
- [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), Google Search Central, updated March 2026: titles and "not found" in a client-rendered app
- [Define routes: page titles](https://angular.dev/guide/routing/define-routes#page-titles), Angular documentation
- [Atomic Design, chapter 2: Pages](https://atomicdesign.bradfrost.com/chapter-2/#pages), Brad Frost
- [Container](container.html): what the page places, and where the data work goes
- [Template](../ui/template.html): the regions a page fills
