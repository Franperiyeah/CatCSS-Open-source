import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { optimize } from './optimize.mjs';
import assert from 'node:assert/strict';
const read = (file) => readFileSync(file, 'utf8');
const full = read('dist/catcss.min.css');
const results = [];
function budget(asset, css, limit) {
  const gzip = gzipSync(css).length;
  results.push({ asset, gzip, limit, remaining: limit - gzip });
}
budget('Full', full, 25600);
budget('Core', read('dist/catcss-core.min.css'), 3200);
budget('Utilities', read('dist/catcss-utilities.min.css'), 18000);
budget('JavaScript', read('dist/catcss.min.js'), 2800);
for (const [example, modules, limit] of [
  ['delivery', ['controls', 'button', 'form', 'dashboard', 'workspace'], 8200],
  ['console', ['button', 'form', 'tabs', 'table', 'list', 'dashboard', 'modal'], 7300],
]) {
  const source = read('tests/' + example + '.html');
  const regular = optimize(full, source);
  const slim = optimize(full, source, [], modules);
  assert.equal(regular.count, slim.count);
  assert.ok(slim.total >= 2401, 'Check for missing public utilities');
  assert.ok(gzipSync(slim.css).length < gzipSync(regular.css).length, example);
  budget(example, slim.css, limit);
}
budget('CatCharts classic', read('dist/catcharts.js'), 6400);
budget('CatCharts ESM', read('dist/catcharts.mjs'), 6200);
budget('CatCharts CSS', read('dist/catcharts.css'), 1250);
budget('Data classic', read('dist/catcharts-data.js'), 4000);
budget('Data ESM', read('dist/catcharts-data.mjs'), 3800);
budget('Data CSS', read('dist/catcharts-data.css'), 1600);
console.table(results);
assert.ok(
  results.every((row) => row.remaining >= 0),
  'Gzip budget exceeded. Review bundle changes.',
);
