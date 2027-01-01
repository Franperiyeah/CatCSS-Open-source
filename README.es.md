<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/main/branding/logos/catcss-dark.svg"><img src="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/main/branding/logos/catcss.svg" width="320" alt="CatCSS"></picture></h1>

<p align="center"><strong>Fácil para empezar. Potente para crecer.</strong></p>

<p align="center">De un componente HTML a un panel completo.</p>

[English](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/README.md) · **Español** · [Identidad visual](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/branding/README.md) · [npm](https://www.npmjs.com/package/catcss) · [Comunicar un problema](https://github.com/Franperiyeah/CatCSS-Open-source/issues)

<p align="center">
<a href="https://www.npmjs.com/package/catcss"><img alt="CatCSS on npm" src="https://img.shields.io/npm/v/catcss?color=006354"></a>
<a href="https://www.npmjs.com/package/catcss"><img alt="Descargas mensuales en npm" src="https://img.shields.io/npm/dm/catcss?color=006354"></a>
<a href="https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-006354"></a>
</p>

[Documentación](https://catcss.org/docs/es.html) · [Web](https://catcss.org/es/) · [Abrir Studio](https://catcss.org/es/?studio) · [Plantillas](https://catcss.org/docs/templates-es.html)

CatCSS es un framework CSS modular para HTML. Empieza con un componente prediseñado, organiza la página con utilidades adaptables y personaliza el tema con variables CSS. Añade JavaScript cuando necesites controles interactivos.

## Prueba Nido, un panel para estudios creativos

[![Panel de Nido con tres proyectos activos, lista de tareas y actividad semanal](https://catcss.org/docs/assets/nido/dashboard-es.jpg)](https://catcss.org/examples/templates/dashboard-es.html)

[Abrir el panel](https://catcss.org/examples/templates/dashboard-es.html) y marca una tarea como completada. La demo combina paneles y barras de progreso de CatCSS con ilustraciones, estilos propios y gestión local de tareas.

[Portada](https://catcss.org/examples/templates/landing-es.html) · [Inicio de sesión](https://catcss.org/examples/templates/login-es.html) · [Planes](https://catcss.org/examples/templates/pricing-es.html) · [Ajustes](https://catcss.org/examples/templates/settings-es.html)

## Diseños adaptables

Usa CSS y JavaScript de la misma versión.

```html
<section class="cat-grid cat-cols-1 md:cat-cols-2 lg:cat-cols-3 cat-gap-4">
  <article class="cat-card">Costa Brava</article>
  <article class="cat-card">Forma Studio</article>
  <article class="cat-card">Orbit</article>
</section>
```

Define de 1 a 12 columnas con `cat-cols-N` y agrúpalas con `cat-span-N` o `cat-span-full`. Para distribuirlas según el espacio disponible, usa `cat-auto-grid` y ajusta `--cat-grid-min` en el contenedor (16rem por defecto). El espaciado numérico multiplica `--cat-space-unit` (0.25rem) por 1, 2, 3, 4, 6, 8, 12 o 16.

- **Proyectos existentes.** Se conservan las clases anteriores. Botones, tarjetas, acordeones, pestañas y barras de navegación admiten el prefijo cat- en los componentes y sus elementos. Añade `data-cat-forms="explicit"` a un contenedor para aplicar los estilos de formulario solo a los que lleven `cat-form`. Excluye uno con `cat-unstyled`. Los estilos base se mantienen.
- **Contenido dinámico.** Tras insertar acordeones, grupos de pestañas o navegación completos, llama a `window.CatCSS.init(contenedor)`. Repetir la llamada sustituye los manejadores de esos componentes. Prefiere disabled nativo. El script opcional bloquea clics en botones aria-disabled con btn o cat-btn.
- **Solo CLI.** Combina un ancho y un estado compatible, en ese orden, por ejemplo `md:hover:cat-bg-primary`. Escribe el nombre completo en las plantillas o en keep. Usa la hoja optimizada para estas combinaciones.

## Novedades de la versión 2.2

- Diseños adaptables con Grid, Flexbox, consultas de contenedor y variantes de estado.
- Temas anidados, seis paletas, formularios explícitos y pestañas controladas por la aplicación.
- Paneles laterales, popovers, controles de consola y utilidades de impresión.
- CLI con selección de componentes, conservación de clases dinámicas y seguimiento incremental.

La distribución completa pesa aproximadamente 24,2 KiB con gzip. El JavaScript opcional añade 2,54 KiB.

## Instalar CatCSS 2.2

```sh
npm install --save-exact catcss@2.2.0
```

Con un empaquetador, importa la hoja de estilos una sola vez. Incluye la segunda línea para los componentes interactivos.

```js
import 'catcss/dist/catcss.css';
import 'catcss/dist/catcss.min.js';
```

### Tu primer componente

Pega este bloque en el cuerpo de una página que cargue CatCSS. Cambia las dos apariciones de 75 para actualizar el valor y la etiqueta visible. El navegador dibuja la barra sin JavaScript.

```html
<article class="cat-panel cat-p-lg">
  <h2>Costa Brava</h2>
  <label for="art">Dirección de arte · 75%</label>
  <progress id="art" class="cat-progress" max="100" value="75"></progress>
</article>
```

## Prueba la versión 2.2 en local

Clona la rama de desarrollo. Los archivos compilados ya están incluidos.

```sh
git clone --branch develop https://github.com/Franperiyeah/CatCSS-Open-source.git
cd CatCSS-Open-source
```

Guarda este ejemplo como `demo.html` en la raíz del repositorio. La tarjeta respeta el tema del sistema. Para fijar el tema, añade `data-cat-theme="dark"` o `data-cat-theme="light"` a `<html>`.

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>CatCSS</title>
    <link rel="stylesheet" href="./dist/catcss.min.css" />
  </head>
  <body>
    <main class="cat-p-lg">
      <article class="cat-panel cat-p-lg">
        <div class="cat-page-header">
          <h1>Costa Brava</h1>
          <span class="cat-status cat-positive">En curso</span>
        </div>
        <label for="project">Dirección de arte · 75%</label>
        <progress class="cat-progress cat-progress-lg" id="project" value="75" max="100">
          75%
        </progress>
      </article>
    </main>
  </body>
</html>
```

## Actualizar un proyecto existente

### Desde 2.1.0

Mantén las rutas de importación actuales y actualiza juntos los archivos CSS y JS. Si usas la CLI, empieza sin filtrar componentes. Revisa las vistas dinámicas antes de definir la lista. Utiliza `data-cat-tabs="manual"` donde tu aplicación gestione las pestañas.

### Actualizar desde 2.0.0

Conserva las rutas de importación. Si copias los archivos a mano, sustituye la hoja de estilos y el script. Vuelve a generar el CSS optimizado. Revisa el foco, los botones deshabilitados, los controles de cierre y los colores personalizados en ambos temas. Para volver temporalmente a la versión anterior, usa `npm install --save-exact catcss@2.0.0` y recupera el HTML previo.

### Migrar desde 1.1.0

La ruta `catcss/dist/catcss.css` se mantiene. Si importas archivos de origen, los estilos se han trasladado a `src/css/` y los scripts a `src/js/`. Por ejemplo, sustituye `src/components/buttons.css` por `src/css/components/button.css`. Para incluir también las variables de diseño y los temas, usa la hoja completa. Comprueba los controles interactivos con teclado y revisa ambos temas. Si necesitas mantener la versión anterior, usa `npm install catcss@1.1.0`.

## Elige una hoja de estilos

| Archivo en `dist/`         | Contenido                                                          |
| -------------------------- | ------------------------------------------------------------------ |
| `catcss.min.css`           | Core, grid de 12 columnas, componentes y utilidades adaptables     |
| `catcss-core.min.css`      | Variables de diseño, reset, tipografía, foco y temas               |
| `catcss-utilities.min.css` | Utilidades con espaciado, tipografía, bordes, sombras y movimiento |

Para los atajos de desplegables, las notificaciones, las pestañas, los acordeones y las alertas descartables, añade `<script defer src="./dist/catcss.min.js"></script>`. El paquete también incluye navegación móvil, controles para diálogos nativos y cierre de ayudas con Escape.

La documentación bilingüe, Studio, las plantillas y el playground se mantienen en [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

[Playground](https://catcss.org/examples/playground/es.html) · [Guías](https://catcss.org/docs/es.html)

## CLI de CatCSS

Desde un proyecto con CatCSS 2.2 instalado, crea la configuración una sola vez. El primer ejemplo conserva todos los componentes. El segundo selecciona módulos de forma explícita.

```sh
npx catcss init
npx catcss components
npx catcss build demo.html --keep cat-bg-success,cat-bg-danger
npx catcss build demo.html --components button,form --out dist/form.min.css
```

Usa `components` en la configuración o `--components` en la terminal. La opción de la terminal tiene prioridad. Omite la propiedad para conservar todos los módulos. Usa `[]` o `--no-components` para dejar solo la base, los temas, el layout y las utilidades utilizadas. La CLI incluye dependencias internas como las regiones de diálogo de los paneles laterales. Enumera todos los módulos que combines en tus plantillas, también los dinámicos.

```json
{ "content": ["demo.html"], "output": "dist/site.min.css", "keep": ["cat-bg-success"] }
```

### Actualización automática

Desde la raíz del proyecto, ejecuta el siguiente comando. Las comillas dejan que CatCSS interprete el patrón. El ejemplo incluye archivos HTML y PHP en cualquier nivel de la carpeta views.

```sh
npx catcss watch "views/**/*.{html,php}" --out dist/site.min.css
```

Usa Node 22.14 o posterior para los patrones. En un proyecto con la CLI local instalada, ejecuta `npx catcss watch`. Detén el proceso con Ctrl+C. Puedes combinar archivos, carpetas y patrones en `content`. Las rutas se resuelven desde la carpeta actual. Los argumentos de entrada sustituyen a `content`.

El monitor revisa las entradas y la configuración cada 600 ms. Limita la búsqueda a las carpetas de plantillas en proyectos grandes. Si no encuentra archivos, conserva los estilos base, los componentes y las utilidades de `keep`. El comando `build` exige al menos un archivo. Enlaza la hoja generada en lugar de la completa.

El escáner busca nombres de utilidades completos en el texto, incluso en comentarios. Si tu servidor construye nombres por partes, añade las clases finales en `keep` o en `--keep`, separadas por comas. Usa `--out` para cambiar el destino. Reserva ese archivo para la CLI porque se sustituye en cada ejecución.

## Temas por sección

Usa `data-cat-theme` en HTML o en cualquier contenedor. `auto` sigue al sistema incluso dentro de un tema fijo. Sin atributo, la raíz sigue al sistema y cada sección hereda el tema de su contenedor.

```html
<section data-cat-theme="dark">
  <form data-cat-theme="light">
    <label>Email <input type="email" /></label>
  </form>
  <aside data-cat-theme="auto">Status</aside>
</section>
```

## Paletas de marca

Aplica una paleta a toda la página o a una sección con `data-cat-brand` (`ocean`, `forest`, `violet`, `coral`, `rose`, `amber`).

```html
<section data-cat-brand="violet">
  <button class="cat-btn cat-btn-primary">OK</button>
</section>
```

Para usar tus colores, añade este CSS después de CatCSS. El primer valor corresponde al tema claro y el segundo al oscuro. Comprueba el contraste de tus colores. En navegadores sin soporte para `light-dark()` se conserva la paleta predeterminada.

```css
[data-cat-brand='custom'] {
  --cat-brand-primary: light-dark(#4338ca, #a5b4fc);
  --cat-brand-hover: light-dark(#3730a3, #c7d2fe);
  --cat-brand-on-primary: light-dark(#ffffff, #0f172a);
  --cat-brand-link: light-dark(#3730a3, #c7d2fe);
}
```

## Componentes adaptables

La cuadrícula responde al ancho del contenedor más cercano con `cat-query`. Las variantes `cq-sm:`, `cq-md:` y `cq-lg:` se activan desde 24, 40 y 56 rem respectivamente. Sin soporte para consultas de contenedor se mantiene la distribución inicial.

```html
<section class="cat-query">
  <div class="cat-grid cat-cols-1 cq-sm:cat-cols-2 cq-lg:cat-cols-3 cat-gap-4">
    <article class="cat-panel">Design</article>
    <article class="cat-panel">Review</article>
    <article class="cat-panel">Delivery</article>
  </div>
</section>
```

El ejemplo local `tests/delivery.html` utiliza la compilación de esta rama. Abre `dialog.cat-drawer` con `showModal()` y usa `cat-drawer-start` para cambiar de lado. El panel reutiliza las tres regiones de diálogo. Utiliza `popover` y `popovertarget` con `cat-popover`. El navegador se encarga del cierre. La aplicación gestiona la selección de `cat-chip` con `aria-pressed`.

## Contribuir

[Cómo contribuir](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/CONTRIBUTING.md#español) · [Código de conducta](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/CODE_OF_CONDUCT.md#español) · [Seguridad](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/SECURITY.md#español) · [Historial de cambios](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/CHANGELOG.md#español) · [Hoja de ruta](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/ROADMAP.md#español)

Prueba un componente y cuéntanos qué querías construir. Puedes [abrir una incidencia](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new/choose) o enviar una propuesta en español o inglés. Dirige los cambios a la rama `develop`.

[Comunicar un error](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=bug.yml) · [Barrera de accesibilidad](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=accessibility.yml) · [Mejorar las guías](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=docs.yml) · [Proponer una función](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=feature.yml)

Usa Node.js y npm. Edita `src/` y vuelve a generar `dist/`.

```sh
npm ci
npm run release:check
```

Prettier y Stylelint comprueban el formato y las reglas de CSS. Revisa el contraste en ambos temas y prueba la navegación con teclado. Revisa manualmente el contraste de los botones pastel.

**Licencia** · [MIT](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/LICENSE) · Fran Santaclara

## Catálogo para herramientas

Lee catcss/dist/catalog.json durante la compilación para ofrecer sugerencias y validar nombres. Comprueba schemaVersion (1) por separado de la versión del paquete.

```sh
npx catcss catalog classes cat-btn
npx catcss catalog tokens --cat-spacing-
npx catcss catalog variants
npx catcss verify cat-btn md:hover:cat-bg-primary --cat-spacing-md
```

Cada entrada de bundles enumera las clases y las declaraciones de propiedades personalizadas en orden CSS por nombre, con su selector y contexto. Los valores finales dependen de la cascada. Une cada clave de cli.points con cada nombre de cli.states mediante dos puntos para obtener las variantes bajo demanda. La CLI busca en todos los módulos, incluidos los gráficos opcionales y las variantes generadas. verify comprueba nombres conocidos y devuelve código 1 si encuentra alguno desconocido.
