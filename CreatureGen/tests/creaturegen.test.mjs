// Sandbox tests: the built CreatureGen.js in a Roll20 stand-in.
//
// Build first: npm run build -- --no-bump

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  KEY_LEAK,
  abilities,
  addToken,
  asGmNotes,
  attr,
  creatureToken,
  run,
  start,
  statblock,
} from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

/**
 * Imports one corpus creature and returns the sandbox, token and character.
 *
 * @param {string} name Corpus name.
 * @param {object} [options] Sandbox options.
 * @returns {Promise<{api: object, token: object, character: object}>} Parts.
 */
async function imported(name, options = {}) {
  const api = start(options);
  const token = creatureToken(api, name);
  await run(api, '!creaturegen', [token]);
  const character = api.ofType('character').at(-1);
  return { api, token, character };
}

/**
 * Starts a sandbox and keeps the chat sent at start-up.
 *
 * @param {object} [options] Sandbox options.
 * @returns {object} Sandbox.
 */
function boot(options = {}) {
  const api = createSandbox(options);
  api.ready();
  return api;
}

describe('start-up', () => {
  it('logs its version, makes the handouts and greets the GM', () => {
    const api = start();
    assert.match(api.logs[0], /CreatureGen v2\.1\.0/);
    const names = api.ofType('handout').map((h) => h.attrs.name);
    assert.ok(names.includes('CreatureGen - Help'));
    assert.ok(names.includes('CreatureGen - Command Deck'));
    for (const h of api.ofType('handout')) {
      assert.match(
        String(h.attrs.avatar),
        /\/images\/509616481\/b7NQKlN5ZHbW3Yy34Y-fjw\/thumb\.webp$/,
        h.attrs.name
      );
    }
  });
  it('drops the state 1.32 left behind', () => {
    const api = start({ state: { cgen_design: 'Default', cgen_attack: 'Inline' } });
    assert.equal(api.sandbox.state.cgen_design, undefined);
    assert.equal(api.sandbox.state.cgen_attack, undefined);
    assert.ok(api.cgState());
  });
  it('welcomes the GM on a first install, with the buttons and how to turn the ready card on', () => {
    const api = boot();
    assert.equal(api.chat.length, 1);
    const card = api.lastChat();
    assert.match(card, /^\/w gm /);
    assert.match(card, /CreatureGen 2\.1\.0 is ready\./);
    assert.match(card, /href="!creaturegen menu"/);
    assert.match(card, /href="!creaturegen"/);
    assert.match(card, /href="http:\/\/journal\.roll20\.net\/handout\//);
    assert.match(card, /href="!creaturegen config"/);
    assert.match(card, /turn on &quot;Show the ready message at load&quot;/);
    assert.match(card, /<img src="https:\/\/files\.d20\.io\/images\/509616481\//);
  });
  it('says nothing at a later start unless the ready message is turned on', () => {
    const quiet = boot({ state: { CreatureGen: { schemaVersion: 1, settings: {} } } });
    assert.equal(quiet.chat.length, 0);
    const api = boot({
      state: { CreatureGen: { schemaVersion: 1, settings: { showReadyMessage: true } } },
    });
    assert.equal(api.chat.length, 1);
    const card = api.lastChat();
    assert.match(card, /CreatureGen 2\.1\.0 is ready\./);
    assert.match(card, /href="!creaturegen config showReadyMessage off"/);
    assert.match(card, /Hide at load/);
    assert.doesNotMatch(card, /Show the ready message at load/);
  });
  it('turns the ready message on and off from chat', async () => {
    const api = start();
    assert.equal(api.cgState().settings.showReadyMessage, false);
    await run(api, '!creaturegen config showReadyMessage on');
    assert.equal(api.cgState().settings.showReadyMessage, true);
    await run(api, '!creaturegen config showReadyMessage off');
    assert.equal(api.cgState().settings.showReadyMessage, false);
  });
  it('gives every handout the Mod icon as its journal avatar, not in the notes', () => {
    const api = start();
    for (const h of api.ofType('handout')) {
      assert.match(h.attrs.avatar || '', /\/images\/509616481\//, h.attrs.name);
      assert.doesNotMatch(h.attrs.notes, /509616481/, h.attrs.name);
    }
  });
  it('lists every language in the Help handout with a switch button, the one in use highlighted', async () => {
    const api = start();
    const help = () => api.ofType('handout').find((h) => h.attrs.name === 'CreatureGen - Help');
    const notes = help().attrs.notes;
    assert.match(notes, /<th[^>]*>Code<\/th><th[^>]*>Language<\/th><th[^>]*>Native name<\/th>/);
    assert.match(notes, /Click a code to switch to that language\./);
    const buttons = notes.match(/href="!creaturegen config language [^"]+"/g);
    assert.equal(buttons.length, 24);
    assert.match(notes, /href="!creaturegen config language fr" style="background:#26303c;/);
    assert.match(notes, /href="!creaturegen config language en-US" style="background:#6a0dad;/);
    await run(api, '!creaturegen config language fr');
    assert.match(
      help().attrs.notes,
      /href="!creaturegen config language fr" style="background:#6a0dad;/
    );
  });
  it('every chat message and handout sets its own background and text colour (light and dark themes)', async () => {
    const api = boot({
      state: { CreatureGen: { schemaVersion: 1, settings: { showReadyMessage: true } } },
    });
    const welcome = boot();
    api.chat.push(...welcome.chat);
    await run(api, '!creaturegen config cardStyle huge');
    await run(api, '!creaturegen');
    const token = creatureToken(api, 'troll');
    await run(api, '!creaturegen', [token]);
    const character = api.ofType('character')[0];
    await run(api, `!creaturegen act ${character.id} atk melee 0`);
    await run(api, `!creaturegen act ${character.id} save fort`);
    await run(api, '!creaturegen check', [token]);
    await run(api, '!creaturegen deck');
    await run(api, '!creaturegen help');
    await run(api, '!creaturegen nonsense');
    const html = api.chat.map((c) => c.text.replace(/^\/w (gm|"[^"]*") /, ''));
    for (const h of api.ofType('handout')) {
      html.push(h.attrs.notes);
    }
    assert.ok(html.length > 10);
    for (const text of html) {
      const first = /^\s*<(div|table)\b[^>]*style="([^"]*)"/.exec(text);
      assert.ok(first, `starts with a styled box: ${text.slice(0, 80)}`);
      assert.match(first[2], /background(-color)?:/, text.slice(0, 120));
      assert.match(first[2], /(^|;)color:/, text.slice(0, 120));
    }
  });
  it('lines every button up: one size per grid, one fixed column for setting values, nothing cut short', async () => {
    const api = boot({
      state: { CreatureGen: { schemaVersion: 1, settings: { showReadyMessage: true } } },
    });
    await run(api, '!creaturegen menu');
    await run(api, '!creaturegen config');
    await run(api, '!creaturegen help');
    const token = creatureToken(api, 'troll');
    await run(api, '!creaturegen', [token]);
    const character = api.ofType('character')[0];
    for (const what of ['attacks', 'skills', 'spells', 'specials']) {
      await run(api, `!creaturegen act ${character.id} ${what}`);
    }
    await run(api, '!creaturegen check', [token]);
    const deck = api.ofType('handout').find((h) => h.attrs.name === 'CreatureGen - Command Deck');
    const html = [...api.chat.map((c) => c.text), deck.attrs.notes];
    const CELL = /<td style="([^"]*height:[\d.]+em[^"]*)"><a href="[^"]*" style="([^"]*)">([^<]*)/g;
    const GRID = '<table style="width:100%;border-collapse:separate;border-spacing:3px';
    let buttons = 0;
    for (const text of html) {
      // Every button is a one-cell table of a set height; every button of one grid has one height
      for (const grid of text.split(GRID).slice(1)) {
        const cells = [...grid.matchAll(CELL)];
        const heights = new Set(cells.map((m) => /height:([\d.]+em)/.exec(m[1])[1]));
        for (const m of cells) {
          buttons++;
          assert.match(m[2], /display:block/, m[2]);
          assert.doesNotMatch(m[3], /…$/, 'never cut short');
        }
        assert.ok(heights.size <= 1, `one height per grid: ${[...heights]}`);
      }
      // ...and no button sits loose in a line, sized by its label
      assert.doesNotMatch(
        text,
        /<a href="![^"]*" style="[^"]*display:inline-block/,
        text.slice(0, 200)
      );
      // Roll20's handout frame is never drawn round a button table or cell
      for (const m of text.matchAll(/<(?:table|td) style="([^"]*)"><(?:table|tr)/g)) {
        assert.match(m[1], /border:none/, m[1]);
      }
    }
    assert.ok(buttons > 30, `buttons found: ${buttons}`);
    // Settings: every value button in the card has one width and one height
    const settings = api.chat.map((c) => c.text).find((t) => t.includes('Settings</div>'));
    const columns = settings.match(/width:120px"><table/g) || [];
    assert.ok(columns.length >= 15, `setting buttons: ${columns.length}`);
    const cells = [...settings.matchAll(CELL)].slice(0, columns.length);
    assert.equal(new Set(cells.map((m) => /height:([\d.]+em)/.exec(m[1])[1])).size, 1);
    assert.ok(
      cells.some((m) => m[3] === 'Share when the statblock matches'),
      'long value in full'
    );
  });
  it('shows no translation keys in the handouts', () => {
    const api = start();
    for (const h of api.ofType('handout')) {
      assert.doesNotMatch(h.attrs.notes, KEY_LEAK, h.attrs.name);
    }
  });
});

describe('importing', () => {
  it('makes a journal with CGen_ attributes, its data and id-based abilities', async () => {
    const { api, character } = await imported('orc');
    assert.equal(character.attrs.name, 'Orc');
    assert.equal(attr(api, character, 'CGen_CGEN'), 'true');
    assert.equal(attr(api, character, 'CGen_hp'), 6);
    assert.equal(attr(api, character, 'CGen_Fort'), '+3');
    assert.equal(attr(api, character, 'CGen_Will'), '-1');
    assert.equal(attr(api, character, 'CGen_xp'), 135);
    assert.equal(JSON.parse(attr(api, character, 'CGen_data')).name, 'Orc');
    const list = abilities(api, character);
    assert.ok(list.length >= 6);
    for (const a of list) {
      assert.match(a.action, new RegExp(`^!creaturegen act ${character.id} `));
      assert.equal(a.istokenaction, true);
    }
  });
  it('sets the token up: name, bars, link, vision and default token', async () => {
    const { api, token, character } = await imported('orc');
    assert.equal(token.attrs.represents, character.id);
    assert.equal(token.attrs.name, 'Orc');
    assert.equal(token.attrs.bar1_value, 6);
    assert.equal(token.attrs.bar1_max, 6);
    assert.equal(token.attrs.bar3_value, 13);
    assert.equal(token.attrs.has_bright_light_vision, true);
    assert.equal(token.attrs.night_vision_distance, 60);
    assert.equal(token.attrs.light_sensitivity_multiplier, undefined);
    assert.ok(api.defaultTokens.has(character.id));
  });
  it('gives a creature with low-light vision twice the light range', async () => {
    const { token } = await imported('basilisk');
    assert.equal(token.attrs.night_vision_distance, 60);
    assert.equal(token.attrs.light_sensitivity_multiplier, 200);
    assert.equal(token.attrs.light_multiplier, 2);
  });
  it('sizes tokens from the creature’s space', async () => {
    const giant = await imported('hill-giant');
    assert.equal(giant.token.attrs.width, 140);
    const dragon = await imported('imp');
    assert.equal(dragon.token.attrs.width, 35);
  });
  it('keeps the statblock in the journal’s GM notes and the flavour in its bio', async () => {
    const { character } = await imported('succubus');
    assert.match(character.attrs.gmnotes, /<p>Succubus CR 7<\/p>/);
    assert.match(character.attrs.bio, /alluring woman/);
  });
  it('reads plain-text GM notes too', async () => {
    const api = start();
    const token = addToken(api, { gmnotes: statblock('goblin') });
    await run(api, '!creaturegen', [token]);
    assert.equal(api.ofType('character')[0].attrs.name, 'Goblin');
  });
  it('carries on past a token with no statblock and reports both', async () => {
    const api = start();
    const good = creatureToken(api, 'wolf');
    const bad = addToken(api, { name: 'Rock', gmnotes: 'just a rock' });
    const other = creatureToken(api, 'goblin');
    await run(api, '!creaturegen', [good, bad, other]);
    assert.deepEqual(
      api.ofType('character').map((c) => c.attrs.name),
      ['Wolf', 'Goblin']
    );
    assert.match(api.lastChat(), /Made or updated: 2\. Failed: 1\./);
    assert.match(api.lastChat(), /Rock/);
  });
  it('takes 1.32’s -name and the new --name, with spaces', async () => {
    const api = start();
    const a = creatureToken(api, 'orc');
    await run(api, '!CreatureGen -name Orc Chief', [a]);
    const b = creatureToken(api, 'orc');
    await run(api, '!creaturegen --name Grak the Loud', [b]);
    assert.deepEqual(
      api.ofType('character').map((c) => c.attrs.name),
      ['Orc Chief', 'Grak the Loud']
    );
    assert.equal(a.attrs.name, 'Orc Chief');
  });
  it('makes a creature for a player whose name has a space', async () => {
    const api = start();
    const token = creatureToken(api, 'wolf');
    await run(api, '!creaturegen --player Player One', [token]);
    const character = api.ofType('character')[0];
    assert.equal(character.attrs.controlledby, 'p1');
    assert.equal(token.attrs.controlledby, 'p1');
  });
  it('imports from a handout', async () => {
    const api = start();
    api.add('handout', { name: 'Ogre block', notes: asGmNotes(statblock('ogre')) });
    await run(api, '!creaturegen --from-handout ogre block');
    assert.equal(api.ofType('character')[0].attrs.name, 'Ogre');
  });
  it('explains a handout or player it cannot find, and makes nothing', async () => {
    const api = start();
    const token = creatureToken(api, 'wolf');
    api.add('handout', { name: 'Shopping', notes: 'Rope, 10 torches', gmnotes: '' });
    const cases = [
      ['--from-handout Nowhere', /No handout is called/],
      ['--from-handout', /Give the handout’s name/],
      ['--from-handout Shopping', /No statblock was found in its notes or GM notes/],
      ['--player Nobody', /No player is called/],
    ];
    for (const [options, expected] of cases) {
      api.chat.length = 0;
      await run(api, `!creaturegen ${options}`, [token]);
      assert.match(api.allChat(), expected, options);
    }
    assert.equal(api.ofType('character').length, 0);
  });
  it('finds a handout’s statblock in its GM notes when its notes have none', async () => {
    const api = start();
    api.add('handout', { name: 'Secret', notes: 'A beast', gmnotes: asGmNotes(statblock('ogre')) });
    await run(api, '!creaturegen --from-handout Secret');
    assert.equal(api.ofType('character')[0].attrs.name, 'Ogre');
  });
  it('accepts commands from other Mods', async () => {
    const api = start();
    const token = creatureToken(api, 'wolf');
    await run(api, '!creaturegen', [token], 'API');
    assert.equal(api.ofType('character').length, 1);
  });
  it('refuses players', async () => {
    const api = start();
    const token = creatureToken(api, 'wolf');
    await run(api, '!creaturegen', [token], 'p1');
    assert.equal(api.ofType('character').length, 0);
    assert.match(api.lastChat(), /Only the GM/);
  });
  it('rolls hit points for each token when asked, and for tokens dragged on later', async () => {
    const api = start();
    await run(api, '!creaturegen config hitPoints roll');
    const token = creatureToken(api, 'ogre');
    await run(api, '!creaturegen', [token]);
    const hp = token.attrs.bar1_value;
    const character = api.ofType('character')[0];
    const dice = JSON.parse(attr(api, character, 'CGen_data')).hp.dice;
    const [, n, sides, plus] = /^(\d+)d(\d+)\+(\d+)$/.exec(dice).map(Number);
    assert.ok(hp >= n + plus && hp <= n * sides + plus, `ogre hp ${hp} from ${dice}`);
    api.fixRolls(() => sides);
    const dropped = api.drop('graphic', {
      _subtype: 'token',
      _pageid: 'page1',
      represents: character.id,
      bar1_value: hp,
      bar1_max: hp,
    });
    await api.settle();
    assert.equal(dropped.attrs.bar1_value, n * sides + plus);
  });
  it('fills a sheet profile’s attributes as well', async () => {
    const api = start();
    api.add('handout', {
      name: 'CreatureGen Template: Test',
      notes: '<p>hp = HP</p><p>hp = HP|max</p><p>strMod = STR-mod</p><p>nonsense = x</p>',
    });
    await run(api, '!creaturegen config profile Test');
    const { character } = await (async () => {
      const token = creatureToken(api, 'orc');
      await run(api, '!creaturegen', [token]);
      return { character: api.ofType('character')[0] };
    })();
    assert.equal(attr(api, character, 'HP'), '6');
    assert.equal(attr(api, character, 'HP', 'max'), '6');
    assert.equal(attr(api, character, 'STR-mod'), '3');
    assert.match(api.lastChat(), /nonsense = x/);
  });
  it('fills the Pathfinder by Roll20 sheet from its built-in template', async () => {
    const api = start();
    await run(api, '!creaturegen config profile pf1-roll20');
    const token = creatureToken(api, 'orc');
    await run(api, '!creaturegen', [token]);
    const character = api.ofType('character')[0];
    assert.equal(attr(api, character, 'npc'), '1');
    assert.equal(attr(api, character, 'l1mancer_status'), 'completed');
    assert.equal(attr(api, character, 'hp'), '6');
    assert.equal(attr(api, character, 'hp', 'max'), '6');
    assert.equal(attr(api, character, 'size'), 'medium');
    assert.equal(attr(api, character, 'strength'), '17');
    assert.equal(attr(api, character, 'intimidate'), '2');
    // A skill the orc does not have is left alone.
    assert.equal(attr(api, character, 'stealth'), undefined);
  });
  it('copies a built-in template into a handout and chooses it', async () => {
    const api = start();
    await run(api, '!creaturegen template pf1-roll20 Our sheet');
    const handout = api
      .ofType('handout')
      .find((h) => h.attrs.name === 'CreatureGen Template: Our sheet');
    assert.ok(handout);
    assert.match(handout.attrs.notes, /<p>extends pf1-roll20<\/p>/);
    assert.match(handout.attrs.notes, /<p># hp = hp\|max<\/p>/);
    handout.attrs.notes += '<p>skip npc</p><p>"x" = marker</p>';
    const token = creatureToken(api, 'orc');
    await run(api, '!creaturegen', [token]);
    const character = api.ofType('character')[0];
    assert.equal(attr(api, character, 'npc'), undefined);
    assert.equal(attr(api, character, 'marker'), 'x');
    assert.equal(attr(api, character, 'hp'), '6');
    await run(api, '!creaturegen template pf1-roll20 Our sheet');
    assert.match(api.lastChat(), /already exists/);
    await run(api, '!creaturegen template dnd5e');
    assert.match(api.lastChat(), /pf1-community/);
  });
  it('checks a missing template handout and shortens a long token list', async () => {
    const api = start();
    await run(api, '!creaturegen config profile Gone');
    const tokens = Array.from({ length: 10 }, () => creatureToken(api, 'orc'));
    await run(api, '!creaturegen check', tokens);
    const card = api.lastChat();
    assert.match(
      card,
      /The template handout (&quot;|")CreatureGen Template: Gone(&quot;|") is missing/
    );
    assert.equal((card.match(/<strong[^>]*>Orc<\/strong>/g) || []).length, 8);
    assert.match(card, /And 2 more tokens/);
    assert.equal(api.ofType('character').length, 0);
  });
  it('checks with no template and no sheets to compare with', async () => {
    const api = start();
    await run(api, '!creaturegen check');
    const card = api.lastChat();
    assert.match(card, /No sheet template is chosen/);
    assert.match(card, /no other characters to compare with/);
    assert.match(card, /Select tokens with statblocks/);
  });
  it('checks a template against the game’s sheets without writing anything', async () => {
    const api = start();
    // A character made with the Pathfinder by Roll20 sheet, not by CreatureGen.
    const pc = api.add('character', { name: 'Sheet NPC' });
    for (const [name, current] of [
      ['npc', '1'],
      ['npc_cr', '3'],
      ['strength', '10'],
      ['perception', '0'],
      ['hp', '5'],
      ['ac', '@{ac_base}+@{dexterity_mod}'],
    ]) {
      api.add('attribute', { characterid: pc.id, name, current, max: '' });
    }
    await run(api, '!creaturegen config profile pf1-community');
    const token = creatureToken(api, 'orc');
    const before = api.ofType('attribute').length;
    await run(api, '!creaturegen check', [token]);
    assert.equal(api.ofType('attribute').length, before);
    assert.equal(api.ofType('character').length, 1);
    const card = api.lastChat();
    assert.match(card, /Template: Pathfinder Community/);
    assert.match(card, /Compared with 1 characters/);
    assert.match(card, /not on any of those characters/);
    assert.match(card, /Pathfinder by Roll20 template \(pf1-roll20\) matches this game/);
    assert.match(card, /<strong[^>]*>Orc<\/strong> <span[^>]*>\d+ values · \d+ empty/);
    assert.match(card, /To look at \(\d\)/);
    // The sheet's own signature attribute names the sheet outright.
    api.add('attribute', { characterid: pc.id, name: 'kingmaker_tab', current: '0', max: '' });
    await run(api, '!creaturegen check', [token]);
    const named = api.lastChat();
    assert.match(named, /Those characters use the Pathfinder by Roll20 sheet/);
    assert.match(
      named,
      /This template is for the Pathfinder Community sheet, but the game’s characters use the Pathfinder by Roll20 sheet/
    );
    assert.doesNotMatch(named, /matches this game/);
    await run(api, '!creaturegen config profile pf1-roll20');
    await run(api, '!creaturegen check', [token]);
    const second = api.lastChat();
    assert.match(second, /hold a sheet formula, which a written value replaces: ac\b/);
    assert.doesNotMatch(second, /matches this game|This template is for/);
    assert.doesNotMatch(second, /⚠ \d+ attributes are not on/);
    assert.match(second, /skills it lacks left alone/);
    const report = api.ofType('handout').find((h) => h.attrs.name === 'CreatureGen - Check');
    assert.ok(report);
    assert.match(
      report.attrs.notes,
      /<td[^>]*><code[^>]*>strength<\/code><\/td><td[^>]*>str<\/td><td[^>]*>17<\/td>/
    );
    assert.match(report.attrs.notes, /replaces a sheet formula/);
  });
  it('dry-runs an update: what would change on an imported journal', async () => {
    const api = start();
    await run(api, '!creaturegen config profile pf1-roll20');
    const token = creatureToken(api, 'orc');
    await run(api, '!creaturegen', [token]);
    await run(api, '!creaturegen check', [token]);
    assert.match(api.lastChat(), /an update would change 0</);
    const character = api.ofType('character')[0];
    api
      .ofType('attribute')
      .find(
        (a) => a.attrs.characterid === character.id && a.attrs.name === 'strength'
      ).attrs.current = 5;
    await run(api, '!creaturegen check', [token]);
    assert.match(api.lastChat(), /an update would change 1</);
    assert.equal(attr(api, character, 'strength'), 5);
  });
  it('reminds the GM to press Parse on the Pathfinder Community sheet', async () => {
    const api = start();
    await run(api, '!creaturegen config profile pf1-community');
    const token = creatureToken(api, 'orc');
    await run(api, '!creaturegen', [token]);
    const character = api.ofType('character')[0];
    assert.equal(attr(api, character, 'is_npc'), '1');
    assert.equal(attr(api, character, 'npc_parse_no_recalc'), '1');
    assert.match(attr(api, character, 'npc_hp_compendium'), /^6 \(1d10\+1\)/);
    // The sheet's Parse stops at a number where it expects text.
    for (const name of ['fort_compendium', 'str_compendium', 'init_compendium', 'xp_compendium']) {
      assert.equal(typeof attr(api, character, name), 'string', name);
    }
    assert.match(api.lastChat(), /press Parse/);
  });
});

describe('abilities', () => {
  it('rolls a full attack: iteratives, multiple attacks and damage', async () => {
    const { api, character } = await imported('hill-giant');
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} atk melee 0`);
    const card = api.lastChat();
    assert.match(card, /greatclub/);
    assert.equal((card.match(/Attack \(/g) || []).length, 2);
  });
  it('marks a critical threat and rolls its confirmation and critical damage', async () => {
    const { api, character } = await imported('orc');
    api.fixRolls((max) => (max === 20 ? 18 : 2));
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} atk melee 0`);
    const card = api.lastChat();
    assert.match(card, /critical threat/);
    assert.match(card, /Confirm critical/);
    assert.match(card, /Critical damage \(×2\)/);
  });
  it('works after the journal is renamed', async () => {
    const { api, character } = await imported('orc');
    character.set('name', 'Renamed Orc');
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} save will`);
    assert.match(api.lastChat(), /Will save/);
  });
  it('adds selected tokens to the turn order', async () => {
    const { api, token, character } = await imported('wolf');
    await run(api, `!creaturegen act ${character.id} init`, [token]);
    const order = JSON.parse(api.campaign.attrs.turnorder);
    assert.equal(order[0].id, token.id);
  });
  it('lists spells with Archives of Nethys links and a concentration check', async () => {
    const { api, character } = await imported('lich');
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} spells`);
    const card = api.lastChat();
    assert.match(card, /aonprd\.com\/SpellDisplay\.aspx\?ItemName=/);
    assert.match(card, /Concentration/);
  });
  it('lets the player who controls a creature use it, and nobody else', async () => {
    const api = start();
    const token = creatureToken(api, 'wolf');
    await run(api, '!creaturegen --player Player One', [token]);
    const character = api.ofType('character')[0];
    api.add('player', { _id: 'p2', displayname: 'Other' });
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} save fort`, [], 'p2');
    assert.match(api.lastChat(), /do not control/);
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} save fort`, [], 'p1');
    assert.match(api.allChat(), /Fortitude save/);
  });
  it('shows every card without translation keys', async () => {
    const { api, character } = await imported('succubus');
    for (const what of [
      'attacks',
      'skills',
      'spells',
      'specials',
      'statblock',
      'describe',
      'cmb',
      'check str',
      'skill 0',
      'sa 0',
      'conc 0',
    ]) {
      await run(api, `!creaturegen act ${character.id} ${what}`);
    }
    assert.doesNotMatch(api.allChat(), KEY_LEAK);
    assert.doesNotMatch(api.allChat(), /Unknown creature action/);
  });
  it('explains a button that asks for something the creature does not have', async () => {
    const { api, character } = await imported('wolf');
    const cases = [
      ['atk melee 99', /That attack is not on this creature/],
      ['atk psychic 0', /That attack is not on this creature/],
      ['save luck', /Unknown creature action: save luck/],
      ['skill 99', /Unknown creature action: skill 99/],
      ['check luck', /Unknown creature action: check luck/],
      ['conc 0', /Unknown creature action: conc 0/],
      ['cl 0', /Unknown creature action: cl 0/],
      ['sa 99', /Unknown creature action: sa 99/],
      ['dance', /Unknown creature action: dance/],
    ];
    for (const [what, expected] of cases) {
      api.chat.length = 0;
      await run(api, `!creaturegen act ${character.id} ${what}`);
      assert.equal(api.chat.length, 1, what);
      assert.match(api.lastChat(), expected);
    }
  });
  it('refuses names built into JavaScript, from a player too', async () => {
    const api = start();
    const token = creatureToken(api, 'wolf');
    await run(api, '!creaturegen --player Player One', [token]);
    const character = api.ofType('character')[0];
    const cases = [
      ['constructor', /Unknown creature action: constructor/],
      ['__proto__', /Unknown creature action: __proto__/],
      ['atk constructor', /That attack is not on this creature/],
      ['atk __proto__ 0', /That attack is not on this creature/],
    ];
    for (const playerid of ['gm1', 'p1']) {
      for (const [what, expected] of cases) {
        api.chat.length = 0;
        api.logs.length = 0;
        await run(api, `!creaturegen act ${character.id} ${what}`, [], playerid);
        assert.equal(api.chat.length, 1, `${playerid}: ${what}`);
        assert.match(api.lastChat(), expected);
        assert.deepEqual(api.logs, [], 'no error in the API console');
      }
    }
  });
  it('explains a button whose journal is gone or was never CreatureGen’s', async () => {
    const api = start();
    await run(api, '!creaturegen act -gone save will');
    assert.match(api.lastChat(), /That journal no longer exists/);
    const own = api.add('character', { name: 'Hand made', controlledby: '' });
    await run(api, `!creaturegen act ${own.id} save will`);
    assert.match(api.lastChat(), /no CreatureGen 2 data/);
  });
  it('rolls a caster level check', async () => {
    const { api, character } = await imported('lich');
    const { cl } = api.sandbox.CreatureGen.creature(character.id).spellBlocks[0];
    assert.equal(typeof cl, 'number');
    api.fixRolls((max) => (max === 20 ? 10 : undefined));
    api.chat.length = 0;
    await run(api, `!creaturegen act ${character.id} cl 0`);
    assert.match(api.lastChat(), new RegExp(String.raw`\b${10 + cl}\b`));
  });
  it('rolling initiative again replaces the token’s turn and keeps the others', async () => {
    const { api, token, character } = await imported('wolf');
    const other = { id: '-other', pr: 12, custom: '' };
    api.campaign.attrs.turnorder = JSON.stringify([other]);
    const { init } = api.sandbox.CreatureGen.creature(character.id);
    for (const roll of [5, 17]) {
      api.fixRolls((max) => (max === 20 ? roll : undefined));
      await run(api, `!creaturegen act ${character.id} init`, [token]);
    }
    const order = JSON.parse(api.campaign.attrs.turnorder);
    assert.deepEqual(order[0], other);
    assert.equal(order.length, 2);
    assert.equal(Number(order[1].pr), 17 + init);
  });
  it('starts a new turn order when the old one cannot be read', async () => {
    const { api, token, character } = await imported('wolf');
    for (const broken of ['{not json', '{"id":"x"}']) {
      api.campaign.attrs.turnorder = broken;
      await run(api, `!creaturegen act ${character.id} init`, [token]);
      const order = JSON.parse(api.campaign.attrs.turnorder);
      assert.deepEqual(
        order.map((e) => e.id),
        [token.id]
      );
    }
  });
});

describe('the API for other Mods', () => {
  it('reads a statblock without touching the game', () => {
    const api = start();
    const before = api.objects.size;
    const creature = api.sandbox.CreatureGen.parse(statblock('orc'));
    assert.equal(creature.name, 'Orc');
    assert.ok(!api.sandbox.CreatureGen.parse('Not a statblock'));
    assert.equal(api.objects.size, before);
  });
  it('returns a journal’s creature, or nothing for any other', async () => {
    const { api, character } = await imported('ogre');
    assert.equal(api.sandbox.CreatureGen.creature(character.id).name, 'Ogre');
    assert.ok(!api.sandbox.CreatureGen.creature('-none'));
  });
});

describe('--update', () => {
  it('rebuilds a 1.32 journal: new abilities, the GM’s own kept', async () => {
    const api = start();
    const character = api.add('character', { name: 'old orc', gmnotes: '' });
    api.add('attribute', { characterid: character.id, name: 'CGen_CGEN', current: 'true' });
    for (const name of ['INIT', 'F', 'ATK_falchion', 'Attacks', 'SK-Intimidate', 'My Macro']) {
      api.add('ability', { characterid: character.id, name, action: '/w gm old' });
    }
    const token = creatureToken(api, 'orc', { represents: character.id });
    await run(api, '!creaturegen --update', [token]);
    const names = abilities(api, character).map((a) => a.name);
    assert.ok(names.includes('My Macro'));
    assert.ok(!names.includes('INIT'));
    assert.ok(!names.includes('ATK_falchion'));
    assert.ok(names.includes('Init'));
    assert.equal(character.attrs.name, 'old orc');
    assert.match(character.attrs.gmnotes, /Orc CR 1\/3/);
  });
  it('rebuilds a 2.0 journal from its edited statblock and keeps the token’s wounds', async () => {
    const { api, token, character } = await imported('orc');
    api.add('ability', { characterid: character.id, name: 'Mine', action: 'hi' });
    token.set('bar1_value', 2);
    character.set('gmnotes', asGmNotes(statblock('orc').replace('hp 6', 'hp 9')));
    await run(api, '!creaturegen --update', [token]);
    assert.equal(attr(api, character, 'CGen_hp'), 9);
    assert.equal(token.attrs.bar1_max, 9);
    assert.equal(token.attrs.bar1_value, 2);
    const names = abilities(api, character).map((a) => a.name);
    assert.equal(names.filter((n) => n === 'Init').length, 1);
    assert.ok(names.includes('Mine'));
  });
  it('leaves a token alone when it has no CreatureGen journal', async () => {
    const api = start();
    const own = api.add('character', { name: 'Hand made' });
    const loose = creatureToken(api, 'wolf', { name: 'Loose' });
    const linked = creatureToken(api, 'wolf', { name: 'Linked', represents: own.id });
    await run(api, '!creaturegen --update', [loose, linked]);
    assert.match(api.allChat(), /does not represent a journal/);
    assert.match(api.allChat(), /not made by CreatureGen/);
    assert.equal(api.ofType('ability').length, 0);
  });
  it('rebuilds from the token when the journal has lost its statblock', async () => {
    const { api, token, character } = await imported('wolf');
    character.attrs.gmnotes = '';
    await run(api, '!creaturegen --update', [token]);
    assert.match(unescape(character.attrs.gmnotes), /Wolf/i);
    character.attrs.gmnotes = '';
    token.attrs.gmnotes = '';
    api.chat.length = 0;
    await run(api, '!creaturegen --update', [token]);
    assert.match(api.allChat(), /No statblock was found in its GM notes/);
  });
  it('keeps a token at full health at full when the hit points change', async () => {
    const { api, token, character } = await imported('orc');
    assert.equal(token.attrs.bar1_value, 6);
    character.set('gmnotes', asGmNotes(statblock('orc').replace('hp 6', 'hp 9')));
    await run(api, '!creaturegen --update', [token]);
    assert.equal(token.attrs.bar1_max, 9);
    assert.equal(token.attrs.bar1_value, 9);
  });
});

describe('shared journals', () => {
  /**
   * Lists the tokens that represent a character.
   *
   * @param {object} api Sandbox.
   * @param {object} character Character.
   * @returns {object[]} Tokens.
   */
  const tokensOf = (api, character) =>
    api.ofType('graphic').filter((g) => g.attrs.represents === character.id);

  it('gives tokens with the same statblock one journal, each with its own bars', async () => {
    const api = start();
    const tokens = Array.from({ length: 4 }, () => creatureToken(api, 'goblin'));
    await run(api, '!creaturegen', tokens);
    const characters = api.ofType('character');
    assert.equal(characters.length, 1);
    assert.equal(tokensOf(api, characters[0]).length, 4);
    for (const token of tokens) {
      assert.equal(token.attrs.name, 'Goblin');
      assert.equal(token.attrs.bar1_value, 6);
      assert.equal(token.attrs.bar1_link, '');
    }
    assert.equal(api.defaultTokens.size, 1);
    const card = api.lastChat();
    assert.match(card, /linked to the journal already there/);
    assert.match(card, /Made: 1\. Linked to a journal already there: 3\. Failed: 0\./);
    assert.doesNotMatch(card, KEY_LEAK);
  });
  it('makes a second journal when the statblock differs', async () => {
    const api = start();
    const plain = creatureToken(api, 'goblin');
    const tough = addToken(api, {
      gmnotes: asGmNotes(statblock('goblin').replace('hp 6 (1d10+1)', 'hp 11 (1d10+6)')),
    });
    await run(api, '!creaturegen', [plain, tough]);
    assert.equal(api.ofType('character').length, 2);
    assert.equal(tough.attrs.bar1_value, 11);
  });
  it('joins a journal made by an earlier import', async () => {
    const { api, character } = await imported('goblin');
    const later = creatureToken(api, 'goblin');
    await run(api, '!creaturegen', [later]);
    assert.equal(api.ofType('character').length, 1);
    assert.equal(later.attrs.represents, character.id);
  });
  it('takes an imported token back to its own journal instead of leaving it empty', async () => {
    const { api, token, character } = await imported('goblin');
    await run(api, '!creaturegen', [token]);
    assert.equal(api.ofType('character').length, 1);
    assert.equal(token.attrs.represents, character.id);
  });
  it('shares by name alone when asked: the first journal is kept', async () => {
    const api = start();
    await run(api, '!creaturegen config shareJournals name');
    const plain = creatureToken(api, 'goblin');
    const tough = addToken(api, {
      gmnotes: asGmNotes(statblock('goblin').replace('hp 6 (1d10+1)', 'hp 11 (1d10+6)')),
    });
    await run(api, '!creaturegen', [plain, tough]);
    const characters = api.ofType('character');
    assert.equal(characters.length, 1);
    assert.equal(attr(api, characters[0], 'CGen_hp'), 6);
    assert.equal(tough.attrs.represents, characters[0].id);
    assert.equal(tough.attrs.bar1_value, 6);
    assert.match(api.lastChat(), /statblock differs from the journal’s, so it was not used/);
  });
  it('gives each token its own journal when sharing is off', async () => {
    const api = start();
    await run(api, '!creaturegen config shareJournals never');
    const tokens = Array.from({ length: 3 }, () => creatureToken(api, 'goblin'));
    await run(api, '!creaturegen', tokens);
    assert.equal(api.ofType('character').length, 3);
    assert.match(api.lastChat(), /Made or updated: 3\. Failed: 0\./);
  });
  it('rolls hit points for each token that shares a journal', async () => {
    const api = start();
    await run(api, '!creaturegen config hitPoints roll');
    let face = 0;
    api.fixRolls(() => (face++ % 10) + 1);
    const tokens = Array.from({ length: 3 }, () => creatureToken(api, 'goblin'));
    await run(api, '!creaturegen', tokens);
    assert.equal(api.ofType('character').length, 1);
    const hps = tokens.map((t) => t.attrs.bar1_value);
    for (const hp of hps) {
      assert.ok(hp >= 2 && hp <= 11, `goblin hp ${hp}`);
    }
    assert.equal(new Set(hps).size, 3, `rolled ${hps}`);
  });
  it('does not share a GM’s journal with a player’s creature', async () => {
    const api = start();
    const mine = creatureToken(api, 'wolf');
    const theirs = creatureToken(api, 'wolf');
    await run(api, '!creaturegen', [mine]);
    await run(api, '!creaturegen --player Player One', [theirs]);
    assert.equal(api.ofType('character').length, 2);
    assert.equal(theirs.attrs.controlledby, 'p1');
    assert.notEqual(theirs.attrs.represents, mine.attrs.represents);
  });
  it('never takes over a journal CreatureGen did not make', async () => {
    const api = start();
    const own = api.add('character', { name: 'Goblin', controlledby: '' });
    const token = creatureToken(api, 'goblin');
    await run(api, '!creaturegen', [token]);
    assert.equal(api.ofType('character').length, 2);
    assert.notEqual(token.attrs.represents, own.id);
  });
  it('joins the journal chosen with --name', async () => {
    const api = start();
    const first = creatureToken(api, 'goblin');
    await run(api, '!creaturegen --name Goblin Raider', [first]);
    const second = creatureToken(api, 'goblin');
    await run(api, '!creaturegen --name goblin raider', [second]);
    assert.equal(api.ofType('character').length, 1);
    assert.equal(second.attrs.represents, first.attrs.represents);
    assert.equal(second.attrs.name, 'Goblin Raider');
  });
  it('updates a shared journal for every token, refreshing only the selected bars', async () => {
    const api = start();
    const [a, b] = [creatureToken(api, 'goblin'), creatureToken(api, 'goblin')];
    await run(api, '!creaturegen', [a, b]);
    const character = api.ofType('character')[0];
    character.set(
      'gmnotes',
      asGmNotes(statblock('goblin').replace('hp 6 (1d10+1)', 'hp 9 (1d10+4)'))
    );
    await run(api, '!creaturegen --update', [a]);
    assert.equal(attr(api, character, 'CGen_hp'), 9);
    assert.equal(a.attrs.bar1_max, 9);
    assert.equal(b.attrs.bar1_max, 6);
  });
  it('says in a check which tokens would share a journal', async () => {
    const api = start();
    const tokens = [creatureToken(api, 'goblin'), creatureToken(api, 'goblin')];
    tokens.push(
      addToken(api, {
        gmnotes: asGmNotes(statblock('goblin').replace('hp 6 (1d10+1)', 'hp 11 (1d10+6)')),
      })
    );
    await run(api, '!creaturegen check', tokens);
    let card = api.lastChat();
    assert.equal(api.ofType('character').length, 0);
    assert.match(card, /an import would make a journal/);
    assert.match(card, /an import would link it to the journal Goblin(?!,)/);
    await run(api, '!creaturegen', [tokens[0]]);
    await run(api, '!creaturegen config shareJournals name');
    await run(api, '!creaturegen check', [tokens[2]]);
    card = api.lastChat();
    assert.match(card, /an import would link it to the journal Goblin, whose statblock differs/);
  });
  it('accepts the setting’s three values and refuses others', async () => {
    const api = start();
    assert.equal(api.cgState().settings.shareJournals, 'match');
    await run(api, '!creaturegen config shareJournals never');
    assert.equal(api.cgState().settings.shareJournals, 'never');
    await run(api, '!creaturegen config shareJournals sometimes');
    assert.equal(api.cgState().settings.shareJournals, 'never');
  });
  it('gives a game from 2.0.0 the default', () => {
    const api = start({ state: { CreatureGen: { schemaVersion: 1, settings: { hpBar: '2' } } } });
    assert.equal(api.cgState().settings.shareJournals, 'match');
    assert.equal(api.cgState().settings.hpBar, '2');
  });
});

describe('settings and menus', () => {
  it('changes a setting and refuses a bad one', async () => {
    const api = start();
    await run(api, '!creaturegen config cardStyle compact');
    assert.equal(api.cgState().settings.cardStyle, 'compact');
    await run(api, '!creaturegen config cardStyle huge');
    assert.match(api.lastChat(), /not valid/);
  });
  it('answers 1.32’s -set-design with a pointer to the settings', async () => {
    const api = start();
    await run(api, '!CreatureGen -set-design Fancy');
    assert.match(api.lastChat(), /Card designs from 1\.32 are gone/);
  });
  it('answers 1.32’s -dmesg, an unknown word and an update with nothing selected', async () => {
    const api = start();
    await run(api, '!CreatureGen -dmesg');
    assert.match(api.lastChat(), /debug log from 1\.32 is gone/);
    await run(api, '!creaturegen frobnicate now');
    assert.match(api.lastChat(), /Unknown command: !creaturegen frobnicate now/);
    api.chat.length = 0;
    await run(api, '!creaturegen --update');
    assert.equal(api.chat.length, 1);
    assert.doesNotMatch(api.lastChat(), /Unknown command/);
  });
  it('shows the menu, settings and help without translation keys', async () => {
    const api = start();
    await run(api, '!creaturegen');
    await run(api, '!creaturegen config');
    await run(api, '!creaturegen help');
    assert.doesNotMatch(api.allChat(), KEY_LEAK);
  });
  it('applies One-Click options once, so a later chat change is kept', async () => {
    const globalconfig = {
      CreatureGen: { useroptions: { hpBar: '2', cardStyle: 'compact', vision: false } },
    };
    const api = start({ globalconfig });
    assert.equal(api.cgState().settings.hpBar, '2');
    assert.equal(api.cgState().settings.cardStyle, 'compact');
    assert.equal(api.cgState().settings.vision, false);
    await run(api, '!creaturegen config hpBar 3');
    api.ready();
    assert.equal(api.cgState().settings.hpBar, '3');
  });
  it('turns a setting off when its One-Click checkbox arrives unticked as an empty string', () => {
    const globalconfig = { CreatureGen: { useroptions: { vision: '' } } };
    const api = start({ globalconfig });
    assert.equal(api.cgState().settings.vision, false);
  });
  it('refuses a language CreatureGen does not have, keeping the one in use', async () => {
    const api = start();
    await run(api, '!creaturegen config language fr');
    const notes = () => api.ofType('handout').map((h) => h.attrs.notes);
    const before = notes();
    for (const typed of ['klingon', 'constructor', '__proto__', 'toString', '']) {
      api.chat.length = 0;
      await run(api, `!creaturegen config language ${typed || '--'}`);
      assert.equal(api.cgState().settings.language, 'fr', typed);
      assert.match(api.lastChat(), /language/, typed);
      assert.doesNotMatch(api.lastChat(), KEY_LEAK, typed);
    }
    assert.deepEqual(notes(), before);
    await run(api, '!creaturegen config language constructor');
    assert.match(api.lastChat(), /language constructor/);
    // An alias, or a code in any case, is still taken
    await run(api, '!creaturegen config language EN');
    assert.equal(api.cgState().settings.language, 'en-US');
    await run(api, '!creaturegen config language klingon');
    assert.match(api.lastChat(), /That setting or value is not valid: language klingon/);
  });
  it('refuses a sheet template named after something built into JavaScript', async () => {
    const api = start();
    await run(api, '!creaturegen config profile My sheet');
    for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      await run(api, `!creaturegen config profile ${name}`);
      assert.match(api.lastChat(), new RegExp(`not valid: profile ${name}`));
      await run(api, `!creaturegen template pf1-roll20 ${name}`);
      assert.match(api.lastChat(), new RegExp(`not valid: profile ${name}`));
    }
    assert.equal(api.cgState().settings.profile, 'My sheet');
    assert.equal(api.ofType('handout').filter((h) => /Template/.test(h.attrs.name)).length, 0);
    await run(api, '!creaturegen template constructor');
    assert.match(api.lastChat(), /There is no built-in sheet template/);
    // Only whole names are refused
    await run(api, '!creaturegen config profile constructor sheet');
    assert.equal(api.cgState().settings.profile, 'constructor sheet');
  });
  it('makes no template handout with a name too long to choose', async () => {
    const api = start();
    await run(api, `!creaturegen template pf1-roll20 ${'x'.repeat(81)}`);
    assert.match(api.lastChat(), /not valid: profile x/);
    assert.equal(api.ofType('handout').filter((h) => /Template/.test(h.attrs.name)).length, 0);
  });
  it('puts a saved sheet template named after something built in back to none', () => {
    const state = { CreatureGen: { schemaVersion: 1, settings: { profile: 'constructor' } } };
    assert.equal(boot({ state }).cgState().settings.profile, 'none');
  });
  it('keeps the language when the One-Click option names one it does not have', () => {
    for (const language of ['klingon', 'constructor']) {
      const api = boot({
        state: { CreatureGen: { schemaVersion: 1, settings: { language: 'fr' } } },
        globalconfig: { creaturegen: { useroptions: { language } } },
      });
      assert.equal(api.cgState().settings.language, 'fr');
    }
  });
  it('puts a saved language it does not have back to English', () => {
    for (const language of ['klingon', 'constructor', '__proto__', {}]) {
      const api = boot({ state: { CreatureGen: { schemaVersion: 1, settings: { language } } } });
      assert.equal(api.cgState().settings.language, 'en-US');
    }
  });
  it('works in every language without translation keys', async () => {
    const codes = ['af', 'ca', 'zh-TW', 'cs', 'da', 'nl', 'fi', 'fr', 'de', 'el', 'he', 'hu'];
    codes.push('it', 'ja', 'ko', 'pl', 'pt-PT', 'pt-BR', 'ru', 'es', 'sv', 'tr', 'uk');
    for (const code of codes) {
      const api = start();
      await run(api, `!creaturegen config language ${code}`);
      await run(api, '!creaturegen config cardStyle compact');
      await run(api, '!creaturegen config profile pf1-community');
      const token = creatureToken(api, 'troll');
      await run(api, '!creaturegen', [token]);
      const character = api.ofType('character')[0];
      await run(api, `!creaturegen act ${character.id} atk melee 0`);
      await run(api, '!creaturegen check', [token]);
      await run(api, '!creaturegen deck');
      await run(api, '!creaturegen config');
      const handouts = api.ofType('handout').map((h) => h.attrs.notes || '');
      assert.doesNotMatch(api.allChat(), KEY_LEAK, code);
      assert.doesNotMatch(handouts.join('\n'), KEY_LEAK, code);
      assert.doesNotMatch(handouts.join('\n'), /Quick start|Troubleshooting/, code);
    }
  });
});

describe('in a right-to-left language', () => {
  const LTR = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';
  const COMMANDS = [
    '',
    'menu',
    'config',
    'help',
    'check',
    'deck',
    'dance',
    'debug',
    '--set-design',
    '--from-handout Nowhere',
    '--from-handout',
    '--player Nobody',
    '--update',
    'template nope',
    'template pf1-roll20',
    'template pf1-roll20',
    'config language klingon',
  ];
  const ACTS = [
    'attacks',
    'atk melee 0',
    'atk ranged 0',
    'save will',
    'skills',
    'skill 0',
    'check str',
    'spells',
    'conc 0',
    'cl 0',
    'specials',
    'sa 0',
    'sa 0 show',
    'statblock',
    'describe',
    'cmb',
    'init',
    'dance',
  ];

  /**
   * Runs a spread of commands in a language.
   *
   * @param {string} language Locale code.
   * @returns {Promise<{api: object, html: string[], of: Function}>} Sandbox, every chat message, and the last message of a command.
   */
  async function spread(language) {
    const { api, token, character } = await imported('succubus');
    await run(api, `!creaturegen config language ${language}`);
    api.chat.length = 0;
    const replies = new Map();
    const send = async (command, selected = []) => {
      const before = api.chat.length;
      await run(api, `!creaturegen ${command}`.trim(), selected);
      assert.ok(api.chat.length > before, `${command} answers`);
      replies.set(command, api.lastChat());
    };
    for (const command of COMMANDS) {
      await send(command);
    }
    await send('check ', [token]);
    await send('--update ', [token]);
    for (const act of ACTS) {
      await send(`act ${character.id} ${act}`, [token]);
    }
    const of = (command) =>
      replies.get(command) ?? replies.get(`act ${character.id} ${command}`) ?? '';
    return { api, html: api.chat.map((c) => c.text), of };
  }

  it('every card, warning and error runs right to left', async () => {
    const { html } = await spread('he');
    assert.ok(html.length > 30);
    for (const text of html) {
      const box = /<div style="([^"]*)"/.exec(text)[1];
      assert.match(box, /direction:rtl;text-align:right;$/, text.slice(0, 300));
    }
  });
  it('the welcome and ready cards do too', () => {
    const settings = { language: 'he', showReadyMessage: true };
    for (const state of [
      { CreatureGen: { schemaVersion: 1, settings } },
      { cgen_design: 'x', CreatureGen: { schemaVersion: 1, settings } },
    ]) {
      assert.match(boot({ state }).chat[0].text, /^\/w gm <div style="[^"]*direction:rtl;/);
    }
  });
  it('values sit on the left, opposite their labels', async () => {
    const { of } = await spread('he');
    assert.match(of('atk melee 0'), /<td style="text-align:left;vertical-align:top">/);
    assert.doesNotMatch(of('atk melee 0'), /<td style="text-align:right/);
  });
  it('the creature’s own text, always English, stays left to right', async () => {
    const { of } = await spread('he');
    assert.match(of('sa 0'), /<div style="direction:ltr;text-align:left;">[A-Z]/);
    assert.match(of('describe'), /<div style="direction:ltr;text-align:left;"><em>/);
  });
  it('the statblock’s values and attack names keep their own order', async () => {
    const { of } = await spread('he');
    const words = (command) =>
      of(command)
        .replaceAll(/<[^>]*>/g, '')
        .replaceAll('\u200E', '');
    assert.match(words('attacks'), /\u20662 claws \+11\u2069/);
    assert.match(words('attacks'), /\u2066CMD 22\u2069/);
    assert.match(words('statblock'), /\u206630 ft., fly 50 ft. \(average\)\u2069/);
    assert.match(words('statblock'), /\u20662 claws \+11\u2069/);
    assert.match(words('specials'), /\u206610\/cold iron or good\u2069/);
    assert.match(words('spells'), /\u20661\/day\u2069/);
    assert.match(words('atk melee 0'), /\u2066claws 1\u2069/);
  });
  it('a bonus keeps its sign on its left', async () => {
    const { of } = await spread('he');
    assert.match(of('atk melee 0'), /\(\u200E\+\d+\)/);
    assert.match(of('attacks'), /\u200E\+\d/);
    for (const text of [of('skills'), of('statblock')]) {
      const words = text.replaceAll(/<[^>]*>/g, ' ');
      assert.match(words, /\u200E[+-]\d/);
      assert.doesNotMatch(words, /[^\p{L}\p{N}\u200E][+-]\d/u);
    }
  });
  it('commands in the text stay left to right, and links are left alone', async () => {
    const { html, of } = await spread('he');
    assert.match(of('dance'), /direction:rtl/);
    assert.ok(
      of('config language klingon').includes(`<span style="${LTR}">!creaturegen config</span>`)
    );
    assert.ok(of('--from-handout').includes(`<span style="${LTR}">--from-handout</span>`));
    assert.ok(of('help').includes(`<code style="${LTR}">!creaturegen --from-handout &lt;`));
    assert.doesNotMatch(of('help'), /<code>/);
    for (const text of html) {
      assert.doesNotMatch(text, /="[^"]*(?:<span|[\u200E\u2066])/, 'no link or style is touched');
    }
    assert.match(of('menu'), /href="!creaturegen --update"/);
  });
  it('the handouts keep commands left to right, and table headings right', async () => {
    const { api } = await spread('he');
    const notes = (name) =>
      api.ofType('handout').find((h) => h.attrs.name === `CreatureGen - ${name}`).attrs.notes;
    const help = notes('Help');
    assert.ok(help.includes(`<span style="${LTR}">!creaturegen --update</span>`));
    assert.ok(help.includes(`${LTR}">!creaturegen --update</code>`));
    assert.match(help, /<pre style="[^"]*direction:ltr;text-align:left;">extends/);
    assert.match(help, /<th style="[^"]*text-align:right;">/);
    for (const name of ['Help', 'Command Deck', 'Check']) {
      assert.match(notes(name), /^<div style="[^"]*direction:rtl;text-align:right;">/, name);
      assert.doesNotMatch(notes(name), /="[^"]*<span/, name);
    }
  });
  it('other languages get no direction at all', async () => {
    for (const language of ['en-US', 'fr', 'ja']) {
      const { api, html } = await spread(language);
      const notes = api.ofType('handout').map((h) => h.attrs.notes);
      for (const text of [...html, ...notes]) {
        assert.doesNotMatch(text, /direction:|unicode-bidi|[\u200E\u2066-\u2069]/, language);
      }
    }
  });
});
