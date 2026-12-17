import { buildLine, gmLine, gmWhisper } from './chat.js';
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
import { describeSandbox, getSandboxVersion, isBeaconCapableSandbox } from './sandbox.js';
import { ltr, rich, tr } from './text.js';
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
  const row = (key, valueHtml) => `<strong>${rich('debug.' + key)}:</strong> ${valueHtml}`;
  const emitDebug = (attrValues) => {
    const controlledby = character ? character.get('controlledby') : '';
    const markers = [dyingMarker, stableMarker, 'status_dead']
      .map((marker) => `${escapeForChat(marker)}=${token.get(marker) === true}`)
      .join(' ');
    const lines = [
      row('token', escapeForChat(token.get('name') || tr('common.unnamedToken'))),
      row('character', escapeForChat(character ? character.get('name') : tr('common.notFound'))),
      row('isPlayer', rich(character && controlledby !== '' ? 'common.yes' : 'common.no')),
      row('bar', rich('debug.barValue', { bar: barUsed, value: barValue, max: barMax })),
      row('on', rich(settings.deathSavesOn ? 'common.yes' : 'common.no')),
      row('successFields', escapeForChat(settings.dsSuccessAttr)),
      row('failureFields', escapeForChat(settings.dsFailureAttr)),
      row('resolved', attrValues),
      row('sandbox', escapeForChat(sandbox)),
      row('sheetItem', rich(sheetItemAvailable ? 'debug.available' : 'debug.notAvailable')),
      row('legacy', rich('debug.legacyValue', { total: legacyAttrCount, hits: legacyHits, watched: watched.length })),
      row('markersNow', markers),
    ];
    if (character && watched.length && legacyHits === 0) {
      lines.push(beaconDebugLine(beaconCapable, sandbox));
    }
    gmWhisper(lines.join('<br>'), tr('debug.title'));
  };

  if (!character || !watched.length) {
    emitDebug(rich(watched.length ? 'common.characterNotFound' : 'common.noneConfigured'));
    return;
  }

  collectDeathSaveWatchValuesWithFallback(character, watched, (resolved) => {
    emitDebug(buildWatchSummary(watched, resolved));
  });
}
/**
 * The debug line about Beacon sheets, by what the sandbox can read.
 *
 * @param {boolean|null} beaconCapable - Whether the sandbox reads Beacon values live (null when unknown).
 * @param {string} sandbox - Mod Script Sandbox label.
 * @returns {string} HTML line.
 */
function beaconDebugLine(beaconCapable, sandbox) {
  const vars = { sandbox, version: BEACON_SANDBOX_MIN_VERSION };
  if (beaconCapable === false) return `⚠ ${rich('debug.beaconOld', vars)}`;
  if (beaconCapable === null) return `⚠ ${rich('debug.beaconUnknown', vars)}`;
  return rich('debug.beaconOk', vars);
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
    gmLine(rich('debug.selectForDebug'));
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
    const barValue = token.get(`${barUsed}_value`);
    const barMax = token.get(`${barUsed}_max`);

    // Sandbox/source diagnostics: which fields live in legacy attribute objects,
    // whether the sheet-item API exists, and which Mod Script Sandbox the game runs
    // (Campaign().sandboxVersion), so the GM can see why Beacon reads may be stale.
    const legacySnapshot = character
      ? collectDeathSaveWatchValues(character.id, getDeathSaveProbeFieldSet(watched))
      : {};
    const legacyHits = countLegacyWatchedHits(watched, legacySnapshot);
    const legacyAttrCount = character ? findObjs({ type: 'attribute', characterid: character.id }).length : 0;
    const sheetItemAvailable = typeof getSheetItem === 'function';
    const sandbox = getSandboxVersion() ? describeSandbox() : tr('sandbox.unknown');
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
    gmLine(rich('debug.attrs.selectFirst'));
    return;
  }
  const filter = (needle || '').toLowerCase();
  selected.forEach((sel) => {
    const token = getObj('graphic', sel._id);
    if (!token) return;
    const character = getObj('character', token.get('represents'));
    if (!character) {
      gmLine(rich('debug.attrs.notLinked'));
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
      gmLine(rich('debug.attrs.none', { character: character.get('name'), filter: needle || tr('common.any') }));
      return;
    }
    const rows = attrs.map((a) => {
      const max = a.get('max');
      const maxPart = max !== '' && max !== undefined ? ` / "${escapeForChat(max)}"` : '';
      return ltr(`${escapeForChat(a.get('name'))} = "${escapeForChat(a.get('current'))}"${maxPart}`);
    });
    const CHUNK = 60;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const header =
        i === 0
          ? buildLine(
              rich('debug.attrs.header', {
                character: character.get('name'),
                count: attrs.length,
                filter: needle || tr('common.any'),
              }),
            )
          : '';
      gmWhisper(header + rows.slice(i, i + CHUNK).join('<br>'), tr('debug.title'));
    }
  });
}
/**
 * Renders a single watched-attribute status segment.
 *
 * @param {string} name     - Watched attribute name.
 * @param {object} snapshot - Snapshot map keyed by watched name.
 * @param {boolean} [asHtml] - Escape for chat (default) or return plain text.
 * @returns {string} Formatted status segment.
 */
export function formatWatchEntry(name, snapshot, asHtml = true) {
  const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
  const shown = entry.exists ? '"' + entry.value + '"' : tr('common.missing');
  const text = ltr(`${name}=${shown}`);
  return asHtml ? escapeForChat(text) : text;
}
/**
 * Builds a CSV summary for watched attributes from a snapshot.
 *
 * @param {string[]} watched - Watched attribute names.
 * @param {object} snapshot  - Snapshot map keyed by watched name.
 * @param {boolean} [asHtml] - Escape for chat (default) or return plain text.
 * @returns {string} Comma-separated summary.
 */
export function buildWatchSummary(watched, snapshot, asHtml = true) {
  return watched.map((name) => formatWatchEntry(name, snapshot, asHtml)).join(', ');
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
  const say = (key, vars = {}) => rich(`debug.watch.${key}`, { field: name, ...vars });
  if (!prev.exists && now.exists) return say('registered', { value: now.value });
  if (prev.exists && !now.exists) return say('gone');
  if (prev.value === now.value) return null;
  if (prev.value === '' && now.value !== '') return say('newValue', { value: now.value });
  if (prev.value !== '' && now.value === '') return say('cleared', { value: prev.value });
  return say('changed', { from: prev.value, to: now.value });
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
    gmLine(rich('debug.watch.selectFirst'));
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
    gmLine(rich('debug.watch.noFields'));
    return;
  }

  for (const sel of selected) {
    const token = getObj('graphic', sel._id);
    if (!token) continue;
    const character = getObj('character', token.get('represents'));
    if (!character) {
      gmLine(rich('debug.attrs.notLinked'));
      continue;
    }

    const key = character.id;
    if (shouldDisable) {
      // Persist explicit opt-out so auto-arm does not re-enable watch later.
      s.dsAttrWatchActive[key] = false;
      gmLine(rich('debug.watch.disabled', { character: character.get('name') }));
      continue;
    }

    if (shouldReset) {
      s.dsAttrWatchActive[key] = true;
    }

    collectDeathSaveWatchValuesWithFallback(character, watched, (current) => {
      const say = (key) =>
        gmLine(
          rich(`debug.watch.${key}`, {
            character: character.get('name'),
            summary: buildWatchSummary(watched, current, false),
          }),
        );

      const previous = s.dsAttrWatch[key];
      if (!previous) {
        s.dsAttrWatch[key] = current;
        s.dsAttrWatchActive[key] = true;
        say('enabled');
        syncDeathSaveMarkersForCharacter(key, s);
        return;
      }

      if (shouldReset) {
        s.dsAttrWatch[key] = current;
        s.dsAttrWatchActive[key] = true;
        say('reset');
        syncDeathSaveMarkersForCharacter(key, s);
        return;
      }

      const changes = collectWatchChanges(watched, previous, current);

      s.dsAttrWatch[key] = current;
      s.dsAttrWatchActive[key] = true;
      syncDeathSaveMarkersForCharacter(key, s);

      if (changes.length) {
        gmLine(`<strong>${escapeForChat(character.get('name'))}:</strong><br>${changes.join('<br>')}`);
      } else {
        say('noChange');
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
  const send = (rowsHtml) =>
    gmWhisper(
      [
        `<strong>${rich('debug.watch.configured')}:</strong> ${watchedsummary(watched)}`,
        `<strong>${rich('debug.watch.active')}:</strong> ${activeIds.length}`,
        rowsHtml,
      ].join('<br>'),
      tr('debug.watch.statusTitle'),
    );

  if (!activeIds.length) {
    send(`<em>${rich('debug.watch.noneActive')}</em>`);
    return;
  }

  const rows = new Array(activeIds.length).fill('');
  let pending = activeIds.length;
  const finish = (idx, name, snapshot) => {
    rows[idx] = `<strong>${name}</strong>: ${buildWatchSummary(watched, snapshot)}`;
    pending -= 1;
    if (pending === 0) send(rows.join('<br>'));
  };

  activeIds.forEach((id, idx) => {
    const character = getObj('character', id);
    const name = escapeForChat(character ? character.get('name') : tr('common.unknownCharacter', { id }));
    if (!character) {
      finish(idx, name, snapshots[id] || {});
      return;
    }
    collectDeathSaveWatchValuesWithFallback(character, watched, (resolved) => {
      snapshots[id] = resolved;
      finish(idx, name, resolved);
    });
  });
}
/**
 * Formats watched attribute names for status output.
 *
 * @param {string[]} watched - Lowercase watched attribute names.
 * @returns {string} Human-readable watched field summary.
 */
export function watchedsummary(watched) {
  return watched.length ? watched.map((n) => escapeForChat(n)).join(', ') : escapeForChat(tr('common.noneConfigured'));
}
