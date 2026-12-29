import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

export default {
  title: "Organisms/Quiz",
  component: "app-quiz",
  args: { correct: "B", onAnswered: fn() },
  argTypes: { correct: { control: "select", options: ["A", "B", "C"], description: "the right option" } },
  render: (args) => part("quiz", args),
};

const answer = (letter) => async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("radio", { name: new RegExp(`^${letter} `) }));
  await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
};

export const Unanswered = {};
export const NothingChosen = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
    await expect(canvas.getByText("Please select an answer first.")).toBeVisible();
    await expect(canvas.getByText(/^Correct answer/)).not.toBeVisible();
  },
};
export const Right = {
  play: async (context) => {
    await answer("B")(context);
    await expect(context.canvas.getByText("Correct!")).toBeVisible();
    await expect(context.args.onAnswered).toHaveBeenCalledWith({ correct: true });
  },
};
export const Wrong = {
  play: async (context) => {
    await answer("A")(context);
    await expect(context.canvas.getByText("Not quite.")).toBeVisible();
    await expect(context.canvas.getByRole("radio", { name: /^C / })).toBeDisabled();
  },
};
export const TryAgain = {
  play: async (context) => {
    const { canvas, userEvent } = context;
    await answer("A")(context);
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(canvas.queryByText("Not quite.")).not.toBeVisible();
    await expect(canvas.getByRole("radio", { name: /^A / })).not.toBeChecked();
  },
};
export const Phone = { globals: { viewport: { value: "phone" } } };
