// The built-in trap themes and the Trap theme setting: each theme runs a
// trap against its own sheet and reports the result; Auto, None and the
// built-in choices pick the right theme; unused themes stay uninstalled.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addCreature, addTrap, listen } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

// A stand-in for the Roleplaying is Magic 4E Dice Mod: no skill rows, so the
// theme falls back to rolling the skill's attribute.
const RIM4_DICE = {
  getSkill: () => undefined,
  rollSkillCheck: (_character, _skill, callback) => callback(undefined),
};

/**
 * Starts a game with a built-in theme chosen and one character.
 *
 * @param {string} theme Trap theme setting.
 * @param {object} [o] Options.
 * @param {object} [o.attrs] Character attributes.
 * @param {object} [o.state] Initial state.
 * @param {object} [o.globals] Extra globals.
 * @returns {object} Sandbox and token.
 */
function startWith(theme, { attrs = {}, state = {}, globals = {} } = {}) {
  const api = createSandbox({
    sheetUtils: true,
    globalconfig: { itsatrap: { theme } },
    state,
    globals,
  });
  const character = api.add('character', { name: 'Vex' });
  for (const [name, current] of Object.entries(attrs)) {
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
  return { api, character, token };
}

/**
 * Sets a trap off on the token and waits for its result.
 *
 * @param {object} api Sandbox.
 * @param {object} token Victim.
 * @param {object} config Trap settings.
 * @param {number[]} rolls Die results to use.
 * @returns {Promise<object>} Events.
 */
async function fire(api, token, config, rolls = []) {
  const events = listen(api);
  const trap = addTrap(api, { config: { message: 'Click!', ...config } });
  api.queueRolls(...rolls);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await api.settle(60);
  return events;
}

const errorsIn = (api) => api.logs.filter((l) => /Error|failed/.test(l));

const CASES = [
  {
    id: 'dnd5e',
    name: '5E-Generic',
    attrs: { appliedUpdates: 1, ac: 15 },
    config: { attack: 5, damage: '1d6' },
    rolls: [18, 4],
    outcome: 'hit',
  },
  {
    id: 'pathfinder',
    name: 'Pathfinder-Generic',
    state: { itsatrapthemepathfinder: { sheet: 'Community', trapSpotterAttempts: {} } },
    attrs: { AC: 15 },
    config: { attack: 5, damage: '1d6' },
    rolls: [4, 3],
    outcome: 'miss',
  },
  {
    id: 'starfinder',
    name: 'Starfinder Generic',
    state: { itsatrapthemestarfinder: { sheet: 'Roll20', trapSpotterAttempts: {} } },
    attrs: { kac: 15 },
    config: { attack: 5, damage: '1d6' },
    rolls: [18, 3],
    outcome: 'hit',
  },
  {
    id: 'dnd35',
    name: 'DnD-3.5',
    state: { TrapThemeDnD3_5: { sheet: 'DianaP' } },
    attrs: { reflex: 2 },
    config: { save: 'ref', saveDC: 15, damage: '1d6' },
    rolls: [3, 3],
    outcome: 'saveFailed',
  },
  {
    id: 'gammaworld7',
    name: 'GammaWorld7',
    attrs: { AC: 15 },
    config: { attack: 5, defense: 'ac', damage: '1d6' },
    rolls: [18, 3],
    outcome: 'hit',
  },
  {
    id: 'rim4',
    name: 'MLP-RIM-4',
    attrs: { body: 2 },
    config: { skill: { name: 'athletics', attr: 'body', dif: 9 } },
    globals: { RiM4Dice: RIM4_DICE },
    rolls: [1, 1],
    outcome: 'saveFailed',
  },
  {
    id: 'burnbryte',
    name: 'BurnBryte',
    config: { complexity: 2 },
    outcome: 'affected',
  },
  {
    id: 'wodclassic',
    name: 'WorldOfDarkness-Classic',
    config: { attack: 3, damage: 2 },
    rolls: [7, 2, 9, 6, 1],
    outcome: 'affected',
  },
];

for (const c of CASES) {
  test(`built-in ${c.id}: the setting chooses it, and it reports ${c.outcome}`, async () => {
    const { api, token } = startWith(c.id, { attrs: c.attrs, state: c.state, globals: c.globals });
    assert.equal(api.sandbox.ItsATrap.getTheme().name, c.name);
    const events = await fire(api, token, c.config, c.rolls);
    assert.equal(events.activated.length, 1);
    assert.equal(events.outcome[0]?.outcome, c.outcome, api.allChat());
    assert.match(api.allChat(), /Click!/);
    assert.deepEqual(errorsIn(api), []);
  });
}

test('built-in 3.x d20 themes report save results too', async () => {
  const { api, token } = startWith('pathfinder', {
    state: { itsatrapthemepathfinder: { sheet: 'Community', trapSpotterAttempts: {} } },
    attrs: { Ref: 3 },
  });
  const events = await fire(api, token, { save: 'ref', saveDC: 12, damage: '1d6' }, [15, 2]);
  assert.equal(events.outcome[0].outcome, 'savePassed');
});

test('Auto uses a theme a Mod registered, and the default theme without one', () => {
  const plain = startWith('auto');
  assert.equal(plain.api.sandbox.ItsATrap.getTheme().name, 'default');
  const { api } = startWith('auto');
  api.sandbox.ItsATrap.registerTheme({ name: 'Homebrew', activateEffect() {} });
  assert.equal(api.sandbox.ItsATrap.getTheme().name, 'Homebrew');
});

test('Auto with no theme Mod uses the built-in theme whose 3.x settings the game has', () => {
  const { api } = startWith('auto', { state: { TrapThemeDnD3_5: { sheet: 'DianaP' } } });
  assert.equal(api.sandbox.ItsATrap.getTheme().name, 'DnD-3.5');
  api.sandbox.ItsATrap.registerTheme({ name: 'Homebrew', activateEffect() {} });
  assert.equal(api.sandbox.ItsATrap.getTheme().name, 'Homebrew');
});

test('None and a built-in choice both win over a theme a Mod registered', () => {
  const { api } = startWith('none');
  api.sandbox.ItsATrap.registerTheme({ name: 'Homebrew', activateEffect() {} });
  assert.equal(api.sandbox.ItsATrap.getTheme().name, 'default');
  api.command('!itsatrap set-setting theme dnd5e');
  assert.equal(api.sandbox.ItsATrap.getTheme().name, '5E-Generic');
  api.command('!itsatrap set-setting theme auto');
  assert.equal(api.sandbox.ItsATrap.getTheme().name, 'Homebrew');
});

test('only the chosen built-in theme is installed', () => {
  const { api } = startWith('dnd5e');
  api.sandbox.ItsATrap.getTheme();
  assert.ok(api.sandbox.state.TrapTheme5EGeneric);
  for (const key of ['itsatrapthemepathfinder', 'itsatrapthemestarfinder', 'itsatrapthemewodc']) {
    assert.equal(api.sandbox.state[key], undefined, key);
  }
});

test('choosing a theme whose Mod is missing warns the GM and keeps the choice', () => {
  const { api } = startWith('auto');
  api.command('!itsatrap set-setting theme rim4');
  assert.match(api.allChat(), /Roleplaying is Magic 4E Dice/);
  assert.equal(api.iatState().settings.theme, 'rim4');
});

test('with the theme set to None, an old theme button asks for a theme and changes nothing', () => {
  const { api } = startWith('none');
  const trap = addTrap(api, { config: { message: 'Click.' } });
  const before = trap.get('gmnotes');
  api.command(`!itsatrap theme ${trap.id} spotDC&&12`);
  const chat = api.allChat();
  assert.doesNotMatch(chat, /not a function/);
  assert.match(chat, /Choose your game(&#039;|')s trap theme in Settings/);
  assert.equal(trap.get('gmnotes'), before);
});

test('an unknown theme is refused', () => {
  const { api } = startWith('auto');
  api.command('!itsatrap set-setting theme chess');
  assert.equal(api.iatState().settings.theme, 'auto');
});

test('World of Darkness: the sheet and attribute names are set in TrapMaker', async () => {
  const { api, token, character } = startWith('wodclassic');
  const trap = addTrap(api, { config: { perception: 1 } });
  api.command(`!itsatrap theme ${trap.id} wodcSheet&&Vampire: The Masquerade`);
  assert.equal(api.sandbox.state.itsatrapthemewodc.useroptions.sheet, 'Vampire: The Masquerade');
  api.command(`!itsatrap theme ${trap.id} wodcSheet&&Other`);
  api.command(`!itsatrap theme ${trap.id} wodcPerception&&Wits`);
  api.command(`!itsatrap theme ${trap.id} wodcAlertness&&Awareness`);
  api.add('attribute', { _characterid: character.id, name: 'Wits', current: '3' });
  api.add('attribute', { _characterid: character.id, name: 'Awareness', current: '2' });
  api.clearChat();
  api.queueRolls(8, 8, 8, 8, 8);
  api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
  await api.settle(30);
  assert.match(api.allChat(), /Perception \+ Alertness 5 vs 1/);
});

// Changes theme properties as TrapMaker's buttons do, and returns the trap's settings.
function changeProperties(api, trap, ...changes) {
  for (const change of changes) {
    api.command(`!itsatrap theme ${trap.id} ${change}`);
  }
  return JSON.parse(trap.get('gmnotes'));
}

test('Gamma World: TrapMaker sets and clears the attack, damage and spot DC', () => {
  const { api } = startWith('gammaworld7');
  const trap = addTrap(api, { config: { message: 'Click!' } });
  const set = changeProperties(
    api,
    trap,
    'attack&&6&&ref',
    'damage&&2d6',
    'missHalf&&yes',
    'spotDC&&15'
  );
  assert.deepEqual([set.attack, set.defense], [6, 'ref']);
  assert.deepEqual([set.damage, set.missHalf, set.spotDC], ['2d6', true, 15]);
  assert.match(api.allChat(), /\+6 vs ref/);
  const cleared = changeProperties(api, trap, 'attack&&&&ref', 'missHalf&&no');
  assert.deepEqual(
    [cleared.attack, cleared.defense, cleared.missHalf],
    [undefined, undefined, false]
  );
  assert.equal(cleared.damage, '2d6');
});

test('Pathfinder: a save replaces the attack, and a blank attack clears it', () => {
  const { api } = startWith('pathfinder', {
    state: { itsatrapthemepathfinder: { sheet: 'Community', trapSpotterAttempts: {} } },
  });
  const trap = addTrap(api, { config: { message: 'Click!' } });
  const attack = changeProperties(api, trap, 'attack&&5&&touch AC');
  assert.deepEqual([attack.attack, attack.attackVs], [5, 'touch AC']);
  const save = changeProperties(api, trap, 'save&&ref&&14&&yes');
  assert.deepEqual([save.save, save.saveDC, save.hideSave], ['ref', 14, true]);
  assert.equal(save.attack, undefined);
  assert.match(api.allChat(), /ref save DC 14 \(hide results\)/);
  const cleared = changeProperties(api, trap, 'attack&&&&AC', 'save&&none');
  assert.deepEqual(
    [cleared.attack, cleared.attackVs, cleared.save],
    [undefined, undefined, undefined]
  );
});

test('Pathfinder: passive Perception is off until the GM turns it on', async () => {
  const { api, token } = startWith('pathfinder', {
    state: { itsatrapthemepathfinder: { sheet: 'Community', trapSpotterAttempts: {} } },
    attrs: { Perception: 5 },
  });
  const trap = addTrap(api, { config: { spotDC: 15 } });
  const search = async () => {
    api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
    await api.settle(30);
  };
  await search();
  assert.doesNotMatch(api.allChat(), /Vex notices a trap/);
  changeProperties(api, trap, 'enablePassivePerception&&yes');
  await search();
  assert.match(api.allChat(), /Vex notices a trap/);
});

test('Roleplaying is Magic: TrapMaker sets the skill check, damage and spot difficulty', () => {
  const { api } = startWith('rim4', { globals: { RiM4Dice: RIM4_DICE } });
  const trap = addTrap(api, { config: { message: 'Click!' } });
  const set = changeProperties(
    api,
    trap,
    'skill&&athletics&&body&&9',
    'damage&&1d6',
    'missHalf&&yes',
    'spotDif&&8'
  );
  assert.deepEqual(set.skill, { name: 'athletics', attr: 'body', dif: '9' });
  assert.deepEqual([set.damage, set.missHalf, set.spotDif], ['1d6', true, 8]);
});

test('Roleplaying is Magic: Perception training decides who spots a trap', async () => {
  // Passive Perception is 4 + mind 2, and 3 + 2 + 1 for training, + misc 1.
  const skill = { trained: true, improved: true, greater: true, misc: 1 };
  for (const [trained, spotted] of [
    [undefined, false],
    [skill, true],
  ]) {
    const { api, token } = startWith('rim4', {
      attrs: { mind: 2 },
      globals: { RiM4Dice: { ...RIM4_DICE, getSkill: () => trained } },
    });
    const trap = addTrap(api, { config: { spotDif: 13 } });
    api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
    await api.settle(30);
    assert.equal(/Vex notices a trap/.test(api.allChat()), spotted);
    assert.equal(!!api.iatState().noticedTraps[trap.id], spotted);
  }
});

test('a fresh game under Auto is told to choose a theme', () => {
  const api = createSandbox();
  api.ready();
  assert.match(api.allChat(), /trap theme in Settings/);
});
