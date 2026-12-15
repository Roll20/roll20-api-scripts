// Loaded before scripts/bump-version.mjs (node --import) so a test can run it
// on a made-up script.json and package.json: neither real file is read or
// written. FAKE_SCRIPT_JSON holds script.json; each file the script writes is
// printed as "WROTE <name> <JSON>".

import fs from 'node:fs';
import path from 'node:path';

const FAKES = { 'script.json': process.env.FAKE_SCRIPT_JSON, 'package.json': '{"name":"x"}' };
const { readFileSync } = fs;

fs.readFileSync = (file, ...rest) =>
  FAKES[path.basename(String(file))] ?? readFileSync(file, ...rest);
fs.writeFileSync = (file, text) =>
  fs.writeSync(1, `WROTE ${path.basename(file)} ${JSON.stringify(JSON.parse(text))}\n`);
