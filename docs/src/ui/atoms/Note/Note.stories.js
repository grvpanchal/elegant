import { html } from "lit-html";

export default {
  title: "Atoms/Note",
  args: { tone: "pass", text: "Password changed.", role: "status" },
  argTypes: { tone: { control: "select", options: ["pass", "fail", "empty"] }, role: { control: "select", options: ["status", "alert"], description: "alert interrupts a screen reader" } },
  render: ({ tone, text, role }) => html`<p class="note note--${tone}" role=${role}>${text}</p>`,
};

export const Pass = {};
export const Fail = { args: { tone: "fail", role: "alert", text: "That email and password do not match an account." } };
export const Empty = { args: { tone: "empty", text: "Nothing started yet. The first lesson of a course is a three-minute read." } };
