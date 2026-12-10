// Tests of the working parts of the coverage report (scripts/coverage-lib.mjs).

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

describe('coverage report', () => {
  it('lets inner V8 ranges overwrite the outer ones, whatever order they come in', () => {
    const functions = [
      { ranges: [{ startOffset: 2, endOffset: 4, count: 0 }] },
      { ranges: [{ startOffset: 0, endOffset: 99, count: 3 }] },
    ];
    assert.deepEqual([...charCounts('abcdef', functions)], [3, 3, 0, 0, 3, 3]);
  });

  it('finds where each line that is not blank starts', () => {
    assert.deepEqual(codeLines('a\n\n  b'), [
      { line: 0, offset: 0, column: 0 },
      { line: 2, offset: 5, column: 2 },
    ]);
  });

  it('measures statements, not comments, functions, braces or data', () => {
    const code = [
      '// a comment',
      'const data = {',
      "  text: 'a translation',",
      '};',
      'function f(x) {',
      '  if (x) {',
      '    return 1;',
      '  }',
      '  return [x].map(',
      '    (y) =>',
      '      y + 1',
      '  );',
      '}',
    ].join('\n');
    assert.deepEqual(statementLines(code), [2, 6, 7, 9, 11]);
  });

  it('reports hit and missed lines, and ignores lines and files it does not measure', () => {
    const collector = createCollector();
    collector.addFile('src\\b.js', 'one();\ntwo();');
    collector.addFile('src\\a.js', 'three();');
    collector.addFile('src\\empty.js', '// nothing to run');
    assert.equal(collector.has('src\\a.js'), true);
    assert.equal(collector.has('src\\empty.js'), false);
    collector.addHit('src\\b.js', 1, 2);
    collector.addHit('src\\b.js', 1, 3);
    collector.addHit('src\\b.js', 9, 1);
    collector.addHit('src\\other.js', 1, 1);
    const { lcov, files, percent } = collector.report();
    assert.equal(
      lcov,
      'SF:src/a.js\nDA:1,0\nLF:1\nLH:0\nend_of_record\n' +
        'SF:src/b.js\nDA:1,5\nDA:2,0\nLF:2\nLH:1\nend_of_record\n'
    );
    assert.deepEqual(files, [
      { file: 'src\\a.js', percent: 0 },
      { file: 'src\\b.js', percent: 50 },
    ]);
    assert.equal(Math.round(percent), 33);
    assert.equal(createCollector().report().percent, 0);
  });
});
