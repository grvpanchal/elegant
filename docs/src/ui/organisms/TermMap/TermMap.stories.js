import { expect } from "storybook/test";

const term = (title, status, done, total) => ({ title, url: "../ui/atom.html", status, done, total });

export default {
  title: "Organisms/TermMap",
  component: "app-term-map",
  args: {
    className: "dash-terms",
    layers: [
      { label: "UI", mastered: 1, started: 1, terms: [term("Atom", "mastered", 2, 2), term("Props", "started", 1, 3), term("Theme", "none", 0, 1)] },
      { label: "State", mastered: 0, started: 0, terms: [term("Store", "none", 0, 2), term("Selectors", "none", 0, 1)] },
    ],
  },
  argTypes: { className: { control: false } },
};

export const Started = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /^Atom/ })).toHaveTextContent("2 of 2 done");
  },
};
export const NothingYet = { args: { layers: [{ label: "UI", mastered: 0, started: 0, terms: [term("Atom", "none", 0, 2), term("Props", "none", 0, 3)] }] } };
