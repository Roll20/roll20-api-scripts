// Runs a developer script safely: loaded before it (node --import), so that a
// file of the Mod that the test has put in a temporary folder is read from
// there, and everything the script writes goes there.

import fs from 'node:fs';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMP = process.env.SANDBOX_DIR;

/**
 * Finds where a file of the Mod is in the temporary folder.
 *
 * @param {*} file Path.
 * @returns {string|null} Path, or null for a file outside the Mod.
 */
function inTemp(file) {
  if (typeof file !== 'string') {
    return null;
  }
  const relative = path.relative(ROOT, path.resolve(file));
  return relative.startsWith('..') || path.isAbsolute(relative) ? null : path.join(TEMP, relative);
}

const { existsSync, readFileSync, writeFileSync } = fs;
fs.readFileSync = (file, ...args) => {
  const temp = inTemp(file);
  return readFileSync(temp && existsSync(temp) ? temp : file, ...args);
};
fs.writeFileSync = (file, ...args) => {
  const temp = inTemp(file);
  if (temp) {
    fs.mkdirSync(path.dirname(temp), { recursive: true });
  }
  writeFileSync(temp ?? file, ...args);
};

registerHooks({
  resolve(specifier, context, next) {
    const found = next(specifier, context);
    const url = found.url.startsWith('file:') ? new URL(found.url) : null;
    const temp = url && inTemp(fileURLToPath(url));
    // A file in the temporary folder may load the real one it stands in for
    const fromTemp = context.parentURL?.startsWith(pathToFileURL(TEMP).href);
    return temp && !fromTemp && existsSync(temp)
      ? { ...found, url: pathToFileURL(temp).href + url.search }
      : found;
  },
});

syncBuiltinESMExports();
