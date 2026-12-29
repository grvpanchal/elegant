import { expect } from "storybook/test";

const ada = { name: "Ada", email: "ada@example.com", kind: "account" };

export default {
  title: "Molecules/SyncStatus",
  component: "app-sync-status",
  args: { user: null, sync: { status: "signed-out", synced: false, tone: "info", pill: "Device only", text: "" }, receipt: null, accountUrl: "../account/" },
  argTypes: { sync: { description: "what state/sync says: status, synced, tone, pill, text" } },
};

export const SignedOut = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "../account/");
  },
};
export const DeviceProfile = { args: { user: { name: "Ada", kind: "device" } } };
export const Syncing = {
  args: { user: ada, sync: { status: "syncing", synced: false, tone: "info", pill: "Syncing", text: "Syncing your progress with your account…" } },
};
export const Synced = {
  args: { user: ada, sync: { status: "synced", synced: true, tone: "pass", pill: "Synced", text: "Synced to your account at 10:04. Sign in anywhere and it is there." } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Synced")).toHaveAttribute("tone", "pass");
  },
};
export const Unavailable = {
  args: {
    user: ada,
    sync: {
      status: "unavailable",
      synced: false,
      tone: "warn",
      pill: "Device only — sync unavailable",
      text: "Device-only for now: your account cannot be reached right now. Everything is still saved in this browser and syncs once it can.",
    },
  },
};
/** A copy of the site with no sign-in configured. */
export const NoAccounts = {
  args: { sync: { status: "off", synced: false, tone: "info", pill: "Device only", text: "Progress is saved in this browser only — this deployment has no account sign-in." } },
};
export const WithReceipt = { args: { ...Synced.args, pricingUrl: "../pricing/", receipt: { orderId: "5O190127TN364715T" } } };
