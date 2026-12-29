import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { toFile } from '../../scripts/library/import-map-hooks.mjs';

const docs = fileURLToPath(new URL('../', import.meta.url));

// The pages find modules through an import map (_plugins/import_map.rb). These
// are the same names for the same files, so a story runs what the site runs.
const importMap = {
  name: 'elegant-import-map',
  enforce: 'pre',
  resolveId(name, importer) {
    if (!importer?.startsWith(docs) || importer.includes('/node_modules/')) return;
    const url = toFile(name);
    return url && fileURLToPath(url);
  },
};

// Jekyll writes most of the markup, so a story shows its HTML and not a copy of
// it: storybook/parts.html holds every include in a <template>.
async function parts() {
  try {
    return await readFile(new URL('../_site/storybook/parts.html', import.meta.url), 'utf8');
  } catch {
    throw new Error('The stories show the HTML that Jekyll writes. Build the site first: bundle exec jekyll build');
  }
}

/** @type { import('@storybook/web-components-vite').StorybookConfig } */
const config = {
  stories: ['../src/**/*.stories.js'],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
  ],
  framework: {
    name: '@storybook/web-components-vite',
    options: {},
  },
  // The built Storybook is served at /storybook/ on the site, beside its pictures.
  staticDirs: (dirs, { configType }) =>
    configType === 'DEVELOPMENT' ? [...(dirs ?? []), { from: '../assets/img', to: '/assets/img' }] : dirs,
  previewBody: async (body) => `${body ?? ''}\n${await parts()}`,
  viteFinal: (vite) => ({
    ...vite,
    plugins: [...(vite.plugins ?? []), importMap],
    // Foundation/Colors shows each token as tokens.css has it; a minifier rewrites them.
    build: { ...vite.build, cssMinify: false },
  }),
};
export default config;
