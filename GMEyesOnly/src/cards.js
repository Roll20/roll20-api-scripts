// What the GM and the players see after a secret roll (plan §4.4):
// - Roll20's own card always shows where the client has secret rolls.
// - The Mod's own card repeats the roll only when the game's support is "no"
//   (Legacy client) or not known yet, or when Roll20's roll did not go through.
// - Where Roll20's card shows, one short GM line adds what it cannot carry
//   (DC, outcome, Reveal), only when there is something to add.
// - The player gets Roll20's own line for /sr, and nothing for /ssr.

import {
  buildButton,
  buildCard,
  buildNote,
  buildRow,
  buildSecondaryButton,
  whisper,
} from './chat.js';
import {
  API_PLAYER_ID,
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CARD_BG_BOTTOM,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  MODE_SUPER,
  SCRIPT_NAME,
  SUPPORT_UNKNOWN,
  SUPPORT_YES,
} from './constants.js';
import { characterPlayers } from './characters.js';
import { getConfig, getSupport } from './state.js';
import { rich, tr } from './text.js';
import { escapeHtml, getGmPlayerIds, signed } from './utils.js';

// A one-line message (the GM's extras line, the player's confirmation): a small
// card with its own background and text colour, readable in light and dark themes.
const LINE_STYLE = [
  `border:1px solid ${COLOR_BORDER}`,
  `border-left:3px solid ${COLOR_ACCENT}`,
  'border-radius:3px',
  'padding:3px 6px',
  'margin:2px 0',
  `background:${COLOR_CARD_BG_BOTTOM}`,
  `color:${COLOR_TEXT}`,
  'font-size:0.92em',
].join(';');

/**
 * Says whether Roll20's own card showed for a roll.
 *
 * @param {object} record Roll record.
 * @returns {boolean} True when the GM saw Roll20's card.
 */
export function roll20CardShown(record) {
  return record.viaRoll20 && !record.passive && getSupport().status === SUPPORT_YES;
}

/**
 * Says whether a roll has something Roll20's card cannot show.
 *
 * @param {object} record Roll record.
 * @returns {boolean} True when the extras line is worth sending.
 */
export function hasExtras(record) {
  return (
    (record.dc !== null && record.dc !== undefined) ||
    record.death ||
    Boolean(record.groupKey) ||
    getConfig().revealEvery
  );
}

/**
 * Returns the outcome text for a roll: "Pass (+3)", "Critical failure".
 *
 * @param {object} record Roll record.
 * @returns {string} Text, empty when there is no outcome.
 */
export function outcomeText(record) {
  if (!record.degree || record.degree === 'none') {
    return '';
  }
  const word = tr(`outcomes.${record.degree}`);
  const margin =
    record.margin === null || record.margin === undefined || record.death
      ? ''
      : ` (${signed(record.margin)})`;
  const flag = record.flag ? ` · ${tr(`flags.${record.flag}`)}` : '';
  return `${word}${margin}${flag}`;
}

/**
 * Builds the coloured outcome HTML.
 *
 * @param {object} record Roll record.
 * @returns {string} HTML, empty when there is none.
 */
function outcomeHtml(record) {
  const text = outcomeText(record);
  return text
    ? `<strong style="color:${record.colour || COLOR_ACCENT}">${escapeHtml(text)}</strong>`
    : '';
}

/**
 * Builds the Reveal and Re-roll buttons for a roll.
 *
 * @param {object} record Roll record.
 * @returns {string} HTML.
 */
export function rollButtons(record) {
  const buttons = [buildButton(tr('buttons.reveal'), `${COMMAND} reveal ${record.id}`)];
  if (getConfig().revealTo !== 'all') {
    buttons.push(
      buildSecondaryButton(tr('buttons.revealAll'), `${COMMAND} reveal ${record.id} all`)
    );
  }
  if (record.source !== 'typed' && record.source !== 'tray') {
    buttons.push(buildSecondaryButton(tr('buttons.reroll'), `${COMMAND} reroll ${record.id}`));
  }
  return buttons.join('');
}

/**
 * Builds the one-line GM note under Roll20's own card.
 *
 * @param {object} record Roll record.
 * @param {string} [extraHtml] Trusted HTML added at the end (death save count).
 * @returns {string} HTML.
 */
export function buildExtrasLine(record, extraHtml = '') {
  const dc =
    record.dc === null || record.dc === undefined
      ? ''
      : ` · ${tr('card.dcValue', { dc: record.dc })}`;
  const total = record.total === null ? '' : ` = <strong>${record.total}</strong>`;
  const outcome = outcomeHtml(record);
  return [
    `<div style="${LINE_STYLE}">`,
    `<div><strong>${escapeHtml(record.name)}</strong> · ${escapeHtml(record.label)}${escapeHtml(dc)}${total}${outcome ? ` · ${outcome}` : ''}</div>`,
    extraHtml,
    `<div style="margin-top:2px">${rollButtons(record)}</div>`,
    '</div>',
  ].join('');
}

/**
 * Builds the Mod's own card body for a roll.
 *
 * @param {object} record Roll record.
 * @param {string} [extraHtml] Trusted HTML added before the buttons.
 * @returns {string} HTML.
 */
export function buildRollBody(record, extraHtml = '') {
  const lines = [
    buildRow(tr('card.character'), `<strong>${escapeHtml(record.name)}</strong>`),
    buildRow(tr('card.roll'), escapeHtml(record.label)),
  ];
  if (record.passive) {
    lines.push(buildRow(tr('card.passive'), escapeHtml(tr('card.noDice'))));
  } else if (record.diceText) {
    lines.push(buildRow(tr('card.dice'), escapeHtml(record.diceText)));
  }
  if (record.mod || record.extra) {
    lines.push(
      buildRow(tr('card.modifier'), escapeHtml(signed((record.mod || 0) + (record.extra || 0))))
    );
  }
  if (record.total !== null) {
    lines.push(
      `<div style="text-align:center;margin:6px 0 2px 0"><span style="display:inline-block;min-width:2.2em;padding:2px 8px;border:2px solid ${record.colour || COLOR_ACCENT};border-radius:4px;font-size:1.6em;font-weight:bold">${record.total}</span></div>`
    );
  } else {
    lines.push(buildNote(tr('card.noResult')));
  }
  if (record.dc !== null && record.dc !== undefined) {
    lines.push(buildRow(tr('card.dc'), `<strong>${record.dc}</strong>`));
  }
  const outcome = outcomeHtml(record);
  if (outcome) {
    lines.push(`<div style="text-align:center;font-size:1.1em;margin:2px 0">${outcome}</div>`);
  }
  if (
    !record.found &&
    record.charId &&
    !record.passive &&
    record.mod === 0 &&
    record.groupId !== 'flat'
  ) {
    lines.push(buildNote(tr('card.notOnSheet')));
  }
  lines.push(extraHtml);
  lines.push(`<div style="text-align:center;margin-top:4px">${rollButtons(record)}</div>`);
  if (!record.passive && getSupport().status === SUPPORT_UNKNOWN) {
    lines.push(
      `<div style="border-top:1px solid ${COLOR_BORDER};margin-top:5px;padding-top:3px;color:${COLOR_MUTED};font-size:0.85em">${rich('card.supportUnknown')} ${buildSecondaryButton(tr('buttons.check'), `${COMMAND} check`)}</div>`
    );
  }
  return lines.join('');
}

/**
 * Card title for a roll.
 *
 * @param {object} record Roll record.
 * @returns {string} Title.
 */
export function rollTitle(record) {
  return tr(record.secrecy === MODE_SUPER ? 'titles.superSecretRoll' : 'titles.secretRoll');
}

/**
 * Sends the GM what a single roll needs (nothing, the extras line, or the
 * Mod's own card).
 *
 * @param {object} record Roll record.
 * @param {string} [extraHtml] Trusted HTML (death save counts, trigger name).
 * @param {boolean} [force] Send the extras line even with nothing to add.
 * @returns {void}
 */
export function sendGmCard(record, extraHtml = '', force = false) {
  if (roll20CardShown(record)) {
    if (hasExtras(record) || extraHtml || force) {
      sendGmHtml(buildExtrasLine(record, extraHtml));
    }
    return;
  }
  whisper(null, rollTitle(record), buildRollBody(record, extraHtml));
}

/**
 * Whispers trusted HTML to every GM.
 *
 * @param {string} html HTML.
 * @returns {void}
 */
export function sendGmHtml(html) {
  sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
}

/**
 * Tells the player who made a /sr roll that it was sent, as Roll20 does for a
 * roll typed by hand. Roll20 does not do this for a Mod's roll. /ssr says
 * nothing, as in Roll20.
 *
 * @param {object} record Roll record.
 * @returns {void}
 */
export function confirmToPlayer(record) {
  const id = record.requestedBy;
  if (record.secrecy === MODE_SUPER || !id || id === API_PLAYER_ID || playerIsGM(id)) {
    return;
  }
  const player = getObj('player', id);
  if (!player) {
    return;
  }
  const name = String(player.get('displayname') || '').replaceAll('"', '');
  sendChat(
    SCRIPT_NAME,
    // Its own background and text colour, so it reads the same in Roll20's light and dark themes
    `/w "${name}" <div style="${LINE_STYLE};font-style:italic">${escapeHtml(tr('player.sent'))}</div>`,
    null,
    { noarchive: true }
  );
}

/**
 * Returns who a reveal goes to: the player who rolled and the character's
 * players.
 *
 * @param {object} record Roll record.
 * @returns {string[]} Player IDs (not GMs).
 */
export function revealPlayers(record) {
  const ids = new Set();
  if (
    record.requestedBy &&
    record.requestedBy !== API_PLAYER_ID &&
    !playerIsGM(record.requestedBy)
  ) {
    ids.add(record.requestedBy);
  }
  const character = record.charId ? getObj('character', record.charId) : null;
  for (const id of characterPlayers(character)) {
    if (id !== 'all') {
      ids.add(id);
    }
  }
  return [...ids];
}

/**
 * Builds the reveal card body.
 *
 * @param {object} record Roll record.
 * @returns {string} HTML.
 */
export function buildRevealBody(record) {
  const lines = [
    buildRow(tr('card.character'), `<strong>${escapeHtml(record.name)}</strong>`),
    buildRow(tr('card.roll'), escapeHtml(record.label)),
  ];
  if (record.diceText) {
    lines.push(buildRow(tr('card.dice'), escapeHtml(record.diceText)));
  }
  lines.push(buildRow(tr('card.total'), `<strong>${record.total ?? '—'}</strong>`));
  if (getConfig().showDcOnReveal && record.dc !== null && record.dc !== undefined) {
    lines.push(buildRow(tr('card.dc'), String(record.dc)));
  }
  const outcome = getConfig().showDcOnReveal || record.dc === null ? outcomeHtml(record) : '';
  if (outcome) {
    lines.push(`<div style="text-align:center;margin:3px 0">${outcome}</div>`);
  }
  return lines.join('');
}

/**
 * Reveals a roll.
 *
 * @param {object} record Roll record.
 * @param {boolean} toAll Reveal to everyone.
 * @param {object} [options] Options.
 * @param {boolean} [options.gmCopy] Whisper the GM a copy (a group reveal sends one summary instead).
 * @returns {string[]|'all'} Who it went to.
 */
export function revealRoll(record, toAll, { gmCopy = true } = {}) {
  const title = tr('titles.revealed');
  const body = buildRevealBody(record);
  record.revealed = true;
  if (toAll) {
    sendChat(SCRIPT_NAME, buildCard(title, body));
    return 'all';
  }
  const players = revealPlayers(record);
  for (const id of players) {
    whisper(id, title, body);
  }
  if (!gmCopy) {
    return players;
  }
  whisper(
    null,
    title,
    `${body}${buildNote(players.length ? tr('card.revealedTo', { count: players.length }) : tr('card.revealedNobody'))}`
  );
  return players;
}

/**
 * Returns every GM's player ID (for tests and other Mods).
 *
 * @returns {string[]} IDs.
 */
export function gmIds() {
  return getGmPlayerIds();
}
