import {
  ADAM_VERSION,
  ADAM_LAST_UPDATED,
  ALLOWED_STATES,
  COMMAND,
  DIRECTIONS,
  HANDOUT_HELP_NAME,
} from './constants.js';
import { getSettings } from './state.js';
import {
  whisperSender,
  buildButtonGrid,
  buildCommandHelp,
  buildNote,
  button,
  buildSectionLabel,
} from './messages.js';
import { t, keepBlockLtr } from './i18n.js';

/**
 * The command reference, shown in the chat help and the Help handout.
 * Help text is in English for all locales: it is technical documentation
 * whose command words only make sense in English.
 *
 * Each section: [title, note or '', [[command, description], ...]].
 */
export const HELP_SECTIONS = [
  [
    'Movement',
    `Directions: ${DIRECTIONS.join(', ')} (or full names: north, northeast, etc.)`,
    [[`${COMMAND} --move <direction>`, 'Move the selected token one step.']],
  ],
  ['Facing', '', [[`${COMMAND} --face <direction>`, 'Rotate the token without moving it.']]],
  [
    'State',
    `States: ${ALLOWED_STATES.join(', ')}`,
    [
      [`${COMMAND} --state <state>`, 'Set the token movement or action state.'],
      [`${COMMAND} --action <action>`, 'Alias for state. Also accepts: spellcast, mage-hand.'],
    ],
  ],
  ['Menu', '', [[`${COMMAND} --menu`, 'Open the A.D.A.M. control deck for the selected token.']]],
  [
    'Configuration (GM)',
    '',
    [
      [`${COMMAND} --config`, 'Show the current settings.'],
      [`${COMMAND} --config grid-size <n>`, 'Pixels per grid square (default: 70).'],
      [`${COMMAND} --config move-distance <n>`, 'Squares per move step (default: 1).'],
      [`${COMMAND} --config auto-face <on|off>`, 'Rotate the token on move (default: on).'],
      [`${COMMAND} --config humour <on|off>`, 'Easter egg responses (default: on).'],
      [`${COMMAND} --config language <locale>`, 'Output language (e.g. fr, de, ja).'],
      [
        `${COMMAND} --config profile-creation-mode <mode>`,
        'Who can create profiles: gm-only (default), gm-approved, all-users.',
      ],
      [`${COMMAND} --config reset`, 'Reset all settings to factory defaults.'],
    ],
  ],
  [
    'Animated Token Profiles',
    'Profiles map token state + facing direction to rollable token side numbers.',
    [
      [`${COMMAND} --profile list`, 'List all configured profiles.'],
      [`${COMMAND} --profile show`, 'Show the profile assigned to the selected token.'],
      [`${COMMAND} --profile create <id> <displayName>`, 'Create a new empty profile.'],
      [
        `${COMMAND} --profile edit-side <id> <state> <north|south> <n>`,
        'Set a side mapping in a profile.',
      ],
      [`${COMMAND} --profile rename <id> <name>`, 'Rename a profile.'],
      [`${COMMAND} --profile delete <id>`, 'Delete a profile.'],
      [`${COMMAND} --profile assign <id>`, 'Assign a profile to the selected token.'],
      [`${COMMAND} --profile remove`, 'Remove the profile from the selected token.'],
    ],
  ],
  [
    'GM-approved draft workflow',
    '',
    [
      [`${COMMAND} --profile draft <id> <name>`, 'Submit a profile draft for GM review.'],
      [
        `${COMMAND} --profile draft-side <id> <state> <north|south> <n>`,
        'Add a side mapping to a draft.',
      ],
      [`${COMMAND} --profile review`, 'List pending drafts (GM only).'],
      [`${COMMAND} --profile approve <id>`, 'Approve a draft (GM only).'],
      [`${COMMAND} --profile reject <id>`, 'Reject a draft (GM only).'],
    ],
  ],
  [
    'Info',
    '',
    [
      [`${COMMAND} --version`, 'Show version info.'],
      [`${COMMAND} --credits`, 'Show credits.'],
      [`${COMMAND} --help`, 'Show this help.'],
      [`${COMMAND} --install-macro`, 'Install the ADAM-Menu macro (GM only).'],
    ],
  ],
  [
    'Easter Egg Alias',
    '',
    [
      ['!simon says move <direction>', `Same as ${COMMAND} --move.`],
      ['!simon says state <state>', `Same as ${COMMAND} --state.`],
      ['!simon says face <direction>', `Same as ${COMMAND} --face.`],
      ['!simon says action <action>', `Same as ${COMMAND} --action.`],
    ],
  ],
  [
    'Journal Command Deck',
    'Use Roll20 journal entries as control panels. Example button commands:',
    [
      [`${COMMAND} --move n`, 'Move north.'],
      [`${COMMAND} --move nw`, 'Move north-west.'],
      [`${COMMAND} --menu`, 'Open the control deck.'],
    ],
  ],
];

/**
 * Returns the link that opens the Help handout, or '' when it is missing.
 *
 * @returns {string} Journal link URL.
 */
export function helpHandoutUrl() {
  const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
  return handout ? `http://journal.roll20.net/handout/${handout.id}` : '';
}

/**
 * Whispers the full help text to the command sender. A GM also gets a
 * button that opens the Help handout.
 *
 * @param {object} msg Roll20 chat message object.
 * @param {boolean} [isGM=false] Whether the sender is a GM.
 * @returns {void}
 */
export function showHelp(msg, isGM = false) {
  const { language } = getSettings();
  const parts = [
    `<div><strong>A.D.A.M.</strong> — ${t('info.subtitle', language)} v${ADAM_VERSION}</div>`,
    buildNote(`${t('info.updatedLabel', language)}: ${ADAM_LAST_UPDATED}`),
  ];
  const sections = HELP_SECTIONS.flatMap(([title, note, commands]) => [
    buildSectionLabel(title),
    note ? buildNote(note) : '',
    ...commands.map(([command, description]) => buildCommandHelp(command, description)),
  ]);
  parts.push(keepBlockLtr(sections.join(''), language));
  const url = isGM ? helpHandoutUrl() : '';
  if (url) {
    parts.push(buildButtonGrid([button(t('buttons.helpHandout', language), url)], 1));
  }
  whisperSender(msg, parts.join(''), t('titles.adamsHelp', language));
}

/**
 * Whispers version information to the command sender.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function showVersion(msg) {
  const { language } = getSettings();
  whisperSender(
    msg,
    `<strong>A.D.A.M.</strong> — ${t('info.subtitle', language)}<br><br>${t('info.versionLabel', language)}: ${ADAM_VERSION}<br>${t('info.updatedLabel', language)}: ${ADAM_LAST_UPDATED}`,
    t('titles.versionInfo', language)
  );
}

/**
 * Whispers credits to the command sender.
 *
 * @param {object} msg Roll20 chat message object.
 * @returns {void}
 */
export function showCredits(msg) {
  const { language } = getSettings();
  whisperSender(msg, t('info.creditsBody', language), t('titles.creditsTitle', language));
}
