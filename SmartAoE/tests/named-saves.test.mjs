/* The named saves of --saveFormula: each target rolls its own, and the docs list them all. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { saveList } from '../src/rolls.js';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));

/** What the sheet of each system gives for a Reflex save with this bonus. */
const SHEETS = {
  pf1REF: (bonus) => ({ reflex: bonus, saves_condition: '0', rollmod_save: '0' }),
  pfcREF: (bonus) => ({
    'total-Ref': bonus,
    ...Object.fromEntries(
      [
        'Ref-ability-mod',
        'Ref-trait',
        'Ref-resist',
        'Ref-misc-mod',
        'saves-cond',
        'buff_Ref-total',
        'buff_saves-total',
      ].map((name) => [name, '0']),
    ),
  }),
  pf2REF: (bonus) => ({
    saving_throws_reflex: bonus,
    saving_throws_reflex_proficiency_display: 'T',
    text_modifier: 'modifier',
    query_roll_bonus: '0',
    text_bonus: 'bonus',
  }),
};

for (const [name, attrs] of Object.entries(SHEETS)) {
  test(`${name} rolls for each target with its own bonus`, async () => {
    const api = createSandbox();
    const caster = api.character('Caster', { left: 315, top: 315 }).token;
    const quick = api.character('Quick', { left: 595, top: 315, bar1: [50, 50], attrs: attrs('100') }).token;
    const slow = api.character('Slow', { left: 665, top: 315, bar1: [50, 50], attrs: attrs('0') }).token;
    await api.ready();
    await api.command(
      `!smartaoe {{ --aoeType|circle, float --radius|20ft --dc|40+10 --saveFormula|${name} --damageFormula1|20 --autoApply|1 }}`,
      [caster],
    );
    const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
    await api.move(control, 595, 315);
    await api.command(`!smarttrigger ${control.id}`);
    await wait();
    assert.equal(Number(quick.get('bar1_value')), 40);
    assert.equal(Number(slow.get('bar1_value')), 30);
  });
}

test('the README and every Help handout list each named save', () => {
  const names = Object.keys(saveList).filter((name) => name !== 'custom');
  const docs = [new URL('../README.md', import.meta.url)];
  const locales = new URL('../src/locales/locale/', import.meta.url);
  docs.push(...fs.readdirSync(locales).map((file) => new URL(file, locales)));
  for (const doc of docs) {
    const text = fs.readFileSync(doc, 'utf8').toLowerCase();
    assert.deepEqual(
      names.filter((name) => !text.includes(name)),
      [],
      doc.pathname,
    );
  }
});
