import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SUPPORTED_LOCALES, TRANSLATIONS } from '../src/locales/index.js';
import { createSandbox, furnish } from './roll20-stub.mjs';

test('every language fills in both handouts and the menu', () => {
  assert.equal(SUPPORTED_LOCALES.length, 24);
  for (const code of SUPPORTED_LOCALES) {
    const game = createSandbox({
      state: { RESIZER: { schemaVersion: 2, settings: { language: code } } },
    });
    game.ready();
    game.command('!resizer');
    game.command('!resizer settings');
    game.command('!resizer history');
    const texts = [...game.ofType('handout').map((h) => h.get('notes')), game.allChat()];
    for (const text of texts) {
      assert.doesNotMatch(
        text,
        /[>"]\s*(handout|help|deck|buttons|queries|sizes|settings|menu|messages|errors|titles|history)\.[a-zA-Z]/,
        code
      );
    }
  }
});

test("the Centre button's choices are its own, not Calibrate's question", () => {
  for (const code of SUPPORTED_LOCALES) {
    const game = createSandbox({
      state: { RESIZER: { schemaVersion: 2, settings: { language: code } } },
    });
    const o = furnish(game, 'page1');
    game.ready();
    game.command('!resizer', [o.map]);
    const card = game.lastChat();
    const choices = /!resizer center \?\{[^|}]*\|([^,]*),both\|([^,]*),h\|([^,]*),v\}/.exec(card);
    assert.ok(choices, code);
    const [, both, across, down] = choices;
    assert.equal(new Set([both, across, down]).size, 3, code);
    const [, question] = /!resizer calibrate \?\{([^|}]*)\|/.exec(card);
    assert.notEqual(across, question, code);
    assert.equal(across === 'Across only', code === 'en-US', `${code}: ${across}`);
  }
});

// One word per language for token, Command Deck, handout and GM, the same in
// every Mod (mod-standardisation/shared-glossary.md). Each language must use its
// glossary words and none of the other words used for them before.
const GLOSSARY = {
  af: {
    deck: 'Opdragpaneel',
    words: /token.*uitdeelstuk.*\bGM\b/s,
    other: /\b[Hh]andouts?\b|\bSL\b|[Ss]pelleier|Opdragdek/,
  },
  ca: {
    deck: 'Tauler d’ordres',
    words: /fitx.*document.*\bDJ\b/s,
    other: /testimoni|\bGM\b|\bMJ\b|Command Deck/,
  },
  cs: {
    deck: 'Panel příkazů',
    words: /žeton.*podklad.*\bPJ\b/s,
    other: /materiál|\btoken|\bGM\b/i,
  },
  da: {
    deck: 'Kommandopanel',
    words: /token.*handout.*\bGM\b/s,
    other: /[Ss]pilbrik|[Uu]ddelingsark|\bSL\b|Kommandodæk/,
  },
  de: {
    deck: 'Command Deck',
    words: /Token.*Handout.*\bSL\b/s,
    other: /Spielstein|Spielfigur|Befehlsdeck|Befehlspanel|Handzettel|\bGM\b/,
  },
  el: {
    deck: 'Πίνακας εντολών',
    words: /πι[όο]ν.*φυλλάδι.*\bGM\b/s,
    other: /\btoken|Αφηγητ|Πάνελ εντολών/i,
  },
  es: {
    deck: 'Panel de comandos',
    words: /fich.*documento.*\bDJ\b/s,
    other: /\btokens?\b|\bMJ\b|\bGM\b|Panel de órdenes|folleto|Command Deck/i,
  },
  fi: {
    deck: 'Komentopaneeli',
    words: /token.*moniste.*pelinjohtaja/s,
    other: /nappula|Komentotaulu|\bPJ\b|\bGM\b/,
  },
  fr: {
    deck: 'Panneau de commandes',
    words: /jeton.*document.*\bMJ\b/s,
    other: /Tableau de commandes|\bpions?\b|\btokens?\b|\bGM\b|Command Deck/i,
  },
  he: {
    deck: 'לוח פקודות',
    words: /אסימונ.*ד(ף|פי) ה?מידע.*מנחה/s,
    other: /\bGM\b|טוקן|מנהל המשחק|חפיסת פקודות/,
  },
  hu: {
    deck: 'Parancspult',
    words: /token.*segédanyag.*\bKM\b/is,
    other: /\bGM\b|zseton|segédlet|kiosztó|jegyzet/i,
  },
  it: {
    deck: 'Pannello comandi',
    words: /token.*dispens.*\bGM\b/s,
    other: /pedin|Plancia comandi|\bMaster\b|\bDM\b|document|Command Deck/i,
  },
  ja: {
    deck: 'コマンドデッキ',
    words: /トークン.*ハンドアウト.*GM/s,
    other: /コマンド・デッキ|コマンドパネル|駒/,
  },
  ko: { deck: '명령 덱', words: /토큰.*핸드아웃.*GM/s, other: /명령 패널|유인물/ },
  nl: {
    deck: 'Command Deck',
    words: /token.*handout.*\bGM\b/is,
    other: /Commandopaneel|\bSL\b|spelleider|\bpion/i,
  },
  pl: {
    deck: 'Panel poleceń',
    words: /żeton.*materia.*\bMG\b/s,
    other: /\btoken|\bGM\b|pionek|pionk|notat/i,
  },
  'pt-BR': {
    deck: 'Painel de comandos',
    words: /token.*folheto.*Mestre/s,
    other: /\bGM\b|\bpeças?\b|apostila|\bmestre\b|Command Deck/,
  },
  'pt-PT': {
    deck: 'Painel de comandos',
    words: /token.*folheto.*Mestre/s,
    other: /\bGM\b|\bpeças?\b|apostila|\bmestre\b|Command Deck/,
  },
  ru: {
    deck: 'Панель команд',
    words: /токен.*раздаточн.*мастер/s,
    other: /жетон|фишк|\bGM\b|ГМ|ведущ|раздатк/i,
  },
  sv: {
    deck: 'Kommandopanel',
    words: /token.*handout.*\bSL\b/s,
    other: /\bGM\b|spelpjäs|Kommandodäck|informationsblad/i,
  },
  tr: {
    deck: 'Komut Paneli',
    words: /token.*belge.*\bGM\b/s,
    other: /jeton|el not|Komut Destesi/i,
  },
  uk: {
    deck: 'Панель команд',
    words: /токен.*роздатков.*майстр/s,
    other: /жетон|ведуч|роздатк(?!ов)|роздаток|роздатці/i,
  },
  'zh-TW': { deck: '指令面板', words: /指示物.*講義.*GM/s, other: /標記|棋子/ },
};

const strings = (node) =>
  typeof node === 'string' ? [node] : Object.values(node).flatMap((value) => strings(value));

// Command options and API names (--keep-tokens, options.keepTokens) stay in English.
const prose = (text) => text.replaceAll(/--[\w-]+|\w+(\.\w+)+/g, '');

test('every language has a shared glossary entry', () => {
  assert.deepEqual(
    Object.keys(GLOSSARY).sort(),
    SUPPORTED_LOCALES.filter((code) => code !== 'en-US').sort()
  );
});

for (const [code, glossary] of Object.entries(GLOSSARY)) {
  test(`${code} uses the shared glossary words for token, Command Deck, handout and GM`, () => {
    const own = TRANSLATIONS[code];
    assert.equal(own.names.deck, glossary.deck);
    const texts = strings(own).map(prose);
    const words = [
      own.settings.keepTokenSize,
      own.menu.handouts,
      own.handout.settings.rows.showReadyMessage,
    ].join('\n');
    assert.match(words, glossary.words);
    for (const text of texts) assert.doesNotMatch(text, glossary.other, `${code}: ${text}`);
  });
}
