import { expect } from "storybook/test";

const groups = (...done) => [
  { title: "By layer", bars: [{ label: "UI", done: done[0], total: 21 }, { label: "Server", done: done[1], total: 12 }, { label: "State", done: done[2], total: 14 }] },
  { title: "By difficulty", bars: [{ label: "Easy", done: done[3], total: 16 }, { label: "Medium", done: done[4], total: 20 }, { label: "Hard", done: done[5], total: 11 }] },
];

export default {
  title: "Organisms/Breakdown",
  component: "app-breakdown",
  args: { className: "dash-breakdown", groups: groups(9, 4, 14, 16, 8, 3) },
  argTypes: { className: { control: false } },
};

export const Started = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("9 / 21")).toBeVisible();
  },
};
export const NothingSolved = { args: { groups: groups(0, 0, 0, 0, 0, 0) } };
export const Phone = { globals: { viewport: { value: "phone" } } };
