/** Pick a template: its three brands, the command that copies it, and its demos. */
import { AppElement } from "elegant/utils/element.js";

export default class BoilerplatePicker extends AppElement {
  setup() {
    const select = this.$("select");
    this.listen(select, "change", () => this.show(select.value));
  }

  /** A template's name is its three parts: chota-react-saga. */
  show(name) {
    const parts = name.split("-");
    this.$$("[data-layer]").forEach((image, i) => {
      image.src = new URL(`${parts[i]}.png`, image.src);
    });
    this.$("pre").textContent = `npx elegant ${name}`;
    // Each link differs from the one in the page by its last part only.
    this.$$("[data-demo], [data-storybook]").forEach((link) => {
      link.href = new URL(name, link.href);
    });
  }
}
