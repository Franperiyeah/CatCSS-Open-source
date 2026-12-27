import { points } from './responsive.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
import postcss from 'postcss';

export function utilityIndex() {
  const css = readFileSync('dist/catcss.min.css', 'utf8');
  const rules = [];

  const tree = postcss.parse(css);
  const modules = [
    ...readFileSync('src/css/components/index.css', 'utf8').matchAll(
      /url\(['"]\.\/([\w-]+)\.css['"]\)/g,
    ),
  ].map((m) => m[1]);
  const layers = tree.nodes.filter(
    (n) => n.type === 'atrule' && n.name === 'layer' && n.params === 'cat-components' && n.nodes,
  );
  if (
    !layers.length ||
    layers.length !== modules.length ||
    new Set(modules).size !== modules.length
  )
    throw Error('Component manifest mismatch');
  const components = layers.map((layer, i) => {
    const name = modules[i];
    const from = layer.source.start.offset,
      to = layer.source.end.offset;
    const expected = transformSync(readFileSync('src/css/components/' + name + '.css', 'utf8'), {
      loader: 'css',
      minify: true,
      target: 'esnext',
      charset: 'utf8',
    }).code.trim();
    if (css.slice(from, to) !== '@layer cat-components{' + expected + '}')
      throw Error('Unexpected component layer: ' + name);
    return [from, to, name];
  });
  tree.walkAtRules('layer', (layer) => {
    if (layer.params !== 'cat-utilities') return;
    layer.walkRules((rule) => {
      // Keep unfamiliar selectors and keyframes intact.
      const names = rule.selectors.map((s) =>
        s.match(/^\.((?:[\w-]+\\:)?cat-[\w-]+)(?=[:.\s[]|$)/)?.[1]?.replace('\\:', ':'),
      );
      if (names.some((name) => name?.includes(':')) && names.length !== 1)
        throw Error('Expected separate variant rules: ' + rule.selector);
      if (names.length && names.every(Boolean))
        rules.push([rule.source.start.offset, rule.source.end.offset, ...names]);
    });
  });
  if (!rules.length) throw Error('Missing utility rules');
  return (
    JSON.stringify({
      components,
      points,
      hash: createHash('sha256').update(css).digest('hex'),
      rules,
    }) + '\n'
  );
}
export function writeIndex() {
  writeFileSync('scripts/utility-index.json', utilityIndex());
}
