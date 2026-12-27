import { readFileSync, writeFileSync, readdirSync, lstatSync, mkdirSync } from 'node:fs';
import path, { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const read = (f) => readFileSync(f, 'utf8');
const marker =
  '/*! CatCSS optimized | MIT License | https://github.com/Franperiyeah/CatCSS-Open-source */';
const token = /(?:[\w-]+:){0,2}cat-[\w-]+/g;
export function optimize(css, content, keep = [], selection) {
  const used = new Set(content instanceof Set ? content : content.match(token) || []);
  const { hash, rules, points, components } = JSON.parse(
    read(new URL('./utility-index.json', import.meta.url)),
  );
  if (createHash('sha256').update(css).digest('hex') !== hash)
    throw Error('Utility index is stale. Rebuild CatCSS.');
  const available = new Set();
  // Clone only known state rules. User text never becomes CSS.
  const variants = new Map(points.map(([key, width]) => [key, { width, css: [] }]));
  let start = 0,
    code = '';

  if (selection !== undefined) {
    if (!Array.isArray(selection)) throw Error('Expected a component list');
    const requested = new Set(selection);
    const valid = new Set(components.map(([, , name]) => name));
    for (const name of requested) if (!valid.has(name)) throw Error('Unknown component: ' + name);
    // Drawers reuse dialog regions. Busy buttons share the spinner keyframes.
    if (requested.has('controls')) requested.add('modal');
    if (requested.has('feedback')) requested.add('spinner');
    if (requested.has('button')) {
      requested.add('feedback');
      requested.add('spinner');
    }
    for (const [from, to, name] of components) {
      if (requested.has(name)) continue;
      if (from < start || to > rules[0][0]) throw Error('Invalid component order');
      code += css.slice(start, from);
      start = to;
    }
  }
  for (const name of keep) used.add(name);
  for (const [from, to, ...names] of rules) {
    for (const name of names) available.add(name);
    for (const name of names) {
      if (!/^(hover|focus|focus-visible|active|disabled):/.test(name)) continue;
      for (const [key, group] of variants) {
        const combined = key + ':' + name;
        if (!used.has(combined)) continue;
        available.add(combined);
        const selector = '.' + name.replace(':', '\\:');
        const base = css.slice(from, to);
        if (names.length !== 1 || !base.startsWith(selector))
          throw Error('Ambiguous state selector: ' + name);
        const rule = '.' + key + '\\:' + base.slice(1);
        group.css.push(name.startsWith('hover:') ? '@media (hover:hover){' + rule + '}' : rule);
      }
    }
    if (names.some((name) => used.has(name))) continue;
    code += css.slice(start, from);
    start = to;
  }
  for (const name of keep) if (!available.has(name)) throw Error('Unknown --keep class: ' + name);
  code += css.slice(start);
  for (const { width, css: blocks } of variants.values()) {
    if (blocks.length)
      code += '@layer cat-utilities{@media(width>=' + width + 'px){' + blocks.join('') + '}}';
  }
  return {
    css:
      marker +
      '\n' +
      code.replace(/@(?:media|container)[^{};]*\{\}/g, '').replace(/@layer cat-utilities\{\}/g, ''),
    count: [...available].filter((n) => used.has(n)).length,
    total: available.size,
  };
}
function scan(file, files, matches) {
  const stat = lstatSync(file);
  if (stat.isSymbolicLink()) return;
  if (stat.isDirectory()) {
    for (const name of readdirSync(file).sort())
      if (
        ![
          'node_modules',
          '.git',
          'dist',
          'coverage',
          'test-results',
          '.next',
          '.astro',
          '.nuxt',
          'vendor',
          'playwright-report',
        ].includes(name)
      )
        scan(join(file, name), files, matches);
  } else if (
    stat.isFile() &&
    matches(file) &&
    /\.(html?|tpl|[cm]?[jt]sx?|vue|svelte|astro|mdx?|php|twig|erb|hbs|cshtml|razor)$/i.test(file)
  )
    files.set(resolve(file), [stat.size, stat.mtimeMs, stat.ctimeMs, stat.ino]);
}
function collect(inputs, watching) {
  const files = new Map();
  for (const input of inputs) {
    const literal = lstatSync(input, { throwIfNoEntry: false });
    if (literal) {
      scan(input, files, () => true);
      continue;
    }
    const pattern = input.replaceAll('\\', '/');
    const wildcard = pattern.search(/[*?{\[]/);
    if (wildcard < 0) {
      if (watching) continue;
      throw Error('Input not found: ' + input);
    }
    if (!path.matchesGlob) throw Error('Glob patterns require Node 22.14 or newer.');
    const split = pattern.lastIndexOf('/', wildcard) + 1;
    const root = pattern.slice(0, split) || '.';
    const suffix = pattern.slice(split);
    if (!lstatSync(root, { throwIfNoEntry: false })) continue;
    scan(root, files, (file) =>
      path.matchesGlob(path.relative(root, file).replaceAll('\\', '/'), suffix),
    );
  }
  return files;
}
export function generate(
  inputs,
  out,
  keep = [],
  source = fileURLToPath(new URL('../dist/catcss.min.css', import.meta.url)),
  state,
  selection,
) {
  const files = collect(inputs, !!state);
  const signature = state && JSON.stringify([inputs, out, keep, selection, [...files]]);
  if (state && signature === state.last && lstatSync(out, { throwIfNoEntry: false })?.isFile())
    return;
  if (!files.size && !state) throw Error('Provide at least one source file or directory.');
  if (!out?.endsWith('.css') || resolve(source) === resolve(out))
    throw Error('Specify a separate --out file.css');
  const previous = lstatSync(out, { throwIfNoEntry: false });
  const existing = previous?.isFile() && previous.nlink === 1 ? read(out) : undefined;
  if (previous && !existing?.startsWith(marker)) throw Error('Refusing to overwrite ' + out);

  // Keep file-local matches so watch only rereads changed templates.
  const cache = new Map();
  const tokens = new Set();
  for (const [file, stamp] of files) {
    const id = stamp.join(':');
    const previousFile = state?.tokens?.get(file);
    const matches =
      previousFile?.id === id ? previousFile.matches : new Set(read(file).match(token) || []);
    for (const name of matches) tokens.add(name);
    if (state) cache.set(file, { id, matches });
  }
  const result = optimize(read(source), tokens, keep, selection);
  if (state) state.tokens = cache;
  mkdirSync(dirname(out), { recursive: true });
  if (existing !== result.css) writeFileSync(out, result.css, { flag: previous ? 'w' : 'wx' });
  if (state) state.last = signature;
  console.log(
    out +
      ' | ' +
      result.count +
      '/' +
      result.total +
      ' utilities | ' +
      Buffer.byteLength(result.css) +
      ' bytes | gzip ' +
      gzipSync(result.css).length +
      ' bytes',
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2),
    inputs = [],
    keep = [];
  let out;
  while (args.length) {
    const arg = args.shift();
    if (arg === '--out') out = args.shift();
    else if (arg === '--keep') keep.push(...(args.shift() || '').split(','));
    else if (arg.startsWith('-')) throw Error('Unknown option: ' + arg);
    else inputs.push(arg);
  }
  generate(inputs, out, keep);
}
