// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'CreatureGen';
export const SCHEMA_VERSION = 1;
// 1.32 kept its choices in these state keys. They name card designs that no
// longer exist, so they are read once and dropped.
export const LEGACY_STATE_KEYS = ['cgen_design', 'cgen_attack'];

// One command word, matched without regard to case. 1.32 wrote it
// "!CreatureGen", so existing macros keep working.
export const COMMAND = '!creaturegen';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
// Every command, with the key of its description under help.*. Shared by the
// help card and the Help handout.
export const COMMAND_LIST = [
  ['', 'import'],
  ['--name <name>', 'name'],
  ['--player <player>', 'player'],
  ['--from-handout <handout>', 'fromHandout'],
  ['--update', 'update'],
  ['menu', 'menu'],
  ['config [setting value]', 'config'],
  ['template <sheet> [name]', 'template'],
  ['check', 'check'],
  ['deck', 'deck'],
  ['help', 'help'],
  ['act <character ID> <action>', 'act'],
];

export const API_PLAYER_ID = 'API';

export const HANDOUT_HELP_NAME = 'CreatureGen - Help';
// The deck's name is not translated, so it always matches the handout's name.
export const DECK_TITLE = 'Command Deck';
export const HANDOUT_DECK_NAME = `CreatureGen - ${DECK_TITLE}`;
// The sheet template check's report.
export const HANDOUT_CHECK_NAME = 'CreatureGen - Check';
// A custom sheet template is a handout with this name before the template's name.
export const PROFILE_HANDOUT_PREFIX = 'CreatureGen Template: ';
// Journal icon (the handouts' avatar): the 100 px purple Mod icon in
// MidNiteShadow7's Roll20 library (Mod Artwork / Mod Journal Icons).
export const HANDOUT_ICON_PATH = '/images/509616481/b7NQKlN5ZHbW3Yy34Y-fjw/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

export const AUTHOR_LINKS = {
  original: {
    name: 'Ken L.',
    github: 'https://github.com/RPGKenL',
    thread: 'https://app.roll20.net/forum/post/1669505/',
  },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Attribute names. 1.32 used the same CGen_ names, so macros written against
// them keep working.
export const ATTR_PREFIX = 'CGen_';
export const ATTR_DATA = 'CGen_data';
// Marks a character CreatureGen made (1.32 set it to "true").
export const ATTR_MARK = 'CGen_CGEN';

// Rule links.
export const LINK_SITES = Object.freeze({
  aon: {
    spell: 'https://aonprd.com/SpellDisplay.aspx?ItemName=',
    feat: 'https://aonprd.com/FeatDisplay.aspx?ItemName=',
    skill: 'https://aonprd.com/Skills.aspx?ItemName=',
    search: 'https://aonprd.com/Search.aspx?Query=',
  },
  d20pfsrd: {
    spell: 'https://www.d20pfsrd.com/?s=',
    feat: 'https://www.d20pfsrd.com/?s=',
    skill: 'https://www.d20pfsrd.com/?s=',
    search: 'https://www.d20pfsrd.com/?s=',
  },
});

// Roll20's grid cell at snapping increment 1.
export const CELL_PX = 70;

// Squares a creature of each size takes up when the statblock gives no Space.
export const SIZE_SQUARES = Object.freeze({
  Fine: 0.5,
  Diminutive: 0.5,
  Tiny: 0.5,
  Small: 1,
  Medium: 1,
  Large: 2,
  Huge: 3,
  Gargantuan: 4,
  Colossal: 6,
});

// Imports of several tokens run one at a time with this gap, so one large
// batch cannot hold up the sandbox.
export const QUEUE_GAP_MS = 50;
// A journal dragged onto the map gets its represents and bars a moment after
// the add:graphic event, so the token is looked at after this delay.
export const ADD_GRAPHIC_DELAY_MS = 100;

export const SETTING_CHOICES = Object.freeze({
  hpBar: ['1', '2', '3', 'none'],
  acBar: ['1', '2', '3', 'none'],
  hitPoints: ['average', 'roll'],
  shareJournals: ['match', 'name', 'never'],
  rollsTo: ['gm', 'public'],
  cardStyle: ['full', 'compact'],
  links: ['aon', 'd20pfsrd', 'off'],
});

// Default settings for new installs.
export const DEFAULT_SETTINGS = Object.freeze({
  language: DEFAULT_LOCALE,
  hpBar: '1',
  acBar: '3',
  hitPoints: 'average',
  playersSeeHp: false,
  showName: true,
  resize: true,
  vision: true,
  defaultToken: true,
  shareJournals: 'match',
  rollsTo: 'gm',
  cardStyle: 'full',
  critConfirm: true,
  links: 'aon',
  profile: 'none',
  showReadyMessage: false,
});

// Settings shown as on/off switches.
export const BOOLEAN_SETTINGS = [
  'playersSeeHp',
  'showName',
  'resize',
  'vision',
  'defaultToken',
  'critConfirm',
  'showReadyMessage',
];

// Colour palette for chat cards and handouts: the slate layout shared by
// MidNiteShadow7's Mods, with CreatureGen's own purple accent and buttons.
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
// Roll results: a plain roll, a critical threat and a confirmed critical.
export const COLOR_ROLL_BG = '#3b2f6b';
export const COLOR_THREAT = '#f2c94c';
export const COLOR_CRIT = '#eb5757';
export const COLOR_FUMBLE = '#828282';
