import { defineConfig } from 'vite';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  base: './',
  server: { port: 3000, open: true },
  build: {
    outDir: 'dist',
    target: 'esnext',
  },
  test: {
    globals: true,
    include: ['src/**/*.test.js'],
    // The API tests make it fail on purpose, and it logs that.
    onConsoleLog: (log) => !/unable to (get items|modify item)/i.test(log),
    clearMocks: true,
    restoreMocks: true,
    // Web components are tested in a real Chromium. `npx playwright install chromium`
    // fetches it once; set CHROMIUM_PATH to use a browser you already have.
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
      include: ['src/state/**', 'src/utils/**'],
      exclude: ['**/*.test.js', '**/*.type.js'],
    },
  },
});
