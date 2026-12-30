# The modules behind the templates

A template is three modules: one UI, one state and the server that joins them.

```
packages/
├── ui/                     what it looks like
│   ├── chota-react
│   ├── chota-vue
│   ├── chota-angular
│   ├── chota-wc            Lit
│   ├── stencil-wc          Stencil and Ionic
│   ├── shadcn-react        shadcn/ui and Tailwind, used with Vite and Next.js
│   └── mui-react           Material UI
├── state/                  what it knows
│   ├── redux
│   ├── rtk                 used with chota and Material UI
│   ├── saga                used with React, Lit and Stencil
│   ├── zustand             used with chota and shadcn/ui, in the browser and on a server
│   ├── pinia
│   └── ngrx
└── server/                 what serves it, one for each template
    ├── chota-react-redux
    ├── chota-react-rtk
    ├── chota-react-saga
    ├── chota-react-zustand
    ├── chota-vue-pinia
    ├── chota-angular-ngrx
    ├── chota-wc-saga
    ├── stencil-wc-saga
    ├── shadcn-react-zustand
    ├── shadcn-next-zustand  Next.js
    └── mui-react-rtk
```

`packages/server/chota-react-saga` has the main `package.json` of that template, and two lines in it say what the template is made of:

```json
"@elegant/state-saga": "*",
"@elegant/ui-chota-react": "*"
```

`npm run compile` puts the three folders together in `templates/chota-react-saga`, which is what `npx elegant chota-react-saga` copies: a complete project that needs nothing from this repository. Never edit `templates/`.

## What goes where

Every module mirrors the template's paths, so `packages/ui/chota-react/src/ui/atoms/Link/Link.component.jsx` becomes `src/ui/atoms/Link/Link.component.jsx`. A file is in one module only. Nothing is overridden.

| Module | Holds | Imports |
| --- | --- | --- |
| `ui` | components with their stories and tests, theme, icons, `.storybook/` | its own files |
| `state` | store, actions, reducers, operations, selectors, and the API they call | its own files |
| `server` | entry, pages, containers, providers, build and test config, main `package.json` | all three |

`package.json` is the one file that is merged. A module names the npm packages it imports, and the template gets them all.

## What the compiler checks

`npm run compile` stops, and so does CI, if a rule that keeps the modules apart is broken (`scripts/templates/rules.mjs`):

- **A template is `<look>-<server>-<state>`:** one UI module, one state module, and the name says which. The UI module is `<look>-<framework>`. Most servers are the framework itself. Next.js is built on React, so `shadcn-next-zustand` uses `ui/shadcn-react`; `BUILT_ON` in `rules.mjs` says so.
- **UI and state stand on their own.** They import their own files and the packages they name. A component that needs something from the store gets it from a container, as props.
- **State does not know what draws it.** It cannot depend on React, Lit or Stencil. That is why three frameworks use one `saga`. `pinia` and `ngrx` are parts of Vue and Angular, so each has one home.
- **Neither knows what serves it.** UI and state cannot depend on `next`. That is why one `shadcn-react` works in a Vite app and in Next.js.
- **Modules are interchangeable.** Every UI has the same components, and every state has the same domains: `config`, `filters`, `todo`.
- **The four `chota-*` modules have one look.** Each carries its own theme and Foundation pages, so that it is complete, and the compiler fails if one of them differs.
- **An npm package has one version** in all of `packages/`.

## Changing a template

```sh
npm install
npm run storybook -- --filter=chota-react-saga   # or dev, build, test
```

That starts the template and compiles again whenever you save a file in `packages/`. Without `--filter`, `npm run build` and `npm test` do all eleven and skip those that did not change. To write the templates once, run `npm run compile`.

If you edit `templates/` by mistake, the compiler keeps your change, stops, and names the file in `packages/` where it belongs. If you add a dependency, run `npm run compile -- --lock` to update the lock files.

## Adding a template

Say you want React with MobX:

1. Write `packages/state/mobx`, with the same domains and exports as the others.
2. Copy `packages/server/chota-react-redux` to `packages/server/chota-react-mobx`, change the name and the state module in its `package.json`, and adapt its containers.
3. Run `npm run compile -- --lock`, then `npm test -- --filter=chota-react-mobx`.
4. Add the name to `docs/_data/boilerplates.yml`, for the picker on the home page.

The UI is `packages/ui/chota-react`, as it is. A new design system goes the other way: write `packages/ui/<look>-react` with the same components, and take a state as it is. `mui-react` was added like that.

Before a component uses the browser while its file loads, or makes a store outside a function, remember that a server may import it too. `shadcn-next-zustand` does.
