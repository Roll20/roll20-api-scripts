import {
  DEATH_SAVE_PROBE_BACKOFF_MS,
  DEATH_SAVE_PROBE_INFLIGHT_TIMEOUT_MS,
  DEATH_SAVE_PROBE_MAX_ATTRS,
  SCRIPT_NAME,
} from './constants.js';
import { getDeathSaveMissingProbeFields, getDeathSaveProbeFieldSet } from './deathsave-fields.js';
import { parseAttrList } from './normalize.js';
import { maybeWarnBeaconSheetRead } from './sandbox.js';

export const deathSaveProbeBackoffUntil = {};
export const deathSaveProbeInFlight = {};
export const deathSaveProbeInFlightTimer = {};
export const deathSaveFieldSeedChecked = new Set();
/**
 * Returns the normalized unique list of death-save attributes to watch, sourced
 * from the current success/failure comma-separated settings.
 *
 * @param {object} s - HealthColors state object.
 * @returns {string[]} Lowercase attribute names.
 */
export function getConfiguredDeathSaveWatchAttrs(s) {
  return [
    ...new Set(
      parseAttrList(s.dsSuccessAttr)
        .concat(parseAttrList(s.dsFailureAttr))
        .map((name) =>
          String(name || '')
            .trim()
            .toLowerCase(),
        )
        .filter(Boolean),
    ),
  ];
}
/**
 * Collects a snapshot of watched attribute values for a character.
 *
 * @param {string} characterId - Roll20 character id.
 * @param {string[]} watched   - Lowercase attribute names to watch.
 * @returns {Object.<string, {exists: boolean, value: string}>} Snapshot by name.
 */
export function collectDeathSaveWatchValues(characterId, watched) {
  const attrs = findObjs({ type: 'attribute', characterid: characterId });
  const byName = attrs.reduce((acc, a) => {
    const n = String(a.get('name') || '').toLowerCase();
    if (n && !acc[n]) acc[n] = a;
    return acc;
  }, {});

  return watched.reduce((acc, name) => {
    const attr = byName[name];
    const exists = !!attr;
    const value = exists ? String(attr.get('current') ?? '') : '';
    acc[name] = { exists, value };
    return acc;
  }, {});
}
/**
 * Returns the persisted game-wide field-name status cache. A Roll20 game uses a
 * single character sheet, so whether a death-save field name resolves is a property
 * of the game, not of one character: 'ok' names resolved before; 'bad' names made
 * Roll20 log a sandbox error (`No attribute or sheet field found ...`) that no
 * try/catch can suppress, so they must never be asked for again. Persisted in state
 * so learned names survive sandbox restarts.
 *
 * @param {object} s - HealthColors state object.
 * @returns {object} Map of lowercase field name → 'ok' | 'bad'.
 */
export function getDeathSaveFieldStatusMap(s) {
  if (!s.dsFieldStatus || typeof s.dsFieldStatus !== 'object' || Array.isArray(s.dsFieldStatus)) {
    s.dsFieldStatus = {};
  }
  return s.dsFieldStatus;
}
/**
 * Clears the game-wide field-name status cache, forcing a fresh detection pass.
 * Used when the GM reconfigures the watched fields or forces a manual resync
 * (e.g. after switching the game's character sheet).
 */
export function resetDeathSaveFieldStatus() {
  const s = state?.HealthColors;
  if (s) delete s.dsFieldStatus;
  deathSaveFieldSeedChecked.clear();
}
/**
 * Marks candidate field names as known-good when ANY character in the game owns a
 * legacy attribute object with that name — proof the game's sheet uses that naming,
 * without risking an error-logging lookup. Runs at most one findObjs scan per name
 * per sandbox session.
 *
 * @param {object} status    - Game-wide field-name status map to seed.
 * @param {string[]} fields  - Candidate lowercase field names.
 */
export function seedDeathSaveFieldStatus(status, fields) {
  fields.forEach((name) => {
    if (status[name] || deathSaveFieldSeedChecked.has(name)) return;
    deathSaveFieldSeedChecked.add(name);
    const found = findObjs({ type: 'attribute', name }, { caseInsensitive: true });
    if (found.length) status[name] = 'ok';
  });
}
/**
 * Returns true when a value still looks like an unresolved `@{}` token.
 *
 * @param {string|undefined|null} value - Candidate resolved value.
 * @returns {boolean} True when unresolved.
 */
export function isUnresolvedAttrReference(value) {
  const v = String(value ?? '').trim();
  return v.includes('@{') || v.includes('}');
}
/**
 * Returns true when death-save probe attempts are temporarily suppressed for a character.
 *
 * @param {string} characterId - Roll20 character id.
 * @returns {boolean} True when probe send attempts should be skipped.
 */
export function isDeathSaveProbeBackedOff(characterId) {
  const id = String(characterId || '');
  if (!id) return false;

  const until = Number(deathSaveProbeBackoffUntil[id] || 0);
  if (!until) return false;
  if (Date.now() >= until) {
    delete deathSaveProbeBackoffUntil[id];
    return false;
  }
  return true;
}
/**
 * Applies a temporary cooldown after a probe send failure.
 *
 * @param {string} characterId - Roll20 character id.
 */
export function setDeathSaveProbeBackoff(characterId) {
  const id = String(characterId || '');
  if (!id) return;
  deathSaveProbeBackoffUntil[id] = Date.now() + DEATH_SAVE_PROBE_BACKOFF_MS;
}
/**
 * Clears any existing probe cooldown for a character.
 *
 * @param {string} characterId - Roll20 character id.
 */
export function clearDeathSaveProbeBackoff(characterId) {
  const id = String(characterId || '');
  if (!id) return;
  delete deathSaveProbeBackoffUntil[id];
}
/**
 * Attempts to reserve a single in-flight probe slot for a character.
 *
 * @param {string} characterId - Roll20 character id.
 * @returns {boolean} True when probe can proceed.
 */
export function beginDeathSaveProbe(characterId) {
  const id = String(characterId || '');
  if (!id) return false;
  if (deathSaveProbeInFlight[id]) return false;

  deathSaveProbeInFlight[id] = true;
  if (deathSaveProbeInFlightTimer[id]) clearTimeout(deathSaveProbeInFlightTimer[id]);
  deathSaveProbeInFlightTimer[id] = setTimeout(() => {
    deathSaveProbeInFlight[id] = false;
    delete deathSaveProbeInFlightTimer[id];
  }, DEATH_SAVE_PROBE_INFLIGHT_TIMEOUT_MS);
  return true;
}
/**
 * Releases a character's in-flight probe slot.
 *
 * @param {string} characterId - Roll20 character id.
 */
export function endDeathSaveProbe(characterId) {
  const id = String(characterId || '');
  if (!id) return;
  deathSaveProbeInFlight[id] = false;
  if (deathSaveProbeInFlightTimer[id]) {
    clearTimeout(deathSaveProbeInFlightTimer[id]);
    delete deathSaveProbeInFlightTimer[id];
  }
}
/**
 * Limits watched-field probe size and logs when truncation occurs.
 *
 * @param {string} characterId - Roll20 character id.
 * @param {string[]} missing    - All missing watched fields.
 * @returns {string[]} Bounded list used for probe payload.
 */
export function getDeathSaveProbeFields(characterId, missing) {
  const missingForProbe = missing.slice(0, DEATH_SAVE_PROBE_MAX_ATTRS);
  if (missing.length > missingForProbe.length) {
    log(
      `${SCRIPT_NAME}: death-save probe field cap reached for ${characterId}; probing ${missingForProbe.length} of ${missing.length} fields.`,
    );
  }
  return missingForProbe;
}
/**
 * Merges resolved probe output into a watch snapshot.
 *
 * @param {object} snapshot         - Existing watch snapshot.
 * @param {string[]} missingForProbe - Field names included in probe payload.
 * @param {object[]} ops            - Roll20 sendChat callback payload.
 */
export function applyDeathSaveProbeResponse(snapshot, missingForProbe, ops) {
  const content = String(ops?.[0]?.content || '');
  const resolvedByIndex = {};
  const re = /HC(\d+)<<([\s\S]*?)>>/g;
  let match = re.exec(content);
  while (match) {
    resolvedByIndex[Number.parseInt(match[1], 10)] = match[2];
    match = re.exec(content);
  }

  missingForProbe.forEach((name, idx) => {
    if (!Object.hasOwn(resolvedByIndex, idx)) return;
    const resolved = String(resolvedByIndex[idx] ?? '').trim();
    if (isUnresolvedAttrReference(resolved)) return;
    snapshot[name] = { exists: true, value: resolved };
  });
}
/**
 * Logs probe-send failure context and applied retry suppression.
 *
 * @param {string} characterId - Roll20 character id.
 * @param {string} charName    - Character name, if available.
 */
export function logDeathSaveProbeFailure(characterId, charName) {
  const hasName = String(charName || '').trim() !== '';
  if (hasName) {
    log(
      `${SCRIPT_NAME}: death-save probe failed for character ${characterId} (${charName}); suppressing retries for ${DEATH_SAVE_PROBE_BACKOFF_MS}ms.`,
    );
    return;
  }
  log(
    `${SCRIPT_NAME}: death-save probe failed for character ${characterId}; suppressing retries for ${DEATH_SAVE_PROBE_BACKOFF_MS}ms.`,
  );
}
/**
 * Tries to queue a death-save probe command using a safe character-name reference.
 *
 * Roll20's chat parser may emit repeated "Unable to find character <id>" errors for
 * `@{<characterId>|attr}` probes in some sandboxes, even when control returns normally.
 * To avoid log storms, this path uses character-name probes only.
 *
 * @param {string} characterId       - Roll20 character id.
 * @param {string} charName          - Character name.
 * @param {string[]} missingForProbe - Missing watched field names used in probe payload.
 * @param {Function} applyResponse   - Probe response handler.
 * @returns {boolean} True when probe was queued.
 */
export function queueDeathSaveProbe(characterId, charName, missingForProbe, applyResponse) {
  const canUseNameRef = charName && !/[|}]/.test(charName);
  if (canUseNameRef && trySendDeathSaveProbe(charName, missingForProbe, applyResponse)) return true;

  endDeathSaveProbe(characterId);
  setDeathSaveProbeBackoff(characterId);
  logDeathSaveProbeFailure(characterId, canUseNameRef ? charName : '');
  return false;
}
/**
 * Sends a death-save probe chat command for the supplied character reference.
 *
 * @param {string} characterRef   - Character id or name reference used by `@{...|attr}`.
 * @param {string[]} missing      - Lowercase missing attribute names.
 * @param {Function} onResponse   - Chat callback receiver.
 * @returns {boolean} True when the probe command was queued successfully.
 */
export function trySendDeathSaveProbe(characterRef, missing, onResponse) {
  try {
    const probeParts = missing.map((name, idx) => `HC${idx}<<@{${characterRef}|${name}}>>`);
    sendChat(SCRIPT_NAME, `!hcprobe ${probeParts.join('||')}`, onResponse, { noarchive: true });
    return true;
  } catch (error_) {
    log(`${SCRIPT_NAME}: death-save probe send failed for ref ${characterRef}: ${String(error_)}`);
    return false;
  }
}
/**
 * Resolves missing watched fields through the sheet-item API and records
 * each name's outcome in the game-wide field-name status cache. A rejection means
 * the game's sheet does not define that name (Roll20 logs the sandbox error itself,
 * uncatchably), so the name is marked 'bad' and never asked for again.
 *
 * @param {string} characterId - Roll20 character id.
 * @param {string[]} fields    - Missing field names to resolve.
 * @param {object} snapshot    - Snapshot map to merge resolved values into.
 * @param {object} status      - Game-wide field-name status map ('ok'|'bad').
 * @param {Function} onDone    - Called once every field read has settled.
 */
export function collectDeathSaveSheetItemValues(characterId, fields, snapshot, status, onDone) {
  const reads = fields.map((name) => {
    let read;
    try {
      read = Promise.resolve(getSheetItem(characterId, name));
    } catch (error_) {
      read = Promise.reject(error_);
    }
    return read
      .then((value) => {
        if (value === undefined || value === null) return;
        status[name] = 'ok';
        snapshot[name] = { exists: true, value: String(value) };
      })
      .catch(() => {
        if (status[name] !== 'ok') status[name] = 'bad';
      });
  });
  Promise.all(reads).then(onDone, onDone);
}
/**
 * Collects watched death-save values from legacy attributes, then falls back to
 * sheet-item/chat-parser resolution for any missing fields (needed for Beacon/2024
 * sheet values that are not exposed as legacy attribute objects).
 *
 * Fallback resolution only runs for configured fields with no resolved alias, and
 * prefers `getSheetItem` (live on Mod Script Sandbox v1.5) over the chat-parser `@{}` probe: chat probes
 * log a hard sandbox error for every name the character's sheet does not know.
 *
 * @param {object} character  - Roll20 character object.
 * @param {string[]} watched  - Lowercase attribute names.
 * @param {Function} callback - Receives merged snapshot.
 */
export function collectDeathSaveWatchValuesWithFallback(character, watched, callback) {
  const done = typeof callback === 'function' ? callback : () => {};
  if (!character || !Array.isArray(watched) || !watched.length) {
    done({});
    return;
  }

  const characterId = character.id;
  const probeInputFields = getDeathSaveProbeFieldSet(watched);

  const snapshot = collectDeathSaveWatchValues(characterId, probeInputFields);

  maybeWarnBeaconSheetRead(character, snapshot, watched);

  const status = getDeathSaveFieldStatusMap(state.HealthColors);
  seedDeathSaveFieldStatus(status, probeInputFields);

  const missingFields = getDeathSaveMissingProbeFields(watched, snapshot, status);
  if (!missingFields.length) {
    done(snapshot);
    return;
  }

  if (isDeathSaveProbeBackedOff(characterId)) {
    done(snapshot);
    return;
  }

  if (!beginDeathSaveProbe(characterId)) {
    done(snapshot);
    return;
  }

  const probeFields = getDeathSaveProbeFields(characterId, missingFields);

  const finish = () => {
    endDeathSaveProbe(characterId);
    clearDeathSaveProbeBackoff(characterId);
    done(snapshot);
  };

  if (typeof getSheetItem === 'function') {
    collectDeathSaveSheetItemValues(characterId, probeFields, snapshot, status, finish);
    return;
  }

  const applyProbeResponse = (ops) => {
    applyDeathSaveProbeResponse(snapshot, probeFields, ops);
    finish();
  };

  const charName = String(character.get('name') || '').trim();
  if (queueDeathSaveProbe(characterId, charName, probeFields, applyProbeResponse)) return;

  done(snapshot);
}
/**
 * Auto-arms the live death-save watcher for a player character, using the
 * currently configured success/failure attribute lists.
 *
 * @param {object|undefined} character - Roll20 character object.
 * @param {object} s                   - HealthColors state object.
 */
export function ensureDeathSaveWatchForCharacter(character, s) {
  if (!character) return;

  const watched = getConfiguredDeathSaveWatchAttrs(s);
  if (!watched.length) return;

  if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) {
    s.dsAttrWatch = {};
  }
  if (!s.dsAttrWatchActive || typeof s.dsAttrWatchActive !== 'object' || Array.isArray(s.dsAttrWatchActive)) {
    s.dsAttrWatchActive = {};
  }

  // Respect explicit watch-off for this character.
  if (s.dsAttrWatchActive[character.id] === false) return;

  if (!s.dsAttrWatchActive[character.id]) {
    s.dsAttrWatch[character.id] = collectDeathSaveWatchValues(character.id, watched);
  }
  s.dsAttrWatchActive[character.id] = true;
}
