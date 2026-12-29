import { html } from "lit-html";
import { part } from "#storybook/parts.js";
import { expect, waitFor } from "storybook/test";

export default {
  title: "Organisms/SiteNav",
  component: "app-site-nav",
  args: { user: null },
  argTypes: { user: { description: "passed to the AccountMenu inside" } },
  parameters: { layout: "fullscreen" },
  decorators: [(story) => html`<header class="page-header-fixed">${story()}</header><div style="height: 160vh"></div>`],
  render: ({ user }) => {
    const nav = part("site-nav");
    nav.querySelector("app-account-menu").user = user;
    return nav;
  },
};

export const Default = {};
export const SignedIn = { args: { user: { name: "ada@example.com", kind: "account" } } };
export const LearnOpen = {
  play: async ({ canvas, userEvent }) => {
    const learn = canvas.getByRole("button", { name: "Learn" });
    await userEvent.click(learn);
    await expect(learn).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("link", { name: "Courses" })).toBeVisible();
  },
};
export const Scrolled = {
  play: async ({ canvasElement }) => {
    scrollTo(0, 200);
    await waitFor(() => expect(canvasElement.querySelector("app-site-nav").classList.contains("scrolled")).toBe(true));
  },
};
export const Phone = { globals: { viewport: { value: "phone" } } };
export const PhoneOpen = {
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
    await expect(canvas.getByRole("link", { name: "UI" })).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("button", { name: "Open menu" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
    await expect(canvas.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
  },
};
/** The home page's: light, on the hero's gradient. */
export const OverHero = {
  render: () => part("site-nav-hero"),
  decorators: [(story) => html`<div class="page-header" style="min-height: 12rem; margin-bottom: -160vh">${story()}</div>`],
};
