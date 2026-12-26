import { points } from './responsive.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import postcss from 'postcss';

export function utilityIndex() {
  const css = readFileSync('dist/catcss.min.css', 'utf8');
  const rules = [];
  postcss.parse(css).walkAtRules('layer', (layer) => {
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
    JSON.stringify({ points, hash: createHash('sha256').update(css).digest('hex'), rules }) + '\n'
  );
}
export function writeIndex() {
  writeFileSync('scripts/utility-index.json', utilityIndex());
}
