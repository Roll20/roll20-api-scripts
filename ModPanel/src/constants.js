// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'ModPanel';
export const SCHEMA_VERSION = 1;
export const COMMAND = '!modpanel';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

// The Mod Panel marker: a hidden span the browser extension looks for.
// <span style="display:none">MODPANEL|<mod>|<key>|<title></span>
export const MARKER_PREFIX = 'MODPANEL';
// The mod id ModPanel uses for its own cards.
export const PANEL_MOD_ID = 'modpanel';
// Longest mod id, key and title a marker keeps.
export const MAX_MARKER_ID = 40;
export const MAX_MARKER_TITLE = 80;
// Longest text looked at before cleaning, so the cleaning stays cheap.
export const MAX_MARKER_INPUT = 400;

// The second sender name used by the unmarked test whispers, for the
// extension's "Always move cards from these senders" setting.
export const PLAIN_SENDER = 'ModPanel Test Sender';
// Steps in the test wizard.
export const WIZARD_STEPS = 3;
// Highest value on the test status card.
export const STATUS_MAX = 50;

// Handouts.
export const HANDOUT_HELP_NAME = 'ModPanel - Help';
// The Mod's icon: in every card's header, and the Help handout's avatar (its
// journal icon). Roll20 keeps an avatar as `.../max.webp?<number>`, so an icon
// is matched on its image path. Only the webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/511287114/smF3xTozXhYdOuFTBe7zcA/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

export const AUTHOR_LINKS = {
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Where to get the extension: the browser, and its store's name and page (not translated).
export const STORE_LINKS = [
  {
    browser: 'Chrome',
    name: 'Chrome Web Store',
    url: 'https://chromewebstore.google.com/detail/mod-panel-for-roll20/opkeelgblgfeianjifppgbolfennkooi',
  },
  {
    browser: 'Microsoft Edge',
    name: 'Microsoft Edge Add-ons',
    url: 'https://microsoftedge.microsoft.com/addons/detail/mod-panel-for-roll20/elbpdnkepndneekifepkopcikbakbgpn',
  },
  {
    browser: 'Firefox 140+',
    name: 'Firefox Add-ons',
    url: 'https://addons.mozilla.org/firefox/addon/mod-panel-for-roll20/',
  },
];

// Default configuration for new installs.
export const DEFAULT_CONFIG = {
  language: DEFAULT_LOCALE,
  allowPlayerTest: true,
  showReadyMessage: false,
};

// Settings the GM can change on the Mod's page in the API Scripts screen.
export const USEROPTION_KEYS = ['language', 'allowPlayerTest', 'showReadyMessage'];

// Settings shown in the settings menu, in order, with their kinds.
export const SETTINGS = [
  ['language', 'locale'],
  ['allowPlayerTest', 'boolean'],
  ['showReadyMessage', 'boolean'],
];

// Commands listed by `help` and the Help handout, with their help keys.
export const HELP_COMMANDS = [
  ['', 'menu'],
  ['test', 'test'],
  ['test wizard | status | note | plain | public', 'testParts'],
  ['set [<setting> <value>]', 'set'],
  ['journal rebuild', 'journal'],
  ['help', 'help'],
];

// Colour palette for chat cards and handouts. The house layout (every Mod):
// dark slate card and handout backgrounds with light text, so they read the
// same in Roll20's light and dark themes; each Mod has its own accent and
// button colour (ModPanel: teal; white on the button colour is 4.8:1).
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#7fd8cc';
export const COLOR_BUTTON_BG = '#267f74';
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
