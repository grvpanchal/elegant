# Server App Shell

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant/server-app-shell)

> `server-app-shell` — an [Agent Skill](https://agentskills.io) from [elegant](../../README.md).

App Shell architecture — what every route shares and can draw before data arrives (providers, header, nav, error and loading boundaries), optionally cached by a service worker. Use when changing the root layout or App.jsx, adding a global provider, placing error or Suspense boundaries, or caching the shell for a PWA.

## When to use

Changing App.jsx, the root layout or the entry file; deciding whether a provider belongs at the root or in one page; placing error and Suspense boundaries; reviewing a feature diff that touches the shell; deciding whether to cache the shell for a PWA.

## Install

Add this skill to your agent with the [skills.sh](https://skills.sh) CLI:

```sh
npx skills add grvpanchal/elegant --skill server-app-shell
```

Or copy the [`server-app-shell/`](.) folder into your agent's skills directory.

## Auto-activates on

Agents surface this skill when editing files matching:

- `**/shell/**/*.{jsx,tsx,js,ts}`
- `**/layout/**/*.{jsx,tsx}`
- `**/app/**/*.{jsx,tsx}`
- `**/App.{jsx,tsx,js,ts,vue}`
- `**/app.{component,config}.ts`

## Full guidance

See [`SKILL.md`](./SKILL.md) for the complete pattern, examples, and review checklist.
