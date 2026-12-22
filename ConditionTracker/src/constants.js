export const SCRIPT_NAME = '__SCRIPT_NAME__';
export const SCRIPT_FILE = '__SCRIPT_FILE__';
export const SCRIPT_VERSION = '__BUILD_VERSION__';
export const SCRIPT_LAST_UPDATED = '__BUILD_DATE__';

export { DEFAULT_LOCALE, SUPPORTED_LOCALES, VALID_LOCALES } from './locales/metadata.js';

// House colours shared by MidNiteShadow7's Mods (see GMEyesOnly): the same
// dark slate card, header, border and text everywhere; only the accent and
// the primary button are Condition Tracker's own (its rose and violet).
export const COLOR_HEADER_BG = '#1e2733';
export const COLOR_HEADER_TEXT = '#eef3f8';
export const COLOR_CARD_BG_TOP = '#33414f';
export const COLOR_CARD_BG_BOTTOM = '#19212b';
export const COLOR_BORDER = '#4f6276';
export const COLOR_TEXT = '#e7edf3';
export const COLOR_MUTED = '#a7b5c3';
export const COLOR_ACCENT = '#ff4d6d';
export const COLOR_BUTTON_BG = '#5b21b6';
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

// The Mod's plain 100 px journal icon (memory reference_mod_icon_urls.md):
// the avatar of every handout and the small icon in every chat card header.
export const HANDOUT_ICON_PATH = '/images/506991605/A5AahbmpWT3E-LegPJ63DQ/';
export const HANDOUT_ICON = HANDOUT_ICON_PATH
  ? `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`
  : '';

export const STATE_KEY = SCRIPT_NAME.replaceAll(/\s+/g, '');
export const HANDOUT_NAME = `${SCRIPT_NAME} — Help & Reference`;
// The handout that holds the GM's trigger commands. Its name stays in English
// in every language so that changing the language never loses it.
export const TRIGGERS_HANDOUT_NAME = `${SCRIPT_NAME}: Triggers`;
export const MACRO_NAME = `${STATE_KEY}Wizard`;
export const MACRO_NAME_MULTI_TARGET = `${STATE_KEY}MultiTarget`;
export const MACRO_NAME_REPORT_TOKEN = `${STATE_KEY}ReportToken`;
export const COMMAND = '!condition-tracker';
export const COMMAND_HELP = `${COMMAND} --help`;
export const COMMAND_TRIGGERS = `${COMMAND} --triggers`;
export const COMMAND_PROMPT = `${COMMAND} --prompt`;
export const COMMAND_CUSTOM = `${COMMAND} --custom`;
export const COMMAND_MULTI_TARGET = `${COMMAND} --multi-target`;
export const COMMAND_REPORT_TOKEN = `${COMMAND} --report-token`;
export const TURN_ORDER_PREFIX = `${STATE_KEY}:`;
export const TOKEN_MARKER_SEPARATOR = ',';
export const EMPTY_TURN_ORDER = '[]';
export const VALID_HEALTH_BARS = ['bar1_value', 'bar2_value', 'bar3_value'];
export const BOOLEAN_TEXT = new Set(['true', 'false']);
export const DURATION_UNTIL_REMOVED = 'untilRemoved';
export const DURATION_TURN_END = 'turnEnd';
export const DURATION_ROUNDS = 'rounds';
export const DURATION_TURN_START = 'turnStart';
export const MENU_REMOVE = 'remove';
export const COMMAND_SAVED = `${COMMAND} --saved`;
export const MACRO_NAME_SAVED = `${STATE_KEY}Saved`;
export const COMMAND_CLASSIFY = `${COMMAND} --classify`;
export const MACRO_NAME_CLASSIFY = `${STATE_KEY}Classify`;
export const DEFAULT_MACRO_BODY = `${COMMAND_PROMPT}`;
export const DEFAULT_MULTI_TARGET_MACRO_BODY = `${COMMAND_MULTI_TARGET}`;
export const DEFAULT_REPORT_TOKEN_MACRO_BODY = `${COMMAND_REPORT_TOKEN}`;
export const DEFAULT_SAVED_MACRO_BODY = COMMAND_SAVED;
export const DEFAULT_CLASSIFY_MACRO_BODY = `${COMMAND_CLASSIFY} show`;

export const SAVED_VISIBILITY_PUBLIC = 'public';
export const SAVED_VISIBILITY_MASKED = 'masked';
export const SAVED_VISIBILITY_GM = 'gm';
export const VALID_SAVED_VISIBILITIES = Object.freeze(
  new Set([SAVED_VISIBILITY_PUBLIC, SAVED_VISIBILITY_MASKED, SAVED_VISIBILITY_GM])
);

export const SAVED_SNOOZE_TURN = 'turn';
export const SAVED_SNOOZE_ROUNDS = 'rounds';
export const SAVED_SNOOZE_COMBAT = 'combat';
export const VALID_SNOOZE_SCOPES = Object.freeze(
  new Set([SAVED_SNOOZE_TURN, SAVED_SNOOZE_ROUNDS, SAVED_SNOOZE_COMBAT])
);

// Saved Effects: where an effect belongs. A character's effect follows every
// token of that character; a token's stays with that one token.
export const SAVED_SCOPE_TOKEN = 'token';
export const SAVED_SCOPE_CHARACTER = 'character';
export const VALID_SAVED_SCOPES = Object.freeze(
  new Set([SAVED_SCOPE_TOKEN, SAVED_SCOPE_CHARACTER])
);
// Bucket keys of character-scoped saved effects start with this.
export const SAVED_CHARACTER_PREFIX = 'char:';

// Exhaustion: a levelled Saved Effect in D&D 5e.
export const CONDITION_EXHAUSTION = 'Exhaustion';
export const EXHAUSTION_MAX_LEVEL = 6;
export const EXHAUSTION_RULES_2014 = '2014';
export const EXHAUSTION_RULES_2024 = '2024';
export const EXHAUSTION_RULES_HOMEBREW = 'homebrew';
export const VALID_EXHAUSTION_RULES = Object.freeze([
  EXHAUSTION_RULES_2024,
  EXHAUSTION_RULES_2014,
  EXHAUSTION_RULES_HOMEBREW,
]);

// Triggers: how deep one trigger may set off others before they are stopped.
export const MAX_TRIGGER_DEPTH = 3;
// How long after a trigger's commands are sent a change counts as caused by them.
export const TRIGGER_CHAIN_MS = 3000;

// Canonical custom-effect-type keys — stable across all game systems.
// System profiles choose which subset to surface in the wizard UI.
export const CONDITION_OTHER = 'Other';
export const CONDITION_SPELL = 'Spell';
export const CONDITION_ABILITY = 'Ability';
export const CONDITION_ADVANTAGE = 'Advantage';
export const CONDITION_DISADVANTAGE = 'Disadvantage';

// --attacker value for Advantage/Disadvantage that applies to whoever attacks the target.
export const ATTACKER_ANY = 'any';

// Full set of all canonical custom-effect-type keys (used for validation).
export const CANONICAL_CUSTOM_TYPES = Object.freeze(
  new Set([
    CONDITION_SPELL,
    CONDITION_ABILITY,
    CONDITION_ADVANTAGE,
    CONDITION_DISADVANTAGE,
    CONDITION_OTHER,
  ])
);

// Custom types that always require free-text input via --other.
export const CANONICAL_TEXT_CONDITIONS = Object.freeze(
  new Set([CONDITION_SPELL, CONDITION_ABILITY, CONDITION_OTHER])
);

export const DURATION_OPTIONS = Object.freeze([
  'Until removed',
  'End of target next turn',
  'End of source next turn',
  'Start of source next turn',
  '1 round',
  '2 rounds',
  '3 rounds',
  '10 rounds',
]);
