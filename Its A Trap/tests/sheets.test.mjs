// The built-in trap themes and the character sheets they read: which sheet
// each one finds, the value each kind of attack is rolled against, sheets
// with attribute names of the GM's own, and characters spotting traps.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addTrap, fire, startWith } from './helpers.mjs';

const pathfinder = (sheet) => ({
  itsatrapthemepathfinder: { sheet, trapSpotterAttempts: {} },
});

/** Clicks TrapMaker's theme buttons on a trap and returns its settings. */
function change(api, trap, ...changes) {
  for (const text of changes) {
    api.command(`!itsatrap theme ${trap.id} ${text}`);
  }
  return JSON.parse(trap.get('gmnotes'));
}

test('each theme finds the sheet the game uses', () => {
  const cases = [
    ['pathfinder', { initialize_character_flag: 1 }, 'Roll20'],
    ['pathfinder', { PFSheet_Version: 1.6 }, 'Community'],
    ['pathfinder', { character_sheet: 'Pathfinder_Simple v1.2' }, 'Simple'],
    ['pathfinder', { character_sheet: 'Another sheet' }, undefined],
    ['starfinder', { sheet_type: 'pc', tab_select: 'core' }, 'Roll20'],
    ['starfinder', { sheet_type: 'pc' }, undefined],
    ['starfinder', { WIS_show_options: 1 }, 'Simple'],
    ['dnd35', { character_sheet: 'D&D3.5 v4' }, 'DianaP'],
    ['dnd35', { CHA: 12 }, 'AdventurePack'],
    ['dnd35', { 'cha-base': 12 }, 'BlackCompany'],
    ['dnd35', {}, undefined],
    ['dnd5e', { appState: '{}' }, '2024'],
    ['dnd5e', { wisdom_save_prof: 1 }, 'community'],
    ['dnd5e', { character_sheet: 'Shaped 19' }, 'shaped'],
    ['dnd5e', {}, undefined],
    ['burnbryte', { sheet_type: 'pc', skill_edit_mental: 1 }, 'Roll20'],
    ['burnbryte', { sheet_type: 'pc' }, undefined],
  ];
  for (const [theme, attrs, sheet] of cases) {
    const { api } = startWith(theme, { attrs });
    const found = api.sandbox.ItsATrap.getTheme().getSheet();
    assert.equal(found, sheet, `${theme} ${JSON.stringify(attrs)}`);
  }
});

test('TrapMaker shows the sheet found, and the GM is told when there is none', () => {
  const found = startWith('pathfinder', { attrs: { PFSheet_Version: 1 } }).api;
  found.command(`!itsatrap trapmaker ${addTrap(found).id}`);
  found.advance(200);
  assert.match(found.allChat(), /Community<br\/?>\(auto-detected\)/);
  assert.doesNotMatch(found.allChat(), /Could not auto-detect/);

  for (const [theme, system] of [
    ['pathfinder', 'Pathfinder'],
    ['starfinder', 'Starfinder'],
    ['dnd35', 'D&D 3.5E'],
  ]) {
    const { api } = startWith(theme);
    api.command(`!itsatrap trapmaker ${addTrap(api).id}`);
    api.advance(200);
    assert.ok(
      api.allChat().includes(`Could not auto-detect ${system} character sheet`),
      api.allChat()
    );
  }
});

const ATTACKS = [
  ['pathfinder', pathfinder('Roll20'), undefined, 'ac', 'vs AC 15'],
  ['pathfinder', pathfinder('Roll20'), 'touch AC', 'ac_touch', 'vs Touch AC 15'],
  ['pathfinder', pathfinder('Simple'), 'CMD', 'cmd', 'vs CMD 15'],
  ['starfinder', { itsatrapthemestarfinder: { sheet: 'Simple' } }, 'KAC', 'KAC', 'vs KAC 15'],
  ['starfinder', { itsatrapthemestarfinder: { sheet: 'Simple' } }, 'EAC', 'EAC', 'vs EAC 15'],
  ['starfinder', { itsatrapthemestarfinder: { sheet: 'Roll20' } }, 'ACM', 'cmd', 'vs ACM 15'],
  [
    'starfinder',
    { itsatrapthemestarfinder: { sheet: 'Simple' } },
    'starship AC',
    'starship-ac-total',
    'vs starship AC 15',
  ],
  [
    'starfinder',
    { itsatrapthemestarfinder: { sheet: 'Roll20' } },
    'starship TL',
    'tl',
    'vs starship TL 15',
  ],
  ['dnd35', { TrapThemeDnD3_5: { sheet: 'DianaP' } }, 'AC', 'armorclass', 'vs AC 15'],
  ['dnd35', { TrapThemeDnD3_5: { sheet: 'DianaP' } }, 'touch AC', 'touchac', 'vs Touch AC 15'],
];

for (const [theme, state, attackVs, attr, shown] of ATTACKS) {
  test(`${theme}: an attack ${shown.replace(' 15', '')} reads "${attr}"`, async () => {
    const config = { attack: 5, attackVs, damage: '1d6', missHalf: true };
    for (const [die, outcome, text] of [
      [10, 'hit', 'Damage: [[1d6]]'],
      [9, 'miss', 'Half damage: [[floor((1d6)/2)]]'],
    ]) {
      const { api, token } = startWith(theme, {
        state: structuredClone(state),
        attrs: { [attr]: 15 },
      });
      const events = await fire(api, token, config, [die]);
      assert.equal(events.outcome[0].outcome, outcome);
      assert.ok(api.allChat().includes(shown), api.allChat());
      assert.ok(api.allChat().includes(text), api.allChat());
    }
  });
}

test('a hidden save is whispered to the GM and left out of the public message', async () => {
  const { api, token } = startWith('pathfinder', {
    state: pathfinder('Roll20'),
    attrs: { reflex: 4 },
  });
  const events = await fire(api, token, { save: 'ref', saveDC: 15, hideSave: true }, [5]);
  assert.equal(events.outcome[0].outcome, 'saveFailed');
  const [whisper] = api.chat.filter((c) => c.text.includes('REF save:'));
  assert.match(whisper.text, /^\/w gm /);
  const publicMessage = api.chat.find((c) => c.text.includes('Click!'));
  assert.doesNotMatch(publicMessage.text, /REF save/);
  assert.match(publicMessage.text, /You fall prey to the trap(&#039;|')s effects!/);
});

test('a trap that cannot read the sheet reports an error and tells the GM', async () => {
  for (const theme of ['pathfinder', 'starfinder', 'dnd35']) {
    const { api, token } = startWith(theme);
    const events = await fire(api, token, { attack: 5 }, [10]);
    assert.equal(events.outcome[0].outcome, 'error', theme);
    assert.ok(
      api.chat.some((c) => /^\/w gm /.test(c.text)),
      theme
    );
  }
});

test('a sheet with attribute names of its own is set in TrapMaker and used', async () => {
  const cases = [
    ['pathfinder', 'myAC&&myTouch&&f&&r&&w&&c&&p', 'itsatrapthemepathfinder', 'ac'],
    ['starfinder', 'myAC&&myEAC&&f&&r&&w&&c&&sa&&st&&p', 'itsatrapthemestarfinder', 'kac'],
    ['dnd35', 'myAC&&myTouch&&f&&r&&w&&s', 'TrapThemeDnD3_5', 'ac'],
  ];
  for (const [theme, names, stateKey, key] of cases) {
    const { api, token } = startWith(theme, { attrs: { myAC: 12 } });
    const trap = addTrap(api, { name: 'Other' });
    change(api, trap, 'sheet&&custom');
    assert.match(api.allChat(), /Custom Sheet Attrs/);
    change(api, trap, `customAttrs&&${names}`);
    assert.equal(api.sandbox.state[stateKey].customAttrs[key], 'myAC');
    const events = await fire(api, token, { attack: 2 }, [9]);
    assert.equal(events.outcome[0].outcome, 'miss', `${theme}: 11 against 12`);
    change(api, trap, 'sheet&&Auto-detect');
    assert.equal(api.sandbox.state[stateKey].sheet, undefined);
  }
});

test('D&D 3.5 and Starfinder: TrapMaker sets and clears the attack', () => {
  for (const [theme, vs] of [
    ['dnd35', 'touch AC'],
    ['starfinder', 'EAC'],
  ]) {
    const { api } = startWith(theme);
    const trap = addTrap(api);
    const set = change(api, trap, `attack&&7&&${vs}`);
    assert.deepEqual([set.attack, set.attackVs], [7, vs]);
    assert.ok(api.allChat().includes(`+7 vs ${vs}`));
    const cleared = change(api, trap, `attack&&&&${vs}`);
    assert.deepEqual([cleared.attack, cleared.attackVs], [undefined, undefined]);
  }
});

test('D&D 3.5: passive Spot is the Spot bonus + 10', async () => {
  for (const [spot, seen] of [
    [5, true],
    [4, false],
  ]) {
    const { api, token } = startWith('dnd35', {
      state: { TrapThemeDnD3_5: { sheet: 'DianaP' } },
      attrs: { spot },
    });
    const trap = addTrap(api, { config: { spotDC: 15 } });
    api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
    await api.settle(30);
    assert.equal(!!api.iatState().noticedTraps[trap.id], seen);
  }
});

test('Starfinder: passive Perception is off until the GM turns it on', async () => {
  const { api, token } = startWith('starfinder', {
    state: { itsatrapthemestarfinder: { sheet: 'Roll20' } },
    attrs: { perception: 5 },
  });
  const trap = addTrap(api, { config: { spotDC: 15 } });
  const noticed = async () => {
    api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
    await api.settle(30);
    return !!api.iatState().noticedTraps[trap.id];
  };
  assert.equal(await noticed(), false);
  change(api, trap, 'enablePassivePerception&&yes');
  assert.equal(await noticed(), true);
});

/** Starts a Pathfinder game whose character has (or lacks) Trap Spotter. */
function spotter(sheet, section, ability = 'Trap Spotter (Ex)') {
  const attrs = { Perception: 5, perception: 5 };
  if (section) {
    attrs[`repeating_${section}_-ab1_name`] = ability;
  }
  const game = startWith('pathfinder', { state: pathfinder(sheet), attrs });
  const trap = addTrap(game.api, { config: { spotDC: 15 } });
  const search = async (die) => {
    game.api.queueRolls(die);
    game.api.sandbox.ItsATrap.getTheme().passiveSearch(trap, game.token);
    await game.api.settle(30);
    return !!game.api.iatState().noticedTraps[trap.id];
  };
  return { ...game, trap, search };
}

test('Pathfinder: Trap Spotter rolls Perception on each sheet', async () => {
  for (const [sheet, section] of [
    ['Community', 'class-ability'],
    ['Community', 'ability'],
    ['Roll20', 'abilities'],
    ['Simple', 'classabilities'],
  ]) {
    const { api, search } = spotter(sheet, section);
    assert.equal(await search(10), true, `${sheet} ${section}`);
    assert.match(api.allChat(), /Trap Spotter ability\. Perception 15 vs DC 15/);
    assert.match(api.allChat(), /Vex notices a trap/);
  }
});

test('Pathfinder: no Trap Spotter, no roll', async () => {
  for (const [sheet, section] of [
    ['Community', null],
    ['Roll20', 'abilities'],
    ['Simple', null],
  ]) {
    const { api, search } = spotter(sheet, section, 'Sneak Attack');
    assert.equal(await search(20), false);
    assert.doesNotMatch(api.allChat(), /attempted to notice/);
  }
});

test('Pathfinder: Trap Spotter gets one try per trap, until the trap is deleted', async () => {
  const { api, trap, search } = spotter('Roll20', 'abilities');
  assert.equal(await search(2), false);
  assert.match(api.allChat(), /Perception 7 vs DC 15/);
  assert.equal(await search(20), false, 'no second try');
  const { trapSpotterAttempts } = api.sandbox.state.itsatrapthemepathfinder;
  assert.ok(trapSpotterAttempts[trap.id]);
  api.userDelete(trap);
  assert.equal(trapSpotterAttempts[trap.id], undefined);
});

test('Pathfinder: Trap Spotter only works within 10 ft', async () => {
  const { api, token, search } = spotter('Roll20', 'abilities');
  token.set('left', 350 + 70 * 4);
  assert.equal(await search(20), false);
  assert.doesNotMatch(api.allChat(), /attempted to notice/);
});

test('Burn Bryte: TrapMaker sets the trap, and the message says what happens on a hit', async () => {
  const { api, token } = startWith('burnbryte');
  const other = addTrap(api, { name: 'Other' });
  const set = change(api, other, 'complexity&&3', 'onHit&&You burn', 'perception&&2');
  assert.deepEqual([set.complexity, set.onHit, set.perception], ['3', 'You burn', '2']);
  const events = await fire(api, token, { complexity: 3, onHit: 'You burn' });
  assert.equal(events.outcome[0].outcome, 'affected');
  assert.match(api.allChat(), /You burn/);
});

test('Burn Bryte: a prompt needs the Failure-Prompts table, and the GM is told', async () => {
  const { api, token } = startWith('burnbryte');
  const events = await fire(api, token, { complexity: 3, onHit: 'prompt' });
  assert.equal(events.outcome[0].outcome, 'error');
  assert.match(api.allChat(), /\/w gm Failure-Prompts table doesn't exist/);
});

test('World of Darkness: passive Perception needs attribute names and values', async () => {
  const { api, token } = startWith('wodclassic');
  const trap = addTrap(api, { config: { perception: 1 } });
  const search = async () => {
    api.clearChat();
    delete api.sandbox.state.itsatrapthemewodc.passPercAttempts[trap.id];
    api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
    await api.settle(30);
    return api.allChat();
  };
  change(api, trap, 'wodcSheet&&Other');
  assert.match(await search(), /provide name of the attribute for Perception/);
  change(api, trap, 'wodcPerception&&Wits');
  assert.match(await search(), /provide name of the attribute for Alertness/);
  change(api, trap, 'wodcAlertness&&Awareness');
  assert.match(await search(), /Could not get Perception/);
  assert.equal(api.iatState().noticedTraps[trap.id], undefined);

  api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
  api.userDelete(trap);
  assert.equal(api.sandbox.state.itsatrapthemewodc.passPercAttempts[trap.id], undefined);
});

test('D&D 5E: a step that makes no sense is refused, and the steps are kept', () => {
  const cases = [
    ['addStep&&dance&&always&&5&&str&&1d6&&none&&no', /not a step: use attack, save or damage/],
    ['addStep&&attack&&sometimes&&5&&str&&1d6&&none&&no', /sometimes.* is not a choice/],
    ['addStep&&attack&&hit&&5&&str&&1d6&&none&&no', /must run always/],
    ['addStep&&attack&&always&&big&&str&&1d6&&none&&no', /not an attack bonus/],
    ['addStep&&save&&always&&0&&str&&1d6&&none&&no', /not a save DC/],
    ['addStep&&save&&always&&12&&luck&&1d6&&none&&no', /not an ability/],
    ['addStep&&damage&&always&&&&str&&&&none&&no', /A damage step needs damage/],
    ['removeStep&&3', /There is no step 3/],
  ];
  for (const [text, reason] of cases) {
    const { api } = startWith('dnd5e');
    const trap = addTrap(api, { config: { message: 'Click!' } });
    assert.equal(change(api, trap, text).steps, undefined, text);
    assert.match(api.allChat().replaceAll('&quot;', '"'), reason);
  }
});

test('D&D 5E: attack and damage steps, hidden saves and half damage show in TrapMaker and chat', async () => {
  const { api, token } = startWith('dnd5e', {
    attrs: { appliedUpdates: 1, ac: 15, dexterity_save_bonus: 2 },
  });
  const trap = addTrap(api, { name: 'Darts', config: { message: 'Darts!' } });
  change(
    api,
    trap,
    'addStep&&attack&&always&&-1&&str&&1d4&&half&&no',
    'addStep&&save&&miss&&14&&dex&&2d6 fire + 1d4 cold&&half&&yes',
    'addStep&&damage&&savePassed&&&&str&&1d8&&none&&no'
  );
  const maker = api.allChat();
  assert.match(maker, /1\. Attack -1: 1d4, half on a miss/);
  assert.match(maker, /2\. DEX save DC 14 \(hidden\).*half on a save \(if the last step missed\)/);
  assert.match(maker, /3\. Damage: 1d8 \(if the last save was made\)/);
  api.clearChat();
  const events = [];
  api.sandbox.ItsATrap.on('outcome', (e) => events.push(JSON.parse(JSON.stringify(e))));
  // Attack 5-1 misses AC 15: half of 3. Save 13+2 makes DC 14: half of 7 and of 3. Then 1d8.
  api.queueRolls(5, 3, 13, 3, 4, 3, 6);
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await api.settle(60);
  assert.deepEqual(events[0].steps, ['miss', 'savePassed', 'affected']);
  assert.deepEqual(events[0].damage, [
    { amount: 1, type: null },
    { amount: 3, type: 'fire' },
    { amount: 1, type: 'cold' },
    { amount: 6, type: null },
  ]);
  const save = api.chat.find((c) => c.text.includes('DEX save:'));
  assert.match(save.text, /^\/w gm /);
  assert.match(save.text, /SAVED!/);
  assert.match(save.text, /\(3 fire, 1 cold\)/);
  const shown = api.chat.find((c) => c.text.includes('Darts!'));
  assert.match(shown.text, /MISS!/);
  assert.doesNotMatch(shown.text, /DEX save/);
});

test('D&D 5E: damage types may be written in any alphabet', () => {
  const { api } = startWith('dnd5e');
  const trap = addTrap(api, { config: { message: 'Click!' } });
  const steps = change(
    api,
    trap,
    'addStep&&damage&&always&&&&str&&2d6 ácido + 1d4 κρύο&&none&&no'
  ).steps;
  assert.equal(steps?.[0]?.damage, '2d6 ácido + 1d4 κρύο');
  assert.doesNotMatch(api.allChat(), /not a dice expression/);
});

test('trap headings are put in capitals as the language writes them', async () => {
  for (const [lang, type, heading] of [
    ['tr', 'tehlike', 'TEHLİKE'],
    ['el', 'παγίδα', 'ΠΑΓΙΔΑ'],
  ]) {
    const { api, token } = startWith('dnd5e', { attrs: { appliedUpdates: 1 } });
    api.command(`!itsatrap lang ${lang}`);
    const trap = addTrap(api, { config: { message: 'Click!', type } });
    api.clearChat();
    api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
    await api.settle(30);
    assert.match(api.allChat(), new RegExp(heading), lang);
  }
});

test('Hebrew: a theme card runs right to left', async () => {
  const { api, token } = startWith('dnd5e', { attrs: { appliedUpdates: 1 } });
  api.command('!itsatrap lang he');
  const trap = addTrap(api, { config: { message: 'Click!' } });
  api.clearChat();
  api.sandbox.ItsATrap.activate(trap, { source: 'manual', triggerToken: token });
  await api.settle(30);
  assert.match(api.allChat(), /<table style="[^"]*direction: ?rtl/);
});

test('TrapMaker shows the default trap type in the game language', () => {
  const { api } = startWith('dnd5e');
  api.command('!itsatrap lang de');
  const trap = addTrap(api, { config: { message: 'Click!' } });
  api.clearChat();
  api.command(`!itsatrap trapmaker ${trap.id}`);
  assert.doesNotMatch(api.allChat(), />trap</);
  assert.match(api.allChat(), />Falle</);
});

test('D&D 5E: a token with no sheet is affected, with the message and no rolls', async () => {
  const { api, token } = startWith('dnd5e', { attrs: { appliedUpdates: 1 } });
  token.set('represents', '');
  const steps = [{ check: 'attack', bonus: 5, damage: '1d6', otherwise: 'none' }];
  const events = await fire(api, token, { steps });
  assert.equal(events.outcome[0].outcome, 'affected');
  assert.match(api.allChat(), /Click!/);
  assert.doesNotMatch(api.allChat(), /Attack roll/);
});

test('D&D 5E: a sheet with names of its own; the next reads are through them', async () => {
  const { api, token } = startWith('dnd5e', { attrs: { Armour: 18, Notice: '+4' } });
  const trap = addTrap(api, { name: 'Other', config: { spotDC: 14 } });
  change(api, trap, 'sheet&&custom');
  assert.match(api.allChat(), /not set/);
  change(api, trap, 'customAttrs&&Armour&&s&&d&&c&&i&&w&&ch&&Notice&&Nothing');
  const events = await fire(api, token, { attack: 5, damage: '1d6 fire' }, [12]);
  assert.equal(events.outcome[0].ac, 18);
  assert.equal(events.outcome[0].outcome, 'miss');
  // With no passive Perception on the sheet, it is the bonus + 10.
  api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
  await api.settle(30);
  assert.equal(api.iatState().noticedTraps[trap.id], true);
});

test('D&D 5E: a save or passive Perception the sheet does not have tells the GM', async () => {
  const { api, token } = startWith('dnd5e', { attrs: { appliedUpdates: 1 } });
  const steps = [{ check: 'save', ability: 'con', dc: 12, damage: '1d6', otherwise: 'none' }];
  const events = await fire(api, token, { steps });
  assert.equal(events.outcome[0].outcome, 'error');
  assert.match(api.allChat(), /Could not read the con save of Vex/);
  const trap = addTrap(api, { name: 'Other', config: { spotDC: 14 } });
  api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
  await api.settle(30);
  assert.match(api.allChat(), /Could not read the passive Perception of Vex/);
});

test('Burn Bryte: Perception is read as the sheet gives it, set up or not', async () => {
  // In a real game getSheetItem answers with text: "4", the default, until the player sets it.
  for (const [attrs, perception, expr] of [
    [{}, '4', '2d4mt'],
    [{ sheet_type: 'sheet_type_pc' }, '8', '2d8mt'],
  ]) {
    const { api, token } = startWith('burnbryte', { attrs });
    api.sandbox.getSheetItem = async () => perception;
    const rolled = [];
    api.sandbox.CharSheetUtils.rollAsync = async (dice) => {
      rolled.push(dice);
      return { rolls: [{ results: [{ v: 1 }, { v: 4 }], mods: { match: { matches: {} } } }] };
    };
    const trap = addTrap(api, { left: 420, config: { perception: 2, triggerPaths: 'none' } });
    api.move(token, 350, 280);
    await api.settle(30);
    assert.deepEqual(rolled, [expr]);
    assert.doesNotMatch(api.allChat(), /failed|Could not/);
    assert.equal(api.iatState().noticedTraps[trap.id], true);
  }
});

test('Burn Bryte: a character with no Perception is reported to the GM', async () => {
  for (const perception of [undefined, '', 'none']) {
    const { api, token } = startWith('burnbryte');
    api.sandbox.getSheetItem = async () => perception;
    addTrap(api, { left: 420, config: { perception: 2, triggerPaths: 'none' } });
    api.move(token, 350, 280);
    await api.settle(30);
    assert.equal(api.chat.length, 1);
    assert.match(api.allChat(), /^\/w gm Passive Perception: Could not get Perception/);
  }
});

test('Burn Bryte: passive Perception is tried once, and deleting tokens is safe', async () => {
  for (const [matches, noticed] of [
    [{}, true],
    [{ 3: '#ee0086' }, false],
  ]) {
    const { api, token } = startWith('burnbryte', {
      state: { itsatrapthemeburnbryte: { sheet: 'Roll20', trapSpotterAttempts: {} } },
      attrs: { perception: 8 },
    });
    let rolls = 0;
    api.sandbox.CharSheetUtils.rollAsync = async () => {
      rolls++;
      return { rolls: [{ results: [{ v: 3 }, { v: 5 }], mods: { match: { matches } } }] };
    };
    const trap = addTrap(api, { config: { perception: 2 } });
    const theme = api.sandbox.ItsATrap.getTheme();
    theme.passiveSearch(trap, token);
    theme.passiveSearch(trap, token);
    await api.settle(30);
    assert.equal(rolls, 1);
    assert.match(api.allChat(), /Perception 3,5 vs complexity 2/);
    assert.equal(!!api.iatState().noticedTraps[trap.id], noticed);
    const { passPercAttempts } = api.sandbox.state.itsatrapthemeburnbryte;
    assert.ok(passPercAttempts[trap.id]);
    api.userDelete(trap);
    assert.equal(passPercAttempts[trap.id], undefined);
    api.userDelete(token);
  }
});

test('a token with no character searches for nothing, without an error', async () => {
  for (const theme of ['wodclassic', 'burnbryte']) {
    const { api, token } = startWith(theme);
    token.set('represents', '');
    const trap = addTrap(api, { left: 420, config: { perception: 2, triggerPaths: 'none' } });
    api.move(token, 350, 280);
    await api.settle(30);
    assert.equal(api.allChat(), '', theme);
    assert.equal(api.iatState().noticedTraps[trap.id], undefined);
  }
});

test('Pathfinder: with no sheet found, Trap Spotter is skipped and passive Perception says why', async () => {
  for (const enablePassivePerception of [false, true]) {
    const { api, token } = startWith('pathfinder', {
      state: { itsatrapthemepathfinder: { enablePassivePerception, trapSpotterAttempts: {} } },
    });
    addTrap(api, { left: 420, config: { spotDC: 15, triggerPaths: 'none' } });
    api.move(token, 350, 280);
    await api.settle(30);
    if (enablePassivePerception) {
      assert.equal(api.chat.length, 1);
      assert.match(api.allChat(), /Could not auto-detect Pathfinder character sheet/);
    } else {
      assert.equal(api.allChat(), '');
    }
  }
});

test('Pathfinder: Trap Spotter names the character whose Perception it cannot read', async () => {
  const { api, token } = startWith('pathfinder', {
    state: pathfinder('Roll20'),
    attrs: { 'repeating_abilities_-ab1_name': 'Trap Spotter' },
  });
  const trap = addTrap(api, { config: { spotDC: 15 } });
  api.sandbox.ItsATrap.getTheme().passiveSearch(trap, token);
  await api.settle(30);
  assert.match(api.allChat(), /Could not get Perception value for Character Vex\./);
});

test('a trap with no attack or save says neither HIT nor MISS', async () => {
  for (const theme of ['pathfinder', 'starfinder', 'dnd35']) {
    const { api, token } = startWith(theme);
    const events = await fire(api, token, { damage: '1d6', missHalf: true });
    assert.equal(events.outcome[0].outcome, 'affected', theme);
    assert.match(api.allChat(), /Click!/);
    assert.match(api.allChat(), /Vex/);
    assert.doesNotMatch(api.allChat(), /HIT!|MISS!|damage/i, theme);
  }
});

test('a 4E-style trap that rolls no attack says neither HIT nor MISS', async () => {
  const { api, token } = startWith('gammaworld7', { attrs: { fortitude: 14 } });
  for (const [config, outcome, shown] of [
    [{ damage: '1d6', missHalf: true }, 'affected', null],
    [{ attack: 5, damage: '1d6', missHalf: true }, 'affected', null],
    [{ attack: 5, defense: 'fort' }, 'miss', /MISS!/],
    [{ attack: 5, defense: 'fort' }, 'hit', /HIT!/],
  ]) {
    api.clearChat();
    const events = await fire(api, token, config, { miss: [2], hit: [20] }[outcome]);
    assert.equal(events.outcome[0].outcome, outcome);
    if (shown) {
      assert.match(api.allChat(), shown);
    } else {
      assert.doesNotMatch(api.allChat(), /HIT!|MISS!|damage/i);
    }
  }
});
