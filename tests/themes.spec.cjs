const { test, expect } = require('playwright/test');
for (const bundle of ['catcss', 'catcss-core']) {
  test(bundle + ' isolates nested themes and follows live system changes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.setContent(
      '<html data-cat-theme="dark"><body><section id="light" data-cat-theme="light"><input><aside id="dark" data-cat-theme="dark"></aside></section><section id="auto" data-cat-theme="auto"></section></body></html>',
    );
    await page.addStyleTag({ path: 'dist/' + bundle + '.min.css' });
    const palette = (id) =>
      page.locator(id).evaluate((el) => {
        const s = getComputedStyle(el);
        return [
          'color-scheme',
          '--cat-color-background',
          '--cat-color-surface',
          '--cat-color-text',
          '--cat-color-primary',
          '--primary-color',
          '--text-color',
        ].map((k) => s.getPropertyValue(k).trim());
      });
    const light = await palette('#light'),
      dark = await palette('html');
    expect(light[0]).toBe('light');
    expect(dark[0]).toBe('dark');
    expect(light[1]).not.toBe(dark[1]);
    for (const p of [light, dark]) {
      expect(p[4]).toBe(p[5]);
      expect(p[3]).toBe(p[6]);
    }
    expect(await palette('#dark')).toEqual(dark);
    expect(await palette('#auto')).toEqual(light);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(() => palette('#auto')).toEqual(dark);
    expect(await palette('#light')).toEqual(light);
    await expect(page.locator('input')).toHaveCSS('color-scheme', 'light');
    await page.locator('html').evaluate((el) => (el.dataset.catTheme = 'light'));
    expect(await palette('html')).toEqual(light);
    expect(await palette('#dark')).toEqual(dark);
  });
}
