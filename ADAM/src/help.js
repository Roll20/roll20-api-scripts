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
import { t } from './i18n.js';

// The command reference: [section key, has a note, [[command, description key], ...]].
// The commands stay in English, as they are typed; the rest is translated.
const REFERENCE = [
  ['movement', true, [[`${COMMAND} --move <direction>`, 'move']]],
  ['facing', false, [[`${COMMAND} --face <direction>`, 'face']]],
  [
    'state',
    true,
    [
      [`${COMMAND} --state <state>`, 'state'],
      [`${COMMAND} --action <action>`, 'action'],
    ],
  ],
  ['menu', false, [[`${COMMAND} --menu`, 'menu']]],
  [
    'config',
    false,
    [
      [`${COMMAND} --config`, 'show'],
      [`${COMMAND} --config grid-size <n>`, 'gridSize'],
      [`${COMMAND} --config move-distance <n>`, 'moveDistance'],
      [`${COMMAND} --config auto-face <on|off>`, 'autoFace'],
      [`${COMMAND} --config humour <on|off>`, 'humour'],
      [`${COMMAND} --config language <locale>`, 'language'],
      [`${COMMAND} --config profile-creation-mode <mode>`, 'profileCreationMode'],
      [`${COMMAND} --config reset`, 'reset'],
    ],
  ],
  [
    'profiles',
    true,
    [
      [`${COMMAND} --profile list`, 'list'],
      [`${COMMAND} --profile show`, 'show'],
      [`${COMMAND} --profile create <id> <displayName>`, 'create'],
      [`${COMMAND} --profile edit-side <id> <state> <north|south> <n>`, 'editSide'],
      [`${COMMAND} --profile rename <id> <name>`, 'rename'],
      [`${COMMAND} --profile delete <id>`, 'delete'],
      [`${COMMAND} --profile assign <id>`, 'assign'],
      [`${COMMAND} --profile remove`, 'remove'],
    ],
  ],
  [
    'drafts',
    false,
    [
      [`${COMMAND} --profile draft <id> <name>`, 'draft'],
      [`${COMMAND} --profile draft-side <id> <state> <north|south> <n>`, 'draftSide'],
      [`${COMMAND} --profile review`, 'review'],
      [`${COMMAND} --profile approve <id>`, 'approve'],
      [`${COMMAND} --profile reject <id>`, 'reject'],
    ],
  ],
  [
    'info',
    false,
    [
      [`${COMMAND} --version`, 'version'],
      [`${COMMAND} --credits`, 'credits'],
      [`${COMMAND} --help`, 'help'],
      [`${COMMAND} --install-macro`, 'installMacro'],
    ],
  ],
  [
    'simon',
    false,
    [
      ['!simon says move <direction>', 'move'],
      ['!simon says state <state>', 'state'],
      ['!simon says face <direction>', 'face'],
      ['!simon says action <action>', 'action'],
    ],
  ],
  [
    'journal',
    true,
    [
      [`${COMMAND} --move n`, 'moveN'],
      [`${COMMAND} --move nw`, 'moveNw'],
      [`${COMMAND} --menu`, 'menu'],
    ],
  ],
];

// Words put into the notes and descriptions
const REFERENCE_VARS = {
  directions: DIRECTIONS.join(', '),
  states: ALLOWED_STATES.join(', '),
  command: COMMAND,
};

/**
 * Returns the command reference in a language, for the chat help and the
 * Help handout.
 *
 * @param {string} lang Locale code.
 * @returns {Array<[string, string, Array<[string, string]>]>} Each section's
 *   title, note ('' for none) and commands with their descriptions.
 */
export function helpSections(lang) {
  const say = (key) => t(`reference.${key}`, lang, REFERENCE_VARS);
  return REFERENCE.map(([section, hasNote, rows]) => [
    say(`${section}.title`),
    hasNote ? say(`${section}.note`) : '',
    rows.map(([command, key]) => [command, say(`${section}.${key}`)]),
  ]);
}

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
  const sections = helpSections(language).flatMap(([title, note, commands]) => [
    buildSectionLabel(title),
    note ? buildNote(note) : '',
    ...commands.map(([command, description]) => buildCommandHelp(command, description)),
  ]);
  parts.push(sections.join(''));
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
