/* Checks that every recorded scenario still gives exactly the recorded chat, objects and state. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS, runScenario } from './scenarios.mjs';

const golden = JSON.parse(
  fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'golden', 'scenarios.json'), 'utf8'),
);

for (const name of Object.keys(SCENARIOS)) {
  test(`scenario: ${name}`, async () => {
    const got = await runScenario(name);
    assert.deepEqual(got.steps, golden[name].steps);
    assert.deepEqual(got.state, golden[name].state);
    assert.deepEqual(got.objects, golden[name].objects);
    assert.deepEqual(got.sheets, golden[name].sheets);
  });
}
