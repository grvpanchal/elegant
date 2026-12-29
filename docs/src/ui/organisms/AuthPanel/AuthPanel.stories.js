import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

const ada = { name: "ada@example.com", email: "ada@example.com" };
const synced = { status: "synced", tone: "pass", text: "Synced to your account at 10:04. Sign in anywhere and it is there." };

export default {
  title: "Organisms/AuthPanel",
  component: "app-auth-panel",
  args: { available: true, oidc: false, user: null, recovering: false, pending: "", notice: null, sync: synced, guestItems: 0, onSubmitted: fn(), onSignout: fn(), onRetry: fn(), onGuest: fn(), onResend: fn(), onMoved: fn() },
  argTypes: {
    available: { description: "this deployment has accounts" },
    oidc: { description: "it has a hosted sign-in too" },
    recovering: { description: "came by a password-reset link" },
    pending: { control: "select", options: ["", "signin", "magic", "reset", "recovery", "password"], description: "the form waiting for an answer" },
    guestItems: { description: "done here before signing in" },
  },
  render: (args) => part("sign-in", args),
};

export const SignIn = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "ada@example.com");
    await userEvent.type(canvas.getByLabelText("Password"), "correct horse");
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    await expect(args.onSubmitted).toHaveBeenCalledWith({ form: "signin", email: "ada@example.com", password: "correct horse" });
  },
};
export const Waiting = {
  args: { pending: "signin" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Sign in" })).toBeDisabled();
  },
};
export const WrongPassword = {
  args: { notice: { form: "signin", tone: "fail", text: "That email and password do not match an account." } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("do not match");
  },
};
export const EmailNotConfirmed = {
  args: { notice: { form: "signin", tone: "fail", code: "email_not_confirmed", text: "Confirm your email first — the link is in your inbox. You can resend it below." } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Resend the confirmation email" }));
    await expect(args.onResend).toHaveBeenCalled();
  },
};
export const ResetPassword = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "ada@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Forgot your password?" }));
    await expect(canvas.getByRole("heading")).toHaveTextContent("Reset your password");
    await expect(canvas.getByRole("textbox", { name: "Email" })).toHaveValue("ada@example.com");
  },
};
export const LinkExpired = {
  args: { notice: { form: "link", tone: "fail", code: "otp_expired", text: "That email link has expired or was already used. Request a new one." } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading")).toHaveTextContent("Sign in with a link");
  },
};
export const NewPassword = {
  args: { user: ada, recovering: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("New password", { selector: "#recovery-password" }), "correct horse");
    await userEvent.type(canvas.getByLabelText("Repeat it"), "battery staple");
    await userEvent.click(canvas.getByRole("button", { name: "Save new password" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("The two passwords do not match.");
    await expect(args.onSubmitted).not.toHaveBeenCalled();
  },
};
export const SignedIn = {
  args: { user: ada },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.queryByRole("button", { name: "Sign in" })).toBe(null);
    await userEvent.click(canvas.getByRole("button", { name: "Sign out" }));
    await expect(args.onSignout).toHaveBeenCalled();
  },
};
export const SignedInNotSynced = {
  args: { user: ada, sync: { status: "unavailable", tone: "warn", text: "Device-only for now: your account cannot be reached right now." } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try syncing again" }));
    await expect(args.onRetry).toHaveBeenCalled();
  },
};
export const GuestProgress = {
  args: { user: ada, guestItems: 3 },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add it to my account" }));
    await expect(args.onGuest).toHaveBeenCalled();
  },
};
export const SignUp = { render: (args) => part("sign-up", args) };
export const CheckYourEmail = {
  args: { notice: { form: "signup", tone: "pass", text: "", email: "ada@example.com" } },
  render: (args) => part("sign-up", args),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading")).toHaveTextContent("Check your email");
  },
};
export const HostedSignIn = { args: { oidc: true } };
/** A copy of the site with no sign-in configured. */
export const NoAccounts = { args: { available: false } };
export const Phone = { globals: { viewport: { value: "phone" } } };
