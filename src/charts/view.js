export function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
// Reuse existing SVG nodes across data updates and container resizes.
const offsets = new WeakMap();
export function svg(parent, tag, attrs = {}, text) {
  const offset = offsets.get(parent);
  let node = offset === undefined ? null : parent.children[offset];
  if (!node || node.localName !== tag) {
    const fresh = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (node) node.replaceWith(fresh);
    else parent.append(fresh);
    node = fresh;
  } else
    for (const name of node.getAttributeNames()) if (!(name in attrs)) node.removeAttribute(name);
  if (offset !== undefined) offsets.set(parent, offset + 1);
  for (const [k, v] of Object.entries(attrs))
    if (node.getAttribute(k) !== String(v)) node.setAttribute(k, v);
  if (text != null) node.textContent = text;

  return node;
}
export function color(s) {
  return ['success', 'danger'].includes(s.tone)
    ? 'var(--cat-chart-' + s.tone + ')'
    : 'var(--cat-chart-series-' + ((s.index % 4) + 1) + ')';
}
export function plot(canvas, geo, series, o, fmt) {
  const { rows, low, high } = geo;
  const w = canvas.parentElement.clientWidth || 320,
    h = canvas.parentElement.clientHeight || 212;
  const spark = o.type === 'spark',
    bars = o.type === 'bar';
  const left = spark
      ? 2
      : Math.min(
          w * 0.33,
          Math.max(34, 8 * Math.max(fmt.number(low).length, fmt.number(high).length) + 10),
        ),
    right = w - (spark ? 2 : 10),
    top = spark ? 3 : 14,
    bottom = h - (spark ? 3 : 32);
  const span = Math.max(1, right - left),
    n = rows.length;

  const timed = o.x?.type === 'time' && n > 1;
  const fractions = rows.map(({ x }, i) =>
    timed ? (x - rows[0].x) / (rows.at(-1).x - rows[0].x) : i / Math.max(1, n - 1),
  );
  const gap = fractions.reduce((a, f, i) => (i ? Math.min(a, f - fractions[i - 1]) : a), 1);
  const step = n === 1 ? span : (span * gap) / (1 + gap),
    x = (i) => left + step * 0.5 + fractions[i] * (span - step),
    y = (v) => bottom - ((v - low) / (high - low)) * (bottom - top);
  offsets.set(canvas, 0);
  if (!spark) {
    for (let j = 0; j <= 4; j++) {
      const v = low + (high - low) * (j / 4),
        py = y(v);
      svg(canvas, 'line', { x1: left, x2: right, y1: py, y2: py, stroke: 'var(--cat-chart-grid)' });
      svg(canvas, 'text', { x: left - 8, y: py + 4, 'text-anchor': 'end' }, fmt.number(v));
    }
    const every = Math.max(1, Math.ceil((n * 74) / span));
    let lastTick = -Infinity;
    rows.forEach((row, i) => {
      if (i % every === 0 && x(i) - lastTick > 72) {
        lastTick = x(i);
        const t = fmt.tick(row.x);
        svg(
          canvas,
          'text',
          { x: Math.min(w - 31, Math.max(31, x(i))), y: h - 8, 'text-anchor': 'middle' },
          t.length > 7 ? t.slice(0, 6) + '…' : t,
        );
      }
      if (n < 100 && row.cells.every((c) => c.y === null))
        svg(canvas, 'text', { x: x(i), y: y(0) - 5, 'text-anchor': 'middle' }, '–');
    });
    svg(canvas, 'line', {
      x1: left,
      x2: right,
      y1: y(0),
      y2: y(0),
      stroke: 'var(--cat-chart-axis)',
    });

    if (o.threshold !== undefined)
      svg(canvas, 'line', {
        x1: left,
        x2: right,
        y1: y(o.threshold),
        y2: y(o.threshold),
        stroke: 'var(--cat-chart-danger)',
        'stroke-dasharray': '5 5',
      });
  }
  const width = (step * 0.72) / (o.stacked ? 1 : series.length);
  series.forEach((s, k) => {
    if (!bars) {
      // One path per series. Preserve each run's extrema, endpoints and flagged samples.
      let line = '',
        area = '',
        markers = '',
        start = '',
        last = '',
        bucket = [],
        pixel = -1;
      const flush = () => {
        if (!bucket.length) return;
        const chosen = new Set([
          bucket[0],
          bucket.at(-1),
          bucket.reduce((a, b) => (a.v < b.v ? a : b)),
          bucket.reduce((a, b) => (a.v > b.v ? a : b)),
        ]);
        for (const p of bucket) {
          if (!chosen.has(p) && !p.failed) continue;
          if (!start) start = p.px;
          last = p.px;
          const point = p.px + ' ' + p.py;
          line += (p.first ? 'M' : 'L') + point;
          area += (p.first ? 'M' + p.px + ' ' + y(0) + 'L' : 'L') + point;
          if (p.failed) markers += 'M' + p.px + ' ' + (p.py - 6) + 'l6 11h-12Z';
          else if ((!spark && (n < 60 || p.first)) || n === 1)
            svg(canvas, 'circle', { cx: p.px, cy: p.py, r: 3, fill: color(s) });
        }
        bucket = [];
      };
      const stop = () => {
        flush();
        if (start !== '') area += 'L' + last + ' ' + y(0) + 'Z';
        start = '';
      };
      let first = true;
      rows.forEach(({ cells }, i) => {
        const c = cells[k];
        if (c.y === null) {
          stop();
          first = true;
          return;
        }
        const px = x(i);
        if (Math.floor(px) !== pixel) flush();
        pixel = Math.floor(px);
        bucket.push({ px, py: y(c.y), v: c.y, failed: c.failed, first });
        first = false;
      });
      stop();
      if (o.type === 'area') svg(canvas, 'path', { d: area, fill: color(s), opacity: 0.12 });
      svg(canvas, 'path', {
        d: line,
        fill: 'none',
        stroke: color(s),
        'stroke-width': 2,
        'stroke-dasharray': ['none', '6 4', '2 3', '8 3 2 3'][s.index % 4],
      });
      if (markers)
        svg(canvas, 'path', {
          d: markers,
          fill: 'var(--cat-chart-danger)',
          stroke: 'var(--cat-color-background)',
        });
      return;
    }
    let d = '';
    rows.forEach(({ cells }, i) => {
      const c = cells[k];
      if (c.y === null || c.y === 0) return;
      const px = x(i) - step * 0.36 + (o.stacked ? 0 : k * width);
      d +=
        'M' +
        px +
        ' ' +
        y(c.start) +
        'v' +
        (y(c.end) - y(c.start)) +
        'h' +
        width +
        'V' +
        y(c.start) +
        'Z';
    });
    svg(canvas, 'path', {
      d,
      fill: color(s),
      stroke: 'var(--cat-color-surface)',
      'stroke-width': 0.65,
      'stroke-dasharray': s.index % 2 ? '3 2' : 'none',
    });
  });
  while (canvas.children.length > offsets.get(canvas)) canvas.lastElementChild.remove();
  offsets.delete(canvas);
  return { x, y, step, left, width };
}
export function table(container, rows, series, fmt, label, page) {
  const t = el('table', null, 'cat-table cat-table-compact');
  t.append(el('caption', label));
  const header = t.createTHead().insertRow();
  for (const v of [fmt.text('Intervalo', 'Interval'), ...series.map((s) => s.label)]) {
    const th = el('th', v);
    th.scope = 'col';
    header.append(th);
  }
  const body = t.createTBody();
  for (const row of rows.slice(page * 50, page * 50 + 50)) {
    const tr = body.insertRow(),
      th = el('th', fmt.key(row.x));
    th.scope = 'row';
    tr.append(th);
    for (const cell of row.cells) tr.append(el('td', fmt.value(cell), 'cat-table-number'));
  }
  container.replaceChildren(t);
}
