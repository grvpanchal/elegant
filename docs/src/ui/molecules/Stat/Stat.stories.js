import { html } from "lit-html";

const stat = ({ value, label }) => html`<li class="dash-stat">
  <strong class="dash-stat__value">${value}</strong> <span class="dash-stat__label">${label}</span>
</li>`;

export default {
  title: "Molecules/Stat",
  args: { stats: [{ value: 12, label: "of 47 questions solved" }] },
  render: ({ stats }) => html`<ul class="dash-stats">
    ${stats.map(stat)}
  </ul>`,
};

export const One = {};
export const Four = {
  args: {
    stats: [
      { value: 12, label: "of 47 questions solved" },
      { value: 8, label: "of 39 lessons complete" },
      { value: 5, label: "of 62 terms mastered" },
      { value: 3, label: "day streak" },
    ],
  },
};
export const Phone = { args: Four.args, globals: { viewport: { value: "phone" } } };
