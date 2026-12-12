// Checks translations against en-US: the same keys, the same array lengths, the
// same {placeholders} and --flags, no text left in English, and no characters
// that break Roll20 queries in prompts.*. Usage: node scripts/check-locale.mjs [code ...] (all when none).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'locales',
  'locale'
);
const load = async (code) =>
  (await import(pathToFileURL(path.join(dir, `${code}.js`)).href)).default;
const tokens = (s) =>
  [...String(s).matchAll(/\{\w+\}|--[a-z-]+|!creaturegen|CGen_\w+/g)]
    .map((m) => m[0])
    .sort((x, y) => x.localeCompare(y));

// Words every language keeps in English: names, abbreviations and commands.
const KEPT_NAMES = [
  'CreatureGen',
  'Roll20',
  'Pathfinder',
  'Archives of Nethys',
  'd20pfsrd',
  'Hero Lab',
  'Paizo',
  'pf1-roll20',
  'pf1-community',
  'Mod',
  'Aura',
  'hp',
];
const KEPT = [
  /\{\w+\}/g, // placeholders
  /--?[a-z-]+|!creaturegen|CGen_\w+/g, // commands, options and attributes
  /\b[A-Z]{2,4}\b/g, // abbreviations such as CMD and CR
  /\b[A-Z][a-z]{0,2}\b/g, // short abbreviations such as Str and Fort
];

/**
 * Takes out the words every language keeps in English.
 *
 * @param {string} text English text.
 * @returns {string} What is left to translate.
 */
function withoutKept(text) {
  let rest = text;
  for (const name of KEPT_NAMES) {
    rest = rest.replaceAll(name, ' ');
  }
  for (const pattern of KEPT) {
    rest = rest.replace(pattern, ' ');
  }
  return rest;
}

// Texts that are the same word in that language as in English, checked by
// hand (Import, Token, Menu, Initiative, Combat, Regeneration and so on).
const SAME = {
  af: ['sections.token', 'check.was', 'cards.plus'],
  ca: ['sections.general', 'check.columns.status', 'abilities.fort', 'cards.fort', 'cards.combat'],
  cs: ['titles.import', 'cards.plus', 'deck.importTitle'],
  da: [
    'titles.import',
    'menu.version',
    'sections.token',
    'choices.profile.custom',
    'buttons.menu',
    'abilities.init',
    'cards.plus',
    'cards.regeneration',
    'deck.importTitle',
  ],
  de: [
    'titles.import',
    'menu.version',
    'sections.token',
    'abilities.init',
    'cards.init',
    'cards.plus',
    'cards.regeneration',
    'deck.importTitle',
    'handout.languages.colCode',
  ],
  el: ['sections.token', 'choices.profile.custom'],
  es: ['sections.general', 'abilities.fort', 'cards.fort'],
  fi: ['cards.plus'],
  fr: [
    'titles.import',
    'menu.version',
    'buttons.menu',
    'abilities.init',
    'cards.init',
    'cards.perception',
    'cards.plus',
    'cards.concentration',
    'cards.combat',
    'handout.languages.colCode',
  ],
  it: ['buttons.menu'],
  nl: [
    'titles.import',
    'sections.token',
    'choices.cardStyle.compact',
    'choices.profile.custom',
    'buttons.menu',
    'check.was',
    'abilities.init',
    'cards.meleeTitle',
    'cards.melee',
    'cards.plus',
    'handout.languages.colCode',
    'handout.credits.title',
  ],
  pl: ['titles.import', 'choices.profile.custom', 'buttons.menu', 'deck.importTitle'],
  'pt-BR': ['sections.token', 'buttons.menu', 'abilities.fort', 'cards.fort'],
  'pt-PT': ['sections.token', 'buttons.menu', 'abilities.fort', 'cards.fort'],
  sv: [
    'titles.import',
    'menu.version',
    'sections.token',
    'choices.profile.custom',
    'abilities.init',
    'abilities.statblock',
    'cards.attack',
    'cards.plus',
    'cards.regeneration',
    'deck.importTitle',
  ],
};

// The shared glossary (mod-standardisation/shared-glossary.md) gives each
// language one word for token, Command Deck, handout and GM in every Mod.
// These are the other words a translation must not use for them.
const DECK = /Command Deck/;
const TOKEN = /token/i;
const HANDOUT = /handout/i;
const GM = /(?<!\p{L})GM(?!\p{L})/u;
const OTHER_WORDS = {
  af: [DECK, /speelstuk/i, /(?<!\p{L})SL(?!\p{L})/u],
  ca: [DECK, TOKEN, HANDOUT, GM],
  cs: [DECK, TOKEN, HANDOUT, GM],
  da: [DECK],
  de: [GM, /Spielmarke/i],
  el: [DECK, TOKEN, HANDOUT],
  es: [DECK, TOKEN, HANDOUT, GM, /follet/i],
  fi: [DECK, HANDOUT, GM, /pelimerk/i],
  fr: [DECK, TOKEN, HANDOUT, GM, /aides? de jeu/i],
  he: [DECK, TOKEN, HANDOUT, GM, /שה״ם|שה"ם/],
  // Hungarian and Polish keep jegyzet and notatki for GM notes, but not for handouts.
  hu: [DECK, HANDOUT, GM, /kézirat|(?<![\p{L}-])jegyzet(?:et|ben|be|ből|ek|ed)?(?!\p{L})/iu],
  it: [DECK, HANDOUT, /segnalin/i],
  ja: [DECK],
  ko: [DECK],
  nl: [/spelleid/i],
  pl: [DECK, TOKEN, /handou|(?<!\p{L})notat(?:ka|kę|ce)(?!\p{L})/iu, GM],
  'pt-BR': [DECK, HANDOUT, GM, /(?<!\p{L})MJ(?!\p{L})/u],
  'pt-PT': [DECK, HANDOUT, GM, /(?<!\p{L})MJ(?!\p{L})/u],
  ru: [DECK, HANDOUT, GM, /раздатк|(?<!\p{L})ГМ(?!\p{L})/iu],
  sv: [DECK, GM],
  tr: [DECK, HANDOUT],
  uk: [DECK, HANDOUT, GM, /роздатк(?!ов)|(?<!\p{L})ГМ(?!\p{L})/iu],
  'zh-TW': [DECK, HANDOUT, /標記(?!為)/],
};

/**
 * Finds a word the shared glossary replaces, outside commands and placeholders.
 *
 * @param {string} text A translation.
 * @returns {RegExp|undefined} The first other word's pattern, if any.
 */
function otherWord(text) {
  const rest = String(text).replace(/\{\w+\}|--[a-z-]+|!creaturegen|CGen_\w+/g, ' ');
  return OTHER_WORDS[code]?.find((pattern) => pattern.test(rest));
}

/**
 * Says whether a translation is still the English text, beyond kept words.
 *
 * @param {string} a The en-US text.
 * @param {string} b The translation.
 * @returns {boolean} True when it still needs translating.
 */
function stillEnglish(a, b) {
  return a === b && /\p{L}{2,}/u.test(withoutKept(a));
}

const en = await load('en-US');
const codes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs
      .readdirSync(dir)
      .map((f) => f.replace(/\.js$/, ''))
      .filter((c) => c !== 'en-US');

/**
 * Compares a translation with en-US, adding any problems to the list.
 *
 * @param {*} a The en-US value.
 * @param {*} b The translation's value.
 * @param {string} where Key path.
 * @param {string[]} problems Problems found.
 * @returns {void}
 */
function walk(a, b, where, problems) {
  if (Array.isArray(a)) {
    walkArray(a, b, where, problems);
  } else if (a && typeof a === 'object') {
    walkObject(a, b, where, problems);
  } else {
    checkText(a, b, where, problems);
  }
}

function walkArray(a, b, where, problems) {
  if (!Array.isArray(b) || b.length !== a.length) {
    problems.push(`${where}: needs an array of ${a.length}`);
    return;
  }
  a.forEach((v, i) => walk(v, b[i], `${where}[${i}]`, problems));
}

function walkObject(a, b, where, problems) {
  if (!b || typeof b !== 'object') {
    problems.push(`${where}: missing`);
    return;
  }
  const prefix = where ? where + '.' : '';
  for (const k of Object.keys(a)) {
    walk(a[k], b[k], prefix + k, problems);
  }
  for (const k of Object.keys(b)) {
    if (!(k in a)) {
      problems.push(`${prefix}${k}: not in en-US`);
    }
  }
}

let code = '';

function checkText(a, b, where, problems) {
  if (typeof b !== 'string' || b.trim() === '') {
    problems.push(`${where}: missing`);
    return;
  }
  if (tokens(a).join(' ') !== tokens(b).join(' ')) {
    problems.push(`${where}: placeholders ${tokens(a).join(' ')} became ${tokens(b).join(' ')}`);
  }
  if (stillEnglish(a, b) && !SAME[code]?.includes(where)) {
    problems.push(`${where}: still in English`);
  }
  const other = otherWord(b);
  if (other) {
    problems.push(`${where}: uses ${other.source}, which the shared glossary replaces`);
  }
  if (where.startsWith('prompts.') && /[|,{}]/.test(b)) {
    problems.push(`${where}: has | , { or } which break Roll20 queries`);
  }
}

let failed = 0;
for (code of codes) {
  const problems = [];
  let loc;
  try {
    loc = await load(code);
  } catch (err) {
    problems.push(`does not load: ${err.message}`);
  }
  if (loc) {
    walk(en, loc, '', problems);
  }
  if (problems.length) {
    failed++;
    console.log(`${code}: ${problems.length} problems`);
    problems.slice(0, 40).forEach((p) => console.log(`  ${p}`));
  } else {
    console.log(`${code}: ok`);
  }
}
process.exit(failed ? 1 : 0);
