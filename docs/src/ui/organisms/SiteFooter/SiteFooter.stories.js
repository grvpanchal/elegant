import { part } from "#storybook/parts.js";

export default {
  title: "Organisms/SiteFooter",
  parameters: { layout: "fullscreen" },
  render: () => part("site-footer"),
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
