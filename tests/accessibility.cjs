const { chromium } = require('playwright');
const { mkdirSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
async function run() {
  const browser = await chromium.launch({
    channel:
      process.env.CATCSS_BROWSER ||
      (process.platform === 'win32' && !process.env.CI ? 'msedge' : undefined),
  });
  const reports = [];
  try {
    for (const scene of [
      'components',
      'delivery',
      'drawer',
      'popover',
      'basic',
      'index',
      'data',
      'orders',
    ])
      for (const width of [375, 1280])
        for (const theme of ['light', 'dark']) {
          const page = await browser.newPage({
            viewport: { width, height: 820 },
            colorScheme: theme,
          });
          await page.goto(
            pathToFileURL(
              resolve(
                ['basic', 'index', 'data', 'orders'].includes(scene)
                  ? 'examples/charts/' + scene + '.html'
                  : scene === 'components'
                    ? 'tests/components.html'
                    : 'tests/delivery.html',
              ),
            ).href,
          );
          await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
          await page.emulateMedia({ reducedMotion: 'reduce' });
          if (scene === 'drawer') await page.click('#edit');
          if (scene === 'popover') await page.click('[popovertarget]');
          if (scene === 'basic' || scene === 'index')
            await page.locator('.cat-chart summary').first().click();
          await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
          const { violations, incomplete } = await page.evaluate(async () => {
            const { violations, incomplete } = await window.axe.run(document, {
              runOnly: {
                type: 'tag',
                values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
              },
            });
            return { violations, incomplete };
          });
          reports.push({ scene, width, theme, violations, incomplete });
          console.log(
            scene,
            width,
            theme,
            violations.length,
            'violations',
            incomplete.length,
            'incomplete',
          );
          if (violations.length) process.exitCode = 1;
          await page.close();
        }
    mkdirSync('test-results', { recursive: true });
    writeFileSync('test-results/axe.json', JSON.stringify(reports, null, 2));
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 2;
});
