// Importing statblocks: from tokens' GM notes, from a handout, and rebuilding
// a journal from its edited statblock (--update). Several tokens are done one
// at a time, and one bad statblock does not stop the rest. Tokens for the
// same creature share one journal, as the shareJournals setting says.

import {
  createCharacter,
  fillCharacter,
  hitPointsFor,
  isCreatureGenCharacter,
  statblockHtml,
  storedCreature,
} from './build/character.js';
import { loadProfile } from './build/profiles.js';
import { builtInTemplate } from './build/templates.js';
import { setUpToken } from './build/token.js';
import { buildCard, buildDivider, whisperError, whisperTarget } from './chat.js';
import { noteLine } from './cards.js';
import { COLOR_FAILURE, COLOR_SUCCESS, QUEUE_GAP_MS, SCRIPT_NAME } from './constants.js';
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
 * @param {object} options {name, playerId, profile, lang, known}.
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
 * Turns statblock lines into one string, to compare two statblocks.
 *
 * @param {string[]} lines Statblock lines.
 * @returns {string} Key.
 */
function linesKey(lines) {
  return lines.join('\n');
}

/**
 * Finds the journal a new token for this creature should share, as the
 * shareJournals setting says. Only journals CreatureGen 2 made for the same
 * player, and not archived, are shared; the oldest comes first.
 *
 * @param {string} name The creature's name (or the name chosen with --name).
 * @param {string[]} lines The token's statblock lines.
 * @param {{playerId?: string, mode: string, known?: Map<string, string>}} options Player, setting value, and the statblocks already read in this run (journal ID to key).
 * @returns {Promise<{character: object, differs: boolean}|null>} The journal, and whether its statblock differs from the token's; null for a new journal.
 */
export async function findSharedJournal(name, lines, options) {
  if (options.mode === 'never') {
    return null;
  }
  const wanted = toText(name).trim().toLowerCase();
  if (!wanted) {
    return null;
  }
  const player = toText(options.playerId);
  const key = linesKey(lines);
  const candidates = findObjs({ _type: 'character' }).filter(
    (c) =>
      toText(c.get('name')).trim().toLowerCase() === wanted &&
      toText(c.get('controlledby')) === player &&
      !c.get('archived') &&
      isCreatureGenCharacter(c.id) &&
      storedCreature(c.id)
  );
  for (const character of candidates) {
    let theirs = options.known?.get(character.id);
    if (theirs === undefined) {
      theirs = linesKey(readStatblock(await readField(character, 'gmnotes')).lines);
      options.known?.set(character.id, theirs);
    }
    const differs = theirs !== key;
    if (options.mode === 'name' || !differs) {
      return { character, differs };
    }
  }
  return null;
}

/**
 * Sets a token up for a journal it shares: from the journal's creature, with
 * its own hit points. The journal and its default token are left alone.
 *
 * @param {object} character Roll20 character.
 * @param {object} token Roll20 graphic, or null.
 * @param {object} settings Mod settings.
 * @param {string} [playerId] The player it is for.
 * @returns {void}
 */
function joinJournal(character, token, settings, playerId) {
  if (!token) {
    return;
  }
  const creature = { ...storedCreature(character.id), name: character.get('name') };
  setUpToken(token, creature, settings, {
    charId: character.id,
    hp: hitPointsFor(creature, settings),
  });
  if (playerId) {
    token.set('controlledby', playerId);
  }
}

/**
 * Makes a journal from a parsed creature, or finds the journal it shares,
 * and sets a token up when one is given.
 *
 * @param {object} creature Parsed creature.
 * @param {string[]} lines Statblock lines.
 * @param {object} options {name, playerId, profile, lang, known}.
 * @param {object} [token] Roll20 graphic.
 * @returns {Promise<object>} Result.
 */
async function makeCreature(creature, lines, options, token) {
  const settings = getSettings();
  const shared = await findSharedJournal(options.name || creature.name, lines, {
    playerId: options.playerId,
    mode: settings.shareJournals,
    known: options.known,
  });
  if (shared) {
    joinJournal(shared.character, token, settings, options.playerId);
    return {
      ok: true,
      label: shared.character.get('name'),
      charId: shared.character.id,
      warnings: [],
      linked: true,
      differs: shared.differs,
    };
  }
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
  options.known?.set(character.id, linesKey(lines));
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
  const before = bar ? Number(token.get(bar)) : Number.NaN;
  const beforeMax = bar ? Number(token.get(bar.replace('_value', '_max'))) : Number.NaN;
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
      const link = `<a href="http://journal.roll20.net/character/${escapeHtml(r.charId)}" style="color:${COLOR_SUCCESS}">${escapeHtml(r.label)}</a>`;
      let note = '';
      if (r.updated) {
        note = ` ${escapeHtml(t('messages.updated', lang))}`;
      } else if (r.linked) {
        note = ` ${escapeHtml(t('messages.linked', lang))}`;
      }
      body.push(`<div>✔ ${link}${note}</div>`);
      if (r.differs) {
        body.push(noteLine(t('messages.linkedDiffers', lang)));
      }
      for (const w of r.warnings || []) {
        body.push(noteLine(warningText(w, lang)));
      }
    } else {
      body.push(
        `<div style="color:${COLOR_FAILURE}">✘ ${escapeHtml(r.label)}: ${escapeHtml(r.error)}</div>`
      );
    }
  }
  const done = results.filter((r) => r.ok).length;
  const linked = results.filter((r) => r.linked).length;
  const failed = results.length - done;
  body.push(
    buildDivider(),
    noteLine(
      linked
        ? t('messages.importSummaryLinked', lang, { made: done - linked, linked, failed })
        : t('messages.importSummary', lang, { made: done, failed })
    )
  );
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
  const sheet = builtInTemplate(name) || builtInTemplate(profile.extends);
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
  const known = new Map();
  const results = await runQueue(tokens, (token) =>
    importToken(token, { ...options, profile: profile.map, lang, known })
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
      { ...options, profile: profile.map, lang, known: new Map() },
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
