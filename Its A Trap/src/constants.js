// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

// state.ItsATrap is kept: 3.x stored noticedTraps and userOptions there, and
// going back to 3.13 must still find them.
export const STATE_KEY = 'ItsATrap';
export const SCHEMA_VERSION = 1;

// One command word. The 3.x commands are still accepted so old TrapMaker
// macros, chat buttons and Mods that call them keep working.
export const COMMAND = '!itsatrap';
export const LEGACY_COMMANDS = Object.freeze({
  showMenu: '!ItsATrap_trapCreationWizard_showMenu',
  modifyCore: '!ItsATrap_trapCreationWizard_modifyTrapCore',
  modifyTheme: '!ItsATrap_trapCreationWizard_modifyTrapTheme',
  remoteActivate: '!itsATrapRemoteActivate',
});

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';
// The speaker for commands this Mod sends to other Mods.
export const API_SPEAKER = 'ItsATrap-api';

export const MACRO_NAME = 'TrapMaker';
export const OLD_MACRO_NAME = 'ItsATrap_trapCreationWizard';

export const HANDOUT_HELP_NAME = "It's a Trap! - Help";
// The deck's name is not translated, so it always matches the handout's name.
export const DECK_TITLE = 'Command Deck';
export const HANDOUT_DECK_NAME = `It's a Trap! - ${DECK_TITLE}`;
// Journal icon: the plain It's a Trap! icon in Roll20's file store, matched on
// its image path, because Roll20 stores the avatar under another size name.
// This upload is served as PNG only (thumb.webp is 404).
export const HANDOUT_ICON_PATH = '/images/509861474/e2fHAzOK_rzcNlxc6nNI2g/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.png`;

export const AUTHOR_LINKS = {
  original: {
    name: 'Ada Lindberg',
    profile: 'https://app.roll20.net/users/46544/ada-l',
    marketplace: 'https://marketplace.roll20.net/browse/publisher/165/ada-lindberg',
  },
  jumpgate: {
    name: 'The Aaron',
    profile: 'https://app.roll20.net/users/104025/the-aaron',
  },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Status markers 3.x used to mark traps. They are kept so traps made with any
// version are found the same way.
export const MARKER = Object.freeze({
  TRAP: 'cobweb',
  DISABLED: 'interdiction',
  FLYING: 'fluffy-wing',
  REVEAL_ON_ACTIVATE: 'bleeding-eye',
});

export const PATH_TYPES = ['path', 'pathv2'];

// Who an action is done to.
export const TARGETS = Object.freeze({
  VICTIMS: 'victims',
  TRIGGER: 'trigger',
  TRAP: 'trap',
  TOKENS: 'tokens',
  ONCE: 'once',
});
export const TARGET_LIST = Object.values(TARGETS);
// API Command runs once per activation, with no token, when the target is ONCE.
export const TOKENMOD_TARGETS = ['victims', 'trigger', 'trap', 'tokens'];
export const COMMAND_TARGETS = ['victims', 'once', 'trigger', 'trap', 'tokens'];

// When a per-target action runs, from the theme's resolved outcome.
export const WHEN = Object.freeze({
  ALWAYS: 'always',
  AFFECTED: 'affected',
  HIT: 'hit',
  MISS: 'miss',
  SAVE_FAILED: 'saveFailed',
  SAVE_PASSED: 'savePassed',
});
export const WHEN_LIST = Object.values(WHEN);

// Outcomes a theme can report for one target.
export const OUTCOMES = Object.freeze({
  HIT: 'hit',
  MISS: 'miss',
  SAVE_FAILED: 'saveFailed',
  SAVE_PASSED: 'savePassed',
  AFFECTED: 'affected',
  UNAVAILABLE: 'unavailable',
  ERROR: 'error',
});
export const OUTCOME_LIST = Object.values(OUTCOMES);

// Scenery operations.
export const SCENERY_OPS = ['hide', 'reveal', 'side'];
export const REVEAL_LAYERS = ['map', 'objects'];

// How an activation started.
export const SOURCES = Object.freeze({
  MOVEMENT: 'movement',
  MANUAL: 'manual',
  CHAIN: 'chain',
  API: 'api',
  LOCK: 'lock',
});

// The Theme setting: auto, none, then the built-in themes (builtins.js).
export const THEME_CHOICES = Object.freeze([
  'auto',
  'none',
  'dnd5e',
  'pathfinder',
  'starfinder',
  'dnd35',
  'gammaworld7',
  'rim4',
  'burnbryte',
  'wodclassic',
]);

export const SETTING_CHOICES = Object.freeze({
  theme: THEME_CHOICES,
  indicator: ['circle', 'ping', 'none'],
  diagnostics: ['gm', 'off'],
  restartDelayed: ['ask', 'activate', 'drop'],
  showReadyMessage: ['off', 'on'],
});

export const DEFAULT_SETTINGS = {
  language: DEFAULT_LOCALE,
  theme: 'auto',
  announcer: 'Admiral Ackbar',
  indicator: 'circle',
  indicatorColour: '#ffff00',
  maxChainDepth: 10,
  outcomeTimeout: 10,
  diagnostics: 'gm',
  restartDelayed: 'ask',
  showReadyMessage: 'off',
};

export const NUMBER_SETTINGS = Object.freeze({
  maxChainDepth: [1, 50],
  outcomeTimeout: [1, 120],
});

// How many recent activations are remembered for duplicate guards and status.
export const RECENT_ACTIVATIONS = 50;
// A token dropped on the map is ignored this long, so the drop is not a move.
export const ADD_GRACE_MS = 1000;
// Roll20's grid size in pixels.
export const UNIT_PX = 70;

// Colour palette for chat cards and handouts: the house dark slate shared by
// MidNiteShadow7's Mods, with It's a Trap!'s own purple accent and buttons.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#b388ff';
export const COLOR_BUTTON_BG = '#6a0dad';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
export const COLOR_SUCCESS = '#5fd38d';
export const COLOR_FAILURE = '#ff7b7b';
