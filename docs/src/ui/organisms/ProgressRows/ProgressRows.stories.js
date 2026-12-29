import { expect } from "storybook/test";

const row = (title, done, total, unit, label) => ({ title, url: "../courses/", done, total, unit, action: { label, url: "../courses/" } });

export default {
  title: "Organisms/ProgressRows",
  component: "app-progress-rows",
  args: { rows: [row("The UI layer", 6, 14, "lesson", "Continue: Molecule"), row("The state layer", 0, 9, "lesson", "Start course")] },
};

export const Courses = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("6 of 14 lessons · 43%")).toBeVisible();
  },
};
export const Plans = { args: { rows: [row("One week", 3, 12, "step", "Next: Hydration mismatch")] } };
export const Complete = { args: { rows: [row("The state layer", 9, 9, "lesson", "Review it")] } };
export const Phone = { globals: { viewport: { value: "phone" } } };
