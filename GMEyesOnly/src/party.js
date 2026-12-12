// The party and group rolls (plan §3.2).
//
// Chat has no checkboxes and a chat card cannot change once sent, so the
// party lives in a GM-only handout: a ☑/☐ link per player character, which
// rewrites the handout in place, and the group roll buttons underneath.

import { HANDOUT_BODY_PX } from './buttons.js';
import {
  buildButton,
  buildButtonGrid,
  buildCard,
  buildNote,
  buildSecondaryButton,
  whisper,
  whisperError,
} from './chat.js';
import {
  COLOR_BORDER,
  COLOR_MUTED,
  COLOR_TEXT,
  COMMAND,
  HANDOUT_PARTY_NAME,
  MODE_SECRET,
  MODE_SUPER,
  SCRIPT_NAME,
  SCRIPT_VERSION,
} from './constants.js';
import { playerCharacters, playerPageId, targetFromCharacter, tokenFor } from './characters.js';
import { getDirectionStyle } from './i18n.js';
import { STYLE, handoutButton, handoutHeader, upsertHandout } from './handouts.js';
import { outcomeText, revealRoll } from './cards.js';
import { getPack } from './packs.js';
import { keepGroup, getConfig, getGroup, getRoll, getState, isTicked, setTicked } from './state.js';
import { groupName, packName, rollName, tr } from './text.js';
import { escapeHtml, queryText } from './utils.js';
import { makeRoll, packFor, resolveRoll } from './rolls.js';

// The group card's column of Reveal buttons: one width, so they line up.
const REVEAL_COLUMN_WIDTH = 70;
/**
 * Returns the group roll mode chosen in the party handout.
 *
 * @returns {string} sr or ssr.
 */
export function partyMode() {
  const mode = getState().party.mode;
  return mode === MODE_SUPER || mode === MODE_SECRET ? mode : getConfig().defaultMode;
}

/**
 * Returns the ticked player characters.
 *
 * @returns {object[]} Roll20 characters.
 */
export function tickedCharacters() {
  return playerCharacters().filter((c) => isTicked(c.id));
}

/**
 * Ticks, unticks or toggles party members.
 *
 * @param {string} how toggle, all, none or page.
 * @param {string} [charId] Character for toggle.
 * @returns {void}
 */
export function changeParty(how, charId) {
  const pcs = playerCharacters();
  if (how === 'toggle' && charId) {
    setTicked(charId, !isTicked(charId));
  } else if (how === 'all' || how === 'none') {
    for (const c of pcs) {
      setTicked(c.id, how === 'all');
    }
  } else if (how === 'page') {
    const page = playerPageId();
    for (const c of pcs) {
      const token = tokenFor(c.id, page);
      setTicked(c.id, Boolean(token && token.get('_pageid') === page));
    }
  } else if (how === 'secret' || how === 'super') {
    getState().party.mode = how === 'super' ? MODE_SUPER : MODE_SECRET;
  }
}

/**
 * Returns the DC part of a group roll link, as the settings ask.
 *
 * @returns {string} Command text.
 */
function dcQuery() {
  return getConfig().askDc === 'never' ? '' : ` --dc ?{${queryText(tr('prompts.dc'))}|}`;
}

/**
 * Builds the party handout.
 *
 * @returns {string} HTML.
 */
export function buildPartyHtml() {
  const lang = getConfig().language;
  const pcs = playerCharacters();
  const rows = pcs.length
    ? pcs
        .map((c) => {
          const on = isTicked(c.id);
          const box = on ? '☑' : '☐';
          const toggle = escapeHtml(`${COMMAND} party toggle ${c.id}`);
          return `<div style="margin:2px 0"><a href="${toggle}" style="text-decoration:none;color:${COLOR_TEXT};font-size:1.05em">${box} ${escapeHtml(c.get('name'))}</a></div>`;
        })
        .join('')
    : `<p style="${STYLE.p}">${escapeHtml(tr('party.none'))}</p>`;
  const mode = partyMode();
  const modeButtons = [
    handoutButton(
      `${mode === MODE_SECRET ? '● ' : ''}${tr('modes.sr')}`,
      `${COMMAND} party secret`,
      mode !== MODE_SECRET
    ),
    handoutButton(
      `${mode === MODE_SUPER ? '● ' : ''}${tr('modes.ssr')}`,
      `${COMMAND} party super`,
      mode !== MODE_SUPER
    ),
  ];
  const pack = partyPack();
  const groups = pack.groups
    .map((g) => {
      const buttons = g.rolls
        .filter((r) => !r.death)
        .map((r) =>
          handoutButton(
            rollName(g.id, r),
            `${COMMAND} group ${g.id} ${r.id}${r.dc || r.recovery ? '' : dcQuery()}`,
            true
          )
        );
      return `<div style="${STYLE.section}">${escapeHtml(groupName(g.id))}</div>${buildButtonGrid(buttons, 3, HANDOUT_BODY_PX)}`;
    })
    .join('');
  const tickButtons = [
    ['all', 'all'],
    ['none', 'none'],
    ['playersPage', 'page'],
  ].map(([key, how]) => handoutButton(tr('buttons.' + key), `${COMMAND} party ${how}`, true));
  const subtitle = `${SCRIPT_NAME} ${SCRIPT_VERSION}`;
  return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(tr('party.title'), subtitle)}
    <p style="${STYLE.p}">${escapeHtml(tr('party.intro'))}</p>
    ${rows}
    <div style="margin:6px 0">${buildButtonGrid(tickButtons, 3, HANDOUT_BODY_PX)}</div>
    <div style="${STYLE.section}">${escapeHtml(tr('party.mode'))}</div>${buildButtonGrid(modeButtons, 2, HANDOUT_BODY_PX)}
    <p style="${STYLE.desc}">${escapeHtml(tr('party.packNote', { pack: packName(pack) }))}</p>
    ${groups}
  </div>`;
}

/**
 * Rebuilds the party handout.
 *
 * @returns {object|null} Handout.
 */
export function refreshParty() {
  return upsertHandout(HANDOUT_PARTY_NAME, buildPartyHtml());
}

/**
 * Makes a group roll for the ticked party (or given targets) and sends the
 * group card.
 *
 * @param {object} options Options.
 * @param {string} options.groupId Group name.
 * @param {string} options.rollId Roll name.
 * @param {number|null} options.dc DC.
 * @param {string} [options.mode] normal, adv or dis.
 * @param {number} [options.extra] Extra modifier.
 * @param {string} [options.secrecy] sr or ssr.
 * @param {object[]} [options.targets] Targets instead of the party.
 * @param {string} options.requestedBy GM's player ID.
 * @returns {Promise<object|null>} Group record, or null when nobody could roll.
 */
export async function groupRoll({
  groupId,
  rollId,
  dc,
  mode,
  extra,
  secrecy,
  targets,
  requestedBy,
}) {
  const list = targets || tickedCharacters().map((c) => targetFromCharacter(c));
  const records = [];
  const skipped = [];
  let deathRefused = false;
  let label = '';
  const quiet = !getConfig().groupRoll20Cards;
  const group = keepGroup({ label: '', dc, secrecy: secrecy || partyMode(), rollIds: [] });
  for (const target of list) {
    const found = resolveRoll(target.charId, groupId, rollId);
    if (!found) {
      skipped.push(target.name);
      continue;
    }
    // Death saves only make sense for the dying: !eyesonly deathsaves.
    if (found.roll.death) {
      deathRefused = true;
      continue;
    }
    label = label || rollName(found.group.id, found.roll);
    const record = await makeRoll({
      target,
      pack: found.pack,
      groupId: found.group.id,
      roll: found.roll,
      dc,
      mode,
      extra,
      secrecy: group.secrecy,
      requestedBy,
      groupKey: group.id,
      quiet,
      source: 'group',
    });
    records.push(record);
    group.rollIds.push(record.id);
  }
  group.label = label || rollId;
  if (!records.length) {
    if (deathRefused) {
      whisperError(null, tr('errors.groupDeath'), `${COMMAND} deathsaves`);
      return false;
    }
    return null;
  }
  whisper(null, tr('titles.group', { roll: group.label }), buildGroupBody(group, records, skipped));
  return group;
}

/**
 * Builds the group card: a row per character with total and outcome.
 *
 * @param {object} group Group record.
 * @param {object[]} records Roll records.
 * @param {string[]} [skipped] Names that had no such roll.
 * @returns {string} HTML.
 */
export function buildGroupBody(group, records, skipped = []) {
  const rows = records
    .map((r) => {
      const token = r.tokenId ? getObj('graphic', r.tokenId) : null;
      const img = token
        ? `<img src="${escapeHtml(String(token.get('imgsrc') || '').replace(/(max|med|original)\./, 'thumb.'))}" style="width:22px;height:22px;vertical-align:middle;margin-right:4px">`
        : '';
      const outcome = outcomeText(r);
      const reveal = buildSecondaryButton(tr('buttons.revealShort'), `${COMMAND} reveal ${r.id}`);
      return [
        `<tr style="border-bottom:1px solid ${COLOR_BORDER}">`,
        `<td style="padding:2px">${img}${escapeHtml(r.name)}</td>`,
        `<td style="padding:2px;text-align:center;font-weight:bold">${r.total ?? '—'}</td>`,
        `<td style="padding:2px;color:${r.colour || COLOR_MUTED}">${escapeHtml(outcome)}</td>`,
        `<td style="padding:0;width:${REVEAL_COLUMN_WIDTH}px;vertical-align:middle">${buildButtonGrid([reveal], 1, REVEAL_COLUMN_WIDTH)}</td>`,
        '</tr>',
      ].join('');
    })
    .join('');
  const revealEach = buildButton(
    tr('buttons.revealAllPlayers'),
    `${COMMAND} reveal group ${group.id}`
  );
  const revealAll = buildSecondaryButton(
    tr('buttons.revealAll'),
    `${COMMAND} reveal group ${group.id} all`
  );
  const passes = records.filter((r) => r.pass === true).length;
  const judged = records.some((r) => r.pass !== null);
  const lines = [
    group.dc === null || group.dc === undefined
      ? ''
      : `<div>${escapeHtml(tr('card.dcValue', { dc: group.dc }))}</div>`,
    `<table style="width:100%;border-collapse:collapse;font-size:0.92em">${rows}</table>`,
    judged
      ? `<div style="margin-top:3px">${escapeHtml(tr('group.passes', { passes, total: records.length }))}</div>`
      : '',
    skipped.length ? buildNote(tr('group.skipped', { names: skipped.join(', ') })) : '',
    `<div style="margin-top:4px">${buildButtonGrid([revealEach, revealAll])}</div>`,
  ];
  return lines.join('');
}

/**
 * Reveals every roll of a group.
 *
 * @param {string} groupId Group ID.
 * @param {boolean} toAll Reveal to everyone (one card) or to each roller.
 * @returns {number} Rolls revealed, or -1 when the group is gone.
 */
export function revealGroup(groupId, toAll) {
  const group = getGroup(groupId);
  if (!group) {
    return -1;
  }
  const records = group.rollIds.map((id) => getRoll(id)).filter(Boolean);
  if (toAll) {
    const body = records
      .map((r) => {
        const outcome = getConfig().showDcOnReveal ? outcomeText(r) : '';
        const outcomePart = outcome ? ' · ' + escapeHtml(outcome) : '';
        return `<div><strong>${escapeHtml(r.name)}</strong>: ${r.total ?? '—'}${outcomePart}</div>`;
      })
      .join('');
    const dc =
      getConfig().showDcOnReveal && group.dc !== null && group.dc !== undefined
        ? `<div>${escapeHtml(tr('card.dcValue', { dc: group.dc }))}</div>`
        : '';
    sendChat(
      SCRIPT_NAME,
      buildCard(tr('titles.groupRevealed', { roll: group.label }), `${dc}${body}`)
    );
    records.forEach((r) => {
      r.revealed = true;
    });
    return records.length;
  }
  // Each player gets their own character's roll; the GM gets one line, not a copy of every card.
  const shown = [];
  const nobody = [];
  for (const r of records) {
    (revealRoll(r, false, { gmCopy: false }).length ? shown : nobody).push(r.name);
  }
  whisper(null, tr('titles.groupRevealed', { roll: group.label }), [
    shown.length
      ? `<div>${escapeHtml(tr('group.revealedTo', { names: shown.join(', ') }))}</div>`
      : '',
    nobody.length ? buildNote(tr('group.revealedNobody', { names: nobody.join(', ') })) : '',
  ]);
  return records.length;
}

/**
 * Returns the pack used for group rolls (the first ticked character's).
 *
 * @returns {object} Pack.
 */
export function partyPack() {
  // A character with no sheet (a Mod's helper token, say) has the generic pack,
  // so the first ticked character with a system of its own decides.
  const packs = tickedCharacters().map((c) => packFor(c.id));
  return (
    packs.find((p) => p.id !== 'generic') ||
    packs[0] ||
    getPack(getConfig().pack === 'auto' ? 'generic' : getConfig().pack)
  );
}
