// What a trap does to the table: sound, special effects, Areas of Effect and
// KABOOM (once per activation), and TokenMod and API commands (per target).

import { API_SPEAKER, UNIT_PX } from './constants.js';
import { diagnose } from './diagnostics.js';
import { isJumpgate } from './geometry.js';
import { toText } from './utils.js';

/**
 * Plays a jukebox track by title.
 *
 * @param {string} title Track title.
 * @returns {boolean} True when the track was found.
 */
export function playSound(title) {
  if (!title || title === 'none') {
    return false;
  }
  const track = findObjs({ _type: 'jukeboxtrack', title })[0];
  if (!track) {
    diagnose('diagnostics.soundMissing', { sound: title });
    return false;
  }
  track.set({ playing: true, softstop: false });
  return true;
}

/**
 * Returns a direction from the trap towards a token, or a fallback.
 *
 * @param {number[]} origin Origin point.
 * @param {object|null} aim Token to aim at.
 * @param {number[]} fallback Direction when there is no token.
 * @returns {number[]} Direction vector in pixels.
 */
function aimFrom(origin, aim, fallback) {
  return aim ? [Number(aim.get('left')) - origin[0], Number(aim.get('top')) - origin[1]] : fallback;
}

/**
 * Plays a trap's special effect (built-in or custom).
 *
 * @param {object} trap Trap token.
 * @param {object} fx Effect settings {name, offset, direction}.
 * @param {object|null} aim Token to aim beams at when no direction is set.
 * @returns {void}
 */
export function playFx(trap, fx, aim) {
  if (!fx?.name) {
    return;
  }
  const pageId = trap.get('_pageid');
  const offset = fx.offset || [0, 0];
  const origin = [
    Number(trap.get('left')) + Number(offset[0]) * UNIT_PX,
    Number(trap.get('top')) + Number(offset[1]) * UNIT_PX,
  ];
  const direction = fx.direction
    ? [Number(fx.direction[0]) * UNIT_PX, Number(fx.direction[1]) * UNIT_PX]
    : aimFrom(origin, aim, [0, 1]);
  let effect = fx.name;
  let beam;
  const custom = findObjs({ _type: 'custfx', name: fx.name })[0];
  if (custom) {
    effect = custom.id;
    let definition = custom.get('definition');
    if (typeof definition === 'string') {
      try {
        definition = JSON.parse(definition);
      } catch {
        definition = {};
      }
    }
    beam = definition?.angle === -1;
  } else {
    beam = ['beam-', 'breath-', 'splatter-'].some((type) => fx.name.startsWith(type));
  }
  try {
    if (beam) {
      spawnFxBetweenPoints(
        { x: origin[0], y: origin[1] },
        { x: origin[0] + direction[0], y: origin[1] + direction[1] },
        effect,
        pageId
      );
    } else {
      spawnFx(origin[0], origin[1], effect, pageId);
    }
  } catch (err) {
    diagnose('diagnostics.fxFailed', { fx: fx.name, error: err?.message || String(err) }, err);
  }
}

/**
 * Draws an Areas of Effect graphic when that Mod is installed.
 *
 * @param {object} trap Trap token.
 * @param {object} aoe Settings {name, direction}.
 * @param {object|null} aim Token to point at when no direction is set.
 * @returns {void}
 */
export function playAreaOfEffect(trap, aoe, aim) {
  if (!aoe?.name || typeof AreasOfEffect === 'undefined') {
    return;
  }
  const p1 = [Number(trap.get('left')), Number(trap.get('top')), 1];
  const dir = aoe.direction
    ? [Number(aoe.direction[0]) * UNIT_PX, Number(aoe.direction[1]) * UNIT_PX]
    : aimFrom(p1, aim, [0, 0]);
  const p2 = [p1[0] + dir[0], p1[1] + dir[1], 1];
  if (Math.hypot(dir[0], dir[1]) <= 0) {
    return;
  }
  try {
    const pathJson = PathMath.segmentsToPath([[p1, p2]]);
    const path = createObj(isJumpgate() ? 'pathv2' : 'path', {
      ...pathJson,
      _pageid: trap.get('_pageid'),
      layer: 'objects',
      stroke: '#ff0000',
    });
    // AreasOfEffect gives the graphic to this "player": no one controls it.
    const nobody = { get: () => '' };
    const graphic = AreasOfEffect.applyEffect(nobody, aoe.name, path);
    if (graphic) {
      graphic.set('layer', 'map');
      toFront(graphic);
    }
  } catch (err) {
    diagnose(
      'diagnostics.companionFailed',
      { mod: 'Areas of Effect', error: err?.message || String(err) },
      err
    );
  }
}

/**
 * Sets off a KABOOM explosion on the trap when that Mod is installed.
 *
 * @param {object} trap Trap token.
 * @param {object} kaboom Settings {power, radius, type, scatter}.
 * @returns {void}
 */
export function playKaboom(trap, kaboom) {
  if (!kaboom || typeof KABOOM === 'undefined') {
    return;
  }
  try {
    KABOOM.NOW(
      {
        effectPower: kaboom.power,
        effectRadius: kaboom.radius,
        type: kaboom.type,
        scatter: kaboom.scatter,
      },
      [Number(trap.get('left')), Number(trap.get('top'))]
    );
  } catch (err) {
    diagnose(
      'diagnostics.companionFailed',
      { mod: 'KABOOM', error: err?.message || String(err) },
      err
    );
  }
}

let tokenModRestore = null;

/**
 * Runs TokenMod on some tokens. Commands sent by a Mod come from the player
 * "API", which TokenMod does not treat as a GM, so --ids is allowed for a
 * moment, as 3.x did.
 *
 * @param {string} args TokenMod arguments, such as "--set statusmarkers|red".
 * @param {string[]} tokenIds Tokens to change.
 * @returns {boolean} True when the command was sent.
 */
export function runTokenMod(args, tokenIds) {
  if (!toText(args) || !tokenIds.length) {
    return false;
  }
  if (typeof TokenMod === 'undefined') {
    diagnose('diagnostics.companionMissing', { mod: 'TokenMod' });
    return false;
  }
  if (typeof state !== 'undefined' && state.TokenMod && !tokenModRestore) {
    const previous = state.TokenMod.playersCanUse_ids;
    tokenModRestore = setTimeout(() => {
      if (state.TokenMod) {
        state.TokenMod.playersCanUse_ids = previous;
      }
      tokenModRestore = null;
    }, 1000);
    state.TokenMod.playersCanUse_ids = true;
  }
  sendChat(API_SPEAKER, `!token-mod ${toText(args)} --ids ${tokenIds.join(' ')}`);
  return true;
}

// Keywords an API command can use, longest first so none hides another.
const KEYWORDS = [
  'VICTIM_CHAR_NAME',
  'VICTIM_CHAR_ID',
  'ACTIVATION_ID',
  'AFFECTED_IDS',
  'TRIGGER_ID',
  'VICTIM_ID',
  'TARGET_ID',
  'TRAP_ID',
  'PAGE_ID',
];

/**
 * Removes the spaces (only spaces) at the end of a text.
 *
 * @param {string} text Text.
 * @returns {string} Text without trailing spaces.
 */
function trimTrailingSpaces(text) {
  let end = text.length;
  while (end > 0 && text[end - 1] === ' ') {
    end--;
  }
  return text.slice(0, end);
}

/**
 * Fills in a command's keywords and undoes the escapes TrapMaker needs.
 *
 * @param {string} template Command text.
 * @param {object} vars Values by keyword.
 * @returns {string} Command to send.
 */
export function fillCommand(template, vars) {
  let cmd = String(template);
  for (const key of KEYWORDS) {
    cmd = cmd.replaceAll(key, vars[key] ?? '');
  }
  const unescaped = cmd
    .replaceAll(String.raw`\[`, '[')
    .replaceAll(String.raw`\]`, ']')
    .replaceAll(String.raw`\{`, '{')
    .replaceAll(String.raw`\}`, '}')
    .replaceAll(String.raw`\@`, '@')
    .replaceAll(/[\t\n\r]/g, ' ')
    .replaceAll(/\[\[ +/g, '[[');
  // Spaces before "]]" go too, without a backtracking / +\]\]/ pattern.
  return unescaped
    .split(']]')
    .map((part, i, parts) => (i < parts.length - 1 ? trimTrailingSpaces(part) : part))
    .join(']]');
}

/**
 * Sends one or more API commands.
 *
 * @param {string|string[]} commands Command templates.
 * @param {object} vars Keyword values.
 * @returns {number} Commands sent.
 */
export function runCommands(commands, vars) {
  const list = (Array.isArray(commands) ? commands : [commands]).map(toText).filter(Boolean);
  for (const template of list) {
    try {
      sendChat(API_SPEAKER, fillCommand(template, vars));
    } catch (err) {
      diagnose(
        'diagnostics.commandFailed',
        { command: template, error: err?.message || String(err) },
        err
      );
    }
  }
  return list.length;
}

/**
 * Returns the keyword values for a command run on one target.
 *
 * @param {object} activation Activation.
 * @param {object} trap Trap token.
 * @param {object|null} target Target token.
 * @returns {object} Keyword values.
 */
export function commandVars(activation, trap, target) {
  const character = target ? getObj('character', target.get('represents')) : null;
  return {
    TRAP_ID: trap.id,
    VICTIM_ID: target?.id || '',
    TARGET_ID: target?.id || '',
    VICTIM_CHAR_NAME: character?.get('name') || '',
    VICTIM_CHAR_ID: character?.id || '',
    TRIGGER_ID: activation?.triggerTokenId || '',
    ACTIVATION_ID: activation?.id || '',
    AFFECTED_IDS: (activation?.victimIds || []).join(','),
    PAGE_ID: trap.get('_pageid'),
  };
}
