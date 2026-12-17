// Tests of the coverage report from end to end: scripts/coverage.mjs runs for
// real on a tiny stand-in Mod, kept to a temporary folder by
// coverage-sandbox.mjs.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const CHECK_LOCALE = path.join(ROOT, 'scripts', 'check-locale.mjs');

// Line 3 only runs for nobody.
const MOD = {
  'package.json': '{"type":"module"}',
  'src/index.js': [
    'globalThis.greet = (name) => {',
    '  if (!name) {',
    "    return 'nobody';",
    '  }',
    '  return name;',
    '};',
  ].join('\n'),
  'rollup.config.js': `
    import fs from 'node:fs';
    export default {
      input: ${JSON.stringify(path.join(ROOT, 'src', 'index.js'))},
      plugins: [{ name: 'x', resolveId: (id) => id, load: (id) => fs.readFileSync(id, 'utf8') }],
      output: [{ intro: 'const X = (() => {', outro: '})();' }],
    };`,
  'coverage/lcov.info': 'from last time',
  'coverage/v8/old.json': 'not JSON',
  'tests/helper.mjs': "throw new Error('only *.test.mjs files are tests');",
};

/**
 * Measures the stand-in Mod.
 *
 * @param {object} t Test context (the folder goes when the test ends).
 * @param {string} greeted What its test expects greet('Ada') to return.
 * @returns {{status: number, out: string, lcov: string, files: string[]}} Exit code, output, report and what is left in coverage/.
 */
function measure(t, greeted) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hc-coverage-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const files = {
    ...MOD,
    'tests/greet.test.mjs': `
      import assert from 'node:assert/strict';
      import { spawnSync } from 'node:child_process';
      import fs from 'node:fs';
      import { test } from 'node:test';
      import { pathToFileURL } from 'node:url';
      import vm from 'node:vm';
      const bundle = process.env.HC_TEST_BUNDLE;
      test('greets by name', () => {
        const filename = pathToFileURL(bundle).href;
        vm.runInThisContext(fs.readFileSync(bundle, 'utf8'), { filename });
        assert.equal(globalThis.greet('Ada'), ${JSON.stringify(greeted)});
      });
      test('runs a script', () => {
        const env = { ...process.env, NODE_OPTIONS: '' };
        const run = spawnSync(process.execPath, [${JSON.stringify(CHECK_LOCALE)}, 'fr'], { encoding: 'utf8', env });
        assert.equal(run.stdout.trim(), 'fr: ok');
      });`,
  };
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  }
  const env = {
    ...process.env,
    NODE_OPTIONS: `--import=${pathToFileURL(path.join(HERE, 'coverage-sandbox.mjs')).href}`,
    SANDBOX_DIR: dir,
  };
  // Without this, the test runner inside refuses to run inside a test
  delete env.NODE_TEST_CONTEXT;
  const script = path.join(ROOT, 'scripts', 'coverage.mjs');
  const run = spawnSync(process.execPath, [script], { cwd: ROOT, encoding: 'utf8', env });
  const out = run.stdout + run.stderr;
  assert.match(out, /Line coverage/, 'the report was made');
  return {
    status: run.status,
    out,
    lcov: fs.readFileSync(path.join(dir, 'coverage', 'lcov.info'), 'utf8'),
    files: fs.readdirSync(path.join(dir, 'coverage')),
  };
}

test('coverage is measured in src/ lines, through the bundle the tests load, and in scripts/', (t) => {
  const { status, out, lcov, files } = measure(t, 'Ada');
  assert.equal(status, 0, out);
  const [, index] = /^SF:src\/index\.js\n([\s\S]*?)end_of_record/m.exec(lcov);
  assert.match(index, /^DA:2,1$/m, 'the test ran line 2');
  assert.match(index, /^DA:3,0$/m, 'no test ran line 3');
  assert.match(index, /^DA:5,1$/m, 'the test ran line 5');
  const [, ran] = /^SF:scripts\/check-locale\.mjs\n([\s\S]*?)end_of_record/m.exec(lcov);
  assert.match(ran, /^DA:\d+,[1-9]/m, 'a script the tests run is counted');
  const [, unused] = /^SF:scripts\/bump-version\.mjs\n([\s\S]*?)end_of_record/m.exec(lcov);
  assert.match(unused, /^LH:0$/m, 'a script no test runs counts as not covered');
  assert.doesNotMatch(lcov, /SF:(?!src\/|scripts\/)/, 'the tests themselves are left out');
  assert.match(out, /src.index\.js +\d+\.\d%/);
  assert.equal(files.includes('v8'), false, 'the raw data is tidied away');
});

test('a failing test fails the coverage run, which still reports', (t) => {
  const { status, out, lcov } = measure(t, 'Grace');
  assert.equal(status, 1, out);
  assert.match(out, /greets by name/);
  assert.match(lcov, /^SF:src\/index\.js$/m);
});
