const { test, expect } = require('playwright/test');
const palettes = ['ocean', 'forest', 'amber', 'violet', 'rose', 'coral'];
function luminance(rgb) {
  const [r, g, b] = rgb
    .match(/\d+/g)
    .map((n) => n / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
test('brand contrast, links and hover in each theme', async ({ page }) => {
  await page.setContent(
    '<button class="cat-btn cat-btn-primary">Test</button><a href="#">Link</a>',
  );
  await page.addStyleTag({ path: 'dist/catcss.min.css' });
  for (const theme of ['light', 'dark']) {
    const seen = new Set();
    for (const brand of palettes) {
      await page.mouse.move(350, 400);
      await page.evaluate(
        ({ brand, theme }) =>
          Object.assign(document.documentElement.dataset, { catBrand: brand, catTheme: theme }),
        { brand, theme },
      );
      const button = page.locator('button');
      const bg = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
      const normal = await bg();
      seen.add(normal);
      await expect(page.locator('a')).toHaveCSS('color', normal);
      await button.hover();
      const hovered = await bg();
      expect(hovered).not.toBe(normal);
      const fg = await button.evaluate((el) => getComputedStyle(el).color);
      for (const color of [normal, hovered]) {
        const [a, b] = [color, fg].map(luminance).sort((x, y) => x - y);
        expect((b + 0.05) / (a + 0.05)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(seen.size).toBe(6);
  }
});
for (const bundle of ['catcss', 'catcss-core', 'catcss-utilities']) {
  test(bundle + ' custom brand, system changes and nested palettes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setContent(
      '<html data-cat-theme="auto" data-cat-brand="custom" style="--cat-brand-primary:light-dark(red,cyan)"><body><i></i><div data-cat-theme="light"><i></i><section data-cat-brand="ocean"><i></i></section></div></body></html>',
    );
    await page.addStyleTag({ path: 'dist/' + bundle + '.min.css' });
    await page.addStyleTag({
      content: 'i {color:var(--primary-color);background-color:var(--cat-color-primary)}',
    });
    const i = page.locator('i');
    await expect(i.first()).toHaveCSS('color', 'rgb(0, 255, 255)');
    await expect(i.nth(1)).toHaveCSS('color', 'rgb(255, 0, 0)');
    await expect(i.last()).toHaveCSS('background-color', 'rgb(29, 78, 216)');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(i.first()).toHaveCSS('background-color', 'rgb(255, 0, 0)');
  });
}
