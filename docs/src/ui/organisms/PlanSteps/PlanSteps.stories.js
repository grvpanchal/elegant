import { html, nothing } from "lit-html";

export default {
  title: "Organisms/PlanSteps",
  args: {
    steps: [
      { title: "Atomic design", meta: "reading", isDone: true },
      { title: "Props and their defaults", meta: "quiz · easy · 10 min", note: "Do this before anything with state in it." },
      { title: "Counter component", meta: "ui-coding · medium · 25 min" },
    ],
  },
  render: ({ steps }) => html`<ol class="plan-steps">
    ${steps.map(
      ({ title, meta, note, isDone }) => html`<li class="plan-step">
        <label class="plan-step__check">
          <app-progress-check .done=${Boolean(isDone)}><input type="checkbox" /></app-progress-check>
          <span class="sr-only">Mark ${title} done</span>
        </label>
        <a class="plan-step__link" href="../practice/">${title}</a>
        <span class="plan-step__meta">${meta}</span>
        ${note ? html`<p class="plan-step__note">${note}</p>` : nothing}
      </li>`,
    )}
  </ol>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
