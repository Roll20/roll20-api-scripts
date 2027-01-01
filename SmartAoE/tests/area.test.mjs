/* Who an AoE hits is decided from the area worked out for it, not from the squares drawn on the map. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

/** A game with a caster, a goblin inside the area and one outside, and an AoE aimed at the first. */
async function cast(params, { target = [525, 315], aim = target, setup } = {}) {
  const api = createSandbox({ setup });
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  const near = api.character('Goblin', { left: target[0], top: target[1], bar1: [40, 40] }).token;
  const far = api.character('Orc', { left: 1505, top: 1505, bar1: [40, 40] }).token;
  await api.ready();
  await api.command(`!smartaoe {{ ${params} --damageFormula1|10 --autoApply|1 }}`, [caster]);
  const control = api.objects.get(api.aoeState().links[0].controlTokID);
  await api.move(control, ...aim);
  return { api, caster, near, far, control };
}

const hp = (token) => Number(token.attrs.bar1_value);

for (const shape of ['circle, float --radius|20ft', 'square, float --radius|10ft', '5econe --radius|30ft']) {
  test(`--outlineOnly hits the same creatures as the drawn squares: ${shape}`, async () => {
    const drawn = await cast(`--aoeType|${shape}`);
    const outline = await cast(`--aoeType|${shape} --outlineOnly|true`);
    assert.equal(outline.api.aoeState().links[0].pathIDs.length, 1, 'only the outline is drawn');
    for (const game of [drawn, outline]) {
      await game.api.command('!smarttrigger', [game.control]);
      assert.equal(hp(game.near), 30);
      assert.equal(hp(game.far), 40);
    }
  });
}

test('--outlineOnly spawns its effects on the same squares, nearest first', async () => {
  const fx = async (extra) => {
    const game = await cast(`--aoeType|circle, float --radius|10ft --fx|burn-fire ${extra}`);
    await game.api.command('!smarttrigger', [game.control]);
    return game.api.fx;
  };
  const drawn = await fx('');
  assert.ok(drawn.length > 4);
  assert.deepEqual(await fx('--outlineOnly|true'), drawn);
});

test('Trigger-Target finds an --outlineOnly AoE', async () => {
  const { api, near, far } = await cast('--aoeType|circle, float --radius|20ft --outlineOnly|true');
  await api.command('!smartquery', [near]);
  await api.command('!smartquery', [far]);
  assert.equal(hp(near), 30);
  assert.equal(hp(far), 40);
});

test('Trigger-Target works on a page with squares of two units', async () => {
  const { api, near } = await cast('--aoeType|circle, float --radius|20ft', {
    target: [490, 490],
    setup: (game) => game.objects.get('page1').set('snapping_increment', 2),
  });
  await api.command('!smartquery', [near]);
  assert.equal(hp(near), 30);
});

test('an AoE saved by an older version still hits before it is moved', async () => {
  const { api, near, control } = await cast('--aoeType|circle, float --radius|20ft');
  delete api.aoeState().links[0].squares;
  await api.command('!smarttrigger', [control]);
  assert.equal(hp(near), 30);
});

for (const shape of ['line', 'cone, 60', '5econe', 'circle', 'square']) {
  test(`--radius|variable is the same as leaving --radius out: ${shape}`, async () => {
    const left = await cast(`--aoeType|${shape}`);
    const written = await cast(`--aoeType|${shape} --radius|variable`);
    const squares = (game) => JSON.stringify(game.api.aoeState().links[0].squares);
    assert.equal(squares(written), squares(left));
    await written.api.command('!smarttrigger', [written.control]);
    assert.equal(hp(written.near), 30);
  });
}

test('a later --radius replaces an earlier one, with its unit', async () => {
  const { api } = await cast('--aoeType|circle, float --radius|20ft --radius|140');
  assert.equal(api.aoeState().links[0].radius, 140);
  const variable = await cast('--aoeType|line --radius|20ft --radius|Variable');
  assert.equal(variable.api.aoeState().links[0].radius, 'variable');
});
