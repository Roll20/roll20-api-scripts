// The translations use each language's D&D words, and the same word for the same
// thing throughout. Machine translation once read labels out of context: AC
// became alternating current, HP horsepower and Custom a tradition.

import assert from 'node:assert/strict';
import test from 'node:test';

import { TRANSLATIONS } from '../src/locales/index.js';

// Languages whose players write HP and AC as they are in English.
const ENGLISH_STATS = new Set(['en-US', 'ja', 'ko', 'zh-TW']);

// Words that some languages use as they are in English, so a text that is
// still the English one is not taken as untranslated when it has only these.
const SHARED_WORDS = new Set([
  'Boss',
  'Code',
  'Command',
  'Deck',
  'Duo',
  'Elite',
  'Error',
  'Menu',
  'Minion',
  'Minions',
  'Name',
  'Preset',
  'Solo',
  'Status',
  'Token',
]);

// Labels that name the same thing, so must be the same word.
const SAME = [
  ['labels.hp', 'report.hpCol'],
  ['labels.ac', 'report.acCol'],
  ['labels.layer', 'report.layerCol'],
  ['labels.preset', 'report.presetCol'],
  ['labels.language', 'ui.languageName'],
];

// Texts that must use the language's word for AC.
const USES_AC = [
  'labels.acBar',
  'labels.acModifier',
  'ui.acModLabel',
  'ui.setAcBar2',
  'ui.disableAc',
];

// The shared glossary (mod-standardisation/shared-glossary.md): one word per
// language for token, Command Deck, handout and GM, the same in every Mod. Each
// entry matches the word in any of its forms; `not` matches the words it replaced.
const GLOSSARY = {
  af: { token: /token/i, deck: /opdragpaneel/i, handout: /uitdeelstuk/i, gm: /\bGM\b/ },
  ca: {
    token: /fitx/i,
    deck: /tauler d'ordres/i,
    handout: /document/i,
    gm: /\bDJ\b/,
    not: /\btoken|\bGM\b|Command Deck/i,
  },
  cs: {
    token: /žeton/i,
    deck: /panel\S* příkazů/i,
    handout: /podklad/i,
    gm: /\bPJ\b/,
    not: /token|\bGM\b|Command Deck/i,
  },
  da: {
    token: /token/i,
    deck: /kommandopanel/i,
    handout: /handout/i,
    gm: /\bGM\b/,
    not: /Command Deck/,
  },
  de: {
    token: /token/i,
    deck: /Command Deck/,
    handout: /handout/i,
    gm: /\bSL\b/,
    not: /\bGM\b|Spielleiter-Ebene/,
  },
  el: {
    token: /πιόν|πιον/i,
    deck: /πίνακ\S* εντολών/i,
    handout: /φυλλάδι/i,
    gm: /\bGM\b/,
    not: /[Tt]oken|Command Deck|(?<!\p{L})ΑΠ(?!\p{L})/u,
  },
  es: {
    token: /ficha/i,
    deck: /panel de comandos/i,
    handout: /documento/i,
    gm: /\bDJ\b/,
    not: /\btoken|\bGM\b|Command Deck/i,
  },
  fi: {
    token: /token/i,
    deck: /komentopaneel/i,
    handout: /moniste/i,
    gm: /pelinjohtaj/i,
    not: /\bGM\b|Command Deck/,
  },
  fr: {
    token: /jeton/i,
    deck: /panneau de commandes/i,
    handout: /document/i,
    gm: /\bMJ\b/,
    not: /\btoken|\bGM\b|Command Deck/i,
  },
  he: {
    token: /אסימו/,
    deck: /לוח (ה)?פקודות/,
    handout: /(דף|דפי) (ה)?מידע/,
    gm: /מנחה/,
    not: /\bGM\b|Command Deck/,
  },
  hu: {
    token: /token/i,
    deck: /parancspult/i,
    handout: /segédanyag/i,
    gm: /\bKM\b/,
    not: /jegyzet|\bGM\b|Command Deck|zseton/i,
  },
  it: {
    token: /token/i,
    deck: /pannello comandi/i,
    handout: /dispens/i,
    gm: /\bGM\b/,
    not: /Command Deck|pedin/i,
  },
  ja: {
    token: /トークン/,
    deck: /コマンドデッキ/,
    handout: /ハンドアウト/,
    gm: /\bGM\b/,
    not: /Command Deck/,
  },
  ko: { token: /토큰/, deck: /명령 덱/, handout: /핸드아웃/, gm: /\bGM\b/, not: /Command Deck/ },
  nl: { token: /token/i, deck: /Command Deck/, handout: /handout/i, gm: /\bGM\b/ },
  pl: {
    token: /żeton/i,
    deck: /panel\S* poleceń/i,
    handout: /materia[łl]/i,
    gm: /\bMG\b/,
    not: /notat|token|\bGM\b|Command Deck/i,
  },
  'pt-BR': {
    token: /token/i,
    deck: /painel de comandos/i,
    handout: /folheto/i,
    gm: /mestre/i,
    not: /\bGM\b|Command Deck|ficha/i,
  },
  'pt-PT': {
    token: /token/i,
    deck: /painel de comandos/i,
    handout: /folheto/i,
    gm: /mestre/i,
    not: /\bGM\b|Command Deck|ficha/i,
  },
  ru: {
    token: /токен/i,
    deck: /панел\S* команд/i,
    handout: /раздаточн/i,
    gm: /мастер/i,
    not: /\bGM\b|Command Deck|ведущ|фишк/i,
  },
  sv: {
    token: /token/i,
    deck: /kommandopanel/i,
    handout: /handout/i,
    gm: /\bSL\b/,
    not: /\bGM\b|Command Deck/,
  },
  tr: {
    token: /token/i,
    deck: /komut panel/i,
    handout: /belge/i,
    gm: /\bGM\b/,
    not: /jeton|Command Deck/i,
  },
  uk: {
    token: /токен/i,
    deck: /панел\S* команд/i,
    handout: /роздатков/i,
    gm: /майст/i,
    not: /\bGM\b|Command Deck|ведуч|фішк/i,
  },
  'zh-TW': {
    token: /指示物/,
    deck: /指令面板/,
    handout: /講義/,
    gm: /\bGM\b/,
    not: /標記|代幣|Command Deck/,
  },
};
const TERMS = { token: /token/i, deck: /Command Deck/, handout: /handout/i, gm: /\bGM\b/ };
// Texts that list typed words (layer names), which stay in English.
const TYPED = new Set(['errors.layerHint']);

// Every text must have the same placeholders as the English one.
const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort((a, b) => a.localeCompare(b));

const flat = Object.fromEntries(
  Object.entries(TRANSLATIONS).map(([code, sections]) => [
    code,
    Object.fromEntries(
      Object.entries(sections).flatMap(([section, texts]) =>
        Object.entries(texts).map(([key, text]) => [`${section}.${key}`, text])
      )
    ),
  ])
);

for (const [code, texts] of Object.entries(flat)) {
  test(`${code}: labels that name the same thing use the same word`, () => {
    for (const [a, b] of SAME) assert.equal(texts[a], texts[b], `${a} and ${b}`);
  });

  test(`${code}: the AC labels use the language's word for AC`, () => {
    for (const key of USES_AC) {
      assert.ok(texts[key].includes(texts['labels.ac']), `${key}: ${texts[key]}`);
    }
  });

  test(`${code}: has every English text, and nothing else`, () => {
    assert.deepEqual(Object.keys(texts).sort(), Object.keys(flat['en-US']).sort());
  });

  test(`${code}: the boss presets go by the same names everywhere`, () => {
    const name = (key) => texts[`presets.${key}`];
    for (const key of ['minion', 'boss', 'legendary']) {
      assert.ok(texts['ui.bossToolsDesc'].includes(name(key)), `ui.bossToolsDesc: ${name(key)}`);
    }
    assert.equal(texts['help.eliteMinion'], `${name('elite')} / ${name('minion')}`);
    assert.equal(texts['help.legendary'], name('legendary'));
  });

  test(`${code}: the texts keep the English placeholders`, () => {
    for (const [key, text] of Object.entries(texts)) {
      assert.deepEqual(placeholders(text), placeholders(flat['en-US'][key]), key);
    }
  });

  if (code === 'en-US') continue;

  test(`${code}: token, Command Deck, handout and GM are the shared glossary's words`, () => {
    const words = GLOSSARY[code];
    for (const [key, text] of Object.entries(texts)) {
      if (TYPED.has(key)) continue;
      // A placeholder's value (a handout's name) is not the translation's word
      const own = text.replaceAll(/\{\w+\}/g, '');
      for (const [term, english] of Object.entries(TERMS)) {
        if (english.test(flat['en-US'][key])) assert.match(own, words[term], `${key} (${term})`);
      }
      if (words.not) assert.doesNotMatch(own, words.not, key);
    }
  });

  test(`${code}: no English is left untranslated, other than words the language shares`, () => {
    for (const [key, text] of Object.entries(texts)) {
      if (text !== flat['en-US'][key]) continue;
      const words = text.replaceAll(/\{\w+\}|![\w-]+/g, '').match(/\p{Script=Latin}{3,}/gu) ?? [];
      for (const word of words) assert.ok(SHARED_WORDS.has(word), `${key}: ${text}`);
    }
  });

  if (ENGLISH_STATS.has(code)) continue;

  test(`${code}: no text is left with English stats, stray marks or hidden characters`, () => {
    for (const [key, text] of Object.entries(texts)) {
      assert.doesNotMatch(text, /\b(?:HP|AC)\b|Token Layer|Apply Scaling/, key);
      // Hebrew vowel points, which machine translation adds to words on their own
      assert.doesNotMatch(text, /[ְ-ׇ]/, key);
      assert.doesNotMatch(text, /[​﻿]/, key);
    }
  });
}
