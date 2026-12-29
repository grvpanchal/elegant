import { part } from "#storybook/parts.js";

export default {
  title: "Organisms/TermTiles",
  render: () => part("term-tiles"),
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
