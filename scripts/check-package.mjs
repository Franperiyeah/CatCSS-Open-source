import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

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
    [npm, ...args, '--ignore-scripts', '--offline', '--no-audit', '--no-fund'],
    { cwd, encoding: 'utf8' },
  );
try {
  const [pack] = JSON.parse(run(root, 'pack', '--json', '--pack-destination', temp));
  assert.equal(pack.version, pkg.version);
  const expected = ['LICENSE', 'README.md', 'README.es.md', 'CHANGELOG.md', 'package.json'];
  for (const name of ['catcss', 'catcss-core', 'catcss-utilities'])
    for (const ext of ['css', 'min.css']) expected.push('dist/' + name + '.' + ext);
  expected.push('dist/catcss.js', 'dist/catcss.min.js');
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
