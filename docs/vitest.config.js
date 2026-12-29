import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Every story is a test: it has to draw, get through its play function and pass
// axe-core, in a real Chromium. `npx playwright install chromium` fetches it
// once; set CHROMIUM_PATH to use a browser you already have.
export default defineConfig({
  plugins: [storybookTest({ configDir: '.storybook' })],
  // Storybook's renderer says "Lit is in dev mode" once a story file.
  server: { forwardConsole: false },
  test: {
    name: 'storybook',
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright({
        launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
