// Chat commands: !itsatrap and its sub-commands, plus 3.x's TrapMaker and
// remote-activate commands so old macros and buttons keep working.

import { activate, dropPending, firePending } from './activation.js';
import { useChosenTheme } from './builtins.js';
import { buildButton, whisper, whisperError } from './chat.js';
import {
  API_PLAYER_ID,
  COMMAND,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  LEGACY_COMMANDS,
  SOURCES,
} from './constants.js';
import { resetDetection } from './detection.js';
import { t } from './i18n.js';
import { installHandouts } from './journals.js';
import {
  describeSetting,
  gmPageId,
  showCheck,
  showHelp,
  showMenu,
  showPending,
  showSettings,
  showTraps,
} from './menu.js';
import { SEP } from './queries.js';
import { rearm, recreate } from './rearm.js';
import { getLang, getState, resetSettings, setSetting } from './state.js';
import {
  changeScenery,
  makeTrap,
  reportChange,
  restoreSettings,
  setProperty,
  setThemeProperty,
  showTrapMaker,
} from './trapmaker.js';
import { findTrap, isTrap, trapName } from './traps.js';
import { decodeEntities, toText } from './utils.js';

// Player ID → the trap their TrapMaker last showed (for 3.x buttons, which
// carry no trap ID).
const lastTrap = new Map();

// Sub-commands a Mod (player ID "API") may send.
const API_ALLOWED = new Set(['activate', 'rearm', 'reset']);

/**
 * Returns the objects selected when a message was sent.
 *
 * @param {object} msg Chat message.
 * @returns {object[]} Roll20 objects.
 */
function selectedObjects(msg) {
  return (msg.selected || []).map((s) => getObj(s._type, s._id)).filter(Boolean);
}

/**
 * Splits a command into words, keeping --flags apart.
 *
 * @param {string} text Text after the command.
 * @returns {{words: string[], flags: Set<string>}} Parts.
 */
function splitWords(text) {
  const words = [];
  const flags = new Set();
  for (const w of toText(text).split(/\s+/)) {
    if (!w) {
      continue;
    }
    if (w.startsWith('--')) {
      flags.add(w.slice(2).toLowerCase());
    } else {
      words.push(w);
    }
  }
  return { words, flags };
}

/**
 * Finds the trap a command names, or the selected trap.
 *
 * @param {string} ref Trap ID or name.
 * @param {object} msg Chat message.
 * @returns {object|null} Trap token.
 */
function trapFor(ref, msg) {
  if (ref) {
    return findTrap(
      decodeEntities(ref),
      msg.playerid === API_PLAYER_ID ? undefined : gmPageId(msg.playerid)
    );
  }
  return selectedObjects(msg).find((o) => o.get('_type') === 'graphic' && isTrap(o)) || null;
}

/**
 * Says why an activation did not happen.
 *
 * @param {string|null} playerId Who to tell.
 * @param {string} ref What was asked for.
 * @param {string} reason Reason code.
 * @returns {void}
 */
function reportActivationFailure(playerId, ref, reason) {
  const lang = getLang();
  whisperError(playerId, t(`activation.failed.${reason}`, lang, { trap: ref }));
}

/**
 * Opens TrapMaker on a trap, or on the selected token (making it a trap).
 *
 * @param {object} msg Chat message.
 * @param {string} [ref] Trap ID.
 * @returns {void}
 */
function openTrapMaker(msg, ref) {
  const lang = getLang();
  let trap = ref ? getObj('graphic', ref) : null;
  if (!trap && !ref) {
    trap = selectedObjects(msg).find((o) => o.get('_type') === 'graphic') || null;
  }
  if (!trap) {
    whisperError(
      msg.playerid,
      t(ref ? 'errors.trapNotFound' : 'errors.selectToken', lang, { trap: ref || '' })
    );
    return;
  }
  if (makeTrap(trap)) {
    whisper(
      msg.playerid,
      t('titles.trapMaker', lang, { name: trapName(trap) }),
      t('messages.madeTrap', lang)
    );
  }
  lastTrap.set(msg.playerid, trap.id);
  showTrapMaker(msg.playerid, trap);
}

/**
 * Handles a property change from a TrapMaker button.
 *
 * @param {object} msg Chat message.
 * @param {string} verb set|theme|scenery.
 * @param {object} trap Trap token.
 * @param {string} rest Values separated by &&.
 * @returns {void}
 */
function changeTrap(msg, verb, trap, rest) {
  const params = toText(rest)
    .split(SEP)
    .map((p) => p.trim());
  const selected = selectedObjects(msg);
  let result;
  if (verb === 'theme') {
    result = setThemeProperty(trap, params, selected);
  } else if (verb === 'scenery') {
    result = changeScenery(trap, params, selected);
  } else {
    const [prop, ...values] = params;
    result = setProperty(trap, prop, values, selected);
  }
  reportChange(msg.playerid, result);
  lastTrap.set(msg.playerid, trap.id);
  showTrapMaker(msg.playerid, trap);
}

/**
 * Re-arms a trap and says what was put back.
 *
 * @param {object} msg Chat message.
 * @param {string} ref Trap ID or name.
 * @param {Set<string>} flags --detection, --no-scenery.
 * @returns {void}
 */
function doRearm(msg, ref, flags) {
  const lang = getLang();
  const trap = trapFor(ref, msg);
  const result = rearm(trap || ref, {
    detection: flags.has('detection'),
    scenery: !flags.has('no-scenery'),
  });
  if (!result.ok) {
    if (result.reason === 'deleted') {
      whisper(
        msg.playerid,
        t('titles.rearm', lang),
        `<div>${t('messages.trapDeleted', lang)}</div>${buildButton(t('buttons.recreate', lang), `${COMMAND} recreate ${ref}`)}`
      );
    } else {
      whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: ref || '' }));
    }
    return;
  }
  if (msg.playerid === API_PLAYER_ID) {
    return;
  }
  const lines = [
    t('messages.rearmed', lang, {
      trap: trapName(trap),
      moved: result.moved,
      scenery: result.scenery,
    }),
  ];
  if (result.enabled) {
    lines.push(t('messages.rearmEnabled', lang));
  }
  if (result.detection) {
    lines.push(t('messages.detectionReset', lang, { trap: trapName(trap) }));
  }
  if (result.stillDisabled) {
    lines.push(t('messages.stillDisabled', lang));
  }
  whisper(msg.playerid, t('titles.rearm', lang), lines.map((l) => `<div>${l}</div>`).join(''));
}

/**
 * Handles !itsatrap set-setting.
 *
 * @param {object} msg Chat message.
 * @param {string} key Setting.
 * @param {string} value New value.
 * @returns {void}
 */
function changeSetting(msg, key, value) {
  const lang = getLang();
  if (key === 'reset') {
    if (toText(value).toLowerCase() === 'yes') {
      resetSettings();
      installHandouts();
      whisper(
        msg.playerid,
        t('titles.settings', getLang()),
        t('messages.settingsReset', getLang())
      );
    }
    showSettings(msg.playerid);
    return;
  }
  const stored = setSetting(key, decodeEntities(value));
  if (stored === undefined) {
    whisperError(msg.playerid, t('errors.badSetting', lang, { setting: key, value }));
    return;
  }
  if (key === 'language') {
    installHandouts();
  }
  const now = getLang();
  if (key === 'theme') {
    useChosenTheme(msg.playerid);
  }
  whisper(
    msg.playerid,
    t('titles.settings', now),
    t('messages.settingChanged', now, {
      setting: t(`settings.${key}`, now),
      value: describeSetting(key, stored, now),
    })
  );
  showSettings(msg.playerid);
}

/**
 * Handles 3.x's TrapMaker and remote-activate commands.
 *
 * @param {object} msg Chat message.
 * @param {string} first First word.
 * @param {string} rest The rest.
 * @returns {boolean} True when the message was one of them.
 */
function handleLegacy(msg, first, rest) {
  const lang = getLang();
  if (first === LEGACY_COMMANDS.remoteActivate) {
    // 3.x let anyone (and any Mod) send this, so it stays open.
    const ref = splitWords(rest).words[0];
    const result = activate(ref, { source: SOURCES.API, force: false });
    if (!result.ok) {
      log(`It's A Trap!: could not activate "${ref}": ${result.reason}.`);
    }
    return true;
  }
  if (
    ![LEGACY_COMMANDS.showMenu, LEGACY_COMMANDS.modifyCore, LEGACY_COMMANDS.modifyTheme].includes(
      first
    )
  ) {
    return false;
  }
  if (!playerIsGM(msg.playerid)) {
    whisperError(msg.playerid, t('errors.gmOnly', lang));
    return true;
  }
  if (first === LEGACY_COMMANDS.showMenu) {
    openTrapMaker(msg);
    return true;
  }
  const trap = getObj('graphic', lastTrap.get(msg.playerid) || '');
  if (!trap) {
    whisperError(msg.playerid, t('errors.selectToken', lang));
    return true;
  }
  changeTrap(msg, first === LEGACY_COMMANDS.modifyTheme ? 'theme' : 'set', trap, rest);
  return true;
}

/**
 * Handles a chat message.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
export function handleChat(msg) {
  if (msg.type !== 'api') {
    return;
  }
  const content = toText(msg.content);
  const match = /^(\S+)\s*([\s\S]*)$/.exec(content);
  if (!match) {
    return;
  }
  const first = match[1];
  if (handleLegacy(msg, first, match[2])) {
    return;
  }
  if (first.toLowerCase() !== COMMAND) {
    return;
  }
  const lang = getLang();
  const subMatch = /^(\S*)\s*([\s\S]*)$/.exec(match[2]);
  const sub = (subMatch[1] || '').toLowerCase();
  const rest = subMatch[2];
  const fromApi = msg.playerid === API_PLAYER_ID;
  if (fromApi ? !API_ALLOWED.has(sub) : !playerIsGM(msg.playerid)) {
    if (!fromApi) {
      whisperError(msg.playerid, t('errors.gmOnly', lang));
    }
    return;
  }
  const { words, flags } = splitWords(rest);

  switch (sub) {
    case '':
    case 'menu':
      showMenu(msg.playerid);
      return;
    case 'trapmaker':
    case 'trap':
      openTrapMaker(msg, words[0]);
      return;
    case 'traps':
      showTraps(msg.playerid);
      return;
    case 'check':
      showCheck(msg.playerid);
      return;
    case 'set':
    case 'theme':
    case 'scenery': {
      const idMatch = /^(\S+)\s*([\s\S]*)$/.exec(rest);
      const trap = idMatch ? getObj('graphic', idMatch[1]) : null;
      if (!trap || !isTrap(trap)) {
        whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: idMatch?.[1] || '' }));
        return;
      }
      changeTrap(msg, sub, trap, idMatch[2]);
      return;
    }
    case 'restore': {
      const trap = trapFor(words[0], msg);
      if (!trap) {
        whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: words[0] || '' }));
        return;
      }
      if (!restoreSettings(trap)) {
        whisperError(msg.playerid, t('errors.nothingToRestore', lang));
      }
      showTrapMaker(msg.playerid, trap);
      return;
    }
    case 'activate': {
      const ref = words[0];
      const trap = trapFor(ref, msg);
      if (!trap) {
        reportActivationFailure(msg.playerid, ref || '', 'notFound');
        return;
      }
      const result = activate(trap, {
        source: fromApi ? SOURCES.API : SOURCES.MANUAL,
        force: flags.has('force'),
        immediate: flags.has('now'),
      });
      if (!result.ok && !fromApi) {
        reportActivationFailure(msg.playerid, trapName(trap), result.reason);
      }
      return;
    }
    case 'rearm':
      doRearm(msg, words[0], flags);
      return;
    case 'reset': {
      const trap = trapFor(words[0], msg);
      if (!trap) {
        if (!fromApi) {
          whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: words[0] || '' }));
        }
        return;
      }
      resetDetection(trap);
      if (!fromApi) {
        whisper(
          msg.playerid,
          t('titles.rearm', lang),
          t('messages.detectionReset', lang, { trap: trapName(trap) })
        );
      }
      return;
    }
    case 'recreate': {
      const result = recreate(words[0]);
      if (!result.ok) {
        whisperError(msg.playerid, t(`errors.recreate.${result.reason}`, lang));
        return;
      }
      whisper(
        msg.playerid,
        t('titles.rearm', lang),
        t('messages.recreated', lang, { trap: trapName(result.trap) })
      );
      return;
    }
    case 'pending': {
      const [verb, id] = words;
      if (verb === 'fire' && id) {
        if (!firePending(id)) {
          whisperError(msg.playerid, t('errors.noPending', lang));
        }
      } else if (verb === 'drop' && id) {
        if (!dropPending(id)) {
          whisperError(msg.playerid, t('errors.noPending', lang));
        }
      }
      showPending(msg.playerid);
      return;
    }
    case 'settings':
      showSettings(msg.playerid);
      return;
    case 'set-setting': {
      const m = /^(\S+)\s*([\s\S]*)$/.exec(rest);
      if (!m) {
        showSettings(msg.playerid);
        return;
      }
      changeSetting(msg, m[1], m[2].trim());
      return;
    }
    case 'lang':
      changeSetting(msg, 'language', words[0] || '');
      return;
    case 'journal':
      installHandouts();
      whisper(
        msg.playerid,
        t('titles.menu', getLang()),
        t('messages.journalRebuilt', getLang(), {
          help: HANDOUT_HELP_NAME,
          deck: HANDOUT_DECK_NAME,
        })
      );
      return;
    case 'help':
      showHelp(msg.playerid);
      return;
    default:
      whisperError(
        msg.playerid,
        t('errors.unknownCommand', lang, { command: sub }),
        t('errors.tryHelp', lang)
      );
  }
}

/**
 * Forgets the last TrapMaker trap for every player (used by tests).
 *
 * @returns {void}
 */
export function clearLastTraps() {
  lastTrap.clear();
}

/**
 * Returns the number of delayed activations waiting (for the start-up note).
 *
 * @returns {number} Count.
 */
export function pendingCount() {
  return Object.keys(getState().pending).length;
}
