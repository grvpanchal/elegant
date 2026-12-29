/** The second **S** in SCARFS. Each shadow is named for what it lifts off the page. */
import { html } from "lit-html";
import { tokenTable } from "#storybook/tokens.js";

export default { title: "Foundation/Shadows" };

export const Lifts = {
  render: () =>
    tokenTable(["shadow"], (name) => html`<div style="width: 8rem; height: 4rem; margin: 1rem; background: var(--color-page); border-radius: var(--radius-card); box-shadow: var(${name})"></div>`),
};
