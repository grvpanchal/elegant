import { html } from "lit-html";

export default {
  title: "Molecules/QuestionMeta",
  args: { format: "coding", difficulty: "easy", layer: "state", minutes: 15, skill: "state-actions", isDone: false },
  argTypes: { difficulty: { control: "select", options: ["easy", "medium", "hard"] } },
  render: ({ format, difficulty, layer, minutes, skill, isDone }) => html`<ul class="question-meta">
    <li class="question-meta__item question-meta__item--format">${format}</li>
    <li class="question-meta__item question-meta__item--${difficulty}">${difficulty}</li>
    <li class="question-meta__item">${layer}</li>
    <li class="question-meta__item">${minutes} min</li>
    <li class="question-meta__item question-meta__item--skill"><a href="../skills/${skill}/SKILL.md">${skill}</a></li>
    <li class="question-meta__item question-meta__item--done">
      <label><app-progress-check key="action-creators" .done=${isDone}><input type="checkbox" /></app-progress-check> mark done</label>
    </li>
  </ul>`,
};

export const Easy = {};
export const Medium = { args: { format: "quiz", difficulty: "medium" } };
export const Hard = { args: { format: "system-design", difficulty: "hard", minutes: 45 } };
export const Done = { args: { isDone: true } };
export const Phone = { args: Hard.args, globals: { viewport: { value: "phone" } } };
