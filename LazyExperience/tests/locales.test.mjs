// Tests of the translations: every locale has every text English has, with the
// same placeholders and typed words, and none is left in English unless it is
// meant to be.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_DEFINITIONS, TRANSLATIONS } from '../src/locales/index.js';

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Status" in German), players use the English term
 * ("XP"), or it is a name (Shadowrun, Mod sandbox). A text not here that matches
 * English is a translation still to do.
 */
const SAME_AS_ENGLISH = {
  'handout.systems.colId':
    'af ca cs da de el es fr he hu it ja ko nl pl pt-BR pt-PT ru sv tr uk zh-TW',
  'prompts.xp': 'af ca cs da el fi he hu ja ko nl pl pt-BR pt-PT ru sv tr uk zh-TW',
  'log.colXp': 'af ca cs da el fi he hu ja ko nl pl pt-BR pt-PT ru sv tr uk zh-TW',
  'systemNames.shadowrun5': 'af ca cs da es fi fr hu it nl pl pt-BR pt-PT sv tr',
  'systemNames.shadowrun6': 'af ca cs da es fi fr hu it nl pl pt-BR pt-PT sv tr',
  'status.sandbox': 'af ca da de es fr he it ja ko nl pt-BR pt-PT sv zh-TW',
  'buttons.menu': 'cs da fr it nl pl pt-BR pt-PT',
  'menu.bonusTag': 'af da it nl sv tr',
  'buttons.status': 'af da de nl pt-BR sv',
  'status.version': 'da de fr sv',
  'handout.versionLabel': 'da de fr sv',
  'handout.systems.colSystem': 'da de pl sv',
  'options.yesNo.no': 'ca es it',
  'handout.languages.colCode': 'de fr nl',
  'menu.absentTag': 'ca fr',
  'menu.groupGeneral': 'ca es',
  'buttons.absent': 'ca fr',
  'buttons.present': 'ca',
  'menu.session': 'da',
  'log.sessionHeading': 'da',
  'deck.session': 'da',
  'buttons.help': 'nl',
  'systemNames.swade': 'nl',
  'handout.systems.colSheets': 'nl',
  'handout.settings.colName': 'de',
  'titles.bonus': 'tr',
  'awardKinds.bonus': 'tr',
};

/**
 * The words in a text that must not change: {placeholders}, --options and
 * typed commands.
 *
 * @param {string} text Text.
 * @returns {string} The words, sorted.
 */
const fixedWords = (text) =>
  [...text.matchAll(/\{\w+\}|--[a-z]+|![a-z]+/g)]
    .map((m) => m[0])
    .sort()
    .join(' ');

/**
 * Lists what is wrong with a translation compared with English: missing or
 * extra keys, arrays of another length, empty texts and changed fixed words.
 *
 * @param {*} english English value.
 * @param {*} own Translated value.
 * @param {string} [where] Key path.
 * @param {string[]} [problems] Problems found so far.
 * @returns {string[]} Problems.
 */
function localeProblems(english, own, where = '', problems = []) {
  if (typeof english === 'string') {
    if (typeof own !== 'string' || own.trim() === '') {
      problems.push(`${where}: missing`);
    } else if (fixedWords(english) !== fixedWords(own)) {
      problems.push(`${where}: ${fixedWords(english)} became ${fixedWords(own)}`);
    }
  } else if (Array.isArray(english)) {
    if (!Array.isArray(own) || own.length !== english.length) {
      problems.push(`${where}: needs a list of ${english.length}`);
    } else {
      english.forEach((v, i) => localeProblems(v, own[i], `${where}[${i}]`, problems));
    }
  } else if (!own || typeof own !== 'object' || Array.isArray(own)) {
    problems.push(`${where}: missing`);
  } else {
    const join = (key) => (where ? `${where}.${key}` : key);
    for (const key of Object.keys(english)) {
      localeProblems(english[key], own[key], join(key), problems);
    }
    for (const key of Object.keys(own).filter((k) => !(k in english))) {
      problems.push(`${join(key)}: not in English`);
    }
  }
  return problems;
}

/**
 * Lists the texts of a locale by key path.
 *
 * @param {*} value Locale or part of one.
 * @param {string} [path] Key path so far.
 * @param {Record<string, string>} [out] Texts found so far.
 * @returns {Record<string, string>} Texts by key path.
 */
function texts(value, path = '', out = {}) {
  if (typeof value === 'string') {
    out[path] = value;
  } else {
    for (const [key, v] of Object.entries(value)) {
      texts(v, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

const english = TRANSLATIONS['en-US'];
const englishTexts = texts(english);
const others = LOCALE_DEFINITIONS.filter((d) => d.code !== 'en-US');

test('the checks find what they look for', () => {
  const broken = structuredClone(english);
  broken.titles.help = 'Hilfe';
  broken.menu.party = 'Gruppe';
  delete broken.buttons.menu;
  broken.extra = 'x';
  broken.handout.quickStart.steps.pop();
  broken.errors.helpHint = 'Tippe !lazy help';
  assert.deepEqual(localeProblems(english, broken), [
    'menu.party: {source} became ',
    'buttons.menu: missing',
    'errors.helpHint: {command} became !lazy',
    'handout.quickStart.steps: needs a list of 6',
    'extra: not in English',
  ]);
});

for (const { code } of others) {
  test(`${code} has every text, with English's placeholders and commands`, () => {
    assert.deepEqual(localeProblems(english, TRANSLATIONS[code]), []);
  });

  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(TRANSLATIONS[code]);
    const left = Object.entries(englishTexts)
      .filter(([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text))
      .map(([key]) => key)
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

test('the list of texts rightly the same as English names only real texts and languages', () => {
  const codes = new Set(others.map((d) => d.code));
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.has(code), `${key}: ${code}`);
      assert.equal(texts(TRANSLATIONS[code])[key], englishTexts[key], `${key} in ${code}`);
    }
  }
});
