# Elegant

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant)

Elegant is a command line tool to build an Elegant Front end Architecture

## Cloning Boilerplates

Install Boilerplates with following commands:

React with Legacy Redux
```sh
npx elegant chota-react-redux
```

React with Redux SAGA
```sh
npx elegant chota-react-saga
```

React with Redux Toolkit
```sh
npx elegant chota-react-rtk
```

React with Zustand
```sh
npx elegant chota-react-zustand
```

Angular with NgRx
```sh
npx elegant chota-angular-ngrx
```

Vue with Pinia
```sh
npx elegant chota-vue-pinia
```

Web Components with Redux Saga
```sh
npx elegant chota-wc-saga
```

Stencil and Ionic Web Components with Redux Saga
```sh
npx elegant stencil-wc-saga
```

React with shadcn/ui and Zustand
```sh
npx elegant shadcn-react-zustand
```

Next.js with shadcn/ui and Zustand
```sh
npx elegant shadcn-next-zustand
```

React with Material UI and Redux Toolkit
```sh
npx elegant mui-react-rtk
```

## Developing on Boilerplates
All Boilerplates are equiped with Storybook. So to begin after cloning, you have to
```sh
cd {your-app-name}
npm install
npm start
```
With Next.js the last one is `npm run dev`.

To build a production build
```sh
npm run build
```
Once the build is complete, copy this build `dist` to your web hosting.

To start working to build component with atomic design approach
```sh
npm run storybook
```

## Changing the boilerplates

A boilerplate is three modules: a [UI](./packages/ui), a [state](./packages/state) and the [server](./packages/server) that joins them. `chota-react-saga` is `ui/chota-react`, `state/saga` and `server/chota-react-saga`. Change a module there, not in `templates/`:

```sh
npm install
npm run storybook -- --filter=chota-react-saga
```

See the [packages README](./packages/README.md) for the rules that keep the modules apart.

## Agent Skills

This repo ships 45 [Agent Skills](https://agentskills.io) under [`skills/`](./skills/README.md)
that document the architecture every template implements — atomic-design UI
layers, state-management patterns, and server/routing concerns. See the
[skills README](./skills/README.md) for the full catalogue.

### Happy Coding!!!