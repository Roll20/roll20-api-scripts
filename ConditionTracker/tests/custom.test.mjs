// Deafened and Exhaustion in the wizard, and the GM's own custom conditions.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, nextTurn, say } from './game.mjs';

const helpNotes = (g) =>
  String(g.handouts().find((h) => String(h.attrs.name).includes('Help')).attrs.notes);
const customs = (g) => g.ctState().customConditions;
const rows = (g) => g.turnorder().filter((r) => r._ct || String(r.custom).includes('Bless'));

test('D&D 5e has Deafened, with its verb and marker', async () => {
  const g = await game();
  assert.match(await say(g, '--prompt'), /--condition Deafened/);
  const said = await say(g, '--source Aria --target Goblin --condition deafened');
  assert.match(said, /deafens/);
  assert.match(g.gob.token.attrs.statusmarkers, /edge-crack/);
  assert.match(helpNotes(g), /Deafened/);
});

test('the wizard offers Exhaustion, which only asks who gains it', async () => {
  const g = await game();
  assert.match(await say(g, '--prompt'), /--prompt --condition Exhaustion/);
  const step = await say(g, '--prompt --condition Exhaustion');
  assert.ok(step.includes(`--saved add --token ${g.aria.token.id} --condition Exhaustion`), step);
  assert.ok(step.includes(`--saved add --token ${g.gob.token.id} --condition Exhaustion`), step);

  // Tokens already chosen are the only ones offered
  const ids = [g.gob.token.id, g.orc.token.id].join(',');
  const chosen = await say(g, `--prompt --selected-ids ${ids} --condition exhaustion`);
  assert.ok(chosen.includes(g.orc.token.id) && !chosen.includes(g.aria.token.id), chosen);

  await say(g, `--saved add --token ${g.gob.token.id} --condition Exhaustion`);
  assert.equal(g.ctState().savedEffects[g.gob.token.id][0].level, 1);

  await say(g, '--config gameSystem pathfinder2e');
  assert.doesNotMatch(await say(g, '--prompt'), /--condition Exhaustion/);
});

test('a custom condition is added, listed and offered in every wizard', async () => {
  const g = await game();
  assert.match(await say(g, '--custom'), /--custom add \?\{/);
  const card = await say(
    g,
    "--custom add Hunter's Mark --emoji 🏹 --marker archery-target --duration 10 rounds"
  );
  assert.match(card, /🏹 Hunter's Mark/);
  assert.doesNotMatch(card, /&#39;/);
  assert.match(card, /10 rounds/);
  assert.deepEqual(JSON.parse(JSON.stringify(customs(g))), [
    { name: "Hunter's Mark", emoji: '🏹', duration: '10 rounds' },
  ]);
  assert.match(await say(g, '--custom'), /--custom edit Hunter's Mark/);
  // A worded button would squeeze the names until they break mid-word
  assert.match(await say(g, '--custom'), />✏️</);
  assert.match(await say(g, '--prompt'), /--condition Hunter's Mark/);
  assert.match(await say(g, '--saved add', [g.gob.token]), /--condition Hunter's Mark/);
  assert.match(await say(g, '--trigger new'), /--trigger new Hunter's Mark/);
  assert.match(await say(g, '--config'), /archery-target/);
  assert.match(helpNotes(g), /🏹 Hunter&#39;s Mark/);
});

test('applying one uses its name, emoji, marker and duration', async () => {
  const g = await game();
  await say(g, '--custom add Bless --emoji 🙏 --marker angel-outfit --duration 2 rounds');

  // The wizard does not ask for a duration it already has
  const target = await say(g, '--prompt --condition bless --source Aria');
  assert.match(target, /--condition Bless --duration 2 rounds/);
  const said = await say(g, '--prompt --condition Bless --source Aria --target Goblin');
  assert.match(said, /Bless/);
  assert.doesNotMatch(said, /affects/);

  const [active] = g.ctState().active;
  assert.equal(active.condition, 'Bless');
  assert.match(active.displayText, /^🙏 .*Goblin.*Bless/);
  assert.equal(active.duration.type, 'rounds');
  assert.equal(active.duration.remaining, 2);
  assert.match(g.gob.token.attrs.statusmarkers, /angel-outfit/);

  for (let i = 0; i < 12 && g.ctState().active.length > 0; i += 1) await nextTurn(g);
  assert.equal(g.ctState().active.length, 0, 'it runs out');
  assert.equal(rows(g).length, 0);
  assert.doesNotMatch(String(g.gob.token.attrs.statusmarkers), /angel-outfit/);
});

test('a typed duration wins over the default one, and none means ask', async () => {
  const g = await game();
  await say(g, '--custom add Bless --duration 2 rounds');
  await say(g, '--source Aria --target Goblin --condition Bless');
  await say(g, '--source Aria --target Bram --condition Bless --duration 3 rounds');
  assert.deepEqual(
    g
      .ctState()
      .active.map((c) => c.duration.remaining)
      .join(),
    '2,3'
  );
  await say(g, '--custom edit Bless --duration none');
  assert.equal(customs(g)[0].duration, '');
  assert.match(
    await say(g, '--prompt --condition Bless --source Aria --target Orc'),
    /--duration 10 rounds/
  );
});

test('editing changes only what is given', async () => {
  const g = await game();
  await say(g, '--custom add Bless --emoji 🙏 --marker angel-outfit');
  await say(g, '--custom edit bless --duration 5 rounds');
  assert.equal(customs(g)[0].emoji, '🙏');
  assert.equal(g.ctState().config.markers.Bless, 'angel-outfit');
  assert.match(await say(g, '--custom edit Bless'), /Rounds: 5/);
  await say(g, '--custom edit Bless --emoji');
  assert.equal(customs(g)[0].emoji, '');
  await say(g, '--custom edit Bless --marker none');
  assert.equal(g.ctState().config.markers.Bless, '');
  await say(g, '--config marker Bless=skull');
  assert.equal(g.ctState().config.markers.Bless, 'skull');
});

test('bad names, emojis and durations are refused', async () => {
  const g = await game();
  await say(g, '--custom add Bless');
  for (const bad of [
    'add',
    'add bless',
    'add Prone',
    'add Spell',
    'add Exhaustion',
    'add constructor',
    'add [Trap]',
    'add a|b',
    'add <b>x</b>',
    `add ${'x'.repeat(41)}`,
    'add Hex --emoji hello',
    'add Hex --duration sometime',
    'edit Missing',
    'delete Missing',
    'edit Bless --duration sometime',
  ]) {
    assert.match(await say(g, `--custom ${bad}`), /Warning/, bad);
  }
  assert.equal(customs(g).length, 1);
  assert.equal(customs(g)[0].duration, '');

  await say(g, '--config language fr');
  assert.match(await say(g, '--custom add Assourdi'), /Assourdi/);
  assert.equal(customs(g).length, 1, 'taken under its French name');
});

test('deleting one leaves the creatures that have it alone', async () => {
  const g = await game();
  await say(g, '--custom add Bless --emoji 🙏 --marker angel-outfit');
  await say(g, '--source Aria --target Goblin --condition Bless');
  await say(g, '--saved add --condition Bless --visibility public', [g.bram.token]);
  assert.match(await say(g, '--custom delete Bless'), /Bless/);
  assert.equal(customs(g).length, 0);
  assert.equal(Object.hasOwn(g.ctState().config.markers, 'Bless'), false);
  assert.doesNotMatch(await say(g, '--prompt'), /--condition Bless/);

  const active = g.ctState().active.find((c) => c.targetName === 'Goblin');
  const ended = await say(g, `--remove ${active.id}`);
  assert.match(ended, /Bless/);
  assert.doesNotMatch(String(g.gob.token.attrs.statusmarkers), /angel-outfit/);
  assert.match(await say(g, '--saved', [g.bram.token]), /Bless/);
  assert.match(
    await say(g, '--source Aria --target Orc --condition Bless'),
    /Warning/,
    'no longer a condition'
  );
});

test('they outlive a reset, another game system and a restart', async () => {
  const g = await game();
  await say(g, '--custom add Dazed --marker star-swirl');
  await say(g, '--config reset');
  assert.equal(g.ctState().config.markers.Dazed, 'star-swirl');
  // D&D 4e has its own Dazed, so it is offered once
  await say(g, '--config gameSystem dnd4e');
  assert.equal((await say(g, '--prompt')).split('--condition Dazed').length, 2);
  await say(g, '--config gameSystem dnd5e');
  assert.equal(g.ctState().config.markers.Dazed, 'star-swirl');
  assert.match(await say(g, '--prompt'), /--condition Dazed/);

  const again = await game({
    state: { ConditionTracker: JSON.parse(JSON.stringify(g.ctState())) },
  });
  assert.match(await say(again, '--custom'), /Dazed/);
});

test('triggers know them, names of several words too', async () => {
  const g = await game();
  await say(g, '--custom add Deep Wound');
  assert.doesNotMatch(await say(g, '--trigger new Deep Wound'), /Warning/);
  const { blocks, errors } = g.ctState().triggers;
  assert.equal(errors.length, 0);
  assert.equal(blocks.at(-1).condition, 'Deep Wound');
  await say(g, `--trigger-line ${blocks.at(-1).key} start !bleed {target.name}`);
  assert.match(
    await say(g, '--source Aria --target Goblin --condition Deep Wound'),
    /!bleed Goblin/
  );

  // The same for a game system's own
  await say(g, '--config gameSystem cyberpunkred');
  await say(g, '--trigger new Mortally Wounded');
  assert.equal(g.ctState().triggers.blocks.at(-1).condition, 'Mortally Wounded');
  // Text after the condition is still its text
  await say(g, '--trigger new Spell Mage Armor');
  assert.equal(g.ctState().triggers.blocks.at(-1).text, 'Mage Armor');
});

test('players cannot change them', async () => {
  const g = await game();
  await g.command('!condition-tracker --custom add Bless', [], 'p1');
  assert.equal(customs(g).length, 0);
});
