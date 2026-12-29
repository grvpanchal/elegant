import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

export default {
  title: "Organisms/Certificate",
  component: "app-certificate",
  args: { entries: {}, onExport: fn() },
  argTypes: { entries: { description: "everything this learner has done, by key" } },
  render: (args) => part("certificate", args),
};

/** Printing opens the browser's own dialog, which a story must not. */
async function printed(work) {
  const { print } = window;
  window.print = fn();
  await work();
  const isCalled = window.print.mock.calls.length > 0;
  window.print = print;
  return isCalled;
}

export const Form = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Export progress JSON" }));
    await expect(args.onExport).toHaveBeenCalled();
  },
};
export const PlanNotFinished = {
  play: async ({ canvas, userEvent }) => {
    const isPrinted = await printed(() => userEvent.click(canvas.getByRole("button", { name: "Print" })));
    await expect(isPrinted).toBe(false);
    await expect(canvas.getByRole("status")).toHaveTextContent("finish every step to print it");
  },
};
export const PlanFinished = {
  render: () => {
    const element = part("certificate");
    element.entries = Object.fromEntries(element.querySelector("option").dataset.keys.split(" ").map((key) => [key, true]));
    return element;
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("Your name"), "Ada Lovelace");
    const isPrinted = await printed(() => userEvent.click(canvas.getByRole("button", { name: "Print" })));
    await expect(isPrinted).toBe(true);
    await expect(canvas.getByRole("heading", { name: "Ada Lovelace" })).toBeVisible();
  },
};
