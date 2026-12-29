# CatCharts A+B · Experimental

Base: CatCSS 2.2.0, commit `f88fc7e` plus this patch. These assets are **not in the published 2.2.0**. No separate npm package. All examples use synthetic data. Open [basic.html](basic.html) or [index.html](index.html) after building. Neither requires a server.

## English · Step by step

1. Copy the three files below from your local build. Load the base CSS first, then the optional stylesheet. Adjust paths to match your page.
2. Keep the title, summary and a real table in the HTML. The mount replaces only the contents of the target and restores them on destruction. See the complete table in `basic.html`.
3. Add the classic script below the markup. Give every series a stable ID and every point a unique time or category. Use numbers, not formatted strings.
4. Tab to the plot. Left and right explore intervals, up and down switch visible series. Home and End reach the boundaries. Enter or Space selects. Escape dismisses the tooltip. Use the legend buttons and the data table without a pointer.

```html
<link rel="stylesheet" href="./dist/catcss.min.css" />
<link rel="stylesheet" href="./dist/catcharts.css" />
<figure>
  <figcaption>Orders by channel · 12 in total</figcaption>
  <div id="orders"><p>Shop 8, web 4.</p></div>
</figure>
<script src="./dist/catcharts.js"></script>
<script>
  if (window.CatCharts) {
    const orders = CatCharts.create('#orders', {
      label: 'Orders by channel',
      type: 'bar',
      series: [
        {
          id: 'orders',
          label: 'Orders',
          points: [
            { x: 'Shop', y: 8 },
            { x: 'Web', y: 4 },
          ],
        },
      ],
    });
  }
</script>
```

## English · Technical reference

Import `create` from `catcss/dist/catcharts.mjs` with a bundler or use `window.CatCharts.create` in a classic page. Choose one. Include `catcss/dist/catcharts.css` separately **after** the full framework stylesheet. The optional module is outside the utility optimizer. In selective builds keep the table module and all modules used by your own markup. The advanced demo uses the full stylesheet. No changes to `CatCSS.init` or global CSS entry points.

- `create(elementOrSelector, options)` requires an existing empty or fallback host, a label and a series array. A second mount on the same host fails. Use `type: 'bar' | 'line' | 'area' | 'spark'`. Only bars support `stacked: true`. A spark is decorative and requires equivalent text nearby. The optional horizontal `threshold` expands the scale. Explain it in the caption.
- Series are `{id,label,tone?,points:[{x,y,failed?}]}`. Use `success` or `danger` for semantic colors, otherwise four repeating categorical colors. Failure markers on lines and areas are triangles. Unsupported numeric values, duplicate IDs and repeated keys within one series throw. Input arrays remain intact. Missing values are gaps, including missing series keys. Zero is observed. Positive and negative bars stack separately from zero.
- `x.type` defaults to `category` with string keys in first-seen order across series. `time` sorts UTC milliseconds. Optional positive integer `x.intervalMs` fills aligned gaps from the first to the last sample, capped at 100,000 slots. Supply explicit null endpoints for missing outer intervals. Irregular time samples keep elapsed spacing. Use `timeZone` (UTC by default) and `locale` (English by default). Detail shows date, local time and UTC offset across DST. Axis labels are abbreviated. Values use Intl with up to three fractional digits. `y.unit` appends a suffix except for `count`. The zero-inclusive scale is automatic. No custom bounds.
- `update({series, threshold, message})` accepts any subset. The whole series array is replaced. Matching keys retain selection and matching IDs retain visibility. Hidden series leave both the scale and table. Use `message` for loading or errors and clear it with an empty string. An empty array shows the empty state. Recreate the chart to change other options. Tables show 50 rows per page. Narrow line plots retain endpoints, failures, minima and maxima per horizontal pixel. The table keeps original observations.
- `on('select', fn)` returns an unsubscribe function. Payload: `{seriesId, x, y, failed}`. Hover and arrows only explore. Pointer activation and Enter select. Use `resize()` after revealing hidden panels. `destroy()` disconnects observers, aborts listeners and restores the fallback. Repeated destruction is safe.
- Local variables on a scoped selector such as `#orders .cat-chart` include `--cat-chart-grid`, `--cat-chart-axis`, `--cat-chart-height`, `--cat-chart-success`, `--cat-chart-danger` and `--cat-chart-series-1` through `-4`. Test contrast in each theme. No motion is required.

## Español · Paso a paso

1. Abre `basic.html` para ver dos horas con 18 señales y 4 fallos. Si falla el JS queda la tabla. Para tu página carga primero el CSS de CatCSS y después `dist/catcharts.css`. Copia el ejemplo de arriba y cambia los pedidos por tus valores.
2. Pon el título, la unidad y un resumen junto al gráfico. Dale un ID único al destino. Carga `dist/catcharts.js` al final. No necesitas instalar una librería de iconos ni iniciar CatCSS.
3. Abre `index.html`. Pulsa Tab hasta el gráfico de barras. Pulsa Fin, flecha abajo e Intro para ver los 3 fallos del último intervalo. Escape devuelve el foco. Abre «Ver datos», comprueba 10 éxitos y 3 fallos y desactiva «Incluir copias». Quedan 4 éxitos y 1 fallo.
4. Cambia el tema y actualiza. El punto sigue seleccionado. Si el usuario activa un botón, el foco permanece en ese botón. Una actualización de datos en segundo plano no roba el foco de la gráfica. En duraciones prueba 12, 24 y 36 ejecuciones.

## Español · Referencia técnica

- Usa `CatCharts.create(destino, opciones)` o la exportación ESM `create`, una sola vez por destino. Importa siempre la hoja opcional por separado después del CSS normal u optimizado. Conserva `table` y los módulos que use la aplicación cuando filtres componentes. La demo avanzada utiliza CatCSS completo.
- Tipos `bar`, `line`, `area` y `spark`. Solo las barras admiten `stacked`. La minigráfica es decorativa. El umbral `threshold` se incluye en el dominio. La escala incluye cero y separa pilas positivas y negativas. Documenta el umbral junto al título. Las líneas usan segmentos rectos y los triángulos marcan `failed: true`.
- `series` contiene objetos con `id`, `label`, `tone` opcional y `points`. Usa `x` de cadena para categorías por orden de aparición o milisegundos UTC con `x.type: 'time'`. Se rechazan identificadores y claves duplicadas dentro de su ámbito, NaN e infinitos. No se mutan los originales. `null` es desconocido, `0` es una observación. En intervalos regulares usa `intervalMs` y extremos explícitos. Máximo 100.000 intervalos generados. Las series temporales se ordenan. `locale` y `timeZone` gobiernan Intl. El detalle conserva el desfase horario al cambiar de hora. `y.unit` es el sufijo salvo `count`. Hasta tres decimales en pantalla.
- `update` admite solo `series`, `threshold` y `message`. Sustituye el conjunto de series y conserva las claves y visibilidad válidas. Las ocultas dejan de contar para la escala y la tabla. Para carga o error usa un mensaje y límpialo con una cadena vacía. Para ausencia de datos usa `series: []`. La tabla pagina de 50 en 50. El dibujo de líneas densas conserva extremos y fallos, sin reducir los datos de la tabla.
- Flechas horizontales, Inicio y Fin cambian el intervalo. Las verticales cambian la serie. Intro, Espacio, clic o toque seleccionan. Escape oculta la ayuda. La aplicación decide si abre un detalle. Usa `resize()` al mostrar un panel oculto y `destroy()` al desmontar. Ajusta las variables locales indicadas en la referencia inglesa dentro de cada figura.

## Integración de Pulse

Usa el paquete local compilado con este parche. En un proyecto con bundler, las importaciones y el ciclo de vida son los siguientes. Adapta `volume` desde `examples/charts/volume.js` al formato de tus tareas. Es un adaptador de ejemplo del consumidor.

```js
import 'catcss/dist/catcss.min.css';
import 'catcss/dist/catcharts.css';
import { create } from 'catcss/dist/catcharts.mjs';

export function mountSignals(host, initial, openDetail) {
  const chart = create(host, {
    type: 'bar',
    stacked: true,
    label: 'Señales por hora · UTC',
    locale: 'es-ES',
    timeZone: 'UTC',
    x: { type: 'time', intervalMs: 3600000 },
    y: { unit: 'count' },
    series: initial,
  });
  const unsubscribe = chart.on('select', ({ seriesId, x, y, failed }) => {
    openDetail({ seriesId, x, y, failed });
  });
  return {
    refresh(series) {
      chart.update({ series });
    },
    reveal() {
      chart.resize();
    },
    unmount() {
      unsubscribe();
      chart.destroy();
    },
  };
}
```

Entrega 24 ventanas de una hora. En `volume(tareasIncluidas, inicioMasRecienteUTC, cobertura)` el índice 0 es el tramo más reciente. Desde 23 hasta 0, suma `total - failed` y `failed` por separado. Una ventana cubierta sin eventos aporta cero. Sin cobertura usa null en ambas series. Ante un error de consulta muestra un aviso y evita reemplazar el último dato válido por ceros. No interpretes 36 eventos como 36 horas. No calcules disponibilidad ni duración a partir de pings. No incluyas secretos ni credenciales.

Usa el mismo nodo en cada refresco, sin reemplazar el contenedor padre. El identificador de serie y el instante estable mantienen la posición aunque cambie la ventana. Abre el diálogo nativo desde la aplicación y ciérralo con Escape. El gráfico no programa sondeos. Las duraciones de esta demo son ficticias e independientes del volumen.
