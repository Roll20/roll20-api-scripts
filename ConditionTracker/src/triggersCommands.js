// The triggers wizard: lists, adds, deletes and tests the GM's triggers.
//
// The Triggers handout is the only store. Every change here reads the
// handout, changes its lines and writes it back, so what the wizard makes
// can be checked and edited by hand, and the two never disagree.
//
// A trigger line is added with
//   !condition-tracker --trigger-line <key> start ?{Command}
// and everything after "start", "change" or "end" is taken as it was typed,
// without Condition Tracker's own -- parsing, so the -- and | of a ChatSetAttr
// or TokenMod command arrive intact.

import {
  buildButton,
  buildButtonGrid,
  heading,
  htmlTable,
  rawHtml,
  whisper,
  whisperWarning,
  CODE_STYLE,
} from './chat.js';
import { getConditionLabel, isCustomTextCondition, offeredConditions } from './conditions.js';
import {
  COMMAND,
  COMMAND_TRIGGERS,
  CONDITION_EXHAUSTION,
  TRIGGERS_HANDOUT_NAME,
} from './constants.js';
import { t } from './i18n.js';
import { getConfig, getTriggerState } from './state.js';
import { getSystemProfile } from './systems/index.js';
import {
  TRIGGER_EVENTS,
  findTriggerHandout,
  loadTriggers,
  resolveHeader,
  runBlock,
  writeTriggerLines,
} from './triggers.js';
import { escapeHtml, getGraphicToken, getPublicTokenName, toText } from './utils.js';

const PLACEHOLDERS = Object.freeze([
  '{target.token}',
  '{target.char}',
  '{target.name}',
  '{source.token}',
  '{source.char}',
  '{source.name}',
  '{subject.token}',
  '{subject.char}',
  '{subject.name}',
  '{condition}',
  '{text}',
  '{id}',
  '{reason}',
  '{duration}',
  '{level}',
  '{previousLevel}',
  '{gm}',
]);

/**
 * Wraps text in chat-safe code tags, always left to right.
 *
 * @param {string} text Text.
 * @returns {string} HTML.
 */
function code(text) {
  return `<code style="${CODE_STYLE}">${escapeHtml(text)}</code>`;
}

/**
 * Returns the Roll20 link that opens a handout.
 *
 * @param {string} id Handout id.
 * @returns {string} Link.
 */
function handoutLink(id) {
  return `http://journal.roll20.net/handout/${id}`;
}

/**
 * Whispers the triggers wizard: every trigger with its lines and buttons.
 *
 * @param {string} playerId GM player id.
 * @returns {void}
 */
export function showTriggers(playerId) {
  const locale = getConfig().language;
  const config = getConfig();
  const cached = getTriggerState();
  const handout = findTriggerHandout();
  const body = [
    t('ui.triggers.intro', locale, { handout: escapeHtml(TRIGGERS_HANDOUT_NAME) }),
    htmlTable(
      [t('ui.col.option', locale), t('ui.col.value', locale)],
      [
        ['triggers', code(String(config.triggers))],
        ['triggersLastOut', code(String(config.triggersLastOut))],
        [t('ui.triggers.count', locale), String(cached.blocks.length)],
      ]
    ),
  ];
  if (cached.refused) {
    body.push(t('ui.triggers.refused', locale, { handout: escapeHtml(TRIGGERS_HANDOUT_NAME) }));
  }
  const top = [
    buildButton(t('ui.btn.newTrigger', locale), `${COMMAND} --trigger new`),
    buildButton(t('ui.btn.placeholders', locale), `${COMMAND} --trigger placeholders`),
    buildButton(t('ui.btn.reloadTriggers', locale), `${COMMAND} --trigger reload`),
    buildButton(
      t(config.triggers ? 'ui.btn.triggersOff' : 'ui.btn.triggersOn', locale),
      `${COMMAND} --config triggers ${!config.triggers}`
    ),
  ];
  if (handout) {
    top.push(buildButton(t('ui.btn.openHandout', locale), handoutLink(handout.id)));
  }
  body.push(buildButtonGrid(top, 2));
  for (const block of cached.blocks) {
    body.push(rawHtml('<br>'), ...blockCard(block, locale));
  }
  if (cached.blocks.length === 0) {
    body.push(t('ui.triggers.none', locale));
  }
  whisper(playerId, t('ui.title.triggers', locale), body);
}

/**
 * Builds the card of one trigger.
 *
 * @param {object} block Trigger block.
 * @param {string} locale Locale.
 * @returns {(string|object)[]} Body lines.
 */
function blockCard(block, locale) {
  const lines = [heading(`[${block.header}]`)];
  if (block.lines.length > 0) {
    lines.push(
      htmlTable(
        [t('ui.col.event', locale), t('ui.col.command', locale), ''],
        block.lines.map((line, index) => [
          escapeHtml(t(`ui.triggers.event.${line.event}`, locale)),
          code(line.command),
          buildButton('🗑', `${COMMAND} --trigger delete-line ${block.key} ${index + 1}`),
        ])
      )
    );
  }
  const query = `?{${t('ui.triggers.prompt.command', locale)}|}`;
  const buttons = [];
  for (const event of TRIGGER_EVENTS) {
    buttons.push(
      buildButton(
        t(`ui.btn.addTrigger.${event}`, locale),
        `${COMMAND} --trigger-line ${block.key} ${event} ${query}`
      )
    );
  }
  for (const event of TRIGGER_EVENTS) {
    buttons.push(
      buildButton(
        t(`ui.btn.testTrigger.${event}`, locale),
        `${COMMAND} --trigger test ${block.key} ${event}`
      )
    );
  }
  buttons.push(
    buildButton(t('ui.btn.deleteTrigger', locale), `${COMMAND} --trigger delete ${block.key}`)
  );
  lines.push(buildButtonGrid(buttons, 3));
  return lines;
}

/**
 * Routes --trigger subcommands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
export function handleTrigger(msg, args) {
  const parts = args.trigger === true ? [] : toText(args.trigger).split(/\s+/);
  const [sub = '', ...rest] = parts;
  const playerId = msg.playerid;
  switch (sub) {
    case 'new':
      newTrigger(playerId, rest);
      return;
    case 'delete':
      editLines(playerId, (lines) => deleteBlock(lines, rest[0]));
      return;
    case 'delete-line':
      editLines(playerId, (lines) => deleteLine(lines, rest[0], Number(rest[1])));
      return;
    case 'test':
      testTrigger(msg, rest[0], rest[1]);
      return;
    case 'placeholders':
      showPlaceholders(playerId);
      return;
    case 'reload':
      loadTriggers({ report: true, done: () => showTriggers(playerId) });
      return;
    default:
      showTriggers(playerId);
  }
}

/**
 * Handles --trigger-line <key> <event> <command>: adds a line to a trigger.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} rest Text after --trigger-line, as typed.
 * @returns {void}
 */
export function handleTriggerLine(msg, rest) {
  const locale = getConfig().language;
  const line = splitTriggerLine(rest);
  if (!line?.command.startsWith('!')) {
    whisperWarning(msg.playerid, t('ui.triggers.problem.notApiCommand', locale));
    return;
  }
  editLines(msg.playerid, (lines) => addLine(lines, line.key, line.event, line.command));
}

/**
 * Splits "<key> <start|change|end> <command>" into its parts.
 *
 * @param {*} text Text after --trigger-line.
 * @returns {{key: string, event: string, command: string}|null} Parts, or null.
 */
function splitTriggerLine(text) {
  const words = toText(text).trim();
  const first = words.search(/\s/);
  if (first < 0) return null;
  const after = words.slice(first).trimStart();
  const second = after.search(/\s/);
  const event = (second < 0 ? after : after.slice(0, second)).toLowerCase();
  if (!TRIGGER_EVENTS.includes(event)) return null;
  return {
    key: words.slice(0, first),
    event,
    command: second < 0 ? '' : after.slice(second).trim(),
  };
}

/**
 * Reads the handout, changes its lines and writes them back, then shows the
 * wizard again.
 *
 * @param {string} playerId GM player id.
 * @param {(lines: string[]) => string} change Changes the lines in place;
 *   returns '' when done, or the locale key of why it could not.
 * @returns {void}
 */
function editLines(playerId, change) {
  const locale = getConfig().language;
  loadTriggers({
    done: (lines) => {
      if (!lines) {
        whisperWarning(
          playerId,
          t('ui.triggers.refused', locale, { handout: escapeHtml(TRIGGERS_HANDOUT_NAME) })
        );
        return;
      }
      const problem = change(lines);
      if (problem) {
        whisperWarning(playerId, t(problem, locale));
        return;
      }
      writeTriggerLines(lines);
      showTriggers(playerId);
    },
  });
}

/**
 * Returns the trigger with a key.
 *
 * @param {string} key Trigger key.
 * @returns {object|null} Trigger block.
 */
function findBlock(key) {
  return getTriggerState().blocks.find((b) => b.key === toText(key)) || null;
}

/**
 * Returns the index after the last line of a trigger in the handout.
 *
 * @param {string[]} lines Handout lines.
 * @param {object} block Trigger block.
 * @returns {number} Index after its last non-blank line.
 */
function blockEnd(lines, block) {
  let end = block.lineIndex + 1;
  for (let i = block.lineIndex + 1; i < lines.length; i += 1) {
    if (/^\[.+\]$/.test(toText(lines[i]))) break;
    if (toText(lines[i])) end = i + 1;
  }
  return end;
}

/**
 * Adds a line at the end of a trigger.
 *
 * @param {string[]} lines Handout lines.
 * @param {string} key Trigger key.
 * @param {string} event start, change or end.
 * @param {string} command Command.
 * @returns {string} '' when done, or a locale key.
 */
function addLine(lines, key, event, command) {
  const block = findBlock(key);
  if (!block) return 'ui.triggers.notFound';
  lines.splice(blockEnd(lines, block), 0, `${event}: ${command}`);
  return '';
}

/**
 * Deletes the nth line of a trigger.
 *
 * @param {string[]} lines Handout lines.
 * @param {string} key Trigger key.
 * @param {number} n Line number within the trigger, from 1.
 * @returns {string} '' when done, or a locale key.
 */
function deleteLine(lines, key, n) {
  const block = findBlock(key);
  const line = block?.lines[n - 1];
  if (!line) return 'ui.triggers.notFound';
  lines.splice(line.lineIndex, 1);
  return '';
}

/**
 * Deletes a trigger: its header and every line up to the next one.
 *
 * @param {string[]} lines Handout lines.
 * @param {string} key Trigger key.
 * @returns {string} '' when done, or a locale key.
 */
function deleteBlock(lines, key) {
  const block = findBlock(key);
  if (!block) return 'ui.triggers.notFound';
  lines.splice(block.lineIndex, blockEnd(lines, block) - block.lineIndex);
  return '';
}

/**
 * Splits "<condition> <text>" after the condition, whose name may be more
 * than one word ("Mortally Wounded").
 *
 * @param {string[]} words Words.
 * @returns {{condition: string, text: string}} Condition, and the words after it.
 */
function splitCondition(words) {
  for (let n = words.length; n > 1; n -= 1) {
    const known = resolveHeader(words.slice(0, n).join(' '));
    if (known?.condition && !known.text) {
      return { condition: known.condition, text: words.slice(n).join(' ') };
    }
  }
  const [condition = '', ...rest] = words;
  return { condition, text: rest.join(' ') };
}

/**
 * Offers the conditions a new trigger can be for, or adds one.
 *
 * @param {string} playerId GM player id.
 * @param {string[]} rest Condition and text.
 * @returns {void}
 */
function newTrigger(playerId, rest) {
  const locale = getConfig().language;
  const { condition, text } = splitCondition(rest);
  if (!condition) {
    showNewTriggerStep(playerId, locale);
    return;
  }
  const header =
    condition === '*'
      ? '*'
      : [getConditionLabel(condition, locale), text].filter(Boolean).join(': ');
  editLines(playerId, (lines) => {
    if (getTriggerState().blocks.some((b) => b.header.toLowerCase() === header.toLowerCase())) {
      return 'ui.triggers.exists';
    }
    while (lines.length > 0 && !toText(lines.at(-1))) lines.pop();
    lines.push('', `[${header}]`);
    return '';
  });
}

/**
 * Whispers the condition buttons for a new trigger.
 *
 * @param {string} playerId GM player id.
 * @param {string} locale Locale.
 * @returns {void}
 */
function showNewTriggerStep(playerId, locale) {
  const profile = getSystemProfile(getConfig().gameSystem);
  const extra = profile.SYSTEM_ID === 'dnd5e' ? [CONDITION_EXHAUSTION] : [];
  const { standard, custom } = offeredConditions();
  const conditions = [...standard, ...profile.CUSTOM_EFFECT_TYPES, ...extra, ...custom];
  const textQuery = `?{${t('ui.triggers.prompt.text', locale)}|}`;
  const buttons = conditions.map((condition) =>
    buildButton(
      getConditionLabel(condition, locale),
      isCustomTextCondition(condition)
        ? `${COMMAND} --trigger new ${condition} ${textQuery}`
        : `${COMMAND} --trigger new ${condition}`
    )
  );
  buttons.push(buildButton(t('ui.triggers.everyCondition', locale), `${COMMAND} --trigger new *`));
  whisper(playerId, t('ui.title.triggers', locale), [
    t('ui.triggers.pickCondition', locale),
    buildButtonGrid(buttons, 2),
  ]);
}

/**
 * Runs one event of a trigger on the selected token, and whispers what it sent.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} key Trigger key.
 * @param {string} event start, change or end.
 * @returns {void}
 */
function testTrigger(msg, key, event) {
  const locale = getConfig().language;
  const block = findBlock(key);
  const tokenId = toText(msg.selected?.[0]?._id);
  const token = getGraphicToken(tokenId);
  if (!block || !TRIGGER_EVENTS.includes(event)) {
    whisperWarning(msg.playerid, t('ui.triggers.notFound', locale));
    return;
  }
  if (!token) {
    whisperWarning(msg.playerid, t('ui.msg.noSelection', locale));
    return;
  }
  const name = getPublicTokenName(token);
  const characterId = toText(token.get('represents'));
  const record = {
    id: 'test',
    kind: 'condition',
    condition: block.condition || 'Other',
    customText: block.text,
    targetTokenId: token.id,
    sourceTokenId: token.id,
    targetCharacterId: characterId,
    sourceCharacterId: characterId,
    targetName: name,
    sourceName: name,
    level: 2,
    duration: { type: 'untilRemoved' },
  };
  const { sent, skipped } = runBlock(block, {
    type: event,
    reason: 'test',
    record,
    previous: { level: 1 },
  });
  const rows = [
    ...sent.map((command) => [escapeHtml(t('ui.triggers.sent', locale)), code(command)]),
    ...skipped.map((s) => [
      escapeHtml(t('ui.triggers.emptyPlaceholder', locale, { names: s.missing.join(' ') })),
      code(s.command),
    ]),
  ];
  whisper(msg.playerid, t('ui.title.triggers', locale), [
    t('ui.triggers.tested', locale, {
      header: escapeHtml(block.header),
      event: escapeHtml(t(`ui.triggers.event.${event}`, locale)),
      name: escapeHtml(name),
    }),
    rows.length > 0
      ? htmlTable([t('ui.col.result', locale), t('ui.col.command', locale)], rows)
      : t('ui.triggers.noLines', locale),
  ]);
}

/**
 * Whispers the placeholders a trigger line can use.
 *
 * @param {string} playerId GM player id.
 * @returns {void}
 */
function showPlaceholders(playerId) {
  const locale = getConfig().language;
  whisper(playerId, t('ui.title.triggers', locale), [
    t('ui.triggers.placeholdersIntro', locale),
    htmlTable(
      [t('ui.col.placeholder', locale), t('ui.col.description', locale)],
      PLACEHOLDERS.map((p) => [
        code(p),
        escapeHtml(t(`ui.triggers.placeholder.${p.slice(1, -1).replace('.', '_')}`, locale)),
      ])
    ),
    buildButton(t('ui.btn.backToTriggers', locale), COMMAND_TRIGGERS),
  ]);
}
