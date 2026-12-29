import { html } from "lit-html";
import { part } from "#storybook/parts.js";
import { expect } from "storybook/test";

export default {
  title: "Molecules/TableOfContents",
  component: "app-table-of-contents",
  args: { headings: ["Why a machine", "States and events", "In a reducer", "What it costs"] },
  render: ({ headings }) => html`<div>
    ${part("table-of-contents")}
    <div id="post-body">${headings.map((text) => html`<h2>${text}</h2><p>…</p>`)}</div>
  </div>`,
};

export const Default = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "States and events" })).toHaveAttribute("href", "#states-and-events");
  },
};
/** Two headings with the same words still get an address each. */
export const SameHeadingTwice = {
  args: { headings: ["Example", "Example"] },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["#example", "#example-x"]);
  },
};
/** One entry is not a contents list, so it stays hidden. */
export const OneHeading = {
  args: { headings: ["Why a machine"] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("navigation")).toBe(null);
  },
};
