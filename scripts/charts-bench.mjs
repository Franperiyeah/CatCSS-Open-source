import { chromium } from 'playwright';
import { cpus, totalmem, platform, arch } from 'node:os';
import { resolve } from 'node:path';
const browser = await chromium.launch();
try {
  console.log(
    platform(),
    arch(),
    cpus()[0].model,
    Math.round(totalmem() / 2 ** 30),
    'GiB',
    browser.version(),
  );
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.setContent('<main></main>');
  await page.addStyleTag({ path: resolve('dist/catcharts.css') });
  await page.addScriptTag({ path: resolve('dist/catcharts.js') });
  const client = await page.context().newCDPSession(page);
  const heap = async () => {
    await client.send('HeapProfiler.collectGarbage');
    return (await client.send('Runtime.getHeapUsage')).usedSize;
  };
  for (const count of [36, 1000, 10000]) {
    const before = await heap();
    const result = await page.evaluate(async (n) => {
      const data = (d) => [
        {
          id: 'test',
          label: 'Duration',
          points: Array.from({ length: n }, (_, i) => ({
            x: String(i),
            y: Math.sin(i / 15) + 2 + d,
            failed: i % 113 === 0,
          })),
        },
      ];
      const paint = () =>
        new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      const initial = data(0);
      const now = performance.now();
      window.plot = window.CatCharts.create('main', {
        series: initial,
        type: 'line',
        label: 'Test',
      });
      await paint();
      const first = performance.now() - now;
      const updates = [];
      for (let i = 0; i < 5; i++) {
        const series = data(i + 1);
        const start = performance.now();
        window.plot.update({ series });
        await paint();
        updates.push(performance.now() - start);
      }
      return {
        first: first.toFixed(1),
        update: updates.sort((a, b) => a - b)[2].toFixed(1),
        nodes: document.querySelectorAll('main *').length,
      };
    }, count);
    console.log(count, result, 'heap KiB', Math.round(((await heap()) - before) / 1024));
    await page.evaluate(() => {
      window.plot.destroy();
      delete window.plot;
    });
  }
} finally {
  await browser.close();
}
