// Every translation has every text of the English one, with the same
// placeholders, and nothing left in English by mistake. Copied from
// Concentration.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { TRANSLATIONS } from '../src/locales/index.js';

const ENGLISH = TRANSLATIONS['en-US'];

/**
 * Lists the texts of a translation by their dot paths.
 *
 * @param {object} node Translation, or part of one.
 * @param {string} [prefix] Path so far.
 * @returns {Map<string, string>} Text by path.
 */
function texts(node, prefix = '') {
  const found = new Map();
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') {
      found.set(prefix + key, value);
    } else {
      for (const [path, text] of texts(value, `${prefix}${key}.`)) {
        found.set(path, text);
      }
    }
  }
  return found;
}

const placeholders = (text) => (text.match(/\{\w+\}/g) || []).sort().join(' ');

// Words that are the same in English and in these languages, and so are right
// as they are. Anything else still word for word in English is a mistake.
const SAME_AS_ENGLISH = {
  // Roll20's own names for its hex grids.
  'Hex (V)': '*',
  'Hex (H)': '*',
  Status: 'af da nl de pl pt-BR sv',
  Menu: 'cs da nl fr it pl pt-PT pt-BR',
  Version: 'da fr de sv',
  Code: 'nl fr de',
  Help: 'nl',
  Credits: 'nl',
  Description: 'fr',
  // The shared glossary keeps the Command Deck's name in English here.
  'Command Deck': 'de nl',
};

// Every Mod uses one word per language for token, Command Deck, handout and
// GM (mod-standardisation/shared-glossary.md, 2026-12-12). These are the
// other words a translation used for them before, and must not use again.
const OTHER_WORDS = {
  af: [/\bSL\b/, /Opdragdek/],
  ca: [/\bGM\b/, /\bMJ\b/],
  cs: [/[Ll]eták/, /\bGM\b/],
  da: [/\bSL\b/, /[Uu]ddelingsark/],
  de: [/Befehlsdeck/, /Spielstein/, /\bGM\b/],
  el: [/[Δδ]ιακριτικ/, /ΑΠ/, /έντυπ/],
  es: [/[Ff]ollet/, /\bGM\b/],
  fi: [/(?<!\p{L})[Mm]erk(ki|it|kien|in|kiä|kejä|kiin|illä|kitaso\p{L}*)(?!\p{L})/u, /\bGM\b/],
  fr: [/Tableau de commandes/, /\bGM\b/, /couche/],
  he: [/\bGM\b/],
  hu: [/tájékoztató/, /\bGM\b/],
  it: [/[Ss]egnalin/, /Plancia/, /Master/],
  ja: [/配布資料/],
  ko: [/유인물/],
  nl: [/[Ss]pelleider/, /Opdrachtendeck/],
  pl: [/[Nn]otat/, /\bGM\b/],
  'pt-BR': [/[Ff]icha/],
  'pt-PT': [/[Ff]icha/],
  ru: [/ГМ/, /[Жж]етон/, /[Фф]ишк/],
  sv: [/\bGM\b/, /utdelning/, /åhörarkopi/],
  tr: [/[Jj]eton/, /[Bb]roşür/],
  uk: [/[Жж]етон/, /ведуч/],
  'zh-TW': [/令牌/],
};

// Finnish keeps "merkki" for a party marker, which is not a token.
const NOT_A_TOKEN = /seurueen merkki/g;

for (const [code, translation] of Object.entries(TRANSLATIONS)) {
  if (code === 'en-US') {
    continue;
  }
  test(`${code} has every English text, with the same placeholders`, () => {
    const english = texts(ENGLISH);
    const own = texts(translation);
    for (const [path, text] of english) {
      assert.ok(own.has(path), `${code}: ${path} is missing`);
      assert.equal(placeholders(own.get(path)), placeholders(text), `${code}: ${path}`);
    }
    for (const path of own.keys()) {
      assert.ok(english.has(path), `${code}: ${path} is not in English`);
    }
  });

  test(`${code} leaves nothing in English by mistake`, () => {
    for (const [path, text] of texts(ENGLISH)) {
      const own = texts(translation).get(path);
      if (own === text && /[a-z]{2}/i.test(text)) {
        const allowed = SAME_AS_ENGLISH[text]?.split(' ') || [];
        assert.ok(
          allowed.includes(code) || allowed.includes('*'),
          `${code}: ${path} is still "${text}"`
        );
      }
    }
  });
  test(`${code} uses the shared words for token, Command Deck, handout and GM`, () => {
    for (const [path, text] of texts(translation)) {
      for (const word of OTHER_WORDS[code] || []) {
        assert.doesNotMatch(text.replaceAll(NOT_A_TOKEN, ''), word, `${code}: ${path}`);
      }
    }
  });
}

test('Hebrew is written without vowel points', () => {
  for (const [path, text] of texts(TRANSLATIONS.he)) {
    assert.doesNotMatch(text, /[\u0591-\u05C7]/, path);
  }
});
