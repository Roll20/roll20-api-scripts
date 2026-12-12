// Tests of the translations: none is left in English unless it is meant to be.
// (scripts/check-locale.mjs, tested in tools.test.mjs, checks keys and placeholders.)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_DEFINITIONS, TRANSLATIONS } from '../src/locales/index.js';

/** Texts that stay English in every language: names of the Mod, other Mods and games. */
const ALWAYS_ENGLISH = new Set([
  'titles.menu',
  'props.tokenMod',
  'props.kaboom',
  'buttons.trapMaker',
  'handout.trapMaker.heading',
  'settingValues.theme.pathfinder',
  'settingValues.theme.starfinder',
  'settingValues.theme.gammaworld7',
  'settingValues.theme.rim4',
  'settingValues.theme.burnbryte',
]);

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Version" in German), or players use the English
 * term ("Token" in Dutch). A text not here that matches English is a
 * translation still to do.
 */
const SAME_AS_ENGLISH = {
  'deck.title': 'de nl',
  'titles.trapMaker': 'af ca cs da de el es fi he hu it ja ko nl pl pt-BR pt-PT ru sv tr uk',
  'themes.defenses.KAC': 'af cs da el fi he hu ja ko nl sv tr zh-TW',
  'themes.defenses.EAC': 'af cs da el fi he hu ja ko nl sv tr zh-TW',
  'themes.defenses.AC': 'af da el fi he hu ja ko nl sv tr zh-TW',
  'themes.defenses.CMD': 'af cs da el fi he hu ko nl sv tr zh-TW',
  'handout.credits.marketplace': 'ca da de es fi fr it nl pl pt-BR pt-PT sv',
  'themes.attrs.names.cmd': 'af cs da el fi he hu ko nl sv tr',
  'values.tokens': 'af da nl pt-BR pt-PT sv',
  'layers.objects': 'af da nl pt-BR pt-PT sv',
  'themes.attrs.names.fortitude': 'af da fi nl pt-BR pt-PT sv',
  'themes.attrs.names.reflex': 'af da de fi hu nl sv',
  'buttons.menu': 'da fr it nl pl pt-BR pt-PT',
  'deck.menuTitle': 'da fr it nl pl pt-BR pt-PT',
  'themes.defenses.ACM': 'cs el he hu ko tr',
  'themes.common.touchAc': 'af da fi nl sv',
  'themes.defenses.touchAC': 'af da fi nl sv',
  'themes.attrs.names.armorClass': 'af da fi nl sv',
  'themes.attrs.names.touchAc': 'af da fi nl sv',
  'themes.attrs.names.will': 'af da fi nl sv',
  'themes.attrs.names.kineticAc': 'af da fi nl sv',
  'themes.attrs.names.energyAc': 'af da fi nl sv',
  'themes.dnd5e.attrs.ac': 'af da fi nl sv',
  'themes.common.vsDefense': 'fi ko pt-BR pt-PT tr',
  'themes.common.attackVs': 'fi ko pt-BR pt-PT tr',
  'themes.attrs.names.spot': 'af da fi sv',
  'themes.rim4.skillValue': 'ca es pt-BR pt-PT',
  'handout.versionLabel': 'da de fr sv',
  'choices.no': 'ca es it',
  'settingValues.showReadyMessage.off': 'ca es it',
  'themes.common.no': 'ca es it',
  'themes.saves.int': 'cs es it',
  'props.type': 'da fr nl',
  'themes.attrs.names.perception': 'da fr sv',
  'themes.dnd5e.attrs.perceptionModifier': 'da fr sv',
  'handout.languages.colCode': 'de fr nl',
  'themes.common.vsAc': 'fi ko tr',
  'themes.common.vsDc': 'fi ko tr',
  'props.stopAt': 'af da',
  'themes.saves.ref': 'cs es',
  'themes.rim4.vsDif': 'pt-BR pt-PT',
  'themes.saves.cha': 'cs',
  'buttons.scenerySide': 'da',
  'buttons.drop': 'da',
  'sections.trigger': 'nl',
  'buttons.help': 'nl',
  'handout.triggers.heading': 'nl',
  'handout.credits.heading': 'nl',
  'themes.dnd5e.half': 'nl',
  'sections.actions': 'fr',
  'props.message': 'fr',
  'values.rounds': 'fr',
  'props.name': 'de',
  'themes.saves.con': 'es',
  'themes.saves.fort': 'es',
  'themes.common.miss': 'sv',
  'themes.dnd5e.checks.attack': 'sv',
  'themes.dnd5e.when.miss': 'sv',
  'themes.dnd5e.stepAttack': 'sv',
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
  } else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      texts(v, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

const englishTexts = texts(TRANSLATIONS['en-US']);

for (const { code } of LOCALE_DEFINITIONS.filter((d) => d.code !== 'en-US')) {
  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(TRANSLATIONS[code]);
    const left = Object.entries(englishTexts)
      .filter(([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text))
      .map(([key]) => key)
      .filter((key) => !ALWAYS_ENGLISH.has(key))
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

test('the lists of texts kept in English name only real texts and languages', () => {
  const codes = new Set(LOCALE_DEFINITIONS.map((d) => d.code));
  for (const key of ALWAYS_ENGLISH) {
    assert.ok(key in englishTexts, key);
  }
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.has(code), `${key}: ${code}`);
      assert.equal(
        texts(TRANSLATIONS[code])[key],
        englishTexts[key],
        `${key} is translated in ${code}`
      );
    }
  }
});

// One word per language for token, Command Deck, handout and GM, the same in
// every Mod (mod-standardisation/shared-glossary.md). The Command Deck title
// is the glossary word; a sample text of each of the others uses its word,
// inflected as the language needs; and no text uses one of the other words.
// GM notes keep their own word for notes.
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
    token: /fitxa/,
    handout: /document/,
    gm: /DJ/,
    other: /testimoni|\btokens?\b|\bGM\b|\bMJ\b|Command Deck/i,
  },
  cs: {
    deck: 'Panel příkazů',
    token: /žeton/,
    handout: /podklad/,
    gm: /PJ/,
    other: /materiál|\btokeny?\b|\bGM\b|Command Deck/i,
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
    other: /Spielstein|Spielfigur|Befehlsdeck|Befehlspanel|Handzettel|Spielleit|\bGM\b/,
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
    other:
      /nappula|Komentotaulu|\bPJ\b|\bGM\b|(?<![\wäö])[Mm]erk(?:ki|in|kiä|it|kejä|kien|ille|kiin)(?![\wäö])|Command Deck/,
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
    handout: /segédanyag/,
    gm: /KM/,
    other: /\bGM\b|zseton|segédlet|kiosztó|(?<!KM-|Titkos |Csapda)[Jj]egyzet|Command Deck/,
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
    handout: /handout/,
    gm: /GM/,
    other: /Commandopaneel|\bSL\b|spelleider|\bpion/i,
  },
  pl: {
    deck: 'Panel poleceń',
    token: /żeton/,
    handout: /materiał/,
    gm: /MG/,
    other:
      /\btokeny?\b|\bGM\b|pionek|pionk|(?<!Tajne )\b[Nn]otat(?:ki|ka|ek|kach)\b(?! MG| o pułapce)|Command Deck/i,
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
    other: /фишк|жетон|\bGM\b|ГМ|раздатк|колод|(?<!раздаточн[а-я]* )материал|Command Deck/i,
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
    handout: /belge/,
    gm: /GM/,
    other: /jeton|el not|Komut Destesi|Command Deck/i,
  },
  uk: {
    deck: 'Панель команд',
    token: /токен/,
    handout: /роздатков/,
    gm: /майстр/i,
    other: /фішк|жетон|\bGM\b|роздатк(?!ов)|колод|(?<!роздатков[а-яії]* )матеріал|Command Deck/i,
  },
  'zh-TW': {
    deck: '指令面板',
    token: /指示物/,
    handout: /講義/,
    gm: /GM/,
    other: /代幣|牌組|Command Deck/,
  },
};

// Names of other Mods and of API options, which keep their English words.
const NAMES = /TokenMod|Token Collisions|Spawn Default Token|triggerToken|tokenId/g;

test('every language has a glossary entry', () => {
  const codes = LOCALE_DEFINITIONS.map((d) => d.code).filter((code) => code !== 'en-US');
  assert.deepEqual(codes.sort(), Object.keys(GLOSSARY).sort());
});

for (const [code, words] of Object.entries(GLOSSARY)) {
  test(`${code} uses the shared glossary words`, () => {
    const own = texts(TRANSLATIONS[code]);
    assert.equal(own['deck.title'], words.deck);
    assert.match(own['errors.selectToken'], words.token);
    assert.match(own['help.journal'], words.handout);
    assert.match(own['props.gmOnly'], words.gm);
    const wrong = Object.entries(own)
      .filter(([, text]) => words.other.test(text.replace(NAMES, '')))
      .map(([key, text]) => `${key}: ${text}`);
    assert.deepEqual(wrong, []);
  });
}
