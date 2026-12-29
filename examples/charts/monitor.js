const get = (id) => document.getElementById(id);
const newest = Date.UTC(2026, 0, 1, 23);
let revision = 0;
function samples() {
  const a = [8, 13, 16, 19, 14, 9, 16, 21, 14, 16, 10, 7, 9, 12, 8, 6, 3, 0, 0, 4, 6, 4, 2, 5];
  const b = [5, 6, 9, 10, 8, 4, 8, 11, 8, 5, 4, 3, 3, 6, 5, 2, 1, 0, 0, 2, 4, 2, 2, 1];
  const tasks = [a, b].map((list, k) =>
    list.map((total, i) => ({
      total: total + (!i && !k ? revision : 0),
      failed: i === 0 ? 2 - k : [3, 7, 10, 15, 20].includes(i) ? k + 1 : 0,
    })),
  );
  return volume(
    tasks.slice(get('include').checked ? 0 : 1),
    newest,
    a.map((_, i) => i !== 18),
  );
}
function summary(series) {
  const values = series[0].points.map(({ x, y }, i) => ({
    x,
    y: y === null ? null : y + series[1].points[i].y,
  }));
  const diff = values.at(-1).y - values.at(-2).y;
  get('change').textContent = (diff > 0 ? '+' : '') + diff + ' frente a la hora anterior';
  get('total').textContent = values.reduce((n, p) => n + p.y, 0);
  get('failures').textContent = series[1].points.reduce((n, p) => n + p.y, 0);
  return [{ id: 'total', label: 'Total', tone: 'success', points: values }];
}
function inspect(chart, runs = false) {
  chart.on('select', ({ x, seriesId, y, failed }) => {
    get('selected').textContent = runs
      ? 'Ejecución ' + x
      : new Date(x).toISOString().slice(11, 16) + ' UTC';
    get('status').textContent = runs
      ? failed
        ? 'Fallo'
        : 'Completada'
      : seriesId === 'ok'
        ? 'Éxitos'
        : 'Fallos';
    get('result').textContent = y === null ? 'Sin cobertura' : y + (runs ? ' ms' : ' señales');
    get('dialog').showModal();
  });
}
if (window.CatCharts) {
  const options = { locale: 'es', timeZone: 'UTC', x: { type: 'time', intervalMs: 3600000 } };
  const series = samples();
  const bars = CatCharts.create('#bars', {
    ...options,
    stacked: true,
    label: 'Señales por hora · UTC',
    series,
  });
  inspect(bars);

  const spark = CatCharts.create('#spark', {
    ...options,
    type: 'spark',
    label: 'Volumen',
    series: summary(series),
  });
  let limit = 24;
  function durations() {
    return [
      {
        id: 'duration',
        label: 'Duración',
        points: Array.from({ length: 36 }, (_, i) => ({
          x: String(i + 1),
          y: [5, 16, 30].includes(i)
            ? 620 + i
            : Math.round(278 + 92 * Math.sin(i * 1.14) + i * 2 + (i === 35 ? revision : 0)),
          failed: [5, 16, 30].includes(i),
        })).slice(-limit),
      },
    ];
  }
  const runs = CatCharts.create('#runs', {
    type: 'area',
    locale: 'es',
    threshold: 500,
    label: 'Duración por ejecución',
    y: { unit: 'ms' },
    series: durations(),
  });
  inspect(runs, true);
  const buttons = document.querySelectorAll('.cat-segments button');
  for (const button of buttons)
    button.onclick = () => {
      limit = Number(button.textContent);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      runs.update({ series: durations() });
    };
  function refresh() {
    const fresh = samples();
    bars.update({ series: fresh });
    spark.update({ series: summary(fresh) });
    runs.update({ series: durations() });
  }
  get('refresh').onclick = () => {
    revision++;
    get('updated').textContent = 'Lectura ' + (revision + 1) + ' · 23:00 UTC';
    refresh();
  };
  get('include').onchange = refresh;
  get('theme').onclick = () => {
    const light = document.documentElement.dataset.catTheme === 'light';
    document.documentElement.dataset.catTheme = light ? 'dark' : 'light';
    get('theme').textContent = light ? 'Tema claro' : 'Tema oscuro';
  };
}
