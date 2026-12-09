import { gmWhisper, makeBtn } from './chat.js';
import { COMMAND, SCRIPT_NAME } from './constants.js';
import { handleDeathSaves } from './deathsaves.js';
import { DEFAULTS } from './defaults.js';
import {
  normalizeFxSetting,
  resetDefaultFxObjects,
  syncDefaultFxObjects,
  warnedMissingFx,
  whisperFxList,
} from './fx.js';
import { handoutLink, installHandout } from './handout.js';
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
import { setOwnerFromChat } from './owners.js';
import { manUpdate, menuForceUpdate, modeSwitch } from './refresh.js';
import { normalizeShape } from './shapes.js';
import { escapeForChat } from './utils.js';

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
    s[SHAPES[option]] = normalizeShape(parts.slice(2).join(' '), s[SHAPES[option]], option === 'A1SHAPE');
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
    ON: () => {
      s.auraColorOn = true;
      return { handled: true, earlyReturn: false };
    },
    OFF: () => {
      s.auraColorOn = false;
      return { handled: true, earlyReturn: false };
    },
    BAR: () => {
      if (/^[1-4]$/.test(parts[2] || '')) {
        s.auraBar = `bar${parts[2]}`;
        gmWhisper(`Health bar set to ${s.auraBar}. Forcing sync...`);
        menuForceUpdate();
      } else {
        gmWhisper(
          `Invalid bar "${escapeForChat(parts[2] || '')}". Use !aura bar 1, 2, 3 or 4 (bar 4 needs Maximum Token Bubbles/Bars set to 4).`,
        );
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
      s.colorPalette = normalizePalette(parts[2], s.colorPalette);
      menuForceUpdate();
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
      const handout = installHandout();
      gmWhisper(
        handout
          ? `Help handout rebuilt: ${makeBtn('Open', handoutLink(), 'width:auto;padding-left:6px;padding-right:6px')}`
          : 'Could not create the help handout. See the API console.',
      );
      return { handled: true, earlyReturn: true };
    },
    RESET: () => {
      delete state.HealthColors;
      gmWhisper('STATE RESET');
      checkInstall();
      return { handled: true, earlyReturn: false };
    },
    'RESET-FX': () => {
      warnedMissingFx.clear();
      resetDefaultFxObjects();
      return { handled: true, earlyReturn: false };
    },
    'RESET-ALL': () => {
      runResetAllFlow();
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
  };

  const handler = handlers[option];
  return handler ? handler() : { handled: false, earlyReturn: false };
}
/** Mapped options that change how the Aura 1 health ring looks, so tokens need repainting. */
export const AURA_APPEARANCE_OPTIONS = new Set(['SIZE', 'A1SHAPE', 'OPACITY', 'LOCK']);
/**
 * Processes incoming Roll20 chat messages to handle !aura commands.
 * GM-only: non-GMs receive an access-denied whisper.
 * Routes each subcommand (ON/OFF, BAR, TINT, PERC, PC, NPC, HEAL, HURT, LISTFX, HANDOUT, etc.)
 * to the appropriate state mutation then refreshes the menu. BAR validates 1–4,
 * whispers confirmation, and triggers immediate full sync. PALETTE also
 * triggers immediate full sync so existing tokens update right away.
 * When a setting changes, re-whispers the interactive menu to the GM.
 * Use `!aura settings` to post a read-only settings snapshot to public game chat.
 *
 * @param {object} msg - Roll20 chat message object.
 */
export function handleInput(msg) {
  if (msg.type !== 'api') return;
  const parts = String(msg.content || '')
    .trim()
    .split(/\s+/);
  if (parts[0].toLowerCase() !== COMMAND) return;

  const option = (parts[1] || 'MENU').toUpperCase();

  if (!playerIsGM(msg.playerid)) {
    const player = getObj('player', msg.playerid);
    const name = String(player?.get('displayname') || msg.who || '')
      .replace(/ \(GM\)$/, '')
      .replaceAll('"', '');
    sendChat(SCRIPT_NAME, `/w "${name}" you must be a GM to use this command!`, null, { noarchive: true });
    return;
  }

  if (option !== 'DEATHSAVES' && !isKnownAuraOption(option)) {
    gmWhisper(`Unknown option "${escapeForChat(parts[1])}". Type <strong>${COMMAND}</strong> for the menu.`);
    return;
  }

  if (option === 'DEATHSAVES') {
    if (handleDeathSaves(msg, parts)) {
      installHandout();
      showMenu();
    }
    return;
  }

  if (!['MENU', 'LISTFX', 'HANDOUT', 'UPDATE', 'SETTINGS'].includes(option)) gmWhisper('UPDATING TOKENS...');

  const s = state.HealthColors;
  if (applyMappedAuraOption(option, parts, s)) {
    // Aura 1 appearance settings are applied to tokens, so repaint them straight away.
    if (AURA_APPEARANCE_OPTIONS.has(option) && !s.auraTint) menuForceUpdate();
  } else {
    const result = runAuraSpecialOption(option, parts, msg, s);
    if (result.earlyReturn) return;
  }

  // Keep the handout's "Current settings" table in step with the change just made.
  if (option !== 'MENU') installHandout();
  showMenu();
}
