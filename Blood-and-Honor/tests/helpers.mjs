// Builders shared by the tests: tokens, characters and stand-ins for other Mods.

import { createSandbox } from './roll20-stub.mjs';

/**
 * Starts a sandbox and fires ready. Chance rolls always come up unless a test
 * fixes them otherwise.
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
export function start(options = {}) {
  const api = createSandbox(options);
  api.fixChance(1);
  api.ready();
  api.chat.length = 0;
  return api;
}

/**
 * Adds a token on page1 with 20 of 20 hit points in bar 1.
 *
 * @param {object} api Sandbox.
 * @param {object} [attrs] Token attributes.
 * @returns {object} Token.
 */
export function addToken(api, attrs = {}) {
  return api.add('graphic', {
    _subtype: 'token',
    _pageid: 'page1',
    layer: 'objects',
    left: 350,
    top: 350,
    width: 70,
    height: 70,
    name: 'Goblin',
    bar1_value: 20,
    bar1_max: 20,
    bar1_link: '',
    lastmove: '',
    gmnotes: '',
    controlledby: '',
    represents: '',
    ...attrs,
  });
}

/**
 * Adds a character.
 *
 * @param {object} api Sandbox.
 * @param {object} [attrs] Character attributes.
 * @returns {object} Character.
 */
export function addCharacter(api, attrs = {}) {
  return api.add('character', { name: 'Hero', controlledby: '', ...attrs });
}

/**
 * Makes a stand-in for DeathTracker 1.0: it takes status listeners and lets a
 * test raise a status change.
 *
 * @returns {{mod: object, emit: (change: object) => void}} The global and its trigger.
 */
export function fakeDeathTracker() {
  const listeners = [];
  return {
    mod: { version: '1.0.0', onStatusChange: (fn) => listeners.push(fn) },
    emit: (change) => listeners.forEach((fn) => fn(change)),
  };
}

/**
 * Makes a stand-in for a Mod that reports its own token changes (TokenMod,
 * SmartAoE).
 *
 * @returns {{mod: object, change: (api: object, token: object, changes: object) => void}} The global and a way to change a token as that Mod does.
 */
export function fakeObservedMod() {
  const observers = [];
  return {
    mod: { ObserveTokenChange: (fn) => observers.push(fn) },
    change(api, token, changes) {
      const prev = { ...token.attrs };
      api.quietSet(token, changes);
      observers.forEach((fn) => fn(token, prev));
    },
  };
}

// Text that would mean a translation key was shown instead of its text.
export const KEY_LEAK =
  /\b(titles|menu|sections|buttons|prompts|choices|colours|amounts|amountFields|settings|notes|levels|images|status|help|messages|errors|deck|handout)\.[a-zA-Z]+\b/;
