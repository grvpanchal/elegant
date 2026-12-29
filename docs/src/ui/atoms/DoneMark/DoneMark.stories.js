import { html } from "lit-html";
import { expect } from "storybook/test";

export default {
  title: "Atoms/DoneMark",
  component: "app-done-mark",
  args: { done: true, label: "done" },
  render: ({ done, label }) => html`Atom <app-done-mark class="lesson-outline__done" .done=${done} hidden>${label}</app-done-mark>`,
};

export const Done = {};
export const NotDone = {
  args: { done: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("done")).not.toBeVisible();
  },
};
