import path from 'node:path';

/** @type { import('@storybook/react-vite').StorybookConfig } */
const config = {
  stories: ['./foundation/*.mdx', '../src/**/*.mdx', '../src/**/*.stories.@(js|jsx)'],
  addons: ['@storybook/addon-links', '@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  // The app may be built by something other than Vite, so Storybook is told what "@/" is.
  viteFinal: (vite) => ({
    ...vite,
    resolve: { ...vite.resolve, alias: { ...vite.resolve?.alias, '@': path.resolve(import.meta.dirname, '../src') } },
  }),
};
export default config;
