// Chat commands (!crl ...), the chat menus, and the version 1 command syntax.

import { resetFires } from './actions.js';
import { pressButton } from './buttons.js';
import {
  buildButton,
  buildCode,
  buildDivider,
  buildButtonRows,
  buildButtonGrid,
  buttonLines,
  CHAT_BODY_PX,
  VALUE_BUTTON_PX,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
  whisperError,
  whisperLine,
  whisperWarning,
} from './chat.js';
import {
  API_PLAYER_ID,
  BUTTON_OPTIONS,
  COLOR_MUTED,
  COLOR_FAILURE,
  COLOR_SUCCESS,
  COMMAND,
  DEFAULT_LISTENER,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  LISTENER_BUTTON_OPTIONS,
  LISTENER_HIDE_OPTIONS,
  LISTENER_SPEAKER_OPTIONS,
  MAX_HIDDEN_BUTTONS,
  MAX_NAME_LENGTH,
  MAX_TEXT_TERMS,
  MESSAGE_TYPES,
  RESULT_ALIASES,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  SETTING_KEYS,
  SPEAKER_OPTIONS,
} from './constants.js';
import { LOCALE_LABELS, SUPPORTED_LOCALES, t } from './i18n.js';
import { installHandouts } from './journals.js';
import { isLegacyCommand, parseLegacyCommand } from './legacy.js';
import { setInspector, testListener } from './listen.js';
import { findInvalidField, findInvalidTerm, parseComparison, parseDice } from './match.js';
import {
  deleteListener,
  getConfig,
  getListener,
  getListeners,
  moveListener,
  normaliseListener,
  parseCooldown,
  putListener,
  setConfigValue,
} from './state.js';
import {
  createListenerAbility,
  getCommands,
  getStoreLink,
  mirrorRules,
  prepareStoreCharacter,
  removeAbility,
  renameAbility,
  setCommands,
} from './store.js';
import { escapeHtml, parseBoolean, splitList, toText } from './utils.js';

// Option names accepted after "--", mapped to listener fields.
const OPTION_KEYS = {
  name: 'name',
  rename: 'name',
  template: 'templates',
  templates: 'templates',
  type: 'types',
  types: 'types',
  text: 'text',
  exclude: 'exclude',
  not: 'exclude',
  regex: 'regex',
  mode: 'regex',
  who: 'who',
  character: 'who',
  characters: 'who',
  speaker: 'speaker',
  as: 'speaker',
  sendas: 'speaker',
  button: 'buttons',
  buttons: 'buttons',
  hide: 'hide',
  hidden: 'hide',
  player: 'players',
  players: 'players',
  field: 'fields',
  fields: 'fields',
  result: 'results',
  results: 'results',
  roll: 'results',
  total: 'total',
  natural: 'natural',
  nat: 'natural',
  dice: 'dice',
  die: 'dice',
  cooldown: 'cooldown',
  stop: 'stop',
  enabled: 'enabled',
};

// Fields shown on a listener's card, in order.
const LISTENER_ROWS = [
  'enabled',
  'templates',
  'types',
  'text',
  'exclude',
  'regex',
  'who',
  'players',
  'fields',
  'results',
  'total',
  'natural',
  'dice',
  'cooldown',
  'stop',
  'speaker',
  'buttons',
  'hide',
];

// Typed as a value, these clear a list or comparison.
const CLEAR_VALUES = new Set(['', '-', 'clear', 'any']);

/**
 * Translates a key in the active locale.
 *
 * @param {string} key Translation key.
 * @param {object} [vars] Interpolation variables.
 * @returns {string} Translated text.
 */
function tr(key, vars) {
  return t(key, getConfig().language, vars);
}

/**
 * Whispers a translated error with its hint.
 *
 * @param {string} playerId Player ID.
 * @param {string} key Key under `errors.` (the hint lives under `hints.`).
 * @param {object} [vars] Interpolation variables.
 * @returns {void}
 */
function fail(playerId, key, vars) {
  const hint = t(`hints.${key}`, getConfig().language, vars);
  whisperError(playerId, tr(`errors.${key}`, vars), hint === `hints.${key}` ? '' : hint);
}

/**
 * Whispers a short translated confirmation.
 *
 * @param {string} playerId Player ID.
 * @param {string} key Key under `messages.`.
 * @param {object} [vars] Interpolation variables.
 * @returns {void}
 */
function done(playerId, key, vars) {
  whisperLine(playerId, escapeHtml(tr(`messages.${key}`, vars)));
}

/**
 * Makes text safe inside a Roll20 ?{query}.
 *
 * @param {string} text Text.
 * @returns {string} Text without query syntax characters.
 */
function queryText(text) {
  return String(text).replaceAll(/[|{},]/g, ' ');
}

/**
 * Builds a free-text Roll20 query.
 *
 * @param {string} promptKey Key under `prompts.`.
 * @returns {string} Query.
 */
export function textQuery(promptKey) {
  const prompt = queryText(tr(`prompts.${promptKey}`));
  return `?{${prompt}|}`;
}

/**
 * Builds a drop-down Roll20 query.
 *
 * @param {string} promptKey Key under `prompts.`.
 * @param {[string, string][]} options Label/value pairs.
 * @returns {string} Query.
 */
function choiceQuery(promptKey, options) {
  const list = options.map(([label, value]) => `${queryText(label)},${value}`).join('|');
  const prompt = queryText(tr(`prompts.${promptKey}`));
  return `?{${prompt}|${list}}`;
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

/**
 * Puts back what Roll20 processed before CRL saw the command: inline rolls
 * become their [[expression]] again, and a roll template is restored, so a
 * listener's commands can contain them.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {string} Command text.
 */
export function restoreCommandText(msg) {
  let content = toText(msg.content).replaceAll(/\$\[\[(\d+)\]\]/g, (marker, index) => {
    const expression = msg.inlinerolls?.[Number(index)]?.expression;
    return expression ? `[[${expression}]]` : marker;
  });
  const template = toText(msg.rolltemplate);
  if (template && !content.includes('&{template:')) {
    const at = content.indexOf('{{');
    if (at >= 0) {
      content = `${content.slice(0, at)}&{template:${template}} ${content.slice(at)}`;
    }
  }
  return content;
}

/**
 * Splits "!crl <sub> <target> --option value ... --commands rest".
 *
 * @param {string} text Text after "!crl".
 * @returns {{sub: string, target: string, options: object, commands: string|null,
 *            unknown: string[]}} Parsed parts.
 */
export function parseArguments(text) {
  let body = String(text);
  let commands = null;
  const commandsAt = /(^|\s)--(?:commands|command|do)(?=\s|$)/i.exec(body);
  if (commandsAt) {
    commands = body.slice(commandsAt.index + commandsAt[0].length).trim();
    body = body.slice(0, commandsAt.index);
  }
  const [head, ...pieces] = body.split(/(?:^|\s)--(?=[a-z])/i);
  const options = {};
  const unknown = [];
  for (const piece of pieces) {
    const text = piece.trim();
    const word = /^[a-z]+/i.exec(text)?.[0];
    if (!word) {
      continue;
    }
    const name = word.toLowerCase();
    if (Object.hasOwn(OPTION_KEYS, name)) {
      options[OPTION_KEYS[name]] = text.slice(word.length).trim();
    } else {
      unknown.push(word);
    }
  }
  const trimmed = head.trim();
  const sub = trimmed.split(/\s+/, 1)[0] || '';
  return {
    sub: sub.toLowerCase(),
    target: trimmed.slice(sub.length).trim(),
    options,
    commands,
    unknown,
  };
}

/**
 * Splits commands typed in chat into lines: "\\" separates lines, as in
 * version 1, and so do real line breaks.
 *
 * @param {string} text Commands text.
 * @returns {string} Commands, one per line.
 */
export function commandLines(text) {
  return String(text)
    .split(/\\\\|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * Finds a listener by ability ID or (case-insensitive) name.
 *
 * @param {string} target ID or name.
 * @returns {{id: string, listener: object}|null} Listener.
 */
function findListener(target) {
  const text = toText(target);
  if (!text) {
    return null;
  }
  const byId = getListener(text);
  if (byId) {
    return { id: text, listener: byId };
  }
  const lower = text.toLowerCase();
  return getListeners().find(({ listener }) => listener.name.toLowerCase() === lower) || null;
}

/**
 * Checks a listener name.
 *
 * @param {string} name Proposed name.
 * @param {string|null} ownId The listener being renamed, if any.
 * @returns {string|null} Error key, or null when the name is fine.
 */
function nameProblem(name, ownId) {
  if (!name) {
    return 'nameRequired';
  }
  if (
    name.length > MAX_NAME_LENGTH ||
    name.startsWith('-') ||
    name.includes('--') ||
    /[|{}\\[\]@%#?~\r\n]/.test(name)
  ) {
    return 'nameInvalid';
  }
  const lower = name.toLowerCase();
  const taken = getListeners().some(
    ({ id, listener }) => id !== ownId && listener.name.toLowerCase() === lower
  );
  return taken ? 'nameTaken' : null;
}

/**
 * Applies typed options to a copy of a listener.
 *
 * @param {object} base Listener rules.
 * @param {object} options Options from parseArguments.
 * @param {string|null} ownId Listener ID when editing.
 * @returns {{listener: object, errors: {key: string, vars: object}[]}} The
 *          updated copy and any problems.
 */
export function applyOptions(base, options, ownId) {
  const next = { ...base };
  const errors = [];
  const problem = (key, vars = {}) => errors.push({ key, vars });
  // In this order: text, exclude and fields are checked with the new regex mode.
  for (const apply of OPTION_STEPS) {
    apply(next, options, problem, ownId);
  }
  return { listener: normaliseListener(next), errors };
}

/**
 * Returns true when a typed value clears a list or comparison.
 *
 * @param {*} value Typed value.
 * @returns {boolean} True for '', '-', 'clear' and 'any'.
 */
function isCleared(value) {
  return CLEAR_VALUES.has(toText(value).toLowerCase());
}

/**
 * Splits typed text into terms separated by "&&".
 *
 * @param {*} raw Typed text.
 * @returns {string[]} Terms.
 */
function splitTerms(raw) {
  return toText(raw)
    .split('&&')
    .map((term) => term.trim())
    .filter(Boolean);
}

/**
 * Applies --name.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @param {string|null} ownId Listener ID when editing.
 * @returns {void}
 */
function applyName(next, options, problem, ownId) {
  if (!('name' in options)) {
    return;
  }
  const name = toText(options.name);
  const err = nameProblem(name, ownId);
  if (err) {
    problem(err, { name, max: MAX_NAME_LENGTH });
  } else {
    next.name = name;
  }
}

/**
 * Applies an on/off option such as --regex, --stop or --enabled.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @param {string} key Option.
 * @returns {void}
 */
function applySwitch(next, options, problem, key) {
  if (!(key in options)) {
    return;
  }
  const value = parseBoolean(options[key]);
  if (value === null) {
    problem('badOnOff', { option: key, value: options[key] });
  } else {
    next[key] = value;
  }
}

/**
 * Applies --templates.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @returns {void}
 */
function applyTemplates(next, options) {
  if ('templates' in options) {
    next.templates = isCleared(options.templates) ? [] : splitList(options.templates);
  }
}

/**
 * Applies --types.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @returns {void}
 */
function applyTypes(next, options, problem) {
  if (!('types' in options)) {
    return;
  }
  const types = isCleared(options.types) ? [] : splitList(options.types.toLowerCase());
  const bad = types.filter((type) => !MESSAGE_TYPES.includes(type));
  if (bad.length > 0) {
    problem('badType', { value: bad.join(', '), types: MESSAGE_TYPES.join(', ') });
  } else {
    next.types = types;
  }
}

/**
 * Applies --text or --exclude. When only --regex changed, the listener's
 * current terms are checked against the new mode.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @param {string} key 'text' or 'exclude'.
 * @returns {void}
 */
function applyTerms(next, options, problem, key) {
  if (!(key in options)) {
    const invalid = 'regex' in options && next.regex ? findInvalidTerm(next[key]) : null;
    if (invalid) {
      problem('badRegex', invalid);
    }
    return;
  }
  const raw = toText(options[key]);
  // "any" clears --exclude, but is ordinary text for --text.
  const clear = isCleared(raw) && !(key === 'text' && raw === 'any');
  const terms = clear ? [] : splitTerms(raw);
  const invalid = next.regex ? findInvalidTerm(terms) : null;
  if (terms.length > MAX_TEXT_TERMS) {
    problem('tooManyTerms', { max: MAX_TEXT_TERMS });
  } else if (invalid) {
    problem('badRegex', invalid);
  } else {
    next[key] = terms;
  }
}

/**
 * Applies --fields. When only --regex changed, the listener's current
 * conditions are checked against the new mode.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @returns {void}
 */
function applyFields(next, options, problem) {
  const report = (invalid) => problem(invalid.error ? 'badRegex' : 'badField', invalid);
  if (!('fields' in options)) {
    const invalid = 'regex' in options && next.regex ? findInvalidField(next.fields, true) : null;
    if (invalid) {
      report(invalid);
    }
    return;
  }
  const terms = isCleared(options.fields) ? [] : splitTerms(options.fields);
  const invalid = findInvalidField(terms, next.regex);
  if (terms.length > MAX_TEXT_TERMS) {
    problem('tooManyFields', { max: MAX_TEXT_TERMS });
  } else if (invalid) {
    report(invalid);
  } else {
    next.fields = terms;
  }
}

/**
 * Applies --who or --players (comma-separated names).
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {string} key 'who' or 'players'.
 * @returns {void}
 */
function applyNames(next, options, key) {
  if (key in options) {
    next[key] = isCleared(options[key]) ? [] : splitList(options[key], ',');
  }
}

/**
 * Applies --results.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @returns {void}
 */
function applyResults(next, options, problem) {
  if (!('results' in options)) {
    return;
  }
  const words = isCleared(options.results) ? [] : splitList(options.results.toLowerCase());
  const bad = words.filter((word) => !Object.hasOwn(RESULT_ALIASES, word));
  if (bad.length > 0) {
    problem('badResult', { value: bad.join(', ') });
  } else {
    next.results = [...new Set(words.map((word) => RESULT_ALIASES[word]))];
  }
}

/**
 * Applies --total or --natural.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @param {string} key 'total' or 'natural'.
 * @returns {void}
 */
function applyComparison(next, options, problem, key) {
  if (!(key in options)) {
    return;
  }
  if (isCleared(options[key])) {
    next[key] = '';
    return;
  }
  const parsed = parseComparison(options[key]);
  if (parsed) {
    next[key] = parsed.text;
  } else {
    problem('badComparison', { option: key, value: options[key] });
  }
}

/**
 * Applies --dice.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @returns {void}
 */
function applyDice(next, options, problem) {
  if (!('dice' in options)) {
    return;
  }
  const dice = parseDice(options.dice);
  if (dice === null) {
    problem('badDice', { value: options.dice });
  } else {
    next.dice = String(dice);
  }
}

/**
 * Applies --cooldown.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @returns {void}
 */
function applyCooldown(next, options, problem) {
  if (!('cooldown' in options)) {
    return;
  }
  const cooldown = parseCooldown(options.cooldown);
  if (cooldown === null) {
    problem('badCooldown', { value: options.cooldown });
  } else {
    next.cooldown = cooldown;
  }
}

/**
 * Applies an option that takes one of a few words: --speaker, --buttons or --hide.
 *
 * @param {object} next Listener copy (changed).
 * @param {object} options Typed options.
 * @param {Function} problem Records a problem (key, vars).
 * @param {{key: string, choices: string[], error: string}} option Field, its values and the error for others.
 * @returns {void}
 */
function applyChoice(next, options, problem, { key, choices, error }) {
  if (!(key in options)) {
    return;
  }
  const value = toText(options[key]).toLowerCase();
  if (choices.includes(value)) {
    next[key] = value;
  } else {
    problem(error, { value: options[key] });
  }
}

const CHOICE_OPTIONS = [
  { key: 'speaker', choices: LISTENER_SPEAKER_OPTIONS, error: 'badSpeaker' },
  { key: 'buttons', choices: LISTENER_BUTTON_OPTIONS, error: 'badButtons' },
  { key: 'hide', choices: LISTENER_HIDE_OPTIONS, error: 'badHide' },
];

// Every option, in the order applyOptions applies and reports them.
const OPTION_STEPS = [
  applyName,
  (next, options, problem) => applySwitch(next, options, problem, 'regex'),
  applyTemplates,
  applyTypes,
  (next, options, problem) => applyTerms(next, options, problem, 'text'),
  (next, options, problem) => applyTerms(next, options, problem, 'exclude'),
  applyFields,
  (next, options) => applyNames(next, options, 'who'),
  (next, options) => applyNames(next, options, 'players'),
  applyResults,
  (next, options, problem) => applyComparison(next, options, problem, 'total'),
  (next, options, problem) => applyComparison(next, options, problem, 'natural'),
  applyDice,
  applyCooldown,
  (next, options, problem) => applySwitch(next, options, problem, 'stop'),
  (next, options, problem) => applySwitch(next, options, problem, 'enabled'),
  ...CHOICE_OPTIONS.map(
    (option) => (next, options, problem) => applyChoice(next, options, problem, option)
  ),
];

/**
 * Whispers every problem found in a command.
 *
 * @param {string} playerId Player ID.
 * @param {{key: string, vars: object}[]} errors Problems.
 * @returns {void}
 */
function reportErrors(playerId, errors) {
  for (const { key, vars } of errors) {
    fail(playerId, key, vars);
  }
}

// ---------------------------------------------------------------------------
// Menus
// ---------------------------------------------------------------------------

/**
 * Formats a listener field for display.
 *
 * @param {object} listener Listener rules.
 * @param {string} key Field.
 * @returns {string} Display text.
 */
function formatField(listener, key) {
  const value = listener[key];
  const format = FIELD_FORMATS[key];
  if (format) {
    return format(value);
  }
  if (Array.isArray(value)) {
    return listOr(value, ', ', 'values.any');
  }
  return toText(value) || tr('values.any');
}

/**
 * Joins a list for display, or names what an empty list means.
 *
 * @param {string[]} items Items.
 * @param {string} separator Separator.
 * @param {string} emptyKey Translation key shown for an empty list.
 * @returns {string} Display text.
 */
function listOr(items, separator, emptyKey) {
  return items.length > 0 ? items.join(separator) : tr(emptyKey);
}

/**
 * Formats a listener's die-size filter.
 *
 * @param {string} value 'auto', 'any' or a die size.
 * @returns {string} Display text.
 */
function formatDice(value) {
  if (value === 'auto') {
    return tr('values.diceAuto');
  }
  return value === 'any' ? tr('values.diceAny') : `d${value}`;
}

// Display formats of the listener fields that need one.
const FIELD_FORMATS = {
  enabled: (value) => tr(value ? 'values.on' : 'values.off'),
  stop: (value) => tr(value ? 'values.on' : 'values.off'),
  regex: (value) => tr(value ? 'values.regex' : 'values.plain'),
  text: (value) => listOr(value, ' && ', 'values.any'),
  fields: (value) => listOr(value, ' && ', 'values.any'),
  exclude: (value) => listOr(value, ' && ', 'values.none'),
  results: (value) =>
    listOr(
      value.map((r) => tr(`results.${r}`)),
      ', ',
      'values.any'
    ),
  types: (value) => listOr(value, ', ', 'values.allButApi'),
  dice: formatDice,
  cooldown: (value) => (value > 0 ? tr('values.seconds', { seconds: value }) : tr('values.off')),
  speaker: (value) => tr(`values.speaker.${value}`),
  buttons: (value) =>
    tr(value === 'default' ? 'values.speaker.default' : `values.buttons.${value}`),
  hide: (value) => tr(value === 'default' ? 'values.speaker.default' : `values.${value}`),
};

/**
 * Returns the command a listener card's Change button runs for a field.
 *
 * @param {string} id Listener ID.
 * @param {object} listener Listener rules.
 * @param {string} key Field.
 * @returns {string} Command.
 */
function changeCommand(id, listener, key) {
  const edit = (option, value) => `${COMMAND} edit ${id} --${option} ${value}`;
  switch (key) {
    case 'enabled':
      return edit('enabled', listener.enabled ? 'off' : 'on');
    case 'stop':
      return edit('stop', listener.stop ? 'off' : 'on');
    case 'regex':
      return edit(
        'regex',
        choiceQuery('regex', [
          [tr('values.plain'), 'off'],
          [tr('values.regex'), 'on'],
        ])
      );
    case 'results':
      return edit(
        'results',
        choiceQuery('results', [
          [tr('values.any'), '-'],
          [tr('results.crit'), 'crit'],
          [tr('results.fumble'), 'fumble'],
          [tr('choices.critOrFumble'), 'crit fumble'],
          [tr('results.success'), 'success'],
          [tr('results.fail'), 'fail'],
        ])
      );
    case 'dice':
      return edit(
        'dice',
        choiceQuery('dice', [
          [tr('values.diceAuto'), 'auto'],
          [tr('values.diceAny'), 'any'],
          ...[20, 100, 12, 10, 8, 6, 4].map((n) => [`d${n}`, String(n)]),
        ])
      );
    case 'speaker':
      return edit(
        'speaker',
        choiceQuery(
          'speaker',
          LISTENER_SPEAKER_OPTIONS.map((value) => [tr(`values.speaker.${value}`), value])
        )
      );
    case 'buttons':
    case 'hide':
      return edit(
        key,
        choiceQuery(
          key,
          (key === 'hide' ? LISTENER_HIDE_OPTIONS : LISTENER_BUTTON_OPTIONS).map((value) => [
            FIELD_FORMATS[key](value),
            value,
          ])
        )
      );
    default:
      return edit(key, textQuery(key));
  }
}

/**
 * Whispers the main menu: global switch and the list of listeners.
 *
 * @param {string|null} playerId Player ID.
 * @returns {void}
 */
export function showMainMenu(playerId) {
  const config = getConfig();
  const toggle = buildSecondaryButton(
    tr(config.enabled ? 'values.on' : 'values.off'),
    `${COMMAND} ${config.enabled ? 'off' : 'on'}`
  );
  const listeners = getListeners().map(({ id, listener }) => ({
    listener,
    buttons: [
      buildSecondaryButton(tr('buttons.edit'), `${COMMAND} show ${id}`),
      buildSecondaryButton(
        tr(listener.enabled ? 'buttons.disable' : 'buttons.enable'),
        `${COMMAND} ${listener.enabled ? 'disable' : 'enable'} ${id}`
      ),
      buildSecondaryButton('▲', `${COMMAND} up ${id}`),
      buildSecondaryButton('▼', `${COMMAND} down ${id}`),
    ],
  }));
  const footer = [
    buildButton(tr('buttons.new'), `${COMMAND} new ${textQuery('newName')}`),
    buildButton(tr('buttons.inspect'), `${COMMAND} inspect`),
    buildSecondaryButton(tr('buttons.settings'), `${COMMAND} config`),
    buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
  ];
  // One button height for the whole card.
  const layout = {
    lines: Math.max(
      buttonLines([toggle], VALUE_BUTTON_PX),
      buttonLines([...footer, ...listeners.flatMap((l) => l.buttons)], CHAT_BODY_PX / 2)
    ),
  };
  const lines = [
    buildButtonRows([{ label: tr('menu.listening'), button: toggle }], layout),
    buildSectionLabel(tr('menu.listeners')),
  ];
  if (listeners.length === 0) {
    lines.push(`<div style="color:${COLOR_MUTED}">${escapeHtml(tr('menu.noListeners'))}</div>`);
  }
  for (const { listener, buttons } of listeners) {
    const colour = listener.enabled ? COLOR_SUCCESS : COLOR_FAILURE;
    const label = `<span style="color:${colour}">●</span> ${escapeHtml(listener.name)}`;
    lines.push(
      `<div style="margin-top:4px;overflow-wrap:anywhere">${label}</div>`,
      buildButtonGrid(buttons, 2, layout)
    );
  }
  lines.push(buildDivider(), buildButtonGrid(footer, 2, layout));
  whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, lines);
}

/**
 * Whispers a listener's card.
 *
 * @param {string|null} playerId Player ID.
 * @param {string} id Listener ID.
 * @returns {void}
 */
export function showListener(playerId, id) {
  const listener = getListener(id);
  if (!listener) {
    showMainMenu(playerId);
    return;
  }
  const lines = [
    buildButtonRows(
      LISTENER_ROWS.map((key) => ({
        label: tr(`fields.${key}`),
        value: formatField(listener, key),
        button: buildSecondaryButton(tr('buttons.change'), changeCommand(id, listener, key)),
      }))
    ),
  ];
  // Roll20 silently drops very long chat messages, so the card is sent in
  // two parts: the rules, then the commands and actions.
  whisper(playerId, tr('titles.listener', { name: listener.name }), lines);
  lines.length = 0;
  const commands = getCommands(id);
  const link = getStoreLink();
  const commandButtons = [
    buildSecondaryButton(
      tr('buttons.setCommands'),
      `${COMMAND} edit ${id} --commands ${textQuery('commands')}`
    ),
    link ? buildSecondaryButton(tr('buttons.openJournal'), link) : '',
  ];
  const actionButtons = [
    buildButton(tr('buttons.test'), `${COMMAND} test ${id}`),
    buildSecondaryButton(tr('buttons.rename'), `${COMMAND} edit ${id} --name ${textQuery('name')}`),
    buildSecondaryButton(tr('buttons.delete'), `${COMMAND} delete ${id}`),
    buildSecondaryButton(tr('buttons.back'), COMMAND),
  ];
  // One button height for the whole card.
  const layout = {
    lines: buttonLines([...commandButtons, ...actionButtons], CHAT_BODY_PX / 2),
  };
  lines.push(
    commands
      ? buildCode(commands)
      : `<div style="color:${COLOR_MUTED}">${escapeHtml(tr('menu.noCommands'))}</div>`,
    buildButtonGrid(commandButtons, 2, layout),
    `<div style="font-size:0.85em;color:${COLOR_MUTED}">${escapeHtml(tr('menu.commandsHint'))}</div>`,
    buildDivider(),
    buildButtonGrid(actionButtons, 2, layout)
  );
  whisper(playerId, tr('titles.listenerCommands', { name: listener.name }), lines);
}

/**
 * Whispers the global settings.
 *
 * @param {string|null} playerId Player ID.
 * @returns {void}
 */
function showConfig(playerId) {
  const config = getConfig();
  const row = (key, value, command) => ({
    label: tr(`settings.${key}.label`),
    value,
    button: buildSecondaryButton(tr('buttons.change'), command),
  });
  const rows = [
    row(
      'enabled',
      tr(config.enabled ? 'values.on' : 'values.off'),
      `${COMMAND} config enabled ${config.enabled ? 'off' : 'on'}`
    ),
    row(
      'speaker',
      tr(`values.speaker.${config.speaker}`),
      `${COMMAND} config speaker ${choiceQuery(
        'speaker',
        SPEAKER_OPTIONS.map((value) => [tr(`values.speaker.${value}`), value])
      )}`
    ),
    row(
      'buttonStyle',
      tr(`values.buttons.${config.buttonStyle}`),
      `${COMMAND} config buttonStyle ${choiceQuery(
        'buttons',
        BUTTON_OPTIONS.map((value) => [tr(`values.buttons.${value}`), value])
      )}`
    ),
    row(
      'hideButtonCommands',
      tr(config.hideButtonCommands ? 'values.on' : 'values.off'),
      `${COMMAND} config hideButtonCommands ${config.hideButtonCommands ? 'off' : 'on'}`
    ),
    row(
      'listenToMods',
      tr(config.listenToMods ? 'values.on' : 'values.off'),
      `${COMMAND} config listenToMods ${config.listenToMods ? 'off' : 'on'}`
    ),
    row(
      'language',
      LOCALE_LABELS[config.language] || config.language,
      `${COMMAND} config language ?{${queryText(tr('settings.language.label'))}|${SUPPORTED_LOCALES.join('|')}}`
    ),
    row(
      'showReadyMessage',
      tr(config.showReadyMessage ? 'values.on' : 'values.off'),
      `${COMMAND} config showReadyMessage ${config.showReadyMessage ? 'off' : 'on'}`
    ),
  ];
  const footer = [
    buildSecondaryButton(tr('buttons.rebuildJournal'), `${COMMAND} journal`),
    buildSecondaryButton(tr('buttons.back'), COMMAND),
  ];
  // One button height for the whole card.
  const layout = {
    lines: Math.max(
      buttonLines(
        rows.map((row) => row.button),
        VALUE_BUTTON_PX
      ),
      buttonLines(footer, CHAT_BODY_PX / 2)
    ),
  };
  const lines = [buildButtonRows(rows, layout)];
  for (const key of SETTING_KEYS) {
    const label = escapeHtml(tr(`settings.${key}.label`));
    const desc = escapeHtml(tr(`settings.${key}.desc`));
    lines.push(`<div style="font-size:0.8em;color:${COLOR_MUTED}">${label}: ${desc}</div>`);
  }
  lines.push(buildDivider(), buildButtonGrid(footer, 2, layout));
  whisper(playerId, tr('titles.settings'), lines);
}

/**
 * Whispers the command reference.
 *
 * @param {string|null} playerId Player ID.
 * @returns {void}
 */
function showHelp(playerId) {
  const rows = [
    ['', 'menu'],
    ['new <name> [--option value]', 'new'],
    ['show <name>', 'show'],
    ['edit <name> --option value', 'edit'],
    ['edit <name> --commands …', 'commands'],
    ['enable <name> / disable <name>', 'enable'],
    ['up <name> / down <name>', 'move'],
    ['test <name>', 'test'],
    ['delete <name>', 'delete'],
    ['allowapi', 'allowApi'],
    ['inspect', 'inspect'],
    ['on / off', 'onOff'],
    ['config [setting value]', 'config'],
    ['journal', 'journal'],
    ['help', 'help'],
  ];
  const lines = rows.map(([cmd, key]) => {
    const command = escapeHtml(`${COMMAND} ${cmd}`.trim());
    const text = escapeHtml(tr(`help.${key}`));
    return `<div><code>${command}</code><br><span style="font-size:0.9em;color:${COLOR_MUTED}">${text}</span></div>`;
  });
  lines.push(
    buildSectionLabel(tr('help.optionsTitle')),
    `<div style="font-size:0.9em">${escapeHtml(tr('help.options'))}</div>`,
    `<div style="font-size:0.9em;margin-top:3px">${escapeHtml(tr('help.placeholders'))}</div>`,
    `<div style="font-size:0.9em;margin-top:3px">${escapeHtml(tr('help.handouts', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))}</div>`
  );
  whisper(playerId, tr('titles.help'), lines);
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/**
 * Creates a listener.
 *
 * @param {string} playerId Player ID.
 * @param {string} name Listener name.
 * @param {object} options Options.
 * @param {string|null} commands Commands text.
 * @returns {string|null} New listener ID.
 */
function createListener(playerId, name, options, commands) {
  const { listener, errors } = applyOptions({ ...DEFAULT_LISTENER }, { ...options, name }, null);
  if (errors.length > 0) {
    reportErrors(playerId, errors);
    return null;
  }
  const ability = createListenerAbility(listener.name, commands ? commandLines(commands) : '');
  if (!ability) {
    fail(playerId, 'noStore');
    return null;
  }
  putListener(ability.id, listener);
  mirrorRules(ability.id);
  showListener(playerId, ability.id);
  return ability.id;
}

/**
 * Changes a listener.
 *
 * @param {string} playerId Player ID.
 * @param {string} id Listener ID.
 * @param {object} options Options.
 * @param {string|null} commands Commands text, or null to keep them.
 * @param {boolean} [show=true] Show the listener's card afterwards.
 * @returns {boolean} True when saved.
 */
function editListener(playerId, id, options, commands, show = true) {
  const current = getListener(id);
  const { listener, errors } = applyOptions(current, options, id);
  if (errors.length > 0) {
    reportErrors(playerId, errors);
    return false;
  }
  if (listener.name !== current.name) {
    renameAbility(id, listener.name);
  }
  if (commands !== null) {
    setCommands(id, commandLines(commands));
  }
  if (!listener.enabled || listener.cooldown !== current.cooldown) {
    resetFires(id);
  }
  putListener(id, listener);
  mirrorRules(id);
  if (show) {
    showListener(playerId, id);
  }
  return true;
}

/**
 * Deletes a listener and its ability.
 *
 * @param {string} id Listener ID.
 * @returns {void}
 */
function removeListener(id) {
  removeAbility(id);
  deleteListener(id);
  resetFires(id);
}

/**
 * Changes a global setting from chat.
 *
 * @param {string} playerId Player ID.
 * @param {string} key Setting key as typed.
 * @param {string} value Value.
 * @returns {void}
 */
function changeConfig(playerId, key, value) {
  const setting = SETTING_KEYS.find((name) => name.toLowerCase() === key.toLowerCase());
  if (!setting) {
    fail(playerId, 'badSetting', { key, keys: SETTING_KEYS.join(', ') });
    return;
  }
  if (!value && setting === 'language') {
    whisper(
      playerId,
      tr('titles.languages'),
      buildButtonGrid(
        SUPPORTED_LOCALES.map((code) =>
          buildSecondaryButton(LOCALE_LABELS[code], `${COMMAND} config language ${code}`)
        ),
        // One column: every language name fits on one line, so the buttons stay short.
        1
      )
    );
    return;
  }
  if (!setConfigValue(setting, value)) {
    fail(playerId, 'badSettingValue', { key: setting, value });
    return;
  }
  if (setting === 'language') {
    installHandouts();
    prepareStoreCharacter();
  }
  showConfig(playerId);
}

/**
 * Runs a version 1 command.
 *
 * @param {string} playerId Player ID.
 * @param {string} content Restored command text.
 * @returns {void}
 */
function routeLegacy(playerId, content) {
  const parsed = parseLegacyCommand(content);
  const handler = parsed ? LEGACY_HANDLERS.get(parsed.action) : null;
  if (handler) {
    handler(playerId, parsed, findListener(parsed.name));
  } else {
    showHelp(playerId);
  }
}

// Version 1 actions: (playerId, parsed command, listener it names or null).
const LEGACY_HANDLERS = new Map([
  [
    'create',
    (playerId, parsed, found) => {
      if (!parsed.name) {
        fail(playerId, 'nameRequired');
      } else if (found) {
        fail(playerId, 'nameTaken', { name: parsed.name });
      } else {
        // Version 1 checked every message, API commands included.
        const options = { types: MESSAGE_TYPES.join(','), ...parsed.options };
        createListener(playerId, parsed.name, options, parsed.commands);
      }
    },
  ],
  [
    'edit',
    (playerId, parsed, found) => {
      if (found) {
        editListener(playerId, found.id, parsed.options, parsed.commands);
      } else {
        fail(playerId, 'notFound', { name: parsed.name });
      }
    },
  ],
  [
    'delete',
    (playerId, parsed, found) => {
      if (found) {
        removeListener(found.id);
        showMainMenu(playerId);
      } else {
        fail(playerId, 'notFound', { name: parsed.name });
      }
    },
  ],
  [
    'config',
    (playerId, parsed) => {
      const menu = findListener(parsed.menu);
      if (menu) {
        showListener(playerId, menu.id);
      } else {
        showMainMenu(playerId);
      }
    },
  ],
  [
    'set',
    (playerId, parsed) => {
      const value = parseBoolean(parsed.listen);
      if (value !== null) {
        setConfigValue('enabled', value);
      }
      showMainMenu(playerId);
    },
  ],
]);

/**
 * Runs a "!crl" command.
 *
 * @param {string} playerId Player ID.
 * @param {string} content Restored command text.
 * @returns {void}
 */
function routeCommand(playerId, content) {
  const args = parseArguments(content.slice(COMMAND.length));
  if (args.unknown.length > 0) {
    fail(playerId, 'badOption', { option: args.unknown.join(', --') });
    return;
  }
  // "delete <name> confirm" is the second step of deleting.
  const confirm = DELETE_COMMANDS.has(args.sub) ? /\sconfirm$/i.exec(args.target) : null;
  args.confirmed = Boolean(confirm);
  if (confirm) {
    args.target = args.target.slice(0, confirm.index).trimEnd();
  }
  const handler = COMMAND_HANDLERS.get(args.sub);
  if (!handler) {
    fail(playerId, 'unknownCommand', { command: args.sub });
    return;
  }
  let found = null;
  if (NEEDS_LISTENER.has(args.sub)) {
    found = findListener(args.target);
    if (!found) {
      fail(playerId, args.target ? 'notFound' : 'nameRequired', { name: args.target });
      return;
    }
  }
  handler(playerId, args, found);
}

// Commands that delete a listener, and every command that names one.
const DELETE_COMMANDS = new Set(['delete', 'remove']);
const NEEDS_LISTENER = new Set([
  'show',
  'view',
  'edit',
  'set',
  'delete',
  'remove',
  'enable',
  'disable',
  'toggle',
  'up',
  'down',
  'test',
]);

/**
 * "!crl edit <name>": changes a listener, or shows its card when nothing
 * was given to change.
 *
 * @param {string} playerId Player ID.
 * @param {object} args Parsed arguments.
 * @param {{id: string, listener: object}} found Listener.
 * @returns {void}
 */
function commandEdit(playerId, args, found) {
  const hasOptions = Object.keys(args.options).length > 0 || args.commands !== null;
  if (hasOptions) {
    editListener(playerId, found.id, args.options, args.commands);
  } else {
    showListener(playerId, found.id);
  }
}

/**
 * "!crl test <name>": runs a listener's commands with sample values.
 *
 * @param {string} playerId Player ID.
 * @param {object} args Parsed arguments.
 * @param {{id: string, listener: object}} found Listener.
 * @returns {void}
 */
function commandTest(playerId, args, found) {
  const sent = testListener(found.id, found.listener, playerId);
  if (sent === 0) {
    whisperWarning(playerId, tr('messages.noCommands', { name: found.listener.name }));
  } else {
    done(playerId, 'tested', { name: found.listener.name, count: sent });
  }
}

/**
 * "!crl delete <name>": asks first, then deletes on "confirm".
 *
 * @param {string} playerId Player ID.
 * @param {object} args Parsed arguments.
 * @param {{id: string, listener: object}} found Listener.
 * @returns {void}
 */
function commandDelete(playerId, args, found) {
  if (!args.confirmed) {
    const question = escapeHtml(tr('messages.confirmDelete', { name: found.listener.name }));
    const yes = buildButton(tr('buttons.confirmDelete'), `${COMMAND} delete ${found.id} confirm`);
    const back = buildSecondaryButton(tr('buttons.back'), `${COMMAND} show ${found.id}`);
    whisper(playerId, tr('titles.confirm'), [
      `<div>${question}</div>`,
      buildButtonGrid([yes, back]),
    ]);
    return;
  }
  removeListener(found.id);
  done(playerId, 'deleted', { name: found.listener.name });
  showMainMenu(playerId);
}

/**
 * "!crl inspect [off]": inspects the next chat message, or stops waiting.
 *
 * @param {string} playerId Player ID.
 * @param {object} args Parsed arguments.
 * @returns {void}
 */
function commandInspect(playerId, args) {
  if (/^(off|stop|cancel)$/i.test(args.target)) {
    setInspector(null);
    done(playerId, 'inspectOff');
  } else {
    setInspector(playerId);
    done(playerId, 'inspectOn');
  }
}

/**
 * "!crl config [setting value]": shows or changes the settings.
 *
 * @param {string} playerId Player ID.
 * @param {object} args Parsed arguments.
 * @returns {void}
 */
function commandConfig(playerId, args) {
  const [key = '', ...value] = args.target.split(/\s+/).filter(Boolean);
  if (key) {
    changeConfig(playerId, key, value.join(' '));
  } else {
    showConfig(playerId);
  }
}

/**
 * "!crl allowapi [confirm]": lets every listener that skips API commands
 * check them, as version 1 listeners did. Asks first, naming the listeners,
 * because listeners made in version 2 skip API commands too.
 *
 * @param {string} playerId Player ID.
 * @param {object} args Parsed arguments.
 * @returns {void}
 */
function commandAllowApi(playerId, args) {
  const skipping = getListeners().filter(({ listener }) => listener.types.length === 0);
  if (skipping.length === 0) {
    done(playerId, 'allowApiNone');
    return;
  }
  if (!/^confirm$/i.test(args.target)) {
    const names = skipping.map(({ listener }) => `"${listener.name}"`).join(', ');
    const question = escapeHtml(tr('messages.confirmAllowApi', { count: skipping.length, names }));
    const yes = buildButton(tr('buttons.confirmAllowApi'), `${COMMAND} allowapi confirm`);
    const back = buildSecondaryButton(tr('buttons.back'), COMMAND);
    whisper(playerId, tr('titles.confirm'), [
      `<div>${question}</div>`,
      buildButtonGrid([yes, back]),
    ]);
    return;
  }
  const types = MESSAGE_TYPES.join(',');
  const changed = skipping.filter(({ id }) => editListener(playerId, id, { types }, null, false));
  done(playerId, 'allowApiDone', { count: changed.length });
  showMainMenu(playerId);
}

/**
 * "!crl journal": rebuilds the handouts and the store character.
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
function commandJournal(playerId) {
  installHandouts();
  prepareStoreCharacter();
  done(playerId, 'journalRebuilt', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME });
}

const showMenuCommand = (playerId) => showMainMenu(playerId);
const newCommand = (playerId, args) =>
  createListener(playerId, args.target, args.options, args.commands);
const showCommand = (playerId, args, found) => showListener(playerId, found.id);
const enableCommand = (playerId, args, found) => {
  editListener(playerId, found.id, { enabled: args.sub === 'enable' ? 'on' : 'off' }, null, false);
  showMainMenu(playerId);
};
const toggleCommand = (playerId, args, found) =>
  editListener(playerId, found.id, { enabled: found.listener.enabled ? 'off' : 'on' }, null);
const moveCommand = (playerId, args, found) => {
  moveListener(found.id, args.sub === 'up' ? -1 : 1);
  showMainMenu(playerId);
};
const onOffCommand = (playerId, args) => {
  setConfigValue('enabled', args.sub);
  showMainMenu(playerId);
};

// "!crl <sub>" handlers: (playerId, parsed arguments, listener or null).
const COMMAND_HANDLERS = new Map([
  ['', showMenuCommand],
  ['menu', showMenuCommand],
  ['list', showMenuCommand],
  ['help', (playerId) => showHelp(playerId)],
  ['new', newCommand],
  ['create', newCommand],
  ['add', newCommand],
  ['show', showCommand],
  ['view', showCommand],
  ['edit', commandEdit],
  ['set', commandEdit],
  ['enable', enableCommand],
  ['disable', enableCommand],
  ['toggle', toggleCommand],
  ['up', moveCommand],
  ['down', moveCommand],
  ['test', commandTest],
  ['delete', commandDelete],
  ['remove', commandDelete],
  ['inspect', commandInspect],
  ['on', onOffCommand],
  ['off', onOffCommand],
  ['config', commandConfig],
  ['settings', commandConfig],
  ['journal', commandJournal],
  ['allowapi', commandAllowApi],
  ['handouts', commandJournal],
]);

/**
 * Handles "!crl" chat commands.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {boolean} True when the message was a CRL command.
 */
export function handleCommand(msg) {
  if (msg.type !== 'api') {
    return false;
  }
  const content = toText(msg.content);
  if (!/^!crl(?:\s|$)/i.test(content)) {
    return false;
  }
  // Hidden buttons are for whoever was sent one, players included.
  const press = /^!crl\s+press(?:\s+|$)/i.exec(content);
  if (press) {
    const text = restoreCommandText({ ...msg, content }).slice(press[0].length);
    if (!pressButton(text)) {
      fail(msg.playerid, 'buttonGone', { count: MAX_HIDDEN_BUTTONS });
    }
    return true;
  }
  // Commands sent by other Mods (ScriptCards, macros run by the API) come from
  // the player "API". Replies to them go to the GM.
  if (msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid)) {
    fail(msg.playerid, 'gmOnly');
    return true;
  }
  try {
    const restored = restoreCommandText(msg);
    if (isLegacyCommand(restored)) {
      routeLegacy(msg.playerid, restored);
    } else {
      routeCommand(msg.playerid, restored);
    }
  } catch (err) {
    log(`${SCRIPT_NAME} ERROR: ${err?.message || err}`);
    if (err?.stack) {
      log(err.stack);
    }
    fail(msg.playerid, 'unexpected', { message: err?.message || String(err) });
  }
  return true;
}
