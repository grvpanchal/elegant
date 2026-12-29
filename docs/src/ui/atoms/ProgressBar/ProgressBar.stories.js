import { expect } from "storybook/test";

export default {
  title: "Atoms/ProgressBar",
  component: "app-progress-bar",
  args: { value: 40, label: "Question bank" },
  argTypes: { value: { description: "percent" }, label: { description: "empty when the number is written beside it" } },
};

export const Started = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar", { name: "Question bank" })).toHaveAttribute("aria-valuenow", "40");
  },
};
export const Empty = { args: { value: 0 } };
export const Complete = { args: { value: 100 } };
export const Decorative = {
  args: { label: "" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("progressbar")).toBe(null);
    await expect(canvasElement.querySelector("app-progress-bar")).toHaveAttribute("aria-hidden", "true");
  },
};
