import { defineConfig, devices } from '@playwright/test';


export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 0,

  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['list'],['html']],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'https://saucedemo.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    testIdAttribute:'data-test'

  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

  ],

});
