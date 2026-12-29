import { html } from "lit-html";
import { expect, fn } from "storybook/test";

export default {
  title: "Atoms/ProgressCheck",
  component: "app-progress-check",
  args: { done: false, label: "Mark “Atom” complete", onToggle: fn() },
  render: ({ done, label, onToggle }) => html`<label>
    <app-progress-check key="ui/atom" .done=${done} @toggle=${({ detail }) => onToggle(detail)}><input type="checkbox" /></app-progress-check>
    ${label}
  </label>`,
};

export const NotDone = {};
export const Done = {
  args: { done: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox")).toBeChecked();
  },
};
export const Ticked = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: args.label }));
    await expect(args.onToggle).toHaveBeenCalledWith({ key: "ui/atom", done: true });
  },
};
