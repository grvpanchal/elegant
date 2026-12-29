import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

const receipt = {
  orderId: "5O190127TN364715T",
  status: "COMPLETED",
  tierName: "Pro",
  billing: "per month",
  amount: "9.00",
  currency: "USD",
  captureId: "3C679366HH908993F",
  payer: "John Doe",
  capturedAt: "2026-05-01T10:00:00Z",
};

/** No story names PayPal's SDK, so none of them can load it. */
export default {
  title: "Organisms/Checkout",
  component: "app-checkout",
  args: { paypal: { sdk: "", env: "sandbox", clientId: "", currency: "USD" }, receipt: null, receipts: [], onPaid: fn() },
  render: (args) => part("checkout", args),
};

export const Tiers = {};
export const NotConfigured = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const opener = canvasElement.querySelector("[data-tier]");
    await userEvent.click(opener);
    await expect(canvas.getByRole("status")).toHaveTextContent("Checkout is not configured on this deployment.");
    await userEvent.click(canvas.getByRole("button", { name: "Choose a different tier" }));
    await expect(opener).toHaveFocus();
    await userEvent.click(opener);
  },
};
/** It runs in PayPal's sandbox or not at all. */
export const LiveRefused = {
  args: { paypal: { sdk: "", env: "live", clientId: "x", currency: "USD" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvasElement.querySelector("[data-tier]"));
    await expect(canvas.getByRole("status")).toHaveTextContent("Live checkout is not enabled on this site.");
  },
};
export const Paid = {
  args: { receipt, receipts: [receipt] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Receipt" })).toHaveFocus();
  },
};
export const EarlierReceipts = { args: { receipts: [receipt, { ...receipt, orderId: "8XJ55029LK4417345", capturedAt: "2026-06-01T10:00:00Z" }] } };
export const Phone = { globals: { viewport: { value: "phone" } } };
