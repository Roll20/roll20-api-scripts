// Tests of the translations: every locale has every text English has, with the
// same placeholders, and none is left in English unless it is meant to be.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localeProblems } from '../scripts/check-locale.mjs';
import { LOCALE_DEFINITIONS } from '../src/i18n.js';
import { TRANSLATIONS } from '../src/locales/index.js';

const getLocale = (code) => TRANSLATIONS[code];

/** Texts that stay English in every language: names of the Mod and of games. */
const ALWAYS_ENGLISH = new Set(['titles.menu', 'settings.pack.options.pf2e']);

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Version" in German), or players use the English
 * term ("DC" in Danish, "Trigger" in Dutch). A text not here that matches
 * English is a translation still to do.
 */
const SAME_AS_ENGLISH = {
  'modes.ssrShort': 'af ca cs da de fr it nl pl pt-BR pt-PT',
  'card.dc': 'af da el fi he ko nl sv tr zh-TW',
  'card.dcValue': 'af da el fi he ko nl sv tr zh-TW',
  'log.dc': 'af da el fi he ko nl sv tr zh-TW',
  'rollModes.normal': 'ca da de es fr pt-BR pt-PT sv tr',
  'buttons.menu': 'da fr it nl pl pt-BR pt-PT',
  'buttons.status': 'af da de nl pt-BR sv',
  'deck.subtitle': 'de nl',
  'card.total': 'ca es fr pt-BR pt-PT',
  'log.total': 'ca es fr pt-BR pt-PT',
  'rollNames.cha': 'af cs de nl',
  'titles.journal': 'da de nl sv',
  'rollNames.religion': 'da de fr sv',
  'status.version': 'da de fr sv',
  'status.pack': 'da de pl sv',
  'handout.versionLabel': 'da de fr sv',
  'handout.handouts.heading': 'da de nl sv',
  'handout.handouts.colName': 'da de nl sv',
  'rollNames.reflex': 'de hu nl',
  'handout.languages.colCode': 'de fr nl',
  'rollNames.initiative': 'de fr',
  'rollNames.fortitude': 'pt-BR pt-PT',
  'menu.optionsFor': 'da',
  'groups.passive': 'da',
  'buttons.log': 'da',
  'buttons.legacy': 'el',
  'rollNames.con': 'fr',
  'rollNames.int': 'fr',
  'rollNames.intimidation': 'fr',
  'rollNames.investigation': 'fr',
  'rollNames.nature': 'fr',
  'rollNames.perception': 'fr',
  'rollNames.persuasion': 'fr',
  'rollNames.concentration': 'fr',
  'modes.sr': 'fr',
  'modes.ssr': 'fr',
  'buttons.deathSaveSuper': 'fr',
  'settings.defaultMode.options.sr': 'fr',
  'settings.defaultMode.options.ssr': 'fr',
  'titles.trigger': 'nl',
  'titles.triggers': 'nl',
  'rollNames.arcana': 'nl',
  'rollNames.check_d20': 'nl',
  'rollNames.check_2d6': 'nl',
  'card.modifier': 'nl',
  'tray.modifier': 'nl',
  'trigger.fired': 'nl',
  'status.triggers': 'nl',
  'prompts.modifier': 'nl',
  'buttons.triggers': 'nl',
  'buttons.help': 'nl',
  'buttons.extraMod': 'nl',
  'deck.triggersTitle': 'nl',
  'handout.credits.heading': 'nl',
};

/**
 * The other words for token, Command Deck, handout and GM. Every Mod uses one
 * word per language for these four (the shared glossary in the
 * mod-standardisation folder), so finding one of these means a text still uses
 * a word the glossary did not choose.
 */
const OTHER_WORDS = {
  af: /[Ss]peelstuk|[Tt]ekenstuk|Opdragdek|Command Deck|\b[Hh]andout|[Ss]pelleier|\bSL\b/,
  ca: /testimoni|Command Deck|\bGM\b|màster|\bfitx(a|es) de personatge/i,
  cs: /materiál|Command Deck|\btoken|\bGM\b|vypravěč/i,
  da: /\b[Bb]rik|Command Deck|[Uu]ddeling|[Ss]pilleder|\bSL\b/,
  de: /Spielstein|Spielfigur|Spielleit|Befehlsdeck|Handzettel|\bGM\b/,
  el: /\btoken|Command Deck|handout|αφηγητ/i,
  es: /Command Deck|\bGM\b|\bmáster\b|folleto|\bficha de personaje/i,
  fi: /nappul|Komentotaulu|\bhandout|\bPJ\b|\bGM\b/i,
  fr: /\bpions?\b|Command Deck|aides? de jeu|\bGM\b|\bMD\b/,
  he: /\bGM\b|חפיסת|טוקן|האנדאוט/,
  hu: /jegyzet|Command Deck|zseton|bábu|\bGM\b/i,
  it: /pedin|segnalin|Command Deck|\bmaster\b|\bDM\b/i,
  ja: /コマンド・デッキ|駒|\bDM\b/,
  ko: /명령덱|커맨드 덱|유인물|\bDM\b/,
  nl: /\b[Pp]ion|Opdrachtdek|[Ss]pelleider|\bSL\b/,
  pl: /notat|\btoken|Command Deck|\bGM\b|\bMP\b|pionek/i,
  'pt-BR': /Command Deck|\bGM\b|marcador|apostila/i,
  'pt-PT': /Command Deck|\bGM\b|marcador|apostila/i,
  ru: /(?<!раздаточн[а-я]{1,3} )материал|фишк|Command Deck|\bGM\b|ведущ/i,
  sv: /\bGM\b|spelledar|\bpjäs|Command Deck/i,
  tr: /jeton|\bnot(lar|u|ta|unda|unu|ları)?\b|Komut Destesi|\bOY\b/i,
  uk: /(?<!роздатков[а-яіїє]{1,3} )матеріал|фішк|Command Deck|\bGM\b|ведуч/i,
  'zh-TW': /標記|指令卡組|主持人/,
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

const english = getLocale('en-US');
const englishTexts = texts(english);

for (const { code } of LOCALE_DEFINITIONS.filter((d) => d.code !== 'en-US')) {
  test(`${code} has every text, with English's placeholders`, () => {
    assert.deepEqual(localeProblems(english, getLocale(code)), []);
  });

  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(getLocale(code));
    const left = Object.entries(englishTexts)
      .filter(([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text))
      .map(([key]) => key)
      .filter((key) => !ALWAYS_ENGLISH.has(key))
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

for (const [code, other] of Object.entries(OTHER_WORDS)) {
  test(`${code} uses the shared glossary's words for token, Command Deck, handout and GM`, () => {
    const found = Object.entries(texts(getLocale(code)))
      .filter(([, text]) => other.test(text.replaceAll(/TokenMod|<token,token>/g, '')))
      .map(([key, text]) => `${key}: ${text}`);
    assert.deepEqual(found, []);
  });
}

test('the glossary check covers every language', () => {
  const codes = LOCALE_DEFINITIONS.map((d) => d.code).filter((c) => c !== 'en-US');
  assert.deepEqual(Object.keys(OTHER_WORDS).sort(), codes.sort());
});

test('the list of texts rightly the same as English names only real texts and languages', () => {
  const codes = new Set(LOCALE_DEFINITIONS.map((d) => d.code));
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.has(code), `${key}: ${code}`);
      assert.equal(
        texts(getLocale(code))[key],
        englishTexts[key],
        `${key} is translated in ${code}`
      );
    }
  }
});
