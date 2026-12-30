---
title: Router
layout: doc
slug: router
reviewed: 2026-12-24
---

# Router

> - One table gives every page its address, and gives you a map of the application
> - The URL is state that people refresh, share and step back through
> - The first request for any address goes to the server, not to the router

## Key Insight

A router matches the address in the browser against a table of routes and draws the page that belongs to it, without loading a new document. The table is therefore the map of the application: every screen, its address and what it needs from the URL, in one short file. For an agent that has to add a screen, it is the best first file to open.

The address is also state. It is the one piece of state a user can edit, bookmark, send to a colleague and undo with the Back button. A screen that the table does not know has none of that. It works while you click through it, and a refresh takes it away.

## Detailed Description

### From a click to a page

1. The router catches the click on one of its links, so the browser does not request a document.
2. It changes the address with `history.pushState`.
3. It matches the new address against the table and reads out the variable parts. `/todos/42` fits `/todos/:todoId`, with the id `"42"`.
4. It draws the page in the **outlet**. What sits outside the outlet stays mounted, and the [store](../state/store.html) keeps its contents.

Back and Forward arrive as a `popstate` event. Your own call to `pushState` fires no event. Call it by hand and the address changes while the old page stays on the screen. Use the router's link for a place to go to. A plain `<a>` or `window.location` loads a new document and empties the store. Use `navigate` for what follows a finished action, such as a save.

Browsers now offer the Navigation API: one `navigate` event for links, forms, Back and code. All major browsers have had it since January 2026. It replaces the click handling, not the table.

### Where the router sits

Only two templates have a router: Angular, and `shadcn-next-zustand`, where the folders in `src/app` are the table. The others have a single page and draw it directly. That is right until a second screen arrives, or a state somebody wants to share.

- **The table** names components from `src/pages` and nothing deeper. A route that points at an organism has skipped the [page](page.html), the place where containers are put together.
- **A page** reads the parts of the path and hands them down as plain props.
- **A [container](container.html)** may read the query and may navigate.
- **`src/ui`** knows nothing about routes. An organism that calls `useParams()` needs a router in its story, and it can only be drawn at one address. The `Link` atom is the exception, because a [link](links.html) needs a real `href`.

### Which part of the address

[State](../state/state.html) helps you decide whether a value belongs in the URL. Then choose the part:

| Part | Holds | Example |
| --- | --- | --- |
| Path | Which thing is shown | `/todos/42` |
| Query | How it is shown | `?show=SHOW_ACTIVE` |
| Hash | A place on the page | `#comments` |
| History state | A note for this tab only | Where a Close button returns to |

The hash never reaches the server. History state is not visible, so a shared link arrives without it.

Then decide what Back should do. Push a new entry when the user would want to return to the view before. Replace the entry for everything else: each letter in a search box, a corrected address, a redirect.

### What a route decides besides its page

- **Frame.** Routes nested under a parent share its layout, which stays mounted between them. See [Template](../ui/template.html) and [App shell](app-shell.html).
- **Loading.** A user is on one route at a time, so this is the natural place to split the bundle. Load the landing page with the application and the rest on demand.
- **Data.** A router can fetch before it draws the page (a loader), or a container can ask once it is mounted, as in `chota-react-saga`. Choose one for the application.
- **Entry.** A guard sends people away from a page that is not for them. It runs in their browser, so they can switch it off. The API decides. See [Authentication](authentication.html).
- **Failure.** In React Router, a page that throws or does not load takes the menu down with it, unless you add an error screen.
- **Arrival.** The browser no longer moves scroll and focus for you. Every router has a setting for scroll. For focus, see [Links](links.html).

### The first request goes to the server

Refresh `/todos/42`, and the browser asks the host for that path before any router exists. Three things follow:

- **The host needs a fallback.** It must answer with `index.html` for a path that is not a file. GitHub Pages does not, so an unknown address under the [Angular demo](https://elegantfrontend.training/demos/chota-angular-ngrx/) gets a 404 from the server. For a typed address, the template's `**` route never runs.
- **The build needs an absolute base path.** The Vite templates ship with `base: './'`, and a refresh two levels down then shows a blank page. See [Index file](index-file.html).
- **The store is empty.** A detail page cannot count on the list having loaded its data. See [Page](page.html).

With the fallback in place, the host answers 200 for addresses that do not exist. Google calls that a soft 404 and suggests a `noindex` tag on the not-found page. See [SEO](seo.html).

### What an agent gets wrong here

**The old package.** React Router 8 came out in June 2026 without `react-router-dom`. Installing that name still works and gives you version 7. Years of examples import from it, so an agent that has not seen your `package.json` does the same, and keeps your application on the previous major version.

**The wrong `Link`.** The Chota templates have an atom called `Link`. It is an `<a href="#">` with `role="button"`, used for the filters. The router exports a `Link` too. Ask for "a link to the detail page" and the atom is the nearest match by name. It goes nowhere. [Links](links.html) shows how to make one out of the two.

## Code Examples

### Basic Example: the whole map in one file

This is the complete route table of the Angular template, and the outlet it draws into:

```ts
// templates/chota-angular-ngrx/src/app/app.routes.ts
import { Routes } from '@angular/router';
import HomePageComponent from '../pages/HomePage.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: '**', redirectTo: '' },
];
```

```ts
// templates/chota-angular-ngrx/src/app/app.component.ts
// ...
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ConfigContainerComponent],
  template: `
    <app-config-container></app-config-container>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}
```

`ConfigContainer` sits outside the outlet, so the theme survives every navigation. The `**` line sends an unknown address to the home page. With one screen that is harmless. With more it hides broken links from you and from the user.

### Practical Example: a second screen

The same table with a detail page, loaded on demand, and an honest answer for unknown addresses. These files are not in the templates:

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// routes.js, for react-router 8
import HomePage from "./pages";
import NotFoundPage from "./pages/NotFoundPage";

export const routes = [
  { path: "/", Component: HomePage },
  {
    path: "/todos/:todoId",
    lazy: async () => ({ Component: (await import("./pages/TodoPage")).default }),
  },
  { path: "*", Component: NotFoundPage },
];

// App.jsx, in place of the line that drew <HomePage />
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./routes";

const router = createBrowserRouter(routes);
const App = () => <RouterProvider router={router} />;
```

Angular
```ts
// app.routes.ts
export const routes: Routes = [
  { path: '', component: HomePageComponent },
  {
    path: 'todos/:todoId',
    loadComponent: () => import('../pages/TodoPage.component'),
  },
  { path: '**', component: NotFoundPageComponent },
];
```

Vue
```js
// router.js, for vue-router 5. main.ts calls app.use(router), App.vue draws <RouterView />
import { createRouter, createWebHistory } from 'vue-router'
import HomePage from './pages/HomePage.vue'
import NotFoundPage from './pages/NotFoundPage.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomePage },
    { path: '/todos/:todoId', component: () => import('./pages/TodoPage.vue') },
    { path: '/:pathMatch(.*)*', component: NotFoundPage },
  ],
})
```

{::nomarkdown}</div>{:/}

`todoId` arrives as text in all three. The unknown address keeps its URL, so the user can see and correct the typing error.

### Advanced Example: a group with one frame, one guard and one error screen

Routes nest, and the level at which you attach something decides what it covers:

```jsx
// routes.js: every route in this group needs a signed-in user
{
  middleware: [requireUser],
  Component: AccountLayout, // the side menu and an <Outlet />
  children: [
    {
      ErrorBoundary: RouteError, // one level down, so the menu stays
      children: [
        { path: "/settings", lazy: loadSettingsPage },
        { path: "/billing", lazy: loadBillingPage },
      ],
    },
  ],
}

// requireUser.js
import { redirect } from "react-router";

export async function requireUser({ request }) {
  if (await getSession()) return;
  const { pathname, search } = new URL(request.url);
  throw redirect(`/login?${new URLSearchParams({ returnTo: pathname + search })}`);
}
```

An error screen replaces the route it is attached to. In a test for this page, the request for the billing page's code answered 404. An open tab meets that after a release has deleted the old files:

| `ErrorBoundary` on | The user sees |
| --- | --- |
| No route | "Unexpected Application Error!" and nothing else |
| The layout route | Your message, without the menu |
| The level below it | Your message, with the menu |

The guard keeps the address the user wanted. Check `returnTo` before you follow it, as [Authentication](authentication.html) shows. A signed-out visitor is redirected before the page is drawn, but the browser still downloads its code. Do not count on a guard to hide what is in a bundle.

## Context Engineering

A request for a screen names what is on it. It rarely names the address, what a refresh should bring back, or who may enter. Those are the parts to write into the prompt.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/app/app.routes.ts`, or your own table | Every address, and which ones are taken |
| One page, such as `src/pages/HomePage.component.ts` | What a route may point at |
| `package.json` | The router's major version decides the imports |
| `vite.config.js` or `angular.json` | A wrong base path breaks refresh |
| [`server-router`](/skills/server-router/SKILL.md) skill | Guards, scroll and focus, loaded when the table is open |

**Leave out** the source of the other pages. The table already gives their names and addresses, and nothing inside them changes how a new route is written. If the agent has to search components to find out which screens exist, some navigation is happening outside the table. Fix that first.

### A rule worth writing down

```markdown
## Routes
- Every screen has one line in the route table. No useState switches between screens.
- A route points at a component in src/pages. Every page except home is lazy.
- Import from "react-router" and "react-router/dom" (v8). Never "react-router-dom".
- Pages read path params and pass them on as props. Containers may read the query or navigate.
- In src/ui, only atoms/Link imports the router.
- The last route is "*" and shows NotFoundPage. It does not redirect.
- A guard is middleware on a parent route, never an effect. The API checks again.
- Every group of lazy routes has an ErrorBoundary below its layout.
```

### How to check the result

- **Reach.** List every file that knows the router:

  ```bash
  grep -rln "@angular/router" src
  ```

  In `chota-angular-ngrx` this prints three files, all in `src/app`: the config, the table and the root component. Pages and containers may join them. Under `src/ui`, only the `Link` atom may.

- **Deep link.** Ask the deployed host, not the dev server: `curl -s -o /dev/null -w '%{http_code}' <your-site>/todos/42`. A 404 means the fallback is missing.
- **Four moves.** Open the new screen, then refresh, press Back, press Forward, and paste the address into a new tab. Each must give the view that the address describes.
- **The table.** Render it with `createMemoryRouter(routes, { initialEntries: ["/nope"] })` and expect the not-found page. One such test per route is cheap.

## Common Mistakes

### 1. A screen without an address
**Mistake:** Switching between screens with a state variable, because the request said "when I click a todo, show its details".

```jsx
// ❌ BAD: two screens, one address
const App = () => {
  const [openId, setOpenId] = useState(null);
  return openId === null ? <HomePage onOpen={setOpenId} /> : <TodoPage id={openId} />;
};
```

```jsx
// ✅ GOOD: the address says which screen this is
const App = () => <RouterProvider router={router} />;
// in the row, with an href from the container: <Link href={todo.href}>{todo.text}</Link>
```

That `Link` is not the Chota atom as it ships. It is the one with an `href`, built in [Links](links.html).

**Why it matters:** The demo looks the same. Then somebody presses Back and leaves the application, or refreshes and is on the home page again. It also hides the screen from the next agent, which reads the table and concludes that there is none.

### 2. A second copy of the address
**Mistake:** Reading the query once and carrying on with a copy.

```jsx
// ❌ BAD: the initial value is read once, on mount
const [params] = useSearchParams();
const [query, setQuery] = useState(params.get("q") ?? "");
```

```jsx
// ✅ GOOD: read it from the address on every render
const [params, setParams] = useSearchParams();
const query = params.get("q") ?? "";
const setQuery = (q) =>
  setParams((current) => {
    current.set("q", q);
    return current;
  }, { replace: true });
```

**Why it matters:** Press Back and the address changes while the list does not. The usual repair is an effect that copies one way, and then a second effect for the other way. Keep the address as the only home and there is nothing to keep in step.

### 3. Guarding a page that is already on screen
**Mistake:** Checking the user in an effect inside the page.

```jsx
// ❌ BAD: draws first, then leaves, and Back returns here
useEffect(() => {
  if (!user) navigate("/login");
}, [user, navigate]);
```

```jsx
// ✅ GOOD: decided on the parent route, before anything is drawn
{ middleware: [requireUser], children: [{ path: "/settings", lazy: loadSettingsPage }] }
```

**Why it matters:** The first version shows the page for a moment and starts its requests. It also breaks Back: the guarded page is in the history, so Back returns to it and it redirects again. `BrowserRouter` has no middleware. There, return `<Navigate to="/login" replace />` from a wrapper route.

### 4. Learning the wrong rule about order
**Mistake:** Applying one router's matching rule to another.

```ts
// ❌ BAD: in Angular the first fit wins, so "new" is read as an id
export const routes: Routes = [
  { path: 'todos/:todoId', component: TodoPageComponent },
  { path: 'todos/new', component: NewTodoPageComponent },
];
```

```ts
// ✅ GOOD: the fixed path before the variable one
export const routes: Routes = [
  { path: 'todos/new', component: NewTodoPageComponent },
  { path: 'todos/:todoId', component: TodoPageComponent },
];
```

**Why it matters:** React Router and Vue Router prefer the more specific route wherever it stands, so the first table is correct there. An agent that appends each new route at the end is right in two frameworks and wrong in the third. In Angular the same habit puts the route below `**`, where nothing reaches it.

## Quick Quiz

{% include quiz.html id="router-1"
   question="The billing page is a lazy route inside an account layout. When its code fails to load, the side menu should stay. Where does the error screen go?"
   options="A|On the layout route, because it is the parent;;B|On a level between the layout and the billing page;;C|In a <code>try</code>/<code>catch</code> inside the billing page;;D|At the root, so that one screen covers every error"
   correct="B"
   explanation="An error screen replaces the route it is attached to. On the layout it replaces the menu as well. The billing page cannot catch anything, because its code never arrived." %}

{% include quiz.html id="router-2"
   question="An agent has to add a settings screen. Which pair of files helps it most?"
   options="A|The route table and one existing page;;B|All existing pages, so that the new one matches them;;C|The store and the API client"
   correct="A"
   explanation="The table shows the taken addresses and the form of a route. One page shows what a route points at. More pages repeat the second fact and cost context." %}

{% include quiz.html id="router-3"
   question="In production, <code>/settings</code> opens from the menu. After a refresh the host shows its own 404 page. What do you change?"
   options="A|The wildcard route, so that it covers <code>/settings</code>;;B|The lazy import, so that the page is in the first bundle;;C|The host, so that it answers with <code>index.html</code>;;D|The guard, so that it waits for the session"
   correct="C"
   explanation="The request never reached your code, so nothing in the route table can answer it. On a refresh the host sees the path first." %}

{% include quiz.html id="router-4"
   question="Signed-out users land on <code>/login</code>. When they press Back, they land on <code>/login</code> again. What is the likely cause?"
   options="A|The wildcard route redirects to the login page;;B|The server has no fallback for unknown addresses;;C|The session cookie has expired;;D|The guard runs in an effect and adds a history entry"
   correct="D"
   explanation="The guarded page was drawn and entered the history before the effect ran. Back returns to it, and the effect fires again. Redirect before the page is drawn, or replace the entry." %}

{% include quiz.html id="router-5"
   question="An agent adds a detail page. Which part of the change do you send back?"
   options="A|The new route loads its page with a dynamic import;;B|The <code>TodoDetail</code> organism calls <code>useParams()</code> to find its id;;C|The page turns the id into a number before it passes it on;;D|The wildcard route now shows a not-found page"
   correct="B"
   explanation="An organism draws what it is given. With a router hook inside, it needs a router in its story and in every test, and it cannot be shown twice on one page with different todos." %}

## References

- [Navigation and session history](https://html.spec.whatwg.org/multipage/nav-history-apis.html), HTML Standard: `pushState`, `popstate` and the Navigation API
- [Navigation API, a better way to navigate, is now Baseline Newly Available](https://web.dev/blog/baseline-navigation-api), web.dev, February 2026
- [Upgrading from v7](https://reactrouter.com/upgrading/v7), React Router documentation: what changed in version 8
- [Control route access with guards](https://angular.dev/guide/routing/route-guards), Angular documentation, with its warning about guards as the only check
- [Different History modes](https://router.vuejs.org/guide/essentials/history-mode.html), Vue Router documentation: fallback settings for nginx, Apache and others
- [Understand JavaScript SEO Basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), Google, updated March 2026: links, the History API and soft 404s
- [Links](links.html): real addresses, prefetching, and focus after navigation
- [Page](page.html): what a route points at
