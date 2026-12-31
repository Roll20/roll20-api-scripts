// The translations (keys and placeholders are checked by scripts/check-locale.mjs, run in scripts.test.mjs): no
// English left in a language apart from the words that stay English, typed words kept, and Hebrew without vowel points.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buttonLines, CHAT_BODY_PX, VALUE_BUTTON_PX } from '../src/chat.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'locales', 'locale');
const load = async (code) => (await import(pathToFileURL(path.join(dir, `${code}.js`)).href)).default;
const codes = fs
  .readdirSync(dir)
  .map((f) => f.replace(/\.js$/, ''))
  .filter((c) => c !== 'en-US');

/** Every string of a locale by its key path. */
const leaves = function (value, where = '', out = new Map()) {
  if (typeof value === 'string') {
    out.set(where, value);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) leaves(v, where ? `${where}.${k}` : k, out);
  }
  return out;
};

// Words that stay English in every language: names, typed words and units.
const KEPT = new Set(
  `SmartAoE Roll20 Jumpgate Legacy Beacon HealthColors SelectManager AoEControlToken AoEGenerator AoESpells YES Trigger
  Target ALL GitHub Variable ft MidNiteShadow7 David djmoorehead`
    .split(/\s+/)
    .filter(Boolean),
);

// Words spelled the same in English and in a language, allowed there when a text is only those words.
const SAME_WORDS = {
  af: 'Parameter Tokens Evasion Improved', //no official rules translation: feature names stay in English (also da, nl, sv)
  cs: 'Menu',
  da: 'Menu Version Parameter Tokens Evasion Improved Cyan Orange',
  de: 'Version Parameter Name Code Cyan Orange',
  fr: 'Menu Version Description Code Cyan Orange',
  it: 'Menu',
  nl: 'Menu Help Parameter Tokens Code Credits Evasion Improved',
  pl: 'Menu',
  'pt-BR': 'Menu Tokens',
  'pt-PT': 'Menu Tokens',
  sv: 'Version Parameter Tokens Evasion Improved Cyan Orange',
};

// Keys whose English text may be kept as it is: it is a name, a typed word, a number or a book's own title.
const MAY_MATCH =
  /^(name|title|handout\.examples\.rows\.|handout\.params\.rows\..*\.(def|values)|spells\.books\.|card\.(dmg|pass|fail)|values\.|settings\.spellRules\.options\.|languages\.)/;

/** The English words of a text, without `code`, --parameters, placeholders and kept words. */
const englishWords = (text) =>
  String(text)
    .replace(/`[^`]*`|--\w+(\|\S*)?|\{\w+\}|![a-z]+|@\{[^}]*\}|\[\[[^\]]*\]\]|https?:\S+/g, ' ')
    .match(/[A-Za-z]{4,}/g)
    ?.filter((w) => !KEPT.has(w)) ?? [];

test('no English is left in a translation', async () => {
  const en = leaves(await load('en-US'));
  const left = [];
  for (const code of codes) {
    const loc = leaves(await load(code));
    for (const [key, english] of en) {
      if (MAY_MATCH.test(key) || englishWords(english).length === 0) continue;
      const same = new Set((SAME_WORDS[code] ?? '').split(' '));
      if (englishWords(english).every((w) => same.has(w))) continue;
      if (loc.get(key) === english) left.push(`${code} ${key}: ${english}`);
    }
  }
  assert.deepEqual(left, []);
});

test('typed words stay as they are in every language', async () => {
  const en = leaves(await load('en-US'));
  const problems = [];
  for (const code of codes) {
    const loc = leaves(await load(code));
    for (const [key, english] of en) {
      const typed = String(english).match(/!smartaoe[^`\n]*|--\w+/g) ?? [];
      for (const word of typed.filter((w) => w.startsWith('--'))) {
        if (!loc.get(key)?.includes(word)) problems.push(`${code} ${key}: lost ${word}`);
      }
    }
    if (!/\bYES\b/.test(loc.get('menu.clearConfirm') ?? '')) problems.push(`${code} menu.clearConfirm: lost YES`);
  }
  assert.deepEqual(problems, []);
});

test('Hebrew has no vowel points', async () => {
  const he = leaves(await load('he'));
  const pointed = [...he].filter(([, text]) => /[\u0591-\u05C7]/.test(text)).map(([key]) => key);
  assert.deepEqual(pointed, []);
});

// One word per language for token, handout and GM, the same in every Mod (mod-standardisation/shared-glossary.md;
// SmartAoE has no Command Deck). Each word is checked in a text that names it, and no text may use one of the other
// words. Typed words (`code`, --parameters and the --aoeLayer values) stay English and are left out of the check.
const GLOSSARY = {
  af: { token: /token/, handout: /uitdeelstuk/, gm: /\bGM\b/, other: /handout|hulpdokument|\bdokument\b|\bSL\b/i },
  ca: {
    token: /fitxa/,
    handout: /document\b/,
    gm: /\bDJ\b/,
    other: /\btoken|handout|màster|\bMJ\b|\bGM\b|fitx\w* 2024/i,
  },
  cs: { token: /žeton/, handout: /podklad/i, gm: /\bPJ\b/, other: /\btoken|handout|materiál|\bGM\b/i },
  da: {
    token: /token/,
    handout: /handout/,
    gm: /\bGM\b/,
    other: /dokument(?!ation)|[Ss]pilleder|[Ss]pilbrik|[Uu]ddelingsark|\bSL\b/,
  },
  de: {
    token: /Token/,
    handout: /Handout/,
    gm: /\bSL\b/,
    other: /Spielstein|Spielfigur|Handzettel|Spielleit(?!erhandbuch)|\bGM\b/,
  },
  el: { token: /πιόνι/, handout: /φυλλάδι|φυλλαδί/, gm: /\bGM\b/, other: /\btoken|handout|Αφηγητ/i },
  es: { token: /ficha/, handout: /documento/, gm: /\bDJ\b/, other: /\btoken|handout|folleto|\bDM\b|\bMJ\b|\bGM\b/i },
  fi: { token: /token/, handout: /moniste/, gm: /pelinjohtaj/i, other: /nappula|handout|\bPJ\b|\bGM\b/i },
  fr: { token: /jeton/, handout: /document/, gm: /\bMJ\b/, other: /\btokens?\b|\bpions?\b|handout|\bGM\b/i },
  he: { token: /אסימון/, handout: /דף (ה)?מידע/, gm: /מנחה/, other: /טוקן|דף העזרה|מנהל המשחק|handout|\bGM\b/ },
  hu: { token: /token/, handout: /segédanyag/, gm: /\bKM\b/, other: /zseton|handout|segédlet|jegyzet|\bGM\b/i },
  it: { token: /token/, handout: /dispensa/, gm: /\bGM\b/, other: /pedin|handout|(?<!Dungeon )\bMaster\b|\bDM\b/i },
  ja: { token: /トークン/, handout: /ハンドアウト/, gm: /\bGM\b/, other: /駒/ },
  ko: { token: /토큰/, handout: /핸드아웃/, gm: /\bGM\b/, other: /유인물/ },
  nl: { token: /token/, handout: /handout/, gm: /\bGM\b/, other: /\bpion|spelleider|\bSL\b/i },
  pl: { token: /żeton/, handout: /materiał/, gm: /\bMG\b/, other: /\btoken|handout|pionek|pionk|notat|\bGM\b/i },
  'pt-BR': { token: /token/, handout: /folheto/, gm: /Mestre/, other: /handout|apostila|\bpeças?\b|\bGM\b/i },
  'pt-PT': { token: /token/, handout: /folheto/, gm: /Mestre/, other: /handout|apostila|\bpeças?\b|\bGM\b/i },
  ru: { token: /токен/, handout: /раздаточн\S* материал/, gm: /мастер/i, other: /фишк|раздатк|handout|\bGM\b|ГМ/i },
  sv: { token: /token/, handout: /handout/, gm: /\bSL\b/, other: /dokument(?!ation)|spelledar|spelpjäs|\bGM\b/i },
  tr: { token: /token/, handout: /belge/, gm: /\bGM\b/, other: /jeton|handout/i },
  uk: { token: /токен/, handout: /роздатков\S* матеріал/, gm: /майст/i, other: /фішк|роздатк(?!ов)|handout|\bGM\b/i },
  'zh-TW': { token: /指示物/, handout: /講義/, gm: /\bGM\b/, other: /棋子|代幣/ },
};

// A text in every language that names each word.
const NAMES = { token: 'errors.selectTokenToRotate', handout: 'messages.helpMissing', gm: 'errors.gmOnly' };

/** A text without its typed words, or the name of the Mod TokenMod. */
const untyped = (text) =>
  text.replaceAll(/`[^`]*`|TokenMod|!token-mod|--\w+(\|\S*)?|objects\/?,? ?token, gm|\bgm(?=, caster| ?[(（])/g, ' ');

test('every language has a glossary entry', () => {
  assert.deepEqual(Object.keys(GLOSSARY).sort(), [...codes].sort());
});

test('every language uses the shared glossary words', async () => {
  const problems = [];
  for (const code of codes) {
    const words = GLOSSARY[code];
    const loc = leaves(await load(code));
    for (const [term, key] of Object.entries(NAMES)) {
      if (!words[term].test(loc.get(key))) problems.push(`${code} ${key}: no ${term} word`);
    }
    for (const [key, text] of loc) {
      const other = untyped(text).match(words.other);
      if (other) problems.push(`${code} ${key}: ${other[0]}`);
    }
  }
  assert.deepEqual(problems, []);
});

// A word longer than its button breaks in the middle (German compounds did in another Mod). The guess of a word's
// width runs a little wide: "Tasha's" fits a four-column button in Roll20, so those are checked at 66 px, not 62.5.
const NARROW = [
  { width: CHAT_BODY_PX / 2, keys: (loc) => Object.keys(loc.buttons).map((k) => `buttons.${k}`) },
  {
    width: 66,
    keys: () => ['buttons.allBooks', 'buttons.rules2014', 'buttons.rules2024', 'spells.books.tce'],
  },
  { width: 66, keys: () => ['shapesMenu.variable', 'shapesMenu.size'] },
  { width: VALUE_BUTTON_PX, keys: () => ['values.on', 'values.off'] },
  // The results card's bold column headings (42 and 58 px wide), checked live: Russian "Брос." fits, Hungarian
  // "Dobás" did not.
  { width: 46, keys: () => ['card.roll', 'card.passFail'] },
  { width: 62, keys: () => ['card.damage'] },
];

test('no word is wider than its button or column', async () => {
  const wide = [];
  for (const code of ['en-US', ...codes]) {
    const loc = await load(code);
    const all = leaves(loc);
    for (const { width, keys } of NARROW) {
      for (const key of keys(loc)) {
        const words = String(all.get(key)).replace('{size}', '40').split(/\s+/);
        const broken = words.filter((word) => buttonLines([{ label: word }], width) > 1);
        if (broken.length) wide.push(`${code} ${key}: ${broken.join(' ')}`);
      }
    }
  }
  assert.deepEqual(wide, []);
});
