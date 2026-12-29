/** Courses, or plans: how far each has got, and the button that carries on. */
import { html } from "lit-html";
import { RenderedElement } from "elegant/utils/rendered.js";
import { percent, plural } from "elegant/utils/text.js";

export default class ProgressRows extends RenderedElement {
  static props = {
    kind: "string", // "courses" or "plans", for the container
    rows: "data", // [{ title, url, done, total, unit, action: { label, url } }]
  };

  template() {
    return html`<ul class="dash-rows">
      ${this.rows.map(
        ({ title, url, done, total, unit, action }) => html`<li
          class="dash-row ${total && done === total ? "is-complete" : ""}"
        >
          <div class="dash-row__head">
            <a class="dash-row__title" href=${url}>${title}</a>
            <span class="dash-row__count">${done} of ${plural(total, unit)} · ${percent(done, total)}%</span>
          </div>
          <app-progress-bar value=${percent(done, total)}></app-progress-bar>
          <a class="button button--primary button--small" href=${action.url}>${action.label}</a>
        </li>`,
      )}
    </ul>`;
  }
}
