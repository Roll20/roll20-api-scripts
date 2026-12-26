// The Soundboard handout: the GM's own groups of buttons, each of which plays a
// playlist or one of its sounds. Until the GM makes a group, it shows every
// playlist.

import { button, buildButtonGrid, HANDOUT_BODY_PX } from './buttons.js';
import {
  COMMAND,
  HANDOUT_BOARD_NAME,
  KINDS,
  MAX_GROUP_BUTTONS,
  MAX_GROUPS,
  MAX_NAME,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { handoutHeader, STYLE, upsertHandout } from './handouts.js';
import { getDirectionStyle } from './i18n.js';
import { findPlaylist } from './playlists.js';
import { getConfig, getState, newId } from './state.js';
import { tr } from './text.js';
import { cleanName, escapeHtml, toText } from './utils.js';

const COLUMNS = 3;
// Changes that come together make the handout once.
const DELAY_MS = 1000;
let timer = null;
let built = '';

const fail = (error, vars = {}) => ({ ok: false, error, vars });

/**
 * Finds a group of buttons.
 *
 * @param {*} id Group ID.
 * @returns {object|undefined} Group.
 */
export function findGroup(id) {
  return getState().groups.find((g) => g.id === toText(id).toLowerCase());
}

/**
 * Makes a group of buttons.
 *
 * @param {*} rawName Name.
 * @returns {{ok: boolean, group?: object, error?: string, vars?: object}} Result.
 */
export function createGroup(rawName) {
  const { groups } = getState();
  const name = cleanName(rawName, MAX_NAME);
  if (!name) {
    return fail('badValue', { value: '' });
  }
  if (groups.length >= MAX_GROUPS) {
    return fail('tooManyGroups', { max: MAX_GROUPS });
  }
  const group = { id: newId('g'), name, buttons: [] };
  groups.push(group);
  return { ok: true, group };
}

/**
 * Lists a group's buttons whose playlist and sound still exist, with their names.
 *
 * @param {object} group Group.
 * @returns {Array<{playlist: string, sound: string, name: string}>} Buttons.
 */
export function groupButtons(group) {
  return group.buttons.flatMap((b) => {
    const playlist = findPlaylist(b.playlist);
    const sound = playlist?.sounds.find((s) => s.id === b.sound);
    return playlist && (sound || !b.sound) ? [{ ...b, name: (sound || playlist).name }] : [];
  });
}

/**
 * Adds buttons to a group, leaving out those it already has.
 *
 * @param {object} group Group.
 * @param {object} playlist Playlist.
 * @param {string} [which] A sound's ID, `all` for a button for each sound, or nothing for the playlist.
 * @returns {{ok: boolean, error?: string, vars?: object}} Result.
 */
export function addButtons(group, playlist, which = '') {
  const wanted = which === 'all' ? playlist.sounds.map((s) => s.id) : [which];
  if (which && which !== 'all' && !playlist.sounds.some((s) => s.id === which)) {
    return fail('noSound');
  }
  // Buttons for what has been deleted make way for new ones.
  const have = groupButtons(group).map(({ playlist: p, sound }) => ({ playlist: p, sound }));
  const isNew = (id) => !have.some((b) => b.playlist === playlist.id && b.sound === id);
  const added = wanted.filter(isNew).map((sound) => ({ playlist: playlist.id, sound }));
  if (have.length + added.length > MAX_GROUP_BUTTONS) {
    return fail('tooManyButtons', { max: MAX_GROUP_BUTTONS });
  }
  group.buttons = [...have, ...added];
  return { ok: true };
}

/** Draws a group's heading and its buttons. */
function buildGroup(name, buttons) {
  const cells = buttons.map((b) =>
    button(b.name, `${COMMAND} press ${b.playlist} ${b.sound}`.trim(), { primary: true })
  );
  return cells.length
    ? `<h2 style="${STYLE.h2}">${escapeHtml(name)}</h2>${buildButtonGrid(cells, COLUMNS, HANDOUT_BODY_PX)}`
    : '';
}

/** Lists the groups to show: the GM's own, or every playlist by its kind. */
function shownGroups() {
  const { groups, playlists } = getState();
  if (groups.length) {
    return groups.map((g) => [g.name, groupButtons(g)]);
  }
  return KINDS.map((kind) => [
    tr(`board.${kind}`),
    playlists
      .filter((p) => p.kind === kind && p.sounds.length)
      .map((p) => ({ playlist: p.id, sound: '', name: p.name })),
  ]);
}

/**
 * Builds the Soundboard handout.
 *
 * @returns {string} HTML.
 */
export function buildBoardHtml() {
  const control = (key, command) => button(tr(`buttons.${key}`), `${COMMAND} ${command}`.trim());
  const groups = shownGroups().map(([name, buttons]) => buildGroup(name, buttons));
  const empty = `<p style="${STYLE.p}">${escapeHtml(tr('board.empty'))}</p>`;
  return [
    `<div style="${STYLE.outer}${getDirectionStyle(getConfig().language)}">`,
    handoutHeader(tr('titles.board'), tr('board.subtitle')),
    buildButtonGrid(
      [
        control('stopall', 'press stopall'),
        control('auto', 'press auto'),
        control('editBoard', 'board'),
      ],
      COLUMNS,
      HANDOUT_BODY_PX
    ),
    groups.join('') || empty,
    `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>`,
    '</div>',
  ].join('');
}

/**
 * Makes the Soundboard handout, or brings it up to date.
 *
 * @param {boolean} [again] Write it even if nothing has changed.
 * @returns {object|null} The handout.
 */
export function updateBoard(again = false) {
  const html = buildBoardHtml();
  const [handout] = findObjs({ _type: 'handout', name: HANDOUT_BOARD_NAME });
  if (handout && html === built && !again) {
    return handout;
  }
  built = html;
  return upsertHandout(HANDOUT_BOARD_NAME, html);
}

/**
 * Brings the Soundboard handout up to date shortly.
 *
 * @returns {void}
 */
export function scheduleBoard() {
  clearTimeout(timer);
  timer = setTimeout(updateBoard, DELAY_MS);
}
