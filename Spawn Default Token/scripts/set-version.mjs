/**
 * Sets the version in SpawnDefaultToken.js, script.json and package.json.
 *
 * Spawn Default Token keeps David M.'s two-part 0.x numbering, so with no argument
 * the second number goes up by one (0.28 → 0.29). package.json needs three parts,
 * so it gets the same version with ".0" added.
 *
 * Usage:
 *   npm run set-version            → next version
 *   npm run set-version -- 0.30    → exactly this version
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = path.join(rootDir, 'SpawnDefaultToken.js');
const scriptJsonPath = path.join(rootDir, 'script.json');
const packageJsonPath = path.join(rootDir, 'package.json');

const VERSION_LINE = /const version = '([^']*)';/;

const scriptJson = JSON.parse(fs.readFileSync(scriptJsonPath, 'utf8'));
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const source = fs.readFileSync(scriptPath, 'utf8');

const current = scriptJson.version;
let next = process.argv[2];
if (!next) {
  const [major, minor] = current.split('.').map(Number);
  if (!Number.isFinite(major) || !Number.isFinite(minor)) {
    console.error(
      `ERROR: Cannot work out the next version after "${current}". Give it explicitly.`
    );
    process.exit(1);
  }
  next = `${major}.${minor + 1}`;
}
if (!/^\d+\.\d+$/.test(next)) {
  console.error(`ERROR: "${next}" is not a two-part version such as 0.29.`);
  process.exit(1);
}
if (!VERSION_LINE.test(source)) {
  console.error('ERROR: The version line was not found in SpawnDefaultToken.js.');
  process.exit(1);
}

if (next !== current) {
  // keep the whole history, oldest first
  scriptJson.previousversions = [...new Set([...(scriptJson.previousversions || []), current])];
}
scriptJson.version = next;
packageJson.version = `${next}.0`;

fs.writeFileSync(scriptPath, source.replace(VERSION_LINE, `const version = '${next}';`));
fs.writeFileSync(scriptJsonPath, JSON.stringify(scriptJson, null, 2) + '\n');
fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
console.log(`Version set to ${next}`);
