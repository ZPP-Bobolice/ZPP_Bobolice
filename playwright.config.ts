import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end and accessibility tests against the production build, served
 * the way Cloudflare Pages serves it (scripts/serve-dist.mjs).
 * Run `npm run build` first; CI does this automatically.
 */
const port = 4300;
// Optional: use a preinstalled browser instead of `npx playwright install`.
const executablePath = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE'] || undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'off',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'node scripts/serve-dist.mjs',
    port,
    reuseExistingServer: !process.env['CI'],
    env: { PORT: String(port) },
  },
});
