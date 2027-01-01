// Independent, opt-in data views. No shared application state.
const owners = new WeakSet();
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = String(text);
  if (cls) el.className = cls;
  return el;
}
function button(label) {
  const el = node('button', label);
  el.type = 'button';
  return el;
}
function mount(target, options, setup) {
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!host || host.nodeType !== 1 || owners.has(host) || !options?.label)
    throw Error('Provide a free host and a label');
  const root = node('div', null, 'cat-data');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', options.label);
  const locale = options.locale || 'en';
  const text = (es, en) => (locale.startsWith('es') ? es : en);
  const ctrl = new AbortController();
  const on = (el, event, handler) => el.addEventListener(event, handler, { signal: ctrl.signal });
  const fallback = [...host.childNodes];
  let render = setup({ root, text, locale, on });
  render(options.items || []);
  host.replaceChildren(root);
  owners.add(host);
  return {
    update(items) {
      if (!render) throw Error('View destroyed');
      render(items);
    },
    destroy() {
      if (!render) return;
      ctrl.abort();
      owners.delete(host);
      host.replaceChildren(...fallback);
      fallback.length = 0;
      root.replaceChildren();
      render = null;
    },
  };
}
function itemsOf(items) {
  if (!Array.isArray(items)) throw TypeError('Expected an array');
  const keys = new Set();
  return items.map((item) => {
    if (typeof item?.id !== 'string' || !item.id || keys.has(item.id) || !item.label)
      throw Error('Expected unique string IDs and labels');
    keys.add(item.id);
    return { ...item, label: String(item.label) };
  });
}
const tones = ['success', 'danger', 'unknown', 'paused', 'info'];
export function history(target, options) {
  return mount(target, options, ({ root, on, text }) => {
    const plot = button(),
      strip = node('span', null, 'cd-strip'),
      value = node('span', null, 'cd-current');
    strip.setAttribute('aria-hidden', 'true');
    plot.className = 'cd-history';
    plot.append(strip, value);
    const details = node('details'),
      list = node('ol');
    details.append(node('summary', text('Ver eventos', 'View events')), list);
    root.append(plot, details);
    let items = [],
      i = 0;
    function show() {
      const item = items[i];
      value.textContent = item
        ? i + 1 + ' / ' + items.length + ' · ' + item.label
        : text('Sin eventos', 'No events');
      plot.disabled = !item;
      details.hidden = !item;
      for (const [j, mark] of [...strip.children].entries())
        mark.toggleAttribute('data-current', j === i);
    }
    function select() {
      if (items[i]) options.onSelect?.({ ...items[i] });
    }
    on(plot, 'keydown', (e) => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 };
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      i = Math.max(0, Math.min(items.length - 1, keys[e.key]));
      show();
    });
    on(plot, 'click', (e) => {
      if (e.detail && items.length) {
        const rect = strip.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          i = Math.max(
            0,
            Math.min(
              items.length - 1,
              Math.floor(((e.clientX - rect.left) * items.length) / rect.width),
            ),
          );
          show();
        }
      }
      select();
    });
    return (input) => {
      const fresh = itemsOf(input);
      if (fresh.some((v) => !tones.includes(v.tone))) throw Error('Unknown history tone');
      const old = items[i]?.id;
      items = fresh;
      const found = items.findIndex((v) => v.id === old);
      i = found < 0 ? Math.max(0, items.length - 1) : found;
      strip.replaceChildren();
      list.replaceChildren();
      items.forEach((item) => {
        const mark = node('span');
        mark.dataset.tone = item.tone;
        strip.append(mark);
        list.append(node('li', item.label));
      });
      show();
    };
  });
}
export function distribution(target, options) {
  return mount(target, options, ({ root, text, locale }) => {
    const total = node('div', null, 'cd-ring'),
      list = node('ul', null, 'cd-breakdown');
    root.classList.add('cd-distribution');
    root.append(total, list);
    const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
    const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
    return (input) => {
      const items = itemsOf(input);
      const sum = items.reduce((n, v) => n + v.value, 0);
      if (items.some((v) => !Number.isFinite(v.value) || v.value < 0) || !Number.isFinite(sum))
        throw Error('Expected finite non-negative values');
      let start = 0;
      const stops = [];
      list.replaceChildren();
      items.forEach((v, i) => {
        const ratio = sum ? v.value / sum : 0;
        const tone = tones.includes(v.tone) ? v.tone : 'series-' + ((i % 4) + 1);
        const color = 'var(--cd-' + tone + ')';
        if (ratio) stops.push(color + ' ' + start + '% ' + (start += ratio * 100) + '%');
        const li = node('li');
        const bar = node('span', null, 'cd-bar');
        bar.style.setProperty('--cd-width', ratio * 100 + '%');
        bar.style.setProperty('--cd-ink', color);
        li.append(
          node('span', v.label),
          node('strong', num.format(v.value) + ' · ' + (sum ? percent.format(ratio) : '—')),
          bar,
        );
        list.append(li);
      });
      total.style.setProperty(
        '--cd-fill',
        sum ? 'conic-gradient(' + stops.join(',') + ')' : 'var(--cat-color-border)',
      );
      const inner = node('span');
      inner.append(
        node('strong', sum ? num.format(sum) : '—'),
        node('small', sum ? options.label : text('Sin datos', 'No data')),
      );
      total.replaceChildren(inner);
    };
  });
}
export function table(target, options) {
  return mount(target, options, ({ root, locale, text, on }) => {
    const columns = options.columns;
    if (
      !Array.isArray(columns) ||
      !columns.length ||
      columns.some((c) => !c.key || !c.label) ||
      new Set(columns.map((c) => c.key)).size !== columns.length
    )
      throw Error('Invalid columns');
    const grid = node('table', null, 'cat-table cat-table-compact');
    const wrap = node('div', null, 'cat-table-scroll');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', options.label);
    wrap.append(grid);
    grid.append(node('caption', options.label));
    const head = grid.createTHead().insertRow();
    const body = grid.createTBody();
    const collator = new Intl.Collator(locale, { numeric: true });
    const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
    let index = -1,
      dir = 1,
      items = [],
      page = 0;
    const size = options.pageSize ?? 10;
    if (!Number.isSafeInteger(size) || size < 1) throw Error('Positive page size required');
    const nav = node('div', null, 'cd-pages');
    const prev = button(text('Anterior', 'Previous')),
      next = button(text('Siguiente', 'Next')),
      status = node('span');
    status.setAttribute('role', 'status');
    nav.append(prev, status, next);
    root.append(wrap, nav);
    function draw() {
      const selected = columns[index];
      const sorted = items.slice();
      if (selected)
        sorted.sort((a, b) => {
          const x = a[selected.key],
            y = b[selected.key];
          if (x == null || y == null) return Number(x == null) - Number(y == null);
          return dir * (selected.numeric ? x - y : collator.compare(String(x), String(y)));
        });
      body.replaceChildren();
      const pages = Math.max(1, Math.ceil(sorted.length / size));
      page = Math.min(page, pages - 1);
      for (const item of sorted.slice(page * size, (page + 1) * size)) {
        const row = body.insertRow();
        columns.forEach(({ key, numeric }, i) => {
          const v = item[key];
          const cell = node(
            i ? 'td' : 'th',
            v == null ? '—' : numeric ? fmt.format(v) : v,
            numeric ? 'cat-table-number' : '',
          );
          if (!i) cell.scope = 'row';
          row.append(cell);
        });
      }
      if (!items.length) body.insertRow().insertCell().colSpan = columns.length;
      if (!items.length) body.rows[0].cells[0].textContent = text('Sin datos', 'No data');
      prev.disabled = page === 0;
      next.disabled = page === pages - 1;
      nav.hidden = pages === 1;
      status.textContent = page + 1 + ' / ' + pages;
    }
    columns.forEach((c, j) => {
      const th = node('th'),
        b = button(c.label);
      th.scope = 'col';
      on(b, 'click', () => {
        dir = index === j ? -dir : 1;
        index = j;
        page = 0;
        for (const cell of head.cells) cell.removeAttribute('aria-sort');
        th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
        draw();
      });
      th.append(b);
      head.append(th);
    });
    on(prev, 'click', () => {
      page--;
      draw();
      if (prev.disabled) next.focus();
    });
    on(next, 'click', () => {
      page++;
      draw();
      if (next.disabled) prev.focus();
    });
    return (input) => {
      if (
        !Array.isArray(input) ||
        input.some(
          (row) =>
            !row ||
            columns.some((c) => c.numeric && row[c.key] != null && !Number.isFinite(row[c.key])),
        )
      )
        throw Error('Invalid table data');
      items = input.map((row) => ({ ...row }));
      draw();
    };
  });
}
export function interval(target, options) {
  const end = options.end ?? Date.now();
  const presets = options.hours ?? [6, 12, 24];
  if (
    !Number.isSafeInteger(end) ||
    !Number.isFinite(new Date(end).getTime()) ||
    !Array.isArray(presets) ||
    !presets.length ||
    presets.some(
      (h) =>
        !Number.isSafeInteger(h) ||
        h < 1 ||
        !Number.isFinite(new Date(end - h * 3600000).getTime()),
    )
  )
    throw Error('Invalid end or hours');
  return mount(target, options, ({ root, on, text }) => {
    const group = node('div', null, 'cd-presets');
    const custom = node('details');
    custom.append(node('summary', text('Personalizar · UTC', 'Custom · UTC')));
    const fields = node('div', null, 'cd-fields');
    const inputs = [text('Desde', 'From'), text('Hasta (excluido)', 'Until (exclusive)')].map(
      (name) => {
        const label = node('label', name + ' UTC');
        const input = node('input', null, 'cat-control');
        input.type = 'datetime-local';
        input.step = 'any';
        label.append(input);
        fields.append(label);
        return input;
      },
    );
    const apply = button(text('Aplicar', 'Apply')),
      error = node('span');
    error.setAttribute('role', 'alert');
    fields.append(apply);
    custom.append(fields, error);
    root.append(group, custom);
    function commit(start, finish, chosen, emit = true) {
      const valid = Number.isFinite(start) && Number.isFinite(finish) && start < finish;
      inputs.forEach((input) => input.setAttribute('aria-invalid', String(!valid)));
      error.textContent = valid
        ? ''
        : text('Introduce un final posterior al inicio.', 'Enter an end later than the start.');
      if (!valid) {
        inputs[0].focus();
        return;
      }
      for (const b of group.children) b.setAttribute('aria-pressed', String(b === chosen));
      inputs.forEach(
        (input, i) => (input.value = new Date(i ? finish : start).toISOString().slice(0, -1)),
      );
      if (emit) options.onChange?.({ start, end: finish, timeZone: 'UTC' });
    }
    for (const hours of presets) {
      const b = button(hours + ' h');
      on(b, 'click', () => commit(end - hours * 3600000, end, b));
      group.append(b);
    }
    on(apply, 'click', () =>
      commit(Date.parse(inputs[0].value + 'Z'), Date.parse(inputs[1].value + 'Z'), null),
    );
    return () => commit(end - presets.at(-1) * 3600000, end, group.lastElementChild, false);
  });
}
