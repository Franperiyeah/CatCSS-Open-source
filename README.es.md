<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="./branding/logos/catcss-dark.svg"><img src="./branding/logos/catcss.svg" width="320" alt="CatCSS"></picture></h1>

<p align="center"><strong>Fácil para empezar. Potente para crecer.</strong></p>

<p align="center">Crea una página adaptable con una hoja de estilos. Añade JavaScript para las pestañas, los acordeones y las alertas descartables.</p>

[English](./README.md) · **Español** · [Identidad visual](./branding/README.md) · [npm](https://www.npmjs.com/package/catcss) · [Comunicar un problema](https://github.com/Franperiyeah/CatCSS-Open-source/issues)

## Elige una versión

**1.1.0 en npm** es la versión publicada. **2.0 en `develop`** está en desarrollo. Los ejemplos de esta guía usan la 2.0. Las clases y los temas aún pueden cambiar.

```sh
npm install catcss@1.1.0
```

Para usar 1.1.0 con un empaquetador, importa la hoja de estilos `import 'catcss/dist/catcss.css';`

## Prueba la versión 2.0 en local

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
      <article class="card">
        <h1 class="card-header">Primeros pasos</h1>
        <a href="https://github.com/Franperiyeah/CatCSS-Website/tree/develop/docs-src/es/cards.html"
          >Ver ejemplo de tarjetas</a
        >
      </article>
    </main>
  </body>
</html>
```

## Elige una hoja de estilos

| Archivo en `dist/`         | Contenido                                                          |
| -------------------------- | ------------------------------------------------------------------ |
| `catcss.min.css`           | Core, grid de 12 columnas, 13 componentes y 172 utilidades         |
| `catcss-core.min.css`      | Variables de diseño, reset, tipografía, foco y temas               |
| `catcss-utilities.min.css` | Utilidades con espaciado, tipografía, bordes, sombras y movimiento |

Para las pestañas, los acordeones y las alertas descartables, añade `<script defer src="./dist/catcss.min.js"></script>`. El paquete también incluye navegación móvil, controles para diálogos nativos y cierre de ayudas con Escape.

La documentación bilingüe, Studio, las plantillas y el playground se mantienen en [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

[Playground](https://github.com/Franperiyeah/CatCSS-Website/tree/develop/public/examples/playground) · [Guías](https://github.com/Franperiyeah/CatCSS-Website/tree/develop/docs-src/es)

## Optimizar CSS en desarrollo

Con las dependencias de desarrollo instaladas, genera una hoja optimizada para tu HTML. Sustituye demo.html por tu archivo o carpeta.

```sh
npm run build
npm run optimize -- demo.html --out dist/site.min.css --keep cat-bg-success,cat-bg-danger
```

El optimizador conserva componentes y estilos base. Incluye las clases construidas dinámicamente con `--keep`.

## Contribuir

[Cómo contribuir](./CONTRIBUTING.md#español) · [Código de conducta](./CODE_OF_CONDUCT.md#español) · [Seguridad](./SECURITY.md#español) · [Historial de cambios](./CHANGELOG.md#español) · [Hoja de ruta](./ROADMAP.md#español)

Prueba un componente y cuéntanos qué querías construir. Puedes [abrir una incidencia](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new/choose) o enviar una propuesta en español o inglés. Dirige los cambios a la rama `develop`.

Usa Node.js y npm. Edita `src/` y vuelve a generar `dist/`.

```sh
npm ci
npm test
npm run check
npm run build:report
```

Prettier y Stylelint comprueban el formato y las reglas de CSS. Revisa el contraste en ambos temas y prueba la navegación con teclado. Revisa manualmente el contraste de los botones pastel.

**Licencia** · [MIT](./LICENSE) · Fran Santaclara
