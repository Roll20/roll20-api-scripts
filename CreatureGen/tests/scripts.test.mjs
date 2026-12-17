// Tests of the Mod's own tools: the coverage report and the translation check.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Runs the translation check.
 *
 * @param {...string} codes Locales to check (all when none).
 * @returns {{status: number, stdout: string}} Result.
 */
function checkLocale(...codes) {
  return spawnSync(process.execPath, [path.join('scripts', 'check-locale.mjs'), ...codes], {
    cwd: ROOT,
    encoding: 'utf8',
  });
}

describe('coverage report', () => {
  it('measures statements, not comments, text or closing braces', () => {
    const code = [
      '// A comment', // 1
      'const texts = {', // 2
      "  hello: 'Hello',", // 3
      '};', // 4
      'function f(a) {', // 5
      '  if (a) {', // 6
      '    return 1;', // 7
      '  }', // 8
      '  return [a].map((x) =>', // 9
      '    x + 1', // 10
      '  );', // 11
      '}', // 12
    ].join('\n');
    assert.deepEqual(statementLines(code), [2, 6, 7, 9, 10]);
  });
  it('gives inner V8 ranges their own count, whatever order they come in', () => {
    const functions = [
      { ranges: [{ startOffset: 2, endOffset: 4, count: 0 }] },
      { ranges: [{ startOffset: 0, endOffset: 99, count: 3 }] },
    ];
    assert.deepEqual([...charCounts('abcdef', functions)], [3, 3, 0, 0, 3, 3]);
  });
  it('finds where each line’s code starts, leaving out blank lines', () => {
    assert.deepEqual(codeLines('a\n\n  b'), [
      { line: 0, offset: 0, column: 0 },
      { line: 2, offset: 5, column: 2 },
    ]);
  });
  it('counts a file no test reaches as not covered, and ignores lines it does not measure', () => {
    const collector = createCollector();
    collector.addFile('src/a.js', 'run();\n// note\nstop();');
    collector.addFile('src/never.js', 'run();\nstop();');
    collector.addFile('src/empty.js', '// nothing to run');
    collector.addHit('src/a.js', 1, 2);
    collector.addHit('src/a.js', 1, 1);
    collector.addHit('src/a.js', 2, 5);
    collector.addHit('elsewhere.js', 1, 5);
    assert.equal(collector.has('src/a.js'), true);
    assert.equal(collector.has('src/empty.js'), false);
    const { lcov, files, percent } = collector.report();
    assert.equal(
      lcov,
      'SF:src/a.js\nDA:1,3\nDA:3,0\nLF:2\nLH:1\nend_of_record\n' +
        'SF:src/never.js\nDA:1,0\nDA:2,0\nLF:2\nLH:0\nend_of_record\n'
    );
    assert.deepEqual(
      files.map((f) => f.percent),
      [50, 0]
    );
    assert.equal(percent, 25);
    assert.equal(createCollector().report().percent, 0);
  });
  it('writes Windows paths with forward slashes', () => {
    const collector = createCollector();
    collector.addFile(String.raw`src\build\a.js`, 'run();');
    assert.match(collector.report().lcov, /^SF:src\/build\/a\.js$/m);
  });
});

describe('translations', () => {
  it('all have en-US’s keys and placeholders, and prompts Roll20 can show', () => {
    const { status, stdout } = checkLocale();
    assert.equal(status, 0, stdout);
    assert.match(stdout, /^fr: ok$/m);
    assert.doesNotMatch(stdout, /^en-US:/m, 'not checked against itself');
  });
  it('fail the check when a locale cannot be loaded', () => {
    const { status, stdout } = checkLocale('fr', 'xx');
    assert.equal(status, 1);
    assert.match(stdout, /^fr: ok$/m);
    assert.match(stdout, /^xx: 1 problems\n {2}does not load/m);
  });
});
