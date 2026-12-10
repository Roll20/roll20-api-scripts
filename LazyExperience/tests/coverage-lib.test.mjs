// Unit tests for the working parts of `npm run coverage`.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

test('charCounts lets an inner block overwrite the function that holds it', () => {
  const code = 'if (x) { a(); } b();';
  const inner = { startOffset: 7, endOffset: 15, count: 0 };
  const outer = { startOffset: 0, endOffset: 999, count: 3 };
  // V8's order is not guaranteed, so the inner range is given first.
  const counts = charCounts(code, [{ ranges: [inner] }, { ranges: [outer] }]);
  assert.equal(counts.length, code.length);
  assert.equal(counts[0], 3);
  assert.equal(counts[code.indexOf('a()')], 0);
  assert.equal(counts[code.indexOf('b()')], 3);
});

test('codeLines finds where each line’s text starts and leaves blank lines out', () => {
  assert.deepEqual(codeLines('a;\n\n   \n  b;'), [
    { line: 0, offset: 0, column: 0 },
    { line: 3, offset: 10, column: 2 },
  ]);
});

test('statementLines measures statements, not comments, object text or blocks', () => {
  const code = [
    '// A comment', // 1
    'const text = {', // 2
    "  label: 'Words',", // 3
    '};', // 4
    'export function f(n) {', // 5
    '  if (n) {', // 6
    '    return n;', // 7
    '  }', // 8
    '  ;', // 9
    '  return [1].map(', // 10
    '    (v) =>', // 11
    '      v + 1', // 12
    '  );', // 13
    '}', // 14
  ].join('\n');
  assert.deepEqual(statementLines(code), [2, 6, 7, 10, 12]);
});

test('the collector reports only measured lines, with unreached files as not covered', () => {
  const collector = createCollector();
  collector.addFile('src\\b.js', 'one();\n// note\ntwo();');
  collector.addFile('src\\a.js', 'never();');
  collector.addFile('src\\empty.js', '// only a comment');
  assert.equal(collector.has('src\\b.js'), true);
  assert.equal(collector.has('src\\empty.js'), false);
  collector.addHit('src\\b.js', 1, 2);
  collector.addHit('src\\b.js', 1, 3); // counts from several test files add up
  collector.addHit('src\\b.js', 2, 9); // a comment line
  collector.addHit('src\\other.js', 1, 9); // a file that is not measured
  const { lcov, files, percent } = collector.report();
  assert.equal(
    lcov,
    [
      'SF:src/a.js',
      'DA:1,0',
      'LF:1',
      'LH:0',
      'end_of_record',
      'SF:src/b.js',
      'DA:1,5',
      'DA:3,0',
      'LF:2',
      'LH:1',
      'end_of_record',
      '',
    ].join('\n')
  );
  assert.deepEqual(files, [
    { file: 'src\\a.js', percent: 0 },
    { file: 'src\\b.js', percent: 50 },
  ]);
  assert.equal(Math.round(percent), 33);
  assert.equal(createCollector().report().percent, 0);
});
