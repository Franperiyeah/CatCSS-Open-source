const { defineConfig } = require('playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  testMatch: /(release|charts|data)\.spec\.cjs$/,
  workers: 2,
  forbidOnly: true,
  projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
});
