// The apply wizard, multi-target and macro commands, durations and the API.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, nextTurn, say } from './game.mjs';

/** The macro of a name, if the game has one. */
const macro = (g, name) =>
  [...g.objects.values()].find((o) => o.attrs._type === 'macro' && o.attrs.name === name);

test('the wizard asks for the condition, the source, the target and the duration in turn', async () => {
  const g = await game();
  assert.match(await say(g, '--prompt'), /--prompt --condition Grappled"/);

  let card = await say(g, '--prompt --condition Grappled');
  assert.match(card, new RegExp(`--prompt --source ${g.aria.token.id} --condition Grappled"`));

  card = await say(g, '--prompt --condition Grappled --source Aria');
  assert.match(card, new RegExp(`--target ${g.gob.token.id} --condition Grappled"`));

  card = await say(g, '--prompt --condition Grappled --source Aria --target Goblin');
  assert.match(card, /--condition Grappled --duration 1 round"/);
  assert.match(card, /--duration \?\{[^}]*\} rounds"/, 'custom round count');
  assert.equal(g.ctState().active.length, 0);

  await say(g, '--prompt --condition Grappled --source Aria --target Goblin --duration 2 rounds');
  assert.equal(g.ctState().active[0].duration.remaining, 2);
});

test('the wizard asks what a custom effect is and who it is about', async () => {
  const g = await game();
  const base = '--prompt --condition Spell --source Aria';
  assert.match(await say(g, '--prompt --condition Spell'), /--subject __none__/);
  assert.match(await say(g, `${base} --subject __none__`), /--target/);
  const details = await say(g, `${base} --subject __none__ --target Goblin`);
  assert.match(details, /--other \?\{/);
  assert.match(details, /--duration \?\{Duration\|/);

  assert.match(details, /--duration \?\{Number of rounds\|10\} rounds"/, 'any number of rounds');
  const given = await say(g, `${base} --subject __none__ --target Goblin --duration 100 rounds`);
  assert.match(
    given,
    /--duration \?\{Number of rounds\|100\} rounds"/,
    'starts from the given one'
  );

  await say(g, `${base} --subject Bram --target Goblin --other Hex --duration until removed`);
  const [hex] = g.ctState().active;
  assert.equal(hex.customText, 'Hex');
  assert.equal(hex.subjectName, 'Bram');
});

test('a custom effect can last more rounds than the list offers', async () => {
  const g = await game();
  await say(
    g,
    '--source Aria --target Goblin --condition Spell --other Bless --duration 100 rounds'
  );
  const [bless] = g.ctState().active;
  assert.equal(bless.duration.type, 'rounds');
  assert.equal(bless.duration.remaining, 100);
  assert.equal(g.turnorder().find((r) => r._ct === bless.id).pr, '100');
});

test('a command or setting can skip the question of who a custom effect is about', async () => {
  const g = await game();
  const source = new RegExp(`--source ${g.aria.token.id}`);
  assert.match(await say(g, '--prompt --condition Spell --subjectPromptBypass'), source);
  assert.match(await say(g, '--prompt --condition Spell --subject-prompt-bypass maybe'), /Warning/);
  await say(g, '--config subjectPromptBypass true');
  assert.match(await say(g, '--prompt --condition Spell'), source);
  const asked = await say(g, '--prompt --condition Spell --subject-prompt-bypass false');
  assert.doesNotMatch(asked, source);
});

test('the wizard asks who has Advantage, who granted it, against whom and how often', async () => {
  const g = await game();
  const base = '--prompt --condition Advantage';
  assert.match(await say(g, base), /--attacker any/);
  assert.match(await say(g, `${base} --source Aria`), /--subject __none__/);
  const against = await say(g, `${base} --source Aria --subject __none__`);
  assert.match(against, new RegExp(`--target ${g.gob.token.id}`));
  const usage = await say(g, `${base} --source Aria --subject Bram --target Goblin --reason Help`);
  assert.match(usage, /--once true/);
  assert.match(usage, /--once false/);
  assert.match(usage, /--reason Help/);

  const granter = await say(g, `${base} --attacker any`);
  assert.match(granter, new RegExp(`--source ${g.aria.token.id}`));
  const chosen = await say(g, `${base} --attacker any --source Aria`);
  assert.match(chosen, new RegExp(`--target ${g.aria.token.id}`), 'the granter can be the target');
  assert.match(await say(g, '--prompt --condition Disadvantage'), /--attacker any/);
});

test('Advantage held by one creature is marked on that creature and names its granter', async () => {
  const g = await game();
  await say(
    g,
    '--source Aria --subject Bram --target Goblin --condition Advantage --reason Help --duration 1 round'
  );
  const [adv] = g.ctState().active;
  assert.equal(adv.markerTokenId, g.aria.token.id);
  assert.match(adv.displayText, /Help \(Bram\)/);
  const rows = g.turnorder();
  const aria = rows.findIndex((r) => r.id === g.aria.token.id);
  assert.equal(rows[aria + 1]._ct, adv.id, 'the row follows the creature that has it');
  assert.match(await say(g, `--remove ${adv.id}`), /Aria/);
});

test('a single-use effect can be marked as used, from its own button', async () => {
  const g = await game();
  const applied = await say(
    g,
    '--source Aria --target Goblin --condition Disadvantage --attacker any --once --duration until removed'
  );
  const [effect] = g.ctState().active;
  assert.equal(effect.once, true);
  const used = new RegExp(`--used ${effect.id}`);
  assert.match(applied, used);
  assert.equal(g.turnorder().find((r) => r._ct).pr, '1×');
  assert.match(await say(g, '--menu remove'), used);
  await say(g, `--used ${effect.id}`);
  assert.equal(g.ctState().active.length, 0);
  assert.match(await say(g, `--used ${effect.id}`), /Warning/);
});

test('options that do not fit the condition, and bad values, are refused', async () => {
  const g = await game();
  for (const options of [
    '--condition Grappled --once',
    '--condition Advantage --attacker Bram',
    '--condition Advantage --once perhaps',
    '--condition Grappled --subject Bram',
    '--condition Spell',
    '--condition Grappled --duration forever',
    '--condition Grappled --duration other',
    '--condition Advantage --subject Nobody',
  ]) {
    assert.match(await say(g, `--source Aria --target Goblin ${options}`), /Warning/, options);
  }
  for (const options of [
    '--condition Grappled --subject Bram',
    '--condition Grappled --source Nobody',
    '--condition Spell --subject Nobody',
    '--condition Grappled --target Nobody',
  ]) {
    assert.match(await say(g, `--prompt ${options}`), /Warning/, options);
  }
  assert.equal(g.ctState().active.length, 0);
});

test('the Help preset fills in the wizard; an unknown preset lists the known ones', async () => {
  const g = await game();
  const card = await say(g, '--preset help');
  assert.match(card, /--condition Advantage --attacker any --once true/);
  assert.match(card, /--reason \S+/);
  const unknown = await say(g, '--preset nonsense');
  assert.match(unknown, /Warning/);
  assert.match(unknown, /help/);
});

test('token names match in part, and an ambiguous name lists its matches', async () => {
  const g = await game();
  await say(g, '--source Aria --target Orc --condition Prone');
  assert.equal(g.ctState().active[0].targetName, 'Orc Boss');

  g.character('Goblin');
  g.character('Wolf One');
  g.character('Wolf Two');
  const prone = (target) => say(g, `--source Aria --target ${target} --condition Prone`);
  assert.match(await prone('Goblin'), /Goblin \[[^\]]*\], Goblin \[/);
  assert.match(await prone('Wolf'), /Wolf One \[[^\]]*\], Wolf Two \[/);
  assert.match(await prone('Nobody'), /Warning[\s\S]*Nobody/);
  assert.match(await prone('-Nabcdefghij'), /Warning/);
  assert.match(await say(g, '--source Aria --condition Prone'), /Warning/);
});

test('a token on another page is found when no token nearby has the name', async () => {
  const g = await game();
  g.character('Dragon', { page: 'page2' });
  await say(g, '--source Aria --target Dragon --condition Prone');
  await say(g, '--source Aria --target Drag --condition Stunned');
  assert.deepEqual(
    [...g.ctState().active].map((c) => c.targetName),
    ['Dragon', 'Dragon']
  );
  // The Turn Tracker now holds only condition rows, so both dragons are elsewhere.
  g.character('Dragon', { page: 'page2' });
  const said = await say(g, '--source Aria --target Dragon --condition Blinded');
  assert.match(said, /Dragon \[[^\]]*\], Dragon \[/);
});

test('applying the same condition again refreshes it', async () => {
  const g = await game();
  const command = '--source Aria --target Goblin --condition Grappled --duration';
  await say(g, `${command} 1 round`);
  await say(g, `${command} 3 rounds`);
  assert.equal(g.ctState().active.length, 1);
  assert.equal(g.ctState().active[0].duration.remaining, 3);
  assert.equal(g.turnorder().filter((r) => r._ct).length, 1);
});

test('--lang also announces a condition in a second language', async () => {
  const g = await game();
  const said = await say(g, '--source Aria --target Goblin --condition Grappled --lang fr');
  assert.match(said, /grapples/);
  assert.equal(said.match(/<span style="[^"]*">Aria<\/span>/g).length, 2);
});

test('each kind of condition is announced in its own words when it starts and ends', async () => {
  const g = await game();
  await say(g, '--config icons true');
  const cases = [
    ['--target Aria --condition Prone', /prone/i, /Aria/],
    ['--target Goblin --condition Other --other Cursed', /Cursed/, /Cursed/],
    ['--target Goblin --condition Advantage --attacker any --reason Help', /Help/, /Help/],
    ['--target Goblin --condition Disadvantage', /disadvantage/i, /disadvantage/i],
    ['--target Goblin --condition Grappled', /grapples/, /grappled/],
  ];
  for (const [command, starts, ends] of cases) {
    assert.match(await say(g, `--source Aria ${command}`), starts, command);
    const [{ id }] = g.ctState().active;
    assert.match(await say(g, `--remove ${id}`), ends, command);
    assert.equal(g.ctState().active.length, 0, command);
  }
});

test('--multi-target applies to every selected token', async () => {
  const g = await game();
  const tokens = [g.gob.token, g.orc.token];
  const ids = tokens.map((t) => t.id).join(',');
  assert.match(await say(g, '--multi-target'), /Warning/);
  assert.match(await say(g, '--multi-target', [{ id: '' }]), /Warning/);
  assert.match(await say(g, '--multi-target', tokens), new RegExp(`--selected-ids ${ids}`));

  const picked = '--prompt --condition Prone --source Aria';
  const confirm = await say(g, `${picked} --selected-ids ${ids}`);
  assert.match(confirm, new RegExp(`--targets ${ids}`));
  assert.match(confirm, /Goblin[\s\S]*Orc Boss/);
  assert.match(await say(g, `${picked} --selected-ids gone`), /Warning/);

  await say(g, `${picked} --targets ${ids} --duration 1 round`);
  assert.equal(g.ctState().active.length, 2);
  await say(
    g,
    `--prompt --condition Spell --subject __none__ --source Aria --targets ${ids} --other Hex --duration 1 round --lang fr`
  );
  assert.equal(g.ctState().active.length, 4);
  assert.match(await say(g, '--targets ,'), /Warning/);
  await say(g, '--targets gone --source Aria --condition Prone');
  assert.equal(g.ctState().active.length, 4);
});

test('--selected-target uses the selected token', async () => {
  const g = await game();
  const command = '--source Aria --selected-target --condition Prone';
  assert.match(await say(g, command), /Warning/);
  await say(g, command, [g.orc.token]);
  assert.equal(g.ctState().active[0].targetTokenId, g.orc.token.id);
});

test('the last condition applied can become a macro for the same or the selected target', async () => {
  const g = await game();
  assert.match(await say(g, '--create-macro-last all --macro-name Grab'), /Warning/);
  await say(g, '--config enablePostApplyMacroButtons true');
  const applied = await say(
    g,
    '--source Aria --target Goblin --condition Spell --other Hex --duration 1 round --lang fr'
  );
  assert.match(applied, /--create-macro-last all/);
  assert.match(applied, /--create-macro-last selected/);

  assert.match(await say(g, '--create-macro-last all'), /Warning/, 'no name');
  await say(g, '--create-macro-last all --macro-name Hexed');
  assert.equal(
    macro(g, 'Hexed').attrs.action,
    `!condition-tracker --source ${g.aria.token.id} --target ${g.gob.token.id} --condition Spell --macro-mode all --duration 1 round --other Hex --lang fr`
  );
  const made = await say(g, '--create-macro-last selected --macro-name Hexed');
  assert.match(macro(g, 'Hexed (2)').attrs.action, /--selected-target/);
  assert.match(made, /Goblin/);

  const replay = await say(
    g,
    '--source Aria --target Goblin --condition Prone --macro-mode selected'
  );
  assert.match(replay, /--create-macro-last all/);
  assert.doesNotMatch(replay, /--create-macro-last selected/);

  const ids = `${g.gob.token.id},${g.orc.token.id}`;
  await say(g, `--source Aria --targets ${ids} --condition Prone`);
  await say(g, '--create-macro-last all --macro-name Both');
  assert.match(macro(g, 'Both').attrs.action, new RegExp(`--targets ${ids}`));
});

test('a macro Roll20 will not make is reported', async () => {
  const g = await game();
  await say(g, '--source Aria --target Goblin --condition Prone');
  g.sandbox.createObj = () => {
    throw new Error('no macros today');
  };
  assert.match(await say(g, '--create-macro-last all --macro-name Grab'), /macro-create-failed/);
  assert.match(g.logs.join('\n'), /no macros today/);
});

test('with an empty Turn Tracker the wizard lists the page’s tokens, or failing that every page’s', async () => {
  const g = await game();
  const tokens = [g.aria, g.bram, g.gob, g.orc].map((c) => c.token);
  const listed = () => say(g, '--prompt --condition Prone');
  g.setTurnorder([]);
  assert.match(await listed(), /Orc Boss/);
  for (const token of tokens) token.attrs._pageid = 'page2';
  assert.match(await listed(), /Orc Boss/);
  for (const token of tokens) token.attrs.layer = 'gmlayer';
  assert.doesNotMatch(await listed(), /Orc Boss/);
});

test('a nameless token is called by its character, and one with neither is left out', async () => {
  const g = await game();
  g.gob.token.attrs.name = '';
  g.add('graphic', { _subtype: 'token', _pageid: 'page1', layer: 'objects', name: '' });
  g.setTurnorder([
    { id: '-1', pr: '', custom: 'Round 1' },
    { id: 'gone', pr: 1 },
  ]);
  assert.match(await say(g, '--prompt --condition Prone'), />Goblin</);
  await say(g, '--source Aria --target Goblin --condition Prone');
  assert.equal(g.ctState().active[0].targetTokenId, g.gob.token.id);
});

test('commands work from a whisper, and other chat is left alone', async () => {
  const g = await game();
  const before = g.chat.length;
  await g.command('/w gm !condition-tracker --menu');
  assert.match(g.chatSince(before), /--prompt/);
  const quiet = g.chat.length;
  for (const other of ['hello !condition-tracker --menu', '!other', '']) await g.command(other);
  assert.equal(g.chat.length, quiet);
});

test('quotes keep a name with spaces together, and stray words are ignored', async () => {
  const g = await game();
  await say(g, `stray --source "Aria" --target 'Orc Boss' --condition Prone`);
  assert.equal(g.ctState().active[0].targetName, 'Orc Boss');
});

test('a command that fails says so and logs why', async () => {
  const g = await game();
  const { findObjs } = g.sandbox;
  g.sandbox.findObjs = () => {
    throw new Error('Roll20 is down');
  };
  const before = g.chat.length;
  await g.command('!condition-tracker --prompt --condition Prone --source Someone');
  g.sandbox.findObjs = findObjs;
  assert.match(g.chatSince(before), /Error/);
  assert.match(g.logs.join('\n'), /Roll20 is down/);
});

test('a condition that ends when its source starts a turn lasts until then', async () => {
  const g = await game();
  await say(
    g,
    '--source Bram --target Goblin --condition Prone --duration start of source next turn'
  );
  await nextTurn(g); // Goblin's turn
  assert.equal(g.ctState().active.length, 1);
  await nextTurn(g); // the condition row
  await nextTurn(g); // Bram's turn starts
  assert.equal(g.ctState().active.length, 0);
});

test('a two-round condition counts down in its row; one tied to a turn shows an hourglass', async () => {
  const g = await game();
  await say(g, '--source Aria --target Bram --condition Prone --duration 2 rounds');
  await say(g, '--source Orc --target Bram --condition Stunned --duration end of source next turn');
  await say(g, '--source Orc --target Bram --condition Blinded --duration end of target next turn');
  const [prone, stunned, blinded] = g.ctState().active.map((c) => c.id);
  const pr = (id) => g.turnorder().find((r) => r._ct === id)?.pr;
  assert.equal(pr(prone), '2');
  assert.equal(pr(stunned), '⏳');
  do {
    await nextTurn(g);
  } while (g.turnorder()[0].id !== g.orc.token.id); // Bram's turn has ended
  assert.equal(pr(prone), '1');
  assert.equal(pr(blinded), undefined);
  assert.equal(pr(stunned), '⏳');
});

test('a condition that starts on the target’s own turn does not count that turn', async () => {
  const g = await game();
  await say(g, '--source Bram --target Aria --condition Prone --duration 1 round');
  await say(
    g,
    '--source Bram --target Aria --condition Stunned --duration end of target next turn'
  );
  assert.deepEqual(
    [...g.ctState().active].map((c) => c.duration.remaining),
    [2, 2]
  );
});

test('the API refuses bad calls, replaces duplicates and removes by any field', async () => {
  const g = await game();
  const CT = g.sandbox.ConditionTracker;
  const spec = { sourceId: g.aria.token.id, targetId: g.gob.token.id, condition: 'Prone' };
  assert.equal(CT.apply().ok, false);
  assert.equal(CT.apply({ ...spec, duration: 'forever' }).ok, false);
  assert.equal(CT.remove({}).ok, false);
  CT.addCondition({ ...spec, announce: false });
  const again = CT.addCondition(spec);
  assert.equal(CT.getConditions().length, 1);
  assert.equal(again.condition.origin, 'ItsATrap');
  assert.equal(CT.remove({ condition: 'stunned' }).removed, 0);
  assert.equal(
    CT.remove({ condition: 'prone', origin: 'ItsATrap' }, { announce: true }).removed,
    1
  );
  const { id } = CT.apply(spec);
  assert.equal(CT.remove(id).removed, 1);
});
