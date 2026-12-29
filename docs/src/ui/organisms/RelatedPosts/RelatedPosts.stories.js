import { html } from "lit-html";

const posts = [
  { title: "State machines for UI", meta: "terminology · 7 min", summary: "A machine names every state a component can be in, so the impossible ones cannot happen." },
  { title: "What a container is for", meta: "terminology · 5 min", summary: "It connects a component to the store, and holds no markup of its own." },
  { title: "Hydration, step by step", meta: "server · 9 min", summary: "What the browser does with HTML it did not write." },
];

export default {
  title: "Organisms/RelatedPosts",
  args: { posts },
  render: ({ posts: all }) => html`<aside class="blog-related">
    <h2 class="blog-related__title">Keep reading</h2>
    <ul class="blog-related__list">
      ${all.map(
        ({ title, meta, summary }) => html`<li class="blog-related__card">
          <a class="blog-related__link" href="../blog/">${title}</a>
          <span class="blog-related__meta">${meta}</span>
          <p class="blog-related__summary">${summary}</p>
        </li>`,
      )}
    </ul>
  </aside>`,
};

export const Three = {};
export const One = { args: { posts: posts.slice(0, 1) } };
export const Phone = { globals: { viewport: { value: "phone" } } };
