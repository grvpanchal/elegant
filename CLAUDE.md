# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

`elegant` is a tiny Node.js CLI (`index.js`, published as the `elegant` bin) whose only job is to copy one of the sub-directories under `templates/` into the user's `cwd` as a new project. The CLI itself has no build step, bundler, or framework — `index.js` uses `readline-sync` to pick a template and `fs-extra` to copy it.

Each directory under `templates/` (`chota-react-redux`, `chota-react-rtk`, `chota-react-saga`, `chota-react-zustand`, `chota-angular-ngrx`, `chota-vue-pinia`, `chota-wc-saga`, `stencil-wc-saga`, `shadcn-react-zustand`, `shadcn-next-zustand`, `mui-react-rtk`) is a **standalone front-end project** with its own `package.json`, lock file, tooling and test runner. They are the CLI's payload.

**`templates/` is compiled. Never edit it.** A template is three modules put together: one of `packages/ui`, one of `packages/state` and its own in `packages/server`. `npm run compile` writes the templates, and they are committed, because the CLI, the npm package, links from the docs and the checks read them there. See [The templates' source](#the-templates-source-packages).

`skills/` contains Agent Skills (one folder per skill, each with a `SKILL.md`) following the [Agent Skills open standard](https://agentskills.io) — prose design guidelines (atomic design layers, state patterns, SSR/SSG/MFE notes) that describe the architecture the templates implement and that can be published to skills.sh or dropped into `~/.claude/skills/`. `docs/` is a Jekyll site published to GitHub Pages; `demos.sh` builds every template's production app + Storybook with Turborepo, copies them into `docs/demos/` and then runs `bundle exec jekyll build`.

## Common commands

From the repo root:

- `node index.js [template-name]` — run the CLI locally. With no arg, it shows a numbered picker of the `templates/` dirs. `-v` prints the version.
- `npm run compile` — writes `templates/` from `packages/` (`scripts/templates/compile.mjs`, 0.2 s). `-- --check` only compares and is what CI runs, `-- --watch` keeps going, `-- --lock` also updates the lock files after a dependency changed, `-- --force` overwrites edits made in `templates/`.
- `npm run build` — compiles, then builds every template's app and Storybook. `npm test` — compiles, then runs every template's tests. Both go through Turborepo, which skips a template whose compiled files are the same as last time. For one template: `npm test -- --filter=chota-react-saga` (also `npm run build --`, and `npm run dev --` or `npm run storybook --`, which compile on save). Browser tests read `CHROMIUM_PATH` (Lit and Stencil) and `CHROME_BIN` (Angular).
- `npm run build-demos` — runs `demos.sh`: `npm run build`, the copies into `docs/demos/` and `docs/demos/storybooks/`, the Jekyll site, and the site's own Storybook (`docs/package.json`) into `docs/_site/storybook/`. It installs what it needs.
- `npm run check-package` — packs the npm package, installs it in a temporary folder, starts a project from every template through `.bin/elegant`, and fails unless each holds exactly the files git has in `templates/<name>` (`scripts/package/check.mjs`, 6 s). CI and `npm publish` run it. `-- elegant` checks what npm serves now.
- `npm run check-storybooks` — after `build-demos`, opens every story of every template's built Storybook in Chromium (`scripts/check-storybooks.mjs`; Playwright comes from `docs/`, `CHROMIUM_PATH` names a browser to use) and fails if one errors or never finishes, or if a template has no Storybook. It takes another folder of built Storybooks as an argument.

Working inside a single template (`cd templates/<name>`), as someone who starts from it does. To change it, edit `packages/`:

- Plain `npm install` works; `--legacy-peer-deps` is no longer required on any template.
- React templates (`chota-react-redux`, `chota-react-rtk`, `chota-react-saga`, `chota-react-zustand`, `shadcn-react-zustand`, `mui-react-rtk`) — Vite 8 + Vitest 4 + Storybook 10:
  `npm start` / `npm run dev` for dev, `npm run build`, `npm test` (Vitest run), `npm run storybook`, `npm run build-storybook`.
- `chota-vue-pinia` — Vite 8 + Vue 3.5 + Pinia 3 + Vitest 4 + Cypress 13:
  `npm run dev` (also `start`), `npm run build` (runs `vue-tsc --noEmit` first), `npm test` (Vitest), `npm run test:e2e` (Cypress), `npm run type-check`, Storybook as above.
- `chota-angular-ngrx` — Angular 21 + NgRx 21 + Karma + Storybook 10:
  `npm start` / `ng serve`, `ng build`, `ng test` (Karma — needs a Chrome/Chromium; set `CHROME_BIN` if headless), `ng lint`, Storybook as above.
- `chota-wc-saga` — Vite 8 + Lit 3 + Redux Saga + Vitest 4 in a real Chromium + Storybook 10:
  `npm start` (Vite dev), `npm run build`, `npm test` (honours `CHROMIUM_PATH`), Storybook as above.
- `stencil-wc-saga` — Stencil 4 (its own compiler, no Vite in the app build) + Ionic 9 components in place of chota + Redux Saga + Vitest 4 in a real Chromium + Storybook 10:
  `npm start` (Stencil dev server), `npm run build` (type-checks; `dist/` is the app, `dist-custom-elements/` the standalone components, which Storybook also compiles through), `npm test` (honours `CHROMIUM_PATH`), Storybook as above.
- `shadcn-next-zustand` — Next.js 16 (App Router, Turbopack) + Vitest 4 + Storybook 10 on Vite, the only template with a server:
  `npm run dev`, `npm run build`, `npm start` (serves the build), `npm test`, Storybook as above. This repository builds it as a static site for the demo: `run.mjs` sets `NEXT_OUTPUT=export` and `NEXT_BASE_PATH`, which its `next.config.mjs` reads.

To run a single test file, use the template's native test runner directly:
- `npx vitest run src/path/File.test.jsx` inside any template but the Angular one.
- `ng test --include='**/file.spec.ts' --watch=false` in Angular.

## Architecture notes that span files

**The CLI is argv-driven, not flag-parsed.** `index.js` reads the first argument, which is either `-v` or a template name that must match a folder in `templates/`; anything else shows the picker. There is no arg parser. The script's own name cannot be relied on: through `npx` it is `.bin/elegant`, not `index.js`.

**The npm package is `index.js` and `templates/`,** which `files` in `package.json` says. npm never packs a `.gitignore`, so `prepack` copies each template's to `gitignore`, `postpack` removes the copies, and `index.js` renames it in the new project. Versions 0.9.0 to 0.9.9 on npm are an unrelated framework from 2013 that had the name before, so npm 11 publishes a lower one as `latest` only because `publishConfig` names the tag. `CONTRIBUTING.md` has the release steps.

**Templates are chosen by directory listing.** `fse.readdirSync(templatesDir)` is the source of truth for what's offered, and `demos.sh`, the compiler, Turborepo and CI all list folders too, so a new template needs only its folder in `packages/server`, the UI or state module that does not exist yet, and a line in `docs/_data/boilerplates.yml` for the home page picker. There each name is split on `-` to show `docs/assets/img/brands/{ui,server,state}/<part>.png` for its three parts, so add any brand icon that is missing (64x64).

### The templates' source: packages

`packages/README.md` is the guide. In short:

- A folder in `packages/{ui,state,server}` is a **module** that mirrors a template's paths. `packages/ui` has `chota-react`, `chota-vue`, `chota-angular`, `chota-wc`, `stencil-wc`, `shadcn-react` and `mui-react`; `packages/state` has `redux`, `rtk`, `saga`, `zustand`, `pinia` and `ngrx`; `packages/server` has one for each template, named `<look>-<server>-<state>`. The server is the framework of the UI, or is built on it: `shadcn-next-zustand` uses `ui/shadcn-react` (`BUILT_ON` in `rules.mjs`). Its `package.json` is the template's main one and names the two modules (`@elegant/ui-*`, `@elegant/state-*`).
- **Modules are whole.** No base, shared or tool folder, no inheritance, and a file is in one module of a template only. `package.json` is the only file that is merged.
- **UI and state know nothing but themselves:** they import their own files and the npm packages they name. Only `packages/server` imports both. A component gets the store's data as props from a container, and the theme through `atomicContext`, which the server fills. State never depends on what draws it, so React, Lit and Stencil use one `state/saga`, in JavaScript with JSDoc types that TypeScript reads.
- **UI and state also run on a server,** since Next.js imports them: nothing reads `window` or `localStorage` while a module loads, and a store that must not be shared between visitors comes from a function (`createAppStore`). They never depend on `next`.
- `packages/ui/shadcn-react/src/ui/shadcn/` is what `npx shadcn add` writes. Do not edit it: the sixteen components are built from it, and `src/ui/theme.css` carries our colours.
- `scripts/templates/rules.mjs` checks this, and that the modules stay interchangeable (the same components in every UI, the same domains in every state, one look in the four `chota-*`, one version of an npm package). When you add a rule of this kind, add it there.
- **`build/` is generated,** ignored by git, and Turborepo's own root: a package for each template with the hashes of its compiled files (`.compiled.json`), which is the cache key. Its tasks (`scripts/templates/run.mjs`, `turbo.json` beside it) run `npm ci` and the script inside `templates/<name>`, so a template is built and tested on exactly what the public installs. The root has no npm `workspaces`: hoisted dependencies would hide one that a template forgot to declare. Start Turborepo through the npm scripts, which compile first.

**All templates share the same atomic-design source layout** (`src/ui/{atoms,molecules,organisms,templates,skeletons}`, `src/containers`, `src/state`, `src/pages` / `src/views`, `src/utils`). The `skills/` folder (`ui-atom/SKILL.md`, `ui-molecule/SKILL.md`, `ui-organism/SKILL.md`, `state-*/SKILL.md`, `server-*/SKILL.md`) documents this layout and the expected patterns for actions/reducers/selectors, accessibility, theming, SSR/SSG, micro-frontends, etc. When changing the templates' structure, keep it consistent with these skills and between the modules — the value proposition is that all of them are interchangeable shells over the same architecture.

**State management differs per template family** — Redux (classic), Redux Toolkit 2 (slices), Redux Saga + @redux-devtools/extension, NgRx (feature slices with effects), Pinia 3 (option-store form: `defineStore('id', { state, getters, actions })`), and the same Redux Saga module again for web components (Lit in `chota-wc-saga`, Stencil in `stencil-wc-saga`). The request/success/fail action triple and try/catch-in-saga error pattern is shared across the Redux-family templates.

**React templates use `.jsx` for JSX-bearing sources.** Vite 8's rolldown-based transform rejects JSX in `.js` files; components / containers / pages / providers / tests that contain JSX use `.jsx`, while pure-logic files (state, selectors, helpers) stay `.js`. Each React template has `type: "module"` so runtime imports are ESM — top-level `import` is preferred over `require` in tests (Vitest's module graph doesn't reliably resolve extensionless `require` calls under strict ESM).

**CI (`.github/workflows/ci.yml`) both tests and publishes.** Node 20 + Ruby 3.3; checks that `templates/` is compiled and that the npm package is complete, runs `npm run build-demos` with Turborepo's cache from the last run, then `npm run check-storybooks`, uploads `docs/_site`, and on `push` deploys to GitHub Pages. A broken story in any template therefore stops the deploy. The `npm test` step is currently commented out in CI — tests are expected to pass locally but aren't gated in CI.

## Conventions worth preserving

- File-name suffix convention inside templates: `.component.*`, `.style.*`, `.stories.*`, `.type.*` (or `.type.js` with JSDoc for web components). PascalCase for component files, camelCase identifiers, UPPER_SNAKE_CASE for Redux action type constants.
- React 19 removed `defaultProps` on function components — use default parameter values instead.
- Test-framework compat: Vitest is the runner in every template but the Angular one. Tests use `vi.*` (not `jest.*`); mocks use `vi.mock(path, async (importOriginal) => ...)` and import the mocked members directly rather than using the removed `vi.requireActual` / `vi.requireMock`. `clearMocks` and `restoreMocks` are on in `vite.config.js` / `vitest.config.js` for test isolation.
- **Themes follow SCARFS**: `src/ui/theme.css` groups its CSS variables as Spacing, Colors, Animations, Radii, Fonts, Shadows, in that order, and component styles use the names (`var(--spacer-2)`), never a raw value. It is the same file in the four `packages/ui/chota-*`, where chota's own spellings (`--grid-maxWidth`, `--color-lightGrey`) must stay because `chota.css` reads them; the Stencil one uses Ionic's names where Ionic reads them. Every Storybook, the site's included, opens with a **Foundation** section of six pages in the same order (`.storybook/foundation/*.mdx`, also the same in the four). `tokens.js` there reads the variables from the page by prefix, so a new variable shows up by itself, but a new prefix has to be added to its page.
- Don't introduce a bundler, TypeScript, or lint config at the repo root — the root package is intentionally a thin CLI with only `colors`, `fs-extra`, `readline-sync` as runtime deps. Turborepo is a dev dependency, for this repository only: a template never contains it.

## Accounts

There are two ways to be someone here, and they are not the same thing.

A **device profile** (`docs/src/state/account`, `kind: "device"`) is a name you type:
progress namespaced per profile, a portable JSON export, no verification at all.
`docs/account/index.md` must keep saying so: that caveat is exactly what gets
edited out for looking untidy.

A **real account** (`docs/src/utils/identity/supabase.js`, `kind: "account"`) is a
credential checked by Supabase. The rule that file exists to enforce: **a token
you decoded is not a token you verified.** A JWT payload is base64, so reading a
name out of it proves nothing — every session is checked (`jwt.js`) against the
project's published JWKS (ES256 / EC P-256) for signature, `iss` and `exp` before
it is allowed to mean anything, on every page load and not just at sign-in.
`docs/src/state/sync` then mirrors progress to the identity, so it reaches the
next browser. `oidc.js` is the same rule for any OpenID Connect issuer
(PKCE, RS256); none is configured. `supabase.test.js` plays the forged tokens, so
`npm run test-library` is the check after any change here.

There is no load order to keep: `main.js` dispatches `startSession()`, which asks
`utils/identity/index.js` for the providers and restores the session. Which
providers exist is data, `_includes/identity-config.html`; `window.ELEGANT_SUPABASE`
and `window.ELEGANT_OIDC` win over it, so an embedder, or a test, can override it.
Who is signed in is in the store (`getIdentity`, `getUser`) and nowhere else; a
component is told through its container.

The **publishable key is in `_config.yml` on purpose** — `sb_publishable_*` is
designed to ship in client code. It is safe *only* while row-level security is
on, because the key alone is what the database sees. Never add a service-role
key anywhere under `docs/`.

Only the **email** provider is enabled on the project. `supabase.js` does sign-up (confirmation email, so no session until the link is followed),
password sign-in, magic link (`/otp`), password reset (`/recover`, then
`PUT /user` from the account page), refresh-token renewal and
`logout?scope=local`. Signing in is `docs/account/index.md` and creating an
account is `docs/account/create.md` (`/account/create/`); one component,
`<app-auth-panel>`, wires whichever forms are inside it. Email links from
both return to `/account/` (the only Redirect URL the Supabase project allows) as
`#access_token=…&type=…` (or `#error=…`); the provider verifies that token like
any other, wipes it from the address bar, and also handles it on `hashchange`.

`docs/src/state/sync` reads and writes exactly one table, `public.progress
(user_id, slug, done, updated_at)`, created with RLS by
`supabase/migrations/0001_progress.sql` — which has to be **run by hand in the
Supabase SQL editor** (`supabase/README.md`). Until it is, PostgREST answers
404 `PGRST205`; sync reports `unavailable` (remembered per tab for 10 minutes so
pages do not repeat the request) and everything stays device-only. Its status
(`sync.selectors.js`) is what the dashboard and account page show as "Synced" vs
"Device only" — keep one source for that sentence. Never make a page wait on sync.

## Training-site sections under `docs/`

Beyond the concept docs, `docs/` carries the practice surfaces:

- `docs/practice/<slug>.md` — one question per file, `layout: question`. Front
  matter is a contract (`format`, `difficulty`, `layer`, `topics`, `skill`,
  `minutes`). `docs/_data/questions.yml`
  is **generated** by `scripts/sync-questions-registry.py` — never hand-edit it.
- `docs/practice/workspace/<slug>/{starter,solution,tests}.js` — required for
  `format: coding`. `tests.js` default-exports `async (subject) => [{name, pass,
  message?}]` and runs unchanged in the browser playground and under Node in
  tests, so "solved" means the same thing in both. Keep it dependency-free.
- `docs/plans/` + `docs/_data/plans.yml` — study plans, `layout: plan`. A
  plan's budget must match the questions it contains and its name, so a plan
  named `three-months` cannot be an afternoon.
- `docs/playbooks/` — long reads, `layout: doc`, 800+ words of body prose.
- `docs/guides/` — company interview-loop guides, `layout: doc`, each naming the
  rounds and linking the bank questions that map to them. They assert a named
  third party's hiring process, so each one must carry the provenance note (commonly reported, not sourced from the company,
  subject to change). Soften the claims or delete a guide; never delete the note.
- The workspace, the filters, the certificate and everything else that moves is a
  component in `docs/src/ui` (below). No backend: the site is static.
- Progress keys (`docs/src/state/progress`) are question slugs, plan concept-doc refs
  (`ui/atom`) and course lessons (`lesson:<course>/<slug>`); each value is the
  ISO time it was marked done (old exports may hold `true` — count it, never
  assume a date). The dashboard's heatmap reads those times.
- `docs/courses/` + `docs/_data/courses.yml` — free courses. The YAML owns
  order (course → modules → lesson slugs); each lesson page
  (`docs/courses/<course>/<slug>.md`, `layout: lesson`) owns its front-matter
  contract: `term` (`<layer>/<doc>`), `skill`, `practice` (a bank slug),
  `description`, `insight`, and a 300–600-word body grounded in the term doc and
  skill. A course page is `docs/courses/<course>/index.md` with `layout: course`.
  Reading time is computed from the body. Run `python3 scripts/check-courses.py`
  after any change; `_includes/course-data.html` resolves a course for every
  surface that lists lessons.
- `docs/dashboard/` — computed in the browser (`docs/src/state/catalog`) from
  progress against a catalogue the page embeds from `docs/_data`; never
  hard-code a count.
- `docs/skills/index.md` (`/skills/`) — every Agent Skill, from
  `docs/_data/skill_index.yml`, which `scripts/sync-skills-registry.py`
  **generates** with `skills.yml` (never hand-edit it; re-run the script after
  adding a skill or editing a term's Key Insight). The deploy copies `skills/`
  beside it, so `/skills/<slug>/SKILL.md` is the download.
- Share cards: every page's `og:image` is `assets/img/og-default.png` unless it
  sets `image:` (`defaults` in `_config.yml`), and a page with no
  `description` gets one from `_plugins/page_descriptions.rb`: a question's
  `summary`, or a term doc's first Key Insight sentence. Any other page needs
  its own `description` (`material.py seo` fails without one).
- `docs/pricing/` + `docs/_data/pricing.yml` + `paypal:` in `_config.yml` —
  PayPal **sandbox** checkout (`<app-checkout>`). Prices are placeholders
  owned by the CFO office (`price_usd: 0` = "Price to be set"); the sandbox
  order uses `sandbox_amount_usd`. Orders are created and captured client-side,
  receipts kept in localStorage under the account namespace
  (`elegant.purchases.v1<ns>`), and verification is the CFO office's,
  server-side. No PayPal secret ever goes in this repo, the SDK loads only when
  a paid tier is chosen, and nothing on the site is gated on payment.
  The page is **unpublished** until real prices are set: `published: false` on
  the page and `pricing_live: false` in `_config.yml`, which the nav, the home
  page and the dashboard read before linking it. Turn both on together.
- `docs/practice/workspace/<slug>/runtime.json` — marks a **component**
  question. Its starter, solution and tests import `@runtime`, a bare specifier
  the question layout's import map points at
  `docs/assets/vendor/runtime-preact.mjs` (vendored preact + htm, ~16 KB, no
  build step and no CDN).
  It must be a bare specifier: the learner's code runs from a `blob:` URL, and
  `blob:` is not hierarchical, so an absolute path has no base to resolve
  against and throws. These tests need a DOM, so they run in a
  browser, not under Node.

## The site's component library (`docs/src/`, `/storybook/`)

The site is built the way it teaches: Jekyll is the server layer, writing real
HTML; `docs/src/ui` is the UI layer, one folder a component; `docs/src/state` is
the state layer, one Redux store. **There is no build step**: `docs/src/` is served
as it is written. Serving it never needs npm, so keep it that way.

- `docs/src/ui/{atoms,molecules,organisms,skeletons,templates}/<Name>/` holds
  `<Name>.style.css` and `<Name>.stories.js`, plus `<Name>.component.js` when it
  does something. A component is a custom element, `<app-kebab-name>`, in the light
  DOM: it takes **props** (`static props`, each an attribute, or `data` for a
  property only) and raises **events**. `AppElement` enhances HTML that Jekyll has
  written; `RenderedElement` draws its own with lit-html. Markup that needs no
  script is an include and a class.
- `docs/src/containers/<Name>.container.js` connects a component to the store with
  `connect()`, and holds no markup. The store reaches `localStorage`, Supabase and
  PayPal only through operations.
- `docs/src/registry.js` maps each tag to a lazy `import()`; `utils/autoload.js`
  loads a component when its tag is on the page. A new component goes in there.
- `{% import_map body %}` (`_plugins/import_map.rb`) writes the import map, with a
  digest on each URL, and low-priority preloads for what this page uses. Modules
  name each other `elegant/<path under src>`, never relatively. Third-party code is
  vendored in `docs/assets/vendor`, with no CDN.
- `ui/theme/tokens.css` names the theme's values in SCARFS order, as the templates do:
  `--spacer-*`, `--color-*`, `--animate-*`, `--radius-*`, `--font-*`, `--shadow-*`. A
  component never holds a raw colour, time, corner or font, nor a length or font size
  that is one of the steps. `assets/css/style.scss` gathers every component's CSS.
- `/storybook/` is Storybook 10, the package, set up as the templates have it: `docs/`
  has its own `package.json` and `.storybook/`. Only Storybook is built; the site is
  not, and nothing in `docs/package.json` may be needed to serve it. Storybook reaches
  the same files by the same names (`main.js`, `resolveId`), and `preview.js` defines
  the components without their containers.
- A `<Name>.stories.js` starts `export default { title: "Level/Name"` and exports one
  story a state, with a `play` for what it does. The description is the component's
  opening comment. Markup that Jekyll writes is a `<template data-part>` in
  `docs/storybook/parts.html`, made of the same includes the pages use, and a story
  asks for it with `part()` (`#storybook/parts.js`). So **the site is built first**:
  `bundle exec jekyll build`, then `npm run storybook` or `npm run build-storybook`.
  `demos.sh` copies the result over `docs/storybook/index.html`.

After any change under `docs/src`: `npm run check-library` (layers, names, tokens,
imports) and `npm run test-library` (sign-in, sync, dashboard logic) at the root, and
`npm test` in `docs/`: every story, in Chromium, has to draw, play and pass axe-core
(`CHROMIUM_PATH` names a browser to use, `npx playwright install chromium` fetches
one). The brand orange's contrast is the one known exception, in `preview.js`.

## The organisation (`.benzene/`)

The Benzene organisation that builds and runs this site lives in `.benzene/`:
its genome, offices, cells, lineage, heartbeat and inbox. It is committed as
part of the project. The engine is
[`grvpanchal/benezene-agent`](https://github.com/grvpanchal/benezene-agent).

## The book (`scripts/book/`)

`npm run build-book` prints **Elegant Frontend**, the whole glossary as one
PDF: three parts (UI, Server, State) in `docs/_data/topics/*.csv` order, one
chapter per term. `build-book.rb` joins each term's doc (summary, key insight,
description, the first code example with only its first framework tab, common
mistakes) with its skill's key principles, do/don't and quality gates;
`print-book.mjs` prints it with Chromium in two passes so the contents shows real
page numbers, and writes `docs/assets/book/{elegant-frontend.pdf,cover.jpg}`
plus `docs/_data/book.yml` (generated — never hand-edit), which the download card
(`_includes/book-download.html`, on the home page and `/book/`) reads. The PDF is
committed, not built in CI, so **re-run it after editing a term doc or skill**;
`source_sha256` in `book.yml` hashes the sources it was built from. The front
matter is a cover (the home page's "Why three layers" figures redrawn: the
UI-Server-State wordmark, the three sides as panels with their frameworks
feeding in), a title page with the author from `_config.yml`, and a page per
part. Chapter openers copy the term page's header (big centred logo, centred
title); the contents and part openers use the terminology page's orange tile.

## Doc reviewer subagent

A custom subagent at `.claude/agents/doc-reviewer.md` reviews terminology docs (`docs/{ui,server,state}/*.md`) for readability + learner engagement, with durable memory in `.github/doc-review/state.json`. **Before opening a PR that touches any doc under those paths**: list the modified docs, invoke the `doc-reviewer` subagent on each (one at a time so memory updates are resumable), commit any fixes it applies, and surface in the PR description any issues it reports. The agent is allowed to fix small issues in place (paragraph rewrites, stale headings, missing transitions) but stops and reports for anything structural or that would touch >40 lines. See `.github/doc-review/README.md` for the schema and workflow.
