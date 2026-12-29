import { html, nothing } from "lit-html";
import { image } from "#storybook/parts.js";

export default {
  title: "Molecules/TermCard",
  args: { logo: "atom", layer: "UI", title: "Atom", insight: "An atom takes props and reports events. It owns nothing else." },
  render: ({ logo, layer, title, insight }) => html`<aside class="lesson-term" aria-label="The term this lesson teaches">
    <a class="lesson-term__tile" href="../ui/atom.html" tabindex="-1" aria-hidden="true">
      <app-logo-tile><img src=${image(`logos/${logo}.png`)} alt="" width="48" height="48" /></app-logo-tile>
    </a>
    <div class="lesson-term__body">
      <p class="lesson-term__label">The term · ${layer} layer</p>
      <p class="lesson-term__name"><a href="../ui/atom.html">${title} <span class="lesson-term__more">— read the full doc</span></a></p>
      ${insight ? html`<p class="lesson-term__insight"><strong>Key insight.</strong> ${insight}</p>` : nothing}
    </div>
  </aside>`,
};

export const Default = {};
export const NoInsight = { args: { insight: "" } };
export const Phone = { globals: { viewport: { value: "phone" } } };
