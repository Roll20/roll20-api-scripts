// Tests of the features the main test file does not reach: death saves and
// DeathTracker, triggers, the party, re-rolls, the API, and what happens when
// a command, a sheet or Roll20 itself goes wrong.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, store2024 } from './game.mjs';
import { createSandbox, decode } from './roll20-stub.mjs';
import { t } from '../src/i18n.js';

/** Runs a command and returns what it put in chat. */
async function say(g, command, selected = [], playerid = 'gm1') {
  const before = g.chat.length;
  await g.command(command, selected, playerid);
  return g.chatSince(before);
}

/** A game with a DeathTracker whose statuses a test sets by token ID. */
async function gameWithTracker(extra = {}, options = {}) {
  const statuses = {};
  const listeners = [];
  const DeathTracker = {
    version: '1.1.0',
    getStatus: (token) => statuses[token.id],
    check: () => {},
    onStatusChange: (fn) => listeners.push(fn),
    ...extra,
  };
  const g = await game({ globals: { DeathTracker }, ...options });
  return Object.assign(g, { statuses, listeners });
}

/** A trap token, away from everyone. */
function addTrap(g, attrs = {}) {
  return g.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    name: 'Pit',
    left: 700,
    top: 700,
    width: 70,
    height: 70,
    ...attrs,
  });
}

function broken() {
  throw new Error('broken');
}

const lastRoll = (g) => g.eoState().rolls.at(-1);
const rollCount = (g) => g.eoState().rolls.length;
const PF2_SHEET = { saving_throws_reflex: 8, saving_throws_fortitude: 10 };

// Death saves

test('death saves with nobody selected are for whoever DeathTracker says is dying', async () => {
  const g = await gameWithTracker();
  g.statuses[g.sera.token.id] = 'dying';
  g.statuses[g.kil.token.id] = 'bloodied';
  g.dice.push(4);
  const out = await say(g, '!eyesonly deathsaves');
  assert.equal(rollCount(g), 1);
  assert.match(out, /Seraphina/);
  assert.match(out, /Death saves: .*0.* successes, .*1.* failures/);
  assert.doesNotMatch(out, /Kildrak/);
});

test('death saves say so when nobody is dying, with or without DeathTracker', async () => {
  assert.match(await say(await game(), '!eyesonly deathsaves'), /Nobody is dying/);
  assert.match(await say(await gameWithTracker(), '!eyesonly deathsaves'), /Nobody is dying/);
  // A DeathTracker that fails is treated as knowing nothing.
  const g = await gameWithTracker({ getStatus: broken });
  assert.match(await say(g, '!eyesonly deathsaves'), /Nobody is dying/);
});

test('a natural 20 death save brings the character back, and the third failure kills', async () => {
  const g = await game();
  const store = g.sandbox.findObjs({
    _type: 'attribute',
    _characterid: g.sera.ch.id,
    name: 'store',
  })[0];
  store.set('current', store2024({ hitpoints: { deathSaves: { successes: 1, failures: 2 } } }));
  const failures = () => store.get('current').hitpoints.deathSaves.failures;
  g.dice.push(20);
  assert.match(
    await say(g, '!eyesonly deathsaves', [g.sera.token]),
    /Seraphina.*natural 20 and regains 1 hit point/s
  );
  assert.equal(failures(), 2, 'the GM heals the character, so the sheet is left alone');
  g.dice.push(5);
  assert.match(await say(g, '!eyesonly deathsaves', [g.sera.token]), /Seraphina.*has died/s);
  assert.equal(failures(), 3);
});

test('a death save still counts when DeathTracker fails or another Mod owns death saves', async () => {
  const g = await gameWithTracker({ check: broken });
  assert.match(await say(g, '!eyesonly deathsaves', [g.sera.token]), /Death saves:/);

  let checks = 0;
  const other = await gameWithTracker(
    { check: () => (checks += 1) },
    { state: { ModOwners: { deathSaves: 'HealthColors' } } }
  );
  assert.match(await say(other, '!eyesonly deathsaves', [other.sera.token]), /Death saves:/);
  assert.equal(checks, 0, 'DeathTracker is not asked when HealthColors counts them');
});

test('a 2014 sheet that has not made its death save boxes yet gets them', async () => {
  const g = await game();
  const { ch, token } = g.character('New Bob', { controlledby: 'p2', attrs: { hit_dice: 1 } });
  g.dice.push(1);
  await g.command('!eyesonly deathsaves', [token]);
  const box = (name) => g.sandbox.findObjs({ _type: 'attribute', _characterid: ch.id, name })[0];
  assert.equal(box('deathsave_fail1').get('current'), 'on');
  assert.equal(box('deathsave_fail2').get('current'), 'on');
  assert.equal(box('deathsave_fail3'), undefined);
});

test('boxes ticked in any of the ways a sheet ticks them are counted', async () => {
  const g = await game();
  const { token } = g.character('Old Bob', {
    attrs: { hit_dice: 1, deathsave_succ1: 'on', deathsave_succ2: '1', deathsave_fail1: true },
  });
  await g.command('!eyesonly set deathSaveRecord off');
  g.dice.push(5);
  assert.match(
    await say(g, '!eyesonly deathsaves', [token]),
    /Death saves: \D*2\D* successes, \D*2\D* failures/
  );
});

test('a sheet with no death saves says so', async () => {
  const g = await game();
  const { token } = g.character('Sheetless');
  assert.match(
    await say(g, '!eyesonly deathsaves', [token]),
    /Sheetless has no death save on this sheet/
  );
  assert.equal(rollCount(g), 0);
});

test('PF2 recovery checks use DC 10 + Dying and say the new value', async () => {
  const g = await game();
  const hurt = g.character('Valeros', { attrs: { ...PF2_SHEET, dying: 2 } });
  const fresh = g.character('Merisiel', { attrs: PF2_SHEET });
  g.dice.push(13, 20, 10);
  const better = await say(g, '!eyesonly deathsaves', [hurt.token]);
  assert.equal(lastRoll(g).dc, 12);
  assert.match(better, /Valeros.*Dying 2 → 1/s);
  assert.match(
    await say(g, '!eyesonly deathsaves', [hurt.token]),
    /Valeros.*no longer dying \(Dying 2 → 0\)/s
  );
  // No Dying value on the sheet counts as Dying 1: DC 11.
  assert.match(await say(g, '!eyesonly deathsaves', [fresh.token]), /Merisiel.*Dying 1 → 2/s);
});

test('the GM is prompted when a PC starts dying, if the setting is on', async () => {
  const g = await gameWithTracker();
  const [changed] = g.listeners;
  const prompt = (token, status, isPc) => {
    const before = g.chat.length;
    changed({ token, status, isPc });
    return g.chatSince(before);
  };
  await g.command('!eyesonly set deathSavePrompt on');
  const out = prompt(g.sera.token, 'dying', true);
  assert.match(out, /Seraphina.* is dying/);
  assert.match(out, new RegExp(`!eyesonly roll other death --ids ${g.sera.token.id}`));
  assert.match(out, new RegExp(`!eyesonly roll other death --ssr --ids ${g.sera.token.id}`));
  assert.match(prompt(g.sera.token, 'dying', false), /is dying/, 'a sheet can say PC too');
  assert.equal(prompt(g.gob.token, 'dying', false), '', 'not for NPCs');
  assert.equal(prompt(g.sera.token, 'stable', true), '');
  await g.command('!eyesonly set deathSavePrompt off');
  assert.equal(prompt(g.sera.token, 'dying', true), '');
});

test("a dying character's turn prompts a death save once, if the setting is on", async () => {
  const g = await gameWithTracker();
  g.statuses[g.sera.token.id] = 'dying';
  const turn = async (order) => {
    g.campaign.set('turnorder', order);
    const before = g.chat.length;
    await g.fire('change:campaign:turnorder');
    return g.chatSince(before);
  };
  const order = (token) => JSON.stringify([{ id: token.id, pr: 12 }]);
  assert.equal(await turn(order(g.sera.token)), '', 'off by default');
  await g.command('!eyesonly set deathSaveTurn on');
  assert.match(await turn(order(g.sera.token)), /Seraphina.* is dying/);
  assert.equal(await turn(order(g.sera.token)), '', 'the same turn does not ask again');
  assert.equal(await turn(order(g.kil.token)), '', 'Kildrak is not dying');
  assert.equal(await turn('not json'), '');
  assert.equal(await turn(''), '');
  assert.match(await turn(order(g.sera.token)), /is dying/, 'a new turn asks again');
});

// Triggers

test('a trigger for the first character only is spent after one, until it is reset', async () => {
  const g = await game();
  const trap = addTrap(g);
  await g.command('!eyesonly trigger set save dex --dc 13 --once first', [trap]);
  await g.move(g.sera.token, 700, 700);
  await g.move(g.kil.token, 700, 700);
  assert.equal(rollCount(g), 1);
  assert.match(await say(g, '!eyesonly trigger'), /spent/);
  await g.move(g.sera.token, 70, 70);
  assert.match(await say(g, '!eyesonly trigger reset'), /1\D*ready again/);
  await g.move(g.sera.token, 700, 700);
  assert.equal(rollCount(g), 2);
});

test('a trigger set for everyone and every time fires for NPCs, again and again', async () => {
  const g = await game();
  await g.command('!eyesonly trigger set save dex --once always --who all --sr', [addTrap(g)]);
  for (let i = 0; i < 2; i += 1) {
    await g.move(g.gob.token, 700, 700);
    await g.move(g.gob.token, 700, 720);
    await g.move(g.gob.token, 70, 350);
  }
  assert.equal(rollCount(g), 2, 'moving about inside does not set it off again');
  assert.equal(g.eoState().rolls[0].secrecy, 'sr');
});

test('a trigger radius is measured in grid squares of its page', async () => {
  const g = await game();
  g.add('page', { _id: 'page1', snapping_increment: 2 });
  await g.command('!eyesonly trigger set save dex --radius 2', [addTrap(g)]);
  await g.move(g.sera.token, 700, 700 + 285);
  assert.equal(rollCount(g), 0);
  await g.move(g.sera.token, 700, 700 + 280);
  assert.equal(rollCount(g), 1);
});

test('triggers ignore tokens on other pages, that did not move, or that are nobody', async () => {
  const g = await game();
  await g.command('!eyesonly trigger set save dex --who all', [addTrap(g)]);
  const away = g.character('Elsewhere', { controlledby: 'p1', page: 'page2' });
  await g.move(away.token, 700, 700);
  await g.move(g.add('graphic', { _subtype: 'token', _pageid: 'page1' }), 700, 700);
  g.sera.token.set({ left: 700, top: 700 });
  await g.fire('change:graphic', g.sera.token, { left: 700, top: 700 });
  assert.equal(rollCount(g), 0);
});

test('a trigger whose roll the character has not got tells the GM', async () => {
  const g = await game();
  await g.command('!eyesonly trigger set save luck', [addTrap(g)]);
  const before = g.chat.length;
  await g.move(g.sera.token, 700, 700);
  assert.match(g.chatSince(before), /Seraphina.* set off a trigger.*"luck"/s);
  assert.equal(rollCount(g), 0);
});

test('triggers go by command, with their token, or once their token is found gone', async () => {
  const g = await game();
  const traps = [addTrap(g), addTrap(g), addTrap(g), addTrap(g)];
  await g.command('!eyesonly trigger set save dex', traps);
  const left = () => Object.keys(g.eoState().triggers);
  assert.equal(left().length, 4);
  assert.match(await say(g, '!eyesonly trigger clear', [traps[0], g.sera.token]), /1\D*removed/);
  traps[1].remove();
  assert.equal(left().length, 2);
  // Deleted while the sandbox was down, so no event came.
  g.objects.delete(traps[2].id);
  await g.move(g.sera.token, 300, 300);
  assert.deepEqual(left(), [traps[3].id]);
  const reset = await say(g, `!eyesonly trigger reset --ids ${traps[3].id},gone`);
  assert.match(reset, /1\D*ready again/);
});

test('trigger set needs a token and a roll', async () => {
  const g = await game();
  assert.match(await say(g, '!eyesonly trigger'), /No triggers yet/);
  assert.match(await say(g, '!eyesonly trigger set save dex'), /Select the trigger token/);
  assert.match(
    await say(g, '!eyesonly trigger set save', [addTrap(g)]),
    /Select the trigger token/
  );
});

test("TokenMod's moves set triggers off too, and a failure inside one is logged", async () => {
  let moved;
  const g = await game({ globals: { TokenMod: { ObserveTokenChange: (fn) => (moved = fn) } } });
  await g.command('!eyesonly trigger set save dex', [addTrap(g)]);
  g.sera.token.set({ left: 700, top: 700 });
  moved(g.sera.token, { left: 0, top: 0 });
  await g.fire('nothing');
  assert.equal(rollCount(g), 1);
  moved({ get: broken });
  await g.fire('nothing');
  assert.match(g.logs.at(-1), /trigger failed: broken/);
});

// Rolling

test('a roll can be for a named character, with disadvantage and a modifier', async () => {
  const g = await game();
  await g.command(`!eyesonly roll skill stealth --dis --mod 2 --sr --char ${g.sera.ch.id}`);
  assert.match(g.secretSends().at(-1).text, /^\/sr 2d20kl1\+/);
  assert.equal(lastRoll(g).total, 10 + 7 + 2);
  assert.match(await say(g, '!eyesonly roll skill stealth --char nobody'), /Who is rolling/);
});

test('a save with no bonus on the sheet uses the ability modifier, or says there is none', async () => {
  const g = await game();
  const { token } = g.character('Simple', { attrs: { hit_dice: 1, strength_mod: 3 } });
  await g.command('!eyesonly roll save str', [token]);
  assert.equal(lastRoll(g).mod, 3);
  await g.command('!eyesonly roll save int', [token]);
  assert.equal(lastRoll(g).mod, 0);
  assert.equal(lastRoll(g).found, false);
});

test('passive values are read, not rolled', async () => {
  const g = await game();
  const out = await say(g, '!eyesonly roll passive perception --dc 13', [g.sera.token]);
  assert.equal(g.secretSends().length, 0);
  assert.equal(lastRoll(g).total, 12);
  assert.equal(lastRoll(g).degree, 'failure');
  assert.match(out, /Passive Perception/);
});

test('a generic game has checks that roll under a target', async () => {
  const g = await game();
  const { token } = g.character('Investigator');
  g.dice.push(40, 60);
  await g.command('!eyesonly roll check d100 --dc 50', [token]);
  assert.equal(lastRoll(g).degree, 'success');
  await g.command('!eyesonly roll check d100 --dc 50', [token]);
  assert.equal(lastRoll(g).degree, 'failure');
});

test('Pathfinder 2e has flat checks and the Lore skills on the sheet', async () => {
  const g = await game();
  const { token } = g.character('Valeros', {
    attrs: {
      ...PF2_SHEET,
      'repeating_lore_-abc_lore_name': 'Warfare',
      'repeating_lore_-abc_lore': 6,
      'repeating_lore_-def_lore_name': '',
    },
  });
  g.dice.push(11, 10);
  await g.command('!eyesonly roll flat hidden', [token]);
  assert.equal(lastRoll(g).degree, 'success');
  await g.command('!eyesonly roll flat hidden', [token]);
  assert.equal(lastRoll(g).degree, 'failure');
  const menu = await say(g, `!eyesonly pick skill --ids ${token.id}`);
  assert.equal((menu.match(/Lore: /g) || []).length, 1, 'an unnamed Lore row is left out');
  await g.command('!eyesonly roll skill lore--abc', [token]);
  assert.equal(lastRoll(g).mod, 6);
});

test('Lore skills and game system names are in the language of the Mod', async () => {
  const g = await game();
  const { token } = g.character('Valeros', {
    attrs: {
      ...PF2_SHEET,
      'repeating_lore_-abc_lore_name': 'Warfare',
      'repeating_lore_-abc_lore': 6,
    },
  });
  await g.command('!eyesonly set language de');
  const menu = await say(g, `!eyesonly pick skill --ids ${token.id}`);
  assert.ok(menu.includes(t('rollLabels.lore', 'de').replace('{name}', 'Warfare')), menu);
  assert.doesNotMatch(menu, /Lore: /);
  const kinds = await say(g, `!eyesonly kinds --ids ${token.id}`);
  assert.ok(kinds.includes(t('settings.pack.options.pf2e', 'de')), kinds);
  const status = await say(g, '!eyesonly status');
  assert.ok(status.includes(t('settings.pack.options.dnd5e', 'de')), status);
  assert.doesNotMatch(status, /2014 and 2024/);
});

test('Pathfinder 2e degrees: ten either side of the DC, and a natural 1 is one worse', async () => {
  const g = await game();
  const { token } = g.character('Valeros', { attrs: PF2_SHEET });
  const degree = async (die, dc) => {
    g.dice.push(die);
    await g.command(`!eyesonly roll save reflex --dc ${dc}`, [token]);
    return lastRoll(g).degree;
  };
  assert.equal(await degree(12, 10), 'critSuccess');
  assert.equal(await degree(12, 20), 'success');
  assert.equal(await degree(12, 21), 'failure');
  assert.equal(await degree(12, 30), 'critFailure');
  assert.equal(await degree(1, 9), 'failure', 'a success, made one worse');
});

test('a roll Roll20 does not answer is rolled quietly instead', async () => {
  const g = await game({
    secretRolls: false,
    globals: { setTimeout: (fn) => setImmediate(fn), clearTimeout: () => {} },
  });
  const out = await say(g, '!eyesonly roll skill stealth --dc 15', [g.sera.token]);
  assert.equal(lastRoll(g).viaRoll20, false);
  assert.equal(lastRoll(g).total, 17);
  assert.match(out, /Seraphina.*17/s);
});

test('a roll that Roll20 refuses outright still gives the GM a card', async () => {
  const g = await game();
  const { sendChat } = g.sandbox;
  g.sandbox.sendChat = (who, text, ...rest) => {
    if (/^\/sr|^\[\[/.test(text)) {
      throw new Error('refused');
    }
    return sendChat(who, text, ...rest);
  };
  const out = await say(g, '!eyesonly roll skill stealth --sr', [g.sera.token]);
  assert.equal(lastRoll(g).total, null);
  assert.match(out, /Secret Roll.*Seraphina/s);
  assert.ok(g.logs.some((l) => l.includes('/sr failed: refused')));
  assert.ok(g.logs.some((l) => l.includes('inline roll failed: refused')));
});

test('sheet values are still found when getSheetItem or getAttrByName fails', async () => {
  const g = await game();
  const { token } = g.character('Simple', { attrs: { hit_dice: 1, strength_save_bonus: 4 } });
  g.sandbox.getSheetItem = async () => broken();
  g.sandbox.getAttrByName = broken;
  await g.command('!eyesonly roll save str', [token]);
  assert.equal(lastRoll(g).mod, 4);
  assert.ok(g.logs.some((l) => /getSheetItem\(.*\) failed: broken/.test(l)));
});

test("a 2024 sheet's store is read as text too, and a damaged one is ignored", async () => {
  const g = await game();
  const text = g.character('Text', { attrs: { store: JSON.stringify(store2024()) } });
  const bad = g.character('Bad', { attrs: { store: '{oops' } });
  const groups = (id) => Array.from(g.sandbox.GMEyesOnly.rolls(id), (r) => r.group);
  assert.ok(groups(text.ch.id).includes('passive'));
  assert.deepEqual(groups(bad.ch.id), ['check']);
});

test('a GM can roll a kept roll again', async () => {
  const g = await game();
  await g.command('!eyesonly roll save dex --dc 15', [g.sera.token]);
  const first = lastRoll(g);
  g.dice.push(18);
  const out = await say(g, `!eyesonly reroll ${first.id}`);
  const again = lastRoll(g);
  assert.notEqual(again.id, first.id);
  assert.equal(again.total, 23);
  assert.equal(again.dc, 15);
  assert.match(out, /Seraphina.*23.*Success/s);

  await g.command('!eyesonly dice 2d6');
  assert.match(await say(g, `!eyesonly reroll ${lastRoll(g).id}`), /cannot be rolled again/);
  assert.match(await say(g, '!eyesonly reroll gone'), /no longer kept/);
});

test('reveals can go to everyone, one roll or a whole group at a time', async () => {
  const g = await game();
  await g.command('!eyesonly roll skill stealth', [g.sera.token]);
  const single = await say(g, `!eyesonly reveal ${lastRoll(g).id} all`);
  assert.match(single, /Secret Roll Revealed/);
  assert.doesNotMatch(single, /^\/w/);

  g.dice.push(15, 5);
  await g.command('!eyesonly group skill perception --dc 12');
  const groupId = Object.keys(g.eoState().groups)[0];
  const before = g.chat.length;
  await g.command(`!eyesonly reveal group ${groupId} all`);
  assert.equal(g.chat.length, before + 1, 'one card for everyone');
  const out = g.chatSince(before);
  assert.doesNotMatch(out, /^\/w/);
  assert.match(out, /DC 12.*17.*Success.*7.*Failure/s);
  assert.ok(g.eoState().rolls.every((r) => r.revealed));

  assert.match(await say(g, '!eyesonly reveal gone'), /no longer kept/);
  assert.match(await say(g, '!eyesonly reveal group gone'), /no longer kept/);
});

test('several selected tokens make a group roll, or say the roll is unknown', async () => {
  const g = await game();
  const both = [g.sera.token, g.kil.token];
  assert.match(await say(g, '!eyesonly roll skill stealth --dc 10', both), /Group Roll: Stealth/);
  assert.match(await say(g, '!eyesonly roll skill flying', both), /Unknown roll: skill flying/);
});

test('group rolls name those who have no such roll, and say when nobody has', async () => {
  const g = await game();
  g.character('Valeros', { controlledby: 'p1', attrs: PF2_SHEET });
  assert.match(
    await say(g, '!eyesonly group save dex'),
    /Group Roll: Dexterity save.*No such roll for: Valeros/s
  );
  assert.match(await say(g, '!eyesonly group save luck'), /Nobody could make that roll/);
  assert.match(await say(g, '!eyesonly group'), /!eyesonly pick save --group/);
});

// The party

test('the party: everyone, nobody, those on the page, and how group rolls are made', async () => {
  const g = await game();
  g.character('Atala', { controlledby: 'p1', page: 'page2', attrs: { store: store2024() } });
  const party = () => decode(g.handout('GMEyesOnly - Party').get('notes'));
  await g.command('!eyesonly party none');
  assert.doesNotMatch(party(), /☑/);
  await g.command('!eyesonly party all');
  assert.match(party(), /☑ Atala/);
  assert.match(party(), /☑ Seraphina/);
  await g.command('!eyesonly party page');
  assert.match(party(), /☐ Atala/);
  assert.match(party(), /☑ Seraphina/);
  for (const [word, secrecy] of [
    ['super', 'ssr'],
    ['secret', 'sr'],
  ]) {
    await g.command(`!eyesonly party ${word}`);
    await g.command('!eyesonly group skill perception');
    assert.equal(lastRoll(g).secrecy, secrecy);
  }
});

// Commands that go wrong

test('commands explain what is missing or unknown', async () => {
  const g = await game();
  const ids = `--ids ${g.sera.token.id}`;
  const cases = [
    ['!eyesonly roll save', /Say which roll/],
    ['!eyesonly roll skill stealth', /Who is rolling/],
    [`!eyesonly roll skill flying ${ids}`, /Unknown roll: skill flying/],
    [`!eyesonly opts skill flying ${ids}`, /Unknown roll/],
    [`!eyesonly pick flying ${ids}`, /Unknown kind of roll: flying/],
    ['!eyesonly support maybe', /support yes, no or unknown/],
    ['!eyesonly set nonsense on', /Cannot set nonsense to "on"/],
    ['!eyesonly set language Klingon', /Cannot set language to "Klingon"/],
    ['!eyesonly dance', /Unknown command: dance/],
  ];
  for (const [command, expected] of cases) {
    assert.match(await say(g, command), expected, command);
  }
  assert.equal(rollCount(g), 0);
});

test('players cannot use GM commands or the party menu', async () => {
  const g = await game();
  for (const command of ['!eyesonly log', '!eyesonly set revealEvery on', '!eyesonly dance']) {
    const out = await say(g, command, [], 'p1');
    assert.match(out, /^\/w "Player One" .*Only the GM can do that/s, command);
  }
  assert.equal(await say(g, '!eyesonly kinds --group', [], 'p1'), '');
  assert.equal(g.eoState().config.revealEvery, false);
});

test("other Mods' commands and ordinary chat are left alone", async () => {
  const g = await game();
  assert.equal(await say(g, '!eyesonlyish roll'), '');
  const before = g.chat.length;
  await g.fire('chat:message', { type: 'general', content: '!eyesonly', playerid: 'gm1' });
  assert.equal(g.chat.length, before);
});

test('an unexpected error is logged and the GM is told', async () => {
  const g = await game();
  g.sandbox.findObjs = broken;
  assert.match(await say(g, '!eyesonly help'), /Something went wrong/);
  assert.ok(g.logs.some((l) => l.includes('broken')));
});

test('languages can be given in any case or by a short name', async () => {
  const g = await game();
  await g.command('!eyesonly set language FR');
  assert.equal(g.eoState().config.language, 'fr');
  await g.command('!eyesonly set language en');
  assert.equal(g.eoState().config.language, 'en-US');
});

test('the settings reset and the log clears', async () => {
  const g = await game();
  await g.command('!eyesonly set revealEvery on');
  await g.command('!eyesonly set reset');
  assert.equal(g.eoState().config.revealEvery, false);
  await g.command('!eyesonly roll skill stealth', [g.sera.token]);
  await g.command('!eyesonly log clear');
  assert.equal(rollCount(g), 0);
});

test('the log table has narrow cells, so all seven columns fit in long languages', async () => {
  const g = await game();
  await g.command('!eyesonly set language de');
  await g.command('!eyesonly dice 1d20+4 --dc 10');
  await g.command('!eyesonly log');
  const log = decode(g.handout('GMEyesOnly - Secret Rolls Log').get('notes'));
  // Seven headings and the seven cells of the roll
  assert.equal(log.match(/<t[hd] style="[^"]*padding:4px 3px;"/g)?.length, 14, log);
  await g.command('!eyesonly journal rebuild');
  const help = decode(g.handout('GMEyesOnly - Help').get('notes'));
  assert.doesNotMatch(help, /padding:4px 3px/, 'other tables keep their padding');
});

test('rebuilding the handouts puts right whatever was done to them', async () => {
  const g = await game();
  await g.command('!eyesonly party');
  await g.command('!eyesonly log');
  const names = ['Help', 'Party', 'Secret Rolls Log'].map((n) => `GMEyesOnly - ${n}`);
  names.forEach((name) => g.handout(name).set('notes', 'old'));
  const help = g.handout(names[0]);
  help.set({ controlledby: 'p1', avatar: '' });
  g.add('handout', { name: names[0] });
  await g.command('!eyesonly journal rebuild');
  for (const name of names) {
    assert.notEqual(g.handout(name).get('notes'), 'old', name);
  }
  assert.equal(g.sandbox.findObjs({ _type: 'handout', name: names[0] }).length, 1);
  assert.equal(help.get('controlledby'), '');
  assert.notEqual(help.get('avatar'), '');
});

test('the status card names the Mods it works with', async () => {
  const out = await say(await gameWithTracker(), '!eyesonly status');
  assert.match(out, /DeathTracker 1\.1\.0/);
});

test('a damaged saved state is repaired at start-up', async () => {
  const g = createSandbox({
    state: {
      GMEyesOnly: {
        rolls: {},
        party: { ticked: 'x' },
        support: { status: 'perhaps' },
        triggers: 'none',
      },
    },
  });
  await g.ready();
  const s = JSON.parse(JSON.stringify(g.eoState()));
  assert.deepEqual(s.rolls, []);
  assert.deepEqual(s.party.ticked, {});
  assert.equal(s.support.status, 'unknown');
  assert.deepEqual(s.triggers, {});
});

test('only so many rolls and groups are kept, the oldest going first', async () => {
  const g = await game();
  await g.command('!eyesonly group skill perception');
  const s = g.eoState();
  const [first] = s.rolls;
  s.rolls.push(...Array.from({ length: 300 }, (_, i) => ({ ...first, id: `roll${i}` })));
  const [group] = Object.values(s.groups);
  for (let i = 0; i < 40; i += 1) {
    s.groups[`group${i}`] = { ...group, id: `group${i}`, at: i };
  }
  await g.command('!eyesonly group skill perception');
  assert.equal(s.rolls.length, 200);
  assert.ok(!s.rolls.some((r) => r.id === first.id));
  assert.equal(Object.keys(s.groups).length, 30);
  assert.ok(s.groups[group.id], 'the newest are kept');
});

// Rolls typed in chat, and other Mods

test('a typed secret roll gets a card when every roll should have Reveal', async () => {
  const g = await game();
  await g.command('!eyesonly set revealEvery on');
  const before = g.chat.length;
  await g.typed('p1', 'sr', '1d20+3');
  assert.match(g.chatSince(before), /Player One.*!eyesonly reveal /s);
  const n = rollCount(g);
  // A result that cannot be read, and another Mod's secret roll, are not logged.
  await g.fire('chat:message', { type: 'secretrollresult', playerid: 'p1', content: 'x' });
  await g.fire('chat:message', { type: 'secretrollresult', playerid: 'API', content: '{}' });
  assert.equal(rollCount(g), n);
});

test('a check macro the GM made is put right, and not deleted', async () => {
  const g = await game();
  const own = g.add('macro', { name: 'EyesOnlyCheck', action: 'old', visibleto: 'all' });
  await g.command('!eyesonly check');
  assert.equal(g.sandbox.findObjs({ _type: 'macro', name: 'EyesOnlyCheck' }).length, 1);
  assert.equal(own.get('action'), '/sr 1d1[GMEyesOnly check]');
  assert.equal(own.get('visibleto'), '');
  await g.typed('gm1', 'sr', '1d1[GMEyesOnly check]');
  assert.ok(g.objects.has(own.id));
});

test('the API: listeners, reveal, support and unknown rolls', async () => {
  const g = await game();
  const api = g.sandbox.GMEyesOnly;
  const heard = [];
  api.onRoll(broken);
  api.onRoll((r) => heard.push(r));
  api.onRoll('not a function');
  const before = g.chat.length;
  const record = await api.roll({
    id: g.sera.ch.id,
    group: 'skill',
    roll: 'stealth',
    secrecy: 'sr',
    card: false,
  });
  assert.equal(g.chat.length, before, 'no card when the Mod asks for none');
  assert.equal(record.secrecy, 'sr');
  assert.equal(heard.length, 1);
  assert.equal(heard[0].id, record.id);
  assert.ok(g.logs.some((l) => l.includes('a roll listener failed: broken')));

  assert.equal(api.reveal('gone'), false);
  assert.equal(api.reveal(record.id), true);
  assert.equal(lastRoll(g).revealed, true);
  assert.equal(api.secretRollSupport(), 'unknown');
  assert.equal(await api.roll({ id: g.sera.ch.id, group: 'skill', roll: 'flying' }), null);
  assert.equal(await api.roll(), null);
  const saves = api.rolls(g.sera.ch.id).find((r) => r.group === 'save');
  assert.deepEqual(Array.from(saves.rolls), ['str', 'dex', 'con', 'int', 'wis', 'cha']);
});
