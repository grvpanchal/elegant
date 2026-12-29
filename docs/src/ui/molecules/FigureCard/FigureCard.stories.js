import { html } from "lit-html";
import { image } from "#storybook/parts.js";

const designer = {
  picture: "ui-ux-designer.png",
  alt: "A designer splitting work between UX research and visual design",
  title: "Designer's perspective",
  text: "UX handles analytical work like research and wireframes, while UI focuses on visual design.",
};
const developer = {
  picture: "ui-ux-developer.png",
  alt: "A developer's split of the same work: HTML and JavaScript for behaviour, CSS for presentation",
  title: "Developer's perspective",
  text: "UX uses HTML and JavaScript for behaviour, while UI relies on CSS for visual presentation.",
};

export default {
  title: "Molecules/FigureCard",
  args: { figures: [designer] },
  render: ({ figures }) => html`<div class="landing-cards">
    ${figures.map(
      ({ picture, alt, title, text }) => html`<figure class="landing-card">
        <img src=${image(picture)} alt=${alt} />
        <figcaption>
          <h3>${title}</h3>
          <p>${text}</p>
        </figcaption>
      </figure>`,
    )}
  </div>`,
};

export const One = {};
export const Several = { args: { figures: [designer, developer] } };
export const Phone = { args: Several.args, globals: { viewport: { value: "phone" } } };
export const Wide = {
  render: () => html`<figure class="landing-figure"><img src=${image("ai-sdlc-flow.png")} alt="The AI-assisted development lifecycle, from prompt to review" /></figure>`,
};
