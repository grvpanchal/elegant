# shadcn-next-zustand

An Elegant front-end boilerplate: **[Next.js](https://nextjs.org) 16 (App Router) + React 19 + [shadcn/ui](https://ui.shadcn.com) (Tailwind CSS 4, Base UI) + [Zustand](https://zustand.docs.pmnd.rs) 5 + Vitest 4 + Storybook 10**, in JavaScript.

It is the todo app that every Elegant template has. The components and the store are the same files as in `shadcn-react-zustand`. What differs is the server layer: `src/app`, and a store for each visit.

## Getting started

```sh
npm install
npm run dev    # Next.js dev server on http://localhost:3000
```

Other scripts:

```sh
npm run build            # builds the app into .next/
npm start                # serves the built app
npm test                 # Vitest with coverage
npm run test:watch
npm run storybook        # component workshop on :6006
npm run build-storybook
```

Next.js 16 needs Node.js 20.9 or newer. For static files instead of a server, `NEXT_OUTPUT=export npm run build` writes them to `out/`. Add `NEXT_BASE_PATH=/todo` when they go in a folder of a site.

## Architecture

```
src/
  app/            the Next.js routes: layout, page and providers
  ui/             atomic-design components (atoms → templates), shadcn/ and theme.css
  containers/     client components that read the store and pass data and events to ui/
  state/          Zustand store: one slice per domain
  utils/          API mock, icons, and the provider of the store
```

`@/` is `src/` in every import.

### What runs where

| | Server | Browser |
|---|---|---|
| `app/layout.jsx`, `app/page.jsx` | ✓ | |
| `app/providers.jsx`, `containers/`, `ui/` | first render, to HTML | ✓ |
| `state/` | builds the first state | ✓ |
| `utils/api.js` | | ✓ (it keeps the todos in `localStorage`) |

The server's HTML has the header, the form and three skeletons where the todos will be. The browser reads the todos and fills them in.

### Adding a shadcn/ui part

```sh
npx shadcn add dialog
```

It goes to `src/ui/shadcn/dialog.jsx`, in this theme's colours. Use it inside one of our components rather than in a page or a container, so the app has one place that knows which kit draws it.

### Things to know

- **Read the store with `useAppStore`** from `src/utils/providers/StoreProvider.jsx`, not with the default export of `src/state`. That one is made in a module, and on a server a module is shared by everyone it answers.
- **To start with data from the server**, load it in `app/page.jsx` or `app/layout.jsx` and pass it to `StoreProvider` as `preloadedState`.
- **The theme is `src/ui/theme.css`**: CSS variables with the names shadcn/ui reads, in the order Spacing, Colors, Animations, Radii, Fonts, Shadows. The dark theme is the class `dark` on `<body>`. Storybook shows every variable under Foundation.
- **Vite is here for Storybook and the tests only.** Next.js builds the app.
- **`next dev` can write to `AGENTS.md`.** That is off in `next.config.mjs`, so the file stays as you wrote it.
