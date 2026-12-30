# shadcn-react-zustand

An Elegant front-end boilerplate: **React 19 + [shadcn/ui](https://ui.shadcn.com) (Tailwind CSS 4, Base UI) + [Zustand](https://zustand.docs.pmnd.rs) 5 + Vite 8 + Vitest 4 + Storybook 10**, in JavaScript.

It is the todo app that every Elegant template has, drawn with shadcn/ui. The parts in `src/ui/shadcn/` are what the shadcn/ui command writes, unedited, and our atoms, molecules and organisms are made of them. To run the same app on a server, see `shadcn-next-zustand`.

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
  ui/             atomic-design components (atoms → templates), shadcn/ and theme.css
  containers/     components that read the store and pass data and events to ui/
  pages/          route-level composition
  state/          Zustand store: one slice per domain
  utils/          API mock and icons
```

`@/` is `src/` in every import.

### Adding a shadcn/ui part

```sh
npx shadcn add dialog
```

It goes to `src/ui/shadcn/dialog.jsx`, in this theme's colours. Use it inside one of our components rather than in a page or a container, so the app has one place that knows which kit draws it.

| Component | shadcn/ui |
|---|---|
| `Alert` | `Alert`, `AlertDescription`, `AlertAction` |
| `Button`, `IconButton`, `Link` | `Button`, `buttonVariants` |
| `Input` | `Input`, `Label` |
| `Loader` | `Spinner` |
| `TodoItem` | `Item`, `ItemActions`, `Checkbox`, `Label` |
| `FilterGroup` | `ToggleGroup`, `ToggleGroupItem` |
| `Skeleton` | `Skeleton` |

### Things to know

- **The theme is `src/ui/theme.css`**: CSS variables with the names shadcn/ui reads, in the order Spacing, Colors, Animations, Radii, Fonts, Shadows. Change `--primary` and the whole app follows. The dark theme is the class `dark` on `<body>`. Storybook shows every variable under Foundation.
- **Tailwind runs as a PostCSS plugin**, so the app and Storybook build the same CSS. There is no `tailwind.config.js`: Tailwind 4 is configured in `theme.css`.
- **Icons** are from [Lucide](https://lucide.dev/icons). A component asks for one by name, and `src/utils/icons.js` has the names.
- **The API is a mock** that keeps the todos in `localStorage`. Replace `src/utils/api.js` with a real one.
