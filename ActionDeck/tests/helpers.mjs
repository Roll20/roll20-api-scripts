// Shared by the tests: a game holding a cut-down Pathfinder Second Edition
// character (tests/fixtures), and readers for decks and cards.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSandbox } from './roll20-stub.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'fixtures', 'pf2e-character.json'), 'utf8')
);

// Rows of the fixture character.
export const ROWS = Object.freeze({
  stockShortbow: '-P62LrOZBoyQczu9vI1D',
  modifiedShortbow: '-P-XmK7f1sMZaUIBUWZK',
  spear: '-P2RV-xaAcqIFiICwKDM',
  arrows: '-p-xzr1gxht1w8fb80my',
  needleDarts: '-P-2Efc9yLJkLNfUn5BR',
  light: '-P-2EdlJaMuRVHLLE-OH',
  fear: '-P-2EZXLEeqG6Q37fgNE',
  bomb: '-P-SbiSZQ2IpdwNO9OH8',
  elixir: '-P-SbrwQJT7NZwl-4hGS',
  poison: '-P-Sbx0MY4ptIlMWerkL',
  action: '-P2RKvg2qRDssdAjiaZv',
});

export const RANGE_QUERY = "?{RANGE?|<60',0|61'-120',2|121'-180',4}";
// What the sheet gives for attributes the character does not have.
export const SHEET_DEFAULTS = { strikes_map2: '-5', strikes_map3: '-10', query_roll_bonus: '0' };
export const DECK_NAME = 'ActionDeck - Kon';

/**
 * Starts a game holding the fixture character (controlled by p1), its token
 * and the helper character the modified strike refers to.
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls plus the character and token.
 */
export function start(options = {}) {
  const api = createSandbox({ sheetDefaults: SHEET_DEFAULTS, ...options });
  const kon = api.add('character', {
    _id: 'kon',
    name: 'Kon',
    controlledby: 'p1',
    inplayerjournals: 'p1,p2',
  });
  for (const a of FIXTURE.attributes) {
    api.add('attribute', { _characterid: 'kon', name: a.name, current: a.current, max: a.max });
  }
  api.add('character', { _id: 'mule', name: 'Actions mule', controlledby: '' });
  api.add('attribute', {
    _characterid: 'mule',
    name: '60 feet',
    current: RANGE_QUERY,
    max: '60 ft.',
  });
  const token = api.add('graphic', { _subtype: 'token', represents: 'kon', name: 'Kon' });
  api.ready();
  api.chat.length = 0;
  return Object.assign(api, { kon, token });
}

/**
 * Creates Kon's deck and returns finders for its entries.
 *
 * @param {object} api Sandbox controls from start().
 * @returns {object} The entries and finders.
 */
export function createDeck(api) {
  api.command('!actiondeck create', [api.token]);
  api.chat.length = 0;
  const entries = () => api.deckState().decks.kon.entries;
  return {
    get entries() {
      return entries();
    },
    byRow: (rowId) => entries().find((e) => e.rowId === rowId),
    byAttr: (attr) => entries().find((e) => e.attr === attr),
    byKey: (key) => entries().find((e) => e.key === key),
  };
}

/**
 * Returns the roll-template pairs of a chat message as an object.
 *
 * @param {string} text Chat text.
 * @returns {Record<string, string>} Pairs.
 */
export function pairs(text) {
  const out = {};
  for (const chunk of text.split('{{').slice(1)) {
    // The card ends each pair with "}}"; a value may itself end with "}".
    const body = chunk.replace(/\}\}\s*$/, '');
    out[body.slice(0, body.indexOf('='))] = body.slice(body.indexOf('=') + 1);
  }
  return out;
}

/**
 * Returns the last roll card posted, as pairs.
 *
 * @param {object} api Sandbox controls.
 * @returns {Record<string, string>|null} Pairs, or null when no card was posted.
 */
export function lastCard(api) {
  const sent = api.chat.findLast((c) => c.text.includes('&{template:'));
  return sent ? pairs(sent.text) : null;
}

/**
 * Returns the HTML of Kon's deck handout.
 *
 * @param {object} api Sandbox controls.
 * @returns {string} Handout notes.
 */
export function deckHtml(api) {
  return (
    api
      .ofType('handout')
      .find((h) => h.get('name') === DECK_NAME)
      ?.get('notes') || ''
  );
}

/**
 * Returns the attribute object with a name.
 *
 * @param {object} api Sandbox controls.
 * @param {string} name Attribute name.
 * @returns {object|undefined} Attribute.
 */
export function attr(api, name) {
  return api.ofType('attribute').find((a) => a.get('name') === name);
}
