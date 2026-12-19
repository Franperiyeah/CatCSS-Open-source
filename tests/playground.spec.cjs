const { test, expect } = require('playwright/test');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const local = (file) => pathToFileURL(resolve(file)).href;
const start = local('examples/playground/index.html');
function contrast([text, background]) {
  function luminance(color) {
    const [r, g, b] = color
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((n) => Number(n) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const a = luminance(text),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
test('Overview card stays readable when switching themes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(start);
  const card = page.locator('[data-page="resumen"] .card');
  for (const [mode, bg] of [
    ['light', 'rgb(248, 249, 250)'],
    ['dark', 'rgb(23, 32, 51)'],
    ['light', 'rgb(248, 249, 250)'],
    ['', 'rgb(23, 32, 51)'],
  ]) {
    await page.selectOption('#theme', mode);
    await expect(card).toHaveCSS('background-color', bg);
    for (const selector of ['.card-header', '.card-body p']) {
      const colors = await card.evaluate(
        (el, s) => [
          getComputedStyle(el.querySelector(s)).color,
          getComputedStyle(el).backgroundColor,
        ],
        selector,
      );
      expect(contrast(colors), mode + ' ' + selector).toBeGreaterThanOrEqual(4.5);
    }
  }
});
for (const [file, lang] of [
  ['index', 'en'],
  ['es', 'es'],
]) {
  test(lang + ' guide and all playground links', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(local('docs/' + file + '.html'));
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('main pre')).toHaveCount(0);
    for (const key of ['choose', 'start', 'brand', 'foundations', 'examples']) {
      const path = key + (lang === 'es' ? '-es' : '') + '.html';
      const toggle = page.locator('.guide-nav button');
      if (await toggle.isVisible()) await toggle.click();
      await page
        .locator('.guide-nav a[href="' + path + '"]')
        .first()
        .click();
      await expect(page.locator('nav [aria-current]')).toHaveAttribute('href', path);
      await expect(page.locator('nav a[lang]')).toHaveAttribute(
        'href',
        key + (lang === 'en' ? '-es' : '') + '.html',
      );
      if (key === 'choose') await expect(page.locator('#why dt')).toHaveCount(3);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        path,
      ).toBe(true);
    }
    const urls = await page
      .locator('#components a')
      .evaluateAll((nodes) => nodes.map((a) => a.href));
    expect(new Set(urls).size).toBe(19);
    for (const url of urls) {
      await page.goto(url);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const lesson = page.locator('.sheet:visible .lesson');
      await expect(lesson.locator('h2').last()).toHaveText(lang === 'es' ? 'Pruébalo' : 'Try it');
      await expect(lesson.locator('p')).toHaveCount(2);
      await expect(page.locator('.sheet:visible')).toHaveAttribute(
        'data-page',
        new URL(url).hash.slice(1),
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        url,
      ).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
test('Language switch keeps the active section', async ({ page }) => {
  await page.goto(start + '#tarjetas');
  await expect(page.locator('#title')).toHaveText('Cards');
  await page.click('#language');
  await expect(page.locator('#title')).toHaveText('Tarjetas');
  await page.click('#language');
  await expect(page.locator('#title')).toHaveText('Cards');
});
test('Keyboard opens the accordion and switches tabs', async ({ page }) => {
  await page.goto(start + '#acordeon');
  const headers = page.locator('.accordion-header');
  await headers.first().press('Enter');
  await expect(page.locator('.accordion-content').first()).toBeVisible();
  await headers.last().press('Space');
  await expect(page.locator('.accordion-content').first()).toBeHidden();
  await expect(page.locator('.accordion-content').last()).toBeVisible();
  await page.goto(start + '#tabs');
  await page.locator('.tab').last().press('Enter');
  await expect(page.locator('.tab-content:visible')).toHaveText('Visual styles');
});
test('Native example dialog closes with Escape', async ({ page }) => {
  await page.goto(start + '#modal');
  const trigger = page.getByRole('button', { name: 'Open dialog' });
  await trigger.click();
  await expect(page.locator('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});
for (const file of ['index', 'es']) {
  test(file + ' palette has 88 readable shades in descending luminance order', async ({ page }) => {
    await page.goto(local('docs/' + file + '.html') + '#palette', { waitUntil: 'commit' });
    await page.waitForURL(/foundations(-es)?\.html#palette$/);
    const rows = page.locator('#scales div');
    await expect(rows).toHaveCount(8);
    const keys = new Set();
    for (const row of await rows.all()) {
      const shades = await row.locator('button').evaluateAll((nodes) =>
        nodes.map((el) => {
          const style = getComputedStyle(el);
          return {
            key: el.title.split(' ')[0],
            color: style.color,
            bg: style.backgroundColor,
            level: el.textContent,
          };
        }),
      );
      expect(shades.map((s) => Number(s.level))).toEqual([
        50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
      ]);
      let previous = Infinity;
      for (const shade of shades) {
        keys.add(shade.key);
        expect(contrast([shade.color, shade.bg]), shade.key).toBeGreaterThanOrEqual(4.5);
        const ratio = contrast(['rgb(0, 0, 0)', shade.bg]);
        expect(ratio, shade.key).toBeLessThan(previous);
        previous = ratio;
      }
    }
    expect(keys.size).toBe(88);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}

for (const theme of ['light', 'dark']) {
  test(theme + ' semantic pairs and button hover contrast', async ({ page }) => {
    await page.goto(start + '#colores');
    await page.selectOption('#theme', theme);
    const pairs = await page.locator('.swatches i').evaluateAll((nodes) =>
      nodes.map((el) => {
        const style = getComputedStyle(el);
        return [style.color, style.backgroundColor];
      }),
    );
    expect(pairs).toHaveLength(12);
    for (const pair of pairs) expect(contrast(pair), pair.join(' / ')).toBeGreaterThanOrEqual(4.5);
    await page.goto(start + '#botones');
    for (const role of ['primary', 'secondary']) {
      const button = page.locator('[data-page="botones"] .btn-' + role);
      for (const hover of [false, true]) {
        if (hover) await button.hover();
        const pair = await button.evaluate((el) => [
          getComputedStyle(el).color,
          getComputedStyle(el).backgroundColor,
        ]);
        expect(contrast(pair), role + ' hover=' + hover).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

for (const bundle of ['catcss', 'catcss-utilities']) {
  test(bundle + ' type scale follows root size and viewport', async ({ page }) => {
    const sizes = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl'];
    await page.setContent(
      '<main>' +
        sizes.map((s) => '<div class="cat-text-' + s + '">CatCSS</div>').join('') +
        '</main>',
    );
    await page.addStyleTag({ path: resolve('dist/' + bundle + '.css') });
    const read = () =>
      page
        .locator('main div')
        .evaluateAll((nodes) => nodes.map((el) => parseFloat(getComputedStyle(el).fontSize)));
    const normal = await read();
    expect(normal.slice(0, 5)).toEqual([13, 14, 16, 18, 20]);
    expect(normal.every((n, i) => i === 0 || n > normal[i - 1])).toBe(true);
    const wide = page.viewportSize().width > 800;
    await page.setViewportSize({ width: wide ? 375 : 1280, height: 800 });
    const resized = await read();
    for (const i of [5, 6, 7])
      expect(wide ? normal[i] : resized[i]).toBeGreaterThan(wide ? resized[i] : normal[i]);
    await page.addStyleTag({ content: 'html {font-size: 200%}' });
    const large = await read();
    expect(large[2]).toBe(32);
    expect(large.every((n, i) => n > resized[i])).toBe(true);
  });
}
test('Both guides show live typography and semantic colors', async ({ page }) => {
  for (const file of ['index', 'es']) {
    await page.goto(local('docs/foundations' + (file === 'es' ? '-es' : '') + '.html'));
    await expect(page.locator('.type-scale span')).toHaveCount(8);
    await expect(page.locator('.role-grid div')).toHaveCount(6);
    await expect(page.locator('.type-scale .cat-text-lg')).toHaveCSS('font-size', '18px');
    await page.addStyleTag({ content: 'html{font-size:200%}' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('Spacing tokens resize controls and preserve grid and card rows', async ({ page }) => {
  await page.setContent(
    '<button class="btn">Demo</button><div class="grid"><div class="grid-col-4">4</div><div class="grid-col-8">8</div></div><div class="card-row"><div class="card">A</div><div class="card">B</div><div class="card">C</div></div><div class="spinner"></div>',
  );
  await page.addStyleTag({ path: resolve('dist/catcss.css') });
  await page.addStyleTag({ content: 'body{--cat-spacing-md:12px;--cat-spinner-size:32px}' });
  await expect(page.locator('.btn')).toHaveCSS('padding-left', '12px');
  await expect(page.locator('.spinner')).toHaveCSS('width', '32px');
  for (const [size, gap] of [
    ['', 12],
    ['0', 0],
    ['sm', 8],
    ['lg', 24],
    ['xl', 32],
  ]) {
    for (const name of ['grid', 'card-row']) {
      const box = page.locator('.' + name);
      const stats = await box.evaluate(
        (el, { name, size }) => {
          el.className = name + (size ? ' cat-gap-' + size : '');
          const [a, b] = Array.from(el.children, (c) => c.getBoundingClientRect());
          return [
            Math.abs(a.top - b.top),
            b.left - a.right,
            Math.abs(
              el.lastElementChild.getBoundingClientRect().right - el.getBoundingClientRect().right,
            ),
          ];
        },
        { name, size },
      );
      expect(stats[0]).toBe(0);
      expect(stats[1]).toBeCloseTo(gap, 0);
      expect(stats[2]).toBeLessThan(1);
    }
  }
});

test('Border tokens respect local overrides and standalone utilities', async ({ page }) => {
  await page.setContent(
    '<button class="btn">A</button><div style="--cat-border-radius-sm:0;--cat-border-width:3px"><button class="btn">B</button><div class="card">C</div><div class="card cat-border-0 cat-rounded-lg">D</div></div>',
  );
  await page.addStyleTag({ path: resolve('dist/catcss.css') });
  await expect(page.locator('.btn').first()).toHaveCSS('border-radius', '4px');
  await expect(page.locator('.btn').last()).toHaveCSS('border-radius', '0px');
  await expect(page.locator('.card').first()).toHaveCSS('border-top-width', '3px');
  await expect(page.locator('.card').last()).toHaveCSS('border-top-width', '0px');
  await expect(page.locator('.card').last()).toHaveCSS('border-radius', '12px');
  await page.setContent('<span class="cat-border cat-rounded-md">E</span>');
  await page.addStyleTag({ path: resolve('dist/catcss-utilities.css') });
  await expect(page.locator('span')).toHaveCSS('border-radius', '8px');
  await expect(page.locator('span')).toHaveCSS('border-top-width', '1px');
});

test('Guide navigation supports keyboard and keeps the translated section', async ({ page }) => {
  await page.goto(local('docs/foundations-es.html'));
  const button = page.locator('.guide-nav button');
  const mobile = page.viewportSize().width < 960;
  if (mobile) {
    await button.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.press('Space');
  }
  await page.locator('#guide-links a[href="#spacing"]').click();
  await expect(page.locator('#spacing h2')).toBeInViewport();
  if (mobile) await expect(page.locator('#guide-links')).toBeHidden();
  else await expect(page.locator('.guide-nav')).toBeInViewport();
  await page.locator('header a[lang]').click();
  await expect(page).toHaveURL(/foundations[.]html#spacing$/);
  await expect(page.locator('#spacing h2')).toBeInViewport();
});

test('The button editor keeps the example and HTML in sync', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/examples' + suffix + '.html'));
    await page.locator('main a[href="buttons' + suffix + '.html"]').click();
    const button = page.locator('.button-preview button');
    await page.selectOption('#variant', 'btn-secondary');
    await page.check('#round');
    await expect(button).toHaveClass('btn btn-secondary cat-rounded-full');
    await button.press('Enter');
    await button.press('Space');
    await expect(page.locator('#presses')).toContainText('2');
    await page.check('#disable');
    await expect(button).toBeDisabled();
    await expect(page.locator('#snippet')).toHaveText(await button.evaluate((el) => el.outerHTML));
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copied = text;
          },
        },
      }),
    );
    await page.click('#copy');
    expect(await page.evaluate(() => window.copied)).toBe(
      await button.evaluate((el) => el.outerHTML),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('Card editor and copied markup match in both languages and themes', async ({ page }) => {
  for (const lang of ['en', 'es']) {
    await page.goto(local('docs/cards' + (lang === 'es' ? '-es' : '') + '.html'));
    await page.check('#compact');
    await page.check('#centered');
    const card = page.locator('.card-preview article');
    for (const colorScheme of ['dark', 'light']) {
      await page.emulateMedia({ colorScheme });
      for (const variant of ['primary', 'secondary', 'success', 'danger', 'warning', 'info', '']) {
        await page.selectOption('#variant', variant);
        await expect(card).toHaveClass(
          'card' + (variant ? ' card-' + variant : '') + ' card-compact card-centered',
        );
        await expect(page.locator('#snippet')).toHaveText(
          await card.evaluate((el) => el.outerHTML),
        );
        await expect(card.locator('footer')).toHaveCSS('text-align', 'right');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
      }
    }
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copied = text;
          },
        },
      }),
    );
    await page.click('#copy');
    expect(await page.evaluate(() => window.copied)).toBe(
      await page.locator('#snippet').textContent(),
    );
  }
});

test('Form validation, recovery and reset work in both languages', async ({ page }) => {
  for (const suffix of ['', '-es']) {
    await page.goto(local('docs/brand' + suffix + '.html'));
    await expect(page.locator('header nav a')).toHaveCount(1);
    await expect(page.locator('#guide-links a[href="forms' + suffix + '.html"]')).toHaveCount(1);
    await page.goto(local('docs/forms' + suffix + '.html'));
    const field = page.locator('#demo-email'),
      error = page.locator('#demo-error');
    await expect(error).toBeHidden();
    await page.locator('#email-demo button[type=submit]').click();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAttribute('aria-describedby', 'demo-help demo-error');
    await expect(error).toBeVisible();
    await field.fill('ana');
    await field.press('Enter');
    await expect(error).toContainText('ana@example.com');
    await field.fill('ana@example.com');
    await expect(error).toBeHidden();
    await expect(field).toHaveAttribute('aria-describedby', 'demo-help');
    await field.press('Enter');
    await expect(page.locator('#result')).toContainText(suffix ? 'Formato válido' : 'Valid format');
    await page.locator('#email-demo button[type=reset]').click();
    await expect(field).toHaveValue('');
    await expect(page.locator('#result')).toBeEmpty();
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
test('Additional native field types use the form width', async ({ page }) => {
  await page.setContent(
    '<form>' +
      ['email', 'tel', 'url', 'search', 'number']
        .map((type) => '<input type="' + type + '">')
        .join('') +
      '</form>',
  );
  await page.addStyleTag({ path: resolve('dist/catcss.min.css') });
  const widths = await page
    .locator('input')
    .evaluateAll((fields) => fields.map((el) => el.offsetWidth));
  expect(new Set(widths).size).toBe(1);
  expect(widths[0]).toBeGreaterThan(250);
});
