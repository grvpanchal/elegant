import { html } from "lit-html";

export default {
  title: "Molecules/Breadcrumb",
  args: { parents: ["Courses", "The UI layer"], page: "Atom" },
  render: ({ parents, page }) => html`<nav class="breadcrumb" aria-label="Breadcrumb">
    ${parents.map((name) => html`<a href="../courses/">${name}</a> / `)}<span aria-current="page">${page}</span>
  </nav>`,
};

export const Default = {};
export const OneLevel = { args: { parents: ["Blog"], page: "State machines for UI" } };
export const LongTitle = {
  args: { page: "Reducers, and why one of them must never change the state it was given, even by accident" },
  globals: { viewport: { value: "phone" } },
};
