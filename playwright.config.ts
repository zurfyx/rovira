import { defineConfig, devices } from '@playwright/test';

// The tests drive the built site through wrangler, so headers, paths and the 404 are the real ones.
const PORT = 8797;
const chrome = process.env.CI ? {} : { channel: 'chrome' };

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'line',
  use: { baseURL: `http://localhost:${PORT}`, ...chrome },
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
