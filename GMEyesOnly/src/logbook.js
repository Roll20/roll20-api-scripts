// The GM-only "Secret Rolls Log" handout: the newest rolls with who, what,
// total, DC, outcome and whether they were revealed.

import {
  COLOR_ACCENT,
  COMMAND,
  HANDOUT_LOG_NAME,
  MODE_SUPER,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { outcomeText } from './cards.js';
import { getDirectionStyle } from './i18n.js';
import { STYLE, handoutButton, handoutHeader, table, upsertHandout } from './handouts.js';
import { getConfig, recentRolls } from './state.js';
import { tr } from './text.js';
import { escapeHtml } from './utils.js';

let timer = null;

/**
 * Builds the log handout.
 *
 * @returns {string} HTML.
 */
export function buildLogHtml() {
  const config = getConfig();
  const rolls = recentRolls(config.logSize);
  const superTag = ` <span style="color:${COLOR_ACCENT}">(${escapeHtml(tr('modes.ssrShort'))})</span>`;
  const rows = rolls.map((r) => [
    escapeHtml(new Date(r.at).toISOString().slice(5, 16).replace('T', ' ')),
    escapeHtml(r.name),
    escapeHtml(r.label) + (r.secrecy === MODE_SUPER ? superTag : ''),
    `<strong>${r.total ?? '—'}</strong>`,
    r.dc === null || r.dc === undefined ? '' : String(r.dc),
    `<span style="color:${r.colour || 'inherit'}">${escapeHtml(outcomeText(r))}</span>`,
    r.revealed
      ? escapeHtml(tr('log.yes'))
      : handoutButton(tr('buttons.revealShort'), `${COMMAND} reveal ${r.id}`, true),
  ]);
  const body = rows.length
    ? table(
        [
          'log.time',
          'log.who',
          'log.roll',
          'log.total',
          'log.dc',
          'log.outcome',
          'log.revealed',
        ].map((k) => tr(k)),
        rows
      )
    : `<p style="${STYLE.p}">${escapeHtml(tr('log.empty'))}</p>`;
  return `<div style="${STYLE.outer}${getDirectionStyle(config.language)}">
    ${handoutHeader(tr('log.title'), `${SCRIPT_NAME} ${SCRIPT_VERSION} • ${tr('log.subtitle', { count: config.logSize })}`)}
    ${body}
    <div style="margin-top:6px">${handoutButton(tr('buttons.clearLog'), `${COMMAND} log clear`, true)}</div>
  </div>`;
}

/**
 * Rebuilds the log handout now.
 *
 * @returns {object|null} Handout.
 */
export function refreshLog() {
  clearTimeout(timer);
  timer = null;
  return upsertHandout(HANDOUT_LOG_NAME, buildLogHtml());
}

/**
 * Rebuilds the log handout soon, once a burst of rolls (a group roll) is done.
 *
 * @returns {void}
 */
export function scheduleLog() {
  if (timer) {
    return;
  }
  timer = setTimeout(() => {
    timer = null;
    refreshLog();
  }, 1500);
}
