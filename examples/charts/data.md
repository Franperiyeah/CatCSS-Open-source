# CatCharts Data · C

Experimental framework module. Build locally with `npm run build`. Open `examples/charts/data.html` for scheduled jobs or `orders.html` for shop orders. Both use 36 synthetic records and UTC. Copy the following into a file alongside these examples.

Módulo experimental del framework. Compila con `npm run build`. Abre `examples/charts/data.html` para tareas programadas u `orders.html` para pedidos. Ambos usan 36 registros ficticios y UTC. Para empezar, guarda este ejemplo junto a esas páginas.

```html
<link rel="stylesheet" href="../../dist/catcss.min.css" />
<link rel="stylesheet" href="../../dist/catcharts-data.css" />
<div id="summary">8 delivered, 2 pending</div>
<script src="../../dist/catcharts-data.js"></script>
<script>
  const summary = CatChartsData.distribution('#summary', {
    label: 'Orders',
    locale: 'en',
    items: [
      { id: 'sent', label: 'Delivered', value: 8, tone: 'success' },
      { id: 'open', label: 'Pending', value: 2, tone: 'paused' },
    ],
  });
</script>
```

## Integration

Use the classic script above or named exports from `dist/catcharts-data.mjs`. Each view takes a dedicated host and options with a label. Use `update(items)` to replace data and `destroy()` to restore the initial content.

- `history` expects unique string IDs, labels and tones in chronological order. Each mark represents an event, regardless of elapsed time. Include status and time in each label. Arrow keys, Home and End move the selection. Enter or Space triggers `onSelect(item)`.
- `distribution` divides each finite nonnegative value by the sum of all categories. A zero total gives an empty state. Use distinct IDs and explicit labels.
- `table` accepts rows, `columns` with a key and label, and `pageSize`. Set `numeric: true` for numeric fields. Null values sort last. Pagination and sorting run locally.
- `interval` takes an end timestamp in milliseconds and an array of preset durations in hours. Initialize your data for the last preset yourself. On change, filter once using `start <= timestamp && timestamp < end` and update all views. `update()` resets the control silently.

## Integración

Usa el script clásico o las funciones de `dist/catcharts-data.mjs`. Reserva un contenedor para cada vista. Indica `label` y `locale: 'es'`. Sustituye los datos con `update(items)` y recupera el contenido inicial con `destroy()`.

- `history` recibe eventos ordenados del más antiguo al más reciente con identificadores de texto únicos. Las marcas representan eventos y tienen el mismo ancho aunque el tiempo entre ellos varíe. Incluye hora y estado en cada etiqueta. Usa flechas, Inicio y Fin para explorar e Intro o espacio para activar `onSelect(item)`.
- `distribution` calcula porcentajes sobre la suma de las categorías. Usa valores finitos sin negativos. Si suman cero, muestra el estado vacío.
- `table` recibe filas, columnas con `key` y `label` y un tamaño de página `pageSize`. Usa `numeric: true` para números. Los valores ausentes quedan al final. La paginación y la ordenación son locales.
- `interval` recibe `end` en milisegundos y `hours` en horas. Carga inicialmente el último intervalo. En `onChange` filtra una vez incluyendo el inicio y excluyendo el final. Actualiza las tres vistas con el mismo conjunto. `update()` restablece el selector sin emitir cambios.

Tones / tonos disponibles · `success`, `danger`, `paused`, `unknown`, `info`. See / consulta `data-demo.js`.
