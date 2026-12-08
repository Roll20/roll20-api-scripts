// Importing statblocks: from tokens' GM notes, from a handout, and rebuilding
// a journal from its edited statblock (--update). Several tokens are done one
// at a time, and one bad statblock does not stop the rest.

import {
  createCharacter,
  fillCharacter,
  hitPointsFor,
  isCreatureGenCharacter,
  statblockHtml,
} from './build/character.js';
import { loadProfile } from './build/profiles.js';
import { TEMPLATES } from './build/templates.js';
import { setUpToken } from './build/token.js';
import { buildCard, buildDivider, whisperError, whisperTarget } from './chat.js';
import { noteLine } from './cards.js';
import { COLOR_OFF, COLOR_ON, QUEUE_GAP_MS, SCRIPT_NAME } from './constants.js';
import { toLines } from './input.js';
import { t } from './i18n.js';
import { parseStatblock } from './parse/index.js';
import { getLang, getSettings } from './state.js';
import { escapeHtml, readField, toText } from './utils.js';

// A library image Roll20 lets a Mod use as an avatar.
const LIBRARY_IMAGE = /^https:\/\/(?:s3\.amazonaws\.com\/)?files\.d20\.io\/images\//i;

/**
 * Waits a moment, so a long batch gives the sandbox room.
 *
 * @param {number} ms Milliseconds.
 * @returns {Promise<void>}
 */
function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs a task for each item, one at a time, catching each failure.
 *
 * @param {object[]} items Items.
 * @param {(item: object) => Promise<object>} task Task; returns a result line.
 * @returns {Promise<object[]>} Results: {ok, ...} for each item.
 */
export async function runQueue(items, task) {
  const results = [];
  for (const item of items) {
    try {
      results.push(await task(item));
    } catch (e) {
      log(`${SCRIPT_NAME}: import failed: ${e?.stack || e}`);
      results.push({
        ok: false,
        label: toText(item?.get?.('name')),
        error: String(e?.message || e),
      });
    }
    if (items.length > 1) {
      await pause(QUEUE_GAP_MS);
    }
  }
  return results;
}

/**
 * Turns a parser warning into text.
 *
 * @param {{key: string, vars: object}} warning Warning.
 * @param {string} lang Locale.
 * @returns {string} Text.
 */
function warningText(warning, lang) {
  return t(warning.key, lang, warning.vars || {});
}

/**
 * Parses statblock text, refusing text with no creature in it.
 *
 * @param {string} raw Statblock text as stored (escaped, HTML or plain).
 * @returns {{creature: object|null, lines: string[]}} The creature (null when there is none) and its lines.
 */
export function readStatblock(raw) {
  const lines = toLines(raw);
  if (!lines.length) {
    return { creature: null, lines };
  }
  const creature = parseStatblock(raw);
  // A name alone is not a statblock: it needs hit points, an AC or a CR too.
  const noName = creature.warnings.some((w) => w.key === 'warnings.noName');
  const empty = creature.hp.hp === null && creature.ac.ac === null && !creature.cr;
  return { creature: noName || empty ? null : creature, lines };
}

/**
 * Makes a journal from one token's GM notes and sets the token up.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} options {name, playerId, profile, lang}.
 * @returns {Promise<object>} Result.
 */
async function importToken(token, options) {
  const { creature, lines } = readStatblock(token.get('gmnotes'));
  const label = toText(token.get('name')) || t('messages.unnamedToken', options.lang);
  if (!creature) {
    return { ok: false, label, error: t('errors.noStatblock', options.lang) };
  }
  return makeCreature(creature, lines, options, token);
}

/**
 * Makes a journal from a parsed creature, and sets a token up when one is given.
 *
 * @param {object} creature Parsed creature.
 * @param {string[]} lines Statblock lines.
 * @param {object} options {name, playerId, profile, lang}.
 * @param {object} [token] Roll20 graphic.
 * @returns {object} Result.
 */
function makeCreature(creature, lines, options, token) {
  const settings = getSettings();
  const hp = hitPointsFor(creature, settings);
  const img = token ? toText(token.get('imgsrc')) : '';
  const character = createCharacter(creature, lines, {
    name: options.name,
    playerId: options.playerId,
    avatar: LIBRARY_IMAGE.test(img) ? img : '',
    hp,
    lang: options.lang,
    profile: options.profile,
  });
  if (token) {
    setUpToken(token, { ...creature, name: character.get('name') }, settings, {
      charId: character.id,
      hp,
    });
    if (options.playerId) {
      token.set('controlledby', options.playerId);
    }
    if (settings.defaultToken && typeof setDefaultTokenForCharacter === 'function') {
      setDefaultTokenForCharacter(character, token);
    }
  }
  return {
    ok: true,
    label: character.get('name'),
    charId: character.id,
    warnings: creature.warnings,
  };
}

/**
 * Rebuilds a token's journal from the statblock in the journal's GM notes
 * (or, for a 1.32 journal without one, the token's). The journal keeps its
 * ID, name, links and the abilities the GM added; the token keeps its
 * current hit points.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} options {profile, lang}.
 * @returns {Promise<object>} Result.
 */
async function updateToken(token, options) {
  const label = toText(token.get('name')) || t('messages.unnamedToken', options.lang);
  const character = getObj('character', toText(token.get('represents')));
  if (!character) {
    return { ok: false, label, error: t('errors.notLinked', options.lang) };
  }
  if (!isCreatureGenCharacter(character.id)) {
    return { ok: false, label, error: t('errors.notCreatureGen', options.lang) };
  }
  let read = readStatblock(await readField(character, 'gmnotes'));
  if (!read.creature) {
    read = readStatblock(token.get('gmnotes'));
    if (read.creature) {
      character.set('gmnotes', statblockHtml(read.lines));
    }
  }
  if (!read.creature) {
    return { ok: false, label, error: t('errors.noStatblock', options.lang) };
  }
  const creature = { ...read.creature, name: character.get('name') };
  const settings = getSettings();
  const hp = creature.hp.hp;
  fillCharacter(character, creature, { hp, lang: options.lang, profile: options.profile });
  const bar = settings.hpBar === 'none' ? null : `bar${settings.hpBar}_value`;
  // A wounded token keeps its hit points; one at full health stays at full.
  const before = bar ? Number(token.get(bar)) : NaN;
  const beforeMax = bar ? Number(token.get(bar.replace('_value', '_max'))) : NaN;
  const wasFull = Number.isFinite(beforeMax) && before >= beforeMax;
  setUpToken(token, creature, settings, { charId: character.id, hp });
  if (
    bar &&
    !wasFull &&
    Number.isFinite(before) &&
    typeof hp === 'number' &&
    before <= hp &&
    toText(token.get(bar)) !== ''
  ) {
    token.set(bar, before);
  }
  return {
    ok: true,
    label: character.get('name'),
    charId: character.id,
    warnings: creature.warnings,
    updated: true,
  };
}

/**
 * Sends the summary of a batch to the player who asked.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {object[]} results Results.
 * @param {string} lang Locale.
 * @param {string[]} [notes] Notes shown first.
 * @returns {void}
 */
function report(playerId, results, lang, notes = []) {
  const body = notes.map(noteLine);
  for (const r of results) {
    if (r.ok) {
      const link = `<a href="http://journal.roll20.net/character/${escapeHtml(r.charId)}" style="color:${COLOR_ON}">${escapeHtml(r.label)}</a>`;
      body.push(
        `<div>✔ ${link}${r.updated ? ` ${escapeHtml(t('messages.updated', lang))}` : ''}</div>`
      );
      for (const w of r.warnings || []) {
        body.push(noteLine(warningText(w, lang)));
      }
    } else {
      body.push(
        `<div style="color:${COLOR_OFF}">✘ ${escapeHtml(r.label)}: ${escapeHtml(r.error)}</div>`
      );
    }
  }
  const made = results.filter((r) => r.ok).length;
  body.push(buildDivider());
  body.push(noteLine(t('messages.importSummary', lang, { made, failed: results.length - made })));
  const target = whisperTarget(playerId);
  sendChat(
    SCRIPT_NAME,
    `/w ${target} ${buildCard(t('titles.import', lang), body.join(''))}`,
    null,
    { noarchive: true }
  );
}

/**
 * Loads the chosen sheet profile, warning when its handout is missing or has
 * lines it cannot read.
 *
 * @param {string} playerId Roll20 player ID.
 * @param {string} lang Locale.
 * @returns {Promise<{map: object[], notes: string[]}>} Mapping and notes for the report.
 */
async function profileFor(playerId, lang) {
  const name = getSettings().profile;
  const profile = await loadProfile(name);
  const notes = [];
  if (profile.missing) {
    notes.push(t('warnings.profileMissing', lang, { name }));
  }
  if (profile.unknown.length) {
    notes.push(
      t('warnings.profileLines', lang, { name, lines: profile.unknown.slice(0, 5).join('; ') })
    );
  }
  const sheet = TEMPLATES[name] || TEMPLATES[profile.extends];
  if (sheet?.note) {
    notes.push(t(`warnings.${sheet.note}`, lang));
  }
  return { map: profile.map, notes };
}

/**
 * Imports the statblocks in the given tokens' GM notes.
 *
 * @param {string} playerId Roll20 player ID of who asked.
 * @param {object[]} tokens Roll20 graphics.
 * @param {{name?: string, playerId?: string}} options Name for the creature, and the player it is for.
 * @returns {Promise<object[]>} Results.
 */
export async function importTokens(playerId, tokens, options = {}) {
  const lang = getLang();
  const profile = await profileFor(playerId, lang);
  const results = await runQueue(tokens, (token) =>
    importToken(token, { ...options, profile: profile.map, lang })
  );
  report(playerId, results, lang, profile.notes);
  return results;
}

/**
 * Rebuilds the journals of the given tokens.
 *
 * @param {string} playerId Roll20 player ID of who asked.
 * @param {object[]} tokens Roll20 graphics.
 * @returns {Promise<object[]>} Results.
 */
export async function updateTokens(playerId, tokens) {
  const lang = getLang();
  const profile = await profileFor(playerId, lang);
  const results = await runQueue(tokens, (token) =>
    updateToken(token, { profile: profile.map, lang })
  );
  report(playerId, results, lang, profile.notes);
  return results;
}

/**
 * Imports the statblock in a handout. When one token is selected it is set
 * up for the creature too.
 *
 * @param {string} playerId Roll20 player ID of who asked.
 * @param {string} handoutName Handout name (without regard to case).
 * @param {object[]} tokens Selected tokens.
 * @param {{name?: string, playerId?: string}} options Name for the creature, and the player it is for.
 * @returns {Promise<object[]>} Results.
 */
export async function importHandout(playerId, handoutName, tokens, options = {}) {
  const lang = getLang();
  const wanted = toText(handoutName).toLowerCase();
  const handout = findObjs({ _type: 'handout' }).find(
    (h) => toText(h.get('name')).toLowerCase() === wanted
  );
  if (!handout) {
    whisperError(playerId, t('errors.noHandout', lang, { name: handoutName }));
    return [];
  }
  const profile = await profileFor(playerId, lang);
  const results = await runQueue([handout], async () => {
    let { creature, lines } = readStatblock(await readField(handout, 'notes'));
    if (!creature) {
      ({ creature, lines } = readStatblock(await readField(handout, 'gmnotes')));
    }
    if (!creature) {
      return { ok: false, label: handout.get('name'), error: t('errors.noStatblockHandout', lang) };
    }
    return makeCreature(
      creature,
      lines,
      { ...options, profile: profile.map, lang },
      tokens.length === 1 ? tokens[0] : null
    );
  });
  report(playerId, results, lang, profile.notes);
  return results;
}

/**
 * Sets up a token dragged from a CreatureGen journal: rolls its own hit
 * points when the Hit points setting is "roll", and fills its bars when they
 * are empty.
 *
 * @param {object} token Roll20 graphic.
 * @param {object} creature The journal's creature.
 * @returns {void}
 */
export function onCreatureTokenAdded(token, creature) {
  const settings = getSettings();
  if (settings.hpBar === 'none') {
    return;
  }
  const bar = `bar${settings.hpBar}`;
  const empty = toText(token.get(`${bar}_value`)) === '';
  if (settings.hitPoints !== 'roll' && !empty) {
    return;
  }
  const hp = hitPointsFor(creature, settings);
  if (typeof hp === 'number') {
    token.set({ [`${bar}_value`]: hp, [`${bar}_max`]: hp, [`${bar}_link`]: '' });
  }
}
