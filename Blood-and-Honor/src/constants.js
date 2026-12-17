// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export const DEFAULT_LOCALE = 'en-US';

// The state key and the public object keep 0.8's name.
export const STATE_KEY = 'BloodAndHonor';
export const SCHEMA_VERSION = 1;

// One command word. Matched without regard to case.
export const COMMAND = '!blood';

// The player ID Roll20 gives chat messages sent by Mods with sendChat.
export const API_PLAYER_ID = 'API';

export const HANDOUT_HELP_NAME = 'Blood and Honor - Help';
// The deck's name is not translated, so it always matches the handout's name.
export const DECK_TITLE = 'Command Deck';
export const HANDOUT_DECK_NAME = `Blood and Honor - ${DECK_TITLE}`;
// Journal icon (the handouts' avatar): a 100 px copy of the Mod's icon in
// MidNiteShadow7's Roll20 library. Roll20 shows it at its own size above the
// handout's text, so it must stay small.
export const HANDOUT_ICON_PATH = '/images/509561435/ivZydemMULtvEVGXk-9euQ/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

export const AUTHOR_LINKS = {
  original: {
    name: 'John C.',
    profile: 'https://app.roll20.net/users/242509/john-c',
    github: 'https://gist.github.com/SplenectomY/097dac3e427ec50f32c9',
    thread: 'https://app.roll20.net/forum/post/1477230/',
  },
  patches: {
    name: 'The Aaron',
    profile: 'https://app.roll20.net/users/104025/the-aaron',
  },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

// What a blood graphic can be.
export const KIND = Object.freeze({ SPATTER: 'spatter', TRAIL: 'trail', POOL: 'pool' });
export const KINDS = Object.values(KIND);
// When a page is over its cap the oldest of these go first, in this order.
export const CAP_ORDER = [KIND.TRAIL, KIND.SPATTER, KIND.POOL];

// How blood graphics are told apart from everything else on the map layer.
export const DECAL_NAME = 'Blood';
export const DECAL_NOTE_PREFIX = 'BloodAndHonor:';
// 0.8 marked its blood with this GM note.
export const LEGACY_DECAL_NOTE = 'blood';

// Default images: Roll20 library uploads, as `<id>/<key>`. The red set is used
// as it is for red blood. The dark-grey set is tinted for every other colour.
export const IMAGE_BASE = 'https://files.d20.io/images/';
export const SPATTER_SLOTS = [
  'spatter1',
  'spatter2',
  'spatter3',
  'spatter4',
  'spatter5',
  'spatter6',
];
export const POOL_SLOTS = ['pool1', 'pool2', 'pool3'];
export const IMAGE_SLOTS = [...SPATTER_SLOTS, ...POOL_SLOTS];
export const DEFAULT_IMAGES = Object.freeze({
  red: {
    pool1: '509531518/MFy9Bxb6D3EGPXO2we9A2w',
    pool2: '509531510/BI76rpkEEqW5t7ALcYeuaA',
    pool3: '509531516/BAUJTH3lnI_4CVUNBQsy8w',
    spatter1: '509531514/Z31isqPa3hy-j_6Uwd0bxA',
    spatter2: '509531517/JWuCiJSn4xZNysVT4AJrJA',
    spatter3: '509531512/BatY_8cJsYZHagMI2h9wdQ',
    spatter4: '509531515/v0e98UrgIyDmgsQdFLu3Tg',
    spatter5: '509531511/DTwk2dHU278rKXCJmXNW_A',
    spatter6: '509531513/hAmq6tdsWnSzcqe4XxYTTw',
  },
  grey: {
    pool1: '509536075/a5RZ-XL6AU2e-EtZmmqQCg',
    pool2: '509536076/Js3eg9dfujKVyGgOsRaF9A',
    pool3: '509536080/J9AyOWRGouGQ6diOfm5HUQ',
    spatter1: '509536079/2nJ0KFzz2tKpc7lCMkbxRA',
    spatter2: '509536077/TOxf9bnlidDs_M1VIZjoKg',
    spatter3: '509536083/nGE8aHwMOlsgRPenCyww0w',
    spatter4: '509536078/WHagpEV9u2Jp7A7_7eEOrg',
    spatter5: '509536081/reaM91CqNHhB94Zt1BRgJQ',
    spatter6: '509536082/LgcPZpsOPOzDtghbTdDmRQ',
  },
});
// The grey set's middle brightness. Roll20 shows (image + tint) / 2, so the
// tint for a wanted colour is 2 x wanted - this.
export const GREY_MID = 55;
// Most further images of each kind.
export const MAX_EXTRA_IMAGES = 20;

// Named blood colours. Red is the red image set with no tint.
export const COLOUR_NAMES = Object.freeze({
  red: '#a00000',
  green: '#3a7d2c',
  black: '#1c1c1c',
  blue: '#2b4fb5',
  purple: '#6a2c91',
  orange: '#d9731a',
  yellow: '#cdb11f',
  white: '#e6e6e6',
});
export const DEFAULT_COLOUR = 'red';

// Blood levels: at or below this percentage of maximum hit points, this amount.
export const AMOUNT_NAMES = ['light', 'moderate', 'heavy'];
export const LEVEL_AMOUNTS = [...AMOUNT_NAMES, 'off'];
export const MAX_LEVELS = 5;
export const DEFAULT_LEVELS = Object.freeze([
  { percent: 50, amount: 'light' },
  { percent: 30, amount: 'moderate' },
  { percent: 10, amount: 'heavy' },
]);

// What each amount means: fewest and most spatters on a hit, size as a
// percentage of the token's width, chance on a hit and chance of a trail on a move.
export const AMOUNT_FIELDS = ['min', 'max', 'size', 'hit', 'move'];
export const AMOUNT_RANGES = Object.freeze({
  min: [1, 5],
  max: [1, 5],
  size: [25, 300],
  hit: [0, 100],
  move: [0, 100],
});
export const DEFAULT_AMOUNTS = Object.freeze({
  light: { min: 1, max: 1, size: 50, hit: 50, move: 25 },
  moderate: { min: 1, max: 2, size: 100, hit: 75, move: 50 },
  heavy: { min: 2, max: 3, size: 150, hit: 100, move: 100 },
});

// Sizes as a share of the token's width.
// The puddle fills about 80% of a pool image, so a pool must be well over a token wide to show
// around it.
export const POOL_SIZE = 2.5;
export const TRAIL_SIZE = 0.5;
// A hit's size runs from this share of the amount's size (a scratch) to this
// share (the whole of the token's hit points in one blow).
export const HIT_SIZE_MIN = 0.75;
export const HIT_SIZE_MAX = 1.25;

// One token leaves no second trail within this time.
export const TRAIL_COOLDOWN_MS = 2000;
// Roll20's grid cell at snapping increment 1.
export const CELL_PX = 70;

// Blood is removed in batches so a client is never asked to redraw hundreds
// of graphics at once.
export const REMOVE_BATCH = 25;
export const REMOVE_INTERVAL_MS = 200;
export const RESURFACE_DELAY_MS = 1000;
export const LIFETIME_CHECK_MS = 60000;
// After a Mod command, hit points are looked at again at these times, for
// Mods that change a bar without telling anyone (AlterBars rolls dice first).
export const BAR_CHECK_DELAYS_MS = [400, 1500, 4000];

export const SETTING_CHOICES = Object.freeze({
  hpBar: ['auto', '1', '2', '3'],
  bleeders: ['all', 'players', 'npcs', 'selected'],
  poolOn: ['zero', 'dead'],
});

// Whole-number settings and their ranges.
export const NUMBER_SETTINGS = Object.freeze({
  trailSpacing: [1, 10],
  trailMax: [1, 20],
  pageCap: [10, 500],
  lifetime: [0, 1440],
});

// Default settings for new installs.
export const DEFAULT_SETTINGS = Object.freeze({
  language: DEFAULT_LOCALE,
  enabled: true,
  hpBar: 'auto',
  followBloodied: false,
  bleeders: 'all',
  spatter: true,
  trail: true,
  pool: true,
  trailSpacing: 2,
  trailMax: 6,
  poolOn: 'zero',
  pageCap: 150,
  lifetime: 0,
  colour: DEFAULT_COLOUR,
  playersClear: false,
  watch: true,
  // Off by default (house pattern); a first install still gets the welcome card.
  showReadyMessage: false,
});

// Settings shown as on/off switches.
export const BOOLEAN_SETTINGS = [
  'enabled',
  'followBloodied',
  'spatter',
  'trail',
  'pool',
  'playersClear',
  'watch',
  'showReadyMessage',
];

// Colour palette for chat cards and handouts: the house layout shared by
// MidNiteShadow7's Mods (dark slate), with Blood and Honor's own purple for
// the accent and the main buttons.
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
