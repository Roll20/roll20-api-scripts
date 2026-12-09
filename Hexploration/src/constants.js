// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'Hexploration';
export const SCHEMA_VERSION = 2;
export const COMMAND = '!hexploration';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

// v1 commands, kept so existing macros and the Hexploration_menu macro still work.
export const LEGACY_COMMANDS = {
  '!hexploration_fillPoly': 'fill',
  '!hexploration_fillInversePoly': 'fillInverse',
  '!hexploration_showMenuMain': 'menu',
  '!hexploration_configModifyProperty': 'legacyConfig',
  '!hexploration_hexModifyProperty': 'legacyHex',
};

// Separator v1 used between the arguments of its config and hex commands.
export const LEGACY_ARG_SEPARATOR = '&&';

export const HANDOUT_HELP_NAME = 'Hexploration - Help';
// The deck's name is not translated, so it always matches the handout's name.
export const DECK_TITLE = 'Command Deck';
export const HANDOUT_DECK_NAME = `Hexploration - ${DECK_TITLE}`;
// Journal icon (the handouts' avatar): the plain Hexploration icon in Roll20's
// file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
// on its image path. Only the webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/506991610/wA01u-0IKz95GyhucoVyhg/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

export const AUTHOR_LINKS = {
  original: {
    name: 'Ada Lindberg',
    profile: 'https://app.roll20.net/users/46544/ada-l',
    marketplace: 'https://marketplace.roll20.net/browse/publisher/165/ada-lindberg',
  },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

export const DEMO_GIF_URL =
  'https://raw.githubusercontent.com/Roll20/roll20-api-scripts/master/Hexploration/Hexploration.gif';

// Roll20 layer identifiers.
export const LAYER_TOKEN = 'objects';
export const LAYER_GM = 'gmlayer';
export const LAYER_FOREGROUND = 'foreground';
export const LAYER_MAP = 'map';

// Layers a hidden location token can be taken from and is put back on when found.
export const ICON_RETURN_LAYERS = [LAYER_TOKEN, LAYER_MAP, LAYER_FOREGROUND];

// Layers an explorer token reveals from. A house or ship token may sit on the map layer.
export const EXPLORER_LAYERS = [LAYER_TOKEN, LAYER_MAP];

// Roll20 object types for locations: tokens and map pins.
export const OBJECT_GRAPHIC = 'graphic';
export const OBJECT_PIN = 'pin';

// A pin's visibleTo value for "everyone". An empty value shows it to the GM only.
export const PIN_VISIBLE_ALL = 'all';

// Place reticles: a ring with four ticks, drawn on the GM layer.
export const RETICLE_COLOR = '#ff4d4d';
export const RETICLE_FOUND_COLOR = '#9a9a9a';
export const RETICLE_STROKE_WIDTH = 3;
// Diameter as a fraction of the hex spacing, the ticks' inner end as a
// fraction of the radius, and the number of points on the ring (a multiple of 4).
export const RETICLE_SIZE = 0.8;
export const RETICLE_INNER = 0.55;
export const RETICLE_POINTS = 24;

// Roll20 object types for drawn shapes. Jumpgate draws pathv2; Legacy draws path.
export const PATH_TYPE_LEGACY = 'path';
export const PATH_TYPE_V2 = 'pathv2';
export const PATH_TYPES = [PATH_TYPE_V2, PATH_TYPE_LEGACY];

// Font for hex name labels. Jumpgate cannot draw a text without a font.
export const LABEL_FONT_FAMILY = 'Arial';
export const LABEL_FONT_SIZE = 16;

// Status marker v1 used to flag location tokens. Still honoured as a fallback.
export const LOCATION_MARKER = 'white-tower';

// Option lists for settings.
export const HEX_LAYER_OPTIONS = ['auto', 'foreground', 'objects'];
export const REVEAL_BY_OPTIONS = ['players', 'characters', 'all'];
export const REVEAL_MODE_OPTIONS = ['clear', 'glimpse'];
export const ANNOUNCE_OPTIONS = ['all', 'gm', 'off'];

// Default configuration for new installs. Migrated v1 games keep their own values.
export const DEFAULT_CONFIG = {
  language: DEFAULT_LOCALE,
  hexLayer: 'auto',
  fillColor: '#222222',
  strokeColor: '#444444',
  labelColor: '#FFFFFF',
  glimpseColor: 'rgba(34,34,34,0.5)',
  strokeWidth: 1,
  revealDistance: 1,
  maxDistance: null,
  lineOfSight: true,
  revealPath: true,
  revealBy: 'players',
  revealMode: 'clear',
  announce: 'all',
  pingDiscoveries: false,
  hideCoveredTokens: true,
  showReadyMessage: false,
};

// Player-visible token properties switched off while a token is under a
// covered hex, because Roll20 draws nameplates, bars and auras above the
// foreground layer. Saved values are restored when the token is uncovered.
export const COVERED_TOKEN_PROPS = [
  'showplayers_name',
  'showplayers_bar1',
  'showplayers_bar2',
  'showplayers_bar3',
  'showplayers_aura1',
  'showplayers_aura2',
];

// Settings that can be overridden for a single page.
export const PAGE_SETTING_KEYS = [
  'revealDistance',
  'lineOfSight',
  'revealPath',
  'revealBy',
  'revealMode',
  'announce',
  'pingDiscoveries',
];

// Limits that keep a single command from creating an unreasonable number of objects.
export const MAX_REVEAL_DISTANCE = 20;
export const MAX_STROKE_WIDTH = 20;
export const MAX_FILL_HEXES = 20000;
export const MAX_NAME_LENGTH = 100;

// Hexes are created and removed in batches so large fills do not trip the
// API's long-running script watchdog.
export const BATCH_SIZE = 100;

// How close (as a fraction of the column step) a path's centre must be to a
// hex centre for Rescan to adopt it as a hex.
export const RESCAN_CENTRE_TOLERANCE = 0.2;

// How close (in pixels) a text label must be to a hex centre to be adopted as its name.
export const RESCAN_LABEL_TOLERANCE = 6;

// Colour palette for chat cards and handouts: the house layout shared by
// MidNiteShadow7's Mods, with Hexploration's own gold accent.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#d9a441';
export const COLOR_BUTTON_BG = '#b5832a';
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
