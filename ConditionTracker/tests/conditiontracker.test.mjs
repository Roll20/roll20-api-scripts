import assert from 'node:assert/strict';
import { test } from 'node:test';
import { C, game, nextTurn } from './game.mjs';
import { decode } from './roll20-stub.mjs';

const HELP_HANDOUT = 'Condition Tracker — Help & Reference';

test('start-up makes the five macros and the Help handout', async () => {
  const g = await game();
  const macros = [...g.objects.values()].filter((o) => o.attrs._type === 'macro');
  assert.deepEqual(macros.map((m) => m.attrs.name).sort(), [
    'ConditionTrackerClassify',
    'ConditionTrackerMultiTarget',
    'ConditionTrackerReportToken',
    'ConditionTrackerSaved',
    'ConditionTrackerWizard',
  ]);
  assert.ok(g.handout(HELP_HANDOUT), 'Help handout made');
  assert.match(g.logs.join('\n'), /Condition Tracker v\d+\.\d+\.\d+/);
});

test('applying a condition adds a Turn Tracker row under the target and its marker', async () => {
  const g = await game();
  await g.command(`${C} --source Aria --target Goblin --condition Grappled --duration 1 round`);
  const rows = g.turnorder();
  const goblinAt = rows.findIndex((r) => r.id === g.gob.token.id);
  assert.equal(rows[goblinAt + 1].custom, '🤛 Goblin grappled by Aria');
  assert.equal(g.gob.token.attrs.statusmarkers, 'grab');
  assert.equal(g.ctState().active.length, 1);
  assert.match(g.allChat(), /Aria.*grapples.*Goblin/);
});

test('a one-round condition ends when the target finishes its turn', async () => {
  const g = await game();
  await g.command(`${C} --source Aria --target Goblin --condition Grappled --duration 1 round`);
  await nextTurn(g); // Aria's turn ends, Goblin's starts
  assert.equal(g.ctState().active.length, 1);
  await nextTurn(g); // the condition row
  await nextTurn(g); // Goblin's turn has ended
  assert.equal(g.ctState().active.length, 0);
  assert.equal(g.gob.token.attrs.statusmarkers, '');
  assert.ok(!g.turnorder().some((r) => r.custom.includes('grappled')));
});

test('--remove takes the condition, its row and its marker away', async () => {
  const g = await game();
  await g.command(`${C} --source Bram --target Orc --condition Prone --duration until removed`);
  const [condition] = g.ctState().active;
  await g.command(`${C} --remove ${condition.id}`);
  assert.equal(g.ctState().active.length, 0);
  assert.equal(g.orc.token.attrs.statusmarkers, '');
  assert.equal(g.turnorder().length, 4);
});

test('commands from players are refused', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command(`${C} --source Aria --target Goblin --condition Grappled`, [], 'p1');
  assert.equal(g.ctState().active.length, 0);
  assert.match(g.chatSince(before), /GM-only/);
});

test('an NPC at 0 HP can be taken out of the Turn Tracker and moved to the map layer', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.edit(g.gob.token, { bar1_value: 0 });
  assert.match(g.chatSince(before), /zero-hp-remove-from-turn/);
  await g.command(`${C} --zero-hp-remove-from-turn ${g.gob.token.id}`);
  assert.ok(!g.turnorder().some((r) => r.id === g.gob.token.id));
  await g.command(`${C} --zero-hp-to-map ${g.gob.token.id}`);
  assert.equal(g.gob.token.attrs.layer, 'map');
  // In front of the map images, or it hides behind the page background
  assert.ok(g.fronted.includes(g.gob.token.id));
});

test('deleting a token removes the conditions it is part of', async () => {
  const g = await game();
  await g.command(
    `${C} --source Aria --target Goblin --condition Grappled --duration until removed`
  );
  g.gob.token.remove();
  assert.equal(g.ctState().active.length, 0);
});

test('the API lets another Mod apply and remove a condition by reference', async () => {
  const g = await game();
  const CT = g.sandbox.ConditionTracker;
  const result = CT.apply({
    sourceId: g.aria.token.id,
    targetId: g.gob.token.id,
    condition: 'Stunned',
    duration: '1 round',
    reference: 'trap1',
    origin: 'Test',
  });
  assert.equal(result.ok, true);
  assert.equal(CT.getConditions(g.gob.token.id).length, 1);
  CT.remove({ reference: 'trap1' });
  assert.equal(CT.getConditions(g.gob.token.id).length, 0);
});

test('--config language rebuilds the Help handout in that language', async () => {
  const g = await game();
  await g.command(`${C} --config language fr`);
  assert.equal(g.ctState().config.language, 'fr');
  assert.match(decode(g.handout(HELP_HANDOUT).attrs.notes), /lang="fr"|Démarrage|Commande/);
});

test('--config reset restores the defaults', async () => {
  const g = await game();
  await g.command(`${C} --config suppressPublicChat true`);
  assert.equal(g.ctState().config.suppressPublicChat, true);
  await g.command(`${C} --config reset`);
  assert.equal(g.ctState().config.suppressPublicChat, false);
});

test('a restart keeps settings and markers changed in chat; changed One-Click options still apply', async () => {
  const useroptions = { useMarkers: 'true', suppressPublicChat: 'true', markerGrappled: 'grab' };
  const g = await game({ useroptions });
  assert.equal(g.ctState().config.suppressPublicChat, true);
  await g.command(`${C} --config suppressPublicChat false`);
  await g.command(`${C} --config marker Grappled=sleepy`);

  const again = await game({ state: g.sandbox.state, useroptions });
  assert.equal(again.ctState().config.suppressPublicChat, false, 'chat change kept');
  assert.equal(again.ctState().config.markers.Grappled, 'sleepy', 'chat marker kept');

  // The GM unticks the box in the Mod settings: Roll20 sends an empty value.
  const unticked = await game({
    state: again.sandbox.state,
    useroptions: { ...useroptions, useMarkers: '' },
  });
  assert.equal(unticked.ctState().config.useMarkers, false);
  assert.equal(unticked.ctState().config.markers.Grappled, 'sleepy');
});

test('with moveDefeatedNpcsToMap on, an NPC at 0 HP leaves the Turn Tracker and goes to the map layer', async () => {
  const g = await game();
  await g.command(
    `${C} --source Aria --target Goblin --condition Grappled --duration until removed`
  );
  await g.command(`${C} --config moveDefeatedNpcsToMap true`);
  const before = g.chat.length;
  await g.edit(g.gob.token, { bar1_value: 0 });
  assert.equal(g.gob.token.attrs.layer, 'map');
  assert.ok(g.fronted.includes(g.gob.token.id));
  assert.ok(!g.turnorder().some((r) => r.id === g.gob.token.id));
  assert.equal(g.ctState().active.length, 0);
  const said = g.chatSince(before);
  assert.match(said, /Goblin Defeated/);
  assert.match(said, /--config moveDefeatedNpcsToMap false/);
  assert.doesNotMatch(said, /zero-hp-remove-from-turn/);
});

test('moveDefeatedNpcsToMap is off by default and never moves a PC', async () => {
  const g = await game();
  assert.equal(g.ctState().config.moveDefeatedNpcsToMap, false);
  await g.edit(g.gob.token, { bar1_value: 0 });
  assert.notEqual(g.gob.token.attrs.layer, 'map');
  await g.command(`${C} --config moveDefeatedNpcsToMap true`);
  await g.edit(g.aria.token, { bar1_value: 0 });
  assert.notEqual(g.aria.token.attrs.layer, 'map');
  assert.ok(g.turnorder().some((r) => r.id === g.aria.token.id));
});

test('the welcome message shows once; later starts are quiet unless showReadyMessage is on', async () => {
  const g = await game();
  assert.match(g.allChat(), /Thanks for installing Condition Tracker/);

  const quiet = await game({ state: g.sandbox.state });
  assert.doesNotMatch(quiet.allChat(), /Thanks for installing|Hide at Load/);

  quiet.ctState().config.showReadyMessage = true;
  const loud = await game({ state: quiet.sandbox.state });
  assert.match(loud.allChat(), /Hide at Load/);
  assert.match(loud.allChat(), /--config showReadyMessage false/);
});

test('the Help handout lists the languages with a button to switch to each', async () => {
  const g = await game();
  const notes = decode(g.handout(HELP_HANDOUT).attrs.notes);
  assert.match(notes, /--config language fr/);
  assert.match(notes, /Native name/);
  assert.match(notes, /moveDefeatedNpcsToMap/);
  assert.match(notes, /showReadyMessage/);
});

test('every chat message and the Help handout set their own background and text colour', async () => {
  const g = await game();
  await g.command(`${C} --menu`);
  await g.command(`${C} --config`);
  await g.command(`${C} --source Aria --target Goblin --condition Grappled --duration 1 round`);
  await g.command(`${C} --source Aria --target Goblin --condition Nonsense`);
  await g.command(`${C} --source Aria --target Goblin --condition Grappled`, [], 'p1');
  await g.edit(g.orc.token, { bar1_value: 0 });
  const first = (html) => (/<(?:div|table)\b[^>]*style="([^"]*)"/.exec(html) || [])[1] || '';
  for (const { text } of g.chat) {
    const body = text.replace(/^\/w\s+(?:"[^"]*"|\S+)\s+/, '').replace(/^\/direct\s+/, '');
    if (!body.startsWith('<')) continue;
    const style = first(body);
    assert.match(style, /background/, `no background: ${body.slice(0, 120)}`);
    assert.match(style, /(^|;)\s*color:/, `no color: ${body.slice(0, 120)}`);
  }
  const notes = g.handout(HELP_HANDOUT).attrs.notes;
  assert.match(first(notes), /background/);
  assert.match(first(notes), /(^|;)\s*color:/);
});

test('every button in a chat card is a fixed-size cell, and the buttons of a row share one height', async () => {
  const g = await game({ state: { ConditionTracker: { notices: { installed: false } } } });
  g.ctState().config.showReadyMessage = true;
  await g.command(`${C} --menu`);
  await g.command(`${C} --prompt`);
  await g.command(
    `${C} --prompt --source ${g.aria.token.id} --target ${g.gob.token.id} --condition Grappled`
  );
  await g.command(
    `${C} --source Aria --target Goblin --condition Grappled --duration until removed`
  );
  await g.command(`${C} --menu remove`);
  await g.edit(g.orc.token, { bar1_value: 0 });
  let buttons = 0;
  for (const { text } of g.chat) {
    assert.doesNotMatch(
      text,
      /<a style="[^"]*display:inline-block/,
      `inline button: ${text.slice(0, 160)}`
    );
    // Each button table (border-spacing:3px) holds one height for every button in it.
    for (const table of text.split('border-spacing:3px').slice(1)) {
      const heights = [...table.matchAll(/<td style="[^"]*height:([\d.]+em)[^"]*"><a /g)].map(
        (m) => m[1]
      );
      buttons += heights.length;
      assert.ok(new Set(heights).size <= 1, `uneven buttons: ${table.slice(0, 200)}`);
    }
  }
  assert.ok(buttons > 20, `buttons laid out: ${buttons}`);
  const notes = g.handout(HELP_HANDOUT).attrs.notes;
  const widths = [...notes.matchAll(/--config language [^"]*" style="[^"]*width:([^;]+);/g)].map(
    (m) => m[1]
  );
  assert.equal(widths.length, 24);
  assert.equal(new Set(widths).size, 1);
});

test('a game upgraded from an older version gets no welcome message', async () => {
  const old = {
    ConditionTracker: { version: '1.3.0', config: { language: 'en-US' }, active: [], runtime: {} },
  };
  const g = await game({ state: old });
  assert.doesNotMatch(g.allChat(), /Thanks for installing/);
  assert.equal(g.ctState().notices.installed, true);
});
