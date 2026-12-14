// The GM's settings, clean-up, actor types and what happens at 0 HP.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { C, game, nextTurn, say } from './game.mjs';

const APPLY = '--source Aria --target Goblin --condition Grappled --duration until removed';

test('each setting is checked before it is saved', async () => {
  const g = await game();
  const config = () => g.ctState().config;
  await say(g, '--config healthBar bar2_value');
  assert.equal(config().healthBar, 'bar2_value');
  for (const bad of [
    'healthBar bar9',
    'useMarkers perhaps',
    'gameSystem chess',
    'language klingon',
    'nonsense 1',
    'marker Grappled',
    'marker Nonsense=grab',
    'marker Grappled=',
    'marker-pick Nonsense',
    'marker-clear Spell',
  ]) {
    const before = JSON.stringify(config());
    assert.match(await say(g, `--config ${bad}`), /Warning/, bad);
    assert.equal(JSON.stringify(config()), before, bad);
  }
  assert.match(await say(g, '--config language klingon'), /Français/);
  assert.match(await say(g, '--config gameSystem chess'), /pathfinder2e/);
  await say(g, '--config language EN');
  assert.equal(config().language, 'en-US');
});

test('changing the game system brings its own conditions', async () => {
  const g = await game();
  await say(g, '--config gameSystem pathfinder2e');
  assert.equal(g.ctState().config.gameSystem, 'pathfinder2e');
  assert.match(await say(g, '--prompt'), /--condition Clumsy"/);
});

test('One-Click options can choose the game system, health bar and language', async () => {
  const g = await game({
    useroptions: { gameSystem: 'pathfinder2e', healthBar: 'bar3_value', language: 'fr' },
  });
  const { gameSystem, healthBar, language } = g.ctState().config;
  assert.deepEqual([gameSystem, healthBar, language], ['pathfinder2e', 'bar3_value', 'fr']);
});

test('the marker picker shows the game’s markers and outlines the chosen one', async () => {
  const g = await game();
  const pick = () => say(g, '--config marker-pick Grappled');
  const chosen = () => g.ctState().config.markers.Grappled;
  assert.match(await pick(), /Warning/, 'no marker has a picture');
  g.campaign.attrs.token_markers = JSON.stringify([
    { name: 'grab', tag: 'grab', url: 'https://example.com/grab.png' },
    { name: 'Sleepy', tag: 'sleepy::123', url: 'https://example.com/s.png' },
  ]);
  const card = await pick();
  assert.match(card, /--config marker Grappled=Sleepy/);
  assert.equal(card.match(/outline:2px/g).length, 1);
  await say(g, '--config marker Grappled=Sleepy');
  assert.equal(chosen(), 'sleepy::123');

  g.campaign.attrs.token_markers = 'not json';
  await say(g, '--config marker Grappled=other');
  assert.equal(chosen(), 'other');
  g.campaign.attrs.token_markers = '';
  assert.match(await pick(), /Warning/);
});

test('markers can be turned off, and a marker already there is kept', async () => {
  const g = await game();
  g.gob.token.attrs.statusmarkers = 'grab@2,red';
  await say(g, APPLY);
  assert.equal(g.gob.token.attrs.statusmarkers, 'grab@2,red');
  await say(g, '--config useMarkers false');
  await say(g, '--source Aria --target Orc --condition Prone');
  assert.equal(g.orc.token.attrs.statusmarkers, '');
});

test('a marker two conditions share stays until both have ended', async () => {
  const g = await game();
  await say(g, APPLY);
  await say(g, APPLY.replace('Aria', 'Bram'));
  const [first, second] = g.ctState().active;
  await say(g, `--remove ${first.id}`);
  assert.equal(g.gob.token.attrs.statusmarkers, 'grab');
  await say(g, `--remove ${second.id}`);
  assert.equal(g.gob.token.attrs.statusmarkers, '');
  assert.match(await say(g, `--remove ${second.id}`), /Warning/);
});

test('suppressPublicChat keeps conditions out of public chat', async () => {
  const g = await game();
  await say(g, '--config suppressPublicChat true');
  const before = g.chat.length;
  await say(g, APPLY);
  const said = g.chat.slice(before);
  assert.ok(said.length > 0);
  assert.ok(said.every((c) => c.text.startsWith('/w ')));
});

test('--config marker-clear leaves a condition with no marker, after a restart too', async () => {
  const g = await game();
  await say(g, '--config marker-clear Grappled');
  assert.doesNotMatch(await say(g, '--config'), /<code[^>]*>grab</);
  await say(g, '--config icons true'); // saving another setting keeps it cleared
  await say(g, APPLY);
  assert.equal(g.gob.token.attrs.statusmarkers, '');

  const again = await game({ state: g.sandbox.state });
  await say(again, '--source Bram --target Orc --condition Grappled');
  assert.equal(again.orc.token.attrs.statusmarkers, '');

  await say(again, '--config marker Grappled=grab');
  await say(again, '--source Aria --target Orc --condition Grappled');
  assert.equal(again.orc.token.attrs.statusmarkers, 'grab', 'it can be set again');
});

test('--cleanup drops conditions whose token or row has gone, and orphaned rows', async () => {
  const g = await game();
  await say(g, APPLY);
  for (const who of ['Orc', 'Bram', 'Aria']) {
    await say(g, `--source Aria --target ${who} --condition Prone`);
  }
  const onAria = g.ctState().active.at(-1).id;
  // Changes made while the Mod was not running, so it saw no events.
  g.objects.delete(g.gob.token.id);
  g.setTurnorder([
    ...g.turnorder().filter((r) => r.id !== g.orc.token.id && r._ct !== onAria),
    { id: '-1', pr: '', custom: 'lost', _ct: 'ct_lost' },
  ]);
  await say(g, '--cleanup');
  const [left, ...others] = g.ctState().active;
  assert.equal(left.targetName, 'Bram');
  assert.equal(others.length, 0);
  assert.deepEqual(
    g.turnorder().flatMap((r) => r._ct ?? []),
    [left.id]
  );
  assert.equal(g.orc.token.attrs.statusmarkers, '');
});

test('a row the GM deletes from the Turn Tracker ends its condition', async () => {
  const g = await game();
  await say(g, APPLY);
  await nextTurn(g);
  await g.turn(g.turnorder().filter((r) => !r._ct));
  assert.equal(g.ctState().active.length, 0);
  assert.equal(g.gob.token.attrs.statusmarkers, '');
});

test('a row deleted straight after the condition is applied ends it at once', async () => {
  const g = await game();
  await nextTurn(g);
  await say(g, APPLY);
  await g.turn(g.turnorder().filter((r) => !r._ct));
  assert.equal(g.ctState().active.length, 0);
  assert.equal(g.gob.token.attrs.statusmarkers, '');
});

test('sorting the Turn Tracker offers to put condition rows back under their tokens', async () => {
  const g = await game();
  await say(g, APPLY);
  await g.turn(g.turnorder()); // the Mod's own change is seen first
  const row = g.turnorder().find((r) => r._ct);
  const before = g.chat.length;
  const creatures = g.turnorder().filter((r) => !r._ct);
  await g.turn([row, ...creatures.reverse()]);
  assert.match(g.chatSince(before), /--reorder-conditions/);

  const asked = g.chat.length;
  await g.turn(g.turnorder());
  assert.equal(g.chat.length, asked, 'not asked twice');

  await say(g, '--reorder-conditions');
  const rows = g.turnorder();
  const goblin = rows.findIndex((r) => r.id === g.gob.token.id);
  assert.equal(rows[goblin + 1]._ct, row._ct);
});

test('a condition on a token outside the Turn Tracker goes at the end', async () => {
  const g = await game();
  g.character('Rat');
  await say(g, '--source Aria --target Rat --condition Prone');
  assert.equal(g.turnorder().at(-1)._ct, g.ctState().active[0].id);
});

test('Turn Tracker rows from an old version are moved to the new form at start-up', async () => {
  const g = await game({ ready: false });
  g.setTurnorder([{ id: '-1', pr: '', custom: 'x', formula: 'ConditionTracker:ct_1' }]);
  await g.ready();
  assert.deepEqual(g.turnorder(), [{ id: '-1', pr: '', custom: 'x', formula: '', _ct: 'ct_1' }]);
});

test('a broken Turn Tracker is treated as empty', async () => {
  const g = await game();
  g.campaign.attrs.turnorder = 'oops';
  await g.fire('change:campaign:turnorder');
  assert.match(g.logs.join('\n'), /Failed to parse JSON/);
  assert.doesNotMatch(g.logs.join('\n'), /duration error/);
});

test('--reinstall-macro removes duplicates and macros of former GMs', async () => {
  const g = await game();
  const copy = { name: 'ConditionTrackerWizard', action: 'old' };
  g.add('macro', { ...copy, _playerid: 'gm1' });
  g.add('macro', { ...copy, _playerid: 'p1' });
  await say(g, '--reinstall-macro');
  const left = [...g.objects.values()].filter((o) => o.attrs.name === copy.name);
  assert.equal(left.length, 1);
  assert.equal(left[0].attrs._playerid, 'gm1');
  assert.match(left[0].attrs.action, /!condition-tracker/);
});

test('with no GM in the game, macros wait for one', async () => {
  const g = await game({ setup: (api) => api.objects.delete('gm1') });
  assert.match(g.logs.join('\n'), /macro install skipped/);
});

test('--reinstall-handout leaves exactly one Help handout', async () => {
  const g = await game();
  const helps = () => g.handouts().filter((h) => /Help/.test(h.attrs.name));
  const [help] = helps();
  g.add('handout', { name: help.attrs.name });
  await say(g, '--reinstall-handout');
  assert.equal(helps().length, 1);
  helps()[0].remove();
  await say(g, '--reinstall-handout');
  assert.equal(helps().length, 1);
});

test('--help is for anyone; an unknown command gets the menu', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command(`${C} --help`, [], 'p1');
  const help = g.chatSince(before);
  for (const part of [/--reorder-conditions/, /Français/, /pathfinder2e/]) {
    assert.match(help, part);
  }
  assert.match(await say(g, '--whatever'), /--menu remove/);
  assert.doesNotMatch(await say(g, '--menu remove'), /--remove ct_/);
});

test('--classify shows and changes what a token or its character is', async () => {
  const g = await game();
  const goblin = [g.gob.token];
  const show = () => say(g, '--classify show', goblin);
  const override = () =>
    [...g.objects.values()].find((o) => o.attrs.name === 'ct_mod_actor_type')?.attrs.current;
  assert.match(await say(g, '--classify'), /Warning/);
  assert.match(await say(g, '--classify', [{ id: 'gone' }]), /Warning/);
  assert.match(await say(g, '--classify npc', [{ id: 'gone' }]), /Warning/);
  assert.match(await say(g, '--classify dragon', goblin), /Warning/);
  assert.match(await show(), /linked to a character with no other clue/);

  await say(g, '--classify ignored', goblin);
  assert.equal(override(), 'ignored');
  assert.match(await show(), /character override/);
  assert.doesNotMatch(await say(g, '--prompt --condition Prone'), />Goblin</);
  await say(g, '--classify pc', goblin);
  assert.equal(override(), 'pc');
  await say(g, '--classify auto', goblin);
  assert.equal(override(), undefined);

  await say(g, '--classify pc --scope token', goblin);
  assert.match(await show(), /token override/);
  await say(g, '--classify auto --scope token', goblin);
  assert.match(await show(), /linked to a character with no other clue/);
});

test('--classify on a token with no character changes the token itself', async () => {
  const g = await game();
  const goblin = [g.gob.token];
  const show = () => say(g, '--classify show', goblin);
  g.gob.token.attrs.represents = '';
  assert.match(await show(), /the token is not linked to a character/);
  await say(g, '--classify npc', goblin);
  assert.match(await show(), /token override/);
  await say(g, '--classify auto', goblin);
  assert.match(await show(), /the token is not linked to a character/);
  g.gob.token.attrs.represents = 'nobody';
  assert.match(await show(), /character not found/);
});

test('a token’s sheet and who controls it tell PCs from NPCs', async () => {
  const g = await game();
  const shown = (who) => say(g, '--classify show', [who.token]);
  const sheet = (who, name, current) =>
    g.add('attribute', { _characterid: who.ch.id, name, current });
  assert.match(await shown(g.aria), />PC<[\s\S]*who controls the character/);

  const npc = sheet(g.aria, 'npc', '1');
  assert.match(await shown(g.aria), />NPC<[\s\S]*game system sheet/);
  npc.set('current', '0');
  assert.match(await shown(g.aria), />PC</);

  sheet(g.gob, 'character_type', 'PC');
  assert.match(await shown(g.gob), />PC<[\s\S]*sheet attribute/);

  g.orc.ch.set('controlledby', 'gm1');
  assert.match(await shown(g.orc), />NPC</);
  g.orc.ch.set('controlledby', 'all');
  assert.match(await shown(g.orc), />PC</);
});

test('a PC at 0 HP can have its conditions removed or be made Incapacitated', async () => {
  const g = await game();
  const { id } = g.aria.token;
  const quiet = g.chat.length;
  await g.edit(g.aria.token, { bar1_value: 0 });
  assert.equal(g.chat.length, quiet, 'nothing to ask about');

  await g.edit(g.aria.token, { bar1_value: 10 });
  await say(g, '--source Orc --target Aria --condition Prone');
  const before = g.chat.length;
  await g.edit(g.aria.token, { bar1_value: 0 });
  assert.match(g.chatSince(before), new RegExp(`--zero-hp-incapacitated ${id}`));
  const asked = g.chat.length;
  await g.edit(g.aria.token, { bar1_value: -5 });
  assert.equal(g.chat.length, asked, 'asked once only');

  await say(g, `--zero-hp-incapacitated ${id}`);
  assert.equal(g.ctState().active.at(-1).condition, 'Incapacitated');
  assert.match(await say(g, `--zero-hp-incapacitated ${id}`), /Warning/);
  await say(g, `--zero-hp-remove-all ${id}`);
  assert.equal(g.ctState().active.length, 0);

  await say(g, '--source Orc --target Aria --condition Prone');
  await say(g, `--zero-hp-dead ${id}`);
  assert.equal(g.ctState().active.length, 0);
});

test('an NPC marked dead is offered for removal along with its conditions', async () => {
  const g = await game();
  await say(g, APPLY);
  const before = g.chat.length;
  await g.edit(g.gob.token, { statusmarkers: 'grab,dead' });
  const said = g.chatSince(before);
  assert.match(said, /--zero-hp-remove-all/);
  assert.match(said, /--zero-hp-remove-from-turn/);
});

test('0 HP commands cope with a token that has gone', async () => {
  const g = await game();
  assert.match(await say(g, '--zero-hp-to-map gone'), /Error/);
  assert.match(await say(g, '--zero-hp-incapacitated gone'), /Error/);
  for (const flag of ['remove-from-turn', 'remove-all', 'dead']) {
    assert.match(await say(g, `--zero-hp-${flag} gone`), /gone/, flag);
  }
});

test('an error in a Roll20 event is logged, not thrown', async () => {
  const g = await game();
  const broken = {
    get id() {
      throw new Error('broken token');
    },
    get() {
      throw new Error('broken token');
    },
  };
  await g.fire('change:graphic', broken, {});
  await g.fire('destroy:graphic', broken);
  g.sandbox.Campaign = () => {
    throw new Error('no campaign');
  };
  await g.fire('change:campaign:turnorder');
  const logs = g.logs.join('\n');
  assert.match(logs, /HP cleanup error: broken token/);
  assert.match(logs, /token cleanup error: broken token/);
  assert.match(logs, /duration error: no campaign/);
});
