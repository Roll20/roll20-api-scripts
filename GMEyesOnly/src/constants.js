// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'GMEyesOnly';
export const SCHEMA_VERSION = 1;
export const COMMAND = '!eyesonly';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

// Roll20's chat commands and the message types they arrive as.
export const MODE_SECRET = 'sr';
export const MODE_SUPER = 'ssr';
export const MODES = [MODE_SECRET, MODE_SUPER];
export const SECRET_TYPES = {
  secretrollresult: MODE_SECRET,
  supersecretrollresult: MODE_SUPER,
};

// Whether the game's client shows Roll20's own secret roll cards.
export const SUPPORT_UNKNOWN = 'unknown';
export const SUPPORT_YES = 'yes';
export const SUPPORT_NO = 'no';

// The client check: a macro whose /sr runs in the clicker's own browser.
export const CHECK_MACRO_NAME = 'EyesOnlyCheck';
export const CHECK_LABEL = 'GMEyesOnly check';
export const CHECK_ACTION = `/sr 1d1[${CHECK_LABEL}]`;

// How long to wait for a roll sent with /sr to come back through chat:message.
export const ROLL_TIMEOUT_MS = 8000;

// Handouts.
export const HANDOUT_HELP_NAME = 'GMEyesOnly - Help';
export const HANDOUT_DECK_NAME = 'GMEyesOnly - Command Deck';
export const HANDOUT_PARTY_NAME = 'GMEyesOnly - Party';
export const HANDOUT_LOG_NAME = 'GMEyesOnly - Secret Rolls Log';
export const HANDOUT_TRAY_NAME = 'GMEyesOnly - Secret Dice Tray';
export const HANDOUT_SUPER_TRAY_NAME = 'GMEyesOnly - Super-Secret Dice Tray';
// Journal icon (the handouts' avatar): the 100 px purple icon in Roll20's file store
export const HANDOUT_ICON_PATH = '/images/509621163/h8t4r26_J6tNBW2QErNouw/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

export const AUTHOR_LINKS = {
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Dice tray: dice sizes by row and how many dice by column.
export const TRAY_DICE = [4, 6, 8, 10, 12, 20, 100];
export const TRAY_COUNTS = [1, 2, 3, 4, 5, 6];
export const MAX_DICE = 100;
export const MAX_SIDES = 1000;
export const MAX_MODIFIER = 1000;
export const MAX_DC = 100;

// Settings: option lists.
export const ASK_DC_OPTIONS = ['always', 'group', 'never'];
export const REVEAL_TO_OPTIONS = ['roller', 'all'];
export const DEATH_RECORD_OPTIONS = ['sheet', 'off'];
export const TRIGGER_ONCE_OPTIONS = ['each', 'first', 'always'];
export const PACK_OPTIONS = ['auto', 'generic', 'dnd5e', 'pf2e'];

// Default configuration for new installs.
export const DEFAULT_CONFIG = {
  language: DEFAULT_LOCALE,
  pack: 'auto',
  defaultMode: MODE_SECRET,
  playerSuperSecret: false,
  askDc: 'group',
  askOptions: true,
  revealEvery: false,
  revealTo: 'roller',
  showDcOnReveal: true,
  groupRoll20Cards: false,
  playerTray: false,
  logSize: 50,
  deathSaveRecord: 'sheet',
  deathSavePrompt: true,
  deathSaveTurn: false,
  triggerOnce: 'each',
  showReadyMessage: false,
};

// Settings the GM can change on the Mod's page in the API Scripts screen.
export const USEROPTION_KEYS = [
  'language',
  'pack',
  'playerSuperSecret',
  'playerTray',
  'showReadyMessage',
];

// Settings shown in the settings menu, in order, with their kinds.
export const SETTINGS = [
  ['language', 'locale'],
  ['pack', PACK_OPTIONS],
  ['defaultMode', MODES],
  ['playerSuperSecret', 'boolean'],
  ['askDc', ASK_DC_OPTIONS],
  ['askOptions', 'boolean'],
  ['revealEvery', 'boolean'],
  ['revealTo', REVEAL_TO_OPTIONS],
  ['showDcOnReveal', 'boolean'],
  ['groupRoll20Cards', 'boolean'],
  ['playerTray', 'boolean'],
  ['logSize', 'number'],
  ['deathSaveRecord', DEATH_RECORD_OPTIONS],
  ['deathSavePrompt', 'boolean'],
  ['deathSaveTurn', 'boolean'],
  ['triggerOnce', TRIGGER_ONCE_OPTIONS],
  ['showReadyMessage', 'boolean'],
];
export const MAX_LOG_SIZE = 500;

// How many recent rolls are kept for Reveal and Re-roll.
export const MAX_KEPT_ROLLS = 200;

// D&D 5e death saves: three of either ends it.
export const DEATH_SAVES_NEEDED = 3;
export const DND_SUCCESS_FIELDS = ['deathsave_succ1', 'deathsave_succ2', 'deathsave_succ3'];
export const DND_FAILURE_FIELDS = ['deathsave_fail1', 'deathsave_fail2', 'deathsave_fail3'];
export const BEACON_STORE_ATTR = 'store';

// Commands listed by `help` and the Help handout, with their help keys.
export const HELP_COMMANDS = [
  ['', 'menu'],
  ['roll <group> <roll> [--dc N] [--adv|--dis] [--mod N] [--sr|--ssr]', 'roll'],
  ['roll … --ids <token;token;…>', 'ids'],
  ['dice <dice> [--sr|--ssr]', 'dice'],
  ['group <group> <roll> [--dc N]', 'group'],
  ['party', 'party'],
  ['deathsaves', 'deathsaves'],
  ['reveal <roll> [all]', 'reveal'],
  ['reroll <roll>', 'reroll'],
  ['log [clear]', 'log'],
  ['tray', 'tray'],
  ['trigger set <group> <roll> [--dc N] [--once each|first|always] [--radius N]', 'triggerSet'],
  ['trigger clear | trigger list | trigger reset', 'trigger'],
  ['check', 'check'],
  ['set [<setting> <value>]', 'set'],
  ['status', 'status'],
  ['journal rebuild', 'journal'],
  ['help', 'help'],
];

// Colour palette for chat cards and handouts. The house layout (every Mod):
// dark slate card and handout backgrounds with light text, so they read the
// same in Roll20's light and dark themes; each Mod has its own accent and
// button colour (GMEyesOnly: violet).
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#c4a6ff';
export const COLOR_BUTTON_BG = '#6a4fb3';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_SUCCESS = '#5fd38d';
export const COLOR_FAILURE = '#ff7b7b';
export const COLOR_SPECIAL = '#f2c94c';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
