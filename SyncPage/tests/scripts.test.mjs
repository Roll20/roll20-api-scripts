// Tests of the developer scripts: the line counting behind npm run coverage.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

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
