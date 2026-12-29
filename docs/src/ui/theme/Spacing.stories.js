/**
 * The **S** in SCARFS. Nine steps for padding, margins and gaps. The check fails
 * when a component writes a step as a number. A few old values between two steps
 * are still numbers.
 */
import { html } from "lit-html";
import { tokenTable } from "#storybook/tokens.js";

export default { title: "Foundation/Spacing" };

export const Steps = {
  render: () => tokenTable(["spacer"], (name) => html`<div style="width: var(${name}); height: 1rem; background: var(--color-accent)"></div>`),
};
