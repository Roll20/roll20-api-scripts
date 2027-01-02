// Tests of the developer scripts: the locale checker and the coverage report.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { localeProblems } from '../scripts/check-locale.mjs';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const CHECK_LOCALE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'scripts',
  'check-locale.mjs'
);

test('every locale is complete', () => {
  const run = spawnSync(process.execPath, [CHECK_LOCALE], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout);
  assert.equal((run.stdout.match(/: ok$/gm) || []).length, 23);
});

test('check-locale fails for a locale that does not load', () => {
  const run = spawnSync(process.execPath, [CHECK_LOCALE, 'fr', 'xx'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^fr: ok$/m);
  assert.match(run.stdout, /^xx: 1 problems\n {2}does not load: /m);
});

test('check-locale finds missing, extra and damaged texts', () => {
  const english = {
    menu: { title: 'Menu', who: 'For {name}' },
    tips: ['One', 'Two'],
    queries: { dc: 'DC' },
  };
  const same = ['menu.title', 'menu.who', 'tips[0]', 'tips[1]', 'queries.dc'];
  assert.deepEqual(localeProblems(english, structuredClone(english), same), []);
  assert.deepEqual(
    localeProblems(english, {
      menu: { title: ' ', who: 'Pour {nom}', extra: 'x' },
      tips: ['Un'],
      queries: { dc: 'DD|DC' },
    }),
    [
      'menu.title: missing',
      'menu.who: placeholders {name} became {nom}',
      'menu.extra: not in en-US',
      'tips: needs an array of 2',
      'queries.dc: has | , { or } which break Roll20 queries',
    ]
  );
  assert.deepEqual(
    localeProblems(english, { menu: 'x', tips: ['Un', ''], queries: { dc: 'DD' } }),
    ['menu: missing', 'tips[1]: missing']
  );
});

test('check-locale finds text left in English, but not names and commands', () => {
  const english = { a: 'Zoom page', b: 'Roll20 Mod: !swap-tokens {n} --instant', c: 'Mod' };
  assert.deepEqual(localeProblems(english, { ...english, a: 'Zoomer la page' }), []);
  assert.deepEqual(localeProblems(english, english), ['a: still in English']);
  assert.deepEqual(localeProblems(english, english, ['a']), []);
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
