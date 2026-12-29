import { html, nothing } from "lit-html";

export default {
  title: "Molecules/Byline",
  args: { author: "Gaurav Panchal", date: "2026-05-01", minutes: 7, category: "terminology", tags: [] },
  render: ({ author, date, minutes, category, tags }) => html`<div class="blog-byline">
      <span class="blog-byline__author">${author}</span>
      <span class="blog-byline__sep" aria-hidden="true">·</span>
      <time class="blog-byline__date" datetime=${date}>${new Date(date).toLocaleDateString("en", { dateStyle: "medium" })}</time>
      <span class="blog-byline__sep" aria-hidden="true">·</span>
      <span class="blog-byline__read">${minutes} min read</span>
      ${category ? html`<app-tag class="blog-byline__category"><a href="../blog/?category=${category}">${category}</a></app-tag>` : nothing}
    </div>
    ${tags.length
      ? html`<ul class="blog-tags">
          ${tags.map((tag) => html`<li><app-tag><a href="../blog/?tag=${tag}">${tag}</a></app-tag></li>`)}
        </ul>`
      : nothing}`,
};

export const Default = {};
export const WithTags = { args: { tags: ["state", "xstate", "reducers"] } };
export const NoCategory = { args: { category: "" } };
