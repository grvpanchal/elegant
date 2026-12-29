import { html } from "lit-html";
import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

export default {
  title: "Molecules/AccountMenu",
  component: "app-account-menu",
  args: { user: null, onSignout: fn() },
  argTypes: { user: { description: "{ name, kind: account or device }, or null" } },
  decorators: [(story) => html`<div class="site-nav" style="min-height: 14rem">${story()}</div>`],
  render: (args) => part("account-menu", args),
};

export const SignedOut = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Sign in" })).toBeVisible();
  },
};
export const Account = { args: { user: { name: "ada@example.com", kind: "account" } } };
export const DeviceProfile = { args: { user: { name: "Ada", kind: "device" } } };
export const LongName = { args: { user: { name: "ada.king.countess.of.lovelace@analytical-engine.example.com", kind: "account" } } };
export const Open = {
  args: Account.args,
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: /ada@example.com/ });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect(canvas.queryByRole("button", { name: "Sign out" })).toBe(null);
    await expect(toggle).toHaveFocus();
    await userEvent.click(toggle);
    await userEvent.click(canvas.getByRole("button", { name: "Sign out" }));
    await expect(args.onSignout).toHaveBeenCalled();
    await userEvent.click(toggle);
  },
};
