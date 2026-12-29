import { html } from "lit-html";
import { lines, part } from "#storybook/parts.js";

const section = (kicker, title, body) => html`<section class="landing-section">
  <p class="landing-section__kicker">${kicker}</p>
  <h2 class="landing-section__title">${title}</h2>
  <p class="landing-section__lede">One sentence on what this section is for.</p>
  ${body}
</section>`;

export default {
  title: "Templates/Home",
  parameters: { layout: "fullscreen" },
  render: () => html`<div class="page-header">${part("site-nav-hero")} ${part("hero")}</div>
    <div class="main-content main-content--wide">
      ${section("The harness", "A section", lines())}
      <div class="landing-band">${section("The practice", "A section on a band", part("bank-totals"))}</div>
      ${section("Keep going", "The last section", part("surfaces"))}
    </div>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
