// Unit tests for the pure helpers: command reading, abilities, rolls, tokens.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { concentrationFor, optionLabel, swingsOf } from '../src/actions.js';
import { isLegacyAbility } from '../src/build/plan.js';
import { readProfile, templateKey } from '../src/build/profiles.js';
import { TEMPLATES } from '../src/build/templates.js';
import { spaceFeet, squaresFor } from '../src/build/token.js';
import { parseCommand } from '../src/commands.js';
import { diceTerms } from '../src/dice.js';
import { checkSetting, dropLegacyState, migrateState } from '../src/state.js';
import { critExtra, inlineOrder, withBonus } from '../src/roll.js';
import { findBonusGroup, readAttackLine } from '../src/parse/attacks.js';
import { readLevelLine, readLevelStart } from '../src/parse/levels.js';
import { ruleLink } from '../src/cards.js';
import { fieldValue } from '../src/build/fields.js';
import { parseStatblock } from '../src/parse/index.js';
import { headingKey } from '../src/parse/sections.js';
import { keepCodeLtr } from '../src/i18n.js';
import { decodeEntities, toLines } from '../src/input.js';
import { wrapIf } from '../src/utils.js';
import { statblock } from './helpers.mjs';

describe('commands', () => {
  it('reads option values with spaces', () => {
    const { words, options } = parseCommand('!creaturegen --name Goblin Boss --player Sam Smith');
    assert.deepEqual(words, []);
    assert.deepEqual(options, { name: 'Goblin Boss', player: 'Sam Smith' });
  });
  it('maps 1.32’s single-dash options', () => {
    assert.deepEqual(parseCommand('!CreatureGen -name Orc Chief').options, { name: 'Orc Chief' });
    assert.ok('debug' in parseCommand('!CreatureGen -dmesg').options);
    assert.equal(parseCommand('!CreatureGen -help').command, '!creaturegen');
  });
  it('does not split hyphenated words', () => {
    assert.deepEqual(parseCommand('!creaturegen --name Half-Orc Brute').options, {
      name: 'Half-Orc Brute',
    });
  });
});

describe('abilities', () => {
  it('recognises the abilities 1.32 made, and not others', () => {
    for (const name of [
      'INIT',
      'F',
      'ATK_falchion',
      'ATK[A]_bite',
      'SK-Stealth',
      'SP-fireball',
      'Specials',
    ]) {
      assert.ok(isLegacyAbility(name), name);
    }
    for (const name of ['My Macro', 'Fireball', 'Init', 'Attack Bonus']) {
      assert.ok(!isLegacyAbility(name), name);
    }
  });
  it('reads a critical range written after the damage type', () => {
    const [option] = readAttackLine('flaming whip +8 (1d6 fire/19-20)');
    const text = JSON.stringify(option);
    assert.match(text, /"type":"fire"/);
    assert.match(text, /"range":19/);
  });
  it('splits an attack option into swings', () => {
    const [option] = readAttackLine('+1 longsword +10/+5 (1d8+4/19-20), 2 claws +6 (1d4+1)');
    const swings = swingsOf(option);
    assert.deepEqual(
      swings.map((s) => [s.label, s.bonus]),
      [
        ['+1 longsword', 10],
        ['+1 longsword', 5],
        ['claws 1', 6],
        ['claws 2', 6],
      ]
    );
    assert.equal(optionLabel(option), '+1 longsword +10/+5, 2 claws +6');
  });
  it('works out concentration when the statblock does not give it', () => {
    const creature = { abilities: { int: 18, wis: 12, cha: 16 } };
    assert.equal(
      concentrationFor({ kind: 'sla', cl: 6, concentration: null, caster: '' }, creature),
      9
    );
    assert.equal(
      concentrationFor({ kind: 'spells', cl: 6, concentration: null, caster: 'Wizard' }, creature),
      10
    );
    assert.equal(
      concentrationFor({ kind: 'spells', cl: 6, concentration: null, caster: 'Cleric' }, creature),
      7
    );
    assert.equal(
      concentrationFor({ kind: 'spells', cl: 6, concentration: 12, caster: 'Cleric' }, creature),
      12
    );
    assert.equal(
      concentrationFor({ kind: 'sla', cl: null, concentration: null, caster: '' }, creature),
      null
    );
  });
});

describe('rolls', () => {
  it('writes bonuses and critical dice', () => {
    assert.equal(withBonus('1d20', 5), '1d20+5');
    assert.equal(withBonus('1d20', -1), '1d20-1');
    assert.equal(withBonus('1d20', 0), '1d20');
    assert.equal(critExtra('1d8+4', 3), '(1d8+4)+(1d8+4)');
    assert.equal(critExtra('1d8+4', 2), '(1d8+4)');
  });
  it('matches inline rolls to the order they were sent, as the content says', () => {
    assert.deepEqual(inlineOrder('$[[0]] $[[2]] $[[1]] $[[3]]', 4), [0, 2, 1, 3]);
    assert.deepEqual(inlineOrder('no markers', 2), [0, 1]);
  });
  it('reads dice expressions and refuses anything else', () => {
    assert.deepEqual(diceTerms('8d10+40'), [
      { sign: 1, count: 8, sides: 10 },
      { sign: 1, count: 40, sides: 0 },
    ]);
    assert.equal(diceTerms('see text'), null);
  });
});

describe('text helpers', () => {
  it('wraps text only when there is some', () => {
    assert.equal(wrapIf('fly', ' (', ')'), ' (fly)');
    assert.equal(wrapIf('DR 5/magic'), ' DR 5/magic');
    for (const none of ['', null, undefined]) {
      assert.equal(wrapIf(none, ' (', ')'), '');
    }
  });
});

describe('input', () => {
  it('decodes escape() text as unescape() did, without calling it', () => {
    const text = 'Ogre Mage CR 8\nXP 4,800 — Café ½ × 2 ✦ 🐉\nAC 21, touch 10; 50% cover';
    assert.deepEqual(toLines(escape(text)), toLines(text));
    // %XX is one Latin-1 character, as unescape() reads it.
    assert.deepEqual(toLines('Orc%20%E9%20CR%201'), toLines('Orc é CR 1'));
  });
});

describe('parser pieces', () => {
  it('finds the bonus group at the end of an attack', () => {
    assert.deepEqual(findBonusGroup('longsword +10/+5'), {
      index: 10,
      bonuses: '+10/+5',
      touch: false,
    });
    assert.deepEqual(findBonusGroup('touch +5 ranged touch'), {
      index: 6,
      bonuses: '+5',
      touch: true,
    });
    assert.deepEqual(findBonusGroup('sting +10 melee'), { index: 6, bonuses: '+10', touch: false });
    assert.deepEqual(findBonusGroup('+1 longsword +9 / +4'), {
      index: 13,
      bonuses: '+9 / +4',
      touch: false,
    });
    assert.equal(findBonusGroup('swarm'), null);
    assert.equal(findBonusGroup('claw +5 melee melee'), null);
  });
  it('reads spell level lines', () => {
    assert.deepEqual(readLevelLine('0 (at will)—bleed (DC 13)'), {
      label: '0 (at will)',
      spells: 'bleed (DC 13)',
    });
    assert.deepEqual(readLevelLine('1/day-dominate person'), {
      label: '1/day',
      spells: 'dominate person',
    });
    assert.equal(readLevelLine('1-2 brown bears'), null);
    assert.equal(readLevelStart('1/bloodrage—x'), null);
    assert.deepEqual(readLevelStart('1/bloodrage—x', true), { label: '1/bloodrage', rest: 'x' });
  });
});

describe('links', () => {
  it('links a metamagic spell to the spell itself, and keeps real names', () => {
    assert.match(ruleLink('maximized fireball', 'spell', 'aon'), /ItemName=fireball"/);
    assert.match(ruleLink('quickened magic missile', 'spell', 'aon'), /ItemName=magic\+missile"/);
    assert.match(ruleLink('silent image', 'spell', 'aon'), /ItemName=silent\+image"/);
    assert.match(ruleLink('maximized fireball', 'spell', 'aon'), />maximized fireball</);
    assert.equal(ruleLink('fireball', 'spell', 'off'), 'fireball');
  });
});

describe('tokens', () => {
  it('reads space in feet, halves included', () => {
    assert.equal(spaceFeet('10 ft.'), 10);
    assert.equal(spaceFeet('2-1/2 ft.'), 2.5);
    assert.equal(spaceFeet('1/2 ft.'), 0.5);
    assert.equal(spaceFeet(''), 0);
    assert.equal(spaceFeet('2 1/2 ft.'), 2.5);
    assert.equal(spaceFeet('21/2 ft.'), 2.5);
    assert.equal(spaceFeet('5 ft. (10 ft. with bite)'), 5);
    assert.equal(spaceFeet('large'), 0);
  });
  it('sizes from space, else from size', () => {
    assert.equal(squaresFor({ space: '15 ft.', size: 'Large' }), 3);
    assert.equal(squaresFor({ space: '', size: 'Huge' }), 3);
    assert.equal(squaresFor({ space: '', size: 'Tiny' }), 0.5);
  });
});

describe('profiles', () => {
  it('reads field = attribute lines, with |max, notes and unknown fields', () => {
    const { map, unknown } = readProfile(
      '# PF\nhp = HP\nhp = HP|max\nac: AC\nbogus = x\nnot a mapping'
    );
    assert.deepEqual(map, [
      { field: 'hp', attribute: 'HP', max: false },
      { field: 'hp', attribute: 'HP', max: true },
      { field: 'ac', attribute: 'AC', max: false },
    ]);
    assert.deepEqual(unknown, ['bogus = x', 'not a mapping']);
  });
  it('reads fixed values, skills, extends and skip, with later lines replacing earlier ones', () => {
    const {
      map,
      unknown,
      extends: ext,
    } = readProfile(
      '<p>extends Pathfinder by Roll20</p><p>“2” = npc</p><p>skill:Knowledge (arcana) = arc</p><p>ac = ac_custom</p><p>ac = ac_custom</p><p>skip npc_dr</p><p>skip hp|max</p>'
    );
    assert.equal(ext, 'pf1-roll20');
    assert.deepEqual(unknown, []);
    const by = (a, max = false) => map.filter((m) => m.attribute === a && m.max === max);
    assert.deepEqual(by('npc'), [{ field: '', attribute: 'npc', max: false, value: '2' }]);
    assert.deepEqual(by('arc'), [
      { field: 'skill:Knowledge (arcana)', attribute: 'arc', max: false },
    ]);
    assert.equal(by('ac_custom').length, 1);
    assert.equal(by('ac')[0].field, 'ac');
    assert.equal(by('npc_dr').length, 0);
    assert.equal(by('hp', true).length, 0);
    assert.equal(by('hp').length, 1);
  });
  it('gives the hit dice alone and the hit point notes', () => {
    const troll = parseStatblock(statblock('troll'));
    assert.equal(fieldValue(troll, 'hitDice'), '6d8');
    assert.equal(fieldValue(troll, 'hpDice'), '6d8+36');
    assert.match(fieldValue(troll, 'hpNotes'), /^regeneration 5 \(acid or fire\)$/);
    const orc = parseStatblock(statblock('orc'));
    assert.equal(fieldValue(orc, 'hpNotes'), '');
  });
  it('reads every built-in template without unknown lines', () => {
    for (const [key, def] of Object.entries(TEMPLATES)) {
      const { map, unknown } = readProfile(def.text);
      assert.deepEqual(unknown, [], key);
      assert.ok(map.length > 20, key);
      assert.equal(templateKey(def.name), key);
    }
    assert.equal(templateKey('nope'), null);
    assert.deepEqual(readProfile('<p>ac = ac</p><p>extends pf1-roll20</p>').unknown, [
      'extends pf1-roll20',
    ]);
  });
});

describe('names built into JavaScript', () => {
  it('are not template fields, headings or HTML entities', () => {
    assert.deepEqual(readProfile('constructor = x').unknown, ['constructor = x']);
    assert.equal(fieldValue({}, 'constructor'), undefined);
    assert.equal(headingKey('Constructor'), null);
    assert.equal(headingKey('Defence:'), 'defense');
    assert.equal(decodeEntities('&constructor; &amp; &nope;'), '&constructor; & &nope;');
  });
});

describe('right-to-left text', () => {
  it('keeps commands, options and bonuses left to right, but not words or ranges', () => {
    const bare = (text) =>
      keepCodeLtr(text, 'he')
        .replaceAll(/<span[^>]*>/g, '[')
        .replaceAll('</span>', ']');
    assert.equal(bare('א !creaturegen --update ב'), 'א [!creaturegen --update] ב');
    assert.equal(bare('אחרי --from-handout.'), 'אחרי [--from-handout].');
    assert.equal(bare('א-b 19-20 non-lethal 1d8+4'), 'א-b 19-20 non-lethal 1d8+4');
    assert.equal(bare('כוח +2 (-1)'), 'כוח \u200E+2 (\u200E-1)');
    assert.equal(
      bare('<a href="!creaturegen x +1">+1</a>'),
      '<a href="!creaturegen x +1">\u200E+1</a>'
    );
    assert.equal(bare('<code style="x">!a +1</code> +1'), '<code style="x">!a +1</code> \u200E+1');
    assert.equal(keepCodeLtr('!creaturegen +1', 'fr'), '!creaturegen +1');
  });
});

describe('rule lookups', () => {
  it('leave out a skill’s speciality and a spell’s metamagic', () => {
    const skill = ruleLink('Knowledge (local)', 'skill', 'aon');
    assert.match(skill, /href="[^"]*=Knowledge"/);
    assert.match(skill, />Knowledge \(local\)</);
    assert.match(ruleLink('maximized fireball', 'spell', 'aon'), /href="[^"]*=fireball"/);
    assert.equal(ruleLink('Stealth', 'skill', 'off'), 'Stealth');
  });
});

describe('state', () => {
  it('puts broken settings back to their defaults and drops unknown ones', () => {
    const { state } = migrateState({ settings: { hpBar: '7', cardStyle: 'compact', old: 1 } });
    assert.equal(state.settings.hpBar, '1');
    assert.equal(state.settings.cardStyle, 'compact');
    assert.ok(!('old' in state.settings));
  });
  it('drops 1.32’s state keys', () => {
    const store = { cgen_design: 'x', cgen_attack: 'y', other: 1 };
    assert.deepEqual(dropLegacyState(store), ['cgen_design', 'cgen_attack']);
    assert.deepEqual(store, { other: 1 });
  });
  it('accepts "bar 2" for a bar setting', () => {
    assert.deepEqual(checkSetting('acBar', 'bar 2'), { ok: true, value: '2' });
  });
});
