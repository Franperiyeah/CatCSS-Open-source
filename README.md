<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/main/branding/logos/catcss-dark.svg"><img src="https://raw.githubusercontent.com/Franperiyeah/CatCSS-Open-source/main/branding/logos/catcss.svg" width="320" alt="CatCSS"></picture></h1>

<p align="center"><strong>Simple to start. Powerful to grow.</strong></p>

<p align="center">From one HTML component to a complete dashboard.</p>

**English** · [Español](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/README.es.md) · [Visual identity](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/branding/README.md) · [npm](https://www.npmjs.com/package/catcss) · [Report an issue](https://github.com/Franperiyeah/CatCSS-Open-source/issues)

<p align="center">
<a href="https://www.npmjs.com/package/catcss"><img alt="CatCSS on npm" src="https://img.shields.io/npm/v/catcss?color=006354"></a>
<a href="https://www.npmjs.com/package/catcss"><img alt="Monthly npm downloads" src="https://img.shields.io/npm/dm/catcss?color=006354"></a>
<a href="https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-006354"></a>
</p>

[Documentation](https://catcss.org/docs/index.html) · [Website](https://catcss.org/) · [Open Studio](https://catcss.org/?studio) · [Templates](https://catcss.org/docs/templates.html)

CatCSS is a modular CSS framework for HTML. Start with a ready-made component, arrange it with responsive utilities and change the theme with CSS variables. Add JavaScript when you need interactive controls.

## Try Nido, a creative studio dashboard

[![Nido dashboard with three active projects, a task list and weekly activity](https://catcss.org/docs/assets/nido/dashboard.jpg)](https://catcss.org/examples/templates/dashboard.html)

[Open the dashboard](https://catcss.org/examples/templates/dashboard.html) and check off a task. The demo combines CatCSS panels and progress bars with custom illustrations, styles and local task management.

[Landing page](https://catcss.org/examples/templates/landing.html) · [Sign in](https://catcss.org/examples/templates/login.html) · [Pricing](https://catcss.org/examples/templates/pricing.html) · [Settings](https://catcss.org/examples/templates/settings.html)

## Adaptive layouts

Use CSS and optional JavaScript from the same version.

```html
<section class="cat-grid cat-cols-1 md:cat-cols-2 lg:cat-cols-3 cat-gap-4">
  <article class="cat-card">Costa Brava</article>
  <article class="cat-card">Forma Studio</article>
  <article class="cat-card">Orbit</article>
</section>
```

Set 1–12 tracks with `cat-cols-N`, span them with `cat-span-N` or `cat-span-full`. Use `cat-auto-grid` instead for a fluid layout and set `--cat-grid-min` on its container (default 16rem). Numeric spacing multiplies `--cat-space-unit` (0.25rem) by 1, 2, 3, 4, 6, 8, 12 or 16.

- **Existing projects.** Original classes still work. Buttons, cards, accordions, tabs and navbars also accept the cat- prefix, including child classes. Set `data-cat-forms="explicit"` on a wrapper to style only forms with `cat-form`. Exclude individual forms with `cat-unstyled`. Base styles still apply.
- **Dynamic content.** After inserting complete accordions, tab groups or navigation, call `window.CatCSS.init(container)`. Calling it again replaces listeners for those components. Prefer native disabled. The optional script blocks clicks on aria-disabled buttons with btn or cat-btn.
- **CLI only.** Combine one breakpoint and a supported state in that order, e.g. `md:hover:cat-bg-primary`. Include full names in templates or keep. Use the optimized output for these combinations.

## What is new in 2.2

- Adaptive Grid and Flexbox layouts, container queries and state variants.
- Scoped themes, six brand palettes, explicit form styling and application-controlled tabs.
- Native drawers, popovers, console controls and print utilities.
- CLI with optional component selection, dynamic class retention and incremental watch.

The full minified CSS weighs about 24.2 KiB with gzip. Optional JavaScript adds 2.54 KiB.

## Install CatCSS 2.2

```sh
npm install --save-exact catcss@2.2.0
```

With a bundler, import the stylesheet once. Include the second line for interactive components.

```js
import 'catcss/dist/catcss.css';
import 'catcss/dist/catcss.min.js';
```

### Your first component

Paste this into the body of a page that loads CatCSS. Change both occurrences of 75 to update the value and the visible label. The browser renders the progress bar without JavaScript.

```html
<article class="cat-panel cat-p-lg">
  <h2>Costa Brava</h2>
  <label for="art">Art direction · 75%</label>
  <progress id="art" class="cat-progress" max="100" value="75"></progress>
</article>
```

## Try 2.2 locally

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

## Upgrading an existing project

### From 2.1.0

Keep existing imports and update CSS and JS together. Start with all components enabled in the CLI. Check dynamically rendered views before setting a module list. Use `data-cat-tabs="manual"` for application-controlled tabs.

### Upgrade from 2.0.0

Keep your existing import paths. If you copy assets manually, replace both the stylesheet and the script. Rebuild any optimized CSS. Check focus, disabled buttons, dismiss controls and custom color overrides in both themes. For a temporary rollback, use `npm install --save-exact catcss@2.0.0` and restore your previous markup.

### Migrate from 1.1.0

The `catcss/dist/catcss.css` import still works. If you import sources directly, styles moved to `src/css/` and scripts to `src/js/`. For example, replace `src/components/buttons.css` with `src/css/components/button.css`. Use the full stylesheet to include design tokens and themes. Test interactive controls with a keyboard and review both themes. To keep the previous version, use `npm install catcss@1.1.0`.

## Pick one stylesheet

| File in `dist/`            | Includes                                                             |
| -------------------------- | -------------------------------------------------------------------- |
| `catcss.min.css`           | Core, 12-column grid, components and responsive utilities            |
| `catcss-core.min.css`      | Design tokens, reset, typography, focus styles and themes            |
| `catcss-utilities.min.css` | Standalone utilities with spacing, type, borders, shadows and motion |

For dropdown shortcuts, notifications, tabs, accordions and dismissible alerts, add `<script defer src="./dist/catcss.min.js"></script>`. The bundle also includes mobile navigation, native dialog controls and Escape for tooltips.

Find the bilingual guides, Studio, templates and playground in [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

[Playground](https://catcss.org/examples/playground/index.html) · [Guides](https://catcss.org/docs/index.html)

## CatCSS CLI

In a project with CatCSS 2.2 installed, initialize the configuration once. The first build keeps all components. The second explicitly selects modules.

```sh
npx catcss init
npx catcss components
npx catcss build demo.html --keep cat-bg-success,cat-bg-danger
npx catcss build demo.html --components button,form --out dist/form.min.css
```

Set `components` in the configuration or override it with `--components`. Omit the property to preserve all modules. Use `[]` or `--no-components` for base styles, themes, layout and used utilities. The CLI includes internal dependencies such as the dialog regions used by drawers. List all modules composed in your templates, including dynamically rendered modules.

```json
{ "content": ["demo.html"], "output": "dist/site.min.css", "keep": ["cat-bg-success"] }
```

### Rebuild on changes

From your project root, run the command below. Quote the pattern so CatCSS receives it unchanged. It matches HTML and PHP files at any depth inside views.

```sh
npx catcss watch "views/**/*.{html,php}" --out dist/site.min.css
```

Use Node 22.14 or newer for globs. In a project with the local CLI installed, run `npx catcss watch`. Stop with Ctrl+C. Mix files, directories and patterns in `content`. Paths are relative to the working directory. Positional inputs override `content`.

Watch polls inputs and configuration every 600 ms. Limit the search to template directories on large projects. With no matches it retains base styles, components and utilities in `keep`. One-off builds require at least one file. Link the generated stylesheet instead of the full one.

The scanner finds complete utility names in text, including comments. For names assembled at runtime, list the final classes in `keep` or pass a comma-separated list to `--keep`. Use `--out` to override the destination. Reserve that file for generated styles because each build replaces it.

## Scoped themes

Use `data-cat-theme` on the HTML element or any container. `auto` follows the system even inside a fixed theme. Without the attribute, the root follows the system and sections inherit their parent theme.

```html
<section data-cat-theme="dark">
  <form data-cat-theme="light">
    <label>Email <input type="email" /></label>
  </form>
  <aside data-cat-theme="auto">Status</aside>
</section>
```

## Brand palettes

Style the page or a single section with `data-cat-brand` (`ocean`, `forest`, `violet`, `coral`, `rose`, `amber`).

```html
<section data-cat-brand="violet">
  <button class="cat-btn cat-btn-primary">OK</button>
</section>
```

Add your CSS after CatCSS to supply custom colors. The first value is for light mode and the second for dark mode. Check your palette for contrast. Browsers without `light-dark()` keep the default palette.

```css
[data-cat-brand='custom'] {
  --cat-brand-primary: light-dark(#4338ca, #a5b4fc);
  --cat-brand-hover: light-dark(#3730a3, #c7d2fe);
  --cat-brand-on-primary: light-dark(#ffffff, #0f172a);
  --cat-brand-link: light-dark(#3730a3, #c7d2fe);
}
```

## Adaptive components

The grid responds to the nearest `cat-query` container. The `cq-sm:`, `cq-md:` and `cq-lg:` variants start at 24, 40 and 56 rem respectively. Browsers without container queries keep the base layout.

```html
<section class="cat-query">
  <div class="cat-grid cat-cols-1 cq-sm:cat-cols-2 cq-lg:cat-cols-3 cat-gap-4">
    <article class="cat-panel">Design</article>
    <article class="cat-panel">Review</article>
    <article class="cat-panel">Delivery</article>
  </div>
</section>
```

The local example `tests/delivery.html` uses this branch build. Open `dialog.cat-drawer` with `showModal()` and add `cat-drawer-start` to change sides. The drawer reuses the three dialog regions. Pair `popover` and `popovertarget` with `cat-popover`. The browser handles dismissal. The application controls `cat-chip` selection through `aria-pressed`.

## Contribute

[Contributing](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/CONTRIBUTING.md) · [Code of conduct](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/CODE_OF_CONDUCT.md) · [Security](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/SECURITY.md) · [Changelog](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/CHANGELOG.md) · [Roadmap](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/ROADMAP.md)

Try a component and tell us what you wanted to build. We welcome [issues](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new/choose) and pull requests in English or Spanish. Target the `develop` branch.

[Report a bug](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=bug.yml) · [Accessibility barrier](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=accessibility.yml) · [Improve the docs](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=docs.yml) · [Suggest a feature](https://github.com/Franperiyeah/CatCSS-Open-source/issues/new?template=feature.yml)

Use Node.js and npm. Edit `src/`, then regenerate `dist/`.

```sh
npm ci
npm run release:check
```

Prettier and Stylelint check formatting and CSS rules. Test contrast in both themes and navigate with the keyboard. Check pastel button contrast manually.

**License** · [MIT](https://github.com/Franperiyeah/CatCSS-Open-source/blob/main/LICENSE) · Fran Santaclara

## Tooling catalog

Read catcss/dist/catalog.json at build time for completions and validation. Check schemaVersion (1) separately from the package version.

```sh
npx catcss catalog classes cat-btn
npx catcss catalog tokens --cat-spacing-
npx catcss catalog variants
npx catcss verify cat-btn md:hover:cat-bg-primary --cat-spacing-md
```

Each bundles entry lists classes and custom property declarations in CSS order per name, including selector and at-rule context. These are declarations, not computed values. Combine each cli.points key with each cli.states name using a colon for on-demand variants. The CLI searches all bundles including optional charts and generated variants. verify checks known names only and exits with code 1 for unknown names.
