<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/develop/branding/logos/catcss-dark.svg"><img src="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/develop/branding/logos/catcss.svg" width="320" alt="CatCSS"></picture></h1>

<p align="center"><strong>Simple to start. Powerful to grow.</strong></p>

<p align="center">From one HTML component to a complete dashboard.</p>

**English** · [Español](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/README.es.md) · [Visual identity](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/branding/README.md) · [npm](https://www.npmjs.com/package/catcss) · [Report an issue](https://github.com/Franperiyeah/CatCSS-Open-source/issues)

<p align="center">
<a href="https://www.npmjs.com/package/catcss"><img alt="CatCSS on npm" src="https://img.shields.io/npm/v/catcss?color=006354"></a>
<a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-006354"></a>
</p>

[Website](https://catcss-one.vercel.app/) · [CatCSS Studio](https://catcss-one.vercel.app/?studio) · [Templates](https://catcss-one.vercel.app/docs/templates.html)

Start with a project card. Add a table, a task list and a dashboard as your app grows. CatCSS combines HTML components, responsive utilities and CSS variables. JavaScript is optional.

[Explore Nido](https://catcss-one.vercel.app/examples/templates/dashboard.html) to see how a creative studio tracks projects. Nido combines CatCSS components with custom artwork, styles and local task management.

## What is new in 2.1

- Compose dashboards with metrics, timelines, navigation and scrollable tables.
- Group form fields and add native switches, file inputs and dropdowns.
- Show progress, loading placeholders and dismissible notifications.

The full minified CSS is about 13.6 KiB with gzip. Optional JavaScript adds about 2.2 KiB. Run `npm run build:report` in the repository to measure your build.

## Install CatCSS 2.1

Pin the version with npm or try the local example below if you are testing a build ahead of publication.

```sh
npm install --save-exact catcss@2.1.0
```

With a bundler, import the stylesheet once. Include the second line for interactive components.

```js
import 'catcss/dist/catcss.css';
import 'catcss/dist/catcss.min.js';
```

### Upgrade from 2.0.0

Keep your existing import paths. If you copy assets manually, replace both the stylesheet and the script. Rebuild any optimized CSS. Check focus, disabled buttons, dismiss controls and custom color overrides in both themes. For a temporary rollback, use `npm install --save-exact catcss@2.0.0` and restore your previous markup.

### Migrate from 1.1.0

The `catcss/dist/catcss.css` import still works. If you import sources directly, styles moved to `src/css/` and scripts to `src/js/`. For example, replace `src/components/buttons.css` with `src/css/components/button.css`. Use the full stylesheet to include design tokens and themes. Test interactive controls with a keyboard and review both themes. To keep the previous version, use `npm install catcss@1.1.0`.

## Try 2.1 locally

Clone the development branch. Compiled assets are included.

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
      <article class="cat-panel cat-p-lg">
        <div class="cat-page-header">
          <h1>Costa Brava</h1>
          <span class="cat-status cat-positive">In progress</span>
        </div>
        <label for="project">Art direction · 75%</label>
        <progress class="cat-progress cat-progress-lg" id="project" value="75" max="100">
          75%
        </progress>
      </article>
    </main>
  </body>
</html>
```

## Pick one stylesheet

| File in `dist/`            | Includes                                                             |
| -------------------------- | -------------------------------------------------------------------- |
| `catcss.min.css`           | Core, 12-column grid, components and responsive utilities            |
| `catcss-core.min.css`      | Design tokens, reset, typography, focus styles and themes            |
| `catcss-utilities.min.css` | Standalone utilities with spacing, type, borders, shadows and motion |

For dropdown shortcuts, notifications, tabs, accordions and dismissible alerts, add `<script defer src="./dist/catcss.min.js"></script>`. The bundle also includes mobile navigation, native dialog controls and Escape for tooltips.

Find the bilingual guides, Studio, templates and playground in [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

[Playground](https://catcss-one.vercel.app/examples/playground/index.html) · [Guides](https://catcss-one.vercel.app/docs/index.html)

## Optimize CSS in development

Install the development dependencies and build a stylesheet for your HTML. Replace demo.html with your own file or directory.

```sh
npm run build
npm run optimize -- demo.html --out dist/site.min.css --keep cat-bg-success,cat-bg-danger
```

The optimizer retains components and base styles. List dynamically constructed class names with `--keep`.

## Contribute

[Contributing](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/CONTRIBUTING.md) · [Code of conduct](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/CODE_OF_CONDUCT.md) · [Security](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/SECURITY.md) · [Changelog](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/CHANGELOG.md) · [Roadmap](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/ROADMAP.md)

Try a component and tell us what you wanted to build. We welcome [issues](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new/choose) and pull requests in English or Spanish. Target the `develop` branch.

Use Node.js and npm. Edit `src/`, then regenerate `dist/`.

```sh
npm ci
npm run release:check
```

Prettier and Stylelint check formatting and CSS rules. Test contrast in both themes and navigate with the keyboard. Check pastel button contrast manually.

**License** · [MIT](https://github.com/Franperiyeah/CatCSS-Open-source/blob/develop/LICENSE) · Fran Santaclara
