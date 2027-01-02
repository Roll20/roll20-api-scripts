// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'SceneScore';
export const SCHEMA_VERSION = 1;
export const API_VERSION = 1;
export const COMMAND = '!scenescore';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

// The Mod Panel marker: a hidden span the Mod Panel extension looks for.
export const MARKER_PREFIX = 'MODPANEL';
export const PANEL_MOD_ID = 'scenescore';
export const MAX_MARKER_ID = 40;
export const MAX_MARKER_TITLE = 80;
export const MAX_MARKER_INPUT = 400;

// The hidden messages the SceneScore extension reads (see signals.js).
export const SIGNAL_CLASS = 'scenescore-signal';
export const SIGNAL_FORMAT = 1;

// The Mod's icon in Roll20's image store, for card headers and handouts.
export const HANDOUT_ICON_PATH = '/images/511143991/jJwh2TcGS_hkkU1sTogzow/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

export const HANDOUT_HELP_NAME = 'SceneScore - Help';
export const HANDOUT_BOARD_NAME = 'SceneScore - Soundboard';
export const HANDOUT_EXPORT_NAME = 'SceneScore - Export';
export const HANDOUT_IMPORT_NAME = 'SceneScore - Import';

// Limits that keep the saved data and the chat cards a sensible size.
export const MAX_PLAYLISTS = 250;
export const MAX_SOUNDS = 40;
// Sounds in all the playlists together, as they fill the saved data and what the panel is sent.
export const MAX_SOUNDS_IN_ALL = 2000;
export const MAX_TRIGGERS = 500;
export const MAX_NAME = 60;
export const MAX_DELAY = 600;
// Sounds on one chat card, and the soundboard's own groups.
export const SOUNDS_PER_CARD = 8;
// Playlists or triggers on one chat card.
export const ROWS_PER_CARD = 50;
export const MAX_GROUPS = 30;
export const MAX_GROUP_BUTTONS = 60;
export const MAX_OVER = 30;
export const MAX_TRACKS_SENT = 300;
export const MAX_SENT_CUES = 200;
// Effects started in one second, whatever starts them.
export const MAX_EFFECTS_PER_SECOND = 6;
// A video that has "run" this long was left over from an earlier session.
export const STALE_VIDEO_MS = 6 * 60 * 60 * 1000;

// Playlist kinds: background replaces the music; effect plays over the top.
export const KINDS = ['background', 'effect'];
// Whether a playlist plays all its sounds or one, picked at random.
export const PICKS = ['all', 'one'];
// What each listener has a volume for, in the extension.
export const CHANNELS = ['music', 'ambience', 'effects', 'voice'];
export const SOURCES = ['mood', 'element', 'jukebox', 'youtube'];

// What decides the background music, highest first. When one ends, the next
// one down takes over again.
export const SLOTS = ['manual', 'turn', 'combat', 'area', 'split', 'page'];

// Triggers that last (the music plays while they hold), and those that happen.
export const LASTING_TRIGGERS = ['page', 'split', 'combat', 'turn', 'area'];
export const MOMENT_TRIGGERS = [
  'round',
  'death',
  'revive',
  'damage',
  'crit',
  'fumble',
  'text',
  'leave',
  'door',
];
export const TRIGGERS = [...LASTING_TRIGGERS, ...MOMENT_TRIGGERS];
export const WHO = ['any', 'players', 'others'];

export const AUTHOR_LINKS = {
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Default configuration for new installs.
export const DEFAULT_CONFIG = {
  language: DEFAULT_LOCALE,
  hpBar: '1',
  cooldown: 3,
  hiddenTokens: false,
  showReadyMessage: false,
};

// Settings the GM can change on the Mod's page in the API Scripts screen.
export const USEROPTION_KEYS = ['language', 'showReadyMessage'];

// Settings shown in the settings menu, in order, with their kinds.
export const SETTINGS = [
  ['language', 'language'],
  ['hpBar', 'bar'],
  ['cooldown', 'seconds'],
  ['hiddenTokens', 'boolean'],
  ['showReadyMessage', 'boolean'],
];

// How loud each source is for everyone: where it is saved, and the most it can be.
export const OVERALL = {
  syrinscape: { key: 'volume', max: 150 },
  jukebox: { key: 'jukeboxVolume', max: 100 },
  youtube: { key: 'youtubeVolume', max: 100 },
};

// Commands listed by `help`, with their help keys.
export const HELP_COMMANDS = [
  ['', 'menu'],
  ['play|stop <playlist>', 'play'],
  ['auto', 'auto'],
  ['stopall', 'stopall'],
  ['pause|resume', 'pause'],
  ['volume [jukebox|youtube] <0 to 150, or +10>', 'volume'],
  ['playlists', 'playlists'],
  ['new background|effect <name>', 'new'],
  ['add <playlist ID> mood|element <Syrinscape ID> [name]', 'addSyrinscape'],
  ['add <playlist ID> jukebox <track title>', 'addJukebox'],
  ['add <playlist ID> youtube <link> [name]', 'addYoutube'],
  ['sound <playlist ID> <sound ID> volume|loop|delay|channel <value>', 'sound'],
  ['triggers', 'triggers'],
  ['board', 'board'],
  ['press <playlist ID> [sound ID]', 'press'],
  ['export', 'export'],
  ['import', 'import'],
  ['handouts', 'handouts'],
  ['link <players’ link>|off', 'link'],
  ['status', 'status'],
  ['set [<setting> <value>]', 'set'],
  ['help', 'help'],
];

// Colour palette for chat cards. The house layout (every Mod): dark slate
// backgrounds with light text, so they read the same in Roll20's light and
// dark themes; each Mod has its own accent and button colour (SceneScore:
// amber, with white button text at more than 6:1).
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#ffb86b';
export const COLOR_BUTTON_BG = '#964b00';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
