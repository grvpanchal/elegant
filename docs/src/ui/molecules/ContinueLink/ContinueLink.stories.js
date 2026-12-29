import { html } from "lit-html";
import { expect } from "storybook/test";

const lessons = [
  { key: "lesson:ui/atom", title: "Atom", url: "../courses/ui-layer/atom.html" },
  { key: "lesson:ui/molecule", title: "Molecule", url: "../courses/ui-layer/molecule.html" },
];

export default {
  title: "Molecules/ContinueLink",
  component: "app-continue-link",
  args: { lessons, done: 0, next: lessons[0].key },
  render: ({ lessons: all, done, next }) => html`<app-continue-link .lessons=${all} .done=${done} .next=${next}
    ><a class="button button--primary" href=${all[0].url}>Start course</a></app-continue-link
  >`,
};

export const NotStarted = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toHaveTextContent("Start course");
  },
};
export const Started = {
  args: { done: 1, next: lessons[1].key },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toHaveTextContent("Continue: Molecule");
    await expect(canvas.getByRole("link")).toHaveAttribute("href", lessons[1].url);
  },
};
export const Finished = { args: { done: 2, next: "" } };
