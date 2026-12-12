// Tests of the translations: every locale has every text English has, with the
// same placeholders, and none is left in English unless it is meant to be.

import assert from 'node:assert/strict';
import test from 'node:test';

import { localeProblems } from '../scripts/check-locale.mjs';
import { TRANSLATIONS } from '../src/locales/index.js';
import { LOCALE_DEFINITIONS } from '../src/locales/metadata.js';

/** Texts that may stay English in every language: the Mod's name and code. */
const ALWAYS_ENGLISH = [/^values\.speaker\.crl$/, /^handout\.examples\.code\./];

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Version" in German), or players use the English
 * term. A text not here that matches English is a translation still to do.
 */
const SAME_AS_ENGLISH = {
  'fields.text': 'ca cs de sv',
  'buttons.test': 'da',
  'results.fumble': 'da',
  'inspect.type': 'da fr',
  'inspect.fumble': 'da',
  'handout.versionLabel': 'da de fr sv',
  'handout.upgrading.colV1': 'da de fr sv',
  'handout.upgrading.colV2': 'da de fr sv',
  'titles.listener': 'de',
  'handout.options.colOption': 'de fr',
  'handout.settings.colName': 'de',
  'handout.languages.colCode': 'de fr',
  'inspect.table': 'fr',
  'help.optionsTitle': 'fr',
  'handout.settings.colDesc': 'fr',
  'buttons.help': 'nl',
  'handout.templates.colSheet': 'nl',
};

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

/**
 * Returns true when a text has words to translate, once its placeholders,
 * options and commands are taken out.
 *
 * @param {string} text English text.
 * @returns {boolean} True when it has words.
 */
function hasWords(text) {
  const words = text.replaceAll(/\$?\{[\w:]+\}|--[a-z][a-z-]*|![a-z]\w*/g, ' ');
  return /[A-Za-z]{2}/.test(words);
}

const english = TRANSLATIONS['en-US'];
const englishTexts = texts(english);
const others = LOCALE_DEFINITIONS.map((d) => d.code).filter((code) => code !== 'en-US');

for (const code of others) {
  test(`${code} has every text, with English's placeholders and commands`, () => {
    assert.deepEqual(localeProblems(english, TRANSLATIONS[code]), []);
  });

  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(TRANSLATIONS[code]);
    const left = Object.entries(englishTexts)
      .filter(([key, text]) => own[key] === text && hasWords(text))
      .map(([key]) => key)
      .filter((key) => !ALWAYS_ENGLISH.some((pattern) => pattern.test(key)))
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

test('the list of texts rightly the same as English names only real texts and languages', () => {
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(others.includes(code), `${key}: ${code}`);
      const own = texts(TRANSLATIONS[code])[key];
      assert.equal(own, englishTexts[key], `${key} is translated in ${code}`);
    }
  }
});

test('the locale check finds what is missing, changed or not in English', () => {
  const en = { a: 'Hello {name}, type !crl --text', list: ['One', 'Two'], prompts: { p: 'x' } };
  const fr = { a: 'Bonjour, tapez !crl --texte', list: ['Un'], prompts: { p: 'x, y' }, b: 'z' };
  assert.deepEqual(localeProblems(en, fr), [
    'a: placeholders !crl --text {name} became !crl --texte',
    'list: needs an array of 2',
    'prompts.p: has | , { or } which break Roll20 queries',
    'b: not in en-US',
  ]);
  assert.deepEqual(localeProblems(en, { ...en, a: ' ' }), ['a: missing']);
  assert.deepEqual(localeProblems(en, { ...en, prompts: 'x' }), ['prompts: missing']);
});
