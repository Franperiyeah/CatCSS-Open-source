<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="./branding/logos/catcss-dark.svg"><img src="./branding/logos/catcss.svg" width="320" alt="CatCSS"></picture></h1>

<p align="center"><strong>Simple to start. Powerful to grow.</strong></p>

<p align="center">Build a responsive page with one stylesheet. Add JavaScript for tabs, accordions and dismissible alerts.</p>

**English** · [Español](./README.es.md) · [Visual identity](./branding/README.md) · [npm](https://www.npmjs.com/package/catcss) · [Report an issue](https://github.com/Franperiyeah/CatCSS-Open-source/issues)

## Choose a version

**1.1.0 on npm** is the published release. **2.0 on `develop`** is a work in progress. The examples below use 2.0. Class names and theme support may still change.

```sh
npm install catcss@1.1.0
```

For 1.1.0, import the stylesheet with your bundler `import 'catcss/dist/catcss.css';`

## Try 2.0 locally

Clone the development branch, then open `docs/index.html` or `examples/playground/index.html` in your browser. The compiled files are included.

```sh
git clone --branch develop https://github.com/Franperiyeah/CatCSS-Open-source.git
cd CatCSS-Open-source
```

Save this as `demo.html` at the repository root. The card uses the system theme. Add `data-cat-theme="dark"` or `data-cat-theme="light"` to `<html>` to override it.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>CatCSS</title>
    <link rel="stylesheet" href="./dist/catcss.min.css" />
  </head>
  <body>
    <main class="cat-p-lg">
      <article class="card">
        <h1 class="card-header">First steps</h1>
        <a href="./examples/playground/index.html#tarjetas">Explore cards</a>
      </article>
    </main>
  </body>
</html>
```

## Pick one stylesheet

| File in `dist/`            | Includes                                                             |
| -------------------------- | -------------------------------------------------------------------- |
| `catcss.min.css`           | Core, 12-column grid, 13 components and 172 utilities                |
| `catcss-core.min.css`      | Design tokens, reset, typography, focus styles and themes            |
| `catcss-utilities.min.css` | Standalone utilities with spacing, type, borders, shadows and motion |

For tabs, accordions and dismissible alerts, add `<script defer src="./dist/catcss.min.js"></script>`. The bundle also includes mobile navigation, native dialog controls and Escape for tooltips.

The [guide](./docs/index.html) and [19 examples](./examples/playground/index.html) are HTML files. Open them locally to interact with them.

[Semantic colors](./docs/semantic.html) · [Typography](./docs/typography.html) · [Spacing and sizing](./docs/spacing.html) · [Borders and radii](./docs/borders.html) · [Shadows and interaction](./docs/shadows.html)

## Optimize CSS in development

The [guide layout](./docs/composition.html) uses CatCSS. The build generates an [optimized stylesheet](./docs/optimize.html) for all guide pages. To build your own, run these commands from the repository with development dependencies installed and replace the example folder with your source files.

```sh
npm run build
npm run optimize -- examples/playground --out dist/site.min.css --keep cat-bg-success,cat-bg-danger
```

The optimizer retains components and base styles. List dynamically constructed class names with `--keep`.

## Contribute

[Contributing](./CONTRIBUTING.md) · [Code of conduct](./CODE_OF_CONDUCT.md) · [Security](./SECURITY.md) · [Changelog](./CHANGELOG.md) · [Roadmap](./ROADMAP.md)

Try a component and tell us what you wanted to build. We welcome [issues](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new/choose) and pull requests in English or Spanish. Target the `develop` branch.

Use Node.js and npm. Edit `src/`, then regenerate `dist/`.

```sh
npm ci
npm run docs:build
npm run check
npm run build:report
```

Prettier and Stylelint check formatting and CSS rules. Test contrast in both themes and navigate with the keyboard. Check pastel button contrast manually.

**License** · [MIT](./LICENSE) · Fran Santaclara
