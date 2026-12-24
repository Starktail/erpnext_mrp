import { defineConfig, devices } from '@playwright/test'

const authFile = 'e2e/.auth/user.json'
const desktop = { ...devices['Desktop Chrome'], storageState: authFile }

/**
 * The setup project logs in once and saves the session; the other projects reuse it.
 * The screenshots and showcase projects write the documentation media, so they only
 * run when named with --project.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 60000,
  expect: { timeout: 10000 },

  use: {
    baseURL: process.env.BASE_URL || 'http://test_site:8000',
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },

  projects: [
    { name: 'setup', testMatch: /tests\/auth\.setup\.ts/ },
    {
      name: 'chromium',
      testMatch: /tests\/.*\.spec\.ts/,
      use: desktop,
      dependencies: ['setup'],
    },
    {
      name: 'screenshots',
      testMatch: /media\/screenshots\.ts/,
      use: { ...desktop, viewport: { width: 1600, height: 900 } },
      dependencies: ['setup'],
    },
    {
      name: 'showcase',
      testMatch: /media\/showcase\.ts/,
      timeout: 300000,
      use: {
        ...desktop,
        viewport: { width: 1600, height: 900 },
        video: { mode: 'on', size: { width: 1600, height: 900 } },
      },
      dependencies: ['setup'],
    },
  ],
})
