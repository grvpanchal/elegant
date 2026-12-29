import { html } from "lit-html";

const link = ({ dir, title }, side) => html`<a class="lesson-pager__link lesson-pager__link--${side}" href="../courses/">
  <span class="lesson-pager__dir">${dir}</span>
  <span class="lesson-pager__title">${title}</span>
</a>`;

export default {
  title: "Molecules/Pager",
  args: { previous: { dir: "Previous lesson", title: "Element" }, next: { dir: "Next lesson", title: "Molecule" } },
  render: ({ previous, next }) => html`<nav class="lesson-pager" aria-label="Lessons">${link(previous, "prev")} ${link(next, "next")}</nav>`,
};

export const Middle = {};
export const FirstLesson = { args: { previous: { dir: "Course overview", title: "The UI layer" } } };
export const LastLesson = { args: { next: { dir: "Last lesson — well done", title: "See your dashboard" } } };
export const Phone = { globals: { viewport: { value: "phone" } } };
