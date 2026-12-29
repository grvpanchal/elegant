import { html } from "lit-html";
import { expect, fn } from "storybook/test";

const onOrange = (story) => html`<div class="page-header" style="padding: 2rem">${story()}</div>`;

export default {
  title: "Atoms/Button",
  args: { label: "Start practising", tone: "primary", isSmall: false, isBlock: false, isBusy: false, isDisabled: false, onClick: fn() },
  argTypes: {
    tone: { control: "select", options: ["primary", "secondary", "link", "brand", "inverse", "ghost"] },
    isBlock: { description: "as wide as its box" },
    isBusy: { description: "waiting for an answer" },
  },
  render: ({ label, tone, isSmall, isBlock, isBusy, isDisabled, onClick }) => html`<button
    type="button"
    class="button button--${tone}${isSmall ? " button--small" : ""}${isBlock ? " button--block" : ""}"
    aria-busy=${isBusy}
    ?disabled=${isDisabled || isBusy}
    @click=${() => onClick()}
  >
    ${label}
  </button>`,
};

export const Primary = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: args.label }));
    await expect(args.onClick).toHaveBeenCalled();
  },
};
export const Secondary = { args: { tone: "secondary", label: "Reset" } };
export const Link = { args: { tone: "link", label: "Forgot your password?" } };
export const Brand = { args: { tone: "brand", label: "See all questions" } };
export const Inverse = { args: { tone: "inverse" }, decorators: [onOrange] };
export const Ghost = { args: { tone: "ghost", label: "Demo" }, decorators: [onOrange] };
export const Small = { args: { isSmall: true, label: "Continue" } };
export const Block = { args: { isBlock: true, label: "Sign in" } };
export const Busy = {
  args: { isBusy: true, label: "Sign in" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
};
export const Disabled = { args: { isDisabled: true, label: "Run tests" } };
export const LongText = { args: { label: "Continue: Reducers, and why one of them must never change the state it was given" } };
export const AsLink = {
  render: ({ label, tone }) => html`<a class="button button--${tone}" href="../practice/">${label}</a>`,
};
