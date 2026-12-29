import { part } from "#storybook/parts.js";
import { expect } from "storybook/test";

export default {
  title: "Molecules/PracticeCard",
  args: { isSolved: false },
  render: ({ isSolved }) => {
    const card = part("practice-card");
    card.querySelector("app-done-mark").done = isSolved;
    return card;
  },
};

export const Unsolved = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Solved")).not.toBeVisible();
  },
};
export const Solved = {
  args: { isSolved: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Solved")).toBeVisible();
  },
};
export const Phone = { args: Solved.args, globals: { viewport: { value: "phone" } } };
