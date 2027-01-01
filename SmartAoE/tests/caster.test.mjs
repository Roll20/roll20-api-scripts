/* Who casts an AoE and with what save DC: --selectedID, --dc from the sheet, and !smartremove on an AoE's own token. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const FIREBALL = '!smartaoe spell fireball --damageFormula1|20 --damageType1|fire --saveFormula|<<1d20+30>>';

/** A game with a wizard (DC 15), a cleric (DC 13) and an ogre (DC 0, as a D&D 2024 sheet gives). */
async function game({ page = 'page1' } = {}) {
  const api = createSandbox();
  const wizard = api.character('Wizard', { left: 385, top: 385, page, sheet: { spell_save_dc: 15 } });
  const cleric = api.character('Cleric', { left: 385, top: 1225, sheet: { spell_save_dc: 13 } });
  const ogre = api.character('Ogre', { left: 1225, top: 1225, sheet: { spell_save_dc: 0 } });
  await api.ready();
  return { api, wizard, cleric, ogre };
}

/** Casts, and gives the new link (undefined when refused) and what was said. */
async function cast({ api }, options, selected = [], playerid = 'gm1') {
  const from = api.chat.length;
  await api.command(`${FIREBALL} ${options}`, selected, playerid);
  return { link: api.aoeState().links.at(-1), said: api.chatSince(from) };
}

// ---- the save DC ----

test('--dc reads a named value from the sheet of the caster, not of the selected token', async () => {
  const g = await game();
  const { link } = await cast(g, `--selectedID|${g.wizard.ch.id} --dc|spell_save_dc`, [g.cleric.token]);
  assert.equal(link.originTokID, g.wizard.token.id);
  assert.equal(link.DC, 15);
});

test('--dc reads an attribute on a sheet that has no live value', async () => {
  const g = await game();
  const mage = g.api.character('Mage', { left: 875, top: 875, attrs: { spell_save_dc: '16' } });
  assert.equal((await cast(g, '--dc|spell_save_dc', [mage.token])).link.DC, 16);
});

test('the live sheet wins over a leftover attribute', async () => {
  const g = await game();
  g.api.add('attribute', { _characterid: g.wizard.ch.id, name: 'spell_save_dc', current: '9', max: '' });
  assert.equal((await cast(g, '--dc|spell_save_dc', [g.wizard.token])).link.DC, 15);
});

for (const [name, options, complaint] of [
  ['blank', '--dc|', /--dc is blank, 0 or not a number/],
  ['0', '--dc|0', /--dc is blank, 0 or not a number/],
  ['a value the sheet gives as 0', '--dc|spell_save_dc', /save DC for Ogre: "spell_save_dc" is missing/],
  ['a value the sheet does not have', '--dc|no_such_value', /save DC for Ogre: "no_such_value" is missing/],
]) {
  test(`a save DC that is ${name} is refused`, async () => {
    const g = await game();
    const { link, said } = await cast(g, options, [g.ogre.token]);
    assert.equal(link, undefined);
    assert.match(said, complaint);
  });
}

for (const [typed, dc] of [
  ['13+4', 17],
  ['13 + 4', 17],
  ['13+-1', 12],
  ['13++4', 17],
  ['13--2', 15],
  ['10+4-2+1', 13],
  ['-5+2', -3],
  ['+15', 15],
  ['[[13+4]]', 17],
  ['[[13]]+4', 17],
]) {
  test(`--dc|${typed} is ${dc}`, async () => {
    const g = await game();
    assert.equal((await cast(g, `--dc|${typed}`, [g.ogre.token])).link.DC, dc);
  });
}

for (const typed of ['13+', '13*2', '13+two', '15ft', '1 5', '4-4']) {
  test(`--dc|${typed} is refused, not cut short`, async () => {
    const g = await game();
    const { link, said } = await cast(g, `--dc|${typed}`, [g.ogre.token]);
    assert.equal(link, undefined);
    assert.match(said, /--dc is blank, 0 or not a number/);
  });
}

test('a token with no character cannot give a DC', async () => {
  const g = await game();
  g.ogre.token.set('represents', '');
  assert.match((await cast(g, '--dc|spell_save_dc', [g.ogre.token])).said, /Could not read a save DC/);
});

test('a bad DC does not matter when no save is rolled', async () => {
  for (const dc of ['', '0', 'spell_save_dc']) {
    const g = await game();
    const from = `!smartaoe {{ --aoeType|circle, float --radius|10ft --damageFormula1|5 --dc|${dc} }}`;
    await g.api.command(from, [g.ogre.token]);
    assert.equal(g.api.aoeState().links.length, 1, `--dc|${dc}`);
  }
});

test('a typed number still works, and one below 0 lets every target pass', async () => {
  const g = await game();
  assert.equal((await cast(g, '--dc|-5', [g.ogre.token])).link.DC, -5);
  assert.equal((await cast(g, '--dc|17', [g.ogre.token])).link.DC, 17);
});

// ---- the caster ----

test('characters that share a name are told apart by their id', async () => {
  const g = await game();
  const twin = g.api.character('Wizard', { left: 1085, top: 385, sheet: { spell_save_dc: 11 } });
  assert.equal((await cast(g, `--selectedID|${twin.ch.id} --dc|spell_save_dc`)).link.DC, 11);
  const second = await cast(g, `--selectedID|${g.wizard.ch.id} --dc|spell_save_dc`);
  assert.equal(second.link.originTokID, g.wizard.token.id);
  assert.equal(second.link.DC, 15);
});

test('of several tokens of one character, the selected one casts', async () => {
  const g = await game();
  const other = g.api.add('graphic', { ...g.wizard.token.attrs, _id: '-other', left: 1085 });
  const options = `--selectedID|${g.wizard.ch.id} --dc|spell_save_dc`;
  const none = await cast(g, options);
  assert.equal(none.link, undefined);
  assert.match(none.said, /There are 2 tokens of Wizard on the page/);
  assert.match((await cast(g, options, [g.ogre.token])).said, /Select the one that is casting/);
  assert.equal((await cast(g, options, [other])).link.originTokID, '-other');
});

test('a token id picks one of several tokens with nothing selected', async () => {
  const g = await game();
  g.api.add('graphic', { ...g.wizard.token.attrs, _id: '-other', left: 1085 });
  assert.equal((await cast(g, '--selectedID|-other --dc|12')).link.originTokID, '-other');
});

test('the GM’s own page is searched before the player ribbon’s', async () => {
  const g = await game({ page: 'page2' });
  g.api.add('page', { ...g.api.objects.get('page1').attrs, _id: 'page2' });
  const options = `--selectedID|${g.wizard.ch.id} --dc|spell_save_dc`;
  assert.match((await cast(g, options)).said, /Could not find the caster/);
  g.api.objects.get('gm1').set('_lastpage', 'page2');
  assert.equal((await cast(g, options)).link.originTokID, g.wizard.token.id);
});

test('a player on a page of their own casts there', async () => {
  const g = await game({ page: 'page2' });
  g.api.add('page', { ...g.api.objects.get('page1').attrs, _id: 'page2' });
  g.api.add('player', { _id: 'pl', displayname: 'Player' });
  g.api.campaign.set('playerspecificpages', { pl: 'page2' });
  const { link } = await cast(g, `--selectedID|${g.wizard.ch.id} --dc|spell_save_dc`, [], 'pl');
  assert.equal(link.originTokID, g.wizard.token.id);
});

test('a player is not told about a hidden token', async () => {
  const g = await game();
  g.api.add('player', { _id: 'pl', displayname: 'Player' });
  g.api.add('graphic', { ...g.wizard.token.attrs, _id: '-hidden', layer: 'gmlayer' });
  const { link } = await cast(g, `--selectedID|${g.wizard.ch.id} --dc|spell_save_dc`, [], 'pl');
  assert.equal(link.originTokID, g.wizard.token.id);
});

test('a blank --selectedID uses the selected token', async () => {
  const g = await game();
  assert.equal((await cast(g, '--selectedID| --dc|spell_save_dc', [g.cleric.token])).link.DC, 13);
  assert.match((await cast(g, '--selectedID| --dc|12')).said, /Select the caster/);
});

test('another Mod can pass a character id, and is told when it means nothing', async () => {
  const g = await game();
  const mod = (id) => cast(g, `--selectedID|${id} --playerID|gm1 --dc|spell_save_dc`, [], 'API');
  assert.equal((await mod(g.wizard.ch.id)).link.originTokID, g.wizard.token.id);
  assert.match((await mod('-nope')).said, /Could not find the caster/);
});

// ---- !smartremove ----

for (const [what, options, ids] of [
  ['a control token', '--aoeType|circle, float --radius|10ft', (link) => link.controlTokID],
  ['one end of a wall', '--aoeType|wall --radius|30ft', (link) => link.controlTokID],
  ['the other end of a wall', '--aoeType|wall --radius|30ft', (link) => link.originTokID],
]) {
  test(`!smartremove with ${what} leaves nothing of the AoE`, async () => {
    const g = await game();
    const before = new Set(g.api.ofType('graphic').map((t) => t.id));
    await g.api.command(`!smartaoe {{ ${options} }}`, [g.wizard.token]);
    await g.api.command(`!smartremove ${ids(g.api.aoeState().links[0])}`);
    assert.equal(g.api.aoeState().links.length, 0);
    assert.deepEqual(new Set(g.api.ofType('graphic').map((t) => t.id)), before);
  });
}

test('!smartremove keeps a caster that is its own control token', async () => {
  const g = await game();
  await g.api.command('!smartaoe {{ --aoeType|circle, float --radius|10ft --controlTokName|self }}', [g.wizard.token]);
  assert.equal(g.api.aoeState().links.length, 1);
  await g.api.command('!smartremove', [g.wizard.token]);
  assert.equal(g.api.aoeState().links.length, 0);
  assert.ok(g.api.objects.has(g.wizard.token.id));
});
