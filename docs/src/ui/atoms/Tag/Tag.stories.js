import { html } from "lit-html";

export default {
  title: "Atoms/Tag",
  component: "app-tag",
  args: { tone: "", label: "5 min" },
  argTypes: { tone: { control: "select", options: ["", "easy", "medium", "hard", "harness"] } },
  render: ({ tone, label }) => html`<app-tag tone=${tone}>${label}</app-tag>`,
};

export const Plain = {};
export const Easy = { args: { tone: "easy", label: "easy" } };
export const Medium = { args: { tone: "medium", label: "medium" } };
export const Hard = { args: { tone: "hard", label: "hard" } };
export const Harness = { args: { tone: "harness", label: "harness" } };
export const AsLink = {
  args: { label: "terminology" },
  render: ({ label }) => html`<app-tag><a href="../blog/?category=${label}">${label}</a></app-tag>`,
};
