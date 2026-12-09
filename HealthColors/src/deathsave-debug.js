import { gmWhisper } from './chat.js';
import { BEACON_SANDBOX_MIN_VERSION } from './constants.js';
import {
  getDeathSaveAttrAliases,
  getDeathSaveProbeFieldSet,
  resolveDeathSaveSnapshotEntry,
} from './deathsave-fields.js';
import {
  collectDeathSaveWatchValues,
  collectDeathSaveWatchValuesWithFallback,
  getConfiguredDeathSaveWatchAttrs,
} from './deathsave-probe.js';
import { syncDeathSaveMarkersForCharacter } from './deathsaves.js';
import { describeSandbox, isBeaconCapableSandbox } from './sandbox.js';
import { escapeForChat } from './utils.js';

/**
 * Processes death save debug output for a single selected token.
 *
 * @param {object} ctx - Debug context for one token.
 * @param {object} ctx.token - The token object.
 * @param {object} ctx.character - The character object.
 * @param {string[]} ctx.watched - Watched attribute names.
 * @param {string} ctx.barUsed - Bar identifier.
 * @param {string} ctx.barValue - Formatted bar value.
 * @param {string} ctx.barMax - Formatted bar max.
 * @param {string} ctx.dyingMarker - Dying marker identifier.
 * @param {string} ctx.stableMarker - Stable marker identifier.
 * @param {object} ctx.settings - State object.
 * @param {number} ctx.legacyHits - Count of legacy attributes found.
 * @param {number} ctx.legacyAttrCount - Total legacy attribute count.
 * @param {boolean} ctx.sheetItemAvailable - Whether sheet-item API is available.
 * @param {string} ctx.sandbox - Mod Script Sandbox label, e.g. 'v1.5' or 'unknown'.
 * @param {boolean|null} ctx.beaconCapable - Whether the sandbox reads Beacon values live
 *                                            (null when the version is unknown).
 */
export function processDeathSaveDebugToken(ctx) {
  const {
    token,
    character,
    watched,
    barUsed,
    barValue,
    barMax,
    dyingMarker,
    stableMarker,
    settings,
    legacyHits,
    legacyAttrCount,
    sheetItemAvailable,
    sandbox,
    beaconCapable,
  } = ctx;
  const emitDebug = (attrValues) => {
    const controlledby = character ? character.get('controlledby') : '';
    const lines = [
      `<strong>Token:</strong> ${escapeForChat(token.get('name') || '(no name)')}`,
      `<strong>character:</strong> ${escapeForChat(character ? character.get('name') : '(NOT FOUND)')}`,
      `<strong>isPlayer:</strong> ${!!(character && controlledby !== '')}`,
      `<strong>${barUsed}:</strong> value="${barValue}" max="${barMax}"`,
      `<strong>deathSavesOn:</strong> ${settings.deathSavesOn}`,
      `<strong>success attrs:</strong> ${escapeForChat(settings.dsSuccessAttr)}`,
      `<strong>failure attrs:</strong> ${escapeForChat(settings.dsFailureAttr)}`,
      `<strong>resolved attr values:</strong> ${attrValues}`,
      `<strong>Mod Script Sandbox:</strong> ${escapeForChat(sandbox)}`,
      `<strong>sheet-item API (getSheetItem):</strong> ${sheetItemAvailable ? 'available' : 'not available'}`,
      `<strong>legacy attributes:</strong> ${legacyAttrCount} total; watched fields stored as legacy: ${legacyHits}/${watched.length}`,
      `<strong>markers now:</strong> ${escapeForChat(dyingMarker)}=${token.get(dyingMarker) === true} ${escapeForChat(stableMarker)}=${token.get(stableMarker) === true} status_dead=${token.get('status_dead') === true}`,
    ];
    if (character && watched.length && legacyHits === 0) {
      if (beaconCapable === false) {
        lines.push(
          `⚠ Death saves are not legacy attributes on this sheet (Beacon model) and this game runs Mod Script Sandbox ${escapeForChat(sandbox)}. Live reading needs v${BEACON_SANDBOX_MIN_VERSION}: on v1.0 values read as sheet defaults and markers will not track the sheet.`,
        );
      } else if (beaconCapable === null) {
        lines.push(
          `⚠ Death saves are not legacy attributes on this sheet (Beacon model). Live reading needs Mod Script Sandbox v${BEACON_SANDBOX_MIN_VERSION}; this sandbox did not report its version, so check the API console startup banner (\`Sandbox [v1.5 …]\`).`,
        );
      } else {
        lines.push(
          'Death saves are not legacy attributes on this sheet (Beacon model); they are read live through the sheet-item API.',
        );
      }
    }
    gmWhisper(lines.join('<br>'));
  };

  if (!character || !watched.length) {
    emitDebug(watched.length ? '(character not found)' : '(none configured)');
    return;
  }

  collectDeathSaveWatchValuesWithFallback(character, watched, (resolved) => {
    emitDebug(buildWatchSummary(watched, resolved));
  });
}
/**
 * Counts configured watched fields that currently resolve via legacy attributes.
 *
 * @param {string[]} watched - Configured watched field names.
 * @param {object} legacySnapshot - Legacy attribute snapshot map.
 * @returns {number} Number of watched fields with at least one resolved alias.
 */
export function countLegacyWatchedHits(watched, legacySnapshot) {
  let hits = 0;
  for (const name of watched) {
    const aliases = getDeathSaveAttrAliases(name);
    let found = false;
    for (const alias of aliases) {
      if (legacySnapshot[alias]?.exists) {
        found = true;
        break;
      }
    }
    if (found) hits += 1;
  }
  return hits;
}
/**
 * Whispers a diagnostic for the selected token(s): link/character, PC detection, HP,
 * the toggle, configured success/failure attributes, and current marker state.
 * Use `!aura deathsaves debug`.
 *
 * @param {object} msg - Roll20 chat message with a populated `selected` array.
 */
export function debugDeathSaves(msg) {
  const s = state.HealthColors;
  const selected = msg.selected || [];
  if (!selected.length) {
    gmWhisper('Select a token, then run !aura deathsaves debug.');
    return;
  }
  const barUsed = s.auraBar;
  const dyingMarker = `status_${s.dsDyingMarker}`;
  const stableMarker = `status_${s.dsStableMarker}`;
  selected.forEach((sel) => {
    const token = getObj('graphic', sel._id);
    if (!token) return;
    const character = getObj('character', token.get('represents'));
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    const barValue = escapeForChat(token.get(`${barUsed}_value`));
    const barMax = escapeForChat(token.get(`${barUsed}_max`));

    // Sandbox/source diagnostics: which fields live in legacy attribute objects,
    // whether the sheet-item API exists, and which Mod Script Sandbox the game runs
    // (Campaign().sandboxVersion), so the GM can see why Beacon reads may be stale.
    const legacySnapshot = character
      ? collectDeathSaveWatchValues(character.id, getDeathSaveProbeFieldSet(watched))
      : {};
    const legacyHits = countLegacyWatchedHits(watched, legacySnapshot);
    const legacyAttrCount = character ? findObjs({ type: 'attribute', characterid: character.id }).length : 0;
    const sheetItemAvailable = typeof getSheetItem === 'function';
    const sandbox = describeSandbox();
    const beaconCapable = isBeaconCapableSandbox();

    processDeathSaveDebugToken({
      token,
      character,
      watched,
      barUsed,
      barValue,
      barMax,
      dyingMarker,
      stableMarker,
      settings: s,
      legacyHits,
      legacyAttrCount,
      sheetItemAvailable,
      sandbox,
      beaconCapable,
    });
  });
}
/**
 * Debug: whispers all legacy character-sheet attributes for the selected token(s),
 * optionally filtered by a name substring (recommended — a full D&D sheet has 300+).
 * Each row is `name = current[ / max]`. NOTE: this only sees classic `attribute`
 * objects; Beacon-model fields (e.g. the D&D 2024 death-save checkboxes) live outside
 * that system and won't appear here — read those via `@{}` (the Death-Saves macro).
 * Long lists are split across several whispers (60 rows each).
 *
 * @param {object} msg    - Roll20 chat message with a populated `selected` array.
 * @param {string} needle - Optional case-insensitive name filter.
 */
export function whisperCharacterAttrs(msg, needle) {
  const selected = msg.selected || [];
  if (!selected.length) {
    gmWhisper('Select a token, then run !aura deathsaves attrs [filter].');
    return;
  }
  const filter = (needle || '').toLowerCase();
  selected.forEach((sel) => {
    const token = getObj('graphic', sel._id);
    if (!token) return;
    const character = getObj('character', token.get('represents'));
    if (!character) {
      gmWhisper('Selected token is not linked to a character.');
      return;
    }
    const attrs = findObjs({ type: 'attribute', characterid: character.id })
      .filter(
        (a) =>
          !filter ||
          String(a.get('name') || '')
            .toLowerCase()
            .includes(filter),
      )
      .sort((a, b) => String(a.get('name') || '').localeCompare(String(b.get('name') || '')));
    if (!attrs.length) {
      gmWhisper(
        `No legacy attributes on "${escapeForChat(character.get('name'))}" matching "${escapeForChat(
          needle || '(any)',
        )}". Beacon sheets (e.g. D&amp;D 2024) keep many fields outside the legacy attribute system, so they won't appear here.`,
      );
      return;
    }
    const rows = attrs.map((a) => {
      const max = a.get('max');
      const maxPart = max !== '' && max !== undefined ? ` / "${escapeForChat(max)}"` : '';
      return `${escapeForChat(a.get('name'))} = "${escapeForChat(a.get('current'))}"${maxPart}`;
    });
    const CHUNK = 60;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const header =
        i === 0
          ? `<strong>${escapeForChat(character.get('name'))} — ${attrs.length} attribute(s) matching "${escapeForChat(
              needle || '(any)',
            )}":</strong><br>`
          : '';
      gmWhisper(header + rows.slice(i, i + CHUNK).join('<br>'));
    }
  });
}
/**
 * Renders a single watched-attribute status segment.
 *
 * @param {string} name     - Watched attribute name.
 * @param {object} snapshot - Snapshot map keyed by watched name.
 * @returns {string} Formatted status segment.
 */
export function formatWatchEntry(name, snapshot) {
  const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
  const rendered = entry.exists ? `"${escapeForChat(entry.value)}"` : '(missing)';
  return `${name}=${rendered}`;
}
/**
 * Builds a CSV summary for watched attributes from a snapshot.
 *
 * @param {string[]} watched - Watched attribute names.
 * @param {object} snapshot  - Snapshot map keyed by watched name.
 * @returns {string} Comma-separated summary.
 */
export function buildWatchSummary(watched, snapshot) {
  const parts = [];
  for (const name of watched) {
    parts.push(formatWatchEntry(name, snapshot));
  }
  return parts.join(', ');
}
/**
 * Describes a single watched-value delta, or returns null when unchanged.
 *
 * @param {string} name - Watched attribute name.
 * @param {object} prev - Previous watch entry.
 * @param {object} now  - Current watch entry.
 * @returns {string|null} Change description.
 */
export function describeWatchChange(name, prev, now) {
  if (!prev.exists && now.exists) return `${name}: newly registered as "${escapeForChat(now.value)}"`;
  if (prev.exists && !now.exists) return `${name}: attribute disappeared`;
  if (prev.value === now.value) return null;
  if (prev.value === '' && now.value !== '') return `${name}: new value registered "${escapeForChat(now.value)}"`;
  if (prev.value !== '' && now.value === '') return `${name}: value cleared (was "${escapeForChat(prev.value)}")`;
  return `${name}: "${escapeForChat(prev.value)}" → "${escapeForChat(now.value)}"`;
}
/**
 * Computes human-readable changes between two watch snapshots.
 *
 * @param {string[]} watched  - Watched attribute names.
 * @param {object} previous   - Previous snapshot.
 * @param {object} current    - Current snapshot.
 * @returns {string[]} Change lines.
 */
export function collectWatchChanges(watched, previous, current) {
  const changes = [];
  for (const name of watched) {
    const prev = previous[name] || { exists: false, value: '' };
    const now = current[name] || { exists: false, value: '' };
    const change = describeWatchChange(name, prev, now);
    if (change) changes.push(change);
  }
  return changes;
}
/**
 * Debug helper that snapshots (and then compares) the currently configured
 * death-save success/failure attributes for each selected character.
 *
 * - First run stores a baseline.
 * - Later runs whisper only meaningful deltas (registered/changed/cleared/missing).
 *
 * Use `!aura deathsaves watch` after selecting token(s).
 * Use `!aura deathsaves watch reset` to clear the saved baseline for selected token(s).
 *
 * @param {object} msg       - Roll20 chat message with a populated `selected` array.
 * @param {string} watchArg  - Optional mode flag (currently supports `reset`).
 */
export function watchDeathSaveAttrs(msg, watchArg) {
  const mode = String(watchArg || '').toLowerCase();
  if (mode === 'status') {
    whisperDeathSaveWatchStatus();
    return;
  }

  const selected = msg.selected || [];
  if (!selected.length) {
    gmWhisper('Select token(s), then run !aura deathsaves watch (or watch reset/watch off).');
    return;
  }

  const s = state.HealthColors;
  if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) {
    s.dsAttrWatch = {};
  }
  if (!s.dsAttrWatchActive || typeof s.dsAttrWatchActive !== 'object' || Array.isArray(s.dsAttrWatchActive)) {
    s.dsAttrWatchActive = {};
  }
  const shouldReset = mode === 'reset';
  const shouldDisable = mode === 'off';
  const watched = getConfiguredDeathSaveWatchAttrs(s);
  if (!watched.length) {
    gmWhisper('No death-save watch fields configured. Set deathsaves success/failure fields first.');
    return;
  }

  for (const sel of selected) {
    const token = getObj('graphic', sel._id);
    if (!token) continue;
    const character = getObj('character', token.get('represents'));
    if (!character) {
      gmWhisper('Selected token is not linked to a character.');
      continue;
    }

    const key = character.id;
    if (shouldDisable) {
      // Persist explicit opt-out so auto-arm does not re-enable watch later.
      s.dsAttrWatchActive[key] = false;
      gmWhisper(`Death-save live watch disabled for ${escapeForChat(character.get('name'))}.`);
      continue;
    }

    if (shouldReset) {
      s.dsAttrWatchActive[key] = true;
    }

    collectDeathSaveWatchValuesWithFallback(character, watched, (current) => {
      const watchSummary = buildWatchSummary(watched, current);

      const previous = s.dsAttrWatch[key];
      if (!previous) {
        s.dsAttrWatch[key] = current;
        s.dsAttrWatchActive[key] = true;
        gmWhisper(`${escapeForChat(character.get('name'))}: live watch enabled; baseline captured (${watchSummary}).`);
        syncDeathSaveMarkersForCharacter(key, s);
        return;
      }

      if (shouldReset) {
        s.dsAttrWatch[key] = current;
        s.dsAttrWatchActive[key] = true;
        gmWhisper(`${escapeForChat(character.get('name'))}: baseline reset (${watchSummary}).`);
        syncDeathSaveMarkersForCharacter(key, s);
        return;
      }

      const changes = collectWatchChanges(watched, previous, current);

      s.dsAttrWatch[key] = current;
      s.dsAttrWatchActive[key] = true;
      syncDeathSaveMarkersForCharacter(key, s);

      if (changes.length) {
        gmWhisper(`<strong>${escapeForChat(character.get('name'))}:</strong><br>${changes.join('<br>')}`);
      } else {
        gmWhisper(`${escapeForChat(character.get('name'))}: live watch armed, no baseline diff (${watchSummary}).`);
      }
    });
  }
}
/**
 * Reports configured death-save watch fields and currently active watched characters.
 *
 * @returns {void}
 */
export function whisperDeathSaveWatchStatus() {
  const s = state.HealthColors;
  const watched = getConfiguredDeathSaveWatchAttrs(s);
  const active = s.dsAttrWatchActive && typeof s.dsAttrWatchActive === 'object' ? s.dsAttrWatchActive : {};
  const snapshots = s.dsAttrWatch && typeof s.dsAttrWatch === 'object' ? s.dsAttrWatch : {};
  const activeIds = Object.keys(active).filter((id) => active[id]);

  if (!activeIds.length) {
    gmWhisper(
      [
        '<strong>Death-save watch status</strong>',
        `<strong>Configured fields:</strong> ${watchedsummary(watched)}`,
        '<strong>Active characters:</strong> 0',
        '<i>No active death-save watchers.</i>',
      ].join('<br>'),
    );
    return;
  }

  const rows = new Array(activeIds.length).fill('');
  let pending = activeIds.length;

  for (let idx = 0; idx < activeIds.length; idx += 1) {
    const id = activeIds[idx];
    const character = getObj('character', id);
    const name = escapeForChat(character ? character.get('name') : `Unknown (${id})`);

    if (!character) {
      const snap = snapshots[id] || {};
      const attrs = buildWatchSummary(watched, snap);
      rows[idx] = `<strong>${name}</strong>: ${attrs}`;
      pending -= 1;
      if (pending === 0) {
        gmWhisper(
          [
            '<strong>Death-save watch status</strong>',
            `<strong>Configured fields:</strong> ${watchedsummary(watched)}`,
            `<strong>Active characters:</strong> ${activeIds.length}`,
            rows.join('<br>'),
          ].join('<br>'),
        );
      }
      continue;
    }

    collectDeathSaveWatchValuesWithFallback(character, watched, (resolved) => {
      snapshots[id] = resolved;
      const attrs = buildWatchSummary(watched, resolved);
      rows[idx] = `<strong>${name}</strong>: ${attrs}`;

      pending -= 1;
      if (pending === 0) {
        gmWhisper(
          [
            '<strong>Death-save watch status</strong>',
            `<strong>Configured fields:</strong> ${watchedsummary(watched)}`,
            `<strong>Active characters:</strong> ${activeIds.length}`,
            rows.join('<br>'),
          ].join('<br>'),
        );
      }
    });
  }
}
/**
 * Formats watched attribute names for status output.
 *
 * @param {string[]} watched - Lowercase watched attribute names.
 * @returns {string} Human-readable watched field summary.
 */
export function watchedsummary(watched) {
  return watched.length ? watched.map((n) => escapeForChat(n)).join(', ') : '(none)';
}
