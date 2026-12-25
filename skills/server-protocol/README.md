# Server Protocol

[![skills.sh](https://skills.sh/b/grvpanchal/elegant)](https://skills.sh/grvpanchal/elegant/server-protocol)

> `server-protocol` — an [Agent Skill](https://agentskills.io) from [elegant](../../README.md).

Protocol guidance — choosing HTTP, Server-Sent Events or WebSocket, what methods and `Cache-Control` promise, mandatory HTTPS, HSTS, security headers (CSP, `frame-ancestors`), and certificates (Let's Encrypt, mkcert for dev). Use when adding live updates, fixing stale data after a reload, hardening a deployment, or setting up trusted local-dev certificates.

## When to use

Picking a transport for live data; setting cache headers for HTML, hashed files and user data; setting up HTTPS in production or local dev (mkcert, Vite https); configuring HSTS and security headers; choosing a cert type (DV/OV/EV) or automating renewal; eliminating mixed-content warnings.

## Install

Add this skill to your agent with the [skills.sh](https://skills.sh) CLI:

```sh
npx skills add grvpanchal/elegant --skill server-protocol
```

Or copy the [`server-protocol/`](.) folder into your agent's skills directory.

## Auto-activates on

Agents surface this skill when editing files matching:

- `**/server/**/*.{js,ts}`
- `**/*ssl*.{js,ts}`
- `**/*https*.{js,ts}`

## Full guidance

See [`SKILL.md`](./SKILL.md) for the complete pattern, examples, and review checklist.
