# mui-react-rtk: agent guide

React 19 drawn with Material UI 9, Redux Toolkit state, Vite. JavaScript, with JSX in `.jsx` files. It follows the Elegant architecture, whose rules are the Agent Skills at https://github.com/grvpanchal/elegant/tree/master/skills. The `skills/<name>` paths below are relative to that repository. Read the skill before you write the file.

## Architecture

Data flows one way: `state` → `containers` → `ui`. Events flow back the same way. `ui/` imports nothing from `state/`, and `state/` imports nothing from `ui/` or from React. `@/` is `src/`.

| Layer | Where | Files |
|---|---|---|
| Atoms, molecules, organisms, skeletons, templates | `src/ui/<layer>/<Name>/` | `<Name>.component.jsx`, `.stories.js`, `.test.jsx` |
| Theme | `src/ui/theme.js` | `createTheme()` in SCARFS order: spacing, colours, animations, radii, fonts, shadows |
| Foundation | `.storybook/foundation/` | one Storybook page for each SCARFS group, read from `theme.js` |
| Containers | `src/containers/<Name>Container.jsx` | reads the store with `useSelector`, passes data and an `events` object that dispatches |
| Pages | `src/pages/` | composes `Layout` and containers, no logic |
| State | `src/state/<domain>/` | `<domain>.reducer.js` (`createSlice`), `.actions.js`, `.initial.js`, `.selectors.js`, tests beside them |

Rules this template depends on:

- Draw with Material UI components, and import each from its own path: `import Button from "@mui/material/Button"`.
- `@mui/material` is imported by `src/ui/`, `src/App.jsx` and `ConfigContainer`, and nowhere else.
- Style with `sx` and the theme's names: `sx={{ gap: 2, color: "text.secondary" }}`. Never a hex value, and pixels only where the design has no step for them.
- Material UI 9 has no system props: write `<Stack sx={{ gap: 2 }}>`, not `<Stack gap={2}>`. Inner parts are reached with `slotProps`, not `InputProps` or `inputProps`.
- For a colour that differs in the dark theme, change `colorSchemes` in `theme.js`. In a component use `theme.applyStyles("dark", …)`, not `theme.palette.mode`.
- The theme that is on is `config.theme` in the store. Change it with `updateConfig`, not with `setMode`.
- Icons are Material Icons. Add a new one to `src/utils/icons.js`, and ask for it by name.
- A reducer in `createSlice` may write to `state` directly. Nothing outside it may.
- React 19 has no `defaultProps` on functions. Use default parameter values.

## Skills

- UI: `skills/ui-atom`, `skills/ui-molecule`, `skills/ui-organism`, `skills/ui-template`, `skills/ui-skeleton`, `skills/ui-theme`, `skills/ui-story`, `skills/ui-events`, `skills/ui-accessibility`
- Server: `skills/server-container`, `skills/server-page`, `skills/server-app-shell`
- State: `skills/state-store`, `skills/state-actions`, `skills/state-reducer`, `skills/state-selectors`, `skills/state-crud`

## Commands

| Task | Command |
|---|---|
| Develop | `npm start` (port 3000) |
| Build | `npm run build` |
| Test with coverage | `npm test` |
| Test one file | `npx vitest run src/ui/atoms/Button` |
| Storybook | `npm run storybook`, `npm run build-storybook` |

A change is done when `npm run build`, `npm test` and `npm run build-storybook` pass.

## Build a todo app

This template already contains the result. Follow the same order for any other list you can create, read, update and delete.

1. **State** (`skills/state-crud`): in `src/state/todo/`, write `todo.initial.js`, `todo.reducer.js` (a slice with `createTodo`, `editTodo`, `updateTodo`, `toggleTodo` and `deleteTodo`), `todo.actions.js` and `todo.selectors.js`. Add the reducer to `src/state/rootReducer.js`.
2. **Filters** (`skills/state-selectors`): `src/state/filters/`, and `getVisibleTodos` in the todo selectors.
3. **Atoms** (`skills/ui-atom`): `Button`, `IconButton`, `Image`, `Input`, `Link`, `Loader`, `Alert`, `TodoItem`.
4. **Molecules** (`skills/ui-molecule`): `AddTodoForm` (adds, or saves when it has a `todoValue`), `FilterGroup`, `TodoItems`.
5. **Skeleton** (`skills/ui-skeleton`): `Skeleton`.
6. **Organisms** (`skills/ui-organism`): `TodoList`, `TodoFilters`, `SiteHeader`. Each takes its data and an `events` object of callbacks, which it calls with plain values, not DOM events.
7. **Template** (`skills/ui-template`): `Layout`.
8. **Containers** (`skills/server-container`): `TodoListContainer`, `TodoFiltersContainer`, `SiteHeaderContainer`, `ConfigContainer` (gives Material UI the store's theme).
9. **Page** (`skills/server-page`): `src/pages/index.jsx`, drawn by `src/App.jsx`.
10. **Stories and tests** (`skills/ui-story`): beside each component. `src/App.test.jsx` runs the whole app.
