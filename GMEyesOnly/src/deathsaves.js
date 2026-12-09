// Death saves: D&D 5e death saves and PF2 recovery checks, rolled secretly,
// counted, and (D&D 5e, when the GM wants it) written to the sheet so
// DeathTracker or HealthColors count them as usual.

import { buildButton, buildButtonGrid, buildNote, whisper } from './chat.js';
import { COMMAND, DEATH_SAVES_NEEDED } from './constants.js';
import { deathCheck, deathSaveOwner, deathStatus, deathTracker } from './integration.js';
import { applyDeathSave } from './outcomes.js';
import { readDeathSaves, writeDeathSaves } from './sheet.js';
import { getConfig } from './state.js';
import { rich, tr } from './text.js';
import { escapeHtml } from './utils.js';

/**
 * Works out what a death save does and records it. Returns HTML for the GM
 * card.
 *
 * @param {object} record Roll record (a death roll).
 * @returns {string} HTML describing the count.
 */
export function settleDeathSave(record) {
  if (record.total === null) {
    return '';
  }
  if (record.packId === 'pf2e') {
    return recoveryNote(record);
  }
  if (!record.charId) {
    return '';
  }
  const before = readDeathSaves(record.charId) || { s: 0, f: 0 };
  const after = applyDeathSave(record.degree, before);
  record.deathSaves = { s: after.s, f: after.f };
  const lines = [];
  let wrote = false;
  if (getConfig().deathSaveRecord === 'sheet' && !after.revive) {
    wrote = writeDeathSaves(record.charId, after);
    const token = record.tokenId ? getObj('graphic', record.tokenId) : null;
    if (wrote && token && deathSaveOwner() === 'DeathTracker') {
      deathCheck(token);
    }
  }
  if (after.revive) {
    lines.push(rich('death.revive', { name: record.name }));
  } else if (after.s >= DEATH_SAVES_NEEDED) {
    lines.push(rich('death.stable', { name: record.name }));
  } else if (after.f >= DEATH_SAVES_NEEDED) {
    lines.push(rich('death.dead', { name: record.name }));
  }
  lines.unshift(
    rich('death.count', {
      s: Math.min(after.s, DEATH_SAVES_NEEDED),
      f: Math.min(after.f, DEATH_SAVES_NEEDED),
    })
  );
  const note = wrote ? tr('death.written') : tr('death.notWritten');
  return `<div>${lines.join('<br>')}</div>${buildNote(note)}`;
}

/**
 * Describes a PF2 recovery check's effect on the Dying value.
 *
 * @param {object} record Roll record.
 * @returns {string} HTML.
 */
function recoveryNote(record) {
  const change = { critSuccess: -2, success: -1, failure: 1, critFailure: 2 }[record.degree];
  if (change === undefined) {
    return '';
  }
  const dying = record.dying ?? 1;
  const next = Math.max(0, dying + change);
  return `<div>${rich(next === 0 ? 'death.recovered' : 'death.dyingNow', { name: record.name, from: dying, to: next })}</div>${buildNote(tr('death.recoveryManual'))}`;
}

/**
 * Returns the tokens DeathTracker has as dying.
 *
 * @returns {object[]} Roll20 graphics.
 */
export function dyingTokens() {
  if (!deathTracker()) {
    return [];
  }
  return findObjs({ _type: 'graphic', _subtype: 'token' }).filter(
    (t) => t.get('represents') && deathStatus(t) === 'dying'
  );
}

/**
 * Tells the GM a PC is dying, with a secret death save button (DeathTracker's
 * status change).
 *
 * @param {object} token Roll20 graphic.
 * @param {string} name Name.
 * @returns {void}
 */
export function promptDeathSave(token, name) {
  const secret = buildButton(
    tr('buttons.deathSave'),
    `${COMMAND} roll other death --ids ${token.id}`
  );
  const superSecret = buildButton(
    tr('buttons.deathSaveSuper'),
    `${COMMAND} roll other death --ssr --ids ${token.id}`
  );
  whisper(null, tr('titles.deathSave'), [
    `<div>${rich('death.prompt', { name })}</div>`,
    `<div style="margin-top:4px">${buildButtonGrid([secret, superSecret])}</div>`,
  ]);
}

/**
 * Builds the "who is dying" list for the death saves menu.
 *
 * @param {object[]} tokens Dying tokens.
 * @returns {string} HTML.
 */
export function dyingList(tokens) {
  return tokens.map((t) => `<div>• ${escapeHtml(t.get('name') || '')}</div>`).join('');
}
