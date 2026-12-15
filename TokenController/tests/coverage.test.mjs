// Tests the working parts of the coverage report (scripts/coverage-lib.mjs):
// a figure that counts lines it should not would hide untested code.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const CODE = [
  '// A comment.', // 1
  '/**', // 2
  ' * More comment.', // 3
  ' */', // 4
  'export function pick(list) {', // 5
  '  if (!list) {', // 6
  '    return null;', // 7
  '  }', // 8
  '', // 9
  '  const good = list.filter(', // 10
  '    (n) =>', // 11
  '      n > 1', // 12
  '  );', // 13
  '  return good;', // 14
  '}', // 15
].join('\n');

test('only lines that start a statement are measured, not comments, brackets or blanks', () => {
  assert.deepEqual(statementLines(CODE), [6, 7, 10, 12, 14]);
  assert.deepEqual(statementLines('// Nothing here.\nexport default {\n  hello: 1,\n};\n'), []);
});

test('inner V8 ranges overrule the ranges round them, in any order', () => {
  const inner = { ranges: [{ startOffset: 2, endOffset: 4, count: 0 }] };
  const outer = { ranges: [{ startOffset: 0, endOffset: 99, count: 3 }] };
  assert.deepEqual([...charCounts('abcdef', [inner, outer])], [3, 3, 0, 0, 3, 3]);
});

test('lines are found by their first character that is not a blank', () => {
  assert.deepEqual(codeLines('a\n\n  b'), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 5, column: 2 },
  ]);
});

test('the report counts unhit lines and ignores hits on lines that are not measured', () => {
  const collector = createCollector();
  collector.addFile('src\\pick.js', CODE);
  collector.addFile('src\\words.js', '// No statements.');
  assert.equal(collector.has('src\\pick.js'), true);
  assert.equal(collector.has('src\\words.js'), false);
  collector.addHit('src\\pick.js', 1, 9);
  collector.addHit('src\\other.js', 6, 9);
  collector.addHit('src\\pick.js', 6, 2);
  collector.addHit('src\\pick.js', 6, 1);
  collector.addHit('src\\pick.js', 7, 0);
  const { lcov, percent, files } = collector.report();
  assert.equal(
    lcov,
    'SF:src/pick.js\nDA:6,3\nDA:7,0\nDA:10,0\nDA:12,0\nDA:14,0\nLF:5\nLH:1\nend_of_record\n'
  );
  assert.equal(percent, 20);
  assert.deepEqual(files, [{ file: 'src\\pick.js', percent: 20 }]);
  assert.equal(createCollector().report().percent, 0);
});
