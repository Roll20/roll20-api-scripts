// Tests of the translations: every locale has every text English has, with the
// same placeholders, none is left in English unless it is meant to be, and no
// button label has a word too long for its button.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localeProblems } from '../scripts/check-locale.mjs';
import { TRANSLATIONS } from '../src/locales/index.js';
import { LOCALE_DEFINITIONS } from '../src/locales/metadata.js';

/** Texts that stay English in every language: the Mod's name, and words a player types. */
const ALWAYS_ENGLISH = new Set(['titles.menu']);

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Status" in German), or players use the English
 * term. A text not here that matches English is a translation still to do.
 */
const SAME_AS_ENGLISH = {
  'choices.minutes': 'af ca cs da es fi fr it nl pl pt-BR pt-PT sv',
  'buttons.menu': 'da fr it nl pl pt-BR pt-PT',
  'deck.menuTitle': 'da fr it nl pl pt-BR pt-PT',
  'titles.status': 'af da de nl sv',
  'buttons.status': 'af da de nl sv',
  'choices.hpBar.auto': 'de es fr it sv',
  'colours.orange': 'da de fr sv',
  'handout.versionLabel': 'da de fr sv',
  'handout.languages.colCode': 'de fr nl',
  'sections.general': 'ca es',
  'sections.hp': 'da',
  'buttons.images': 'fr',
  'handout.images.heading': 'fr',
};

// Longest word a button label may have: a longer one breaks in the middle
// in a narrow menu button.
const LONGEST_BUTTON_WORD = 13;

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
const codes = LOCALE_DEFINITIONS.map((d) => d.code).filter((code) => code !== 'en-US');

for (const code of codes) {
  test(`${code} has every text, with English's placeholders`, () => {
    assert.deepEqual(localeProblems(english, TRANSLATIONS[code]), []);
  });

  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(TRANSLATIONS[code]);
    const left = Object.entries(englishTexts)
      .filter(
        ([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text.replaceAll(/\{\w+\}/g, ''))
      )
      .map(([key]) => key)
      .filter((key) => !ALWAYS_ENGLISH.has(key))
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });

  test(`${code} button labels have no word too long for a button`, () => {
    const own = texts(TRANSLATIONS[code]);
    const long = Object.entries(own)
      .filter(([key]) => /^(buttons|colours|amounts)\./.test(key))
      .flatMap(([key, label]) =>
        label
          .split(/[\s/-]+/)
          .filter((word) => [...word].length > LONGEST_BUTTON_WORD)
          .map((word) => `${key}: ${word}`)
      );
    assert.deepEqual(long, []);
  });
}

test('the list of texts rightly the same as English names only real texts and languages', () => {
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.includes(code), `${key}: ${code}`);
      assert.equal(texts(TRANSLATIONS[code])[key], englishTexts[key], `${key} in ${code}`);
    }
  }
});
