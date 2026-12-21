/* The control token's character has no default token (for example one made by hand): the GM is told how to fix it. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

const BALL = '--aoeType|circle, float --radius|20ft --noSave|true --damageFormula1|1';

/** Sends an AoE command with the named character's default token replaced; returns the replies. */
async function castWith(defaultToken, { name = 'AoEControlToken', playerid = 'gm1' } = {}) {
  const api = createSandbox();
  const caster = api.character('Wizard', { left: 315, top: 315 }).token;
  if (name !== 'AoEControlToken') api.character(name);
  await api.ready();
  const character = api.ofType('character').find((c) => c.attrs.name === name);
  character.set('_defaulttoken', defaultToken);
  const from = api.chat.length;
  await api.command(`!smartaoe {{ ${BALL} --controlTokName|${name.toLowerCase()} }}`, [caster], playerid);
  assert.equal(api.aoeState().links.length, 0, 'no AoE');
  assert.equal(api.ofType('path').length, 0, 'no drawing');
  return api.chatSince(from);
}

for (const [what, token] of [
  ['null', 'null'],
  ['empty', ''],
  ['unreadable', '{oops'],
]) {
  test(`${what} default token: the GM gets instructions and no error text`, async () => {
    const said = await castWith(token);
    assert.match(said, /\/w gm /);
    assert.match(said, /"AoEControlToken" has no default token/);
    assert.match(said, /delete or rename that character/);
    assert.match(said, /set the selected token as its default token/);
    assert.doesNotMatch(said, /went wrong|has been told/);
  });
}

test('a character of your own is not to be deleted: SmartAoE would not make it again', async () => {
  const said = await castWith('null', { name: 'My Reticle' });
  assert.match(said, /"My Reticle" has no default token/);
  assert.match(said, /set the selected token as its default token/);
  assert.doesNotMatch(said, /delete or rename/);
});

test('a player is told that the GM knows, without the instructions', async () => {
  const [toGm, toPlayer, ...rest] = (await castWith('null', { playerid: 'p1' })).split('\n');
  assert.deepEqual(rest, []);
  assert.match(toGm, /^\/w gm .*delete or rename/);
  assert.match(toPlayer, /^\/w "(?!The GM)[^"]+" .*The GM has been told how to fix it/);
  assert.doesNotMatch(toPlayer, /delete or rename/);
});
