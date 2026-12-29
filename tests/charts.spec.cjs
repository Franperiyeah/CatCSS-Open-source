const { test, expect } = require('playwright/test');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const demo = (name) => pathToFileURL(resolve('examples/charts/' + name + '.html')).href;
test('coverage and filtered totals', async ({ page }) => {
  await page.goto(demo('basic'));
  await page.addScriptTag({ path: resolve('examples/charts/volume.js') });
  await page.evaluate(() => {
    const tasks = [[{ total: 8, failed: 2 }], [{ total: 5, failed: 1 }]];
    window.values = (skip) =>
      volume(tasks.slice(skip), Date.UTC(2026, 0, 1, 12), [true, true, false]);
    const node = document.createElement('div');
    node.id = 'probe';
    document.body.append(node);
    window.events = [];
    window.chart = CatCharts.create(node, {
      label: 'UTC',
      stacked: true,
      x: { type: 'time' },
      series: values(0),
    });
    chart.on('select', (p) => events.push(p.y));
  });
  const box = page.locator('#probe .cc-action');
  await page.locator('#probe summary').click();
  const rows = page.locator('#probe tbody tr');
  await expect(rows.first()).toContainText('Unknown');
  await expect(rows.nth(1).locator('td')).toHaveText(['0', '0']);
  for (const [skip, ok, fail] of [
    [0, 10, 3],
    [1, 4, 1],
  ]) {
    await page.evaluate((n) => {
      chart.update({ series: values(n) });
      events.length = 0;
    }, skip);
    await expect(rows.last().locator('td')).toHaveText([String(ok), String(fail)]);
    for (const key of ['Home', 'Enter', 'End', 'Enter', 'ArrowDown', 'Enter', 'ArrowUp'])
      await box.press(key);
    expect(await page.evaluate(() => events)).toEqual([null, ok, fail]);
    expect(await page.locator('#probe svg text').nth(4).textContent()).toBe(String(ok + fail));
  }
});
test('basic table survives without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(demo('basic'));
  await expect(page.locator('tbody td')).toHaveText(['10', '3', '4', '1']);
  await page.close();
});
test('24 hours in both themes at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(demo('index'));
  await page.locator('#bars summary').click();
  await expect(page.locator('#bars tbody tr')).toHaveCount(24);
  for (let i = 0; i < 2; i++) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.locator('#theme').click();
  }
  await page.locator('#include').uncheck();
  await expect(page.locator('#bars tbody tr').last().locator('td')).toHaveText(['4', '1']);
});
test('stable selection, gap, legend, events, invalid inputs and disposal', async ({ page }) => {
  await page.goto(demo('basic'));
  await page.evaluate(() => {
    const host = document.createElement('div');
    document.body.append(host);
    host.id = 'probe';
    const o = {
      type: 'line',
      label: 'ms',
      series: [
        {
          id: 'one',
          label: '<img src=x>',
          points: [
            { x: 'a', y: -1 },
            { x: 'b', y: null },
            { x: 'c', y: 1 },
          ],
        },
        { id: 'two', label: 'Other', points: [{ x: 'a', y: 2 }] },
      ],
    };
    const assert = (x) => {
      if (!x) throw Error('assertion');
    };
    const reject = (f) => {
      try {
        f();
      } catch {
        return;
      }
      throw Error('accepted invalid input');
    };
    reject(() => CatCharts.create('#missing', o));
    const RO = window.ResizeObserver;
    let observers = 0;
    window.ResizeObserver = class extends RO {
      constructor(cb) {
        super(cb);
        observers++;
      }
      disconnect() {
        super.disconnect();
        observers--;
      }
    };
    for (let i = 0; i < 100; i++) {
      const c = CatCharts.create(host, o);
      reject(() => CatCharts.create(host, o));
      let calls = 0;
      const off = c.on('select', () => calls++);
      c.update({ series: o.series });
      const b = host.querySelector('.cc-action');
      b.click();
      assert(calls === 1);
      off();
      b.click();
      assert(calls === 1);
      c.destroy();
      c.destroy();
      assert(host.childNodes.length === 0 && observers === 0);
    }
    window.ResizeObserver = RO;
    const c = CatCharts.create(host, o);
    for (const y of [Infinity, NaN, '2'])
      reject(() => c.update({ series: [{ ...o.series[0], points: [{ x: 'a', y }] }] }));
    reject(() =>
      c.update({
        series: [
          {
            ...o.series[0],
            points: [
              { x: 'a', y: 1 },
              { x: 'a', y: 2 },
            ],
          },
        ],
      }),
    );
    assert(!host.querySelector('img'));
    assert(host.querySelector('path').getAttribute('d').split('M').length === 3);
    host.querySelectorAll('.cc-legend button')[1].click();
    window.change = () => c.update({ series: [...o.series].reverse() });
  });
  const target = page.locator('#probe .cc-action');
  await target.press('End');
  await page.evaluate(() => change());
  await expect(target).toBeFocused();
  await expect(target).toHaveAttribute('aria-label', /c · <img src=x> · 1/);
  await expect(page.locator('#probe .cc-legend button').first()).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await target.press('Escape');
  await expect(page.locator('#probe .cc-tip')).toBeHidden();
});
test('keyboard detail and synthetic range survive update', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(demo('index'));
  const b = page.locator('#bars .cc-action');
  for (const key of ['End', 'ArrowDown', 'Enter']) await b.press(key);
  await expect(page.locator('#result')).toHaveText('3 señales');
  await page.keyboard.press('Escape');
  await expect(b).toBeFocused();
  await page.evaluate(() => document.querySelector('#refresh').click());
  await expect(b).toBeFocused();
  await expect(b).toHaveAttribute('aria-label', /Fallos · 3/);
  for (const n of [12, 36, 24]) {
    await page.locator('.cat-segments button').getByText(String(n), { exact: true }).click();
    await expect(page.locator('#runs tbody tr')).toHaveCount(n);
  }
  await page.locator('#runs .cc-action').press('End');
  await page.locator('#runs .cc-action').press('Enter');
  await expect(page.locator('#selected')).toHaveText('Ejecución 36');
});
test('UTC elapsed time and Madrid DST, zeros and asynchronous series', async ({ page }) => {
  await page.goto(demo('basic'));
  await page.evaluate(() => {
    const h = 3600000,
      base = Date.UTC(2026, 9, 25, 0);
    const node = document.createElement('div');
    node.id = 'dst';
    document.body.append(node);
    const points = Object.freeze([
      { x: base + 2 * h, y: 0 },
      { x: base, y: 0 },
    ]);
    const c = CatCharts.create(node, {
      x: { type: 'time', intervalMs: h },
      locale: 'es',
      timeZone: 'Europe/Madrid',
      type: 'line',
      label: 'Time',
      series: [
        { id: 'x', label: 'a'.repeat(140), points },
        { id: 'b', label: 'b', points: [{ x: base + h, y: -1 }] },
      ],
    });
    window.dst = c;
  });
  const rows = page.locator('#dst tbody tr');
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText('02:00 GMT+2');
  await expect(rows.nth(1)).toContainText('02:00 GMT+1');
  await expect(rows.nth(1).locator('td')).toHaveText(['Sin datos', '-1']);
  await page.evaluate(() => dst.update({ series: [] }));
  await expect(page.locator('#dst p')).toBeVisible();
});
for (const dpr of [1, 2])
  test('round markers ' + dpr, async ({ browser }) => {
    const p = await browser.newPage({
      deviceScaleFactor: dpr,
      viewport: { width: 1440, height: 850 },
    });
    await p.goto(demo('index'));
    for (const w of [320, 390, 810, 1024, 1440]) {
      await p.setViewportSize({ width: w, height: 820 });
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      const errors = await p.locator('#runs circle').evaluateAll((nodes) =>
        nodes.map((el) => {
          const r = el.getBoundingClientRect();
          return Math.abs(r.width - r.height);
        }),
      );
      expect(errors.length).toBeGreaterThan(1);
      expect(Math.max(...errors)).toBeLessThan(0.1);
    }
    const marker = p.locator('#runs circle').nth(3);
    const before = await marker.getAttribute('cx');
    await p.locator('#runs').evaluate((el) => (el.style.width = '310px'));
    await expect(marker).not.toHaveAttribute('cx', before);
    await p.evaluate(() => (document.documentElement.style.zoom = '2'));
    expect(
      await marker.evaluate((el) =>
        Math.abs(el.getBoundingClientRect().width - el.getBoundingClientRect().height),
      ),
    ).toBeLessThan(0.1);
    await p.close();
  });
test('click, keyboard, touch and standalone series agree', async ({ browser }) => {
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 700 } });
  await p.goto(demo('basic'));
  await p.evaluate(() => {
    const el = document.body.appendChild(document.createElement('div'));
    el.id = 'solo';
    window.log = [];
    window.solo = CatCharts.create(el, {
      label: 'Sales',
      series: [{ id: 'one', label: 'Gross', points: [{ x: 'May', y: 7 }] }],
    });
    solo.on('select', (e) => log.push(e));
  });
  const b = p.locator('#solo .cc-action');
  await b.click();
  await b.press('Enter');
  await b.tap();
  expect(await p.evaluate(() => log)).toEqual(
    Array(3).fill({ seriesId: 'one', x: 'May', y: 7, failed: false }),
  );
  await p.evaluate(() => solo.update({ message: 'Loading' }));
  await expect(p.locator('#solo p')).toHaveText('Loading');
  await p.evaluate(() => solo.update({ message: 'Retry' }));
  await expect(p.locator('#solo p')).toHaveText('Retry');
  await p.evaluate(() => solo.update({ message: '' }));
  await expect(b).toBeVisible();
  await p.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await expect(b).toBeVisible();
  await p.close();
});
