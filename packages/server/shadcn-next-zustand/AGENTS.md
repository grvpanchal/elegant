# shadcn-next-zustand: agent guide

Next.js 16 (App Router), React 19 drawn with shadcn/ui (Tailwind CSS 4, Base UI), Zustand state. JavaScript, with JSX in `.jsx` files. It follows the Elegant architecture, whose rules are the Agent Skills at https://github.com/grvpanchal/elegant/tree/master/skills. The `skills/<name>` paths below are relative to that repository. Read the skill before you write the file.

## Architecture

Data flows one way: `state` → `containers` → `ui`. Events flow back the same way. `ui/` imports nothing from `state/`, and `state/` imports nothing from `ui/` or from React. `@/` is `src/`.

| Layer | Where | Files |
|---|---|---|
| Atoms, molecules, organisms, skeletons, templates | `src/ui/<layer>/<Name>/` | `<Name>.component.jsx`, `.stories.js`, `.test.jsx` |
| shadcn/ui parts | `src/ui/shadcn/` | what `npx shadcn add <name>` writes |
| Theme | `src/ui/theme.css` | CSS variables with shadcn/ui's names in SCARFS order (spacing, colours, animations, radii, fonts, shadows), and what Tailwind's classes make of them |
| Foundation | `.storybook/foundation/` | one Storybook page for each SCARFS group, read from `theme.css` |
| Containers | `src/containers/<Name>Container.jsx` | `"use client"`, reads the store with `useAppStore(selector)`, passes data and an `events` object |
| Routes | `src/app/` | `layout.jsx`, `page.jsx` (server components that compose `Layout` and containers, no logic) and `providers.jsx` |
| State | `src/state/<domain>/` | `<domain>.slice.js` (state and actions), `.initial.js`, `.selectors.js`, tests beside them |

Rules this template depends on:

- Next.js changes between versions. Before you use one of its APIs, read the guide for the installed one in `node_modules/next/dist/docs/`.
- `src/app/layout.jsx` and `page.jsx` are server components: no hooks, no event handlers. A file that uses either starts with `"use client"`.
- Read the store with `useAppStore` from `src/utils/providers/StoreProvider.jsx`. Never import the default export of `@/state`: a store made in a module is shared by everyone the server answers.
- `window`, `document` and `localStorage` do not exist in the first render. Use them in an effect or an event handler, never while a module loads or a component draws.
- The server and the browser have to draw the same thing first. For an id use `useId`, not `Math.random()`.
- Do not make a `src/pages/` folder: Next.js would take it for its older router.
- Draw with shadcn/ui parts. If one is missing, run `npx shadcn add <name>`. Do not write it by hand, and do not edit the files in `src/ui/shadcn/`: change how one looks in the component that wraps it.
- `src/ui/shadcn/` is imported by `src/ui/` only.
- The kit is on Base UI, not Radix. To render a part as another element, use `render={<li />}`. There is no `asChild`.
- Colour with the theme's classes (`bg-primary`, `text-muted-foreground`), never with a hex value or a Tailwind palette class such as `bg-blue-500`. Then the dark theme needs no `dark:` class.
- Join class names with `cn` from the `cn` package.
- Tailwind 4 has no `tailwind.config.js`. A new variable goes in `theme.css`, under its SCARFS group and, for a colour, under `@theme inline`.
- Icons are Lucide's. Add a new one to `src/utils/icons.js`, and ask for it by name.
- React 19 has no `defaultProps` on functions. Use default parameter values.
- Select one thing at a time from the store: `useAppStore((state) => state.createTodo)`. A selector that returns a new object draws the component again on every change.

## Skills

- UI: `skills/ui-atom`, `skills/ui-molecule`, `skills/ui-organism`, `skills/ui-template`, `skills/ui-skeleton`, `skills/ui-theme`, `skills/ui-story`, `skills/ui-events`, `skills/ui-accessibility`
- Server: `skills/server-container`, `skills/server-page`, `skills/server-ssr`, `skills/server-ssg`, `skills/server-app-shell`
- State: `skills/state-store`, `skills/state-actions`, `skills/state-selectors`, `skills/state-operations` (the async actions), `skills/state-crud`

## Commands

| Task | Command |
|---|---|
| Develop | `npm run dev` (port 3000) |
| Build | `npm run build` |
| Test with coverage | `npm test` |
| Test one file | `npx vitest run src/ui/atoms/Button` |
| Storybook | `npm run storybook`, `npm run build-storybook` |

A change is done when `npm run build`, `npm test` and `npm run build-storybook` pass.

## Build a todo app

This template already contains the result. Follow the same order for any other list you can create, read, update and delete.

1. **State** (`skills/state-crud`): in `src/state/todo/`, write `todo.initial.js`, `todo.slice.js` (an async action for each operation; toggle and delete are optimistic and go back when the API fails) and `todo.selectors.js`. Add the slice to `src/state/rootStore.js`.
2. **Filters** (`skills/state-selectors`): `src/state/filters/`, and `getVisibleTodos` in the todo selectors.
3. **Atoms** (`skills/ui-atom`): `Button`, `IconButton`, `Image`, `Input`, `Link`, `Loader`, `Alert`, `TodoItem`.
4. **Molecules** (`skills/ui-molecule`): `AddTodoForm` (adds, or saves when it has a `todoValue`), `FilterGroup`, `TodoItems`.
5. **Skeleton** (`skills/ui-skeleton`): `Skeleton`.
6. **Organisms** (`skills/ui-organism`): `TodoList`, `TodoFilters`, `SiteHeader`. Each takes its data and an `events` object of callbacks, which it calls with plain values, not DOM events.
7. **Template** (`skills/ui-template`): `Layout`.
8. **Containers** (`skills/server-container`): `TodoListContainer` (calls `readTodo()` when it appears), `TodoFiltersContainer`, `SiteHeaderContainer`, `ConfigContainer` (keeps the theme class on `<body>`).
9. **Route** (`skills/server-page`, `skills/server-ssr`): `src/app/page.jsx`. `src/app/providers.jsx` starts the store with `isContentLoading`, so the server's HTML has skeletons.
10. **Stories and tests** (`skills/ui-story`): beside each component. `src/app/page.test.jsx` runs the whole app, `page.server.test.jsx` draws it without a browser.
