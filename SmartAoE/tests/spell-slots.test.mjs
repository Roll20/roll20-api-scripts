/* Spell slots: --slot on the spell templates, the Spell slots setting, and giving a slot back. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));

/** A game with a 2024 caster (slots used, counting up) and a 2014 one (slots left, counting down), and a player. */
async function game({ used = 1, total = 3, left = 2 } = {}) {
  const api = createSandbox();
  api.add('player', { _id: 'p1', displayname: 'Pat', _displayname: 'Pat', color: '#00ff00' });
  api.add('player', { _id: 'p2', displayname: 'Sam', _displayname: 'Sam', color: '#0000ff' });
  const sheet = {};
  for (let level = 1; level <= 9; level += 1) {
    sheet[`lvl${level}_slots_expended`] = used;
    sheet[`lvl${level}_slots_total`] = total;
  }
  const beacon = api.character('Wizard', { controlledby: 'p1', sheet, left: 385, top: 385 });
  const legacy = api.character('Cleric', {
    controlledby: 'p1',
    attrs: { lvl3_slots_expended: left, lvl3_slots_total: 3, ki: [5, 6] },
    left: 805,
    top: 805,
  });
  const goblin = api.character('Goblin', { left: 595, top: 385, bar1: [20, 20] }).token;
  await api.ready();
  const say = async (content, tokens = [beacon.token], player = 'p1') => {
    const from = api.chat.length;
    await api.command(content, tokens, player);
    await wait();
    return api.chatSince(from);
  };
  const usedSlots = (level = 3) => api.sheets.get(beacon.ch.id)[`lvl${level}_slots_expended`];
  const attr = (name) => api.ofType('attribute').find((a) => a.attrs.name === name).attrs.current;
  const links = () => api.aoeState().links;
  const control = () => api.objects.get(links()[0].controlTokID);
  return { api, say, beacon, legacy, goblin, usedSlots, attr, links, control };
}

/** The commands of the buttons in some chat, by their text. */
const buttons = (chat) =>
  Object.fromEntries(
    [...chat.matchAll(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map((m) => [
      m[2]
        .replaceAll(/<[^>]*>/g, ' ')
        .replaceAll(/\s+/g, ' ')
        .trim(),
      m[1],
    ]),
  );

test('--slot|N marks a slot of that level off the 2024 sheet, and the 2014 one', async () => {
  const g = await game();
  assert.match(await g.say('!smartaoe spell fireball --slot|3'), /Level 3 slots: 1 used\. Now 2 of 3 used/);
  assert.equal(g.usedSlots(), 2);
  await g.say('!smartaoe spell fireball --dc|15 --slot|5 --saveFormula|5eDEX');
  assert.deepEqual([g.usedSlots(3), g.usedSlots(5)], [2, 2]);
  assert.match(await g.say('!smartaoe spell fireball --slot|3', [g.legacy.token]), /Level 3 slots reduced by 1/);
  assert.equal(g.attr('lvl3_slots_expended'), 1);
  assert.equal(g.links().length, 3);
});

test('with no slots left nothing is drawn', async () => {
  const g = await game({ used: 3 });
  assert.match(await g.say('!smartaoe spell fireball --slot|3'), /Not enough Level 3 slots!/);
  assert.equal(g.links().length, 0);
  assert.equal(g.usedSlots(), 3);
});

test('a typed command without --slot, or with none, spends nothing, whatever the setting', async () => {
  const g = await game();
  await g.say('!smartaoe set spellSlots on', [], 'gm1');
  for (const extra of ['', ' --slot|none', ' --slot|no', ' --slot|0', ' --slot|3 --slot|none']) {
    assert.doesNotMatch(await g.say(`!smartaoe spell fireball${extra}`), /slot/i, extra);
  }
  assert.equal(g.usedSlots(), 1);
  assert.equal(g.links().length, 5);
});

test('a level the spell cannot use, and a spell without slots, are refused by name', async () => {
  const g = await game();
  for (const slot of ['2', '10', 'x', '', '3.5']) {
    const chat = await g.say(`!smartaoe spell fireball --slot|${slot}`);
    assert.match(chat, /Write --slot\|3 to --slot\|9 for Fireball/, slot);
  }
  for (const spell of ['swordBurst', 'dragonsBreath']) {
    assert.match(await g.say(`!smartaoe spell ${spell} --slot|3`), /doesn’t use a spell slot here/, spell);
  }
  assert.equal(g.links().length, 0);
  assert.match(await g.say('!smartaoe {{ --aoeType|circle, float --slot|3 }}'), /Unknown parameter: --slot/);
});

test('the spell list asks only with the setting on, from the spell’s own level, and never for cantrips or features', async () => {
  const g = await game();
  assert.doesNotMatch(await g.say('!smartaoe spells all'), /--slot/);
  await g.say('!smartaoe set spellSlots on', [], 'gm1');
  const list = buttons(await g.say('!smartaoe spells all'));
  const command = (name) => list[name] ?? list[`${name} ⟳`];
  const levels = (name) => [...command(name).matchAll(/,(\d|none)(?=[|}]|&#12[45];)/g)].map((m) => m[1]).join('');
  assert.equal(levels('Fireball'), '3456789none');
  assert.equal(levels('Burning Hands'), '123456789none');
  assert.equal(levels("Tasha's Caustic Brew") || levels('Tasha&#39;s Caustic Brew'), '123456789none');
  assert.equal(levels('Synaptic Static'), '56789none');
  assert.equal(levels('Meteor Swarm'), '9none');
  const silent = Object.entries(list).filter(([, c]) => /smartaoe spell /.test(c) && !c.includes('--slot'));
  assert.deepEqual(silent.map(([, c]) => c.split(' ')[2]).sort(), [
    'breathCone',
    'breathLine',
    'dragonsBreath',
    'eldritchCannonDetonate',
    'eldritchCannonFlame',
    'swordBurst',
    'wordOfRadiance',
  ]);
});

test('--slot|ask asks in a card, keeps the rolls and the caster, and places one area', async () => {
  const g = await game();
  const ask = await g.say('!smartaoe spell fireball --slot|ask --damageFormula1|[[2*6]] --autoApply|true');
  assert.match(ask, /^\/w "Pat"/);
  assert.equal(g.links().length, 0);
  const choices = buttons(ask);
  assert.deepEqual(Object.keys(choices), [
    'Level 3',
    'Level 4',
    'Level 5',
    'Level 6',
    'Level 7',
    'Level 8',
    'Level 9',
    'No slot',
  ]);
  assert.match(await g.say(choices['Level 4'], [], 'p2'), /Only the GM and the player who cast/);
  await g.say(choices['Level 4'], []);
  assert.equal(g.usedSlots(4), 2);
  await g.api.move(g.control(), 595, 385);
  await g.say(`!smarttrigger ${g.links()[0].controlTokID}`);
  assert.equal(g.goblin.attrs.bar1_value, 8);
  assert.match(await g.say(choices['Level 3'], []), /placed already/);
  assert.equal(g.usedSlots(3), 1);
});

test('a question can be answered again when there was no slot of the level chosen', async () => {
  const g = await game();
  g.api.sheets.get(g.beacon.ch.id).lvl3_slots_expended = 3;
  const choices = buttons(await g.say('!smartaoe spell fireball --slot|ask'));
  assert.match(await g.say(choices['Level 3'], []), /Not enough/);
  await g.say(choices['No slot'], []);
  assert.equal(g.links().length, 1);
});

test('--slot|ask places a cantrip without asking, and a Mod’s question goes to its player', async () => {
  const g = await game();
  await g.say('!smartaoe spell wordOfRadiance --slot|ask');
  assert.equal(g.links().length, 1);
  const command = `!smartaoe spell fireball --slot|ask --selectedID|${g.beacon.token.id}`;
  const ask = await g.say(`${command} --playerID|p1`, [], 'API');
  assert.match(ask, /^\/w "Pat"/);
  await g.say(buttons(ask)['Level 3'], []);
  assert.equal(g.usedSlots(), 2);
  assert.match(await g.say(command, [], 'API'), /^\/w gm/);
});

test('only the last 30 questions are kept', async () => {
  const g = await game();
  const first = buttons(await g.say('!smartaoe spell fireball --slot|ask'));
  for (let i = 0; i < 30; i += 1) await g.api.command('!smartaoe spell fireball --slot|ask', [g.beacon.token], 'p1');
  assert.match(await g.say(first['Level 3'], []), /too old/);
});

for (const [how, remove] of [
  ['deleted', async (g) => g.control().remove()],
  ['removed with !smartremove', (g) => g.say('!smartremove', [g.control()])],
  [
    'deleted while the sandbox was stopped',
    async (g) => {
      g.api.objects.delete(g.links()[0].controlTokID);
      await g.api.move(g.beacon.token, 455, 385);
    },
  ],
]) {
  test(`an area ${how} before it was triggered offers its slot back, once`, async () => {
    const g = await game();
    await g.say('!smartaoe spell darkness --slot|2');
    assert.equal(g.usedSlots(2), 2);
    const from = g.api.chat.length;
    await remove(g);
    const offer = g.api.chatSince(from);
    assert.match(offer, /\/w "Pat".*Level 2 slots: 1 used for an area that was removed before it was triggered/s);
    assert.equal(g.usedSlots(2), 2, 'never without asking');
    const giveBack = buttons(offer)['Give back the slot'];
    assert.match(await g.say(giveBack, [], 'p2'), /Only the GM and the player who cast/);
    const [first, second] = await Promise.all([g.say(giveBack, []), g.say(giveBack, [])]);
    assert.match(first + second, /1 given back/);
    assert.equal(g.usedSlots(2), 1);
    assert.match(await g.say(giveBack, []), /nothing to give back/);
    assert.equal(g.usedSlots(2), 1);
  });
}

test('an area that was triggered, or cost nothing, offers nothing back', async () => {
  const g = await game();
  await g.say('!smartaoe spell darkness --slot|2');
  await g.api.move(g.control(), 595, 385);
  await g.say(`!smarttrigger ${g.links()[0].controlTokID}`);
  assert.doesNotMatch(await g.say('!smartremove', [g.control()]), /triggered/);
  const from = g.api.chat.length;
  await g.say('!smartaoe spell fireball --slot|3');
  await g.api.move(g.control(), 595, 385);
  await g.say(`!smarttrigger ${g.links()[0].controlTokID}`); //an instant area goes by itself
  await g.say('!smartaoe spell fireball --slot|none');
  await g.say('!smartremove', [g.control()]);
  assert.doesNotMatch(g.api.chatSince(from), /Give back/);
});

test('any --resource is offered back, never past where it started', async () => {
  const g = await game();
  const cast = async () => {
    await g.say('!smartaoe {{ --aoeType|circle, float --radius|10ft --resource|ki,2,Ki }}', [g.legacy.token]);
    return buttons(await g.say('!smartremove', [g.control()]))['Give back'];
  };
  await g.say(await cast(), []);
  assert.equal(g.attr('ki'), 5);
  const offer = await cast();
  const ki = g.api.ofType('attribute').find((a) => a.attrs.name === 'ki');
  ki.attrs.current = 5; //2 of the 3 regained some other way: only 1 more fits
  assert.match(await g.say(offer, []), /Ki: 1 given back/);
  assert.equal(ki.attrs.current, 6);
  const late = await cast();
  ki.attrs.current = 6;
  assert.match(await g.say(late, []), /Ki: nothing to give back/);
  assert.equal(ki.attrs.current, 6);
});

test('a rest before the slot is given back leaves a full set of slots', async () => {
  const g = await game({ left: 3 });
  await g.say('!smartaoe spell fireball --slot|3', [g.legacy.token]);
  const legacy = buttons(await g.say('!smartremove', [g.control()]))['Give back the slot'];
  await g.say('!smartaoe spell fireball --slot|3');
  const beacon = buttons(await g.say('!smartremove', [g.control()]))['Give back the slot'];
  g.api.ofType('attribute').find((a) => a.attrs.name === 'lvl3_slots_expended').attrs.current = 3;
  g.api.sheets.get(g.beacon.ch.id).lvl3_slots_expended = 0;
  assert.match(await g.say(legacy, []), /nothing to give back/);
  assert.match(await g.say(beacon, []), /nothing to give back/);
  assert.equal(g.attr('lvl3_slots_expended'), 3);
  assert.equal(g.usedSlots(), 0);
});

test('a slot the sheet will not take back can be tried again', async () => {
  const g = await game();
  await g.say('!smartaoe spell fireball --slot|3');
  const giveBack = buttons(await g.say('!smartremove', [g.control()]))['Give back the slot'];
  const { setSheetItem } = g.api.sandbox;
  g.api.sandbox.setSheetItem = async () => {
    throw new Error('no');
  };
  assert.match(await g.say(giveBack, []), /Could not give back Level 3 slots/);
  g.api.sandbox.setSheetItem = setSheetItem;
  const sheet = g.api.sheets.get(g.beacon.ch.id);
  delete sheet.lvl3_slots_expended;
  assert.match(await g.say(giveBack, []), /"lvl3_slots_expended" was not found/);
  sheet.lvl3_slots_expended = 2;
  await g.say(giveBack, [], 'gm1');
  assert.equal(g.usedSlots(), 1);
});

test('an offer survives !smartclearcache', async () => {
  const g = await game();
  await g.say('!smartaoe spell fireball --slot|3');
  const giveBack = buttons(await g.say('!smartremove', [g.control()]))['Give back the slot'];
  await g.say('!smartclearcache', [], 'gm1');
  await g.say(giveBack, []);
  assert.equal(g.usedSlots(), 1);
});

test('a --resource cost of 0 spends nothing and says nothing', async () => {
  const g = await game({ used: 3 });
  const chat = await g.say('!smartaoe spell fireball --resource|lvl3_slots_expended,0,Level 3 slots');
  assert.doesNotMatch(chat, /Level 3 slots/);
  assert.equal(g.links().length, 1);
  assert.equal(g.usedSlots(), 3);
});
