const { test, expect } = require('playwright/test');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const read = (file) => readFileSync(file, 'utf8');
const css = read('dist/catcss.min.css');
const examples = {
  delivery: ['controls', 'button', 'form', 'dashboard', 'workspace'],
  console: ['button', 'form', 'tabs', 'table', 'list', 'dashboard', 'modal'],
};
for (const [name, modules] of Object.entries(examples)) {
  test(
    'selective build retains ' + name + ' layout, keyboard and native dialog',
    async ({ page }) => {
      const { optimize } = await import('../scripts/optimize.mjs');
      const file = resolve('tests/' + name + '.html');
      const slim = optimize(css, read(file), [], modules);
      expect(slim.css).not.toContain('.cat-accordion');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(pathToFileURL(file).href);
      const snapshot = () =>
        page.locator('body *:not(script)').evaluateAll((els) =>
          els.map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return [
              x,
              y,
              width,
              height,
              style.display,
              style.color,
              style.backgroundColor,
              style.fontSize,
              style.borderRadius,
              style.gap,
            ];
          }),
        );
      const trigger = page.locator(name === 'delivery' ? '#edit' : '#new');
      const dialog = page.locator(name === 'delivery' ? '#settings' : '#create');
      const before = await snapshot();
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(dialog).toBeVisible();
      const open = await snapshot();
      await page.locator('link[rel=stylesheet]').evaluate((el) => el.remove());
      await page.addStyleTag({ content: slim.css });
      expect(await snapshot()).toEqual(open);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      expect(await snapshot()).toEqual(before);
    },
  );
}
test('core utilities and selected dependencies', async ({ page }) => {
  const { optimize } = await import('../scripts/optimize.mjs');
  const html =
    '<main class="cat-query"><div class="cat-grid cat-cols-1 cq-sm:cat-cols-2"><button class="cat-btn cat-btn-primary">OK</button></div></main>';
  expect(() => optimize(css, html, [], ['missing'])).toThrow('Unknown component');
  const basic = optimize(css, html, [], []).css;
  expect(basic).not.toContain('.cat-btn-primary');
  expect(basic).toContain('--cat-color-primary');
  const chosen = optimize(css, html, [], ['button']).css;
  expect(chosen).toContain('@keyframes spin');
  expect(chosen).toContain('.cat-btn-primary');
  expect(chosen).not.toContain('.cat-dialog-wide');
  expect(optimize(css, html, [], ['controls']).css).toContain('.cat-dialog-body');
  await page.setContent(html);
  await page.addStyleTag({ content: basic });
  for (const [width, n] of [
    [320, 1],
    [640, 2],
  ]) {
    await page.locator('main').evaluate((el, w) => (el.style.width = w + 'px'), width);
    expect(
      await page
        .locator('div')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
    ).toBe(n);
  }
});
