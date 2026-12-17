// The script that brings the other languages into step with English. It runs
// in a temporary Mod folder with a few small languages and a fake translation
// service. The coverage run counts the copy's script as the real one by its
// folder name (see scripts/coverage.mjs).

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FAKE = pathToFileURL(path.join(ROOT, 'tests', 'fake-translate.mjs')).href;
const COPY = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-mod-copy-'));
const LOCALES = path.join(COPY, 'src', 'locales', 'locale');
const MODULES = path.join(COPY, 'node_modules');
const REQUESTS = path.join(COPY, 'requests.log');

fs.mkdirSync(LOCALES, { recursive: true });
fs.mkdirSync(path.join(COPY, 'scripts'));
for (const name of ['package.json', path.join('scripts', 'sync-locales.mjs')]) {
  fs.copyFileSync(path.join(ROOT, name), path.join(COPY, name));
}
fs.symlinkSync(path.join(ROOT, 'node_modules'), MODULES, 'junction');

after(() => {
  fs.unlinkSync(MODULES); // the link only, before anything is deleted recursively
  fs.rmSync(COPY, { recursive: true, force: true });
});

const file = (code) => path.join(LOCALES, `${code}.js`);
const text = (code) => fs.readFileSync(file(code), 'utf8');
let reads = 0;
const load = async (code) =>
  (await import(`${pathToFileURL(file(code)).href}?${(reads += 1)}`)).default;

const ENGLISH = {
  hello: 'Hello {name}',
  bye: 'Goodbye',
  list: ['One', 'Two'],
  rows: { a: 'Goodbye' },
  arrow: '{a} > {b}.',
  count: 3,
};
const GERMAN = {
  hello: 'Hallo {name}',
  bye: 'Auf Wiedersehen',
  list: ['Eins', 'Zwei'],
  rows: { a: 'Tschüss' },
  arrow: '{a} → {b}.',
  count: 3,
};

/** Puts these languages, and no others, in the folder. */
function languages(locales) {
  for (const name of fs.readdirSync(LOCALES)) fs.rmSync(path.join(LOCALES, name));
  for (const [code, data] of Object.entries(locales)) {
    fs.writeFileSync(file(code), `export default ${JSON.stringify(data)};\n`);
  }
  fs.writeFileSync(REQUESTS, '');
}

/** Runs the script, returning its exit status, what it said and what it sent for translation. */
function sync(...args) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['--import', FAKE, path.join('scripts', 'sync-locales.mjs'), ...args],
    { cwd: COPY, encoding: 'utf8', env: { ...process.env, CT_TRANSLATE_LOG: REQUESTS } }
  );
  const sent = fs.readFileSync(REQUESTS, 'utf8').split('\n').filter(Boolean);
  return { status, said: stdout + stderr, sent };
}

test('only what a language is missing is translated; the rest is left as it was', async () => {
  languages({
    'en-US': ENGLISH,
    de: GERMAN,
    fr: {
      hello: 'Bonjour {name}',
      list: ['Un'],
      rows: 'damaged',
      old: 'Vieux',
      arrow: '{a} > {b}.',
    },
  });
  const german = text('de');
  const { status, said, sent } = sync();
  assert.equal(status, 0, said);
  assert.deepEqual(await load('fr'), {
    hello: 'Bonjour {name}',
    bye: 'fr:goodbye',
    list: ['Un', 'fr:two'],
    rows: { a: 'fr:goodbye' },
    arrow: '{a} > {b}.',
    count: 3,
  });
  assert.deepEqual(sent, ['fr|Goodbye', 'fr|Two'], 'each text once, and none without words');
  assert.match(said, /fr: missing \d+, translated \d+, pruned 1/);
  assert.match(said, /de: up to date/);
  assert.equal(text('de'), german);
});

test('what English lost is dropped even when nothing needs translating', async () => {
  languages({
    'en-US': ENGLISH,
    de: { ...GERMAN, old: 'Alt', rows: { ...GERMAN.rows, gone: 'x' } },
  });
  const { status, said, sent } = sync('--yes');
  assert.equal(status, 0, said);
  assert.deepEqual(sent, []);
  assert.match(said, /de: missing 0, translated 0, pruned 2/);
  assert.deepEqual(await load('de'), GERMAN);
});

test('a group whose only key is value stays a group', async () => {
  languages({
    'en-US': { ...ENGLISH, c: { value: 'V' }, d: { value: 'Day' } },
    de: { ...GERMAN, c: { value: 'W' } },
  });
  const { status, said, sent } = sync('--yes');
  assert.equal(status, 0, said);
  assert.deepEqual(sent, ['de|Day']);
  assert.deepEqual(await load('de'), { ...GERMAN, c: { value: 'W' }, d: { value: 'de:day' } });
});

test('placeholders, commands and <angle> names are hidden from the translator', async () => {
  languages({
    'en-US': { text: 'Use --menu &lt;id&gt; for {name} and {name}' },
    fr: {},
  });
  const { sent } = sync('--yes');
  assert.match(sent[0], /^fr\|Use __CT_PLACEHOLDER_0__ __CT_PLACEHOLDER_1__ for __CT_/);
  assert.equal((await load('fr')).text, 'fr:use --menu &lt;id&gt; for {name} and {name}');
});

test('a request that fails is tried again', async () => {
  languages({ 'en-US': { a: 'Flaky text' }, fr: {} });
  const { said, sent } = sync();
  assert.match(said, /fr: request failed \(HTTP 429\); retrying/);
  assert.equal(sent.length, 2);
  assert.equal((await load('fr')).a, 'fr:flaky text');
});

test('a text that cannot be translated stays in English, and the script says so', async () => {
  const english = {
    down: 'Down text',
    html: 'Html text',
    slow: 'Slow text',
    odd: 'Odd text',
    loses: 'Loses {name}',
    blank: ' ',
  };
  languages({ 'en-US': english, fr: {} });
  const { status, said, sent } = sync();
  assert.equal(status, 0);
  assert.deepEqual(await load('fr'), english);
  assert.match(said, /failed after 2 retries \(network down\); keeping English for "Down text"/);
  assert.match(
    said,
    /failed after 2 retries \(Request timed out\); keeping English for "Slow text"/
  );
  assert.match(said, /keeping English for "Html text"/);
  assert.match(
    said,
    /placeholders were altered in translation; keeping English for "Loses {name}"/
  );
  assert.equal(sent.filter((s) => s === 'fr|Down text').length, 3, 'one try and two retries');
  assert.ok(!sent.includes('fr| '));
});

test('one language can be named, in any of three ways', async () => {
  for (const args of [['fr'], ['--locale=fr'], ['--locale', 'fr']]) {
    languages({ 'en-US': ENGLISH, de: {}, fr: {} });
    const { status, sent } = sync(...args);
    assert.equal(status, 0);
    assert.ok(sent.length > 0);
    assert.ok(sent.every((s) => s.startsWith('fr|')));
    assert.deepEqual(await load('de'), {}, args.join(' '));
  }
});

test('--regenerate translates everything again, with more retries', async () => {
  languages({ 'en-US': { ...ENGLISH, down: 'Down text' }, de: GERMAN, fr: GERMAN });
  const { status, said } = sync('--regenerate', '--locale=de', '--yes');
  assert.equal(status, 0);
  assert.equal((await load('de')).bye, 'de:goodbye');
  assert.equal((await load('fr')).bye, GERMAN.bye);
  assert.match(said, /failed after 4 retries/);

  sync('--regenerate');
  assert.equal((await load('fr')).bye, 'fr:goodbye');
});

test('a language that is missing, unknown, English or named twice is refused', () => {
  languages({ 'en-US': ENGLISH, fr: {} });
  for (const [args, why] of [
    [['xx'], /No locale found matching: xx/],
    [['en-US'], /source locale and cannot be synchronized/],
    [['--regenerate', 'xx'], /No locale found matching: xx/],
    [['--regenerate', 'en-US'], /source locale and cannot be regenerated/],
    [['--locale'], /Missing locale value/],
    [['--locale=fr', 'de'], /Conflicting locale values provided: fr, de/],
  ]) {
    const { status, said, sent } = sync(...args);
    assert.equal(status, 1, args.join(' '));
    assert.match(said, why);
    assert.equal(sent.length, 0);
  }
});
