import {
  announceHtml,
  buildButton,
  buildButtonGrid,
  heading,
  htmlTable,
  rawHtml,
  whisper,
  whisperError,
  whisperWarning,
  CODE_STYLE,
} from './chat.js';
import {
  getCanonicalCondition,
  getConditionLabel,
  isCustomTextCondition,
  offeredConditions,
} from './conditions.js';
import {
  COMMAND,
  CONDITION_EXHAUSTION,
  DURATION_UNTIL_REMOVED,
  EXHAUSTION_MAX_LEVEL,
  SAVED_SCOPE_CHARACTER,
  SAVED_SCOPE_TOKEN,
  SAVED_SNOOZE_COMBAT,
  SAVED_SNOOZE_ROUNDS,
  SAVED_SNOOZE_TURN,
  SAVED_VISIBILITY_GM,
  SAVED_VISIBILITY_MASKED,
  SAVED_VISIBILITY_PUBLIC,
  VALID_SAVED_SCOPES,
  VALID_SAVED_VISIBILITIES,
  VALID_SNOOZE_SCOPES,
} from './constants.js';
import { effectSummary } from './exhaustion.js';
import { t } from './i18n.js';
import { conditionChanged, conditionEnded, conditionStarted } from './lifecycle.js';
import { savedToRecord } from './records.js';
import {
  addSavedEffect,
  createSavedEffect,
  findSavedEffect,
  getAllSavedEffects,
  getSavedEffectsForCharacter,
  getSavedEffectsForToken,
  getTokenScopedEffects,
  removeSavedEffect,
  updateSavedEffect,
} from './savedEffects.js';
import {
  clearSavedPresence,
  forgetPromotions,
  promoteSaved,
  savedGmLabel,
  savedRowLabel,
  syncSavedEffects,
  updateOutsideMarkers,
} from './savedSync.js';
import { getConfig } from './state.js';
import { getSystemProfile } from './systems/index.js';
import { getTokenRowIds } from './turnOrder.js';
import {
  escapeHtml,
  getGmPlayerIds,
  getGraphicToken,
  getPublicTokenName,
  getTokenName,
  toText,
} from './utils.js';

/**
 * Wraps text in chat-safe code tags, always left to right.
 *
 * @param {string} text Text to render as code.
 * @returns {string} HTML fragment.
 */
function code(text) {
  return `<code style="${CODE_STYLE}">${escapeHtml(text)}</code>`;
}

/**
 * Builds a Roll20 command string with the script prefix.
 *
 * @param {string[]} parts Parts after the base command.
 * @returns {string} Joined command string.
 */
function buildCmd(parts) {
  return [COMMAND, ...parts].join(' ');
}

/**
 * Parses the --saved argument value into subcommand and id parts.
 *
 * The parser collapses all tokens after --saved up to the next flag into a
 * single string, so "edit ct_abc123" arrives as one value.
 *
 * @param {string|true} savedValue Raw value of args.saved.
 * @returns {{ sub: string, id: string }} Subcommand name and optional id.
 */
function parseSavedSub(savedValue) {
  if (savedValue === true || !savedValue) return { sub: 'view', id: '' };
  const parts = toText(savedValue).split(/\s+/);
  return { sub: parts[0] || 'view', id: parts.slice(1).join(' ') };
}

/**
 * Returns the localised label for a visibility mode.
 *
 * @param {string} visibility Visibility mode key.
 * @param {string} locale Locale code.
 * @returns {string} Localised label.
 */
function visibilityLabel(visibility, locale) {
  const key = `ui.saved.visibility.${visibility}`;
  return t(key, locale);
}

/**
 * Returns the localised badge string for a visibility mode, e.g. "[GM Only]".
 *
 * @param {string} visibility Visibility mode key.
 * @param {string} locale Locale code.
 * @returns {string} Badge text.
 */
function visibilityBadge(visibility, locale) {
  return `[${visibilityLabel(visibility, locale)}]`;
}

/**
 * Builds the display label for a saved effect shown to the GM.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {string} Effect label for GM display.
 */
function effectGmLabel(effect) {
  return savedGmLabel(effect, getConfig().language);
}

/**
 * Builds the public label for a saved effect (what players see in the Turn Tracker).
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {string} Effect label for public display.
 */
function effectPublicLabel(effect) {
  return savedRowLabel(effect);
}

// ---------------------------------------------------------------------------
// Main dispatcher
// ---------------------------------------------------------------------------

/**
 * Routes a --saved command to the correct handler.
 *
 * @param {object} msg Roll20 chat message.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
export function handleSaved(msg, args) {
  const { sub, id } = parseSavedSub(args.saved);
  const playerId = msg.playerid;
  const locale = getConfig().language;

  dispatchSavedSubcommand({
    sub,
    id,
    playerId,
    msg,
    args,
    locale,
  });
}

/**
 * Dispatches a parsed --saved subcommand.
 *
 * @param {object} context Dispatch context.
 * @param {string} context.sub Parsed subcommand.
 * @param {string} context.id Parsed saved-effect id.
 * @param {string} context.playerId GM player id.
 * @param {object} context.msg Roll20 chat message.
 * @param {object} context.args Parsed command arguments.
 * @param {string} context.locale Locale code.
 * @returns {void}
 */
function dispatchSavedSubcommand({ sub, id, playerId, msg, args, locale }) {
  switch (sub) {
    case 'add':
      handleSavedAdd(playerId, msg, args);
      return;

    case 'edit':
      executeSavedEditSubcommand(playerId, id, args, locale);
      return;

    case 'remove':
      executeSavedRemoveSubcommand(playerId, id, locale);
      return;

    case 'promote':
      executeSavedPromoteSubcommand(playerId, id, args, locale);
      return;

    case 'snooze':
      executeSavedSnoozeSubcommand(playerId, id, args, locale);
      return;

    case 'snooze-clear':
      executeSavedSnoozeClearSubcommand(playerId, id, locale);
      return;

    case 'recover':
      if (ensureSavedId(playerId, id, locale)) executeSavedEnd(playerId, id, 'recovered');
      return;

    case 'level':
      executeSavedLevel(playerId, id, locale);
      return;

    case 'announce':
      if (ensureSavedId(playerId, id, locale)) executeSavedAnnounce(playerId, id);
      return;

    case 'sync':
      syncSavedEffects({ report: true, restoreHidden: true });
      return;

    case 'party-combat':
      executePartyCombat(playerId, id, locale);
      return;

    case 'view':
    default:
      showSavedMenuForMessage(playerId, msg);
  }
}

/**
 * Executes --saved edit.
 *
 * @param {string} playerId GM player id.
 * @param {string} id Saved-effect id.
 * @param {object} args Parsed command arguments.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executeSavedEditSubcommand(playerId, id, args, locale) {
  if (!ensureSavedId(playerId, id, locale)) return;
  handleSavedEdit(playerId, id, args);
}

/**
 * Executes --saved remove.
 *
 * @param {string} playerId GM player id.
 * @param {string} id Saved-effect id.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executeSavedRemoveSubcommand(playerId, id, locale) {
  if (!ensureSavedId(playerId, id, locale)) return;
  executeSavedEnd(playerId, id, 'removed');
}

/**
 * Executes --saved promote.
 *
 * @param {string} playerId GM player id.
 * @param {string} id Saved-effect id.
 * @param {object} args Parsed command arguments.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executeSavedPromoteSubcommand(playerId, id, args, locale) {
  if (!ensureSavedId(playerId, id, locale)) return;
  const visibility = toText(args.visibility);
  if (visibility && VALID_SAVED_VISIBILITIES.has(visibility)) {
    executeSavedPromote(playerId, id, visibility, args);
    return;
  }
  showSavedPromoteMenu(playerId, id);
}

/**
 * Executes --saved snooze.
 *
 * @param {string} playerId GM player id.
 * @param {string} id Saved-effect id.
 * @param {object} args Parsed command arguments.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executeSavedSnoozeSubcommand(playerId, id, args, locale) {
  if (!ensureSavedId(playerId, id, locale)) return;
  const scope = toText(args.scope);
  if (scope && VALID_SNOOZE_SCOPES.has(scope)) {
    const count = Number(toText(args.rounds)) || 0;
    executeSavedSnooze(playerId, id, scope, count, getTurnKeyFromArgs(args));
    return;
  }
  showSavedSnoozeMenu(playerId, id);
}

/**
 * Executes --saved snooze-clear.
 *
 * @param {string} playerId GM player id.
 * @param {string} id Saved-effect id.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executeSavedSnoozeClearSubcommand(playerId, id, locale) {
  if (!ensureSavedId(playerId, id, locale)) return;
  executeSnoozeClear(playerId, id);
}

/**
 * Ensures a saved-effect id is present before id-based actions.
 *
 * @param {string} playerId GM player id.
 * @param {string} id Saved-effect id.
 * @param {string} locale Locale code.
 * @returns {boolean} True when id is present.
 */
function ensureSavedId(playerId, id, locale) {
  if (!id) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return false;
  }
  return true;
}

/**
 * Returns the turn key embedded in args, or an empty string when absent.
 *
 * @param {object} args Parsed command arguments.
 * @returns {string} Turn key.
 */
function getTurnKeyFromArgs(args) {
  return toText(args['turn-key']);
}

// ---------------------------------------------------------------------------
// View: list saved effects for the selected token
// ---------------------------------------------------------------------------

/**
 * Shows the saved-effects menu for the token selected in the GM's message.
 *
 * Falls back to a prompt when no token is selected or provided via --token.
 *
 * @param {string} playerId GM player id.
 * @param {object} msg Roll20 chat message.
 * @returns {void}
 */
function showSavedMenuForMessage(playerId, msg) {
  const locale = getConfig().language;
  const tokenId = resolveTargetToken(msg);
  if (!tokenId) {
    whisperWarning(playerId, t('ui.msg.noTokenSelectedSaved', locale));
    return;
  }
  const token = getGraphicToken(tokenId);
  const tokenName = token ? getTokenName(token) : tokenId;
  showSavedMenu(playerId, tokenId, tokenName);
}

/**
 * Resolves the target token id from selected tokens or from --token arg.
 *
 * @param {object} msg Roll20 chat message.
 * @returns {string} Token id or empty string.
 */
function resolveTargetToken(msg) {
  const selected = Array.isArray(msg.selected) ? msg.selected : [];
  if (selected.length > 0) {
    return toText(selected[0]._id) || '';
  }
  return toText(msg._args?.token || '');
}

/**
 * Whispers a GM card listing saved effects for a token with action buttons.
 *
 * @param {string} playerId GM player id.
 * @param {string} tokenId Target token id.
 * @param {string} tokenName Token display name.
 * @returns {void}
 */
export function showSavedMenu(playerId, tokenId, tokenName) {
  const locale = getConfig().language;
  const effects = getSavedEffectsForToken(tokenId);
  const addCmd = buildCmd([`--saved add --token ${tokenId}`]);

  const body = [
    heading(t('ui.heading.savedEffectsFor', locale, { name: tokenName })),
    buildButton(t('ui.btn.addSavedEffect', locale), addCmd),
  ];

  if (effects.length === 0) {
    body.push(t('ui.msg.noSavedEffects', locale, { name: tokenName }));
  } else {
    for (const effect of effects) {
      body.push(rawHtml('<br>'), ...buildEffectCard(effect, locale));
    }
  }

  whisper(playerId, t('ui.title.savedEffects', locale), body);
}

/**
 * Builds the card lines for a single saved effect with action buttons.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} locale Locale code.
 * @returns {(string|object)[]} Body lines.
 */
function buildEffectCard(effect, locale) {
  const label = effectGmLabel(effect);
  const badge = visibilityBadge(effect.visibility, locale);
  const snoozeInfo = effect.snooze ? ` (${t('ui.saved.snoozed', locale)})` : '';
  const titleLine = rawHtml(
    `<strong>${escapeHtml(label)}</strong> <em>${escapeHtml(badge)}${escapeHtml(snoozeInfo)}</em>`
  );

  return [titleLine, ...effectDetailLines(effect, locale), effectButtons(effect, locale)];
}

/**
 * Returns the lines that describe a saved effect: where it belongs, whether
 * it shows in combat, and its rules and recovery.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} locale Locale code.
 * @returns {(string|object)[]} Body lines.
 */
function effectDetailLines(effect, locale) {
  const onOff = (value) => t(value ? 'ui.saved.on' : 'ui.saved.off', locale);
  const rows = [
    [t('ui.saved.field.scope', locale), escapeHtml(t(`ui.saved.scope.${effect.scope}`, locale))],
    [t('ui.saved.field.showInCombat', locale), escapeHtml(onOff(effect.showInCombat))],
    [t('ui.saved.field.showMarkerOutside', locale), escapeHtml(onOff(effect.showMarkerOutside))],
  ];
  const summary = effectSummary(effect, locale);
  if (summary) rows.push([t('ui.saved.field.summary', locale), escapeHtml(summary)]);
  if (effect.recovery) {
    rows.push([t('ui.saved.field.recovery', locale), escapeHtml(effect.recovery)]);
  }
  if (effect.gmNotes) rows.push([t('ui.saved.field.gmNotes', locale), escapeHtml(effect.gmNotes)]);
  return [htmlTable([t('ui.col.field', locale), t('ui.col.value', locale)], rows)];
}

/**
 * Builds the action buttons of a saved effect.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} locale Locale code.
 * @returns {object} Button grid.
 */
function effectButtons(effect, locale) {
  const buttons = [
    buildButton(t('ui.btn.promoteSaved', locale), buildCmd([`--saved promote ${effect.id}`])),
    buildButton(t('ui.btn.editSaved', locale), buildCmd([`--saved edit ${effect.id}`])),
    buildButton(t('ui.btn.removeSaved', locale), buildCmd([`--saved remove ${effect.id}`])),
    buildButton(t('ui.btn.recoverSaved', locale), buildCmd([`--saved recover ${effect.id}`])),
    buildButton(t('ui.btn.snoozeSaved', locale), buildCmd([`--saved snooze ${effect.id}`])),
  ];
  if (effect.level > 0) {
    buttons.push(
      buildButton(t('ui.btn.levelUp', locale), buildCmd([`--saved level ${effect.id} +1`])),
      buildButton(t('ui.btn.levelDown', locale), buildCmd([`--saved level ${effect.id} -1`]))
    );
  }
  if (effect.visibility !== SAVED_VISIBILITY_GM) {
    buttons.push(
      buildButton(t('ui.btn.announceSaved', locale), buildCmd([`--saved announce ${effect.id}`]))
    );
  }
  return buildButtonGrid(buttons, 2);
}

// ---------------------------------------------------------------------------
// Add: wizard to create a new saved effect
// ---------------------------------------------------------------------------

/**
 * Entry point for the --saved add wizard.
 *
 * If a condition is already provided advances to the visibility step;
 * otherwise shows the condition picker.
 *
 * @param {string} playerId GM player id.
 * @param {object} msg Roll20 chat message.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
function handleSavedAdd(playerId, msg, args) {
  const locale = getConfig().language;

  // Resolve target token: prefer --token arg, then selected token
  const tokenIdFromArg = toText(args.token);
  const tokenId =
    tokenIdFromArg ||
    (Array.isArray(msg.selected) && msg.selected.length > 0 ? toText(msg.selected[0]._id) : '');

  if (!tokenId) {
    whisperWarning(playerId, t('ui.msg.noTokenSelectedSaved', locale));
    return;
  }

  const condition = savedCondition(args.condition);
  if (toText(args.condition) && !condition) {
    whisperWarning(playerId, t('ui.msg.invalidCondition', locale));
    return;
  }

  // All fields supplied — persist the effect. Exhaustion needs no labels.
  const complete =
    toText(args.visibility) ||
    toText(args.other) ||
    toText(args['gm-label']) ||
    condition === CONDITION_EXHAUSTION;
  if (condition && complete) {
    executeSavedAdd(playerId, { ...args, condition }, tokenId);
    return;
  }

  // Condition known but labels/visibility not yet collected
  if (condition) {
    showSavedAddDetailsStep(playerId, tokenId, condition, locale);
    return;
  }

  // Step 1: condition picker
  showSavedConditionStep(playerId, tokenId, locale);
}

/**
 * Whispers the condition picker for the add-saved wizard.
 *
 * @param {string} playerId GM player id.
 * @param {string} tokenId Target token id.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function showSavedConditionStep(playerId, tokenId, locale) {
  const config = getConfig();
  const profile = getSystemProfile(config.gameSystem);

  const { standard, custom } = offeredConditions();

  const standardButtons = standard.map((c) =>
    buildButton(
      getConditionLabel(c, locale),
      buildCmd([`--saved add --token ${tokenId} --condition ${c}`])
    )
  );

  const customButtons = [...profile.CUSTOM_EFFECT_TYPES, ...levelledConditions(), ...custom].map(
    (c) =>
      buildButton(
        getConditionLabel(c, locale),
        buildCmd([`--saved add --token ${tokenId} --condition ${c}`])
      )
  );

  const tableRows = buildTwoColumnRows(standardButtons, customButtons);

  whisper(playerId, t('ui.title.savedAdd', locale), [
    htmlTable([t('ui.col.conditions', locale), t('ui.col.customEffects', locale)], tableRows),
  ]);
}

/**
 * Whispers visibility buttons, each embedding appropriate query prompts for
 * the GM to fill in labels and effect text.
 *
 * @param {string} playerId GM player id.
 * @param {string} tokenId Target token id.
 * @param {string} condition Canonical condition.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function showSavedAddDetailsStep(playerId, tokenId, condition, locale) {
  const needsText = isCustomTextCondition(condition);

  const otherPart = needsText
    ? `--other ?{${t('ui.saved.prompt.enterGmLabel', locale)}|}`
    : `--other ""`;

  const publicCmd = buildCmd([
    `--saved add --token ${tokenId}`,
    `--condition ${condition}`,
    `--visibility public`,
    otherPart,
    `--gm-label ?{${t('ui.saved.prompt.enterGmLabel', locale)}|}`,
  ]);

  const maskedCmd = buildCmd([
    `--saved add --token ${tokenId}`,
    `--condition ${condition}`,
    `--visibility masked`,
    otherPart,
    `--gm-label ?{${t('ui.saved.prompt.enterGmLabel', locale)}|}`,
    `--public-label ?{${t('ui.saved.prompt.enterPublicLabel', locale)}|}`,
  ]);

  const gmCmd = buildCmd([
    `--saved add --token ${tokenId}`,
    `--condition ${condition}`,
    `--visibility gm`,
    otherPart,
    `--gm-label ?{${t('ui.saved.prompt.enterGmLabel', locale)}|}`,
  ]);

  whisper(playerId, t('ui.title.savedAdd', locale), [
    heading(t('ui.heading.visibility', locale)),
    buildButton(
      `${t('ui.saved.visibility.public', locale)} — ${t('ui.msg.visibilityPublicHint', locale)}`,
      publicCmd
    ),
    buildButton(
      `${t('ui.saved.visibility.masked', locale)} — ${t('ui.msg.visibilityMaskedHint', locale)}`,
      maskedCmd
    ),
    buildButton(
      `${t('ui.saved.visibility.gm', locale)} — ${t('ui.msg.visibilityGmHint', locale)}`,
      gmCmd
    ),
  ]);
}

/**
 * Persists a new saved effect from fully-resolved --saved add arguments.
 *
 * @param {string} playerId GM player id.
 * @param {object} args Parsed command arguments.
 * @param {string} tokenId Target token id.
 * @returns {void}
 */
function executeSavedAdd(playerId, args, tokenId) {
  const locale = getConfig().language;
  const result = addSaved({
    targetId: tokenId,
    sourceId: toText(args.source),
    condition: toText(args.condition),
    other: toText(args.other),
    visibility: toText(args.visibility),
    scope: toText(args.scope),
    gmLabel: toText(args['gm-label']),
    publicLabel: toText(args['public-label']),
    summary: toText(args.summary),
    recovery: toText(args.recovery),
    gmNotes: toText(args.notes),
    level: args.level === undefined ? undefined : Number(toText(args.level)),
    showInCombat: args.combat === undefined ? undefined : isOn(args.combat),
    showMarkerOutside: args.outside === undefined ? undefined : isOn(args.outside),
    marker: toText(args.marker),
  });
  if (!result.ok) {
    whisperWarning(playerId, result.error);
    return;
  }

  const token = getGraphicToken(tokenId);
  const tokenName = token ? getTokenName(token) : tokenId;
  const message = result.merged
    ? t('ui.msg.savedLevelChanged', locale, {
        name: escapeHtml(tokenName),
        label: escapeHtml(effectGmLabel(result.effect)),
      })
    : t('ui.msg.savedEffectAdded', locale, { name: tokenName });
  whisper(playerId, t('ui.title.savedEffects', locale), [message]);
  if (findSavedEffect(result.effect.id)) {
    showSavedEditMenu(playerId, findSavedEffect(result.effect.id), locale);
  }
}

/**
 * Returns true for "true", "on" and "yes".
 *
 * @param {*} value Value.
 * @returns {boolean} True when on.
 */
function isOn(value) {
  return ['true', 'on', 'yes', '1'].includes(toText(value).toLowerCase());
}

/**
 * Returns the levelled conditions the game system offers as Saved Effects.
 *
 * @returns {string[]} Conditions, such as Exhaustion in D&D 5e.
 */
export function levelledConditions() {
  return getConfig().gameSystem === 'dnd5e' ? [CONDITION_EXHAUSTION] : [];
}

/**
 * Returns the canonical condition of a saved effect, levelled ones included.
 *
 * @param {*} value Condition from chat or another Mod.
 * @returns {string} Canonical condition, or ''.
 */
function savedCondition(value) {
  const levelled = levelledConditions().find(
    (c) => c.toLowerCase() === toText(value).toLowerCase()
  );
  return levelled || getCanonicalCondition(value);
}

/**
 * Returns the scope a new effect gets when none is asked for: the character
 * when a player controls it, so it follows the hero to every map; otherwise
 * the token, so creatures sharing one sheet stay apart.
 *
 * @param {Graphic} token Target token.
 * @returns {string} Scope.
 */
function defaultScope(token) {
  const character = getObj('character', toText(token.get('represents')));
  return character && toText(character.get('controlledby'))
    ? SAVED_SCOPE_CHARACTER
    : SAVED_SCOPE_TOKEN;
}

/**
 * Returns the levelled effect of the same actor and condition: Exhaustion
 * has one record per actor.
 *
 * @param {object} fields New effect's fields.
 * @returns {SavedEffect|null} Existing effect, or null.
 */
function findSameLevelled(fields) {
  const list =
    fields.scope === SAVED_SCOPE_CHARACTER
      ? getSavedEffectsForCharacter(fields.targetCharacterId)
      : getTokenScopedEffects(fields.targetTokenId);
  return list.find((e) => e.condition === fields.condition && e.level > 0) || null;
}

/**
 * Checks a new effect's condition, visibility and scope.
 *
 * @param {object} spec What to save.
 * @param {Graphic|null} token Target token.
 * @returns {{condition?: string, visibility?: string, scope?: string, error?: string}} Checked values.
 */
function checkNewSaved(spec, token) {
  const locale = getConfig().language;
  if (!token) return { error: t('ui.msg.tokenNotFound', locale) };
  const condition = savedCondition(spec.condition);
  if (!condition) return { error: t('ui.msg.invalidCondition', locale) };
  // Exhaustion is plain to see at the table, so it is public unless the GM says otherwise
  const visibility =
    toText(spec.visibility) ||
    (condition === CONDITION_EXHAUSTION ? SAVED_VISIBILITY_PUBLIC : SAVED_VISIBILITY_GM);
  if (!VALID_SAVED_VISIBILITIES.has(visibility)) {
    return { error: t('ui.msg.savedInvalidVisibility', locale) };
  }
  const scope = toText(spec.scope) || defaultScope(token);
  const characterId = toText(token.get('represents'));
  if (!VALID_SAVED_SCOPES.has(scope) || (scope === SAVED_SCOPE_CHARACTER && !characterId)) {
    return { error: t('ui.msg.savedInvalidScope', locale) };
  }
  return { condition, visibility, scope };
}

/**
 * Adds a saved effect, from the GM's wizard or another Mod. Adding
 * Exhaustion to an actor that has it raises the level of the one it has.
 *
 * @param {object} spec What to save (see api.applySaved).
 * @param {object} [options] Options.
 * @param {boolean} [options.fromApi] Added by another Mod.
 * @returns {{ok: boolean, effect?: SavedEffect, merged?: boolean, error?: string}} Result.
 */
export function addSaved(spec, { fromApi = false } = {}) {
  const locale = getConfig().language;
  const token = getGraphicToken(spec.targetId);
  const checked = checkNewSaved(spec, token);
  if (checked.error) return { ok: false, error: checked.error };
  const { condition, visibility, scope } = checked;

  const levelled = levelledConditions().includes(condition);
  const asked = spec.level === undefined ? 1 : spec.level;
  const level = levelled ? clampLevel(asked) : 0;
  if (levelled && level === 0) {
    return { ok: false, error: t('ui.msg.savedInvalidLevel', locale) };
  }
  const other = toText(spec.other).slice(0, 200);
  const gmLabel = toText(spec.gmLabel) || other || getConditionLabel(condition, locale);
  const source = getGraphicToken(spec.sourceId);
  const fields = {
    visibility,
    scope,
    condition,
    other,
    targetTokenId: token.id,
    targetCharacterId: toText(token.get('represents')),
    sourceTokenId: source ? source.id : '',
    sourceCharacterId: source ? toText(source.get('represents')) : '',
    gmLabel,
    publicLabel: toText(spec.publicLabel) || gmLabel,
    summary: toText(spec.summary),
    recovery: toText(spec.recovery),
    gmNotes: toText(spec.gmNotes),
    level,
    showInCombat: spec.showInCombat === undefined ? true : Boolean(spec.showInCombat),
    showMarkerOutside: Boolean(spec.showMarkerOutside),
    marker: toText(spec.marker),
    reference: toText(spec.reference).slice(0, 200),
    origin: fromApi ? toText(spec.origin).slice(0, 48) : '',
    duration: { type: DURATION_UNTIL_REMOVED },
  };

  const same = levelled ? findSameLevelled(fields) : null;
  if (same) {
    return { ...setSavedLevel(same.id, same.level + level), merged: true };
  }

  const effect = addSavedEffect(createSavedEffect(fields));
  conditionStarted(savedToRecord(effect), { reason: fromApi ? 'api' : 'applied' });
  updateOutsideMarkers(effect);
  syncSavedEffects();
  return { ok: true, effect: findSavedEffect(effect.id) || effect };
}

/**
 * Keeps a level within the levels the effect has.
 *
 * @param {*} level Level.
 * @returns {number} Level from 0 to the most there is.
 */
function clampLevel(level) {
  const whole = Math.trunc(Number(level) || 0);
  return Math.min(Math.max(whole, 0), EXHAUSTION_MAX_LEVEL);
}

// Fields that are the effect's mechanics: changing them is a "change" event.
const MECHANIC_FIELDS = ['other', 'level'];
// Fields another Mod or the GM may change.
const EDITABLE_FIELDS = [
  'other',
  'visibility',
  'scope',
  'gmLabel',
  'publicLabel',
  'summary',
  'recovery',
  'gmNotes',
  'level',
  'showInCombat',
  'showMarkerOutside',
  'marker',
  'reference',
];
// Changes after which the effect's marker comes off before going back on.
const MARKER_FIELDS = ['marker', 'showMarkerOutside', 'visibility', 'scope', 'level'];

/**
 * Normalises one requested change.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} key Field.
 * @param {*} value Requested value.
 * @returns {{value?: *, error?: string}} Value, or why it was refused.
 */
function normaliseChange(effect, key, value) {
  if (key === 'showInCombat' || key === 'showMarkerOutside') {
    return { value: typeof value === 'boolean' ? value : isOn(value) };
  }
  if (key === 'level') {
    return effect.level > 0
      ? { value: clampLevel(value) }
      : { error: t('ui.msg.savedNotLevelled', getConfig().language) };
  }
  return { value: toText(value).slice(0, 200) };
}

/**
 * Checks and normalises changes to a saved effect.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {object} changes Requested changes.
 * @returns {{updates?: object, error?: string}} Updates, or why they were refused.
 */
function checkSavedChanges(effect, changes) {
  const updates = {};
  for (const key of EDITABLE_FIELDS.filter((k) => changes[k] !== undefined)) {
    const { value, error } = normaliseChange(effect, key, changes[key]);
    if (error) return { error };
    updates[key] = value;
  }
  if (updates.visibility !== undefined && !VALID_SAVED_VISIBILITIES.has(updates.visibility)) {
    return { error: t('ui.msg.savedInvalidVisibility', getConfig().language) };
  }
  const scopeError = updates.scope === undefined ? '' : checkScopeChange(effect, updates);
  return scopeError ? { error: scopeError } : { updates };
}

/**
 * Checks a change of scope. A character's effect needs the character; a
 * token's needs its token to still exist.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {object} updates Updates (targetCharacterId may be filled in).
 * @returns {string} Why it cannot change, or ''.
 */
function checkScopeChange(effect, updates) {
  const locale = getConfig().language;
  if (!VALID_SAVED_SCOPES.has(updates.scope)) return t('ui.msg.savedInvalidScope', locale);
  if (updates.scope === SAVED_SCOPE_CHARACTER) {
    const characterId =
      effect.targetCharacterId || toText(getGraphicToken(effect.targetTokenId)?.get('represents'));
    if (!characterId) return t('ui.msg.savedInvalidScope', locale);
    updates.targetCharacterId = characterId;
  } else if (!getGraphicToken(effect.targetTokenId)) {
    return t('ui.msg.savedTokenGone', locale);
  }
  return '';
}

/**
 * Changes a saved effect, from the GM's wizard or another Mod. A change to
 * its text or level runs the GM's change triggers; level 0 ends it as
 * recovered.
 *
 * @param {string} effectId Saved-effect id.
 * @param {object} changes Requested changes.
 * @returns {{ok: boolean, effect?: SavedEffect, error?: string}} Result.
 */
export function updateSaved(effectId, changes) {
  const effect = findSavedEffect(effectId);
  if (!effect) return { ok: false, error: t('ui.msg.savedEffectNotFound', getConfig().language) };
  const { updates, error } = checkSavedChanges(effect, changes);
  if (error) return { ok: false, error };
  if (updates.level === 0) {
    endSaved(effectId, 'recovered');
    return { ok: true, effect: { ...effect, level: 0 } };
  }
  const previous = {};
  for (const key of MECHANIC_FIELDS) {
    if (updates[key] !== undefined && updates[key] !== effect[key]) previous[key] = effect[key];
  }
  if (MARKER_FIELDS.some((key) => key in updates)) {
    updateOutsideMarkers({ ...effect, showMarkerOutside: false });
  }
  const updated = updateSavedEffect(effectId, updates);
  updateOutsideMarkers(updated);
  if (Object.keys(previous).length > 0) {
    conditionChanged(savedToRecord(findSavedEffect(effectId)), { previous });
  }
  syncSavedEffects();
  return { ok: true, effect: findSavedEffect(effectId) || updated };
}

/**
 * Sets the level of a levelled effect. Level 0 ends it as recovered.
 *
 * @param {string} effectId Saved-effect id.
 * @param {number} level New level.
 * @returns {{ok: boolean, effect?: SavedEffect, error?: string}} Result.
 */
export function setSavedLevel(effectId, level) {
  return updateSaved(effectId, { level: clampLevel(level) });
}

/**
 * Ends a saved effect: removes it with its rows and markers.
 *
 * @param {string} effectId Saved-effect id.
 * @param {'removed'|'recovered'} reason Why it ended.
 * @returns {boolean} True when there was one to end.
 */
export function endSaved(effectId, reason) {
  const effect = findSavedEffect(effectId);
  if (!effect) return false;
  const record = savedToRecord(effect);
  removeSavedEffect(effectId);
  clearSavedPresence(effect);
  conditionEnded(record, { reason });
  return true;
}

/**
 * Returns the saved effects that match a filter. Every field given must match.
 *
 * @param {object} filter {id, targetId, characterId, condition, reference, origin}.
 * @returns {SavedEffect[]} Matching effects.
 */
export function findSavedFor(filter) {
  const want = (key) => toText(filter[key]);
  const onToken = want('targetId') ? getSavedEffectsForToken(want('targetId')) : null;
  const checks = [
    (e) => !want('id') || e.id === want('id'),
    (e) => !onToken || onToken.includes(e),
    (e) => !want('characterId') || e.targetCharacterId === want('characterId'),
    (e) => !want('condition') || e.condition.toLowerCase() === want('condition').toLowerCase(),
    (e) => !want('reference') || e.reference === want('reference'),
    (e) => !want('origin') || e.origin === want('origin'),
  ];
  return getAllSavedEffects().filter((effect) => checks.every((check) => check(effect)));
}

/**
 * Ends a saved effect from a GM button and confirms it.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @param {'removed'|'recovered'} reason Why it ended.
 * @returns {void}
 */
function executeSavedEnd(playerId, effectId, reason) {
  const locale = getConfig().language;
  if (!endSaved(effectId, reason)) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }
  const message =
    reason === 'recovered'
      ? t('ui.msg.savedEffectRecovered', locale)
      : t('ui.msg.savedEffectRemoved', locale);
  whisper(playerId, t('ui.title.savedRemoved', locale), message);
}

/**
 * Handles --saved level <id> <+1|-1|n>.
 *
 * @param {string} playerId GM player id.
 * @param {string} rest Effect id and the level change.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executeSavedLevel(playerId, rest, locale) {
  const [id, change] = toText(rest).split(/\s+/);
  const effect = id ? findSavedEffect(id) : null;
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }
  const amount = Number(change);
  if (!change || !Number.isFinite(amount)) {
    whisperWarning(playerId, t('ui.msg.savedInvalidLevel', locale));
    return;
  }
  const relative = /^[+-]/.test(change);
  const result = setSavedLevel(id, relative ? effect.level + amount : amount);
  if (!result.ok) {
    whisperWarning(playerId, result.error);
    return;
  }
  const after = findSavedEffect(id);
  if (after) {
    showSavedEditMenu(playerId, after, locale);
  } else {
    whisper(playerId, t('ui.title.savedRemoved', locale), t('ui.msg.savedEffectRecovered', locale));
  }
}

/**
 * Tells the players about a public or masked saved effect. A public one is
 * told with its rules summary; a masked one by its public label only.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @returns {void}
 */
function executeSavedAnnounce(playerId, effectId) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect || effect.visibility === SAVED_VISIBILITY_GM) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }
  const token = getGraphicToken(savedToRecord(effect).targetTokenId);
  const line = t('ui.saved.announce', locale, {
    name: escapeHtml(token ? getPublicTokenName(token) : ''),
    label: escapeHtml(savedRowLabel(effect)),
  });
  const summary =
    effect.visibility === SAVED_VISIBILITY_MASKED ? '' : effectSummary(effect, locale);
  announceHtml(summary ? `${line}<br>${escapeHtml(summary)}` : line);
}

/**
 * Handles --saved party-combat on|off: shows (or stops showing) in combat
 * every saved effect of the characters players control.
 *
 * @param {string} playerId GM player id.
 * @param {string} value on or off.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function executePartyCombat(playerId, value, locale) {
  const on = isOn(value);
  let count = 0;
  for (const effect of getAllSavedEffects()) {
    const characterId =
      effect.targetCharacterId || toText(getGraphicToken(effect.targetTokenId)?.get('represents'));
    const character = characterId ? getObj('character', characterId) : null;
    if (character && toText(character.get('controlledby')) && effect.showInCombat !== on) {
      updateSavedEffect(effect.id, { showInCombat: on });
      count += 1;
    }
  }
  syncSavedEffects();
  whisper(
    playerId,
    t('ui.title.savedEffects', locale),
    t(on ? 'ui.msg.partyCombatOn' : 'ui.msg.partyCombatOff', locale, { count })
  );
}

// ---------------------------------------------------------------------------
// Edit
// ---------------------------------------------------------------------------

/**
 * Shows an edit menu for an existing saved effect.
 *
 * When update args are present (e.g. --gm-label, --public-label, --visibility)
 * applies them immediately instead of showing the menu.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @param {object} args Parsed command arguments.
 * @returns {void}
 */
function handleSavedEdit(playerId, effectId, args) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }

  const changes = savedEditChanges(args);
  if (Object.keys(changes).length > 0) {
    const result = updateSaved(effectId, changes);
    if (!result.ok) {
      whisperWarning(playerId, result.error);
      return;
    }
    whisper(playerId, t('ui.title.savedEdit', locale), t('ui.msg.savedEffectUpdated', locale));
    const updated = findSavedEffect(effectId);
    if (updated) showSavedEditMenu(playerId, updated, locale);
    return;
  }

  showSavedEditMenu(playerId, effect, locale);
}

// --saved edit flags and the fields they change.
const EDIT_FLAGS = Object.freeze({
  'gm-label': 'gmLabel',
  'public-label': 'publicLabel',
  visibility: 'visibility',
  other: 'other',
  scope: 'scope',
  combat: 'showInCombat',
  outside: 'showMarkerOutside',
  summary: 'summary',
  recovery: 'recovery',
  notes: 'gmNotes',
  marker: 'marker',
  level: 'level',
});

/**
 * Collects the changes a --saved edit command asks for.
 *
 * @param {object} args Parsed command arguments.
 * @returns {object} Changes by field.
 */
function savedEditChanges(args) {
  const changes = {};
  for (const [flag, field] of Object.entries(EDIT_FLAGS)) {
    if (args[flag] !== undefined) {
      changes[field] = args[flag] === true ? '' : args[flag];
    }
  }
  return changes;
}

/**
 * Whispers an edit-options card for a saved effect.
 *
 * @param {string} playerId GM player id.
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} locale Locale code.
 * @returns {void}
 */
function showSavedEditMenu(playerId, effect, locale) {
  const gmLabelCmd = buildCmd([
    `--saved edit ${effect.id}`,
    `--gm-label ?{${t('ui.saved.prompt.enterGmLabel', locale)}|${escapeQueryDefault(effect.gmLabel)}}`,
  ]);

  const publicLabelCmd = buildCmd([
    `--saved edit ${effect.id}`,
    `--public-label ?{${t('ui.saved.prompt.enterPublicLabel', locale)}|${escapeQueryDefault(effect.publicLabel)}}`,
  ]);

  const visPublicCmd = buildCmd([
    `--saved edit ${effect.id} --visibility ${SAVED_VISIBILITY_PUBLIC}`,
  ]);
  const visMaskedCmd = buildCmd([
    `--saved edit ${effect.id} --visibility ${SAVED_VISIBILITY_MASKED}`,
  ]);
  const visGmCmd = buildCmd([`--saved edit ${effect.id} --visibility ${SAVED_VISIBILITY_GM}`]);

  whisper(playerId, t('ui.title.savedEdit', locale), [
    heading(effectGmLabel(effect)),
    htmlTable(
      [t('ui.col.field', locale), t('ui.col.value', locale)],
      [
        [t('ui.saved.field.gmLabel', locale), code(effect.gmLabel || '')],
        [t('ui.saved.field.publicLabel', locale), code(effect.publicLabel || '')],
        [t('ui.saved.field.visibility', locale), code(visibilityLabel(effect.visibility, locale))],
      ]
    ),
    ...effectDetailLines(effect, locale),
    rawHtml('<br>'),
    heading(t('ui.heading.savedOptions', locale)),
    buildButtonGrid(savedOptionButtons(effect, locale), 2),
    rawHtml('<br>'),
    heading(t('ui.heading.editActions', locale)),
    buildButton(`${t('ui.saved.field.gmLabel', locale)}: ?{…}`, gmLabelCmd),
    buildButton(`${t('ui.saved.field.publicLabel', locale)}: ?{…}`, publicLabelCmd),
    rawHtml('<br>'),
    heading(t('ui.heading.visibility', locale)),
    buildButton(t('ui.saved.visibility.public', locale), visPublicCmd),
    buildButton(t('ui.saved.visibility.masked', locale), visMaskedCmd),
    buildButton(t('ui.saved.visibility.gm', locale), visGmCmd),
  ]);
}

/**
 * Builds the buttons that change where a saved effect belongs and how it shows.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} locale Locale code.
 * @returns {object[]} Buttons.
 */
function savedOptionButtons(effect, locale) {
  const edit = (flag, value) => buildCmd([`--saved edit ${effect.id} --${flag} ${value}`]);
  const query = (flag, promptKey, current) =>
    edit(flag, `?{${t(promptKey, locale)}|${escapeQueryDefault(current)}}`);
  const otherScope =
    effect.scope === SAVED_SCOPE_CHARACTER ? SAVED_SCOPE_TOKEN : SAVED_SCOPE_CHARACTER;
  const buttons = [
    buildButton(t(`ui.btn.scopeTo.${otherScope}`, locale), edit('scope', otherScope)),
    buildButton(
      t(effect.showInCombat ? 'ui.btn.combatOff' : 'ui.btn.combatOn', locale),
      edit('combat', String(!effect.showInCombat))
    ),
    buildButton(
      t(effect.showMarkerOutside ? 'ui.btn.outsideOff' : 'ui.btn.outsideOn', locale),
      edit('outside', String(!effect.showMarkerOutside))
    ),
    buildButton(
      `${t('ui.saved.field.summary', locale)}: ?{…}`,
      query('summary', 'ui.saved.prompt.enterSummary', effect.summary)
    ),
    buildButton(
      `${t('ui.saved.field.recovery', locale)}: ?{…}`,
      query('recovery', 'ui.saved.prompt.enterRecovery', effect.recovery)
    ),
    buildButton(
      `${t('ui.saved.field.gmNotes', locale)}: ?{…}`,
      query('notes', 'ui.saved.prompt.enterNotes', effect.gmNotes)
    ),
  ];
  if (effect.level > 0) {
    buttons.push(
      buildButton(t('ui.btn.levelUp', locale), buildCmd([`--saved level ${effect.id} +1`])),
      buildButton(t('ui.btn.levelDown', locale), buildCmd([`--saved level ${effect.id} -1`]))
    );
  }
  return buttons;
}

/**
 * Escapes a string to be safe as the default value in a Roll20 query prompt.
 *
 * @param {string} text Raw text.
 * @returns {string} Escaped text.
 */
function escapeQueryDefault(text) {
  return toText(text).replaceAll('|', '').replaceAll('}', '').replaceAll('{', '');
}

// ---------------------------------------------------------------------------
// Promote
// ---------------------------------------------------------------------------

/**
 * Shows a card with promote-visibility buttons for a saved effect.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @returns {void}
 */
function showSavedPromoteMenu(playerId, effectId) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }

  const publicCmd = buildCmd([
    `--saved promote ${effectId} --visibility ${SAVED_VISIBILITY_PUBLIC}`,
  ]);
  const maskedCmd = buildCmd([
    `--saved promote ${effectId} --visibility ${SAVED_VISIBILITY_MASKED}`,
  ]);
  const gmCmd = buildCmd([`--saved promote ${effectId} --visibility ${SAVED_VISIBILITY_GM}`]);

  whisper(playerId, t('ui.title.savedPromoted', locale), [
    heading(effectGmLabel(effect)),
    heading(t('ui.heading.promoteOptions', locale)),
    buildButton(t('ui.saved.visibility.public', locale), publicCmd),
    buildButton(t('ui.saved.visibility.masked', locale), maskedCmd),
    buildButton(t('ui.saved.visibility.gm', locale), gmCmd),
  ]);
}

/**
 * Promotes a saved effect to the Turn Tracker (or marks it GM-only active).
 *
 * Public: creates a Turn Tracker row using the full GM label.
 * Masked: creates a Turn Tracker row using the public label.
 * GM: no Turn Tracker row — the reminder system surfaces it to the GM.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @param {string} visibility Promotion visibility ("public"|"masked"|"gm").
 * @param {object} _args Parsed command arguments (reserved for future use).
 * @returns {void}
 */
function executeSavedPromote(playerId, effectId, visibility, _args) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }

  if (visibility === SAVED_VISIBILITY_GM) {
    // No Turn Tracker row — remind GM via the reminder system
    forgetPromotions(effectId);
    updateSaved(effectId, { visibility: SAVED_VISIBILITY_GM });
    whisper(playerId, t('ui.title.savedPromoted', locale), t('ui.msg.savedPromotedGm', locale));
    return;
  }

  // The row is a view of the saved record, linked to it, so a promotion of
  // an effect already carried into combat reuses that row.
  const tokenId = promotionTokenId(effect);
  const condition = tokenId ? promoteSaved(effect, tokenId, visibility) : null;
  if (!condition) {
    whisperError(playerId, t('ui.msg.tokenNotFound', locale));
    return;
  }

  const msg =
    visibility === SAVED_VISIBILITY_MASKED
      ? t('ui.msg.savedPromotedMasked', locale, {
          publicLabel: escapeHtml(effectPublicLabel(effect)),
        })
      : t('ui.msg.savedPromotedPublic', locale);

  whisper(playerId, t('ui.title.savedPromoted', locale), [
    msg,
    getTokenRowIds().includes(tokenId)
      ? t('ui.apply.turnInserted', locale)
      : t('ui.apply.turnAppended', locale),
  ]);
}

/**
 * Returns the token a promoted effect's row goes under: for a character's
 * effect, its token in the Turn Tracker when there is one.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @returns {string} Token id, or ''.
 */
function promotionTokenId(effect) {
  if (effect.scope === SAVED_SCOPE_CHARACTER) {
    const inTracker = getTokenRowIds().find(
      (id) => toText(getGraphicToken(id)?.get('represents')) === effect.targetCharacterId
    );
    if (inTracker) return inTracker;
  }
  return savedToRecord(effect).targetTokenId;
}

// ---------------------------------------------------------------------------
// Snooze
// ---------------------------------------------------------------------------

/**
 * Shows a snooze-options card for a saved effect.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @returns {void}
 */
function showSavedSnoozeMenu(playerId, effectId) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }

  /**
   * Builds a saved-effect snooze command.
   *
   * @param {'turn'|'rounds'|'combat'} scope Snooze scope.
   * @param {number} rounds Round count used for rounds scope.
   * @returns {string} Roll20 command text.
   */
  const snoozeCmd = (scope, rounds) => {
    const parts = [`--saved snooze ${effectId} --scope ${scope}`];
    if (rounds) parts.push(`--rounds ${rounds}`);
    return buildCmd(parts);
  };

  const clearCmd = buildCmd([`--saved snooze-clear ${effectId}`]);

  whisper(playerId, t('ui.title.savedSnoozed', locale), [
    heading(effectGmLabel(effect)),
    heading(t('ui.heading.snoozeOptions', locale)),
    buildButton(t('ui.saved.snooze.thisTurn', locale), snoozeCmd(SAVED_SNOOZE_TURN, 0)),
    buildButton(t('ui.saved.snooze.oneRound', locale), snoozeCmd(SAVED_SNOOZE_ROUNDS, 1)),
    buildButton(t('ui.saved.snooze.threeRounds', locale), snoozeCmd(SAVED_SNOOZE_ROUNDS, 3)),
    buildButton(t('ui.saved.snooze.thisCombat', locale), snoozeCmd(SAVED_SNOOZE_COMBAT, 0)),
    buildButton(t('ui.btn.clearSnooze', locale), clearCmd),
  ]);
}

/**
 * Applies a snooze to a saved effect.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @param {string} scope Snooze scope: "turn" | "rounds" | "combat".
 * @param {number} rounds Round count (used for rounds scope).
 * @param {string} [turnKey] Current turn signature (used for turn-scope snooze).
 * @returns {void}
 */
function executeSavedSnooze(playerId, effectId, scope, rounds, turnKey) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }

  let snooze;
  if (scope === SAVED_SNOOZE_TURN) {
    snooze = { scope: SAVED_SNOOZE_TURN, snoozedOnTurnKey: turnKey || '' };
  } else if (scope === SAVED_SNOOZE_ROUNDS) {
    snooze = { scope: SAVED_SNOOZE_ROUNDS, roundsRemaining: rounds > 0 ? rounds : 1 };
  } else {
    snooze = { scope: SAVED_SNOOZE_COMBAT };
  }

  updateSavedEffect(effectId, { snooze });

  let scopeLabel;
  if (scope === SAVED_SNOOZE_ROUNDS) {
    scopeLabel = t('ui.saved.snooze.rounds', locale, { n: snooze.roundsRemaining });
  } else if (scope === SAVED_SNOOZE_TURN) {
    scopeLabel = t('ui.saved.snooze.thisTurn', locale);
  } else {
    scopeLabel = t('ui.saved.snooze.thisCombat', locale);
  }

  whisper(
    playerId,
    t('ui.title.savedSnoozed', locale),
    t('ui.msg.savedSnoozed', locale, { scope: scopeLabel })
  );
}

/**
 * Clears the snooze on a saved effect.
 *
 * @param {string} playerId GM player id.
 * @param {string} effectId Saved-effect id.
 * @returns {void}
 */
function executeSnoozeClear(playerId, effectId) {
  const locale = getConfig().language;
  const effect = findSavedEffect(effectId);
  if (!effect) {
    whisperWarning(playerId, t('ui.msg.savedEffectNotFound', locale));
    return;
  }
  updateSavedEffect(effectId, { snooze: null });
  whisper(
    playerId,
    t('ui.title.savedSnoozeCleared', locale),
    t('ui.msg.savedSnoozeCleared', locale)
  );
}

// ---------------------------------------------------------------------------
// GM reminder system
// ---------------------------------------------------------------------------

/**
 * Returns true when a saved-effect reminder should be shown for the given turn key.
 *
 * Handles all snooze scopes and mutates snooze state when scopes expire.
 *
 * @param {SavedEffect} effect Saved-effect record.
 * @param {string} turnKey Current turn signature.
 * @returns {boolean} True when the reminder should fire.
 */
function shouldShowReminder(effect, turnKey) {
  if (!effect.snooze) return true;

  const { scope } = effect.snooze;

  if (scope === SAVED_SNOOZE_COMBAT) {
    return false;
  }

  if (scope === SAVED_SNOOZE_TURN) {
    if (effect.snooze.snoozedOnTurnKey === turnKey) {
      return false;
    }
    // Different turn — snooze expired
    updateSavedEffect(effect.id, { snooze: null });
    return true;
  }

  if (scope === SAVED_SNOOZE_ROUNDS) {
    const remaining = effect.snooze.roundsRemaining || 0;
    if (remaining > 0) {
      updateSavedEffect(effect.id, {
        snooze: { ...effect.snooze, roundsRemaining: remaining - 1 },
      });
      return false;
    }
    // Expired
    updateSavedEffect(effect.id, { snooze: null });
    return true;
  }

  return true;
}

/**
 * Fires GM reminders for any hidden (gm or masked) saved effects on the token
 * that just reached the top of the Turn Tracker.
 *
 * Deduplicates using lastReminderTurnKey so the same reminder is never shown
 * twice for the same top-of-turn state.
 *
 * @param {string} tokenId Token id now at the top of the turn order.
 * @param {string} tokenName Token display name.
 * @param {string} turnKey Current turn-order signature.
 * @returns {void}
 */
export function processSavedEffectReminders(tokenId, tokenName, turnKey) {
  const effects = getSavedEffectsForToken(tokenId);
  if (effects.length === 0) return;

  const locale = getConfig().language;
  const gmIds = getGmPlayerIds();
  if (!gmIds.length) return;

  const remindable = [];

  for (const effect of effects) {
    // Public effects are visible in the Turn Tracker — no separate reminder needed
    if (effect.visibility === SAVED_VISIBILITY_PUBLIC) continue;

    // Duplicate prevention for the same turn tick
    if (effect.lastReminderTurnKey === turnKey) continue;

    if (!shouldShowReminder(effect, turnKey)) continue;

    remindable.push(effect);
  }

  if (remindable.length === 0) return;

  // Stamp turn key so this batch is not repeated
  for (const effect of remindable) {
    updateSavedEffect(effect.id, { lastReminderTurnKey: turnKey });
  }

  const bodyLines = buildReminderCard(remindable, tokenName, locale);
  const primaryGmId = gmIds[0];
  whisper(primaryGmId, t('ui.title.hiddenEffects', locale, { name: tokenName }), bodyLines);
}

/**
 * Builds the body lines for a GM reminder card listing hidden saved effects.
 *
 * @param {SavedEffect[]} effects Effects to include in the card.
 * @param {string} tokenName Token display name.
 * @param {string} locale Locale code.
 * @returns {(string|object)[]} Body lines.
 */
function buildReminderCard(effects, tokenName, locale) {
  const lines = [t('ui.msg.hiddenEffectsReminder', locale, { name: tokenName })];

  for (const effect of effects) {
    lines.push(rawHtml('<br>'), heading(effectGmLabel(effect)));

    const rows = [
      [
        t('ui.saved.field.visibility', locale),
        escapeHtml(visibilityLabel(effect.visibility, locale)),
      ],
    ];

    if (effect.visibility === SAVED_VISIBILITY_MASKED && effect.publicLabel) {
      rows.push([t('ui.saved.field.publicLabel', locale), escapeHtml(effect.publicLabel)]);
    }

    if (effect.sourceTokenId) {
      const srcToken = getGraphicToken(effect.sourceTokenId);
      const srcName = srcToken ? getTokenName(srcToken) : effect.sourceTokenId;
      rows.push([t('ui.saved.field.source', locale), escapeHtml(srcName)]);
    }

    lines.push(htmlTable([t('ui.col.field', locale), t('ui.col.details', locale)], rows));

    const promoteCmd = buildCmd([`--saved promote ${effect.id}`]);
    const editCmd = buildCmd([`--saved edit ${effect.id}`]);
    const removeCmd = buildCmd([`--saved remove ${effect.id}`]);
    const snoozeCmd = buildCmd([`--saved snooze ${effect.id}`]);

    lines.push(
      buildButtonGrid(
        [
          buildButton(t('ui.btn.promoteSaved', locale), promoteCmd),
          buildButton(t('ui.btn.editSaved', locale), editCmd),
          buildButton(t('ui.btn.removeSaved', locale), removeCmd),
          buildButton(t('ui.btn.snoozeSaved', locale), snoozeCmd),
        ],
        2
      )
    );
  }

  return lines;
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/**
 * Builds rows for a two-column button table with blank-cell padding.
 *
 * @param {(string|object)[]} leftButtons Left-column button items.
 * @param {(string|object)[]} rightButtons Right-column button items.
 * @returns {(string|object)[][]} Table rows.
 */
function buildTwoColumnRows(leftButtons, rightButtons) {
  const maxRows = Math.max(leftButtons.length, rightButtons.length);
  const tableRows = [];
  for (let i = 0; i < maxRows; i += 1) {
    tableRows.push([
      i < leftButtons.length ? leftButtons[i] : '',
      i < rightButtons.length ? rightButtons[i] : '',
    ]);
  }
  return tableRows;
}
