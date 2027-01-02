// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'SwapTokenPositions';
export const COMMAND = '!swap-tokens';
export const MACRO_NAME = 'SwapTokens';

// Handout names: this, then names.help or names.deck in the GM's language.
export const HANDOUT_PREFIX = 'SwapTokenPositions - ';
// Journal icon (the handouts' avatar) and the icon in chat card headers, in
// Roll20's file store.
export const HANDOUT_ICON_PATH = '/images/506991623/BH2mS8qE4wD85KEe_iGazQ/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

export const AUTHOR_LINKS = {
  name: 'MidNiteShadow7',
  profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
  github: 'https://github.com/steverobertsuk',
  thread: 'https://app.roll20.net/forum/permalink/12847872/',
};
export const HOWTO_VIDEO_URL = 'https://youtu.be/h6vKrvqYICg';

// Colour palette for chat cards and handouts: the house dark-slate layout
// shared by MidNiteShadow7's Mods, with SwapTokenPositions' own pink and purple.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#ff4d6d';
export const COLOR_BUTTON_BG = '#5b21b6';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';

export const TIME_MIN = 0;
export const TIME_MAX = 10;
// How long tokens moved out of sight stay hidden, at least. A player's screen
// still slides a token to its new place for about 0.85 seconds after a move the
// player could not see, and would show that if the token came back sooner.
export const HIDDEN_MOVE_MS = 1200;

export const ALLOWED_TRAVEL_FX = [
  'none',
  'beam-magic',
  'beam-acid',
  'beam-charm',
  'beam-fire',
  'beam-frost',
  'beam-holy',
  'beam-death',
  'beam-energy',
  'beam-lightning',
];

export const ALLOWED_TRAVEL_MODES = ['normal', 'invisible'];

export const ALLOWED_TOKEN_INPUT_ACCESS_MODES = ['gm-only', 'all-players', 'selected-users'];

export const ALLOWED_POINT_FX = [
  'none',
  'nova-magic',
  'nova-acid',
  'nova-charm',
  'nova-fire',
  'nova-frost',
  'nova-holy',
  'nova-death',
  'burst-magic',
  'burst-acid',
  'burst-charm',
  'burst-fire',
  'burst-frost',
  'burst-holy',
  'burst-death',
  'burst-energy',
  'burst-smoke',
  'explode-magic',
  'explode-acid',
  'explode-charm',
  'explode-fire',
  'explode-frost',
  'explode-holy',
  'explode-death',
  'burn-magic',
  'burn-acid',
  'burn-charm',
  'burn-fire',
  'burn-frost',
  'burn-holy',
  'burn-death',
  'splatter-magic',
  'splatter-acid',
  'splatter-charm',
  'splatter-fire',
  'splatter-frost',
  'splatter-holy',
  'splatter-death',
  'splatter-dark',
  'glow-magic',
  'glow-acid',
  'glow-charm',
  'glow-fire',
  'glow-frost',
  'glow-holy',
  'glow-death',
];

export const FX_PRESETS = {
  portal: {
    originFx: 'nova-magic',
    travelFx: 'beam-magic',
    destinationFx: 'burst-holy',
    originTime: 1,
    travelTime: 1,
    destinationTime: 0.5,
    swapDelay: 0.5,
    destinationDelay: 1,
    travelMode: 'normal',
  },
  lightning: {
    originFx: 'none',
    travelFx: 'beam-holy',
    destinationFx: 'burst-holy',
    originTime: 0,
    travelTime: 0.3,
    destinationTime: 0,
    swapDelay: 0,
    destinationDelay: 0.3,
    travelMode: 'normal',
  },
  shadow: {
    originFx: 'burst-smoke',
    travelFx: 'none',
    destinationFx: 'burst-smoke',
    originTime: 0.5,
    travelTime: 0,
    destinationTime: 0,
    swapDelay: 0.5,
    destinationDelay: 0.5,
    travelMode: 'normal',
  },
  fire: {
    originFx: 'explode-fire',
    travelFx: 'none',
    destinationFx: 'explode-fire',
    originTime: 0.5,
    travelTime: 0,
    destinationTime: 0,
    swapDelay: 0.5,
    destinationDelay: 0.5,
    travelMode: 'normal',
  },
  magic: {
    originFx: 'nova-magic',
    travelFx: 'none',
    destinationFx: 'burst-magic',
    originTime: 0.5,
    travelTime: 0,
    destinationTime: 0,
    swapDelay: 0.5,
    destinationDelay: 0.5,
    travelMode: 'normal',
  },
  transport: {
    originFx: 'glow-magic',
    travelFx: 'none',
    destinationFx: 'glow-magic',
    originTime: 0.55,
    travelTime: 0,
    destinationTime: 0,
    swapDelay: 0.15,
    destinationDelay: 0.05,
    travelMode: 'invisible',
  },
  none: {
    originFx: 'none',
    travelFx: 'none',
    destinationFx: 'none',
    originTime: 0,
    travelTime: 0,
    destinationTime: 0,
    swapDelay: 0,
    destinationDelay: 0,
    travelMode: 'normal',
  },
};

export const ALLOWED_PRESETS = Object.keys(FX_PRESETS);

// The look and timing of a swap: what presets, options and --save work on.
export const SWAP_DEFAULTS = {
  originFx: 'none',
  originTime: 0,
  travelFx: 'none',
  travelTime: 0,
  travelMode: 'normal',
  swapDelay: 0,
  destinationTime: 0,
  destinationDelay: 0,
  destinationFx: 'none',
};
export const SWAP_KEYS = Object.keys(SWAP_DEFAULTS);
export const TIME_KEYS = SWAP_KEYS.filter((key) => typeof SWAP_DEFAULTS[key] === 'number');

// Every setting, in the order the Help handout lists them.
export const DEFAULT_SETTINGS = {
  ...SWAP_DEFAULTS,
  tokenInputAccess: 'gm-only',
  tokenInputUsers: [],
  language: DEFAULT_LOCALE,
  // Whisper the ready card at every sandbox start (house pattern: off).
  showReadyMessage: false,
};

// The values a setting with a fixed list accepts.
export const SETTING_CHOICES = {
  originFx: ALLOWED_POINT_FX,
  travelFx: ALLOWED_TRAVEL_FX,
  destinationFx: ALLOWED_POINT_FX,
  travelMode: ALLOWED_TRAVEL_MODES,
  tokenInputAccess: ALLOWED_TOKEN_INPUT_ACCESS_MODES,
};

// One-Click useroption names and the settings they set.
export const USEROPTIONS = {
  'origin-fx': 'originFx',
  'travel-fx': 'travelFx',
  'destination-fx': 'destinationFx',
  'origin-time': 'originTime',
  'travel-time': 'travelTime',
  'travel-mode': 'travelMode',
  'destination-time': 'destinationTime',
  'swap-delay': 'swapDelay',
  'destination-delay': 'destinationDelay',
  language: 'language',
  showReadyMessage: 'showReadyMessage',
};

// Every command, with the key of its description under help.*. Shared by the
// chat help card and the Help handout; the second list is for the GM.
export const COMMAND_LIST = [
  ['', 'swap'],
  ['--instant', 'instant'],
  [`--preset ${ALLOWED_PRESETS.join('|')}`, 'preset'],
  ['--token1 <name|id> --token2 <name|id>', 'tokens'],
  ['--origin-fx|--travel-fx|--destination-fx <effect>', 'effects'],
  ['--travel-mode normal|invisible', 'mode'],
  [
    '--origin-time|--travel-time|--swap-delay|--destination-time|--destination-delay <0-10>',
    'times',
  ],
  ['--menu', 'menu'],
  ['--help', 'help'],
];
export const GM_COMMAND_LIST = [
  ['--save <options>', 'save'],
  ['--show-settings | --set <setting> <value>', 'settings'],
  ['--check-settings', 'check'],
  ['--reset-settings', 'reset'],
  ['--install-macro', 'macro'],
  ['--token-input-access gm-only|all-players|selected-users', 'access'],
  ['--token-input-users|--token-input-users-remove <name|id,...>', 'users'],
  ['--rebuild-handouts', 'journal'],
];

export const FLAG_HELP = /--help\b/i;
export const FLAG_SHOW_SETTINGS = /--show-settings\b/i;
export const FLAG_CHECK_SETTINGS = /--check-settings\b/i;
export const FLAG_RESET_SETTINGS = /--reset-settings\b/i;
export const FLAG_MENU = /--menu\b/i;
export const FLAG_SETTINGS = /--settings\b/i;
export const FLAG_SET = /--set(?![\w-])/i;
export const FLAG_REBUILD = /--rebuild-handouts\b/i;
export const FLAG_SAVE = /--save\b/i;
export const FLAG_INSTALL_MACRO = /--install-macro\b/i;

export const FLAG_INSTANT = /--instant\b/i;
export const FLAG_PRESET = /--preset\b/i;
export const FLAG_ORIGIN_FX = /--origin-fx\b/i;
export const FLAG_TRAVEL_FX = /--travel-fx\b/i;
export const FLAG_DESTINATION_FX = /--destination-fx\b/i;
export const FLAG_ORIGIN_TIME = /--origin-time\b/i;
export const FLAG_TRAVEL_TIME = /--travel-time\b/i;
export const FLAG_TRAVEL_MODE = /--travel-mode\b/i;
export const FLAG_DESTINATION_TIME = /--destination-time\b/i;
export const FLAG_SWAP_DELAY = /--swap-delay\b/i;
export const FLAG_DESTINATION_DELAY = /--destination-delay\b/i;

export const FLAG_LEGACY_BEAM_FX = /--beam-fx\b/i;
export const FLAG_LEGACY_BURST_FX = /--burst-fx\b/i;
export const FLAG_LEGACY_DURATION = /--duration\b/i;
export const FLAG_LEGACY_MODE = /--mode\b/i;

export const FLAG_TOKEN1 = /--token1\b/i;
export const FLAG_TOKEN2 = /--token2\b/i;

export const FLAG_TOKEN_INPUT_ACCESS = /--token-input-access\b/i;
export const FLAG_TOKEN_INPUT_USERS_REMOVE = /--token-input-users-remove\b/i;
// Negative lookahead prevents matching --token-input-users-remove.
export const FLAG_TOKEN_INPUT_USERS = /--token-input-users(?!-)/i;
