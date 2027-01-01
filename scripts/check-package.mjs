import { catalog } from './catalog.mjs';
import { pathToFileURL } from 'node:url';
import { checkWatch } from './check-watch.mjs';
import { utilityIndex } from './index-utilities.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

assert.equal(
  readFileSync('scripts/utility-index.json', 'utf8'),
  utilityIndex(),
  'Run npm run build to refresh the utility index',
);
assert.ok(
  readFileSync('dist/catalog.json', 'utf8').trim() === catalog().trim(),
  'Run npm run build to refresh dist/catalog.json',
);
const root = process.cwd();
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
assert.equal(pkg.name, 'catcss');
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
assert.equal(lock.version, pkg.version);
assert.equal(lock.packages[''].version, pkg.version);
const changes = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/);
assert.equal(
  changes.filter((line) => line === '### ' + pkg.version).length,
  2,
  'Check both changelog sections',
);
for (const name of ['README.md', 'README.es.md']) {
  const doc = readFileSync(name, 'utf8');
  assert.ok(
    doc.includes('npm install --save-exact catcss@' + pkg.version),
    name + ' install version mismatch',
  );
  for (const match of doc.matchAll(
    /from ['"]catcss\/([^'"]+)['"]|import ['"]catcss\/([^'"]+)['"]/g,
  )) {
    assert.ok(readFileSync(resolve(match[1] || match[2])).length);
  }
}
assert.equal(pkg.publishConfig?.tag, pkg.version.includes('-') ? 'beta' : 'latest');
const npm = process.env.npm_execpath;
assert(npm, 'Run with npm run pack:check');
const temp = mkdtempSync(join(tmpdir(), 'catcss-package-'));
const run = (cwd, ...args) =>
  execFileSync(
    process.execPath,
    [npm, '--ignore-scripts', '--offline', '--no-audit', '--no-fund', ...args],
    { cwd, encoding: 'utf8', stdio: 'pipe' },
  );
try {
  const [pack] = JSON.parse(run(root, 'pack', '--json', '--pack-destination', temp));
  assert.equal(pack.version, pkg.version);
  const expected = [
    'dist/catalog.json',
    'scripts/catcss.mjs',
    'scripts/optimize.mjs',
    'scripts/utility-index.json',
    'LICENSE',
    'README.md',
    'README.es.md',
    'CHANGELOG.md',
    'package.json',
  ];
  for (const name of ['catcss', 'catcss-core', 'catcss-utilities'])
    for (const ext of ['css', 'min.css']) expected.push('dist/' + name + '.' + ext);
  expected.push(
    'dist/catcharts-data.css',
    'dist/catcharts-data.js',
    'dist/catcharts-data.mjs',
    'dist/catcharts.css',
    'dist/catcharts.mjs',
    'dist/catcharts.js',
    'dist/catcss.js',
    'dist/catcss.min.js',
  );
  for (const entry of readdirSync('src', { recursive: true }))
    if (/\.(css|js)$/.test(entry)) expected.push('src/' + entry.replaceAll('\\', '/'));
  assert.deepEqual(
    pack.files.map((f) => f.path).sort(),
    expected.sort(),
    'Missing or unexpected files in npm archive',
  );
  writeFileSync(join(temp, 'package.json'), '{"name":"catcss-smoke","private":true}');
  run(temp, 'install', '--no-save', '--package-lock=false', join(temp, pack.filename));
  const consumer = createRequire(join(temp, 'package.json'));
  assert.equal(
    consumer.resolve('catcss'),
    join(temp, 'node_modules', 'catcss', 'dist', 'catcss.css'),
  );
  for (const file of expected)
    assert.deepEqual(
      readFileSync(consumer.resolve('catcss/' + file)),
      readFileSync(resolve(file)),
      file,
    );
  assert.equal(
    typeof (await import(pathToFileURL(consumer.resolve('catcss/dist/catcharts.mjs')).href)).create,
    'function',
  );
  const views = await import(
    pathToFileURL(consumer.resolve('catcss/dist/catcharts-data.mjs')).href
  );
  for (const name of ['table', 'distribution', 'history', 'interval'])
    assert.equal(typeof views[name], 'function');
  const cli = (...args) => run(temp, 'exec', '--', 'catcss', ...args);
  assert.deepEqual(
    JSON.parse(cli('catalog', 'classes', 'cat-btn')),
    JSON.parse(
      readFileSync(consumer.resolve('catcss/dist/catalog.json'), 'utf8'),
    ).bundles.catcss.classes.filter((n) => n.startsWith('cat-btn')),
  );
  assert.throws(() => cli('verify', 'cat-zzz-missing'), /Unknown CatCSS names/);
  assert.ok(JSON.parse(cli('catalog', 'tokens', '--cat-spacing-')).includes('--cat-spacing-md'));
  assert.ok(JSON.parse(cli('catalog', 'variants')).includes('md:hover'));
  assert.equal(
    cli('verify', 'cat-btn', 'md:hover:cat-bg-primary', '--cat-spacing-md').trim(),
    'OK',
  );
  assert.equal(cli('--version').trim(), pkg.version);
  assert.ok(cli('components').includes('workspace'));
  cli('init');
  const config = join(temp, 'catcss.config.json');
  const settings = JSON.parse(readFileSync(config, 'utf8'));
  settings.keep = ['cat-bg-danger'];
  writeFileSync(config, JSON.stringify(settings));
  assert.throws(() => cli('init'));
  assert.deepEqual(JSON.parse(readFileSync(config, 'utf8')), settings);
  const input = join(temp, 'index.html');
  writeFileSync(
    input,
    '<button class="btn cat-flex md:cat-flex-row hover:cat-opacity-75">Save</button>',
  );
  cli('build');
  const output = join(temp, settings.output);
  const css = readFileSync(output, 'utf8');
  for (const name of [
    '.btn-primary',
    '.cat-flex{',
    '.md\\:cat-flex-row',
    '.hover\\:cat-opacity-75',
    '.cat-bg-danger',
  ])
    assert.ok(css.includes(name), name);
  assert.ok(!css.includes('.cat-shadow-xl'));
  assert.ok(css.length < readFileSync('dist/catcss.min.css', 'utf8').length);
  cli('build');
  assert.equal(readFileSync(output, 'utf8'), css);
  assert.throws(() => cli('build', '--keep', 'cat-typo'));
  assert.equal(readFileSync(output, 'utf8'), css);
  writeFileSync(output, '/* user stylesheet */');
  assert.throws(() => cli('build'));
  assert.equal(readFileSync(output, 'utf8'), '/* user stylesheet */');
  cli('build', 'index.html', '--keep', 'cat-shadow-xl', '--out', 'custom.css');
  assert.ok(readFileSync(join(temp, 'custom.css'), 'utf8').includes('.cat-shadow-xl'));
  cli('build', '**/*.{html,php}', '--out', 'glob.css');
  assert.equal(readFileSync(join(temp, 'glob.css'), 'utf8'), css);

  cli('build', 'index.html', '--components', 'button', '--out', 'buttons.css');
  const buttons = readFileSync(join(temp, 'buttons.css'), 'utf8');
  assert.ok(buttons.includes('.cat-btn-primary') && !buttons.includes('.cat-navbar'));
  assert.throws(() => cli('build', 'index.html', '--components', 'typo', '--out', 'buttons.css'));
  assert.equal(readFileSync(join(temp, 'buttons.css'), 'utf8'), buttons);
  cli('build', 'index.html', '--no-components', '--out', 'utility.css');
  assert.ok(!readFileSync(join(temp, 'utility.css'), 'utf8').includes('.cat-btn-primary'));
  await checkWatch(temp, consumer.resolve('catcss/scripts/catcss.mjs'));
  console.log(
    pack.filename,
    expected.length,
    'files,',
    pack.size,
    'bytes. Offline install verified.',
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
