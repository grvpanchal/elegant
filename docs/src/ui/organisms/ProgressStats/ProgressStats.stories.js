import { part } from "#storybook/parts.js";
import { expect } from "storybook/test";

export default {
  title: "Organisms/ProgressStats",
  component: "app-progress-stats",
  render: (args) => part("progress-stats", args),
};

/** What the server writes, before the browser has said otherwise. */
export const NothingYet = {};
export const Started = {
  args: {
    stats: {
      questions: { value: 12, label: "of 47 questions solved" },
      lessons: { value: 1, label: "of 39 lessons complete" },
      terms: { value: 5, label: "of 62 terms mastered" },
      streak: { value: 1, label: "day streak" },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("12")).toBeVisible();
  },
};
