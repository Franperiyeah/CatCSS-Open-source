#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { generate } from './optimize.mjs';

const config = 'catcss.config.json';
const defaults = { content: ['.'], output: 'dist/site.min.css', keep: [], components: undefined };
const help =
  'Usage: catcss init | build | watch [files or directories] [--components button,form | --no-components] [--out file.css] [--keep class1,class2] | components | catalog [classes|tokens|variants] [prefix] | verify <names...> | --version';

function load() {
  try {
    return JSON.parse(readFileSync(config, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    if (error.code === 'ENOENT') return defaults;
    throw Error(config + ' - ' + error.message);
  }
}
const list = (value) =>
  Array.isArray(value) && value.every((s) => typeof s === 'string' && s.trim());
function main([command, ...args]) {
  if (!command || command === '--help' || command === '-h') return console.log(help);
  if (command === '--version' || command === '-v')
    return console.log(
      JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version,
    );
  if (command === 'catalog' || command === 'verify') {
    const data = JSON.parse(readFileSync(new URL('../dist/catalog.json', import.meta.url), 'utf8'));
    if (command === 'catalog' && !args.length) return console.log(JSON.stringify(data));
    const bundles = Object.values(data.bundles);
    const classes = new Set(bundles.flatMap((b) => b.classes));
    for (const [key] of data.cli.points)
      for (const state of data.cli.states) classes.add(key + ':' + state);
    const tokens = new Set(bundles.flatMap((b) => Object.keys(b.tokens)));
    if (command === 'verify') {
      if (!args.length) throw Error(help);
      const missing = args.filter((n) => !classes.has(n) && !tokens.has(n));
      if (missing.length) throw Error('Unknown CatCSS names: ' + missing.join(', '));
      return console.log('OK');
    }
    const [kind, prefix = ''] = args;
    if (args.length > 2 || !['classes', 'tokens', 'variants'].includes(kind)) throw Error(help);
    const names = kind === 'variants' ? data.variants : kind === 'classes' ? classes : tokens;
    return console.log(JSON.stringify([...names].filter((n) => n.startsWith(prefix)).sort()));
  }
  if (command === 'components' && !args.length) {
    const { components } = JSON.parse(
      readFileSync(new URL('./utility-index.json', import.meta.url), 'utf8'),
    );
    return console.log(
      components
        .map(([, , name]) => name)
        .sort()
        .join(', '),
    );
  }
  if (command === 'init' && !args.length) {
    writeFileSync(config, JSON.stringify(defaults, null, 2) + '\n', { flag: 'wx' });
    return console.log('Created ' + config + '. Edit content and run catcss build.');
  }
  if (command === 'build') return build(args);
  if (command !== 'watch') throw Error(help);
  const state = {};
  let lastError;
  function refresh() {
    try {
      build([...args], state);
      lastError = undefined;
    } catch (error) {
      if (lastError !== error.message) console.error('CatCSS: ' + error.message);
      lastError = error.message;
      state.last = undefined;
    }
  }
  console.log('Watching for changes. Press Ctrl+C to stop.');
  refresh();
  setInterval(refresh, 600);
}
function build(args, state) {
  const settings = load();
  if (
    !settings ||
    typeof settings !== 'object' ||
    Array.isArray(settings) ||
    Object.keys(settings).some((k) => !Object.hasOwn(defaults, k))
  )
    throw Error('Expected content, output, components and keep in ' + config);
  const options = { ...defaults, ...settings };
  if (
    !list(options.content) ||
    !options.content.length ||
    !list(options.keep) ||
    (options.components !== undefined && !list(options.components)) ||
    typeof options.output !== 'string'
  )
    throw Error('Invalid settings in ' + config);
  options.keep = [...options.keep];
  const inputs = [];
  while (args.length) {
    const arg = args.shift();
    if (arg === '--no-components') {
      options.components = [];
      continue;
    }
    if (arg === '--components' || arg === '--out' || arg === '--keep') {
      const value = args.shift();
      if (!value || value.startsWith('-')) throw Error('Missing value for ' + arg);
      if (arg === '--out') options.output = value;
      else if (arg === '--components') options.components = value.split(',').map((s) => s.trim());
      else options.keep.push(...value.split(',').map((s) => s.trim()));
    } else if (arg.startsWith('-')) throw Error('Unknown option: ' + arg);
    else inputs.push(arg);
  }
  generate(
    inputs.length ? inputs : options.content,
    options.output,
    options.keep,
    undefined,
    state,
    options.components,
  );
}
try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(
    'CatCSS: ' +
      (error.code === 'EEXIST' && error.path === config
        ? 'Configuration already exists.'
        : error.message),
  );
  process.exitCode = 1;
}
