import { html } from "lit-html";
import { image } from "#storybook/parts.js";

export default {
  title: "Organisms/BookContents",
  args: { part: "The UI Side", page: 8, chapters: [["element", "Element"], ["atom", "Atom"], ["molecule", "Molecule"], ["organism", "Organism"]] },
  render: ({ part, page, chapters }) => html`<section class="book-contents" aria-label="Contents">
    <h3 class="book-contents__part">Part I: ${part} <small>(page ${page})</small></h3>
    <ol class="book-contents__list">
      ${chapters.map(
        ([logo, title], i) => html`<li class="book-contents__item">
          <a href="../ui/${logo}.html">
            <app-logo-tile size="tiny"><img src=${image(`logos/${logo}.png`)} alt="" width="28" height="28" /></app-logo-tile>
            <span>${title}</span>
            <span class="book-contents__no">Ch. ${i + 1}</span>
          </a>
        </li>`,
      )}
    </ol>
  </section>`,
};

export const Default = {};
