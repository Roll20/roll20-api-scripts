import { lookupUseBlood, lookupUseHeal } from './attributes.js';
import {
  button,
  buildButtonGrid,
  buildLine,
  buildNote,
  buildTable,
  buttonLines,
  gmLine,
  gmWarning,
  gmWhisper,
  rowButtonWidths,
  VALUE_BUTTON_PX,
} from './chat.js';
import { SCRIPT_NAME } from './constants.js';
import {
  BUILTIN_FX_COLORS,
  BUILTIN_FX_PATTERN,
  BUILTIN_FX_TYPES,
  DEFAULTS,
  DEFAULT_HEAL_FX,
  DEFAULT_HURT_FX,
  DIRECTIONAL_FX_TYPES,
  FX_PARAM_DEFAULTS,
} from './defaults.js';
import { checkInstall } from './install.js';
import { ownsArea } from './owners.js';
import { rich, tr } from './text.js';
import { deepClone, escapeForChat, hexToRgb, isHex6, randomInt } from './utils.js';

/**
 * Returns true when the value is a Roll20 built-in effect name (`<type>-<colour>`).
 *
 * @param {string} value - Candidate value (case-insensitive).
 * @returns {boolean} True for a known built-in effect name.
 */
export function isBuiltinFxName(value) {
  return BUILTIN_FX_PATTERN.test(
    String(value ?? '')
      .trim()
      .toLowerCase(),
  );
}
/**
 * Returns true when a per-character FX override disables FX (`OFF` or `NO`, any case).
 *
 * @param {string|undefined} value - Attribute value.
 * @returns {boolean} True when FX are switched off for the character.
 */
export function isFxOff(value) {
  return /^(OFF|NO)$/i.test(String(value ?? '').trim());
}
/**
 * Finds a campaign custom FX object by name (case-insensitive) or by object id.
 *
 * @param {string} nameOrId - Custom FX name or Roll20 object id.
 * @returns {object|undefined} The custfx object, or undefined when none matches.
 */
export function findCustomFx(nameOrId) {
  const key = String(nameOrId ?? '').trim();
  if (!key) return undefined;
  const byName = findObjs({ _type: 'custfx', name: key }, { caseInsensitive: true })[0];
  if (byName) return byName;
  return getObj('custfx', key) || undefined;
}
/**
 * Classifies a heal/hurt FX value (global setting or per-character override entry).
 *
 * @param {string} value - Hex colour, built-in effect name, or custom FX name/id.
 * @returns {{kind:'colour',hex:string}|{kind:'builtin',name:string}|{kind:'custom',name:string,fxObj:object}|null}
 *          The classified choice, or null when the value is blank or names nothing known.
 */
export function classifyFxValue(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  if (isHex6(raw)) return { kind: 'colour', hex: raw.replace('#', '').toUpperCase() };
  if (isBuiltinFxName(raw)) return { kind: 'builtin', name: raw.toLowerCase() };
  const fxObj = findCustomFx(raw);
  if (fxObj) return { kind: 'custom', name: String(fxObj.get('name') || raw).trim(), fxObj };
  return null;
}
/**
 * Reads a heal/hurt effect setting: a hex colour, a Roll20 built-in effect name, a custom
 * FX name/id (its canonical name is returned), or `default` for the shipped colour.
 *
 * @param {string} value        - Raw value.
 * @param {string} defaultValue - Shipped default for this setting.
 * @returns {string|undefined} The setting value, or undefined when it names nothing known.
 */
export function parseFxSetting(value, defaultValue) {
  const raw = String(value ?? '').trim();
  if (raw.toUpperCase() === 'DEFAULT') return defaultValue;
  const choice = classifyFxValue(raw);
  return choice?.kind === 'colour' ? choice.hex : choice?.name;
}
/**
 * Whispers the GM that a heal/hurt effect is not known, and which one is kept.
 *
 * @param {string} name    - The effect asked for.
 * @param {string} label   - 'heal' or 'hurt'.
 * @param {string} current - Current setting.
 */
export function warnUnknownFx(name, label, current) {
  gmWarning(rich(label === 'heal' ? 'fx.unknownHeal' : 'fx.unknownHurt', { name, current }));
}
/**
 * Normalizes a `!aura heal` / `!aura hurt` argument. Accepts a hex colour, a Roll20
 * built-in effect name, or a custom FX name/id (stored by its canonical name).
 * `default` restores the shipped colour. Anything else keeps the fallback and warns the GM.
 *
 * @param {string} value        - Raw command argument.
 * @param {string} fallback     - Current setting, kept when the input is invalid.
 * @param {string} label        - 'heal' or 'hurt' (for messages).
 * @param {string} defaultValue - Shipped default for this setting.
 * @returns {string} The normalized setting value.
 */
export function normalizeFxSetting(value, fallback, label, defaultValue) {
  const raw = String(value ?? '').trim();
  if (!raw) return fallback;
  const setting = parseFxSetting(raw, defaultValue);
  if (setting !== undefined) return setting;
  warnUnknownFx(raw, label, fallback);
  return fallback;
}
/**
 * Plays a jukebox track when a token dies.
 * Accepts a comma-separated list of track names; picks one at random.
 *
 * @param {string} trackname - Track name or comma-separated list of track names.
 */
export function playDeath(trackname) {
  const list = String(trackname)
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
  if (!list.length) return;
  const resolvedName = list[Math.floor(Math.random() * list.length)]; // NOSONAR — random track selection, not security-sensitive
  const track = findObjs({ type: 'jukeboxtrack', title: resolvedName })[0];
  if (track) {
    track.set({ playing: false, softstop: false, volume: 50 });
    track.set({ playing: true });
  } else {
    log(`${SCRIPT_NAME}: No track found named ${resolvedName}`);
  }
}
/**
 * Spawns a scaled particle FX at a token's position using a custom FX definition.
 * Merges the provided definition against FX_PARAM_DEFAULTS so partial definitions work.
 *
 * @param {number} scale   - Scaling factor derived from token height (height / 70).
 * @param {number} hitSize - Hit-size factor based on damage proportion (0.2–1.0).
 * @param {number} left    - Horizontal pixel position of the token on the page.
 * @param {number} top     - Vertical pixel position of the token on the page.
 * @param {object} fx      - Partial or complete Roll20 custom FX definition object.
 * @param {string} pageId  - ID of the Roll20 page on which to spawn the FX.
 */
export function spawnFX(scale, hitSize, left, top, fx, pageId) {
  const m = { ...FX_PARAM_DEFAULTS, ...fx };

  // Prefer colours from the incoming partial `fx` first (nullish), then merged `m`.
  // Order matters: after merge, `m.startColour` can still be FX_PARAM_DEFAULTS grey
  // while the real colour only exists on `fx.startColor` (Roll20 / heal seed used
  // American keys only). Using `||` on `m` alone would always pick the grey default.
  const pick = (obj, keys) => {
    if (!obj) return undefined;
    for (const key of keys) {
      const v = obj[key];
      if (v !== undefined && v !== null) return v;
    }
    return undefined;
  };
  const startKeys = ['startColour', 'startColor', 'startcolour', 'startcolor'];
  const endKeys = ['endColour', 'endColor', 'endcolour', 'endcolor'];
  const startRndKeys = ['startColourRandom', 'startColorRandom', 'startcolourrandom', 'startcolorrandom'];
  const endRndKeys = ['endColourRandom', 'endColorRandom', 'endcolourrandom', 'endcolorrandom'];
  const startClr = pick(fx, startKeys) ?? pick(m, startKeys);
  const endClr = pick(fx, endKeys) ?? pick(m, endKeys);
  const startClrRnd = pick(fx, startRndKeys) ?? pick(m, startRndKeys);
  const endClrRnd = pick(fx, endRndKeys) ?? pick(m, endRndKeys);

  spawnFxWithDefinition(
    left,
    top,
    {
      maxParticles: m.maxParticles * hitSize,
      duration: m.duration * hitSize,
      size: (m.size * scale) / 2,
      sizeRandom: (m.sizeRandom * scale) / 2,
      lifeSpan: m.lifeSpan,
      lifeSpanRandom: m.lifeSpanRandom,
      speed: m.speed * scale,
      speedRandom: m.speedRandom * scale,
      angle: m.angle,
      angleRandom: m.angleRandom,
      emissionRate: m.emissionRate * hitSize * 2,
      startColour: startClr,
      startColor: startClr,
      endColour: endClr,
      endColor: endClr,
      startColourRandom: startClrRnd,
      startColorRandom: startClrRnd,
      endColourRandom: endClrRnd,
      endColorRandom: endClrRnd,
      gravity: { x: m.gravity.x * scale, y: m.gravity.y * scale },
    },
    pageId,
  );
}
/**
 * Safely reads a Roll20 custfx definition and returns a plain mutable object.
 * Roll20 may return the definition as either an object or a JSON string.
 *
 * @param {object} fxObj - Roll20 custfx object.
 * @returns {object|null} Parsed FX definition object, or null if unavailable/invalid.
 */
export function getFxDefinition(fxObj) {
  if (!fxObj) return null;

  const raw = fxObj.get('definition');
  if (!raw) return null;

  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch (err) {
      log(`${SCRIPT_NAME}: Failed to parse FX definition: ${err.message}`);
      return null;
    }
  }

  if (typeof raw === 'object') {
    return deepClone(raw);
  }

  return null;
}
/**
 * Returns the hex colour the default heal/hurt particle burst should use: the global
 * HealFX/HurtFX setting when it is a colour, otherwise the shipped default colour
 * (the setting then names an effect, and the default burst only plays as a fallback).
 *
 * @param {boolean} isHeal - True for the heal burst, false for hurt.
 * @returns {string} 6-digit hex colour.
 */
export function getDefaultFxColour(isHeal) {
  const key = isHeal ? 'HealFX' : 'HurtFX';
  const setting = state.HealthColors[key];
  return isHex6(setting) ? setting : DEFAULTS[key];
}
/**
 * Writes a solid RGBA colour into every start/end colour key of an FX definition
 * (both British and American spellings) and neutralizes the random colour channels.
 *
 * @param {object}   def - FX definition to mutate.
 * @param {number[]} rgb - RGBA array from hexToRgb.
 * @returns {object} The same definition, for chaining.
 */
export function applyFxColour(def, rgb) {
  def.startColour = rgb;
  def.startColor = rgb;
  def.endColour = rgb;
  def.endColor = rgb;
  def.startColourRandom = [0, 0, 0, 0];
  def.startColorRandom = [0, 0, 0, 0];
  def.endColourRandom = [0, 0, 0, 0];
  def.endColorRandom = [0, 0, 0, 0];
  return def;
}
/**
 * Builds the normalized default Hurt/Heal definition payload used for
 * campaign custom FX objects.
 *
 * @param {boolean} isHeal - True for Heal profile, false for Hurt profile.
 * @param {object} baseDef - Existing definition to merge into.
 * @returns {object} Updated definition with normalized color/profile fields.
 */
export function buildDefaultFxDefinition(isHeal, baseDef) {
  const def = { ...baseDef };
  applyFxColour(def, hexToRgb(getDefaultFxColour(isHeal)));

  // Keep the vivid profile that reads clearly in live play.
  if (isHeal) {
    def.maxParticles = 220;
    def.emissionRate = 260;
    def.size = 12;
    def.sizeRandom = 4;
    def.lifeSpan = 40;
    def.lifeSpanRandom = 6;
    def.speed = 0.8;
    def.speedRandom = 1;
  } else {
    def.maxParticles = 200;
    def.emissionRate = 180;
    def.size = 10;
    def.sizeRandom = 2;
    def.lifeSpan = 22;
    def.lifeSpanRandom = 3;
    def.speed = 8;
    def.speedRandom = 2;
  }
  return def;
}
/**
 * Applies current Heal/Hurt colors and profile tuning to campaign default
 * custom FX objects. This is called on install/reset and when color settings
 * change so runtime spawns can use stable pre-synced definitions.
 */
export function syncDefaultFxObjects() {
  const fxHurt = findObjs({ _type: 'custfx', name: '-DefaultHurt' }, { caseInsensitive: true })[0];
  const fxHeal = findObjs({ _type: 'custfx', name: '-DefaultHeal' }, { caseInsensitive: true })[0];
  if (fxHeal) {
    const base = getFxDefinition(fxHeal) || DEFAULT_HEAL_FX;
    fxHeal.set({ definition: buildDefaultFxDefinition(true, base) });
  }
  if (fxHurt) {
    const base = getFxDefinition(fxHurt) || DEFAULT_HURT_FX;
    fxHurt.set({ definition: buildDefaultFxDefinition(false, base) });
  }
}
/**
 * Recreates HealthColors default custom FX objects in the campaign.
 * Useful when legacy/stale custfx definitions exist from older script versions.
 */
export function resetDefaultFxObjects() {
  const existing = findObjs({ _type: 'custfx' }, { caseInsensitive: true }).filter((fx) =>
    /-Default(Hurt|Heal)/i.test(fx.get('name') || ''),
  );
  existing.forEach((fx) => fx.remove());
  gmLine(rich('fx.recreating'));
  checkInstall();
}
// Missing-FX warnings already whispered (keyed by source, character and name) so a bad
// name is reported once per setting change rather than on every HP tick.
export const warnedMissingFx = new Set();
/**
 * Logs, and whispers once, that a configured FX name could not be found, naming the
 * setting or character attribute to fix. The caller falls back to the default burst.
 *
 * @param {string}  fxName - The unresolved effect name.
 * @param {string}  source - 'heal' | 'hurt' (global setting) or 'USEHEAL' | 'USEBLOOD' (attribute).
 * @param {string}  label  - Character/token name for context ('' for the global setting).
 * @param {boolean} isHeal - True for a heal event.
 */
export function warnMissingFx(fxName, source, label, isHeal) {
  const key = `${source}|${label}|${fxName}`;
  const isAttr = source === 'USEHEAL' || source === 'USEBLOOD';
  const where = isAttr ? `the ${source} attribute on "${label}"` : `!aura ${source}`;
  log(
    `${SCRIPT_NAME}: effect "${fxName}" not found; check ${where}. Using the default ${isHeal ? 'heal' : 'hurt'} effect.`,
  );
  if (warnedMissingFx.has(key)) return;
  warnedMissingFx.add(key);
  const messageKeys = {
    heal: 'fx.missingHeal',
    hurt: 'fx.missingHurt',
    USEHEAL: 'fx.missingUseHeal',
    USEBLOOD: 'fx.missingUseBlood',
  };
  gmWarning(rich(messageKeys[source], { name: fxName, character: label }));
}
/**
 * Builds the colour-burst choice for the shipped default heal/hurt particle FX.
 * Without `hex` the burst uses the global colour (the pre-synced `-DefaultHeal`/`-DefaultHurt`
 * object is spawned by id); with `hex` a per-character colour is injected into a copy of
 * the definition and spawned scaled.
 *
 * @param {boolean} isHeal - True for a heal event.
 * @param {string}  [hex]  - Per-character override colour.
 * @returns {{kind:'colour',hex:string,global:boolean}} The colour choice.
 */
export function defaultColourChoice(isHeal, hex) {
  if (hex) return { kind: 'colour', hex, global: false };
  return { kind: 'colour', hex: getDefaultFxColour(isHeal), global: true };
}
/**
 * Resolves which FX to spawn for a heal or hurt event.
 * Precedence: per-character override (`USEHEAL` / `USEBLOOD`) → global `HealFX` / `HurtFX`.
 * An override may be `DEFAULT` (use the global setting), a hex colour, or a comma-separated
 * list of built-in effect names and/or custom FX names. Unknown names warn and fall back.
 *
 * @param {boolean}          isHeal   - True when HP went up.
 * @param {string|undefined} override - Per-character attribute value.
 * @param {string}           [label]  - Character/token name for error context.
 * @returns {object[]} FX choices for spawnFxChoice.
 */
export function resolveFxChoices(isHeal, override, label) {
  const raw = String(override ?? '').trim();

  if (!raw || raw.toUpperCase() === 'DEFAULT') {
    const setting = state.HealthColors[isHeal ? 'HealFX' : 'HurtFX'];
    const choice = classifyFxValue(setting);
    if (!choice) {
      warnMissingFx(setting, isHeal ? 'heal' : 'hurt', '', isHeal);
      return [defaultColourChoice(isHeal)];
    }
    return [choice.kind === 'colour' ? defaultColourChoice(isHeal) : choice];
  }

  if (isHex6(raw)) return [defaultColourChoice(isHeal, raw.replace('#', '').toUpperCase())];

  const choices = raw
    .split(',')
    .map((fxName) => fxName.trim())
    .filter((fxName) => fxName !== '')
    .map((fxName) => {
      const choice = classifyFxValue(fxName);
      if (choice) return choice.kind === 'colour' ? defaultColourChoice(isHeal, choice.hex) : choice;
      warnMissingFx(fxName, isHeal ? 'USEHEAL' : 'USEBLOOD', label, isHeal);
      return defaultColourChoice(isHeal);
    });

  return choices.length ? choices : [defaultColourChoice(isHeal)];
}
/**
 * Spawns one resolved FX choice at a token.
 *  - builtin: Roll20 effect by name (`spawnFx`, or `spawnFxBetweenPoints` for directional
 *    types). Built-in effects are fixed-size and are not scaled by token size or damage.
 *  - custom:  the campaign custom FX definition, scaled by token size and hit size.
 *  - colour:  the default heal/hurt burst — spawned by id when it uses the global colour
 *    (avoids client colour drift), otherwise recoloured and spawned by definition.
 *
 * @param {object}  choice  - Entry from resolveFxChoices.
 * @param {object}  obj     - Roll20 token graphic object.
 * @param {boolean} isHeal  - True for a heal event.
 * @param {number}  scale   - Token-size scale factor (height / 70).
 * @param {number}  hitSize - Damage-proportion factor (0.2–1.0).
 */
export function spawnFxChoice(choice, obj, isHeal, scale, hitSize) {
  const left = obj.get('left');
  const top = obj.get('top');
  const pageId = obj.get('pageid');

  if (choice.kind === 'builtin') {
    const type = choice.name.split('-')[0];
    if (DIRECTIONAL_FX_TYPES.has(type)) {
      spawnFxBetweenPoints({ x: left, y: top }, { x: left, y: top }, choice.name, pageId);
    } else {
      spawnFx(left, top, choice.name, pageId);
    }
    return;
  }

  if (choice.kind === 'custom') {
    const def = getFxDefinition(choice.fxObj);
    if (def) spawnFX(scale, hitSize, left, top, def, pageId);
    return;
  }

  const defaultName = isHeal ? '-DefaultHeal' : '-DefaultHurt';
  const defaultFx = findObjs({ _type: 'custfx', name: defaultName }, { caseInsensitive: true })[0];
  if (choice.global && defaultFx) {
    spawnFx(left, top, defaultFx.id, pageId);
    return;
  }
  const def = getFxDefinition(defaultFx) || { ...(isHeal ? DEFAULT_HEAL_FX : DEFAULT_HURT_FX) };
  applyFxColour(def, hexToRgb(choice.hex));
  spawnFX(scale, hitSize, left, top, def, pageId);
}
/**
 * Gates and triggers particle FX when HP changes on a non-forced update.
 * `USEBLOOD` set to OFF/NO keeps its long-standing meaning of no HealthColors FX at all
 * for that character; `USEHEAL` OFF/NO suppresses only the heal FX.
 *
 * @param {object}           obj        - Roll20 token graphic object.
 * @param {object|undefined} oCharacter - Roll20 character object.
 * @param {number}           curValue   - Current bar value.
 * @param {number|string}    prevValue  - Previous bar value.
 * @param {number}           maxValue   - Maximum bar value.
 * @param {string}           [update]   - Pass 'YES' to suppress FX on forced refreshes.
 */
export function maybeSpawnFX(obj, oCharacter, curValue, prevValue, maxValue, update) {
  if (update === 'YES' || Number.isNaN(prevValue) || curValue === prevValue) return;
  if (!state.HealthColors.FX || !ownsArea('effects')) return;
  const useBlood = oCharacter ? lookupUseBlood(oCharacter) : undefined;
  if (isFxOff(useBlood)) return;
  const isHeal = curValue > prevValue;
  const useHeal = isHeal && oCharacter ? lookupUseHeal(oCharacter) : undefined;
  if (isHeal && isFxOff(useHeal)) return;
  const amount = Math.abs(curValue - prevValue);
  const scale = obj.get('height') / 70;
  const hitSize = Math.max(Math.min((amount / maxValue) * 4, 1), 0.2) * (randomInt(60, 100) / 100);
  const fxLabel = (oCharacter && oCharacter.get('name')) || obj.get('name') || '';
  resolveFxChoices(isHeal, isHeal ? useHeal : useBlood, fxLabel).forEach((choice) =>
    spawnFxChoice(choice, obj, isHeal, scale, hitSize),
  );
}
/**
 * Whispers the GM a list of the campaign's custom FX (name + id, with one-click Heal/Hurt
 * set buttons) and a reference of Roll20's built-in `<type>-<colour>` effect names.
 * Triggered by `!aura listfx` and the "List FX" menu button.
 */
export function whisperFxList() {
  const custom = (findObjs({ _type: 'custfx' }) || [])
    .slice()
    .sort((a, b) => String(a.get('name') || '').localeCompare(String(b.get('name') || '')));
  const heal = button(rich('buttons.heal'), '!aura heal');
  const hurt = button(rich('buttons.hurt'), '!aura hurt');
  // One height for every row: the longer of the two labels in half the button column.
  const lines = buttonLines([heal, hurt], rowButtonWidths(2)[0]);
  const rows = custom.map((fx) => {
    const name = escapeForChat(String(fx.get('name') || '').trim() || tr('common.unnamed'));
    const buttons = buildButtonGrid(
      [button(heal.labelHtml, `!aura heal ${fx.id}`), button(hurt.labelHtml, `!aura hurt ${fx.id}`)],
      2,
      { lines },
    );
    return [buttons, `<strong>${name}</strong>`, `<span style="font-size:0.8em">${fx.id}</span>`];
  });
  const table = rows.length
    ? buildTable([tr('fx.list.colSet'), tr('fx.list.colName'), tr('fx.list.colId')], rows, [
        `${VALUE_BUTTON_PX + 14}px`,
      ])
    : buildNote(rich('fx.list.empty'));
  const builtin = [
    rich('fx.list.builtin'),
    rich('fx.list.types', { list: BUILTIN_FX_TYPES.join(', ') }),
    rich('fx.list.colours', { list: BUILTIN_FX_COLORS.join(', ') }),
    rich('fx.list.howTo'),
  ]
    .map(buildNote)
    .join('');
  const current = rich('fx.list.current', { heal: state.HealthColors.HealFX, hurt: state.HealthColors.HurtFX });
  gmWhisper(`${buildLine(current)}${table}${builtin}`, tr('fx.list.title'));
}
