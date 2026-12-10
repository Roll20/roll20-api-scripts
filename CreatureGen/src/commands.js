// Chat commands: !creaturegen and its options. 1.32's dash options
// (-name, -player, -help, -set-design, -set-attack, -dmesg) still work.

import { runAction } from './actions.js';
import { runCheck } from './check.js';
import { findProfileHandout, templateHandoutHtml, templateKey } from './build/profiles.js';
import { TEMPLATES } from './build/templates.js';
import { whisper, whisperError } from './chat.js';
import { noteLine } from './cards.js';
import { COMMAND, DEFAULT_SETTINGS, HANDOUT_ICON, PROFILE_HANDOUT_PREFIX } from './constants.js';
import { t, tRaw } from './i18n.js';
import { importHandout, importTokens, updateTokens } from './importer.js';
import { installHandouts } from './journals.js';
import { showHelp, showMenu, showSettings } from './menu.js';
import { checkSetting, getLang, setSetting } from './state.js';
import { findPlayer, isGm, isToken, toText } from './utils.js';

// 1.32's options and what each means now.
const LEGACY_OPTIONS = {
  name: 'name',
  player: 'player',
  help: 'help',
  'set-design': 'set-design',
  'set-attack': 'set-attack',
  dmesg: 'debug',
};

/**
 * Copies a built-in sheet template into a new handout the GM can change, and
 * chooses it in the settings.
 *
 * @param {string} playerId GM's player ID.
 * @param {string[]} args The template's key or sheet name, then the handout's name.
 * @param {string} lang Locale.
 * @returns {void}
 */
function copyTemplate(playerId, args, lang) {
  const sheets = Object.keys(TEMPLATES).join(', ');
  const key = templateKey(args[0]);
  if (!key) {
    whisperError(playerId, t('errors.noTemplate', lang, { name: toText(args[0]), sheets }));
    return;
  }
  const name = args.slice(1).join(' ').trim() || TEMPLATES[key].name;
  // A name the setting would refuse must not leave a handout behind
  if (!checkSetting('profile', name).ok) {
    whisperError(playerId, t('errors.badSetting', lang, { key: 'profile', value: name }));
    return;
  }
  if (findProfileHandout(name)) {
    whisperError(
      playerId,
      t('errors.templateExists', lang, { name: `${PROFILE_HANDOUT_PREFIX}${name}` })
    );
    return;
  }
  const handout = createObj('handout', {
    name: `${PROFILE_HANDOUT_PREFIX}${name}`,
    ...(HANDOUT_ICON ? { avatar: HANDOUT_ICON } : {}),
  });
  handout.set('notes', templateHandoutHtml(key, tRaw('messages.templateNotes', lang)));
  setSetting('profile', name);
  whisper(
    playerId,
    t('titles.menu', lang),
    noteLine(
      t('messages.templateMade', lang, {
        name: `${PROFILE_HANDOUT_PREFIX}${name}`,
        sheet: TEMPLATES[key].name,
      })
    )
  );
}

/**
 * Splits a command line into words and options. An option's value runs to
 * the next option, so names may hold spaces: `--name Goblin Boss --player Sam`.
 * 1.32's single-dash options are read the same way.
 *
 * @param {string} content Message text.
 * @returns {{command: string, words: string[], options: Record<string, string>}} Parts.
 */
export function parseCommand(content) {
  const text = toText(content);
  const [command = '', ...rest] = text.split(/\s+/);
  const tail = rest.join(' ');
  // Everything before the first option is plain words.
  const first = tail.search(/(?:^|\s)--?[a-z][a-z-]*(?=\s|$)/i);
  const head = first < 0 ? tail : tail.slice(0, first);
  const words = head.split(/\s+/).filter(Boolean);
  const options = {};
  if (first >= 0) {
    const re = /(?:^|\s)(--?)([a-z][a-z-]*)(?=\s|$)/gi;
    const found = [...tail.slice(first).matchAll(re)];
    const body = tail.slice(first);
    found.forEach((m, i) => {
      const start = m.index + m[0].length;
      const end = i + 1 < found.length ? found[i + 1].index : body.length;
      let name = m[2].toLowerCase();
      if (m[1] === '-') {
        name = Object.hasOwn(LEGACY_OPTIONS, name) ? LEGACY_OPTIONS[name] : name;
      }
      options[name] = body.slice(start, end).trim();
    });
  }
  return { command: command.toLowerCase(), words, options };
}

/**
 * Lists the selected tokens.
 *
 * @param {object} msg Chat message.
 * @returns {object[]} Roll20 graphics.
 */
function selectedTokens(msg) {
  return (msg.selected || [])
    .filter((s) => s._type === 'graphic')
    .map((s) => getObj('graphic', s._id))
    .filter(isToken);
}

/**
 * Handles `config <key> <value>`.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {string[]} words Words after "config".
 * @param {string} lang Locale.
 * @returns {void}
 */
function changeSetting(playerId, words, lang) {
  const [rawKey, ...valueWords] = words;
  const key = Object.keys(DEFAULT_SETTINGS).find(
    (k) => k.toLowerCase() === toText(rawKey).toLowerCase()
  );
  const value = valueWords.join(' ');
  if (!key || !setSetting(key, value)) {
    whisperError(
      playerId,
      t('errors.badSetting', lang, { key: toText(rawKey), value }),
      t('errors.badSettingHint', lang, { command: `${COMMAND} config` })
    );
    return;
  }
  if (key === 'language') {
    installHandouts();
  }
  showSettings(playerId);
}

/**
 * Answers the help option and 1.32's retired options.
 *
 * @param {string} playerId GM's player ID.
 * @param {string} sub First word.
 * @param {object} options Options.
 * @param {string} lang Locale.
 * @returns {boolean} True when the command was answered.
 */
function answerOption(playerId, sub, options, lang) {
  if ('help' in options || sub === 'help') {
    showHelp(playerId);
  } else if ('set-design' in options || 'set-attack' in options) {
    whisper(
      playerId,
      t('titles.menu', lang),
      noteLine(t('messages.legacyDesign', lang, { command: `${COMMAND} config` }))
    );
  } else if ('debug' in options || sub === 'debug') {
    whisper(playerId, t('titles.menu', lang), noteLine(t('messages.debugGone', lang)));
  } else {
    return false;
  }
  return true;
}

/**
 * Runs a command word other than an import.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} words Words after the command.
 * @param {string} lang Locale.
 * @returns {Promise<boolean>} True when the command was run; false for an import.
 */
async function runSubcommand(msg, words, lang) {
  const playerId = msg.playerid;
  switch (toText(words[0]).toLowerCase()) {
    case 'menu':
      showMenu(playerId);
      return true;
    case 'settings':
    case 'config':
      if (words.length > 1) {
        changeSetting(playerId, words.slice(1), lang);
      } else {
        showSettings(playerId);
      }
      return true;
    case 'template':
      copyTemplate(playerId, words.slice(1), lang);
      return true;
    case 'check':
      await runCheck(playerId, selectedTokens(msg), lang);
      return true;
    case 'deck':
    case 'handouts':
      installHandouts();
      whisper(playerId, t('titles.menu', lang), noteLine(t('messages.handoutsRebuilt', lang)));
      return true;
    case '':
      return false;
    default:
      whisperError(
        playerId,
        t('errors.unknownCommand', lang, { command: `${COMMAND} ${words.join(' ')}` }),
        t('errors.unknownCommandHint', lang, { command: `${COMMAND} help` })
      );
      return true;
  }
}

/**
 * Imports the selected tokens, a handout's statblock, or updates tokens, as
 * the options say.
 *
 * @param {object} msg Roll20 chat message.
 * @param {object} options Options.
 * @param {string} lang Locale.
 * @returns {Promise<void>}
 */
async function runImport(msg, options, lang) {
  const playerId = msg.playerid;
  let forPlayer = '';
  if (options.player) {
    const player = findPlayer(options.player);
    if (!player) {
      whisperError(playerId, t('errors.noPlayer', lang, { name: options.player }));
      return;
    }
    forPlayer = player.id;
  }
  const importOptions = { name: options.name || '', playerId: forPlayer };
  const tokens = selectedTokens(msg);
  if ('update' in options) {
    if (tokens.length) {
      await updateTokens(playerId, tokens);
    } else {
      whisperError(playerId, t('errors.selectTokens', lang));
    }
    return;
  }
  if ('from-handout' in options || 'handout' in options) {
    const name = options['from-handout'] ?? options.handout;
    if (name) {
      await importHandout(playerId, name, tokens, importOptions);
    } else {
      whisperError(playerId, t('errors.handoutName', lang));
    }
    return;
  }
  if (!tokens.length) {
    showMenu(playerId);
    return;
  }
  // A name given for several tokens would give them all one name.
  if (importOptions.name && tokens.length > 1) {
    importOptions.name = '';
  }
  await importTokens(playerId, tokens, importOptions);
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {Promise<void>}
 */
export async function handleChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const raw = toText(msg.content).split(/\s+/);
  if (raw[0].toLowerCase() !== COMMAND) {
    return;
  }
  // Creatures' own abilities: the GM or the player who controls the creature.
  // Read before options, as character IDs start with a dash.
  if (toText(raw[1]).toLowerCase() === 'act') {
    await runAction(msg, raw.slice(2));
    return;
  }
  const { words, options } = parseCommand(msg.content);
  const lang = getLang();
  const playerId = msg.playerid;
  if (!isGm(playerId)) {
    whisperError(playerId, t('errors.gmOnly', lang));
    return;
  }
  if (answerOption(playerId, toText(words[0]).toLowerCase(), options, lang)) {
    return;
  }
  if (await runSubcommand(msg, words, lang)) {
    return;
  }
  await runImport(msg, options, lang);
}
