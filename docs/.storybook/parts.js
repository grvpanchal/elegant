/**
 * How a story gets markup that Jekyll writes. storybook/parts.html holds each of
 * the site's includes in a <template data-part="…">, main.js puts that page in
 * the preview's body, and part() hands one over.
 */
import { html } from 'lit-html';

/** Args as properties; `onToggle` as a listener for `toggle`. */
function give(element, args) {
  for (const [name, value] of Object.entries(args)) {
    if (typeof value === 'function' && /^on[A-Z]/.test(name)) {
      element.addEventListener(name[2].toLowerCase() + name.slice(3), (event) => value(event.detail));
    } else {
      element[name] = value;
    }
  }
  return element;
}

export const create = (tag, args = {}) => give(document.createElement(tag), args);

export function part(name, args = {}) {
  const template = document.querySelector(`template[data-part="${name}"]`);
  if (!template) throw new Error(`docs/storybook/parts.html has no part named "${name}".`);
  return give(document.importNode(template.content, true).firstElementChild, args);
}

/** A picture of the site's, from the preview's address: it is at /storybook/ there and at / here. */
export const image = (path) => `../assets/img/${path}`;

/** What a template's story puts where a page puts its words: a template says nothing itself. */
export const lines = (count = 4) =>
  html`<span class="skeleton" aria-hidden="true">${Array.from({ length: count }, () => html`<span class="skeleton__line"></span>`)}</span>`;
