// Tests of the translations: every locale has every text English has, with the
// same placeholders, none is left in English unless it is meant to be, and no
// button label has a word too long for its button.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localeProblems } from '../scripts/check-locale.mjs';
import { buttonLines } from '../src/chat.js';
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
  // The shared glossary keeps the Command Deck's name in English here
  'deck.subtitle': 'de nl',
};

// Longest word a button label may have: a longer one breaks in the middle
// in a narrow menu button.
const LONGEST_BUTTON_WORD = 13;

/**
 * Narrower buttons, with the width given to buttonLines() for them. The Mod
 * guesses text a little wider than Roll20 draws it, so these widths are a few
 * pixels over the real ones, set from what Roll20 showed: in the 62 px buttons
 * of the images and levels cards "Ersetzen" fits but "Remplacer" and
 * "Abondant" broke; in the rows of three of the menu and the amounts card "Éclaboussure"
 * and "Zurücksetzen" broke.
 */
const NARROW_BUTTONS = [
  [
    68,
    [
      'buttons.replace',
      'buttons.default',
      'buttons.off',
      'amounts.light',
      'amounts.moderate',
      'amounts.heavy',
      'amounts.off',
    ],
  ],
  [
    90,
    [
      'buttons.spatter',
      'buttons.pool',
      'buttons.trail',
      'buttons.reset',
      'buttons.levels',
      'buttons.back',
    ],
  ],
];

/**
 * The shared glossary (mod-standardisation/shared-glossary.md) gives one
 * word per language for token, Command Deck, handout and GM, the same in
 * every Mod. These are the other words that were in use; none may come back.
 * The handout names, TokenMod and placeholders are left out before matching.
 */
const NOT_GLOSSARY = {
  af: [/Command Deck|Opdragbord/, /\bSL\b/],
  ca: [/\btokens?\b|testimoni/i, /Command Deck/, /\bhandouts?\b/i, /\bGM\b/],
  cs: [/\btoken/i, /Command Deck/, /materiál|\bhandout/i, /\bGM\b/],
  da: [/Command Deck|Kommandotavle/, /\bSL\b/],
  de: [/Kommandozentrale|Befehls/, /Spielfigur|Handzettel/, /\bGM\b/],
  el: [/\btoken/i, /Command Deck/, /\bhandout/i],
  es: [/\btokens?\b/i, /Command Deck/, /\bhandouts?\b/i, /\bGM\b/],
  fi: [/Command Deck/, /\bhandout/i, /\bGM\b/],
  fr: [/\btokens?\b|\bpions?\b/i, /Command Deck/, /aides? de jeu|\bhandout/i, /\bGM\b/],
  he: [/טוקן/, /Command Deck/, /מנהל המשחק|\bGM\b/],
  hu: [/Command Deck/, /segédlet|jegyzet|\bhandout/i, /\bGM\b/],
  it: [/segnalin|pedin/i, /Command Deck|Pannello dei comandi/, /\bhandout/i],
  ja: [/Command Deck/, /資料/],
  ko: [/Command Deck|명령어 덱/],
  nl: [/Opdrachtenpaneel/, /\bSL\b/],
  // 'notatki MG' are GM notes, not handouts
  pl: [/\btoken/i, /Command Deck/, /\bhandou|notat(?!kach MG)/i, /\bGM\b/],
  'pt-BR': [/\bfichas?\b/i, /Command Deck/, /\bhandout/i, /\bGM\b/],
  'pt-PT': [/\bfichas?\b/i, /Command Deck/, /\bhandout/i, /\bGM\b/],
  ru: [/Command Deck/, /(?<!раздаточн[а-яё]* )материал/i, /\bGM\b|ведущ/],
  sv: [/Command Deck|Kommandotavla/, /\bGM\b/],
  tr: [/Command Deck/, /(?<!GM )\bnot(?:lar|u)/],
  uk: [/Command Deck/, /(?<!роздатков[а-яіїєґ]* )матеріал/i, /\bGM\b|ведуч/],
  'zh-TW': [/Command Deck/, /代幣|棋子/],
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

const english = TRANSLATIONS['en-US'];
const englishTexts = texts(english);
const codes = LOCALE_DEFINITIONS.map((d) => d.code).filter((code) => code !== 'en-US');

for (const code of codes) {
  test(`${code} has every text, with English's placeholders`, () => {
    assert.deepEqual(localeProblems(english, TRANSLATIONS[code]), []);
  });

  test(`${code} uses the shared glossary's words for token, Command Deck, handout and GM`, () => {
    const off = Object.entries(texts(TRANSLATIONS[code])).flatMap(([key, text]) => {
      const plain = text.replaceAll(
        /Blood and Honor - (?:Help|Command Deck)|TokenMod|\{\w+\}/g,
        ''
      );
      return NOT_GLOSSARY[code].filter((word) => word.test(plain)).map((word) => `${key}: ${word}`);
    });
    assert.deepEqual(off, []);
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

  test(`${code} labels of narrow buttons break only between words`, () => {
    const own = texts(TRANSLATIONS[code]);
    const broken = NARROW_BUTTONS.flatMap(([width, keys]) =>
      keys.flatMap((key) =>
        own[key]
          .split(/\s+/)
          .filter((word) => buttonLines([{ label: word }], width) > 1)
          .map((word) => `${key}: ${word}`)
      )
    );
    assert.deepEqual(broken, []);
  });
}

test('the narrow-button check catches the words Roll20 broke, and passes one it did not', () => {
  const lines = (word, width) => buttonLines([{ label: word }], width);
  assert.equal(lines('Ersetzen', 68), 1);
  assert.equal(lines('Remplacer', 68), 2);
  assert.equal(lines('Abondant', 68), 2);
  assert.equal(lines('Éclaboussure', 90), 2);
  assert.equal(lines('Zurücksetzen', 90), 2);
});

test('the list of texts rightly the same as English names only real texts and languages', () => {
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.includes(code), `${key}: ${code}`);
      assert.equal(texts(TRANSLATIONS[code])[key], englishTexts[key], `${key} in ${code}`);
    }
  }
});
