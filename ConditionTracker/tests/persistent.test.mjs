// Persistent Saved Effects: character or token scope, rows carried into
// and out of the Turn Tracker, markers outside combat, Exhaustion levels,
// and the Saved Effects API.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, say } from './game.mjs';

const HANDOUT = 'Condition Tracker: Triggers';

/** Copies a value out of the sandbox, whose arrays have their own prototype. */
const plain = (value) => JSON.parse(JSON.stringify(value));

/** Every saved effect in the game. */
const allSaved = (g) => Object.values(g.ctState().savedEffects).flat();

/** The Turn Tracker condition rows whose text includes a label. */
const rowsWith = (g, label) =>
  g.turnorder().filter((r) => r.id === '-1' && r.custom.includes(label));

/** The token a condition row sits under. */
const rowOwner = (g, label) => {
  const rows = g.turnorder();
  const at = rows.findIndex((r) => r.id === '-1' && r.custom.includes(label));
  for (let i = at - 1; i >= 0; i -= 1) {
    if (rows[i].id !== '-1') return rows[i].id;
  }
  return '';
};

/** Adds a saved effect to a token by command and returns it. */
async function addSaved(g, token, options) {
  const before = new Set(allSaved(g).map((e) => e.id));
  await say(g, `--saved add --token ${token.id} ${options}`);
  return allSaved(g).find((e) => !before.has(e.id));
}

/** Writes the Triggers handout as the GM would, and lets the Mod read it. */
async function writeTriggers(g, lines) {
  const handout = g.handout(HANDOUT);
  handout.set('notes', lines.map((line) => `<p>${line}</p>`).join(''));
  await g.fire('change:handout', handout);
}

/** The trigger commands the Mod sent since a point in the chat. */
const sentSince = (g, before) =>
  g.chat
    .slice(before)
    .map((c) => c.text)
    .filter((text) => text.startsWith('!'));

test('a new effect is on the character when a player controls it, else on the token', async () => {
  const g = await game();
  const aria = await addSaved(g, g.aria.token, '--condition Poisoned --visibility public');
  const goblin = await addSaved(g, g.gob.token, '--condition Poisoned --visibility public');
  assert.equal(aria.scope, 'character');
  assert.equal(goblin.scope, 'token');
  assert.ok(g.ctState().savedEffects[`char:${g.aria.ch.id}`]);
  assert.ok(g.ctState().savedEffects[g.gob.token.id]);
  const forced = await addSaved(
    g,
    g.bram.token,
    '--condition Prone --visibility public --scope token'
  );
  assert.equal(forced.scope, 'token');
  const tokenless = g.add('graphic', { _subtype: 'token', _pageid: 'page1', name: 'Rock' });
  assert.match(
    await say(
      g,
      `--saved add --token ${tokenless.id} --condition Prone --visibility gm --scope character`
    ),
    /Warning/
  );
});

test('an effect shown in combat gets a row under its creature, and the GM is told', async () => {
  const g = await game();
  const before = g.chat.length;
  await addSaved(g, g.gob.token, '--condition Poisoned --visibility public --other "Bog fever"');
  assert.equal(rowsWith(g, 'Bog fever').length, 1);
  assert.equal(rowOwner(g, 'Bog fever'), g.gob.token.id);
  assert.match(g.chatSince(before), /Bog fever/);

  // Not shown in combat: no row.
  await addSaved(
    g,
    g.orc.token,
    '--condition Poisoned --visibility public --other Rot --combat off'
  );
  assert.equal(rowsWith(g, 'Rot').length, 0);

  // A GM-only effect never gets a row or a marker.
  await addSaved(
    g,
    g.bram.token,
    '--condition Poisoned --visibility gm --other Secret --marker grab'
  );
  assert.equal(rowsWith(g, 'Secret').length, 0);
  assert.equal(g.bram.token.attrs.statusmarkers, '');

  // A masked effect shows its public label.
  await addSaved(
    g,
    g.orc.token,
    '--condition Other --visibility masked --gm-label Lycanthropy --public-label "Feels odd"'
  );
  assert.equal(rowsWith(g, 'Feels odd').length, 1);
  assert.equal(rowsWith(g, 'Lycanthropy').length, 0);
});

test('carried rows leave with the combat and come back with the next one', async () => {
  const g = await game();
  const effect = await addSaved(
    g,
    g.gob.token,
    '--condition Poisoned --visibility public --other Plague'
  );
  const rows = g.turnorder();
  await g.turn([]);
  assert.equal(allSaved(g).length, 1);
  assert.ok(!g.ctState().active.some((c) => c.carried));
  await g.turn(rows.filter((r) => r.id !== '-1'));
  assert.equal(rowsWith(g, 'Plague').length, 1);
  assert.equal(allSaved(g)[0].id, effect.id);
  // Rerolled: still one row, still under the Goblin.
  await g.turn([...g.turnorder()].reverse());
  assert.equal(rowsWith(g, 'Plague').length, 1);
});

test('a row the GM deletes stays hidden for the combat until synced back', async () => {
  const g = await game();
  await writeTriggers(g, ['[*]', 'start: !start {condition}', 'end: !end {reason}']);
  await addSaved(g, g.gob.token, '--condition Poisoned --visibility public --other Plague');
  const before = g.chat.length;
  await g.turn(g.turnorder().filter((r) => !r.custom.includes('Plague')));
  assert.equal(allSaved(g).length, 1);
  assert.deepEqual(sentSince(g, before), []);
  // Another change to the tracker leaves it hidden.
  await g.turn([...g.turnorder()].reverse());
  assert.equal(rowsWith(g, 'Plague').length, 0);
  assert.match(await say(g, '--saved sync'), /Plague/);
  assert.equal(rowsWith(g, 'Plague').length, 1);
  assert.deepEqual(
    sentSince(g, before).filter((c) => c.startsWith('!')),
    []
  );
});

test('a restart leaves one row per effect and token', async () => {
  const g = await game();
  await addSaved(g, g.aria.token, '--condition Poisoned --visibility public --other Venom');
  const rows = g.turnorder();
  const restarted = await game({ state: plain(g.sandbox.state), ready: false });
  restarted.setTurnorder(rows);
  await restarted.ready();
  assert.equal(rowsWith(restarted, 'Venom').length, 1);
  assert.equal(restarted.ctState().active.filter((c) => c.carried).length, 1);
});

test('a character’s effect follows it to a new token; a token’s effect ends with its token', async () => {
  const g = await game();
  await writeTriggers(g, ['[*]', 'end: !end {target.name} {reason}']);
  await addSaved(g, g.aria.token, '--condition Poisoned --visibility public --other Venom');
  await addSaved(g, g.gob.token, '--condition Poisoned --visibility public --other Plague');

  const before = g.chat.length;
  g.aria.token.remove();
  g.gob.token.remove();
  await g.fire('noop');
  assert.deepEqual(sentSince(g, before), ['!end Goblin tokenDeleted']);
  assert.deepEqual(
    allSaved(g).map((e) => e.other),
    ['Venom']
  );
  assert.equal(rowsWith(g, 'Plague').length, 0);

  const newAria = g.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    represents: g.aria.ch.id,
    name: 'Aria',
    layer: 'objects',
    statusmarkers: '',
  });
  await g.turn([{ id: newAria.id, pr: 21, custom: '' }, ...g.turnorder()]);
  assert.equal(rowsWith(g, 'Venom').length, 1);
  assert.equal(rowOwner(g, 'Venom'), newAria.id);
});

test('a new token of the character gets its outside-combat marker when placed or linked', async () => {
  const g = await game();
  await g.turn([]);
  await addSaved(
    g,
    g.aria.token,
    '--condition Other --other Curse --scope character --visibility public --outside on --marker skull'
  );
  // Dragged in from the Journal on another map
  const placed = g.add('graphic', {
    _subtype: 'token',
    _pageid: 'page2',
    represents: g.aria.ch.id,
    name: 'Aria',
    layer: 'objects',
    statusmarkers: '',
  });
  await g.fire('add:graphic', placed);
  await new Promise((r) => setTimeout(r, 150));
  assert.equal(placed.attrs.statusmarkers, 'skull');

  // Placed first and linked to the character afterwards
  const linked = g.add('graphic', {
    _subtype: 'token',
    _pageid: 'page2',
    represents: '',
    name: 'Aria',
    layer: 'objects',
    statusmarkers: '',
  });
  await g.edit(linked, { represents: g.aria.ch.id });
  assert.equal(linked.attrs.statusmarkers, 'skull');

  // Another character's token is left alone
  const other = g.add('graphic', {
    _subtype: 'token',
    _pageid: 'page2',
    represents: g.bram.ch.id,
    name: 'Bram',
    layer: 'objects',
    statusmarkers: '',
  });
  await g.fire('add:graphic', other);
  await new Promise((r) => setTimeout(r, 150));
  assert.equal(other.attrs.statusmarkers, '');
});

test('a carried row is left alone at 0 HP and by cleanup', async () => {
  const g = await game();
  await addSaved(g, g.bram.token, '--condition Poisoned --visibility public --other Venom');
  await say(g, '--source Aria --target Bram --condition Prone');
  await say(g, `--zero-hp-remove-all ${g.bram.token.id}`);
  assert.equal(rowsWith(g, 'Venom').length, 1);
  assert.equal(allSaved(g).length, 1);
  await say(g, '--cleanup true');
  assert.equal(rowsWith(g, 'Venom').length, 1);
});

test('a marker can stay on outside combat, and is shared with a condition that needs it', async () => {
  const g = await game();
  await g.turn([]);
  const effect = await addSaved(
    g,
    g.gob.token,
    '--condition Grappled --visibility public --outside on --marker grab'
  );
  assert.equal(g.gob.token.attrs.statusmarkers, 'grab');
  await g.turn([
    { id: g.aria.token.id, pr: 20, custom: '' },
    { id: g.gob.token.id, pr: 15, custom: '' },
  ]);
  await say(g, '--source Aria --target Goblin --condition Grappled');
  await say(g, `--saved remove ${effect.id}`);
  assert.equal(g.gob.token.attrs.statusmarkers, 'grab');
  const [grappled] = g.ctState().active.filter((c) => !c.carried);
  await say(g, `--remove ${grappled.id}`);
  assert.equal(g.gob.token.attrs.statusmarkers, '');

  // Turning the marker off outside combat takes it away.
  await g.turn([]);
  const again = await addSaved(
    g,
    g.orc.token,
    '--condition Prone --visibility public --outside on --marker grab'
  );
  assert.equal(g.orc.token.attrs.statusmarkers, 'grab');
  await say(g, `--saved edit ${again.id} --outside off`);
  assert.equal(g.orc.token.attrs.statusmarkers, '');
});

test('Exhaustion has one levelled record per creature, with its rules', async () => {
  const g = await game();
  await writeTriggers(g, [
    '[Exhaustion]',
    'start: !tired {target.name} {level}',
    'change: !tired {target.name} {previousLevel} to {level}',
    'end: !rested {target.name} {reason}',
  ]);
  let before = g.chat.length;
  const effect = await addSaved(
    g,
    g.aria.token,
    '--condition Exhaustion --visibility public --marker sleepy'
  );
  assert.equal(effect.level, 1);
  assert.equal(effect.scope, 'character');
  assert.deepEqual(sentSince(g, before), ['!tired Aria 1']);
  assert.equal(rowsWith(g, 'Exhaustion 1').length, 1);
  assert.equal(g.aria.token.attrs.statusmarkers, 'sleepy@1');

  before = g.chat.length;
  await say(
    g,
    `--saved add --token ${g.aria.token.id} --condition exhaustion --visibility public --level 2`
  );
  assert.equal(allSaved(g).length, 1);
  assert.equal(allSaved(g)[0].level, 3);
  assert.deepEqual(sentSince(g, before), ['!tired Aria 1 to 3']);
  assert.equal(rowsWith(g, 'Exhaustion 3').length, 1);
  assert.equal(g.aria.token.attrs.statusmarkers, 'sleepy@3');

  before = g.chat.length;
  const card = await say(g, `--saved level ${effect.id} -1`);
  assert.match(card, /−4|-4/);
  assert.deepEqual(sentSince(g, before), ['!tired Aria 3 to 2']);
  // A label change is not a change to its mechanics.
  before = g.chat.length;
  await say(g, `--saved edit ${effect.id} --gm-label Weary`);
  assert.deepEqual(sentSince(g, before), []);

  await say(g, '--config exhaustionRules 2014');
  assert.match(await say(g, `--saved edit ${effect.id}`), /[Dd]isadvantage/);
  await say(g, '--config exhaustionRules homebrew');
  await say(g, '--config exhaustionHomebrew "Level {level}: -1 to everything"');
  assert.match(await say(g, `--saved edit ${effect.id}`), /Level 2: -1 to everything/);
  assert.match(await say(g, '--config exhaustionRules 1999'), /Warning/);

  assert.match(await say(g, `--saved level ${effect.id} lots`), /Warning/);
  assert.match(await say(g, `--saved level nope +1`), /Warning/);
  before = g.chat.length;
  await say(g, `--saved level ${effect.id} 0`);
  assert.deepEqual(sentSince(g, before), ['!rested Aria recovered']);
  assert.equal(allSaved(g).length, 0);
  assert.equal(g.aria.token.attrs.statusmarkers, '');
  assert.equal(rowsWith(g, 'Weary').length, 0);
});

test('Exhaustion from the wizard is public, with its own numbered marker', async () => {
  const g = await game();
  g.turn([{ id: g.gob.token.id, pr: 10 }]);
  await say(g, `--saved add --token ${g.gob.token.id} --condition Exhaustion`);
  const [effect] = allSaved(g);
  assert.equal(effect.visibility, 'public');
  assert.equal(effect.level, 1);
  assert.match(g.gob.token.get('statusmarkers'), /snail@1/);
  assert.equal(rowsWith(g, 'Exhaustion 1').length, 1);
});

test('only levelled effects take a level, and Exhaustion is a D&D 5e effect', async () => {
  const g = await game();
  const plague = await addSaved(g, g.gob.token, '--condition Poisoned --visibility gm');
  assert.match(await say(g, `--saved edit ${plague.id} --level 2`), /Warning/);
  assert.match(
    await say(
      g,
      `--saved add --token ${g.gob.token.id} --condition Exhaustion --visibility gm --level 0`
    ),
    /Warning/
  );
  await say(g, '--config gameSystem generic');
  assert.match(
    await say(g, `--saved add --token ${g.gob.token.id} --condition Exhaustion --visibility gm`),
    /Warning/
  );
});

test('a text change runs the change lines; recovery and removal end with their reason', async () => {
  const g = await game();
  await writeTriggers(g, ['[*]', 'change: !changed {text}', 'end: !ended {reason}']);
  const curse = await addSaved(
    g,
    g.gob.token,
    '--condition Other --visibility public --other Curse'
  );
  let before = g.chat.length;
  await say(g, `--saved edit ${curse.id} --other "Greater curse" --summary "No healing"`);
  assert.deepEqual(sentSince(g, before), ['!changed Greater curse']);
  assert.equal(rowsWith(g, 'Curse').length, 1);

  before = g.chat.length;
  await say(g, `--saved recover ${curse.id}`);
  assert.deepEqual(sentSince(g, before), ['!ended recovered']);
  assert.equal(rowsWith(g, 'Curse').length, 0);
  assert.match(await say(g, `--saved recover ${curse.id}`), /Warning/);
});

test('an effect can move between the character and the token', async () => {
  const g = await game();
  const effect = await addSaved(g, g.aria.token, '--condition Poisoned --visibility public');
  await say(g, `--saved edit ${effect.id} --scope token`);
  assert.equal(allSaved(g)[0].scope, 'token');
  assert.ok(g.ctState().savedEffects[g.aria.token.id]);
  await say(g, `--saved edit ${effect.id} --scope character`);
  assert.ok(g.ctState().savedEffects[`char:${g.aria.ch.id}`]);
  assert.match(await say(g, `--saved edit ${effect.id} --scope party`), /Warning/);
  assert.match(await say(g, `--saved edit ${effect.id} --visibility secret`), /Warning/);
});

test('the effect card shows the options and buttons; announce tells the players', async () => {
  const g = await game();
  const effect = await addSaved(
    g,
    g.aria.token,
    '--condition Poisoned --visibility public --other Venom --summary "Disadvantage on attacks" ' +
      '--recovery "Long rest" --notes "From the spider"'
  );
  const card = await say(g, `--saved edit ${effect.id}`);
  for (const part of ['Long rest', 'From the spider', 'Disadvantage on attacks', '--scope token']) {
    assert.ok(card.includes(part), part);
  }
  const before = g.chat.length;
  await say(g, `--saved announce ${effect.id}`);
  const told = g.chat.slice(before).find((c) => !c.text.startsWith('/w'));
  assert.ok(told, 'announced to everyone');
  assert.match(told.text, /Venom/);
  assert.match(told.text, /Disadvantage on attacks/);

  const secret = await addSaved(g, g.gob.token, '--condition Poisoned --visibility gm');
  assert.match(await say(g, `--saved announce ${secret.id}`), /Warning/);
});

test('party-combat shows every player character’s effect in combat', async () => {
  const g = await game();
  await addSaved(
    g,
    g.aria.token,
    '--condition Poisoned --visibility public --other Venom --combat off'
  );
  await addSaved(
    g,
    g.gob.token,
    '--condition Poisoned --visibility public --other Plague --combat off'
  );
  assert.match(await say(g, '--saved party-combat on'), /1/);
  assert.equal(rowsWith(g, 'Venom').length, 1);
  assert.equal(rowsWith(g, 'Plague').length, 0);
  await say(g, '--saved party-combat off');
  assert.equal(rowsWith(g, 'Venom').length, 0);
});

test('effects saved before 1.5.0 keep their token and stay out of combat', async () => {
  const g = await game();
  const state = plain(g.sandbox.state);
  state.ConditionTracker.savedEffects = {
    [g.gob.token.id]: [
      {
        id: 'old1',
        visibility: 'public',
        condition: 'Poisoned',
        other: 'Old plague',
        targetTokenId: g.gob.token.id,
        gmLabel: 'Old plague',
        publicLabel: 'Old plague',
        duration: { type: 'untilRemoved' },
      },
    ],
  };
  const later = await game({ state });
  const [effect] = allSaved(later);
  assert.equal(effect.scope, 'token');
  assert.equal(effect.showInCombat, false);
  assert.equal(rowsWith(later, 'Old plague').length, 0);
});

test('other Mods apply, read, change and end Saved Effects', async () => {
  const g = await game();
  const api = g.sandbox.ConditionTracker;
  const events = [];
  api.observe((e) => events.push(`${e.type}:${e.kind}:${e.reason}`));

  const made = api.applySaved({
    targetId: g.gob.token.id,
    condition: 'Poisoned',
    other: 'Wyvern venom',
    visibility: 'public',
    origin: 'Traps',
    reference: 'trap-7',
  });
  assert.equal(made.ok, true);
  assert.equal(made.effect.kind, 'saved');
  assert.equal(made.effect.origin, 'Traps');
  assert.equal(api.applySaved({ targetId: 'nope', condition: 'Poisoned' }).ok, false);
  assert.equal(api.applySaved('rubbish').ok, false);

  assert.equal(api.getSaved().length, 1);
  assert.equal(api.getSaved({ reference: 'trap-7' })[0].id, made.id);
  assert.equal(api.getSaved({ targetId: g.gob.token.id, condition: 'poisoned' }).length, 1);
  assert.equal(api.getSaved({ origin: 'Elsewhere' }).length, 0);

  const changed = api.updateSaved(made.id, { other: 'Strong venom', showInCombat: false });
  assert.equal(changed.ok, true);
  assert.equal(changed.effect.customText, 'Strong venom');
  assert.equal(rowsWith(g, 'venom').length, 0);
  assert.equal(api.updateSaved('nope', {}).ok, false);
  api.updateSaved(made.id, { showInCombat: true });
  assert.equal(rowsWith(g, 'Wyvern venom').length, 1);
  g.setTurnorder(g.turnorder().filter((r) => r.id !== '-1'));
  assert.equal(api.refreshSavedEffects().added, 1);

  assert.deepEqual(plain(api.removeSaved({})), { ok: false, removed: 0 });
  assert.deepEqual(plain(api.removeSaved({ origin: 'Traps' }, { reason: 'recovered' })), {
    ok: true,
    removed: 1,
  });
  assert.deepEqual(events, ['start:saved:api', 'change:saved:updated', 'end:saved:recovered']);
});
