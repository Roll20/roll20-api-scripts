// The coverage report's working parts (scripts/coverage-lib.mjs): only lines
// that start a statement count, so comments cannot make the figure look good.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const CODE = `// A comment.
const a = 1;

/**
 * More comment.
 */
function f(x) {
  if (x) {
    return 'yes';
  }
  return {
    long: 1,
    object: 2,
  };
}
const g = (x) =>
  x + 1;
`;

test('only lines that start a statement are measured', () => {
  assert.deepEqual(statementLines(CODE), [2, 8, 9, 11, 16, 17]);
});

test('an inner range that did not run overrides the function that did', () => {
  const code = 'abcdefghij';
  const counts = charCounts(code, [
    {
      ranges: [
        { startOffset: 0, endOffset: 10, count: 3 },
        { startOffset: 4, endOffset: 7, count: 0 },
      ],
    },
  ]);
  assert.deepEqual([...counts], [3, 3, 3, 3, 0, 0, 0, 3, 3, 3]);
});

test('lines are found by their first character, skipping blank ones', () => {
  assert.deepEqual(codeLines('a\n\n  b'), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 5, column: 2 },
  ]);
});

test('the report counts hits on measured lines only', () => {
  const collector = createCollector();
  collector.addFile('src\\a.js', CODE);
  collector.addFile('src/empty.js', '// Nothing to run.\n');
  assert.equal(collector.has('src\\a.js'), true);
  assert.equal(collector.has('src/empty.js'), false);
  collector.addHit('src\\a.js', 1, 5);
  collector.addHit('src\\a.js', 2, 1);
  collector.addHit('src\\a.js', 2, 2);
  collector.addHit('src\\a.js', 8, 0);
  collector.addHit('src/unknown.js', 2, 1);
  const { lcov, files, percent } = collector.report();
  assert.match(lcov, /^SF:src\/a\.js\nDA:2,3\nDA:8,0\n/);
  assert.match(lcov, /LF:6\nLH:1\nend_of_record\n$/);
  assert.equal(files.length, 1);
  assert.equal(Math.round(percent), 17);
});

test('a report with no files is 0%', () => {
  assert.equal(createCollector().report().percent, 0);
});
