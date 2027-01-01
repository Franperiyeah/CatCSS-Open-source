const { test, expect } = require('playwright/test');
const demo = (n) =>
  require('node:url').pathToFileURL(require('node:path').resolve('examples/charts/' + n + '.html'))
    .href;
for (const name of ['data', 'orders'])
  test(name + ' synchronizes time, history, distribution and table', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto(demo(name));
    const count = page.locator('#count'),
      plot = page.locator('.cd-history');
    await expect(count).toHaveText('36');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.locator('.cd-presets button').first().click();
    await expect(count).toHaveText('9');
    await expect(page.locator('.cd-ring strong')).toHaveText('9');
    await expect(page.locator('.cd-strip span')).toHaveCount(9);
    await page.locator('.cd-pages button').last().click();
    await expect(page.locator('#records tbody tr')).toHaveCount(4);
    await plot.press('Home');
    await plot.press('ArrowRight');
    await plot.press('Enter');
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page.locator('#name')).toContainText('2098');
    await page.keyboard.press('Escape');
    await expect(plot).toBeFocused();
    await page.locator('#periods summary').click();
    const range = async (end) => {
      await page.locator('.cd-fields input').evaluateAll((els, h) => {
        els[0].value = '2026-12-30T12:00';
        els[1].value = '2026-12-30T' + h + ':00';
      }, end);
      await page.locator('.cd-fields button').click();
    };
    await range('11');
    await expect(page.locator('#periods [role=alert]')).not.toBeEmpty();
    await expect(count).toHaveText('9');
    await range('13');
    await expect(count).toHaveText('0');
    await expect(plot).toBeDisabled();
    await expect(page.locator('.cd-strip span')).toHaveCount(0);
  });
test('numeric sorting, missing values, safe text and lifecycle', async ({ page }) => {
  await page.goto(demo('data'));
  const result = await page.evaluate(() => {
    const host = document.createElement('div');
    document.body.append(host);
    host.textContent = 'fallback';
    const items = [{ v: null }, { v: 10 }, { v: 2 }];
    const api = window.CatChartsData;
    const t = api.table(host, {
      label: 'Amount',
      columns: [{ key: 'v', numeric: true, label: 'Amount' }],
      items,
    });
    const sort = () => {
      host.querySelector('th button').click();
      return [
        host.querySelector('th').getAttribute('aria-sort'),
        ...[...host.querySelectorAll('tbody th')].map((e) => e.textContent).slice(0, 2),
      ];
    };
    const sorted = [sort(), sort(), items[0].v];
    t.destroy();
    t.destroy();
    const entry = { label: '<img src=x>', id: 'one', tone: 'success' };
    const d = api.distribution(host, { label: 'Sum', items: [{ ...entry, value: 0 }] });
    let rejected = false;
    try {
      d.update([{ ...entry, value: -1 }]);
    } catch {
      rejected = true;
    }
    const safe = !host.querySelector('img') && !host.textContent.includes('NaN');
    d.destroy();
    const h = api.history(host, { label: 'Events', items: [entry] });
    h.update(Array.from({ length: 90 }, (_, i) => (i ? { ...entry, id: String(i) } : entry)));
    const selected = host.querySelector('[data-current]') === host.querySelector('.cd-strip span');
    h.destroy();
    return [sorted, rejected, safe, selected, host.textContent];
  });
  expect(result).toEqual([
    [['ascending', '2', '10'], ['descending', '10', '2'], null],
    true,
    true,
    true,
    'fallback',
  ]);
});
