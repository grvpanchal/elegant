import { html } from "lit-html";
import { image } from "#storybook/parts.js";

export default {
  title: "Organisms/TermGrid",
  args: { title: "UI", description: "What a learner sees and touches.", terms: [["element", "Element"], ["atom", "Atom"], ["molecule", "Molecule"], ["organism", "Organism"], ["template", "Template"], ["theme", "Theme"]] },
  render: ({ title, description, terms }) => html`<div class="topic-banner">
    <div>
      <h1>${title}</h1>
      <p>${description}</p>
    </div>
    <div class="topic-banner__terms">
      <h2>Learn the Basics</h2>
      <div class="term-grid">
        ${terms.map(
          ([logo, name]) => html`<a class="term-grid__item" href="../ui/${logo}.html">
            <app-logo-tile size="huge"><img src=${image(`logos/${logo}.png`)} alt="" width="64" height="64" /></app-logo-tile>
            <h3>${name}</h3>
          </a>`,
        )}
      </div>
    </div>
  </div>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
