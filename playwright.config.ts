import { defineConfig, devices } from '@playwright/test';

// The tests drive the built site through wrangler, so headers, paths and the 404 are the real ones.
const PORT = 8797;
// The browser finds no address but this computer, so a test never counts as a visit. Answering for
// Cloudflare with page.route in every test was tried: it turns the cache off, and titles stop travelling.
const offline = { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] };
const chrome = process.env.CI ? {} : { channel: 'chrome' };

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'line',
  use: { baseURL: `http://localhost:${PORT}`, launchOptions: offline, ...chrome },
  webServer: {
    command: `pnpm exec wrangler dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'small', use: { viewport: { width: 320, height: 640 } } },
  ],
});
