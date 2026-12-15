// Runs a developer script safely: loaded before it (node --import), so that the
// Mod's files are read from a temporary folder, and everything the script writes
// goes there too. Based on Blood and Honor's.

import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMP = process.env.SANDBOX_DIR;

// Where a file of the Mod is in the temporary folder. The scripts themselves are
// the real ones, so that their coverage is measured
function inTemp(file) {
  const relative = path.relative(ROOT, path.resolve(String(file)));
  const outside = relative.startsWith('..') || path.isAbsolute(relative);
  return outside || relative.startsWith('scripts') ? file : path.join(TEMP, relative);
}

for (const name of ['readFileSync', 'writeFileSync', 'mkdirSync', 'watch']) {
  const real = fs[name];
  fs[name] = (file, ...args) => real(typeof file === 'string' ? inTemp(file) : file, ...args);
}
const copy = fs.copyFileSync;
fs.copyFileSync = (from, to, ...args) => copy(inTemp(from), inTemp(to), ...args);
syncBuiltinESMExports();

// A watching script runs until it is stopped: end it properly, so that its coverage is kept
if (process.env.SANDBOX_STOP) {
  process.stdin.on('end', () => process.exit(0));
  process.stdin.resume();
}
