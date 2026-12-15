// Records tests/golden/scenarios.json from the current build. Run it only on
// code whose behaviour you trust (before a refactor), then commit the file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS, runScenario } from './scenarios.mjs';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'golden', 'scenarios.json');
const golden = {};
for (const name of Object.keys(SCENARIOS)) {
  golden[name] = await runScenario(name);
}
fs.writeFileSync(out, JSON.stringify(golden, null, 1) + '\n');
console.log(`Recorded ${Object.keys(golden).length} scenarios in ${out}`);
