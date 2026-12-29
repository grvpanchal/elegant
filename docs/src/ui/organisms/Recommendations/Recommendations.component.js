/** Three questions worth doing next, and why these three. */
import { html } from "lit-html";
import { RenderedElement } from "elegant/utils/rendered.js";

export default class Recommendations extends RenderedElement {
  static props = { suggestion: "data" }; // { layer, done, total, isFirst, picks }

  template() {
    return html`<p class="dash-card__lede">${this.why()}</p>
      <ol class="dash-reco">
        ${this.suggestion.picks.map(
          ({ title, url, format, formatLabel, difficulty, minutes }) => html`<li class="dash-reco__item">
            <a class="dash-reco__link" href=${url}>${title}</a>
            <span class="dash-reco__meta">
              <app-tag tone=${format}>${formatLabel}</app-tag>
              <app-tag tone=${difficulty}>${difficulty}</app-tag>
              <app-tag>${minutes} min</app-tag>
            </span>
          </li>`,
        )}
      </ol>`;
  }

  why() {
    const { layer, done, total, isFirst } = this.suggestion;
    if (!layer) return "You have solved every question in the bank. Write one: every question is one file.";
    if (isFirst) return `Nothing solved yet, so start with the quickest questions in the ${layer} layer:`;
    return `Your weakest layer is ${layer} — ${done} of ${total} solved. Its unsolved questions, easiest first:`;
  }
}
