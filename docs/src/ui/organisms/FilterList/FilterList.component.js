/**
 * <app-filter-list noun="question"> around a filter form and its list.
 *
 * Every row is in the page already, with its facets as data attributes, so
 * filtering is instant and nothing is fetched. A control names its facet in
 * data-filter; a row with several values lists them with spaces. A link such as
 * /blog/?category=terminology or ?q=ssr opens the list filtered.
 */
import { AppElement } from "elegant/utils/element.js";
import { plural } from "elegant/utils/text.js";

const normal = (text) => (text ?? "").trim().toLowerCase();

export default class FilterList extends AppElement {
  static props = { noun: "string" };

  setup() {
    this.rows = this.$$("[data-searchtext]");
    this.controls = this.$$("[data-filter]");
    this.search = this.$("[type=search]");

    const query = new URLSearchParams(location.search);
    for (const control of this.controls) control.value = query.get(control.dataset.filter) ?? "";
    this.search.value = query.get("q") ?? "";

    this.listen(this.$("form"), "submit", (event) => event.preventDefault());
    this.listen(this.$("form"), "input", () => this.update());
    this.$$("[data-clear]").forEach((button) => this.listen(button, "click", () => this.clear()));
  }

  clear() {
    for (const control of [...this.controls, this.search]) control.value = "";
    this.update();
  }

  isWanted(row) {
    const wanted = normal(this.search.value);
    return (
      normal(row.dataset.searchtext).includes(wanted) &&
      this.controls.every(({ value, dataset }) => !value || row.dataset[dataset.filter].split(" ").includes(value))
    );
  }

  update() {
    for (const row of this.rows) row.hidden = !this.isWanted(row);
    const shown = this.rows.filter((row) => !row.hidden).length;
    this.$("output").textContent = plural(shown, this.noun);
    this.$(".filter-list__empty").hidden = shown > 0;
  }
}
