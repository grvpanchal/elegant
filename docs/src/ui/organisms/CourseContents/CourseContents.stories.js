import { html } from "lit-html";

const lessons = [
  { title: "Element", meta: "Element · 3 min", isDone: true },
  { title: "Atom", meta: "Atom · 4 min" },
  { title: "Molecule, and where it stops being one", meta: "Molecule · 3 min" },
];

export default {
  title: "Organisms/CourseContents",
  args: { title: "Atomic design", summary: "The five sizes a component comes in.", lessons },
  render: ({ title, summary, lessons: all }) => html`<section class="course-module" aria-labelledby="module-1">
    <h3 class="course-module__title" id="module-1"><span class="course-module__num">Module 1</span> ${title}</h3>
    <p class="course-module__summary">${summary}</p>
    <ol class="course-lessons">
      ${all.map(
        (lesson, i) => html`<li class="course-lesson">
          <label class="course-lesson__check">
            <app-progress-check key="lesson:${i}" .done=${Boolean(lesson.isDone)}><input type="checkbox" /></app-progress-check>
            <span class="sr-only">Mark “${lesson.title}” complete</span>
          </label>
          <span class="course-lesson__num" aria-hidden="true">0${i + 1}</span>
          <a class="course-lesson__link" href="../courses/ui-layer/atom.html">${lesson.title}</a>
          <span class="course-lesson__meta">${lesson.meta}</span>
        </li>`,
      )}
    </ol>
  </section>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
