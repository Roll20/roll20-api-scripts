/* Evasion and Improved Evasion: who has it, when it counts, and the GM's card. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const wait = () => new Promise((resolve) => setTimeout(resolve, 60));
const DEX = '--saveFormula|5eDEX';
const REF = '--saveFormula|pf1REF';
const PASS = '--DC|-99';
const FAIL = '--DC|99';

/** A wizard and a rogue with 50 HP, 20 ft away. */
async function table() {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  const { token, ch } = api.character('Rogue', { left: 595, top: 315, bar1: [50, 50] });
  await api.ready();
  const run = async (command, tokens = [], who = undefined) => {
    const n = api.chat.length;
    await api.command(command, tokens, who);
    return api.chatSince(n);
  };
  /** Casts for 20 damage and gives what the rogue lost, and the chat. */
  const cast = async (options, formula = 20) => {
    token.set('bar1_value', 50);
    const n = api.chat.length;
    await api.command(
      `!smartaoe {{ --aoeType|circle, float --radius|20ft --damageFormula1|${formula} --autoApply|1 ${options} }}`,
      [caster],
    );
    const control = api
      .ofType('graphic')
      .filter((g) => g.attrs.name === 'AoEControlToken')
      .at(-1);
    await api.move(control, 595, 315);
    await api.command(`!smarttrigger ${control.id}`);
    await wait();
    const lost = 50 - Number(token.get('bar1_value'));
    control.remove();
    return { lost, chat: api.chatSince(n) };
  };
  return { api, caster, token, ch, run, cast };
}

const RESULTS = [
  // save, result, kind, damage out of 20
  ['no Evasion, DEX', DEX, PASS, 'clear', 10],
  ['DEX, passed', DEX, PASS, 'evasion', 0],
  ['DEX, failed', DEX, FAIL, 'evasion', 10],
  ['REF, passed', REF, PASS, 'evasion', 0],
  ['REF, failed', REF, FAIL, 'evasion', 20],
  ['REF, passed, improved', REF, PASS, 'improved', 0],
  ['REF, failed, improved', REF, FAIL, 'improved', 10],
  ['CON, passed', '--saveFormula|5eCON', PASS, 'evasion', 10],
  ['a save for no damage', `${DEX} --damageSaveRule|*0`, FAIL, 'evasion', 20],
  ['a typed save', '--saveFormula|1d20+3', PASS, 'evasion', 10],
  ['a typed save with --saveType', '--saveFormula|1d20+3 --saveType|dex', PASS, 'evasion', 0],
  ['--saveType|other on a named save', `${DEX} --saveType|other`, PASS, 'evasion', 10],
  ['--evasion|false', `${DEX} --evasion|false`, PASS, 'evasion', 10],
  ['--evasion|true on another save', '--saveFormula|5eCON --evasion|true', PASS, 'evasion', 0],
  ['no save at all', '--noSave|1 --evasion|true', '', 'evasion', 20],
];

for (const [name, save, dc, kind, expected] of RESULTS) {
  test(`${name}: ${expected} of 20`, async () => {
    const { token, run, cast } = await table();
    await run(`!smartaoe evasion token ${kind}`, [token]);
    assert.equal((await cast(`${save} ${dc}`)).lost, expected);
  });
}

test('the card and the damage message name the Evasion used', async () => {
  const { token, run, cast } = await table();
  await run('!smartaoe evasion token improved', [token]);
  const { chat } = await cast(`${DEX} ${PASS}`);
  //under the name, in the damage's hover text and in the damage message
  assert.equal([...chat.matchAll(/Improved Evasion/g)].length, 3);
  assert.doesNotMatch((await cast(`--saveFormula|5eCON ${PASS}`)).chat, /Evasion/);
});

test('healing is never evaded', async () => {
  const { token, run, cast } = await table();
  await run('!smartaoe evasion token evasion', [token]);
  token.set('bar1_max', 90);
  assert.equal((await cast(`${DEX} ${FAIL}`, -20)).lost, -20);
});

test('a character’s Evasion covers its tokens; a token’s own setting wins', async () => {
  const { token, run, cast, api, ch } = await table();
  await run('!smartaoe evasion character evasion', [token]);
  assert.equal(api.aoeState().evasion.characters[ch.id], 'evasion');
  assert.equal((await cast(`${DEX} ${PASS}`)).lost, 0);
  await run(`!smartaoe evasion token none ${token.id}`);
  assert.equal((await cast(`${DEX} ${PASS}`)).lost, 10);
  await run('!smartaoe evasion token clear', [token]);
  assert.equal((await cast(`${DEX} ${PASS}`)).lost, 0);
  await run('!smartaoe evasion character clear', [token]);
  assert.equal((await cast(`${DEX} ${PASS}`)).lost, 10);
});

test('a token marker can show Evasion, with or without a badge number', async () => {
  const { token, run, cast, api } = await table();
  assert.match(await run('!smartaoe evasion marker improved Blue'), /blue: Improved Evasion/);
  assert.equal((await cast(`${REF} ${FAIL}`)).lost, 20);
  token.set('statusmarkers', 'red,blue@2');
  assert.equal((await cast(`${REF} ${FAIL}`)).lost, 10);
  await run('!smartaoe evasion character evasion', [token]);
  assert.equal((await cast(`${REF} ${FAIL}`)).lost, 10, 'the better of the two counts');
  await run('!smartaoe evasion marker clear blue');
  assert.deepEqual({ ...api.aoeState().evasion.markers }, {});
  assert.match(await run('!smartaoe evasion marker evasion no-such-marker'), /no token marker called/);
});

test('Condition Tracker: a condition stops Evasion under the rules that say so', async () => {
  const { api, token, run, cast } = await table();
  await run('!smartaoe evasion token evasion', [token]);
  let condition = 'Incapacitated';
  api.sandbox.ConditionTracker = { getConditions: (id) => (id === token.id ? [{ condition }] : []) };
  const blocked = await cast(`${DEX} ${PASS}`);
  assert.equal(blocked.lost, 10);
  assert.match(blocked.chat, /Evasion unavailable: Incapacitated/);
  assert.equal((await cast(`${REF} ${PASS}`)).lost, 0, 'not a Pathfinder condition');
  condition = 'Helpless';
  assert.equal((await cast(`${REF} ${PASS}`)).lost, 10);
  condition = 'Stunned';
  await run('!smartaoe set spellRules 2014');
  assert.equal((await cast(`${DEX} ${PASS}`)).lost, 0, 'the 2014 rules have no such limit');
});

test('an error in Condition Tracker does not stop the AoE', async () => {
  const { api, token, run, cast } = await table();
  await run('!smartaoe evasion token evasion', [token]);
  api.sandbox.ConditionTracker = {
    getConditions: () => {
      throw new Error('broken');
    },
  };
  assert.equal((await cast(`${DEX} ${PASS}`)).lost, 0);
  assert.ok(api.logs.some((line) => /could not read Condition Tracker: broken/.test(line)));
});

test('the card: GM only, asks for a token, says where Evasion comes from', async () => {
  const { token, run } = await table();
  assert.match(await run('!smartaoe evasion', [token], 'p1'), /Only the GM can do that/);
  assert.match(await run('!smartaoe evasion token evasion', [token], 'p1'), /Only the GM can do that/);
  const empty = await run('!smartaoe evasion');
  assert.match(empty, /^\/w "The GM" /);
  assert.match(empty, /Select one or more tokens/);
  assert.match(await run('!smartaoe evasion', [token]), /Rogue: None/);
  assert.match(await run('!smartaoe evasion character evasion', [token]), /Rogue: Evasion \(its character\)/);
  assert.match(await run('!smartaoe evasion token none', [token]), /Rogue: None \(this token\)/);
  assert.match(await run('!smartaoe evasion token wrong', [token]), /Use the buttons/);
  assert.match(await run('!smartaoe evasion constructor evasion', [token]), /Use the buttons/);
});

test('an unknown --saveType is refused', async () => {
  const { run, caster } = await table();
  assert.match(await run('!smartaoe --aoeType|line --saveType|luck', [caster]), /Unknown --saveType/);
});

test('deleting a token forgets its own setting', async () => {
  const { api, token, run } = await table();
  await run('!smartaoe evasion token evasion', [token]);
  token.remove();
  assert.deepEqual({ ...api.aoeState().evasion.tokens }, {});
});
