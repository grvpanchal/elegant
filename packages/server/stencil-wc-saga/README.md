# stencil-wc-saga

An Elegant front-end boilerplate: **[Stencil](https://stenciljs.com) 4 + [Ionic](https://ionicframework.com/docs/components) 9 web components + Redux Saga + Vitest 4 + Storybook 10**. The components are TypeScript. The state is JavaScript with JSDoc types, the same files as in the React and Lit templates.

The app, its layers and its Redux Saga state are those of `chota-wc-saga`. The components are written with Stencil and drawn with Ionic, the component library built with Stencil. The design is Ionic's own, in Elegant's colours: iOS on Apple phones, Material Design elsewhere.

## Getting started

```sh
npm install
npm start      # Stencil dev server on http://localhost:3000
```

Other scripts:

```sh
npm run build            # type-checks and builds the app into dist/
npm run preview          # serves the built app
npm test                 # Vitest with coverage, in a real Chromium
npm run test:watch
npm run storybook        # component workshop on :6006
npm run build-storybook
```

The tests need a Chromium. `npx playwright install chromium` fetches one, or set `CHROMIUM_PATH` to one you already have.

## Architecture

```
src/
  ui/             atomic-design components (atoms → templates) and theme.css
  containers/     components that read the store and pass data and events to ui/
  pages/          route-level composition
  state/          Redux store: one folder per domain, sagas in *.operations.js
  utils/          API mock, connect() (store → component), and the list of Ionic components in use
```

| | `chota-wc-saga` | `stencil-wc-saga` |
|---|---|---|
| Component | function + `component()` from haunted | class + `@Component` |
| Local state, effects | `useState`, `useEffect` | `@State`, `@Watch` |
| Events | `emit(this, "onTodoAdd", text)` | `@Event() todoAdd`, heard as `onTodoAdd` |
| Look | chota's CSS classes | Ionic components |
| Store connection | `connect()` from pwa-helpers | `src/utils/connect.ts` |

### Ionic components in use

| Component | Ionic |
|---|---|
| `app-alert` | `ion-toast` |
| `app-button`, `app-icon-button` | `ion-button`, `ion-icon` |
| `app-image` | `ion-img` |
| `app-input` | `ion-input` |
| `app-link` | `ion-router-link` |
| `app-loader` | `ion-spinner` |
| `app-todo-item` | `ion-item`, `ion-checkbox` |
| `app-todo-items` | `ion-list` |
| `app-filter-group` | `ion-segment`, `ion-segment-button`, `ion-label` |
| `app-site-header` | `ion-header`, `ion-toolbar`, `ion-title`, `ion-buttons` |
| `app-skeleton` | `ion-skeleton-text` |
| `app-layout` | `ion-app`, `ion-content` |

`app-image` and `app-link` are part of the shared component set, but the todo app does not draw them. To use another Ionic component, add it to `src/utils/ionic.ts`.

### Things to know

- **A component's class name is its tag in PascalCase** (`app-button` → `AppButton`). Storybook imports it by that name.
- **Events are `{ bubbles: false, composed: false }`.** Each layer listens to the one below and emits its own event. Stencil's defaults would also deliver the inner event to every layer above.
- **`app-input` and `app-button` are form-associated**, so Enter and `type="submit"` work although their native controls sit in shadow roots.
- **Colours are Ionic's variables** (`--ion-color-primary` and so on) in `src/ui/theme.css`. A colour needs its `-rgb`, `-contrast`, `-shade` and `-tint` too; Ionic's [colour generator](https://ionicframework.com/docs/theming/color-generator) writes them. The dark theme is the class `ion-palette-dark` on `<html>`.
- **Icons are imported** from `ionicons/icons`, so only those in use are bundled. Stencil also copies all 1,300 as files, and `postbuild` removes them: `<ion-icon name="…">` will not work unless you remove that script.

## Using the components elsewhere

`npm run build` also writes each component as a standalone module to `dist-custom-elements/`. Import one and it registers itself:

```js
import "./dist-custom-elements/app-button.js";
```

These modules do not carry the theme: Stencil adds `globalStyle` in the app build only.
