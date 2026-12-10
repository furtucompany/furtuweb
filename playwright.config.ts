import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against a mock of the Furtu API (tests/mock-api), never the real one.
// Locally they use the installed Google Chrome and the dev server; CI (or E2E_PROD=1) runs a
// production build. CI installs Chromium (see .github/workflows/ci.yml).
const PORT = 3100;
const API_PORT = 4110;
const prod = !!process.env.CI || !!process.env.E2E_PROD;

const env = {
  NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
  NEXT_PUBLIC_API_URL: `http://localhost:${API_PORT}`,
  API_URL: `http://localhost:${API_PORT}`,
  REVALIDATE_SECRET: 'e2e-revalidate-secret',
  MOCK_API_PORT: String(API_PORT),
  PORT: String(PORT),
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: process.env.CI ? undefined : 'chrome' } },
  ],
  webServer: [
    {
      command: 'npx tsx tests/mock-api/server.ts',
      url: `http://localhost:${API_PORT}/health`,
      timeout: 30_000,
      reuseExistingServer: false,
      env,
    },
    {
      command: prod ? `npx next build && npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
      url: `http://localhost:${PORT}/api/health`,
      timeout: 300_000,
      reuseExistingServer: false,
      env,
    },
  ],
});
