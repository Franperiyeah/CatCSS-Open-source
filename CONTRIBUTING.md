# Contributing to CatCSS

[English](#english) · [Español](#español)

## English

Start with something you tried to build. A small HTML example showing where you got stuck helps us reproduce a problem. We welcome reports, translations, documentation improvements and code in English or Spanish.

Read the [code of conduct](CODE_OF_CONDUCT.md). For vulnerabilities, follow [private reporting](SECURITY.md). For other changes, search [existing issues](https://github.com/Franperiyeah/CatCSS-Open-source/issues) and check the [roadmap](ROADMAP.md). For a new public class or a breaking change, consider discussing the use case first.

### Run locally

Fork the repository, clone your fork and open its root directory. Use Node.js 26 to match CI. On Windows PowerShell, you can use `npm.cmd` and `npx.cmd`.

```sh
git switch develop
git switch -c docs/improve-card-example
npm ci
npm run build
```

If your fork only contains the default branch, first fetch the development branch with `git fetch https://github.com/Franperiyeah/CatCSS-Open-source.git develop` and create it with `git switch -c develop FETCH_HEAD`. Then continue from the second command.

Open [the English guide](docs/index.html) or [the playground](examples/playground/index.html) in a browser. These pages work from disk.

### Make a focused change

- Edit CSS in `src/css/` and interaction logic in `src/js/`. Keep class names compatible or explain the migration.
- Edit the matching sources in `docs-src/` and examples in `examples/playground/` in both languages when possible. Flag missing translations in your pull request.
- Run `npm run docs:build` for guides alone or `npm run build` after changing source or documentation. It regenerates `dist/` and `docs/search-index.js`. Include changed outputs in the commit. Edit the sources to change generated content.
- Add a regression test in `tests/playground.spec.cjs` for behavior changes. For a first contribution, try improving a confusing example and check both languages.

### Check your work

Use the checks relevant to the change. For the full suite, Windows uses Edge locally by default. On Linux and macOS, install Chromium once with `npx playwright install chromium`.

```sh
npm run build:report
npm run check
npm test
npm run test:a11y
npm run pack:check
git status --short
```

Try a narrow viewport, light and dark themes, keyboard focus and reduced motion. Review incomplete axe checks in `test-results/axe.json` manually. A clean scan alone cannot establish accessibility.

Open a pull request against `develop`. Explain the user-visible result, how to try it, checks run and any gaps. Mention affected languages and attach screenshots for visual changes when useful.

## Español

Empieza por lo que querías construir. Un pequeño ejemplo HTML que muestre dónde te atascaste nos ayuda a reproducir el problema. Puedes enviar informes, traducciones, mejoras de documentación y código en español o inglés.

Lee el [código de conducta](CODE_OF_CONDUCT.md#español). Para vulnerabilidades, sigue la [guía de comunicación privada](SECURITY.md#español). Para otros cambios, busca [incidencias existentes](https://github.com/Franperiyeah/CatCSS-Open-source/issues) y consulta la [hoja de ruta](ROADMAP.md#español). Si propones una clase pública o un cambio incompatible, conviene comentar antes el caso de uso.

### Preparar el entorno

Crea un fork, clónalo y abre su carpeta raíz. Usa Node.js 26 para coincidir con la integración continua. En PowerShell puedes usar `npm.cmd` y `npx.cmd`.

```sh
git switch develop
git switch -c docs/mejorar-ejemplo-tarjetas
npm ci
npm run build
```

Si tu fork solo contiene la rama predeterminada, ejecuta primero `git fetch https://github.com/Franperiyeah/CatCSS-Open-source.git develop` y crea la rama con `git switch -c develop FETCH_HEAD`. Continúa desde el segundo comando.

Abre [la guía en español](docs/es.html) o [el playground](examples/playground/es.html) en el navegador. Funcionan desde el disco.

### Preparar un cambio

- Edita los estilos en `src/css/` y las interacciones en `src/js/`. Mantén las clases existentes o explica cómo migrar.
- Actualiza los originales en `docs-src/` y los ejemplos de `examples/playground/` en ambos idiomas cuando sea posible. Indica en la propuesta si queda alguna traducción pendiente.
- Ejecuta `npm run docs:build` para regenerar solo las guías o `npm run build` tras modificar el código o la documentación. Regenera `dist/` y `docs/search-index.js`. Incluye los resultados modificados en el commit. Para cambiar el contenido generado, edita los archivos de origen.
- Añade una prueba en `tests/playground.spec.cjs` si cambia el comportamiento. Como primera contribución, puedes aclarar un ejemplo y comprobar los dos idiomas.

### Comprobar el resultado

Elige las comprobaciones pertinentes. En Windows las pruebas locales usan Edge por defecto. En Linux y macOS instala Chromium una vez con `npx playwright install chromium`.

```sh
npm run build:report
npm run check
npm test
npm run test:a11y
npm run pack:check
git status --short
```

Prueba una pantalla estrecha, los temas claro y oscuro, el foco por teclado y el movimiento reducido. Revisa manualmente los casos incompletos de axe en `test-results/axe.json`. Un análisis automático por sí solo no garantiza la accesibilidad.

Abre una solicitud de cambios dirigida a `develop`. Explica qué mejora para quien usa CatCSS, cómo probarlo, qué comprobaciones has ejecutado y qué queda pendiente. Indica los idiomas afectados y añade capturas si ayudan a entender el cambio.
