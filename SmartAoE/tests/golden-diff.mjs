// Shows how the current build differs from tests/golden/scenarios.json, scenario by scenario.
// Usage: node tests/golden-diff.mjs [name filter]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS, runScenario } from './scenarios.mjs';

const golden = JSON.parse(
  fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'golden', 'scenarios.json'), 'utf8'),
);
const filter = process.argv[2] || '';
const lines = (v) =>
  Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))) : [JSON.stringify(v)];
for (const name of Object.keys(SCENARIOS).filter((n) => n.includes(filter))) {
  const got = await runScenario(name);
  const want = golden[name];
  const out = [];
  got.steps.forEach((step, i) => {
    for (const key of ['chat', 'logs', 'fx', 'order']) {
      const a = lines(want.steps[i]?.[key] || []);
      const b = lines(step[key]);
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        out.push(`  step ${i} (${step.step.slice(0, 60)}) ${key}:`);
        a.filter((x) => !b.includes(x)).forEach((x) => out.push(`    - ${x.slice(0, 200)}`));
        b.filter((x) => !a.includes(x)).forEach((x) => out.push(`    + ${x.slice(0, 200)}`));
      }
    }
  });
  for (const key of ['objects', 'state', 'sheets']) {
    const a = lines(key === 'state' ? want.state?.links || [] : want[key]);
    const b = lines(key === 'state' ? got.state?.links || [] : got[key]);
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      out.push(`  ${key}:`);
      a.filter((x) => !b.includes(x)).forEach((x) => out.push(`    - ${x.slice(0, 200)}`));
      b.filter((x) => !a.includes(x)).forEach((x) => out.push(`    + ${x.slice(0, 200)}`));
    }
  }
  if (out.length) console.log(`== ${name}\n${out.join('\n')}`);
}
