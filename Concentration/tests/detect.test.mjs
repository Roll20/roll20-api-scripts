// Unit tests for spell detection, using the source modules directly.

import assert from 'node:assert/strict';
import { test } from 'node:test';

// debugLog reads the settings from the Roll20 state object.
globalThis.state = {};
globalThis.log = () => {};

const { detectBeaconSpellCast, detectLegacySpellCast, detectSpellCast } =
  await import('../src/detect.js');

test('reads the spell and caster from the 5e OGL spell template in either order', () => {
  for (const content of [
    '{{level=evocation 2}} {{name=Web}} {{concentration=1}} {{charname=Atala Dumein}}',
    '{{charname=Atala Dumein}} {{name=Web}} {{concentration=1}}',
  ]) {
    const { spellCast } = detectLegacySpellCast({ rolltemplate: 'spell', content });
    assert.equal(spellCast.spellName, 'Web');
    assert.equal(spellCast.characterName, 'Atala Dumein');
  }
});

test('ignores 5e OGL spells without concentration', () => {
  const result = detectLegacySpellCast({
    rolltemplate: 'spell',
    content: '{{name=Fire Bolt}} {{charname=Atala}}',
  });
  assert.equal(result.spellCast, null);
  assert.equal(result.reason, 'legacy-spell-not-concentration');
});

test('reads a D&D 2024 spell card, preferring the message character ID', () => {
  const { spellCast } = detectBeaconSpellCast({
    type: 'advancedroll',
    characterId: '-abc',
    content:
      '<div class="meta__character">Orkira Illdrex</div><div class="header__title">Bless</div><span data-chip="concentration"></span>',
  });
  assert.equal(spellCast.spellName, 'Bless');
  assert.equal(spellCast.characterName, 'Orkira Illdrex');
  assert.equal(spellCast.characterId, '-abc');
});

test('decodes entities in spell names', () => {
  const { spellCast } = detectBeaconSpellCast({
    type: 'advancedroll',
    content:
      '<div class="meta__character">Atala</div><div class="header__title">Tasha&#39;s Hideous Laughter</div> concentration',
  });
  assert.equal(spellCast.spellName, "Tasha's Hideous Laughter");
});

test('ignores ordinary chat', () => {
  assert.equal(detectSpellCast({ type: 'general', content: 'I concentrate really hard' }), null);
});

test('trims spaces round a D&D 2024 spell and caster name', () => {
  const { spellCast } = detectBeaconSpellCast({
    type: 'advancedroll',
    content:
      '<div class="meta__character">\n  Atala  </div><div class="header__title"> Web\n </div> concentration',
  });
  assert.equal(spellCast.characterName, 'Atala');
  assert.equal(spellCast.spellName, 'Web');
});

test('a long card full of unclosed tags is read quickly', () => {
  const content = `<div class="header__title"${'<'.repeat(50000)} concentration`;
  const started = Date.now();
  detectBeaconSpellCast({ type: 'advancedroll', content });
  assert.ok(Date.now() - started < 500);
});

const { formatDetails, plainText } = await import('../src/debug.js');

test('Debug Mode notes strip tags and keep unclosed ones as text', () => {
  assert.equal(plainText('<b>Bless</b> on <i>Atala</i>'), 'Bless on Atala');
  assert.equal(plainText('a < b and <b>c'), 'a c');
  assert.equal(plainText('a <b'), 'a <b');
  assert.equal(plainText(''), '(empty)');
  const started = Date.now();
  plainText('<'.repeat(100000));
  assert.ok(Date.now() - started < 500);
});

test('Debug Mode formats spell detection and other notes', () => {
  assert.equal(
    formatDetails(
      'Spell detection',
      { status: 'detected', spellName: 'Bless', caster: 'Atala', source: 'beacon' },
      false
    ),
    'Concentration spell detected | Spell: Bless | Caster: Atala | Path: Beacon sheet'
  );
  assert.equal(
    formatDetails('Spell detection', { status: 'detected', spellName: 'Bless' }, false),
    'Concentration spell detected | Spell: Bless'
  );
  assert.equal(
    formatDetails('Spell detection', { status: 'legacy-spell-not-concentration' }, false),
    'Skipped: Legacy spell card found, but concentration was not marked'
  );
  assert.equal(
    formatDetails('Other', { reason: 'missing', tokenId: 't1', extra: 'x' }, false),
    'Reason: missing'
  );
  assert.equal(
    formatDetails('Other', { alpha: 1, beta: 2, gamma: 3 }, false),
    'alpha: 1 | beta: 2'
  );
  assert.equal(
    formatDetails('Other', { reason: 'missing', tokenId: 't1' }, true),
    'Reason: missing | Token ID: t1'
  );
  assert.equal(formatDetails('Other', 'plain <b>text</b>', false), 'plain text');
  assert.equal(formatDetails('Other', undefined, false), '');
});

test('Debug Mode describes every kind of value', () => {
  const details = (data) => formatDetails('Other', data, true);
  assert.equal(details({ caster: '' }), 'Caster: n/a');
  assert.equal(details({ source: 'legacy' }), 'Detection Path: Legacy sheet');
  assert.equal(details({ source: 'x' }), 'Detection Path: No match');
  assert.equal(details({ status: 'detected' }), 'Result: Concentration spell detected');
  assert.equal(
    details({ status: 'legacy-spell-detected; odd-one' }),
    'Result: Skipped: Legacy spell card already matched; odd one'
  );
  assert.equal(details({ warning: 'missing-player' }), 'Warning: missing player');
  assert.equal(details({ some_list: ['a', null, 2] }), 'some list: a, n/a, 2');
  assert.equal(details({ value: { a: 1 } }), 'Value: [details]');
});

test('a concentration card with a part missing is left alone, with the reason', () => {
  const legacy = (content) => detectLegacySpellCast({ rolltemplate: 'spell', content });
  const beacon = (content) => detectBeaconSpellCast({ type: 'advancedroll', content });
  for (const [result, reason] of [
    [legacy('{{charname=Ada}} {{concentration=1}}'), 'legacy-spell-missing-character-or-spell'],
    [legacy('{{name=Web}} {{concentration=1}}'), 'legacy-spell-missing-character-or-spell'],
    [beacon('<b>Rolling 1d20</b>'), 'advancedroll-does-not-look-like-spell-card'],
    [
      beacon('<div class="header__title">Web</div><i data-chip="concentration">'),
      'beacon-spell-missing-character',
    ],
  ]) {
    assert.deepEqual(result, { spellCast: null, reason });
  }
});
