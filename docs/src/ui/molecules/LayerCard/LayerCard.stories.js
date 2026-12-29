import { html } from "lit-html";
import { image } from "#storybook/parts.js";

const ui = { logo: "component", title: "UI", text: "Atoms, molecules, organisms, skeletons and templates, each with a story, a style and a test." };
const server = { logo: "ssr", title: "Server", text: "Pages, containers and the app shell: routing, SSR and SSG, proxies and headers." };
const state = { logo: "store", title: "State", text: "Actions, reducers, selectors and operations in one folder per feature." };

export default {
  title: "Molecules/LayerCard",
  args: { layers: [ui] },
  render: ({ layers }) => html`<div class="landing-layers">
    ${layers.map(
      ({ logo, title, text }) => html`<a class="landing-layer" href="../ui/">
        <app-logo-tile size="large"><img src=${image(`logos/${logo}.png`)} alt="" width="56" height="56" /></app-logo-tile>
        <h3>${title}</h3>
        <p>${text}</p>
        <span class="landing-layer__more">Explore the ${title} layer →</span>
      </a>`,
    )}
  </div>`,
};

export const One = {};
export const Three = { args: { layers: [ui, server, state] } };
export const Phone = { args: Three.args, globals: { viewport: { value: "phone" } } };
