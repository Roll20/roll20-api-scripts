// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = SCRIPT_NAME;
export const SCHEMA_VERSION = 1;

// One command word only, so no other Mod's command is taken. Derived from the
// Mod's name so a rename is made in script.json alone.
export const COMMAND = `!${SCRIPT_NAME.toLowerCase()}`;

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

export const HANDOUT_HELP_NAME = `${SCRIPT_NAME} - Help`;
// Journal icon (the handout's avatar) and chat-card header icon: the purple
// RowForge icon in Roll20's file store, a 100 pixel copy because Roll20 shows
// the full-size file at the top of an open handout. Roll20 keeps an avatar as
// `.../max.webp?<number>`, so an icon is matched on its image path. Only the
// webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/509885781/srr7N0mDBo8RNSy_ZFYlKQ/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';
// A chat link to this opens a handout in the journal.
export const HANDOUT_URL = 'http://journal.roll20.net/handout/';

export const AUTHOR_LINKS = {
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// The template format (TEMPLATE_FORMAT.md). The attribute names are fixed by
// the format, whatever the Mod is called, so rows made by one Mod can be
// re-applied by another.
export const FORMAT_VERSION = 1;
export const TRACK_FIELD = 'rowforge';
export const MASTER_FIELD = 'rowforge_master';
export const RESERVED_FIELD_PREFIX = 'rowforge';
export const DEFAULT_NAME_PATTERN = '%%ask:Name%%';

// How long one character's attributes are kept in memory between reads.
export const ATTR_CACHE_MS = 1500;
// How many rows a list shows before it says how many more there are.
export const LIST_LIMIT = 40;

export const DEFAULT_SETTINGS = {
  language: 'en-US',
  // The character that holds the masters: a name or an ID. Empty until chosen.
  template: '',
  // Rows on the template character are listed as masters when their name
  // starts with this. Empty lists every row.
  masterPrefix: 'Master',
  // Fields that hold a row's name, first match wins. * stands for any run of characters.
  nameFields: 'name, weapon, spellname, itemname, atkname, title, label, *_name, *_item',
  // Fields that are never copied, unless a master has its own list. * stands for
  // any run of characters. Empty by default: on some sheets the workers do not
  // run for changes made by a Mod, so a row must arrive complete.
  skipFields: '',
  // Fields written when a row is made and never by a re-apply: what the sheet
  // goes on to calculate for itself. A master can have its own list.
  onceFields: '',
  // Whisper the GM a ready card with Menu, Help and Settings buttons each time
  // the API sandbox starts (house pattern: off by default).
  showReadyMessage: false,
};

// Settings that are on or off.
export const BOOLEAN_SETTINGS = Object.freeze(['showReadyMessage']);

// Settings that One-Click install options (script.json useroptions) can set.
export const USEROPTION_KEYS = Object.freeze(['showReadyMessage']);

// House colours shared by MidNiteShadow7's Mods: the dark slate card, border
// and text, with RowForge's own forge orange as the accent and primary button.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#ff8a3d';
export const COLOR_BUTTON_BG = '#c2410c';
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
