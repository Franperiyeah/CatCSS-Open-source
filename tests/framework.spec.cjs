const { test, expect } = require('playwright/test');
const { resolve } = require('node:path');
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

test('Minified bundle dismisses only the closest opted-in alert', async ({ page }) => {
  await page.setContent(
    '<div class="alert" id="outer"><button class="alert-close">Keep</button></div>',
  );
  await page.addScriptTag({ path: resolve('dist/catcss.min.js') });
  await page.addStyleTag({ path: resolve('dist/catcss.min.css') });
  await page.locator('.alert-close').click();
  await page
    .locator('#outer')
    .evaluate((el) =>
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="alert" id="inner"><button data-cat-dismiss="alert"><span>Close</span></button></div>',
      ),
    );
  await page.locator('#inner span').click();
  await expect(page.locator('#inner')).toBeHidden();
  await expect(page.locator('#outer')).toBeVisible();
});

test('Independent accordions and tabs in minified bundle', async ({ page }) => {
  await page.route('https://catcss.test/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body:
        '<script defer src="https://bundle.test/app.js"></script>' +
        '<div class="accordion"><button class="accordion-header">Open</button><div class="accordion-content">Text</div></div><div class="tabs"><button class="tab">A</button><button class="tab">B</button></div><div class="tab-content">A</div><div class="tab-content">B</div>'.repeat(
          2,
        ),
    }),
  );
  await page.route('https://bundle.test/app.js', (route) =>
    route.fulfill({ path: resolve('dist/catcss.min.js'), contentType: 'application/javascript' }),
  );
  await page.goto('https://catcss.test/');
  await page.locator('.accordion-header').first().click();
  await page.locator('.accordion-header').last().click();
  await expect(page.locator('.accordion-header[aria-expanded=true]')).toHaveCount(2);
  await page.locator('.tab').last().click();
  await expect(page.locator('.tab.active')).toHaveText(['A', 'B']);
  await expect(page.locator('.tab-content.active')).toHaveText(['A', 'B']);
});

for (const bundle of ['catcss', 'catcss-utilities']) {
  test(bundle + ' effects, layout and reduced motion', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
    await page.setContent(
      '<div id="box" class="cat-relative cat-shadow-md cat-overflow-x-auto cat-scroll-smooth cat-cursor-grab cat-select-all"><span class="cat-absolute cat-inset-inline-end-0 cat-opacity-25 cat-pointer-events-none">x</span></div><div id="move" class="cat-transition cat-transition-fast cat-animate-rise"></div><article class="card">A</article>',
    );
    await page.addStyleTag({ path: resolve('dist/' + bundle + '.min.css') });
    const box = page.locator('#box'),
      tag = box.locator('span'),
      move = page.locator('#move');
    await expect(box).toHaveCSS('position', 'relative');
    await expect(box).toHaveCSS('overflow-x', 'auto');
    await expect(box).toHaveCSS('scroll-behavior', 'smooth');
    await expect(box).toHaveCSS('cursor', 'grab');
    await expect(box).toHaveCSS('user-select', 'all');
    await expect(tag).toHaveCSS('opacity', '0.25');
    await expect(tag).toHaveCSS('pointer-events', 'none');
    await expect(tag).toHaveCSS('right', '0px');
    await box.evaluate((el) => (el.dir = 'rtl'));
    await expect(tag).toHaveCSS('left', '0px');
    const shadow = () => box.evaluate((el) => getComputedStyle(el).boxShadow);
    const light = await shadow();
    expect(light).not.toBe('none');
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await shadow()).not.toBe(light);
    await page.evaluate(() => (document.documentElement.dataset.catTheme = 'light'));
    expect(await shadow()).toBe(light);
    await box.evaluate((el) => el.style.setProperty('--cat-box-shadow-md', 'none'));
    await expect(box).toHaveCSS('box-shadow', 'none');
    await expect(move).toHaveCSS('animation-name', 'cat-rise-in');
    await expect(move).toHaveCSS('transition-duration', '0.2s');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(move).toHaveCSS('animation-name', 'none');
    await expect(move).toHaveCSS('transition-duration', '0s');
    await expect(box).toHaveCSS('scroll-behavior', 'auto');
    if (bundle === 'catcss') {
      await page.locator('.card').hover();
      await expect(page.locator('.card')).toHaveCSS('transform', 'none');
    }
  });
}
test('Responsive boundaries in both distributions', async ({ page }) => {
  for (const file of ['catcss', 'catcss-utilities', 'catcss.min', 'catcss-utilities.min']) {
    await page.goto('about:blank');
    await page.setContent(
      '<div id="probe"></div><div class="grid cat-gap-sm md:cat-gap-lg"></div>',
    );
    await page.addStyleTag({ path: resolve('dist/' + file + '.css') });
    for (const [prefix, width] of Object.entries({ sm: 576, md: 768, lg: 992, xl: 1200 })) {
      await page
        .locator('#probe')
        .evaluate(
          (el, p) =>
            (el.className =
              'cat-hidden cat-flex-column cat-p-0 cat-w-full ' +
              ['cat-flex', 'cat-flex-row', 'cat-p-md', 'cat-w-fit']
                .map((c) => p + ':' + c)
                .join(' ')),
          prefix,
        );
      for (const w of [width - 1, width]) {
        await page.setViewportSize({ width: w, height: 700 });
        const result = await page.locator('#probe').evaluate((el) => {
          const s = getComputedStyle(el);
          return [
            s.display,
            s.flexDirection,
            s.paddingTop !== '0px',
            s.width === 'fit-content' || el.offsetWidth === 2 * parseFloat(s.paddingTop),
          ];
        });
        expect(result.slice(0, 3)).toEqual(
          w === width ? ['flex', 'row', true] : ['none', 'column', false],
        );
        if (w === width) expect(result[3]).toBeTruthy();
      }
    }
    await page.setViewportSize({ width: 1200, height: 700 });
    await page
      .locator('#probe')
      .evaluate((el) => (el.className = 'xl:cat-block lg:cat-hidden md:cat-flex cat-hidden'));
    await expect(page.locator('#probe')).toHaveCSS('display', 'block');
    expect(
      await page.locator('.grid').evaluate((el) => {
        const s = getComputedStyle(el);
        return (
          s.getPropertyValue('--cat-grid-gap').trim() ===
          s.getPropertyValue('--cat-spacing-lg').trim()
        );
      }),
    ).toBe(true);
  }
});
test('Interactive states work across compiled stylesheets', async ({ page }) => {
  for (const file of ['catcss', 'catcss.min', 'catcss-utilities', 'catcss-utilities.min']) {
    await page.goto('about:blank');
    await page.setContent(
      '<button class="cat-opacity-100 hover:cat-opacity-75 focus:cat-cursor-help focus-visible:cat-rounded-full active:cat-opacity-50 disabled:cat-cursor-not-allowed">Test</button>',
    );
    await page.addStyleTag({ path: resolve('dist/' + file + '.css') });
    const b = page.locator('button');
    await page.mouse.move(300, 300);
    await page.keyboard.press('Tab');
    await expect(b).toBeFocused();
    await expect(b).toHaveCSS('cursor', 'help');
    await expect(b).toHaveCSS('border-radius', '9999px');
    await expect(b).not.toHaveCSS('outline-style', 'none');
    await b.hover();
    await expect(b).toHaveCSS('opacity', '0.75');
    await page.mouse.down();
    await expect(b).toHaveCSS('opacity', '0.5');
    await page.mouse.up();
    await expect(b).toHaveCSS('opacity', '0.75');
    await b.evaluate((el) => (el.disabled = true));
    await expect(b).toHaveCSS('cursor', 'not-allowed');
    await expect(b).toHaveCSS('opacity', '1');
    await b.evaluate((el) => {
      el.disabled = false;
      el.setAttribute('aria-disabled', 'true');
    });
    await expect(b).toHaveCSS('opacity', '1');
  }
});
test('Touch does not retain hover styles', async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 375, height: 720 },
  });
  try {
    await page.setContent('<button class="cat-opacity-100 hover:cat-opacity-50">Tap</button>');
    await page.addStyleTag({ path: resolve('dist/catcss.min.css') });
    await page.tap('button');
    await expect(page.locator('button')).toHaveCSS('opacity', '1');
  } finally {
    await page.close();
  }
});
test('Color pairs follow both themes in the full and standalone bundles', async ({ page }) => {
  const pairs = [
    'primary',
    'secondary',
    'success',
    'danger',
    'warning',
    'info',
    'primary-hover',
    'secondary-hover',
    'surface',
    'surface-hover',
    'background',
  ];
  for (const file of ['catcss', 'catcss.min', 'catcss-utilities', 'catcss-utilities.min']) {
    await page.goto('about:blank');
    await page.setContent(
      pairs
        .map(
          (r) =>
            '<div class="cat-bg-' +
            r +
            ' cat-text-' +
            (/surface|background/.test(r) ? 'default' : 'on-' + r.replace('-hover', '')) +
            '">Test</div>',
        )
        .join('') +
        '<button class="cat-border cat-border-danger cat-bg-primary cat-text-on-primary hover:cat-bg-primary-hover">OK</button>',
    );
    await page.addStyleTag({ path: resolve('dist/' + file + '.css') });
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme === 'light' ? 'dark' : 'light' });
      await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
      const colors = await page.locator('div').evaluateAll((nodes) =>
        nodes.map((el) => {
          const s = getComputedStyle(el);
          return [s.color, s.backgroundColor];
        }),
      );
      for (const [i, pair] of colors.entries()) {
        expect(pair[1]).not.toBe('rgba(0, 0, 0, 0)');
        expect(contrast(pair), file + theme + pairs[i]).toBeGreaterThanOrEqual(4.5);
      }
      expect(colors[0][1]).toBe(theme === 'light' ? 'rgb(0, 99, 84)' : 'rgb(56, 217, 188)');
      const b = page.locator('button');
      await b.hover();
      await expect(b).toHaveCSS('background-color', colors[6][1]);
      await expect(b).toHaveCSS('border-top-color', colors[3][0]);
      await page.evaluate(() => delete document.documentElement.dataset.catTheme);
      await expect(page.locator('div').first()).not.toHaveCSS('background-color', colors[0][1]);
    }
  }
});
test('Optimized CSS retains state, responsive, dynamic and component styles', async ({
  page,
}, testInfo) => {
  const { execFileSync } = require('node:child_process');
  const { writeFileSync, readFileSync } = require('node:fs');
  const out = testInfo.outputPath('site.min.css');
  const input = testInfo.outputPath('demo.html');
  const markup =
    '<button class="btn cat-flex cat-flex-column md:cat-flex-row hover:cat-opacity-75">Save</button>';
  writeFileSync(input, markup);
  const run = (keep) =>
    execFileSync(process.execPath, ['scripts/optimize.mjs', input, '--out', out, '--keep', keep], {
      stdio: 'pipe',
    });
  run('cat-bg-danger');
  const css = readFileSync(out, 'utf8');
  expect(css).not.toContain('cat-shadow-xl');
  expect(css).toContain('.cat-bg-danger');
  expect(css).not.toContain('xl\\\\:cat-flex-row');
  run('cat-bg-danger');
  expect(readFileSync(out, 'utf8')).toBe(css);
  expect(() => run('cat-typo')).toThrow();
  await page.setContent(markup);
  await page.addStyleTag({ path: out });
  const button = page.locator('button');
  await page.setViewportSize({ width: 767, height: 640 });
  await expect(button).toHaveCSS('flex-direction', 'column');
  await page.setViewportSize({ width: 768, height: 640 });
  await expect(button).toHaveCSS('flex-direction', 'row');
  await expect(button).toHaveCSS('cursor', 'pointer');
  await button.hover();
  await expect(button).toHaveCSS('opacity', '0.75');
  writeFileSync(out, '/* user stylesheet */');
  expect(() => run('cat-bg-danger')).toThrow();
  expect(readFileSync(out, 'utf8')).toBe('/* user stylesheet */');
});

for (const file of ['catcss.css', 'catcss.min.css']) {
  for (const theme of ['light', 'dark']) {
    test(file + ' ' + theme + ' keyboard focus and unavailable actions', async ({ page }) => {
      await page.setContent(
        '<html data-cat-theme="' +
          theme +
          '"><body>' +
          ['primary', 'secondary']
            .map(
              (variant) =>
                '<button class="btn btn-' +
                variant +
                '">Save</button><button disabled class="btn btn-' +
                variant +
                '">Disabled</button><button aria-disabled="true" class="btn btn-' +
                variant +
                '">Unavailable</button>',
            )
            .join('') +
          '</body></html>',
      );
      await page.addStyleTag({ path: resolve('dist', file) });
      const buttons = page.locator('button');
      for (const i of [0, 2, 3, 5]) {
        await page.keyboard.press('Tab');
        const button = buttons.nth(i);
        await expect(button).toBeFocused();
        const colors = await button.evaluate((el) => [
          getComputedStyle(el).outlineColor,
          getComputedStyle(document.body).backgroundColor,
        ]);
        expect(contrast(colors)).toBeGreaterThanOrEqual(3);
        await expect(button).toHaveCSS('outline-style', 'solid');
      }
      for (const i of [1, 2, 4, 5]) {
        const button = buttons.nth(i);
        const read = () => button.evaluate((el) => getComputedStyle(el).backgroundColor);
        const bg = await read();
        await button.hover();
        expect(await read()).toBe(bg);
        await expect(button).toHaveCSS('cursor', 'not-allowed');
      }
      const first = buttons.first();
      const bg = await first.evaluate((el) => getComputedStyle(el).backgroundColor);
      await first.hover();
      await expect(first).not.toHaveCSS('background-color', bg);
      await page.emulateMedia({ forcedColors: 'active' });
      await first.focus();
      await expect(first).not.toHaveCSS('outline-style', 'none');
    });
  }
}

for (const file of ['catcss.css', 'catcss.min.css'])
  for (const theme of ['light', 'dark']) {
    test('Project controls ' + file + ' ' + theme, async ({ page }) => {
      await page.goto(require('node:url').pathToFileURL(resolve('tests/components.html')).href);
      await page.evaluate((t) => {
        document.documentElement.setAttribute('data-cat-theme', t);
        document.querySelectorAll('link[rel=stylesheet]').forEach((x) => x.remove());
      }, theme);
      await page.addStyleTag({ path: resolve('dist', file) });
      const group = page.locator('#project-settings');
      await expect(group.locator('.cat-field').first()).toHaveCSS('display', 'grid');
      const toggle = group.getByRole('switch');
      await toggle.focus();
      await page.keyboard.press('Space');
      await expect(toggle).not.toBeChecked();
      await expect(toggle).toHaveCSS('outline-style', 'solid');
      await group.getByLabel('Public').check();
      await group.getByLabel('Launch date').fill('2027-01-01');
      await group.getByRole('button', { name: 'Reset settings' }).click();
      await expect(toggle).toBeChecked();
      await expect(group.getByLabel('Team only')).toBeChecked();
      await expect(group.getByLabel('Launch date')).toHaveValue('');
      await expect(group.evaluate((el) => el.scrollWidth <= el.clientWidth)).resolves.toBeTruthy();
      await page.emulateMedia({ forcedColors: 'active' });
      await expect(toggle).toHaveCSS('appearance', 'auto');
    });
  }

for (const theme of ['light', 'dark'])
  test('Responsive team table ' + theme, async ({ page }) => {
    await page.goto(require('node:url').pathToFileURL(resolve('tests/components.html')).href);
    await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
    const region = page.getByRole('region', { name: 'Nido · Team activity' });
    await expect(region.getByRole('columnheader')).toHaveCount(4);
    await expect(region.getByText('103')).toHaveCSS('text-align', 'end');
    await region.evaluate((el) => (el.style.width = '245px'));
    await region.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const cell = region.getByText('103');
    const before = await cell.evaluate((el) => el.clientHeight);
    await region.locator('table').evaluate((el) => el.classList.add('cat-table-compact'));
    await expect.poll(() => cell.evaluate((el) => el.clientHeight)).toBeLessThan(before);
  });

for (const file of ['catcss.js', 'catcss.min.js']) {
  test('Dropdown keyboard and nested navbar ' + file, async ({ page }) => {
    const js = require('node:fs').readFileSync(resolve('dist', file), 'utf8');
    await page.setContent(
      '<nav class="navbar"><button type="button" class="navbar-toggle" data-cat-menu aria-controls="links">Menu</button><div class="navbar-menu" id="links"><details class="cat-dropdown"><summary>Account</summary><div class="cat-dropdown-panel"><a href="#a">Profile</a><button type="button" disabled>Blocked</button><button type="button">Invite</button></div></details></div></nav><button style="margin-top:400px">Outside</button><script>' +
        js +
        '</script>',
    );
    await page.addStyleTag({ path: resolve('dist/catcss.min.css') });
    const mobile = page.viewportSize().width <= 768;
    const menu = page.getByText('Menu');
    if (mobile) await menu.click();
    const trigger = page.locator('summary');
    const profile = page.getByText('Profile'),
      invite = page.getByText('Invite');
    await trigger.press('ArrowDown');
    await expect(profile).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(invite).toBeFocused();
    await page.keyboard.press('Home');
    await expect(profile).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(invite).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(profile).toBeHidden();
    await trigger.press('Enter');
    await expect(profile).toBeVisible();
    await page.getByText('Outside').click();
    await expect(profile).toBeHidden();
    await trigger.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(trigger).toBeFocused();
    await expect(invite).toBeHidden();
    if (mobile) {
      await trigger.press('Escape');
      await expect(menu).toBeFocused();
      await expect(trigger).toBeHidden();
    }
  });
}
test('Native dropdown without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(require('node:url').pathToFileURL(resolve('tests/components.html')).href);
  await page.locator('.cat-dropdown summary').click();
  await expect(page.locator('.cat-dropdown-panel a').first()).toBeVisible();
  await page.close();
});

test('Dropdown fits the lower right viewport corner', async ({ page }) => {
  await page.goto(require('node:url').pathToFileURL(resolve('tests/components.html')).href);
  const root = page.locator('.cat-dropdown');
  await root.evaluate((el) => (el.style.cssText = 'position:fixed;bottom:8px;right:8px'));
  await root.locator('summary').click();
  await expect(root).toHaveAttribute('data-cat-flip', '');
  await expect(root.locator('.cat-dropdown-panel')).toBeInViewport({ ratio: 1 });
});

for (const theme of ['light', 'dark'])
  test('Feedback controls ' + theme, async ({ page }) => {
    await page.goto(require('node:url').pathToFileURL(resolve('tests/components.html')).href);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
    const empty = page.locator('.cat-empty');
    await empty.evaluate((el) => (el.hidden = true));
    await expect(empty).toBeHidden();
    await empty.evaluate((el) => (el.hidden = false));
    const trigger = page.locator('[data-cat-toast]');
    await trigger.press('Enter');
    await expect(trigger).toBeFocused();
    await trigger.evaluate((el) => (el.dataset.catToast = '<b>Done</b>'));
    await trigger.press('Enter');
    const stack = page.locator('.cat-toasts');
    await expect(stack.locator('.cat-toast')).toHaveCount(2);
    await expect(stack.locator('b')).toHaveCount(0);
    await expect(stack).toContainText('<b>Done</b>');
    await stack.locator('button').first().press('Enter');
    await expect(stack.locator('button')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(trigger).toBeFocused();
    await expect(stack).toBeEmpty();
    await expect(page.locator('.cat-skeleton').first()).toHaveCSS('animation-name', 'none');
    const busy = page.locator('button[aria-busy=true]');
    await expect(busy).toBeDisabled();
    expect(await busy.evaluate((el) => getComputedStyle(el, '::before').animationName)).toBe(
      'none',
    );
    await expect(page.locator('#report-progress')).toHaveCSS('height', '14px');
  });

for (const theme of ['light', 'dark'])
  test('Dashboard layout ' + theme, async ({ page }) => {
    await page.goto(require('node:url').pathToFileURL(resolve('tests/components.html')).href);
    await page.evaluate((t) => (document.documentElement.dataset.catTheme = t), theme);
    const root = page.locator('#team-dashboard');
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(root.locator('.cat-sidebar')).toHaveCSS(
        'flex-direction',
        width >= 960 ? 'column' : 'row',
      );
      expect(await root.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    for (const label of await root
      .locator('.cat-status,.cat-trend,.cat-sidebar [aria-current]')
      .all()) {
      expect(
        contrast(
          await label.evaluate((el) => [
            getComputedStyle(el).color,
            getComputedStyle(el).backgroundColor,
          ]),
        ),
      ).toBeGreaterThanOrEqual(4.5);
    }
    await root.locator('.cat-sidebar a').first().focus();
    await page.keyboard.press('Tab');
    await expect(root.locator('.cat-sidebar a').last()).toBeFocused();
  });

for (const theme of ['light', 'dark'])
  test('Enabling form actions preserves contrast ' + theme, async ({ page }) => {
    await page.setContent(
      '<html data-cat-theme="' +
        theme +
        '"><body><form><button class="btn btn-primary" disabled>Save</button><button class="btn btn-secondary" disabled>Reset</button></form></body></html>',
    );
    await page.addStyleTag({ path: resolve('dist/catcss.min.css') });
    for (const button of await page.locator('button').all()) {
      const colors = await button.evaluate((el) => {
        const read = () => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor];
        const old = read();
        el.disabled = false;
        return [old, read()];
      });
      for (const pair of colors) expect(contrast(pair)).toBeGreaterThanOrEqual(4.5);
      await button.hover();
      expect(
        contrast(
          await button.evaluate((el) => [
            getComputedStyle(el).color,
            getComputedStyle(el).backgroundColor,
          ]),
        ),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

test('Localized notification and alert controls', async ({ page }) => {
  await page.setContent(
    '<html lang="es-MX"><body><div class="cat-toasts" role="status"></div><button data-cat-toast="Listo">Avisar</button><div class="alert">Mensaje<button class="alert-close" aria-label="Cerrar alerta"><span aria-hidden="true">×</span></button></div></body></html>',
  );
  await page.addStyleTag({ path: resolve('dist/catcss.min.css') });
  await page.addScriptTag({ path: resolve('dist/catcss.min.js') });
  await page.getByText('Avisar').click();
  for (const name of ['Cerrar aviso', 'Cerrar alerta']) {
    const button = page.getByRole('button', { name });
    await expect(button.locator('[aria-hidden=true]')).toHaveText('×');
    const box = await button.boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
});
