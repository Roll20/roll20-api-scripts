// ————— CONSTANTS & STATE —————
// Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.

export const scriptName = '__SCRIPT_NAME__';
/** The character SmartAoE makes for its control token, and the default --controlTokName. */
export const defaultControlTokName = 'AoEControlToken';
export const version = '__BUILD_VERSION__';
export const schemaVersion = '0.1';

export const tokenMarkerURLs = {};

//Default look of the results card: the house palette (dark slate, light text, SmartAoE's orange accent), so it reads
//the same in Roll20's light and dark themes, with the text of the other chat cards. Every value can still be changed
//per AoE with --titleCardBackground etc.
export const defaultParameters = {
  tableborder: '1px solid #4f6276;',
  tablebgcolor: '#19212b',
  tableborderradius: '4px;',
  tableshadow: '1px 1px 3px rgba(0,0,0,0.4);',
  title: 'SmartAoE',
  titlecardbackground: '#1e2733',
  titlecardbottomborder: '2px solid #f4a261;',
  titlefontface: 'inherit',
  titlefontsize: '1.05em',
  titlefontlineheight: '1.2em',
  descriptiontext: '',
  lineheight: 'normal',
  titlefontcolor: '#eef3f8',
  subtitlefontsize: '0.85em',
  subtitlefontface: 'inherit',
  subtitlefontcolor: '#a7b5c3',
  subtitleseperator: ' &' + '#x2666; ',
  bodyfontsize: 'inherit',
  bodyfontface: 'inherit',
  oddrowbackground: '#19212b',
  evenrowbackground: '#222c38',
  oddrowfontcolor: '#e7edf3',
  evenrowfontcolor: '#e7edf3',
  leftsub: '',
  rightsub: '',
  debug: 0,
  hidecard: '0',
  hidetitlecard: '0',
  showresultheader: '0',
  imagewidth: 32,
  imageheight: 32,
  resizeinline: '1',
  dontcheckbuttonsforapi: '0',
  roundup: '0',
  buttonbackground: '#a8401f',
  buttontextcolor: '#FFFFFF',
  buttonbordercolor: '#5d7186',
  dicefontcolor: '#f4a261',
  dicefontsize: '3.0em',
  usehollowdice: '0',
  allowplaintextinrolls: '0',
  whisper: '',
  showfromfornonwhispers: '0',
  allowinlinerollsinoutput: '0',
  nominmaxhighlight: '0',
  disablestringexpansion: '0',
  disablerollvariableexpansion: '0',
  disableparameterexpansion: '0',
  disablerollprocessing: '0',
  disableattributereplacement: '0',
  disableinlineformatting: '0',
  styleTableTag: ' border-collapse:separate; border: solid black 2px; border-radius: 6px; -moz-border-radius: 6px; ',
  styleNormal:
    ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #FFFEA2; border-color: #87850A; color: #000000;',
  styleFumble:
    ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #FFAAAA; border-color: #660000; color: #660000;',
  styleCrit:
    ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #88CC88; border-color: #004400; color: #004400;',
  styleBoth:
    ' text-align: center; font-size: 100%; display: inline-block; font-weight: bold; height: 1em; min-width: 1.75em; margin-top: -1px; margin-bottom: 1px; padding: 0px 2px; border: 1px solid; border-radius: 3px; background-color: #8FA4D4; border-color: #061539; color: #061539;',
};

//Counters for one results card: odd/even row colours and names for unnamed targets
export const cardCounters = { rows: 0, targets: 0 };

/** Starts the row and target counters again for a new results card. */
export const resetCardCounters = function () {
  cardCounters.rows = 0;
  cardCounters.targets = 0;
};

// ————— HOUSE UI: COMMAND, SETTINGS, COLOURS —————

/** The chat command for the menu, settings, spell templates and creating AoEs. */
export const COMMAND = '!smartaoe';

/** Name of the GM-only help handout SmartAoE creates and keeps up to date. */
export const HANDOUT_HELP_NAME = 'SmartAoE — Help & Reference';
// Journal icon (the handout's avatar and the chat card icon): the plain SmartAoE icon in Roll20's file store.
export const HANDOUT_ICON_PATH = '/images/506991622/UiyREC5ekQllPFSj4ul1EQ/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp` : '';

export const AUTHOR_LINKS = {
  original: { name: 'David M. (djmoorehead)', profile: 'https://app.roll20.net/users/3987469' },
  maintainer: {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
  },
};

/** Which edition's spell sizes and grid rule the spell templates use. */
export const SPELL_RULES_OPTIONS = ['2024', '2014'];

/**
 * The control token's colours (--controlTokColor and the setting): each is a reticle image in MidNiteShadow7's Roll20
 * library, but red, the original one. "default" keeps the default token's own image.
 */
export const RETICLES = {
  red: 'https://files.d20.io/images/219939338/Q-RiO5B4NhyaPGwc1YMz9w/thumb.png',
  blue: 'https://files.d20.io/images/511557435/_MCIE-JSbeM2jLqDDQ7ZDg/thumb.png',
  cyan: 'https://files.d20.io/images/511557449/NsOSXke_48CXHMZsS3qAug/thumb.png',
  green: 'https://files.d20.io/images/511557461/0-JxtUoy3bsOkAgRyAPR1Q/thumb.png',
  yellow: 'https://files.d20.io/images/511557480/PiBtee0e1vUiekgkF8-dbg/thumb.png',
  orange: 'https://files.d20.io/images/511557484/c6BGmeVaXStJzDOjt4cGDw/thumb.png',
  purple: 'https://files.d20.io/images/511557487/xP1tKSOdxFCtSsb_QEn8tw/thumb.png',
  pink: 'https://files.d20.io/images/511557494/ZjmPPmyx3aFG4NM8AtnAbw/thumb.png',
  white: 'https://files.d20.io/images/511557502/mlgED54cyVPWnga0uF4WUw/thumb.png',
  black: 'https://files.d20.io/images/511557510/Vl54Yd2tI5hhNw1sLJKP9Q/thumb.png',
};
export const CONTROL_TOKEN_COLORS = ['default', ...Object.keys(RETICLES)];

/**
 * The layers the AoE layer setting offers. "auto" is the map layer in Jumpgate, where squares on the token layer would
 * cover the creatures, and the token layer in Legacy games.
 */
export const AOE_LAYERS = ['auto', 'map', 'tokens', 'foreground'];

/** Who can see the results card: the resultsTo setting, for an AoE without its own --whisperAll. */
export const RESULTS_TO = ['everyone', 'caster', 'gm'];

/** Whose hit points Apply all and --autoApply change: the damageTo setting, for an AoE without its own --damageTo. */
export const DAMAGE_TO = ['everyone', 'npcs'];

/** Default settings for new installs (stored at state.SmartAoE.config). */
export const DEFAULT_CONFIG = {
  language: 'en-US',
  spellRules: '2024',
  spellSlots: false,
  showReadyMessage: false,
  controlTokColor: 'default',
  aoeLayer: 'auto',
  resultsTo: 'everyone',
  damageTo: 'everyone',
  useTokenMod: false,
  defaultParameters: '',
};

/** Settings the GM can change on the Mod's page in the API Scripts screen (One-Click useroptions). */
export const USEROPTION_KEYS = [
  'language',
  'spellRules',
  'spellSlots',
  'showReadyMessage',
  'controlTokColor',
  'aoeLayer',
  'resultsTo',
  'damageTo',
  'useTokenMod',
  'defaultParameters',
];

/** Settings shown in the settings menu and the Help handout, in order, with their kinds. */
export const SETTINGS = [
  ['language', 'locale'],
  ['spellRules', SPELL_RULES_OPTIONS],
  ['spellSlots', 'boolean'],
  ['showReadyMessage', 'boolean'],
  ['controlTokColor', CONTROL_TOKEN_COLORS],
  ['aoeLayer', AOE_LAYERS],
  ['resultsTo', RESULTS_TO],
  ['damageTo', DAMAGE_TO],
  ['useTokenMod', 'boolean'],
  ['defaultParameters', 'parameters'],
];

// Colour palette for chat cards and handouts. The house layout shared by MidNiteShadow7's Mods: dark slate card
// and handout backgrounds with light text, so they read the same in Roll20's light and dark themes; SmartAoE keeps
// its own fiery orange accent.
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#f4a261';
export const COLOR_BUTTON_BG = '#a8401f';
export const COLOR_BUTTON_TEXT = '#ffffff';
export const COLOR_BUTTON_ALT_BG = '#26303c';
export const COLOR_BUTTON_ALT_BORDER = '#5d7186';
export const COLOR_ROW_ALT_BG = '#222c38';
export const COLOR_SUCCESS = '#2f8f3a';
export const COLOR_FAILURE = '#b3261e';
// Error text on the dark card (COLOR_FAILURE is too dark to read there).
export const COLOR_ERROR_ON_CARD = '#ffb4ab';
