// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'CRL';
export const SCHEMA_VERSION = 2;
export const COMMAND = '!crl';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

// Name listener commands are sent as when they are not sent as the roller.
// Version 1 used the same name, so existing macros and filters still see it.
export const CRL_SPEAKER = 'CRL';

// The character whose abilities hold each listener's commands. Version 1
// created it with this name, so existing games keep the same character.
export const STORE_CHARACTER_NAME = 'Customizable Roll Listener';

export const HANDOUT_HELP_NAME = 'Customizable Roll Listener - Help';
export const HANDOUT_DECK_NAME = 'Customizable Roll Listener - Command Deck';
// Journal icon (the handouts' avatar): the plain Customizable-Roll-Listener icon in Roll20's
// file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
// on its image path. Only the webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/506991606/UTz70uZOd3kYSr77efXgxg/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

export const AUTHOR_LINKS = {
  original: {
    name: 'Scott C.',
    profile: 'https://app.roll20.net/users/459831',
    wiki: 'https://wiki.roll20.net/CRL',
  },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Where to read about roll templates and find a sheet's template names.
export const TEMPLATE_LINKS = {
  builtIn: 'https://help.roll20.net/hc/en-us/articles/360037257334-How-to-Make-Roll-Templates',
  dnd5e2014: 'https://help.roll20.net/hc/en-us/articles/360037257834-D-D-5e-OGL-Roll-Templates',
  sheets: 'https://github.com/Roll20/roll20-character-sheets',
};

// Template names of common sheets, shown in the Help handout. A sheet without
// a product name has a translation key (handout.templates.*) instead.
export const COMMON_TEMPLATES = [
  { key: 'anyGame', names: 'default' },
  {
    sheet: 'D&D 5E by Roll20 (2014)',
    names: 'simple, atk, dmg, atkdmg, spell, desc, npcaction, npcfullatk, npcatk, npcdmg',
  },
  { sheet: 'D&D 2024 by Roll20 (Beacon)', names: 'dnd-2024' },
];

// Marks a v2 listener's rules when they are mirrored into its ability description.
export const RULES_MARKER = 'crl';

// Roll results a listener can look for.
export const RESULT_OPTIONS = ['crit', 'fumble', 'success', 'fail'];

// Other names accepted for roll results, including the ones version 1 used.
export const RESULT_ALIASES = {
  crit: 'crit',
  critical: 'crit',
  criticals: 'crit',
  fumble: 'fumble',
  fumbles: 'fumble',
  success: 'success',
  successes: 'success',
  fail: 'fail',
  failure: 'fail',
  failures: 'fail',
};

// Chat message types. Listeners ignore 'api' messages unless they ask for them.
// Beacon sheets (such as D&D 2024) post their rolls as 'advancedroll'.
export const MESSAGE_TYPES = [
  'general',
  'rollresult',
  'gmrollresult',
  'emote',
  'whisper',
  'desc',
  'advancedroll',
  'api',
];

// Template value that matches messages without a roll template.
export const TEMPLATE_NONE = 'none';

export const SPEAKER_OPTIONS = ['crl', 'roller'];
export const LISTENER_SPEAKER_OPTIONS = ['default', 'crl', 'roller'];

// How buttons in listener commands are drawn, and whether their commands are
// hidden from players.
export const BUTTON_OPTIONS = ['roll20', 'crl'];
export const LISTENER_BUTTON_OPTIONS = ['default', ...BUTTON_OPTIONS];
export const LISTENER_HIDE_OPTIONS = ['default', 'on', 'off'];

// Hidden buttons CRL remembers; older ones stop working.
export const MAX_HIDDEN_BUTTONS = 200;

// Default configuration for new installs.
export const DEFAULT_CONFIG = {
  language: DEFAULT_LOCALE,
  enabled: true,
  speaker: 'crl',
  buttonStyle: 'roll20',
  hideButtonCommands: false,
  listenToMods: true,
  showReadyMessage: false,
};

// Global settings, in the order the settings card and Help handout list them.
export const SETTING_KEYS = [
  'enabled',
  'speaker',
  'buttonStyle',
  'hideButtonCommands',
  'listenToMods',
  'language',
  'showReadyMessage',
];

// Settings the One-Click install page can set, and which of them are checkboxes.
export const USEROPTION_KEYS = SETTING_KEYS.filter((key) => key !== 'enabled');
export const CHECKBOX_USEROPTIONS = new Set(['hideButtonCommands', 'showReadyMessage']);

// A new listener matches everything until filters are added.
export const DEFAULT_LISTENER = {
  name: '',
  enabled: true,
  templates: [],
  types: [],
  text: [],
  exclude: [],
  regex: false,
  who: [],
  players: [],
  fields: [],
  results: [],
  total: '',
  natural: '',
  dice: 'auto',
  cooldown: 0,
  stop: false,
  speaker: 'default',
  buttons: 'default',
  hide: 'default',
};

// Limits on what a listener may hold.
export const MAX_NAME_LENGTH = 60;
export const MAX_COOLDOWN_SECONDS = 3600;
export const MAX_TEXT_TERMS = 20;
export const MAX_LIST_ITEMS = 50;

// Loop protection: a listener that fires this many times within the window
// is switched off, because it is almost certainly triggering itself.
export const LOOP_LIMIT = 20;
export const LOOP_WINDOW_MS = 10000;

// The inspector shows at most this many characters of a message's content.
export const INSPECT_CONTENT_LIMIT = 3000;

// Colour palette for chat cards and handouts: the dark-slate house style
// shared by MidNiteShadow7's Mods, with CRL's own gold accent and blue buttons.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#f2b134';
export const COLOR_BUTTON_BG = '#2f6fd6';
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
