import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSandbox, decode } from './roll20-stub.mjs';
import { button, buildButtonGrid, buildButtonRows, buttonLines } from '../src/buttons.js';
import { HANDOUT_ICON, HANDOUT_ICON_PATH } from '../src/constants.js';
import { cleanId, cleanTitle, tag } from '../src/marker.js';

const HELP = 'ModPanel - Help';

// The extension's own marker pattern (extension/content.js), run on the
// span's text as the browser decodes it.
const MARK_RE = /^MODPANEL\|([^|]+)\|([^|]*)(?:\|(.*))?$/;

/** A started game. */
function game(options = {}) {
  const g = createSandbox(options);
  g.ready();
  return g;
}

/**
 * Reads the Mod Panel markers of chat messages, as the extension would.
 *
 * @param {Array<{text: string}>} messages Chat messages.
 * @returns {Array<{mod: string, key: string, title: string}|null>} Marker per message.
 */
function markers(messages) {
  return messages.map(({ text }) => {
    const m = /<span style="display:none">([^<]*)<\/span>/.exec(text);
    if (!m) {
      return null;
    }
    const parsed = MARK_RE.exec(decode(m[1]).trim());
    return parsed ? { mod: parsed[1], key: parsed[2], title: parsed[3] ?? '' } : null;
  });
}

const RAW_KEY =
  /\b(titles|welcome|ready|menu|test|buttons|values|settings|help|journal|errors|handout)\.[a-zA-Z_]+/;

test('tag() builds the marker span the extension reads', () => {
  assert.equal(
    tag('mymod', 'turn-prompt', 'Turn prompt'),
    '<span style="display:none">MODPANEL|mymod|turn-prompt|Turn prompt</span>'
  );
  assert.equal(tag('mymod'), '<span style="display:none">MODPANEL|mymod||</span>');
});

test('tag() keeps mod and key to letters, digits, - and _', () => {
  assert.equal(cleanId('My Mod!/<b>'), 'MyModb');
  assert.equal(cleanId('a|b|c'), 'abc');
  assert.equal(cleanId('ünï-cødé_1'), 'n-cd_1');
  assert.equal(cleanId(null), '');
  assert.equal(cleanId('x'.repeat(5000)).length, 40);
  // No mod id left: no marker, so the card simply stays in chat.
  assert.equal(tag('!!!', 'key', 'Title'), '');
  assert.equal(tag('', 'key', 'Title'), '');
});

test('tag() makes the title safe: no |, escaped HTML, no inline rolls, links or italics', () => {
  const span = tag('m', 'k', 'A|B <b>"x"</b> [[1d20]] [x](y) *it* & co');
  assert.doesNotMatch(span, /\[|\]|\*|<b>/);
  const text = decode(/>([^<]*)<\/span>$/.exec(span)[1])
    .replaceAll('&#91;', '[')
    .replaceAll('&#93;', ']')
    .replaceAll('&#42;', '*');
  const m = MARK_RE.exec(text);
  assert.ok(m, text);
  assert.equal(m[3], 'A B <b>"x"</b> [[1d20]] [x](y) *it* & co');
  assert.equal(cleanTitle('one\ntwo\t three'), 'one two three');
  assert.equal(cleanTitle('t'.repeat(500)).length, 80);
  assert.equal(cleanTitle(undefined), '');
});

test('globalThis.ModPanel is a frozen API, there before any ready handler', () => {
  const g = createSandbox();
  const api = g.sandbox.ModPanel;
  assert.ok(api, 'published at load');
  assert.ok(Object.isFrozen(api));
  assert.match(api.version, /^\d+\.\d+\.\d+/);
  assert.equal(api.MARKER_PREFIX, 'MODPANEL');
  assert.equal(
    api.tag('other-mod', 'step', 'Step <1>'),
    '<span style="display:none">MODPANEL|other-mod|step|Step &lt;1&gt;</span>'
  );
});

test("the GM's menu and settings cards carry ModPanel's own keyed markers", () => {
  const g = game();
  const before = g.chat.length;
  g.command('!modpanel');
  g.command('!modpanel menu');
  g.command('!modpanel set');
  g.command('!modpanel help');
  const found = markers(g.chat.slice(before));
  assert.deepEqual(
    found.map((m) => `${m.mod}/${m.key}/${m.title}`),
    [
      'modpanel/menu/ModPanel',
      'modpanel/menu/ModPanel',
      'modpanel/settings/ModPanel Settings',
      'modpanel/help/ModPanel Commands',
    ]
  );
  assert.ok(g.chat.slice(before).every((c) => c.options.noarchive === true));
  assert.match(g.chat.at(-1).text, /href="http:\/\/journal\.roll20\.net\/handout\//);
});

test('every wizard card shares the key "wizard", so each step replaces the last', () => {
  const g = game();
  const before = g.chat.length;
  g.command('!modpanel test wizard 1');
  g.command('!modpanel test wizard 2');
  g.command('!modpanel test wizard 3');
  g.command('!modpanel test wizard 4');
  g.command('!modpanel test cancel');
  const sent = g.chat.slice(before);
  assert.deepEqual(
    markers(sent).map((m) => `${m.mod}/${m.key}/${m.title}`),
    Array(5).fill('modpanel/wizard/Set-up wizard')
  );
  const out = decode(sent.map((c) => c.text).join('\n'));
  assert.match(out, /Step 1 of 3: pick a size\./);
  assert.match(out, /href="!modpanel test wizard 2"[^>]*>Small</);
  assert.match(out, /href="!modpanel test wizard 3"[^>]*>Red</);
  assert.match(out, /href="!modpanel test wizard 4"[^>]*>Confirm</);
  assert.match(out, /href="!modpanel test cancel"[^>]*>Cancel</);
  assert.match(out, /<strong>Done\.<\/strong>/);
  assert.match(out, /Cancelled\./);
});

test('status refreshes in place, notes stack, plain whispers are unmarked and archived, public is never marked', () => {
  const g = game();
  const before = g.chat.length;
  g.command('!modpanel test status');
  g.command('!modpanel test status');
  g.command('!modpanel test note');
  g.command('!modpanel test note');
  g.command('!modpanel test plain');
  g.command('!modpanel test public');
  const sent = g.chat.slice(before);
  const found = markers(sent);
  assert.deepEqual(found.slice(0, 4), [
    { mod: 'modpanel', key: 'status', title: 'Party status' },
    { mod: 'modpanel', key: 'status', title: 'Party status' },
    { mod: 'modpanel', key: '', title: 'Note' },
    { mod: 'modpanel', key: '', title: 'Note' },
  ]);
  assert.match(decode(sent[1].text), /refreshed 2 times/);
  assert.match(decode(sent[3].text), /Note 2:/);
  // Two plain whispers from a second sender, unmarked and kept in the archive.
  for (const plain of sent.slice(4, 6)) {
    assert.equal(plain.who, 'ModPanel Test Sender');
    assert.match(plain.text, /^\/w gm </);
    assert.doesNotMatch(plain.text, /MODPANEL/);
    assert.notEqual(plain.options.noarchive, true);
  }
  // The public message: not a whisper, no marker.
  const pub = sent[6];
  assert.doesNotMatch(pub.text, /^\/w /);
  assert.doesNotMatch(pub.text, /MODPANEL/);
  assert.equal(sent.length, 7);
});

test('test cards go to whoever asked: /w gm for the GM, /w "name" for a player', () => {
  const g = game();
  let before = g.chat.length;
  g.command('!modpanel test note', 'gm1');
  assert.match(g.chat[before].text, /^\/w gm /);
  before = g.chat.length;
  g.command('!modpanel test note', 'p1');
  g.command('!modpanel test wizard 1', 'p1');
  g.command('!modpanel test plain', 'p1');
  for (const c of g.chat.slice(before)) {
    assert.match(c.text, /^\/w "Player One" /);
  }
  before = g.chat.length;
  g.command('!modpanel test', 'p2');
  assert.match(g.chat[before].text, /^\/w "Player Two" /);
  // A player's test menu has no Menu button (the GM menu is GM only).
  assert.doesNotMatch(g.chat[before].text, /href="!modpanel"/);
  before = g.chat.length;
  g.command('!modpanel test status', 'API');
  assert.match(g.chat[before].text, /^\/w gm /);
});

test('players get the test cards menu from !modpanel, and nothing else', () => {
  const g = game();
  let before = g.chat.length;
  g.command('!modpanel', 'p1');
  assert.deepEqual(markers(g.chat.slice(before))[0], {
    mod: 'modpanel',
    key: 'test',
    title: 'Mod Panel for Roll20 Test Cards',
  });
  before = g.chat.length;
  g.command('!modpanel set allowPlayerTest off', 'p1');
  g.command('!modpanel help', 'p1');
  const out = g.chatSince(before);
  assert.match(out, /^\/w "Player One" .*Only the GM can use that ModPanel command/);
  assert.equal(g.mpState().config.allowPlayerTest, true);
});

test('with allowPlayerTest off only the GM can send the test cards', () => {
  const g = game();
  g.command('!modpanel set allowPlayerTest off');
  assert.equal(g.mpState().config.allowPlayerTest, false);
  let before = g.chat.length;
  g.command('!modpanel test wizard 1', 'p1');
  g.command('!modpanel', 'p1');
  const out = g.chatSince(before);
  assert.equal(g.chat.length - before, 2);
  assert.match(out, /The GM has not allowed players to send the test cards/);
  assert.doesNotMatch(out, /Step 1 of 3/);
  before = g.chat.length;
  g.command('!modpanel test wizard 1');
  assert.match(g.chatSince(before), /^\/w gm .*Step 1 of 3/s);
  g.command('!modpanel set allowPlayerTest on');
  before = g.chat.length;
  g.command('!modpanel test wizard 1', 'p1');
  assert.match(g.chatSince(before), /^\/w "Player One" .*Step 1 of 3/s);
});

test('settings change, and a bad value is refused', () => {
  const g = game();
  g.command('!modpanel set language de');
  assert.equal(g.mpState().config.language, 'de');
  const before = g.chat.length;
  g.command('!modpanel set language xx');
  g.command('!modpanel set nosuch on');
  assert.equal(g.mpState().config.language, 'de');
  assert.equal(g.chat.length - before, 2);
  g.command('!modpanel set reset');
  assert.deepEqual(JSON.parse(JSON.stringify(g.mpState().config)), {
    language: 'en-US',
    allowPlayerTest: true,
    showReadyMessage: false,
  });
});

test('first install whispers the welcome card; later starts stay quiet by default', () => {
  const first = game();
  const welcome = first.allChat();
  assert.match(welcome, /^\/w gm .*ModPanel 1\.\d+\.\d+.*is installed/s);
  assert.match(welcome, /Show the ready message at load/);
  assert.match(welcome, /href="!modpanel test"/);
  assert.match(welcome, /href="http:\/\/journal\.roll20\.net\/handout\//);
  assert.equal(markers(first.chat)[0].key, 'ready');
  const again = createSandbox({ state: first.sandbox.state });
  again.ready();
  assert.equal(again.allChat(), '');
});

test('the ready card shows at load when the setting is on, and can turn itself off', () => {
  const first = game();
  first.command('!modpanel set showReadyMessage on');
  assert.equal(first.mpState().config.showReadyMessage, true);
  const again = createSandbox({ state: first.sandbox.state });
  again.ready();
  const out = again.allChat();
  assert.match(out, /is ready\./);
  assert.match(out, /href="!modpanel set showReadyMessage off"/);
  assert.match(out, /href="!modpanel set"/);
  again.command('!modpanel set showReadyMessage off');
  assert.equal(again.mpState().config.showReadyMessage, false);
});

test('One-Click checkboxes turn settings on, and an unticked box turns them off again', () => {
  const globalconfig = { modpanel: { showReadyMessage: 'true', allowPlayerTest: 'true' } };
  const g = createSandbox({ globals: { globalconfig } });
  g.ready();
  assert.equal(g.mpState().config.showReadyMessage, true);
  assert.equal(g.mpState().config.allowPlayerTest, true);
  globalconfig.modpanel = { showReadyMessage: '', allowPlayerTest: '', language: 'fr' };
  const again = createSandbox({ state: g.sandbox.state, globals: { globalconfig } });
  again.ready();
  assert.equal(again.mpState().config.showReadyMessage, false);
  assert.equal(again.mpState().config.allowPlayerTest, false);
  assert.equal(again.mpState().config.language, 'fr');
  // The Help handout follows a language set on the Mod's page.
  assert.match(
    again.handout(HELP).get('notes'),
    /<td style="background:#267f74[^"]*"><a href="!modpanel set language fr"/
  );
});

test('the Help handout is GM only and covers the extension, Mod authors and privacy', () => {
  const g = game();
  const handout = g.handout(HELP);
  assert.equal(handout.get('inplayerjournals') || '', '');
  const notes = decode(handout.get('notes'));
  assert.match(
    notes,
    /href="https:\/\/chromewebstore\.google\.com\/detail\/mod-panel-for-roll20\//
  );
  assert.match(notes, /href="https:\/\/microsoftedge\.microsoft\.com\/addons\/detail\/mod-panel/);
  assert.match(
    notes,
    /href="https:\/\/addons\.mozilla\.org\/firefox\/addon\/mod-panel-for-roll20\//
  );
  assert.match(notes, /Agree and start/);
  assert.doesNotMatch(notes, /unpacked|Developer mode|about:debugging/);
  assert.match(
    notes,
    /MODPANEL\|&lt;mod&gt;\|&lt;key&gt;\|&lt;title&gt;|MODPANEL\|<mod>\|<key>\|<title>/
  );
  assert.match(notes, /ModPanel\.tag\('mymod', 'turn-prompt', 'Turn prompt'\)/);
  assert.match(notes, /globalThis\.ModPanel\s+\? globalThis\.ModPanel\.tag\(mod, key, title\)/);
  assert.match(notes, /no more private than a whisper in chat/);
  assert.match(notes, /allowPlayerTest/);
});

test('the Help handout switches language from its Languages table', () => {
  const g = game();
  const notes = g.handout(HELP).get('notes');
  assert.match(notes, /<a href="!modpanel set language fr" style="[^"]*"><img[^>]*>fr<\/a>/);
  assert.match(notes, /<td style="background:#267f74[^"]*"><a href="!modpanel set language en-US"/);
  g.command('!modpanel set language fr');
  const fr = g.handout(HELP).get('notes');
  assert.match(fr, /<td style="background:#267f74[^"]*"><a href="!modpanel set language fr"/);
});

test('cards and the Help handout show no missing text, in every language', () => {
  const langs = ['en-US', 'af', 'ca', 'cs', 'da', 'de', 'el', 'es', 'fi', 'fr', 'he', 'hu', 'it'];
  langs.push('ja', 'ko', 'nl', 'pl', 'pt-BR', 'pt-PT', 'ru', 'sv', 'tr', 'uk', 'zh-TW');
  assert.equal(langs.length, 24);
  for (const lang of langs) {
    const g = game();
    g.command(`!modpanel set language ${lang}`);
    assert.equal(g.mpState().config.language, lang);
    g.command('!modpanel');
    g.command('!modpanel help');
    g.command('!modpanel test');
    g.command('!modpanel test wizard 1');
    g.command('!modpanel test wizard 4');
    g.command('!modpanel test cancel');
    g.command('!modpanel test status');
    g.command('!modpanel test note');
    g.command('!modpanel test plain');
    g.command('!modpanel test public');
    g.command('!modpanel nosuch');
    g.command('!modpanel set showReadyMessage on');
    const out = g.allChat().replaceAll('journal.roll20.net', '');
    assert.deepEqual(
      [...out.matchAll(new RegExp(RAW_KEY, 'g'))].map((m) => m[0]),
      [],
      lang
    );
    const notes = decode(g.handout(HELP).get('notes'));
    assert.deepEqual(
      [...notes.matchAll(new RegExp(RAW_KEY, 'g'))].map((m) => m[0]),
      [],
      lang
    );
    assert.doesNotMatch(out + notes, /\[\[|\]\]/, lang);
  }
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', () => {
  const g = game();
  g.command('!modpanel');
  g.command('!modpanel set');
  g.command('!modpanel help');
  g.command('!modpanel test');
  g.command('!modpanel test wizard 2');
  g.command('!modpanel test status');
  g.command('!modpanel test note');
  g.command('!modpanel test plain');
  g.command('!modpanel test public');
  g.command('!modpanel journal');
  g.command('!modpanel nosuch');
  g.command('!modpanel help', 'p1');
  const html = g.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
  html.push(g.handout(HELP).get('notes'));
  assert.ok(html.length > 12);
  for (const text of html) {
    const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
    assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
    assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
    assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
  }
});

test('every button in chat and handouts is drawn by its cell, with a set height', () => {
  const g = game();
  g.command('!modpanel set showReadyMessage on');
  g.command('!modpanel');
  g.command('!modpanel set');
  g.command('!modpanel test');
  g.command('!modpanel test wizard 1');
  g.command('!modpanel test status');
  g.command('!modpanel test cancel');
  const html = g.chat.map((c) => c.text);
  html.push(g.handout(HELP).get('notes'));
  const all = html.join('\n');
  assert.doesNotMatch(all, /\[object Object\]/);
  assert.doesNotMatch(all, /<a [^>]*display:inline-block/);
  const cellButtons =
    all.match(/<td[^>]*style="[^"]*height:[\d.]+em[^"]*"><a href="[!h][^"]*"/g) || [];
  assert.ok(cellButtons.length > 40, `found ${cellButtons.length} cell buttons`);
});

test('the settings menu puts its buttons in one fixed-width column of one height', () => {
  const g = game();
  g.command('!modpanel set');
  const card = g.chat.at(-1).text;
  const cells = [
    ...card.matchAll(
      /<td style="[^"]*width:120px"><table[^>]*><tr><td style="[^"]*height:([\d.]+em)"/g
    ),
  ];
  assert.equal(cells.length, 3);
  assert.equal(new Set(cells.map((m) => m[1])).size, 1);
  assert.match(card, /href="!modpanel set language \?\{Language\|[^"]*en-US/);
  assert.match(card, /href="!modpanel set allowPlayerTest off"/);
  assert.match(card, /href="!modpanel set showReadyMessage on"/);
});

test('buildButtonGrid gives equal columns, one height, and a leftover button the whole row', () => {
  const grid = buildButtonGrid([
    button('One', '!x', { primary: true }),
    button('Two', '!y'),
    button('A much longer label that wraps over lines', '!z'),
  ]);
  assert.equal((grid.match(/<\/table><\/td><\/tr>/g) || []).length, 2);
  assert.equal((grid.match(/<table/g) || []).length, 4);
  assert.match(grid, /<td colspan="2" style="/);
  assert.equal((grid.match(/width:50\.00%/g) || []).length, 2);
  assert.equal(new Set(grid.match(/height:[\d.]+em/g)).size, 1);
  assert.equal(buildButtonGrid(['', null]), '');
});

test('buildButtonRows keeps every button at the same width and right edge, and wraps long values', () => {
  const rows = buildButtonRows([
    { label: 'Language', buttons: [button('en-US', '!a')] },
    { label: 'Players may send test cards', buttons: [button('Players and the GM alike', '!b')] },
  ]);
  assert.equal((rows.match(/width:120px"><table/g) || []).length, 2);
  assert.equal(new Set(rows.match(/height:[\d.]+em/g)).size, 1);
  assert.doesNotMatch(rows, /…|text-overflow/);
  assert.equal(buttonLines([button('On', '!x')], 120), 1);
  assert.ok(buttonLines([button('Players and the GM alike', '!x')], 120) >= 2);
});

test('the Help handout is rebuilt when deleted, and journal rebuild remakes it', () => {
  const g = game();
  g.handout(HELP).remove();
  g.command('!modpanel journal');
  assert.ok(g.handout(HELP));
  g.handout(HELP).remove();
  const again = createSandbox({ state: g.sandbox.state });
  again.ready();
  assert.ok(again.handout(HELP));
  assert.equal(g.logs.filter((l) => /error|fail/i.test(l)).length, 0, g.logs.join('\n'));
});

test('the icon is in card headers and is the Help handout journal icon', () => {
  const g = game();
  assert.equal(g.handout(HELP).get('avatar'), HANDOUT_ICON);
  g.command('!modpanel');
  assert.ok(g.chat.at(-1).text.includes(`<img src="${HANDOUT_ICON}"`));
  // Roll20 stores the avatar under another size and a number: still this icon.
  const stored = `https://files.d20.io${HANDOUT_ICON_PATH}max.webp?123`;
  g.handout(HELP).set('avatar', stored);
  g.command('!modpanel journal rebuild');
  assert.equal(g.handout(HELP).get('avatar'), stored);
  // A handout with no icon gets it when the Mod next starts.
  g.handout(HELP).set('avatar', '');
  const again = createSandbox({ state: g.sandbox.state });
  again.sandbox.createObj('handout', { name: HELP, avatar: '' });
  again.ready();
  assert.equal(again.handout(HELP).get('avatar'), HANDOUT_ICON);
});

// ------------------------------------------------------------------ right to left

test('in Hebrew every card, line and error runs right to left, and commands left to right', () => {
  const boxes = (language) => {
    const g = game();
    g.command(`!modpanel set language ${language}`);
    g.chat.length = 0;
    for (const c of ['', 'set', 'help', 'test', 'test wizard 1', 'test wizard 4', 'test cancel']) {
      g.command(`!modpanel ${c}`.trim());
    }
    for (const c of [
      'test status',
      'test note',
      'test plain',
      'test public',
      'journal',
      'nosuch',
    ]) {
      g.command(`!modpanel ${c}`);
    }
    return g.chat
      .map(({ text }) => /^(?:\/w (?:gm|"[^"]*") )?<div style="([^"]*)"/.exec(text)?.[1])
      .filter(Boolean);
  };
  const hebrew = boxes('he');
  assert.ok(hebrew.length >= 14, `${hebrew.length} messages`);
  for (const style of hebrew) {
    assert.match(style, /direction:rtl;text-align:right;$/);
  }
  assert.ok(boxes('en-US').every((style) => !style.includes('direction')));
});

test('in Hebrew the marker is left alone, and code in cards and the Help handout stays left to right', () => {
  const g = game();
  g.command('!modpanel set language constructor');
  assert.equal(g.mpState().config.language, 'en-US', 'a built-in name is not a language');
  g.command('!modpanel set language he');
  g.chat.length = 0;
  g.command('!modpanel set');
  assert.equal(markers(g.chat)[0].key, 'settings');
  assert.match(g.chat[0].text, /padding-left:4px/);
  assert.match(g.chat[0].text, /href="!modpanel set language \?\{/);
  g.command('!modpanel set nosuch on');
  assert.match(g.chat.at(-1).text, /<span style="direction:ltr;[^"]*">!modpanel set<\/span>/);
  g.command('!modpanel help');
  assert.match(g.chat.at(-1).text, /word-break:break-word;direction:ltr;text-align:right">/);
  const notes = g.handout(HELP).get('notes');
  assert.ok(notes.match(/<th style="[^"]*"/g).every((th) => th.endsWith('text-align:right;"')));
  assert.equal(notes.match(/overflow-wrap:anywhere;direction:ltr;text-align:left;"/g).length, 3);
});
