import { html } from "lit-html";
import { part } from "#storybook/parts.js";
import CourseContents, { Default as Contents } from "elegant/ui/organisms/CourseContents/CourseContents.stories.js";

export default {
  title: "Templates/Course",
  args: { title: "The UI layer", summary: "From an atom to a page, one term at a time.", outcomes: ["Say what belongs in an atom", "Split a page into the five levels"] },
  render: ({ title, summary, outcomes }) => html`<article class="course">
    <p class="course__kicker">Free course · UI</p>
    <h1 class="course__title">${title}</h1>
    <p class="course__summary">${summary}</p>
    <p class="course__meta">4 modules · 14 lessons · about 40 min of reading · no signup</p>
    <div class="course__progress">${part("progress-tracker", { done: 2 })} <a class="button button--primary" href="../courses/">Continue: Molecule</a></div>
    <section class="course__section" aria-labelledby="learn-heading">
      <h2 id="learn-heading">What you will be able to do</h2>
      <ul class="course__outcomes">
        ${outcomes.map((line) => html`<li>${line}</li>`)}
      </ul>
    </section>
    <section class="course__section" aria-labelledby="contents-heading">
      <h2 id="contents-heading">Course contents</h2>
      ${CourseContents.render({ ...CourseContents.args, ...Contents.args })}
    </section>
  </article>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
