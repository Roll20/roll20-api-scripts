// Output snapshots: the chat every built-in theme sends for a range of traps,
// and the TrapMaker card for each theme. Refactors must leave them unchanged.
// Run with UPDATE_SNAPSHOTS=1 to record them again after a deliberate change.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { addCreature, addTrap } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_FILE = path.join(here, 'snapshots', 'output.json');
const UPDATE = process.env.UPDATE_SNAPSHOTS === '1';
const saved = fs.existsSync(SNAPSHOT_FILE)
  ? JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'))
  : {};
const recorded = {};

const RIM4_DICE = {
  getSkill: () => ({ trained: true, misc: 1 }),
  rollSkillCheck: (_character, _skill, callback) => callback(undefined),
};

// Times in chat (Built:, dates) would change on every run.
const stable = (text) =>
  text
    .replaceAll(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, '<time>')
    .replaceAll(/-[A-Za-z0-9_-]{19}\b/g, '<id>');

const THEMES = {
  dnd5e: {
    attrs: {
      appliedUpdates: 1,
      ac: 15,
      dexterity_save_bonus: 2,
      passive_wisdom: 12,
      constitution_save_bonus: 1,
    },
    traps: [
      { attack: 5, damage: '1d6' },
      { attack: 5, damage: '2d6 acid + 1d6 necrotic', missHalf: true },
      { save: 'dex', saveDC: 14, damage: '2d6 fire', missHalf: true },
      { save: 'dex', saveDC: 14, damage: '2d6', hideSave: true },
      { attack: 4, save: 'con', saveDC: 12, damage: '1d8 piercing' },
      {
        steps: [
          { check: 'attack', bonus: 6, damage: '1d10 piercing', otherwise: 'none' },
          {
            check: 'save',
            ability: 'con',
            dc: 13,
            damage: '2d6 poison',
            otherwise: 'half',
            when: 'hit',
          },
        ],
      },
      { attack: 3 },
    ],
    rolls: [
      [18, 4, 3],
      [2, 5, 5, 6],
      [4, 6, 6],
      [19, 3, 3],
      [15, 10, 5, 2],
      [17, 8, 6, 3, 3],
      [12],
    ],
  },
  pathfinder: {
    state: { itsatrapthemepathfinder: { sheet: 'Community', trapSpotterAttempts: {} } },
    attrs: { AC: 15, Touch: 11, CMD: 17, Ref: 3, Fort: 2 },
    traps: [
      { attack: 5, damage: '1d6' },
      { attack: 5, attackVs: 'touch AC', damage: '1d6', missHalf: true },
      { attack: 5, attackVs: 'CMD', type: 'net' },
      { save: 'ref', saveDC: 12, damage: '1d6', missHalf: true },
      { save: 'fort', saveDC: 15, damage: '2d6', hideSave: true },
    ],
    rolls: [[18, 4], [2, 5], [16], [4, 3], [15, 6, 6]],
  },
  starfinder: {
    state: { itsatrapthemestarfinder: { sheet: 'Roll20', trapSpotterAttempts: {} } },
    attrs: { kac: 15, eac: 13, reflex: 2 },
    traps: [
      { attack: 5, damage: '1d6' },
      { attack: 5, attackVs: 'EAC', damage: '1d6', missHalf: true },
      { attack: 5, attackVs: 'ACM' },
      { attack: 5, attackVs: 'starship AC', damage: '1d6' },
      { attack: 5, attackVs: 'starship TL', damage: '1d6' },
      { save: 'ref', saveDC: 12, damage: '1d6', hideSave: true },
    ],
    rolls: [[18, 4], [2, 5], [16], [3, 3], [19, 2], [4, 3]],
  },
  dnd35: {
    state: { TrapThemeDnD3_5: { sheet: 'DianaP' } },
    attrs: { reflex: 2, fortitude: 1, armorclass: 15, touchac: 11 },
    traps: [
      { save: 'ref', saveDC: 15, damage: '1d6' },
      { save: 'fort', saveDC: 12, damage: '1d6', missHalf: true, hideSave: true },
      { attack: 5, damage: '1d6' },
      { attack: 5, attackVs: 'touch AC', damage: '1d6', missHalf: true },
    ],
    rolls: [
      [3, 3],
      [15, 4],
      [18, 2],
      [2, 3],
    ],
  },
  gammaworld7: {
    attrs: { AC: 15, Fort: 12, Ref: 13, Will: 14 },
    traps: [
      { attack: 5, defense: 'ac', damage: '1d6' },
      { attack: 5, defense: 'ref', damage: '1d6', missHalf: true },
      { attack: 2, defense: 'will' },
    ],
    rolls: [[18, 3], [2, 5], [3]],
  },
  rim4: {
    attrs: { body: 2, mind: 3 },
    globals: { RiM4Dice: RIM4_DICE },
    traps: [
      { skill: { name: 'athletics', attr: 'body', dif: 9 } },
      { skill: { name: 'athletics', attr: 'body', dif: 4 }, damage: 2 },
    ],
    rolls: [
      [1, 1],
      [6, 6],
    ],
  },
  burnbryte: {
    traps: [{ complexity: 2 }, { complexity: 4, damage: '2d6' }],
    rolls: [[], []],
  },
  wodclassic: {
    traps: [{ attack: 3, damage: 2 }, { attack: 0 }, { damage: 4 }],
    rolls: [[7, 2, 9, 6, 1], [], []],
  },
};

/**
 * Starts a game with a built-in theme chosen and one character.
 *
 * @param {string} theme Theme id.
 * @param {object} t Theme case.
 * @returns {object} Sandbox and token.
 */
function startWith(theme, t) {
  const api = createSandbox({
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
  api.clearChat();
  const token = addCreature(api, {
    name: 'Vex',
    left: 350,
    top: 350,
    attrs: { represents: character.id },
  });
  return { api, token };
}

/**
 * Compares output with the saved snapshot, or records it.
 *
 * @param {string} key Snapshot name.
 * @param {string} text Output.
 */
function check(key, text) {
  recorded[key] = text;
  if (!UPDATE) {
    assert.ok(key in saved, `no snapshot for ${key}; run with UPDATE_SNAPSHOTS=1`);
    assert.equal(text, saved[key], key);
  }
}

for (const [theme, t] of Object.entries(THEMES)) {
  t.traps.forEach((config, i) => {
    test(`snapshot: ${theme} trap ${i + 1}`, async () => {
      const { api, token } = startWith(theme, t);
      const trap = addTrap(api, { config: { message: 'Click!', ...config } });
      api.queueRolls(...(t.rolls[i] || []), 3, 3, 3, 3, 3, 3);
      api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
      await api.settle(60);
      check(`${theme}/activate/${i + 1}`, stable(api.allChat()));
    });
  });

  test(`snapshot: ${theme} TrapMaker card`, async () => {
    const { api } = startWith(theme, t);
    const trap = addTrap(api, { config: { message: 'Click!', ...t.traps[0] } });
    api.command('!itsatrap trapmaker', [trap]);
    await api.settle(5);
    check(`${theme}/trapmaker`, stable(api.allChat()));
  });
}

// Themes from other Mods built on the 3.x base classes.
const BASE_TRAPS = [
  { attack: 5, damage: '1d6' },
  { attack: 5, damage: '1d6', missHalf: true },
  { attack: 5 },
  { save: 'dex', saveDC: 14, damage: '2d6', missHalf: true },
  { save: 'dex', saveDC: 14, damage: '2d6', hideSave: true },
  { attack: 5, defense: 'ref', damage: '1d6' },
  { attack: 5, defense: 'ref', damage: '1d6', missHalf: true },
];
const BASE_ROLLS = [[18, 4], [2, 5], [19], [4, 6, 6], [19, 3, 3], [18, 3], [2, 4]];

for (const base of ['D20TrapTheme', 'D20TrapTheme4E']) {
  BASE_TRAPS.forEach((config, i) => {
    test(`snapshot: a ${base} theme, trap ${i + 1}`, async () => {
      const api = createSandbox();
      api.sandbox.on('ready', () => {
        class MyTheme extends api.sandbox[base] {
          get name() {
            return 'MyTheme';
          }
          getAC() {
            return 15;
          }
          getDefense() {
            return Promise.resolve(13);
          }
          getSaveBonus() {
            return Promise.resolve(2);
          }
          getPassivePerception() {
            return Promise.resolve(10);
          }
        }
        api.sandbox.ItsATrap.registerTheme(new MyTheme());
      });
      const character = api.add('character', { name: 'Vex' });
      api.ready();
      api.clearChat();
      const token = addCreature(api, { name: 'Vex', attrs: { represents: character.id } });
      const trap = addTrap(api, { config: { message: 'Click!', ...config } });
      api.queueRolls(...BASE_ROLLS[i], 3, 3, 3);
      api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
      await api.settle(60);
      check(`${base}/activate/${i + 1}`, stable(api.allChat()));
    });
  });
}

test('snapshot: TrapMaker card with every core setting', async () => {
  const { api } = startWith('none', {});
  const other = addCreature(api, { name: 'Bridge' });
  const trap = addTrap(api, {
    config: {
      message: 'Click!',
      gmOnly: true,
      delay: 2,
      disabled: false,
      effectShape: 'burst',
      effectDistance: 2,
      stopAt: 'edge',
      ignores: [other.id],
      triggers: [other.id],
      sound: 'Boom',
      fx: 'explode-fire',
      api: ['!token-mod --set bar1_value|0'],
      tokenMod: '--set statusmarkers|red',
      scenery: [{ id: other.id, action: 'hide' }],
      revealOpts: 'reveal',
      revealWhenSpotted: true,
      kaboom: { power: 3 },
      areaOfEffect: { name: 'Fire', direction: [0, 1] },
    },
  });
  api.command('!itsatrap trapmaker', [trap]);
  await api.settle(5);
  check('core/trapmaker-full', stable(api.allChat()));
});

test('snapshot: TrapMaker card with companions, actions and scenery', async () => {
  const { api } = startWith('none', {});
  const other = addCreature(api, { name: 'Bridge' });
  const trap = addTrap(api, {
    attrs: { aura1_radius: 10, aura2_radius: 15 },
    config: {
      message: 'Click!',
      type: 'net',
      notes: 'Behind the door',
      triggerPaths: 'none',
      effectShape: [other.id],
      fx: { name: 'burst-fire', offset: [0, 1], direction: [1, 0] },
      triggers: other.id,
      destroyable: true,
      detectMessage: 'A thin wire',
      reveal: { onActivate: true, onDetect: true, layer: 'objects', art: [other.id] },
      api: '!roll',
      apiTarget: 'tokens',
      apiTokens: [other.id, other.id],
      apiWhen: 'hit',
      tokenMod: '--set bar1_value|0',
      tokenModTarget: 'trigger',
      tokenModWhen: 'saveFailed',
      scenery: [
        { op: 'hide', tokens: [other.id], reset: true },
        { op: 'reveal', tokens: [other.id], layer: 'objects' },
        { op: 'side', tokens: [other.id, other.id], side: 2 },
      ],
      task: { name: 'Spring the net' },
      condition: { name: 'Restrained', rounds: 2, when: 'hit' },
      locks: [{ id: other.id, margin: 2 }, { id: other.id }],
      kaboom: { power: 3, radius: 10, type: 'fire', scatter: true },
    },
  });
  api.command('!itsatrap trapmaker', [trap]);
  await api.settle(5);
  check('core/trapmaker-companions', stable(api.allChat()));
});

test('snapshot: menu, settings and help commands', async () => {
  const { api } = startWith('dnd5e', THEMES.dnd5e);
  for (const cmd of ['!itsatrap', '!itsatrap settings', '!itsatrap traps', '!itsatrap help']) {
    api.clearChat();
    api.command(cmd);
    await api.settle(5);
    check(`commands/${cmd}`, stable(api.allChat()));
  }
});

test('snapshot: write file when updating', () => {
  if (UPDATE) {
    fs.mkdirSync(path.dirname(SNAPSHOT_FILE), { recursive: true });
    fs.writeFileSync(SNAPSHOT_FILE, `${JSON.stringify(recorded, null, 2)}\n`);
  }
});
