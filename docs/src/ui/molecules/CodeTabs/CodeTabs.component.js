/**
 * One tab per framework.
 *
 * An author writes a label paragraph and its code, for each framework, inside
 * <div class="code-tabs">. A tab holds every block up to the next label (Angular
 * often needs two). kramdown leaves an empty <p> at each end, so only a
 * paragraph with text is a label. Without a script it reads as a plain list of
 * labelled examples.
 */
import { AppElement } from "elegant/utils/element.js";

let count = 0;

export default class CodeTabs extends AppElement {
  static props = { selected: "number" };

  setup() {
    this.tabs ??= this.build();
    if (!this.tabs.length) return;
    this.listen(this.list, "click", (event) => {
      const index = this.tabs.indexOf(event.target.closest("[role=tab]"));
      if (index >= 0) this.selected = index;
    });
    this.listen(this.list, "keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      this.selected = (this.selected + step + this.tabs.length) % this.tabs.length;
      this.tabs[this.selected].focus();
    });
  }

  build() {
    const groups = [];
    for (const node of this.children) {
      const label = node.textContent.trim();
      if (node.localName !== "p") groups.at(-1)?.nodes.push(node);
      else if (label) groups.push({ label, nodes: [] });
    }
    if (groups.length < 2) return [];

    const id = `code-tabs-${(count += 1)}`;
    this.list = document.createElement("div");
    this.list.className = "code-tabs__list";
    this.list.setAttribute("role", "tablist");
    this.list.setAttribute("aria-label", "Framework");
    const tabs = groups.map(({ label }, i) => {
      const tab = Object.assign(document.createElement("button"), {
        type: "button",
        className: "code-tabs__tab",
        id: `${id}-tab-${i}`,
        textContent: label,
      });
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `${id}-panel-${i}`);
      return tab;
    });
    this.panels = groups.map(({ nodes }, i) => {
      const panel = Object.assign(document.createElement("div"), { className: "code-tabs__panel", id: `${id}-panel-${i}` });
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tabs[i].id);
      panel.append(...nodes);
      return panel;
    });
    this.list.append(...tabs);
    this.replaceChildren(this.list, ...this.panels);
    return tabs;
  }

  update() {
    this.tabs.forEach((tab, i) => {
      const isSelected = i === this.selected;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      this.panels[i].hidden = !isSelected;
    });
  }
}
