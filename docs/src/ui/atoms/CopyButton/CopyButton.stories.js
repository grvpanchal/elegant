import { html } from "lit-html";
import { expect, waitFor } from "storybook/test";

export default {
  title: "Atoms/CopyButton",
  component: "app-copy-button",
  args: { value: "npx elegant chota-react-saga" },
  argTypes: { value: { description: "what goes on the clipboard" } },
  render: ({ value }) => html`<div class="highlight" style="position: relative">
    <pre class="highlight" tabindex="0"><code>${value}</code></pre>
    <app-copy-button value=${value}><button type="button" class="copy-btn">Copy</button></app-copy-button>
  </div>`,
};

export const Default = {};
/** A browser may refuse the clipboard. The button says which it was. */
export const Pressed = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await waitFor(() => expect(canvas.getByRole("button")).toHaveTextContent(/^(Copied!|Could not copy)$/));
  },
};
