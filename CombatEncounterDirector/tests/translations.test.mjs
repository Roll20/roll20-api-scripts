// The translations use each language's D&D words, and the same word for the same
// thing throughout. Machine translation once read labels out of context: AC
// became alternating current, HP horsepower and Custom a tradition.

import assert from 'node:assert/strict';
import test from 'node:test';

import { TRANSLATIONS } from '../src/locales/index.js';

// Languages whose players write HP and AC as they are in English.
const ENGLISH_STATS = new Set(['en-US', 'ja', 'ko', 'zh-TW']);

// Labels that name the same thing, so must be the same word.
const SAME = [
  ['labels.hp', 'report.hpCol'],
  ['labels.ac', 'report.acCol'],
  ['labels.layer', 'report.layerCol'],
  ['labels.preset', 'report.presetCol'],
  ['labels.language', 'ui.languageName'],
];

// Texts that must use the language's word for AC.
const USES_AC = [
  'labels.acBar',
  'labels.acModifier',
  'ui.acModLabel',
  'ui.setAcBar2',
  'ui.disableAc',
];

// Every text must have the same placeholders as the English one.
const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort((a, b) => a.localeCompare(b));

const flat = Object.fromEntries(
  Object.entries(TRANSLATIONS).map(([code, sections]) => [
    code,
    Object.fromEntries(
      Object.entries(sections).flatMap(([section, texts]) =>
        Object.entries(texts).map(([key, text]) => [`${section}.${key}`, text])
      )
    ),
  ])
);

for (const [code, texts] of Object.entries(flat)) {
  test(`${code}: labels that name the same thing use the same word`, () => {
    for (const [a, b] of SAME) assert.equal(texts[a], texts[b], `${a} and ${b}`);
  });

  test(`${code}: the AC labels use the language's word for AC`, () => {
    for (const key of USES_AC) {
      assert.ok(texts[key].includes(texts['labels.ac']), `${key}: ${texts[key]}`);
    }
  });

  test(`${code}: the hint names the control panel's handout as it is called`, () => {
    assert.ok(
      texts['confirm.scriptReadyHint'].includes('Combat Encounter Director - Command Deck')
    );
  });

  test(`${code}: the texts keep the English placeholders`, () => {
    for (const [key, text] of Object.entries(texts)) {
      assert.deepEqual(placeholders(text), placeholders(flat['en-US'][key]), key);
    }
  });

  if (ENGLISH_STATS.has(code)) continue;

  test(`${code}: no text is left with English stats, stray marks or hidden characters`, () => {
    for (const [key, text] of Object.entries(texts)) {
      assert.doesNotMatch(text, /\b(?:HP|AC)\b|Token Layer|Apply Scaling/, key);
      // Hebrew vowel points, which machine translation adds to words on their own
      assert.doesNotMatch(text, /[ְ-ׇ]/, key);
      assert.doesNotMatch(text, /[​﻿]/, key);
    }
  });
}
