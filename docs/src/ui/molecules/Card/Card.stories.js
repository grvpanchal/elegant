import { html, nothing } from "lit-html";
import { part } from "#storybook/parts.js";

const card = ({ title, summary, meta, hasProgress }) => html`<li class="card">
  <h3 class="card__title"><a href="../courses/">${title}</a></h3>
  <p class="card__summary">${summary}</p>
  <p class="card__meta">${meta}</p>
  ${hasProgress ? part("progress-tracker", { done: 2 }) : nothing}
</li>`;

const UI = { title: "The UI layer", summary: "From an atom to a page, one term at a time.", meta: "4 modules · 14 lessons · about 40 min" };
const STATE = { title: "The state layer", summary: "Actions, reducers, selectors and operations.", meta: "3 modules · 9 lessons · about 25 min" };
const SERVER = { title: "The server layer", summary: "What happens before the browser has anything to draw.", meta: "5 modules · 16 lessons · about 45 min" };

export default {
  title: "Molecules/Card",
  args: { cards: [UI], isRow: false },
  argTypes: { isRow: { description: "one row on a desktop, for a list of three" } },
  render: ({ cards, isRow }) => html`<ul class="card-list${isRow ? " card-list--row" : ""}">
    ${cards.map(card)}
  </ul>`,
};

export const Default = {};
export const WithProgress = { args: { cards: [{ ...UI, hasProgress: true }] } };
export const LongText = {
  args: {
    cards: [
      {
        title: "Everything a frontend interview has ever asked about state, in the order it gets hard",
        summary: "It starts with a counter and ends with an offline queue. Each step keeps the one before it working, which is the part an interviewer is really watching. ".repeat(2),
        meta: "47 questions",
      },
      STATE,
    ],
  },
};
export const Grid = { args: { cards: [UI, SERVER, STATE] } };
export const Row = { args: { cards: [UI, SERVER, STATE], isRow: true } };
export const Phone = { args: { cards: [UI, SERVER, STATE], isRow: true }, globals: { viewport: { value: "phone" } } };
