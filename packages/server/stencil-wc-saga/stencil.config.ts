import type { Config } from '@stencil/core';

export const config: Config = {
  namespace: 'app',
  srcDir: 'src',
  // Ionic's core styles and our colours. Stencil adds this sheet to the page and
  // to every shadow root, where Ionic's colour classes have to be as well.
  globalStyle: 'src/ui/theme.css',
  outputTargets: [
    {
      type: 'www',
      dir: 'dist',
      serviceWorker: null,
      copy: [{ src: 'assets', dest: 'assets' }],
    },
    // The components as standalone modules, for use outside this app. Storybook
    // compiles through this target too, so it must stay.
    {
      type: 'dist-custom-elements',
      dir: 'dist-custom-elements',
      customElementsExportBehavior: 'auto-define-custom-elements',
    },
  ],
  devServer: { port: 3000 },
};
