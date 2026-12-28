/* --aoeImage, and the Default parameters setting. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const URL = 'https://files.d20.io/images/123/abcDEF/max.png?456';
const THUMB = 'https://files.d20.io/images/123/abcDEF/thumb.png?456';

async function game() {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  const goblin = api.character('Goblin', { left: 595, top: 315, bar1: [40, 40] }).token;
  await api.ready();
  const run = async (command, tokens = [caster], who = undefined) => {
    const n = api.chat.length;
    await api.command(command, tokens, who);
    return api.chatSince(n);
  };
  const link = () => api.aoeState().links.at(-1);
  const get = (id) => api.objects.get(id);
  /** Moves the AoE, which draws it: until then only the control token is on the map. */
  const move = async (left = 595) => {
    const n = api.chat.length;
    await api.move(get(link().controlTokID), left, 315);
    return api.chatSince(n);
  };
  return { api, caster, goblin, run, link, get, move };
}

test('--aoeImage takes an address without https://, which a chat button cannot hold', async () => {
  const { run, link, get, move } = await game();
  await run(`!smartaoe --aoeType|circle, float --radius|20ft --aoeImage|${URL.replace('https://', '')}`);
  await move();
  assert.equal(get(link().imageTokID).get('imgsrc'), THUMB);
});

test('--aoeImage puts one image over the area in place of the squares, and it still hits', async () => {
  const { api, goblin, run, link, get, move } = await game();
  await run(`!smartaoe --aoeType|circle, float --radius|20ft --aoeImage|${URL} --damageFormula1|10 --autoApply|1`);
  await move(525);
  const image = get(link().imageTokID);
  assert.equal(image.get('imgsrc'), THUMB);
  assert.equal(image.get('represents') ?? '', '', 'no AoE targets it');
  assert.equal(api.ofType('path').length, 0);
  assert.equal(api.stack[0], image.id, 'under the creatures');

  await move();
  assert.equal(link().imageTokID, image.id, 'moved, not made again');
  assert.deepEqual(
    ['left', 'top', 'width', 'height'].map((k) => Math.round(image.get(k))),
    [560, 280, 560, 560], //the control token snaps to the grid corner
  );
  await run('!smarttrigger', [image]);
  assert.equal(goblin.get('bar1_value'), 30, 'triggered with the image selected');
});

test('an image deleted by the control token goes too, and the other way round', async () => {
  for (const which of ['controlTokID', 'imageTokID']) {
    const { api, caster, run, link, get, move } = await game();
    await run(`!smartaoe --aoeType|circle, float --radius|20ft --aoeImage|${URL}`);
    await move();
    const { controlTokID, imageTokID } = link();
    assert.ok(get(imageTokID));
    get(which === 'controlTokID' ? controlTokID : imageTokID).remove();
    assert.equal(api.aoeState().links.length, 0, which);
    assert.ok(!get(controlTokID) && !get(imageTokID), which);
    assert.ok(get(caster.id), 'the caster stays');
  }
});

test('--outlineOnly with an image draws the outline as well', async () => {
  const { api, run, link, move } = await game();
  await run(`!smartaoe --aoeType|square, float --radius|10ft --aoeImage|${URL} --outlineOnly|1`);
  await move();
  assert.ok(link().imageTokID);
  assert.equal(link().pathIDs.length, 1);
  assert.equal(api.ofType('path').length, 1);
});

test('on the map layer the image stays above the map', async () => {
  const { api, run, link, get, move } = await game();
  const map = api.add('graphic', { _pageid: 'page1', layer: 'map', name: 'map', left: 0, top: 0, width: 9, height: 9 });
  await run(`!smartaoe --aoeType|circle, float --radius|20ft --aoeImage|${URL} --aoeLayer|map`);
  await move();
  assert.equal(get(link().imageTokID).get('layer'), 'map');
  assert.ok(api.stack.indexOf(link().imageTokID) > api.stack.indexOf(map.id));
});

test('an image that can’t be used is refused, for other shapes and other sites', async () => {
  const { api, run } = await game();
  assert.match(await run(`!smartaoe --aoeType|line --aoeImage|${URL}`), /Only circles and squares/);
  assert.match(
    await run('!smartaoe --aoeType|circle --aoeImage|https://example.com/images/fire.png'),
    /Roll20 can’t use that image/,
  );
  assert.equal(api.aoeState().links.length, 0);
});

test('when Roll20 will not make the image, the squares are drawn and the player is told', async () => {
  const { api, run, link, move } = await game();
  const make = api.sandbox.createObj;
  api.sandbox.createObj = (type, attrs) => (attrs.imgsrc === THUMB ? undefined : make(type, attrs));
  await run(`!smartaoe --aoeType|circle, float --radius|20ft --aoeImage|${URL}`);
  assert.match(await move(), /Roll20 can’t use that image/);
  assert.ok(link().pathIDs.length > 1);
});

test('default parameters reach spell templates; what is typed after them wins', async () => {
  const { run, link } = await game();
  await run('!smartaoe set defaultParameters --aoeLayer|map --outlineOnly|true');
  await run('!smartaoe spell fireball');
  assert.equal(link().aoeLayer, 'map');
  assert.equal(link().outlineOnly, true);
  await run('!smartaoe spell fireball --aoeLayer|objects');
  assert.equal(link().aoeLayer, 'objects');
  await run('!smartaoe --aoeType|line');
  assert.equal(link().aoeLayer, 'objects', 'a command typed in full is left as it is');
});

test('default parameters reach the shapes menu', async () => {
  const { run, link } = await game();
  assert.doesNotMatch(await run('!smartaoe shapes'), /!smartaoe shape /);
  await run('!smartaoe set defaultParameters --aoeLayer|map');
  assert.match(await run('!smartaoe shapes'), /href="!smartaoe shape &#37;\{AoEControlToken\|/);
  await run('!smartaoe shape !smartaoe --aoeType|circle, float --radius|20ft');
  assert.equal(link().aoeLayer, 'map');
  assert.match(await run('!smartaoe shape nothing'), /not a shape/);
});

test('default parameters are checked before they are kept', async () => {
  const { api, run } = await game();
  const kept = () => api.aoeState().config.defaultParameters;
  await run('!smartaoe set defaultParameters --aoeLayer|map');
  assert.match(await run('!smartaoe set defaultParameters aoeLayer|map'), /not a value/);
  assert.match(await run('!smartaoe set defaultParameters --saveType|luck'), /Unknown --saveType/);
  assert.match(await run('!smartaoe set defaultParameters --DC|[[8+3]]'), /can’t hold inline rolls/);
  assert.equal(kept(), '--aoeLayer|map');
  await run('!smartaoe set defaultParameters none');
  assert.equal(kept(), '');
});

test('default parameters set on the Mod page', async () => {
  const api = createSandbox();
  api.sandbox.globalconfig = {
    smartaoe: { showReadyMessage: '', language: 'en-US', spellRules: '2024', defaultParameters: '--aoeLayer|map' },
  };
  await api.ready();
  assert.equal(api.aoeState().config.defaultParameters, '--aoeLayer|map');
});
