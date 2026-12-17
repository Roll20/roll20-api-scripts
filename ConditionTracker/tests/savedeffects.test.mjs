// Saved effects: hidden or masked notes on a token that remind the GM.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, nextTurn, say } from './game.mjs';

/** A game whose Goblin has one saved effect. */
async function withEffect(visibility = 'gm') {
  const g = await game();
  await say(
    g,
    `--saved add --token ${g.gob.token.id} --condition Other --visibility ${visibility} ` +
      `--other Plague --gm-label "Bog plague" --public-label "Looks ill" --source ${g.aria.token.id} ` +
      '--combat false'
  );
  g.effects = () => g.ctState().savedEffects[g.gob.token.id] || [];
  g.effect = () => g.effects()[0];
  return g;
}

/** Plays on until the Goblin starts its next turn, returning the chat. */
async function toGoblin(g) {
  const before = g.chat.length;
  do {
    await nextTurn(g);
  } while (g.turnorder()[0].id !== g.gob.token.id);
  return g.chatSince(before);
}

test('adding a saved effect asks for the condition and then who may see it', async () => {
  const g = await game();
  const goblin = [g.gob.token];
  assert.match(await say(g, '--saved'), /Warning/);
  assert.match(await say(g, '--saved add'), /Warning/);
  const add = new RegExp(`--saved add --token ${g.gob.token.id}`);
  assert.match(await say(g, '--saved', goblin), add);

  assert.match(await say(g, '--saved add', goblin), /--condition Grappled"/);
  const grappled = await say(g, '--saved add --condition Grappled', goblin);
  for (const who of ['public', 'masked', 'gm']) {
    assert.match(grappled, new RegExp(`--visibility ${who}`));
  }
  assert.match(await say(g, '--saved add --condition Spell', goblin), /--other \?\{/);
  assert.match(
    await say(g, '--saved add --condition Spell --visibility secret', goblin),
    /Warning/
  );

  await say(g, '--saved add --condition Spell --other Hex', goblin);
  const [effect] = g.ctState().savedEffects[g.gob.token.id];
  assert.equal(effect.visibility, 'gm');
  assert.equal(effect.gmLabel, 'Hex');
  assert.equal(effect.targetCharacterId, g.gob.ch.id);
});

test('the saved-effects card and the token report list a token’s effects', async () => {
  const g = await withEffect();
  const { id } = g.effect();
  const card = await say(g, '--saved view', [g.gob.token]);
  for (const action of ['edit', 'remove', 'promote', 'snooze']) {
    assert.match(card, new RegExp(`--saved ${action} ${id}`));
  }
  await say(g, '--source Aria --target Goblin --condition Prone --duration 1 round');
  await say(g, '--source Goblin --target Bram --condition Prone --duration until removed');
  await say(
    g,
    '--source Aria --target Goblin --condition Stunned --duration start of source next turn'
  );
  await say(g, `--saved snooze ${id} --scope combat`);
  const report = await say(g, '--report-token', [g.gob.token, g.orc.token]);
  assert.match(report, /Bog plague/);
  for (const condition of g.ctState().active) {
    assert.match(report, new RegExp(`--remove ${condition.id}`));
  }
  assert.match(await say(g, '--report-token'), /Warning/);
  assert.match(await say(g, '--report-token', [{ id: 'gone' }]), /Warning/);
  assert.match(await say(g, '--report-token', [{ id: '' }]), /Warning/);
});

test('a saved effect can be edited', async () => {
  const g = await withEffect();
  const edit = `--saved edit ${g.effect().id}`;
  const menu = await say(g, edit);
  assert.match(menu, /--gm-label \?\{[^}]*\|Bog plague\}/);
  assert.match(menu, /--visibility masked/);
  await say(
    g,
    `${edit} --gm-label "Marsh plague" --public-label Pale --other Fever --visibility masked`
  );
  const { gmLabel, publicLabel, other, visibility } = g.effect();
  assert.deepEqual(
    [gmLabel, publicLabel, other, visibility],
    ['Marsh plague', 'Pale', 'Fever', 'masked']
  );
  assert.match(await say(g, `${edit} --visibility everyone`), /Warning/);
  assert.equal(g.effect().visibility, 'masked');
});

test('a saved effect can be removed, and goes with its token', async () => {
  const g = await withEffect();
  await say(g, `--saved remove ${g.effect().id}`);
  assert.equal(g.effects().length, 0);

  const h = await withEffect();
  h.gob.token.remove();
  assert.equal(h.effects().length, 0);
});

test('every saved-effect action refuses a missing or unknown effect', async () => {
  const g = await game();
  for (const action of ['edit', 'remove', 'promote', 'snooze', 'snooze-clear']) {
    assert.match(await say(g, `--saved ${action}`), /Warning/, action);
    assert.match(await say(g, `--saved ${action} nope`), /Warning/, `${action} nope`);
  }
  assert.match(await say(g, '--saved promote nope --visibility public'), /Warning/);
  assert.match(await say(g, '--saved snooze nope --scope turn'), /Warning/);
});

test('promoting a saved effect shows players its public label, or nothing at all', async () => {
  const g = await withEffect('masked');
  const promote = `--saved promote ${g.effect().id}`;
  const rowed = (text) => g.turnorder().some((r) => r.custom === text);
  assert.match(await say(g, promote), /--visibility public/);

  await say(g, `${promote} --visibility gm`);
  assert.equal(g.effect().visibility, 'gm');
  assert.equal(g.turnorder().length, 4);

  await say(g, `${promote} --visibility public`);
  assert.ok(rowed('Bog plague'));

  await say(g, `--saved edit ${g.effect().id} --visibility masked`);
  assert.match(await say(g, `${promote} --visibility masked`), /Looks ill/);
  assert.ok(rowed('Looks ill'));

  g.objects.delete(g.gob.token.id);
  assert.match(await say(g, `${promote} --visibility public`), /Error/);
});

test('a promoted condition puts its marker on the token', async () => {
  const g = await game();
  await say(g, '--saved add --condition Grappled --visibility gm', [g.gob.token]);
  const [effect] = g.ctState().savedEffects[g.gob.token.id];
  await say(g, `--saved promote ${effect.id} --visibility public`);
  assert.equal(g.gob.token.attrs.statusmarkers, 'grab');
});

test('the GM is reminded of hidden effects when the token’s turn starts, but not public ones', async () => {
  const masked = await withEffect('masked');
  const before = masked.chat.length;
  const said = await toGoblin(masked);
  for (const part of [/Bog plague/, /Looks ill/, /Aria/]) assert.match(said, part);
  assert.ok(masked.chat.slice(before).every((c) => c.text.startsWith('/w ')));

  const open = await withEffect('public');
  assert.doesNotMatch(await toGoblin(open), /Bog plague/);
});

test('a reminder snoozed for a round comes back after it', async () => {
  const g = await withEffect();
  const { id } = g.effect();
  assert.match(await say(g, `--saved snooze ${id}`), /--scope rounds --rounds 3/);
  await say(g, `--saved snooze ${id} --scope rounds --rounds 1`);
  assert.doesNotMatch(await toGoblin(g), /Bog plague/);
  assert.match(await toGoblin(g), /Bog plague/);
  assert.equal(g.effect().snooze, null);
});

test('a reminder snoozed for this turn comes back on the next; a snooze can be cleared', async () => {
  const g = await withEffect();
  const { id } = g.effect();
  await say(g, `--saved snooze ${id} --scope turn --turn-key abc`);
  assert.equal(g.effect().snooze.snoozedOnTurnKey, 'abc');
  assert.match(await toGoblin(g), /Bog plague/);
  await say(g, `--saved snooze ${id} --scope combat`);
  await say(g, `--saved snooze-clear ${id}`);
  assert.equal(g.effect().snooze, null);
});

test('a reminder snoozed for this combat comes back once the Turn Tracker is emptied', async () => {
  const g = await withEffect();
  await say(g, `--saved snooze ${g.effect().id} --scope combat`);
  assert.doesNotMatch(await toGoblin(g), /Bog plague/);
  await g.turn([]);
  assert.equal(g.effect().snooze, null);
});
