// ————— CHAT CARD OUTPUT —————

import { buildButton, buildButtonGrid, CHAT_ICON_STYLE } from './chat.js';
import { cardCounters, defaultParameters, HANDOUT_ICON } from './constants.js';
import { getDirectionStyle, getLtrBlockStyle, hasHebrew, isRtl } from './i18n.js';
import { getConfig } from './state.js';
import { escapeHtml, setApart, tr } from './text.js';

/**
 * The side a row of the card starts at: the right in a right-to-left language.
 *
 * @returns {string} 'left' or 'right'.
 */
const startSide = () => (isRtl(getConfig().language) ? 'right' : 'left');

/**
 * The direction of the card. It goes first in the card's style: the style settings may end in a semicolon, and
 * Roll20's chat drops what follows two of them.
 *
 * @returns {string} CSS, empty in a left-to-right language.
 */
const cardDirection = () => getDirectionStyle(getConfig().language);

/**
 * Builds the opening HTML of the results card: the outer container and the title/subtitle header, with the width,
 * header and text of the house card (buildCard in chat.js) unless the style settings change them.
 * The subtitle is leftsub and rightsub joined by subtitleseperator, or whichever one is non-empty. Style
 * placeholders are filled from cardParameters.
 *
 * @param {object} cardParameters - Chat card style/content settings (title, leftsub, rightsub, subtitleseperator,
 *   colours, fonts).
 * @returns {string} HTML for the card header (the outer div is closed later by buildTableBody).
 */
export const buildTitle = function (cardParameters) {
  let subtitle = '';
  if (cardParameters.leftsub !== '' && cardParameters.rightsub !== '') {
    subtitle = cardParameters.leftsub + cardParameters.subtitleseperator + cardParameters.rightsub;
  }
  if (cardParameters.leftsub !== '' && cardParameters.rightsub === '') {
    subtitle = cardParameters.leftsub;
  }
  if (cardParameters.leftsub === '' && cardParameters.rightsub !== '') {
    subtitle = cardParameters.rightsub;
  }

  const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
  //a background of the caller's own may be a light one, so its title keeps an outline
  const outline =
    cardParameters.titlecardbackground === defaultParameters.titlecardbackground
      ? ''
      : ';text-shadow:-1px 1px 0 #000,1px 1px 0 #000,1px -1px 0 #000,-1px -1px 0 #000';
  const output =
    `<div style="${cardDirection()}width:100%;margin:2px auto;overflow:hidden;text-align:${startSide()};background:!{tablebgcolor};color:!{oddrowfontcolor};border:!{tableborder};border-radius:!{tableborderradius};box-shadow:!{tableshadow}">` +
    `<div style="padding:4px 8px;text-align:center;background:!{titlecardbackground};border-bottom:!{titlecardbottomborder}">` +
    `<div style="font-family:!{titlefontface};font-size:!{titlefontsize};line-height:!{titlefontlineheight};color:!{titlefontcolor};font-weight:bold;font-variant:small-caps;letter-spacing:0.05em${outline}">${icon}${setApart(cardParameters.title)}</div>` +
    (subtitle
      ? `<div style="font-family:!{subtitlefontface};font-size:!{subtitlefontsize};color:!{subtitlefontcolor};font-weight:bold">${setApart(subtitle)}</div>`
      : '') +
    `</div>`;
  return replaceStyleInformation(output, cardParameters);
};

//Inline roll for a plain-number damage formula. Roll20 can't start an inline roll with a negative number,
//so healing amounts are written as "0 - n". Non-numeric values count as 0.
/**
 * Turns a plain-number damage value into an inline-roll string. Negative (healing) values are written as '0 - n'
 * because Roll20 inline rolls cannot start with a negative number.
 *
 * @param {number} base - Flat damage amount; non-finite values are treated as 0.
 * @returns {string} Inline-roll string such as '[[5]]' or '[[0 - 5]]'.
 */
export const baseDamageFormula = function (base) {
  const n = Number.isFinite(base) ? base : 0;
  return n < 0 ? `[[0 - ${Math.abs(n)}]]` : `[[${n}]]`;
};

//Damage row(s) for the chat card: every damage roll with a non-zero result is shown, so formula 2
//still appears when formula 1 is absent. Returns '' when there is no damage to show.
/**
 * Builds the damage section of the chat card from the rolled damage results. Every roll with a non-zero result is
 * shown, so damage 2 still appears when damage 1 is absent.
 *
 * @param {object[]} damageRolls - Damage roll results, each with styled_1 (inline-roll HTML) and result_1 (array of
 *   totals).
 * @param {object} aoeLink - AoE link object from state; supplies damageType1/damageType2 and cardParameters.
 * @returns {string} HTML for the damage row, or '' when there is no damage to show.
 */
export const buildDamageRows = function (damageRolls, aoeLink) {
  const shown = damageRolls
    .map((r, idx) => {
      return {
        styled: r.styled_1,
        type: idx === 0 ? aoeLink.damageType1 : aoeLink.damageType2,
        value: r.result_1 ? r.result_1[0] : 0,
      };
    })
    .filter((r) => r.value);
  if (shown.length === 0) {
    return '';
  }
  const second = shown[1] || { styled: '', type: '' };
  return buildDamageRow(aoeLink.cardParameters, shown[0].styled, shown[0].type, second.styled, second.type);
};

/**
 * Builds a one-row HTML table showing one or two damage rolls with their damage types.
 *
 * @param {object} cardParameters - Chat card style settings used to fill placeholders.
 * @param {string} damRoll1 - Inline-roll HTML for the first damage roll.
 * @param {string} damType1 - Damage type label for the first roll.
 * @param {string} [damRoll2=''] - Inline-roll HTML for the second damage roll; omitted from the row when empty.
 * @param {string} [damType2=''] - Damage type label for the second roll.
 * @returns {string} HTML table for the damage row.
 */
export const buildDamageRow = function (cardParameters, damRoll1, damType1, damRoll2 = '', damType2 = '') {
  const damageCell = (roll, type) =>
    `<td style="padding:3px;vertical-align:middle;text-align:center;font-weight:bold;font-size:!{bodyfontsize};font-family:!{bodyfontface}">` +
    `<span>${escapeHtml(tr('card.dmg'))}</span>` +
    ` ${roll} ` +
    `<span>${setApart(type)}</span>` +
    `</td>`;

  let rowData = damageCell(damRoll1, damType1);
  if (damRoll2 !== '') {
    rowData = rowData + damageCell(damRoll2, damType2);
  }

  let output =
    `<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:!{bodyfontsize};font-family:!{bodyfontface};border-bottom:1px solid #4f6276">` +
    `<tr style="background: !{tablebgcolor}; text-align:center">${rowData}</tr>` +
    `</table>`;

  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Colours for the next row of the saving-throw table, alternating odd/even rows via the shared row counter.
 *
 * @param {object} cardParameters - Chat card style settings, including odd/even row colours.
 * @returns {{rowBackground:string, fontColor:string}} Background and text colour for the row.
 */
export const nextRowColors = function (cardParameters) {
  cardCounters.rows += 1;
  return cardCounters.rows % 2 === 0
    ? { rowBackground: cardParameters.evenrowbackground, fontColor: cardParameters.evenrowfontcolor }
    : { rowBackground: cardParameters.oddrowbackground, fontColor: cardParameters.oddrowfontcolor };
};

/** The text colour of the row that nextRowColors gives next. */
const fontColorOf = (cardParameters) =>
  cardCounters.rows % 2 === 1 ? cardParameters.evenrowfontcolor : cardParameters.oddrowfontcolor;

/**
 * Builds the header row (Target / Roll / P/F? / Dam.) of the saving-throw table.
 * Increments the shared row counter to choose the odd/even row colours.
 *
 * @param {object} cardParameters - Chat card style settings, including odd/even row colours.
 * @returns {string} HTML <tr> for the save table header.
 */
export const buildSaveHeaderRow = function (cardParameters) {
  const { rowBackground, fontColor } = nextRowColors(cardParameters);

  let output =
    `<tr style="background: ${rowBackground}; color:${fontColor}; text-align:center;border-bottom: 1px solid #4f6276;">` +
    `<td style="padding:3px;vertical-align:middle;text-align:${startSide()};font-weight:bolder;">${escapeHtml(tr('card.target'))}</td>` +
    `<td style="width:42px;text-align:center;font-weight:bold;padding: 2px 2px">${escapeHtml(tr('card.roll'))}</td>` +
    `<td style="width:42px;text-align:center; font-weight:bold; padding: 2px 2px">${escapeHtml(tr('card.passFail'))}</td>` +
    `<td style="width:58px;font-weight:bold; padding: 2px 2px">${escapeHtml(tr('card.damage'))}</td>` +
    `</tr>`;
  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Assembles the saving-throw table from the header row, the save rows and the description row, and closes the
 * card opened by buildTitle.
 *
 * @param {string} saveHeaderRow - HTML header row ('' to omit).
 * @param {string} saveRows - Concatenated HTML save rows ('' to omit).
 * @param {string} descRow - HTML description row ('' to omit).
 * @param {object} cardParameters - Chat card style settings used to fill placeholders.
 * @param {string} [applyAll=''] - Command of the Apply all button; '' for no button.
 * @returns {string} HTML for the table body and card closing tags.
 */
export const buildTableBody = function (saveHeaderRow, saveRows, descRow, cardParameters, applyAll = '') {
  const button = applyAll
    ? `<div style="padding:4px 8px">${buildButtonGrid([buildButton(tr('buttons.applyAll'), applyAll)], 1)}</div>`
    : '';
  let output =
    `<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:!{bodyfontsize};font-family:!{bodyfontface}">` +
    `${saveHeaderRow}` +
    `${saveRows}` +
    `${descRow}` +
    `</table>${button}</div>`;

  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/** Shown where nothing was rolled or set, in place of a 0. */
const NONE = '\u2014';

/**
 * The text and colour of a target's P/F badge.
 *
 * @param {boolean} success - Whether the target passed its save.
 * @param {boolean} nothing - Whether the AoE has no save, damage or marker.
 * @returns {{text: string, colour: string}} HTML text and background colour.
 */
const badgeOf = function (success, nothing) {
  if (nothing) return { text: NONE, colour: '#4f6276' };
  return success
    ? { text: escapeHtml(tr('card.pass')), colour: '#3FB315' }
    : { text: escapeHtml(tr('card.fail')), colour: '#b50e0c' };
};

/**
 * Builds a target's damage: a link that changes it, or plain text once it is applied. Hovering over it says what
 * changed the damage rolled.
 *
 * @param {string} amount - The damage (HTML).
 * @param {string} why - What changed the damage, or '' for nothing.
 * @param {string} edit - The command that changes it, or '' for none.
 * @param {string} color - The row's text colour.
 * @returns {string} HTML.
 */
const damageHtml = function (amount, why, edit, color) {
  if (edit) {
    const title = [why, tr('card.editTitle')].filter(Boolean).join(' | ');
    return `<a href="${escapeHtml(edit)}" title="${escapeHtml(title)}" style="background:transparent;border:none;padding:0;color:${color};font-weight:bold;text-decoration:underline">${amount}</a>`;
  }
  return why ? `<span class="showtip tipsy" title="${escapeHtml(why)}" style="cursor:help">${amount}</span>` : amount;
};

/**
 * Builds one target's row in the saving-throw table: token image (ping-pull link), name, save roll(s), a P/F badge
 * and the damage taken.
 * Unless damage is auto-applied, the P/F badge is a button that applies the target's stored result.
 * Increments the shared row counter for row colours.
 *
 * @param {object} target - The target, from processTokenRolls: pic, id, layer ('gmlayer' makes the ping GM-only),
 *   styled_1 and styled_2 (save roll HTML) and roll2x (show the second roll).
 * @param {object} row - What happened: name (shown), success (passed its save), damage (amounts, joined with '/'),
 *   RVI (resist/vulnerable/immune letters), note (what Evasion did, '' for nothing), why (what changed the damage,
 *   shown on hover, '' for nothing), command and edit (the badge's and the damage's commands, '' for none), noSave (no save was rolled) and nothing (no damage or marker either).
 * @param {object} cardParameters - Chat card style settings.
 * @returns {string} The row HTML.
 */
export const buildSaveRow = function (target, row, cardParameters) {
  const { pic: imageURL, id, layer, styled_1: saveInline1, styled_2: saveInline2, roll2x } = target;
  const { name, success, damage, RVI, note, why, command, edit, noSave, nothing } = row;
  const applyDamLink = command ? ` href='${command}'` : '';
  const amount = nothing ? NONE : setApart(damage.join(' / '));
  const damString = damageHtml(amount, why, edit, fontColorOf(cardParameters));

  let RVI_output = '';
  if (RVI.length > 0) {
    RVI_output = `<span style="font-size: 10px; vertical-align: super">${RVI}</span>`;
  }

  const { rowBackground, fontColor } = nextRowColors(cardParameters);

  //P/F badge: green "P" for a pass, red "F" for a fail, a grey dash when the AoE does nothing by itself; a button for !smartapply unless damage was auto-applied.
  //The cell draws the button (house method), so every row's button fills the column with the same width and edges
  //whatever the translated word.
  const badge = badgeOf(success, nothing);
  const secondRoll = roll2x ? saveInline2 : '';
  const rolls = noSave ? NONE : `${saveInline1}${secondRoll}`;
  const result = `<td style="text-align:center;vertical-align:middle;background:${badge.colour};border:1px solid #4f6276;padding:0"><a style="display:block;text-align:center;font-weight:bold;color:#ffffff;background:transparent;border:none;padding:2px;text-decoration:none;cursor:pointer"${applyDamLink}>${badge.text}</a></td>`;

  //ping-pull for tokens on gm layer will only be visible to gm. Otherwise, all players see ping-pull
  const pingCmd = layer === 'gmlayer' ? '!smartpinggm' : '!smartpingall';

  let output =
    `<tr style="background: ${rowBackground}; color:${fontColor}">` +
    `<td style="padding:3px;height:25px">` +
    `<div style ="float:${startSide()};">` +
    `<a style="display:inline-block;vertical-align:middle;margin-right:4px;border-style:none;margin:0px;padding:0px;background: ${rowBackground}; cursor:pointer;" href="${pingCmd} ${id}">` +
    `<img style ="height:25px;width:25px;" src ="${imageURL}"></img>` +
    `</a>` +
    `</div>` +
    `<span style="vertical-align:middle;font-weight:bolder">${setApart(name)}</span>` +
    RVI_output +
    (note ? `<div style="font-size:0.85em">${escapeHtml(note)}</div>` : '') +
    `</td>` +
    `<td style="text-align:center">` +
    rolls +
    `</td>` +
    `${result}` +
    `<td style="text-align:center; font-weight:bold">${damString}</td>` +
    `</tr>`;

  output = replaceStyleInformation(output, cardParameters);

  return output;
};

/**
 * Builds the description row shown at the bottom of the saving-throw table.
 *
 * @param {string} descText - Description text or HTML.
 * @param {object} cardParameters - Chat card style settings used to fill placeholders.
 * @returns {string} HTML for the description row, or '' when there is no description.
 */
export const buildDescRow = function (descText, cardParameters) {
  if (!descText) {
    return '';
  }
  //a description with no Hebrew keeps its own direction in a right-to-left card
  const direction = hasHebrew(descText) ? '' : getLtrBlockStyle(getConfig().language);
  let output =
    `<tr style="background:!{tablebgcolor}">` +
    `<td colspan="4" style="padding:3px 8px;border-top:1px solid #4f6276">` +
    `<div style="text-align:justify;text-justify:inter-word; ${direction}">${descText}</div>` +
    `</td>` +
    `</tr>`;

  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Drops semicolons and spaces from the end of a style value: Roll20's chat drops the styles after two semicolons.
 *
 * @param {string} value - A style value.
 * @returns {string} The value without them.
 */
const trimStyleEnd = function (value) {
  let end = value.length;
  while (end > 0 && (value[end - 1] === ';' || value[end - 1].trim() === '')) end--;
  return value.slice(0, end);
};

/**
 * Replaces every !{styleName} placeholder in an HTML string with the matching value from cardParameters. A semicolon
 * at the end of a value is left out: Roll20's chat drops the styles after two in a row.
 *
 * @param {string} outputLine - HTML containing !{...} placeholders.
 * @param {object} cardParmeters - Chat card style settings keyed by placeholder name.
 * @returns {string} HTML with the known placeholders filled in.
 */
export const replaceStyleInformation = function (outputLine, cardParmeters) {
  const styleList = [
    'tableborder',
    'tablebgcolor',
    'tableborderradius',
    'tableshadow',
    'titlecardbackground',
    'titlecardbottomborder',
    'titlefontsize',
    'titlefontlineheight',
    'titlefontcolor',
    'bodyfontsize',
    'subtitlefontsize',
    'subtitlefontcolor',
    'titlefontface',
    'bodyfontface',
    'subtitlefontface',
    'buttonbackground',
    'buttontextcolor',
    'buttonbordercolor',
    'dicefontcolor',
    'dicefontsize',
    'descriptiontext',
    'oddrowfontcolor',
  ];

  for (const style of styleList) {
    outputLine = outputLine.replaceAll('!{' + style + '}', trimStyleEnd(String(cardParmeters[style] ?? '')));
  }
  return outputLine;
};
