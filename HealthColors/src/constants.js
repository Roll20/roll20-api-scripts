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
