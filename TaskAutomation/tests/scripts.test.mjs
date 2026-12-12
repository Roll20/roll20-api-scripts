// Tests of the developer scripts: the translator of missing strings, the
// version bump and the coverage report.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SYNC = path.join(HERE, '..', 'scripts', 'sync-locales.mjs');
const FAKES = pathToFileURL(path.join(HERE, 'fake-locales.mjs')).href;

/**
 * Runs sync-locales on made-up locales, with a made-up translator.
 *
 * @param {Record<string, object>} locales Locales, by code.
 * @param {...string} args Command-line arguments.
 * @returns {Promise<{status: number, out: string, wrote: Record<string, object>, asked: string[], waited: number[]}>} What it did.
 */
async function sync(locales, ...args) {
  const run = spawnSync(process.execPath, ['--import', FAKES, SYNC, ...args], {
    encoding: 'utf8',
    env: { ...process.env, FAKE_LOCALES: JSON.stringify(locales) },
  });
  const lines = (word) =>
    run.stdout
      .split(/\r?\n/)
      .filter((line) => line.startsWith(`${word} `))
      .map((line) => line.slice(word.length + 1));
  const wrote = {};
  for (const line of lines('WROTE')) {
    const space = line.indexOf(' ');
    const code = path.basename(line.slice(0, space), '.js');
    const url = `data:text/javascript,${encodeURIComponent(JSON.parse(line.slice(space)))}`;
    wrote[code] = (await import(url)).default;
  }
  return {
    status: run.status,
    out: run.stdout + run.stderr,
    wrote,
    asked: lines('ASKED'),
    waited: lines('WAITED').map(Number),
  };
}

const ENGLISH = {
  menu: { title: 'Menu', hello: 'Hello {name}, use --ids' },
  tips: ['First tip', 'Second tip'],
  symbols: '{a} / {b}',
  blank: ' ',
  size: 3,
};

test('sync-locales fills in what is missing, keeps what is there and prunes the rest', async () => {
  const { status, wrote, asked, out } = await sync({
    'en-US': ENGLISH,
    fr: { menu: { title: 'Le menu', old: 'x' }, tips: ['Un'], old: 'x' },
  });
  assert.equal(status, 0, out);
  assert.deepEqual(wrote, {
    fr: {
      menu: { title: 'Le menu', hello: 'fr hello {name}, use --ids' },
      tips: ['Un', 'fr second tip'],
      symbols: '{a} / {b}',
      blank: ' ',
      size: 3,
    },
  });
  assert.deepEqual(asked, [
    'Hello __L10N_PLACEHOLDER_0__, use __L10N_PLACEHOLDER_1__',
    'Second tip',
  ]);
  assert.match(out, /fr: missing 5, translated 4, pruned 2/);
});

test('sync-locales leaves complete locales alone', async () => {
  const { status, wrote, asked, out } = await sync({ 'en-US': ENGLISH, fr: ENGLISH, de: ENGLISH });
  assert.equal(status, 0, out);
  assert.match(out, /Nothing to translate/);
  assert.deepEqual([wrote, asked], [{}, []]);
});

test('sync-locales drops what English lost even when nothing needs translating', async () => {
  const fr = { ...ENGLISH, old: 'Ancien', menu: { ...ENGLISH.menu, gone: 'x' } };
  const { status, wrote, asked, out } = await sync({ 'en-US': ENGLISH, fr }, '--yes');
  assert.equal(status, 0, out);
  assert.deepEqual(asked, []);
  assert.match(out, /fr: missing 0, translated 0, pruned 2/);
  assert.deepEqual(wrote, { fr: ENGLISH });
});

test('sync-locales keeps a group whose only key is value', async () => {
  const english = { ...ENGLISH, c: { value: 'V' }, d: { value: 'Day' } };
  const fr = { ...ENGLISH, c: { value: 'V' } };
  const { status, wrote, asked, out } = await sync({ 'en-US': english, fr }, '--yes');
  assert.equal(status, 0, out);
  assert.deepEqual(asked, ['Day']);
  assert.deepEqual(wrote.fr.c, { value: 'V' });
  assert.equal(typeof wrote.fr.d, 'object', JSON.stringify(wrote.fr));
});

test('--keys translates a reworded string again, and everything under a key', async () => {
  const fr = { ...ENGLISH, menu: { title: 'Vieux', hello: 'Vieux {name} --ids' } };
  const locales = { 'en-US': ENGLISH, fr, de: fr };
  const one = await sync(locales, '--keys', 'menu.title', '--locale=fr');
  assert.deepEqual(Object.keys(one.wrote), ['fr'], one.out);
  assert.deepEqual(one.wrote.fr.menu, { title: 'fr menu', hello: 'Vieux {name} --ids' });
  const all = await sync(locales, '--keys=menu', '--concurrency', '1');
  assert.deepEqual(Object.keys(all.wrote), ['fr', 'de'], all.out);
  assert.equal(all.wrote.de.menu.hello, 'de hello {name}, use --ids');
});

test('--untranslated sends strings that are still English; --regenerate sends them all', async () => {
  const locales = { 'en-US': { a: 'One', b: 'Two' }, fr: { a: 'One', b: 'Deux' } };
  const some = await sync(locales, 'fr', '--untranslated');
  assert.deepEqual(some.wrote.fr, { a: 'fr one', b: 'Deux' }, some.out);
  const all = await sync(locales, '--regenerate', '--yes');
  assert.deepEqual(all.wrote.fr, { a: 'fr one', b: 'fr two' }, all.out);
  assert.deepEqual(all.waited, [3000, 3000], 'a full run goes more slowly');
});

test('--dry-run lists what it would do, worst locale first, and does none of it', async () => {
  const { wrote, asked, out } = await sync(
    { 'en-US': ENGLISH, fr: ENGLISH, de: { ...ENGLISH, menu: {} }, es: {} },
    '--dry-run'
  );
  assert.deepEqual([wrote, asked], [{}, []], out);
  assert.match(out, /es: would translate 6.*de: would translate 2 \(menu\.title, menu\.hello\)/s);
  assert.match(out, /fr: up to date/);
});

test('a translation that loses a placeholder is refused', async () => {
  const { wrote, out } = await sync({ 'en-US': { a: 'Drop {name}' }, fr: {} });
  assert.deepEqual(wrote.fr, { a: 'Drop {name}' }, out);
  assert.match(out, /placeholders were altered/);
});

test('when Google is busy the script waits and tries again', async () => {
  const { wrote, asked, waited, out } = await sync({ 'en-US': { a: 'Busy' }, fr: {} });
  assert.deepEqual(wrote.fr, { a: 'fr busy' }, out);
  assert.equal(asked.length, 2);
  assert.deepEqual(waited, [2000, 8000, 2000]);
});

test('a string Google will not translate stays English, and the rest go on', async () => {
  const { status, wrote, asked, out } = await sync({
    'en-US': { a: 'Forbidden', b: 'Slow', c: 'Garbage', d: 'Fine' },
    fr: {},
  });
  assert.equal(status, 0, out);
  assert.deepEqual(wrote.fr, { a: 'Forbidden', b: 'Slow', c: 'Garbage', d: 'fr fine' });
  assert.deepEqual(
    asked,
    ['Forbidden', 'Slow', 'Slow', 'Slow', 'Garbage', 'Fine'],
    'only the time-out is tried again'
  );
  assert.match(out, /failed for fr after 0 retries: HTTP 403/);
  assert.match(out, /failed for fr after 2 retries: Request timed out/);
});

test('the same English in two places is sent once', async () => {
  const { wrote, asked, out } = await sync({ 'en-US': { a: 'Load', b: 'Load' }, fr: {} });
  assert.deepEqual(wrote.fr, { a: 'fr load', b: 'fr load' }, out);
  assert.deepEqual(asked, ['Load']);
});

test('sync-locales refuses arguments that make no sense', async () => {
  const locales = { 'en-US': ENGLISH, fr: {} };
  const wrong = [
    [['--locale=en-US'], /en-US is the source locale/],
    [['--locale', 'xx'], /No locale found matching: xx/],
    [['--locale'], /Missing locale value/],
    [['fr', '--locale=de'], /Conflicting locale values/],
    [['--keys', 'menu.nope'], /Not in en-US: menu\.nope/],
    [['--keys'], /Missing key paths/],
    [['--concurrency=0'], /whole number of 1 or more/],
  ];
  for (const [args, message] of wrong) {
    const { status, out, wrote } = await sync(locales, ...args);
    assert.equal(status, 1, args.join(' '));
    assert.match(out, message);
    assert.deepEqual(wrote, {});
  }
});

const BUMP = path.join(HERE, '..', 'scripts', 'bump-version.mjs');
const FAKE_VERSION = pathToFileURL(path.join(HERE, 'fake-version.mjs')).href;

/**
 * Runs bump-version on a made-up script.json.
 *
 * @param {object} scriptJson script.json.
 * @param {...string} args Command-line arguments.
 * @returns {{status: number, out: string, script?: object, pack?: object}} What it wrote.
 */
function bump(scriptJson, ...args) {
  const run = spawnSync(process.execPath, ['--import', FAKE_VERSION, BUMP, ...args], {
    encoding: 'utf8',
    env: { ...process.env, FAKE_SCRIPT_JSON: JSON.stringify(scriptJson) },
  });
  const wrote = (name) => {
    const found = new RegExp(`^WROTE ${name} (.*)$`, 'm').exec(run.stdout);
    return found ? JSON.parse(found[1]) : undefined;
  };
  return {
    status: run.status,
    out: run.stdout + run.stderr,
    script: wrote('script.json'),
    pack: wrote('package.json'),
  };
}

test('a build bumps the patch or prerelease number, unless it is given a version', () => {
  const next = (version, ...args) => {
    const { script, pack, out } = bump({ version }, ...args);
    assert.equal(script?.version, pack?.version, out);
    return script.version;
  };
  assert.equal(next('1.0.9'), '1.0.10');
  assert.equal(next('1.1.0-alpha.3'), '1.1.0-alpha.4');
  assert.equal(next('1.1.0-alpha'), '1.1.0-alpha.1');
  assert.equal(next('1.1.0-alpha.3', '1.1.0'), '1.1.0');
  const { status, out, script } = bump({ version: 'one' });
  assert.equal(status, 1);
  assert.match(out, /Cannot auto-bump malformed version "one"/);
  assert.equal(script, undefined, 'nothing is written');
});

test('script.json lists the last five stable versions, oldest first', () => {
  const history = (version, previousversions, ...args) =>
    bump({ version, previousversions }, ...args).script.previousversions;
  const five = ['1.0.0', '1.0.1', '1.0.2', '1.0.3', '1.0.4'];
  assert.deepEqual(history('1.0.5', five), ['1.0.1', '1.0.2', '1.0.3', '1.0.4', '1.0.5']);
  assert.deepEqual(history('1.1.0-beta.1', ['1.0.0', '1.1.0-alpha.1'], '1.1.0'), ['1.0.0']);
  assert.deepEqual(history('1.0.4', five, '1.0.4'), five, 'the same version again adds nothing');
});

test('coverage measures the lines that start a statement, not comments or text', () => {
  const code = [
    '// A comment',
    'import fs from "node:fs";',
    'export const text = {',
    '  a: "one",',
    '};',
    'export function f(x) {',
    '  // why',
    '  if (x) {',
    '    return [1].map((n) =>',
    '      n + 1',
    '    );',
    '  }',
    '  return null;',
    '}',
  ].join('\n');
  assert.deepEqual(statementLines(code), [3, 8, 9, 10, 13]);
});

test('coverage counts come from the innermost V8 range', () => {
  const code = 'ab\n\n  cd';
  assert.deepEqual(codeLines(code), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 6, column: 2 },
  ]);
  const ranges = [
    { startOffset: 6, endOffset: 99, count: 0 },
    { startOffset: 0, endOffset: 8, count: 3 },
  ];
  assert.deepEqual([...charCounts(code, [{ ranges }])], [3, 3, 3, 3, 3, 3, 0, 0]);
});

test('the coverage report is lcov, with a line never run counted against it', () => {
  const c = createCollector();
  c.addFile(String.raw`src\b.js`, 'one();\ntwo();\n');
  c.addFile('src/a.js', '// nothing to run\n');
  assert.equal(c.has(String.raw`src\b.js`), true);
  assert.equal(c.has('src/a.js'), false, 'a file with no statements is left out');
  c.addHit(String.raw`src\b.js`, 1, 2);
  c.addHit(String.raw`src\b.js`, 1, 1);
  c.addHit(String.raw`src\b.js`, 9, 1);
  c.addHit('src/other.js', 1, 1);
  const { lcov, files, percent } = c.report();
  assert.equal(lcov, 'SF:src/b.js\nDA:1,3\nDA:2,0\nLF:2\nLH:1\nend_of_record\n');
  assert.deepEqual(files, [{ file: String.raw`src\b.js`, percent: 50 }]);
  assert.equal(percent, 50);
  assert.equal(createCollector().report().percent, 0);
});
