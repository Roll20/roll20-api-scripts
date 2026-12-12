// The built-in trap themes in another language: every text they show comes
// from the locales, read when it is shown, while the values they save and
// compare stay in English. The German texts are marked ⟦…⟧ in a copy of the
// bundle, so any English left in the code shows up unmarked.

import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { addCreature, addTrap } from './helpers.mjs';
import { BUNDLE, createSandbox } from './roll20-stub.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const en = (
  await import(pathToFileURL(path.join(here, '..', 'src', 'locales', 'locale', 'en-US.js')).href)
).default;

const OPEN = '⟦';
const CLOSE = '⟧';
const STRING = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g;

/**
 * Returns the bundle with every string in the German locale's themes block
 * marked, so texts read from it can be told from English left in the code.
 *
 * @returns {string} Bundle.
 */
function markedBundle() {
  // The built bundle is indented inside its wrapper; the coverage bundle is not.
  const start = BUNDLE.indexOf('var localeDe = {');
  const indent = /\n( *)var localeDe = \{/.exec(BUNDLE)[1];
  const themes = BUNDLE.indexOf(`\n${indent}  themes: {`, start);
  const end = BUNDLE.indexOf(`\n${indent}  },\n${indent}};`, themes);
  assert.ok(start > 0 && themes > start && end > themes, 'the German themes block is found');
  const block = BUNDLE.slice(themes, end).replaceAll(
    STRING,
    (s) => `${s[0]}${OPEN}${s.slice(1, -1)}${CLOSE}${s[0]}`
  );
  return BUNDLE.slice(0, themes) + block + BUNDLE.slice(end);
}

const MARKED = markedBundle();

/**
 * Lists the English theme texts long enough to find in chat: the parts
 * between placeholders with a space or punctuation in them.
 *
 * @param {*} value Locale value.
 * @returns {string[]} Fragments.
 */
function fragments(value) {
  if (typeof value === 'string') {
    return value
      .split(/\{\w+\}/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4 && /[\s:!?.]/.test(s));
  }
  return Object.values(value).flatMap(fragments);
}

const ENGLISH = [...new Set(fragments(en.themes))];

/**
 * Removes what came from the German locale: marked texts, and the English
 * value sent after a marked query label.
 *
 * @param {string} text Chat.
 * @returns {string} What is left.
 */
function unmarked(text) {
  let s = text
    .replaceAll('&#039;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replaceAll(new RegExp(`${CLOSE},[^|}]*`, 'g'), CLOSE);
  const inner = new RegExp(`${OPEN}[^${OPEN}${CLOSE}]*${CLOSE}`, 'g');
  while (inner.test(s)) {
    s = s.replaceAll(inner, '');
  }
  return s;
}

/**
 * Says which English theme texts are left in some chat.
 *
 * @param {string} text Chat.
 * @returns {string[]} English found.
 */
function englishIn(text) {
  const rest = unmarked(text);
  return ENGLISH.filter((s) => rest.includes(s));
}

const RIM4_DICE = {
  getSkill: () => ({ trained: true, misc: 1 }),
  rollSkillCheck: (_character, _skill, callback) => callback(undefined),
};

// Each theme with its sheet set to custom (or the theme's own sheet), and
// traps that show every row of its chat card.
const THEMES = {
  dnd5e: {
    state: { TrapTheme5EGeneric: { sheet: 'custom', customAttrs: {} } },
    traps: [
      { attack: 5, damage: '2d6 acid', missHalf: true },
      { save: 'dex', saveDC: 14, damage: '2d6 fire', missHalf: true, hideSave: true },
      {
        steps: [
          { check: 'attack', bonus: 6, damage: '1d10 piercing', otherwise: 'half', when: 'always' },
          { check: 'save', ability: 'con', dc: 13, damage: '2d6', otherwise: 'half', when: 'hit' },
          { check: 'damage', damage: '1d4 fire', when: 'saveFailed', hide: true },
        ],
      },
      { attack: 3 },
    ],
  },
  pathfinder: {
    state: { itsatrapthemepathfinder: { sheet: 'custom', trapSpotterAttempts: {} } },
    traps: [
      { attack: 5, attackVs: 'touch AC', damage: '1d6', missHalf: true },
      { attack: 5, attackVs: 'CMD', type: 'net' },
      { save: 'ref', saveDC: 12, damage: '1d6', missHalf: true, hideSave: true },
    ],
  },
  starfinder: {
    state: { itsatrapthemestarfinder: { sheet: 'custom', trapSpotterAttempts: {} } },
    traps: [
      { attack: 5, attackVs: 'starship TL', damage: '1d6' },
      { attack: 5, attackVs: 'ACM' },
      { save: 'fort', saveDC: 12, damage: '1d6', missHalf: true },
    ],
  },
  dnd35: {
    state: { TrapThemeDnD3_5: { sheet: 'custom' } },
    traps: [
      { attack: 5, attackVs: 'touch AC', damage: '1d6', missHalf: true },
      { save: 'will', saveDC: 30, damage: '1d6' },
    ],
  },
  gammaworld7: {
    traps: [
      { attack: 5, defense: 'ref', damage: '1d6', missHalf: true },
      { attack: 30, defense: 'will' },
    ],
  },
  rim4: {
    attrs: { body: 2, mind: 3 },
    globals: { RiM4Dice: RIM4_DICE },
    traps: [
      { skill: { name: 'athletics', attr: 'body', dif: 4 }, damage: 2, missHalf: true },
      { skill: { name: 'athletics', attr: 'body', dif: 30 } },
    ],
  },
  burnbryte: {
    traps: [{ complexity: 4, onHit: 'Knocked down' }],
  },
  wodclassic: {
    traps: [{ attack: 3, damage: 2 }],
  },
};

/**
 * Starts a game in German with a built-in theme and one character.
 *
 * @param {string} theme Theme id.
 * @param {object} t Theme case.
 * @returns {object} Sandbox and token.
 */
function startGerman(theme, t) {
  const api = createSandbox({
    bundle: MARKED,
    sheetUtils: true,
    globalconfig: { itsatrap: { theme } },
    state: structuredClone(t.state || {}),
    globals: t.globals || {},
  });
  const character = api.add('character', { name: 'Vex' });
  for (const [name, current] of Object.entries(t.attrs || {})) {
    api.add('attribute', { _characterid: character.id, name, current: String(current) });
  }
  api.ready();
  api.command('!itsatrap lang de');
  api.clearChat();
  const token = addCreature(api, {
    name: 'Vex',
    left: 350,
    top: 350,
    attrs: { represents: character.id },
  });
  return { api, token };
}

for (const [theme, t] of Object.entries(THEMES)) {
  test(`${theme}: the TrapMaker rows and chat cards show no English in German`, async () => {
    const { api, token } = startGerman(theme, t);
    let chat = '';
    for (const config of t.traps) {
      const trap = addTrap(api, { config: { message: 'Click!', ...config } });
      api.command('!itsatrap trapmaker', [trap]);
      api.queueRolls(2, 3, 3, 3, 3, 3, 3, 3);
      api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
      await api.settle(60);
      chat += api.allChat();
      api.clearChat();
    }
    assert.match(chat, new RegExp(OPEN), 'German theme texts are shown');
    assert.doesNotMatch(chat, /themes\.\w/, 'no key is missing');
    assert.deepEqual(englishIn(chat), []);
  });
}

test('the theme texts follow a change of language at once', async () => {
  const { api } = startGerman('pathfinder', THEMES.pathfinder);
  const trap = addTrap(api, { config: { attack: 5, attackVs: 'touch AC' } });
  api.command('!itsatrap trapmaker', [trap]);
  assert.match(api.allChat(), new RegExp(`${OPEN}\\+5 gegen ${OPEN}Berührungs-RK${CLOSE}${CLOSE}`));
  api.command('!itsatrap lang en-US');
  api.clearChat();
  api.command('!itsatrap trapmaker', [trap]);
  assert.doesNotMatch(api.allChat(), new RegExp(OPEN));
  assert.match(api.allChat(), /\+5 vs touch AC/);
});

test('a translated choice shows its label and saves the English value', () => {
  const { api } = startGerman('pathfinder', THEMES.pathfinder);
  const trap = addTrap(api, { config: {} });
  api.command('!itsatrap trapmaker', [trap]);
  const chat = api.allChat();
  // Roll20's "label,value" options: the label is German, the value English.
  assert.ok(chat.includes(`|${OPEN}Berührungs-RK${CLOSE},touch AC`), 'AC type');
  assert.match(
    chat,
    new RegExp(`\\|${OPEN}[^${CLOSE}|]+${CLOSE},none\\|${OPEN}ZÄH${CLOSE},fort`),
    'saves'
  );
  assert.ok(chat.includes(`|${OPEN}Automatisch erkennen${CLOSE},Auto-detect|Roll20|`), 'sheet');
  api.command(`!itsatrap theme ${trap.id} attack&&4&&touch AC`);
  api.command(`!itsatrap theme ${trap.id} enablePassivePerception&&yes`);
  const saved = JSON.parse(trap.get('gmnotes'));
  assert.equal(saved.attack, 4);
  assert.equal(saved.attackVs, 'touch AC');
  assert.equal(api.sandbox.state.itsatrapthemepathfinder.enablePassivePerception, true);
});

test('5E steps saved in English are shown and checked in German', () => {
  const { api } = startGerman('dnd5e', { state: {} });
  const trap = addTrap(api, { config: {} });
  api.command(`!itsatrap theme ${trap.id} addStep&&attack&&always&&5&&str&&1d6 fire&&half&&no`);
  api.command(`!itsatrap theme ${trap.id} addStep&&save&&hit&&13&&con&&2d6&&none&&yes`);
  const steps = JSON.parse(trap.get('gmnotes')).steps;
  assert.deepEqual(
    steps.map((s) => [s.check, s.when, s.ability || null, s.otherwise, s.hide ?? null]),
    [
      ['attack', 'always', null, 'half', null],
      ['save', 'hit', 'con', 'none', true],
    ]
  );
  api.clearChat();
  api.command(`!itsatrap theme ${trap.id} addStep&&kick&&always&&5&&str&&1d6&&none&&no`);
  api.command(`!itsatrap theme ${trap.id} removeStep&&9`);
  api.command('!itsatrap trapmaker', [trap]);
  const chat = api.allChat().replaceAll('&quot;', '"');
  assert.match(chat, new RegExp(`${OPEN}„kick“ ist kein Schritt`));
  assert.match(chat, new RegExp(`${OPEN}Es gibt keinen Schritt 9`));
  assert.deepEqual(englishIn(chat), []);
});

test('the English texts are kept: no theme text is missing from en-US', async () => {
  for (const [theme, t] of Object.entries(THEMES)) {
    const api = createSandbox({
      sheetUtils: true,
      globalconfig: { itsatrap: { theme } },
      state: structuredClone(t.state || {}),
      globals: t.globals || {},
    });
    const character = api.add('character', { name: 'Vex' });
    api.ready();
    const token = addCreature(api, { name: 'Vex', attrs: { represents: character.id } });
    for (const config of t.traps) {
      const trap = addTrap(api, { config: { message: 'Click!', ...config } });
      api.command('!itsatrap trapmaker', [trap]);
      api.queueRolls(2, 3, 3, 3, 3, 3, 3, 3);
      api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
    }
    await api.settle(60);
    assert.doesNotMatch(api.allChat(), /themes\.\w/, theme);
  }
});
