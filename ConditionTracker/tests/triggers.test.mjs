// Triggers: the GM's commands from the Triggers handout, run when a
// condition starts, changes or ends; and ConditionTracker.observe.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, nextTurn, say } from './game.mjs';

const HANDOUT = 'Condition Tracker: Triggers';

/** Copies a value out of the sandbox, whose arrays have their own prototype. */
const plain = (value) => JSON.parse(JSON.stringify(value));

/** Writes the Triggers handout as the GM would, and lets the Mod read it. */
async function writeTriggers(g, lines) {
  const handout = g.handout(HANDOUT);
  handout.set('notes', lines.map((line) => `<p>${line}</p>`).join(''));
  await g.fire('change:handout', handout);
  return handout;
}

/** The trigger commands the Mod sent since a point in the chat. */
function sentSince(g, before) {
  return g.chat
    .slice(before)
    .filter((c) => c.text.startsWith('!'))
    .map((c) => c.text);
}

/** Runs a command and returns the trigger commands it sent. */
async function run(g, command, selected = []) {
  const before = g.chat.length;
  await say(g, command, selected);
  return sentSince(g, before);
}

const PRONE = [
  '[Prone]',
  'start: !mark --char {target.char} --name {target.name} --by {source.name} --c {condition}',
  'end: !unmark --char {target.char} --why {reason}',
];

test('a GM-only Triggers handout is made at start-up, with examples that do nothing', async () => {
  const g = await game();
  const handout = g.handout(HANDOUT);
  assert.ok(handout);
  assert.equal(handout.attrs.inplayerjournals, '');
  assert.equal(handout.attrs.controlledby, '');
  assert.match(handout.attrs.notes, /# \[Spell: Bless\]/);
  assert.match(handout.attrs.notes, /!setattr --charid \{target.char\}/);
  assert.deepEqual(plain(g.ctState().triggers.blocks), []);
  assert.deepEqual(await run(g, '--source Aria --target Goblin --condition Prone'), []);
  // A second start-up finds the same handout.
  await g.ready();
  assert.equal(g.handouts().filter((h) => h.attrs.name === HANDOUT).length, 1);
});

test('start and end lines run with the creatures filled in', async () => {
  const g = await game();
  const report = g.chat.length;
  await writeTriggers(g, PRONE);
  assert.match(g.chatSince(report), /Triggers read from the handout: 1/);

  const started = await run(g, '--source Aria --target Goblin --condition Prone');
  assert.deepEqual(started, [`!mark --char ${g.gob.ch.id} --name Goblin --by Aria --c Prone`]);
  const [prone] = g.ctState().active;
  assert.equal(prone.targetCharacterId, g.gob.ch.id);
  assert.equal(prone.sourceCharacterId, g.aria.ch.id);

  assert.deepEqual(await run(g, `--remove ${prone.id}`), [
    `!unmark --char ${g.gob.ch.id} --why removed`,
  ]);
});

test('the apply summary says how many trigger commands ran', async () => {
  const g = await game();
  await writeTriggers(g, PRONE);
  assert.match(
    await say(g, '--source Aria --target Goblin --condition Prone'),
    /Triggers run<\/td>\s*<td[^>]*>1</
  );
});

test('a header can name a condition in any language, a text, or every condition', async () => {
  const g = await game();
  await writeTriggers(g, [
    '[À terre]',
    'start: !french {target.name}',
    '[Spell: bless]',
    'start: !bless {text}',
    '[*]',
    'start: !any {condition}',
  ]);
  assert.deepEqual(await run(g, '--source Aria --target Goblin --condition Prone'), [
    '!french Goblin',
    '!any Prone',
  ]);
  assert.deepEqual(await run(g, '--source Aria --target Bram --condition Spell --other Bless'), [
    '!bless Bless',
    '!any Spell',
  ]);
  assert.deepEqual(await run(g, '--source Aria --target Bram --condition Spell --other Hex'), [
    '!any Spell',
  ]);
});

test('lines that cannot be read are reported, and only API commands are sent', async () => {
  const g = await game();
  const before = g.chat.length;
  await writeTriggers(g, [
    'start: !orphan',
    '[Nonsense]',
    '[Prone]',
    'start: /w gm hello',
    'start: plain chat',
    'what is this',
    '# a note',
    'start: !ok &amp; done',
  ]);
  const report = g.chatSince(before);
  assert.match(report, /Lines that could not be read: 5/);
  for (const problem of [
    /not under a \[Condition\] header/,
    /No condition has this name/,
    /must be an API command/,
    /Not a \[Condition\] header/,
  ]) {
    assert.match(report, problem);
  }
  assert.deepEqual(await run(g, '--source Aria --target Goblin --condition Prone'), ['!ok & done']);
});

test('the end waits for the last of the same condition on a creature', async () => {
  const g = await game();
  await writeTriggers(g, ['[Spell: Bless]', 'end: !unbless {target.char}']);
  await say(g, '--source Aria --target Goblin --condition Spell --other Bless');
  await say(g, '--source Bram --target Goblin --condition Spell --other Bless');
  const [first, second] = g.ctState().active;
  assert.deepEqual(await run(g, `--remove ${first.id}`), []);
  assert.deepEqual(await run(g, `--remove ${second.id}`), [`!unbless ${g.gob.ch.id}`]);

  await say(g, '--config triggersLastOut off');
  await say(g, '--source Aria --target Goblin --condition Spell --other Bless');
  await say(g, '--source Bram --target Goblin --condition Spell --other Bless');
  const [third] = g.ctState().active;
  assert.deepEqual(await run(g, `--remove ${third.id}`), [`!unbless ${g.gob.ch.id}`]);
});

test('the same condition applied again carries on: neither end nor start runs', async () => {
  const g = await game();
  await writeTriggers(g, PRONE);
  await say(g, '--source Aria --target Goblin --condition Prone');
  assert.deepEqual(await run(g, '--source Aria --target Goblin --condition Prone'), []);
  assert.equal(g.ctState().active.length, 1);
});

test('every way a condition ends runs its end lines, with the reason', async () => {
  const g = await game();
  await writeTriggers(g, ['[*]', 'end: !end {reason}']);
  const why = async (setup, act) => {
    await setup();
    const before = g.chat.length;
    await act();
    return sentSince(g, before);
  };

  // Expired: one round, ending when the Goblin finishes its turn.
  const expired = await why(
    () => say(g, '--source Aria --target Goblin --condition Prone --duration 1 round'),
    async () => {
      for (let i = 0; i < 3; i += 1) await nextTurn(g);
    }
  );
  assert.ok(expired.includes('!end expired'), expired.join());

  // The GM deletes the row in the Turn Tracker.
  const rowDeleted = await why(
    () => say(g, '--source Aria --target Orc Boss --condition Stunned'),
    () => g.turn(g.turnorder().filter((r) => r.id !== '-1'))
  );
  assert.deepEqual(rowDeleted, ['!end rowDeleted']);

  // Used, then 0 HP.
  await say(g, '--source Aria --target Bram --condition Advantage --once');
  const [once] = g.ctState().active;
  assert.deepEqual(await run(g, `--used ${once.id}`), ['!end used']);
  const zeroHp = await why(
    () => say(g, '--source Aria --target Bram --condition Poisoned'),
    () => say(g, `--zero-hp-remove-all ${g.bram.token.id}`)
  );
  assert.deepEqual(zeroHp, ['!end zeroHp']);

  // Cleanup takes away a condition whose row went missing.
  await say(g, '--source Aria --target Goblin --condition Blinded');
  g.setTurnorder(g.turnorder().filter((r) => r.id !== '-1'));
  assert.deepEqual(await run(g, '--cleanup true'), ['!end cleanup']);
});

test('a deleted token ends its conditions by character; lines needing the token are skipped', async () => {
  const g = await game();
  await writeTriggers(g, [
    '[Prone]',
    'end: !sheet {target.char} {reason}',
    'end: !token {target.token}',
  ]);
  await say(g, '--source Aria --target Goblin --condition Prone');
  const before = g.chat.length;
  g.gob.token.remove();
  await g.fire('noop');
  assert.deepEqual(sentSince(g, before), [`!sheet ${g.gob.ch.id} tokenDeleted`]);
  assert.match(g.chatSince(before), /Not sent: \{target.token\} is empty/);
});

test('a handout players can see is not read', async () => {
  const g = await game();
  const handout = await writeTriggers(g, PRONE);
  handout.set('inplayerjournals', 'all');
  const before = g.chat.length;
  await g.fire('change:handout', handout);
  assert.match(g.chatSince(before), /is not read, because players can see or edit it/);
  assert.deepEqual(await run(g, '--source Aria --target Goblin --condition Prone'), []);
  handout.set('inplayerjournals', '');
  await g.fire('change:handout', handout);
  assert.equal((await run(g, '--source Aria --target Orc Boss --condition Prone')).length, 1);
});

test('triggers can be turned off, and a deleted handout is forgotten and made again', async () => {
  const g = await game();
  const handout = await writeTriggers(g, PRONE);
  await say(g, '--config triggers off');
  assert.deepEqual(await run(g, '--source Aria --target Goblin --condition Prone'), []);
  await say(g, '--config triggers on');
  assert.equal((await run(g, '--source Aria --target Orc Boss --condition Prone')).length, 1);
  handout.remove();
  assert.deepEqual(plain(g.ctState().triggers.blocks), []);
  await g.ready();
  assert.ok(g.handout(HANDOUT));
});

test('the wizard adds, lists, tests and deletes triggers in the handout', async () => {
  const g = await game();
  const list = await say(g, '--triggers');
  assert.match(list, /No triggers yet/);
  assert.match(list, /journal.roll20.net\/handout\//);
  assert.match(await say(g, '--trigger new'), /--trigger new Spell \?\{/);

  await say(g, '--trigger new Prone');
  assert.match(await say(g, '--trigger new Prone'), /already a trigger/);
  const [block] = g.ctState().triggers.blocks;
  assert.equal(block.header, 'Prone');

  const tint = '!token-mod --api-as {gm} --ids {target.token} --set tint_color|#00ff00 --flip';
  await g.command(`!condition-tracker --trigger-line ${block.key} start ${tint}`);
  await g.command(`!condition-tracker --trigger-line ${block.key} end !token-mod --off`);
  assert.match(
    g.handout(HANDOUT).attrs.notes,
    /start: !token-mod --api-as \{gm\} --ids \{target.token\}/
  );
  assert.match(g.handout(HANDOUT).attrs.notes, /\|#00ff00 --flip/);
  const lines = g.ctState().triggers.blocks[0].lines;
  assert.deepEqual(plain(lines.map((l) => l.command)), [tint, '!token-mod --off']);
  assert.match(
    await say(g, `--trigger-line ${block.key} start plain words`),
    /must be an API command/
  );
  for (const bad of [`${block.key} later !x`, `${block.key} start`, 'lonely']) {
    assert.match(await say(g, `--trigger-line ${bad}`), /must be an API command/);
  }

  const tested = await say(g, `--trigger test ${block.key} start`, [g.gob.token]);
  assert.match(
    tested,
    new RegExp(`--api-as gm1 --ids ${g.gob.token.id} --set tint_color\\|#00ff00`)
  );
  assert.match(await say(g, `--trigger test ${block.key} start`), /Warning/);
  assert.match(
    await say(g, `--trigger test nope start`, [g.gob.token]),
    /no longer in the handout/
  );
  assert.match(await say(g, `--trigger test ${block.key} change`, [g.gob.token]), /no lines/);

  await say(g, `--trigger delete-line ${block.key} 1`);
  assert.deepEqual(plain(g.ctState().triggers.blocks[0].lines.map((l) => l.command)), [
    '!token-mod --off',
  ]);
  assert.match(await say(g, '--trigger placeholders'), /\{previousLevel\}[\s\S]*\{gm\}/);
  await say(g, `--trigger delete ${block.key}`);
  assert.deepEqual(plain(g.ctState().triggers.blocks), []);
  assert.match(g.handout(HANDOUT).attrs.notes, /# \[Spell: Bless\]/);
  assert.match(await say(g, '--trigger reload'), /Triggers read from the handout: 0/);
});

test('players cannot add trigger lines', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('!condition-tracker --trigger-line t1 start !x', [], 'p1');
  assert.match(g.chatSince(before), /GM/);
});

test('the settings card shows the triggers and links to the wizard', async () => {
  const g = await game();
  await writeTriggers(g, PRONE);
  const card = await say(g, '--config');
  assert.match(card, /On, 1 trigger\(s\)/);
  assert.match(card, /!condition-tracker --triggers/);
  // The Value column is narrow, so its two buttons are stacked: the outer row ends between them
  const between = card.slice(card.indexOf('>Triggers</a>'), card.indexOf('>Open Handout</a>'));
  assert.match(between, /<\/table><\/td><\/tr><tr>/);
  assert.match(await say(g, '--menu main'), /--saved sync/);
});

test('other Mods observe starts and ends, and can stop', async () => {
  const g = await game();
  const api = g.sandbox.ConditionTracker;
  assert.equal(api.apiVersion, 2);
  const events = [];
  const off = api.observe((e) => events.push(e));
  api.observe(() => {
    throw new Error('broken observer');
  });
  assert.equal(typeof api.observe('not a function'), 'function');

  const { id } = api.apply({
    sourceId: g.aria.token.id,
    targetId: g.gob.token.id,
    condition: 'Poisoned',
    origin: 'Trap',
  });
  api.remove(id);
  assert.deepEqual(
    events.map((e) => [e.type, e.reason, e.origin]),
    [
      ['start', 'api', 'Trap'],
      ['end', 'api', 'Trap'],
    ]
  );
  assert.equal(events[0].condition.targetCharacterId, g.gob.ch.id);
  assert.equal(events[0].kind, 'condition');
  assert.ok(g.logs.some((l) => /an observer failed: broken observer/.test(l)));

  off();
  await say(g, '--source Aria --target Goblin --condition Prone');
  assert.equal(events.length, 2);
});

test('a chain of triggers and observers is stopped after three steps', async () => {
  const g = await game();
  const api = g.sandbox.ConditionTracker;
  const targets = [g.gob, g.orc, g.bram, g.aria, g.gob];
  let step = 0;
  api.observe((e) => {
    if (e.type !== 'start' || step >= targets.length - 1) return;
    step += 1;
    api.apply({
      sourceId: g.aria.token.id,
      targetId: targets[step].token.id,
      condition: 'Spell',
      other: `Chain ${step}`,
    });
  });
  const before = g.chat.length;
  await say(g, '--source Aria --target Goblin --condition Spell --other Chain');
  assert.match(g.chatSince(before), /further triggers 3 times in a row/);
  assert.ok(g.logs.some((l) => /trigger loop stopped/.test(l)));
});

test('the Help handout explains triggers, saved effects and the new API, in any language', async () => {
  const g = await game();
  const help = () => g.handouts().find((h) => h.attrs.name.includes('Help')).attrs.notes;
  for (const part of [
    'Triggers',
    '[Spell: Bless]',
    '{previousLevel}',
    'Character or Token',
    'Exhaustion',
    '--saved party-combat',
    'observe(handler)',
    'exhaustionRules',
  ]) {
    assert.ok(help().includes(part), part);
  }
  await say(g, '--config language fr');
  assert.match(help(), /\[Spell: Bless\]/);
});
