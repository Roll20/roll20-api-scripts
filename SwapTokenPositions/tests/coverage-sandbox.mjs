// Runs scripts/coverage.mjs on a tiny stand-in Mod: loaded before it
// (node --import), so that the Mod's src/, tests/ and coverage/ folders and
// rollup.config.js are the ones in a temporary folder. The real coverage/
// folder, which may be in use by the run these tests are part of, is never
// touched.

import childProcess from 'node:child_process';
import fs from 'node:fs';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMP = process.env.SANDBOX_DIR;
const STAND_INS = new Set(['src', 'tests', 'coverage', 'rollup.config.js']);

/**
 * Finds the stand-in for a file or folder of the Mod.
 *
 * @param {*} file Path.
 * @returns {*} Path in the temporary folder, or the same path when there is no stand-in.
 */
function standIn(file) {
  if (typeof file !== 'string') {
    return file;
  }
  const relative = path.relative(ROOT, path.resolve(file));
  return STAND_INS.has(relative.split(path.sep)[0]) ? path.join(TEMP, relative) : file;
}

/**
 * Makes functions of a module work on the stand-ins.
 *
 * @param {object} owner Module.
 * @param {string[]} names Functions whose first argument is a path.
 * @returns {void}
 */
function redirect(owner, names) {
  for (const name of names) {
    const real = owner[name];
    owner[name] = (file, ...args) => real.call(owner, standIn(file), ...args);
  }
}

redirect(fs, ['mkdirSync', 'readdirSync', 'readFileSync', 'rmSync', 'writeFileSync']);
redirect(fs.promises, ['mkdir', 'writeFile']);

const { spawnSync } = childProcess;
childProcess.spawnSync = (command, args, options) =>
  spawnSync(command, args, {
    ...options,
    cwd: TEMP,
    env: { ...options.env, NODE_V8_COVERAGE: standIn(options.env.NODE_V8_COVERAGE) },
  });

registerHooks({
  resolve(specifier, context, next) {
    const found = next(specifier, context);
    const file = found.url.startsWith('file:') ? fileURLToPath(found.url) : null;
    return file === path.join(ROOT, 'rollup.config.js')
      ? { ...found, url: pathToFileURL(standIn(file)).href }
      : found;
  },
});

syncBuiltinESMExports();
