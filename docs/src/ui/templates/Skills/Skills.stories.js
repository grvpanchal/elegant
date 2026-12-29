import { html } from "lit-html";

const skill = (slug, title, summary) => html`<li class="card">
  <h3 class="card__title"><a href="../ui/atom.html">${title}</a></h3>
  <p class="card__summary">${summary}</p>
  <p class="card__meta skill-index__install">
    <a href="../skills/${slug}/SKILL.md" download>Download SKILL.md</a>
    <code><span>npx skills add</span> <span>grvpanchal/elegant</span> <span>--skill ${slug}</span></code>
  </p>
</li>`;

export default {
  title: "Templates/Skills",
  render: () => html`<div>
    <h1>Agent Skills</h1>
    <p class="skill-index__jump"><a href="#ui">UI (20)</a> · <a href="#server">Server (24)</a> · <a href="#state">State (18)</a></p>
    <h2 id="ui">UI</h2>
    <ul class="card-list">
      ${skill("ui-atom", "Atom", "The smallest component worth a name.")} ${skill("ui-story", "Story", "One state of one component, on its own.")}
    </ul>
  </div>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
