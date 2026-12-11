// What the translations tell the GM to type: commands, options and values are
// the same words in every language, because they are what the Mod reads.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as constants from '../src/constants.js';
import { TRANSLATIONS } from '../src/locales/index.js';

const ENGLISH = TRANSLATIONS['en-US'];
const OTHERS = Object.entries(TRANSLATIONS).filter(([code]) => code !== 'en-US');
const ROUTE_OPTIONS = ['mode', 'interval', 'max', 'random', 'walls', 'start'];

// Words typed as they are, by the text that gives them. Commands, --options,
// #id and step codes are found in the English text, so are not listed here.
const TYPED = {
  'hints.badJson': ['exportpaths'],
  'hints.code.badToken': ['U', 'D', 'L', 'R', 'UL', 'UR', 'DL', 'DR', 'W', 'S'],
  'hints.usageRoute': ROUTE_OPTIONS,
  'help.route': ROUTE_OPTIONS,
  'help.stop': ['all'],
  'help.ids': ['remove --ids'],
  'settings.movement.desc': constants.MOVEMENT_OPTIONS,
  'settings.facing.desc': constants.FACING_OPTIONS,
  'settings.combatDetection.desc': constants.COMBAT_DETECTION_OPTIONS,
  'settings.combatBehaviour.desc': constants.COMBAT_BEHAVIOUR_OPTIONS,
  'settings.lockMode.desc': constants.LOCK_MODE_OPTIONS,
  'settings.lockMarker.desc': ['none'],
  'settings.followMode.desc': constants.FOLLOW_MODE_OPTIONS,
  'settings.manualMove.desc': constants.MANUAL_MOVE_OPTIONS,
  'settings.stopMarkers.desc': ['dead;red', 'none'],
  'settings.markerAction.desc': constants.MARKER_ACTION_OPTIONS,
  'settings.wallMode.desc': constants.WALL_MODE_OPTIONS,
  'settings.wallCheck.desc': constants.WALL_CHECK_OPTIONS,
  'settings.oneWayWalls.desc': constants.WALL_PASS_OPTIONS,
  'settings.transparentWalls.desc': constants.WALL_PASS_OPTIONS,
  'handout.routeOptions.mode': constants.ROUTE_MODE_OPTIONS,
  'handout.routeOptions.random': ['on'],
  'handout.routeOptions.walls': [...constants.WALL_MODE_OPTIONS, 'default'],
  'handout.routeOptions.start': ['set', 'clear'],
  'handout.tokens.points.7': ['walls', 'ignore'],
  'handout.tokens.points.8': ['dead', 'set stopMarkers dead;red'],
  'handout.commands.mods': ['!tc stop --ids ID1;ID2'],
  'handout.upgrading.points.2': ['!tc', '!token-control', 'T-Cntrl_'],
  'handout.troubleshooting.points.3': ['TokenController.ObserveTokenChange'],
};

const COMMAND_WORDS = new Set(
  constants.HELP_COMMANDS.flatMap(([text]) => text.match(/^[a-z]+|(?<=[/|] )[a-z]+/g) || [])
);

/**
 * Lists the texts of a language.
 *
 * @param {object|string} node Part of a translation.
 * @param {string} [key=''] Key of that part.
 * @returns {string[][]} Keys and their texts.
 */
function texts(node, key = '') {
  return typeof node === 'string'
    ? [[key, node]]
    : Object.entries(node).flatMap(([k, v]) => texts(v, key ? `${key}.${k}` : k));
}

/**
 * Counts a typed word in a text, where it is not part of a longer word.
 *
 * @param {string} text Text to search.
 * @param {string} word Word to look for.
 * @returns {number} How often it is there.
 */
function count(text, word) {
  const literal = word.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return (text.match(new RegExp(`(?<!\\w|\\w-)${literal}(?![\\p{Script=Latin}\\d_])`, 'gu')) || [])
    .length;
}

/**
 * Finds the commands, options and step codes in an English text.
 *
 * @param {string} text English text.
 * @returns {string[]} What the GM types.
 */
function commandsIn(text) {
  const commands = [...text.matchAll(/!tokencontroller(?: ([a-z]+))?/g)].map(([, word]) =>
    COMMAND_WORDS.has(word) ? `!tokencontroller ${word}` : '!tokencontroller'
  );
  const others = text.match(/(?<!\w)--[a-z]+|#id\b|\b(?:[UDLR]\d){3,}/g) || [];
  return [...new Set([...commands, ...others])];
}

const ENGLISH_TEXTS = texts(ENGLISH);
const TYPED_BY_KEY = ENGLISH_TEXTS.map(([key, text]) => [
  key,
  [...commandsIn(text), ...(TYPED[key] || [])],
]).filter(([, words]) => words.length);

test('the English text has the words the translations are checked for', () => {
  const english = Object.fromEntries(ENGLISH_TEXTS);
  for (const key of Object.keys(TYPED)) {
    assert.ok(key in english, key);
  }
  assert.ok(TYPED_BY_KEY.length > 40);
  for (const [key, words] of TYPED_BY_KEY) {
    for (const word of words) {
      assert.ok(count(english[key], word), `${key}: ${word}`);
    }
  }
});

test('a setting whose values are typed is checked in every language', () => {
  const lists = Object.entries(constants).filter(([name]) => /_OPTIONS$/.test(name));
  const checked = Object.values(TYPED).map((words) => words.join());
  for (const [name, values] of lists) {
    assert.ok(
      checked.some((words) => words.startsWith(values.join())),
      name
    );
  }
});

for (const [code, translation] of OTHERS) {
  test(`${code} gives the GM the words that work`, () => {
    const own = Object.fromEntries(texts(translation));
    for (const [key, words] of TYPED_BY_KEY) {
      for (const word of words) {
        assert.ok(count(own[key] ?? '', word), `${key}: "${word}" is missing from "${own[key]}"`);
      }
    }
    for (const [key, text] of Object.entries(own)) {
      for (const [typed] of text.matchAll(/![\p{Script=Latin}-]+/gu)) {
        assert.match(
          typed,
          /^!(?:tokencontroller$|tc(?:-|$)|token-control(?:-|$))/,
          `${key}: ${text}`
        );
      }
    }
  });
}

test('no two buttons have the same label in any language', () => {
  // Hebrew's vowel points do not make a label different
  const plain = (label) => label.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase();
  for (const [code, { buttons }] of Object.entries(TRANSLATIONS)) {
    const seen = {};
    for (const [key, label] of Object.entries(buttons)) {
      assert.equal(seen[plain(label)], undefined, `${code}: ${seen[plain(label)]} and ${key}`);
      seen[plain(label)] = key;
    }
  }
});

test('each way a token can face has its own name in every language', () => {
  for (const [code, { values }] of Object.entries(TRANSLATIONS)) {
    assert.equal(new Set(Object.values(values.facing)).size, 5, code);
  }
});

test('the recording codes name the Turn Tokens setting as Settings does, in every language', () => {
  for (const [code, { settings, handout }] of Object.entries(TRANSLATIONS)) {
    assert.ok(handout.codes.face.includes(settings.facing.label), code);
  }
});

test('the handout names the buttons as they are labelled, in every language', () => {
  for (const [code, { buttons, handout }] of Object.entries(TRANSLATIONS)) {
    const named = [
      [handout.routes.points[1], ['draw']],
      [handout.routes.points[2], ['record', 'save']],
      [handout.tokens.points[1], ['stop', 'reset']],
      [handout.tokens.points[2], ['lock']],
      [handout.grids.points[3], ['calibrate']],
      [handout.combat.points[2], ['pause', 'resume']],
    ];
    if (code !== 'en-US') named.push([handout.combat.points[0], ['combatOn']]);
    for (const [text, keys] of named) {
      for (const key of keys) {
        assert.ok(text.toLowerCase().includes(buttons[key].toLowerCase()), `${code}: ${key}`);
      }
    }
  }
});
