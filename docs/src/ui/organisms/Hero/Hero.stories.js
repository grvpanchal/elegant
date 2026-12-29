import { html } from "lit-html";
import { part } from "#storybook/parts.js";

export default {
  title: "Organisms/Hero",
  parameters: { layout: "fullscreen" },
  decorators: [(story) => html`<div class="page-header">${story()}</div>`],
  render: () => part("hero"),
};

export const Default = {};
export const Tablet = { globals: { viewport: { value: "tablet" } } };
export const Phone = { globals: { viewport: { value: "phone" } } };
