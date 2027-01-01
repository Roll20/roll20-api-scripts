/* A --saveFormula written as [[…]]: Roll20 rolls it once, before SmartAoE sees it, so every target shares that roll. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));

/** Casts for 20 damage at two targets and gives, for each, the save and P or F on the card, the HP lost and its markers. */
async function cast(options, { attrs = {}, prepare = async () => {} } = {}) {
  const api = createSandbox();
  const caster = api.character('Caster', { left: 315, top: 315, attrs: { dexterity_save_bonus: '7' } }).token;
  const targets = ['Ann', 'Bob'].map(
    (name, i) =>
      api.character(name, { left: 595 + 70 * i, top: 315, bar1: [50, 50], attrs: { ref: '9', ...attrs } }).token,
  );
  await api.ready();
  await prepare(api, targets);
  await api.command(
    `!smartaoe {{ --aoeType|circle, float --radius|20ft --damageFormula1|20 --autoApply|1 --conditionPass|green --conditionFail|red ${options} }}`,
    [caster],
  );
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 595, 315);
  const before = api.chat.length;
  await api.command(`!smarttrigger ${control.id}`);
  await wait();
  const html = api.chatSince(before).replaceAll(/ title="[^"]*"/g, ''); //the hover text of the rolls
  return targets.map((token) => {
    const row = html.slice(html.indexOf(`${token.get('name')}</span>`));
    const cells = [...row.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((m) => m[1].replace(/<[^>]*>/g, '').trim());
    return {
      save: cells[0],
      result: cells[1],
      lost: 50 - Number(token.get('bar1_value')),
      marker: token.get('statusmarkers'),
    };
  });
}

const PASSED = { result: 'P', lost: 10, marker: 'green' };
const FAILED = { result: 'F', lost: 20, marker: 'red' };

const CASES = [
  // what, options, the save on the card, what follows
  ['a roll that passes', '--dc|15 --saveFormula|[[1d1+22]]', '23', PASSED],
  ['a roll that fails', '--dc|15 --saveFormula|[[1d1+5]]', '6', FAILED],
  ['a roll equal to the DC', '--dc|15 --saveFormula|[[1d1+14]]', '15', PASSED],
  ['a roll below 0', '--dc|-1 --saveFormula|[[1d1-6]]', '-5', FAILED],
  ['the caster’s attribute, filled in by Roll20', '--dc|8 --saveFormula|[[1d1+7]]', '8', PASSED],
  ['a bonus after the roll', '--dc|15 --saveFormula|[[1d1+9]] + 5', '15', PASSED],
  ['a bonus that is negative', '--dc|10 --saveFormula|[[1d1+9]]+-1', '9', FAILED],
  ['a roll among other text', '--dc|15 --saveFormula|REF: [[1d1+22]]', 'REF:23', PASSED],
  ['two rolls added', '--dc|15 --saveFormula|[[1d1+9]]+[[1d1+4]]', '15', PASSED],
  [
    'two rolls in other text, of which the first counts',
    '--dc|15 --saveFormula|[[1d1+22]] or [[1d1+1]]',
    '23or2',
    PASSED,
  ],
  ['a roll plus the bonus of each target', '--dc|15 --saveFormula|[[1d1+9]] + a{ref}', '19', PASSED],
  ['a DC that is a roll too', '--dc|[[10+5]] --saveFormula|[[1d1+22]]', '23', PASSED],
  ['a <<formula>> as before', '--dc|15 --saveFormula|<<1d1+22>>', '23', PASSED],
  ['a <<formula>> with a roll inside', '--dc|15 --saveFormula|<<1d1+[[20+2]]>>', '23', PASSED],
];

for (const [what, options, shown, follows] of CASES) {
  test(`${what}: ${follows.result} for every target`, async () => {
    for (const hit of await cast(options)) assert.deepEqual(hit, { save: shown, ...follows });
  });
}

test('Evasion uses the roll shown', async () => {
  const prepare = (api, targets) => api.command('!smartaoe evasion token evasion', targets);
  const lost = async (formula) => {
    const hits = await cast(`--dc|15 --saveType|dex --saveFormula|${formula}`, { prepare });
    return hits.map((hit) => hit.lost);
  };
  assert.deepEqual(await lost('[[1d1+22]]'), [0, 0]);
  assert.deepEqual(await lost('[[1d1+5]]'), [10, 10]);
});

test('Magic Resistance has no second roll to take, so the one roll counts', async () => {
  const attrs = { npc_traits: 'Magic Resistance' };
  for (const hit of await cast('--dc|15 --saveFormula|[[1d1+22]]', { attrs })) {
    assert.deepEqual([hit.result.slice(0, 1), hit.lost], ['P', 10]);
  }
});

test('every target has the same roll', async () => {
  const hits = await cast('--dc|15 --saveFormula|[[1d20+5]]');
  assert.equal(hits[0].save, hits[1].save);
  for (const { save, result } of hits) assert.equal(result, Number(save) >= 15 ? 'P' : 'F');
});
