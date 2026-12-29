import { html } from "lit-html";
import { image, lines } from "#storybook/parts.js";
import Byline from "elegant/ui/molecules/Byline/Byline.stories.js";
import PracticeLinks from "elegant/ui/organisms/PracticeLinks/PracticeLinks.stories.js";
import RelatedPosts from "elegant/ui/organisms/RelatedPosts/RelatedPosts.stories.js";

export default {
  title: "Templates/Post",
  args: { title: "State machines for UI", caption: "A figure says what to look at." },
  render: ({ title, caption }) => html`<article class="blog-post">
    <h1 class="blog-post__title">${title}</h1>
    ${Byline.render(Byline.args)}
    <div class="blog-post__body">
      ${lines(5)}
      <figure class="blog-figure">
        <img src=${image("ai-sdlc-flow.png")} alt="The AI-assisted development lifecycle" />
        <figcaption class="blog-figure__caption">${caption}</figcaption>
      </figure>
      ${lines(5)}
    </div>
    ${PracticeLinks.render(PracticeLinks.args)} ${RelatedPosts.render(RelatedPosts.args)}
  </article>`,
};

export const Default = {};
export const Phone = { globals: { viewport: { value: "phone" } } };
