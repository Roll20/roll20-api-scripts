/* The hover text of a target's damage on the results card: what was rolled, and what changed it. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));
const PASS = '--DC|-99 --saveFormula|5eDEX';
const FAIL = '--DC|99 --saveFormula|5eDEX';
const FIRE = '--damageFormula1|32 --damageType1|fire';
const EDIT = 'Change the damage, or leave this target out';
const LISTS = '--resistAttr|my_resist --vulnerableAttr|my_weak --immunityAttr|my_immune';

/** Triggers an AoE over a goblin with these attributes, and gives the results card and the goblin's hover text. */
async function cast(options, { attrs = {}, evasion = '', language = '' } = {}) {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  const { token } = api.character('Goblin', { left: 595, top: 315, bar1: [50, 50], attrs });
  await api.ready();
  if (evasion) await api.command(`!smartaoe evasion token ${evasion}`, [token]);
  if (language) await api.command(`!smartaoe set language ${language}`);
  const from = api.chat.length;
  await api.command(`!smartaoe {{ --aoeType|circle, float --radius|20ft ${LISTS} ${options} }}`, [caster]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 595, 315);
  await api.command(`!smarttrigger ${control.id}`);
  await wait();
  const chat = api.chatSince(from);
  const lost = 50 - Number(token.get('bar1_value'));
  const raw = api.chat
    .slice(from)
    .map((c) => c.text)
    .join('\n');
  return { chat, raw, lost, link: chat.match(/<a href="!smart[^"]*" title="([^"]*)"/)?.[1] };
}

const RESIST = { my_resist: 'fire' };

for (const [name, options, setup, expected] of [
  ['resistance, then the save', `${PASS} ${FIRE}`, { attrs: RESIST }, '32 fire → 16 (resistance) → 8 (save passed)'],
  ['the save alone', `${PASS} ${FIRE}`, {}, '32 fire → 16 (save passed)'],
  ['resistance alone', `${FAIL} ${FIRE}`, { attrs: RESIST }, '32 fire → 16 (resistance)'],
  ['vulnerability', `${FAIL} ${FIRE}`, { attrs: { my_weak: 'fire' } }, '32 fire → 64 (vulnerability)'],
  ['immunity leaves the save nothing', `${PASS} ${FIRE}`, { attrs: { my_immune: 'fire' } }, '32 fire → 0 (immunity)'],
  ['no damage type', `${PASS} --damageFormula1|32`, {}, '32 → 16 (save passed)'],
  [
    'rules of the caster’s own',
    `${PASS} ${FIRE} --resistanceRule|-5 --damageSaveRule|/3`,
    { attrs: RESIST },
    '32 fire → 27 (resistance) → 9 (save passed)',
  ],
  ['Evasion', `${PASS} ${FIRE}`, { evasion: 'evasion' }, '32 fire → 0 (Evasion)'],
  ['Improved Evasion on a failed save', `${FAIL} ${FIRE}`, { evasion: 'improved' }, '32 fire → 16 (Improved Evasion)'],
  [
    'the type as the caster wrote it',
    `${FAIL} --damageFormula1|32 --damageType1|Fire`,
    { attrs: RESIST },
    '32 Fire → 16 (resistance)',
  ],
  [
    'two damage types',
    `${FAIL} ${FIRE} --damageFormula2|6 --damageType2|cold`,
    { attrs: RESIST },
    '32 fire → 16 (resistance); 6 cold',
  ],
  ['healing', `${PASS} --damageFormula1|-10`, {}, '-10 → -5 (save passed)'],
]) {
  test(`explains ${name}`, async () => {
    assert.equal((await cast(options, setup)).link, `${expected} | ${EDIT}`);
  });
}

test('a target that takes what was rolled has no explanation', async () => {
  assert.equal((await cast(`${FAIL} ${FIRE}`)).link, EDIT);
  //vulnerable and resistant: doubled, then halved
  assert.equal((await cast(`${FAIL} ${FIRE}`, { attrs: { my_weak: 'fire', my_resist: 'fire' } })).link, EDIT);
  assert.equal((await cast('')).link, EDIT, 'an AoE with nothing set');
});

test('--autoApply shows the explanation without the text about changing the damage', async () => {
  const { chat, lost } = await cast(`${PASS} ${FIRE} --autoApply|1`, { attrs: RESIST });
  assert.equal(lost, 8);
  assert.match(
    chat,
    /<span class="showtip tipsy" title="32 fire → 16 \(resistance\) → 8 \(save passed\)"[^>]*>8<\/span>/,
  );
  assert.ok(!chat.includes(EDIT));
  assert.doesNotMatch((await cast(`${FAIL} ${FIRE} --autoApply|1`)).chat, /title="32 fire/);
});

test('a damage type cannot break out of the hover text', async () => {
  const { raw } = await cast(`${PASS} --damageFormula1|32 --damageType1|a" onclick="b`);
  assert.match(raw, /title="32 a&quot; onclick=&quot;b → 16/);
});

test('Hebrew runs from right to left, arrows too', async () => {
  const { link } = await cast(`${PASS} ${FIRE}`, { attrs: RESIST, language: 'he' });
  const plain = link.replaceAll(/[\u2066-\u2069]/g, '');
  assert.match(plain, /^32 fire ← 16 \(עמידות\) ← 8 \(הצלה הצליחה\) \| /);
  assert.ok(link.startsWith('\u2067'));
});
