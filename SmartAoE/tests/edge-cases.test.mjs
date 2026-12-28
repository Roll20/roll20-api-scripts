/* Things that go wrong or are rarely used: sounds, the turn tracker, objects Roll20 won't make, and odd dice. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createSandbox, decode } from './roll20-stub.mjs';

globalThis._ = createRequire(import.meta.url)('underscore');
globalThis.log = () => {};
const { getNewControlPt, normalizeTo360deg } = await import('../src/geometry.js');
const { detectCritical, rollToText } = await import('../src/rolls.js');

const BALL = '!smartaoe {{ --aoeType|circle, float --radius|20ft --noSave|true --damageFormula1|1';

/** A game with a caster, after the ready event. */
async function game() {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  await api.ready();
  const run = async (command) => {
    const n = api.chat.length;
    await api.command(command, [caster]);
    return decode(api.chatSince(n));
  };
  const control = () =>
    api
      .ofType('graphic')
      .filter((g) => g.attrs.name === 'AoEControlToken')
      .at(-1);
  return { api, caster, run, control };
}

test('sounds play when an AoE is made, moved and removed; a missing track is named', async () => {
  const { api, run, control } = await game();
  const track = (title) => api.add('jukeboxtrack', { title, playing: false, softstop: true });
  const [spawn, move, gone] = ['Whoosh', 'Rumble', 'Fade'].map(track);
  await run(`${BALL} --spawnSound|Whoosh --moveSound|Rumble --deleteSound|Fade }}`);
  assert.deepEqual(
    [spawn, move, gone].map((t) => t.attrs.playing),
    [true, false, false],
  );
  assert.equal(spawn.attrs.softstop, false);
  await api.move(control(), 595, 315);
  assert.equal(move.attrs.playing, true);
  control().remove();
  assert.equal(gone.attrs.playing, true);

  assert.match(await run(`${BALL} --spawnSound|Nowhere }}`), /Nowhere/);
});

test('a control token that has not moved does not draw its AoE again', async () => {
  const { api, run, control } = await game();
  await run(`${BALL} }}`);
  await api.move(control(), 595, 315);
  const drawn = [...api.aoeState().links[0].pathIDs];
  await api.move(control(), control().attrs.left, control().attrs.top);
  assert.deepEqual([...api.aoeState().links[0].pathIDs], drawn);
});

test('an AoE takes a turn after the current one, which goes when the AoE does unless it is unlinked', async () => {
  const { api, run, control } = await game();
  const turns = () => JSON.parse(api.campaign.get('turnorder')).map((t) => t.custom);
  const current = [
    { id: '-1', custom: 'Now' },
    { id: '-1', custom: 'Next' },
  ];
  api.campaign.set('turnorder', JSON.stringify(current));
  await run(`${BALL} --turnorder|Cloud, 10, -1 }}`);
  assert.deepEqual(turns(), ['Now', 'Cloud', 'Next']);
  control().remove();
  assert.deepEqual(turns(), ['Now', 'Next']);

  await run(`${BALL} --turnorder|Fog, 10, -1, false }}`);
  control().remove();
  assert.deepEqual(turns(), ['Now', 'Fog', 'Next']);

  // a tracker never used is empty text, not a list
  api.campaign.set('turnorder', '');
  await run(`${BALL} --turnorder|Web, 3 }}`);
  assert.deepEqual(turns(), ['Web']);
});

test('when Roll20 will not draw the AoE, the caller is told and no link is kept', async () => {
  for (const extra of ['', ' --controlTokName|self']) {
    const { api, run } = await game();
    const { createObj } = api.sandbox;
    api.sandbox.createObj = (type, attrs) => (/^path/.test(type) ? undefined : createObj(type, attrs));
    assert.match(await run(`${BALL}${extra} }}`), /could not make the AoE drawing/, extra);
    assert.equal(api.aoeState().links.length, 0, extra);
  }
});

test('when Roll20 will not draw the AoE, its control tokens and turn go, and nothing else does', async () => {
  const shapes = {
    'a control token': BALL,
    'a wall': '!smartaoe {{ --aoeType|wall --radius|30ft --width|5ft --noSave|true --damageFormula1|1',
    'the caster itself': `${BALL} --controlTokName|self`,
  };
  for (const [name, command] of Object.entries(shapes)) {
    for (const linked of ['true', 'false']) {
      const { api, caster, run } = await game();
      api.character('Goblin', { left: 595, top: 595 });
      const turns = [
        { id: caster.id, pr: 15 },
        { id: '-1', custom: 'Next' },
      ];
      api.campaign.set('turnorder', JSON.stringify(turns));
      // an earlier AoE, of the same caster, with a turn of its own
      await run(`${BALL} --controlTokName|self --turnorder|Earlier, 5 }}`);
      const snapshot = () => ({
        tokens: api.ofType('graphic').map((g) => g.id),
        turns: api.campaign.get('turnorder'),
        links: JSON.stringify(api.aoeState().links),
      });
      const before = snapshot();
      assert.match(before.turns, /Earlier/);
      const { createObj } = api.sandbox;
      let refused = 0;
      api.sandbox.createObj = (type, attrs) => {
        if (!/^path/.test(type)) return createObj(type, attrs);
        refused += 1;
        return undefined;
      };
      const reply = await run(`${command} --turnorder|Cloud, 10, -1, ${linked} }}`);
      assert.match(reply, /could not make the AoE drawing/, name);
      assert.ok(refused > 0, name);
      assert.deepEqual(snapshot(), before, `${name}, linked turn: ${linked}`);
    }
  }
});

test('an --offset in pixels by mistake is refused', async () => {
  const { api, run } = await game();
  assert.match(await run(`${BALL} --offset|4000,0 }}`), /--offset is too far/);
  assert.equal(api.aoeState().links.length, 0);
});

test('a 360° cone covers as many squares whichever way it points', async () => {
  const { api, run, control } = await game();
  await run('!smartaoe {{ --aoeType|cone, 360 --radius|15ft --noSave|true --damageFormula1|1 }}');
  const squares = [];
  for (const [x, y] of [
    [595, 315],
    [315, 595],
  ]) {
    await api.move(control(), x, y);
    squares.push(api.aoeState().links[0].pathIDs.length);
  }
  assert.ok(squares[0] > 0);
  assert.equal(squares[0], squares[1]);
});

test('a cone with "float" says that cones cannot float, and an angle beside it still counts', async () => {
  for (const [type, width, message] of [
    ['cone, float', 90, /can’t float[\s\S]*--aoeType\|5econe/],
    ['Cone, Float', 90, /can’t float/],
    ['cone, float, 60', 60, null],
    ['cone, 60, float', 60, null],
    ['5econe, float', 53.14, null],
    ['cone, abc', 90, /Unable to work out the cone width/],
    ['cone', 90, null],
  ]) {
    const { api, run } = await game();
    const reply = await run(`!smartaoe {{ --aoeType|${type} --radius|15ft --noSave|true --damageFormula1|1 }}`);
    assert.equal(api.aoeState().links[0].coneWidth, width, type);
    if (message) assert.match(reply, message, type);
    else assert.doesNotMatch(reply, /can’t float|cone width/, type);
  }
});

test('the AoEGenerator macro needs a GM, and a failure to make it is whispered', async () => {
  const macros = (api) => api.ofType('macro').filter((m) => m.attrs.name === 'AoEGenerator');
  const start = async (change) => {
    const api = createSandbox();
    macros(api).forEach((m) => m.remove());
    change(api);
    await api.ready();
    return api;
  };
  const noGM = await start((api) => {
    api.sandbox.playerIsGM = () => false;
  });
  assert.equal(macros(noGM).length, 0);
  assert.match(noGM.logs.join('\n'), /No GM found/);

  const failed = await start((api) => {
    const { createObj } = api.sandbox;
    api.sandbox.createObj = (type, attrs) => (type === 'macro' ? undefined : createObj(type, attrs));
  });
  assert.match(decode(failed.allChat()), /\/w gm [\s\S]*could not make the collection macro AoEGenerator/);
});

test('a point is found at a distance in every direction', () => {
  const at = (angle) => {
    const { x, y } = getNewControlPt({ x: 100, y: 100 }, 10, angle);
    return [Math.round(x - 100), Math.round(y - 100)];
  };
  // 0 is up and angles turn clockwise; y grows downwards
  const expected = [
    [0, 0, -10],
    [45, 7, -7],
    [90, 10, 0],
    [135, 7, 7],
    [180, 0, 10],
    [225, -7, 7],
    [270, -10, 0],
    [315, -7, -7],
    [-90, -10, 0],
    [450, 10, 0],
  ];
  for (const [angle, x, y] of expected) {
    const [gotX, gotY] = at(angle);
    assert.ok(gotX === x && gotY === y, `${angle}: ${gotX}, ${gotY}`);
  }
  assert.equal(normalizeTo360deg(-30), 330);
});

test('criticals and fumbles are found in grouped rolls and by the roll’s own rules', () => {
  const die = (v, mods = {}) => ({ type: 'R', sides: 20, mods, results: [{ v }] });
  assert.equal(detectCritical({ type: 'V', rolls: [die(20)] }), 'crit');
  assert.equal(detectCritical({ type: 'G', rolls: [[die(20)], [die(1)]] }), 'mixed');
  assert.equal(detectCritical(die(10)), false);
  const rules = { customCrit: [{ comp: '>=', point: 18 }], customFumble: [{ comp: '<=', point: 3 }] };
  assert.equal(detectCritical(die(18, rules)), 'crit');
  assert.equal(detectCritical(die(3, rules)), 'fumble');
  const group = rollToText({ type: 'G', rolls: [[die(20)], [die(7)]] });
  assert.match(group, /basicdiceroll critsuccess'>20</);
  assert.match(group, /basicdiceroll'>7</);
  assert.equal(rollToText({ type: 'C', text: 'a comment' }), '');
});
