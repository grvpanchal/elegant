/**
 * <app-copy-button value="…"><button>Copy</button></app-copy-button>
 *
 * The button inside is a real one and may hold words or an icon. An icon needs a
 * [role="status"] beside it, which is where "Copied" is said.
 */
import { AppElement } from "elegant/utils/element.js";

const SHOWN_MS = 2000;

export default class CopyButton extends AppElement {
  static props = { value: "string" };

  setup() {
    this.button = this.$("button");
    this.status = this.$("[role=status]") ?? this.button;
    this.label = this.status.textContent;
    this.listen(this.button, "click", () => this.copy());
  }

  async copy() {
    let copied = true;
    try {
      await navigator.clipboard.writeText(this.value);
    } catch {
      copied = false; // no permission, or not a secure page
    }
    this.button.classList.toggle("copied", copied);
    this.status.textContent = copied ? "Copied!" : "Could not copy";
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.button.classList.remove("copied");
      this.status.textContent = this.label;
    }, SHOWN_MS);
  }
}
