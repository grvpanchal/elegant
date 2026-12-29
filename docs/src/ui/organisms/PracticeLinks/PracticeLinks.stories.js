import { html } from "lit-html";

export default {
  title: "Organisms/PracticeLinks",
  args: { questions: [{ title: "Action creators", meta: "coding · easy · 15 min" }, { title: "Reducer purity", meta: "quiz · medium · 5 min" }] },
  render: ({ questions }) => html`<aside class="blog-cta">
    <h2 class="blog-cta__title">Now practise it</h2>
    <p class="blog-cta__lede">Reading is half the loop. These questions grade you on what this post covered.</p>
    <ul class="blog-cta__list">
      ${questions.map(({ title, meta }) => html`<li><a href="../practice/">${title}</a> <span class="blog-cta__meta">${meta}</span></li>`)}
    </ul>
    <p><a class="button button--primary" href="../practice/">Browse the full question bank</a></p>
  </aside>`,
};

export const Default = {};
