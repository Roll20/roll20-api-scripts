// Pieces of the creature cards: roll results, rule links and rows.

import {
  COLOR_ACCENT,
  COLOR_BORDER,
  COLOR_CRIT,
  COLOR_FUMBLE,
  COLOR_MUTED,
  COLOR_ROLL_BG,
  COLOR_TEXT,
  COLOR_THREAT,
  LINK_SITES,
} from './constants.js';
import { getEnglishDirectionStyle, isRtl } from './i18n.js';
import { getLang } from './state.js';
import { escapeHtml } from './utils.js';

/**
 * Shows a roll result as a box, with the dice in its tooltip.
 *
 * @param {{total: number, expr: string, detail: string}} roll Roll result.
 * @param {'threat'|'crit'|'fumble'|''} [mark] How to mark it.
 * @returns {string} HTML.
 */
export function rollBox(roll, mark = '') {
  const border =
    { threat: COLOR_THREAT, crit: COLOR_CRIT, fumble: COLOR_FUMBLE }[mark] || COLOR_BORDER;
  const style = [
    'display:inline-block',
    'min-width:1.8em',
    'padding:0 4px',
    'text-align:center',
    'font-weight:bold',
    `background:${COLOR_ROLL_BG}`,
    `color:${COLOR_TEXT}`,
    `border:2px solid ${border}`,
    'border-radius:3px',
  ].join(';');
  const title = `${roll.expr} = ${roll.detail}`;
  return `<span title="${escapeHtml(title)}" style="${style}">${roll.total}</span>`;
}

/**
 * Builds a row of a creature card: a label, then values.
 *
 * @param {string} labelHtml Label (trusted HTML).
 * @param {string} valueHtml Value (trusted HTML).
 * @returns {string} HTML.
 */
export function cardRow(labelHtml, valueHtml) {
  // The value sits at the far edge from its label
  const valueAlign = isRtl(getLang()) ? 'left' : 'right';
  return [
    '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
    `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:top">${labelHtml}</td>`,
    `<td style="text-align:${valueAlign};vertical-align:top">${valueHtml}</td>`,
    '</tr></table>',
  ].join('');
}

/**
 * Builds a small grey note line.
 *
 * @param {string} text Text (escaped here).
 * @returns {string} HTML.
 */
export function noteLine(text) {
  return `<div style="color:${COLOR_MUTED};font-size:0.85em">${escapeHtml(text)}</div>`;
}

/**
 * Builds a paragraph of the statblock's own text, which is always English.
 *
 * @param {string} text Text (escaped here).
 * @param {string} [tag=''] A tag to put round the text, such as 'em'.
 * @returns {string} HTML.
 */
export function englishText(text, tag = '') {
  const direction = getEnglishDirectionStyle(getLang());
  const style = direction && ` style="${direction}"`;
  const inner = tag ? `<${tag}>${escapeHtml(text)}</${tag}>` : escapeHtml(text);
  return `<div${style}>${inner}</div>`;
}

/**
 * Builds a labelled paragraph: "<b>Label</b> text".
 *
 * @param {string} label Label (escaped here).
 * @param {string} html Text (trusted HTML).
 * @returns {string} HTML.
 */
export function labelled(label, html) {
  return `<div style="margin:2px 0"><strong style="color:${COLOR_ACCENT}">${escapeHtml(label)}</strong> ${html}</div>`;
}

// Metamagic words a statblock puts before a spell's name. Elemental, persistent
// and silent are left out: they begin real spells (silent image).
const METAMAGIC_WORDS = [
  'bouncing',
  'dazing',
  'disruptive',
  'ectoplasmic',
  'empowered',
  'enlarged',
  'extended',
  'focused',
  'heightened',
  'intensified',
  'lingering',
  'maximized',
  'merciful',
  'quickened',
  'reach',
  'rime',
  'selective',
  'sickening',
  'still',
  'thanatopic',
  'thundering',
  'toppling',
  'widened',
];
const METAMAGIC = new RegExp(String.raw`^(?:(?:${METAMAGIC_WORDS.join('|')})\s+)+`, 'i');

/**
 * Links a rule's name to the chosen reference site.
 *
 * @param {string} name Spell, feat or skill name.
 * @param {'spell'|'feat'|'skill'|'search'} kind What it is.
 * @param {string} site Setting: 'aon', 'd20pfsrd' or 'off'.
 * @returns {string} HTML: a link, or the name alone.
 */
export function ruleLink(name, kind, site) {
  const base = LINK_SITES[site]?.[kind];
  const text = escapeHtml(name);
  if (!base) {
    return text;
  }
  // Skills: "Knowledge (local)" is listed under "Knowledge". Spells: a
  // metamagic word ("maximized fireball") is not part of the spell's name.
  let target = name;
  if (kind === 'skill') {
    const open = name.indexOf('(');
    target = open === -1 ? name : name.slice(0, open).trimEnd();
  } else if (kind === 'spell') {
    target = name.replace(METAMAGIC, '');
  }
  const url = `${base}${encodeURIComponent(target.trim()).replaceAll('%20', '+')}`;
  return `<a href="${escapeHtml(url)}" style="color:${COLOR_ACCENT};text-decoration:underline">${text}</a>`;
}
