const { test, expect } = require('playwright/test');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { readFileSync } = require('node:fs');
const load = (page) => page.goto(pathToFileURL(resolve('tests/console.html')).href);
for (const [width, height] of [
  [320, 568],
  [667, 375],
  [320, 245],
]) {
  test('keyboard dialog ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await load(page);
    const dialog = page.locator('#create');
    await expect(dialog).toBeHidden();
    await page.locator('#mapFields').evaluate((el) => {
      const label = el.firstElementChild;
      for (let i = 1; i <= 10; i++) {
        const group = label.cloneNode(true);
        group.firstChild.textContent = 'config-' + i + 'x'.repeat(120);
        el.append(group);
      }
    });
    const key = (k) => page.keyboard.press(k);
    await page.locator('#new').focus();
    await key('Enter');
    await key('ArrowRight');
    await key('ArrowRight');
    await expect(page.locator('#maps')).toBeFocused();
    for (let i = 0; i < 11; i++) await key('Tab');
    const last = page.locator('textarea').last();
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    for (const name of ['Cancelar', 'Crear']) {
      await key('Tab');
      const btn = dialog.getByRole('button', { name, exact: true });
      await expect(btn).toBeFocused();
      await expect(btn).toBeInViewport();
    }
    for (const selector of ['#create', '.cat-dialog-body', '#mapFields']) {
      const metrics = await page
        .locator(selector)
        .evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]);
      expect(metrics[0]).toBeLessThanOrEqual(1);
      if (selector === '#create' && height > 320) expect(metrics[1]).toBeLessThanOrEqual(1);
    }
    await key('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.locator('#new')).toBeFocused();
    await page.locator('.cat-btn-ghost').focus();
    await key('Enter');
    await expect(page.locator('#renew')).not.toHaveCSS('display', 'grid');
    expect(await page.locator('#renew form').evaluate((el) => getComputedStyle(el).maxWidth)).toBe(
      'none',
    );
    expect(
      await page
        .locator('#renew input')
        .evaluate((el) => el.offsetWidth <= el.parentElement.parentElement.clientWidth),
    ).toBeTruthy();
    await key('Escape');
    await key('Tab');
    await key('Space');
    await expect(page.locator('#remove')).toBeVisible();
    await expect(page.locator('#remove')).toContainText('Eliminar checkout');
    await key('Escape');
  });
}
test('manual tabs coexist with rebound tabs and aliases', async ({ page }) => {
  await load(page);
  await page.evaluate(() =>
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div id="auto" class="tabs"><button class="tab">A</button><button class="tab">B</button></div><div class="tab-content">1</div><div class="tab-content">2</div><div class="alert cat-alert"><button data-cat-dismiss="alert">Dismiss</button></div><span class="badge badge-info">A</span><span class="cat-badge cat-badge-info">B</span><span class="spinner spinner-sm"></span><span class="cat-spinner cat-spinner-sm"></span>',
    ),
  );
  await page.addScriptTag({ path: resolve('dist/catcss.min.js') });
  await page.evaluate(() => {
    window.CatCSS.init();
    window.CatCSS.init();
  });
  await page.locator('#new').click();
  await page.locator('#sync').click();
  await expect(page.locator('#sync')).not.toHaveClass(/active/);
  await expect(page.locator('#syncFields')).toBeVisible();
  await page.locator('#fields').evaluate((el) => el.classList.add('active', 'cat-flex'));
  await expect(page.locator('#fields')).toBeHidden();
  await page.keyboard.press('Escape');
  await page.locator('#auto button').first().focus();
  await page.evaluate(() => {
    window.calls = 0;
    new MutationObserver((records) => (window.calls += records.length)).observe(
      document.querySelector('#auto button'),
      { attributeFilter: ['aria-selected'] },
    );
  });
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#auto button').last()).toBeFocused();
  expect(await page.evaluate(() => window.calls)).toBe(1);
  await page.getByText('Dismiss').click();
  await expect(page.locator('.cat-alert')).toBeHidden();
  for (const [name, prop] of [
    ['spinner', 'width'],
    ['badge', 'backgroundColor'],
  ]) {
    const [old, newer] = await page
      .locator('.' + name + ',.cat-' + name)
      .evaluateAll((els, p) => els.map((el) => getComputedStyle(el)[p]), prop);
    expect(old).toBe(newer);
  }
});
function lum(c) {
  const [r, g, b] = c
    .match(/\d+/g)
    .map(Number)
    .map((n) => n / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
test('action sizes, focus, contrast and status colors', async ({ page }) => {
  await load(page);
  for (const theme of ['dark', 'light']) {
    await page.locator('main').evaluate((el, t) => (el.dataset.catTheme = t), theme);
    await page
      .locator('table')
      .evaluate((el) =>
        el.insertAdjacentHTML(
          'afterend',
          ['info', 'success', 'warning', 'danger', '']
            .map(
              (n) =>
                '<span class="cat-status ' +
                (n ? 'cat-bg-' + n + ' cat-text-on-' + n : '') +
                '">State</span>',
            )
            .join(''),
        ),
      );
    await page.keyboard.press('Tab');
    for (const btn of await page.locator('.cat-btn-icon').all()) {
      await btn.focus();
      await expect(btn).toHaveCSS('width', '44px');
      await expect(btn).toHaveCSS('height', '44px');
      const [fg, bg, ring, surface, style] = await btn.evaluate((el) => {
        const s = getComputedStyle(el);
        return [
          s.color,
          s.backgroundColor,
          s.outlineColor,
          getComputedStyle(el.closest('table')).backgroundColor,
          s.outlineStyle,
        ];
      });
      expect(style).not.toBe('none');
      expect(contrast(ring, surface)).toBeGreaterThanOrEqual(3);
      expect(contrast(fg, bg.startsWith('rgba') ? surface : bg)).toBeGreaterThanOrEqual(4.5);
    }
    for (const pair of await page
      .locator('.cat-status')
      .evaluateAll((nodes) =>
        nodes.map((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]),
      ))
      expect(contrast(...pair)).toBeGreaterThanOrEqual(4.5);
  }
  const btn = page.locator('.cat-btn-ghost');
  await btn.evaluate((el) => {
    el.disabled = true;
    el.classList.add('cat-btn-compact');
  });
  await expect(btn).toHaveCSS('width', '32px');
  await btn.evaluate((el) => el.click());
  await expect(page.locator('#renew')).toBeHidden();
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(page.locator('.cat-status').first()).toBeVisible();
  await expect(page.locator('.cat-status').first()).toHaveText('Activa');
});
test('optimized long values stay inside flex, grid and table at 200% type', async ({ page }) => {
  const { optimize } = await import('../scripts/optimize.mjs');
  const html = readFileSync('tests/console.html', 'utf8');
  const result = optimize(readFileSync('dist/catcss.min.css', 'utf8'), html);
  expect(result.css).toContain('.cat-text-truncate');
  expect(result.css).toContain('.cat-text-break');
  await page.setViewportSize({ width: 320, height: 568 });
  await load(page);
  await page.locator('link').evaluate((el) => el.remove());
  await page.addStyleTag({ content: result.css });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
    const long = 'x'.repeat(120);
    document.querySelector('td a').textContent = long;
    document.querySelector('dd').innerHTML =
      '<a href="#">https://example.org/' + long + '</a><br>line';
    document.querySelectorAll('dd')[1].textContent = 'branch/' + long;
    document
      .querySelector('main')
      .insertAdjacentHTML(
        'beforeend',
        '<div style="display:flex"><div class="cat-text-truncate">' + long + '</div></div>',
      );
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(
    await page.locator('.cat-table-scroll').evaluate((el) => el.scrollWidth > el.clientWidth),
  ).toBeTruthy();
  for (const el of await page.locator('.cat-text-truncate').all())
    expect(await el.evaluate((e) => e.scrollWidth > e.clientWidth)).toBeTruthy();
});
