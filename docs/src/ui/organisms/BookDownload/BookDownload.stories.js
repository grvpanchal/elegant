import { part } from "#storybook/parts.js";

export default {
  title: "Organisms/BookDownload",
  render: () => part("book-download"),
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
