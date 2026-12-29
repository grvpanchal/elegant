import { html } from "lit-html";

export default {
  title: "Atoms/Pill",
  component: "app-pill",
  args: { tone: "info", label: "Device only" },
  argTypes: { tone: { control: "select", options: ["info", "pass", "warn"] } },
  render: ({ tone, label }) => html`<app-pill tone=${tone}>${label}</app-pill>`,
};

export const Info = {};
export const Pass = { args: { tone: "pass", label: "Synced" } };
export const Warn = { args: { tone: "warn", label: "Device only — sync unavailable" } };
