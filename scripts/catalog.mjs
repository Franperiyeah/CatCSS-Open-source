import postcss from 'postcss';
import parse from 'postcss-selector-parser';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
export function catalog() {
  const { version } = JSON.parse(read('package.json'));
  const bundles = {};
  const variants = new Set();
  for (const name of ['catcss', 'catcss-core', 'catcss-utilities', 'catcharts', 'catcharts-data']) {
    const css = read('dist/' + name + (name.startsWith('catcss') ? '.min' : '') + '.css');
    const classes = new Set(),
      tokens = new Map();
    const tree = postcss.parse(css);
    tree.walkRules((rule) => {
      parse((ast) =>
        ast.walkClasses(({ value }) => {
          classes.add(value);
          if (value.includes(':')) variants.add(value.slice(0, value.lastIndexOf(':')));
        }),
      ).processSync(rule.selector);
    });
    tree.walkDecls(/^--/, (d) => {
      const context = [];
      for (let p = d.parent; p.type !== 'root'; p = p.parent)
        context.unshift(p.type === 'rule' ? p.selector : '@' + p.name + ' ' + p.params);
      if (!tokens.has(d.prop)) tokens.set(d.prop, []);
      tokens.get(d.prop).push({ context, value: d.value, important: Boolean(d.important) });
    });
    bundles[name] = {
      sha256: createHash('sha256').update(css).digest('hex'),
      classes: [...classes].sort(),
      tokens: Object.fromEntries([...tokens.keys()].sort().map((k) => [k, tokens.get(k)])),
    };
  }
  const { points, rules, components } = JSON.parse(read('scripts/utility-index.json'));
  const states = [
    ...new Set(
      rules
        .flatMap(([, , ...names]) => names)
        .filter((n) => /^(hover|focus|focus-visible|active|disabled):/.test(n)),
    ),
  ].sort();
  const cli = { points, states, components: components.map(([, , name]) => name) };
  for (const [key] of points)
    for (const state of states) variants.add(key + ':' + state.split(':')[0]);
  return (
    JSON.stringify({ schemaVersion: 1, version, cli, variants: [...variants].sort(), bundles }) +
    '\n'
  );
}
export const writeCatalog = () => writeFileSync('dist/catalog.json', catalog());
