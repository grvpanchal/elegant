import { part } from "#storybook/parts.js";
import { expect } from "storybook/test";

export default {
  title: "Molecules/LessonComplete",
  component: "app-lesson-complete",
  args: { done: true, at: "2026-05-01T10:00:00Z", synced: false },
  argTypes: { at: { description: "when, as ISO time" }, synced: { description: "the account has it too" } },
  render: (args) => {
    const element = part("lesson-complete", args);
    element.querySelector("app-progress-check").done = args.done;
    return element;
  },
};

export const NotDone = {
  args: { done: false, at: "" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
  },
};
export const Done = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(/^Completed on .+\. Saved in this browser\.$/);
  },
};
export const DoneAndSynced = { args: { synced: true } };
/** A record from before dates were kept. */
export const NoDate = {
  args: { at: "" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(/^Completed\. /);
  },
};
