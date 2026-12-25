# UI DOM

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant/ui-dom)

> `ui-dom` — an [Agent Skill](https://agentskills.io) from [elegant](../../README.md).

DOM access rules — the DOM is output of state, refs vs querySelector, textContent vs innerHTML (XSS risk), reading layout before writing it, and why direct DOM mutation inside React/Vue breaks reconciliation. Use when writing vanilla JS helpers, deciding between refs and querySelector, or debugging framework-vs-DOM conflicts.

## When to use

Writing vanilla-JS DOM code; separating layout reads from writes; using refs instead of querySelector inside React/Vue; avoiding innerHTML with untrusted input; understanding HTML source vs live DOM.

## Install

Add this skill to your agent with the [skills.sh](https://skills.sh) CLI:

```sh
npx skills add grvpanchal/elegant --skill ui-dom
```

Or copy the [`ui-dom/`](.) folder into your agent's skills directory.

## Auto-activates on

Agents surface this skill when editing files matching:

- `**/components/**/*.{jsx,tsx,vue,js,ts}`
- `**/ui/**/*.{jsx,tsx,vue,js,ts}`

## Full guidance

See [`SKILL.md`](./SKILL.md) for the complete pattern, examples, and review checklist.
