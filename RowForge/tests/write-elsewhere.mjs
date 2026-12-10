// Loaded (with node --import) before a build tool that a test runs, so the
// real tool can be tested without changing the Mod: whatever it writes in the
// Mod folder goes to the folder named in RF_TEST_OUT instead, and a file that
// is there already is read in place of the Mod's own.

import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.RF_TEST_OUT;
const { existsSync, readFileSync, writeFileSync } = fs;
const { mkdir, writeFile } = fs.promises;

/**
 * Returns where a file of the Mod is kept during the test.
 *
 * @param {string} file Path.
 * @returns {string} The same file in the test's folder, or the path unchanged when it is outside the Mod.
 */
function elsewhere(file) {
  const relative = path.relative(ROOT, path.resolve(file));
  return relative.startsWith('..') || path.isAbsolute(relative) ? file : path.join(OUT, relative);
}

fs.readFileSync = (file, ...rest) => {
  const copy = typeof file === 'string' ? elsewhere(file) : file;
  return readFileSync(existsSync(copy) ? copy : file, ...rest);
};
fs.writeFileSync = (file, ...rest) => writeFileSync(elsewhere(file), ...rest);
fs.promises.mkdir = (folder, ...rest) => mkdir(elsewhere(folder), ...rest);
fs.promises.writeFile = (file, ...rest) => writeFile(elsewhere(file), ...rest);
syncBuiltinESMExports();
