// The ${characterid} placeholder: which character rolled.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createSandbox } from './roll20-stub.mjs';

/** Rolls with a listener that says the ID, and returns what it said. */
function idFor(message, characters = []) {
  const api = createSandbox();
  for (const [id, name, controlledby] of characters) {
    api.add('character', { _id: id, name, controlledby });
  }
  api.ready();
  api.command('!crl new Id --text Boom --commands id=${characterid}.');
  api.clearChat();
  api.say({ type: 'general', content: 'Boom', ...message });
  return api.actions().map((c) => c.text)[0];
}

test('a roll that carries its character uses that ID, whatever the name', () => {
  const twins = [
    ['-a', 'Mage', ''],
    ['-b', 'Mage', ''],
  ];
  assert.equal(idFor({ characterId: '-b', who: 'Mage' }, twins), 'id=-b.');
  assert.equal(idFor({ rolledByCharacterId: '-a', who: 'Mage' }, twins), 'id=-a.');
});

test('a name that means one character gives its ID', () => {
  assert.equal(idFor({ who: 'Alice' }), 'id=alice.');
});

test('a shared name gives the one the roller controls', () => {
  const mages = [
    ['-a', 'Mage', 'someone'],
    ['-b', 'Mage', 'other,p1'],
  ];
  assert.equal(idFor({ who: 'Mage' }, mages), 'id=-b.');
});

test('a name that could mean several characters, or none, is left empty', () => {
  const mages = [
    ['-a', 'Mage', ''],
    ['-b', 'Mage', ''],
  ];
  assert.equal(idFor({ who: 'Mage' }, mages), 'id=.');
  assert.equal(idFor({ who: 'Nobody' }), 'id=.');
});

// As sent by the D&D 5E by Roll20 (2014) sheet, with the player speaking as themselves.
const SHEET_2014 =
  ' {{rname=Boom}} 0 {{range=150 feet}} {{damage=1}} {{globaldamagetype=}} ammo= charname=';

test('a 2014 sheet roll sent as the player names its character after the template', () => {
  const roll = { rolltemplate: 'dmg', who: 'Player One (GM)' };
  assert.equal(idFor({ ...roll, content: `${SHEET_2014}Alice` }), 'id=alice.');
  const named = [['-m', 'Mage of the North', '']];
  assert.equal(idFor({ ...roll, content: `${SHEET_2014}Mage of the North ` }, named), 'id=-m.');
});

test('the name after the template is only read from a roll template, and never when blank', () => {
  assert.equal(idFor({ who: 'Alice', content: 'Boom charname=Nobody' }), 'id=alice.');
  assert.equal(idFor({ rolltemplate: 'dmg', who: 'Alice', content: SHEET_2014 }), 'id=alice.');
  assert.equal(
    idFor({ rolltemplate: 'dmg', who: 'Alice', content: '{{rname=Boom}} xcharname=Nobody' }),
    'id=alice.'
  );
});

test('a name field in the template still wins', () => {
  const content = '{{rname=Boom}} {{charname=Alice}} charname=Nobody';
  assert.equal(idFor({ rolltemplate: 'dmg', who: 'Player One', content }), 'id=alice.');
});
