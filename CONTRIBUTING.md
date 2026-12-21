# Contributing to CatCSS

[English](#english) · [Español](#español)

## English

Start with something you tried to build. A small HTML example showing where you got stuck helps us reproduce a problem. We welcome reports, translations, documentation improvements and code in English or Spanish.

Read the [code of conduct](CODE_OF_CONDUCT.md). For vulnerabilities, follow [private reporting](SECURITY.md). For other changes, search [existing issues](https://github.com/Franperiyeah/CatCSS-Open-source/issues) and check the [roadmap](ROADMAP.md). For a new public class or a breaking change, consider discussing the use case first.

### Run locally

Fork the repository, clone your fork and open its root directory. Use Node.js 26 to match CI. On Windows PowerShell, you can use `npm.cmd` and `npx.cmd`.

```sh
git switch develop
git switch -c fix/card-spacing
npm ci
npm run build
```

If your fork only contains the default branch, first fetch the development branch with `git fetch https://github.com/Franperiyeah/CatCSS-Open-source.git develop` and create it with `git switch -c develop FETCH_HEAD`. Then continue from the second command.

Find the guides and examples in [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

### Make a focused change

- Edit CSS in `src/css/` and interaction logic in `src/js/`. Keep class names compatible or explain the migration.
- Send guide updates to CatCSS Website in both languages.
- Run `npm run build` and commit the regenerated files in `dist/`.
- Add a regression test in `tests/framework.spec.cjs` for behavior changes. For a first contribution, try improving a confusing example and check both languages.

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
git switch -c fix/espaciado-tarjetas
npm ci
npm run build
```

Si tu fork solo contiene la rama predeterminada, ejecuta primero `git fetch https://github.com/Franperiyeah/CatCSS-Open-source.git develop` y crea la rama con `git switch -c develop FETCH_HEAD`. Continúa desde el segundo comando.

Consulta las guías y ejemplos en [CatCSS Website](https://github.com/Franperiyeah/CatCSS-Website/tree/develop).

### Preparar un cambio

- Edita los estilos en `src/css/` y las interacciones en `src/js/`. Mantén las clases existentes o explica cómo migrar.
- Envía las mejoras de las guías a CatCSS Website en ambos idiomas.
- Ejecuta `npm run build` e incluye los archivos regenerados en `dist/`.
- Añade una prueba en `tests/framework.spec.cjs` si cambia el comportamiento. Como primera contribución, puedes aclarar un ejemplo y comprobar los dos idiomas.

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
