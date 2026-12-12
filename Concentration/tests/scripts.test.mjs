// Tests of the developer scripts: the translator of missing strings and the
// coverage report.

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
  return syncTyping(undefined, locales, ...args);
}

/**
 * Runs sync-locales as sync() does, in a terminal where a person types.
 *
 * @param {string|undefined} typed What is typed; undefined for no terminal.
 * @param {Record<string, object>} locales Locales, by code.
 * @param {...string} args Command-line arguments.
 * @returns {Promise<object>} What it did.
 */
async function syncTyping(typed, locales, ...args) {
  const run = spawnSync(process.execPath, ['--import', FAKES, SYNC, ...args], {
    encoding: 'utf8',
    input: typed ?? '',
    env: {
      ...process.env,
      FAKE_LOCALES: JSON.stringify(locales),
      FAKE_TTY: typed === undefined ? '' : '1',
    },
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
  const { status, wrote, asked, out } = await sync({
    'en-US': ENGLISH,
    fr: { ...ENGLISH, old: 'Ancien', menu: { ...ENGLISH.menu, gone: 'x' } },
  });
  assert.equal(status, 0, out);
  assert.deepEqual(asked, []);
  assert.match(out, /fr: missing 0, translated 0, pruned 2/);
  assert.deepEqual(wrote, { fr: ENGLISH });
});

test('sync-locales keeps a group whose only key is value', async () => {
  const fr = { ...ENGLISH, c: { value: 'V' } };
  const { status, wrote, asked, out } = await sync({
    'en-US': { ...fr, d: { value: 'Day' } },
    fr,
  });
  assert.equal(status, 0, out);
  assert.deepEqual(asked, ['Day']);
  assert.deepEqual(wrote, { fr: { ...fr, d: { value: 'fr day' } } });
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

test('sync-locales asks a person first, and stops unless told yes', async () => {
  const locales = { 'en-US': { a: 'One' }, fr: {} };
  const no = await syncTyping('\n', locales);
  assert.match(no.out, /1 strings to translate in 1 locales.*Cancelled by user/s);
  assert.deepEqual([no.asked, no.wrote], [[], {}]);
  const yes = await syncTyping('Y\n', locales);
  assert.deepEqual(yes.wrote, { fr: { a: 'fr one' } }, yes.out);
  const skipped = await syncTyping('', locales, '-y');
  assert.doesNotMatch(skipped.out, /Proceed\?/);
  assert.deepEqual(skipped.wrote, { fr: { a: 'fr one' } });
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
  assert.deepEqual(waited, [5000, 15000, 5000]);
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
