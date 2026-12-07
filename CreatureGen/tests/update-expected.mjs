// Saves the parser's current result for every corpus statblock as the
// expected result. Run after a deliberate parser change, then review the
// diff before committing it.
//
// Usage: node tests/update-expected.mjs

import fs from 'node:fs';
import path from 'node:path';
import { parseStatblock } from '../src/parse/index.js';
import { EXPECTED_DIR, corpus } from './statblock-variants.mjs';

fs.mkdirSync(EXPECTED_DIR, { recursive: true });
for (const { name, text } of corpus()) {
  const model = parseStatblock(text);
  fs.writeFileSync(path.join(EXPECTED_DIR, `${name}.json`), `${JSON.stringify(model, null, 2)}\n`);
  console.log(`saved ${name}`);
}
