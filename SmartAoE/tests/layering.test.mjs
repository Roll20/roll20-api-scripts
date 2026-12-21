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
