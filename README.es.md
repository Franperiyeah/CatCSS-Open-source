<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/develop/branding/logos/catcss-dark.svg"><img src="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/develop/branding/logos/catcss.svg" width="320" alt="CatCSS"></picture></h1>

<p align="center"><strong>Fácil para empezar. Potente para crecer.</strong></p>

<p align="center">De un componente HTML a un panel completo.</p>

[English](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/README.md) · **Español** · [Identidad visual](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/branding/README.md) · [npm](https://www.npmjs.com/package/catcss) · [Comunicar un problema](https://github.com/Franperiyeah/CatCSS-Open-source/issues)

<p align="center">
<a href="https://www.npmjs.com/package/catcss"><img alt="CatCSS on npm" src="https://img.shields.io/npm/v/catcss?color=006354"></a>
<a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-006354"></a>
</p>

[Web](https://catcss-one.vercel.app/es/) · [CatCSS Studio](https://catcss-one.vercel.app/es/?studio) · [Plantillas](https://catcss-one.vercel.app/docs/templates-es.html)

Empieza por una tarjeta de proyecto. Añade una tabla, una lista de tareas y un panel cuando crezca tu aplicación. CatCSS combina componentes HTML, utilidades adaptables y variables CSS. El JavaScript es opcional.

[Explora Nido](https://catcss-one.vercel.app/examples/templates/dashboard-es.html) para ver cómo un estudio creativo organiza sus proyectos. Nido combina componentes de CatCSS con ilustraciones, estilos propios y gestión local de tareas.

## Novedades de la versión 2.1

- Compón paneles con métricas, cronologías, navegación y tablas desplazables.
- Agrupa campos y añade interruptores, selectores de archivo y desplegables nativos.
- Muestra el progreso de una tarea, esqueletos de carga y notificaciones.

El CSS completo minificado ocupa unos 13,6 KiB con gzip. El JavaScript opcional añade unos 2,2 KiB. Usa `npm run build:report` en el repositorio para medir tu compilación.

## Instalar CatCSS 2.1

Fija la versión con npm o utiliza el ejemplo local si estás probando una compilación antes de su publicación.

```sh
npm install --save-exact catcss@2.1.0
```

Con un empaquetador, importa la hoja de estilos una sola vez. Incluye la segunda línea para los componentes interactivos.

```js
import 'catcss/dist/catcss.css';
import 'catcss/dist/catcss.min.js';
```

### Actualizar desde 2.0.0

Conserva las rutas de importación. Si copias los archivos a mano, sustituye la hoja de estilos y el script. Vuelve a generar el CSS optimizado. Revisa el foco, los botones deshabilitados, los controles de cierre y los colores personalizados en ambos temas. Para volver temporalmente a la versión anterior, usa `npm install --save-exact catcss@2.0.0` y recupera el HTML previo.

### Migrar desde 1.1.0

La ruta `catcss/dist/catcss.css` se mantiene. Si importas archivos de origen, los estilos se han trasladado a `src/css/` y los scripts a `src/js/`. Por ejemplo, sustituye `src/components/buttons.css` por `src/css/components/button.css`. Para incluir también las variables de diseño y los temas, usa la hoja completa. Comprueba los controles interactivos con teclado y revisa ambos temas. Si necesitas mantener la versión anterior, usa `npm install catcss@1.1.0`.

## Prueba la versión 2.1 en local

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

## Elige una hoja de estilos

| Archivo en `dist/`         | Contenido                                                          |
| -------------------------- | ------------------------------------------------------------------ |
| `catcss.min.css`           | Core, grid de 12 columnas, componentes y utilidades adaptables     |
| `catcss-core.min.css`      | Variables de diseño, reset, tipografía, foco y temas               |
| `catcss-utilities.min.css` | Utilidades con espaciado, tipografía, bordes, sombras y movimiento |

Para los atajos de desplegables, las notificaciones, las pestañas, los acordeones y las alertas descartables, añade `<script defer src="./dist/catcss.min.js"></script>`. El paquete también incluye navegación móvil, controles para diálogos nativos y cierre de ayudas con Escape.

La documentación bilingüe, Studio, las plantillas y el playground se mantienen en [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

[Playground](https://catcss-one.vercel.app/examples/playground/es.html) · [Guías](https://catcss-one.vercel.app/docs/es.html)

## Optimizar CSS en desarrollo

Con las dependencias de desarrollo instaladas, genera una hoja optimizada para tu HTML. Sustituye demo.html por tu archivo o carpeta.

```sh
npm run build
npm run optimize -- demo.html --out dist/site.min.css --keep cat-bg-success,cat-bg-danger
```

El optimizador conserva componentes y estilos base. Incluye las clases construidas dinámicamente con `--keep`.

## Contribuir

[Cómo contribuir](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/CONTRIBUTING.md#español) · [Código de conducta](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/CODE_OF_CONDUCT.md#español) · [Seguridad](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/SECURITY.md#español) · [Historial de cambios](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/CHANGELOG.md#español) · [Hoja de ruta](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/ROADMAP.md#español)

Prueba un componente y cuéntanos qué querías construir. Puedes [abrir una incidencia](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new/choose) o enviar una propuesta en español o inglés. Dirige los cambios a la rama `develop`.

Usa Node.js y npm. Edita `src/` y vuelve a generar `dist/`.

```sh
npm ci
npm run release:check
```

Prettier y Stylelint comprueban el formato y las reglas de CSS. Revisa el contraste en ambos temas y prueba la navegación con teclado. Revisa manualmente el contraste de los botones pastel.

**Licencia** · [MIT](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/LICENSE) · Fran Santaclara
