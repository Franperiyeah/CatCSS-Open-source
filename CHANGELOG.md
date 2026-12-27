# CatCSS changelog

[English](#english) · [Español](#español)

## English

### 2.2.0

- Adaptive Grid and Flexbox layouts, container queries and state variants.
- Scoped themes, six brand palettes, explicit form styling and application-controlled tabs.
- Native drawers, popovers, console controls and print utilities.
- CLI with optional component selection, dynamic class retention and incremental watch.

### 2.1.0

#### New components

- Build project dashboards with a responsive sidebar, metric cards, status labels, pagination and an activity timeline.
- Group native fields with labels and help text. Use checkbox switches, date inputs and file pickers.
- Wrap tables in a named scroll region and combine compact rows, stripes, numeric alignment and row highlighting.
- Use native dropdowns with optional keyboard navigation, automatic placement and Escape handling.
- Show dismissible notifications, busy buttons, skeletons, empty states and large progress bars.

#### Behavior and accessibility

- Preserve contrast when enabling form buttons. Disabled buttons keep their colors on hover. Use `--cat-btn-focus-ring` on custom surfaces.
- Respect `hidden` on empty states. Increase alert dismiss targets and provide a Spanish fallback for notification labels.

#### Upgrade from 2.0.0

Keep existing imports. Update CSS and JavaScript together. Check custom overrides for form buttons and close controls. If you optimize CSS, regenerate it from your current templates.

### 2.0.0

The CSS and JavaScript bundles are unchanged from 2.0.0-beta.1. See the README for migration steps from 1.1.0.

### 2.0.0-beta.1

- Added separate core, utilities and full CSS bundles, design tokens and theme support.
- Moved guides, Studio, examples and their tests to CatCSS Website.
- Added keyboard navigation for tabs, independent accordion groups, dismissible alerts and native dialog controls.
- Added browser tests, automated accessibility scans and contribution guides.
- Reorganized source paths under `src/css/` and `src/js/`. Check direct imports before migrating.

### 1.1.0 · 2024-12-07

Added the badge component. The [legacy snapshot](https://github.com/Franperiyeah/CatCSS-Open-source/tree/1723a4e7aef09bf86172dcf24ce9eaed74a051de) preserves the earlier source layout.

### 1.0.0 · 2024-12-07

Initial release of this project on npm.

## Español

### 2.2.0

- Diseños adaptables con Grid, Flexbox, consultas de contenedor y variantes de estado.
- Temas anidados, seis paletas, formularios explícitos y pestañas controladas por la aplicación.
- Paneles laterales, popovers, controles de consola y utilidades de impresión.
- CLI con selección de componentes, conservación de clases dinámicas y seguimiento incremental.

### 2.1.0

#### Componentes nuevos

- Crea paneles con navegación lateral adaptable, métricas, estados, paginación y cronología.
- Agrupa los campos nativos con sus etiquetas y ayudas. Añade interruptores, fechas y selectores de archivos.
- Coloca las tablas en una región desplazable con nombre y combina filas compactas, bandas, alineación numérica y resaltado.
- Usa desplegables nativos con navegación por teclado opcional, posición automática y cierre con Escape.
- Muestra notificaciones, botones en espera, esqueletos, estados vacíos y barras de progreso grandes.

#### Comportamiento y accesibilidad

- Los botones mantienen el contraste al activarse y conservan sus colores cuando están deshabilitados y reciben el puntero. Usa `--cat-btn-focus-ring` sobre fondos personalizados.
- Los estados vacíos respetan `hidden`. Se amplía la zona de cierre de las alertas y se añade una etiqueta en español para cerrar notificaciones.

#### Actualización desde 2.0.0

Conserva las importaciones. Actualiza el CSS y el JavaScript juntos. Revisa los estilos personalizados de botones de formulario y controles de cierre. Si optimizas el CSS, vuelve a generarlo con las plantillas actuales.

### 2.0.0

El CSS y JavaScript compilados son idénticos a los de 2.0.0-beta.1. Consulta los pasos de migración desde 1.1.0 en el README.

### 2.0.0-beta.1

- Distribuciones de estilos base, utilidades y CSS completo, variables de diseño y temas.
- Traslado de las guías, Studio, los ejemplos y sus pruebas a CatCSS Website.
- Navegación con teclado en pestañas, acordeones independientes, alertas descartables y controles para diálogos nativos.
- Pruebas de navegador, análisis automáticos de accesibilidad y guías de colaboración.
- Reorganización de los archivos fuente en `src/css/` y `src/js/`. Revisa las importaciones directas antes de migrar.

### 1.1.0 · 2024-12-07

Se añadió el componente de insignias. La [versión anterior](https://github.com/Franperiyeah/CatCSS-Open-source/tree/1723a4e7aef09bf86172dcf24ce9eaed74a051de) conserva la estructura original.

### 1.0.0 · 2024-12-07

Primera versión de este proyecto publicada en npm.
