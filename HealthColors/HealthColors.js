/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: HealthColors (One-Click: Aura/Tint HealthColors)
 * Script: HealthColors.js
 * Version: 2.6.0
 * Built: 2026-12-09T13:58:29.357Z
 */
const HealthColorsMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'HealthColors';
  const VERSION = '2.6.0';
  const UPDATED = '2026-12-09T13:58:29.357Z';

  /** State shape version: a different value wipes state.HealthColors on load. */
  const SCHEMA_VERSION = '1.1.0';

  /** The chat command word. */
  const COMMAND = '!aura';

  // Death Save Integration timing and limits.
  const DEATH_SAVE_POLL_INTERVAL_MS = 3000;
  const DEATH_SAVE_PROBE_BACKOFF_MS = 30000;
  const DEATH_SAVE_PROBE_MAX_ATTRS = 24;
  const DEATH_SAVE_PROBE_INFLIGHT_TIMEOUT_MS = 15000;

  /** Lowest Mod Script Sandbox version whose sheet-item API reads Beacon sheet values live. */
  const BEACON_SANDBOX_MIN_VERSION = 1.5;

  /** Name of the GM-only help handout HealthColors creates and keeps up to date. */
  const HANDOUT_NAME = `${SCRIPT_NAME} — Help & Reference`;
  // Journal icon (the handout's avatar): the plain HealthColors icon in Roll20's file store.
  // Roll20 keeps it as `.../max.webp?<number>`, so it is matched on its image path.
  // Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/506991608/0og22VUV242thmX-8wy8wQ/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  // Colour palette for chat cards, the menu and the Help handout. The house layout (every
  // MidNiteShadow7 Mod): dark slate backgrounds with light text, so everything reads the same in
  // Roll20's light and dark themes; each Mod has its own accent and button colour
  // (HealthColors: its long-standing steel blue).
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#76add6';
  const COLOR_BUTTON_BG = '#2e6f96';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';
  // A setting that is switched off: a secondary button with red-brown fill.
  const COLOR_OFF_BG = '#5a2a2a';
  const COLOR_OFF_BORDER = '#a84d4d';

  const AUTHOR_LINKS = {
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    },
  };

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
  const DEFAULTS = {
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
  const COLOR_PALETTES = {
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
  const BUILTIN_FX_TYPES = [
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
  const BUILTIN_FX_COLORS = [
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
  const DIRECTIONAL_FX_TYPES = new Set(['beam', 'breath', 'splatter']);
  const BUILTIN_FX_PATTERN = new RegExp(`^(${BUILTIN_FX_TYPES.join('|')})-(${BUILTIN_FX_COLORS.join('|')})$`);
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
  const DEFAULT_HURT_FX = {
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
  const DEFAULT_HEAL_FX = {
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
  const FX_PARAM_DEFAULTS = {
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

  /**
   * Converts a health percentage (0–100+) to a hex color using the active palette.
   * Values above 100% return blue; 0% uses dead; 1–100 interpolate low→mid→high.
   *
   * @param {number} pct - Health percentage.
   * @returns {string} A 6-digit hex color string, e.g. '#FF0000'.
   */
  function percentToHex(pct) {
    const normalizedPct = Math.max(0, Number(pct) || 0);
    if (normalizedPct > 100) return '#0000ff';
    const paletteName = state?.HealthColors?.colorPalette || 'default';
    const { high, mid, low, dead } = COLOR_PALETTES[paletteName] || COLOR_PALETTES.default;
    const rgbToHex = (rgb) =>
      // eslint-disable-next-line no-bitwise
      `#${((1 << 24) + (rgb[0] << 16) + (rgb[1] << 8) + rgb[2]).toString(16).slice(1)}`;

    if (normalizedPct === 0) {
      return rgbToHex(dead);
    }

    const t = normalizedPct >= 50 ? (normalizedPct - 50) / 50 : normalizedPct / 50;
    const from = normalizedPct >= 50 ? mid : low;
    const to = normalizedPct >= 50 ? high : mid;
    const r = Math.round(from[0] + (to[0] - from[0]) * t);
    const g = Math.round(from[1] + (to[1] - from[1]) * t);
    const b = Math.round(from[2] + (to[2] - from[2]) * t);
    return rgbToHex([r, g, b]);
  }
  /**
   * Parses a hex color string into an RGBA array suitable for Roll20 FX definitions.
   * Returns [0,0,0,0] when the input is invalid.
   *
   * @param {string} hex - Hex color string with or without leading '#'.
   * @returns {number[]} Array of [r, g, b, a] where a is always 1.0 on success.
   */
  function hexToRgb(hex) {
    const cleanHex = (hex || '').replace('#', '').trim();
    const parts = /^([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(cleanHex);
    if (parts) {
      const rgb = parts.slice(1).map((d) => Number.parseInt(d, 16));
      rgb.push(1);
      return rgb;
    }
    // Log invalid hex attempts if they appear non-empty
    if (cleanHex) log(`${SCRIPT_NAME}: hexToRgb received invalid hex: "${hex}"`);
    return [0, 0, 0, 0];
  }
  /**
   * Returns a random integer between min and max inclusive.
   *
   * @param {number} min - Lower bound (inclusive).
   * @param {number} max - Upper bound (inclusive).
   * @returns {number} Random integer in [min, max].
   */
  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min; // NOSONAR — cosmetic FX variance, not security-sensitive
  }
  /**
   * Creates a plain-object snapshot of a Roll20 API object or any serialisable value.
   * Uses JSON round-trip rather than structuredClone so that Roll20 proxy objects have
   * their toJSON() method called, producing a plain object whose properties are
   * accessible directly (e.g. prev.bar1_value) rather than through .get().
   *
   * @param {object} obj - Roll20 API object or plain object to snapshot.
   * @returns {object} Plain object deep copy.
   */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj)); // NOSONAR — intentional: triggers Roll20 proxy toJSON()
  }
  /**
   * Returns true when the value is a 6-digit hex colour, with or without a leading '#'.
   *
   * @param {string} value - Candidate value.
   * @returns {boolean} True for a 6-digit hex colour.
   */
  function isHex6(value) {
    return /^#?[0-9A-Fa-f]{6}$/.test(
      String(value ?? '')
        .trim()
        .replace('#', ''),
    );
  }
  /**
   * Escapes text for safe display in a chat whisper. Converts HTML-significant and
   * Roll20-parser-significant characters to HTML entities so arbitrary sheet content
   * (attribute names/values that contain `@{}`, `%{}`, `[[ ]]`, `?{}`, `#macro`, etc.)
   * is shown literally instead of being executed — which would emit "Unable to find
   * ability …" / roll SyntaxError noise. Use for any sheet/marker-derived debug output.
   *
   * @param {string|number|undefined} text - Raw text to display.
   * @returns {string} Entity-escaped, display-safe text.
   */
  function escapeForChat(text) {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '[': '&#91;',
      ']': '&#93;',
      '{': '&#123;',
      '}': '&#125;',
      '@': '&#64;',
      '%': '&#37;',
      '?': '&#63;',
      '#': '&#35;',
      '|': '&#124;',
      '`': '&#96;',
      '~': '&#126;',
    };
    // Single pass: each source char is replaced once, so the inserted entities (which
    // themselves contain '&' and '#') are not re-escaped.
    return String(text ?? '').replace(/[&<>[\]{}@%?#|`~]/g, (ch) => entities[ch]);
  }

  /**
   * Escapes text for HTML (handouts, attribute values and button labels).
   *
   * @param {*} text - Value to escape.
   * @returns {string} HTML-safe text.
   */
  function escapeHtml(text) {
    return String(text ?? '').replaceAll(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  }

  /**
   * Makes text safe inside a Roll20 query (?{…}): drops the characters that end or split it.
   *
   * @param {*} text - Text.
   * @returns {string} Query-safe text.
   */
  function queryText(text) {
    return String(text ?? '')
      .replaceAll(/[|,{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  // Chat cards, one-line messages and buttons in the house style shared by
  // MidNiteShadow7's Mods (see GMEyesOnly src/chat.js).

  const CHAT_CARD_STYLE = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
    'text-align:left',
    'margin:2px auto',
    `border:1px solid ${COLOR_BORDER}`,
    `color:${COLOR_TEXT}`,
    `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
    `background-color:${COLOR_CARD_BG_BOTTOM}`,
    'overflow:hidden',
  ].join(';');

  const CHAT_HEADER_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  // The Mod's icon at the left of every card header (house style).
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // A one-line message: a small box with its own background and text colour, so it reads
  // the same in Roll20's light and dark themes.
  const LINE_STYLE = [
    `border:1px solid ${COLOR_BORDER}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'border-radius:3px',
    'padding:3px 6px',
    'margin:2px 0',
    `background:${COLOR_CARD_BG_BOTTOM}`,
    `color:${COLOR_TEXT}`,
    'font-size:0.92em',
  ].join(';');

  // How a button sits in a line of text, and how it fills a cell of a button grid.
  const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';
  const BUTTON_GRID_LAYOUT = 'display:block;margin:0;text-align:center';

  const BUTTON_STYLE = [
    `background:${COLOR_BUTTON_BG}`,
    `color:${COLOR_BUTTON_TEXT}`,
    // Same width of border as the secondary button, so both are the same height.
    `border:1px solid ${COLOR_BUTTON_BG}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    BUTTON_INLINE_LAYOUT,
  ].join(';');

  const BUTTON_SECONDARY_STYLE = [
    `background:${COLOR_BUTTON_ALT_BG}`,
    `color:${COLOR_TEXT}`,
    `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    BUTTON_INLINE_LAYOUT,
  ].join(';');

  const SECTION_LABEL_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_ACCENT}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'padding:2px 8px',
    'font-variant:small-caps',
    'font-weight:bold',
    'letter-spacing:0.05em',
    'margin:8px 0 3px 0',
  ].join(';');

  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  const BOX_STYLE = 'padding:4px 8px;border-radius:4px;font-size:0.95em';
  const WARNING_STYLE = `background:${COLOR_WARNING_BG};color:${COLOR_WARNING_TEXT};border:1px solid ${COLOR_WARNING_BORDER};${BOX_STYLE}`;
  const ERROR_STYLE = `background:${COLOR_ERROR_BG};color:${COLOR_ERROR_TEXT};border:1px solid ${COLOR_ERROR_BORDER};${BOX_STYLE}`;

  /**
   * Sends HTML to every GM, without archiving it.
   *
   * @param {string} html Message HTML.
   */
  function toGm(html) {
    sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
  }

  /**
   * Adds extra CSS and a hover title to a button style.
   *
   * @param {string} base Base CSS.
   * @param {string} extraStyle More CSS ('' for none).
   * @param {string} title Hover text ('' for none).
   * @returns {{style: string, tip: string}} CSS and title attribute.
   */
  function buttonParts(base, extraStyle, title) {
    return {
      style: extraStyle ? `${base};${extraStyle}` : base,
      tip: title ? ` title="${escapeHtml(title)}"` : '',
    };
  }

  /**
   * Builds a styled chat card: a header with the Mod's icon and a title, then the body.
   *
   * @param {string} title Header text (escaped here).
   * @param {string} body Body HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    const icon = HANDOUT_ICON ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">` : '';
    return [
      `<div style="${CHAT_CARD_STYLE}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Sends the GM a card. Part of the public API (HealthColors.gmWhisper / GMW).
   *
   * @param {string|string[]} body Body HTML (trusted).
   * @param {string} [title] Header text; the Mod's name when omitted.
   */
  function gmWhisper(body, title = SCRIPT_NAME) {
    toGm(buildCard(title, Array.isArray(body) ? body.join('') : body));
  }

  /**
   * Builds a one-line message: a small box with its own colours, for a line that does not
   * need a whole card.
   *
   * @param {string} html Trusted HTML.
   * @param {string} [extraStyle=''] More CSS.
   * @returns {string} HTML string.
   */
  function buildLine(html, extraStyle = '') {
    const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
    return `<div style="${style}">${html}</div>`;
  }

  /**
   * Sends the GM a one-line message.
   *
   * @param {string} html Trusted HTML.
   */
  function gmLine(html) {
    toGm(buildLine(html));
  }

  /**
   * Sends the GM a warning: a light amber box with dark text.
   *
   * @param {string} html Trusted HTML.
   */
  function gmWarning(html) {
    toGm(`<div style="${WARNING_STYLE}">⚠ ${html}</div>`);
  }

  /**
   * Sends the GM an error: a light red box with dark text, and how to fix it.
   *
   * @param {string} html What went wrong (trusted HTML).
   * @param {string} [hintHtml] How to fix it (trusted HTML).
   */
  function gmError(html, hintHtml = '') {
    const hint = hintHtml ? `<div style="margin-top:3px;font-size:0.9em">${hintHtml}</div>` : '';
    toGm(`<div style="${ERROR_STYLE}"><strong>${html}</strong>${hint}</div>`);
  }

  /**
   * Sends a player an error whispered to their quoted display name.
   *
   * @param {string} playerId Roll20 player id.
   * @param {string} fallbackName Name from the chat message, used when the player is not found.
   * @param {string} html What went wrong (trusted HTML).
   */
  function playerError(playerId, fallbackName, html) {
    const player = getObj('player', playerId);
    const name = String(player?.get('displayname') || fallbackName || '')
      .replace(/ \(GM\)$/, '')
      .replaceAll('"', '');
    sendChat(SCRIPT_NAME, `/w "${name}" <div style="${ERROR_STYLE}">${html}</div>`, null, { noarchive: true });
  }

  /**
   * Builds a primary action button.
   *
   * @param {string} labelHtml Button label (trusted HTML).
   * @param {string} command Chat command or URL the button runs.
   * @param {string} [extraStyle=''] More CSS.
   * @param {string} [title=''] Hover text.
   * @returns {string} HTML anchor.
   */
  function buildButton(labelHtml, command, extraStyle = '', title = '') {
    const { style, tip } = buttonParts(BUTTON_STYLE, extraStyle, title);
    return `<a href="${escapeHtml(command)}" style="${style}"${tip}>${labelHtml}</a>`;
  }

  /**
   * Builds a secondary action button: dark, with a border, the same height.
   *
   * @param {string} labelHtml Button label (trusted HTML).
   * @param {string} command Chat command or URL the button runs.
   * @param {string} [extraStyle=''] More CSS.
   * @param {string} [title=''] Hover text.
   * @returns {string} HTML anchor.
   */
  function buildSecondaryButton(labelHtml, command, extraStyle = '', title = '') {
    const { style, tip } = buttonParts(BUTTON_SECONDARY_STYLE, extraStyle, title);
    return `<a href="${escapeHtml(command)}" style="${style}"${tip}>${labelHtml}</a>`;
  }

  /**
   * Builds a read-only value in the shape of a secondary button (for the posted settings).
   *
   * @param {string} labelHtml Text (trusted HTML).
   * @param {string} [extraStyle=''] More CSS.
   * @param {string} [title=''] Hover text.
   * @returns {string} HTML span.
   */
  function buildPill(labelHtml, extraStyle = '', title = '') {
    const { style, tip } = buttonParts(BUTTON_SECONDARY_STYLE, extraStyle, title);
    return `<span style="${style}"${tip}>${labelHtml}</span>`;
  }

  /**
   * Lays buttons out in equal columns, each button filling its cell. A button left over on
   * the last row takes the whole row.
   *
   * @param {string[]} buttons Button HTML; empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) return '';
    const width = Math.floor(100 / columns);
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      const span = row.length === 1 && columns > 1 ? ` colspan="${columns}"` : '';
      const cellWidth = span ? 100 : width;
      const cells = row.map((button) => {
        const filled = button.replace(BUTTON_INLINE_LAYOUT, BUTTON_GRID_LAYOUT);
        return `<td${span} style="width:${cellWidth}%;padding:2px">${filled}</td>`;
      });
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2px 0">${rows.join('')}</table>`;
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} html Text (trusted HTML).
   * @returns {string} HTML string.
   */
  function buildNote(html) {
    return `<div style="${NOTE_STYLE}">${html}</div>`;
  }

  /**
   * Builds a section label.
   *
   * @param {string} text Label text (escaped here).
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  const TABLE_STYLE = `width:100%;border-collapse:collapse;margin:3px 0;color:${COLOR_TEXT};background:${COLOR_CARD_BG_BOTTOM}`;
  const TH_STYLE = `padding:2px 4px;text-align:left;background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER}`;
  const TD_STYLE = `padding:2px 4px;vertical-align:middle;border-bottom:1px solid ${COLOR_BORDER}`;

  /**
   * Builds a small table for a chat card.
   *
   * @param {string[]} headers Column headings (escaped here).
   * @param {string[][]} rows Cell HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildTable(headers, rows) {
    const head = headers.map((h) => `<th style="${TH_STYLE}">${escapeHtml(h)}</th>`).join('');
    const body = rows
      .map((cells) => `<tr>${cells.map((c) => `<td style="${TD_STYLE}">${c}</td>`).join('')}</tr>`)
      .join('');
    return `<table style="${TABLE_STYLE}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a label and value row for a menu.
   *
   * @param {string} label Label text (escaped here).
   * @param {string} valueHtml Value or controls (trusted HTML).
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml) {
    return [
      '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
      `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
      `<td style="text-align:right;white-space:nowrap;vertical-align:middle">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  /**
   * Builds likely alias field names for a watched death-save attribute.
   * This helps bridge naming differences across sheet versions (e.g. succ/success).
   *
   * @param {string} attrName - Raw configured attribute name.
   * @returns {string[]} Lowercase unique candidate names.
   */
  function getDeathSaveAttrAliases(attrName) {
    const base = String(attrName || '')
      .trim()
      .toLowerCase();
    if (!base) return [];

    const variants = new Set([base]);
    const swapPairs = [
      ['succ', 'success'],
      ['success', 'succ'],
      ['fail', 'failure'],
      ['failure', 'fail'],
    ];

    for (const [fromWord, toWord] of swapPairs) {
      if (base.includes(fromWord)) variants.add(base.replace(fromWord, toWord));
    }

    return [...variants].filter(Boolean);
  }
  /**
   * Returns the expanded unique probe field set for watched attributes.
   *
   * @param {string[]} watched - Configured watched attribute names.
   * @returns {string[]} Watched names plus alias candidates.
   */
  function getDeathSaveProbeFieldSet(watched) {
    return [
      ...new Set(
        watched
          .flatMap((name) => getDeathSaveAttrAliases(name))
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
   * Returns the probe candidates for configured fields that did not resolve from
   * legacy attribute objects. When any alias of a configured field already resolved,
   * every alias of that field is skipped. The game-wide field-name status cache then
   * narrows the rest: names known 'bad' are never asked for (both getSheetItem and
   * chat probes make Roll20 log an uncatchable sandbox error per unknown name), and
   * once any alias of a field is known 'ok', only the known-good aliases are used.
   *
   * @param {string[]} watched - Configured watched attribute names.
   * @param {object} snapshot  - Snapshot map built from legacy attribute objects.
   * @param {object} status    - Game-wide field-name status map ('ok'|'bad').
   * @returns {string[]} Unique alias names still requiring fallback resolution.
   */
  function getDeathSaveMissingProbeFields(watched, snapshot, status) {
    const missing = [];
    for (const name of watched) {
      const aliases = getDeathSaveAttrAliases(name);
      if (aliases.some((alias) => snapshot?.[alias]?.exists)) continue;
      const usable = aliases.filter((alias) => status?.[alias] !== 'bad');
      const known = usable.filter((alias) => status?.[alias] === 'ok');
      missing.push(...(known.length ? known : usable));
    }
    return [...new Set(missing)];
  }
  /**
   * Resolves the best available snapshot entry for a configured watched field.
   * Prefers checked/truthy values when multiple alias candidates exist.
   *
   * @param {object} snapshot  - Snapshot map keyed by watched/probed names.
   * @param {string} attrName  - Configured watched field name.
   * @returns {{exists:boolean, value:string, source:string}} Resolved entry.
   */
  function resolveDeathSaveSnapshotEntry(snapshot, attrName) {
    const candidates = getDeathSaveAttrAliases(attrName);
    let first = null;

    for (const candidate of candidates) {
      const entry = snapshot?.[candidate];
      if (!entry?.exists) continue;
      const value = String(entry.value ?? '');
      if (!first) first = { exists: true, value, source: candidate };
      if (isTruthyAttr(value)) return { exists: true, value, source: candidate };
    }

    return (
      first || {
        exists: false,
        value: '',
        source: String(attrName || '')
          .trim()
          .toLowerCase(),
      }
    );
  }
  /**
   * Interprets a single resolved death-save value as a ticked checkbox. Strict on
   * purpose: only the known "checked" values count (the 2024 sheet returns 0/1, the
   * 2014 sheet returns 0/"on"), plus any positive number. Crucially, anything that
   * looks like an UNRESOLVED `@{}` reference (or other junk) counts as NOT ticked, so a
   * field that fails to resolve can't inflate the count and wrongly trigger "dead".
   *
   * @param {string|number|undefined} value - Resolved attribute value.
   * @returns {boolean} True only when the box is genuinely ticked.
   */
  function isTruthyAttr(value) {
    const v = String(value ?? '')
      .trim()
      .toLowerCase();
    if (v === '' || v.includes('@{') || v.includes('}')) return false;
    if (['1', 'on', 'true', 'yes', 'checked'].includes(v)) return true;
    const n = Number.parseFloat(v);
    return Number.isFinite(n) && n > 0;
  }
  /**
   * Counts death saves from a comma-separated, already-resolved value list. A single
   * numeric value is treated as a counter (e.g. "2" → 2); otherwise each entry is a
   * checkbox and the number of genuinely-ticked entries is returned. Unresolved `@{}`
   * references and junk never count.
   *
   * @param {string} csv - Comma-separated resolved values from the chat parser.
   * @returns {number} The death-save count.
   */
  function countDeathSaves(csv) {
    const values = String(csv || '')
      .split(',')
      .map((v) => v.trim());
    if (values.length === 1) {
      const n = Number.parseInt(values[0], 10);
      if (Number.isFinite(n)) return Math.max(0, n);
    }
    return values.reduce((acc, v) => acc + (isTruthyAttr(v) ? 1 : 0), 0);
  }

  /**
   * Normalizes a 6-digit hex color string (without '#').
   * Returns fallback when input is invalid.
   *
   * @param {string} value    - Candidate hex string.
   * @param {string} fallback - Fallback value when invalid.
   * @returns {string} Uppercase 6-digit hex.
   */
  function normalizeHex6(value, fallback) {
    const cleaned = (value || '').replace('#', '').trim().toUpperCase();
    return /^[0-9A-F]{6}$/.test(cleaned) ? cleaned : fallback;
  }
  /**
   * Normalizes a palette name to one of the supported keys.
   *
   * @param {string} value    - Candidate palette key.
   * @param {string} fallback - Fallback palette key when invalid.
   * @returns {string} A valid palette key from COLOR_PALETTES.
   */
  function normalizePalette(value, fallback) {
    const p = (value || '').trim().toLowerCase();
    return COLOR_PALETTES[p] ? p : fallback;
  }
  /**
   * Normalizes a percentage setting to an integer between 0 and 100.
   *
   * @param {string|number} value    - Candidate percentage.
   * @param {number}        fallback - Fallback percentage when invalid.
   * @returns {number} A valid percentage value.
   */
  function normalizePercent(value, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) && parsed >= 0 && parsed <= 100 ? parsed : fallback;
  }
  /**
   * Normalizes a positive numeric setting.
   *
   * @param {string|number} value    - Candidate numeric value.
   * @param {number}        fallback - Fallback value when invalid.
   * @returns {number} A valid non-negative number.
   */
  function normalizePositiveNumber(value, fallback) {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  }
  /**
   * Normalizes a Yes/No/Off style setting.
   *
   * @param {string} value    - Candidate setting value.
   * @param {string} fallback - Fallback value when invalid.
   * @returns {string} One of Yes, No, or Off.
   */
  function normalizeYesNoOff(value, fallback) {
    const normalized = (value || '').trim().toUpperCase();
    if (normalized === 'YES') return 'Yes';
    if (normalized === 'NO') return 'No';
    if (normalized === 'OFF') return 'Off';
    return fallback;
  }
  /**
   * Normalizes a death sound track name.
   *
   * @param {string} value    - Candidate track name.
   * @param {string} fallback - Fallback track name when invalid.
   * @returns {string} A trimmed track name or None.
   */
  function normalizeTrackName(value, fallback) {
    const normalized = (value || '').trim();
    if (!normalized) return fallback;
    return normalized.toUpperCase() === 'NONE' ? 'None' : normalized;
  }
  /**
   * Normalizes a Roll20 status-marker tag. Trims and strips a leading 'status_' prefix
   * but PRESERVES case and any `::id` suffix — custom/library markers (e.g. the D&D
   * "Unconscious" condition) carry exact tags like `Unconscious::1234567` that must not
   * be lowercased, or the marker won't render. An empty value is allowed and means the
   * marker channel is disabled.
   *
   * @param {string} value    - Candidate marker tag (e.g. 'skull', 'status_green', 'Unconscious::123').
   * @param {string} fallback - Fallback marker tag when value is omitted.
   * @returns {string} A bare marker tag suitable for `status_<tag>`, or empty when disabled.
   */
  function normalizeMarkerName(value, fallback) {
    if (value === undefined || value === null) return fallback;
    return String(value)
      .trim()
      .replace(/^status_/i, '');
  }
  /**
   * Splits a death-save attribute setting into individual attribute names.
   *
   * @param {string} config - Single name or comma-separated list.
   * @returns {string[]} Trimmed, non-empty attribute names.
   */
  function parseAttrList(config) {
    return String(config || '')
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
  }
  /**
   * Normalizes a death-save attribute setting (single name or comma-separated list),
   * trimming whitespace and dropping empty entries. Returns fallback when blank.
   *
   * @param {string} value    - Candidate attribute name or list.
   * @param {string} fallback - Fallback when blank.
   * @returns {string} Cleaned, comma-joined setting or the fallback.
   */
  function normalizeAttrName(value, fallback) {
    return parseAttrList(value).join(',') || fallback;
  }
  /**
   * Parses a One-Click checkbox/boolean option. Roll20 delivers a ticked checkbox as the
   * option's `value` string ('true' here) and an unticked one as false/'false'.
   *
   * @param {*}       value    - Raw option value.
   * @param {boolean} fallback - Current setting, kept when the value is unrecognised.
   * @returns {boolean} Parsed boolean.
   */
  function parseBooleanOption(value, fallback) {
    if (typeof value === 'boolean') return value;
    if (value === undefined || value === null) return fallback;
    const normalized = String(value).trim().toLowerCase();
    if (['true', '1', 'checked', 'on', 'yes'].includes(normalized)) return true;
    if (['false', '0', '', 'off', 'no'].includes(normalized)) return false;
    return fallback;
  }
  /**
   * Normalizes a One-Click health-bar option ('bar1' | 'bar2' | 'bar3' | 'bar4', any case).
   * bar4 needs the game's "Maximum Token Bubbles/Bars" setting raised to 4.
   *
   * @param {string} value    - Raw option value.
   * @param {string} fallback - Current setting.
   * @returns {string} A valid bar key.
   */
  function normalizeBarKey(value, fallback) {
    const bar = String(value ?? '')
      .trim()
      .toLowerCase();
    return /^bar[1-4]$/.test(bar) ? bar : fallback;
  }

  // Placeholder until translated.
  var localeAf = {};

  // Placeholder until translated.
  var localeCa = {};

  // Placeholder until translated.
  var localeZhTW = {};

  // Placeholder until translated.
  var localeCs = {};

  // Placeholder until translated.
  var localeDa = {};

  // Placeholder until translated.
  var localeNl = {};

  // HealthColors text in English: the source for every other language.
  // {name} placeholders, **bold** marks, !aura commands and --flags must stay as they are.
  // prompts.* are Roll20 query labels: no | , { or } in them.

  var localeEnUS = {
    common: {
      yes: 'Yes',
      no: 'No',
      off: 'Off',
      none: 'none',
      on: 'on',
      unnamedToken: '(unnamed token)',
      unnamed: '(unnamed)',
      any: '(any)',
      missing: '(missing)',
      notFound: '(not found)',
      noneConfigured: '(none configured)',
      characterNotFound: '(character not found)',
      unknownCharacter: 'Unknown character ({id})',
      fields: '{count} fields',
      tint: 'Tint',
      aura1: 'Aura 1',
      redX: 'Red X',
    },
    welcome: {
      body: '**HealthColors {version}** is ready. It colours tokens by health as their HP changes. Open the menu to choose the health bar, aura or tint and who handles what with DeathTracker.',
    },
    ready: {
      body: '**HealthColors {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in the menu.',
    },
    buttons: {
      menu: 'Menu',
      help: 'Help',
      hideReady: 'Hide at load',
      refreshAll: 'Refresh All',
      updateSelected: 'Update Selected',
      postSettings: 'Post Settings',
      openHelp: 'Open Help',
      rebuildHelp: 'Rebuild Help',
      listFx: 'List FX',
      syncSelected: 'Sync Selected',
      markers: 'Markers',
      heal: 'Heal',
      hurt: 'Hurt',
      dying: 'Dying',
      stable: 'Stable',
      open: 'Open',
    },
    tips: {
      updateSelected: 'Re-colour the selected tokens now',
      refreshAll: 'Re-colour every token on the page',
      postSettings: 'Post a read-only copy of these settings to game chat',
      tint: 'Switch between the Aura 1 ring and the token tint',
      perc: '0 = never, 100 = always',
      names: 'Yes = always show, No = always hide, Off = leave the token setting alone',
    },
    prompts: {
      healthBar: 'Health bar',
      palette: 'Palette',
      pcPercent: 'PC percent',
      npcPercent: 'NPC percent',
      setting: 'Setting',
      radius: 'Radius in page units',
      shape: 'Shape',
      opacity: 'Opacity % (1-100)',
      healFx: 'Heal effect (hex colour or effect name or default)',
      hurtFx: 'Hurt effect (hex colour or effect name or default)',
      deathSound: 'Jukebox track or None',
      successFields: 'Success fields separated by commas',
      failureFields: 'Failure fields separated by commas',
      dyingMarker: 'Dying marker',
      stableMarker: 'Stable marker',
      colour: 'Colour (6-digit hex)',
      language: 'Language',
      ownerDeathSaves: 'Death saves and 0 HP markers',
      ownerColours: 'Health colours',
      ownerEffects: 'Hurt and heal effects',
    },
    menu: {
      title: 'HealthColors',
      snapshotTitle: 'HealthColors settings',
      sections: {
        owners: 'Who handles what',
        general: 'General',
        tracking: 'Tracking and markers',
        names: 'Nameplates',
        aura: 'Aura 1 ring',
        fx: 'Effects and sound',
        deathSaves: 'Death Save Integration',
        reference: 'Reference values (not applied)',
      },
      rows: {
        enabled: 'Enabled',
        healthBar: 'Health bar',
        colourWith: 'Colour with',
        palette: 'Palette',
        showAtOrBelow: 'Show at or below HP %',
        percValue: 'PC {pc} / NPC {npc}',
        oneOff: 'Track unlinked tokens',
        trackPcNpc: 'Track PCs / NPCs',
        deadPcNpc: 'Dead marker PCs / NPCs',
        pcs: 'PCs',
        npcs: 'NPCs',
        gmSees: 'GM sees',
        playersSee: 'Players see',
        radius: 'Radius (units)',
        shape: 'Shape',
        opacity: 'Opacity %',
        lock: 'Lock for players',
        fx: 'Heal / hurt FX',
        healFx: 'Heal effect',
        hurtFx: 'Hurt effect',
        deathSound: 'Death sound',
        fxList: 'Effect list',
        successFields: 'Success fields',
        failureFields: 'Failure fields',
        dyingStable: 'Dying / stable marker',
        deadMarker: 'Dead marker',
        tools: 'Tools',
        aura1Colour: 'Aura 1 colour',
        aura2RadiusShape: 'Aura 2 radius / shape',
        aura2Colour: 'Aura 2 colour',
        language: 'Language',
        showReady: 'Ready message at load',
      },
      notes: {
        ownersShared: 'Shared with DeathTracker: changing these here changes them there too.',
        ownersAlone: 'DeathTracker is not installed, so HealthColors handles these unless set to Off.',
        tintOn: 'Tint mode is on: these apply when you switch back to Aura 1.',
        deathSavesElsewhere: 'Death saves and 0 HP markers are handled by {owner}, so these settings are not used.',
        sandbox: 'Beacon sheets need Mod Script Sandbox v{version} for live death-save syncing (this game: {sandbox}).',
      },
    },
    owners: {
      areas: {
        deathSaves: 'Death saves and 0 HP markers',
        colours: 'Health colours',
        effects: 'Hurt and heal effects',
      },
      off: 'Off',
      notInstalled: '{name} (not installed)',
      usage: 'Use **!aura owner <deathsaves|colours|effects> <HealthColors|DeathTracker|off>**.',
    },
    commands: {
      notGm: 'You must be a GM to use this command.',
      unknown: 'Unknown option "{option}". Type **!aura** for the menu.',
      updating: 'Updating tokens…',
      barSet: 'Health bar set to {bar}. Refreshing every token…',
      barInvalid:
        'Invalid bar "{bar}". Use **!aura bar 1**, 2, 3 or 4 (bar 4 needs Maximum Token Bubbles/Bars set to 4).',
      handoutRebuilt: 'Help handout rebuilt.',
      handoutFailed: 'Could not create the Help handout. See the API console.',
      stateReset: 'All settings are back to their defaults.',
      notToken: 'A script asked HealthColors to update something that is not a token.',
      setUsage: 'Use **!aura set <setting> <value>**. Settings: {settings}.',
      setUnknown: 'Unknown setting "{setting}".',
      setDone: '{setting} is now {value}.',
      languageSet: 'HealthColors now speaks {language}.',
    },
    refresh: {
      start: 'Refreshing {count} tokens…',
      done: 'Finished refreshing tokens.',
      selectFirst: 'Select one or more tokens first, then press **Update Selected** (or run **!aura update**).',
      updated: 'Updated {count} token(s):',
    },
    install: {
      creatingHurt: 'Creating the default hurt effect (-DefaultHurt).',
      creatingHeal: 'Creating the default heal effect (-DefaultHeal).',
      resetAll: 'Reset all: defaults restored, default effects rebuilt and every token refreshed.',
    },
    oneClick: {
      title: 'One-Click options',
      none: 'One-Click options loaded: no settings changed.',
      applied: 'Applied One-Click options:',
    },
    fx: {
      unknownHeal:
        'Unknown heal effect "{name}". Use a hex colour (e.g. FDDC5C), a built-in effect such as glow-holy, or a custom effect name or id from **!aura listfx**. Keeping "{current}".',
      unknownHurt:
        'Unknown hurt effect "{name}". Use a hex colour (e.g. FF0000), a built-in effect such as explode-blood, or a custom effect name or id from **!aura listfx**. Keeping "{current}".',
      missingHeal:
        'Heal effect "{name}" was not found. Fix it with **!aura heal <effect>** (see **!aura listfx**); the default heal effect plays instead.',
      missingHurt:
        'Hurt effect "{name}" was not found. Fix it with **!aura hurt <effect>** (see **!aura listfx**); the default hurt effect plays instead.',
      missingUseHeal:
        'Heal effect "{name}" for "{character}" was not found. Fix the USEHEAL attribute on that character; the default heal effect plays instead.',
      missingUseBlood:
        'Hurt effect "{name}" for "{character}" was not found. Fix the USEBLOOD attribute on that character; the default hurt effect plays instead.',
      recreating: 'Recreating the default hurt and heal effects.',
      list: {
        title: 'Heal and hurt effects',
        current: 'Now: heal **{heal}**, hurt **{hurt}**',
        colSet: 'Set',
        colName: 'Custom effect',
        colId: 'Id',
        empty: 'No custom effects in this game yet (make them in the Effects menu).',
        builtin: 'Built-in effects are named type-colour, for example glow-holy or explode-blood.',
        types: 'Types: {list}',
        colours: 'Colours: {list}',
        howTo:
          'Set one with **!aura heal <effect>** or **!aura hurt <effect>**; a 6-digit hex colour recolours the default burst instead.',
      },
    },
    deathSaves: {
      enabled: 'Death Save Integration is on. Death-save markers now follow the watched fields automatically.',
      disabled: 'Death Save Integration is off.',
      markerMissingDying:
        'Dying marker "{tag}" is not a marker in this game, so it will not show. Run **!aura deathsaves markers** for the right tags, then **!aura deathsaves dyingmarker <tag>**.',
      markerMissingStable:
        'Stable marker "{tag}" is not a marker in this game, so it will not show. Run **!aura deathsaves markers** for the right tags, then **!aura deathsaves stablemarker <tag>**.',
      isOff: 'Death Save Integration is off. Turn it on first with **!aura deathsaves on**.',
      handledBy:
        'Death saves are handled by {owner}, not HealthColors. Change it with **!aura owner deathsaves HealthColors**.',
      selectForSync: 'Select tokens, then run **!aura deathsaves sync**.',
      syncQueued:
        'Death-save sync queued for {synced} player character(s). Skipped {npcs} NPC(s) and {unlinked} unlinked or missing selection(s).',
      successSet: 'Death-save success field(s) set to "{fields}".',
      failureSet: 'Death-save failure field(s) set to "{fields}".',
      dyingDisabled: 'Dying marker turned off.',
      stableDisabled: 'Stable marker turned off.',
      dyingSet: 'Dying marker set to "{tag}".',
      stableSet: 'Stable marker set to "{tag}".',
      dyingSetMissing:
        'Dying marker set to "{tag}", but it is not a marker in this game and will not show. Run **!aura deathsaves markers** to find the exact tag (custom markers look like Name::id).',
      stableSetMissing:
        'Stable marker set to "{tag}", but it is not a marker in this game and will not show. Run **!aura deathsaves markers** to find the exact tag (custom markers look like Name::id).',
      usage:
        'Death saves: use on, off, toggle, success <field,…>, failure <field,…>, dyingmarker <marker>, stablemarker <marker>, markers, attrs <filter>, watch [status|reset|off], watchstatus, sync or debug.',
      markers: {
        title: 'Campaign markers',
        intro: 'Use the buttons to set the **dying** or **stable** marker.',
        colMarker: 'Marker',
        colButtons: 'Set as',
        colTag: 'Tag',
        empty: 'No campaign markers found.',
        noImage: '(none)',
      },
    },
    sandbox: {
      beaconNotice: [
        '**{character}**: death saves are not stored as legacy attributes (a Beacon sheet such as D&D 2024).',
        'HealthColors reads them through the sheet-item API, which only returns **live** values on **Mod Script Sandbox v{version}** or later.',
      ],
      beaconOld: [
        'This game runs **Mod Script Sandbox {sandbox}**, so reads return sheet defaults (often all 0) and the markers will NOT follow the sheet.',
        'Switch in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, then Restart. The API console start-up banner should then read **Sandbox [v1.5 …]**.',
      ],
      beaconUnknown: [
        'This sandbox did not report its version, so check the API console start-up banner:',
        '**Sandbox [v1.0 …]**: reads return sheet defaults (often all 0) and the markers will NOT follow the sheet. Switch in Game Settings → Mod (API) Scripts → Mod Script Sandbox → **v1.5 (Latest)**, then Restart.',
        '**Sandbox [v1.5 …]**: you are set; ignore this notice.',
      ],
      beaconOnce: 'Shown once per sandbox start. **!aura deathsaves debug** shows these details for each token.',
      unknown: 'unknown',
    },
    debug: {
      title: 'Death-save debug',
      selectForDebug: 'Select a token, then run **!aura deathsaves debug**.',
      token: 'Token',
      character: 'Character',
      isPlayer: 'Player character',
      bar: 'Health bar',
      barValue: '{bar}: value "{value}", max "{max}"',
      on: 'Death Save Integration on',
      successFields: 'Success fields',
      failureFields: 'Failure fields',
      resolved: 'Values read',
      sandbox: 'Mod Script Sandbox',
      sheetItem: 'Sheet-item API (getSheetItem)',
      available: 'available',
      notAvailable: 'not available',
      legacy: 'Legacy attributes',
      legacyValue: '{total} in all; watched fields stored as legacy attributes: {hits}/{watched}',
      markersNow: 'Markers now',
      beaconOld:
        'Death saves are not legacy attributes on this sheet (Beacon) and this game runs Mod Script Sandbox {sandbox}. Live reading needs v{version}: on v1.0 the values read as sheet defaults and the markers will not follow the sheet.',
      beaconUnknown:
        'Death saves are not legacy attributes on this sheet (Beacon). Live reading needs Mod Script Sandbox v{version}; this sandbox did not report its version, so check the API console start-up banner.',
      beaconOk:
        'Death saves are not legacy attributes on this sheet (Beacon); they are read live through the sheet-item API.',
      attrs: {
        selectFirst: 'Select a token, then run **!aura deathsaves attrs [filter]**.',
        notLinked: 'The selected token is not linked to a character.',
        none: 'No legacy attributes on "{character}" matching "{filter}". Beacon sheets (such as D&D 2024) keep many fields outside the legacy attributes, so they do not appear here.',
        header: '{character}: {count} attribute(s) matching "{filter}"',
      },
      watch: {
        selectFirst: 'Select tokens, then run **!aura deathsaves watch** (or watch reset or watch off).',
        noFields: 'No death-save fields to watch. Set the success and failure fields first.',
        disabled: 'Live death-save watch turned off for {character}.',
        enabled: '{character}: live watch on; starting values recorded ({summary}).',
        reset: '{character}: starting values recorded again ({summary}).',
        noChange: '{character}: live watch on, nothing changed ({summary}).',
        statusTitle: 'Death-save watch',
        configured: 'Watched fields',
        active: 'Characters watched',
        noneActive: 'No characters are being watched.',
        newValue: '{field}: new value "{value}"',
        registered: '{field}: now present as "{value}"',
        gone: '{field}: no longer present',
        cleared: '{field}: value cleared (was "{value}")',
        changed: '{field}: "{from}" → "{to}"',
      },
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'Language for menus, messages and the Help handout.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu and Help buttons each time the API sandbox starts.',
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Help and reference',
      overview: {
        heading: 'Overview',
        body: 'HealthColors colours each token by its health so everyone can see how hurt it is at a glance. In **aura mode** it draws an Aura 1 health ring; in **tint mode** it tints the whole token. Colours move from healthy to hurt along the chosen palette, turn black at 0 HP and blue above max HP. Type **!aura** for the settings menu. This handout is for the GM only and is rebuilt every time the script loads or a setting changes.',
      },
      commands: {
        heading: 'Commands',
        colCommand: 'Command',
        colDesc: 'What it does',
        sections: {
          general: 'General',
          owners: 'Who handles what (shared with DeathTracker)',
          health: 'Health tracking',
          aura: 'Aura 1 health ring (aura mode)',
          reference: 'Reference values (not applied to tokens)',
          names: 'Nameplates',
          fx: 'Effects and sound',
          deathSaves: 'Death Save Integration (optional, PCs only)',
        },
        menu: 'Open the GM settings menu.',
        settings: 'Post a read-only copy of the settings to game chat.',
        handout: 'Rebuild this Help handout.',
        onOff: 'Turn HealthColors on or off for the whole game.',
        forceall: 'Re-colour every token on the Objects layer.',
        update: 'Re-colour the selected tokens only.',
        reset: 'Reset all settings to their defaults.',
        resetAll: 'Restore the defaults, rebuild the default effects and refresh every token.',
        set: 'Change a setting, such as language or showReadyMessage.',
        ownerDeathSaves: 'Who tracks death saves and sets the dying, stable and dead markers.',
        ownerColours: 'Who colours tokens by health (aura or tint).',
        ownerEffects: 'Who plays the hurt and heal effects.',
        bar: 'Choose the token bar that holds HP. Bar 4 needs Maximum Token Bubbles/Bars set to 4.',
        tint: 'Switch between Aura 1 mode and tint mode.',
        palette: 'Choose the health colour palette.',
        perc: 'HP % at or below which the colour shows: 0 = never, 100 = always.',
        pcNpc: 'Track health on player-character or NPC tokens.',
        dead: 'Add the dead (Red X) marker to NPCs or PCs at 0 HP.',
        oneoff: 'Also track tokens that are not linked to a character.',
        size: 'Ring radius in page units (usually feet) beyond the token edge. Default 0.35.',
        a1shape:
          'Ring shape: Auto, Auto Border, Keep, Circle, Square, Hex, Circle Border, Square Border or Hex Border.',
        opacity: 'Ring opacity in percent. 100 = solid.',
        lock: 'Stop (or allow) controlling players editing Aura 1.',
        a1tint: 'Aura 1 colour reference (aura mode colours the ring by health).',
        a2size: 'Aura 2 radius reference.',
        a2shape: 'Aura 2 shape reference (any of the six Roll20 shapes).',
        a2tint: 'Aura 2 colour reference.',
        gmpc: 'GM sees PC nameplates: Yes = always, No = never, Off = leave the Roll20 setting.',
        gmnpc: 'GM sees NPC nameplates.',
        pcpc: 'Players see PC nameplates.',
        pcnpc: 'Players see NPC nameplates.',
        fx: 'Turn the heal and hurt particle effects on or off.',
        heal: 'Heal effect: a hex colour, a built-in effect (glow-holy), a custom effect name or id, or default.',
        hurt: 'Hurt effect: the same kinds as heal (e.g. explode-blood).',
        listfx: 'List custom effects with Heal and Hurt buttons, plus the built-in effect names.',
        resetFx: 'Rebuild the -DefaultHeal and -DefaultHurt custom effects.',
        deadfx: 'Jukebox track(s) to play when a token dies (separate with commas for a random one), or None.',
        dsOnOff: 'Turn Death Save Integration on or off.',
        dsSuccess: 'Success field name(s).',
        dsFailure: 'Failure field name(s).',
        dsDying: 'Marker for a dying PC (default skull).',
        dsStable: 'Marker for a stable PC (default green).',
        dsMarkers: "List the game's status-marker tags.",
        dsSync: 'Check the death-save markers of the selected tokens again now.',
        dsDebug: 'Diagnostic report for the selected tokens.',
        dsWatch: 'Debug watcher for the watched fields.',
        dsWatchStatus: 'Debug: show the watched fields and characters.',
        dsAttrs: "Debug: list the selected character's legacy attributes.",
      },
      shapes: {
        heading: 'Aura shapes and appearance',
        intro: 'In aura mode HealthColors owns Aura 1 on every coloured token and sets:',
        colSetting: 'Setting',
        colCommand: 'Command',
        colDesc: 'What it does',
        radius: 'Radius',
        radiusDesc: 'Page units beyond the token edge (feet on a standard 5 ft grid).',
        shape: 'Shape',
        shapeDesc:
          "**Auto** = Hex on hex-grid pages when the radius is at least one grid cell, otherwise Circle. **Auto Border** = the outline versions. **Keep** = never change the token's shape. Or pick Circle, Square, Hex, Circle Border, Square Border or Hex Border. Border shapes draw an outline without shading the token. Two-word shapes can be typed with or without the space.",
        opacity: 'Opacity',
        opacityDesc: 'Below 100 the map shows through the ring.',
        lock: 'Player lock',
        lockDesc: 'Stops controlling players editing Aura 1 while HealthColors manages it.',
        after:
          'Changing any of these refreshes every token straight away. Manual Aura 1 changes in aura mode are put back when HP changes or the token is saved (use Shape **Keep** to manage shapes yourself). Switching to tint mode clears Aura 1, returns its shape to Circle (unless Keep) and lets players edit it again. Aura 2 is never touched by HealthColors.',
      },
      palettes: {
        heading: 'Colour palettes',
        intro:
          'Choose with **!aura palette <name>**; every token refreshes straight away. Colours blend smoothly from High (100 % HP) through Mid (50 %) to Low (just above 0).',
        colPalette: 'Palette',
        colHigh: 'High (100 %)',
        colMid: 'Mid (50 %)',
        colLow: 'Low (near 0)',
        colDead: 'Dead (0 HP)',
        inUse: '(in use)',
        above: 'Above max HP (temporary HP) the colour is always blue:',
      },
      attributes: {
        heading: 'Attribute reference',
        intro:
          'HealthColors adds these attributes to a character the first time it processes it (USECOLOR as **YES**, the others as **DEFAULT**). Edit them on the Attributes and Abilities tab to make one character differ from the global settings.',
        colAttribute: 'Attribute',
        colControls: 'Controls',
        colValues: 'Values',
        useColor: 'Health colour',
        useColorValues: 'YES = colour this character by health · NO = never colour its tokens.',
        useBlood: 'Hurt effect',
        useBloodValues:
          'DEFAULT = global hurt effect · OFF or NO = no HealthColors effects at all for this character · a hex colour · one or more effect names (built-in or custom), separated by commas.',
        useHeal: 'Heal effect',
        useHealValues:
          'DEFAULT = global heal effect · OFF or NO = no heal effect for this character · a hex colour · one or more effect names, separated by commas.',
        after:
          'A list such as splatter-blood, Bone Shards plays every entry. A custom effect that no longer exists falls back to the default effect, and the GM is told once.',
      },
      integrations: {
        heading: 'Optional integrations',
        detected: '(detected)',
        notInstalled: '(not installed)',
        on: '(on)',
        off: '(off)',
        deathSaves: 'Death Save Integration',
        deathSavesBody:
          'Off by default; turn it on with **!aura deathsaves on**. For player characters at 0 HP it shows **dying** (default skull), **stable** after 3 successes (default green) and **dead** after 3 failures (Red X), following the watched death-save fields automatically. NPCs keep the plain dead marker. Rules in order: 3 or more failures = dead, else 3 or more successes = stable, else dying. Healing above 0 HP clears the markers.',
        deathSavesFields:
          'Watched fields: success {success}, failure {failure}. For a custom marker such as Unconscious, get its exact tag from **!aura deathsaves markers**. D&D 2024 (Beacon) sheets need Mod Script Sandbox v{version} (Game Settings → Mod Scripts). This game: {sandbox}.',
        tokenMod:
          'When TokenMod is installed, HealthColors listens for its token changes, so HP set with !token-mod updates colours, markers and effects like a manual edit.',
        smartAoe:
          "When SmartAoE is installed, HealthColors listens for its token changes, so area damage and healing re-colour tokens and update dead markers. If an AoE has a zeroHPmarker set, SmartAoE's marker is used instead: HealthColors adds no dead (or dying) marker to a token at 0 HP that already carries a SmartAoE 0 HP marker. The death sound still plays.",
        deathTracker:
          "HealthColors and DeathTracker 1.0 or later can both track death saves with the dying, stable and dead markers, colour tokens by health, and play hurt and heal effects. Who handles what in the menu chooses HealthColors, DeathTracker or Off for each, and DeathTracker's settings show the same choice: changing it in either Mod changes it for both. At first DeathTracker handles death saves and HealthColors the colours and effects; without DeathTracker, HealthColors handles all three. The death sound and nameplates are always HealthColors', and the bloodied marker always DeathTracker's.",
        attributeScripts: 'AlterBars, ChatSetAttr and other attribute scripts',
        attributeScriptsBody:
          'Scripts that change the HP attribute instead of the token bar are picked up by the attribute listener; nothing needs setting up.',
        oneClick: 'One-Click install options',
        oneClickBody:
          'Every setting can be set in advance in the One-Click install dialog. Values are applied on first start and whenever the dialog is saved; in-game !aura changes are kept between saves.',
        api: 'Script API',
        apiBody:
          "Other scripts can ask HealthColors to re-colour a token with HealthColors.update(token, prev), where prev is the token's previous values (or nothing).",
      },
      tips: {
        heading: 'Tips and troubleshooting',
        items: [
          '**Aura visibility:** the ring radius is in page units from the token edge. The default 0.35 can look subtle; raise it (e.g. 3) or use a border shape for a bolder ring.',
          '**Manual changes:** in aura mode, manual Aura 1 colour, radius or shape changes are put back when HP changes or the token is saved. Use Shape Keep to manage shapes yourself, or tint mode to keep Aura 1 free.',
          '**Auto shape:** Auto uses Hex on hex-grid pages (vertical or horizontal) once the radius is at least one grid cell (e.g. 5 ft), and Circle otherwise. Roll20 draws hex and square auras in whole grid cells, so a small radius shows little or nothing with those shapes.',
          '**Upgraded from 2.3 or earlier:** if Aura 1 Shape shows Keep, the old default Circle was switched so existing shapes were not changed. Pick Auto or another shape to let HealthColors manage it.',
          '**Palette changes:** changing the palette, radius, shape, opacity or player lock refreshes every token straight away.',
          '**One-off tokens:** turn on Track unlinked tokens to colour tokens that are not linked to a character.',
          '**Missing max HP:** a token with no max in the health bar is left uncoloured until a max is set.',
          '**Bar 4:** bar 4 only works when Game Settings → Maximum Token Bubbles/Bars is set to 4.',
          '**"Effect … was not found":** a custom effect you chose (global heal or hurt, or a character\'s USEBLOOD or USEHEAL) no longer exists. Run !aura listfx and choose a valid effect; the default burst plays meanwhile.',
          '**Effect colours look wrong:** some sandbox and browser combinations draw effect colours inaccurately. HealthColors updates its default effects and spawns them by id to keep colours steady; !aura reset-fx rebuilds them.',
          '**Death-save markers not updating:** on D&D 2024 sheets switch the game to Mod Script Sandbox v1.5. Use !aura deathsaves debug on the token, and !aura deathsaves sync to check again.',
          '**This handout:** it is rebuilt when the script loads and after each setting change. Run !aura handout if it goes missing.',
        ],
      },
      current: {
        heading: 'Current settings',
        colSetting: 'Setting',
        colValue: 'Value',
        enabled: 'Enabled',
        healthBar: 'Health bar',
        mode: 'Mode',
        palette: 'Palette',
        perc: 'Show at or below HP % (PC / NPC)',
        track: 'Track PCs / NPCs',
        dead: 'Dead marker on PCs / NPCs',
        radius: 'Aura 1 radius (units)',
        shape: 'Aura 1 shape',
        opacity: 'Aura 1 opacity %',
        lock: 'Lock Aura 1 (players)',
        oneOff: 'Track unlinked tokens',
        fx: 'Heal / hurt effects',
        deathSound: 'Death sound',
        deathSaves: 'Death Save Integration',
        language: 'Language',
        showReady: 'Ready message at load',
      },
      languages: {
        heading: 'Languages',
        body: 'HealthColors speaks these languages. The menu, messages and this handout use the one chosen with **!aura set language <code>** or the One-Click Language option.',
        switch: 'Click a code to switch to that language.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
      },
      credits: {
        heading: 'Credits',
        body: 'Original author DXWarlock · 1.7.1 edit by Surok · version 2 by MidNiteShadow7.',
        maintainer: 'Maintained by',
      },
    },
  };

  // Placeholder until translated.
  var localeFi = {};

  // Placeholder until translated.
  var localeFr = {};

  // Placeholder until translated.
  var localeDe = {};

  // Placeholder until translated.
  var localeEl = {};

  // Placeholder until translated.
  var localeHe = {};

  // Placeholder until translated.
  var localeHu = {};

  // Placeholder until translated.
  var localeIt = {};

  // Placeholder until translated.
  var localeJa = {};

  // Placeholder until translated.
  var localeKo = {};

  // Placeholder until translated.
  var localePl = {};

  // Placeholder until translated.
  var localePtPT = {};

  // Placeholder until translated.
  var localePtBR = {};

  // Placeholder until translated.
  var localeRu = {};

  // Placeholder until translated.
  var localeEs = {};

  // Placeholder until translated.
  var localeSv = {};

  // Placeholder until translated.
  var localeTr = {};

  // Placeholder until translated.
  var localeUk = {};

  const DEFAULT_LOCALE = 'en-US';

  const LOCALE_DEFINITIONS = Object.freeze([
    {
      code: 'af',
      name: 'Afrikaans',
      direction: 'ltr',
      translationFile: 'locale/af.js',
      flag: '🇿🇦',
      flagLabel: 'Flag of South Africa',
    },
    {
      code: 'ca',
      name: 'Catalan',
      nativeName: 'Català',
      direction: 'ltr',
      translationFile: 'locale/ca.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'zh-TW',
      name: 'Chinese (Traditional)',
      nativeName: '正體中文',
      direction: 'ltr',
      translationFile: 'locale/zh-TW.js',
      aliases: ['zh'],
      flag: '🇹🇼',
      flagLabel: 'Flag of Taiwan',
    },
    {
      code: 'cs',
      name: 'Czech',
      nativeName: 'Čeština',
      direction: 'ltr',
      translationFile: 'locale/cs.js',
      flag: '🇨🇿',
      flagLabel: 'Flag of Czechia',
    },
    {
      code: 'da',
      name: 'Danish',
      nativeName: 'Dansk',
      direction: 'ltr',
      translationFile: 'locale/da.js',
      flag: '🇩🇰',
      flagLabel: 'Flag of Denmark',
    },
    {
      code: 'nl',
      name: 'Dutch',
      nativeName: 'Nederlands',
      direction: 'ltr',
      translationFile: 'locale/nl.js',
      flag: '🇳🇱',
      flagLabel: 'Flag of the Netherlands',
    },
    {
      code: 'en-US',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
      translationFile: 'locale/en-US.js',
      aliases: ['en'],
      flag: '🇺🇸',
      flagLabel: 'Flag of the United States',
    },
    {
      code: 'fi',
      name: 'Finnish',
      nativeName: 'Suomeksi',
      direction: 'ltr',
      translationFile: 'locale/fi.js',
      flag: '🇫🇮',
      flagLabel: 'Flag of Finland',
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      direction: 'ltr',
      translationFile: 'locale/fr.js',
      flag: '🇫🇷',
      flagLabel: 'Flag of France',
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      direction: 'ltr',
      translationFile: 'locale/de.js',
      flag: '🇩🇪',
      flagLabel: 'Flag of Germany',
    },
    {
      code: 'el',
      name: 'Greek',
      nativeName: 'Ελληνικά',
      direction: 'ltr',
      translationFile: 'locale/el.js',
      flag: '🇬🇷',
      flagLabel: 'Flag of Greece',
    },
    {
      code: 'he',
      name: 'Hebrew',
      nativeName: 'עברית',
      direction: 'rtl',
      translationFile: 'locale/he.js',
      flag: '🇮🇱',
      flagLabel: 'Flag of Israel',
    },
    {
      code: 'hu',
      name: 'Hungarian',
      nativeName: 'Magyar',
      direction: 'ltr',
      translationFile: 'locale/hu.js',
      flag: '🇭🇺',
      flagLabel: 'Flag of Hungary',
    },
    {
      code: 'it',
      name: 'Italian',
      nativeName: 'Italiano',
      direction: 'ltr',
      translationFile: 'locale/it.js',
      flag: '🇮🇹',
      flagLabel: 'Flag of Italy',
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      direction: 'ltr',
      translationFile: 'locale/ja.js',
      flag: '🇯🇵',
      flagLabel: 'Flag of Japan',
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '한국어',
      direction: 'ltr',
      translationFile: 'locale/ko.js',
      flag: '🇰🇷',
      flagLabel: 'Flag of South Korea',
    },
    {
      code: 'pl',
      name: 'Polish',
      nativeName: 'Polski',
      direction: 'ltr',
      translationFile: 'locale/pl.js',
      flag: '🇵🇱',
      flagLabel: 'Flag of Poland',
    },
    {
      code: 'pt-PT',
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      direction: 'ltr',
      translationFile: 'locale/pt-PT.js',
      aliases: ['pt'],
      flag: '🇵🇹',
      flagLabel: 'Flag of Portugal',
    },
    {
      code: 'pt-BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português - Brasil',
      direction: 'ltr',
      translationFile: 'locale/pt-BR.js',
      flag: '🇧🇷',
      flagLabel: 'Flag of Brazil',
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: 'Русский',
      direction: 'ltr',
      translationFile: 'locale/ru.js',
      flag: '🇷🇺',
      flagLabel: 'Flag of Russia',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      direction: 'ltr',
      translationFile: 'locale/es.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'sv',
      name: 'Swedish',
      nativeName: 'Svenska',
      direction: 'ltr',
      translationFile: 'locale/sv.js',
      flag: '🇸🇪',
      flagLabel: 'Flag of Sweden',
    },
    {
      code: 'tr',
      name: 'Turkish',
      nativeName: 'Türkçe',
      direction: 'ltr',
      translationFile: 'locale/tr.js',
      flag: '🇹🇷',
      flagLabel: 'Flag of Turkey',
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: 'Українська',
      direction: 'ltr',
      translationFile: 'locale/uk.js',
      flag: '🇺🇦',
      flagLabel: 'Flag of Ukraine',
    },
  ]);

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {}),
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {}),
  );
  SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');

  const TRANSLATIONS = {
    af: localeAf,
    ca: localeCa,
    'zh-TW': localeZhTW,
    cs: localeCs,
    da: localeDa,
    nl: localeNl,
    'en-US': localeEnUS,
    fi: localeFi,
    fr: localeFr,
    de: localeDe,
    el: localeEl,
    he: localeHe,
    hu: localeHu,
    it: localeIt,
    ja: localeJa,
    ko: localeKo,
    pl: localePl,
    'pt-PT': localePtPT,
    'pt-BR': localePtBR,
    ru: localeRu,
    es: localeEs,
    sv: localeSv,
    tr: localeTr,
    uk: localeUk,
  };

  /**
   * Returns the canonical locale for a supported locale string or alias.
   * Matching is case-insensitive after exact matches are checked.
   *
   * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
   * @returns {string} Canonical locale code, or an empty string when unsupported.
   */
  function normalizeLocale(lang) {
    const s = typeof lang === 'string' ? lang.trim() : '';
    if (VALID_LOCALES.has(s)) {
      return s;
    }
    if (LOCALE_ALIASES[s]) {
      return LOCALE_ALIASES[s];
    }
    const normalized = s.toLowerCase();
    const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
    return found || Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] || '';
  }

  /**
   * Returns a valid canonical locale, falling back to the default when unsupported.
   *
   * @param {string} lang Locale string to validate.
   * @returns {string} Validated canonical locale.
   */
  function getLocale(lang) {
    return normalizeLocale(lang) || DEFAULT_LOCALE;
  }

  /**
   * Navigates a nested object following dot-separated key path segments.
   *
   * @param {object} obj Root object.
   * @param {string[]} parts Key path segments.
   * @returns {*} Value at the path, or undefined.
   */
  function getNestedValue(obj, parts) {
    let current = obj;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[part];
    }
    return current;
  }

  /**
   * Returns the raw translated value (string, array or object) for a key,
   * falling back to en-US when the key is missing in the requested locale.
   *
   * @param {string} key Dot-separated translation key.
   * @param {string} locale Locale code.
   * @returns {*} Raw value, or undefined when not found.
   */
  function tRaw(key, locale) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    const value = getNestedValue(TRANSLATIONS[lang], parts);
    return value === undefined && lang !== DEFAULT_LOCALE ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts) : value;
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    const lang = getLocale(locale);
    const def = LOCALE_DEFINITIONS.find((d) => d.code === lang);
    return def?.direction === 'rtl' ? 'direction:rtl;text-align:right;' : '';
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   *
   * @param {string} key Dot-separated translation key (e.g. 'errors.noTokensSelected').
   * @param {string} locale Locale code.
   * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
   * @returns {string} Translated and interpolated string. Returns the key when not found.
   */
  function t(key, locale, vars = {}) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    let value = getNestedValue(TRANSLATIONS[lang], parts);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
    }

    if (typeof value !== 'string') {
      return key;
    }

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  // Translated text in the GM's chosen language.

  /**
   * Returns the language HealthColors speaks (the `language` setting).
   *
   * @returns {string} Locale code.
   */
  function currentLocale() {
    return state?.HealthColors?.language || 'en-US';
  }

  /**
   * Returns translated text in the Mod's language.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Values for {placeholders}.
   * @returns {string} Text.
   */
  function tr(key, vars = {}) {
    return t(key, currentLocale(), vars);
  }

  /**
   * Turns plain text into chat HTML: the text is escaped, the values are escaped for chat
   * (so a name with @{…} or [[…]] is shown, not run), then **bold** becomes <strong>.
   *
   * @param {string} text Text with {placeholders}.
   * @param {object} [vars] Values (plain text).
   * @returns {string} HTML.
   */
  function formatRich(text, vars = {}) {
    return escapeHtml(text)
      .replaceAll(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? escapeForChat(vars[k]) : `{${k}}`));
  }

  /**
   * Returns translated text as HTML (see formatRich).
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Values (plain text).
   * @returns {string} HTML.
   */
  function rich(key, vars = {}) {
    return formatRich(tr(key), vars);
  }

  /**
   * Returns a translated list of lines as HTML, one string per line.
   *
   * @param {string} key Translation key of an array.
   * @param {object} [vars] Values (plain text).
   * @returns {string[]} HTML lines.
   */
  function richList(key, vars = {}) {
    const value = trRaw(key);
    const lines = Array.isArray(value) ? value : [String(value ?? key)];
    return lines.map((line) => formatRich(line, vars));
  }

  /**
   * Returns a raw translated value (string, array or object).
   *
   * @param {string} key Translation key.
   * @returns {*} Value.
   */
  function trRaw(key) {
    return tRaw(key, currentLocale());
  }

  const beaconReadRiskChecked = new Set();
  let beaconReadRiskWarned = false;
  /**
   * Returns the Mod Script Sandbox version this game runs on, as Roll20 reports it.
   * Since the September 2026 rename the sandboxes are v1.0 (formerly "Default") and
   * v1.5 (formerly "Experimental"), and `Campaign().sandboxVersion` exposes the version
   * as a plain property (not via `get`) on both. Returns '' when the property is absent,
   * i.e. a sandbox build that predates it.
   *
   * @returns {string} '1.0', '1.5', or '' when unknown.
   */
  function getSandboxVersion() {
    try {
      const campaign = typeof Campaign === 'function' ? Campaign() : null;
      return String(campaign?.sandboxVersion ?? '').trim();
    } catch (err) {
      // An older sandbox without Campaign() or the property: the version is simply unknown.
      log(`${SCRIPT_NAME}: could not read the Mod Script Sandbox version: ${err?.message || err}`);
      return '';
    }
  }
  /**
   * Whether this sandbox reads Beacon sheet values live through the sheet-item API.
   * On v1.0 `getSheetItem` only wraps `getAttrByName`, so Beacon fields come back as
   * sheet defaults.
   *
   * @returns {boolean|null} True on v1.5 or later, false on v1.0, null when unknown.
   */
  function isBeaconCapableSandbox() {
    const version = Number.parseFloat(getSandboxVersion());
    if (Number.isNaN(version)) return null;
    return version >= BEACON_SANDBOX_MIN_VERSION;
  }
  /**
   * Sandbox label for logs, whispers, and the menu footer.
   *
   * @returns {string} e.g. 'v1.5', or 'unknown' when the sandbox does not report one.
   */
  function describeSandbox() {
    const version = getSandboxVersion();
    return version ? `v${version}` : 'unknown';
  }
  /**
   * Sandbox note shown under the Death Save Integration heading in the GM menu.
   * Empty on a sandbox that reads Beacon values live (v1.5 or later), since the
   * note would be redundant there; on v1.0, or when the version is not reported,
   * it states the requirement and what this game runs.
   *
   * @returns {string} HTML span, or '' when no note is needed.
   */
  function sandboxDeathSaveIntegrationNote() {
    if (isBeaconCapableSandbox() === true) return '';
    const version = getSandboxVersion();
    return rich('menu.notes.sandbox', {
      version: BEACON_SANDBOX_MIN_VERSION,
      sandbox: version ? `v${version}` : tr('sandbox.unknown'),
    });
  }
  /**
   * One-time GM heads-up when a watched PC stores death saves outside legacy
   * attribute objects (Beacon-model sheets like D&D 2024) and the sandbox cannot
   * read them live. The sheet-item API only returns current Beacon values on Mod
   * Script Sandbox v1.5 or later; on v1.0 it returns sheet defaults. The sandbox
   * version comes from `Campaign().sandboxVersion`, so the notice is skipped on a
   * capable sandbox and only tells the GM to check the startup banner when the
   * version is not reported. Whispered at most once per sandbox session.
   *
   * @param {object} character - Roll20 character object.
   * @param {object} snapshot  - Legacy-attribute snapshot for the watched fields.
   * @param {string[]} watched - Configured watched attribute names.
   */
  function maybeWarnBeaconSheetRead(character, snapshot, watched) {
    if (beaconReadRiskWarned || beaconReadRiskChecked.has(character.id)) return;
    beaconReadRiskChecked.add(character.id);

    const anyLegacyHit = watched.some((name) =>
      getDeathSaveAttrAliases(name).some((alias) => snapshot?.[alias]?.exists),
    );
    if (anyLegacyHit) return;

    const beaconCapable = isBeaconCapableSandbox();
    if (beaconCapable === true) return;

    beaconReadRiskWarned = true;
    const vars = {
      character: character.get('name'),
      version: BEACON_SANDBOX_MIN_VERSION,
      sandbox: getSandboxVersion() ? describeSandbox() : tr('sandbox.unknown'),
    };
    const lines = [
      ...richList('sandbox.beaconNotice', vars),
      ...richList(beaconCapable === false ? 'sandbox.beaconOld' : 'sandbox.beaconUnknown', vars),
    ];
    gmWarning(`${lines.join('<br>')}<br><em>${rich('sandbox.beaconOnce')}</em>`);
  }

  const deathSaveProbeBackoffUntil = {};
  const deathSaveProbeInFlight = {};
  const deathSaveProbeInFlightTimer = {};
  const deathSaveFieldSeedChecked = new Set();
  /**
   * Returns the normalized unique list of death-save attributes to watch, sourced
   * from the current success/failure comma-separated settings.
   *
   * @param {object} s - HealthColors state object.
   * @returns {string[]} Lowercase attribute names.
   */
  function getConfiguredDeathSaveWatchAttrs(s) {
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
  function collectDeathSaveWatchValues(characterId, watched) {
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
  function getDeathSaveFieldStatusMap(s) {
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
  function resetDeathSaveFieldStatus() {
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
  function seedDeathSaveFieldStatus(status, fields) {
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
  function isUnresolvedAttrReference(value) {
    const v = String(value ?? '').trim();
    return v.includes('@{') || v.includes('}');
  }
  /**
   * Returns true when death-save probe attempts are temporarily suppressed for a character.
   *
   * @param {string} characterId - Roll20 character id.
   * @returns {boolean} True when probe send attempts should be skipped.
   */
  function isDeathSaveProbeBackedOff(characterId) {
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
  function setDeathSaveProbeBackoff(characterId) {
    const id = String(characterId || '');
    if (!id) return;
    deathSaveProbeBackoffUntil[id] = Date.now() + DEATH_SAVE_PROBE_BACKOFF_MS;
  }
  /**
   * Clears any existing probe cooldown for a character.
   *
   * @param {string} characterId - Roll20 character id.
   */
  function clearDeathSaveProbeBackoff(characterId) {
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
  function beginDeathSaveProbe(characterId) {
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
  function endDeathSaveProbe(characterId) {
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
  function getDeathSaveProbeFields(characterId, missing) {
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
  function applyDeathSaveProbeResponse(snapshot, missingForProbe, ops) {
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
  function logDeathSaveProbeFailure(characterId, charName) {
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
  function queueDeathSaveProbe(characterId, charName, missingForProbe, applyResponse) {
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
  function trySendDeathSaveProbe(characterRef, missing, onResponse) {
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
  function collectDeathSaveSheetItemValues(characterId, fields, snapshot, status, onDone) {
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
  function collectDeathSaveWatchValuesWithFallback(character, watched, callback) {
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
  function ensureDeathSaveWatchForCharacter(character, s) {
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
  function processDeathSaveDebugToken(ctx) {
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
    const row = (key, valueHtml) => `<strong>${rich(`debug.${key}`)}:</strong> ${valueHtml}`;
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
  function countLegacyWatchedHits(watched, legacySnapshot) {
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
  function debugDeathSaves(msg) {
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
  function whisperCharacterAttrs(msg, needle) {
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
        return `${escapeForChat(a.get('name'))} = "${escapeForChat(a.get('current'))}"${maxPart}`;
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
  function formatWatchEntry(name, snapshot, asHtml = true) {
    const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
    const text = `${name}=${entry.exists ? `"${entry.value}"` : tr('common.missing')}`;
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
  function buildWatchSummary(watched, snapshot, asHtml = true) {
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
  function describeWatchChange(name, prev, now) {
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
  function collectWatchChanges(watched, previous, current) {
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
  function watchDeathSaveAttrs(msg, watchArg) {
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
  function whisperDeathSaveWatchStatus() {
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
  function watchedsummary(watched) {
    return watched.length
      ? watched.map((n) => escapeForChat(n)).join(', ')
      : escapeForChat(tr('common.noneConfigured'));
  }

  // The GM-only Help handout, in the house style and the GM's chosen language. It is
  // rebuilt when the script loads and after every setting change.

  /**
   * Command reference for the Help handout, by section: [section key, [[command, description key], …]].
   * Keep this in step with the chat handler and the README.
   */
  const HANDOUT_COMMANDS = [
    [
      'general',
      [
        ['!aura', 'menu'],
        ['!aura settings', 'settings'],
        ['!aura handout', 'handout'],
        ['!aura on / !aura off', 'onOff'],
        ['!aura forceall', 'forceall'],
        ['!aura update', 'update'],
        ['!aura set <setting> <value>', 'set'],
        ['!aura reset', 'reset'],
        ['!aura reset-all', 'resetAll'],
      ],
    ],
    [
      'owners',
      [
        ['!aura owner deathsaves <HealthColors|DeathTracker|off>', 'ownerDeathSaves'],
        ['!aura owner colours <HealthColors|DeathTracker|off>', 'ownerColours'],
        ['!aura owner effects <HealthColors|DeathTracker|off>', 'ownerEffects'],
      ],
    ],
    [
      'health',
      [
        ['!aura bar <1-4>', 'bar'],
        ['!aura tint', 'tint'],
        ['!aura palette <default|colorblind>', 'palette'],
        ['!aura perc <PC> <NPC>', 'perc'],
        ['!aura pc / !aura npc', 'pcNpc'],
        ['!aura dead / !aura deadPC', 'dead'],
        ['!aura oneoff', 'oneoff'],
      ],
    ],
    [
      'aura',
      [
        ['!aura size <n>', 'size'],
        ['!aura a1shape <shape>', 'a1shape'],
        ['!aura opacity <1-100>', 'opacity'],
        ['!aura lock', 'lock'],
      ],
    ],
    [
      'reference',
      [
        ['!aura a1tint <hex>', 'a1tint'],
        ['!aura a2size <n>', 'a2size'],
        ['!aura a2shape <shape>', 'a2shape'],
        ['!aura a2tint <hex>', 'a2tint'],
      ],
    ],
    [
      'names',
      [
        ['!aura gmpc <Yes|No|Off>', 'gmpc'],
        ['!aura gmnpc <Yes|No|Off>', 'gmnpc'],
        ['!aura pcpc <Yes|No|Off>', 'pcpc'],
        ['!aura pcnpc <Yes|No|Off>', 'pcnpc'],
      ],
    ],
    [
      'fx',
      [
        ['!aura fx', 'fx'],
        ['!aura heal <effect>', 'heal'],
        ['!aura hurt <effect>', 'hurt'],
        ['!aura listfx', 'listfx'],
        ['!aura reset-fx', 'resetFx'],
        ['!aura deadfx <track>', 'deadfx'],
      ],
    ],
    [
      'deathSaves',
      [
        ['!aura deathsaves on / off / toggle', 'dsOnOff'],
        ['!aura deathsaves success <field,…>', 'dsSuccess'],
        ['!aura deathsaves failure <field,…>', 'dsFailure'],
        ['!aura deathsaves dyingmarker <tag>', 'dsDying'],
        ['!aura deathsaves stablemarker <tag>', 'dsStable'],
        ['!aura deathsaves markers', 'dsMarkers'],
        ['!aura deathsaves sync', 'dsSync'],
        ['!aura deathsaves debug', 'dsDebug'],
        ['!aura deathsaves watch [status|reset|off]', 'dsWatch'],
        ['!aura deathsaves watchstatus', 'dsWatchStatus'],
        ['!aura deathsaves attrs [filter]', 'dsAttrs'],
      ],
    ],
  ];

  /** Per-character attributes for the Help handout: [name, key under handout.attributes]. */
  const HANDOUT_ATTRIBUTES = [
    ['USECOLOR', 'useColor'],
    ['USEBLOOD', 'useBlood'],
    ['USEHEAL', 'useHeal'],
  ];

  /** Inline styles for the Help handout: the house dark slate (Roll20 strips <style> blocks). */
  const STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
    header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
    h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
    subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
    h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
    h3: `color:${COLOR_ACCENT};margin:12px 0 4px 0;font-size:1.05em;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    li: `color:${COLOR_TEXT};margin:3px 0;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
  };

  /**
   * Builds the handout header: the title and a line of small print. The Mod's icon is the
   * handout's journal avatar, so the header does not repeat it.
   *
   * @param {string} title - Title text.
   * @param {string} subtitle - Small print.
   * @returns {string} HTML.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds a handout table.
   *
   * @param {string[]} headings - Column headings (escaped here).
   * @param {string[][]} rows - Cell HTML per row (trusted).
   * @returns {string} Table HTML.
   */
  function handoutTable(headings, rows) {
    const head = headings.map((h) => `<th style="${STYLE.th}">${escapeHtml(h)}</th>`).join('');
    const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
    const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Wraps text as inline code in the handout.
   *
   * @param {string} text - Plain text.
   * @returns {string} HTML.
   */
  function handoutCode(text) {
    return `<span style="${STYLE.code}">${escapeHtml(text)}</span>`;
  }

  /**
   * A handout paragraph.
   *
   * @param {string} html - Paragraph HTML.
   * @returns {string} HTML.
   */
  function para(html) {
    return `<p style="${STYLE.p}">${html}</p>`;
  }

  /**
   * A handout section heading.
   *
   * @param {string} key - Translation key of the heading.
   * @returns {string} HTML.
   */
  function heading(key) {
    return `<h2 style="${STYLE.h2}">${rich(key)}</h2>`;
  }

  /**
   * Builds a flag picture for a locale (Roll20 on Windows shows emoji flags as letter pairs).
   *
   * @param {object} locale - Locale metadata.
   * @returns {string} HTML.
   */
  function localeFlag(locale) {
    const codepoints = Array.from(String(locale.flag || '').trim())
      .map((c) => c.codePointAt(0).toString(16))
      .join('-');
    if (!codepoints) return '';
    const label = escapeHtml(locale.flagLabel || locale.name);
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;">`;
  }

  /**
   * The first cell of a Languages row: the flag and code as a button that switches the Mod
   * to that language (the language in use is a primary button, the others secondary).
   *
   * @param {object} locale - Locale metadata.
   * @returns {string} HTML anchor.
   */
  function localeButton(locale) {
    const style = locale.code === currentLocale() ? STYLE.btn : STYLE.btnDark;
    const command = `!aura set language ${locale.code}`;
    return `<a href="${escapeHtml(command)}" style="${style}white-space:nowrap;">${localeFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * A colour swatch with its hex code.
   *
   * @param {number[]} rgb - Red, green and blue (0-255).
   * @returns {string} HTML.
   */
  function swatch(rgb) {
    const hex = `#${rgb
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()}`;
    return `<span style="display:inline-block;width:14px;height:14px;border:1px solid #888;vertical-align:middle;background-color:${hex};"></span> ${hex}`;
  }

  /** @returns {string} The Commands section. */
  function commandsSection() {
    const sections = HANDOUT_COMMANDS.map(([section, rows]) => {
      const body = rows.map(([cmd, key]) => [handoutCode(cmd), rich(`handout.commands.${key}`)]);
      return `<h3 style="${STYLE.h3}">${rich(`handout.commands.sections.${section}`)}</h3>${handoutTable(
        [tr('handout.commands.colCommand'), tr('handout.commands.colDesc')],
        body,
      )}`;
    });
    return heading('handout.commands.heading') + sections.join('');
  }

  /** @returns {string} The Aura shapes section. */
  function shapesSection() {
    const row = (key, cmd) => [rich(`handout.shapes.${key}`), handoutCode(cmd), rich(`handout.shapes.${key}Desc`)];
    return (
      heading('handout.shapes.heading') +
      para(rich('handout.shapes.intro')) +
      handoutTable(
        [tr('handout.shapes.colSetting'), tr('handout.shapes.colCommand'), tr('handout.shapes.colDesc')],
        [
          row('radius', '!aura size <n>'),
          row('shape', '!aura a1shape <shape>'),
          row('opacity', '!aura opacity <1-100>'),
          row('lock', '!aura lock'),
        ],
      ) +
      para(rich('handout.shapes.after'))
    );
  }

  /**
   * @param {object} s - HealthColors state.
   * @returns {string} The Colour palettes section.
   */
  function palettesSection(s) {
    const rows = Object.entries(COLOR_PALETTES).map(([name, c]) => {
      const inUse = name === s.colorPalette ? ` <strong>${rich('handout.palettes.inUse')}</strong>` : '';
      return [`${handoutCode(name)}${inUse}`, swatch(c.high), swatch(c.mid), swatch(c.low), swatch(c.dead)];
    });
    const headings = ['colPalette', 'colHigh', 'colMid', 'colLow', 'colDead'].map((k) => tr(`handout.palettes.${k}`));
    return (
      heading('handout.palettes.heading') +
      para(rich('handout.palettes.intro')) +
      handoutTable(headings, rows) +
      para(`${rich('handout.palettes.above')} ${swatch([0, 0, 255])}`)
    );
  }

  /** @returns {string} The Attribute reference section. */
  function attributesSection() {
    const rows = HANDOUT_ATTRIBUTES.map(([name, key]) => [
      handoutCode(name),
      rich(`handout.attributes.${key}`),
      rich(`handout.attributes.${key}Values`),
    ]);
    return (
      heading('handout.attributes.heading') +
      para(rich('handout.attributes.intro')) +
      handoutTable(
        [
          tr('handout.attributes.colAttribute'),
          tr('handout.attributes.colControls'),
          tr('handout.attributes.colValues'),
        ],
        rows,
      ) +
      para(rich('handout.attributes.after'))
    );
  }

  /**
   * Whether an optional Mod is installed, as a short note.
   *
   * @param {boolean} installed - Whether it is installed.
   * @returns {string} HTML.
   */
  function detectedNote(installed) {
    return rich(installed ? 'handout.integrations.detected' : 'handout.integrations.notInstalled');
  }

  /**
   * @param {object} s - HealthColors state.
   * @returns {string} The Optional integrations section.
   */
  function integrationsSection(s) {
    const h3 = (title, note = '') => `<h3 style="${STYLE.h3}">${title}${note ? ` ${note}` : ''}</h3>`;
    const observerNote = (name) =>
      getTokenObserverScripts().some((e) => e.name === name) ? detectedNote(isObserverScriptAvailable(name)) : '';
    const version = getSandboxVersion();
    const parts = [
      heading('handout.integrations.heading'),
      h3(
        rich('handout.integrations.deathSaves'),
        rich(s.deathSavesOn ? 'handout.integrations.on' : 'handout.integrations.off'),
      ),
      para(rich('handout.integrations.deathSavesBody')),
      para(
        rich('handout.integrations.deathSavesFields', {
          success: s.dsSuccessAttr,
          failure: s.dsFailureAttr,
          version: BEACON_SANDBOX_MIN_VERSION,
          sandbox: version ? describeSandbox() : tr('sandbox.unknown'),
        }),
      ),
      h3('TokenMod', observerNote('TokenMod')),
      para(rich('handout.integrations.tokenMod')),
      h3('SmartAoE', observerNote('SmartAoE')),
      para(rich('handout.integrations.smartAoe')),
      h3('DeathTracker', detectedNote(deathTrackerInstalled())),
      para(rich('handout.integrations.deathTracker')),
      h3(rich('handout.integrations.attributeScripts')),
      para(rich('handout.integrations.attributeScriptsBody')),
      h3(rich('handout.integrations.oneClick')),
      para(rich('handout.integrations.oneClickBody')),
      h3(rich('handout.integrations.api')),
      para(rich('handout.integrations.apiBody')),
    ];
    return parts.join('');
  }

  /** @returns {string} The Tips and troubleshooting section. */
  function tipsSection() {
    const items = richList('handout.tips.items')
      .map((item) => `<li style="${STYLE.li}">${item}</li>`)
      .join('');
    return `${heading('handout.tips.heading')}<ul>${items}</ul>`;
  }

  /**
   * @param {object} s - HealthColors state.
   * @returns {string} The Current settings section.
   */
  function currentSection(s) {
    const yesNo = (v) => tr(v ? 'common.yes' : 'common.no');
    const locale = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
    const rows = [
      ['enabled', yesNo(s.auraColorOn)],
      ['healthBar', s.auraBar],
      ['mode', tr(s.auraTint ? 'common.tint' : 'common.aura1')],
      ['palette', s.colorPalette],
      ['perc', `${s.auraPercPC} / ${s.auraPerc}`],
      ['track', `${yesNo(s.PCAura)} / ${yesNo(s.NPCAura)}`],
      ['dead', `${yesNo(s.auraDeadPC)} / ${yesNo(s.auraDead)}`],
      ['radius', s.AuraSize],
      ['shape', s.Aura1Shape],
      ['opacity', s.auraOpacity],
      ['lock', yesNo(s.auraLockPlayers)],
      ['oneOff', yesNo(s.OneOff)],
      ['fx', `${yesNo(s.FX)} (${s.HealFX} / ${s.HurtFX})`],
      ['deathSound', s.auraDeadFX],
      ['deathSaves', yesNo(s.deathSavesOn)],
      ['language', locale ? `${locale.name} (${locale.code})` : currentLocale()],
      ['showReady', yesNo(s.showReadyMessage)],
    ].map(([key, value]) => [rich(`handout.current.${key}`), escapeHtml(value)]);
    return (
      heading('handout.current.heading') +
      handoutTable([tr('handout.current.colSetting'), tr('handout.current.colValue')], rows)
    );
  }

  /** @returns {string} The Languages section, with a button per language. */
  function languagesSection() {
    const rows = LOCALE_DEFINITIONS.map((locale) => [
      localeButton(locale),
      escapeHtml(locale.name),
      escapeHtml(locale.nativeName || locale.name),
    ]);
    return (
      heading('handout.languages.heading') +
      para(rich('handout.languages.body')) +
      para(rich('handout.languages.switch')) +
      handoutTable(
        [tr('handout.languages.colCode'), tr('handout.languages.colName'), tr('handout.languages.colNative')],
        rows,
      )
    );
  }

  /** @returns {string} The Credits section and footer. */
  function creditsSection() {
    const { maintainer } = AUTHOR_LINKS;
    const link = `<a href="${escapeHtml(maintainer.profile)}" style="${STYLE.link}">${escapeHtml(maintainer.name)}</a>`;
    return (
      heading('handout.credits.heading') +
      para(rich('handout.credits.body')) +
      para(`${rich('handout.credits.maintainer')} ${link}`) +
      `<p style="${STYLE.footer}">${escapeHtml(SCRIPT_NAME)} ${escapeHtml(VERSION)}</p>`
    );
  }

  /**
   * Generates the Help handout HTML, including a snapshot of the current settings.
   *
   * @returns {string} Handout notes HTML.
   */
  function buildHandoutHtml() {
    const s = state.HealthColors || DEFAULTS;
    const direction = getDirectionStyle(currentLocale());
    return [
      `<div style="${STYLE.outer}${direction}">`,
      handoutHeader(SCRIPT_NAME, `${tr('handout.versionLabel')} ${VERSION} · ${tr('handout.subtitle')}`),
      heading('handout.overview.heading'),
      para(rich('handout.overview.body')),
      commandsSection(),
      shapesSection(),
      palettesSection(s),
      attributesSection(),
      integrationsSection(s),
      tipsSection(),
      currentSection(s),
      languagesSection(),
      creditsSection(),
      '</div>',
    ].join('');
  }

  /**
   * Gives every HealthColors Help handout that already exists the journal icon, so one made
   * by an older version gets it at start-up.
   *
   * @returns {number} How many handouts were changed.
   */
  function ensureHandoutIcons() {
    let changed = 0;
    for (const handout of findObjs({ _type: 'handout', name: HANDOUT_NAME })) {
      if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
        changed += 1;
      }
    }
    return changed;
  }

  /**
   * Creates the GM-only Help handout, or rewrites its notes when it already exists.
   * Extra handouts with the same name are left alone (only the first is updated).
   *
   * @returns {object|undefined} The handout object.
   */
  function installHandout() {
    try {
      const html = buildHandoutHtml();
      const handout =
        findObjs({ _type: 'handout', name: HANDOUT_NAME })[0] ||
        createObj('handout', {
          name: HANDOUT_NAME,
          inplayerjournals: '',
          controlledby: '',
          avatar: HANDOUT_ICON,
        });
      if (!handout) return undefined;
      handout.set({ inplayerjournals: '', controlledby: '' });
      if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
      }
      handout.set('notes', html);
      return handout;
    } catch (err) {
      log(`${SCRIPT_NAME}: could not update the Help handout: ${err?.message || err}`);
      return undefined;
    }
  }

  /**
   * Journal link to the Help handout for chat buttons.
   *
   * @returns {string} URL, or the rebuild command when the handout cannot be found.
   */
  function handoutLink() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_NAME })[0];
    return handout ? `http://journal.roll20.net/handout/${handout.id}` : '!aura handout';
  }

  // HealthColors and DeathTracker 1.0+ can both do three things: death saves with the dying,
  // stable and dead markers; colouring tokens by health; and hurt/heal effects. Each is done
  // by one of them or by neither. The choice lives in state.ModOwners, which DeathTracker
  // reads and writes too, so changing it in either Mod's settings changes it for both.

  /** Areas both Mods can handle, with the words accepted for them in `!aura owner`. */
  const OWNER_AREAS = {
    deathSaves: { words: ['deathsaves', 'saves', 'markers'] },
    colours: { words: ['colours', 'colors', 'colour', 'color', 'tint', 'aura'] },
    effects: { words: ['effects', 'fx'] },
  };
  /** Who can handle an area: one of the two Mods, or 'off' for neither. */
  const OWNERS = ['HealthColors', 'DeathTracker', 'off'];
  /**
   * Returns true when DeathTracker 1.0 or later is installed (0.1 has no isManagingDeathSaves
   * and knows nothing of the shared choice).
   *
   * @returns {boolean} Whether DeathTracker 1.0+ is installed.
   */
  function deathTrackerInstalled() {
    return (
      typeof DeathTracker !== 'undefined' && !!DeathTracker && typeof DeathTracker.isManagingDeathSaves === 'function'
    );
  }
  /**
   * Who handles an area until the GM chooses: with DeathTracker installed it does death saves
   * and HealthColors the colours and effects; otherwise HealthColors does them all.
   * DeathTracker works this out the same way.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {string} One of OWNERS.
   */
  function defaultOwner(area) {
    if (!deathTrackerInstalled()) return 'HealthColors';
    return area === 'deathSaves' ? 'DeathTracker' : 'HealthColors';
  }
  /**
   * Who handles an area now.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {string} One of OWNERS.
   */
  function getOwner(area) {
    const chosen = state.ModOwners && typeof state.ModOwners === 'object' ? state.ModOwners[area] : undefined;
    return OWNERS.includes(chosen) ? chosen : defaultOwner(area);
  }
  /**
   * Returns true when HealthColors handles an area.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {boolean} Whether HealthColors does it.
   */
  function ownsArea(area) {
    return getOwner(area) === 'HealthColors';
  }
  /**
   * Describes who handles an area for menus: the Mod's name, "Off", or the name marked
   * "(not installed)" when DeathTracker is chosen but missing.
   *
   * @param {string} area - Key of OWNER_AREAS.
   * @returns {string} Label.
   */
  function describeOwner(area) {
    const owner = getOwner(area);
    if (owner === 'off') return tr('owners.off');
    if (owner === 'DeathTracker' && !deathTrackerInstalled())
      return tr('owners.notInstalled', { name: 'DeathTracker' });
    return owner;
  }
  /**
   * Brings every token up to date after the shared choice changed (no chat messages), and
   * the help handout with it. DeathTracker calls this through the public API.
   */
  function ownersChanged() {
    const workQueue = findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' });
    const drainQueue = () => {
      const token = workQueue.shift();
      if (!token) return;
      handleToken(token, deepClone(token), 'YES');
      setTimeout(drainQueue, 0);
    };
    drainQueue();
    installHandout();
  }
  /**
   * `!aura owner <area> <HealthColors|DeathTracker|off>`: chooses who handles an area, for
   * both Mods, then refreshes HealthColors' tokens and asks DeathTracker to refresh its own.
   *
   * @param {string[]} parts - Command parts.
   * @returns {boolean} True when the choice changed.
   */
  function setOwnerFromChat(parts) {
    const word = String(parts[2] || '').toLowerCase();
    const area = Object.keys(OWNER_AREAS).find((key) => OWNER_AREAS[key].words.includes(word));
    const value = String(parts[3] || '').toLowerCase();
    const owner = ['none', 'disabled', 'disable', 'no'].includes(value)
      ? 'off'
      : OWNERS.find((o) => o.toLowerCase() === value);
    if (!area || !owner) {
      gmLine(rich('owners.usage'));
      return false;
    }
    if (!state.ModOwners || typeof state.ModOwners !== 'object') state.ModOwners = {};
    state.ModOwners[area] = owner;
    ownersChanged();
    if (deathTrackerInstalled() && typeof DeathTracker.ownersChanged === 'function') {
      try {
        DeathTracker.ownersChanged();
      } catch (e) {
        log(`${SCRIPT_NAME}: DeathTracker could not refresh: ${e?.message || e}`);
      }
    }
    return true;
  }
  /**
   * Returns true when HealthColors' own Death Save Integration should run: it is switched on
   * and HealthColors is chosen to handle death saves.
   *
   * @param {object} [s] - HealthColors state.
   * @returns {boolean} Whether to track death saves here.
   */
  function deathSavesActive(s = state.HealthColors) {
    return !!s?.deathSavesOn && ownsArea('deathSaves');
  }

  // Tokens recently handled via change:attribute — suppresses duplicate FX in change:graphic and TokenMod observers.
  const recentAttrFires = new Set();

  /** How long after an attribute-driven HP change its token's change:graphic plays no FX. */
  const ATTR_FIRE_WINDOW_MS = 250;

  /**
   * Marks a token as just handled through change:attribute, so a change:graphic or
   * TokenMod/SmartAoE event for it in the next 250 ms is treated as a refresh (no FX).
   *
   * @param {string} tokenId - Roll20 token id.
   */
  function markAttrFire(tokenId) {
    recentAttrFires.add(tokenId);
    setTimeout(() => recentAttrFires.delete(tokenId), ATTR_FIRE_WINDOW_MS);
  }
  /**
   * Shared token-change wrapper used by both Roll20 change:graphic and TokenMod.
   * This keeps FX suppression consistent when a linked HP attribute update has
   * already been processed through the attribute listener.
   *
   * @param {object} obj - Roll20 token graphic object.
   * @param {object} prev - Previous token snapshot.
   */
  function handleTokenChange(obj, prev) {
    handleToken(obj, prev, recentAttrFires.has(obj.id) ? 'YES' : undefined);
  }
  /**
   * Mod scripts whose token changes HealthColors observes. Roll20 does not fire
   * change:graphic for changes made by another script, so without these hooks HP set by
   * `!token-mod` or SmartAoE damage would not re-colour the token. Both expose
   * `ObserveTokenChange(handler)` and call handler(token, prev) after changing a token.
   *
   * @returns {{name: string, api: object|undefined}[]} Integration name and its API object, if installed.
   */
  function getTokenObserverScripts() {
    return [
      { name: 'TokenMod', api: typeof TokenMod === 'undefined' ? undefined : TokenMod },
      { name: 'SmartAoE', api: typeof SmartAoE === 'undefined' ? undefined : SmartAoE },
    ];
  }
  /**
   * Returns true when the named observer script is installed and offers ObserveTokenChange.
   *
   * @param {string} name - 'TokenMod' or 'SmartAoE'.
   * @returns {boolean} Whether HealthColors can observe it.
   */
  function isObserverScriptAvailable(name) {
    const entry = getTokenObserverScripts().find((e) => e.name === name);
    return typeof entry?.api?.ObserveTokenChange === 'function';
  }
  let tokenObserversRegistered = false;
  /**
   * Registers handleTokenChange with every installed observer script. Runs once per
   * sandbox start: checkInstall also runs after `!aura reset`, and registering again would
   * process (and play FX for) every change twice.
   */
  function registerTokenObservers() {
    if (tokenObserversRegistered) return;
    tokenObserversRegistered = true;
    const hooked = getTokenObserverScripts()
      .filter(({ name }) => isObserverScriptAvailable(name))
      .map(({ name, api }) => {
        api.ObserveTokenChange(handleTokenChange);
        return name;
      });
    if (hooked.length) log(`${SCRIPT_NAME}: observing token changes from ${hooked.join(', ')}`);
    if (deathTrackerInstalled())
      log(
        `${SCRIPT_NAME}: DeathTracker is installed. Death saves: ${getOwner('deathSaves')}, colours: ${getOwner('colours')}, effects: ${getOwner('effects')}`,
      );
    getSmartAoeZeroHpMarkers();
  }
  // SmartAoE 0 HP marker tags seen this session. Remembered after an AoE is deleted, so a
  // later "apply damage" click from that AoE's chat card is still recognised.
  const knownSmartAoeZeroHpMarkers = new Set();
  /**
   * Collects the 0 HP marker tags configured on SmartAoE AoEs (`zeroHPmarker`, stored per
   * AoE in `state.SmartAoE.links`), adding them to the session-wide set.
   *
   * @returns {Set<string>} Every SmartAoE 0 HP marker tag known this session.
   */
  function getSmartAoeZeroHpMarkers() {
    const addTags = (markerString) =>
      String(markerString || '')
        .split(',')
        .map((tag) => tag.trim().replace(/@\d+$/, ''))
        .filter(Boolean)
        .forEach((tag) => knownSmartAoeZeroHpMarkers.add(tag));
    // SmartAoE 1.0.0+ reports every 0 HP marker it has used this session, including --instant AoEs,
    // which are deleted before their damage is applied.
    if (typeof SmartAoE !== 'undefined' && typeof SmartAoE.ZeroHPMarkers === 'function') {
      try {
        SmartAoE.ZeroHPMarkers().forEach(addTags);
      } catch (err) {
        log(`${SCRIPT_NAME}: SmartAoE.ZeroHPMarkers() failed: ${err?.message || err}`);
      }
    }
    // Older SmartAoE versions: read the AoEs saved in SmartAoE's state.
    const links = state?.SmartAoE?.links;
    if (Array.isArray(links)) links.forEach((link) => addTags(link?.zeroHPmarker));
    return knownSmartAoeZeroHpMarkers;
  }
  /**
   * Returns the SmartAoE 0 HP marker on a token, if any. SmartAoE adds that marker just
   * before it lowers the HP bar, so it is already present when HealthColors sees 0 HP.
   * When it is there, HealthColors leaves the 0 HP marker to SmartAoE and adds none itself.
   *
   * @param {object} obj - Roll20 token graphic object.
   * @returns {string|null} The matching marker tag, or null.
   */
  function getSmartAoeZeroHpMarkerOn(obj) {
    if (!isObserverScriptAvailable('SmartAoE')) return null;
    const known = getSmartAoeZeroHpMarkers();
    if (!known.size) return null;
    const tags = String(obj.get('statusmarkers') || '')
      .split(',')
      .map((tag) => tag.trim().replace(/@\d+$/, ''))
      .filter(Boolean);
    return tags.find((tag) => known.has(tag)) || null;
  }

  /**
   * Roll20 aura shapes (Token Settings → Aura → Shape), keyed by display label, mapped to the
   * `aura1_options` / `aura2_options` API value. Roll20 keeps `aura1_square` in sync itself.
   */
  const AURA_SHAPES = Object.freeze({
    Circle: 'circle',
    Square: 'square',
    Hex: 'hex',
    'Circle Border': 'circleborder',
    'Square Border': 'squareborder',
    'Hex Border': 'hexborder',
  });
  /**
   * HealthColors-only Aura 1 choices: Auto picks hex on hex-grid pages and circle otherwise
   * (Auto Border uses the outline versions); Keep never touches the token's shape.
   */
  const AURA1_SPECIAL_SHAPES = Object.freeze(['Auto', 'Auto Border', 'Keep']);
  /** Roll-query option list for the Aura 1 shape prompt. */
  const AURA1_SHAPE_CHOICES = [...AURA1_SPECIAL_SHAPES, ...Object.keys(AURA_SHAPES)].join('|');
  /** Roll-query option list for the Aura 2 (reference-only) shape prompt. */
  const AURA2_SHAPE_CHOICES = Object.keys(AURA_SHAPES).join('|');
  /**
   * Normalizes an aura shape to its display label. Accepts the label, the API value or any
   * spacing/punctuation variant ("Circle Border", "circleborder", "circle-border", "circle_border").
   *
   * @param {string}  value            - Candidate shape value.
   * @param {string}  fallback         - Fallback shape.
   * @param {boolean} [allowSpecial]   - Also accept Auto, Auto Border and Keep (Aura 1 only).
   * @returns {string} A display label from AURA_SHAPES (or AURA1_SPECIAL_SHAPES).
   */
  function normalizeShape(value, fallback, allowSpecial = true) {
    const squash = (v) =>
      String(v ?? '')
        .toLowerCase()
        .replace(/[^a-z]/g, '');
    const wanted = squash(value);
    if (!wanted) return fallback;
    const labels = allowSpecial ? [...AURA1_SPECIAL_SHAPES, ...Object.keys(AURA_SHAPES)] : Object.keys(AURA_SHAPES);
    return labels.find((label) => squash(label) === wanted) || fallback;
  }
  /**
   * Resolves the configured Aura 1 shape for a token into a Roll20 `aura1_options` value.
   * Auto / Auto Border look at the token's page grid (`hex` or `hexr` → hex shapes). Roll20 draws
   * hex auras in whole grid cells, so a radius under one cell (e.g. the default 0.35) would show
   * almost nothing; Auto then uses the circle shapes instead.
   *
   * @param {object} obj - Roll20 token graphic object.
   * @returns {string|null} API shape value, or null when the shape should be left alone (Keep).
   */
  function resolveAura1Shape(obj) {
    const label = normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape);
    if (label === 'Keep') return null;
    if (label === 'Auto' || label === 'Auto Border') {
      const page = getObj('page', obj.get('_pageid'));
      const gridType = String(page?.get('grid_type') || '').toLowerCase();
      const cellUnits = (Number(page?.get('scale_number')) || 5) * (Number(page?.get('snapping_increment')) || 1);
      const fillsACell = Number(state.HealthColors.AuraSize) >= cellUnits;
      const base = gridType.startsWith('hex') && fillsACell ? 'hex' : 'circle';
      return label === 'Auto Border' ? `${base}border` : base;
    }
    return AURA_SHAPES[label] || 'circle';
  }
  /**
   * Applies the configured Aura 1 opacity to a `#rrggbb` colour by appending a two-digit
   * alpha channel (Roll20 accepts `#rrggbbaa` for auras). 100% returns the colour unchanged.
   *
   * @param {string} hex - Colour in `#rrggbb` form.
   * @returns {string} `#rrggbb` or `#rrggbbaa`.
   */
  function withAuraOpacity(hex) {
    const pct = normalizePercent(state.HealthColors.auraOpacity, 100);
    if (pct >= 100 || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const alpha = Math.round((pct / 100) * 255)
      .toString(16)
      .padStart(2, '0');
    return `${hex}${alpha}`;
  }

  /**
   * Hard-clears all health-indicator visual settings (aura/tint).
   * Used for dead tokens or when the script/aura is disabled for a type.
   *
   * @param {object} obj - Roll20 token graphic object.
   */
  function clearAuras(obj) {
    const changes = { tint_color: 'transparent' };
    if (!state.HealthColors.auraTint) {
      changes.aura1_color = 'transparent';
      changes.aura1_radius = 0;
    }
    obj.set(changes);
  }
  /**
   * Applies a health color to a token via aura or tint depending on configuration.
   * When in tint mode, sets tint_color. When in aura mode, sets the Aura 1 radius, colour
   * (with the configured opacity), shape (unless Keep) and player-edit lock.
   * Roll20 measures aura1_radius from the token edge, so sizeSet maps directly.
   *
   * @param {object} obj         - Roll20 token object.
   * @param {number} sizeSet     - Page units the ring extends beyond the token edge (e.g. 0.35).
   * @param {string} markerColor - Hex color string derived from health percentage.
   */
  function tokenSet(obj, sizeSet, markerColor) {
    const s = state.HealthColors;
    if (s.auraTint) {
      obj.set({ tint_color: markerColor });
      return;
    }
    const changes = {
      tint_color: 'transparent',
      aura1_radius: sizeSet,
      aura1_color: withAuraOpacity(markerColor),
      showplayers_aura1: true,
      playersedit_aura1: s.auraLockPlayers !== true,
    };
    const shape = resolveAura1Shape(obj);
    if (shape) changes.aura1_options = shape;
    obj.set(changes);
  }
  /**
   * Hands Aura 1 back to the GM when the script stops managing it (switching to tint mode):
   * clears the ring, restores Roll20's default circle shape (unless Shape is Keep) and lets
   * controlling players edit it again.
   *
   * @param {object} obj - Roll20 token graphic object.
   */
  function releaseAura1(obj) {
    const changes = { aura1_color: 'transparent', aura1_radius: 0, playersedit_aura1: true };
    if (normalizeShape(state.HealthColors.Aura1Shape, DEFAULTS.Aura1Shape) !== 'Keep') {
      changes.aura1_options = 'circle';
    }
    obj.set(changes);
  }
  /**
   * Sets token name-visibility flags for the GM and players.
   * 'Yes' → true, 'No' → false, 'Off' → leave unchanged.
   *
   * @param {string} gm  - GM name-display setting: 'Yes', 'No', or 'Off'.
   * @param {string} pc  - Player name-display setting: 'Yes', 'No', or 'Off'.
   * @param {object} obj - Roll20 token object.
   */
  function setShowNames(gm, pc, obj) {
    if (gm !== 'Off' && gm !== '') obj.set({ showname: gm === 'Yes' });
    if (pc !== 'Off' && pc !== '') obj.set({ showplayers_name: pc === 'Yes' });
  }

  /**
   * Handles the visual transition when switching between aura and tint modes.
   * Processes every token in a single drain queue pass: when switching to tint mode
   * it releases aura1 on each token (see releaseAura1) before re-evaluating health, ensuring no stale
   * HC-set aura rings remain. When switching to aura mode it re-evaluates health
   * directly so tokenSet clears the tint and applies the aura ring in one step.
   *
   * @param {boolean} toTint - True when switching into tint mode, false when switching out.
   */
  function modeSwitch(toTint) {
    const workQueue = findObjs({
      type: 'graphic',
      subtype: 'token',
      layer: 'objects',
    });
    const drainQueue = () => {
      const token = workQueue.shift();
      if (!token) return;
      if (toTint) releaseAura1(token);
      const prev = deepClone(token);
      handleToken(token, prev, 'YES');
      setTimeout(drainQueue, 0);
    };
    drainQueue();
  }
  /**
   * Forces a re-evaluation of every token on the objects layer,
   * processing them one at a time via a setTimeout drain queue to avoid
   * blocking the Roll20 sandbox event loop.
   */
  function menuForceUpdate() {
    const workQueue = findObjs({
      type: 'graphic',
      subtype: 'token',
      layer: 'objects',
    });
    gmLine(rich('refresh.start', { count: workQueue.length }));
    const drainQueue = () => {
      const token = workQueue.shift();
      if (token) {
        const prev = deepClone(token);
        handleToken(token, prev, 'YES');
        setTimeout(drainQueue, 0);
      } else {
        gmLine(rich('refresh.done'));
      }
    };
    drainQueue();
  }
  /**
   * Forces a health-color update on all currently selected tokens.
   * Whispers the list of updated token names to the GM.
   *
   * @param {object} msg - Roll20 chat message object with a populated `selected` array.
   */
  function manUpdate(msg) {
    const tokens = (msg.selected || [])
      .filter((sel) => sel._type === 'graphic')
      .map((sel) => getObj('graphic', sel._id))
      .filter(Boolean);
    if (tokens.length === 0) {
      gmLine(rich('refresh.selectFirst'));
      return;
    }
    const names = tokens.map((token) => {
      handleToken(token, deepClone(token), 'YES');
      return escapeForChat(token.get('name') || tr('common.unnamedToken'));
    });
    gmWhisper(`${rich('refresh.updated', { count: names.length })}<br>${names.join('<br>')}`);
  }

  /**
   * One-Click `useroptions` → state normalizers, keyed by DEFAULTS key (the option `name`
   * in script.json is the same key). Each takes (rawValue, currentSetting) and returns
   * the value to store, so invalid input keeps the current setting.
   */
  const ONE_CLICK_NORMALIZERS = {
    auraColorOn: parseBooleanOption,
    auraBar: normalizeBarKey,
    auraTint: parseBooleanOption,
    auraPercPC: normalizePercent,
    auraPerc: normalizePercent,
    PCAura: parseBooleanOption,
    NPCAura: parseBooleanOption,
    auraDeadPC: parseBooleanOption,
    auraDead: parseBooleanOption,
    GM_PCNames: normalizeYesNoOff,
    PCNames: normalizeYesNoOff,
    GM_NPCNames: normalizeYesNoOff,
    NPCNames: normalizeYesNoOff,
    AuraSize: normalizePositiveNumber,
    Aura1Shape: normalizeShape,
    auraOpacity: (value, current) => {
      const pct = normalizePercent(value, current);
      return pct >= 1 ? pct : current;
    },
    auraLockPlayers: parseBooleanOption,
    Aura1Color: normalizeHex6,
    Aura2Size: normalizePositiveNumber,
    Aura2Shape: (value, current) => normalizeShape(value, current, false),
    Aura2Color: normalizeHex6,
    OneOff: parseBooleanOption,
    FX: parseBooleanOption,
    HealFX: (value, current) => normalizeFxSetting(value, current, 'heal', DEFAULTS.HealFX),
    HurtFX: (value, current) => normalizeFxSetting(value, current, 'hurt', DEFAULTS.HurtFX),
    auraDeadFX: normalizeTrackName,
    colorPalette: normalizePalette,
    deathSavesOn: parseBooleanOption,
    dsSuccessAttr: normalizeAttrName,
    dsFailureAttr: normalizeAttrName,
    dsDyingMarker: normalizeMarkerName,
    dsStableMarker: normalizeMarkerName,
    language: (value, current) => normalizeLocale(value) || current,
    showReadyMessage: parseBooleanOption,
  };
  /**
   * Returns this script's One-Click options branch from Roll20's `globalconfig`, or null.
   * Roll20 keys the branch by the script.json name (lower-cased, punctuation varies), so the
   * lookup accepts any key that normalizes to a name ending in "healthcolors".
   *
   * @returns {object|null} The options object (includes `lastsaved`), or null when absent.
   */
  function getOneClickOptions() {
    if (typeof globalconfig !== 'object' || globalconfig === null) return null;
    const normalizeKey = (key) =>
      String(key)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
    const key = Object.keys(globalconfig).find((k) => normalizeKey(k).endsWith('healthcolors'));
    const branch = key ? globalconfig[key] : null;
    return branch && typeof branch === 'object' ? branch : null;
  }
  /**
   * Applies One-Click install options to state when they are newer than the last applied
   * set (`globalconfig.<script>.lastsaved` vs `state.HealthColors.globalconfigCache.lastsaved`),
   * so in-game `!aura` changes survive restarts until the GM saves the One-Click dialog again.
   * Blank option values are ignored. Whispers the GM a summary of what changed and refreshes
   * tokens so the new settings take effect immediately.
   *
   * @returns {boolean} True when options were applied.
   */
  function applyOneClickOptions() {
    const s = state.HealthColors;
    if (!s.globalconfigCache || typeof s.globalconfigCache !== 'object') s.globalconfigCache = { lastsaved: 0 };
    const options = getOneClickOptions();
    if (!options) return false;
    const lastsaved = Number(options.lastsaved) || 0;
    if (lastsaved <= (Number(s.globalconfigCache.lastsaved) || 0)) return false;

    log(`${SCRIPT_NAME}: applying One-Click options saved ${new Date(lastsaved * 1000).toISOString()}`);
    const changed = [];
    Object.keys(ONE_CLICK_NORMALIZERS).forEach((key) => {
      const raw = options[key];
      if (raw === undefined || raw === null) return;
      // Roll20 sends an unticked checkbox as an empty string, so a blank boolean option means off;
      // other blank options are left alone.
      const isBoolean = ONE_CLICK_NORMALIZERS[key] === parseBooleanOption;
      if (typeof raw === 'string' && raw.trim() === '' && !isBoolean) return;
      const next = ONE_CLICK_NORMALIZERS[key](typeof raw === 'boolean' ? raw : String(raw), s[key]);
      if (next !== s[key]) {
        changed.push({ key, from: s[key], to: next });
        s[key] = next;
      }
    });
    s.globalconfigCache = { lastsaved };

    if (changed.length === 0) {
      gmLine(rich('oneClick.none'));
      return true;
    }
    const lines = changed.map(
      ({ key, from, to }) => `${key}: ${escapeForChat(String(from))} → <strong>${escapeForChat(String(to))}</strong>`,
    );
    gmWhisper(`${buildLine(rich('oneClick.applied'))}${lines.join('<br>')}`, tr('oneClick.title'));
    if (changed.some(({ key, to }) => key === 'deathSavesOn' && to === false)) clearAllDeathSaveMarkers();
    if (changed.some(({ key }) => key === 'auraTint')) {
      modeSwitch(s.auraTint);
    } else {
      menuForceUpdate();
    }
    return true;
  }

  /**
   * Migrates state from the interim HP-only "PC dying marker" build to Death Save
   * Integration: carries the prior enable flag / dying marker into the new keys and
   * removes the defunct `pcDying*` keys. Idempotent. (Missing `ds*` keys are filled
   * from DEFAULTS by the caller afterwards.)
   */
  function migrateDeathSaveState() {
    const s = state.HealthColors;
    if (!s) return;
    if (s.deathSavesOn === undefined && s.pcDyingOn !== undefined) s.deathSavesOn = !!s.pcDyingOn;
    if (s.dsDyingMarker === undefined && s.pcDyingMarker) s.dsDyingMarker = s.pcDyingMarker;
    delete s.pcDyingOn;
    delete s.pcDyingMarker;
  }
  /**
   * Before v2.4.0 the Aura 1 shape setting was display-only, so every existing game reports
   * the old default "Circle" without that ever having changed a token. On first load of
   * v2.4.0 an untouched "Circle" becomes "Keep" so upgrading does not reshape auras GMs set
   * by hand; any other stored shape (a deliberate choice) is kept and now applied.
   */
  function migrateAuraShapeState() {
    const s = state.HealthColors;
    if (!s || s.auraShapeApplied) return;
    if (s.Aura1Shape === 'Circle') s.Aura1Shape = 'Keep';
    if (s.Aura1Shape !== undefined) s.Aura1Shape = normalizeShape(s.Aura1Shape, DEFAULTS.Aura1Shape);
    if (s.Aura2Shape !== undefined) s.Aura2Shape = normalizeShape(s.Aura2Shape, DEFAULTS.Aura2Shape, false);
    s.auraShapeApplied = true;
  }
  /**
   * Initializes or migrates persisted state, applies all default values, applies any
   * newer One-Click install options, registers the TokenMod/SmartAoE observers if available, and
   * creates the default Hurt/Heal FX objects if they do not already exist in the campaign.
   * Safe to call multiple times (e.g. after a state reset).
   */
  function checkInstall() {
    log(`-=> ${SCRIPT_NAME} v${VERSION} [Updated: ${UPDATED}] <=- Mod Script Sandbox ${describeSandbox()}`);
    if (state?.HealthColors?.schemaVersion !== SCHEMA_VERSION) {
      log(`<${SCRIPT_NAME} Updating Schema to v${SCHEMA_VERSION}>`);
      state.HealthColors = { schemaVersion: SCHEMA_VERSION, version: VERSION };
    }
    migrateDeathSaveState();
    migrateAuraShapeState();
    Object.keys(DEFAULTS).forEach((key) => {
      if (state.HealthColors[key] === undefined) state.HealthColors[key] = DEFAULTS[key];
    });
    state.HealthColors.colorPalette = normalizePalette(state.HealthColors.colorPalette, DEFAULTS.colorPalette);
    applyOneClickOptions();
    registerTokenObservers();
    const fxHurt = findObjs({ _type: 'custfx', name: '-DefaultHurt' }, { caseInsensitive: true })[0];
    const fxHeal = findObjs({ _type: 'custfx', name: '-DefaultHeal' }, { caseInsensitive: true })[0];
    if (!fxHurt) {
      gmLine(rich('install.creatingHurt'));
      createObj('custfx', {
        name: '-DefaultHurt',
        definition: DEFAULT_HURT_FX,
      });
    }
    if (!fxHeal) {
      gmLine(rich('install.creatingHeal'));
      createObj('custfx', {
        name: '-DefaultHeal',
        definition: DEFAULT_HEAL_FX,
      });
    }
    syncDefaultFxObjects();
  }
  /**
   * Resets all persisted HealthColors settings back to DEFAULTS.
   * Keeps schema/version metadata aligned to current script constants. Also drops the
   * One-Click cache, so the following checkInstall re-applies the install-time options.
   */
  function resetAllSettingsToDefaults() {
    const notices = state.HealthColors?.notices;
    state.HealthColors = {
      schemaVersion: SCHEMA_VERSION,
      version: VERSION,
      ...DEFAULTS,
      ...(notices ? { notices } : {}),
    };
  }
  /**
   * Restores all state defaults, rebuilds default FX objects, and force-syncs tokens.
   */
  function runResetAllFlow() {
    resetAllSettingsToDefaults();
    gmLine(rich('install.resetAll'));
    resetDefaultFxObjects();
    menuForceUpdate();
  }

  /**
   * Reads a prior token value from either a plain snapshot object or a Roll20 object.
   * Supports external scripts that pass JSON-cloned snapshots (no .get method).
   *
   * @param {object} prev - Previous token snapshot.
   * @param {string} key  - Property key to read (e.g. 'bar1_value').
   * @returns {string|number|undefined} Raw previous value when available.
   */
  function getPrevBarValue(prev, key) {
    if (!prev) return undefined;
    if (Object.hasOwn(prev, key)) return prev[key];
    if (typeof prev.get === 'function') return prev.get(key);
    return undefined;
  }
  /**
   * Reports whether the health bar's max, its attribute link, or the token's character
   * changed in this event. Any of these can turn a token that was previously skipped
   * (empty max, no character) into one that should be coloured, without the bar's
   * current value moving at all — e.g. the 5e Shaped sheet computes HP max from the
   * sheet after the token is placed, or the GM links the bar in token settings.
   *
   * @param {object} obj     - Roll20 token graphic object.
   * @param {object} prev    - Previous token snapshot.
   * @param {string} barUsed - Configured health bar property name (e.g. 'bar1').
   * @returns {boolean} True when max, link, or represents differs from the snapshot.
   */
  function barLinkageChanged(obj, prev, barUsed) {
    return [`${barUsed}_max`, `${barUsed}_link`, 'represents'].some(
      (key) => String(getPrevBarValue(prev, key) ?? '') !== String(obj.get(key) ?? ''),
    );
  }
  /**
   * Reads the configured health bar from a token and its previous snapshot,
   * validates all three values are numeric, and returns a health data object.
   * Returns null if any value is missing or non-numeric.
   *
   * @param {object} obj  - Roll20 token graphic object.
   * @param {object} prev - Snapshot of the token's previous attribute values.
   * @returns {{ maxValue: number, curValue: number, prevValue: number,
   *             hasPrevValue: boolean, percReal: number, markerColor: string }|null}
   */
  function getBarHealth(obj, prev) {
    const barUsed = state.HealthColors.auraBar;
    if (obj.get(`${barUsed}_max`) === '' && obj.get(`${barUsed}_value`) === '') return null;
    const maxValue = Number.parseInt(obj.get(`${barUsed}_max`), 10);
    const curValue = Number.parseInt(obj.get(`${barUsed}_value`), 10);
    const prevRawValue = getPrevBarValue(prev, `${barUsed}_value`);
    const prevValue = Number.parseInt(prevRawValue, 10);
    const hasPrevValue = !Number.isNaN(prevValue);
    if (Number.isNaN(maxValue) || Number.isNaN(curValue)) return null;
    // The colour uses the real percentage, so above max HP (temporary HP) it is blue; the
    // show-at-or-below threshold compares the percentage capped at 100, as 1.7.1 did.
    const percent = Math.max(0, Math.round((curValue / maxValue) * 100));
    const percReal = Math.min(percent, 100);
    const markerColor = percentToHex(percent);
    return { maxValue, curValue, prevValue, hasPrevValue, percReal, markerColor };
  }
  /**
   * Determines Player vs Monster and returns all type-specific config in one object.
   *
   * @param {object|undefined} oCharacter - Roll20 character object (may be undefined).
   * @returns {{ gm: string, pc: string, isTypeOn: boolean, percentOn: number,
   *             showDead: boolean, isPlayer: boolean }}
   */
  function resolveTypeConfig(oCharacter) {
    const isPlayer = !!(oCharacter && oCharacter.get('controlledby') !== '');
    if (isPlayer) {
      return {
        gm: state.HealthColors.GM_PCNames,
        pc: state.HealthColors.PCNames,
        isTypeOn: state.HealthColors.PCAura,
        percentOn: state.HealthColors.auraPercPC,
        showDead: state.HealthColors.auraDeadPC,
        isPlayer: true,
      };
    }
    return {
      gm: state.HealthColors.GM_NPCNames,
      pc: state.HealthColors.NPCNames,
      isTypeOn: state.HealthColors.NPCAura,
      percentOn: state.HealthColors.auraPerc,
      showDead: state.HealthColors.auraDead,
      isPlayer: false,
    };
  }
  /**
   * Manages the dead-status marker and plays a death sound when a token reaches 0 HP.
   * Extracted from applyAuraAndDead to reduce nesting depth.
   *
   * @param {object}        obj       - Roll20 token graphic object.
   * @param {number}        curValue  - Current bar value.
   * @param {number}        prevValue - Previous bar value.
   * @param {boolean}       hasPrevValue - Whether a valid previous bar value was provided.
   * @param {boolean}       [soundOnly]  - Play the death sound but add no marker (SmartAoE already marked it).
   */
  function applyDeadStatus(obj, curValue, prevValue, hasPrevValue, soundOnly = false) {
    if (curValue > 0) {
      obj.set('status_dead', false);
      return;
    }
    const deadSfx = state.HealthColors.auraDeadFX;
    if (deadSfx !== 'None' && hasPrevValue && curValue !== prevValue) playDeath(deadSfx);
    if (!soundOnly) obj.set('status_dead', true);
  }
  /**
   * Death Save Integration marker handling driven by HP (PC-only).
   * This HP-path manages the baseline:
   *
   *  - HP > 0                       → clear dying/stable/dead (alive again).
   *  - HP <= 0 and no marker yet    → fresh down: set the dying marker and prompt to sync.
   *  - HP <= 0 and a marker present → leave it (so a token move / forced refresh, or an
   *                                   already-synced stable/dead PC, isn't reset to dying).
   *
   * This deliberately does NOT depend on the previous HP value: on the D&D 2024 (linked-
   * attribute) sheet, `change:graphic`'s `prev` is unreliable when a PC drops to 0, so a
   * "prev > 0" check would miss the transition. Checking for an existing marker instead
   * makes adding the dying marker as robust as clearing it.
   *
   * @param {object}  obj      - Roll20 token graphic object.
   * @param {number}  curValue - Current bar value.
   * @param {boolean} isPlayer - Whether the token represents a player character.
   * @returns {boolean} True when this handling owned the marker state.
   */
  function applyDeathSaveStatus(obj, curValue, isPlayer) {
    const s = state.HealthColors;
    if (!deathSavesActive(s) || !isPlayer) return false;

    if (curValue > 0) {
      obj.set(buildDeathSaveMarkerPatch(false, false, false));
      return true;
    }
    if (!s.dsDyingMarker && !s.dsStableMarker) return true;
    const hasDying = s.dsDyingMarker ? obj.get(`status_${s.dsDyingMarker}`) : false;
    const hasStable = s.dsStableMarker ? obj.get(`status_${s.dsStableMarker}`) : false;
    const hasMarker = hasDying || hasStable || obj.get('status_dead');
    if (!hasMarker) {
      obj.set(buildDeathSaveMarkerPatch(true, false, false));
    }
    return true;
  }
  /**
   * Sets the 0 HP markers this event calls for: none when DeathTracker (or nobody) handles
   * them (the death sound still plays), only the sound when a SmartAoE 0 HP marker is on the
   * token, and otherwise the Death Save Integration markers for PCs or the dead marker.
   *
   * @param {object} obj        - Roll20 token graphic object.
   * @param {object} typeConfig - Config returned by resolveTypeConfig.
   * @param {object} health     - Health data returned by getBarHealth.
   */
  function applyZeroHpMarkers(obj, typeConfig, health) {
    const { curValue, prevValue, hasPrevValue } = health;
    const { showDead, isPlayer } = typeConfig;
    if (!ownsArea('deathSaves')) {
      // DeathTracker (or nobody) sets the 0 HP markers: HealthColors only plays its death sound.
      if (showDead && curValue <= 0) applyDeadStatus(obj, curValue, prevValue, hasPrevValue, true);
      return;
    }
    // SmartAoE added its own 0 HP marker: let that stand and add no HealthColors marker.
    const smartAoeMarker = curValue <= 0 ? getSmartAoeZeroHpMarkerOn(obj) : null;
    if (smartAoeMarker) {
      const deathSaveActive = deathSavesActive() && isPlayer;
      if (!deathSaveActive && showDead) applyDeadStatus(obj, curValue, prevValue, hasPrevValue, true);
      return;
    }
    // Death Save Integration (PC-only) owns the dying/stable/dead markers when enabled.
    const deathSaveHandled = applyDeathSaveStatus(obj, curValue, isPlayer);
    if (!deathSaveHandled && showDead) applyDeadStatus(obj, curValue, prevValue, hasPrevValue);
  }

  /**
   * Returns true when the health colour should show at this percentage: always at 0 HP or
   * below, never when the threshold is 0, otherwise at or below the threshold.
   *
   * @param {number} curValue  - Current bar value.
   * @param {number} percReal  - Health percentage, capped at 100.
   * @param {number} percentOn - Show-at-or-below threshold for this token type.
   * @returns {boolean} Whether to colour the token.
   */
  function shouldShowColour(curValue, percReal, percentOn) {
    if (curValue <= 0) return true;
    return percentOn > 0 && percReal <= percentOn;
  }

  /**
   * Applies or removes the health aura/tint and manages the dead-status marker.
   *
   * @param {object}           obj        - Roll20 token graphic object.
   * @param {object|undefined} oCharacter - Roll20 character object.
   * @param {object}           typeConfig - Config returned by resolveTypeConfig.
   * @param {object}           health     - Health data returned by getBarHealth.
   */
  function applyAuraAndDead(obj, oCharacter, typeConfig, health) {
    const { curValue, percReal, markerColor } = health;
    applyZeroHpMarkers(obj, typeConfig, health);

    const useAura = oCharacter ? lookupUseColor(oCharacter) : undefined;
    if (typeConfig.isTypeOn && useAura !== 'NO' && ownsArea('colours')) {
      if (shouldShowColour(curValue, percReal, typeConfig.percentOn)) {
        tokenSet(obj, state.HealthColors.AuraSize, markerColor);
      } else {
        clearAuras(obj);
      }
      return;
    }
    // Not ours to colour: take off a colour HealthColors put on earlier, and nothing else.
    const useTint = state.HealthColors.auraTint;
    const colorType = useTint ? 'tint' : 'aura1';
    const appliedColor = useTint ? markerColor : withAuraOpacity(markerColor);
    if (String(obj.get(`${colorType}_color`) || '').toLowerCase() === appliedColor.toLowerCase()) {
      clearAuras(obj);
    }
  }
  /**
   * Core token handler — called on token change, token add, and forced updates.
   * Delegates to specialized helpers for health reading, type resolution,
   * aura management, and FX spawning.
   * Clears aura/tint when the selected health bar has no max value.
   *
   * @param {object} obj      - The Roll20 token graphic object.
   * @param {object} prev     - Snapshot of the token's previous attribute values.
   * @param {string} [update] - Pass 'YES' to indicate a forced refresh (suppresses FX).
   */
  function handleToken(obj, prev = {}, update = undefined) {
    prev = prev || {};
    if (state.HealthColors === undefined) {
      log(`${SCRIPT_NAME} ${VERSION}: state missing, reverting to defaults`);
      checkInstall();
    }
    if (state.HealthColors.auraColorOn !== true || obj.get('layer') !== 'objects') return;
    if (obj.get('represents') === '' && state.HealthColors.OneOff !== true) return;
    const barUsed = state.HealthColors.auraBar;
    if (obj.get(`${barUsed}_max`) === '') {
      clearAuras(obj);
      return;
    }

    const health = getBarHealth(obj, prev);
    if (!health) return;

    const { maxValue, curValue, prevValue, hasPrevValue } = health;
    const sizeChanged = prev.width !== obj.get('width') || prev.height !== obj.get('height');
    const linkageChanged = barLinkageChanged(obj, prev, barUsed);
    // Saving token settings can overwrite an aura applied while the dialog was open.
    // Reconcile visual changes even when HP, size and bar linkage stayed the same.
    const indicatorKeys = state.HealthColors.auraTint
      ? ['tint_color']
      : ['aura1_radius', 'aura1_color', 'aura1_options', 'aura1_square', 'showplayers_aura1', 'tint_color'];
    const indicatorChanged = indicatorKeys.some(
      (key) => String(getPrevBarValue(prev, key) ?? '') !== String(obj.get(key) ?? ''),
    );

    // Only skip when nothing relevant changed. The `curValue > 0` clause means we never
    // skip while a token is at/below 0 HP: on linked-attribute sheets (D&D 2024) a drop
    // can arrive with prev === cur (unreliable prev), and we still need the death-save /
    // dead marker logic to run. Re-processing at 0 HP is idempotent and cheap.
    if (
      hasPrevValue &&
      curValue === prevValue &&
      curValue > 0 &&
      update !== 'YES' &&
      !sizeChanged &&
      !linkageChanged &&
      !indicatorChanged
    ) {
      return;
    }

    const oCharacter = getObj('character', obj.get('represents'));
    const typeConfig = resolveTypeConfig(oCharacter);

    if (deathSavesActive() && typeConfig.isPlayer && oCharacter) {
      ensureDeathSaveWatchForCharacter(oCharacter, state.HealthColors);
    }

    applyAuraAndDead(obj, oCharacter, typeConfig, health);
    setShowNames(typeConfig.gm, typeConfig.pc, obj);
    maybeSpawnFX(obj, oCharacter, curValue, prevValue, maxValue, update);
  }

  /**
   * Creates a cached attribute lookup function that auto-refreshes on attribute
   * change or destruction and re-triggers handleToken for affected tokens.
   * Creates the attribute with the default value if it does not exist yet.
   *
   * @param {string}   attribute          - The Roll20 attribute name to track (e.g. 'USECOLOR').
   * @param {object}   [options={}]        - Configuration options.
   * @param {string}   [options.default]   - Value to use when the attribute is missing or invalid.
   * @param {Function} [options.validation]- Predicate that returns true for valid values.
   * @returns {Function} Lookup function accepting a character object and returning the current value.
   */
  function makeSmartAttrCache(attribute, options = {}) {
    const cache = {};
    const defaultValue = options.default || 'YES';
    const validator = options.validation || (() => true);

    on('change:attribute', (attr) => {
      if (attr.get('name') !== attribute) return;
      if (!validator(attr.get('current'))) attr.set('current', defaultValue);
      cache[attr.get('characterid')] = attr.get('current');
      findObjs({ type: 'graphic' })
        .filter((o) => o.get('represents') === attr.get('characterid'))
        .forEach((obj) => {
          const prev = deepClone(obj);
          handleToken(obj, prev, 'YES');
        });
    });

    on('destroy:attribute', (attr) => {
      if (attr.get('name') === attribute) delete cache[attr.get('characterid')];
    });

    return function (character) {
      let attr =
        findObjs({ type: 'attribute', name: attribute, characterid: character.id }, { caseInsensitive: true })[0] ||
        createObj('attribute', {
          name: attribute,
          characterid: character.id,
          current: defaultValue,
        });

      if (!cache[character.id] || cache[character.id] !== attr.get('current')) {
        if (!validator(attr.get('current'))) attr.set('current', defaultValue);
        cache[character.id] = attr.get('current');
      }
      return cache[character.id];
    };
  }
  const lookupUseBlood = makeSmartAttrCache('USEBLOOD', {
    default: 'DEFAULT',
    validation: (o) => String(o || '').trim() !== '',
  });
  const lookupUseHeal = makeSmartAttrCache('USEHEAL', {
    default: 'DEFAULT',
    validation: (o) => String(o || '').trim() !== '',
  });
  const lookupUseColor = makeSmartAttrCache('USECOLOR', {
    default: 'YES',
    validation: (o) => /^(YES|NO)$/i.test(String(o || '').trim()),
  });

  /**
   * Returns true when the value is a Roll20 built-in effect name (`<type>-<colour>`).
   *
   * @param {string} value - Candidate value (case-insensitive).
   * @returns {boolean} True for a known built-in effect name.
   */
  function isBuiltinFxName(value) {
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
  function isFxOff(value) {
    return /^(OFF|NO)$/i.test(String(value ?? '').trim());
  }
  /**
   * Finds a campaign custom FX object by name (case-insensitive) or by object id.
   *
   * @param {string} nameOrId - Custom FX name or Roll20 object id.
   * @returns {object|undefined} The custfx object, or undefined when none matches.
   */
  function findCustomFx(nameOrId) {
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
  function classifyFxValue(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return null;
    if (isHex6(raw)) return { kind: 'colour', hex: raw.replace('#', '').toUpperCase() };
    if (isBuiltinFxName(raw)) return { kind: 'builtin', name: raw.toLowerCase() };
    const fxObj = findCustomFx(raw);
    if (fxObj) return { kind: 'custom', name: String(fxObj.get('name') || raw).trim(), fxObj };
    return null;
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
  function normalizeFxSetting(value, fallback, label, defaultValue) {
    const raw = String(value ?? '').trim();
    if (!raw) return fallback;
    if (raw.toUpperCase() === 'DEFAULT') return defaultValue;
    const choice = classifyFxValue(raw);
    if (!choice) {
      gmWarning(rich(label === 'heal' ? 'fx.unknownHeal' : 'fx.unknownHurt', { name: raw, current: fallback }));
      return fallback;
    }
    return choice.kind === 'colour' ? choice.hex : choice.name;
  }
  /**
   * Plays a jukebox track when a token dies.
   * Accepts a comma-separated list of track names; picks one at random.
   *
   * @param {string} trackname - Track name or comma-separated list of track names.
   */
  function playDeath(trackname) {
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
  function spawnFX(scale, hitSize, left, top, fx, pageId) {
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
  function getFxDefinition(fxObj) {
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
  function getDefaultFxColour(isHeal) {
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
  function applyFxColour(def, rgb) {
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
  function buildDefaultFxDefinition(isHeal, baseDef) {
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
  function syncDefaultFxObjects() {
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
  function resetDefaultFxObjects() {
    const existing = findObjs({ _type: 'custfx' }, { caseInsensitive: true }).filter((fx) =>
      /-Default(Hurt|Heal)/i.test(fx.get('name') || ''),
    );
    existing.forEach((fx) => fx.remove());
    gmLine(rich('fx.recreating'));
    checkInstall();
  }
  // Missing-FX warnings already whispered (keyed by source, character and name) so a bad
  // name is reported once per setting change rather than on every HP tick.
  const warnedMissingFx = new Set();
  /**
   * Logs, and whispers once, that a configured FX name could not be found, naming the
   * setting or character attribute to fix. The caller falls back to the default burst.
   *
   * @param {string}  fxName - The unresolved effect name.
   * @param {string}  source - 'heal' | 'hurt' (global setting) or 'USEHEAL' | 'USEBLOOD' (attribute).
   * @param {string}  label  - Character/token name for context ('' for the global setting).
   * @param {boolean} isHeal - True for a heal event.
   */
  function warnMissingFx(fxName, source, label, isHeal) {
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
  function defaultColourChoice(isHeal, hex) {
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
  function resolveFxChoices(isHeal, override, label) {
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
  function spawnFxChoice(choice, obj, isHeal, scale, hitSize) {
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
  function maybeSpawnFX(obj, oCharacter, curValue, prevValue, maxValue, update) {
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
  function whisperFxList() {
    const custom = (findObjs({ _type: 'custfx' }) || [])
      .slice()
      .sort((a, b) => String(a.get('name') || '').localeCompare(String(b.get('name') || '')));
    const rows = custom.map((fx) => {
      const name = escapeForChat(String(fx.get('name') || '').trim() || tr('common.unnamed'));
      const buttons =
        buildButton(rich('buttons.heal'), `!aura heal ${fx.id}`) +
        buildButton(rich('buttons.hurt'), `!aura hurt ${fx.id}`);
      return [buttons, `<strong>${name}</strong>`, `<span style="font-size:0.8em">${fx.id}</span>`];
    });
    const table = rows.length
      ? buildTable([tr('fx.list.colSet'), tr('fx.list.colName'), tr('fx.list.colId')], rows)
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

  /**
   * Returns true when a marker tag is present in this campaign's marker list. Used to
   * warn the GM when they configure a marker (like a bare `unconscious`) that won't show.
   *
   * @param {string} tag - Bare marker tag (no `status_` prefix).
   * @returns {boolean} True when the marker exists in this game.
   */
  function markerTagExists(tag) {
    if (!tag) return false;
    const lower = tag.toLowerCase();
    let custom = [];
    try {
      custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
    } catch (err) {
      log(`${SCRIPT_NAME}: failed to parse token markers in markerTagExists: ${String(err)}`);
      custom = [];
    }
    // Match the TAG only (not the display name): a marker renders via `status_<tag>`,
    // so a bare name like `unconscious` whose real tag is `Unconscious::9912` is invalid.
    return custom.some((m) => String(m.tag) === tag || String(m.tag).toLowerCase() === lower);
  }
  /**
   * Builds the confirmation (or warning) for a marker setting: confirms the value, or warns
   * that it will not show and points to `!aura deathsaves markers` for the real tag.
   *
   * @param {'dying'|'stable'} kind - Which marker.
   * @param {string} tag - The configured marker tag ('' when turned off).
   * @returns {{html: string, ok: boolean}} Message HTML and whether it is fine.
   */
  function describeMarkerSetting(kind, tag) {
    if (!tag) return { html: rich(`deathSaves.${kind}Disabled`), ok: true };
    if (markerTagExists(tag)) return { html: rich(`deathSaves.${kind}Set`, { tag }), ok: true };
    return { html: rich(`deathSaves.${kind}SetMissing`, { tag }), ok: false };
  }
  /**
   * Whispers the GM the campaign's status-marker tags so they can pick the exact value for
   * `!aura deathsaves dyingmarker/stablemarker`. Custom and library markers (such as the D&D
   * condition markers, including "Unconscious") have tags like `name::id`, which is what
   * must be used; this lists each marker's picture, Set buttons and tag.
   */
  function whisperMarkerList() {
    let custom = [];
    try {
      custom = JSON.parse((typeof Campaign === 'function' && Campaign().get('token_markers')) || '[]');
    } catch (err) {
      log(`${SCRIPT_NAME}: failed to parse token markers in whisperMarkerList: ${String(err)}`);
      custom = [];
    }
    const rows = custom
      .slice()
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
      .map((m) => {
        const name = escapeForChat(m.name || tr('common.unnamed'));
        const tag = String(m.tag || m.name || '');
        const safeUrl = escapeForChat(m.url || '');
        const picture = safeUrl
          ? `<img src="${safeUrl}" alt="${name}" title="${name}" style="width:18px;height:18px;vertical-align:middle;border-radius:2px;background:#fff">`
          : rich('deathSaves.markers.noImage');
        const buttons =
          buildButton(rich('buttons.dying'), `!aura deathsaves dyingmarker ${tag}`) +
          buildButton(rich('buttons.stable'), `!aura deathsaves stablemarker ${tag}`);
        return [picture, buttons, `<strong>${escapeForChat(tag || '-')}</strong>`];
      });
    const body = rows.length
      ? buildTable(
          [tr('deathSaves.markers.colMarker'), tr('deathSaves.markers.colButtons'), tr('deathSaves.markers.colTag')],
          rows,
        )
      : buildNote(rich('deathSaves.markers.empty'));
    gmWhisper(`${buildLine(rich('deathSaves.markers.intro'))}${body}`, tr('deathSaves.markers.title'));
  }

  /**
   * Clears the configured dying/stable markers from all objects-layer tokens.
   * Called when the feature is disabled or a marker is reconfigured.
   */
  function clearAllDeathSaveMarkers() {
    findObjs({ type: 'graphic', subtype: 'token', layer: 'objects' }).forEach((t) =>
      t.set(buildDeathSaveMarkerPatch(false, false, false)),
    );
  }
  /**
   * Builds a token patch for death-save marker channels, skipping channels whose
   * marker tag is intentionally blank (disabled).
   *
   * @param {boolean} dyingOn  - Whether dying marker should be on.
   * @param {boolean} stableOn - Whether stable marker should be on.
   * @param {boolean} deadOn   - Whether status_dead should be on.
   * @returns {object} token.set-compatible patch.
   */
  function buildDeathSaveMarkerPatch(dyingOn, stableOn, deadOn) {
    const s = state.HealthColors;
    const patch = { status_dead: !!deadOn };
    if (s.dsDyingMarker) patch[`status_${s.dsDyingMarker}`] = !!dyingOn;
    if (s.dsStableMarker) patch[`status_${s.dsStableMarker}`] = !!stableOn;
    return patch;
  }
  /**
   * Enables/disables Death Save Integration and refreshes tokens. On disable, lingering
   * dying/stable markers are cleared.
   *
   * @param {boolean} enable - Desired state.
   */
  function setDeathSaves(enable) {
    const s = state.HealthColors;
    s.deathSavesOn = enable;
    if (enable) {
      gmLine(rich('deathSaves.enabled'));
      // Flag a dying or stable marker that will not show (such as a bare 'unconscious').
      [
        ['markerMissingDying', s.dsDyingMarker],
        ['markerMissingStable', s.dsStableMarker],
      ].forEach(([key, tag]) => {
        if (tag && !markerTagExists(tag)) gmWarning(rich(`deathSaves.${key}`, { tag }));
      });
    } else {
      clearAllDeathSaveMarkers();
      gmLine(rich('deathSaves.disabled'));
    }
    menuForceUpdate();
  }
  /**
   * Tells the GM a marker setting changed, with a warning when the marker is not in this game.
   *
   * @param {'dying'|'stable'} kind - Which marker.
   * @param {string} tag - The new tag ('' when turned off).
   */
  function reportMarkerSetting(kind, tag) {
    const { html, ok } = describeMarkerSetting(kind, tag);
    if (ok) gmLine(html);
    else gmWarning(html);
  }
  /**
   * Applies the dying/stable/dead marker to a token from synced save counts.
   * Above 0 HP all death markers are cleared. Otherwise: 3+ failures → dead (Red X,
   * plays the death sound once on entering dead); 3+ successes → stable; else dying.
   * When the token carries a SmartAoE 0 HP marker, that marker stands in for dying (no dying
   * marker is added) and is left in place.
   *
   * @param {object} token - Roll20 token graphic object.
   * @param {number} succ  - Number of recorded successes.
   * @param {number} fail  - Number of recorded failures.
   * @returns {string} The resulting state label ('alive' | 'dead' | 'stable' | 'dying').
   */
  function applyDeathSaveMarker(token, succ, fail) {
    const s = state.HealthColors;
    const cur = Number.parseInt(token.get(`${s.auraBar}_value`), 10);
    if (Number.isFinite(cur) && cur > 0) {
      token.set(buildDeathSaveMarkerPatch(false, false, false));
      return 'alive';
    }
    // A SmartAoE 0 HP marker stands in for "dying", and is never removed by HealthColors.
    const smartAoeMarker = getSmartAoeZeroHpMarkerOn(token);
    const patch = (dyingOn, stableOn, deadOn) => {
      const changes = buildDeathSaveMarkerPatch(dyingOn && !smartAoeMarker, stableOn, deadOn);
      if (smartAoeMarker) delete changes[`status_${smartAoeMarker}`];
      return changes;
    };
    if (fail >= 3) {
      if (s.auraDeadFX !== 'None' && !token.get('status_dead')) playDeath(s.auraDeadFX);
      token.set(patch(false, false, true));
      return 'dead';
    }
    if (succ >= 3) {
      token.set(patch(false, true, false));
      return 'stable';
    }
    token.set(patch(true, false, false));
    return 'dying';
  }
  /**
   * Forces an immediate death-save marker resync for selected tokens.
   * Useful after imports, sheet migrations, or when external updates did not
   * emit a legacy `change:attribute` event.
   *
   * @param {object} msg - Roll20 chat message with a populated `selected` array.
   */
  function syncDeathSavesNow(msg) {
    const s = state.HealthColors;
    if (!s.deathSavesOn) {
      gmLine(rich('deathSaves.isOff'));
      return;
    }
    if (!ownsArea('deathSaves')) {
      gmLine(rich('deathSaves.handledBy', { owner: describeOwner('deathSaves') }));
      return;
    }

    const selected = msg.selected || [];
    if (!selected.length) {
      gmLine(rich('deathSaves.selectForSync'));
      return;
    }

    const seen = {};
    let synced = 0;
    let skippedNpc = 0;
    let skippedNoCharacter = 0;

    for (const sel of selected) {
      const token = getObj('graphic', sel._id);
      if (!token) continue;

      const characterId = token.get('represents');
      if (!characterId) {
        skippedNoCharacter += 1;
        continue;
      }
      if (seen[characterId]) continue;
      seen[characterId] = true;

      const character = getObj('character', characterId);
      if (!character) {
        skippedNoCharacter += 1;
        continue;
      }

      const isPlayer = String(character.get('controlledby') || '') !== '';
      if (!isPlayer) {
        skippedNpc += 1;
        continue;
      }

      ensureDeathSaveWatchForCharacter(character, s);
      syncDeathSaveMarkersForCharacter(characterId, s);
      synced += 1;
    }

    gmLine(rich('deathSaves.syncQueued', { synced, npcs: skippedNpc, unlinked: skippedNoCharacter }));
  }
  /**
   * Builds resolved success/failure counts from a character's watch snapshot.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {object} s           - HealthColors state object.
   * @param {object} [snapshotOverride] - Optional pre-resolved watch snapshot map.
   * @returns {{succ:number, fail:number}} Parsed death-save counters.
   */
  function getDeathSaveCountsFromSnapshot(characterId, s, snapshotOverride) {
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    const snapshot =
      snapshotOverride || s.dsAttrWatch?.[characterId] || collectDeathSaveWatchValues(characterId, watched);

    const valueFor = (name) => {
      const entry = resolveDeathSaveSnapshotEntry(snapshot, name);
      return entry.exists ? String(entry.value ?? '') : '';
    };

    const succRaw = parseAttrList(s.dsSuccessAttr)
      .map((name) => valueFor(name))
      .join(',');
    const failRaw = parseAttrList(s.dsFailureAttr)
      .map((name) => valueFor(name))
      .join(',');

    return {
      succ: countDeathSaves(succRaw),
      fail: countDeathSaves(failRaw),
    };
  }
  /**
   * Resolves whether a watched attribute belongs to success/failure tracking.
   *
   * @param {string} attrName - Lowercase attribute name.
   * @param {object} s        - HealthColors state object.
   * @returns {('success'|'failure'|null)} Attribute bucket kind.
   */
  function getDeathSaveAttrKind(attrName, s) {
    const lowered = String(attrName || '')
      .trim()
      .toLowerCase();
    if (!lowered) return null;
    if (
      parseAttrList(s.dsSuccessAttr)
        .map((n) => n.toLowerCase())
        .includes(lowered)
    ) {
      return 'success';
    }
    if (
      parseAttrList(s.dsFailureAttr)
        .map((n) => n.toLowerCase())
        .includes(lowered)
    ) {
      return 'failure';
    }
    return null;
  }
  /**
   * Applies current watched death-save counts to all objects-layer tokens for a character.
   *
   * @param {string} characterId                         - Roll20 character id.
   * @param {object} s                                   - HealthColors state object.
   * @param {{kind:('success'|'failure'|null),becameChecked:boolean}} [changeHint]
   *        Hint from the current watched-attribute event. When a new check is registered,
   *        this helps decide whether to show stable (new success) or dying (new failure)
   *        without relying solely on aggregate counts.
   */
  function syncDeathSaveMarkersForCharacter(characterId, s, changeHint) {
    if (!deathSavesActive(s)) return;

    const character = getObj('character', characterId);
    if (!character) return;

    const isPlayer = String(character.get('controlledby') || '') !== '';
    if (!isPlayer) return;

    const watched = getConfiguredDeathSaveWatchAttrs(s);
    collectDeathSaveWatchValuesWithFallback(character, watched, (resolvedSnapshot) => {
      if (!deathSavesActive()) return;
      if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) s.dsAttrWatch = {};
      s.dsAttrWatch[characterId] = resolvedSnapshot;

      const { succ, fail } = getDeathSaveCountsFromSnapshot(characterId, s, resolvedSnapshot);
      let desired = '';
      if (fail >= 3) desired = 'dead';
      else if (changeHint?.becameChecked && changeHint.kind === 'failure') desired = 'dying';
      else if (succ >= 3) desired = 'stable';
      else if (succ === 0 && fail === 0) desired = 'keep';
      else desired = 'dying';

      findObjs({ type: 'graphic', represents: characterId, layer: 'objects' }).forEach((token) => {
        const hp = Number.parseInt(token.get(`${s.auraBar}_value`), 10);

        if (desired === 'keep') {
          // A mass clear at 0 HP (e.g., sheet reset) should not force a state transition.
          // Keep whichever state marker is currently present for downed tokens.
          if (Number.isFinite(hp) && hp > 0) {
            applyDeathSaveMarker(token, 0, 0);
            return;
          }
          const hasDying = s.dsDyingMarker ? token.get(`status_${s.dsDyingMarker}`) : false;
          const hasStable = s.dsStableMarker ? token.get(`status_${s.dsStableMarker}`) : false;
          const hasDead = token.get('status_dead');
          if (!(hasDying || hasStable || hasDead)) applyDeathSaveMarker(token, 0, 1);
          return;
        }

        if (desired === 'dead') {
          applyDeathSaveMarker(token, 0, 3);
          return;
        }
        if (desired === 'stable') {
          applyDeathSaveMarker(token, 3, 0);
          return;
        }
        applyDeathSaveMarker(token, 0, 1);
      });
    });
  }
  /**
   * Routes the `!aura deathsaves ...` configuration subcommands (all GM-only):
   *   on | off | toggle      - enable/disable Death Save Integration
   *   success | failure <a>  - set the attribute name(s) (single or comma-separated list)
   *   dyingmarker | stablemarker - set the dying / stable status markers
   *   markers                - list the campaign's available status-marker tags
   *   attrs [filter]         - list the selected character's legacy attributes (debug)
   *   watch [status|reset|off] - status/arm/refresh/disable live watcher for ds attrs
   *   watchstatus            - alias for `watch status`
   *   sync                   - immediately resync selected PCs from configured ds fields
   *   debug                  - per-token diagnostic for the current selection
   *
   * @param {object}   msg   - Roll20 chat message object.
   * @param {string[]} parts - Whitespace-split message content.
   * @returns {boolean} True when the GM configuration menu should be re-shown afterwards.
   */
  function handleDeathSaves(msg, parts) {
    const s = state.HealthColors;
    const sub = (parts[2] || '').toLowerCase();
    const arg = parts.slice(3).join(' ').trim();

    switch (sub) {
      case 'on':
        setDeathSaves(true);
        break;
      case 'off':
        setDeathSaves(false);
        break;
      case 'toggle':
        setDeathSaves(!s.deathSavesOn);
        break;
      case 'success':
        s.dsSuccessAttr = normalizeAttrName(arg, s.dsSuccessAttr);
        resetDeathSaveFieldStatus();
        gmLine(rich('deathSaves.successSet', { fields: s.dsSuccessAttr }));
        break;
      case 'failure':
        s.dsFailureAttr = normalizeAttrName(arg, s.dsFailureAttr);
        resetDeathSaveFieldStatus();
        gmLine(rich('deathSaves.failureSet', { fields: s.dsFailureAttr }));
        break;
      case 'dyingmarker':
        clearAllDeathSaveMarkers();
        s.dsDyingMarker = normalizeMarkerName(arg, s.dsDyingMarker);
        reportMarkerSetting('dying', s.dsDyingMarker);
        menuForceUpdate();
        break;
      case 'stablemarker':
        clearAllDeathSaveMarkers();
        s.dsStableMarker = normalizeMarkerName(arg, s.dsStableMarker);
        reportMarkerSetting('stable', s.dsStableMarker);
        menuForceUpdate();
        break;
      case 'markers':
        whisperMarkerList();
        return false;
      case 'attrs':
        whisperCharacterAttrs(msg, arg);
        return false;
      case 'watch':
        watchDeathSaveAttrs(msg, arg);
        return false;
      case 'watchstatus':
        whisperDeathSaveWatchStatus();
        return false;
      case 'sync':
        // Manual resync is the escape hatch after a sheet change: drop learned
        // field-name knowledge so detection runs fresh.
        resetDeathSaveFieldStatus();
        syncDeathSavesNow(msg);
        return false;
      case 'debug':
        debugDeathSaves(msg);
        return false;
      default:
        gmLine(rich('deathSaves.usage'));
    }
    return true;
  }

  // The GM settings menu (`!aura`) and the read-only settings snapshot (`!aura settings`),
  // built from one panel so the two always show the same settings in the same layout.

  /** Extra CSS for a control that is off (red) and for one that is not in use (grey). */
  const OFF_STYLE = `background:${COLOR_OFF_BG};border-color:${COLOR_OFF_BORDER}`;
  const NEUTRAL_STYLE = 'background:#4a5562;border-color:#6b7682';

  /**
   * Builds a Roll20 query for a button: `?{Prompt|default}` or `?{Prompt|a|b|…}`.
   *
   * @param {string} promptKey - Key under prompts.*.
   * @param {string} options - What follows the prompt (a default or a list of choices).
   * @returns {string} Query text.
   */
  function query(promptKey, options) {
    return `?{${queryText(tr(`prompts.${promptKey}`))}|${options}}`;
  }

  /**
   * Makes the controls for one panel: chat buttons for the menu, read-only pills for the
   * public snapshot.
   *
   * @param {boolean} interactive - True for buttons.
   * @returns {object} Control builders.
   */
  function controlsFor(interactive) {
    const control = (labelHtml, command, style = '', title = '') =>
      interactive && command ? buildButton(labelHtml, command, style, title) : buildPill(labelHtml, style, title);
    const yesNo = (value) => rich(value ? 'common.yes' : 'common.no');
    return {
      control,
      toggle: (value, command) => control(yesNo(value), command, value ? '' : OFF_STYLE),
      nameplate: (value, command) => {
        const styles = { No: OFF_STYLE, Off: NEUTRAL_STYLE };
        const labels = { Yes: 'common.yes', No: 'common.no', Off: 'common.off' };
        return control(
          rich(labels[value] || 'common.off'),
          `${command} ?{${queryText(tr('prompts.setting'))}|${queryText(tr('common.yes'))},Yes|${queryText(tr('common.no'))},No|${queryText(tr('common.off'))},Off}`,
          styles[value] || '',
          tr('tips.names'),
        );
      },
      swatch: (hex) => `background:#${hex};color:#111;border-color:#555`,
    };
  }

  /**
   * Short label for a comma-separated list setting, e.g. "3 fields"; the full value goes in the tooltip.
   *
   * @param {string} list - Comma-separated names.
   * @returns {string} Summary label (HTML).
   */
  function listSummary(list) {
    const items = String(list || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    if (items.length === 0) return rich('common.none');
    return items.length === 1 ? escapeForChat(items[0]) : rich('common.fields', { count: items.length });
  }

  /**
   * The "Who handles what" section.
   *
   * @param {object} ui - Control builders.
   * @returns {string} HTML.
   */
  function ownersSection(ui) {
    const choices = `HealthColors|DeathTracker|${queryText(tr('common.off'))},off`;
    const row = (area, word, promptKey) =>
      buildRow(
        tr(`owners.areas.${area}`),
        ui.control(
          escapeForChat(describeOwner(area)),
          `!aura owner ${word} ${query(promptKey, choices)}`,
          ownsArea(area) ? '' : NEUTRAL_STYLE,
        ),
      );
    return [
      buildSectionLabel(tr('menu.sections.owners')),
      row('deathSaves', 'deathsaves', 'ownerDeathSaves'),
      row('colours', 'colours', 'ownerColours'),
      row('effects', 'effects', 'ownerEffects'),
      buildNote(rich(deathTrackerInstalled() ? 'menu.notes.ownersShared' : 'menu.notes.ownersAlone')),
    ].join('');
  }

  /**
   * The "General" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {string} HTML.
   */
  function generalSection(s, ui) {
    const languages = LOCALE_DEFINITIONS.map((def) => `${queryText(def.nativeName || def.name)},${def.code}`).join('|');
    const language = LOCALE_DEFINITIONS.find((def) => def.code === currentLocale());
    return [
      buildSectionLabel(tr('menu.sections.general')),
      buildRow(tr('menu.rows.enabled'), ui.toggle(s.auraColorOn, s.auraColorOn ? '!aura off' : '!aura on')),
      buildRow(
        tr('menu.rows.healthBar'),
        ui.control(escapeForChat(s.auraBar), `!aura bar ${query('healthBar', '1|2|3|4')}`),
      ),
      buildRow(
        tr('menu.rows.colourWith'),
        ui.control(rich(s.auraTint ? 'common.tint' : 'common.aura1'), '!aura tint', '', tr('tips.tint')),
      ),
      buildRow(
        tr('menu.rows.palette'),
        ui.control(escapeForChat(s.colorPalette), `!aura palette ${query('palette', 'default|colorblind')}`),
      ),
      buildRow(
        tr('menu.rows.showAtOrBelow'),
        ui.control(
          rich('menu.rows.percValue', { pc: s.auraPercPC, npc: s.auraPerc }),
          `!aura perc ${query('pcPercent', s.auraPercPC)} ${query('npcPercent', s.auraPerc)}`,
          '',
          tr('tips.perc'),
        ),
      ),
      buildRow(tr('menu.rows.oneOff'), ui.toggle(s.OneOff, '!aura oneoff')),
      buildRow(
        tr('menu.rows.language'),
        ui.control(
          escapeForChat(language?.nativeName || language?.name || currentLocale()),
          `!aura set language ${query('language', languages)}`,
        ),
      ),
      buildRow(
        tr('menu.rows.showReady'),
        ui.toggle(s.showReadyMessage, `!aura set showReadyMessage ${s.showReadyMessage ? 'off' : 'on'}`),
      ),
    ].join('');
  }

  /**
   * The "Tracking and markers" and "Nameplates" sections.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {string} HTML.
   */
  function trackingSections(s, ui) {
    const pair = (pcHtml, npcHtml) => `${pcHtml}${npcHtml}`;
    return [
      buildSectionLabel(tr('menu.sections.tracking')),
      buildRow(tr('menu.rows.trackPcNpc'), pair(ui.toggle(s.PCAura, '!aura pc'), ui.toggle(s.NPCAura, '!aura npc'))),
      buildRow(
        tr('menu.rows.deadPcNpc'),
        pair(ui.toggle(s.auraDeadPC, '!aura deadPC'), ui.toggle(s.auraDead, '!aura dead')),
      ),
      buildSectionLabel(tr('menu.sections.names')),
      buildNote(`${rich('menu.rows.pcs')} / ${rich('menu.rows.npcs')}`),
      buildRow(
        tr('menu.rows.gmSees'),
        pair(ui.nameplate(s.GM_PCNames, '!aura gmpc'), ui.nameplate(s.GM_NPCNames, '!aura gmnpc')),
      ),
      buildRow(
        tr('menu.rows.playersSee'),
        pair(ui.nameplate(s.PCNames, '!aura pcpc'), ui.nameplate(s.NPCNames, '!aura pcnpc')),
      ),
    ].join('');
  }

  /**
   * The "Aura 1 ring" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {string} HTML.
   */
  function auraSection(s, ui) {
    return [
      buildSectionLabel(tr('menu.sections.aura')),
      buildRow(
        tr('menu.rows.radius'),
        ui.control(escapeForChat(s.AuraSize), `!aura size ${query('radius', s.AuraSize)}`),
      ),
      buildRow(
        tr('menu.rows.shape'),
        ui.control(escapeForChat(s.Aura1Shape), `!aura a1shape ${query('shape', AURA1_SHAPE_CHOICES)}`),
      ),
      buildRow(
        tr('menu.rows.opacity'),
        ui.control(escapeForChat(s.auraOpacity), `!aura opacity ${query('opacity', s.auraOpacity)}`),
      ),
      buildRow(tr('menu.rows.lock'), ui.toggle(s.auraLockPlayers, '!aura lock')),
      s.auraTint ? buildNote(rich('menu.notes.tintOn')) : '',
    ].join('');
  }

  /**
   * The "Effects and sound" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @param {boolean} interactive - Whether to add the List FX button.
   * @returns {string} HTML.
   */
  function fxSection(s, ui, interactive) {
    const fxControl = (value, word, promptKey) =>
      ui.control(
        escapeForChat(value),
        `!aura ${word} ${query(promptKey, value)}`,
        isHex6(value) ? ui.swatch(value) : '',
      );
    return [
      buildSectionLabel(tr('menu.sections.fx')),
      buildRow(tr('menu.rows.fx'), ui.toggle(s.FX, '!aura fx')),
      buildRow(tr('menu.rows.healFx'), fxControl(s.HealFX, 'heal', 'healFx')),
      buildRow(tr('menu.rows.hurtFx'), fxControl(s.HurtFX, 'hurt', 'hurtFx')),
      buildRow(
        tr('menu.rows.deathSound'),
        ui.control(escapeForChat(s.auraDeadFX), `!aura deadfx ${query('deathSound', s.auraDeadFX)}`),
      ),
      interactive ? buildRow(tr('menu.rows.fxList'), ui.control(rich('buttons.listFx'), '!aura listfx')) : '',
    ].join('');
  }

  /**
   * The "Death Save Integration" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @param {boolean} interactive - Whether to add the tools and the sandbox note.
   * @returns {string} HTML.
   */
  function deathSavesSection(s, ui, interactive) {
    const sandboxNote = interactive ? sandboxDeathSaveIntegrationNote() : '';
    const marker = (tag, word, promptKey) =>
      ui.control(escapeForChat(tag || tr('common.none')), `!aura deathsaves ${word} ${query(promptKey, tag)}`);
    return [
      buildSectionLabel(tr('menu.sections.deathSaves')),
      sandboxNote ? buildNote(`⚠ ${sandboxNote}`) : '',
      ownsArea('deathSaves')
        ? ''
        : buildNote(`⚠ ${rich('menu.notes.deathSavesElsewhere', { owner: describeOwner('deathSaves') })}`),
      buildRow(tr('menu.rows.enabled'), ui.toggle(s.deathSavesOn, '!aura deathsaves toggle')),
      buildRow(
        tr('menu.rows.successFields'),
        ui.control(
          listSummary(s.dsSuccessAttr),
          `!aura deathsaves success ${query('successFields', s.dsSuccessAttr)}`,
          '',
          s.dsSuccessAttr,
        ),
      ),
      buildRow(
        tr('menu.rows.failureFields'),
        ui.control(
          listSummary(s.dsFailureAttr),
          `!aura deathsaves failure ${query('failureFields', s.dsFailureAttr)}`,
          '',
          s.dsFailureAttr,
        ),
      ),
      buildRow(
        tr('menu.rows.dyingStable'),
        marker(s.dsDyingMarker, 'dyingmarker', 'dyingMarker') +
          marker(s.dsStableMarker, 'stablemarker', 'stableMarker'),
      ),
      buildRow(tr('menu.rows.deadMarker'), buildPill(rich('common.redX'), NEUTRAL_STYLE)),
      interactive
        ? buildRow(
            tr('menu.rows.tools'),
            ui.control(rich('buttons.syncSelected'), '!aura deathsaves sync') +
              ui.control(rich('buttons.markers'), '!aura deathsaves markers'),
          )
        : '',
    ].join('');
  }

  /**
   * The "Reference values" section.
   *
   * @param {object} s - HealthColors state.
   * @param {object} ui - Control builders.
   * @returns {string} HTML.
   */
  function referenceSection(s, ui) {
    const colour = (hex, word) =>
      ui.control(escapeForChat(hex), `!aura ${word} ${query('colour', hex)}`, isHex6(hex) ? ui.swatch(hex) : '');
    return [
      buildSectionLabel(tr('menu.sections.reference')),
      buildRow(tr('menu.rows.aura1Colour'), colour(s.Aura1Color, 'a1tint')),
      buildRow(
        tr('menu.rows.aura2RadiusShape'),
        ui.control(escapeForChat(s.Aura2Size), `!aura a2size ${query('radius', s.Aura2Size)}`) +
          ui.control(escapeForChat(s.Aura2Shape), `!aura a2shape ${query('shape', AURA2_SHAPE_CHOICES)}`),
      ),
      buildRow(tr('menu.rows.aura2Colour'), colour(s.Aura2Color, 'a2tint')),
    ].join('');
  }

  /**
   * Builds the settings panel shared by the GM menu (interactive) and the `!aura settings`
   * snapshot (read-only).
   *
   * @param {boolean} interactive - True for the whispered GM menu, false for the public snapshot.
   * @returns {string} Panel body HTML.
   */
  function buildSettingsPanel(interactive) {
    const s = state.HealthColors;
    const ui = controlsFor(interactive);
    const actions = interactive
      ? buildButtonGrid(
          [
            buildButton(rich('buttons.updateSelected'), '!aura update', '', tr('tips.updateSelected')),
            buildButton(rich('buttons.refreshAll'), '!aura forceall', '', tr('tips.refreshAll')),
            buildSecondaryButton(rich('buttons.postSettings'), '!aura settings', '', tr('tips.postSettings')),
            buildSecondaryButton(rich('buttons.openHelp'), handoutLink()),
          ],
          2,
        )
      : '';
    const footer = interactive
      ? buildButtonGrid([buildSecondaryButton(rich('buttons.rebuildHelp'), '!aura handout')], 1)
      : '';
    return [
      actions,
      ownersSection(ui),
      generalSection(s, ui),
      trackingSections(s, ui),
      auraSection(s, ui),
      fxSection(s, ui, interactive),
      deathSavesSection(s, ui, interactive),
      referenceSection(s, ui),
      footer,
    ].join('');
  }

  /**
   * Whispers the interactive settings menu to the GM.
   */
  function showMenu() {
    gmWhisper(buildSettingsPanel(true), `${tr('menu.title')} ${VERSION}`);
  }

  /**
   * Posts a read-only settings snapshot to game chat (everyone). Run with `!aura settings`.
   */
  function showSettingsInGameChat() {
    sendChat(SCRIPT_NAME, buildCard(`${tr('menu.snapshotTitle')} ${VERSION}`, buildSettingsPanel(false)));
  }

  // `!aura <option>` words that map straight onto a state key, by kind of value.
  const TOGGLES = {
    PC: 'PCAura',
    NPC: 'NPCAura',
    DEAD: 'auraDead',
    DEADPC: 'auraDeadPC',
    ONEOFF: 'OneOff',
    FX: 'FX',
    LOCK: 'auraLockPlayers',
  };
  const STRINGS = {
    GMNPC: 'GM_NPCNames',
    GMPC: 'GM_PCNames',
    PCNPC: 'NPCNames',
    PCPC: 'PCNames',
    DEADFX: 'auraDeadFX',
  };
  const FLOATS = { SIZE: 'AuraSize', A2SIZE: 'Aura2Size' };
  const SHAPES = { A1SHAPE: 'Aura1Shape', A2SHAPE: 'Aura2Shape' };
  const HEXES = { A1TINT: 'Aura1Color', A2TINT: 'Aura2Color' };
  /** `!aura <option>` words handled by runAuraSpecialOption. */
  const SPECIAL_OPTIONS = [
    'MENU',
    'OWNER',
    'SETTINGS',
    'TINT',
    'ON',
    'OFF',
    'BAR',
    'PERC',
    'PALETTE',
    'HEAL',
    'HURT',
    'LISTFX',
    'HANDOUT',
    'RESET',
    'RESET-FX',
    'RESET-ALL',
    'FORCEALL',
    'UPDATE',
    'SET',
  ];
  /**
   * Returns true when an uppercase `!aura` option word is one HealthColors knows.
   *
   * @param {string} option - Uppercase option token.
   * @returns {boolean} Whether the option is known.
   */
  function isKnownAuraOption(option) {
    return (
      option === 'OPACITY' ||
      SPECIAL_OPTIONS.includes(option) ||
      [TOGGLES, STRINGS, FLOATS, SHAPES, HEXES].some((map) => Object.hasOwn(map, option))
    );
  }
  /**
   * Applies normalized option updates that share a common key-mapping pattern.
   *
   * @param {string} option - Uppercase option token.
   * @param {string[]} parts - Command parts.
   * @param {object} s - HealthColors state object.
   * @returns {boolean} True when the option was handled.
   */
  function applyMappedAuraOption(option, parts, s) {
    if (TOGGLES[option]) {
      s[TOGGLES[option]] = !s[TOGGLES[option]];
      return true;
    }
    if (STRINGS[option]) {
      if (option === 'DEADFX') {
        s[STRINGS[option]] = normalizeTrackName(parts.slice(2).join(' '), s[STRINGS[option]]);
      } else {
        s[STRINGS[option]] = normalizeYesNoOff(parts[2], s[STRINGS[option]]);
      }
      return true;
    }
    if (FLOATS[option]) {
      s[FLOATS[option]] = normalizePositiveNumber(parts[2], s[FLOATS[option]]);
      return true;
    }
    if (SHAPES[option]) {
      // Join the remaining words so two-word shapes ("Circle Border") work from chat.
      s[SHAPES[option]] = normalizeShape(parts.slice(2).join(' '), s[SHAPES[option]], option === 'A1SHAPE');
      return true;
    }
    if (option === 'OPACITY') {
      const pct = normalizePercent(parts[2], s.auraOpacity);
      s.auraOpacity = pct >= 1 ? pct : s.auraOpacity;
      return true;
    }
    if (HEXES[option]) {
      s[HEXES[option]] = normalizeHex6(parts[2], s[HEXES[option]]);
      return true;
    }
    return false;
  }
  /**
   * Executes non-mapped aura commands and indicates whether the caller should
   * return early (no menu refresh here) or continue to showMenu.
   *
   * @param {string} option - Uppercase option token.
   * @param {string[]} parts - Command parts.
   * @param {object} msg - Roll20 message object.
   * @param {object} s - HealthColors state object.
   * @returns {{handled:boolean, earlyReturn:boolean}} Command execution result.
   */
  function runAuraSpecialOption(option, parts, msg, s) {
    const handlers = {
      MENU: () => ({ handled: true, earlyReturn: false }),
      OWNER: () => ({ handled: true, earlyReturn: !setOwnerFromChat(parts) }),
      SETTINGS: () => {
        showSettingsInGameChat();
        return { handled: true, earlyReturn: true };
      },
      TINT: () => {
        s.auraTint = !s.auraTint;
        modeSwitch(s.auraTint);
        return { handled: true, earlyReturn: false };
      },
      ON: () => {
        s.auraColorOn = true;
        return { handled: true, earlyReturn: false };
      },
      OFF: () => {
        s.auraColorOn = false;
        return { handled: true, earlyReturn: false };
      },
      BAR: () => {
        if (/^[1-4]$/.test(parts[2] || '')) {
          s.auraBar = `bar${parts[2]}`;
          gmLine(rich('commands.barSet', { bar: s.auraBar }));
          menuForceUpdate();
        } else {
          gmWarning(rich('commands.barInvalid', { bar: parts[2] || '' }));
        }
        return { handled: true, earlyReturn: false };
      },
      PERC: () => {
        s.auraPercPC = normalizePercent(parts[2], s.auraPercPC);
        s.auraPerc = normalizePercent(parts[3], s.auraPerc);
        menuForceUpdate();
        return { handled: true, earlyReturn: false };
      },
      PALETTE: () => {
        s.colorPalette = normalizePalette(parts[2], s.colorPalette);
        menuForceUpdate();
        return { handled: true, earlyReturn: false };
      },
      HEAL: () => {
        s.HealFX = normalizeFxSetting(parts.slice(2).join(' '), s.HealFX, 'heal', DEFAULTS.HealFX);
        warnedMissingFx.clear();
        syncDefaultFxObjects();
        return { handled: true, earlyReturn: false };
      },
      HURT: () => {
        s.HurtFX = normalizeFxSetting(parts.slice(2).join(' '), s.HurtFX, 'hurt', DEFAULTS.HurtFX);
        warnedMissingFx.clear();
        syncDefaultFxObjects();
        return { handled: true, earlyReturn: false };
      },
      LISTFX: () => {
        whisperFxList();
        return { handled: true, earlyReturn: true };
      },
      HANDOUT: () => {
        if (installHandout()) {
          gmLine(`${rich('commands.handoutRebuilt')} ${buildButton(rich('buttons.open'), handoutLink())}`);
        } else {
          gmWarning(rich('commands.handoutFailed'));
        }
        return { handled: true, earlyReturn: true };
      },
      RESET: () => {
        delete state.HealthColors;
        gmLine(rich('commands.stateReset'));
        checkInstall();
        return { handled: true, earlyReturn: false };
      },
      'RESET-FX': () => {
        warnedMissingFx.clear();
        resetDefaultFxObjects();
        return { handled: true, earlyReturn: false };
      },
      'RESET-ALL': () => {
        runResetAllFlow();
        return { handled: true, earlyReturn: false };
      },
      FORCEALL: () => {
        menuForceUpdate();
        return { handled: true, earlyReturn: true };
      },
      UPDATE: () => {
        manUpdate(msg);
        return { handled: true, earlyReturn: true };
      },
      SET: () => ({ handled: true, earlyReturn: !setFromChat(parts, s) }),
    };

    const handler = handlers[option];
    return handler ? handler() : { handled: false, earlyReturn: false };
  }
  /** Mapped options that change how the Aura 1 health ring looks, so tokens need repainting. */
  const AURA_APPEARANCE_OPTIONS = new Set(['SIZE', 'A1SHAPE', 'OPACITY', 'LOCK']);
  /** Settings `!aura set` accepts, by lower-case name, from the One-Click option names. */
  function findSettingKey(word) {
    const lower = String(word || '').toLowerCase();
    return Object.keys(ONE_CLICK_NORMALIZERS).find((key) => key.toLowerCase() === lower);
  }
  /**
   * `!aura set <setting> <value>`: changes one setting by its One-Click option name, through
   * the same checks as the One-Click dialog (so a bad value keeps the current one).
   *
   * @param {string[]} parts - Command parts.
   * @param {object} s - HealthColors state object.
   * @returns {boolean} True when a setting changed and the menu should be shown.
   */
  function setFromChat(parts, s) {
    const key = findSettingKey(parts[2]);
    const raw = parts.slice(3).join(' ').trim();
    if (!parts[2] || !raw) {
      gmLine(rich('commands.setUsage', { settings: 'language, showReadyMessage' }));
      return false;
    }
    if (!key) {
      gmWarning(rich('commands.setUnknown', { setting: parts[2] }));
      return false;
    }
    s[key] = ONE_CLICK_NORMALIZERS[key](raw, s[key]);
    if (key === 'language') {
      gmLine(rich('commands.languageSet', { language: LOCALE_LABELS[currentLocale()] || currentLocale() }));
    } else {
      gmLine(rich('commands.setDone', { setting: key, value: String(s[key]) }));
    }
    if (key === 'auraTint') modeSwitch(s.auraTint);
    else if (key !== 'language' && key !== 'showReadyMessage') menuForceUpdate();
    return true;
  }
  /**
   * Splits a chat message into `!aura` command parts, or returns null when it is not one.
   *
   * @param {object} msg - Roll20 chat message object.
   * @returns {string[]|null} Parts, or null.
   */
  function parseCommand(msg) {
    if (msg.type !== 'api') return null;
    const parts = String(msg.content || '')
      .trim()
      .split(/\s+/);
    return parts[0].toLowerCase() === COMMAND ? parts : null;
  }
  /** Options that only show something, so they do not announce a token update. */
  const QUIET_OPTIONS = new Set(['MENU', 'LISTFX', 'HANDOUT', 'UPDATE', 'SETTINGS', 'SET', 'OWNER']);
  /**
   * Runs one GM `!aura` option and re-shows the menu when a setting changed.
   *
   * @param {string} option - Uppercase option word.
   * @param {string[]} parts - Command parts.
   * @param {object} msg - Roll20 chat message object.
   */
  function runOption(option, parts, msg) {
    if (!QUIET_OPTIONS.has(option)) gmLine(rich('commands.updating'));
    const s = state.HealthColors;
    if (applyMappedAuraOption(option, parts, s)) {
      // Aura 1 appearance settings are applied to tokens, so repaint them straight away.
      if (AURA_APPEARANCE_OPTIONS.has(option) && !s.auraTint) menuForceUpdate();
    } else if (runAuraSpecialOption(option, parts, msg, s).earlyReturn) {
      return;
    }
    // Keep the handout's "Current settings" table in step with the change just made.
    if (option !== 'MENU') installHandout();
    showMenu();
  }
  /**
   * Handles `!aura` chat commands. GM only: other players are told so. Each option changes
   * a setting (then the menu is shown again), shows something, or runs a tool. Use
   * `!aura settings` to post a read-only copy of the settings to game chat.
   *
   * @param {object} msg - Roll20 chat message object.
   */
  function handleInput(msg) {
    const parts = parseCommand(msg);
    if (!parts) return;
    if (!playerIsGM(msg.playerid)) {
      playerError(msg.playerid, msg.who, rich('commands.notGm'));
      return;
    }
    const option = (parts[1] || 'MENU').toUpperCase();
    if (option === 'DEATHSAVES') {
      if (handleDeathSaves(msg, parts)) {
        installHandout();
        showMenu();
      }
      return;
    }
    if (!isKnownAuraOption(option)) {
      gmWarning(rich('commands.unknown', { option: parts[1] }));
      return;
    }
    runOption(option, parts, msg);
  }

  let deathSavePollTimer = null;
  /**
   * Public entry point for external scripts to request a token color update.
   * Validates that the object is a graphic before delegating to handleToken.
   *
   * @param {object} obj  - Roll20 object to update.
   * @param {object} prev - Previous attribute snapshot (passed through to handleToken).
   */
  function updateToken(obj, prev = {}) {
    if (obj?.get('type') === 'graphic') {
      handleToken(obj, prev || {});
    } else {
      gmError(rich('commands.notToken'));
    }
  }
  /**
   * Processes one token when its linked HP attribute changes via an external script.
   * Constructs a fakePrev with the old HP value so handleToken sees a real delta
   * (enabling FX), then marks the token with markAttrFire so any subsequent
   * change:graphic for the same token skips redundant particle spawning.
   *
   * Waits 50 ms before acting so Roll20 has time to propagate the attribute change
   * to the token bar. At fire time the live bar value is compared against the expected
   * old and new values: if Roll20 already propagated it (liveVal === newVal) we skip
   * the redundant set; if a concurrent change moved it to a third value we bail
   * entirely to avoid overwriting that later change.
   *
   * @param {string}        barUsed - Configured health bar property name (e.g. 'bar1').
   * @param {string|number} oldVal  - Previous attribute current value.
   * @param {string|number} newVal  - New attribute current value; written to the token bar
   *                                  only when Roll20 has not yet propagated it.
   * @param {object}        token   - Roll20 token graphic object (snapshot at event time).
   */
  function applyAttrHpChange(barUsed, oldVal, newVal, token) {
    const fakePrev = deepClone(token);
    fakePrev[`${barUsed}_value`] = oldVal;

    markAttrFire(token.id);

    setTimeout(() => {
      const liveToken = getObj('graphic', token.id);
      if (!liveToken) return;
      const liveVal = Number(liveToken.get(`${barUsed}_value`));
      const expectedOld = Number(oldVal);
      const expectedNew = Number(newVal);
      // A concurrent change resolved to a third value — bail to avoid overwriting it.
      if (liveVal !== expectedNew && liveVal !== expectedOld) return;
      if (liveVal === expectedOld) liveToken.set(`${barUsed}_value`, expectedNew);
      handleToken(liveToken, fakePrev);
    }, 50);
  }
  /**
   * Forces a silent (no FX) re-evaluation of a token once Roll20 has propagated a
   * linked attribute's new max to the token bar. Used when only the max changed, which
   * is how sheets that calculate HP max (e.g. 5e Shaped) first make a new token
   * colourable; change:graphic's prev is not reliable for attribute-driven updates, so
   * the attribute event is the trustworthy trigger.
   *
   * @param {object} token - Roll20 token graphic object (snapshot at event time).
   */
  function refreshAfterAttrMaxChange(token) {
    markAttrFire(token.id);
    setTimeout(() => {
      const liveToken = getObj('graphic', token.id);
      if (!liveToken) return;
      handleToken(liveToken, deepClone(liveToken), 'YES');
    }, 50);
  }
  /**
   * Registers a change:attribute listener that catches HP changes made by scripts
   * such as AlterBars that modify character attributes directly rather than the
   * token bar. Those scripts fire change:attribute but may not fire change:graphic
   * with a correct prev value, so we construct a fakePrev from attr's own prev.current
   * and call handleToken ourselves with a real HP delta (enabling FX).
   * The token is marked with markAttrFire so that if change:graphic fires
   * afterwards it receives update='YES', skipping duplicate particle spawning.
   * A change to the attribute's max alone (sheet workers computing HP max) triggers a
   * silent refresh so newly placed tokens are coloured without a value change.
   */
  function registerAttributeListener() {
    on('change:attribute', (attr, prev) => {
      const s = state.HealthColors;
      if (!s?.auraColorOn) return;

      handleWatchedDeathsaveAttrChange(attr, prev, s);

      const barUsed = s.auraBar;
      const charId = attr.get('characterid');
      if (!charId) return;
      const oldVal = prev.current;
      const newVal = attr.get('current');
      const valueChanged = oldVal !== newVal;
      const maxChanged = String(prev.max ?? '') !== String(attr.get('max') ?? '');
      if (!valueChanged && !maxChanged) return;
      findObjs({ type: 'graphic', represents: charId })
        .filter((t) => t.get('layer') === 'objects' && t.get(`${barUsed}_link`) === attr.id)
        .forEach((token) => {
          if (valueChanged) applyAttrHpChange(barUsed, oldVal, newVal, token);
          else refreshAfterAttrMaxChange(token);
        });
    });
  }
  /**
   * Watches configured death-save attributes for active characters and keeps
   * marker sync snapshots up to date.
   *
   * @param {object} attr - Roll20 attribute object.
   * @param {object} prev - Previous attribute snapshot.
   * @param {object} s    - HealthColors state object.
   */
  function handleWatchedDeathsaveAttrChange(attr, prev, s) {
    const attrName = String(attr.get('name') || '').toLowerCase();
    const watched = getConfiguredDeathSaveWatchAttrs(s);
    if (!watched.includes(attrName)) return;

    const charId = attr.get('characterid');
    if (!charId) return;

    // Watch toggle controls debug chat output only; marker sync should continue.
    const watchEnabled = s.dsAttrWatchActive?.[charId] === true;

    if (!s.dsAttrWatch || typeof s.dsAttrWatch !== 'object' || Array.isArray(s.dsAttrWatch)) s.dsAttrWatch = {};
    if (!s.dsAttrWatch[charId] || typeof s.dsAttrWatch[charId] !== 'object') s.dsAttrWatch[charId] = {};

    const prevValue = String(prev.current ?? '');
    const nowValue = String(attr.get('current') ?? '');
    const prior = s.dsAttrWatch[charId][attrName];
    const priorValue = prior ? String(prior.value ?? '') : prevValue;
    const priorExists = prior ? !!prior.exists : Object.hasOwn(prev || {}, 'current');
    const priorChecked = isTruthyAttr(priorValue);
    const nowChecked = isTruthyAttr(nowValue);
    const character = getObj('character', charId);
    const charName = character ? character.get('name') : tr('common.unknownCharacter', { id: charId });

    whisperWatchedAttrDelta(watchEnabled, charName, attrName, priorExists, priorValue, nowValue);

    s.dsAttrWatch[charId][attrName] = { exists: true, value: nowValue };
    syncDeathSaveMarkersForCharacter(charId, s, {
      kind: getDeathSaveAttrKind(attrName, s),
      becameChecked: !priorChecked && nowChecked,
    });
  }
  /**
   * Emits live watch chatter for a single watched death-save attribute delta.
   *
   * @param {boolean} watchEnabled - Whether live watch chat output is enabled.
   * @param {string} charName      - Character name (plain text).
   * @param {string} attrName      - Raw attribute name.
   * @param {boolean} priorExists  - Whether the attribute previously existed.
   * @param {string} priorValue    - Previous attribute value.
   * @param {string} nowValue      - Current attribute value.
   */
  function whisperWatchedAttrDelta(watchEnabled, charName, attrName, priorExists, priorValue, nowValue) {
    if (!watchEnabled) return;
    const say = (key, vars) =>
      gmLine(
        `<strong>${escapeForChat(charName)}:</strong> ${rich(`debug.watch.${key}`, { field: attrName, ...vars })}`,
      );
    if (!priorExists || priorValue === '') {
      if (nowValue !== '') say('newValue', { value: nowValue });
      return;
    }
    if (priorValue === nowValue) return;
    if (nowValue === '') {
      say('cleared', { value: priorValue });
      return;
    }
    say('changed', { from: priorValue, to: nowValue });
  }
  /**
   * Returns true when the character has at least one objects-layer token at 0 HP or lower.
   *
   * @param {string} characterId - Roll20 character id.
   * @param {object} s           - HealthColors state object.
   * @returns {boolean} True when a downed objects-layer token exists.
   */
  function hasDownedObjectToken(characterId, s) {
    return findObjs({ type: 'graphic', represents: characterId, layer: 'objects' }).some((token) => {
      const hp = Number.parseInt(token.get(`${s.auraBar}_value`), 10);
      return Number.isFinite(hp) && hp <= 0;
    });
  }
  /**
   * Starts a lightweight periodic sync loop so Beacon/2024 death-save fields (which do
   * not fire change:attribute) still update markers while characters are downed.
   */
  function startDeathSavePoller() {
    if (deathSavePollTimer) return;
    deathSavePollTimer = setInterval(() => {
      const s = state.HealthColors;
      if (!deathSavesActive(s)) return;
      const active = s.dsAttrWatchActive && typeof s.dsAttrWatchActive === 'object' ? s.dsAttrWatchActive : {};
      const activeIds = Object.keys(active).filter((id) => active[id]);
      if (!activeIds.length) return;

      activeIds.forEach((charId) => {
        const character = getObj('character', charId);
        if (!character) return;
        if (String(character.get('controlledby') || '') === '') return;
        if (!hasDownedObjectToken(charId, s)) return;
        syncDeathSaveMarkersForCharacter(charId, s);
      });
    }, DEATH_SAVE_POLL_INTERVAL_MS);
  }
  /**
   * Registers all Roll20 event listeners for the script.
   * - chat:message     → handleInput       (command processing)
   * - change:graphic   → handleTokenChange (live HP changes, token resizes, and bar max /
   *                                         link / represents changes; suppresses FX when
   *                                         the attribute listener already fired)
   * - change:attribute → registerAttributeListener (AlterBars / indirect HP changes and
   *                                                 max-only changes from sheet workers)
   * - add:graphic      → handleToken       (with 400ms delay to allow token data to settle)
   */
  function registerEventHandlers() {
    on('chat:message', handleInput);
    on('change:graphic', handleTokenChange);
    on('add:graphic', (t) => {
      setTimeout(() => {
        const token = getObj('graphic', t.id);
        if (!token) return;
        const prev = deepClone(token);
        handleToken(token, prev, 'YES');
      }, 400);
    });
    registerAttributeListener();
    startDeathSavePoller();
  }

  // What the GM sees when the API sandbox starts: a welcome card the first time HealthColors
  // runs in a game, then a short ready card only when "showReadyMessage" is on.

  /**
   * Whispers the welcome card (first start in this game) or the ready card (when turned on).
   */
  function announceReady() {
    const s = state.HealthColors;
    if (!s.notices || typeof s.notices !== 'object') s.notices = {};
    const help = buildSecondaryButton(rich('buttons.help'), handoutLink());
    if (!s.notices.installed) {
      s.notices.installed = true;
      gmWhisper(
        [
          rich('welcome.body', { version: VERSION }),
          buildButtonGrid(
            [
              buildButton(rich('buttons.menu'), '!aura'),
              buildButton(rich('buttons.refreshAll'), '!aura forceall'),
              help,
              buildSecondaryButton(rich('buttons.updateSelected'), '!aura update'),
            ],
            2,
          ),
          buildNote(rich('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
        ].join(''),
      );
      return;
    }
    if (!s.showReadyMessage) return;
    gmWhisper(
      [
        rich('ready.body', { version: VERSION }),
        buildButtonGrid(
          [
            buildButton(rich('buttons.menu'), '!aura'),
            help,
            buildSecondaryButton(rich('buttons.refreshAll'), '!aura forceall'),
            buildSecondaryButton(rich('buttons.hideReady'), '!aura set showReadyMessage off'),
          ],
          2,
        ),
      ].join(''),
    );
  }

  // HealthColors: colours tokens by health with an aura or tint, plays hurt and
  // heal effects and marks the dead and dying.
  //
  // Authors: DXWarlock (https://app.roll20.net/users/262130/dxwarlock),
  // Surok (https://app.roll20.net/users/335573/surok) and
  // MidNiteShadow7 (https://app.roll20.net/users/16506286/midniteshadow7).

  /** The public API, as globalThis.HealthColors (camelCase and the legacy PascalCase names). */
  const publicApi = {
    gmWhisper,
    GMW: gmWhisper,
    update: updateToken,
    Update: updateToken,
    checkInstall,
    CheckInstall: checkInstall,
    registerEventHandlers,
    RegisterEventHandlers: registerEventHandlers,
    ownersChanged,
  };

  globalThis.HealthColors = publicApi;

  on('ready', () => {
    checkInstall();
    ensureHandoutIcons();
    installHandout();
    registerEventHandlers();
    announceReady();
  });
})();
