/**
 * How far through a set of keys a learner is. `done` is how many; the keys stay
 * on the element, because the container is what knows which of them are done.
 * Reports `clear` when the learner confirms they want to start again.
 */
import { AppElement } from "elegant/utils/element.js";
import { percent } from "elegant/utils/text.js";

export default class ProgressTracker extends AppElement {
  static props = { keys: "list", done: "number" };

  setup() {
    this.label = this.$(".progress-tracker__label");
    this.bar = this.$("app-progress-bar");
    this.listen(this.$("button"), "click", () => {
      if (confirm("Clear all saved progress on this browser?")) this.emit("clear");
    });
  }

  update() {
    const total = this.keys.length;
    const value = percent(this.done, total);
    this.label.textContent = `${this.done} of ${total} done (${value}%)`;
    this.bar.setAttribute("value", value);
    this.classList.toggle("is-complete", total > 0 && this.done === total);
  }
}
