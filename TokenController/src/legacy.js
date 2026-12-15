// Translates v4 `!tc` / `!token-control` subcommands into v5 commands, so
// existing macros, the T-Cntrl_ macros and old chat buttons keep working.
// v5 subcommands typed after `!tc` pass through unchanged.

import { DEFAULT_CONFIG } from './constants.js';
import { getConfig, findRoute } from './state.js';

// v4 draft operations that have another name in v5.
const DRAFT_OPS = { set: 'save', rmv: 'cancel' };

/**
 * Builds an unquoted word.
 *
 * @param {string} text Word text.
 * @returns {{text: string, quoted: boolean}} Word.
 */
function word(text) {
  return { text: String(text), quoted: false };
}

/**
 * Returns a route's reference word for a v4 path name, falling back to the
 * name itself so the v5 command reports "not found".
 *
 * @param {object[]} nameWords Words of the path name.
 * @returns {{route: object|null, ref: object}} Route and reference word.
 */
function routeRef(nameWords) {
  const name = nameWords.map((w) => w.text).join(' ');
  const route = findRoute(name);
  return { route, ref: route ? word(`#${route.id}`) : { text: name, quoted: true } };
}

/**
 * Returns true when `set` names a v5 setting rather than a v4 path, so
 * `!tc set wallMode hold` changes the setting. A route with that name wins.
 *
 * @param {object[]} rest Words after `set`.
 * @returns {boolean} True for a v5 setting.
 */
function isV5Set(rest) {
  if (rest.length === 0) {
    return true;
  }
  const key = rest[0].text.toLowerCase();
  const isSetting = Object.keys(DEFAULT_CONFIG).some((k) => k.toLowerCase() === key);
  return isSetting && !routeRef(rest.slice(0, -1)).route;
}

/**
 * Translates v4 `list`, which listed paths, tokens, the draft or the variables.
 *
 * @param {object[]} rest Words after `list`.
 * @returns {{words: object[]}} v5 words.
 */
function translateList(rest) {
  const what = rest[0]?.text.toLowerCase();
  const name = rest.slice(1);
  if (what === 'paths' && name.length > 0) {
    return { words: [word('show'), routeRef(name).ref] };
  }
  if (what === 'tokens') {
    return { words: [word('list'), word('tokens'), ...name] };
  }
  if (what === 'draft') {
    return { words: [word('record'), word('status')] };
  }
  if (what === 'tick' || what === 'vars') {
    return { words: [word('status')] };
  }
  return { words: [word('list'), word('routes')] };
}

/**
 * Translates v4 `draft <name> <U|D|L|R|W|S|Set|Rmv> [units]`.
 *
 * @param {object[]} rest Words after `draft`.
 * @returns {{words: object[]}} v5 words.
 */
function translateDraft(rest) {
  if (rest.length < 2) {
    return { words: [word('record'), word('status')] };
  }
  const [name, op, units] = rest;
  const opText = op.text.toLowerCase();
  const mapped = Object.hasOwn(DRAFT_OPS, opText) ? DRAFT_OPS[opText] : op.text;
  return { words: [word('record'), name, word(mapped), ...(units ? [units] : [])] };
}

/**
 * Translates v4 `combat`, which toggled combat behaviour; v5 `combat on|off`
 * switches combat and passes through.
 *
 * @param {object[]} rest Words after `combat`.
 * @param {{words: object[], config: object}} context All words and the config.
 * @returns {{words: object[]}} v5 words.
 */
function translateCombat(rest, { words, config }) {
  if (['on', 'off'].includes(rest[0]?.text.toLowerCase())) {
    return { words };
  }
  return {
    words: [
      word('set'),
      word('combatBehaviour'),
      word(config.combatBehaviour === 'step' ? 'pause' : 'step'),
    ],
  };
}

/**
 * Translates v4 `pathinterval` and `maxtokens`, which take a path name and a value.
 *
 * @param {object[]} rest Words after the subcommand.
 * @param {string} option v5 route option: interval or max.
 * @returns {{words: object[]}} v5 words.
 */
function translateRouteValue(rest, option) {
  const value = rest.at(-1);
  const { ref } = routeRef(rest.slice(0, -1));
  return { words: [word('route'), ref, word(option), value] };
}

/**
 * Translates v4 `runonce` and `cycle`, which toggled a path between a mode and
 * ping-pong.
 *
 * @param {object[]} rest Words after the subcommand (the path name).
 * @param {string} mode Mode the subcommand toggles: once or loop.
 * @returns {{words: object[]}} v5 words.
 */
function translateModeToggle(rest, mode) {
  const { route, ref } = routeRef(rest);
  const next = route?.mode === mode ? 'pingpong' : mode;
  return { words: [word('route'), ref, word('mode'), word(next)] };
}

// Translators for each v4 subcommand, taking the words after it and
// { words, config } (all words and the global config).
const LEGACY_TRANSLATORS = {
  setup: () => ({ words: [word('journal'), word('rebuild')] }),
  hide: () => ({ words: [] }),
  usage: () => ({ words: [word('help')] }),
  list: translateList,
  set: (rest, { words }) => (isV5Set(rest) ? { words } : { words: [word('edit'), ...rest] }),
  setstart: (rest) => ({
    words: [word('route'), routeRef(rest).ref, word('start'), word('set')],
  }),
  clearstart: (rest) => ({
    words: [word('route'), routeRef(rest).ref, word('start'), word('clear')],
  }),
  // v4: !tc Build <tokenId> <name>
  build: (rest) => ({ words: [word('record'), ...rest] }),
  draft: translateDraft,
  unit: (rest) => ({ words: [word('set'), word('buttonStep'), ...rest] }),
  unitpx: () => ({ words: [word('unitpx')] }),
  tick: (rest) => ({ words: [word('set'), word('interval'), ...rest] }),
  reset: (rest, { words }) =>
    rest.length === 0 ? { words: [word('reset'), word('all')] } : { words },
  rotate: (rest, { config }) => ({
    words: [word('set'), word('facing'), word(config.facing === 'off' ? 'down' : 'off')],
  }),
  combat: translateCombat,
  substeps: (rest, { config }) => ({
    words: [word('set'), word('movement'), word(config.movement === 'cell' ? 'segment' : 'cell')],
  }),
  pathinterval: (rest) => translateRouteValue(rest, 'interval'),
  maxtokens: (rest) => translateRouteValue(rest, 'max'),
  runonce: (rest) => translateModeToggle(rest, 'once'),
  cycle: (rest) => translateModeToggle(rest, 'loop'),
  randomstart: (rest) => ({
    words: [word('route'), routeRef(rest).ref, word('random'), word('toggle')],
  }),
  duplicate: (rest) => ({ words: [word('copy'), ...rest] }),
  exportpaths: () => ({ words: [word('export')] }),
  importpaths: (rest) => ({ words: [word('import'), ...rest], raw: true }),
};

/**
 * Translates a v4 subcommand.
 *
 * @param {{text: string, quoted: boolean}[]} words Words after the prefix.
 * @returns {{words: {text: string, quoted: boolean}[], raw?: boolean}} v5 words.
 */
export function translateLegacy(words) {
  if (words.length === 0) {
    return { words: [] };
  }
  const [first, ...rest] = words;
  const sub = first.text.toLowerCase();
  const config = getConfig();
  if (!Object.hasOwn(LEGACY_TRANSLATORS, sub)) {
    return { words };
  }
  return LEGACY_TRANSLATORS[sub](rest, { words, config });
}
