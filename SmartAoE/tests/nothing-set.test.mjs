/* An AoE with no save and no damage (a spell template or plain shape by itself) must not look as if it rolled a 0. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const NOTE = /no save or damage set/;

/** Triggers an AoE over one goblin and gives the results card's text and cells. */
async function trigger(command, attrs = {}) {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 385, top: 385 }).token;
  const goblin = api.character('Goblin', { left: 875, top: 875, bar1: [20, 20], attrs }).token;
  await api.ready();
  await api.command(command, [caster]);
  const control = api.objects.get(api.aoeState().links[0].controlTokID);
  await api.move(control, 875, 875);
  const before = api.chat.length;
  await api.command('!smarttrigger', [control]);
  const html = api.chatSince(before);
  const row = html.slice(html.indexOf('Goblin</span>'));
  const cells = [...row.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].slice(0, 3).map((m) => m[1].replace(/<[^>]*>/g, '').trim());
  return { api, goblin, html, cells };
}

for (const command of ['!smartaoe {{ --aoeType|circle, float --radius|10ft }}', '!smartaoe spell fireball']) {
  test(`dashes and a note instead of zeros: ${command}`, async () => {
    const { html, cells } = await trigger(command, { npc_traits: 'Magic Resistance' });
    assert.deepEqual(cells, ['\u2014', '\u2014', '\u2014']);
    assert.match(html, NOTE);
    assert.match(html, /--saveFormula/);
  });
}

test('damage without a save shows the damage, no save roll and no note', async () => {
  const { html, cells } = await trigger('!smartaoe {{ --aoeType|circle, float --radius|10ft --damageFormula1|7 }}');
  assert.deepEqual(cells, ['\u2014', 'F', '7']);
  assert.doesNotMatch(html, NOTE);
});

test('a save without damage is rolled, with no note', async () => {
  const { html, cells } = await trigger(
    '!smartaoe {{ --aoeType|circle, float --radius|10ft --dc|30 --saveFormula|[[1d20+5]] }}',
  );
  assert.match(cells[0], /^\d+$/);
  assert.notEqual(cells[0], '0');
  assert.deepEqual(cells.slice(1), ['F', '0']);
  assert.doesNotMatch(html, NOTE);
});

test('a target can still be given an amount by hand', async () => {
  const { api, goblin } = await trigger('!smartaoe spell fireball');
  await api.command('!smartapply set r1 0 6');
  await api.command('!smartapply r1 0');
  assert.equal(Number(goblin.get('bar1_value')), 14);
});
