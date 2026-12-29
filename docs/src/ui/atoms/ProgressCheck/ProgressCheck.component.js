/**
 * <app-progress-check key="ui/atom"><input type="checkbox"></app-progress-check>
 *
 * The box that says a question, a reading or a lesson is done. It reports
 * `toggle` with { key, done }; whoever placed it decides what that means.
 */
import { AppElement } from "elegant/utils/element.js";

export default class ProgressCheck extends AppElement {
  static props = { key: "string", done: "boolean" };

  setup() {
    this.box = this.$("input");
    this.listen(this.box, "change", () => this.emit("toggle", { key: this.key, done: this.box.checked }));
  }

  update() {
    this.box.checked = this.done;
  }
}
