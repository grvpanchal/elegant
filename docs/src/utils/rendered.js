/**
 * A component whose content comes from data the server does not have (what this
 * learner has done), so it draws itself: template() returns lit-html, and the
 * first draw replaces the placeholder Jekyll wrote.
 */
import { render } from "lit-html";
import { AppElement } from "elegant/utils/element.js";

export class RenderedElement extends AppElement {
  #drawn = false;

  update() {
    if (!this.#drawn) this.replaceChildren();
    this.#drawn = true;
    render(this.template(), this);
  }
}
