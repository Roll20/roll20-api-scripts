/* The chat commands' less common paths: calls by other Mods, spell slots, bad options and missing tokens. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createSandbox } from './roll20-stub.mjs';

globalThis._ = createRequire(import.meta.url)('underscore');
globalThis.log = () => {};
const { normalizeLocale, getLocale, t, tRaw, getDirectionStyle } = await import('../src/i18n.js');
const { toFullColor } = await import('../src/links.js');
const { hasBeaconMagicResistance, sheetValueToString, sortTokenRollsByLayer, extractDiceRoll } =
  await import('../src/parsing.js');

/** A game with one wizard in it. */
async function game(options = {}) {
  const api = createSandbox({ setup: options.setup });
  const { token: caster, ch } = api.character('Wizard', { left: 315, top: 315, ...options.caster });
  await api.ready();
  return { api, caster, ch };
}

/** Sends a !smartaoe command, by default with the wizard selected; returns the chat it made. */
async function aoe({ api, caster }, options, playerid = 'gm1', selected = [caster]) {
  const from = api.chat.length;
  await api.command(`!smartaoe {{ ${options} }}`, selected, playerid);
  return api.chatSince(from);
}

const links = (g) => g.api.aoeState().links;
const BURST = '--aoeType|circle, float --radius|10ft';

// ---- calls by other Mods ----

test('another Mod can make an AoE when it says who for', async () => {
  const g = await game();
  await aoe(
    g,
    `${BURST} --selectedID|${g.caster.id} --playerID|p1 --aoeColor|player --aoeOutlineColor|player`,
    'API',
    [],
  );
  assert.equal(links(g).length, 1);
  assert.match(JSON.stringify(links(g)[0]), /#00ff00/, 'the player’s own colour');
});

test('another Mod that leaves out the ids is told they are needed', async () => {
  const g = await game();
  assert.match(await aoe(g, `${BURST} --selectedID|${g.caster.id}`, 'API', []), /must pass both/);
  assert.equal(links(g).length, 0);
});

test('another Mod that gives no real player is refused, and only the GM is told', async () => {
  const g = await game();
  for (const id of ['', 'nobody']) {
    const said = await aoe(g, `${BURST} --selectedID|${g.caster.id} --playerID|${id}`, 'API', []);
    assert.ok(said.startsWith('/w gm '), said.slice(0, 60));
    assert.match(said, /no player has the id/);
    assert.ok(said.includes(`(${id})`) || said.includes(`&quot;${id}&quot;`) || said.includes(`"${id}"`), said);
    assert.doesNotMatch(said, /undefined/);
  }
  assert.match(await aoe(g, BURST, 'API', [g.caster]), /^\/w gm .*must pass both/s);
  assert.equal(links(g).length, 0);
});

// ---- --once ----

const ONCE = `${BURST} --once|abc123`;

test('--once: the first click places the AoE, and whoever clicks later is told', async () => {
  const g = await game({ caster: { controlledby: 'p1' } });
  await aoe(g, ONCE, 'p1');
  assert.equal(links(g).length, 1);
  assert.match(await aoe(g, ONCE), /^\/w "[^"]+" .*no longer available/s);
  const hidden = await aoe(g, `${ONCE} --selectedID|${g.caster.id} --playerID|p1`, 'API', []);
  assert.match(hidden, /^\/w "[^"]+" .*no longer available/s);
  assert.equal(links(g).length, 1);
  await aoe(g, `${BURST} --once|next`);
  await aoe(g, BURST);
  await aoe(g, BURST);
  assert.equal(links(g).length, 4, 'another id, and none at all, are not held back');
});

test('--once: two clicks at the same moment place one AoE', async () => {
  const g = await game();
  await Promise.all([aoe(g, ONCE), aoe(g, ONCE)]);
  assert.equal(links(g).length, 1);
});

test('--once: a try that fails does not use the button up', async () => {
  const g = await game();
  assert.match(await aoe(g, `${ONCE} --dc|no_such_value --saveFormula|5eDEX`), /save DC|--dc/);
  assert.match(await aoe(g, `${ONCE} --offset|-500, 0`), /off the map/);
  assert.equal(links(g).length, 0);
  await aoe(g, ONCE);
  assert.equal(links(g).length, 1);
});

test('--once: an id that is blank or was never filled in is refused', async () => {
  const g = await game();
  for (const id of ['', '${rollid}']) {
    assert.match(await aoe(g, `${BURST} --once|${id}`), /--once needs an id that is new for each roll/);
  }
  assert.equal(links(g).length, 0);
});

test('--once: works after a spell template and a restart, and forgets the oldest ids', async () => {
  const g = await game();
  await g.api.command('!smartaoe spell fireball --once|abc123', [g.caster]);
  assert.deepEqual([...g.api.aoeState().once], ['abc123']);
  g.api.aoeState().once = Array.from({ length: 200 }, (_, i) => `id${i}`);
  await aoe(g, ONCE);
  assert.equal(g.api.aoeState().once.length, 200);
  assert.ok(!g.api.aoeState().once.includes('id0'));
  assert.match(await aoe(g, ONCE), /no longer available/);
});

test('--selectedID takes a character’s id, and finds its token on the players’ page', async () => {
  const g = await game();
  await aoe(g, `${BURST} --selectedID|${g.ch.id}`, 'gm1', []);
  assert.equal(links(g)[0].originTokID, g.caster.id);

  const other = await game();
  other.caster.set('_pageid', 'elsewhere');
  assert.match(await aoe(other, `${BURST} --selectedID|${other.ch.id}`, 'gm1', []), /Could not find the caster/);
});

// ---- resources ----

const wizardWith = (attrs, sheet = {}) => game({ caster: { attrs, sheet } });
const attribute = (g, name) => g.api.ofType('attribute').find((a) => a.attrs.name === name);

test('--resource spends one use, and refuses when there are too few', async () => {
  const g = await wizardWith({ ki: [1, 5] });
  await aoe(g, `${BURST} --resource|ki`);
  assert.equal(attribute(g, 'ki').get('current'), 0);
  assert.match(await aoe(g, `${BURST} --resource|ki,1,Ki points`), /Not enough Ki points! Current Ki points = 0/);
  assert.equal(links(g).length, 1);
});

test('a resource that counts up stops at its maximum', async () => {
  const g = await wizardWith({ used: [1, 2] });
  await aoe(g, `${BURST} --resource|used,1,Slots,max`);
  assert.equal(attribute(g, 'used').get('current'), 2);
  assert.match(await aoe(g, `${BURST} --resource|used,1,Slots,max`), /Not enough Slots! Slots used = 2 of 2/);
  assert.match(await aoe(g, `${BURST} --resource|used,1,Slots,2`), /2 of 2/, 'the limit as a plain number');
});

test('a resource or limit that is missing or not a number is reported, and no AoE is made', async () => {
  const g = await wizardWith({ ki: [1, 5], text: ['lots', ''] });
  assert.match(await aoe(g, `${BURST} --resource|nothing`), /Resource "nothing" was not found/);
  assert.match(await aoe(g, `${BURST} --resource|text`), /text is not a number \(lots\)/);
  assert.match(await aoe(g, `${BURST} --resource|ki,1,Ki,nothing`), /The limit for Ki \("nothing"\) was not found/);
  assert.match(await aoe(g, `${BURST} --resource|ki,1,Ki,text`), /not a number \(lots\)/);
  assert.equal(attribute(g, 'ki').get('current'), 1);
  assert.equal(links(g).length, 0);
});

test('a 2024 sheet that will not take the new value stops the AoE', async () => {
  const g = await wizardWith({}, { ki: 3 });
  g.api.sandbox.setSheetItem = async () => {
    throw new Error('read only');
  };
  assert.match(await aoe(g, `${BURST} --resource|ki,1,Ki`), /Could not update Ki/);
  assert.equal(links(g).length, 0);
});

/** Makes Roll20 refuse to make drawings. */
const refuseDrawings = ({ api }) => {
  const { createObj } = api.sandbox;
  api.sandbox.createObj = (type, attrs) => (/^path/.test(type) ? undefined : createObj(type, attrs));
};

for (const [shape, options] of [
  ['with a control token', BURST],
  ['around the caster', `${BURST} --controlTokName|self`],
  ['of a wall', '--aoeType|wall --radius|30ft --width|5ft'],
]) {
  test(`an AoE ${shape} that cannot be drawn costs nothing`, async () => {
    const g = await wizardWith({ ki: [2, 5] }, { slots: 1, slots_total: 4 });
    const sound = g.api.add('jukeboxtrack', { title: 'Boom', playing: false });
    refuseDrawings(g);
    const extras = '--casterCondition|blue --spawnSound|Boom';
    for (const resource of ['ki,1,Ki', 'slots,1,Slots,slots_total']) {
      const chat = await aoe(g, `${options} ${extras} --resource|${resource}`);
      assert.match(chat, /could not make the AoE drawing/);
      assert.doesNotMatch(chat, /reduced by|used\. Now/, 'no word of a cost');
    }
    assert.equal(attribute(g, 'ki').get('current'), 2);
    assert.equal(g.api.sheets.get(g.ch.id).slots, 1);
    assert.equal(g.caster.get('statusmarkers'), '');
    assert.equal(sound.get('playing'), false);
    // being out of the resource is still what is said first
    assert.match(await aoe(g, `${options} --resource|ki,9,Ki`), /Not enough Ki/);
  });

  test(`an AoE ${shape} that is drawn costs its resource, once`, async () => {
    const g = await wizardWith({ ki: [2, 5] });
    const sound = g.api.add('jukeboxtrack', { title: 'Boom', playing: false });
    const chat = await aoe(g, `${options} --casterCondition|blue --spawnSound|Boom --resource|ki,1,Ki`);
    assert.equal(chat.match(/Ki reduced by 1/g).length, 1);
    assert.equal(attribute(g, 'ki').get('current'), 1);
    assert.equal(g.caster.get('statusmarkers'), 'blue');
    assert.equal(sound.get('playing'), true);
    assert.equal(links(g).length, 1);
  });

  test(`an AoE ${shape} leaves nothing behind when the sheet refuses its cost`, async () => {
    const g = await wizardWith({}, { slots: 3 });
    const made = () => [...g.api.objects.values()].filter((o) => /^(graphic|path)/.test(o.get('type'))).length;
    const before = made();
    g.api.sandbox.setSheetItem = async () => {
      throw new Error('read only');
    };
    const chat = await aoe(g, `${options} --turnorder|Cloud,1 --casterCondition|blue --resource|slots,1,Slots`);
    assert.match(chat, /Could not update Slots/);
    assert.equal(made(), before);
    assert.equal(links(g).length, 0);
    assert.equal(g.api.campaign.get('turnorder'), '[]');
    assert.equal(g.caster.get('statusmarkers'), '');
  });
}

test('an AoE that cannot be placed costs nothing', async () => {
  const g = await wizardWith({ ki: [2, 5] });
  reticle(g, { imgsrc: 'https://elsewhere.example/pic.png' });
  for (const [option, complaint] of [
    ['--offset|-40,0', /off the map/],
    ['--controlTokName|Nobody', /Nobody/],
    ['--controlTokName|Reticle', /image must be uploaded/],
  ]) {
    assert.match(await aoe(g, `${BURST} ${option} --casterCondition|blue --resource|ki`), complaint);
  }
  assert.equal(attribute(g, 'ki').get('current'), 2);
  assert.equal(g.caster.get('statusmarkers'), '');
});

test('two AoEs cast at the same moment cannot both take the last use', async () => {
  for (const sheet of [false, true]) {
    const g = sheet ? await wizardWith({}, { ki: 1 }) : await wizardWith({ ki: [1, 5] });
    const command = `${BURST} --resource|ki,1,Ki`;
    const from = g.api.chat.length;
    await Promise.all([aoe(g, command), aoe(g, command)]);
    const chat = g.api.chatSince(from);
    const left = sheet ? g.api.sheets.get(g.ch.id).ki : attribute(g, 'ki').get('current');
    assert.equal(left, 0, `sheet: ${sheet}`);
    assert.equal(links(g).length, 1);
    assert.equal(g.api.ofType('graphic').filter((o) => o.get('name') === 'AoEControlToken').length, 1);
    assert.equal(chat.match(/Ki reduced by 1/g).length, 1);
    assert.match(chat, /Not enough Ki! Current Ki = 0/);
  }
});

test('a resource that runs out while the AoE is being drawn is not overspent', async () => {
  const g = await wizardWith({ ki: [1, 5] });
  const { createObj } = g.api.sandbox;
  g.api.sandbox.createObj = (type, attrs) => {
    attribute(g, 'ki').set('current', 0);
    return createObj(type, attrs);
  };
  assert.match(await aoe(g, `${BURST} --resource|ki,1,Ki`), /Not enough Ki/);
  assert.equal(attribute(g, 'ki').get('current'), 0);
  assert.equal(links(g).length, 0);
  assert.equal(g.api.ofType('graphic').length, 1, 'only the wizard is left');
});

// ---- options ----

for (const [option, complaint] of [
  ['--blockedBy|doors', /Unknown --blockedBy value/],
  ['--aoeLayer|sky', /Unknown --aoeLayer value/],
  ['--turnorder|Cloud,soon', /--turnorder value is not a number/],
  ['--turnorder|Cloud,1,soon', /--turnorder formula is not a number/],
  ['--resource|ki,many', /--resource cost is not a number/],
  ['--ignore|type', /Write --ignore as/],
  ['--nonsense|1', /Unknown parameter: --nonsense/],
  ['--offset|here,there', /--offset is not a number/],
]) {
  test(`${option} is explained`, async () => {
    assert.match(await aoe(await game(), `${BURST} ${option}`), complaint);
  });
}

test('--blockedBy|none and --aoeLayer|token are taken', async () => {
  const g = await game();
  await aoe(g, `${BURST} --blockedBy|none --aoeLayer|token`);
  assert.equal(links(g)[0].aoeLayer, 'objects');
});

test('on a gridless page a radius in squares is warned about, and one in feet is used', async () => {
  const g = await game({ setup: (api) => api.objects.get('page1').set('snapping_increment', 0) });
  assert.match(await aoe(g, '--aoeType|circle, float --radius|2u'), /grid/i);
  await aoe(g, BURST);
  assert.equal(links(g).at(-1).radius, 140);
});

/** Makes a character called Reticle whose default token has the properties given. */
function reticle({ api }, properties) {
  const { ch, token } = api.character('Reticle');
  token.set(properties);
  api.sandbox.setDefaultTokenForCharacter(ch, token);
}

test('a control token side that is not there is explained', async () => {
  const g = await game();
  reticle(g, { sides: 'https://files.d20.io/images/1/a/max.png?1|https://files.d20.io/images/2/b/max.png?1' });
  assert.match(await aoe(g, `${BURST} --controlTokName|Reticle --controlTokSide|5`), /no side 5 \(it has 2\)/);
  assert.equal(links(g).length, 0);
});

test('a control token with no library image is explained', async () => {
  const g = await game();
  reticle(g, { imgsrc: 'https://elsewhere.example/pic.png' });
  assert.match(await aoe(g, `${BURST} --controlTokName|Reticle`), /image must be uploaded/);
});

// ---- commands that need a token ----

for (const [command, complaint] of [
  ['!smartremove', /Select a token/],
  ['!smartquery', /Select a token/],
  ['!smartquery -nope', /no token with the id -nope/],
  ['!smartpinggm', /to ping it/],
  ['!smartpingall -nope', /no token with the id -nope/],
  ['!smartrotateorigin cw', /Select a token/],
]) {
  test(`${command} with no token is explained`, async () => {
    const { api } = await game();
    const from = api.chat.length;
    await api.command(command);
    assert.match(api.chatSince(from), complaint);
  });
}

test('!smartremove removes the AoE of the selected token', async () => {
  const g = await game();
  await aoe(g, BURST);
  await g.api.command('!smartremove', [g.caster]);
  assert.equal(links(g).length, 0);
});

test('!smarttrigger for one target complains when that target has gone', async () => {
  const g = await game();
  await aoe(g, BURST);
  const from = g.api.chat.length;
  await g.api.command(`!smarttrigger ${links(g)[0].controlTokID} -nope`);
  assert.match(g.api.chatSince(from), /no token with the id -nope/);
});

test('!smarttrigger works with an AoE square selected in place of the control token under it', async () => {
  const g = await game();
  g.api.character('Goblin', { left: 525, top: 315, bar1: [9, 9] });
  await aoe(g, `${BURST} --noSave|1 --damageFormula1|4 --autoApply|1`);
  await g.api.move(g.api.sandbox.getObj('graphic', links(g)[0].controlTokID), 525, 385);
  const from = g.api.chat.length;
  await g.api.command('!smarttrigger', [], 'gm1', { selected: [{ _type: 'path', _id: links(g)[0].pathIDs[0] }] });
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.match(g.api.chatSince(from), /Applied 4 damage to Goblin/);
});

// ---- small functions ----

test('colours are written out in full', () => {
  assert.equal(toFullColor('abc'), '#aabbccff');
  assert.equal(toFullColor('#abcd'), '#aabbccdd');
  assert.equal(toFullColor('A1B2C3', '50'), '#a1b2c350');
  assert.equal(toFullColor('#a1b2c3d4'), '#a1b2c3d4');
});

test('locales: exact, any case, unknown, and English for what is missing', () => {
  assert.equal(normalizeLocale('FR'), 'fr');
  assert.equal(normalizeLocale(undefined), '');
  assert.equal(getLocale('klingon'), 'en-US');
  assert.equal(t('no.such.key', 'fr'), 'no.such.key');
  assert.equal(tRaw('no.such.key', 'fr'), undefined);
  assert.equal(t('errors.noToken', 'en-US'), 'There is no token with the id {id}.');
  assert.match(getDirectionStyle('he'), /rtl/);
  assert.equal(getDirectionStyle('fr'), '');
});

test('Magic Resistance on a 2024 sheet counts only when the feature is switched on', () => {
  const store = (item) => ({ integrants: { integrants: { a: item } } });
  assert.equal(hasBeaconMagicResistance(JSON.stringify(store({ name: 'Magic Resistance' }))), true);
  assert.equal(hasBeaconMagicResistance(store({ name: 'Magic Resistance', _enabled: false })), false);
  assert.equal(hasBeaconMagicResistance(store({ name: 'Fireball', text: 'magic resistance' })), false);
  assert.equal(hasBeaconMagicResistance('{not json'), false);
  assert.equal(hasBeaconMagicResistance({}), false);
});

test('sheet values become text', () => {
  assert.deepEqual([null, true, false, ['a', 2], {}, 5].map(sheetValueToString), ['', '1', '0', 'a,2', '', '5']);
});

test('GM-layer targets are listed last', () => {
  const rows = ['gmlayer', 'objects', 'gmlayer', 'objects'].map((layer) => ({ layer }));
  assert.deepEqual(
    sortTokenRollsByLayer(rows).map((r) => r.layer),
    ['objects', 'objects', 'gmlayer', 'gmlayer'],
  );
});

test('dropped dice are not counted in a roll', () => {
  const die = { type: 'R', results: [{ v: 5 }, { v: 2, d: true }] };
  assert.equal(
    extractDiceRoll({
      type: 'V',
      rolls: [
        { type: 'G', rolls: [[die]] },
        { type: 'M', expr: '+3' },
      ],
    }),
    5,
  );
});
