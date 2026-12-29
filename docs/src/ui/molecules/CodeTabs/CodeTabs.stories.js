import { html } from "lit-html";
import { expect } from "storybook/test";

const block = ({ label, code }) => html`<p>${label}</p><div class="highlight"><pre class="highlight" tabindex="0"><code>${code}</code></pre></div>`;

const REACT = { label: "React", code: "export default function Button({ label, onClick }) {\n  return <button onClick={onClick}>{label}</button>;\n}" };
const VUE = { label: "Vue", code: '<template>\n  <button @click="$emit(\'click\')">{{ label }}</button>\n</template>' };
const LIT = { label: "Web components", code: "render() {\n  return html`<button @click=${this.onClick}>${this.label}</button>`;\n}" };

export default {
  title: "Molecules/CodeTabs",
  component: "app-code-tabs",
  args: { examples: [REACT, VUE, LIT] },
  render: ({ examples }) => html`<app-code-tabs class="code-tabs">${examples.map(block)}</app-code-tabs>`,
};

export const Default = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Vue" }));
    await expect(canvas.getByRole("tab", { name: "Vue" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("<template>");
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Web components" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("export default function");
  },
};
/** One example needs no tabs. */
export const OneFramework = {
  args: { examples: [REACT] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("tab")).toBe(null);
  },
};
export const Phone = { globals: { viewport: { value: "phone" } } };
