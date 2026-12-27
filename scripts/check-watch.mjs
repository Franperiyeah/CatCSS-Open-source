import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, readFileSync, writeFileSync, unlinkSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';

export async function checkWatch(temp, bin) {
  const dir = join(temp, 'watch fixture');
  mkdirSync(dir);
  const config = join(dir, 'catcss.config.json'),
    output = join(dir, 'site.css');
  const settings = { content: ['views/**/*.{html,php}'], output: 'site.css', keep: [] };
  const update = () => writeFileSync(config, JSON.stringify(settings));
  update();
  const child = spawn(process.execPath, [bin, 'watch', '--keep', 'cat-bg-danger'], {
    cwd: dir,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let errors = '';
  child.stderr.on('data', (data) => {
    errors += data;
  });
  child.stdout.resume();
  const closed = once(child, 'close');
  const css = () => readFileSync(output, 'utf8');
  async function until(predicate, step) {
    for (let i = 0; i < 100; i++) {
      try {
        if (predicate()) return;
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
      if (child.exitCode !== null) break;
      await pause(100);
    }
    throw Error('Watch failed at ' + step + ' ' + errors);
  }
  try {
    await until(() => css().includes('.cat-bg-danger'), 'empty start');
    const nested = join(dir, 'views', 'account');
    mkdirSync(nested, { recursive: true });
    const input = join(nested, 'edit.php');
    writeFileSync(join(nested, 'ignored.js'), 'cat-shadow-xl');
    writeFileSync(input, 'cat-p-lg');
    await until(() => css().includes('.cat-p-lg{'), 'create');
    assert.ok(!css().includes('.cat-shadow-xl'));
    writeFileSync(input, 'md:cat-flex-row');
    await until(
      () => css().includes('.md\\:cat-flex-row') && !css().includes('.cat-p-lg{'),
      'edit',
    );

    settings.components = ['table'];
    update();
    await until(
      () => css().includes('.cat-table') && !css().includes('.cat-btn-primary'),
      'component config',
    );
    unlinkSync(output);
    await until(() => css().includes('.cat-table'), 'restore missing output');
    const previous = css();
    writeFileSync(config, '{');
    await until(() => errors.includes('catcss.config.json'), 'malformed config');
    assert.equal(css(), previous);
    settings.keep = ['cat-shadow-xl'];
    update();
    await until(() => css().includes('.cat-shadow-xl'), 'config recovery');
    unlinkSync(input);
    await until(() => !css().includes('.md\\:cat-flex-row'), 'delete last input');
    assert.ok(css().includes('.cat-bg-danger'));
    const time = statSync(output).mtimeMs;
    await pause(1450);
    assert.equal(statSync(output).mtimeMs, time, 'Unexpected rebuild while idle');
  } finally {
    child.kill();
    await closed;
  }
}
