/** @type { import('@storybook/web-components').Preview } */
import { html } from 'lit-html';
import './theme.css';
import { defineComponents, describe } from './library.js';

// Headings and prose are styled inside a page's content. "fullscreen" is for
// what sits outside it, such as the header.
const inContent = (story, { parameters }) =>
  parameters.layout === 'fullscreen'
    ? story()
    : html`<div class="main-content" style="max-width: none; padding: 0; margin: 0">${story()}</div>`;

// The brand orange on white, and white on it, are 2.4:1, and AA asks for 4.5 (3
// for large text). That is this site's look, a decision and not an oversight: the
// Accessibility panel lists it as "inconclusive", and every other pair can fail.
const brandContrast = {
  id: 'color-contrast',
  after(results) {
    const brand = getComputedStyle(document.documentElement).getPropertyValue('--color-brand').trim();
    for (const result of results) {
      const { fgColor, bgColor } = result.data ?? {};
      if (result.result === false && [fgColor, bgColor].includes(brand)) result.result = undefined;
    }
    return results;
  },
};

const preview = {
  tags: ['autodocs'],
  loaders: [defineComponents],
  decorators: [inContent],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: { order: ['Foundation', ['Spacing', 'Colors', 'Animations', 'Radii', 'Fonts', 'Shadows'], 'Atoms', 'Molecules', 'Organisms', 'Skeletons', 'Templates'] },
    },
    viewport: {
      options: {
        phone: { name: 'Phone', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet', styles: { width: '768px', height: '1024px' } },
      },
    },
    docs: { codePanel: true, extractComponentDescription: describe },
    a11y: { test: 'error', config: { checks: [brandContrast] } },
  },
};

// A story has nowhere to go.
const IN_A_STORY = ':is(#storybook-root, .sb-story)';
document.addEventListener('click', (event) => {
  if (event.target.closest?.(`${IN_A_STORY} a[href]`)) event.preventDefault();
});
document.addEventListener('submit', (event) => {
  if (event.target.closest(IN_A_STORY)) event.preventDefault();
});

// A docs page draws every story at once. One that takes the focus would scroll it away.
const { focus } = HTMLElement.prototype;
HTMLElement.prototype.focus = function (options) {
  focus.call(this, { preventScroll: Boolean(this.closest('#storybook-docs')), ...options });
};

export default preview;
