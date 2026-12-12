// Tests of the translations: none is left in English unless it is meant to be.
// (scripts/check-locale.mjs, tested in tools.test.mjs, checks keys and placeholders.)

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALE_DEFINITIONS, TRANSLATIONS } from '../src/locales/index.js';

/** Texts that stay English in every language: names of the Mod, other Mods and games. */
const ALWAYS_ENGLISH = new Set([
  'titles.menu',
  'props.tokenMod',
  'props.kaboom',
  'buttons.trapMaker',
  'handout.trapMaker.heading',
  'settingValues.theme.pathfinder',
  'settingValues.theme.starfinder',
  'settingValues.theme.gammaworld7',
  'settingValues.theme.rim4',
  'settingValues.theme.burnbryte',
]);

/**
 * Texts that are rightly the same as English in some languages, by key: the
 * word is the same there ("Version" in German), or players use the English
 * term ("Token" in Dutch). A text not here that matches English is a
 * translation still to do.
 */
const SAME_AS_ENGLISH = {
  'titles.trapMaker': 'af ca cs da de el es fi he hu it ja ko nl pl pt-BR pt-PT ru sv tr uk',
  'themes.defenses.KAC': 'af cs da el fi he hu ja ko nl sv tr zh-TW',
  'themes.defenses.EAC': 'af cs da el fi he hu ja ko nl sv tr zh-TW',
  'themes.defenses.AC': 'af da el fi he hu ja ko nl sv tr zh-TW',
  'themes.defenses.CMD': 'af cs da el fi he hu ko nl sv tr zh-TW',
  'handout.credits.marketplace': 'ca da de es fi fr it nl pl pt-BR pt-PT sv',
  'themes.attrs.names.cmd': 'af cs da el fi he hu ko nl sv tr',
  'values.tokens': 'af da el nl pt-BR pt-PT sv',
  'layers.objects': 'af da el nl pt-BR pt-PT sv',
  'themes.attrs.names.fortitude': 'af da fi nl pt-BR pt-PT sv',
  'themes.attrs.names.reflex': 'af da de fi hu nl sv',
  'buttons.menu': 'da fr it nl pl pt-BR pt-PT',
  'deck.menuTitle': 'da fr it nl pl pt-BR pt-PT',
  'themes.defenses.ACM': 'cs el he hu ko tr',
  'themes.common.touchAc': 'af da fi nl sv',
  'themes.defenses.touchAC': 'af da fi nl sv',
  'themes.attrs.names.armorClass': 'af da fi nl sv',
  'themes.attrs.names.touchAc': 'af da fi nl sv',
  'themes.attrs.names.will': 'af da fi nl sv',
  'themes.attrs.names.kineticAc': 'af da fi nl sv',
  'themes.attrs.names.energyAc': 'af da fi nl sv',
  'themes.dnd5e.attrs.ac': 'af da fi nl sv',
  'themes.common.vsDefense': 'fi ko pt-BR pt-PT tr',
  'themes.common.attackVs': 'fi ko pt-BR pt-PT tr',
  'themes.attrs.names.spot': 'af da fi sv',
  'themes.rim4.skillValue': 'ca es pt-BR pt-PT',
  'handout.versionLabel': 'da de fr sv',
  'choices.no': 'ca es it',
  'settingValues.showReadyMessage.off': 'ca es it',
  'themes.common.no': 'ca es it',
  'themes.saves.int': 'cs es it',
  'props.type': 'da fr nl',
  'themes.attrs.names.perception': 'da fr sv',
  'themes.dnd5e.attrs.perceptionModifier': 'da fr sv',
  'handout.languages.colCode': 'de fr nl',
  'themes.common.vsAc': 'fi ko tr',
  'themes.common.vsDc': 'fi ko tr',
  'props.stopAt': 'af da',
  'themes.saves.ref': 'cs es',
  'themes.rim4.vsDif': 'pt-BR pt-PT',
  'themes.saves.cha': 'cs',
  'buttons.scenerySide': 'da',
  'buttons.drop': 'da',
  'sections.trigger': 'nl',
  'buttons.help': 'nl',
  'handout.triggers.heading': 'nl',
  'handout.credits.heading': 'nl',
  'themes.dnd5e.half': 'nl',
  'sections.actions': 'fr',
  'props.message': 'fr',
  'values.rounds': 'fr',
  'props.name': 'de',
  'themes.saves.con': 'es',
  'themes.saves.fort': 'es',
  'themes.common.miss': 'sv',
  'themes.dnd5e.checks.attack': 'sv',
  'themes.dnd5e.when.miss': 'sv',
  'themes.dnd5e.stepAttack': 'sv',
};

/**
 * Lists the texts of a locale by key path.
 *
 * @param {*} value Locale or part of one.
 * @param {string} [path] Key path so far.
 * @param {Record<string, string>} [out] Texts found so far.
 * @returns {Record<string, string>} Texts by key path.
 */
function texts(value, path = '', out = {}) {
  if (typeof value === 'string') {
    out[path] = value;
  } else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      texts(v, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

const englishTexts = texts(TRANSLATIONS['en-US']);

for (const { code } of LOCALE_DEFINITIONS.filter((d) => d.code !== 'en-US')) {
  test(`${code} leaves no text in English by mistake`, () => {
    const own = texts(TRANSLATIONS[code]);
    const left = Object.entries(englishTexts)
      .filter(([key, text]) => own[key] === text && /[A-Za-z]{2}/.test(text))
      .map(([key]) => key)
      .filter((key) => !ALWAYS_ENGLISH.has(key))
      .filter((key) => !(SAME_AS_ENGLISH[key] ?? '').split(' ').includes(code));
    assert.deepEqual(left, []);
  });
}

test('the lists of texts kept in English name only real texts and languages', () => {
  const codes = new Set(LOCALE_DEFINITIONS.map((d) => d.code));
  for (const key of ALWAYS_ENGLISH) {
    assert.ok(key in englishTexts, key);
  }
  for (const [key, list] of Object.entries(SAME_AS_ENGLISH)) {
    assert.ok(key in englishTexts, key);
    for (const code of list.split(' ')) {
      assert.ok(codes.has(code), `${key}: ${code}`);
      assert.equal(
        texts(TRANSLATIONS[code])[key],
        englishTexts[key],
        `${key} is translated in ${code}`
      );
    }
  }
});
