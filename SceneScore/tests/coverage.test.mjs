// Tests of scripts/coverage.mjs, on a tiny Mod in a temporary folder.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { charCounts, codeLines, measure } from '../scripts/coverage.mjs';

// The tiny Mod's only test: it loads the bundle into a sandbox, as the real
// tests do, and imports one src/ file directly.
const TINY_TEST = `import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { twice } from '../src/twice.js';

test('tiny', () => {
  const file = process.env.SS_TEST_BUNDLE;
  const sandbox = vm.createContext({});
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: pathToFileURL(file).href });
  assert.equal(sandbox.answer, EXPECTED);
  assert.equal(twice(2), 4);
});
`;

/** Makes the tiny Mod, removed after the test. */
function tinyMod(t) {
  const made = fs.mkdtempSync(path.join(os.tmpdir(), 'scenescore-'));
  const root = fs.realpathSync.native(made);
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (name, text) => {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  };
  write('package.json', '{ "type": "module" }\n');
  write(
    'rollup.config.js',
    `import path from 'node:path';
export default {
  input: path.join(import.meta.dirname, 'src', 'index.js'),
  plugins: [],
  output: [{ intro: '(() => {', outro: '})();' }],
};
`
  );
  write('src/twice.js', 'export function twice(n) {\n  return n * 2;\n}\n');
  write(
    'src/index.js',
    `import { twice } from './twice.js';
function unused() {
  return 'never';
}
globalThis.answer = twice(21);
globalThis.unused = unused;
`
  );
  return { root, write };
}

test('coverage: inner ranges overwrite the outer ones that hold them', () => {
  const functions = [
    { ranges: [{ startOffset: 2, endOffset: 4, count: 0 }] },
    { ranges: [{ startOffset: 0, endOffset: 99, count: 3 }] },
    { ranges: [{ startOffset: 0, endOffset: 1, count: 5 }] },
  ];
  assert.deepEqual([...charCounts('abcdef', functions)], [5, 3, 0, 0, 3, 3]);
});

test('coverage: blank lines and comments are not code', () => {
  const code = '// note\n\n  a();\n/**\n * doc\n */\nb();';
  assert.deepEqual(codeLines(code), [
    { line: 2, offset: 11, column: 2 },
    { line: 6, offset: 31, column: 0 },
  ]);
});

test('coverage: the report counts the src/ lines that ran, and those that did not', async (t) => {
  const { root, write } = tinyMod(t);
  write('tests/tiny.test.mjs', TINY_TEST.replace('EXPECTED', '42'));
  const { status, summary } = await measure(root, 'ignore');
  assert.equal(status, 0);
  assert.match(summary, /^all files\s+\d+\.\d%$/m);
  const report = fs.readFileSync(path.join(root, 'coverage', 'lcov.info'), 'utf8');
  const record = (file) => report.split('end_of_record').find((r) => r.includes(`SF:${file}\n`));
  assert.match(record('src/index.js'), /^DA:3,0$/m);
  assert.match(record('src/index.js'), /^DA:5,[1-9]/m);
  assert.match(record('src/twice.js'), /^DA:2,[1-9]/m);
  assert.equal(fs.existsSync(path.join(root, 'coverage', 'v8')), false);
});

test('coverage: a failing test fails the run, and the report is still written', async (t) => {
  const { root, write } = tinyMod(t);
  write('tests/tiny.test.mjs', TINY_TEST.replace('EXPECTED', '0'));
  const { status } = await measure(root, 'ignore');
  assert.equal(status, 1);
  assert.ok(fs.existsSync(path.join(root, 'coverage', 'lcov.info')));
});
