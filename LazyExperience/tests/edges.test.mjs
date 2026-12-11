// What happens when things are not as expected: damaged saved data, sheets that
// are not written, nobody to pay, duplicate handouts and failing events.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox } from './roll20-stub.mjs';

/**
 * A ready game with one 2024 PC.
 *
 * @param {object} [options] createSandbox options.
 * @returns {Promise<object>} Game.
 */
async function game(options) {
  const g = createSandbox(options);
  g.kildrak = g.pc2024('Kildrak');
  await g.ready();
  return g;
}

test('damaged saved data is repaired at startup, keeping what can be used', async () => {
  const g = await game({
    state: {
      LazyExperience: {
        config: { extraShares: 2, gone: 'old setting' },
        characters: [],
        session: { number: 7, pool: 120 },
        history: 'lost',
        aliases: null,
      },
    },
  });
  assert.equal(g.lx().config.extraShares, 2);
  assert.equal(g.lx().config.payout, 'end', 'a missing setting gets its default');
  assert.equal('gone' in g.lx().config, false);
  await g.command('!lazyxp add 30');
  await g.command('!lazyxp set extraShares 0');
  await g.command('!lazyxp end');
  assert.equal(g.beacon.get(g.kildrak.id).experience, 150);
  assert.equal(g.lx().session.number, 8);
  assert.equal(g.lx().history.length, 1);
});

test("0.1's own sheet field names carry over as a custom sheet", async () => {
  const names = { experience_attribute_name: 'my_xp' };
  const g = await game({ state: { XP: {}, LAZYEXPERIENCE: { config: names } } });
  assert.equal(g.lx().config.system, 'custom');
  assert.equal(g.lx().config.customXp, 'my_xp');
});

test('with Update sheets off, XP is announced and logged but no sheet changes', async () => {
  const g = await game();
  await g.command('!lazyxp set updateSheets off');
  await g.command('!lazyxp add 80');
  await g.command('!lazyxp end');
  assert.equal(g.beaconWrites.length, 0);
  assert.match(g.chatText(), /Kildrak: <strong>80<\/strong> XP/);
  assert.deepEqual(g.lx().history[0].totals[0].xp, 80);
});

test('instant XP with nobody in the party is kept for later, and the GM is told', async () => {
  const g = createSandbox();
  await g.ready();
  await g.command('!lazyxp set payout instant');
  await g.command('!lazyxp add 90 Dragon');
  assert.match(g.lastChat(), /^\/w gm .*90/);
  assert.equal(g.lx().session.carried, 90);

  const pc = g.pc2024('Latecomer');
  await g.command('!lazyxp add 10 Dragon');
  assert.equal(g.beacon.get(pc.id).experience, 100);
  assert.match(g.lastChat(), /<strong>100<\/strong> XP.*Dragon/, 'the reason is announced');
});

test('a bonus is still paid to a character left out of the party since', async () => {
  const g = await game();
  const other = g.pc2024('Atala', { controlledby: 'p2' });
  await g.command(`!lazyxp bonus 25 --ids ${other.id}`);
  await g.command('!lazyxp add 100');
  await g.command(`!lazyxp exclude --ids ${other.id}`);
  await g.command('!lazyxp end');
  assert.equal(g.beacon.get(other.id).experience, 25);
  assert.equal(g.beacon.get(g.kildrak.id).experience, 100);
});

test('--ids takes token IDs as well as character IDs', async () => {
  const g = await game();
  const token = g.add('graphic', { represents: g.kildrak.id, _subtype: 'token' });
  await g.command(`!lazyxp bonus 15 --ids ${token.id}`);
  assert.equal(g.lx().session.bonuses[g.kildrak.id], 15);
  // With no IDs after it, the selected tokens are used.
  await g.command('!lazyxp bonus 5 --ids', [token]);
  assert.equal(g.lx().session.bonuses[g.kildrak.id], 20);
});

test('a second Help handout is removed when the handouts are rebuilt', async () => {
  const g = await game();
  const helps = () => g.sandbox.findObjs({ _type: 'handout', name: 'LazyExperience - Help' });
  g.add('handout', { name: 'LazyExperience - Help', notes: 'copy' });
  assert.equal(helps().length, 2);
  await g.command('!lazyxp journal');
  assert.equal(helps().length, 1);
  assert.match(helps()[0].get('notes'), /Quick [Ss]tart/);
});

test('an event that fails is logged, and later ones still work', async () => {
  const g = await game();
  const { token } = g.npc2024('Ogre', { xp: 450 });
  const broken = { id: 'bad', attrs: { _type: 'graphic' } };
  broken.get = () => {
    throw new Error('token is gone');
  };
  await g.edit(broken, {});
  assert.match(g.logs.join('\n'), /ERROR in change:graphic: token is gone/);
  await g.edit(token, { bar1_value: '0' });
  assert.equal(g.lx().session.kills[token.id].status, 'pending');
});

test('a setting keeps its value when it is given one it cannot use', async () => {
  const g = await game();
  for (const [key, bad] of [
    ['extraShares', 'lots'],
    ['extraShares', '2.5'],
    ['absentShare', '150%'],
    ['updateSheets', 'perhaps'],
    ['roster', 'nobody'],
    ['system', 'monopoly'],
    ['customLevels', 'low,high'],
    ['marker', 'no-such-marker'],
  ]) {
    const before = g.lx().config[key];
    await g.command(`!lazyxp set ${key} ${bad}`);
    assert.equal(g.lx().config[key], before, key);
    assert.ok(g.lastChat().includes(key), 'the error names the setting');
  }
});

test('a custom marker is found by name, and unreadable markers are not an error', async () => {
  const g = await game();
  await g.command('!lazyxp set marker defeated');
  assert.equal(g.lx().config.marker, 'Defeated::1234');
  g.sandbox.Campaign().set('_token_markers', 'not JSON');
  await g.command('!lazyxp set marker Slain');
  assert.equal(g.lx().config.marker, 'Defeated::1234');
  await g.command('!lazyxp set marker dead');
  assert.equal(g.lx().config.marker, 'dead');
});
