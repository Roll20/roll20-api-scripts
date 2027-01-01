/* The AoE layer setting and --aoeLayer: which layer an AoE is drawn on. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const IMAGE = 'https://files.d20.io/images/1/abc/thumb.png?1';

/** A Jumpgate or Legacy game with a wizard, and a way to draw an AoE, move it and read what it left on the page. */
async function game(jumpgate) {
  const api = createSandbox({ jumpgate });
  const { token } = api.character('Wizard', { left: 315, top: 315 });
  await api.ready();
  const draw = async (options = '', shape = '--aoeType|square, float --size|10ft') => {
    const from = api.chat.length;
    const known = new Set(api.objects.keys());
    await api.command(`!smartaoe {{ ${shape} ${options} }}`, [token]);
    const link = api.aoeState().links.at(-1);
    if (link && !known.has(link.controlTokID)) await api.move(api.objects.get(link.controlTokID), 700, 700);
    const made = [...api.objects.values()].filter((o) => !known.has(o.id));
    const layers = (type) => [...new Set(made.filter((o) => o.get('_type') === type).map((o) => o.get('layer')))];
    return { link, paths: layers('path'), graphics: layers('graphic'), chat: api.chatSince(from) };
  };
  const set = (value) => api.command(`!smartaoe set aoeLayer ${value}`);
  return { api, draw, set };
}

for (const [jumpgate, engine, automatic] of [
  [true, 'Jumpgate', 'map'],
  [false, 'Legacy', 'objects'],
]) {
  test(`${engine}: Automatic draws on the ${automatic} layer`, async () => {
    const { api, draw } = await game(jumpgate);
    assert.equal(api.aoeState().config.aoeLayer, 'auto');
    const { paths, graphics, link } = await draw();
    assert.deepEqual(paths, [automatic], 'squares and outline');
    assert.deepEqual(graphics, ['objects'], 'the control token stays with the tokens');
    assert.equal(link.aoeLayer, automatic);
  });

  test(`${engine}: Map and Tokens draw where they say, and --aoeLayer wins over the setting`, async () => {
    const { draw, set } = await game(jumpgate);
    await set('map');
    assert.deepEqual((await draw()).paths, ['map']);
    assert.deepEqual((await draw('--aoeLayer|objects')).paths, ['objects']);
    assert.deepEqual((await draw('--aoeLayer|gm')).paths, ['gmlayer']);
    await set('tokens');
    assert.deepEqual((await draw()).paths, ['objects']);
    assert.deepEqual((await draw('--aoeLayer|map')).paths, ['map']);
  });
}

test('Jumpgate: Foreground draws there, by setting or option, and nothing is sent to the back', async () => {
  const { api, draw, set } = await game(true);
  assert.deepEqual((await draw('--aoeLayer|foreground')).paths, ['foreground']);
  await set('foreground');
  const { paths, chat } = await draw();
  assert.deepEqual(paths, ['foreground']);
  assert.doesNotMatch(chat, /Only Jumpgate games/);
  const { graphics } = await draw(`--aoeImage|${IMAGE}`);
  assert.deepEqual(graphics.sort(), ['foreground', 'objects'], 'the image and the control token');
  await api.advance(5000);
  assert.equal(api.order.filter(([end]) => end === 'back').length, 0);
});

test('Legacy: Foreground falls back to the map layer, and the GM is told once', async () => {
  const { draw, set } = await game(false);
  await set('foreground');
  const first = await draw();
  assert.deepEqual(first.paths, ['map']);
  assert.match(first.chat, /Only Jumpgate games have a Foreground layer/);
  const second = await draw('--aoeLayer|foreground');
  assert.deepEqual(second.paths, ['map']);
  assert.doesNotMatch(second.chat, /Only Jumpgate games/);
});

test('an AoE keeps its layer when the setting changes', async () => {
  const { api, draw, set } = await game(true);
  const { link } = await draw();
  await set('tokens');
  await api.move(api.objects.get(link.controlTokID), 840, 700);
  const layers = link.pathIDs.map((id) => api.objects.get(id).get('layer'));
  assert.ok(layers.length > 1);
  assert.deepEqual([...new Set(layers)], ['map']);
});

test('creatures are hit whichever layer the squares are on', async () => {
  const { api, draw } = await game(true);
  api.character('Ogre', { left: 665, top: 665 });
  for (const layer of ['map', 'objects', 'foreground']) {
    const { link } = await draw(`--noSave|true --damageFormula1|7 --aoeLayer|${layer}`);
    const from = api.chat.length;
    await api.command(`!smarttrigger ${link.controlTokID}`);
    assert.match(api.chatSince(from), /Ogre/, layer);
  }
});

test('spell templates and the shapes menu follow the setting, and Default parameters win over it', async () => {
  const { api, set } = await game(true);
  const caster = api.ofType('graphic').find((g) => g.get('name') === 'Wizard');
  await set('tokens');
  await api.command('!smartaoe spell fireball', [caster]);
  assert.equal(api.aoeState().links.at(-1).aoeLayer, 'objects');
  await api.command('!smartaoe set defaultParameters --aoeLayer|map');
  await api.command('!smartaoe spell fireball', [caster]);
  assert.equal(api.aoeState().links.at(-1).aoeLayer, 'map');
});

test('an unknown layer is refused, and the settings card offers every one', async () => {
  const { api, draw, set } = await game(true);
  const { link, chat } = await draw('--aoeLayer|sky');
  assert.equal(link, undefined);
  assert.match(chat, /objects, token, gm, map or foreground/);
  await set('sky');
  assert.equal(api.aoeState().config.aoeLayer, 'auto');
  const from = api.chat.length;
  await api.command('!smartaoe set');
  assert.match(
    api.chatSince(from),
    /set aoeLayer \?\{AoE layer\|Automatic,auto\|Map,map\|Tokens,tokens\|Foreground,foreground\}/,
  );
});
