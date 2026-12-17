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
  // The shared glossary keeps the Command Deck's name in English here
  'deck.subtitle': 'de nl',
};

/**
 * The shared glossary (mod-standardisation/shared-glossary.md) gives one
 * word per language for token, Command Deck, handout and GM, the same in
 * every Mod. These are the other words that were in use; none may come back.
 * "Command Deck" itself may appear, because the handout is named that in
 * every language; the handout names, code and placeholders are left out
 * before matching.
 */
const NOT_GLOSSARY = {
  af: [/\btekens?\b/, /Bevelpaneel|Opdragbord/, /\bSL\b/],
  ca: [/\btokens?\b|testimoni/i, /\bhandouts?\b/i, /\bGM\b/],
  cs: [/\btoken/i, /materiál|\bhandout/i, /\bGM\b/],
  da: [/Kommandotavle/, /\bSL\b/],
  de: [/Kommandozentrale|Befehlsdeck|Befehlspanel/, /Spielfigur|Handzettel/, /\bGM\b/],
  el: [/\btoken/i, /\bhandout/i],
  es: [/\btokens?\b/i, /\bhandouts?\b|folleto/i, /\bGM\b/],
  fi: [/Komentotaulu/, /\bhandout/i, /\bGM\b/],
  fr: [/\btokens?\b|\bpions?\b/i, /Tableau de commandes/, /aides? de jeu|\bhandout/i, /\bGM\b/],
  he: [/טוקן/, /מנהל המשחק|\bGM\b/],
  hu: [/segédlet|jegyzet|\bhandout/i, /\bGM\b/],
  // 'segnalini di stato' are status markers, not tokens
  it: [/segnalin(?!i di stato)|pedin/i, /Pannello dei comandi/, /\bhandout/i],
  ja: [/資料/],
  ko: [/명령어 덱|커맨드 덱/],
  nl: [/Opdrachtenpaneel|Commandopaneel/, /\bSL\b/],
  pl: [/\btoken/i, /\bhandou|notat/i, /\bGM\b/],
  'pt-BR': [/\bhandout/i, /\bGM\b|\bmestre\b/],
  'pt-PT': [/\bhandout/i, /\bGM\b|\bmestre\b/],
  ru: [/(?<!раздаточн[а-яё]* )материал/i, /\bGM\b|ведущ/],
  sv: [/Kommandotavla/, /\bGM\b/],
  tr: [/(?<!GM )\bnot(?:lar|u)/],
  uk: [/(?<!роздатков[а-яіїєґ]* )матеріал/i, /\bGM\b|ведуч/],
  'zh-TW': [/代幣|棋子|\btoken/i],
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

  test(`${code} uses the shared glossary's words for token, Command Deck, handout and GM`, () => {
    const off = Object.entries(texts(TRANSLATIONS[code])).flatMap(([key, text]) => {
      const plain = text.replaceAll(/Customizable Roll Listener|\$?\{[^}]*\}|\b\w*roll\w*\b/g, ' ');
      return NOT_GLOSSARY[code].filter((word) => word.test(plain)).map((word) => `${key}: ${word}`);
    });
    assert.deepEqual(off, []);
  });
}

test('every translation has a list of words the shared glossary replaced', () => {
  assert.deepEqual(Object.keys(NOT_GLOSSARY).sort(), [...others].sort());
});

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
    'a: placeholders --text !crl {name} became --texte !crl',
    'list: needs an array of 2',
    'prompts.p: has | , { or } which break Roll20 queries',
    'b: not in en-US',
  ]);
  assert.deepEqual(localeProblems(en, { ...en, a: ' ' }), ['a: missing']);
  assert.deepEqual(localeProblems(en, { ...en, prompts: 'x' }), ['prompts: missing']);
});
