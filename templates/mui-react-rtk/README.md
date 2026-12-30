# mui-react-rtk

An Elegant front-end boilerplate: **React 19 + [Material UI](https://mui.com/material-ui/) 9 + [Redux Toolkit](https://redux-toolkit.js.org) 2 + Vite 8 + Vitest 4 + Storybook 10**, in JavaScript.

It is the todo app that every Elegant template has, drawn with Material UI. It is meant for teams that build internal tools and products with many screens: Material UI has the tables, forms, dialogs and pickers those need, and Redux Toolkit records every change as an action that the [Redux DevTools](https://github.com/reduxjs/redux-devtools) can replay.

## Getting started

```sh
npm install
npm start      # Vite dev server on http://localhost:3000
```

Other scripts:

```sh
npm run build            # builds the app into build/
npm run preview          # serves the built app
npm test                 # Vitest with coverage
npm run test:watch
npm run storybook        # component workshop on :6006
npm run build-storybook
```

## Architecture

```
src/
  ui/             atomic-design components (atoms → templates) and theme.js
  containers/     components that read the store and pass data and events to ui/
  pages/          route-level composition
  state/          Redux Toolkit store: one folder per domain
  utils/          icons
```

`@/` is `src/` in every import.

### Material UI components in use

| Component | Material UI |
|---|---|
| `Alert` | `Alert` |
| `Button`, `IconButton`, `Link` | `Button`, `IconButton`, `Link` |
| `Input` | `TextField` |
| `Loader` | `CircularProgress` |
| `TodoItem`, `TodoItems` | `ListItem`, `FormControlLabel`, `Checkbox`, `List`, `Paper` |
| `FilterGroup` | `ToggleButtonGroup`, `ToggleButton` |
| `SiteHeader` | `AppBar`, `Toolbar`, `Container` |
| `Skeleton` | `Skeleton` |
| `Layout` | `Container` |

Only `ui/` draws with them. A page or a container composes our components, so the app has one place that knows which kit draws it.

### Things to know

- **The theme is `src/ui/theme.js`**, in the order Spacing, Colors, Animations, Radii, Fonts, Shadows. Material UI makes CSS variables of it (`--mui-palette-primary-main`), and Storybook shows them under Foundation.
- **Which theme is on is in the store.** `ConfigContainer` passes it to Material UI, so there is no second copy of it in the browser.
- **Import each component from its own path** (`@mui/material/Button`). The dev server starts faster than with `import { Button } from "@mui/material"`.
- **Icons** are from [Material Icons](https://mui.com/material-ui/material-icons/). A component asks for one by name, and `src/utils/icons.js` has the names.
- **The todos are in memory**, so a reload empties the list. To add a server, see [RTK Query](https://redux-toolkit.js.org/rtk-query/overview).
