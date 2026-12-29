import { html } from "lit-html";
import { part } from "#storybook/parts.js";
import { expect } from "storybook/test";

export default {
  title: "Organisms/BoilerplatePicker",
  component: "app-boilerplate-picker",
  parameters: { layout: "fullscreen" },
  decorators: [(story) => html`<div class="page-header" style="padding: 2rem"><div style="max-width: 30rem; margin: auto">${story()}</div></div>`],
  render: () => part("boilerplate-picker"),
};

export const Default = {};
export const AnotherTemplate = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Template" }), "stencil-wc-saga");
    await expect(canvas.getByText("npx elegant stencil-wc-saga")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Demo" }).pathname.split("/").pop()).toBe("stencil-wc-saga");
  },
};
export const Phone = { globals: { viewport: { value: "phone" } } };
