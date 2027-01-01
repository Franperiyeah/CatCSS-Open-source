import { writeCatalog } from './catalog.mjs';
import { writeIndex } from './index-utilities.mjs';
import { stateCSS } from './states.mjs';
import { responsiveCSS } from './responsive.mjs';
import { build } from 'esbuild';
import { mkdir, appendFile } from 'node:fs/promises';

const outputDirectory = 'dist';

const entries = [
  {
    input: 'src/css/catcss.css',
    output: 'catcss',
    type: 'css',
  },
  {
    input: 'src/css/catcss-core.css',
    output: 'catcss-core',
    type: 'css',
  },
  {
    input: 'src/css/catcss-utilities.css',
    output: 'catcss-utilities',
    type: 'css',
  },
  {
    input: 'src/js/catcss.js',
    output: 'catcss',
    type: 'js',
  },
];

const banner = '/*! CatCSS | MIT License | https://github.com/Franperiyeah/CatCSS-Open-source */';

async function buildFile(entry, minify = false) {
  const suffix = minify ? '.min' : '';
  const filename = `${entry.output}${suffix}.${entry.type}`;

  await build({
    entryPoints: [entry.input],
    outfile: `${outputDirectory}/${filename}`,
    bundle: true,
    minify,
    platform: 'browser',
    target: 'esnext',
    charset: 'utf8',
    legalComments: 'none',
    banner: {
      [entry.type]: banner,
    },
  });

  if (['catcss', 'catcss-utilities'].includes(entry.output) && entry.type === 'css')
    await appendFile(
      outputDirectory + '/' + filename,
      (await responsiveCSS(minify)) + (await stateCSS(minify)),
    );
  console.log(`  ✓ ${filename}`);
}

async function buildFramework() {
  console.log('\nBuilding CatCSS...\n');

  await mkdir(outputDirectory, { recursive: true });

  for (const entry of entries) {
    await buildFile(entry);
    await buildFile(entry, true);
  }

  writeIndex();
  for (const [input, file, options] of [
    ['index.js', 'catcharts.js', { format: 'iife', globalName: 'CatCharts' }],
    ['index.js', 'catcharts.mjs', { format: 'esm' }],
    ['data.js', 'catcharts-data.js', { format: 'iife', globalName: 'CatChartsData' }],
    ['data.js', 'catcharts-data.mjs', { format: 'esm' }],
    ['data.css', 'catcharts-data.css', {}],
    ['charts.css', 'catcharts.css', {}],
  ]) {
    await build({
      entryPoints: ['src/charts/' + input],
      outfile: 'dist/' + file,
      bundle: true,
      minify: true,
      platform: 'browser',
      target: 'esnext',
      charset: 'utf8',
      legalComments: 'none',
      banner: { [file.endsWith('.css') ? 'css' : 'js']: banner },
      ...options,
    });
  }
  writeCatalog();
  console.log('\nCatCSS build completed successfully!\n');
}

buildFramework().catch((error) => {
  console.error('\nCatCSS build failed.\n');
  console.error(error);
  process.exitCode = 1;
});
