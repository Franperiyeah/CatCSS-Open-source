import { readdir, readFile } from 'node:fs/promises';
import { gzipSync, brotliCompressSync } from 'node:zlib';

const directory = 'dist';

function formatSize(bytes) {
  return `${(bytes / 1024).toFixed(2)} KiB`;
}

async function measureSizes() {
  const files = await readdir(directory);

  const assets = files.filter(
    (file) => file.endsWith('.css') || file.endsWith('.js') || file.endsWith('.mjs'),
  );

  const results = [];

  for (const file of assets.sort()) {
    const content = await readFile(`${directory}/${file}`);

    results.push({
      File: file,
      Original: formatSize(content.length),
      Gzip: formatSize(gzipSync(content).length),
      Brotli: formatSize(brotliCompressSync(content).length),
    });
  }

  console.log('\nCatCSS - Bundle sizes\n');
  console.table(results);
}

measureSizes().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
