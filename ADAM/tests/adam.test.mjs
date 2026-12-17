import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSandbox } from './roll20-stub.mjs';

/**
 * Starts a game with ADAM loaded and ready.
 *
 * @param {object} [options] Sandbox options.
 * @returns {object} Sandbox controls.
 */
function game(options) {
  const api = createSandbox(options);
  api.ready();
  return api;
}

test('ready sets up state and registers the chat handlers', () => {
  const api = game();
  assert.ok(api.adam().settings);
  assert.equal(api.adam().settings.gridSize, 70);
  assert.ok(api.logs.some((l) => l.includes('ADAM v')));
});

test('move shifts the token one square and faces it', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --move e', [tok]);
  assert.equal(tok.get('left'), 175);
  assert.equal(tok.get('top'), 105);
  assert.equal(tok.get('rotation'), 90);
  api.command('!adam --move southwest', [tok]);
  assert.equal(tok.get('left'), 105);
  assert.equal(tok.get('top'), 175);
  assert.equal(tok.get('rotation'), -135);
});

test('move uses grid size and move distance, and auto-face can be turned off', () => {
  const api = game();
  const tok = api.token('Hero', { left: 300, top: 300 });
  api.command('!adam --config move-distance 2');
  api.command('!adam --config auto-face off');
  api.command('!adam --move n', [tok]);
  assert.equal(tok.get('top'), 160);
  assert.equal(tok.get('rotation'), 0);
  api.command('!adam --config grid-size 50');
  api.command('!adam --move w', [tok]);
  assert.equal(tok.get('left'), 200);
});

test('move with no token or a bad direction whispers an error', () => {
  const api = game();
  const tok = api.token('Hero');
  let n = api.chat.length;
  api.command('!adam --move n');
  assert.match(api.chatSince(n), /No token selected/);
  n = api.chat.length;
  api.command('!adam --move up', [tok]);
  assert.match(api.chatSince(n), /Unknown direction/);
  assert.equal(tok.get('top'), 105);
});

test('face rotates without moving', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --face se', [tok]);
  assert.equal(tok.get('rotation'), 135);
  assert.equal(tok.get('left'), 105);
  assert.equal(api.adam().tokenStates[tok.id].currentDirection, 'se');
});

test('state and action set the token state', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --state rage', [tok]);
  assert.equal(api.adam().tokenStates[tok.id].currentState, 'rage');
  api.command('!adam --action mage-hand', [tok]);
  assert.equal(api.adam().tokenStates[tok.id].currentState, 'spellcasting');
  const n = api.chat.length;
  api.command('!adam --state flying', [tok]);
  assert.match(api.chatSince(n), /Unknown state/);
});

test('players cannot change settings, the GM can', () => {
  const api = game();
  let n = api.chat.length;
  api.command('!adam --config humour off', [], 'p1');
  assert.match(api.chatSince(n), /restricted to the GM/);
  assert.equal(api.adam().settings.humour, true);
  api.command('!adam --config humour off');
  assert.equal(api.adam().settings.humour, false);
  n = api.chat.length;
  api.command('!adam --config', [], 'p1');
  assert.match(api.chatSince(n), /Grid Size/);
});

test('language can be changed and reset restores the defaults', () => {
  const api = game();
  api.command('!adam --config language fr');
  assert.equal(api.adam().settings.language, 'fr');
  api.command('!adam --config language xx');
  assert.equal(api.adam().settings.language, 'fr');
  api.command('!adam --config reset');
  assert.equal(api.adam().settings.language, 'en-US');
});

test('profiles: create, map sides, assign and switch sides on state and facing', () => {
  const api = game();
  const tok = api.token('Hero');
  api.command('!adam --profile create hero Hero Sprites');
  api.command('!adam --profile edit-side hero walk north 3');
  api.command('!adam --profile edit-side hero walk south 4');
  api.command('!adam --profile assign hero', [tok]);
  assert.equal(api.adam().tokenProfiles[tok.id], 'hero');
  api.command('!adam --state walk', [tok]);
  assert.equal(tok.get('currentSide'), 3);
  api.command('!adam --move n', [tok]);
  assert.equal(tok.get('currentSide'), 2);
  api.command('!adam --profile rename hero Big Hero');
  assert.equal(api.adam().profiles.hero.displayName, 'Big Hero');
  api.command('!adam --profile delete hero');
  assert.equal(api.adam().profiles.hero, undefined);
  assert.equal(api.adam().tokenProfiles[tok.id], undefined);
});

test('profiles: players need the right mode', () => {
  const api = game();
  let n = api.chat.length;
  api.command('!adam --profile create mine', [], 'p1');
  assert.match(api.chatSince(n), /restricted to the GM/);
  api.command('!adam --config profile-creation-mode all-users');
  api.command('!adam --profile create mine Mine', [], 'p1');
  assert.equal(api.adam().profiles.mine.ownerId, 'p1');
  n = api.chat.length;
  api.command('!adam --profile edit-side mine idle south 1', [], 'p2');
  assert.match(api.chatSince(n), /do not own/);
});

test('profiles: gm-approved drafts can be approved', () => {
  const api = game();
  api.command('!adam --config profile-creation-mode gm-approved');
  const n = api.chat.length;
  api.command('!adam --profile draft wolf Wolf', [], 'p1');
  assert.match(api.chatSince(n), /Profile Draft Pending/i);
  api.command('!adam --profile draft-side wolf idle south 2', [], 'p1');
  api.command('!adam --profile approve wolf');
  assert.equal(api.adam().profiles.wolf.ownerId, 'p1');
  assert.equal(api.adam().profiles.wolf.states.idle.south, 2);
});

test('simon says runs the command and adds the easter egg', () => {
  const api = game();
  const tok = api.token('Hero');
  const n = api.chat.length;
  api.command('!simon says move s', [tok]);
  assert.equal(tok.get('top'), 175);
  assert.match(api.chatSince(n), /don't call me Simon/);
  const m = api.chat.length;
  api.command('!simon move s', [tok]);
  assert.match(api.chatSince(m), /Simon says what\?/);
});

test('help, version and credits answer', () => {
  const api = game();
  let n = api.chat.length;
  api.command('!adam --help');
  assert.match(api.chatSince(n), /--move/);
  n = api.chat.length;
  api.command('!adam --version');
  assert.match(api.chatSince(n), /1\.0\.0/);
  n = api.chat.length;
  api.command('!adam --credits');
  assert.match(api.chatSince(n), /Simon/);
});

test('install-macro creates the shared macro once', () => {
  const api = game();
  api.command('!adam --install-macro');
  assert.equal(api.sandbox.findObjs({ _type: 'macro', name: 'ADAM-Menu' }).length, 1);
  const n = api.chat.length;
  api.command('!adam --install-macro');
  assert.match(api.chatSince(n), /already exists/);
});

test('menu shows the control deck', () => {
  const api = game();
  const tok = api.token('Hero');
  const n = api.chat.length;
  api.command('!adam --menu', [tok]);
  assert.match(api.chatSince(n), /!adam --move n/);
  assert.match(api.chatSince(n), /!adam --state idle/);
});

test('profile usage errors and unknown subcommands', () => {
  const api = game();
  let n = api.chat.length;
  api.command('!adam --profile');
  assert.match(api.chatSince(n), /Usage: <code[^>]*>!adam --profile/);
  n = api.chat.length;
  api.command('!adam --profile fly');
  assert.match(api.chatSince(n), /Unknown profile subcommand: <strong>fly/);
  n = api.chat.length;
  api.command('!adam --profile edit-side hero walk up 3');
  assert.match(api.chatSince(n), /edit-side &lt;profileId&gt;|edit-side <profileId>/);
  n = api.chat.length;
  api.command('!adam --profile edit-side nobody walk north 3');
  assert.match(api.chatSince(n), /not found/);
  n = api.chat.length;
  api.command('!adam --profile approve ghost');
  assert.match(api.chatSince(n), /No pending draft/);
});

test('invalid setting values are refused and others still apply', () => {
  const api = game();
  const n = api.chat.length;
  api.command('!adam --config grid-size 5');
  assert.match(api.chatSince(n), /between 10 and 1000/);
  assert.equal(api.adam().settings.gridSize, 70);
  api.command('!adam --config profile-creation-mode everyone');
  assert.equal(api.adam().settings.profileCreationMode, 'gm-only');
  const m = api.chat.length;
  api.command('!adam --reset-settings', [], 'p1');
  assert.match(api.chatSince(m), /restricted to the GM/);
});

test('simon says with an unknown command explains what to try', () => {
  const api = game();
  const n = api.chat.length;
  api.command('!simon says dance');
  assert.match(api.chatSince(n), /Simon doesn't know how to/);
  assert.doesNotMatch(api.chatSince(n), /don't call me Simon/);
});

test('simon says gives no easter egg when the command fails', () => {
  const api = game();
  const n = api.chat.length;
  api.command('!simon says move n');
  assert.match(api.chatSince(n), /No token selected/);
  assert.doesNotMatch(api.chatSince(n), /don't call me Simon/);
});

test('moves stop at the edge of the page', () => {
  const api = game();
  const tok = api.token('Hero', { left: 35, top: 665 });
  api.command('!adam --move sw', [tok]);
  assert.equal(tok.get('left'), 35);
  assert.equal(tok.get('top'), 665);
  api.command('!adam --move ne', [tok]);
  assert.equal(tok.get('left'), 105);
  assert.equal(tok.get('top'), 595);
});

test('profile show names the owner', () => {
  const api = game();
  const tok = api.token('Hero', { controlledby: 'p1' });
  api.command('!adam --config profile-creation-mode all-users');
  api.command('!adam --profile create mine Mine', [], 'p1');
  api.command('!adam --profile assign mine', [tok], 'p1');
  const n = api.chat.length;
  api.command('!adam --profile show', [tok], 'p1');
  assert.match(api.chatSince(n), /Player One/);
});

test('One-Click useroptions are applied once, and later chat changes stick', () => {
  const globalconfig = {
    adam: { 'grid-size': '50', 'move-distance': '2', 'auto-face': 'off', language: 'de' },
  };
  const state = {};
  let api = createSandbox({ state, globalconfig });
  api.ready();
  assert.equal(api.adam().settings.gridSize, 50);
  assert.equal(api.adam().settings.moveDistance, 2);
  assert.equal(api.adam().settings.autoFace, false);
  assert.equal(api.adam().settings.language, 'de');
  api.command('!adam --config grid-size 80');
  api = createSandbox({ state, globalconfig });
  api.ready();
  assert.equal(api.adam().settings.gridSize, 80);
});

test('One-Click values that are not valid are skipped', () => {
  const api = createSandbox({ globalconfig: { adam: { 'grid-size': 'huge', humour: 'off' } } });
  api.ready();
  assert.equal(api.adam().settings.gridSize, 70);
  assert.equal(api.adam().settings.humour, false);
  assert.ok(api.logs.some((l) => l.includes('ignored One-Click option grid-size')));
});

/**
 * Returns the opening tag of a chat message or handout, after any whisper prefix.
 *
 * @param {string} html Message text.
 * @returns {string} First tag.
 */
function firstTag(html) {
  const body = html.replace(/^\/w (?:gm|"[^"]*") /, '');
  return body.slice(0, body.indexOf('>') + 1);
}

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const api = game();
  const tok = api.token('Hero', { controlledby: 'p1' });
  const commands = [
    ['!adam --help'],
    ['!adam --version'],
    ['!adam --credits'],
    ['!adam --menu', [tok]],
    ['!adam --menu'],
    ['!adam --move n', [tok]],
    ['!adam --move w', [tok]],
    ['!adam --move w', [tok]],
    ['!adam --face e', [tok]],
    ['!adam --state rage', [tok]],
    ['!adam --state rage', [tok]],
    ['!adam --action dash', [tok]],
    ['!adam --config'],
    ['!adam --config humour on'],
    ['!adam --config grid-size 2'],
    ['!adam --config', [], 'p1'],
    ['!adam --profile list'],
    ['!adam --profile create hero Hero'],
    ['!adam --profile list'],
    ['!adam --profile assign hero', [tok]],
    ['!adam --profile show', [tok]],
    ['!adam --config profile-creation-mode gm-approved'],
    ['!adam --profile draft wolf Wolf', [], 'p1'],
    ['!adam --profile review'],
    ['!adam --install-macro'],
    ['!adam --bogus'],
    ['!simon says move s', [tok]],
    ['!simon dance'],
    ['!adam --config language fr'],
    ['!adam --menu', [tok]],
  ];
  for (const [content, selected = [], player = 'gm1'] of commands) {
    api.command(content, selected, player);
  }
  const outputs = [
    ...api.chat.map((c) => c.text),
    ...[...api.objects.values()]
      .filter((o) => o.attrs._type === 'handout')
      .map((o) => o.attrs.notes),
  ];
  assert.ok(outputs.length > 30);
  for (const html of outputs) {
    const tag = firstTag(html);
    assert.match(tag, /^<(div|table)\b/, html.slice(0, 120));
    assert.match(tag, /background/, tag);
    assert.match(tag, /[;"]color:/, tag);
  }
});

test('whispers are not archived', () => {
  const api = game();
  api.command('!adam --help');
  assert.ok(api.chat.every((c) => c.options?.noarchive === true));
});

test('the GM-only Help handout is made with the journal icon and language buttons', () => {
  const api = game();
  const handout = api.handout('ADAM - Help');
  assert.ok(handout);
  assert.equal(handout.get('inplayerjournals'), '');
  assert.match(handout.get('avatar'), /506991601\/5Okp4ynzErAVOyNL9QPlSg\/thumb\.webp/);
  const notes = handout.get('notes');
  assert.match(notes, /!adam --move &lt;direction&gt;/);
  assert.match(notes, /href="!adam --config language fr"/);
  assert.match(notes, /twemoji/);
  assert.doesNotMatch(notes, /<img[^>]*thumb\.webp/);
});

test('switching language rebuilds the Help handout and moves the highlight', () => {
  const api = game();
  const before = api.handout('ADAM - Help').get('notes');
  api.command('!adam --config language de');
  const after = api.handout('ADAM - Help').get('notes');
  assert.notEqual(before, after);
  const deButton = /<a href="!adam --config language de" style="([^"]*)"/.exec(after)[1];
  const enButton = /<a href="!adam --config language en-US" style="([^"]*)"/.exec(after)[1];
  assert.match(deButton, /font-weight:bold/);
  assert.doesNotMatch(enButton, /font-weight:bold/);
  assert.equal(api.sandbox.findObjs({ _type: 'handout', name: 'ADAM - Help' }).length, 1);
});

test('first install whispers the welcome card; later starts are quiet unless the setting is on', () => {
  const state = {};
  let api = createSandbox({ state });
  api.ready();
  assert.match(api.allChat(), /Welcome to A\.D\.A\.M\./);
  assert.match(api.allChat(), /Show the ready message at load/);
  assert.match(api.allChat(), /http:\/\/journal\.roll20\.net\/handout\//);

  api = createSandbox({ state });
  api.ready();
  assert.equal(api.chat.length, 0);

  api.command('!adam --config show-ready-message on');
  assert.equal(api.adam().settings.showReadyMessage, true);
  api = createSandbox({ state });
  api.ready();
  assert.match(api.allChat(), /A\.D\.A\.M\. 1\.0\.0<\/strong> is ready/);
  assert.match(api.allChat(), /!adam --config show-ready-message off/);

  api.command('!adam --config show-ready-message off');
  api = createSandbox({ state });
  api.ready();
  assert.equal(api.chat.length, 0);
});

test('a game that already had ADAM settings gets no welcome card', () => {
  const api = createSandbox({ state: { ADAM: { settings: { gridSize: 70 } } } });
  api.ready();
  assert.doesNotMatch(api.allChat(), /Welcome/);
  assert.equal(api.adam().notices.installed, true);
});

test('an unticked One-Click checkbox turns the ready message off', () => {
  const state = {};
  let api = createSandbox({ state, globalconfig: { adam: { 'show-ready-message': 'true' } } });
  api.ready();
  assert.equal(api.adam().settings.showReadyMessage, true);
  api = createSandbox({ state, globalconfig: { adam: { 'show-ready-message': '' } } });
  api.ready();
  assert.equal(api.adam().settings.showReadyMessage, false);
});

test('the settings card gives the GM switch buttons and players plain values', () => {
  const api = game();
  let n = api.chat.length;
  api.command('!adam --config');
  assert.match(api.chatSince(n), /href="!adam --config humour off"/);
  assert.match(api.chatSince(n), /href="!adam --config show-ready-message on"/);
  n = api.chat.length;
  api.command('!adam --config', [], 'p1');
  assert.doesNotMatch(api.chatSince(n), /href="!adam --config/);
});

test('the chat help gives the GM a button to the Help handout', () => {
  const api = game();
  let n = api.chat.length;
  api.command('!adam --help');
  assert.match(api.chatSince(n), /Open the Help handout/);
  n = api.chat.length;
  api.command('!adam --help', [], 'p1');
  assert.doesNotMatch(api.chatSince(n), /Open the Help handout/);
});

/**
 * Lists every button grid or column of rows in some HTML (an outer table with
 * 3px spacing) with, for each button, the style of the cell that holds it
 * and of the one-cell table cell that draws it.
 *
 * @param {string} html Chat or handout HTML.
 * @returns {Array<Array<{outer: string, inner: string}>>} For each grid, its buttons.
 */
function buttonTables(html) {
  return html
    .split(/<table style="[^"]*border-spacing:3px[^"]*">/)
    .slice(1)
    .map((part) =>
      [
        ...part.matchAll(
          /<td(?: colspan="\d+")? style="([^"]*)"><table style="[^"]*"><tr><td style="([^"]*)"><a /g
        ),
      ].map((m) => ({ outer: m[1], inner: m[2] }))
    );
}

test('buttons are the same size and line up in every card (cell-drawn, never cut short)', () => {
  const api = game();
  const tok = api.token('Hero');
  for (const cmd of ['!adam --config', '!adam --menu', '!adam --help']) {
    const n = api.chat.length;
    api.command(cmd, [tok]);
    const html = api.chatSince(n);
    assert.doesNotMatch(html, /…|text-overflow/, cmd);
    const grids = buttonTables(html);
    // Every link in the card is drawn by its own one-cell table.
    assert.equal((html.match(/<a /g) || []).length, grids.flat().length, cmd);
    for (const cells of grids.filter((c) => c.length > 0)) {
      const heights = new Set(cells.map((c) => /height:([\d.]+em)/.exec(c.inner)?.[1]));
      assert.equal(heights.size, 1, `${cmd}: one height per grid`);
      assert.ok(!heights.has(undefined), cmd);
      const widths = new Set(cells.map((c) => /width:([^;]+)/.exec(c.outer)?.[1]).filter(Boolean));
      assert.ok(widths.size <= 1, `${cmd}: one width per grid`);
      assert.ok(
        cells.every((c) => c.outer.includes('border:none')),
        `${cmd}: no handout frame`
      );
    }
  }

  // Settings: every switch sits in the one fixed-width column at the right.
  const n = api.chat.length;
  api.command('!adam --config');
  const settings = buttonTables(api.chatSince(n))[0];
  assert.equal(settings.length, 3);
  assert.ok(settings.every((c) => c.outer.includes('width:120px')));

  // Help handout: every language button has the same fixed width and border.
  const notes = api.handout('ADAM - Help').get('notes');
  const localeStyles = [...notes.matchAll(/<a href="[^"]*" style="([^"]*)"/g)]
    .map((m) => m[1])
    .filter((s) => s.includes('width:6em'));
  assert.equal(localeStyles.length, 24);
  assert.ok(localeStyles.every((s) => /border:1px solid/.test(s)));
});

test('the menu gives every state a one-line button, so no label breaks mid-word', () => {
  const api = game();
  const tok = api.token('Hero');
  const n = api.chat.length;
  api.command('!adam --menu', [tok]);
  const html = api.chatSince(n);
  // One line is 1.35 x 0.9 + 0.45 = 1.67em; "Spellcast" broke in two at four columns.
  assert.match(html, /<td style="[^"]*height:1\.67em[^"]*"><a [^>]*>Spellcast<\/a>/);
  assert.match(html, /width:50\.00%[^"]*"><table[^>]*><tr><td[^>]*><a [^>]*--state idle/);
});
