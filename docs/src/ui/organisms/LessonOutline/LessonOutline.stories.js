import { html } from "lit-html";

export default {
  title: "Organisms/LessonOutline",
  args: { isOpen: true, current: 1, done: 1, lessons: ["Element", "Atom", "Molecule"] },
  render: ({ isOpen, current, done, lessons }) => html`<details class="lesson-outline" ?open=${isOpen}>
    <summary>Course contents (${lessons.length} lessons)</summary>
    <p class="lesson-outline__module">Module 1: Atomic design</p>
    <ol class="lesson-outline__list">
      ${lessons.map(
        (title, i) => html`<li class=${i === current ? "is-current" : ""}>
          <a href="../courses/ui-layer/atom.html" aria-current=${i === current ? "page" : "false"}>${title}</a>
          <app-done-mark class="lesson-outline__done" .done=${i < done} hidden>done</app-done-mark>
        </li>`,
      )}
    </ol>
  </details>`,
};

export const Open = {};
export const Folded = { args: { isOpen: false } };
