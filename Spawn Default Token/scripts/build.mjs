/**
 * "Builds" Spawn Default Token: it is a single-file Mod, so the build copies
 * SpawnDefaultToken.js into its version folder (for example 0.28/), which must
 * stay byte-identical to the root script.
 *
 * Usage:
 *   npm run build                  → next version, then copy
 *   npm run build -- 0.30          → set version 0.30, then copy
 *   npm run build -- --no-bump     → copy without changing the version
 *   npm run watch                  → copy again whenever the script changes (no version change)
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = path.join(rootDir, 'SpawnDefaultToken.js');

const isWatch = process.argv.includes('--watch');
const noBump = process.argv.includes('--no-bump');
const versionArg = process.argv.slice(2).find((a) => !a.startsWith('--'));

if (!isWatch && !noBump) {
  const result = spawnSync(
    process.execPath,
    ['scripts/set-version.mjs', ...(versionArg ? [versionArg] : [])],
    {
      cwd: rootDir,
      stdio: 'inherit',
    }
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function copy() {
  const version = JSON.parse(fs.readFileSync(path.join(rootDir, 'script.json'), 'utf8')).version;
  const folder = path.join(rootDir, version);
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(scriptPath, path.join(folder, 'SpawnDefaultToken.js'));
  console.log(`Built: ${version}/SpawnDefaultToken.js`);
}

copy();
if (isWatch) {
  let timer;
  fs.watch(scriptPath, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      copy();
      console.log(`Rebuilt at ${new Date().toLocaleTimeString()}`);
    }, 100);
  });
  console.log('Watching for changes...');
}
