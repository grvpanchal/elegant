import { html } from "lit-html";
import { expect, waitFor } from "storybook/test";

export default {
  title: "Atoms/Typewriter",
  component: "app-typewriter",
  args: { phrases: ["Context Engineered", "Modular", "Atomic"] },
  decorators: [(story) => html`<div class="page-header" style="padding: 2rem"><p class="landing-hero__type">${story()}</p></div>`],
  render: ({ phrases }) => html`Elegant Architecture is
    <app-typewriter class="typewriter" phrases=${JSON.stringify(phrases)}>${phrases[0]}</app-typewriter>`,
};

export const Typing = {
  args: { phrases: ["UI"] },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector("app-typewriter")).toHaveTextContent("UI"), { timeout: 3000 });
  },
};
export const LongPhrase = { args: { phrases: ["Built for Micro Frontends and Server Components"] } };
