/* An AoE's control token (the reticle) must lie on top of the squares, or it cannot be picked up to move the AoE. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

/** A game with a caster and the AoEs of the given shapes. */
async function gameWith(...shapes) {
  const api = createSandbox();
  const caster = api.character('Dragon', { left: 385, top: 385 }).token;
  await api.ready();
  for (const shape of shapes) {
    await api.command(`!smartaoe {{ --aoeType|${shape} --noSave|true --damageFormula1|1 }}`, [caster]);
  }
  const links = () => api.aoeState().links;
  const token = (id) => api.objects.get(id);
  /** Checks that a token is above every square and outline of every AoE. */
  const assertOnTop = (id, what) => {
    const highest = Math.max(...links().flatMap((link) => link.pathIDs.map((path) => api.stack.indexOf(path))));
    assert.ok(api.stack.indexOf(id) > highest, what);
  };
  return { api, caster, links, token, assertOnTop };
}

for (const shape of [
  '5econe --radius|30ft',
  'cone --radius|30ft',
  'line --radius|30ft',
  'circle, float --radius|10ft',
  'square, float --radius|10ft',
  'wall --radius|30ft --width|5ft',
]) {
  test(`the control token stays above the squares: ${shape}`, async () => {
    const { api, caster, links, token, assertOnTop } = await gameWith(shape);
    const { controlTokID } = links()[0];
    assertOnTop(controlTokID, 'when made');
    assert.ok(api.stack.indexOf(controlTokID) > api.stack.indexOf(caster.id), 'above the caster when made');
    for (const [left, top] of [
      [665, 385],
      [665, 525],
      [385, 595],
    ]) {
      await api.move(token(controlTokID), left, top);
      assertOnTop(controlTokID, `after a move to ${left},${top}`);
    }
    if (shape.startsWith('wall')) {
      assertOnTop(links()[0].originTokID, 'the other end of the wall');
    }
  });
}

test('the control token stays on top when the caster moves', async () => {
  const { api, caster, links, assertOnTop } = await gameWith('5econe --radius|30ft');
  await api.move(caster, 455, 455);
  assertOnTop(links()[0].controlTokID, 'after the caster moved');
});

test('a second AoE does not cover the control token of the first', async () => {
  const circle = 'circle, float --radius|10ft';
  const { api, links, token, assertOnTop } = await gameWith(circle, circle);
  const [first, second] = links().map((link) => link.controlTokID);
  await api.move(token(first), 700, 700);
  await api.move(token(second), 630, 700);
  assertOnTop(first, 'the first control token');
  assertOnTop(second, 'the second control token');
  assert.ok(api.stack.indexOf(second) > api.stack.indexOf(first), 'the one that was moved is the highest');
});

test('a deleted control token, or one on another page, is left alone', async () => {
  const circle = 'circle, float --radius|10ft';
  const { api, links, token } = await gameWith(circle, circle);
  const [first, second] = links();
  first.pageID = 'page2';
  const before = api.order.length;
  await api.move(token(second.controlTokID), 630, 700);
  first.pageID = second.pageID;
  first.controlTokID = '-gone';
  await api.move(token(second.controlTokID), 700, 700);
  const raised = api.order.slice(before).filter(([end]) => end === 'front');
  assert.deepEqual([...new Set(raised.map(([, id]) => id))], [second.controlTokID]);
});

test('a caster that is its own control token is on top too', async () => {
  const { api, caster, links, assertOnTop } = await gameWith('circle, float --radius|10ft --controlTokName|self');
  assert.equal(links()[0].controlTokID, caster.id);
  assertOnTop(caster.id, 'when made');
  await api.move(caster, 665, 665);
  assertOnTop(caster.id, 'after a move');
});

// ————— JUMPGATE'S LATE ORDER —————

/** A Jumpgate game with one AoE of the given shape, before Roll20 has put its drawings in the page's order. */
async function jumpgateWith(params) {
  const api = createSandbox({ jumpgate: true });
  const caster = api.character('Dragon', { left: 385, top: 385 }).token;
  await api.ready();
  await api.advance(5000);
  await api.command(`!smartaoe {{ ${params} }}`, [caster]);
  const link = () => api.aoeState().links[0];
  const at = (id) => api.stack.indexOf(id);
  const highestDrawing = () => Math.max(...link().pathIDs.map(at));
  return { api, caster, link, at, highestDrawing };
}

for (const params of [
  '--aoeType|5econe --radius|15ft --aoeLayer|objects',
  '--aoeType|circle, float --radius|10ft --aoeLayer|objects',
  '--aoeType|circle, float --radius|10ft --outlineOnly|true --aoeLayer|objects',
  '--aoeType|wall --radius|30ft --width|5ft --aoeLayer|objects',
  '--aoeType|5econe --radius|15ft --aoeLayer|map',
]) {
  test(`Jumpgate: the control token ends on top of late drawings: ${params}`, async () => {
    const { api, caster, link, at, highestDrawing } = await jumpgateWith(params);
    const { controlTokID } = link();
    await api.advance(350);
    assert.ok(at(controlTokID) < highestDrawing(), 'Roll20 has put the first square on top');
    await api.advance(5000);
    assert.ok(at(controlTokID) > highestDrawing(), 'when made');
    if (!params.includes('map')) assert.ok(at(caster.id) > highestDrawing(), 'the first square is under the caster');
    if (params.includes('map'))
      assert.equal(api.order.filter(([end]) => end === 'back').length, 0, 'not under the map');

    for (const [left, top] of [
      [665, 385],
      [665, 525],
    ]) {
      await api.move(api.objects.get(controlTokID), left, top);
      await api.advance(350);
      assert.ok(at(controlTokID) < highestDrawing(), 'Roll20 has put the new drawings on top');
      await api.advance(5000);
      assert.ok(at(controlTokID) > highestDrawing(), `after a move to ${left},${top}`);
      const order = api.objects.get('page1').get('_zorder').split(',');
      assert.ok(
        link().pathIDs.every((id) => order.includes(id)),
        'no drawing is left out of the order',
      );
    }
    assert.equal(api.waiting(), 0, 'it stops looking');
  });
}

test('Jumpgate: a move during the wait, and an AoE deleted during it, are handled', async () => {
  const { api, link, at, highestDrawing } = await jumpgateWith('--aoeType|circle, float --radius|10ft');
  const tok = api.objects.get(link().controlTokID);
  await api.move(tok, 665, 385);
  await api.advance(400);
  await api.move(tok, 665, 525);
  await api.advance(5000);
  assert.ok(at(tok.id) > highestDrawing());
  await api.move(tok, 385, 595);
  tok.remove();
  await api.advance(5000);
  assert.equal(api.waiting(), 0);
  assert.equal(api.ofType('path').length, 0);
});

test('Jumpgate: an --aoeImage goes under the caster', async () => {
  const image = 'https://files.d20.io/images/1/abc/thumb.png?1';
  const { api, caster, link, at } = await jumpgateWith(
    `--aoeType|circle, float --radius|10ft --aoeImage|${image} --aoeLayer|objects`,
  );
  await api.move(api.objects.get(link().controlTokID), 665, 385);
  await api.advance(5000);
  assert.ok(link().imageTokID, 'the image was made');
  assert.ok(at(link().imageTokID) < at(caster.id));
  assert.ok(at(link().controlTokID) > at(caster.id));
});
