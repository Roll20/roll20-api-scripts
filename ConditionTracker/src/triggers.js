// Triggers: chat commands the GM writes, run when a condition starts,
// changes or ends, with the creatures and characters filled in.
//
// They live in one GM-only handout, "Condition Tracker: Triggers", the only
// place they are kept. The GM edits it by hand or with the chat wizard
// (triggersCommands.js), which reads and rewrites the same handout. Its notes
// are read at start-up and whenever the handout changes, and the parsed
// triggers are kept in state.
//
//   [Spell: Bless]
//   start: !setattr --charid {target.char} --silent --bless_flag|1
//   end:   !setattr --charid {target.char} --silent --bless_flag|0
//
// A header names a condition in any of the Mod's languages; Spell, Ability
// and Other add ": text" to match the effect's own text, and [*] matches
// every condition. Only lines that start with "!" are sent, so a trigger can
// run API commands but never speak in chat.

import { htmlTable, whisperGms } from './chat.js';
import {
  CANONICAL_CUSTOM_TYPES,
  CONDITION_EXHAUSTION,
  SAVED_SCOPE_CHARACTER,
  SCRIPT_NAME,
  SUPPORTED_LOCALES,
  TRIGGERS_HANDOUT_NAME,
} from './constants.js';
import { customConditionNames } from './customConditions.js';
import { formatDuration } from './durations.js';
import { t, tRaw } from './i18n.js';
import { characterOf } from './records.js';
import { getAllSavedEffects } from './savedEffects.js';
import { getActiveConditions, getConfig, getTriggerState } from './state.js';
import { getSystemProfile } from './systems/index.js';
import { escapeHtml, getGmPlayerIds, getGraphicToken, normalizeKey, toText } from './utils.js';

export const TRIGGER_EVENTS = Object.freeze(['start', 'change', 'end']);
const HEADER = /^\[(.+)\]$/;
const LINE = /^(start|change|end)\s*:(.*)$/i;
const PLACEHOLDER =
  /\{(?:(?:target|source|subject)\.(?:token|char|name)|condition|text|id|reason|duration|level|previousLevel|gm)\}/g;
// Reasons that are not a real start or end: the same condition carried on.
const QUIET_REASONS = new Set(['replaced', 'reapplied']);

// ---------------------------------------------------------------------------
// Handout notes as text
// ---------------------------------------------------------------------------

/**
 * Decodes the HTML entities Roll20's editor writes.
 *
 * @param {string} text Text with entities.
 * @returns {string} Decoded text.
 */
export function decodeEntities(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return text.replaceAll(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    const lower = name.toLowerCase();
    if (Object.hasOwn(named, lower)) return named[lower];
    if (lower.startsWith('#x')) return String.fromCodePoint(Number.parseInt(lower.slice(2), 16));
    if (lower.startsWith('#')) return String.fromCodePoint(Number.parseInt(lower.slice(1), 10));
    return match;
  });
}

/**
 * Removes HTML tags, keeping the text between them. A '<' with no '>' after
 * it is text.
 *
 * @param {string} html HTML.
 * @returns {string} Text.
 */
function stripTags(html) {
  let out = '';
  let at = 0;
  while (at < html.length) {
    const open = html.indexOf('<', at);
    const close = open < 0 ? -1 : html.indexOf('>', open);
    if (close < 0) {
      out += html.slice(at);
      break;
    }
    out += html.slice(at, open);
    at = close + 1;
  }
  return out;
}

/**
 * Turns handout notes (HTML) into lines of plain text.
 *
 * @param {string} html Handout notes.
 * @returns {string[]} Lines.
 */
export function notesToLines(html) {
  const text = toText(html)
    .replaceAll(/<br\s*\/?>/gi, '\n')
    .replaceAll(/<\/(?:p|div|li|h\d|pre|blockquote)>/gi, '\n');
  return decodeEntities(stripTags(text))
    .split(/\r?\n/)
    .map((line) => line.replaceAll(' ', ' ').trim());
}

/**
 * Turns lines of plain text into handout notes, one paragraph each.
 *
 * @param {string[]} lines Lines.
 * @returns {string} HTML.
 */
export function linesToNotes(lines) {
  return lines.map((line) => `<p>${line ? escapeHtml(line) : '<br>'}</p>`).join('');
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

/**
 * Returns a short stable key for a trigger header, for wizard buttons.
 *
 * @param {string} header Header text without brackets.
 * @returns {string} Key such as "t1x2y3z".
 */
export function blockKey(header) {
  const text = normalizeKey(header).replaceAll(/\s+/g, ' ');
  let hash = 5381;
  for (const char of text) {
    hash = Math.imul(hash, 33) ^ char.codePointAt(0);
  }
  return `t${(hash >>> 0).toString(36)}`;
}

/**
 * Returns every name a condition goes by, in every language the Mod has.
 *
 * @param {string} condition Canonical condition.
 * @param {object} profile Game system profile.
 * @returns {Set<string>} Lower-case names.
 */
function conditionNames(condition, profile) {
  const label = profile.CUSTOM_EFFECT_LABELS?.[condition] || condition;
  const names = new Set([normalizeKey(condition), normalizeKey(label)]);
  for (const locale of SUPPORTED_LOCALES) {
    const name = t(`condNames.${label}`, locale);
    if (!name.startsWith('condNames.')) names.add(normalizeKey(name));
  }
  return names;
}

/**
 * Returns the conditions a trigger header may name in the current game system.
 *
 * @returns {string[]} Canonical conditions.
 */
function triggerConditions() {
  const profile = getSystemProfile(getConfig().gameSystem);
  const list = [
    ...profile.STANDARD_CONDITIONS,
    ...CANONICAL_CUSTOM_TYPES,
    ...(profile.SYSTEM_ID === 'dnd5e' ? [CONDITION_EXHAUSTION] : []),
    ...customConditionNames(profile),
  ];
  return [...new Set(list)];
}

/**
 * Reads a trigger header: a condition in any language, with optional text.
 *
 * @param {string} header Header text without brackets.
 * @returns {{all: boolean, condition: string, text: string}|null} Matcher, or null.
 */
export function resolveHeader(header) {
  const text = toText(header);
  if (text === '*') {
    return { all: true, condition: '', text: '' };
  }
  const profile = getSystemProfile(getConfig().gameSystem);
  const colon = text.indexOf(':');
  const name = normalizeKey(colon >= 0 ? text.slice(0, colon) : text);
  const detail = colon >= 0 ? toText(text.slice(colon + 1)) : '';
  for (const condition of triggerConditions()) {
    if (conditionNames(condition, profile).has(name)) {
      return { all: false, condition, text: detail };
    }
  }
  return null;
}

/**
 * Parses the lines of the Triggers handout.
 *
 * @param {string[]} lines Handout lines.
 * @returns {{blocks: object[], errors: object[]}} Triggers and lines that could not be read.
 */
export function parseTriggerLines(lines) {
  const blocks = [];
  const errors = [];
  let block = null;

  lines.forEach((raw, index) => {
    const line = toText(raw);
    if (!line || line.startsWith('#')) return;
    const header = HEADER.exec(line);
    if (header) {
      const matcher = resolveHeader(header[1]);
      if (matcher) {
        block = {
          key: blockKey(header[1]),
          header: toText(header[1]),
          lineIndex: index,
          ...matcher,
          lines: [],
        };
        blocks.push(block);
      } else {
        block = null;
        errors.push({ line: index + 1, text: line, problem: 'unknownCondition' });
      }
      return;
    }
    const entry = LINE.exec(line);
    if (!entry) {
      errors.push({ line: index + 1, text: line, problem: 'notTrigger' });
      return;
    }
    const command = toText(entry[2]).trim();
    if (!block) {
      errors.push({ line: index + 1, text: line, problem: 'noHeader' });
    } else if (command.startsWith('!')) {
      block.lines.push({ event: entry[1].toLowerCase(), command, lineIndex: index });
    } else {
      errors.push({ line: index + 1, text: line, problem: 'notApiCommand' });
    }
  });

  return { blocks, errors };
}

// ---------------------------------------------------------------------------
// The handout
// ---------------------------------------------------------------------------

/**
 * Returns the Triggers handout, or null when there is none.
 *
 * @returns {Handout|null} Handout.
 */
export function findTriggerHandout() {
  const cached = getTriggerState();
  const byId = cached.handoutId ? getObj('handout', cached.handoutId) : null;
  if (byId) return byId;
  const found = (findObjs({ _type: 'handout', name: TRIGGERS_HANDOUT_NAME }) || [])[0] || null;
  cached.handoutId = found ? found.id : '';
  return found;
}

/**
 * Returns true when a player can see or edit the handout. Such a handout is
 * not read, because anyone who can edit it could make the Mod send commands.
 *
 * @param {Handout} handout Handout.
 * @returns {boolean} True when players have it.
 */
export function isPlayerVisible(handout) {
  return ['inplayerjournals', 'controlledby'].some((key) => toText(handout.get(key)) !== '');
}

/**
 * Returns the lines a new Triggers handout starts with: comments that
 * explain it and examples that do nothing until the GM removes the "#".
 *
 * @param {string} locale Locale.
 * @returns {string[]} Lines.
 */
export function exampleLines(locale) {
  const comments = tRaw('triggers.handoutComments', locale) || [];
  return [
    ...comments.map((line) => `# ${line}`),
    '#',
    '# [Spell: Bless]',
    '# start: !setattr --charid {target.char} --silent --bless_flag|1',
    '# end:   !setattr --charid {target.char} --silent --bless_flag|0',
    '#',
    '# [Poisoned]',
    '# start: !token-mod --api-as {gm} --ids {target.token} --set tint_color|#00ff00',
    '# end:   !token-mod --api-as {gm} --ids {target.token} --set tint_color|transparent',
    '',
  ];
}

/**
 * Creates the GM-only Triggers handout with commented examples.
 *
 * @returns {Handout} The handout.
 */
export function createTriggerHandout() {
  const handout = createObj('handout', {
    name: TRIGGERS_HANDOUT_NAME,
    inplayerjournals: '',
    controlledby: '',
    archived: false,
  });
  const lines = exampleLines(getConfig().language);
  handout.set('notes', linesToNotes(lines));
  const cached = getTriggerState();
  cached.handoutId = handout.id;
  storeParse(lines, '');
  return handout;
}

/**
 * Reads the handout's notes, which Roll20 hands over asynchronously.
 *
 * @param {Handout} handout Handout.
 * @param {Function} done Called with the notes HTML.
 * @returns {void}
 */
function readNotes(handout, done) {
  handout.get('notes', (notes) => {
    done(typeof notes === 'string' && notes !== 'null' ? notes : '');
  });
}

/**
 * Stores what was read from the handout.
 *
 * @param {string[]} lines Handout lines.
 * @param {string} refused Why the handout was not read, or ''.
 * @returns {object} Trigger state.
 */
function storeParse(lines, refused) {
  const cached = getTriggerState();
  const { blocks, errors } = refused ? { blocks: [], errors: [] } : parseTriggerLines(lines);
  cached.blocks = blocks;
  cached.errors = errors;
  cached.refused = refused;
  return cached;
}

/**
 * Reads the Triggers handout (creating it the first time) and caches its
 * triggers.
 *
 * @param {object} [options] Options.
 * @param {boolean} [options.report] Whisper the GM what was read.
 * @param {Function} [options.done] Called with the handout's lines when read.
 * @returns {void}
 */
export function loadTriggers({ report = false, done } = {}) {
  const handout = findTriggerHandout() || createTriggerHandout();
  if (isPlayerVisible(handout)) {
    const wasRefused = getTriggerState().refused;
    storeParse([], 'playerVisible');
    if (report || !wasRefused) {
      whisperRefused();
    }
    done?.(null);
    return;
  }
  readNotes(handout, (notes) => {
    const lines = notesToLines(notes);
    const cached = storeParse(lines, '');
    if (report || cached.errors.length > 0) {
      whisperReport();
    }
    done?.(lines);
  });
}

/**
 * Rewrites the handout from lines and caches the triggers they hold.
 *
 * @param {string[]} lines Handout lines.
 * @returns {boolean} False when the handout is missing or players can see it.
 */
export function writeTriggerLines(lines) {
  const handout = findTriggerHandout();
  if (!handout || isPlayerVisible(handout)) {
    return false;
  }
  handout.set('notes', linesToNotes(lines));
  storeParse(lines, '');
  return true;
}

/**
 * Re-reads the triggers when the GM edits the Triggers handout.
 *
 * @param {Handout} handout Changed handout.
 * @returns {void}
 */
export function handleTriggerHandoutChange(handout) {
  const cached = getTriggerState();
  const isTriggers =
    handout?.id === cached.handoutId || toText(handout?.get('name')) === TRIGGERS_HANDOUT_NAME;
  if (isTriggers) {
    cached.handoutId = handout.id;
    loadTriggers({ report: true });
  }
}

/**
 * Forgets the Triggers handout when the GM deletes it.
 *
 * @param {Handout} handout Deleted handout.
 * @returns {void}
 */
export function handleTriggerHandoutDestroy(handout) {
  const cached = getTriggerState();
  if (handout?.id && handout.id === cached.handoutId) {
    cached.handoutId = '';
    cached.blocks = [];
    cached.errors = [];
  }
}

/**
 * Whispers the GM why the handout is not read.
 *
 * @returns {void}
 */
function whisperRefused() {
  const locale = getConfig().language;
  whisperGms(t('ui.title.triggers', locale), [
    t('ui.triggers.refused', locale, { handout: escapeHtml(TRIGGERS_HANDOUT_NAME) }),
  ]);
}

/**
 * Whispers the GM how many triggers were read and which lines were not.
 *
 * @returns {void}
 */
export function whisperReport() {
  const locale = getConfig().language;
  const { blocks, errors } = getTriggerState();
  const body = [t('ui.triggers.found', locale, { count: blocks.length })];
  if (errors.length > 0) {
    body.push(
      t('ui.triggers.unread', locale, { count: errors.length }),
      htmlTable(
        [t('ui.col.line', locale), t('ui.col.problem', locale)],
        errors.map((e) => {
          const problem = t(`ui.triggers.problem.${e.problem}`, locale);
          return [String(e.line), `${escapeHtml(problem)}<br><code>${escapeHtml(e.text)}</code>`];
        })
      )
    );
  }
  whisperGms(t('ui.title.triggers', locale), body);
}

// ---------------------------------------------------------------------------
// Running triggers
// ---------------------------------------------------------------------------

/**
 * Returns true when a trigger block matches a record.
 *
 * @param {object} block Trigger block.
 * @param {object} record Lifecycle record.
 * @returns {boolean} True when it matches.
 */
export function blockMatches(block, record) {
  if (block.all) return true;
  if (block.condition !== record.condition) return false;
  return !block.text || normalizeKey(block.text) === normalizeKey(record.customText);
}

/**
 * Returns the target a record has: its character for a character-scoped
 * Saved Effect, else its token.
 *
 * @param {object} record Lifecycle record.
 * @returns {{tokenId: string, characterId: string, byCharacter: boolean}} Target.
 */
function targetOf(record) {
  const byCharacter = record.kind === 'saved' && record.scope === SAVED_SCOPE_CHARACTER;
  return {
    tokenId: toText(record.targetTokenId),
    characterId: toText(record.targetCharacterId) || characterOf(record.targetTokenId),
    byCharacter,
  };
}

/**
 * Returns true when two targets are the same creature for "last one out".
 *
 * @param {object} a Target of the ending record.
 * @param {object} b Target of another record.
 * @returns {boolean} True when they share it.
 */
function sameTarget(a, b) {
  if ((a.byCharacter || b.byCharacter) && a.characterId) {
    return a.characterId === b.characterId;
  }
  return Boolean(a.tokenId) && a.tokenId === b.tokenId;
}

/**
 * Returns true when another condition or Saved Effect that the block matches
 * is still on the same target, so its end lines wait for the last one.
 *
 * @param {object} block Trigger block.
 * @param {object} record The ending record.
 * @returns {boolean} True when another still needs it.
 */
function anotherStillMatches(block, record) {
  const target = targetOf(record);
  const others = [
    ...getActiveConditions()
      .filter((c) => !c.carried && c.id !== record.id)
      .map((c) => ({ ...c, kind: 'condition' })),
    ...getAllSavedEffects()
      .filter((e) => e.id !== record.id)
      .map((e) => ({
        kind: 'saved',
        scope: e.scope,
        condition: e.condition,
        customText: e.other,
        targetTokenId: e.targetTokenId,
        targetCharacterId: e.targetCharacterId,
      })),
  ];
  return others.some((other) => blockMatches(block, other) && sameTarget(target, targetOf(other)));
}

/**
 * Returns the values of the {…} placeholders for an event.
 *
 * @param {object} event Lifecycle event.
 * @returns {object} Placeholder values; '' where there is none.
 */
export function placeholderValues(event) {
  const { record } = event;
  const tokenIfExists = (id) => (getGraphicToken(id) ? toText(id) : '');
  const values = {};
  for (const role of ['target', 'source', 'subject']) {
    values[`${role}.token`] = tokenIfExists(record[`${role}TokenId`]);
    values[`${role}.char`] =
      toText(record[`${role}CharacterId`]) || characterOf(record[`${role}TokenId`]);
    values[`${role}.name`] = toText(record[`${role}Name`]);
  }
  values.condition = toText(record.condition);
  values.text = toText(record.customText);
  values.id = toText(record.id);
  values.reason = toText(event.reason);
  values.duration = record.duration ? formatDuration(record.duration, getConfig().language) : '';
  values.level = record.level ? String(record.level) : '';
  // TokenMod ignores --ids from another Mod unless it says which player to act as (--api-as).
  values.gm = getGmPlayerIds()[0] || '';
  values.previousLevel = event.previous?.level === undefined ? '' : String(event.previous.level);
  return values;
}

/**
 * Fills in a trigger line's placeholders.
 *
 * @param {string} command Trigger line.
 * @param {object} values Placeholder values.
 * @returns {{command: string, missing: string[]}} Filled line, and the placeholders that were empty.
 */
export function fillPlaceholders(command, values) {
  const missing = [];
  const filled = command.replaceAll(PLACEHOLDER, (match) => {
    const value = values[match.slice(1, -1)];
    if (!value) missing.push(match);
    return value || '';
  });
  return { command: filled, missing };
}

/**
 * Sends the lines of one block for one event.
 *
 * @param {object} block Trigger block.
 * @param {object} event Lifecycle event.
 * @returns {{sent: string[], skipped: object[]}} Commands sent and lines skipped.
 */
export function runBlock(block, event) {
  const values = placeholderValues(event);
  const sent = [];
  const skipped = [];
  for (const line of block.lines.filter((l) => l.event === event.type)) {
    const { command, missing } = fillPlaceholders(line.command, values);
    if (missing.length > 0) {
      skipped.push({ command: line.command, missing });
    } else {
      sendChat(SCRIPT_NAME, command, null, { noarchive: true });
      sent.push(command);
    }
  }
  return { sent, skipped };
}

/**
 * Runs the triggers that match a lifecycle event.
 *
 * @param {object} event Lifecycle event.
 * @returns {number} Commands sent.
 */
export function runTriggers(event) {
  const config = getConfig();
  const cached = getTriggerState();
  if (!config.triggers || cached.refused || QUIET_REASONS.has(event.reason)) {
    return 0;
  }
  let sent = 0;
  const skipped = [];
  for (const block of cached.blocks) {
    if (!blockMatches(block, event.record)) continue;
    if (event.type === 'end' && config.triggersLastOut && anotherStillMatches(block, event.record))
      continue;
    const result = runBlock(block, event);
    sent += result.sent.length;
    skipped.push(...result.skipped.map((s) => ({ ...s, header: block.header })));
  }
  if (skipped.length > 0) {
    whisperSkipped(event, skipped);
  }
  return sent;
}

/**
 * Tells the GM which trigger lines were not sent because a placeholder was empty.
 *
 * @param {object} event Lifecycle event.
 * @param {object[]} skipped Skipped lines.
 * @returns {void}
 */
function whisperSkipped(event, skipped) {
  const locale = getConfig().language;
  whisperGms(t('ui.title.triggers', locale), [
    t('ui.triggers.skipped', locale, { event: t(`ui.triggers.event.${event.type}`, locale) }),
    htmlTable(
      [t('ui.col.trigger', locale), t('ui.col.problem', locale)],
      skipped.map((s) => [
        `${escapeHtml(s.header)}<br><code>${escapeHtml(s.command)}</code>`,
        escapeHtml(t('ui.triggers.emptyPlaceholder', locale, { names: s.missing.join(' ') })),
      ])
    ),
  ]);
}
