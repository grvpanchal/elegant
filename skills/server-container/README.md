# Server Container

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant/server-container)

> `server-container` — an [Agent Skill](https://agentskills.io) from [elegant](../../README.md).

Container/presentational component split — "smart" containers select from the store, turn events into actions, and trigger the first load; "dumb" organisms render the props, including loading/error/empty states. Use when extracting data logic from views, introducing custom hooks, or reviewing `*Container` components.

## When to use

Splitting a component into container + presentational pair; connecting a view to Redux/NgRx/Pinia; extracting reusable data logic into a custom hook; reviewing whether a presentational component accidentally imports store code.

## Install

Add this skill to your agent with the [skills.sh](https://skills.sh) CLI:

```sh
npx skills add grvpanchal/elegant --skill server-container
```

Or copy the [`server-container/`](.) folder into your agent's skills directory.

## Auto-activates on

Agents surface this skill when editing files matching:

- `**/containers/**/*.{js,jsx,ts,tsx,vue}`
- `**/*Container*.{js,jsx,ts,tsx,vue}`

## Full guidance

See [`SKILL.md`](./SKILL.md) for the complete pattern, examples, and review checklist.
