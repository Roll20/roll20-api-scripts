/* The house UI (ready card, menu, settings, languages, Help handout) and the spell templates, run in the stub. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { replaceStyleInformation } from '../src/cards.js';
import { createSandbox, decode } from './roll20-stub.mjs';

const HELP = 'SmartAoE — Help & Reference';

/** The Help handout, whatever language its name is in. */
const helpHandout = (api) => {
  const handouts = api.ofType('handout').filter((h) => h.attrs.name.startsWith('SmartAoE — '));
  assert.equal(handouts.length, 1, 'one Help handout');
  return handouts[0];
};

/** A sandbox with a caster and one goblin, after the ready event. */
async function game(options = {}) {
  const api = createSandbox(options);
  const caster = api.character('Wizard', { left: 315, top: 315, attrs: { hp: [20, 20] } }).token;
  const goblin = api.character('Goblin', {
    left: 595,
    top: 315,
    bar1: [7, 7],
    attrs: { npc: 1, npc_dex_save: 2 },
  }).token;
  await api.ready();
  return { api, caster, goblin };
}

/** The chat text sent since message n, decoded. */
const since = (api, n) => api.chatSince(n);

test('a drawing in the selection is passed over for the caster (found in the live check)', async () => {
  const { api, caster } = await game();
  const aoe = '!smartaoe {{ --aoeType|square, float --radius|5ft }}';
  const drawing = { _id: '-drawing', _type: 'path' };
  const controls = () => api.ofType('graphic').filter((g) => g.attrs.name === 'AoEControlToken').length;
  let n = api.chat.length;
  await api.command(aoe, [], 'gm1', { selected: [drawing] });
  assert.equal(controls(), 0);
  assert.match(
    since(api, n),
    /^\/w "The GM" [\s\S]*Select the caster/,
    'only a drawing: whispers to select the caster',
  );
  n = api.chat.length;
  await api.command(aoe, [], 'gm1', { selected: [drawing, { _id: caster.id, _type: 'graphic' }] });
  assert.equal(controls(), 1, 'the caster selected with a drawing places the AoE');
});

test("another AoE's control token is not a target (found in the live check)", async () => {
  const { api, caster, goblin } = await game();
  // A fireball's reticle beside the caster, then Spirit Guardians (the caster is its own control token, "self")
  const controls = () => api.ofType('graphic').filter((g) => g.attrs.name === 'AoEControlToken');
  await api.command('!smartaoe spell fireball --noSave|true --damageFormula1|1', [caster]);
  const reticle = controls().at(-1);
  assert.ok(reticle.attrs.represents, 'the reticle represents a character, so it is a candidate');
  await api.move(reticle, caster.attrs.left + 70, caster.attrs.top);
  await api.command('!smartaoe spell spirit guardians --noSave|true --damageFormula1|1', [caster]);
  await api.move(goblin, caster.attrs.left + 140, caster.attrs.top);
  const n = api.chat.length;
  await api.command(`!smarttrigger ${caster.id}`, []);
  const cards = since(api, n);
  assert.match(cards, /Spirit Guardians/);
  assert.match(cards, /Goblin/);
  assert.doesNotMatch(cards, /AoEControlToken/);
});

test('first start whispers the welcome card once; later starts say nothing unless the setting is on', async () => {
  const { api } = await game();
  const welcome = api.allChat();
  assert.match(welcome, /^\/w gm /);
  assert.match(welcome, /SmartAoE 1\.5\.0<\/strong> is ready/);
  assert.match(welcome, /!smartaoe spells/);
  assert.match(welcome, /Show the ready message at load/);
  assert.equal(api.aoeState().notices.installed, true);

  const state = JSON.parse(JSON.stringify(api.sandbox.state));
  const again = createSandbox({ state });
  again.sandbox.state = state;
  await again.ready();
  assert.doesNotMatch(again.allChat(), /is ready/, 'no card at a later start');

  state.SmartAoE.config.showReadyMessage = true;
  const third = createSandbox();
  third.sandbox.state = state;
  await third.ready();
  const ready = third.allChat();
  assert.match(ready, /SmartAoE 1\.5\.0<\/strong> is ready\./);
  assert.match(ready, /!smartaoe set showReadyMessage off/);
  assert.match(ready, /journal\.roll20\.net\/handout\//, 'Help opens the handout');
});

test('an unticked One-Click checkbox ("") turns the ready message off', async () => {
  const api = createSandbox();
  api.sandbox.globalconfig = { smartaoe: { showReadyMessage: 'true', language: 'fr', spellRules: '2014' } };
  await api.ready();
  assert.equal(api.aoeState().config.showReadyMessage, true);
  assert.equal(api.aoeState().config.language, 'fr');
  assert.equal(api.aoeState().config.spellRules, '2014');

  const state = api.sandbox.state;
  const next = createSandbox();
  next.sandbox.state = state;
  next.sandbox.globalconfig = { smartaoe: { showReadyMessage: '', language: 'fr', spellRules: '2014' } };
  await next.ready();
  assert.equal(next.aoeState().config.showReadyMessage, false);
});

test('settings: the GM changes them, players cannot, bad values are refused', async () => {
  const { api } = await game();
  let n = api.chat.length;
  await api.command('!smartaoe set');
  assert.match(since(api, n), /SmartAoE Settings/);
  assert.match(since(api, n), /!smartaoe set spellRules \?\{Spell rules\|2024 rules,2024\|2014 rules,2014\}/);

  await api.command('!smartaoe set spellRules 2014');
  assert.equal(api.aoeState().config.spellRules, '2014');

  n = api.chat.length;
  await api.command('!smartaoe set spellRules 1999');
  assert.match(since(api, n), /"1999" is not a value for the setting spellRules/);
  assert.equal(api.aoeState().config.spellRules, '2014');

  n = api.chat.length;
  await api.command('!smartaoe set spellRules 2024', [], 'p1');
  assert.match(since(api, n), /Only the GM can do that/);
  assert.equal(api.aoeState().config.spellRules, '2014');

  await api.command('!smartaoe set showReadyMessage on');
  assert.equal(api.aoeState().config.showReadyMessage, true);
  await api.command('!smartaoe set reset');
  assert.deepEqual(
    { ...api.aoeState().config },
    {
      language: 'en-US',
      spellRules: '2024',
      spellSlots: false,
      useTokenMod: false,
      showReadyMessage: false,
      controlTokColor: 'default',
      aoeLayer: 'auto',
      resultsTo: 'everyone',
      damageTo: 'everyone',
      defaultParameters: '',
    },
  );
});

test('!smartclearcache keeps the settings; from the menu it needs YES', async () => {
  const { api, caster } = await game();
  await api.command('!smartaoe set spellRules 2014');
  await api.command('!smartaoe spell fireball', [caster]);
  assert.equal(api.aoeState().links.length, 1);
  await api.command('!smartclearcache NO');
  assert.equal(api.aoeState().links.length, 1);
  await api.command('!smartclearcache YES');
  assert.equal(api.aoeState().links.length, 0);
  assert.equal(api.aoeState().config.spellRules, '2014');
});

test('the Help handout is GM-only, has the icon, the languages table with switch buttons and every spell', async () => {
  const { api } = await game();
  const handout = helpHandout(api);
  assert.equal(handout.attrs.inplayerjournals, '');
  assert.match(handout.attrs.avatar, /\/images\/506991622\/UiyREC5ekQllPFSj4ul1EQ\/thumb\.webp/);
  const notes = decode(handout.attrs.notes);
  assert.doesNotMatch(notes, /UiyREC5ekQllPFSj4ul1EQ/, 'the icon is the journal avatar only, not in the notes');
  assert.match(notes, /!smartaoe set language fr/);
  assert.match(notes, /Click a code to switch to that language/);
  assert.match(notes, /Tasha&#39;s Caustic Brew/);
  assert.match(notes, /Sleep<\/td><td[^>]*>5-ft radius \(2014: 20 ft\)/);
  // Code | Language | Native name
  assert.match(notes, /<th[^>]*>Code<\/th><th[^>]*>Language<\/th><th[^>]*>Native name<\/th>/);
});

test('the Help handout takes its name from the language and is renamed, not doubled, when it changes', async () => {
  const { api } = await game();
  assert.equal(helpHandout(api).attrs.name, HELP);
  const id = helpHandout(api).id;
  await api.command('!smartaoe set language de');
  assert.equal(helpHandout(api).attrs.name, 'SmartAoE — Hilfe & Referenz');
  assert.equal(helpHandout(api).id, id, 'the same handout, renamed');
  await api.command('!smartaoe set language ja');
  assert.equal(helpHandout(api).id, id);
  assert.match(helpHandout(api).attrs.name, /^SmartAoE — [^A-Za-z]+$/);
  await api.command('!smartaoe menu');
  assert.match(api.chat.at(-1).text, new RegExp(`journal.roll20.net/handout/${id}`), 'Help opens it');
});

test('switching language rebuilds the Help handout in that language and moves the highlight', async () => {
  const { api } = await game();
  const before = helpHandout(api).attrs.notes;
  await api.command('!smartaoe set language de');
  assert.equal(api.aoeState().config.language, 'de');
  const after = helpHandout(api).attrs.notes;
  assert.notEqual(after, before);
  // the language in use is the primary (orange) button
  assert.match(decode(after), /background:#a8401f[^"]*white-space:nowrap;"><img[^>]*>de</);
});

test('menu, spells menu and shapes menu', async () => {
  const { api } = await game();
  let n = api.chat.length;
  await api.command('!smartaoe menu');
  const menu = since(api, n);
  assert.match(menu, /!smartaoe spells/);
  assert.match(menu, /!smartaoe shapes/);
  assert.match(menu, /!smartclearcache \?\{/);

  n = api.chat.length;
  await api.command('!smartaoe spells');
  const spells = since(api, n);
  assert.match(spells, /!smartaoe spell fireball/);
  assert.match(spells, /!smartaoe spell wordOfRadiance/, '2024 list by default');
  assert.doesNotMatch(spells, /!smartaoe spell callLightning/);
  assert.match(spells, /!smartaoe spell causticBrew/, "Tasha's is in every list");

  n = api.chat.length;
  await api.command('!smartaoe spells 2014');
  assert.match(since(api, n), /!smartaoe spell callLightning/);
  assert.doesNotMatch(since(api, n), /!smartaoe spell wordOfRadiance/);

  n = api.chat.length;
  await api.command('!smartaoe shapes');
  const shapes = since(api, n);
  assert.match(shapes, /^\/w "The GM" <div/, 'a house card, not the default roll template');
  // every button runs an ability the AoEControlToken character has (the AoEGenerator macro's 52 shapes)
  const called = [...shapes.matchAll(/href="!(?:&#13;|\r)(?:&#37;|%)\{AoEControlToken\|([^}]+)\}"/g)].map((m) => m[1]);
  assert.equal(called.length, 52);
  const abilities = new Set(api.ofType('ability').map((a) => a.attrs.name));
  assert.deepEqual(
    called.filter((name) => !abilities.has(name)),
    [],
  );
  const generator = api.ofType('macro').find((m) => m.attrs.name === 'AoEGenerator');
  if (generator) {
    const inMacro = [...generator.attrs.action.matchAll(/\(~AoEControlToken\|([^)]+)\)/g)].map((m) => m[1]);
    assert.deepEqual([...called].sort(), [...inMacro].sort(), 'the same shapes as the AoEGenerator macro');
  }
});

test('buttons line up: the cell draws each button, one fixed width and one height per card', async () => {
  const { api } = await game();
  for (const command of [
    '!smartaoe set',
    '!smartaoe menu',
    '!smartaoe spells',
    '!smartaoe spells all',
    '!smartaoe shapes',
  ]) {
    const n = api.chat.length;
    await api.command(command);
    const html = since(api, n);
    // every link sits alone in a fixed-width cell holding a one-cell table of a set height that draws the button,
    // so a row made taller by a long setting name does not stretch it
    const cells = [
      ...html.matchAll(
        /<td( colspan="\d+")? style="([^"]*)"><table style="([^"]*)"><tr><td style="([^"]*)"><a [^>]*style="([^"]*)"[^>]*>[^<]*<\/a><\/td><\/tr><\/table><\/td>/g,
      ),
    ];
    const links = [...html.matchAll(/<a /g)].length;
    assert.ok(cells.length > 1, command);
    assert.equal(cells.length, links, `${command}: every button is drawn by its own table`);
    const heights = new Set(cells.map((c) => /height:([\d.]+em)/.exec(c[4])?.[1]));
    assert.equal(heights.size, 1, `${command}: one height for every button of the card (${[...heights]})`);
    for (const [, span, outer, table, cell, anchor] of cells) {
      assert.ok(span || /width:/.test(outer), `${command}: a fixed width or a whole row`);
      // Roll20's handout styles frame every table and cell
      assert.match(outer, /border:none/, command);
      assert.match(table, /border:none/, command);
      assert.match(cell, /background:/, command);
      assert.match(cell, /border:1px solid/, command);
      assert.match(anchor, /display:block/, command);
      assert.match(anchor, /white-space:normal/, `${command}: long labels wrap`);
    }
    for (const [, style] of html.matchAll(/<table style="([^"]*border-spacing:3px[^"]*)"/g)) {
      assert.match(style, /border:none/, `${command}: button tables have no frame`);
    }
    assert.doesNotMatch(html, /text-overflow|ellipsis|…<\/a>/, `${command}: no label is cut short`);
    if (command === '!smartaoe set') {
      // the settings rows: every value button in one 120 px column
      assert.equal([...html.matchAll(/width:120px"><table /g)].length, 10);
    }
  }
});

test('!smartaoe spells macro makes the AoESpells macro, then updates it', async () => {
  const { api } = await game();
  await api.command('!smartaoe spells macro');
  const macros = api.ofType('macro').filter((m) => m.attrs.name === 'AoESpells');
  assert.equal(macros.length, 1);
  assert.equal(macros[0].attrs.action, '!smartaoe spells');
  const n = api.chat.length;
  await api.command('!smartaoe spells macro');
  assert.equal(api.ofType('macro').filter((m) => m.attrs.name === 'AoESpells').length, 1);
  assert.match(since(api, n), /was updated/);
});

test('a spell template makes its shape, with the extra parameters after it', async () => {
  const { api, caster } = await game();
  await api.command('!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]]', [caster]);
  const [link] = api.aoeState().links;
  assert.equal(link.aoeType, 'circle');
  assert.equal(link.aoeFloat, true);
  assert.equal(link.radius, 280, '20 ft = 4 squares of 70 px');
  assert.equal(link.minGridArea, 0.5);
  assert.equal(link.instant, true);
  assert.equal(link.DC, 15);
  assert.equal(link.cardParameters.title, 'Fireball');
  assert.match(link.damageFormula1 ?? link.damageFormulas?.[0] ?? JSON.stringify(link), /8d6|\d/);
});

test('spell templates: sizes by edition, lasting areas, emanations and unknown names', async () => {
  const { api, caster } = await game();
  await api.command('!smartaoe spell Sleep', [caster]);
  assert.equal(api.aoeState().links.at(-1).radius, 70, '2024 Sleep: 5 ft');
  await api.command('!smartaoe set spellRules 2014');
  await api.command('!smartaoe spell sleep', [caster]);
  assert.equal(api.aoeState().links.at(-1).radius, 280, '2014 Sleep: 20 ft');

  await api.command('!smartaoe spell spiritGuardians', [caster]);
  const guardians = api.aoeState().links.at(-1);
  assert.equal(guardians.instant, false, 'lasting areas stay after a trigger');
  assert.equal(guardians.controlTokID, caster.id, 'an emanation moves with the caster');

  await api.command('!smartaoe spell cone of cold', [caster]);
  assert.equal(api.aoeState().links.at(-1).aoeType, '5econe');

  const n = api.chat.length;
  await api.command('!smartaoe spell wish', [caster]);
  assert.match(since(api, n), /There is no spell template called "wish"/);
});

test('every chat message and handout sets its own background and text colour (light and dark themes)', async () => {
  const { api, caster, goblin } = await game();
  const commands = [
    ['!smartaoe menu'],
    ['!smartaoe spells'],
    ['!smartaoe set'],
    ['!smartaoe help'],
    ['!smartaoe set spellRules 1999'],
    ['!smartaoe spell wish', [caster]],
    ['!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[2d6]] --autoApply|true', [caster]],
    ['!smarttrigger', []],
    ['!smartremove', []],
    ['!smartquery -nope'],
    ['!smartaoe {{ --aoeType|circle --radius|bad --offset|x,y }}', [caster]],
    ['!smartclearcache'],
  ];
  for (const [cmd, sel = []] of commands) await api.command(cmd, sel);
  // trigger the fireball: move its control token onto the goblin first
  await api.command('!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[2d6]] --autoApply|true', [
    caster,
  ]);
  const control = api
    .ofType('graphic')
    .filter((g) => g.attrs.name === 'AoEControlToken')
    .at(-1);
  await api.move(control, goblin.attrs.left, goblin.attrs.top);
  await api.command('!smarttrigger', [control]);

  const firstStyle = (html) => /^\s*<(?:div|table)[^>]*style="([^"]*)"/.exec(html)?.[1] ?? '';
  const bad = [];
  for (const { text } of api.chat) {
    if (/^\/w \S+ &\{template:/.test(text) || /^&\{template:/.test(text)) continue; // Roll20's own template
    const html = decode(text).replace(/^\/w (?:"[^"]*"|\S+)\s*/, '');
    const style = firstStyle(html);
    if (!/background/.test(style) || !/(^|;)\s*color:/.test(style)) bad.push(html.slice(0, 120));
  }
  const notes = decode(helpHandout(api).attrs.notes);
  const hs = firstStyle(notes);
  if (!/background/.test(hs) || !/(^|;)\s*color:/.test(hs)) bad.push('handout');
  assert.deepEqual(bad, []);
  assert.match(api.allChat(), /<span>Dmg:<\/span>/, 'a results card was checked');
  assert.match(api.allChat(), /Applied \d+ damage to Goblin/, 'a damage line was checked');
  assert.ok(api.chat.length > 12, `enough messages were checked (${api.chat.length})`);
});

test('every language builds its menus, messages and Help handout with no unfilled text or bare [[', async () => {
  const codes = 'af ca zh-TW cs da nl en-US fi fr de el he hu it ja ko pl pt-PT pt-BR ru es sv tr uk'.split(' ');
  for (const code of codes) {
    const { api, caster } = await game();
    await api.command(`!smartaoe set language ${code}`);
    assert.equal(api.aoeState().config.language, code);
    for (const cmd of [
      '!smartaoe menu',
      '!smartaoe spells',
      '!smartaoe set',
      '!smartaoe spell wish',
      '!smarttrigger',
    ]) {
      await api.command(cmd, [caster]);
    }
    const chat = api.chat.map((m) => m.text).filter((t) => !t.includes('&{template'));
    const notes = decode(helpHandout(api).attrs.notes);
    assert.deepEqual(
      chat.filter((t) => t.includes('[[')),
      [],
      `${code}: a literal [[ would make Roll20 roll it`,
    );
    assert.doesNotMatch(chat.join('\n') + notes, /undefined|\{[a-zA-Z]+\}/, `${code}: unfilled text`);
  }
});

test('a built-in JavaScript name is not a language', async () => {
  const { api } = await game();
  for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    const n = api.chat.length;
    await api.command(`!smartaoe set language ${name}`);
    assert.match(since(api, n), /is not a value for the setting language/, name);
    assert.equal(api.aoeState().config.language, 'en-US', name);
  }
});

/** Sends every kind of card and message in a language: menus, errors, and results applied at once or by button. */
async function everyMessage(language) {
  const { api, caster, goblin } = await game();
  await api.command(`!smartaoe set language ${language}`);
  const n = api.chat.length;
  for (const command of ['menu', 'spells', 'spells all', 'shapes', 'set', 'help', 'set spellRules 1999']) {
    await api.command(`!smartaoe ${command}`);
  }
  await api.command('!smartaoe spell wish', [caster]);
  await api.command('!smartaoe {{ --aoeType|circle, float --radius|20ft --offset|x,y }}', [caster]);
  await api.command('!smartaoe {{ --aoeType|line --radius|20ft --controlTokName|self }}', [caster]);
  for (const extra of [
    '--leftSub|Level 3 (Evocation) --desc|Each creature makes a save.',
    '--autoApply|true --desc|כל יצור מגלגל הצלה.',
    '--whisperResults|true',
  ]) {
    await api.command(
      `!smartaoe spell fireball --dc|15 --saveFormula|5eDEX --damageFormula1|[[8d6]] --damageType1|fire --damageFormula2|3 --instant|false ${extra}`,
      [caster],
    );
    const control = api
      .ofType('graphic')
      .filter((g) => g.attrs.name === 'AoEControlToken')
      .at(-1);
    await api.move(control, goblin.attrs.left, goblin.attrs.top);
    await api.command('!smarttrigger', [control]);
    await api.command('!smartremove', [control]);
  }
  const messages = api.chat.slice(n).map(({ text }) => text.replace(/^\/w (?:"[^"]*"|\S+)\s*/, ''));
  return { messages, notes: helpHandout(api).attrs.notes };
}

test('every message is the same card: one width, one header with the icon, no style Roll20 would drop', async () => {
  const { messages } = await everyMessage('en-US');
  assert.ok(messages.length > 14, `enough messages were checked (${messages.length})`);
  for (const html of messages) {
    const [, box, header] = /^\s*<div style="([^"]*)"><div style="([^"]*)">/.exec(html) ?? [];
    assert.match(box ?? '', /(^|;)width:100%/, html.slice(0, 200));
    assert.match(box, /margin:2px auto/);
    assert.match(box, /border:1px solid #4f6276/);
    assert.match(header, /background:#1e2733/);
    assert.match(header, /border-bottom:2px solid #(f4a261|b3261e)/);
    assert.match(html.slice(0, 1500), /<img src="https:\/\/files\.d20\.io\/images\/506991622\//);
    assert.doesNotMatch(html, /;\s*;/, 'Roll20 drops the styles after two semicolons');
    assert.doesNotMatch(html, /!\{/, 'no style placeholder is left');
  }
});

test('semicolons and spaces at the end of a style value are dropped, however many there are', () => {
  const styled = (value) =>
    replaceStyleInformation('<td style="color:!{oddrowfontcolor}">', { oddrowfontcolor: value });
  assert.equal(styled('#fff ; ;'), '<td style="color:#fff">');
  assert.equal(styled('a;b'), '<td style="color:a;b">');
  assert.equal(styled(' ;'), '<td style="color:">');
  const spaces = ' '.repeat(200000);
  const start = Date.now();
  assert.equal(styled(`a${spaces}b;`), `<td style="color:a${spaces}b">`);
  assert.ok(Date.now() - start < 1000, 'a long run of spaces is quick');
});

test('in a right-to-left language every card and message runs from right to left', async () => {
  const { messages, notes } = await everyMessage('he');
  assert.ok(messages.length > 14, `enough messages were checked (${messages.length})`);
  for (const html of messages) {
    const style = /^\s*<div style="([^"]*)"/.exec(html)?.[1] ?? '';
    // last, to win over the box's own text-align; first in a results card
    assert.match(style, /^direction:rtl;text-align:right;|direction:rtl;text-align:right;$/, html.slice(0, 200));
    assert.doesNotMatch(style, /;;.*direction/, html.slice(0, 200));
  }
  const all = messages.join('\n');
  // options stay in one left-to-right piece, and nothing is put inside a tag
  const ltr = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
  assert.ok(all.includes(`<span style="${ltr}">--offset|x,y</span>`));
  assert.ok(all.includes(`<span style="${ltr}">--aoeType|circle, float</span>`));
  assert.doesNotMatch(all, /(?:style|href)="[^"]*<span/);
  // the results card: names, damage and subtitles keep their order; the target column starts at the right
  assert.match(all, /text-align:right;font-weight:bolder;">מטרה</);
  assert.match(all, /float:right;/);
  assert.match(all, /\u2066Goblin\u2069/);
  assert.match(all, /\u2066\d+ \/ \d+\u2069/);
  assert.match(all, /\u2066Level 3 \(Evocation\)\u2069/);
  // an English description keeps its own direction; a Hebrew one follows the card
  assert.match(all, /inter-word; ?direction:ltr;text-align:left;">Each creature/);
  assert.match(all, /inter-word; ?">כל יצור/);
  // the button that applies the damage sends it without the invisible marks
  assert.match(all, /href='!smartapply r\d+ \d+'/);
  assert.doesNotMatch(all, /href='[^']*[\u2066-\u2069\u200e]/);
  // the Help handout
  assert.match(notes, /^<div style="[^"]*direction:rtl;text-align:right;">/);
  assert.match(notes, /<th style="[^"]*direction:rtl;text-align:right;">/);
  assert.match(notes, /<pre style="[^"]*direction:ltr;text-align:left;">/);
  assert.ok(notes.includes(`${ltr}">!smartaoe menu</span>`));
  assert.doesNotMatch(notes, /(?:style|href)="[^"]*<span/);
});

test('other languages have no direction and no invisible marks', async () => {
  for (const language of ['en-US', 'de', 'ja']) {
    const { messages, notes } = await everyMessage(language);
    assert.doesNotMatch(
      messages.join('\n') + notes,
      /direction:(?:rtl|ltr)|unicode-bidi|text-align:right|float:right|[\u2066-\u2069\u200e]/,
      language,
    );
  }
});
