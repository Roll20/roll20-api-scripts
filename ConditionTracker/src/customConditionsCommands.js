// The Custom Conditions cards: --custom lists, adds, changes and deletes the
// conditions a GM adds to the game system's own.

import {
  buildButton,
  buildButtonGrid,
  buildSecondaryButton,
  heading,
  htmlTable,
  whisper,
  whisperWarning,
  CODE_STYLE,
} from './chat.js';
import { getConditionEmoji, getConditionLabel } from './conditions.js';
import {
  CANONICAL_CUSTOM_TYPES,
  COMMAND,
  COMMAND_CUSTOM,
  CONDITION_EXHAUSTION,
} from './constants.js';
import {
  addCustomCondition,
  deleteCustomCondition,
  findCustomCondition,
  getCustomConditions,
  isUsableEmoji,
  isUsableName,
} from './customConditions.js';
import { parseDuration } from './durations.js';
import { installHandout } from './handout.js';
import { t } from './i18n.js';
import { resolveMarkerTag } from './markers.js';
import { getConfig, setConfig } from './state.js';
import { getSystemProfile } from './systems/index.js';
import { loadTriggers } from './triggers.js';
import { escapeHtml, normalizeKey, toText } from './utils.js';

// The word that clears an emoji, marker or duration.
const NONE = 'none';

// Durations to choose from, as commands take them, and their labels.
const DURATION_LABELS = Object.freeze({
  'Until removed': 'ui.dur.untilRemoved',
  'End of target next turn': 'ui.dur.endOfTargetTurn',
  'End of source next turn': 'ui.dur.endOfSourceTurn',
  'Start of source next turn': 'ui.dur.startOfSourceTurn',
  '1 round': 'ui.dur.round1',
  '2 rounds': 'ui.dur.round2',
  '3 rounds': 'ui.dur.round3',
  '10 rounds': 'ui.dur.round10',
});

/**
 * Handles --custom commands.
 *
 * @param {string} playerId GM player id.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
export function handleCustom(playerId, args) {
  const words = args.custom === true ? [] : toText(args.custom).split(/\s+/);
  const [sub = '', ...rest] = words;
  const name = rest.join(' ');
  switch (sub.toLowerCase()) {
    case 'add':
      addCustom(playerId, name, args);
      return;
    case 'edit':
      editCustom(playerId, name, args);
      return;
    case 'delete':
      deleteCustom(playerId, name);
      return;
    default:
      showCustomList(playerId);
  }
}

/**
 * Whether the game system, or the Mod itself, already has a condition of
 * this name, in English or the language in use.
 *
 * @param {string} name Name.
 * @param {string} locale Locale code.
 * @returns {boolean} True when the name is taken.
 */
function isTaken(name, locale) {
  const key = normalizeKey(name);
  const profile = getSystemProfile(getConfig().gameSystem);
  return [...profile.STANDARD_CONDITIONS, ...CANONICAL_CUSTOM_TYPES, CONDITION_EXHAUSTION].some(
    (c) => normalizeKey(c) === key || normalizeKey(getConditionLabel(c, locale)) === key
  );
}

/**
 * Reads --emoji, --duration and --marker. A bare flag, or "none", clears it.
 *
 * @param {object} args Parsed command arguments.
 * @param {string} locale Locale code.
 * @returns {{fields: object, error: string}} The ones given, and what is wrong or ''.
 */
function readFields(args, locale) {
  const fields = {};
  for (const key of ['emoji', 'duration', 'marker']) {
    if (args[key] === undefined) continue;
    const text = args[key] === true ? '' : toText(args[key]);
    fields[key] = normalizeKey(text) === NONE ? '' : text;
  }
  if (fields.emoji && !isUsableEmoji(fields.emoji)) {
    return { fields, error: t('ui.custom.badEmoji', locale) };
  }
  if (fields.duration) {
    const parsed = parseDuration(fields.duration, {});
    if (!parsed.valid) return { fields, error: parsed.message };
  }
  if (fields.marker) {
    fields.marker = resolveMarkerTag(fields.marker);
  }
  return { fields, error: '' };
}

/**
 * Sets a custom condition's marker.
 *
 * @param {string} name Name.
 * @param {string|undefined} marker Marker, '' for none; undefined to forget it.
 * @returns {void}
 */
function setMarker(name, marker) {
  const config = getConfig();
  const markers = { ...config.markers };
  if (marker === undefined) delete markers[name];
  else markers[name] = marker;
  setConfig({ ...config, markers });
}

/**
 * Brings what lists the conditions up to date: the Help handout, and the
 * triggers, whose headers may name one.
 *
 * @param {string} locale Locale code.
 * @returns {void}
 */
function conditionsChanged(locale) {
  installHandout(locale);
  loadTriggers();
}

/**
 * Adds a custom condition and shows its card.
 *
 * @param {string} playerId GM player id.
 * @param {string} name Name.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
function addCustom(playerId, name, args) {
  const locale = getConfig().language;
  if (!isUsableName(name)) {
    whisperWarning(playerId, t('ui.custom.badName', locale));
    return;
  }
  if (isTaken(name, locale) || findCustomCondition(name)) {
    whisperWarning(playerId, t('ui.custom.exists', locale, { name }));
    return;
  }
  const { fields, error } = readFields(args, locale);
  if (error) {
    whisperWarning(playerId, error);
    return;
  }
  addCustomCondition({ name, emoji: fields.emoji || '', duration: fields.duration || '' });
  setMarker(name, fields.marker || '');
  conditionsChanged(locale);
  showCustomCard(playerId, name, 'ui.custom.added');
}

/**
 * Changes a custom condition when a field is given, and shows its card.
 *
 * @param {string} playerId GM player id.
 * @param {string} name Name.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
function editCustom(playerId, name, args) {
  const locale = getConfig().language;
  const custom = findCustomCondition(name);
  if (!custom) {
    whisperWarning(playerId, t('ui.custom.notFound', locale, { name }));
    return;
  }
  const { fields, error } = readFields(args, locale);
  if (error) {
    whisperWarning(playerId, error);
    return;
  }
  const changed = Object.keys(fields).length > 0;
  if (changed) {
    const { marker, ...own } = fields;
    Object.assign(custom, own);
    if (marker !== undefined) setMarker(custom.name, marker);
    installHandout(locale);
  }
  showCustomCard(playerId, custom.name, changed ? 'ui.custom.saved' : '');
}

/**
 * Deletes a custom condition and shows the list. Conditions already applied
 * keep their name and marker until they end.
 *
 * @param {string} playerId GM player id.
 * @param {string} name Name.
 * @returns {void}
 */
function deleteCustom(playerId, name) {
  const locale = getConfig().language;
  const custom = findCustomCondition(name);
  if (!custom) {
    whisperWarning(playerId, t('ui.custom.notFound', locale, { name }));
    return;
  }
  deleteCustomCondition(custom.name);
  setMarker(custom.name, undefined);
  conditionsChanged(locale);
  showCustomList(playerId, t('ui.custom.deleted', locale, { name: custom.name }));
}

/**
 * Whispers the list of custom conditions.
 *
 * @param {string} playerId GM player id.
 * @param {string} [message] What was just done.
 * @returns {void}
 */
function showCustomList(playerId, message = '') {
  const locale = getConfig().language;
  const customs = getCustomConditions();
  const body = message ? [message] : [];
  body.push(t('ui.custom.intro', locale));
  if (customs.length === 0) {
    body.push(t('ui.custom.none', locale));
  } else {
    body.push(
      htmlTable(
        [t('ui.col.condition', locale), t('ui.col.duration', locale), ''],
        customs.map((c) => [
          escapeHtml(`${getConditionEmoji(c.name)} ${getConditionLabel(c.name, locale)}`),
          escapeHtml(durationLabel(c.duration, locale)),
          // An icon, so the button leaves the names room to stay whole
          buildButton('✏️', `${COMMAND_CUSTOM} edit ${c.name}`),
        ])
      )
    );
  }
  body.push(
    buildButton(
      t('ui.custom.btn.add', locale),
      `${COMMAND_CUSTOM} add ?{${t('ui.custom.prompt.name', locale)}|}`
    )
  );
  whisper(playerId, t('ui.custom.title', locale), body);
}

/**
 * Whispers one custom condition with the buttons that change it.
 *
 * @param {string} playerId GM player id.
 * @param {string} name Name.
 * @param {string} [messageKey] Locale key of what was just done.
 * @returns {void}
 */
function showCustomCard(playerId, name, messageKey = '') {
  const config = getConfig();
  const locale = config.language;
  const custom = findCustomCondition(name);
  const edit = `${COMMAND_CUSTOM} edit ${custom.name}`;
  const label = getConditionLabel(custom.name, locale);
  const marker = config.markers[custom.name] || t('ui.system.noMarker', locale);
  const body = [heading(`${getConditionEmoji(custom.name)} ${label}`)];
  if (messageKey) {
    body.push(t(messageKey, locale, { name: label }));
  }
  body.push(
    htmlTable(
      [t('ui.col.option', locale), t('ui.col.value', locale)],
      [
        [
          escapeHtml(t('ui.col.marker', locale)),
          `<code style="${CODE_STYLE}">${escapeHtml(marker)}</code>`,
        ],
        [
          escapeHtml(t('ui.custom.defaultDuration', locale)),
          escapeHtml(durationLabel(custom.duration, locale)),
        ],
      ]
    ),
    buildButtonGrid(
      [
        buildButton(
          t('ui.custom.btn.emoji', locale),
          `${edit} --emoji ?{${t('ui.custom.prompt.emoji', locale)}|}`
        ),
        buildButton(
          t('ui.custom.btn.marker', locale),
          `${COMMAND} --config marker-pick ${custom.name}`
        ),
        buildButton(
          t('ui.custom.btn.duration', locale),
          `${edit} --duration ${durationQuery(locale)}`
        ),
        buildButton(
          t('ui.custom.btn.rounds', locale),
          `${edit} --duration ?{${t('ui.dur.customPrompt', locale)}|5} rounds`
        ),
        buildButton(
          t('ui.custom.btn.apply', locale),
          `${COMMAND} --prompt --condition ${custom.name}`
        ),
        buildButton(t('ui.custom.btn.delete', locale), `${COMMAND_CUSTOM} delete ${custom.name}`),
      ],
      2
    ),
    buildSecondaryButton(t('ui.custom.title', locale), COMMAND_CUSTOM)
  );
  whisper(playerId, t('ui.custom.title', locale), body);
}

/**
 * Builds the drop-down that asks for a default duration.
 *
 * @param {string} locale Locale code.
 * @returns {string} Roll20 query.
 */
function durationQuery(locale) {
  // These characters would end an option or the query
  const plain = (key) => t(key, locale).replaceAll(/[|,{}]/g, ' ');
  const options = Object.entries(DURATION_LABELS).map(([value, key]) => `${plain(key)},${value}`);
  return `?{${plain('ui.custom.defaultDuration')}|${plain('ui.custom.askEachTime')},${NONE}|${options.join('|')}}`;
}

/**
 * Returns a default duration in the given language.
 *
 * @param {string} duration Duration, or ''.
 * @param {string} locale Locale code.
 * @returns {string} Label.
 */
function durationLabel(duration, locale) {
  if (!duration) return t('ui.custom.askEachTime', locale);
  const known = Object.keys(DURATION_LABELS).find(
    (value) => normalizeKey(value) === normalizeKey(duration)
  );
  if (known) return t(DURATION_LABELS[known], locale);
  const rounds = Number.parseInt(duration, 10);
  return rounds ? `${t('ui.col.rounds', locale)}: ${rounds}` : duration;
}
