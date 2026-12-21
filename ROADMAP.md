# CatCSS 2.1

[English](#english) · [Español](#español)

## English

**Proposal for discussion.** Help a developer go from plain HTML to a themed, keyboard-friendly interface without requiring a build step. Keep the existing 2.0 imports and class names working. The optional tools below should help larger projects ship less CSS.

### What 2.0 already ships

- Full CSS, core, utilities and optional JavaScript. The published full minified CSS weighs 11,927 bytes with Node's default gzip settings.
- Fifteen component stylesheets, four responsive breakpoints and five state variants for selected utilities. The project already has a shadow scale and light and dark themes.
- [Bilingual guides](https://catcss-one.vercel.app/docs/index.html), [Studio](https://catcss-one.vercel.app/?studio) and [templates](https://catcss-one.vercel.app/docs/templates.html) live in the website repository.

### Release priorities

1. **Controls and focus.** Start with primary and secondary buttons. Check focus against the surrounding surface, disabled behavior and forced colors. Then review forms, navigation and dialogs with keyboard and screen reader users. Test custom backgrounds too. Record unresolved manual checks separately.
2. **An optimizer for consumers.** The current repository script scans literal classes and prunes the utilities layer. It is absent from the npm package. Publish an optional CLI with an explicit input, output and keep list. Prove it works in a clean project without cloning this repository. Compare gzip size and screenshots for a form and a dashboard. Preserve all component styles and dynamically selected classes listed by the user.
3. **One source for tooling.** Generate a versioned list of classes, variants and tokens from the release. Consume it in Studio and the docs before building a VS Code extension. Fail tests on stale suggestions. Share the optimizer instead of maintaining two implementations.
4. **Dynamic interfaces.** Accordion and tab initialization currently runs on DOMContentLoaded. Design an explicit, repeatable initialization API for inserted content. Verify two initializations produce one action per click. Test an HTML page, Astro navigation and one Vue or React example before promising support.

### Product validation

Build an accessible projects list with filtering, pagination, empty states and a form, starting with semantic HTML. Use it to decide which table and pagination patterns need public classes. Ask a beginner and a backend developer to try the same task without Studio. Track time to first working page and points of confusion. Keep native HTML usable without optional scripts.

## Español

**Propuesta para debatir.** Que una persona pueda pasar de HTML a una interfaz personalizada y manejable con teclado sin configurar una compilación. Conservaremos las importaciones y clases de 2.0. Las herramientas de optimización serán opcionales.

### Qué incluye ya la versión 2.0

- CSS completo, base, utilidades y JavaScript opcional. El CSS completo minificado de la versión publicada ocupa 11.927 bytes con la configuración predeterminada de gzip en Node.
- Quince hojas de componentes, cuatro puntos de ruptura y cinco variantes de estado para una selección de utilidades. Ya existen una escala de sombras y temas claro y oscuro.
- Las [guías bilingües](https://catcss-one.vercel.app/docs/es.html), [Studio](https://catcss-one.vercel.app/es/?studio) y las [plantillas](https://catcss-one.vercel.app/docs/templates-es.html) están en el repositorio de la web.

### Prioridades de la versión

1. **Controles y foco.** Empezar por los botones primarios y secundarios. Comprobar el foco sobre la superficie que rodea al control, el estado desactivado y los colores forzados. Después revisar formularios, navegación y diálogos con personas que usen teclado y lectores de pantalla. Probar fondos personalizados y registrar las comprobaciones manuales pendientes.
2. **Optimizador instalable.** El script actual detecta clases literales y recorta la capa de utilidades. El paquete npm no lo incluye. Publicar una herramienta opcional con entrada, salida y lista de clases que conservar. Probarla en un proyecto limpio sin clonar el repositorio. Comparar peso gzip y capturas de un formulario y un panel. Conservar los componentes y las clases dinámicas que indique el usuario.
3. **Una fuente común para las herramientas.** Generar con cada versión un catálogo de clases, variantes y variables. Usarlo en Studio y las guías antes de desarrollar una extensión para VS Code. Detectar sugerencias obsoletas en las pruebas y compartir el optimizador entre los dos repositorios.
4. **Interfaces dinámicas.** El acordeón y las pestañas se inicializan en DOMContentLoaded. Diseñar una función que permita activar contenido insertado después. Al ejecutarla dos veces, cada clic debe producir una sola acción. Validar HTML, navegación en Astro y un ejemplo con Vue o React antes de anunciar compatibilidad.

### Validación del producto

Construir una lista de proyectos con filtros, paginación, estados vacíos y un formulario. Partir de HTML semántico y decidir con ese ejemplo qué patrones de tabla y paginación merecen clases públicas. Pedir a una persona principiante y a otra especializada en backend que hagan la misma tarea sin Studio. Registrar el tiempo hasta la primera página funcional y los pasos que generan dudas. Mantener el HTML nativo utilizable sin los scripts opcionales.
