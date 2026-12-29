import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

export default {
  title: "Molecules/ProgressTracker",
  component: "app-progress-tracker",
  args: { done: 2, onClear: fn() },
  argTypes: { done: { description: "how many of the five keys are done" } },
  render: (args) => part("progress-tracker", args),
};

export const NotStarted = { args: { done: 0 } };
export const Started = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2 of 5 done (40%)")).toBeVisible();
    await expect(canvas.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
  },
};
export const Complete = { args: { done: 5 } };
export const Cleared = {
  play: async ({ args, canvas, userEvent }) => {
    const { confirm } = window;
    window.confirm = () => false;
    await userEvent.click(canvas.getByRole("button", { name: "Clear progress" }));
    await expect(args.onClear).not.toHaveBeenCalled();
    window.confirm = () => true;
    await userEvent.click(canvas.getByRole("button", { name: "Clear progress" }));
    await expect(args.onClear).toHaveBeenCalled();
    window.confirm = confirm;
  },
};
