import {
  BOSS_PRESETS,
  COLOR_ACCENT,
  COMMAND,
  DIRECTOR_CONFLICT_STATE_KEY,
  LEGACY_COMMAND,
  DECK_VIEW_KEYS,
  ENCOUNTER_NAME_RE,
  LAYER_GM,
  LAYER_MAP,
  LAYER_TOKEN,
  PARTY_PRESETS,
  SCRIPT_NAME,
  SCRIPT_VERSION,
  VALID_AC_BARS,
  VALID_CLEAR_BLOOD,
  VALID_HP_BARS,
} from './constants.js';
import { bloodInstalled, clearBlood, countBlood } from './blood.js';
import {
  hideSelectedTokens,
  moveSelectedToLayer,
  restoreSelectedPositions,
  revealSelectedTokens,
  saveSelectedPositions,
} from './battlefield.js';
import { applyBossPresetToSelected, isValidBossPreset, resolveBossPreset } from './bosses.js';
import {
  button,
  buildButtonGrid,
  buildButtonRows,
  buildDivider,
  buildRow,
  buildSectionLabel,
  textHtml,
  whisper,
  whisperError,
  whisperWarning,
} from './chat.js';
import {
  deleteEncounterTemplate,
  listEncounterNames,
  loadEncounter,
  saveEncounter,
} from './encounters.js';
import { handoutName, renameStatusHandout } from './handouts.js';
import {
  getCodeDirectionStyle,
  normalizeLocale,
  presetName,
  SUPPORTED_LOCALE_LIST,
  t,
} from './i18n.js';
import { installControlPanelHandout, installStatusHandout } from './journals.js';
import {
  clearStatusReport,
  refreshStatusReport,
  reportChangedTokens,
  reportSelectedTokens,
} from './reporting.js';
import {
  duplicateSelectedTokens,
  enumerateSelectedTokens,
  parseDuplicateCount,
} from './reinforcements.js';
import { resetAllTokens, resetCurrentPageTokens, resetSelectedTokens } from './reset.js';
import {
  applyScalingToSelected,
  isValidPartyPreset,
  parseAcModifier,
  parseHpPercent,
  parsePartySize,
  resolvePartyPreset,
  resolvePartyPresetBySize,
} from './scaling.js';
import {
  getConfig,
  getDeckView,
  getLastReinforcementIds,
  parseOnOff,
  setConfig,
  setDeckView,
  setLastReinforcementIds,
} from './state.js';
import { getSelectedTokens } from './tokens.js';
import {
  escapeHtml,
  formatMod,
  getGmPlayerIds,
  getGraphicToken,
  getPlayerPageId,
} from './utils.js';

// ---------------------------------------------------------------------------
// Pending scaling state (per-player session state — not persisted)
// ---------------------------------------------------------------------------

/** @type {Map<string, { hp: number, ac: number }>} */
const pendingScaling = new Map();

/**
 * Returns the pending scaling profile for a player, defaulting to 100/0.
 *
 * @param {string} playerId Player ID.
 * @returns {{ hp: number, ac: number }} Pending scaling.
 */
function getPendingScaling(playerId) {
  return pendingScaling.get(playerId) || { hp: 100, ac: 0 };
}

/**
 * Updates one or more fields in the pending scaling profile for a player.
 *
 * @param {string} playerId Player ID.
 * @param {object} updates Partial update ({ hp, ac }).
 * @returns {{ hp: number, ac: number }} Updated pending scaling.
 */
function updatePendingScaling(playerId, updates) {
  const current = getPendingScaling(playerId);
  const next = { ...current, ...updates };
  pendingScaling.set(playerId, next);
  return next;
}

/**
 * Returns the current locale for a player, from the persisted config.
 *
 * @returns {string} Locale code.
 */
function locale() {
  return getConfig().language;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

// The player ID Roll20 gives chat messages sent by other Mods.
const API_PLAYER_ID = 'API';

// Commands other Mods (traps, tasks, cards) may send. They change tokens the
// Mod names with --ids; settings, handouts and menus stay with the GM.
const MOD_COMMANDS = new Set([
  'scale',
  'boss',
  'reinforce',
  'layer',
  'hide',
  'reveal',
  'position',
  'encounter',
  'reset',
  'blood',
]);

/**
 * Tells whether a chat message is a command, as a whole word: `!cedhide` is
 * not `!ced`, and may belong to another Mod.
 *
 * @param {string} content Chat message.
 * @param {string} command Command word.
 * @returns {boolean} True when the message is that command.
 */
function isCommand(content, command) {
  return content.split(/\s/, 1)[0] === command;
}

/**
 * Takes `--ids id1,id2` (or `--ids id1 id2`) out of the arguments.
 *
 * @param {string[]} args Command arguments.
 * @returns {{args: string[], ids: string[]|null}} The other arguments, and the IDs when given.
 */
export function takeIds(args) {
  const at = args.indexOf('--ids');
  if (at === -1) {
    return { args, ids: null };
  }
  let end = at + 1;
  while (end < args.length && !args[end].startsWith('--')) {
    end++;
  }
  const ids = args
    .slice(at + 1, end)
    .flatMap((a) => a.split(','))
    .map((a) => a.trim())
    .filter(Boolean);
  return { args: [...args.slice(0, at), ...args.slice(end)], ids };
}

/**
 * Checks who sent a command and works out what to run.
 *
 * A GM may send any command. Another Mod (Roll20 gives its messages the
 * player ID "API") may send the token commands in MOD_COMMANDS; their replies
 * are whispered to the first GM. `--ids` names the tokens in place of the
 * selection, so a Mod (which has no selection) can say which tokens to change.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} prefix The command word that was used.
 * @returns {{msg: object, args: string[], playerId: string}|null} What to run, or null to ignore it.
 */
export function prepareCommand(msg, prefix) {
  const fromMod = msg.playerid === API_PLAYER_ID;
  if (!fromMod && !playerIsGM(msg.playerid)) {
    return null;
  }
  const words = (msg.content || '').slice(prefix.length).trim().split(/\s+/).filter(Boolean);
  const { args, ids } = takeIds(words);
  if (fromMod && !MOD_COMMANDS.has(args[0])) {
    log(
      `[${SCRIPT_NAME}] Ignored "${prefix} ${args[0] || ''}" from a Mod: only token commands are accepted from Mods.`
    );
    return null;
  }
  const playerId = fromMod ? getGmPlayerIds()[0] || msg.playerid : msg.playerid;
  const routed = ids ? { ...msg, selected: ids.map((id) => ({ _id: id, _type: 'graphic' })) } : msg;
  return { msg: routed, args, playerId };
}

/**
 * Handles incoming chat messages, routing !ced commands to sub-handlers.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function handleInput(msg) {
  if (msg.type !== 'api') {
    return;
  }

  const rawContent = msg.content || '';
  if (!isCommand(rawContent, COMMAND)) {
    return;
  }

  const prepared = prepareCommand(msg, COMMAND);
  if (!prepared) {
    return;
  }
  const { args, playerId } = prepared;

  try {
    routeCommand(prepared.msg, args, playerId);
  } catch (error) {
    log(`[${SCRIPT_NAME}] Command error: ${error.message}`);
    whisperError(
      playerId,
      t('errors.unexpectedError', locale(), { message: error.message }),
      t('errors.unexpectedErrorHint', locale())
    );
  }
}

/**
 * Handles the legacy `!director` command for backward compatibility with v1.0.0.
 *
 * If the Director script (the community mod that also uses `!director`) is
 * detected via its state key, only a deprecation whisper is sent and the
 * command is NOT processed — the other mod will handle it.
 *
 * If the Director script is NOT installed, the command is forwarded to the
 * normal router so existing v1.0.0 macros continue to work.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function handleLegacyInput(msg) {
  if (msg.type !== 'api') {
    return;
  }

  const rawContent = msg.content || '';
  if (!isCommand(rawContent, LEGACY_COMMAND)) {
    return;
  }

  const prepared = prepareCommand(msg, LEGACY_COMMAND);
  if (!prepared) {
    return;
  }
  const { args, playerId } = prepared;

  // Detect whether the Director community mod is also loaded by checking its
  // known state namespace.  We intentionally access the global `state` object
  // directly here because there is no Roll20 API to introspect other scripts.
  const directorConflict = globalThis.state?.[DIRECTOR_CONFLICT_STATE_KEY] !== undefined;

  if (directorConflict) {
    // Another mod owns !director — just notify the GM and bail out.
    whisperWarning(
      playerId,
      t('errors.directorConflict', locale(), { legacy: LEGACY_COMMAND, command: COMMAND })
    );
    return;
  }

  // No conflict — forward to the normal router as a transparent alias.
  try {
    routeCommand(prepared.msg, args, playerId);
  } catch (error) {
    log(`[${SCRIPT_NAME}] Legacy command error: ${error.message}`);
    whisperError(
      playerId,
      t('errors.unexpectedError', locale(), { message: error.message }),
      t('errors.unexpectedErrorHint', locale())
    );
  }
}

/**
 * Routes a parsed command to the appropriate handler.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Command arguments (subcommands and parameters).
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function routeCommand(msg, args, playerId) {
  const [sub, ...rest] = args;

  if (!sub) {
    showMainMenu(playerId);
    return;
  }

  switch (sub) {
    case 'scale':
      handleScale(msg, rest, playerId);
      break;
    case 'boss':
      handleBoss(msg, rest, playerId);
      break;
    case 'reinforce':
      handleReinforce(msg, rest, playerId);
      break;
    case 'layer':
      handleLayer(msg, rest, playerId);
      break;
    case 'hide':
      handleHide(msg, playerId);
      break;
    case 'reveal':
      handleReveal(msg, playerId);
      break;
    case 'position':
      handlePosition(msg, rest, playerId);
      break;
    case 'encounter':
      handleEncounter(msg, rest, playerId);
      break;
    case 'reset':
      handleReset(msg, rest, playerId);
      break;
    case 'blood':
      handleBlood(rest, playerId);
      break;
    case 'report':
      handleReport(msg, rest, playerId);
      break;
    case 'deck':
      handleDeck(rest, playerId);
      break;
    case 'journal':
      handleJournal(rest, playerId);
      break;
    case 'config':
      handleConfig(rest, playerId);
      break;
    case 'help':
      showHelp(playerId);
      break;
    default:
      whisperError(
        playerId,
        t('errors.unknownCommand', locale(), { sub }),
        t('errors.unknownCommandHint', locale())
      );
  }
}

// ---------------------------------------------------------------------------
// Sub-handlers
// ---------------------------------------------------------------------------

/**
 * Handles !ced scale ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'scale'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleScale(msg, args, playerId) {
  const [action, value] = args;
  const lang = locale();
  const handlers = {
    preset: () => handleScalePreset(msg, playerId, lang, value),
    party: () => handleScaleParty(msg, playerId, lang, value),
    hp: () => handleScaleHp(msg, playerId, lang, value),
    ac: () => handleScaleAc(msg, playerId, lang, value),
    // Damage scaling was removed in 1.0.2; explain rather than report an unknown action.
    damage: () => whisperWarning(playerId, t('errors.damageScalingRemoved', lang)),
    apply: () => handleScaleApply(msg, playerId, lang),
  };

  if (Object.hasOwn(handlers, action)) {
    handlers[action]();
    return;
  }

  whisperError(
    playerId,
    t('errors.unknownScaleAction', lang, { action }),
    t('errors.scaleActionHint', lang)
  );
}

/**
 * Applies a named scaling preset to pending state and selected tokens.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @param {string} presetKey Party preset key.
 * @returns {void}
 */
function handleScalePreset(msg, playerId, lang, presetKey) {
  if (!isValidPartyPreset(presetKey)) {
    whisperError(
      playerId,
      t('errors.unknownPartyPreset', lang, { preset: presetKey }),
      t('errors.partyPresetHint', lang, { presets: Object.keys(PARTY_PRESETS).join(', ') })
    );
    return;
  }

  const preset = resolvePartyPreset(presetKey);
  updatePendingScaling(playerId, { hp: preset.hp, ac: preset.ac });
  const tokens = getSelectedTokens(msg);

  if (tokens.length > 0) {
    const result = applyScalingToSelected(msg, preset, `preset:${presetKey}`);
    whisper(
      playerId,
      t('titles.scalingApplied', lang),
      [
        buildRow(t('labels.preset', lang), presetName(preset, lang)),
        buildRow(t('labels.hp', lang), `${preset.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(preset.ac)),
        buildDivider(),
        buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
      ].join('')
    );
    return;
  }

  whisper(
    playerId,
    t('titles.scalingPresetReady', lang),
    [
      buildRow(t('labels.hp', lang), `${preset.hp}%`),
      buildRow(t('labels.ac', lang), formatMod(preset.ac)),
      buildDivider(),
      `<div style="font-size:0.85em">${escapeHtml(t('confirm.scalingPresetPending', lang))}</div>`,
      buildButtonGrid(
        [button(t('ui.applyScalingButton', lang), `${COMMAND} scale apply`, { primary: true })],
        1
      ),
    ].join('')
  );
}

/**
 * Resolves nearest preset by party size and applies/queues it.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @param {string} partySizeRaw Raw party-size argument.
 * @returns {void}
 */
function handleScaleParty(msg, playerId, lang, partySizeRaw) {
  const parsed = parsePartySize(partySizeRaw);
  if (!parsed.valid) {
    whisperError(
      playerId,
      t('errors.invalidPartySize', lang, { value: partySizeRaw }),
      t('chat.example', lang, { command: `${COMMAND} scale party 6` })
    );
    return;
  }

  const preset = resolvePartyPresetBySize(parsed.value);
  updatePendingScaling(playerId, { hp: preset.hp, ac: preset.ac });
  const tokens = getSelectedTokens(msg);

  if (tokens.length > 0) {
    const result = applyScalingToSelected(msg, preset, `party:${parsed.value}`);
    whisper(
      playerId,
      t('titles.scalingApplied', lang),
      [
        buildRow(t('labels.nearestPreset', lang), presetName(preset, lang)),
        buildRow(t('labels.hp', lang), `${preset.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(preset.ac)),
        buildDivider(),
        buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
      ].join('')
    );
    return;
  }

  whisper(
    playerId,
    t('titles.partySize', lang, { size: parsed.value }),
    [
      buildRow(t('labels.nearestPreset', lang), presetName(preset, lang)),
      buildRow(t('labels.hp', lang), `${preset.hp}%`),
      buildRow(t('labels.ac', lang), formatMod(preset.ac)),
      buildDivider(),
      `<div style="font-size:0.85em">${escapeHtml(t('confirm.scalingPresetPending', lang))}</div>`,
      buildButtonGrid(
        [button(t('ui.applyScalingButton', lang), `${COMMAND} scale apply`, { primary: true })],
        1
      ),
    ].join('')
  );
}

/**
 * Updates pending HP percentage and applies/queues scaling.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @param {string} hpRaw Raw HP percentage argument.
 * @returns {void}
 */
function handleScaleHp(msg, playerId, lang, hpRaw) {
  const parsed = parseHpPercent(hpRaw);
  if (!parsed.valid) {
    whisperError(
      playerId,
      t('errors.invalidHpPercent', lang, { value: hpRaw }),
      t('chat.example', lang, { command: `${COMMAND} scale hp 150` })
    );
    return;
  }

  const next = updatePendingScaling(playerId, { hp: parsed.value });
  reportScaleProfileUpdate(msg, playerId, lang, next, t('titles.hpUpdated', lang), 'scale:hp');
}

/**
 * Updates pending AC modifier and applies/queues scaling.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @param {string} acRaw Raw AC modifier argument.
 * @returns {void}
 */
function handleScaleAc(msg, playerId, lang, acRaw) {
  const parsed = parseAcModifier(acRaw);
  if (!parsed.valid) {
    whisperError(
      playerId,
      t('errors.invalidAcModifier', lang, { value: acRaw }),
      t('chat.example', lang, { command: `${COMMAND} scale ac +2` })
    );
    return;
  }

  const next = updatePendingScaling(playerId, { ac: parsed.value });
  reportScaleProfileUpdate(msg, playerId, lang, next, t('titles.acUpdated', lang), 'scale:ac');
}

/**
 * Applies the player's pending scaling profile to selected tokens.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @returns {void}
 */
function handleScaleApply(msg, playerId, lang) {
  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }

  const profile = getPendingScaling(playerId);
  const result = applyScalingToSelected(msg, profile, 'scale:apply');
  whisper(
    playerId,
    t('titles.scalingApplied', lang),
    [
      buildRow(t('labels.hp', lang), `${profile.hp}%`),
      buildRow(t('labels.ac', lang), formatMod(profile.ac)),
      buildDivider(),
      buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
    ].join('')
  );
}

/**
 * Applies scaling immediately when tokens are selected, otherwise queues
 * the values and shows the pending profile card.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @param {{ hp: number, ac: number }} profile Scaling profile.
 * @param {string} pendingTitle Card title used when no tokens are selected.
 * @param {string} operation Operation label stored in token records.
 * @returns {void}
 */
function reportScaleProfileUpdate(msg, playerId, lang, profile, pendingTitle, operation) {
  const tokens = getSelectedTokens(msg);
  if (tokens.length > 0) {
    const result = applyScalingToSelected(msg, profile, operation);
    whisper(
      playerId,
      t('titles.scalingApplied', lang),
      [
        buildRow(t('labels.hp', lang), `${profile.hp}%`),
        buildRow(t('labels.ac', lang), formatMod(profile.ac)),
        buildDivider(),
        buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
      ].join('')
    );
    return;
  }

  whisper(
    playerId,
    pendingTitle,
    [
      buildRow(t('labels.hp', lang), `${profile.hp}%`),
      buildRow(t('labels.ac', lang), formatMod(profile.ac)),
      buildDivider(),
      buildButtonGrid(
        [button(t('ui.applyScalingButton', lang), `${COMMAND} scale apply`, { primary: true })],
        1
      ),
    ].join('')
  );
}

/**
 * Handles !ced boss ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'boss'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleBoss(msg, args, playerId) {
  const [presetKey] = args;
  const lang = locale();

  if (!presetKey) {
    whisperError(
      playerId,
      t('errors.missingBossPreset', lang),
      t('errors.missingBossPresetHint', lang, { presets: Object.keys(BOSS_PRESETS).join(', ') })
    );
    return;
  }

  if (!isValidBossPreset(presetKey)) {
    whisperError(
      playerId,
      t('errors.unknownBossPreset', lang, { preset: presetKey }),
      t('errors.unknownBossPresetHint', lang, { presets: Object.keys(BOSS_PRESETS).join(', ') })
    );
    return;
  }

  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }

  const result = applyBossPresetToSelected(msg, presetKey);
  const preset = resolveBossPreset(presetKey);

  whisper(
    playerId,
    t('titles.bossPreset', lang, { preset: presetName(preset, lang) }),
    [
      buildRow(
        t('labels.hp', lang),
        preset.hpMode === 'set' ? t('labels.hpSetTo', lang, { hp: preset.hp }) : `${preset.hp}%`
      ),
      buildRow(t('labels.acModifier', lang), preset.ac >= 0 ? `+${preset.ac}` : String(preset.ac)),
      buildDivider(),
      buildRow(t('labels.appliedTo', lang), `${result.applied.length}`),
    ].join('')
  );
}

/**
 * Handles !ced reinforce ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'reinforce'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleReinforce(msg, args, playerId) {
  const [action, value] = args;
  const lang = locale();
  const handlers = {
    duplicate: () => handleReinforceDuplicate(msg, playerId, lang, value),
    show: () => handleReinforceShow(playerId, lang),
    enumerate: () => handleReinforceEnumerate(msg, playerId, lang),
  };

  if (Object.hasOwn(handlers, action)) {
    handlers[action]();
    return;
  }

  whisperError(
    playerId,
    t('errors.unknownReinforceAction', lang, { action }),
    t('errors.reinforceActionHint', lang)
  );
}

/**
 * Handles token duplication workflow for reinforce command.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @param {string} countRaw Raw duplicate count argument.
 * @returns {void}
 */
function handleReinforceDuplicate(msg, playerId, lang, countRaw) {
  const parsed = parseDuplicateCount(countRaw);
  if (!parsed.valid) {
    whisperError(
      playerId,
      t('errors.invalidDuplicateCount', lang, { value: countRaw }),
      t('chat.example', lang, { command: `${COMMAND} reinforce duplicate 3` })
    );
    return;
  }

  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }

  const result = duplicateSelectedTokens(msg, parsed.value);
  if (result.limitHit) {
    whisperError(
      playerId,
      t('errors.duplicateBurstLimit', lang, {
        requested: result.requested,
        limit: result.limit,
      })
    );
    return;
  }

  setLastReinforcementIds(result.createdIds);
  whisper(
    playerId,
    t('titles.reinforcementsCreated', lang),
    [
      buildRow(t('labels.copiesPerToken', lang), String(parsed.value)),
      buildRow(t('labels.totalCreated', lang), String(result.created)),
      buildDivider(),
      ...result.names.map((n) => `<div style="font-size:0.85em">• ${textHtml(n)}</div>`),
      result.created > 0
        ? buildButtonGrid(
            [
              button(t('ui.revealReinforcements', lang), `${COMMAND} reinforce show`, {
                primary: true,
              }),
            ],
            1
          )
        : '',
      result.failedNames.length > 0
        ? [
            buildDivider(),
            buildRow(t('labels.duplicateFailed', lang), String(result.failedCount)),
            ...result.failedNames.map(
              (n) => `<div style="font-size:0.85em">• ${textHtml(n)}</div>`
            ),
            `<div style="font-size:0.8em;margin-top:4px;opacity:0.75">${escapeHtml(t('labels.duplicateFailedHint', lang))}</div>`,
          ].join('')
        : '',
    ].join('')
  );
}

/**
 * Reveals the most recently created reinforcement tokens.
 *
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @returns {void}
 */
function handleReinforceShow(playerId, lang) {
  const ids = getLastReinforcementIds();
  if (!ids.length) {
    whisperError(
      playerId,
      t('errors.noReinforcementsToReveal', lang),
      t('errors.noReinforcementsToRevealHint', lang)
    );
    return;
  }

  let moved = 0;
  for (const id of ids) {
    const token = getGraphicToken(id);
    if (token) {
      token.set('layer', 'objects');
      moved++;
    }
  }

  whisper(
    playerId,
    t('titles.tokensRevealed', lang),
    buildRow(t('labels.moved', lang), String(moved))
  );
}

/**
 * Enumerates selected token names for reinforcement numbering.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @returns {void}
 */
function handleReinforceEnumerate(msg, playerId, lang) {
  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }

  const result = enumerateSelectedTokens(msg);
  whisper(
    playerId,
    t('titles.tokensNumbered', lang),
    [
      buildRow(t('labels.renamed', lang), String(result.renamed.length)),
      buildDivider(),
      ...result.renamed.map((n) => `<div style="font-size:0.85em">• ${textHtml(n)}</div>`),
    ].join('')
  );
}

/**
 * Handles !ced layer ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'layer'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleLayer(msg, args, playerId) {
  const [layerArg] = args;
  const lang = locale();
  const layerMap = { token: LAYER_TOKEN, gm: LAYER_GM, map: LAYER_MAP };

  if (!Object.hasOwn(layerMap, layerArg)) {
    whisperError(
      playerId,
      t('errors.unknownLayer', lang, { layer: layerArg }),
      t('errors.layerHint', lang)
    );
    return;
  }

  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }

  const result = moveSelectedToLayer(msg, layerMap[layerArg]);
  whisper(
    playerId,
    t('titles.layerChanged', lang),
    [
      buildRow(t('labels.layer', lang), layerArg),
      buildRow(t('labels.moved', lang), String(result.moved.length)),
    ].join('')
  );
}

/**
 * Handles !ced hide command.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleHide(msg, playerId) {
  const lang = locale();
  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }
  const result = hideSelectedTokens(msg);
  whisper(
    playerId,
    t('titles.tokensHidden', lang),
    buildRow(t('labels.hidden', lang), String(result.hidden.length))
  );
}

/**
 * Handles !ced reveal command.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleReveal(msg, playerId) {
  const lang = locale();
  const tokens = getSelectedTokens(msg);
  if (tokens.length === 0) {
    whisperWarning(playerId, t('errors.noTokensSelected', lang));
    return;
  }
  const result = revealSelectedTokens(msg);
  whisper(
    playerId,
    t('titles.tokensRevealed', lang),
    buildRow(t('labels.revealed', lang), String(result.revealed.length))
  );
}

/**
 * Handles !ced position ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'position'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handlePosition(msg, args, playerId) {
  const [action] = args;
  const lang = locale();

  switch (action) {
    case 'save': {
      const tokens = getSelectedTokens(msg);
      if (tokens.length === 0) {
        whisperWarning(playerId, t('errors.noTokensSelected', lang));
        return;
      }
      const result = saveSelectedPositions(msg);
      whisper(
        playerId,
        t('titles.positionsSaved', lang),
        buildRow(t('labels.saved', lang), String(result.saved.length))
      );
      break;
    }

    case 'restore': {
      const tokens = getSelectedTokens(msg);
      if (tokens.length === 0) {
        whisperWarning(playerId, t('errors.noTokensSelected', lang));
        return;
      }
      const result = restoreSelectedPositions(msg);
      const parts = [buildRow(t('labels.restored', lang), String(result.restored.length))];
      if (result.noSave.length > 0) {
        parts.push(buildRow(t('labels.noSavedPosition', lang), String(result.noSave.length)));
      }
      whisper(playerId, t('titles.positionsRestored', lang), parts.join(''));
      break;
    }

    default:
      whisperError(
        playerId,
        t('errors.unknownPositionAction', lang, { action }),
        t('errors.positionActionHint', lang)
      );
  }
}

/**
 * Handles !ced encounter ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'encounter'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleEncounter(msg, args, playerId) {
  const [action, ...nameParts] = args;
  // Multi-word names (e.g. "My Encounter") are intentionally joined back from
  // the split args. Buttons in the encounter list emit the full name as trailing
  // arguments, and the command router splits on whitespace — joining here is the
  // correct inverse. ENCOUNTER_NAME_RE prevents characters that could cause
  // ambiguous splits or injection.
  const name = nameParts.join(' ');
  const lang = locale();

  // Validate name for operations that require one
  const nameRequired = action === 'save' || action === 'load' || action === 'delete';
  if (nameRequired) {
    if (!name) {
      whisperError(
        playerId,
        t('errors.encounterNameRequired', lang),
        t('errors.encounterNameRequiredHint', lang)
      );
      return;
    }
    // JavaScript would take a template called __proto__ for the object's prototype
    if (!ENCOUNTER_NAME_RE.test(name) || name === '__proto__') {
      whisperError(
        playerId,
        t('errors.invalidEncounterName', lang, { name }),
        t('errors.invalidEncounterNameHint', lang)
      );
      return;
    }
  }

  switch (action) {
    case 'save': {
      const pageId = getPlayerPageId(playerId);
      const result = saveEncounter(name, pageId);
      whisper(
        playerId,
        t('titles.encounterSaved', lang),
        [
          buildRow(t('labels.name', lang), result.name),
          buildRow(t('labels.tokensCaptured', lang), String(result.tokenCount)),
        ].join('')
      );
      break;
    }

    case 'load': {
      const result = loadEncounter(name);
      if (result.notFound) {
        whisperError(
          playerId,
          t('errors.encounterNotFound', lang, { name }),
          t('errors.encounterNotFoundHint', lang)
        );
        return;
      }
      const parts = [
        buildRow(t('labels.loaded', lang), name),
        buildRow(t('labels.restored', lang), String(result.restored)),
      ];
      if (result.missing > 0) {
        parts.push(buildRow(t('labels.missingTokens', lang), String(result.missing)));
      }
      // The fight starts again on the page the encounter was saved on.
      parts.push(...bloodFollowUp(result.pageId || getPlayerPageId(playerId), lang));
      whisper(playerId, t('titles.encounterLoaded', lang), parts.join(''));
      break;
    }

    case 'delete': {
      const result = deleteEncounterTemplate(name);
      if (!result.deleted) {
        whisperError(
          playerId,
          t('errors.encounterNotFound', lang, { name }),
          t('errors.encounterNotFoundHint', lang)
        );
        return;
      }
      whisper(
        playerId,
        t('titles.encounterDeleted', lang),
        buildRow(t('labels.deleted', lang), result.name)
      );
      break;
    }

    case 'list': {
      const names = listEncounterNames();
      if (names.length === 0) {
        whisper(
          playerId,
          t('titles.savedEncounters', lang),
          `<div style="font-style:italic">${escapeHtml(t('labels.noEncountersSaved', lang))}</div>`
        );
        return;
      }
      // Name on the left, Load and Delete in two fixed-width columns on the right
      const rows = names.map((n) => ({
        label: n,
        buttons: [
          button(t('ui.load', lang), `${COMMAND} encounter load ${n}`),
          button(t('ui.delete', lang), `${COMMAND} encounter delete ${n}`),
        ],
      }));
      whisper(
        playerId,
        t('titles.savedEncounters', lang),
        buildButtonRows(rows, { widths: ENCOUNTER_BUTTON_PX })
      );
      break;
    }

    default:
      whisperError(
        playerId,
        t('errors.unknownEncounterAction', lang, { action }),
        t('errors.encounterActionHint', lang)
      );
  }
}

/**
 * Deals with blood laid by the Blood and Honor Mod after a page reset, a full
 * reset or a loaded encounter, as the Clear blood setting says: clears it and
 * reports the count, offers a button, or leaves it alone.
 *
 * @param {string} pageId Page ID, or '' for every page.
 * @param {string} lang Locale code.
 * @returns {string[]} HTML parts to add to the card (none when there is nothing to say).
 */
function bloodFollowUp(pageId, lang) {
  if (!bloodInstalled()) {
    return [];
  }
  const mode = getConfig().clearBlood;
  if (mode === 'off') {
    return [];
  }
  if (mode === 'always') {
    const removed = clearBlood(pageId);
    return removed > 0 ? [buildRow(t('labels.bloodRemoved', lang), String(removed))] : [];
  }
  const count = countBlood(pageId);
  if (count === 0) {
    return [];
  }
  const scope = pageId ? `page ${pageId}` : 'all';
  return [
    buildDivider(),
    buildButtonGrid(
      [button(t('ui.clearBloodCount', lang, { count }), `${COMMAND} blood clear ${scope}`)],
      1
    ),
  ];
}

/**
 * Handles !ced blood clear [page [pageId] | all]: removes blood laid by the
 * Blood and Honor Mod.
 *
 * @param {string[]} args Remaining arguments after 'blood'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleBlood(args, playerId) {
  const [action, scope = 'page', wantedPage] = args;
  const lang = locale();
  if (action !== 'clear' || (scope !== 'page' && scope !== 'all')) {
    whisperError(
      playerId,
      t('errors.unknownBloodAction', lang, { action: [action, args[1]].filter(Boolean).join(' ') }),
      t('errors.bloodActionHint', lang)
    );
    return;
  }
  if (!bloodInstalled()) {
    whisperWarning(playerId, t('errors.bloodNotInstalled', lang));
    return;
  }
  let pageId = '';
  if (scope === 'page') {
    pageId = wantedPage && getObj('page', wantedPage) ? wantedPage : getPlayerPageId(playerId);
  }
  const removed = clearBlood(pageId);
  whisper(
    playerId,
    t('titles.bloodCleared', lang),
    buildRow(t('labels.bloodRemoved', lang), String(removed))
  );
}

/**
 * Handles !ced reset ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'reset'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleReset(msg, args, playerId) {
  const [scope] = args;
  const lang = locale();

  switch (scope) {
    case 'selected': {
      const tokens = getSelectedTokens(msg);
      if (tokens.length === 0) {
        whisperWarning(playerId, t('errors.noTokensSelected', lang));
        return;
      }
      const result = resetSelectedTokens(msg);
      const parts = [buildRow(t('labels.reset', lang), String(result.reset.length))];
      if (result.notTracked.length > 0) {
        parts.push(buildRow(t('labels.notTracked', lang), String(result.notTracked.length)));
      }
      whisper(playerId, t('titles.tokensReset', lang), parts.join(''));
      break;
    }

    case 'page': {
      const pageId = getPlayerPageId(playerId);
      const result = resetCurrentPageTokens(pageId);
      const parts = [buildRow(t('labels.reset', lang), String(result.reset))];
      if (result.missing > 0) {
        parts.push(buildRow(t('labels.missingTokens', lang), String(result.missing)));
      }
      parts.push(...bloodFollowUp(pageId, lang));
      whisper(playerId, t('titles.pageReset', lang), parts.join(''));
      break;
    }

    case 'all': {
      const result = resetAllTokens();
      const parts = [buildRow(t('labels.reset', lang), String(result.reset))];
      if (result.missing > 0) {
        parts.push(buildRow(t('labels.missingTokens', lang), String(result.missing)));
      }
      parts.push(...bloodFollowUp('', lang));
      whisper(playerId, t('titles.allReset', lang), parts.join(''));
      break;
    }

    default:
      whisperError(
        playerId,
        t('errors.unknownResetScope', lang, { scope }),
        t('errors.resetScopeHint', lang)
      );
  }
}

/**
 * Handles !ced report ... commands.
 *
 * @param {object} msg Roll20 chat message.
 * @param {string[]} args Remaining arguments after 'report'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleReport(msg, args, playerId) {
  const [action] = args;
  const lang = locale();

  switch (action) {
    case 'refresh': {
      const result = refreshStatusReport(getPlayerPageId(playerId));
      whisper(
        playerId,
        t('titles.reportUpdated', lang),
        buildRow(t('labels.tokensInReport', lang), String(result.tokenCount))
      );
      break;
    }

    case 'selected': {
      const result = reportSelectedTokens(msg, getPlayerPageId(playerId));
      whisper(
        playerId,
        t('titles.reportUpdated', lang),
        buildRow(t('labels.selectedTokensInReport', lang), String(result.tokenCount))
      );
      break;
    }

    case 'changed': {
      const result = reportChangedTokens(getPlayerPageId(playerId));
      whisper(
        playerId,
        t('titles.reportUpdated', lang),
        buildRow(t('labels.changedTokensInReport', lang), String(result.tokenCount))
      );
      break;
    }

    case 'clear': {
      clearStatusReport();
      whisper(
        playerId,
        t('titles.reportCleared', lang),
        escapeHtml(t('confirm.reportCleared', lang))
      );
      break;
    }

    default:
      whisperError(
        playerId,
        t('errors.unknownReportAction', lang, { action }),
        t('errors.reportActionHint', lang)
      );
  }
}

/**
 * Handles !ced deck [view] commands.
 * Rebuilds the Command Deck journal in the specified or stored view.
 *
 * @param {string[]} args Remaining arguments after 'deck'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleDeck(args, playerId) {
  const [viewArg] = args;
  const lang = locale();

  let view;
  if (!viewArg) {
    // No argument: use the stored view (falls back to default via getDeckView).
    view = getDeckView();
  } else if (DECK_VIEW_KEYS.includes(viewArg)) {
    view = viewArg;
  } else {
    whisperError(
      playerId,
      t('errors.unknownDeckView', lang, { view: viewArg }),
      t('errors.deckViewHint', lang)
    );
    return;
  }

  setDeckView(view);
  installControlPanelHandout(view);
  whisper(
    playerId,
    t('titles.deckUpdated', lang),
    escapeHtml(t('confirm.deckUpdated', lang, { view }))
  );
}

/**
 * Handles !ced journal ... commands.
 *
 * @param {string[]} args Remaining arguments after 'journal'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleJournal(args, playerId) {
  const [action] = args;
  const lang = locale();

  if (action === 'rebuild') {
    installControlPanelHandout(getDeckView());
    installStatusHandout();
    whisper(
      playerId,
      t('titles.journalsRebuilt', lang),
      escapeHtml(t('confirm.journalsRebuilt', lang))
    );
  } else {
    whisperError(
      playerId,
      t('errors.unknownJournalAction', lang, { action }),
      t('errors.journalActionHint', lang)
    );
  }
}

/**
 * Handles !ced config ... commands.
 *
 * @param {string[]} args Remaining arguments after 'config'.
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
function handleConfig(args, playerId) {
  const [key, value] = args;
  const lang = locale();

  switch (key) {
    case 'hp-bar': {
      if (!VALID_HP_BARS.includes(value)) {
        whisperError(
          playerId,
          t('errors.invalidHpBar', lang, { value }),
          t('errors.invalidHpBarHint', lang, { options: VALID_HP_BARS.join(', ') })
        );
        return;
      }
      setConfig({ hpBar: value });
      whisper(playerId, t('titles.configUpdated', lang), buildRow(t('labels.hpBar', lang), value));
      break;
    }

    case 'ac-bar': {
      if (!VALID_AC_BARS.includes(value)) {
        whisperError(
          playerId,
          t('errors.invalidAcBar', lang, { value }),
          t('errors.invalidAcBarHint', lang, { options: VALID_AC_BARS.join(', ') })
        );
        return;
      }
      setConfig({ acBar: value });
      whisper(playerId, t('titles.configUpdated', lang), buildRow(t('labels.acBar', lang), value));
      break;
    }

    case 'clear-blood': {
      if (!VALID_CLEAR_BLOOD.includes(value)) {
        whisperError(
          playerId,
          t('errors.invalidClearBlood', lang, { value }),
          t('errors.invalidClearBloodHint', lang, { options: VALID_CLEAR_BLOOD.join(', ') })
        );
        return;
      }
      setConfig({ clearBlood: value });
      // The Command Deck shows the setting, so write it again
      installControlPanelHandout(getDeckView());
      whisper(
        playerId,
        t('titles.configUpdated', lang),
        buildRow(t('labels.clearBlood', lang), t(`ui.clearBlood_${value}`, lang))
      );
      break;
    }

    case 'ready-message':
    case 'showReadyMessage':
      setReadyMessage(value, playerId, lang);
      break;

    case 'language': {
      const normalized = normalizeLocale(value);
      if (!normalized) {
        whisperError(
          playerId,
          t('errors.invalidLanguage', lang, { value }),
          t('errors.invalidLanguageHint', lang, { locales: SUPPORTED_LOCALE_LIST })
        );
        return;
      }
      setConfig({ language: normalized });
      // Rewrite the Command Deck in the new language, on the view the GM was using
      installControlPanelHandout(getDeckView());
      renameStatusHandout();
      // Use the NEW language for the confirmation so the GM sees it's working.
      whisper(
        playerId,
        t('titles.configUpdated', normalized),
        buildRow(t('labels.language', normalized), normalized)
      );
      break;
    }

    case undefined:
    case '':
      showConfig(playerId, lang);
      break;

    default:
      whisperError(
        playerId,
        t('errors.unknownConfigKey', lang, { key }),
        t('errors.configKeyHint', lang)
      );
  }
}

/**
 * Whispers the current configuration with buttons to change it.
 *
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @returns {void}
 */
function showConfig(playerId, lang) {
  const config = getConfig();
  // The blood setting only means something with Blood and Honor installed
  const withBlood = bloodInstalled();
  whisper(
    playerId,
    t('titles.currentConfig', lang),
    [
      buildRow(t('labels.hpBar', lang), config.hpBar),
      buildRow(t('labels.acBar', lang), config.acBar),
      buildRow(t('labels.language', lang), config.language),
      withBlood
        ? buildRow(t('labels.clearBlood', lang), t(`ui.clearBlood_${config.clearBlood}`, lang))
        : '',
      buildRow(
        t('labels.showReadyMessage', lang),
        t(config.showReadyMessage ? 'ui.on' : 'ui.off', lang)
      ),
      buildDivider(),
      buildButtonGrid([
        button(t('ui.setHpBar1', lang), `${COMMAND} config hp-bar bar1`),
        button(t('ui.setHpBar2', lang), `${COMMAND} config hp-bar bar2`),
        button(t('ui.setAcBar2', lang), `${COMMAND} config ac-bar bar2`),
        button(t('ui.disableAc', lang), `${COMMAND} config ac-bar none`),
      ]),
      withBlood
        ? buildButtonGrid(
            VALID_CLEAR_BLOOD.map((mode) =>
              button(
                `${t('labels.clearBlood', lang)}: ${t('ui.clearBlood_' + mode, lang)}`,
                `${COMMAND} config clear-blood ${mode}`
              )
            ),
            3
          )
        : '',
      buildButtonGrid(
        [
          button(
            `${t('labels.showReadyMessage', lang)}: ${t(config.showReadyMessage ? 'ui.off' : 'ui.on', lang)}`,
            `${COMMAND} config ready-message ${config.showReadyMessage ? 'off' : 'on'}`
          ),
        ],
        1
      ),
    ].join('')
  );
}

/**
 * Turns the ready message at sandbox load on or off.
 *
 * @param {string} value 'on' or 'off'.
 * @param {string} playerId GM player ID.
 * @param {string} lang Locale code.
 * @returns {void}
 */
function setReadyMessage(value, playerId, lang) {
  const on = parseOnOff(value ?? '-');
  if (on === null) {
    whisperError(
      playerId,
      t('errors.invalidOnOff', lang, { value }),
      t('errors.invalidOnOffHint', lang, { command: `${COMMAND} config ready-message on` })
    );
    return;
  }
  setConfig({ showReadyMessage: on });
  // The Command Deck shows the setting, so write it again
  installControlPanelHandout(getDeckView());
  whisper(
    playerId,
    t('titles.configUpdated', lang),
    buildRow(t('labels.showReadyMessage', lang), t(on ? 'ui.on' : 'ui.off', lang))
  );
}

// ---------------------------------------------------------------------------
// Menus
// ---------------------------------------------------------------------------

// Load and Delete columns of the saved-encounter list.
const ENCOUNTER_BUTTON_PX = [64, 64];

/**
 * Whispers the main quick-action menu to a GM player.
 *
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
export function showMainMenu(playerId) {
  const lang = locale();
  whisper(
    playerId,
    SCRIPT_NAME,
    [
      `<div style="font-size:0.85em;margin-bottom:4px">v${escapeHtml(SCRIPT_VERSION)} — ${escapeHtml(t('confirm.scriptReadyHint', lang, { handout: handoutName('panel', lang) }))}</div>`,
      buildDivider(),
      buildSectionLabel(t('ui.quickActions', lang)),
      buildButtonGrid([
        button('Standard Party (4)', `${COMMAND} scale preset standard`, { primary: true }),
        button('Boss', `${COMMAND} boss boss`, { primary: true }),
        button('Elite', `${COMMAND} boss elite`, { primary: true }),
        button('Minion', `${COMMAND} boss minion`, { primary: true }),
      ]),
      buildDivider(),
      buildButtonGrid([
        button(t('ui.resetSelected', lang), `${COMMAND} reset selected`, { primary: true }),
        button(t('ui.refreshReport', lang), `${COMMAND} report refresh`, { primary: true }),
      ]),
      buildDivider(),
      buildButtonGrid([
        button(t('ui.help', lang), `${COMMAND} help`),
        button(t('ui.config', lang), `${COMMAND} config`),
      ]),
    ].join('')
  );
}

/**
 * Whispers the help reference card to a GM player.
 *
 * @param {string} playerId GM player ID.
 * @returns {void}
 */
export function showHelp(playerId) {
  const lang = locale();
  const cmds = [
    [t('help.scaleByPreset', lang), `${COMMAND} scale preset standard`],
    [t('help.scaleByPartySize', lang), `${COMMAND} scale party 6`],
    [t('help.setHp', lang), `${COMMAND} scale hp 150`],
    [t('help.setAcModifier', lang), `${COMMAND} scale ac +2`],
    [t('help.applyPendingScaling', lang), `${COMMAND} scale apply`],
    [t('help.bossPreset', lang), `${COMMAND} boss boss`],
    [t('help.eliteMinion', lang), `${COMMAND} boss elite`],
    [t('help.legendary', lang), `${COMMAND} boss legendary`],
    [t('help.duplicateTokens', lang), `${COMMAND} reinforce duplicate 3`],
    [t('help.autonumberTokens', lang), `${COMMAND} reinforce enumerate`],
    [t('help.moveToGmLayer', lang), `${COMMAND} layer gm`],
    [t('help.moveToTokenLayer', lang), `${COMMAND} layer token`],
    [t('help.hideSelected', lang), `${COMMAND} hide`],
    [t('help.revealSelected', lang), `${COMMAND} reveal`],
    [t('help.revealById', lang), `${COMMAND} reveal --ids id1,id2`],
    [t('help.savePositions', lang), `${COMMAND} position save`],
    [t('help.restorePositions', lang), `${COMMAND} position restore`],
    [t('help.saveEncounter', lang), `${COMMAND} encounter save name`],
    [t('help.loadEncounter', lang), `${COMMAND} encounter load name`],
    [t('help.listEncounters', lang), `${COMMAND} encounter list`],
    [t('help.resetSelected', lang), `${COMMAND} reset selected`],
    [t('help.resetPage', lang), `${COMMAND} reset page`],
    [t('help.resetAll', lang), `${COMMAND} reset all`],
    [t('help.clearBlood', lang), `${COMMAND} blood clear page`],
    [t('help.clearBloodSetting', lang), `${COMMAND} config clear-blood ask`],
    [t('help.reportRefresh', lang), `${COMMAND} report refresh`],
    [t('help.reportChanged', lang), `${COMMAND} report changed`],
    [t('help.config', lang), `${COMMAND} config`],
    [t('help.setLanguage', lang), `${COMMAND} config language fr`],
    [t('help.readyMessageAtLoad', lang), `${COMMAND} config ready-message on`],
    [t('help.rebuildJournals', lang), `${COMMAND} journal rebuild`],
  ];

  const direction = getCodeDirectionStyle(lang);
  const codeStyle = direction && `;${direction}`;
  const rows = cmds.map(
    ([label, cmd]) =>
      `<div style="display:flex;justify-content:space-between;padding:1px 0;font-size:0.8em">` +
      `<span>${textHtml(label)}</span>` +
      `<code style="font-size:0.9em;color:${COLOR_ACCENT};background:transparent;border:none${codeStyle}">${escapeHtml(cmd)}</code>` +
      `</div>`
  );

  whisper(playerId, t('titles.help', lang, { name: SCRIPT_NAME }), rows.join(''));
}
