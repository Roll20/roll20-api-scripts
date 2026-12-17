import { ALLOWED_STATES, COMMAND, COLOR_MUTED } from './constants.js';
import { getTokenState, getTokenProfile, getTokenProfileId, getSettings, textOr } from './state.js';
import {
  escapeHtml,
  getSafeTokenName,
  whisperSender,
  button,
  buttonCell,
  buildButtonGrid,
  buildSectionLabel,
  buildRow,
  BUTTON_TABLE_STYLE,
} from './messages.js';
import { t, isRtlLocale } from './i18n.js';

const DIRECTION_LABELS = {
  n: 'N',
  ne: 'NE',
  e: 'E',
  se: 'SE',
  s: 'S',
  sw: 'SW',
  w: 'W',
  nw: 'NW',
};

// The eight directions laid out as a compass; the centre cell is empty.
const COMPASS_ROWS = [
  ['nw', 'n', 'ne'],
  ['w', null, 'e'],
  ['sw', 's', 'se'],
];

// The compass is three equal columns; its labels (N, NE ...) fit on one line.
const COMPASS_CELL_WIDTH = '33.33%';

/**
 * Builds a 3 x 3 compass of direction buttons.
 *
 * @param {string} flag Command flag, such as 'move' or 'face'.
 * @param {string} current Direction the token faces, shown as a primary button.
 * @returns {string} HTML table.
 */
function buildCompass(flag, current) {
  const rows = COMPASS_ROWS.map((row) => {
    const cells = row.map((d) => {
      if (!d) {
        return `<td style="width:${COMPASS_CELL_WIDTH};padding:0;text-align:center;vertical-align:middle;border:none;color:${COLOR_MUTED}">&#9679;</td>`;
      }
      const b = button(DIRECTION_LABELS[d], `${COMMAND} --${flag} ${d}`, {
        primary: d === current,
      });
      return buttonCell(b, { lines: 1, width: COMPASS_CELL_WIDTH });
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  // West stays on the left in a right-to-left language
  const direction = isRtlLocale(getSettings().language) ? ';direction:ltr' : '';
  return `<table style="${BUTTON_TABLE_STYLE}${direction}">${rows.join('')}</table>`;
}

/**
 * Whispers the A.D.A.M. control deck menu to the command sender for the given token.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {object} token Roll20 graphic token object.
 * @returns {void}
 */
export function showTokenMenu(msg, token) {
  const { language } = getSettings();
  const tokenId = token.get('_id');
  const tokenState = getTokenState(tokenId);
  const profileId = getTokenProfileId(tokenId);
  const profile = getTokenProfile(tokenId);
  const tokenName = getSafeTokenName(token, t('names.unknownToken', language));
  const facing = tokenState.currentDirection || 's';

  const stateButtons = ALLOWED_STATES.map((s) => {
    return button(t('menu.states.' + s, language), `${COMMAND} --state ${s}`, {
      primary: tokenState.currentState === s,
    });
  });

  const profileValue = profileId
    ? escapeHtml(textOr(profile?.displayName, profileId))
    : `<em>${t('menu.noProfile', language)}</em>`;

  const menuHtml = [
    `<div style="text-align:center;font-weight:bold;margin-bottom:2px">${tokenName}</div>`,
    buildRow(
      t('menu.stateLabel', language),
      `<strong>${escapeHtml(t('menu.states.' + tokenState.currentState, language))}</strong>`
    ),
    buildRow(t('menu.facingLabel', language), `<strong>${facing.toUpperCase()}</strong>`),
    buildRow(t('menu.profileLabel', language), profileValue),
    buildSectionLabel(t('menu.movement', language)),
    buildCompass('move', ''),
    buildSectionLabel(t('menu.facing', language)),
    buildCompass('face', facing),
    buildSectionLabel(t('menu.state', language)),
    // Two columns: at four, a label such as "Spellcast" broke mid-word (live check).
    buildButtonGrid(stateButtons, 2),
    buildButtonGrid(
      [
        button(t('menu.help', language), `${COMMAND} --help`),
        button(t('menu.config', language), `${COMMAND} --config`),
      ],
      2
    ),
  ].join('');

  whisperSender(msg, menuHtml, t('titles.adamsMenu', language));
}
