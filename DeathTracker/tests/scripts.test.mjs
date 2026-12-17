// Tests of the developer scripts: the locale checker and the coverage report.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { localeProblems } from '../scripts/check-locale.mjs';
import {
  charCounts,
  codeLines,
  createCollector,
  statementLines,
} from '../scripts/coverage-lib.mjs';

const CHECK_LOCALE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'scripts',
  'check-locale.mjs'
);

test('every locale is complete', () => {
  const run = spawnSync(process.execPath, [CHECK_LOCALE], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout);
  assert.equal((run.stdout.match(/: ok$/gm) || []).length, 23);
});

// Words that may stay as they are in English: names, and words many
// languages share with English.
const KEPT = new Set(
  [
    'DeathTracker',
    'HealthColors',
    'Roll20',
    'NPC',
    'PC',
    'GM',
    'HP',
    'Mod',
    'Menu',
    'Status',
    'Version',
    'Code',
    'General',
    'Marker',
    'Stable',
    'Help',
    'token',
    'handout',
    'Command',
    'Deck',
  ].map((w) => w.toLowerCase())
);

/**
 * Lists the texts of a locale left the same as English, other than kept words,
 * placeholders and commands.
 *
 * @param {object} english English texts.
 * @param {object} translated Translated texts.
 * @param {string} [where] Key path.
 * @returns {string[]} Key paths.
 */
function untranslated(english, translated, where = '') {
  return Object.entries(english).flatMap(([k, a]) => {
    const path = where ? `${where}.${k}` : k;
    const b = translated?.[k];
    if (a && typeof a === 'object') return untranslated(a, b, path);
    if (typeof a !== 'string' || a !== b) return [];
    const words = a
      .replace(/<[^>]*>|`[^`]*`|\{\w+\}|![\w-]+|--[\w-]+|\S+_\S+/g, ' ')
      .match(/\p{L}+/gu);
    return (words || []).every((w) => KEPT.has(w.toLowerCase())) ? [] : [path];
  });
}

test('no locale keeps English text, other than names and shared words', async () => {
  const dir = path.join(path.dirname(CHECK_LOCALE), '..', 'src', 'locales', 'locale');
  const load = async (code) =>
    (await import(pathToFileURL(path.join(dir, `${code}.js`)).href)).default;
  const english = await load('en-US');
  const found = {};
  for (const file of fs.readdirSync(dir).filter((f) => f !== 'en-US.js')) {
    const keys = untranslated(english, await load(file.replace(/\.js$/, '')));
    if (keys.length) found[file] = keys;
  }
  assert.deepEqual(found, {});
  assert.deepEqual(
    untranslated(
      { a: 'Rebuild handouts', b: 'NPC', c: '{name}: `--ids`', d: 'Command Deck' },
      { a: 'Rebuild handouts', b: 'NPC', c: '{name}: `--ids`', d: 'Command Deck' }
    ),
    ['a']
  );
});

// One word per language for token, Command Deck, handout and GM, the same in
// every Mod (mod-standardisation/shared-glossary.md). The deck title and the GM
// choice must use the glossary words, and no text may use one of the other words.
const GLOSSARY = {
  af: {
    deck: 'Opdragpaneel',
    gm: /^GM$/,
    other: /\b[Hh]andouts?\b|\bSL\b|[Ss]pelleier|Bevelpaneel|[Ss]peelstuk/,
  },
  ca: {
    deck: 'Tauler d’ordres',
    gm: /^DJ$/,
    other: /testimoni|\bGM\b|\bMJ\b|\btoken|full informatiu/i,
  },
  cs: { deck: 'Panel příkazů', gm: /^PJ$/, other: /materiál|\btoken|\bGM\b|figurk/i },
  da: {
    deck: 'Kommandopanel',
    gm: /^GM$/,
    other: /[Ss]pilbrik|[Uu]ddelingsark|\bSL\b|Kommandodæk/,
  },
  de: {
    deck: 'Command Deck',
    gm: /^SL$/,
    other: /Spielstein|Spielfigur|Befehls|Handzettel|\bGM\b/,
  },
  el: { deck: 'Πίνακας εντολών', gm: /^GM$/, other: /\btoken|Αφηγητ|Πάνελ εντολών|έντυπ|εντύπ/i },
  es: {
    deck: 'Panel de comandos',
    gm: /^DJ$/,
    other: /\btoken|\bMJ\b|\bGM\b|Panel de órdenes|folleto|ficha de personaje/i,
  },
  fi: { deck: 'Komentopaneeli', gm: /^Pelinjohtaja$/, other: /nappul|Komentotaulu|\bPJ\b|\bGM\b/ },
  fr: {
    deck: 'Panneau de commandes',
    gm: /^MJ$/,
    other: /Tableau de commandes|\bpions?\b|\btokens?\b|\bGM\b/i,
  },
  he: { deck: 'לוח פקודות', gm: /^מנחה$/, other: /\bGM\b|טוקן|מנהל המשחק|חפיסת פקודות/ },
  hu: { deck: 'Parancspult', gm: /^KM$/, other: /\bGM\b|zseton|segédlet|kiosztó|jegyzet/i },
  it: { deck: 'Pannello comandi', gm: /^GM$/, other: /pedin|Plancia comandi|\bMaster\b|\bDM\b/i },
  ja: { deck: 'コマンドデッキ', gm: /^GM$/, other: /コマンド・デッキ|コマンドパネル|駒/ },
  ko: { deck: '명령 덱', gm: /^GM$/, other: /명령 패널|커맨드 덱|유인물/ },
  nl: { deck: 'Command Deck', gm: /^GM$/, other: /Commandopaneel|\bSL\b|spelleider|\bpion/i },
  pl: { deck: 'Panel poleceń', gm: /^MG$/, other: /\btoken|\bGM\b|pionek|pionk|notat/i },
  'pt-BR': {
    deck: 'Painel de comandos',
    gm: /^Mestre$/,
    other: /\bGM\b|\bMJ\b|\bpeças?\b|apostila/i,
  },
  'pt-PT': {
    deck: 'Painel de comandos',
    gm: /^Mestre$/,
    other: /\bGM\b|\bMJ\b|\bpeças?\b|apostila/i,
  },
  ru: {
    deck: 'Панель команд',
    gm: /^Мастер/,
    other: /жетон|фишк|\bGM\b|ГМ|(?<!раздаточн[а-я]* )материал/i,
  },
  sv: { deck: 'Kommandopanel', gm: /^SL$/, other: /\bGM\b|spelpjäs|Kommandodäck/i },
  tr: { deck: 'Komut Paneli', gm: /^GM$/, other: /jeton|notunda|Komut Destesi/i },
  uk: {
    deck: 'Панель команд',
    gm: /^Майстр/,
    other: /жетон|фішк|\bGM\b|(?<!роздатков[а-яії]* )матеріал/i,
  },
  'zh-TW': { deck: '指令面板', gm: /^GM$/, other: /代幣|牌組|指令卡/ },
};

/**
 * Lists every text of a locale with its key path, without the code, command
 * words and typed setting values that stay in English.
 *
 * @param {object} texts Locale texts.
 * @param {string} [where] Key path.
 * @returns {Array<[string, string]>} Key paths and texts.
 */
function prose(texts, where = '') {
  return Object.entries(texts).flatMap(([k, v]) => {
    const at = where ? `${where}.${k}` : k;
    if (v && typeof v === 'object') return prose(v, at);
    if (typeof v !== 'string') return [];
    const text = v
      .replace(
        /<[^>]*>|`[^`]*`|\{[^}]*\}|DeathTracker\.\w+\([^)]*\)|\(token, prev\)|TokenMod/g,
        ' '
      )
      .replace(/![\w-]+|--[\w-]+|\b(?:off|gm|controllers)\b/g, ' ');
    return [[at, text]];
  });
}

test('every language uses the shared glossary words', async () => {
  const dir = path.join(path.dirname(CHECK_LOCALE), '..', 'src', 'locales', 'locale');
  const codes = fs
    .readdirSync(dir)
    .map((f) => f.replace(/\.js$/, ''))
    .filter((c) => c !== 'en-US');
  assert.deepEqual(codes.sort(), Object.keys(GLOSSARY).sort());
  for (const [code, words] of Object.entries(GLOSSARY)) {
    const texts = (await import(pathToFileURL(path.join(dir, `${code}.js`)).href)).default;
    assert.equal(texts.deck.title, words.deck, `${code}: deck.title`);
    assert.match(texts.choices.announce.gm, words.gm, `${code}: choices.announce.gm`);
    for (const [at, text] of prose(texts)) {
      assert.doesNotMatch(text, words.other, `${code}: ${at}`);
    }
  }
  assert.deepEqual(prose({ a: { b: 'Call DeathTracker.check(token): off, gm' } }), [
    ['a.b', 'Call  :  ,  '],
  ]);
});

test('check-locale fails for a locale that does not load', () => {
  const run = spawnSync(process.execPath, [CHECK_LOCALE, 'fr', 'xx'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stdout, /^fr: ok$/m);
  assert.match(run.stdout, /^xx: 1 problems\n {2}does not load: /m);
});

test('check-locale finds missing, extra and damaged texts', () => {
  const english = {
    menu: { title: 'Menu', who: 'For {name}' },
    tips: ['One', 'Two'],
    prompts: { dc: 'DC' },
  };
  assert.deepEqual(localeProblems(english, structuredClone(english)), []);
  assert.deepEqual(
    localeProblems(english, {
      menu: { title: ' ', who: 'Pour {nom}', extra: 'x' },
      tips: ['Un'],
      prompts: { dc: 'DD|DC' },
    }),
    [
      'menu.title: missing',
      'menu.who: placeholders {name} became {nom}',
      'menu.extra: not in en-US',
      'tips: needs an array of 2',
      'prompts.dc: has | , { or } which break Roll20 queries',
    ]
  );
  assert.deepEqual(
    localeProblems(english, { menu: 'x', tips: ['Un', ''], prompts: { dc: 'DD' } }),
    ['menu: missing', 'tips[1]: missing']
  );
});

test('coverage measures the lines that start a statement, not comments or text', () => {
  const code = [
    '// A comment',
    'import fs from "node:fs";',
    'export const text = {',
    '  a: "one",',
    '};',
    'export function f(x) {',
    '  // why',
    '  if (x) {',
    '    return [1].map((n) =>',
    '      n + 1',
    '    );',
    '  }',
    '  return null;',
    '}',
  ].join('\n');
  assert.deepEqual(statementLines(code), [3, 8, 9, 10, 13]);
});

test('coverage counts come from the innermost V8 range', () => {
  const code = 'ab\n\n  cd';
  assert.deepEqual(codeLines(code), [
    { line: 0, offset: 0, column: 0 },
    { line: 2, offset: 6, column: 2 },
  ]);
  const ranges = [
    { startOffset: 6, endOffset: 99, count: 0 },
    { startOffset: 0, endOffset: 8, count: 3 },
  ];
  assert.deepEqual([...charCounts(code, [{ ranges }])], [3, 3, 3, 3, 3, 3, 0, 0]);
});

test('the coverage report is lcov, with a line never run counted against it', () => {
  const c = createCollector();
  c.addFile(String.raw`src\b.js`, 'one();\ntwo();\n');
  c.addFile('src/a.js', '// nothing to run\n');
  assert.equal(c.has(String.raw`src\b.js`), true);
  assert.equal(c.has('src/a.js'), false, 'a file with no statements is left out');
  c.addHit(String.raw`src\b.js`, 1, 2);
  c.addHit(String.raw`src\b.js`, 1, 1);
  c.addHit(String.raw`src\b.js`, 9, 1);
  c.addHit('src/other.js', 1, 1);
  const { lcov, files, percent } = c.report();
  assert.equal(lcov, 'SF:src/b.js\nDA:1,3\nDA:2,0\nLF:2\nLH:1\nend_of_record\n');
  assert.deepEqual(files, [{ file: String.raw`src\b.js`, percent: 50 }]);
  assert.equal(percent, 50);
  assert.equal(createCollector().report().percent, 0);
});
