// Tests of the developer scripts that write files: the build and the version
// bump, and what the translator asks before it starts. Each runs for real,
// kept to a temporary folder by script-sandbox.mjs. scripts.test.mjs tests
// the rest of the translator.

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
const LOCALES = 'src/locales/locale';

/**
 * Runs a script of the Mod in a temporary folder.
 *
 * @param {object} t Test context (the folder goes when the test ends).
 * @param {string} script File in scripts/.
 * @param {string[]} args Arguments.
 * @param {object} [options] Options.
 * @param {Record<string, string>} [options.files] Files put in the folder, by path in the Mod.
 * @param {object} [options.replies] The translator's replies by text.
 * @param {string} [options.typed] What a person types; given, the script sees a terminal.
 * @returns {Promise<{status: number, out: string, log: string[], read: (file: string) => string, dir: string}>} What happened.
 */
async function run(t, script, args, { files = {}, replies = {}, typed } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crl-tools-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const all = { 'package.json': '{"type":"module"}', 'log.txt': '', ...files };
  for (const [file, text] of Object.entries(all)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  }
  const command = [path.join(ROOT, 'scripts', script), ...args];
  const settings = {
    cwd: ROOT,
    timeout: 60_000,
    env: {
      ...process.env,
      NODE_OPTIONS: `--import=${SANDBOX}`,
      SANDBOX_DIR: dir,
      SANDBOX_REPLIES: JSON.stringify(replies),
      SANDBOX_TTY: typed === undefined ? '' : '1',
    },
  };
  const done = await new Promise((resolve) => {
    const child = execFile(process.execPath, command, settings, (error, stdout, stderr) =>
      resolve({ status: error ? error.code : 0, stdout, stderr })
    );
    child.stdin.end(typed ?? '');
  });
  const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
  return {
    status: done.status,
    out: done.stdout + done.stderr,
    log: read('log.txt').split('\n').filter(Boolean),
    read,
    dir,
  };
}

const locale = (data) => `export default ${JSON.stringify(data)};\n`;
const EN = {
  menu: { title: 'Menu', hello: 'Hello {name}', code: 'CRL' },
  steps: ['One', 'Two'],
  sum: '{a} {b}.',
  size: 3,
  blank: ' ',
};
const FR = {
  menu: { title: 'Le menu', hello: 'Bonjour {name}', code: 'CRL' },
  steps: ['Un', 'Deux'],
  sum: '{a} {b}.',
  size: 3,
  blank: ' ',
};

/**
 * Runs sync-locales on a game of two or three small locales.
 *
 * @param {object} t Test context.
 * @param {string[]} args Arguments.
 * @param {object} [others] Locales beside English, by code.
 * @param {object} [options] More options for run().
 * @returns {Promise<object>} What happened, with the asked texts and a saved() reader.
 */
async function sync(t, args, others = { fr: FR }, options = {}) {
  const files = { [`${LOCALES}/en-US.js`]: locale(EN) };
  for (const [code, data] of Object.entries(others)) {
    files[`${LOCALES}/${code}.js`] = locale(data);
  }
  const done = await run(t, 'sync-locales.mjs', args, { files, ...options });
  return {
    ...done,
    asked: done.log.filter((l) => l.startsWith('ask ')).map((l) => l.slice(4)),
    waits: done.log.filter((l) => l.startsWith('wait ')).map((l) => Number(l.slice(5))),
    saved: async (code) =>
      (await import(pathToFileURL(path.join(done.dir, LOCALES, `${code}.js`)).href)).default,
    untouched: (code) => done.read(`${LOCALES}/${code}.js`) === files[`${LOCALES}/${code}.js`],
  };
}

describe('developer scripts', { concurrency: 6 }, () => {
  test('sync-locales asks a person first, and stops unless told yes', async (t) => {
    const others = { fr: { ...FR, steps: ['Un'] } };
    const no = await sync(t, [], others, { typed: '\n' });
    assert.match(no.out, /1 strings to translate in 1 locales, 4 at a time: about 1 minute/);
    assert.match(no.out, /Cancelled by user/);
    assert.deepEqual(no.asked, []);
    assert.ok(no.untouched('fr'));

    assert.deepEqual((await sync(t, [], others, { typed: 'Y\n' })).asked, ['fr: Two']);
    // Run by another program, there is nobody to ask.
    const unattended = await sync(t, ['--concurrency=1'], others);
    assert.match(unattended.out, /Non-interactive terminal detected/);
    assert.deepEqual(unattended.asked, ['fr: Two']);
  });

  test('a placeholder the translator changed the case of is put back', async (t) => {
    const done = await sync(
      t,
      ['--yes'],
      { fr: { ...FR, menu: { title: 'x', code: 'y' } } },
      {
        replies: {
          'Hello __L10N_PLACEHOLDER_0__': { body: '[[["Bonjour "],["__l10n_Placeholder_0__"]]]' },
        },
      }
    );
    assert.equal((await done.saved('fr')).menu.hello, 'Bonjour {name}');
  });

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

  test('the version goes up by one, or to the one given', async (t) => {
    for (const [from, args, to] of [
      ['1.0.0', [], '1.0.1'],
      ['1.2.9', [], '1.2.10'],
      ['1.0.0-alpha', [], '1.0.0-alpha.1'],
      ['1.0.0-alpha.3', [], '1.0.0-alpha.4'],
      ['1.0.0', ['2.0.0-beta.1'], '2.0.0-beta.1'],
      ['1.0.0', ['1.0.0'], '1.0.0'],
    ]) {
      const done = await run(t, 'bump-version.mjs', args, { files: versionFiles(from) });
      assert.equal(done.status, 0, done.out);
      assert.equal(JSON.parse(done.read('script.json')).version, to, from);
      assert.equal(JSON.parse(done.read('package.json')).version, to, from);
      assert.ok(done.out.includes(`Version set to ${to}`));
    }
  });

  test('the version history keeps released versions, oldest first, with no repeats', async (t) => {
    const history = async (from, before, args) => {
      const done = await run(t, 'bump-version.mjs', args, { files: versionFiles(from, before) });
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
  });

  test('a version that cannot be counted up is refused', async (t) => {
    const files = versionFiles('one');
    const done = await run(t, 'bump-version.mjs', [], { files });
    assert.equal(done.status, 1);
    assert.match(done.out, /Cannot auto-bump malformed version "one"/);
    assert.equal(done.read('script.json'), files['script.json']);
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
    const file = new URL(import.meta.url);
    const at = (name) => decodeURI(new URL(name, file).pathname).replace(/^\\/(?=[A-Z]:)/i, '');
    export default { input: at('${input}'), output: [{ file: at('out.js') }] };`,
  });

  test('the Mod in the repository is what src/ builds, in both places', async (t) => {
    const real = pathToFileURL(path.join(ROOT, 'rollup.config.js')).href;
    const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'script.json'), 'utf8')).version;
    const prettierrc = fs.readFileSync(path.join(ROOT, '.prettierrc.json'), 'utf8');
    const done = await run(t, 'build.mjs', ['--no-bump'], {
      files: {
        '.prettierrc.json': prettierrc,
        'rollup.config.js': `
        import { basename } from 'node:path';
        import config from ${JSON.stringify(real)};
        const dirs = ['one', 'two'];
        export default {
          ...config,
          output: config.output.map((o, i) => ({
            ...o,
            file: [process.env.SANDBOX_DIR, dirs[i], basename(o.file)].join('/'),
          })),
        };`,
      },
    });
    assert.equal(done.status, 0, done.out);
    assert.equal((done.out.match(/^Built: /gm) || []).length, 2);
    // All but the time it was built
    const body = (text) =>
      text.replaceAll('\r\n', '\n').replaceAll(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, 'TIME');
    const committed = (file) => body(fs.readFileSync(path.join(ROOT, file), 'utf8'));
    assert.ok(body(done.read('one/CRL.js')) === committed('CRL.js'));
    assert.ok(body(done.read('two/CRL.js')) === committed(`${version}/CRL.js`));
  });

  test('a build sets the version first, unless told not to', async (t) => {
    const files = { ...smallBuild('in.js'), ...versionFiles('1.0.0') };
    for (const [args, version] of [
      [[], '1.0.1'],
      [['3.0.0'], '3.0.0'],
      [['--no-bump'], '1.0.0'],
    ]) {
      const done = await run(t, 'build.mjs', args, { files });
      assert.equal(done.status, 0, done.out);
      assert.equal(JSON.parse(done.read('script.json')).version, version);
      assert.match(done.read('out.js'), /console\.log\(1\)/);
    }
  });

  test('a build that cannot work fails, and builds nothing', async (t) => {
    const missing = await run(t, 'build.mjs', ['--no-bump'], { files: smallBuild('nowhere.js') });
    assert.equal(missing.status, 1);
    assert.match(missing.out, /Build failed: .*nowhere\.js/);

    const badVersion = await run(t, 'build.mjs', [], {
      files: { ...smallBuild('in.js'), ...versionFiles('one') },
    });
    assert.equal(badVersion.status, 1);
    assert.doesNotMatch(badVersion.out, /Built:/);
  });
});
