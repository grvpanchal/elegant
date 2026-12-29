import { html } from "lit-html";
import { expect } from "storybook/test";

export default { title: "Molecules/Field", args: { label: "Search" } };

export const Text = {
  args: { placeholder: "binary search, hydration, selector…" },
  render: ({ label, placeholder }) => html`<label class="field"><span>${label}</span><input type="search" placeholder=${placeholder} /></label>`,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("Search"), "ssr");
    await expect(canvas.getByLabelText("Search")).toHaveValue("ssr");
  },
};
export const Select = {
  args: { label: "Layer", options: ["All layers", "UI", "Server", "State"] },
  render: ({ label, options }) => html`<label class="field"
    ><span>${label}</span
    ><select>
      ${options.map((name) => html`<option>${name}</option>`)}
    </select></label
  >`,
};
