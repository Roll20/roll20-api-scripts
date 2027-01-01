/* Bars linked to a value of the 2024 sheet: Roll20 leaves the sheet as it was when a Mod changes such a bar. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));
const SUMMARY = { hp: { readonly: false }, ac: { readonly: true } };

/**
 * A goblin and Thora in the area, with bar 1 linked as told, and every change to a sheet kept. As in Roll20, a change
 * to the sheet sets the bar to the value the sheet had before.
 */
async function table({
  link = 'hp',
  summary = SUMMARY,
  setComputed,
  tokenMod = false,
  sheetHp = 20,
  late = false,
} = {}) {
  const api = createSandbox();
  const calls = [];
  const sheets = new Map();
  const hpOf = (id) => sheets.get(id) ?? sheetHp;
  const change = async ({ characterId, property, args }) => {
    const before = hpOf(characterId);
    calls.push([api.objects.get(characterId).get('name'), property, ...args]);
    sheets.set(characterId, args[0]);
    const setBack = () =>
      api
        .ofType('graphic')
        .filter((t) => t.get('represents') === characterId)
        .forEach((t) => t.set('bar1_value', before));
    await wait(5);
    if (before === args[0]) return;
    if (late) setTimeout(setBack, 40);
    else setBack();
  };
  api.sandbox.Campaign().computedSummary = summary;
  api.sandbox.getComputed = async ({ characterId }) => ({ current: hpOf(characterId), max: 20 });
  api.sandbox.setComputed = setComputed ?? change;
  if (tokenMod) {
    const observers = [];
    const { sendChat } = api.sandbox;
    api.sandbox.TokenMod = { ObserveTokenChange: (handler) => observers.push(handler) };
    api.sandbox.sendChat = (who, text, ...rest) => {
      if (!text.startsWith('!token-mod')) return sendChat(who, text, ...rest);
      setTimeout(() => {
        const tok = api.objects.get(/--ids (\S+)/.exec(text)[1]);
        const before = structuredClone(tok.attrs);
        const hp = Number(/bar1_value\|=(\d+)/.exec(text)[1]);
        change({ characterId: tok.get('represents'), property: 'hp', args: [hp] });
        tok.set('bar1_value', hp);
        observers.forEach((handler) => handler(tok, before));
      }, 5);
      return undefined;
    };
  }
  const wizard = api.character('Wizard', { left: 315, top: 315, controlledby: 'p1' }).token;
  const goblin = api.character('Goblin', { left: 525, top: 315, bar1: [20, 20], sheet: { npc: 1 } }).token;
  const thora = api.character('Thora', { left: 595, top: 315, bar1: [20, 20], sheet: { npc: 0 } }).token;
  [goblin, thora].forEach((t) => t.set('bar1_link', link));
  await api.ready();
  if (tokenMod) await api.command('!smartaoe set useTokenMod on');
  const cast = async (options) => {
    const given = `--aoeType|circle, float --radius|20ft --DC|99 --saveFormula|5eDEX --bar|1 ${options}`;
    await api.command(`!smartaoe {{ ${given} }}`, [wizard], 'p1');
    const control = api.ofType('graphic').find((g) => g.attrs.name === 'AoEControlToken');
    await api.move(control, 595, 315);
    await api.command(`!smarttrigger ${control.id}`, [], 'p1');
    await wait();
  };
  const run = async (command) => {
    calls.length = 0;
    await api.command(command, [], 'p1');
    await wait(tokenMod ? 400 : 120);
    return [...calls];
  };
  const bars = () => [goblin, thora].map((t) => Number(t.get('bar1_value')));
  return { api, goblin, thora, cast, run, calls, bars };
}

test('damage and Undo reach the sheet of a linked bar, for the bar and the sheet alike', async () => {
  const { cast, run, bars } = await table();
  await cast('--damageFormula1|4');
  const both = (hp) => [
    ['Goblin', 'hp', hp],
    ['Thora', 'hp', hp],
  ];
  assert.deepEqual(await run('!smartapply r1 all'), both(16));
  assert.deepEqual(bars(), [16, 16]);
  assert.deepEqual(await run('!smartapply undo r1 all'), both(20));
  assert.deepEqual(bars(), [20, 20]);
});

for (const tokenMod of [false, true]) {
  const how = tokenMod ? 'through TokenMod' : 'directly';
  for (const [sheetHp, late] of [
    [20, false],
    [20, true],
    [11, false],
  ]) {
    const when = late ? ', late' : '';
    test(`Roll20 setting a bar back${when} is put right, ${how}, with ${sheetHp} on the sheet`, async () => {
      const { cast, run, bars } = await table({ tokenMod, sheetHp, late });
      await cast('--damageFormula1|4');
      await run('!smartapply r1 all');
      assert.deepEqual(bars(), [16, 16]);
      await run('!smartapply undo r1 all');
      assert.deepEqual(bars(), [20, 20]);
    });
  }
}

test('results in quick succession all count, and the sheet ends at the last', async () => {
  const { api, cast, calls, bars } = await table();
  await cast('--damageFormula1|4');
  calls.length = 0;
  const commands = ['!smartapply r1 0', '!smartapply undo r1 0', '!smartapply r1 0'];
  await Promise.all(commands.map((c) => api.command(c, [], 'p1')));
  await wait();
  assert.deepEqual(calls.at(-1), ['Goblin', 'hp', 16]);
  assert.equal(bars()[0], 16);
});

test("another Mod's change in the meantime is kept", async () => {
  const { api, goblin, cast, run, bars } = await table({ setComputed: async () => {} });
  api.sandbox.SmartAoE.ObserveTokenChange((tok) => tok.id === goblin.id && tok.set('bar1_value', 18));
  await cast('--damageFormula1|4');
  await run('!smartapply r1 all');
  assert.deepEqual(bars(), [18, 16]);
});

test("NPCs only: a player character's sheet is left alone until its own Apply", async () => {
  const { cast, run } = await table();
  await cast('--damageFormula1|4 --damageTo|npcs --conditionFail|red');
  assert.deepEqual(await run('!smartapply r1 all'), [['Goblin', 'hp', 16]]);
  assert.deepEqual(await run('!smartapply r1 1'), [['Thora', 'hp', 16]]);
  assert.deepEqual(await run('!smartapply r1 1'), []);
  assert.deepEqual(await run('!smartapply undo r1 1'), [['Thora', 'hp', 20]]);
});

test('a bar with no link, an attribute, or a value that Mods cannot change is not sent to the sheet', async () => {
  for (const link of ['', '-Nattribute', 'ac']) {
    const { cast, run, bars } = await table({ link });
    await cast('--damageFormula1|4');
    assert.deepEqual(await run('!smartapply r1 all'), [], link);
    assert.deepEqual(bars(), [16, 16]);
  }
});

test('the bar still changes where the game has no such sheet, no setComputed, or the sheet refuses', async () => {
  const refuse = async () => {
    throw new Error('no');
  };
  for (const options of [{ summary: null }, { setComputed: 'none' }, { setComputed: refuse }]) {
    const { cast, run, bars } = await table(options);
    await cast('--damageFormula1|4');
    await run('!smartapply r1 all');
    assert.deepEqual(bars(), [16, 16]);
  }
});
