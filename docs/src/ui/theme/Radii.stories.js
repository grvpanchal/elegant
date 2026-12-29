/** The **R** in SCARFS. A corner for each size of thing, from a bar to a panel. */
import { html } from "lit-html";
import { tokenTable } from "#storybook/tokens.js";

export default { title: "Foundation/Radii" };

export const Corners = {
  render: () => tokenTable(["radius"], (name) => html`<div style="width: 8rem; height: 4rem; background: var(--color-accent); border-radius: var(${name})"></div>`),
};
