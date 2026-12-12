// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'CombatEncounterDirector';
export const COMMAND = '!ced';

// Legacy command from v1.0.0 — kept for backward compatibility.
// If the Director script (community mod) is also installed its state key will
// be present; we use that to detect a conflict and only whisper a notice
// rather than silently processing the command under the old name.
export const LEGACY_COMMAND = '!director';
export const DIRECTOR_CONFLICT_STATE_KEY = 'DIRECTOR_STATE';

export const JOURNAL_PANEL_NAME = 'Combat Encounter Director - Command Deck';
export const JOURNAL_STATUS_NAME = 'Combat Encounter Director - Status';
// Journal icon (the handouts' avatar): the plain Combat Encounter Director icon in Roll20's
// file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
// on its image path. Only the webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/506991602/k1ynPiMicjKXHx2gBPq6Dg/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

// Command Deck views
export const DECK_VIEW_KEYS = ['all', 'scaling', 'positioning', 'admin'];
export const DEFAULT_DECK_VIEW = 'all';
export const DECK_VIEWS = {
  all: { label: 'All' },
  scaling: { label: 'Scaling' },
  positioning: { label: 'Positioning' },
  admin: { label: 'Admin' },
};

// Token bars
export const VALID_HP_BARS = ['bar1', 'bar2', 'bar3'];
export const VALID_AC_BARS = ['bar1', 'bar2', 'bar3', 'none'];
export const DEFAULT_HP_BAR = 'bar1';
export const DEFAULT_AC_BAR = 'bar2';

// What a page reset, a full reset or a loaded encounter does about blood laid
// by the Blood and Honor Mod: offer a button, clear it, or leave it.
export const VALID_CLEAR_BLOOD = ['ask', 'always', 'off'];
export const DEFAULT_CLEAR_BLOOD = 'ask';

// Roll20 layer identifiers
export const LAYER_TOKEN = 'objects';
export const LAYER_GM = 'gmlayer';
export const LAYER_MAP = 'map';
export const VALID_LAYERS = new Set([LAYER_TOKEN, LAYER_GM, LAYER_MAP]);

/**
 * Party-size scaling presets. Their names are in the translations, under presets.
 *
 * hp is a percentage of the base value.
 * ac is a flat modifier added to base AC.
 */
export const PARTY_PRESETS = {
  solo: { key: 'solo', partySize: 1, hp: 25, ac: -2 },
  duo: { key: 'duo', partySize: 2, hp: 50, ac: -1 },
  small: { key: 'small', partySize: 3, hp: 75, ac: 0 },
  standard: { key: 'standard', partySize: 4, hp: 100, ac: 0 },
  large: { key: 'large', partySize: 6, hp: 140, ac: 1 },
  convention: { key: 'convention', partySize: 10, hp: 200, ac: 2 },
  massive: { key: 'massive', partySize: 20, hp: 300, ac: 3 },
};

/**
 * Boss-type presets. Their names are in the translations, under presets.
 *
 * For 'set' hpMode the hp value replaces the token's HP directly.
 * For 'percent' hpMode the hp value is a percentage of original max HP.
 * ac is a flat modifier added to original AC.
 */
export const BOSS_PRESETS = {
  minion: { key: 'minion', hpMode: 'set', hp: 1, ac: -2 },
  elite: { key: 'elite', hpMode: 'percent', hp: 150, ac: 1 },
  boss: { key: 'boss', hpMode: 'percent', hp: 300, ac: 2 },
  legendary: { key: 'legendary', hpMode: 'percent', hp: 500, ac: 3 },
};

export const VALID_BOSS_PRESETS = new Set(Object.keys(BOSS_PRESETS));
export const VALID_PARTY_PRESETS = new Set(Object.keys(PARTY_PRESETS));

// Duplicate counts offered in the journal panel
export const DUPLICATE_OPTIONS = [2, 3, 5, 10];

// Maximum total tokens created in a single duplicate operation across all selected tokens
export const MAX_TOTAL_DUPLICATES = 100;

// Encounter name constraints: letters, digits, spaces, hyphens, underscores; max 64 chars
export const ENCOUNTER_NAME_RE = /^[a-zA-Z0-9 _-]{1,64}$/;

// Colour palette: the house layout shared by MidNiteShadow7's Mods (dark slate
// card, header and text) with Combat Encounter Director's own red accent.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#e94560';
export const COLOR_BUTTON_BG = '#e94560';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_CHANGED = '#f59e0b';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
