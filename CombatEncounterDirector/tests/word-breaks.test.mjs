// Roll20's chat and handouts break a word that is wider than its button in the
// middle (German 'Einstellungen' did in TokenController). This draws every menu
// in every language with a bundle that notes each word too wide for its button.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { LOCALE_DEFINITIONS } from '../src/locales/index.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundle = fs.readFileSync(path.join(ROOT, 'CombatEncounterDirector.js'), 'utf8');
const NOTE = [
  'function textLines(text, room) {',
  '    for (const w of text.split(/\\s+/)) {',
  '      if (Array.from(w).reduce((s, c) => s + charWidth(c), 0) > room) log(`TOO WIDE|${w}|${text}`);',
  '    }',
].join('\n');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ced-'));
const file = path.join(dir, 'bundle.js');
fs.writeFileSync(file, bundle.replace('function textLines(text, room) {', NOTE));
process.env.CED_TEST_BUNDLE = file;
const { createSandbox } = await import('./roll20-stub.mjs');
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

const MENUS = [
  '!ced',
  '!ced config',
  '!ced help',
  '!ced deck all',
  '!ced deck scaling',
  '!ced deck positioning',
  '!ced deck admin',
  '!ced scale preset large',
  '!ced encounter list',
  '!ced journal rebuild',
];

test('the bundle still measures button labels where this test looks', () => {
  assert.ok(bundle.includes('function textLines(text, room) {'));
});

for (const { code } of LOCALE_DEFINITIONS) {
  test(`${code}: every word fits its button`, () => {
    const api = createSandbox({
      state: { CombatEncounterDirector: { config: { language: code } } },
    });
    api.ready();
    for (const menu of MENUS) api.command(menu);
    const wide = api.logs.filter((l) => l.startsWith('TOO WIDE|'));
    assert.ok(api.logs.length > 0);
    assert.deepEqual(wide, []);
  });
}
