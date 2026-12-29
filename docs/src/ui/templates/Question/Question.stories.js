import { html } from "lit-html";
import { lines, part } from "#storybook/parts.js";
import QuestionMeta from "elegant/ui/molecules/QuestionMeta/QuestionMeta.stories.js";
import Workspace from "elegant/ui/organisms/Workspace/Workspace.stories.js";

export default {
  title: "Templates/Question",
  args: { title: "Action creators" },
  render: ({ title }) => html`<div>
    <h1 class="question-title">${title}</h1>
    ${QuestionMeta.render(QuestionMeta.args)} <h2>The task</h2>
    ${lines(3)} ${part("workspace", Workspace.args)}
    <nav class="question-footer-nav" aria-label="Question bank"><a href="../practice/">← Back to the question bank</a></nav>
  </div>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
