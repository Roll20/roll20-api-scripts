import { button, buildButtonGrid, gmLine, gmWarning, playerError } from './chat.js';
import { COMMAND } from './constants.js';
import { handleDeathSaves } from './deathsaves.js';
import { COLOR_PALETTES, DEFAULTS } from './defaults.js';
import {
  normalizeFxSetting,
  parseFxSetting,
  resetDefaultFxObjects,
  syncDefaultFxObjects,
  warnedMissingFx,
  warnUnknownFx,
  whisperFxList,
} from './fx.js';
import { handoutLink, installHandout } from './handout.js';
import { LOCALE_LABELS, SUPPORTED_LOCALES } from './i18n.js';
import { checkInstall, runResetAllFlow } from './install.js';
import { showMenu, showSettingsInGameChat } from './menu.js';
import {
  normalizeHex6,
  normalizePalette,
  normalizePercent,
  normalizePositiveNumber,
  normalizeTrackName,
  normalizeYesNoOff,
} from './normalize.js';
import { ONE_CLICK_NORMALIZERS } from './oneclick.js';
import { setOwnerFromChat } from './owners.js';
import { clearOwnSquares, manUpdate, menuForceUpdate, modeSwitch } from './refresh.js';
import { refuseSetting } from './refusals.js';
import { AURA1_SHAPE_CHOICES, AURA2_SHAPE_CHOICES, normalizeShape } from './shapes.js';
import { currentLocale, rich, tr } from './text.js';

// `!aura <option>` words that map straight onto a state key, by kind of value.
export const TOGGLES = {
  PC: 'PCAura',
  NPC: 'NPCAura',
  DEAD: 'auraDead',
  DEADPC: 'auraDeadPC',
  ONEOFF: 'OneOff',
  FX: 'FX',
  LOCK: 'auraLockPlayers',
};
export const STRINGS = {
  GMNPC: 'GM_NPCNames',
  GMPC: 'GM_PCNames',
  PCNPC: 'NPCNames',
  PCPC: 'PCNames',
  DEADFX: 'auraDeadFX',
};
export const FLOATS = { SIZE: 'AuraSize', A2SIZE: 'Aura2Size' };
export const SHAPES = { A1SHAPE: 'Aura1Shape', A2SHAPE: 'Aura2Shape' };
export const HEXES = { A1TINT: 'Aura1Color', A2TINT: 'Aura2Color' };
/** `!aura <option>` words handled by runAuraSpecialOption. */
export const SPECIAL_OPTIONS = [
  'MENU',
  'OWNER',
  'SETTINGS',
  'TINT',
  'ON',
  'OFF',
  'BAR',
  'PERC',
  'PALETTE',
  'HEAL',
  'HURT',
  'LISTFX',
  'HANDOUT',
  'RESET',
  'RESET-FX',
  'RESET-ALL',
  'FORCEALL',
  'UPDATE',
  'SET',
];
/**
 * Returns true when an uppercase `!aura` option word is one HealthColors knows.
 *
 * @param {string} option - Uppercase option token.
 * @returns {boolean} Whether the option is known.
 */
export function isKnownAuraOption(option) {
  return (
    option === 'OPACITY' ||
    SPECIAL_OPTIONS.includes(option) ||
    [TOGGLES, STRINGS, FLOATS, SHAPES, HEXES].some((map) => Object.hasOwn(map, option))
  );
}
/**
 * Applies normalized option updates that share a common key-mapping pattern.
 *
 * @param {string} option - Uppercase option token.
 * @param {string[]} parts - Command parts.
 * @param {object} s - HealthColors state object.
 * @returns {boolean} True when the option was handled.
 */
export function applyMappedAuraOption(option, parts, s) {
  if (TOGGLES[option]) {
    s[TOGGLES[option]] = !s[TOGGLES[option]];
    return true;
  }
  if (STRINGS[option]) {
    if (option === 'DEADFX') {
      s[STRINGS[option]] = normalizeTrackName(parts.slice(2).join(' '), s[STRINGS[option]]);
    } else {
      s[STRINGS[option]] = normalizeYesNoOff(parts[2], s[STRINGS[option]]);
    }
    return true;
  }
  if (FLOATS[option]) {
    s[FLOATS[option]] = normalizePositiveNumber(parts[2], s[FLOATS[option]]);
    return true;
  }
  if (SHAPES[option]) {
    // Join the remaining words so two-word shapes ("Circle Border") work from chat.
    const from = s[SHAPES[option]];
    s[SHAPES[option]] = normalizeShape(parts.slice(2).join(' '), from, option === 'A1SHAPE');
    if (option === 'A1SHAPE') clearOwnSquares(from);
    return true;
  }
  if (option === 'OPACITY') {
    const pct = normalizePercent(parts[2], s.auraOpacity);
    s.auraOpacity = pct >= 1 ? pct : s.auraOpacity;
    return true;
  }
  if (HEXES[option]) {
    s[HEXES[option]] = normalizeHex6(parts[2], s[HEXES[option]]);
    return true;
  }
  return false;
}
/**
 * Executes non-mapped aura commands and indicates whether the caller should
 * return early (no menu refresh here) or continue to showMenu.
 *
 * @param {string} option - Uppercase option token.
 * @param {string[]} parts - Command parts.
 * @param {object} msg - Roll20 message object.
 * @param {object} s - HealthColors state object.
 * @returns {{handled:boolean, earlyReturn:boolean}} Command execution result.
 */
export function runAuraSpecialOption(option, parts, msg, s) {
  const handlers = {
    MENU: () => ({ handled: true, earlyReturn: false }),
    OWNER: () => ({ handled: true, earlyReturn: !setOwnerFromChat(parts) }),
    SETTINGS: () => {
      showSettingsInGameChat();
      return { handled: true, earlyReturn: true };
    },
    TINT: () => {
      s.auraTint = !s.auraTint;
      modeSwitch(s.auraTint);
      return { handled: true, earlyReturn: false };
    },
    // Turning it on or off repaints every token, so none keeps a colour from before
    ON: () => {
      s.auraColorOn = true;
      menuForceUpdate();
      return { handled: true, earlyReturn: false };
    },
    OFF: () => {
      s.auraColorOn = false;
      menuForceUpdate();
      return { handled: true, earlyReturn: false };
    },
    BAR: () => {
      if (/^[1-4]$/.test(parts[2] || '')) {
        s.auraBar = `bar${parts[2]}`;
        gmLine(rich('commands.barSet', { bar: s.auraBar }));
        menuForceUpdate();
      } else {
        gmWarning(rich('commands.barInvalid', { bar: parts[2] || '' }));
      }
      return { handled: true, earlyReturn: false };
    },
    PERC: () => {
      s.auraPercPC = normalizePercent(parts[2], s.auraPercPC);
      s.auraPerc = normalizePercent(parts[3], s.auraPerc);
      menuForceUpdate();
      return { handled: true, earlyReturn: false };
    },
    PALETTE: () => {
      const palette = normalizePalette(parts[2], undefined);
      if (palette) {
        s.colorPalette = palette;
        menuForceUpdate();
      } else {
        refuseValue('colorPalette', parts[2] || '');
      }
      return { handled: true, earlyReturn: false };
    },
    HEAL: () => {
      s.HealFX = normalizeFxSetting(parts.slice(2).join(' '), s.HealFX, 'heal', DEFAULTS.HealFX);
      warnedMissingFx.clear();
      syncDefaultFxObjects();
      return { handled: true, earlyReturn: false };
    },
    HURT: () => {
      s.HurtFX = normalizeFxSetting(parts.slice(2).join(' '), s.HurtFX, 'hurt', DEFAULTS.HurtFX);
      warnedMissingFx.clear();
      syncDefaultFxObjects();
      return { handled: true, earlyReturn: false };
    },
    LISTFX: () => {
      whisperFxList();
      return { handled: true, earlyReturn: true };
    },
    HANDOUT: () => {
      if (installHandout()) {
        const open = buildButtonGrid([button(rich('buttons.open'), handoutLink(), { tone: 'secondary' })], 1);
        gmLine(rich('commands.handoutRebuilt') + open);
      } else {
        gmWarning(rich('commands.handoutFailed'));
      }
      return { handled: true, earlyReturn: true };
    },
    RESET: () => {
      delete state.HealthColors;
      gmLine(rich('commands.stateReset'));
      checkInstall();
      clearOwnSquares(s.Aura1Shape);
      return { handled: true, earlyReturn: false };
    },
    'RESET-FX': () => {
      warnedMissingFx.clear();
      resetDefaultFxObjects();
      return { handled: true, earlyReturn: false };
    },
    'RESET-ALL': () => {
      const from = s.Aura1Shape;
      runResetAllFlow();
      clearOwnSquares(from);
      return { handled: true, earlyReturn: false };
    },
    FORCEALL: () => {
      menuForceUpdate();
      return { handled: true, earlyReturn: true };
    },
    UPDATE: () => {
      manUpdate(msg);
      return { handled: true, earlyReturn: true };
    },
    SET: () => ({ handled: true, earlyReturn: !setFromChat(parts, s) }),
  };

  const handler = handlers[option];
  return handler ? handler() : { handled: false, earlyReturn: false };
}
/** Mapped options that change how the Aura 1 health ring looks, so tokens need repainting. */
export const AURA_APPEARANCE_OPTIONS = new Set(['SIZE', 'A1SHAPE', 'OPACITY', 'LOCK']);
/** Settings `!aura set` accepts, by lower-case name, from the One-Click option names. */
function findSettingKey(word) {
  const lower = String(word || '').toLowerCase();
  return Object.keys(ONE_CLICK_NORMALIZERS).find((key) => key.toLowerCase() === lower);
}
const ON_OFF = 'on, off';
const YES_NO_OFF = 'Yes, No, Off';
/** The values a refusal offers for settings that are not plain on/off switches. */
const SETTING_VALUES = {
  auraBar: 'bar1, bar2, bar3, bar4',
  auraPercPC: '0–100',
  auraPerc: '0–100',
  GM_PCNames: YES_NO_OFF,
  PCNames: YES_NO_OFF,
  GM_NPCNames: YES_NO_OFF,
  NPCNames: YES_NO_OFF,
  AuraSize: '0, 0.35, 5…',
  Aura1Shape: AURA1_SHAPE_CHOICES.replaceAll('|', ', '),
  auraOpacity: '1–100',
  Aura1Color: '00FF00, 806600…',
  Aura2Size: '0, 0.35, 5…',
  Aura2Shape: AURA2_SHAPE_CHOICES.replaceAll('|', ', '),
  Aura2Color: '00FF00, 806600…',
  auraDeadFX: 'None, …',
  colorPalette: Object.keys(COLOR_PALETTES).join(', '),
  dsSuccessAttr: DEFAULTS.dsSuccessAttr,
  dsFailureAttr: DEFAULTS.dsFailureAttr,
};
/** Effect settings: which effect each one is. */
const FX_SETTINGS = { HealFX: 'heal', HurtFX: 'hurt' };
/**
 * Reads a value for a setting, through the same checks as the One-Click dialog.
 *
 * @param {string} key Setting.
 * @param {string} raw Value typed.
 * @returns {*} The value to store, or undefined when it is no good.
 */
function parseSetting(key, raw) {
  if (FX_SETTINGS[key]) return parseFxSetting(raw, DEFAULTS[key]);
  return ONE_CLICK_NORMALIZERS[key](raw, undefined);
}
/**
 * Tells the GM a value is no good for a setting, which is left as it was.
 *
 * @param {string} key Setting.
 * @param {string} raw Value typed.
 */
function refuseValue(key, raw) {
  if (key === 'language') {
    gmWarning(rich('commands.languageUnknown', { language: raw, codes: SUPPORTED_LOCALES.join(', ') }));
  } else if (FX_SETTINGS[key]) {
    warnUnknownFx(raw, FX_SETTINGS[key], state.HealthColors[key]);
  } else {
    refuseSetting(key, raw, SETTING_VALUES[key] || ON_OFF);
  }
}
/**
 * `!aura set <setting> <value>`: changes one setting by its One-Click option name, through
 * the same checks as the One-Click dialog. A bad value is refused and the setting kept.
 *
 * @param {string[]} parts - Command parts.
 * @param {object} s - HealthColors state object.
 * @returns {boolean} True when a setting changed and the menu should be shown.
 */
export function setFromChat(parts, s) {
  const key = findSettingKey(parts[2]);
  const raw = parts.slice(3).join(' ').trim();
  if (!parts[2] || !raw) {
    gmLine(rich('commands.setUsage', { settings: 'language, showReadyMessage' }));
    return false;
  }
  if (!key) {
    gmWarning(rich('commands.setUnknown', { setting: parts[2] }));
    return false;
  }
  const value = parseSetting(key, raw);
  if (value === undefined) {
    refuseValue(key, raw);
    return false;
  }
  const from = s[key];
  s[key] = value;
  if (key === 'Aura1Shape') clearOwnSquares(from);
  if (key === 'language') {
    gmLine(rich('commands.languageSet', { language: LOCALE_LABELS[currentLocale()] || currentLocale() }));
  } else {
    gmLine(rich('commands.setDone', { setting: key, value: String(s[key]) }));
  }
  if (key === 'auraTint') modeSwitch(s.auraTint);
  else if (key !== 'language' && key !== 'showReadyMessage') menuForceUpdate();
  return true;
}
/**
 * Finds the setting a short command such as `!aura size 3` would change, and the value
 * typed, when that value is no good. The setting is then left as it was.
 *
 * @param {string} option - Uppercase option word.
 * @param {string[]} parts - Command parts.
 * @returns {{key: string, raw: string}|null} The refused setting and value, or null.
 */
function findBadShortValue(option, parts) {
  const word = parts[2] || '';
  const rest = parts.slice(2).join(' ').trim();
  let checks = [];
  if (option === 'DEADFX') checks = [['auraDeadFX', rest, normalizeTrackName(rest, undefined)]];
  else if (STRINGS[option]) checks = [[STRINGS[option], word, normalizeYesNoOff(word, undefined)]];
  else if (FLOATS[option]) checks = [[FLOATS[option], word, normalizePositiveNumber(word, undefined)]];
  else if (HEXES[option]) checks = [[HEXES[option], word, normalizeHex6(word, undefined)]];
  else if (SHAPES[option]) checks = [[SHAPES[option], rest, normalizeShape(rest, undefined, option === 'A1SHAPE')]];
  else if (option === 'OPACITY') {
    const pct = normalizePercent(word, undefined);
    checks = [['auraOpacity', word, pct >= 1 ? pct : undefined]];
  } else if (option === 'PERC') {
    checks = [
      ['auraPercPC', word, normalizePercent(word, undefined)],
      ['auraPerc', parts[3] || '', normalizePercent(parts[3], undefined)],
    ];
  }
  const bad = checks.find(([, , value]) => value === undefined);
  return bad ? { key: bad[0], raw: bad[1] } : null;
}
/**
 * Splits a chat message into `!aura` command parts, or returns null when it is not one.
 *
 * @param {object} msg - Roll20 chat message object.
 * @returns {string[]|null} Parts, or null.
 */
function parseCommand(msg) {
  if (msg.type !== 'api') return null;
  const parts = String(msg.content || '')
    .trim()
    .split(/\s+/);
  return parts[0].toLowerCase() === COMMAND ? parts : null;
}
/** Options that only show something, so they do not announce a token update. */
const QUIET_OPTIONS = new Set(['MENU', 'LISTFX', 'HANDOUT', 'UPDATE', 'SETTINGS', 'SET', 'OWNER']);
/**
 * Runs one GM `!aura` option and re-shows the menu when a setting changed. A bad value
 * is refused, as `!aura set` does, and nothing changes.
 *
 * @param {string} option - Uppercase option word.
 * @param {string[]} parts - Command parts.
 * @param {object} msg - Roll20 chat message object.
 */
function runOption(option, parts, msg) {
  const bad = findBadShortValue(option, parts);
  if (bad) {
    refuseValue(bad.key, bad.raw);
    return;
  }
  if (!QUIET_OPTIONS.has(option)) gmLine(rich('commands.updating'));
  const s = state.HealthColors;
  if (applyMappedAuraOption(option, parts, s)) {
    // Aura 1 appearance settings are applied to tokens, so repaint them straight away.
    if (AURA_APPEARANCE_OPTIONS.has(option) && !s.auraTint) menuForceUpdate();
  } else if (runAuraSpecialOption(option, parts, msg, s).earlyReturn) {
    return;
  }
  // Keep the handout's "Current settings" table in step with the change just made.
  if (option !== 'MENU') installHandout();
  showMenu();
}
/**
 * Handles `!aura` chat commands. GM only: other players are told so. Each option changes
 * a setting (then the menu is shown again), shows something, or runs a tool. Use
 * `!aura settings` to post a read-only copy of the settings to game chat.
 *
 * @param {object} msg - Roll20 chat message object.
 */
export function handleInput(msg) {
  const parts = parseCommand(msg);
  if (!parts) return;
  if (!playerIsGM(msg.playerid)) {
    playerError(msg.playerid, msg.who, rich('commands.notGm'));
    return;
  }
  const option = (parts[1] || 'MENU').toUpperCase();
  if (option === 'DEATHSAVES') {
    if (handleDeathSaves(msg, parts)) {
      installHandout();
      showMenu();
    }
    return;
  }
  if (!isKnownAuraOption(option)) {
    gmWarning(rich('commands.unknown', { option: parts[1] }));
    return;
  }
  runOption(option, parts, msg);
}
