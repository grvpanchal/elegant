import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

const ada = { id: "ada", name: "Ada" };
const grace = { id: "grace", name: "Grace" };

export default {
  title: "Organisms/DeviceProfiles",
  component: "app-device-profiles",
  args: { profiles: [ada, grace], user: null, notice: null, onUse: fn(), onStop: fn(), onRemove: fn(), onExport: fn(), onImport: fn() },
  render: (args) => part("device-profiles", args),
};

export const None = {
  args: { profiles: [] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("Profile name"), "Ada");
    await userEvent.click(canvas.getByRole("button", { name: "Use this profile" }));
    await expect(args.onUse).toHaveBeenCalledWith("Ada");
  },
};
export const Several = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Switch to Grace" }));
    await expect(args.onUse).toHaveBeenCalledWith("Grace");
  },
};
export const InUse = {
  args: { user: { ...ada, kind: "device" } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Stop using it" }));
    await expect(args.onStop).toHaveBeenCalled();
  },
};
export const Deleted = {
  play: async ({ args, canvas, userEvent }) => {
    const { confirm } = window;
    window.confirm = () => true;
    await userEvent.click(canvas.getByRole("button", { name: "Delete Grace" }));
    window.confirm = confirm;
    await expect(args.onRemove).toHaveBeenCalledWith("grace");
  },
};
/** An account and a profile at once would be two answers to "who is this". */
export const PausedByAccount = {
  args: { user: { id: "user-ada", name: "ada@example.com", kind: "account" } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Use this profile" })).toBe(null);
  },
};
export const NameNeeded = { args: { notice: { form: "device", tone: "fail", text: "A profile needs a name." } } };
export const ImportFailed = { args: { notice: { form: "transfer", tone: "fail", text: "That is not an Elegant profile export." } } };
export const Exported = { args: { ...InUse.args, notice: { form: "transfer", tone: "pass", text: "Exported. Import that file in the other browser." } } };
