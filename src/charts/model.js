export function model(o) {
  const time = o.x?.type === 'time',
    step = o.x?.intervalMs;
  if (
    !o.label ||
    !Array.isArray(o.series) ||
    !['bar', 'line', 'area', 'spark'].includes(o.type) ||
    (o.stacked && o.type !== 'bar') ||
    (o.threshold !== undefined && !Number.isFinite(o.threshold)) ||
    !['time', 'category'].includes(o.x?.type ?? 'category')
  )
    throw Error('Provide label, type, x and series');
  if (step !== undefined && (!time || !Number.isSafeInteger(step) || step < 1))
    throw Error('Invalid intervalMs');
  const ids = new Set(),
    keys = new Set();
  const series = o.series.map(({ id, label, tone, points }, index) => {
    if (!id || typeof id !== 'string' || ids.has(id) || !label || !Array.isArray(points))
      throw Error('Expected unique series id, label and points');
    ids.add(id);
    const data = new Map();
    for (const { x, y, failed = false } of points) {
      if (
        time
          ? !Number.isSafeInteger(x) || !Number.isFinite(new Date(x).getTime())
          : typeof x !== 'string' || !x
      )
        throw Error('Expected UTC milliseconds or a category string');
      if (data.has(x)) throw Error('Duplicate x in ' + id + ': ' + x);
      if (y !== null && !Number.isFinite(y)) throw Error('Expected finite y or null');
      data.set(x, { x, y, failed: Boolean(failed) });
      keys.add(x);
    }
    return { id, label: String(label), tone, index, data };
  });
  let xs = [...keys];
  if (time) xs.sort((a, b) => a - b);
  if (step && xs.length) {
    const first = xs[0],
      n = (xs.at(-1) - first) / step + 1;
    if (n > 100000 || xs.some((x) => (x - first) % step))
      throw Error('Misaligned or excessive intervals');
    xs = Array.from({ length: n }, (_, i) => first + i * step);
  }
  return { series, xs };
}
export function geometry(xs, visible, stacked, threshold = 0) {
  let low = 0,
    high = 0,
    count = 0;
  const rows = xs.map((x) => {
    let pos = 0,
      neg = 0;
    const cells = visible.map((s) => {
      const { y, failed } = s.data.get(x) ?? { y: null };
      if (y === null) return { y };
      const start = stacked ? (y < 0 ? neg : pos) : 0,
        end = start + y;
      if (y < 0) neg = end;
      else pos = end;
      low = Math.min(low, end);
      high = Math.max(high, end);
      count++;
      return { start, end, y, failed };
    });
    return { x, cells };
  });
  low = Math.min(low, threshold);
  high = Math.max(high, threshold);
  if (!Number.isFinite(high - low)) throw Error('Scale exceeds numeric range');
  if (low === high) high = 1;
  return { rows, low, high, count };
}
export function formats(o) {
  const es = o.locale.startsWith('es');
  const number = new Intl.NumberFormat(o.locale, { maximumFractionDigits: 3 });
  const date = new Intl.DateTimeFormat(o.locale, {
    timeZone: o.timeZone,
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  });
  const hour = new Intl.DateTimeFormat(o.locale, {
    timeZone: o.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const time = o.x?.type === 'time';
  const text = (a, b) => (es ? a : b);
  return {
    text,
    number: (n) => number.format(n),
    key: (x) => (time ? date.format(x) : x),
    tick: (x) => (time ? hour.format(x) : x),
    value: (c) =>
      c.y === null
        ? text('Sin datos', 'Unknown')
        : number.format(c.y) +
          (o.y?.unit && o.y.unit !== 'count' ? ' ' + o.y.unit : '') +
          (c.failed ? text(' · Fallo', ' · Failed') : ''),
  };
}
