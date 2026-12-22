# CatCSS · Roadmap

[English](#english) · [Español](#español)

## English

### Available in 2.1

- Build a dashboard with panels, metrics, tables and timelines. Try the [Nido demo](https://catcss.org/examples/templates/dashboard.html).
- Use switches, grouped fields, dropdowns and dismissible notifications. See the [changelog](CHANGELOG.md).
- [Bilingual guides](https://catcss.org/docs/index.html), [Studio](https://catcss.org/?studio) and [templates](https://catcss.org/docs/templates.html) live in the website repository.

### Proposed next steps

1. **Controls and focus.** Extend the button focus and forced-color checks to forms, navigation and dialogs with keyboard and screen reader users. Test custom backgrounds too. Record unresolved manual checks separately.
2. **An optimizer for consumers.** The current repository script scans literal classes and prunes the utilities layer. It is absent from the npm package. Publish an optional CLI with an explicit input, output and keep list. Prove it works in a clean project without cloning this repository. Compare gzip size and screenshots for a form and a dashboard. Preserve all component styles and dynamically selected classes listed by the user.
3. **One source for tooling.** Generate a versioned list of classes, variants and tokens from the release. Consume it in Studio and the docs before building a VS Code extension. Fail tests on stale suggestions. Share the optimizer instead of maintaining two implementations.
4. **Dynamic interfaces.** Accordion and tab initialization currently runs on DOMContentLoaded. Design an explicit, repeatable initialization API for inserted content. Verify two initializations produce one action per click. Test an HTML page, Astro navigation and one Vue or React example before promising support.

### Product validation

Build an accessible projects list with filtering, pagination, empty states and a form, starting with semantic HTML. Use it to decide which table and pagination patterns need public classes. Ask a beginner and a backend developer to try the same task without Studio. Track time to first working page and points of confusion. Keep native HTML usable without optional scripts.

## Español

### Disponible en 2.1

- Crea un panel con métricas, tablas y cronologías. Prueba la [demo de Nido](https://catcss.org/examples/templates/dashboard-es.html).
- Usa interruptores, campos agrupados, desplegables y avisos que se pueden cerrar. Consulta el [changelog](CHANGELOG.md).
- Las [guías bilingües](https://catcss.org/docs/es.html), [Studio](https://catcss.org/es/?studio) y las [plantillas](https://catcss.org/docs/templates-es.html) están en el repositorio de la web.

### Próximos pasos propuestos

1. **Controles y foco.** Ampliar las pruebas de foco y colores forzados de los botones a formularios, navegación y diálogos con personas que usen teclado y lectores de pantalla. Probar fondos personalizados y registrar las comprobaciones manuales pendientes.
2. **Optimizador instalable.** El script actual detecta clases literales y recorta la capa de utilidades. El paquete npm no lo incluye. Publicar una herramienta opcional con entrada, salida y lista de clases que conservar. Probarla en un proyecto limpio sin clonar el repositorio. Comparar peso gzip y capturas de un formulario y un panel. Conservar los componentes y las clases dinámicas que indique el usuario.
3. **Una fuente común para las herramientas.** Generar con cada versión un catálogo de clases, variantes y variables. Usarlo en Studio y las guías antes de desarrollar una extensión para VS Code. Detectar sugerencias obsoletas en las pruebas y compartir el optimizador entre los dos repositorios.
4. **Interfaces dinámicas.** El acordeón y las pestañas se inicializan en DOMContentLoaded. Diseñar una función que permita activar contenido insertado después. Al ejecutarla dos veces, cada clic debe producir una sola acción. Validar HTML, navegación en Astro y un ejemplo con Vue o React antes de anunciar compatibilidad.

### Validación del producto

Construir una lista de proyectos con filtros, paginación, estados vacíos y un formulario. Partir de HTML semántico y decidir con ese ejemplo qué patrones de tabla y paginación merecen clases públicas. Pedir a una persona principiante y a otra especializada en backend que hagan la misma tarea sin Studio. Registrar el tiempo hasta la primera página funcional y los pasos que generan dudas. Mantener el HTML nativo utilizable sin los scripts opcionales.
