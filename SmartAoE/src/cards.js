// ————— CHAT CARD OUTPUT —————

import { cardCounters, HANDOUT_ICON } from './constants.js';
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
 * Builds the opening HTML of the chat card: the outer container and the title/subtitle header.
 * The subtitle is leftsub and rightsub joined by subtitleseperator, or whichever one is non-empty. Style
 * placeholders are filled from cardParameters.
 *
 * @param {object} cardParameters - Chat card style/content settings (title, leftsub, rightsub, subtitleseperator,
 *   colours, fonts).
 * @returns {string} HTML for the card header (outer divs are closed later by buildTableBody/buildGMOutput).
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

  const icon = HANDOUT_ICON
    ? `<img src="${HANDOUT_ICON}" alt="" style="width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px">`
    : '';
  let output =
    `<div style="${cardDirection()}margin-left:!{leftmargin};width:272px;background:!{tablebgcolor};color:!{oddrowfontcolor};border-radius:!{tableborderradius}">` +
    `<div style="display: table; border: !{tableborder}; background-color: !{tablebgcolor}; width: 270px; text-align: ${startSide()}; border-radius: !{tableborderradius}; border-collapse: separate; box-shadow: !{tableshadow}">` +
    `<div style="display: table-header-group; background-image: !{titlecardbackground}; border-bottom: !{titlecardbottomborder};">` +
    `<div style="display: table-row;">` +
    `<div style="display: table-cell; padding: 2px 2px; text-align: center; border-bottom: !{titlecardbottomborder}border-top-left-radius: !{tableborderradius};border-top-right-radius: !{tableborderradius};">` +
    `<span style="font-family: !{titlefontface}; font-style:normal; font-size: !{titlefontsize}; line-height: !{titlefontlineheight}; font-weight: bold; color: !{titlefontcolor}; text-shadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;">${icon}${setApart(cardParameters.title)}</span>` +
    `<br><span style="font-family: !{subtitlefontface}; font-variant: normal; font-size: !{subtitlefontsize}; font-style:normal; font-weight: bold; color: !{subtitlefontcolor}; ">${setApart(subtitle)}</span>` +
    `</div>` +
    `</div>` +
    `</div>`;
  output = replaceStyleInformation(output, cardParameters);
  return output;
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
    `<td style="width:270px;padding:3px;line-height: !{lineheight};width:100%;vertical-align:middle;text-align:center;font-weight:bold; font-size:!{bodyfontsize}; font-family: !{bodyfontface}">` +
    `<span>${escapeHtml(tr('card.dmg'))}</span>` +
    `${roll}` +
    `<span>${setApart(type)}</span>` +
    `</td>`;

  let rowData = damageCell(damRoll1, damType1);
  if (damRoll2 !== '') {
    rowData = rowData + damageCell(damRoll2, damType2);
  }

  let output =
    `<table style="width:270px; border-collapse:collapse; table-layout:fixed; width 270px; font-size:!{bodyfontsize}; font-family: !{bodyfontface}; border-bottom: 1px solid #4f6276;">` +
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
    `<td style="width:150px;padding:3px;width:85%;vertical-align:middle;text-align:${startSide()};font-weight:bolder;">${escapeHtml(tr('card.target'))}</td>` +
    `<td style="width:30px;text-align:center;font-weight:bold;padding: 2px 2px">${escapeHtml(tr('card.roll'))}</td>` +
    `<td style="width:40px;text-align:center; font-weight:bold; padding: 2px 2px">${escapeHtml(tr('card.passFail'))}</td>` +
    `<td style="width:50px;font-weight:bold; padding: 2px 2px">${escapeHtml(tr('card.damage'))}</td>` +
    `</tr>`;
  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Wraps the GM-only save rows (e.g. tokens on the GM layer) in their own table for a separate whisper to the GM.
 * Closes the outer card divs opened by buildTitle.
 *
 * @param {string} saveRows - Concatenated HTML <tr> rows for GM-only targets.
 * @param {object} cardParameters - Chat card style settings used to fill placeholders.
 * @returns {string} HTML table for the GM whisper.
 */
export const buildGMOutput = function (saveRows, cardParameters) {
  let output =
    `<div style="${cardDirection()}margin-left:!{leftmargin};width:272px;background:!{tablebgcolor};color:!{oddrowfontcolor};border:!{tableborder}border-radius:!{tableborderradius}">` +
    `<table style="width:270px; border-collapse:collapse; table-layout:fixed; font-size:!{bodyfontsize}; font-family: !{bodyfontface}">` +
    `<tr>` +
    `<td style="width:150px;padding:3px;width:85%;vertical-align:middle;text-align:${startSide()};font-weight:bolder;"></td>` +
    `<td style="width:30px;text-align:center;font-weight:bold;padding: 2px 2px"></td>` +
    `<td style="width:40px;text-align:center; font-weight:bold; padding: 2px 2px"></td>` +
    `<td style="width:50px;font-weight:bold; padding: 2px 2px"></td>` +
    `</tr>` +
    `${saveRows}` +
    `</table></div></div>`;

  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Assembles the saving-throw table from the header row, the save rows and the description row, and closes the outer
 * card divs opened by buildTitle.
 *
 * @param {string} saveHeaderRow - HTML header row ('' to omit).
 * @param {string} saveRows - Concatenated HTML save rows ('' to omit).
 * @param {string} descRow - HTML description row ('' to omit).
 * @param {object} cardParameters - Chat card style settings used to fill placeholders.
 * @returns {string} HTML for the table body and card closing tags.
 */
export const buildTableBody = function (saveHeaderRow, saveRows, descRow, cardParameters) {
  let output =
    `<table style="width:270px; border-collapse:collapse; table-layout:fixed; font-size:!{bodyfontsize}; font-family: !{bodyfontface}">` +
    `${saveHeaderRow}` +
    `${saveRows}` +
    `${descRow}` +
    `</table></div></div>`;

  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Builds one target's row in the saving-throw table: token image (ping-pull link), name, save roll(s), a P/F badge
 * and the damage taken.
 * Unless damage is auto-applied, the P/F badge is a button that runs !smartapply with the damage details.
 * Increments the shared row counter for row colours.
 *
 * @param {object} target - The target, from processTokenRolls: pic, id, layer ('gmlayer' makes the ping GM-only and
 *   the damage message a GM whisper), styled_1 and styled_2 (save roll HTML) and roll2x (show the second roll).
 * @param {object} row - What happened: name (shown), success (passed its save), damage (amounts, joined with '/'),
 *   marker (status markers to apply, '::' separators) and RVI (resist/vulnerable/immune letters).
 * @param {object} aoeLink - The AoE: autoApply (no !smartapply link when damage was applied already), damageBar,
 *   zeroHPmarker, removeAtZero, cardParameters and whisperResults.
 * @param {string} whisperString - Whisper prefix passed to !smartapply.
 * @returns {{layer:string, output:string}} The token layer and the row HTML.
 */
export const buildSaveRow = function (target, row, aoeLink, whisperString) {
  const { pic: imageURL, id, layer, styled_1: saveInline1, styled_2: saveInline2, roll2x } = target;
  const { name, success, damage: dam, RVI } = row;
  const { autoApply, damageBar: bar, removeAtZero, cardParameters, whisperResults } = aoeLink;
  let markerString = row.marker;
  let zeroHPmarker = aoeLink.zeroHPmarker;
  let damString = dam.join('/');
  markerString = markerString.replaceAll('::', '%%');
  zeroHPmarker = zeroHPmarker.replaceAll('::', '%%');
  if (markerString === '') {
    markerString = 'n/a';
  }
  if (zeroHPmarker === '') {
    zeroHPmarker = 'n/a';
  }
  const gmWhisperDamageMsg = layer === 'gmlayer' || whisperResults ? 'true' : 'false';

  const removeAtZeroMsg = removeAtZero ? 'true' : 'false';
  const barString = bar.join(',');

  //replace some problem characters before creating the !smartapply button action text. These will get un-replaced when triggered
  const tempName = name.replaceAll("'", '%apostrophe%').replaceAll('`', '%backtick%');

  const applyDamLink = autoApply
    ? ''
    : ` href='!smartapply --args|${id}|"${tempName}"|${barString}|${damString}|${markerString}|${zeroHPmarker}|${removeAtZeroMsg}|${gmWhisperDamageMsg}|${whisperString}'`;
  damString = setApart(damString.replaceAll('/', ' / '));

  let RVI_output = '';
  if (RVI.length > 0) {
    RVI_output = `<span style="font-size: 10px; vertical-align: super">${RVI}</span>`;
  }

  const { rowBackground, fontColor } = nextRowColors(cardParameters);

  //P/F badge: green "P" for a pass, red "F" for a fail; a button for !smartapply unless damage was auto-applied.
  //The cell draws the button (house method), so every row's button fills the column with the same width and edges
  //whatever the translated word.
  const result = `<td style="text-align:center;vertical-align:middle;background:${success ? '#3FB315' : '#b50e0c'};border:1px solid #4f6276;padding:0"><a style="display:block;text-align:center;font-weight:bold;color:#ffffff;background:transparent;border:none;padding:2px;text-decoration:none;cursor:pointer"${applyDamLink}>${escapeHtml(tr(success ? 'card.pass' : 'card.fail'))}</a></td>`;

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
    `</td>` +
    `<td style="text-align:center">` +
    `${saveInline1}${roll2x ? saveInline2 : ''}` +
    `</td>` +
    `${result}` +
    `<td style="text-align:center; font-weight:bold">${damString}</td>` +
    `</tr>`;

  output = replaceStyleInformation(output, cardParameters);

  return { layer: layer, output: output };
};

/**
 * Builds the description row shown at the bottom of the saving-throw table.
 *
 * @param {string} descText - Description text or HTML.
 * @param {object} cardParameters - Chat card style settings used to fill placeholders.
 * @returns {string} HTML for the description row.
 */
export const buildDescRow = function (descText, cardParameters) {
  //a description with no Hebrew keeps its own direction in a right-to-left card
  const direction = hasHebrew(descText) ? '' : getLtrBlockStyle(getConfig().language);
  let output =
    `<desc style="background: !{tablebgcolor}; border-bottom-left-radius: !{tableborderradius};border-bottom-right-radius: !{tableborderradius};">` +
    `<td colspan="4">` +
    `<div style="text-align:justify;text-justify:inter-word; margin:2px 2px 2px 2px;border-top: 1px solid #4f6276;${direction}">${descText}</div>` +
    `</td>` +
    `</desc>`;

  output = replaceStyleInformation(output, cardParameters);
  return output;
};

/**
 * Replaces every !{styleName} placeholder in an HTML string with the matching value from cardParameters.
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
    'leftmargin',
    'oddrowfontcolor',
  ];

  for (const style of styleList) {
    outputLine = outputLine.replaceAll('!{' + style + '}', cardParmeters[style]);
  }
  return outputLine;
};
