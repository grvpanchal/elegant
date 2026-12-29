/** What was finished last, and the one step that follows from it. */
import { html, nothing } from "lit-html";
import { RenderedElement } from "elegant/utils/rendered.js";
import { ago } from "elegant/utils/text.js";

const link = ({ title, url }) => (url ? html`<a href=${url}>${title}</a>` : title);

export default class ContinueCard extends RenderedElement {
  static props = {
    progress: "data", // { last, next, recent } or null before anything is done
    coursesUrl: "string",
  };

  template() {
    if (!this.progress) return this.empty();
    const { last, next, recent } = this.progress;
    return html`
      <p class="dash-card__lede">Last completed: ${link(last)}${last.at ? ` · ${ago(last.at)}` : ""}</p>
      ${next
        ? html`<p class="dash-continue__context">Next in ${next.context}</p>
            <a class="button button--primary" href=${next.url}>Continue: ${next.title}</a>`
        : html`<p class="note note--empty">
            You have finished everything there is. New questions and courses land here first.
          </p>`}
      ${recent.length ? this.recent(recent) : nothing}
    `;
  }

  empty() {
    return html`<p class="note note--empty">Nothing started yet. The first lesson of a course is a three-minute read.</p>
      <a class="button button--primary" href=${this.coursesUrl}>Browse the free courses</a>`;
  }

  recent(items) {
    return html`<div class="dash-recent">
      <h3 class="dash-recent__title">Recently completed</h3>
      <ol class="dash-recent__list">
        ${items.map((item) => html`<li>${link(item)}<span class="dash-recent__when"> · ${ago(item.at)}</span></li>`)}
      </ol>
    </div>`;
  }
}
