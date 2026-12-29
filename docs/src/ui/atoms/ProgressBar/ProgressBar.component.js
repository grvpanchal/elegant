/**
 * <app-progress-bar value="40" label="Question bank"></app-progress-bar>
 *
 * With a label it is announced as a progress bar. Without one it only repeats
 * the number printed next to it, so it is hidden from a screen reader.
 */
import { AppElement } from "elegant/utils/element.js";

export default class ProgressBar extends AppElement {
  static props = { value: "number", label: "string" };

  update() {
    this.style.setProperty("--done", this.value);
    if (!this.label) {
      this.setAttribute("aria-hidden", "true");
      return;
    }
    this.setAttribute("role", "progressbar");
    this.setAttribute("aria-label", this.label);
    this.setAttribute("aria-valuemin", "0");
    this.setAttribute("aria-valuemax", "100");
    this.setAttribute("aria-valuenow", String(this.value));
  }
}
