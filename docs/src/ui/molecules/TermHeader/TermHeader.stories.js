import { html } from "lit-html";
import { image } from "#storybook/parts.js";

export default {
  title: "Molecules/TermHeader",
  args: { logo: "atom", title: "Atom" },
  parameters: { layout: "fullscreen" },
  render: ({ logo, title }) => html`<div class="main-content">
    <img class="term-header__logo" src=${image(`logos/${logo}.png`)} alt="" width="256" height="256" />
    <h1>${title}</h1>
  </div>`,
};

export const Default = {};
export const LongestTitle = { args: { logo: "authentication", title: "Authentication" }, globals: { viewport: { value: "phone" } } };
