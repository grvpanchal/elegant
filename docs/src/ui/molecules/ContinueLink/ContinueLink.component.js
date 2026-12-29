/**
 * <app-continue-link lessons='[{ key, title, url }]'><a class="button …">Start course</a></app-continue-link>
 *
 * One button that always goes to the right lesson: the first, the next one not
 * done, or the first again when the course is finished.
 */
import { AppElement } from "elegant/utils/element.js";

export default class ContinueLink extends AppElement {
  static props = { lessons: "json", done: "number", next: "string" };

  update() {
    const [first] = this.lessons;
    if (!first) return;
    const next = this.lessons.find(({ key }) => key === this.next);
    const link = this.$("a");
    link.href = (this.done && next ? next : first).url;
    if (!this.done) link.textContent = "Start course";
    else link.textContent = next ? `Continue: ${next.title}` : "Course complete — review it";
  }
}
