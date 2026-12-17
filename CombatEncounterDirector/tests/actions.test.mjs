// What each token command does to the tokens, the saved state, the status
// report and the reply: scaling, bosses, reinforcements, layers, positions,
// encounters, resets and reports, and what happens when a command is wrong.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

const DECK = 'Combat Encounter Director - Command Deck';
const STATUS = 'Combat Encounter Director - Status';
const NO_TOKENS = /No tokens selected/;

/**
 * Starts a game whose welcome card has been cleared.
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
function start(options = {}) {
  const api = createSandbox(options);
  api.ready();
  api.chat.length = 0;
  return api;
}

/**
 * Adds a token with 40/40 hit points in bar 1 and AC 15 in bar 2.
 *
 * @param {object} api Sandbox.
 * @param {string} name Token name.
 * @param {object} [attrs] Attributes to change.
 * @returns {object} Token.
 */
function token(api, name, attrs = {}) {
  return api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'objects',
    name,
    left: 70,
    top: 140,
    width: 70,
    height: 70,
    imgsrc: 'https://files.d20.io/images/1/a/med.png?1',
    bar1_value: 40,
    bar1_max: 40,
    bar2_value: 15,
    bar2_max: '',
    ...attrs,
  });
}

/**
 * Strips the HTML from a message.
 *
 * @param {string} html HTML.
 * @returns {string} Text.
 */
function plain(html) {
  return html
    .replaceAll(/<[^>]+>/g, ' ')
    .replaceAll('&quot;', '"')
    .replaceAll(/\s+/g, ' ');
}

/**
 * Runs a command and returns the replies as plain text.
 *
 * @param {object} api Sandbox.
 * @param {string} command Command.
 * @param {object[]} [selected] Selected tokens.
 * @returns {string} Text of the replies.
 */
function say(api, command, selected = []) {
  const from = api.chat.length;
  api.command(command, selected);
  return plain(
    api.chat
      .slice(from)
      .map((c) => c.text)
      .join(' ')
  );
}

/** A token's hit points and AC, as "now/max ac". */
const stats = (t) => `${t.get('bar1_value')}/${t.get('bar1_max')} ${t.get('bar2_value')}`;

/** A handout's notes. */
const notes = (api, name) =>
  api
    .ofType('handout')
    .find((h) => h.get('name') === name)
    .get('notes');

/** Every `!ced …` command on the buttons of the last reply. */
const buttons = (api) => [...api.lastChat().matchAll(/href="(!ced[^"]*)"/g)].map((m) => m[1]);

// Scaling

test('a party preset changes the hit points and AC of the selected tokens', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const hurt = token(api, 'Hurt orc', { bar1_value: 20 });
  const out = say(api, '!ced scale preset large', [orc, hurt]);
  assert.equal(stats(orc), '56/56 16');
  assert.equal(stats(hurt), '28/56 16', 'a hurt token keeps its share of hit points');
  assert.match(out, /Scaling Applied.*Large Party.*140%.*\+1.*Applied to 2/);
});

test('scaling again starts from the original values, not the scaled ones', () => {
  const api = start();
  const orc = token(api, 'Orc');
  say(api, '!ced scale preset massive', [orc]);
  say(api, '!ced scale preset duo', [orc]);
  assert.equal(stats(orc), '20/20 14');
});

test('a party size uses the nearest preset', () => {
  const api = start();
  const orc = token(api, 'Orc');
  assert.match(say(api, '!ced scale party 9', [orc]), /Nearest preset Convention Table/);
  assert.equal(stats(orc), '80/80 17');
  const out = say(api, '!ced scale party 3');
  assert.match(out, /Party Size: 3.*Small Party.*75%/);
  assert.deepEqual(buttons(api), ['!ced scale apply']);
});

test('values chosen with nothing selected wait for Apply Scaling', () => {
  const api = start();
  const orc = token(api, 'Orc');
  assert.match(say(api, '!ced scale preset duo'), /Scaling Preset Ready.*50%.*-1/);
  assert.deepEqual(buttons(api), ['!ced scale apply']);
  assert.match(say(api, '!ced scale hp 150%'), /HP Scaling Updated.*150%.*-1/);
  assert.match(say(api, '!ced scale ac +3'), /AC Scaling Updated.*150%.*\+3/);
  assert.equal(stats(orc), '40/40 15');
  assert.match(say(api, '!ced scale apply'), NO_TOKENS);
  assert.match(say(api, '!ced scale apply', [orc]), /Scaling Applied.*150%.*\+3.*Applied to 1/);
  assert.equal(stats(orc), '60/60 18');
});

test('hit points and AC chosen with tokens selected apply at once', () => {
  const api = start();
  const orc = token(api, 'Orc');
  assert.match(say(api, '!ced scale hp 200', [orc]), /Scaling Applied.*200%/);
  assert.equal(stats(orc), '80/80 15');
  say(api, '!ced scale ac -2', [orc]);
  assert.equal(stats(orc), '80/80 13');
});

test('blank bars are never written, so they stay hidden', () => {
  const api = start();
  const crate = token(api, 'Crate', { bar1_value: '', bar1_max: '', bar2_value: '' });
  for (const command of ['scale preset massive', 'boss boss', 'boss minion', 'reset selected']) {
    say(api, `!ced ${command}`, [crate]);
    assert.equal(stats(crate), '/ ', command);
  }
});

test('with the AC bar off, AC is left alone', () => {
  const api = start();
  const orc = token(api, 'Orc');
  say(api, '!ced config ac-bar none');
  say(api, '!ced scale preset massive', [orc]);
  say(api, '!ced boss legendary', [orc]);
  assert.equal(stats(orc), '200/200 15');
});

test('wrong scale values are refused', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const wrong = {
    'preset huge': /Unknown party preset: "huge"/,
    'party 6players': /Party size must be.*"6players"/,
    'party 31': /Party size must be/,
    'hp 0': /HP percentage must be/,
    'hp 150x': /HP percentage must be/,
    'ac 11': /AC modifier must be/,
    damage: /Damage scaling was removed/,
    sideways: /Unknown scale action: "sideways"/,
  };
  for (const [args, reply] of Object.entries(wrong)) {
    assert.match(say(api, `!ced scale ${args}`, [orc]), reply, args);
  }
  assert.equal(stats(orc), '40/40 15');
});

// Bosses

test('boss presets scale hit points and AC; a minion has 1 hit point', () => {
  const api = start();
  const ogre = token(api, 'Ogre', { bar1_value: 10 });
  assert.match(say(api, '!ced boss elite', [ogre]), /Boss Preset: Elite.*150%.*\+1/);
  assert.equal(stats(ogre), '15/60 16');
  assert.match(say(api, '!ced boss minion', [ogre]), /Set to 1.*-2/);
  assert.equal(stats(ogre), '1/1 13');
});

test('a boss preset needs a known name and some tokens', () => {
  const api = start();
  assert.match(say(api, '!ced boss'), /Missing boss preset.*minion, elite, boss, legendary/);
  assert.match(say(api, '!ced boss giant'), /Unknown boss preset: "giant"/);
  assert.match(say(api, '!ced boss boss'), NO_TOKENS);
});

// Reinforcements

test('duplicates are numbered, hidden on the GM layer, and can be revealed', () => {
  const api = start();
  const goblin = token(api, 'Goblin 1', { bar1_value: 7, bar1_max: 7 });
  assert.match(say(api, '!ced reinforce duplicate 3', [goblin]), /Total created 3.*Goblin \(×3\)/);
  assert.deepEqual(buttons(api), ['!ced reinforce show']);
  const copies = api.ofType('graphic').filter((g) => g !== goblin);
  assert.deepEqual(
    copies.map((c) => [c.get('name'), c.get('layer'), c.get('bar1_max')]),
    [
      ['Goblin 2', 'gmlayer', 7],
      ['Goblin 3', 'gmlayer', 7],
      ['Goblin 4', 'gmlayer', 7],
    ]
  );
  assert.equal(copies[0].get('imgsrc'), 'https://files.d20.io/images/1/a/thumb.png?1');
  assert.equal(new Set(copies.map((c) => c.get('left'))).size, 3, 'copies do not overlap');

  copies[0].remove();
  assert.match(say(api, '!ced reinforce show'), /Tokens Revealed.*Moved 2/);
  assert.equal(copies[1].get('layer'), 'objects');
});

test('a token Roll20 will not copy is reported', () => {
  const api = start();
  const bought = token(api, 'Dragon', { imgsrc: 'https://example.com/dragon.png' });
  api.sandbox.createObj = () => undefined;
  const out = say(api, '!ced reinforce duplicate 2', [bought]);
  assert.match(
    out,
    /Total created 0.*Not duplicated 2.*Dragon \(×2\).*Image not in Roll20 Library/
  );
  assert.deepEqual(buttons(api), []);
});

test('duplicates are limited to 100 at once and 50 for each token', () => {
  const api = start();
  const goblins = [1, 2, 3].map((n) => token(api, `Goblin ${n}`));
  assert.match(say(api, '!ced reinforce duplicate 50', goblins), /create 150 tokens.*limit of 100/);
  assert.match(say(api, '!ced reinforce duplicate 51', goblins), /between 1 and 50/);
  assert.match(say(api, '!ced reinforce duplicate 3copies', goblins), /between 1 and 50/);
  assert.equal(api.ofType('graphic').length, 3);
});

test('auto-number names the selected tokens after the first', () => {
  const api = start();
  const tokens = ['Goblin 7', 'Wolf', ''].map((name) => token(api, name));
  assert.match(say(api, '!ced reinforce enumerate', tokens), /Renamed 3.*Goblin 1.*Goblin 3/);
  assert.deepEqual(
    tokens.map((t) => t.get('name')),
    ['Goblin 1', 'Goblin 2', 'Goblin 3']
  );
});

test('reinforce says what is missing', () => {
  const api = start();
  assert.match(say(api, '!ced reinforce duplicate 2'), NO_TOKENS);
  assert.match(say(api, '!ced reinforce enumerate'), NO_TOKENS);
  assert.match(say(api, '!ced reinforce show'), /No recent reinforcements/);
  assert.match(say(api, '!ced reinforce clone'), /Unknown reinforce action: "clone"/);
});

// Layers and positions

test('tokens move between layers', () => {
  const api = start();
  const orc = token(api, 'Orc');
  for (const [word, layer] of [
    ['gm', 'gmlayer'],
    ['map', 'map'],
    ['token', 'objects'],
  ]) {
    assert.match(say(api, `!ced layer ${word}`, [orc]), /Layer Changed.*Moved 1/);
    assert.equal(orc.get('layer'), layer);
  }
  assert.match(say(api, '!ced layer sky', [orc]), /Unknown layer: "sky"/);
  assert.match(say(api, '!ced layer gm'), NO_TOKENS);
});

test('hide and reveal note what they did on a tracked token', () => {
  const api = start();
  const orc = token(api, 'Orc');
  assert.match(say(api, '!ced hide', [orc]), /Tokens Hidden.*Hidden 1/);
  assert.equal(orc.get('layer'), 'gmlayer');
  assert.equal(api.cedState().tokens[orc.id].lastOperation, 'hide');
  assert.match(say(api, '!ced reveal', [orc]), /Tokens Revealed.*Revealed 1/);
  assert.equal(orc.get('layer'), 'objects');
  assert.equal(api.cedState().tokens[orc.id].lastOperation, 'reveal');
  assert.match(say(api, '!ced hide'), NO_TOKENS);
  assert.match(say(api, '!ced reveal'), NO_TOKENS);
});

test('only tokens count as selected, not cards or deleted tokens', () => {
  const api = start();
  const gone = token(api, 'Gone');
  gone.remove();
  const card = token(api, 'Card', { _subtype: 'card' });
  assert.match(say(api, '!ced hide', [gone, card]), NO_TOKENS);
});

test('positions are saved and restored, layer included', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const late = token(api, 'Late');
  assert.match(say(api, '!ced position save', [orc]), /Positions Saved.*Saved 1/);
  orc.set({ left: 700, top: 700, layer: 'gmlayer' });
  const out = say(api, '!ced position restore', [orc, late]);
  assert.match(out, /Restored 1.*No saved position 1/);
  assert.deepEqual([orc.get('left'), orc.get('top'), orc.get('layer')], [70, 140, 'objects']);
  assert.match(say(api, '!ced position save'), NO_TOKENS);
  assert.match(say(api, '!ced position restore'), NO_TOKENS);
  assert.match(say(api, '!ced position swap'), /Unknown position action: "swap"/);
});

// Encounters

test('an encounter puts its tokens back as they were saved', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const wolf = token(api, 'Wolf', { bar1_value: '', bar1_max: '', bar2_value: '' });
  token(api, 'Elsewhere', { _pageid: 'page2' });
  say(api, '!ced boss boss', [orc]);
  assert.match(say(api, '!ced encounter save Bridge fight'), /Bridge fight.*Tokens captured 2/);

  say(api, '!ced reset selected', [orc]);
  orc.set({ name: 'Dead orc', left: 700, layer: 'gmlayer', bar1_value: 0 });
  wolf.set({ bar1_value: 3 });
  assert.match(say(api, '!ced encounter load Bridge fight'), /Loaded Bridge fight.*Restored 2/);
  assert.equal(stats(orc), '120/120 17');
  assert.deepEqual([orc.get('name'), orc.get('left'), orc.get('layer')], ['Orc', 70, 'objects']);
  assert.equal(wolf.get('bar1_value'), 3, 'a bar that was blank when saved is not written');

  say(api, '!ced reset selected', [orc]);
  assert.equal(stats(orc), '40/40 15', 'the original values were saved too');
});

test('loading an encounter counts deleted tokens, and leaves bars no longer used alone', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const gone = token(api, 'Gone');
  say(api, '!ced encounter save ambush');
  gone.remove();
  say(api, '!ced config hp-bar bar3');
  say(api, '!ced config ac-bar none');
  orc.set({ bar1_value: 5, bar2_value: 9 });
  assert.match(say(api, '!ced encounter load ambush'), /Restored 1.*Missing tokens 1/);
  assert.equal(stats(orc), '5/40 9');
});

test('encounters are listed in order and deleted', () => {
  const api = start();
  assert.match(say(api, '!ced encounter list'), /No encounters saved yet/);
  say(api, '!ced encounter save beta');
  say(api, '!ced encounter save alpha');
  assert.match(say(api, '!ced encounter list'), /alpha.*beta/);
  assert.match(say(api, '!ced encounter delete alpha'), /Encounter Deleted.*alpha/);
  assert.deepEqual(Object.keys(api.cedState().encounters), ['beta']);
});

test('encounter names are checked', () => {
  const api = start();
  assert.match(say(api, '!ced encounter save'), /Encounter name required/);
  assert.match(say(api, '!ced encounter save <b>'), /Invalid encounter name/);
  assert.match(say(api, '!ced encounter load nowhere'), /Encounter "nowhere" not found/);
  assert.match(say(api, '!ced encounter delete nowhere'), /Encounter "nowhere" not found/);
  assert.match(say(api, '!ced encounter copy'), /Unknown encounter action: "copy"/);
  assert.equal(Object.keys(api.cedState().encounters).length, 0);
});

// Resets

test('reset selected restores tracked tokens and forgets them', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const calm = token(api, 'Calm');
  say(api, '!ced boss boss', [orc]);
  orc.set({ left: 700, name: 'Big orc' });
  assert.match(say(api, '!ced reset selected', [orc, calm]), /Reset 1.*Not tracked 1/);
  assert.equal(stats(orc), '40/40 15');
  assert.deepEqual([orc.get('left'), orc.get('name')], [70, 'Orc']);
  assert.equal(Object.keys(api.cedState().tokens).length, 0);
  assert.match(say(api, '!ced reset selected'), NO_TOKENS);
  assert.match(say(api, '!ced reset some'), /Unknown reset scope: "some"/);
});

test("reset page leaves other pages' tokens; reset all does not", () => {
  const api = start();
  const here = token(api, 'Here');
  const there = token(api, 'There', { _pageid: 'page2' });
  const gone = token(api, 'Gone');
  say(api, '!ced boss boss', [here, there, gone]);
  gone.remove();
  assert.match(say(api, '!ced reset page'), /Page Reset.*Reset 1.*Missing tokens 1/);
  assert.equal(stats(here), '40/40 15');
  assert.equal(stats(there), '120/120 17');

  const lost = token(api, 'Lost');
  say(api, '!ced boss boss', [here, lost]);
  lost.remove();
  assert.match(say(api, '!ced reset all'), /All Tokens Reset.*Reset 2.*Missing tokens 1/);
  assert.equal(stats(there), '40/40 15');
});

// Reports

test('the status report lists the tracked tokens of the page and what changed', () => {
  const api = start();
  const boss = token(api, 'Ogre <king>');
  const minion = token(api, 'Rat');
  const orc = token(api, 'Orc', { layer: 'map' });
  const odd = token(api, 'Odd', { layer: 'walls' });
  const gone = token(api, 'Gone');
  token(api, 'Untracked');
  say(api, '!ced position save', [orc, odd, gone]);
  say(api, '!ced boss boss', [boss]);
  say(api, '!ced boss minion', [minion]);
  say(api, '!ced hide', [minion]);
  gone.remove();
  assert.match(say(api, '!ced report refresh'), /Report Updated.*Tokens in report 5/);

  const html = notes(api, STATUS);
  const rows = [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map((m) => plain(m[1]).trim());
  const row = (name) => rows.find((r) => r.startsWith(name));
  assert.equal(row('Ogre'), 'Ogre &lt;king&gt; Token Layer 300% +2 Boss');
  assert.equal(row('Rat'), 'Rat GM Layer = 1 -2 Minion');
  assert.equal(row('Orc'), 'Orc Map Layer — — —');
  assert.equal(row('Odd'), 'Odd walls — — —');
  assert.equal(row('—'), '— [deleted] — — —');
  const totals = rows.slice(1, 7).map((r) => Number(/\d+$/.exec(r)[0]));
  assert.deepEqual(
    totals,
    [5, 5, 2, 1, 1, 1],
    'on page, tracked, changed, hidden, bosses, minions'
  );
});

test('the report can be limited to selected or changed tokens, and cleared', () => {
  const api = start();
  const orc = token(api, 'Orc');
  const wolf = token(api, 'Wolf');
  say(api, '!ced position save', [orc]);
  say(api, '!ced boss elite', [wolf]);
  assert.match(say(api, '!ced report selected', [orc]), /Selected tokens in report 1/);
  assert.match(notes(api, STATUS), /Orc/);
  assert.doesNotMatch(notes(api, STATUS), /Wolf/);
  assert.match(say(api, '!ced report changed'), /Changed tokens in report 1/);
  assert.match(notes(api, STATUS), /Wolf/);
  assert.doesNotMatch(notes(api, STATUS), /Orc/);
  assert.match(say(api, '!ced report clear'), /Report cleared/);
  assert.doesNotMatch(notes(api, STATUS), /Wolf/);
  assert.match(say(api, '!ced report print'), /Unknown report action: "print"/);
});

test('a report of nothing says so, and a deleted status handout is made again', () => {
  const api = start();
  const isStatus = (h) => h.get('name') === STATUS;
  api.ofType('handout').find(isStatus).remove();
  assert.match(say(api, '!ced report refresh'), /Tokens in report 0/);
  const made = api.ofType('handout').filter(isStatus);
  assert.equal(made.length, 1);
  assert.match(made[0].get('avatar'), /506991602/);
  assert.match(plain(made[0].get('notes')), /No tracked tokens/i);
});

// Journals, settings and the command word

test('the Command Deck keeps the view it was last shown in', () => {
  const api = start();
  assert.match(say(api, '!ced deck admin'), /admin view/);
  const admin = notes(api, DECK);
  say(api, '!ced deck');
  assert.equal(notes(api, DECK), admin);
  assert.match(say(api, '!ced deck attic'), /Unknown deck view: "attic"/);
  assert.equal(api.cedState().deck.view, 'admin');
});

test('rebuilding the journals makes deleted handouts again', () => {
  const api = start();
  api.ofType('handout').forEach((h) => h.remove());
  assert.match(say(api, '!ced journal rebuild'), /Journals Rebuilt/);
  const names = api.ofType('handout').map((h) => h.get('name'));
  assert.deepEqual(new Set(names), new Set([DECK, STATUS]));
  assert.equal(names.length, 2);
  assert.match(say(api, '!ced journal burn'), /Unknown journal action: "burn"/);
});

test('the Command Deck of an old version is renamed, not doubled', () => {
  const api = createSandbox();
  const old = api.add('handout', { name: 'Combat Encounter Director', notes: 'old', avatar: '' });
  api.ready();
  assert.equal(old.get('name'), DECK);
  assert.notEqual(old.get('notes'), 'old');
  assert.match(old.get('avatar'), /506991602/);
  assert.equal(api.ofType('handout').length, 2);
});

test('the bars can be changed, and wrong settings are refused', () => {
  const api = start();
  assert.match(say(api, '!ced config hp-bar bar3'), /Config Updated.*HP bar bar3/);
  assert.match(say(api, '!ced config ac-bar bar1'), /Config Updated.*AC bar bar1/);
  const orc = token(api, 'Orc', { bar1_value: 12, bar3_value: 30, bar3_max: 30 });
  say(api, '!ced scale preset large', [orc]);
  assert.deepEqual(
    ['bar3_value', 'bar3_max', 'bar1_value', 'bar2_value'].map((b) => orc.get(b)),
    [42, 42, 13, 15]
  );
  assert.match(say(api, '!ced config hp-bar none'), /Invalid HP bar: "none"/);
  assert.match(say(api, '!ced config ac-bar bar9'), /Invalid AC bar: "bar9"/);
  assert.match(say(api, '!ced config language xx'), /Invalid language: "xx"/);
  assert.match(say(api, '!ced config colour red'), /Unknown config key: "colour"/);
  assert.equal(api.cedState().config.hpBar, 'bar3');
});

test('a language can be given in any case', () => {
  const api = start();
  say(api, '!ced config language DE');
  assert.equal(api.cedState().config.language, 'de');
  say(api, '!ced config language zh-tw');
  assert.equal(api.cedState().config.language, 'zh-TW');
  say(api, '!ced config language en');
  assert.equal(api.cedState().config.language, 'en-US', 'a short name');
});

test('unknown commands say so; other chat is ignored', () => {
  const api = start();
  assert.match(say(api, '!ced dance'), /Unknown command: "dance"/);
  assert.match(say(api, '!director dance'), /Unknown command: "dance"/);
  assert.match(say(api, '!ced help'), /Scale by preset !ced scale preset standard/);
  assert.equal(say(api, '!other boss'), '');
  const orc = token(api, 'Orc');
  for (const command of ['!ced boss boss', '!director boss boss']) {
    api.command(command, [orc], 'gm1', 'emote');
    assert.equal(stats(orc), '40/40 15', 'a command inside another kind of message');
  }
  assert.deepEqual(api.chat.slice(3), []);
});

test('only !ced and !director as whole words are commands', () => {
  const api = start();
  const orc = token(api, 'Orc');
  for (const command of ['!cedhide', '!cedric', '!ced-hide', '!directorhide', '!directors hide']) {
    for (const from of ['gm1', 'API']) {
      api.command(command, [orc], from);
      assert.equal(orc.get('layer'), 'objects', `${command} from ${from}`);
      assert.equal(api.chat.length, 0, `${command} from ${from}`);
    }
  }
  assert.match(say(api, '!ced'), /Quick Actions/i);
  assert.match(say(api, '!director'), /Quick Actions/i);
  api.command('!ced\thide', [orc]);
  assert.equal(orc.get('layer'), 'gmlayer', 'any space will do');
});

test('a player cannot use !director either', () => {
  const api = start();
  const orc = token(api, 'Orc');
  api.command('!director boss boss', [orc], 'p1');
  assert.equal(stats(orc), '40/40 15');
  assert.equal(api.chat.length, 0);
});

test('!director is left to the Director Mod when that is installed', () => {
  const api = start({ state: { DIRECTOR_STATE: {} } });
  const orc = token(api, 'Orc');
  assert.match(say(api, '!director boss boss', [orc]), /Another Mod also uses !director/);
  assert.equal(stats(orc), '40/40 15');
  say(api, '!ced boss boss', [orc]);
  assert.equal(stats(orc), '120/120 17');
});

test('an error in a command is told to the GM and logged', () => {
  const api = start();
  const orc = token(api, 'Orc');
  orc.set = () => {
    throw new Error('token is broken');
  };
  assert.match(say(api, '!ced hide', [orc]), /unexpected error occurred: token is broken/);
  assert.match(say(api, '!director hide', [orc]), /unexpected error occurred: token is broken/);
  assert.equal(api.logs.filter((l) => /ommand error: token is broken/.test(l)).length, 2);
});

test('damage modifiers stored by old versions are dropped at start-up', () => {
  const api = start({
    state: {
      CombatEncounterDirector: {
        tokens: { t1: { tokenId: 't1', damageModifier: 2 }, t2: 'junk' },
        encounters: {
          old: { name: 'old', tokens: [{ tokenId: 't1', damageModifier: 3 }, 'junk'] },
          junk: 'junk',
        },
      },
    },
  });
  const { tokens, encounters } = api.cedState();
  assert.equal('damageModifier' in tokens.t1, false);
  assert.equal('damageModifier' in encounters.old.tokens[0], false);
});

// Every JavaScript object has these names built in, so a plain lookup finds
// something for them.
const BUILT_IN_NAMES = ['constructor', '__proto__', 'toString', 'hasOwnProperty'];

test('names built into JavaScript are refused as actions and layers', () => {
  const api = start();
  const orc = token(api, 'Orc');
  for (const name of BUILT_IN_NAMES) {
    for (const [command, reply] of [
      ['scale', `Unknown scale action: "${name}". Valid actions: preset`],
      ['reinforce', `Unknown reinforce action: "${name}". Valid actions: duplicate`],
      ['layer', `Unknown layer: "${name}". Valid layers: token`],
    ]) {
      const out = say(api, `!ced ${command} ${name}`, [orc]);
      assert.ok(out.includes(reply.split('. ')[0]) && out.includes(reply.split('. ')[1]), out);
    }
  }
  assert.equal(orc.get('layer'), 'objects');
  assert.equal(stats(orc), '40/40 15');
});

test('names built into JavaScript are refused as languages, in chat and One-Click', () => {
  const api = start();
  for (const name of BUILT_IN_NAMES) {
    assert.ok(
      say(api, `!ced config language ${name}`).includes(`Invalid language: "${name}"`),
      name
    );
    assert.equal(api.cedState().config.language, 'en-US', name);

    const game = start({ globalconfig: { combatencounterdirector: { language: name } } });
    assert.equal(game.cedState().config.language, 'en-US', name);
  }
});

test('an encounter cannot be called __proto__, but any other built-in name is only a name', () => {
  const api = start();
  token(api, 'Orc');
  for (const action of ['save', 'load', 'delete']) {
    const out = say(api, `!ced encounter ${action} __proto__`);
    assert.match(out, /Invalid encounter name: "__proto__"/, action);
  }
  assert.match(say(api, '!ced encounter load constructor'), /"constructor" not found/);
  say(api, '!ced encounter save constructor');
  assert.match(say(api, '!ced encounter load constructor'), /Restored 1/);
});

test("the Status handout takes the GM's language and is found again under any earlier name", () => {
  const api = start();
  const names = () =>
    api
      .ofType('handout')
      .map((h) => h.get('name'))
      .sort((a, b) => a.localeCompare(b));
  const orc = token(api, 'Orc');
  say(api, '!ced boss boss', [orc]);

  say(api, '!ced config language fr');
  say(api, '!ced report refresh');
  assert.deepEqual(names(), [DECK, 'Combat Encounter Director - État']);
  assert.match(notes(api, 'Combat Encounter Director - État'), /Orc.*Boss/);

  say(api, '!ced config language de');
  assert.deepEqual(names(), [DECK, STATUS]);
  say(api, '!ced journal rebuild');
  assert.deepEqual(names(), [DECK, STATUS]);

  say(api, '!ced config language ja');
  say(api, '!ced report refresh');
  assert.deepEqual(names(), [DECK, 'Combat Encounter Director - ステータス']);
  assert.match(notes(api, 'Combat Encounter Director - ステータス'), /Orc.*ボス/);
});

test('handouts made before 1.1.0 are found and renamed, not made again', () => {
  const api = createSandbox({
    state: { CombatEncounterDirector: { config: { language: 'es' } } },
  });
  api.add('handout', { name: 'Combat Encounter Director', notes: 'old deck' });
  api.add('handout', { name: STATUS, notes: 'old report' });
  api.ready();
  const names = api
    .ofType('handout')
    .map((h) => h.get('name'))
    .sort((a, b) => a.localeCompare(b));
  assert.deepEqual(names, [DECK, 'Combat Encounter Director - Estado']);
  assert.notEqual(notes(api, DECK), 'old deck');
});

test("preset names, help lines and error prefixes come in the GM's language", () => {
  const api = start({ state: { CombatEncounterDirector: { config: { language: 'de' } } } });
  const orc = token(api, 'Orc');
  assert.match(plain(say(api, '!ced scale preset large', [orc])), /Große Gruppe/);
  assert.match(plain(say(api, '!ced boss minion', [orc])), /Scherge.*Auf 1 gesetzt/);
  assert.match(
    plain(say(api, '!ced help')),
    /Nach Voreinstellung skalieren\s*!ced scale preset standard/
  );
  const error = plain(say(api, '!ced scale hp lots'));
  assert.match(error, /Fehler: .*Beispiel: !ced scale hp 150/);
  assert.equal(error.match(/Beispiel/g).length, 1, 'the example is given once');
  orc.remove();
  say(api, '!ced report refresh');
  assert.match(notes(api, STATUS), /\[gelöscht\]/);
});
