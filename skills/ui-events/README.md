# UI Events

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant/ui-events)

> `ui-events` — an [Agent Skill](https://agentskills.io) from [elegant](../../README.md).

Event design — what each layer reports and with which payload, component events that stop at the parent, preventDefault vs stopPropagation, native keyboard behaviour, delegation for hand-written DOM, passive listeners, and cleanup. Use when naming callbacks, wiring click/keyboard/scroll handlers, or fixing double-firing and leaked listeners.

## When to use

Deciding which layer adds the id to an event; choosing whether a custom event bubbles or crosses a shadow root; removing Enter/Space handlers from native buttons; adding passive scroll/touch listeners; cleaning up listeners in useEffect return; choosing preventDefault vs stopPropagation.

## Install

Add this skill to your agent with the [skills.sh](https://skills.sh) CLI:

```sh
npx skills add grvpanchal/elegant --skill ui-events
```

Or copy the [`ui-events/`](.) folder into your agent's skills directory.

## Auto-activates on

Agents surface this skill when editing files matching:

- `**/components/**/*.{jsx,tsx,vue,js,ts}`
- `**/ui/**/*.{jsx,tsx,vue,js,ts}`

## Full guidance

See [`SKILL.md`](./SKILL.md) for the complete pattern, examples, and review checklist.
