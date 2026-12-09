// Debug Mode: notes in the API console for support requests. They stay in
// English so they can be shared on the forums.

import { SCRIPT_NAME, SCRIPT_VERSION } from './constants.js';
import { getConfig } from './state.js';
import { decodeEntities, truncate } from './utils.js';

const FIELD_LABELS = {
  source: 'Detection Path',
  messageType: 'Message Type',
  template: 'Roll Template',
  spellName: 'Spell',
  caster: 'Caster',
  status: 'Result',
  preview: 'Message Preview',
  reason: 'Reason',
  warning: 'Warning',
  characterId: 'Character ID',
  characterName: 'Character Name',
  attribute: 'Attribute',
  value: 'Value',
  error: 'Error',
  pageId: 'Page ID',
  scope: 'Scope',
  represents: 'Represents',
  tokenId: 'Token ID',
  pendingRollId: 'Pending Roll ID',
};

const REASON_LABELS = {
  'not-legacy-spell-rolltemplate': 'Not a legacy spell card message',
  'legacy-spell-not-concentration': 'Legacy spell card found, but concentration was not marked',
  'legacy-spell-missing-character-or-spell':
    'Legacy spell card was missing character or spell details',
  'legacy-spell-detected': 'Legacy spell card already matched',
  'not-beacon-advancedroll': 'Not a Beacon advanced roll message',
  'advancedroll-does-not-look-like-spell-card': 'Advanced roll did not look like a spell card',
  'beacon-spell-not-concentration': 'Beacon spell card found, but concentration was not marked',
  'beacon-spell-missing-spell-name': 'Beacon spell card was missing spell name',
  'beacon-spell-missing-character': 'Beacon spell card was missing caster details',
};

// Fields shown in Basic support mode, in order.
const BASIC_KEYS = [
  'reason',
  'warning',
  'error',
  'spellName',
  'caster',
  'characterName',
  'attribute',
  'value',
];

/**
 * Replaces every HTML tag with a space. A loop rather than a regular
 * expression, so a message full of unclosed `<` stays linear.
 *
 * @param {string} html Text or HTML.
 * @returns {string} Text without tags.
 */
function stripTags(html) {
  let out = '';
  let from = 0;
  while (from < html.length) {
    const open = html.indexOf('<', from);
    if (open === -1) {
      return out + html.slice(from);
    }
    const close = html.indexOf('>', open + 1);
    if (close === -1) {
      return out + html.slice(from);
    }
    out += html.slice(from, open) + ' ';
    from = close + 1;
  }
  return out;
}

/**
 * Turns markup into short readable text.
 *
 * @param {*} value Text or HTML.
 * @param {number} [maxLength] Maximum length.
 * @returns {string} Plain text.
 */
export function plainText(value, maxLength = 240) {
  const text = decodeEntities(stripTags(String(value ?? '')))
    .replaceAll(/\s+/g, ' ')
    .trim();
  return truncate(text || '(empty)', maxLength);
}

/**
 * Makes a slug such as "missing-player" readable.
 *
 * @param {*} value Slug.
 * @returns {string} Words.
 */
function humanise(value) {
  return String(value ?? '')
    .replaceAll(/[_-]+/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/**
 * Describes one field value.
 *
 * @param {string} key Field key.
 * @param {*} value Field value.
 * @returns {string} Text.
 */
function describe(key, value) {
  if (value === null || value === undefined || value === '') {
    return 'n/a';
  }
  if (key === 'source') {
    return { legacy: 'Legacy sheet', beacon: 'Beacon sheet' }[value] || 'No match';
  }
  if (key === 'status') {
    return value === 'detected'
      ? 'Concentration spell detected'
      : `Skipped: ${describe('reason', value)}`;
  }
  if (key === 'reason') {
    return String(value)
      .split(';')
      .map((r) => r.trim())
      .filter(Boolean)
      .map((r) => REASON_LABELS[r] || humanise(r))
      .join('; ');
  }
  if (key === 'warning') {
    return humanise(value);
  }
  if (Array.isArray(value)) {
    return truncate(value.map((v) => describe('', v)).join(', '), 200);
  }
  if (typeof value === 'object') {
    return '[details]';
  }
  return plainText(value, 200);
}

/**
 * Formats a spell detection note in Basic support mode.
 *
 * @param {object} data Detection details.
 * @returns {string} Text.
 */
function formatDetection(data) {
  if (data.status !== 'detected') {
    return `Skipped: ${describe('reason', data.status)}`;
  }
  const field = (key, label) => (data[key] ? `${label}: ${describe(key, data[key])}` : '');
  return [
    'Concentration spell detected',
    field('spellName', 'Spell'),
    field('caster', 'Caster'),
    field('source', 'Path'),
  ]
    .filter(Boolean)
    .join(' | ');
}

/**
 * Returns the fields of a details object to write: every field in Detailed
 * mode, otherwise the preferred ones (or the first two).
 *
 * @param {object} data Details.
 * @param {boolean} detailed Detailed support mode.
 * @returns {string[]} Keys.
 */
function fieldsToShow(data, detailed) {
  const keys = Object.keys(data);
  if (detailed) {
    return keys;
  }
  const preferred = BASIC_KEYS.filter((key) => Object.hasOwn(data, key));
  return preferred.length > 0 ? preferred : keys.slice(0, 2);
}

/**
 * Formats a details object for the log.
 *
 * @param {string} label Event label.
 * @param {*} data Details.
 * @param {boolean} detailed Detailed support mode.
 * @returns {string} Text.
 */
export function formatDetails(label, data, detailed) {
  if (data === undefined) {
    return '';
  }
  if (typeof data !== 'object' || data === null) {
    return plainText(data, detailed ? 240 : 140);
  }
  if (!detailed && label === 'Spell detection') {
    return formatDetection(data);
  }
  return fieldsToShow(data, detailed)
    .map((key) => `${FIELD_LABELS[key] || humanise(key)}: ${describe(key, data[key])}`)
    .join(' | ');
}

/**
 * Writes a debug note to the API console when Debug Mode is on.
 *
 * @param {string} label What happened.
 * @param {*} [data] Details.
 * @returns {void}
 */
export function debugLog(label, data) {
  const config = getConfig();
  if (!config.debug) {
    return;
  }
  let details = '';
  try {
    details = formatDetails(label, data, config.support_mode === 'detailed');
  } catch (err) {
    details = `(could not format details: ${err?.message || err})`;
  }
  const suffix = details ? `: ${details}` : '';
  log(`[${SCRIPT_NAME} v${SCRIPT_VERSION}] ${label}${suffix}`);
}
