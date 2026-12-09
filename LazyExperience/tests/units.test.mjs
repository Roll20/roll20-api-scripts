// Unit tests for pure helpers, loaded straight from src/.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatTrackPlan, parseTrackPlan } from '../src/systems.js';
import { cloneData, formatNumber, parseChallenge, parseXpText } from '../src/utils.js';

test('formatNumber adds thousands separators', () => {
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(999), '999');
  assert.equal(formatNumber(1000), '1,000');
  assert.equal(formatNumber(355000), '355,000');
  assert.equal(formatNumber(1234567), '1,234,567');
  assert.equal(formatNumber(-45000), '-45,000');
  assert.equal(formatNumber(12.6), '13');
  assert.equal(formatNumber('x'), '0');
});

test('parseTrackPlan reads single tracks and plans by level', () => {
  assert.deepEqual(parseTrackPlan('medium'), [{ from: 1, track: 'medium' }]);
  const plan = parseTrackPlan('fast 1-3, medium 4-13, slow 14+');
  assert.equal(formatTrackPlan(plan), 'fast 1, medium 4, slow 14');
  assert.equal(
    formatTrackPlan(parseTrackPlan('fast; medium from 4; slow 14–20')),
    'fast 1, medium 4, slow 14'
  );
  for (const bad of ['', 'quick', 'fast 0', 'medium 4', 'fast 1, slow 1', 'fast 21', 'fast x']) {
    assert.equal(parseTrackPlan(bad), null, bad);
  }
});

test('XP and challenge text are read from the first number', () => {
  assert.equal(parseXpText('33000 or 41000 in lair'), 33000);
  assert.equal(parseXpText('1.800'), 1800);
  assert.equal(parseXpText('---'), null);
  assert.equal(parseChallenge('CR 1/4'), 0.25);
  assert.equal(parseChallenge('½'), 0.5);
  assert.equal(parseChallenge('3'), 3);
});

test('cloneData copies nested state without sharing objects', () => {
  const original = { a: [1, { b: 2 }], c: { d: 'x' }, e: null };
  const copy = cloneData(original);
  assert.deepEqual(copy, original);
  copy.a[1].b = 9;
  assert.equal(original.a[1].b, 2);
});
