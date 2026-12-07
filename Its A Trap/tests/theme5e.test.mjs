// The built-in D&D 5E theme (src/systems/dnd5e.js), chosen with the Trap
// theme setting: sheets, damage types, ordered steps and their outcomes.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCreature, addTrap, listen } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

/**
 * Starts a game with the 5E theme and one character on the 2014 sheet.
 *
 * @param {object} [o] Options.
 * @returns {object} Sandbox, character and token.
 */
function start5e({ sheet = '2014', attrs = {}, globals = {} } = {}) {
  const api = createSandbox({ globalconfig: { itsatrap: { theme: 'dnd5e' } }, globals });
  const character = api.add('character', { name: 'Kildrak' });
  const values = {
    ac: 15,
    constitution_save_bonus: 2,
    dexterity_save_bonus: 1,
    passive_wisdom: 12,
    ...attrs,
  };
  if (sheet === '2014') {
    api.add('attribute', { _characterid: character.id, name: 'appliedUpdates', current: '1' });
  }
  if (sheet !== '2024') {
    for (const [name, current] of Object.entries(values)) {
      api.add('attribute', { _characterid: character.id, name, current: String(current) });
    }
  } else {
    api.add('attribute', { _characterid: character.id, name: 'store', current: {} });
  }
  api.ready();
  api.clearChat();
  const token = addCreature(api, {
    name: 'Kildrak',
    left: 350,
    top: 350,
    attrs: { represents: character.id },
  });
  return { api, character, token, values };
}

const settle = async (api) => api.settle(30);

test('the theme registers, detects the sheet and keeps the theme interface', () => {
  const { api } = start5e();
  const theme = api.sandbox.ItsATrap.getTheme();
  assert.equal(theme.name, '5E-Generic');
  assert.equal(theme.getSheet(), '2014');
  assert.ok(theme instanceof api.sandbox.D20TrapTheme);
});

test('damage text splits into dice and types; plain 3.x expressions stay whole', () => {
  const { api } = start5e();
  const { parseDamage } = api.sandbox.TrapTheme5EGenericTools;
  const plain = (r) => JSON.parse(JSON.stringify(r));
  assert.deepEqual(plain(parseDamage('2d6 acid + 1d6 necrotic')).parts, [
    { dice: '2d6', type: 'acid' },
    { dice: '1d6', type: 'necrotic' },
  ]);
  assert.deepEqual(plain(parseDamage('2d6+3 fire, 1d4 cold')).parts, [
    { dice: '2d6+3', type: 'fire' },
    { dice: '1d4', type: 'cold' },
  ]);
  assert.deepEqual(plain(parseDamage('2d6+3')).parts, [{ dice: '2d6+3', type: null }]);
  assert.equal(parseDamage('2d6 + + acid').ok, false);
});

test('a 3.x save trap keeps 3.x behaviour: one save, half on a success', async () => {
  const { api, token } = start5e();
  const events = listen(api);
  const trap = addTrap(api, {
    config: { save: 'dex', saveDC: 15, damage: '2d6', missHalf: true, message: 'Darts!' },
  });
  api.queueRolls(18, 4, 4);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  assert.equal(events.outcome[0].outcome, 'savePassed');
  assert.equal(events.outcome[0].damage[0].amount, 4);
  assert.match(api.allChat(), /DEX save/);
});

test('the blighted bulb: acid and necrotic on a hit, then a CON save for half poison', async () => {
  const { api, token } = start5e();
  const events = listen(api);
  const trap = addTrap(api, {
    config: {
      message: 'The bulb bursts!',
      steps: [
        {
          check: 'attack',
          bonus: 5,
          damage: '2d6 acid + 1d6 necrotic',
          otherwise: 'none',
          when: 'always',
        },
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
  });
  // Attack 12+5=17 hits AC 15; acid 3+4, necrotic 5; save 15+2=17 makes DC 13; poison (6+4)/2.
  api.queueRolls(12, 3, 4, 5, 15, 6, 4);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  const o = JSON.parse(JSON.stringify(events.outcome[0]));
  assert.equal(o.outcome, 'savePassed');
  assert.deepEqual(o.steps, ['hit', 'savePassed']);
  assert.deepEqual(o.damage, [
    { amount: 7, type: 'acid' },
    { amount: 5, type: 'necrotic' },
    { amount: 5, type: 'poison' },
  ]);
  assert.match(api.allChat(), /HIT!/);
  assert.match(api.allChat(), /CON save/);
});

test('a miss skips the save that needs a hit', async () => {
  const { api, token } = start5e();
  const events = listen(api);
  const trap = addTrap(api, {
    config: {
      steps: [
        { check: 'attack', bonus: 0, damage: '1d6 acid', otherwise: 'none', when: 'always' },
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
  });
  api.queueRolls(2);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  const o = JSON.parse(JSON.stringify(events.outcome[0]));
  assert.equal(o.outcome, 'miss');
  assert.deepEqual(o.steps, ['miss']);
  assert.deepEqual(o.damage, []);
});

test('actions waiting for "saveFailed" run after a hit and a failed save', async () => {
  const { api, token } = start5e();
  const trap = addTrap(api, {
    config: {
      api: ['!poisoned VICTIM_ID'],
      apiWhen: 'saveFailed',
      steps: [
        { check: 'attack', bonus: 5, damage: '1d6 acid', otherwise: 'none', when: 'always' },
        {
          check: 'save',
          ability: 'con',
          dc: 13,
          damage: '1d6 poison',
          otherwise: 'half',
          when: 'hit',
        },
      ],
    },
  });
  api.queueRolls(15, 3, 2, 3);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  assert.ok(api.chat.some((c) => c.text === `!poisoned ${token.id}`));
});

test('typed damage on a 3.x-style trap uses the new rolls', async () => {
  const { api, token } = start5e();
  const events = listen(api);
  const trap = addTrap(api, { config: { attack: 4, damage: '1d8 piercing + 1d4 poison' } });
  api.queueRolls(19, 5, 2);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  const o = JSON.parse(JSON.stringify(events.outcome[0]));
  assert.equal(o.outcome, 'hit');
  assert.deepEqual(o.damage, [
    { amount: 5, type: 'piercing' },
    { amount: 2, type: 'poison' },
  ]);
});

test('TrapMaker adds steps, checks them, and removes them', () => {
  const { api } = start5e();
  const trap = addTrap(api, { config: { attack: 4, damage: '1d6' } });
  const notes = () => JSON.parse(trap.get('gmnotes'));
  api.command(`!itsatrap theme ${trap.id} addStep&&save&&hit&&13&&con&&2d6 poison&&half&&no`);
  assert.equal(notes().steps.length, 2, 'the 3.x attack became step 1');
  assert.equal(notes().attack, undefined);
  assert.deepEqual(notes().steps[1], {
    check: 'save',
    when: 'hit',
    damage: '2d6 poison',
    otherwise: 'half',
    dc: 13,
    ability: 'con',
    hide: false,
  });
  api.command(`!itsatrap theme ${trap.id} addStep&&damage&&always&&&&str&&2d6 + + fire&&none&&no`);
  assert.equal(notes().steps.length, 2);
  assert.match(api.allChat(), /not a dice expression/);
  api.command(`!itsatrap theme ${trap.id} removeStep&&1`);
  assert.equal(notes().steps.length, 1);
  api.command(`!itsatrap trapmaker ${trap.id}`);
  assert.match(api.allChat(), /CON save DC 13: 2d6 poison, half on a save/);
});

test('TrapMaker takes typed damage without a dice warning, and refuses bad dice', () => {
  const { api } = start5e();
  const trap = addTrap(api, { config: { attack: 5 } });
  api.clearChat();
  api.command(`!itsatrap theme ${trap.id} damage&&2d4 piercing`);
  assert.equal(JSON.parse(trap.get('gmnotes')).damage, '2d4 piercing');
  assert.doesNotMatch(api.allChat(), /not a dice expression/);
  api.command(`!itsatrap theme ${trap.id} damage&&2d4 + + piercing`);
  assert.equal(JSON.parse(trap.get('gmnotes')).damage, '2d4 piercing');
  assert.match(api.allChat(), /not a dice expression/);
});

test('the D&D 2024 sheet is read through getSheetItem', async () => {
  const items = { ac: 16, constitution_save_bonus: 5, passive_wisdom: 14 };
  const { api, token } = start5e({
    sheet: '2024',
    globals: { getSheetItem: (id, name) => Promise.resolve(items[name]) },
  });
  assert.equal(api.sandbox.ItsATrap.getTheme().getSheet(), '2024');
  const events = listen(api);
  const trap = addTrap(api, {
    config: {
      steps: [{ check: 'attack', bonus: 3, damage: '1d6 fire', otherwise: 'none', when: 'always' }],
    },
  });
  api.queueRolls(12, 4);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  // 12+3 = 15 misses AC 16 read from the 2024 sheet.
  assert.equal(events.outcome[0].outcome, 'miss');
  assert.equal(events.outcome[0].ac, 16);
});

test('a sheet that cannot be read reports an error outcome and tells the GM', async () => {
  const { api, token } = start5e({ attrs: { ac: '' } });
  const events = listen(api);
  const trap = addTrap(api, {
    config: {
      steps: [{ check: 'attack', bonus: 3, damage: '1d6 fire', otherwise: 'none', when: 'always' }],
    },
  });
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await settle(api);
  assert.equal(events.outcome[0].outcome, 'error');
  assert.match(api.allChat(), /Could not read the AC/);
});

test('passive search spots a trap with the sheet’s passive Perception', async () => {
  const { api, token } = start5e();
  const trap = addTrap(api, { left: 490, top: 350, config: { spotDC: 12, triggerPaths: 'none' } });
  api.move(token, 420, 350);
  await settle(api);
  assert.equal(api.iatState().noticedTraps[trap.id], true);
});
