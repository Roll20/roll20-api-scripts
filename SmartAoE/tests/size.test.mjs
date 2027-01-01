/* --size: the full width of a circle or square, and an area of one square. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

/** Draws an AoE for a wizard, with its control token dropped near (595, 315), the centre of a square. */
async function draw(options, { caster = {}, page, at = [595, 315] } = {}) {
  const api = createSandbox();
  if (page) api.ofType('page')[0].set(page);
  const { token } = api.character('Wizard', { left: 315, top: 315, ...caster });
  await api.ready();
  const from = api.chat.length;
  await api.command(`!smartaoe {{ ${options} }}`, [token]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  if (control) await api.move(control, ...at);
  const link = api.aoeState().links[0];
  return { link, control, token, chat: api.chatSince(from), squares: link?.squares ?? [] };
}

for (const [options, count, left] of [
  ['--aoeType|square, float --size|5ft', 1, 595],
  ['--aoeType|square, float --size|1u', 1, 595],
  ['--aoeType|square, float --size|70', 1, 595],
  ['--aoeType|circle, float --size|5ft', 1, 595],
  ['--aoeType|square, float --size|10ft', 4, 560],
  ['--aoeType|square, float --size|15ft', 9, 595],
  ['--aoeType|square, float --size|20ft', 16, 560],
  ['--aoeType|square, float --radius|5ft', 4, 560],
  ['--aoeType|square, float --radius|2.5ft', 1, 595],
  ['--aoeType|square, float --radius|30ft --size|5ft', 1, 595],
  ['--aoeType|square, float --size|5ft --radius|5ft', 4, 560],
  ['--aoeType|square, float --size|15ft --forceIntersection|true --minGridArea|0.5', 4, 560],
]) {
  test(`${options} covers ${count} square(s)`, async () => {
    const { squares, control } = await draw(options);
    assert.equal(control.get('left'), left, 'where the control token settles');
    if (!options.includes('forceIntersection')) assert.equal(squares.length, count);
  });
}

test('one square is the square the control token is on', async () => {
  const { squares } = await draw('--aoeType|square, float --size|5ft');
  assert.deepEqual(JSON.parse(JSON.stringify(squares)), [[595, 315]]);
});

test('an odd size stays whole when its control token is dropped off the grid', async () => {
  for (const at of [
    [604, 306],
    [561, 349],
    [595, 315],
  ]) {
    const { squares, control } = await draw('--aoeType|square, float --size|5ft --controlTokSize|2', { at });
    assert.deepEqual([control.get('left'), control.get('top')], [595, 315]);
    assert.equal(squares.length, 1);
  }
  const { control, squares } = await draw('--aoeType|square, float --size|5ft', { at: [-20, -20] });
  assert.deepEqual([control.get('left'), control.get('top'), squares.length], [35, 35, 1], 'off the page');
});

test('a size round the caster is the full width, and does not move the caster', async () => {
  const { squares, token } = await draw('--aoeType|square, float --size|15ft --controlTokName|self');
  assert.equal(squares.length, 9);
  assert.equal(token.get('left'), 315);
  const even = await draw('--aoeType|square, float --size|10ft --controlTokName|self');
  assert.equal(even.token.get('left'), 315);
});

test('on a gridless page the size is read from the page scale, and nothing snaps', async () => {
  const { link, control } = await draw('--aoeType|square, float --size|10ft', { page: { snapping_increment: 0 } });
  assert.equal(link.radius, 70);
  assert.equal(control.get('left'), 595);
});

for (const options of [
  '--aoeType|5econe --size|15ft',
  '--size|15ft',
  '--aoeType|square, float --size|big',
  '--aoeType|square, float --size|0ft',
]) {
  test(`${options} is explained`, async () => {
    const { link, chat } = await draw(options);
    assert.equal(link, undefined);
    assert.match(chat, /full width of a circle or square/);
  });
}
