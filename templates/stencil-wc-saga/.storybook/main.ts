import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@stencil/storybook-plugin';
import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: ['./foundation/*.mdx', '../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-links', '@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@stencil/storybook-plugin', options: {} },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      // tsconfig.json leaves the stories out (they are not part of the app), so
      // Vite does not read its JSX settings for them and would use React's.
      oxc: { jsx: { runtime: 'classic', pragma: 'h', pragmaFrag: 'Fragment' } },
      resolve: {
        alias: {
          '@stencil/core/internal/app-globals': fileURLToPath(new URL('./app-globals.ts', import.meta.url)),
        },
      },
    }),
};

export default config;
