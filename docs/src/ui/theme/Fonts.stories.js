/**
 * The **F** in SCARFS: the base size, five steps beside it, and the families. Then
 * what plain HTML looks like with them, with no class on it: `theme/base.css`.
 */
import { html } from "lit-html";
import { tokenTable } from "#storybook/tokens.js";

const text = "One architecture, eleven boilerplates";

export default { title: "Foundation/Fonts" };

export const Sizes = {
  render: () => tokenTable(["font-size"], (name) => html`<span style="font-size: var(${name})">${text}</span>`),
};
export const Families = {
  render: () => tokenTable(["font-family"], (name) => html`<span style="font-family: var(${name})">${text}</span>`),
};
export const Headings = {
  args: { text },
  render: ({ text }) => html`<h1>${text}</h1>
    <h2>${text}</h2>
    <h3>${text}</h3>
    <h4>${text}</h4>`,
};
export const Prose = {
  render: () => html`<p>
      An atom takes <strong>props</strong> and reports <em>events</em>. Read <a href="../ui/atom.html">the term</a>, then
      run <code>npx elegant</code> or press <kbd>Ctrl</kbd>+<kbd>Enter</kbd>.
    </p>
    <ul>
      <li>UI</li>
      <li>Server</li>
      <li>State</li>
    </ul>
    <blockquote><p>A story is one state of one component.</p></blockquote>`,
};
export const Table = {
  render: () => html`<table>
    <thead>
      <tr>
        <th>Level</th>
        <th>Example</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Atom</td>
        <td>Button</td>
      </tr>
      <tr>
        <td>Molecule</td>
        <td>Card</td>
      </tr>
    </tbody>
  </table>`,
};
export const CodeBlock = {
  render: () => html`<div class="highlight"><pre class="highlight" tabindex="0"><code><span class="c1">// one action, one job</span>
<span class="k">export</span> <span class="kd">const</span> <span class="nx">addTodo</span> <span class="o">=</span> <span class="p">(</span><span class="nx">text</span><span class="p">)</span> <span class="o">=&gt;</span> <span class="p">({</span> <span class="na">type</span><span class="p">:</span> <span class="dl">"</span><span class="s2">ADD_TODO</span><span class="dl">"</span><span class="p">,</span> <span class="na">payload</span><span class="p">:</span> <span class="nx">text</span> <span class="p">});</span></code></pre></div>`,
};
