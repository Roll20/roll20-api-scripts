// Languages, odd One-Click options, damaged saved data and other edge cases.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { game, nextTurn, say } from './game.mjs';
import { decode } from './roll20-stub.mjs';

const HELP = 'Condition Tracker — Help & Reference';
const macros = (g, start) =>
  [...g.objects.values()]
    .filter((o) => o.attrs._type === 'macro' && o.attrs.name.startsWith(start))
    .map((o) => o.attrs.name);

test('a language the Mod does not have is refused, and the language stays', async () => {
  const g = await game();
  await say(g, '--config language fr');
  for (const bad of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'klingon']) {
    const said = await say(g, `--config language ${bad}`);
    assert.match(said, /Français/, 'lists the languages there are');
    assert.doesNotMatch(said, /native code/, bad);
    assert.equal(g.ctState().config.language, 'fr', bad);
  }
  await say(g, '--config language en');
  assert.equal(g.ctState().config.language, 'en-US', 'a short name still works');
});

test('a One-Click language the Mod does not have leaves the language alone', async () => {
  for (const language of ['constructor', 'klingon', '']) {
    const g = await game({ useroptions: { language } });
    assert.equal(g.ctState().config.language, 'en-US', language);
  }
});

test('an unknown second language announces a condition once, in the first', async () => {
  for (const lang of ['constructor', 'klingon']) {
    const g = await game();
    const before = g.chat.length;
    await say(g, `--source Aria --target Goblin --condition Prone --lang ${lang}`);
    const open = g.chat.slice(before).filter((c) => !c.text.startsWith('/w '));
    assert.equal(open.length, 1, lang);
  }
});

test('in another language a condition is announced once, unless --lang asks for a second', async () => {
  const g = await game();
  await say(g, '--config language fr');
  const announced = async (command) => {
    const before = g.chat.length;
    await say(g, command);
    return g.chat.slice(before).filter((c) => !c.text.startsWith('/w '));
  };
  const apply = '--source Aria --target Goblin --condition Prone';
  const ids = `${g.gob.token.id},${g.orc.token.id}`;
  const once = await announced(apply);
  assert.equal(once.length, 1);
  assert.match(once[0].text, /met .*à terre/);
  assert.equal((await announced(`${apply} --lang klingon`)).length, 1);
  assert.equal((await announced(`${apply} --lang`)).length, 1);
  assert.equal((await announced(`${apply} --lang fr`)).length, 1);
  const both = await announced(`${apply} --lang en`);
  assert.equal(both.length, 2);
  assert.match(both[1].text, /knocks/);
  assert.equal((await announced(`--source Aria --targets ${ids} --condition Stunned`)).length, 2);
});

test('apostrophes and lone quotes in typed text are kept, and what follows still counts', async () => {
  for (const text of [
    "Bane's Hex",
    "Bane's and Vex's Hex",
    "'Tis the devils' work",
    "'Tis",
    '6" pit',
  ]) {
    const g = await game();
    await say(
      g,
      `--source Aria --target Goblin --condition Spell --other ${text} --duration 1 round`
    );
    const [effect] = g.ctState().active;
    assert.equal(effect.customText, text);
    assert.equal(effect.duration.remaining, 1, text);
    for (let i = 0; i < 6; i += 1) await nextTurn(g);
    assert.equal(g.ctState().active.length, 0, `${text} ends`);
  }
});

test('an apostrophe in one typed answer does not run into the next', async () => {
  const g = await game();
  await say(
    g,
    "--saved add --condition Other --visibility masked --other 'Tis odd --gm-label The devils' mark --public-label Odd",
    [g.gob.token]
  );
  const [effect] = g.ctState().savedEffects[g.gob.token.id];
  assert.equal(effect.other, "'Tis odd");
  assert.equal(effect.gmLabel, "The devils' mark");
  assert.equal(effect.publicLabel, 'Odd');
});

test('quotes around a text still hold it together', async () => {
  for (const [typed, text] of [
    [`"Bane's Hex"`, "Bane's Hex"],
    ["'Two words'", 'Two words'],
    ['"a --b c"', 'a --b c'],
    [`'say "hi"'`, 'say "hi"'],
  ]) {
    const g = await game();
    await say(g, `--source "Aria" --target 'Goblin' --condition Spell --other ${typed}`);
    assert.equal(g.ctState().active[0]?.customText, text);
  }
});

test('a nameless token is announced by its character’s name if all players can see it', async () => {
  const announce = async (attrs) => {
    const g = await game();
    g.gob.token.set('name', '');
    g.gob.ch.set(attrs);
    const before = g.chat.length;
    await say(g, '--source Aria --target Goblin --condition Prone');
    const row = g.turnorder().find((r) => r._ct).custom;
    const open = g.chat.slice(before).filter((c) => !c.text.startsWith('/w '));
    return [...open.map((c) => c.text), row].join('\n');
  };
  for (const attrs of [{ inplayerjournals: 'p2,all' }, { controlledby: 'all' }]) {
    const said = await announce(attrs);
    assert.equal(said.match(/Goblin/g).length, 2, JSON.stringify(attrs));
    assert.doesNotMatch(said, /Unnamed/);
  }
  // A name some players cannot see is not given away
  for (const attrs of [{}, { inplayerjournals: 'p1' }, { controlledby: 'gm1,p1' }]) {
    const said = await announce(attrs);
    assert.doesNotMatch(said, /Goblin/, JSON.stringify(attrs));
    assert.match(said, /Unnamed/);
  }
});

test('a saved effect on a nameless token is announced by name in the same way', async () => {
  const g = await game();
  await say(g, '--saved add --condition Prone --visibility gm', [g.gob.token]);
  const [effect] = g.ctState().savedEffects[g.gob.token.id];
  g.gob.token.set('name', '');
  const promote = `--saved promote ${effect.id} --visibility public`;
  const before = g.chat.length;
  await say(g, promote);
  const open = g.chat.slice(before).filter((c) => !c.text.startsWith('/w '));
  assert.doesNotMatch(open.map((c) => c.text).join(), /Goblin/);
  assert.equal(g.ctState().active[0].targetName, 'Unnamed Token');
  g.gob.ch.set('inplayerjournals', 'all');
  // Promoting it again uses the same row, which now knows the name.
  await say(g, promote);
  assert.equal(g.ctState().active.length, 1);
  assert.equal(g.ctState().active[0].targetName, 'Goblin');
});

test('--saved add refuses a condition that does not exist', async () => {
  const g = await game();
  const add = (rest) => say(g, `--saved add --condition ${rest}`, [g.gob.token]);
  for (const bad of [
    'Nonsense',
    'Nonsense --visibility gm',
    'constructor --gm-label x',
    'Nonsense --other x',
  ]) {
    assert.match(await add(bad), /Condition must be one of the predefined/, bad);
  }
  assert.equal(g.ctState().savedEffects[g.gob.token.id], undefined);
  await add('grappled --visibility gm');
  assert.equal(g.ctState().savedEffects[g.gob.token.id][0].condition, 'Grappled');
});

test('buttons with wide characters or one very long word get room to wrap', async () => {
  const heights = (html) => [...html.matchAll(/[^-]height:([\d.]+)em/g)].map((m) => Number(m[1]));
  const g = await game();
  const short = Math.max(...heights(await say(g, '--prompt --condition Prone')));
  g.gob.token.set('name', 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch');
  const long = Math.max(...heights(await say(g, '--prompt --condition Prone')));
  assert.ok(long > short);
  g.gob.token.set('name', '森の奥深くに住んでいる年老いたゴブリンの魔法使いとその仲間たち');
  const wide = Math.max(...heights(await say(g, '--prompt --condition Prone')));
  assert.ok(wide > short);
});

test('One-Click options can be nested, real true or false, and nonsense is ignored', async () => {
  const oneClick = (branch) => game({ setup: (api) => (api.sandbox.globalconfig = branch) });
  const nested = await oneClick({
    conditiontracker: { useroptions: { useMarkers: false, useIcons: 'yes', healthBar: 'bar9' } },
  });
  const { useMarkers, useIcons, healthBar } = nested.ctState().config;
  assert.deepEqual([useMarkers, useIcons, healthBar], [false, true, 'bar1_value']);

  const odd = await oneClick({
    conditiontracker: {
      useMarkers: 'perhaps',
      useIcons: null,
      markerGrappled: 7,
      markerProne: ' ',
    },
  });
  const { config } = odd.ctState();
  assert.deepEqual([config.useMarkers, config.useIcons], [true, false]);
  assert.deepEqual([config.markers.Grappled, config.markers.Prone], ['grab', 'back-pain']);

  const set = await oneClick({ conditiontracker: { markerProne: 'sleepy::123' } });
  assert.equal(set.ctState().config.markers.Prone, 'sleepy::123');

  for (const branch of [undefined, 'text', { conditiontracker: 'text' }]) {
    const g = await oneClick(branch);
    assert.equal(g.ctState().config.useMarkers, true);
    assert.match(await say(g, '--menu'), /--prompt/);
  }
});

test('damaged saved data is made good', async () => {
  const g = await game();
  const state = g.ctState();
  state.savedEffects = 'damaged';
  state.actorOverrides = 'damaged';
  state.runtime.lastApplyPayloads = 'damaged';
  await say(g, '--classify npc --scope token', [g.aria.token]);
  assert.equal(state.actorOverrides.tokens[g.aria.token.id], 'npc');
  state.actorOverrides.tokens = 'damaged';
  await say(g, '--classify auto --scope token', [g.aria.token]);
  await say(g, '--classify pc --scope token', [g.aria.token]);
  assert.equal(state.actorOverrides.tokens[g.aria.token.id], 'pc');

  await say(g, '--saved add --condition Spell --other Hex --visibility gm', [g.gob.token]);
  assert.equal(state.savedEffects[g.gob.token.id][0].gmLabel, 'Hex');
  assert.match(await say(g, '--create-macro-last all --macro-name Grab'), /Warning/);
  await say(g, '--source Aria --target Goblin --condition Prone');
  await say(g, '--create-macro-last all --macro-name Grab');
  assert.deepEqual(macros(g, 'Grab'), ['Grab']);

  state.runtime.lastApplyPayloads.gm1 = { authorId: 'gm1' };
  assert.match(await say(g, '--create-macro-last all --macro-name Lost'), /Warning/);
  assert.deepEqual(macros(g, 'Lost'), []);
});

test('a Turn Tracker that is not a list is treated as empty', async () => {
  const g = await game();
  g.campaign.attrs.turnorder = '{"id":"-1"}';
  await say(g, '--source Aria --target Goblin --condition Prone');
  assert.equal(g.turnorder().length, 1);
  assert.equal(g.turnorder()[0]._ct, g.ctState().active[0].id);
});

test('a saved effect with a snooze of an unknown kind still reminds the GM', async () => {
  const g = await game();
  await say(g, '--saved add --condition Spell --other Hex --visibility masked', [g.gob.token]);
  const [effect] = g.ctState().savedEffects[g.gob.token.id];
  effect.snooze = { scope: 'damaged' };
  effect.publicLabel = '';
  const before = g.chat.length;
  await nextTurn(g);
  assert.match(g.chatSince(before), /Hex/);
  await say(g, `--saved promote ${effect.id} --visibility masked`);
  assert.ok(
    g.turnorder().some((r) => r.custom === 'Hex'),
    'with no public label, the GM’s is used'
  );
});

test('a saved effect needs a condition', async () => {
  const g = await game();
  await say(g, '--saved add --visibility gm', [g.gob.token]);
  assert.equal(g.ctState().savedEffects[g.gob.token.id], undefined);
});

test('a system with no conditions of its own says so in the Help handout', async () => {
  const g = await game();
  await say(g, '--config gameSystem generic');
  const notes = decode(g.handout(HELP).attrs.notes);
  assert.match(notes, /No standard conditions defined for this game system/);
  assert.match(notes, /No default markers are defined for this game system/);
});

test('a Help handout that has lost its icon gets it back; one that has it is not touched', async () => {
  const g = await game();
  const help = g.handout(HELP);
  const icon = help.attrs.avatar;
  assert.match(icon, /^https:/);
  help.attrs.avatar = '';
  await say(g, '--config language fr');
  assert.equal(help.attrs.avatar, icon);
  help.attrs.avatar = `${icon}?123`;
  await say(g, '--config language de');
  assert.equal(help.attrs.avatar, `${icon}?123`);
});

test('a GM whose name is not known is whispered to as gm', async () => {
  const g = await game();
  g.objects.get('gm1').attrs._displayname = '';
  const before = g.chat.length;
  await say(g, '--menu');
  assert.match(g.chat[before].text, /^\/w "?gm"? /);
});

test('a duration already given is the first choice in the wizard’s list', async () => {
  const g = await game();
  const card = (duration) =>
    say(
      g,
      `--prompt --condition Spell --source Aria --subject __none__ --target Goblin ${duration}`
    );
  assert.match(await card('--duration "2 rounds"'), /\?\{Duration\|2 rounds\|/);
  const own = await card('--duration "7 rounds"');
  assert.match(own, /\?\{Duration\|7 rounds\|/);
});

test('a third macro of the same name gets its own number', async () => {
  const g = await game();
  await say(g, '--source Aria --target Goblin --condition Prone');
  for (let i = 0; i < 3; i += 1) await say(g, '--create-macro-last all --macro-name Trip');
  assert.deepEqual(macros(g, 'Trip'), ['Trip', 'Trip (2)', 'Trip (3)']);
});

test('--classify show with only deleted tokens asks for a new selection', async () => {
  const g = await game();
  assert.match(await say(g, '--classify show', [{ id: 'gone' }]), /Warning/);
});

test('a full marker tag is used as it is', async () => {
  const g = await game();
  await say(g, '--config marker Grappled=mine::42');
  await say(g, '--source Aria --target Goblin --condition Grappled');
  assert.equal(g.gob.token.attrs.statusmarkers, 'mine::42');
});

test('removing a creature from the Turn Tracker also offers to tidy the rows', async () => {
  const g = await game();
  await say(g, '--source Aria --target Goblin --condition Prone');
  await g.turn(g.turnorder());
  const rows = g.turnorder();
  const row = rows.find((r) => r._ct);
  const [aria, goblin, bram] = rows.filter((r) => !r._ct);
  const before = g.chat.length;
  await g.turn([goblin, aria, row, bram]);
  assert.match(g.chatSince(before), /--reorder-conditions/);
});
