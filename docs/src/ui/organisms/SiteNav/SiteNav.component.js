/**
 * The header's menu. On a phone the hamburger opens it as a column. The Learn
 * list opens on a click everywhere; the stylesheet also opens it on hover and
 * keyboard focus on a desktop. Escape or a click elsewhere closes both.
 * With `shrinks`, the name gives way to a larger logo once the page scrolls.
 */
import { AppElement } from "elegant/utils/element.js";

export default class SiteNav extends AppElement {
  static props = { shrinks: "boolean" };

  setup() {
    this.toggle = this.$(".nav-toggle");
    this.dropdown = this.$(".has-dropdown");
    this.learn = this.$(".navlink-dropdown");

    this.listen(this.toggle, "click", () => this.openMenu(!this.isOpen));
    this.listen(this.learn, "click", () => this.openLearn(!this.dropdown.hasAttribute("data-open")));
    this.listen(this.$(".site-menu"), "click", (event) => {
      if (event.target.closest("a")) this.openMenu(false);
    });
    this.listen(document, "click", ({ target }) => {
      if (!this.contains(target)) this.openMenu(false);
      if (!this.dropdown.contains(target)) this.openLearn(false);
    });
    this.listen(document, "keydown", ({ key }) => {
      if (key !== "Escape") return;
      this.openLearn(false);
      if (!this.isOpen) return;
      this.openMenu(false);
      this.toggle.focus();
    });
    if (this.shrinks) {
      const shrink = () => this.classList.toggle("scrolled", scrollY > 10);
      this.listen(window, "scroll", shrink, { passive: true });
    }
  }

  get isOpen() {
    return this.classList.contains("is-open");
  }

  openMenu(isOpen) {
    this.classList.toggle("is-open", isOpen);
    this.toggle.setAttribute("aria-expanded", String(isOpen));
    this.toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }

  openLearn(isOpen) {
    this.dropdown.toggleAttribute("data-open", isOpen);
    this.learn.setAttribute("aria-expanded", String(isOpen));
  }
}
