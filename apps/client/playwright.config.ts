import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // Account recovery needs mocked Supabase/API env from playwright.accounts.config.ts.
  testIgnore: ['accounts.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      // Short sync interval keeps cross-device assertions focused instead of
      // racing the phone-friendly 15s polling default.
      env: { ...process.env, VITE_SYNC_INTERVAL_MS: '2000' },
    },
    {
      command: 'npm run dev -w @dink-derby/server',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
      env: {
        ...process.env,
        NODE_ENV: 'test', // auth falls back to x-dink-user-id header so E2E works without Supabase
        DATABASE_URL: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '',
      },
    },
  ],
});
