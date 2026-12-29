import { expect } from "storybook/test";

export default {
  title: "Organisms/Heatmap",
  component: "app-heatmap",
  args: {
    today: new Date(2026, 4, 10),
    history: {
      perDay: { "2026-03-02": 1, "2026-03-19": 3, "2026-04-04": 2, "2026-04-20": 6, "2026-05-07": 1, "2026-05-08": 2, "2026-05-09": 4, "2026-05-10": 1 },
      undated: 0,
      streak: { current: 4, longest: 4 },
    },
  },
  argTypes: { history: { description: "completions a day, records with no date, and the streak" } },
};

export const Active = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: /^Activity heatmap\. 20 completions on 8 days/ })).toBeVisible();
  },
};
export const Empty = {
  args: { history: { perDay: {}, undated: 0, streak: { current: 0, longest: 0 } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^No activity in the last 12 weeks yet/)).toBeVisible();
  },
};
/** Records from before dates were kept count, and cannot be drawn. */
export const OldRecords = { args: { history: { perDay: { "2026-05-10": 1 }, undated: 3, streak: { current: 1, longest: 1 } } } };
export const Phone = { globals: { viewport: { value: "phone" } } };
