/**
 * The library itself: every component's stylesheet, its custom element, and what
 * it says it is for. Nothing is listed, so a new component is in it already.
 */
import { components } from 'elegant/registry.js';

import.meta.glob('../src/ui/atoms/**/*.css', { eager: true });
import.meta.glob('../src/ui/molecules/**/*.css', { eager: true });
import.meta.glob('../src/ui/organisms/**/*.css', { eager: true });
import.meta.glob('../src/ui/templates/**/*.css', { eager: true });
import.meta.glob('../src/ui/skeletons/**/*.css', { eager: true });

/** The components and never the containers: a story cannot reach the store, an account or the network. */
const defined = Promise.all(
  Object.entries(components).map(async ([tag, load]) => {
    const { default: Component } = await load();
    if (!customElements.get(tag)) customElements.define(tag, Component);
  }),
);
export const defineComponents = async () => void (await defined);

// An element cannot be defined twice, so an edited component needs a new page.
import.meta.hot?.accept(() => location.reload());

const sources = import.meta.glob('../src/ui/**/*.{component.js,style.css,stories.js}', {
  eager: true,
  query: '?raw',
  import: 'default',
});

/** The comment that opens a component, or its stylesheet when it has no script, as Markdown: an example is indented, or all markup. */
export function describe(_component, { parameters }) {
  const stem = parameters.fileName.replace(/^.*?src\//, '../src/').replace(/\.stories\.js$/, '');
  const source = ['component.js', 'style.css', 'stories.js'].map((end) => sources[`${stem}.${end}`]).find(Boolean);
  const [, comment = ''] = source?.match(/^\s*\/\*+([\s\S]*?)\*\//) ?? [];
  return comment
    .replace(/^ (\* ?| {2})/gm, '')
    .trim()
    .split(/\n\s*\n/)
    .map((text) =>
      /^( {2}|<[^]*>$)/.test(text)
        ? `\`\`\`html\n${text.replace(/^ {2}/gm, '')}\n\`\`\``
        : text.replace(/`[^`]*`|<[^>]+>(\s*<[^>]+>)*/g, (match) => (match.startsWith('<') ? `\`${match}\`` : match)),
    )
    .join('\n\n');
}
