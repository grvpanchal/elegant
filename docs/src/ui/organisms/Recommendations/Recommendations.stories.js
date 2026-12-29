import { expect } from "storybook/test";

const picks = [
  { title: "Props and their defaults", url: "../practice/", format: "quiz", formatLabel: "Quiz", difficulty: "easy", minutes: 5 },
  { title: "Counter component", url: "../practice/", format: "ui-coding", formatLabel: "UI coding", difficulty: "medium", minutes: 25 },
  { title: "Design a component library", url: "../practice/", format: "system-design", formatLabel: "System design", difficulty: "hard", minutes: 45 },
];

export default {
  title: "Organisms/Recommendations",
  component: "app-recommendations",
  args: { suggestion: { layer: "UI", done: 2, total: 21, isFirst: false, picks } },
};

export const WeakestLayer = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^Your weakest layer is UI — 2 of 21 solved/)).toBeVisible();
  },
};
export const FirstVisit = { args: { suggestion: { layer: "UI", done: 0, total: 21, isFirst: true, picks } } };
export const BankFinished = { args: { suggestion: { layer: null, done: 47, total: 47, isFirst: false, picks: [] } } };
