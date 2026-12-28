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
