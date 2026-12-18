const { defineConfig } = require('playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  reporter: 'list',
  workers: 2,
  forbidOnly: !!process.env.CI,
  use: {
    channel:
      process.env.CATCSS_BROWSER ||
      (process.platform === 'win32' && !process.env.CI ? 'msedge' : undefined),
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { viewport: { width: 375, height: 812 } } },
  ],
});
