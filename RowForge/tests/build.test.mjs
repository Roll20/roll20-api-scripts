// Tests of the build and version scripts. The real scripts run, but
// write-elsewhere.mjs keeps what they write out of the Mod folder.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PRELOAD = new URL('write-elsewhere.mjs', import.meta.url).href;
const OWN_FILES = ['script.json', 'package.json', 'RowForge.js', '1.0.0/RowForge.js'];

/**
 * Runs a script in a pretend Mod at a version, and checks that the real Mod's
 * files were left alone.
 *
 * @param {import('node:test').TestContext} context The test, which clears up afterwards.
 * @param {{version: string, previousversions?: string[]}} scriptJson What its script.json says.
 * @param {string} script Script name.
 * @param {string[]} args Arguments.
 * @returns {{status: number, stderr: string, read: (file: string) => string, versions: () => object}} Outcome.
 */
function run(context, scriptJson, script, ...args) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'rowforge-test-'));
  context.after(() => fs.rmSync(out, { recursive: true, force: true }));
  const own = () => OWN_FILES.map((file) => fs.readFileSync(path.join(ROOT, file), 'utf8'));
  const before = own();
  const { version } = scriptJson;
  const write = (file, data) => fs.writeFileSync(path.join(out, file), JSON.stringify(data));
  write('script.json', { name: 'RowForge', script: 'RowForge.js', ...scriptJson });
  write('package.json', { name: 'rowforge-roll20', version, type: 'module' });

  const { status, stderr } = spawnSync(
    process.execPath,
    [path.join(ROOT, 'scripts', script), ...args],
    {
      cwd: ROOT,
      encoding: 'utf8',
      // Through NODE_OPTIONS, so it also reaches a script that the script runs.
      env: { ...process.env, NODE_OPTIONS: `--import=${PRELOAD}`, RF_TEST_OUT: out },
    }
  );
  assert.deepEqual(own(), before, 'the Mod’s own files are unchanged');
  const read = (file) => fs.readFileSync(path.join(out, file), 'utf8');
  return {
    status,
    stderr,
    read,
    versions: () => {
      const mod = JSON.parse(read('script.json'));
      const pack = JSON.parse(read('package.json'));
      return { mod: mod.version, pack: pack.version, previous: mod.previousversions };
    },
  };
}

test('a bump raises the last number and remembers the old version', (context) => {
  const { status, stderr, versions } = run(context, { version: '1.2.9' }, 'bump-version.mjs');
  assert.equal(status, 0, stderr);
  assert.deepEqual(versions(), { mod: '1.2.10', pack: '1.2.10', previous: ['1.2.9'] });
});

test('only the last five releases are remembered, once each', (context) => {
  const previousversions = ['1.0.0', '1.0.1', '1.0.2', '1.0.3', '1.0.4', '1.0.4'];
  const { versions } = run(
    context,
    { version: '1.0.5', previousversions },
    'bump-version.mjs',
    '1.1.0'
  );
  assert.deepEqual(versions(), {
    mod: '1.1.0',
    pack: '1.1.0',
    previous: ['1.0.1', '1.0.2', '1.0.3', '1.0.4', '1.0.5'],
  });
});

test('setting the version it already has remembers nothing new', (context) => {
  const { versions } = run(
    context,
    { version: '1.0.1', previousversions: ['1.0.0'] },
    'bump-version.mjs',
    '1.0.1'
  );
  assert.deepEqual(versions().previous, ['1.0.0']);
});

test('a test version is counted up and never remembered as a release', (context) => {
  const alpha = run(context, { version: '1.1.0-alpha' }, 'bump-version.mjs');
  assert.deepEqual(alpha.versions(), { mod: '1.1.0-alpha.1', pack: '1.1.0-alpha.1', previous: [] });
  const ninth = run(
    context,
    { version: '1.1.0-beta.9', previousversions: ['1.0.0', '1.1.0-alpha.1'] },
    'bump-version.mjs'
  );
  assert.deepEqual(ninth.versions(), {
    mod: '1.1.0-beta.10',
    pack: '1.1.0-beta.10',
    previous: ['1.0.0'],
  });
});

test('a version it cannot read stops the bump, and the build with it', (context) => {
  for (const script of ['bump-version.mjs', 'build.mjs']) {
    const { status, stderr, versions, read } = run(context, { version: '1.0' }, script);
    assert.equal(status, 1, script);
    assert.match(stderr, /Cannot auto-bump malformed version "1.0"/);
    assert.equal(versions().mod, '1.0', 'nothing is written');
    assert.throws(() => read('RowForge.js'), /ENOENT/, 'and nothing is built');
  }
});

test('a build with --no-bump keeps the version and writes the script and an identical copy', (context) => {
  const { status, stderr, versions, read } = run(
    context,
    { version: '3.2.1' },
    'build.mjs',
    '--no-bump'
  );
  assert.equal(status, 0, stderr);
  assert.equal(versions().mod, '3.2.1');
  const built = read('RowForge.js');
  assert.match(built, / \* Version: 3\.2\.1\n/);
  assert.match(built, /const SCRIPT_VERSION = '3\.2\.1';/);
  assert.doesNotMatch(built, /__[A-Z]+_[A-Z]+__/, 'every build placeholder is filled in');
  assert.equal(read('3.2.1/RowForge.js'), built);
});

test('a build given a version sets it first', (context) => {
  const { status, stderr, versions, read } = run(
    context,
    { version: '3.2.1' },
    'build.mjs',
    '4.0.0'
  );
  assert.equal(status, 0, stderr);
  assert.deepEqual(versions(), { mod: '4.0.0', pack: '4.0.0', previous: ['3.2.1'] });
  assert.match(read('4.0.0/RowForge.js'), / \* Version: 4\.0\.0\n/);
});
