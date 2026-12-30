# stencil-wc-saga: agent guide

Stencil 4 web components drawn with Ionic 9, Redux Saga state. The components are TypeScript, the state is JavaScript with JSDoc types. It follows the Elegant architecture, whose rules are the Agent Skills at https://github.com/grvpanchal/elegant/tree/master/skills. The `skills/<name>` paths below are relative to that repository. Read the skill before you write the file.

## Architecture

Data flows one way: `state` → `containers` → `ui`. Events flow back the same way. `ui/` imports nothing from `state/`, not even a type: a component has its own in `<Name>.type.ts`. `state/` imports nothing from `ui/` or from Stencil.

| Layer | Where | Files |
|---|---|---|
| Atoms, molecules, organisms, skeletons, templates | `src/ui/<layer>/<Name>/` | `<Name>.component.tsx`, `.style.css`, `.stories.tsx`, `.test.tsx`, and `.type.ts` when others need its types |
| Theme | `src/ui/theme.css` | Ionic's core CSS and dark palette, then our variables in SCARFS order: spacing, colours, animations, radii, fonts, shadows |
| Foundation | `.storybook/foundation/` | one Storybook page for each SCARFS group, read from `theme.css` |
| Ionic | `src/utils/ionic.ts` | registers every `ion-*` element in use |
| Containers | `src/containers/<Name>Container.tsx` | connects in `connectedCallback`, disconnects in `disconnectedCallback` |
| Pages | `src/pages/<name>-page.tsx` | composes `app-layout` and containers, no logic |
| State | `src/state/<domain>/` | `<domain>.type.js` (constants and JSDoc types), `.actions.js`, `.initial.js`, `.reducer.js`, `.selectors.js`, `.operations.js` (sagas), tests beside them |

Stencil rules this template depends on:

- One component per file. The tag is `app-<name>`, and the class is the tag in PascalCase (`app-todo-item` → `AppTodoItem`).
- Draw with Ionic components (`ion-button`, `ion-item`, …), not with hand-written ones. Register a new one in `src/utils/ionic.ts`, and import that file in every component that draws an `ion-*` element.
- Colour with Ionic's names (`color="primary"`, `color="danger"`), never with a hex value. For primary as text or a thin line, use `var(--app-accent)`: primary itself is too dim on the dark page.
- Import icons from `ionicons/icons` and pass them as `icon={…}`. `name="…"` does not work here.
- UI components use `shadow: true`. An Ionic component cannot see across a shadow root, so put parts that must find each other in one component: `ion-segment` with its buttons, `ion-buttons` with its `ion-button`, a form with its fields (see `formAssociated` in `Button` and `Input`).
- Custom events are `@Event({ bubbles: false, composed: false })`. For a plain click, listen to the native `onClick` instead of adding an event.
- An Ionic event (`onIonInput`, `onIonChange`) crosses shadow roots. Handle it where it is drawn and emit your own.
- Do not name a prop `id`, `title` or anything else `HTMLElement` already has.
- Custom elements are `display: inline` by default. Set `:host { display: block; }`.
- Never edit `src/components.d.ts`. The build writes it.

## Skills

- UI: `skills/ui-atom`, `skills/ui-molecule`, `skills/ui-organism`, `skills/ui-template`, `skills/ui-skeleton`, `skills/ui-theme`, `skills/ui-story`, `skills/ui-events`, `skills/ui-accessibility`
- Server: `skills/server-container`, `skills/server-page`, `skills/server-app-shell`
- State: `skills/state-store`, `skills/state-actions`, `skills/state-reducer`, `skills/state-selectors`, `skills/state-operations` (the sagas), `skills/state-crud`

## Commands

| Task | Command |
|---|---|
| Develop | `npm start` (port 3000) |
| Type-check and build | `npm run build` |
| Test with coverage | `npm test` (needs Chromium: `npx playwright install chromium`, or set `CHROMIUM_PATH`) |
| Test one file | `npx vitest run src/ui/atoms/Button` |
| Storybook | `npm run storybook`, `npm run build-storybook` |

A change is done when `npm run build`, `npm test` and `npm run build-storybook` pass.

## Build a todo app

This template already contains the result. Follow the same order for any other list you can create, read, update and delete.

1. **State** (`skills/state-crud`): in `src/state/todo/`, write `todo.type.js` (constants and the `Todo` type), `todo.actions.js` (request, success and error for each operation), `todo.initial.js`, `todo.reducer.js` (toggle and delete are optimistic and keep the previous list), `todo.selectors.js`, and `todo.operations.js` (one saga per operation, each with try/catch). Add the reducer to `rootReducer.js` and the watcher to `rootSagas.js`.
2. **Filters** (`skills/state-selectors`): `src/state/filters/`, and `getVisibleTodos` in the todo selectors.
3. **Atoms** (`skills/ui-atom`): `Button`, `IconButton`, `Image`, `Input`, `Link`, `Loader`, `Alert`, `TodoItem`.
4. **Molecules** (`skills/ui-molecule`): `AddTodoForm` (adds, or updates when it has a `todoValue`), `FilterGroup`, `TodoItems`.
5. **Skeleton** (`skills/ui-skeleton`): `Skeleton`.
6. **Organisms** (`skills/ui-organism`): `TodoList`, `TodoFilters`, `SiteHeader`. Each takes its data and an `events` object of callbacks, which it calls with plain values, not DOM events.
7. **Template** (`skills/ui-template`): `Layout`.
8. **Containers** (`skills/server-container`): `TodoListContainer` (dispatches `readTodo()` when it connects), `TodoFiltersContainer`, `SiteHeaderContainer`, `ConfigContainer` (keeps the theme class on `<body>`).
9. **Page** (`skills/server-page`): `src/pages/todo-page.tsx`, placed in `src/index.html`.
10. **Stories and tests** (`skills/ui-story`): beside each component. `src/pages/todo-page.test.tsx` runs the whole app.
