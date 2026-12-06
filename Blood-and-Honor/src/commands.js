// Chat commands: !blood and its subcommands.

import { whisper, whisperError } from './chat.js';
import {
  AMOUNT_FIELDS,
  AMOUNT_NAMES,
  API_PLAYER_ID,
  COMMAND,
  DEFAULT_SETTINGS,
  HANDOUT_DECK_NAME,
  HANDOUT_HELP_NAME,
  IMAGE_SLOTS,
  MAX_LEVELS,
} from './constants.js';
import { clearBlood, enforceCap, resurface, sweepLifetime, undoLast } from './decals.js';
import { t } from './i18n.js';
import { addExtraImage, removeExtraImage, resetImages } from './images.js';
import { installHandouts } from './journals.js';
import {
  colourLabel,
  describeValue,
  pageOf,
  showAmounts,
  showHelp,
  showImages,
  showLevels,
  showMenu,
  showSettings,
  showStatus,
} from './menu.js';
import { ruleKey } from './rules.js';
import {
  checkAmount,
  checkLevel,
  cleanLevels,
  defaultAmounts,
  defaultLevels,
  getLang,
  getSettings,
  getState,
  setImage,
  setPageOff,
  setRule,
  setSetting,
} from './state.js';
import { poolAt, spatterAt, trailAlong } from './triggers.js';
import { escapeForChat, isToken, parseBoolean, parseColour, toNumber, toText } from './utils.js';

/**
 * Splits a command line into words, keeping --flags apart.
 *
 * @param {string} content Message text.
 * @returns {{command: string, words: string[], flags: Record<string, string|true>}} Parts.
 */
export function parseCommand(content) {
  const parts = toText(content).split(/\s+/);
  const command = (parts.shift() || '').toLowerCase();
  const words = [];
  const flags = {};
  for (let i = 0; i < parts.length; i += 1) {
    const p = parts[i];
    if (p.startsWith('--')) {
      const name = p.slice(2).toLowerCase();
      if (name === 'ids' && parts[i + 1] && !parts[i + 1].startsWith('--')) {
        flags.ids = parts[i + 1];
        i += 1;
      } else {
        flags[name] = true;
      }
    } else if (p) {
      words.push(p);
    }
  }
  return { command, words, flags };
}

/**
 * Returns the graphics a command works on: --ids, else the selection.
 *
 * @param {object} msg Chat message.
 * @param {object} flags Parsed flags.
 * @returns {object[]} Roll20 graphics.
 */
function targets(msg, flags) {
  if (typeof flags.ids === 'string') {
    return flags.ids
      .split(',')
      .map((id) => getObj('graphic', id.trim()))
      .filter(Boolean);
  }
  return (msg.selected || [])
    .filter((s) => s._type === 'graphic')
    .map((s) => getObj('graphic', s._id))
    .filter(Boolean);
}

/**
 * Names the characters (or tokens) a rule was set for.
 *
 * @param {object[]} tokens Roll20 graphics.
 * @param {string} lang Locale.
 * @returns {string} Names, separated by commas.
 */
function ruleNames(tokens, lang) {
  const names = new Set();
  for (const token of tokens) {
    const character = getObj('character', toText(token.get('represents')));
    names.add(
      toText(character ? character.get('name') : token.get('name')) || t('status.unnamed', lang)
    );
  }
  return [...names].join(', ');
}

/**
 * Handles `!blood level …`.
 *
 * @param {string[]} words Words after "level".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Whether it worked, and what to say.
 */
function changeLevels(words, lang) {
  const s = getState();
  const sub = toText(words[0]).toLowerCase();
  const fail = (key, vars) => ({ ok: false, text: t(key, lang, vars) });
  if (sub === 'reset') {
    s.levels = defaultLevels();
    return { ok: true, text: t('messages.levelsReset', lang) };
  }
  if (sub === 'add') {
    if (s.levels.length >= MAX_LEVELS) {
      return fail('errors.levelsFull', { max: MAX_LEVELS });
    }
    const lowest = s.levels.at(-1);
    const level = checkLevel(
      words[1] ?? Math.max(1, Math.floor(lowest.percent / 2)),
      words[2] ?? 'heavy'
    );
    if (!level) {
      return fail('errors.badLevel');
    }
    if (s.levels.some((l) => l.percent === level.percent)) {
      return fail('errors.levelExists', { percent: level.percent });
    }
    s.levels = cleanLevels([...s.levels, level]);
    return {
      ok: true,
      text: t('messages.levelAdded', lang, {
        percent: level.percent,
        amount: t(`amounts.${level.amount}`, lang),
      }),
    };
  }
  if (sub === 'remove') {
    const n = toNumber(words[1]);
    if (!Number.isInteger(n) || n < 1 || n > s.levels.length) {
      return fail('errors.noSuchLevel', { n: toText(words[1]) });
    }
    if (s.levels.length === 1) {
      return fail('errors.lastLevel');
    }
    s.levels.splice(n - 1, 1);
    return { ok: true, text: t('messages.levelRemoved', lang, { n }) };
  }
  const n = toNumber(sub);
  if (!Number.isInteger(n) || n < 1 || n > s.levels.length) {
    return fail('errors.noSuchLevel', { n: sub });
  }
  const level = checkLevel(words[1], words[2]);
  if (!level) {
    return fail('errors.badLevel');
  }
  if (s.levels.some((l, i) => i !== n - 1 && l.percent === level.percent)) {
    return fail('errors.levelExists', { percent: level.percent });
  }
  s.levels[n - 1] = level;
  s.levels = cleanLevels(s.levels);
  return {
    ok: true,
    text: t('messages.levelSet', lang, {
      percent: level.percent,
      amount: t(`amounts.${level.amount}`, lang),
    }),
  };
}

/**
 * Handles `!blood amount …`.
 *
 * @param {string[]} words Words after "amount".
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}} Whether it worked, and what to say.
 */
function changeAmounts(words, lang) {
  const s = getState();
  const name = toText(words[0]).toLowerCase();
  if (name === 'reset') {
    s.amounts = defaultAmounts();
    return { ok: true, text: t('messages.amountsReset', lang) };
  }
  if (!AMOUNT_NAMES.includes(name)) {
    return { ok: false, text: t('errors.badAmountName', lang, { name: toText(words[0]) }) };
  }
  const field = toText(words[1]).toLowerCase();
  // One field (`amount light size 75`), or all five in order.
  const proposed = AMOUNT_FIELDS.includes(field)
    ? { ...s.amounts[name], [field]: words[2] }
    : Object.fromEntries(AMOUNT_FIELDS.map((f, i) => [f, words[i + 1]]));
  const amount = checkAmount(proposed);
  if (!amount) {
    return { ok: false, text: t('errors.badAmount', lang) };
  }
  s.amounts[name] = amount;
  return {
    ok: true,
    text: t('messages.amountSet', lang, { name: t(`amounts.${name}`, lang), ...amount }),
  };
}

/**
 * Handles `!blood image …`.
 *
 * @param {string[]} words Words after "image".
 * @param {object[]} selected Selected graphics.
 * @param {string} lang Locale.
 * @returns {{ok: boolean, text: string}|null} What to say; null when only the card is wanted.
 */
function changeImages(words, selected, lang) {
  const sub = toText(words[0]).toLowerCase();
  const fail = (key, vars) => ({ ok: false, text: t(key, lang, vars) });
  const notices = getState().notices;
  if (sub === '' || sub === 'list') {
    return null;
  }
  if (sub === 'reset') {
    resetImages();
    notices.noImages = false;
    return { ok: true, text: t('messages.imagesReset', lang) };
  }
  if (sub === 'set') {
    const slot = toText(words[1]).toLowerCase();
    if (!IMAGE_SLOTS.includes(slot)) {
      return fail('errors.badSlot', { slot: toText(words[1]) });
    }
    // No address: take the image of the selected graphic.
    let value = toText(words[2]);
    if (!value) {
      if (selected.length !== 1) {
        return fail('errors.selectOneImage');
      }
      value = toText(selected[0].get('imgsrc'));
    }
    if (!setImage(slot, value)) {
      return fail('errors.badAddress');
    }
    notices.noImages = false;
    const key = { default: 'imageDefault', off: 'imageOff' }[value.toLowerCase()] || 'imageSet';
    return { ok: true, text: t(`messages.${key}`, lang, { slot }) };
  }
  const kind = toText(words[1]).toLowerCase();
  if (sub === 'add') {
    if (kind !== 'spatter' && kind !== 'pool') {
      return fail('errors.badKind');
    }
    const addresses = words[2] ? [words[2]] : selected.map((g) => g.get('imgsrc'));
    if (!addresses.length) {
      return fail('errors.selectImages');
    }
    const results = addresses.map((a) => addExtraImage(kind, a));
    const added = results.filter((r) => r === 'added').length;
    if (!added) {
      const why = results.includes('bad')
        ? 'errors.badAddress'
        : results.includes('full')
          ? 'errors.imagesFull'
          : 'errors.imageDuplicate';
      return fail(why);
    }
    notices.noImages = false;
    return { ok: true, text: t('messages.imagesAdded', lang, { count: added }) };
  }
  if (sub === 'remove') {
    if (kind !== 'spatter' && kind !== 'pool') {
      return fail('errors.badKind');
    }
    if (!removeExtraImage(kind, toNumber(words[2]))) {
      return fail('errors.noSuchImage', { n: toText(words[2]) });
    }
    return { ok: true, text: t('messages.imageRemoved', lang) };
  }
  return fail('errors.unknownCommand', { command: `image ${sub}` });
}

/**
 * Changes a setting from chat.
 *
 * @param {string} rawKey Setting name as typed.
 * @param {string} rawValue Value as typed.
 * @returns {{ok: boolean, text: string, key?: string}} Whether it worked, and what to say.
 */
function changeSetting(rawKey, rawValue) {
  const lang = getLang();
  const key = Object.keys(DEFAULT_SETTINGS).find(
    (k) => k.toLowerCase() === toText(rawKey).toLowerCase()
  );
  if (!key) {
    return { ok: false, text: t('errors.unknownSetting', lang, { setting: rawKey }) };
  }
  if (!setSetting(key, rawValue)) {
    return {
      ok: false,
      text: t('errors.settingRejected', lang, { setting: key, value: rawValue }),
    };
  }
  const newLang = getLang();
  return {
    ok: true,
    key,
    text: t('messages.settingChanged', newLang, {
      setting: t(`settings.${key}`, newLang),
      value: describeValue(key, getSettings()[key], newLang),
    }),
  };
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
  const { command, words, flags } = parseCommand(msg.content);
  if (command !== COMMAND) {
    return;
  }
  const sub = (words.shift() || 'menu').toLowerCase();
  const playerId = msg.playerid;
  const lang = getLang();
  const fromMod = playerId === API_PLAYER_ID;
  const gm = fromMod || playerIsGM(playerId);
  // Replies to another Mod go to the GM.
  const replyTo = fromMod ? null : playerId;
  // The title is looked up when the reply is sent, so a change of language
  // shows in the reply to it.
  const say = (text, title = 'titles.menu') =>
    whisper(replyTo, t(title, getLang()), escapeForChat(text));
  const fail = (text) => whisperError(replyTo, text, t('errors.hint', lang));

  if (!gm) {
    // Players may only clear the page they are on, and only when the GM allows it.
    const scope = toText(words[0]).toLowerCase();
    if (sub === 'clear' && getSettings().playersClear && (scope === '' || scope === 'page')) {
      const n = clearBlood({ pageId: pageOf(playerId) });
      say(t('messages.cleared', lang, { count: n }));
      return;
    }
    whisperError(playerId, t('errors.gmOnly', lang));
    return;
  }

  const selected = targets(msg, flags);
  const tokens = selected.filter(isToken);
  const needTokens = () => {
    if (!tokens.length) {
      fail(t('errors.noTokens', lang));
      return false;
    }
    return true;
  };
  const pageId = fromMod ? toText(Campaign().get('playerpageid')) : pageOf(playerId);
  // Shows a result: the card again when the button came from one, else a line.
  const report = (result, card, title) => {
    if (!result.ok) {
      fail(result.text);
    } else if (flags.menu && replyTo) {
      card(playerId);
    } else {
      say(result.text, title);
    }
  };

  switch (sub) {
    case 'menu':
      showMenu(playerId);
      return;
    case 'help':
      showHelp(replyTo);
      return;
    case 'status':
      showStatus(replyTo);
      return;
    case 'on':
    case 'off':
      getSettings().enabled = sub === 'on';
      if (!fromMod) {
        showMenu(playerId);
      }
      return;
    case 'page': {
      const on = parseBoolean(words[0]);
      if (on === null) {
        fail(t('errors.onOrOff', lang));
        return;
      }
      setPageOff(pageId, !on);
      if (!fromMod) {
        showMenu(playerId);
      }
      return;
    }
    case 'clear': {
      const scope = toText(words[0]).toLowerCase() || 'page';
      const sweep = flags.sweep === true;
      let n;
      if (scope === 'none') {
        return;
      } else if (scope === 'page') {
        n = clearBlood({ pageId, sweep });
      } else if (scope === 'all') {
        n = clearBlood({ all: true, sweep });
      } else if (scope === 'selected') {
        if (!needTokens()) {
          return;
        }
        n = tokens.reduce((sum, tok) => sum + clearBlood({ tokenId: tok.id, sweep }), 0);
      } else {
        fail(t('errors.badScope', lang));
        return;
      }
      say(t('messages.cleared', lang, { count: n }));
      return;
    }
    case 'undo': {
      const n = undoLast();
      say(t(n ? 'messages.undone' : 'messages.nothingToUndo', lang, { count: n }));
      return;
    }
    case 'front': {
      const n = resurface(pageId, true);
      say(t('messages.front', lang, { count: n }));
      return;
    }
    case 'spatter': {
      if (!needTokens()) {
        return;
      }
      const name = toText(words[0]).toLowerCase() || 'moderate';
      if (!AMOUNT_NAMES.includes(name)) {
        fail(t('errors.badAmountName', lang, { name: words[0] }));
        return;
      }
      const size = getState().amounts[name].size;
      tokens.forEach((tok) => spatterAt(tok, { size }));
      return;
    }
    case 'pool':
      if (needTokens()) {
        tokens.forEach((tok) => poolAt(tok));
      }
      return;
    case 'trail':
      if (needTokens()) {
        tokens.forEach((tok) => trailAlong(tok));
      }
      return;
    case 'set': {
      const what = toText(words[0]).toLowerCase();
      if (!['colour', 'color', 'bleed', 'clear'].includes(what)) {
        fail(t('errors.badSet', lang));
        return;
      }
      if (!needTokens()) {
        return;
      }
      const names = ruleNames(tokens, lang);
      if (what === 'clear') {
        tokens.forEach((tok) => setRule(ruleKey(tok), { bleed: null, colour: null }));
        say(t('messages.ruleCleared', lang, { names }));
        return;
      }
      if (what === 'bleed') {
        const on = parseBoolean(words[1]);
        if (on === null) {
          fail(t('errors.onOrOff', lang));
          return;
        }
        tokens.forEach((tok) => setRule(ruleKey(tok), { bleed: on }));
        say(t(on ? 'messages.bleedOn' : 'messages.bleedOff', lang, { names }));
        return;
      }
      const raw = toText(words[1]).toLowerCase();
      const colour = raw === 'default' ? null : parseColour(raw);
      if (raw !== 'default' && !colour) {
        fail(t('errors.badColour', lang, { colour: toText(words[1]) }));
        return;
      }
      tokens.forEach((tok) => setRule(ruleKey(tok), { colour }));
      say(
        colour
          ? t('messages.colourSet', lang, { names, colour: colourLabel(colour, lang) })
          : t('messages.colourDefault', lang, { names })
      );
      return;
    }
    case 'level':
    case 'levels':
      if (!words.length) {
        showLevels(playerId);
        return;
      }
      report(changeLevels(words, lang), showLevels, 'titles.levels');
      return;
    case 'amount':
    case 'amounts':
      if (!words.length) {
        showAmounts(playerId);
        return;
      }
      report(changeAmounts(words, lang), showAmounts, 'titles.amounts');
      return;
    case 'image':
    case 'images': {
      const result = changeImages(words, selected, lang);
      if (!result) {
        showImages(playerId);
        return;
      }
      report(result, showImages, 'titles.images');
      return;
    }
    case 'config':
    case 'settings': {
      const key = toText(words[0]).toLowerCase();
      if (!key) {
        showSettings(playerId);
        return;
      }
      if (key === 'none') {
        return;
      }
      if (key === 'reset') {
        getState().settings = { ...DEFAULT_SETTINGS, language: getSettings().language };
        report({ ok: true, text: t('messages.resetDone', lang) }, showSettings, 'titles.settings');
        return;
      }
      const result = changeSetting(words[0], words.slice(1).join(' '));
      if (result.ok && result.key === 'language') {
        installHandouts();
      }
      if (result.ok && result.key === 'pageCap') {
        Object.keys(getState().decals).forEach((id) => enforceCap(id));
      }
      if (result.ok && result.key === 'lifetime') {
        sweepLifetime();
      }
      report(result, showSettings, 'titles.settings');
      return;
    }
    case 'journal':
    case 'handouts':
      installHandouts();
      say(t('messages.journalRebuilt', lang, { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }));
      return;
    default:
      fail(t('errors.unknownCommand', lang, { command: sub }));
  }
}
