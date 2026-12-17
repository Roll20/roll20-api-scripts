// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'ActionDeck';
export const SCHEMA_VERSION = 1;

// One command word only, so no other Mod's command is taken.
export const COMMAND = '!actiondeck';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

export const HANDOUT_HELP_NAME = 'ActionDeck - Help';
// Journal icon (the handouts' avatar): the purple ActionDeck icon in Roll20's
// file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
// on its image path. Only the webp files exist (thumb.png is a 404).
// Roll20 always shows the full-size file at the top of an open handout, so the
// uploaded image is a 100 pixel copy, not the full artwork.
export const HANDOUT_ICON_PATH = '/images/506991420/7OQwJKQXeUh95nIK-8v5dA/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';
// Opens a handout from a chat link.
export const HANDOUT_URL = 'http://journal.roll20.net/handout/';
// A pack exported for editing is kept in a handout with this name and the pack's ID.
export const HANDOUT_PACK_PREFIX = 'ActionDeck Pack - ';
// How many removed buttons are kept for Undo.
export const RECYCLE_LIMIT = 20;
// Shared decks (no character) are handouts with this in front of their name.
export const SHARED_PREFIX = 'ActionDeck - ';

// Row templates. The format is shared with the RowForge Mod, so the attribute
// names are that format's, whatever Mod wrote them: a row made by one Mod can
// be re-applied by the other.
export const TEMPLATE_FORMAT_VERSION = 1;
export const TEMPLATE_TRACK_FIELD = 'rowforge';
export const TEMPLATE_MASTER_FIELD = 'rowforge_master';
export const TEMPLATE_RESERVED_PREFIX = 'rowforge';
export const TEMPLATE_DEFAULT_NAME = '%%ask:Name%%';
// Fields that can hold a row's name, first match wins, after the one the pack
// gives for the section.
export const TEMPLATE_NAME_FIELDS = Object.freeze([
  'name',
  'weapon',
  'spellname',
  'itemname',
  'atkname',
  'title',
  'label',
]);
// Fields a sheet usually works out for itself, left out of a copy when
// neither the master nor the pack says otherwise.
export const TEMPLATE_SKIP_FIELDS = Object.freeze(['*_roll', '*_roll2', '*_roll3', '*_display']);
// How many rows a list shows before it says how many more there are.
export const TEMPLATE_LIST_LIMIT = 40;

export const AUTHOR_LINKS = {
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// What a deck entry can be.
export const ENTRY_KIND = Object.freeze({
  ROW: 'row',
  // A roll of the character as a whole, such as a skill or a save.
  CHECK: 'check',
  RESOURCE: 'resource',
  COMMAND: 'command',
});

// How a row entry rolls: a card built by ActionDeck, or the sheet's own roll.
export const ENTRY_MODE = Object.freeze({ CARD: 'card', SHEET: 'sheet' });

// How deep attribute references inside attribute values are followed.
export const RESOLVE_DEPTH = 12;
// How long one character's attributes are kept in memory between reads.
export const ATTR_CACHE_MS = 1500;
// How long sheet changes are gathered before a deck is redrawn.
export const REDRAW_DELAY_MS = 600;
// The pause between two decks when several are drawn, so Roll20 sees the
// sandbox is still answering.
export const DRAW_GAP_MS = 50;

export const SETTING_CHOICES = Object.freeze({
  wizardAccess: ['gm', 'players'],
  macroAccess: ['gm', 'players'],
  visibility: ['sheet', 'public', 'gm'],
  speakAs: ['character', 'player'],
  injections: ['honour', 'strip'],
  deckSync: ['ask', 'auto', 'off'],
  deckSharing: ['controllers', 'journal', 'all'],
  handoutEdit: ['none', 'controllers'],
  outcomes: ['gm', 'public', 'off'],
});

export const DEFAULT_SETTINGS = {
  language: 'en-US',
  // Who may add and change deck buttons.
  wizardAccess: 'gm',
  // Who may turn deck buttons into macros.
  macroAccess: 'players',
  // Who sees cards: as the sheet says, everyone, or the GM and the roller.
  visibility: 'sheet',
  speakAs: 'character',
  // Roll-template text typed into sheet fields: honour it (as the sheet's own
  // roll does) or strip it.
  injections: 'honour',
  pack: 'auto',
  // A new row on the sheet: ask the GM, add a button for it, or do nothing.
  deckSync: 'ask',
  // Who sees a deck handout: the character's controllers, everyone who can see
  // the character's journal entry, or all players.
  deckSharing: 'controllers',
  // Who can edit the deck handout's text. Edits do not change the deck and are
  // lost at the next redraw, so this is best left at none.
  handoutEdit: 'none',
  // When a button asks for a target, who is told how the roll went against
  // the target's defence. The defence itself is never shown.
  outcomes: 'gm',
  deckName: 'ActionDeck - {character}',
  // The journal folder the GM keeps decks in. A Mod cannot move journal
  // entries, so ActionDeck only says which decks are outside it. Empty for none.
  deckFolder: 'Action Decks',
  // Row templates: the character that holds the master rows (a name or an ID;
  // empty until chosen), and how the name of a master row starts.
  templateCharacter: '',
  masterPrefix: 'Master',
  // Whisper the GM a ready card with Menu, Help and Settings buttons each time
  // the API sandbox starts (house pattern: off by default).
  showReadyMessage: false,
};

// Settings that are on or off.
export const BOOLEAN_SETTINGS = Object.freeze(['showReadyMessage']);

// Settings that One-Click install options (script.json useroptions) can set.
export const USEROPTION_KEYS = Object.freeze(['showReadyMessage']);

// House colours shared by MidNiteShadow7's Mods: the dark slate card, border
// and text, with ActionDeck's own purple as the accent and primary button.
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
export const COLOR_SUCCESS = '#5fd38d';
export const COLOR_FAILURE = '#ff7b7b';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
