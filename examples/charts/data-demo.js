const get = (id) => document.getElementById(id);
const orders = document.body.dataset.mode === 'orders';
const end = Date.UTC(2027, 0, 2);
const states = orders
  ? ['Entregado', 'Devuelto', 'Pendiente', 'Sin datos']
  : ['Correcta', 'Fallida', 'En pausa', 'Sin datos'];
const tones = ['success', 'danger', 'paused', 'unknown'];
const format = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const rows = Array.from({ length: 36 }, (_, index) => {
  const instant = end - 86400000 + index * 2400000 + (index % 3) * 120000;
  const time = format.format(instant);
  const state = [2, 7, 13, 16, 24, 32].includes(index)
    ? 1
    : [6, 14, 25, 33].includes(index)
      ? 2
      : [9, 28].includes(index)
        ? 3
        : 0;
  const id = (orders ? 'P-' : 'JOB-') + (2070 + index);
  const title = orders ? id : ['Backup', 'Indexación', 'Informes'][index % 3];
  const amount =
    state === 3 ? null : orders ? 24 + ((index * 37) % 140) : 120 + ((index * 173) % 680);
  return {
    instant,
    id,
    title,
    time,
    tone: tones[state],
    state: states[state],
    amount,
    label: time + ' · ' + title + ' · ' + states[state],
  };
});
const locale = 'es-ES';
const unit = orders ? '€' : 'ms';
const mix = CatChartsData.distribution('#mix', {
  locale,
  label: orders ? 'pedidos' : 'ejecuciones',
});
const strip = CatChartsData.history('#strip', {
  locale,
  label: 'Historial',
  onSelect: (item) => {
    get('name').textContent = item.id;
    get('info').textContent =
      item.label + ' · ' + (item.amount === null ? '—' : item.amount + ' ' + unit);
    get('detail').showModal();
  },
});
const records = CatChartsData.table('#records', {
  locale,
  label: orders ? 'Pedidos de tienda' : 'Ejecuciones programadas',
  pageSize: 5,
  columns: [
    { key: 'title', label: orders ? 'Pedido' : 'Tarea' },
    { key: 'time', label: 'Hora UTC' },
    { key: 'state', label: 'Estado' },
    { key: 'amount', label: orders ? 'Importe (€)' : 'Duración (ms)', numeric: true },
  ],
});
function filter({ start, end }) {
  const matching = rows.filter((v) => v.instant >= start && v.instant < end);
  mix.update(
    tones.map((tone, i) => ({
      tone,
      id: tone,
      label: states[i],
      value: matching.filter((item) => item.tone === tone).length,
    })),
  );
  strip.update(matching);
  records.update(matching);
  get('count').textContent = matching.length;
  get('period').textContent =
    new Date(start).toISOString().slice(0, 16).replace('T', ' ') +
    ' → ' +
    new Date(end).toISOString().slice(0, 16).replace('T', ' ') +
    ' UTC';
  get('range').textContent = matching.length + ' de 36 registros';
}
CatChartsData.interval('#periods', { locale, label: 'Intervalo', end, onChange: filter });
filter({ start: end - 86400000, end });
get('theme').onclick = () => {
  const light = document.documentElement.dataset.catTheme === 'light';
  document.documentElement.dataset.catTheme = light ? 'dark' : 'light';
  get('theme').textContent = light ? 'Tema claro' : 'Tema oscuro';
};
