// Tests for the build tools: the working parts of the coverage report.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

test('coverage measures statements, not comments, blank lines or text', () => {
  const code = [
    '// a comment',
    'const a = {',
    "  text: 'some text',",
    '};',
    '',
    'if (a) {',
    '  go();',
    '}',
    'const f = (x) =>',
    '  x + 1;',
    ';',
  ].join('\n');
  assert.deepEqual(statementLines(code), [2, 6, 7, 9, 10]);
  assert.deepEqual(codeLines('a\n\n  b'), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 5, column: 2 },
  ]);
});

test('coverage takes the count of the innermost block', () => {
  const counts = charCounts('abcdef', [
    { ranges: [{ startOffset: 0, endOffset: 6, count: 3 }] },
    { ranges: [{ startOffset: 2, endOffset: 4, count: 0 }] },
  ]);
  assert.deepEqual([...counts], [3, 3, 0, 0, 3, 3]);
});

test('the coverage report counts a file the tests never reach', () => {
  const collector = createCollector();
  collector.addFile('src\\b.js', 'one();\ntwo();');
  collector.addFile('src\\a.js', 'one();\ntwo();');
  collector.addFile('src\\empty.js', '// nothing to run');
  assert.equal(collector.has('src\\a.js'), true);
  assert.equal(collector.has('src\\empty.js'), false);
  collector.addHit('src\\a.js', 1, 2);
  collector.addHit('src\\a.js', 1, 1);
  collector.addHit('src\\a.js', 9, 1);
  collector.addHit('src\\none.js', 1, 1);
  const { lcov, files, percent } = collector.report();
  assert.equal(percent, 25);
  assert.deepEqual(files, [
    { file: 'src\\a.js', percent: 50 },
    { file: 'src\\b.js', percent: 0 },
  ]);
  assert.match(lcov, /^SF:src\/a\.js\nDA:1,3\nDA:2,0\nLF:2\nLH:1\nend_of_record\n/);
  assert.equal(createCollector().report().percent, 0);
});
