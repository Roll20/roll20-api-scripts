export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const ADAM_VERSION = '__BUILD_VERSION__';
export const ADAM_LAST_UPDATED = '__BUILD_DATE__';

// House colours shared by MidNiteShadow7's Mods: the dark-slate layout from
// GMEyesOnly, with ADAM's own teal as the accent and button colour.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#00c896';
export const COLOR_BUTTON_BG = '#006b4f';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_SUCCESS = '#5fd38d';
export const COLOR_FAILURE = '#ff7b7b';
export const COLOR_CODE = '#ffd58a';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';

export const COMMAND = '!adam';

// Handouts.
export const HANDOUT_HELP_NAME = 'ADAM - Help';
// Journal icon (the handouts' avatar and the chat card icon): the plain
// 100 px ADAM icon in Roll20's file store.
export const HANDOUT_ICON_PATH = '/images/506991601/5Okp4ynzErAVOyNL9QPlSg/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

export const AUTHOR_LINKS = {
  name: 'MidNiteShadow7',
  profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
  github: 'https://github.com/steverobertsuk',
};

export const DIRECTIONS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

export const DIRECTION_ALIASES = {
  north: 'n',
  northeast: 'ne',
  east: 'e',
  southeast: 'se',
  south: 's',
  southwest: 'sw',
  west: 'w',
  northwest: 'nw',
};

// Grid unit deltas — multiply by pixels-per-move to get pixel offsets.
export const DIRECTION_DELTA = {
  n: { dx: 0, dy: -1 },
  ne: { dx: 1, dy: -1 },
  e: { dx: 1, dy: 0 },
  se: { dx: 1, dy: 1 },
  s: { dx: 0, dy: 1 },
  sw: { dx: -1, dy: 1 },
  w: { dx: -1, dy: 0 },
  nw: { dx: -1, dy: -1 },
};

// Token rotation in degrees (0 = north / facing up on the map).
export const DIRECTION_ROTATION = {
  n: 0,
  ne: 45,
  e: 90,
  se: 135,
  s: 180,
  sw: -135,
  w: -90,
  nw: -45,
};

// Which animation sprite set to use when facing each direction.
// Based on tokens supplied with north-facing and south-facing variants.
export const DIRECTION_ANIMATION_SET = {
  n: 'north',
  ne: 'north',
  e: 'south',
  se: 'south',
  s: 'south',
  sw: 'south',
  w: 'south',
  nw: 'north',
};

export const ALLOWED_STATES = [
  'idle',
  'combat',
  'walk',
  'dash',
  'sneak',
  'rage',
  'spellcasting',
  'help',
];

// Maps action command names to their resolved state values.
export const ACTION_STATE_MAP = {
  help: 'help',
  spellcast: 'spellcasting',
  spellcasting: 'spellcasting',
  'mage-hand': 'spellcasting',
  rage: 'rage',
  dash: 'dash',
  sneak: 'sneak',
  idle: 'idle',
  combat: 'combat',
  walk: 'walk',
};

export const ALLOWED_PROFILE_CREATION_MODES = ['gm-only', 'gm-approved', 'all-users'];

// Profile IDs must be alphanumeric, hyphens, and underscores only (max 50 chars).
export const PROFILE_ID_PATTERN = /^[\w-]{1,50}$/;

export const ALLOWED_ANIM_SETS = ['north', 'south'];

export const FACTORY_DEFAULTS = {
  gridSize: 70,
  moveDistance: 1,
  autoFace: true,
  humour: true,
  language: 'en-US',
  profileCreationMode: 'gm-only',
  showReadyMessage: false,
};

// Lowest and highest grid size (pixels) and move distance (squares) allowed.
export const GRID_SIZE_RANGE = [10, 1000];
export const MOVE_DISTANCE_RANGE = [1, 20];

export const MOVE_HISTORY_LENGTH = 6;

// Roll20 page width and height are in units of 70 px.
export const PAGE_UNIT_PX = 70;

export const NO_TOKEN_SELECTED_FUNNY_THRESHOLD_1 = 20;
export const NO_TOKEN_SELECTED_FUNNY_THRESHOLD_2 = 100;
export const SNEAK_SPAM_THRESHOLD = 10;
export const HELP_SPAM_THRESHOLD = 3;
export const VERSION_EASTER_EGG_CHANCE = 0.1;

export const CMD_ADAM = /^!adam\b/i;
export const CMD_SIMON = /^!simon\b/i;

export const FLAG_HELP = /--help\b/i;
export const FLAG_VERSION = /--version\b/i;
export const FLAG_CREDITS = /--credits\b/i;
export const FLAG_MOVE = /--move\b/i;
export const FLAG_FACE = /--face\b/i;
export const FLAG_STATE = /--state\b/i;
export const FLAG_ACTION = /--action\b/i;
export const FLAG_MENU = /--menu\b/i;
export const FLAG_CONFIG = /--config\b/i;
export const FLAG_PROFILE = /--profile\b/i;
export const FLAG_INSTALL_MACRO = /--install-macro\b/i;
export const FLAG_SHOW_SETTINGS = /--show-settings\b/i;
export const FLAG_RESET_SETTINGS = /--reset-settings\b/i;
