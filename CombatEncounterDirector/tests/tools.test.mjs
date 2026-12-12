// Tests of the developer scripts that build the Mod and set its version. Each
// runs for real, kept to a temporary folder by script-sandbox.mjs.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const SANDBOX = pathToFileURL(path.join(HERE, 'script-sandbox.mjs')).href;

/**
 * Runs a script of the Mod in a temporary folder.
 *
 * @param {object} t Test context (the folder goes when the test ends).
 * @param {string} script File in scripts/.
 * @param {string[]} args Arguments.
 * @param {Record<string, string>} files Files put in the folder, by path in the Mod.
 * @param {object} [options] Options.
 * @param {object} [options.replies] The translator's replies by text.
 * @returns {Promise<{status: number, out: string, log: string[], dir: string, read: (file: string) => string, has: (file: string) => boolean}>} What happened.
 */
async function run(t, script, args, files, { replies = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ced-tools-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const all = { 'package.json': '{"type":"module"}', 'log.txt': '', ...files };
  for (const [file, text] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  }
  const settings = {
    cwd: ROOT,
    timeout: 180_000,
    env: {
      ...process.env,
      NODE_OPTIONS: `--import=${SANDBOX}`,
      SANDBOX_DIR: dir,
      SANDBOX_REPLIES: JSON.stringify(replies),
    },
  };
  const command = [path.join(ROOT, 'scripts', script), ...args];
  const done = await new Promise((resolve) => {
    execFile(process.execPath, command, settings, (error, stdout, stderr) =>
      resolve({ status: error ? error.code : 0, out: stdout + stderr })
    );
  });
  const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
  return {
    ...done,
    log: read('log.txt').split('\n').filter(Boolean),
    dir,
    read,
    has: (file) => fs.existsSync(path.join(dir, file)),
  };
}

/**
 * Makes the two files that hold the Mod's version.
 *
 * @param {string} version Version.
 * @param {string[]} [previousversions] Versions before it.
 * @returns {Record<string, string>} Files.
 */
const versionFiles = (version, previousversions) => ({
  'script.json': JSON.stringify({ name: 'X', script: 'X.js', version, previousversions }),
  'package.json': JSON.stringify({ type: 'module', version }),
});

/**
 * Makes a rollup.config.js that builds one small file.
 *
 * @param {string} input File to build.
 * @returns {Record<string, string>} Files.
 */
const smallBuild = (input) => ({
  'in.js': 'console.log(1);\n',
  'rollup.config.js': `
    import path from 'node:path';
    const at = (name) => path.join(process.env.SANDBOX_DIR, name);
    export default { input: at('${input}'), output: [{ file: at('out.js') }] };`,
});

const LOCALES = 'src/locales/locale';
const locale = (data) => `export default ${JSON.stringify(data)};\n`;
const EN = { menu: { title: 'Menu', hello: 'Hello {name}' }, size: 3 };
const FR = { menu: { title: 'Le menu', hello: 'Bonjour {name}' }, size: 3 };

/**
 * Runs sync-locales on a game of two small locales.
 *
 * @param {object} t Test context.
 * @param {string[]} args Arguments.
 * @param {object} fr The French locale.
 * @param {object} [en] English, in place of EN.
 * @returns {Promise<object>} What happened, with the asked texts and a saved() reader.
 */
async function sync(t, args, fr, en = EN) {
  const done = await run(t, 'sync-locales.mjs', args, {
    [`${LOCALES}/en-US.js`]: locale(en),
    [`${LOCALES}/fr.js`]: locale(fr),
  });
  return {
    ...done,
    asked: done.log.filter((l) => l.startsWith('ask ')).map((l) => l.slice(4)),
    saved: async (code) =>
      (await import(pathToFileURL(path.join(done.dir, LOCALES, `${code}.js`)).href)).default,
  };
}

describe('developer scripts', { concurrency: 4 }, () => {
  test('sync-locales drops what English lost even when nothing needs translating', async (t) => {
    const done = await sync(t, ['--yes'], {
      ...FR,
      old: 'Ancien',
      menu: { ...FR.menu, gone: 'x' },
    });
    assert.equal(done.status, 0, done.out);
    assert.deepEqual(done.asked, []);
    assert.match(done.out, /fr: missing 0, translated 0, pruned 2/);
    assert.deepEqual(await done.saved('fr'), FR);
  });

  test('sync-locales keeps a group whose only key is value', async (t) => {
    const en = { ...EN, c: { value: 'V' }, d: { value: 'Day' } };
    const fr = { ...FR, c: { value: 'V' } };
    const done = await sync(t, ['--yes'], fr, en);
    assert.equal(done.status, 0, done.out);
    assert.deepEqual(done.asked, ['fr: Day']);
    assert.deepEqual(await done.saved('fr'), { ...fr, d: { value: 'fr(Day)' } });
  });

  test('the version goes up by one, or to the one given', async (t) => {
    for (const [from, args, to] of [
      ['1.0.0', [], '1.0.1'],
      ['1.2.9', [], '1.2.10'],
      ['1.0.0-alpha', [], '1.0.0-alpha.1'],
      ['1.0.0-alpha.3', [], '1.0.0-alpha.4'],
      ['1.0.0', ['2.0.0-beta.1'], '2.0.0-beta.1'],
      ['1.0.0', ['1.0.0'], '1.0.0'],
    ]) {
      const done = await run(t, 'bump-version.mjs', args, versionFiles(from));
      assert.equal(done.status, 0, done.out);
      assert.equal(JSON.parse(done.read('script.json')).version, to, from);
      assert.equal(JSON.parse(done.read('package.json')).version, to, from);
      assert.ok(done.out.includes(`Version set to ${to}`));
    }
  });

  test('the version history keeps the last five releases, oldest first, with no repeats', async (t) => {
    const history = async (from, before, args) => {
      const done = await run(t, 'bump-version.mjs', args, versionFiles(from, before));
      return JSON.parse(done.read('script.json')).previousversions;
    };
    assert.deepEqual(await history('1.1.0', ['1.0.0'], ['1.2.0']), ['1.0.0', '1.1.0']);
    assert.deepEqual(await history('1.1.0', ['1.0.0', '1.1.0'], ['1.2.0']), ['1.0.0', '1.1.0']);
    assert.deepEqual(
      await history('1.1.0', ['1.0.0'], ['1.1.0']),
      ['1.0.0'],
      'not the version in use'
    );
    assert.deepEqual(await history('1.1.0-beta.1', ['1.0.0', '1.0.1-rc.1'], ['1.1.0']), ['1.0.0']);
    assert.deepEqual(
      await history('6.0.0', ['1.0.0', '2.0.0', '3.0.0', '4.0.0', '5.0.0'], ['7.0.0']),
      ['2.0.0', '3.0.0', '4.0.0', '5.0.0', '6.0.0']
    );
  });

  test('a version that cannot be counted up is refused', async (t) => {
    const files = versionFiles('one');
    const done = await run(t, 'bump-version.mjs', [], files);
    assert.equal(done.status, 1);
    assert.match(done.out, /Cannot auto-bump malformed version "one"/);
    assert.equal(done.read('script.json'), files['script.json']);
  });

  test('the Mod in the repository is what src/ builds, in both places', async (t) => {
    const real = pathToFileURL(path.join(ROOT, 'rollup.config.js')).href;
    const { version, script } = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8'));
    const done = await run(t, 'build.mjs', ['--no-bump'], {
      '.prettierrc.json': fs.readFileSync(path.join(ROOT, '.prettierrc.json'), 'utf8'),
      'rollup.config.js': `
        import path from 'node:path';
        import config from ${JSON.stringify(real)};
        const dirs = ['one', 'two'];
        export default {
          ...config,
          output: config.output.map((o, i) => ({
            ...o,
            file: path.join(process.env.SANDBOX_DIR, dirs[i], path.basename(o.file)),
          })),
        };`,
    });
    assert.equal(done.status, 0, done.out);
    assert.equal((done.out.match(/^Built: /gm) || []).length, 2);
    // All but the time it was built
    const body = (text) =>
      text.replaceAll('\r\n', '\n').replaceAll(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'TIME');
    const committed = (file) => body(fs.readFileSync(path.join(ROOT, file), 'utf8'));
    assert.ok(body(done.read(`one/${script}`)) === committed(script), 'the Mod');
    assert.ok(body(done.read(`two/${script}`)) === committed(`${version}/${script}`), 'its copy');
  });

  test('a build sets the version first, unless told not to', async (t) => {
    const files = { ...smallBuild('in.js'), ...versionFiles('1.0.0') };
    for (const [args, version] of [
      [[], '1.0.1'],
      [['3.0.0'], '3.0.0'],
      [['--no-bump'], '1.0.0'],
    ]) {
      const done = await run(t, 'build.mjs', args, files);
      assert.equal(done.status, 0, done.out);
      assert.equal(JSON.parse(done.read('script.json')).version, version);
      assert.match(done.read('out.js'), /console\.log\(1\)/);
    }
  });

  test('a build that cannot work fails, and builds nothing', async (t) => {
    const missing = await run(t, 'build.mjs', ['--no-bump'], smallBuild('nowhere.js'));
    assert.equal(missing.status, 1);
    assert.match(missing.out, /Build failed: .*nowhere\.js/);
    assert.equal(missing.has('out.js'), false);

    const badVersion = await run(t, 'build.mjs', [], {
      ...smallBuild('in.js'),
      ...versionFiles('one'),
    });
    assert.equal(badVersion.status, 1);
    assert.doesNotMatch(badVersion.out, /Built:/);
    assert.equal(badVersion.has('out.js'), false);
  });
});
