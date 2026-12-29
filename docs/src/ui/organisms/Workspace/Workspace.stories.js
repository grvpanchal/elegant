import { part } from "#storybook/parts.js";
import { expect, fn } from "storybook/test";

const code = `// one action, one job
export const addTodo = (text) => ({
  type: "ADD_TODO",
  payload: text,
});
`;
const passed = { name: "returns a plain object", pass: true };

export default {
  title: "Organisms/Workspace",
  component: "app-workspace",
  args: { status: "ready", code, results: [], log: [], error: "", onEdit: fn(), onRun: fn(), onRestart: fn() },
  argTypes: { status: { control: "select", options: ["loading", "ready", "running", "done", "failed"] }, log: { description: "what the learner's code printed" } },
  render: (args) => part("workspace", args),
};

export const Loading = {
  args: { status: "loading", code: null },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Run tests" })).toBeDisabled();
  },
};
export const Ready = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("Your solution"), "// more");
    await expect(args.onEdit).toHaveBeenCalledWith(`${code}// more`);
    await userEvent.keyboard("{Control>}{Enter}");
    await expect(args.onRun).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await expect(args.onRestart).toHaveBeenCalled();
  },
};
export const Running = { args: { status: "running" } };
export const AllPassing = { args: { status: "done", results: [passed, { name: "keeps the text", pass: true }] } };
export const SomeFailing = {
  args: { status: "done", results: [passed, { name: "keeps the text", pass: false, message: 'expected "milk", got undefined' }], log: ["payload: undefined"] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("1 of 2 tests passing")).toBeVisible();
  },
};
/** The code did not even load. */
export const DoesNotRun = { args: { status: "failed", error: "SyntaxError: Unexpected token ')'" } };
export const Phone = { args: SomeFailing.args, globals: { viewport: { value: "phone" } } };
