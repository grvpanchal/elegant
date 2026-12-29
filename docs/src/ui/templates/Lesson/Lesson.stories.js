import { html } from "lit-html";
import { lines, part } from "#storybook/parts.js";
import Pager from "elegant/ui/molecules/Pager/Pager.stories.js";
import TermCard from "elegant/ui/molecules/TermCard/TermCard.stories.js";

export default {
  title: "Templates/Lesson",
  render: () => html`<article class="lesson">
    <p class="lesson__kicker">Module 1: Atomic design · Lesson 2 of 14 · 4 min read</p>
    <h1 class="lesson__title">Atom</h1>
    <p class="lesson__lede">The smallest component worth a name.</p>
    ${TermCard.render(TermCard.args)}
    <div class="lesson__body">${lines(6)}</div>
    <section class="lesson-apply" aria-labelledby="apply-heading">
      <h2 id="apply-heading">Encode it, then practise it</h2>
      ${part("skill-row")} ${part("practice-card")}
    </section>
    ${part("lesson-complete")} ${Pager.render(Pager.args)}
  </article>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
