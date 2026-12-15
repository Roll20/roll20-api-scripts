// Tests of the developer scripts that write files: the version and the build.
// Each runs for real, kept to a temporary folder by script-sandbox.mjs.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const SANDBOX = pathToFileURL(path.join(HERE, 'script-sandbox.mjs')).href;

// A small Mod at this version
const modFiles = (version, previousversions) => ({
  'SpawnDefaultToken.js': `const a = 1;\nconst version = '${version}';\n`,
  'script.json': JSON.stringify({ name: 'X', version, previousversions }),
  'package.json': JSON.stringify({ name: 'x', version: `${version}.0` }),
});

// Starts a script in a temporary folder that holds these files. The folder goes when the test ends
function start(t, script, args, files, env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spawn-tools-'));
  for (const [file, text] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, file), text);
  }
  const child = spawn(process.execPath, [path.join(ROOT, 'scripts', script), ...args], {
    cwd: ROOT,
    env: { ...process.env, NODE_OPTIONS: `--import=${SANDBOX}`, SANDBOX_DIR: dir, ...env },
  });
  const done = { out: '', status: undefined };
  child.stdout.on('data', (text) => (done.out += text));
  child.stderr.on('data', (text) => (done.out += text));
  const closed = once(child, 'close').then(([status]) => Object.assign(done, { status }));
  t.after(async () => {
    child.stdin.end();
    await closed;
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
  return {
    child,
    closed,
    out: () => done.out,
    dir,
    read,
    json: (file) => JSON.parse(read(file)),
    has: (file) => fs.existsSync(path.join(dir, file)),
  };
}

// Runs a script to its end
async function run(...args) {
  const ran = start(...args);
  const { status } = await ran.closed;
  return { ...ran, status, out: ran.out() };
}

describe('setting the version', () => {
  it('adds one to the second number, or uses the version given', async (t) => {
    for (const [from, args, to] of [
      ['0.28', [], '0.29'],
      ['0.9', [], '0.10'],
      ['0.28', ['1.0'], '1.0'],
    ]) {
      const done = await run(t, 'set-version.mjs', args, modFiles(from));
      assert.equal(done.status, 0, done.out);
      assert.match(done.out, new RegExp(`Version set to ${to}`));
      assert.equal(done.json('script.json').version, to);
      assert.equal(done.json('package.json').version, `${to}.0`);
      assert.equal(
        done.read('SpawnDefaultToken.js'),
        `const a = 1;\nconst version = '${to}';\n`,
        'only the version line changes'
      );
    }
  });

  it('keeps every old version, oldest first, with no repeats', async (t) => {
    const history = async (...args) =>
      (await run(t, 'set-version.mjs', ...args)).json('script.json').previousversions;
    assert.deepEqual(await history([], modFiles('0.28', ['0.0', '0.27'])), ['0.0', '0.27', '0.28']);
    assert.deepEqual(await history([], modFiles('0.28', ['0.27', '0.28'])), ['0.27', '0.28']);
    assert.deepEqual(await history([], modFiles('0.0')), ['0.0'], 'the first update');
    assert.deepEqual(await history(['0.28'], modFiles('0.28', ['0.27'])), ['0.27'], 'no change');
  });

  it('changes nothing when the version makes no sense', async (t) => {
    const noLine = { ...modFiles('0.28'), 'SpawnDefaultToken.js': 'const a = 1;\n' };
    for (const [args, files, reason] of [
      [['0.29.1'], modFiles('0.28'), /"0\.29\.1" is not a two-part version/],
      [['next'], modFiles('0.28'), /"next" is not a two-part version/],
      [[], modFiles('one'), /Cannot work out the next version after "one"/],
      [[], noLine, /The version line was not found/],
    ]) {
      const done = await run(t, 'set-version.mjs', args, files);
      assert.equal(done.status, 1, done.out);
      assert.match(done.out, reason);
      for (const [file, text] of Object.entries(files)) {
        assert.equal(done.read(file), text, file);
      }
    }
  });
});

describe('building', () => {
  it('sets the version, then copies the script to its folder exactly', async (t) => {
    for (const [args, version] of [
      [[], '0.29'],
      [['0.35'], '0.35'],
      [['--no-bump'], '0.28'],
    ]) {
      const done = await run(t, 'build.mjs', args, modFiles('0.28'));
      assert.equal(done.status, 0, done.out);
      assert.equal(done.json('script.json').version, version);
      assert.match(done.out, new RegExp(`Built: ${version}/SpawnDefaultToken\\.js`));
      const built = done.read(`${version}/SpawnDefaultToken.js`);
      assert.equal(built, done.read('SpawnDefaultToken.js'));
      assert.match(built, new RegExp(`const version = '${version}';`));
    }
  });

  it('builds nothing when the version cannot be set', async (t) => {
    const done = await run(t, 'build.mjs', ['soon'], modFiles('0.28'));
    assert.equal(done.status, 1);
    assert.match(done.out, /"soon" is not a two-part version/);
    assert.doesNotMatch(done.out, /Built:/);
    assert.equal(done.has('0.28'), false);
  });

  it('copies the script again when it changes, if asked to watch', async (t) => {
    const ran = start(t, 'build.mjs', ['--watch'], modFiles('0.28'), { SANDBOX_STOP: '1' });
    const says = async (text) => {
      const end = Date.now() + 30_000;
      while (!ran.out().includes(text)) {
        assert.ok(Date.now() < end, `never said "${text}": ${ran.out()}`);
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
    };
    await says('Watching for changes');
    fs.writeFileSync(path.join(ran.dir, 'SpawnDefaultToken.js'), '// changed\n');
    await says('Rebuilt at');
    assert.equal(ran.read('0.28/SpawnDefaultToken.js'), '// changed\n');
    assert.equal(ran.json('script.json').version, '0.28', 'the version stays');
    ran.child.stdin.end();
    assert.equal((await ran.closed).status, 0);
  });

  it('has been run since the Mod last changed', () => {
    const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8'));
    const mod = fs.readFileSync(path.join(ROOT, 'SpawnDefaultToken.js'));
    assert.ok(mod.equals(fs.readFileSync(path.join(ROOT, version, 'SpawnDefaultToken.js'))));
    assert.match(mod.toString(), new RegExp(`const version = '${version}';`));
  });
});
