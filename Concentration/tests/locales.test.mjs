// Every translation has every text of the English one, with the same
// placeholders, and nothing left in English by mistake.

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
  DC: 'af zh-TW da nl fi el he ko sv tr',
  'DC {dc}': 'af zh-TW da nl fi el he ko sv tr',
  GM: 'af zh-TW da nl el it ja ko tr',
  'Command Deck': 'nl de',
  Status: 'af da nl de pt-BR sv',
  Menu: 'da nl fr it pl pt-PT pt-BR',
  Version: 'da fr de sv',
  Code: 'nl fr de',
  Modifier: 'nl',
  Help: 'nl',
  Name: 'de',
  Concentration: 'fr',
};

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
        assert.ok(allowed.includes(code), `${code}: ${path} is still "${text}"`);
      }
    }
  });
}

// One word per language for token, Command Deck, handout and GM, the same in
// every Mod (mod-standardisation/shared-glossary.md). The Command Deck and GM
// labels must be the glossary words, and no text may use one of the other words.
const GLOSSARY = {
  af: { deck: 'Opdragpaneel', gm: 'GM', other: /\b[Hh]andouts?\b|\bSL\b|[Ss]pelleier|Bevelpaneel/ },
  ca: { deck: 'Tauler d’ordres', gm: 'DJ', other: /testimoni|\bGM\b|\bMJ\b/ },
  cs: { deck: 'Panel příkazů', gm: 'PJ', other: /materiál|\btoken|\bGM\b/i },
  da: { deck: 'Kommandopanel', gm: 'GM', other: /[Ss]pilbrik|[Uu]ddelingsark|\bSL\b|Kommandodæk/ },
  de: {
    deck: 'Command Deck',
    gm: 'SL',
    other: /Spielstein|Spielfigur|Befehlsdeck|Befehlspanel|Handzettel|\bGM\b/,
  },
  el: { deck: 'Πίνακας εντολών', gm: 'GM', other: /\btoken|Αφηγητ|Πάνελ εντολών/i },
  es: {
    deck: 'Panel de comandos',
    gm: 'DJ',
    other: /\btoken|\bMJ\b|\bGM\b|Panel de órdenes|folleto/i,
  },
  fi: { deck: 'Komentopaneeli', gm: 'Pelinjohtaja', other: /nappula|Komentotaulu|\bPJ\b|\bGM\b/ },
  fr: {
    deck: 'Panneau de commandes',
    gm: 'MJ',
    other: /Tableau de commandes|\bpions?\b|\btokens?\b|\bGM\b/i,
  },
  he: { deck: 'לוח פקודות', gm: 'מנחה', other: /\bGM\b|טוקן|מנהל המשחק|חפיסת פקודות/ },
  hu: {
    deck: 'Parancspult',
    gm: 'KM',
    other: /\bGM\b|zseton|segédlet|kiosztó|jegyzet(?!eket ír)/i,
  },
  it: { deck: 'Pannello comandi', gm: 'GM', other: /pedin|Plancia comandi|\bMaster\b|\bDM\b/i },
  ja: { deck: 'コマンドデッキ', gm: 'GM', other: /コマンド・デッキ|コマンドパネル|駒/ },
  ko: { deck: '명령 덱', gm: 'GM', other: /명령 패널|유인물/ },
  nl: { deck: 'Command Deck', gm: 'GM', other: /Commandopaneel|\bSL\b|spelleider|\bpion/i },
  pl: { deck: 'Panel poleceń', gm: 'MG', other: /\btoken|\bGM\b|pionek|pionk|notat/i },
  'pt-BR': { deck: 'Painel de comandos', gm: 'Mestre', other: /\bGM\b|\bpeças?\b|apostila/i },
  'pt-PT': { deck: 'Painel de comandos', gm: 'Mestre', other: /\bGM\b|\bpeças?\b|apostila/i },
  ru: {
    deck: 'Панель команд',
    gm: 'Мастер',
    other: /фишк|\bGM\b|ГМ|(?<!раздаточн[а-я]* )материал/i,
  },
  sv: { deck: 'Kommandopanel', gm: 'SL', other: /\bGM\b|spelpjäs|Kommandodäck/i },
  tr: { deck: 'Komut Paneli', gm: 'GM', other: /jeton|notunda|Komut Destesi/i },
  uk: {
    deck: 'Панель команд',
    gm: 'Майстер',
    other: /фішк|\bGM\b|(?<!роздатков[а-яії]* )матеріал/i,
  },
  'zh-TW': { deck: '指令面板', gm: 'GM', other: /標記|代幣|牌組/ },
};

test('every language has a glossary entry', () => {
  const codes = Object.keys(TRANSLATIONS).filter((code) => code !== 'en-US');
  assert.deepEqual(codes.sort(), Object.keys(GLOSSARY).sort());
});

for (const [code, words] of Object.entries(GLOSSARY)) {
  test(`${code} uses the shared glossary words`, () => {
    const own = texts(TRANSLATIONS[code]);
    assert.equal(own.get('buttons.deck'), words.deck);
    assert.equal(own.get('deck.subtitle'), words.deck);
    assert.equal(own.get('values.sendTo.gm'), words.gm);
    for (const [path, text] of own) {
      assert.doesNotMatch(text, words.other, `${code}: ${path}`);
    }
  });
}

test('Hebrew is written without vowel points', () => {
  for (const [path, text] of texts(TRANSLATIONS.he)) {
    assert.doesNotMatch(text, /[\u0591-\u05C7]/, path);
  }
});
