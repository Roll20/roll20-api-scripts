// End-to-end tests of refusals, odd input and things that are missing: what
// the GM and players see when something is not as expected.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/**
 * Creates a ready game with a character and its linked token.
 *
 * @param {object} [options] Sandbox options.
 * @param {object} [tokenAttrs] More token attributes.
 * @returns {Promise<{api: object, character: object, token: object, say: Function}>} Game.
 */
async function game(options, tokenAttrs = {}) {
  const api = createSandbox(options);
  await api.ready();
  const character = api.character({ name: 'Atala Dumein' });
  const token = api.token({
    name: 'Atala Dumein',
    represents: character.id,
    bar1_link: '-attr1',
    ...tokenAttrs,
  });
  api.clearChat();
  const say = async (args, ...rest) => {
    api.clearChat();
    await api.command(`!concentration ${args}`.trim(), ...rest);
    return api.lastText();
  };
  return { api, character, token, say };
}

const errors = (api) => api.logs.filter((line) => line.includes('ERROR'));

test('ending concentration says why it cannot', async () => {
  const { api, character, token, say } = await game();
  assert.match(await say('end'), /Select a token first/);
  assert.match(await say('end', [token]), /not concentrating/);
  assert.match(await say(`end ${token.id}`), /not concentrating/);
  await say('Web', [token]);
  assert.match(await say(`end ${character.id}`, [], 'p1'), /Only the GM/);
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Web', 'and it goes on');
  assert.match(await say(`end ${character.id}`), /no longer concentrating on Web/);
  assert.deepEqual(errors(api), []);
});

test('names built into JavaScript are not taken for somebody concentrating', async () => {
  const { api, token, say } = await game();
  await say('Web', [token]);
  for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.match(await say(`end ${name}`), /not concentrating/, name);
    assert.equal(api.messages().length, 1, `${name}: nothing else is announced`);
  }
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Web', 'and the real one goes on');
  assert.deepEqual(errors(api), []);
});

test('config on its own shows the settings', async () => {
  const { say } = await game();
  assert.match(await say('config'), /Concentration Settings.*Status Marker/);
});

test('the settings still work when the game’s custom markers cannot be read', async () => {
  const { api, say } = await game();
  for (const markers of ['not JSON', '{}', undefined]) {
    api.campaign.set('_token_markers', markers);
    assert.match(await say('menu'), /Concentration Settings/, String(markers));
    assert.match(api.messages().at(-1).raw, /config statusmarker\|\?\{[^}]*stopwatch,stopwatch/);
  }
  assert.deepEqual(errors(api), []);
});

test('the advantage menu lists characters by name, or says there are none', async () => {
  const empty = createSandbox();
  await empty.ready();
  await empty.command('!concentration advantage-menu');
  assert.match(empty.lastText(), /no characters/);

  const { api, say } = await game();
  api.character({ name: 'Zed' });
  api.character({ name: '' });
  api.character({ name: 'Aarav' });
  assert.match(await say('advantage-menu'), /Unnamed.*Aarav.*Atala Dumein.*Zed/);
});

test('advantage for a character that has gone is refused', async () => {
  const { api, say } = await game();
  assert.match(await say('toggle-advantage -gone'), /no longer exists/);
  assert.deepEqual(Object.keys(api.modState().advantages), []);
});

test('journal rebuilds the handouts, removing duplicates', async () => {
  const { api, say } = await game();
  const help = () => api.sandbox.findObjs({ _type: 'handout', name: 'Concentration - Help' });
  help()[0].set('notes', 'spoilt');
  api.add('handout', { name: 'Concentration - Help', notes: 'copy' });
  assert.match(await say('journal'), /Concentration - Help and Concentration - Command Deck/);
  assert.equal(help().length, 1);
  assert.match(help()[0].get('notes'), /Quick Start/i);
});

test('a game where handouts cannot be made still starts', async () => {
  const api = createSandbox({
    setup: (a) => {
      a.sandbox.createObj = () => undefined;
    },
  });
  await api.ready();
  assert.match(api.lastText(), /Concentration 1\.\d+\.\d+ is ready/);
  // With no Help handout to open, the Help button lists the commands instead
  assert.match(api.messages().at(-1).raw, /href="!concentration help"/);
  assert.deepEqual(errors(api), []);
});

test('reset moves the marker back to the default one', async () => {
  const { token, say } = await game();
  await say('config statusmarker|Concentrating::42');
  await say('Web', [token]);
  assert.equal(token.get('statusmarkers'), 'Concentrating::42');
  await say('reset confirm');
  assert.equal(token.get('statusmarkers'), 'stopwatch');
});

test('a save button stops working after ten minutes', async () => {
  const { api, token, say } = await game({ dice: [2] });
  await say('config auto_roll_save|off');
  await say('Web', [token]);
  await api.edit(token, { bar1_value: 10 });
  const roll = /href="!concentration (roll pr_[^"]+)"/.exec(api.messages().at(-1).raw)[1];
  api.advance(11 * 60 * 1000);
  assert.match(await say(roll), /expired/);
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Web');
});

test('a save button for a spell that has since ended is refused', async () => {
  const { api, token, say } = await game({ dice: [2] });
  await say('config auto_roll_save|off');
  await say('Web', [token]);
  await api.edit(token, { bar1_value: 10 });
  const roll = /href="!concentration (roll pr_[^"]+)"/.exec(api.messages().at(-1).raw)[1];
  await say('end', [token]);
  assert.match(await say(roll), /expired/);
});

test('only the fifty or so newest save buttons are kept', async () => {
  const { api, token, say } = await game();
  await say('config auto_roll_save|off');
  await say('Web', [token]);
  for (let hp = 2000; hp > 1700; hp -= 1) {
    api.advance(1);
    await api.edit(token, { bar1_value: hp });
  }
  const buttons = api
    .messages()
    .map((m) => /href="!concentration roll (pr_[^"]+)"/.exec(m.raw)?.[1])
    .filter(Boolean);
  const kept = Object.keys(api.modState().pendingRolls);
  assert.ok(kept.length < buttons.length, `${kept.length} of ${buttons.length}`);
  assert.deepEqual(new Set(kept), new Set(buttons.slice(-kept.length)), 'the newest ones');
});

test('a save uses the D&D 2024 sheet’s modifier, or the attribute when there is none', async () => {
  const modifier = async (value) => {
    const { api, character, token, say } = await game({ dice: [10], sheetItems: true });
    api.sandbox.getSheetItem = async () => {
      if (value instanceof Error) {
        throw value;
      }
      return value;
    };
    api.sandbox.getAttrByName = (id) => (id === character.id ? '2' : '');
    await say('Web', [token]);
    await api.edit(token, { bar1_value: 15 });
    const text = api.lastText();
    assert.deepEqual(errors(api), []);
    return /Modifier ([+-]\d+)/.exec(text)[1];
  };
  assert.equal(await modifier(5), '+5');
  assert.equal(await modifier('-1'), '-1');
  assert.equal(await modifier(null), '+2');
  assert.equal(await modifier(new Error('no sheet')), '+2');
});

test('a modifier that cannot be read counts as 0, and Debug Mode says so', async () => {
  for (const read of [
    () => 'lots',
    () => {
      throw new Error('no attribute');
    },
  ]) {
    const { api, token, say } = await game({ dice: [12] });
    api.sandbox.getAttrByName = read;
    await say('config debug|on');
    await say('Web', [token]);
    await api.edit(token, { bar1_value: 15 });
    assert.match(api.lastText(), /Modifier \+0/);
    assert.ok(api.logs.some((l) => l.includes('Missing or non-numeric concentration modifier')));
    assert.deepEqual(errors(api), []);
  }
});

test('a token that represents nobody saves with no modifier', async () => {
  const { api, say } = await game({ dice: [12] });
  const goblin = api.token({ name: 'Goblin' });
  await say('Hex', [goblin]);
  await api.edit(goblin, { bar1_value: 15 });
  assert.match(api.lastText(), /Goblin.*Modifier \+0 Roll 12/);
});

test('healing, and hit points that are not numbers, call for no save', async () => {
  const { api, token, say } = await game();
  await say('Web', [token]);
  api.clearChat();
  await api.edit(token, { bar1_value: 25 });
  await api.edit(token, { bar1_value: 'dead' });
  await api.edit(token, { bar1_value: 5 });
  assert.deepEqual(api.messages(), []);
});

test('a drawing on the map is left alone, even with the marker', async () => {
  const { api, say } = await game();
  const drawing = await api.drop({ _subtype: 'drawing', statusmarkers: 'stopwatch' });
  await api.edit(drawing, { bar1_value: 5, statusmarkers: '' });
  await api.edit(drawing, { statusmarkers: 'stopwatch' });
  assert.deepEqual(Object.keys(api.modState().concentrating), []);
  assert.match(await say('Web', [drawing]), /Select a token first/);
});

test('other markers, and a number on the marker, change nothing', async () => {
  const { api, token, say } = await game();
  await say('Web', [token]);
  api.clearChat();
  await api.edit(token, { statusmarkers: 'stopwatch,red' });
  await api.edit(token, { statusmarkers: 'stopwatch@3,red' });
  assert.deepEqual(api.messages(), []);
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Web');
});

test('a spell card naming a character by an ID that has gone falls back on the name', async () => {
  const { api, token, say } = await game();
  await say('config debug|on');
  await api.message({
    type: 'advancedroll',
    characterId: '-gone',
    content:
      '<div class="header__title">Bless</div><div class="meta__character">Atala Dumein</div><span data-chip="concentration">',
  });
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Bless');
  assert.ok(
    api.logs.some((l) => /Character resolution warning: Warning: character id not/.test(l))
  );
});

test('of two characters with one name the first concentrates, with a Debug Mode warning', async () => {
  const { api, token, say } = await game();
  const twin = api.character({ name: 'Atala Dumein' });
  const other = api.token({ name: 'Twin', represents: twin.id, bar1_link: '-attr2' });
  await say('config debug|on');
  await api.message({
    type: 'general',
    rolltemplate: 'spell',
    content: '{{charname=Atala Dumein}} {{name=Web}} {{concentration=1}}',
  });
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Web');
  assert.equal(api.sandbox.Concentration.spellOf(other.id), null);
  assert.ok(api.logs.some((l) => /Warning: duplicate character name/.test(l)));
});

test('a spell card marks every unlinked token once, and linked tokens together', async () => {
  const { api, token } = await game();
  const character = token.get('represents');
  const second = api.token({ name: 'Second', represents: character, bar1_link: '-attr1' });
  api.clearChat();
  await api.message({
    type: 'general',
    rolltemplate: 'spell',
    content: '{{charname=Atala Dumein}} {{name=Web}} {{concentration=1}}',
  });
  assert.equal(api.messages().length, 1, 'one announcement');
  for (const t of [token, second]) {
    assert.equal(t.get('statusmarkers'), 'stopwatch');
  }
});

test('changing the HP Bar keeps the spell of a token stored by itself', async () => {
  const { api, character, token, say } = await game({}, { bar1_link: '', bar2_link: '-attr2' });
  await say('Web', [token]);
  assert.equal(api.modState().concentrating[token.id].spell, 'Web');
  await say('config bar|2');
  assert.deepEqual(Object.keys(api.modState().concentrating), [character.id]);
  assert.equal(api.sandbox.Concentration.spellOf(token.id), 'Web');
});

test('an attribute that shows on no token’s hit point bar calls for no save', async () => {
  const { api, character, token, say } = await game();
  await say('Web', [token]);
  api.clearChat();
  const attr = api.add('attribute', {
    _id: '-other',
    characterid: character.id,
    name: 'gold',
    current: 20,
  });
  await api.edit(attr, { current: 5 });
  await api.edit(attr, { name: 'silver' });
  assert.deepEqual(api.messages(), []);
});

test('a fault while checking hit points is logged and does not escape', async () => {
  const { api, token, say } = await game();
  await say('Web', [token]);
  token.set('bar1_value', 5);
  api.sandbox.getAttrByName = undefined;
  const { sendChat } = api.sandbox;
  api.sandbox.sendChat = (who, text, callback, options) => {
    if (typeof callback === 'function') {
      throw new Error('no dice');
    }
    sendChat(who, text, callback, options);
  };
  await api.command('!another-mod');
  assert.ok(api.logs.some((l) => l.includes('ERROR checking hit points: no dice')));
});

test('the Mod works without One-Click settings, or with odd ones', async () => {
  for (const globalconfig of [null, { concentration: 'x' }, { concentration: { bar: 9 } }]) {
    const api = createSandbox({ globalconfig });
    await api.ready();
    assert.equal(api.modState().config.bar, 1);
    assert.deepEqual(errors(api), []);
  }
});
