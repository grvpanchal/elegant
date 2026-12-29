import { html } from "lit-html";
import { image } from "#storybook/parts.js";

export default {
  title: "Molecules/TermTile",
  args: { logo: "atom", label: "Atom" },
  render: ({ logo, label }) => html`<a class="term-tile" href="../ui/atom.html" style="max-width: 7rem">
    <app-logo-tile><img src=${image(`logos/${logo}.png`)} alt="" width="48" height="48" /></app-logo-tile>
    <span class="term-tile__label">${label}</span>
  </a>`,
};

export const Default = {};
export const LongLabel = { args: { logo: "atomic-design", label: "Container and presentational components" } };
