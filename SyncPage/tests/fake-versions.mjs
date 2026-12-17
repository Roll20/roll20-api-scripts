// Loaded before scripts/bump-version.mjs (node --import) so a test can run it
// without touching the Mod's own files. FAKE_SCRIPT holds what script.json
// says, as JSON. Each file it writes is printed as "WROTE <name> <JSON>".

import fs from 'node:fs';
import path from 'node:path';

const FILES = { 'script.json': process.env.FAKE_SCRIPT, 'package.json': '{"name":"test"}' };

const { readFileSync, writeFileSync } = fs;
fs.readFileSync = (file, ...rest) =>
  FILES[path.basename(String(file))] ?? readFileSync(file, ...rest);
fs.writeFileSync = (file, text, ...rest) => {
  const name = path.basename(String(file));
  if (name in FILES) {
    fs.writeSync(1, `WROTE ${name} ${JSON.stringify(JSON.parse(text))}\n`);
  } else {
    writeFileSync(file, text, ...rest);
  }
};
