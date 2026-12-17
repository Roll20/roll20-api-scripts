// Statblock parser tests: every corpus statblock against its saved result,
// and every other shape of the same text against the plain one.
//
// To save new results after a deliberate parser change:
//   node tests/update-expected.mjs

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { parseStatblock } from '../src/parse/index.js';
import { readAttack, readAttackLine, readDamage } from '../src/parse/attacks.js';
import { toLines } from '../src/input.js';
import {
  EXPECTED_DIR,
  capitalHeadings,
  codeBlockNotes,
  corpus,
  escapedRichText,
  legacyGmNotes,
  pdfWrapped,
  richTextNotes,
} from './statblock-variants.mjs';

const VARIANTS = {
  'legacy GM notes (escaped, <br>)': legacyGmNotes,
  'rich-text GM notes (<p>, entities)': richTextNotes,
  'escaped rich-text GM notes': escapedRichText,
  'GM notes formatted as code': codeBlockNotes,
  'capital headings (PRD, d20pfsrd)': capitalHeadings,
  'lines wrapped as in a PDF': (t) => pdfWrapped(t, 60),
};

describe('corpus statblocks', () => {
  for (const { name, text } of corpus()) {
    describe(name, () => {
      const plain = parseStatblock(text);
      it('matches the saved result', () => {
        const file = path.join(EXPECTED_DIR, `${name}.json`);
        assert.ok(fs.existsSync(file), `no saved result: run node tests/update-expected.mjs`);
        assert.deepEqual(
          JSON.parse(JSON.stringify(plain)),
          JSON.parse(fs.readFileSync(file, 'utf8'))
        );
      });
      it('has a name, size, hp, AC, saves and ability scores', () => {
        assert.ok(plain.name);
        assert.ok(plain.size);
        assert.equal(typeof plain.hp.hp, 'number');
        assert.equal(typeof plain.ac.ac, 'number');
        assert.equal(typeof plain.saves.fort.value, 'number');
        assert.deepEqual(plain.warnings, []);
      });
      for (const [label, make] of Object.entries(VARIANTS)) {
        it(`reads the same from ${label}`, () => {
          assert.deepEqual(parseStatblock(make(text)), plain);
        });
      }
    });
  }
});

describe('input', () => {
  it('decodes escape()d notes with %u characters', () => {
    assert.deepEqual(toLines(escape('Perception –1<br>3rd—fireball')), [
      'Perception -1',
      '3rd—fireball',
    ]);
  });
  it('turns paragraphs, divs and breaks into lines and drops other tags', () => {
    assert.deepEqual(toLines('<p><strong>AC</strong> 16</p><div>hp 6<br>Fort +3</div>'), [
      'AC 16',
      'hp 6',
      'Fort +3',
    ]);
  });
  it('decodes named and numeric entities', () => {
    assert.deepEqual(toLines('19&ndash;20 &amp; &#215;3&nbsp;x'), ['19-20 & ×3 x']);
  });
  it('writes critical multipliers as ×', () => {
    assert.deepEqual(toLines('short bow +4 (1d4/x3)'), ['short bow +4 (1d4/×3)']);
  });
});

describe('attacks', () => {
  it('reads count, name, iteratives and critical range', () => {
    const a = readAttack('+1 longsword +10/+5 (1d8+4/19-20)');
    assert.equal(a.name, '+1 longsword');
    assert.deepEqual(a.bonuses, [10, 5]);
    assert.equal(a.damage.dice, '1d8+4');
    assert.deepEqual(a.damage.crit, { range: 19, multi: 2 });
  });
  it('reads a count before the name', () => {
    const a = readAttack('2 claws +11 (1d6+1)');
    assert.equal(a.count, 2);
    assert.equal(a.name, 'claws');
  });
  it('reads touch attacks', () => {
    const a = readAttack('2 scorching rays +7 touch (4d6 fire)');
    assert.equal(a.touch, true);
    assert.equal(a.damage.type, 'fire');
  });
  it('reads riders: extra damage and effects', () => {
    const d = readDamage('2d6+9 plus 2d6 fire and grab');
    assert.equal(d.dice, '2d6+9');
    assert.deepEqual(d.extra, [{ dice: '2d6', type: 'fire' }]);
    assert.deepEqual(d.effects, ['grab']);
  });
  it('reads a multiplier with a range', () => {
    assert.deepEqual(readDamage('1d6/18-20/×3').crit, { range: 18, multi: 3 });
  });
  it('splits options on "or" but not inside words such as "orc"', () => {
    const options = readAttackLine('orc double axe +5 (1d8+3/×3) or slam +4 (1d4+2)');
    assert.equal(options.length, 2);
    assert.equal(options[0][0].name, 'orc double axe');
  });
  it('reads an attack with no bonus as automatic', () => {
    const a = readAttack('swarm (2d6 plus distraction)');
    assert.deepEqual(a.bonuses, []);
    assert.deepEqual(a.damage.effects, ['distraction']);
  });
});

describe('statblock layouts', () => {
  it('takes the name from the CR line, not the page title (1.32 named the succubus "demon, succubus")', () => {
    const c = parseStatblock(
      'Demon, Succubus\nTiny horns betray the demonic nature of this alluring woman.\nSuccubus CR 7\nXP 3,200\nCE Medium outsider\nInit +3; Perception +21'
    );
    assert.equal(c.name, 'Succubus');
    assert.equal(c.cr, '7');
    assert.equal(c.xp, 3200);
    assert.match(c.flavour, /alluring woman/);
  });
  it('takes the size from the type line, not from words such as "fine" (1.32 made the lich Fine)', () => {
    const c = parseStatblock(
      'Lich CR 12\nNE Medium undead\nInit +2\nOnce fine robes hang in tatters.'
    );
    assert.equal(c.size, 'Medium');
  });
  it('keeps the creature name as written (1.32 lower-cased it)', () => {
    assert.equal(
      parseStatblock('Young Red Dragon CR 10\nCE Large dragon (fire)').name,
      'Young Red Dragon'
    );
  });
  it('reads a Hero Lab attack written on its own line as an alternative', () => {
    const c = parseStatblock(
      'Orc CR 1\nCE Medium humanoid\nInit +0\nOFFENSE\nMelee falchion +5 (2d4+4/18-20)\nBite +2 (1d4)'
    );
    assert.equal(c.melee.length, 2);
    assert.equal(c.melee[1][0].name, 'Bite');
  });
  it('reads "Spell-like Abilities" in any case (1.32 needed "Spell-Like")', () => {
    const c = parseStatblock(
      'Imp CR 2\nLE Tiny outsider\nInit +3\nOffense\nSpell-like abilities (CL 6th)\nAt will—detect good'
    );
    assert.equal(c.spellBlocks.length, 1);
    assert.equal(c.spellBlocks[0].kind, 'sla');
  });
});
