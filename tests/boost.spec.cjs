const { test, expect } = require('playwright/test');
const { resolve } = require('node:path');
const { readFileSync } = require('node:fs');
const { pathToFileURL } = require('node:url');
const css = readFileSync('dist/catcss.min.css', 'utf8');
const load = async (page, html) => {
  await page.setContent(html);
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ path: resolve('dist/catcss.min.js') });
};
for (const bundle of ['catcss', 'catcss-utilities']) {
  test(bundle + ' adaptive layout and type', async ({ page }) => {
    await page.setContent(
      '<section class="cat-grid cat-cols-1 md:cat-cols-2 lg:cat-cols-3 cat-gap-4"><span class="cat-span-full">All</span><span class="cat-text-center md:cat-text-start lg:cat-text-3xl">Item</span><span>3</span></section>',
    );
    await page.addStyleTag({ path: resolve('dist/' + bundle + '.min.css') });
    const grid = page.locator('section');
    for (const [width, cols] of [
      [375, 1],
      [767, 1],
      [768, 2],
      [991, 2],
      [992, 3],
      [1280, 3],
    ]) {
      await page.setViewportSize({ width, height: 700 });
      expect(
        await grid.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length),
      ).toBe(cols);
      expect(await grid.evaluate((e) => e.firstElementChild.offsetWidth === e.offsetWidth)).toBe(
        true,
      );
      await expect(grid).toHaveCSS('gap', '16px');
      await expect(grid.locator('span').nth(1)).toHaveCSS(
        'text-align',
        cols === 1 ? 'center' : 'start',
      );
    }
    await grid.evaluate((e) => {
      e.className = 'cat-auto-grid cat-gap-md';
      e.firstElementChild.className = '';
      e.style.setProperty('--cat-grid-min', '200px');
    });
    for (const [width, cols] of [
      [180, 1],
      [415, 1],
      [416, 2],
      [632, 3],
    ]) {
      await grid.evaluate((e, w) => (e.style.width = w + 'px'), width);
      expect(
        await grid.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length),
      ).toBe(cols);
      expect(await grid.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    }
  });
}
test('explicit forms and compatible component names', async ({ page }) => {
  await load(
    page,
    '<form></form><form class="cat-unstyled"></form><section data-cat-forms="explicit"><form></form><form class="cat-form"></form></section><button class="btn btn-primary">A</button><button class="cat-btn cat-btn-primary">B</button><div class="card"></div><div class="cat-card"></div>',
  );
  for (const [i, w] of ['500px', 'none', 'none', '500px'].entries())
    await expect(page.locator('form').nth(i)).toHaveCSS('max-width', w);
  for (const selector of ['button', 'body > div']) {
    const styles = await page.locator(selector).evaluateAll((els) =>
      els.map((e) => {
        const s = getComputedStyle(e);
        return [s.padding, s.backgroundColor, s.borderRadius];
      }),
    );
    expect(styles[0]).toEqual(styles[1]);
  }
});
test('late DOM, scoped re-init, keyboard and disabled controls', async ({ page }) => {
  await load(page, '<main></main><aside></aside>');
  await page.evaluate(() => {
    const html =
      '<div class="cat-accordion"><button class="cat-accordion-header">Open</button><div class="cat-accordion-content">Info</div></div>';
    document.querySelector('aside').innerHTML = html;
    const root = document.querySelector('main');
    root.innerHTML =
      html +
      '<div class="cat-tabs"><button class="cat-tab">A</button><button class="cat-tab" aria-disabled="true">B</button><button class="cat-tab">C</button></div><div class="cat-tab-content">1</div><div class="cat-tab-content">2</div><div class="cat-tab-content">3</div><nav class="cat-navbar"><button class="cat-navbar-toggle" aria-controls="menu" data-cat-menu>Menu</button><div class="cat-navbar-menu" id="menu"></div></nav><button class="cat-btn" aria-disabled="true">Save</button>';
    window.CatCSS.init(root);
    window.CatCSS.init(root);
    root.querySelector('.cat-btn').onclick = (e) => (e.target.dataset.fired = 'yes');
  });
  await expect(page.locator('aside button')).not.toHaveAttribute('aria-expanded', 'false');
  const open = page.locator('main .cat-accordion-header');
  await open.press('Enter');
  await expect(open).toHaveAttribute('aria-expanded', 'true');
  await page.evaluate(() => window.CatCSS.init(document.querySelector('main .cat-accordion')));
  await open.press('Space');
  await expect(open).toHaveAttribute('aria-expanded', 'false');
  await page.locator('.cat-tab').first().press('ArrowRight');
  await expect(page.locator('.cat-tab').last()).toBeFocused();
  await expect(page.locator('.cat-tab-content').last()).toBeVisible();
  await page.setViewportSize({ width: 375, height: 720 });
  const menu = page.locator('.cat-navbar-toggle');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.evaluate(() => window.CatCSS.init());
  await menu.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.locator('.cat-btn').press('Enter');
  await expect(page.locator('.cat-btn')).not.toHaveAttribute('data-fired', 'yes');
});
test('optimizer keeps grid and composes only requested variants', async ({ page }) => {
  const { optimize } = await import(pathToFileURL(resolve('scripts/optimize.mjs')).href);
  const html =
    '<button class="cat-grid cat-cols-2 md:cat-cols-3 md:focus:cat-opacity-50 lg:hover:cat-bg-primary">Test</button>';
  const result = optimize(css, html, ['xl:disabled:cat-opacity-75']).css;
  expect(result).toContain('xl\\:disabled\\:cat-opacity-75');
  expect(result).not.toContain('sm\\:focus\\:cat-opacity-50');
  expect(() => optimize(css, html, ['md:hover:cat-invalid'])).toThrow();
  await page.setContent(html);
  await page.addStyleTag({ content: result });
  const target = page.locator('button');
  await target.focus();
  for (const [width, opacity] of [
    [767, '1'],
    [768, '0.5'],
  ]) {
    await page.setViewportSize({ width, height: 600 });
    await expect(target).toHaveCSS('opacity', opacity);
  }
});
