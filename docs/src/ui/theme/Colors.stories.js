/**
 * The **C** in SCARFS. A component uses the name of a colour and never the colour.
 * There are two oranges on purpose: `--color-brand` is for headings, tiles and
 * hairlines, `--color-accent` for filled buttons and small text, where white on
 * the brand orange would be too faint to read.
 */
import { html } from "lit-html";
import { tokenTable } from "#storybook/tokens.js";

export default {
  title: "Foundation/Colors",
  argTypes: { groups: { description: "what the names start with, after --color-" } },
  render: ({ groups }) =>
    tokenTable(
      groups.map((group) => `color-${group}`),
      (name) => html`<div style="width: 8rem; height: 2rem; background: var(${name}); border: 1px solid var(--color-line); border-radius: var(--radius-small)"></div>`,
    ),
};

export const Brand = { args: { groups: ["brand", "accent", "tint", "link", "focus"] } };
export const PageAndText = { args: { groups: ["page", "surface", "ink", "text", "line", "skip-link"] } };
export const OnAccent = { args: { groups: ["on-accent"] } };
export const States = { args: { groups: ["pass", "warn", "fail", "info"] } };
export const Code = { args: { groups: ["code", "inline-code", "key", "token", "console", "resize", "terminal", "step-line"] } };
export const Header = { args: { groups: ["nav"] } };
export const Activity = { args: { groups: ["heat"] } };
