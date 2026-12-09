/**
 * Default values written into `state.HealthColors` on first install or after a reset.
 * Every key maps directly to a property used at runtime — changing a value here changes
 * the out-of-the-box behavior for new or reset campaigns.
 *
 * @property {boolean} auraColorOn  - Master on/off switch for the whole script.
 * @property {string}  auraBar      - Which token bar to read HP from ('bar1'|'bar2'|'bar3'|'bar4').
 * @property {boolean} auraTint     - When true, colors the token tint instead of the aura rings.
 * @property {number}  auraPercPC   - HP % threshold below which the PC aura activates (0–100).
 * @property {number}  auraPerc     - HP % threshold below which the NPC aura activates (0–100).
 * @property {boolean} PCAura       - Whether to show a health aura on player-character tokens.
 * @property {boolean} NPCAura      - Whether to show a health aura on monster/NPC tokens.
 * @property {boolean} auraDeadPC   - Whether to mark a PC token with the dead status at 0 HP.
 * @property {boolean} auraDead     - Whether to mark an NPC token with the dead status at 0 HP.
 * @property {string}  GM_PCNames   - GM visibility of PC token names ('Yes'|'No'|'Off').
 * @property {string}  PCNames      - Player visibility of PC token names ('Yes'|'No'|'Off').
 * @property {string}  GM_NPCNames  - GM visibility of NPC token names ('Yes'|'No'|'Off').
 * @property {string}  NPCNames     - Player visibility of NPC token names ('Yes'|'No'|'Off').
 * @property {number}  AuraSize     - Page units (usually feet) the aura extends beyond the token edge.
 * @property {string}  Aura1Shape   - Shape applied to the Aura 1 health ring in aura mode: a Roll20 shape
 *                                      (Circle, Square, Hex, Circle Border, Square Border, Hex Border),
 *                                      Auto / Auto Border (hex on hex-grid pages, circle otherwise), or
 *                                      Keep (leave each token's own shape alone).
 * @property {number}  auraOpacity  - Aura 1 health-ring opacity in percent (100 = solid, as before).
 * @property {boolean} auraLockPlayers - When true (aura mode), controlling players cannot edit Aura 1.
 * @property {string}  Aura1Color   - Reference value only (aura mode colours Aura 1 by health).
 * @property {number}  Aura2Size    - Reference value only; Aura 2 is never changed by the script.
 * @property {string}  Aura2Shape   - Reference value only; Aura 2 is never changed by the script.
 * @property {string}  Aura2Color   - Reference value only; Aura 2 is never changed by the script.
 * @property {boolean} OneOff       - When true, tokens without a linked character also get auras.
 * @property {boolean} FX           - Whether to spawn particle FX on HP changes.
 * @property {string}  HealFX       - Healing effect: a hex color (no '#') that recolours the default particle
 *                                      burst, a Roll20 built-in effect name (`glow-holy`), or a custom FX name.
 * @property {string}  HurtFX       - Hurt/damage effect; same formats as HealFX (default a red particle burst).
 * @property {string}  auraDeadFX   - Jukebox track name to play on death, or 'None' to disable.
 * @property {string}  colorPalette - Health aura colour palette ('default'|'colorblind').
 * @property {boolean} deathSavesOn   - Master toggle for the optional Death Save Integration (off by default).
 * @property {string}  dsSuccessAttr  - Death-save success attribute name(s); single name or comma-separated list
 *                                      of boolean checkboxes (D&D sheets use three). Read via the `@{}` chat parser
 *                                      through the generated Death-Saves macro, since the API can't read Beacon sheets.
 * @property {string}  dsFailureAttr  - Death-save failure attribute name(s); same single-or-list format.
 * @property {string}  dsDyingMarker  - Roll20 status marker for a dying PC at 0 HP (default 'skull'; for the D&D
 *                                      "Unconscious" condition marker use its exact tag from `!aura deathsaves markers`).
 * @property {string}  dsStableMarker - Roll20 status marker for a stable PC (3 successes) (default 'green').
 * @property {string}  language       - Language for menus, messages and the Help handout (default 'en-US').
 * @property {boolean} showReadyMessage - Whisper the GM a short ready card at each sandbox start (default false).
 */
export const DEFAULTS = {
  auraColorOn: true,
  auraBar: 'bar1',
  auraTint: false,
  auraPercPC: 100,
  auraPerc: 100,
  PCAura: true,
  NPCAura: true,
  auraDeadPC: true,
  auraDead: true,
  GM_PCNames: 'Yes',
  PCNames: 'Yes',
  GM_NPCNames: 'Yes',
  NPCNames: 'Yes',
  AuraSize: 0.35,
  Aura1Shape: 'Auto',
  auraOpacity: 100,
  auraLockPlayers: true,
  Aura1Color: '00FF00',
  Aura2Size: 5,
  Aura2Shape: 'Square',
  Aura2Color: '806600',
  OneOff: false,
  FX: true,
  HealFX: 'FDDC5C',
  HurtFX: 'FF0000',
  auraDeadFX: 'None',
  colorPalette: 'default',
  deathSavesOn: false,
  dsSuccessAttr: 'deathsave_succ1,deathsave_succ2,deathsave_succ3',
  dsFailureAttr: 'deathsave_fail1,deathsave_fail2,deathsave_fail3',
  dsDyingMarker: 'skull',
  dsStableMarker: 'green',
  language: 'en-US',
  showReadyMessage: false,
};
export const COLOR_PALETTES = {
  default: {
    high: [0, 255, 0], // green
    mid: [255, 255, 0], // yellow
    low: [255, 0, 0], // red
    dead: [0, 0, 0], // black
  },
  colorblind: {
    high: [51, 187, 238], // cyan
    mid: [238, 119, 51], // orange
    low: [204, 51, 17], // magenta
    dead: [0, 0, 0], // black
  },
};
/**
 * Roll20's built-in particle-effect vocabulary. A built-in effect name is `<type>-<colour>`
 * (e.g. `glow-holy`, `explode-blood`), exactly as shown in the in-game Effects menu.
 * Directional types (beam, breath, splatter) need a start and end point, so they are
 * spawned with `spawnFxBetweenPoints` from the token's own position.
 */
export const BUILTIN_FX_TYPES = [
  'beam',
  'bomb',
  'breath',
  'bubbling',
  'burn',
  'burst',
  'explode',
  'glow',
  'missile',
  'nova',
  'splatter',
];
export const BUILTIN_FX_COLORS = [
  'acid',
  'blood',
  'charm',
  'death',
  'fire',
  'frost',
  'holy',
  'magic',
  'slime',
  'smoke',
  'water',
];
export const DIRECTIONAL_FX_TYPES = new Set(['beam', 'breath', 'splatter']);
export const BUILTIN_FX_PATTERN = new RegExp(`^(${BUILTIN_FX_TYPES.join('|')})-(${BUILTIN_FX_COLORS.join('|')})$`);
/**
 * Seed definition for the '-DefaultHurt' Roll20 custom FX object created at install.
 * Models a downward-falling burst (blood/debris) triggered when a token loses HP.
 * `startColour` and `endColour` are placeholder zeroes — they are overwritten at
 * runtime with the value of `state.HealthColors.HurtFX` (or a per-character override)
 * before the FX is spawned, so changing them here has no visible effect.
 *
 * @property {number}   maxParticles   - Maximum simultaneous particles in the burst.
 * @property {number}   duration       - How long (in frames) the emitter runs.
 * @property {number}   size           - Base particle diameter before scale is applied.
 * @property {number}   sizeRandom     - Random variance added to each particle's size.
 * @property {number}   lifeSpan       - Frames each particle lives before fading.
 * @property {number}   lifeSpanRandom - Random variance added to each particle's lifespan.
 * @property {number}   speed          - Base particle speed before scale is applied.
 * @property {number}   speedRandom    - Random variance added to each particle's speed.
 * @property {{x:number,y:number}} gravity - Per-frame acceleration applied to all particles.
 * @property {number}   angle          - Emission direction in degrees (270 = straight down).
 * @property {number}   angleRandom    - Cone spread around the emission angle.
 * @property {number}   emissionRate   - Particles emitted per frame while the emitter is active.
 * @property {number[]} startColour    - RGBA start colour placeholder; overwritten at runtime.
 * @property {number[]} endColour      - RGBA end colour placeholder; overwritten at runtime.
 */
export const DEFAULT_HURT_FX = {
  maxParticles: 150,
  duration: 50,
  size: 10,
  sizeRandom: 3,
  lifeSpan: 25,
  lifeSpanRandom: 5,
  speed: 8,
  speedRandom: 3,
  gravity: { x: 0.01, y: 0.65 },
  angle: 270,
  angleRandom: 25,
  emissionRate: 100,
  startColour: [0, 0, 0, 0],
  endColour: [0, 0, 0, 0],
};
/**
 * Seed definition for the '-DefaultHeal' Roll20 custom FX object created at install.
 * Models a soft omnidirectional sparkle/glow triggered when a token regains HP.
 * Like DEFAULT_HURT_FX, `startColour` and `endColour` are placeholders overwritten
 * at runtime with `state.HealthColors.HealFX` before the FX is spawned.
 *
 * @property {number}   maxParticles   - Maximum simultaneous particles in the burst.
 * @property {number}   duration       - How long (in frames) the emitter runs.
 * @property {number}   size           - Base particle diameter before scale is applied.
 * @property {number}   sizeRandom     - Random variance added to each particle's size (larger
 *                                       than hurt to produce a softer, more diffuse bloom).
 * @property {number}   lifeSpan       - Frames each particle lives before fading.
 * @property {number}   lifeSpanRandom - Random variance added to each particle's lifespan.
 * @property {number}   speed          - Base particle speed (slow drift upward).
 * @property {number}   speedRandom    - Random variance added to each particle's speed.
 * @property {number}   angle          - Emission direction in degrees (0 = straight up).
 * @property {number}   angleRandom    - 180° spread produces full omnidirectional emission.
 * @property {number}   emissionRate   - Very high rate creates a dense initial burst.
 * @property {number[]} startColour    - RGBA start colour placeholder; overwritten at runtime.
 * @property {number[]} endColour      - RGBA end colour placeholder; overwritten at runtime.
 */
export const DEFAULT_HEAL_FX = {
  maxParticles: 150,
  duration: 50,
  size: 10,
  sizeRandom: 15,
  lifeSpan: 50,
  lifeSpanRandom: 30,
  speed: 0.5,
  speedRandom: 2,
  angle: 0,
  angleRandom: 180,
  emissionRate: 1000,
  startColour: [0, 0, 0, 0],
  endColour: [0, 0, 0, 0],
};
/**
 * Fallback baseline merged into every FX definition by `spawnFX` before spawning.
 * This is NOT a Roll20 custfx object — it is a local safety net that ensures
 * `spawnFX` never passes `undefined` for a required Roll20 FX field when a custom
 * or per-character definition omits optional properties.
 * Merge order: `{ ...FX_PARAM_DEFAULTS, ...userDefinition }`, so any property
 * present in the real definition takes precedence over these fallbacks.
 *
 * @property {number}   maxParticles   - Fallback particle count.
 * @property {number}   duration       - Fallback emitter duration (frames).
 * @property {number}   size           - Fallback particle size.
 * @property {number}   sizeRandom     - Fallback size variance.
 * @property {number}   lifeSpan       - Fallback particle lifespan (frames).
 * @property {number}   lifeSpanRandom - Fallback lifespan variance.
 * @property {number}   speed          - Fallback particle speed (0 = stationary).
 * @property {number}   speedRandom    - Fallback speed variance.
 * @property {number}   angle          - Fallback emission angle in degrees.
 * @property {number}   angleRandom    - Fallback angular spread.
 * @property {number}   emissionRate   - Fallback particles emitted per frame.
 * @property {number[]} startColour        - Fallback RGBA start colour (British spelling; opaque grey).
 * @property {number[]} startColor         - Fallback RGBA start color (American spelling; same value).
 * @property {number[]} endColour          - Fallback RGBA end colour (British spelling; opaque black).
 * @property {number[]} endColor           - Fallback RGBA end color (American spelling; same value).
 * @property {number[]} startColourRandom  - Fallback start colour randomization (zeroed).
 * @property {number[]} startColorRandom   - Fallback start color randomization (zeroed).
 * @property {number[]} endColourRandom    - Fallback end colour randomization (zeroed).
 * @property {number[]} endColorRandom     - Fallback end color randomization (zeroed).
 * @property {{x:number,y:number}} gravity - Fallback gravity (none).
 */
export const FX_PARAM_DEFAULTS = {
  maxParticles: 100,
  duration: 100,
  size: 15,
  sizeRandom: 5,
  lifeSpan: 50,
  lifeSpanRandom: 20,
  speed: 1,
  speedRandom: 1,
  angle: 0,
  angleRandom: 0,
  emissionRate: 10,
  startColour: [128, 128, 128, 1],
  startColor: [128, 128, 128, 1],
  endColour: [0, 0, 0, 1],
  endColor: [0, 0, 0, 1],
  startColourRandom: [0, 0, 0, 0],
  startColorRandom: [0, 0, 0, 0],
  endColourRandom: [0, 0, 0, 0],
  endColorRandom: [0, 0, 0, 0],
  gravity: { x: 0, y: 0 },
};
