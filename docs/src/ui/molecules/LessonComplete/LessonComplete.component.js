/** The end of a lesson: tick it off, and read when that was and where it is saved. */
import { AppElement } from "elegant/utils/element.js";

export default class LessonComplete extends AppElement {
  static props = { key: "string", done: "boolean", at: "string", synced: "boolean" };

  update() {
    const when = this.at ? ` on ${new Date(this.at).toLocaleDateString()}` : "";
    const where = this.synced ? "Saved to your account." : "Saved in this browser.";
    this.$(".lesson-complete__note").textContent = this.done ? `Completed${when}. ${where}` : "";
  }
}
