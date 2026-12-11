// Dice tray handouts (plan §3.6), laid out like Roll20's Dice Roller: a row
// per die, a column per number of dice. Roll20's roller has no Super-Secret
// tab, so the GM's Super-Secret tray is the main one; the players' Secret tray
// is only shared when the GM allows it.
//
// Handout links run as whoever clicks them, so the Mod knows who rolled.

import {
  COMMAND,
  HANDOUT_SUPER_TRAY_NAME,
  HANDOUT_TRAY_NAME,
  MODE_SECRET,
  MODE_SUPER,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  TRAY_COUNTS,
  TRAY_DICE,
} from './constants.js';
import { getDirectionStyle } from './i18n.js';
import { HANDOUT_BODY_PX, buildButtonGrid } from './buttons.js';
import { STYLE, handoutButton, handoutHeader, headingStyle, upsertHandout } from './handouts.js';
import { getConfig } from './state.js';
import { tr } from './text.js';
import { escapeHtml, queryText } from './utils.js';

/**
 * Builds one tray.
 *
 * @param {string} mode sr or ssr.
 * @returns {string} HTML.
 */
export function buildTrayHtml(mode) {
  const lang = getConfig().language;
  const flag = `--${mode}`;
  const th = headingStyle(lang);
  const cell = (label, expr) => {
    const command = escapeHtml(`${COMMAND} dice ${expr} ${flag}`);
    return `<td style="${STYLE.tdCenter}"><a href="${command}" style="${STYLE.cell}">${escapeHtml(label)}</a></td>`;
  };
  const countHeads = TRAY_COUNTS.map(
    (n) => `<th style="${STYLE.th};text-align:center">${n}</th>`
  ).join('');
  const head = `<tr><th style="${STYLE.th}"></th>${countHeads}</tr>`;
  const rows = TRAY_DICE.map((sides) => {
    const cells = TRAY_COUNTS.map((n) => cell(n + 'd' + sides, n + 'd' + sides)).join('');
    return `<tr><th style="${th}">D${sides}</th>${cells}</tr>`;
  }).join('');
  const mod = queryText(tr('prompts.modifier'));
  const modifierCell = cell(tr('tray.modifier'), '1d20+?{' + mod + '|0}');
  const extra = `<tr><th style="${th}">D20</th>${cell(tr('tray.advantage'), '2d20kh1')}${cell(tr('tray.disadvantage'), '2d20kl1')}${modifierCell}<td style="${STYLE.tdCenter}" colspan="3"></td></tr>`;
  const custom = handoutButton(
    tr('tray.custom'),
    `${COMMAND} dice ?{${queryText(tr('prompts.dice'))}|1d20} ${flag}`,
    true
  );
  const selected = ['save', 'ability', 'skill', 'other'].map((g) =>
    handoutButton(tr(`groups.${g}`), `${COMMAND} pick ${g} --selected`, true)
  );
  const title = tr(mode === MODE_SUPER ? 'tray.superTitle' : 'tray.title');
  const intro = tr(mode === MODE_SUPER ? 'tray.superIntro' : 'tray.intro');
  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(title, `${SCRIPT_NAME} ${SCRIPT_VERSION}`)}
    <p style="${STYLE.p}">${escapeHtml(intro)}</p>
    <table style="${STYLE.table};table-layout:fixed">${head}${rows}${extra}</table>
    ${buildButtonGrid([custom], 1, HANDOUT_BODY_PX)}
    <div style="${STYLE.section}">${escapeHtml(tr('tray.forSelected'))}</div>
    ${buildButtonGrid(selected, 4, HANDOUT_BODY_PX)}
  </div>`;
}

/**
 * Builds or rebuilds both trays. The Secret tray is in players' journals only
 * when the GM allows it.
 *
 * @returns {{superTray: object|null, tray: object|null}} The handouts.
 */
export function buildTrays() {
  const superTray = upsertHandout(HANDOUT_SUPER_TRAY_NAME, buildTrayHtml(MODE_SUPER));
  const tray = upsertHandout(HANDOUT_TRAY_NAME, buildTrayHtml(MODE_SECRET), {
    players: getConfig().playerTray,
  });
  return { superTray, tray };
}

/**
 * Updates who sees the Secret tray after the setting changes.
 *
 * @returns {void}
 */
export function refreshTrayAccess() {
  if (findObjs({ _type: 'handout', name: HANDOUT_TRAY_NAME }).length) {
    buildTrays();
  }
}
