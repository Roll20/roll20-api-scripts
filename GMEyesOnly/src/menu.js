// Chat menus: the step-by-step roll menu (who → what kind → which →
// options → roll), the GM's main menu and the settings menu.
//
// Targets travel in each button's command (`--ids`, `--char`, `--group`),
// so a later click does not depend on what is selected by then.

import {
  buildButton,
  buildButtonGrid,
  buildNote,
  buildRow,
  buildSecondaryButton,
  buildSectionLabel,
  whisper,
} from './chat.js';
import { COMMAND, MODE_SECRET, MODE_SUPER, SETTINGS, SUPPORT_YES } from './constants.js';
import { controlledCharacters } from './characters.js';
import { LOCALE_DEFINITIONS } from './i18n.js';
import { groupRolls } from './packs.js';
import { packFor } from './rolls.js';
import { partyPack } from './party.js';
import { getConfig, getSupport } from './state.js';
import { supportLine } from './support.js';
import { groupName, rich, rollName, tr } from './text.js';
import { escapeHtml, queryText } from './utils.js';

/**
 * A target spec: how a menu names who the roll is for.
 *
 * @typedef {{kind: 'ids'|'char'|'group', ids: string[]}} Spec
 */

/**
 * Turns a spec into command text.
 *
 * @param {Spec} spec Spec.
 * @returns {string} Command flags.
 */
export function specFlags(spec) {
  if (spec.kind === 'group') {
    return '--group';
  }
  if (spec.kind === 'char') {
    return `--char ${spec.ids[0]}`;
  }
  return `--ids ${spec.ids.join(',')}`;
}

/**
 * Returns the character to take the pack from.
 *
 * @param {Spec} spec Spec.
 * @returns {string} Character ID.
 */
function specCharId(spec) {
  if (spec.kind === 'char') {
    return spec.ids[0];
  }
  if (spec.kind === 'ids') {
    const id = spec.ids[0];
    const token = getObj('graphic', id);
    return token ? String(token.get('represents') || '') : id;
  }
  return '';
}

/**
 * Returns the pack a spec rolls with.
 *
 * @param {Spec} spec Spec.
 * @returns {object} Pack.
 */
function specPack(spec) {
  return spec.kind === 'group' ? partyPack() : packFor(specCharId(spec));
}

/**
 * Says whether a roll should ask for a DC.
 *
 * @param {object} roll Pack roll.
 * @param {Spec} spec Spec.
 * @param {boolean} gm Whether the menu is the GM's.
 * @returns {boolean} True when the button asks.
 */
function asksDc(roll, spec, gm) {
  if (roll.dc || roll.recovery) {
    return false;
  }
  // A target the roll cannot do without (a generic "under target" roll) is
  // asked of anyone; a DC is the GM's to set, never the player's.
  if ((roll.ask || []).includes('dc')) {
    return true;
  }
  if (!gm) {
    return false;
  }
  const ask = getConfig().askDc;
  return ask === 'always' || (ask === 'group' && spec.kind === 'group');
}

/**
 * Builds the final roll command for a menu button.
 *
 * @param {string} groupId Group ID.
 * @param {object} roll Pack roll.
 * @param {Spec} spec Spec.
 * @param {object} [options] Options.
 * @param {string} [options.mode] adv or dis.
 * @param {string} [options.secrecy] sr or ssr.
 * @param {boolean} [options.askMod] Ask for an extra modifier.
 * @param {boolean} [options.gm] Whether the menu is the GM's (only the GM is asked for a DC).
 * @returns {string} Command.
 */
export function rollCommand(groupId, roll, spec, { mode, secrecy, askMod, gm = true } = {}) {
  const verb = spec.kind === 'group' ? 'group' : 'roll';
  const parts = [COMMAND, verb, groupId, roll.id];
  if (spec.kind !== 'group') {
    parts.push(specFlags(spec));
  }
  if (mode === 'adv' || mode === 'dis') {
    parts.push(`--${mode}`);
  }
  if (secrecy) {
    parts.push(`--${secrecy}`);
  }
  if (asksDc(roll, spec, gm)) {
    const def = roll.dcDefault ?? '';
    parts.push(`--dc ?{${queryText(tr('prompts.dc'))}|${def}}`);
  }
  if (askMod || (roll.ask || []).includes('mod')) {
    parts.push(`--mod ?{${queryText(tr('prompts.modifier'))}|0}`);
  }
  return parts.join(' ');
}

/**
 * Says which secrecy choices a player has.
 *
 * @param {string} playerId Player ID.
 * @returns {string[]} sr and/or ssr.
 */
export function secrecyChoices(playerId) {
  if (playerIsGM(playerId) || getConfig().playerSuperSecret) {
    return getConfig().defaultMode === MODE_SUPER
      ? [MODE_SUPER, MODE_SECRET]
      : [MODE_SECRET, MODE_SUPER];
  }
  return [MODE_SECRET];
}

/**
 * Sends the GM's main menu, or a player's.
 *
 * @param {string} playerId Who asked.
 * @returns {void}
 */
export function sendMainMenu(playerId) {
  if (!playerIsGM(playerId)) {
    sendPlayerMenu(playerId);
    return;
  }
  const support = getSupport().status;
  whisper(null, tr('titles.menu'), [
    buildSectionLabel(tr('menu.rolls')),
    buildButtonGrid([
      buildButton(tr('buttons.rollSelected'), `${COMMAND} kinds --selected`),
      buildButton(tr('buttons.groupRoll'), `${COMMAND} kinds --group`),
      buildSecondaryButton(tr('buttons.party'), `${COMMAND} party`),
      buildSecondaryButton(tr('buttons.deathSaves'), `${COMMAND} deathsaves`),
      buildSecondaryButton(
        tr('buttons.dice'),
        `${COMMAND} dice ?{${queryText(tr('prompts.dice'))}|1d20} --${getConfig().defaultMode}`
      ),
      buildSecondaryButton(tr('buttons.trays'), `${COMMAND} tray`),
    ]),
    buildSectionLabel(tr('menu.tools')),
    buildButtonGrid([
      buildSecondaryButton(tr('buttons.log'), `${COMMAND} log`),
      buildSecondaryButton(tr('buttons.triggers'), `${COMMAND} trigger list`),
      buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
      buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
    ]),
    support === SUPPORT_YES ? '' : `<div style="margin-top:4px">${supportLine()}</div>`,
  ]);
}

/**
 * Sends a player the characters they can roll for.
 *
 * @param {string} playerId Player ID.
 * @returns {void}
 */
export function sendPlayerMenu(playerId) {
  const chars = controlledCharacters(playerId);
  const buttons = chars.map((c) => buildButton(c.get('name'), `${COMMAND} kinds --char ${c.id}`));
  whisper(playerId, tr('titles.menu'), [
    `<div>${escapeHtml(tr(chars.length ? 'menu.pickCharacter' : 'menu.noCharacters'))}</div>`,
    buildButtonGrid(buttons),
    buildButtonGrid([
      buildSecondaryButton(tr('buttons.rollSelected'), `${COMMAND} kinds --selected`),
      buildSecondaryButton(
        tr('buttons.dice'),
        `${COMMAND} dice ?{${queryText(tr('prompts.dice'))}|1d20} --sr`
      ),
    ]),
  ]);
}

/**
 * Sends step 2: what kind of roll.
 *
 * @param {string} playerId Who asked.
 * @param {Spec} spec Who for.
 * @param {string} who Names, for the heading.
 * @returns {void}
 */
export function sendKinds(playerId, spec, who) {
  const pack = specPack(spec);
  const buttons = pack.groups.map((g) =>
    buildButton(groupName(g.id), `${COMMAND} pick ${g.id} ${specFlags(spec)}`)
  );
  whisper(playerIsGM(playerId) ? null : playerId, tr('titles.kinds'), [
    `<div>${rich('menu.rollingFor', { who })}</div>`,
    buildButtonGrid(buttons),
    buildNote(tr('menu.pack', { pack: pack.label })),
  ]);
}

/**
 * Sends step 3: which roll.
 *
 * @param {string} playerId Who asked.
 * @param {Spec} spec Who for.
 * @param {string} groupId Group ID.
 * @param {string} who Names, for the heading.
 * @returns {boolean} False when the pack has no such group.
 */
export function sendPick(playerId, spec, groupId, who) {
  const pack = specPack(spec);
  const group = pack.groups.find((g) => g.id === groupId);
  if (!group) {
    return false;
  }
  const rolls = groupRolls(pack, groupId, specCharId(spec)).filter(
    (r) => spec.kind !== 'group' || !r.death
  );
  const quick = !getConfig().askOptions;
  const buttons = rolls.map((r) =>
    buildButton(
      rollName(groupId, r),
      quick
        ? rollCommand(groupId, r, spec, {
            secrecy: secrecyChoices(playerId)[0],
            gm: playerIsGM(playerId),
          })
        : `${COMMAND} opts ${groupId} ${r.id} ${specFlags(spec)}`
    )
  );
  whisper(playerIsGM(playerId) ? null : playerId, groupName(groupId), [
    `<div>${rich('menu.rollingFor', { who })}</div>`,
    buildButtonGrid(buttons),
    buildSecondaryButton(tr('buttons.back'), `${COMMAND} kinds ${specFlags(spec)}`),
  ]);
  return true;
}

/**
 * Sends step 4: options (advantage, extra modifier, secret or super-secret).
 *
 * @param {string} playerId Who asked.
 * @param {Spec} spec Who for.
 * @param {string} groupId Group ID.
 * @param {object} roll Pack roll.
 * @param {string} who Names.
 * @returns {void}
 */
export function sendOptions(playerId, spec, groupId, roll, who) {
  const pack = specPack(spec);
  const modes = pack.modes && roll.dice === 'd20' ? ['normal', 'adv', 'dis'] : ['normal'];
  const lines = [`<div>${rich('menu.optionsFor', { who, roll: rollName(groupId, roll) })}</div>`];
  for (const secrecy of secrecyChoices(playerId)) {
    lines.push(buildSectionLabel(tr(`modes.${secrecy}`)));
    const buttons = modes.map((mode) =>
      (mode === 'normal' ? buildButton : buildSecondaryButton)(
        tr(`rollModes.${mode}`),
        rollCommand(groupId, roll, spec, { mode, secrecy, gm: playerIsGM(playerId) })
      )
    );
    if (!roll.passive) {
      buttons.push(
        buildSecondaryButton(
          tr('buttons.extraMod'),
          rollCommand(groupId, roll, spec, { secrecy, askMod: true, gm: playerIsGM(playerId) })
        )
      );
    }
    lines.push(buildButtonGrid(buttons, Math.min(buttons.length, 2)));
  }
  lines.push(
    buildSecondaryButton(tr('buttons.back'), `${COMMAND} pick ${groupId} ${specFlags(spec)}`)
  );
  whisper(playerIsGM(playerId) ? null : playerId, rollName(groupId, roll), lines);
}

/**
 * Sends the settings menu.
 *
 * @returns {void}
 */
export function sendSettingsMenu() {
  const config = getConfig();
  const rows = SETTINGS.map(([key, kind]) => {
    const value = config[key];
    let control;
    if (kind === 'boolean') {
      control = buildSecondaryButton(
        tr(value ? 'values.on' : 'values.off'),
        `${COMMAND} set ${key} ${value ? 'off' : 'on'}`
      );
    } else if (kind === 'number') {
      control = buildSecondaryButton(
        String(value),
        `${COMMAND} set ${key} ?{${queryText(tr(`settings.${key}.label`))}|${value}}`
      );
    } else if (kind === 'locale') {
      const options = LOCALE_DEFINITIONS.map(
        (l) => `${queryText(l.nativeName || l.name)},${l.code}`
      ).join('|');
      control = buildSecondaryButton(
        value,
        `${COMMAND} set ${key} ?{${queryText(tr(`settings.${key}.label`))}|${options}}`
      );
    } else {
      const options = kind
        .map((o) => `${queryText(tr(`settings.${key}.options.${o}`))},${o}`)
        .join('|');
      control = buildSecondaryButton(
        tr(`settings.${key}.options.${value}`),
        `${COMMAND} set ${key} ?{${queryText(tr(`settings.${key}.label`))}|${options}}`
      );
    }
    return buildRow(tr(`settings.${key}.label`), control, true);
  });
  whisper(null, tr('titles.settings'), [
    ...rows,
    `<div style="margin-top:4px">${supportLine()}</div>`,
  ]);
}
