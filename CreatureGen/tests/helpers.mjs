// Builders shared by the sandbox tests: tokens with statblocks, characters
// and the corpus.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSandbox } from './roll20-stub.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Reads a corpus statblock as plain text.
 *
 * @param {string} name File name without "aon-" and ".txt", such as "orc".
 * @returns {string} Statblock.
 */
export function statblock(name) {
  return fs
    .readFileSync(path.join(__dirname, 'statblocks', `aon-${name}.txt`), 'utf8')
    .replaceAll('\r\n', '\n');
}

/**
 * Writes a statblock as the rich-text GM notes editor stores it: escaped
 * HTML paragraphs.
 *
 * @param {string} text Statblock.
 * @returns {string} GM notes.
 */
export function asGmNotes(text) {
  const html = text
    .split('\n')
    .map(
      (l) => `<p>${l.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</p>`
    )
    .join('');
  return escape(html);
}

/**
 * Starts a sandbox and fires ready, then clears the chat.
 *
 * @param {object} [options] createSandbox options.
 * @returns {object} Sandbox controls.
 */
export function start(options = {}) {
  const api = createSandbox(options);
  api.ready();
  api.chat.length = 0;
  return api;
}

/**
 * Adds a token on page1.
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
    name: '',
    imgsrc: 'https://files.d20.io/images/1/abc/thumb.png?1',
    gmnotes: '',
    controlledby: '',
    represents: '',
    ...attrs,
  });
}

/**
 * Adds a token holding a corpus statblock in its GM notes.
 *
 * @param {object} api Sandbox.
 * @param {string} name Corpus name, such as "orc".
 * @param {object} [attrs] Token attributes.
 * @returns {object} Token.
 */
export function creatureToken(api, name, attrs = {}) {
  return addToken(api, { gmnotes: asGmNotes(statblock(name)), ...attrs });
}

/**
 * Runs a command and waits for the Mod to finish.
 *
 * @param {object} api Sandbox.
 * @param {string} content Command.
 * @param {object[]} [selected] Selected objects.
 * @param {string} [playerid] Who sends it.
 * @returns {Promise<void>}
 */
export async function run(api, content, selected = [], playerid = 'gm1') {
  api.command(content, selected, playerid);
  await api.settle();
}

/**
 * Finds a character's attribute value.
 *
 * @param {object} api Sandbox.
 * @param {object} character Character.
 * @param {string} name Attribute name.
 * @param {'current'|'max'} [which] Which value.
 * @returns {*} Value, or undefined.
 */
export function attr(api, character, name, which = 'current') {
  return api
    .ofType('attribute')
    .find((o) => o.attrs.characterid === character.id && o.attrs.name === name)?.attrs[which];
}

/**
 * Lists a character's abilities.
 *
 * @param {object} api Sandbox.
 * @param {object} character Character.
 * @returns {object[]} Abilities' attributes.
 */
export function abilities(api, character) {
  return api
    .ofType('ability')
    .filter((a) => a.attrs.characterid === character.id)
    .map((a) => a.attrs);
}

// Text that would mean a translation key was shown instead of its text.
export const KEY_LEAK =
  /\b(titles|menu|sections|settings|choices|buttons|prompts|abilities|cards|messages|warnings|errors|help|deck|handout)\.[a-zA-Z]+\b/;
