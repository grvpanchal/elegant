import { fileURLToPath } from 'node:url';
import { defineVitestConfig } from '@stencil/vitest/config';
import { stencilVitestPlugin } from '@stencil/vitest/plugin';
import { playwright } from '@vitest/browser-playwright';

// Tests run in a real Chromium, so shadow roots, slots and forms behave as they
// do in the app. `npx playwright install chromium` fetches it once; set
// CHROMIUM_PATH to use a browser you already have.
export default defineVitestConfig({
  stencilConfig: './stencil.config.ts',
  plugins: [stencilVitestPlugin()],
  // The theme in every shadow root, as in the app. See the file.
  resolve: { alias: { '@stencil/core/internal/app-globals': fileURLToPath(new URL('./.storybook/app-globals.ts', import.meta.url)) } },
  // Vite would find these only once a component compiles, and reload the
  // running tests. Bundling the runtime would also leave the alias above out.
  optimizeDeps: { include: ['ionicons/icons'], exclude: ['@stencil/core', '@ionic/core'] },
  // The API tests make it fail on purpose, and it logs that.
  server: { forwardConsole: false },
  test: {
    include: ['src/**/*.test.{js,ts,tsx}'],
    globals: true,
    onConsoleLog: (log) => !/unable to (get items|modify item)/i.test(log),
    clearMocks: true,
    restoreMocks: true,
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright({
        launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
      }),
      instances: [{ browser: 'chromium' }],
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,ts,tsx}'],
      exclude: ['src/**/*.stories.tsx', 'src/**/*.test.{js,ts,tsx}', 'src/**/*.type.{js,ts}', 'src/components.d.ts', 'src/index.ts'],
    },
  },
});
