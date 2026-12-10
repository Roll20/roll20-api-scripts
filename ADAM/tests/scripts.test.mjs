// Tests of the developer scripts: the locale sync and the coverage report.
// Every sync-locales run here is a dry run or fails before it starts, so the
// tests never reach the translation service or change a locale.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES = path.join(ROOT, 'src', 'locales', 'locale');

/**
 * Runs sync-locales as a dry run.
 *
 * @param {...string} args Arguments.
 * @returns {{status: number, out: string}} Exit code and everything printed.
 */
function sync(...args) {
  const script = path.join(ROOT, 'scripts', 'sync-locales.mjs');
  const run = spawnSync(process.execPath, [script, '--dry-run', ...args], { encoding: 'utf8' });
  return { status: run.status, out: run.stdout + run.stderr };
}

/**
 * Reads every locale file.
 *
 * @returns {string[]} The files' text.
 */
function localeTexts() {
  return fs.readdirSync(LOCALES).map((f) => fs.readFileSync(path.join(LOCALES, f), 'utf8'));
}

test('sync-locales lists reworded keys to translate without changing a file', () => {
  const before = localeTexts();
  const { status, out } = sync('--locale=fr', '--keys', 'errors.noDrafts,menu.help');
  assert.equal(status, 0, out);
  assert.match(out, /fr: would translate \d+.*errors\.noDrafts/);
  assert.match(out, /menu\.help/);
  assert.doesNotMatch(out, /\b(de|es): /, 'only the locale asked for');
  assert.deepEqual(localeTexts(), before);
});

test('sync-locales takes a key that holds others, and lists every locale', () => {
  const { status, out } = sync('--keys=menu.states', '--concurrency=2');
  assert.equal(status, 0, out);
  assert.equal((out.match(/: would translate /g) || []).length, 23);
  assert.match(out, /de: would translate .*menu\.states\./);
});

test('sync-locales --regenerate lists far more than a list of keys does', () => {
  const count = (out) => Number(/would translate (\d+)/.exec(out)[1]);
  const keys = count(sync('nl', '--keys=menu.help').out);
  assert.ok(count(sync('nl', '--regenerate').out) > keys + 100);
});

test('sync-locales refuses arguments it cannot use', () => {
  const cases = [
    [['--locale=en-US'], /en-US is the source locale/],
    [['--locale', 'xx'], /No locale found matching: xx/],
    [['--locale'], /Missing locale value/],
    [['--locale=fr', 'de'], /Conflicting locale values provided: fr, de/],
    [['--keys'], /Missing key paths/],
    [['--keys=menu.nothing'], /Not in en-US: menu\.nothing/],
    [['--concurrency=0'], /whole number of 1 or more/],
  ];
  for (const [args, message] of cases) {
    const { status, out } = sync(...args);
    assert.equal(status, 1, args.join(' '));
    assert.match(out, message);
  }
});

test('coverage measures the lines that start a statement, not comments or text', () => {
  const code = [
    '// A comment',
    'import fs from "node:fs";',
    'export const text = {',
    '  a: "one",',
    '};',
    'export function f(x) {',
    '  // why',
    '  if (x) {',
    '    return [1].map((n) =>',
    '      n + 1',
    '    );',
    '  }',
    '  return null;',
    '}',
  ].join('\n');
  assert.deepEqual(statementLines(code), [3, 8, 9, 10, 13]);
});

test('coverage counts come from the innermost V8 range', () => {
  const code = 'ab\n\n  cd';
  assert.deepEqual(codeLines(code), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 6, column: 2 },
  ]);
  const ranges = [
    { startOffset: 6, endOffset: 99, count: 0 },
    { startOffset: 0, endOffset: 8, count: 3 },
  ];
  assert.deepEqual([...charCounts(code, [{ ranges }])], [3, 3, 3, 3, 3, 3, 0, 0]);
});

test('the coverage report is lcov, with a line never run counted against it', () => {
  const c = createCollector();
  c.addFile(String.raw`src\b.js`, 'one();\ntwo();\n');
  c.addFile('src/a.js', '// nothing to run\n');
  assert.equal(c.has(String.raw`src\b.js`), true);
  assert.equal(c.has('src/a.js'), false, 'a file with no statements is left out');
  c.addHit(String.raw`src\b.js`, 1, 2);
  c.addHit(String.raw`src\b.js`, 1, 1);
  c.addHit(String.raw`src\b.js`, 9, 1);
  c.addHit('src/other.js', 1, 1);
  const { lcov, files, percent } = c.report();
  assert.equal(lcov, 'SF:src/b.js\nDA:1,3\nDA:2,0\nLF:2\nLH:1\nend_of_record\n');
  assert.deepEqual(files, [{ file: String.raw`src\b.js`, percent: 50 }]);
  assert.equal(percent, 50);
  assert.equal(createCollector().report().percent, 0);
});
