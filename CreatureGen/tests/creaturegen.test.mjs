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

describe('start-up', () => {
  it('logs its version, makes the handouts and greets the GM', () => {
    const api = start();
    assert.match(api.logs[0], /CreatureGen v2\.0\.0/);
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
    assert.ok(api.defaultTokens.has(character.id));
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
  it('keeps a token at full health at full when the hit points change', async () => {
    const { api, token, character } = await imported('orc');
    assert.equal(token.attrs.bar1_value, 6);
    character.set('gmnotes', asGmNotes(statblock('orc').replace('hp 6', 'hp 9')));
    await run(api, '!creaturegen --update', [token]);
    assert.equal(token.attrs.bar1_max, 9);
    assert.equal(token.attrs.bar1_value, 9);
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
