import { html } from "lit-html";
import { lines, part } from "#storybook/parts.js";

export default {
  title: "Templates/Page",
  parameters: { layout: "fullscreen" },
  args: { isWide: false },
  render: ({ isWide }) => html`<header class="page-header-fixed">${part("site-nav")}</header>
    <div class="main-content${isWide ? " main-content--wide" : ""}" style="padding-top: 80px">
      <h1>The page's title</h1>
      ${lines(8)}
    </div>
    ${part("site-footer")}`,
};

export const Default = {};
export const Wide = { args: { isWide: true } };
export const Phone = { globals: { viewport: { value: "phone" } } };
