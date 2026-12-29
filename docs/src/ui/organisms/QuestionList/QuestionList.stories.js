import { html, nothing } from "lit-html";

const questions = [
  { title: "Action creators", format: "coding", difficulty: "easy", minutes: 15, isDone: true },
  { title: "Props and their defaults", format: "quiz", difficulty: "medium", minutes: 5 },
  { title: "Teach an agent your folder structure", format: "harness", difficulty: "hard", minutes: 40 },
];

const row = ({ title, format, difficulty, minutes, isDone }) => html`<li class="question-row">
  <label class="question-row__check">
    <app-progress-check .done=${Boolean(isDone)}><input type="checkbox" /></app-progress-check>
    <span class="sr-only">Mark ${title} done</span>
  </label>
  <a class="question-row__link" href="../practice/">${title}</a>
  <span class="question-row__meta">
    <app-tag tone=${format}>${format}</app-tag> <app-tag tone=${difficulty}>${difficulty}</app-tag> <app-tag>${minutes} min</app-tag>
  </span>
</li>`;

export default {
  title: "Organisms/QuestionList",
  args: { rows: questions, isNumbered: false },
  render: ({ rows, isNumbered }) =>
    isNumbered
      ? html`<ol class="question-list question-list--numbered">${rows.map(row)}</ol>`
      : html`<ul class="question-list">${rows.length ? rows.map(row) : nothing}</ul>`,
};

export const Default = {};
export const Numbered = { args: { isNumbered: true } };
export const Phone = { globals: { viewport: { value: "phone" } } };
