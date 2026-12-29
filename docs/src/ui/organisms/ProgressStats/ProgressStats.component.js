/** Four totals. The page ships with their zeros, so the numbers never jump in. */
import { AppElement } from "elegant/utils/element.js";

export default class ProgressStats extends AppElement {
  static props = { stats: "data" }; // { questions: { value, label }, lessons, terms, streak }

  update() {
    for (const [name, { value, label }] of Object.entries(this.stats ?? {})) {
      this.$(`[data-stat="${name}"]`).textContent = value;
      this.$(`[data-stat-label="${name}"]`).textContent = label;
    }
  }
}
