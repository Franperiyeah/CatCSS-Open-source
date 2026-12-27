const { test, expect } = require('playwright/test');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { readFileSync } = require('node:fs');
const load = (page) => page.goto(pathToFileURL(resolve('tests/delivery.html')).href);
for (const bundle of ['catcss', 'catcss-utilities', 'optimized']) {
  test(bundle + ' uses nearest container, not viewport', async ({ page }) => {
    const html =
      '<div class="cat-query" style="width:960px"><section class="cat-query"><div class="cat-grid cat-cols-1 cq-sm:cat-cols-2 cq-md:cat-cols-3 cq-lg:cat-cols-4"><span>A</span><span>B</span></div></section></div>';
    await page.setContent(html);
    if (bundle === 'optimized') {
      const { optimize } = await import('../scripts/optimize.mjs');
      const { css } = optimize(readFileSync('dist/catcss.min.css', 'utf8'), html);
      expect(css).not.toContain('cq-lg\\:cat-cols-5');
      await page.addStyleTag({ content: css });
    } else await page.addStyleTag({ path: resolve('dist/' + bundle + '.min.css') });
    for (const [width, total] of [
      [383, 1],
      [384, 2],
      [639, 2],
      [640, 3],
      [895, 3],
      [896, 4],
      [300, 1],
    ]) {
      await page.locator('section').evaluate((el, n) => (el.style.width = n + 'px'), width);
      expect(
        await page
          .locator('.cat-grid')
          .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
      ).toBe(total);
    }
  });
}
test('drawer saves, cancels and returns focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await load(page);
  const drawer = page.locator('dialog');
  const edit = page.locator('#edit');
  await expect(drawer).toBeHidden();
  await edit.focus();
  await page.keyboard.press('Enter');
  await expect(drawer).toHaveCSS('animation-name', 'none');
  await expect(drawer).toBeInViewport({ ratio: 0.98 });
  await page.locator('#quality').press('ArrowRight');
  await expect(page.locator('#percentage')).toHaveText('95 %');
  await page.keyboard.press('Escape');
  await expect(edit).toBeFocused();
  await edit.click();
  await expect(page.locator('#quality')).toHaveValue('90');
  await page.locator('#proof').press('Space');
  await page.getByText('Aplicar', { exact: true }).click();
  await expect(page.locator('#notice')).toContainText('con pruebas');
  await page.locator('#mark').press('Space');
  await expect(page.locator('#mark')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('summary').press('Enter');
  await expect(page.locator('details')).toHaveAttribute('open', '');
  await expect(page.locator('progress').last()).toHaveAttribute('value', '3');
  await expect(page.locator('.cat-avatar')).toHaveCount(2);
});
test('native popover opens inside viewport and closes on Escape or outside click', async ({
  page,
}) => {
  await load(page);
  const trigger = page.locator('[popovertarget]');
  const help = page.locator('#help');
  await expect(help).toBeHidden();
  await trigger.click();
  await expect(help).toBeInViewport({ ratio: 0.98 });
  await page.keyboard.press('Escape');
  await expect(help).toBeHidden();
  await trigger.click();
  await page.mouse.click(1, 1);
  await expect(help).toBeHidden();
});
test('RTL drawer respects start and end on a short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 300 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await load(page);
  await page.locator('html').evaluate((el) => (el.dir = 'rtl'));
  await page.locator('#edit').click();
  const d = page.locator('dialog');
  expect((await d.boundingBox()).x).toBeLessThan(2);
  await d.evaluate((el) => el.classList.add('cat-drawer-start'));
  expect((await d.boundingBox()).x).toBeGreaterThan(200);
  await page.getByText('Aplicar', { exact: true }).click();
  await expect(d).toBeHidden();
});
test('print, reduced motion and forced colors', async ({ page }) => {
  await load(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#edit')).toBeHidden();
  await page.emulateMedia({ media: 'screen', forcedColors: 'active', reducedMotion: 'reduce' });
  await page.locator('#mark').press('Space');
  await expect(page.locator('#mark')).toHaveCSS('outline-style', 'solid');
  await page
    .locator('main')
    .evaluate((el) =>
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="cat-skeleton"></div><nav class="cat-pagination"><button disabled>Previous</button><button aria-current="page">1</button></nav><div class="cat-empty" hidden>Empty</div>',
      ),
    );
  await expect(page.locator('.cat-skeleton')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.cat-empty')).toBeHidden();
  await expect(page.locator('.cat-pagination button').first()).toBeDisabled();
});
