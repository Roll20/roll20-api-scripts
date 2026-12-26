/* AoEs whose tokens went missing while the sandbox was stopped, and pages with no grid. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox, decode } from './roll20-stub.mjs';

const END = '--noSave|true --damageFormula1|1 }}';
const BALL = `!smartaoe {{ --aoeType|circle, float --radius|20ft ${END}`;
const CONE = `!smartaoe {{ --aoeType|5econe --radius|15ft ${END}`;
const WALL = `!smartaoe {{ --aoeType|wall, 5ft --radius|30ft ${END}`;

/** A game with a caster and one AoE whose control token has been moved, so it has its squares. */
async function gameWith(command, page = {}) {
  const api = createSandbox();
  Object.assign(api.objects.get('page1').attrs, page);
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  await api.ready();
  await api.command(command, [caster]);
  const reticles = () => api.ofType('graphic').filter((g) => g.attrs.name === 'AoEControlToken');
  const control = api.objects.get(api.aoeState().links[0].controlTokID);
  await api.move(control, 595, 420);
  assert.ok(api.ofType('path').length > 1, 'the AoE is drawn');
  return { api, caster, control, reticles };
}

/** Deletes an object as Roll20 does while the sandbox is stopped: without telling the Mod. */
const lose = (api, obj) => api.objects.delete(obj.id);

const assertGone = (api, reticles) => {
  assert.equal(api.aoeState().links.length, 0, 'no link');
  assert.equal(api.ofType('path').length, 0, 'no drawing');
  assert.equal(reticles().length, 0, 'no control token');
};

test('moving a caster whose control token has gone removes the AoE instead of crashing', async () => {
  const { api, caster, control, reticles } = await gameWith(BALL.replace(' }}', ' --turnorder|Cloud, 10, -1 }}'));
  assert.equal(JSON.parse(api.campaign.get('turnorder')).length, 1);
  lose(api, control);
  await api.move(caster, 385, 315);
  assertGone(api, reticles);
  assert.deepEqual(JSON.parse(api.campaign.get('turnorder')), []);
  assert.ok(api.objects.has(caster.id), 'the caster stays');
});

test('moving a control token whose caster has gone removes the AoE', async () => {
  const { api, caster, control, reticles } = await gameWith(CONE);
  lose(api, caster);
  await api.move(control, 665, 420);
  assertGone(api, reticles);
});

test('a wall that lost one control token loses the other, and its caster stays', async () => {
  for (const lost of ['controlTokID', 'originTokID']) {
    const { api, caster, reticles } = await gameWith(WALL);
    assert.equal(reticles().length, 2);
    const id = api.aoeState().links[0][lost];
    lose(api, api.objects.get(id));
    await api.move(reticles()[0], 665, 420);
    assertGone(api, reticles);
    assert.ok(api.objects.has(caster.id));
  }
});

test("a caster's other AoE is kept and redrawn when one is stale", async () => {
  const { api, caster, control, reticles } = await gameWith(CONE);
  await api.command(CONE, [caster]);
  const second = reticles().find((r) => r.id !== control.id);
  await api.move(second, 315, 665);
  lose(api, control);
  const before = [...api.aoeState().links[1].pathIDs];
  await api.move(caster, 385, 315);
  const { links } = api.aoeState();
  assert.deepEqual(
    [...links].map((l) => l.controlTokID),
    [second.id],
  );
  assert.notDeepEqual([...links[0].pathIDs], before);
  assert.deepEqual(new Set(api.ofType('path').map((p) => p.id)), new Set(links[0].pathIDs), 'only its own drawing');
});

test('triggering, querying and rotating a stale AoE remove it', async () => {
  const commands = {
    '!smarttrigger': (caster) => [caster],
    '!smartrotateorigin cw': (caster) => [caster],
  };
  for (const [command, select] of Object.entries(commands)) {
    const { api, caster, control, reticles } = await gameWith(CONE);
    lose(api, control);
    await api.command(command, select(caster));
    assertGone(api, reticles);
  }
  const { api, control, reticles } = await gameWith(BALL);
  const target = api.character('Goblin', { left: 595, top: 455 }).token;
  lose(api, control);
  const n = api.chat.length;
  await api.command(`!smartquery ${target.id}`);
  assertGone(api, reticles);
  assert.equal(decode(api.chatSince(n)), '');
});

test('an AoE on a page with no grid is drawn on 70 pixel squares', { timeout: 20000 }, async () => {
  for (const command of [BALL, CONE, WALL, BALL.replace(' }}', ' --forceIntersection|1 }}')]) {
    const { api, control } = await gameWith(command, { snapping_increment: 0 });
    assert.equal(control.attrs.width, 70);
    const squares = api.ofType('path').filter((p) => p.attrs.width === 70);
    assert.ok(squares.length > 1, command);
    assert.ok(squares.every((p) => Number.isFinite(p.attrs.left) && Number.isFinite(p.attrs.top)));
  }
});

test('a control token snaps to the nearest intersection, on a small grid and off the page', async () => {
  const { api, control } = await gameWith(BALL);
  const at = () => [control.attrs.left, control.attrs.top];
  assert.deepEqual(at(), [560, 420], 'halfway between two lines goes to the lower one');
  await api.move(control, 600, 460);
  assert.deepEqual(at(), [630, 490]);
  await api.move(control, -400, 9000);
  assert.deepEqual(at(), [0, 1750]);
  Object.assign(api.objects.get('page1').attrs, { snapping_increment: 0.5 });
  await api.move(control, 600, 440);
  assert.deepEqual(at(), [595, 455]);
});
