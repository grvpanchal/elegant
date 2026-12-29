/**
 * <app-table-of-contents of="post-body" hidden>
 *
 * Lists the headings the article really has, so it cannot drift from the prose.
 * It ships hidden and stays that way with fewer than two of them: a contents
 * list with one entry is noise.
 */
import { AppElement } from "elegant/utils/element.js";

const slugify = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s-]+/g, "-") || "section";

export default class TableOfContents extends AppElement {
  static props = { of: "string" };

  update() {
    const headings = [...(document.getElementById(this.of)?.querySelectorAll("h2, h3") ?? [])];
    if (headings.length < 2) return;
    const taken = new Set();
    this.$("ol").replaceChildren(
      ...headings.map((heading) => {
        let id = heading.id || slugify(heading.textContent);
        while (taken.has(id)) id += "-x";
        taken.add(id);
        heading.id = id;
        const item = document.createElement("li");
        item.className = `blog-toc__item blog-toc__item--${heading.localName}`;
        item.append(Object.assign(document.createElement("a"), { href: `#${id}`, textContent: heading.textContent }));
        return item;
      }),
    );
    this.hidden = false;
  }
}
