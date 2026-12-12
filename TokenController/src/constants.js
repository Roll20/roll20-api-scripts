// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

export const STATE_KEY = 'TokenController';
export const SCHEMA_VERSION = 5;
export const COMMAND = '!tokencontroller';

// v4 command prefixes. Both accept the v4 subcommands as well as the v5 ones,
// so existing macros and the T-Cntrl_ macros keep working.
export const LEGACY_PREFIXES = ['!tc', '!token-control'];

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

export const HANDOUT_HELP_NAME = 'TokenController - Help';
export const HANDOUT_DECK_NAME = 'TokenController - Command Deck';
// Journal icon (the handouts' avatar): the plain TokenController icon in Roll20's
// file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
// on its image path. Only the webp files exist (thumb.png is a 404).
export const HANDOUT_ICON_PATH = '/images/506991626/TsIVLXHTBtAe-MK1UsJ0iQ/';
export const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

// v4 created this handout visible to every player. It is replaced by the
// GM-only Help handout on upgrade.
export const LEGACY_HANDOUT_NAME = 'TokenController Usage Guide';

export const AUTHOR_LINKS = {
  original: {
    name: 'Developesque',
    profile: 'https://app.roll20.net/users/6975764',
    patreon: 'https://www.patreon.com/Developesque',
  },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// Roll20 layer identifiers.
export const LAYER_TOKEN = 'objects';
export const LAYER_GM = 'gmlayer';

// Roll20 object types for drawn shapes. Jumpgate draws pathv2; Legacy draws path.
export const PATH_TYPE_LEGACY = 'path';
export const PATH_TYPE_V2 = 'pathv2';

// Roll20 pages measure width and height in 70 px units.
export const PAGE_UNIT_PX = 70;

// Route kinds: a step code ("U2R2D2L2"), a list of waypoints, or an area to
// bounce around inside.
export const ROUTE_KIND_CODE = 'code';
export const ROUTE_KIND_WAYPOINTS = 'waypoints';
export const ROUTE_KIND_AREA = 'area';

// Waypoint anchors: fixed to a page (drawn routes) or relative to where the
// token starts (recorded routes).
export const ANCHOR_PAGE = 'page';
export const ANCHOR_TOKEN = 'token';

// Option lists for settings and route options.
export const ROUTE_MODE_OPTIONS = ['loop', 'pingpong', 'once'];
export const MOVEMENT_OPTIONS = ['cell', 'segment'];
export const FACING_OPTIONS = ['off', 'up', 'down', 'left', 'right'];
export const COMBAT_DETECTION_OPTIONS = ['tracker', 'manual', 'both'];
export const COMBAT_BEHAVIOUR_OPTIONS = ['pause', 'step', 'ignore'];
export const LOCK_MODE_OPTIONS = ['native', 'revert', 'freeze'];
export const FOLLOW_MODE_OPTIONS = ['trail', 'formation'];
export const MANUAL_MOVE_OPTIONS = ['continue', 'stop'];
export const MARKER_ACTION_OPTIONS = ['stop', 'reset'];
export const WALL_MODE_OPTIONS = ['ignore', 'hold', 'turn'];
export const WALL_CHECK_OPTIONS = ['centre', 'width'];
export const WALL_PASS_OPTIONS = ['block', 'pass'];

// Default configuration for new installs. Upgraded v4 games keep their own values.
export const DEFAULT_CONFIG = {
  language: DEFAULT_LOCALE,
  interval: 2000,
  movement: 'cell',
  facing: 'off',
  combatDetection: 'both',
  combatBehaviour: 'pause',
  lockMode: 'native',
  lockMarker: 'none',
  followMode: 'trail',
  manualMove: 'continue',
  stopMarkers: 'none',
  markerAction: 'stop',
  wallMode: 'ignore',
  wallCheck: 'centre',
  oneWayWalls: 'block',
  transparentWalls: 'block',
  buttonStep: 1,
  showReadyMessage: false,
};

// Settings the GM can change on the Mod's page in the API Scripts screen.
export const USEROPTION_KEYS = [
  'language',
  'movement',
  'facing',
  'combatDetection',
  'combatBehaviour',
  'lockMode',
  'followMode',
  'showReadyMessage',
];

// Limits that keep a command from creating unreasonable work.
export const MIN_INTERVAL = 250;
export const MAX_INTERVAL = 600000;
export const MAX_STEP_DISTANCE = 100;
export const MAX_WAIT = 100;
export const MAX_TRACK_FRAMES = 5000;
export const MAX_NAME_LENGTH = 100;
export const MAX_BUTTON_STEP = 20;
export const MAX_TOKENS_PER_ROUTE = 500;

// How often the scheduler wakes up to check which patrols are due. Each patrol
// keeps its own due time, so routes can run at their own intervals.
export const SCHEDULER_TICK_MS = 250;

// Followers in trail mode step into the leader's previous positions; this is
// how many positions each leader remembers.
export const TRAIL_LENGTH = 50;

// A single-file follower may stand a little nearer than its full gap: hex rows
// are about 4% closer than a cell, and one-square tokens should still get a
// single step each there.
export const SINGLE_FILE_SLACK = 0.9;

// Points closer than this (in pixels) are treated as the same place.
export const POSITION_EPSILON = 0.5;

// Commands listed by `help` and the Help handout, with their help keys.
export const HELP_COMMANDS = [
  ['', 'menu'],
  ['start <route>', 'start'],
  ['stop [<route>|all]', 'stop'],
  ['reset [<route>|all]', 'reset'],
  ['pause / resume', 'pause'],
  ['lock / unlock', 'lock'],
  ['leader', 'leader'],
  ['follow [<leader>]', 'follow'],
  ['unfollow', 'unfollow'],
  ['add <name> <code>', 'add'],
  ['edit <route> <code>', 'edit'],
  ['draw <name>', 'draw'],
  ['bounce <name>', 'bounce'],
  ['record <name>', 'record'],
  ['route <route> <option> <value>', 'route'],
  ['show <route>', 'show'],
  ['rename <route> <new name>', 'rename'],
  ['copy <route> <new name>', 'copy'],
  ['remove <route>', 'remove'],
  ['start | stop | reset | lock | unlock | remove --ids <id;id;…>', 'ids'],
  ['list [routes|tokens]', 'list'],
  ['examples', 'examples'],
  ['export [<route>]', 'export'],
  ['import <json>', 'import'],
  ['combat on|off', 'combat'],
  ['set [<setting> <value>]', 'set'],
  ['calibrate / calibrate reset', 'calibrate'],
  ['status', 'status'],
  ['journal rebuild', 'journal'],
  ['help', 'help'],
];

// v4's built-in example paths, offered again by `examples`. Each is named in
// the language in use (examples.<key>); name is v4's English name.
export const EXAMPLE_ROUTES = [
  { key: 'square', name: 'Square', code: 'U2R2D2L2' },
  { key: 'bigSquare', name: 'Big Square', code: 'U3R3D3L3' },
  { key: 'horizontal', name: 'Horizontal', code: 'R4L4' },
  { key: 'vertical', name: 'Vertical', code: 'U4D4' },
  { key: 'rectangle', name: 'Rectangle', code: 'U1R2D1L2' },
  { key: 'pauseSquare', name: 'Pause Square', code: 'U2WR2WD2WL2W' },
  { key: 'zigzag', name: 'Zigzag', code: 'U1R1U1R1D1L1D1L1' },
  { key: 'diamond', name: 'Diamond', code: 'UR2DR2DL2UL2' },
  { key: 'blinker', name: 'Blinker', code: 'S' },
  { key: 'tPatrol', name: 'T-Patrol', code: 'U3U0WWR2R0WWL4WWR2D3WW' },
  { key: 'figure8', name: 'Figure-8', code: 'R2U2L2D2L2U2R2D2' },
];

// Colour palette for chat cards and handouts.
// House colours shared by MidNiteShadow7's Mods; only the accent and the
// primary button are TokenController's own.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#f6ae2d';
export const COLOR_BUTTON_BG = '#33658a';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_WARNING_BG = '#fef3c7';
export const COLOR_WARNING_BORDER = '#92400e';
export const COLOR_WARNING_TEXT = '#92400e';
export const COLOR_ERROR_BG = '#fee2e2';
export const COLOR_ERROR_BORDER = '#991b1b';
export const COLOR_ERROR_TEXT = '#991b1b';
