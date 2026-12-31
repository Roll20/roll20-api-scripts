/* Who gets the results: the "Results go to" setting and --whisperAll. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));
const FAIL = '--DC|99 --saveFormula|5eDEX --damageFormula1|4';

/** A wizard of player p1, a goblin and a hidden goblin on the GM layer. */
async function table({ setting, state } = {}) {
  const api = createSandbox({ state });
  const wizard = api.character('Wizard', { left: 315, top: 315, controlledby: 'p1' }).token;
  const goblins = [525, 595].map(
    (left, i) => api.character(`Goblin ${i + 1}`, { left, top: 315, bar1: [7, 10] }).token,
  );
  goblins[1].set('layer', 'gmlayer');
  await api.ready();
  if (setting) await api.command(`!smartaoe set resultsTo ${setting}`);
  /** Casts at a place as player p1 and returns the messages that follow the trigger. */
  const cast = async (command, { left = 595, who = 'p1', selected = [wizard] } = {}) => {
    const from = api.chat.length;
    await api.command(command, selected, who);
    const control = api
      .ofType('graphic')
      .filter((g) => g.attrs.name === 'AoEControlToken')
      .at(-1);
    if (!control) return api.chat.slice(from).map((c) => c.text);
    await api.move(control, left, 315);
    const n = api.chat.length;
    await api.command(`!smarttrigger ${control.id}`, [], who);
    await wait();
    return api.chat.slice(n).map((c) => c.text);
  };
  const run = async (command, who) => {
    const n = api.chat.length;
    await api.command(command, [], who);
    return api.chatSince(n);
  };
  return { api, wizard, goblins, cast, run };
}

const burst = (options) => `!smartaoe {{ --aoeType|circle, float --radius|20ft ${options} }}`;
const isGm = (text) => text.startsWith('/w gm ');
const isCaster = (text) => /^\/w "[^"]+" /.test(text) && !isGm(text);

test('--whisperAll|gm sends one card to the GM, with every target on it', async () => {
  const { cast, run, goblins } = await table();
  const said = await cast(burst(`${FAIL} --whisperAll|gm --desc|Boom`));
  assert.equal(said.length, 1);
  assert.ok(isGm(said[0]));
  assert.match(said[0], /Goblin 1[\s\S]*Goblin 2/);
  assert.match(said[0], /Boom/);
  assert.match(said[0], /!smartapply r1 gm/);

  for (const command of ['!smartapply r1 0', '!smartapply r1 gm', '!smartapply r1 all', '!smartapply set r1 0 2']) {
    const answer = await run(command, 'p1');
    assert.ok(isCaster(answer), `${command}: ${answer.slice(0, 80)}`);
  }
  assert.deepEqual(
    goblins.map((g) => Number(g.get('bar1_value'))),
    [7, 7],
  );

  assert.ok(isGm(await run('!smartapply r1 gm')));
  assert.ok(isGm(await run('!smartapply undo r1 gm')));
  assert.ok(isGm(await run('!smartapply set r1 0 2')));
});

test('a player who types a command for a card the GM alone has is told so, not that it was applied', async () => {
  const { cast, run, goblins } = await table();
  await cast(burst(`${FAIL} --whisperAll|gm`));
  const hp = () => goblins.map((g) => Number(g.get('bar1_value')));
  const all = ['!smartapply r1 all', '!smartapply undo r1 all'];
  const gmOnly = [...all, '!smartapply r1 gm', '!smartapply r1 0', '!smartapply undo r1 0', '!smartapply set r1 0 2'];
  for (const who of ['p1', 'p2']) {
    for (const command of gmOnly) {
      assert.match(await run(command, who), /Only the GM can do that/, `${who}: ${command}`);
    }
  }
  assert.deepEqual(hp(), [7, 7]);

  //for the GM, "all" is every target of such a card
  assert.ok(isGm(await run(all[0])));
  assert.deepEqual(hp(), [3, 3]);
  assert.match(await run(all[0]), /applied already/);
  assert.match(await run(all[0], 'p1'), /Only the GM can do that/);
  await run(all[1]);
  assert.deepEqual(hp(), [7, 7]);
});

test('with --autoApply and no targets everything still goes to the GM alone', async () => {
  const { cast } = await table();
  const applied = await cast(burst(`${FAIL} --whisperAll|gm --autoApply|true`));
  assert.ok(applied.length >= 2);
  assert.ok(applied.every(isGm), applied.map((t) => t.slice(0, 30)).join('\n'));
  const empty = await cast(burst('--noSave|true --damageFormula1|4 --whisperAll|gm'), { left: 1400 });
  assert.equal(empty.length, 1);
  assert.ok(isGm(empty[0]));
});

test('the setting decides for commands typed in full, templates and shapes', async () => {
  for (const [setting, who] of [
    ['everyone', (t) => !t.trim().startsWith('/w')],
    ['caster', isCaster],
    ['gm', isGm],
  ]) {
    const { api, cast } = await table({ setting });
    assert.equal(api.aoeState().config.resultsTo, setting);
    const commands = [burst(FAIL), `!smartaoe spell fireball ${FAIL}`, `!smartaoe shape ${burst(FAIL)}`];
    for (const command of commands) {
      const [first] = await cast(command);
      assert.ok(who(first), `${setting}: ${command}: ${first.slice(0, 60)}`);
    }
  }
});

test('--whisperAll wins over the setting, both ways', async () => {
  const { cast } = await table({ setting: 'gm' });
  for (const word of ['false', 'no', 'off', 'everyone']) {
    const [first] = await cast(burst(`${FAIL} --whisperAll|${word}`));
    assert.ok(!first.trim().startsWith('/w'), word);
  }
  for (const word of ['true', 'yes', 'on', 'Caster']) {
    const [first] = await cast(burst(`${FAIL} --whisperAll|${word}`));
    assert.ok(isCaster(first), word);
  }
});

test('it can go in the Default parameters, and a changed setting counts for an AoE on the map', async () => {
  const { api, wizard, cast } = await table();
  await api.command('!smartaoe set defaultParameters --whisperAll|gm');
  const [first] = await cast(`!smartaoe spell fireball ${FAIL}`);
  assert.ok(isGm(first));

  await api.command(burst(`${FAIL} --instant|false`), [wizard], 'p1');
  await api.command('!smartaoe set resultsTo gm');
  const control = api
    .ofType('graphic')
    .filter((g) => g.attrs.name === 'AoEControlToken')
    .at(-1);
  await api.move(control, 595, 315);
  const n = api.chat.length;
  await api.command(`!smarttrigger ${control.id}`, [], 'p1');
  await wait();
  assert.ok(isGm(api.chat[n].text));
});

test('a word --whisperAll does not know is refused, so nothing is shown by mistake', async () => {
  const { api, wizard } = await table();
  const n = api.chat.length;
  await api.command(burst(`${FAIL} --whisperAll|dm`), [wizard], 'p1');
  assert.match(api.chatSince(n), /Unknown --whisperAll value\. Use gm, caster or everyone/);
  assert.equal(api.aoeState().links.length, 0);
});

test('an AoE another Mod makes for a player whispers that player', async () => {
  const { wizard, cast } = await table();
  const command = burst(`${FAIL} --whisperAll|true --selectedID|${wizard.id} --playerID|p1`);
  const [first] = await cast(command, { who: 'API', selected: [] });
  assert.ok(isCaster(first), first.slice(0, 60));
});
