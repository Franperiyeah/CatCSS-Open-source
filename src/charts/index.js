import { model, geometry, formats } from './model.js';
import { el, svg, color, plot, table } from './view.js';
const mounted = new WeakSet();
export function create(target, options) {
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!(host instanceof Element) || mounted.has(host))
    throw Error('Missing or already mounted chart target');
  let o = { type: 'bar', locale: 'en', timeZone: 'UTC', ...options },
    data = model(o),
    fmt = formats(o);
  const spark = o.type === 'spark';
  const hidden = new Set(),
    handlers = new Set(),
    controller = new AbortController();
  const root = el('div', null, 'cat-chart'),
    legend = el('div', null, 'cc-legend'),
    box = el('div', null, 'cc-plot');
  const canvas = svg(box, 'svg', { 'aria-hidden': 'true', width: '100%', height: '100%' });
  const tip = el('div', null, 'cc-tip'),
    details = el('details'),
    summary = el('summary'),
    scroll = el('div', null, 'cat-table-scroll');
  const state = el('p'),
    prev = el('button'),
    next = el('button'),
    hint = el('small'),
    readout = el('div', null, 'cc-value');
  for (const b of [prev, next]) b.type = 'button';
  scroll.tabIndex = 0;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', o.label);
  details.append(summary, scroll, prev, next);
  box.append(tip);
  const action = el('button', null, 'cc-action');
  action.type = 'button';
  if (!spark) box.append(action);
  if (spark) {
    root.append(box);
    root.classList.add('cc-spark');
    root.setAttribute('aria-hidden', 'true');
    box.removeAttribute('role');
  } else root.append(legend, state, box, readout, hint, details);
  const fallback = [...host.childNodes];
  let active = 0,
    k = 0,
    page = 0,
    visible,
    geo,
    layout,
    cursor,
    dead = false;
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: controller.signal });
  const paginate = () => {
    page = Math.min(page, Math.max(0, Math.ceil(geo.rows.length / 50) - 1));
    prev.hidden = next.hidden = geo.rows.length <= 50;
    prev.disabled = !page;
    next.disabled = (page + 1) * 50 >= geo.rows.length;
    table(scroll, geo.rows, visible, fmt, o.label, page);
  };
  function focusPoint(show) {
    const row = geo.rows[active];
    if (spark || !row || !visible[k] || box.hidden) return;
    const c = row.cells[k],
      s = visible[k];
    const value = fmt.key(row.x) + ' · ' + s.label + ' · ' + fmt.value(c);
    action.setAttribute('aria-label', o.label + ' · ' + value);
    readout.textContent = value;
    cursor.replaceChildren();
    const px = layout.x(active);
    svg(cursor, 'line', {
      x1: px,
      x2: px,
      y1: 8,
      y2: canvas.clientHeight - 27,
      stroke: 'currentColor',
      'stroke-dasharray': '3 3',
    });
    if (c.y !== null)
      svg(cursor, 'circle', {
        cx: px,
        cy: layout.y(c.end),
        r: 4,
        fill: color(s),
        stroke: 'currentColor',
      });
    tip.hidden = !show;
    if (show) {
      tip.textContent = value;
      tip.style.left =
        Math.max(0, Math.min(box.clientWidth - tip.offsetWidth, px - tip.offsetWidth / 2)) + 'px';
    }
  }
  function resize() {
    if (dead || box.hidden) return;
    cursor?.remove();
    layout = plot(canvas, geo, visible, o, fmt);
    cursor = svg(canvas, 'g');
    focusPoint(!tip.hidden);
  }
  function render() {
    visible = data.series.filter((s) => !hidden.has(s.id));
    geo = geometry(data.xs, visible, o.stacked, o.threshold);
    k = Math.min(k, Math.max(0, visible.length - 1));
    const old = new Map([...legend.children].map((b) => [b.dataset.id, b]));
    for (const [index, s] of data.series.entries()) {
      const b = old.get(s.id) ?? el('button');
      b.type = 'button';
      b.dataset.id = s.id;
      const title = ['● ', '◆ ', '▲ ', '■ '][s.index % 4] + s.label;
      if (b.textContent !== title) b.textContent = title;
      b.style.setProperty('--cc-tone', color(s));
      b.setAttribute('aria-pressed', String(!hidden.has(s.id)));
      if (legend.children[index] !== b) legend.insertBefore(b, legend.children[index] ?? null);
      old.delete(s.id);
    }
    for (const b of old.values()) b.remove();
    state.textContent =
      o.message ||
      (!visible.length && data.series.length
        ? fmt.text('Activa una serie', 'Enable a series')
        : fmt.text('Sin datos', 'No data'));
    state.hidden = !!geo.count && !o.message;
    box.hidden = readout.hidden = hint.hidden = !state.hidden;
    action.tabIndex = box.hidden || spark ? -1 : 0;
    hint.textContent = fmt.text(
      '← → intervalo · ↑ ↓ serie · Intro detalle',
      '← → interval · ↑ ↓ series · Enter details',
    );
    summary.textContent = fmt.text('Ver datos', 'View data') + ' (' + geo.rows.length + ')';
    details.hidden = !visible.length || !geo.rows.length || !!o.message;
    prev.textContent = fmt.text('Anterior', 'Previous');
    next.textContent = fmt.text('Siguiente', 'Next');
    if (!spark) paginate();
    resize();
  }
  function select() {
    if (dead || box.hidden) return;
    const row = geo.rows[active],
      c = row.cells[k];
    for (const fn of [...handlers])
      fn({ seriesId: visible[k].id, x: row.x, y: c.y, failed: !!c.failed });
  }
  function point(e) {
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) * box.clientWidth) / rect.width,
      py = ((e.clientY - rect.top) * box.clientHeight) / rect.height;
    let lo = 0,
      hi = geo.rows.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (px < (layout.x(mid) + layout.x(mid + 1)) / 2) hi = mid;
      else lo = mid + 1;
    }
    active = lo;
    const cells = geo.rows[active].cells;
    if (o.type !== 'bar') {
      let distance = Infinity;
      cells.forEach((c, i) => {
        if (c.y !== null && Math.abs(layout.y(c.y) - py) < distance) {
          k = i;
          distance = Math.abs(layout.y(c.y) - py);
        }
      });
    } else if (!o.stacked)
      k = Math.min(
        cells.length - 1,
        Math.max(0, Math.floor((px - layout.x(active) + layout.step * 0.36) / layout.width)),
      );
    else {
      const match = cells.findIndex(
        (c) =>
          c.y !== null &&
          py >= Math.min(layout.y(c.start), layout.y(c.end)) &&
          py <= Math.max(layout.y(c.start), layout.y(c.end)),
      );
      if (match !== -1) k = match;
    }
    focusPoint(true);
  }
  if (!spark) {
    listen(action, 'keydown', (e) => {
      const keys = {
        ArrowRight: 1,
        ArrowLeft: -1,
        Home: -active,
        End: geo.rows.length - 1 - active,
      };
      if (e.key === 'Escape') {
        tip.hidden = true;
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) select();
        return;
      }
      if (Object.hasOwn(keys, e.key))
        active = Math.min(geo.rows.length - 1, Math.max(0, active + keys[e.key]));
      else if (['ArrowUp', 'ArrowDown'].includes(e.key))
        k = (k + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length;
      else return;
      e.preventDefault();
      focusPoint(true);
    });
    listen(action, 'focus', () => focusPoint(true));
    listen(action, 'blur', () => (tip.hidden = true));
    listen(action, 'pointermove', (e) => {
      if (e.pointerType === 'mouse') point(e);
    });
    listen(action, 'pointerleave', () => (tip.hidden = true));
    listen(action, 'click', (e) => {
      if (e.detail) point(e);
      action.focus({ preventScroll: true });
      select();
    });
    listen(legend, 'click', (e) => {
      const id = e.target.dataset.id;
      if (!id) return;
      if (hidden.has(id)) hidden.delete(id);
      else hidden.add(id);
      render();
    });
    listen(prev, 'click', () => {
      page--;
      paginate();
    });
    listen(next, 'click', () => {
      page++;
      paginate();
    });
  }
  tip.hidden = true;
  host.replaceChildren(root);
  try {
    render();
  } catch (error) {
    host.replaceChildren(...fallback);
    controller.abort();
    throw error;
  }
  mounted.add(host);

  let size = '';
  function sync() {
    if (dead) return;
    const dimensions = box.clientWidth + 'x' + box.clientHeight;
    if (size !== dimensions) {
      size = dimensions;
      resize();
    }
  }
  const observer = new ResizeObserver(sync);
  const mutations = new MutationObserver(sync);
  for (let el = host; el; el = el.parentElement)
    mutations.observe(el, {
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'open'],
    });
  listen(window, 'resize', sync);
  observer.observe(box);
  return {
    resize,
    update(patch) {
      if (dead) throw Error('Chart destroyed');
      if (Object.keys(patch).some((key) => !['series', 'message', 'threshold'].includes(key)))
        throw Error('Only series, threshold and message can change');
      const config = { ...o, ...patch },
        fresh = model(config),
        newFmt = formats(config);
      geometry(fresh.xs, fresh.series, config.stacked, config.threshold);
      const key = data.xs[active],
        id = visible[k]?.id;
      for (const old of hidden) if (!fresh.series.some((s) => s.id === old)) hidden.delete(old);
      o = config;
      data = fresh;
      fmt = newFmt;
      active = data.xs.includes(key)
        ? data.xs.indexOf(key)
        : Math.min(active, Math.max(0, data.xs.length - 1));
      k = Math.max(
        0,
        data.series.filter((s) => !hidden.has(s.id)).findIndex((s) => s.id === id),
      );
      render();
    },
    on(event, fn) {
      if (dead || event !== 'select' || typeof fn !== 'function')
        throw Error('Expected select listener');
      handlers.add(fn);
      return () => handlers.delete(fn);
    },
    destroy() {
      if (dead) return;
      dead = true;
      controller.abort();
      observer.disconnect();
      mutations.disconnect();
      handlers.clear();
      mounted.delete(host);
      host.replaceChildren(...fallback);
      root.replaceChildren();
      canvas.replaceChildren();
      scroll.replaceChildren();
      legend.replaceChildren();
      data = geo = visible = layout = o = options = target = cursor = null;
      fallback.length = 0;
      hidden.clear();
    },
  };
}
