/* --globalDamage: the ticked Global Damage Modifiers of a D&D 5e (2014) sheet, named as a real sheet saves them. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const row = (id, active, damage, type) => ({
  [`repeating_damagemod_${id}_global_damage_active_flag`]: active,
  [`repeating_damagemod_${id}_global_damage_name`]: 'Feature',
  [`repeating_damagemod_${id}_global_damage_damage`]: damage,
  [`repeating_damagemod_${id}_global_damage_critical_damage`]: '50',
  [`repeating_damagemod_${id}_global_damage_type`]: type,
});

/** What a goblin with 40 HP, resistant to fire, has left after one AoE. */
async function hpAfter(options, attrs, change) {
  const api = createSandbox();
  const caster = api.character('Barbarian', { left: 315, top: 315, attrs });
  const goblin = api.character('Goblin', {
    left: 595,
    top: 315,
    bar1: [40, 60],
    attrs: { npc: 1, npc_resistances: 'fire' },
  }).token;
  await api.ready();
  const command = `!smartaoe {{ --aoeType|circle, float --radius|10ft --noSave|true --autoApply|true ${options} }}`;
  await api.command(command, [caster.token]);
  const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
  await api.move(control, 595, 315);
  change?.(api, caster);
  await api.command(`!smarttrigger ${control.id}`);
  await new Promise((resolve) => setTimeout(resolve, 60));
  return Number(goblin.get('bar1_value'));
}

const rage = row('-OeTXPgwUtETGnetFZZd', '1', '3', '');
const frenzy = row('-Oe_XPg_UtETGnetFZZe', '1', '4+@{bonus}', 'fire');
const off = row('-OeTXPgwUtETGnetFZZf', '0', '20', 'cold');
const FIVE = '--damageFormula1|5 --damageType1|cold';

test('ticked modifiers are added, each with its own damage type; the others are not', async () => {
  //5 cold, 3 of the same type, and 4 + 2 fire that is halved
  assert.equal(await hpAfter(`${FIVE} --globalDamage|true`, { ...rage, ...frenzy, ...off, bonus: 2 }), 40 - 5 - 3 - 3);
});

test('a modifier without a type has the type of the first formula', async () => {
  assert.equal(await hpAfter('--damageFormula1|4 --damageType1|fire --globalDamage|true', rage), 40 - 2 - 1);
});

test('nothing is added without the option, or when it is turned off', async () => {
  assert.equal(await hpAfter(FIVE, rage), 35);
  assert.equal(await hpAfter(`${FIVE} --globalDamage|false`, rage), 35);
});

test('healing and areas without damage stay as they are', async () => {
  assert.equal(await hpAfter('--damageFormula1|-5 --globalDamage|true', rage), 45);
  assert.equal(await hpAfter('--globalDamage|true', rage), 40);
});

test('a sheet without the modifiers, an empty one, and a caster without a character add nothing', async () => {
  const option = `${FIVE} --globalDamage|true`;
  assert.equal(await hpAfter(option, {}), 35);
  assert.equal(await hpAfter(option, row('-a', '1', '', 'fire')), 35);
  assert.equal(await hpAfter(option, rage, (api, caster) => caster.token.set('represents', '')), 35);
});

test('the sheet is read when the area is triggered', async () => {
  const untick = (api) => {
    api.ofType('attribute').find((a) => a.attrs.name.endsWith('active_flag')).attrs.current = '0';
  };
  assert.equal(await hpAfter(`${FIVE} --globalDamage|true`, rage, untick), 35);
});
