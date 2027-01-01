/* More than two damage formulas: --damageFormula3 to --damageFormula10, each with its own damage type. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));
const LISTS = '--resistAttr|my_resist --vulnerableAttr|my_weak --immunityAttr|my_immune';
const PASS = '--DC|-99 --saveFormula|5eDEX';
const FAIL = '--DC|99 --saveFormula|5eDEX';
const FOUR = [
  '--damageFormula1|8 --damageType1|slashing',
  '--damageFormula2|6 --damageType2|fire',
  '--damageFormula3|10 --damageType3|cold',
  '--damageFormula4|4 --damageType4|poison',
].join(' ');

/** Places an AoE over a goblin with 100 HP, and gives what is needed to trigger it and use its card. */
async function place(options, { attrs = {}, language = '', evasion = '' } = {}) {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  const { token } = api.character('Goblin', { left: 595, top: 315, bar1: [100, 100], attrs });
  await api.ready();
  if (language) await api.command(`!smartaoe set language ${language}`);
  if (evasion) await api.command(`!smartaoe evasion token ${evasion}`, [token]);
  const from = api.chat.length;
  await api.command(`!smartaoe {{ --aoeType|circle, float --radius|20ft ${LISTS} ${options} }}`, [caster]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  if (control) await api.move(control, 595, 315);
  const trigger = async () => {
    const n = api.chat.length;
    await api.command(`!smarttrigger ${control.id}`);
    await wait();
    return api.chatSince(n);
  };
  return { api, control, trigger, said: api.chatSince(from), hp: () => Number(token.get('bar1_value')) };
}

const why = (chat) => chat.match(/<a href="!smart[^"]*" title="([^"]*)"/)?.[1];
/** The damage types shown above the targets, by table row. */
const damageRows = (chat) =>
  [...chat.matchAll(/<tr style="background: #19212b; text-align:center">(.*?)<\/tr>/gs)].map((m) =>
    m[1].split('<td').slice(1),
  );

test('each damage type meets the resistances and immunities on its own', async () => {
  const { trigger, api, hp } = await place(`${FAIL} ${FOUR}`, {
    attrs: { my_resist: 'cold', my_immune: 'poison', my_weak: 'fire' },
  });
  const chat = await trigger();
  assert.match(chat, />8 \/ 12 \/ 5 \/ 0</);
  assert.match(
    why(chat),
    /^8 slashing; 6 fire → 12 \(vulnerability\); 10 cold → 5 \(resistance\); 4 poison → 0 \(immunity\) \|/,
  );
  await api.command('!smartapply r1 all');
  assert.equal(hp(), 75);
  await api.command('!smartapply undo r1 all');
  assert.equal(hp(), 100);
});

test('a passed save, Evasion and a changed amount cover every formula', async () => {
  const saved = await place(`${PASS} ${FOUR} --autoApply|true`);
  await saved.trigger();
  assert.equal(saved.hp(), 100 - 4 - 3 - 5 - 2);

  const evaded = await place(`${PASS} ${FOUR} --autoApply|true`, { evasion: 'evasion' });
  await evaded.trigger();
  assert.equal(evaded.hp(), 100);

  const changed = await place(`${FAIL} ${FOUR}`);
  assert.match(await changed.trigger(), /\|28\}/, 'the question offers the total');
  await changed.api.command('!smartapply set r1 0 9');
  await changed.api.command('!smartapply r1 all');
  assert.equal(changed.hp(), 91);
});

test('a gap in the numbers keeps each type with its own damage', async () => {
  const { trigger, api, hp } = await place(
    `${FAIL} --damageFormula1|5 --damageType1|fire --damageFormula4|[[2*6]] --damageType4|cold --damageType7|acid`,
    { attrs: { my_resist: 'cold' } },
  );
  const chat = await trigger();
  assert.match(why(chat), /^5 fire; 12 cold → 6 \(resistance\) \|/);
  assert.doesNotMatch(chat, /acid/, 'a type without damage shows nothing');
  await api.command('!smartapply r1 all');
  assert.equal(hp(), 89);
});

test('a later formula works alone, and as a number, a roll or <<formula>>', async () => {
  for (const formula of ['12', '[[2*6]]', '<<2*6>>']) {
    const { trigger, hp } = await place(`${FAIL} --autoApply|true --damageFormula3|${formula} --damageType3|cold`);
    assert.doesNotMatch(await trigger(), /no save or damage set/, formula);
    assert.equal(hp(), 88, formula);
  }
  const { trigger } = await place('--damageFormula3|12');
  assert.doesNotMatch(await trigger(), /no save or damage set/);
});

test('the last of two values for the same formula is used, so a default can be replaced', async () => {
  const { trigger, hp } = await place(
    `${FAIL} --autoApply|true --damageFormula3|[[2*6]] --damageType3|cold --damageFormula3|3`,
  );
  assert.match(await trigger(), /3.*cold/s);
  assert.equal(hp(), 97);
});

test('ten formulas work, the eleventh is refused by name', async () => {
  const ten = Array.from({ length: 10 }, (_, i) => `--damageFormula${i + 1}|1 --damageType${i + 1}|t${i + 1}`).join(
    ' ',
  );
  const { trigger, hp } = await place(`${FAIL} --autoApply|true ${ten}`);
  const rows = damageRows(await trigger());
  assert.deepEqual(
    rows.map((cells) => cells.map((cell) => /t\d+/.exec(cell)[0])),
    [
      ['t1', 't2'],
      ['t3', 't4'],
      ['t5', 't6'],
      ['t7', 't8'],
      ['t9', 't10'],
    ],
  );
  assert.equal(hp(), 90);

  const { api, said } = await place(`${FAIL} ${ten} --damageFormula11|1`);
  assert.match(said, /Unknown parameter: --damageformula11/);
  assert.equal(api.aoeState().links.length, 0);
});

test('the card shows two damage rolls to a row, and one left over takes the whole row', async () => {
  const { trigger } = await place(`${FAIL} --damageFormula1|1 --damageFormula2|2 --damageFormula3|3`);
  const rows = damageRows(await trigger());
  assert.deepEqual(
    rows.map((cells) => cells.length),
    [2, 1],
  );
  assert.match(rows[1][0], /^ colspan="2"/);
  const one = await place(`${FAIL} --damageFormula1|1`);
  assert.doesNotMatch(damageRows(await one.trigger())[0][0], /colspan/);
});

test('in Hebrew the amounts and the damage types keep their own direction', async () => {
  const { trigger } = await place(`${FAIL} ${FOUR}`, { language: 'he' });
  const chat = await trigger();
  assert.match(chat, /direction:rtl/);
  assert.match(chat, /\u20668 \/ 6 \/ 10 \/ 4\u2069/);
  for (const type of ['slashing', 'fire', 'cold', 'poison']) assert.ok(chat.includes(`\u2066${type}\u2069`), type);
});

test('an AoE already on the map from before 1.5.0 still triggers', async () => {
  const { api, trigger, hp } = await place(
    `${FAIL} --autoApply|true --damageFormula1|5 --damageType1|fire --damageFormula2|7 --damageType2|cold`,
    { attrs: { my_resist: 'cold' } },
  );
  const [link] = api.aoeState().links;
  assert.equal(link.moreDamage, undefined, 'one or two formulas store nothing new');
  delete link.moreDamage;
  await trigger();
  assert.equal(hp(), 92);
});
