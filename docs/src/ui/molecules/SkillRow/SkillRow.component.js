/**
 * An Agent Skill in one slim row: its install command, a copy button and the
 * file. With `sticky`, on a term page, the row docks under the site header once
 * the page's h1 has scrolled away, and carries that title. The stylesheet keeps
 * docking to desktop widths.
 */
import { AppElement } from "elegant/utils/element.js";

export default class SkillRow extends AppElement {
  static props = { sticky: "boolean" };

  setup() {
    const heading = document.querySelector("main h1");
    const header = document.querySelector(".page-header-fixed");
    if (!this.sticky || !heading || !header) return;
    this.$(".skill-alert__title").textContent = heading.textContent.trim();

    // The huge bottom margin counts a heading still below the screen as visible,
    // so only one that has gone past the top docks the row.
    const observer = new IntersectionObserver(
      ([entry]) => {
        this.style.top = `${header.offsetHeight}px`;
        // A printer or a screenshot can report "not visible" for a heading that
        // is, so where it sits has the last word.
        const isPast = entry.boundingClientRect.bottom <= header.offsetHeight;
        this.classList.toggle("is-docked", isPast && !entry.isIntersecting);
      },
      { rootMargin: `-${header.offsetHeight}px 0px 1000000px 0px` },
    );
    observer.observe(heading);
    this.life.addEventListener("abort", () => observer.disconnect());
  }
}
