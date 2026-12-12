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
  PageFX: 'af ca zh-TW cs da nl fi fr de el he hu it ja ko pl pt-PT pt-BR ru es sv tr uk',
  Status: 'af da nl de pt-BR sv',
  id: 'af cs da fi el hu pl ru sv uk',
  radius: 'af da',
  '{when}: {action}': 'af ca cs da nl fi de el he hu it ja ko pl pt-PT pt-BR ru es sv tr uk',
  Stop: 'af da',
  Water: 'af nl',
  Sandstorm: 'af da sv',
  No: 'ca it es',
  text: 'ca cs sv',
  Pause: 'da fr',
  Menu: 'da nl fr it pl pt-PT pt-BR',
  Version: 'da fr de sv',
  Start: 'da',
  'Effect: {name}': 'nl',
  Preset: 'nl it pl',
  Triggers: 'nl',
  Presets: 'nl',
  Help: 'nl',
  effect: 'nl',
  Code: 'nl fr de',
  Page: 'fr',
  action: 'fr',
  options: 'fr',
  Pack: 'fr',
  Blizzard: 'fr',
  Geyser: 'fr it',
  Area: 'it',
  'Command Deck': 'de nl',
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

test('Hebrew is written without vowel points', () => {
  for (const [path, text] of texts(TRANSLATIONS.he)) {
    assert.doesNotMatch(text, /[֑-ׇ]/, path);
  }
});

// One word per language for token, Command Deck, handout and GM, the same in
// every Mod (mod-standardisation/shared-glossary.md). The Command Deck title
// is the glossary word; a sample text of each of the others uses its word,
// inflected as the language needs; and no text uses one of the other words.
const GLOSSARY = {
  af: {
    deck: 'Opdragpaneel',
    token: /token/,
    handout: /uitdeelstuk/,
    gm: /GM/,
    other: /\b[Hh]andouts?\b|\bSL\b|[Ss]pelleier|Bevelpaneel|Command Deck/,
  },
  ca: {
    deck: 'Tauler d’ordres',
    token: /fitx/,
    handout: /document/,
    gm: /DJ/,
    other: /testimoni|\btokens?\b|\bGM\b|\bMJ\b|Command Deck/i,
  },
  cs: {
    deck: 'Panel příkazů',
    token: /žeton/,
    handout: /podklad/,
    gm: /PJ/,
    other: /materiál|\btoken(?:u|y|ů|ům|ech|em)?(?![a-zžěščřýáíéůú])|\bGM\b|Command Deck/i,
  },
  da: {
    deck: 'Kommandopanel',
    token: /token/,
    handout: /handout/,
    gm: /GM/,
    other: /[Ss]pilbrik|[Uu]ddeling|\bSL\b|Kommandodæk|Command Deck/,
  },
  de: {
    deck: 'Command Deck',
    token: /Token/,
    handout: /Handout/,
    gm: /SL/,
    other: /Spielstein|Spielfigur|Befehlsdeck|Befehlspanel|Befehlspult|Handzettel|Spielleit|\bGM\b/,
  },
  el: {
    deck: 'Πίνακας εντολών',
    token: /πιόνι/,
    handout: /φυλλαδ/,
    gm: /GM/,
    other: /\btokens?\b|Αφηγητ|Πάνελ εντολών|έγγραφ|εγγράφ|Command Deck/i,
  },
  es: {
    deck: 'Panel de comandos',
    token: /ficha/,
    handout: /documento/,
    gm: /DJ/,
    other: /\btokens?\b|\bMJ\b|\bGM\b|Panel de órdenes|folleto|ficha de personaje|Command Deck/i,
  },
  fi: {
    deck: 'Komentopaneeli',
    token: /token/,
    handout: /moniste/,
    gm: /pelinjohtaja/i,
    other: /nappul|Komentotaulu|\bPJ\b|\bGM\b|Command Deck/,
  },
  fr: {
    deck: 'Panneau de commandes',
    token: /jeton/,
    handout: /document/,
    gm: /MJ/,
    other: /Tableau de commandes|\bpions?\b|\btokens?\b|\bGM\b|Command Deck/i,
  },
  he: {
    deck: 'לוח פקודות',
    token: /אסימון/,
    handout: /דפי המידע|דף מידע/,
    gm: /מנחה/,
    other: /\bGM\b|טוקן|מנהל המשחק|חפיסת פקודות|Command Deck/,
  },
  hu: {
    deck: 'Parancspult',
    token: /token/,
    handout: /[Ss]egédanyag/,
    gm: /KM/,
    other: /\bGM\b|zseton|segédlet|kiosztó|[Hh]andout|[Jj]egyzet|Command Deck/,
  },
  it: {
    deck: 'Pannello comandi',
    token: /token/,
    handout: /dispens/,
    gm: /GM/,
    other: /pedin|Plancia comandi|\bMaster\b|\bDM\b|\bhandout|Command Deck/i,
  },
  ja: {
    deck: 'コマンドデッキ',
    token: /トークン/,
    handout: /ハンドアウト/,
    gm: /GM/,
    other: /コマンド・デッキ|コマンドパネル|駒|Command Deck/,
  },
  ko: {
    deck: '명령 덱',
    token: /토큰/,
    handout: /핸드아웃/,
    gm: /GM/,
    other: /명령 패널|유인물|Command Deck/,
  },
  nl: {
    deck: 'Command Deck',
    token: /token/,
    handout: /[Hh]andout/,
    gm: /GM/,
    other: /Commandopaneel|\bSL\b|spelleider|\bpion/i,
  },
  pl: {
    deck: 'Panel poleceń',
    token: /żeton/,
    handout: /materiał/,
    gm: /MG/,
    other: /\btokeny?\b|\bGM\b|pionek|pionk|handout|\b[Nn]otat(?:ki|ka|ek|kach)\b|Command Deck/i,
  },
  'pt-BR': {
    deck: 'Painel de comandos',
    token: /token/,
    handout: /folheto/,
    gm: /Mestre/,
    other: /\bGM\b|\bpeças?\b|apostila|Command Deck/i,
  },
  'pt-PT': {
    deck: 'Painel de comandos',
    token: /token/,
    handout: /folheto/,
    gm: /Mestre/,
    other: /\bGM\b|\bpeças?\b|apostila|Command Deck/i,
  },
  ru: {
    deck: 'Панель команд',
    token: /токен/,
    handout: /раздаточн/,
    gm: /мастер/i,
    other:
      /фишк|жетон|\bGM\b|(?<![а-яё])ГМ(?![а-яё])|раздатк|колод|Командн|(?<!раздаточн[а-я]* )материал|Command Deck/i,
  },
  sv: {
    deck: 'Kommandopanel',
    token: /token/,
    handout: /handout/,
    gm: /SL/,
    other: /\bGM\b|spelpjäs|Kommandodäck|Command Deck/i,
  },
  tr: {
    deck: 'Komut Paneli',
    token: /token/,
    handout: /[Bb]elge/,
    gm: /GM/,
    other: /jeton|el not|Komut Destesi|Command Deck/i,
  },
  uk: {
    deck: 'Панель команд',
    token: /токен/,
    handout: /роздатков/,
    gm: /майстр/i,
    other:
      /фішк|жетон|\bGM\b|роздатк(?!ов)|колод|Командн|(?<!роздатков[а-яії]* )матеріал|Command Deck/i,
  },
  'zh-TW': {
    deck: '指令面板',
    token: /指示物/,
    handout: /講義/,
    gm: /GM/,
    other: /代幣|牌組|Command Deck/,
  },
};

// Roll20's own field name and code that keep their English words.
const KEPT = /GM Notes|PageFX\.checkToken\(token\)|\{token: id\}|token=<id>|target token|\w+Token/g;

test('every language has a glossary entry', () => {
  const codes = Object.keys(TRANSLATIONS).filter((code) => code !== 'en-US');
  assert.deepEqual(codes.sort(), Object.keys(GLOSSARY).sort());
});

for (const [code, words] of Object.entries(GLOSSARY)) {
  test(`${code} uses the shared glossary words`, () => {
    const own = texts(TRANSLATIONS[code]);
    assert.equal(own.get('deck.title'), words.deck);
    assert.match(own.get('errors.selectToken'), words.token);
    assert.match(own.get('buttons.rebuild'), words.handout);
    assert.match(own.get('status.gmPreview'), words.gm);
    const wrong = [...own]
      .filter(([, text]) => words.other.test(text.replaceAll(KEPT, '')))
      .map(([path, text]) => `${path}: ${text}`);
    assert.deepEqual(wrong, []);
  });
}
