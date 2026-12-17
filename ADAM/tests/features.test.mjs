// Tests of what the main test file does not reach: profile permissions and
// drafts, wrong commands, easter eggs, and buttons of unusual shapes.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildButtonGrid, button } from '../src/messages.js';
import { parseBooleanFlag, parseFreeStringFlag, parseIntegerFlag } from '../src/parsers.js';
import { createSandbox } from './roll20-stub.mjs';

/** Starts a game with ADAM loaded and ready. */
function game(options) {
  const api = createSandbox(options);
  api.ready();
  return api;
}

/** Runs a command and returns what it put in chat. */
function say(api, command, selected = [], playerid = 'gm1') {
  const n = api.chat.length;
  api.command(command, selected, playerid);
  return api.chatSince(n);
}

/** Sets who may create profiles. */
function setMode(api, mode) {
  api.command(`!adam --config profile-creation-mode ${mode}`);
}

// Profiles

test('profiles: the list shows none, then each with the personal ones marked', () => {
  const api = game();
  assert.match(say(api, '!adam --profile list'), /No animated token profiles/);
  setMode(api, 'all-users');
  api.command('!adam --profile create wolf Wolf');
  api.command('!adam --profile create mine <b>Mine</b>', [], 'p1');
  const n = api.chat.length;
  api.command('!adam --profile list');
  const html = api.chat[n].text;
  assert.match(html, /wolf<\/strong> — Wolf/);
  assert.match(html, /&lt;b&gt;Mine&lt;\/b&gt; <em>\(personal\)/, 'names are escaped');
});

test('profiles: show says when the token has no profile, and needs a token', () => {
  const api = game();
  assert.match(say(api, '!adam --profile show', [api.token('Hero')]), /no profile assigned/);
  assert.match(say(api, '!adam --profile show'), /No token selected/);
});

test('profiles: an ID must be valid, new and known', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --profile create wolf Wolf');
  const cases = [
    ['create w!lf', /Invalid profile ID/],
    ['create wolf Again', /already exists/],
    ['edit-side w!lf idle south 1', /Invalid profile ID/],
    ['edit-side bear idle south 1', /not found/],
    ['rename bear Bear', /not found/],
    ['delete bear', /not found/],
    ['assign bear', /does not exist/],
  ];
  for (const [command, message] of cases) {
    assert.match(say(api, `!adam --profile ${command}`, [tok]), message, command);
  }
  assert.deepEqual(Object.keys(api.adam().profiles), ['wolf']);
  assert.equal(api.adam().profiles.wolf.displayName, 'Wolf');
});

test('profiles: a side needs a known state, a facing and a number from 1', () => {
  const api = game();
  api.command('!adam --profile create wolf');
  const cases = [
    ['flying south 1', /Unknown state/],
    ['idle east 1', /Usage:/],
    ['idle south two', /Usage:/],
    ['idle south 0', /positive integer/],
  ];
  for (const [side, message] of cases) {
    assert.match(say(api, `!adam --profile edit-side wolf ${side}`), message, side);
  }
  assert.equal(Object.keys(api.adam().profiles.wolf.states).length, 0);
});

test('profiles: a player cannot change a global profile', () => {
  const api = game();
  api.command('!adam --profile create wolf Wolf');
  for (const command of ['rename wolf Bear', 'delete wolf', 'edit-side wolf idle south 1']) {
    const out = say(api, `!adam --profile ${command}`, [], 'p1');
    assert.match(out, /global profile and can only be modified by the GM/, command);
  }
  assert.equal(api.adam().profiles.wolf.displayName, 'Wolf');
});

test('profiles: a player assigns their own profile to a token they control', () => {
  const api = game();
  setMode(api, 'all-users');
  api.command('!adam --profile create mine', [], 'p1');
  const own = api.token('Hero', { controlledby: 'p2, p1' });
  const other = api.token('Ogre');
  const assign = (id, tok, player) => say(api, `!adam --profile assign ${id}`, [tok], player);
  assert.match(assign('mine', other, 'p1'), /tokens you control/);
  assert.match(assign('mine', own, 'p2'), /belongs to another player/);
  assert.match(assign('bear', own, 'p1'), /does not exist/);
  assert.equal(api.adam().tokenProfiles[own.id], undefined);
  assign('mine', own, 'p1');
  assert.equal(api.adam().tokenProfiles[own.id], 'mine');
});

test('profiles: control can come from the sheet the token represents', () => {
  const api = game();
  setMode(api, 'all-users');
  api.command('!adam --profile create mine', [], 'p1');
  const sheet = api.add('character', { name: 'Hero', controlledby: 'all' });
  const hero = api.token('Hero', { represents: sheet.id });
  const lost = api.token('Lost', { represents: '-gone' });
  api.command('!adam --profile assign mine', [hero], 'p1');
  api.command('!adam --profile assign mine', [lost], 'p1');
  assert.equal(api.adam().tokenProfiles[hero.id], 'mine');
  assert.equal(api.adam().tokenProfiles[lost.id], undefined);
});

test('profiles: only all-users mode lets a player assign a global profile', () => {
  const api = game();
  api.command('!adam --profile create wolf');
  const tok = api.token('Hero', { controlledby: 'p1' });
  const out = say(api, '!adam --profile assign wolf', [tok], 'p1');
  assert.match(out, /Profile assignment is restricted/);
  setMode(api, 'all-users');
  api.command('!adam --profile assign wolf', [tok], 'p1');
  assert.equal(api.adam().tokenProfiles[tok.id], 'wolf');
});

test('profiles: remove takes the profile off a token the player controls', () => {
  const api = game();
  api.command('!adam --profile create wolf');
  const tok = api.token('Hero', { controlledby: 'p1' });
  api.command('!adam --profile assign wolf', [tok]);
  assert.match(say(api, '!adam --profile remove', [tok], 'p2'), /removal is restricted/);
  assert.match(say(api, '!adam --profile remove', [], 'p1'), /No token selected/);
  assert.equal(api.adam().tokenProfiles[tok.id], 'wolf');
  api.command('!adam --profile remove', [tok], 'p1');
  assert.equal(api.adam().tokenProfiles[tok.id], undefined);
});

test('profiles: north falls back to south, and an unmapped state leaves the side alone', () => {
  const api = game();
  const tok = api.token('Hero', { currentSide: 5 });
  api.command('!adam --profile create wolf');
  api.command('!adam --profile edit-side wolf walk south 4');
  api.command('!adam --profile assign wolf', [tok]);
  api.command('!adam --state rage', [tok]);
  assert.equal(tok.get('currentSide'), 5);
  api.command('!adam --move n', [tok]);
  api.command('!adam --state walk', [tok]);
  assert.equal(tok.get('currentSide'), 3);
});

// Drafts

test('drafts: each step is refused outside its mode, or to the wrong person', () => {
  const api = game();
  const as = (player, command) => say(api, `!adam --profile ${command}`, [], player);
  assert.match(as('p1', 'draft wolf'), /only available when .*gm-approved/);
  assert.match(as('p1', 'draft-side wolf idle south 1'), /only available when .*gm-approved/);
  setMode(api, 'gm-approved');
  assert.match(as('p1', 'create wolf'), /requires GM approval/);
  assert.match(as('p1', 'draft w!lf'), /Invalid profile ID/);
  assert.match(as('gm1', 'draft wolf'), /Profile creation is restricted to the GM/);
  assert.match(as('p1', 'draft'), /Usage:/);
  assert.match(as('p1', 'draft-side wolf idle'), /Usage:/);
  assert.match(as('p1', 'draft-side wolf idle south 1'), /No pending draft/);
  as('p1', 'draft wolf Wolf');
  assert.match(as('p2', 'draft wolf Mine'), /belongs to another player/);
  assert.match(as('p2', 'draft-side wolf idle south 1'), /do not own/);
  assert.match(as('p1', 'draft-side wolf flying south 1'), /Unknown state/);
  for (const command of ['review', 'approve wolf', 'reject wolf']) {
    assert.match(as('p1', command), /Only the GM can/, command);
  }
  assert.equal(api.adam().profileDrafts.wolf.displayName, 'Wolf');
  assert.equal(api.adam().profiles.wolf, undefined);
});

test('drafts: the GM reviews and rejects them', () => {
  const api = game();
  setMode(api, 'gm-approved');
  const gm = (command) => say(api, `!adam --profile ${command}`);
  assert.match(gm('review'), /No pending profile drafts/);
  api.command('!adam --profile draft wolf Wolf', [], 'p1');
  assert.match(gm('review'), /wolf<\/strong> — Wolf .*submitted by: Player One/);
  assert.match(gm('reject'), /Usage:/);
  assert.match(gm('reject bear'), /No pending draft/);
  gm('reject wolf');
  assert.equal(Object.keys(api.adam().profileDrafts).length, 0);
  assert.equal(api.adam().profiles.wolf, undefined);
});

test('drafts: approval needs a draft whose ID is not taken', () => {
  const api = game();
  setMode(api, 'gm-approved');
  const gm = (command) => say(api, `!adam --profile ${command}`);
  assert.match(gm('approve'), /Usage:/);
  assert.match(gm('approve bear'), /No pending draft/);
  api.command('!adam --profile draft wolf Draft', [], 'p1');
  gm('create wolf Ours');
  gm('approve wolf');
  assert.equal(api.adam().profiles.wolf.displayName, 'Ours', 'the profile is not replaced');
  assert.match(say(api, '!adam --profile draft wolf', [], 'p1'), /already exists/);
});

// Commands

test('a command without its value, or with a wrong one, says what is missing', () => {
  const api = game();
  const tok = api.token('Hero');
  const cases = [
    ['--move', /provide a direction/],
    ['--face', /provide a direction/],
    ['--face up', /Unknown direction/],
    ['--state', /provide a state/],
    ['--action', /provide an action/],
    ['--action juggle', /Unknown action.*juggle/],
    ['--dance', /Unknown command/],
  ];
  for (const [command, message] of cases) {
    assert.match(say(api, `!adam ${command}`, [tok]), message, command);
  }
  assert.equal(tok.get('left'), 105);
  assert.equal(tok.get('rotation'), 0);
});

test('an action named after part of JavaScript is refused', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --action rage', [tok]);
  for (const name of ['constructor', 'toString', '__proto__']) {
    assert.match(say(api, `!adam --action ${name}`, [tok]), /Unknown action/, name);
    assert.match(say(api, `!simon says action ${name}`, [tok]), /Unknown action/, name);
    assert.equal(api.adam().tokenStates[tok.id].currentState, 'rage', name);
  }
});

test('a language named after part of JavaScript is refused', () => {
  const api = game();
  api.command('!adam --config language fr');
  for (const name of ['constructor', 'toString', '__proto__']) {
    say(api, `!adam --config language ${name}`);
    assert.equal(api.adam().settings.language, 'fr', name);
  }
  api.command('!adam --config language en');
  assert.equal(api.adam().settings.language, 'en-US', 'a short name still works');
  assert.match(say(api, '!adam --config language constructor'), /Invalid locale/);
  const oneClick = game({ globalconfig: { adam: { useroptions: { language: 'constructor' } } } });
  assert.equal(oneClick.adam().settings.language, 'en-US');
});

// Names every JavaScript object has, which must not pass for ADAM's own
const BUILT_IN = ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__'];

test('a direction named after part of JavaScript is refused', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --face e', [tok]);
  for (const name of BUILT_IN) {
    for (const command of [
      '!adam --face',
      '!adam --move',
      '!simon says face',
      '!simon says move',
    ]) {
      assert.match(say(api, `${command} ${name}`, [tok], 'p1'), /Unknown direction/, name);
    }
    assert.equal(api.adam().tokenStates[tok.id].currentDirection, 'e', name);
  }
  assert.equal(tok.get('rotation'), 90);
  assert.equal(tok.get('left'), 105);
});

test('a profile cannot be named after part of JavaScript', () => {
  for (const [mode, player] of [
    ['gm-only', 'gm1'],
    ['all-users', 'p1'],
    ['gm-approved', 'p1'],
    ['gm-approved', 'gm1'],
  ]) {
    const api = game();
    setMode(api, mode);
    const tok = api.token('Hero', { controlledby: 'p1' });
    const refused =
      /Invalid profile ID|not found|does not exist|No pending draft|restricted|Only the GM|only available|requires GM approval/;
    for (const name of BUILT_IN) {
      for (const command of [
        `create ${name} X`,
        `edit-side ${name} idle south 1`,
        `rename ${name} X`,
        `delete ${name}`,
        `assign ${name}`,
        `draft ${name} X`,
        `draft-side ${name} idle south 1`,
        `approve ${name}`,
        `reject ${name}`,
      ]) {
        const out = say(api, `!adam --profile ${command}`, [tok], player);
        assert.match(out, refused, `${mode} ${player} ${command}`);
        assert.doesNotMatch(out, /already exists|belongs to another|do not own|global profile/);
      }
    }
    assert.equal(Object.keys(api.adam().profiles).length, 0);
    assert.equal(Object.keys(api.adam().profileDrafts).length, 0);
    assert.equal(api.adam().tokenProfiles[tok.id], undefined);
    // Nothing was added to the objects every Mod shares
    const shared = ['states', 'displayName', 'submittedBy'];
    assert.deepEqual(
      shared.filter((key) => key in api.adam().settings || key in {}),
      []
    );
  }
});

test('a token that was given a built-in name as its profile has none', () => {
  const api = game();
  const tok = api.token('Hero', { currentSide: 2 });
  api.adam().tokenProfiles[tok.id] = 'constructor';
  assert.match(say(api, '!adam --profile show', [tok]), /no profile assigned/);
  api.command('!adam --state walk', [tok]);
  assert.equal(tok.get('currentSide'), 2);
});

test('every token command asks for a token, and copes with one that is gone', () => {
  const api = game();
  for (const command of ['--face n', '--state rage', '--action rage', '--menu']) {
    assert.match(say(api, `!adam ${command}`), /No token selected/, command);
    assert.match(say(api, `!adam ${command}`, [{ id: '-gone' }]), /could not be found/, command);
  }
});

test('a player cannot reset the settings or install the macro', () => {
  const api = game();
  api.command('!adam --config grid-size 50');
  assert.match(say(api, '!adam --reset-settings', [], 'p1'), /Settings reset is restricted/);
  assert.equal(api.adam().settings.gridSize, 50);
  assert.match(say(api, '!adam --install-macro', [], 'p1'), /Macro installation is restricted/);
  assert.equal(api.sandbox.findObjs({ _type: 'macro' }).length, 0);
  api.command('!adam --reset-settings');
  assert.equal(api.adam().settings.gridSize, 70);
});

test("other Mods' commands and ordinary chat are left alone", () => {
  const api = game();
  for (const command of ['!adamant --menu', '!simonize says move n', 'hello']) {
    assert.equal(say(api, command), '', command);
  }
});

// Easter eggs

/** Moves a token in some directions and returns what the last move said. */
function walk(api, tok, directions) {
  return directions.map((d) => say(api, `!adam --move ${d}`, [tok])).pop();
}

/** Runs a command several times and returns what the last one said. */
function repeat(api, command, times, selected) {
  return Array.from({ length: times }, () => say(api, command, selected)).pop();
}

test('easter eggs: moving in circles, zigzags and to the left', () => {
  const api = game();
  const token = () => api.token('Hero', { left: 315, top: 315 });
  assert.match(walk(api, token(), ['w', 'w']), /To the left/);
  assert.match(walk(api, token(), ['n', 'e', 's', 'w']), /not actually going anywhere/);
  assert.match(walk(api, token(), ['e', 'w', 'e', 'w']), /Are we there yet/);
  assert.match(walk(api, token(), ['w', 'e', 'w', 'e']), /Are we there yet/);
  assert.equal(walk(api, token(), ['n', 'e', 'n', 'e']), '');
});

test('easter eggs: sneaking and helping too often, and raging twice', () => {
  const api = game();
  const tok = [api.token('Hero')];
  assert.doesNotMatch(repeat(api, '!adam --state sneak', 9, tok), /Nobody has seen you/);
  assert.match(repeat(api, '!adam --state sneak', 1, tok), /Nobody has seen you/);
  assert.match(repeat(api, '!adam --state help', 3, tok), /good owl/);
  assert.doesNotMatch(repeat(api, '!adam --state rage', 1, tok), /Dorn/);
  assert.match(repeat(api, '!adam --state rage', 1, tok), /Dorn would approve/);
});

test('easter eggs: forgetting to select a token, unless humour is off', () => {
  const api = game();
  assert.match(repeat(api, '!adam --menu', 19), /Please select a token first/);
  assert.match(repeat(api, '!adam --menu', 1), /Still no token selected/);
  assert.match(repeat(api, '!adam --menu', 80), /admire your persistence/);
  api.command('!adam --config humour off');
  assert.match(repeat(api, '!adam --menu', 1), /Please select a token first/);
});

test('easter eggs: the version card is sometimes SIMON, unless humour is off', () => {
  const api = game({ random: 0.01 });
  assert.match(say(api, '!adam --version'), /Definitely not SIMON/);
  api.command('!adam --config humour off');
  assert.doesNotMatch(say(api, '!adam --version'), /SIMON/);
});

// Help handout

test('the Help handout is put right, and copies of it removed', () => {
  const api = game();
  const [help] = api.sandbox.findObjs({ _type: 'handout' });
  const name = help.get('name');
  help.set({ inplayerjournals: 'all', controlledby: 'p1', avatar: '', notes: 'old' });
  api.add('handout', { name });
  api.command('!adam --config language fr');
  assert.deepEqual(
    api.sandbox.findObjs({ _type: 'handout' }).map((h) => h.id),
    [help.id]
  );
  assert.equal(help.get('inplayerjournals'), '');
  assert.equal(help.get('controlledby'), '');
  assert.notEqual(help.get('avatar'), '');
  assert.notEqual(help.get('notes'), 'old');
});

// Right-to-left languages

const RTL = 'direction:rtl;text-align:right;';
const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

/** The style of a message's outermost box. */
const boxStyle = (html) => /<div style="([^"]*)"/.exec(html)[1];

/** Every message a spread of commands sends in a language, and the handout. */
function messagesIn(language) {
  const api = game({ state: { ADAM: { settings: { language, showReadyMessage: true } } } });
  const tok = api.token('Hero', { controlledby: 'p1' });
  for (const command of [
    '--help',
    '--version',
    '--credits',
    '--menu',
    '--config',
    '--config humour on',
    '--config grid-size 2',
    '--config language xx',
    '--face e',
    '--state dash',
    '--state flying',
    '--dance',
    '--install-macro',
    '--profile list',
    '--profile create wolf Wolf',
    '--profile assign wolf',
    '--profile show',
    '--profile edit-side wolf idle south 1',
    '--config profile-creation-mode gm-approved',
  ]) {
    api.command(`!adam ${command}`, [tok]);
  }
  api.command('!adam --menu');
  api.command('!adam --config', [], 'p1');
  api.command('!adam --profile draft bear Bear', [], 'p1');
  api.command('!adam --profile review');
  api.command('!simon says juggle');
  return { api, html: api.chat.map((c) => c.text), notes: api.handout('ADAM - Help').get('notes') };
}

test('right to left: every card, line and error in Hebrew runs right to left', () => {
  const { html } = messagesIn('he');
  assert.ok(html.length >= 25, String(html.length));
  for (const text of html) {
    assert.ok(boxStyle(text).endsWith(RTL), text.slice(0, 300));
  }
});

test('right to left: values sit on the left, opposite their labels', () => {
  const api = game({ state: { ADAM: { settings: { language: 'he' } } } });
  const tok = api.token('Hero');
  for (const command of ['!adam --menu', '!adam --config']) {
    api.command(command, [tok]);
    const { text } = api.chat.at(-1);
    assert.match(text, /<td style="[^"]*text-align:left;/, command);
    assert.doesNotMatch(text, /<td style="[^"]*text-align:right/, command);
  }
});

test('right to left: west stays on the left of the compass', () => {
  const api = game({ state: { ADAM: { settings: { language: 'he' } } } });
  api.command('!adam --menu', [api.token('Hero')]);
  const compasses = api.chat.at(-1).text.match(/<table style="[^"]*;direction:ltr">/g) || [];
  assert.equal(compasses.length, 2);
});

test('right to left: commands and names in the text stay left to right', () => {
  const api = game({ state: { ADAM: { settings: { language: 'he' } } } });
  const last = (command, selected = [], player = 'gm1') => {
    api.command(command, selected, player);
    return api.chat.at(-1).text;
  };
  assert.match(last('!adam --dance'), new RegExp(`<code style="[^"]*;${LTR}">!adam --help</code>`));
  const list = new RegExp(`<span style="${LTR}">af - Afrikaans .*Ukrainian [^<]*</span>`);
  api.command('!adam --config language xx');
  assert.ok(api.chat.some((c) => list.test(c.text)));
  const menu = last('!adam --menu', [api.token('Hero')]);
  assert.ok(menu.includes(`<span style="${LTR}">A.D.A.M.</span>`));
  assert.match(menu, /href="!adam --move nw"/);
  api.command('!adam --config profile-creation-mode gm-approved');
  const n = api.chat.length;
  api.command('!adam --profile draft wolf Wolf', [], 'p1');
  const hint = `<span style="${LTR}">!adam --profile approve &lt;id&gt;</span>`;
  assert.ok(
    api.chat.slice(n).some((c) => c.text.includes(hint)),
    'a command is kept in one piece'
  );
});

test('right to left: no markup is put inside a tag', () => {
  const { html, notes } = messagesIn('he');
  for (const text of [...html, notes]) {
    assert.doesNotMatch(text, /="[^"<>]*</, text.slice(0, 200));
  }
});

test('right to left: the English easter eggs run left to right', () => {
  const api = game({ random: 0.01, state: { ADAM: { settings: { language: 'he' } } } });
  const tok = api.token('Hero', { left: 315, top: 315 });
  api.command('!adam --move w', [tok]);
  for (const command of ['!adam --move w', '!simon dance', '!adam --version']) {
    api.command(command, [tok]);
    assert.doesNotMatch(api.chat.at(-1).text, /direction:/, command);
  }
});

test('right to left: the command reference is translated, with its commands left to right', () => {
  const api = game({ state: { ADAM: { settings: { language: 'he' } } } });
  api.command('!adam --help');
  const help = api.chat.at(-1).text;
  const notes = api.handout('ADAM - Help').get('notes');
  for (const html of [help, notes]) {
    assert.doesNotMatch(html, /direction:ltr;text-align:left">/);
    assert.doesNotMatch(html, /Move the selected token one step/);
  }
  assert.ok(help.includes(`<span style="${LTR}">!adam --move &lt;direction&gt;</span>`));
  assert.match(notes, new RegExp(`<span style="[^"]*${LTR}">!adam --move &lt;direction&gt;<`));
});

test('right to left: the Help handout turns its headings and keeps commands as they are', () => {
  const { notes } = messagesIn('he');
  assert.ok(boxStyle(notes).endsWith(RTL));
  assert.match(notes, /<th style="[^"]*text-align:right;/);
  assert.match(notes, /unicode-bidi:embed[^>]*>!adam --config grid-size/);
  assert.ok(notes.includes(`<span style="${LTR}">Chinese (Traditional)</span>`));
});

test('right to left: other languages get no direction at all', () => {
  for (const language of ['en-US', 'fr', 'ja']) {
    const { html, notes } = messagesIn(language);
    for (const text of [...html, notes]) {
      assert.doesNotMatch(text, /[^-]direction:|unicode-bidi/, language);
    }
  }
});

// Buttons

test('buttons: an empty grid is nothing, and short rows keep the columns', () => {
  const b = button('Go', '!adam --menu');
  assert.equal(buildButtonGrid([]), '');
  assert.equal(buildButtonGrid([null, undefined]), '');
  assert.match(buildButtonGrid([b, b, b]), /colspan="?2/, 'one left over takes the row');
  const html = buildButtonGrid([b, b, b, b, b], 3);
  assert.equal((html.match(/<td style="width:33\.33%;border:none"><\/td>/g) || []).length, 1);
});

test('buttons: a grid is as tall as its longest label needs', () => {
  const height = (label) => {
    const html = buildButtonGrid([button(label, '!adam --menu'), button('Go', '!adam --menu')]);
    return Number(/height:([\d.]+)em/.exec(html)[1]);
  };
  const one = height('Go');
  assert.equal(height('Settings'), one);
  assert.ok(height('A label of several words that has to wrap') > one);
  assert.ok(height('Donaudampfschifffahrtsgesellschaft') > one, 'a word longer than a line');
  assert.ok(height('Go Donaudampfschifffahrtsgesellschaft') > one, 'and after another word');
  assert.equal(height('settingsettin'), one);
  assert.ok(height('設定を表示する設定を表示す') > one, 'CJK characters are wider');
});

// Parsing

test('flag values can be quoted, and a missing or wrong one is reported', () => {
  assert.equal(parseFreeStringFlag('--move "north east"', /--move/).value, 'north east');
  assert.equal(parseFreeStringFlag("--move 'n'", /--move/).value, 'n');
  assert.equal(parseFreeStringFlag('--move', /--move/).found, false);
  assert.deepEqual(parseBooleanFlag('--x YES', /--x/), { found: true, valid: true, value: true });
  assert.deepEqual(parseBooleanFlag('--x 0', /--x/), { found: true, valid: true, value: false });
  assert.equal(parseBooleanFlag('--x maybe', /--x/).valid, false);
  assert.equal(parseBooleanFlag('', /--x/).found, false);
  assert.deepEqual(parseIntegerFlag('--x 5', /--x/, 1, 5), { found: true, valid: true, value: 5 });
  assert.equal(parseIntegerFlag('--x 6', /--x/, 1, 5).valid, false);
  assert.equal(parseIntegerFlag('--x y', /--x/, 1, 5).found, false);
});

// Upkeep and damaged data

test("upkeep: only a token's last six moves are kept, so saved data does not grow", () => {
  const api = game();
  const tok = api.token('Hero', { left: 315, top: 315 });
  for (const direction of ['n', 'n', 'e', 'e', 's', 's', 'w', 'nw']) {
    api.command(`!adam --move ${direction}`, [tok]);
  }
  assert.equal(
    JSON.stringify(api.adam().tokenStates[tok.id].moveHistory),
    JSON.stringify(['e', 'e', 's', 's', 'w', 'nw'])
  );
});

test('upkeep: ADAM still works when Roll20 does not make the Help handout', () => {
  const api = createSandbox();
  const { createObj } = api.sandbox;
  api.sandbox.createObj = (type, attrs) =>
    type === 'handout' ? undefined : createObj(type, attrs);
  api.ready();
  const tok = api.token('Hero', { left: 315, top: 315 });
  assert.doesNotMatch(say(api, '!adam --config'), /journal\.roll20\.net/, 'no dead Help button');
  api.command('!adam --move e', [tok]);
  assert.equal(tok.get('left'), 385);
});

test('upkeep: a token deleted while selected gets an error, not a crash', () => {
  const api = game();
  const tok = api.token('Hero');
  tok.remove();
  for (const command of ['--move n', '--face n', '--state dash', '--profile show']) {
    assert.match(say(api, `!adam ${command}`, [tok]), /token/i, command);
  }
  assert.equal(JSON.stringify(api.adam().tokenStates), '{}');
});

test('upkeep: a token whose profile was deleted or is damaged still moves', () => {
  const api = game({ state: { ADAM: { profiles: { odd: { name: 'Odd' } } } } });
  const tok = api.token('Hero', { left: 315, top: 315, currentSide: 1 });
  for (const id of ['gone', 'odd']) {
    api.adam().tokenProfiles[tok.id] = id;
    const left = tok.get('left');
    api.command('!adam --move e', [tok]);
    assert.equal(tok.get('left'), left + 70, id);
    assert.equal(tok.get('currentSide'), 1, id);
  }
});

test('upkeep: a saved language ADAM does not know falls back to English', () => {
  const api = game({ state: { ADAM: { settings: { language: 'tlh' } } } });
  assert.match(say(api, '!adam --config'), /Grid Size/);
  assert.match(api.handout('ADAM - Help').get('notes'), /Languages/);
});

/** Starts a game whose saved ADAM data is the given values. */
const saved = (ADAM) => game({ state: { ADAM } });

test('damaged data: a grid size or move distance that is no use becomes the default', () => {
  for (const bad of ['abc', '70', null, -70, 0, 1e308, {}, [], true]) {
    for (const key of ['gridSize', 'moveDistance']) {
      const api = saved({ settings: { [key]: bad } });
      const tok = api.token('Hero', { left: 315, top: 315 });
      const why = `${key} ${JSON.stringify(bad)}`;
      api.command('!adam --move e', [tok]);
      assert.equal(tok.get('left'), 385, why);
      assert.equal(tok.get('top'), 315, why);
      assert.equal(api.adam().settings[key], key === 'gridSize' ? 70 : 1, why);
      assert.match(say(api, '!adam --config'), /70px per square.*1 square\(s\) — 70px/, why);
    }
  }
});

test('damaged data: a grid size spoilt during the game is caught too, and logged once', () => {
  const api = game();
  const tok = api.token('Hero', { left: 315, top: 315 });
  api.adam().settings.gridSize = 'abc';
  api.command('!adam --move e', [tok]);
  api.command('!adam --move e', [tok]);
  assert.equal(tok.get('left'), 455);
  assert.deepEqual(
    api.logs.filter((l) => l.includes('gridSize')),
    ['ADAM: the saved setting gridSize = "abc" is not usable; using 70']
  );
});

test('damaged data: settings that are fine are kept beside one that is not', () => {
  const settings = { gridSize: 'abc', moveDistance: 3, autoFace: false, language: 'fr' };
  const now = saved({ settings }).adam().settings;
  assert.equal(now.gridSize, 70);
  assert.equal(now.moveDistance, 3);
  assert.equal(now.autoFace, false);
  assert.equal(now.language, 'fr');
});

test('damaged data: a profile creation mode that makes no sense never lets players in', () => {
  const api = saved({ settings: { profileCreationMode: 'nonsense' } });
  api.command('!adam --profile create wolf Wolf', [], 'p1');
  assert.equal(JSON.stringify(api.adam().profiles), '{}');
});

test('damaged data: profiles and drafts that cannot be read are skipped and kept', () => {
  const bad = { a: null, b: 'text', c: 5, d: [1], e: true };
  const api = saved({
    profiles: { ...bad, wolf: { displayName: 'Wolf', states: {} } },
    profileDrafts: { ...bad, bear: { displayName: 'Bear', submittedBy: 'p1' } },
  });
  const tok = api.token('Hero');
  assert.match(say(api, '!adam --profile list'), /wolf<\/strong> — Wolf/);
  assert.match(say(api, '!adam --profile review'), /bear<\/strong> — Bear/);
  for (const id of Object.keys(bad)) {
    const lists = say(api, '!adam --profile list') + say(api, '!adam --profile review');
    assert.ok(!lists.includes(`<strong>${id}<`), id);
    for (const command of [
      `rename ${id} New`,
      `edit-side ${id} idle south 1`,
      `assign ${id}`,
      `delete ${id}`,
      `approve ${id}`,
      `reject ${id}`,
    ]) {
      const reply = say(api, `!adam --profile ${command}`, [tok]);
      assert.match(reply, /does not exist|not found|no .*draft/i, command);
    }
  }
  const kept = ({ a, b, c, d, e }) => JSON.stringify({ a, b, c, d, e });
  assert.equal(kept(api.adam().profiles), JSON.stringify(bad));
  assert.equal(kept(api.adam().profileDrafts), JSON.stringify(bad));
});

test('damaged data: a new profile or draft sets aside the unreadable one it replaces', () => {
  const api = saved({
    settings: { profileCreationMode: 'gm-approved' },
    profiles: { wolf: 'old wolf', fox: null },
    profileDrafts: { bear: ['old bear'] },
  });
  api.command('!adam --profile create wolf Wolf');
  api.command('!adam --profile create fox Fox');
  api.command('!adam --profile draft bear Bear', [], 'p1');
  assert.equal(api.adam().profiles.wolf.displayName, 'Wolf');
  assert.equal(api.adam().profiles.fox.displayName, 'Fox');
  assert.equal(api.adam().profileDrafts.bear.displayName, 'Bear');
  assert.equal(
    JSON.stringify(api.adam().damaged),
    JSON.stringify({ 'profiles.wolf': 'old wolf', 'profileDrafts.bear': ['old bear'] })
  );
});

test('damaged data: a whole part that cannot be read is set aside, and ADAM starts', () => {
  const parts = [
    'settings',
    'notices',
    'tokenStates',
    'profiles',
    'tokenProfiles',
    'profileDrafts',
    'playerStats',
  ];
  for (const part of parts) {
    for (const bad of ['text', 5, ['x'], true]) {
      const api = saved({ [part]: bad });
      const tok = api.token('Hero', { left: 315, top: 315 });
      api.command('!adam --move e', [tok]);
      api.command('!adam --move e');
      api.command('!adam --profile create wolf Wolf');
      assert.equal(tok.get('left'), 385, part);
      assert.equal(api.adam().profiles.wolf.displayName, 'Wolf', part);
      assert.equal(JSON.stringify(api.adam().damaged), JSON.stringify({ [part]: bad }));
    }
  }
  const api = game({ state: { ADAM: 'text' } });
  assert.match(say(api, '!adam --config'), /Grid Size/);
  assert.equal(api.adam().damaged.ADAM, 'text');
});

test('damaged data: sides can be set again in a profile whose states are spoilt', () => {
  for (const states of ['text', null, 5, { idle: 5 }, { idle: 'text' }, { idle: null }]) {
    const api = saved({ profiles: { wolf: { displayName: 'Wolf', states } } });
    const tok = api.token('Hero');
    api.command('!adam --profile assign wolf', [tok]);
    assert.match(say(api, '!adam --profile show', [tok]), /Wolf/);
    api.command('!adam --state idle', [tok]);
    assert.equal(tok.get('currentSide'), 0);
    api.command('!adam --profile edit-side wolf idle south 3');
    api.command('!adam --state idle', [tok]);
    assert.equal(tok.get('currentSide'), 2, JSON.stringify(states));
  }
});

test('damaged data: a token with a spoilt state, history or profile still works', () => {
  const fields = { moveHistory: 5, currentDirection: 5, currentState: 'x', sneakCount: 'x' };
  for (const bad of ['text', 5, ['x'], null, fields]) {
    const api = game();
    const tok = api.token('Hero', { left: 315, top: 315 });
    api.adam().tokenStates[tok.id] = bad;
    api.adam().tokenProfiles[tok.id] = typeof bad === 'string' ? '' : bad;
    const why = JSON.stringify(bad);
    assert.match(say(api, '!adam --menu', [tok]), /Idle.*No profile/, why);
    api.command('!adam --move e', [tok]);
    api.command('!adam --state sneak', [tok]);
    assert.equal(tok.get('left'), 385, why);
    const { currentState, currentDirection, moveHistory, sneakCount, helpCount } =
      api.adam().tokenStates[tok.id];
    assert.equal(
      JSON.stringify([currentState, currentDirection, moveHistory, sneakCount, helpCount]),
      JSON.stringify(['sneak', 'e', ['e'], 1, 0]),
      why
    );
  }
});

test('damaged data: the count of commands with no token starts again', () => {
  for (const bad of ['text', 5, [], null, {}, { noTokenCount: 'x' }]) {
    const api = saved({ playerStats: { gm1: bad } });
    assert.match(say(api, '!adam --move e'), /No token selected/);
    assert.equal(api.adam().playerStats.gm1.noTokenCount, 1);
  }
});

test('damaged data: odd owners and spoilt One-Click notes do no harm', () => {
  const api = game({
    state: {
      ADAM: {
        settings: {},
        notices: { installed: true, useroptions: 'text' },
        profiles: { wolf: { displayName: 5, ownerId: 5 } },
        profileDrafts: { bear: { displayName: 5, submittedBy: {} } },
      },
    },
    globalconfig: { adam: { 'grid-size': '50' } },
  });
  assert.equal(api.adam().settings.gridSize, 50);
  const tok = api.token('Hero');
  api.command('!adam --profile assign wolf', [tok]);
  const shown = [
    say(api, '!adam --profile show', [tok]),
    say(api, '!adam --profile list'),
    say(api, '!adam --profile review'),
    say(api, '!adam --menu', [tok]),
  ].join('\n');
  assert.match(shown, /wolf/);
  assert.match(shown, /bear<\/strong> — bear <em>\(submitted by: \?\)/);
  assert.doesNotMatch(shown, /object Object|Owner/);
});

test('damaged data: the log names the profiles and drafts that were skipped', () => {
  const api = saved({
    profiles: { a: null, wolf: { displayName: 'Wolf' }, b: 'text' },
    profileDrafts: { c: [] },
  });
  assert.deepEqual(
    api.logs.filter((l) => l.includes('skipped')),
    [
      'ADAM: skipped unreadable profiles a, b; they are left in state.ADAM.profiles',
      'ADAM: skipped unreadable profileDrafts c; they are left in state.ADAM.profileDrafts',
    ]
  );
});
