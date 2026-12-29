/** A card to print, for a plan that is finished. Reports `export`. */
import { AppElement } from "elegant/utils/element.js";
import { percent } from "elegant/utils/text.js";

export default class Certificate extends AppElement {
  static props = { entries: "data" }; // everything this learner has done, by key

  setup() {
    this.listen(this.$("form"), "submit", (event) => {
      event.preventDefault();
      this.print(new FormData(event.target));
    });
    this.listen(this.$("[data-export]"), "click", () => this.emit("export"));
  }

  print(form) {
    const plan = this.$(`option[value="${form.get("plan")}"]`);
    const keys = plan.dataset.keys.split(" ");
    const done = keys.filter((key) => this.entries[key]).length;
    const note = this.$(".certificate__note");
    const card = this.$(".certificate");
    card.hidden = done < keys.length;
    note.hidden = !card.hidden;
    if (card.hidden) {
      note.textContent = `That plan is ${percent(done, keys.length)}% done — finish every step to print it.`;
      return;
    }
    this.$(".certificate__name").textContent = form.get("name").trim() || "Anonymous learner";
    this.$(".certificate__body strong").textContent = plan.textContent.trim();
    this.$(".certificate__score").textContent = `${keys.length} questions completed`;
    this.$(".certificate__date").textContent = new Date().toLocaleDateString();
    window.print();
  }
}
