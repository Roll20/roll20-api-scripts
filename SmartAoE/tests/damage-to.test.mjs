/* Whose hit points Apply all and --autoApply change: the "Apply damage to" setting and --damageTo. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));
const FAIL = '--DC|99 --saveFormula|5eDEX --conditionFail|red --bar|1';

/** A caster, then a goblin (an NPC) and Thora (a player character) in the area, on the 2014 sheet unless told otherwise. */
async function table({
  setting = 'npcs',
  thora = { attrs: { npc: '0' } },
  goblin = { attrs: { npc: '1' } },
  tokenMod,
} = {}) {
  const api = createSandbox();
  const wizard = api.character('Wizard', { left: 315, top: 315, controlledby: 'p1' }).token;
  const npc = api.character('Goblin', { left: 525, top: 315, bar1: [20, 20], ...goblin }).token;
  const pc = api.character('Thora', { left: 595, top: 315, bar1: [20, 20], ...thora }).token;
  const commands = [];
  if (tokenMod) {
    const observers = [];
    const { sendChat } = api.sandbox;
    api.sandbox.TokenMod = { ObserveTokenChange: (handler) => observers.push(handler) };
    api.sandbox.sendChat = (who, text, ...rest) => {
      if (!text.startsWith('!token-mod')) return sendChat(who, text, ...rest);
      commands.push(text);
      setTimeout(() => {
        const tok = api.objects.get(/--ids (\S+)/.exec(text)[1]);
        const before = structuredClone(tok.attrs);
        const hp = /bar1_value\|=(\d+)/.exec(text)?.[1];
        if (hp) tok.set('bar1_value', hp);
        if (/statusmarkers\|red/.test(text)) tok.set('statusmarkers', 'red');
        if (/statusmarkers\|-red/.test(text)) tok.set('statusmarkers', '');
        observers.forEach((handler) => handler(tok, before));
      }, 5);
      return undefined;
    };
  }
  await api.ready();
  const seen = [];
  api.sandbox.SmartAoE.ObserveTokenChange((tok) => seen.push(tok.get('name')));
  if (setting) await api.command(`!smartaoe set damageTo ${setting}`);
  if (tokenMod) await api.command('!smartaoe set useTokenMod on');
  const run = async (command, who) => {
    const n = api.chat.length;
    await api.command(command, [], who);
    await wait(tokenMod ? 200 : 20);
    return api.chatSince(n);
  };
  /** Casts over both and returns the messages that follow the trigger. */
  const cast = async (options = '--damageFormula1|4') => {
    await api.command(`!smartaoe {{ --aoeType|circle, float --radius|20ft ${FAIL} ${options} }}`, [wizard], 'p1');
    const control = api
      .ofType('graphic')
      .filter((g) => g.attrs.name === 'AoEControlToken')
      .at(-1);
    await api.move(control, 595, 315);
    const n = api.chat.length;
    await api.command(`!smarttrigger ${control.id}`, [], 'p1');
    await wait(tokenMod ? 200 : 60);
    return api.chatSince(n);
  };
  const hp = () => [npc, pc].map((t) => Number(t.get('bar1_value')));
  const markers = () => [npc, pc].map((t) => t.get('statusmarkers'));
  return { api, npc, pc, run, cast, hp, markers, seen, commands };
}

test('everyone unless changed: nothing about a sheet matters, and the card says nothing new', async () => {
  const { cast, run, hp, api } = await table({ setting: '' });
  assert.equal(api.aoeState().config.damageTo, 'everyone');
  assert.doesNotMatch(await cast(), /Not applied automatically/);
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [16, 16]);
});

for (const tokenMod of [false, true]) {
  const how = tokenMod ? ', through TokenMod' : '';

  test(`NPCs only: Apply all gives a player character the marker and leaves the damage${how}`, async () => {
    const { cast, run, hp, markers, seen, commands } = await table({ tokenMod });
    const card = await cast();
    assert.equal(card.match(/Not applied automatically/g).length, 1);
    assert.match(card, /Thora[\s\S]*Not applied automatically/);

    const said = await run('!smartapply r1 all');
    assert.deepEqual(hp(), [16, 20]);
    assert.deepEqual(markers(), ['red', 'red']);
    assert.match(said, /Applied 4 damage to Goblin/);
    assert.match(said, /Thora: 4 damage, not applied \(player character\)/);
    assert.match(said, /!smartapply undo r1 0"/);
    assert.match(said, /!smartapply r1 1"/);
    assert.match(said, /!smartapply undo r1 all"/);
    if (tokenMod) assert.equal(commands.length, 2);
    else assert.equal(seen.filter((name) => name === 'Thora').length, 1); //other Mods hear of the marker

    assert.match(await run('!smartapply r1 all'), /applied already/);
    assert.deepEqual(hp(), [16, 20]);

    //the target's own button applies it, once, and Undo takes back both
    assert.match(await run('!smartapply r1 1'), /Applied 4 damage to Thora/);
    assert.deepEqual(hp(), [16, 16]);
    assert.match(await run('!smartapply r1 1'), /applied already/);
    assert.deepEqual(hp(), [16, 16]);
    await run('!smartapply undo r1 1');
    assert.deepEqual(hp(), [16, 20]);
    assert.deepEqual(markers(), ['red', '']);
  });

  test(`Undo all takes a player character's marker off again${how}`, async () => {
    const { cast, run, hp, markers } = await table({ tokenMod });
    await cast();
    await run('!smartapply r1 all');
    assert.match(await run('!smartapply undo r1 all'), /Undone for Goblin[\s\S]*Undone for Thora/);
    assert.deepEqual(hp(), [20, 20]);
    assert.deepEqual(markers(), ['', '']);
    await run('!smartapply r1 all');
    assert.deepEqual(hp(), [16, 20]);
  });

  test(`--autoApply leaves it too, and the message has the button that applies it${how}`, async () => {
    const { cast, run, hp } = await table({ tokenMod });
    const said = await cast('--damageFormula1|4 --autoApply|true');
    assert.deepEqual(hp(), [16, 20]);
    assert.match(said, /Thora: 4 damage, not applied[\s\S]*!smartapply r1 1"/);
    await run('!smartapply r1 1', 'p2');
    assert.deepEqual(hp(), [16, 16]);
  });
}

test('the button of a row applies the damage without Apply all', async () => {
  const { cast, run, hp } = await table();
  await cast();
  await run('!smartapply r1 1');
  assert.deepEqual(hp(), [20, 16]);
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [16, 16]);
});

test('healing waits in the same way', async () => {
  const { cast, run, hp, npc, pc } = await table();
  npc.set('bar1_value', 10);
  pc.set('bar1_value', 10);
  await cast('--damageFormula1|-5');
  assert.match(await run('!smartapply r1 all'), /Thora: 5 healing, not applied/);
  assert.deepEqual(hp(), [15, 10]);
  await run('!smartapply r1 1');
  assert.deepEqual(hp(), [15, 15]);
});

test('a player character at 0 HP is not marked or removed by an AoE that leaves the damage', async () => {
  const { cast, run, pc } = await table();
  pc.set('bar1_value', 0);
  await cast('--damageFormula1|4 --zeroHPmarker|dead --removeAtZero|true');
  await run('!smartapply r1 all');
  assert.equal(pc.get('layer'), 'objects');
  assert.equal(pc.get('statusmarkers'), 'red');
});

test('with no damage the marker is applied as before, and can be undone', async () => {
  const { cast, run, markers } = await table();
  assert.doesNotMatch(await cast(''), /Not applied automatically/);
  const said = await run('!smartapply r1 all');
  assert.doesNotMatch(said, /not applied/);
  assert.match(said, /!smartapply undo r1 1"/);
  assert.deepEqual(markers(), ['red', 'red']);
});

test('without a marker there is nothing to undo for a player character', async () => {
  const { cast, run, hp } = await table();
  await cast('--damageFormula1|4 --conditionFail|');
  await run('!smartapply r1 all');
  const said = await run('!smartapply undo r1 all');
  assert.match(said, /Undone for Goblin/);
  assert.doesNotMatch(said, /Thora/);
  assert.deepEqual(hp(), [20, 20]);
});

test('the damage can still be changed after Apply all has left it', async () => {
  const { cast, run, hp } = await table();
  await cast();
  await run('!smartapply r1 all');
  assert.match(await run('!smartapply set r1 0 9'), /Goblin/);
  await run('!smartapply set r1 1 9');
  await run('!smartapply r1 1');
  assert.deepEqual(hp(), [16, 11]);
});

test('a token deleted before Apply all is named, and has no button', async () => {
  const { cast, run, pc, hp, npc } = await table();
  await cast();
  pc.remove();
  const said = await run('!smartapply r1 all');
  assert.match(said, /Thora is no longer on the map/);
  assert.equal(Number(npc.get('bar1_value')), 16);
  assert.equal(hp()[0], 16);
});

test('--damageTo wins over the setting, both ways, and refuses other words', async () => {
  const spare = await table({ setting: 'everyone' });
  await spare.cast('--damageFormula1|4 --damageTo|NPCs');
  await spare.run('!smartapply r1 all');
  assert.deepEqual(spare.hp(), [16, 20]);

  const all = await table();
  await all.cast('--damageFormula1|4 --damageTo|everyone');
  await all.run('!smartapply r1 all');
  assert.deepEqual(all.hp(), [16, 16]);

  const n = all.api.chat.length;
  await all.api.command('!smartaoe {{ --aoeType|circle, float --damageTo|goblins }}', [all.npc], 'gm1');
  assert.match(all.api.chatSince(n), /Unknown --damageTo value/);
  assert.match(await all.run('!smartaoe set damageTo nobody'), /damageTo/);
  assert.equal(all.api.aoeState().config.damageTo, 'npcs');
});

test('an AoE and a card from before the setting work as they did', async () => {
  const { cast, run, hp, api } = await table({ setting: 'everyone' });
  await cast();
  delete api.aoeState().results.cards[0].targets[1].held;
  await run('!smartaoe set damageTo npcs');
  await run('!smartapply r1 all');
  assert.deepEqual(hp(), [16, 16]);
});

const HELD = [
  ['2014: npc is 0', { attrs: { npc: '0' } }],
  ['2014: npc is 0, with a challenge rating left from before', { attrs: { npc: '0', npc_challenge: '2' } }],
  ['2024: npc is 0 and there is no challenge rating', { sheet: { npc: 0, npc_challenge: '' } }],
  ['Pathfinder Community: is_npc is 0, and no player controls it', { sheet: { is_npc: '0' } }],
  ['Pathfinder 2e: a character whose Options tab is open', { attrs: { sheet_type: 'options' } }],
  ['another sheet, controlled by a player', { controlledby: 'gm1,p2' }],
  ['another sheet, controlled by everyone', { controlledby: 'all' }],
  ['a blank npc, controlled by a player', { attrs: { npc: '' }, controlledby: 'p2' }],
];
const DAMAGED = [
  ['2014: npc is 1', { attrs: { npc: '1' }, controlledby: 'p2' }],
  ['2024: npc is 1', { sheet: { npc: 1, npc_challenge: '1/4' } }],
  ['2024: a monster whose sheet was never opened', { sheet: { npc: 0, npc_challenge: '21' } }],
  ['2024: the same with a challenge rating of 0', { sheet: { npc: 0, npc_challenge: '0' } }],
  ['Pathfinder Community: is_npc is 1, though a player controls it', { attrs: { is_npc: '1' }, controlledby: 'p2' }],
  [
    'Pathfinder 2e: sheet_type is npc, though a player controls it',
    { attrs: { sheet_type: 'npc' }, controlledby: 'p2' },
  ],
  ['another sheet with a ticked box', { attrs: { npc: 'on' }, controlledby: 'p2' }],
  ['another sheet that no player controls', {}],
  ['another sheet, controlled by the GM', { controlledby: 'gm1' }],
];
for (const [cases, left] of [
  [HELD, 20],
  [DAMAGED, 16],
]) {
  for (const [name, thora] of cases) {
    test(`${left === 20 ? 'player character' : 'NPC'} — ${name}`, async () => {
      const { cast, run, hp } = await table({ thora });
      await cast();
      await run('!smartapply r1 all');
      assert.deepEqual(hp(), [16, left]);
    });
  }
}
