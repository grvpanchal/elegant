import { html } from "lit-html";
import { expect } from "storybook/test";

export default {
  title: "Skeletons/Lines",
  args: { count: 4 },
  render: ({ count }) => html`<span class="skeleton" aria-hidden="true">${Array.from({ length: count }, () => html`<span class="skeleton__line"></span>`)}</span>`,
};

export const Four = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".skeleton")).toHaveAttribute("aria-hidden", "true");
  },
};
export const One = { args: { count: 1 } };
