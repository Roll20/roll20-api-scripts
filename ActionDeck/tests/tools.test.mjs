// Tests for the build tools: the locale checker and the working parts of the
// coverage report.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { localeProblems } from '../scripts/check-locale.mjs';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const LOCALES = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'locales',
  'locale'
);

test('every translation matches en-US', async () => {
  const load = async (file) => (await import(pathToFileURL(path.join(LOCALES, file)).href)).default;
  const en = await load('en-US.js');
  for (const file of fs.readdirSync(LOCALES)) {
    assert.deepEqual(localeProblems(en, await load(file)), [], file);
  }
});

// What stays English in every language: names, typed words and code.
const KEPT =
  /Roll20|ActionDeck|RowForge|ScriptCards|Jumpgate|Legacy|Beacon|Pathfinder|GitHub|JSON|MidNiteShadow7|%%[^%]*%%|\{\w+\}|--?[a-z][\w-]*|!\w+|`[^`]*`|<[^>]*>|https?:\S+|&\w+;/g;
// Words that are the same in English and in some of the languages.
const SHARED_WORDS = new Set(
  'Actions Arcana Cantrips Charisma Code Constitution Crit Deck Decks Details Drink Elixirs Fortitude Initiative Intelligence Intimidation Items Macro Macros Master Menu Miss Nature No Packs Perception Poisons Reflex Religion Section Version'.split(
    ' '
  )
);

test('no translation leaves English text by mistake', async () => {
  const load = async (file) => (await import(pathToFileURL(path.join(LOCALES, file)).href)).default;
  const leaves = (value, at = '') =>
    typeof value === 'string'
      ? [[at, value]]
      : Object.entries(value).flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k));
  const english = new Map(leaves(await load('en-US.js')));
  for (const file of fs.readdirSync(LOCALES).filter((f) => f !== 'en-US.js')) {
    const left = leaves(await load(file))
      .filter(([at, text]) => text === english.get(at))
      .filter(([, text]) =>
        (text.replace(KEPT, ' ').match(/[A-Za-z]{2,}/g) || []).some((w) => !SHARED_WORDS.has(w))
      )
      .map(([at]) => at);
    assert.deepEqual(left, [], file);
  }
});

// Every Mod uses one word per language for token, handout and GM (the shared
// glossary in mod-standardisation). These are the other words a language might
// slip back to; each may carry an ending, so only its start is matched.
const NOT_GLOSSARY = {
  af: 'handout|uitdeel(?!stuk)|spelleier|SL(?!\\p{L})',
  ca: 'token|handout|fullet|GM(?!\\p{L})|MJ(?!\\p{L})|director de joc',
  cs: 'token|handout|GM(?!\\p{L})|pán jeskyně',
  da: 'brik|uddeling|spilleder|SL(?!\\p{L})',
  de: 'Spielmarke|Spielfigur|Spielstein|Aushang|GM(?!\\p{L})|Spielleit',
  el: 'token|handout|συντονιστ',
  es: 'token|handout|GM(?!\\p{L})|máster(?!\\p{L})|director de juego',
  fi: 'tokeni(?!\\p{L})|tokenitoimin|PJ(?!\\p{L})|GM(?!\\p{L})|handout',
  fr: 'token|pion(?!\\p{L})|aides? de jeu|handout|GM(?!\\p{L})|maître du jeu',
  he: 'GM|טוקן|הנדאאוט|האנדאוט',
  hu: 'handout|jegyzet|zseton|GM(?!\\p{L})|MK(?!\\p{L})|mesélő',
  it: 'segnalin|pedin|handout|DM(?!\\p{L})',
  ja: 'ゲームマスター|駒',
  ko: '게임 ?마스터|진행자',
  nl: 'hand-out|spelleider|SL(?!\\p{L})',
  pl: 'token|handout|notat|GM(?!\\p{L})|mistrz gry',
  'pt-BR': 'handout|GM(?!\\p{L})|narrador',
  'pt-PT': 'handout|GM(?!\\p{L})|narrador',
  ru: 'фишк|хэндаут|ГМ(?!\\p{L})|ведущ',
  sv: 'spelledare|utdelning|GM(?!\\p{L})',
  tr: 'el not|jeton|oyun yönetici',
  uk: 'фішк|ГМ(?!\\p{L})|ведуч',
  'zh-TW': '代幣|主持人|標記物',
};

test('every translation uses the shared words for token, handout and GM', async () => {
  const load = async (file) => (await import(pathToFileURL(path.join(LOCALES, file)).href)).default;
  const leaves = (value, at = '') =>
    typeof value === 'string'
      ? [[at, value]]
      : Object.entries(value).flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k));
  const files = fs.readdirSync(LOCALES).filter((f) => f !== 'en-US.js');
  assert.deepEqual(files.map((f) => f.slice(0, -3)).sort(), Object.keys(NOT_GLOSSARY).sort());
  for (const file of files) {
    const other = new RegExp(`(?<!\\p{L})(?:${NOT_GLOSSARY[file.slice(0, -3)]})`, 'iu');
    const wrong = leaves(await load(file))
      .filter(([, text]) => other.test(text.replace(KEPT, ' ')))
      .map(([at, text]) => `${at}: ${text.replace(KEPT, ' ').match(other)[0]}`);
    assert.deepEqual(wrong, [], file);
  }
});

test('the locale checker reports each kind of mistake', () => {
  const en = { a: 'Hi {name}', list: ['x', 'y'], prompts: { label: 'Name' }, deep: { b: 'B' } };
  const good = { a: 'Salut {name}', list: ['u', 'v'], prompts: { label: 'Nom' }, deep: { b: 'C' } };
  assert.deepEqual(localeProblems(en, good), []);
  assert.deepEqual(localeProblems(en, { ...good, a: ' ' }), ['a: missing']);
  assert.deepEqual(localeProblems(en, { ...good, a: 'Salut {nom}' }), [
    'a: placeholders {name} became {nom}',
  ]);
  assert.deepEqual(localeProblems(en, { ...good, list: ['u'] }), ['list: needs an array of 2']);
  assert.deepEqual(localeProblems(en, { ...good, list: ['u', ''] }), ['list[1]: missing']);
  assert.deepEqual(localeProblems(en, { ...good, deep: 'C' }), ['deep: missing']);
  assert.deepEqual(localeProblems(en, { ...good, deep: { b: 'C', c: 'D' } }), [
    'deep.c: not in en-US',
  ]);
  assert.deepEqual(localeProblems(en, { ...good, prompts: { label: 'Nom, prénom' } }), [
    'prompts.label: has | , { or } which break Roll20 queries',
  ]);
});

test('coverage measures statements, not comments, blank lines or text', () => {
  const code = [
    '// a comment',
    'const a = {',
    "  text: 'some text',",
    '};',
    '',
    'if (a) {',
    '  go();',
    '}',
    'const f = (x) =>',
    '  x + 1;',
    ';',
  ].join('\n');
  assert.deepEqual(statementLines(code), [2, 6, 7, 9, 10]);
  assert.deepEqual(codeLines('a\n\n  b'), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 5, column: 2 },
  ]);
});

test('coverage takes the count of the innermost block', () => {
  const counts = charCounts('abcdef', [
    { ranges: [{ startOffset: 0, endOffset: 6, count: 3 }] },
    { ranges: [{ startOffset: 2, endOffset: 4, count: 0 }] },
  ]);
  assert.deepEqual([...counts], [3, 3, 0, 0, 3, 3]);
});

test('the coverage report counts a file the tests never reach', () => {
  const collector = createCollector();
  collector.addFile('src\\b.js', 'one();\ntwo();');
  collector.addFile('src\\a.js', 'one();\ntwo();');
  collector.addFile('src\\empty.js', '// nothing to run');
  assert.equal(collector.has('src\\a.js'), true);
  assert.equal(collector.has('src\\empty.js'), false);
  collector.addHit('src\\a.js', 1, 2);
  collector.addHit('src\\a.js', 1, 1);
  collector.addHit('src\\a.js', 9, 1);
  collector.addHit('src\\none.js', 1, 1);
  const { lcov, files, percent } = collector.report();
  assert.equal(percent, 25);
  assert.deepEqual(files, [
    { file: 'src\\a.js', percent: 50 },
    { file: 'src\\b.js', percent: 0 },
  ]);
  assert.match(lcov, /^SF:src\/a\.js\nDA:1,3\nDA:2,0\nLF:2\nLH:1\nend_of_record\n/);
  assert.equal(createCollector().report().percent, 0);
});
