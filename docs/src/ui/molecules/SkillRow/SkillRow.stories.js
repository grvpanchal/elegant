import { html } from "lit-html";
import { part } from "#storybook/parts.js";
import { expect, waitFor } from "storybook/test";

export default {
  title: "Molecules/SkillRow",
  component: "app-skill-row",
  render: () => part("skill-row"),
};

export const Default = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /^Copy install command/ })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /^Download/ })).toBeVisible();
  },
};
export const Phone = { globals: { viewport: { value: "phone" } } };
/** On a term page, once the title has scrolled away, the row carries it. */
export const Docked = {
  parameters: { layout: "fullscreen" },
  render: () => html`<header class="page-header-fixed">${part("site-nav")}</header>
    <main class="main-content" style="padding-top: 80px">
      <h1>Atom</h1>
      ${part("skill-row-sticky")}
      <div style="height: 200vh"></div>
    </main>`,
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector("app-skill-row");
    await expect(row.classList.contains("is-docked")).toBe(false);
    scrollTo(0, 500);
    await waitFor(() => expect(row.classList.contains("is-docked")).toBe(true));
    await expect(row.querySelector(".skill-alert__title")).toHaveTextContent("Atom");
  },
};
