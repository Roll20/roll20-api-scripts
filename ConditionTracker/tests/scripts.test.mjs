// The build, version and coverage scripts. They write to the Mod folder, so
// these run them in a temporary copy of it. The coverage run counts a copy's
// scripts as the real ones by its folder name (see scripts/coverage.mjs).

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const COPY = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-mod-copy-'));
const MODULES = path.join(COPY, 'node_modules');

for (const name of ['script.json', 'package.json', 'rollup.config.js', 'src', 'scripts']) {
  fs.cpSync(path.join(ROOT, name), path.join(COPY, name), { recursive: true });
}
fs.symlinkSync(path.join(ROOT, 'node_modules'), MODULES, 'junction');

after(() => {
  fs.unlinkSync(MODULES); // the link only, before anything is deleted recursively
  fs.rmSync(COPY, { recursive: true, force: true });
});

const read = (...parts) => fs.readFileSync(path.join(COPY, ...parts), 'utf8');
const versions = () => {
  const { version, previousversions } = JSON.parse(read('script.json'));
  return {
    version,
    previous: previousversions[0],
    package: JSON.parse(read('package.json')).version,
  };
};

/** Runs one of the copy's scripts, which must succeed. */
function run(script, ...args) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // or a test run inside this one reports nothing
  const result = spawnSync(process.execPath, [path.join('scripts', script), ...args], {
    cwd: COPY,
    encoding: 'utf8',
    env,
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('a --no-bump build keeps the version and writes the same bundle twice', () => {
  const before = versions();
  run('build.mjs', '--no-bump');
  assert.deepEqual(versions(), before);
  const bundle = read('ConditionTracker.js');
  assert.match(bundle, new RegExp(`Version: ${before.version}`));
  assert.equal(read(before.version, 'ConditionTracker.js'), bundle);
});

test('a build can set the version; a bump raises its last number', () => {
  const { version: start } = versions();
  run('build.mjs', '8.1.0');
  assert.deepEqual(versions(), { version: '8.1.0', previous: start, package: '8.1.0' });
  assert.match(read('8.1.0', 'ConditionTracker.js'), /Version: 8\.1\.0/);
  run('bump-version.mjs'); // what a build without a version runs first
  assert.equal(versions().version, '8.1.1');
  assert.equal(versions().previous, '8.1.0');
});

test('the coverage report counts the lines of src/ that the tests ran', () => {
  fs.mkdirSync(path.join(COPY, 'tests'));
  for (const name of ['roll20-stub.mjs', 'game.mjs']) {
    fs.cpSync(path.join(ROOT, 'tests', name), path.join(COPY, 'tests', name));
  }
  fs.writeFileSync(
    path.join(COPY, 'tests', 'tiny.test.mjs'),
    "import { test } from 'node:test';\nimport { game } from './game.mjs';\ntest('starts', () => game());\n"
  );
  assert.match(run('coverage.mjs'), /all files +\d+\.\d%/);
  const records = read('coverage', 'lcov.info').split('end_of_record');
  const hits = (file) => Number(/^LH:(\d+)$/m.exec(records.find((r) => r.includes(file)))[1]);
  assert.ok(hits('SF:src/ready.js') > 0, 'run at start-up');
  assert.equal(hits('SF:src/cleanup.js'), 0, 'never run');
});

test('coverage measures the lines that start a statement, not comments or text', () => {
  const code = [
    '// a comment',
    'const text = {',
    "  a: 'locale text',",
    '};',
    'const double = (n) =>',
    '  n * 2;',
    'if (text) {',
    '  double(1);',
    '}',
  ].join('\n');
  assert.deepEqual(statementLines(code), [2, 5, 6, 7, 8]);
});

test('coverage counts of an inner block replace those of the code around it', () => {
  const range = (startOffset, endOffset, count) => ({ startOffset, endOffset, count });
  const functions = [{ ranges: [range(0, 99, 3), range(4, 6, 0)] }, { ranges: [range(1, 3, 7)] }];
  assert.deepEqual([...charCounts('abcdefgh', functions)], [3, 7, 7, 3, 0, 0, 3, 3]);
  assert.deepEqual(codeLines('a\n\n  b'), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 5, column: 2 },
  ]);
});

test('the lcov report lists each measured line and the share of them that ran', () => {
  const collector = createCollector();
  collector.addFile('src\\b.js', 'go();\nstop();');
  collector.addFile('src\\a.js', 'go();');
  collector.addFile('src\\comment.js', '// nothing to run');
  collector.addHit('src\\b.js', 1, 2);
  collector.addHit('src\\b.js', 1, 1);
  collector.addHit('src\\b.js', 9, 1); // not a measured line
  collector.addHit('src\\other.js', 1, 1); // not a measured file
  assert.equal(collector.has('src\\a.js'), true);
  assert.equal(collector.has('src\\comment.js'), false);
  const { lcov, files, percent } = collector.report();
  assert.equal(
    lcov,
    'SF:src/a.js\nDA:1,0\nLF:1\nLH:0\nend_of_record\n' +
      'SF:src/b.js\nDA:1,3\nDA:2,0\nLF:2\nLH:1\nend_of_record\n'
  );
  assert.deepEqual(files, [
    { file: 'src\\a.js', percent: 0 },
    { file: 'src\\b.js', percent: 50 },
  ]);
  assert.equal(Math.round(percent), 33);
});
