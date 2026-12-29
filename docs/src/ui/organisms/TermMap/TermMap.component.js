/** Every term on the site, by layer, and which ones are mastered. */
import { html, nothing } from "lit-html";
import { RenderedElement } from "elegant/utils/rendered.js";
import { percent } from "elegant/utils/text.js";

const chip = ({ title, url, status, done, total }) => html`<li>
  <a
    class="term-chip term-chip--${status}"
    href=${url}
    title="${title}: ${done} of ${total} linked ${total === 1 ? "item" : "items"} done"
    ><span class="term-chip__name">${title}</span
    >${status === "none" ? nothing : html`<span class="term-chip__state">${status}</span>`}<span class="sr-only">
      — ${done} of ${total} done</span
    ></a
  >
</li>`;

export default class TermMap extends RenderedElement {
  static props = { layers: "data" }; // [{ label, mastered, started, terms: [{ title, url, status, done, total }] }]

  template() {
    return this.layers.map(
      ({ label, mastered, started, terms }) => html`<div class="dash-terms__layer">
        <h3 class="dash-terms__title">
          ${label}<span class="dash-terms__count">${mastered} of ${terms.length} mastered · ${started} started</span>
        </h3>
        <app-progress-bar value=${percent(mastered, terms.length)}></app-progress-bar>
        <ul class="term-chips">
          ${terms.map(chip)}
        </ul>
      </div>`,
    );
  }
}
