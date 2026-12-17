// Sandbox tests of what goes wrong or is out of the ordinary: failed imports,
// damaged data, odd creatures, and the start-up repairs.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addToken, asGmNotes, attr, creatureToken, run, start, statblock } from './helpers.mjs';
import { createSandbox } from './roll20-stub.mjs';

// A creature with no skills or description, rider damage and two spell blocks.
const ODD = [
  'Oddity CR 3',
  'XP 800',
  'N Medium aberration',
  'Init +1; Senses low-light vision; Perception +0',
  'DEFENSE',
  'AC 14, touch 11, flat-footed 13 (+1 Dex, +3 natural)',
  'hp 30 (4d8+12)',
  'Fort +4, Ref +2, Will +4',
  'OFFENSE',
  'Speed 30 ft.',
  'Melee flame bite +6 (1d6+3 plus 1d6 fire and grab), tail +1 (trip)',
  'Spell-Like Abilities (CL 4th; concentration +6)',
  'At will—light',
  'Sorcerer Spells Known (CL 2nd; concentration +4)',
  '1st (3/day)—magic missile',
  'STATISTICS',
  'Str 16, Dex 13, Con 16, Int 5, Wis 10, Cha 14',
  'Base Atk +3; CMB +6; CMD 17',
].join('\n');

/**
 * Imports a statblock and returns a function that runs the creature's actions.
 *
 * @param {string} text Statblock.
 * @returns {Promise<{api: object, token: object, character: object, act: Function}>} Parts.
 */
async function made(text) {
  const api = start();
  const token = addToken(api, { gmnotes: asGmNotes(text) });
  await run(api, '!creaturegen', [token]);
  const [character] = api.ofType('character');
  assert.ok(character, api.lastChat());
  const act = async (what) => {
    await run(api, `!creaturegen act ${character.id} ${what}`, [token]);
    return api
      .lastChat()
      .replaceAll(/<[^>]*>/g, ' ')
      .replaceAll(/\s+/g, ' ');
  };
  return { api, token, character, act };
}

/**
 * Starts the Mod in a game that already has something in it.
 *
 * @param {(api: object) => void} prepare Adds to the game before start-up.
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox.
 */
function startWith(prepare, options = {}) {
  const api = createSandbox(options);
  prepare(api);
  api.ready();
  return api;
}

describe('an unusual creature', () => {
  it('rolls the extra dice of an attack and names its other effects', async () => {
    const { api, act } = await made(ODD);
    api.fixRolls((sides) => (sides === 20 ? 10 : 4));
    const card = await act('atk melee 0');
    assert.match(card, /flame bite Attack \(\+6\) 16 Damage 7 \+ 4 fire plus grab/);
    assert.match(card, /tail Attack \(\+1\) 11/);
    assert.match(card, /plus trip/);
  });
  it('says so when it has no skills, or no description', async () => {
    const { api, act } = await made(ODD);
    assert.match(await act('skills'), /No skills listed\./);
    assert.match(await act('describe'), /This creature has no description\./);
    assert.match(api.lastChat(), /^\/w gm /, 'players are not told');
  });
  it('shows every spell block, and checks concentration for the one asked for', async () => {
    const { api, act } = await made(ODD);
    const card = await act('spells');
    assert.match(card, /Spell-Like Abilities .*light.*Sorcerer Spells Known .*magic missile/i);
    api.fixRolls(() => 10);
    assert.match(await act('conc 0'), /\(\+6\) 16/);
    assert.match(await act('conc 1'), /\(\+4\) 14/);
  });
  it('is warned about in the report when parts are missing', async () => {
    const { api } = await made(ODD.replace(/^Fort .*\n/m, '').replace(/^Str .*\n/m, ''));
    assert.match(api.lastChat(), /Fort, Ref, Will/);
    assert.match(api.lastChat(), /Str, Dex, Con, Int, Wis, Cha/);
    assert.match(api.lastChat(), /Made or updated: 1\./);
  });
  it('gets a size from its space when none is given, and the GM is told', async () => {
    for (const [space, squares] of [
      ['20 ft.', 4],
      ['30 ft.', 6],
    ]) {
      const text = ODD.replace('N Medium aberration', '').replace(
        'Speed 30 ft.',
        `Speed 30 ft.\nSpace ${space}; Reach 15 ft.`
      );
      const { api, token } = await made(text);
      assert.match(api.lastChat(), space === '20 ft.' ? /Gargantuan/ : /Colossal/);
      assert.equal(token.attrs.width, squares * 70, space);
    }
  });
});

describe('when something goes wrong', () => {
  it('one token that fails is reported, and the others are still imported', async () => {
    const api = start();
    const bad = creatureToken(api, 'wolf', { name: 'Broken' });
    const get = bad.get.bind(bad);
    bad.get = (key, ...rest) => {
      if (key === 'imgsrc') {
        throw new Error('Roll20 said no');
      }
      return get(key, ...rest);
    };
    await run(api, '!creaturegen', [bad, creatureToken(api, 'goblin')]);
    assert.match(api.lastChat(), /✘ Broken: Roll20 said no/);
    assert.match(api.lastChat(), /Made or updated: 1\. Failed: 1\./);
    assert.ok(api.logs.some((l) => /import failed.*Roll20 said no/.test(l)));
  });
  it('a journal whose stored creature is damaged says how to rebuild it', async () => {
    for (const damaged of ['not JSON', '[]', '{}', '']) {
      const { api, character, act } = await made(ODD);
      const data = api
        .ofType('attribute')
        .find((a) => a.attrs.name === 'CGen_data' && a.attrs.characterid === character.id);
      data.attrs.current = damaged;
      assert.match(await act('attacks'), /no CreatureGen 2 data/, damaged);
      assert.equal(api.sandbox.CreatureGen.creature(character.id), null, damaged);
    }
  });
  it('the CreatureGen object gives null for text that is no creature', () => {
    const { CreatureGen } = start().sandbox;
    assert.equal(CreatureGen.parse('just a rock'), null);
    assert.equal(CreatureGen.parse(null), null);
    assert.equal(CreatureGen.creature('-nobody'), null);
    assert.equal(CreatureGen.parse(statblock('orc')).name, 'Orc');
  });
  it('an error in a drop on the map is logged, and the sandbox lives on', async () => {
    const { api, character } = await made(ODD);
    const real = api.sandbox.findObjs;
    api.sandbox.findObjs = () => {
      throw new Error('Roll20 said no');
    };
    api.drop('graphic', { _subtype: 'token', _pageid: 'page1', represents: character.id });
    await api.settle();
    api.sandbox.findObjs = real;
    assert.ok(api.logs.some((l) => /add:graphic failed.*Roll20 said no/.test(l)));
    await run(api, '!creaturegen menu');
    assert.match(api.lastChat(), /href="!creaturegen config"/);
  });
  it('a state another Mod wiped is made again, with the defaults', async () => {
    const api = start();
    await run(api, '!creaturegen config language fr');
    delete api.sandbox.state.CreatureGen;
    await run(api, '!creaturegen menu');
    assert.equal(api.cgState().settings.language, 'en-US');
    assert.match(api.lastChat(), /Import selected tokens/);
  });
  it('a missing sheet template is reported, and the journal is still made', async () => {
    const api = start();
    await run(api, '!creaturegen config profile Gone');
    await run(api, '!creaturegen', [creatureToken(api, 'orc')]);
    assert.match(api.lastChat(), /The sheet template handout for (?:"|&quot;)Gone/);
    assert.equal(api.ofType('character')[0].attrs.name, 'Orc');
  });
});

describe('what is left alone', () => {
  it('ordinary chat and other Mods’ commands', async () => {
    const api = start();
    const token = creatureToken(api, 'orc');
    await run(api, '!creaturegenerator', [token]);
    await run(api, '!other', [token]);
    assert.equal(api.chat.length, 0);
    assert.equal(api.ofType('character').length, 0);
  });
  it('drawings, removed tokens and other Mods’ tokens dropped on the map', async () => {
    const { api, character } = await made(ODD);
    const drawing = api.drop('graphic', { _subtype: 'card', represents: character.id });
    const stranger = api.add('character', { name: 'Stranger' });
    const other = api.drop('graphic', { _subtype: 'token', represents: stranger.id });
    const gone = api.drop('graphic', { _subtype: 'token', represents: character.id });
    gone.remove();
    await api.settle();
    for (const g of [drawing, other, gone]) {
      assert.equal(g.attrs.bar1_value, undefined);
    }
    assert.ok(!api.logs.some((l) => /failed/.test(l)));
  });
  it('the bars of a token dropped when hit points go on no bar', async () => {
    const { api, character } = await made(ODD);
    await run(api, '!creaturegen config hpBar none');
    const token = api.drop('graphic', { _subtype: 'token', represents: character.id });
    await api.settle();
    assert.equal(token.attrs.bar1_value, undefined);
    assert.equal(token.attrs.bar3_value, undefined);
  });
  it('a name given for several tokens: each keeps its own', async () => {
    const api = start();
    const tokens = [creatureToken(api, 'orc'), creatureToken(api, 'wolf')];
    await run(api, '!creaturegen --name Grak', tokens);
    assert.deepEqual(
      api.ofType('character').map((c) => c.attrs.name),
      ['Orc', 'Wolf']
    );
  });
});

describe('sharing a journal', () => {
  it('a handout imported again with no token makes no second journal', async () => {
    const api = start();
    api.add('handout', { name: 'Odd', notes: asGmNotes(ODD) });
    await run(api, '!creaturegen --from-handout Odd');
    await run(api, '!creaturegen --from-handout Odd');
    assert.equal(api.ofType('character').length, 1);
  });
  it('a player’s second token of a kind is theirs too', async () => {
    const api = start();
    for (let i = 0; i < 2; i += 1) {
      const token = creatureToken(api, 'wolf');
      await run(api, '!creaturegen --player Player One', [token]);
      assert.equal(token.attrs.controlledby, 'p1');
    }
    assert.equal(api.ofType('character').length, 1);
  });
});

describe('the sheet template check', () => {
  it('names a token without a statblock, in chat and in the report', async () => {
    const api = start();
    const rock = addToken(api, { name: 'Rock', gmnotes: 'just a rock' });
    await run(api, '!creaturegen check', [rock, creatureToken(api, 'orc')]);
    assert.match(api.lastChat(), /Rock: No statblock was found/);
    const notes = api.ofType('handout').find((h) => h.attrs.name === 'CreatureGen - Check')
      .attrs.notes;
    assert.match(notes, /Rock<\/h3><p[^>]*>No statblock was found/);
    assert.match(notes, /Orc/);
  });
  it('lists the template lines it cannot read', async () => {
    const api = start();
    api.add('handout', {
      name: 'CreatureGen Template: Mine',
      notes: '<p>hp = HP</p><p>nonsense = x</p><p>= y</p><p>hp</p><p>hp = </p>',
    });
    await run(api, '!creaturegen config profile Mine');
    await run(api, '!creaturegen check');
    assert.match(api.lastChat(), /not understood: nonsense = x; = y; hp; hp =/);
  });
  it('suggests a template when the game’s characters show which sheet it uses', async () => {
    const api = start();
    const hero = api.add('character', { name: 'Hero' });
    api.add('attribute', { characterid: hero.id, name: 'PFSheet_Version', current: '1' });
    for (const name of ['HP', 'AC', 'Fort', 'Ref', 'Will']) {
      api.add('attribute', { characterid: hero.id, name, current: '1' });
    }
    await run(api, '!creaturegen check');
    assert.match(api.lastChat(), /choose the .*Community.* template \(pf1-community\)/);
  });
});

describe('start-up repairs', () => {
  it('spare copies of a handout go, and a lost icon comes back', () => {
    const api = startWith((a) => {
      a.add('handout', { name: 'CreatureGen - Help', notes: 'old', avatar: 'other.png' });
      a.add('handout', { name: 'CreatureGen - Help', notes: 'older' });
    });
    const help = api.ofType('handout').filter((h) => h.attrs.name === 'CreatureGen - Help');
    assert.equal(help.length, 1);
    assert.match(help[0].attrs.avatar, /509616481/);
    assert.match(help[0].attrs.notes, /!creaturegen menu/);
  });
  it('the check handout gets its icon back too', async () => {
    const api = start();
    const handout = api.add('handout', { name: 'CreatureGen - Check', avatar: 'other.png' });
    await run(api, '!creaturegen check');
    assert.match(handout.attrs.avatar, /509616481/);
    assert.match(handout.attrs.notes, /^<div style=/);
  });
  it('damaged One-Click options are ignored, and only those given are used', () => {
    for (const globalconfig of [null, 'x', { creaturegen: 'x' }, { other: {} }]) {
      const api = startWith(() => {}, { globalconfig });
      assert.equal(api.cgState().settings.language, 'en-US');
      assert.ok(api.ofType('handout').length > 0);
    }
    const some = startWith(() => {}, {
      globalconfig: { creaturegen: { useroptions: { language: 'fr', hpBar: 'nonsense' } } },
    });
    assert.equal(some.cgState().settings.language, 'fr');
    assert.equal(some.cgState().settings.hpBar, '1');
  });
  it('starts in a sandbox that gives no version, or no campaign', () => {
    const noCampaign = startWith((a) => {
      a.sandbox.Campaign = () => {
        throw new Error('no campaign');
      };
    });
    const noVersion = startWith(() => {}, { sandboxVersion: null });
    for (const api of [noCampaign, noVersion]) {
      const line = api.logs.find((l) => l.includes('-=> CreatureGen'));
      assert.match(line, /<=- $/, 'no sandbox version shown');
      assert.ok(api.ofType('handout').length > 0);
    }
  });
  it('a skill an update no longer has is cleared from the sheet', async () => {
    const api = start();
    api.add('handout', { name: 'CreatureGen Template: T', notes: '<p>skill:Climb = climb</p>' });
    await run(api, '!creaturegen config profile T');
    const token = addToken(api, { gmnotes: asGmNotes(`${ODD}\nSkills Climb +9`) });
    await run(api, '!creaturegen', [token]);
    const [character] = api.ofType('character');
    assert.equal(attr(api, character, 'climb'), '9');
    character.attrs.gmnotes = asGmNotes(ODD);
    await run(api, '!creaturegen --update', [token]);
    assert.equal(attr(api, character, 'climb'), '');
  });
});

describe('statblocks copied badly', () => {
  const parse = (text) => start().sandbox.CreatureGen.parse(text);

  it('a word hyphenated over two lines is joined', () => {
    const c = parse(ODD.replace('flame bite +6', 'flame bi-\nte +6'));
    assert.equal(c.melee[0][0].name, 'flame bite');
  });
  it('a special ability’s text goes on over later paragraphs', () => {
    const c = parse(
      `${ODD}\nSPECIAL ABILITIES\nStare (Su) It stares.\nIt never blinks.\nBite (Ex) It bites (hard).`
    );
    assert.deepEqual(
      Array.from(c.specialAbilities, (s) => `${s.name}|${s.kind}|${s.text}`),
      ['Stare|Su|It stares. It never blinks.', 'Bite|Ex|It bites (hard).']
    );
  });
  it('a missing close bracket does not lose the attack', () => {
    const c = parse(ODD.replace('tail +1 (trip)', 'tail +1 (1d4'));
    assert.equal(c.melee[0][1].damage.dice, '1d4');
  });
  it('spells on the heading’s own line are read, and other lines end the block', () => {
    const c = parse(
      ODD.replace('At will—light', 'At will—light\nSome other line.\n2/day—darkness').replace(
        'Spells Known (CL 2nd; concentration +4)\n1st (3/day)—magic missile',
        'Spells Known (CL 2nd): 1st—sleep'
      )
    );
    const spells = Array.from(c.spellBlocks, (b) =>
      Array.from(b.levels, (l) => Array.from(l.spells, (s) => s.name).join()).join(';')
    );
    assert.equal(spells.length, 2);
    assert.match(spells[0], /^light/);
    assert.equal(spells[1], 'sleep');
  });
  it('a skill without a bonus keeps its name', () => {
    const c = parse(`${ODD}\nSkills Climb, Stealth +4`);
    assert.deepEqual(
      Array.from(c.skills, (s) => [s.name, s.bonus].join(':')),
      ['Climb:', 'Stealth:4']
    );
  });
});
