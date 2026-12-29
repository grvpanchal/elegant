/**
 * <app-done-mark key="ui/atom" hidden>done</app-done-mark>
 *
 * Words that appear once the work is.
 */
import { AppElement } from "elegant/utils/element.js";

export default class DoneMark extends AppElement {
  static props = { key: "string", done: "boolean" };

  update() {
    this.hidden = !this.done;
  }
}
