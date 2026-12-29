/** Questions solved, as bars, by each way of slicing the bank. */
import { html } from "lit-html";
import { RenderedElement } from "elegant/utils/rendered.js";
import { percent } from "elegant/utils/text.js";

const bar = ({ label, done, total }) => html`<li class="dash-bar ${done === total ? "is-complete" : ""}">
  <span class="dash-bar__label">${label}</span>
  <span class="dash-bar__value">${done} / ${total}</span>
  <app-progress-bar value=${percent(done, total)}></app-progress-bar>
</li>`;

export default class Breakdown extends RenderedElement {
  static props = { groups: "data" }; // [{ title, bars: [{ label, done, total }] }]

  template() {
    return this.groups.map(
      ({ title, bars }) => html`<div class="dash-breakdown__group">
        <h3 class="dash-breakdown__title">${title}</h3>
        <ul class="dash-bars">
          ${bars.map(bar)}
        </ul>
      </div>`,
    );
  }
}
