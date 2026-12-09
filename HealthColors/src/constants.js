// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const VERSION = '__BUILD_VERSION__';
export const UPDATED = '__BUILD_DATE__';

/** State shape version: a different value wipes state.HealthColors on load. */
export const SCHEMA_VERSION = '1.1.0';

/** The chat command word. */
export const COMMAND = '!aura';

// Death Save Integration timing and limits.
export const DEATH_SAVE_POLL_INTERVAL_MS = 3000;
export const DEATH_SAVE_PROBE_BACKOFF_MS = 30000;
export const DEATH_SAVE_PROBE_MAX_ATTRS = 24;
export const DEATH_SAVE_PROBE_INFLIGHT_TIMEOUT_MS = 15000;

/** Lowest Mod Script Sandbox version whose sheet-item API reads Beacon sheet values live. */
export const BEACON_SANDBOX_MIN_VERSION = 1.5;

/** Name of the GM-only help handout HealthColors creates and keeps up to date. */
export const HANDOUT_NAME = `${SCRIPT_NAME} — Help & Reference`;
// Journal icon (the handout's avatar): the plain HealthColors icon in Roll20's file store.
// Roll20 keeps it as `.../max.webp?<number>`, so it is matched on its image path.
// Only the webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/506991608/0og22VUV242thmX-8wy8wQ/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

// Colour palette for chat cards, the menu and the Help handout. The house layout (every
// MidNiteShadow7 Mod): dark slate backgrounds with light text, so everything reads the same in
// Roll20's light and dark themes; each Mod has its own accent and button colour
// (HealthColors: its long-standing steel blue).
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#76add6';
export const COLOR_BUTTON_BG = '#2e6f96';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_SUCCESS = '#5fd38d';
export const COLOR_FAILURE = '#ff7b7b';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
// A setting that is switched off: a secondary button with red-brown fill.
export const COLOR_OFF_BG = '#5a2a2a';
export const COLOR_OFF_BORDER = '#a84d4d';

export const AUTHOR_LINKS = {
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};
