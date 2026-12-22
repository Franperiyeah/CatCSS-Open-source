# CatCSS changelog

[English](#english) · [Español](#español)

## English

### Unreleased

- Increase alert dismiss targets and provide a Spanish fallback label for toast controls.

- Respect the hidden attribute on empty states.

- Prevent transient low contrast when form buttons become enabled.

- Added dashboard layouts, navigation, statistics, status labels and activity timelines.

- Added dismissible notifications, busy buttons, skeletons, empty states and large progress bars.

- Added native dropdowns with keyboard shortcuts and grouped actions.

- Added scrollable tables with compact rows, stripes, numeric alignment and row highlighting.

- Added field groups, native date and file controls, choice labels and checkbox switches.

- Restore visible keyboard focus for .btn on default surfaces in both themes. Override --cat-btn-focus-ring on custom backgrounds. Disabled primary and secondary buttons no longer use hover colors. Prefer native disabled. The aria-disabled attribute alone does not prevent activation.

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

### Sin publicar

- Amplía el botón de cierre de las alertas y añade una etiqueta de cierre en español para los avisos.

- Respeta el atributo hidden en los estados vacíos.

- Evita la pérdida temporal de contraste al activar botones en formularios.

- Paneles adaptables, navegación, estadísticas, indicadores de estado y cronologías.

- Notificaciones, botones en espera, esqueletos, estados vacíos y barras de progreso grandes.

- Desplegables nativos con atajos de teclado y acciones agrupadas.

- Tablas con desplazamiento horizontal, filas compactas, bandas, alineación numérica y resaltado.

- Nuevos grupos de campos, controles de fecha y archivo, etiquetas de selección e interruptores.

- El foco de teclado de .btn vuelve a distinguirse sobre los fondos predeterminados en ambos temas. En fondos personalizados puedes cambiar --cat-btn-focus-ring. Los botones primarios y secundarios desactivados conservan su color al pasar el puntero. Usa disabled cuando sea posible. El atributo aria-disabled por sí solo no impide la activación.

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
