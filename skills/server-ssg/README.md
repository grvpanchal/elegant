# Server SSG

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant/server-ssg)

> `server-ssg` — an [Agent Skill](https://agentskills.io) from [elegant](../../README.md).

Static Site Generation — build-time HTML pre-rendering, generateStaticParams (App Router) or getStaticProps/getStaticPaths (Pages Router), a maximum age per value, ISR and on-demand refresh, and what an unlisted path does. Use when choosing SSG vs SSR for a route, tuning ISR revalidation, or handling dynamic-route pre-rendering for blogs, docs, and marketing pages.

## When to use

Deciding SSG vs SSR vs CSR for a given page; listing static paths with generateStaticParams; deciding what an unlisted path answers; choosing how old each value on a static page may be and how it is refreshed.

## Install

Add this skill to your agent with the [skills.sh](https://skills.sh) CLI:

```sh
npx skills add grvpanchal/elegant --skill server-ssg
```

Or copy the [`server-ssg/`](.) folder into your agent's skills directory.

## Auto-activates on

Agents surface this skill when editing files matching:

- `**/{app,pages}/**/*.{jsx,tsx,vue,md,mdx}`
- `**/*static*.{js,ts}`

## Full guidance

See [`SKILL.md`](./SKILL.md) for the complete pattern, examples, and review checklist.
