import { readFileSync } from 'node:fs';
const read = (file) => readFileSync('src/css/' + file + '.css', 'utf8');
export const points = [
  ...read('tokens/breakpoints')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .matchAll(/--cat-breakpoint-([\w-]+):\s*(\d+)px\s*;/g),
]
  .map(([, name, n]) => [name, Number(n)])
  .sort((a, b) => a[1] - b[1]);
if (
  points.map(([name]) => name).join() !== 'sm,md,lg,xl' ||
  new Set(points.map(([, n]) => n)).size !== points.length
)
  throw Error('Check CatCSS breakpoint tokens');
const families = [
  'grid',
  'display',
  'flex',
  'spacing',
  'sizing',
  'text',
  'borders',
  'shadows',
  'opacity',
  'position',
  'colors',
];
const rules =
  '.cat-grid { display: grid; }\n' +
  families.map((file) => read('utilities/' + file).replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
// Only prefix the utility itself. Keep contextual selectors such as :is(.grid, .card-row).
const pattern = /\.(cat-[\w-]+)(?::is\(\.grid,\s*\.card-row,\s*\.cat-card-row\))?\s*\{[^{}]+\}/g;
if (rules.replace(pattern, '').trim())
  throw Error('Unsupported responsive utility selector. Check scripts/responsive.mjs');
export const names = [...new Set([...rules.matchAll(pattern)].map((m) => m[1]))];
// Limit container variants to compositional utilities to keep the default bundle small.
const localRules = [...rules.matchAll(pattern)].filter(([, name]) =>
  /^cat-(?:grid|flex|block|hidden|inline-flex|flex-row|flex-column|flex-wrap|items-center|items-start|justify-between|cols-[1-6]|span-(?:full|auto|[1-4])|gap-(?:2|4|6|8)|text-(?:start|center|end|sm|base|lg|xl)|w-(?:full|auto))$/.test(
    name,
  ),
);
const containers = [
  ['cq-sm', 24],
  ['cq-md', 40],
  ['cq-lg', 56],
]
  .map(
    ([key, width]) =>
      '@container (width >= ' +
      width +
      'rem){' +
      localRules.map(([rule]) => '.' + key + '\\:' + rule.slice(1)).join('\n') +
      '}',
  )
  .join('\n');
export async function responsiveCSS(minify) {
  const { transform } = await import('esbuild');
  const blocks = points
    .map(
      ([prefix, width]) =>
        '@media (width >= ' +
        width +
        'px){' +
        rules.replace(pattern, (rule) => '.' + prefix + '\\:' + rule.slice(1)) +
        '}',
    )
    .join('\n');
  return (
    await transform('@layer cat-utilities{' + blocks + containers + '}', {
      loader: 'css',
      minify,
      target: 'esnext',
      charset: 'utf8',
    })
  ).code;
}
