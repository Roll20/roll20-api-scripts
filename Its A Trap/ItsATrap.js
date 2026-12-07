/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: It's a Trap!
 * Script: ItsATrap.js
 * Version: 4.0.0
 * Built: 2026-12-07T02:45:47.126Z
 */
const ItsaTrapMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = "It's a Trap!";
  const SCRIPT_VERSION = '4.0.0';
  const SCRIPT_LAST_UPDATED = '2026-12-07T02:45:47.126Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  // state.ItsATrap is kept: 3.x stored noticedTraps and userOptions there, and
  // going back to 3.13 must still find them.
  const STATE_KEY = 'ItsATrap';
  const SCHEMA_VERSION = 1;

  // One command word. The 3.x commands are still accepted so old TrapMaker
  // macros, chat buttons and Mods that call them keep working.
  const COMMAND = '!itsatrap';
  const LEGACY_COMMANDS = Object.freeze({
    showMenu: '!ItsATrap_trapCreationWizard_showMenu',
    modifyCore: '!ItsATrap_trapCreationWizard_modifyTrapCore',
    modifyTheme: '!ItsATrap_trapCreationWizard_modifyTrapTheme',
    remoteActivate: '!itsATrapRemoteActivate',
  });

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';
  // The speaker for commands this Mod sends to other Mods.
  const API_SPEAKER = 'ItsATrap-api';

  const MACRO_NAME = 'TrapMaker';
  const OLD_MACRO_NAME = 'ItsATrap_trapCreationWizard';

  const HANDOUT_HELP_NAME = "It's a Trap! - Help";
  // The deck's name is not translated, so it always matches the handout's name.
  const DECK_TITLE = 'Command Deck';
  const HANDOUT_DECK_NAME = `It's a Trap! - ${DECK_TITLE}`;

  const AUTHOR_LINKS = {
    original: {
      name: 'Ada Lindberg',
      profile: 'https://app.roll20.net/users/46544/ada-l',
      marketplace: 'https://marketplace.roll20.net/browse/publisher/165/ada-lindberg',
    },
    jumpgate: {
      name: 'The Aaron',
      profile: 'https://app.roll20.net/users/104025/the-aaron',
    },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // Status markers 3.x used to mark traps. They are kept so traps made with any
  // version are found the same way.
  const MARKER = Object.freeze({
    TRAP: 'cobweb',
    DISABLED: 'interdiction',
    FLYING: 'fluffy-wing',
    REVEAL_ON_ACTIVATE: 'bleeding-eye',
  });

  const PATH_TYPES = ['path', 'pathv2'];

  // Who an action is done to.
  const TARGETS = Object.freeze({
    VICTIMS: 'victims',
    TRIGGER: 'trigger',
    TRAP: 'trap',
    TOKENS: 'tokens',
    ONCE: 'once',
  });
  Object.values(TARGETS);
  // API Command runs once per activation, with no token, when the target is ONCE.
  const TOKENMOD_TARGETS = ['victims', 'trigger', 'trap', 'tokens'];
  const COMMAND_TARGETS = ['victims', 'once', 'trigger', 'trap', 'tokens'];

  // When a per-target action runs, from the theme's resolved outcome.
  const WHEN = Object.freeze({
    ALWAYS: 'always',
    AFFECTED: 'affected',
    HIT: 'hit',
    MISS: 'miss',
    SAVE_FAILED: 'saveFailed',
    SAVE_PASSED: 'savePassed',
  });
  const WHEN_LIST = Object.values(WHEN);

  // Outcomes a theme can report for one target.
  const OUTCOMES = Object.freeze({
    HIT: 'hit',
    MISS: 'miss',
    SAVE_FAILED: 'saveFailed',
    SAVE_PASSED: 'savePassed',
    AFFECTED: 'affected',
    UNAVAILABLE: 'unavailable',
    ERROR: 'error',
  });
  const OUTCOME_LIST = Object.values(OUTCOMES);

  // Scenery operations.
  const SCENERY_OPS = ['hide', 'reveal', 'side'];
  const REVEAL_LAYERS = ['map', 'objects'];

  // How an activation started.
  const SOURCES = Object.freeze({
    MOVEMENT: 'movement',
    MANUAL: 'manual',
    CHAIN: 'chain',
    API: 'api',
    LOCK: 'lock',
  });

  const SETTING_CHOICES = Object.freeze({
    indicator: ['circle', 'ping', 'none'],
    diagnostics: ['gm', 'off'],
    restartDelayed: ['ask', 'activate', 'drop'],
  });

  const DEFAULT_SETTINGS = {
    language: DEFAULT_LOCALE$1,
    announcer: 'Admiral Ackbar',
    indicator: 'circle',
    indicatorColour: '#ffff00',
    maxChainDepth: 10,
    outcomeTimeout: 10,
    diagnostics: 'gm',
    restartDelayed: 'ask',
  };

  const NUMBER_SETTINGS = Object.freeze({
    maxChainDepth: [1, 50],
    outcomeTimeout: [1, 120],
  });

  // How many recent activations are remembered for duplicate guards and status.
  const RECENT_ACTIVATIONS = 50;
  // A token dropped on the map is ignored this long, so the drop is not a move.
  const ADD_GRACE_MS = 1000;
  // Roll20's grid size in pixels.
  const UNIT_PX = 70;

  // Colour palette for chat cards and handouts.
  const COLOR_HEADER_BG = '#1d1638';
  const COLOR_HEADER_TEXT = '#e6dfff';
  const COLOR_CARD_BG_TOP = '#2a1f4f';
  const COLOR_CARD_BG_BOTTOM = '#151027';
  const COLOR_BORDER = '#4b3a85';
  const COLOR_TEXT = '#ece8f7';
  const COLOR_MUTED = '#a99fc9';
  const COLOR_ACCENT = '#b388ff';
  const COLOR_BUTTON_BG = '#6a0dad';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON2_BG = '#2f2556';
  const COLOR_BUTTON2_BORDER = '#5b4a99';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  // Small helpers with no Roll20 state of their own.

  /**
   * Returns true when a value is a plain non-null, non-array object.
   *
   * @param {*} value Value to test.
   * @returns {boolean} True when the value is a record.
   */
  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Converts a value to trimmed text, treating null and undefined as empty.
   *
   * @param {*} value Value to convert.
   * @returns {string} Trimmed string.
   */
  function toText(value) {
    return value === null || value === undefined ? '' : String(value).trim();
  }

  /**
   * Escapes HTML special characters.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeHtml(text) {
    return String(text ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  // Characters that end a Roll20 query (?{...|...}) or split its options.
  const QUERY_ENTITIES = {
    '|': '&#124;',
    ',': '&#44;',
    '}': '&#125;',
    '{': '&#123;',
    '(': '&#40;',
    ')': '&#41;',
    '[': '&#91;',
    ']': '&#93;',
    '&': '&amp;',
    '"': '&quot;',
  };

  /**
   * Escapes text for use inside a Roll20 query's prompt or option: the
   * characters that end a query or an option, and [ ] (inline rolls).
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeForQuery(text) {
    return String(text ?? '').replaceAll(/[|,{}[\]]/g, (c) => QUERY_ENTITIES[c]);
  }

  const NAMED_ENTITIES = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    '#39': "'",
  };

  /**
   * Turns HTML entities (named and numeric) back into characters.
   *
   * @param {*} text Text with entities.
   * @returns {string} Decoded text.
   */
  function decodeEntities(text) {
    return String(text ?? '').replaceAll(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (match, code) => {
      if (code[0] === '#') {
        const n =
          code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
        return Number.isFinite(n) ? String.fromCodePoint(n) : match;
      }
      return NAMED_ENTITIES[code.toLowerCase()] ?? match;
    });
  }

  /**
   * Parses a number. Empty text is not a number.
   *
   * @param {*} raw Raw value.
   * @returns {number|null} Finite number, or null.
   */
  function toNumber(raw) {
    if (typeof raw === 'number') {
      return Number.isFinite(raw) ? raw : null;
    }
    const text = toText(raw);
    if (text === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(text)) {
      return null;
    }
    return Number(text);
  }

  /**
   * Clamps a number to a range.
   *
   * @param {number} value Value.
   * @param {number} min Lower bound.
   * @param {number} max Upper bound.
   * @returns {number} Clamped value.
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Returns the unique values of a list, keeping the first of each.
   *
   * @param {Array} list Values.
   * @returns {Array} Unique values.
   */
  function unique(list) {
    return [...new Set(list)];
  }

  /**
   * Parses a two-number vector written as [x,y] or x,y.
   *
   * @param {*} raw Raw input.
   * @returns {number[]|undefined} The vector, or undefined when blank or invalid.
   */
  function parseVector(raw) {
    if (Array.isArray(raw)) {
      return raw.length >= 2 && raw.every((n) => Number.isFinite(Number(n)))
        ? [Number(raw[0]), Number(raw[1])]
        : undefined;
    }
    const text = toText(raw).replace(/^\[|\]$/g, '');
    if (!text) {
      return undefined;
    }
    const parts = text
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((s) => toNumber(s));
    return parts.length === 2 && parts.every((n) => n !== null) ? parts : undefined;
  }

  let counter = 0;

  /**
   * Makes an ID that is unique within this sandbox run and sorts by time.
   *
   * @param {string} prefix Prefix.
   * @returns {string} ID.
   */
  function makeId(prefix) {
    counter = (counter + 1) % 1679616;
    return `${prefix}-${Date.now().toString(36)}-${counter.toString(36).padStart(4, '0')}`;
  }

  /**
   * Returns a copy of a JSON value.
   *
   * @param {*} value JSON value.
   * @returns {*} Copy.
   */
  function cloneJson(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  /**
   * Turns an image URL into one the API may set on a token: Roll20's own file
   * store, at the "thumb" size. Marketplace images cannot be set by Mods.
   *
   * @param {*} src Image URL.
   * @returns {string|null} Usable URL, or null.
   */
  function cleanImgsrc(src) {
    let text = toText(src);
    try {
      text = decodeURIComponent(text);
    } catch {
      // Keep the text as it is.
    }
    const parts = text.match(/(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/);
    if (!parts) {
      return null;
    }
    return `${parts[1]}thumb${parts[3]}${parts[4] || `?${Math.round(Math.random() * 9999999)}`}`;
  }

  const CHAT_CARD_STYLE = [
    'width:100%',
    'border-radius:4px',
    'box-shadow:1px 1px 3px rgba(0,0,0,0.4)',
    'text-align:left',
    'margin:2px auto',
    `border:1px solid ${COLOR_BORDER}`,
    `color:${COLOR_TEXT}`,
    `background-image:-webkit-linear-gradient(135deg,${COLOR_CARD_BG_TOP} 0%,${COLOR_CARD_BG_BOTTOM} 100%)`,
    `background-color:${COLOR_CARD_BG_BOTTOM}`,
    'overflow:hidden',
  ].join(';');

  const CHAT_HEADER_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_HEADER_TEXT}`,
    'padding:4px 8px',
    `border-bottom:2px solid ${COLOR_ACCENT}`,
    'font-variant:small-caps',
    'font-weight:bold',
    'font-size:1.05em',
    'text-align:center',
    'letter-spacing:0.05em',
  ].join(';');

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  const BUTTON_STYLE = [
    `background:${COLOR_BUTTON_BG}`,
    `color:${COLOR_BUTTON_TEXT}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    'display:inline-block',
    'margin:1px 2px',
  ].join(';');

  const BUTTON_SECONDARY_STYLE = [
    `background:${COLOR_BUTTON2_BG}`,
    `color:${COLOR_TEXT}`,
    `border:1px solid ${COLOR_BUTTON2_BORDER}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    'display:inline-block',
    'margin:1px 2px',
  ].join(';');

  const SECTION_LABEL_STYLE = [
    `color:${COLOR_MUTED}`,
    'font-size:0.8em',
    'text-transform:uppercase',
    'letter-spacing:0.08em',
    'margin-top:4px',
    'margin-bottom:2px',
  ].join(';');

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

  /**
   * Returns the whisper target for a player, falling back to all GMs.
   *
   * Double quotes are stripped so the name is safe inside /w "name".
   *
   * @param {string} [playerId] Roll20 player ID.
   * @returns {string} Whisper target text.
   */
  function whisperTarget(playerId) {
    const player = playerId ? getObj('player', playerId) : null;
    if (!player) {
      return 'gm';
    }
    return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
  }

  /**
   * Sends a styled card whispered to a player, or to every GM when no player is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} title Card header text.
   * @param {string|string[]} content HTML body content.
   * @returns {void}
   */
  function whisper(playerId, title, content) {
    const body = Array.isArray(content) ? content.join('') : content;
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body)}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends a warning whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} message Warning text.
   * @returns {void}
   */
  function whisperWarning(playerId, message) {
    const style = [
      `background:${COLOR_WARNING_BG}`,
      `color:${COLOR_WARNING_TEXT}`,
      `border:1px solid ${COLOR_WARNING_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    const html = `<div style="${style}">${escapeHtml(message)}</div>`;
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
  }

  /**
   * Sends an error whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} message What went wrong.
   * @param {string} [hint] How to fix it.
   * @returns {void}
   */
  function whisperError(playerId, message, hint) {
    const style = [
      `background:${COLOR_ERROR_BG}`,
      `color:${COLOR_ERROR_TEXT}`,
      `border:1px solid ${COLOR_ERROR_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    const hintHtml = hint
      ? `<div style="margin-top:3px;font-size:0.9em">${escapeHtml(hint)}</div>`
      : '';
    const html = `<div style="${style}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`;
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
  }

  /**
   * Builds a styled chat card.
   *
   * @param {string} title Header text (escaped).
   * @param {string} body Body HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildCard(title, body) {
    return [
      `<div style="${CHAT_CARD_STYLE}">`,
      `<div style="${CHAT_HEADER_STYLE}">${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Builds a primary action button.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command the button runs.
   * @returns {string} HTML anchor.
   */
  function buildButton(label, command) {
    return `<a href="${escapeHtml(command)}" style="${BUTTON_STYLE}">${escapeHtml(label)}</a>`;
  }

  /**
   * Builds a secondary action button.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command the button runs.
   * @param {string} [prefixHtml=''] Trusted HTML shown before the label, such as a flag.
   * @returns {string} HTML anchor.
   */
  function buildSecondaryButton(label, command, prefixHtml = '') {
    return `<a href="${escapeHtml(command)}" style="${BUTTON_SECONDARY_STYLE}">${prefixHtml}${escapeHtml(label)}</a>`;
  }

  /**
   * Builds a Twemoji asset URL for a locale flag.
   *
   * @param {string} flag Unicode regional-indicator flag.
   * @returns {string} SVG asset URL or an empty string.
   */
  function flagAssetUrl(flag) {
    const codepoints = Array.from(String(flag || '').trim())
      .map((character) => character.codePointAt(0).toString(16))
      .join('-');
    return codepoints
      ? `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`
      : '';
  }

  /**
   * Builds a locale's flag as a Twemoji image. Roll20 on Windows shows emoji
   * flags as letter pairs, so the flag is drawn from an SVG instead.
   *
   * @param {object} locale Locale metadata.
   * @returns {string} Trusted flag HTML, or an empty string when there is no flag.
   */
  function buildLocaleFlag(locale) {
    const label = escapeHtml(locale?.flagLabel || locale?.name || '');
    const url = flagAssetUrl(locale?.flag);
    if (!url) {
      return '';
    }
    return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds a section label.
   *
   * @param {string} text Label text.
   * @returns {string} HTML string.
   */
  function buildSectionLabel(text) {
    return `<div style="${SECTION_LABEL_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds a horizontal divider.
   *
   * @returns {string} HTML string.
   */
  function buildDivider() {
    return `<hr style="${DIVIDER_STYLE}">`;
  }

  /**
   * Builds a label/value row. The value may be trusted HTML (e.g. a button).
   *
   * @param {string} label Label text (escaped).
   * @param {string} valueHtml Value HTML.
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml) {
    return [
      '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
      `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em">${escapeHtml(label)}</td>`,
      `<td style="text-align:right;width:50%">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  /**
   * Builds a label/value row whose value can wrap under a long label.
   *
   * @param {string} labelHtml Label HTML (trusted).
   * @param {string} valueHtml Value HTML (trusted).
   * @param {string} [buttonHtml=''] Button HTML (trusted) shown on the right.
   * @returns {string} HTML string.
   */
  function buildPropertyRow(labelHtml, valueHtml, buttonHtml = '') {
    return [
      `<table style="width:100%;border-collapse:collapse;margin:1px 0;border-bottom:1px solid ${COLOR_BORDER}"><tr>`,
      `<td style="width:38%;vertical-align:top;padding:1px 0">${buttonHtml || labelHtml}</td>`,
      `<td style="vertical-align:top;font-size:0.85em;padding:2px 0 2px 4px;word-break:break-word">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  /**
   * Builds muted text.
   *
   * @param {string} text Text (escaped here).
   * @returns {string} HTML string.
   */
  function buildMuted(text) {
    return `<span style="color:${COLOR_MUTED};font-size:0.9em">${escapeHtml(text)}</span>`;
  }

  /**
   * Builds a coloured problem line for menus.
   *
   * @param {string} text Text (escaped here).
   * @returns {string} HTML string.
   */
  function buildProblem(text) {
    return `<div style="color:${COLOR_WARNING_BG};font-size:0.85em;margin:1px 0">⚠ ${escapeHtml(text)}</div>`;
  }

  var localeAf = {
    titles: {
      ready: "It's a Trap! is gereed.",
      menu: "It's a Trap!",
      traps: 'Lokvalle op hierdie bladsy',
      check: 'Lokvalkontrole',
      pending: 'Vertraagde lokvalle',
      settings: "It's a Trap!-instellings",
      help: "It's a Trap!-opdragte",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Stel weer',
    },
    messages: {
      readyHint:
        "Kies 'n token en klik die {macro}-makro (of tik !itsatrap trapmaker) om dit 'n lokval te maak. Tik !itsatrap vir die kieslys.",
      upgraded:
        'Bygewerk na {version}. Jou lokvalle behou hul instellings. Nuut: weer stel, opsporing terugstel, toneelaksies, teikens vir TokenMod- en API-opdragte, en kontroles vir snellerlyne en vorms.',
      missingDependencies:
        "It's a Trap! het hierdie Mods nodig, wat nie geïnstalleer is nie: {mods}. Installeer hulle uit die Mod-biblioteek.",
      madeTrap:
        "Hierdie token is nou 'n lokval. Dit is na die GM-laag geskuif en het die spinnerakmerker.",
      notSaved: 'Nie gestoor nie.',
      savedWithWarnings: 'Gestoor, maar kyk hierna:',
      rearmed:
        '{trap} is weer gestel. {moved} onthulde voorwerp(e) en {scenery} toneeltoken(s) is teruggesit.',
      rearmEnabled:
        'Die lokval is afgeskakel terwyl dit vir sy vertraging gewag het. Dit is weer aangeskakel.',
      detectionReset: '{trap} kan weer raakgesien word.',
      stillDisabled:
        'Die lokval is steeds gedeaktiveer. Skakel Gedeaktiveer in TrapMaker af om dit te stel.',
      trapDeleted:
        'Hierdie lokval is uitgevee nadat dit afgegaan het. Maak dit weer van die kopie wat gehou is toe dit uitgevee is.',
      recreated:
        '{trap} is weer gemaak. Gekoppelde lokvalle en skakels wat die ou token genoem het, moet weer ingestel word.',
      settingChanged: '{setting} is nou {value}.',
      settingsReset: 'Die instellings is terug na hul verstekwaardes.',
      journalRebuilt: 'Die "{help}"- en "{deck}"-uitdeelstukke is herbou.',
    },
    errors: {
      gmOnly: "Slegs 'n GM kan hierdie opdrag gebruik.",
      selectToken: "Kies eers 'n token.",
      trapNotFound: 'Daar is geen lokval "{trap}" op hierdie bladsy nie.',
      nothingToRestore: 'Daar is geen vroeëre instellings om terug te sit nie.',
      noPending: 'Daardie vertraagde lokval het reeds afgegaan of is laat vaar.',
      badSetting: '"{value}" is nie \'n geldige waarde vir {setting} nie.',
      unknownCommand: 'Onbekende opdrag "{command}".',
      tryHelp: 'Tik !itsatrap help vir die opdragte.',
      noTokensSelected: 'Geen tokens is gekies nie.',
      recreate: {
        noCopy:
          'Geen kopie van daardie lokval is gehou nie. Slegs lokvalle wat uitgevee is nadat hulle afgegaan het, kan weer gemaak word.',
        createFailed:
          'Roll20 wou nie die token weer maak nie. Die prent kom dalk van die markplek.',
      },
    },
    activation: {
      delayed: '{trap} gaan oor {seconds} sekonde(s) af.',
      delayedBy: '{who} het {trap} geaktiveer. Dit gaan oor {seconds} sekonde(s) af.',
      failed: {
        notFound: 'Daar is geen lokval "{trap}" nie.',
        notATrap: '"{trap}" is nie \'n lokval nie.',
        loop: '{trap} gaan reeds af, dus het die ketting daar gestop.',
        tooDeep: 'Te veel lokvalle in die ketting by {trap}, dus het die ketting daar gestop.',
        disabled: '{trap} is gedeaktiveer. Skakel Gedeaktiveer in TrapMaker af, of stel dit weer.',
      },
    },
    config: {
      badJson: 'Die lokval se instellings in sy GM-notas kon nie gelees word nie naby: {near}',
      notObject: 'Die lokval se GM-notas bevat nie lokvalinstellings nie.',
      fixFirst:
        'Herstel eers die lokval se instellings: gebruik Herstel, of maak die GM-notas skoon en stel dit weer op.',
      themeBroke:
        'Die {theme}-tema het die instellings onleesbaar gelaat, dus is die verandering ongedaan gemaak.',
      badFields: 'Hierdie instellings het waardes wat nie gebruik kan word nie: {fields}',
      notSaved: 'Kon {trap} nie stoor nie: {fields}',
    },
    checks: {
      configFallback:
        'Die GM-notas kan nie gelees word nie ({detail}). Die laaste instellings wat gewerk het, word gebruik.',
      configBroken:
        'Die GM-notas kan nie gelees word nie ({detail}) en daar is geen vroeëre instellings om te gebruik nie.',
      badField: 'Die instelling "{field}" het \'n waarde wat nie gebruik kan word nie.',
      noTriggerLines: 'Snellerarea is op lyne gestel, maar geen lyne is gekies nie.',
      triggerMissing: "'n Snellerlyn ({id}) bestaan nie meer nie.",
      triggerOtherPage: "'n Snellerlyn ({id}) is op 'n ander bladsy.",
      noAreaShapes: 'Aktiveringsarea is op vorms gestel, maar geen vorms is gekies nie.',
      areaMissing: "'n Aktiveringsvorm ({id}) bestaan nie meer nie.",
      areaOtherPage: "'n Aktiveringsvorm ({id}) is op 'n ander bladsy.",
      areaNotFilled:
        "'n Aktiveringsvorm ({id}) het geen vulling nie, dus vang slegs sy buitelyn tokens.",
      areaNotClosed: "'n Aktiveringsvorm ({id}) is nie toe nie, dus vang slegs sy buitelyn tokens.",
      ignoreMissing: "'n Geïgnoreerde token ({id}) bestaan nie meer nie.",
      tokenMissing: "'n Token wat vir aksies gekies is ({id}), bestaan nie meer nie.",
      artMissing: "'n Onthullingskunswerktoken ({id}) bestaan nie meer nie.",
      sceneryMissing: "'n Toneeltoken ({id}) bestaan nie meer nie.",
      chainMissing: "'n Gekoppelde lokval ({id}) bestaan nie meer nie.",
      delayStops:
        "Die lokval het 'n vertraging, dus word tokens nie gestop wanneer hulle dit aktiveer nie.",
    },
    geometry: {
      notAPath: "'n {type} is gekies. Kies lyne of vorms wat met die tekengereedskap geteken is.",
      otherPage: "'n Gekose tekening ({id}) is op 'n ander bladsy.",
      noLines: 'Kies een of meer lyne om as die sneller te gebruik.',
      notFilled:
        "Die vorm {id} het geen vulling nie. Gee dit 'n vulkleur sodat tokens daarin gevang word.",
      notClosed: 'Die vorm {id} is nie toe nie. Maak dit toe sodat tokens daarin gevang word.',
      noShapes: 'Kies een of meer gevulde vorms om as die aktiveringsarea te gebruik.',
    },
    problems: {
      notANumber: '"{value}" is nie \'n getal nie.',
      badChoice: '"{value}" is nie een van die keuses nie.',
      badVector: '"{value}" is nie \'n vektor nie. Gebruik [x y] of [x,y] in blokke.',
      selectTokens: 'Kies eers die tokens en klik dan die knoppie.',
      selectTraps: 'Kies eers die ander lokvaltokens en klik dan die knoppie.',
      selectLocks: 'Kies eers die geslote deure of vensters en klik dan die knoppie.',
      whenNeedsTargets:
        'Slegs aksies op die slagoffers kan van die uitslag afhang. Hierdie een loop elke keer.',
      unknownProperty: 'Onbekende lokvalinstelling "{prop}".',
      badDice: '"{value}" is nie \'n dobbelsteenuitdrukking wat Roll20 kan gooi nie.',
    },
    diagnostics: {
      actionFailed: '{trap}: die {action}-aksie het misluk: {error}',
      areaMissing: '{trap}: die aktiveringsvorm {id} bestaan nie meer nie.',
      triggerMissing: '{trap}: die snellerlyn {id} bestaan nie meer nie.',
      artMissing: '{trap}: die onthullingskunswerk {id} bestaan nie meer nie.',
      commandFailed: 'Die opdrag "{command}" het misluk: {error}',
      companionFailed: '{mod} het misluk: {error}',
      companionMissing:
        '{mod} is nie geïnstalleer nie, dus is daardie deel van die lokval oorgeslaan.',
      conditionNoApi:
        '{mod} is geïnstalleer maar kan nog nie toestande van ander Mods aanvaar nie, dus is die toestand nie toegepas nie.',
      configBroken:
        '{trap}: die lokval se instellings kan nie gelees word nie ({detail}). Maak TrapMaker oop om dit reg te maak.',
      configFallback:
        '{trap}: die lokval se instellings kan nie gelees word nie ({detail}). Die laaste instellings wat gewerk het, is gebruik.',
      delayedGone: "'n Vertraagde lokval ({id}) is uitgevee voordat dit afgegaan het.",
      error: 'Iets het verkeerd geloop: {error}',
      fxFailed: 'Die spesiale effek "{fx}" kon nie gespeel word nie: {error}',
      indicatorFailed: 'Kon nie die sirkel vir die raakgesiende lokval teken nie: {error}',
      listenerFailed: '\'n Mod wat na "{event}" luister, het misluk: {error}',
      loop: '{trap} gaan reeds af, dus het die ketting daar gestop.',
      tooDeep: 'Die ketting by {trap} is {depth} lokvalle diep, dus het dit daar gestop.',
      marketplaceImage: "{name} gebruik 'n markplekprent, dus kan sy kant nie verander word nie.",
      noSide: '{name} het geen kant {side} nie (dit het {count}).',
      outcomeError: "{trap}: die tema het 'n fout gerapporteer: {error}",
      sceneryMissing: '{trap}: die toneeltoken {id} bestaan nie meer nie.',
      soundMissing: 'Daar is geen jukebox-snit genaamd "{sound}" nie.',
      taskRefused:
        'TaskAutomation het nie die taak "{task}" vir {trap} begin nie. Kyk of die taak bestaan en deur Mods begin mag word.',
      themeFailed: 'Die {theme}-lokvaltema het misluk: {error}',
    },
    state: {
      armed: 'Gestel',
      disabled: 'Gedeaktiveer',
      revealed: 'Onthul',
      noticed: 'Raakgesien',
      waiting: 'Wag vir sy vertraging',
    },
    sections: {
      core: 'Lokval',
      trigger: 'Sneller',
      activation: 'Wanneer dit afgaan',
      detection: 'Opsporing en onthulling',
      actions: 'Aksies',
      scenery: 'Toneel',
      companions: 'Ander Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger: 'Om lyne as die sneller te gebruik, kies die lyne en kies dan "Gekose lyne".',
      area: 'Om vorms as die area te gebruik, kies gevulde, geslote vorms en kies dan "Gekose vorms".',
      tokensTarget: 'Vir die teiken "gekose tokens", kies die tokens voordat jy die knoppie klik.',
      scenery:
        'Kies die toneeltokens en klik dan Versteek, Wys of Kant. Die toneel verander een keer per aktivering.',
    },
    props: {
      name: 'Naam',
      type: 'Tipe',
      message: 'Boodskap',
      disabled: 'Gedeaktiveer',
      gmOnly: 'Slegs GM',
      notes: 'Geheime notas',
      triggerPaths: 'Snellerarea',
      stopAt: 'Stop tokens',
      ignores: 'Geïgnoreerde tokens',
      flying: 'Raak vlieëndes',
      delay: 'Vertraging',
      effectShape: 'Aktiveringsarea',
      effectDistance: 'Uitbarstingstraal',
      fx: 'Spesiale FX',
      sound: 'Klank',
      triggers: 'Gekoppelde lokvalle',
      destroyable: 'Vee daarna uit',
      searchDist: 'Soekafstand',
      detectMessage: 'Raakgesien-boodskap',
      revealOpts: 'Onthul',
      revealArt: 'Onthullingskunswerk',
      tokenMod: 'TokenMod',
      api: 'API-opdragte',
      task: 'Taak',
      condition: 'Toestand',
      locks: 'Gekoppelde slotte',
      areaOfEffect: 'Effekarea',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Lokvalnaam',
      type: 'Lokvaltipe (lokval of gevaar of verborge vyand)',
      message: 'Boodskap wat gewys word wanneer dit afgaan',
      disabled: 'Gedeaktiveer?',
      gmOnly: 'Wys slegs aan die GM?',
      notes: 'Geheime notas vir die GM',
      triggerPaths: 'Snellerarea',
      stopAt: 'Waar tokens stop',
      ignores: 'Geïgnoreerde tokens',
      flying: 'Raak vlieënde tokens?',
      delay: 'Vertraging in sekondes (leeg vir geen)',
      effectShape: 'Aktiveringsarea',
      effectDistance: 'Uitbarstingstraal',
      fxName: 'Naam van spesiale FX (leeg vir geen)',
      fxOffset: 'FX-beginverskuiwing [x y] in blokke (opsioneel)',
      fxDirection: 'FX-rigting [x y] in blokke (opsioneel)',
      sound: 'Jukebox-snit',
      triggers: 'Gekoppelde lokvalle',
      destroyable: 'Vee die lokval uit nadat dit afgegaan het?',
      searchDist: 'Passiewe soekafstand (leeg vir geen limiet)',
      detectMessage: "Boodskap wanneer 'n karakter dit raaksien",
      revealActivate: 'Onthul wanneer dit afgaan?',
      revealDetect: 'Onthul wanneer raakgesien?',
      revealLayer: 'Onthul na watter laag?',
      revealArt: 'Kunswerk wat gewys word wanneer onthul',
      tokenMod: 'TokenMod-argumente (leeg vir geen)',
      target: 'Voer dit uit op',
      when: 'Voer dit uit wanneer',
      api: 'API-opdragte (skei met ;;)',
      sceneryReset: 'Ongedaan maak wanneer die lokval weer gestel word?',
      side: 'Kantnommer',
      task: 'TaskAutomation-taak (leeg vir geen)',
      conditionName: 'Toestand (leeg vir geen)',
      conditionRounds: 'Rondes (leeg tot verwyder)',
      locks: 'Gekoppelde slotte',
      lockMargin:
        'Gaan af wanneer die oopsluitpoging met minstens soveel misluk (0 vir enige mislukking)',
      aoeName: 'Effekarea',
      aoeDirection: 'Rigting [x y] in blokke (opsioneel)',
      kaboomPower: 'KABOOM-krag',
      kaboomRadius: 'KABOOM-straal',
      kaboomType: 'KABOOM-tipe (opsioneel)',
      kaboomScatter: 'Strooi?',
      confirmReset: 'Sit elke instelling terug na sy verstekwaarde?',
    },
    choices: {
      yes: 'Ja',
      no: 'Nee',
      selfRectangle: 'Hierdie token (reghoek)',
      selfCircle: 'Hierdie token (sirkel)',
      selectedLines: 'Gekose lyne',
      none: 'Geen',
      selectedTokens: 'Gekose tokens',
      selectedTraps: 'Gekose lokvalle',
      selectedLocks: 'Gekose deure en vensters',
      self: 'Hierdie token',
      burst: 'Uitbarsting',
      selectedShapes: 'Gekose vorms',
    },
    values: {
      none: 'Geen',
      lines: '{count} lyn(e)',
      selfRectangle: 'Hierdie token (reghoek)',
      selfCircle: 'Hierdie token (sirkel)',
      stop: {
        center: 'In die middel',
        edge: 'By die rand',
        none: 'Moenie stop nie',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'Hierdie token',
        burst: 'Uitbarsting',
      },
      shapes: '{count} vorm(s)',
      traps: '{count} lokval(le)',
      reveal: 'Wanneer dit afgaan: {activate} • Wanneer raakgesien: {detect} • Laag: {layer}',
      artLinked: '{count} kunswerktoken(s)',
      noArt: 'Die lokvaltoken self',
      rounds: '{n} ronde(s)',
      untilRemoved: 'Tot verwyder',
      lock: 'misluk met {margin}+',
    },
    layers: {
      map: 'Kaart',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Elke slagoffer',
      once: 'Een keer',
      trigger: 'Die token wat dit geaktiveer het',
      trap: 'Die lokvaltoken',
      tokens: 'Gekose tokens',
    },
    when: {
      always: 'Altyd',
      affected: 'Geraak',
      hit: 'Getref',
      miss: 'Gemis',
      saveFailed: 'Redding misluk',
      savePassed: 'Redding geslaag',
    },
    scenery: {
      hide: 'Versteek {count} token(s)',
      reveal: 'Wys {count} token(s) op {layer}',
      side: 'Draai {count} token(s) na kant {side}',
      resets: 'ongedaan by weer stel',
    },
    buttons: {
      activate: 'Aktiveer',
      rearm: 'Stel weer',
      resetDetection: 'Stel opsporing terug',
      refresh: 'Verfris',
      menu: 'Kieslys',
      restoreSettings: 'Herstel laaste goeie instellings',
      remove: 'Verwyder',
      sceneryHide: 'Versteek',
      sceneryReveal: 'Wys',
      scenerySide: 'Kant',
      trapMaker: 'TrapMaker',
      traps: 'Lokvalle',
      checkPage: 'Kontroleer bladsy',
      pending: 'Vertraag',
      settings: 'Instellings',
      help: 'Hulp',
      edit: 'Wysig',
      fire: 'Gaan nou af',
      drop: 'Laat vaar',
      change: 'Verander',
      resetSettings: 'Stel instellings terug',
      recreate: 'Maak dit weer',
      rearmAll: 'Stel weer en stel opsporing terug',
      rebuild: 'Herbou uitdeelstukke',
    },
    menu: {
      page: 'Hierdie bladsy',
      traps: 'Lokvalle',
      armed: 'Gestel',
      noticed: 'Raakgesien',
      pending: 'Vertraag',
      theme: 'Tema',
      companions: 'Ander Mods',
      hint: "Kies 'n token en klik {macro} om 'n lokval op te stel.",
      noTraps: 'Nog geen lokvalle op hierdie bladsy nie.',
      checked: '{traps} lokval(le) gekontroleer: {problems} probleem/probleme.',
      noPending: 'Geen vertraagde lokvalle wag nie.',
      overdue: 'Agterstallig (die sandbox het herbegin)',
    },
    settings: {
      language: 'Taal',
      announcer: 'Aankondigernaam',
      indicator: 'Merker vir raakgesiende lokval',
      indicatorColour: 'Merkerkleur (#rrggbb)',
      maxChainDepth: 'Langste lokvalketting',
      outcomeTimeout: "Sekondes om vir 'n tema-uitslag te wag",
      diagnostics: 'Probleemwaarskuwings',
      restartDelayed: "Vertraagde lokvalle na 'n herbegin",
    },
    settingValues: {
      indicator: {
        circle: 'Sirkel en ping',
        ping: 'Slegs ping',
        none: 'Geen',
      },
      diagnostics: {
        gm: 'Fluister aan die GM',
        off: 'Slegs log',
      },
      restartDelayed: {
        ask: 'Vra die GM',
        activate: 'Aktiveer hulle',
        drop: 'Laat hulle vaar',
      },
    },
    help: {
      menu: 'Wys die kieslys.',
      trapmaker:
        "Maak TrapMaker op die gekose token oop en maak dit 'n lokval as dit nog nie een is nie.",
      traps: 'Lys die lokvalle op hierdie bladsy.',
      check: 'Kontroleer elke lokval op hierdie bladsy vir ontbrekende lyne, vorms en tokens.',
      activate:
        "Aktiveer nou 'n lokval (--now slaan sy vertraging oor, --force aktiveer 'n gedeaktiveerde lokval).",
      rearm:
        "Stel 'n lokval weer: versteek wat dit onthul het en skakel dit weer aan (--detection stel ook opsporing terug, --no-scenery laat die toneel soos dit is).",
      reset: 'Stel opsporing terug sodat karakters die lokval weer kan raaksien.',
      recreate: "Maak 'n lokval weer wat uitgevee is nadat dit afgegaan het.",
      pending: 'Lys vertraagde lokvalle wat nog wag.',
      settings: 'Wys die instellings.',
      setSetting: "Verander 'n instelling.",
      lang: 'Verander die taal.',
      journal: 'Herbou die Hulp- en Command Deck-uitdeelstukke.',
      help: 'Wys hierdie opdragte.',
      more: 'Die "{help}"-uitdeelstuk verduidelik elke lokvalinstelling.',
    },
    deck: {
      menuTitle: 'Kieslys',
      menuDesc: 'Kieslys, lokvallys, bladsykontrole, vertraagde lokvalle, instellings en hulp.',
      selectedTitle: 'Gekose lokval',
      selectedDesc: "Kies eers 'n lokvaltoken.",
      toolsTitle: 'Gereedskap',
      toolsDesc: 'Herbou hierdie uitdeelstukke nadat jy die taal verander het.',
      footer: 'Die {macro}-makro maak TrapMaker oop. Volledige gids: "{help}".',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Verborge lokvalle, snellers en passiewe opsporing',
      footer: 'Knoppies: "{deck}"',
      overview: {
        heading: 'Oorsig',
        body: "It's a Trap! versteek lokvalle, geheime deure en ander verrassings op die GM-laag. Wanneer 'n token deur 'n lokval se sneller beweeg, gaan die lokval af: dit stop die token, wys 'n boodskap, speel klanke en effekte, verander die toneel en gee elke slagoffer aan die lokvaltema vir aanvalle, reddings en skade. Terwyl tokens beweeg, laat die tema karakters ook lokvalle passief raaksien. Kies 'n token en klik die {macro}-makro om een op te stel.",
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          "Sit 'n token op die kaart waar die lokval is.",
          'Kies dit en klik die TrapMaker-makro. Dit skuif na die GM-laag en kry die spinnerakmerker.',
          'Stel in TrapMaker die boodskap, die snellerarea en wat gebeur wanneer dit afgaan.',
          "Skuif 'n token daaroor om dit te toets, of klik Aktiveer.",
          'Klik Stel weer om alles terug te sit en weer te probeer.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker is die lokval se instellingskaart. Elke ry se knoppie vra vir die nuwe waarde.',
          'Knoppies dra die lokval-ID, dus kan twee GMs twee lokvalle gelyktydig wysig.',
          "Elke verandering word gekontroleer voordat dit gestoor word. 'n Verandering wat misluk, laat die ou instellings in plek en sê hoekom.",
          'As die GM-notas beskadig is, sê TrapMaker so en bied aan om die laaste instellings wat gewerk het, terug te sit.',
          "Moenie 'n lokval se GM-notas met die hand wysig nie: hulle bevat sy instellings.",
        ],
      },
      triggers: {
        heading: 'Snellers',
        points: [
          'Hierdie token (reghoek of sirkel): die lokvaltoken se eie area is die sneller.',
          "Gekose lyne: kies een of meer lyne wat op dieselfde bladsy geteken is en kies dan Gekose lyne. 'n Token wat enige daarvan oorsteek, aktiveer die lokval.",
          'Geen: die lokval gaan nooit deur beweging af nie. Gebruik dit vir geheime deure wat slegs raakgesien word.',
          "Stop tokens: in die middel van die lokval, by die rand van die sneller, of glad nie. 'n Lokval met 'n vertraging stop nooit tokens nie.",
          'Vlieënde tokens (die pluisvlerkmerker) word geïgnoreer tensy Raak vlieëndes aan is.',
          "Vertraging: die lokval gaan na die gegewe sekondes af. Dit is afgeskakel terwyl dit wag, en die wag oorleef 'n sandbox-herbegin.",
        ],
      },
      activation: {
        heading: 'Wanneer dit afgaan',
        points: [
          "Aktiveringsarea: hierdie token, 'n uitbarsting met die gegewe straal, of gekose vorms. Vorms moet gevul en toe wees sodat tokens daarin gevang word.",
          'Klank, spesiale FX, effekarea, KABOOM, onthullings, toneel, gekoppelde lokvalle en eenmalige opdragte loop een keer per aktivering, ongeag hoeveel tokens gevang word.',
          'Elke gevangde token word aan die tema gegee, wat sy aanvalle of reddings gooi en die uitslag wys.',
          'Slegs GM: die boodskap en uitslae gaan slegs na die GM, en sigbare effekte word oorgeslaan.',
          'Vee daarna uit: die lokvaltoken word uitgevee sodra dit afgegaan het. Stel weer bied aan om dit weer te maak.',
        ],
      },
      targets: {
        heading: 'Aksies en teikens',
        points: [
          "TokenMod- en API-opdragte het elk 'n teiken: elke slagoffer, een keer, die token wat dit geaktiveer het, die lokvaltoken, of gekose tokens.",
          'Opdragte op elke slagoffer kan vir die uitslag wag: altyd, geraak, getref, gemis, redding misluk of redding geslaag.',
          "Skei verskeie API-opdragte met ;; en gebruik die sleutelwoorde hieronder vir ID's.",
        ],
      },
      scenery: {
        heading: 'Toneel',
        points: [
          "Toneelaksies verander ander tokens wanneer die lokval afgaan: versteek hulle, wys hulle op die kaart- of tokenlaag, of draai hulle na 'n ander kant.",
          "'n Toubrug draai byvoorbeeld na sy gebreekte kant. Die toneel verander een keer, nie een keer per slagoffer nie.",
          'Merk \'n aksie "ongedaan by weer stel" om die token terug te sit wanneer die lokval weer gestel word.',
          'Tokens met markplekprente kan nie van kant verander nie. Laai eers die prente na jou biblioteek op.',
        ],
      },
      detection: {
        heading: 'Opsporing en onthulling',
        points: [
          'Terwyl tokens beweeg, gooi die tema passiewe soektogte vir lokvalle wat hulle binne die soekafstand kan sien. Mure blokkeer sig.',
          "'n Raakgesiende lokval kry 'n sirkel en 'n ping, en sy snellerlyne en vorms word gewys.",
          "Onthul skuif die lokval (of sy kunswerk) na 'n sigbare laag wanneer dit afgaan of raakgesien word.",
          'Met onthullingskunswerk word die kunswerk gewys en bly die lokvaltoken versteek en gestel.',
          'Stel opsporing terug verwyder die sirkel, versteek wat opsporing gewys het, en laat karakters die lokval weer raaksien.',
        ],
      },
      rearm: {
        heading: 'Stel weer',
        points: [
          'Stel weer versteek weer wat die lokval onthul het toe dit afgegaan het en skuif dit terug na die GM-laag.',
          "Dit skakel 'n lokval weer aan wat die Mod vir sy vertraging afgeskakel het. 'n Lokval wat jy gedeaktiveer het, bly gedeaktiveer.",
          'Toneelaksies wat "ongedaan by weer stel" gemerk is, sit hul tokens terug.',
          'Stel weer en stel opsporing terug doen albei gelyktydig.',
        ],
      },
      chains: {
        heading: 'Gekoppelde lokvalle',
        points: [
          'Gekoppelde lokvalle gaan af wanneer hierdie lokval afgaan.',
          "'n Lokval wat reeds in die ketting afgaan, word oorgeslaan, dus kan lusse nie vir altyd loop nie.",
          'Die instelling Langste lokvalketting stop baie lang kettings.',
        ],
      },
      companions: {
        heading: 'Ander Mods',
        points: [
          'TokenMod: verander die tokens wat die lokval teiken (merkers, balke, lig).',
          "TaskAutomation: begin een keer per aktivering 'n taak. Die taak moet as 'n GM-diens loop. Die lokval-, sneller- en geraakte tokens word daaraan gegee.",
          "Condition Tracker 1.3.0 of later: voeg 'n toestand by elke geraakte token.",
          "Locksmith: koppel 'n lokval aan 'n geslote deur of venster. 'n Oopsluitpoging wat met minstens die marge misluk, aktiveer dit.",
          "ScriptCards: roep 'n skrip met die API-opdragte-aksie en gee ID's met die sleutelwoorde deur.",
          "Combat Encounter Director 1.0.4 of later: wys, verberg of versterk gekose tokens met 'n API-opdrag soos !ced reveal --ids TARGET_ID.",
          'Areas of Effect en KABOOM: gewys wanneer geïnstalleer.',
        ],
      },
      themes: {
        heading: 'Lokvaltemas',
        points: [
          "'n Lokvaltema voeg 'n speelstelsel by: aanvalle, reddings, skade en passiewe soektogte.",
          'Installeer die tema vir jou stelsel. Sonder een wys die verstektema net die boodskap.',
          'Tema-instellings verskyn in TrapMaker onder Tema.',
          "Temas wat vir It's a Trap! 3 geskryf is, werk steeds.",
        ],
      },
      keywords: {
        heading: 'Opdragsleutelwoorde',
        intro:
          'API-opdragte kan hierdie sleutelwoorde gebruik. Hulle word vervang voordat die opdrag gestuur word.',
        colKeyword: 'Sleutelwoord',
        colDesc: 'Vervang deur',
        rows: {
          TRAP_ID: 'Die lokvaltoken se ID.',
          VICTIM_ID: 'Die slagoffer se token-ID.',
          VICTIM_CHAR_ID: 'Die slagoffer se karakter-ID.',
          VICTIM_CHAR_NAME: 'Die slagoffer se karakternaam.',
          TARGET_ID:
            "Die teikentoken se ID (die slagoffer, die token wat dit geaktiveer het, die lokval of 'n gekose token).",
          TRIGGER_ID: 'Die ID van die token wat die lokval geaktiveer het.',
          ACTIVATION_ID: 'Hierdie aktivering se ID.',
          AFFECTED_IDS: "Die ID's van elke geraakte token, geskei deur kommas.",
          PAGE_ID: 'Die lokval se bladsy-ID.',
        },
      },
      commands: {
        heading: 'Opdragte',
        intro:
          "Slegs GMs kan hierdie opdragte gebruik. 'n Lokval kan by sy token-ID of sy naam genoem word.",
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        intro: 'Verander hierdie op die instellingskaart (!itsatrap settings).',
        colKey: 'Instelling',
        colDesc: 'Wat dit doen',
        rows: {
          language: 'Taal van kletskaarte en uitdeelstukke.',
          announcer: 'Naam wat op lokvalboodskappe in die klets gewys word.',
          indicator:
            "Hoe 'n raakgesiende lokval gemerk word: 'n sirkel en ping, slegs 'n ping, of niks.",
          indicatorColour: 'Kleur van die sirkel vir die raakgesiende lokval.',
          maxChainDepth: "Meeste lokvalle wat 'n ketting na mekaar kan aktiveer.",
          outcomeTimeout:
            "Sekondes om vir 'n tema se uitslag te wag voordat aksies wat daarvan afhang, loop.",
          diagnostics: 'Of probleme aan die GM gefluister of slegs gelog word.',
          restartDelayed:
            'Wat gebeur met vertraagde lokvalle wat moes afgaan terwyl die sandbox af was.',
        },
      },
      api: {
        heading: 'Vir Mod-skrywers',
        intro: 'Ander Mods kan hierdie funksies op die ItsATrap-objek gebruik.',
        colFunction: 'Funksie',
        colDesc: 'Wat dit doen',
        rows: {
          activate:
            "Aktiveer 'n lokval. Opsies: source, triggerToken, force, immediate, origin. Gee die aktiverings-ID terug.",
          on: 'Luister na "activated"- of "outcome"-gebeurtenisse. Gee \'n funksie terug wat ophou luister.',
          rearm: "Stel 'n lokval weer. Opsies: scenery, detection.",
          resetDetection: 'Laat karakters die lokval weer raaksien.',
          lockPickFailed:
            "Rapporteer 'n mislukte oopsluitpoging ({lockId, tokenId, total, dc}). Aktiveer gekoppelde lokvalle.",
          getTrapsOnPage: "Gee die gestelde lokvalle op 'n bladsy terug.",
          registerTheme: "Registreer 'n lokvaltema.",
        },
        events: [
          'activated: een keer per aktivering gestuur, met die aktiverings-ID, lokval, bladsy, bron, die token wat dit geaktiveer het en die geraakte tokens.',
          "outcome: vir elke teiken gestuur wanneer die tema 'n uitslag rapporteer: hit, miss, saveFailed, savePassed, affected, unavailable of error, met skade en sy tipes.",
          '!itsatrap activate, rearm en reset kan ook deur Mods gestuur word.',
        ],
      },
      upgrading: {
        heading: 'Opgradering van 3.x',
        points: [
          'Lokvalle behou hul instellings: hulle bly in die GM-notas, en die spinnerak-, verbod-, pluisvlerk- en bloedende-oog-merkers beteken steeds wat hulle voorheen beteken het.',
          'Klank, effekte, TokenMod- en API-opdragte en gekoppelde lokvalle loop nou een keer per aktivering, nie een keer per slagoffer nie. API-opdragte wat VICTIM_ID gebruik het, loop steeds vir elke slagoffer.',
          "Die TrapMaker-makro stuur nou !itsatrap trapmaker. Ou makro's en knoppies werk steeds.",
          'Lokvaltemas vir 3.x werk steeds.',
        ],
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          "ERROR: invalid TrapEffect JSON: die GM-notas is met die hand of deur 'n ander Mod verander. Maak TrapMaker oop en klik Herstel, of stel die lokval weer op.",
          "Niks gebeur wanneer 'n token beweeg nie: kyk of die lokval op die GM-laag is, die spinnerakmerker het en nie gedeaktiveer is nie, en dat Token Collisions, Path Math en Vector Math geïnstalleer is.",
          'Gekose lyne of vorms word geweier: hulle moet tekeninge op dieselfde bladsy wees, en vorms moet gevul en toe wees.',
          'Gebruik !itsatrap check om probleme op die bladsy te lys.',
        ],
      },
      languages: {
        heading: 'Tale',
        body: "Verander die taal met !itsatrap lang gevolg deur 'n kode uit hierdie tabel.",
        colLanguage: 'Taal',
        colNative: 'Eie naam',
        colCode: 'Kode',
      },
      credits: {
        heading: 'Erkennings',
        original: 'Geskryf deur',
        jumpgate: 'Jumpgate-ondersteuning deur',
        maintainer: 'Weergawe 4 deur',
        support: 'Rapporteer probleme op die Roll20-forums of op GitHub.',
      },
    },
  };

  var localeCa = {
    titles: {
      ready: "It's a Trap! està a punt.",
      menu: "It's a Trap!",
      traps: 'Trampes en aquesta pàgina',
      check: 'Comprovació de trampes',
      pending: 'Trampes amb retard',
      settings: "Configuració d'It's a Trap!",
      help: "Ordres d'It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Rearmar',
    },
    messages: {
      readyHint:
        'Selecciona una fitxa i fes clic a la macro {macro} (o escriu !itsatrap trapmaker) per convertir-la en una trampa. Escriu !itsatrap per obrir el menú.',
      upgraded:
        "Actualitzat a {version}. Les teves trampes conserven la configuració. Novetats: rearmar, restablir la detecció, accions d'escenari, objectius per a TokenMod i ordres API, i comprovacions de línies d'activació i formes.",
      missingDependencies:
        "It's a Trap! necessita aquests Mods, que no estan instal·lats: {mods}. Instal·la'ls des de la biblioteca de Mods.",
      madeTrap:
        "Aquesta fitxa ara és una trampa. S'ha mogut a la capa del DJ i té el marcador de teranyina.",
      notSaved: "No s'ha desat.",
      savedWithWarnings: 'Desat, però revisa això:',
      rearmed:
        "{trap} s'ha rearmat. S'han tornat a posar {moved} objecte(s) revelat(s) i {scenery} fitxa(es) d'escenari.",
      rearmEnabled:
        "La trampa s'havia desactivat mentre esperava el seu retard. S'ha tornat a activar.",
      detectionReset: '{trap} es pot tornar a detectar.',
      stillDisabled:
        'La trampa encara està desactivada. Desmarca Desactivada a TrapMaker per armar-la.',
      trapDeleted:
        'Aquesta trampa es va eliminar després de disparar-se. Torna-la a crear a partir de la còpia que es va guardar en eliminar-la.',
      recreated:
        "{trap} s'ha tornat a crear. Cal tornar a configurar les trampes encadenades i els enllaços que feien referència a la fitxa antiga.",
      settingChanged: '{setting} ara és {value}.',
      settingsReset: 'La configuració ha tornat als valors per defecte.',
      journalRebuilt: "S'han reconstruït els documents «{help}» i «{deck}».",
    },
    errors: {
      gmOnly: 'Només un DJ pot fer servir aquesta ordre.',
      selectToken: 'Primer selecciona una fitxa.',
      trapNotFound: 'No hi ha cap trampa «{trap}» en aquesta pàgina.',
      nothingToRestore: 'No hi ha cap configuració anterior per recuperar.',
      noPending: "Aquesta trampa amb retard ja s'ha disparat o s'ha descartat.",
      badSetting: '«{value}» no és un valor vàlid per a {setting}.',
      unknownCommand: 'Ordre desconeguda «{command}».',
      tryHelp: 'Escriu !itsatrap help per veure les ordres.',
      noTokensSelected: 'No hi ha cap fitxa seleccionada.',
      recreate: {
        noCopy:
          "No es va guardar cap còpia d'aquesta trampa. Només es poden tornar a crear les trampes eliminades després de disparar-se.",
        createFailed:
          'Roll20 no ha pogut tornar a crear la fitxa. Potser la imatge és del marketplace.',
      },
    },
    activation: {
      delayed: '{trap} es dispararà d’aquí a {seconds} segon(s).',
      delayedBy: '{who} ha activat {trap}. Es dispararà d’aquí a {seconds} segon(s).',
      failed: {
        notFound: 'No hi ha cap trampa «{trap}».',
        notATrap: '«{trap}» no és una trampa.',
        loop: "{trap} ja s'està disparant, així que la cadena s'ha aturat aquí.",
        tooDeep: "Massa trampes a la cadena a {trap}, així que la cadena s'ha aturat aquí.",
        disabled: '{trap} està desactivada. Desmarca Desactivada a TrapMaker o rearma-la.',
      },
    },
    config: {
      badJson:
        "No s'ha pogut llegir la configuració de la trampa a les seves notes del DJ prop de: {near}",
      notObject: 'Les notes del DJ de la trampa no contenen configuració de trampa.',
      fixFirst:
        'Primer arregla la configuració de la trampa: fes servir Recuperar, o buida les notes del DJ i torna-la a configurar.',
      themeBroke:
        "El tema {theme} ha deixat la configuració il·legible, així que s'ha desfet el canvi.",
      badFields: 'Aquests paràmetres tenen valors que no es poden fer servir: {fields}',
      notSaved: "No s'ha pogut desar {trap}: {fields}",
    },
    checks: {
      configFallback:
        "No es poden llegir les notes del DJ ({detail}). S'està fent servir l'última configuració que funcionava.",
      configBroken:
        'No es poden llegir les notes del DJ ({detail}) i no hi ha cap configuració anterior per fer servir.',
      badField: 'El paràmetre «{field}» té un valor que no es pot fer servir.',
      noTriggerLines:
        "L'àrea d'activació està definida com a línies, però no s'ha triat cap línia.",
      triggerMissing: "Una línia d'activació ({id}) ja no existeix.",
      triggerOtherPage: "Una línia d'activació ({id}) és en una altra pàgina.",
      noAreaShapes: "L'àrea d'efecte està definida com a formes, però no s'ha triat cap forma.",
      areaMissing: "Una forma d'efecte ({id}) ja no existeix.",
      areaOtherPage: "Una forma d'efecte ({id}) és en una altra pàgina.",
      areaNotFilled:
        "Una forma d'efecte ({id}) no té emplenament, així que només el contorn atrapa fitxes.",
      areaNotClosed:
        "Una forma d'efecte ({id}) no està tancada, així que només el contorn atrapa fitxes.",
      ignoreMissing: 'Una fitxa ignorada ({id}) ja no existeix.',
      tokenMissing: 'Una fitxa triada per a accions ({id}) ja no existeix.',
      artMissing: 'Una fitxa de gràfic de revelació ({id}) ja no existeix.',
      sceneryMissing: "Una fitxa d'escenari ({id}) ja no existeix.",
      chainMissing: 'Una trampa encadenada ({id}) ja no existeix.',
      delayStops: "La trampa té un retard, així que les fitxes no s'aturen quan l'activen.",
    },
    geometry: {
      notAPath:
        'Hi ha seleccionat un element {type}. Selecciona línies o formes dibuixades amb les eines de dibuix.',
      otherPage: 'Un dibuix seleccionat ({id}) és en una altra pàgina.',
      noLines: 'Selecciona una o més línies per fer-les servir com a activador.',
      notFilled:
        "La forma {id} no té emplenament. Dona-li un color d'emplenament perquè s'hi atrapin les fitxes de dins.",
      notClosed: "La forma {id} no està tancada. Tanca-la perquè s'hi atrapin les fitxes de dins.",
      noShapes: "Selecciona una o més formes emplenades per fer-les servir com a àrea d'efecte.",
    },
    problems: {
      notANumber: '«{value}» no és un número.',
      badChoice: '«{value}» no és cap de les opcions.',
      badVector: '«{value}» no és un vector. Fes servir [x y] o [x,y] en caselles.',
      selectTokens: 'Primer selecciona les fitxes i després fes clic al botó.',
      selectTraps: 'Primer selecciona les altres fitxes de trampa i després fes clic al botó.',
      selectLocks:
        'Primer selecciona les portes o finestres tancades amb pany i després fes clic al botó.',
      whenNeedsTargets:
        "Només les accions sobre les víctimes poden dependre del resultat. Aquesta s'executa cada vegada.",
      unknownProperty: 'Paràmetre de trampa desconegut «{prop}».',
      badDice: '«{value}» no és una expressió de daus que Roll20 pugui tirar.',
    },
    diagnostics: {
      actionFailed: "{trap}: l'acció {action} ha fallat: {error}",
      areaMissing: "{trap}: la forma d'efecte {id} ja no existeix.",
      triggerMissing: "{trap}: la línia d'activació {id} ja no existeix.",
      artMissing: '{trap}: el gràfic de revelació {id} ja no existeix.',
      commandFailed: "L'ordre «{command}» ha fallat: {error}",
      companionFailed: '{mod} ha fallat: {error}',
      companionMissing: "{mod} no està instal·lat, així que s'ha omès aquella part de la trampa.",
      conditionNoApi:
        "{mod} està instal·lat però encara no accepta condicions d'altres Mods, així que no s'ha aplicat la condició.",
      configBroken:
        '{trap}: no es pot llegir la configuració de la trampa ({detail}). Obre TrapMaker per arreglar-la.',
      configFallback:
        "{trap}: no es pot llegir la configuració de la trampa ({detail}). S'ha fet servir l'última configuració que funcionava.",
      delayedGone: "Una trampa amb retard ({id}) s'ha eliminat abans de disparar-se.",
      error: 'Alguna cosa ha anat malament: {error}',
      fxFailed: "No s'ha pogut reproduir l'efecte especial «{fx}»: {error}",
      indicatorFailed: "No s'ha pogut dibuixar el cercle de trampa detectada: {error}",
      listenerFailed: 'Un Mod que escoltava «{event}» ha fallat: {error}',
      loop: "{trap} ja s'està disparant, així que la cadena s'ha aturat aquí.",
      tooDeep: "La cadena a {trap} té {depth} trampes de profunditat, així que s'ha aturat aquí.",
      marketplaceImage:
        '{name} fa servir una imatge del marketplace, així que no se li pot canviar la cara.',
      noSide: '{name} no té la cara {side} (en té {count}).',
      outcomeError: '{trap}: el tema ha informat d’un error: {error}',
      sceneryMissing: "{trap}: la fitxa d'escenari {id} ja no existeix.",
      soundMissing: 'No hi ha cap pista del jukebox anomenada «{sound}».',
      taskRefused:
        'TaskAutomation no ha iniciat la tasca «{task}» per a {trap}. Comprova que la tasca existeix i que els Mods la poden iniciar.',
      themeFailed: 'El tema de trampes {theme} ha fallat: {error}',
    },
    state: {
      armed: 'Armada',
      disabled: 'Desactivada',
      revealed: 'Revelada',
      noticed: 'Detectada',
      waiting: 'Esperant el seu retard',
    },
    sections: {
      core: 'Trampa',
      trigger: 'Activador',
      activation: 'Quan es dispara',
      detection: 'Detecció i revelació',
      actions: 'Accions',
      scenery: 'Escenari',
      companions: 'Altres Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'Per fer servir línies com a activador, selecciona les línies i després tria «Línies seleccionades».',
      area: 'Per fer servir formes com a àrea, selecciona formes emplenades i tancades i després tria «Formes seleccionades».',
      tokensTarget:
        "Per a l'objectiu «fitxes triades», selecciona les fitxes abans de fer clic al botó.",
      scenery:
        "Selecciona les fitxes d'escenari i després fes clic a Amagar, Mostrar o Cara. L'escenari canvia una vegada per activació.",
    },
    props: {
      name: 'Nom',
      type: 'Tipus',
      message: 'Missatge',
      disabled: 'Desactivada',
      gmOnly: 'Només DJ',
      notes: 'Notes secretes',
      triggerPaths: "Àrea d'activació",
      stopAt: 'Aturar fitxes',
      ignores: 'Fitxes ignorades',
      flying: 'Afecta voladors',
      delay: 'Retard',
      effectShape: "Àrea d'efecte",
      effectDistance: "Radi d'esclat",
      fx: 'Efectes especials',
      sound: 'So',
      triggers: 'Trampes encadenades',
      destroyable: 'Eliminar després',
      searchDist: 'Distància de cerca',
      detectMessage: 'Missatge de detecció',
      revealOpts: 'Revelar',
      revealArt: 'Gràfic de revelació',
      tokenMod: 'TokenMod',
      api: 'Ordres API',
      task: 'Tasca',
      condition: 'Condició',
      locks: 'Panys enllaçats',
      areaOfEffect: "Àrea d'efecte (AoE)",
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nom de la trampa',
      type: 'Tipus de trampa (trampa o perill o enemic amagat)',
      message: 'Missatge que es mostra quan es dispara',
      disabled: 'Desactivada?',
      gmOnly: 'Mostrar només al DJ?',
      notes: 'Notes secretes per al DJ',
      triggerPaths: "Àrea d'activació",
      stopAt: "On s'aturen les fitxes",
      ignores: 'Fitxes ignorades',
      flying: 'Afecta les fitxes voladores?',
      delay: 'Retard en segons (buit per a cap)',
      effectShape: "Àrea d'efecte",
      effectDistance: "Radi d'esclat",
      fxName: "Nom de l'efecte especial (buit per a cap)",
      fxOffset: "Desplaçament inicial de l'efecte [x y] en caselles (opcional)",
      fxDirection: "Direcció de l'efecte [x y] en caselles (opcional)",
      sound: 'Pista del jukebox',
      triggers: 'Trampes encadenades',
      destroyable: 'Eliminar la trampa després de disparar-se?',
      searchDist: 'Distància de cerca passiva (buit per a sense límit)',
      detectMessage: 'Missatge quan un personatge la detecta',
      revealActivate: 'Revelar quan es dispara?',
      revealDetect: 'Revelar quan es detecta?',
      revealLayer: 'Revelar a quina capa?',
      revealArt: 'Gràfic que es mostra en revelar-la',
      tokenMod: 'Arguments de TokenMod (buit per a cap)',
      target: 'Executar-ho sobre',
      when: 'Executar-ho quan',
      api: 'Ordres API (separades amb ;;)',
      sceneryReset: 'Desfer quan es rearma la trampa?',
      side: 'Número de cara',
      task: 'Tasca de TaskAutomation (buit per a cap)',
      conditionName: 'Condició (buit per a cap)',
      conditionRounds: 'Rondes (buit fins que es tregui)',
      locks: 'Panys enllaçats',
      lockMargin: 'Es dispara quan el forçament falla per almenys (0 per a qualsevol fallada)',
      aoeName: "Àrea d'efecte",
      aoeDirection: 'Direcció [x y] en caselles (opcional)',
      kaboomPower: 'Potència de KABOOM',
      kaboomRadius: 'Radi de KABOOM',
      kaboomType: 'Tipus de KABOOM (opcional)',
      kaboomScatter: 'Dispersar?',
      confirmReset: 'Tornar tots els paràmetres als valors per defecte?',
    },
    choices: {
      yes: 'Sí',
      no: 'No',
      selfRectangle: 'Aquesta fitxa (rectangle)',
      selfCircle: 'Aquesta fitxa (cercle)',
      selectedLines: 'Línies seleccionades',
      none: 'Cap',
      selectedTokens: 'Fitxes seleccionades',
      selectedTraps: 'Trampes seleccionades',
      selectedLocks: 'Portes i finestres seleccionades',
      self: 'Aquesta fitxa',
      burst: 'Esclat',
      selectedShapes: 'Formes seleccionades',
    },
    values: {
      none: 'Cap',
      lines: '{count} línia/línies',
      selfRectangle: 'Aquesta fitxa (rectangle)',
      selfCircle: 'Aquesta fitxa (cercle)',
      stop: {
        center: 'Al centre',
        edge: 'A la vora',
        none: 'No aturar',
      },
      tokens: '{count} fitxa/fitxes',
      seconds: '{n} s',
      area: {
        self: 'Aquesta fitxa',
        burst: 'Esclat',
      },
      shapes: '{count} forma/formes',
      traps: '{count} trampa/trampes',
      reveal: 'Quan es dispara: {activate} • Quan es detecta: {detect} • Capa: {layer}',
      artLinked: '{count} fitxa/fitxes de gràfic',
      noArt: 'La mateixa fitxa de la trampa',
      rounds: '{n} ronda/rondes',
      untilRemoved: 'Fins que es tregui',
      lock: 'falla per {margin}+',
    },
    layers: {
      map: 'Mapa',
      objects: 'Fitxes',
    },
    targets: {
      victims: 'Cada víctima',
      once: 'Una vegada',
      trigger: "La fitxa que l'ha activada",
      trap: 'La fitxa de la trampa',
      tokens: 'Fitxes triades',
    },
    when: {
      always: 'Sempre',
      affected: 'Afectada',
      hit: 'Impacte',
      miss: 'Fallada',
      saveFailed: 'Ha fallat la salvació',
      savePassed: 'Ha superat la salvació',
    },
    scenery: {
      hide: 'Amagar {count} fitxa/fitxes',
      reveal: 'Mostrar {count} fitxa/fitxes a {layer}',
      side: 'Girar {count} fitxa/fitxes a la cara {side}',
      resets: 'es desfà en rearmar',
    },
    buttons: {
      activate: 'Activar',
      rearm: 'Rearmar',
      resetDetection: 'Restablir detecció',
      refresh: 'Actualitzar',
      menu: 'Menú',
      restoreSettings: "Recuperar l'última configuració bona",
      remove: 'Treure',
      sceneryHide: 'Amagar',
      sceneryReveal: 'Mostrar',
      scenerySide: 'Cara',
      trapMaker: 'TrapMaker',
      traps: 'Trampes',
      checkPage: 'Comprovar pàgina',
      pending: 'Amb retard',
      settings: 'Configuració',
      help: 'Ajuda',
      edit: 'Editar',
      fire: 'Disparar ara',
      drop: 'Descartar',
      change: 'Canviar',
      resetSettings: 'Restablir configuració',
      recreate: 'Tornar a crear',
      rearmAll: 'Rearmar i restablir detecció',
      rebuild: 'Reconstruir documents',
    },
    menu: {
      page: 'Aquesta pàgina',
      traps: 'Trampes',
      armed: 'Armades',
      noticed: 'Detectades',
      pending: 'Amb retard',
      theme: 'Tema',
      companions: 'Altres Mods',
      hint: 'Selecciona una fitxa i fes clic a {macro} per configurar una trampa.',
      noTraps: 'Encara no hi ha trampes en aquesta pàgina.',
      checked: "S'han comprovat {traps} trampa/trampes: {problems} problema/problemes.",
      noPending: 'No hi ha cap trampa amb retard en espera.',
      overdue: "Endarrerida (el sandbox s'ha reiniciat)",
    },
    settings: {
      language: 'Idioma',
      announcer: "Nom de l'anunciador",
      indicator: 'Marcador de trampa detectada',
      indicatorColour: 'Color del marcador (#rrggbb)',
      maxChainDepth: 'Cadena de trampes més llarga',
      outcomeTimeout: "Segons d'espera per al resultat del tema",
      diagnostics: 'Avisos de problemes',
      restartDelayed: 'Trampes amb retard després d’un reinici',
    },
    settingValues: {
      indicator: {
        circle: 'Cercle i senyal',
        ping: 'Només senyal',
        none: 'Cap',
      },
      diagnostics: {
        gm: 'Xiuxiuejar al DJ',
        off: 'Només registre',
      },
      restartDelayed: {
        ask: 'Preguntar al DJ',
        activate: 'Disparar-les',
        drop: 'Descartar-les',
      },
    },
    help: {
      menu: 'Mostra el menú.',
      trapmaker:
        'Obre TrapMaker a la fitxa seleccionada i la converteix en trampa si encara no ho és.',
      traps: 'Llista les trampes d’aquesta pàgina.',
      check: 'Comprova si a les trampes d’aquesta pàgina falten línies, formes o fitxes.',
      activate:
        'Dispara una trampa ara (--now omet el seu retard, --force dispara una trampa desactivada).',
      rearm:
        "Rearma una trampa: amaga el que ha revelat i la torna a activar (--detection també restableix la detecció, --no-scenery deixa l'escenari tal com està).",
      reset: 'Restableix la detecció perquè els personatges puguin tornar a detectar la trampa.',
      recreate: 'Torna a crear una trampa que es va eliminar després de disparar-se.',
      pending: 'Llista les trampes amb retard que encara esperen.',
      settings: 'Mostra la configuració.',
      setSetting: 'Canvia un paràmetre.',
      lang: "Canvia l'idioma.",
      journal: "Reconstrueix els documents d'Ajuda i de Command Deck.",
      help: 'Mostra aquestes ordres.',
      more: 'El document «{help}» explica tots els paràmetres de les trampes.',
    },
    deck: {
      menuTitle: 'Menú',
      menuDesc:
        'Menú, llista de trampes, comprovació de pàgina, trampes amb retard, configuració i ajuda.',
      selectedTitle: 'Trampa seleccionada',
      selectedDesc: 'Primer selecciona una fitxa de trampa.',
      toolsTitle: 'Eines',
      toolsDesc: "Reconstrueix aquests documents després de canviar l'idioma.",
      footer: 'La macro {macro} obre TrapMaker. Guia completa: «{help}».',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Trampes amagades, activadors i detecció passiva',
      footer: 'Botons: «{deck}»',
      overview: {
        heading: 'Visió general',
        body: "It's a Trap! amaga trampes, portes secretes i altres sorpreses a la capa del DJ. Quan una fitxa passa per l'activador d'una trampa, la trampa es dispara: atura la fitxa, mostra un missatge, reprodueix sons i efectes, canvia l'escenari i passa cada víctima al tema de trampes per a atacs, salvacions i dany. Mentre les fitxes es mouen, el tema també permet que els personatges detectin trampes de manera passiva. Selecciona una fitxa i fes clic a la macro {macro} per configurar-ne una.",
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Posa una fitxa al mapa on hi ha la trampa.',
          'Selecciona-la i fes clic a la macro TrapMaker. Es mou a la capa del DJ i rep el marcador de teranyina.',
          "A TrapMaker, defineix el missatge, l'àrea d'activació i què passa quan es dispara.",
          'Mou una fitxa per sobre per provar-la, o fes clic a Activar.',
          'Fes clic a Rearmar per tornar-ho tot al seu lloc i provar-ho de nou.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker és la targeta de configuració de la trampa. El botó de cada fila demana el valor nou.',
          "Els botons porten l'ID de la trampa, així que dos DJ poden editar dues trampes alhora.",
          'Cada canvi es comprova abans de desar-lo. Un canvi que falla deixa la configuració antiga i explica per què.',
          "Si les notes del DJ estan malmeses, TrapMaker ho diu i ofereix recuperar l'última configuració que funcionava.",
          'No editis a mà les notes del DJ d’una trampa: contenen la seva configuració.',
        ],
      },
      triggers: {
        heading: 'Activadors',
        points: [
          "Aquesta fitxa (rectangle o cercle): l'àrea de la mateixa fitxa de la trampa és l'activador.",
          "Línies seleccionades: selecciona una o més línies dibuixades a la mateixa pàgina i després tria Línies seleccionades. Una fitxa que travessi qualsevol d'elles dispara la trampa.",
          'Cap: la trampa mai es dispara per moviment. Fes-la servir per a portes secretes que només es detecten.',
          "Aturar fitxes: al centre de la trampa, a la vora de l'activador, o gens. Una trampa amb retard mai atura fitxes.",
          "Les fitxes voladores (el marcador d'ala plomosa) s'ignoren tret que Afecta voladors estigui activat.",
          "Retard: la trampa es dispara després dels segons indicats. Està desactivada mentre espera, i l'espera sobreviu a un reinici del sandbox.",
        ],
      },
      activation: {
        heading: 'Quan es dispara',
        points: [
          "Àrea d'efecte: aquesta fitxa, un esclat del radi indicat, o formes seleccionades. Les formes han d'estar emplenades i tancades perquè s'hi atrapin les fitxes de dins.",
          "El so, els efectes especials, l'àrea d'efecte, KABOOM, les revelacions, l'escenari, les trampes encadenades i les ordres d'una sola vegada s'executen una vegada per activació, sigui quin sigui el nombre de fitxes atrapades.",
          'Cada fitxa atrapada es passa al tema, que tira els seus atacs o salvacions i mostra el resultat.',
          'Només DJ: el missatge i els resultats van només al DJ, i els efectes visibles s’ometen.',
          "Eliminar després: la fitxa de la trampa s'elimina un cop s'ha disparat. Rearmar ofereix tornar-la a crear.",
        ],
      },
      targets: {
        heading: 'Accions i objectius',
        points: [
          "TokenMod i les ordres API tenen cadascun un objectiu: cada víctima, una vegada, la fitxa que l'ha activada, la fitxa de la trampa, o fitxes triades.",
          'Les ordres sobre cada víctima poden esperar el resultat: sempre, afectada, impacte, fallada, ha fallat la salvació o ha superat la salvació.',
          'Separa diverses ordres API amb ;; i fes servir les paraules clau de sota per als ID.',
        ],
      },
      scenery: {
        heading: 'Escenari',
        points: [
          "Les accions d'escenari canvien altres fitxes quan la trampa es dispara: les amaguen, les mostren a la capa de mapa o de fitxes, o les giren a una altra cara.",
          "Un pont de corda, per exemple, gira a la seva cara trencada. L'escenari canvia una vegada, no una vegada per víctima.",
          'Marca una acció «es desfà en rearmar» per tornar a posar la fitxa quan es rearma la trampa.',
          'Les fitxes amb imatges del marketplace no poden canviar de cara. Primer puja les imatges a la teva biblioteca.',
        ],
      },
      detection: {
        heading: 'Detecció i revelació',
        points: [
          'Mentre les fitxes es mouen, el tema tira cerques passives per a les trampes que poden veure dins de la distància de cerca. Les parets bloquegen la visió.',
          "Una trampa detectada rep un cercle i un senyal, i es mostren les seves línies d'activació i formes.",
          'Revelar mou la trampa (o el seu gràfic) a una capa visible quan es dispara o es detecta.',
          'Amb un gràfic de revelació, es mostra el gràfic i la fitxa de la trampa continua amagada i armada.',
          'Restablir detecció treu el cercle, amaga el que la detecció havia mostrat i permet que els personatges tornin a detectar la trampa.',
        ],
      },
      rearm: {
        heading: 'Rearmar',
        points: [
          'Rearmar torna a amagar el que la trampa va revelar en disparar-se i la torna a la capa del DJ.',
          'Torna a activar una trampa que el Mod havia desactivat pel seu retard. Una trampa que vas desactivar tu continua desactivada.',
          "Les accions d'escenari marcades «es desfà en rearmar» tornen a posar les seves fitxes.",
          'Rearmar i restablir detecció fa totes dues coses alhora.',
        ],
      },
      chains: {
        heading: 'Trampes encadenades',
        points: [
          'Les trampes encadenades es disparen quan es dispara aquesta trampa.',
          "Una trampa que ja s'està disparant a la cadena s'omet, així que els bucles no poden ser infinits.",
          'El paràmetre Cadena de trampes més llarga atura les cadenes molt llargues.',
        ],
      },
      companions: {
        heading: 'Altres Mods',
        points: [
          'TokenMod: canvia les fitxes a què apunta la trampa (marcadors, barres, llum).',
          "TaskAutomation: inicia una tasca una vegada per activació. La tasca s'ha d'executar com a servei del DJ. Rep la trampa, l'activador i les fitxes afectades.",
          'Condition Tracker 1.3.0 o posterior: afegeix una condició a cada fitxa afectada.',
          'Locksmith: enllaça una trampa a una porta o finestra tancada amb pany. Un forçament que falla per almenys el marge la dispara.',
          "ScriptCards: crida un script amb l'acció d'ordres API i passa-li els ID amb les paraules clau.",
          'Combat Encounter Director 1.0.4 o posterior: revela, amaga o reforça les fitxes triades amb una ordre API com ara !ced reveal --ids TARGET_ID.',
          'Areas of Effect i KABOOM: es mostren quan estan instal·lats.',
        ],
      },
      themes: {
        heading: 'Temes de trampes',
        points: [
          'Un tema de trampes afegeix un sistema de joc: atacs, salvacions, dany i cerques passives.',
          'Instal·la el tema del teu sistema. Sense cap tema, el tema per defecte només mostra el missatge.',
          'La configuració del tema apareix a TrapMaker a Tema.',
          "Els temes escrits per a It's a Trap! 3 continuen funcionant.",
        ],
      },
      keywords: {
        heading: "Paraules clau d'ordres",
        intro:
          "Les ordres API poden fer servir aquestes paraules clau. Se substitueixen abans d'enviar l'ordre.",
        colKeyword: 'Paraula clau',
        colDesc: 'Se substitueix per',
        rows: {
          TRAP_ID: "L'ID de la fitxa de la trampa.",
          VICTIM_ID: "L'ID de la fitxa de la víctima.",
          VICTIM_CHAR_ID: "L'ID del personatge de la víctima.",
          VICTIM_CHAR_NAME: 'El nom del personatge de la víctima.',
          TARGET_ID:
            "L'ID de la fitxa objectiu (la víctima, la fitxa que l'ha activada, la trampa o una fitxa triada).",
          TRIGGER_ID: "L'ID de la fitxa que ha activat la trampa.",
          ACTIVATION_ID: "L'ID d'aquesta activació.",
          AFFECTED_IDS: 'Els ID de totes les fitxes afectades, separats per comes.',
          PAGE_ID: "L'ID de la pàgina de la trampa.",
        },
      },
      commands: {
        heading: 'Ordres',
        intro:
          'Només els DJ poden fer servir aquestes ordres. Una trampa es pot indicar pel seu ID de fitxa o pel seu nom.',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        intro: 'Canvia-ho a la targeta de configuració (!itsatrap settings).',
        colKey: 'Paràmetre',
        colDesc: 'Què fa',
        rows: {
          language: 'Idioma de les targetes de xat i dels documents.',
          announcer: 'Nom que es mostra als missatges de trampa al xat.',
          indicator:
            'Com es marca una trampa detectada: un cercle i un senyal, només un senyal, o res.',
          indicatorColour: 'Color del cercle de trampa detectada.',
          maxChainDepth: 'Màxim de trampes que una cadena pot disparar seguides.',
          outcomeTimeout:
            "Segons d'espera per al resultat d'un tema abans d'executar les accions que en depenen.",
          diagnostics: 'Si els problemes es xiuxiuegen al DJ o només es registren.',
          restartDelayed:
            'Què passa amb les trampes amb retard que tocaven mentre el sandbox estava aturat.',
        },
      },
      api: {
        heading: 'Per a autors de Mods',
        intro: "Altres Mods poden fer servir aquestes funcions de l'objecte ItsATrap.",
        colFunction: 'Funció',
        colDesc: 'Què fa',
        rows: {
          activate:
            "Dispara una trampa. Opcions: source, triggerToken, force, immediate, origin. Retorna l'ID d'activació.",
          on: 'Escolta els esdeveniments «activated» o «outcome». Retorna una funció que deixa d’escoltar.',
          rearm: 'Rearma una trampa. Opcions: scenery, detection.',
          resetDetection: 'Permet que els personatges tornin a detectar la trampa.',
          lockPickFailed:
            'Informa d’un forçament fallit ({lockId, tokenId, total, dc}). Dispara les trampes enllaçades.',
          getTrapsOnPage: "Retorna les trampes armades d'una pàgina.",
          registerTheme: 'Registra un tema de trampes.',
        },
        events: [
          "activated: s'envia una vegada per activació, amb l'ID d'activació, la trampa, la pàgina, l'origen, la fitxa que l'ha activada i les fitxes afectades.",
          "outcome: s'envia per a cada objectiu quan el tema informa d'un resultat: hit, miss, saveFailed, savePassed, affected, unavailable o error, amb el dany i els seus tipus.",
          '!itsatrap activate, rearm i reset també els poden enviar els Mods.',
        ],
      },
      upgrading: {
        heading: 'Actualització des de 3.x',
        points: [
          'Les trampes conserven la configuració: continua a les notes del DJ, i els marcadors de teranyina, prohibició, ala plomosa i ull sagnant signifiquen el mateix que abans.',
          "El so, els efectes, TokenMod, les ordres API i les trampes encadenades ara s'executen una vegada per activació, no una vegada per víctima. Les ordres API que feien servir VICTIM_ID encara s'executen per a cada víctima.",
          'La macro TrapMaker ara envia !itsatrap trapmaker. Les macros i botons antics continuen funcionant.',
          'Els temes de trampes per a 3.x continuen funcionant.',
        ],
      },
      troubleshooting: {
        heading: 'Resolució de problemes',
        points: [
          "ERROR: invalid TrapEffect JSON: les notes del DJ s'han canviat a mà o des d'un altre Mod. Obre TrapMaker i fes clic a Recuperar, o torna a configurar la trampa.",
          'No passa res quan es mou una fitxa: comprova que la trampa és a la capa del DJ, té el marcador de teranyina i no està desactivada, i que Token Collisions, Path Math i Vector Math estan instal·lats.',
          "Es rebutgen les línies o formes seleccionades: han de ser dibuixos de la mateixa pàgina, i les formes han d'estar emplenades i tancades.",
          'Fes servir !itsatrap check per llistar els problemes de la pàgina.',
        ],
      },
      languages: {
        heading: 'Idiomes',
        body: "Canvia l'idioma amb !itsatrap lang seguit d'un codi d'aquesta taula.",
        colLanguage: 'Idioma',
        colNative: 'Nom propi',
        colCode: 'Codi',
      },
      credits: {
        heading: 'Crèdits',
        original: 'Escrit per',
        jumpgate: 'Compatibilitat amb Jumpgate per',
        maintainer: 'Versió 4 per',
        support: 'Informa de problemes als fòrums de Roll20 o a GitHub.',
      },
    },
  };

  var localeZhTW = {
    titles: {
      ready: "It's a Trap! 已就緒。",
      menu: "It's a Trap!",
      traps: '此頁面上的陷阱',
      check: '陷阱檢查',
      pending: '延遲陷阱',
      settings: "It's a Trap! 設定",
      help: "It's a Trap! 指令",
      trapMaker: 'TrapMaker：{name}',
      rearm: '重新布置',
    },
    messages: {
      readyHint:
        '選取一個代幣並點選 {macro} 巨集（或輸入 !itsatrap trapmaker），即可將它設為陷阱。輸入 !itsatrap 開啟選單。',
      upgraded:
        '已更新至 {version}。你的陷阱會保留原有設定。新功能：重新布置、重設偵測、場景動作、TokenMod 與 API 指令的目標，以及觸發線與形狀的檢查。',
      missingDependencies: "It's a Trap! 需要以下尚未安裝的 Mod：{mods}。請從 Mod 資料庫安裝。",
      madeTrap: '此代幣現在是陷阱了。它已移至 GM 圖層，並加上蜘蛛網標記。',
      notSaved: '未儲存。',
      savedWithWarnings: '已儲存，但請檢查以下內容：',
      rearmed: '{trap} 已重新布置。已放回 {moved} 個揭露的物件與 {scenery} 個場景代幣。',
      rearmEnabled: '陷阱在等待延遲期間被關閉，現已重新開啟。',
      detectionReset: '{trap} 可以再次被發現。',
      stillDisabled: '陷阱仍處於停用狀態。請在 TrapMaker 中關閉「停用」以布置它。',
      trapDeleted: '此陷阱在觸發後已被刪除。請從刪除時保留的副本重新建立。',
      recreated: '{trap} 已重新建立。指向舊代幣的連鎖陷阱與連結需要重新設定。',
      settingChanged: '{setting} 現在為 {value}。',
      settingsReset: '設定已恢復為預設值。',
      journalRebuilt: '「{help}」與「{deck}」講義已重建。',
    },
    errors: {
      gmOnly: '只有 GM 可以使用此指令。',
      selectToken: '請先選取一個代幣。',
      trapNotFound: '此頁面上沒有名為「{trap}」的陷阱。',
      nothingToRestore: '沒有可還原的先前設定。',
      noPending: '該延遲陷阱已經觸發或已被取消。',
      badSetting: '「{value}」不是 {setting} 的有效值。',
      unknownCommand: '未知的指令「{command}」。',
      tryHelp: '輸入 !itsatrap help 查看指令。',
      noTokensSelected: '未選取任何代幣。',
      recreate: {
        noCopy: '沒有保留該陷阱的副本。只有觸發後被刪除的陷阱才能重新建立。',
        createFailed: 'Roll20 無法重新建立該代幣。它的圖片可能來自市集。',
      },
    },
    activation: {
      delayed: '{trap} 將在 {seconds} 秒後觸發。',
      delayedBy: '{who} 啟動了 {trap}。它將在 {seconds} 秒後觸發。',
      failed: {
        notFound: '沒有名為「{trap}」的陷阱。',
        notATrap: '「{trap}」不是陷阱。',
        loop: '{trap} 已在觸發中，因此連鎖在此停止。',
        tooDeep: '連鎖在 {trap} 處包含太多陷阱，因此在此停止。',
        disabled: '{trap} 已停用。請在 TrapMaker 中關閉「停用」，或重新布置它。',
      },
    },
    config: {
      badJson: '無法讀取陷阱 GM 筆記中的設定，問題位置附近：{near}',
      notObject: '此陷阱的 GM 筆記中沒有陷阱設定。',
      fixFirst: '請先修正陷阱設定：使用「還原」，或清除 GM 筆記後重新設定。',
      themeBroke: '{theme} 主題讓設定無法讀取，因此已復原此變更。',
      badFields: '以下設定的值無法使用：{fields}',
      notSaved: '無法儲存 {trap}：{fields}',
    },
    checks: {
      configFallback: '無法讀取 GM 筆記（{detail}）。目前使用最後一次可用的設定。',
      configBroken: '無法讀取 GM 筆記（{detail}），且沒有可用的先前設定。',
      badField: '設定「{field}」的值無法使用。',
      noTriggerLines: '觸發區域設為線條，但未選擇任何線條。',
      triggerMissing: '觸發線（{id}）已不存在。',
      triggerOtherPage: '觸發線（{id}）位於其他頁面。',
      noAreaShapes: '作用區域設為形狀，但未選擇任何形狀。',
      areaMissing: '作用形狀（{id}）已不存在。',
      areaOtherPage: '作用形狀（{id}）位於其他頁面。',
      areaNotFilled: '作用形狀（{id}）沒有填色，因此只有外框能捕捉代幣。',
      areaNotClosed: '作用形狀（{id}）未封閉，因此只有外框能捕捉代幣。',
      ignoreMissing: '被忽略的代幣（{id}）已不存在。',
      tokenMissing: '為動作選擇的代幣（{id}）已不存在。',
      artMissing: '揭露圖像代幣（{id}）已不存在。',
      sceneryMissing: '場景代幣（{id}）已不存在。',
      chainMissing: '連鎖陷阱（{id}）已不存在。',
      delayStops: '此陷阱有延遲，因此觸發它的代幣不會被停下。',
    },
    geometry: {
      notAPath: '目前選取的是 {type}。請選取用繪圖工具畫出的線條或形狀。',
      otherPage: '選取的繪圖（{id}）位於其他頁面。',
      noLines: '請選取一條或多條線作為觸發。',
      notFilled: '形狀 {id} 沒有填色。請為它加上填色，才能捕捉其中的代幣。',
      notClosed: '形狀 {id} 未封閉。請將它封閉，才能捕捉其中的代幣。',
      noShapes: '請選取一個或多個有填色的形狀作為作用區域。',
    },
    problems: {
      notANumber: '「{value}」不是數字。',
      badChoice: '「{value}」不是可用的選項。',
      badVector: '「{value}」不是向量。請以格數使用 [x y] 或 [x,y]。',
      selectTokens: '請先選取代幣，再點選按鈕。',
      selectTraps: '請先選取其他陷阱代幣，再點選按鈕。',
      selectLocks: '請先選取上鎖的門或窗，再點選按鈕。',
      whenNeedsTargets: '只有針對受害者的動作才能依結果執行。此動作每次都會執行。',
      unknownProperty: '未知的陷阱設定「{prop}」。',
      badDice: '「{value}」不是 Roll20 能擲出的骰子運算式。',
    },
    diagnostics: {
      actionFailed: '{trap}：{action} 動作失敗：{error}',
      areaMissing: '{trap}：作用形狀 {id} 已不存在。',
      triggerMissing: '{trap}：觸發線 {id} 已不存在。',
      artMissing: '{trap}：揭露圖像 {id} 已不存在。',
      commandFailed: '指令「{command}」失敗：{error}',
      companionFailed: '{mod} 失敗：{error}',
      companionMissing: '{mod} 未安裝，因此略過了陷阱的該部分。',
      conditionNoApi: '{mod} 已安裝，但尚無法接收其他 Mod 的狀態，因此未套用狀態。',
      configBroken: '{trap}：無法讀取陷阱設定（{detail}）。請開啟 TrapMaker 修正。',
      configFallback: '{trap}：無法讀取陷阱設定（{detail}）。已使用最後一次可用的設定。',
      delayedGone: '延遲陷阱（{id}）在觸發前已被刪除。',
      error: '發生錯誤：{error}',
      fxFailed: '無法播放特效「{fx}」：{error}',
      indicatorFailed: '無法繪製已發現陷阱的圓圈：{error}',
      listenerFailed: '監聽「{event}」的 Mod 失敗：{error}',
      loop: '{trap} 已在觸發中，因此連鎖在此停止。',
      tooDeep: '連鎖在 {trap} 處已達 {depth} 層陷阱，因此在此停止。',
      marketplaceImage: '{name} 使用市集圖片，因此無法更換面。',
      noSide: '{name} 沒有第 {side} 面（它有 {count} 面）。',
      outcomeError: '{trap}：主題回報錯誤：{error}',
      sceneryMissing: '{trap}：場景代幣 {id} 已不存在。',
      soundMissing: '沒有名為「{sound}」的點唱機曲目。',
      taskRefused:
        'TaskAutomation 未為 {trap} 啟動任務「{task}」。請確認該任務存在且允許由 Mod 啟動。',
      themeFailed: '{theme} 陷阱主題失敗：{error}',
    },
    state: {
      armed: '已布置',
      disabled: '已停用',
      revealed: '已揭露',
      noticed: '已發現',
      waiting: '等待延遲中',
    },
    sections: {
      core: '陷阱',
      trigger: '觸發',
      activation: '觸發時',
      detection: '偵測與揭露',
      actions: '動作',
      scenery: '場景',
      companions: '其他 Mod',
      theme: '主題：{theme}',
    },
    hints: {
      trigger: '若要以線條作為觸發，請選取線條後選擇「選取的線條」。',
      area: '若要以形狀作為區域，請選取有填色且封閉的形狀後選擇「選取的形狀」。',
      tokensTarget: '若目標為「指定代幣」，請在點選按鈕前先選取代幣。',
      scenery: '選取場景代幣後點選「隱藏」、「顯示」或「面」。場景每次觸發只變更一次。',
    },
    props: {
      name: '名稱',
      type: '類型',
      message: '訊息',
      disabled: '停用',
      gmOnly: '僅限 GM',
      notes: '祕密筆記',
      triggerPaths: '觸發區域',
      stopAt: '停下代幣',
      ignores: '忽略的代幣',
      flying: '影響飛行者',
      delay: '延遲',
      effectShape: '作用區域',
      effectDistance: '爆發半徑',
      fx: '特效',
      sound: '音效',
      triggers: '連鎖陷阱',
      destroyable: '觸發後刪除',
      searchDist: '搜索距離',
      detectMessage: '發現訊息',
      revealOpts: '揭露',
      revealArt: '揭露圖像',
      tokenMod: 'TokenMod',
      api: 'API 指令',
      task: '任務',
      condition: '狀態',
      locks: '連結的鎖',
      areaOfEffect: '效果範圍',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: '陷阱名稱',
      type: '陷阱類型（陷阱、危害或隱藏敵人）',
      message: '觸發時顯示的訊息',
      disabled: '停用？',
      gmOnly: '只顯示給 GM？',
      notes: '給 GM 的祕密筆記',
      triggerPaths: '觸發區域',
      stopAt: '代幣停下的位置',
      ignores: '忽略的代幣',
      flying: '影響飛行代幣？',
      delay: '延遲秒數（留空表示無）',
      effectShape: '作用區域',
      effectDistance: '爆發半徑',
      fxName: '特效名稱（留空表示無）',
      fxOffset: '特效起點偏移 [x y]，以格為單位（選填）',
      fxDirection: '特效方向 [x y]，以格為單位（選填）',
      sound: '點唱機曲目',
      triggers: '連鎖陷阱',
      destroyable: '觸發後刪除陷阱？',
      searchDist: '被動搜索距離（留空表示不限）',
      detectMessage: '角色發現時的訊息',
      revealActivate: '觸發時揭露？',
      revealDetect: '被發現時揭露？',
      revealLayer: '揭露到哪個圖層？',
      revealArt: '揭露時顯示的圖像',
      tokenMod: 'TokenMod 參數（留空表示無）',
      target: '執行對象',
      when: '執行時機',
      api: 'API 指令（以 ;; 分隔）',
      sceneryReset: '重新布置陷阱時復原？',
      side: '面編號',
      task: 'TaskAutomation 任務（留空表示無）',
      conditionName: '狀態（留空表示無）',
      conditionRounds: '回合數（留空表示直到移除）',
      locks: '連結的鎖',
      lockMargin: '開鎖失敗至少多少時觸發（0 表示任何失敗）',
      aoeName: '效果範圍',
      aoeDirection: '方向 [x y]，以格為單位（選填）',
      kaboomPower: 'KABOOM 威力',
      kaboomRadius: 'KABOOM 半徑',
      kaboomType: 'KABOOM 類型（選填）',
      kaboomScatter: '散射？',
      confirmReset: '將所有設定恢復為預設值？',
    },
    choices: {
      yes: '是',
      no: '否',
      selfRectangle: '此代幣（矩形）',
      selfCircle: '此代幣（圓形）',
      selectedLines: '選取的線條',
      none: '無',
      selectedTokens: '選取的代幣',
      selectedTraps: '選取的陷阱',
      selectedLocks: '選取的門窗',
      self: '此代幣',
      burst: '爆發',
      selectedShapes: '選取的形狀',
    },
    values: {
      none: '無',
      lines: '{count} 條線',
      selfRectangle: '此代幣（矩形）',
      selfCircle: '此代幣（圓形）',
      stop: {
        center: '在中心',
        edge: '在邊緣',
        none: '不停下',
      },
      tokens: '{count} 個代幣',
      seconds: '{n} 秒',
      area: {
        self: '此代幣',
        burst: '爆發',
      },
      shapes: '{count} 個形狀',
      traps: '{count} 個陷阱',
      reveal: '觸發時：{activate} • 被發現時：{detect} • 圖層：{layer}',
      artLinked: '{count} 個圖像代幣',
      noArt: '陷阱代幣本身',
      rounds: '{n} 回合',
      untilRemoved: '直到移除',
      lock: '失敗 {margin}+',
    },
    layers: {
      map: '地圖',
      objects: '代幣',
    },
    targets: {
      victims: '每位受害者',
      once: '一次',
      trigger: '觸發它的代幣',
      trap: '陷阱代幣',
      tokens: '指定代幣',
    },
    when: {
      always: '總是',
      affected: '受影響',
      hit: '命中',
      miss: '未命中',
      saveFailed: '豁免失敗',
      savePassed: '豁免成功',
    },
    scenery: {
      hide: '隱藏 {count} 個代幣',
      reveal: '在{layer}顯示 {count} 個代幣',
      side: '將 {count} 個代幣翻到第 {side} 面',
      resets: '重新布置時復原',
    },
    buttons: {
      activate: '觸發',
      rearm: '重新布置',
      resetDetection: '重設偵測',
      refresh: '重新整理',
      menu: '選單',
      restoreSettings: '還原最後可用的設定',
      remove: '移除',
      sceneryHide: '隱藏',
      sceneryReveal: '顯示',
      scenerySide: '面',
      trapMaker: 'TrapMaker',
      traps: '陷阱',
      checkPage: '檢查頁面',
      pending: '延遲中',
      settings: '設定',
      help: '說明',
      edit: '編輯',
      fire: '立即觸發',
      drop: '取消',
      change: '變更',
      resetSettings: '重設設定',
      recreate: '重新建立',
      rearmAll: '重新布置並重設偵測',
      rebuild: '重建講義',
    },
    menu: {
      page: '此頁面',
      traps: '陷阱',
      armed: '已布置',
      noticed: '已發現',
      pending: '延遲中',
      theme: '主題',
      companions: '其他 Mod',
      hint: '選取一個代幣並點選 {macro} 來設定陷阱。',
      noTraps: '此頁面上還沒有陷阱。',
      checked: '已檢查 {traps} 個陷阱：{problems} 個問題。',
      noPending: '沒有等待中的延遲陷阱。',
      overdue: '已逾時（沙盒曾重新啟動）',
    },
    settings: {
      language: '語言',
      announcer: '播報者名稱',
      indicator: '已發現陷阱的標示',
      indicatorColour: '標示顏色（#rrggbb）',
      maxChainDepth: '最長陷阱連鎖',
      outcomeTimeout: '等待主題結果的秒數',
      diagnostics: '問題警告',
      restartDelayed: '重新啟動後的延遲陷阱',
    },
    settingValues: {
      indicator: {
        circle: '圓圈與標記',
        ping: '僅標記',
        none: '無',
      },
      diagnostics: {
        gm: '密語告知 GM',
        off: '僅記錄',
      },
      restartDelayed: {
        ask: '詢問 GM',
        activate: '觸發它們',
        drop: '取消它們',
      },
    },
    help: {
      menu: '顯示選單。',
      trapmaker: '對選取的代幣開啟 TrapMaker；若它還不是陷阱，就將它設為陷阱。',
      traps: '列出此頁面上的陷阱。',
      check: '檢查此頁面上每個陷阱是否缺少線條、形狀與代幣。',
      activate: '立即觸發陷阱（--now 略過延遲，--force 觸發已停用的陷阱）。',
      rearm:
        '重新布置陷阱：隱藏它揭露的內容並重新開啟它（--detection 同時重設偵測，--no-scenery 保持場景不變）。',
      reset: '重設偵測，讓角色能再次發現陷阱。',
      recreate: '重新建立觸發後被刪除的陷阱。',
      pending: '列出仍在等待的延遲陷阱。',
      settings: '顯示設定。',
      setSetting: '變更設定。',
      lang: '變更語言。',
      journal: '重建「說明」與「指令面板」講義。',
      help: '顯示這些指令。',
      more: '「{help}」講義說明了每一項陷阱設定。',
    },
    deck: {
      menuTitle: '選單',
      menuDesc: '選單、陷阱清單、頁面檢查、延遲陷阱、設定與說明。',
      selectedTitle: '選取的陷阱',
      selectedDesc: '請先選取一個陷阱代幣。',
      toolsTitle: '工具',
      toolsDesc: '變更語言後請重建這些講義。',
      footer: '{macro} 巨集會開啟 TrapMaker。完整指南：「{help}」。',
    },
    handout: {
      versionLabel: '版本',
      subtitle: '隱藏陷阱、觸發與被動偵測',
      footer: '按鈕：「{deck}」',
      overview: {
        heading: '概覽',
        body: "It's a Trap! 會將陷阱、密門與其他驚喜藏在 GM 圖層。當代幣穿過陷阱的觸發區時，陷阱就會觸發：停下代幣、顯示訊息、播放音效與特效、變更場景，並將每位受害者交給陷阱主題處理攻擊、豁免與傷害。代幣移動時，主題也會讓角色被動發現陷阱。選取一個代幣並點選 {macro} 巨集即可設定陷阱。",
      },
      quickStart: {
        heading: '快速入門',
        steps: [
          '在地圖上陷阱所在的位置放一個代幣。',
          '選取它並點選 TrapMaker 巨集。它會移至 GM 圖層並加上蜘蛛網標記。',
          '在 TrapMaker 中設定訊息、觸發區域，以及觸發時會發生什麼事。',
          '讓一個代幣經過它來測試，或點選「觸發」。',
          '點選「重新布置」將一切復原後再試一次。',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker 是陷阱的設定卡。每一列的按鈕都會詢問新的值。',
          '按鈕帶有陷阱 ID，因此兩位 GM 可以同時編輯兩個陷阱。',
          '每次變更都會在儲存前檢查。失敗的變更會保留舊設定並說明原因。',
          '若 GM 筆記損毀，TrapMaker 會告知並提供還原最後可用設定的選項。',
          '請勿手動編輯陷阱的 GM 筆記：裡面存放著它的設定。',
        ],
      },
      triggers: {
        heading: '觸發',
        points: [
          '此代幣（矩形或圓形）：陷阱代幣本身的範圍就是觸發區。',
          '選取的線條：選取同一頁面上畫出的一條或多條線，然後選擇「選取的線條」。任何代幣穿越其中一條線都會觸發陷阱。',
          '無：陷阱永遠不會因移動而觸發。適用於只能被發現的密門。',
          '停下代幣：停在陷阱中心、觸發區邊緣，或完全不停下。有延遲的陷阱永遠不會停下代幣。',
          '飛行代幣（fluffy-wing 標記）會被忽略，除非開啟「影響飛行者」。',
          '延遲：陷阱會在指定秒數後觸發。等待期間它會被關閉，且等待在沙盒重新啟動後仍會持續。',
        ],
      },
      activation: {
        heading: '觸發時',
        points: [
          '作用區域：此代幣、指定半徑的爆發，或選取的形狀。形狀必須有填色且封閉，才能捕捉其中的代幣。',
          '音效、特效、效果範圍、KABOOM、揭露、場景、連鎖陷阱與一次性指令，每次觸發只執行一次，無論捕捉到多少代幣。',
          '每個被捕捉的代幣都會交給主題，由主題擲攻擊或豁免並顯示結果。',
          '僅限 GM：訊息與結果只會傳給 GM，並略過可見的效果。',
          '觸發後刪除：陷阱代幣在觸發後會被刪除。重新布置時會提供重新建立它的選項。',
        ],
      },
      targets: {
        heading: '動作與目標',
        points: [
          'TokenMod 與 API 指令各有一個目標：每位受害者、一次、觸發它的代幣、陷阱代幣，或指定代幣。',
          '針對每位受害者的指令可以等待結果：總是、受影響、命中、未命中、豁免失敗或豁免成功。',
          '多個 API 指令請以 ;; 分隔，並使用下方的關鍵字代表 ID。',
        ],
      },
      scenery: {
        heading: '場景',
        points: [
          '場景動作會在陷阱觸發時變更其他代幣：隱藏它們、在地圖或代幣圖層顯示它們，或將它們翻到另一面。',
          '例如，吊橋會翻到斷裂的那一面。場景只變更一次，而不是每位受害者各一次。',
          '將動作標記為「重新布置時復原」，即可在陷阱重新布置時將代幣放回。',
          '使用市集圖片的代幣無法更換面。請先將圖片上傳到你的資料庫。',
        ],
      },
      detection: {
        heading: '偵測與揭露',
        points: [
          '代幣移動時，主題會為它們在搜索距離內看得到的陷阱擲被動搜索。牆壁會阻擋視線。',
          '被發現的陷阱會顯示圓圈與標記，其觸發線與形狀也會顯示出來。',
          '揭露會在陷阱觸發或被發現時，將陷阱（或其圖像）移到可見的圖層。',
          '若設有揭露圖像，會顯示該圖像，陷阱代幣則保持隱藏且布置中。',
          '重設偵測會移除圓圈、隱藏偵測時顯示的內容，並讓角色能再次發現陷阱。',
        ],
      },
      rearm: {
        heading: '重新布置',
        points: [
          '重新布置會再次隱藏陷阱觸發時揭露的內容，並將它移回 GM 圖層。',
          '它會重新開啟 Mod 因延遲而關閉的陷阱。你自行停用的陷阱則保持停用。',
          '標記為「重新布置時復原」的場景動作會將其代幣放回。',
          '「重新布置並重設偵測」會同時執行兩者。',
        ],
      },
      chains: {
        heading: '連鎖陷阱',
        points: [
          '連鎖陷阱會在此陷阱觸發時一起觸發。',
          '連鎖中已在觸發的陷阱會被略過，因此迴圈不會無限執行。',
          '「最長陷阱連鎖」設定會停止過長的連鎖。',
        ],
      },
      companions: {
        heading: '其他 Mod',
        points: [
          'TokenMod：變更陷阱所指定的代幣（標記、狀態列、光源）。',
          'TaskAutomation：每次觸發啟動一次任務。任務必須以 GM 服務執行。陷阱、觸發代幣與受影響的代幣會傳給它。',
          'Condition Tracker 1.3.0 或更新版本：為每個受影響的代幣加上狀態。',
          'Locksmith：將陷阱連結到上鎖的門或窗。開鎖失敗達到指定差距時就會觸發陷阱。',
          'ScriptCards：透過 API 指令動作呼叫腳本，並以關鍵字傳遞 ID。',
          'Combat Encounter Director 1.0.4 或更新版本：以 API 指令（例如 !ced reveal --ids TARGET_ID）揭露、隱藏或增援所選代幣。',
          'Areas of Effect 與 KABOOM：安裝後才會顯示。',
        ],
      },
      themes: {
        heading: '陷阱主題',
        points: [
          '陷阱主題會加入遊戲系統：攻擊、豁免、傷害與被動搜索。',
          '請安裝適用於你的系統的主題。若沒有安裝，預設主題只會顯示訊息。',
          '主題設定會出現在 TrapMaker 的「主題」區段。',
          "為 It's a Trap! 3 撰寫的主題仍可繼續使用。",
        ],
      },
      keywords: {
        heading: '指令關鍵字',
        intro: 'API 指令可以使用這些關鍵字。它們會在指令送出前被取代。',
        colKeyword: '關鍵字',
        colDesc: '取代為',
        rows: {
          TRAP_ID: '陷阱代幣的 ID。',
          VICTIM_ID: '受害者的代幣 ID。',
          VICTIM_CHAR_ID: '受害者的角色 ID。',
          VICTIM_CHAR_NAME: '受害者的角色名稱。',
          TARGET_ID: '目標代幣的 ID（受害者、觸發它的代幣、陷阱或指定代幣）。',
          TRIGGER_ID: '觸發陷阱的代幣 ID。',
          ACTIVATION_ID: '此次觸發的 ID。',
          AFFECTED_IDS: '所有受影響代幣的 ID，以逗號分隔。',
          PAGE_ID: '陷阱所在頁面的 ID。',
        },
      },
      commands: {
        heading: '指令',
        intro: '只有 GM 可以使用這些指令。陷阱可以用代幣 ID 或名稱指定。',
        colCommand: '指令',
        colDesc: '功能',
      },
      settings: {
        heading: '設定',
        intro: '請在設定卡中變更（!itsatrap settings）。',
        colKey: '設定',
        colDesc: '功能',
        rows: {
          language: '聊天卡片與講義的語言。',
          announcer: '聊天中陷阱訊息顯示的名稱。',
          indicator: '已發現陷阱的標示方式：圓圈與標記、僅標記，或不標示。',
          indicatorColour: '已發現陷阱圓圈的顏色。',
          maxChainDepth: '一條連鎖最多可連續觸發的陷阱數。',
          outcomeTimeout: '執行依賴主題結果的動作前，等待該結果的秒數。',
          diagnostics: '問題是以密語告知 GM，還是只記錄到日誌。',
          restartDelayed: '沙盒停止期間到期的延遲陷阱如何處理。',
        },
      },
      api: {
        heading: '給 Mod 作者',
        intro: '其他 Mod 可以使用 ItsATrap 物件上的這些函式。',
        colFunction: '函式',
        colDesc: '功能',
        rows: {
          activate: '觸發陷阱。選項：source、triggerToken、force、immediate、origin。回傳觸發 ID。',
          on: '監聽「activated」或「outcome」事件。回傳一個停止監聽的函式。',
          rearm: '重新布置陷阱。選項：scenery、detection。',
          resetDetection: '讓角色能再次發現陷阱。',
          lockPickFailed: '回報開鎖失敗（{lockId, tokenId, total, dc}）。觸發連結的陷阱。',
          getTrapsOnPage: '回傳頁面上已布置的陷阱。',
          registerTheme: '註冊陷阱主題。',
        },
        events: [
          'activated：每次觸發送出一次，附帶觸發 ID、陷阱、頁面、來源、觸發它的代幣與受影響的代幣。',
          'outcome：主題回報結果時，對每個目標送出：hit、miss、saveFailed、savePassed、affected、unavailable 或 error，並附帶傷害及其類型。',
          '!itsatrap activate、rearm 與 reset 也可由 Mod 送出。',
        ],
      },
      upgrading: {
        heading: '從 3.x 升級',
        points: [
          '陷阱會保留原有設定：設定仍存放在 GM 筆記中，cobweb、interdiction、fluffy-wing 與 bleeding-eye 標記的意義也維持不變。',
          '音效、特效、TokenMod 與 API 指令以及連鎖陷阱，現在每次觸發只執行一次，而不是每位受害者各一次。使用 VICTIM_ID 的 API 指令仍會對每位受害者執行。',
          'TrapMaker 巨集現在會送出 !itsatrap trapmaker。舊的巨集與按鈕仍可使用。',
          '3.x 的陷阱主題仍可繼續使用。',
        ],
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          'ERROR: invalid TrapEffect JSON：GM 筆記被手動或其他 Mod 修改過。請開啟 TrapMaker 並點選「還原」，或重新設定陷阱。',
          '代幣移動時沒有反應：請確認陷阱位於 GM 圖層、有蜘蛛網標記且未停用，並已安裝 Token Collisions、Path Math 與 Vector Math。',
          '選取的線條或形狀被拒絕：它們必須是同一頁面上的繪圖，且形狀必須有填色並封閉。',
          '使用 !itsatrap check 列出頁面上的問題。',
        ],
      },
      languages: {
        heading: '語言',
        body: '使用 !itsatrap lang 加上此表中的代碼來變更語言。',
        colLanguage: '語言',
        colNative: '原文名稱',
        colCode: '代碼',
      },
      credits: {
        heading: '製作人員',
        original: '原作者',
        jumpgate: 'Jumpgate 支援',
        maintainer: '第 4 版',
        support: '請在 Roll20 論壇或 GitHub 回報問題。',
      },
    },
  };

  var localeCs = {
    titles: {
      ready: "It's a Trap! je připraven.",
      menu: "It's a Trap!",
      traps: 'Pasti na této stránce',
      check: 'Kontrola pastí',
      pending: 'Odložené pasti',
      settings: "Nastavení It's a Trap!",
      help: "Příkazy It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Znovu nastražit',
    },
    messages: {
      readyHint:
        'Vyber žeton a klikni na makro {macro} (nebo napiš !itsatrap trapmaker), aby se z něj stala past. Napiš !itsatrap pro nabídku.',
      upgraded:
        'Aktualizováno na {version}. Tvé pasti si ponechávají nastavení. Nové: znovunastražení, reset objevení, akce kulis, cíle pro TokenMod a příkazy API a kontroly spouštěcích čar a tvarů.',
      missingDependencies:
        "It's a Trap! potřebuje tyto Mody, které nejsou nainstalované: {mods}. Nainstaluj je z knihovny Modů.",
      madeTrap: 'Tento žeton je teď past. Přesunul se do vrstvy GM a má značku pavučiny.',
      notSaved: 'Neuloženo.',
      savedWithWarnings: 'Uloženo, ale zkontroluj toto:',
      rearmed:
        '{trap} je znovu nastražena. Vráceno {moved} odhalených objektů a {scenery} žetonů kulis.',
      rearmEnabled: 'Past byla vypnuta, zatímco čekala na své zpoždění. Je znovu zapnutá.',
      detectionReset: '{trap} lze znovu objevit.',
      stillDisabled: 'Past je stále vypnutá. Zruš Vypnuto v TrapMakeru, aby se nastražila.',
      trapDeleted:
        'Tato past byla po spuštění smazána. Vytvoř ji znovu z kopie uložené při smazání.',
      recreated:
        '{trap} byla znovu vytvořena. Řetězené pasti a odkazy na starý žeton je třeba nastavit znovu.',
      settingChanged: '{setting} je teď {value}.',
      settingsReset: 'Nastavení jsou zpět na výchozích hodnotách.',
      journalRebuilt: 'Podklady „{help}“ a „{deck}“ byly znovu sestaveny.',
    },
    errors: {
      gmOnly: 'Tento příkaz může použít jen GM.',
      selectToken: 'Nejdřív vyber žeton.',
      trapNotFound: 'Na této stránce není žádná past „{trap}“.',
      nothingToRestore: 'Nejsou žádná dřívější nastavení k obnovení.',
      noPending: 'Tato odložená past už se spustila nebo byla zrušena.',
      badSetting: '„{value}“ není platná hodnota pro {setting}.',
      unknownCommand: 'Neznámý příkaz „{command}“.',
      tryHelp: 'Napiš !itsatrap help pro seznam příkazů.',
      noTokensSelected: 'Nejsou vybrané žádné žetony.',
      recreate: {
        noCopy:
          'Kopie této pasti nebyla uložena. Znovu vytvořit lze jen pasti smazané po spuštění.',
        createFailed: 'Roll20 nedokázal žeton znovu vytvořit. Jeho obrázek může být z marketplace.',
      },
    },
    activation: {
      delayed: '{trap} se spustí za {seconds} s.',
      delayedBy: '{who} aktivoval(a) {trap}. Spustí se za {seconds} s.',
      failed: {
        notFound: 'Neexistuje žádná past „{trap}“.',
        notATrap: '„{trap}“ není past.',
        loop: '{trap} se už spouští, takže se řetěz tady zastavil.',
        tooDeep: 'Příliš mnoho pastí v řetězu u {trap}, takže se řetěz tady zastavil.',
        disabled: '{trap} je vypnutá. Zruš Vypnuto v TrapMakeru, nebo ji znovu nastraž.',
      },
    },
    config: {
      badJson: 'Nastavení pasti v jejích poznámkách GM nelze přečíst poblíž: {near}',
      notObject: 'Poznámky GM této pasti neobsahují nastavení pasti.',
      fixFirst:
        'Nejdřív oprav nastavení pasti: použij Obnovit, nebo vymaž poznámky GM a nastav ji znovu.',
      themeBroke: 'Motiv {theme} zanechal nastavení nečitelné, takže změna byla vrácena.',
      badFields: 'Tato nastavení mají nepoužitelné hodnoty: {fields}',
      notSaved: '{trap} nelze uložit: {fields}',
    },
    checks: {
      configFallback:
        'Poznámky GM nelze přečíst ({detail}). Používá se poslední funkční nastavení.',
      configBroken:
        'Poznámky GM nelze přečíst ({detail}) a není k dispozici žádné dřívější nastavení.',
      badField: 'Nastavení „{field}“ má nepoužitelnou hodnotu.',
      noTriggerLines: 'Spouštěcí oblast je nastavena na čáry, ale žádné čáry nejsou vybrané.',
      triggerMissing: 'Spouštěcí čára ({id}) už neexistuje.',
      triggerOtherPage: 'Spouštěcí čára ({id}) je na jiné stránce.',
      noAreaShapes: 'Oblast účinku je nastavena na tvary, ale žádné tvary nejsou vybrané.',
      areaMissing: 'Tvar oblasti účinku ({id}) už neexistuje.',
      areaOtherPage: 'Tvar oblasti účinku ({id}) je na jiné stránce.',
      areaNotFilled: 'Tvar oblasti účinku ({id}) nemá výplň, takže žetony chytá jen jeho obrys.',
      areaNotClosed: 'Tvar oblasti účinku ({id}) není uzavřený, takže žetony chytá jen jeho obrys.',
      ignoreMissing: 'Ignorovaný žeton ({id}) už neexistuje.',
      tokenMissing: 'Žeton vybraný pro akce ({id}) už neexistuje.',
      artMissing: 'Žeton s obrázkem pro odhalení ({id}) už neexistuje.',
      sceneryMissing: 'Žeton kulis ({id}) už neexistuje.',
      chainMissing: 'Řetězená past ({id}) už neexistuje.',
      delayStops: 'Past má zpoždění, takže žetony se při jejím spuštění nezastaví.',
    },
    geometry: {
      notAPath:
        'Je vybrán objekt typu {type}. Vyber čáry nebo tvary nakreslené kreslicími nástroji.',
      otherPage: 'Vybraná kresba ({id}) je na jiné stránce.',
      noLines: 'Vyber jednu nebo více čar, které budou sloužit jako spoušť.',
      notFilled: 'Tvar {id} nemá výplň. Dej mu barvu výplně, aby se chytaly žetony uvnitř.',
      notClosed: 'Tvar {id} není uzavřený. Uzavři ho, aby se chytaly žetony uvnitř.',
      noShapes: 'Vyber jeden nebo více vyplněných tvarů jako oblast účinku.',
    },
    problems: {
      notANumber: '„{value}“ není číslo.',
      badChoice: '„{value}“ není žádná z možností.',
      badVector: '„{value}“ není vektor. Použij [x y] nebo [x,y] ve čtvercích.',
      selectTokens: 'Nejdřív vyber žetony a pak klikni na tlačítko.',
      selectTraps: 'Nejdřív vyber žetony ostatních pastí a pak klikni na tlačítko.',
      selectLocks: 'Nejdřív vyber zamčené dveře nebo okna a pak klikni na tlačítko.',
      whenNeedsTargets: 'Na výsledku mohou záviset jen akce na obětech. Tato se spustí pokaždé.',
      unknownProperty: 'Neznámé nastavení pasti „{prop}“.',
      badDice: '„{value}“ není výraz s kostkami, který Roll20 umí hodit.',
    },
    diagnostics: {
      actionFailed: '{trap}: akce {action} selhala: {error}',
      areaMissing: '{trap}: tvar oblasti účinku {id} už neexistuje.',
      triggerMissing: '{trap}: spouštěcí čára {id} už neexistuje.',
      artMissing: '{trap}: obrázek pro odhalení {id} už neexistuje.',
      commandFailed: 'Příkaz „{command}“ selhal: {error}',
      companionFailed: '{mod} selhal: {error}',
      companionMissing: '{mod} není nainstalován, takže tato část pasti byla přeskočena.',
      conditionNoApi:
        '{mod} je nainstalován, ale zatím nepřijímá stavy od jiných Modů, takže stav nebyl použit.',
      configBroken:
        '{trap}: nastavení pasti nelze přečíst ({detail}). Otevři TrapMaker a oprav ho.',
      configFallback:
        '{trap}: nastavení pasti nelze přečíst ({detail}). Bylo použito poslední funkční nastavení.',
      delayedGone: 'Odložená past ({id}) byla smazána dřív, než se spustila.',
      error: 'Něco se pokazilo: {error}',
      fxFailed: 'Speciální efekt „{fx}“ nelze přehrát: {error}',
      indicatorFailed: 'Nelze nakreslit kruh objevené pasti: {error}',
      listenerFailed: 'Mod naslouchající události „{event}“ selhal: {error}',
      loop: '{trap} se už spouští, takže se řetěz tady zastavil.',
      tooDeep: 'Řetěz u {trap} má hloubku {depth} pastí, takže se tady zastavil.',
      marketplaceImage: '{name} používá obrázek z marketplace, takže mu nelze změnit stranu.',
      noSide: '{name} nemá stranu {side} (má jich {count}).',
      outcomeError: '{trap}: motiv nahlásil chybu: {error}',
      sceneryMissing: '{trap}: žeton kulis {id} už neexistuje.',
      soundMissing: 'V jukeboxu není žádná stopa „{sound}“.',
      taskRefused:
        'TaskAutomation nespustil úlohu „{task}“ pro {trap}. Zkontroluj, že úloha existuje a že ji mohou spouštět Mody.',
      themeFailed: 'Motiv pastí {theme} selhal: {error}',
    },
    state: {
      armed: 'Nastražená',
      disabled: 'Vypnutá',
      revealed: 'Odhalená',
      noticed: 'Objevená',
      waiting: 'Čeká na zpoždění',
    },
    sections: {
      core: 'Past',
      trigger: 'Spoušť',
      activation: 'Když se spustí',
      detection: 'Objevení a odhalení',
      actions: 'Akce',
      scenery: 'Kulisy',
      companions: 'Další Mody',
      theme: 'Motiv: {theme}',
    },
    hints: {
      trigger: 'Chceš-li jako spoušť použít čáry, vyber je a pak zvol „Vybrané čáry“.',
      area: 'Chceš-li jako oblast použít tvary, vyber vyplněné uzavřené tvary a pak zvol „Vybrané tvary“.',
      tokensTarget: 'Pro cíl „zvolené žetony“ vyber žetony před kliknutím na tlačítko.',
      scenery:
        'Vyber žetony kulis a pak klikni na Skrýt, Ukázat nebo Strana. Kulisy se mění jednou za spuštění.',
    },
    props: {
      name: 'Název',
      type: 'Typ',
      message: 'Zpráva',
      disabled: 'Vypnuto',
      gmOnly: 'Jen GM',
      notes: 'Tajné poznámky',
      triggerPaths: 'Spouštěcí oblast',
      stopAt: 'Zastavit žetony',
      ignores: 'Ignorované žetony',
      flying: 'Zasahuje létající',
      delay: 'Zpoždění',
      effectShape: 'Oblast účinku',
      effectDistance: 'Poloměr výbuchu',
      fx: 'Speciální efekty',
      sound: 'Zvuk',
      triggers: 'Řetězené pasti',
      destroyable: 'Pak smazat',
      searchDist: 'Vzdálenost hledání',
      detectMessage: 'Zpráva při objevení',
      revealOpts: 'Odhalení',
      revealArt: 'Obrázek pro odhalení',
      tokenMod: 'TokenMod',
      api: 'Příkazy API',
      task: 'Úloha',
      condition: 'Stav',
      locks: 'Propojené zámky',
      areaOfEffect: 'Plošný efekt',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Název pasti',
      type: 'Typ pasti (past nebo nebezpečí nebo skrytý nepřítel)',
      message: 'Zpráva zobrazená při spuštění',
      disabled: 'Vypnuto?',
      gmOnly: 'Ukázat jen GM?',
      notes: 'Tajné poznámky pro GM',
      triggerPaths: 'Spouštěcí oblast',
      stopAt: 'Kde se žetony zastaví',
      ignores: 'Ignorované žetony',
      flying: 'Zasahuje létající žetony?',
      delay: 'Zpoždění v sekundách (prázdné = žádné)',
      effectShape: 'Oblast účinku',
      effectDistance: 'Poloměr výbuchu',
      fxName: 'Název speciálního efektu (prázdné = žádný)',
      fxOffset: 'Počáteční posun efektu [x y] ve čtvercích (volitelné)',
      fxDirection: 'Směr efektu [x y] ve čtvercích (volitelné)',
      sound: 'Stopa z jukeboxu',
      triggers: 'Řetězené pasti',
      destroyable: 'Smazat past po spuštění?',
      searchDist: 'Vzdálenost pasivního hledání (prázdné = bez omezení)',
      detectMessage: 'Zpráva při objevení postavou',
      revealActivate: 'Odhalit při spuštění?',
      revealDetect: 'Odhalit při objevení?',
      revealLayer: 'Odhalit do které vrstvy?',
      revealArt: 'Obrázek zobrazený při odhalení',
      tokenMod: 'Argumenty pro TokenMod (prázdné = žádné)',
      target: 'Spustit na',
      when: 'Spustit když',
      api: 'Příkazy API (odděl pomocí ;;)',
      sceneryReset: 'Vrátit při znovunastražení pasti?',
      side: 'Číslo strany',
      task: 'Úloha TaskAutomation (prázdné = žádná)',
      conditionName: 'Stav (prázdné = žádný)',
      conditionRounds: 'Kola (prázdné = do odebrání)',
      locks: 'Propojené zámky',
      lockMargin: 'Spustí se při neúspěchu páčení alespoň o (0 = jakýkoli neúspěch)',
      aoeName: 'Plošný efekt',
      aoeDirection: 'Směr [x y] ve čtvercích (volitelné)',
      kaboomPower: 'Síla KABOOM',
      kaboomRadius: 'Poloměr KABOOM',
      kaboomType: 'Typ KABOOM (volitelné)',
      kaboomScatter: 'Rozptýlit?',
      confirmReset: 'Vrátit všechna nastavení na výchozí?',
    },
    choices: {
      yes: 'Ano',
      no: 'Ne',
      selfRectangle: 'Tento žeton (obdélník)',
      selfCircle: 'Tento žeton (kruh)',
      selectedLines: 'Vybrané čáry',
      none: 'Žádné',
      selectedTokens: 'Vybrané žetony',
      selectedTraps: 'Vybrané pasti',
      selectedLocks: 'Vybrané dveře a okna',
      self: 'Tento žeton',
      burst: 'Výbuch',
      selectedShapes: 'Vybrané tvary',
    },
    values: {
      none: 'Žádné',
      lines: 'Čáry: {count}',
      selfRectangle: 'Tento žeton (obdélník)',
      selfCircle: 'Tento žeton (kruh)',
      stop: {
        center: 'Uprostřed',
        edge: 'Na okraji',
        none: 'Nezastavovat',
      },
      tokens: 'Žetony: {count}',
      seconds: '{n} s',
      area: {
        self: 'Tento žeton',
        burst: 'Výbuch',
      },
      shapes: 'Tvary: {count}',
      traps: 'Pasti: {count}',
      reveal: 'Při spuštění: {activate} • Při objevení: {detect} • Vrstva: {layer}',
      artLinked: 'Žetony s obrázkem: {count}',
      noArt: 'Samotný žeton pasti',
      rounds: 'Kola: {n}',
      untilRemoved: 'Do odebrání',
      lock: 'neúspěch o {margin}+',
    },
    layers: {
      map: 'Mapa',
      objects: 'Žetony',
    },
    targets: {
      victims: 'Každá oběť',
      once: 'Jednou',
      trigger: 'Žeton, který ji spustil',
      trap: 'Žeton pasti',
      tokens: 'Zvolené žetony',
    },
    when: {
      always: 'Vždy',
      affected: 'Zasažen',
      hit: 'Zásah',
      miss: 'Minutí',
      saveFailed: 'Neuspěl v záchraně',
      savePassed: 'Uspěl v záchraně',
    },
    scenery: {
      hide: 'Skrýt žetony: {count}',
      reveal: 'Ukázat žetony: {count} ve vrstvě {layer}',
      side: 'Otočit žetony: {count} na stranu {side}',
      resets: 'vráceno při znovunastražení',
    },
    buttons: {
      activate: 'Spustit',
      rearm: 'Znovu nastražit',
      resetDetection: 'Resetovat objevení',
      refresh: 'Obnovit',
      menu: 'Nabídka',
      restoreSettings: 'Obnovit poslední funkční nastavení',
      remove: 'Odebrat',
      sceneryHide: 'Skrýt',
      sceneryReveal: 'Ukázat',
      scenerySide: 'Strana',
      trapMaker: 'TrapMaker',
      traps: 'Pasti',
      checkPage: 'Zkontrolovat stránku',
      pending: 'Odložené',
      settings: 'Nastavení',
      help: 'Nápověda',
      edit: 'Upravit',
      fire: 'Spustit hned',
      drop: 'Zrušit',
      change: 'Změnit',
      resetSettings: 'Resetovat nastavení',
      recreate: 'Vytvořit znovu',
      rearmAll: 'Znovu nastražit a resetovat objevení',
      rebuild: 'Znovu sestavit podklady',
    },
    menu: {
      page: 'Tato stránka',
      traps: 'Pasti',
      armed: 'Nastražené',
      noticed: 'Objevené',
      pending: 'Odložené',
      theme: 'Motiv',
      companions: 'Další Mody',
      hint: 'Vyber žeton a klikni na {macro} pro nastavení pasti.',
      noTraps: 'Na této stránce zatím nejsou žádné pasti.',
      checked: 'Zkontrolováno pastí: {traps}. Problémů: {problems}.',
      noPending: 'Nečekají žádné odložené pasti.',
      overdue: 'Po termínu (sandbox se restartoval)',
    },
    settings: {
      language: 'Jazyk',
      announcer: 'Jméno hlasatele',
      indicator: 'Značka objevené pasti',
      indicatorColour: 'Barva značky (#rrggbb)',
      maxChainDepth: 'Nejdelší řetěz pastí',
      outcomeTimeout: 'Sekundy čekání na výsledek motivu',
      diagnostics: 'Upozornění na problémy',
      restartDelayed: 'Odložené pasti po restartu',
    },
    settingValues: {
      indicator: {
        circle: 'Kruh a ping',
        ping: 'Jen ping',
        none: 'Žádná',
      },
      diagnostics: {
        gm: 'Šeptat GM',
        off: 'Jen do logu',
      },
      restartDelayed: {
        ask: 'Zeptat se GM',
        activate: 'Spustit je',
        drop: 'Zrušit je',
      },
    },
    help: {
      menu: 'Zobrazí nabídku.',
      trapmaker: 'Otevře TrapMaker na vybraném žetonu a udělá z něj past, pokud jí ještě není.',
      traps: 'Vypíše pasti na této stránce.',
      check: 'Zkontroluje u všech pastí na této stránce chybějící čáry, tvary a žetony.',
      activate: 'Spustí past hned (--now přeskočí její zpoždění, --force spustí vypnutou past).',
      rearm:
        'Znovu nastraží past: skryje, co odhalila, a znovu ji zapne (--detection také resetuje objevení, --no-scenery nechá kulisy, jak jsou).',
      reset: 'Resetuje objevení, aby postavy mohly past znovu objevit.',
      recreate: 'Znovu vytvoří past, která byla po spuštění smazána.',
      pending: 'Vypíše odložené pasti, které ještě čekají.',
      settings: 'Zobrazí nastavení.',
      setSetting: 'Změní nastavení.',
      lang: 'Změní jazyk.',
      journal: 'Znovu sestaví podklady Nápověda a Command Deck.',
      help: 'Zobrazí tyto příkazy.',
      more: 'Podklad „{help}“ vysvětluje všechna nastavení pastí.',
    },
    deck: {
      menuTitle: 'Nabídka',
      menuDesc: 'Nabídka, seznam pastí, kontrola stránky, odložené pasti, nastavení a nápověda.',
      selectedTitle: 'Vybraná past',
      selectedDesc: 'Nejdřív vyber žeton pasti.',
      toolsTitle: 'Nástroje',
      toolsDesc: 'Po změně jazyka tyto podklady znovu sestav.',
      footer: 'Makro {macro} otevře TrapMaker. Úplný průvodce: „{help}“.',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Skryté pasti, spouště a pasivní objevování',
      footer: 'Tlačítka: „{deck}“',
      overview: {
        heading: 'Přehled',
        body: "It's a Trap! skrývá pasti, tajné dveře a další překvapení ve vrstvě GM. Když žeton projde spouští pasti, past se spustí: zastaví žeton, zobrazí zprávu, přehraje zvuky a efekty, změní kulisy a předá každou oběť motivu pastí pro útoky, záchranné hody a zranění. Během pohybu žetonů motiv také umožňuje postavám pasti pasivně objevit. Vyber žeton a klikni na makro {macro}, abys nějakou nastavil.",
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Polož žeton na mapu tam, kde je past.',
          'Vyber ho a klikni na makro TrapMaker. Přesune se do vrstvy GM a dostane značku pavučiny.',
          'V TrapMakeru nastav zprávu, spouštěcí oblast a co se stane při spuštění.',
          'Přesuň přes ni žeton a vyzkoušej ji, nebo klikni na Spustit.',
          'Klikni na Znovu nastražit, abys vše vrátil a zkusil to znovu.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker je karta nastavení pasti. Tlačítko v každém řádku se zeptá na novou hodnotu.',
          'Tlačítka nesou ID pasti, takže dva GM mohou upravovat dvě pasti současně.',
          'Každá změna se před uložením zkontroluje. Neúspěšná změna ponechá stará nastavení a řekne proč.',
          'Pokud jsou poznámky GM poškozené, TrapMaker to oznámí a nabídne obnovení posledního funkčního nastavení.',
          'Neupravuj poznámky GM pasti ručně: obsahují její nastavení.',
        ],
      },
      triggers: {
        heading: 'Spouště',
        points: [
          'Tento žeton (obdélník nebo kruh): spouští je vlastní plocha žetonu pasti.',
          'Vybrané čáry: vyber jednu nebo více čar nakreslených na stejné stránce a pak zvol Vybrané čáry. Žeton, který kteroukoli z nich překročí, past spustí.',
          'Žádné: past se pohybem nikdy nespustí. Použij to pro tajné dveře, které se jen objevují.',
          'Zastavit žetony: uprostřed pasti, na okraji spouště, nebo vůbec. Past se zpožděním žetony nikdy nezastaví.',
          'Létající žetony (značka chlupatého křídla) se ignorují, pokud není zapnuto Zasahuje létající.',
          'Zpoždění: past se spustí po zadaném počtu sekund. Během čekání je vypnutá a čekání přežije restart sandboxu.',
        ],
      },
      activation: {
        heading: 'Když se spustí',
        points: [
          'Oblast účinku: tento žeton, výbuch o zadaném poloměru, nebo vybrané tvary. Tvary musí být vyplněné a uzavřené, aby chytaly žetony uvnitř.',
          'Zvuk, speciální efekty, plošný efekt, KABOOM, odhalení, kulisy, řetězené pasti a jednorázové příkazy proběhnou jednou za spuštění, bez ohledu na počet chycených žetonů.',
          'Každý chycený žeton se předá motivu, který hodí jeho útoky nebo záchranné hody a ukáže výsledek.',
          'Jen GM: zpráva a výsledky jdou jen GM a viditelné efekty se přeskočí.',
          'Pak smazat: žeton pasti se po spuštění smaže. Znovu nastražit nabídne jeho znovuvytvoření.',
        ],
      },
      targets: {
        heading: 'Akce a cíle',
        points: [
          'TokenMod a příkazy API mají každý svůj cíl: každá oběť, jednou, žeton, který ji spustil, žeton pasti, nebo zvolené žetony.',
          'Příkazy na každou oběť mohou čekat na výsledek: vždy, zasažen, zásah, minutí, neuspěl v záchraně nebo uspěl v záchraně.',
          'Více příkazů API odděl pomocí ;; a pro ID použij klíčová slova níže.',
        ],
      },
      scenery: {
        heading: 'Kulisy',
        points: [
          'Akce kulis mění jiné žetony, když se past spustí: skryjí je, ukážou je ve vrstvě mapy nebo žetonů, nebo je otočí na jinou stranu.',
          'Například provazový most se otočí na svou zničenou stranu. Kulisy se mění jednou, ne jednou za každou oběť.',
          'Označ akci jako „vráceno při znovunastražení“, aby se žeton vrátil, když je past znovu nastražena.',
          'Žetony s obrázky z marketplace nemohou měnit stranu. Nejdřív obrázky nahraj do své knihovny.',
        ],
      },
      detection: {
        heading: 'Objevení a odhalení',
        points: [
          'Během pohybu žetonů motiv hází pasivní hledání pastí, které vidí v rámci vzdálenosti hledání. Zdi blokují výhled.',
          'Objevená past dostane kruh a ping a zobrazí se její spouštěcí čáry a tvary.',
          'Odhalení přesune past (nebo její obrázek) do viditelné vrstvy, když se spustí nebo je objevena.',
          'S obrázkem pro odhalení se ukáže obrázek a žeton pasti zůstane skrytý a nastražený.',
          'Resetovat objevení odstraní kruh, skryje, co objevení ukázalo, a umožní postavám past znovu objevit.',
        ],
      },
      rearm: {
        heading: 'Znovu nastražit',
        points: [
          'Znovu nastražit opět skryje, co past při spuštění odhalila, a přesune ji zpět do vrstvy GM.',
          'Znovu zapne past, kterou Mod vypnul kvůli zpoždění. Past, kterou jsi vypnul ty, zůstane vypnutá.',
          'Akce kulis označené „vráceno při znovunastražení“ vrátí své žetony.',
          'Znovu nastražit a resetovat objevení udělá obojí najednou.',
        ],
      },
      chains: {
        heading: 'Řetězené pasti',
        points: [
          'Řetězené pasti se spustí, když se spustí tato past.',
          'Past, která se v řetězu už spouští, se přeskočí, takže smyčky nemohou běžet donekonečna.',
          'Nastavení Nejdelší řetěz pastí zastaví velmi dlouhé řetězy.',
        ],
      },
      companions: {
        heading: 'Další Mody',
        points: [
          'TokenMod: mění žetony, na které past cílí (značky, ukazatele, světlo).',
          'TaskAutomation: spustí úlohu jednou za spuštění. Úloha musí běžet jako služba GM. Předá se jí past, spouštějící žeton a zasažené žetony.',
          'Condition Tracker 1.3.0 nebo novější: přidá stav každému zasaženému žetonu.',
          'Locksmith: propojí past se zamčenými dveřmi nebo oknem. Páčení, které selže alespoň o daný rozdíl, ji spustí.',
          'ScriptCards: zavolej skript akcí příkazů API a předej ID pomocí klíčových slov.',
          'Combat Encounter Director 1.0.4 nebo novější: odhalí, skryje nebo posílí vybrané žetony příkazem API, například !ced reveal --ids TARGET_ID.',
          'Areas of Effect a KABOOM: zobrazí se, když jsou nainstalované.',
        ],
      },
      themes: {
        heading: 'Motivy pastí',
        points: [
          'Motiv pastí přidává herní systém: útoky, záchranné hody, zranění a pasivní hledání.',
          'Nainstaluj motiv pro svůj systém. Bez něj výchozí motiv jen zobrazí zprávu.',
          'Nastavení motivu se objeví v TrapMakeru pod Motiv.',
          "Motivy napsané pro It's a Trap! 3 dál fungují.",
        ],
      },
      keywords: {
        heading: 'Klíčová slova příkazů',
        intro: 'Příkazy API mohou používat tato klíčová slova. Před odesláním příkazu se nahradí.',
        colKeyword: 'Klíčové slovo',
        colDesc: 'Nahradí se',
        rows: {
          TRAP_ID: 'ID žetonu pasti.',
          VICTIM_ID: 'ID žetonu oběti.',
          VICTIM_CHAR_ID: 'ID postavy oběti.',
          VICTIM_CHAR_NAME: 'Jméno postavy oběti.',
          TARGET_ID:
            'ID cílového žetonu (oběť, žeton, který past spustil, past nebo zvolený žeton).',
          TRIGGER_ID: 'ID žetonu, který past spustil.',
          ACTIVATION_ID: 'ID tohoto spuštění.',
          AFFECTED_IDS: 'ID všech zasažených žetonů oddělená čárkami.',
          PAGE_ID: 'ID stránky pasti.',
        },
      },
      commands: {
        heading: 'Příkazy',
        intro:
          'Tyto příkazy mohou používat jen GM. Past lze určit podle ID jejího žetonu nebo podle názvu.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        intro: 'Mění se na kartě nastavení (!itsatrap settings).',
        colKey: 'Nastavení',
        colDesc: 'Co dělá',
        rows: {
          language: 'Jazyk karet v chatu a podkladů.',
          announcer: 'Jméno zobrazené u zpráv pastí v chatu.',
          indicator: 'Jak se označí objevená past: kruh a ping, jen ping, nebo nic.',
          indicatorColour: 'Barva kruhu objevené pasti.',
          maxChainDepth: 'Nejvíce pastí, které řetěz může spustit za sebou.',
          outcomeTimeout:
            'Kolik sekund čekat na výsledek motivu, než proběhnou akce, které na něm závisí.',
          diagnostics: 'Zda se problémy šeptají GM, nebo jen zapisují do logu.',
          restartDelayed:
            'Co se stane s odloženými pastmi, které měly proběhnout, když byl sandbox vypnutý.',
        },
      },
      api: {
        heading: 'Pro autory Modů',
        intro: 'Jiné Mody mohou používat tyto funkce objektu ItsATrap.',
        colFunction: 'Funkce',
        colDesc: 'Co dělá',
        rows: {
          activate:
            'Spustí past. Volby: source, triggerToken, force, immediate, origin. Vrací ID spuštění.',
          on: 'Naslouchá událostem „activated“ nebo „outcome“. Vrací funkci, která naslouchání ukončí.',
          rearm: 'Znovu nastraží past. Volby: scenery, detection.',
          resetDetection: 'Umožní postavám past znovu objevit.',
          lockPickFailed:
            'Nahlásí neúspěšné páčení ({lockId, tokenId, total, dc}). Spustí propojené pasti.',
          getTrapsOnPage: 'Vrací nastražené pasti na stránce.',
          registerTheme: 'Zaregistruje motiv pastí.',
        },
        events: [
          'activated: odesílá se jednou za spuštění s ID spuštění, pastí, stránkou, zdrojem, žetonem, který ji spustil, a zasaženými žetony.',
          'outcome: odesílá se pro každý cíl, když motiv nahlásí výsledek: hit, miss, saveFailed, savePassed, affected, unavailable nebo error, se zraněním a jeho typy.',
          '!itsatrap activate, rearm a reset mohou posílat i Mody.',
        ],
      },
      upgrading: {
        heading: 'Přechod z 3.x',
        points: [
          'Pasti si ponechávají nastavení: zůstávají v poznámkách GM a značky pavučiny, zákazu, chlupatého křídla a krvácejícího oka znamenají totéž co dřív.',
          'Zvuk, efekty, TokenMod, příkazy API a řetězené pasti teď proběhnou jednou za spuštění, ne jednou za oběť. Příkazy API, které používaly VICTIM_ID, stále proběhnou pro každou oběť.',
          'Makro TrapMaker teď posílá !itsatrap trapmaker. Stará makra a tlačítka dál fungují.',
          'Motivy pastí pro 3.x dál fungují.',
        ],
      },
      troubleshooting: {
        heading: 'Řešení problémů',
        points: [
          'ERROR: invalid TrapEffect JSON: poznámky GM byly změněny ručně nebo jiným Modem. Otevři TrapMaker a klikni na Obnovit, nebo past nastav znovu.',
          'Při pohybu žetonu se nic nestane: zkontroluj, že past je ve vrstvě GM, má značku pavučiny a není vypnutá, a že jsou nainstalované Token Collisions, Path Math a Vector Math.',
          'Vybrané čáry nebo tvary jsou odmítnuty: musí to být kresby na stejné stránce a tvary musí být vyplněné a uzavřené.',
          'Použij !itsatrap check pro výpis problémů na stránce.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Jazyk změníš příkazem !itsatrap lang a kódem z této tabulky.',
        colLanguage: 'Jazyk',
        colNative: 'Vlastní název',
        colCode: 'Kód',
      },
      credits: {
        heading: 'Poděkování',
        original: 'Napsal',
        jumpgate: 'Podpora Jumpgate',
        maintainer: 'Verze 4',
        support: 'Problémy hlas na fórech Roll20 nebo na GitHubu.',
      },
    },
  };

  var localeDa = {
    titles: {
      ready: "It's a Trap! er klar.",
      menu: "It's a Trap!",
      traps: 'Fælder på denne side',
      check: 'Fældetjek',
      pending: 'Forsinkede fælder',
      settings: "It's a Trap!-indstillinger",
      help: "It's a Trap!-kommandoer",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Genaktivér',
    },
    messages: {
      readyHint:
        'Vælg en token, og klik på makroen {macro} (eller skriv !itsatrap trapmaker) for at gøre den til en fælde. Skriv !itsatrap for menuen.',
      upgraded:
        'Opdateret til {version}. Dine fælder beholder deres indstillinger. Nyt: genaktivering, nulstilling af opdagelse, kulissehandlinger, mål for TokenMod og API-kommandoer samt tjek af udløserlinjer og figurer.',
      missingDependencies:
        "It's a Trap! skal bruge disse Mods, som ikke er installeret: {mods}. Installér dem fra Mod-biblioteket.",
      madeTrap:
        'Denne token er nu en fælde. Den er flyttet til GM-laget og har spindelvævsmarkøren.',
      notSaved: 'Ikke gemt.',
      savedWithWarnings: 'Gemt, men tjek dette:',
      rearmed:
        '{trap} er genaktiveret. {moved} afslørede objekt(er) og {scenery} kulissetoken(s) er sat tilbage.',
      rearmEnabled:
        'Fælden blev slået fra, mens den ventede på sin forsinkelse. Den er slået til igen.',
      detectionReset: '{trap} kan opdages igen.',
      stillDisabled:
        'Fælden er stadig deaktiveret. Slå Deaktiveret fra i TrapMaker for at aktivere den.',
      trapDeleted:
        'Denne fælde blev slettet, efter den blev udløst. Lav den igen ud fra kopien, der blev gemt ved sletningen.',
      recreated:
        '{trap} er lavet igen. Kædede fælder og links, der pegede på den gamle token, skal indstilles igen.',
      settingChanged: '{setting} er nu {value}.',
      settingsReset: 'Indstillingerne er tilbage til standard.',
      journalRebuilt: 'Uddelingerne "{help}" og "{deck}" er genopbygget.',
    },
    errors: {
      gmOnly: 'Kun en GM kan bruge denne kommando.',
      selectToken: 'Vælg først en token.',
      trapNotFound: 'Der er ingen fælde "{trap}" på denne side.',
      nothingToRestore: 'Der er ingen tidligere indstillinger at sætte tilbage.',
      noPending: 'Den forsinkede fælde er allerede udløst eller droppet.',
      badSetting: '"{value}" er ikke en gyldig værdi for {setting}.',
      unknownCommand: 'Ukendt kommando "{command}".',
      tryHelp: 'Skriv !itsatrap help for at se kommandoerne.',
      noTokensSelected: 'Ingen tokens er valgt.',
      recreate: {
        noCopy:
          'Der blev ikke gemt en kopi af den fælde. Kun fælder, der blev slettet efter at være udløst, kan laves igen.',
        createFailed: 'Roll20 ville ikke lave token igen. Billedet er måske fra marketplace.',
      },
    },
    activation: {
      delayed: '{trap} udløses om {seconds} sekund(er).',
      delayedBy: '{who} udløste {trap}. Den udløses om {seconds} sekund(er).',
      failed: {
        notFound: 'Der er ingen fælde "{trap}".',
        notATrap: '"{trap}" er ikke en fælde.',
        loop: '{trap} er allerede ved at blive udløst, så kæden stoppede der.',
        tooDeep: 'For mange fælder i kæden ved {trap}, så kæden stoppede der.',
        disabled: '{trap} er deaktiveret. Slå Deaktiveret fra i TrapMaker, eller genaktivér den.',
      },
    },
    config: {
      badJson: 'Fældens indstillinger i dens GM-noter kunne ikke læses nær: {near}',
      notObject: 'Fældens GM-noter indeholder ikke fældeindstillinger.',
      fixFirst:
        'Ret først fældens indstillinger: brug Gendan, eller ryd GM-noterne og opsæt den igen.',
      themeBroke: 'Temaet {theme} gjorde indstillingerne ulæselige, så ændringen blev fortrudt.',
      badFields: 'Disse indstillinger har værdier, der ikke kan bruges: {fields}',
      notSaved: 'Kunne ikke gemme {trap}: {fields}',
    },
    checks: {
      configFallback:
        'GM-noterne kan ikke læses ({detail}). De sidste indstillinger, der virkede, bruges.',
      configBroken:
        'GM-noterne kan ikke læses ({detail}), og der er ingen tidligere indstillinger at bruge.',
      badField: 'Indstillingen "{field}" har en værdi, der ikke kan bruges.',
      noTriggerLines: 'Udløserområdet er sat til linjer, men ingen linjer er valgt.',
      triggerMissing: 'En udløserlinje ({id}) findes ikke længere.',
      triggerOtherPage: 'En udløserlinje ({id}) er på en anden side.',
      noAreaShapes: 'Virkningsområdet er sat til figurer, men ingen figurer er valgt.',
      areaMissing: 'En virkningsfigur ({id}) findes ikke længere.',
      areaOtherPage: 'En virkningsfigur ({id}) er på en anden side.',
      areaNotFilled:
        'En virkningsfigur ({id}) har ingen udfyldning, så kun dens omrids fanger tokens.',
      areaNotClosed: 'En virkningsfigur ({id}) er ikke lukket, så kun dens omrids fanger tokens.',
      ignoreMissing: 'En ignoreret token ({id}) findes ikke længere.',
      tokenMissing: 'En token valgt til handlinger ({id}) findes ikke længere.',
      artMissing: 'En afsløringsgrafik-token ({id}) findes ikke længere.',
      sceneryMissing: 'En kulissetoken ({id}) findes ikke længere.',
      chainMissing: 'En kædet fælde ({id}) findes ikke længere.',
      delayStops: 'Fælden har en forsinkelse, så tokens stoppes ikke, når de udløser den.',
    },
    geometry: {
      notAPath: 'En {type} er valgt. Vælg linjer eller figurer tegnet med tegneværktøjerne.',
      otherPage: 'En valgt tegning ({id}) er på en anden side.',
      noLines: 'Vælg en eller flere linjer, der skal bruges som udløser.',
      notFilled:
        'Figuren {id} har ingen udfyldning. Giv den en fyldfarve, så tokens inden i den fanges.',
      notClosed: 'Figuren {id} er ikke lukket. Luk den, så tokens inden i den fanges.',
      noShapes: 'Vælg en eller flere udfyldte figurer, der skal bruges som virkningsområde.',
    },
    problems: {
      notANumber: '"{value}" er ikke et tal.',
      badChoice: '"{value}" er ikke en af valgmulighederne.',
      badVector: '"{value}" er ikke en vektor. Brug [x y] eller [x,y] i felter.',
      selectTokens: 'Vælg først de tokens, og klik så på knappen.',
      selectTraps: 'Vælg først de andre fældetokens, og klik så på knappen.',
      selectLocks: 'Vælg først de låste døre eller vinduer, og klik så på knappen.',
      whenNeedsTargets:
        'Kun handlinger på ofrene kan afhænge af resultatet. Denne kører hver gang.',
      unknownProperty: 'Ukendt fældeindstilling "{prop}".',
      badDice: '"{value}" er ikke et terningudtryk, som Roll20 kan slå.',
    },
    diagnostics: {
      actionFailed: '{trap}: handlingen {action} mislykkedes: {error}',
      areaMissing: '{trap}: virkningsfiguren {id} findes ikke længere.',
      triggerMissing: '{trap}: udløserlinjen {id} findes ikke længere.',
      artMissing: '{trap}: afsløringsgrafikken {id} findes ikke længere.',
      commandFailed: 'Kommandoen "{command}" mislykkedes: {error}',
      companionFailed: '{mod} mislykkedes: {error}',
      companionMissing: '{mod} er ikke installeret, så den del af fælden blev sprunget over.',
      conditionNoApi:
        '{mod} er installeret, men kan endnu ikke modtage tilstande fra andre Mods, så tilstanden blev ikke tilføjet.',
      configBroken:
        '{trap}: fældens indstillinger kan ikke læses ({detail}). Åbn TrapMaker for at rette dem.',
      configFallback:
        '{trap}: fældens indstillinger kan ikke læses ({detail}). De sidste indstillinger, der virkede, blev brugt.',
      delayedGone: 'En forsinket fælde ({id}) blev slettet, før den blev udløst.',
      error: 'Noget gik galt: {error}',
      fxFailed: 'Specialeffekten "{fx}" kunne ikke afspilles: {error}',
      indicatorFailed: 'Kunne ikke tegne cirklen for opdaget fælde: {error}',
      listenerFailed: 'En Mod, der lytter efter "{event}", mislykkedes: {error}',
      loop: '{trap} er allerede ved at blive udløst, så kæden stoppede der.',
      tooDeep: 'Kæden ved {trap} er {depth} fælder dyb, så den stoppede der.',
      marketplaceImage: '{name} bruger et marketplace-billede, så dens side kan ikke ændres.',
      noSide: '{name} har ingen side {side} (den har {count}).',
      outcomeError: '{trap}: temaet rapporterede en fejl: {error}',
      sceneryMissing: '{trap}: kulissetoken {id} findes ikke længere.',
      soundMissing: 'Der er intet jukebox-nummer, der hedder "{sound}".',
      taskRefused:
        'TaskAutomation startede ikke opgaven "{task}" for {trap}. Tjek, at opgaven findes og må startes af Mods.',
      themeFailed: 'Fældetemaet {theme} mislykkedes: {error}',
    },
    state: {
      armed: 'Aktiv',
      disabled: 'Deaktiveret',
      revealed: 'Afsløret',
      noticed: 'Opdaget',
      waiting: 'Venter på sin forsinkelse',
    },
    sections: {
      core: 'Fælde',
      trigger: 'Udløser',
      activation: 'Når den udløses',
      detection: 'Opdagelse og afsløring',
      actions: 'Handlinger',
      scenery: 'Kulisser',
      companions: 'Andre Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'For at bruge linjer som udløser skal du vælge linjerne og derefter vælge "Valgte linjer".',
      area: 'For at bruge figurer som område skal du vælge udfyldte, lukkede figurer og derefter vælge "Valgte figurer".',
      tokensTarget:
        'Til målet "udvalgte tokens" skal du vælge de tokens, før du klikker på knappen.',
      scenery:
        'Vælg kulissetokens, og klik så på Skjul, Vis eller Side. Kulisserne ændres én gang pr. udløsning.',
    },
    props: {
      name: 'Navn',
      type: 'Type',
      message: 'Besked',
      disabled: 'Deaktiveret',
      gmOnly: 'Kun GM',
      notes: 'Hemmelige noter',
      triggerPaths: 'Udløserområde',
      stopAt: 'Stop tokens',
      ignores: 'Ignorerede tokens',
      flying: 'Rammer flyvende',
      delay: 'Forsinkelse',
      effectShape: 'Virkningsområde',
      effectDistance: 'Eksplosionsradius',
      fx: 'Specialeffekter',
      sound: 'Lyd',
      triggers: 'Kædede fælder',
      destroyable: 'Slet bagefter',
      searchDist: 'Søgeafstand',
      detectMessage: 'Besked ved opdagelse',
      revealOpts: 'Afslør',
      revealArt: 'Afsløringsgrafik',
      tokenMod: 'TokenMod',
      api: 'API-kommandoer',
      task: 'Opgave',
      condition: 'Tilstand',
      locks: 'Forbundne låse',
      areaOfEffect: 'Effektområde',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Fældens navn',
      type: 'Fældetype (fælde eller fare eller skjult fjende)',
      message: 'Besked der vises når den udløses',
      disabled: 'Deaktiveret?',
      gmOnly: 'Vis kun for GM?',
      notes: 'Hemmelige noter til GM',
      triggerPaths: 'Udløserområde',
      stopAt: 'Hvor tokens stopper',
      ignores: 'Ignorerede tokens',
      flying: 'Rammer flyvende tokens?',
      delay: 'Forsinkelse i sekunder (tom for ingen)',
      effectShape: 'Virkningsområde',
      effectDistance: 'Eksplosionsradius',
      fxName: 'Navn på specialeffekt (tom for ingen)',
      fxOffset: 'Effektens startforskydning [x y] i felter (valgfri)',
      fxDirection: 'Effektens retning [x y] i felter (valgfri)',
      sound: 'Jukebox-nummer',
      triggers: 'Kædede fælder',
      destroyable: 'Slet fælden når den er udløst?',
      searchDist: 'Passiv søgeafstand (tom for ingen grænse)',
      detectMessage: 'Besked når en karakter opdager den',
      revealActivate: 'Afslør når den udløses?',
      revealDetect: 'Afslør når den opdages?',
      revealLayer: 'Afslør til hvilket lag?',
      revealArt: 'Grafik der vises ved afsløring',
      tokenMod: 'TokenMod-argumenter (tom for ingen)',
      target: 'Kør den på',
      when: 'Kør den når',
      api: 'API-kommandoer (adskil med ;;)',
      sceneryReset: 'Fortryd når fælden genaktiveres?',
      side: 'Sidenummer',
      task: 'TaskAutomation-opgave (tom for ingen)',
      conditionName: 'Tilstand (tom for ingen)',
      conditionRounds: 'Runder (tom indtil fjernet)',
      locks: 'Forbundne låse',
      lockMargin: 'Udløses når dirkningen fejler med mindst (0 for enhver fejl)',
      aoeName: 'Effektområde',
      aoeDirection: 'Retning [x y] i felter (valgfri)',
      kaboomPower: 'KABOOM-styrke',
      kaboomRadius: 'KABOOM-radius',
      kaboomType: 'KABOOM-type (valgfri)',
      kaboomScatter: 'Spred?',
      confirmReset: 'Sæt alle indstillinger tilbage til standard?',
    },
    choices: {
      yes: 'Ja',
      no: 'Nej',
      selfRectangle: 'Denne token (rektangel)',
      selfCircle: 'Denne token (cirkel)',
      selectedLines: 'Valgte linjer',
      none: 'Ingen',
      selectedTokens: 'Valgte tokens',
      selectedTraps: 'Valgte fælder',
      selectedLocks: 'Valgte døre og vinduer',
      self: 'Denne token',
      burst: 'Eksplosion',
      selectedShapes: 'Valgte figurer',
    },
    values: {
      none: 'Ingen',
      lines: '{count} linje(r)',
      selfRectangle: 'Denne token (rektangel)',
      selfCircle: 'Denne token (cirkel)',
      stop: {
        center: 'I midten',
        edge: 'Ved kanten',
        none: 'Stop ikke',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'Denne token',
        burst: 'Eksplosion',
      },
      shapes: '{count} figur(er)',
      traps: '{count} fælde(r)',
      reveal: 'Når den udløses: {activate} • Når den opdages: {detect} • Lag: {layer}',
      artLinked: '{count} grafiktoken(s)',
      noArt: 'Selve fældetoken',
      rounds: '{n} runde(r)',
      untilRemoved: 'Indtil fjernet',
      lock: 'fejler med {margin}+',
    },
    layers: {
      map: 'Kort',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Hvert offer',
      once: 'Én gang',
      trigger: 'Den token, der udløste den',
      trap: 'Fældetoken',
      tokens: 'Udvalgte tokens',
    },
    when: {
      always: 'Altid',
      affected: 'Ramt af effekten',
      hit: 'Ramt',
      miss: 'Forbier',
      saveFailed: 'Fejlede redningsslaget',
      savePassed: 'Klarede redningsslaget',
    },
    scenery: {
      hide: 'Skjul {count} token(s)',
      reveal: 'Vis {count} token(s) på {layer}',
      side: 'Vend {count} token(s) til side {side}',
      resets: 'fortrydes ved genaktivering',
    },
    buttons: {
      activate: 'Udløs',
      rearm: 'Genaktivér',
      resetDetection: 'Nulstil opdagelse',
      refresh: 'Opdatér',
      menu: 'Menu',
      restoreSettings: 'Gendan sidste gode indstillinger',
      remove: 'Fjern',
      sceneryHide: 'Skjul',
      sceneryReveal: 'Vis',
      scenerySide: 'Side',
      trapMaker: 'TrapMaker',
      traps: 'Fælder',
      checkPage: 'Tjek side',
      pending: 'Forsinkede',
      settings: 'Indstillinger',
      help: 'Hjælp',
      edit: 'Redigér',
      fire: 'Udløs nu',
      drop: 'Drop',
      change: 'Skift',
      resetSettings: 'Nulstil indstillinger',
      recreate: 'Lav den igen',
      rearmAll: 'Genaktivér og nulstil opdagelse',
      rebuild: 'Genopbyg uddelinger',
    },
    menu: {
      page: 'Denne side',
      traps: 'Fælder',
      armed: 'Aktive',
      noticed: 'Opdagede',
      pending: 'Forsinkede',
      theme: 'Tema',
      companions: 'Andre Mods',
      hint: 'Vælg en token, og klik på {macro} for at opsætte en fælde.',
      noTraps: 'Ingen fælder på denne side endnu.',
      checked: 'Tjekkede {traps} fælde(r): {problems} problem(er).',
      noPending: 'Ingen forsinkede fælder venter.',
      overdue: 'Forsinket (sandboxen blev genstartet)',
    },
    settings: {
      language: 'Sprog',
      announcer: 'Navn på udråber',
      indicator: 'Markør for opdaget fælde',
      indicatorColour: 'Markørfarve (#rrggbb)',
      maxChainDepth: 'Længste fældekæde',
      outcomeTimeout: 'Sekunder at vente på et temaresultat',
      diagnostics: 'Problemadvarsler',
      restartDelayed: 'Forsinkede fælder efter en genstart',
    },
    settingValues: {
      indicator: {
        circle: 'Cirkel og ping',
        ping: 'Kun ping',
        none: 'Ingen',
      },
      diagnostics: {
        gm: 'Hvisk til GM',
        off: 'Kun log',
      },
      restartDelayed: {
        ask: 'Spørg GM',
        activate: 'Udløs dem',
        drop: 'Drop dem',
      },
    },
    help: {
      menu: 'Vis menuen.',
      trapmaker:
        'Åbn TrapMaker på den valgte token, og gør den til en fælde, hvis den ikke allerede er det.',
      traps: 'Vis fælderne på denne side.',
      check: 'Tjek alle fælder på denne side for manglende linjer, figurer og tokens.',
      activate:
        'Udløs en fælde nu (--now springer forsinkelsen over, --force udløser en deaktiveret fælde).',
      rearm:
        'Genaktivér en fælde: skjul det, den afslørede, og slå den til igen (--detection nulstiller også opdagelse, --no-scenery lader kulisserne være).',
      reset: 'Nulstil opdagelse, så karakterer kan opdage fælden igen.',
      recreate: 'Lav en fælde igen, der blev slettet efter at være udløst.',
      pending: 'Vis forsinkede fælder, der stadig venter.',
      settings: 'Vis indstillingerne.',
      setSetting: 'Skift en indstilling.',
      lang: 'Skift sproget.',
      journal: 'Genopbyg uddelingerne Hjælp og Command Deck.',
      help: 'Vis disse kommandoer.',
      more: 'Uddelingen "{help}" forklarer alle fældeindstillinger.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc: 'Menu, fældeliste, sidetjek, forsinkede fælder, indstillinger og hjælp.',
      selectedTitle: 'Valgt fælde',
      selectedDesc: 'Vælg først en fældetoken.',
      toolsTitle: 'Værktøjer',
      toolsDesc: 'Genopbyg disse uddelinger, når du har skiftet sprog.',
      footer: 'Makroen {macro} åbner TrapMaker. Fuld vejledning: "{help}".',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Skjulte fælder, udløsere og passiv opdagelse',
      footer: 'Knapper: "{deck}"',
      overview: {
        heading: 'Overblik',
        body: "It's a Trap! skjuler fælder, hemmelige døre og andre overraskelser på GM-laget. Når en token bevæger sig gennem en fældes udløser, udløses fælden: den stopper token, viser en besked, afspiller lyde og effekter, ændrer kulisserne og giver hvert offer videre til fældetemaet for angreb, redningsslag og skade. Mens tokens bevæger sig, lader temaet også karakterer opdage fælder passivt. Vælg en token, og klik på makroen {macro} for at opsætte en.",
      },
      quickStart: {
        heading: 'Kom hurtigt i gang',
        steps: [
          'Læg en token på kortet, hvor fælden er.',
          'Vælg den, og klik på makroen TrapMaker. Den flyttes til GM-laget og får spindelvævsmarkøren.',
          'Indstil i TrapMaker beskeden, udløserområdet og hvad der sker, når den udløses.',
          'Flyt en token hen over den for at teste den, eller klik på Udløs.',
          'Klik på Genaktivér for at sætte alt tilbage og prøve igen.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker er fældens indstillingskort. Knappen på hver række spørger efter den nye værdi.',
          'Knapperne indeholder fældens ID, så to GMs kan redigere to fælder på samme tid.',
          'Hver ændring tjekkes, før den gemmes. En ændring, der fejler, beholder de gamle indstillinger og forklarer hvorfor.',
          'Hvis GM-noterne er beskadigede, siger TrapMaker det og tilbyder at sætte de sidste indstillinger, der virkede, tilbage.',
          'Redigér ikke en fældes GM-noter i hånden: de indeholder dens indstillinger.',
        ],
      },
      triggers: {
        heading: 'Udløsere',
        points: [
          'Denne token (rektangel eller cirkel): fældetokens eget område er udløseren.',
          'Valgte linjer: vælg en eller flere linjer tegnet på samme side, og vælg så Valgte linjer. En token, der krydser en af dem, udløser fælden.',
          'Ingen: fælden udløses aldrig af bevægelse. Brug det til hemmelige døre, der kun opdages.',
          'Stop tokens: i midten af fælden, ved kanten af udløseren eller slet ikke. En fælde med forsinkelse stopper aldrig tokens.',
          'Flyvende tokens (markøren med fjervinger) ignoreres, medmindre Rammer flyvende er slået til.',
          'Forsinkelse: fælden udløses efter det angivne antal sekunder. Den er slået fra, mens den venter, og ventetiden overlever en genstart af sandboxen.',
        ],
      },
      activation: {
        heading: 'Når den udløses',
        points: [
          'Virkningsområde: denne token, en eksplosion med den angivne radius eller valgte figurer. Figurer skal være udfyldte og lukkede, så tokens inden i dem fanges.',
          'Lyd, specialeffekter, effektområde, KABOOM, afsløringer, kulisser, kædede fælder og engangskommandoer kører én gang pr. udløsning, uanset hvor mange tokens der fanges.',
          'Hver fanget token gives videre til temaet, som slår dens angreb eller redningsslag og viser resultatet.',
          'Kun GM: beskeden og resultaterne går kun til GM, og synlige effekter springes over.',
          'Slet bagefter: fældetoken slettes, når den er udløst. Genaktivér tilbyder at lave den igen.',
        ],
      },
      targets: {
        heading: 'Handlinger og mål',
        points: [
          'TokenMod og API-kommandoer har hver et mål: hvert offer, én gang, den token, der udløste den, fældetoken eller udvalgte tokens.',
          'Kommandoer på hvert offer kan vente på resultatet: altid, ramt af effekten, ramt, forbier, fejlede redningsslaget eller klarede redningsslaget.',
          'Adskil flere API-kommandoer med ;; og brug nøgleordene nedenfor til ID’er.',
        ],
      },
      scenery: {
        heading: 'Kulisser',
        points: [
          'Kulissehandlinger ændrer andre tokens, når fælden udløses: skjuler dem, viser dem på kort- eller tokenlaget eller vender dem til en anden side.',
          'En rebbro vender for eksempel til sin ødelagte side. Kulisserne ændres én gang, ikke én gang pr. offer.',
          'Markér en handling "fortrydes ved genaktivering" for at sætte token tilbage, når fælden genaktiveres.',
          'Tokens med marketplace-billeder kan ikke skifte side. Upload først billederne til dit bibliotek.',
        ],
      },
      detection: {
        heading: 'Opdagelse og afsløring',
        points: [
          'Mens tokens bevæger sig, slår temaet passive søgninger efter fælder, de kan se inden for søgeafstanden. Vægge blokerer udsynet.',
          'En opdaget fælde får en cirkel og et ping, og dens udløserlinjer og figurer vises.',
          'Afslør flytter fælden (eller dens grafik) til et synligt lag, når den udløses eller opdages.',
          'Med afsløringsgrafik vises grafikken, og fældetoken forbliver skjult og aktiv.',
          'Nulstil opdagelse fjerner cirklen, skjuler det, opdagelsen viste, og lader karakterer opdage fælden igen.',
        ],
      },
      rearm: {
        heading: 'Genaktivér',
        points: [
          'Genaktivér skjuler igen det, fælden afslørede, da den blev udløst, og flytter den tilbage til GM-laget.',
          'Den slår en fælde til igen, som Mod’en slog fra under forsinkelsen. En fælde, du selv har deaktiveret, forbliver deaktiveret.',
          'Kulissehandlinger markeret "fortrydes ved genaktivering" sætter deres tokens tilbage.',
          'Genaktivér og nulstil opdagelse gør begge dele på én gang.',
        ],
      },
      chains: {
        heading: 'Kædede fælder',
        points: [
          'Kædede fælder udløses, når denne fælde udløses.',
          'En fælde, der allerede er ved at blive udløst i kæden, springes over, så løkker ikke kan køre for evigt.',
          'Indstillingen Længste fældekæde stopper meget lange kæder.',
        ],
      },
      companions: {
        heading: 'Andre Mods',
        points: [
          'TokenMod: ændr de tokens, fælden har som mål (markører, bjælker, lys).',
          'TaskAutomation: start en opgave én gang pr. Opgaven skal køre som en GM-tjeneste. udløsning. Fælden, udløseren og de ramte tokens gives videre til den.',
          'Condition Tracker 1.3.0 eller nyere: tilføj en tilstand til hver ramt token.',
          'Locksmith: forbind en fælde med en låst dør eller et vindue. En mislykket dirkning med mindst marginen udløser den.',
          'ScriptCards: kald et script med handlingen API-kommandoer, og giv ID’er videre med nøgleordene.',
          'Combat Encounter Director 1.0.4 eller nyere: afslør, skjul eller forstærk udvalgte tokens med en API-kommando som !ced reveal --ids TARGET_ID.',
          'Areas of Effect og KABOOM: vises, når de er installeret.',
        ],
      },
      themes: {
        heading: 'Fældetemaer',
        points: [
          'Et fældetema tilføjer et spilsystem: angreb, redningsslag, skade og passive søgninger.',
          'Installér temaet til dit system. Uden et tema viser standardtemaet bare beskeden.',
          'Temaindstillinger vises i TrapMaker under Tema.',
          "Temaer skrevet til It's a Trap! 3 virker stadig.",
        ],
      },
      keywords: {
        heading: 'Kommandonøgleord',
        intro: 'API-kommandoer kan bruge disse nøgleord. De erstattes, før kommandoen sendes.',
        colKeyword: 'Nøgleord',
        colDesc: 'Erstattes af',
        rows: {
          TRAP_ID: 'Fældetokens ID.',
          VICTIM_ID: 'Offerets token-ID.',
          VICTIM_CHAR_ID: 'Offerets karakter-ID.',
          VICTIM_CHAR_NAME: 'Offerets karakternavn.',
          TARGET_ID:
            'Måltokens ID (offeret, den token, der udløste den, fælden eller en udvalgt token).',
          TRIGGER_ID: 'ID for den token, der udløste fælden.',
          ACTIVATION_ID: 'Denne udløsnings ID.',
          AFFECTED_IDS: 'ID’erne for alle ramte tokens, adskilt med kommaer.',
          PAGE_ID: 'Fældens side-ID.',
        },
      },
      commands: {
        heading: 'Kommandoer',
        intro:
          'Kun GMs kan bruge disse kommandoer. En fælde kan angives med sit token-ID eller sit navn.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        intro: 'Skift dem på indstillingskortet (!itsatrap settings).',
        colKey: 'Indstilling',
        colDesc: 'Hvad den gør',
        rows: {
          language: 'Sprog for chatkort og uddelinger.',
          announcer: 'Navn, der vises på fældebeskeder i chatten.',
          indicator:
            'Hvordan en opdaget fælde markeres: en cirkel og et ping, kun et ping eller intet.',
          indicatorColour: 'Farven på cirklen for opdaget fælde.',
          maxChainDepth: 'Højeste antal fælder, en kæde kan udløse efter hinanden.',
          outcomeTimeout:
            'Sekunder at vente på et temas resultat, før handlinger, der afhænger af det, køres.',
          diagnostics: 'Om problemer hviskes til GM eller kun logges.',
          restartDelayed:
            'Hvad der sker med forsinkede fælder, der skulle udløses, mens sandboxen var nede.',
        },
      },
      api: {
        heading: 'Til Mod-forfattere',
        intro: 'Andre Mods kan bruge disse funktioner på ItsATrap-objektet.',
        colFunction: 'Funktion',
        colDesc: 'Hvad den gør',
        rows: {
          activate:
            'Udløser en fælde. Indstillinger: source, triggerToken, force, immediate, origin. Returnerer udløsnings-ID’et.',
          on: 'Lytter efter "activated"- eller "outcome"-hændelser. Returnerer en funktion, der stopper med at lytte.',
          rearm: 'Genaktiverer en fælde. Indstillinger: scenery, detection.',
          resetDetection: 'Lader karakterer opdage fælden igen.',
          lockPickFailed:
            'Rapporterer en mislykket dirkning ({lockId, tokenId, total, dc}). Udløser forbundne fælder.',
          getTrapsOnPage: 'Returnerer de aktive fælder på en side.',
          registerTheme: 'Registrerer et fældetema.',
        },
        events: [
          'activated: sendes én gang pr. udløsning med udløsnings-ID, fælde, side, kilde, den token, der udløste den, og de ramte tokens.',
          'outcome: sendes for hvert mål, når temaet rapporterer et resultat: hit, miss, saveFailed, savePassed, affected, unavailable eller error, med skade og dens typer.',
          '!itsatrap activate, rearm og reset kan også sendes af Mods.',
        ],
      },
      upgrading: {
        heading: 'Opgradering fra 3.x',
        points: [
          'Fælder beholder deres indstillinger: de bliver i GM-noterne, og markørerne for spindelvæv, forbud, fjervinger og blødende øje betyder det samme som før.',
          'Lyd, effekter, TokenMod- og API-kommandoer og kædede fælder kører nu én gang pr. udløsning, ikke én gang pr. offer. API-kommandoer, der brugte VICTIM_ID, kører stadig for hvert offer.',
          'TrapMaker-makroen sender nu !itsatrap trapmaker. Gamle makroer og knapper virker stadig.',
          'Fældetemaer til 3.x virker stadig.',
        ],
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'ERROR: invalid TrapEffect JSON: GM-noterne er ændret i hånden eller af en anden Mod. Åbn TrapMaker, og klik på Gendan, eller opsæt fælden igen.',
          'Der sker intet, når en token flytter sig: tjek, at fælden er på GM-laget, har spindelvævsmarkøren og ikke er deaktiveret, og at Token Collisions, Path Math og Vector Math er installeret.',
          'Valgte linjer eller figurer afvises: de skal være tegninger på samme side, og figurer skal være udfyldte og lukkede.',
          'Brug !itsatrap check for at vise problemer på siden.',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Skift sproget med !itsatrap lang efterfulgt af en kode fra denne tabel.',
        colLanguage: 'Sprog',
        colNative: 'Eget navn',
        colCode: 'Kode',
      },
      credits: {
        heading: 'Tak til',
        original: 'Skrevet af',
        jumpgate: 'Jumpgate-understøttelse af',
        maintainer: 'Version 4 af',
        support: 'Rapportér problemer på Roll20-forummerne eller på GitHub.',
      },
    },
  };

  var localeNl = {
    titles: {
      ready: "It's a Trap! is klaar.",
      menu: "It's a Trap!",
      traps: 'Vallen op deze pagina',
      check: 'Valcontrole',
      pending: 'Vertraagde vallen',
      settings: "It's a Trap! Instellingen",
      help: "It's a Trap! Commando's",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Opnieuw spannen',
    },
    messages: {
      readyHint:
        'Selecteer een token en klik op de macro {macro} (of typ !itsatrap trapmaker) om er een val van te maken. Typ !itsatrap voor het menu.',
      upgraded:
        "Bijgewerkt naar {version}. Je vallen houden hun instellingen. Nieuw: opnieuw spannen, detectie resetten, decoracties, doelen voor TokenMod- en API-commando's, en controles voor triggerlijnen en vormen.",
      missingDependencies:
        "It's a Trap! heeft deze Mods nodig, maar ze zijn niet geïnstalleerd: {mods}. Installeer ze vanuit de Mod-bibliotheek.",
      madeTrap:
        'Dit token is nu een val. Het is naar de GM-laag verplaatst en heeft de spinnenwebmarkering.',
      notSaved: 'Niet opgeslagen.',
      savedWithWarnings: 'Opgeslagen, maar controleer dit:',
      rearmed:
        '{trap} is opnieuw gespannen. {moved} onthuld(e) object(en) en {scenery} decortoken(s) teruggezet.',
      rearmEnabled:
        'De val was uitgeschakeld terwijl hij op zijn vertraging wachtte. Hij is weer ingeschakeld.',
      detectionReset: '{trap} kan weer ontdekt worden.',
      stillDisabled:
        'De val is nog uitgeschakeld. Zet Uitgeschakeld uit in TrapMaker om hem te spannen.',
      trapDeleted:
        'Deze val is verwijderd nadat hij afging. Maak hem opnieuw vanuit de kopie die bij het verwijderen is bewaard.',
      recreated:
        '{trap} is opnieuw gemaakt. Gekoppelde vallen en koppelingen die het oude token noemden, moeten opnieuw ingesteld worden.',
      settingChanged: '{setting} is nu {value}.',
      settingsReset: 'De instellingen staan weer op hun standaardwaarden.',
      journalRebuilt: 'De handouts "{help}" en "{deck}" zijn opnieuw opgebouwd.',
    },
    errors: {
      gmOnly: 'Alleen een GM kan dit commando gebruiken.',
      selectToken: 'Selecteer eerst een token.',
      trapNotFound: 'Er is geen val "{trap}" op deze pagina.',
      nothingToRestore: 'Er zijn geen eerdere instellingen om terug te zetten.',
      noPending: 'Die vertraagde val is al afgegaan of geschrapt.',
      badSetting: '"{value}" is geen geldige waarde voor {setting}.',
      unknownCommand: 'Onbekend commando "{command}".',
      tryHelp: "Typ !itsatrap help voor de commando's.",
      noTokensSelected: 'Er zijn geen tokens geselecteerd.',
      recreate: {
        noCopy:
          'Er is geen kopie van die val bewaard. Alleen vallen die na het afgaan zijn verwijderd, kunnen opnieuw gemaakt worden.',
        createFailed:
          'Roll20 kon het token niet opnieuw maken. De afbeelding komt mogelijk uit de marketplace.',
      },
    },
    activation: {
      delayed: '{trap} gaat af over {seconds} seconde(n).',
      delayedBy: '{who} heeft {trap} geactiveerd. Hij gaat af over {seconds} seconde(n).',
      failed: {
        notFound: 'Er is geen val "{trap}".',
        notATrap: '"{trap}" is geen val.',
        loop: '{trap} gaat al af, dus de keten stopte daar.',
        tooDeep: 'Te veel vallen in de keten bij {trap}, dus de keten stopte daar.',
        disabled:
          '{trap} is uitgeschakeld. Zet Uitgeschakeld uit in TrapMaker, of span hem opnieuw.',
      },
    },
    config: {
      badJson:
        'De instellingen van de val in de GM-notities konden niet gelezen worden bij: {near}',
      notObject: 'De GM-notities van de val bevatten geen valinstellingen.',
      fixFirst:
        'Herstel eerst de instellingen van de val: gebruik Herstellen, of wis de GM-notities en stel hem opnieuw in.',
      themeBroke:
        'Het thema {theme} maakte de instellingen onleesbaar, dus de wijziging is ongedaan gemaakt.',
      badFields: 'Deze instellingen hebben waarden die niet bruikbaar zijn: {fields}',
      notSaved: 'Kon {trap} niet opslaan: {fields}',
    },
    checks: {
      configFallback:
        'De GM-notities zijn niet leesbaar ({detail}). De laatste werkende instellingen worden gebruikt.',
      configBroken:
        'De GM-notities zijn niet leesbaar ({detail}) en er zijn geen eerdere instellingen om te gebruiken.',
      badField: 'De instelling "{field}" heeft een waarde die niet bruikbaar is.',
      noTriggerLines: 'Het triggergebied staat op lijnen, maar er zijn geen lijnen gekozen.',
      triggerMissing: 'Een triggerlijn ({id}) bestaat niet meer.',
      triggerOtherPage: 'Een triggerlijn ({id}) staat op een andere pagina.',
      noAreaShapes: 'Het activeringsgebied staat op vormen, maar er zijn geen vormen gekozen.',
      areaMissing: 'Een activeringsvorm ({id}) bestaat niet meer.',
      areaOtherPage: 'Een activeringsvorm ({id}) staat op een andere pagina.',
      areaNotFilled:
        'Een activeringsvorm ({id}) heeft geen vulling, dus alleen de omtrek vangt tokens.',
      areaNotClosed:
        'Een activeringsvorm ({id}) is niet gesloten, dus alleen de omtrek vangt tokens.',
      ignoreMissing: 'Een genegeerd token ({id}) bestaat niet meer.',
      tokenMissing: 'Een token gekozen voor acties ({id}) bestaat niet meer.',
      artMissing: 'Een onthullingsafbeelding ({id}) bestaat niet meer.',
      sceneryMissing: 'Een decortoken ({id}) bestaat niet meer.',
      chainMissing: 'Een gekoppelde val ({id}) bestaat niet meer.',
      delayStops:
        'De val heeft een vertraging, dus tokens worden niet gestopt wanneer ze hem activeren.',
    },
    geometry: {
      notAPath:
        'Er is een {type} geselecteerd. Selecteer lijnen of vormen die met het tekengereedschap zijn getekend.',
      otherPage: 'Een geselecteerde tekening ({id}) staat op een andere pagina.',
      noLines: 'Selecteer een of meer lijnen om als trigger te gebruiken.',
      notFilled:
        'De vorm {id} heeft geen vulling. Geef hem een vulkleur zodat tokens erin gevangen worden.',
      notClosed: 'De vorm {id} is niet gesloten. Sluit hem zodat tokens erin gevangen worden.',
      noShapes: 'Selecteer een of meer gevulde vormen om als activeringsgebied te gebruiken.',
    },
    problems: {
      notANumber: '"{value}" is geen getal.',
      badChoice: '"{value}" is geen van de keuzes.',
      badVector: '"{value}" is geen vector. Gebruik [x y] of [x,y] in vakjes.',
      selectTokens: 'Selecteer eerst de tokens en klik dan op de knop.',
      selectTraps: 'Selecteer eerst de andere valtokens en klik dan op de knop.',
      selectLocks: 'Selecteer eerst de afgesloten deuren of ramen en klik dan op de knop.',
      whenNeedsTargets:
        'Alleen acties op de slachtoffers kunnen van het resultaat afhangen. Deze wordt elke keer uitgevoerd.',
      unknownProperty: 'Onbekende valinstelling "{prop}".',
      badDice: '"{value}" is geen dobbelsteenexpressie die Roll20 kan rollen.',
    },
    diagnostics: {
      actionFailed: '{trap}: de actie {action} is mislukt: {error}',
      areaMissing: '{trap}: de activeringsvorm {id} bestaat niet meer.',
      triggerMissing: '{trap}: de triggerlijn {id} bestaat niet meer.',
      artMissing: '{trap}: de onthullingsafbeelding {id} bestaat niet meer.',
      commandFailed: 'Het commando "{command}" is mislukt: {error}',
      companionFailed: '{mod} is mislukt: {error}',
      companionMissing: '{mod} is niet geïnstalleerd, dus dat deel van de val is overgeslagen.',
      conditionNoApi:
        '{mod} is geïnstalleerd maar kan nog geen condities van andere Mods aannemen, dus de conditie is niet toegepast.',
      configBroken:
        '{trap}: de instellingen van de val zijn niet leesbaar ({detail}). Open TrapMaker om ze te herstellen.',
      configFallback:
        '{trap}: de instellingen van de val zijn niet leesbaar ({detail}). De laatste werkende instellingen zijn gebruikt.',
      delayedGone: 'Een vertraagde val ({id}) is verwijderd voordat hij afging.',
      error: 'Er ging iets mis: {error}',
      fxFailed: 'Het speciale effect "{fx}" kon niet afgespeeld worden: {error}',
      indicatorFailed: 'Kon de cirkel voor een ontdekte val niet tekenen: {error}',
      listenerFailed: 'Een Mod die luistert naar "{event}" is mislukt: {error}',
      loop: '{trap} gaat al af, dus de keten stopte daar.',
      tooDeep: 'De keten bij {trap} is {depth} vallen diep, dus hij stopte daar.',
      marketplaceImage:
        '{name} gebruikt een marketplace-afbeelding, dus de zijde kan niet veranderd worden.',
      noSide: '{name} heeft geen zijde {side} (het heeft er {count}).',
      outcomeError: '{trap}: het thema meldde een fout: {error}',
      sceneryMissing: '{trap}: het decortoken {id} bestaat niet meer.',
      soundMissing: 'Er is geen jukeboxnummer met de naam "{sound}".',
      taskRefused:
        'TaskAutomation heeft de taak "{task}" voor {trap} niet gestart. Controleer of de taak bestaat en door Mods gestart mag worden.',
      themeFailed: 'Het valthema {theme} is mislukt: {error}',
    },
    state: {
      armed: 'Gespannen',
      disabled: 'Uitgeschakeld',
      revealed: 'Onthuld',
      noticed: 'Ontdekt',
      waiting: 'Wacht op vertraging',
    },
    sections: {
      core: 'Val',
      trigger: 'Trigger',
      activation: 'Wanneer hij afgaat',
      detection: 'Detectie en onthulling',
      actions: 'Acties',
      scenery: 'Decor',
      companions: 'Andere Mods',
      theme: 'Thema: {theme}',
    },
    hints: {
      trigger:
        'Om lijnen als trigger te gebruiken, selecteer je de lijnen en kies je "Geselecteerde lijnen".',
      area: 'Om vormen als gebied te gebruiken, selecteer je gevulde, gesloten vormen en kies je "Geselecteerde vormen".',
      tokensTarget:
        'Voor het doel "gekozen tokens" selecteer je de tokens voordat je op de knop klikt.',
      scenery:
        'Selecteer de decortokens en klik dan op Verbergen, Tonen of Zijde. Het decor verandert eenmaal per activering.',
    },
    props: {
      name: 'Naam',
      type: 'Type',
      message: 'Bericht',
      disabled: 'Uitgeschakeld',
      gmOnly: 'Alleen GM',
      notes: 'Geheime notities',
      triggerPaths: 'Triggergebied',
      stopAt: 'Tokens stoppen',
      ignores: 'Genegeerde tokens',
      flying: 'Raakt vliegers',
      delay: 'Vertraging',
      effectShape: 'Activeringsgebied',
      effectDistance: 'Straal uitbarsting',
      fx: 'Speciale FX',
      sound: 'Geluid',
      triggers: 'Gekoppelde vallen',
      destroyable: 'Daarna verwijderen',
      searchDist: 'Zoekafstand',
      detectMessage: 'Bericht bij ontdekking',
      revealOpts: 'Onthullen',
      revealArt: 'Onthullingsafbeelding',
      tokenMod: 'TokenMod',
      api: "API-commando's",
      task: 'Taak',
      condition: 'Conditie',
      locks: 'Gekoppelde sloten',
      areaOfEffect: 'Effectgebied',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Naam van de val',
      type: 'Soort val (val of gevaar of verborgen vijand)',
      message: 'Bericht wanneer hij afgaat',
      disabled: 'Uitgeschakeld?',
      gmOnly: 'Alleen aan de GM tonen?',
      notes: 'Geheime notities voor de GM',
      triggerPaths: 'Triggergebied',
      stopAt: 'Waar tokens stoppen',
      ignores: 'Genegeerde tokens',
      flying: 'Raakt vliegende tokens?',
      delay: 'Vertraging in seconden (leeg voor geen)',
      effectShape: 'Activeringsgebied',
      effectDistance: 'Straal uitbarsting',
      fxName: 'Naam speciale FX (leeg voor geen)',
      fxOffset: 'Startverschuiving FX [x y] in vakjes (optioneel)',
      fxDirection: 'Richting FX [x y] in vakjes (optioneel)',
      sound: 'Jukeboxnummer',
      triggers: 'Gekoppelde vallen',
      destroyable: 'Val verwijderen nadat hij afgaat?',
      searchDist: 'Passieve zoekafstand (leeg voor geen limiet)',
      detectMessage: 'Bericht wanneer een personage hem ontdekt',
      revealActivate: 'Onthullen wanneer hij afgaat?',
      revealDetect: 'Onthullen wanneer ontdekt?',
      revealLayer: 'Naar welke laag onthullen?',
      revealArt: 'Afbeelding getoond bij onthulling',
      tokenMod: 'TokenMod-argumenten (leeg voor geen)',
      target: 'Uitvoeren op',
      when: 'Uitvoeren wanneer',
      api: "API-commando's (scheiden met ;;)",
      sceneryReset: 'Ongedaan maken bij opnieuw spannen?',
      side: 'Zijdenummer',
      task: 'TaskAutomation-taak (leeg voor geen)',
      conditionName: 'Conditie (leeg voor geen)',
      conditionRounds: 'Rondes (leeg tot verwijderd)',
      locks: 'Gekoppelde sloten',
      lockMargin: 'Gaat af als het openen mislukt met minstens (0 voor elke mislukking)',
      aoeName: 'Effectgebied',
      aoeDirection: 'Richting [x y] in vakjes (optioneel)',
      kaboomPower: 'KABOOM-kracht',
      kaboomRadius: 'KABOOM-straal',
      kaboomType: 'KABOOM-type (optioneel)',
      kaboomScatter: 'Verspreiden?',
      confirmReset: 'Alle instellingen terugzetten naar de standaard?',
    },
    choices: {
      yes: 'Ja',
      no: 'Nee',
      selfRectangle: 'Dit token (rechthoek)',
      selfCircle: 'Dit token (cirkel)',
      selectedLines: 'Geselecteerde lijnen',
      none: 'Geen',
      selectedTokens: 'Geselecteerde tokens',
      selectedTraps: 'Geselecteerde vallen',
      selectedLocks: 'Geselecteerde deuren en ramen',
      self: 'Dit token',
      burst: 'Uitbarsting',
      selectedShapes: 'Geselecteerde vormen',
    },
    values: {
      none: 'Geen',
      lines: '{count} lijn(en)',
      selfRectangle: 'Dit token (rechthoek)',
      selfCircle: 'Dit token (cirkel)',
      stop: {
        center: 'In het midden',
        edge: 'Aan de rand',
        none: 'Niet stoppen',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'Dit token',
        burst: 'Uitbarsting',
      },
      shapes: '{count} vorm(en)',
      traps: '{count} val(len)',
      reveal: 'Bij afgaan: {activate} • Bij ontdekking: {detect} • Laag: {layer}',
      artLinked: '{count} afbeeldingstoken(s)',
      noArt: 'Het valtoken zelf',
      rounds: '{n} ronde(s)',
      untilRemoved: 'Tot verwijderd',
      lock: 'mislukt met {margin}+',
    },
    layers: {
      map: 'Kaart',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Elk slachtoffer',
      once: 'Eenmaal',
      trigger: 'Het token dat hem activeerde',
      trap: 'Het valtoken',
      tokens: 'Gekozen tokens',
    },
    when: {
      always: 'Altijd',
      affected: 'Getroffen',
      hit: 'Raak',
      miss: 'Mis',
      saveFailed: 'Reddingsworp mislukt',
      savePassed: 'Reddingsworp gehaald',
    },
    scenery: {
      hide: '{count} token(s) verbergen',
      reveal: '{count} token(s) tonen op {layer}',
      side: '{count} token(s) naar zijde {side} draaien',
      resets: 'ongedaan bij opnieuw spannen',
    },
    buttons: {
      activate: 'Activeren',
      rearm: 'Opnieuw spannen',
      resetDetection: 'Detectie resetten',
      refresh: 'Vernieuwen',
      menu: 'Menu',
      restoreSettings: 'Laatste goede instellingen herstellen',
      remove: 'Verwijderen',
      sceneryHide: 'Verbergen',
      sceneryReveal: 'Tonen',
      scenerySide: 'Zijde',
      trapMaker: 'TrapMaker',
      traps: 'Vallen',
      checkPage: 'Pagina controleren',
      pending: 'Vertraagd',
      settings: 'Instellingen',
      help: 'Help',
      edit: 'Bewerken',
      fire: 'Nu laten afgaan',
      drop: 'Schrappen',
      change: 'Wijzigen',
      resetSettings: 'Instellingen resetten',
      recreate: 'Opnieuw maken',
      rearmAll: 'Opnieuw spannen en detectie resetten',
      rebuild: 'Handouts opnieuw opbouwen',
    },
    menu: {
      page: 'Deze pagina',
      traps: 'Vallen',
      armed: 'Gespannen',
      noticed: 'Ontdekt',
      pending: 'Vertraagd',
      theme: 'Thema',
      companions: 'Andere Mods',
      hint: 'Selecteer een token en klik op {macro} om een val in te stellen.',
      noTraps: 'Nog geen vallen op deze pagina.',
      checked: '{traps} val(len) gecontroleerd: {problems} probleem/problemen.',
      noPending: 'Er wachten geen vertraagde vallen.',
      overdue: 'Te laat (de sandbox is herstart)',
    },
    settings: {
      language: 'Taal',
      announcer: 'Naam van de omroeper',
      indicator: 'Markering ontdekte val',
      indicatorColour: 'Kleur markering (#rrggbb)',
      maxChainDepth: 'Langste valketen',
      outcomeTimeout: 'Seconden wachten op een themaresultaat',
      diagnostics: 'Probleemwaarschuwingen',
      restartDelayed: 'Vertraagde vallen na een herstart',
    },
    settingValues: {
      indicator: {
        circle: 'Cirkel en ping',
        ping: 'Alleen ping',
        none: 'Geen',
      },
      diagnostics: {
        gm: 'Naar de GM fluisteren',
        off: 'Alleen loggen',
      },
      restartDelayed: {
        ask: 'De GM vragen',
        activate: 'Laten afgaan',
        drop: 'Schrappen',
      },
    },
    help: {
      menu: 'Toon het menu.',
      trapmaker:
        'Open TrapMaker op het geselecteerde token en maak er een val van als het dat nog niet is.',
      traps: 'Toon de vallen op deze pagina.',
      check: 'Controleer elke val op deze pagina op ontbrekende lijnen, vormen en tokens.',
      activate:
        'Laat een val nu afgaan (--now slaat de vertraging over, --force laat een uitgeschakelde val afgaan).',
      rearm:
        'Span een val opnieuw: verberg wat hij onthulde en schakel hem weer in (--detection reset ook de detectie, --no-scenery laat het decor zoals het is).',
      reset: 'Reset de detectie, zodat personages de val weer kunnen ontdekken.',
      recreate: 'Maak een val opnieuw die na het afgaan is verwijderd.',
      pending: 'Toon vertraagde vallen die nog wachten.',
      settings: 'Toon de instellingen.',
      setSetting: 'Wijzig een instelling.',
      lang: 'Wijzig de taal.',
      journal: 'Bouw de handouts Help en Command Deck opnieuw op.',
      help: "Toon deze commando's.",
      more: 'De handout "{help}" legt elke valinstelling uit.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc: 'Menu, vallenlijst, paginacontrole, vertraagde vallen, instellingen en help.',
      selectedTitle: 'Geselecteerde val',
      selectedDesc: 'Selecteer eerst een valtoken.',
      toolsTitle: 'Hulpmiddelen',
      toolsDesc: 'Bouw deze handouts opnieuw op na het wijzigen van de taal.',
      footer: 'De macro {macro} opent TrapMaker. Volledige gids: "{help}".',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Verborgen vallen, triggers en passieve detectie',
      footer: 'Knoppen: "{deck}"',
      overview: {
        heading: 'Overzicht',
        body: "It's a Trap! verbergt vallen, geheime deuren en andere verrassingen op de GM-laag. Wanneer een token door de trigger van een val beweegt, gaat de val af: hij stopt het token, toont een bericht, speelt geluiden en effecten af, verandert het decor en geeft elk slachtoffer door aan het valthema voor aanvallen, reddingsworpen en schade. Terwijl tokens bewegen, laat het thema personages ook passief vallen ontdekken. Selecteer een token en klik op de macro {macro} om er een in te stellen.",
      },
      quickStart: {
        heading: 'Snel aan de slag',
        steps: [
          'Zet een token op de kaart waar de val is.',
          'Selecteer het en klik op de macro TrapMaker. Het gaat naar de GM-laag en krijgt de spinnenwebmarkering.',
          'Stel in TrapMaker het bericht, het triggergebied en wat er gebeurt bij het afgaan in.',
          'Beweeg een token eroverheen om hem te testen, of klik op Activeren.',
          'Klik op Opnieuw spannen om alles terug te zetten en het opnieuw te proberen.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker is de instellingenkaart van de val. De knop van elke rij vraagt om de nieuwe waarde.',
          'Knoppen bevatten het ID van de val, zodat twee GMs tegelijk twee vallen kunnen bewerken.',
          'Elke wijziging wordt gecontroleerd voordat ze wordt opgeslagen. Een wijziging die mislukt, laat de oude instellingen staan en zegt waarom.',
          'Als de GM-notities beschadigd zijn, meldt TrapMaker dat en biedt aan de laatste werkende instellingen terug te zetten.',
          'Bewerk de GM-notities van een val niet met de hand: ze bevatten de instellingen.',
        ],
      },
      triggers: {
        heading: 'Triggers',
        points: [
          'Dit token (rechthoek of cirkel): het eigen gebied van het valtoken is de trigger.',
          'Geselecteerde lijnen: selecteer een of meer lijnen getekend op dezelfde pagina en kies dan Geselecteerde lijnen. Een token dat een ervan kruist, laat de val afgaan.',
          'Geen: de val gaat nooit af door beweging. Gebruik dit voor geheime deuren die alleen ontdekt worden.',
          'Tokens stoppen: in het midden van de val, aan de rand van de trigger, of helemaal niet. Een val met vertraging stopt nooit tokens.',
          'Vliegende tokens (de fluffy-wing-markering) worden genegeerd tenzij Raakt vliegers aan staat.',
          'Vertraging: de val gaat af na het opgegeven aantal seconden. Hij is uitgeschakeld terwijl hij wacht, en het wachten overleeft een herstart van de sandbox.',
        ],
      },
      activation: {
        heading: 'Wanneer hij afgaat',
        points: [
          'Activeringsgebied: dit token, een uitbarsting met de opgegeven straal, of geselecteerde vormen. Vormen moeten gevuld en gesloten zijn, zodat tokens erin gevangen worden.',
          "Geluid, speciale FX, effectgebied, KABOOM, onthullingen, decor, gekoppelde vallen en eenmalige commando's worden eenmaal per activering uitgevoerd, hoeveel tokens er ook gevangen zijn.",
          'Elk gevangen token wordt doorgegeven aan het thema, dat de aanvallen of reddingsworpen rolt en het resultaat toont.',
          'Alleen GM: het bericht en de resultaten gaan alleen naar de GM, en zichtbare effecten worden overgeslagen.',
          'Daarna verwijderen: het valtoken wordt verwijderd zodra hij is afgegaan. Opnieuw spannen biedt aan hem opnieuw te maken.',
        ],
      },
      targets: {
        heading: 'Acties en doelen',
        points: [
          "TokenMod- en API-commando's hebben elk een doel: elk slachtoffer, eenmaal, het token dat hem activeerde, het valtoken, of gekozen tokens.",
          "Commando's op elk slachtoffer kunnen op het resultaat wachten: altijd, getroffen, raak, mis, reddingsworp mislukt of reddingsworp gehaald.",
          "Scheid meerdere API-commando's met ;; en gebruik de sleutelwoorden hieronder voor ID's.",
        ],
      },
      scenery: {
        heading: 'Decor',
        points: [
          'Decoracties veranderen andere tokens wanneer de val afgaat: verberg ze, toon ze op de kaart- of tokenlaag, of draai ze naar een andere zijde.',
          'Een touwbrug draait bijvoorbeeld naar zijn kapotte zijde. Het decor verandert eenmaal, niet eenmaal per slachtoffer.',
          'Markeer een actie als "ongedaan bij opnieuw spannen" om het token terug te zetten wanneer de val opnieuw wordt gespannen.',
          'Tokens met marketplace-afbeeldingen kunnen niet van zijde veranderen. Upload de afbeeldingen eerst naar je bibliotheek.',
        ],
      },
      detection: {
        heading: 'Detectie en onthulling',
        points: [
          'Terwijl tokens bewegen, rolt het thema passieve zoekworpen voor vallen die ze binnen de zoekafstand kunnen zien. Muren blokkeren het zicht.',
          'Een ontdekte val krijgt een cirkel en een ping, en zijn triggerlijnen en vormen worden getoond.',
          'Onthullen verplaatst de val (of zijn afbeelding) naar een zichtbare laag wanneer hij afgaat of ontdekt wordt.',
          'Met een onthullingsafbeelding wordt de afbeelding getoond en blijft het valtoken verborgen en gespannen.',
          'Detectie resetten verwijdert de cirkel, verbergt wat de detectie toonde, en laat personages de val weer ontdekken.',
        ],
      },
      rearm: {
        heading: 'Opnieuw spannen',
        points: [
          'Opnieuw spannen verbergt weer wat de val bij het afgaan onthulde en verplaatst hem terug naar de GM-laag.',
          'Het schakelt een val weer in die de Mod voor zijn vertraging had uitgeschakeld. Een val die jij hebt uitgeschakeld, blijft uitgeschakeld.',
          'Decoracties gemarkeerd als "ongedaan bij opnieuw spannen" zetten hun tokens terug.',
          'Opnieuw spannen en detectie resetten doet beide tegelijk.',
        ],
      },
      chains: {
        heading: 'Gekoppelde vallen',
        points: [
          'Gekoppelde vallen gaan af wanneer deze val afgaat.',
          'Een val die in de keten al afgaat, wordt overgeslagen, zodat lussen niet eindeloos doorgaan.',
          'De instelling Langste valketen stopt zeer lange ketens.',
        ],
      },
      companions: {
        heading: 'Andere Mods',
        points: [
          'TokenMod: verander de tokens waarop de val zich richt (markeringen, balken, licht).',
          'TaskAutomation: start eenmaal per activering een taak. De taak moet als GM-service draaien. De val, de trigger en de getroffen tokens worden eraan doorgegeven.',
          'Condition Tracker 1.3.0 of nieuwer: voeg een conditie toe aan elk getroffen token.',
          'Locksmith: koppel een val aan een afgesloten deur of raam. Een mislukte openingspoging met minstens de marge laat hem afgaan.',
          "ScriptCards: roep een script aan met de actie API-commando's en geef ID's door met de sleutelwoorden.",
          'Combat Encounter Director 1.0.4 of nieuwer: onthul, verberg of versterk gekozen tokens met een API-commando zoals !ced reveal --ids TARGET_ID.',
          'Areas of Effect en KABOOM: getoond wanneer geïnstalleerd.',
        ],
      },
      themes: {
        heading: "Valthema's",
        points: [
          'Een valthema voegt een spelsysteem toe: aanvallen, reddingsworpen, schade en passieve zoekworpen.',
          'Installeer het thema voor je systeem. Zonder thema toont het standaardthema alleen het bericht.',
          'Thema-instellingen staan in TrapMaker onder Thema.',
          "Thema's geschreven voor It's a Trap! 3 blijven werken.",
        ],
      },
      keywords: {
        heading: "Sleutelwoorden voor commando's",
        intro:
          "API-commando's kunnen deze sleutelwoorden gebruiken. Ze worden vervangen voordat het commando wordt verzonden.",
        colKeyword: 'Sleutelwoord',
        colDesc: 'Vervangen door',
        rows: {
          TRAP_ID: 'Het ID van het valtoken.',
          VICTIM_ID: 'Het token-ID van het slachtoffer.',
          VICTIM_CHAR_ID: 'Het personage-ID van het slachtoffer.',
          VICTIM_CHAR_NAME: 'De personagenaam van het slachtoffer.',
          TARGET_ID:
            'Het ID van het doeltoken (het slachtoffer, het token dat hem activeerde, de val of een gekozen token).',
          TRIGGER_ID: 'Het ID van het token dat de val activeerde.',
          ACTIVATION_ID: 'Het ID van deze activering.',
          AFFECTED_IDS: "De ID's van elk getroffen token, gescheiden door komma's.",
          PAGE_ID: 'Het pagina-ID van de val.',
        },
      },
      commands: {
        heading: "Commando's",
        intro:
          "Alleen GMs kunnen deze commando's gebruiken. Een val kan worden aangeduid met zijn token-ID of zijn naam.",
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        intro: 'Wijzig deze op de instellingenkaart (!itsatrap settings).',
        colKey: 'Instelling',
        colDesc: 'Wat het doet',
        rows: {
          language: 'Taal van chatkaarten en handouts.',
          announcer: 'Naam getoond bij valberichten in de chat.',
          indicator:
            'Hoe een ontdekte val wordt gemarkeerd: een cirkel en ping, alleen een ping, of niets.',
          indicatorColour: 'Kleur van de cirkel voor een ontdekte val.',
          maxChainDepth: 'Hoeveel vallen een keten maximaal na elkaar kan laten afgaan.',
          outcomeTimeout:
            'Seconden wachten op het resultaat van een thema voordat acties die ervan afhangen worden uitgevoerd.',
          diagnostics: 'Of problemen naar de GM worden gefluisterd of alleen gelogd.',
          restartDelayed:
            'Wat er gebeurt met vertraagde vallen die afgingen terwijl de sandbox uit stond.',
        },
      },
      api: {
        heading: 'Voor Mod-auteurs',
        intro: 'Andere Mods kunnen deze functies op het ItsATrap-object gebruiken.',
        colFunction: 'Functie',
        colDesc: 'Wat het doet',
        rows: {
          activate:
            'Laat een val afgaan. Opties: source, triggerToken, force, immediate, origin. Geeft het activerings-ID terug.',
          on: 'Luistert naar "activated"- of "outcome"-gebeurtenissen. Geeft een functie terug die stopt met luisteren.',
          rearm: 'Spant een val opnieuw. Opties: scenery, detection.',
          resetDetection: 'Laat personages de val weer ontdekken.',
          lockPickFailed:
            'Meldt een mislukte openingspoging ({lockId, tokenId, total, dc}). Laat gekoppelde vallen afgaan.',
          getTrapsOnPage: 'Geeft de gespannen vallen op een pagina terug.',
          registerTheme: 'Registreert een valthema.',
        },
        events: [
          'activated: eenmaal per activering verzonden, met het activerings-ID, de val, de pagina, de bron, het token dat hem activeerde en de getroffen tokens.',
          'outcome: verzonden voor elk doel wanneer het thema een resultaat meldt: hit, miss, saveFailed, savePassed, affected, unavailable of error, met schade en de schadetypes.',
          '!itsatrap activate, rearm en reset kunnen ook door Mods worden verzonden.',
        ],
      },
      upgrading: {
        heading: 'Upgraden vanaf 3.x',
        points: [
          'Vallen houden hun instellingen: die blijven in de GM-notities, en de markeringen cobweb, interdiction, fluffy-wing en bleeding-eye betekenen wat ze betekenden.',
          "Geluid, effecten, TokenMod- en API-commando's en gekoppelde vallen worden nu eenmaal per activering uitgevoerd, niet eenmaal per slachtoffer. API-commando's die VICTIM_ID gebruikten, worden nog steeds per slachtoffer uitgevoerd.",
          "De macro TrapMaker verstuurt nu !itsatrap trapmaker. Oude macro's en knoppen werken nog.",
          "Valthema's voor 3.x blijven werken.",
        ],
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          'ERROR: invalid TrapEffect JSON: de GM-notities zijn met de hand of door een andere Mod gewijzigd. Open TrapMaker en klik op Herstellen, of stel de val opnieuw in.',
          'Er gebeurt niets wanneer een token beweegt: controleer of de val op de GM-laag staat, de spinnenwebmarkering heeft en niet is uitgeschakeld, en of Token Collisions, Path Math en Vector Math geïnstalleerd zijn.',
          'Geselecteerde lijnen of vormen worden geweigerd: het moeten tekeningen op dezelfde pagina zijn, en vormen moeten gevuld en gesloten zijn.',
          'Gebruik !itsatrap check om problemen op de pagina te tonen.',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Wijzig de taal met !itsatrap lang gevolgd door een code uit deze tabel.',
        colLanguage: 'Taal',
        colNative: 'Eigen naam',
        colCode: 'Code',
      },
      credits: {
        heading: 'Credits',
        original: 'Geschreven door',
        jumpgate: 'Jumpgate-ondersteuning door',
        maintainer: 'Versie 4 door',
        support: 'Meld problemen op de Roll20-forums of op GitHub.',
      },
    },
  };

  var localeEnUS = {
    titles: {
      ready: "It's a Trap! is ready.",
      menu: "It's a Trap!",
      traps: 'Traps on this page',
      check: 'Trap check',
      pending: 'Delayed traps',
      settings: "It's a Trap! Settings",
      help: "It's a Trap! Commands",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Re-arm',
    },
    messages: {
      readyHint:
        'Select a token and click the {macro} macro (or type !itsatrap trapmaker) to make it a trap. Type !itsatrap for the menu.',
      upgraded:
        'Updated to {version}. Your traps keep their settings. New: re-arm, reset detection, scenery actions, targets for TokenMod and API commands, and checks for trigger lines and shapes.',
      missingDependencies:
        "It's a Trap! needs these Mods, which are not installed: {mods}. Install them from the Mod library.",
      madeTrap: 'This token is now a trap. It has moved to the GM layer and has the cobweb marker.',
      notSaved: 'Not saved.',
      savedWithWarnings: 'Saved, but check this:',
      rearmed:
        '{trap} is re-armed. Put back {moved} revealed object(s) and {scenery} scenery token(s).',
      rearmEnabled:
        'The trap was switched off while it waited for its delay. It is switched back on.',
      detectionReset: '{trap} can be spotted again.',
      stillDisabled: 'The trap is still disabled. Turn off Disabled in TrapMaker to arm it.',
      trapDeleted:
        'This trap was deleted after it went off. Make it again from the copy kept when it was deleted.',
      recreated:
        '{trap} has been made again. Chained traps and links that named the old token need setting again.',
      settingChanged: '{setting} is now {value}.',
      settingsReset: 'Settings are back to their defaults.',
      journalRebuilt: 'The "{help}" and "{deck}" handouts have been rebuilt.',
    },
    errors: {
      gmOnly: 'Only a GM can use this command.',
      selectToken: 'Select a token first.',
      trapNotFound: 'There is no trap "{trap}" on this page.',
      nothingToRestore: 'There are no earlier settings to put back.',
      noPending: 'That delayed trap has already gone off or been dropped.',
      badSetting: '"{value}" is not a valid value for {setting}.',
      unknownCommand: 'Unknown command "{command}".',
      tryHelp: 'Type !itsatrap help for the commands.',
      noTokensSelected: 'No tokens are selected.',
      recreate: {
        noCopy:
          'No copy of that trap was kept. Only traps deleted after they went off can be made again.',
        createFailed:
          'Roll20 would not make the token again. Its image may be from the marketplace.',
      },
    },
    activation: {
      delayed: '{trap} goes off in {seconds} second(s).',
      delayedBy: '{who} set off {trap}. It goes off in {seconds} second(s).',
      failed: {
        notFound: 'There is no trap "{trap}".',
        notATrap: '"{trap}" is not a trap.',
        loop: '{trap} is already going off, so the chain stopped there.',
        tooDeep: 'Too many traps in the chain at {trap}, so the chain stopped there.',
        disabled: '{trap} is disabled. Turn off Disabled in TrapMaker, or re-arm it.',
      },
    },
    config: {
      badJson: "The trap's settings in its GM notes could not be read near: {near}",
      notObject: "The trap's GM notes do not hold trap settings.",
      fixFirst:
        "Fix the trap's settings first: use Restore, or clear the GM notes and set it up again.",
      themeBroke: 'The {theme} theme left the settings unreadable, so the change was undone.',
      badFields: 'These settings have values that cannot be used: {fields}',
      notSaved: 'Could not save {trap}: {fields}',
    },
    checks: {
      configFallback:
        'The GM notes cannot be read ({detail}). The last settings that worked are being used.',
      configBroken:
        'The GM notes cannot be read ({detail}) and there are no earlier settings to use.',
      badField: 'The setting "{field}" has a value that cannot be used.',
      noTriggerLines: 'Trigger area is set to lines, but no lines are chosen.',
      triggerMissing: 'A trigger line ({id}) no longer exists.',
      triggerOtherPage: 'A trigger line ({id}) is on another page.',
      noAreaShapes: 'Activation area is set to shapes, but no shapes are chosen.',
      areaMissing: 'An activation shape ({id}) no longer exists.',
      areaOtherPage: 'An activation shape ({id}) is on another page.',
      areaNotFilled: 'An activation shape ({id}) has no fill, so only its outline catches tokens.',
      areaNotClosed:
        'An activation shape ({id}) is not closed, so only its outline catches tokens.',
      ignoreMissing: 'An ignored token ({id}) no longer exists.',
      tokenMissing: 'A token chosen for actions ({id}) no longer exists.',
      artMissing: 'A reveal artwork token ({id}) no longer exists.',
      sceneryMissing: 'A scenery token ({id}) no longer exists.',
      chainMissing: 'A chained trap ({id}) no longer exists.',
      delayStops: 'The trap has a delay, so tokens are not stopped when they set it off.',
    },
    geometry: {
      notAPath: 'A {type} is selected. Select lines or shapes drawn with the drawing tools.',
      otherPage: 'A selected drawing ({id}) is on another page.',
      noLines: 'Select one or more lines to use as the trigger.',
      notFilled:
        'The shape {id} has no fill. Give it a fill colour so tokens inside it are caught.',
      notClosed: 'The shape {id} is not closed. Close it so tokens inside it are caught.',
      noShapes: 'Select one or more filled shapes to use as the activation area.',
    },
    problems: {
      notANumber: '"{value}" is not a number.',
      badChoice: '"{value}" is not one of the choices.',
      badVector: '"{value}" is not a vector. Use [x y] or [x,y] in squares.',
      selectTokens: 'Select the tokens first, then click the button.',
      selectTraps: 'Select the other trap tokens first, then click the button.',
      selectLocks: 'Select the locked doors or windows first, then click the button.',
      whenNeedsTargets:
        'Only actions on the victims can depend on the result. This one runs every time.',
      unknownProperty: 'Unknown trap setting "{prop}".',
      badDice: '"{value}" is not a dice expression Roll20 can roll.',
    },
    diagnostics: {
      actionFailed: '{trap}: the {action} action failed: {error}',
      areaMissing: '{trap}: the activation shape {id} no longer exists.',
      triggerMissing: '{trap}: the trigger line {id} no longer exists.',
      artMissing: '{trap}: the reveal artwork {id} no longer exists.',
      commandFailed: 'The command "{command}" failed: {error}',
      companionFailed: '{mod} failed: {error}',
      companionMissing: '{mod} is not installed, so that part of the trap was skipped.',
      conditionNoApi:
        '{mod} is installed but cannot take conditions from other Mods yet, so the condition was not applied.',
      configBroken:
        "{trap}: the trap's settings cannot be read ({detail}). Open TrapMaker to fix them.",
      configFallback:
        "{trap}: the trap's settings cannot be read ({detail}). The last settings that worked were used.",
      delayedGone: 'A delayed trap ({id}) was deleted before it went off.',
      error: 'Something went wrong: {error}',
      fxFailed: 'The special effect "{fx}" could not be played: {error}',
      indicatorFailed: 'Could not draw the spotted-trap circle: {error}',
      listenerFailed: 'A Mod listening for "{event}" failed: {error}',
      loop: '{trap} is already going off, so the chain stopped there.',
      tooDeep: 'The chain at {trap} is {depth} traps deep, so it stopped there.',
      marketplaceImage: '{name} uses a marketplace image, so its side cannot be changed.',
      noSide: '{name} has no side {side} (it has {count}).',
      outcomeError: '{trap}: the theme reported an error: {error}',
      sceneryMissing: '{trap}: the scenery token {id} no longer exists.',
      soundMissing: 'There is no jukebox track called "{sound}".',
      taskRefused:
        'TaskAutomation did not start the task "{task}" for {trap}. Check the task exists and may be started by Mods.',
      themeFailed: 'The {theme} trap theme failed: {error}',
    },
    state: {
      armed: 'Armed',
      disabled: 'Disabled',
      revealed: 'Revealed',
      noticed: 'Spotted',
      waiting: 'Waiting for its delay',
    },
    sections: {
      core: 'Trap',
      trigger: 'Trigger',
      activation: 'When it goes off',
      detection: 'Detection and reveal',
      actions: 'Actions',
      scenery: 'Scenery',
      companions: 'Other Mods',
      theme: 'Theme: {theme}',
    },
    hints: {
      trigger: 'To use lines as the trigger, select the lines and then choose "Selected lines".',
      area: 'To use shapes as the area, select filled, closed shapes and then choose "Selected shapes".',
      tokensTarget: 'For the "chosen tokens" target, select the tokens before clicking the button.',
      scenery:
        'Select the scenery tokens, then click Hide, Show or Side. Scenery changes once per activation.',
    },
    props: {
      name: 'Name',
      type: 'Type',
      message: 'Message',
      disabled: 'Disabled',
      gmOnly: 'GM only',
      notes: 'Secret notes',
      triggerPaths: 'Trigger area',
      stopAt: 'Stop tokens',
      ignores: 'Ignored tokens',
      flying: 'Affects flying',
      delay: 'Delay',
      effectShape: 'Activation area',
      effectDistance: 'Burst radius',
      fx: 'Special FX',
      sound: 'Sound',
      triggers: 'Chained traps',
      destroyable: 'Delete after',
      searchDist: 'Search distance',
      detectMessage: 'Spotted message',
      revealOpts: 'Reveal',
      revealArt: 'Reveal artwork',
      tokenMod: 'TokenMod',
      api: 'API commands',
      task: 'Task',
      condition: 'Condition',
      locks: 'Linked locks',
      areaOfEffect: 'Area of effect',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Trap name',
      type: 'Trap type (trap or hazard or hidden enemy)',
      message: 'Message shown when it goes off',
      disabled: 'Disabled?',
      gmOnly: 'Show only to the GM?',
      notes: 'Secret notes for the GM',
      triggerPaths: 'Trigger area',
      stopAt: 'Where tokens stop',
      ignores: 'Ignored tokens',
      flying: 'Affects flying tokens?',
      delay: 'Delay in seconds (blank for none)',
      effectShape: 'Activation area',
      effectDistance: 'Burst radius',
      fxName: 'Special FX name (blank for none)',
      fxOffset: 'FX start offset [x y] in squares (optional)',
      fxDirection: 'FX direction [x y] in squares (optional)',
      sound: 'Jukebox track',
      triggers: 'Chained traps',
      destroyable: 'Delete the trap after it goes off?',
      searchDist: 'Passive search distance (blank for no limit)',
      detectMessage: 'Message when a character spots it',
      revealActivate: 'Reveal when it goes off?',
      revealDetect: 'Reveal when spotted?',
      revealLayer: 'Reveal to which layer?',
      revealArt: 'Artwork shown when revealed',
      tokenMod: 'TokenMod arguments (blank for none)',
      target: 'Run it on',
      when: 'Run it when',
      api: 'API commands (separate with ;;)',
      sceneryReset: 'Undo when the trap is re-armed?',
      side: 'Side number',
      task: 'TaskAutomation task (blank for none)',
      conditionName: 'Condition (blank for none)',
      conditionRounds: 'Rounds (blank until removed)',
      locks: 'Linked locks',
      lockMargin: 'Goes off when the pick fails by at least (0 for any failure)',
      aoeName: 'Area of effect',
      aoeDirection: 'Direction [x y] in squares (optional)',
      kaboomPower: 'KABOOM power',
      kaboomRadius: 'KABOOM radius',
      kaboomType: 'KABOOM type (optional)',
      kaboomScatter: 'Scatter?',
      confirmReset: 'Put every setting back to its default?',
    },
    choices: {
      yes: 'Yes',
      no: 'No',
      selfRectangle: 'This token (rectangle)',
      selfCircle: 'This token (circle)',
      selectedLines: 'Selected lines',
      none: 'None',
      selectedTokens: 'Selected tokens',
      selectedTraps: 'Selected traps',
      selectedLocks: 'Selected doors and windows',
      self: 'This token',
      burst: 'Burst',
      selectedShapes: 'Selected shapes',
    },
    values: {
      none: 'None',
      lines: '{count} line(s)',
      selfRectangle: 'This token (rectangle)',
      selfCircle: 'This token (circle)',
      stop: {
        center: 'At the centre',
        edge: 'At the edge',
        none: 'Do not stop',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'This token',
        burst: 'Burst',
      },
      shapes: '{count} shape(s)',
      traps: '{count} trap(s)',
      reveal: 'When it goes off: {activate} • When spotted: {detect} • Layer: {layer}',
      artLinked: '{count} artwork token(s)',
      noArt: 'The trap token itself',
      rounds: '{n} round(s)',
      untilRemoved: 'Until removed',
      lock: 'fails by {margin}+',
    },
    layers: {
      map: 'Map',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Each victim',
      once: 'Once',
      trigger: 'The token that set it off',
      trap: 'The trap token',
      tokens: 'Chosen tokens',
    },
    when: {
      always: 'Always',
      affected: 'Affected',
      hit: 'Hit',
      miss: 'Missed',
      saveFailed: 'Failed the save',
      savePassed: 'Made the save',
    },
    scenery: {
      hide: 'Hide {count} token(s)',
      reveal: 'Show {count} token(s) on {layer}',
      side: 'Turn {count} token(s) to side {side}',
      resets: 'undone on re-arm',
    },
    buttons: {
      activate: 'Activate',
      rearm: 'Re-arm',
      resetDetection: 'Reset detection',
      refresh: 'Refresh',
      menu: 'Menu',
      restoreSettings: 'Restore last good settings',
      remove: 'Remove',
      sceneryHide: 'Hide',
      sceneryReveal: 'Show',
      scenerySide: 'Side',
      trapMaker: 'TrapMaker',
      traps: 'Traps',
      checkPage: 'Check page',
      pending: 'Delayed',
      settings: 'Settings',
      help: 'Help',
      edit: 'Edit',
      fire: 'Go off now',
      drop: 'Drop',
      change: 'Change',
      resetSettings: 'Reset settings',
      recreate: 'Make it again',
      rearmAll: 'Re-arm and reset detection',
      rebuild: 'Rebuild handouts',
    },
    menu: {
      page: 'This page',
      traps: 'Traps',
      armed: 'Armed',
      noticed: 'Spotted',
      pending: 'Delayed',
      theme: 'Theme',
      companions: 'Other Mods',
      hint: 'Select a token and click {macro} to set up a trap.',
      noTraps: 'No traps on this page yet.',
      checked: 'Checked {traps} trap(s): {problems} problem(s).',
      noPending: 'No delayed traps are waiting.',
      overdue: 'Overdue (the sandbox restarted)',
    },
    settings: {
      language: 'Language',
      announcer: 'Announcer name',
      indicator: 'Spotted-trap marker',
      indicatorColour: 'Marker colour (#rrggbb)',
      maxChainDepth: 'Longest trap chain',
      outcomeTimeout: 'Seconds to wait for a theme result',
      diagnostics: 'Problem warnings',
      restartDelayed: 'Delayed traps after a restart',
    },
    settingValues: {
      indicator: {
        circle: 'Circle and ping',
        ping: 'Ping only',
        none: 'None',
      },
      diagnostics: {
        gm: 'Whisper the GM',
        off: 'Log only',
      },
      restartDelayed: {
        ask: 'Ask the GM',
        activate: 'Set them off',
        drop: 'Drop them',
      },
    },
    help: {
      menu: 'Show the menu.',
      trapmaker: 'Open TrapMaker on the selected token, making it a trap if it is not one.',
      traps: 'List the traps on this page.',
      check: 'Check every trap on this page for missing lines, shapes and tokens.',
      activate: 'Set off a trap now (--now skips its delay, --force sets off a disabled trap).',
      rearm:
        'Re-arm a trap: hide what it revealed and switch it back on (--detection also resets detection, --no-scenery leaves scenery as it is).',
      reset: 'Reset detection, so characters can spot the trap again.',
      recreate: 'Make again a trap that was deleted after it went off.',
      pending: 'List delayed traps still waiting.',
      settings: 'Show the settings.',
      setSetting: 'Change a setting.',
      lang: 'Change the language.',
      journal: 'Rebuild the Help and Command Deck handouts.',
      help: 'Show these commands.',
      more: 'The "{help}" handout explains every trap setting.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc: 'Menu, trap list, page check, delayed traps, settings and help.',
      selectedTitle: 'Selected trap',
      selectedDesc: 'Select a trap token first.',
      toolsTitle: 'Tools',
      toolsDesc: 'Rebuild these handouts after changing the language.',
      footer: 'The {macro} macro opens TrapMaker. Full guide: "{help}".',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hidden traps, triggers and passive detection',
      footer: 'Buttons: "{deck}"',
      overview: {
        heading: 'Overview',
        body: "It's a Trap! hides traps, secret doors and other surprises on the GM layer. When a token moves through a trap's trigger, the trap goes off: it stops the token, shows a message, plays sounds and effects, changes scenery, and hands each victim to the trap theme for attacks, saves and damage. As tokens move, the theme also lets characters spot traps passively. Select a token and click the {macro} macro to set one up.",
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          'Put a token on the map where the trap is.',
          'Select it and click the TrapMaker macro. It moves to the GM layer and gets the cobweb marker.',
          'In TrapMaker set the message, the trigger area and what happens when it goes off.',
          'Move a token over it to test it, or click Activate.',
          'Click Re-arm to put everything back and try again.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          "TrapMaker is the trap's settings card. Each row's button asks for the new value.",
          'Buttons carry the trap ID, so two GMs can edit two traps at once.',
          'Every change is checked before it is saved. A change that fails leaves the old settings in place and says why.',
          'If the GM notes are damaged, TrapMaker says so and offers to put back the last settings that worked.',
          "Do not edit a trap's GM notes by hand: they hold its settings.",
        ],
      },
      triggers: {
        heading: 'Triggers',
        points: [
          "This token (rectangle or circle): the trap token's own area is the trigger.",
          'Selected lines: select one or more lines drawn on the same page, then choose Selected lines. A token crossing any of them sets the trap off.',
          'None: the trap never goes off by movement. Use it for secret doors that are only spotted.',
          'Stop tokens: at the centre of the trap, at the edge of the trigger, or not at all. A trap with a delay never stops tokens.',
          'Flying tokens (the fluffy-wing marker) are ignored unless Affects flying is on.',
          'Delay: the trap goes off after the given seconds. It is switched off while it waits, and the wait survives a sandbox restart.',
        ],
      },
      activation: {
        heading: 'When it goes off',
        points: [
          'Activation area: this token, a burst of the given radius, or selected shapes. Shapes must be filled and closed, so tokens inside them are caught.',
          'Sound, special FX, area of effect, KABOOM, reveals, scenery, chained traps and once-only commands run once per activation, however many tokens are caught.',
          'Each caught token is passed to the theme, which rolls its attacks or saves and shows the result.',
          'GM only: the message and results go only to the GM, and visible effects are skipped.',
          'Delete after: the trap token is deleted once it has gone off. Re-arm offers to make it again.',
        ],
      },
      targets: {
        heading: 'Actions and targets',
        points: [
          'TokenMod and API commands each have a target: each victim, once, the token that set it off, the trap token, or chosen tokens.',
          'Commands on each victim can wait for the result: always, affected, hit, missed, failed the save or made the save.',
          'Separate several API commands with ;; and use the keywords below for IDs.',
        ],
      },
      scenery: {
        heading: 'Scenery',
        points: [
          'Scenery actions change other tokens when the trap goes off: hide them, show them on the map or token layer, or turn them to another side.',
          'A rope bridge, for example, turns to its broken side. Scenery changes once, not once per victim.',
          'Mark an action "undone on re-arm" to put the token back when the trap is re-armed.',
          'Tokens with marketplace images cannot change side. Upload the images to your library first.',
        ],
      },
      detection: {
        heading: 'Detection and reveal',
        points: [
          'As tokens move, the theme rolls passive searches for traps they can see within the search distance. Walls block sight.',
          'A spotted trap gets a circle and a ping, and its trigger lines and shapes are shown.',
          'Reveal moves the trap (or its artwork) to a visible layer when it goes off or is spotted.',
          'With reveal artwork, the artwork is shown and the trap token stays hidden and armed.',
          'Reset detection removes the circle, hides what detection showed, and lets characters spot the trap again.',
        ],
      },
      rearm: {
        heading: 'Re-arm',
        points: [
          'Re-arm hides again what the trap revealed when it went off and moves it back to the GM layer.',
          'It switches back on a trap that the Mod switched off for its delay. A trap you disabled stays disabled.',
          'Scenery actions marked "undone on re-arm" put their tokens back.',
          'Re-arm and reset detection does both at once.',
        ],
      },
      chains: {
        heading: 'Chained traps',
        points: [
          'Chained traps go off when this trap does.',
          'A trap that is already going off in the chain is skipped, so loops cannot run forever.',
          'The Longest trap chain setting stops very long chains.',
        ],
      },
      companions: {
        heading: 'Other Mods',
        points: [
          'TokenMod: change the tokens the trap targets (markers, bars, light).',
          'TaskAutomation: start a task once per activation. The task must run as a GM service. The trap, trigger and affected tokens are passed to it.',
          'Condition Tracker 1.3.0 or later: add a condition to each affected token.',
          'Locksmith: link a trap to a locked door or window. A failed pick by at least the margin sets it off.',
          'ScriptCards: call a script with the API commands action and pass IDs with the keywords.',
          'Combat Encounter Director 1.0.4 or later: reveal, hide or reinforce chosen tokens with an API command such as !ced reveal --ids TARGET_ID.',
          'Areas of Effect and KABOOM: shown when installed.',
        ],
      },
      themes: {
        heading: 'Trap themes',
        points: [
          'A trap theme adds a game system: attacks, saves, damage and passive searches.',
          'Install the theme for your system. Without one, the default theme just shows the message.',
          'Theme settings appear in TrapMaker under Theme.',
          "Themes written for It's a Trap! 3 keep working.",
        ],
      },
      keywords: {
        heading: 'Command keywords',
        intro: 'API commands can use these keywords. They are replaced before the command is sent.',
        colKeyword: 'Keyword',
        colDesc: 'Replaced by',
        rows: {
          TRAP_ID: "The trap token's ID.",
          VICTIM_ID: "The victim's token ID.",
          VICTIM_CHAR_ID: "The victim's character ID.",
          VICTIM_CHAR_NAME: "The victim's character name.",
          TARGET_ID:
            "The target token's ID (the victim, the token that set it off, the trap or a chosen token).",
          TRIGGER_ID: 'The ID of the token that set the trap off.',
          ACTIVATION_ID: "This activation's ID.",
          AFFECTED_IDS: 'The IDs of every affected token, separated by commas.',
          PAGE_ID: "The trap's page ID.",
        },
      },
      commands: {
        heading: 'Commands',
        intro:
          'Only GMs can use these commands. A trap can be named by its token ID or by its name.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro: 'Change these in the settings card (!itsatrap settings).',
        colKey: 'Setting',
        colDesc: 'What it does',
        rows: {
          language: 'Language of chat cards and handouts.',
          announcer: 'Name shown on trap messages in chat.',
          indicator: 'How a spotted trap is marked: a circle and ping, a ping only, or nothing.',
          indicatorColour: 'Colour of the spotted-trap circle.',
          maxChainDepth: 'Most traps a chain can set off in a row.',
          outcomeTimeout:
            "Seconds to wait for a theme's result before running actions that depend on it.",
          diagnostics: 'Whether problems are whispered to the GM or only logged.',
          restartDelayed: 'What happens to delayed traps that were due while the sandbox was down.',
        },
      },
      api: {
        heading: 'For Mod authors',
        intro: 'Other Mods can use these functions on the ItsATrap object.',
        colFunction: 'Function',
        colDesc: 'What it does',
        rows: {
          activate:
            'Sets off a trap. Options: source, triggerToken, force, immediate, origin. Returns the activation ID.',
          on: 'Listens for "activated" or "outcome" events. Returns a function that stops listening.',
          rearm: 'Re-arms a trap. Options: scenery, detection.',
          resetDetection: 'Lets characters spot the trap again.',
          lockPickFailed:
            'Reports a failed pick ({lockId, tokenId, total, dc}). Sets off linked traps.',
          getTrapsOnPage: 'Returns the armed traps on a page.',
          registerTheme: 'Registers a trap theme.',
        },
        events: [
          'activated: sent once per activation, with the activation ID, trap, page, source, the token that set it off and the affected tokens.',
          'outcome: sent for each target when the theme reports a result: hit, miss, saveFailed, savePassed, affected, unavailable or error, with damage and its types.',
          '!itsatrap activate, rearm and reset can also be sent by Mods.',
        ],
      },
      upgrading: {
        heading: 'Upgrading from 3.x',
        points: [
          'Traps keep their settings: they stay in the GM notes, and the cobweb, interdiction, fluffy-wing and bleeding-eye markers mean what they did.',
          'Sound, effects, TokenMod and API commands and chained traps now run once per activation, not once per victim. API commands that used VICTIM_ID still run for each victim.',
          'The TrapMaker macro now sends !itsatrap trapmaker. Old macros and buttons still work.',
          'Trap themes for 3.x keep working.',
        ],
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'ERROR: invalid TrapEffect JSON: the GM notes were changed by hand or by another Mod. Open TrapMaker and click Restore, or set the trap up again.',
          'Nothing happens when a token moves: check the trap is on the GM layer, has the cobweb marker and is not disabled, and that Token Collisions, Path Math and Vector Math are installed.',
          'Selected lines or shapes are refused: they must be drawings on the same page, and shapes must be filled and closed.',
          'Use !itsatrap check to list problems on the page.',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Change the language with !itsatrap lang followed by a code from this table.',
        colLanguage: 'Language',
        colNative: 'Native name',
        colCode: 'Code',
      },
      credits: {
        heading: 'Credits',
        original: 'Written by',
        jumpgate: 'Jumpgate support by',
        maintainer: 'Version 4 by',
        support: 'Report problems on the Roll20 forums or on GitHub.',
      },
    },
  };

  var localeFi = {
    titles: {
      ready: "It's a Trap! on valmis.",
      menu: "It's a Trap!",
      traps: 'Tämän sivun ansat',
      check: 'Ansojen tarkistus',
      pending: 'Viivästetyt ansat',
      settings: "It's a Trap! – asetukset",
      help: "It's a Trap! – komennot",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Viritä uudelleen',
    },
    messages: {
      readyHint:
        'Valitse merkki ja napsauta makroa {macro} (tai kirjoita !itsatrap trapmaker) tehdäksesi siitä ansan. Kirjoita !itsatrap avataksesi valikon.',
      upgraded:
        'Päivitetty versioon {version}. Ansasi säilyttävät asetuksensa. Uutta: uudelleenviritys, havaitsemisen nollaus, lavastustoiminnot, kohteet TokenModille ja API-komennoille sekä laukaisuviivojen ja muotojen tarkistukset.',
      missingDependencies:
        "It's a Trap! tarvitsee nämä Modit, joita ei ole asennettu: {mods}. Asenna ne Mod-kirjastosta.",
      madeTrap: 'Tämä merkki on nyt ansa. Se siirtyi GM-tasolle ja sai hämähäkinseittimerkinnän.',
      notSaved: 'Ei tallennettu.',
      savedWithWarnings: 'Tallennettu, mutta tarkista tämä:',
      rearmed:
        '{trap} on viritetty uudelleen. Palautettiin {moved} paljastettua objektia ja {scenery} lavastusmerkkiä.',
      rearmEnabled:
        'Ansa oli kytketty pois päältä, kun se odotti viivettään. Se on kytketty takaisin päälle.',
      detectionReset: '{trap} voidaan havaita uudelleen.',
      stillDisabled:
        'Ansa on yhä poistettu käytöstä. Poista ”Pois käytöstä” TrapMakerissa virittääksesi sen.',
      trapDeleted:
        'Tämä ansa poistettiin laukeamisen jälkeen. Luo se uudelleen poistettaessa säilytetystä kopiosta.',
      recreated:
        '{trap} on luotu uudelleen. Ketjutetut ansat ja linkit, jotka viittasivat vanhaan merkkiin, on asetettava uudelleen.',
      settingChanged: '{setting} on nyt {value}.',
      settingsReset: 'Asetukset on palautettu oletusarvoihin.',
      journalRebuilt: 'Monisteet ”{help}” ja ”{deck}” on luotu uudelleen.',
    },
    errors: {
      gmOnly: 'Vain GM voi käyttää tätä komentoa.',
      selectToken: 'Valitse ensin merkki.',
      trapNotFound: 'Tällä sivulla ei ole ansaa ”{trap}”.',
      nothingToRestore: 'Aiempia asetuksia ei ole palautettavaksi.',
      noPending: 'Tuo viivästetty ansa on jo lauennut tai hylätty.',
      badSetting: '”{value}” ei ole kelvollinen arvo asetukselle {setting}.',
      unknownCommand: 'Tuntematon komento ”{command}”.',
      tryHelp: 'Kirjoita !itsatrap help nähdäksesi komennot.',
      noTokensSelected: 'Merkkejä ei ole valittu.',
      recreate: {
        noCopy:
          'Tuosta ansasta ei säilytetty kopiota. Vain laukeamisen jälkeen poistetut ansat voidaan luoda uudelleen.',
        createFailed: 'Roll20 ei luonut merkkiä uudelleen. Sen kuva saattaa olla Marketplacesta.',
      },
    },
    activation: {
      delayed: '{trap} laukeaa {seconds} sekunnin kuluttua.',
      delayedBy: '{who} laukaisi ansan {trap}. Se laukeaa {seconds} sekunnin kuluttua.',
      failed: {
        notFound: 'Ansaa ”{trap}” ei ole.',
        notATrap: '”{trap}” ei ole ansa.',
        loop: '{trap} on jo laukeamassa, joten ketju pysähtyi siihen.',
        tooDeep: 'Liian monta ansaa ketjussa kohdassa {trap}, joten ketju pysähtyi siihen.',
        disabled:
          '{trap} on poistettu käytöstä. Poista ”Pois käytöstä” TrapMakerissa tai viritä se uudelleen.',
      },
    },
    config: {
      badJson: 'Ansan asetuksia sen GM-muistiinpanoissa ei voitu lukea kohdan lähellä: {near}',
      notObject: 'Ansan GM-muistiinpanoissa ei ole ansan asetuksia.',
      fixFirst:
        'Korjaa ensin ansan asetukset: käytä Palauta-toimintoa tai tyhjennä GM-muistiinpanot ja määritä ansa uudelleen.',
      themeBroke: 'Teema {theme} teki asetuksista lukukelvottomat, joten muutos peruttiin.',
      badFields: 'Näillä asetuksilla on arvoja, joita ei voi käyttää: {fields}',
      notSaved: 'Ansaa {trap} ei voitu tallentaa: {fields}',
    },
    checks: {
      configFallback:
        'GM-muistiinpanoja ei voi lukea ({detail}). Käytössä ovat viimeisimmät toimineet asetukset.',
      configBroken:
        'GM-muistiinpanoja ei voi lukea ({detail}), eikä aiempia asetuksia ole käytettävissä.',
      badField: 'Asetuksella ”{field}” on arvo, jota ei voi käyttää.',
      noTriggerLines: 'Laukaisualueeksi on asetettu viivat, mutta viivoja ei ole valittu.',
      triggerMissing: 'Laukaisuviivaa ({id}) ei ole enää olemassa.',
      triggerOtherPage: 'Laukaisuviiva ({id}) on toisella sivulla.',
      noAreaShapes: 'Vaikutusalueeksi on asetettu muodot, mutta muotoja ei ole valittu.',
      areaMissing: 'Vaikutusmuotoa ({id}) ei ole enää olemassa.',
      areaOtherPage: 'Vaikutusmuoto ({id}) on toisella sivulla.',
      areaNotFilled:
        'Vaikutusmuodolla ({id}) ei ole täyttöä, joten vain sen ääriviiva nappaa merkkejä.',
      areaNotClosed:
        'Vaikutusmuoto ({id}) ei ole suljettu, joten vain sen ääriviiva nappaa merkkejä.',
      ignoreMissing: 'Ohitettua merkkiä ({id}) ei ole enää olemassa.',
      tokenMissing: 'Toiminnoille valittua merkkiä ({id}) ei ole enää olemassa.',
      artMissing: 'Paljastuskuvan merkkiä ({id}) ei ole enää olemassa.',
      sceneryMissing: 'Lavastusmerkkiä ({id}) ei ole enää olemassa.',
      chainMissing: 'Ketjutettua ansaa ({id}) ei ole enää olemassa.',
      delayStops: 'Ansalla on viive, joten merkkejä ei pysäytetä, kun ne laukaisevat sen.',
    },
    geometry: {
      notAPath: 'Valittuna on {type}. Valitse piirtotyökaluilla piirrettyjä viivoja tai muotoja.',
      otherPage: 'Valittu piirros ({id}) on toisella sivulla.',
      noLines: 'Valitse yksi tai useampi viiva laukaisimeksi.',
      notFilled:
        'Muodolla {id} ei ole täyttöä. Anna sille täyttöväri, jotta sen sisällä olevat merkit napataan.',
      notClosed: 'Muoto {id} ei ole suljettu. Sulje se, jotta sen sisällä olevat merkit napataan.',
      noShapes: 'Valitse yksi tai useampi täytetty muoto vaikutusalueeksi.',
    },
    problems: {
      notANumber: '”{value}” ei ole luku.',
      badChoice: '”{value}” ei ole mikään vaihtoehdoista.',
      badVector: '”{value}” ei ole vektori. Käytä muotoa [x y] tai [x,y] ruutuina.',
      selectTokens: 'Valitse ensin merkit ja napsauta sitten painiketta.',
      selectTraps: 'Valitse ensin muut ansamerkit ja napsauta sitten painiketta.',
      selectLocks: 'Valitse ensin lukitut ovet tai ikkunat ja napsauta sitten painiketta.',
      whenNeedsTargets:
        'Vain uhreihin kohdistuvat toiminnot voivat riippua tuloksesta. Tämä suoritetaan joka kerta.',
      unknownProperty: 'Tuntematon ansan asetus ”{prop}”.',
      badDice: '”{value}” ei ole noppalauseke, jonka Roll20 voi heittää.',
    },
    diagnostics: {
      actionFailed: '{trap}: toiminto {action} epäonnistui: {error}',
      areaMissing: '{trap}: vaikutusmuotoa {id} ei ole enää olemassa.',
      triggerMissing: '{trap}: laukaisuviivaa {id} ei ole enää olemassa.',
      artMissing: '{trap}: paljastuskuvaa {id} ei ole enää olemassa.',
      commandFailed: 'Komento ”{command}” epäonnistui: {error}',
      companionFailed: '{mod} epäonnistui: {error}',
      companionMissing: '{mod} ei ole asennettu, joten se osa ansasta ohitettiin.',
      conditionNoApi:
        '{mod} on asennettu, mutta se ei vielä ota vastaan tiloja muilta Modeilta, joten tilaa ei asetettu.',
      configBroken:
        '{trap}: ansan asetuksia ei voi lukea ({detail}). Avaa TrapMaker korjataksesi ne.',
      configFallback:
        '{trap}: ansan asetuksia ei voi lukea ({detail}). Käytettiin viimeisimpiä toimineita asetuksia.',
      delayedGone: 'Viivästetty ansa ({id}) poistettiin ennen kuin se laukesi.',
      error: 'Jokin meni pieleen: {error}',
      fxFailed: 'Erikoistehostetta ”{fx}” ei voitu toistaa: {error}',
      indicatorFailed: 'Havaitun ansan ympyrää ei voitu piirtää: {error}',
      listenerFailed: 'Tapahtumaa ”{event}” kuunteleva Mod epäonnistui: {error}',
      loop: '{trap} on jo laukeamassa, joten ketju pysähtyi siihen.',
      tooDeep: 'Ketju kohdassa {trap} on {depth} ansan syvyinen, joten se pysähtyi siihen.',
      marketplaceImage: '{name} käyttää Marketplace-kuvaa, joten sen puolta ei voi vaihtaa.',
      noSide: 'Merkillä {name} ei ole puolta {side} (puolia on {count}).',
      outcomeError: '{trap}: teema ilmoitti virheestä: {error}',
      sceneryMissing: '{trap}: lavastusmerkkiä {id} ei ole enää olemassa.',
      soundMissing: 'Jukeboxissa ei ole kappaletta nimeltä ”{sound}”.',
      taskRefused:
        'TaskAutomation ei käynnistänyt tehtävää ”{task}” ansalle {trap}. Tarkista, että tehtävä on olemassa ja että Modit saavat käynnistää sen.',
      themeFailed: 'Ansateema {theme} epäonnistui: {error}',
    },
    state: {
      armed: 'Viritetty',
      disabled: 'Pois käytöstä',
      revealed: 'Paljastettu',
      noticed: 'Havaittu',
      waiting: 'Odottaa viivettään',
    },
    sections: {
      core: 'Ansa',
      trigger: 'Laukaisin',
      activation: 'Kun se laukeaa',
      detection: 'Havaitseminen ja paljastus',
      actions: 'Toiminnot',
      scenery: 'Lavastus',
      companions: 'Muut Modit',
      theme: 'Teema: {theme}',
    },
    hints: {
      trigger:
        'Käyttääksesi viivoja laukaisimena valitse viivat ja valitse sitten ”Valitut viivat”.',
      area: 'Käyttääksesi muotoja alueena valitse täytetyt, suljetut muodot ja valitse sitten ”Valitut muodot”.',
      tokensTarget: 'Kohteelle ”valitut merkit” valitse merkit ennen painikkeen napsauttamista.',
      scenery:
        'Valitse lavastusmerkit ja napsauta sitten Piilota, Näytä tai Puoli. Lavastus muuttuu kerran laukeamista kohden.',
    },
    props: {
      name: 'Nimi',
      type: 'Tyyppi',
      message: 'Viesti',
      disabled: 'Pois käytöstä',
      gmOnly: 'Vain GM',
      notes: 'Salaiset muistiinpanot',
      triggerPaths: 'Laukaisualue',
      stopAt: 'Pysäytä merkit',
      ignores: 'Ohitetut merkit',
      flying: 'Vaikuttaa lentäviin',
      delay: 'Viive',
      effectShape: 'Vaikutusalue',
      effectDistance: 'Räjähdyksen säde',
      fx: 'Erikoistehoste',
      sound: 'Ääni',
      triggers: 'Ketjutetut ansat',
      destroyable: 'Poista jälkeenpäin',
      searchDist: 'Etsintäetäisyys',
      detectMessage: 'Havaitsemisviesti',
      revealOpts: 'Paljastus',
      revealArt: 'Paljastuskuva',
      tokenMod: 'TokenMod',
      api: 'API-komennot',
      task: 'Tehtävä',
      condition: 'Tila',
      locks: 'Linkitetyt lukot',
      areaOfEffect: 'Aluevaikutus',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Ansan nimi',
      type: 'Ansan tyyppi (ansa tai vaara tai piilossa oleva vihollinen)',
      message: 'Viesti joka näytetään laukeamisen yhteydessä',
      disabled: 'Pois käytöstä?',
      gmOnly: 'Näytä vain GM:lle?',
      notes: 'Salaiset muistiinpanot GM:lle',
      triggerPaths: 'Laukaisualue',
      stopAt: 'Mihin merkit pysähtyvät',
      ignores: 'Ohitetut merkit',
      flying: 'Vaikuttaako lentäviin merkkeihin?',
      delay: 'Viive sekunteina (tyhjä = ei viivettä)',
      effectShape: 'Vaikutusalue',
      effectDistance: 'Räjähdyksen säde',
      fxName: 'Erikoistehosteen nimi (tyhjä = ei tehostetta)',
      fxOffset: 'Tehosteen aloitussiirtymä [x y] ruutuina (valinnainen)',
      fxDirection: 'Tehosteen suunta [x y] ruutuina (valinnainen)',
      sound: 'Jukeboxin kappale',
      triggers: 'Ketjutetut ansat',
      destroyable: 'Poistetaanko ansa laukeamisen jälkeen?',
      searchDist: 'Passiivisen etsinnän etäisyys (tyhjä = ei rajaa)',
      detectMessage: 'Viesti kun hahmo havaitsee sen',
      revealActivate: 'Paljastetaanko laukeamisen yhteydessä?',
      revealDetect: 'Paljastetaanko havaittaessa?',
      revealLayer: 'Mille tasolle paljastetaan?',
      revealArt: 'Paljastettaessa näytettävä kuva',
      tokenMod: 'TokenMod-argumentit (tyhjä = ei mitään)',
      target: 'Kohde',
      when: 'Suorita kun',
      api: 'API-komennot (erota merkinnällä ;;)',
      sceneryReset: 'Perutaanko kun ansa viritetään uudelleen?',
      side: 'Puolen numero',
      task: 'TaskAutomation-tehtävä (tyhjä = ei tehtävää)',
      conditionName: 'Tila (tyhjä = ei tilaa)',
      conditionRounds: 'Kierrokset (tyhjä = kunnes poistetaan)',
      locks: 'Linkitetyt lukot',
      lockMargin:
        'Laukeaa kun tiirikointi epäonnistuu vähintään (0 = mikä tahansa epäonnistuminen)',
      aoeName: 'Aluevaikutus',
      aoeDirection: 'Suunta [x y] ruutuina (valinnainen)',
      kaboomPower: 'KABOOM-voima',
      kaboomRadius: 'KABOOM-säde',
      kaboomType: 'KABOOM-tyyppi (valinnainen)',
      kaboomScatter: 'Sironta?',
      confirmReset: 'Palautetaanko kaikki asetukset oletusarvoihin?',
    },
    choices: {
      yes: 'Kyllä',
      no: 'Ei',
      selfRectangle: 'Tämä merkki (suorakulmio)',
      selfCircle: 'Tämä merkki (ympyrä)',
      selectedLines: 'Valitut viivat',
      none: 'Ei mitään',
      selectedTokens: 'Valitut merkit',
      selectedTraps: 'Valitut ansat',
      selectedLocks: 'Valitut ovet ja ikkunat',
      self: 'Tämä merkki',
      burst: 'Räjähdys',
      selectedShapes: 'Valitut muodot',
    },
    values: {
      none: 'Ei mitään',
      lines: '{count} viiva(a)',
      selfRectangle: 'Tämä merkki (suorakulmio)',
      selfCircle: 'Tämä merkki (ympyrä)',
      stop: {
        center: 'Keskellä',
        edge: 'Reunalla',
        none: 'Älä pysäytä',
      },
      tokens: '{count} merkki(ä)',
      seconds: '{n} s',
      area: {
        self: 'Tämä merkki',
        burst: 'Räjähdys',
      },
      shapes: '{count} muoto(a)',
      traps: '{count} ansa(a)',
      reveal: 'Laukeamisen yhteydessä: {activate} • Havaittaessa: {detect} • Taso: {layer}',
      artLinked: '{count} kuvamerkki(ä)',
      noArt: 'Ansamerkki itse',
      rounds: '{n} kierros(ta)',
      untilRemoved: 'Kunnes poistetaan',
      lock: 'epäonnistuu {margin}+',
    },
    layers: {
      map: 'Kartta',
      objects: 'Merkit',
    },
    targets: {
      victims: 'Jokainen uhri',
      once: 'Kerran',
      trigger: 'Laukaissut merkki',
      trap: 'Ansamerkki',
      tokens: 'Valitut merkit',
    },
    when: {
      always: 'Aina',
      affected: 'Vaikutuksen alainen',
      hit: 'Osuma',
      miss: 'Ohi',
      saveFailed: 'Pelastus epäonnistui',
      savePassed: 'Pelastus onnistui',
    },
    scenery: {
      hide: 'Piilota {count} merkki(ä)',
      reveal: 'Näytä {count} merkki(ä) tasolla {layer}',
      side: 'Käännä {count} merkki(ä) puolelle {side}',
      resets: 'perutaan uudelleenvirityksessä',
    },
    buttons: {
      activate: 'Laukaise',
      rearm: 'Viritä uudelleen',
      resetDetection: 'Nollaa havaitseminen',
      refresh: 'Päivitä',
      menu: 'Valikko',
      restoreSettings: 'Palauta viimeisimmät toimivat asetukset',
      remove: 'Poista',
      sceneryHide: 'Piilota',
      sceneryReveal: 'Näytä',
      scenerySide: 'Puoli',
      trapMaker: 'TrapMaker',
      traps: 'Ansat',
      checkPage: 'Tarkista sivu',
      pending: 'Viivästetyt',
      settings: 'Asetukset',
      help: 'Ohje',
      edit: 'Muokkaa',
      fire: 'Laukaise nyt',
      drop: 'Hylkää',
      change: 'Muuta',
      resetSettings: 'Nollaa asetukset',
      recreate: 'Luo uudelleen',
      rearmAll: 'Viritä uudelleen ja nollaa havaitseminen',
      rebuild: 'Luo monisteet uudelleen',
    },
    menu: {
      page: 'Tämä sivu',
      traps: 'Ansat',
      armed: 'Viritetty',
      noticed: 'Havaittu',
      pending: 'Viivästetyt',
      theme: 'Teema',
      companions: 'Muut Modit',
      hint: 'Valitse merkki ja napsauta {macro} määrittääksesi ansan.',
      noTraps: 'Tällä sivulla ei ole vielä ansoja.',
      checked: 'Tarkistettu {traps} ansa(a): {problems} ongelma(a).',
      noPending: 'Viivästettyjä ansoja ei odota.',
      overdue: 'Myöhässä (sandbox käynnistyi uudelleen)',
    },
    settings: {
      language: 'Kieli',
      announcer: 'Kuuluttajan nimi',
      indicator: 'Havaitun ansan merkintä',
      indicatorColour: 'Merkinnän väri (#rrggbb)',
      maxChainDepth: 'Pisin ansaketju',
      outcomeTimeout: 'Teeman tuloksen odotusaika sekunteina',
      diagnostics: 'Ongelmavaroitukset',
      restartDelayed: 'Viivästetyt ansat uudelleenkäynnistyksen jälkeen',
    },
    settingValues: {
      indicator: {
        circle: 'Ympyrä ja ping',
        ping: 'Vain ping',
        none: 'Ei mitään',
      },
      diagnostics: {
        gm: 'Kuiskaa GM:lle',
        off: 'Vain lokiin',
      },
      restartDelayed: {
        ask: 'Kysy GM:ltä',
        activate: 'Laukaise ne',
        drop: 'Hylkää ne',
      },
    },
    help: {
      menu: 'Näytä valikko.',
      trapmaker: 'Avaa TrapMaker valitulle merkille ja tee siitä ansa, jos se ei jo ole.',
      traps: 'Luettele tämän sivun ansat.',
      check:
        'Tarkista jokainen tämän sivun ansa puuttuvien viivojen, muotojen ja merkkien varalta.',
      activate:
        'Laukaise ansa nyt (--now ohittaa viiveen, --force laukaisee käytöstä poistetun ansan).',
      rearm:
        'Viritä ansa uudelleen: piilota sen paljastama ja kytke se takaisin päälle (--detection nollaa myös havaitsemisen, --no-scenery jättää lavastuksen ennalleen).',
      reset: 'Nollaa havaitseminen, jotta hahmot voivat havaita ansan uudelleen.',
      recreate: 'Luo uudelleen ansa, joka poistettiin laukeamisen jälkeen.',
      pending: 'Luettele yhä odottavat viivästetyt ansat.',
      settings: 'Näytä asetukset.',
      setSetting: 'Muuta asetusta.',
      lang: 'Vaihda kieli.',
      journal: 'Luo Ohje- ja Command Deck -monisteet uudelleen.',
      help: 'Näytä nämä komennot.',
      more: 'Moniste ”{help}” selittää jokaisen ansan asetuksen.',
    },
    deck: {
      menuTitle: 'Valikko',
      menuDesc: 'Valikko, ansaluettelo, sivun tarkistus, viivästetyt ansat, asetukset ja ohje.',
      selectedTitle: 'Valittu ansa',
      selectedDesc: 'Valitse ensin ansamerkki.',
      toolsTitle: 'Työkalut',
      toolsDesc: 'Luo nämä monisteet uudelleen kielen vaihtamisen jälkeen.',
      footer: 'Makro {macro} avaa TrapMakerin. Täysi opas: ”{help}”.',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Piilotetut ansat, laukaisimet ja passiivinen havaitseminen',
      footer: 'Painikkeet: ”{deck}”',
      overview: {
        heading: 'Yleiskatsaus',
        body: "It's a Trap! piilottaa ansoja, salaovia ja muita yllätyksiä GM-tasolle. Kun merkki liikkuu ansan laukaisimen läpi, ansa laukeaa: se pysäyttää merkin, näyttää viestin, toistaa ääniä ja tehosteita, muuttaa lavastusta ja antaa jokaisen uhrin ansateemalle hyökkäyksiä, pelastusheittoja ja vahinkoa varten. Merkkien liikkuessa teema antaa hahmojen myös havaita ansoja passiivisesti. Valitse merkki ja napsauta makroa {macro} määrittääksesi ansan.",
      },
      quickStart: {
        heading: 'Pika-aloitus',
        steps: [
          'Aseta merkki kartalle ansan kohdalle.',
          'Valitse se ja napsauta TrapMaker-makroa. Merkki siirtyy GM-tasolle ja saa hämähäkinseittimerkinnän.',
          'Määritä TrapMakerissa viesti, laukaisualue ja se, mitä laukeamisen yhteydessä tapahtuu.',
          'Testaa liikuttamalla merkkiä sen yli tai napsauta Laukaise.',
          'Napsauta Viritä uudelleen palauttaaksesi kaiken ja yrittääksesi uudelleen.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker on ansan asetuskortti. Jokaisen rivin painike kysyy uutta arvoa.',
          'Painikkeissa on ansan tunnus, joten kaksi GM:ää voi muokata kahta ansaa yhtä aikaa.',
          'Jokainen muutos tarkistetaan ennen tallennusta. Epäonnistunut muutos jättää vanhat asetukset voimaan ja kertoo syyn.',
          'Jos GM-muistiinpanot ovat vahingoittuneet, TrapMaker kertoo sen ja tarjoaa viimeisimpien toimineiden asetusten palauttamista.',
          'Älä muokkaa ansan GM-muistiinpanoja käsin: ne sisältävät sen asetukset.',
        ],
      },
      triggers: {
        heading: 'Laukaisimet',
        points: [
          'Tämä merkki (suorakulmio tai ympyrä): ansamerkin oma alue on laukaisin.',
          'Valitut viivat: valitse yksi tai useampi samalle sivulle piirretty viiva ja valitse sitten Valitut viivat. Merkki, joka ylittää minkä tahansa niistä, laukaisee ansan.',
          'Ei mitään: ansa ei koskaan laukea liikkeestä. Käytä tätä salaoville, jotka vain havaitaan.',
          'Pysäytä merkit: ansan keskelle, laukaisimen reunalle tai ei lainkaan. Viiveellinen ansa ei koskaan pysäytä merkkejä.',
          'Lentävät merkit (fluffy-wing-merkintä) ohitetaan, ellei Vaikuttaa lentäviin ole päällä.',
          'Viive: ansa laukeaa annettujen sekuntien jälkeen. Se on pois päältä odottaessaan, ja odotus säilyy sandboxin uudelleenkäynnistyksen yli.',
        ],
      },
      activation: {
        heading: 'Kun se laukeaa',
        points: [
          'Vaikutusalue: tämä merkki, annetun säteen räjähdys tai valitut muodot. Muotojen on oltava täytettyjä ja suljettuja, jotta niiden sisällä olevat merkit napataan.',
          'Ääni, erikoistehosteet, aluevaikutus, KABOOM, paljastukset, lavastus, ketjutetut ansat ja kertakomennot suoritetaan kerran laukeamista kohden, napattiinpa merkkejä kuinka monta tahansa.',
          'Jokainen napattu merkki annetaan teemalle, joka heittää sen hyökkäykset tai pelastusheitot ja näyttää tuloksen.',
          'Vain GM: viesti ja tulokset menevät vain GM:lle, ja näkyvät tehosteet ohitetaan.',
          'Poista jälkeenpäin: ansamerkki poistetaan, kun se on lauennut. Uudelleenviritys tarjoaa sen luomista uudelleen.',
        ],
      },
      targets: {
        heading: 'Toiminnot ja kohteet',
        points: [
          'TokenModilla ja API-komennoilla on kullakin kohde: jokainen uhri, kerran, laukaissut merkki, ansamerkki tai valitut merkit.',
          'Jokaiseen uhriin kohdistuvat komennot voivat odottaa tulosta: aina, vaikutuksen alainen, osuma, ohi, pelastus epäonnistui tai pelastus onnistui.',
          'Erota useat API-komennot merkinnällä ;; ja käytä alla olevia avainsanoja tunnuksille.',
        ],
      },
      scenery: {
        heading: 'Lavastus',
        points: [
          'Lavastustoiminnot muuttavat muita merkkejä ansan lauetessa: piilottavat ne, näyttävät ne kartta- tai merkkitasolla tai kääntävät ne toiselle puolelle.',
          'Esimerkiksi köysisilta kääntyy rikkinäiselle puolelleen. Lavastus muuttuu kerran, ei kerran uhria kohden.',
          'Merkitse toiminto ”perutaan uudelleenvirityksessä”, jotta merkki palautetaan, kun ansa viritetään uudelleen.',
          'Marketplace-kuvia käyttävät merkit eivät voi vaihtaa puolta. Lataa kuvat ensin kirjastoosi.',
        ],
      },
      detection: {
        heading: 'Havaitseminen ja paljastus',
        points: [
          'Merkkien liikkuessa teema heittää passiivisia etsintöjä ansoille, jotka ne näkevät etsintäetäisyyden sisällä. Seinät estävät näkyvyyden.',
          'Havaittu ansa saa ympyrän ja pingin, ja sen laukaisuviivat ja muodot näytetään.',
          'Paljastus siirtää ansan (tai sen kuvan) näkyvälle tasolle, kun se laukeaa tai havaitaan.',
          'Paljastuskuvaa käytettäessä kuva näytetään, ja ansamerkki pysyy piilossa ja viritettynä.',
          'Nollaa havaitseminen poistaa ympyrän, piilottaa sen, minkä havaitseminen näytti, ja antaa hahmojen havaita ansan uudelleen.',
        ],
      },
      rearm: {
        heading: 'Uudelleenviritys',
        points: [
          'Uudelleenviritys piilottaa jälleen sen, minkä ansa paljasti lauetessaan, ja siirtää sen takaisin GM-tasolle.',
          'Se kytkee takaisin päälle ansan, jonka Mod kytki pois viiveen ajaksi. Itse käytöstä poistamasi ansa pysyy poissa käytöstä.',
          'Lavastustoiminnot, joihin on merkitty ”perutaan uudelleenvirityksessä”, palauttavat merkkinsä.',
          'Viritä uudelleen ja nollaa havaitseminen tekee molemmat kerralla.',
        ],
      },
      chains: {
        heading: 'Ketjutetut ansat',
        points: [
          'Ketjutetut ansat laukeavat, kun tämä ansa laukeaa.',
          'Ketjussa jo laukeamassa oleva ansa ohitetaan, joten silmukat eivät voi jatkua loputtomiin.',
          'Asetus Pisin ansaketju pysäyttää hyvin pitkät ketjut.',
        ],
      },
      companions: {
        heading: 'Muut Modit',
        points: [
          'TokenMod: muuttaa merkkejä, joihin ansa kohdistuu (merkinnät, palkit, valo).',
          'TaskAutomation: käynnistää tehtävän kerran laukeamista kohden. Tehtävän on toimittava GM-palveluna. Sille annetaan ansa, laukaisija ja vaikutuksen alaiset merkit.',
          'Condition Tracker 1.3.0 tai uudempi: lisää tilan jokaiselle vaikutuksen alaiselle merkille.',
          'Locksmith: linkittää ansan lukittuun oveen tai ikkunaan. Tiirikointi, joka epäonnistuu vähintään marginaalin verran, laukaisee sen.',
          'ScriptCards: kutsuu skriptiä API-komennot-toiminnolla ja välittää tunnukset avainsanoilla.',
          'Combat Encounter Director 1.0.4 tai uudempi: paljastaa, piilottaa tai vahvistaa valitut merkit API-komennolla, kuten !ced reveal --ids TARGET_ID.',
          'Areas of Effect ja KABOOM: näytetään, kun ne on asennettu.',
        ],
      },
      themes: {
        heading: 'Ansateemat',
        points: [
          'Ansateema lisää pelijärjestelmän: hyökkäykset, pelastusheitot, vahingon ja passiiviset etsinnät.',
          'Asenna järjestelmäsi teema. Ilman teemaa oletusteema vain näyttää viestin.',
          'Teeman asetukset näkyvät TrapMakerissa kohdassa Teema.',
          "It's a Trap! 3:lle kirjoitetut teemat toimivat edelleen.",
        ],
      },
      keywords: {
        heading: 'Komentojen avainsanat',
        intro:
          'API-komennot voivat käyttää näitä avainsanoja. Ne korvataan ennen komennon lähettämistä.',
        colKeyword: 'Avainsana',
        colDesc: 'Korvataan tällä',
        rows: {
          TRAP_ID: 'Ansamerkin tunnus.',
          VICTIM_ID: 'Uhrin merkin tunnus.',
          VICTIM_CHAR_ID: 'Uhrin hahmon tunnus.',
          VICTIM_CHAR_NAME: 'Uhrin hahmon nimi.',
          TARGET_ID: 'Kohdemerkin tunnus (uhri, laukaissut merkki, ansa tai valittu merkki).',
          TRIGGER_ID: 'Ansan laukaisseen merkin tunnus.',
          ACTIVATION_ID: 'Tämän laukeamisen tunnus.',
          AFFECTED_IDS: 'Kaikkien vaikutuksen alaisten merkkien tunnukset pilkuilla erotettuina.',
          PAGE_ID: 'Ansan sivun tunnus.',
        },
      },
      commands: {
        heading: 'Komennot',
        intro:
          'Vain GM:t voivat käyttää näitä komentoja. Ansaan voi viitata sen merkin tunnuksella tai nimellä.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        intro: 'Muuta näitä asetuskortissa (!itsatrap settings).',
        colKey: 'Asetus',
        colDesc: 'Mitä se tekee',
        rows: {
          language: 'Chat-korttien ja monisteiden kieli.',
          announcer: 'Ansaviesteissä chatissa näytettävä nimi.',
          indicator: 'Miten havaittu ansa merkitään: ympyrä ja ping, vain ping tai ei mitenkään.',
          indicatorColour: 'Havaitun ansan ympyrän väri.',
          maxChainDepth: 'Enimmäismäärä ansoja, jotka ketju voi laukaista peräkkäin.',
          outcomeTimeout:
            'Montako sekuntia teeman tulosta odotetaan ennen siitä riippuvien toimintojen suorittamista.',
          diagnostics: 'Kuiskataanko ongelmat GM:lle vai kirjataanko ne vain lokiin.',
          restartDelayed:
            'Mitä tapahtuu viivästetyille ansoille, joiden aika tuli sandboxin ollessa alhaalla.',
        },
      },
      api: {
        heading: 'Mod-tekijöille',
        intro: 'Muut Modit voivat käyttää näitä ItsATrap-olion funktioita.',
        colFunction: 'Funktio',
        colDesc: 'Mitä se tekee',
        rows: {
          activate:
            'Laukaisee ansan. Valinnat: source, triggerToken, force, immediate, origin. Palauttaa laukeamisen tunnuksen.',
          on: 'Kuuntelee tapahtumia ”activated” tai ”outcome”. Palauttaa funktion, joka lopettaa kuuntelun.',
          rearm: 'Virittää ansan uudelleen. Valinnat: scenery, detection.',
          resetDetection: 'Antaa hahmojen havaita ansan uudelleen.',
          lockPickFailed:
            'Ilmoittaa epäonnistuneesta tiirikoinnista ({lockId, tokenId, total, dc}). Laukaisee linkitetyt ansat.',
          getTrapsOnPage: 'Palauttaa sivun viritetyt ansat.',
          registerTheme: 'Rekisteröi ansateeman.',
        },
        events: [
          'activated: lähetetään kerran laukeamista kohden; mukana laukeamisen tunnus, ansa, sivu, lähde, laukaissut merkki ja vaikutuksen alaiset merkit.',
          'outcome: lähetetään jokaiselle kohteelle, kun teema ilmoittaa tuloksen: hit, miss, saveFailed, savePassed, affected, unavailable tai error, vahingon ja sen tyyppien kera.',
          'Myös Modit voivat lähettää komennot !itsatrap activate, rearm ja reset.',
        ],
      },
      upgrading: {
        heading: 'Päivitys versiosta 3.x',
        points: [
          'Ansat säilyttävät asetuksensa: ne pysyvät GM-muistiinpanoissa, ja merkinnät cobweb, interdiction, fluffy-wing ja bleeding-eye tarkoittavat samaa kuin ennenkin.',
          'Ääni, tehosteet, TokenMod- ja API-komennot sekä ketjutetut ansat suoritetaan nyt kerran laukeamista kohden, ei kerran uhria kohden. VICTIM_ID:tä käyttäneet API-komennot suoritetaan yhä jokaiselle uhrille.',
          'TrapMaker-makro lähettää nyt komennon !itsatrap trapmaker. Vanhat makrot ja painikkeet toimivat edelleen.',
          'Version 3.x ansateemat toimivat edelleen.',
        ],
      },
      troubleshooting: {
        heading: 'Vianmääritys',
        points: [
          'ERROR: invalid TrapEffect JSON: GM-muistiinpanoja on muutettu käsin tai toisella Modilla. Avaa TrapMaker ja napsauta Palauta tai määritä ansa uudelleen.',
          'Mitään ei tapahdu, kun merkki liikkuu: tarkista, että ansa on GM-tasolla, sillä on hämähäkinseittimerkintä eikä se ole poissa käytöstä, ja että Token Collisions, Path Math ja Vector Math on asennettu.',
          'Valitut viivat tai muodot hylätään: niiden on oltava piirroksia samalla sivulla, ja muotojen on oltava täytettyjä ja suljettuja.',
          'Käytä komentoa !itsatrap check luetellaksesi sivun ongelmat.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Vaihda kieli komennolla !itsatrap lang ja tämän taulukon koodilla.',
        colLanguage: 'Kieli',
        colNative: 'Kielen oma nimi',
        colCode: 'Koodi',
      },
      credits: {
        heading: 'Tekijät',
        original: 'Kirjoittanut',
        jumpgate: 'Jumpgate-tuki:',
        maintainer: 'Version 4 tekijä:',
        support: 'Ilmoita ongelmista Roll20-foorumeilla tai GitHubissa.',
      },
    },
  };

  var localeFr = {
    titles: {
      ready: "It's a Trap! est prêt.",
      menu: "It's a Trap!",
      traps: 'Pièges sur cette page',
      check: 'Vérification des pièges',
      pending: 'Pièges différés',
      settings: "Réglages d’It's a Trap!",
      help: "Commandes d’It's a Trap!",
      trapMaker: 'TrapMaker : {name}',
      rearm: 'Réarmer',
    },
    messages: {
      readyHint:
        'Sélectionnez un jeton et cliquez sur la macro {macro} (ou tapez !itsatrap trapmaker) pour en faire un piège. Tapez !itsatrap pour le menu.',
      upgraded:
        'Mis à jour en {version}. Vos pièges gardent leurs réglages. Nouveautés : réarmement, réinitialisation de la détection, actions de décor, cibles pour TokenMod et les commandes API, et vérification des lignes de déclenchement et des formes.',
      missingDependencies:
        "It's a Trap! a besoin de ces Mods, qui ne sont pas installés : {mods}. Installez-les depuis la bibliothèque de Mods.",
      madeTrap:
        'Ce jeton est maintenant un piège. Il est passé sur le calque MJ et porte le marqueur toile d’araignée.',
      notSaved: 'Non enregistré.',
      savedWithWarnings: 'Enregistré, mais vérifiez ceci :',
      rearmed:
        '{trap} est réarmé. {moved} objet(s) révélé(s) et {scenery} jeton(s) de décor remis en place.',
      rearmEnabled: 'Le piège avait été désactivé pendant son délai. Il est réactivé.',
      detectionReset: '{trap} peut de nouveau être repéré.',
      stillDisabled:
        'Le piège est toujours désactivé. Décochez Désactivé dans TrapMaker pour l’armer.',
      trapDeleted:
        'Ce piège a été supprimé après s’être déclenché. Recréez-le à partir de la copie conservée lors de sa suppression.',
      recreated:
        '{trap} a été recréé. Les pièges en chaîne et les liens qui visaient l’ancien jeton doivent être redéfinis.',
      settingChanged: '{setting} vaut maintenant {value}.',
      settingsReset: 'Les réglages sont revenus à leurs valeurs par défaut.',
      journalRebuilt: 'Les documents « {help} » et « {deck} » ont été reconstruits.',
    },
    errors: {
      gmOnly: 'Seul un MJ peut utiliser cette commande.',
      selectToken: 'Sélectionnez d’abord un jeton.',
      trapNotFound: 'Il n’y a pas de piège « {trap} » sur cette page.',
      nothingToRestore: 'Aucun réglage antérieur à restaurer.',
      noPending: 'Ce piège différé s’est déjà déclenché ou a été abandonné.',
      badSetting: '« {value} » n’est pas une valeur valide pour {setting}.',
      unknownCommand: 'Commande inconnue « {command} ».',
      tryHelp: 'Tapez !itsatrap help pour la liste des commandes.',
      noTokensSelected: 'Aucun jeton n’est sélectionné.',
      recreate: {
        noCopy:
          'Aucune copie de ce piège n’a été conservée. Seuls les pièges supprimés après s’être déclenchés peuvent être recréés.',
        createFailed:
          'Roll20 n’a pas pu recréer le jeton. Son image vient peut-être de la boutique.',
      },
    },
    activation: {
      delayed: '{trap} se déclenche dans {seconds} seconde(s).',
      delayedBy: '{who} a déclenché {trap}. Il se déclenche dans {seconds} seconde(s).',
      failed: {
        notFound: 'Il n’y a pas de piège « {trap} ».',
        notATrap: '« {trap} » n’est pas un piège.',
        loop: '{trap} est déjà en train de se déclencher, la chaîne s’arrête donc là.',
        tooDeep: 'Trop de pièges dans la chaîne à {trap}, la chaîne s’arrête donc là.',
        disabled: '{trap} est désactivé. Décochez Désactivé dans TrapMaker, ou réarmez-le.',
      },
    },
    config: {
      badJson: 'Les réglages du piège dans ses notes MJ sont illisibles près de : {near}',
      notObject: 'Les notes MJ du piège ne contiennent pas de réglages de piège.',
      fixFirst:
        'Corrigez d’abord les réglages du piège : utilisez Restaurer, ou videz les notes MJ et reconfigurez-le.',
      themeBroke:
        'Le thème {theme} a rendu les réglages illisibles, la modification a donc été annulée.',
      badFields: 'Ces réglages ont des valeurs inutilisables : {fields}',
      notSaved: 'Impossible d’enregistrer {trap} : {fields}',
    },
    checks: {
      configFallback:
        'Les notes MJ sont illisibles ({detail}). Les derniers réglages valides sont utilisés.',
      configBroken:
        'Les notes MJ sont illisibles ({detail}) et aucun réglage antérieur n’est disponible.',
      badField: 'Le réglage « {field} » a une valeur inutilisable.',
      noTriggerLines:
        'La zone de déclenchement est réglée sur des lignes, mais aucune ligne n’est choisie.',
      triggerMissing: 'Une ligne de déclenchement ({id}) n’existe plus.',
      triggerOtherPage: 'Une ligne de déclenchement ({id}) est sur une autre page.',
      noAreaShapes:
        'La zone d’activation est réglée sur des formes, mais aucune forme n’est choisie.',
      areaMissing: 'Une forme d’activation ({id}) n’existe plus.',
      areaOtherPage: 'Une forme d’activation ({id}) est sur une autre page.',
      areaNotFilled:
        'Une forme d’activation ({id}) n’a pas de remplissage : seul son contour attrape les jetons.',
      areaNotClosed:
        'Une forme d’activation ({id}) n’est pas fermée : seul son contour attrape les jetons.',
      ignoreMissing: 'Un jeton ignoré ({id}) n’existe plus.',
      tokenMissing: 'Un jeton choisi pour les actions ({id}) n’existe plus.',
      artMissing: 'Un jeton d’illustration révélée ({id}) n’existe plus.',
      sceneryMissing: 'Un jeton de décor ({id}) n’existe plus.',
      chainMissing: 'Un piège en chaîne ({id}) n’existe plus.',
      delayStops:
        'Le piège a un délai : les jetons ne sont donc pas arrêtés quand ils le déclenchent.',
    },
    geometry: {
      notAPath:
        'Un objet de type {type} est sélectionné. Sélectionnez des lignes ou des formes tracées avec les outils de dessin.',
      otherPage: 'Un dessin sélectionné ({id}) est sur une autre page.',
      noLines: 'Sélectionnez une ou plusieurs lignes à utiliser comme déclencheur.',
      notFilled:
        'La forme {id} n’a pas de remplissage. Donnez-lui une couleur de remplissage pour attraper les jetons à l’intérieur.',
      notClosed:
        'La forme {id} n’est pas fermée. Fermez-la pour attraper les jetons à l’intérieur.',
      noShapes: 'Sélectionnez une ou plusieurs formes remplies à utiliser comme zone d’activation.',
    },
    problems: {
      notANumber: '« {value} » n’est pas un nombre.',
      badChoice: '« {value} » ne fait pas partie des choix.',
      badVector: '« {value} » n’est pas un vecteur. Utilisez [x y] ou [x,y] en cases.',
      selectTokens: 'Sélectionnez d’abord les jetons, puis cliquez sur le bouton.',
      selectTraps: 'Sélectionnez d’abord les autres jetons de piège, puis cliquez sur le bouton.',
      selectLocks:
        'Sélectionnez d’abord les portes ou fenêtres verrouillées, puis cliquez sur le bouton.',
      whenNeedsTargets:
        'Seules les actions sur les victimes peuvent dépendre du résultat. Celle-ci s’exécute à chaque fois.',
      unknownProperty: 'Réglage de piège inconnu « {prop} ».',
      badDice: '« {value} » n’est pas une expression de dés que Roll20 sait lancer.',
    },
    diagnostics: {
      actionFailed: '{trap} : l’action {action} a échoué : {error}',
      areaMissing: '{trap} : la forme d’activation {id} n’existe plus.',
      triggerMissing: '{trap} : la ligne de déclenchement {id} n’existe plus.',
      artMissing: '{trap} : l’illustration révélée {id} n’existe plus.',
      commandFailed: 'La commande « {command} » a échoué : {error}',
      companionFailed: '{mod} a échoué : {error}',
      companionMissing: '{mod} n’est pas installé : cette partie du piège a été ignorée.',
      conditionNoApi:
        '{mod} est installé mais ne peut pas encore recevoir d’états d’autres Mods : l’état n’a pas été appliqué.',
      configBroken:
        '{trap} : les réglages du piège sont illisibles ({detail}). Ouvrez TrapMaker pour les corriger.',
      configFallback:
        '{trap} : les réglages du piège sont illisibles ({detail}). Les derniers réglages valides ont été utilisés.',
      delayedGone: 'Un piège différé ({id}) a été supprimé avant de se déclencher.',
      error: 'Une erreur s’est produite : {error}',
      fxFailed: 'L’effet spécial « {fx} » n’a pas pu être joué : {error}',
      indicatorFailed: 'Impossible de dessiner le cercle du piège repéré : {error}',
      listenerFailed: 'Un Mod qui écoute « {event} » a échoué : {error}',
      loop: '{trap} est déjà en train de se déclencher, la chaîne s’arrête donc là.',
      tooDeep: 'La chaîne à {trap} compte {depth} pièges, elle s’arrête donc là.',
      marketplaceImage:
        '{name} utilise une image de la boutique : sa face ne peut pas être changée.',
      noSide: '{name} n’a pas de face {side} (il en a {count}).',
      outcomeError: '{trap} : le thème a signalé une erreur : {error}',
      sceneryMissing: '{trap} : le jeton de décor {id} n’existe plus.',
      soundMissing: 'Aucune piste du jukebox ne s’appelle « {sound} ».',
      taskRefused:
        'TaskAutomation n’a pas lancé la tâche « {task} » pour {trap}. Vérifiez que la tâche existe et peut être lancée par des Mods.',
      themeFailed: 'Le thème de piège {theme} a échoué : {error}',
    },
    state: {
      armed: 'Armé',
      disabled: 'Désactivé',
      revealed: 'Révélé',
      noticed: 'Repéré',
      waiting: 'En attente de son délai',
    },
    sections: {
      core: 'Piège',
      trigger: 'Déclencheur',
      activation: 'Au déclenchement',
      detection: 'Détection et révélation',
      actions: 'Actions',
      scenery: 'Décor',
      companions: 'Autres Mods',
      theme: 'Thème : {theme}',
    },
    hints: {
      trigger:
        'Pour utiliser des lignes comme déclencheur, sélectionnez-les puis choisissez « Lignes sélectionnées ».',
      area: 'Pour utiliser des formes comme zone, sélectionnez des formes remplies et fermées puis choisissez « Formes sélectionnées ».',
      tokensTarget:
        'Pour la cible « jetons choisis », sélectionnez les jetons avant de cliquer sur le bouton.',
      scenery:
        'Sélectionnez les jetons de décor, puis cliquez sur Masquer, Afficher ou Face. Le décor change une fois par activation.',
    },
    props: {
      name: 'Nom',
      type: 'Type',
      message: 'Message',
      disabled: 'Désactivé',
      gmOnly: 'MJ seulement',
      notes: 'Notes secrètes',
      triggerPaths: 'Zone de déclenchement',
      stopAt: 'Arrêt des jetons',
      ignores: 'Jetons ignorés',
      flying: 'Touche les volants',
      delay: 'Délai',
      effectShape: 'Zone d’activation',
      effectDistance: 'Rayon de l’explosion',
      fx: 'Effets spéciaux',
      sound: 'Son',
      triggers: 'Pièges en chaîne',
      destroyable: 'Supprimer ensuite',
      searchDist: 'Distance de fouille',
      detectMessage: 'Message de repérage',
      revealOpts: 'Révélation',
      revealArt: 'Illustration révélée',
      tokenMod: 'TokenMod',
      api: 'Commandes API',
      task: 'Tâche',
      condition: 'État',
      locks: 'Serrures liées',
      areaOfEffect: 'Zone d’effet',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nom du piège',
      type: 'Type de piège (piège ou danger ou ennemi caché)',
      message: 'Message affiché au déclenchement',
      disabled: 'Désactivé ?',
      gmOnly: 'Afficher seulement au MJ ?',
      notes: 'Notes secrètes pour le MJ',
      triggerPaths: 'Zone de déclenchement',
      stopAt: 'Où s’arrêtent les jetons',
      ignores: 'Jetons ignorés',
      flying: 'Touche les jetons volants ?',
      delay: 'Délai en secondes (vide pour aucun)',
      effectShape: 'Zone d’activation',
      effectDistance: 'Rayon de l’explosion',
      fxName: 'Nom de l’effet spécial (vide pour aucun)',
      fxOffset: 'Décalage de départ de l’effet [x y] en cases (facultatif)',
      fxDirection: 'Direction de l’effet [x y] en cases (facultatif)',
      sound: 'Piste du jukebox',
      triggers: 'Pièges en chaîne',
      destroyable: 'Supprimer le piège après son déclenchement ?',
      searchDist: 'Distance de fouille passive (vide pour illimitée)',
      detectMessage: 'Message quand un personnage le repère',
      revealActivate: 'Révéler au déclenchement ?',
      revealDetect: 'Révéler une fois repéré ?',
      revealLayer: 'Révéler sur quel calque ?',
      revealArt: 'Illustration affichée à la révélation',
      tokenMod: 'Arguments TokenMod (vide pour aucun)',
      target: 'L’exécuter sur',
      when: 'L’exécuter quand',
      api: 'Commandes API (séparées par ;;)',
      sceneryReset: 'Annuler au réarmement du piège ?',
      side: 'Numéro de face',
      task: 'Tâche TaskAutomation (vide pour aucune)',
      conditionName: 'État (vide pour aucun)',
      conditionRounds: 'Rounds (vide jusqu’au retrait)',
      locks: 'Serrures liées',
      lockMargin: 'Se déclenche si le crochetage échoue d’au moins (0 pour tout échec)',
      aoeName: 'Zone d’effet',
      aoeDirection: 'Direction [x y] en cases (facultatif)',
      kaboomPower: 'Puissance KABOOM',
      kaboomRadius: 'Rayon KABOOM',
      kaboomType: 'Type KABOOM (facultatif)',
      kaboomScatter: 'Dispersion ?',
      confirmReset: 'Remettre tous les réglages à leur valeur par défaut ?',
    },
    choices: {
      yes: 'Oui',
      no: 'Non',
      selfRectangle: 'Ce jeton (rectangle)',
      selfCircle: 'Ce jeton (cercle)',
      selectedLines: 'Lignes sélectionnées',
      none: 'Aucun',
      selectedTokens: 'Jetons sélectionnés',
      selectedTraps: 'Pièges sélectionnés',
      selectedLocks: 'Portes et fenêtres sélectionnées',
      self: 'Ce jeton',
      burst: 'Explosion',
      selectedShapes: 'Formes sélectionnées',
    },
    values: {
      none: 'Aucun',
      lines: '{count} ligne(s)',
      selfRectangle: 'Ce jeton (rectangle)',
      selfCircle: 'Ce jeton (cercle)',
      stop: {
        center: 'Au centre',
        edge: 'Au bord',
        none: 'Ne pas arrêter',
      },
      tokens: '{count} jeton(s)',
      seconds: '{n} s',
      area: {
        self: 'Ce jeton',
        burst: 'Explosion',
      },
      shapes: '{count} forme(s)',
      traps: '{count} piège(s)',
      reveal: 'Au déclenchement : {activate} • Une fois repéré : {detect} • Calque : {layer}',
      artLinked: '{count} jeton(s) d’illustration',
      noArt: 'Le jeton du piège lui-même',
      rounds: '{n} round(s)',
      untilRemoved: 'Jusqu’au retrait',
      lock: 'échec de {margin}+',
    },
    layers: {
      map: 'Carte',
      objects: 'Jetons',
    },
    targets: {
      victims: 'Chaque victime',
      once: 'Une fois',
      trigger: 'Le jeton qui l’a déclenché',
      trap: 'Le jeton du piège',
      tokens: 'Jetons choisis',
    },
    when: {
      always: 'Toujours',
      affected: 'Affecté',
      hit: 'Touché',
      miss: 'Raté',
      saveFailed: 'Sauvegarde ratée',
      savePassed: 'Sauvegarde réussie',
    },
    scenery: {
      hide: 'Masquer {count} jeton(s)',
      reveal: 'Afficher {count} jeton(s) sur {layer}',
      side: 'Tourner {count} jeton(s) sur la face {side}',
      resets: 'annulé au réarmement',
    },
    buttons: {
      activate: 'Activer',
      rearm: 'Réarmer',
      resetDetection: 'Réinitialiser la détection',
      refresh: 'Actualiser',
      menu: 'Menu',
      restoreSettings: 'Restaurer les derniers réglages valides',
      remove: 'Retirer',
      sceneryHide: 'Masquer',
      sceneryReveal: 'Afficher',
      scenerySide: 'Face',
      trapMaker: 'TrapMaker',
      traps: 'Pièges',
      checkPage: 'Vérifier la page',
      pending: 'Différés',
      settings: 'Réglages',
      help: 'Aide',
      edit: 'Modifier',
      fire: 'Déclencher maintenant',
      drop: 'Abandonner',
      change: 'Changer',
      resetSettings: 'Réinitialiser les réglages',
      recreate: 'Recréer',
      rearmAll: 'Réarmer et réinitialiser la détection',
      rebuild: 'Reconstruire les documents',
    },
    menu: {
      page: 'Cette page',
      traps: 'Pièges',
      armed: 'Armés',
      noticed: 'Repérés',
      pending: 'Différés',
      theme: 'Thème',
      companions: 'Autres Mods',
      hint: 'Sélectionnez un jeton et cliquez sur {macro} pour créer un piège.',
      noTraps: 'Aucun piège sur cette page pour l’instant.',
      checked: '{traps} piège(s) vérifié(s) : {problems} problème(s).',
      noPending: 'Aucun piège différé en attente.',
      overdue: 'En retard (la sandbox a redémarré)',
    },
    settings: {
      language: 'Langue',
      announcer: 'Nom de l’annonceur',
      indicator: 'Marqueur de piège repéré',
      indicatorColour: 'Couleur du marqueur (#rrggbb)',
      maxChainDepth: 'Plus longue chaîne de pièges',
      outcomeTimeout: 'Secondes d’attente du résultat du thème',
      diagnostics: 'Alertes de problèmes',
      restartDelayed: 'Pièges différés après un redémarrage',
    },
    settingValues: {
      indicator: {
        circle: 'Cercle et signal',
        ping: 'Signal seul',
        none: 'Aucun',
      },
      diagnostics: {
        gm: 'Chuchoter au MJ',
        off: 'Journal seulement',
      },
      restartDelayed: {
        ask: 'Demander au MJ',
        activate: 'Les déclencher',
        drop: 'Les abandonner',
      },
    },
    help: {
      menu: 'Afficher le menu.',
      trapmaker:
        'Ouvrir TrapMaker sur le jeton sélectionné, en le transformant en piège si besoin.',
      traps: 'Lister les pièges de cette page.',
      check: 'Vérifier tous les pièges de cette page (lignes, formes et jetons manquants).',
      activate:
        'Déclencher un piège maintenant (--now ignore son délai, --force déclenche un piège désactivé).',
      rearm:
        'Réarmer un piège : masquer ce qu’il a révélé et le réactiver (--detection réinitialise aussi la détection, --no-scenery laisse le décor tel quel).',
      reset:
        'Réinitialiser la détection, pour que les personnages puissent de nouveau repérer le piège.',
      recreate: 'Recréer un piège supprimé après s’être déclenché.',
      pending: 'Lister les pièges différés encore en attente.',
      settings: 'Afficher les réglages.',
      setSetting: 'Modifier un réglage.',
      lang: 'Changer de langue.',
      journal: 'Reconstruire les documents d’aide et de Command Deck.',
      help: 'Afficher ces commandes.',
      more: 'Le document « {help} » explique chaque réglage de piège.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc:
        'Menu, liste des pièges, vérification de la page, pièges différés, réglages et aide.',
      selectedTitle: 'Piège sélectionné',
      selectedDesc: 'Sélectionnez d’abord un jeton de piège.',
      toolsTitle: 'Outils',
      toolsDesc: 'Reconstruisez ces documents après avoir changé de langue.',
      footer: 'La macro {macro} ouvre TrapMaker. Guide complet : « {help} ».',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Pièges cachés, déclencheurs et détection passive',
      footer: 'Boutons : « {deck} »',
      overview: {
        heading: 'Présentation',
        body: "It's a Trap! cache des pièges, des portes secrètes et d’autres surprises sur le calque MJ. Quand un jeton traverse le déclencheur d’un piège, celui-ci se déclenche : il arrête le jeton, affiche un message, joue des sons et des effets, modifie le décor et confie chaque victime au thème de piège pour les attaques, sauvegardes et dégâts. Pendant que les jetons se déplacent, le thème permet aussi aux personnages de repérer passivement les pièges. Sélectionnez un jeton et cliquez sur la macro {macro} pour en créer un.",
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Placez un jeton sur la carte à l’endroit du piège.',
          'Sélectionnez-le et cliquez sur la macro TrapMaker. Il passe sur le calque MJ et reçoit le marqueur toile d’araignée.',
          'Dans TrapMaker, définissez le message, la zone de déclenchement et ce qui se passe au déclenchement.',
          'Déplacez un jeton dessus pour le tester, ou cliquez sur Activer.',
          'Cliquez sur Réarmer pour tout remettre en place et réessayer.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker est la fiche de réglages du piège. Le bouton de chaque ligne demande la nouvelle valeur.',
          'Les boutons portent l’ID du piège : deux MJ peuvent donc modifier deux pièges en même temps.',
          'Chaque modification est vérifiée avant d’être enregistrée. Une modification refusée laisse les anciens réglages en place et explique pourquoi.',
          'Si les notes MJ sont endommagées, TrapMaker le signale et propose de restaurer les derniers réglages valides.',
          'Ne modifiez pas les notes MJ d’un piège à la main : elles contiennent ses réglages.',
        ],
      },
      triggers: {
        heading: 'Déclencheurs',
        points: [
          'Ce jeton (rectangle ou cercle) : la zone du jeton du piège sert de déclencheur.',
          'Lignes sélectionnées : sélectionnez une ou plusieurs lignes dessinées sur la même page, puis choisissez Lignes sélectionnées. Un jeton qui franchit l’une d’elles déclenche le piège.',
          'Aucun : le piège ne se déclenche jamais par déplacement. Utile pour les portes secrètes qu’on ne fait que repérer.',
          'Arrêt des jetons : au centre du piège, au bord du déclencheur, ou pas du tout. Un piège avec un délai n’arrête jamais les jetons.',
          'Les jetons volants (marqueur fluffy-wing) sont ignorés sauf si Touche les volants est activé.',
          'Délai : le piège se déclenche après le nombre de secondes indiqué. Il est désactivé pendant l’attente, et l’attente survit à un redémarrage de la sandbox.',
        ],
      },
      activation: {
        heading: 'Au déclenchement',
        points: [
          'Zone d’activation : ce jeton, une explosion du rayon indiqué, ou des formes sélectionnées. Les formes doivent être remplies et fermées pour attraper les jetons à l’intérieur.',
          'Son, effets spéciaux, zone d’effet, KABOOM, révélations, décor, pièges en chaîne et commandes uniques s’exécutent une fois par activation, quel que soit le nombre de jetons attrapés.',
          'Chaque jeton attrapé est transmis au thème, qui lance ses attaques ou sauvegardes et affiche le résultat.',
          'MJ seulement : le message et les résultats ne vont qu’au MJ, et les effets visibles sont ignorés.',
          'Supprimer ensuite : le jeton du piège est supprimé une fois déclenché. Réarmer propose de le recréer.',
        ],
      },
      targets: {
        heading: 'Actions et cibles',
        points: [
          'TokenMod et les commandes API ont chacun une cible : chaque victime, une fois, le jeton qui l’a déclenché, le jeton du piège, ou des jetons choisis.',
          'Les commandes sur chaque victime peuvent dépendre du résultat : toujours, affecté, touché, raté, sauvegarde ratée ou sauvegarde réussie.',
          'Séparez plusieurs commandes API par ;; et utilisez les mots-clés ci-dessous pour les ID.',
        ],
      },
      scenery: {
        heading: 'Décor',
        points: [
          'Les actions de décor modifient d’autres jetons quand le piège se déclenche : les masquer, les afficher sur le calque carte ou jetons, ou les tourner sur une autre face.',
          'Un pont de corde, par exemple, passe sur sa face brisée. Le décor change une fois, pas une fois par victime.',
          'Marquez une action « annulé au réarmement » pour remettre le jeton en place au réarmement du piège.',
          'Les jetons avec une image de la boutique ne peuvent pas changer de face. Téléversez d’abord les images dans votre bibliothèque.',
        ],
      },
      detection: {
        heading: 'Détection et révélation',
        points: [
          'Pendant que les jetons se déplacent, le thème lance des fouilles passives pour les pièges qu’ils voient dans la distance de fouille. Les murs bloquent la vue.',
          'Un piège repéré reçoit un cercle et un signal, et ses lignes de déclenchement et formes sont affichées.',
          'La révélation déplace le piège (ou son illustration) sur un calque visible quand il se déclenche ou est repéré.',
          'Avec une illustration révélée, c’est l’illustration qui apparaît : le jeton du piège reste caché et armé.',
          'Réinitialiser la détection retire le cercle, masque ce que la détection a affiché et permet aux personnages de repérer de nouveau le piège.',
        ],
      },
      rearm: {
        heading: 'Réarmer',
        points: [
          'Réarmer masque de nouveau ce que le piège a révélé en se déclenchant et le remet sur le calque MJ.',
          'Il réactive un piège que le Mod avait désactivé pour son délai. Un piège que vous avez désactivé reste désactivé.',
          'Les actions de décor marquées « annulé au réarmement » remettent leurs jetons en place.',
          'Réarmer et réinitialiser la détection fait les deux à la fois.',
        ],
      },
      chains: {
        heading: 'Pièges en chaîne',
        points: [
          'Les pièges en chaîne se déclenchent en même temps que ce piège.',
          'Un piège déjà en train de se déclencher dans la chaîne est ignoré : les boucles ne peuvent pas tourner indéfiniment.',
          'Le réglage Plus longue chaîne de pièges arrête les chaînes trop longues.',
        ],
      },
      companions: {
        heading: 'Autres Mods',
        points: [
          'TokenMod : modifie les jetons ciblés par le piège (marqueurs, barres, lumière).',
          'TaskAutomation : lance une tâche une fois par activation. La tâche doit s’exécuter comme service MJ. Le piège, le déclencheur et les jetons affectés lui sont transmis.',
          'Condition Tracker 1.3.0 ou ultérieur : ajoute un état à chaque jeton affecté.',
          'Locksmith : lie un piège à une porte ou une fenêtre verrouillée. Un crochetage raté d’au moins la marge le déclenche.',
          'ScriptCards : appelez un script avec l’action Commandes API et transmettez les ID avec les mots-clés.',
          'Combat Encounter Director 1.0.4 ou ultérieur : révèle, cache ou renforce les jetons choisis avec une commande API comme !ced reveal --ids TARGET_ID.',
          'Areas of Effect et KABOOM : affichés quand ils sont installés.',
        ],
      },
      themes: {
        heading: 'Thèmes de piège',
        points: [
          'Un thème de piège ajoute un système de jeu : attaques, sauvegardes, dégâts et fouilles passives.',
          'Installez le thème de votre système. Sans thème, le thème par défaut affiche seulement le message.',
          'Les réglages du thème apparaissent dans TrapMaker sous Thème.',
          "Les thèmes écrits pour It's a Trap! 3 fonctionnent toujours.",
        ],
      },
      keywords: {
        heading: 'Mots-clés des commandes',
        intro:
          'Les commandes API peuvent utiliser ces mots-clés. Ils sont remplacés avant l’envoi de la commande.',
        colKeyword: 'Mot-clé',
        colDesc: 'Remplacé par',
        rows: {
          TRAP_ID: 'L’ID du jeton du piège.',
          VICTIM_ID: 'L’ID du jeton de la victime.',
          VICTIM_CHAR_ID: 'L’ID du personnage de la victime.',
          VICTIM_CHAR_NAME: 'Le nom du personnage de la victime.',
          TARGET_ID:
            'L’ID du jeton cible (la victime, le jeton qui a déclenché le piège, le piège ou un jeton choisi).',
          TRIGGER_ID: 'L’ID du jeton qui a déclenché le piège.',
          ACTIVATION_ID: 'L’ID de cette activation.',
          AFFECTED_IDS: 'Les ID de tous les jetons affectés, séparés par des virgules.',
          PAGE_ID: 'L’ID de la page du piège.',
        },
      },
      commands: {
        heading: 'Commandes',
        intro:
          'Seuls les MJ peuvent utiliser ces commandes. Un piège peut être désigné par l’ID de son jeton ou par son nom.',
        colCommand: 'Commande',
        colDesc: 'Effet',
      },
      settings: {
        heading: 'Réglages',
        intro: 'Modifiez-les dans la fiche des réglages (!itsatrap settings).',
        colKey: 'Réglage',
        colDesc: 'Effet',
        rows: {
          language: 'Langue des cartes de discussion et des documents.',
          announcer: 'Nom affiché sur les messages de piège dans la discussion.',
          indicator:
            'Comment un piège repéré est signalé : cercle et signal, signal seul, ou rien.',
          indicatorColour: 'Couleur du cercle de piège repéré.',
          maxChainDepth: 'Nombre maximal de pièges qu’une chaîne peut déclencher à la suite.',
          outcomeTimeout:
            'Secondes d’attente du résultat d’un thème avant d’exécuter les actions qui en dépendent.',
          diagnostics:
            'Si les problèmes sont chuchotés au MJ ou seulement consignés dans le journal.',
          restartDelayed:
            'Ce que deviennent les pièges différés qui devaient se déclencher pendant l’arrêt de la sandbox.',
        },
      },
      api: {
        heading: 'Pour les auteurs de Mods',
        intro: 'Les autres Mods peuvent utiliser ces fonctions de l’objet ItsATrap.',
        colFunction: 'Fonction',
        colDesc: 'Effet',
        rows: {
          activate:
            'Déclenche un piège. Options : source, triggerToken, force, immediate, origin. Renvoie l’ID de l’activation.',
          on: 'Écoute les événements « activated » ou « outcome ». Renvoie une fonction qui arrête l’écoute.',
          rearm: 'Réarme un piège. Options : scenery, detection.',
          resetDetection: 'Permet aux personnages de repérer de nouveau le piège.',
          lockPickFailed:
            'Signale un crochetage raté ({lockId, tokenId, total, dc}). Déclenche les pièges liés.',
          getTrapsOnPage: 'Renvoie les pièges armés d’une page.',
          registerTheme: 'Enregistre un thème de piège.',
        },
        events: [
          'activated : envoyé une fois par activation, avec l’ID de l’activation, le piège, la page, la source, le jeton qui l’a déclenché et les jetons affectés.',
          'outcome : envoyé pour chaque cible quand le thème signale un résultat : hit, miss, saveFailed, savePassed, affected, unavailable ou error, avec les dégâts et leurs types.',
          '!itsatrap activate, rearm et reset peuvent aussi être envoyés par des Mods.',
        ],
      },
      upgrading: {
        heading: 'Mise à jour depuis la 3.x',
        points: [
          'Les pièges gardent leurs réglages : ils restent dans les notes MJ, et les marqueurs cobweb, interdiction, fluffy-wing et bleeding-eye gardent leur sens.',
          'Sons, effets, TokenMod, commandes API et pièges en chaîne s’exécutent désormais une fois par activation, et non une fois par victime. Les commandes API qui utilisaient VICTIM_ID s’exécutent toujours pour chaque victime.',
          'La macro TrapMaker envoie désormais !itsatrap trapmaker. Les anciennes macros et anciens boutons fonctionnent toujours.',
          'Les thèmes de piège pour la 3.x fonctionnent toujours.',
        ],
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          'ERROR: invalid TrapEffect JSON : les notes MJ ont été modifiées à la main ou par un autre Mod. Ouvrez TrapMaker et cliquez sur Restaurer, ou reconfigurez le piège.',
          'Rien ne se passe quand un jeton se déplace : vérifiez que le piège est sur le calque MJ, porte le marqueur toile d’araignée et n’est pas désactivé, et que Token Collisions, Path Math et Vector Math sont installés.',
          'Des lignes ou formes sélectionnées sont refusées : ce doivent être des dessins sur la même page, et les formes doivent être remplies et fermées.',
          'Utilisez !itsatrap check pour lister les problèmes de la page.',
        ],
      },
      languages: {
        heading: 'Langues',
        body: 'Changez de langue avec !itsatrap lang suivi d’un code de ce tableau.',
        colLanguage: 'Langue',
        colNative: 'Nom natif',
        colCode: 'Code',
      },
      credits: {
        heading: 'Crédits',
        original: 'Écrit par',
        jumpgate: 'Prise en charge de Jumpgate par',
        maintainer: 'Version 4 par',
        support: 'Signalez les problèmes sur les forums Roll20 ou sur GitHub.',
      },
    },
  };

  var localeDe = {
    titles: {
      ready: "It's a Trap! ist bereit.",
      menu: "It's a Trap!",
      traps: 'Fallen auf dieser Seite',
      check: 'Fallenprüfung',
      pending: 'Verzögerte Fallen',
      settings: "It's a Trap! – Einstellungen",
      help: "It's a Trap! – Befehle",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Neu scharf machen',
    },
    messages: {
      readyHint:
        'Wähle einen Token aus und klicke auf das Makro {macro} (oder tippe !itsatrap trapmaker), um ihn zur Falle zu machen. Tippe !itsatrap für das Menü.',
      upgraded:
        'Auf {version} aktualisiert. Deine Fallen behalten ihre Einstellungen. Neu: neu scharf machen, Entdeckung zurücksetzen, Kulissen-Aktionen, Ziele für TokenMod- und API-Befehle sowie Prüfungen für Auslöselinien und Formen.',
      missingDependencies:
        "It's a Trap! braucht diese Mods, die nicht installiert sind: {mods}. Installiere sie aus der Mod-Bibliothek.",
      madeTrap:
        'Dieser Token ist jetzt eine Falle. Er liegt nun auf der GM-Ebene und hat die Spinnweben-Markierung.',
      notSaved: 'Nicht gespeichert.',
      savedWithWarnings: 'Gespeichert, aber prüfe Folgendes:',
      rearmed:
        '{trap} ist wieder scharf. {moved} aufgedeckte(s) Objekt(e) und {scenery} Kulissen-Token zurückgesetzt.',
      rearmEnabled:
        'Die Falle war abgeschaltet, während sie auf ihre Verzögerung wartete. Sie ist wieder eingeschaltet.',
      detectionReset: '{trap} kann wieder entdeckt werden.',
      stillDisabled:
        'Die Falle ist noch deaktiviert. Schalte „Deaktiviert“ im TrapMaker aus, um sie scharf zu machen.',
      trapDeleted:
        'Diese Falle wurde gelöscht, nachdem sie ausgelöst hat. Erstelle sie aus der beim Löschen aufbewahrten Kopie neu.',
      recreated:
        '{trap} wurde neu erstellt. Verkettete Fallen und Verknüpfungen, die den alten Token nannten, müssen neu gesetzt werden.',
      settingChanged: '{setting} ist jetzt {value}.',
      settingsReset: 'Die Einstellungen sind wieder auf ihren Standardwerten.',
      journalRebuilt: 'Die Handouts „{help}“ und „{deck}“ wurden neu erstellt.',
    },
    errors: {
      gmOnly: 'Nur ein GM kann diesen Befehl verwenden.',
      selectToken: 'Wähle zuerst einen Token aus.',
      trapNotFound: 'Auf dieser Seite gibt es keine Falle „{trap}“.',
      nothingToRestore:
        'Es gibt keine früheren Einstellungen, die wiederhergestellt werden können.',
      noPending: 'Diese verzögerte Falle hat bereits ausgelöst oder wurde verworfen.',
      badSetting: '„{value}“ ist kein gültiger Wert für {setting}.',
      unknownCommand: 'Unbekannter Befehl „{command}“.',
      tryHelp: 'Tippe !itsatrap help für die Befehle.',
      noTokensSelected: 'Es sind keine Token ausgewählt.',
      recreate: {
        noCopy:
          'Von dieser Falle wurde keine Kopie aufbewahrt. Nur Fallen, die nach dem Auslösen gelöscht wurden, können neu erstellt werden.',
        createFailed:
          'Roll20 konnte den Token nicht neu erstellen. Sein Bild stammt vielleicht aus dem Marketplace.',
      },
    },
    activation: {
      delayed: '{trap} löst in {seconds} Sekunde(n) aus.',
      delayedBy: '{who} hat {trap} ausgelöst. Sie geht in {seconds} Sekunde(n) los.',
      failed: {
        notFound: 'Es gibt keine Falle „{trap}“.',
        notATrap: '„{trap}“ ist keine Falle.',
        loop: '{trap} löst bereits aus, daher stoppte die Kette dort.',
        tooDeep: 'Zu viele Fallen in der Kette bei {trap}, daher stoppte die Kette dort.',
        disabled:
          '{trap} ist deaktiviert. Schalte „Deaktiviert“ im TrapMaker aus oder mache sie neu scharf.',
      },
    },
    config: {
      badJson:
        'Die Einstellungen der Falle in ihren GM-Notizen konnten nicht gelesen werden, nahe: {near}',
      notObject: 'Die GM-Notizen der Falle enthalten keine Falleneinstellungen.',
      fixFirst:
        'Korrigiere zuerst die Einstellungen der Falle: Verwende „Wiederherstellen“ oder leere die GM-Notizen und richte sie neu ein.',
      themeBroke:
        'Das Thema {theme} hat die Einstellungen unlesbar gemacht, daher wurde die Änderung rückgängig gemacht.',
      badFields: 'Diese Einstellungen haben unbrauchbare Werte: {fields}',
      notSaved: '{trap} konnte nicht gespeichert werden: {fields}',
    },
    checks: {
      configFallback:
        'Die GM-Notizen können nicht gelesen werden ({detail}). Die letzten funktionierenden Einstellungen werden verwendet.',
      configBroken:
        'Die GM-Notizen können nicht gelesen werden ({detail}), und es gibt keine früheren Einstellungen.',
      badField: 'Die Einstellung „{field}“ hat einen unbrauchbaren Wert.',
      noTriggerLines: 'Der Auslösebereich ist auf Linien gesetzt, aber keine Linien sind gewählt.',
      triggerMissing: 'Eine Auslöselinie ({id}) existiert nicht mehr.',
      triggerOtherPage: 'Eine Auslöselinie ({id}) liegt auf einer anderen Seite.',
      noAreaShapes: 'Der Wirkungsbereich ist auf Formen gesetzt, aber keine Formen sind gewählt.',
      areaMissing: 'Eine Wirkungsform ({id}) existiert nicht mehr.',
      areaOtherPage: 'Eine Wirkungsform ({id}) liegt auf einer anderen Seite.',
      areaNotFilled:
        'Eine Wirkungsform ({id}) hat keine Füllung, daher erfasst nur ihr Umriss Token.',
      areaNotClosed:
        'Eine Wirkungsform ({id}) ist nicht geschlossen, daher erfasst nur ihr Umriss Token.',
      ignoreMissing: 'Ein ignorierter Token ({id}) existiert nicht mehr.',
      tokenMissing: 'Ein für Aktionen gewählter Token ({id}) existiert nicht mehr.',
      artMissing: 'Ein Token mit Aufdeckungsbild ({id}) existiert nicht mehr.',
      sceneryMissing: 'Ein Kulissen-Token ({id}) existiert nicht mehr.',
      chainMissing: 'Eine verkettete Falle ({id}) existiert nicht mehr.',
      delayStops:
        'Die Falle hat eine Verzögerung, daher werden Token beim Auslösen nicht angehalten.',
    },
    geometry: {
      notAPath:
        'Ausgewählt ist: {type}. Wähle Linien oder Formen, die mit den Zeichenwerkzeugen gezeichnet wurden.',
      otherPage: 'Eine ausgewählte Zeichnung ({id}) liegt auf einer anderen Seite.',
      noLines: 'Wähle eine oder mehrere Linien als Auslöser aus.',
      notFilled:
        'Die Form {id} hat keine Füllung. Gib ihr eine Füllfarbe, damit Token darin erfasst werden.',
      notClosed:
        'Die Form {id} ist nicht geschlossen. Schließe sie, damit Token darin erfasst werden.',
      noShapes: 'Wähle eine oder mehrere gefüllte Formen als Wirkungsbereich aus.',
    },
    problems: {
      notANumber: '„{value}“ ist keine Zahl.',
      badChoice: '„{value}“ ist keine der Auswahlmöglichkeiten.',
      badVector: '„{value}“ ist kein Vektor. Verwende [x y] oder [x,y] in Feldern.',
      selectTokens: 'Wähle zuerst die Token aus und klicke dann auf die Schaltfläche.',
      selectTraps:
        'Wähle zuerst die anderen Fallen-Token aus und klicke dann auf die Schaltfläche.',
      selectLocks:
        'Wähle zuerst die verschlossenen Türen oder Fenster aus und klicke dann auf die Schaltfläche.',
      whenNeedsTargets:
        'Nur Aktionen auf die Opfer können vom Ergebnis abhängen. Diese wird jedes Mal ausgeführt.',
      unknownProperty: 'Unbekannte Falleneinstellung „{prop}“.',
      badDice: '„{value}“ ist kein Würfelausdruck, den Roll20 würfeln kann.',
    },
    diagnostics: {
      actionFailed: '{trap}: Die Aktion {action} ist fehlgeschlagen: {error}',
      areaMissing: '{trap}: Die Wirkungsform {id} existiert nicht mehr.',
      triggerMissing: '{trap}: Die Auslöselinie {id} existiert nicht mehr.',
      artMissing: '{trap}: Das Aufdeckungsbild {id} existiert nicht mehr.',
      commandFailed: 'Der Befehl „{command}“ ist fehlgeschlagen: {error}',
      companionFailed: '{mod} ist fehlgeschlagen: {error}',
      companionMissing:
        '{mod} ist nicht installiert, daher wurde dieser Teil der Falle übersprungen.',
      conditionNoApi:
        '{mod} ist installiert, kann aber noch keine Zustände von anderen Mods annehmen, daher wurde der Zustand nicht angewendet.',
      configBroken:
        '{trap}: Die Einstellungen der Falle können nicht gelesen werden ({detail}). Öffne den TrapMaker, um sie zu korrigieren.',
      configFallback:
        '{trap}: Die Einstellungen der Falle können nicht gelesen werden ({detail}). Die letzten funktionierenden Einstellungen wurden verwendet.',
      delayedGone: 'Eine verzögerte Falle ({id}) wurde gelöscht, bevor sie auslöste.',
      error: 'Etwas ist schiefgelaufen: {error}',
      fxFailed: 'Der Spezialeffekt „{fx}“ konnte nicht abgespielt werden: {error}',
      indicatorFailed: 'Der Kreis für entdeckte Fallen konnte nicht gezeichnet werden: {error}',
      listenerFailed: 'Ein Mod, der auf „{event}“ hört, ist fehlgeschlagen: {error}',
      loop: '{trap} löst bereits aus, daher stoppte die Kette dort.',
      tooDeep: 'Die Kette bei {trap} ist {depth} Fallen tief, daher stoppte sie dort.',
      marketplaceImage:
        '{name} verwendet ein Marketplace-Bild, daher kann seine Seite nicht geändert werden.',
      noSide: '{name} hat keine Seite {side} (es hat {count}).',
      outcomeError: '{trap}: Das Thema meldete einen Fehler: {error}',
      sceneryMissing: '{trap}: Der Kulissen-Token {id} existiert nicht mehr.',
      soundMissing: 'Es gibt keinen Jukebox-Titel namens „{sound}“.',
      taskRefused:
        'TaskAutomation hat die Aufgabe „{task}“ für {trap} nicht gestartet. Prüfe, ob die Aufgabe existiert und von Mods gestartet werden darf.',
      themeFailed: 'Das Fallenthema {theme} ist fehlgeschlagen: {error}',
    },
    state: {
      armed: 'Scharf',
      disabled: 'Deaktiviert',
      revealed: 'Aufgedeckt',
      noticed: 'Entdeckt',
      waiting: 'Wartet auf Verzögerung',
    },
    sections: {
      core: 'Falle',
      trigger: 'Auslöser',
      activation: 'Beim Auslösen',
      detection: 'Entdeckung und Aufdeckung',
      actions: 'Aktionen',
      scenery: 'Kulisse',
      companions: 'Andere Mods',
      theme: 'Thema: {theme}',
    },
    hints: {
      trigger:
        'Um Linien als Auslöser zu nutzen, wähle die Linien aus und dann „Ausgewählte Linien“.',
      area: 'Um Formen als Bereich zu nutzen, wähle gefüllte, geschlossene Formen aus und dann „Ausgewählte Formen“.',
      tokensTarget:
        'Für das Ziel „gewählte Token“ wähle die Token aus, bevor du auf die Schaltfläche klickst.',
      scenery:
        'Wähle die Kulissen-Token aus und klicke dann auf Verbergen, Zeigen oder Seite. Die Kulisse ändert sich einmal pro Auslösung.',
    },
    props: {
      name: 'Name',
      type: 'Typ',
      message: 'Nachricht',
      disabled: 'Deaktiviert',
      gmOnly: 'Nur GM',
      notes: 'Geheime Notizen',
      triggerPaths: 'Auslösebereich',
      stopAt: 'Token anhalten',
      ignores: 'Ignorierte Token',
      flying: 'Trifft Fliegende',
      delay: 'Verzögerung',
      effectShape: 'Wirkungsbereich',
      effectDistance: 'Explosionsradius',
      fx: 'Spezialeffekt',
      sound: 'Klang',
      triggers: 'Verkettete Fallen',
      destroyable: 'Danach löschen',
      searchDist: 'Suchreichweite',
      detectMessage: 'Entdeckungsnachricht',
      revealOpts: 'Aufdecken',
      revealArt: 'Aufdeckungsbild',
      tokenMod: 'TokenMod',
      api: 'API-Befehle',
      task: 'Aufgabe',
      condition: 'Zustand',
      locks: 'Verknüpfte Schlösser',
      areaOfEffect: 'Flächeneffekt',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Name der Falle',
      type: 'Art der Falle (Falle oder Gefahr oder versteckter Feind)',
      message: 'Nachricht beim Auslösen',
      disabled: 'Deaktiviert?',
      gmOnly: 'Nur dem GM zeigen?',
      notes: 'Geheime Notizen für den GM',
      triggerPaths: 'Auslösebereich',
      stopAt: 'Wo Token anhalten',
      ignores: 'Ignorierte Token',
      flying: 'Trifft fliegende Token?',
      delay: 'Verzögerung in Sekunden (leer für keine)',
      effectShape: 'Wirkungsbereich',
      effectDistance: 'Explosionsradius',
      fxName: 'Name des Spezialeffekts (leer für keinen)',
      fxOffset: 'Startversatz des Effekts [x y] in Feldern (optional)',
      fxDirection: 'Richtung des Effekts [x y] in Feldern (optional)',
      sound: 'Jukebox-Titel',
      triggers: 'Verkettete Fallen',
      destroyable: 'Falle nach dem Auslösen löschen?',
      searchDist: 'Passive Suchreichweite (leer für unbegrenzt)',
      detectMessage: 'Nachricht wenn ein Charakter sie entdeckt',
      revealActivate: 'Beim Auslösen aufdecken?',
      revealDetect: 'Beim Entdecken aufdecken?',
      revealLayer: 'Auf welche Ebene aufdecken?',
      revealArt: 'Bild beim Aufdecken',
      tokenMod: 'TokenMod-Argumente (leer für keine)',
      target: 'Ausführen auf',
      when: 'Ausführen wenn',
      api: 'API-Befehle (mit ;; trennen)',
      sceneryReset: 'Beim Neu-scharf-Machen rückgängig machen?',
      side: 'Seitennummer',
      task: 'TaskAutomation-Aufgabe (leer für keine)',
      conditionName: 'Zustand (leer für keinen)',
      conditionRounds: 'Runden (leer bis entfernt)',
      locks: 'Verknüpfte Schlösser',
      lockMargin:
        'Löst aus wenn das Knacken um mindestens so viel misslingt (0 für jeden Fehlschlag)',
      aoeName: 'Flächeneffekt',
      aoeDirection: 'Richtung [x y] in Feldern (optional)',
      kaboomPower: 'KABOOM-Stärke',
      kaboomRadius: 'KABOOM-Radius',
      kaboomType: 'KABOOM-Typ (optional)',
      kaboomScatter: 'Verstreuen?',
      confirmReset: 'Alle Einstellungen auf den Standard zurücksetzen?',
    },
    choices: {
      yes: 'Ja',
      no: 'Nein',
      selfRectangle: 'Dieser Token (Rechteck)',
      selfCircle: 'Dieser Token (Kreis)',
      selectedLines: 'Ausgewählte Linien',
      none: 'Keine',
      selectedTokens: 'Ausgewählte Token',
      selectedTraps: 'Ausgewählte Fallen',
      selectedLocks: 'Ausgewählte Türen und Fenster',
      self: 'Dieser Token',
      burst: 'Explosion',
      selectedShapes: 'Ausgewählte Formen',
    },
    values: {
      none: 'Keine',
      lines: '{count} Linie(n)',
      selfRectangle: 'Dieser Token (Rechteck)',
      selfCircle: 'Dieser Token (Kreis)',
      stop: {
        center: 'In der Mitte',
        edge: 'Am Rand',
        none: 'Nicht anhalten',
      },
      tokens: '{count} Token',
      seconds: '{n} s',
      area: {
        self: 'Dieser Token',
        burst: 'Explosion',
      },
      shapes: '{count} Form(en)',
      traps: '{count} Falle(n)',
      reveal: 'Beim Auslösen: {activate} • Beim Entdecken: {detect} • Ebene: {layer}',
      artLinked: '{count} Bild-Token',
      noArt: 'Der Fallen-Token selbst',
      rounds: '{n} Runde(n)',
      untilRemoved: 'Bis entfernt',
      lock: 'misslingt um {margin}+',
    },
    layers: {
      map: 'Karte',
      objects: 'Token',
    },
    targets: {
      victims: 'Jedes Opfer',
      once: 'Einmal',
      trigger: 'Der auslösende Token',
      trap: 'Der Fallen-Token',
      tokens: 'Gewählte Token',
    },
    when: {
      always: 'Immer',
      affected: 'Betroffen',
      hit: 'Getroffen',
      miss: 'Verfehlt',
      saveFailed: 'Rettungswurf misslungen',
      savePassed: 'Rettungswurf geschafft',
    },
    scenery: {
      hide: '{count} Token verbergen',
      reveal: '{count} Token auf {layer} zeigen',
      side: '{count} Token auf Seite {side} drehen',
      resets: 'beim Neu-scharf-Machen rückgängig',
    },
    buttons: {
      activate: 'Auslösen',
      rearm: 'Neu scharf machen',
      resetDetection: 'Entdeckung zurücksetzen',
      refresh: 'Aktualisieren',
      menu: 'Menü',
      restoreSettings: 'Letzte gute Einstellungen wiederherstellen',
      remove: 'Entfernen',
      sceneryHide: 'Verbergen',
      sceneryReveal: 'Zeigen',
      scenerySide: 'Seite',
      trapMaker: 'TrapMaker',
      traps: 'Fallen',
      checkPage: 'Seite prüfen',
      pending: 'Verzögert',
      settings: 'Einstellungen',
      help: 'Hilfe',
      edit: 'Bearbeiten',
      fire: 'Jetzt auslösen',
      drop: 'Verwerfen',
      change: 'Ändern',
      resetSettings: 'Einstellungen zurücksetzen',
      recreate: 'Neu erstellen',
      rearmAll: 'Neu scharf machen und Entdeckung zurücksetzen',
      rebuild: 'Handouts neu erstellen',
    },
    menu: {
      page: 'Diese Seite',
      traps: 'Fallen',
      armed: 'Scharf',
      noticed: 'Entdeckt',
      pending: 'Verzögert',
      theme: 'Thema',
      companions: 'Andere Mods',
      hint: 'Wähle einen Token aus und klicke auf {macro}, um eine Falle einzurichten.',
      noTraps: 'Noch keine Fallen auf dieser Seite.',
      checked: '{traps} Falle(n) geprüft: {problems} Problem(e).',
      noPending: 'Keine verzögerten Fallen warten.',
      overdue: 'Überfällig (die Sandbox wurde neu gestartet)',
    },
    settings: {
      language: 'Sprache',
      announcer: 'Name des Ansagers',
      indicator: 'Markierung entdeckter Fallen',
      indicatorColour: 'Markierungsfarbe (#rrggbb)',
      maxChainDepth: 'Längste Fallenkette',
      outcomeTimeout: 'Sekunden Wartezeit auf ein Themenergebnis',
      diagnostics: 'Problemwarnungen',
      restartDelayed: 'Verzögerte Fallen nach einem Neustart',
    },
    settingValues: {
      indicator: {
        circle: 'Kreis und Ping',
        ping: 'Nur Ping',
        none: 'Keine',
      },
      diagnostics: {
        gm: 'Dem GM flüstern',
        off: 'Nur protokollieren',
      },
      restartDelayed: {
        ask: 'Den GM fragen',
        activate: 'Auslösen',
        drop: 'Verwerfen',
      },
    },
    help: {
      menu: 'Das Menü anzeigen.',
      trapmaker:
        'Den TrapMaker für den ausgewählten Token öffnen und ihn zur Falle machen, falls er keine ist.',
      traps: 'Die Fallen auf dieser Seite auflisten.',
      check: 'Jede Falle auf dieser Seite auf fehlende Linien, Formen und Token prüfen.',
      activate:
        'Eine Falle sofort auslösen (--now überspringt ihre Verzögerung, --force löst eine deaktivierte Falle aus).',
      rearm:
        'Eine Falle neu scharf machen: Aufgedecktes verbergen und sie wieder einschalten (--detection setzt auch die Entdeckung zurück, --no-scenery lässt die Kulisse, wie sie ist).',
      reset: 'Die Entdeckung zurücksetzen, damit Charaktere die Falle erneut entdecken können.',
      recreate: 'Eine Falle neu erstellen, die nach dem Auslösen gelöscht wurde.',
      pending: 'Noch wartende verzögerte Fallen auflisten.',
      settings: 'Die Einstellungen anzeigen.',
      setSetting: 'Eine Einstellung ändern.',
      lang: 'Die Sprache ändern.',
      journal: 'Die Handouts Hilfe und Command Deck neu erstellen.',
      help: 'Diese Befehle anzeigen.',
      more: 'Das Handout „{help}“ erklärt jede Falleneinstellung.',
    },
    deck: {
      menuTitle: 'Menü',
      menuDesc: 'Menü, Fallenliste, Seitenprüfung, verzögerte Fallen, Einstellungen und Hilfe.',
      selectedTitle: 'Ausgewählte Falle',
      selectedDesc: 'Wähle zuerst einen Fallen-Token aus.',
      toolsTitle: 'Werkzeuge',
      toolsDesc: 'Erstelle diese Handouts nach einem Sprachwechsel neu.',
      footer: 'Das Makro {macro} öffnet den TrapMaker. Vollständige Anleitung: „{help}“.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Versteckte Fallen, Auslöser und passive Entdeckung',
      footer: 'Schaltflächen: „{deck}“',
      overview: {
        heading: 'Überblick',
        body: "It's a Trap! versteckt Fallen, Geheimtüren und andere Überraschungen auf der GM-Ebene. Bewegt sich ein Token durch den Auslöser einer Falle, löst die Falle aus: Sie hält den Token an, zeigt eine Nachricht, spielt Klänge und Effekte ab, ändert die Kulisse und übergibt jedes Opfer dem Fallenthema für Angriffe, Rettungswürfe und Schaden. Während sich Token bewegen, lässt das Thema Charaktere Fallen auch passiv entdecken. Wähle einen Token aus und klicke auf das Makro {macro}, um eine einzurichten.",
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Lege einen Token dort auf die Karte, wo die Falle ist.',
          'Wähle ihn aus und klicke auf das TrapMaker-Makro. Er wandert auf die GM-Ebene und bekommt die Spinnweben-Markierung.',
          'Lege im TrapMaker die Nachricht, den Auslösebereich und das fest, was beim Auslösen passiert.',
          'Bewege einen Token darüber, um sie zu testen, oder klicke auf Auslösen.',
          'Klicke auf Neu scharf machen, um alles zurückzusetzen und es erneut zu versuchen.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'Der TrapMaker ist die Einstellungskarte der Falle. Die Schaltfläche jeder Zeile fragt nach dem neuen Wert.',
          'Schaltflächen tragen die Fallen-ID, sodass zwei GMs gleichzeitig zwei Fallen bearbeiten können.',
          'Jede Änderung wird vor dem Speichern geprüft. Eine fehlerhafte Änderung lässt die alten Einstellungen bestehen und nennt den Grund.',
          'Sind die GM-Notizen beschädigt, meldet der TrapMaker das und bietet an, die letzten funktionierenden Einstellungen wiederherzustellen.',
          'Bearbeite die GM-Notizen einer Falle nicht von Hand: Sie enthalten ihre Einstellungen.',
        ],
      },
      triggers: {
        heading: 'Auslöser',
        points: [
          'Dieser Token (Rechteck oder Kreis): Die Fläche des Fallen-Tokens selbst ist der Auslöser.',
          'Ausgewählte Linien: Wähle eine oder mehrere Linien auf derselben Seite aus und dann „Ausgewählte Linien“. Ein Token, der eine davon kreuzt, löst die Falle aus.',
          'Keine: Die Falle löst nie durch Bewegung aus. Nutze dies für Geheimtüren, die nur entdeckt werden.',
          'Token anhalten: in der Mitte der Falle, am Rand des Auslösers oder gar nicht. Eine Falle mit Verzögerung hält nie Token an.',
          'Fliegende Token (Markierung fluffy-wing) werden ignoriert, außer „Trifft Fliegende“ ist an.',
          'Verzögerung: Die Falle löst nach den angegebenen Sekunden aus. Während sie wartet, ist sie abgeschaltet, und die Wartezeit übersteht einen Neustart der Sandbox.',
        ],
      },
      activation: {
        heading: 'Beim Auslösen',
        points: [
          'Wirkungsbereich: dieser Token, eine Explosion mit dem angegebenen Radius oder ausgewählte Formen. Formen müssen gefüllt und geschlossen sein, damit Token darin erfasst werden.',
          'Klang, Spezialeffekte, Flächeneffekt, KABOOM, Aufdeckungen, Kulisse, verkettete Fallen und einmalige Befehle laufen einmal pro Auslösung, egal wie viele Token erfasst werden.',
          'Jeder erfasste Token wird an das Thema übergeben, das seine Angriffe oder Rettungswürfe würfelt und das Ergebnis zeigt.',
          'Nur GM: Nachricht und Ergebnisse gehen nur an den GM, und sichtbare Effekte werden übersprungen.',
          'Danach löschen: Der Fallen-Token wird gelöscht, sobald er ausgelöst hat. „Neu scharf machen“ bietet an, ihn neu zu erstellen.',
        ],
      },
      targets: {
        heading: 'Aktionen und Ziele',
        points: [
          'TokenMod- und API-Befehle haben jeweils ein Ziel: jedes Opfer, einmal, der auslösende Token, der Fallen-Token oder gewählte Token.',
          'Befehle auf jedes Opfer können auf das Ergebnis warten: immer, betroffen, getroffen, verfehlt, Rettungswurf misslungen oder Rettungswurf geschafft.',
          'Trenne mehrere API-Befehle mit ;; und verwende die Schlüsselwörter unten für IDs.',
        ],
      },
      scenery: {
        heading: 'Kulisse',
        points: [
          'Kulissen-Aktionen ändern andere Token, wenn die Falle auslöst: Sie verbergen sie, zeigen sie auf der Karten- oder Token-Ebene oder drehen sie auf eine andere Seite.',
          'Eine Seilbrücke dreht sich zum Beispiel auf ihre zerstörte Seite. Die Kulisse ändert sich einmal, nicht einmal pro Opfer.',
          'Markiere eine Aktion mit „beim Neu-scharf-Machen rückgängig“, um den Token zurückzusetzen, wenn die Falle neu scharf gemacht wird.',
          'Token mit Marketplace-Bildern können die Seite nicht wechseln. Lade die Bilder zuerst in deine Bibliothek hoch.',
        ],
      },
      detection: {
        heading: 'Entdeckung und Aufdeckung',
        points: [
          'Während sich Token bewegen, würfelt das Thema passive Suchen nach Fallen, die sie innerhalb der Suchreichweite sehen können. Wände blockieren die Sicht.',
          'Eine entdeckte Falle bekommt einen Kreis und einen Ping, und ihre Auslöselinien und Formen werden gezeigt.',
          'Aufdecken verschiebt die Falle (oder ihr Bild) auf eine sichtbare Ebene, wenn sie auslöst oder entdeckt wird.',
          'Mit Aufdeckungsbild wird das Bild gezeigt, und der Fallen-Token bleibt verborgen und scharf.',
          'Entdeckung zurücksetzen entfernt den Kreis, verbirgt, was die Entdeckung gezeigt hat, und lässt Charaktere die Falle erneut entdecken.',
        ],
      },
      rearm: {
        heading: 'Neu scharf machen',
        points: [
          'Neu scharf machen verbirgt wieder, was die Falle beim Auslösen aufgedeckt hat, und verschiebt sie zurück auf die GM-Ebene.',
          'Es schaltet eine Falle wieder ein, die der Mod für ihre Verzögerung abgeschaltet hat. Eine von dir deaktivierte Falle bleibt deaktiviert.',
          'Kulissen-Aktionen mit „beim Neu-scharf-Machen rückgängig“ setzen ihre Token zurück.',
          '„Neu scharf machen und Entdeckung zurücksetzen“ erledigt beides auf einmal.',
        ],
      },
      chains: {
        heading: 'Verkettete Fallen',
        points: [
          'Verkettete Fallen lösen aus, wenn diese Falle auslöst.',
          'Eine Falle, die in der Kette bereits auslöst, wird übersprungen, sodass Schleifen nicht endlos laufen.',
          'Die Einstellung „Längste Fallenkette“ stoppt sehr lange Ketten.',
        ],
      },
      companions: {
        heading: 'Andere Mods',
        points: [
          'TokenMod: ändert die Token, auf die die Falle zielt (Markierungen, Leisten, Licht).',
          'TaskAutomation: startet eine Aufgabe einmal pro Auslösung. Die Aufgabe muss als GM-Dienst laufen. Falle, Auslöser und betroffene Token werden übergeben.',
          'Condition Tracker 1.3.0 oder neuer: fügt jedem betroffenen Token einen Zustand hinzu.',
          'Locksmith: verknüpft eine Falle mit einer verschlossenen Tür oder einem Fenster. Ein Knackversuch, der um mindestens den Spielraum misslingt, löst sie aus.',
          'ScriptCards: ruft ein Skript über die Aktion API-Befehle auf und übergibt IDs mit den Schlüsselwörtern.',
          'Combat Encounter Director 1.0.4 oder neuer: deckt ausgewählte Token mit einem API-Befehl wie !ced reveal --ids TARGET_ID auf, verbirgt oder verstärkt sie.',
          'Areas of Effect und KABOOM: werden angezeigt, wenn sie installiert sind.',
        ],
      },
      themes: {
        heading: 'Fallenthemen',
        points: [
          'Ein Fallenthema fügt ein Spielsystem hinzu: Angriffe, Rettungswürfe, Schaden und passive Suchen.',
          'Installiere das Thema für dein System. Ohne Thema zeigt das Standardthema nur die Nachricht.',
          'Themeneinstellungen erscheinen im TrapMaker unter Thema.',
          "Für It's a Trap! 3 geschriebene Themen funktionieren weiter.",
        ],
      },
      keywords: {
        heading: 'Befehlsschlüsselwörter',
        intro:
          'API-Befehle können diese Schlüsselwörter verwenden. Sie werden ersetzt, bevor der Befehl gesendet wird.',
        colKeyword: 'Schlüsselwort',
        colDesc: 'Ersetzt durch',
        rows: {
          TRAP_ID: 'Die ID des Fallen-Tokens.',
          VICTIM_ID: 'Die Token-ID des Opfers.',
          VICTIM_CHAR_ID: 'Die Charakter-ID des Opfers.',
          VICTIM_CHAR_NAME: 'Der Charaktername des Opfers.',
          TARGET_ID:
            'Die ID des Ziel-Tokens (das Opfer, der auslösende Token, die Falle oder ein gewählter Token).',
          TRIGGER_ID: 'Die ID des Tokens, der die Falle ausgelöst hat.',
          ACTIVATION_ID: 'Die ID dieser Auslösung.',
          AFFECTED_IDS: 'Die IDs aller betroffenen Token, durch Kommas getrennt.',
          PAGE_ID: 'Die Seiten-ID der Falle.',
        },
      },
      commands: {
        heading: 'Befehle',
        intro:
          'Nur GMs können diese Befehle verwenden. Eine Falle kann über ihre Token-ID oder ihren Namen angegeben werden.',
        colCommand: 'Befehl',
        colDesc: 'Funktion',
      },
      settings: {
        heading: 'Einstellungen',
        intro: 'Ändere diese in der Einstellungskarte (!itsatrap settings).',
        colKey: 'Einstellung',
        colDesc: 'Funktion',
        rows: {
          language: 'Sprache der Chatkarten und Handouts.',
          announcer: 'Name, der bei Fallennachrichten im Chat angezeigt wird.',
          indicator:
            'Wie eine entdeckte Falle markiert wird: Kreis und Ping, nur Ping oder gar nicht.',
          indicatorColour: 'Farbe des Kreises für entdeckte Fallen.',
          maxChainDepth: 'Höchstzahl an Fallen, die eine Kette nacheinander auslösen kann.',
          outcomeTimeout:
            'Sekunden, die auf das Ergebnis eines Themas gewartet wird, bevor davon abhängige Aktionen laufen.',
          diagnostics: 'Ob Probleme dem GM geflüstert oder nur protokolliert werden.',
          restartDelayed:
            'Was mit verzögerten Fallen geschieht, die fällig wurden, während die Sandbox nicht lief.',
        },
      },
      api: {
        heading: 'Für Mod-Autoren',
        intro: 'Andere Mods können diese Funktionen des Objekts ItsATrap verwenden.',
        colFunction: 'Funktion',
        colDesc: 'Wirkung',
        rows: {
          activate:
            'Löst eine Falle aus. Optionen: source, triggerToken, force, immediate, origin. Gibt die Auslösungs-ID zurück.',
          on: 'Hört auf Ereignisse „activated“ oder „outcome“. Gibt eine Funktion zurück, die das Zuhören beendet.',
          rearm: 'Macht eine Falle neu scharf. Optionen: scenery, detection.',
          resetDetection: 'Lässt Charaktere die Falle erneut entdecken.',
          lockPickFailed:
            'Meldet einen misslungenen Knackversuch ({lockId, tokenId, total, dc}). Löst verknüpfte Fallen aus.',
          getTrapsOnPage: 'Gibt die scharfen Fallen auf einer Seite zurück.',
          registerTheme: 'Registriert ein Fallenthema.',
        },
        events: [
          'activated: wird einmal pro Auslösung gesendet, mit Auslösungs-ID, Falle, Seite, Quelle, auslösendem Token und betroffenen Token.',
          'outcome: wird für jedes Ziel gesendet, wenn das Thema ein Ergebnis meldet: hit, miss, saveFailed, savePassed, affected, unavailable oder error, mit Schaden und Schadensarten.',
          '!itsatrap activate, rearm und reset können auch von Mods gesendet werden.',
        ],
      },
      upgrading: {
        heading: 'Upgrade von 3.x',
        points: [
          'Fallen behalten ihre Einstellungen: Sie bleiben in den GM-Notizen, und die Markierungen cobweb, interdiction, fluffy-wing und bleeding-eye bedeuten dasselbe wie zuvor.',
          'Klang, Effekte, TokenMod- und API-Befehle und verkettete Fallen laufen jetzt einmal pro Auslösung, nicht einmal pro Opfer. API-Befehle mit VICTIM_ID laufen weiterhin für jedes Opfer.',
          'Das TrapMaker-Makro sendet jetzt !itsatrap trapmaker. Alte Makros und Schaltflächen funktionieren weiter.',
          'Fallenthemen für 3.x funktionieren weiter.',
        ],
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'ERROR: invalid TrapEffect JSON: Die GM-Notizen wurden von Hand oder von einem anderen Mod geändert. Öffne den TrapMaker und klicke auf Wiederherstellen, oder richte die Falle neu ein.',
          'Nichts passiert, wenn sich ein Token bewegt: Prüfe, ob die Falle auf der GM-Ebene liegt, die Spinnweben-Markierung hat und nicht deaktiviert ist, und ob Token Collisions, Path Math und Vector Math installiert sind.',
          'Ausgewählte Linien oder Formen werden abgelehnt: Sie müssen Zeichnungen auf derselben Seite sein, und Formen müssen gefüllt und geschlossen sein.',
          'Verwende !itsatrap check, um Probleme auf der Seite aufzulisten.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Ändere die Sprache mit !itsatrap lang, gefolgt von einem Code aus dieser Tabelle.',
        colLanguage: 'Sprache',
        colNative: 'Eigenname',
        colCode: 'Code',
      },
      credits: {
        heading: 'Mitwirkende',
        original: 'Geschrieben von',
        jumpgate: 'Jumpgate-Unterstützung von',
        maintainer: 'Version 4 von',
        support: 'Melde Probleme in den Roll20-Foren oder auf GitHub.',
      },
    },
  };

  var localeEl = {
    titles: {
      ready: "Το It's a Trap! είναι έτοιμο.",
      menu: "It's a Trap!",
      traps: 'Παγίδες σε αυτή τη σελίδα',
      check: 'Έλεγχος παγίδων',
      pending: 'Παγίδες με καθυστέρηση',
      settings: "It's a Trap! – Ρυθμίσεις",
      help: "It's a Trap! – Εντολές",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Επανόπλιση',
    },
    messages: {
      readyHint:
        'Επίλεξε ένα token και πάτησε τη μακροεντολή {macro} (ή γράψε !itsatrap trapmaker) για να το κάνεις παγίδα. Γράψε !itsatrap για το μενού.',
      upgraded:
        'Ενημερώθηκε στην έκδοση {version}. Οι παγίδες σου κρατούν τις ρυθμίσεις τους. Νέα: επανόπλιση, επαναφορά εντοπισμού, ενέργειες σκηνικού, στόχοι για TokenMod και εντολές API, και έλεγχοι για γραμμές ενεργοποίησης και σχήματα.',
      missingDependencies:
        "Το It's a Trap! χρειάζεται αυτά τα Mods, που δεν είναι εγκατεστημένα: {mods}. Εγκατάστησέ τα από τη βιβλιοθήκη Mod.",
      madeTrap:
        'Αυτό το token είναι πλέον παγίδα. Μετακινήθηκε στο επίπεδο GM και έχει τον δείκτη ιστού αράχνης.',
      notSaved: 'Δεν αποθηκεύτηκε.',
      savedWithWarnings: 'Αποθηκεύτηκε, αλλά έλεγξε αυτό:',
      rearmed:
        'Η {trap} οπλίστηκε ξανά. Επαναφέρθηκαν {moved} αποκαλυμμένα αντικείμενα και {scenery} tokens σκηνικού.',
      rearmEnabled:
        'Η παγίδα είχε απενεργοποιηθεί όσο περίμενε την καθυστέρησή της. Ενεργοποιήθηκε ξανά.',
      detectionReset: 'Η {trap} μπορεί να εντοπιστεί ξανά.',
      stillDisabled:
        'Η παγίδα είναι ακόμα απενεργοποιημένη. Κλείσε το «Απενεργοποιημένη» στο TrapMaker για να την οπλίσεις.',
      trapDeleted:
        'Αυτή η παγίδα διαγράφηκε αφού ενεργοποιήθηκε. Δημιούργησέ την ξανά από το αντίγραφο που κρατήθηκε κατά τη διαγραφή.',
      recreated:
        'Η {trap} δημιουργήθηκε ξανά. Οι αλυσιδωτές παγίδες και οι συνδέσεις που ανέφεραν το παλιό token πρέπει να οριστούν ξανά.',
      settingChanged: 'Η ρύθμιση {setting} είναι τώρα {value}.',
      settingsReset: 'Οι ρυθμίσεις επανήλθαν στις προεπιλογές.',
      journalRebuilt: 'Τα έγγραφα «{help}» και «{deck}» δημιουργήθηκαν ξανά.',
    },
    errors: {
      gmOnly: 'Μόνο ένας GM μπορεί να χρησιμοποιήσει αυτή την εντολή.',
      selectToken: 'Επίλεξε πρώτα ένα token.',
      trapNotFound: 'Δεν υπάρχει παγίδα «{trap}» σε αυτή τη σελίδα.',
      nothingToRestore: 'Δεν υπάρχουν προηγούμενες ρυθμίσεις για επαναφορά.',
      noPending: 'Αυτή η παγίδα με καθυστέρηση έχει ήδη ενεργοποιηθεί ή απορριφθεί.',
      badSetting: 'Το «{value}» δεν είναι έγκυρη τιμή για τη ρύθμιση {setting}.',
      unknownCommand: 'Άγνωστη εντολή «{command}».',
      tryHelp: 'Γράψε !itsatrap help για τις εντολές.',
      noTokensSelected: 'Δεν έχουν επιλεγεί tokens.',
      recreate: {
        noCopy:
          'Δεν κρατήθηκε αντίγραφο αυτής της παγίδας. Μόνο παγίδες που διαγράφηκαν μετά την ενεργοποίησή τους μπορούν να δημιουργηθούν ξανά.',
        createFailed:
          'Το Roll20 δεν δημιούργησε ξανά το token. Η εικόνα του ίσως είναι από το Marketplace.',
      },
    },
    activation: {
      delayed: 'Η {trap} ενεργοποιείται σε {seconds} δευτερόλεπτα.',
      delayedBy: 'Ο/Η {who} πυροδότησε την {trap}. Ενεργοποιείται σε {seconds} δευτερόλεπτα.',
      failed: {
        notFound: 'Δεν υπάρχει παγίδα «{trap}».',
        notATrap: 'Το «{trap}» δεν είναι παγίδα.',
        loop: 'Η {trap} ενεργοποιείται ήδη, οπότε η αλυσίδα σταμάτησε εκεί.',
        tooDeep: 'Πάρα πολλές παγίδες στην αλυσίδα στην {trap}, οπότε η αλυσίδα σταμάτησε εκεί.',
        disabled:
          'Η {trap} είναι απενεργοποιημένη. Κλείσε το «Απενεργοποιημένη» στο TrapMaker ή όπλισέ τη ξανά.',
      },
    },
    config: {
      badJson: 'Οι ρυθμίσεις της παγίδας στις σημειώσεις GM δεν διαβάστηκαν κοντά στο: {near}',
      notObject: 'Οι σημειώσεις GM της παγίδας δεν περιέχουν ρυθμίσεις παγίδας.',
      fixFirst:
        'Διόρθωσε πρώτα τις ρυθμίσεις της παγίδας: χρησιμοποίησε την Επαναφορά ή άδειασε τις σημειώσεις GM και ρύθμισέ τη από την αρχή.',
      themeBroke: 'Το θέμα {theme} άφησε τις ρυθμίσεις μη αναγνώσιμες, οπότε η αλλαγή αναιρέθηκε.',
      badFields: 'Αυτές οι ρυθμίσεις έχουν τιμές που δεν μπορούν να χρησιμοποιηθούν: {fields}',
      notSaved: 'Δεν ήταν δυνατή η αποθήκευση της {trap}: {fields}',
    },
    checks: {
      configFallback:
        'Οι σημειώσεις GM δεν διαβάζονται ({detail}). Χρησιμοποιούνται οι τελευταίες ρυθμίσεις που λειτούργησαν.',
      configBroken:
        'Οι σημειώσεις GM δεν διαβάζονται ({detail}) και δεν υπάρχουν προηγούμενες ρυθμίσεις.',
      badField: 'Η ρύθμιση «{field}» έχει τιμή που δεν μπορεί να χρησιμοποιηθεί.',
      noTriggerLines:
        'Η περιοχή ενεργοποίησης έχει οριστεί σε γραμμές, αλλά δεν έχουν επιλεγεί γραμμές.',
      triggerMissing: 'Μια γραμμή ενεργοποίησης ({id}) δεν υπάρχει πια.',
      triggerOtherPage: 'Μια γραμμή ενεργοποίησης ({id}) βρίσκεται σε άλλη σελίδα.',
      noAreaShapes: 'Η περιοχή επίδρασης έχει οριστεί σε σχήματα, αλλά δεν έχουν επιλεγεί σχήματα.',
      areaMissing: 'Ένα σχήμα επίδρασης ({id}) δεν υπάρχει πια.',
      areaOtherPage: 'Ένα σχήμα επίδρασης ({id}) βρίσκεται σε άλλη σελίδα.',
      areaNotFilled:
        'Ένα σχήμα επίδρασης ({id}) δεν έχει γέμισμα, οπότε μόνο το περίγραμμά του πιάνει tokens.',
      areaNotClosed:
        'Ένα σχήμα επίδρασης ({id}) δεν είναι κλειστό, οπότε μόνο το περίγραμμά του πιάνει tokens.',
      ignoreMissing: 'Ένα token που αγνοείται ({id}) δεν υπάρχει πια.',
      tokenMissing: 'Ένα token που επιλέχθηκε για ενέργειες ({id}) δεν υπάρχει πια.',
      artMissing: 'Ένα token εικόνας αποκάλυψης ({id}) δεν υπάρχει πια.',
      sceneryMissing: 'Ένα token σκηνικού ({id}) δεν υπάρχει πια.',
      chainMissing: 'Μια αλυσιδωτή παγίδα ({id}) δεν υπάρχει πια.',
      delayStops: 'Η παγίδα έχει καθυστέρηση, οπότε τα tokens δεν σταματούν όταν την πυροδοτούν.',
    },
    geometry: {
      notAPath:
        'Έχει επιλεγεί: {type}. Επίλεξε γραμμές ή σχήματα σχεδιασμένα με τα εργαλεία σχεδίασης.',
      otherPage: 'Ένα επιλεγμένο σχέδιο ({id}) βρίσκεται σε άλλη σελίδα.',
      noLines: 'Επίλεξε μία ή περισσότερες γραμμές ως έναυσμα.',
      notFilled:
        'Το σχήμα {id} δεν έχει γέμισμα. Δώσε του χρώμα γεμίσματος ώστε να πιάνει τα tokens μέσα του.',
      notClosed: 'Το σχήμα {id} δεν είναι κλειστό. Κλείσ’ το ώστε να πιάνει τα tokens μέσα του.',
      noShapes: 'Επίλεξε ένα ή περισσότερα γεμάτα σχήματα ως περιοχή επίδρασης.',
    },
    problems: {
      notANumber: 'Το «{value}» δεν είναι αριθμός.',
      badChoice: 'Το «{value}» δεν είναι μία από τις επιλογές.',
      badVector: 'Το «{value}» δεν είναι διάνυσμα. Χρησιμοποίησε [x y] ή [x,y] σε τετράγωνα.',
      selectTokens: 'Επίλεξε πρώτα τα tokens και μετά πάτησε το κουμπί.',
      selectTraps: 'Επίλεξε πρώτα τα tokens των άλλων παγίδων και μετά πάτησε το κουμπί.',
      selectLocks: 'Επίλεξε πρώτα τις κλειδωμένες πόρτες ή τα παράθυρα και μετά πάτησε το κουμπί.',
      whenNeedsTargets:
        'Μόνο οι ενέργειες στα θύματα μπορούν να εξαρτώνται από το αποτέλεσμα. Αυτή εκτελείται κάθε φορά.',
      unknownProperty: 'Άγνωστη ρύθμιση παγίδας «{prop}».',
      badDice: 'Το «{value}» δεν είναι έκφραση ζαριών που μπορεί να ρίξει το Roll20.',
    },
    diagnostics: {
      actionFailed: '{trap}: η ενέργεια {action} απέτυχε: {error}',
      areaMissing: '{trap}: το σχήμα επίδρασης {id} δεν υπάρχει πια.',
      triggerMissing: '{trap}: η γραμμή ενεργοποίησης {id} δεν υπάρχει πια.',
      artMissing: '{trap}: η εικόνα αποκάλυψης {id} δεν υπάρχει πια.',
      commandFailed: 'Η εντολή «{command}» απέτυχε: {error}',
      companionFailed: 'Το {mod} απέτυχε: {error}',
      companionMissing:
        'Το {mod} δεν είναι εγκατεστημένο, οπότε αυτό το μέρος της παγίδας παραλείφθηκε.',
      conditionNoApi:
        'Το {mod} είναι εγκατεστημένο αλλά δεν δέχεται ακόμα καταστάσεις από άλλα Mods, οπότε η κατάσταση δεν εφαρμόστηκε.',
      configBroken:
        '{trap}: οι ρυθμίσεις της παγίδας δεν διαβάζονται ({detail}). Άνοιξε το TrapMaker για να τις διορθώσεις.',
      configFallback:
        '{trap}: οι ρυθμίσεις της παγίδας δεν διαβάζονται ({detail}). Χρησιμοποιήθηκαν οι τελευταίες ρυθμίσεις που λειτούργησαν.',
      delayedGone: 'Μια παγίδα με καθυστέρηση ({id}) διαγράφηκε πριν ενεργοποιηθεί.',
      error: 'Κάτι πήγε στραβά: {error}',
      fxFailed: 'Το ειδικό εφέ «{fx}» δεν μπόρεσε να παιχτεί: {error}',
      indicatorFailed: 'Ο κύκλος εντοπισμένης παγίδας δεν σχεδιάστηκε: {error}',
      listenerFailed: 'Ένα Mod που ακούει το «{event}» απέτυχε: {error}',
      loop: 'Η {trap} ενεργοποιείται ήδη, οπότε η αλυσίδα σταμάτησε εκεί.',
      tooDeep: 'Η αλυσίδα στην {trap} έχει βάθος {depth} παγίδων, οπότε σταμάτησε εκεί.',
      marketplaceImage:
        'Το {name} χρησιμοποιεί εικόνα του Marketplace, οπότε η πλευρά του δεν αλλάζει.',
      noSide: 'Το {name} δεν έχει πλευρά {side} (έχει {count}).',
      outcomeError: '{trap}: το θέμα ανέφερε σφάλμα: {error}',
      sceneryMissing: '{trap}: το token σκηνικού {id} δεν υπάρχει πια.',
      soundMissing: 'Δεν υπάρχει κομμάτι στο jukebox με όνομα «{sound}».',
      taskRefused:
        'Το TaskAutomation δεν ξεκίνησε την εργασία «{task}» για την {trap}. Έλεγξε ότι η εργασία υπάρχει και ότι επιτρέπεται να την ξεκινούν Mods.',
      themeFailed: 'Το θέμα παγίδων {theme} απέτυχε: {error}',
    },
    state: {
      armed: 'Οπλισμένη',
      disabled: 'Απενεργοποιημένη',
      revealed: 'Αποκαλυμμένη',
      noticed: 'Εντοπισμένη',
      waiting: 'Περιμένει την καθυστέρηση',
    },
    sections: {
      core: 'Παγίδα',
      trigger: 'Έναυσμα',
      activation: 'Όταν ενεργοποιείται',
      detection: 'Εντοπισμός και αποκάλυψη',
      actions: 'Ενέργειες',
      scenery: 'Σκηνικό',
      companions: 'Άλλα Mods',
      theme: 'Θέμα: {theme}',
    },
    hints: {
      trigger:
        'Για να χρησιμοποιήσεις γραμμές ως έναυσμα, επίλεξε τις γραμμές και μετά «Επιλεγμένες γραμμές».',
      area: 'Για να χρησιμοποιήσεις σχήματα ως περιοχή, επίλεξε γεμάτα, κλειστά σχήματα και μετά «Επιλεγμένα σχήματα».',
      tokensTarget: 'Για τον στόχο «επιλεγμένα tokens», επίλεξε τα tokens πριν πατήσεις το κουμπί.',
      scenery:
        'Επίλεξε τα tokens σκηνικού και πάτησε Απόκρυψη, Εμφάνιση ή Πλευρά. Το σκηνικό αλλάζει μία φορά ανά ενεργοποίηση.',
    },
    props: {
      name: 'Όνομα',
      type: 'Τύπος',
      message: 'Μήνυμα',
      disabled: 'Απενεργοποιημένη',
      gmOnly: 'Μόνο GM',
      notes: 'Μυστικές σημειώσεις',
      triggerPaths: 'Περιοχή ενεργοποίησης',
      stopAt: 'Σταμάτημα tokens',
      ignores: 'Tokens που αγνοούνται',
      flying: 'Επηρεάζει ιπτάμενα',
      delay: 'Καθυστέρηση',
      effectShape: 'Περιοχή επίδρασης',
      effectDistance: 'Ακτίνα έκρηξης',
      fx: 'Ειδικά εφέ',
      sound: 'Ήχος',
      triggers: 'Αλυσιδωτές παγίδες',
      destroyable: 'Διαγραφή μετά',
      searchDist: 'Απόσταση έρευνας',
      detectMessage: 'Μήνυμα εντοπισμού',
      revealOpts: 'Αποκάλυψη',
      revealArt: 'Εικόνα αποκάλυψης',
      tokenMod: 'TokenMod',
      api: 'Εντολές API',
      task: 'Εργασία',
      condition: 'Κατάσταση',
      locks: 'Συνδεδεμένες κλειδαριές',
      areaOfEffect: 'Περιοχή εφέ',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Όνομα παγίδας',
      type: 'Τύπος παγίδας (παγίδα ή κίνδυνος ή κρυμμένος εχθρός)',
      message: 'Μήνυμα όταν ενεργοποιείται',
      disabled: 'Απενεργοποιημένη;',
      gmOnly: 'Εμφάνιση μόνο στον GM;',
      notes: 'Μυστικές σημειώσεις για τον GM',
      triggerPaths: 'Περιοχή ενεργοποίησης',
      stopAt: 'Πού σταματούν τα tokens',
      ignores: 'Tokens που αγνοούνται',
      flying: 'Επηρεάζει ιπτάμενα tokens;',
      delay: 'Καθυστέρηση σε δευτερόλεπτα (κενό για καμία)',
      effectShape: 'Περιοχή επίδρασης',
      effectDistance: 'Ακτίνα έκρηξης',
      fxName: 'Όνομα ειδικού εφέ (κενό για κανένα)',
      fxOffset: 'Μετατόπιση αρχής εφέ [x y] σε τετράγωνα (προαιρετικό)',
      fxDirection: 'Κατεύθυνση εφέ [x y] σε τετράγωνα (προαιρετικό)',
      sound: 'Κομμάτι jukebox',
      triggers: 'Αλυσιδωτές παγίδες',
      destroyable: 'Διαγραφή της παγίδας μετά την ενεργοποίηση;',
      searchDist: 'Απόσταση παθητικής έρευνας (κενό για χωρίς όριο)',
      detectMessage: 'Μήνυμα όταν ένας χαρακτήρας την εντοπίζει',
      revealActivate: 'Αποκάλυψη κατά την ενεργοποίηση;',
      revealDetect: 'Αποκάλυψη κατά τον εντοπισμό;',
      revealLayer: 'Αποκάλυψη σε ποιο επίπεδο;',
      revealArt: 'Εικόνα που εμφανίζεται στην αποκάλυψη',
      tokenMod: 'Ορίσματα TokenMod (κενό για κανένα)',
      target: 'Εκτέλεση σε',
      when: 'Εκτέλεση όταν',
      api: 'Εντολές API (χωρισμένες με ;;)',
      sceneryReset: 'Αναίρεση κατά την επανόπλιση της παγίδας;',
      side: 'Αριθμός πλευράς',
      task: 'Εργασία TaskAutomation (κενό για καμία)',
      conditionName: 'Κατάσταση (κενό για καμία)',
      conditionRounds: 'Γύροι (κενό μέχρι να αφαιρεθεί)',
      locks: 'Συνδεδεμένες κλειδαριές',
      lockMargin:
        'Ενεργοποιείται όταν το ξεκλείδωμα αποτυγχάνει κατά τουλάχιστον (0 για κάθε αποτυχία)',
      aoeName: 'Περιοχή εφέ',
      aoeDirection: 'Κατεύθυνση [x y] σε τετράγωνα (προαιρετικό)',
      kaboomPower: 'Ισχύς KABOOM',
      kaboomRadius: 'Ακτίνα KABOOM',
      kaboomType: 'Τύπος KABOOM (προαιρετικό)',
      kaboomScatter: 'Διασπορά;',
      confirmReset: 'Επαναφορά όλων των ρυθμίσεων στις προεπιλογές;',
    },
    choices: {
      yes: 'Ναι',
      no: 'Όχι',
      selfRectangle: 'Αυτό το token (ορθογώνιο)',
      selfCircle: 'Αυτό το token (κύκλος)',
      selectedLines: 'Επιλεγμένες γραμμές',
      none: 'Κανένα',
      selectedTokens: 'Επιλεγμένα tokens',
      selectedTraps: 'Επιλεγμένες παγίδες',
      selectedLocks: 'Επιλεγμένες πόρτες και παράθυρα',
      self: 'Αυτό το token',
      burst: 'Έκρηξη',
      selectedShapes: 'Επιλεγμένα σχήματα',
    },
    values: {
      none: 'Κανένα',
      lines: '{count} γραμμή(-ές)',
      selfRectangle: 'Αυτό το token (ορθογώνιο)',
      selfCircle: 'Αυτό το token (κύκλος)',
      stop: {
        center: 'Στο κέντρο',
        edge: 'Στην άκρη',
        none: 'Χωρίς σταμάτημα',
      },
      tokens: '{count} token(s)',
      seconds: '{n} δευτ.',
      area: {
        self: 'Αυτό το token',
        burst: 'Έκρηξη',
      },
      shapes: '{count} σχήμα(-τα)',
      traps: '{count} παγίδα(-ες)',
      reveal: 'Κατά την ενεργοποίηση: {activate} • Κατά τον εντοπισμό: {detect} • Επίπεδο: {layer}',
      artLinked: '{count} token(s) εικόνας',
      noArt: 'Το ίδιο το token της παγίδας',
      rounds: '{n} γύρος(-οι)',
      untilRemoved: 'Μέχρι να αφαιρεθεί',
      lock: 'αποτυγχάνει κατά {margin}+',
    },
    layers: {
      map: 'Χάρτης',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Κάθε θύμα',
      once: 'Μία φορά',
      trigger: 'Το token που την πυροδότησε',
      trap: 'Το token της παγίδας',
      tokens: 'Επιλεγμένα tokens',
    },
    when: {
      always: 'Πάντα',
      affected: 'Επηρεάστηκε',
      hit: 'Χτύπημα',
      miss: 'Αστοχία',
      saveFailed: 'Απέτυχε τη σωτηρία',
      savePassed: 'Πέτυχε τη σωτηρία',
    },
    scenery: {
      hide: 'Απόκρυψη {count} token(s)',
      reveal: 'Εμφάνιση {count} token(s) στο {layer}',
      side: 'Γύρισμα {count} token(s) στην πλευρά {side}',
      resets: 'αναιρείται στην επανόπλιση',
    },
    buttons: {
      activate: 'Ενεργοποίηση',
      rearm: 'Επανόπλιση',
      resetDetection: 'Επαναφορά εντοπισμού',
      refresh: 'Ανανέωση',
      menu: 'Μενού',
      restoreSettings: 'Επαναφορά τελευταίων καλών ρυθμίσεων',
      remove: 'Αφαίρεση',
      sceneryHide: 'Απόκρυψη',
      sceneryReveal: 'Εμφάνιση',
      scenerySide: 'Πλευρά',
      trapMaker: 'TrapMaker',
      traps: 'Παγίδες',
      checkPage: 'Έλεγχος σελίδας',
      pending: 'Με καθυστέρηση',
      settings: 'Ρυθμίσεις',
      help: 'Βοήθεια',
      edit: 'Επεξεργασία',
      fire: 'Ενεργοποίηση τώρα',
      drop: 'Απόρριψη',
      change: 'Αλλαγή',
      resetSettings: 'Επαναφορά ρυθμίσεων',
      recreate: 'Δημιουργία ξανά',
      rearmAll: 'Επανόπλιση και επαναφορά εντοπισμού',
      rebuild: 'Αναδημιουργία εγγράφων',
    },
    menu: {
      page: 'Αυτή η σελίδα',
      traps: 'Παγίδες',
      armed: 'Οπλισμένες',
      noticed: 'Εντοπισμένες',
      pending: 'Με καθυστέρηση',
      theme: 'Θέμα',
      companions: 'Άλλα Mods',
      hint: 'Επίλεξε ένα token και πάτησε {macro} για να στήσεις μια παγίδα.',
      noTraps: 'Δεν υπάρχουν ακόμα παγίδες σε αυτή τη σελίδα.',
      checked: 'Ελέγχθηκαν {traps} παγίδα(-ες): {problems} πρόβλημα(-τα).',
      noPending: 'Δεν περιμένουν παγίδες με καθυστέρηση.',
      overdue: 'Εκπρόθεσμη (το sandbox επανεκκινήθηκε)',
    },
    settings: {
      language: 'Γλώσσα',
      announcer: 'Όνομα εκφωνητή',
      indicator: 'Σήμανση εντοπισμένης παγίδας',
      indicatorColour: 'Χρώμα σήμανσης (#rrggbb)',
      maxChainDepth: 'Μεγαλύτερη αλυσίδα παγίδων',
      outcomeTimeout: 'Δευτερόλεπτα αναμονής για αποτέλεσμα θέματος',
      diagnostics: 'Προειδοποιήσεις προβλημάτων',
      restartDelayed: 'Παγίδες με καθυστέρηση μετά από επανεκκίνηση',
    },
    settingValues: {
      indicator: {
        circle: 'Κύκλος και ping',
        ping: 'Μόνο ping',
        none: 'Καμία',
      },
      diagnostics: {
        gm: 'Ψίθυρος στον GM',
        off: 'Μόνο καταγραφή',
      },
      restartDelayed: {
        ask: 'Ερώτηση στον GM',
        activate: 'Ενεργοποίησέ τες',
        drop: 'Απόρριψέ τες',
      },
    },
    help: {
      menu: 'Εμφάνιση του μενού.',
      trapmaker: 'Άνοιγμα του TrapMaker στο επιλεγμένο token, κάνοντάς το παγίδα αν δεν είναι ήδη.',
      traps: 'Λίστα των παγίδων αυτής της σελίδας.',
      check: 'Έλεγχος κάθε παγίδας της σελίδας για γραμμές, σχήματα και tokens που λείπουν.',
      activate:
        'Ενεργοποίηση μιας παγίδας τώρα (--now παραλείπει την καθυστέρηση, --force ενεργοποιεί απενεργοποιημένη παγίδα).',
      rearm:
        'Επανόπλιση παγίδας: απόκρυψη όσων αποκάλυψε και επανενεργοποίησή της (--detection επαναφέρει και τον εντοπισμό, --no-scenery αφήνει το σκηνικό ως έχει).',
      reset: 'Επαναφορά εντοπισμού, ώστε οι χαρακτήρες να μπορούν να εντοπίσουν ξανά την παγίδα.',
      recreate: 'Δημιουργία ξανά μιας παγίδας που διαγράφηκε αφού ενεργοποιήθηκε.',
      pending: 'Λίστα των παγίδων με καθυστέρηση που ακόμα περιμένουν.',
      settings: 'Εμφάνιση των ρυθμίσεων.',
      setSetting: 'Αλλαγή μιας ρύθμισης.',
      lang: 'Αλλαγή της γλώσσας.',
      journal: 'Αναδημιουργία των εγγράφων Βοήθειας και Command Deck.',
      help: 'Εμφάνιση αυτών των εντολών.',
      more: 'Το έγγραφο «{help}» εξηγεί κάθε ρύθμιση παγίδας.',
    },
    deck: {
      menuTitle: 'Μενού',
      menuDesc:
        'Μενού, λίστα παγίδων, έλεγχος σελίδας, παγίδες με καθυστέρηση, ρυθμίσεις και βοήθεια.',
      selectedTitle: 'Επιλεγμένη παγίδα',
      selectedDesc: 'Επίλεξε πρώτα ένα token παγίδας.',
      toolsTitle: 'Εργαλεία',
      toolsDesc: 'Αναδημιούργησε αυτά τα έγγραφα μετά την αλλαγή γλώσσας.',
      footer: 'Η μακροεντολή {macro} ανοίγει το TrapMaker. Πλήρης οδηγός: «{help}».',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Κρυφές παγίδες, εναύσματα και παθητικός εντοπισμός',
      footer: 'Κουμπιά: «{deck}»',
      overview: {
        heading: 'Επισκόπηση',
        body: "Το It's a Trap! κρύβει παγίδες, μυστικές πόρτες και άλλες εκπλήξεις στο επίπεδο GM. Όταν ένα token περνά από το έναυσμα μιας παγίδας, η παγίδα ενεργοποιείται: σταματά το token, εμφανίζει μήνυμα, παίζει ήχους και εφέ, αλλάζει το σκηνικό και παραδίδει κάθε θύμα στο θέμα παγίδων για επιθέσεις, ρίψεις σωτηρίας και ζημιά. Καθώς κινούνται τα tokens, το θέμα επιτρέπει επίσης στους χαρακτήρες να εντοπίζουν παγίδες παθητικά. Επίλεξε ένα token και πάτησε τη μακροεντολή {macro} για να στήσεις μία.",
      },
      quickStart: {
        heading: 'Γρήγορη έναρξη',
        steps: [
          'Βάλε ένα token στον χάρτη εκεί όπου είναι η παγίδα.',
          'Επίλεξέ το και πάτησε τη μακροεντολή TrapMaker. Μετακινείται στο επίπεδο GM και παίρνει τον δείκτη ιστού αράχνης.',
          'Στο TrapMaker όρισε το μήνυμα, την περιοχή ενεργοποίησης και τι συμβαίνει όταν ενεργοποιείται.',
          'Μετακίνησε ένα token από πάνω της για να τη δοκιμάσεις, ή πάτησε Ενεργοποίηση.',
          'Πάτησε Επανόπλιση για να επαναφέρεις τα πάντα και να δοκιμάσεις ξανά.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'Το TrapMaker είναι η κάρτα ρυθμίσεων της παγίδας. Το κουμπί κάθε γραμμής ζητά τη νέα τιμή.',
          'Τα κουμπιά φέρουν το αναγνωριστικό της παγίδας, ώστε δύο GM να επεξεργάζονται δύο παγίδες ταυτόχρονα.',
          'Κάθε αλλαγή ελέγχεται πριν αποθηκευτεί. Μια αλλαγή που αποτυγχάνει αφήνει τις παλιές ρυθμίσεις και εξηγεί γιατί.',
          'Αν οι σημειώσεις GM έχουν χαλάσει, το TrapMaker το λέει και προσφέρει επαναφορά των τελευταίων ρυθμίσεων που λειτούργησαν.',
          'Μην επεξεργάζεσαι με το χέρι τις σημειώσεις GM μιας παγίδας: περιέχουν τις ρυθμίσεις της.',
        ],
      },
      triggers: {
        heading: 'Εναύσματα',
        points: [
          'Αυτό το token (ορθογώνιο ή κύκλος): η περιοχή του ίδιου του token της παγίδας είναι το έναυσμα.',
          'Επιλεγμένες γραμμές: επίλεξε μία ή περισσότερες γραμμές στην ίδια σελίδα και μετά Επιλεγμένες γραμμές. Ένα token που διασχίζει οποιαδήποτε από αυτές ενεργοποιεί την παγίδα.',
          'Κανένα: η παγίδα δεν ενεργοποιείται ποτέ με κίνηση. Χρησιμοποίησέ το για μυστικές πόρτες που μόνο εντοπίζονται.',
          'Σταμάτημα tokens: στο κέντρο της παγίδας, στην άκρη του εναύσματος ή καθόλου. Μια παγίδα με καθυστέρηση δεν σταματά ποτέ tokens.',
          'Τα ιπτάμενα tokens (ο δείκτης fluffy-wing) αγνοούνται, εκτός αν είναι ενεργό το Επηρεάζει ιπτάμενα.',
          'Καθυστέρηση: η παγίδα ενεργοποιείται μετά τα δευτερόλεπτα που δόθηκαν. Είναι απενεργοποιημένη όσο περιμένει, και η αναμονή επιβιώνει από επανεκκίνηση του sandbox.',
        ],
      },
      activation: {
        heading: 'Όταν ενεργοποιείται',
        points: [
          'Περιοχή επίδρασης: αυτό το token, μια έκρηξη της δοσμένης ακτίνας ή επιλεγμένα σχήματα. Τα σχήματα πρέπει να είναι γεμάτα και κλειστά, ώστε να πιάνουν τα tokens μέσα τους.',
          'Ήχος, ειδικά εφέ, περιοχή εφέ, KABOOM, αποκαλύψεις, σκηνικό, αλυσιδωτές παγίδες και εντολές μίας φοράς εκτελούνται μία φορά ανά ενεργοποίηση, όσα tokens κι αν πιαστούν.',
          'Κάθε token που πιάνεται περνά στο θέμα, που ρίχνει τις επιθέσεις ή τις σωτηρίες του και δείχνει το αποτέλεσμα.',
          'Μόνο GM: το μήνυμα και τα αποτελέσματα πηγαίνουν μόνο στον GM, και τα ορατά εφέ παραλείπονται.',
          'Διαγραφή μετά: το token της παγίδας διαγράφεται μόλις ενεργοποιηθεί. Η επανόπλιση προσφέρει να το δημιουργήσει ξανά.',
        ],
      },
      targets: {
        heading: 'Ενέργειες και στόχοι',
        points: [
          'Το TokenMod και οι εντολές API έχουν ο καθένας στόχο: κάθε θύμα, μία φορά, το token που την πυροδότησε, το token της παγίδας ή επιλεγμένα tokens.',
          'Οι εντολές σε κάθε θύμα μπορούν να περιμένουν το αποτέλεσμα: πάντα, επηρεάστηκε, χτύπημα, αστοχία, απέτυχε τη σωτηρία ή πέτυχε τη σωτηρία.',
          'Χώρισε πολλές εντολές API με ;; και χρησιμοποίησε τις λέξεις-κλειδιά παρακάτω για αναγνωριστικά.',
        ],
      },
      scenery: {
        heading: 'Σκηνικό',
        points: [
          'Οι ενέργειες σκηνικού αλλάζουν άλλα tokens όταν ενεργοποιείται η παγίδα: τα κρύβουν, τα εμφανίζουν στο επίπεδο χάρτη ή tokens, ή τα γυρίζουν σε άλλη πλευρά.',
          'Μια κρεμαστή γέφυρα, για παράδειγμα, γυρίζει στη σπασμένη πλευρά της. Το σκηνικό αλλάζει μία φορά, όχι μία φορά ανά θύμα.',
          'Σήμανε μια ενέργεια ως «αναιρείται στην επανόπλιση» για να επιστρέψει το token όταν οπλιστεί ξανά η παγίδα.',
          'Tokens με εικόνες του Marketplace δεν αλλάζουν πλευρά. Ανέβασε πρώτα τις εικόνες στη βιβλιοθήκη σου.',
        ],
      },
      detection: {
        heading: 'Εντοπισμός και αποκάλυψη',
        points: [
          'Καθώς κινούνται τα tokens, το θέμα ρίχνει παθητικές έρευνες για παγίδες που βλέπουν εντός της απόστασης έρευνας. Οι τοίχοι εμποδίζουν την όραση.',
          'Μια εντοπισμένη παγίδα παίρνει κύκλο και ping, και εμφανίζονται οι γραμμές ενεργοποίησης και τα σχήματά της.',
          'Η αποκάλυψη μετακινεί την παγίδα (ή την εικόνα της) σε ορατό επίπεδο όταν ενεργοποιείται ή εντοπίζεται.',
          'Με εικόνα αποκάλυψης, εμφανίζεται η εικόνα και το token της παγίδας μένει κρυφό και οπλισμένο.',
          'Η επαναφορά εντοπισμού αφαιρεί τον κύκλο, κρύβει ό,τι έδειξε ο εντοπισμός και επιτρέπει στους χαρακτήρες να εντοπίσουν ξανά την παγίδα.',
        ],
      },
      rearm: {
        heading: 'Επανόπλιση',
        points: [
          'Η επανόπλιση κρύβει ξανά ό,τι αποκάλυψε η παγίδα όταν ενεργοποιήθηκε και τη μεταφέρει πίσω στο επίπεδο GM.',
          'Ενεργοποιεί ξανά μια παγίδα που το Mod απενεργοποίησε για την καθυστέρησή της. Μια παγίδα που απενεργοποίησες εσύ μένει απενεργοποιημένη.',
          'Οι ενέργειες σκηνικού με σήμανση «αναιρείται στην επανόπλιση» επαναφέρουν τα tokens τους.',
          'Η Επανόπλιση και επαναφορά εντοπισμού κάνει και τα δύο μαζί.',
        ],
      },
      chains: {
        heading: 'Αλυσιδωτές παγίδες',
        points: [
          'Οι αλυσιδωτές παγίδες ενεργοποιούνται όταν ενεργοποιείται αυτή η παγίδα.',
          'Μια παγίδα που ενεργοποιείται ήδη στην αλυσίδα παραλείπεται, ώστε οι βρόχοι να μη συνεχίζονται για πάντα.',
          'Η ρύθμιση Μεγαλύτερη αλυσίδα παγίδων σταματά τις πολύ μεγάλες αλυσίδες.',
        ],
      },
      companions: {
        heading: 'Άλλα Mods',
        points: [
          'TokenMod: αλλάζει τα tokens που στοχεύει η παγίδα (δείκτες, μπάρες, φως).',
          'TaskAutomation: ξεκινά μια εργασία μία φορά ανά ενεργοποίηση. Η εργασία πρέπει να εκτελείται ως υπηρεσία GM. Της περνιούνται η παγίδα, το έναυσμα και τα επηρεασμένα tokens.',
          'Condition Tracker 1.3.0 ή νεότερο: προσθέτει μια κατάσταση σε κάθε επηρεασμένο token.',
          'Locksmith: συνδέει μια παγίδα με κλειδωμένη πόρτα ή παράθυρο. Ένα ξεκλείδωμα που αποτυγχάνει κατά τουλάχιστον το περιθώριο την ενεργοποιεί.',
          'ScriptCards: καλεί ένα script με την ενέργεια εντολών API και περνά αναγνωριστικά με τις λέξεις-κλειδιά.',
          'Combat Encounter Director 1.0.4 ή νεότερο: αποκαλύπτει, κρύβει ή ενισχύει επιλεγμένα tokens με μια εντολή API όπως !ced reveal --ids TARGET_ID.',
          'Areas of Effect και KABOOM: εμφανίζονται όταν είναι εγκατεστημένα.',
        ],
      },
      themes: {
        heading: 'Θέματα παγίδων',
        points: [
          'Ένα θέμα παγίδων προσθέτει ένα σύστημα παιχνιδιού: επιθέσεις, σωτηρίες, ζημιά και παθητικές έρευνες.',
          'Εγκατάστησε το θέμα του συστήματός σου. Χωρίς θέμα, το προεπιλεγμένο θέμα απλώς εμφανίζει το μήνυμα.',
          'Οι ρυθμίσεις θέματος εμφανίζονται στο TrapMaker κάτω από το Θέμα.',
          "Τα θέματα που γράφτηκαν για το It's a Trap! 3 συνεχίζουν να λειτουργούν.",
        ],
      },
      keywords: {
        heading: 'Λέξεις-κλειδιά εντολών',
        intro:
          'Οι εντολές API μπορούν να χρησιμοποιούν αυτές τις λέξεις-κλειδιά. Αντικαθίστανται πριν σταλεί η εντολή.',
        colKeyword: 'Λέξη-κλειδί',
        colDesc: 'Αντικαθίσταται από',
        rows: {
          TRAP_ID: 'Το αναγνωριστικό του token της παγίδας.',
          VICTIM_ID: 'Το αναγνωριστικό του token του θύματος.',
          VICTIM_CHAR_ID: 'Το αναγνωριστικό του χαρακτήρα του θύματος.',
          VICTIM_CHAR_NAME: 'Το όνομα του χαρακτήρα του θύματος.',
          TARGET_ID:
            'Το αναγνωριστικό του token-στόχου (το θύμα, το token που την πυροδότησε, η παγίδα ή ένα επιλεγμένο token).',
          TRIGGER_ID: 'Το αναγνωριστικό του token που πυροδότησε την παγίδα.',
          ACTIVATION_ID: 'Το αναγνωριστικό αυτής της ενεργοποίησης.',
          AFFECTED_IDS: 'Τα αναγνωριστικά όλων των επηρεασμένων tokens, χωρισμένα με κόμματα.',
          PAGE_ID: 'Το αναγνωριστικό της σελίδας της παγίδας.',
        },
      },
      commands: {
        heading: 'Εντολές',
        intro:
          'Μόνο οι GM μπορούν να χρησιμοποιούν αυτές τις εντολές. Μια παγίδα δηλώνεται με το αναγνωριστικό του token της ή με το όνομά της.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro: 'Άλλαξέ τες στην κάρτα ρυθμίσεων (!itsatrap settings).',
        colKey: 'Ρύθμιση',
        colDesc: 'Τι κάνει',
        rows: {
          language: 'Γλώσσα των καρτών συνομιλίας και των εγγράφων.',
          announcer: 'Όνομα που εμφανίζεται στα μηνύματα παγίδων στη συνομιλία.',
          indicator: 'Πώς σημαίνεται μια εντοπισμένη παγίδα: κύκλος και ping, μόνο ping ή τίποτα.',
          indicatorColour: 'Χρώμα του κύκλου εντοπισμένης παγίδας.',
          maxChainDepth:
            'Μέγιστος αριθμός παγίδων που μπορεί να ενεργοποιήσει μια αλυσίδα διαδοχικά.',
          outcomeTimeout:
            'Δευτερόλεπτα αναμονής για το αποτέλεσμα ενός θέματος πριν εκτελεστούν οι ενέργειες που εξαρτώνται από αυτό.',
          diagnostics: 'Αν τα προβλήματα ψιθυρίζονται στον GM ή μόνο καταγράφονται.',
          restartDelayed:
            'Τι γίνεται με τις παγίδες με καθυστέρηση που έληξαν ενώ το sandbox ήταν εκτός λειτουργίας.',
        },
      },
      api: {
        heading: 'Για δημιουργούς Mod',
        intro:
          'Άλλα Mods μπορούν να χρησιμοποιούν αυτές τις συναρτήσεις του αντικειμένου ItsATrap.',
        colFunction: 'Συνάρτηση',
        colDesc: 'Τι κάνει',
        rows: {
          activate:
            'Ενεργοποιεί μια παγίδα. Επιλογές: source, triggerToken, force, immediate, origin. Επιστρέφει το αναγνωριστικό ενεργοποίησης.',
          on: 'Ακούει για συμβάντα «activated» ή «outcome». Επιστρέφει μια συνάρτηση που σταματά την ακρόαση.',
          rearm: 'Οπλίζει ξανά μια παγίδα. Επιλογές: scenery, detection.',
          resetDetection: 'Επιτρέπει στους χαρακτήρες να εντοπίσουν ξανά την παγίδα.',
          lockPickFailed:
            'Αναφέρει αποτυχημένο ξεκλείδωμα ({lockId, tokenId, total, dc}). Ενεργοποιεί τις συνδεδεμένες παγίδες.',
          getTrapsOnPage: 'Επιστρέφει τις οπλισμένες παγίδες μιας σελίδας.',
          registerTheme: 'Καταχωρεί ένα θέμα παγίδων.',
        },
        events: [
          'activated: στέλνεται μία φορά ανά ενεργοποίηση, με το αναγνωριστικό ενεργοποίησης, την παγίδα, τη σελίδα, την πηγή, το token που την πυροδότησε και τα επηρεασμένα tokens.',
          'outcome: στέλνεται για κάθε στόχο όταν το θέμα αναφέρει αποτέλεσμα: hit, miss, saveFailed, savePassed, affected, unavailable ή error, με τη ζημιά και τους τύπους της.',
          'Τα !itsatrap activate, rearm και reset μπορούν να σταλούν και από Mods.',
        ],
      },
      upgrading: {
        heading: 'Αναβάθμιση από 3.x',
        points: [
          'Οι παγίδες κρατούν τις ρυθμίσεις τους: μένουν στις σημειώσεις GM, και οι δείκτες cobweb, interdiction, fluffy-wing και bleeding-eye σημαίνουν ό,τι και πριν.',
          'Ο ήχος, τα εφέ, το TokenMod, οι εντολές API και οι αλυσιδωτές παγίδες εκτελούνται πλέον μία φορά ανά ενεργοποίηση, όχι μία φορά ανά θύμα. Οι εντολές API που χρησιμοποιούσαν VICTIM_ID εκτελούνται ακόμα για κάθε θύμα.',
          'Η μακροεντολή TrapMaker στέλνει πλέον !itsatrap trapmaker. Οι παλιές μακροεντολές και τα κουμπιά λειτουργούν ακόμα.',
          'Τα θέματα παγίδων για 3.x συνεχίζουν να λειτουργούν.',
        ],
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'ERROR: invalid TrapEffect JSON: οι σημειώσεις GM άλλαξαν με το χέρι ή από άλλο Mod. Άνοιξε το TrapMaker και πάτησε Επαναφορά, ή στήσε ξανά την παγίδα.',
          'Δεν συμβαίνει τίποτα όταν κινείται ένα token: έλεγξε ότι η παγίδα είναι στο επίπεδο GM, έχει τον δείκτη ιστού αράχνης και δεν είναι απενεργοποιημένη, και ότι τα Token Collisions, Path Math και Vector Math είναι εγκατεστημένα.',
          'Οι επιλεγμένες γραμμές ή τα σχήματα απορρίπτονται: πρέπει να είναι σχέδια στην ίδια σελίδα, και τα σχήματα πρέπει να είναι γεμάτα και κλειστά.',
          'Χρησιμοποίησε το !itsatrap check για λίστα των προβλημάτων της σελίδας.',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Άλλαξε τη γλώσσα με !itsatrap lang ακολουθούμενο από έναν κωδικό αυτού του πίνακα.',
        colLanguage: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
        colCode: 'Κωδικός',
      },
      credits: {
        heading: 'Συντελεστές',
        original: 'Γράφτηκε από',
        jumpgate: 'Υποστήριξη Jumpgate από',
        maintainer: 'Έκδοση 4 από',
        support: 'Ανάφερε προβλήματα στα φόρουμ του Roll20 ή στο GitHub.',
      },
    },
  };

  var localeHe = {
    titles: {
      ready: "It's a Trap! מוכן.",
      menu: "It's a Trap!",
      traps: 'מלכודות בעמוד הזה',
      check: 'בדיקת מלכודות',
      pending: 'מלכודות מושהות',
      settings: "הגדרות It's a Trap!",
      help: "פקודות It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'דריכה מחדש',
    },
    messages: {
      readyHint:
        'בחרו אסימון ולחצו על המאקרו {macro} (או הקלידו !itsatrap trapmaker) כדי להפוך אותו למלכודת. הקלידו !itsatrap לתפריט.',
      upgraded:
        'עודכן לגרסה {version}. המלכודות שלכם שומרות על ההגדרות שלהן. חדש: דריכה מחדש, איפוס גילוי, פעולות תפאורה, מטרות עבור TokenMod ופקודות API, ובדיקות לקווי הדק ולצורות.',
      missingDependencies:
        "It's a Trap! צריך את ה-Mods האלה, שאינם מותקנים: {mods}. התקינו אותם מספריית ה-Mods.",
      madeTrap: 'האסימון הזה הוא עכשיו מלכודת. הוא הועבר לשכבת המנחה וקיבל את סמן קורי העכביש.',
      notSaved: 'לא נשמר.',
      savedWithWarnings: 'נשמר, אבל כדאי לבדוק את זה:',
      rearmed: '{trap} נדרכה מחדש. הוחזרו {moved} אובייקטים שנחשפו ו-{scenery} אסימוני תפאורה.',
      rearmEnabled: 'המלכודת כובתה בזמן שהמתינה להשהיה שלה. היא הופעלה שוב.',
      detectionReset: 'אפשר לגלות שוב את {trap}.',
      stillDisabled: 'המלכודת עדיין מושבתת. בטלו את "מושבתת" ב-TrapMaker כדי לדרוך אותה.',
      trapDeleted: 'המלכודת הזו נמחקה אחרי שהופעלה. צרו אותה מחדש מהעותק שנשמר בעת המחיקה.',
      recreated: '{trap} נוצרה מחדש. יש להגדיר מחדש מלכודות בשרשרת וקישורים שהפנו לאסימון הישן.',
      settingChanged: '{setting} הוא עכשיו {value}.',
      settingsReset: 'ההגדרות חזרו לברירת המחדל.',
      journalRebuilt: 'דפי המידע "{help}" ו-"{deck}" נבנו מחדש.',
    },
    errors: {
      gmOnly: 'רק מנחה יכול להשתמש בפקודה הזו.',
      selectToken: 'בחרו קודם אסימון.',
      trapNotFound: 'אין מלכודת "{trap}" בעמוד הזה.',
      nothingToRestore: 'אין הגדרות קודמות לשחזר.',
      noPending: 'המלכודת המושהית הזו כבר הופעלה או בוטלה.',
      badSetting: '"{value}" אינו ערך תקין עבור {setting}.',
      unknownCommand: 'פקודה לא מוכרת "{command}".',
      tryHelp: 'הקלידו !itsatrap help לרשימת הפקודות.',
      noTokensSelected: 'לא נבחרו אסימונים.',
      recreate: {
        noCopy: 'לא נשמר עותק של המלכודת הזו. אפשר ליצור מחדש רק מלכודות שנמחקו אחרי שהופעלו.',
        createFailed: 'Roll20 לא הצליח ליצור את האסימון מחדש. ייתכן שהתמונה שלו מהמרקטפלייס.',
      },
    },
    activation: {
      delayed: '{trap} תופעל בעוד {seconds} שניות.',
      delayedBy: '{who} הפעיל את {trap}. היא תופעל בעוד {seconds} שניות.',
      failed: {
        notFound: 'אין מלכודת "{trap}".',
        notATrap: '"{trap}" אינה מלכודת.',
        loop: '{trap} כבר מופעלת, ולכן השרשרת נעצרה שם.',
        tooDeep: 'יותר מדי מלכודות בשרשרת ב-{trap}, ולכן השרשרת נעצרה שם.',
        disabled: '{trap} מושבתת. בטלו את "מושבתת" ב-TrapMaker, או דרכו אותה מחדש.',
      },
    },
    config: {
      badJson: 'לא ניתן לקרוא את הגדרות המלכודת בהערות המנחה שלה, ליד: {near}',
      notObject: 'הערות המנחה של המלכודת אינן מכילות הגדרות מלכודת.',
      fixFirst:
        'תקנו קודם את הגדרות המלכודת: השתמשו בשחזור, או נקו את הערות המנחה והגדירו אותה מחדש.',
      themeBroke: 'ערכת הנושא {theme} השאירה את ההגדרות בלתי קריאות, ולכן השינוי בוטל.',
      badFields: 'להגדרות האלה יש ערכים שאי אפשר להשתמש בהם: {fields}',
      notSaved: 'לא ניתן לשמור את {trap}: {fields}',
    },
    checks: {
      configFallback: 'לא ניתן לקרוא את הערות המנחה ({detail}). נעשה שימוש בהגדרות האחרונות שעבדו.',
      configBroken: 'לא ניתן לקרוא את הערות המנחה ({detail}) ואין הגדרות קודמות לשימוש.',
      badField: 'להגדרה "{field}" יש ערך שאי אפשר להשתמש בו.',
      noTriggerLines: 'אזור ההדק מוגדר לקווים, אבל לא נבחרו קווים.',
      triggerMissing: 'קו הדק ({id}) כבר לא קיים.',
      triggerOtherPage: 'קו הדק ({id}) נמצא בעמוד אחר.',
      noAreaShapes: 'אזור ההפעלה מוגדר לצורות, אבל לא נבחרו צורות.',
      areaMissing: 'צורת הפעלה ({id}) כבר לא קיימת.',
      areaOtherPage: 'צורת הפעלה ({id}) נמצאת בעמוד אחר.',
      areaNotFilled: 'לצורת הפעלה ({id}) אין מילוי, ולכן רק קו המתאר שלה תופס אסימונים.',
      areaNotClosed: 'צורת הפעלה ({id}) אינה סגורה, ולכן רק קו המתאר שלה תופס אסימונים.',
      ignoreMissing: 'אסימון שמתעלמים ממנו ({id}) כבר לא קיים.',
      tokenMissing: 'אסימון שנבחר לפעולות ({id}) כבר לא קיים.',
      artMissing: 'אסימון תמונת חשיפה ({id}) כבר לא קיים.',
      sceneryMissing: 'אסימון תפאורה ({id}) כבר לא קיים.',
      chainMissing: 'מלכודת בשרשרת ({id}) כבר לא קיימת.',
      delayStops: 'למלכודת יש השהיה, ולכן אסימונים לא נעצרים כשהם מפעילים אותה.',
    },
    geometry: {
      notAPath: 'נבחר {type}. בחרו קווים או צורות שצוירו בכלי הציור.',
      otherPage: 'ציור שנבחר ({id}) נמצא בעמוד אחר.',
      noLines: 'בחרו קו אחד או יותר לשימוש כהדק.',
      notFilled: 'לצורה {id} אין מילוי. תנו לה צבע מילוי כדי שאסימונים בתוכה ייתפסו.',
      notClosed: 'הצורה {id} אינה סגורה. סגרו אותה כדי שאסימונים בתוכה ייתפסו.',
      noShapes: 'בחרו צורה ממולאת אחת או יותר לשימוש כאזור ההפעלה.',
    },
    problems: {
      notANumber: '"{value}" אינו מספר.',
      badChoice: '"{value}" אינו אחת מהאפשרויות.',
      badVector: '"{value}" אינו וקטור. השתמשו ב-[x y] או [x,y] במשבצות.',
      selectTokens: 'בחרו קודם את האסימונים, ואז לחצו על הכפתור.',
      selectTraps: 'בחרו קודם את אסימוני המלכודות האחרים, ואז לחצו על הכפתור.',
      selectLocks: 'בחרו קודם את הדלתות או החלונות הנעולים, ואז לחצו על הכפתור.',
      whenNeedsTargets: 'רק פעולות על הקורבנות יכולות להיות תלויות בתוצאה. הפעולה הזו רצה בכל פעם.',
      unknownProperty: 'הגדרת מלכודת לא מוכרת "{prop}".',
      badDice: '"{value}" אינו ביטוי קוביות ש-Roll20 יכול להטיל.',
    },
    diagnostics: {
      actionFailed: '{trap}: הפעולה {action} נכשלה: {error}',
      areaMissing: '{trap}: צורת ההפעלה {id} כבר לא קיימת.',
      triggerMissing: '{trap}: קו ההדק {id} כבר לא קיים.',
      artMissing: '{trap}: תמונת החשיפה {id} כבר לא קיימת.',
      commandFailed: 'הפקודה "{command}" נכשלה: {error}',
      companionFailed: '{mod} נכשל: {error}',
      companionMissing: '{mod} אינו מותקן, ולכן החלק הזה של המלכודת דולג.',
      conditionNoApi: '{mod} מותקן אבל עדיין לא יכול לקבל מצבים מ-Mods אחרים, ולכן המצב לא הוחל.',
      configBroken:
        '{trap}: לא ניתן לקרוא את הגדרות המלכודת ({detail}). פתחו את TrapMaker כדי לתקן אותן.',
      configFallback:
        '{trap}: לא ניתן לקרוא את הגדרות המלכודת ({detail}). נעשה שימוש בהגדרות האחרונות שעבדו.',
      delayedGone: 'מלכודת מושהית ({id}) נמחקה לפני שהופעלה.',
      error: 'משהו השתבש: {error}',
      fxFailed: 'לא ניתן להציג את האפקט המיוחד "{fx}": {error}',
      indicatorFailed: 'לא ניתן לצייר את העיגול של המלכודת שהתגלתה: {error}',
      listenerFailed: 'Mod שמאזין ל-"{event}" נכשל: {error}',
      loop: '{trap} כבר מופעלת, ולכן השרשרת נעצרה שם.',
      tooDeep: 'השרשרת ב-{trap} בעומק {depth} מלכודות, ולכן היא נעצרה שם.',
      marketplaceImage: '{name} משתמש בתמונה מהמרקטפלייס, ולכן אי אפשר לשנות את הצד שלו.',
      noSide: 'ל-{name} אין צד {side} (יש לו {count}).',
      outcomeError: '{trap}: ערכת הנושא דיווחה על שגיאה: {error}',
      sceneryMissing: '{trap}: אסימון התפאורה {id} כבר לא קיים.',
      soundMissing: 'אין רצועת ג׳וקבוקס בשם "{sound}".',
      taskRefused:
        'TaskAutomation לא הפעיל את המשימה "{task}" עבור {trap}. בדקו שהמשימה קיימת ושמותר ל-Mods להפעיל אותה.',
      themeFailed: 'ערכת הנושא למלכודות {theme} נכשלה: {error}',
    },
    state: {
      armed: 'דרוכה',
      disabled: 'מושבתת',
      revealed: 'נחשפה',
      noticed: 'התגלתה',
      waiting: 'ממתינה להשהיה',
    },
    sections: {
      core: 'מלכודת',
      trigger: 'הדק',
      activation: 'כשהיא מופעלת',
      detection: 'גילוי וחשיפה',
      actions: 'פעולות',
      scenery: 'תפאורה',
      companions: 'Mods אחרים',
      theme: 'ערכת נושא: {theme}',
    },
    hints: {
      trigger: 'כדי להשתמש בקווים כהדק, בחרו את הקווים ואז בחרו "קווים נבחרים".',
      area: 'כדי להשתמש בצורות כאזור, בחרו צורות ממולאות וסגורות ואז בחרו "צורות נבחרות".',
      tokensTarget: 'עבור המטרה "אסימונים נבחרים", בחרו את האסימונים לפני הלחיצה על הכפתור.',
      scenery:
        'בחרו את אסימוני התפאורה, ואז לחצו על הסתר, הצג או צד. התפאורה משתנה פעם אחת בכל הפעלה.',
    },
    props: {
      name: 'שם',
      type: 'סוג',
      message: 'הודעה',
      disabled: 'מושבתת',
      gmOnly: 'למנחה בלבד',
      notes: 'הערות סודיות',
      triggerPaths: 'אזור ההדק',
      stopAt: 'עצירת אסימונים',
      ignores: 'אסימונים שמתעלמים מהם',
      flying: 'משפיעה על מעופפים',
      delay: 'השהיה',
      effectShape: 'אזור ההפעלה',
      effectDistance: 'רדיוס הפיצוץ',
      fx: 'אפקטים מיוחדים',
      sound: 'צליל',
      triggers: 'מלכודות בשרשרת',
      destroyable: 'מחיקה לאחר מכן',
      searchDist: 'מרחק חיפוש',
      detectMessage: 'הודעת גילוי',
      revealOpts: 'חשיפה',
      revealArt: 'תמונת חשיפה',
      tokenMod: 'TokenMod',
      api: 'פקודות API',
      task: 'משימה',
      condition: 'מצב',
      locks: 'מנעולים מקושרים',
      areaOfEffect: 'אזור השפעה',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'שם המלכודת',
      type: 'סוג המלכודת (מלכודת או סכנה או אויב נסתר)',
      message: 'הודעה שמוצגת כשהיא מופעלת',
      disabled: 'מושבתת?',
      gmOnly: 'להציג רק למנחה?',
      notes: 'הערות סודיות למנחה',
      triggerPaths: 'אזור ההדק',
      stopAt: 'היכן אסימונים נעצרים',
      ignores: 'אסימונים שמתעלמים מהם',
      flying: 'משפיעה על אסימונים מעופפים?',
      delay: 'השהיה בשניות (ריק ללא השהיה)',
      effectShape: 'אזור ההפעלה',
      effectDistance: 'רדיוס הפיצוץ',
      fxName: 'שם האפקט המיוחד (ריק ללא אפקט)',
      fxOffset: 'היסט התחלת האפקט [x y] במשבצות (רשות)',
      fxDirection: 'כיוון האפקט [x y] במשבצות (רשות)',
      sound: 'רצועת ג׳וקבוקס',
      triggers: 'מלכודות בשרשרת',
      destroyable: 'למחוק את המלכודת אחרי שהופעלה?',
      searchDist: 'מרחק חיפוש פסיבי (ריק ללא הגבלה)',
      detectMessage: 'הודעה כשדמות מגלה אותה',
      revealActivate: 'לחשוף כשהיא מופעלת?',
      revealDetect: 'לחשוף כשהיא מתגלה?',
      revealLayer: 'לחשוף לאיזו שכבה?',
      revealArt: 'תמונה שמוצגת בחשיפה',
      tokenMod: 'ארגומנטים ל-TokenMod (ריק ללא)',
      target: 'להריץ על',
      when: 'להריץ כאשר',
      api: 'פקודות API (מופרדות ב-;;)',
      sceneryReset: 'לבטל כשהמלכודת נדרכת מחדש?',
      side: 'מספר הצד',
      task: 'משימת TaskAutomation (ריק ללא)',
      conditionName: 'מצב (ריק ללא)',
      conditionRounds: 'סבבים (ריק עד להסרה)',
      locks: 'מנעולים מקושרים',
      lockMargin: 'מופעלת כשהפריצה נכשלת לפחות ב- (0 לכל כישלון)',
      aoeName: 'אזור השפעה',
      aoeDirection: 'כיוון [x y] במשבצות (רשות)',
      kaboomPower: 'עוצמת KABOOM',
      kaboomRadius: 'רדיוס KABOOM',
      kaboomType: 'סוג KABOOM (רשות)',
      kaboomScatter: 'פיזור?',
      confirmReset: 'להחזיר כל הגדרה לברירת המחדל?',
    },
    choices: {
      yes: 'כן',
      no: 'לא',
      selfRectangle: 'האסימון הזה (מלבן)',
      selfCircle: 'האסימון הזה (עיגול)',
      selectedLines: 'קווים נבחרים',
      none: 'ללא',
      selectedTokens: 'אסימונים נבחרים',
      selectedTraps: 'מלכודות נבחרות',
      selectedLocks: 'דלתות וחלונות נבחרים',
      self: 'האסימון הזה',
      burst: 'פיצוץ',
      selectedShapes: 'צורות נבחרות',
    },
    values: {
      none: 'ללא',
      lines: '{count} קווים',
      selfRectangle: 'האסימון הזה (מלבן)',
      selfCircle: 'האסימון הזה (עיגול)',
      stop: {
        center: 'במרכז',
        edge: 'בקצה',
        none: 'לא לעצור',
      },
      tokens: '{count} אסימונים',
      seconds: '{n} שנ׳',
      area: {
        self: 'האסימון הזה',
        burst: 'פיצוץ',
      },
      shapes: '{count} צורות',
      traps: '{count} מלכודות',
      reveal: 'כשהיא מופעלת: {activate} • כשהיא מתגלה: {detect} • שכבה: {layer}',
      artLinked: '{count} אסימוני תמונה',
      noArt: 'אסימון המלכודת עצמו',
      rounds: '{n} סבבים',
      untilRemoved: 'עד להסרה',
      lock: 'נכשל ב-{margin}+',
    },
    layers: {
      map: 'מפה',
      objects: 'אסימונים',
    },
    targets: {
      victims: 'כל קורבן',
      once: 'פעם אחת',
      trigger: 'האסימון שהפעיל אותה',
      trap: 'אסימון המלכודת',
      tokens: 'אסימונים נבחרים',
    },
    when: {
      always: 'תמיד',
      affected: 'הושפע',
      hit: 'פגיעה',
      miss: 'החטאה',
      saveFailed: 'נכשל בהצלה',
      savePassed: 'הצליח בהצלה',
    },
    scenery: {
      hide: 'הסתר {count} אסימונים',
      reveal: 'הצג {count} אסימונים בשכבה {layer}',
      side: 'הפוך {count} אסימונים לצד {side}',
      resets: 'מבוטל בדריכה מחדש',
    },
    buttons: {
      activate: 'הפעל',
      rearm: 'דרוך מחדש',
      resetDetection: 'אפס גילוי',
      refresh: 'רענן',
      menu: 'תפריט',
      restoreSettings: 'שחזר את ההגדרות התקינות האחרונות',
      remove: 'הסר',
      sceneryHide: 'הסתר',
      sceneryReveal: 'הצג',
      scenerySide: 'צד',
      trapMaker: 'TrapMaker',
      traps: 'מלכודות',
      checkPage: 'בדוק עמוד',
      pending: 'מושהות',
      settings: 'הגדרות',
      help: 'עזרה',
      edit: 'ערוך',
      fire: 'הפעל עכשיו',
      drop: 'בטל',
      change: 'שנה',
      resetSettings: 'אפס הגדרות',
      recreate: 'צור מחדש',
      rearmAll: 'דרוך מחדש ואפס גילוי',
      rebuild: 'בנה מחדש את דפי המידע',
    },
    menu: {
      page: 'העמוד הזה',
      traps: 'מלכודות',
      armed: 'דרוכות',
      noticed: 'התגלו',
      pending: 'מושהות',
      theme: 'ערכת נושא',
      companions: 'Mods אחרים',
      hint: 'בחרו אסימון ולחצו על {macro} כדי להגדיר מלכודת.',
      noTraps: 'עדיין אין מלכודות בעמוד הזה.',
      checked: 'נבדקו {traps} מלכודות: {problems} בעיות.',
      noPending: 'אין מלכודות מושהות שממתינות.',
      overdue: 'באיחור (ה-sandbox הופעל מחדש)',
    },
    settings: {
      language: 'שפה',
      announcer: 'שם המכריז',
      indicator: 'סימון מלכודת שהתגלתה',
      indicatorColour: 'צבע הסימון (#rrggbb)',
      maxChainDepth: 'שרשרת המלכודות הארוכה ביותר',
      outcomeTimeout: 'שניות המתנה לתוצאת ערכת הנושא',
      diagnostics: 'אזהרות על בעיות',
      restartDelayed: 'מלכודות מושהות אחרי הפעלה מחדש',
    },
    settingValues: {
      indicator: {
        circle: 'עיגול ופינג',
        ping: 'פינג בלבד',
        none: 'ללא',
      },
      diagnostics: {
        gm: 'לחישה למנחה',
        off: 'רישום ביומן בלבד',
      },
      restartDelayed: {
        ask: 'לשאול את המנחה',
        activate: 'להפעיל אותן',
        drop: 'לבטל אותן',
      },
    },
    help: {
      menu: 'הצגת התפריט.',
      trapmaker: 'פתיחת TrapMaker על האסימון הנבחר, והפיכתו למלכודת אם הוא עדיין לא מלכודת.',
      traps: 'רשימת המלכודות בעמוד הזה.',
      check: 'בדיקת כל מלכודת בעמוד הזה לאיתור קווים, צורות ואסימונים חסרים.',
      activate: 'הפעלת מלכודת עכשיו (--now מדלג על ההשהיה, --force מפעיל מלכודת מושבתת).',
      rearm:
        'דריכת מלכודת מחדש: הסתרת מה שהיא חשפה והפעלתה מחדש (--detection מאפס גם את הגילוי, --no-scenery משאיר את התפאורה כפי שהיא).',
      reset: 'איפוס הגילוי, כדי שדמויות יוכלו לגלות את המלכודת שוב.',
      recreate: 'יצירה מחדש של מלכודת שנמחקה אחרי שהופעלה.',
      pending: 'רשימת המלכודות המושהות שעדיין ממתינות.',
      settings: 'הצגת ההגדרות.',
      setSetting: 'שינוי הגדרה.',
      lang: 'שינוי השפה.',
      journal: 'בנייה מחדש של דפי המידע של העזרה ושל Command Deck.',
      help: 'הצגת הפקודות האלה.',
      more: 'דף המידע "{help}" מסביר כל הגדרה של מלכודת.',
    },
    deck: {
      menuTitle: 'תפריט',
      menuDesc: 'תפריט, רשימת מלכודות, בדיקת עמוד, מלכודות מושהות, הגדרות ועזרה.',
      selectedTitle: 'מלכודת נבחרת',
      selectedDesc: 'בחרו קודם אסימון מלכודת.',
      toolsTitle: 'כלים',
      toolsDesc: 'בנו מחדש את דפי המידע האלה אחרי שינוי השפה.',
      footer: 'המאקרו {macro} פותח את TrapMaker. מדריך מלא: "{help}".',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'מלכודות נסתרות, הדקים וגילוי פסיבי',
      footer: 'כפתורים: "{deck}"',
      overview: {
        heading: 'סקירה',
        body: "It's a Trap! מסתיר מלכודות, דלתות סודיות והפתעות אחרות בשכבת המנחה. כשאסימון עובר דרך ההדק של מלכודת, המלכודת מופעלת: היא עוצרת את האסימון, מציגה הודעה, משמיעה צלילים ומציגה אפקטים, משנה את התפאורה, ומעבירה כל קורבן לערכת הנושא של המלכודות עבור התקפות, הצלות ונזק. בזמן שאסימונים זזים, ערכת הנושא גם מאפשרת לדמויות לגלות מלכודות באופן פסיבי. בחרו אסימון ולחצו על המאקרו {macro} כדי להגדיר מלכודת.",
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'הניחו אסימון על המפה במקום שבו נמצאת המלכודת.',
          'בחרו אותו ולחצו על המאקרו TrapMaker. הוא עובר לשכבת המנחה ומקבל את סמן קורי העכביש.',
          'ב-TrapMaker הגדירו את ההודעה, את אזור ההדק ואת מה שקורה כשהמלכודת מופעלת.',
          'הזיזו אסימון מעליה כדי לבדוק אותה, או לחצו על הפעל.',
          'לחצו על דרוך מחדש כדי להחזיר הכול למקומו ולנסות שוב.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker הוא כרטיס ההגדרות של המלכודת. הכפתור בכל שורה מבקש את הערך החדש.',
          'הכפתורים נושאים את מזהה המלכודת, כך ששני מנחים יכולים לערוך שתי מלכודות בו־זמנית.',
          'כל שינוי נבדק לפני שהוא נשמר. שינוי שנכשל משאיר את ההגדרות הישנות ומסביר למה.',
          'אם הערות המנחה פגומות, TrapMaker מודיע על כך ומציע לשחזר את ההגדרות האחרונות שעבדו.',
          'אל תערכו ידנית את הערות המנחה של מלכודת: הן מכילות את ההגדרות שלה.',
        ],
      },
      triggers: {
        heading: 'הדקים',
        points: [
          'האסימון הזה (מלבן או עיגול): השטח של אסימון המלכודת עצמו הוא ההדק.',
          'קווים נבחרים: בחרו קו אחד או יותר שצוירו באותו עמוד, ואז בחרו "קווים נבחרים". אסימון שחוצה אחד מהם מפעיל את המלכודת.',
          'ללא: המלכודת אף פעם לא מופעלת בתנועה. השתמשו בזה לדלתות סודיות שרק מתגלות.',
          'עצירת אסימונים: במרכז המלכודת, בקצה ההדק, או בכלל לא. מלכודת עם השהיה אף פעם לא עוצרת אסימונים.',
          'מתעלמים מאסימונים מעופפים (סמן fluffy-wing) אלא אם "משפיעה על מעופפים" מופעל.',
          'השהיה: המלכודת מופעלת אחרי מספר השניות שנקבע. היא כבויה בזמן ההמתנה, וההמתנה שורדת הפעלה מחדש של ה-sandbox.',
        ],
      },
      activation: {
        heading: 'כשהיא מופעלת',
        points: [
          'אזור ההפעלה: האסימון הזה, פיצוץ ברדיוס שנקבע, או צורות נבחרות. הצורות חייבות להיות ממולאות וסגורות כדי שאסימונים בתוכן ייתפסו.',
          'צליל, אפקטים מיוחדים, אזור השפעה, KABOOM, חשיפות, תפאורה, מלכודות בשרשרת ופקודות חד־פעמיות רצים פעם אחת בכל הפעלה, לא משנה כמה אסימונים נתפסו.',
          'כל אסימון שנתפס מועבר לערכת הנושא, שמטילה את ההתקפות או ההצלות שלו ומציגה את התוצאה.',
          'למנחה בלבד: ההודעה והתוצאות נשלחות רק למנחה, ואפקטים גלויים מדולגים.',
          'מחיקה לאחר מכן: אסימון המלכודת נמחק אחרי שהיא מופעלת. דריכה מחדש מציעה ליצור אותו מחדש.',
        ],
      },
      targets: {
        heading: 'פעולות ומטרות',
        points: [
          'ל-TokenMod ולפקודות API יש מטרה לכל אחד: כל קורבן, פעם אחת, האסימון שהפעיל אותה, אסימון המלכודת, או אסימונים נבחרים.',
          'פקודות על כל קורבן יכולות להיות תלויות בתוצאה: תמיד, הושפע, פגיעה, החטאה, נכשל בהצלה או הצליח בהצלה.',
          'הפרידו כמה פקודות API באמצעות ;; והשתמשו במילות המפתח שלמטה עבור מזהים.',
        ],
      },
      scenery: {
        heading: 'תפאורה',
        points: [
          'פעולות תפאורה משנות אסימונים אחרים כשהמלכודת מופעלת: מסתירות אותם, מציגות אותם בשכבת המפה או האסימונים, או הופכות אותם לצד אחר.',
          'גשר חבלים, למשל, הופך לצד השבור שלו. התפאורה משתנה פעם אחת, לא פעם לכל קורבן.',
          'סמנו פעולה כ"מבוטל בדריכה מחדש" כדי להחזיר את האסימון כשהמלכודת נדרכת מחדש.',
          'אסימונים עם תמונות מהמרקטפלייס לא יכולים להחליף צד. העלו קודם את התמונות לספרייה שלכם.',
        ],
      },
      detection: {
        heading: 'גילוי וחשיפה',
        points: [
          'בזמן שאסימונים זזים, ערכת הנושא מטילה חיפושים פסיביים עבור מלכודות שהם רואים בתוך מרחק החיפוש. קירות חוסמים ראייה.',
          'מלכודת שהתגלתה מקבלת עיגול ופינג, וקווי ההדק והצורות שלה מוצגים.',
          'חשיפה מעבירה את המלכודת (או את התמונה שלה) לשכבה גלויה כשהיא מופעלת או מתגלה.',
          'עם תמונת חשיפה, התמונה מוצגת ואסימון המלכודת נשאר נסתר ודרוך.',
          'איפוס גילוי מסיר את העיגול, מסתיר את מה שהגילוי הציג, ומאפשר לדמויות לגלות את המלכודת שוב.',
        ],
      },
      rearm: {
        heading: 'דריכה מחדש',
        points: [
          'דריכה מחדש מסתירה שוב את מה שהמלכודת חשפה כשהופעלה ומחזירה אותה לשכבת המנחה.',
          'היא מפעילה מחדש מלכודת שה-Mod כיבה בגלל ההשהיה שלה. מלכודת שאתם השבתתם נשארת מושבתת.',
          'פעולות תפאורה שסומנו "מבוטל בדריכה מחדש" מחזירות את האסימונים שלהן.',
          '"דרוך מחדש ואפס גילוי" עושה את שניהם בבת אחת.',
        ],
      },
      chains: {
        heading: 'מלכודות בשרשרת',
        points: [
          'מלכודות בשרשרת מופעלות כשהמלכודת הזו מופעלת.',
          'מלכודת שכבר מופעלת בשרשרת מדולגת, כך שלולאות לא יכולות לרוץ לנצח.',
          'ההגדרה "שרשרת המלכודות הארוכה ביותר" עוצרת שרשראות ארוכות מאוד.',
        ],
      },
      companions: {
        heading: 'Mods אחרים',
        points: [
          'TokenMod: שינוי האסימונים שהמלכודת מכוונת אליהם (סמנים, פסים, אור).',
          'TaskAutomation: הפעלת משימה פעם אחת בכל הפעלה. המשימה חייבת לרוץ כשירות של המנחה. המלכודת, האסימון המפעיל והאסימונים שהושפעו מועברים אליה.',
          'Condition Tracker 1.3.0 ואילך: הוספת מצב לכל אסימון שהושפע.',
          'Locksmith: קישור מלכודת לדלת או לחלון נעולים. פריצה שנכשלת לפחות בשולי הכישלון שנקבעו מפעילה אותה.',
          'ScriptCards: קריאה לסקריפט באמצעות פעולת פקודות API והעברת מזהים באמצעות מילות המפתח.',
          'Combat Encounter Director 1.0.4 ואילך: חשיפה, הסתרה או תגבור של אסימונים נבחרים באמצעות פקודת API כגון !ced reveal --ids TARGET_ID.',
          'Areas of Effect ו-KABOOM: מוצגים כשהם מותקנים.',
        ],
      },
      themes: {
        heading: 'ערכות נושא למלכודות',
        points: [
          'ערכת נושא למלכודות מוסיפה שיטת משחק: התקפות, הצלות, נזק וחיפושים פסיביים.',
          'התקינו את ערכת הנושא של השיטה שלכם. בלי ערכת נושא, ערכת ברירת המחדל רק מציגה את ההודעה.',
          'הגדרות ערכת הנושא מופיעות ב-TrapMaker תחת "ערכת נושא".',
          "ערכות נושא שנכתבו עבור It's a Trap! 3 ממשיכות לעבוד.",
        ],
      },
      keywords: {
        heading: 'מילות מפתח לפקודות',
        intro: 'פקודות API יכולות להשתמש במילות המפתח האלה. הן מוחלפות לפני שהפקודה נשלחת.',
        colKeyword: 'מילת מפתח',
        colDesc: 'מוחלפת ב',
        rows: {
          TRAP_ID: 'מזהה אסימון המלכודת.',
          VICTIM_ID: 'מזהה האסימון של הקורבן.',
          VICTIM_CHAR_ID: 'מזהה הדמות של הקורבן.',
          VICTIM_CHAR_NAME: 'שם הדמות של הקורבן.',
          TARGET_ID: 'מזהה אסימון המטרה (הקורבן, האסימון שהפעיל אותה, המלכודת או אסימון נבחר).',
          TRIGGER_ID: 'מזהה האסימון שהפעיל את המלכודת.',
          ACTIVATION_ID: 'מזהה ההפעלה הזו.',
          AFFECTED_IDS: 'המזהים של כל האסימונים שהושפעו, מופרדים בפסיקים.',
          PAGE_ID: 'מזהה העמוד של המלכודת.',
        },
      },
      commands: {
        heading: 'פקודות',
        intro:
          'רק מנחים יכולים להשתמש בפקודות האלה. אפשר לציין מלכודת לפי מזהה האסימון שלה או לפי השם שלה.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        intro: 'שנו את אלה בכרטיס ההגדרות (!itsatrap settings).',
        colKey: 'הגדרה',
        colDesc: 'מה היא עושה',
        rows: {
          language: 'שפת כרטיסי הצ׳אט ודפי המידע.',
          announcer: 'השם שמוצג על הודעות מלכודת בצ׳אט.',
          indicator: 'איך מסומנת מלכודת שהתגלתה: עיגול ופינג, פינג בלבד, או כלום.',
          indicatorColour: 'צבע העיגול של מלכודת שהתגלתה.',
          maxChainDepth: 'המספר המרבי של מלכודות ששרשרת יכולה להפעיל ברצף.',
          outcomeTimeout: 'שניות המתנה לתוצאה של ערכת הנושא לפני הרצת פעולות שתלויות בה.',
          diagnostics: 'האם בעיות נלחשות למנחה או רק נרשמות ביומן.',
          restartDelayed: 'מה קורה למלכודות מושהות שמועדן הגיע בזמן שה-sandbox היה מושבת.',
        },
      },
      api: {
        heading: 'למפתחי Mods',
        intro: 'Mods אחרים יכולים להשתמש בפונקציות האלה באובייקט ItsATrap.',
        colFunction: 'פונקציה',
        colDesc: 'מה היא עושה',
        rows: {
          activate:
            'מפעילה מלכודת. אפשרויות: source, triggerToken, force, immediate, origin. מחזירה את מזהה ההפעלה.',
          on: 'מאזינה לאירועי "activated" או "outcome". מחזירה פונקציה שמפסיקה את ההאזנה.',
          rearm: 'דורכת מלכודת מחדש. אפשרויות: scenery, detection.',
          resetDetection: 'מאפשרת לדמויות לגלות את המלכודת שוב.',
          lockPickFailed:
            'מדווחת על פריצה שנכשלה ({lockId, tokenId, total, dc}). מפעילה מלכודות מקושרות.',
          getTrapsOnPage: 'מחזירה את המלכודות הדרוכות בעמוד.',
          registerTheme: 'רושמת ערכת נושא למלכודות.',
        },
        events: [
          'activated: נשלח פעם אחת בכל הפעלה, עם מזהה ההפעלה, המלכודת, העמוד, המקור, האסימון שהפעיל אותה והאסימונים שהושפעו.',
          'outcome: נשלח עבור כל מטרה כשערכת הנושא מדווחת על תוצאה: hit, miss, saveFailed, savePassed, affected, unavailable או error, עם הנזק וסוגיו.',
          'גם Mods יכולים לשלוח את !itsatrap activate, rearm ו-reset.',
        ],
      },
      upgrading: {
        heading: 'שדרוג מגרסה 3.x',
        points: [
          'המלכודות שומרות על ההגדרות שלהן: הן נשארות בהערות המנחה, והסמנים cobweb, interdiction, fluffy-wing ו-bleeding-eye ממשיכים לסמן את מה שסימנו.',
          'צליל, אפקטים, TokenMod ופקודות API ומלכודות בשרשרת רצים עכשיו פעם אחת בכל הפעלה, ולא פעם לכל קורבן. פקודות API שהשתמשו ב-VICTIM_ID עדיין רצות עבור כל קורבן.',
          'המאקרו TrapMaker שולח עכשיו !itsatrap trapmaker. מאקרואים וכפתורים ישנים עדיין עובדים.',
          'ערכות נושא למלכודות עבור 3.x ממשיכות לעבוד.',
        ],
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'ERROR: invalid TrapEffect JSON: הערות המנחה שונו ידנית או על ידי Mod אחר. פתחו את TrapMaker ולחצו על שחזור, או הגדירו את המלכודת מחדש.',
          'שום דבר לא קורה כשאסימון זז: בדקו שהמלכודת נמצאת בשכבת המנחה, יש לה את סמן קורי העכביש והיא אינה מושבתת, ושה-Mods Token Collisions, Path Math ו-Vector Math מותקנים.',
          'קווים או צורות נבחרים נדחים: הם חייבים להיות ציורים באותו עמוד, וצורות חייבות להיות ממולאות וסגורות.',
          'השתמשו ב-!itsatrap check כדי לראות את הבעיות בעמוד.',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'שנו את השפה עם !itsatrap lang ואחריו קוד מהטבלה הזו.',
        colLanguage: 'שפה',
        colNative: 'שם בשפת המקור',
        colCode: 'קוד',
      },
      credits: {
        heading: 'קרדיטים',
        original: 'נכתב על ידי',
        jumpgate: 'תמיכה ב-Jumpgate על ידי',
        maintainer: 'גרסה 4 על ידי',
        support: 'דווחו על בעיות בפורומים של Roll20 או ב-GitHub.',
      },
    },
  };

  var localeHu = {
    titles: {
      ready: "Az It's a Trap! készen áll.",
      menu: "It's a Trap!",
      traps: 'Csapdák ezen az oldalon',
      check: 'Csapdaellenőrzés',
      pending: 'Késleltetett csapdák',
      settings: "It's a Trap! beállítások",
      help: "It's a Trap! parancsok",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Újraélesítés',
    },
    messages: {
      readyHint:
        'Jelölj ki egy tokent, és kattints a(z) {macro} makróra (vagy írd be: !itsatrap trapmaker), hogy csapda legyen belőle. A menühöz írd be: !itsatrap.',
      upgraded:
        'Frissítve: {version}. A csapdák megtartják a beállításaikat. Újdonságok: újraélesítés, észlelés visszaállítása, díszletműveletek, célpontok a TokenMod és az API-parancsok számára, valamint a kioldó vonalak és alakzatok ellenőrzése.',
      missingDependencies:
        "Az It's a Trap! működéséhez ezek a Modok kellenek, de nincsenek telepítve: {mods}. Telepítsd őket a Mod-könyvtárból.",
      madeTrap: 'Ez a token most már csapda. Átkerült a KM rétegre, és megkapta a pókháló jelölőt.',
      notSaved: 'Nincs mentve.',
      savedWithWarnings: 'Mentve, de ezt nézd meg:',
      rearmed:
        '{trap}: újraélesítve. Visszarakva: {moved} felfedett objektum és {scenery} díszlettoken.',
      rearmEnabled:
        'A csapda ki volt kapcsolva, amíg a késleltetésére várt. Most újra be van kapcsolva.',
      detectionReset: '{trap}: újra észrevehető.',
      stillDisabled:
        'A csapda még mindig ki van kapcsolva. Kapcsold ki a Kikapcsolva opciót a TrapMakerben az élesítéshez.',
      trapDeleted:
        'Ez a csapda elsülése után törlődött. Hozd létre újra a törléskor megőrzött másolatból.',
      recreated:
        '{trap}: újra létrehozva. A láncolt csapdákat és a régi tokenre mutató kapcsolatokat újra be kell állítani.',
      settingChanged: '{setting} új értéke: {value}.',
      settingsReset: 'A beállítások visszaálltak az alapértékekre.',
      journalRebuilt: 'A(z) „{help}” és „{deck}” jegyzetek újra elkészültek.',
    },
    errors: {
      gmOnly: 'Ezt a parancsot csak KM használhatja.',
      selectToken: 'Előbb jelölj ki egy tokent.',
      trapNotFound: 'Nincs „{trap}” nevű csapda ezen az oldalon.',
      nothingToRestore: 'Nincsenek korábbi beállítások, amelyeket vissza lehetne állítani.',
      noPending: 'Ez a késleltetett csapda már elsült, vagy elvetették.',
      badSetting: '„{value}” nem érvényes érték ehhez: {setting}.',
      unknownCommand: 'Ismeretlen parancs: „{command}”.',
      tryHelp: 'A parancsok listájához írd be: !itsatrap help.',
      noTokensSelected: 'Nincs kijelölt token.',
      recreate: {
        noCopy:
          'Ennek a csapdának nem maradt meg másolata. Csak az elsülésük után törölt csapdák hozhatók létre újra.',
        createFailed:
          'A Roll20 nem tudta újra létrehozni a tokent. Lehet, hogy a képe a piactérről származik.',
      },
    },
    activation: {
      delayed: '{trap}: elsül {seconds} másodperc múlva.',
      delayedBy: '{who} kioldotta ezt: {trap}. Elsül {seconds} másodperc múlva.',
      failed: {
        notFound: 'Nincs „{trap}” nevű csapda.',
        notATrap: '„{trap}” nem csapda.',
        loop: '{trap}: már éppen elsül, ezért a lánc itt megállt.',
        tooDeep: 'Túl sok csapda van a láncban ennél: {trap}, ezért a lánc itt megállt.',
        disabled:
          '{trap}: ki van kapcsolva. Kapcsold ki a Kikapcsolva opciót a TrapMakerben, vagy élesítsd újra.',
      },
    },
    config: {
      badJson: 'A csapda KM-jegyzetekben tárolt beállításai nem olvashatók itt: {near}',
      notObject: 'A csapda KM-jegyzetei nem tartalmaznak csapdabeállításokat.',
      fixFirst:
        'Előbb javítsd a csapda beállításait: használd a Visszaállítás gombot, vagy töröld a KM-jegyzeteket, és állítsd be újra.',
      themeBroke:
        'A(z) {theme} téma olvashatatlanná tette a beállításokat, ezért a módosítás visszavonva.',
      badFields: 'Ezeknek a beállításoknak használhatatlan az értéke: {fields}',
      notSaved: 'Nem sikerült menteni: {trap}: {fields}',
    },
    checks: {
      configFallback:
        'A KM-jegyzetek nem olvashatók ({detail}). Az utolsó működő beállítások vannak használatban.',
      configBroken: 'A KM-jegyzetek nem olvashatók ({detail}), és nincsenek korábbi beállítások.',
      badField: 'A(z) „{field}” beállítás értéke nem használható.',
      noTriggerLines: 'A kioldási terület vonalakra van állítva, de nincs kiválasztva vonal.',
      triggerMissing: 'Egy kioldó vonal ({id}) már nem létezik.',
      triggerOtherPage: 'Egy kioldó vonal ({id}) másik oldalon van.',
      noAreaShapes: 'Az aktiválási terület alakzatokra van állítva, de nincs kiválasztva alakzat.',
      areaMissing: 'Egy aktiválási alakzat ({id}) már nem létezik.',
      areaOtherPage: 'Egy aktiválási alakzat ({id}) másik oldalon van.',
      areaNotFilled:
        'Egy aktiválási alakzatnak ({id}) nincs kitöltése, ezért csak a körvonala fogja meg a tokeneket.',
      areaNotClosed:
        'Egy aktiválási alakzat ({id}) nincs lezárva, ezért csak a körvonala fogja meg a tokeneket.',
      ignoreMissing: 'Egy figyelmen kívül hagyott token ({id}) már nem létezik.',
      tokenMissing: 'Egy műveletekhez kiválasztott token ({id}) már nem létezik.',
      artMissing: 'Egy felfedéskor megjelenő képtoken ({id}) már nem létezik.',
      sceneryMissing: 'Egy díszlettoken ({id}) már nem létezik.',
      chainMissing: 'Egy láncolt csapda ({id}) már nem létezik.',
      delayStops: 'A csapdának késleltetése van, ezért a tokenek nem állnak meg, amikor kioldják.',
    },
    geometry: {
      notAPath:
        'Egy {type} van kijelölve. Rajzeszközökkel rajzolt vonalakat vagy alakzatokat jelölj ki.',
      otherPage: 'Egy kijelölt rajz ({id}) másik oldalon van.',
      noLines: 'Jelölj ki egy vagy több vonalat kioldónak.',
      notFilled:
        'A(z) {id} alakzatnak nincs kitöltése. Adj neki kitöltőszínt, hogy a benne lévő tokeneket is megfogja.',
      notClosed:
        'A(z) {id} alakzat nincs lezárva. Zárd le, hogy a benne lévő tokeneket is megfogja.',
      noShapes: 'Jelölj ki egy vagy több kitöltött alakzatot aktiválási területnek.',
    },
    problems: {
      notANumber: '„{value}” nem szám.',
      badChoice: '„{value}” nem szerepel a választható lehetőségek között.',
      badVector: '„{value}” nem vektor. Használd ezt: [x y] vagy [x,y], mezőkben.',
      selectTokens: 'Előbb jelöld ki a tokeneket, aztán kattints a gombra.',
      selectTraps: 'Előbb jelöld ki a többi csapdatokent, aztán kattints a gombra.',
      selectLocks: 'Előbb jelöld ki a zárt ajtókat vagy ablakokat, aztán kattints a gombra.',
      whenNeedsTargets:
        'Csak az áldozatokon végzett műveletek függhetnek az eredménytől. Ez minden alkalommal lefut.',
      unknownProperty: 'Ismeretlen csapdabeállítás: „{prop}”.',
      badDice: '„{value}” nem olyan kockakifejezés, amelyet a Roll20 dobni tud.',
    },
    diagnostics: {
      actionFailed: '{trap}: a(z) {action} művelet nem sikerült: {error}',
      areaMissing: '{trap}: a(z) {id} aktiválási alakzat már nem létezik.',
      triggerMissing: '{trap}: a(z) {id} kioldó vonal már nem létezik.',
      artMissing: '{trap}: a(z) {id} felfedési kép már nem létezik.',
      commandFailed: 'A(z) „{command}” parancs nem sikerült: {error}',
      companionFailed: '{mod}: hiba történt: {error}',
      companionMissing: '{mod}: nincs telepítve, ezért a csapda ezen része kimaradt.',
      conditionNoApi:
        '{mod}: telepítve van, de még nem tud más Modoktól állapotokat fogadni, ezért az állapot nem került fel.',
      configBroken:
        '{trap}: a csapda beállításai nem olvashatók ({detail}). Nyisd meg a TrapMakert a javításhoz.',
      configFallback:
        '{trap}: a csapda beállításai nem olvashatók ({detail}). Az utolsó működő beállítások lettek használva.',
      delayedGone: 'Egy késleltetett csapda ({id}) törlődött, mielőtt elsült volna.',
      error: 'Valami hiba történt: {error}',
      fxFailed: 'A(z) „{fx}” speciális effekt nem játszható le: {error}',
      indicatorFailed: 'Nem sikerült megrajzolni az észrevett csapda körét: {error}',
      listenerFailed: 'Egy „{event}” eseményre figyelő Mod hibát jelzett: {error}',
      loop: '{trap}: már éppen elsül, ezért a lánc itt megállt.',
      tooDeep: 'A lánc ennél: {trap} {depth} csapda mély, ezért itt megállt.',
      marketplaceImage: '{name}: piactéri képet használ, ezért az oldala nem változtatható.',
      noSide: '{name}: nincs {side}. oldala ({count} oldala van).',
      outcomeError: '{trap}: a téma hibát jelzett: {error}',
      sceneryMissing: '{trap}: a(z) {id} díszlettoken már nem létezik.',
      soundMissing: 'Nincs „{sound}” nevű jukebox-szám.',
      taskRefused:
        'A TaskAutomation nem indította el a(z) „{task}” feladatot ehhez: {trap}. Ellenőrizd, hogy a feladat létezik, és Modok elindíthatják.',
      themeFailed: 'A(z) {theme} csapdatéma hibát jelzett: {error}',
    },
    state: {
      armed: 'Élesítve',
      disabled: 'Kikapcsolva',
      revealed: 'Felfedve',
      noticed: 'Észrevéve',
      waiting: 'Késleltetésre vár',
    },
    sections: {
      core: 'Csapda',
      trigger: 'Kioldó',
      activation: 'Amikor elsül',
      detection: 'Észlelés és felfedés',
      actions: 'Műveletek',
      scenery: 'Díszlet',
      companions: 'Más Modok',
      theme: 'Téma: {theme}',
    },
    hints: {
      trigger:
        'Ha vonalakat akarsz kioldónak, jelöld ki őket, majd válaszd a „Kijelölt vonalak” lehetőséget.',
      area: 'Ha alakzatokat akarsz területnek, jelölj ki kitöltött, zárt alakzatokat, majd válaszd a „Kijelölt alakzatok” lehetőséget.',
      tokensTarget:
        'A „kiválasztott tokenek” célponthoz jelöld ki a tokeneket, mielőtt a gombra kattintasz.',
      scenery:
        'Jelöld ki a díszlettokeneket, majd kattints az Elrejt, Megjelenít vagy Oldal gombra. A díszlet aktiválásonként egyszer változik.',
    },
    props: {
      name: 'Név',
      type: 'Típus',
      message: 'Üzenet',
      disabled: 'Kikapcsolva',
      gmOnly: 'Csak KM',
      notes: 'Titkos jegyzetek',
      triggerPaths: 'Kioldási terület',
      stopAt: 'Tokenek megállítása',
      ignores: 'Figyelmen kívül hagyott tokenek',
      flying: 'Repülőkre is hat',
      delay: 'Késleltetés',
      effectShape: 'Aktiválási terület',
      effectDistance: 'Robbanás sugara',
      fx: 'Speciális effektek',
      sound: 'Hang',
      triggers: 'Láncolt csapdák',
      destroyable: 'Törlés utána',
      searchDist: 'Keresési távolság',
      detectMessage: 'Észlelési üzenet',
      revealOpts: 'Felfedés',
      revealArt: 'Felfedési kép',
      tokenMod: 'TokenMod',
      api: 'API-parancsok',
      task: 'Feladat',
      condition: 'Állapot',
      locks: 'Kapcsolt zárak',
      areaOfEffect: 'Hatásterület',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Csapda neve',
      type: 'Csapda típusa (csapda vagy veszély vagy rejtett ellenség)',
      message: 'Elsüléskor megjelenő üzenet',
      disabled: 'Kikapcsolva?',
      gmOnly: 'Csak a KM lássa?',
      notes: 'Titkos jegyzetek a KM-nek',
      triggerPaths: 'Kioldási terület',
      stopAt: 'Hol álljanak meg a tokenek',
      ignores: 'Figyelmen kívül hagyott tokenek',
      flying: 'Hat a repülő tokenekre?',
      delay: 'Késleltetés másodpercben (üres: nincs)',
      effectShape: 'Aktiválási terület',
      effectDistance: 'Robbanás sugara',
      fxName: 'Speciális effekt neve (üres: nincs)',
      fxOffset: 'Effekt kezdőpont eltolása [x y] mezőkben (nem kötelező)',
      fxDirection: 'Effekt iránya [x y] mezőkben (nem kötelező)',
      sound: 'Jukebox-szám',
      triggers: 'Láncolt csapdák',
      destroyable: 'Törlődjön a csapda elsülés után?',
      searchDist: 'Passzív keresési távolság (üres: nincs korlát)',
      detectMessage: 'Üzenet egy karakter általi észleléskor',
      revealActivate: 'Felfedés elsüléskor?',
      revealDetect: 'Felfedés észrevételkor?',
      revealLayer: 'Melyik rétegre kerüljön felfedéskor?',
      revealArt: 'Felfedéskor megjelenő kép',
      tokenMod: 'TokenMod argumentumok (üres: nincs)',
      target: 'Kire fusson',
      when: 'Mikor fusson',
      api: 'API-parancsok (elválasztó: ;;)',
      sceneryReset: 'Visszavonás a csapda újraélesítésekor?',
      side: 'Oldal száma',
      task: 'TaskAutomation feladat (üres: nincs)',
      conditionName: 'Állapot (üres: nincs)',
      conditionRounds: 'Körök (üres: eltávolításig)',
      locks: 'Kapcsolt zárak',
      lockMargin: 'Elsül ha a zárnyitás legalább ennyivel bukik el (0: bármilyen kudarc)',
      aoeName: 'Hatásterület',
      aoeDirection: 'Irány [x y] mezőkben (nem kötelező)',
      kaboomPower: 'KABOOM erő',
      kaboomRadius: 'KABOOM sugár',
      kaboomType: 'KABOOM típus (nem kötelező)',
      kaboomScatter: 'Szórás?',
      confirmReset: 'Minden beállítás visszaállítása az alapértékre?',
    },
    choices: {
      yes: 'Igen',
      no: 'Nem',
      selfRectangle: 'Ez a token (téglalap)',
      selfCircle: 'Ez a token (kör)',
      selectedLines: 'Kijelölt vonalak',
      none: 'Nincs',
      selectedTokens: 'Kijelölt tokenek',
      selectedTraps: 'Kijelölt csapdák',
      selectedLocks: 'Kijelölt ajtók és ablakok',
      self: 'Ez a token',
      burst: 'Robbanás',
      selectedShapes: 'Kijelölt alakzatok',
    },
    values: {
      none: 'Nincs',
      lines: '{count} vonal',
      selfRectangle: 'Ez a token (téglalap)',
      selfCircle: 'Ez a token (kör)',
      stop: {
        center: 'Középen',
        edge: 'A szélén',
        none: 'Nem állítja meg',
      },
      tokens: '{count} token',
      seconds: '{n} mp',
      area: {
        self: 'Ez a token',
        burst: 'Robbanás',
      },
      shapes: '{count} alakzat',
      traps: '{count} csapda',
      reveal: 'Elsüléskor: {activate} • Észrevételkor: {detect} • Réteg: {layer}',
      artLinked: '{count} képtoken',
      noArt: 'Maga a csapdatoken',
      rounds: '{n} kör',
      untilRemoved: 'Eltávolításig',
      lock: '{margin}+ kudarc',
    },
    layers: {
      map: 'Térkép',
      objects: 'Tokenek',
    },
    targets: {
      victims: 'Minden áldozat',
      once: 'Egyszer',
      trigger: 'A kioldó token',
      trap: 'A csapdatoken',
      tokens: 'Kiválasztott tokenek',
    },
    when: {
      always: 'Mindig',
      affected: 'Érintett',
      hit: 'Találat',
      miss: 'Nem talált',
      saveFailed: 'Elrontott mentő',
      savePassed: 'Sikeres mentő',
    },
    scenery: {
      hide: '{count} token elrejtése',
      reveal: '{count} token megjelenítése ezen: {layer}',
      side: '{count} token átfordítása erre az oldalra: {side}',
      resets: 'újraélesítéskor visszavonva',
    },
    buttons: {
      activate: 'Aktiválás',
      rearm: 'Újraélesítés',
      resetDetection: 'Észlelés visszaállítása',
      refresh: 'Frissítés',
      menu: 'Menü',
      restoreSettings: 'Utolsó jó beállítások visszaállítása',
      remove: 'Eltávolítás',
      sceneryHide: 'Elrejt',
      sceneryReveal: 'Megjelenít',
      scenerySide: 'Oldal',
      trapMaker: 'TrapMaker',
      traps: 'Csapdák',
      checkPage: 'Oldal ellenőrzése',
      pending: 'Késleltetettek',
      settings: 'Beállítások',
      help: 'Súgó',
      edit: 'Szerkesztés',
      fire: 'Elsütés most',
      drop: 'Elvetés',
      change: 'Módosítás',
      resetSettings: 'Beállítások alaphelyzetbe',
      recreate: 'Újra létrehozás',
      rearmAll: 'Újraélesítés és észlelés visszaállítása',
      rebuild: 'Jegyzetek újraépítése',
    },
    menu: {
      page: 'Ez az oldal',
      traps: 'Csapdák',
      armed: 'Élesítve',
      noticed: 'Észrevéve',
      pending: 'Késleltetett',
      theme: 'Téma',
      companions: 'Más Modok',
      hint: 'Jelölj ki egy tokent, és kattints erre: {macro}, hogy csapdát állíts be.',
      noTraps: 'Ezen az oldalon még nincs csapda.',
      checked: '{traps} csapda ellenőrizve: {problems} probléma.',
      noPending: 'Nincs várakozó késleltetett csapda.',
      overdue: 'Lejárt (a sandbox újraindult)',
    },
    settings: {
      language: 'Nyelv',
      announcer: 'Bemondó neve',
      indicator: 'Észrevett csapda jelölője',
      indicatorColour: 'Jelölő színe (#rrggbb)',
      maxChainDepth: 'Leghosszabb csapdalánc',
      outcomeTimeout: 'Várakozás a téma eredményére (másodperc)',
      diagnostics: 'Hibafigyelmeztetések',
      restartDelayed: 'Késleltetett csapdák újraindítás után',
    },
    settingValues: {
      indicator: {
        circle: 'Kör és ping',
        ping: 'Csak ping',
        none: 'Nincs',
      },
      diagnostics: {
        gm: 'Suttogás a KM-nek',
        off: 'Csak naplózás',
      },
      restartDelayed: {
        ask: 'Kérdezd meg a KM-et',
        activate: 'Elsütés',
        drop: 'Elvetés',
      },
    },
    help: {
      menu: 'A menü megjelenítése.',
      trapmaker: 'A TrapMaker megnyitása a kijelölt tokenen; ha még nem csapda, azzá teszi.',
      traps: 'Az oldalon lévő csapdák listája.',
      check:
        'Az oldal minden csapdájának ellenőrzése hiányzó vonalak, alakzatok és tokenek szempontjából.',
      activate:
        'Csapda azonnali elsütése (--now kihagyja a késleltetést, --force kikapcsolt csapdát is elsüt).',
      rearm:
        'Csapda újraélesítése: elrejti, amit felfedett, és újra bekapcsolja (--detection az észlelést is visszaállítja, --no-scenery a díszletet érintetlenül hagyja).',
      reset: 'Az észlelés visszaállítása, hogy a karakterek újra észrevehessék a csapdát.',
      recreate: 'Elsülés után törölt csapda újra létrehozása.',
      pending: 'A még várakozó késleltetett csapdák listája.',
      settings: 'A beállítások megjelenítése.',
      setSetting: 'Egy beállítás módosítása.',
      lang: 'A nyelv módosítása.',
      journal: 'A Súgó és a Command Deck jegyzetek újraépítése.',
      help: 'Ezeknek a parancsoknak a megjelenítése.',
      more: 'A(z) „{help}” jegyzet minden csapdabeállítást elmagyaráz.',
    },
    deck: {
      menuTitle: 'Menü',
      menuDesc: 'Menü, csapdalista, oldalellenőrzés, késleltetett csapdák, beállítások és súgó.',
      selectedTitle: 'Kijelölt csapda',
      selectedDesc: 'Előbb jelölj ki egy csapdatokent.',
      toolsTitle: 'Eszközök',
      toolsDesc: 'A nyelv módosítása után építsd újra ezeket a jegyzeteket.',
      footer: 'A(z) {macro} makró megnyitja a TrapMakert. Teljes útmutató: „{help}”.',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Rejtett csapdák, kioldók és passzív észlelés',
      footer: 'Gombok: „{deck}”',
      overview: {
        heading: 'Áttekintés',
        body: "Az It's a Trap! csapdákat, titkos ajtókat és más meglepetéseket rejt el a KM rétegen. Amikor egy token áthalad egy csapda kioldóján, a csapda elsül: megállítja a tokent, üzenetet jelenít meg, hangokat és effekteket játszik le, megváltoztatja a díszletet, és minden áldozatot átad a csapdatémának a támadásokhoz, mentőkhöz és sebzéshez. Ahogy a tokenek mozognak, a téma azt is lehetővé teszi, hogy a karakterek passzívan észrevegyék a csapdákat. Jelölj ki egy tokent, és kattints a(z) {macro} makróra egy csapda beállításához.",
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Tegyél egy tokent a térképre oda, ahol a csapda van.',
          'Jelöld ki, és kattints a TrapMaker makróra. Átkerül a KM rétegre, és megkapja a pókháló jelölőt.',
          'A TrapMakerben állítsd be az üzenetet, a kioldási területet és azt, hogy mi történik elsüléskor.',
          'Mozgass rá egy tokent a kipróbáláshoz, vagy kattints az Aktiválás gombra.',
          'Kattints az Újraélesítés gombra, hogy minden visszaálljon, és próbáld újra.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'A TrapMaker a csapda beállításkártyája. Minden sor gombja bekéri az új értéket.',
          'A gombok tartalmazzák a csapda azonosítóját, így két KM egyszerre két csapdát szerkeszthet.',
          'Minden módosítás mentés előtt ellenőrzésre kerül. A hibás módosítás a régi beállításokat hagyja érvényben, és megmondja, miért.',
          'Ha a KM-jegyzetek megsérültek, a TrapMaker jelzi ezt, és felajánlja az utolsó működő beállítások visszaállítását.',
          'Ne szerkeszd kézzel a csapda KM-jegyzeteit: ezek tárolják a beállításait.',
        ],
      },
      triggers: {
        heading: 'Kioldók',
        points: [
          'Ez a token (téglalap vagy kör): a csapdatoken saját területe a kioldó.',
          'Kijelölt vonalak: jelölj ki egy vagy több, ugyanazon az oldalon rajzolt vonalat, majd válaszd a Kijelölt vonalak lehetőséget. Bármelyiken áthaladó token elsüti a csapdát.',
          'Nincs: a csapda mozgásra sosem sül el. Csak észrevehető titkos ajtókhoz használd.',
          'Tokenek megállítása: a csapda közepén, a kioldó szélén, vagy sehol. Késleltetett csapda sosem állítja meg a tokeneket.',
          'A repülő tokeneket (fluffy-wing jelölő) figyelmen kívül hagyja, hacsak a Repülőkre is hat be nincs kapcsolva.',
          'Késleltetés: a csapda a megadott másodpercek után sül el. Várakozás közben ki van kapcsolva, és a várakozás túléli a sandbox újraindítását.',
        ],
      },
      activation: {
        heading: 'Amikor elsül',
        points: [
          'Aktiválási terület: ez a token, a megadott sugarú robbanás, vagy kijelölt alakzatok. Az alakzatoknak kitöltöttnek és zártnak kell lenniük, hogy a bennük lévő tokeneket megfogják.',
          'A hang, a speciális effektek, a hatásterület, a KABOOM, a felfedések, a díszlet, a láncolt csapdák és az egyszeri parancsok aktiválásonként egyszer futnak, akárhány tokent fog meg a csapda.',
          'Minden megfogott token a témához kerül, amely dob a támadásokra vagy mentőkre, és megjeleníti az eredményt.',
          'Csak KM: az üzenet és az eredmények csak a KM-hez jutnak, a látható effektek pedig elmaradnak.',
          'Törlés utána: a csapdatoken elsülés után törlődik. Az Újraélesítés felajánlja az újra létrehozását.',
        ],
      },
      targets: {
        heading: 'Műveletek és célpontok',
        points: [
          'A TokenMod és az API-parancsok mindegyikének van célpontja: minden áldozat, egyszer, a kioldó token, a csapdatoken, vagy kiválasztott tokenek.',
          'Az áldozatonkénti parancsok várhatnak az eredményre: mindig, érintett, találat, nem talált, elrontott mentő vagy sikeres mentő.',
          'Több API-parancsot ;; jellel válassz el, az azonosítókhoz pedig használd az alábbi kulcsszavakat.',
        ],
      },
      scenery: {
        heading: 'Díszlet',
        points: [
          'A díszletműveletek más tokeneket változtatnak meg, amikor a csapda elsül: elrejtik őket, megjelenítik a térkép- vagy tokenrétegen, vagy másik oldalukra fordítják őket.',
          'Egy kötélhíd például a leszakadt oldalára fordul. A díszlet egyszer változik, nem áldozatonként.',
          'Jelölj meg egy műveletet „újraélesítéskor visszavonva” beállítással, hogy a token visszaálljon a csapda újraélesítésekor.',
          'A piactéri képeket használó tokenek nem válthatnak oldalt. Előbb töltsd fel a képeket a saját könyvtáradba.',
        ],
      },
      detection: {
        heading: 'Észlelés és felfedés',
        points: [
          'Ahogy a tokenek mozognak, a téma passzív keresést dob azokra a csapdákra, amelyeket a keresési távolságon belül látnak. A falak akadályozzák a látást.',
          'Az észrevett csapda kört és pinget kap, és megjelennek a kioldó vonalai és alakzatai.',
          'A felfedés látható rétegre helyezi a csapdát (vagy a képét), amikor elsül vagy észreveszik.',
          'Felfedési kép esetén a kép jelenik meg, a csapdatoken pedig rejtve és élesítve marad.',
          'Az Észlelés visszaállítása eltávolítja a kört, elrejti, amit az észlelés megmutatott, és a karakterek újra észrevehetik a csapdát.',
        ],
      },
      rearm: {
        heading: 'Újraélesítés',
        points: [
          'Az Újraélesítés újra elrejti, amit a csapda elsülésekor felfedett, és visszahelyezi a KM rétegre.',
          'Újra bekapcsolja azt a csapdát, amelyet a Mod a késleltetés idejére kikapcsolt. Az általad kikapcsolt csapda kikapcsolva marad.',
          'Az „újraélesítéskor visszavonva” jelölésű díszletműveletek visszaállítják a tokenjeiket.',
          'Az Újraélesítés és észlelés visszaállítása egyszerre végzi el mindkettőt.',
        ],
      },
      chains: {
        heading: 'Láncolt csapdák',
        points: [
          'A láncolt csapdák akkor sülnek el, amikor ez a csapda.',
          'A láncban már éppen elsülő csapda kimarad, így a hurkok nem futhatnak örökké.',
          'A Leghosszabb csapdalánc beállítás megállítja a nagyon hosszú láncokat.',
        ],
      },
      companions: {
        heading: 'Más Modok',
        points: [
          'TokenMod: a csapda által célzott tokenek módosítása (jelölők, sávok, fény).',
          'TaskAutomation: aktiválásonként egyszer elindít egy feladatot. A feladatnak KM-szolgáltatásként kell futnia. Megkapja a csapdát, a kioldó tokent és az érintett tokeneket.',
          'Condition Tracker 1.3.0 vagy újabb: állapotot ad minden érintett tokenhez.',
          'Locksmith: csapdát kapcsol egy zárt ajtóhoz vagy ablakhoz. Ha a zárnyitás legalább a megadott értékkel bukik el, a csapda elsül.',
          'ScriptCards: hívj meg egy szkriptet az API-parancsok művelettel, és add át az azonosítókat a kulcsszavakkal.',
          'Combat Encounter Director 1.0.4 vagy újabb: a kiválasztott tokenek felfedése, elrejtése vagy megerősítése egy API-paranccsal, például !ced reveal --ids TARGET_ID.',
          'Areas of Effect és KABOOM: telepítés esetén jelennek meg.',
        ],
      },
      themes: {
        heading: 'Csapdatémák',
        points: [
          'A csapdatéma egy játékrendszert ad hozzá: támadásokat, mentőket, sebzést és passzív keresést.',
          'Telepítsd a rendszeredhez tartozó témát. Téma nélkül az alapértelmezett téma csak az üzenetet jeleníti meg.',
          'A téma beállításai a TrapMakerben, a Téma részben jelennek meg.',
          "Az It's a Trap! 3-hoz írt témák továbbra is működnek.",
        ],
      },
      keywords: {
        heading: 'Parancs-kulcsszavak',
        intro:
          'Az API-parancsok használhatják ezeket a kulcsszavakat. A parancs elküldése előtt behelyettesítődnek.',
        colKeyword: 'Kulcsszó',
        colDesc: 'Helyettesítő érték',
        rows: {
          TRAP_ID: 'A csapdatoken azonosítója.',
          VICTIM_ID: 'Az áldozat tokenjének azonosítója.',
          VICTIM_CHAR_ID: 'Az áldozat karakterének azonosítója.',
          VICTIM_CHAR_NAME: 'Az áldozat karakterének neve.',
          TARGET_ID:
            'A céltoken azonosítója (az áldozat, a kioldó token, a csapda vagy egy kiválasztott token).',
          TRIGGER_ID: 'A csapdát kioldó token azonosítója.',
          ACTIVATION_ID: 'Ennek az aktiválásnak az azonosítója.',
          AFFECTED_IDS: 'Az összes érintett token azonosítója, vesszővel elválasztva.',
          PAGE_ID: 'A csapda oldalának azonosítója.',
        },
      },
      commands: {
        heading: 'Parancsok',
        intro:
          'Ezeket a parancsokat csak KM-ek használhatják. A csapdára a token azonosítójával vagy a nevével lehet hivatkozni.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        intro: 'Ezeket a beállításkártyán módosíthatod (!itsatrap settings).',
        colKey: 'Beállítás',
        colDesc: 'Mit csinál',
        rows: {
          language: 'A csevegőkártyák és jegyzetek nyelve.',
          announcer: 'A csapdaüzeneteken a csevegőben megjelenő név.',
          indicator: 'Hogyan jelölődik az észrevett csapda: kör és ping, csak ping, vagy semmi.',
          indicatorColour: 'Az észrevett csapda körének színe.',
          maxChainDepth: 'Legfeljebb ennyi csapdát süthet el egy lánc egymás után.',
          outcomeTimeout:
            'Hány másodpercig várjon a téma eredményére, mielőtt lefuttatja az attól függő műveleteket.',
          diagnostics: 'A problémákat a KM-nek suttogja, vagy csak naplózza.',
          restartDelayed:
            'Mi történjen azokkal a késleltetett csapdákkal, amelyek a sandbox leállása alatt jártak volna le.',
        },
      },
      api: {
        heading: 'Mod-szerzőknek',
        intro: 'Más Modok használhatják ezeket a függvényeket az ItsATrap objektumon.',
        colFunction: 'Függvény',
        colDesc: 'Mit csinál',
        rows: {
          activate:
            'Elsüt egy csapdát. Opciók: source, triggerToken, force, immediate, origin. Az aktiválás azonosítóját adja vissza.',
          on: 'Figyeli az „activated” vagy „outcome” eseményeket. Egy függvényt ad vissza, amely leállítja a figyelést.',
          rearm: 'Újraélesít egy csapdát. Opciók: scenery, detection.',
          resetDetection: 'Lehetővé teszi, hogy a karakterek újra észrevegyék a csapdát.',
          lockPickFailed:
            'Sikertelen zárnyitást jelent ({lockId, tokenId, total, dc}). Elsüti a kapcsolt csapdákat.',
          getTrapsOnPage: 'Egy oldal élesített csapdáit adja vissza.',
          registerTheme: 'Csapdatémát regisztrál.',
        },
        events: [
          'activated: aktiválásonként egyszer küldi el, az aktiválás azonosítójával, a csapdával, az oldallal, a forrással, a kioldó tokennel és az érintett tokenekkel.',
          'outcome: minden célpontra elküldi, amikor a téma eredményt jelent: hit, miss, saveFailed, savePassed, affected, unavailable vagy error, a sebzéssel és annak típusaival.',
          'A !itsatrap activate, rearm és reset parancsokat Modok is küldhetik.',
        ],
      },
      upgrading: {
        heading: 'Frissítés 3.x-ről',
        points: [
          'A csapdák megtartják a beállításaikat: a KM-jegyzetekben maradnak, és a cobweb, interdiction, fluffy-wing és bleeding-eye jelölők jelentése sem változik.',
          'A hang, az effektek, a TokenMod és az API-parancsok, valamint a láncolt csapdák most aktiválásonként egyszer futnak, nem áldozatonként. A VICTIM_ID kulcsszót használó API-parancsok továbbra is minden áldozatra lefutnak.',
          'A TrapMaker makró most ezt küldi: !itsatrap trapmaker. A régi makrók és gombok továbbra is működnek.',
          'A 3.x-hez írt csapdatémák továbbra is működnek.',
        ],
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'ERROR: invalid TrapEffect JSON: a KM-jegyzeteket kézzel vagy egy másik Mod módosította. Nyisd meg a TrapMakert, és kattints a Visszaállítás gombra, vagy állítsd be újra a csapdát.',
          'Semmi sem történik, amikor egy token mozog: ellenőrizd, hogy a csapda a KM rétegen van, rajta van a pókháló jelölő, nincs kikapcsolva, és hogy a Token Collisions, a Path Math és a Vector Math telepítve van.',
          'A kijelölt vonalakat vagy alakzatokat elutasítja: ugyanazon az oldalon lévő rajzoknak kell lenniük, az alakzatoknak pedig kitöltöttnek és zártnak.',
          'Az oldal problémáinak listázásához használd ezt: !itsatrap check.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A nyelvet a !itsatrap lang paranccsal és utána egy, a táblázatban szereplő kóddal módosíthatod.',
        colLanguage: 'Nyelv',
        colNative: 'Saját nyelvű név',
        colCode: 'Kód',
      },
      credits: {
        heading: 'Készítők',
        original: 'Írta',
        jumpgate: 'Jumpgate-támogatás',
        maintainer: '4. verzió',
        support: 'A problémákat a Roll20 fórumain vagy a GitHubon jelentsd.',
      },
    },
  };

  var localeIt = {
    titles: {
      ready: "It's a Trap! è pronto.",
      menu: "It's a Trap!",
      traps: 'Trappole in questa pagina',
      check: 'Controllo trappole',
      pending: 'Trappole ritardate',
      settings: "Impostazioni di It's a Trap!",
      help: "Comandi di It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Riarma',
    },
    messages: {
      readyHint:
        'Seleziona un token e clicca la macro {macro} (o scrivi !itsatrap trapmaker) per trasformarlo in una trappola. Scrivi !itsatrap per il menu.',
      upgraded:
        'Aggiornato alla {version}. Le tue trappole mantengono le loro impostazioni. Novità: riarmo, azzeramento del rilevamento, azioni di scenografia, bersagli per TokenMod e i comandi API, e controlli per linee di innesco e forme.',
      missingDependencies:
        "It's a Trap! ha bisogno di queste Mod, che non sono installate: {mods}. Installale dalla libreria delle Mod.",
      madeTrap:
        'Questo token ora è una trappola. È stato spostato sul livello GM e ha il segnalino ragnatela.',
      notSaved: 'Non salvato.',
      savedWithWarnings: 'Salvato, ma controlla questo:',
      rearmed:
        '{trap} è stata riarmata. Rimessi a posto {moved} oggetti rivelati e {scenery} token di scenografia.',
      rearmEnabled:
        'La trappola era stata disattivata mentre attendeva il suo ritardo. Ora è di nuovo attiva.',
      detectionReset: '{trap} può essere individuata di nuovo.',
      stillDisabled:
        'La trappola è ancora disattivata. Togli Disattivata in TrapMaker per armarla.',
      trapDeleted:
        'Questa trappola è stata eliminata dopo essere scattata. Ricreala dalla copia conservata al momento dell’eliminazione.',
      recreated:
        '{trap} è stata ricreata. Le trappole a catena e i collegamenti che indicavano il vecchio token vanno reimpostati.',
      settingChanged: '{setting} ora è {value}.',
      settingsReset: 'Le impostazioni sono tornate ai valori predefiniti.',
      journalRebuilt: 'Gli handout "{help}" e "{deck}" sono stati ricreati.',
    },
    errors: {
      gmOnly: 'Solo un GM può usare questo comando.',
      selectToken: 'Seleziona prima un token.',
      trapNotFound: 'Non c’è nessuna trappola "{trap}" in questa pagina.',
      nothingToRestore: 'Non ci sono impostazioni precedenti da ripristinare.',
      noPending: 'Quella trappola ritardata è già scattata o è stata annullata.',
      badSetting: '"{value}" non è un valore valido per {setting}.',
      unknownCommand: 'Comando sconosciuto "{command}".',
      tryHelp: 'Scrivi !itsatrap help per l’elenco dei comandi.',
      noTokensSelected: 'Nessun token selezionato.',
      recreate: {
        noCopy:
          'Non è stata conservata nessuna copia di quella trappola. Si possono ricreare solo le trappole eliminate dopo essere scattate.',
        createFailed:
          'Roll20 non è riuscito a ricreare il token. La sua immagine potrebbe provenire dal marketplace.',
      },
    },
    activation: {
      delayed: '{trap} scatta tra {seconds} secondo/i.',
      delayedBy: '{who} ha fatto scattare {trap}. Scatta tra {seconds} secondo/i.',
      failed: {
        notFound: 'Non esiste nessuna trappola "{trap}".',
        notATrap: '"{trap}" non è una trappola.',
        loop: '{trap} sta già scattando, quindi la catena si è fermata lì.',
        tooDeep: 'Troppe trappole nella catena a {trap}, quindi la catena si è fermata lì.',
        disabled: '{trap} è disattivata. Togli Disattivata in TrapMaker, oppure riarmala.',
      },
    },
    config: {
      badJson:
        'Le impostazioni della trappola nelle sue note GM non si possono leggere vicino a: {near}',
      notObject: 'Le note GM della trappola non contengono impostazioni di trappola.',
      fixFirst:
        'Correggi prima le impostazioni della trappola: usa Ripristina, oppure svuota le note GM e configurala di nuovo.',
      themeBroke:
        'Il tema {theme} ha reso illeggibili le impostazioni, quindi la modifica è stata annullata.',
      badFields: 'Queste impostazioni hanno valori non utilizzabili: {fields}',
      notSaved: 'Impossibile salvare {trap}: {fields}',
    },
    checks: {
      configFallback:
        'Le note GM non si possono leggere ({detail}). Vengono usate le ultime impostazioni funzionanti.',
      configBroken:
        'Le note GM non si possono leggere ({detail}) e non ci sono impostazioni precedenti da usare.',
      badField: 'L’impostazione "{field}" ha un valore non utilizzabile.',
      noTriggerLines: 'L’area di innesco è impostata su linee, ma non è scelta nessuna linea.',
      triggerMissing: 'Una linea di innesco ({id}) non esiste più.',
      triggerOtherPage: 'Una linea di innesco ({id}) è su un’altra pagina.',
      noAreaShapes: 'L’area di attivazione è impostata su forme, ma non è scelta nessuna forma.',
      areaMissing: 'Una forma di attivazione ({id}) non esiste più.',
      areaOtherPage: 'Una forma di attivazione ({id}) è su un’altra pagina.',
      areaNotFilled:
        'Una forma di attivazione ({id}) non ha riempimento, quindi solo il suo contorno cattura i token.',
      areaNotClosed:
        'Una forma di attivazione ({id}) non è chiusa, quindi solo il suo contorno cattura i token.',
      ignoreMissing: 'Un token ignorato ({id}) non esiste più.',
      tokenMissing: 'Un token scelto per le azioni ({id}) non esiste più.',
      artMissing: 'Un token di immagine rivelata ({id}) non esiste più.',
      sceneryMissing: 'Un token di scenografia ({id}) non esiste più.',
      chainMissing: 'Una trappola a catena ({id}) non esiste più.',
      delayStops:
        'La trappola ha un ritardo, quindi i token non vengono fermati quando la fanno scattare.',
    },
    geometry: {
      notAPath:
        'È selezionato un oggetto {type}. Seleziona linee o forme disegnate con gli strumenti di disegno.',
      otherPage: 'Un disegno selezionato ({id}) è su un’altra pagina.',
      noLines: 'Seleziona una o più linee da usare come innesco.',
      notFilled:
        'La forma {id} non ha riempimento. Dalle un colore di riempimento per catturare i token al suo interno.',
      notClosed: 'La forma {id} non è chiusa. Chiudila per catturare i token al suo interno.',
      noShapes: 'Seleziona una o più forme riempite da usare come area di attivazione.',
    },
    problems: {
      notANumber: '"{value}" non è un numero.',
      badChoice: '"{value}" non è una delle scelte.',
      badVector: '"{value}" non è un vettore. Usa [x y] o [x,y] in quadretti.',
      selectTokens: 'Seleziona prima i token, poi clicca il pulsante.',
      selectTraps: 'Seleziona prima gli altri token trappola, poi clicca il pulsante.',
      selectLocks:
        'Seleziona prima le porte o le finestre chiuse a chiave, poi clicca il pulsante.',
      whenNeedsTargets:
        'Solo le azioni sulle vittime possono dipendere dal risultato. Questa viene eseguita ogni volta.',
      unknownProperty: 'Impostazione di trappola sconosciuta "{prop}".',
      badDice: '"{value}" non è un’espressione di dadi che Roll20 può tirare.',
    },
    diagnostics: {
      actionFailed: '{trap}: l’azione {action} non è riuscita: {error}',
      areaMissing: '{trap}: la forma di attivazione {id} non esiste più.',
      triggerMissing: '{trap}: la linea di innesco {id} non esiste più.',
      artMissing: '{trap}: l’immagine rivelata {id} non esiste più.',
      commandFailed: 'Il comando "{command}" non è riuscito: {error}',
      companionFailed: '{mod} non è riuscito: {error}',
      companionMissing:
        '{mod} non è installato, quindi quella parte della trappola è stata saltata.',
      conditionNoApi:
        '{mod} è installato ma non può ancora ricevere condizioni da altre Mod, quindi la condizione non è stata applicata.',
      configBroken:
        '{trap}: le impostazioni della trappola non si possono leggere ({detail}). Apri TrapMaker per correggerle.',
      configFallback:
        '{trap}: le impostazioni della trappola non si possono leggere ({detail}). Sono state usate le ultime impostazioni funzionanti.',
      delayedGone: 'Una trappola ritardata ({id}) è stata eliminata prima di scattare.',
      error: 'Qualcosa è andato storto: {error}',
      fxFailed: 'Non è stato possibile riprodurre l’effetto speciale "{fx}": {error}',
      indicatorFailed: 'Impossibile disegnare il cerchio della trappola individuata: {error}',
      listenerFailed: 'Una Mod in ascolto di "{event}" non è riuscita: {error}',
      loop: '{trap} sta già scattando, quindi la catena si è fermata lì.',
      tooDeep: 'La catena a {trap} è profonda {depth} trappole, quindi si è fermata lì.',
      marketplaceImage:
        '{name} usa un’immagine del marketplace, quindi il suo lato non si può cambiare.',
      noSide: '{name} non ha un lato {side} (ne ha {count}).',
      outcomeError: '{trap}: il tema ha segnalato un errore: {error}',
      sceneryMissing: '{trap}: il token di scenografia {id} non esiste più.',
      soundMissing: 'Non c’è nessuna traccia del jukebox chiamata "{sound}".',
      taskRefused:
        'TaskAutomation non ha avviato il task "{task}" per {trap}. Controlla che il task esista e possa essere avviato dalle Mod.',
      themeFailed: 'Il tema di trappole {theme} non è riuscito: {error}',
    },
    state: {
      armed: 'Armata',
      disabled: 'Disattivata',
      revealed: 'Rivelata',
      noticed: 'Individuata',
      waiting: 'In attesa del ritardo',
    },
    sections: {
      core: 'Trappola',
      trigger: 'Innesco',
      activation: 'Quando scatta',
      detection: 'Rilevamento e rivelazione',
      actions: 'Azioni',
      scenery: 'Scenografia',
      companions: 'Altre Mod',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger: 'Per usare delle linee come innesco, selezionale e poi scegli "Linee selezionate".',
      area: 'Per usare delle forme come area, seleziona forme riempite e chiuse e poi scegli "Forme selezionate".',
      tokensTarget:
        'Per il bersaglio "token scelti", seleziona i token prima di cliccare il pulsante.',
      scenery:
        'Seleziona i token di scenografia, poi clicca Nascondi, Mostra o Lato. La scenografia cambia una volta per attivazione.',
    },
    props: {
      name: 'Nome',
      type: 'Tipo',
      message: 'Messaggio',
      disabled: 'Disattivata',
      gmOnly: 'Solo GM',
      notes: 'Note segrete',
      triggerPaths: 'Area di innesco',
      stopAt: 'Ferma i token',
      ignores: 'Token ignorati',
      flying: 'Colpisce i volanti',
      delay: 'Ritardo',
      effectShape: 'Area di attivazione',
      effectDistance: 'Raggio dell’esplosione',
      fx: 'Effetti speciali',
      sound: 'Suono',
      triggers: 'Trappole a catena',
      destroyable: 'Elimina dopo',
      searchDist: 'Distanza di ricerca',
      detectMessage: 'Messaggio di individuazione',
      revealOpts: 'Rivelazione',
      revealArt: 'Immagine rivelata',
      tokenMod: 'TokenMod',
      api: 'Comandi API',
      task: 'Task',
      condition: 'Condizione',
      locks: 'Serrature collegate',
      areaOfEffect: 'Area d’effetto',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nome della trappola',
      type: 'Tipo di trappola (trappola o pericolo o nemico nascosto)',
      message: 'Messaggio mostrato quando scatta',
      disabled: 'Disattivata?',
      gmOnly: 'Mostrare solo al GM?',
      notes: 'Note segrete per il GM',
      triggerPaths: 'Area di innesco',
      stopAt: 'Dove si fermano i token',
      ignores: 'Token ignorati',
      flying: 'Colpisce i token volanti?',
      delay: 'Ritardo in secondi (vuoto per nessuno)',
      effectShape: 'Area di attivazione',
      effectDistance: 'Raggio dell’esplosione',
      fxName: 'Nome dell’effetto speciale (vuoto per nessuno)',
      fxOffset: 'Scostamento iniziale dell’effetto [x y] in quadretti (facoltativo)',
      fxDirection: 'Direzione dell’effetto [x y] in quadretti (facoltativo)',
      sound: 'Traccia del jukebox',
      triggers: 'Trappole a catena',
      destroyable: 'Eliminare la trappola dopo che è scattata?',
      searchDist: 'Distanza di ricerca passiva (vuoto per nessun limite)',
      detectMessage: 'Messaggio quando un personaggio la individua',
      revealActivate: 'Rivelare quando scatta?',
      revealDetect: 'Rivelare quando individuata?',
      revealLayer: 'Rivelare su quale livello?',
      revealArt: 'Immagine mostrata alla rivelazione',
      tokenMod: 'Argomenti di TokenMod (vuoto per nessuno)',
      target: 'Eseguire su',
      when: 'Eseguire quando',
      api: 'Comandi API (separati da ;;)',
      sceneryReset: 'Annullare quando la trappola viene riarmata?',
      side: 'Numero del lato',
      task: 'Task di TaskAutomation (vuoto per nessuno)',
      conditionName: 'Condizione (vuoto per nessuna)',
      conditionRounds: 'Round (vuoto fino alla rimozione)',
      locks: 'Serrature collegate',
      lockMargin: 'Scatta quando lo scasso fallisce di almeno (0 per qualsiasi fallimento)',
      aoeName: 'Area d’effetto',
      aoeDirection: 'Direzione [x y] in quadretti (facoltativo)',
      kaboomPower: 'Potenza KABOOM',
      kaboomRadius: 'Raggio KABOOM',
      kaboomType: 'Tipo KABOOM (facoltativo)',
      kaboomScatter: 'Dispersione?',
      confirmReset: 'Riportare ogni impostazione al valore predefinito?',
    },
    choices: {
      yes: 'Sì',
      no: 'No',
      selfRectangle: 'Questo token (rettangolo)',
      selfCircle: 'Questo token (cerchio)',
      selectedLines: 'Linee selezionate',
      none: 'Nessuno',
      selectedTokens: 'Token selezionati',
      selectedTraps: 'Trappole selezionate',
      selectedLocks: 'Porte e finestre selezionate',
      self: 'Questo token',
      burst: 'Esplosione',
      selectedShapes: 'Forme selezionate',
    },
    values: {
      none: 'Nessuno',
      lines: '{count} linea/e',
      selfRectangle: 'Questo token (rettangolo)',
      selfCircle: 'Questo token (cerchio)',
      stop: {
        center: 'Al centro',
        edge: 'Al bordo',
        none: 'Non fermare',
      },
      tokens: '{count} token',
      seconds: '{n} s',
      area: {
        self: 'Questo token',
        burst: 'Esplosione',
      },
      shapes: '{count} forma/e',
      traps: '{count} trappola/e',
      reveal: 'Quando scatta: {activate} • Quando individuata: {detect} • Livello: {layer}',
      artLinked: '{count} token di immagine',
      noArt: 'Il token della trappola stesso',
      rounds: '{n} round',
      untilRemoved: 'Fino alla rimozione',
      lock: 'fallisce di {margin}+',
    },
    layers: {
      map: 'Mappa',
      objects: 'Token',
    },
    targets: {
      victims: 'Ogni vittima',
      once: 'Una volta',
      trigger: 'Il token che l’ha fatta scattare',
      trap: 'Il token della trappola',
      tokens: 'Token scelti',
    },
    when: {
      always: 'Sempre',
      affected: 'Coinvolto',
      hit: 'Colpito',
      miss: 'Mancato',
      saveFailed: 'Tiro salvezza fallito',
      savePassed: 'Tiro salvezza riuscito',
    },
    scenery: {
      hide: 'Nascondi {count} token',
      reveal: 'Mostra {count} token su {layer}',
      side: 'Gira {count} token sul lato {side}',
      resets: 'annullato al riarmo',
    },
    buttons: {
      activate: 'Attiva',
      rearm: 'Riarma',
      resetDetection: 'Azzera rilevamento',
      refresh: 'Aggiorna',
      menu: 'Menu',
      restoreSettings: 'Ripristina le ultime impostazioni valide',
      remove: 'Rimuovi',
      sceneryHide: 'Nascondi',
      sceneryReveal: 'Mostra',
      scenerySide: 'Lato',
      trapMaker: 'TrapMaker',
      traps: 'Trappole',
      checkPage: 'Controlla pagina',
      pending: 'Ritardate',
      settings: 'Impostazioni',
      help: 'Aiuto',
      edit: 'Modifica',
      fire: 'Fai scattare ora',
      drop: 'Annulla',
      change: 'Cambia',
      resetSettings: 'Reimposta impostazioni',
      recreate: 'Ricreala',
      rearmAll: 'Riarma e azzera rilevamento',
      rebuild: 'Ricrea handout',
    },
    menu: {
      page: 'Questa pagina',
      traps: 'Trappole',
      armed: 'Armate',
      noticed: 'Individuate',
      pending: 'Ritardate',
      theme: 'Tema',
      companions: 'Altre Mod',
      hint: 'Seleziona un token e clicca {macro} per creare una trappola.',
      noTraps: 'Ancora nessuna trappola in questa pagina.',
      checked: 'Controllate {traps} trappola/e: {problems} problema/i.',
      noPending: 'Nessuna trappola ritardata in attesa.',
      overdue: 'In ritardo (la sandbox si è riavviata)',
    },
    settings: {
      language: 'Lingua',
      announcer: 'Nome dell’annunciatore',
      indicator: 'Indicatore di trappola individuata',
      indicatorColour: 'Colore dell’indicatore (#rrggbb)',
      maxChainDepth: 'Catena di trappole più lunga',
      outcomeTimeout: 'Secondi di attesa per il risultato del tema',
      diagnostics: 'Avvisi di problemi',
      restartDelayed: 'Trappole ritardate dopo un riavvio',
    },
    settingValues: {
      indicator: {
        circle: 'Cerchio e ping',
        ping: 'Solo ping',
        none: 'Nessuno',
      },
      diagnostics: {
        gm: 'Sussurra al GM',
        off: 'Solo nel log',
      },
      restartDelayed: {
        ask: 'Chiedi al GM',
        activate: 'Falle scattare',
        drop: 'Annullale',
      },
    },
    help: {
      menu: 'Mostra il menu.',
      trapmaker:
        'Apre TrapMaker sul token selezionato, trasformandolo in trappola se non lo è già.',
      traps: 'Elenca le trappole di questa pagina.',
      check: 'Controlla ogni trappola di questa pagina per linee, forme e token mancanti.',
      activate:
        'Fa scattare subito una trappola (--now salta il ritardo, --force fa scattare una trappola disattivata).',
      rearm:
        'Riarma una trappola: nasconde ciò che ha rivelato e la riattiva (--detection azzera anche il rilevamento, --no-scenery lascia la scenografia com’è).',
      reset: 'Azzera il rilevamento, così i personaggi possono individuare di nuovo la trappola.',
      recreate: 'Ricrea una trappola eliminata dopo essere scattata.',
      pending: 'Elenca le trappole ritardate ancora in attesa.',
      settings: 'Mostra le impostazioni.',
      setSetting: 'Cambia un’impostazione.',
      lang: 'Cambia la lingua.',
      journal: 'Ricrea gli handout di aiuto e del Command Deck.',
      help: 'Mostra questi comandi.',
      more: 'L’handout "{help}" spiega ogni impostazione delle trappole.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc:
        'Menu, elenco trappole, controllo pagina, trappole ritardate, impostazioni e aiuto.',
      selectedTitle: 'Trappola selezionata',
      selectedDesc: 'Seleziona prima un token trappola.',
      toolsTitle: 'Strumenti',
      toolsDesc: 'Ricrea questi handout dopo aver cambiato lingua.',
      footer: 'La macro {macro} apre TrapMaker. Guida completa: "{help}".',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Trappole nascoste, inneschi e rilevamento passivo',
      footer: 'Pulsanti: "{deck}"',
      overview: {
        heading: 'Panoramica',
        body: "It's a Trap! nasconde trappole, porte segrete e altre sorprese sul livello GM. Quando un token attraversa l’innesco di una trappola, la trappola scatta: ferma il token, mostra un messaggio, riproduce suoni ed effetti, cambia la scenografia e passa ogni vittima al tema di trappole per attacchi, tiri salvezza e danni. Mentre i token si muovono, il tema permette anche ai personaggi di individuare passivamente le trappole. Seleziona un token e clicca la macro {macro} per crearne una.",
      },
      quickStart: {
        heading: 'Avvio rapido',
        steps: [
          'Metti un token sulla mappa nel punto della trappola.',
          'Selezionalo e clicca la macro TrapMaker. Viene spostato sul livello GM e riceve il segnalino ragnatela.',
          'In TrapMaker imposta il messaggio, l’area di innesco e cosa succede quando scatta.',
          'Muovi un token sopra di essa per provarla, oppure clicca Attiva.',
          'Clicca Riarma per rimettere tutto a posto e riprovare.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker è la scheda delle impostazioni della trappola. Il pulsante di ogni riga chiede il nuovo valore.',
          'I pulsanti contengono l’ID della trappola, così due GM possono modificare due trappole contemporaneamente.',
          'Ogni modifica viene controllata prima di essere salvata. Una modifica non valida lascia le vecchie impostazioni e spiega il motivo.',
          'Se le note GM sono danneggiate, TrapMaker lo segnala e propone di ripristinare le ultime impostazioni funzionanti.',
          'Non modificare a mano le note GM di una trappola: contengono le sue impostazioni.',
        ],
      },
      triggers: {
        heading: 'Inneschi',
        points: [
          'Questo token (rettangolo o cerchio): l’area del token della trappola è l’innesco.',
          'Linee selezionate: seleziona una o più linee disegnate sulla stessa pagina, poi scegli Linee selezionate. Un token che ne attraversa una fa scattare la trappola.',
          'Nessuno: la trappola non scatta mai per movimento. Usalo per porte segrete che vanno solo individuate.',
          'Ferma i token: al centro della trappola, al bordo dell’innesco, o per niente. Una trappola con ritardo non ferma mai i token.',
          'I token volanti (segnalino fluffy-wing) vengono ignorati a meno che Colpisce i volanti sia attivo.',
          'Ritardo: la trappola scatta dopo i secondi indicati. Resta disattivata durante l’attesa, e l’attesa sopravvive a un riavvio della sandbox.',
        ],
      },
      activation: {
        heading: 'Quando scatta',
        points: [
          'Area di attivazione: questo token, un’esplosione del raggio indicato, o forme selezionate. Le forme devono essere riempite e chiuse per catturare i token al loro interno.',
          'Suono, effetti speciali, area d’effetto, KABOOM, rivelazioni, scenografia, trappole a catena e comandi singoli vengono eseguiti una volta per attivazione, indipendentemente da quanti token vengono catturati.',
          'Ogni token catturato viene passato al tema, che tira attacchi o tiri salvezza e mostra il risultato.',
          'Solo GM: il messaggio e i risultati vanno solo al GM, e gli effetti visibili vengono saltati.',
          'Elimina dopo: il token della trappola viene eliminato quando scatta. Riarma propone di ricrearlo.',
        ],
      },
      targets: {
        heading: 'Azioni e bersagli',
        points: [
          'TokenMod e i comandi API hanno ciascuno un bersaglio: ogni vittima, una volta, il token che l’ha fatta scattare, il token della trappola, o token scelti.',
          'I comandi su ogni vittima possono dipendere dal risultato: sempre, coinvolto, colpito, mancato, tiro salvezza fallito o tiro salvezza riuscito.',
          'Separa più comandi API con ;; e usa le parole chiave qui sotto per gli ID.',
        ],
      },
      scenery: {
        heading: 'Scenografia',
        points: [
          'Le azioni di scenografia cambiano altri token quando la trappola scatta: li nascondono, li mostrano sul livello mappa o token, o li girano su un altro lato.',
          'Un ponte di corda, per esempio, passa al suo lato rotto. La scenografia cambia una volta, non una volta per vittima.',
          'Segna un’azione come "annullato al riarmo" per rimettere a posto il token quando la trappola viene riarmata.',
          'I token con immagini del marketplace non possono cambiare lato. Carica prima le immagini nella tua libreria.',
        ],
      },
      detection: {
        heading: 'Rilevamento e rivelazione',
        points: [
          'Mentre i token si muovono, il tema tira ricerche passive per le trappole che vedono entro la distanza di ricerca. I muri bloccano la vista.',
          'Una trappola individuata riceve un cerchio e un ping, e le sue linee di innesco e forme vengono mostrate.',
          'La rivelazione sposta la trappola (o la sua immagine) su un livello visibile quando scatta o viene individuata.',
          'Con un’immagine rivelata, viene mostrata l’immagine e il token della trappola resta nascosto e armato.',
          'Azzera rilevamento toglie il cerchio, nasconde ciò che il rilevamento ha mostrato e permette ai personaggi di individuare di nuovo la trappola.',
        ],
      },
      rearm: {
        heading: 'Riarma',
        points: [
          'Riarma nasconde di nuovo ciò che la trappola ha rivelato quando è scattata e la riporta sul livello GM.',
          'Riattiva una trappola che la Mod aveva disattivato per il ritardo. Una trappola che hai disattivato tu resta disattivata.',
          'Le azioni di scenografia segnate "annullato al riarmo" rimettono a posto i loro token.',
          'Riarma e azzera rilevamento fa entrambe le cose insieme.',
        ],
      },
      chains: {
        heading: 'Trappole a catena',
        points: [
          'Le trappole a catena scattano quando scatta questa trappola.',
          'Una trappola che sta già scattando nella catena viene saltata, così i cicli non possono continuare all’infinito.',
          'L’impostazione Catena di trappole più lunga ferma le catene molto lunghe.',
        ],
      },
      companions: {
        heading: 'Altre Mod',
        points: [
          'TokenMod: cambia i token presi di mira dalla trappola (segnalini, barre, luce).',
          'TaskAutomation: avvia un task una volta per attivazione. Il task deve essere eseguito come servizio GM. Gli vengono passati la trappola, il token che l’ha fatta scattare e i token coinvolti.',
          'Condition Tracker 1.3.0 o successivo: aggiunge una condizione a ogni token coinvolto.',
          'Locksmith: collega una trappola a una porta o finestra chiusa a chiave. Uno scasso fallito di almeno il margine la fa scattare.',
          'ScriptCards: richiama uno script con l’azione Comandi API e passa gli ID con le parole chiave.',
          'Combat Encounter Director 1.0.4 o successivo: rivela, nasconde o rinforza i token scelti con un comando API come !ced reveal --ids TARGET_ID.',
          'Areas of Effect e KABOOM: mostrati quando sono installati.',
        ],
      },
      themes: {
        heading: 'Temi di trappole',
        points: [
          'Un tema di trappole aggiunge un sistema di gioco: attacchi, tiri salvezza, danni e ricerche passive.',
          'Installa il tema del tuo sistema. Senza tema, il tema predefinito mostra solo il messaggio.',
          'Le impostazioni del tema compaiono in TrapMaker sotto Tema.',
          "I temi scritti per It's a Trap! 3 continuano a funzionare.",
        ],
      },
      keywords: {
        heading: 'Parole chiave dei comandi',
        intro:
          'I comandi API possono usare queste parole chiave. Vengono sostituite prima dell’invio del comando.',
        colKeyword: 'Parola chiave',
        colDesc: 'Sostituita da',
        rows: {
          TRAP_ID: 'L’ID del token della trappola.',
          VICTIM_ID: 'L’ID del token della vittima.',
          VICTIM_CHAR_ID: 'L’ID del personaggio della vittima.',
          VICTIM_CHAR_NAME: 'Il nome del personaggio della vittima.',
          TARGET_ID:
            'L’ID del token bersaglio (la vittima, il token che ha fatto scattare la trappola, la trappola o un token scelto).',
          TRIGGER_ID: 'L’ID del token che ha fatto scattare la trappola.',
          ACTIVATION_ID: 'L’ID di questa attivazione.',
          AFFECTED_IDS: 'Gli ID di tutti i token coinvolti, separati da virgole.',
          PAGE_ID: 'L’ID della pagina della trappola.',
        },
      },
      commands: {
        heading: 'Comandi',
        intro:
          'Solo i GM possono usare questi comandi. Una trappola si può indicare con l’ID del suo token o con il suo nome.',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        intro: 'Cambiale nella scheda delle impostazioni (!itsatrap settings).',
        colKey: 'Impostazione',
        colDesc: 'Cosa fa',
        rows: {
          language: 'Lingua delle schede in chat e degli handout.',
          announcer: 'Nome mostrato sui messaggi delle trappole in chat.',
          indicator:
            'Come viene segnata una trappola individuata: cerchio e ping, solo ping, o niente.',
          indicatorColour: 'Colore del cerchio della trappola individuata.',
          maxChainDepth: 'Numero massimo di trappole che una catena può far scattare di seguito.',
          outcomeTimeout:
            'Secondi di attesa per il risultato di un tema prima di eseguire le azioni che ne dipendono.',
          diagnostics: 'Se i problemi vengono sussurrati al GM o solo registrati nel log.',
          restartDelayed:
            'Cosa succede alle trappole ritardate che dovevano scattare mentre la sandbox era ferma.',
        },
      },
      api: {
        heading: 'Per gli autori di Mod',
        intro: 'Le altre Mod possono usare queste funzioni dell’oggetto ItsATrap.',
        colFunction: 'Funzione',
        colDesc: 'Cosa fa',
        rows: {
          activate:
            'Fa scattare una trappola. Opzioni: source, triggerToken, force, immediate, origin. Restituisce l’ID dell’attivazione.',
          on: 'Ascolta gli eventi "activated" o "outcome". Restituisce una funzione che interrompe l’ascolto.',
          rearm: 'Riarma una trappola. Opzioni: scenery, detection.',
          resetDetection: 'Permette ai personaggi di individuare di nuovo la trappola.',
          lockPickFailed:
            'Segnala uno scasso fallito ({lockId, tokenId, total, dc}). Fa scattare le trappole collegate.',
          getTrapsOnPage: 'Restituisce le trappole armate di una pagina.',
          registerTheme: 'Registra un tema di trappole.',
        },
        events: [
          'activated: inviato una volta per attivazione, con l’ID dell’attivazione, la trappola, la pagina, la fonte, il token che l’ha fatta scattare e i token coinvolti.',
          'outcome: inviato per ogni bersaglio quando il tema segnala un risultato: hit, miss, saveFailed, savePassed, affected, unavailable o error, con i danni e i loro tipi.',
          '!itsatrap activate, rearm e reset possono essere inviati anche dalle Mod.',
        ],
      },
      upgrading: {
        heading: 'Aggiornare dalla 3.x',
        points: [
          'Le trappole mantengono le loro impostazioni: restano nelle note GM, e i segnalini cobweb, interdiction, fluffy-wing e bleeding-eye hanno lo stesso significato di prima.',
          'Suono, effetti, TokenMod, comandi API e trappole a catena ora vengono eseguiti una volta per attivazione, non una volta per vittima. I comandi API che usavano VICTIM_ID vengono ancora eseguiti per ogni vittima.',
          'La macro TrapMaker ora invia !itsatrap trapmaker. Le vecchie macro e i vecchi pulsanti funzionano ancora.',
          'I temi di trappole per la 3.x continuano a funzionare.',
        ],
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          'ERROR: invalid TrapEffect JSON: le note GM sono state modificate a mano o da un’altra Mod. Apri TrapMaker e clicca Ripristina, oppure configura di nuovo la trappola.',
          'Non succede nulla quando un token si muove: controlla che la trappola sia sul livello GM, abbia il segnalino ragnatela e non sia disattivata, e che Token Collisions, Path Math e Vector Math siano installati.',
          'Le linee o forme selezionate vengono rifiutate: devono essere disegni sulla stessa pagina, e le forme devono essere riempite e chiuse.',
          'Usa !itsatrap check per elencare i problemi della pagina.',
        ],
      },
      languages: {
        heading: 'Lingue',
        body: 'Cambia la lingua con !itsatrap lang seguito da un codice di questa tabella.',
        colLanguage: 'Lingua',
        colNative: 'Nome nativo',
        colCode: 'Codice',
      },
      credits: {
        heading: 'Riconoscimenti',
        original: 'Scritto da',
        jumpgate: 'Supporto a Jumpgate di',
        maintainer: 'Versione 4 di',
        support: 'Segnala i problemi sui forum di Roll20 o su GitHub.',
      },
    },
  };

  var localeJa = {
    titles: {
      ready: "It's a Trap! の準備ができました。",
      menu: "It's a Trap!",
      traps: 'このページの罠',
      check: '罠のチェック',
      pending: '遅延中の罠',
      settings: "It's a Trap! 設定",
      help: "It's a Trap! コマンド",
      trapMaker: 'TrapMaker: {name}',
      rearm: '再設置',
    },
    messages: {
      readyHint:
        'トークンを選択して {macro} マクロをクリックする（または !itsatrap trapmaker と入力する）と罠になります。メニューは !itsatrap と入力してください。',
      upgraded:
        '{version} に更新しました。罠の設定はそのまま残ります。新機能：再設置、発見状態のリセット、背景アクション、TokenMod と API コマンドの対象、トリガー線と図形のチェック。',
      missingDependencies:
        "It's a Trap! には次の Mod が必要ですが、インストールされていません：{mods}。Mod ライブラリからインストールしてください。",
      madeTrap:
        'このトークンは罠になりました。GM レイヤーに移動し、蜘蛛の巣マーカーが付いています。',
      notSaved: '保存されませんでした。',
      savedWithWarnings: '保存しましたが、次を確認してください：',
      rearmed:
        '{trap} を再設置しました。公開されたオブジェクト {moved} 個と背景トークン {scenery} 個を元に戻しました。',
      rearmEnabled: 'この罠は遅延を待つ間オフになっていました。再びオンにしました。',
      detectionReset: '{trap} は再び発見できるようになりました。',
      stillDisabled:
        'この罠はまだ無効です。罠を作動可能にするには TrapMaker で「無効」をオフにしてください。',
      trapDeleted: 'この罠は発動後に削除されました。削除時に保存されたコピーから作り直せます。',
      recreated:
        '{trap} を作り直しました。古いトークンを指定していた連鎖罠とリンクは設定し直す必要があります。',
      settingChanged: '{setting} は {value} になりました。',
      settingsReset: '設定を初期値に戻しました。',
      journalRebuilt: '「{help}」と「{deck}」のハンドアウトを作り直しました。',
    },
    errors: {
      gmOnly: 'このコマンドは GM のみ使用できます。',
      selectToken: '先にトークンを選択してください。',
      trapNotFound: 'このページに罠「{trap}」はありません。',
      nothingToRestore: '戻せる以前の設定がありません。',
      noPending: 'その遅延中の罠はすでに発動したか、取り消されています。',
      badSetting: '「{value}」は {setting} に使える値ではありません。',
      unknownCommand: '不明なコマンド「{command}」です。',
      tryHelp: 'コマンド一覧は !itsatrap help と入力してください。',
      noTokensSelected: 'トークンが選択されていません。',
      recreate: {
        noCopy: 'その罠のコピーは保存されていません。作り直せるのは発動後に削除された罠だけです。',
        createFailed:
          'Roll20 がトークンを作り直せませんでした。画像がマーケットプレイスのものかもしれません。',
      },
    },
    activation: {
      delayed: '{trap} は {seconds} 秒後に発動します。',
      delayedBy: '{who} が {trap} を作動させました。{seconds} 秒後に発動します。',
      failed: {
        notFound: '罠「{trap}」はありません。',
        notATrap: '「{trap}」は罠ではありません。',
        loop: '{trap} はすでに発動中のため、連鎖はそこで止まりました。',
        tooDeep: '{trap} で連鎖する罠が多すぎるため、連鎖はそこで止まりました。',
        disabled: '{trap} は無効です。TrapMaker で「無効」をオフにするか、再設置してください。',
      },
    },
    config: {
      badJson: '罠の GM メモにある設定を次の付近で読み取れませんでした：{near}',
      notObject: '罠の GM メモに罠の設定がありません。',
      fixFirst:
        '先に罠の設定を直してください。「復元」を使うか、GM メモを消してから設定し直してください。',
      themeBroke: '{theme} テーマによって設定が読めなくなったため、変更を取り消しました。',
      badFields: '次の設定に使えない値があります：{fields}',
      notSaved: '{trap} を保存できませんでした：{fields}',
    },
    checks: {
      configFallback: 'GM メモを読み取れません（{detail}）。最後に正常だった設定を使っています。',
      configBroken: 'GM メモを読み取れません（{detail}）。使える以前の設定もありません。',
      badField: '設定「{field}」に使えない値があります。',
      noTriggerLines: 'トリガー範囲が線に設定されていますが、線が選ばれていません。',
      triggerMissing: 'トリガー線（{id}）がもう存在しません。',
      triggerOtherPage: 'トリガー線（{id}）が別のページにあります。',
      noAreaShapes: '発動範囲が図形に設定されていますが、図形が選ばれていません。',
      areaMissing: '発動範囲の図形（{id}）がもう存在しません。',
      areaOtherPage: '発動範囲の図形（{id}）が別のページにあります。',
      areaNotFilled:
        '発動範囲の図形（{id}）に塗りがないため、輪郭に触れたトークンしか捕まりません。',
      areaNotClosed:
        '発動範囲の図形（{id}）が閉じていないため、輪郭に触れたトークンしか捕まりません。',
      ignoreMissing: '無視するトークン（{id}）がもう存在しません。',
      tokenMissing: 'アクション用に選んだトークン（{id}）がもう存在しません。',
      artMissing: '公開用アートワークのトークン（{id}）がもう存在しません。',
      sceneryMissing: '背景トークン（{id}）がもう存在しません。',
      chainMissing: '連鎖罠（{id}）がもう存在しません。',
      delayStops: 'この罠には遅延があるため、作動させたトークンは止められません。',
    },
    geometry: {
      notAPath: '{type} が選択されています。描画ツールで描いた線か図形を選択してください。',
      otherPage: '選択した描画（{id}）が別のページにあります。',
      noLines: 'トリガーに使う線を 1 本以上選択してください。',
      notFilled: '図形 {id} に塗りがありません。中のトークンが捕まるよう塗りの色を付けてください。',
      notClosed: '図形 {id} が閉じていません。中のトークンが捕まるよう閉じてください。',
      noShapes: '発動範囲に使う、塗りのある図形を 1 つ以上選択してください。',
    },
    problems: {
      notANumber: '「{value}」は数値ではありません。',
      badChoice: '「{value}」は選択肢にありません。',
      badVector:
        '「{value}」はベクトルではありません。マス単位で [x y] または [x,y] と入力してください。',
      selectTokens: '先にトークンを選択してから、ボタンをクリックしてください。',
      selectTraps: '先にほかの罠トークンを選択してから、ボタンをクリックしてください。',
      selectLocks: '先に鍵のかかった扉か窓を選択してから、ボタンをクリックしてください。',
      whenNeedsTargets:
        '結果に応じて実行できるのは犠牲者へのアクションだけです。このアクションは毎回実行されます。',
      unknownProperty: '不明な罠の設定「{prop}」です。',
      badDice: '「{value}」は Roll20 で振れるダイス式ではありません。',
    },
    diagnostics: {
      actionFailed: '{trap}：{action} アクションが失敗しました：{error}',
      areaMissing: '{trap}：発動範囲の図形 {id} がもう存在しません。',
      triggerMissing: '{trap}：トリガー線 {id} がもう存在しません。',
      artMissing: '{trap}：公開用アートワーク {id} がもう存在しません。',
      commandFailed: 'コマンド「{command}」が失敗しました：{error}',
      companionFailed: '{mod} が失敗しました：{error}',
      companionMissing: '{mod} がインストールされていないため、罠のその部分は省略しました。',
      conditionNoApi:
        '{mod} はインストールされていますが、まだほかの Mod から状態を受け取れないため、状態は付与されませんでした。',
      configBroken:
        '{trap}：罠の設定を読み取れません（{detail}）。TrapMaker を開いて直してください。',
      configFallback:
        '{trap}：罠の設定を読み取れません（{detail}）。最後に正常だった設定を使いました。',
      delayedGone: '遅延中の罠（{id}）が発動前に削除されました。',
      error: '問題が発生しました：{error}',
      fxFailed: '特殊効果「{fx}」を再生できませんでした：{error}',
      indicatorFailed: '発見済みの罠の円を描けませんでした：{error}',
      listenerFailed: '「{event}」を受け取る Mod が失敗しました：{error}',
      loop: '{trap} はすでに発動中のため、連鎖はそこで止まりました。',
      tooDeep: '{trap} の連鎖は罠 {depth} 個の深さに達したため、そこで止まりました。',
      marketplaceImage: '{name} はマーケットプレイスの画像を使っているため、面を変えられません。',
      noSide: '{name} に面 {side} はありません（面は {count} 個です）。',
      outcomeError: '{trap}：テーマがエラーを報告しました：{error}',
      sceneryMissing: '{trap}：背景トークン {id} がもう存在しません。',
      soundMissing: 'ジュークボックスに「{sound}」という曲はありません。',
      taskRefused:
        'TaskAutomation が {trap} のタスク「{task}」を開始しませんでした。タスクが存在し、Mod から開始できる設定か確認してください。',
      themeFailed: '{theme} 罠テーマが失敗しました：{error}',
    },
    state: {
      armed: '作動可能',
      disabled: '無効',
      revealed: '公開済み',
      noticed: '発見済み',
      waiting: '遅延の待機中',
    },
    sections: {
      core: '罠',
      trigger: 'トリガー',
      activation: '発動時',
      detection: '発見と公開',
      actions: 'アクション',
      scenery: '背景',
      companions: 'ほかの Mod',
      theme: 'テーマ：{theme}',
    },
    hints: {
      trigger: '線をトリガーにするには、線を選択してから「選択した線」を選んでください。',
      area: '図形を範囲にするには、塗りのある閉じた図形を選択してから「選択した図形」を選んでください。',
      tokensTarget:
        '「選んだトークン」を対象にするには、ボタンをクリックする前にトークンを選択してください。',
      scenery:
        '背景トークンを選択してから、「隠す」「表示」「面」をクリックしてください。背景は発動 1 回につき 1 回変わります。',
    },
    props: {
      name: '名前',
      type: '種類',
      message: 'メッセージ',
      disabled: '無効',
      gmOnly: 'GM のみ',
      notes: '秘密のメモ',
      triggerPaths: 'トリガー範囲',
      stopAt: 'トークンを止める',
      ignores: '無視するトークン',
      flying: '飛行中にも有効',
      delay: '遅延',
      effectShape: '発動範囲',
      effectDistance: '爆発半径',
      fx: '特殊効果',
      sound: 'サウンド',
      triggers: '連鎖罠',
      destroyable: '発動後に削除',
      searchDist: '探索距離',
      detectMessage: '発見時のメッセージ',
      revealOpts: '公開',
      revealArt: '公開用アートワーク',
      tokenMod: 'TokenMod',
      api: 'API コマンド',
      task: 'タスク',
      condition: '状態',
      locks: 'リンクした鍵',
      areaOfEffect: '効果範囲',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: '罠の名前',
      type: '罠の種類（罠・危険地帯・隠れた敵）',
      message: '発動時に表示するメッセージ',
      disabled: '無効にしますか？',
      gmOnly: 'GM にだけ表示しますか？',
      notes: 'GM 用の秘密のメモ',
      triggerPaths: 'トリガー範囲',
      stopAt: 'トークンを止める位置',
      ignores: '無視するトークン',
      flying: '飛行中のトークンにも有効？',
      delay: '遅延秒数（空欄でなし）',
      effectShape: '発動範囲',
      effectDistance: '爆発半径',
      fxName: '特殊効果の名前（空欄でなし）',
      fxOffset: '効果の開始位置 [x y]（マス単位・任意）',
      fxDirection: '効果の方向 [x y]（マス単位・任意）',
      sound: 'ジュークボックスの曲',
      triggers: '連鎖罠',
      destroyable: '発動後に罠を削除しますか？',
      searchDist: '受動探索の距離（空欄で無制限）',
      detectMessage: 'キャラクターが発見したときのメッセージ',
      revealActivate: '発動時に公開しますか？',
      revealDetect: '発見時に公開しますか？',
      revealLayer: 'どのレイヤーに公開しますか？',
      revealArt: '公開時に表示するアートワーク',
      tokenMod: 'TokenMod の引数（空欄でなし）',
      target: '実行する対象',
      when: '実行する条件',
      api: 'API コマンド（;; で区切る）',
      sceneryReset: '罠の再設置時に元に戻しますか？',
      side: '面の番号',
      task: 'TaskAutomation のタスク（空欄でなし）',
      conditionName: '状態（空欄でなし）',
      conditionRounds: 'ラウンド数（空欄で解除まで）',
      locks: 'リンクした鍵',
      lockMargin: '解錠の失敗がこの値以上で発動（0 でどんな失敗でも）',
      aoeName: '効果範囲',
      aoeDirection: '方向 [x y]（マス単位・任意）',
      kaboomPower: 'KABOOM の威力',
      kaboomRadius: 'KABOOM の半径',
      kaboomType: 'KABOOM の種類（任意）',
      kaboomScatter: '散らばらせますか？',
      confirmReset: 'すべての設定を初期値に戻しますか？',
    },
    choices: {
      yes: 'はい',
      no: 'いいえ',
      selfRectangle: 'このトークン（長方形）',
      selfCircle: 'このトークン（円）',
      selectedLines: '選択した線',
      none: 'なし',
      selectedTokens: '選択したトークン',
      selectedTraps: '選択した罠',
      selectedLocks: '選択した扉と窓',
      self: 'このトークン',
      burst: '爆発',
      selectedShapes: '選択した図形',
    },
    values: {
      none: 'なし',
      lines: '線 {count} 本',
      selfRectangle: 'このトークン（長方形）',
      selfCircle: 'このトークン（円）',
      stop: {
        center: '中心で',
        edge: '端で',
        none: '止めない',
      },
      tokens: 'トークン {count} 個',
      seconds: '{n} 秒',
      area: {
        self: 'このトークン',
        burst: '爆発',
      },
      shapes: '図形 {count} 個',
      traps: '罠 {count} 個',
      reveal: '発動時：{activate} • 発見時：{detect} • レイヤー：{layer}',
      artLinked: 'アートワークのトークン {count} 個',
      noArt: '罠のトークン自体',
      rounds: '{n} ラウンド',
      untilRemoved: '解除まで',
      lock: '{margin} 以上の失敗',
    },
    layers: {
      map: 'マップ',
      objects: 'トークン',
    },
    targets: {
      victims: '各犠牲者',
      once: '1 回だけ',
      trigger: '作動させたトークン',
      trap: '罠のトークン',
      tokens: '選んだトークン',
    },
    when: {
      always: '常に',
      affected: '影響を受けた',
      hit: '命中',
      miss: '外れ',
      saveFailed: 'セーヴに失敗',
      savePassed: 'セーヴに成功',
    },
    scenery: {
      hide: 'トークン {count} 個を隠す',
      reveal: 'トークン {count} 個を {layer} に表示',
      side: 'トークン {count} 個を面 {side} にする',
      resets: '再設置で元に戻す',
    },
    buttons: {
      activate: '発動',
      rearm: '再設置',
      resetDetection: '発見をリセット',
      refresh: '更新',
      menu: 'メニュー',
      restoreSettings: '最後の正常な設定を復元',
      remove: '削除',
      sceneryHide: '隠す',
      sceneryReveal: '表示',
      scenerySide: '面',
      trapMaker: 'TrapMaker',
      traps: '罠',
      checkPage: 'ページをチェック',
      pending: '遅延中',
      settings: '設定',
      help: 'ヘルプ',
      edit: '編集',
      fire: '今すぐ発動',
      drop: '取り消す',
      change: '変更',
      resetSettings: '設定をリセット',
      recreate: '作り直す',
      rearmAll: '再設置して発見をリセット',
      rebuild: 'ハンドアウトを作り直す',
    },
    menu: {
      page: 'このページ',
      traps: '罠',
      armed: '作動可能',
      noticed: '発見済み',
      pending: '遅延中',
      theme: 'テーマ',
      companions: 'ほかの Mod',
      hint: 'トークンを選択して {macro} をクリックすると罠を設定できます。',
      noTraps: 'このページにはまだ罠がありません。',
      checked: '罠 {traps} 個をチェック：問題 {problems} 件。',
      noPending: '待機中の遅延罠はありません。',
      overdue: '期限切れ（サンドボックスが再起動しました）',
    },
    settings: {
      language: '言語',
      announcer: '告知者の名前',
      indicator: '発見済みの罠の目印',
      indicatorColour: '目印の色（#rrggbb）',
      maxChainDepth: '罠の連鎖の最大数',
      outcomeTimeout: 'テーマの結果を待つ秒数',
      diagnostics: '問題の警告',
      restartDelayed: '再起動後の遅延罠',
    },
    settingValues: {
      indicator: {
        circle: '円とピン',
        ping: 'ピンのみ',
        none: 'なし',
      },
      diagnostics: {
        gm: 'GM にささやく',
        off: 'ログのみ',
      },
      restartDelayed: {
        ask: 'GM に確認',
        activate: '発動させる',
        drop: '取り消す',
      },
    },
    help: {
      menu: 'メニューを表示します。',
      trapmaker: '選択したトークンで TrapMaker を開きます。罠でなければ罠にします。',
      traps: 'このページの罠を一覧表示します。',
      check: 'このページのすべての罠について、なくなった線・図形・トークンがないかチェックします。',
      activate: '罠を今すぐ発動させます（--now で遅延を省略、--force で無効な罠も発動）。',
      rearm:
        '罠を再設置します。公開したものを隠し、再びオンにします（--detection で発見もリセット、--no-scenery で背景はそのまま）。',
      reset: '発見をリセットし、キャラクターが再び罠を発見できるようにします。',
      recreate: '発動後に削除された罠を作り直します。',
      pending: 'まだ待機中の遅延罠を一覧表示します。',
      settings: '設定を表示します。',
      setSetting: '設定を変更します。',
      lang: '言語を変更します。',
      journal: 'ヘルプとコマンドデッキのハンドアウトを作り直します。',
      help: 'これらのコマンドを表示します。',
      more: '「{help}」ハンドアウトで罠のすべての設定を説明しています。',
    },
    deck: {
      menuTitle: 'メニュー',
      menuDesc: 'メニュー、罠の一覧、ページのチェック、遅延中の罠、設定、ヘルプ。',
      selectedTitle: '選択した罠',
      selectedDesc: '先に罠のトークンを選択してください。',
      toolsTitle: 'ツール',
      toolsDesc: '言語を変えたら、これらのハンドアウトを作り直してください。',
      footer: '{macro} マクロで TrapMaker が開きます。詳しいガイド：「{help}」。',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: '隠された罠、トリガー、受動的な発見',
      footer: 'ボタン：「{deck}」',
      overview: {
        heading: '概要',
        body: "It's a Trap! は罠、隠し扉などの仕掛けを GM レイヤーに隠します。トークンが罠のトリガーを通ると罠が発動し、トークンを止め、メッセージを表示し、サウンドと効果を再生し、背景を変え、各犠牲者を罠テーマに渡して攻撃・セーヴ・ダメージを処理させます。トークンが動くと、テーマはキャラクターが受動的に罠を発見できるようにもします。設定するにはトークンを選択して {macro} マクロをクリックしてください。",
      },
      quickStart: {
        heading: 'クイックスタート',
        steps: [
          '罠を置きたい場所のマップにトークンを置きます。',
          'それを選択して TrapMaker マクロをクリックします。トークンは GM レイヤーに移動し、蜘蛛の巣マーカーが付きます。',
          'TrapMaker でメッセージ、トリガー範囲、発動時の処理を設定します。',
          'トークンを上に動かすか、「発動」をクリックしてテストします。',
          '「再設置」をクリックするとすべて元に戻り、もう一度試せます。',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker は罠の設定カードです。各行のボタンで新しい値を入力します。',
          'ボタンは罠の ID を持っているため、2 人の GM が 2 つの罠を同時に編集できます。',
          '変更はすべて保存前にチェックされます。失敗した変更は元の設定を残し、理由を表示します。',
          'GM メモが壊れていると TrapMaker がそれを知らせ、最後に正常だった設定に戻すことを提案します。',
          '罠の GM メモは手で編集しないでください。設定が入っています。',
        ],
      },
      triggers: {
        heading: 'トリガー',
        points: [
          'このトークン（長方形または円）：罠トークン自体の範囲がトリガーになります。',
          '選択した線：同じページに描いた線を 1 本以上選択し、「選択した線」を選びます。どれかを横切ったトークンが罠を作動させます。',
          'なし：移動では決して発動しません。発見されるだけの隠し扉に使います。',
          'トークンを止める：罠の中心、トリガーの端、または止めない。遅延のある罠はトークンを止めません。',
          '飛行中のトークン（fluffy-wing マーカー）は、「飛行中にも有効」がオンでなければ無視されます。',
          '遅延：指定した秒数の後に発動します。待つ間はオフになり、待機はサンドボックスの再起動後も続きます。',
        ],
      },
      activation: {
        heading: '発動時',
        points: [
          '発動範囲：このトークン、指定した半径の爆発、または選択した図形。図形は中のトークンが捕まるよう、塗りがあり閉じている必要があります。',
          'サウンド、特殊効果、効果範囲、KABOOM、公開、背景、連鎖罠、1 回だけのコマンドは、捕まったトークンの数にかかわらず発動 1 回につき 1 回実行されます。',
          '捕まった各トークンはテーマに渡され、テーマが攻撃またはセーヴを振って結果を表示します。',
          'GM のみ：メッセージと結果は GM にだけ届き、目に見える効果は省略されます。',
          '発動後に削除：発動したら罠トークンを削除します。再設置で作り直すことができます。',
        ],
      },
      targets: {
        heading: 'アクションと対象',
        points: [
          'TokenMod と API コマンドにはそれぞれ対象があります：各犠牲者、1 回だけ、作動させたトークン、罠のトークン、選んだトークン。',
          '各犠牲者へのコマンドは結果を待てます：常に、影響を受けた、命中、外れ、セーヴに失敗、セーヴに成功。',
          '複数の API コマンドは ;; で区切り、ID には下のキーワードを使ってください。',
        ],
      },
      scenery: {
        heading: '背景',
        points: [
          '背景アクションは罠の発動時にほかのトークンを変えます：隠す、マップまたはトークンレイヤーに表示する、別の面にする。',
          'たとえば吊り橋は壊れた面に変わります。背景は犠牲者ごとではなく 1 回だけ変わります。',
          'アクションに「再設置で元に戻す」を付けると、罠を再設置したときにトークンが元に戻ります。',
          'マーケットプレイスの画像のトークンは面を変えられません。先に画像をライブラリにアップロードしてください。',
        ],
      },
      detection: {
        heading: '発見と公開',
        points: [
          'トークンが動くと、テーマは探索距離内で見える罠に対して受動探索を振ります。壁は視界を遮ります。',
          '発見された罠には円とピンが付き、トリガー線と図形が表示されます。',
          '公開は、発動時または発見時に罠（またはそのアートワーク）を見えるレイヤーに移します。',
          '公開用アートワークがあると、アートワークが表示され、罠トークンは隠れたまま作動可能です。',
          '「発見をリセット」は円を消し、発見で表示したものを隠し、キャラクターが再び罠を発見できるようにします。',
        ],
      },
      rearm: {
        heading: '再設置',
        points: [
          '再設置は、発動時に罠が公開したものを再び隠し、罠を GM レイヤーに戻します。',
          'Mod が遅延のためにオフにした罠を再びオンにします。あなたが無効にした罠は無効のままです。',
          '「再設置で元に戻す」が付いた背景アクションはトークンを元に戻します。',
          '「再設置して発見をリセット」は両方を一度に行います。',
        ],
      },
      chains: {
        heading: '連鎖罠',
        points: [
          '連鎖罠はこの罠が発動したときに発動します。',
          '連鎖の中ですでに発動中の罠は飛ばされるため、ループが永遠に続くことはありません。',
          '「罠の連鎖の最大数」の設定でとても長い連鎖を止めます。',
        ],
      },
      companions: {
        heading: 'ほかの Mod',
        points: [
          'TokenMod：罠が対象にするトークンを変えます（マーカー、バー、光源）。',
          'TaskAutomation：発動 1 回につき 1 回タスクを開始します。タスクは GM サービスとして実行する必要があります。罠、作動させたトークン、影響を受けたトークンが渡されます。',
          'Condition Tracker 1.3.0 以降：影響を受けた各トークンに状態を付与します。',
          'Locksmith：罠を鍵のかかった扉や窓にリンクします。解錠が指定値以上失敗すると発動します。',
          'ScriptCards：API コマンドのアクションでスクリプトを呼び出し、キーワードで ID を渡します。',
          'Combat Encounter Director 1.0.4 以降：!ced reveal --ids TARGET_ID などの API コマンドで、選んだトークンを公開、非表示、または増援します。',
          'Areas of Effect と KABOOM：インストールされていれば表示されます。',
        ],
      },
      themes: {
        heading: '罠テーマ',
        points: [
          '罠テーマはゲームシステムを追加します：攻撃、セーヴ、ダメージ、受動探索。',
          'お使いのシステム用のテーマをインストールしてください。テーマがなければ、既定のテーマはメッセージを表示するだけです。',
          'テーマの設定は TrapMaker の「テーマ」に表示されます。',
          "It's a Trap! 3 用に書かれたテーマもそのまま動きます。",
        ],
      },
      keywords: {
        heading: 'コマンドのキーワード',
        intro: 'API コマンドでは次のキーワードを使えます。コマンドを送る前に置き換えられます。',
        colKeyword: 'キーワード',
        colDesc: '置き換え先',
        rows: {
          TRAP_ID: '罠トークンの ID。',
          VICTIM_ID: '犠牲者のトークン ID。',
          VICTIM_CHAR_ID: '犠牲者のキャラクター ID。',
          VICTIM_CHAR_NAME: '犠牲者のキャラクター名。',
          TARGET_ID: '対象トークンの ID（犠牲者、作動させたトークン、罠、または選んだトークン）。',
          TRIGGER_ID: '罠を作動させたトークンの ID。',
          ACTIVATION_ID: 'この発動の ID。',
          AFFECTED_IDS: '影響を受けたすべてのトークンの ID（カンマ区切り）。',
          PAGE_ID: '罠があるページの ID。',
        },
      },
      commands: {
        heading: 'コマンド',
        intro: 'これらのコマンドは GM だけが使えます。罠はトークン ID か名前で指定できます。',
        colCommand: 'コマンド',
        colDesc: '内容',
      },
      settings: {
        heading: '設定',
        intro: '設定カード（!itsatrap settings）で変更します。',
        colKey: '設定',
        colDesc: '内容',
        rows: {
          language: 'チャットカードとハンドアウトの言語。',
          announcer: 'チャットの罠メッセージに表示される名前。',
          indicator: '発見された罠の目印：円とピン、ピンのみ、またはなし。',
          indicatorColour: '発見済みの罠の円の色。',
          maxChainDepth: '1 つの連鎖で続けて発動できる罠の最大数。',
          outcomeTimeout: '結果に応じたアクションを実行する前に、テーマの結果を待つ秒数。',
          diagnostics: '問題を GM にささやくか、ログに記録するだけにするか。',
          restartDelayed: 'サンドボックス停止中に期限が来た遅延罠をどうするか。',
        },
      },
      api: {
        heading: 'Mod 作者向け',
        intro: 'ほかの Mod は ItsATrap オブジェクトの次の関数を使えます。',
        colFunction: '関数',
        colDesc: '内容',
        rows: {
          activate:
            '罠を発動させます。オプション：source、triggerToken、force、immediate、origin。発動 ID を返します。',
          on: '"activated" または "outcome" イベントを受け取ります。受け取りを止める関数を返します。',
          rearm: '罠を再設置します。オプション：scenery、detection。',
          resetDetection: 'キャラクターが再び罠を発見できるようにします。',
          lockPickFailed:
            '解錠の失敗を報告します（{lockId, tokenId, total, dc}）。リンクした罠を発動させます。',
          getTrapsOnPage: 'ページ上の作動可能な罠を返します。',
          registerTheme: '罠テーマを登録します。',
        },
        events: [
          'activated：発動ごとに 1 回送られます。発動 ID、罠、ページ、発生源、作動させたトークン、影響を受けたトークンを含みます。',
          'outcome：テーマが結果を報告したとき対象ごとに送られます。hit、miss、saveFailed、savePassed、affected、unavailable、error のいずれかで、ダメージとその種類を含みます。',
          '!itsatrap activate、rearm、reset は Mod からも送れます。',
        ],
      },
      upgrading: {
        heading: '3.x からのアップグレード',
        points: [
          '罠の設定はそのまま残ります。設定は GM メモに残り、cobweb・interdiction・fluffy-wing・bleeding-eye の各マーカーの意味も以前と同じです。',
          'サウンド、効果、TokenMod と API コマンド、連鎖罠は、犠牲者ごとではなく発動 1 回につき 1 回実行されるようになりました。VICTIM_ID を使う API コマンドは引き続き犠牲者ごとに実行されます。',
          'TrapMaker マクロは !itsatrap trapmaker を送るようになりました。古いマクロとボタンも動きます。',
          '3.x 用の罠テーマもそのまま動きます。',
        ],
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          'ERROR: invalid TrapEffect JSON：GM メモが手作業かほかの Mod で変更されました。TrapMaker を開いて「復元」をクリックするか、罠を設定し直してください。',
          'トークンが動いても何も起きない：罠が GM レイヤーにあり、蜘蛛の巣マーカーが付いていて無効でないこと、そして Token Collisions、Path Math、Vector Math がインストールされていることを確認してください。',
          '選択した線や図形が受け付けられない：同じページの描画である必要があり、図形は塗りがあり閉じている必要があります。',
          'ページ上の問題を一覧表示するには !itsatrap check を使ってください。',
        ],
      },
      languages: {
        heading: '言語',
        body: '言語を変えるには、!itsatrap lang の後にこの表のコードを入力してください。',
        colLanguage: '言語',
        colNative: '現地語での名前',
        colCode: 'コード',
      },
      credits: {
        heading: 'クレジット',
        original: '作者',
        jumpgate: 'Jumpgate 対応',
        maintainer: 'バージョン 4',
        support: '問題は Roll20 フォーラムか GitHub で報告してください。',
      },
    },
  };

  var localeKo = {
    titles: {
      ready: "It's a Trap! 준비 완료.",
      menu: "It's a Trap!",
      traps: '이 페이지의 함정',
      check: '함정 점검',
      pending: '지연된 함정',
      settings: "It's a Trap! 설정",
      help: "It's a Trap! 명령어",
      trapMaker: 'TrapMaker: {name}',
      rearm: '재장전',
    },
    messages: {
      readyHint:
        '토큰을 선택하고 {macro} 매크로를 클릭하면(또는 !itsatrap trapmaker 입력) 함정이 됩니다. 메뉴는 !itsatrap 을 입력하세요.',
      upgraded:
        '{version}(으)로 업데이트되었습니다. 함정 설정은 그대로 유지됩니다. 새 기능: 재장전, 발견 초기화, 배경 동작, TokenMod 및 API 명령 대상, 트리거 선과 도형 점검.',
      missingDependencies:
        "It's a Trap! 에 필요한 Mod가 설치되어 있지 않습니다: {mods}. Mod 라이브러리에서 설치하세요.",
      madeTrap: '이 토큰은 이제 함정입니다. GM 레이어로 옮겨졌고 거미줄 마커가 붙었습니다.',
      notSaved: '저장되지 않았습니다.',
      savedWithWarnings: '저장했지만 다음을 확인하세요:',
      rearmed:
        '{trap} 재장전 완료. 드러난 오브젝트 {moved}개와 배경 토큰 {scenery}개를 되돌렸습니다.',
      rearmEnabled: '지연을 기다리는 동안 꺼져 있던 함정을 다시 켰습니다.',
      detectionReset: '{trap}을(를) 다시 발견할 수 있습니다.',
      stillDisabled:
        '함정이 아직 비활성화 상태입니다. 작동시키려면 TrapMaker에서 비활성화를 끄세요.',
      trapDeleted: '이 함정은 발동 후 삭제되었습니다. 삭제 시 보관된 사본으로 다시 만드세요.',
      recreated:
        '{trap}을(를) 다시 만들었습니다. 예전 토큰을 지정했던 연쇄 함정과 링크는 다시 설정해야 합니다.',
      settingChanged: '{setting}이(가) 이제 {value}입니다.',
      settingsReset: '설정을 기본값으로 되돌렸습니다.',
      journalRebuilt: '"{help}" 및 "{deck}" 핸드아웃을 다시 만들었습니다.',
    },
    errors: {
      gmOnly: 'GM만 이 명령을 사용할 수 있습니다.',
      selectToken: '먼저 토큰을 선택하세요.',
      trapNotFound: '이 페이지에 "{trap}" 함정이 없습니다.',
      nothingToRestore: '되돌릴 이전 설정이 없습니다.',
      noPending: '그 지연된 함정은 이미 발동했거나 취소되었습니다.',
      badSetting: '"{value}"은(는) {setting}에 쓸 수 없는 값입니다.',
      unknownCommand: '알 수 없는 명령 "{command}".',
      tryHelp: '명령어 목록은 !itsatrap help 를 입력하세요.',
      noTokensSelected: '선택된 토큰이 없습니다.',
      recreate: {
        noCopy:
          '그 함정의 사본이 보관되지 않았습니다. 발동 후 삭제된 함정만 다시 만들 수 있습니다.',
        createFailed: 'Roll20이 토큰을 다시 만들지 못했습니다. 마켓플레이스 이미지일 수 있습니다.',
      },
    },
    activation: {
      delayed: '{trap}이(가) {seconds}초 후 발동합니다.',
      delayedBy: '{who}이(가) {trap}을(를) 건드렸습니다. {seconds}초 후 발동합니다.',
      failed: {
        notFound: '"{trap}" 함정이 없습니다.',
        notATrap: '"{trap}"은(는) 함정이 아닙니다.',
        loop: '{trap}이(가) 이미 발동 중이므로 연쇄를 여기서 멈췄습니다.',
        tooDeep: '{trap}에서 연쇄된 함정이 너무 많아 여기서 멈췄습니다.',
        disabled: '{trap}이(가) 비활성화 상태입니다. TrapMaker에서 비활성화를 끄거나 재장전하세요.',
      },
    },
    config: {
      badJson: '함정의 GM 노트에 있는 설정을 읽을 수 없습니다. 위치: {near}',
      notObject: '함정의 GM 노트에 함정 설정이 없습니다.',
      fixFirst: '먼저 함정 설정을 고치세요: 복원을 사용하거나, GM 노트를 비우고 다시 설정하세요.',
      themeBroke: '{theme} 테마 때문에 설정을 읽을 수 없게 되어 변경을 취소했습니다.',
      badFields: '다음 설정에 쓸 수 없는 값이 있습니다: {fields}',
      notSaved: '{trap}을(를) 저장할 수 없습니다: {fields}',
    },
    checks: {
      configFallback:
        'GM 노트를 읽을 수 없습니다({detail}). 마지막으로 정상 작동한 설정을 사용합니다.',
      configBroken: 'GM 노트를 읽을 수 없고({detail}) 사용할 이전 설정도 없습니다.',
      badField: '설정 "{field}"에 쓸 수 없는 값이 있습니다.',
      noTriggerLines: '트리거 영역이 선으로 설정되어 있지만 선택된 선이 없습니다.',
      triggerMissing: '트리거 선({id})이 더 이상 존재하지 않습니다.',
      triggerOtherPage: '트리거 선({id})이 다른 페이지에 있습니다.',
      noAreaShapes: '발동 영역이 도형으로 설정되어 있지만 선택된 도형이 없습니다.',
      areaMissing: '발동 도형({id})이 더 이상 존재하지 않습니다.',
      areaOtherPage: '발동 도형({id})이 다른 페이지에 있습니다.',
      areaNotFilled: '발동 도형({id})에 채우기가 없어 윤곽선에 닿은 토큰만 잡힙니다.',
      areaNotClosed: '발동 도형({id})이 닫혀 있지 않아 윤곽선에 닿은 토큰만 잡힙니다.',
      ignoreMissing: '무시할 토큰({id})이 더 이상 존재하지 않습니다.',
      tokenMissing: '동작용으로 고른 토큰({id})이 더 이상 존재하지 않습니다.',
      artMissing: '공개 아트워크 토큰({id})이 더 이상 존재하지 않습니다.',
      sceneryMissing: '배경 토큰({id})이 더 이상 존재하지 않습니다.',
      chainMissing: '연쇄 함정({id})이 더 이상 존재하지 않습니다.',
      delayStops: '이 함정에는 지연이 있어서, 함정을 건드린 토큰을 멈추지 않습니다.',
    },
    geometry: {
      notAPath: '{type}이(가) 선택되었습니다. 그리기 도구로 그린 선이나 도형을 선택하세요.',
      otherPage: '선택한 그림({id})이 다른 페이지에 있습니다.',
      noLines: '트리거로 쓸 선을 하나 이상 선택하세요.',
      notFilled: '도형 {id}에 채우기가 없습니다. 안에 있는 토큰이 잡히도록 채우기 색을 지정하세요.',
      notClosed: '도형 {id}이(가) 닫혀 있지 않습니다. 안에 있는 토큰이 잡히도록 닫으세요.',
      noShapes: '발동 영역으로 쓸 채워진 도형을 하나 이상 선택하세요.',
    },
    problems: {
      notANumber: '"{value}"은(는) 숫자가 아닙니다.',
      badChoice: '"{value}"은(는) 선택지에 없습니다.',
      badVector: '"{value}"은(는) 벡터가 아닙니다. 칸 단위로 [x y] 또는 [x,y]를 사용하세요.',
      selectTokens: '먼저 토큰을 선택한 다음 버튼을 클릭하세요.',
      selectTraps: '먼저 다른 함정 토큰을 선택한 다음 버튼을 클릭하세요.',
      selectLocks: '먼저 잠긴 문이나 창문을 선택한 다음 버튼을 클릭하세요.',
      whenNeedsTargets:
        '결과에 따라 실행할 수 있는 것은 피해자 대상 동작뿐입니다. 이 동작은 매번 실행됩니다.',
      unknownProperty: '알 수 없는 함정 설정 "{prop}".',
      badDice: '"{value}"은(는) Roll20이 굴릴 수 있는 주사위 식이 아닙니다.',
    },
    diagnostics: {
      actionFailed: '{trap}: {action} 동작이 실패했습니다: {error}',
      areaMissing: '{trap}: 발동 도형 {id}이(가) 더 이상 존재하지 않습니다.',
      triggerMissing: '{trap}: 트리거 선 {id}이(가) 더 이상 존재하지 않습니다.',
      artMissing: '{trap}: 공개 아트워크 {id}이(가) 더 이상 존재하지 않습니다.',
      commandFailed: '명령 "{command}"이(가) 실패했습니다: {error}',
      companionFailed: '{mod} 실패: {error}',
      companionMissing: '{mod}이(가) 설치되어 있지 않아 함정의 해당 부분을 건너뛰었습니다.',
      conditionNoApi:
        '{mod}이(가) 설치되어 있지만 아직 다른 Mod에서 상태를 받을 수 없어 상태를 적용하지 않았습니다.',
      configBroken: '{trap}: 함정 설정을 읽을 수 없습니다({detail}). TrapMaker를 열어 고치세요.',
      configFallback:
        '{trap}: 함정 설정을 읽을 수 없습니다({detail}). 마지막으로 정상 작동한 설정을 사용했습니다.',
      delayedGone: '지연된 함정({id})이 발동 전에 삭제되었습니다.',
      error: '문제가 발생했습니다: {error}',
      fxFailed: '특수 효과 "{fx}"을(를) 재생할 수 없습니다: {error}',
      indicatorFailed: '발견된 함정 원을 그릴 수 없습니다: {error}',
      listenerFailed: '"{event}"을(를) 수신하는 Mod가 실패했습니다: {error}',
      loop: '{trap}이(가) 이미 발동 중이므로 연쇄를 여기서 멈췄습니다.',
      tooDeep: '{trap}에서 연쇄가 {depth}단계 깊이여서 여기서 멈췄습니다.',
      marketplaceImage: '{name}은(는) 마켓플레이스 이미지를 사용하므로 면을 바꿀 수 없습니다.',
      noSide: '{name}에는 {side}번 면이 없습니다(면 {count}개).',
      outcomeError: '{trap}: 테마가 오류를 보고했습니다: {error}',
      sceneryMissing: '{trap}: 배경 토큰 {id}이(가) 더 이상 존재하지 않습니다.',
      soundMissing: '"{sound}"(이)라는 주크박스 트랙이 없습니다.',
      taskRefused:
        'TaskAutomation이 {trap}의 작업 "{task}"을(를) 시작하지 않았습니다. 작업이 존재하고 Mod가 시작할 수 있는지 확인하세요.',
      themeFailed: '{theme} 함정 테마가 실패했습니다: {error}',
    },
    state: {
      armed: '작동 중',
      disabled: '비활성화',
      revealed: '드러남',
      noticed: '발견됨',
      waiting: '지연 대기 중',
    },
    sections: {
      core: '함정',
      trigger: '트리거',
      activation: '발동 시',
      detection: '발견과 공개',
      actions: '동작',
      scenery: '배경',
      companions: '다른 Mod',
      theme: '테마: {theme}',
    },
    hints: {
      trigger: '선을 트리거로 쓰려면 선을 선택한 다음 "선택한 선"을 고르세요.',
      area: '도형을 영역으로 쓰려면 채워지고 닫힌 도형을 선택한 다음 "선택한 도형"을 고르세요.',
      tokensTarget: '"고른 토큰" 대상을 쓰려면 버튼을 클릭하기 전에 토큰을 선택하세요.',
      scenery:
        '배경 토큰을 선택한 다음 숨기기, 표시 또는 면을 클릭하세요. 배경은 발동당 한 번 바뀝니다.',
    },
    props: {
      name: '이름',
      type: '종류',
      message: '메시지',
      disabled: '비활성화',
      gmOnly: 'GM 전용',
      notes: '비밀 메모',
      triggerPaths: '트리거 영역',
      stopAt: '토큰 멈춤',
      ignores: '무시할 토큰',
      flying: '비행 토큰에 적용',
      delay: '지연',
      effectShape: '발동 영역',
      effectDistance: '폭발 반경',
      fx: '특수 효과',
      sound: '소리',
      triggers: '연쇄 함정',
      destroyable: '발동 후 삭제',
      searchDist: '탐색 거리',
      detectMessage: '발견 메시지',
      revealOpts: '공개',
      revealArt: '공개 아트워크',
      tokenMod: 'TokenMod',
      api: 'API 명령',
      task: '작업',
      condition: '상태',
      locks: '연결된 자물쇠',
      areaOfEffect: '효과 범위',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: '함정 이름',
      type: '함정 종류 (함정 또는 위험 요소 또는 숨은 적)',
      message: '발동 시 표시할 메시지',
      disabled: '비활성화할까요?',
      gmOnly: 'GM에게만 표시할까요?',
      notes: 'GM용 비밀 메모',
      triggerPaths: '트리거 영역',
      stopAt: '토큰이 멈출 위치',
      ignores: '무시할 토큰',
      flying: '비행 토큰에도 적용할까요?',
      delay: '지연 시간(초) (없으면 비워 두기)',
      effectShape: '발동 영역',
      effectDistance: '폭발 반경',
      fxName: '특수 효과 이름 (없으면 비워 두기)',
      fxOffset: '효과 시작 오프셋 [x y] 칸 단위 (선택 사항)',
      fxDirection: '효과 방향 [x y] 칸 단위 (선택 사항)',
      sound: '주크박스 트랙',
      triggers: '연쇄 함정',
      destroyable: '발동 후 함정을 삭제할까요?',
      searchDist: '수동 탐색 거리 (제한 없으면 비워 두기)',
      detectMessage: '캐릭터가 발견했을 때의 메시지',
      revealActivate: '발동 시 공개할까요?',
      revealDetect: '발견 시 공개할까요?',
      revealLayer: '어느 레이어에 공개할까요?',
      revealArt: '공개 시 표시할 아트워크',
      tokenMod: 'TokenMod 인수 (없으면 비워 두기)',
      target: '실행 대상',
      when: '실행 조건',
      api: 'API 명령 (;;로 구분)',
      sceneryReset: '함정을 재장전할 때 되돌릴까요?',
      side: '면 번호',
      task: 'TaskAutomation 작업 (없으면 비워 두기)',
      conditionName: '상태 (없으면 비워 두기)',
      conditionRounds: '라운드 수 (제거할 때까지면 비워 두기)',
      locks: '연결된 자물쇠',
      lockMargin: '자물쇠 따기가 최소 이만큼 실패하면 발동 (0이면 모든 실패)',
      aoeName: '효과 범위',
      aoeDirection: '방향 [x y] 칸 단위 (선택 사항)',
      kaboomPower: 'KABOOM 위력',
      kaboomRadius: 'KABOOM 반경',
      kaboomType: 'KABOOM 종류 (선택 사항)',
      kaboomScatter: '흩뿌릴까요?',
      confirmReset: '모든 설정을 기본값으로 되돌릴까요?',
    },
    choices: {
      yes: '예',
      no: '아니요',
      selfRectangle: '이 토큰 (사각형)',
      selfCircle: '이 토큰 (원)',
      selectedLines: '선택한 선',
      none: '없음',
      selectedTokens: '선택한 토큰',
      selectedTraps: '선택한 함정',
      selectedLocks: '선택한 문과 창문',
      self: '이 토큰',
      burst: '폭발',
      selectedShapes: '선택한 도형',
    },
    values: {
      none: '없음',
      lines: '선 {count}개',
      selfRectangle: '이 토큰 (사각형)',
      selfCircle: '이 토큰 (원)',
      stop: {
        center: '중앙에서',
        edge: '가장자리에서',
        none: '멈추지 않음',
      },
      tokens: '토큰 {count}개',
      seconds: '{n}초',
      area: {
        self: '이 토큰',
        burst: '폭발',
      },
      shapes: '도형 {count}개',
      traps: '함정 {count}개',
      reveal: '발동 시: {activate} • 발견 시: {detect} • 레이어: {layer}',
      artLinked: '아트워크 토큰 {count}개',
      noArt: '함정 토큰 자체',
      rounds: '{n}라운드',
      untilRemoved: '제거할 때까지',
      lock: '{margin} 이상 실패',
    },
    layers: {
      map: '지도',
      objects: '토큰',
    },
    targets: {
      victims: '각 피해자',
      once: '한 번',
      trigger: '함정을 건드린 토큰',
      trap: '함정 토큰',
      tokens: '고른 토큰',
    },
    when: {
      always: '항상',
      affected: '영향받음',
      hit: '명중',
      miss: '빗나감',
      saveFailed: '내성 실패',
      savePassed: '내성 성공',
    },
    scenery: {
      hide: '토큰 {count}개 숨기기',
      reveal: '토큰 {count}개를 {layer}에 표시',
      side: '토큰 {count}개를 {side}번 면으로 바꾸기',
      resets: '재장전 시 되돌림',
    },
    buttons: {
      activate: '발동',
      rearm: '재장전',
      resetDetection: '발견 초기화',
      refresh: '새로 고침',
      menu: '메뉴',
      restoreSettings: '마지막 정상 설정 복원',
      remove: '제거',
      sceneryHide: '숨기기',
      sceneryReveal: '표시',
      scenerySide: '면',
      trapMaker: 'TrapMaker',
      traps: '함정',
      checkPage: '페이지 점검',
      pending: '지연',
      settings: '설정',
      help: '도움말',
      edit: '편집',
      fire: '지금 발동',
      drop: '취소',
      change: '변경',
      resetSettings: '설정 초기화',
      recreate: '다시 만들기',
      rearmAll: '재장전 및 발견 초기화',
      rebuild: '핸드아웃 다시 만들기',
    },
    menu: {
      page: '이 페이지',
      traps: '함정',
      armed: '작동 중',
      noticed: '발견됨',
      pending: '지연',
      theme: '테마',
      companions: '다른 Mod',
      hint: '토큰을 선택하고 {macro}을(를) 클릭해 함정을 설정하세요.',
      noTraps: '이 페이지에는 아직 함정이 없습니다.',
      checked: '함정 {traps}개 점검: 문제 {problems}개.',
      noPending: '대기 중인 지연된 함정이 없습니다.',
      overdue: '기한 지남 (샌드박스가 재시작됨)',
    },
    settings: {
      language: '언어',
      announcer: '알림 이름',
      indicator: '발견된 함정 표시',
      indicatorColour: '표시 색상 (#rrggbb)',
      maxChainDepth: '최대 함정 연쇄 길이',
      outcomeTimeout: '테마 결과를 기다릴 시간(초)',
      diagnostics: '문제 경고',
      restartDelayed: '재시작 후 지연된 함정',
    },
    settingValues: {
      indicator: {
        circle: '원과 핑',
        ping: '핑만',
        none: '없음',
      },
      diagnostics: {
        gm: 'GM에게 귓속말',
        off: '로그만',
      },
      restartDelayed: {
        ask: 'GM에게 묻기',
        activate: '발동시키기',
        drop: '취소하기',
      },
    },
    help: {
      menu: '메뉴를 표시합니다.',
      trapmaker: '선택한 토큰에서 TrapMaker를 엽니다. 함정이 아니면 함정으로 만듭니다.',
      traps: '이 페이지의 함정 목록을 표시합니다.',
      check: '이 페이지의 모든 함정에서 없어진 선, 도형, 토큰을 점검합니다.',
      activate:
        '함정을 지금 발동합니다 (--now 는 지연을 건너뛰고, --force 는 비활성화된 함정도 발동합니다).',
      rearm:
        '함정을 재장전합니다: 드러낸 것을 숨기고 다시 켭니다 (--detection 은 발견도 초기화하고, --no-scenery 는 배경을 그대로 둡니다).',
      reset: '발견을 초기화해 캐릭터가 함정을 다시 발견할 수 있게 합니다.',
      recreate: '발동 후 삭제된 함정을 다시 만듭니다.',
      pending: '아직 대기 중인 지연된 함정 목록을 표시합니다.',
      settings: '설정을 표시합니다.',
      setSetting: '설정을 변경합니다.',
      lang: '언어를 변경합니다.',
      journal: '도움말 및 Command Deck 핸드아웃을 다시 만듭니다.',
      help: '이 명령어 목록을 표시합니다.',
      more: '"{help}" 핸드아웃에 모든 함정 설정이 설명되어 있습니다.',
    },
    deck: {
      menuTitle: '메뉴',
      menuDesc: '메뉴, 함정 목록, 페이지 점검, 지연된 함정, 설정, 도움말.',
      selectedTitle: '선택한 함정',
      selectedDesc: '먼저 함정 토큰을 선택하세요.',
      toolsTitle: '도구',
      toolsDesc: '언어를 바꾼 뒤 이 핸드아웃들을 다시 만드세요.',
      footer: '{macro} 매크로로 TrapMaker를 엽니다. 전체 안내: "{help}".',
    },
    handout: {
      versionLabel: '버전',
      subtitle: '숨겨진 함정, 트리거, 수동 발견',
      footer: '버튼: "{deck}"',
      overview: {
        heading: '개요',
        body: "It's a Trap! 은 함정, 비밀 문 및 기타 깜짝 요소를 GM 레이어에 숨깁니다. 토큰이 함정의 트리거를 지나가면 함정이 발동합니다: 토큰을 멈추고, 메시지를 표시하고, 소리와 효과를 재생하고, 배경을 바꾸고, 각 피해자를 함정 테마에 넘겨 공격, 내성, 피해를 처리합니다. 토큰이 움직이면 테마가 캐릭터의 수동 함정 발견도 처리합니다. 토큰을 선택하고 {macro} 매크로를 클릭해 함정을 설정하세요.",
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '함정이 있는 위치의 지도에 토큰을 놓습니다.',
          '토큰을 선택하고 TrapMaker 매크로를 클릭합니다. 토큰이 GM 레이어로 옮겨지고 거미줄 마커가 붙습니다.',
          'TrapMaker에서 메시지, 트리거 영역, 발동 시 일어날 일을 설정합니다.',
          '토큰을 함정 위로 움직여 시험하거나 발동을 클릭합니다.',
          '재장전을 클릭하면 모든 것이 원래대로 돌아가 다시 시험할 수 있습니다.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker는 함정의 설정 카드입니다. 각 행의 버튼을 누르면 새 값을 묻습니다.',
          '버튼에 함정 ID가 들어 있어 GM 두 명이 동시에 서로 다른 함정을 편집할 수 있습니다.',
          '모든 변경은 저장 전에 점검됩니다. 실패한 변경은 이전 설정을 그대로 두고 이유를 알려 줍니다.',
          'GM 노트가 손상되면 TrapMaker가 알려 주고 마지막으로 정상 작동한 설정을 되돌리도록 제안합니다.',
          '함정의 GM 노트를 직접 편집하지 마세요: 함정 설정이 들어 있습니다.',
        ],
      },
      triggers: {
        heading: '트리거',
        points: [
          '이 토큰 (사각형 또는 원): 함정 토큰 자체의 영역이 트리거입니다.',
          '선택한 선: 같은 페이지에 그린 선을 하나 이상 선택한 다음 선택한 선을 고릅니다. 그중 어느 선이든 넘는 토큰이 함정을 발동시킵니다.',
          '없음: 이동으로는 함정이 발동하지 않습니다. 발견만 되는 비밀 문에 사용하세요.',
          '토큰 멈춤: 함정 중앙, 트리거 가장자리, 또는 멈추지 않음. 지연이 있는 함정은 토큰을 멈추지 않습니다.',
          '비행 토큰(fluffy-wing 마커)은 비행 토큰에 적용이 켜져 있지 않으면 무시됩니다.',
          '지연: 지정한 초가 지난 뒤 함정이 발동합니다. 기다리는 동안 함정은 꺼져 있으며, 대기는 샌드박스 재시작 후에도 유지됩니다.',
        ],
      },
      activation: {
        heading: '발동 시',
        points: [
          '발동 영역: 이 토큰, 지정한 반경의 폭발, 또는 선택한 도형. 안에 있는 토큰이 잡히도록 도형은 채워지고 닫혀 있어야 합니다.',
          '소리, 특수 효과, 효과 범위, KABOOM, 공개, 배경, 연쇄 함정, 한 번만 실행되는 명령은 잡힌 토큰 수와 관계없이 발동당 한 번 실행됩니다.',
          '잡힌 토큰은 각각 테마에 넘겨지며, 테마가 공격이나 내성을 굴리고 결과를 표시합니다.',
          'GM 전용: 메시지와 결과가 GM에게만 가고, 보이는 효과는 건너뜁니다.',
          '발동 후 삭제: 함정이 발동하면 함정 토큰이 삭제됩니다. 재장전 시 다시 만들도록 제안합니다.',
        ],
      },
      targets: {
        heading: '동작과 대상',
        points: [
          'TokenMod와 API 명령에는 각각 대상이 있습니다: 각 피해자, 한 번, 함정을 건드린 토큰, 함정 토큰, 또는 고른 토큰.',
          '각 피해자 대상 명령은 결과를 기다릴 수 있습니다: 항상, 영향받음, 명중, 빗나감, 내성 실패, 내성 성공.',
          'API 명령 여러 개는 ;; 로 구분하고, ID에는 아래 키워드를 사용하세요.',
        ],
      },
      scenery: {
        heading: '배경',
        points: [
          '배경 동작은 함정이 발동할 때 다른 토큰을 바꿉니다: 숨기기, 지도 또는 토큰 레이어에 표시하기, 다른 면으로 바꾸기.',
          '예를 들어 밧줄 다리는 끊어진 면으로 바뀝니다. 배경은 피해자마다가 아니라 한 번만 바뀝니다.',
          '동작에 "재장전 시 되돌림"을 표시하면 함정을 재장전할 때 토큰이 원래대로 돌아갑니다.',
          '마켓플레이스 이미지 토큰은 면을 바꿀 수 없습니다. 먼저 이미지를 라이브러리에 업로드하세요.',
        ],
      },
      detection: {
        heading: '발견과 공개',
        points: [
          '토큰이 움직이면 테마가 탐색 거리 안에서 보이는 함정에 대해 수동 탐색을 굴립니다. 벽은 시야를 막습니다.',
          '발견된 함정에는 원과 핑이 표시되고, 트리거 선과 도형이 보이게 됩니다.',
          '공개는 함정이 발동하거나 발견될 때 함정(또는 아트워크)을 보이는 레이어로 옮깁니다.',
          '공개 아트워크가 있으면 아트워크가 표시되고, 함정 토큰은 숨겨진 채 작동 상태로 남습니다.',
          '발견 초기화는 원을 지우고, 발견으로 드러난 것을 숨기고, 캐릭터가 함정을 다시 발견할 수 있게 합니다.',
        ],
      },
      rearm: {
        heading: '재장전',
        points: [
          '재장전은 함정이 발동할 때 드러낸 것을 다시 숨기고 함정을 GM 레이어로 되돌립니다.',
          'Mod가 지연 때문에 꺼 둔 함정을 다시 켭니다. 직접 비활성화한 함정은 비활성화 상태로 남습니다.',
          '"재장전 시 되돌림"이 표시된 배경 동작은 토큰을 원래대로 돌려놓습니다.',
          '재장전 및 발견 초기화는 둘을 한 번에 합니다.',
        ],
      },
      chains: {
        heading: '연쇄 함정',
        points: [
          '연쇄 함정은 이 함정이 발동할 때 함께 발동합니다.',
          '연쇄 안에서 이미 발동 중인 함정은 건너뛰므로 무한 반복되지 않습니다.',
          '최대 함정 연쇄 길이 설정이 너무 긴 연쇄를 멈춥니다.',
        ],
      },
      companions: {
        heading: '다른 Mod',
        points: [
          'TokenMod: 함정이 대상으로 하는 토큰을 바꿉니다 (마커, 바, 조명).',
          'TaskAutomation: 발동당 한 번 작업을 시작합니다. 작업은 GM 서비스로 실행되어야 합니다. 함정, 트리거, 영향받은 토큰이 작업에 전달됩니다.',
          'Condition Tracker 1.3.0 이상: 영향받은 각 토큰에 상태를 추가합니다.',
          'Locksmith: 함정을 잠긴 문이나 창문에 연결합니다. 자물쇠 따기가 최소 지정한 차이로 실패하면 발동합니다.',
          'ScriptCards: API 명령 동작으로 스크립트를 호출하고 키워드로 ID를 전달합니다.',
          'Combat Encounter Director 1.0.4 이상: !ced reveal --ids TARGET_ID 같은 API 명령으로 선택한 토큰을 공개하거나 숨기거나 증원합니다.',
          'Areas of Effect와 KABOOM: 설치되어 있으면 표시됩니다.',
        ],
      },
      themes: {
        heading: '함정 테마',
        points: [
          '함정 테마는 게임 시스템을 추가합니다: 공격, 내성, 피해, 수동 탐색.',
          '사용하는 시스템의 테마를 설치하세요. 테마가 없으면 기본 테마가 메시지만 표시합니다.',
          '테마 설정은 TrapMaker의 테마 아래에 나타납니다.',
          "It's a Trap! 3용으로 만든 테마도 계속 작동합니다.",
        ],
      },
      keywords: {
        heading: '명령 키워드',
        intro: 'API 명령에서 이 키워드를 쓸 수 있습니다. 명령을 보내기 전에 값으로 바뀝니다.',
        colKeyword: '키워드',
        colDesc: '바뀌는 값',
        rows: {
          TRAP_ID: '함정 토큰의 ID.',
          VICTIM_ID: '피해자 토큰의 ID.',
          VICTIM_CHAR_ID: '피해자 캐릭터의 ID.',
          VICTIM_CHAR_NAME: '피해자 캐릭터의 이름.',
          TARGET_ID: '대상 토큰의 ID (피해자, 함정을 건드린 토큰, 함정 또는 고른 토큰).',
          TRIGGER_ID: '함정을 건드린 토큰의 ID.',
          ACTIVATION_ID: '이번 발동의 ID.',
          AFFECTED_IDS: '영향받은 모든 토큰의 ID, 쉼표로 구분.',
          PAGE_ID: '함정이 있는 페이지의 ID.',
        },
      },
      commands: {
        heading: '명령어',
        intro: 'GM만 이 명령을 사용할 수 있습니다. 함정은 토큰 ID나 이름으로 지정할 수 있습니다.',
        colCommand: '명령',
        colDesc: '기능',
      },
      settings: {
        heading: '설정',
        intro: '설정 카드(!itsatrap settings)에서 변경하세요.',
        colKey: '설정',
        colDesc: '기능',
        rows: {
          language: '채팅 카드와 핸드아웃의 언어.',
          announcer: '채팅의 함정 메시지에 표시되는 이름.',
          indicator: '발견된 함정을 표시하는 방법: 원과 핑, 핑만, 또는 없음.',
          indicatorColour: '발견된 함정 원의 색상.',
          maxChainDepth: '연쇄로 연달아 발동시킬 수 있는 최대 함정 수.',
          outcomeTimeout: '결과에 따른 동작을 실행하기 전에 테마 결과를 기다릴 시간(초).',
          diagnostics: '문제를 GM에게 귓속말할지 로그에만 남길지.',
          restartDelayed: '샌드박스가 멈춘 동안 기한이 된 지연된 함정의 처리 방법.',
        },
      },
      api: {
        heading: 'Mod 제작자용',
        intro: '다른 Mod는 ItsATrap 객체의 다음 함수를 사용할 수 있습니다.',
        colFunction: '함수',
        colDesc: '기능',
        rows: {
          activate:
            '함정을 발동합니다. 옵션: source, triggerToken, force, immediate, origin. 발동 ID를 반환합니다.',
          on: '"activated" 또는 "outcome" 이벤트를 수신합니다. 수신을 멈추는 함수를 반환합니다.',
          rearm: '함정을 재장전합니다. 옵션: scenery, detection.',
          resetDetection: '캐릭터가 함정을 다시 발견할 수 있게 합니다.',
          lockPickFailed:
            '실패한 자물쇠 따기를 보고합니다 ({lockId, tokenId, total, dc}). 연결된 함정을 발동합니다.',
          getTrapsOnPage: '페이지의 작동 중인 함정을 반환합니다.',
          registerTheme: '함정 테마를 등록합니다.',
        },
        events: [
          'activated: 발동당 한 번 전송되며, 발동 ID, 함정, 페이지, source, 함정을 건드린 토큰, 영향받은 토큰을 포함합니다.',
          'outcome: 테마가 결과를 보고할 때 각 대상마다 전송됩니다: hit, miss, saveFailed, savePassed, affected, unavailable 또는 error, 피해와 피해 유형 포함.',
          '!itsatrap activate, rearm, reset 은 Mod에서도 보낼 수 있습니다.',
        ],
      },
      upgrading: {
        heading: '3.x에서 업그레이드',
        points: [
          '함정 설정은 유지됩니다: GM 노트에 그대로 남고, cobweb, interdiction, fluffy-wing, bleeding-eye 마커의 의미도 같습니다.',
          '소리, 효과, TokenMod 및 API 명령, 연쇄 함정은 이제 피해자마다가 아니라 발동당 한 번 실행됩니다. VICTIM_ID 를 사용한 API 명령은 여전히 피해자마다 실행됩니다.',
          'TrapMaker 매크로는 이제 !itsatrap trapmaker 를 보냅니다. 예전 매크로와 버튼도 계속 작동합니다.',
          '3.x용 함정 테마도 계속 작동합니다.',
        ],
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          'ERROR: invalid TrapEffect JSON: GM 노트가 직접 또는 다른 Mod에 의해 변경되었습니다. TrapMaker를 열어 복원을 클릭하거나 함정을 다시 설정하세요.',
          '토큰이 움직여도 아무 일도 없을 때: 함정이 GM 레이어에 있고, 거미줄 마커가 있고, 비활성화되지 않았는지, 그리고 Token Collisions, Path Math, Vector Math 가 설치되어 있는지 확인하세요.',
          '선택한 선이나 도형이 거부될 때: 같은 페이지의 그림이어야 하고, 도형은 채워지고 닫혀 있어야 합니다.',
          '!itsatrap check 로 페이지의 문제 목록을 볼 수 있습니다.',
        ],
      },
      languages: {
        heading: '언어',
        body: '!itsatrap lang 뒤에 이 표의 코드를 입력해 언어를 바꾸세요.',
        colLanguage: '언어',
        colNative: '현지 이름',
        colCode: '코드',
      },
      credits: {
        heading: '제작',
        original: '원작자',
        jumpgate: 'Jumpgate 지원',
        maintainer: '버전 4 제작',
        support: '문제는 Roll20 포럼이나 GitHub에 보고하세요.',
      },
    },
  };

  var localePl = {
    titles: {
      ready: "It's a Trap! jest gotowy.",
      menu: "It's a Trap!",
      traps: 'Pułapki na tej stronie',
      check: 'Sprawdzenie pułapek',
      pending: 'Opóźnione pułapki',
      settings: "It's a Trap! – ustawienia",
      help: "It's a Trap! – polecenia",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Uzbrój ponownie',
    },
    messages: {
      readyHint:
        'Zaznacz token i kliknij makro {macro} (lub wpisz !itsatrap trapmaker), aby zrobić z niego pułapkę. Wpisz !itsatrap, aby otworzyć menu.',
      upgraded:
        'Zaktualizowano do {version}. Pułapki zachowują swoje ustawienia. Nowości: ponowne uzbrajanie, reset wykrycia, akcje scenerii, cele dla TokenMod i poleceń API oraz sprawdzanie linii wyzwalających i kształtów.',
      missingDependencies:
        "It's a Trap! potrzebuje tych Modów, które nie są zainstalowane: {mods}. Zainstaluj je z biblioteki Modów.",
      madeTrap:
        'Ten token jest teraz pułapką. Przeniesiono go na warstwę GM i dostał znacznik pajęczyny.',
      notSaved: 'Nie zapisano.',
      savedWithWarnings: 'Zapisano, ale sprawdź to:',
      rearmed:
        '{trap} jest ponownie uzbrojona. Przywrócono {moved} odsłoniętych obiektów i {scenery} tokenów scenerii.',
      rearmEnabled: 'Pułapka była wyłączona na czas opóźnienia. Została ponownie włączona.',
      detectionReset: '{trap} znów może zostać wykryta.',
      stillDisabled:
        'Pułapka jest nadal wyłączona. Wyłącz opcję Wyłączona w TrapMaker, aby ją uzbroić.',
      trapDeleted:
        'Ta pułapka została usunięta po zadziałaniu. Odtwórz ją z kopii zachowanej przy usunięciu.',
      recreated:
        '{trap} została odtworzona. Pułapki w łańcuchu i powiązania wskazujące stary token trzeba ustawić ponownie.',
      settingChanged: '{setting} ma teraz wartość {value}.',
      settingsReset: 'Przywrócono domyślne ustawienia.',
      journalRebuilt: 'Notatki „{help}” i „{deck}” zostały odbudowane.',
    },
    errors: {
      gmOnly: 'Tylko GM może użyć tego polecenia.',
      selectToken: 'Najpierw zaznacz token.',
      trapNotFound: 'Na tej stronie nie ma pułapki „{trap}”.',
      nothingToRestore: 'Brak wcześniejszych ustawień do przywrócenia.',
      noPending: 'Ta opóźniona pułapka już zadziałała lub została porzucona.',
      badSetting: '„{value}” nie jest prawidłową wartością dla {setting}.',
      unknownCommand: 'Nieznane polecenie „{command}”.',
      tryHelp: 'Wpisz !itsatrap help, aby zobaczyć polecenia.',
      noTokensSelected: 'Nie zaznaczono żadnych tokenów.',
      recreate: {
        noCopy:
          'Nie zachowano kopii tej pułapki. Odtworzyć można tylko pułapki usunięte po zadziałaniu.',
        createFailed: 'Roll20 nie odtworzył tokena. Jego obraz może pochodzić z marketplace.',
      },
    },
    activation: {
      delayed: '{trap} zadziała za {seconds} s.',
      delayedBy: '{who} uruchomił(a) {trap}. Zadziała za {seconds} s.',
      failed: {
        notFound: 'Nie ma pułapki „{trap}”.',
        notATrap: '„{trap}” nie jest pułapką.',
        loop: '{trap} już działa, więc łańcuch zatrzymał się w tym miejscu.',
        tooDeep:
          'Zbyt wiele pułapek w łańcuchu przy {trap}, więc łańcuch zatrzymał się w tym miejscu.',
        disabled:
          '{trap} jest wyłączona. Wyłącz opcję Wyłączona w TrapMaker lub uzbrój ją ponownie.',
      },
    },
    config: {
      badJson: 'Nie udało się odczytać ustawień pułapki w notatkach GM w pobliżu: {near}',
      notObject: 'Notatki GM pułapki nie zawierają ustawień pułapki.',
      fixFirst:
        'Najpierw napraw ustawienia pułapki: użyj Przywróć albo wyczyść notatki GM i skonfiguruj ją od nowa.',
      themeBroke: 'Motyw {theme} uczynił ustawienia nieczytelnymi, więc zmianę cofnięto.',
      badFields: 'Te ustawienia mają wartości, których nie można użyć: {fields}',
      notSaved: 'Nie udało się zapisać {trap}: {fields}',
    },
    checks: {
      configFallback:
        'Nie można odczytać notatek GM ({detail}). Używane są ostatnie działające ustawienia.',
      configBroken:
        'Nie można odczytać notatek GM ({detail}) i brak wcześniejszych ustawień do użycia.',
      badField: 'Ustawienie „{field}” ma wartość, której nie można użyć.',
      noTriggerLines: 'Obszar wyzwalania ustawiono na linie, ale nie wybrano żadnych linii.',
      triggerMissing: 'Linia wyzwalająca ({id}) już nie istnieje.',
      triggerOtherPage: 'Linia wyzwalająca ({id}) jest na innej stronie.',
      noAreaShapes: 'Obszar działania ustawiono na kształty, ale nie wybrano żadnych kształtów.',
      areaMissing: 'Kształt obszaru działania ({id}) już nie istnieje.',
      areaOtherPage: 'Kształt obszaru działania ({id}) jest na innej stronie.',
      areaNotFilled:
        'Kształt obszaru działania ({id}) nie ma wypełnienia, więc tokeny łapie tylko jego obrys.',
      areaNotClosed:
        'Kształt obszaru działania ({id}) nie jest zamknięty, więc tokeny łapie tylko jego obrys.',
      ignoreMissing: 'Ignorowany token ({id}) już nie istnieje.',
      tokenMissing: 'Token wybrany do akcji ({id}) już nie istnieje.',
      artMissing: 'Token grafiki odsłonięcia ({id}) już nie istnieje.',
      sceneryMissing: 'Token scenerii ({id}) już nie istnieje.',
      chainMissing: 'Pułapka w łańcuchu ({id}) już nie istnieje.',
      delayStops: 'Pułapka ma opóźnienie, więc tokeny, które ją uruchomią, nie są zatrzymywane.',
    },
    geometry: {
      notAPath: 'Zaznaczono: {type}. Zaznacz linie lub kształty narysowane narzędziami rysowania.',
      otherPage: 'Zaznaczony rysunek ({id}) jest na innej stronie.',
      noLines: 'Zaznacz jedną lub więcej linii jako wyzwalacz.',
      notFilled:
        'Kształt {id} nie ma wypełnienia. Nadaj mu kolor wypełnienia, aby łapał tokeny w środku.',
      notClosed: 'Kształt {id} nie jest zamknięty. Zamknij go, aby łapał tokeny w środku.',
      noShapes: 'Zaznacz jeden lub więcej wypełnionych kształtów jako obszar działania.',
    },
    problems: {
      notANumber: '„{value}” nie jest liczbą.',
      badChoice: '„{value}” nie jest jedną z opcji.',
      badVector: '„{value}” nie jest wektorem. Użyj [x y] lub [x,y] w polach.',
      selectTokens: 'Najpierw zaznacz tokeny, potem kliknij przycisk.',
      selectTraps: 'Najpierw zaznacz tokeny innych pułapek, potem kliknij przycisk.',
      selectLocks: 'Najpierw zaznacz zamknięte drzwi lub okna, potem kliknij przycisk.',
      whenNeedsTargets:
        'Od wyniku mogą zależeć tylko akcje na ofiarach. Ta akcja wykonuje się za każdym razem.',
      unknownProperty: 'Nieznane ustawienie pułapki „{prop}”.',
      badDice: '„{value}” nie jest wyrażeniem kośćmi, które Roll20 potrafi rzucić.',
    },
    diagnostics: {
      actionFailed: '{trap}: akcja {action} nie powiodła się: {error}',
      areaMissing: '{trap}: kształt obszaru działania {id} już nie istnieje.',
      triggerMissing: '{trap}: linia wyzwalająca {id} już nie istnieje.',
      artMissing: '{trap}: grafika odsłonięcia {id} już nie istnieje.',
      commandFailed: 'Polecenie „{command}” nie powiodło się: {error}',
      companionFailed: '{mod} zgłosił błąd: {error}',
      companionMissing: '{mod} nie jest zainstalowany, więc tę część pułapki pominięto.',
      conditionNoApi:
        '{mod} jest zainstalowany, ale nie przyjmuje jeszcze stanów od innych Modów, więc stanu nie nałożono.',
      configBroken:
        '{trap}: nie można odczytać ustawień pułapki ({detail}). Otwórz TrapMaker, aby je naprawić.',
      configFallback:
        '{trap}: nie można odczytać ustawień pułapki ({detail}). Użyto ostatnich działających ustawień.',
      delayedGone: 'Opóźniona pułapka ({id}) została usunięta, zanim zadziałała.',
      error: 'Coś poszło nie tak: {error}',
      fxFailed: 'Nie udało się odtworzyć efektu specjalnego „{fx}”: {error}',
      indicatorFailed: 'Nie udało się narysować okręgu wykrytej pułapki: {error}',
      listenerFailed: 'Mod nasłuchujący „{event}” zgłosił błąd: {error}',
      loop: '{trap} już działa, więc łańcuch zatrzymał się w tym miejscu.',
      tooDeep:
        'Łańcuch przy {trap} ma głębokość {depth} pułapek, więc zatrzymał się w tym miejscu.',
      marketplaceImage: '{name} używa obrazu z marketplace, więc nie można zmienić jego strony.',
      noSide: '{name} nie ma strony {side} (ma ich {count}).',
      outcomeError: '{trap}: motyw zgłosił błąd: {error}',
      sceneryMissing: '{trap}: token scenerii {id} już nie istnieje.',
      soundMissing: 'W szafie grającej nie ma utworu o nazwie „{sound}”.',
      taskRefused:
        'TaskAutomation nie uruchomił zadania „{task}” dla {trap}. Sprawdź, czy zadanie istnieje i czy Mody mogą je uruchamiać.',
      themeFailed: 'Motyw pułapek {theme} zgłosił błąd: {error}',
    },
    state: {
      armed: 'Uzbrojona',
      disabled: 'Wyłączona',
      revealed: 'Odsłonięta',
      noticed: 'Wykryta',
      waiting: 'Czeka na opóźnienie',
    },
    sections: {
      core: 'Pułapka',
      trigger: 'Wyzwalacz',
      activation: 'Gdy zadziała',
      detection: 'Wykrywanie i odsłanianie',
      actions: 'Akcje',
      scenery: 'Sceneria',
      companions: 'Inne Mody',
      theme: 'Motyw: {theme}',
    },
    hints: {
      trigger: 'Aby użyć linii jako wyzwalacza, zaznacz linie, a potem wybierz „Zaznaczone linie”.',
      area: 'Aby użyć kształtów jako obszaru, zaznacz wypełnione, zamknięte kształty, a potem wybierz „Zaznaczone kształty”.',
      tokensTarget: 'Dla celu „wybrane tokeny” zaznacz tokeny przed kliknięciem przycisku.',
      scenery:
        'Zaznacz tokeny scenerii, potem kliknij Ukryj, Pokaż lub Strona. Sceneria zmienia się raz na aktywację.',
    },
    props: {
      name: 'Nazwa',
      type: 'Typ',
      message: 'Komunikat',
      disabled: 'Wyłączona',
      gmOnly: 'Tylko GM',
      notes: 'Tajne notatki',
      triggerPaths: 'Obszar wyzwalania',
      stopAt: 'Zatrzymywanie tokenów',
      ignores: 'Ignorowane tokeny',
      flying: 'Działa na latające',
      delay: 'Opóźnienie',
      effectShape: 'Obszar działania',
      effectDistance: 'Promień wybuchu',
      fx: 'Efekty specjalne',
      sound: 'Dźwięk',
      triggers: 'Pułapki w łańcuchu',
      destroyable: 'Usuń po zadziałaniu',
      searchDist: 'Zasięg wyszukiwania',
      detectMessage: 'Komunikat wykrycia',
      revealOpts: 'Odsłonięcie',
      revealArt: 'Grafika odsłonięcia',
      tokenMod: 'TokenMod',
      api: 'Polecenia API',
      task: 'Zadanie',
      condition: 'Stan',
      locks: 'Powiązane zamki',
      areaOfEffect: 'Obszar efektu',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nazwa pułapki',
      type: 'Typ pułapki (pułapka lub zagrożenie lub ukryty wróg)',
      message: 'Komunikat pokazywany po zadziałaniu',
      disabled: 'Wyłączona?',
      gmOnly: 'Pokazywać tylko GM?',
      notes: 'Tajne notatki dla GM',
      triggerPaths: 'Obszar wyzwalania',
      stopAt: 'Gdzie tokeny się zatrzymują',
      ignores: 'Ignorowane tokeny',
      flying: 'Działa na latające tokeny?',
      delay: 'Opóźnienie w sekundach (puste = brak)',
      effectShape: 'Obszar działania',
      effectDistance: 'Promień wybuchu',
      fxName: 'Nazwa efektu specjalnego (puste = brak)',
      fxOffset: 'Przesunięcie startu efektu [x y] w polach (opcjonalne)',
      fxDirection: 'Kierunek efektu [x y] w polach (opcjonalne)',
      sound: 'Utwór z szafy grającej',
      triggers: 'Pułapki w łańcuchu',
      destroyable: 'Usunąć pułapkę po zadziałaniu?',
      searchDist: 'Zasięg pasywnego wyszukiwania (puste = bez limitu)',
      detectMessage: 'Komunikat gdy postać ją wykryje',
      revealActivate: 'Odsłonić po zadziałaniu?',
      revealDetect: 'Odsłonić po wykryciu?',
      revealLayer: 'Na którą warstwę odsłonić?',
      revealArt: 'Grafika pokazywana po odsłonięciu',
      tokenMod: 'Argumenty TokenMod (puste = brak)',
      target: 'Wykonaj na',
      when: 'Wykonaj gdy',
      api: 'Polecenia API (oddziel przez ;;)',
      sceneryReset: 'Cofnąć przy ponownym uzbrojeniu?',
      side: 'Numer strony',
      task: 'Zadanie TaskAutomation (puste = brak)',
      conditionName: 'Stan (puste = brak)',
      conditionRounds: 'Rundy (puste = do usunięcia)',
      locks: 'Powiązane zamki',
      lockMargin: 'Działa gdy otwieranie nie uda się o co najmniej (0 = każda porażka)',
      aoeName: 'Obszar efektu',
      aoeDirection: 'Kierunek [x y] w polach (opcjonalne)',
      kaboomPower: 'Siła KABOOM',
      kaboomRadius: 'Promień KABOOM',
      kaboomType: 'Typ KABOOM (opcjonalny)',
      kaboomScatter: 'Rozrzut?',
      confirmReset: 'Przywrócić wszystkie ustawienia domyślne?',
    },
    choices: {
      yes: 'Tak',
      no: 'Nie',
      selfRectangle: 'Ten token (prostokąt)',
      selfCircle: 'Ten token (okrąg)',
      selectedLines: 'Zaznaczone linie',
      none: 'Brak',
      selectedTokens: 'Zaznaczone tokeny',
      selectedTraps: 'Zaznaczone pułapki',
      selectedLocks: 'Zaznaczone drzwi i okna',
      self: 'Ten token',
      burst: 'Wybuch',
      selectedShapes: 'Zaznaczone kształty',
    },
    values: {
      none: 'Brak',
      lines: 'Linie: {count}',
      selfRectangle: 'Ten token (prostokąt)',
      selfCircle: 'Ten token (okrąg)',
      stop: {
        center: 'W środku',
        edge: 'Na krawędzi',
        none: 'Nie zatrzymuj',
      },
      tokens: 'Tokeny: {count}',
      seconds: '{n} s',
      area: {
        self: 'Ten token',
        burst: 'Wybuch',
      },
      shapes: 'Kształty: {count}',
      traps: 'Pułapki: {count}',
      reveal: 'Po zadziałaniu: {activate} • Po wykryciu: {detect} • Warstwa: {layer}',
      artLinked: 'Tokeny grafiki: {count}',
      noArt: 'Sam token pułapki',
      rounds: 'Rundy: {n}',
      untilRemoved: 'Do usunięcia',
      lock: 'porażka o {margin}+',
    },
    layers: {
      map: 'Mapa',
      objects: 'Tokeny',
    },
    targets: {
      victims: 'Każda ofiara',
      once: 'Raz',
      trigger: 'Token, który ją uruchomił',
      trap: 'Token pułapki',
      tokens: 'Wybrane tokeny',
    },
    when: {
      always: 'Zawsze',
      affected: 'Dotknięty',
      hit: 'Trafienie',
      miss: 'Pudło',
      saveFailed: 'Nieudany rzut obronny',
      savePassed: 'Udany rzut obronny',
    },
    scenery: {
      hide: 'Ukryj tokeny: {count}',
      reveal: 'Pokaż tokeny: {count} na warstwie {layer}',
      side: 'Obróć tokeny: {count} na stronę {side}',
      resets: 'cofane przy ponownym uzbrojeniu',
    },
    buttons: {
      activate: 'Aktywuj',
      rearm: 'Uzbrój ponownie',
      resetDetection: 'Resetuj wykrycie',
      refresh: 'Odśwież',
      menu: 'Menu',
      restoreSettings: 'Przywróć ostatnie dobre ustawienia',
      remove: 'Usuń',
      sceneryHide: 'Ukryj',
      sceneryReveal: 'Pokaż',
      scenerySide: 'Strona',
      trapMaker: 'TrapMaker',
      traps: 'Pułapki',
      checkPage: 'Sprawdź stronę',
      pending: 'Opóźnione',
      settings: 'Ustawienia',
      help: 'Pomoc',
      edit: 'Edytuj',
      fire: 'Uruchom teraz',
      drop: 'Porzuć',
      change: 'Zmień',
      resetSettings: 'Resetuj ustawienia',
      recreate: 'Odtwórz',
      rearmAll: 'Uzbrój ponownie i resetuj wykrycie',
      rebuild: 'Odbuduj notatki',
    },
    menu: {
      page: 'Ta strona',
      traps: 'Pułapki',
      armed: 'Uzbrojone',
      noticed: 'Wykryte',
      pending: 'Opóźnione',
      theme: 'Motyw',
      companions: 'Inne Mody',
      hint: 'Zaznacz token i kliknij {macro}, aby ustawić pułapkę.',
      noTraps: 'Na tej stronie nie ma jeszcze pułapek.',
      checked: 'Sprawdzone pułapki: {traps}. Problemy: {problems}.',
      noPending: 'Żadne opóźnione pułapki nie czekają.',
      overdue: 'Spóźniona (sandbox został zrestartowany)',
    },
    settings: {
      language: 'Język',
      announcer: 'Nazwa ogłaszającego',
      indicator: 'Znacznik wykrytej pułapki',
      indicatorColour: 'Kolor znacznika (#rrggbb)',
      maxChainDepth: 'Najdłuższy łańcuch pułapek',
      outcomeTimeout: 'Sekundy oczekiwania na wynik motywu',
      diagnostics: 'Ostrzeżenia o problemach',
      restartDelayed: 'Opóźnione pułapki po restarcie',
    },
    settingValues: {
      indicator: {
        circle: 'Okrąg i ping',
        ping: 'Tylko ping',
        none: 'Brak',
      },
      diagnostics: {
        gm: 'Szepnij do GM',
        off: 'Tylko log',
      },
      restartDelayed: {
        ask: 'Zapytaj GM',
        activate: 'Uruchom je',
        drop: 'Porzuć je',
      },
    },
    help: {
      menu: 'Pokaż menu.',
      trapmaker:
        'Otwórz TrapMaker dla zaznaczonego tokena; jeśli nie jest pułapką, zrób z niego pułapkę.',
      traps: 'Wypisz pułapki na tej stronie.',
      check:
        'Sprawdź każdą pułapkę na tej stronie pod kątem brakujących linii, kształtów i tokenów.',
      activate:
        'Uruchom pułapkę teraz (--now pomija opóźnienie, --force uruchamia wyłączoną pułapkę).',
      rearm:
        'Uzbrój pułapkę ponownie: ukryj to, co odsłoniła, i włącz ją z powrotem (--detection resetuje też wykrycie, --no-scenery zostawia scenerię bez zmian).',
      reset: 'Resetuj wykrycie, aby postacie mogły znów wykryć pułapkę.',
      recreate: 'Odtwórz pułapkę usuniętą po zadziałaniu.',
      pending: 'Wypisz opóźnione pułapki, które wciąż czekają.',
      settings: 'Pokaż ustawienia.',
      setSetting: 'Zmień ustawienie.',
      lang: 'Zmień język.',
      journal: 'Odbuduj notatki Pomocy i Command Deck.',
      help: 'Pokaż te polecenia.',
      more: 'Notatka „{help}” wyjaśnia każde ustawienie pułapki.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc: 'Menu, lista pułapek, sprawdzenie strony, opóźnione pułapki, ustawienia i pomoc.',
      selectedTitle: 'Zaznaczona pułapka',
      selectedDesc: 'Najpierw zaznacz token pułapki.',
      toolsTitle: 'Narzędzia',
      toolsDesc: 'Odbuduj te notatki po zmianie języka.',
      footer: 'Makro {macro} otwiera TrapMaker. Pełny przewodnik: „{help}”.',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Ukryte pułapki, wyzwalacze i pasywne wykrywanie',
      footer: 'Przyciski: „{deck}”',
      overview: {
        heading: 'Przegląd',
        body: "It's a Trap! ukrywa pułapki, tajne drzwi i inne niespodzianki na warstwie GM. Gdy token przejdzie przez wyzwalacz pułapki, pułapka działa: zatrzymuje token, pokazuje komunikat, odtwarza dźwięki i efekty, zmienia scenerię i przekazuje każdą ofiarę motywowi pułapek, który obsługuje ataki, rzuty obronne i obrażenia. Gdy tokeny się poruszają, motyw pozwala też postaciom pasywnie wykrywać pułapki. Zaznacz token i kliknij makro {macro}, aby ją ustawić.",
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Połóż token na mapie w miejscu pułapki.',
          'Zaznacz go i kliknij makro TrapMaker. Token przejdzie na warstwę GM i dostanie znacznik pajęczyny.',
          'W TrapMaker ustaw komunikat, obszar wyzwalania i to, co dzieje się po zadziałaniu.',
          'Przesuń nad nim token, aby ją przetestować, albo kliknij Aktywuj.',
          'Kliknij Uzbrój ponownie, aby wszystko przywrócić i spróbować jeszcze raz.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker to karta ustawień pułapki. Przycisk w każdym wierszu pyta o nową wartość.',
          'Przyciski zawierają ID pułapki, więc dwóch GM może edytować dwie pułapki naraz.',
          'Każda zmiana jest sprawdzana przed zapisem. Nieudana zmiana zostawia stare ustawienia i podaje powód.',
          'Jeśli notatki GM są uszkodzone, TrapMaker o tym informuje i proponuje przywrócenie ostatnich działających ustawień.',
          'Nie edytuj ręcznie notatek GM pułapki: przechowują jej ustawienia.',
        ],
      },
      triggers: {
        heading: 'Wyzwalacze',
        points: [
          'Ten token (prostokąt lub okrąg): wyzwalaczem jest obszar samego tokena pułapki.',
          'Zaznaczone linie: zaznacz jedną lub więcej linii narysowanych na tej samej stronie, potem wybierz Zaznaczone linie. Token przecinający którąkolwiek z nich uruchamia pułapkę.',
          'Brak: pułapka nigdy nie działa przy ruchu. Użyj tego dla tajnych drzwi, które można tylko wykryć.',
          'Zatrzymywanie tokenów: w środku pułapki, na krawędzi wyzwalacza lub wcale. Pułapka z opóźnieniem nigdy nie zatrzymuje tokenów.',
          'Latające tokeny (znacznik fluffy-wing) są ignorowane, chyba że włączono Działa na latające.',
          'Opóźnienie: pułapka działa po podanej liczbie sekund. Na czas oczekiwania jest wyłączona, a oczekiwanie przetrwa restart sandboxa.',
        ],
      },
      activation: {
        heading: 'Gdy zadziała',
        points: [
          'Obszar działania: ten token, wybuch o podanym promieniu lub zaznaczone kształty. Kształty muszą być wypełnione i zamknięte, aby łapały tokeny w środku.',
          'Dźwięk, efekty specjalne, obszar efektu, KABOOM, odsłonięcia, sceneria, pułapki w łańcuchu i jednorazowe polecenia wykonują się raz na aktywację, bez względu na liczbę złapanych tokenów.',
          'Każdy złapany token trafia do motywu, który rzuca na ataki lub rzuty obronne i pokazuje wynik.',
          'Tylko GM: komunikat i wyniki trafiają tylko do GM, a widoczne efekty są pomijane.',
          'Usuń po zadziałaniu: token pułapki jest usuwany po zadziałaniu. Uzbrój ponownie proponuje jego odtworzenie.',
        ],
      },
      targets: {
        heading: 'Akcje i cele',
        points: [
          'TokenMod i polecenia API mają każde swój cel: każda ofiara, raz, token, który ją uruchomił, token pułapki lub wybrane tokeny.',
          'Polecenia na każdej ofierze mogą zależeć od wyniku: zawsze, dotknięty, trafienie, pudło, nieudany rzut obronny lub udany rzut obronny.',
          'Kilka poleceń API oddziel przez ;; i użyj poniższych słów kluczowych dla ID.',
        ],
      },
      scenery: {
        heading: 'Sceneria',
        points: [
          'Akcje scenerii zmieniają inne tokeny, gdy pułapka zadziała: ukrywają je, pokazują na warstwie mapy lub tokenów albo obracają na inną stronę.',
          'Na przykład most linowy obraca się na stronę zerwanego mostu. Sceneria zmienia się raz, nie raz na ofiarę.',
          'Oznacz akcję jako „cofane przy ponownym uzbrojeniu”, aby token wrócił na miejsce przy ponownym uzbrojeniu pułapki.',
          'Tokeny z obrazami z marketplace nie mogą zmieniać strony. Najpierw wgraj obrazy do swojej biblioteki.',
        ],
      },
      detection: {
        heading: 'Wykrywanie i odsłanianie',
        points: [
          'Gdy tokeny się poruszają, motyw rzuca na pasywne wyszukiwanie pułapek, które widzą w zasięgu wyszukiwania. Ściany blokują widok.',
          'Wykryta pułapka dostaje okrąg i ping, a jej linie wyzwalające i kształty zostają pokazane.',
          'Odsłonięcie przenosi pułapkę (lub jej grafikę) na widoczną warstwę, gdy zadziała lub zostanie wykryta.',
          'Z grafiką odsłonięcia pokazywana jest grafika, a token pułapki pozostaje ukryty i uzbrojony.',
          'Resetuj wykrycie usuwa okrąg, ukrywa to, co pokazało wykrycie, i pozwala postaciom znów wykryć pułapkę.',
        ],
      },
      rearm: {
        heading: 'Ponowne uzbrojenie',
        points: [
          'Uzbrój ponownie znów ukrywa to, co pułapka odsłoniła po zadziałaniu, i przenosi ją z powrotem na warstwę GM.',
          'Włącza z powrotem pułapkę, którą Mod wyłączył na czas opóźnienia. Pułapka wyłączona przez ciebie pozostaje wyłączona.',
          'Akcje scenerii oznaczone jako „cofane przy ponownym uzbrojeniu” przywracają swoje tokeny.',
          'Uzbrój ponownie i resetuj wykrycie robi obie rzeczy naraz.',
        ],
      },
      chains: {
        heading: 'Pułapki w łańcuchu',
        points: [
          'Pułapki w łańcuchu działają razem z tą pułapką.',
          'Pułapka, która już działa w łańcuchu, jest pomijana, więc pętle nie trwają w nieskończoność.',
          'Ustawienie Najdłuższy łańcuch pułapek zatrzymuje bardzo długie łańcuchy.',
        ],
      },
      companions: {
        heading: 'Inne Mody',
        points: [
          'TokenMod: zmienia tokeny będące celem pułapki (znaczniki, paski, światło).',
          'TaskAutomation: uruchamia zadanie raz na aktywację. Zadanie musi działać jako usługa GM. Przekazywane są mu pułapka, wyzwalacz i dotknięte tokeny.',
          'Condition Tracker 1.3.0 lub nowszy: nakłada stan na każdy dotknięty token.',
          'Locksmith: wiąże pułapkę z zamkniętymi drzwiami lub oknem. Nieudane otwieranie o co najmniej podany margines ją uruchamia.',
          'ScriptCards: wywołaj skrypt akcją poleceń API i przekaż ID za pomocą słów kluczowych.',
          'Combat Encounter Director 1.0.4 lub nowszy: odsłania, ukrywa lub wzmacnia wybrane tokeny poleceniem API, np. !ced reveal --ids TARGET_ID.',
          'Areas of Effect i KABOOM: pokazywane, gdy są zainstalowane.',
        ],
      },
      themes: {
        heading: 'Motywy pułapek',
        points: [
          'Motyw pułapek dodaje system gry: ataki, rzuty obronne, obrażenia i pasywne wyszukiwanie.',
          'Zainstaluj motyw dla swojego systemu. Bez niego domyślny motyw tylko pokazuje komunikat.',
          'Ustawienia motywu pojawiają się w TrapMaker w sekcji Motyw.',
          "Motywy napisane dla It's a Trap! 3 nadal działają.",
        ],
      },
      keywords: {
        heading: 'Słowa kluczowe poleceń',
        intro:
          'Polecenia API mogą używać tych słów kluczowych. Są zastępowane przed wysłaniem polecenia.',
        colKeyword: 'Słowo kluczowe',
        colDesc: 'Zastępowane przez',
        rows: {
          TRAP_ID: 'ID tokena pułapki.',
          VICTIM_ID: 'ID tokena ofiary.',
          VICTIM_CHAR_ID: 'ID postaci ofiary.',
          VICTIM_CHAR_NAME: 'Nazwa postaci ofiary.',
          TARGET_ID:
            'ID tokena celu (ofiara, token, który uruchomił pułapkę, pułapka lub wybrany token).',
          TRIGGER_ID: 'ID tokena, który uruchomił pułapkę.',
          ACTIVATION_ID: 'ID tej aktywacji.',
          AFFECTED_IDS: 'ID wszystkich dotkniętych tokenów, oddzielone przecinkami.',
          PAGE_ID: 'ID strony pułapki.',
        },
      },
      commands: {
        heading: 'Polecenia',
        intro:
          'Tylko GM mogą używać tych poleceń. Pułapkę można wskazać przez ID tokena lub nazwę.',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      settings: {
        heading: 'Ustawienia',
        intro: 'Zmieniaj je na karcie ustawień (!itsatrap settings).',
        colKey: 'Ustawienie',
        colDesc: 'Co robi',
        rows: {
          language: 'Język kart czatu i notatek.',
          announcer: 'Nazwa pokazywana przy komunikatach pułapek na czacie.',
          indicator: 'Jak oznaczana jest wykryta pułapka: okrąg i ping, tylko ping lub nic.',
          indicatorColour: 'Kolor okręgu wykrytej pułapki.',
          maxChainDepth: 'Najwięcej pułapek, które łańcuch może uruchomić po kolei.',
          outcomeTimeout:
            'Sekundy oczekiwania na wynik motywu przed wykonaniem zależnych od niego akcji.',
          diagnostics: 'Czy problemy są szeptane do GM, czy tylko zapisywane w logu.',
          restartDelayed:
            'Co dzieje się z opóźnionymi pułapkami, których czas minął, gdy sandbox nie działał.',
        },
      },
      api: {
        heading: 'Dla autorów Modów',
        intro: 'Inne Mody mogą używać tych funkcji obiektu ItsATrap.',
        colFunction: 'Funkcja',
        colDesc: 'Co robi',
        rows: {
          activate:
            'Uruchamia pułapkę. Opcje: source, triggerToken, force, immediate, origin. Zwraca ID aktywacji.',
          on: 'Nasłuchuje zdarzeń „activated” lub „outcome”. Zwraca funkcję, która kończy nasłuchiwanie.',
          rearm: 'Ponownie uzbraja pułapkę. Opcje: scenery, detection.',
          resetDetection: 'Pozwala postaciom znów wykryć pułapkę.',
          lockPickFailed:
            'Zgłasza nieudane otwieranie ({lockId, tokenId, total, dc}). Uruchamia powiązane pułapki.',
          getTrapsOnPage: 'Zwraca uzbrojone pułapki na stronie.',
          registerTheme: 'Rejestruje motyw pułapek.',
        },
        events: [
          'activated: wysyłane raz na aktywację, z ID aktywacji, pułapką, stroną, źródłem, tokenem, który ją uruchomił, i dotkniętymi tokenami.',
          'outcome: wysyłane dla każdego celu, gdy motyw zgłosi wynik: hit, miss, saveFailed, savePassed, affected, unavailable lub error, z obrażeniami i ich typami.',
          '!itsatrap activate, rearm i reset mogą też wysyłać Mody.',
        ],
      },
      upgrading: {
        heading: 'Aktualizacja z 3.x',
        points: [
          'Pułapki zachowują ustawienia: pozostają w notatkach GM, a znaczniki cobweb, interdiction, fluffy-wing i bleeding-eye znaczą to samo co wcześniej.',
          'Dźwięk, efekty, TokenMod, polecenia API i pułapki w łańcuchu wykonują się teraz raz na aktywację, a nie raz na ofiarę. Polecenia API używające VICTIM_ID nadal wykonują się dla każdej ofiary.',
          'Makro TrapMaker wysyła teraz !itsatrap trapmaker. Stare makra i przyciski nadal działają.',
          'Motywy pułapek dla 3.x nadal działają.',
        ],
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'ERROR: invalid TrapEffect JSON: notatki GM zmieniono ręcznie lub innym Modem. Otwórz TrapMaker i kliknij Przywróć albo skonfiguruj pułapkę od nowa.',
          'Nic się nie dzieje, gdy token się porusza: sprawdź, czy pułapka jest na warstwie GM, ma znacznik pajęczyny i nie jest wyłączona oraz czy zainstalowano Token Collisions, Path Math i Vector Math.',
          'Zaznaczone linie lub kształty są odrzucane: muszą być rysunkami na tej samej stronie, a kształty muszą być wypełnione i zamknięte.',
          'Użyj !itsatrap check, aby wypisać problemy na stronie.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Zmień język poleceniem !itsatrap lang z kodem z tej tabeli.',
        colLanguage: 'Język',
        colNative: 'Nazwa rodzima',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Autorzy',
        original: 'Autor',
        jumpgate: 'Obsługa Jumpgate',
        maintainer: 'Wersja 4',
        support: 'Zgłaszaj problemy na forum Roll20 lub na GitHubie.',
      },
    },
  };

  var localePtPT = {
    titles: {
      ready: "O It's a Trap! está pronto.",
      menu: "It's a Trap!",
      traps: 'Armadilhas nesta página',
      check: 'Verificação de armadilhas',
      pending: 'Armadilhas com atraso',
      settings: "Definições do It's a Trap!",
      help: "Comandos do It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Rearmar',
    },
    messages: {
      readyHint:
        'Selecione um token e clique na macro {macro} (ou escreva !itsatrap trapmaker) para o transformar numa armadilha. Escreva !itsatrap para abrir o menu.',
      upgraded:
        'Atualizado para {version}. As suas armadilhas mantêm as definições. Novidades: rearmar, repor a deteção, ações de cenário, alvos para o TokenMod e comandos de API, e verificação de linhas de ativação e formas.',
      missingDependencies:
        "O It's a Trap! precisa destes Mods, que não estão instalados: {mods}. Instale-os a partir da biblioteca de Mods.",
      madeTrap:
        'Este token passou a ser uma armadilha. Foi movido para a camada do GM e recebeu o marcador de teia.',
      notSaved: 'Não guardado.',
      savedWithWarnings: 'Guardado, mas verifique isto:',
      rearmed:
        '{trap} foi rearmada. Objetos revelados repostos: {moved}. Tokens de cenário repostos: {scenery}.',
      rearmEnabled: 'A armadilha foi desligada enquanto aguardava o atraso. Voltou a ser ligada.',
      detectionReset: '{trap} pode voltar a ser detetada.',
      stillDisabled:
        'A armadilha continua desativada. Desligue Desativada no TrapMaker para a armar.',
      trapDeleted:
        'Esta armadilha foi eliminada depois de disparar. Volte a criá-la a partir da cópia guardada quando foi eliminada.',
      recreated:
        '{trap} foi criada de novo. As armadilhas encadeadas e as ligações que indicavam o token antigo têm de ser definidas outra vez.',
      settingChanged: '{setting} passou a {value}.',
      settingsReset: 'As definições voltaram aos valores predefinidos.',
      journalRebuilt: 'Os folhetos «{help}» e «{deck}» foram reconstruídos.',
    },
    errors: {
      gmOnly: 'Só um GM pode utilizar este comando.',
      selectToken: 'Selecione primeiro um token.',
      trapNotFound: 'Não existe nenhuma armadilha «{trap}» nesta página.',
      nothingToRestore: 'Não há definições anteriores para repor.',
      noPending: 'Essa armadilha com atraso já disparou ou foi descartada.',
      badSetting: '«{value}» não é um valor válido para {setting}.',
      unknownCommand: 'Comando desconhecido «{command}».',
      tryHelp: 'Escreva !itsatrap help para ver os comandos.',
      noTokensSelected: 'Não há tokens selecionados.',
      recreate: {
        noCopy:
          'Não foi guardada nenhuma cópia dessa armadilha. Só é possível voltar a criar armadilhas eliminadas depois de dispararem.',
        createFailed:
          'O Roll20 não conseguiu voltar a criar o token. A imagem pode ser do marketplace.',
      },
    },
    activation: {
      delayed: '{trap} dispara dentro de {seconds} segundo(s).',
      delayedBy: '{who} ativou {trap}. Dispara dentro de {seconds} segundo(s).',
      failed: {
        notFound: 'Não existe nenhuma armadilha «{trap}».',
        notATrap: '«{trap}» não é uma armadilha.',
        loop: '{trap} já está a disparar, por isso a cadeia parou aí.',
        tooDeep: 'Demasiadas armadilhas na cadeia em {trap}, por isso a cadeia parou aí.',
        disabled: '{trap} está desativada. Desligue Desativada no TrapMaker ou rearme-a.',
      },
    },
    config: {
      badJson: 'Não foi possível ler as definições da armadilha nas notas do GM perto de: {near}',
      notObject: 'As notas do GM da armadilha não contêm definições de armadilha.',
      fixFirst:
        'Corrija primeiro as definições da armadilha: use Repor, ou limpe as notas do GM e configure-a novamente.',
      themeBroke:
        'O tema {theme} tornou as definições ilegíveis, por isso a alteração foi anulada.',
      badFields: 'Estas definições têm valores que não podem ser utilizados: {fields}',
      notSaved: 'Não foi possível guardar {trap}: {fields}',
    },
    checks: {
      configFallback:
        'Não é possível ler as notas do GM ({detail}). Estão a ser utilizadas as últimas definições que funcionaram.',
      configBroken:
        'Não é possível ler as notas do GM ({detail}) e não há definições anteriores para utilizar.',
      badField: 'A definição «{field}» tem um valor que não pode ser utilizado.',
      noTriggerLines:
        'A área de ativação está definida como linhas, mas não foi escolhida nenhuma linha.',
      triggerMissing: 'Uma linha de ativação ({id}) já não existe.',
      triggerOtherPage: 'Uma linha de ativação ({id}) está noutra página.',
      noAreaShapes:
        'A área de disparo está definida como formas, mas não foi escolhida nenhuma forma.',
      areaMissing: 'Uma forma da área de disparo ({id}) já não existe.',
      areaOtherPage: 'Uma forma da área de disparo ({id}) está noutra página.',
      areaNotFilled:
        'Uma forma da área de disparo ({id}) não tem preenchimento, por isso só o contorno apanha tokens.',
      areaNotClosed:
        'Uma forma da área de disparo ({id}) não está fechada, por isso só o contorno apanha tokens.',
      ignoreMissing: 'Um token ignorado ({id}) já não existe.',
      tokenMissing: 'Um token escolhido para ações ({id}) já não existe.',
      artMissing: 'Um token de imagem de revelação ({id}) já não existe.',
      sceneryMissing: 'Um token de cenário ({id}) já não existe.',
      chainMissing: 'Uma armadilha encadeada ({id}) já não existe.',
      delayStops: 'A armadilha tem um atraso, por isso os tokens não param quando a ativam.',
    },
    geometry: {
      notAPath:
        'Está selecionado um objeto do tipo {type}. Selecione linhas ou formas desenhadas com as ferramentas de desenho.',
      otherPage: 'Um desenho selecionado ({id}) está noutra página.',
      noLines: 'Selecione uma ou mais linhas para utilizar como ativação.',
      notFilled:
        'A forma {id} não tem preenchimento. Dê-lhe uma cor de preenchimento para que os tokens no interior sejam apanhados.',
      notClosed:
        'A forma {id} não está fechada. Feche-a para que os tokens no interior sejam apanhados.',
      noShapes: 'Selecione uma ou mais formas preenchidas para utilizar como área de disparo.',
    },
    problems: {
      notANumber: '«{value}» não é um número.',
      badChoice: '«{value}» não é uma das opções.',
      badVector: '«{value}» não é um vetor. Use [x y] ou [x,y] em quadrículas.',
      selectTokens: 'Selecione primeiro os tokens e depois clique no botão.',
      selectTraps: 'Selecione primeiro os tokens das outras armadilhas e depois clique no botão.',
      selectLocks: 'Selecione primeiro as portas ou janelas trancadas e depois clique no botão.',
      whenNeedsTargets:
        'Só as ações sobre as vítimas podem depender do resultado. Esta é executada sempre.',
      unknownProperty: 'Definição de armadilha desconhecida «{prop}».',
      badDice: '«{value}» não é uma expressão de dados que o Roll20 consiga lançar.',
    },
    diagnostics: {
      actionFailed: '{trap}: a ação {action} falhou: {error}',
      areaMissing: '{trap}: a forma da área de disparo {id} já não existe.',
      triggerMissing: '{trap}: a linha de ativação {id} já não existe.',
      artMissing: '{trap}: a imagem de revelação {id} já não existe.',
      commandFailed: 'O comando «{command}» falhou: {error}',
      companionFailed: 'O {mod} falhou: {error}',
      companionMissing:
        'O {mod} não está instalado, por isso essa parte da armadilha foi ignorada.',
      conditionNoApi:
        'O {mod} está instalado, mas ainda não aceita condições de outros Mods, por isso a condição não foi aplicada.',
      configBroken:
        '{trap}: não é possível ler as definições da armadilha ({detail}). Abra o TrapMaker para as corrigir.',
      configFallback:
        '{trap}: não é possível ler as definições da armadilha ({detail}). Foram utilizadas as últimas definições que funcionaram.',
      delayedGone: 'Uma armadilha com atraso ({id}) foi eliminada antes de disparar.',
      error: 'Ocorreu um erro: {error}',
      fxFailed: 'Não foi possível reproduzir o efeito especial «{fx}»: {error}',
      indicatorFailed: 'Não foi possível desenhar o círculo de armadilha detetada: {error}',
      listenerFailed: 'Um Mod que escuta «{event}» falhou: {error}',
      loop: '{trap} já está a disparar, por isso a cadeia parou aí.',
      tooDeep: 'A cadeia em {trap} tem {depth} armadilhas de profundidade, por isso parou aí.',
      marketplaceImage:
        '{name} usa uma imagem do marketplace, por isso não é possível mudar o lado.',
      noSide: '{name} não tem o lado {side} (tem {count}).',
      outcomeError: '{trap}: o tema comunicou um erro: {error}',
      sceneryMissing: '{trap}: o token de cenário {id} já não existe.',
      soundMissing: 'Não existe nenhuma faixa da jukebox chamada «{sound}».',
      taskRefused:
        'O TaskAutomation não iniciou a tarefa «{task}» para {trap}. Verifique se a tarefa existe e se pode ser iniciada por Mods.',
      themeFailed: 'O tema de armadilhas {theme} falhou: {error}',
    },
    state: {
      armed: 'Armada',
      disabled: 'Desativada',
      revealed: 'Revelada',
      noticed: 'Detetada',
      waiting: 'A aguardar o atraso',
    },
    sections: {
      core: 'Armadilha',
      trigger: 'Ativação',
      activation: 'Quando dispara',
      detection: 'Deteção e revelação',
      actions: 'Ações',
      scenery: 'Cenário',
      companions: 'Outros Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'Para utilizar linhas como ativação, selecione as linhas e escolha «Linhas selecionadas».',
      area: 'Para utilizar formas como área, selecione formas preenchidas e fechadas e escolha «Formas selecionadas».',
      tokensTarget:
        'Para o alvo «Tokens escolhidos», selecione os tokens antes de clicar no botão.',
      scenery:
        'Selecione os tokens de cenário e clique em Ocultar, Mostrar ou Lado. O cenário muda uma vez por disparo.',
    },
    props: {
      name: 'Nome',
      type: 'Tipo',
      message: 'Mensagem',
      disabled: 'Desativada',
      gmOnly: 'Só para o GM',
      notes: 'Notas secretas',
      triggerPaths: 'Área de ativação',
      stopAt: 'Parar tokens',
      ignores: 'Tokens ignorados',
      flying: 'Afeta voadores',
      delay: 'Atraso',
      effectShape: 'Área de disparo',
      effectDistance: 'Raio da explosão',
      fx: 'Efeito especial',
      sound: 'Som',
      triggers: 'Armadilhas encadeadas',
      destroyable: 'Eliminar depois',
      searchDist: 'Distância de procura',
      detectMessage: 'Mensagem ao detetar',
      revealOpts: 'Revelar',
      revealArt: 'Imagem de revelação',
      tokenMod: 'TokenMod',
      api: 'Comandos de API',
      task: 'Tarefa',
      condition: 'Condição',
      locks: 'Fechaduras ligadas',
      areaOfEffect: 'Área de efeito',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nome da armadilha',
      type: 'Tipo de armadilha (armadilha ou perigo ou inimigo escondido)',
      message: 'Mensagem mostrada quando dispara',
      disabled: 'Desativada?',
      gmOnly: 'Mostrar só ao GM?',
      notes: 'Notas secretas para o GM',
      triggerPaths: 'Área de ativação',
      stopAt: 'Onde os tokens param',
      ignores: 'Tokens ignorados',
      flying: 'Afeta tokens voadores?',
      delay: 'Atraso em segundos (vazio para nenhum)',
      effectShape: 'Área de disparo',
      effectDistance: 'Raio da explosão',
      fxName: 'Nome do efeito especial (vazio para nenhum)',
      fxOffset: 'Deslocamento inicial do efeito [x y] em quadrículas (opcional)',
      fxDirection: 'Direção do efeito [x y] em quadrículas (opcional)',
      sound: 'Faixa da jukebox',
      triggers: 'Armadilhas encadeadas',
      destroyable: 'Eliminar a armadilha depois de disparar?',
      searchDist: 'Distância de procura passiva (vazio para sem limite)',
      detectMessage: 'Mensagem quando uma personagem a deteta',
      revealActivate: 'Revelar quando dispara?',
      revealDetect: 'Revelar quando detetada?',
      revealLayer: 'Revelar em que camada?',
      revealArt: 'Imagem mostrada ao revelar',
      tokenMod: 'Argumentos do TokenMod (vazio para nenhum)',
      target: 'Executar sobre',
      when: 'Executar quando',
      api: 'Comandos de API (separe com ;;)',
      sceneryReset: 'Anular quando a armadilha for rearmada?',
      side: 'Número do lado',
      task: 'Tarefa do TaskAutomation (vazio para nenhuma)',
      conditionName: 'Condição (vazio para nenhuma)',
      conditionRounds: 'Rondas (vazio até ser removida)',
      locks: 'Fechaduras ligadas',
      lockMargin: 'Dispara quando a abertura falha por pelo menos (0 para qualquer falha)',
      aoeName: 'Área de efeito',
      aoeDirection: 'Direção [x y] em quadrículas (opcional)',
      kaboomPower: 'Potência do KABOOM',
      kaboomRadius: 'Raio do KABOOM',
      kaboomType: 'Tipo do KABOOM (opcional)',
      kaboomScatter: 'Dispersar?',
      confirmReset: 'Repor todas as definições nos valores predefinidos?',
    },
    choices: {
      yes: 'Sim',
      no: 'Não',
      selfRectangle: 'Este token (retângulo)',
      selfCircle: 'Este token (círculo)',
      selectedLines: 'Linhas selecionadas',
      none: 'Nenhuma',
      selectedTokens: 'Tokens selecionados',
      selectedTraps: 'Armadilhas selecionadas',
      selectedLocks: 'Portas e janelas selecionadas',
      self: 'Este token',
      burst: 'Explosão',
      selectedShapes: 'Formas selecionadas',
    },
    values: {
      none: 'Nenhuma',
      lines: '{count} linha(s)',
      selfRectangle: 'Este token (retângulo)',
      selfCircle: 'Este token (círculo)',
      stop: {
        center: 'No centro',
        edge: 'Na margem',
        none: 'Não parar',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'Este token',
        burst: 'Explosão',
      },
      shapes: '{count} forma(s)',
      traps: '{count} armadilha(s)',
      reveal: 'Quando dispara: {activate} • Quando detetada: {detect} • Camada: {layer}',
      artLinked: '{count} token(s) de imagem',
      noArt: 'O próprio token da armadilha',
      rounds: '{n} ronda(s)',
      untilRemoved: 'Até ser removida',
      lock: 'falha por {margin}+',
    },
    layers: {
      map: 'Mapa',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Cada vítima',
      once: 'Uma vez',
      trigger: 'O token que a ativou',
      trap: 'O token da armadilha',
      tokens: 'Tokens escolhidos',
    },
    when: {
      always: 'Sempre',
      affected: 'Afetado',
      hit: 'Acerto',
      miss: 'Falhado',
      saveFailed: 'Falhou a salvaguarda',
      savePassed: 'Passou a salvaguarda',
    },
    scenery: {
      hide: 'Ocultar {count} token(s)',
      reveal: 'Mostrar {count} token(s) em {layer}',
      side: 'Virar {count} token(s) para o lado {side}',
      resets: 'anulado ao rearmar',
    },
    buttons: {
      activate: 'Ativar',
      rearm: 'Rearmar',
      resetDetection: 'Repor deteção',
      refresh: 'Atualizar',
      menu: 'Menu',
      restoreSettings: 'Repor últimas definições válidas',
      remove: 'Remover',
      sceneryHide: 'Ocultar',
      sceneryReveal: 'Mostrar',
      scenerySide: 'Lado',
      trapMaker: 'TrapMaker',
      traps: 'Armadilhas',
      checkPage: 'Verificar página',
      pending: 'Com atraso',
      settings: 'Definições',
      help: 'Ajuda',
      edit: 'Editar',
      fire: 'Disparar agora',
      drop: 'Descartar',
      change: 'Alterar',
      resetSettings: 'Repor definições',
      recreate: 'Criar de novo',
      rearmAll: 'Rearmar e repor deteção',
      rebuild: 'Reconstruir folhetos',
    },
    menu: {
      page: 'Esta página',
      traps: 'Armadilhas',
      armed: 'Armadas',
      noticed: 'Detetadas',
      pending: 'Com atraso',
      theme: 'Tema',
      companions: 'Outros Mods',
      hint: 'Selecione um token e clique em {macro} para configurar uma armadilha.',
      noTraps: 'Ainda não há armadilhas nesta página.',
      checked: '{traps} armadilha(s) verificada(s): {problems} problema(s).',
      noPending: 'Não há armadilhas com atraso a aguardar.',
      overdue: 'Em atraso (a sandbox reiniciou)',
    },
    settings: {
      language: 'Idioma',
      announcer: 'Nome do anunciador',
      indicator: 'Marcador de armadilha detetada',
      indicatorColour: 'Cor do marcador (#rrggbb)',
      maxChainDepth: 'Cadeia de armadilhas mais longa',
      outcomeTimeout: 'Segundos a aguardar o resultado do tema',
      diagnostics: 'Avisos de problemas',
      restartDelayed: 'Armadilhas com atraso após um reinício',
    },
    settingValues: {
      indicator: {
        circle: 'Círculo e ping',
        ping: 'Só ping',
        none: 'Nenhum',
      },
      diagnostics: {
        gm: 'Sussurrar ao GM',
        off: 'Só registar',
      },
      restartDelayed: {
        ask: 'Perguntar ao GM',
        activate: 'Dispará-las',
        drop: 'Descartá-las',
      },
    },
    help: {
      menu: 'Mostra o menu.',
      trapmaker:
        'Abre o TrapMaker no token selecionado e transforma-o numa armadilha se ainda não for.',
      traps: 'Lista as armadilhas desta página.',
      check:
        'Verifica todas as armadilhas desta página à procura de linhas, formas e tokens em falta.',
      activate:
        'Dispara uma armadilha agora (--now ignora o atraso, --force dispara uma armadilha desativada).',
      rearm:
        'Rearma uma armadilha: oculta o que revelou e volta a ligá-la (--detection também repõe a deteção, --no-scenery deixa o cenário como está).',
      reset: 'Repõe a deteção, para que as personagens possam voltar a detetar a armadilha.',
      recreate: 'Cria de novo uma armadilha que foi eliminada depois de disparar.',
      pending: 'Lista as armadilhas com atraso que ainda estão a aguardar.',
      settings: 'Mostra as definições.',
      setSetting: 'Altera uma definição.',
      lang: 'Altera o idioma.',
      journal: 'Reconstrói os folhetos de Ajuda e do Painel de Comandos.',
      help: 'Mostra estes comandos.',
      more: 'O folheto «{help}» explica todas as definições de armadilha.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc:
        'Menu, lista de armadilhas, verificação da página, armadilhas com atraso, definições e ajuda.',
      selectedTitle: 'Armadilha selecionada',
      selectedDesc: 'Selecione primeiro o token de uma armadilha.',
      toolsTitle: 'Ferramentas',
      toolsDesc: 'Reconstrua estes folhetos depois de mudar o idioma.',
      footer: 'A macro {macro} abre o TrapMaker. Guia completo: «{help}».',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Armadilhas escondidas, ativações e deteção passiva',
      footer: 'Botões: «{deck}»',
      overview: {
        heading: 'Descrição geral',
        body: "O It's a Trap! esconde armadilhas, portas secretas e outras surpresas na camada do GM. Quando um token passa pela área de ativação de uma armadilha, esta dispara: para o token, mostra uma mensagem, reproduz sons e efeitos, muda o cenário e entrega cada vítima ao tema de armadilhas para ataques, salvaguardas e dano. À medida que os tokens se movem, o tema também permite que as personagens detetem armadilhas de forma passiva. Selecione um token e clique na macro {macro} para configurar uma.",
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Coloque um token no mapa onde está a armadilha.',
          'Selecione-o e clique na macro TrapMaker. O token passa para a camada do GM e recebe o marcador de teia.',
          'No TrapMaker defina a mensagem, a área de ativação e o que acontece quando dispara.',
          'Mova um token por cima para a testar, ou clique em Ativar.',
          'Clique em Rearmar para repor tudo e tentar de novo.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'O TrapMaker é o cartão de definições da armadilha. O botão de cada linha pede o novo valor.',
          'Os botões incluem o ID da armadilha, por isso dois GM podem editar duas armadilhas ao mesmo tempo.',
          'Cada alteração é verificada antes de ser guardada. Uma alteração que falhe mantém as definições antigas e explica porquê.',
          'Se as notas do GM estiverem danificadas, o TrapMaker avisa e propõe repor as últimas definições que funcionaram.',
          'Não edite à mão as notas do GM de uma armadilha: são elas que guardam as definições.',
        ],
      },
      triggers: {
        heading: 'Ativação',
        points: [
          'Este token (retângulo ou círculo): a área de ativação é a área do próprio token da armadilha.',
          'Linhas selecionadas: selecione uma ou mais linhas desenhadas na mesma página e escolha Linhas selecionadas. Um token que atravesse qualquer uma delas faz disparar a armadilha.',
          'Nenhuma: a armadilha nunca dispara por movimento. Use-a para portas secretas que só podem ser detetadas.',
          'Parar tokens: no centro da armadilha, na margem da área de ativação ou nunca. Uma armadilha com atraso nunca para tokens.',
          'Os tokens voadores (marcador fluffy-wing) são ignorados, a não ser que Afeta voadores esteja ligado.',
          'Atraso: a armadilha dispara após os segundos indicados. Fica desligada enquanto aguarda, e a espera sobrevive a um reinício da sandbox.',
        ],
      },
      activation: {
        heading: 'Quando dispara',
        points: [
          'Área de disparo: este token, uma explosão com o raio indicado ou formas selecionadas. As formas têm de estar preenchidas e fechadas para apanharem os tokens no interior.',
          'Som, efeitos especiais, área de efeito, KABOOM, revelações, cenário, armadilhas encadeadas e comandos únicos são executados uma vez por disparo, independentemente do número de tokens apanhados.',
          'Cada token apanhado é passado ao tema, que lança os ataques ou salvaguardas e mostra o resultado.',
          'Só para o GM: a mensagem e os resultados vão só para o GM, e os efeitos visíveis são ignorados.',
          'Eliminar depois: o token da armadilha é eliminado depois de disparar. Rearmar propõe criá-lo de novo.',
        ],
      },
      targets: {
        heading: 'Ações e alvos',
        points: [
          'O TokenMod e os comandos de API têm cada um o seu alvo: cada vítima, uma vez, o token que a ativou, o token da armadilha ou tokens escolhidos.',
          'Os comandos sobre cada vítima podem aguardar o resultado: sempre, afetado, acerto, falhado, falhou a salvaguarda ou passou a salvaguarda.',
          'Separe vários comandos de API com ;; e use as palavras-chave abaixo para os IDs.',
        ],
      },
      scenery: {
        heading: 'Cenário',
        points: [
          'As ações de cenário alteram outros tokens quando a armadilha dispara: ocultam-nos, mostram-nos na camada do mapa ou dos tokens, ou viram-nos para outro lado.',
          'Uma ponte de corda, por exemplo, vira para o lado partido. O cenário muda uma vez, não uma vez por vítima.',
          'Marque uma ação como «anulado ao rearmar» para repor o token quando a armadilha for rearmada.',
          'Os tokens com imagens do marketplace não podem mudar de lado. Carregue primeiro as imagens para a sua biblioteca.',
        ],
      },
      detection: {
        heading: 'Deteção e revelação',
        points: [
          'À medida que os tokens se movem, o tema lança procuras passivas por armadilhas que eles conseguem ver dentro da distância de procura. As paredes bloqueiam a visão.',
          'Uma armadilha detetada recebe um círculo e um ping, e as suas linhas de ativação e formas são mostradas.',
          'Revelar move a armadilha (ou a sua imagem) para uma camada visível quando dispara ou é detetada.',
          'Com uma imagem de revelação, é mostrada a imagem e o token da armadilha continua escondido e armado.',
          'Repor deteção remove o círculo, oculta o que a deteção mostrou e permite que as personagens voltem a detetar a armadilha.',
        ],
      },
      rearm: {
        heading: 'Rearmar',
        points: [
          'Rearmar volta a ocultar o que a armadilha revelou ao disparar e devolve-a à camada do GM.',
          'Volta a ligar uma armadilha que o Mod desligou durante o atraso. Uma armadilha que tenha desativado continua desativada.',
          'As ações de cenário marcadas como «anulado ao rearmar» repõem os seus tokens.',
          'Rearmar e repor deteção faz as duas coisas de uma vez.',
        ],
      },
      chains: {
        heading: 'Armadilhas encadeadas',
        points: [
          'As armadilhas encadeadas disparam quando esta armadilha dispara.',
          'Uma armadilha que já esteja a disparar na cadeia é ignorada, por isso os ciclos não podem continuar para sempre.',
          'A definição Cadeia de armadilhas mais longa trava cadeias muito longas.',
        ],
      },
      companions: {
        heading: 'Outros Mods',
        points: [
          'TokenMod: altera os tokens que são alvo da armadilha (marcadores, barras, luz).',
          'TaskAutomation: inicia uma tarefa uma vez por disparo. A tarefa tem de correr como serviço do GM. A armadilha, o token que a ativou e os tokens afetados são-lhe passados.',
          'Condition Tracker 1.3.0 ou posterior: adiciona uma condição a cada token afetado.',
          'Locksmith: liga uma armadilha a uma porta ou janela trancada. Uma abertura que falhe pelo menos pela margem faz disparar a armadilha.',
          'ScriptCards: chame um script com a ação de comandos de API e passe IDs com as palavras-chave.',
          'Combat Encounter Director 1.0.4 ou posterior: revela, oculta ou reforça tokens escolhidos com um comando de API como !ced reveal --ids TARGET_ID.',
          'Areas of Effect e KABOOM: aparecem quando estão instalados.',
        ],
      },
      themes: {
        heading: 'Temas de armadilhas',
        points: [
          'Um tema de armadilhas acrescenta um sistema de jogo: ataques, salvaguardas, dano e procuras passivas.',
          'Instale o tema do seu sistema. Sem tema, o tema predefinido limita-se a mostrar a mensagem.',
          'As definições do tema aparecem no TrapMaker, em Tema.',
          "Os temas escritos para o It's a Trap! 3 continuam a funcionar.",
        ],
      },
      keywords: {
        heading: 'Palavras-chave de comando',
        intro:
          'Os comandos de API podem usar estas palavras-chave. São substituídas antes de o comando ser enviado.',
        colKeyword: 'Palavra-chave',
        colDesc: 'Substituída por',
        rows: {
          TRAP_ID: 'O ID do token da armadilha.',
          VICTIM_ID: 'O ID do token da vítima.',
          VICTIM_CHAR_ID: 'O ID da personagem da vítima.',
          VICTIM_CHAR_NAME: 'O nome da personagem da vítima.',
          TARGET_ID:
            'O ID do token alvo (a vítima, o token que a ativou, a armadilha ou um token escolhido).',
          TRIGGER_ID: 'O ID do token que ativou a armadilha.',
          ACTIVATION_ID: 'O ID deste disparo.',
          AFFECTED_IDS: 'Os IDs de todos os tokens afetados, separados por vírgulas.',
          PAGE_ID: 'O ID da página da armadilha.',
        },
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Só os GM podem utilizar estes comandos. Uma armadilha pode ser indicada pelo ID do token ou pelo nome.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        intro: 'Altere-as no cartão de definições (!itsatrap settings).',
        colKey: 'Definição',
        colDesc: 'O que faz',
        rows: {
          language: 'Idioma dos cartões do chat e dos folhetos.',
          announcer: 'Nome mostrado nas mensagens das armadilhas no chat.',
          indicator:
            'Como é marcada uma armadilha detetada: um círculo e ping, só um ping ou nada.',
          indicatorColour: 'Cor do círculo de armadilha detetada.',
          maxChainDepth: 'Número máximo de armadilhas que uma cadeia pode fazer disparar seguidas.',
          outcomeTimeout:
            'Segundos a aguardar o resultado do tema antes de executar as ações que dependem dele.',
          diagnostics: 'Se os problemas são sussurrados ao GM ou apenas registados.',
          restartDelayed:
            'O que acontece às armadilhas com atraso cujo prazo passou enquanto a sandbox estava em baixo.',
        },
      },
      api: {
        heading: 'Para autores de Mods',
        intro: 'Outros Mods podem usar estas funções do objeto ItsATrap.',
        colFunction: 'Função',
        colDesc: 'O que faz',
        rows: {
          activate:
            'Faz disparar uma armadilha. Opções: source, triggerToken, force, immediate, origin. Devolve o ID do disparo.',
          on: 'Escuta os eventos «activated» ou «outcome». Devolve uma função que deixa de escutar.',
          rearm: 'Rearma uma armadilha. Opções: scenery, detection.',
          resetDetection: 'Permite que as personagens voltem a detetar a armadilha.',
          lockPickFailed:
            'Comunica uma abertura de fechadura falhada ({lockId, tokenId, total, dc}). Faz disparar as armadilhas ligadas.',
          getTrapsOnPage: 'Devolve as armadilhas armadas de uma página.',
          registerTheme: 'Regista um tema de armadilhas.',
        },
        events: [
          'activated: enviado uma vez por disparo, com o ID do disparo, a armadilha, a página, a origem, o token que a ativou e os tokens afetados.',
          'outcome: enviado para cada alvo quando o tema comunica um resultado: hit, miss, saveFailed, savePassed, affected, unavailable ou error, com o dano e os seus tipos.',
          '!itsatrap activate, rearm e reset também podem ser enviados por Mods.',
        ],
      },
      upgrading: {
        heading: 'Atualizar a partir da 3.x',
        points: [
          'As armadilhas mantêm as definições: continuam nas notas do GM, e os marcadores cobweb, interdiction, fluffy-wing e bleeding-eye significam o mesmo que antes.',
          'Som, efeitos, TokenMod, comandos de API e armadilhas encadeadas passam a ser executados uma vez por disparo, e não uma vez por vítima. Os comandos de API que usavam VICTIM_ID continuam a ser executados para cada vítima.',
          'A macro TrapMaker passa a enviar !itsatrap trapmaker. As macros e os botões antigos continuam a funcionar.',
          'Os temas de armadilhas para a 3.x continuam a funcionar.',
        ],
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'ERROR: invalid TrapEffect JSON: as notas do GM foram alteradas à mão ou por outro Mod. Abra o TrapMaker e clique em Repor, ou configure a armadilha novamente.',
          'Não acontece nada quando um token se move: verifique se a armadilha está na camada do GM, tem o marcador de teia e não está desativada, e se o Token Collisions, o Path Math e o Vector Math estão instalados.',
          'As linhas ou formas selecionadas são recusadas: têm de ser desenhos na mesma página, e as formas têm de estar preenchidas e fechadas.',
          'Use !itsatrap check para listar os problemas da página.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Mude o idioma com !itsatrap lang seguido de um código desta tabela.',
        colLanguage: 'Idioma',
        colNative: 'Nome nativo',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Escrito por',
        jumpgate: 'Suporte para Jumpgate por',
        maintainer: 'Versão 4 por',
        support: 'Comunique problemas nos fóruns do Roll20 ou no GitHub.',
      },
    },
  };

  var localePtBR = {
    titles: {
      ready: "It's a Trap! está pronto.",
      menu: "It's a Trap!",
      traps: 'Armadilhas nesta página',
      check: 'Verificação de armadilhas',
      pending: 'Armadilhas com atraso',
      settings: "Configurações do It's a Trap!",
      help: "Comandos do It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Rearmar',
    },
    messages: {
      readyHint:
        'Selecione um token e clique na macro {macro} (ou digite !itsatrap trapmaker) para transformá-lo em armadilha. Digite !itsatrap para abrir o menu.',
      upgraded:
        'Atualizado para {version}. Suas armadilhas mantêm as configurações. Novidades: rearmar, redefinir detecção, ações de cenário, alvos para TokenMod e comandos de API, e verificação de linhas de gatilho e formas.',
      missingDependencies:
        "O It's a Trap! precisa destes Mods, que não estão instalados: {mods}. Instale-os pela biblioteca de Mods.",
      madeTrap:
        'Este token agora é uma armadilha. Ele foi movido para a camada do Mestre e recebeu o marcador de teia.',
      notSaved: 'Não salvo.',
      savedWithWarnings: 'Salvo, mas confira isto:',
      rearmed:
        '{trap} foi rearmada. Objetos revelados devolvidos: {moved}. Tokens de cenário devolvidos: {scenery}.',
      rearmEnabled: 'A armadilha foi desligada enquanto esperava o atraso. Ela foi ligada de novo.',
      detectionReset: '{trap} pode ser percebida de novo.',
      stillDisabled:
        'A armadilha continua desativada. Desligue Desativada no TrapMaker para armá-la.',
      trapDeleted:
        'Esta armadilha foi excluída depois de disparar. Recrie-a a partir da cópia guardada quando foi excluída.',
      recreated:
        '{trap} foi recriada. Armadilhas encadeadas e vínculos que apontavam para o token antigo precisam ser configurados de novo.',
      settingChanged: '{setting} agora é {value}.',
      settingsReset: 'As configurações voltaram ao padrão.',
      journalRebuilt: 'Os folhetos “{help}” e “{deck}” foram recriados.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode usar este comando.',
      selectToken: 'Selecione um token primeiro.',
      trapNotFound: 'Não há armadilha “{trap}” nesta página.',
      nothingToRestore: 'Não há configurações anteriores para restaurar.',
      noPending: 'Essa armadilha com atraso já disparou ou foi descartada.',
      badSetting: '“{value}” não é um valor válido para {setting}.',
      unknownCommand: 'Comando desconhecido “{command}”.',
      tryHelp: 'Digite !itsatrap help para ver os comandos.',
      noTokensSelected: 'Nenhum token selecionado.',
      recreate: {
        noCopy:
          'Nenhuma cópia dessa armadilha foi guardada. Só armadilhas excluídas depois de disparar podem ser recriadas.',
        createFailed:
          'O Roll20 não conseguiu recriar o token. A imagem dele pode ser do marketplace.',
      },
    },
    activation: {
      delayed: '{trap} dispara em {seconds} segundo(s).',
      delayedBy: '{who} acionou {trap}. Ela dispara em {seconds} segundo(s).',
      failed: {
        notFound: 'Não existe a armadilha “{trap}”.',
        notATrap: '“{trap}” não é uma armadilha.',
        loop: '{trap} já está disparando, então a cadeia parou ali.',
        tooDeep: 'Armadilhas demais na cadeia em {trap}, então a cadeia parou ali.',
        disabled: '{trap} está desativada. Desligue Desativada no TrapMaker ou rearme-a.',
      },
    },
    config: {
      badJson:
        'Não foi possível ler as configurações da armadilha nas notas do Mestre perto de: {near}',
      notObject: 'As notas do Mestre da armadilha não contêm configurações de armadilha.',
      fixFirst:
        'Corrija primeiro as configurações da armadilha: use Restaurar, ou limpe as notas do Mestre e configure-a de novo.',
      themeBroke:
        'O tema {theme} deixou as configurações ilegíveis, então a alteração foi desfeita.',
      badFields: 'Estas configurações têm valores que não podem ser usados: {fields}',
      notSaved: 'Não foi possível salvar {trap}: {fields}',
    },
    checks: {
      configFallback:
        'As notas do Mestre não podem ser lidas ({detail}). As últimas configurações que funcionaram estão sendo usadas.',
      configBroken:
        'As notas do Mestre não podem ser lidas ({detail}) e não há configurações anteriores para usar.',
      badField: 'A configuração “{field}” tem um valor que não pode ser usado.',
      noTriggerLines:
        'A área de gatilho está definida como linhas, mas nenhuma linha foi escolhida.',
      triggerMissing: 'Uma linha de gatilho ({id}) não existe mais.',
      triggerOtherPage: 'Uma linha de gatilho ({id}) está em outra página.',
      noAreaShapes:
        'A área de ativação está definida como formas, mas nenhuma forma foi escolhida.',
      areaMissing: 'Uma forma de ativação ({id}) não existe mais.',
      areaOtherPage: 'Uma forma de ativação ({id}) está em outra página.',
      areaNotFilled:
        'Uma forma de ativação ({id}) não tem preenchimento, então só o contorno pega tokens.',
      areaNotClosed:
        'Uma forma de ativação ({id}) não está fechada, então só o contorno pega tokens.',
      ignoreMissing: 'Um token ignorado ({id}) não existe mais.',
      tokenMissing: 'Um token escolhido para ações ({id}) não existe mais.',
      artMissing: 'Um token de arte de revelação ({id}) não existe mais.',
      sceneryMissing: 'Um token de cenário ({id}) não existe mais.',
      chainMissing: 'Uma armadilha encadeada ({id}) não existe mais.',
      delayStops: 'A armadilha tem atraso, então os tokens não param quando a acionam.',
    },
    geometry: {
      notAPath:
        'Há um(a) {type} selecionado(a). Selecione linhas ou formas desenhadas com as ferramentas de desenho.',
      otherPage: 'Um desenho selecionado ({id}) está em outra página.',
      noLines: 'Selecione uma ou mais linhas para usar como gatilho.',
      notFilled:
        'A forma {id} não tem preenchimento. Dê a ela uma cor de preenchimento para pegar os tokens dentro dela.',
      notClosed: 'A forma {id} não está fechada. Feche-a para pegar os tokens dentro dela.',
      noShapes: 'Selecione uma ou mais formas preenchidas para usar como área de ativação.',
    },
    problems: {
      notANumber: '“{value}” não é um número.',
      badChoice: '“{value}” não é uma das opções.',
      badVector: '“{value}” não é um vetor. Use [x y] ou [x,y] em quadrados.',
      selectTokens: 'Selecione os tokens primeiro e depois clique no botão.',
      selectTraps: 'Selecione os tokens das outras armadilhas primeiro e depois clique no botão.',
      selectLocks: 'Selecione as portas ou janelas trancadas primeiro e depois clique no botão.',
      whenNeedsTargets:
        'Só ações nas vítimas podem depender do resultado. Esta é executada sempre.',
      unknownProperty: 'Configuração de armadilha desconhecida “{prop}”.',
      badDice: '“{value}” não é uma expressão de dados que o Roll20 consegue rolar.',
    },
    diagnostics: {
      actionFailed: '{trap}: a ação {action} falhou: {error}',
      areaMissing: '{trap}: a forma de ativação {id} não existe mais.',
      triggerMissing: '{trap}: a linha de gatilho {id} não existe mais.',
      artMissing: '{trap}: a arte de revelação {id} não existe mais.',
      commandFailed: 'O comando “{command}” falhou: {error}',
      companionFailed: '{mod} falhou: {error}',
      companionMissing: '{mod} não está instalado, então essa parte da armadilha foi pulada.',
      conditionNoApi:
        '{mod} está instalado, mas ainda não aceita condições de outros Mods, então a condição não foi aplicada.',
      configBroken:
        '{trap}: as configurações da armadilha não podem ser lidas ({detail}). Abra o TrapMaker para corrigi-las.',
      configFallback:
        '{trap}: as configurações da armadilha não podem ser lidas ({detail}). Foram usadas as últimas configurações que funcionaram.',
      delayedGone: 'Uma armadilha com atraso ({id}) foi excluída antes de disparar.',
      error: 'Algo deu errado: {error}',
      fxFailed: 'Não foi possível reproduzir o efeito especial “{fx}”: {error}',
      indicatorFailed: 'Não foi possível desenhar o círculo de armadilha percebida: {error}',
      listenerFailed: 'Um Mod que escuta “{event}” falhou: {error}',
      loop: '{trap} já está disparando, então a cadeia parou ali.',
      tooDeep: 'A cadeia em {trap} tem {depth} armadilhas de profundidade, então parou ali.',
      marketplaceImage:
        '{name} usa uma imagem do marketplace, então o lado dele não pode ser alterado.',
      noSide: '{name} não tem o lado {side} (ele tem {count}).',
      outcomeError: '{trap}: o tema relatou um erro: {error}',
      sceneryMissing: '{trap}: o token de cenário {id} não existe mais.',
      soundMissing: 'Não há faixa da jukebox chamada “{sound}”.',
      taskRefused:
        'O TaskAutomation não iniciou a tarefa “{task}” para {trap}. Confira se a tarefa existe e se pode ser iniciada por Mods.',
      themeFailed: 'O tema de armadilhas {theme} falhou: {error}',
    },
    state: {
      armed: 'Armada',
      disabled: 'Desativada',
      revealed: 'Revelada',
      noticed: 'Percebida',
      waiting: 'Esperando o atraso',
    },
    sections: {
      core: 'Armadilha',
      trigger: 'Gatilho',
      activation: 'Quando dispara',
      detection: 'Detecção e revelação',
      actions: 'Ações',
      scenery: 'Cenário',
      companions: 'Outros Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'Para usar linhas como gatilho, selecione as linhas e escolha “Linhas selecionadas”.',
      area: 'Para usar formas como área, selecione formas preenchidas e fechadas e escolha “Formas selecionadas”.',
      tokensTarget:
        'Para o alvo “Tokens escolhidos”, selecione os tokens antes de clicar no botão.',
      scenery:
        'Selecione os tokens de cenário e clique em Ocultar, Mostrar ou Lado. O cenário muda uma vez por ativação.',
    },
    props: {
      name: 'Nome',
      type: 'Tipo',
      message: 'Mensagem',
      disabled: 'Desativada',
      gmOnly: 'Só para o Mestre',
      notes: 'Notas secretas',
      triggerPaths: 'Área de gatilho',
      stopAt: 'Parar tokens',
      ignores: 'Tokens ignorados',
      flying: 'Afeta voadores',
      delay: 'Atraso',
      effectShape: 'Área de ativação',
      effectDistance: 'Raio da explosão',
      fx: 'Efeito especial',
      sound: 'Som',
      triggers: 'Armadilhas encadeadas',
      destroyable: 'Excluir depois',
      searchDist: 'Distância de busca',
      detectMessage: 'Mensagem ao perceber',
      revealOpts: 'Revelar',
      revealArt: 'Arte de revelação',
      tokenMod: 'TokenMod',
      api: 'Comandos de API',
      task: 'Tarefa',
      condition: 'Condição',
      locks: 'Fechaduras vinculadas',
      areaOfEffect: 'Área de efeito',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nome da armadilha',
      type: 'Tipo de armadilha (armadilha ou perigo ou inimigo oculto)',
      message: 'Mensagem exibida quando dispara',
      disabled: 'Desativada?',
      gmOnly: 'Mostrar só para o Mestre?',
      notes: 'Notas secretas para o Mestre',
      triggerPaths: 'Área de gatilho',
      stopAt: 'Onde os tokens param',
      ignores: 'Tokens ignorados',
      flying: 'Afeta tokens voadores?',
      delay: 'Atraso em segundos (em branco para nenhum)',
      effectShape: 'Área de ativação',
      effectDistance: 'Raio da explosão',
      fxName: 'Nome do efeito especial (em branco para nenhum)',
      fxOffset: 'Deslocamento inicial do efeito [x y] em quadrados (opcional)',
      fxDirection: 'Direção do efeito [x y] em quadrados (opcional)',
      sound: 'Faixa da jukebox',
      triggers: 'Armadilhas encadeadas',
      destroyable: 'Excluir a armadilha depois que disparar?',
      searchDist: 'Distância de busca passiva (em branco para sem limite)',
      detectMessage: 'Mensagem quando um personagem a percebe',
      revealActivate: 'Revelar quando disparar?',
      revealDetect: 'Revelar quando percebida?',
      revealLayer: 'Revelar em qual camada?',
      revealArt: 'Arte exibida ao revelar',
      tokenMod: 'Argumentos do TokenMod (em branco para nenhum)',
      target: 'Executar em',
      when: 'Executar quando',
      api: 'Comandos de API (separe com ;;)',
      sceneryReset: 'Desfazer quando a armadilha for rearmada?',
      side: 'Número do lado',
      task: 'Tarefa do TaskAutomation (em branco para nenhuma)',
      conditionName: 'Condição (em branco para nenhuma)',
      conditionRounds: 'Rodadas (em branco até ser removida)',
      locks: 'Fechaduras vinculadas',
      lockMargin: 'Dispara quando a abertura falha por pelo menos (0 para qualquer falha)',
      aoeName: 'Área de efeito',
      aoeDirection: 'Direção [x y] em quadrados (opcional)',
      kaboomPower: 'Potência do KABOOM',
      kaboomRadius: 'Raio do KABOOM',
      kaboomType: 'Tipo do KABOOM (opcional)',
      kaboomScatter: 'Espalhar?',
      confirmReset: 'Voltar todas as configurações ao padrão?',
    },
    choices: {
      yes: 'Sim',
      no: 'Não',
      selfRectangle: 'Este token (retângulo)',
      selfCircle: 'Este token (círculo)',
      selectedLines: 'Linhas selecionadas',
      none: 'Nenhum',
      selectedTokens: 'Tokens selecionados',
      selectedTraps: 'Armadilhas selecionadas',
      selectedLocks: 'Portas e janelas selecionadas',
      self: 'Este token',
      burst: 'Explosão',
      selectedShapes: 'Formas selecionadas',
    },
    values: {
      none: 'Nenhum',
      lines: '{count} linha(s)',
      selfRectangle: 'Este token (retângulo)',
      selfCircle: 'Este token (círculo)',
      stop: {
        center: 'No centro',
        edge: 'Na borda',
        none: 'Não parar',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'Este token',
        burst: 'Explosão',
      },
      shapes: '{count} forma(s)',
      traps: '{count} armadilha(s)',
      reveal: 'Quando dispara: {activate} • Quando percebida: {detect} • Camada: {layer}',
      artLinked: '{count} token(s) de arte',
      noArt: 'O próprio token da armadilha',
      rounds: '{n} rodada(s)',
      untilRemoved: 'Até ser removida',
      lock: 'falha por {margin}+',
    },
    layers: {
      map: 'Mapa',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Cada vítima',
      once: 'Uma vez',
      trigger: 'O token que a acionou',
      trap: 'O token da armadilha',
      tokens: 'Tokens escolhidos',
    },
    when: {
      always: 'Sempre',
      affected: 'Afetado',
      hit: 'Acerto',
      miss: 'Erro',
      saveFailed: 'Falhou na resistência',
      savePassed: 'Passou na resistência',
    },
    scenery: {
      hide: 'Ocultar {count} token(s)',
      reveal: 'Mostrar {count} token(s) em {layer}',
      side: 'Virar {count} token(s) para o lado {side}',
      resets: 'desfeito ao rearmar',
    },
    buttons: {
      activate: 'Ativar',
      rearm: 'Rearmar',
      resetDetection: 'Redefinir detecção',
      refresh: 'Atualizar',
      menu: 'Menu',
      restoreSettings: 'Restaurar últimas configurações válidas',
      remove: 'Remover',
      sceneryHide: 'Ocultar',
      sceneryReveal: 'Mostrar',
      scenerySide: 'Lado',
      trapMaker: 'TrapMaker',
      traps: 'Armadilhas',
      checkPage: 'Verificar página',
      pending: 'Com atraso',
      settings: 'Configurações',
      help: 'Ajuda',
      edit: 'Editar',
      fire: 'Disparar agora',
      drop: 'Descartar',
      change: 'Alterar',
      resetSettings: 'Redefinir configurações',
      recreate: 'Recriar',
      rearmAll: 'Rearmar e redefinir detecção',
      rebuild: 'Recriar folhetos',
    },
    menu: {
      page: 'Esta página',
      traps: 'Armadilhas',
      armed: 'Armadas',
      noticed: 'Percebidas',
      pending: 'Com atraso',
      theme: 'Tema',
      companions: 'Outros Mods',
      hint: 'Selecione um token e clique em {macro} para configurar uma armadilha.',
      noTraps: 'Ainda não há armadilhas nesta página.',
      checked: '{traps} armadilha(s) verificada(s): {problems} problema(s).',
      noPending: 'Nenhuma armadilha com atraso aguardando.',
      overdue: 'Atrasada (o sandbox reiniciou)',
    },
    settings: {
      language: 'Idioma',
      announcer: 'Nome do anunciante',
      indicator: 'Marcador de armadilha percebida',
      indicatorColour: 'Cor do marcador (#rrggbb)',
      maxChainDepth: 'Cadeia de armadilhas mais longa',
      outcomeTimeout: 'Segundos de espera pelo resultado do tema',
      diagnostics: 'Avisos de problemas',
      restartDelayed: 'Armadilhas com atraso após reinício',
    },
    settingValues: {
      indicator: {
        circle: 'Círculo e ping',
        ping: 'Só ping',
        none: 'Nenhum',
      },
      diagnostics: {
        gm: 'Sussurrar ao Mestre',
        off: 'Só registrar no log',
      },
      restartDelayed: {
        ask: 'Perguntar ao Mestre',
        activate: 'Disparar',
        drop: 'Descartar',
      },
    },
    help: {
      menu: 'Mostra o menu.',
      trapmaker:
        'Abre o TrapMaker no token selecionado e o transforma em armadilha se ainda não for.',
      traps: 'Lista as armadilhas desta página.',
      check:
        'Verifica todas as armadilhas desta página em busca de linhas, formas e tokens ausentes.',
      activate:
        'Dispara uma armadilha agora (--now ignora o atraso, --force dispara uma armadilha desativada).',
      rearm:
        'Rearma uma armadilha: oculta o que ela revelou e a liga de novo (--detection também redefine a detecção, --no-scenery deixa o cenário como está).',
      reset: 'Redefine a detecção, para que os personagens possam perceber a armadilha de novo.',
      recreate: 'Recria uma armadilha que foi excluída depois de disparar.',
      pending: 'Lista as armadilhas com atraso que ainda estão esperando.',
      settings: 'Mostra as configurações.',
      setSetting: 'Altera uma configuração.',
      lang: 'Altera o idioma.',
      journal: 'Recria os folhetos de Ajuda e do Painel de Comandos.',
      help: 'Mostra estes comandos.',
      more: 'O folheto “{help}” explica cada configuração de armadilha.',
    },
    deck: {
      menuTitle: 'Menu',
      menuDesc:
        'Menu, lista de armadilhas, verificação da página, armadilhas com atraso, configurações e ajuda.',
      selectedTitle: 'Armadilha selecionada',
      selectedDesc: 'Selecione primeiro o token de uma armadilha.',
      toolsTitle: 'Ferramentas',
      toolsDesc: 'Recrie estes folhetos depois de mudar o idioma.',
      footer: 'A macro {macro} abre o TrapMaker. Guia completo: “{help}”.',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Armadilhas ocultas, gatilhos e detecção passiva',
      footer: 'Botões: “{deck}”',
      overview: {
        heading: 'Visão geral',
        body: "O It's a Trap! esconde armadilhas, portas secretas e outras surpresas na camada do Mestre. Quando um token passa pelo gatilho de uma armadilha, ela dispara: para o token, mostra uma mensagem, toca sons e efeitos, muda o cenário e entrega cada vítima ao tema de armadilhas para ataques, testes de resistência e dano. Conforme os tokens se movem, o tema também permite que os personagens percebam armadilhas passivamente. Selecione um token e clique na macro {macro} para configurar uma.",
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Coloque um token no mapa onde fica a armadilha.',
          'Selecione-o e clique na macro TrapMaker. Ele vai para a camada do Mestre e recebe o marcador de teia.',
          'No TrapMaker, defina a mensagem, a área de gatilho e o que acontece quando ela dispara.',
          'Mova um token sobre ela para testar, ou clique em Ativar.',
          'Clique em Rearmar para colocar tudo de volta e tentar de novo.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'O TrapMaker é o cartão de configurações da armadilha. O botão de cada linha pede o novo valor.',
          'Os botões levam o ID da armadilha, então dois Mestres podem editar duas armadilhas ao mesmo tempo.',
          'Cada alteração é verificada antes de ser salva. Uma alteração que falha mantém as configurações antigas e explica o motivo.',
          'Se as notas do Mestre estiverem danificadas, o TrapMaker avisa e oferece restaurar as últimas configurações que funcionaram.',
          'Não edite as notas do Mestre de uma armadilha à mão: elas guardam as configurações dela.',
        ],
      },
      triggers: {
        heading: 'Gatilhos',
        points: [
          'Este token (retângulo ou círculo): a área do próprio token da armadilha é o gatilho.',
          'Linhas selecionadas: selecione uma ou mais linhas desenhadas na mesma página e escolha Linhas selecionadas. Um token que cruza qualquer uma delas dispara a armadilha.',
          'Nenhum: a armadilha nunca dispara por movimento. Use para portas secretas que só podem ser percebidas.',
          'Parar tokens: no centro da armadilha, na borda do gatilho ou não parar. Uma armadilha com atraso nunca para tokens.',
          'Tokens voadores (o marcador fluffy-wing) são ignorados, a menos que Afeta voadores esteja ligado.',
          'Atraso: a armadilha dispara depois dos segundos indicados. Ela fica desligada enquanto espera, e a espera sobrevive a um reinício do sandbox.',
        ],
      },
      activation: {
        heading: 'Quando dispara',
        points: [
          'Área de ativação: este token, uma explosão do raio indicado ou formas selecionadas. As formas precisam ser preenchidas e fechadas para pegar os tokens dentro delas.',
          'Som, efeitos especiais, área de efeito, KABOOM, revelações, cenário, armadilhas encadeadas e comandos de uma vez só são executados uma vez por ativação, não importa quantos tokens sejam pegos.',
          'Cada token pego é passado ao tema, que rola os ataques ou testes de resistência e mostra o resultado.',
          'Só para o Mestre: a mensagem e os resultados vão só para o Mestre, e os efeitos visíveis são pulados.',
          'Excluir depois: o token da armadilha é excluído depois que ela dispara. Rearmar oferece recriá-lo.',
        ],
      },
      targets: {
        heading: 'Ações e alvos',
        points: [
          'TokenMod e comandos de API têm cada um um alvo: cada vítima, uma vez, o token que a acionou, o token da armadilha ou tokens escolhidos.',
          'Comandos em cada vítima podem esperar o resultado: sempre, afetado, acerto, erro, falhou na resistência ou passou na resistência.',
          'Separe vários comandos de API com ;; e use as palavras-chave abaixo para IDs.',
        ],
      },
      scenery: {
        heading: 'Cenário',
        points: [
          'Ações de cenário mudam outros tokens quando a armadilha dispara: ocultam, mostram na camada de mapa ou de tokens, ou viram para outro lado.',
          'Uma ponte de corda, por exemplo, vira para o lado quebrado. O cenário muda uma vez, não uma vez por vítima.',
          'Marque uma ação como “desfeito ao rearmar” para colocar o token de volta quando a armadilha for rearmada.',
          'Tokens com imagens do marketplace não podem mudar de lado. Envie as imagens para sua biblioteca primeiro.',
        ],
      },
      detection: {
        heading: 'Detecção e revelação',
        points: [
          'Conforme os tokens se movem, o tema rola buscas passivas por armadilhas que eles conseguem ver dentro da distância de busca. Paredes bloqueiam a visão.',
          'Uma armadilha percebida ganha um círculo e um ping, e suas linhas de gatilho e formas são mostradas.',
          'Revelar move a armadilha (ou sua arte) para uma camada visível quando ela dispara ou é percebida.',
          'Com arte de revelação, a arte é mostrada e o token da armadilha continua oculto e armado.',
          'Redefinir detecção remove o círculo, oculta o que a detecção mostrou e permite que os personagens percebam a armadilha de novo.',
        ],
      },
      rearm: {
        heading: 'Rearmar',
        points: [
          'Rearmar oculta de novo o que a armadilha revelou ao disparar e a leva de volta para a camada do Mestre.',
          'Rearmar religa uma armadilha que o Mod desligou durante o atraso. Uma armadilha que você desativou continua desativada.',
          'Ações de cenário marcadas como “desfeito ao rearmar” colocam seus tokens de volta.',
          'Rearmar e redefinir detecção faz as duas coisas de uma vez.',
        ],
      },
      chains: {
        heading: 'Armadilhas encadeadas',
        points: [
          'Armadilhas encadeadas disparam quando esta armadilha dispara.',
          'Uma armadilha que já está disparando na cadeia é pulada, então os ciclos não rodam para sempre.',
          'A configuração Cadeia de armadilhas mais longa interrompe cadeias muito longas.',
        ],
      },
      companions: {
        heading: 'Outros Mods',
        points: [
          'TokenMod: altera os tokens que a armadilha tem como alvo (marcadores, barras, luz).',
          'TaskAutomation: inicia uma tarefa uma vez por ativação. A tarefa deve rodar como serviço do Mestre. A armadilha, o token que a acionou e os tokens afetados são passados para ela.',
          'Condition Tracker 1.3.0 ou posterior: adiciona uma condição a cada token afetado.',
          'Locksmith: vincula uma armadilha a uma porta ou janela trancada. Uma abertura que falha por pelo menos a margem a dispara.',
          'ScriptCards: chame um script com a ação de comandos de API e passe IDs com as palavras-chave.',
          'Combat Encounter Director 1.0.4 ou posterior: revela, oculta ou reforça tokens escolhidos com um comando de API como !ced reveal --ids TARGET_ID.',
          'Areas of Effect e KABOOM: aparecem quando estão instalados.',
        ],
      },
      themes: {
        heading: 'Temas de armadilhas',
        points: [
          'Um tema de armadilhas acrescenta um sistema de jogo: ataques, testes de resistência, dano e buscas passivas.',
          'Instale o tema do seu sistema. Sem um tema, o tema padrão só mostra a mensagem.',
          'As configurações do tema aparecem no TrapMaker em Tema.',
          "Temas escritos para o It's a Trap! 3 continuam funcionando.",
        ],
      },
      keywords: {
        heading: 'Palavras-chave de comando',
        intro:
          'Comandos de API podem usar estas palavras-chave. Elas são substituídas antes de o comando ser enviado.',
        colKeyword: 'Palavra-chave',
        colDesc: 'Substituída por',
        rows: {
          TRAP_ID: 'O ID do token da armadilha.',
          VICTIM_ID: 'O ID do token da vítima.',
          VICTIM_CHAR_ID: 'O ID do personagem da vítima.',
          VICTIM_CHAR_NAME: 'O nome do personagem da vítima.',
          TARGET_ID:
            'O ID do token alvo (a vítima, o token que a acionou, a armadilha ou um token escolhido).',
          TRIGGER_ID: 'O ID do token que acionou a armadilha.',
          ACTIVATION_ID: 'O ID desta ativação.',
          AFFECTED_IDS: 'Os IDs de todos os tokens afetados, separados por vírgulas.',
          PAGE_ID: 'O ID da página da armadilha.',
        },
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Só Mestres podem usar estes comandos. Uma armadilha pode ser indicada pelo ID do token ou pelo nome.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        intro: 'Altere-as no cartão de configurações (!itsatrap settings).',
        colKey: 'Configuração',
        colDesc: 'O que faz',
        rows: {
          language: 'Idioma dos cartões do chat e dos folhetos.',
          announcer: 'Nome exibido nas mensagens de armadilha no chat.',
          indicator:
            'Como uma armadilha percebida é marcada: um círculo e ping, só um ping ou nada.',
          indicatorColour: 'Cor do círculo de armadilha percebida.',
          maxChainDepth: 'Máximo de armadilhas que uma cadeia pode disparar em sequência.',
          outcomeTimeout:
            'Segundos de espera pelo resultado do tema antes de executar as ações que dependem dele.',
          diagnostics: 'Se os problemas são sussurrados ao Mestre ou só registrados no log.',
          restartDelayed:
            'O que acontece com armadilhas com atraso que venceram enquanto o sandbox estava fora do ar.',
        },
      },
      api: {
        heading: 'Para autores de Mods',
        intro: 'Outros Mods podem usar estas funções do objeto ItsATrap.',
        colFunction: 'Função',
        colDesc: 'O que faz',
        rows: {
          activate:
            'Dispara uma armadilha. Opções: source, triggerToken, force, immediate, origin. Retorna o ID da ativação.',
          on: 'Escuta os eventos “activated” ou “outcome”. Retorna uma função que para de escutar.',
          rearm: 'Rearma uma armadilha. Opções: scenery, detection.',
          resetDetection: 'Permite que os personagens percebam a armadilha de novo.',
          lockPickFailed:
            'Informa uma abertura de fechadura que falhou ({lockId, tokenId, total, dc}). Dispara as armadilhas vinculadas.',
          getTrapsOnPage: 'Retorna as armadilhas armadas de uma página.',
          registerTheme: 'Registra um tema de armadilhas.',
        },
        events: [
          'activated: enviado uma vez por ativação, com o ID da ativação, a armadilha, a página, a origem, o token que a acionou e os tokens afetados.',
          'outcome: enviado para cada alvo quando o tema informa um resultado: hit, miss, saveFailed, savePassed, affected, unavailable ou error, com o dano e seus tipos.',
          '!itsatrap activate, rearm e reset também podem ser enviados por Mods.',
        ],
      },
      upgrading: {
        heading: 'Atualizando da 3.x',
        points: [
          'As armadilhas mantêm suas configurações: elas continuam nas notas do Mestre, e os marcadores cobweb, interdiction, fluffy-wing e bleeding-eye significam o mesmo de antes.',
          'Som, efeitos, TokenMod, comandos de API e armadilhas encadeadas agora são executados uma vez por ativação, não uma vez por vítima. Comandos de API que usavam VICTIM_ID continuam sendo executados para cada vítima.',
          'A macro TrapMaker agora envia !itsatrap trapmaker. Macros e botões antigos continuam funcionando.',
          'Temas de armadilhas da 3.x continuam funcionando.',
        ],
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'ERROR: invalid TrapEffect JSON: as notas do Mestre foram alteradas à mão ou por outro Mod. Abra o TrapMaker e clique em Restaurar, ou configure a armadilha de novo.',
          'Nada acontece quando um token se move: confira se a armadilha está na camada do Mestre, tem o marcador de teia e não está desativada, e se Token Collisions, Path Math e Vector Math estão instalados.',
          'Linhas ou formas selecionadas são recusadas: elas precisam ser desenhos na mesma página, e as formas precisam ser preenchidas e fechadas.',
          'Use !itsatrap check para listar os problemas da página.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Mude o idioma com !itsatrap lang seguido de um código desta tabela.',
        colLanguage: 'Idioma',
        colNative: 'Nome nativo',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Escrito por',
        jumpgate: 'Suporte ao Jumpgate por',
        maintainer: 'Versão 4 por',
        support: 'Relate problemas nos fóruns do Roll20 ou no GitHub.',
      },
    },
  };

  var localeRu = {
    titles: {
      ready: "It's a Trap! готов к работе.",
      menu: "It's a Trap!",
      traps: 'Ловушки на этой странице',
      check: 'Проверка ловушек',
      pending: 'Отложенные ловушки',
      settings: "Настройки It's a Trap!",
      help: "Команды It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Перезарядка',
    },
    messages: {
      readyHint:
        'Выберите жетон и нажмите макрос {macro} (или введите !itsatrap trapmaker), чтобы сделать его ловушкой. Введите !itsatrap, чтобы открыть меню.',
      upgraded:
        'Обновлено до версии {version}. Ловушки сохраняют свои настройки. Новое: перезарядка, сброс обнаружения, действия с декорациями, цели для TokenMod и API-команд, а также проверка линий срабатывания и фигур.',
      missingDependencies:
        "It's a Trap! нужны эти Mod, которые не установлены: {mods}. Установите их из библиотеки Mod.",
      madeTrap: 'Этот жетон теперь ловушка. Он перемещён на слой ГМ и получил метку паутины.',
      notSaved: 'Не сохранено.',
      savedWithWarnings: 'Сохранено, но проверьте следующее:',
      rearmed:
        '{trap} перезаряжена. Возвращено раскрытых объектов: {moved}, жетонов декораций: {scenery}.',
      rearmEnabled: 'Ловушка была выключена, пока ждала своей задержки. Она снова включена.',
      detectionReset: '{trap} снова можно обнаружить.',
      stillDisabled:
        'Ловушка всё ещё отключена. Выключите «Отключена» в TrapMaker, чтобы взвести её.',
      trapDeleted:
        'Эта ловушка была удалена после срабатывания. Создайте её заново из копии, сохранённой при удалении.',
      recreated:
        '{trap} создана заново. Связанные ловушки и связи, указывавшие на старый жетон, нужно настроить снова.',
      settingChanged: '{setting}: теперь {value}.',
      settingsReset: 'Настройки возвращены к значениям по умолчанию.',
      journalRebuilt: 'Раздатки «{help}» и «{deck}» пересозданы.',
    },
    errors: {
      gmOnly: 'Эту команду может использовать только ГМ.',
      selectToken: 'Сначала выберите жетон.',
      trapNotFound: 'На этой странице нет ловушки «{trap}».',
      nothingToRestore: 'Нет прежних настроек, которые можно вернуть.',
      noPending: 'Эта отложенная ловушка уже сработала или была отменена.',
      badSetting: '«{value}» — недопустимое значение для {setting}.',
      unknownCommand: 'Неизвестная команда «{command}».',
      tryHelp: 'Введите !itsatrap help, чтобы увидеть команды.',
      noTokensSelected: 'Жетоны не выбраны.',
      recreate: {
        noCopy:
          'Копия этой ловушки не сохранилась. Заново можно создать только ловушки, удалённые после срабатывания.',
        createFailed:
          'Roll20 не смог создать жетон заново. Возможно, его изображение из маркетплейса.',
      },
    },
    activation: {
      delayed: '{trap} сработает через {seconds} с.',
      delayedBy: '{who} задел {trap}. Она сработает через {seconds} с.',
      failed: {
        notFound: 'Ловушки «{trap}» нет.',
        notATrap: '«{trap}» — не ловушка.',
        loop: '{trap} уже срабатывает, поэтому цепочка остановлена на ней.',
        tooDeep: 'Слишком много ловушек в цепочке на {trap}, поэтому цепочка остановлена на ней.',
        disabled: '{trap} отключена. Выключите «Отключена» в TrapMaker или перезарядите её.',
      },
    },
    config: {
      badJson: 'Не удалось прочитать настройки ловушки в заметках ГМ возле: {near}',
      notObject: 'Заметки ГМ этой ловушки не содержат настроек ловушки.',
      fixFirst:
        'Сначала исправьте настройки ловушки: нажмите «Вернуть последние рабочие настройки» или очистите заметки ГМ и настройте её заново.',
      themeBroke: 'Тема {theme} сделала настройки нечитаемыми, поэтому изменение отменено.',
      badFields: 'У этих настроек недопустимые значения: {fields}',
      notSaved: 'Не удалось сохранить {trap}: {fields}',
    },
    checks: {
      configFallback:
        'Не удаётся прочитать заметки ГМ ({detail}). Используются последние рабочие настройки.',
      configBroken: 'Не удаётся прочитать заметки ГМ ({detail}), а прежних настроек нет.',
      badField: 'У настройки «{field}» недопустимое значение.',
      noTriggerLines: 'Для зоны срабатывания выбраны линии, но ни одна линия не указана.',
      triggerMissing: 'Линии срабатывания ({id}) больше нет.',
      triggerOtherPage: 'Линия срабатывания ({id}) находится на другой странице.',
      noAreaShapes: 'Для зоны действия выбраны фигуры, но ни одна фигура не указана.',
      areaMissing: 'Фигуры зоны действия ({id}) больше нет.',
      areaOtherPage: 'Фигура зоны действия ({id}) находится на другой странице.',
      areaNotFilled:
        'У фигуры зоны действия ({id}) нет заливки, поэтому жетоны ловит только её контур.',
      areaNotClosed:
        'Фигура зоны действия ({id}) не замкнута, поэтому жетоны ловит только её контур.',
      ignoreMissing: 'Игнорируемого жетона ({id}) больше нет.',
      tokenMissing: 'Жетона, выбранного для действий ({id}), больше нет.',
      artMissing: 'Жетона с изображением раскрытия ({id}) больше нет.',
      sceneryMissing: 'Жетона декорации ({id}) больше нет.',
      chainMissing: 'Связанной ловушки ({id}) больше нет.',
      delayStops: 'У ловушки есть задержка, поэтому жетоны, задевшие её, не останавливаются.',
    },
    geometry: {
      notAPath:
        'Выбран объект типа {type}. Выберите линии или фигуры, нарисованные инструментами рисования.',
      otherPage: 'Выбранный рисунок ({id}) находится на другой странице.',
      noLines: 'Выберите одну или несколько линий для срабатывания.',
      notFilled:
        'У фигуры {id} нет заливки. Задайте ей цвет заливки, чтобы ловить жетоны внутри неё.',
      notClosed: 'Фигура {id} не замкнута. Замкните её, чтобы ловить жетоны внутри неё.',
      noShapes: 'Выберите одну или несколько залитых фигур для зоны действия.',
    },
    problems: {
      notANumber: '«{value}» — не число.',
      badChoice: '«{value}» — нет среди вариантов.',
      badVector: '«{value}» — не вектор. Используйте [x y] или [x,y] в клетках.',
      selectTokens: 'Сначала выберите жетоны, затем нажмите кнопку.',
      selectTraps: 'Сначала выберите жетоны других ловушек, затем нажмите кнопку.',
      selectLocks: 'Сначала выберите запертые двери или окна, затем нажмите кнопку.',
      whenNeedsTargets:
        'От результата могут зависеть только действия над жертвами. Это действие выполняется каждый раз.',
      unknownProperty: 'Неизвестная настройка ловушки «{prop}».',
      badDice: '«{value}» — не выражение костей, которое может бросить Roll20.',
    },
    diagnostics: {
      actionFailed: '{trap}: действие {action} не выполнено: {error}',
      areaMissing: '{trap}: фигуры зоны действия {id} больше нет.',
      triggerMissing: '{trap}: линии срабатывания {id} больше нет.',
      artMissing: '{trap}: изображения раскрытия {id} больше нет.',
      commandFailed: 'Команда «{command}» не выполнена: {error}',
      companionFailed: 'Ошибка {mod}: {error}',
      companionMissing: '{mod} не установлен, поэтому эта часть ловушки пропущена.',
      conditionNoApi:
        '{mod} установлен, но пока не принимает состояния от других Mod, поэтому состояние не применено.',
      configBroken:
        '{trap}: не удаётся прочитать настройки ловушки ({detail}). Откройте TrapMaker, чтобы исправить их.',
      configFallback:
        '{trap}: не удаётся прочитать настройки ловушки ({detail}). Использованы последние рабочие настройки.',
      delayedGone: 'Отложенная ловушка ({id}) была удалена до срабатывания.',
      error: 'Что-то пошло не так: {error}',
      fxFailed: 'Не удалось воспроизвести спецэффект «{fx}»: {error}',
      indicatorFailed: 'Не удалось нарисовать круг обнаруженной ловушки: {error}',
      listenerFailed: 'Mod, слушающий событие «{event}», дал сбой: {error}',
      loop: '{trap} уже срабатывает, поэтому цепочка остановлена на ней.',
      tooDeep: 'Цепочка на {trap} имеет глубину {depth} ловушек, поэтому она остановлена.',
      marketplaceImage:
        '{name} использует изображение из маркетплейса, поэтому его сторону нельзя изменить.',
      noSide: 'У {name} нет стороны {side} (всего сторон: {count}).',
      outcomeError: '{trap}: тема сообщила об ошибке: {error}',
      sceneryMissing: '{trap}: жетона декорации {id} больше нет.',
      soundMissing: 'В музыкальном автомате нет трека «{sound}».',
      taskRefused:
        'TaskAutomation не запустил задачу «{task}» для {trap}. Проверьте, что задача существует и её разрешено запускать из Mod.',
      themeFailed: 'Тема ловушек {theme} дала сбой: {error}',
    },
    state: {
      armed: 'Взведена',
      disabled: 'Отключена',
      revealed: 'Раскрыта',
      noticed: 'Обнаружена',
      waiting: 'Ждёт задержки',
    },
    sections: {
      core: 'Ловушка',
      trigger: 'Срабатывание',
      activation: 'Когда срабатывает',
      detection: 'Обнаружение и раскрытие',
      actions: 'Действия',
      scenery: 'Декорации',
      companions: 'Другие Mod',
      theme: 'Тема: {theme}',
    },
    hints: {
      trigger:
        'Чтобы использовать линии для срабатывания, выберите линии, а затем «Выбранные линии».',
      area: 'Чтобы использовать фигуры как зону, выберите залитые замкнутые фигуры, а затем «Выбранные фигуры».',
      tokensTarget: 'Для цели «Выбранные жетоны» выделите жетоны перед нажатием кнопки.',
      scenery:
        'Выберите жетоны декораций, затем нажмите «Скрыть», «Показать» или «Сторона». Декорации меняются один раз за срабатывание.',
    },
    props: {
      name: 'Название',
      type: 'Тип',
      message: 'Сообщение',
      disabled: 'Отключена',
      gmOnly: 'Только ГМ',
      notes: 'Секретные заметки',
      triggerPaths: 'Зона срабатывания',
      stopAt: 'Остановка жетонов',
      ignores: 'Игнорируемые жетоны',
      flying: 'Действует на летающих',
      delay: 'Задержка',
      effectShape: 'Зона действия',
      effectDistance: 'Радиус взрыва',
      fx: 'Спецэффект',
      sound: 'Звук',
      triggers: 'Связанные ловушки',
      destroyable: 'Удалить после',
      searchDist: 'Дальность поиска',
      detectMessage: 'Сообщение при обнаружении',
      revealOpts: 'Раскрытие',
      revealArt: 'Изображение раскрытия',
      tokenMod: 'TokenMod',
      api: 'API-команды',
      task: 'Задача',
      condition: 'Состояние',
      locks: 'Связанные замки',
      areaOfEffect: 'Зона эффекта',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Название ловушки',
      type: 'Тип ловушки (ловушка или опасность или скрытый враг)',
      message: 'Сообщение при срабатывании',
      disabled: 'Отключена?',
      gmOnly: 'Показывать только ГМ?',
      notes: 'Секретные заметки для ГМ',
      triggerPaths: 'Зона срабатывания',
      stopAt: 'Где останавливать жетоны',
      ignores: 'Игнорируемые жетоны',
      flying: 'Действует на летающие жетоны?',
      delay: 'Задержка в секундах (пусто — без задержки)',
      effectShape: 'Зона действия',
      effectDistance: 'Радиус взрыва',
      fxName: 'Название спецэффекта (пусто — без него)',
      fxOffset: 'Смещение начала эффекта [x y] в клетках (необязательно)',
      fxDirection: 'Направление эффекта [x y] в клетках (необязательно)',
      sound: 'Трек музыкального автомата',
      triggers: 'Связанные ловушки',
      destroyable: 'Удалить ловушку после срабатывания?',
      searchDist: 'Дальность пассивного поиска (пусто — без ограничения)',
      detectMessage: 'Сообщение при обнаружении персонажем',
      revealActivate: 'Раскрывать при срабатывании?',
      revealDetect: 'Раскрывать при обнаружении?',
      revealLayer: 'На какой слой раскрывать?',
      revealArt: 'Изображение при раскрытии',
      tokenMod: 'Аргументы TokenMod (пусто — без них)',
      target: 'Выполнять для',
      when: 'Выполнять когда',
      api: 'API-команды (разделяйте через ;;)',
      sceneryReset: 'Отменять при перезарядке ловушки?',
      side: 'Номер стороны',
      task: 'Задача TaskAutomation (пусто — без неё)',
      conditionName: 'Состояние (пусто — без него)',
      conditionRounds: 'Раунды (пусто — до снятия)',
      locks: 'Связанные замки',
      lockMargin: 'Срабатывает при провале взлома не меньше чем на (0 — при любом провале)',
      aoeName: 'Зона эффекта',
      aoeDirection: 'Направление [x y] в клетках (необязательно)',
      kaboomPower: 'Сила KABOOM',
      kaboomRadius: 'Радиус KABOOM',
      kaboomType: 'Тип KABOOM (необязательно)',
      kaboomScatter: 'Разброс?',
      confirmReset: 'Вернуть все настройки к значениям по умолчанию?',
    },
    choices: {
      yes: 'Да',
      no: 'Нет',
      selfRectangle: 'Этот жетон (прямоугольник)',
      selfCircle: 'Этот жетон (круг)',
      selectedLines: 'Выбранные линии',
      none: 'Нет',
      selectedTokens: 'Выбранные жетоны',
      selectedTraps: 'Выбранные ловушки',
      selectedLocks: 'Выбранные двери и окна',
      self: 'Этот жетон',
      burst: 'Взрыв',
      selectedShapes: 'Выбранные фигуры',
    },
    values: {
      none: 'Нет',
      lines: 'Линий: {count}',
      selfRectangle: 'Этот жетон (прямоугольник)',
      selfCircle: 'Этот жетон (круг)',
      stop: {
        center: 'В центре',
        edge: 'На краю',
        none: 'Не останавливать',
      },
      tokens: 'Жетонов: {count}',
      seconds: '{n} с',
      area: {
        self: 'Этот жетон',
        burst: 'Взрыв',
      },
      shapes: 'Фигур: {count}',
      traps: 'Ловушек: {count}',
      reveal: 'При срабатывании: {activate} • При обнаружении: {detect} • Слой: {layer}',
      artLinked: 'Жетонов с изображением: {count}',
      noArt: 'Сам жетон ловушки',
      rounds: 'Раундов: {n}',
      untilRemoved: 'До снятия',
      lock: 'провал на {margin}+',
    },
    layers: {
      map: 'Карта',
      objects: 'Жетоны',
    },
    targets: {
      victims: 'Каждая жертва',
      once: 'Один раз',
      trigger: 'Жетон, задевший ловушку',
      trap: 'Жетон ловушки',
      tokens: 'Выбранные жетоны',
    },
    when: {
      always: 'Всегда',
      affected: 'Затронут',
      hit: 'Попадание',
      miss: 'Промах',
      saveFailed: 'Спасбросок провален',
      savePassed: 'Спасбросок пройден',
    },
    scenery: {
      hide: 'Скрыть жетоны: {count}',
      reveal: 'Показать жетоны ({count}) на слое {layer}',
      side: 'Повернуть жетоны ({count}) на сторону {side}',
      resets: 'отменяется при перезарядке',
    },
    buttons: {
      activate: 'Активировать',
      rearm: 'Перезарядить',
      resetDetection: 'Сбросить обнаружение',
      refresh: 'Обновить',
      menu: 'Меню',
      restoreSettings: 'Вернуть последние рабочие настройки',
      remove: 'Убрать',
      sceneryHide: 'Скрыть',
      sceneryReveal: 'Показать',
      scenerySide: 'Сторона',
      trapMaker: 'TrapMaker',
      traps: 'Ловушки',
      checkPage: 'Проверить страницу',
      pending: 'Отложенные',
      settings: 'Настройки',
      help: 'Справка',
      edit: 'Изменить',
      fire: 'Сработать сейчас',
      drop: 'Отменить',
      change: 'Изменить',
      resetSettings: 'Сбросить настройки',
      recreate: 'Создать заново',
      rearmAll: 'Перезарядить и сбросить обнаружение',
      rebuild: 'Пересоздать раздатки',
    },
    menu: {
      page: 'Эта страница',
      traps: 'Ловушки',
      armed: 'Взведены',
      noticed: 'Обнаружены',
      pending: 'Отложенные',
      theme: 'Тема',
      companions: 'Другие Mod',
      hint: 'Выберите жетон и нажмите {macro}, чтобы настроить ловушку.',
      noTraps: 'На этой странице пока нет ловушек.',
      checked: 'Проверено ловушек: {traps}. Проблем: {problems}.',
      noPending: 'Отложенных ловушек нет.',
      overdue: 'Просрочена (песочница перезапускалась)',
    },
    settings: {
      language: 'Язык',
      announcer: 'Имя объявляющего',
      indicator: 'Метка обнаруженной ловушки',
      indicatorColour: 'Цвет метки (#rrggbb)',
      maxChainDepth: 'Самая длинная цепочка ловушек',
      outcomeTimeout: 'Секунд ожидания результата темы',
      diagnostics: 'Предупреждения о проблемах',
      restartDelayed: 'Отложенные ловушки после перезапуска',
    },
    settingValues: {
      indicator: {
        circle: 'Круг и пинг',
        ping: 'Только пинг',
        none: 'Нет',
      },
      diagnostics: {
        gm: 'Шептать ГМ',
        off: 'Только в журнал',
      },
      restartDelayed: {
        ask: 'Спросить ГМ',
        activate: 'Привести в действие',
        drop: 'Отменить',
      },
    },
    help: {
      menu: 'Показать меню.',
      trapmaker:
        'Открыть TrapMaker для выбранного жетона и сделать его ловушкой, если он ещё не ловушка.',
      traps: 'Показать ловушки на этой странице.',
      check: 'Проверить все ловушки на странице на отсутствующие линии, фигуры и жетоны.',
      activate:
        'Привести ловушку в действие сейчас (--now пропускает задержку, --force срабатывает даже у отключённой ловушки).',
      rearm:
        'Перезарядить ловушку: скрыть то, что она раскрыла, и снова включить её (--detection также сбрасывает обнаружение, --no-scenery оставляет декорации как есть).',
      reset: 'Сбросить обнаружение, чтобы персонажи снова могли заметить ловушку.',
      recreate: 'Создать заново ловушку, удалённую после срабатывания.',
      pending: 'Показать отложенные ловушки, которые ещё ждут.',
      settings: 'Показать настройки.',
      setSetting: 'Изменить настройку.',
      lang: 'Сменить язык.',
      journal: 'Пересоздать раздатки справки и колоды команд.',
      help: 'Показать эти команды.',
      more: 'Раздатка «{help}» описывает все настройки ловушек.',
    },
    deck: {
      menuTitle: 'Меню',
      menuDesc: 'Меню, список ловушек, проверка страницы, отложенные ловушки, настройки и справка.',
      selectedTitle: 'Выбранная ловушка',
      selectedDesc: 'Сначала выберите жетон ловушки.',
      toolsTitle: 'Инструменты',
      toolsDesc: 'Пересоздайте эти раздатки после смены языка.',
      footer: 'Макрос {macro} открывает TrapMaker. Полное руководство: «{help}».',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Скрытые ловушки, срабатывание и пассивное обнаружение',
      footer: 'Кнопки: «{deck}»',
      overview: {
        heading: 'Обзор',
        body: "It's a Trap! прячет ловушки, потайные двери и другие сюрпризы на слое ГМ. Когда жетон проходит через зону срабатывания ловушки, она срабатывает: останавливает жетон, показывает сообщение, проигрывает звуки и эффекты, меняет декорации и передаёт каждую жертву теме ловушек для атак, спасбросков и урона. Пока жетоны движутся, тема также позволяет персонажам замечать ловушки пассивно. Выберите жетон и нажмите макрос {macro}, чтобы настроить ловушку.",
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Поставьте жетон на карту там, где находится ловушка.',
          'Выберите его и нажмите макрос TrapMaker. Жетон переместится на слой ГМ и получит метку паутины.',
          'В TrapMaker задайте сообщение, зону срабатывания и то, что происходит при срабатывании.',
          'Проведите жетон по ловушке, чтобы проверить её, или нажмите «Активировать».',
          'Нажмите «Перезарядить», чтобы всё вернуть и попробовать снова.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker — карточка настроек ловушки. Кнопка в каждой строке запрашивает новое значение.',
          'Кнопки содержат ID ловушки, поэтому два ГМ могут одновременно редактировать две ловушки.',
          'Каждое изменение проверяется перед сохранением. Неудачное изменение оставляет старые настройки и объясняет причину.',
          'Если заметки ГМ повреждены, TrapMaker сообщит об этом и предложит вернуть последние рабочие настройки.',
          'Не редактируйте заметки ГМ ловушки вручную: в них хранятся её настройки.',
        ],
      },
      triggers: {
        heading: 'Срабатывание',
        points: [
          'Этот жетон (прямоугольник или круг): зона срабатывания — область самого жетона ловушки.',
          'Выбранные линии: выберите одну или несколько линий на той же странице, затем «Выбранные линии». Жетон, пересекающий любую из них, приводит ловушку в действие.',
          'Нет: ловушка никогда не срабатывает от движения. Подходит для потайных дверей, которые можно только обнаружить.',
          'Остановка жетонов: в центре ловушки, на краю зоны срабатывания или вовсе нет. Ловушка с задержкой никогда не останавливает жетоны.',
          'Летающие жетоны (метка fluffy-wing) игнорируются, если не включено «Действует на летающих».',
          'Задержка: ловушка срабатывает через указанное число секунд. Пока она ждёт, она выключена, а ожидание переживает перезапуск песочницы.',
        ],
      },
      activation: {
        heading: 'Когда срабатывает',
        points: [
          'Зона действия: этот жетон, взрыв заданного радиуса или выбранные фигуры. Фигуры должны быть залиты и замкнуты, чтобы ловить жетоны внутри.',
          'Звук, спецэффекты, зона эффекта, KABOOM, раскрытие, декорации, связанные ловушки и однократные команды выполняются один раз за срабатывание, сколько бы жетонов ни попалось.',
          'Каждый пойманный жетон передаётся теме, которая бросает атаки или спасброски и показывает результат.',
          'Только ГМ: сообщение и результаты видит только ГМ, а видимые эффекты пропускаются.',
          'Удалить после: жетон ловушки удаляется после срабатывания. Перезарядка предложит создать его заново.',
        ],
      },
      targets: {
        heading: 'Действия и цели',
        points: [
          'У TokenMod и API-команд есть цель: каждая жертва, один раз, жетон, задевший ловушку, жетон ловушки или выбранные жетоны.',
          'Команды для каждой жертвы могут зависеть от результата: всегда, затронут, попадание, промах, спасбросок провален или пройден.',
          'Разделяйте несколько API-команд через ;; и используйте ключевые слова ниже для ID.',
        ],
      },
      scenery: {
        heading: 'Декорации',
        points: [
          'Действия с декорациями меняют другие жетоны при срабатывании ловушки: скрывают их, показывают на слое карты или жетонов или поворачивают на другую сторону.',
          'Например, верёвочный мост поворачивается на сторону с разрушенным мостом. Декорации меняются один раз, а не для каждой жертвы.',
          'Отметьте действие как «отменяется при перезарядке», чтобы вернуть жетон при перезарядке ловушки.',
          'Жетоны с изображениями из маркетплейса не могут менять сторону. Сначала загрузите изображения в свою библиотеку.',
        ],
      },
      detection: {
        heading: 'Обнаружение и раскрытие',
        points: [
          'Пока жетоны движутся, тема бросает пассивный поиск ловушек, которые они видят в пределах дальности поиска. Стены закрывают обзор.',
          'Обнаруженная ловушка получает круг и пинг, а её линии срабатывания и фигуры становятся видны.',
          'Раскрытие переносит ловушку (или её изображение) на видимый слой, когда она срабатывает или её обнаруживают.',
          'Если задано изображение раскрытия, показывается оно, а жетон ловушки остаётся скрытым и взведённым.',
          'Сброс обнаружения убирает круг, скрывает то, что показало обнаружение, и позволяет персонажам снова заметить ловушку.',
        ],
      },
      rearm: {
        heading: 'Перезарядка',
        points: [
          'Перезарядка снова скрывает то, что ловушка раскрыла при срабатывании, и возвращает её на слой ГМ.',
          'Она снова включает ловушку, которую Mod выключил на время задержки. Ловушка, отключённая вами, остаётся отключённой.',
          'Действия с декорациями, отмеченные «отменяется при перезарядке», возвращают свои жетоны.',
          '«Перезарядить и сбросить обнаружение» делает и то и другое сразу.',
        ],
      },
      chains: {
        heading: 'Связанные ловушки',
        points: [
          'Связанные ловушки срабатывают вместе с этой ловушкой.',
          'Ловушка, которая уже срабатывает в цепочке, пропускается, поэтому циклы не могут длиться вечно.',
          'Настройка «Самая длинная цепочка ловушек» останавливает очень длинные цепочки.',
        ],
      },
      companions: {
        heading: 'Другие Mod',
        points: [
          'TokenMod: изменяет жетоны, на которые нацелена ловушка (метки, полосы, свет).',
          'TaskAutomation: запускает задачу один раз за срабатывание. Задача должна выполняться как служба ГМ. Ей передаются ловушка, задевший жетон и затронутые жетоны.',
          'Condition Tracker 1.3.0 или новее: добавляет состояние каждому затронутому жетону.',
          'Locksmith: связывает ловушку с запертой дверью или окном. Проваленный взлом не меньше чем на заданный запас приводит её в действие.',
          'ScriptCards: вызывайте скрипт действием API-команд и передавайте ID через ключевые слова.',
          'Combat Encounter Director 1.0.4 или новее: раскрывает, скрывает или усиливает выбранные жетоны API-командой, например !ced reveal --ids TARGET_ID.',
          'Areas of Effect и KABOOM: показываются, если установлены.',
        ],
      },
      themes: {
        heading: 'Темы ловушек',
        points: [
          'Тема ловушек добавляет игровую систему: атаки, спасброски, урон и пассивный поиск.',
          'Установите тему для своей системы. Без неё тема по умолчанию просто показывает сообщение.',
          'Настройки темы находятся в TrapMaker в разделе «Тема».',
          "Темы, написанные для It's a Trap! 3, продолжают работать.",
        ],
      },
      keywords: {
        heading: 'Ключевые слова команд',
        intro:
          'В API-командах можно использовать эти ключевые слова. Они заменяются до отправки команды.',
        colKeyword: 'Ключевое слово',
        colDesc: 'Заменяется на',
        rows: {
          TRAP_ID: 'ID жетона ловушки.',
          VICTIM_ID: 'ID жетона жертвы.',
          VICTIM_CHAR_ID: 'ID персонажа жертвы.',
          VICTIM_CHAR_NAME: 'Имя персонажа жертвы.',
          TARGET_ID: 'ID жетона цели (жертва, задевший жетон, ловушка или выбранный жетон).',
          TRIGGER_ID: 'ID жетона, задевшего ловушку.',
          ACTIVATION_ID: 'ID этого срабатывания.',
          AFFECTED_IDS: 'ID всех затронутых жетонов через запятую.',
          PAGE_ID: 'ID страницы ловушки.',
        },
      },
      commands: {
        heading: 'Команды',
        intro:
          'Эти команды доступны только ГМ. Ловушку можно указать по ID жетона или по названию.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        intro: 'Меняются в карточке настроек (!itsatrap settings).',
        colKey: 'Настройка',
        colDesc: 'Что делает',
        rows: {
          language: 'Язык карточек в чате и раздаток.',
          announcer: 'Имя, под которым сообщения ловушек показываются в чате.',
          indicator: 'Как отмечается обнаруженная ловушка: круг и пинг, только пинг или никак.',
          indicatorColour: 'Цвет круга обнаруженной ловушки.',
          maxChainDepth:
            'Наибольшее число ловушек, которые цепочка может привести в действие подряд.',
          outcomeTimeout:
            'Сколько секунд ждать результата темы перед действиями, которые от него зависят.',
          diagnostics: 'Шептать ли о проблемах ГМ или только записывать в журнал.',
          restartDelayed:
            'Что происходит с отложенными ловушками, время которых пришло, пока песочница не работала.',
        },
      },
      api: {
        heading: 'Для авторов Mod',
        intro: 'Другие Mod могут использовать эти функции объекта ItsATrap.',
        colFunction: 'Функция',
        colDesc: 'Что делает',
        rows: {
          activate:
            'Приводит ловушку в действие. Параметры: source, triggerToken, force, immediate, origin. Возвращает ID срабатывания.',
          on: 'Подписывается на события «activated» или «outcome». Возвращает функцию для отписки.',
          rearm: 'Перезаряжает ловушку. Параметры: scenery, detection.',
          resetDetection: 'Позволяет персонажам снова заметить ловушку.',
          lockPickFailed:
            'Сообщает о проваленном взломе ({lockId, tokenId, total, dc}). Приводит в действие связанные ловушки.',
          getTrapsOnPage: 'Возвращает взведённые ловушки на странице.',
          registerTheme: 'Регистрирует тему ловушек.',
        },
        events: [
          'activated: отправляется один раз за срабатывание с ID срабатывания, ловушкой, страницей, источником, задевшим жетоном и затронутыми жетонами.',
          'outcome: отправляется для каждой цели, когда тема сообщает результат: hit, miss, saveFailed, savePassed, affected, unavailable или error, с уроном и его типами.',
          '!itsatrap activate, rearm и reset также могут отправлять другие Mod.',
        ],
      },
      upgrading: {
        heading: 'Обновление с 3.x',
        points: [
          'Ловушки сохраняют свои настройки: они остаются в заметках ГМ, а метки cobweb, interdiction, fluffy-wing и bleeding-eye значат то же, что и раньше.',
          'Звук, эффекты, TokenMod, API-команды и связанные ловушки теперь выполняются один раз за срабатывание, а не для каждой жертвы. API-команды с VICTIM_ID по-прежнему выполняются для каждой жертвы.',
          'Макрос TrapMaker теперь отправляет !itsatrap trapmaker. Старые макросы и кнопки продолжают работать.',
          'Темы ловушек для 3.x продолжают работать.',
        ],
      },
      troubleshooting: {
        heading: 'Устранение неполадок',
        points: [
          'ERROR: invalid TrapEffect JSON: заметки ГМ изменили вручную или другим Mod. Откройте TrapMaker и нажмите «Вернуть последние рабочие настройки» или настройте ловушку заново.',
          'Ничего не происходит при движении жетона: проверьте, что ловушка на слое ГМ, имеет метку паутины и не отключена, а также что установлены Token Collisions, Path Math и Vector Math.',
          'Выбранные линии или фигуры не принимаются: это должны быть рисунки на той же странице, а фигуры должны быть залиты и замкнуты.',
          'Используйте !itsatrap check, чтобы вывести список проблем на странице.',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Смените язык командой !itsatrap lang с кодом из этой таблицы.',
        colLanguage: 'Язык',
        colNative: 'Самоназвание',
        colCode: 'Код',
      },
      credits: {
        heading: 'Авторы',
        original: 'Автор',
        jumpgate: 'Поддержка Jumpgate',
        maintainer: 'Версия 4',
        support: 'Сообщайте о проблемах на форумах Roll20 или на GitHub.',
      },
    },
  };

  var localeEs = {
    titles: {
      ready: "It's a Trap! está listo.",
      menu: "It's a Trap!",
      traps: 'Trampas en esta página',
      check: 'Revisión de trampas',
      pending: 'Trampas retardadas',
      settings: "It's a Trap!: ajustes",
      help: "It's a Trap!: comandos",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Rearmar',
    },
    messages: {
      readyHint:
        'Selecciona una ficha y haz clic en la macro {macro} (o escribe !itsatrap trapmaker) para convertirla en trampa. Escribe !itsatrap para ver el menú.',
      upgraded:
        'Actualizado a {version}. Tus trampas conservan sus ajustes. Novedades: rearmar, restablecer la detección, acciones de escenario, objetivos para TokenMod y comandos de API, y revisiones de líneas de activación y formas.',
      missingDependencies:
        "It's a Trap! necesita estos Mods, que no están instalados: {mods}. Instálalos desde la biblioteca de Mods.",
      madeTrap:
        'Esta ficha ahora es una trampa. Se ha movido a la capa del GM y tiene el marcador de telaraña.',
      notSaved: 'No se ha guardado.',
      savedWithWarnings: 'Guardado, pero revisa esto:',
      rearmed:
        '{trap} está rearmada. Se han devuelto {moved} objeto(s) revelado(s) y {scenery} ficha(s) de escenario.',
      rearmEnabled: 'La trampa se desactivó mientras esperaba su retardo. Se ha vuelto a activar.',
      detectionReset: '{trap} puede volver a ser descubierta.',
      stillDisabled: 'La trampa sigue desactivada. Quita «Desactivada» en TrapMaker para armarla.',
      trapDeleted:
        'Esta trampa se borró después de saltar. Vuelve a crearla a partir de la copia guardada al borrarla.',
      recreated:
        '{trap} se ha vuelto a crear. Hay que volver a configurar las trampas encadenadas y los enlaces que nombraban la ficha antigua.',
      settingChanged: '{setting} ahora es {value}.',
      settingsReset: 'Los ajustes vuelven a sus valores predeterminados.',
      journalRebuilt: 'Se han regenerado los documentos «{help}» y «{deck}».',
    },
    errors: {
      gmOnly: 'Solo un GM puede usar este comando.',
      selectToken: 'Selecciona primero una ficha.',
      trapNotFound: 'No hay ninguna trampa «{trap}» en esta página.',
      nothingToRestore: 'No hay ajustes anteriores que recuperar.',
      noPending: 'Esa trampa retardada ya ha saltado o se ha descartado.',
      badSetting: '«{value}» no es un valor válido para {setting}.',
      unknownCommand: 'Comando desconocido «{command}».',
      tryHelp: 'Escribe !itsatrap help para ver los comandos.',
      noTokensSelected: 'No hay fichas seleccionadas.',
      recreate: {
        noCopy:
          'No se guardó ninguna copia de esa trampa. Solo se pueden volver a crear las trampas borradas después de saltar.',
        createFailed:
          'Roll20 no pudo volver a crear la ficha. Puede que su imagen sea del Marketplace.',
      },
    },
    activation: {
      delayed: '{trap} saltará en {seconds} segundo(s).',
      delayedBy: '{who} ha activado {trap}. Saltará en {seconds} segundo(s).',
      failed: {
        notFound: 'No hay ninguna trampa «{trap}».',
        notATrap: '«{trap}» no es una trampa.',
        loop: '{trap} ya está saltando, así que la cadena se detuvo ahí.',
        tooDeep: 'Demasiadas trampas en la cadena en {trap}, así que la cadena se detuvo ahí.',
        disabled: '{trap} está desactivada. Quita «Desactivada» en TrapMaker o rearma la trampa.',
      },
    },
    config: {
      badJson: 'No se pudieron leer los ajustes de la trampa en sus notas del GM cerca de: {near}',
      notObject: 'Las notas del GM de la trampa no contienen ajustes de trampa.',
      fixFirst:
        'Corrige primero los ajustes de la trampa: usa Recuperar, o vacía las notas del GM y vuelve a configurarla.',
      themeBroke: 'El tema {theme} dejó los ajustes ilegibles, así que se deshizo el cambio.',
      badFields: 'Estos ajustes tienen valores que no se pueden usar: {fields}',
      notSaved: 'No se pudo guardar {trap}: {fields}',
    },
    checks: {
      configFallback:
        'No se pueden leer las notas del GM ({detail}). Se usan los últimos ajustes que funcionaron.',
      configBroken:
        'No se pueden leer las notas del GM ({detail}) y no hay ajustes anteriores que usar.',
      badField: 'El ajuste «{field}» tiene un valor que no se puede usar.',
      noTriggerLines: 'La zona de activación está en líneas, pero no hay líneas elegidas.',
      triggerMissing: 'Una línea de activación ({id}) ya no existe.',
      triggerOtherPage: 'Una línea de activación ({id}) está en otra página.',
      noAreaShapes: 'El área de efecto está en formas, pero no hay formas elegidas.',
      areaMissing: 'Una forma de área ({id}) ya no existe.',
      areaOtherPage: 'Una forma de área ({id}) está en otra página.',
      areaNotFilled:
        'Una forma de área ({id}) no tiene relleno, así que solo su contorno atrapa fichas.',
      areaNotClosed:
        'Una forma de área ({id}) no está cerrada, así que solo su contorno atrapa fichas.',
      ignoreMissing: 'Una ficha ignorada ({id}) ya no existe.',
      tokenMissing: 'Una ficha elegida para acciones ({id}) ya no existe.',
      artMissing: 'Una ficha de imagen de revelación ({id}) ya no existe.',
      sceneryMissing: 'Una ficha de escenario ({id}) ya no existe.',
      chainMissing: 'Una trampa encadenada ({id}) ya no existe.',
      delayStops: 'La trampa tiene retardo, así que las fichas no se detienen al activarla.',
    },
    geometry: {
      notAPath:
        'Hay seleccionado: {type}. Selecciona líneas o formas dibujadas con las herramientas de dibujo.',
      otherPage: 'Un dibujo seleccionado ({id}) está en otra página.',
      noLines: 'Selecciona una o más líneas para usarlas como activador.',
      notFilled:
        'La forma {id} no tiene relleno. Dale un color de relleno para que atrape las fichas de su interior.',
      notClosed:
        'La forma {id} no está cerrada. Ciérrala para que atrape las fichas de su interior.',
      noShapes: 'Selecciona una o más formas rellenas para usarlas como área de efecto.',
    },
    problems: {
      notANumber: '«{value}» no es un número.',
      badChoice: '«{value}» no es una de las opciones.',
      badVector: '«{value}» no es un vector. Usa [x y] o [x,y] en casillas.',
      selectTokens: 'Selecciona primero las fichas y luego haz clic en el botón.',
      selectTraps: 'Selecciona primero las otras fichas de trampa y luego haz clic en el botón.',
      selectLocks:
        'Selecciona primero las puertas o ventanas cerradas con llave y luego haz clic en el botón.',
      whenNeedsTargets:
        'Solo las acciones sobre las víctimas pueden depender del resultado. Esta se ejecuta siempre.',
      unknownProperty: 'Ajuste de trampa desconocido «{prop}».',
      badDice: '«{value}» no es una expresión de dados que Roll20 pueda tirar.',
    },
    diagnostics: {
      actionFailed: '{trap}: la acción {action} falló: {error}',
      areaMissing: '{trap}: la forma de área {id} ya no existe.',
      triggerMissing: '{trap}: la línea de activación {id} ya no existe.',
      artMissing: '{trap}: la imagen de revelación {id} ya no existe.',
      commandFailed: 'El comando «{command}» falló: {error}',
      companionFailed: '{mod} falló: {error}',
      companionMissing: '{mod} no está instalado, así que se omitió esa parte de la trampa.',
      conditionNoApi:
        '{mod} está instalado pero aún no acepta condiciones de otros Mods, así que no se aplicó la condición.',
      configBroken:
        '{trap}: no se pueden leer los ajustes de la trampa ({detail}). Abre TrapMaker para corregirlos.',
      configFallback:
        '{trap}: no se pueden leer los ajustes de la trampa ({detail}). Se usaron los últimos ajustes que funcionaron.',
      delayedGone: 'Una trampa retardada ({id}) se borró antes de saltar.',
      error: 'Algo salió mal: {error}',
      fxFailed: 'No se pudo reproducir el efecto especial «{fx}»: {error}',
      indicatorFailed: 'No se pudo dibujar el círculo de trampa descubierta: {error}',
      listenerFailed: 'Un Mod que escuchaba «{event}» falló: {error}',
      loop: '{trap} ya está saltando, así que la cadena se detuvo ahí.',
      tooDeep: 'La cadena en {trap} tiene {depth} trampas de profundidad, así que se detuvo ahí.',
      marketplaceImage:
        '{name} usa una imagen del Marketplace, así que no se puede cambiar su cara.',
      noSide: '{name} no tiene la cara {side} (tiene {count}).',
      outcomeError: '{trap}: el tema informó de un error: {error}',
      sceneryMissing: '{trap}: la ficha de escenario {id} ya no existe.',
      soundMissing: 'No hay ninguna pista de la jukebox llamada «{sound}».',
      taskRefused:
        'TaskAutomation no inició la tarea «{task}» para {trap}. Comprueba que la tarea existe y que los Mods pueden iniciarla.',
      themeFailed: 'El tema de trampas {theme} falló: {error}',
    },
    state: {
      armed: 'Armada',
      disabled: 'Desactivada',
      revealed: 'Revelada',
      noticed: 'Descubierta',
      waiting: 'Esperando su retardo',
    },
    sections: {
      core: 'Trampa',
      trigger: 'Activador',
      activation: 'Al saltar',
      detection: 'Detección y revelación',
      actions: 'Acciones',
      scenery: 'Escenario',
      companions: 'Otros Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'Para usar líneas como activador, selecciona las líneas y elige «Líneas seleccionadas».',
      area: 'Para usar formas como área, selecciona formas rellenas y cerradas y elige «Formas seleccionadas».',
      tokensTarget:
        'Para el objetivo «fichas elegidas», selecciona las fichas antes de hacer clic en el botón.',
      scenery:
        'Selecciona las fichas de escenario y haz clic en Ocultar, Mostrar o Cara. El escenario cambia una vez por activación.',
    },
    props: {
      name: 'Nombre',
      type: 'Tipo',
      message: 'Mensaje',
      disabled: 'Desactivada',
      gmOnly: 'Solo GM',
      notes: 'Notas secretas',
      triggerPaths: 'Zona de activación',
      stopAt: 'Detener fichas',
      ignores: 'Fichas ignoradas',
      flying: 'Afecta a voladores',
      delay: 'Retardo',
      effectShape: 'Área de efecto',
      effectDistance: 'Radio de estallido',
      fx: 'Efectos especiales',
      sound: 'Sonido',
      triggers: 'Trampas encadenadas',
      destroyable: 'Borrar después',
      searchDist: 'Distancia de búsqueda',
      detectMessage: 'Mensaje al descubrirla',
      revealOpts: 'Revelar',
      revealArt: 'Imagen de revelación',
      tokenMod: 'TokenMod',
      api: 'Comandos de API',
      task: 'Tarea',
      condition: 'Condición',
      locks: 'Cerraduras enlazadas',
      areaOfEffect: 'Área de efecto (AoE)',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Nombre de la trampa',
      type: 'Tipo de trampa (trampa o peligro o enemigo oculto)',
      message: 'Mensaje que se muestra al saltar',
      disabled: '¿Desactivada?',
      gmOnly: '¿Mostrar solo al GM?',
      notes: 'Notas secretas para el GM',
      triggerPaths: 'Zona de activación',
      stopAt: 'Dónde se detienen las fichas',
      ignores: 'Fichas ignoradas',
      flying: '¿Afecta a fichas voladoras?',
      delay: 'Retardo en segundos (vacío para ninguno)',
      effectShape: 'Área de efecto',
      effectDistance: 'Radio de estallido',
      fxName: 'Nombre del efecto especial (vacío para ninguno)',
      fxOffset: 'Desplazamiento inicial del efecto [x y] en casillas (opcional)',
      fxDirection: 'Dirección del efecto [x y] en casillas (opcional)',
      sound: 'Pista de la jukebox',
      triggers: 'Trampas encadenadas',
      destroyable: '¿Borrar la trampa después de saltar?',
      searchDist: 'Distancia de búsqueda pasiva (vacío para sin límite)',
      detectMessage: 'Mensaje cuando un personaje la descubre',
      revealActivate: '¿Revelar al saltar?',
      revealDetect: '¿Revelar al descubrirla?',
      revealLayer: '¿Revelar en qué capa?',
      revealArt: 'Imagen mostrada al revelarla',
      tokenMod: 'Argumentos de TokenMod (vacío para ninguno)',
      target: 'Ejecutar sobre',
      when: 'Ejecutar cuando',
      api: 'Comandos de API (separados con ;;)',
      sceneryReset: '¿Deshacer al rearmar la trampa?',
      side: 'Número de cara',
      task: 'Tarea de TaskAutomation (vacío para ninguna)',
      conditionName: 'Condición (vacío para ninguna)',
      conditionRounds: 'Asaltos (vacío hasta que se quite)',
      locks: 'Cerraduras enlazadas',
      lockMargin: 'Salta cuando la apertura falla por al menos (0 para cualquier fallo)',
      aoeName: 'Área de efecto',
      aoeDirection: 'Dirección [x y] en casillas (opcional)',
      kaboomPower: 'Potencia de KABOOM',
      kaboomRadius: 'Radio de KABOOM',
      kaboomType: 'Tipo de KABOOM (opcional)',
      kaboomScatter: '¿Dispersar?',
      confirmReset: '¿Devolver todos los ajustes a su valor predeterminado?',
    },
    choices: {
      yes: 'Sí',
      no: 'No',
      selfRectangle: 'Esta ficha (rectángulo)',
      selfCircle: 'Esta ficha (círculo)',
      selectedLines: 'Líneas seleccionadas',
      none: 'Ninguno',
      selectedTokens: 'Fichas seleccionadas',
      selectedTraps: 'Trampas seleccionadas',
      selectedLocks: 'Puertas y ventanas seleccionadas',
      self: 'Esta ficha',
      burst: 'Estallido',
      selectedShapes: 'Formas seleccionadas',
    },
    values: {
      none: 'Ninguno',
      lines: '{count} línea(s)',
      selfRectangle: 'Esta ficha (rectángulo)',
      selfCircle: 'Esta ficha (círculo)',
      stop: {
        center: 'En el centro',
        edge: 'En el borde',
        none: 'No detener',
      },
      tokens: '{count} ficha(s)',
      seconds: '{n} s',
      area: {
        self: 'Esta ficha',
        burst: 'Estallido',
      },
      shapes: '{count} forma(s)',
      traps: '{count} trampa(s)',
      reveal: 'Al saltar: {activate} • Al descubrirla: {detect} • Capa: {layer}',
      artLinked: '{count} ficha(s) de imagen',
      noArt: 'La propia ficha de la trampa',
      rounds: '{n} asalto(s)',
      untilRemoved: 'Hasta que se quite',
      lock: 'falla por {margin}+',
    },
    layers: {
      map: 'Mapa',
      objects: 'Fichas',
    },
    targets: {
      victims: 'Cada víctima',
      once: 'Una vez',
      trigger: 'La ficha que la activó',
      trap: 'La ficha de la trampa',
      tokens: 'Fichas elegidas',
    },
    when: {
      always: 'Siempre',
      affected: 'Afectada',
      hit: 'Impacto',
      miss: 'Fallo',
      saveFailed: 'Falló la salvación',
      savePassed: 'Superó la salvación',
    },
    scenery: {
      hide: 'Ocultar {count} ficha(s)',
      reveal: 'Mostrar {count} ficha(s) en {layer}',
      side: 'Girar {count} ficha(s) a la cara {side}',
      resets: 'se deshace al rearmar',
    },
    buttons: {
      activate: 'Activar',
      rearm: 'Rearmar',
      resetDetection: 'Restablecer detección',
      refresh: 'Actualizar',
      menu: 'Menú',
      restoreSettings: 'Recuperar los últimos ajustes buenos',
      remove: 'Quitar',
      sceneryHide: 'Ocultar',
      sceneryReveal: 'Mostrar',
      scenerySide: 'Cara',
      trapMaker: 'TrapMaker',
      traps: 'Trampas',
      checkPage: 'Revisar página',
      pending: 'Retardadas',
      settings: 'Ajustes',
      help: 'Ayuda',
      edit: 'Editar',
      fire: 'Hacer saltar ya',
      drop: 'Descartar',
      change: 'Cambiar',
      resetSettings: 'Restablecer ajustes',
      recreate: 'Volver a crear',
      rearmAll: 'Rearmar y restablecer detección',
      rebuild: 'Regenerar documentos',
    },
    menu: {
      page: 'Esta página',
      traps: 'Trampas',
      armed: 'Armadas',
      noticed: 'Descubiertas',
      pending: 'Retardadas',
      theme: 'Tema',
      companions: 'Otros Mods',
      hint: 'Selecciona una ficha y haz clic en {macro} para configurar una trampa.',
      noTraps: 'Todavía no hay trampas en esta página.',
      checked: 'Revisada(s) {traps} trampa(s): {problems} problema(s).',
      noPending: 'No hay trampas retardadas esperando.',
      overdue: 'Atrasada (el sandbox se reinició)',
    },
    settings: {
      language: 'Idioma',
      announcer: 'Nombre del anunciador',
      indicator: 'Marcador de trampa descubierta',
      indicatorColour: 'Color del marcador (#rrggbb)',
      maxChainDepth: 'Cadena de trampas más larga',
      outcomeTimeout: 'Segundos de espera para el resultado del tema',
      diagnostics: 'Avisos de problemas',
      restartDelayed: 'Trampas retardadas tras un reinicio',
    },
    settingValues: {
      indicator: {
        circle: 'Círculo y ping',
        ping: 'Solo ping',
        none: 'Ninguno',
      },
      diagnostics: {
        gm: 'Susurrar al GM',
        off: 'Solo registrar',
      },
      restartDelayed: {
        ask: 'Preguntar al GM',
        activate: 'Hacerlas saltar',
        drop: 'Descartarlas',
      },
    },
    help: {
      menu: 'Mostrar el menú.',
      trapmaker: 'Abrir TrapMaker en la ficha seleccionada y convertirla en trampa si no lo es.',
      traps: 'Listar las trampas de esta página.',
      check: 'Revisar cada trampa de esta página en busca de líneas, formas y fichas que falten.',
      activate:
        'Hacer saltar una trampa ahora (--now omite su retardo, --force hace saltar una trampa desactivada).',
      rearm:
        'Rearmar una trampa: ocultar lo que reveló y volver a activarla (--detection también restablece la detección, --no-scenery deja el escenario como está).',
      reset:
        'Restablecer la detección para que los personajes puedan volver a descubrir la trampa.',
      recreate: 'Volver a crear una trampa que se borró después de saltar.',
      pending: 'Listar las trampas retardadas que siguen esperando.',
      settings: 'Mostrar los ajustes.',
      setSetting: 'Cambiar un ajuste.',
      lang: 'Cambiar el idioma.',
      journal: 'Regenerar los documentos de Ayuda y Command Deck.',
      help: 'Mostrar estos comandos.',
      more: 'El documento «{help}» explica cada ajuste de trampa.',
    },
    deck: {
      menuTitle: 'Menú',
      menuDesc: 'Menú, lista de trampas, revisión de página, trampas retardadas, ajustes y ayuda.',
      selectedTitle: 'Trampa seleccionada',
      selectedDesc: 'Selecciona primero una ficha de trampa.',
      toolsTitle: 'Herramientas',
      toolsDesc: 'Regenera estos documentos después de cambiar el idioma.',
      footer: 'La macro {macro} abre TrapMaker. Guía completa: «{help}».',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Trampas ocultas, activadores y detección pasiva',
      footer: 'Botones: «{deck}»',
      overview: {
        heading: 'Descripción general',
        body: "It's a Trap! oculta trampas, puertas secretas y otras sorpresas en la capa del GM. Cuando una ficha pasa por el activador de una trampa, la trampa salta: detiene la ficha, muestra un mensaje, reproduce sonidos y efectos, cambia el escenario y pasa cada víctima al tema de trampas para ataques, salvaciones y daño. Mientras las fichas se mueven, el tema también permite que los personajes descubran trampas de forma pasiva. Selecciona una ficha y haz clic en la macro {macro} para configurar una.",
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Pon una ficha en el mapa donde está la trampa.',
          'Selecciónala y haz clic en la macro TrapMaker. Pasa a la capa del GM y recibe el marcador de telaraña.',
          'En TrapMaker, define el mensaje, la zona de activación y lo que ocurre al saltar.',
          'Mueve una ficha por encima para probarla, o haz clic en Activar.',
          'Haz clic en Rearmar para dejarlo todo como estaba y volver a probar.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker es la tarjeta de ajustes de la trampa. El botón de cada fila pide el nuevo valor.',
          'Los botones llevan el ID de la trampa, así que dos GM pueden editar dos trampas a la vez.',
          'Cada cambio se comprueba antes de guardarlo. Un cambio que falla deja los ajustes anteriores y explica por qué.',
          'Si las notas del GM están dañadas, TrapMaker lo indica y ofrece recuperar los últimos ajustes que funcionaron.',
          'No edites a mano las notas del GM de una trampa: contienen sus ajustes.',
        ],
      },
      triggers: {
        heading: 'Activadores',
        points: [
          'Esta ficha (rectángulo o círculo): el área de la propia ficha de la trampa es el activador.',
          'Líneas seleccionadas: selecciona una o más líneas dibujadas en la misma página y elige Líneas seleccionadas. Una ficha que cruce cualquiera de ellas hace saltar la trampa.',
          'Ninguno: la trampa nunca salta por movimiento. Úsalo para puertas secretas que solo se descubren.',
          'Detener fichas: en el centro de la trampa, en el borde del activador o nunca. Una trampa con retardo nunca detiene fichas.',
          'Las fichas voladoras (el marcador fluffy-wing) se ignoran salvo que Afecta a voladores esté activado.',
          'Retardo: la trampa salta tras los segundos indicados. Está desactivada mientras espera, y la espera sobrevive a un reinicio del sandbox.',
        ],
      },
      activation: {
        heading: 'Al saltar',
        points: [
          'Área de efecto: esta ficha, un estallido del radio indicado o formas seleccionadas. Las formas deben estar rellenas y cerradas para atrapar las fichas de su interior.',
          'Sonido, efectos especiales, área de efecto (AoE), KABOOM, revelaciones, escenario, trampas encadenadas y comandos de una sola vez se ejecutan una vez por activación, sin importar cuántas fichas queden atrapadas.',
          'Cada ficha atrapada pasa al tema, que tira sus ataques o salvaciones y muestra el resultado.',
          'Solo GM: el mensaje y los resultados van solo al GM, y se omiten los efectos visibles.',
          'Borrar después: la ficha de la trampa se borra una vez que ha saltado. Rearmar ofrece volver a crearla.',
        ],
      },
      targets: {
        heading: 'Acciones y objetivos',
        points: [
          'TokenMod y los comandos de API tienen cada uno un objetivo: cada víctima, una vez, la ficha que la activó, la ficha de la trampa o fichas elegidas.',
          'Los comandos sobre cada víctima pueden esperar al resultado: siempre, afectada, impacto, fallo, falló la salvación o superó la salvación.',
          'Separa varios comandos de API con ;; y usa las palabras clave de abajo para los ID.',
        ],
      },
      scenery: {
        heading: 'Escenario',
        points: [
          'Las acciones de escenario cambian otras fichas cuando la trampa salta: las ocultan, las muestran en la capa de mapa o de fichas, o las giran a otra cara.',
          'Un puente de cuerda, por ejemplo, gira a su cara rota. El escenario cambia una vez, no una vez por víctima.',
          'Marca una acción como «se deshace al rearmar» para devolver la ficha cuando se rearme la trampa.',
          'Las fichas con imágenes del Marketplace no pueden cambiar de cara. Sube antes las imágenes a tu biblioteca.',
        ],
      },
      detection: {
        heading: 'Detección y revelación',
        points: [
          'Mientras las fichas se mueven, el tema tira búsquedas pasivas de las trampas que pueden ver dentro de la distancia de búsqueda. Los muros bloquean la visión.',
          'Una trampa descubierta recibe un círculo y un ping, y se muestran sus líneas de activación y formas.',
          'Revelar mueve la trampa (o su imagen) a una capa visible cuando salta o se descubre.',
          'Con imagen de revelación, se muestra la imagen y la ficha de la trampa sigue oculta y armada.',
          'Restablecer detección quita el círculo, oculta lo que mostró la detección y permite que los personajes vuelvan a descubrir la trampa.',
        ],
      },
      rearm: {
        heading: 'Rearmar',
        points: [
          'Rearmar vuelve a ocultar lo que la trampa reveló al saltar y la devuelve a la capa del GM.',
          'Vuelve a activar una trampa que el Mod desactivó durante su retardo. Una trampa que desactivaste tú sigue desactivada.',
          'Las acciones de escenario marcadas «se deshace al rearmar» devuelven sus fichas.',
          'Rearmar y restablecer detección hace ambas cosas a la vez.',
        ],
      },
      chains: {
        heading: 'Trampas encadenadas',
        points: [
          'Las trampas encadenadas saltan cuando salta esta trampa.',
          'Una trampa que ya está saltando en la cadena se omite, así que los bucles no pueden ser infinitos.',
          'El ajuste Cadena de trampas más larga detiene las cadenas muy largas.',
        ],
      },
      companions: {
        heading: 'Otros Mods',
        points: [
          'TokenMod: cambia las fichas a las que apunta la trampa (marcadores, barras, luz).',
          'TaskAutomation: inicia una tarea una vez por activación. La tarea debe ejecutarse como servicio del GM. Se le pasan la trampa, el activador y las fichas afectadas.',
          'Condition Tracker 1.3.0 o posterior: añade una condición a cada ficha afectada.',
          'Locksmith: enlaza una trampa con una puerta o ventana cerrada con llave. Un intento de apertura que falla por al menos el margen la hace saltar.',
          'ScriptCards: llama a un script con la acción de comandos de API y pasa los ID con las palabras clave.',
          'Combat Encounter Director 1.0.4 o posterior: revela, oculta o refuerza las fichas elegidas con un comando de API como !ced reveal --ids TARGET_ID.',
          'Areas of Effect y KABOOM: se muestran si están instalados.',
        ],
      },
      themes: {
        heading: 'Temas de trampas',
        points: [
          'Un tema de trampas añade un sistema de juego: ataques, salvaciones, daño y búsquedas pasivas.',
          'Instala el tema de tu sistema. Sin ninguno, el tema predeterminado solo muestra el mensaje.',
          'Los ajustes del tema aparecen en TrapMaker bajo Tema.',
          "Los temas escritos para It's a Trap! 3 siguen funcionando.",
        ],
      },
      keywords: {
        heading: 'Palabras clave de comandos',
        intro:
          'Los comandos de API pueden usar estas palabras clave. Se sustituyen antes de enviar el comando.',
        colKeyword: 'Palabra clave',
        colDesc: 'Se sustituye por',
        rows: {
          TRAP_ID: 'El ID de la ficha de la trampa.',
          VICTIM_ID: 'El ID de la ficha de la víctima.',
          VICTIM_CHAR_ID: 'El ID del personaje de la víctima.',
          VICTIM_CHAR_NAME: 'El nombre del personaje de la víctima.',
          TARGET_ID:
            'El ID de la ficha objetivo (la víctima, la ficha que la activó, la trampa o una ficha elegida).',
          TRIGGER_ID: 'El ID de la ficha que hizo saltar la trampa.',
          ACTIVATION_ID: 'El ID de esta activación.',
          AFFECTED_IDS: 'Los ID de todas las fichas afectadas, separados por comas.',
          PAGE_ID: 'El ID de la página de la trampa.',
        },
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Solo los GM pueden usar estos comandos. Una trampa se puede indicar por el ID de su ficha o por su nombre.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        intro: 'Cámbialos en la tarjeta de ajustes (!itsatrap settings).',
        colKey: 'Ajuste',
        colDesc: 'Qué hace',
        rows: {
          language: 'Idioma de las tarjetas del chat y de los documentos.',
          announcer: 'Nombre que aparece en los mensajes de trampas del chat.',
          indicator:
            'Cómo se marca una trampa descubierta: con un círculo y ping, solo con ping o de ninguna forma.',
          indicatorColour: 'Color del círculo de trampa descubierta.',
          maxChainDepth: 'Máximo de trampas que una cadena puede hacer saltar seguidas.',
          outcomeTimeout:
            'Segundos de espera para el resultado de un tema antes de ejecutar las acciones que dependen de él.',
          diagnostics: 'Si los problemas se susurran al GM o solo se registran.',
          restartDelayed:
            'Qué pasa con las trampas retardadas que debían saltar mientras el sandbox estaba caído.',
        },
      },
      api: {
        heading: 'Para autores de Mods',
        intro: 'Otros Mods pueden usar estas funciones del objeto ItsATrap.',
        colFunction: 'Función',
        colDesc: 'Qué hace',
        rows: {
          activate:
            'Hace saltar una trampa. Opciones: source, triggerToken, force, immediate, origin. Devuelve el ID de activación.',
          on: 'Escucha los eventos «activated» u «outcome». Devuelve una función que deja de escuchar.',
          rearm: 'Rearma una trampa. Opciones: scenery, detection.',
          resetDetection: 'Permite que los personajes vuelvan a descubrir la trampa.',
          lockPickFailed:
            'Informa de un intento de apertura fallido ({lockId, tokenId, total, dc}). Hace saltar las trampas enlazadas.',
          getTrapsOnPage: 'Devuelve las trampas armadas de una página.',
          registerTheme: 'Registra un tema de trampas.',
        },
        events: [
          'activated: se envía una vez por activación, con el ID de activación, la trampa, la página, el origen, la ficha que la activó y las fichas afectadas.',
          'outcome: se envía para cada objetivo cuando el tema informa de un resultado: hit, miss, saveFailed, savePassed, affected, unavailable o error, con el daño y sus tipos.',
          'Los Mods también pueden enviar !itsatrap activate, rearm y reset.',
        ],
      },
      upgrading: {
        heading: 'Actualizar desde 3.x',
        points: [
          'Las trampas conservan sus ajustes: siguen en las notas del GM, y los marcadores cobweb, interdiction, fluffy-wing y bleeding-eye significan lo mismo que antes.',
          'El sonido, los efectos, TokenMod, los comandos de API y las trampas encadenadas ahora se ejecutan una vez por activación, no una vez por víctima. Los comandos de API que usaban VICTIM_ID siguen ejecutándose para cada víctima.',
          'La macro TrapMaker ahora envía !itsatrap trapmaker. Las macros y botones antiguos siguen funcionando.',
          'Los temas de trampas para 3.x siguen funcionando.',
        ],
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'ERROR: invalid TrapEffect JSON: las notas del GM se cambiaron a mano o con otro Mod. Abre TrapMaker y haz clic en Recuperar, o vuelve a configurar la trampa.',
          'No pasa nada cuando una ficha se mueve: comprueba que la trampa está en la capa del GM, tiene el marcador de telaraña y no está desactivada, y que Token Collisions, Path Math y Vector Math están instalados.',
          'Se rechazan las líneas o formas seleccionadas: deben ser dibujos en la misma página, y las formas deben estar rellenas y cerradas.',
          'Usa !itsatrap check para listar los problemas de la página.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Cambia el idioma con !itsatrap lang seguido de un código de esta tabla.',
        colLanguage: 'Idioma',
        colNative: 'Nombre nativo',
        colCode: 'Código',
      },
      credits: {
        heading: 'Créditos',
        original: 'Escrito por',
        jumpgate: 'Compatibilidad con Jumpgate por',
        maintainer: 'Versión 4 por',
        support: 'Informa de problemas en los foros de Roll20 o en GitHub.',
      },
    },
  };

  var localeSv = {
    titles: {
      ready: "It's a Trap! är redo.",
      menu: "It's a Trap!",
      traps: 'Fällor på den här sidan',
      check: 'Fällkontroll',
      pending: 'Fördröjda fällor',
      settings: "Inställningar för It's a Trap!",
      help: "Kommandon för It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Gillra om',
    },
    messages: {
      readyHint:
        'Markera en token och klicka på makrot {macro} (eller skriv !itsatrap trapmaker) för att göra den till en fälla. Skriv !itsatrap för menyn.',
      upgraded:
        'Uppdaterad till {version}. Dina fällor behåller sina inställningar. Nytt: gillra om, återställ upptäckt, kulissåtgärder, mål för TokenMod och API-kommandon samt kontroller av utlösarlinjer och former.',
      missingDependencies:
        "It's a Trap! behöver dessa Mods, som inte är installerade: {mods}. Installera dem från Mod-biblioteket.",
      madeTrap:
        'Den här token är nu en fälla. Den har flyttats till SL-lagret och fått spindelnätsmarkören.',
      notSaved: 'Inte sparad.',
      savedWithWarnings: 'Sparad, men kontrollera detta:',
      rearmed:
        '{trap} är gillrad igen. Återställde {moved} avslöjade objekt och {scenery} kulisstoken.',
      rearmEnabled:
        'Fällan stängdes av medan den väntade på sin fördröjning. Den är påslagen igen.',
      detectionReset: '{trap} kan upptäckas igen.',
      stillDisabled:
        'Fällan är fortfarande avstängd. Slå av Avstängd i TrapMaker för att gillra den.',
      trapDeleted:
        'Den här fällan raderades efter att den utlöstes. Skapa den igen från kopian som sparades när den raderades.',
      recreated:
        '{trap} har skapats igen. Kedjade fällor och länkar som pekade på den gamla token behöver ställas in på nytt.',
      settingChanged: '{setting} är nu {value}.',
      settingsReset: 'Inställningarna är återställda till standard.',
      journalRebuilt: 'Handouterna ”{help}” och ”{deck}” har byggts om.',
    },
    errors: {
      gmOnly: 'Bara en SL kan använda det här kommandot.',
      selectToken: 'Markera en token först.',
      trapNotFound: 'Det finns ingen fälla ”{trap}” på den här sidan.',
      nothingToRestore: 'Det finns inga tidigare inställningar att återställa.',
      noPending: 'Den fördröjda fällan har redan utlösts eller släppts.',
      badSetting: '”{value}” är inte ett giltigt värde för {setting}.',
      unknownCommand: 'Okänt kommando ”{command}”.',
      tryHelp: 'Skriv !itsatrap help för kommandona.',
      noTokensSelected: 'Inga tokens är markerade.',
      recreate: {
        noCopy:
          'Ingen kopia av fällan sparades. Bara fällor som raderats efter att de utlösts kan skapas igen.',
        createFailed: 'Roll20 kunde inte skapa token igen. Bilden kan komma från marketplace.',
      },
    },
    activation: {
      delayed: '{trap} utlöses om {seconds} sekund(er).',
      delayedBy: '{who} satte igång {trap}. Den utlöses om {seconds} sekund(er).',
      failed: {
        notFound: 'Det finns ingen fälla ”{trap}”.',
        notATrap: '”{trap}” är inte en fälla.',
        loop: '{trap} håller redan på att utlösas, så kedjan stoppades där.',
        tooDeep: 'För många fällor i kedjan vid {trap}, så kedjan stoppades där.',
        disabled: '{trap} är avstängd. Slå av Avstängd i TrapMaker eller gillra om den.',
      },
    },
    config: {
      badJson: 'Fällans inställningar i SL-anteckningarna kunde inte läsas nära: {near}',
      notObject: 'Fällans SL-anteckningar innehåller inga fällinställningar.',
      fixFirst:
        'Rätta fällans inställningar först: använd Återställ, eller töm SL-anteckningarna och ställ in den igen.',
      themeBroke: 'Temat {theme} gjorde inställningarna oläsbara, så ändringen ångrades.',
      badFields: 'De här inställningarna har värden som inte kan användas: {fields}',
      notSaved: 'Kunde inte spara {trap}: {fields}',
    },
    checks: {
      configFallback:
        'SL-anteckningarna kan inte läsas ({detail}). De senaste inställningarna som fungerade används.',
      configBroken:
        'SL-anteckningarna kan inte läsas ({detail}) och det finns inga tidigare inställningar att använda.',
      badField: 'Inställningen ”{field}” har ett värde som inte kan användas.',
      noTriggerLines: 'Utlösarområdet är inställt på linjer, men inga linjer är valda.',
      triggerMissing: 'En utlösarlinje ({id}) finns inte längre.',
      triggerOtherPage: 'En utlösarlinje ({id}) ligger på en annan sida.',
      noAreaShapes: 'Verkansområdet är inställt på former, men inga former är valda.',
      areaMissing: 'En verkansform ({id}) finns inte längre.',
      areaOtherPage: 'En verkansform ({id}) ligger på en annan sida.',
      areaNotFilled: 'En verkansform ({id}) saknar fyllning, så bara dess kontur fångar tokens.',
      areaNotClosed: 'En verkansform ({id}) är inte sluten, så bara dess kontur fångar tokens.',
      ignoreMissing: 'En ignorerad token ({id}) finns inte längre.',
      tokenMissing: 'En token som valts för åtgärder ({id}) finns inte längre.',
      artMissing: 'En token med avslöjandebild ({id}) finns inte längre.',
      sceneryMissing: 'En kulisstoken ({id}) finns inte längre.',
      chainMissing: 'En kedjad fälla ({id}) finns inte längre.',
      delayStops: 'Fällan har en fördröjning, så tokens stoppas inte när de utlöser den.',
    },
    geometry: {
      notAPath:
        'Ett objekt av typen {type} är markerat. Markera linjer eller former ritade med ritverktygen.',
      otherPage: 'En markerad ritning ({id}) ligger på en annan sida.',
      noLines: 'Markera en eller flera linjer att använda som utlösare.',
      notFilled: 'Formen {id} saknar fyllning. Ge den en fyllnadsfärg så att tokens i den fångas.',
      notClosed: 'Formen {id} är inte sluten. Stäng den så att tokens i den fångas.',
      noShapes: 'Markera en eller flera fyllda former att använda som verkansområde.',
    },
    problems: {
      notANumber: '”{value}” är inte ett tal.',
      badChoice: '”{value}” är inte ett av alternativen.',
      badVector: '”{value}” är inte en vektor. Använd [x y] eller [x,y] i rutor.',
      selectTokens: 'Markera först dina tokens och klicka sedan på knappen.',
      selectTraps: 'Markera först de andra fällornas tokens och klicka sedan på knappen.',
      selectLocks: 'Markera först de låsta dörrarna eller fönstren och klicka sedan på knappen.',
      whenNeedsTargets: 'Bara åtgärder på offren kan bero på resultatet. Den här körs varje gång.',
      unknownProperty: 'Okänd fällinställning ”{prop}”.',
      badDice: '”{value}” är inte ett tärningsuttryck som Roll20 kan slå.',
    },
    diagnostics: {
      actionFailed: '{trap}: åtgärden {action} misslyckades: {error}',
      areaMissing: '{trap}: verkansformen {id} finns inte längre.',
      triggerMissing: '{trap}: utlösarlinjen {id} finns inte längre.',
      artMissing: '{trap}: avslöjandebilden {id} finns inte längre.',
      commandFailed: 'Kommandot ”{command}” misslyckades: {error}',
      companionFailed: '{mod} misslyckades: {error}',
      companionMissing: '{mod} är inte installerat, så den delen av fällan hoppades över.',
      conditionNoApi:
        '{mod} är installerat men kan ännu inte ta emot tillstånd från andra Mods, så tillståndet lades inte på.',
      configBroken:
        '{trap}: fällans inställningar kan inte läsas ({detail}). Öppna TrapMaker för att rätta dem.',
      configFallback:
        '{trap}: fällans inställningar kan inte läsas ({detail}). De senaste inställningarna som fungerade användes.',
      delayedGone: 'En fördröjd fälla ({id}) raderades innan den utlöstes.',
      error: 'Något gick fel: {error}',
      fxFailed: 'Specialeffekten ”{fx}” kunde inte spelas upp: {error}',
      indicatorFailed: 'Kunde inte rita cirkeln för upptäckt fälla: {error}',
      listenerFailed: 'En Mod som lyssnar efter ”{event}” misslyckades: {error}',
      loop: '{trap} håller redan på att utlösas, så kedjan stoppades där.',
      tooDeep: 'Kedjan vid {trap} är {depth} fällor djup, så den stoppades där.',
      marketplaceImage: '{name} använder en bild från marketplace, så dess sida kan inte ändras.',
      noSide: '{name} har ingen sida {side} (den har {count}).',
      outcomeError: '{trap}: temat rapporterade ett fel: {error}',
      sceneryMissing: '{trap}: kulisstoken {id} finns inte längre.',
      soundMissing: 'Det finns inget jukeboxspår som heter ”{sound}”.',
      taskRefused:
        'TaskAutomation startade inte uppgiften ”{task}” för {trap}. Kontrollera att uppgiften finns och får startas av Mods.',
      themeFailed: 'Fälltemat {theme} misslyckades: {error}',
    },
    state: {
      armed: 'Gillrad',
      disabled: 'Avstängd',
      revealed: 'Avslöjad',
      noticed: 'Upptäckt',
      waiting: 'Väntar på fördröjningen',
    },
    sections: {
      core: 'Fälla',
      trigger: 'Utlösare',
      activation: 'När den utlöses',
      detection: 'Upptäckt och avslöjande',
      actions: 'Åtgärder',
      scenery: 'Kulisser',
      companions: 'Andra Mods',
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'Om du vill använda linjer som utlösare markerar du linjerna och väljer sedan ”Markerade linjer”.',
      area: 'Om du vill använda former som område markerar du fyllda, slutna former och väljer sedan ”Markerade former”.',
      tokensTarget: 'För målet ”Valda tokens” markerar du dina tokens innan du klickar på knappen.',
      scenery:
        'Markera kulisstokens och klicka sedan på Dölj, Visa eller Sida. Kulisserna ändras en gång per utlösning.',
    },
    props: {
      name: 'Namn',
      type: 'Typ',
      message: 'Meddelande',
      disabled: 'Avstängd',
      gmOnly: 'Bara SL',
      notes: 'Hemliga anteckningar',
      triggerPaths: 'Utlösarområde',
      stopAt: 'Stoppa tokens',
      ignores: 'Ignorerade tokens',
      flying: 'Påverkar flygande',
      delay: 'Fördröjning',
      effectShape: 'Verkansområde',
      effectDistance: 'Explosionsradie',
      fx: 'Specialeffekt',
      sound: 'Ljud',
      triggers: 'Kedjade fällor',
      destroyable: 'Radera efteråt',
      searchDist: 'Sökavstånd',
      detectMessage: 'Meddelande vid upptäckt',
      revealOpts: 'Avslöja',
      revealArt: 'Avslöjandebild',
      tokenMod: 'TokenMod',
      api: 'API-kommandon',
      task: 'Uppgift',
      condition: 'Tillstånd',
      locks: 'Länkade lås',
      areaOfEffect: 'Effektområde',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Fällans namn',
      type: 'Fälltyp (fälla eller fara eller dold fiende)',
      message: 'Meddelande som visas när den utlöses',
      disabled: 'Avstängd?',
      gmOnly: 'Visa bara för SL?',
      notes: 'Hemliga anteckningar för SL',
      triggerPaths: 'Utlösarområde',
      stopAt: 'Var tokens stannar',
      ignores: 'Ignorerade tokens',
      flying: 'Påverkar flygande tokens?',
      delay: 'Fördröjning i sekunder (tomt för ingen)',
      effectShape: 'Verkansområde',
      effectDistance: 'Explosionsradie',
      fxName: 'Specialeffektens namn (tomt för ingen)',
      fxOffset: 'Effektens startförskjutning [x y] i rutor (valfritt)',
      fxDirection: 'Effektens riktning [x y] i rutor (valfritt)',
      sound: 'Jukeboxspår',
      triggers: 'Kedjade fällor',
      destroyable: 'Radera fällan efter att den utlösts?',
      searchDist: 'Passivt sökavstånd (tomt för ingen gräns)',
      detectMessage: 'Meddelande när en rollperson upptäcker den',
      revealActivate: 'Avslöja när den utlöses?',
      revealDetect: 'Avslöja när den upptäcks?',
      revealLayer: 'Avslöja på vilket lager?',
      revealArt: 'Bild som visas vid avslöjande',
      tokenMod: 'TokenMod-argument (tomt för inga)',
      target: 'Kör på',
      when: 'Kör när',
      api: 'API-kommandon (separera med ;;)',
      sceneryReset: 'Ångra när fällan gillras om?',
      side: 'Sidnummer',
      task: 'TaskAutomation-uppgift (tomt för ingen)',
      conditionName: 'Tillstånd (tomt för inget)',
      conditionRounds: 'Rundor (tomt tills det tas bort)',
      locks: 'Länkade lås',
      lockMargin: 'Utlöses när dyrkningen misslyckas med minst (0 för alla misslyckanden)',
      aoeName: 'Effektområde',
      aoeDirection: 'Riktning [x y] i rutor (valfritt)',
      kaboomPower: 'KABOOM-styrka',
      kaboomRadius: 'KABOOM-radie',
      kaboomType: 'KABOOM-typ (valfritt)',
      kaboomScatter: 'Sprid?',
      confirmReset: 'Återställa alla inställningar till standard?',
    },
    choices: {
      yes: 'Ja',
      no: 'Nej',
      selfRectangle: 'Den här token (rektangel)',
      selfCircle: 'Den här token (cirkel)',
      selectedLines: 'Markerade linjer',
      none: 'Ingen',
      selectedTokens: 'Markerade tokens',
      selectedTraps: 'Markerade fällor',
      selectedLocks: 'Markerade dörrar och fönster',
      self: 'Den här token',
      burst: 'Explosion',
      selectedShapes: 'Markerade former',
    },
    values: {
      none: 'Ingen',
      lines: '{count} linje(r)',
      selfRectangle: 'Den här token (rektangel)',
      selfCircle: 'Den här token (cirkel)',
      stop: {
        center: 'I mitten',
        edge: 'Vid kanten',
        none: 'Stoppa inte',
      },
      tokens: '{count} token(s)',
      seconds: '{n} s',
      area: {
        self: 'Den här token',
        burst: 'Explosion',
      },
      shapes: '{count} form(er)',
      traps: '{count} fälla/fällor',
      reveal: 'När den utlöses: {activate} • När den upptäcks: {detect} • Lager: {layer}',
      artLinked: '{count} bildtoken(s)',
      noArt: 'Själva fälltoken',
      rounds: '{n} rund(or)',
      untilRemoved: 'Tills det tas bort',
      lock: 'misslyckas med {margin}+',
    },
    layers: {
      map: 'Karta',
      objects: 'Tokens',
    },
    targets: {
      victims: 'Varje offer',
      once: 'En gång',
      trigger: 'Token som utlöste den',
      trap: 'Fälltoken',
      tokens: 'Valda tokens',
    },
    when: {
      always: 'Alltid',
      affected: 'Påverkad',
      hit: 'Träff',
      miss: 'Miss',
      saveFailed: 'Misslyckades med räddningsslaget',
      savePassed: 'Klarade räddningsslaget',
    },
    scenery: {
      hide: 'Dölj {count} token(s)',
      reveal: 'Visa {count} token(s) på {layer}',
      side: 'Vänd {count} token(s) till sida {side}',
      resets: 'ångras vid omgillring',
    },
    buttons: {
      activate: 'Utlös',
      rearm: 'Gillra om',
      resetDetection: 'Återställ upptäckt',
      refresh: 'Uppdatera',
      menu: 'Meny',
      restoreSettings: 'Återställ senaste fungerande inställningar',
      remove: 'Ta bort',
      sceneryHide: 'Dölj',
      sceneryReveal: 'Visa',
      scenerySide: 'Sida',
      trapMaker: 'TrapMaker',
      traps: 'Fällor',
      checkPage: 'Kontrollera sidan',
      pending: 'Fördröjda',
      settings: 'Inställningar',
      help: 'Hjälp',
      edit: 'Redigera',
      fire: 'Utlös nu',
      drop: 'Släpp',
      change: 'Ändra',
      resetSettings: 'Återställ inställningar',
      recreate: 'Skapa igen',
      rearmAll: 'Gillra om och återställ upptäckt',
      rebuild: 'Bygg om handouts',
    },
    menu: {
      page: 'Den här sidan',
      traps: 'Fällor',
      armed: 'Gillrade',
      noticed: 'Upptäckta',
      pending: 'Fördröjda',
      theme: 'Tema',
      companions: 'Andra Mods',
      hint: 'Markera en token och klicka på {macro} för att ställa in en fälla.',
      noTraps: 'Inga fällor på den här sidan ännu.',
      checked: 'Kontrollerade {traps} fälla/fällor: {problems} problem.',
      noPending: 'Inga fördröjda fällor väntar.',
      overdue: 'Försenad (sandlådan startades om)',
    },
    settings: {
      language: 'Språk',
      announcer: 'Utroparens namn',
      indicator: 'Markör för upptäckt fälla',
      indicatorColour: 'Markörfärg (#rrggbb)',
      maxChainDepth: 'Längsta fällkedja',
      outcomeTimeout: 'Sekunder att vänta på temats resultat',
      diagnostics: 'Problemvarningar',
      restartDelayed: 'Fördröjda fällor efter omstart',
    },
    settingValues: {
      indicator: {
        circle: 'Cirkel och ping',
        ping: 'Bara ping',
        none: 'Ingen',
      },
      diagnostics: {
        gm: 'Viska till SL',
        off: 'Bara logga',
      },
      restartDelayed: {
        ask: 'Fråga SL',
        activate: 'Utlös dem',
        drop: 'Släpp dem',
      },
    },
    help: {
      menu: 'Visa menyn.',
      trapmaker:
        'Öppna TrapMaker för den markerade token och gör den till en fälla om den inte redan är det.',
      traps: 'Lista fällorna på den här sidan.',
      check: 'Kontrollera alla fällor på den här sidan efter saknade linjer, former och tokens.',
      activate:
        'Utlös en fälla nu (--now hoppar över fördröjningen, --force utlöser en avstängd fälla).',
      rearm:
        'Gillra om en fälla: dölj det den avslöjade och slå på den igen (--detection återställer även upptäckten, --no-scenery lämnar kulisserna som de är).',
      reset: 'Återställ upptäckten så att rollpersonerna kan upptäcka fällan igen.',
      recreate: 'Skapa igen en fälla som raderades efter att den utlöstes.',
      pending: 'Lista fördröjda fällor som fortfarande väntar.',
      settings: 'Visa inställningarna.',
      setSetting: 'Ändra en inställning.',
      lang: 'Byt språk.',
      journal: 'Bygg om handouterna Hjälp och Kommandodäck.',
      help: 'Visa de här kommandona.',
      more: 'Handouten ”{help}” förklarar varje fällinställning.',
    },
    deck: {
      menuTitle: 'Meny',
      menuDesc: 'Meny, fällista, sidkontroll, fördröjda fällor, inställningar och hjälp.',
      selectedTitle: 'Markerad fälla',
      selectedDesc: 'Markera en fälltoken först.',
      toolsTitle: 'Verktyg',
      toolsDesc: 'Bygg om de här handouterna efter att du bytt språk.',
      footer: 'Makrot {macro} öppnar TrapMaker. Fullständig guide: ”{help}”.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Dolda fällor, utlösare och passiv upptäckt',
      footer: 'Knappar: ”{deck}”',
      overview: {
        heading: 'Översikt',
        body: "It's a Trap! gömmer fällor, lönndörrar och andra överraskningar på SL-lagret. När en token rör sig genom en fällas utlösare utlöses fällan: den stoppar token, visar ett meddelande, spelar ljud och effekter, ändrar kulisser och lämnar över varje offer till fälltemat för attacker, räddningsslag och skada. När tokens rör sig låter temat också rollpersonerna upptäcka fällor passivt. Markera en token och klicka på makrot {macro} för att ställa in en.",
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Lägg en token på kartan där fällan finns.',
          'Markera den och klicka på makrot TrapMaker. Den flyttas till SL-lagret och får spindelnätsmarkören.',
          'Ställ in meddelandet, utlösarområdet och vad som händer när den utlöses i TrapMaker.',
          'Flytta en token över den för att testa, eller klicka på Utlös.',
          'Klicka på Gillra om för att återställa allt och försöka igen.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker är fällans inställningskort. Knappen på varje rad frågar efter det nya värdet.',
          'Knapparna bär fällans ID, så två SL kan redigera två fällor samtidigt.',
          'Varje ändring kontrolleras innan den sparas. En ändring som misslyckas lämnar de gamla inställningarna kvar och säger varför.',
          'Om SL-anteckningarna är skadade säger TrapMaker det och erbjuder att återställa de senaste inställningarna som fungerade.',
          'Redigera inte en fällas SL-anteckningar för hand: de innehåller dess inställningar.',
        ],
      },
      triggers: {
        heading: 'Utlösare',
        points: [
          'Den här token (rektangel eller cirkel): fälltokens eget område är utlösaren.',
          'Markerade linjer: markera en eller flera linjer ritade på samma sida och välj sedan Markerade linjer. En token som korsar någon av dem utlöser fällan.',
          'Ingen: fällan utlöses aldrig av rörelse. Använd det för lönndörrar som bara kan upptäckas.',
          'Stoppa tokens: i fällans mitt, vid utlösarens kant eller inte alls. En fälla med fördröjning stoppar aldrig tokens.',
          'Flygande tokens (markören fluffy-wing) ignoreras om inte Påverkar flygande är påslaget.',
          'Fördröjning: fällan utlöses efter angivet antal sekunder. Den är avstängd medan den väntar, och väntan överlever en omstart av sandlådan.',
        ],
      },
      activation: {
        heading: 'När den utlöses',
        points: [
          'Verkansområde: den här token, en explosion med given radie eller markerade former. Formerna måste vara fyllda och slutna så att tokens i dem fångas.',
          'Ljud, specialeffekter, effektområde, KABOOM, avslöjanden, kulisser, kedjade fällor och engångskommandon körs en gång per utlösning, oavsett hur många tokens som fångas.',
          'Varje fångad token skickas till temat, som slår attacker eller räddningsslag och visar resultatet.',
          'Bara SL: meddelandet och resultaten går bara till SL, och synliga effekter hoppas över.',
          'Radera efteråt: fälltoken raderas när den har utlösts. Gillra om erbjuder att skapa den igen.',
        ],
      },
      targets: {
        heading: 'Åtgärder och mål',
        points: [
          'TokenMod och API-kommandon har var sitt mål: varje offer, en gång, token som utlöste den, fälltoken eller valda tokens.',
          'Kommandon på varje offer kan vänta på resultatet: alltid, påverkad, träff, miss, misslyckades med räddningsslaget eller klarade räddningsslaget.',
          'Separera flera API-kommandon med ;; och använd nyckelorden nedan för ID:n.',
        ],
      },
      scenery: {
        heading: 'Kulisser',
        points: [
          'Kulissåtgärder ändrar andra tokens när fällan utlöses: döljer dem, visar dem på kart- eller tokenlagret eller vänder dem till en annan sida.',
          'En repbro vänds till exempel till sin trasiga sida. Kulisserna ändras en gång, inte en gång per offer.',
          'Märk en åtgärd ”ångras vid omgillring” för att återställa token när fällan gillras om.',
          'Tokens med bilder från marketplace kan inte byta sida. Ladda först upp bilderna till ditt bibliotek.',
        ],
      },
      detection: {
        heading: 'Upptäckt och avslöjande',
        points: [
          'När tokens rör sig slår temat passiva sökningar efter fällor de kan se inom sökavståndet. Väggar blockerar sikten.',
          'En upptäckt fälla får en cirkel och en ping, och dess utlösarlinjer och former visas.',
          'Avslöja flyttar fällan (eller dess bild) till ett synligt lager när den utlöses eller upptäcks.',
          'Med en avslöjandebild visas bilden och fälltoken förblir dold och gillrad.',
          'Återställ upptäckt tar bort cirkeln, döljer det som upptäckten visade och låter rollpersonerna upptäcka fällan igen.',
        ],
      },
      rearm: {
        heading: 'Gillra om',
        points: [
          'Gillra om döljer igen det som fällan avslöjade när den utlöstes och flyttar tillbaka den till SL-lagret.',
          'Det slår på igen en fälla som Mod:en stängde av under fördröjningen. En fälla som du har stängt av förblir avstängd.',
          'Kulissåtgärder märkta ”ångras vid omgillring” återställer sina tokens.',
          'Gillra om och återställ upptäckt gör båda på en gång.',
        ],
      },
      chains: {
        heading: 'Kedjade fällor',
        points: [
          'Kedjade fällor utlöses när den här fällan utlöses.',
          'En fälla som redan håller på att utlösas i kedjan hoppas över, så slingor kan inte pågå för evigt.',
          'Inställningen Längsta fällkedja stoppar mycket långa kedjor.',
        ],
      },
      companions: {
        heading: 'Andra Mods',
        points: [
          'TokenMod: ändra de tokens som fällan riktar sig mot (markörer, staplar, ljus).',
          'TaskAutomation: starta en uppgift en gång per utlösning. Uppgiften måste köras som en SL-tjänst. Fällan, den utlösande token och de påverkade tokens skickas till den.',
          'Condition Tracker 1.3.0 eller senare: lägg ett tillstånd på varje påverkad token.',
          'Locksmith: länka en fälla till en låst dörr eller ett låst fönster. En dyrkning som misslyckas med minst marginalen utlöser den.',
          'ScriptCards: anropa ett skript med åtgärden API-kommandon och skicka ID:n med nyckelorden.',
          'Combat Encounter Director 1.0.4 eller senare: avslöja, dölj eller förstärk valda tokens med ett API-kommando som !ced reveal --ids TARGET_ID.',
          'Areas of Effect och KABOOM: visas när de är installerade.',
        ],
      },
      themes: {
        heading: 'Fällteman',
        points: [
          'Ett fälltema lägger till ett spelsystem: attacker, räddningsslag, skada och passiva sökningar.',
          'Installera temat för ditt system. Utan ett tema visar standardtemat bara meddelandet.',
          'Temainställningarna finns i TrapMaker under Tema.',
          "Teman skrivna för It's a Trap! 3 fortsätter att fungera.",
        ],
      },
      keywords: {
        heading: 'Nyckelord för kommandon',
        intro: 'API-kommandon kan använda de här nyckelorden. De ersätts innan kommandot skickas.',
        colKeyword: 'Nyckelord',
        colDesc: 'Ersätts med',
        rows: {
          TRAP_ID: 'Fälltokens ID.',
          VICTIM_ID: 'Offrets token-ID.',
          VICTIM_CHAR_ID: 'Offrets rollpersons-ID.',
          VICTIM_CHAR_NAME: 'Offrets rollpersonsnamn.',
          TARGET_ID: 'Måltokens ID (offret, token som utlöste den, fällan eller en vald token).',
          TRIGGER_ID: 'ID för den token som utlöste fällan.',
          ACTIVATION_ID: 'Den här utlösningens ID.',
          AFFECTED_IDS: 'ID:n för alla påverkade tokens, åtskilda med kommatecken.',
          PAGE_ID: 'Fällans sid-ID.',
        },
      },
      commands: {
        heading: 'Kommandon',
        intro:
          'Bara SL kan använda de här kommandona. En fälla kan anges med sitt token-ID eller sitt namn.',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        intro: 'Ändra dem på inställningskortet (!itsatrap settings).',
        colKey: 'Inställning',
        colDesc: 'Vad den gör',
        rows: {
          language: 'Språk för chattkort och handouts.',
          announcer: 'Namn som visas på fällmeddelanden i chatten.',
          indicator: 'Hur en upptäckt fälla markeras: cirkel och ping, bara ping eller inget.',
          indicatorColour: 'Färg på cirkeln för upptäckt fälla.',
          maxChainDepth: 'Flest fällor som en kedja kan utlösa i följd.',
          outcomeTimeout:
            'Sekunder att vänta på temats resultat innan åtgärder som beror på det körs.',
          diagnostics: 'Om problem viskas till SL eller bara loggas.',
          restartDelayed:
            'Vad som händer med fördröjda fällor som skulle ha utlösts medan sandlådan låg nere.',
        },
      },
      api: {
        heading: 'För Mod-utvecklare',
        intro: 'Andra Mods kan använda de här funktionerna på objektet ItsATrap.',
        colFunction: 'Funktion',
        colDesc: 'Vad den gör',
        rows: {
          activate:
            'Utlöser en fälla. Alternativ: source, triggerToken, force, immediate, origin. Returnerar utlösningens ID.',
          on: 'Lyssnar efter händelserna ”activated” eller ”outcome”. Returnerar en funktion som slutar lyssna.',
          rearm: 'Gillrar om en fälla. Alternativ: scenery, detection.',
          resetDetection: 'Låter rollpersonerna upptäcka fällan igen.',
          lockPickFailed:
            'Rapporterar en misslyckad dyrkning ({lockId, tokenId, total, dc}). Utlöser länkade fällor.',
          getTrapsOnPage: 'Returnerar de gillrade fällorna på en sida.',
          registerTheme: 'Registrerar ett fälltema.',
        },
        events: [
          'activated: skickas en gång per utlösning, med utlösningens ID, fällan, sidan, källan, den utlösande token och de påverkade tokens.',
          'outcome: skickas för varje mål när temat rapporterar ett resultat: hit, miss, saveFailed, savePassed, affected, unavailable eller error, med skada och skadetyper.',
          '!itsatrap activate, rearm och reset kan också skickas av Mods.',
        ],
      },
      upgrading: {
        heading: 'Uppgradera från 3.x',
        points: [
          'Fällorna behåller sina inställningar: de ligger kvar i SL-anteckningarna, och markörerna cobweb, interdiction, fluffy-wing och bleeding-eye betyder samma sak som förut.',
          'Ljud, effekter, TokenMod- och API-kommandon och kedjade fällor körs nu en gång per utlösning, inte en gång per offer. API-kommandon som använde VICTIM_ID körs fortfarande för varje offer.',
          'Makrot TrapMaker skickar nu !itsatrap trapmaker. Gamla makron och knappar fungerar fortfarande.',
          'Fällteman för 3.x fortsätter att fungera.',
        ],
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'ERROR: invalid TrapEffect JSON: SL-anteckningarna har ändrats för hand eller av en annan Mod. Öppna TrapMaker och klicka på Återställ, eller ställ in fällan igen.',
          'Inget händer när en token rör sig: kontrollera att fällan ligger på SL-lagret, har spindelnätsmarkören och inte är avstängd, och att Token Collisions, Path Math och Vector Math är installerade.',
          'Markerade linjer eller former nekas: de måste vara ritningar på samma sida, och formerna måste vara fyllda och slutna.',
          'Använd !itsatrap check för att lista problem på sidan.',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Byt språk med !itsatrap lang följt av en kod från den här tabellen.',
        colLanguage: 'Språk',
        colNative: 'Eget namn',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Tack till',
        original: 'Skrivet av',
        jumpgate: 'Jumpgate-stöd av',
        maintainer: 'Version 4 av',
        support: 'Rapportera problem på Roll20-forumen eller på GitHub.',
      },
    },
  };

  var localeTr = {
    titles: {
      ready: "It's a Trap! hazır.",
      menu: "It's a Trap!",
      traps: 'Bu sayfadaki tuzaklar',
      check: 'Tuzak denetimi',
      pending: 'Gecikmeli tuzaklar',
      settings: "It's a Trap! Ayarları",
      help: "It's a Trap! Komutları",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Yeniden kur',
    },
    messages: {
      readyHint:
        'Bir token seçin ve tuzağa çevirmek için {macro} makrosuna tıklayın (ya da !itsatrap trapmaker yazın). Menü için !itsatrap yazın.',
      upgraded:
        '{version} sürümüne güncellendi. Tuzaklarınız ayarlarını korur. Yeni: yeniden kurma, fark edilmeyi sıfırlama, dekor eylemleri, TokenMod ve API komutları için hedefler, tetik çizgileri ile şekiller için denetimler.',
      missingDependencies:
        "It's a Trap! şu Mod'lara ihtiyaç duyuyor ama kurulu değiller: {mods}. Onları Mod kitaplığından kurun.",
      madeTrap: 'Bu token artık bir tuzak. GM katmanına taşındı ve örümcek ağı işaretini aldı.',
      notSaved: 'Kaydedilmedi.',
      savedWithWarnings: 'Kaydedildi, ancak şunu kontrol edin:',
      rearmed:
        '{trap} yeniden kuruldu. {moved} açığa çıkmış nesne ve {scenery} dekor tokeni yerine kondu.',
      rearmEnabled: 'Tuzak gecikmesini beklerken kapatılmıştı. Yeniden açıldı.',
      detectionReset: '{trap} yeniden fark edilebilir.',
      stillDisabled:
        'Tuzak hâlâ devre dışı. Kurmak için TrapMaker içinde Devre dışı ayarını kapatın.',
      trapDeleted:
        'Bu tuzak tetiklendikten sonra silindi. Silinirken saklanan kopyadan yeniden oluşturun.',
      recreated:
        '{trap} yeniden oluşturuldu. Eski tokeni adlandıran zincirleme tuzaklar ve bağlantılar yeniden ayarlanmalı.',
      settingChanged: '{setting} artık {value}.',
      settingsReset: 'Ayarlar varsayılanlarına döndü.',
      journalRebuilt: '"{help}" ve "{deck}" el notları yeniden oluşturuldu.',
    },
    errors: {
      gmOnly: 'Bu komutu yalnızca GM kullanabilir.',
      selectToken: 'Önce bir token seçin.',
      trapNotFound: 'Bu sayfada "{trap}" adlı bir tuzak yok.',
      nothingToRestore: 'Geri yüklenecek önceki ayar yok.',
      noPending: 'Bu gecikmeli tuzak zaten tetiklendi ya da iptal edildi.',
      badSetting: '"{value}", {setting} için geçerli bir değer değil.',
      unknownCommand: 'Bilinmeyen komut "{command}".',
      tryHelp: 'Komutlar için !itsatrap help yazın.',
      noTokensSelected: 'Hiç token seçili değil.',
      recreate: {
        noCopy:
          'Bu tuzağın kopyası saklanmadı. Yalnızca tetiklendikten sonra silinen tuzaklar yeniden oluşturulabilir.',
        createFailed: 'Roll20 tokeni yeniden oluşturmadı. Görseli marketten olabilir.',
      },
    },
    activation: {
      delayed: '{trap} {seconds} saniye içinde tetiklenecek.',
      delayedBy: '{who}, {trap} tuzağını harekete geçirdi. {seconds} saniye içinde tetiklenecek.',
      failed: {
        notFound: '"{trap}" adlı bir tuzak yok.',
        notATrap: '"{trap}" bir tuzak değil.',
        loop: '{trap} zaten tetikleniyor, bu yüzden zincir orada durdu.',
        tooDeep: '{trap} noktasında zincirde çok fazla tuzak var, bu yüzden zincir orada durdu.',
        disabled:
          '{trap} devre dışı. TrapMaker içinde Devre dışı ayarını kapatın ya da yeniden kurun.',
      },
    },
    config: {
      badJson: 'Tuzağın GM notlarındaki ayarları şu kısım yakınında okunamadı: {near}',
      notObject: 'Tuzağın GM notları tuzak ayarları içermiyor.',
      fixFirst:
        'Önce tuzağın ayarlarını düzeltin: Geri yükle seçeneğini kullanın ya da GM notlarını temizleyip yeniden kurun.',
      themeBroke:
        '{theme} teması ayarları okunamaz hâle getirdi, bu yüzden değişiklik geri alındı.',
      badFields: 'Bu ayarların değerleri kullanılamıyor: {fields}',
      notSaved: '{trap} kaydedilemedi: {fields}',
    },
    checks: {
      configFallback: 'GM notları okunamıyor ({detail}). Çalışan son ayarlar kullanılıyor.',
      configBroken: 'GM notları okunamıyor ({detail}) ve kullanılacak önceki ayar yok.',
      badField: '"{field}" ayarının değeri kullanılamıyor.',
      noTriggerLines: 'Tetik alanı çizgiler olarak ayarlı, ancak hiç çizgi seçilmemiş.',
      triggerMissing: 'Bir tetik çizgisi ({id}) artık yok.',
      triggerOtherPage: 'Bir tetik çizgisi ({id}) başka bir sayfada.',
      noAreaShapes: 'Etki alanı şekiller olarak ayarlı, ancak hiç şekil seçilmemiş.',
      areaMissing: 'Bir etki şekli ({id}) artık yok.',
      areaOtherPage: 'Bir etki şekli ({id}) başka bir sayfada.',
      areaNotFilled:
        'Bir etki şeklinin ({id}) dolgusu yok, bu yüzden tokenleri yalnızca dış çizgisi yakalar.',
      areaNotClosed:
        'Bir etki şekli ({id}) kapalı değil, bu yüzden tokenleri yalnızca dış çizgisi yakalar.',
      ignoreMissing: 'Yok sayılan bir token ({id}) artık yok.',
      tokenMissing: 'Eylemler için seçilen bir token ({id}) artık yok.',
      artMissing: 'Bir açığa çıkma görseli tokeni ({id}) artık yok.',
      sceneryMissing: 'Bir dekor tokeni ({id}) artık yok.',
      chainMissing: 'Zincirleme bir tuzak ({id}) artık yok.',
      delayStops: 'Tuzağın gecikmesi var, bu yüzden tokenler onu tetiklediğinde durdurulmaz.',
    },
    geometry: {
      notAPath: 'Bir {type} seçili. Çizim araçlarıyla çizilmiş çizgileri ya da şekilleri seçin.',
      otherPage: 'Seçili bir çizim ({id}) başka bir sayfada.',
      noLines: 'Tetik olarak kullanmak için bir ya da daha fazla çizgi seçin.',
      notFilled:
        '{id} şeklinin dolgusu yok. İçindeki tokenler yakalansın diye ona bir dolgu rengi verin.',
      notClosed: '{id} şekli kapalı değil. İçindeki tokenler yakalansın diye onu kapatın.',
      noShapes: 'Etki alanı olarak kullanmak için bir ya da daha fazla dolu şekil seçin.',
    },
    problems: {
      notANumber: '"{value}" bir sayı değil.',
      badChoice: '"{value}" seçeneklerden biri değil.',
      badVector: '"{value}" bir vektör değil. Kare cinsinden [x y] ya da [x,y] kullanın.',
      selectTokens: 'Önce tokenleri seçin, sonra düğmeye tıklayın.',
      selectTraps: 'Önce diğer tuzak tokenlerini seçin, sonra düğmeye tıklayın.',
      selectLocks: 'Önce kilitli kapıları ya da pencereleri seçin, sonra düğmeye tıklayın.',
      whenNeedsTargets:
        'Yalnızca kurbanlara yönelik eylemler sonuca bağlı olabilir. Bu eylem her seferinde çalışır.',
      unknownProperty: 'Bilinmeyen tuzak ayarı "{prop}".',
      badDice: '"{value}", Roll20\'nin atabileceği bir zar ifadesi değil.',
    },
    diagnostics: {
      actionFailed: '{trap}: {action} eylemi başarısız oldu: {error}',
      areaMissing: '{trap}: {id} etki şekli artık yok.',
      triggerMissing: '{trap}: {id} tetik çizgisi artık yok.',
      artMissing: '{trap}: {id} açığa çıkma görseli artık yok.',
      commandFailed: '"{command}" komutu başarısız oldu: {error}',
      companionFailed: '{mod} başarısız oldu: {error}',
      companionMissing: '{mod} kurulu değil, bu yüzden tuzağın o kısmı atlandı.',
      conditionNoApi:
        "{mod} kurulu ama henüz diğer Mod'lardan durum alamıyor, bu yüzden durum uygulanmadı.",
      configBroken:
        "{trap}: tuzağın ayarları okunamıyor ({detail}). Düzeltmek için TrapMaker'ı açın.",
      configFallback:
        '{trap}: tuzağın ayarları okunamıyor ({detail}). Çalışan son ayarlar kullanıldı.',
      delayedGone: 'Gecikmeli bir tuzak ({id}) tetiklenmeden önce silindi.',
      error: 'Bir şeyler ters gitti: {error}',
      fxFailed: '"{fx}" özel efekti oynatılamadı: {error}',
      indicatorFailed: 'Fark edilen tuzak çemberi çizilemedi: {error}',
      listenerFailed: '"{event}" olayını dinleyen bir Mod başarısız oldu: {error}',
      loop: '{trap} zaten tetikleniyor, bu yüzden zincir orada durdu.',
      tooDeep: '{trap} noktasındaki zincir {depth} tuzak derinliğinde, bu yüzden orada durdu.',
      marketplaceImage: '{name} market görseli kullanıyor, bu yüzden yüzü değiştirilemez.',
      noSide: '{name} için {side} numaralı yüz yok ({count} yüzü var).',
      outcomeError: '{trap}: tema bir hata bildirdi: {error}',
      sceneryMissing: '{trap}: {id} dekor tokeni artık yok.',
      soundMissing: '"{sound}" adlı bir müzik kutusu parçası yok.',
      taskRefused:
        'TaskAutomation, {trap} için "{task}" görevini başlatmadı. Görevin var olduğunu ve Mod\'lar tarafından başlatılabildiğini kontrol edin.',
      themeFailed: '{theme} tuzak teması başarısız oldu: {error}',
    },
    state: {
      armed: 'Kurulu',
      disabled: 'Devre dışı',
      revealed: 'Açığa çıktı',
      noticed: 'Fark edildi',
      waiting: 'Gecikmesini bekliyor',
    },
    sections: {
      core: 'Tuzak',
      trigger: 'Tetik',
      activation: 'Tetiklendiğinde',
      detection: 'Fark etme ve açığa çıkma',
      actions: 'Eylemler',
      scenery: 'Dekor',
      companions: "Diğer Mod'lar",
      theme: 'Tema: {theme}',
    },
    hints: {
      trigger:
        'Çizgileri tetik olarak kullanmak için çizgileri seçin, sonra "Seçili çizgiler" seçeneğini seçin.',
      area: 'Şekilleri alan olarak kullanmak için dolu, kapalı şekilleri seçin, sonra "Seçili şekiller" seçeneğini seçin.',
      tokensTarget: '"Seçilen tokenler" hedefi için düğmeye tıklamadan önce tokenleri seçin.',
      scenery:
        'Dekor tokenlerini seçin, sonra Gizle, Göster ya da Yüz düğmesine tıklayın. Dekor her tetiklenmede bir kez değişir.',
    },
    props: {
      name: 'Ad',
      type: 'Tür',
      message: 'Mesaj',
      disabled: 'Devre dışı',
      gmOnly: 'Yalnızca GM',
      notes: 'Gizli notlar',
      triggerPaths: 'Tetik alanı',
      stopAt: 'Tokenleri durdur',
      ignores: 'Yok sayılan tokenler',
      flying: 'Uçanları etkiler',
      delay: 'Gecikme',
      effectShape: 'Etki alanı',
      effectDistance: 'Patlama yarıçapı',
      fx: 'Özel efekt',
      sound: 'Ses',
      triggers: 'Zincirleme tuzaklar',
      destroyable: 'Sonra sil',
      searchDist: 'Arama mesafesi',
      detectMessage: 'Fark edilme mesajı',
      revealOpts: 'Açığa çıkma',
      revealArt: 'Açığa çıkma görseli',
      tokenMod: 'TokenMod',
      api: 'API komutları',
      task: 'Görev',
      condition: 'Durum',
      locks: 'Bağlı kilitler',
      areaOfEffect: 'Etki alanı (AoE)',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Tuzak adı',
      type: 'Tuzak türü (tuzak ya da tehlike ya da gizli düşman)',
      message: 'Tetiklendiğinde gösterilen mesaj',
      disabled: 'Devre dışı mı?',
      gmOnly: 'Yalnızca GM görsün mü?',
      notes: 'GM için gizli notlar',
      triggerPaths: 'Tetik alanı',
      stopAt: 'Tokenlerin durduğu yer',
      ignores: 'Yok sayılan tokenler',
      flying: 'Uçan tokenleri etkilesin mi?',
      delay: 'Saniye cinsinden gecikme (yoksa boş bırakın)',
      effectShape: 'Etki alanı',
      effectDistance: 'Patlama yarıçapı',
      fxName: 'Özel efekt adı (yoksa boş bırakın)',
      fxOffset: 'Efekt başlangıç kayması [x y] kare cinsinden (isteğe bağlı)',
      fxDirection: 'Efekt yönü [x y] kare cinsinden (isteğe bağlı)',
      sound: 'Müzik kutusu parçası',
      triggers: 'Zincirleme tuzaklar',
      destroyable: 'Tuzak tetiklendikten sonra silinsin mi?',
      searchDist: 'Pasif arama mesafesi (sınırsız için boş bırakın)',
      detectMessage: 'Bir karakter fark ettiğinde gösterilen mesaj',
      revealActivate: 'Tetiklendiğinde açığa çıksın mı?',
      revealDetect: 'Fark edildiğinde açığa çıksın mı?',
      revealLayer: 'Hangi katmanda açığa çıksın?',
      revealArt: 'Açığa çıkınca gösterilen görsel',
      tokenMod: 'TokenMod argümanları (yoksa boş bırakın)',
      target: 'Şunun üzerinde çalıştır',
      when: 'Şu durumda çalıştır',
      api: 'API komutları (;; ile ayırın)',
      sceneryReset: 'Tuzak yeniden kurulunca geri alınsın mı?',
      side: 'Yüz numarası',
      task: 'TaskAutomation görevi (yoksa boş bırakın)',
      conditionName: 'Durum (yoksa boş bırakın)',
      conditionRounds: 'Tur sayısı (kaldırılana dek sürmesi için boş bırakın)',
      locks: 'Bağlı kilitler',
      lockMargin: 'Maymuncuk en az bu farkla başarısız olunca tetiklenir (her başarısızlık için 0)',
      aoeName: 'Etki alanı (AoE)',
      aoeDirection: 'Yön [x y] kare cinsinden (isteğe bağlı)',
      kaboomPower: 'KABOOM gücü',
      kaboomRadius: 'KABOOM yarıçapı',
      kaboomType: 'KABOOM türü (isteğe bağlı)',
      kaboomScatter: 'Saçılsın mı?',
      confirmReset: 'Tüm ayarlar varsayılana dönsün mü?',
    },
    choices: {
      yes: 'Evet',
      no: 'Hayır',
      selfRectangle: 'Bu token (dikdörtgen)',
      selfCircle: 'Bu token (daire)',
      selectedLines: 'Seçili çizgiler',
      none: 'Hiçbiri',
      selectedTokens: 'Seçili tokenler',
      selectedTraps: 'Seçili tuzaklar',
      selectedLocks: 'Seçili kapılar ve pencereler',
      self: 'Bu token',
      burst: 'Patlama',
      selectedShapes: 'Seçili şekiller',
    },
    values: {
      none: 'Hiçbiri',
      lines: '{count} çizgi',
      selfRectangle: 'Bu token (dikdörtgen)',
      selfCircle: 'Bu token (daire)',
      stop: {
        center: 'Merkezde',
        edge: 'Kenarda',
        none: 'Durdurma',
      },
      tokens: '{count} token',
      seconds: '{n} sn',
      area: {
        self: 'Bu token',
        burst: 'Patlama',
      },
      shapes: '{count} şekil',
      traps: '{count} tuzak',
      reveal: 'Tetiklendiğinde: {activate} • Fark edildiğinde: {detect} • Katman: {layer}',
      artLinked: '{count} görsel tokeni',
      noArt: 'Tuzak tokeninin kendisi',
      rounds: '{n} tur',
      untilRemoved: 'Kaldırılana dek',
      lock: '{margin}+ farkla başarısız',
    },
    layers: {
      map: 'Harita',
      objects: 'Tokenler',
    },
    targets: {
      victims: 'Her kurban',
      once: 'Bir kez',
      trigger: 'Tuzağı tetikleyen token',
      trap: 'Tuzak tokeni',
      tokens: 'Seçilen tokenler',
    },
    when: {
      always: 'Her zaman',
      affected: 'Etkilendi',
      hit: 'İsabet',
      miss: 'Iskaladı',
      saveFailed: 'Kurtulma zarında başarısız',
      savePassed: 'Kurtulma zarında başarılı',
    },
    scenery: {
      hide: '{count} tokeni gizle',
      reveal: '{count} tokeni {layer} katmanında göster',
      side: '{count} tokeni {side} numaralı yüze çevir',
      resets: 'yeniden kurulunca geri alınır',
    },
    buttons: {
      activate: 'Tetikle',
      rearm: 'Yeniden kur',
      resetDetection: 'Fark edilmeyi sıfırla',
      refresh: 'Yenile',
      menu: 'Menü',
      restoreSettings: 'Son iyi ayarları geri yükle',
      remove: 'Kaldır',
      sceneryHide: 'Gizle',
      sceneryReveal: 'Göster',
      scenerySide: 'Yüz',
      trapMaker: 'TrapMaker',
      traps: 'Tuzaklar',
      checkPage: 'Sayfayı denetle',
      pending: 'Gecikmeli',
      settings: 'Ayarlar',
      help: 'Yardım',
      edit: 'Düzenle',
      fire: 'Şimdi tetikle',
      drop: 'İptal et',
      change: 'Değiştir',
      resetSettings: 'Ayarları sıfırla',
      recreate: 'Yeniden oluştur',
      rearmAll: 'Yeniden kur ve fark edilmeyi sıfırla',
      rebuild: 'El notlarını yeniden oluştur',
    },
    menu: {
      page: 'Bu sayfa',
      traps: 'Tuzaklar',
      armed: 'Kurulu',
      noticed: 'Fark edildi',
      pending: 'Gecikmeli',
      theme: 'Tema',
      companions: "Diğer Mod'lar",
      hint: 'Bir tuzak kurmak için bir token seçin ve {macro} makrosuna tıklayın.',
      noTraps: 'Bu sayfada henüz tuzak yok.',
      checked: '{traps} tuzak denetlendi: {problems} sorun.',
      noPending: 'Bekleyen gecikmeli tuzak yok.',
      overdue: 'Süresi geçti (sandbox yeniden başladı)',
    },
    settings: {
      language: 'Dil',
      announcer: 'Duyurucu adı',
      indicator: 'Fark edilen tuzak işareti',
      indicatorColour: 'İşaret rengi (#rrggbb)',
      maxChainDepth: 'En uzun tuzak zinciri',
      outcomeTimeout: 'Tema sonucu için beklenecek saniye',
      diagnostics: 'Sorun uyarıları',
      restartDelayed: 'Yeniden başlatma sonrası gecikmeli tuzaklar',
    },
    settingValues: {
      indicator: {
        circle: 'Çember ve ping',
        ping: 'Yalnızca ping',
        none: 'Hiçbiri',
      },
      diagnostics: {
        gm: "GM'ye fısılda",
        off: 'Yalnızca günlüğe yaz',
      },
      restartDelayed: {
        ask: "GM'ye sor",
        activate: 'Tetikle',
        drop: 'İptal et',
      },
    },
    help: {
      menu: 'Menüyü gösterir.',
      trapmaker: "Seçili tokende TrapMaker'ı açar; token tuzak değilse onu tuzağa çevirir.",
      traps: 'Bu sayfadaki tuzakları listeler.',
      check: 'Bu sayfadaki her tuzağı eksik çizgi, şekil ve tokenler için denetler.',
      activate:
        'Bir tuzağı hemen tetikler (--now gecikmesini atlar, --force devre dışı bir tuzağı tetikler).',
      rearm:
        'Bir tuzağı yeniden kurar: açığa çıkardıklarını gizler ve onu yeniden açar (--detection fark edilmeyi de sıfırlar, --no-scenery dekoru olduğu gibi bırakır).',
      reset: 'Fark edilmeyi sıfırlar, böylece karakterler tuzağı yeniden fark edebilir.',
      recreate: 'Tetiklendikten sonra silinen bir tuzağı yeniden oluşturur.',
      pending: 'Hâlâ bekleyen gecikmeli tuzakları listeler.',
      settings: 'Ayarları gösterir.',
      setSetting: 'Bir ayarı değiştirir.',
      lang: 'Dili değiştirir.',
      journal: 'Yardım ve Komut Destesi el notlarını yeniden oluşturur.',
      help: 'Bu komutları gösterir.',
      more: '"{help}" el notu her tuzak ayarını açıklar.',
    },
    deck: {
      menuTitle: 'Menü',
      menuDesc: 'Menü, tuzak listesi, sayfa denetimi, gecikmeli tuzaklar, ayarlar ve yardım.',
      selectedTitle: 'Seçili tuzak',
      selectedDesc: 'Önce bir tuzak tokeni seçin.',
      toolsTitle: 'Araçlar',
      toolsDesc: 'Dili değiştirdikten sonra bu el notlarını yeniden oluşturun.',
      footer: '{macro} makrosu TrapMaker\'ı açar. Tam kılavuz: "{help}".',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Gizli tuzaklar, tetikler ve pasif fark etme',
      footer: 'Düğmeler: "{deck}"',
      overview: {
        heading: 'Genel bakış',
        body: "It's a Trap! tuzakları, gizli kapıları ve diğer sürprizleri GM katmanında saklar. Bir token tuzağın tetiğinden geçtiğinde tuzak tetiklenir: tokeni durdurur, bir mesaj gösterir, sesleri ve efektleri oynatır, dekoru değiştirir ve her kurbanı saldırılar, kurtulma zarları ve hasar için tuzak temasına devreder. Tokenler hareket ettikçe tema, karakterlerin tuzakları pasif olarak fark etmesini de sağlar. Bir tuzak kurmak için bir token seçin ve {macro} makrosuna tıklayın.",
      },
      quickStart: {
        heading: 'Hızlı başlangıç',
        steps: [
          'Haritada tuzağın olduğu yere bir token koyun.',
          'Onu seçin ve TrapMaker makrosuna tıklayın. Token GM katmanına taşınır ve örümcek ağı işaretini alır.',
          'TrapMaker içinde mesajı, tetik alanını ve tetiklendiğinde ne olacağını ayarlayın.',
          'Denemek için üzerinden bir token geçirin ya da Tetikle düğmesine tıklayın.',
          'Her şeyi yerine koyup yeniden denemek için Yeniden kur düğmesine tıklayın.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker, tuzağın ayar kartıdır. Her satırın düğmesi yeni değeri sorar.',
          'Düğmeler tuzak kimliğini taşır, böylece iki GM aynı anda iki tuzağı düzenleyebilir.',
          'Her değişiklik kaydedilmeden önce denetlenir. Başarısız bir değişiklik eski ayarları yerinde bırakır ve nedenini söyler.',
          'GM notları bozulursa TrapMaker bunu söyler ve çalışan son ayarları geri yüklemeyi önerir.',
          'Bir tuzağın GM notlarını elle düzenlemeyin: ayarları oradadır.',
        ],
      },
      triggers: {
        heading: 'Tetikler',
        points: [
          'Bu token (dikdörtgen ya da daire): tetik, tuzak tokeninin kendi alanıdır.',
          'Seçili çizgiler: aynı sayfada çizilmiş bir ya da daha fazla çizgiyi seçin, sonra Seçili çizgiler seçeneğini seçin. Herhangi birini geçen bir token tuzağı tetikler.',
          'Hiçbiri: tuzak hareketle hiç tetiklenmez. Yalnızca fark edilen gizli kapılar için kullanın.',
          'Tokenleri durdur: tuzağın merkezinde, tetiğin kenarında ya da hiç durdurma. Gecikmeli bir tuzak tokenleri asla durdurmaz.',
          'Uçan tokenler (fluffy-wing işareti), Uçanları etkiler açık değilse yok sayılır.',
          'Gecikme: tuzak verilen saniye sonra tetiklenir. Beklerken kapalıdır ve bekleme bir sandbox yeniden başlatmasından sonra da sürer.',
        ],
      },
      activation: {
        heading: 'Tetiklendiğinde',
        points: [
          'Etki alanı: bu token, verilen yarıçapta bir patlama ya da seçili şekiller. İçlerindeki tokenlerin yakalanması için şekiller dolu ve kapalı olmalıdır.',
          'Ses, özel efekt, etki alanı (AoE), KABOOM, açığa çıkmalar, dekor, zincirleme tuzaklar ve tek seferlik komutlar, kaç token yakalanırsa yakalansın her tetiklenmede bir kez çalışır.',
          'Yakalanan her token temaya iletilir; tema saldırılarını ya da kurtulma zarlarını atar ve sonucu gösterir.',
          "Yalnızca GM: mesaj ve sonuçlar yalnızca GM'ye gider ve görünür efektler atlanır.",
          'Sonra sil: tuzak tokeni tetiklendikten sonra silinir. Yeniden kur, onu yeniden oluşturmayı önerir.',
        ],
      },
      targets: {
        heading: 'Eylemler ve hedefler',
        points: [
          'TokenMod ve API komutlarının her birinin bir hedefi vardır: her kurban, bir kez, tuzağı tetikleyen token, tuzak tokeni ya da seçilen tokenler.',
          'Her kurbana yönelik komutlar sonucu bekleyebilir: her zaman, etkilendi, isabet, ıskaladı, kurtulma zarında başarısız ya da başarılı.',
          'Birden çok API komutunu ;; ile ayırın ve kimlikler için aşağıdaki anahtar sözcükleri kullanın.',
        ],
      },
      scenery: {
        heading: 'Dekor',
        points: [
          'Dekor eylemleri, tuzak tetiklendiğinde başka tokenleri değiştirir: onları gizler, harita ya da token katmanında gösterir veya başka bir yüze çevirir.',
          'Örneğin bir halat köprü kırık yüzüne döner. Dekor kurban başına değil, bir kez değişir.',
          'Tuzak yeniden kurulduğunda tokeni yerine koymak için bir eylemi "yeniden kurulunca geri alınır" olarak işaretleyin.',
          'Market görselli tokenlerin yüzü değiştirilemez. Önce görselleri kitaplığınıza yükleyin.',
        ],
      },
      detection: {
        heading: 'Fark etme ve açığa çıkma',
        points: [
          'Tokenler hareket ettikçe tema, arama mesafesi içinde görebildikleri tuzaklar için pasif arama atar. Duvarlar görüşü engeller.',
          'Fark edilen bir tuzak bir çember ve ping alır; tetik çizgileri ve şekilleri gösterilir.',
          'Açığa çıkma, tuzak tetiklendiğinde ya da fark edildiğinde tuzağı (ya da görselini) görünür bir katmana taşır.',
          'Açığa çıkma görseli varsa görsel gösterilir, tuzak tokeni ise gizli ve kurulu kalır.',
          'Fark edilmeyi sıfırla çemberi kaldırır, fark etmenin gösterdiklerini gizler ve karakterlerin tuzağı yeniden fark etmesine izin verir.',
        ],
      },
      rearm: {
        heading: 'Yeniden kur',
        points: [
          'Yeniden kur, tuzağın tetiklendiğinde açığa çıkardıklarını yeniden gizler ve onu GM katmanına geri taşır.',
          "Mod'un gecikme için kapattığı bir tuzağı yeniden açar. Sizin devre dışı bıraktığınız bir tuzak devre dışı kalır.",
          '"Yeniden kurulunca geri alınır" olarak işaretlenmiş dekor eylemleri tokenlerini yerine koyar.',
          'Yeniden kur ve fark edilmeyi sıfırla ikisini birden yapar.',
        ],
      },
      chains: {
        heading: 'Zincirleme tuzaklar',
        points: [
          'Zincirleme tuzaklar bu tuzak tetiklendiğinde tetiklenir.',
          'Zincirde zaten tetiklenmekte olan bir tuzak atlanır, böylece döngüler sonsuza dek süremez.',
          'En uzun tuzak zinciri ayarı çok uzun zincirleri durdurur.',
        ],
      },
      companions: {
        heading: "Diğer Mod'lar",
        points: [
          'TokenMod: tuzağın hedeflediği tokenleri değiştirir (işaretler, çubuklar, ışık).',
          'TaskAutomation: her tetiklenmede bir kez bir görev başlatır. Görev bir GM hizmeti olarak çalışmalıdır. Tuzak, tetikleyen ve etkilenen tokenler ona iletilir.',
          'Condition Tracker 1.3.0 veya üstü: etkilenen her tokene bir durum ekler.',
          'Locksmith: bir tuzağı kilitli bir kapıya ya da pencereye bağlar. En az belirlenen farkla başarısız bir maymuncuk denemesi onu tetikler.',
          'ScriptCards: API komutları eylemiyle bir betik çağırın ve kimlikleri anahtar sözcüklerle iletin.',
          'Combat Encounter Director 1.0.4 veya üstü: !ced reveal --ids TARGET_ID gibi bir API komutuyla seçilen tokenleri açığa çıkarır, gizler veya takviye eder.',
          'Areas of Effect ve KABOOM: kurulu olduklarında gösterilir.',
        ],
      },
      themes: {
        heading: 'Tuzak temaları',
        points: [
          'Bir tuzak teması bir oyun sistemi ekler: saldırılar, kurtulma zarları, hasar ve pasif aramalar.',
          'Sisteminizin temasını kurun. Tema yoksa varsayılan tema yalnızca mesajı gösterir.',
          'Tema ayarları TrapMaker içinde Tema bölümünde görünür.',
          "It's a Trap! 3 için yazılmış temalar çalışmaya devam eder.",
        ],
      },
      keywords: {
        heading: 'Komut anahtar sözcükleri',
        intro:
          'API komutları bu anahtar sözcükleri kullanabilir. Komut gönderilmeden önce yerlerine değerler konur.',
        colKeyword: 'Anahtar sözcük',
        colDesc: 'Yerine gelen',
        rows: {
          TRAP_ID: 'Tuzak tokeninin kimliği.',
          VICTIM_ID: 'Kurbanın token kimliği.',
          VICTIM_CHAR_ID: 'Kurbanın karakter kimliği.',
          VICTIM_CHAR_NAME: 'Kurbanın karakter adı.',
          TARGET_ID:
            'Hedef tokenin kimliği (kurban, tuzağı tetikleyen token, tuzak ya da seçilen bir token).',
          TRIGGER_ID: 'Tuzağı tetikleyen tokenin kimliği.',
          ACTIVATION_ID: 'Bu tetiklenmenin kimliği.',
          AFFECTED_IDS: 'Etkilenen tüm tokenlerin kimlikleri, virgülle ayrılmış.',
          PAGE_ID: 'Tuzağın sayfa kimliği.',
        },
      },
      commands: {
        heading: 'Komutlar',
        intro:
          "Bu komutları yalnızca GM'ler kullanabilir. Bir tuzak token kimliğiyle ya da adıyla belirtilebilir.",
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        intro: 'Bunları ayarlar kartından değiştirin (!itsatrap settings).',
        colKey: 'Ayar',
        colDesc: 'Ne yapar',
        rows: {
          language: 'Sohbet kartlarının ve el notlarının dili.',
          announcer: 'Sohbetteki tuzak mesajlarında gösterilen ad.',
          indicator:
            'Fark edilen bir tuzağın nasıl işaretlendiği: çember ve ping, yalnızca ping ya da hiçbiri.',
          indicatorColour: 'Fark edilen tuzak çemberinin rengi.',
          maxChainDepth: 'Bir zincirin art arda tetikleyebileceği en fazla tuzak sayısı.',
          outcomeTimeout:
            'Temanın sonucuna bağlı eylemler çalıştırılmadan önce bu sonucun bekleneceği saniye.',
          diagnostics: "Sorunların GM'ye fısıldanması ya da yalnızca günlüğe yazılması.",
          restartDelayed: 'Sandbox kapalıyken zamanı gelen gecikmeli tuzaklara ne olacağı.',
        },
      },
      api: {
        heading: 'Mod yazarları için',
        intro: "Diğer Mod'lar ItsATrap nesnesindeki bu işlevleri kullanabilir.",
        colFunction: 'İşlev',
        colDesc: 'Ne yapar',
        rows: {
          activate:
            'Bir tuzağı tetikler. Seçenekler: source, triggerToken, force, immediate, origin. Tetiklenme kimliğini döndürür.',
          on: '"activated" ya da "outcome" olaylarını dinler. Dinlemeyi durduran bir işlev döndürür.',
          rearm: 'Bir tuzağı yeniden kurar. Seçenekler: scenery, detection.',
          resetDetection: 'Karakterlerin tuzağı yeniden fark etmesine izin verir.',
          lockPickFailed:
            'Başarısız bir maymuncuk denemesini bildirir ({lockId, tokenId, total, dc}). Bağlı tuzakları tetikler.',
          getTrapsOnPage: 'Bir sayfadaki kurulu tuzakları döndürür.',
          registerTheme: 'Bir tuzak teması kaydeder.',
        },
        events: [
          'activated: her tetiklenmede bir kez gönderilir; tetiklenme kimliği, tuzak, sayfa, kaynak, tuzağı tetikleyen token ve etkilenen tokenlerle birlikte.',
          'outcome: tema bir sonuç bildirdiğinde her hedef için gönderilir: hit, miss, saveFailed, savePassed, affected, unavailable ya da error; hasar ve türleriyle birlikte.',
          "!itsatrap activate, rearm ve reset Mod'lar tarafından da gönderilebilir.",
        ],
      },
      upgrading: {
        heading: '3.x sürümünden yükseltme',
        points: [
          'Tuzaklar ayarlarını korur: ayarlar GM notlarında kalır; cobweb, interdiction, fluffy-wing ve bleeding-eye işaretleri eskisi gibi aynı anlama gelir.',
          'Ses, efektler, TokenMod ve API komutları ve zincirleme tuzaklar artık kurban başına değil, her tetiklenmede bir kez çalışır. VICTIM_ID kullanan API komutları yine her kurban için çalışır.',
          'TrapMaker makrosu artık !itsatrap trapmaker gönderir. Eski makrolar ve düğmeler çalışmaya devam eder.',
          '3.x için tuzak temaları çalışmaya devam eder.',
        ],
      },
      troubleshooting: {
        heading: 'Sorun giderme',
        points: [
          "ERROR: invalid TrapEffect JSON: GM notları elle ya da başka bir Mod tarafından değiştirildi. TrapMaker'ı açıp Geri yükle düğmesine tıklayın ya da tuzağı yeniden kurun.",
          "Bir token hareket edince hiçbir şey olmuyor: tuzağın GM katmanında olduğunu, örümcek ağı işaretine sahip olduğunu ve devre dışı olmadığını, ayrıca Token Collisions, Path Math ve Vector Math'in kurulu olduğunu kontrol edin.",
          'Seçili çizgiler ya da şekiller reddediliyor: aynı sayfadaki çizimler olmalı ve şekiller dolu ve kapalı olmalıdır.',
          'Sayfadaki sorunları listelemek için !itsatrap check kullanın.',
        ],
      },
      languages: {
        heading: 'Diller',
        body: 'Dili !itsatrap lang ve ardından bu tablodaki bir kodla değiştirin.',
        colLanguage: 'Dil',
        colNative: 'Yerel ad',
        colCode: 'Kod',
      },
      credits: {
        heading: 'Emeği geçenler',
        original: 'Yazan',
        jumpgate: 'Jumpgate desteği',
        maintainer: 'Sürüm 4',
        support: "Sorunları Roll20 forumlarında ya da GitHub'da bildirin.",
      },
    },
  };

  var localeUk = {
    titles: {
      ready: "It's a Trap! готовий.",
      menu: "It's a Trap!",
      traps: 'Пастки на цій сторінці',
      check: 'Перевірка пасток',
      pending: 'Відкладені пастки',
      settings: "Налаштування It's a Trap!",
      help: "Команди It's a Trap!",
      trapMaker: 'TrapMaker: {name}',
      rearm: 'Перезарядити',
    },
    messages: {
      readyHint:
        'Виберіть токен і натисніть макрос {macro} (або введіть !itsatrap trapmaker), щоб зробити його пасткою. Введіть !itsatrap, щоб відкрити меню.',
      upgraded:
        'Оновлено до {version}. Ваші пастки зберігають свої налаштування. Нове: перезарядка, скидання виявлення, дії з декораціями, цілі для TokenMod і команд API, а також перевірки ліній спрацювання та фігур.',
      missingDependencies:
        "It's a Trap! потребує цих Mod, які не встановлено: {mods}. Установіть їх із бібліотеки Mod.",
      madeTrap: 'Цей токен тепер пастка. Його перенесено на шар GM і позначено маркером павутини.',
      notSaved: 'Не збережено.',
      savedWithWarnings: 'Збережено, але перевірте ось що:',
      rearmed:
        '{trap} перезаряджено. Повернуто розкритих об’єктів: {moved}, токенів декорацій: {scenery}.',
      rearmEnabled: 'Пастку було вимкнено, поки вона чекала затримки. Її знову ввімкнено.',
      detectionReset: '{trap} знову можна помітити.',
      stillDisabled: 'Пастка досі вимкнена. Вимкніть «Вимкнено» в TrapMaker, щоб зарядити її.',
      trapDeleted:
        'Цю пастку видалено після спрацювання. Створіть її знову з копії, збереженої під час видалення.',
      recreated:
        '{trap} створено знову. Ланцюгові пастки та зв’язки, що посилалися на старий токен, треба налаштувати заново.',
      settingChanged: '{setting} тепер має значення {value}.',
      settingsReset: 'Налаштування повернуто до типових.',
      journalRebuilt: 'Роздаткові матеріали «{help}» і «{deck}» створено заново.',
    },
    errors: {
      gmOnly: 'Цю команду може використовувати лише GM.',
      selectToken: 'Спершу виберіть токен.',
      trapNotFound: 'На цій сторінці немає пастки «{trap}».',
      nothingToRestore: 'Немає попередніх налаштувань, які можна повернути.',
      noPending: 'Ця відкладена пастка вже спрацювала або її скасовано.',
      badSetting: '«{value}» — неприпустиме значення для {setting}.',
      unknownCommand: 'Невідома команда «{command}».',
      tryHelp: 'Введіть !itsatrap help, щоб побачити команди.',
      noTokensSelected: 'Не вибрано жодного токена.',
      recreate: {
        noCopy:
          'Копію цієї пастки не збережено. Створити знову можна лише пастки, видалені після спрацювання.',
        createFailed:
          'Roll20 не вдалося створити токен знову. Можливо, його зображення з маркетплейсу.',
      },
    },
    activation: {
      delayed: '{trap} спрацює через {seconds} с.',
      delayedBy: '{who} активує {trap}. Пастка спрацює через {seconds} с.',
      failed: {
        notFound: 'Немає пастки «{trap}».',
        notATrap: '«{trap}» — не пастка.',
        loop: '{trap} уже спрацьовує, тож ланцюг зупинився тут.',
        tooDeep: 'Забагато пасток у ланцюгу на {trap}, тож ланцюг зупинився тут.',
        disabled: '{trap} вимкнено. Вимкніть «Вимкнено» в TrapMaker або перезарядіть пастку.',
      },
    },
    config: {
      badJson: 'Не вдалося прочитати налаштування пастки в нотатках GM поблизу: {near}',
      notObject: 'Нотатки GM цієї пастки не містять налаштувань пастки.',
      fixFirst:
        'Спершу виправте налаштування пастки: скористайтеся відновленням або очистіть нотатки GM і налаштуйте її знову.',
      themeBroke: 'Тема {theme} зробила налаштування нечитабельними, тому зміну скасовано.',
      badFields: 'Ці налаштування мають непридатні значення: {fields}',
      notSaved: 'Не вдалося зберегти {trap}: {fields}',
    },
    checks: {
      configFallback:
        'Не вдається прочитати нотатки GM ({detail}). Використовуються останні робочі налаштування.',
      configBroken: 'Не вдається прочитати нотатки GM ({detail}), а попередніх налаштувань немає.',
      badField: 'Налаштування «{field}» має непридатне значення.',
      noTriggerLines: 'Зону спрацювання задано лініями, але жодної лінії не вибрано.',
      triggerMissing: 'Лінії спрацювання ({id}) більше не існує.',
      triggerOtherPage: 'Лінія спрацювання ({id}) на іншій сторінці.',
      noAreaShapes: 'Зону дії задано фігурами, але жодної фігури не вибрано.',
      areaMissing: 'Фігури зони дії ({id}) більше не існує.',
      areaOtherPage: 'Фігура зони дії ({id}) на іншій сторінці.',
      areaNotFilled: 'Фігура зони дії ({id}) не має заливки, тож токени ловить лише її контур.',
      areaNotClosed: 'Фігура зони дії ({id}) не замкнена, тож токени ловить лише її контур.',
      ignoreMissing: 'Ігнорованого токена ({id}) більше не існує.',
      tokenMissing: 'Токена, вибраного для дій ({id}), більше не існує.',
      artMissing: 'Токена зображення розкриття ({id}) більше не існує.',
      sceneryMissing: 'Токена декорації ({id}) більше не існує.',
      chainMissing: 'Ланцюгової пастки ({id}) більше не існує.',
      delayStops: 'Пастка має затримку, тому токени не зупиняються, коли активують її.',
    },
    geometry: {
      notAPath: 'Вибрано {type}. Виберіть лінії або фігури, намальовані інструментами малювання.',
      otherPage: 'Вибраний малюнок ({id}) на іншій сторінці.',
      noLines: 'Виберіть одну або кілька ліній для спрацювання.',
      notFilled:
        'Фігура {id} не має заливки. Додайте їй колір заливки, щоб ловити токени всередині.',
      notClosed: 'Фігура {id} не замкнена. Замкніть її, щоб ловити токени всередині.',
      noShapes: 'Виберіть одну або кілька залитих фігур для зони дії.',
    },
    problems: {
      notANumber: '«{value}» — не число.',
      badChoice: '«{value}» — не один із варіантів.',
      badVector: '«{value}» — не вектор. Використовуйте [x y] або [x,y] у клітинках.',
      selectTokens: 'Спершу виберіть токени, потім натисніть кнопку.',
      selectTraps: 'Спершу виберіть токени інших пасток, потім натисніть кнопку.',
      selectLocks: 'Спершу виберіть замкнені двері або вікна, потім натисніть кнопку.',
      whenNeedsTargets:
        'Від результату можуть залежати лише дії над жертвами. Ця дія виконується щоразу.',
      unknownProperty: 'Невідоме налаштування пастки «{prop}».',
      badDice: '«{value}» — не вираз кидка, який Roll20 може кинути.',
    },
    diagnostics: {
      actionFailed: '{trap}: дія {action} не вдалася: {error}',
      areaMissing: '{trap}: фігури зони дії {id} більше не існує.',
      triggerMissing: '{trap}: лінії спрацювання {id} більше не існує.',
      artMissing: '{trap}: зображення розкриття {id} більше не існує.',
      commandFailed: 'Команда «{command}» не вдалася: {error}',
      companionFailed: '{mod} не вдалося: {error}',
      companionMissing: '{mod} не встановлено, тому цю частину пастки пропущено.',
      conditionNoApi:
        '{mod} встановлено, але він ще не приймає стани від інших Mod, тому стан не застосовано.',
      configBroken:
        '{trap}: не вдається прочитати налаштування пастки ({detail}). Відкрийте TrapMaker, щоб їх виправити.',
      configFallback:
        '{trap}: не вдається прочитати налаштування пастки ({detail}). Використано останні робочі налаштування.',
      delayedGone: 'Відкладену пастку ({id}) видалено до спрацювання.',
      error: 'Щось пішло не так: {error}',
      fxFailed: 'Не вдалося відтворити спецефект «{fx}»: {error}',
      indicatorFailed: 'Не вдалося намалювати коло помітненої пастки: {error}',
      listenerFailed: 'Mod, що слухає подію «{event}», не спрацював: {error}',
      loop: '{trap} уже спрацьовує, тож ланцюг зупинився тут.',
      tooDeep: 'Ланцюг на {trap} має глибину {depth} пасток, тож він зупинився тут.',
      marketplaceImage:
        '{name} використовує зображення з маркетплейсу, тому його бік не можна змінити.',
      noSide: '{name} не має боку {side} (сторін: {count}).',
      outcomeError: '{trap}: тема повідомила про помилку: {error}',
      sceneryMissing: '{trap}: токена декорації {id} більше не існує.',
      soundMissing: 'Немає доріжки музичного автомата «{sound}».',
      taskRefused:
        'TaskAutomation не запустив завдання «{task}» для {trap}. Перевірте, що завдання існує і його можуть запускати Mod.',
      themeFailed: 'Тема пасток {theme} не спрацювала: {error}',
    },
    state: {
      armed: 'Заряджена',
      disabled: 'Вимкнено',
      revealed: 'Розкрита',
      noticed: 'Помічена',
      waiting: 'Чекає затримки',
    },
    sections: {
      core: 'Пастка',
      trigger: 'Спрацювання',
      activation: 'Коли спрацьовує',
      detection: 'Виявлення і розкриття',
      actions: 'Дії',
      scenery: 'Декорації',
      companions: 'Інші Mod',
      theme: 'Тема: {theme}',
    },
    hints: {
      trigger: 'Щоб використати лінії для спрацювання, виберіть лінії, а потім «Вибрані лінії».',
      area: 'Щоб використати фігури як зону, виберіть залиті замкнені фігури, а потім «Вибрані фігури».',
      tokensTarget: 'Для цілі «Обрані токени» виберіть токени перед натисканням кнопки.',
      scenery:
        'Виберіть токени декорацій, потім натисніть «Сховати», «Показати» або «Бік». Декорації змінюються раз за спрацювання.',
    },
    props: {
      name: 'Назва',
      type: 'Тип',
      message: 'Повідомлення',
      disabled: 'Вимкнено',
      gmOnly: 'Лише для GM',
      notes: 'Таємні нотатки',
      triggerPaths: 'Зона спрацювання',
      stopAt: 'Зупиняти токени',
      ignores: 'Ігноровані токени',
      flying: 'Діє на літаючих',
      delay: 'Затримка',
      effectShape: 'Зона дії',
      effectDistance: 'Радіус вибуху',
      fx: 'Спецефекти',
      sound: 'Звук',
      triggers: 'Ланцюгові пастки',
      destroyable: 'Видалити після',
      searchDist: 'Відстань пошуку',
      detectMessage: 'Повідомлення при виявленні',
      revealOpts: 'Розкриття',
      revealArt: 'Зображення розкриття',
      tokenMod: 'TokenMod',
      api: 'Команди API',
      task: 'Завдання',
      condition: 'Стан',
      locks: 'Пов’язані замки',
      areaOfEffect: 'Зона ефекту',
      kaboom: 'KABOOM',
    },
    prompts: {
      name: 'Назва пастки',
      type: 'Тип пастки (пастка або небезпека або прихований ворог)',
      message: 'Повідомлення при спрацюванні',
      disabled: 'Вимкнено?',
      gmOnly: 'Показувати лише GM?',
      notes: 'Таємні нотатки для GM',
      triggerPaths: 'Зона спрацювання',
      stopAt: 'Де зупиняються токени',
      ignores: 'Ігноровані токени',
      flying: 'Діє на літаючі токени?',
      delay: 'Затримка в секундах (порожньо — без затримки)',
      effectShape: 'Зона дії',
      effectDistance: 'Радіус вибуху',
      fxName: 'Назва спецефекту (порожньо — без нього)',
      fxOffset: 'Зсув початку ефекту [x y] у клітинках (необов’язково)',
      fxDirection: 'Напрямок ефекту [x y] у клітинках (необов’язково)',
      sound: 'Доріжка музичного автомата',
      triggers: 'Ланцюгові пастки',
      destroyable: 'Видалити пастку після спрацювання?',
      searchDist: 'Відстань пасивного пошуку (порожньо — без обмеження)',
      detectMessage: 'Повідомлення коли персонаж помічає пастку',
      revealActivate: 'Розкривати при спрацюванні?',
      revealDetect: 'Розкривати коли помічено?',
      revealLayer: 'На який шар розкривати?',
      revealArt: 'Зображення після розкриття',
      tokenMod: 'Аргументи TokenMod (порожньо — без них)',
      target: 'Виконати для',
      when: 'Виконати коли',
      api: 'Команди API (розділяйте ;;)',
      sceneryReset: 'Скасовувати при перезарядці пастки?',
      side: 'Номер боку',
      task: 'Завдання TaskAutomation (порожньо — без нього)',
      conditionName: 'Стан (порожньо — без нього)',
      conditionRounds: 'Раунди (порожньо — доки не знімуть)',
      locks: 'Пов’язані замки',
      lockMargin: 'Спрацьовує коли злам провалено щонайменше на (0 — будь-який провал)',
      aoeName: 'Зона ефекту',
      aoeDirection: 'Напрямок [x y] у клітинках (необов’язково)',
      kaboomPower: 'Сила KABOOM',
      kaboomRadius: 'Радіус KABOOM',
      kaboomType: 'Тип KABOOM (необов’язково)',
      kaboomScatter: 'Розкидати?',
      confirmReset: 'Повернути всі налаштування до типових?',
    },
    choices: {
      yes: 'Так',
      no: 'Ні',
      selfRectangle: 'Цей токен (прямокутник)',
      selfCircle: 'Цей токен (коло)',
      selectedLines: 'Вибрані лінії',
      none: 'Немає',
      selectedTokens: 'Вибрані токени',
      selectedTraps: 'Вибрані пастки',
      selectedLocks: 'Вибрані двері та вікна',
      self: 'Цей токен',
      burst: 'Вибух',
      selectedShapes: 'Вибрані фігури',
    },
    values: {
      none: 'Немає',
      lines: 'Ліній: {count}',
      selfRectangle: 'Цей токен (прямокутник)',
      selfCircle: 'Цей токен (коло)',
      stop: {
        center: 'У центрі',
        edge: 'На краю',
        none: 'Не зупиняти',
      },
      tokens: 'Токенів: {count}',
      seconds: '{n} с',
      area: {
        self: 'Цей токен',
        burst: 'Вибух',
      },
      shapes: 'Фігур: {count}',
      traps: 'Пасток: {count}',
      reveal: 'При спрацюванні: {activate} • Коли помічено: {detect} • Шар: {layer}',
      artLinked: 'Токенів зображень: {count}',
      noArt: 'Сам токен пастки',
      rounds: 'Раундів: {n}',
      untilRemoved: 'Доки не знімуть',
      lock: 'провал на {margin}+',
    },
    layers: {
      map: 'Мапа',
      objects: 'Токени',
    },
    targets: {
      victims: 'Кожна жертва',
      once: 'Один раз',
      trigger: 'Токен, що активував пастку',
      trap: 'Токен пастки',
      tokens: 'Обрані токени',
    },
    when: {
      always: 'Завжди',
      affected: 'Зазнав дії',
      hit: 'Влучання',
      miss: 'Промах',
      saveFailed: 'Провалив рятівний кидок',
      savePassed: 'Пройшов рятівний кидок',
    },
    scenery: {
      hide: 'Сховати токени ({count})',
      reveal: 'Показати токени ({count}) на шарі {layer}',
      side: 'Повернути токени ({count}) на бік {side}',
      resets: 'скасовується при перезарядці',
    },
    buttons: {
      activate: 'Активувати',
      rearm: 'Перезарядити',
      resetDetection: 'Скинути виявлення',
      refresh: 'Оновити',
      menu: 'Меню',
      restoreSettings: 'Відновити останні робочі налаштування',
      remove: 'Прибрати',
      sceneryHide: 'Сховати',
      sceneryReveal: 'Показати',
      scenerySide: 'Бік',
      trapMaker: 'TrapMaker',
      traps: 'Пастки',
      checkPage: 'Перевірити сторінку',
      pending: 'Відкладені',
      settings: 'Налаштування',
      help: 'Довідка',
      edit: 'Змінити',
      fire: 'Спрацювати зараз',
      drop: 'Скасувати',
      change: 'Змінити',
      resetSettings: 'Скинути налаштування',
      recreate: 'Створити знову',
      rearmAll: 'Перезарядити й скинути виявлення',
      rebuild: 'Створити роздатки заново',
    },
    menu: {
      page: 'Ця сторінка',
      traps: 'Пастки',
      armed: 'Заряджені',
      noticed: 'Помічені',
      pending: 'Відкладені',
      theme: 'Тема',
      companions: 'Інші Mod',
      hint: 'Виберіть токен і натисніть {macro}, щоб налаштувати пастку.',
      noTraps: 'На цій сторінці ще немає пасток.',
      checked: 'Перевірено пасток: {traps}. Проблем: {problems}.',
      noPending: 'Немає відкладених пасток, що чекають.',
      overdue: 'Прострочено (пісочницю перезапущено)',
    },
    settings: {
      language: 'Мова',
      announcer: 'Ім’я оповідача',
      indicator: 'Позначка помітненої пастки',
      indicatorColour: 'Колір позначки (#rrggbb)',
      maxChainDepth: 'Найдовший ланцюг пасток',
      outcomeTimeout: 'Секунди очікування результату теми',
      diagnostics: 'Попередження про проблеми',
      restartDelayed: 'Відкладені пастки після перезапуску',
    },
    settingValues: {
      indicator: {
        circle: 'Коло і пінг',
        ping: 'Лише пінг',
        none: 'Немає',
      },
      diagnostics: {
        gm: 'Шепотіти GM',
        off: 'Лише в журнал',
      },
      restartDelayed: {
        ask: 'Запитати GM',
        activate: 'Активувати їх',
        drop: 'Скасувати їх',
      },
    },
    help: {
      menu: 'Показати меню.',
      trapmaker:
        'Відкрити TrapMaker для вибраного токена й зробити його пасткою, якщо він нею не є.',
      traps: 'Перелічити пастки на цій сторінці.',
      check: 'Перевірити кожну пастку на цій сторінці на відсутні лінії, фігури й токени.',
      activate:
        'Активувати пастку зараз (--now пропускає затримку, --force активує вимкнену пастку).',
      rearm:
        'Перезарядити пастку: сховати те, що вона розкрила, і знову ввімкнути її (--detection також скидає виявлення, --no-scenery залишає декорації як є).',
      reset: 'Скинути виявлення, щоб персонажі знову могли помітити пастку.',
      recreate: 'Створити знову пастку, видалену після спрацювання.',
      pending: 'Перелічити відкладені пастки, що ще чекають.',
      settings: 'Показати налаштування.',
      setSetting: 'Змінити налаштування.',
      lang: 'Змінити мову.',
      journal: 'Створити заново роздатки довідки та панелі команд.',
      help: 'Показати ці команди.',
      more: 'Роздатка «{help}» пояснює кожне налаштування пастки.',
    },
    deck: {
      menuTitle: 'Меню',
      menuDesc:
        'Меню, список пасток, перевірка сторінки, відкладені пастки, налаштування й довідка.',
      selectedTitle: 'Вибрана пастка',
      selectedDesc: 'Спершу виберіть токен пастки.',
      toolsTitle: 'Інструменти',
      toolsDesc: 'Створіть ці роздатки заново після зміни мови.',
      footer: 'Макрос {macro} відкриває TrapMaker. Повний посібник: «{help}».',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Приховані пастки, спрацювання та пасивне виявлення',
      footer: 'Кнопки: «{deck}»',
      overview: {
        heading: 'Огляд',
        body: "It's a Trap! ховає пастки, таємні двері та інші несподіванки на шарі GM. Коли токен проходить через зону спрацювання пастки, пастка спрацьовує: зупиняє токен, показує повідомлення, відтворює звуки й ефекти, змінює декорації та передає кожну жертву темі пасток для атак, рятівних кидків і шкоди. Коли токени рухаються, тема також дає персонажам пасивно помічати пастки. Виберіть токен і натисніть макрос {macro}, щоб налаштувати пастку.",
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Поставте токен на мапу там, де має бути пастка.',
          'Виберіть його й натисніть макрос TrapMaker. Токен переміститься на шар GM і отримає маркер павутини.',
          'У TrapMaker задайте повідомлення, зону спрацювання та що відбувається при спрацюванні.',
          'Проведіть над нею токен, щоб перевірити, або натисніть «Активувати».',
          'Натисніть «Перезарядити», щоб усе повернути й спробувати знову.',
        ],
      },
      trapMaker: {
        heading: 'TrapMaker',
        points: [
          'TrapMaker — це картка налаштувань пастки. Кнопка кожного рядка запитує нове значення.',
          'Кнопки містять ID пастки, тож два GM можуть одночасно редагувати дві пастки.',
          'Кожну зміну перевіряють перед збереженням. Невдала зміна залишає старі налаштування й пояснює чому.',
          'Якщо нотатки GM пошкоджено, TrapMaker про це скаже й запропонує повернути останні робочі налаштування.',
          'Не редагуйте нотатки GM пастки вручну: у них зберігаються її налаштування.',
        ],
      },
      triggers: {
        heading: 'Спрацювання',
        points: [
          'Цей токен (прямокутник або коло): зоною спрацювання є власна площа токена пастки.',
          'Вибрані лінії: виберіть одну або кілька ліній, намальованих на тій самій сторінці, а потім «Вибрані лінії». Токен, що перетинає будь-яку з них, активує пастку.',
          'Немає: пастка ніколи не спрацьовує від руху. Використовуйте для таємних дверей, які можна лише помітити.',
          'Зупиняти токени: у центрі пастки, на краю зони спрацювання або зовсім ні. Пастка із затримкою ніколи не зупиняє токени.',
          'Літаючі токени (маркер fluffy-wing) ігноруються, якщо не ввімкнено «Діє на літаючих».',
          'Затримка: пастка спрацьовує через задану кількість секунд. Поки вона чекає, її вимкнено, і очікування переживає перезапуск пісочниці.',
        ],
      },
      activation: {
        heading: 'Коли спрацьовує',
        points: [
          'Зона дії: цей токен, вибух заданого радіуса або вибрані фігури. Фігури мають бути залиті й замкнені, щоб ловити токени всередині.',
          'Звук, спецефекти, зона ефекту, KABOOM, розкриття, декорації, ланцюгові пастки та одноразові команди виконуються раз за спрацювання, хоч скільки токенів спіймано.',
          'Кожен спійманий токен передається темі, яка кидає його атаки чи рятівні кидки й показує результат.',
          'Лише для GM: повідомлення й результати бачить лише GM, а видимі ефекти пропускаються.',
          'Видалити після: токен пастки видаляється після спрацювання. Перезарядка запропонує створити його знову.',
        ],
      },
      targets: {
        heading: 'Дії та цілі',
        points: [
          'TokenMod і команди API мають ціль: кожна жертва, один раз, токен, що активував пастку, токен пастки або обрані токени.',
          'Команди для кожної жертви можуть чекати на результат: завжди, зазнав дії, влучання, промах, провалив або пройшов рятівний кидок.',
          'Розділяйте кілька команд API за допомогою ;; і використовуйте ключові слова нижче для ID.',
        ],
      },
      scenery: {
        heading: 'Декорації',
        points: [
          'Дії з декораціями змінюють інші токени, коли пастка спрацьовує: ховають їх, показують на шарі мапи чи токенів або повертають на інший бік.',
          'Наприклад, мотузяний міст повертається на зламаний бік. Декорації змінюються один раз, а не для кожної жертви.',
          'Позначте дію «скасовується при перезарядці», щоб повернути токен, коли пастку перезаряджають.',
          'Токени із зображеннями з маркетплейсу не можуть змінювати бік. Спершу завантажте зображення до своєї бібліотеки.',
        ],
      },
      detection: {
        heading: 'Виявлення і розкриття',
        points: [
          'Коли токени рухаються, тема кидає пасивний пошук пасток, які вони бачать у межах відстані пошуку. Стіни закривають огляд.',
          'Помічена пастка отримує коло й пінг, а її лінії спрацювання й фігури стають видимими.',
          'Розкриття переносить пастку (або її зображення) на видимий шар, коли вона спрацьовує або її помічають.',
          'Із зображенням розкриття показується зображення, а токен пастки лишається прихованим і зарядженим.',
          'Скидання виявлення прибирає коло, ховає те, що показало виявлення, і дає персонажам знову помітити пастку.',
        ],
      },
      rearm: {
        heading: 'Перезарядка',
        points: [
          'Перезарядка знову ховає те, що пастка розкрила при спрацюванні, і повертає її на шар GM.',
          'Вона знову вмикає пастку, яку Mod вимкнув на час затримки. Пастка, яку вимкнули ви, лишається вимкненою.',
          'Дії з декораціями, позначені «скасовується при перезарядці», повертають свої токени.',
          '«Перезарядити й скинути виявлення» робить обидва кроки разом.',
        ],
      },
      chains: {
        heading: 'Ланцюгові пастки',
        points: [
          'Ланцюгові пастки спрацьовують разом із цією пасткою.',
          'Пастка, що вже спрацьовує в ланцюгу, пропускається, тож петлі не тривають вічно.',
          'Налаштування «Найдовший ланцюг пасток» зупиняє дуже довгі ланцюги.',
        ],
      },
      companions: {
        heading: 'Інші Mod',
        points: [
          'TokenMod: змінює токени, на які націлена пастка (маркери, смуги, світло).',
          'TaskAutomation: запускає завдання раз за спрацювання. Завдання має працювати як служба GM. Йому передаються пастка, токен, що її активував, і уражені токени.',
          'Condition Tracker 1.3.0 або новіший: додає стан кожному ураженому токену.',
          'Locksmith: пов’язує пастку із замкненими дверима чи вікном. Невдалий злам щонайменше на задану різницю активує її.',
          'ScriptCards: викликайте скрипт дією «Команди API» й передавайте ID ключовими словами.',
          'Combat Encounter Director 1.0.4 або новіший: відкриває, приховує або підсилює вибрані токени командою API, наприклад !ced reveal --ids TARGET_ID.',
          'Areas of Effect і KABOOM: показуються, коли встановлені.',
        ],
      },
      themes: {
        heading: 'Теми пасток',
        points: [
          'Тема пасток додає ігрову систему: атаки, рятівні кидки, шкоду й пасивний пошук.',
          'Установіть тему для своєї системи. Без неї типова тема лише показує повідомлення.',
          'Налаштування теми з’являються в TrapMaker у розділі «Тема».',
          "Теми, написані для It's a Trap! 3, і далі працюють.",
        ],
      },
      keywords: {
        heading: 'Ключові слова команд',
        intro:
          'Команди API можуть використовувати ці ключові слова. Їх замінюють перед надсиланням команди.',
        colKeyword: 'Ключове слово',
        colDesc: 'Замінюється на',
        rows: {
          TRAP_ID: 'ID токена пастки.',
          VICTIM_ID: 'ID токена жертви.',
          VICTIM_CHAR_ID: 'ID персонажа жертви.',
          VICTIM_CHAR_NAME: 'Ім’я персонажа жертви.',
          TARGET_ID:
            'ID токена-цілі (жертва, токен, що активував пастку, пастка або обраний токен).',
          TRIGGER_ID: 'ID токена, що активував пастку.',
          ACTIVATION_ID: 'ID цього спрацювання.',
          AFFECTED_IDS: 'ID усіх уражених токенів через кому.',
          PAGE_ID: 'ID сторінки пастки.',
        },
      },
      commands: {
        heading: 'Команди',
        intro:
          'Ці команди можуть використовувати лише GM. Пастку можна вказати за ID токена або за назвою.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        intro: 'Змінюйте їх у картці налаштувань (!itsatrap settings).',
        colKey: 'Налаштування',
        colDesc: 'Що робить',
        rows: {
          language: 'Мова карток у чаті та роздаткових матеріалів.',
          announcer: 'Ім’я, що показується в повідомленнях пасток у чаті.',
          indicator: 'Як позначається помічена пастка: коло й пінг, лише пінг або нічого.',
          indicatorColour: 'Колір кола помітненої пастки.',
          maxChainDepth: 'Найбільша кількість пасток, яку ланцюг може активувати поспіль.',
          outcomeTimeout:
            'Скільки секунд чекати на результат теми перед діями, що від нього залежать.',
          diagnostics: 'Чи шепотіти про проблеми GM, чи лише записувати їх у журнал.',
          restartDelayed:
            'Що стається з відкладеними пастками, час яких настав, поки пісочниця не працювала.',
        },
      },
      api: {
        heading: 'Для авторів Mod',
        intro: 'Інші Mod можуть використовувати ці функції об’єкта ItsATrap.',
        colFunction: 'Функція',
        colDesc: 'Що робить',
        rows: {
          activate:
            'Активує пастку. Параметри: source, triggerToken, force, immediate, origin. Повертає ID спрацювання.',
          on: 'Слухає події «activated» або «outcome». Повертає функцію, що припиняє слухання.',
          rearm: 'Перезаряджає пастку. Параметри: scenery, detection.',
          resetDetection: 'Дає персонажам знову помітити пастку.',
          lockPickFailed:
            'Повідомляє про невдалий злам ({lockId, tokenId, total, dc}). Активує пов’язані пастки.',
          getTrapsOnPage: 'Повертає заряджені пастки на сторінці.',
          registerTheme: 'Реєструє тему пасток.',
        },
        events: [
          'activated: надсилається раз за спрацювання з ID спрацювання, пасткою, сторінкою, джерелом, токеном, що активував пастку, та ураженими токенами.',
          'outcome: надсилається для кожної цілі, коли тема повідомляє результат: hit, miss, saveFailed, savePassed, affected, unavailable або error, зі шкодою та її типами.',
          '!itsatrap activate, rearm і reset також можуть надсилати Mod.',
        ],
      },
      upgrading: {
        heading: 'Оновлення з 3.x',
        points: [
          'Пастки зберігають свої налаштування: вони лишаються в нотатках GM, а маркери cobweb, interdiction, fluffy-wing і bleeding-eye означають те саме, що й раніше.',
          'Звук, ефекти, TokenMod і команди API та ланцюгові пастки тепер виконуються раз за спрацювання, а не для кожної жертви. Команди API, що використовують VICTIM_ID, і далі виконуються для кожної жертви.',
          'Макрос TrapMaker тепер надсилає !itsatrap trapmaker. Старі макроси й кнопки працюють і далі.',
          'Теми пасток для 3.x і далі працюють.',
        ],
      },
      troubleshooting: {
        heading: 'Усунення проблем',
        points: [
          'ERROR: invalid TrapEffect JSON: нотатки GM змінено вручну або іншим Mod. Відкрийте TrapMaker і натисніть «Відновити» або налаштуйте пастку знову.',
          'Нічого не стається, коли токен рухається: перевірте, що пастка на шарі GM, має маркер павутини й не вимкнена, а також що встановлено Token Collisions, Path Math і Vector Math.',
          'Вибрані лінії або фігури відхилено: це мають бути малюнки на тій самій сторінці, а фігури мають бути залиті й замкнені.',
          'Використовуйте !itsatrap check, щоб побачити проблеми на сторінці.',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Змініть мову командою !itsatrap lang і кодом із цієї таблиці.',
        colLanguage: 'Мова',
        colNative: 'Власна назва',
        colCode: 'Код',
      },
      credits: {
        heading: 'Автори',
        original: 'Автор',
        jumpgate: 'Підтримка Jumpgate',
        maintainer: 'Версія 4',
        support: 'Повідомляйте про проблеми на форумах Roll20 або на GitHub.',
      },
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  const LOCALE_DEFINITIONS = Object.freeze([
    {
      code: 'af',
      name: 'Afrikaans',
      direction: 'ltr',
      translationFile: 'locale/af.js',
      flag: '🇿🇦',
      flagLabel: 'Flag of South Africa',
    },
    {
      code: 'ca',
      name: 'Catalan',
      nativeName: 'Català',
      direction: 'ltr',
      translationFile: 'locale/ca.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'zh-TW',
      name: 'Chinese (Traditional)',
      nativeName: '正體中文',
      direction: 'ltr',
      translationFile: 'locale/zh-TW.js',
      aliases: ['zh'],
      flag: '🇹🇼',
      flagLabel: 'Flag of Taiwan',
    },
    {
      code: 'cs',
      name: 'Czech',
      nativeName: 'Čeština',
      direction: 'ltr',
      translationFile: 'locale/cs.js',
      flag: '🇨🇿',
      flagLabel: 'Flag of Czechia',
    },
    {
      code: 'da',
      name: 'Danish',
      nativeName: 'Dansk',
      direction: 'ltr',
      translationFile: 'locale/da.js',
      flag: '🇩🇰',
      flagLabel: 'Flag of Denmark',
    },
    {
      code: 'nl',
      name: 'Dutch',
      nativeName: 'Nederlands',
      direction: 'ltr',
      translationFile: 'locale/nl.js',
      flag: '🇳🇱',
      flagLabel: 'Flag of the Netherlands',
    },
    {
      code: 'en-US',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
      translationFile: 'locale/en-US.js',
      aliases: ['en'],
      flag: '🇺🇸',
      flagLabel: 'Flag of the United States',
    },
    {
      code: 'fi',
      name: 'Finnish',
      nativeName: 'Suomeksi',
      direction: 'ltr',
      translationFile: 'locale/fi.js',
      flag: '🇫🇮',
      flagLabel: 'Flag of Finland',
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      direction: 'ltr',
      translationFile: 'locale/fr.js',
      flag: '🇫🇷',
      flagLabel: 'Flag of France',
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      direction: 'ltr',
      translationFile: 'locale/de.js',
      flag: '🇩🇪',
      flagLabel: 'Flag of Germany',
    },
    {
      code: 'el',
      name: 'Greek',
      nativeName: 'Ελληνικά',
      direction: 'ltr',
      translationFile: 'locale/el.js',
      flag: '🇬🇷',
      flagLabel: 'Flag of Greece',
    },
    {
      code: 'he',
      name: 'Hebrew',
      nativeName: 'עברית',
      direction: 'rtl',
      translationFile: 'locale/he.js',
      flag: '🇮🇱',
      flagLabel: 'Flag of Israel',
    },
    {
      code: 'hu',
      name: 'Hungarian',
      nativeName: 'Magyar',
      direction: 'ltr',
      translationFile: 'locale/hu.js',
      flag: '🇭🇺',
      flagLabel: 'Flag of Hungary',
    },
    {
      code: 'it',
      name: 'Italian',
      nativeName: 'Italiano',
      direction: 'ltr',
      translationFile: 'locale/it.js',
      flag: '🇮🇹',
      flagLabel: 'Flag of Italy',
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      direction: 'ltr',
      translationFile: 'locale/ja.js',
      flag: '🇯🇵',
      flagLabel: 'Flag of Japan',
    },
    {
      code: 'ko',
      name: 'Korean',
      nativeName: '한국어',
      direction: 'ltr',
      translationFile: 'locale/ko.js',
      flag: '🇰🇷',
      flagLabel: 'Flag of South Korea',
    },
    {
      code: 'pl',
      name: 'Polish',
      nativeName: 'Polski',
      direction: 'ltr',
      translationFile: 'locale/pl.js',
      flag: '🇵🇱',
      flagLabel: 'Flag of Poland',
    },
    {
      code: 'pt-PT',
      name: 'Portuguese (Portugal)',
      nativeName: 'Português - Portugal',
      direction: 'ltr',
      translationFile: 'locale/pt-PT.js',
      aliases: ['pt'],
      flag: '🇵🇹',
      flagLabel: 'Flag of Portugal',
    },
    {
      code: 'pt-BR',
      name: 'Portuguese (Brazil)',
      nativeName: 'Português - Brasil',
      direction: 'ltr',
      translationFile: 'locale/pt-BR.js',
      flag: '🇧🇷',
      flagLabel: 'Flag of Brazil',
    },
    {
      code: 'ru',
      name: 'Russian',
      nativeName: 'Русский',
      direction: 'ltr',
      translationFile: 'locale/ru.js',
      flag: '🇷🇺',
      flagLabel: 'Flag of Russia',
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      direction: 'ltr',
      translationFile: 'locale/es.js',
      flag: '🇪🇸',
      flagLabel: 'Flag of Spain',
    },
    {
      code: 'sv',
      name: 'Swedish',
      nativeName: 'Svenska',
      direction: 'ltr',
      translationFile: 'locale/sv.js',
      flag: '🇸🇪',
      flagLabel: 'Flag of Sweden',
    },
    {
      code: 'tr',
      name: 'Turkish',
      nativeName: 'Türkçe',
      direction: 'ltr',
      translationFile: 'locale/tr.js',
      flag: '🇹🇷',
      flagLabel: 'Flag of Turkey',
    },
    {
      code: 'uk',
      name: 'Ukrainian',
      nativeName: 'Українська',
      direction: 'ltr',
      translationFile: 'locale/uk.js',
      flag: '🇺🇦',
      flagLabel: 'Flag of Ukraine',
    },
  ]);

  const SUPPORTED_LOCALES = Object.freeze(LOCALE_DEFINITIONS.map(({ code }) => code));
  const VALID_LOCALES = new Set(SUPPORTED_LOCALES);
  const LOCALE_ALIASES = Object.freeze(
    LOCALE_DEFINITIONS.reduce((aliases, locale) => {
      for (const alias of locale.aliases || []) {
        aliases[alias] = locale.code;
      }
      return aliases;
    }, {})
  );
  const LOCALE_LABELS = Object.freeze(
    LOCALE_DEFINITIONS.reduce((labels, locale) => {
      const displayName = locale.nativeName
        ? `${locale.code} - ${locale.name} (${locale.nativeName})`
        : `${locale.code} - ${locale.name}`;
      labels[locale.code] = displayName;
      return labels;
    }, {})
  );
  SUPPORTED_LOCALES.map((code) => LOCALE_LABELS[code]).join(' / ');

  const TRANSLATIONS = {
    af: localeAf,
    ca: localeCa,
    'zh-TW': localeZhTW,
    cs: localeCs,
    da: localeDa,
    nl: localeNl,
    'en-US': localeEnUS,
    fi: localeFi,
    fr: localeFr,
    de: localeDe,
    el: localeEl,
    he: localeHe,
    hu: localeHu,
    it: localeIt,
    ja: localeJa,
    ko: localeKo,
    pl: localePl,
    'pt-PT': localePtPT,
    'pt-BR': localePtBR,
    ru: localeRu,
    es: localeEs,
    sv: localeSv,
    tr: localeTr,
    uk: localeUk,
  };

  /**
   * Returns the canonical locale for a supported locale string or alias.
   * Matching is case-insensitive after exact matches are checked.
   *
   * @param {string} lang Locale string or alias (e.g. 'en', 'fr', 'zh-TW').
   * @returns {string} Canonical locale code, or an empty string when unsupported.
   */
  function normalizeLocale(lang) {
    const s = typeof lang === 'string' ? lang.trim() : '';
    if (VALID_LOCALES.has(s)) {
      return s;
    }
    if (LOCALE_ALIASES[s]) {
      return LOCALE_ALIASES[s];
    }
    const normalized = s.toLowerCase();
    const found = Array.from(VALID_LOCALES).find((locale) => locale.toLowerCase() === normalized);
    return (
      found ||
      Object.entries(LOCALE_ALIASES).find(([alias]) => alias.toLowerCase() === normalized)?.[1] ||
      ''
    );
  }

  /**
   * Returns a valid canonical locale, falling back to the default when unsupported.
   *
   * @param {string} lang Locale string to validate.
   * @returns {string} Validated canonical locale.
   */
  function getLocale(lang) {
    return normalizeLocale(lang) || DEFAULT_LOCALE;
  }

  /**
   * Navigates a nested object following dot-separated key path segments.
   *
   * @param {object} obj Root object.
   * @param {string[]} parts Key path segments.
   * @returns {*} Value at the path, or undefined.
   */
  function getNestedValue(obj, parts) {
    let current = obj;
    for (const part of parts) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[part];
    }
    return current;
  }

  /**
   * Returns the raw translated value (string, array or object) for a key,
   * falling back to en-US when the key is missing in the requested locale.
   *
   * @param {string} key Dot-separated translation key.
   * @param {string} locale Locale code.
   * @returns {*} Raw value, or undefined when not found.
   */
  function tRaw(key, locale) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    const value = getNestedValue(TRANSLATIONS[lang], parts);
    return value === undefined && lang !== DEFAULT_LOCALE
      ? getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts)
      : value;
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    const lang = getLocale(locale);
    const def = LOCALE_DEFINITIONS.find((d) => d.code === lang);
    return def?.direction === 'rtl' ? 'direction:rtl;text-align:right;' : '';
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale.
   * No HTML escaping is performed — callers must pre-escape HTML-unsafe values.
   *
   * @param {string} key Dot-separated translation key (e.g. 'errors.noTokensSelected').
   * @param {string} locale Locale code.
   * @param {object} [vars] Interpolation variables mapped to {placeholder} names.
   * @returns {string} Translated and interpolated string. Returns the key when not found.
   */
  function t(key, locale, vars = {}) {
    const lang = getLocale(locale);
    const parts = key.split('.');
    let value = getNestedValue(TRANSLATIONS[lang], parts);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = getNestedValue(TRANSLATIONS[DEFAULT_LOCALE], parts);
    }

    if (typeof value !== 'string') {
      return key;
    }

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  // Persistent state: state.ItsATrap. 3.x kept noticedTraps and userOptions
  // here; both keep their names so a game can go back to 3.13.
  //
  // Trap settings stay in each trap token's GM notes (as in 3.x), because trap
  // themes read and write them there. State holds what the Mod did to the map,
  // so Reset Detection and Re-arm can undo it.

  /**
   * Returns a fresh, empty state.
   *
   * @returns {object} State.
   */
  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: SCRIPT_VERSION,
      settings: { ...DEFAULT_SETTINGS },
      // Trap ID → true when a character has spotted the trap (3.x name).
      noticedTraps: {},
      // 3.x's One-Click options, kept in step with settings.
      userOptions: { announcer: DEFAULT_SETTINGS.announcer, revealTrapsToMap: false },
      // Trap ID → the last trap settings that read correctly (JSON text).
      lastGood: {},
      // Trap ID → IDs of the circles drawn when the trap was spotted.
      indicators: {},
      // Trap ID → objects moved by a reveal: [{id, type, layer, via}] (via: detect|activate).
      reveals: {},
      // Trap ID → why the Mod switched the trap off ({by, at}).
      disarmed: {},
      // Trap ID → token ID → how scenery looked before the trap changed it.
      scenery: {},
      // Activation ID → a delayed activation still to fire.
      pending: {},
      // Trap ID → a copy of a trap token deleted after it went off.
      deleted: {},
      // Most recent activations, newest last.
      recent: [],
      notices: {},
    };
  }

  /**
   * Returns the Mod's state branch, creating it when missing.
   *
   * @returns {object} State.
   */
  function getState() {
    if (!isRecord(state[STATE_KEY])) {
      state[STATE_KEY] = createDefaultState();
    }
    return state[STATE_KEY];
  }

  /**
   * Brings stored state up to the current schema, keeping everything 3.x saved.
   *
   * @returns {{fresh: boolean, upgraded: boolean}} What happened.
   */
  function initialiseState() {
    const existing = state[STATE_KEY];
    const fresh = !isRecord(existing);
    const s = fresh ? createDefaultState() : existing;
    const upgraded = !fresh && !s.schemaVersion;
    const defaults = createDefaultState();
    for (const [key, value] of Object.entries(defaults)) {
      if (key === 'settings') {
        continue;
      }
      if (Array.isArray(value)) {
        if (!Array.isArray(s[key])) {
          s[key] = value;
        }
      } else if (isRecord(value)) {
        if (!isRecord(s[key])) {
          s[key] = value;
        }
      } else if (s[key] === undefined) {
        s[key] = value;
      }
    }
    s.settings = cleanSettings(s.settings, s.userOptions);
    s.userOptions.announcer = s.settings.announcer;
    s.schemaVersion = SCHEMA_VERSION;
    s.version = SCRIPT_VERSION;
    s.recent = s.recent.slice(-RECENT_ACTIVATIONS);
    state[STATE_KEY] = s;
    return { fresh, upgraded };
  }

  /**
   * Cleans stored settings, filling gaps with defaults. 3.x's announcer option
   * is carried over.
   *
   * @param {*} raw Stored settings.
   * @param {*} legacy 3.x userOptions.
   * @returns {object} Clean settings.
   */
  function cleanSettings(raw, legacy) {
    const r = isRecord(raw) ? raw : {};
    const out = { ...DEFAULT_SETTINGS };
    if (isRecord(legacy) && toText(legacy.announcer)) {
      out.announcer = toText(legacy.announcer);
    }
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (r[key] === undefined) {
        continue;
      }
      const value = normaliseSetting(key, r[key]);
      if (value !== undefined) {
        out[key] = value;
      }
    }
    return out;
  }

  /**
   * Checks one setting value.
   *
   * @param {string} key Setting name.
   * @param {*} raw Value.
   * @returns {*} Clean value, or undefined when it is not allowed.
   */
  function normaliseSetting(key, raw) {
    if (!(key in DEFAULT_SETTINGS)) {
      return undefined;
    }
    if (key === 'language') {
      return getLocale(raw);
    }
    if (SETTING_CHOICES[key]) {
      const text = toText(raw).toLowerCase();
      return SETTING_CHOICES[key].includes(text) ? text : undefined;
    }
    if (NUMBER_SETTINGS[key]) {
      const n = toNumber(raw);
      return n === null ? undefined : clamp(Math.round(n), ...NUMBER_SETTINGS[key]);
    }
    if (key === 'indicatorColour') {
      const text = toText(raw);
      return /^#[0-9a-f]{6}$/i.test(text) ? text.toLowerCase() : undefined;
    }
    const text = toText(raw);
    return text ? text : undefined;
  }

  /**
   * Returns the current settings.
   *
   * @returns {object} Settings.
   */
  function getSettings() {
    return getState().settings;
  }

  /**
   * Changes one setting.
   *
   * @param {string} key Setting name.
   * @param {*} raw New value.
   * @returns {*} The stored value, or undefined when rejected.
   */
  function setSetting(key, raw) {
    const value = normaliseSetting(key, raw);
    if (value === undefined) {
      return undefined;
    }
    const s = getState();
    s.settings[key] = value;
    if (key === 'announcer') {
      s.userOptions.announcer = value;
    }
    return value;
  }

  /**
   * Puts every setting back to its default.
   *
   * @returns {void}
   */
  function resetSettings() {
    const s = getState();
    s.settings = { ...DEFAULT_SETTINGS };
    s.userOptions.announcer = DEFAULT_SETTINGS.announcer;
  }

  /**
   * Returns the GM's language.
   *
   * @returns {string} Locale code.
   */
  function getLang() {
    return getLocale(getSettings().language);
  }

  /**
   * Applies One-Click useroptions that the GM changed since the last start.
   *
   * @returns {void}
   */
  function applyGlobalConfig() {
    const config =
      typeof globalconfig !== 'undefined' && globalconfig ? globalconfig.itsatrap : null;
    if (!isRecord(config)) {
      return;
    }
    const s = getState();
    const seen = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (config[key] === undefined || seen[key] === config[key]) {
        continue;
      }
      seen[key] = config[key];
      setSetting(key, config[key]);
    }
    s.notices.useroptions = seen;
  }

  /**
   * Remembers an activation.
   *
   * @param {object} record Activation summary.
   * @returns {void}
   */
  function rememberActivation(record) {
    const s = getState();
    s.recent.push(record);
    if (s.recent.length > RECENT_ACTIVATIONS) {
      s.recent.splice(0, s.recent.length - RECENT_ACTIVATIONS);
    }
  }

  /**
   * Forgets everything stored about a trap (after it is deleted for good).
   *
   * @param {string} trapId Trap token ID.
   * @param {object} [options] Options.
   * @param {boolean} [options.keepDeleted=false] Keep the deleted-trap copy.
   * @returns {void}
   */
  function forgetTrap(trapId, { keepDeleted = false } = {}) {
    const s = getState();
    for (const key of [
      'noticedTraps',
      'lastGood',
      'indicators',
      'reveals',
      'disarmed',
      'scenery',
    ]) {
      delete s[key][trapId];
    }
    if (!keepDeleted) {
      delete s.deleted[trapId];
    }
  }

  // GM diagnostics: problems the GM can fix (a missing shape, a companion Mod
  // that refused a command, a theme error). Each one is whispered as a warning
  // and logged; the same message is not repeated within a few seconds.

  const recent = new Map();
  const REPEAT_MS = 5000;

  /**
   * Tells the GM about a problem and logs it.
   *
   * @param {string} key Translation key of the message.
   * @param {object} [vars] Message values.
   * @param {Error} [err] The error, logged with its stack.
   * @returns {void}
   */
  function diagnose(key, vars = {}, err) {
    let lang = 'en-US';
    let quiet = false;
    try {
      lang = getLang();
      quiet = getSettings().diagnostics === 'off';
    } catch {
      // State not ready yet.
    }
    const text = t(key, lang, vars);
    log(`${SCRIPT_NAME}: ${t(key, 'en-US', vars)}${err?.stack ? `\n${err.stack}` : ''}`);
    if (quiet) {
      return;
    }
    const now = Date.now();
    if (recent.has(text) && now - recent.get(text) < REPEAT_MS) {
      return;
    }
    recent.set(text, now);
    whisperWarning(null, text);
  }

  // 3.x's ItsATrap.Chat: trap themes send their HTML through these, spoken by
  // the announcer ("Admiral Ackbar" unless the GM changes it).

  /**
   * Returns the announcer's name.
   *
   * @returns {string} Name.
   */
  function getAnnouncer() {
    try {
      return getSettings().announcer || 'Admiral Ackbar';
    } catch {
      return 'Admiral Ackbar';
    }
  }

  /**
   * Sends a message to everyone, spoken by the announcer.
   *
   * @param {string} msg Message HTML.
   * @returns {void}
   */
  function broadcastAsAnnouncer(msg) {
    sendChat(getAnnouncer(), String(msg));
  }

  /**
   * Whispers a message to the GM (3.x speaker name kept for chat filters).
   *
   * @param {string} msg Message HTML.
   * @returns {void}
   */
  function whisperGM(msg) {
    sendChat('Its A Trap! script', `/w gm ${msg}`);
  }

  /**
   * Tells the GM about an error and logs its stack.
   *
   * @param {Error|string} err Error.
   * @returns {void}
   */
  function reportError(err) {
    const message = err?.message || String(err);
    diagnose('diagnostics.error', { error: message }, err instanceof Error ? err : undefined);
  }

  const Chat = Object.freeze({
    broadcast: broadcastAsAnnouncer,
    whisperGM,
    error: reportError,
    getAnnouncer,
  });

  // A trap's settings: JSON in the trap token's GM notes, as in 3.x, because
  // trap themes read and write them there.
  //
  // 3.x failed with "invalid TrapEffect JSON" whenever the notes were not plain
  // JSON. Jumpgate's GM notes editor wraps text in <p> tags and turns quotes
  // into &quot;, and Legacy stored notes URI-encoded, so the reader below tries
  // each form. The last settings that read correctly are kept in state, so a bad
  // edit never loses a trap.

  /**
   * Removes HTML tags. Only real tags are removed (a letter after "<"), so text
   * such as "a < b" inside a message is kept.
   *
   * @param {string} text Text.
   * @returns {string} Text without tags.
   */
  function stripTags(text) {
    return text
      .replaceAll(/<br\s*\/?>/gi, ' ')
      .replaceAll(/<\/p>\s*<p[^>]*>/gi, ' ')
      .replaceAll(/<\/?[a-z][^>]*>/gi, '');
  }

  /**
   * Returns the forms the notes may be stored in, most likely first.
   *
   * @param {string} notes Raw GM notes.
   * @returns {string[]} Candidate JSON texts.
   */
  function candidates(notes) {
    const out = [];
    const add = (text) => {
      const clean = decodeEntities(stripTags(text)).replaceAll(' ', ' ').trim();
      if (!out.includes(clean)) {
        out.push(clean);
      }
    };
    add(notes);
    try {
      add(decodeURIComponent(notes));
    } catch {
      // Not URI-encoded.
    }
    try {
      add(unescape(notes));
    } catch {
      // Not escaped.
    }
    // Some editors turn straight quotes into curly ones.
    for (const text of [...out]) {
      if (/[“”]/.test(text)) {
        add(text.replaceAll(/[“”]/g, '"'));
      }
    }
    return out;
  }

  /**
   * Describes where JSON.parse gave up, for the GM.
   *
   * @param {string} text JSON text.
   * @param {Error} err Parse error.
   * @returns {{position: number|null, near: string}} Where and nearby text.
   */
  function whereFailed(text, err) {
    const match = /position (\d+)/i.exec(String(err?.message));
    const position = match ? Number(match[1]) : null;
    const near =
      position === null ? text.slice(0, 40) : text.slice(Math.max(0, position - 20), position + 20);
    return { position, near };
  }

  /**
   * Reads a trap's settings from its GM notes.
   *
   * @param {object} trap Trap token.
   * @returns {{ok: boolean, config: object, error?: object, text?: string}} Result.
   */
  function parseConfig(trap) {
    const notes = toText(trap.get('gmnotes'));
    if (!notes) {
      return { ok: true, config: {}, text: '' };
    }
    let firstError = null;
    for (const text of candidates(notes)) {
      if (!text) {
        return { ok: true, config: {}, text: '' };
      }
      try {
        const config = JSON.parse(text);
        if (!isRecord(config)) {
          firstError = firstError || { key: 'config.notObject' };
          continue;
        }
        return { ok: true, config, text };
      } catch (err) {
        firstError = firstError || { key: 'config.badJson', vars: whereFailed(text, err) };
      }
    }
    return { ok: false, config: {}, error: firstError };
  }

  /**
   * Reads a trap's settings. When the notes cannot be read, the last settings
   * that read correctly are used instead.
   *
   * @param {object} trap Trap token.
   * @returns {{config: object, ok: boolean, fallback: boolean, error?: object}} Result.
   */
  function readConfig(trap) {
    const result = parseConfig(trap);
    const s = getState();
    if (result.ok) {
      const text = JSON.stringify(result.config);
      if (s.lastGood[trap.id] !== text) {
        s.lastGood[trap.id] = text;
      }
      return { config: result.config, ok: true, fallback: false };
    }
    const saved = s.lastGood[trap.id];
    if (saved) {
      try {
        return { config: JSON.parse(saved), ok: false, fallback: true, error: result.error };
      } catch {
        // Fall through.
      }
    }
    return { config: {}, ok: false, fallback: false, error: result.error };
  }

  /**
   * Puts a trap's last good settings back into its GM notes.
   *
   * @param {object} trap Trap token.
   * @returns {boolean} True when there were settings to put back.
   */
  function restoreLastGood(trap) {
    const saved = getState().lastGood[trap.id];
    if (!saved) {
      return false;
    }
    trap.set('gmnotes', saved);
    return true;
  }

  const isString = (v) => v === undefined || typeof v === 'string';
  const isBool = (v) => v === undefined || typeof v === 'boolean';
  const isIdList = (v) =>
    v === undefined || (Array.isArray(v) && v.every((id) => typeof id === 'string'));
  const isNumberish = (v) => v === undefined || v === '' || toNumber(v) !== null;
  const isVector = (v) =>
    v === undefined || (Array.isArray(v) && v.length >= 2 && v.every((n) => toNumber(n) !== null));
  const oneOf = (list) => (v) => v === undefined || list.includes(v);

  // Checks for the fields the core reads. Theme fields are left to the theme.
  const FIELD_CHECKS = {
    type: isString,
    message: isString,
    notes: isString,
    detectMessage: isString,
    sound: isString,
    tokenMod: isString,
    gmOnly: isBool,
    destroyable: isBool,
    revealWhenSpotted: isBool,
    delay: isNumberish,
    searchDist: isNumberish,
    stopAt: oneOf(['center', 'edge', 'none']),
    revealLayer: oneOf(['map', 'objects', '', null]),
    triggerPaths: (v) => v === undefined || v === 'none' || isIdList(v),
    effectShape: (v) =>
      v === undefined ||
      ['self', 'burst', 'circle', 'rectangle', 'square'].includes(v) ||
      (Array.isArray(v) && v.every((id) => typeof id === 'string')),
    ignores: isIdList,
    triggers: (v) => v === undefined || typeof v === 'string' || isIdList(v),
    api: (v) => v === undefined || typeof v === 'string' || isIdList(v),
    fx: (v) =>
      v === undefined ||
      (isRecord(v) && typeof v.name === 'string' && isVector(v.offset) && isVector(v.direction)),
    areaOfEffect: (v) =>
      v === undefined || (isRecord(v) && typeof v.name === 'string' && isVector(v.direction)),
    kaboom: (v) => v === undefined || isRecord(v),
    tokenModTarget: oneOf(TOKENMOD_TARGETS),
    tokenModTokens: isIdList,
    tokenModWhen: oneOf(WHEN_LIST),
    apiTarget: oneOf(COMMAND_TARGETS),
    apiTokens: isIdList,
    apiWhen: oneOf(WHEN_LIST),
    reveal: (v) =>
      v === undefined ||
      (isRecord(v) &&
        isIdList(v.art) &&
        isBool(v.onDetect) &&
        isBool(v.onActivate) &&
        oneOf([...REVEAL_LAYERS, undefined])(v.layer)),
    scenery: (v) =>
      v === undefined ||
      (Array.isArray(v) &&
        v.every(
          (a) =>
            isRecord(a) &&
            isIdList(a.tokens) &&
            SCENERY_OPS.includes(a.op) &&
            isBool(a.reset) &&
            (a.op !== 'side' || toNumber(a.side) !== null)
        )),
    task: (v) => v === undefined || (isRecord(v) && typeof v.name === 'string'),
    condition: (v) =>
      v === undefined ||
      (isRecord(v) &&
        typeof v.name === 'string' &&
        isNumberish(v.rounds) &&
        oneOf(WHEN_LIST)(v.when)),
    locks: (v) =>
      v === undefined ||
      (Array.isArray(v) &&
        v.every((l) => isRecord(l) && typeof l.id === 'string' && isNumberish(l.margin))),
  };

  /**
   * Checks the core fields of a trap's settings.
   *
   * @param {*} config Settings.
   * @returns {string[]} Names of fields with values the Mod cannot use.
   */
  function validateConfig(config) {
    if (!isRecord(config)) {
      return ['(settings)'];
    }
    return Object.entries(FIELD_CHECKS)
      .filter(([field, check]) => {
        try {
          return !check(config[field]);
        } catch {
          return true;
        }
      })
      .map(([field]) => field);
  }

  /**
   * Saves a trap's settings when they pass the checks.
   *
   * @param {object} trap Trap token.
   * @param {object} config Settings.
   * @returns {{ok: boolean, fields: string[]}} Result; fields lists the bad ones.
   */
  function writeConfig(trap, config) {
    const fields = validateConfig(config);
    if (fields.length) {
      return { ok: false, fields };
    }
    const text = JSON.stringify(config);
    trap.set('gmnotes', text);
    getState().lastGood[trap.id] = text;
    return { ok: true, fields: [] };
  }

  // Finding traps. A trap is a graphic with the cobweb marker; it is armed while
  // it sits on the GM layer, as in 3.x.

  /**
   * Returns true when a graphic is set up as a trap.
   *
   * @param {object} token Roll20 graphic.
   * @returns {boolean} True for traps.
   */
  function isTrap(token) {
    return !!token && token.get('_type') === 'graphic' && !!token.get(`status_${MARKER.TRAP}`);
  }

  /**
   * Returns true when a trap is switched off.
   *
   * @param {object} trap Trap token.
   * @returns {boolean} True when disabled.
   */
  function isDisabled(trap) {
    return !!trap.get(`status_${MARKER.DISABLED}`);
  }

  /**
   * Returns true when a trap can be set off by movement: on the GM layer and on.
   *
   * @param {object} trap Trap token.
   * @returns {boolean} True when armed.
   */
  function isArmed(trap) {
    return isTrap(trap) && trap.get('layer') === 'gmlayer' && !isDisabled(trap);
  }

  /**
   * Returns the armed and disabled traps on a page's GM layer (3.x's list).
   *
   * @param {string} pageId Page ID.
   * @returns {object[]} Trap tokens.
   */
  function getTrapsOnPage(pageId) {
    return findObjs({
      _pageid: pageId,
      _type: 'graphic',
      [`status_${MARKER.TRAP}`]: true,
      layer: 'gmlayer',
    });
  }

  /**
   * Returns every trap on a page, on any layer.
   *
   * @param {string} pageId Page ID.
   * @returns {object[]} Trap tokens.
   */
  function getAllTrapsOnPage(pageId) {
    return findObjs({ _pageid: pageId, _type: 'graphic' }).filter(isTrap);
  }

  /**
   * Finds a trap by token ID, or by name on a page.
   *
   * @param {string} idOrName Token ID or trap name.
   * @param {string} [pageId] Page to search by name.
   * @returns {object|null} Trap token.
   */
  function findTrap(idOrName, pageId) {
    if (!idOrName) {
      return null;
    }
    const byId = getObj('graphic', idOrName);
    if (byId) {
      return byId;
    }
    const named = findObjs({ _type: 'graphic', name: idOrName }).filter(
      (g) => isTrap(g) && (!pageId || g.get('_pageid') === pageId)
    );
    return named[0] || null;
  }

  /**
   * Returns a trap's display name.
   *
   * @param {object} trap Trap token.
   * @returns {string} Name.
   */
  function trapName(trap) {
    return String(trap?.get('name') || '').trim() || trap?.id || '?';
  }

  // Optional companion Mods. Each adapter checks the Mod is installed and has
  // the interface it needs; when it is missing, the trap's other effects still
  // run and the GM gets a diagnostic. Saved settings are kept either way.
  //
  // - TaskAutomation: started through its JS API (it ignores chat commands sent
  //   by Mods), once per activation, deduplicated by activation ID.
  // - Condition Tracker: 1.3.0 and later publish ConditionTracker.apply (and
  //   addCondition, the same function). Its chat command only accepts GMs, so
  //   earlier versions cannot take conditions from a Mod.
  // - Locksmith: has no callback yet. It (or any Mod) reports a failed pick with
  //   ItsATrap.lockPickFailed(), which fires the traps linked to that lock.

  /**
   * Returns which companions are installed and usable.
   *
   * @returns {object} {taskAutomation, conditionTracker, locksmith, tokenMod, scriptCards}.
   */
  function companionStatus() {
    const g = globalThis;
    return {
      taskAutomation: typeof g.TaskAutomation?.start === 'function',
      conditionTracker: typeof conditionApply() === 'function',
      conditionTrackerNoApi:
        typeof g.ConditionTracker !== 'undefined' && typeof conditionApply() !== 'function',
      locksmith: typeof g.Locksmith !== 'undefined',
      tokenMod: typeof g.TokenMod !== 'undefined',
      scriptCards: typeof g.ScriptCards !== 'undefined',
    };
  }

  /**
   * Returns Condition Tracker's apply function, when it has one.
   *
   * @returns {Function|undefined} apply.
   */
  function conditionApply() {
    const api = globalThis.ConditionTracker;
    return typeof api?.apply === 'function' ? api.apply : api?.addCondition;
  }

  const startedTasks = new Set();

  /**
   * Starts a TaskAutomation task once per activation.
   *
   * @param {object} trap Trap token.
   * @param {object} task {name, params}.
   * @param {object} activation Activation event data.
   * @returns {string|null} Run ID, or null when it did not start.
   */
  function startTask(trap, task, activation) {
    const key = `${activation.activationId}:${task.name}`;
    if (startedTasks.has(key)) {
      return null;
    }
    startedTasks.add(key);
    const api = globalThis.TaskAutomation;
    if (typeof api?.start !== 'function') {
      diagnose('diagnostics.companionMissing', { mod: 'TaskAutomation' });
      return null;
    }
    const params = {
      trapId: trap.id,
      activationId: activation.activationId,
      triggerTokenId: activation.triggerTokenId || '',
      affectedTokenIds: (activation.affectedTokenIds || []).join(','),
      pageId: activation.pageId,
      ...(isRecord(task.params) ? task.params : {}),
    };
    const bindings = {
      trap: [trap.id],
      trigger: activation.triggerTokenId ? [activation.triggerTokenId] : [],
      affected: activation.affectedTokenIds || [],
    };
    let runId = null;
    try {
      runId = api.start(task.name, { params, bindings });
    } catch (err) {
      diagnose(
        'diagnostics.companionFailed',
        { mod: 'TaskAutomation', error: err?.message || String(err) },
        err
      );
      return null;
    }
    if (!runId) {
      diagnose('diagnostics.taskRefused', { task: task.name, trap: trapName(trap) });
    }
    return runId || null;
  }

  /**
   * Applies a Condition Tracker condition to one target.
   *
   * @param {object} trap Trap token.
   * @param {object} condition {name, rounds, when}.
   * @param {object} target Target token.
   * @param {object} activation Activation.
   * @returns {boolean} True when it was applied.
   */
  function applyCondition(trap, condition, target, activation) {
    const apply = conditionApply();
    if (typeof apply !== 'function') {
      diagnose(
        globalThis.ConditionTracker ? 'diagnostics.conditionNoApi' : 'diagnostics.companionMissing',
        {
          mod: 'Condition Tracker',
        }
      );
      return false;
    }
    const rounds = toNumber(condition.rounds);
    try {
      const result = apply({
        sourceId: trap.id,
        targetId: target.id,
        condition: toText(condition.name),
        duration: rounds ? `${rounds} rounds` : 'Until removed',
        reference: `ItsATrap:${activation.id}`,
        origin: 'ItsATrap',
      });
      if (result && result.ok === false) {
        diagnose('diagnostics.companionFailed', {
          mod: 'Condition Tracker',
          error: toText(result.error) || toText(condition.name),
        });
        return false;
      }
      return true;
    } catch (err) {
      diagnose(
        'diagnostics.companionFailed',
        { mod: 'Condition Tracker', error: err?.message || String(err) },
        err
      );
      return false;
    }
  }

  /**
   * Returns the armed traps linked to a lock (a door or window ID). A trap that
   * has gone off and been revealed, or is switched off, is left out until the
   * GM re-arms it, so later failed picks do nothing.
   *
   * @param {string} lockId Door or window ID.
   * @returns {{trap: object, margin: number}[]} Linked traps and their margins.
   */
  function trapsForLock(lockId) {
    const out = [];
    for (const g of findObjs({ _type: 'graphic' })) {
      if (!isTrap(g) || !isArmed(g)) {
        continue;
      }
      const { config } = readConfig(g);
      for (const link of Array.isArray(config.locks) ? config.locks : []) {
        if (link.id === lockId) {
          out.push({ trap: g, margin: Math.max(0, toNumber(link.margin) ?? 0) });
        }
      }
    }
    return out;
  }

  /**
   * Handles a failed lock-picking check: fires each trap linked to the lock
   * whose margin the check failed by. A trap with margin 0 fires on any failure.
   *
   * @param {object} report {lockId, tokenId, total, dc, reason}. Leave out
   *   total and dc when no roll was made (an unpickable or magic-sealed lock).
   * @returns {{ok: boolean, fired: string[], reason?: string}} Result.
   */
  function lockPickFailed(report) {
    const r = isRecord(report) ? report : {};
    const lockId = toText(r.lockId);
    const total = toNumber(r.total);
    const dc = toNumber(r.dc);
    if (!lockId) {
      return { ok: false, fired: [], reason: 'noLock' };
    }
    const failedBy = total !== null && dc !== null ? dc - total : null;
    if (failedBy !== null && failedBy <= 0) {
      return { ok: true, fired: [], reason: 'succeeded' };
    }
    const fired = [];
    for (const { trap, margin } of trapsForLock(lockId)) {
      if (margin > 0 && (failedBy === null || failedBy < margin)) {
        continue;
      }
      const result = activate(trap, {
        source: SOURCES.LOCK,
        triggerToken: toText(r.tokenId) || null,
        origin: { lockId, total, dc, failedBy, reason: toText(r.reason).slice(0, 48) },
      });
      if (result.ok) {
        fired.push(result.activationId);
      }
    }
    const s = getState();
    s.notices.lastLockReport = { lockId, total, dc, at: Date.now(), fired: fired.length };
    return { ok: true, fired };
  }

  // Map geometry: finding paths on Legacy and Jumpgate, checking trigger lines
  // and activation shapes, distances and line of sight.
  //
  // Jumpgate draws with "pathv2" objects (shape rec, eli, pol or free); Legacy
  // with "path". PathMath 1.7 reads both.

  let jumpgate = null;

  /**
   * Returns true when the game runs on Jumpgate.
   *
   * @returns {boolean} True on Jumpgate.
   */
  function isJumpgate() {
    if (jumpgate === null) {
      try {
        jumpgate = Campaign().get('_release') === 'jumpgate';
      } catch {
        return false;
      }
    }
    return jumpgate;
  }

  /**
   * Returns a path by ID, whichever kind it is.
   *
   * @param {string} id Path ID.
   * @returns {object|undefined} Roll20 path or pathv2.
   */
  function getPath(id) {
    if (!id) {
      return undefined;
    }
    return getObj('pathv2', id) || getObj('path', id) || undefined;
  }

  /**
   * Returns true when an object is a path of either kind.
   *
   * @param {object} obj Roll20 object.
   * @returns {boolean} True for paths.
   */
  function isPath(obj) {
    return !!obj && PATH_TYPES.includes(obj.get('_type'));
  }

  /**
   * Returns a token's centre as a PathMath point.
   *
   * @param {object} token Roll20 graphic.
   * @returns {number[]} [x, y, 1].
   */
  function centreOf(token) {
    return [Number(token.get('left')) || 0, Number(token.get('top')) || 0, 1];
  }

  /**
   * Reads a pathv2's points.
   *
   * @param {object} path Roll20 pathv2.
   * @returns {number[][]} Points.
   */
  function pathV2Points(path) {
    try {
      const points = JSON.parse(path.get('points') || '[]');
      return Array.isArray(points) ? points : [];
    } catch {
      return [];
    }
  }

  /**
   * Returns true when a path has a fill colour. Roll20 writes "transparent" or
   * leaves it empty when there is none.
   *
   * @param {object} path Roll20 path.
   * @returns {boolean} True when filled.
   */
  function isFilled(path) {
    const fill = toText(path.get('fill')).toLowerCase();
    return (
      fill !== '' && fill !== 'transparent' && fill !== 'none' && !/^#?[0-9a-f]{6}00$/.test(fill)
    );
  }

  /**
   * Returns the path's outline as line segments, or [] when PathMath cannot read it.
   *
   * @param {object} path Roll20 path.
   * @returns {Array} Segments [[x,y,1],[x,y,1]].
   */
  function segmentsOf(path) {
    try {
      return (typeof PathMath !== 'undefined' && PathMath.toSegments(path)) || [];
    } catch {
      return [];
    }
  }

  /**
   * Describes a path's shape for checks and messages.
   *
   * @param {object} path Roll20 path.
   * @returns {{kind: string, closed: boolean, points: number}} Shape summary.
   */
  function describeShape(path) {
    if (path.get('_type') === 'pathv2') {
      const shape = toText(path.get('shape')) || 'pol';
      const points = pathV2Points(path);
      if (shape === 'rec' || shape === 'eli') {
        return { kind: shape, closed: true, points: points.length };
      }
      const first = points[0];
      const last = points[points.length - 1];
      const joined =
        points.length > 2 &&
        first &&
        last &&
        Math.hypot(first[0] - last[0], first[1] - last[1]) < 1;
      // Roll20 closes a filled polygon on the table even when the last point is
      // not repeated, so three points and a fill make an area.
      return {
        kind: shape,
        closed: joined || (points.length > 2 && isFilled(path)),
        points: points.length,
      };
    }
    const segments = segmentsOf(path);
    let raw = [];
    try {
      raw = JSON.parse(path.get('_path') || '[]');
    } catch {
      raw = [];
    }
    const hasZ = raw.some((tuple) => Array.isArray(tuple) && tuple[0] === 'Z');
    const first = segments[0]?.[0];
    const last = segments[segments.length - 1]?.[1];
    const joined = !!first && !!last && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1;
    return {
      kind: 'path',
      closed: hasZ || (segments.length > 1 && joined) || (segments.length > 1 && isFilled(path)),
      points: segments.length + 1,
    };
  }

  /**
   * Checks objects chosen as a trap's trigger: any line or shape on the trap's page.
   *
   * @param {object} trap Trap token.
   * @param {object[]} objects Selected Roll20 objects.
   * @returns {{ids: string[], problems: object[]}} Usable IDs and problems ({key, vars}).
   */
  function checkTriggerSelection(trap, objects) {
    const ids = [];
    const problems = [];
    for (const obj of objects) {
      if (!obj || obj.id === trap.id) {
        continue;
      }
      if (!isPath(obj)) {
        problems.push({ key: 'geometry.notAPath', vars: { type: obj.get('_type') } });
      } else if (obj.get('_pageid') !== trap.get('_pageid')) {
        problems.push({ key: 'geometry.otherPage', vars: { id: obj.id } });
      } else {
        ids.push(obj.id);
      }
    }
    if (!ids.length && !problems.length) {
      problems.push({ key: 'geometry.noLines' });
    }
    return { ids, problems };
  }

  /**
   * Checks objects chosen as a trap's activation area: closed, filled shapes on
   * the trap's page.
   *
   * @param {object} trap Trap token.
   * @param {object[]} objects Selected Roll20 objects.
   * @returns {{ids: string[], problems: object[]}} Usable IDs and problems.
   */
  function checkAreaSelection(trap, objects) {
    const ids = [];
    const problems = [];
    for (const obj of objects) {
      if (!obj || obj.id === trap.id) {
        continue;
      }
      if (!isPath(obj)) {
        problems.push({ key: 'geometry.notAPath', vars: { type: obj.get('_type') } });
        continue;
      }
      if (obj.get('_pageid') !== trap.get('_pageid')) {
        problems.push({ key: 'geometry.otherPage', vars: { id: obj.id } });
        continue;
      }
      const shape = describeShape(obj);
      if (!isFilled(obj)) {
        problems.push({ key: 'geometry.notFilled', vars: { id: obj.id } });
      } else if (!shape.closed) {
        problems.push({ key: 'geometry.notClosed', vars: { id: obj.id } });
      } else {
        ids.push(obj.id);
      }
    }
    if (!ids.length && !problems.length) {
      problems.push({ key: 'geometry.noShapes' });
    }
    return { ids, problems };
  }

  /**
   * Returns true when a point is inside a closed ring of segments.
   *
   * @param {number[]} pt Point.
   * @param {Array} segments Outline segments.
   * @returns {boolean} True when inside.
   */
  function pointInSegments(pt, segments) {
    const ring = segments.map((s) => s[0]);
    if (ring.length < 3) {
      return false;
    }
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  /**
   * Returns the distance from a point to a segment.
   *
   * @param {number[]} pt Point.
   * @param {Array} seg Segment.
   * @returns {number} Distance in pixels.
   */
  function distanceToSegment(pt, seg) {
    const [[x1, y1], [x2, y2]] = seg;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, ((pt[0] - x1) * dx + (pt[1] - y1) * dy) / len)) : 0;
    return Math.hypot(pt[0] - (x1 + t * dx), pt[1] - (y1 + t * dy));
  }

  /**
   * Returns true when a token is in an activation shape: its centre is inside a
   * filled shape, or its body touches the outline. An unfilled shape only
   * catches tokens on its outline, as in 3.x.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} path Roll20 path.
   * @returns {boolean} True when the token is affected.
   */
  function tokenInArea(token, path) {
    const segments = segmentsOf(path);
    if (!segments.length) {
      return false;
    }
    const pt = centreOf(token);
    const radius = Math.max(
      1,
      Math.min(Number(token.get('width')), Number(token.get('height'))) / 2 - 1
    );
    if (isFilled(path) && pointInSegments(pt, segments)) {
      return true;
    }
    const ring = [...segments];
    const first = segments[0][0];
    const last = segments[segments.length - 1][1];
    if (isFilled(path) && Math.hypot(first[0] - last[0], first[1] - last[1]) >= 1) {
      ring.push([last, first]);
    }
    return ring.some((seg) => distanceToSegment(pt, seg) < radius);
  }

  /**
   * Returns the distance between a token and a token or path, in page units.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} other Roll20 graphic or path.
   * @returns {number} Distance.
   */
  function searchDistance(token, other) {
    const p1 = centreOf(token);
    const page = getObj('page', token.get('_pageid'));
    const scale = toNumber(page?.get('scale_number')) || 5;
    let px;
    if (isPath(other)) {
      const segments = segmentsOf(other);
      px = segments.length
        ? Math.min(...segments.map((s) => distanceToSegment(p1, s)))
        : Number.POSITIVE_INFINITY;
    } else {
      const p2 = centreOf(other);
      px = Math.max(
        0,
        Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) -
          Number(token.get('width')) / 2 -
          Number(other.get('width')) / 2
      );
    }
    return (px / UNIT_PX) * scale;
  }

  /**
   * Converts a distance in page units to pixels.
   *
   * @param {string} pageId Page ID.
   * @param {number} units Distance in page units.
   * @returns {number} Pixels.
   */
  function unitsToPixels(pageId, units) {
    const page = getObj('page', pageId);
    const scale = toNumber(page?.get('scale_number')) || 5;
    return (units * UNIT_PX) / scale;
  }

  /**
   * Returns the wall segments on a page (Legacy paths and Jumpgate pathv2 on the
   * walls layer).
   *
   * @param {string} pageId Page ID.
   * @returns {Array} Segments.
   */
  function wallSegments(pageId) {
    const walls = [
      ...findObjs({ _type: 'path', _pageid: pageId, layer: 'walls' }),
      ...findObjs({ _type: 'pathv2', _pageid: pageId, layer: 'walls' }),
    ];
    return walls.flatMap((w) => segmentsOf(w));
  }

  /**
   * Returns true when two segments cross.
   *
   * @param {Array} a Segment.
   * @param {Array} b Segment.
   * @returns {boolean} True when they cross.
   */
  function segmentsCross(a, b) {
    const [[x1, y1], [x2, y2]] = a;
    const [[x3, y3], [x4, y4]] = b;
    const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
    if (d === 0) {
      return false;
    }
    const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
    const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  }

  /**
   * Returns the tokens a token can see, within a range (3.x LineOfSight).
   *
   * @param {object} token Roll20 graphic.
   * @param {object[]} others Other graphics.
   * @param {number} [range=Infinity] Range in pixels.
   * @param {boolean} [square=false] Measure a square range instead of a circle.
   * @returns {object[]} Visible tokens.
   */
  function filterInSight(token, others, range = Number.POSITIVE_INFINITY, square = false) {
    const pt = centreOf(token);
    const rw = Number(token.get('width')) / 2 - 1;
    const rh = Number(token.get('height')) / 2 - 1;
    const walls = wallSegments(token.get('_pageid'));
    return others.filter((other) => {
      if (!other) {
        return false;
      }
      const op = centreOf(other);
      const orw = Number(other.get('width')) / 2;
      const orh = Number(other.get('height')) / 2;
      if (square) {
        if (
          Math.abs(pt[0] - op[0]) >= range + orw + rw ||
          Math.abs(pt[1] - op[1]) >= range + orh + rh
        ) {
          return false;
        }
      } else if (Math.hypot(pt[0] - op[0], pt[1] - op[1]) >= range + rw + orw) {
        return false;
      }
      const sight = [pt, op];
      return !walls.some((wall) => segmentsCross(sight, wall));
    });
  }

  // What a trap does to the table: sound, special effects, Areas of Effect and
  // KABOOM (once per activation), and TokenMod and API commands (per target).

  /**
   * Plays a jukebox track by title.
   *
   * @param {string} title Track title.
   * @returns {boolean} True when the track was found.
   */
  function playSound(title) {
    if (!title || title === 'none') {
      return false;
    }
    const track = findObjs({ _type: 'jukeboxtrack', title })[0];
    if (!track) {
      diagnose('diagnostics.soundMissing', { sound: title });
      return false;
    }
    track.set({ playing: true, softstop: false });
    return true;
  }

  /**
   * Returns a direction from the trap towards a token, or a fallback.
   *
   * @param {number[]} origin Origin point.
   * @param {object|null} aim Token to aim at.
   * @param {number[]} fallback Direction when there is no token.
   * @returns {number[]} Direction vector in pixels.
   */
  function aimFrom(origin, aim, fallback) {
    return aim
      ? [Number(aim.get('left')) - origin[0], Number(aim.get('top')) - origin[1]]
      : fallback;
  }

  /**
   * Plays a trap's special effect (built-in or custom).
   *
   * @param {object} trap Trap token.
   * @param {object} fx Effect settings {name, offset, direction}.
   * @param {object|null} aim Token to aim beams at when no direction is set.
   * @returns {void}
   */
  function playFx(trap, fx, aim) {
    if (!fx?.name) {
      return;
    }
    const pageId = trap.get('_pageid');
    const offset = fx.offset || [0, 0];
    const origin = [
      Number(trap.get('left')) + Number(offset[0]) * UNIT_PX,
      Number(trap.get('top')) + Number(offset[1]) * UNIT_PX,
    ];
    const direction = fx.direction
      ? [Number(fx.direction[0]) * UNIT_PX, Number(fx.direction[1]) * UNIT_PX]
      : aimFrom(origin, aim, [0, 1]);
    let effect = fx.name;
    let beam;
    const custom = findObjs({ _type: 'custfx', name: fx.name })[0];
    if (custom) {
      effect = custom.id;
      let definition = custom.get('definition');
      if (typeof definition === 'string') {
        try {
          definition = JSON.parse(definition);
        } catch {
          definition = {};
        }
      }
      beam = definition?.angle === -1;
    } else {
      beam = ['beam-', 'breath-', 'splatter-'].some((type) => fx.name.startsWith(type));
    }
    try {
      if (beam) {
        spawnFxBetweenPoints(
          { x: origin[0], y: origin[1] },
          { x: origin[0] + direction[0], y: origin[1] + direction[1] },
          effect,
          pageId
        );
      } else {
        spawnFx(origin[0], origin[1], effect, pageId);
      }
    } catch (err) {
      diagnose('diagnostics.fxFailed', { fx: fx.name, error: err?.message || String(err) }, err);
    }
  }

  /**
   * Draws an Areas of Effect graphic when that Mod is installed.
   *
   * @param {object} trap Trap token.
   * @param {object} aoe Settings {name, direction}.
   * @param {object|null} aim Token to point at when no direction is set.
   * @returns {void}
   */
  function playAreaOfEffect(trap, aoe, aim) {
    if (!aoe?.name || typeof AreasOfEffect === 'undefined') {
      return;
    }
    const p1 = [Number(trap.get('left')), Number(trap.get('top')), 1];
    const dir = aoe.direction
      ? [Number(aoe.direction[0]) * UNIT_PX, Number(aoe.direction[1]) * UNIT_PX]
      : aimFrom(p1, aim, [0, 0]);
    const p2 = [p1[0] + dir[0], p1[1] + dir[1], 1];
    if (Math.hypot(dir[0], dir[1]) <= 0) {
      return;
    }
    try {
      const pathJson = PathMath.segmentsToPath([[p1, p2]]);
      const path = createObj(isJumpgate() ? 'pathv2' : 'path', {
        ...pathJson,
        _pageid: trap.get('_pageid'),
        layer: 'objects',
        stroke: '#ff0000',
      });
      // AreasOfEffect gives the graphic to this "player": no one controls it.
      const nobody = { get: () => '' };
      const graphic = AreasOfEffect.applyEffect(nobody, aoe.name, path);
      if (graphic) {
        graphic.set('layer', 'map');
        toFront(graphic);
      }
    } catch (err) {
      diagnose(
        'diagnostics.companionFailed',
        { mod: 'Areas of Effect', error: err?.message || String(err) },
        err
      );
    }
  }

  /**
   * Sets off a KABOOM explosion on the trap when that Mod is installed.
   *
   * @param {object} trap Trap token.
   * @param {object} kaboom Settings {power, radius, type, scatter}.
   * @returns {void}
   */
  function playKaboom(trap, kaboom) {
    if (!kaboom || typeof KABOOM === 'undefined') {
      return;
    }
    try {
      KABOOM.NOW(
        {
          effectPower: kaboom.power,
          effectRadius: kaboom.radius,
          type: kaboom.type,
          scatter: kaboom.scatter,
        },
        [Number(trap.get('left')), Number(trap.get('top'))]
      );
    } catch (err) {
      diagnose(
        'diagnostics.companionFailed',
        { mod: 'KABOOM', error: err?.message || String(err) },
        err
      );
    }
  }

  let tokenModRestore = null;

  /**
   * Runs TokenMod on some tokens. Commands sent by a Mod come from the player
   * "API", which TokenMod does not treat as a GM, so --ids is allowed for a
   * moment, as 3.x did.
   *
   * @param {string} args TokenMod arguments, such as "--set statusmarkers|red".
   * @param {string[]} tokenIds Tokens to change.
   * @returns {boolean} True when the command was sent.
   */
  function runTokenMod(args, tokenIds) {
    if (!toText(args) || !tokenIds.length) {
      return false;
    }
    if (typeof TokenMod === 'undefined') {
      diagnose('diagnostics.companionMissing', { mod: 'TokenMod' });
      return false;
    }
    if (typeof state !== 'undefined' && state.TokenMod && !tokenModRestore) {
      const previous = state.TokenMod.playersCanUse_ids;
      tokenModRestore = setTimeout(() => {
        if (state.TokenMod) {
          state.TokenMod.playersCanUse_ids = previous;
        }
        tokenModRestore = null;
      }, 1000);
      state.TokenMod.playersCanUse_ids = true;
    }
    sendChat(API_SPEAKER, `!token-mod ${toText(args)} --ids ${tokenIds.join(' ')}`);
    return true;
  }

  // Keywords an API command can use, longest first so none hides another.
  const KEYWORDS = [
    'VICTIM_CHAR_NAME',
    'VICTIM_CHAR_ID',
    'ACTIVATION_ID',
    'AFFECTED_IDS',
    'TRIGGER_ID',
    'VICTIM_ID',
    'TARGET_ID',
    'TRAP_ID',
    'PAGE_ID',
  ];

  /**
   * Fills in a command's keywords and undoes the escapes TrapMaker needs.
   *
   * @param {string} template Command text.
   * @param {object} vars Values by keyword.
   * @returns {string} Command to send.
   */
  function fillCommand(template, vars) {
    let cmd = String(template);
    for (const key of KEYWORDS) {
      cmd = cmd.replaceAll(key, vars[key] ?? '');
    }
    return cmd
      .replaceAll('\\[', '[')
      .replaceAll('\\]', ']')
      .replaceAll('\\{', '{')
      .replaceAll('\\}', '}')
      .replaceAll('\\@', '@')
      .replaceAll(/[\t\n\r]/g, ' ')
      .replaceAll(/\[\[ +/g, '[[')
      .replaceAll(/ +\]\]/g, ']]');
  }

  /**
   * Sends one or more API commands.
   *
   * @param {string|string[]} commands Command templates.
   * @param {object} vars Keyword values.
   * @returns {number} Commands sent.
   */
  function runCommands(commands, vars) {
    const list = (Array.isArray(commands) ? commands : [commands]).map(toText).filter(Boolean);
    for (const template of list) {
      try {
        sendChat(API_SPEAKER, fillCommand(template, vars));
      } catch (err) {
        diagnose(
          'diagnostics.commandFailed',
          { command: template, error: err?.message || String(err) },
          err
        );
      }
    }
    return list.length;
  }

  /**
   * Returns the keyword values for a command run on one target.
   *
   * @param {object} activation Activation.
   * @param {object} trap Trap token.
   * @param {object|null} target Target token.
   * @returns {object} Keyword values.
   */
  function commandVars(activation, trap, target) {
    const character = target ? getObj('character', target.get('represents')) : null;
    return {
      TRAP_ID: trap.id,
      VICTIM_ID: target?.id || '',
      TARGET_ID: target?.id || '',
      VICTIM_CHAR_NAME: character?.get('name') || '',
      VICTIM_CHAR_ID: character?.id || '',
      TRIGGER_ID: activation?.triggerTokenId || '',
      ACTIVATION_ID: activation?.id || '',
      AFFECTED_IDS: (activation?.victimIds || []).join(','),
      PAGE_ID: trap.get('_pageid'),
    };
  }

  // Events for other Mods: one "activated" event when a trap actually fires and
  // one "outcome" event per target once the trap theme has resolved it.
  //
  // Listeners run inside try/catch, so a failing companion never stops a trap.
  // A listener may activate another trap; activation.js guards against loops.

  const listeners = {
    activated: [],
    outcome: [],
  };

  /**
   * Adds a listener.
   *
   * @param {'activated'|'outcome'} name Event name.
   * @param {Function} fn Listener, called with the event object.
   * @returns {Function} Call it to remove the listener.
   */
  function addListener(name, fn) {
    if (!listeners[name] || typeof fn !== 'function') {
      throw new TypeError(`It's a Trap!: unknown event "${name}" or listener is not a function.`);
    }
    listeners[name].push(fn);
    return () => {
      const i = listeners[name].indexOf(fn);
      if (i >= 0) {
        listeners[name].splice(i, 1);
      }
    };
  }

  /**
   * Calls every listener of an event with a frozen copy of the event.
   *
   * @param {'activated'|'outcome'} name Event name.
   * @param {object} event Event data.
   * @returns {void}
   */
  function emit(name, event) {
    const frozen = Object.freeze(JSON.parse(JSON.stringify(event)));
    for (const fn of [...listeners[name]]) {
      try {
        fn(frozen);
      } catch (err) {
        diagnose(
          'diagnostics.listenerFailed',
          { event: name, error: err?.message || String(err) },
          err
        );
      }
    }
  }

  // The registered trap themes. The last theme registered is used, as in 3.x,
  // so installing a system theme replaces the default one.

  const themes = {};
  let current = 'default';

  /**
   * Registers a trap theme and makes it the one in use.
   *
   * @param {object} theme Trap theme with a name.
   * @returns {void}
   */
  function registerTheme(theme) {
    if (!theme || !theme.name) {
      throw new TypeError("It's a Trap!: a trap theme needs a name.");
    }
    log(`It's A Trap!: Registered TrapTheme - ${theme.name}.`);
    themes[theme.name] = theme;
    current = theme.name;
  }

  /**
   * Returns the theme in use, or the default theme.
   *
   * @returns {object} Trap theme.
   */
  function getTheme() {
    return themes[current] || themes.default;
  }

  /**
   * Returns a registered theme by name.
   *
   * @param {string} name Theme name.
   * @returns {object|undefined} Trap theme.
   */
  function getThemeByName(name) {
    return themes[name];
  }

  // Revealing traps and putting them back.
  //
  // 3.x revealed a trap by moving its own token off the GM layer, which also
  // switched the trap off. A trap can now have separate artwork: the artwork is
  // shown when the trap is spotted or goes off, and the hidden trap token stays
  // armed. Every object moved is recorded, so Reset Detection and Re-arm can
  // move it back.

  /**
   * Returns the layer a trap reveals to.
   *
   * @param {object} config Trap settings.
   * @returns {string} 'map' or 'objects'.
   */
  function revealLayerOf(config) {
    const layer = config.reveal?.layer || config.revealLayer;
    return REVEAL_LAYERS.includes(layer) ? layer : 'map';
  }

  /**
   * Returns the artwork tokens linked to a trap.
   *
   * @param {object} config Trap settings.
   * @returns {string[]} Token IDs.
   */
  function artOf(config) {
    return Array.isArray(config.reveal?.art) ? config.reveal.art : [];
  }

  /**
   * Moves an object to a layer and records where it was.
   *
   * @param {object} trap Trap token.
   * @param {object} obj Roll20 object.
   * @param {string} layer Layer.
   * @param {string} via 'detect' or 'activate'.
   * @returns {void}
   */
  function moveRecorded(trap, obj, layer, via) {
    const s = getState();
    const list = (s.reveals[trap.id] = s.reveals[trap.id] || []);
    if (!list.some((r) => r.id === obj.id)) {
      list.push({ id: obj.id, type: obj.get('_type'), layer: obj.get('layer'), via });
    }
    if (obj.get('layer') !== layer) {
      obj.set('layer', layer);
      if (layer === 'objects') {
        toBack(obj);
      } else {
        toFront(obj);
      }
    }
  }

  /**
   * Reveals a trap's trigger lines and activation shapes.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @param {string} via 'detect' or 'activate'.
   * @returns {void}
   */
  function revealGeometry(trap, config, via) {
    const layer = revealLayerOf(config);
    const groups = [
      ['triggerPaths', 'diagnostics.triggerMissing'],
      ['effectShape', 'diagnostics.areaMissing'],
    ];
    for (const [field, missingKey] of groups) {
      if (!Array.isArray(config[field])) {
        continue;
      }
      for (const id of config[field]) {
        const path = getPath(id);
        if (path) {
          moveRecorded(trap, path, layer, via);
        } else {
          diagnose(missingKey, { trap: trapName(trap), id });
        }
      }
    }
  }

  /**
   * Reveals a trap: its artwork if it has some (the trap stays armed), or the
   * trap token itself as 3.x did. Trigger lines and shapes are shown too.
   *
   * @param {object} trap Trap token.
   * @param {string} [via='activate'] 'detect' or 'activate'.
   * @returns {void}
   */
  function revealTrap(trap, via = 'activate') {
    const { config } = readConfig(trap);
    const layer = revealLayerOf(config);
    const art = artOf(config);
    if (art.length) {
      for (const id of art) {
        const token = getObj('graphic', id);
        if (token) {
          moveRecorded(trap, token, layer, via);
        } else {
          diagnose('diagnostics.artMissing', { trap: trapName(trap), id });
        }
      }
    } else {
      moveRecorded(trap, trap, layer, via);
    }
    revealGeometry(trap, config, via);
    sendPing(trap.get('left'), trap.get('top'), trap.get('_pageid'));
  }

  /**
   * Moves back what a trap's reveals moved.
   *
   * @param {string} trapId Trap ID.
   * @param {string|null} via Only undo reveals of this kind, or null for all.
   * @returns {number} Objects moved back.
   */
  function undoReveals(trapId, via) {
    const s = getState();
    const list = s.reveals[trapId] || [];
    const keep = [];
    let moved = 0;
    for (const r of list) {
      if (via && r.via !== via) {
        keep.push(r);
        continue;
      }
      const obj = getObj(r.type, r.id) || (r.type.startsWith('path') ? getPath(r.id) : null);
      if (obj) {
        obj.set('layer', r.layer || 'gmlayer');
        moved++;
      }
    }
    if (keep.length) {
      s.reveals[trapId] = keep;
    } else {
      delete s.reveals[trapId];
    }
    return moved;
  }

  // Scenery actions: hide, reveal or turn over chosen map tokens once per
  // activation (a sturdy bridge swapped for a rickety one, a pit cover removed).
  // How each token looked first is kept, so Re-arm can put back the ones whose
  // action opts in to being reset.

  /**
   * Reads a multi-sided token's side images.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string[]} Side image URLs.
   */
  function sidesOf(token) {
    const raw = String(token.get('sides') || '');
    return raw
      ? raw.split('|').map((s) => {
          try {
            return decodeURIComponent(s);
          } catch {
            return s;
          }
        })
      : [];
  }

  /**
   * Keeps how a token looked before the trap first changed it.
   *
   * @param {string} trapId Trap ID.
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function remember(trapId, token) {
    const s = getState();
    s.scenery[trapId] = s.scenery[trapId] || {};
    if (!s.scenery[trapId][token.id]) {
      s.scenery[trapId][token.id] = {
        layer: token.get('layer'),
        currentSide: token.get('currentSide'),
        imgsrc: token.get('imgsrc'),
      };
    }
  }

  /**
   * Turns a token to one of its sides.
   *
   * @param {object} token Roll20 graphic.
   * @param {number} side Side number, counted from 1.
   * @returns {boolean} True when it was turned.
   */
  function setSide(token, side) {
    const sides = sidesOf(token);
    const index = Math.round(side) - 1;
    if (index < 0 || index >= sides.length) {
      diagnose('diagnostics.noSide', {
        name: token.get('name') || token.id,
        side,
        count: sides.length,
      });
      return false;
    }
    const imgsrc = cleanImgsrc(sides[index]);
    if (!imgsrc) {
      diagnose('diagnostics.marketplaceImage', { name: token.get('name') || token.id });
      return false;
    }
    token.set({ currentSide: index, imgsrc });
    return true;
  }

  /**
   * Runs one scenery action.
   *
   * @param {object} trap Trap token.
   * @param {object} action {tokens, op, layer, side, reset}.
   * @returns {number} Tokens changed.
   */
  function runScenery(trap, action) {
    let changed = 0;
    for (const id of action.tokens || []) {
      const token = getObj('graphic', id);
      if (!token) {
        diagnose('diagnostics.sceneryMissing', { trap: trap.get('name') || trap.id, id });
        continue;
      }
      remember(trap.id, token);
      if (action.op === 'hide') {
        token.set('layer', 'gmlayer');
        changed++;
      } else if (action.op === 'reveal') {
        const layer = REVEAL_LAYERS.includes(action.layer) ? action.layer : 'map';
        token.set('layer', layer);
        if (layer === 'map') {
          toBack(token);
        }
        changed++;
      } else if (action.op === 'side') {
        if (setSide(token, toNumber(action.side) ?? 1)) {
          changed++;
        }
      }
    }
    return changed;
  }

  /**
   * Puts back the scenery a trap changed, for the actions that opt in.
   *
   * @param {object} trap Trap token (or a stand-in with an id).
   * @param {object[]} actions The trap's scenery actions.
   * @returns {number} Tokens put back.
   */
  function resetScenery(trap, actions) {
    const s = getState();
    const saved = s.scenery[trap.id] || {};
    const resettable = new Set(
      (actions || []).filter((a) => a.reset).flatMap((a) => a.tokens || [])
    );
    let restored = 0;
    for (const [id, before] of Object.entries(saved)) {
      if (!resettable.has(id)) {
        continue;
      }
      const token = getObj('graphic', id);
      if (token) {
        const changes = { layer: before.layer };
        if (before.imgsrc && before.imgsrc !== token.get('imgsrc')) {
          changes.imgsrc = before.imgsrc;
          changes.currentSide = before.currentSide;
        }
        token.set(changes);
        restored++;
      }
      delete saved[id];
    }
    if (Object.keys(saved).length) {
      s.scenery[trap.id] = saved;
    } else {
      delete s.scenery[trap.id];
    }
    return restored;
  }

  // TrapEffect: one trap's settings, seen for one target. Trap themes receive
  // one per affected token and call announce() with their result, so every
  // getter and method 3.x offered is kept.
  //
  // In 3.x announce() also played the sound, effects, TokenMod and API commands
  // and chained traps, once per target, so a trap that caught three creatures
  // played its sound three times and swapped a bridge three times. Those now run
  // once per activation in activation.js; announce() sends the message and the
  // per-target actions.

  class TrapEffect {
    /**
     * @param {object} trap The trap's token.
     * @param {object} [victim] The token of the character the trap affects.
     * @param {object} [activation] The activation this effect belongs to.
     */
    constructor(trap, victim, activation) {
      const result = readConfig(trap);
      let effect = result.config;
      if (!result.ok && !result.fallback) {
        // 3.x showed this message when the notes could not be read.
        effect = { ...effect, message: 'ERROR: invalid TrapEffect JSON.' };
      }
      this._effect = effect;
      this._trap = trap;
      this._victim = victim || undefined;
      this._activation = activation || null;
      this._configError = result.ok ? null : result.error || { key: 'config.badJson' };
    }

    /** @type {string[]} API commands run when the trap activates. */
    get api() {
      const api = this._effect.api;
      if (!api) {
        return [];
      }
      return Array.isArray(api) ? api : [api];
    }

    /** @type {object|undefined} Areas of Effect graphic settings. */
    get areaOfEffect() {
      return this._effect.areaOfEffect;
    }

    /** @type {number|undefined} Seconds between trigger and activation. */
    get delay() {
      const n = Number(this._effect.delay);
      return Number.isFinite(n) && n > 0 ? n : undefined;
    }

    /** @type {boolean} Delete the trap token after it activates. */
    get destroyable() {
      return !!this._effect.destroyable;
    }

    /** @type {string|undefined} Message shown when the trap is spotted. */
    get detectMessage() {
      return this._effect.detectMessage;
    }

    /** @type {(string|string[])} 'self', 'burst' or activation shape IDs. */
    get effectShape() {
      if (this._trap.get('aura1_radius')) {
        return 'burst';
      }
      if (['circle', 'rectangle', 'square'].includes(this._effect.effectShape)) {
        return 'self';
      }
      return this._effect.effectShape || 'self';
    }

    /** @type {object|undefined} Special effect settings. */
    get fx() {
      return this._effect.fx;
    }

    /** @type {boolean} Show results to the GM only. */
    get gmOnly() {
      return !!this._effect.gmOnly;
    }

    /** @type {string[]} Tokens the trap ignores. */
    get ignores() {
      return Array.isArray(this._effect.ignores) ? this._effect.ignores : [];
    }

    /** @type {object} A copy of the trap's settings. */
    get json() {
      return cloneJson(this._effect) || {};
    }

    /** @type {object|undefined} KABOOM settings. */
    get kaboom() {
      return this._effect.kaboom;
    }

    /** @type {string} The message shown when the trap activates. */
    get message() {
      return this._effect.message || this._createDefaultTrapMessage();
    }

    /** @type {string} The trap's name. */
    get name() {
      return this._trap.get('name');
    }

    /** @type {string|undefined} Secret notes for the GM. */
    get notes() {
      return this._effect.notes;
    }

    /** @type {string|undefined} Layer the trap is revealed to. */
    get revealLayer() {
      return this._effect.revealLayer;
    }

    /** @type {boolean} Reveal the trap when it is spotted. */
    get revealWhenSpotted() {
      return !!this._effect.revealWhenSpotted;
    }

    /** @type {number|undefined} How far away characters may spot the trap. */
    get searchDist() {
      return this._effect.searchDist;
    }

    /** @type {string|undefined} Jukebox track played when the trap activates. */
    get sound() {
      return this._effect.sound;
    }

    /** @type {string} 'center', 'edge' or 'none'. */
    get stopAt() {
      return this._effect.stopAt || 'center';
    }

    /** @type {string|undefined} TokenMod arguments. */
    get tokenMod() {
      return this._effect.tokenMod;
    }

    /** @type {object} The trap's token. */
    get trap() {
      return this._trap;
    }

    /** @type {string} The trap's token ID. */
    get trapId() {
      return this._trap.get('_id');
    }

    /** @type {(string[]|string|undefined)} Trigger line IDs, or 'none'. */
    get triggerPaths() {
      return this._effect.triggerPaths;
    }

    /** @type {(string[]|string|undefined)} Traps set off by this one. */
    get triggers() {
      return this._effect.triggers;
    }

    /** @type {string|undefined} 'trap', 'hazard' and so on. */
    get type() {
      return this._effect.type;
    }

    /** @type {object|undefined} The affected token. */
    get victim() {
      return this._victim;
    }

    /** @type {string|undefined} The affected token's ID. */
    get victimId() {
      return this._victim && this._victim.get('_id');
    }

    /** @type {string|undefined} The affected token's character name. */
    get victimCharName() {
      if (this._victim) {
        const character = getObj('character', this._victim.get('represents'));
        if (character) {
          return character.get('name');
        }
      }
      return undefined;
    }

    /** @type {object|null} The activation (4.0). */
    get activation() {
      return this._activation;
    }

    /** @type {string|undefined} The activation's ID (4.0). */
    get activationId() {
      return this._activation?.id;
    }

    /** @type {object|undefined} The token that set the trap off (4.0). */
    get triggerToken() {
      const id = this._activation?.triggerTokenId;
      return id ? getObj('graphic', id) : undefined;
    }

    /**
     * Activates the traps this trap is chained to. Chained traps now go off once
     * per activation, so this does nothing inside an activation.
     *
     * @returns {void}
     */
    activateTriggers() {
      if (!this._activation) {
        runStandaloneAnnounce(this, null, { triggersOnly: true });
      }
    }

    /**
     * Announces the activated trap: the theme's result to everyone (or the GM
     * only) and the GM's secret notes, then this target's actions.
     *
     * @param {string} [message] Result HTML; the trap's message when omitted.
     * @returns {void}
     */
    announce(message) {
      const html = message || this.message;
      if (this._activation) {
        announceFor(this, html);
      } else {
        runStandaloneAnnounce(this, html);
      }
    }

    /**
     * Reports this target's resolved result (4.0). Themes that do not call it
     * are reported as "unavailable".
     *
     * @param {object} result {outcome, damage: [{amount, type}], ...}.
     * @returns {void}
     */
    reportOutcome(result) {
      if (this._activation && this._victim) {
        reportOutcomeFor(this, result);
      }
    }

    /**
     * Creates a default message for the trap.
     *
     * @returns {string} Message.
     */
    _createDefaultTrapMessage() {
      if (this.victim) {
        return this.name
          ? `${this.victim.get('name')} set off a trap: ${this.name}!`
          : `${this.victim.get('name')} set off a trap!`;
      }
      return this.name ? `${this.name} was activated!` : 'A trap was activated!';
    }

    /** Runs the trap's API commands for this target. */
    playApi() {
      runCommands(this.api, commandVars(this._activation, this._trap, this._victim || null));
    }

    /** Draws the trap's Areas of Effect graphic. */
    playAreaOfEffect() {
      playAreaOfEffect(this._trap, this.areaOfEffect, this._victim || null);
    }

    /** Plays the trap's special effect. */
    playFX() {
      playFx(this._trap, this.fx, this._victim || null);
    }

    /** Sets off the trap's KABOOM effect. */
    playKaboom() {
      playKaboom(this._trap, this.kaboom);
    }

    /** Plays the trap's sound. */
    playSound() {
      playSound(this.sound);
    }

    /** Runs the trap's TokenMod arguments on this target. */
    playTokenMod() {
      if (this._victim) {
        runTokenMod(this.tokenMod, [this._victim.id]);
      }
    }

    /**
     * Saves this effect's settings to the trap's GM notes.
     *
     * @returns {void}
     */
    save() {
      const result = writeConfig(this._trap, this.json);
      if (!result.ok) {
        diagnose('config.notSaved', {
          trap: this.name || this.trapId,
          fields: result.fields.join(', '),
        });
      }
    }
  }

  // Activating traps.
  //
  // One activation: the trap fires once (after any delay), its once-only
  // effects run once (sound, special effects, scenery, chained traps, companion
  // tasks), then the theme resolves each affected token. Every activation has an
  // ID, is announced to listeners once, and reports one outcome per target.
  //
  // Loops are refused: a trap already in the chain that led here does not go
  // off again, and chains stop at the "maxChainDepth" setting.

  // Traps activating right now, to stop a listener or callback re-entering.
  const firing = new Set();
  // Activations still waiting for outcomes, by ID.
  const live = new Map();
  // Timers for delayed activations, by activation ID.
  const timers = new Map();

  /**
   * Returns the activation shape's tokens, the burst or the trap's own area.
   * Tokens the trap ignores, flying tokens (unless the trap affects them) and
   * the trap's own scenery and artwork are left out.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @param {object|null} triggerToken Token that set the trap off.
   * @returns {object[]} Affected tokens.
   */
  function getVictims(trap, config, triggerToken) {
    const pageId = trap.get('_pageid');
    const others = findObjs({ _pageid: pageId, _type: 'graphic', layer: 'objects' });
    let victims = [];
    if (Array.isArray(config.effectShape)) {
      for (const pathId of config.effectShape) {
        const path = getPath(pathId);
        if (!path) {
          diagnose('diagnostics.areaMissing', { trap: trapName(trap), id: pathId });
          continue;
        }
        victims.push(...others.filter((tok) => tokenInArea(tok, path)));
      }
    } else {
      if (triggerToken) {
        victims.push(triggerToken);
      }
      const radius = toNumber(trap.get('aura1_radius'));
      const range = radius ? unitsToPixels(pageId, radius) : 0;
      victims.push(...filterInSight(trap, others, range, !!trap.get('aura1_square')));
    }
    const ignores = new Set(Array.isArray(config.ignores) ? config.ignores : []);
    const props = new Set([
      ...(config.reveal?.art || []),
      ...(config.scenery || []).flatMap((a) => a.tokens || []),
    ]);
    const flyingOk = !!trap.get(`status_${MARKER.FLYING}`);
    return unique(victims.filter(Boolean)).filter(
      (tok) =>
        tok.id !== trap.id &&
        !ignores.has(tok.id) &&
        !props.has(tok.id) &&
        !isTrap(tok) &&
        (flyingOk || !tok.get(`status_${MARKER.FLYING}`))
    );
  }

  /**
   * Asks for a trap to go off. This is the one way in: movement, the Activate
   * button, chat commands, chained traps and other Mods all come here.
   *
   * @param {object|string} trapOrId Trap token, ID or name.
   * @param {object} [options] Options.
   * @param {string} [options.source] How it started (SOURCES).
   * @param {object|string} [options.triggerToken] Token (or ID) that set it off.
   * @param {string[]} [options.chain] Trap IDs that led here.
   * @param {boolean} [options.force=false] Fire even when disabled.
   * @param {boolean} [options.immediate=false] Skip the trap's delay.
   * @param {boolean} [options.triggerIsTarget=true] The trigger token is affected by a self or burst trap.
   * @param {string} [options.activationId] ID to use (delayed activations keep theirs).
   * @param {object} [options.origin] Free data from the caller, passed to listeners.
   * @returns {{ok: boolean, activationId?: string, delayed?: boolean, reason?: string}} Result.
   */
  function activate(trapOrId, options = {}) {
    const trap =
      typeof trapOrId === 'string' ? findTrap(trapOrId, options.pageId) : trapOrId || null;
    if (!trap) {
      return { ok: false, reason: 'notFound' };
    }
    if (!isTrap(trap)) {
      return { ok: false, reason: 'notATrap' };
    }
    const chain = Array.isArray(options.chain) ? options.chain : [];
    if (chain.includes(trap.id) || firing.has(trap.id)) {
      diagnose('diagnostics.loop', { trap: trapName(trap) });
      return { ok: false, reason: 'loop' };
    }
    if (chain.length >= getSettings().maxChainDepth) {
      diagnose('diagnostics.tooDeep', { trap: trapName(trap), depth: chain.length });
      return { ok: false, reason: 'tooDeep' };
    }
    if (isDisabled(trap) && !options.force) {
      return { ok: false, reason: 'disabled' };
    }
    const triggerToken =
      typeof options.triggerToken === 'string'
        ? getObj('graphic', options.triggerToken)
        : options.triggerToken || null;
    const { config, ok, fallback, error } = readConfig(trap);
    if (!ok) {
      reportConfigProblem(trap, error, fallback);
    }
    const id = options.activationId || makeId('act');
    const source = options.source || SOURCES.API;
    const delay = toNumber(config.delay);
    if (delay && delay > 0 && !options.immediate) {
      return delayActivation(trap, {
        id,
        source,
        triggerToken,
        chain,
        delay,
        origin: options.origin,
        triggerIsTarget: options.triggerIsTarget !== false,
      });
    }
    fire(trap, config, {
      id,
      source,
      triggerToken,
      chain,
      origin: options.origin,
      triggerIsTarget: options.triggerIsTarget !== false,
    });
    return { ok: true, activationId: id };
  }

  /**
   * Tells the GM a trap's settings could not be read.
   *
   * @param {object} trap Trap token.
   * @param {object} error Parse error {key, vars}.
   * @param {boolean} fallback True when the last good settings were used.
   * @returns {void}
   */
  function reportConfigProblem(trap, error, fallback) {
    diagnose(fallback ? 'diagnostics.configFallback' : 'diagnostics.configBroken', {
      trap: trapName(trap),
      detail: error ? t(error.key, getLang(), error.vars || {}) : '',
    });
  }

  /**
   * Starts a trap's delay. The trap is switched off meanwhile, so it cannot be
   * set off twice; Re-arm switches it back on. The wait is kept in state, so a
   * sandbox restart does not lose it.
   *
   * @param {object} trap Trap token.
   * @param {object} a Activation details.
   * @returns {{ok: boolean, activationId: string, delayed: boolean}} Result.
   */
  function delayActivation(trap, a) {
    const s = getState();
    trap.set(`status_${MARKER.DISABLED}`, true);
    s.disarmed[trap.id] = { by: 'delay', at: Date.now() };
    s.pending[a.id] = {
      trapId: trap.id,
      due: Date.now() + a.delay * 1000,
      source: a.source,
      triggerTokenId: a.triggerToken?.id || null,
      chain: a.chain,
      origin: a.origin ?? null,
      triggerIsTarget: a.triggerIsTarget,
    };
    scheduleDelayed(a.id, a.delay * 1000);
    const lang = getLang();
    whisperGM(
      a.triggerToken
        ? t('activation.delayedBy', lang, {
            trap: trapName(trap),
            who: a.triggerToken.get('name') || '?',
            seconds: a.delay,
          })
        : t('activation.delayed', lang, { trap: trapName(trap), seconds: a.delay })
    );
    return { ok: true, activationId: a.id, delayed: true };
  }

  /**
   * Sets the timer for a delayed activation.
   *
   * @param {string} id Activation ID.
   * @param {number} ms Milliseconds to wait.
   * @returns {void}
   */
  function scheduleDelayed(id, ms) {
    clearTimeout(timers.get(id));
    timers.set(
      id,
      setTimeout(
        () => {
          timers.delete(id);
          firePending(id);
        },
        Math.max(0, ms)
      )
    );
  }

  /**
   * Fires a delayed activation whose time has come.
   *
   * @param {string} id Activation ID.
   * @returns {boolean} True when it fired.
   */
  function firePending(id) {
    const s = getState();
    const p = s.pending[id];
    if (!p) {
      return false;
    }
    delete s.pending[id];
    const trap = getObj('graphic', p.trapId);
    if (!trap) {
      diagnose('diagnostics.delayedGone', { id: p.trapId });
      return false;
    }
    const { config } = readConfig(trap);
    fire(trap, config, {
      id,
      source: p.source,
      triggerToken: p.triggerTokenId ? getObj('graphic', p.triggerTokenId) : null,
      chain: p.chain || [],
      origin: p.origin,
      delayed: true,
      triggerIsTarget: p.triggerIsTarget !== false,
    });
    return true;
  }

  /**
   * Drops a delayed activation without firing it.
   *
   * @param {string} id Activation ID.
   * @returns {boolean} True when there was one.
   */
  function dropPending(id) {
    const s = getState();
    clearTimeout(timers.get(id));
    timers.delete(id);
    if (!s.pending[id]) {
      return false;
    }
    delete s.pending[id];
    return true;
  }

  /**
   * Picks up delayed activations after a sandbox restart, by the
   * "restartDelayed" setting: ask the GM, fire them, or drop them.
   *
   * @returns {object[]} The waits found ({id, trapId, overdue}).
   */
  function resumePending() {
    const s = getState();
    const found = [];
    for (const [id, p] of Object.entries(s.pending)) {
      const left = p.due - Date.now();
      found.push({ id, trapId: p.trapId, overdue: left <= 0 });
      const mode = getSettings().restartDelayed;
      if (left > 0) {
        scheduleDelayed(id, left);
      } else if (mode === 'activate') {
        firePending(id);
      } else if (mode === 'drop') {
        dropPending(id);
      }
    }
    return found;
  }

  /**
   * Runs an activation now.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @param {object} a {id, source, triggerToken, chain, origin, delayed}.
   * @returns {object} The activation.
   */
  function fire(trap, config, a) {
    firing.add(trap.id);
    const triggerToken =
      a.triggerToken && getObj('graphic', a.triggerToken.id) ? a.triggerToken : null;
    const victims = getVictims(trap, config, a.triggerIsTarget === false ? null : triggerToken);
    const activation = {
      id: a.id,
      trapId: trap.id,
      pageId: trap.get('_pageid'),
      source: a.source,
      triggerTokenId: triggerToken?.id || null,
      victimIds: victims.map((v) => v.id),
      chain: [...(a.chain || []), trap.id],
      origin: a.origin ?? null,
      delayed: !!a.delayed,
      at: Date.now(),
      gmOnly: !!config.gmOnly,
      config,
      targets: new Map(
        victims.map((v) => [v.id, { reported: false, announced: false, outcome: null }])
      ),
      timers: [],
      finished: false,
      theme: getTheme()?.name || 'default',
    };
    live.set(activation.id, activation);
    rememberActivation({
      id: activation.id,
      trapId: trap.id,
      pageId: activation.pageId,
      source: activation.source,
      triggerTokenId: activation.triggerTokenId,
      victimIds: activation.victimIds,
      at: activation.at,
    });
    try {
      emit('activated', publicActivation(activation, trap));
      runOnceEffects(trap, config, activation, triggerToken || victims[0] || null);
      resolveTargets(trap, activation, victims);
    } finally {
      firing.delete(trap.id);
    }
    // Chained traps go off after this one, once.
    if (!activation.gmOnly) {
      activateChained(trap, config, activation);
    }
    if (!activation.targets.size) {
      finish(activation);
    }
    return activation;
  }

  /**
   * Returns the event data for an activation.
   *
   * @param {object} activation Activation.
   * @param {object} trap Trap token.
   * @returns {object} Event data.
   */
  function publicActivation(activation, trap) {
    return {
      activationId: activation.id,
      trapId: activation.trapId,
      trapName: trapName(trap),
      pageId: activation.pageId,
      source: activation.source,
      triggerTokenId: activation.triggerTokenId,
      affectedTokenIds: activation.victimIds,
      chain: activation.chain,
      delayed: activation.delayed,
      origin: activation.origin,
    };
  }

  /**
   * Runs what happens once per activation, whatever the number of targets.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @param {object} activation Activation.
   * @param {object|null} aim Token effects are aimed at.
   * @returns {void}
   */
  function runOnceEffects(trap, config, activation, aim) {
    const guard = (label, fn) => {
      try {
        fn();
      } catch (err) {
        diagnose(
          'diagnostics.actionFailed',
          { trap: trapName(trap), action: label, error: err?.message || String(err) },
          err
        );
      }
    };
    if (!activation.gmOnly) {
      guard('sound', () => playSound(config.sound));
      guard('fx', () => playFx(trap, config.fx, aim));
      guard('areaOfEffect', () => playAreaOfEffect(trap, config.areaOfEffect, aim));
      guard('kaboom', () => playKaboom(trap, config.kaboom));
      if (trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || config.reveal?.onActivate) {
        guard('reveal', () => revealTrap(trap, 'activate'));
      }
    }
    for (const action of config.scenery || []) {
      guard('scenery', () => runScenery(trap, action));
    }
    // TokenMod on chosen tokens, the trigger or the trap: one command.
    const tmTarget = config.tokenModTarget;
    if (config.tokenMod && tmTarget && tmTarget !== 'victims') {
      guard('tokenMod', () =>
        runTokenMod(
          config.tokenMod,
          onceTargetIds(trap, config, activation, tmTarget, 'tokenModTokens')
        )
      );
    }
    // API Command once, or on the trigger, the trap or chosen tokens.
    const apiTarget = config.apiTarget;
    if (config.api && apiTarget && apiTarget !== 'victims') {
      guard('api', () => {
        if (apiTarget === 'once') {
          runCommands(config.api, commandVars(activation, trap, null));
        } else {
          for (const id of onceTargetIds(trap, config, activation, apiTarget, 'apiTokens')) {
            runCommands(config.api, commandVars(activation, trap, getObj('graphic', id)));
          }
        }
      });
    }
    if (config.task?.name) {
      guard('task', () => startTask(trap, config.task, publicActivation(activation, trap)));
    }
  }

  /**
   * Returns the token IDs a once-only action works on.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @param {object} activation Activation.
   * @param {string} target 'trigger', 'trap' or 'tokens'.
   * @param {string} tokensField Field with the chosen token IDs.
   * @returns {string[]} Token IDs.
   */
  function onceTargetIds(trap, config, activation, target, tokensField) {
    if (target === 'trigger') {
      return activation.triggerTokenId ? [activation.triggerTokenId] : [];
    }
    if (target === 'trap') {
      return [trap.id];
    }
    if (target === 'tokens') {
      return (config[tokensField] || []).filter((id) => getObj('graphic', id));
    }
    return [];
  }

  /**
   * Hands each target to the theme. With no targets, the default theme shows
   * the trap's message once, as in 3.x.
   *
   * @param {object} trap Trap token.
   * @param {object} activation Activation.
   * @param {object[]} victims Affected tokens.
   * @returns {void}
   */
  function resolveTargets(trap, activation, victims) {
    const theme = getTheme();
    if (!victims.length) {
      const effect = new TrapEffect(trap, undefined, activation);
      (getThemeByName('default') || theme).activateEffect(effect);
      return;
    }
    for (const victim of victims) {
      const effect = new TrapEffect(trap, victim, activation);
      try {
        const result = theme.activateEffect(effect);
        if (result && typeof result.catch === 'function') {
          result.catch((err) => themeFailed(activation, victim.id, theme, err));
        }
      } catch (err) {
        themeFailed(activation, victim.id, theme, err);
      }
    }
  }

  /**
   * Records a theme failure for one target.
   *
   * @param {object} activation Activation.
   * @param {string} targetId Target token ID.
   * @param {object} theme Trap theme.
   * @param {Error} err Error.
   * @returns {void}
   */
  function themeFailed(activation, targetId, theme, err) {
    diagnose(
      'diagnostics.themeFailed',
      { theme: theme?.name || '?', error: err?.message || String(err) },
      err
    );
    settle(activation, targetId, { outcome: OUTCOMES.ERROR, error: err?.message || String(err) });
  }

  /**
   * Sets off the traps this one is chained to, once.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @param {object} activation Activation.
   * @returns {void}
   */
  function activateChained(trap, config, activation) {
    const names = Array.isArray(config.triggers)
      ? config.triggers
      : config.triggers
        ? [config.triggers]
        : [];
    if (!names.length) {
      return;
    }
    const others = getTrapsOnPage(trap.get('_pageid')).filter(
      (other) =>
        other.id !== trap.id && (names.includes(other.id) || names.includes(other.get('name')))
    );
    for (const other of others) {
      activate(other, {
        source: SOURCES.CHAIN,
        triggerToken: activation.triggerTokenId,
        chain: activation.chain,
        origin: { chainedFrom: activation.id },
      });
    }
  }

  /**
   * Sends a target's announcement: called by TrapEffect.announce() inside an
   * activation.
   *
   * @param {TrapEffect} effect Effect.
   * @param {string} html Message HTML.
   * @returns {void}
   */
  function announceFor(effect, html) {
    const activation = effect.activation;
    if (activation.gmOnly) {
      whisperGM(html);
    } else {
      broadcastAsAnnouncer(html);
    }
    if (effect.notes) {
      whisperGM(`Trap Notes:<br/>${effect.notes}`);
    }
    const target = effect.victim;
    if (!target) {
      return;
    }
    const entry = activation.targets.get(target.id);
    if (!entry || entry.announced) {
      return;
    }
    entry.announced = true;
    runTargetActions(effect, WHEN.ALWAYS, null);
    if (entry.reported) {
      runTargetActions(effect, null, entry.outcome);
    } else {
      // A theme that never reports a result: report "unavailable" in time.
      const timer = setTimeout(() => {
        if (!entry.reported) {
          settle(activation, target.id, { outcome: OUTCOMES.UNAVAILABLE });
        }
      }, getSettings().outcomeTimeout * 1000);
      activation.timers.push(timer);
    }
  }

  /**
   * Records a theme's result for one target: called by TrapEffect.reportOutcome().
   *
   * @param {TrapEffect} effect Effect.
   * @param {object} result Result from the theme.
   * @returns {void}
   */
  function reportOutcomeFor(effect, result) {
    settle(effect.activation, effect.victimId, result, effect);
  }

  /**
   * Cleans a theme's result.
   *
   * @param {*} result Raw result.
   * @returns {object} Clean result.
   */
  function cleanOutcome(result) {
    const r = result && typeof result === 'object' ? result : {};
    const outcome = OUTCOME_LIST.includes(r.outcome) ? r.outcome : OUTCOMES.AFFECTED;
    const damage = (Array.isArray(r.damage) ? r.damage : [])
      .map((d) => ({ amount: toNumber(d?.amount), type: toText(d?.type) || null }))
      .filter((d) => d.amount !== null);
    const extra = {};
    // A theme with several checks (an attack, then a save) lists each result.
    if (Array.isArray(r.steps)) {
      extra.steps = r.steps.filter((s) => OUTCOME_LIST.includes(s));
    }
    for (const key of ['roll', 'ac', 'save', 'dc', 'error', 'details']) {
      if (r[key] !== undefined && r[key] !== null) {
        extra[key] = r[key];
      }
    }
    return { outcome, damage, ...extra };
  }

  /**
   * Settles one target's result: emits the outcome event and runs the actions
   * that wait for it. Each target settles once.
   *
   * @param {object} activation Activation.
   * @param {string} targetId Target token ID.
   * @param {object} result Result.
   * @param {TrapEffect} [effect] The effect, when the theme reported it.
   * @returns {void}
   */
  function settle(activation, targetId, result, effect) {
    const entry = activation?.targets.get(targetId);
    if (!entry || entry.reported) {
      return;
    }
    const clean = cleanOutcome(result);
    entry.reported = true;
    entry.outcome = clean;
    const trap = getObj('graphic', activation.trapId);
    emit('outcome', {
      activationId: activation.id,
      trapId: activation.trapId,
      pageId: activation.pageId,
      targetTokenId: targetId,
      theme: activation.theme,
      ...clean,
    });
    if (clean.outcome === OUTCOMES.ERROR) {
      diagnose('diagnostics.outcomeError', {
        trap: trap ? trapName(trap) : activation.trapId,
        error: clean.error || '?',
      });
    }
    // Actions waiting for a result run now if the target was announced; if not,
    // announce() runs them.
    if (entry.announced) {
      const target = getObj('graphic', targetId);
      if (target && trap) {
        runTargetActions(effect || new TrapEffect(trap, target, activation), null, clean);
      }
    }
    if ([...activation.targets.values()].every((e) => e.reported)) {
      finish(activation);
    }
  }

  /**
   * Returns true when an action's "when" matches a result.
   *
   * @param {string} when WHEN value.
   * @param {object|null} outcome Result, or null for "always" actions.
   * @returns {boolean} True when it should run.
   */
  function whenMatches(when, outcome) {
    const w = when || WHEN.ALWAYS;
    if (!outcome) {
      return w === WHEN.ALWAYS;
    }
    if (w === WHEN.ALWAYS) {
      return false;
    }
    // Every check counts: after an attack and a save, "hit" and "saveFailed"
    // can both match.
    const all = [outcome.outcome, ...(Array.isArray(outcome.steps) ? outcome.steps : [])];
    if (w === WHEN.AFFECTED) {
      return all.some((o) => [OUTCOMES.HIT, OUTCOMES.SAVE_FAILED, OUTCOMES.AFFECTED].includes(o));
    }
    return all.includes(w);
  }

  /**
   * Runs one target's actions: TokenMod and API Command aimed at affected
   * tokens, and Condition Tracker conditions.
   *
   * @param {TrapEffect} effect Effect for the target.
   * @param {string|null} whenAlways WHEN.ALWAYS to run "always" actions.
   * @param {object|null} outcome The result, to run actions waiting for it.
   * @returns {void}
   */
  function runTargetActions(effect, whenAlways, outcome) {
    const activation = effect.activation;
    const config = activation.config;
    const trap = effect.trap;
    const target = effect.victim;
    const check = (when) => (whenAlways ? whenMatches(when, null) : whenMatches(when, outcome));
    const guard = (label, fn) => {
      try {
        fn();
      } catch (err) {
        diagnose(
          'diagnostics.actionFailed',
          { trap: trapName(trap), action: label, error: err?.message || String(err) },
          err
        );
      }
    };
    // 3.x skipped TokenMod and API Command on GM-only traps; a target chosen
    // in 4.0 always runs.
    const legacyQuiet = (field) => activation.gmOnly && !config[field];
    if (
      config.tokenMod &&
      (config.tokenModTarget || 'victims') === 'victims' &&
      !legacyQuiet('tokenModTarget')
    ) {
      if (check(config.tokenModWhen)) {
        guard('tokenMod', () => runTokenMod(config.tokenMod, [target.id]));
      }
    }
    if (config.api && (config.apiTarget || 'victims') === 'victims' && !legacyQuiet('apiTarget')) {
      if (check(config.apiWhen)) {
        guard('api', () => runCommands(config.api, commandVars(activation, trap, target)));
      }
    }
    if (config.condition?.name && check(config.condition.when || WHEN.AFFECTED)) {
      guard('condition', () => applyCondition(trap, config.condition, target, activation));
    }
  }

  /**
   * Ends an activation: clears its timers and deletes a one-shot trap.
   *
   * @param {object} activation Activation.
   * @returns {void}
   */
  function finish(activation) {
    if (activation.finished) {
      return;
    }
    activation.finished = true;
    activation.timers.forEach(clearTimeout);
    live.delete(activation.id);
    if (activation.config.destroyable) {
      const trap = getObj('graphic', activation.trapId);
      if (trap) {
        keepDeletedCopy(trap);
        trap.remove();
      }
    }
  }

  /**
   * Keeps a copy of a one-shot trap before it is deleted, so Re-arm can offer
   * to make it again.
   *
   * @param {object} trap Trap token.
   * @returns {void}
   */
  function keepDeletedCopy(trap) {
    const keys = [
      'name',
      'imgsrc',
      'left',
      'top',
      'width',
      'height',
      'rotation',
      'layer',
      'gmnotes',
      'statusmarkers',
      'aura1_radius',
      'aura1_square',
      'aura1_color',
      'aura2_radius',
      'aura2_square',
      'aura2_color',
      'showname',
      'represents',
    ];
    const copy = { pageid: trap.get('_pageid'), deletedAt: Date.now() };
    for (const key of keys) {
      copy[key] = trap.get(key);
    }
    getState().deleted[trap.id] = copy;
  }

  /**
   * Runs a trap's announcement outside an activation (a theme or Mod calling
   * TrapEffect.announce() directly): everything once, as 3.x did.
   *
   * @param {TrapEffect} effect Effect.
   * @param {string|null} html Message HTML.
   * @param {object} [options] Options.
   * @param {boolean} [options.triggersOnly=false] Only set off chained traps.
   * @returns {void}
   */
  function runStandaloneAnnounce(effect, html, { triggersOnly = false } = {}) {
    const trap = effect.trap;
    const config = effect.json;
    const activation = {
      id: makeId('act'),
      trapId: trap.id,
      triggerTokenId: effect.victimId || null,
      victimIds: effect.victimId ? [effect.victimId] : [],
      chain: [],
    };
    if (triggersOnly) {
      activateChained(trap, config, { ...activation, chain: [trap.id] });
      return;
    }
    if (effect.gmOnly) {
      whisperGM(html);
    } else {
      broadcastAsAnnouncer(html);
    }
    if (effect.notes) {
      whisperGM(`Trap Notes:<br/>${effect.notes}`);
    }
    if (effect.gmOnly) {
      return;
    }
    if (trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`)) {
      revealTrap(trap, 'activate');
    }
    playSound(config.sound);
    playFx(trap, config.fx, effect.victim || null);
    playAreaOfEffect(trap, config.areaOfEffect, effect.victim || null);
    playKaboom(trap, config.kaboom);
    if (effect.victim) {
      runTokenMod(config.tokenMod, [effect.victim.id]);
    }
    runCommands(effect.api, commandVars(activation, trap, effect.victim || null));
    activateChained(trap, config, { ...activation, chain: [trap.id] });
  }

  // Passive detection: characters spotting traps as they move, the circle drawn
  // round a spotted trap, and Reset Detection, which lets the same character
  // spot the trap again.

  /**
   * Returns true when a trap has been spotted.
   *
   * @param {string} trapId Trap ID.
   * @returns {boolean} True when spotted.
   */
  function isNoticed(trapId) {
    return !!getState().noticedTraps[trapId];
  }

  /**
   * Draws the mark round a spotted trap and shows its trigger and area.
   *
   * @param {object} trap Trap token.
   * @param {object} config Trap settings.
   * @returns {void}
   */
  function markTrap(trap, config) {
    const settings = getSettings();
    const pageId = trap.get('_pageid');
    const x = Number(trap.get('left'));
    const y = Number(trap.get('top'));
    if (settings.indicator === 'circle' && typeof PathMath !== 'undefined') {
      try {
        const circle = new PathMath.Circle([x, y, 1], Number(trap.get('width')) / 2);
        const drawn = circle.render(pageId, 'objects', {
          stroke: settings.indicatorColour,
          stroke_width: 5,
        });
        if (drawn?.id) {
          const s = getState();
          s.indicators[trap.id] = [...(s.indicators[trap.id] || []), drawn.id];
        }
      } catch (err) {
        diagnose('diagnostics.indicatorFailed', { error: err?.message || String(err) }, err);
      }
    }
    revealGeometry(trap, config, 'detect');
    if (settings.indicator !== 'none') {
      sendPing(x, y, pageId);
    }
  }

  /**
   * Marks a trap as spotted (3.x's ItsATrap.noticeTrap, called by themes).
   *
   * @param {object} trap Trap token.
   * @param {string} noticeMessage HTML announced to everyone.
   * @returns {boolean} True when the trap had not been spotted before.
   */
  function noticeTrap(trap, noticeMessage) {
    const s = getState();
    if (s.noticedTraps[trap.id]) {
      return false;
    }
    s.noticedTraps[trap.id] = true;
    if (noticeMessage) {
      broadcastAsAnnouncer(noticeMessage);
    }
    const { config } = readConfig(trap);
    if (config.revealWhenSpotted || config.reveal?.onDetect) {
      revealTrap(trap, 'detect');
    } else {
      markTrap(trap, config);
    }
    return true;
  }

  /**
   * Clears a trap's spotted mark: the stored notice, the circle and what the
   * detection revealed. The same character can then spot it again.
   *
   * @param {object|string} trap Trap token or ID.
   * @returns {{indicators: number, moved: number, wasNoticed: boolean}} What was cleared.
   */
  function resetDetection(trap) {
    const id = typeof trap === 'string' ? trap : trap.id;
    const s = getState();
    const wasNoticed = !!s.noticedTraps[id];
    delete s.noticedTraps[id];
    let indicators = 0;
    for (const pathId of s.indicators[id] || []) {
      const path = getPath(pathId);
      if (path) {
        path.remove();
        indicators++;
      }
    }
    delete s.indicators[id];
    const moved = undoReveals(id, 'detect');
    return { indicators, moved, wasNoticed };
  }

  /**
   * Lets the theme passively search for the traps a token can see and is near.
   *
   * @param {object} token Moving token.
   * @returns {void}
   */
  function checkPassiveSearch(token) {
    const theme = getTheme();
    if (!theme || typeof theme.passiveSearch !== 'function') {
      return;
    }
    const traps = getTrapsOnPage(token.get('_pageid')).filter((trap) => !isNoticed(trap.id));
    for (const trap of filterInSight(token, traps)) {
      const { config } = readConfig(trap);
      let dist = searchDistance(token, trap);
      if (Array.isArray(config.triggerPaths)) {
        for (const pathId of config.triggerPaths) {
          const path = getPath(pathId);
          if (path) {
            dist = Math.min(dist, searchDistance(token, path));
          }
        }
      }
      const limit = toNumber(trap.get('aura2_radius')) || toNumber(config.searchDist);
      if (!limit || dist < limit) {
        try {
          const result = theme.passiveSearch(trap, token);
          if (result && typeof result.catch === 'function') {
            result.catch((err) =>
              diagnose(
                'diagnostics.themeFailed',
                { theme: theme.name, error: err?.message || String(err) },
                err
              )
            );
          }
        } catch (err) {
          diagnose(
            'diagnostics.themeFailed',
            { theme: theme.name, error: err?.message || String(err) },
            err
          );
        }
      }
    }
  }

  // Checking a trap: settings that cannot be read, fields with bad values,
  // trigger lines and shapes that are missing, on another page, open or not
  // filled, linked tokens that no longer exist. TrapMaker shows the problems
  // and "!itsatrap check" lists them for a page.

  /**
   * Lists a trap's problems.
   *
   * @param {object} trap Trap token.
   * @returns {object[]} Problems {key, vars}.
   */
  function checkTrap(trap) {
    const problems = [];
    const parsed = parseConfig(trap);
    if (!parsed.ok) {
      problems.push({
        key: getState().lastGood[trap.id] ? 'checks.configFallback' : 'checks.configBroken',
        vars: { detail: parsed.error?.vars?.near ?? '' },
      });
    }
    const config = parsed.ok ? parsed.config : safeLastGood(trap.id);
    for (const field of validateConfig(config)) {
      problems.push({ key: 'checks.badField', vars: { field } });
    }
    const pageId = trap.get('_pageid');
    if (Array.isArray(config.triggerPaths)) {
      if (!config.triggerPaths.length) {
        problems.push({ key: 'checks.noTriggerLines' });
      }
      for (const id of config.triggerPaths) {
        const path = getPath(id);
        if (!path) {
          problems.push({ key: 'checks.triggerMissing', vars: { id } });
        } else if (path.get('_pageid') !== pageId) {
          problems.push({ key: 'checks.triggerOtherPage', vars: { id } });
        }
      }
    }
    if (Array.isArray(config.effectShape)) {
      if (!config.effectShape.length) {
        problems.push({ key: 'checks.noAreaShapes' });
      }
      for (const id of config.effectShape) {
        const path = getPath(id);
        if (!path) {
          problems.push({ key: 'checks.areaMissing', vars: { id } });
        } else if (path.get('_pageid') !== pageId) {
          problems.push({ key: 'checks.areaOtherPage', vars: { id } });
        } else if (!isFilled(path)) {
          problems.push({ key: 'checks.areaNotFilled', vars: { id } });
        } else if (!describeShape(path).closed) {
          problems.push({ key: 'checks.areaNotClosed', vars: { id } });
        }
      }
    }
    const tokenLists = [
      ['ignores', 'checks.ignoreMissing'],
      ['tokenModTokens', 'checks.tokenMissing'],
      ['apiTokens', 'checks.tokenMissing'],
    ];
    for (const [field, key] of tokenLists) {
      for (const id of Array.isArray(config[field]) ? config[field] : []) {
        if (!getObj('graphic', id)) {
          problems.push({ key, vars: { id, field } });
        }
      }
    }
    for (const id of config.reveal?.art || []) {
      if (!getObj('graphic', id)) {
        problems.push({ key: 'checks.artMissing', vars: { id } });
      }
    }
    for (const action of Array.isArray(config.scenery) ? config.scenery : []) {
      for (const id of action.tokens || []) {
        if (!getObj('graphic', id)) {
          problems.push({ key: 'checks.sceneryMissing', vars: { id } });
        }
      }
    }
    const chained = Array.isArray(config.triggers)
      ? config.triggers
      : config.triggers
        ? [config.triggers]
        : [];
    for (const ref of chained) {
      const byId = getObj('graphic', ref);
      const byName = findObjs({ _type: 'graphic', _pageid: pageId, name: ref }).length > 0;
      if (!byId && !byName) {
        problems.push({ key: 'checks.chainMissing', vars: { id: ref } });
      }
    }
    if (toNumberish(config.delay) && (config.stopAt || 'center') !== 'none') {
      problems.push({ key: 'checks.delayStops' });
    }
    return problems;
  }

  /**
   * Reads the last good settings for a trap.
   *
   * @param {string} trapId Trap ID.
   * @returns {object} Settings or {}.
   */
  function safeLastGood(trapId) {
    try {
      return JSON.parse(getState().lastGood[trapId] || '{}');
    } catch {
      return {};
    }
  }

  /**
   * Returns true when a value is a positive number.
   *
   * @param {*} v Value.
   * @returns {boolean} True when positive.
   */
  function toNumberish(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0;
  }

  // Roll20 query helpers for chat buttons. Values the GM types or picks are
  // escaped so commas, pipes and braces cannot break the query.

  // Separates the values a button sends after its command.
  const SEP = '&&';
  // Joins a query option's label and value (see option()).
  const PAIR = '\u001f';

  /**
   * Joins a label and the value a query option sends.
   *
   * @param {string} label Shown label.
   * @param {string} value Sent value.
   * @returns {string} Option.
   */
  function pair(label, value) {
    return `${label}${PAIR}${value}`;
  }

  /**
   * Builds one query option. Options made with pair() show the label and send
   * the value; both parts are escaped separately.
   *
   * @param {string} raw Option, or a label and value from pair().
   * @returns {string} Option text.
   */
  function option(raw) {
    const text = String(raw);
    const i = text.indexOf(PAIR);
    if (i < 0) {
      return escapeForQuery(text);
    }
    return `${escapeForQuery(text.slice(0, i))},${escapeForQuery(text.slice(i + 1))}`;
  }

  /**
   * Builds a Roll20 query.
   *
   * @param {string} prompt Prompt text.
   * @param {string[]|null} [options] Options; a free-text query when omitted.
   * @param {string} [defaultText=''] Default for free text.
   * @returns {string} Query text.
   */
  function query(prompt, options, defaultText = '') {
    if (options && options.length) {
      return `?{${escapeForQuery(prompt)}|${options.map(option).join('|')}}`;
    }
    return `?{${escapeForQuery(prompt)}|${escapeForQuery(String(defaultText ?? ''))}}`;
  }

  // Chat cards: the main menu, the trap list for a page, the page check,
  // settings, delayed activations and the command list.

  // [sub-command, help key] for the help card and the Help handout.
  const COMMAND_LIST = [
    ['', 'menu'],
    ['trapmaker', 'trapmaker'],
    ['traps', 'traps'],
    ['check', 'check'],
    ['activate <trap>', 'activate'],
    ['rearm <trap>', 'rearm'],
    ['reset <trap>', 'reset'],
    ['recreate <trap>', 'recreate'],
    ['pending', 'pending'],
    ['settings', 'settings'],
    ['set-setting <key> <value>', 'setSetting'],
    ['lang <code>', 'lang'],
    ['journal rebuild', 'journal'],
    ['help', 'help'],
  ];

  /**
   * Returns the page a GM is looking at.
   *
   * @param {string|null} playerId Player ID.
   * @returns {string} Page ID.
   */
  function gmPageId(playerId) {
    const player = playerId ? getObj('player', playerId) : null;
    return (player && player.get('_lastpage')) || Campaign().get('playerpageid');
  }

  /**
   * Describes a trap's state in a few words.
   *
   * @param {object} trap Trap token.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function describeTrapState(trap, lang) {
    const states = [];
    states.push(
      trap.get(`status_${MARKER.DISABLED}`) ? t('state.disabled', lang) : t('state.armed', lang)
    );
    if (trap.get('layer') !== 'gmlayer') {
      states.push(t('state.revealed', lang));
    }
    if (isNoticed(trap.id)) {
      states.push(t('state.noticed', lang));
    }
    if (getState().disarmed[trap.id]?.by === 'delay') {
      states.push(t('state.waiting', lang));
    }
    return states.join(' • ');
  }

  /**
   * Shows the main menu.
   *
   * @param {string|null} playerId GM.
   * @returns {void}
   */
  function showMenu(playerId) {
    const lang = getLang();
    const tr = (key, vars) => t(key, lang, vars);
    const pageId = gmPageId(playerId);
    const traps = getAllTrapsOnPage(pageId);
    const armed = traps.filter(
      (tp) => !tp.get(`status_${MARKER.DISABLED}`) && tp.get('layer') === 'gmlayer'
    );
    const noticed = traps.filter((tp) => isNoticed(tp.id));
    const pending = Object.keys(getState().pending).length;
    const theme = getTheme();
    const status = companionStatus();
    const companions = [
      ['TokenMod', status.tokenMod],
      ['TaskAutomation', status.taskAutomation],
      ['Condition Tracker', status.conditionTracker],
      ['Locksmith', status.locksmith],
      ['ScriptCards', status.scriptCards],
    ]
      .filter(([, on]) => on)
      .map(([name]) => name);

    const rows = [
      buildSectionLabel(tr('menu.page')),
      buildRow(tr('menu.traps'), escapeHtml(String(traps.length))),
      buildRow(tr('menu.armed'), escapeHtml(String(armed.length))),
      buildRow(tr('menu.noticed'), escapeHtml(String(noticed.length))),
      buildRow(tr('menu.pending'), escapeHtml(String(pending))),
      buildRow(tr('menu.theme'), escapeHtml(theme?.name || 'default')),
      buildRow(tr('menu.companions'), escapeHtml(companions.join(', ') || tr('values.none'))),
      `<div>${buildMuted(tr('menu.hint', { macro: MACRO_NAME }))}</div>`,
      `<div style="text-align:center">${[
        buildButton(tr('buttons.trapMaker'), `${COMMAND} trapmaker`),
        buildButton(tr('buttons.traps'), `${COMMAND} traps`),
        buildSecondaryButton(tr('buttons.checkPage'), `${COMMAND} check`),
        buildSecondaryButton(tr('buttons.pending'), `${COMMAND} pending`),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} settings`),
        buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
      ].join('')}</div>`,
    ];
    whisper(playerId, tr('titles.menu'), rows.join(''));
  }

  /**
   * Lists the traps on the GM's page with their state and quick buttons.
   *
   * @param {string|null} playerId GM.
   * @returns {void}
   */
  function showTraps(playerId) {
    const lang = getLang();
    const tr = (key, vars) => t(key, lang, vars);
    const traps = getAllTrapsOnPage(gmPageId(playerId)).sort((a, b) =>
      trapName(a).localeCompare(trapName(b))
    );
    const rows = [];
    if (!traps.length) {
      rows.push(buildMuted(tr('menu.noTraps')));
    }
    for (const trap of traps) {
      const buttons = [
        buildSecondaryButton(tr('buttons.edit'), `${COMMAND} trapmaker ${trap.id}`),
        buildSecondaryButton(tr('buttons.activate'), `${COMMAND} activate ${trap.id}`),
        buildSecondaryButton(tr('buttons.rearm'), `${COMMAND} rearm ${trap.id}`),
      ].join('');
      rows.push(
        buildPropertyRow(
          `<strong>${escapeHtml(trapName(trap))}</strong>`,
          escapeHtml(describeTrapState(trap, lang)),
          buttons
        )
      );
    }
    rows.push(
      `<div style="text-align:center">${buildSecondaryButton(tr('buttons.menu'), COMMAND)}</div>`
    );
    whisper(playerId, tr('titles.traps'), rows.join(''));
  }

  /**
   * Checks every trap on the GM's page and lists the problems.
   *
   * @param {string|null} playerId GM.
   * @returns {number} Problems found.
   */
  function showCheck(playerId) {
    const lang = getLang();
    const tr = (key, vars) => t(key, lang, vars);
    const traps = getAllTrapsOnPage(gmPageId(playerId));
    const rows = [];
    let count = 0;
    for (const trap of traps) {
      const problems = checkTrap(trap);
      if (!problems.length) {
        continue;
      }
      count += problems.length;
      rows.push(
        buildPropertyRow(
          `<strong>${escapeHtml(trapName(trap))}</strong>`,
          '',
          buildSecondaryButton(tr('buttons.edit'), `${COMMAND} trapmaker ${trap.id}`)
        )
      );
      for (const p of problems) {
        rows.push(buildProblem(tr(p.key, p.vars || {})));
      }
    }
    rows.unshift(
      `<div>${escapeHtml(tr('menu.checked', { traps: traps.length, problems: count }))}</div>`
    );
    whisper(playerId, tr('titles.check'), rows.join(''));
    return count;
  }

  /**
   * Lists delayed activations still waiting, with fire and drop buttons.
   *
   * @param {string|null} playerId GM.
   * @returns {void}
   */
  function showPending(playerId) {
    const lang = getLang();
    const tr = (key, vars) => t(key, lang, vars);
    const rows = [];
    const pending = Object.entries(getState().pending);
    if (!pending.length) {
      rows.push(buildMuted(tr('menu.noPending')));
    }
    for (const [id, p] of pending) {
      const trap = getObj('graphic', p.trapId);
      const left = Math.round((p.due - Date.now()) / 1000);
      const when = left > 0 ? tr('values.seconds', { n: left }) : tr('menu.overdue');
      rows.push(
        buildPropertyRow(
          `<strong>${escapeHtml(trap ? trapName(trap) : p.trapId)}</strong>`,
          escapeHtml(when),
          [
            buildSecondaryButton(tr('buttons.fire'), `${COMMAND} pending fire ${id}`),
            buildSecondaryButton(tr('buttons.drop'), `${COMMAND} pending drop ${id}`),
          ].join('')
        )
      );
    }
    whisper(playerId, tr('titles.pending'), rows.join(''));
  }

  /**
   * Describes a setting's value.
   *
   * @param {string} key Setting.
   * @param {*} value Value.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function describeSetting(key, value, lang) {
    if (key === 'language') {
      const def = LOCALE_DEFINITIONS.find((l) => l.code === value);
      return def ? `${def.nativeName || def.name} (${value})` : String(value);
    }
    if (SETTING_CHOICES[key]) {
      return t(`settingValues.${key}.${value}`, lang);
    }
    return String(value);
  }

  /**
   * Builds the query a setting's button sends.
   *
   * @param {string} key Setting.
   * @param {string} lang Locale.
   * @returns {string} Query text.
   */
  function settingQuery(key, lang) {
    const prompt = t(`settings.${key}`, lang);
    if (key === 'language') {
      return query(
        prompt,
        LOCALE_DEFINITIONS.map((l) => pair(l.nativeName || l.name, l.code))
      );
    }
    if (SETTING_CHOICES[key]) {
      return query(
        prompt,
        SETTING_CHOICES[key].map((v) => pair(t(`settingValues.${key}.${v}`, lang), v))
      );
    }
    if (NUMBER_SETTINGS[key]) {
      const [min, max] = NUMBER_SETTINGS[key];
      return query(`${prompt} (${min}-${max})`, null, getSettings()[key]);
    }
    return query(prompt, null, getSettings()[key]);
  }

  /**
   * Shows the settings card.
   *
   * @param {string|null} playerId GM.
   * @returns {void}
   */
  function showSettings(playerId) {
    const lang = getLang();
    const tr = (key, vars) => t(key, lang, vars);
    const settings = getSettings();
    const rows = Object.keys(DEFAULT_SETTINGS).map((key) =>
      buildPropertyRow(
        escapeHtml(tr(`settings.${key}`)),
        escapeHtml(describeSetting(key, settings[key], lang)),
        buildSecondaryButton(
          tr('buttons.change'),
          `${COMMAND} set-setting ${key} ${settingQuery(key, lang)}`
        )
      )
    );
    rows.push(
      `<div style="text-align:center">${[
        buildSecondaryButton(
          tr('buttons.resetSettings'),
          `${COMMAND} set-setting reset ${query(tr('prompts.confirmReset'), [pair(tr('choices.no'), 'no'), pair(tr('choices.yes'), 'yes')])}`
        ),
        buildSecondaryButton(tr('buttons.menu'), COMMAND),
      ].join('')}</div>`
    );
    whisper(playerId, tr('titles.settings'), rows.join(''));
  }

  /**
   * Shows the command list.
   *
   * @param {string|null} playerId Player.
   * @returns {void}
   */
  function showHelp(playerId) {
    const lang = getLang();
    const rows = COMMAND_LIST.map(([cmd, key]) =>
      buildRow(`${COMMAND} ${cmd}`.trim(), escapeHtml(t(`help.${key}`, lang)))
    );
    rows.push(`<div>${buildMuted(t('help.more', lang, { help: HANDOUT_HELP_NAME }))}</div>`);
    whisper(playerId, t('titles.help', lang), rows.join(''));
  }

  // Journal handouts: the Help handout and the Command Deck. Both are rebuilt on
  // every start and when the language changes, so they always match the
  // installed version.

  const STYLE = {
    outer: `background:${COLOR_CARD_BG_BOTTOM};color:${COLOR_TEXT};padding:14px 18px;border:1px solid ${COLOR_BORDER};border-radius:6px;font-family:Arial,sans-serif;line-height:1.5;`,
    header: `background:${COLOR_HEADER_BG};padding:12px;border-radius:4px;text-align:center;border-bottom:3px solid ${COLOR_ACCENT};margin-bottom:12px;`,
    h1: `color:${COLOR_HEADER_TEXT};margin:0;font-size:1.8em;letter-spacing:0.05em;`,
    subtitle: `color:${COLOR_MUTED};margin:4px 0 0 0;font-size:0.9em;`,
    h2: `color:${COLOR_ACCENT};border-bottom:1px solid ${COLOR_BORDER};padding-bottom:3px;margin:18px 0 8px 0;font-size:1.25em;`,
    p: `color:${COLOR_TEXT};margin:6px 0;`,
    li: `color:${COLOR_TEXT};margin:3px 0;`,
    table: 'width:100%;border-collapse:collapse;margin:6px 0;font-size:0.92em;',
    th: `background:${COLOR_HEADER_BG};color:${COLOR_HEADER_TEXT};padding:5px 8px;text-align:left;border:1px solid ${COLOR_BORDER};`,
    td: `padding:5px 8px;border:1px solid ${COLOR_BORDER};vertical-align:top;color:${COLOR_TEXT};`,
    code: 'font-family:monospace;color:#d9c2ff;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON2_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON2_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

  // Sections of the Help handout, in order. Each has a heading and either a
  // body paragraph or a list of points in the locale (handout.<key>).
  const SECTIONS = [
    ['overview', 'body'],
    ['quickStart', 'steps'],
    ['trapMaker', 'points'],
    ['triggers', 'points'],
    ['activation', 'points'],
    ['targets', 'points'],
    ['scenery', 'points'],
    ['detection', 'points'],
    ['rearm', 'points'],
    ['chains', 'points'],
    ['companions', 'points'],
    ['themes', 'points'],
  ];

  // The public functions listed in the handout's API table.
  const API_ROWS = [
    ['activate(trap, options)', 'activate'],
    ['on(event, fn)', 'on'],
    ['rearm(trap, options)', 'rearm'],
    ['resetDetection(trap)', 'resetDetection'],
    ['lockPickFailed(report)', 'lockPickFailed'],
    ['getTrapsOnPage(pageId)', 'getTrapsOnPage'],
    ['registerTheme(theme)', 'registerTheme'],
  ];

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped here).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @returns {string} HTML string.
   */
  function table(headings, rows) {
    const head = headings.map((h) => `<th style="${STYLE.th}">${escapeHtml(h)}</th>`).join('');
    const body = rows
      .map((cells) => `<tr>${cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join('')}</tr>`)
      .join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a list from a translated array.
   *
   * @param {*} items Translated value (an array of strings).
   * @param {boolean} [ordered=false] Use a numbered list.
   * @returns {string} HTML string.
   */
  function list(items, ordered = false) {
    const tag = ordered ? 'ol' : 'ul';
    const lis = (Array.isArray(items) ? items : [])
      .map((item) => `<li style="${STYLE.li}">${escapeHtml(item)}</li>`)
      .join('');
    return `<${tag}>${lis}</${tag}>`;
  }

  /**
   * Builds a link.
   *
   * @param {string} url URL.
   * @param {string} label Link text.
   * @returns {string} HTML anchor.
   */
  function link(url, label) {
    return `<a href="${escapeHtml(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
  }

  /**
   * Builds the Help handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildHelpHtml(locale) {
    const lang = getLocale(locale);
    const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
    const raw = (key) => tRaw(`handout.${key}`, lang);
    const code = (text) => `<span style="${STYLE.code}">${escapeHtml(text)}</span>`;
    const p = (key, vars) => `<p style="${STYLE.p}">${h(key, vars)}</p>`;
    const section = (key, body) => `<h2 style="${STYLE.h2}">${h(`${key}.heading`)}</h2>${body}`;

    const sections = SECTIONS.map(([key, kind]) =>
      section(
        key,
        kind === 'body'
          ? p(`${key}.body`, { macro: MACRO_NAME })
          : list(raw(`${key}.${kind}`), kind === 'steps')
      )
    ).join('');
    const commands = COMMAND_LIST.map(([cmd, key]) => [
      code(`${COMMAND} ${cmd}`.trim()),
      escapeHtml(t(`help.${key}`, lang)),
    ]);
    const settings = Object.keys(DEFAULT_SETTINGS).map((key) => [
      code(key),
      escapeHtml(t(`handout.settings.rows.${key}`, lang)),
    ]);
    const api = API_ROWS.map(([fn, key]) => [
      code(`ItsATrap.${fn}`),
      escapeHtml(t(`handout.api.rows.${key}`, lang)),
    ]);
    const keywords = [
      'TRAP_ID',
      'VICTIM_ID',
      'VICTIM_CHAR_ID',
      'VICTIM_CHAR_NAME',
      'TARGET_ID',
      'TRIGGER_ID',
      'ACTIVATION_ID',
      'AFFECTED_IDS',
      'PAGE_ID',
    ].map((k) => [code(k), escapeHtml(t(`handout.keywords.rows.${k}`, lang))]);
    const locales = LOCALE_DEFINITIONS.map((def) => [
      escapeHtml(def.name),
      escapeHtml(def.nativeName || def.name),
      `${buildLocaleFlag(def)}${code(def.code)}`,
    ]);
    const { original, jumpgate, maintainer } = AUTHOR_LINKS;

    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${h('versionLabel')} ${SCRIPT_VERSION} • ${h('subtitle')}</p>
    </div>
    ${sections}
    ${section('keywords', `${p('keywords.intro')}${table([t('handout.keywords.colKeyword', lang), t('handout.keywords.colDesc', lang)], keywords)}`)}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('api', `${p('api.intro')}${table([t('handout.api.colFunction', lang), t('handout.api.colDesc', lang)], api)}${list(raw('api.events'))}`)}
    ${section('upgrading', list(raw('upgrading.points')))}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `${p('languages.body')}${table([t('handout.languages.colLanguage', lang), t('handout.languages.colNative', lang), t('handout.languages.colCode', lang)], locales)}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.marketplace, 'Marketplace')}</p>
       <p style="${STYLE.p}">${h('credits.jumpgate')} ${link(jumpgate.profile, jumpgate.name)}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       ${p('credits.support')}`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
  }

  /**
   * Builds the Command Deck handout HTML.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML string.
   */
  function buildDeckHtml(locale) {
    const lang = getLocale(locale);
    const tr = (key, vars) => t(key, lang, vars);
    const btn = (key, cmd, dark = false) =>
      `<a href="${escapeHtml(`${COMMAND} ${cmd}`.trim())}" style="${dark ? STYLE.btnDark : STYLE.btn}">${escapeHtml(tr(`buttons.${key}`))}</a>`;
    const group = (titleKey, descKey, buttons) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div><div>${buttons.join('')}</div>`;

    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${DECK_TITLE} • v${SCRIPT_VERSION}</p>
    </div>
    ${group('deck.menuTitle', 'deck.menuDesc', [btn('menu', ''), btn('traps', 'traps', true), btn('checkPage', 'check', true), btn('pending', 'pending', true), btn('settings', 'settings', true), btn('help', 'help', true)])}
    ${group('deck.selectedTitle', 'deck.selectedDesc', [btn('trapMaker', 'trapmaker'), btn('activate', 'activate'), btn('rearm', 'rearm'), btn('rearmAll', 'rearm --detection', true), btn('resetDetection', 'reset', true)])}
    ${group('deck.toolsTitle', 'deck.toolsDesc', [btn('rebuild', 'journal rebuild', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME, macro: MACRO_NAME }))}</div>
  </div>`;
  }

  /**
   * Creates or updates a handout, removing duplicates with the same name.
   *
   * @param {string} name Handout name.
   * @param {string} html Handout notes HTML.
   * @returns {void}
   */
  function upsertHandout(name, html) {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
    const handout = primary || createObj('handout', { name, ...{} });
    if (!handout) {
      return;
    }
    handout.set({ inplayerjournals: '', controlledby: '' });
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
  }

  /**
   * Creates or refreshes the Help and Command Deck handouts in the GM's language.
   *
   * @returns {void}
   */
  function installHandouts() {
    const lang = getLang();
    upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
    upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
  }

  // Re-arm: put a trap back as it was before it went off, so it can go off
  // again. Moves back what the activation revealed, switches back on a trap
  // that the Mod switched off for its delay, and optionally puts back scenery
  // whose actions opt in. A one-shot trap whose token was deleted can be made
  // again from the copy kept when it was deleted.

  /**
   * Re-arms a trap.
   *
   * @param {object|string} trapOrId Trap token or ID.
   * @param {object} [options] Options.
   * @param {boolean} [options.scenery=true] Put back opted-in scenery.
   * @param {boolean} [options.detection=false] Also reset detection.
   * @returns {object} What was done: {ok, reason?, moved, enabled, scenery, detection, stillDisabled, deleted?}.
   */
  function rearm(trapOrId, { scenery = true, detection = false } = {}) {
    const id = typeof trapOrId === 'string' ? trapOrId : trapOrId?.id;
    const trap = typeof trapOrId === 'string' ? getObj('graphic', trapOrId) : trapOrId;
    const s = getState();
    if (!trap) {
      const copy = s.deleted[id];
      return { ok: false, reason: copy ? 'deleted' : 'notFound', deleted: copy || null };
    }
    const { config } = readConfig(trap);
    const moved = undoReveals(trap.id, 'activate');
    if (trap.get('layer') !== 'gmlayer') {
      trap.set('layer', 'gmlayer');
    }
    let enabled = false;
    if (s.disarmed[trap.id]) {
      trap.set(`status_${MARKER.DISABLED}`, false);
      delete s.disarmed[trap.id];
      enabled = true;
    }
    const sceneryCount = scenery ? resetScenery(trap, config.scenery) : 0;
    const detectionResult = detection ? resetDetection(trap) : null;
    return {
      ok: true,
      moved,
      enabled,
      scenery: sceneryCount,
      detection: detectionResult,
      stillDisabled: !!trap.get(`status_${MARKER.DISABLED}`),
    };
  }

  /**
   * Makes a deleted one-shot trap again from the copy kept when it went off.
   * The new token has a new ID: chained traps and links that named the old ID
   * need setting again.
   *
   * @param {string} oldId The deleted trap's ID.
   * @returns {{ok: boolean, trap?: object, reason?: string}} Result.
   */
  function recreate(oldId) {
    const s = getState();
    const copy = s.deleted[oldId];
    if (!copy) {
      return { ok: false, reason: 'noCopy' };
    }
    const { pageid, deletedAt, ...props } = copy;
    let trap = null;
    try {
      trap = createObj('graphic', { ...props, _pageid: pageid, pageid, layer: 'gmlayer' });
    } catch {
      trap = null;
    }
    if (!trap) {
      return { ok: false, reason: 'createFailed' };
    }
    delete s.deleted[oldId];
    s.lastGood[trap.id] = s.lastGood[oldId];
    delete s.lastGood[oldId];
    for (const key of ['scenery', 'reveals', 'indicators', 'noticedTraps']) {
      if (s[key][oldId] !== undefined) {
        s[key][trap.id] = s[key][oldId];
        delete s[key][oldId];
      }
    }
    return { ok: true, trap };
  }

  // Rolling dice in the sandbox and checking dice expressions typed in TrapMaker.

  /**
   * Rolls a dice expression without posting it to chat.
   *
   * @param {string} expr Dice expression, such as "2d6+3".
   * @returns {Promise<object>} Roll20's roll results ({total, rolls, ...}).
   */
  function rollExpression(expr) {
    return new Promise((resolve, reject) => {
      try {
        sendChat('ItsATrap', `/w gm [[${expr}]]`, (msgs) => {
          try {
            resolve(msgs[0].inlinerolls[0].results);
          } catch (err) {
            reject(new Error(`Could not roll "${expr}": ${err?.message || err}`));
          }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  // Plain dice maths: numbers, NdM with Roll20's common modifiers, + - * / and
  // brackets, floor/ceil/round/abs. No attribute calls, queries or macros.
  const TOKEN =
    /\s*(?:(\d*d(?:\d+|F)(?:(?:kh|kl|dh|dl|k|d|r|ro|cs|cf|!|!!|!p|>|<|=|s|sa|sd)\d*)*)|(\d+(?:\.\d+)?)|(floor|ceil|round|abs)\s*\(|([-+*/()]))/iy;

  /**
   * Checks a dice expression typed by the GM.
   *
   * @param {*} raw Expression.
   * @returns {{ok: boolean, expr: string, at?: number}} Result; at is where it went wrong.
   */
  function checkDice(raw) {
    const expr = toText(raw);
    if (!expr) {
      return { ok: false, expr, at: 0 };
    }
    let depth = 0;
    let expectValue = true;
    let i = 0;
    TOKEN.lastIndex = 0;
    while (i < expr.length) {
      TOKEN.lastIndex = i;
      const m = TOKEN.exec(expr);
      if (!m) {
        if (/\s/.test(expr[i])) {
          i++;
          continue;
        }
        return { ok: false, expr, at: i };
      }
      const [whole, dice, num, fn, op] = m;
      if (dice || num) {
        if (!expectValue) {
          return { ok: false, expr, at: i };
        }
        expectValue = false;
      } else if (fn) {
        if (!expectValue) {
          return { ok: false, expr, at: i };
        }
        depth++;
      } else if (op === '(') {
        if (!expectValue) {
          return { ok: false, expr, at: i };
        }
        depth++;
      } else if (op === ')') {
        if (expectValue || depth === 0) {
          return { ok: false, expr, at: i };
        }
        depth--;
      } else if (op === '-' || op === '+') {
        // A sign before a value is fine.
        expectValue = true;
      } else {
        if (expectValue) {
          return { ok: false, expr, at: i };
        }
        expectValue = true;
      }
      i += whole.length;
    }
    return depth === 0 && !expectValue ? { ok: true, expr } : { ok: false, expr, at: expr.length };
  }

  // TrapMaker: the trap's settings card in chat. Each row is a button that asks
  // for the new value with a Roll20 query; buttons carry the trap's ID, so two
  // GMs editing two traps never cross.
  //
  // Every change is checked before it is saved. Selections for trigger lines
  // and activation shapes are checked for type, page, fill and closure, and a
  // change that fails leaves the trap's previous settings in place.

  /**
   * Makes a token into a trap the first time TrapMaker opens on it.
   *
   * @param {object} token Roll20 graphic.
   * @returns {boolean} True when it was made a trap now.
   */
  function makeTrap(token) {
    if (isTrap(token)) {
      return false;
    }
    token.set({
      [`status_${MARKER.TRAP}`]: true,
      name: token.get('name') || 'A cunning trap',
      aura1_square: true,
      layer: 'gmlayer',
    });
    writeConfig(token, { effectShape: 'self', stopAt: 'center' });
    return true;
  }

  /**
   * Builds the command a property button sends.
   *
   * @param {string} trapId Trap ID.
   * @param {string} prop Property ID.
   * @param {string[]} queries Queries or fixed values.
   * @param {string} [verb='set'] Sub-command.
   * @returns {string} Command.
   */
  function propCommand(trapId, prop, queries, verb = 'set') {
    return `${COMMAND} ${verb} ${trapId} ${[prop, ...queries].join(SEP)}`;
  }

  /**
   * Describes a target choice in words.
   *
   * @param {string} target Target.
   * @param {string[]} tokens Chosen tokens.
   * @param {string} lang Locale.
   * @returns {string} Text.
   */
  function targetText(target, tokens, lang) {
    const base = t(`targets.${target || 'victims'}`, lang);
    return target === 'tokens' ? `${base} (${(tokens || []).length})` : base;
  }

  /**
   * Builds the TrapMaker card body for a trap.
   *
   * @param {object} trap Trap token.
   * @returns {string} HTML.
   */
  function buildTrapMaker(trap) {
    const lang = getLang();
    const tr = (key, vars) => t(key, lang, vars);
    const parsed = parseConfig(trap);
    const { config: e } = readConfig(trap);
    const id = trap.id;
    const page = getObj('page', trap.get('_pageid'));
    const units = page?.get('scale_units') || 'ft';
    const s = getState();
    const rows = [];
    const row = (prop, labelKey, value, queries) => {
      const button = buildSecondaryButton(tr(labelKey), propCommand(id, prop, queries));
      rows.push(buildPropertyRow('', escapeHtml(toText(value) || '-'), button));
    };
    const yesNo = [tr('choices.yes'), tr('choices.no')];
    const yn = (v) => (v ? tr('choices.yes') : tr('choices.no'));

    // State line.
    const states = [];
    states.push(trap.get(`status_${MARKER.DISABLED}`) ? tr('state.disabled') : tr('state.armed'));
    if (trap.get('layer') !== 'gmlayer') {
      states.push(tr('state.revealed'));
    }
    if (isNoticed(id)) {
      states.push(tr('state.noticed'));
    }
    if (s.disarmed[id]?.by === 'delay') {
      states.push(tr('state.waiting'));
    }
    rows.push(
      `<div style="text-align:center;font-size:0.9em">${escapeHtml(states.join(' • '))}</div>`
    );
    for (const p of checkTrap(trap)) {
      rows.push(buildProblem(tr(p.key, p.vars || {})));
    }
    if (!parsed.ok && s.lastGood[id]) {
      rows.push(buildButton(tr('buttons.restoreSettings'), `${COMMAND} restore ${id}`));
    }

    // Core.
    rows.push(buildSectionLabel(tr('sections.core')));
    row('name', 'props.name', trap.get('name'), [
      query(tr('prompts.name'), null, trap.get('name')),
    ]);
    row('type', 'props.type', e.type || 'trap', [
      query(tr('prompts.type'), null, e.type || 'trap'),
    ]);
    row('message', 'props.message', e.message, [query(tr('prompts.message'))]);
    row('disabled', 'props.disabled', yn(trap.get(`status_${MARKER.DISABLED}`)), [
      query(tr('prompts.disabled'), yesNo),
    ]);
    row('gmOnly', 'props.gmOnly', yn(e.gmOnly), [query(tr('prompts.gmOnly'), yesNo)]);
    row('notes', 'props.notes', e.notes, [query(tr('prompts.notes'))]);

    // Trigger.
    rows.push(buildSectionLabel(tr('sections.trigger')));
    rows.push(`<div>${buildMuted(tr('hints.trigger'))}</div>`);
    const triggerValue = Array.isArray(e.triggerPaths)
      ? tr('values.lines', { count: e.triggerPaths.length })
      : e.triggerPaths === 'none'
        ? tr('values.none')
        : trap.get('aura1_square')
          ? tr('values.selfRectangle')
          : tr('values.selfCircle');
    const triggerOptions = ['selfRectangle', 'selfCircle', 'selectedLines', 'none'];
    row('triggerPaths', 'props.triggerPaths', triggerValue, [
      query(
        tr('prompts.triggerPaths'),
        triggerOptions.map((o) => pair(tr(`choices.${o}`), o))
      ),
    ]);
    if (e.triggerPaths !== 'none') {
      const stops = ['center', 'edge', 'none'];
      row('stopAt', 'props.stopAt', tr(`values.stop.${e.stopAt || 'center'}`), [
        query(
          tr('prompts.stopAt'),
          stops.map((o) => pair(tr(`values.stop.${o}`), o))
        ),
      ]);
      row(
        'ignores',
        'props.ignores',
        Array.isArray(e.ignores) && e.ignores.length
          ? tr('values.tokens', { count: e.ignores.length })
          : tr('values.none'),
        [
          query(tr('prompts.ignores'), [
            pair(tr('choices.selectedTokens'), 'selected'),
            pair(tr('values.none'), 'none'),
          ]),
        ]
      );
      row('flying', 'props.flying', yn(trap.get(`status_${MARKER.FLYING}`)), [
        query(tr('prompts.flying'), yesNo),
      ]);
      row('delay', 'props.delay', e.delay ? tr('values.seconds', { n: e.delay }) : '', [
        query(tr('prompts.delay'), null, e.delay || ''),
      ]);
    }

    // Activation.
    rows.push(buildSectionLabel(tr('sections.activation')));
    rows.push(`<div>${buildMuted(tr('hints.area'))}</div>`);
    const shape = trap.get('aura1_radius')
      ? 'burst'
      : Array.isArray(e.effectShape)
        ? 'shapes'
        : 'self';
    const areaValue =
      shape === 'shapes'
        ? tr('values.shapes', { count: e.effectShape.length })
        : tr(`values.area.${shape}`);
    row('effectShape', 'props.effectShape', areaValue, [
      query(
        tr('prompts.effectShape'),
        ['self', 'burst', 'selectedShapes'].map((o) => pair(tr(`choices.${o}`), o))
      ),
    ]);
    if (shape === 'burst') {
      row('effectDistance', 'props.effectDistance', `${trap.get('aura1_radius')} ${units}`, [
        query(`${tr('prompts.effectDistance')} (${units})`, null, trap.get('aura1_radius')),
      ]);
    }
    const fx = e.fx
      ? [e.fx.name, e.fx.offset && `@${e.fx.offset}`, e.fx.direction && `→${e.fx.direction}`]
          .filter(Boolean)
          .join(' ')
      : '';
    row('fx', 'props.fx', fx, [
      query(tr('prompts.fxName'), null, e.fx?.name || ''),
      query(tr('prompts.fxOffset')),
      query(tr('prompts.fxDirection')),
    ]);
    const tracks = findObjs({ _type: 'jukeboxtrack' })
      .map((tk) => tk.get('title'))
      .filter(Boolean)
      .sort();
    row('sound', 'props.sound', e.sound, [
      query(tr('prompts.sound'), [
        pair(tr('values.none'), 'none'),
        ...tracks.map((title) => pair(title, title)),
      ]),
    ]);
    const chained = Array.isArray(e.triggers) ? e.triggers : e.triggers ? [e.triggers] : [];
    row(
      'triggers',
      'props.triggers',
      chained.length ? tr('values.traps', { count: chained.length }) : tr('values.none'),
      [
        query(tr('prompts.triggers'), [
          pair(tr('choices.selectedTraps'), 'selected'),
          pair(tr('values.none'), 'none'),
        ]),
      ]
    );
    row('destroyable', 'props.destroyable', yn(e.destroyable), [
      query(tr('prompts.destroyable'), yesNo),
    ]);

    // Detection and reveal.
    rows.push(buildSectionLabel(tr('sections.detection')));
    const dist = toNumber(trap.get('aura2_radius')) || toNumber(e.searchDist);
    row('searchDist', 'props.searchDist', dist ? `${dist} ${units}` : '', [
      query(`${tr('prompts.searchDist')} (${units})`, null, dist || ''),
    ]);
    row('detectMessage', 'props.detectMessage', e.detectMessage, [
      query(tr('prompts.detectMessage')),
    ]);
    const layer = e.reveal?.layer || e.revealLayer || 'map';
    const revealValue = tr('values.reveal', {
      activate: yn(trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || e.reveal?.onActivate),
      detect: yn(e.revealWhenSpotted || e.reveal?.onDetect),
      layer: tr(`layers.${layer}`),
    });
    row('revealOpts', 'props.revealOpts', revealValue, [
      query(tr('prompts.revealActivate'), yesNo),
      query(tr('prompts.revealDetect'), yesNo),
      query(
        tr('prompts.revealLayer'),
        REVEAL_LAYERS.map((l) => pair(tr(`layers.${l}`), l))
      ),
    ]);
    const art = e.reveal?.art || [];
    row(
      'revealArt',
      'props.revealArt',
      art.length ? tr('values.artLinked', { count: art.length }) : tr('values.noArt'),
      [
        query(tr('prompts.revealArt'), [
          pair(tr('choices.selectedTokens'), 'selected'),
          pair(tr('values.none'), 'none'),
        ]),
      ]
    );

    // Actions.
    rows.push(buildSectionLabel(tr('sections.actions')));
    const whenOptions = WHEN_LIST.map((w) => pair(tr(`when.${w}`), w));
    const status = companionStatus();
    if (status.tokenMod || e.tokenMod) {
      row(
        'tokenMod',
        'props.tokenMod',
        e.tokenMod
          ? `${e.tokenMod} → ${targetText(e.tokenModTarget, e.tokenModTokens, lang)}${e.tokenModWhen && e.tokenModWhen !== 'always' ? ` (${tr(`when.${e.tokenModWhen}`)})` : ''}`
          : '',
        [
          query(tr('prompts.tokenMod'), null, e.tokenMod || ''),
          query(
            tr('prompts.target'),
            TOKENMOD_TARGETS.map((o) => pair(tr(`targets.${o}`), o))
          ),
          query(tr('prompts.when'), whenOptions),
        ]
      );
    }
    const apiText = Array.isArray(e.api) ? e.api.join(' ;; ') : e.api || '';
    row(
      'api',
      'props.api',
      apiText
        ? `${apiText} → ${targetText(e.apiTarget, e.apiTokens, lang)}${e.apiWhen && e.apiWhen !== 'always' ? ` (${tr(`when.${e.apiWhen}`)})` : ''}`
        : '',
      [
        query(tr('prompts.api')),
        query(
          tr('prompts.target'),
          COMMAND_TARGETS.map((o) => pair(tr(`targets.${o}`), o))
        ),
        query(tr('prompts.when'), whenOptions),
      ]
    );
    rows.push(`<div>${buildMuted(tr('hints.tokensTarget'))}</div>`);

    // Scenery.
    rows.push(buildSectionLabel(tr('sections.scenery')));
    rows.push(`<div>${buildMuted(tr('hints.scenery'))}</div>`);
    (Array.isArray(e.scenery) ? e.scenery : []).forEach((a, i) => {
      const what = tr(`scenery.${a.op}`, {
        count: (a.tokens || []).length,
        side: a.side,
        layer: tr(`layers.${a.layer || 'map'}`),
      });
      const reset = a.reset ? ` • ${tr('scenery.resets')}` : '';
      rows.push(
        buildPropertyRow(
          '',
          escapeHtml(`${what}${reset}`),
          buildSecondaryButton(tr('buttons.remove'), `${COMMAND} scenery ${id} remove${SEP}${i}`)
        )
      );
    });
    rows.push(
      `<div>${[
        buildSecondaryButton(
          tr('buttons.sceneryHide'),
          `${COMMAND} scenery ${id} add${SEP}hide${SEP}${query(tr('prompts.sceneryReset'), yesNo)}`
        ),
        buildSecondaryButton(
          tr('buttons.sceneryReveal'),
          `${COMMAND} scenery ${id} add${SEP}reveal${SEP}${query(tr('prompts.sceneryReset'), yesNo)}${SEP}${query(
            tr('prompts.revealLayer'),
            REVEAL_LAYERS.map((l) => pair(tr(`layers.${l}`), l))
          )}`
        ),
        buildSecondaryButton(
          tr('buttons.scenerySide'),
          `${COMMAND} scenery ${id} add${SEP}side${SEP}${query(tr('prompts.sceneryReset'), yesNo)}${SEP}${query(tr('prompts.side'), null, '2')}`
        ),
      ].join('')}</div>`
    );

    // Companions.
    rows.push(buildSectionLabel(tr('sections.companions')));
    if (status.taskAutomation || e.task) {
      row('task', 'props.task', e.task?.name || '', [
        query(tr('prompts.task'), null, e.task?.name || ''),
      ]);
    }
    if (status.conditionTracker || status.conditionTrackerNoApi || e.condition) {
      const c = e.condition;
      row(
        'condition',
        'props.condition',
        c
          ? `${c.name} • ${c.rounds ? tr('values.rounds', { n: c.rounds }) : tr('values.untilRemoved')} • ${tr(`when.${c.when || 'affected'}`)}`
          : '',
        [
          query(tr('prompts.conditionName'), null, c?.name || ''),
          query(tr('prompts.conditionRounds'), null, c?.rounds || ''),
          query(
            tr('prompts.when'),
            WHEN_LIST.filter((w) => w !== 'always').map((w) => pair(tr(`when.${w}`), w))
          ),
        ]
      );
      if (status.conditionTrackerNoApi) {
        rows.push(buildProblem(tr('diagnostics.conditionNoApi', { mod: 'Condition Tracker' })));
      }
    }
    if (status.locksmith || e.locks) {
      const locks = Array.isArray(e.locks) ? e.locks : [];
      row(
        'locks',
        'props.locks',
        locks.length
          ? locks.map((l) => tr('values.lock', { margin: l.margin || 0 })).join(', ')
          : tr('values.none'),
        [
          query(tr('prompts.locks'), [
            pair(tr('choices.selectedLocks'), 'selected'),
            pair(tr('values.none'), 'none'),
          ]),
          query(tr('prompts.lockMargin'), null, '0'),
        ]
      );
    }
    if (typeof AreasOfEffect !== 'undefined' || e.areaOfEffect) {
      const names =
        typeof AreasOfEffect !== 'undefined'
          ? AreasOfEffect.getEffects().map((fxe) => fxe.name)
          : [];
      row('areaOfEffect', 'props.areaOfEffect', e.areaOfEffect?.name, [
        query(tr('prompts.aoeName'), [
          pair(tr('values.none'), 'none'),
          ...names.map((n) => pair(n, n)),
        ]),
        query(tr('prompts.aoeDirection')),
      ]);
    }
    if (typeof KABOOM !== 'undefined' || e.kaboom) {
      const k = e.kaboom;
      row(
        'kaboom',
        'props.kaboom',
        k ? `${k.power} ${k.radius} ${k.type || ''}${k.scatter ? ' scatter' : ''}` : '',
        [
          query(tr('prompts.kaboomPower'), null, k?.power ?? ''),
          query(tr('prompts.kaboomRadius'), null, k?.radius ?? ''),
          query(tr('prompts.kaboomType'), null, k?.type ?? ''),
          query(tr('prompts.kaboomScatter'), yesNo),
        ]
      );
    }

    // Theme.
    const theme = getTheme();
    if (theme && typeof theme.getThemeProperties === 'function') {
      let props = [];
      try {
        props = theme.getThemeProperties(trap) || [];
      } catch (err) {
        rows.push(
          buildProblem(
            tr('diagnostics.themeFailed', { theme: theme.name, error: err?.message || String(err) })
          )
        );
      }
      if (props.length) {
        rows.push(buildSectionLabel(tr('sections.theme', { theme: theme.name })));
        for (const prop of props) {
          const params = (prop.properties || [prop]).map((item) =>
            item.options
              ? query(
                  `${item.name} ${item.desc || ''}`,
                  item.options.map((o) => decodeEntities(String(o)))
                )
              : query(`${item.name} ${item.desc || ''}`)
          );
          const button = buildSecondaryButton(prop.name, propCommand(id, prop.id, params, 'theme'));
          rows.push(
            buildPropertyRow(
              '',
              `<span title="${escapeHtml(prop.desc || '')}">${toText(prop.value) || '-'}</span>`,
              button
            )
          );
        }
      }
    }

    // Tools.
    rows.push(buildDivider());
    rows.push(
      `<div style="text-align:center">${[
        buildButton(tr('buttons.activate'), `${COMMAND} activate ${id}`),
        buildButton(tr('buttons.rearm'), `${COMMAND} rearm ${id}`),
        buildSecondaryButton(tr('buttons.resetDetection'), `${COMMAND} reset ${id}`),
        buildSecondaryButton(tr('buttons.refresh'), `${COMMAND} trapmaker ${id}`),
        buildSecondaryButton(tr('buttons.menu'), COMMAND),
      ].join('')}</div>`
    );
    return rows.join('');
  }

  /**
   * Shows TrapMaker for a trap.
   *
   * @param {string|null} playerId Who to show it to.
   * @param {object} trap Trap token.
   * @returns {void}
   */
  function showTrapMaker(playerId, trap) {
    whisper(
      playerId,
      t('titles.trapMaker', getLang(), { name: trap.get('name') || trap.id }),
      buildTrapMaker(trap)
    );
  }

  /**
   * Returns a choice's value: "label,value" options send the value.
   *
   * @param {*} raw Raw value.
   * @returns {string} Value.
   */
  function choice(raw) {
    return toText(raw).toLowerCase();
  }

  /**
   * Returns true for a "yes" answer in any language: the yes label or "yes".
   *
   * @param {*} raw Raw answer.
   * @param {string} lang Locale.
   * @returns {boolean} True for yes.
   */
  function isYes(raw, lang) {
    const text = toText(raw).toLowerCase();
    return text === 'yes' || text === 'true' || text === t('choices.yes', lang).toLowerCase();
  }

  /**
   * Changes one core property of a trap.
   *
   * @param {object} trap Trap token.
   * @param {string} prop Property ID.
   * @param {string[]} params Values.
   * @param {object[]} selected Selected Roll20 objects.
   * @returns {{ok: boolean, problems?: object[], fields?: string[]}} Result.
   */
  function setProperty(trap, prop, params, selected) {
    const lang = getLang();
    const parsed = parseConfig(trap);
    if (!parsed.ok && !['name', 'disabled', 'flying'].includes(prop)) {
      return { ok: false, problems: [{ key: 'config.fixFirst' }] };
    }
    const e = { ...parsed.config };
    const p0 = toText(params[0]);
    const tokenSet = (objs) => objs.filter((o) => o?.get('_type') === 'graphic').map((o) => o.id);
    const problems = [];
    const tokenChanges = {};

    switch (prop) {
      case 'name':
        tokenChanges.name = p0;
        break;
      case 'type':
      case 'message':
      case 'notes':
      case 'detectMessage':
        e[prop] = p0 || undefined;
        break;
      case 'disabled':
        tokenChanges[`status_${MARKER.DISABLED}`] = isYes(p0, lang);
        delete getState().disarmed[trap.id];
        break;
      case 'gmOnly':
      case 'destroyable':
        e[prop] = isYes(p0, lang);
        break;
      case 'flying':
        tokenChanges[`status_${MARKER.FLYING}`] = isYes(p0, lang);
        break;
      case 'delay': {
        const n = toNumber(p0);
        if (p0 && (n === null || n < 0)) {
          problems.push({ key: 'problems.notANumber', vars: { value: p0 } });
        }
        e.delay = n || undefined;
        break;
      }
      case 'stopAt':
        if (!['center', 'edge', 'none'].includes(choice(p0))) {
          problems.push({ key: 'problems.badChoice', vars: { value: p0 } });
        }
        e.stopAt = choice(p0);
        break;
      case 'triggerPaths': {
        const c = choice(p0);
        if (c === 'selectedlines') {
          const check = checkTriggerSelection(trap, selected);
          problems.push(...check.problems);
          if (check.ids.length && !check.problems.length) {
            e.triggerPaths = check.ids;
            tokenChanges.aura1_square = false;
          }
        } else if (c === 'none') {
          e.triggerPaths = 'none';
          tokenChanges.aura1_square = false;
        } else {
          e.triggerPaths = undefined;
          tokenChanges.aura1_square = c !== 'selfcircle';
        }
        break;
      }
      case 'ignores':
        e.ignores =
          choice(p0) === 'selected'
            ? tokenSet(selected).filter((tid) => tid !== trap.id)
            : undefined;
        if (choice(p0) === 'selected' && !e.ignores.length) {
          problems.push({ key: 'problems.selectTokens' });
        }
        break;
      case 'effectShape': {
        const c = choice(p0);
        if (c === 'self') {
          e.effectShape = 'self';
          tokenChanges.aura1_radius = '';
        } else if (c === 'burst') {
          e.effectShape = 'burst';
          tokenChanges.aura1_radius = toNumber(trap.get('aura1_radius')) || 10;
        } else if (c === 'selectedshapes') {
          const check = checkAreaSelection(trap, selected);
          problems.push(...check.problems);
          if (check.ids.length && !check.problems.length) {
            e.effectShape = check.ids;
            tokenChanges.aura1_radius = '';
          }
        } else {
          problems.push({ key: 'problems.badChoice', vars: { value: p0 } });
        }
        break;
      }
      case 'effectDistance': {
        const n = toNumber(p0);
        if (n === null || n <= 0) {
          problems.push({ key: 'problems.notANumber', vars: { value: p0 } });
        } else {
          tokenChanges.aura1_radius = n;
        }
        break;
      }
      case 'fx':
        if (p0) {
          const offset = parseVector(params[1]);
          const direction = parseVector(params[2]);
          if (toText(params[1]) && !offset) {
            problems.push({ key: 'problems.badVector', vars: { value: params[1] } });
          }
          if (toText(params[2]) && !direction) {
            problems.push({ key: 'problems.badVector', vars: { value: params[2] } });
          }
          e.fx = { name: p0, offset, direction };
        } else {
          e.fx = undefined;
        }
        break;
      case 'sound':
        e.sound = !p0 || choice(p0) === 'none' ? undefined : decodeEntities(p0);
        break;
      case 'triggers':
        if (choice(p0) === 'selected') {
          const ids = tokenSet(selected).filter(
            (tid) => tid !== trap.id && isTrap(getObj('graphic', tid))
          );
          if (!ids.length) {
            problems.push({ key: 'problems.selectTraps' });
          }
          e.triggers = ids;
        } else {
          e.triggers = undefined;
        }
        break;
      case 'searchDist': {
        const n = toNumber(p0);
        if (p0 && (n === null || n < 0)) {
          problems.push({ key: 'problems.notANumber', vars: { value: p0 } });
        }
        tokenChanges.aura2_radius = n || '';
        break;
      }
      case 'revealOpts': {
        const onActivate = isYes(params[0], lang);
        const onDetect = isYes(params[1], lang);
        const layer = REVEAL_LAYERS.includes(choice(params[2])) ? choice(params[2]) : 'map';
        tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = onActivate;
        e.revealWhenSpotted = onDetect;
        e.revealLayer = layer;
        if (e.reveal) {
          e.reveal = { ...e.reveal, onActivate, onDetect, layer };
        }
        break;
      }
      case 'revealArt':
        if (choice(p0) === 'selected') {
          const art = tokenSet(selected).filter((tid) => tid !== trap.id);
          if (!art.length) {
            problems.push({ key: 'problems.selectTokens' });
          }
          e.reveal = {
            ...(e.reveal || {}),
            art,
            onActivate: !!(trap.get(`status_${MARKER.REVEAL_ON_ACTIVATE}`) || e.reveal?.onActivate),
            onDetect: !!(e.revealWhenSpotted || e.reveal?.onDetect),
            layer: e.reveal?.layer || e.revealLayer || 'map',
          };
          // Artwork does the revealing, so the trap token itself stays armed.
          tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = false;
          e.revealWhenSpotted = false;
        } else if (e.reveal) {
          const { art, ...rest } = e.reveal;
          if (rest.onActivate) {
            tokenChanges[`status_${MARKER.REVEAL_ON_ACTIVATE}`] = true;
          }
          e.revealWhenSpotted = !!rest.onDetect;
          e.reveal = undefined;
        }
        break;
      case 'tokenMod': {
        e.tokenMod = p0 || undefined;
        const target = choice(params[1]) || 'victims';
        e.tokenModTarget = TOKENMOD_TARGETS.includes(target) ? target : 'victims';
        e.tokenModWhen = WHEN_LIST.includes(toText(params[2])) ? toText(params[2]) : 'always';
        if (e.tokenModTarget === 'tokens') {
          e.tokenModTokens = tokenSet(selected).filter((tid) => tid !== trap.id);
          if (!e.tokenModTokens.length) {
            problems.push({ key: 'problems.selectTokens' });
          }
        } else {
          e.tokenModTokens = undefined;
        }
        if (e.tokenModTarget !== 'victims' && e.tokenModWhen !== 'always') {
          problems.push({ key: 'problems.whenNeedsTargets' });
        }
        break;
      }
      case 'api': {
        e.api = p0
          ? p0
              .split(';;')
              .map((c) => c.trim())
              .filter(Boolean)
          : undefined;
        const target = choice(params[1]) || 'victims';
        e.apiTarget = COMMAND_TARGETS.includes(target) ? target : 'victims';
        e.apiWhen = WHEN_LIST.includes(toText(params[2])) ? toText(params[2]) : 'always';
        if (e.apiTarget === 'tokens') {
          e.apiTokens = tokenSet(selected).filter((tid) => tid !== trap.id);
          if (!e.apiTokens.length) {
            problems.push({ key: 'problems.selectTokens' });
          }
        } else {
          e.apiTokens = undefined;
        }
        if (e.apiTarget !== 'victims' && e.apiWhen !== 'always') {
          problems.push({ key: 'problems.whenNeedsTargets' });
        }
        break;
      }
      case 'task':
        e.task = p0 ? { ...(e.task || {}), name: p0 } : undefined;
        break;
      case 'condition': {
        const rounds = toNumber(params[1]);
        if (toText(params[1]) && (rounds === null || rounds < 0)) {
          problems.push({ key: 'problems.notANumber', vars: { value: params[1] } });
        }
        const when = WHEN_LIST.includes(toText(params[2])) ? toText(params[2]) : 'affected';
        e.condition = p0 ? { name: p0, rounds: rounds || undefined, when } : undefined;
        break;
      }
      case 'locks': {
        if (choice(p0) === 'selected') {
          const locks = selected
            .filter((o) => ['door', 'window'].includes(o?.get('_type')))
            .map((o) => o.id);
          if (!locks.length) {
            problems.push({ key: 'problems.selectLocks' });
          }
          const margin = Math.max(0, toNumber(params[1]) ?? 0);
          const kept = (e.locks || []).filter((l) => !locks.includes(l.id));
          e.locks = [...kept, ...locks.map((lid) => ({ id: lid, margin }))];
        } else {
          e.locks = undefined;
        }
        break;
      }
      case 'areaOfEffect':
        if (p0 && choice(p0) !== 'none') {
          const direction = parseVector(params[1]);
          if (toText(params[1]) && !direction) {
            problems.push({ key: 'problems.badVector', vars: { value: params[1] } });
          }
          e.areaOfEffect = { name: p0, direction };
        } else {
          e.areaOfEffect = undefined;
        }
        break;
      case 'kaboom':
        if (p0) {
          const power = toNumber(params[0]);
          const radius = toNumber(params[1]);
          if (power === null || radius === null) {
            problems.push({
              key: 'problems.notANumber',
              vars: { value: `${params[0]} ${params[1]}` },
            });
          }
          e.kaboom = {
            power,
            radius,
            type: toText(params[2]) || undefined,
            scatter: isYes(params[3], lang),
          };
        } else {
          e.kaboom = undefined;
        }
        break;
      default:
        return { ok: false, problems: [{ key: 'problems.unknownProperty', vars: { prop } }] };
    }

    if (problems.length) {
      return { ok: false, problems };
    }
    const saved = writeConfig(trap, e);
    if (!saved.ok) {
      return { ok: false, fields: saved.fields };
    }
    if (Object.keys(tokenChanges).length) {
      trap.set(tokenChanges);
    }
    return { ok: true };
  }

  /**
   * Changes a scenery action list.
   *
   * @param {object} trap Trap token.
   * @param {string[]} params ['add', op, reset, layer|side] or ['remove', index].
   * @param {object[]} selected Selected objects.
   * @returns {{ok: boolean, problems?: object[], fields?: string[]}} Result.
   */
  function changeScenery(trap, params, selected) {
    const lang = getLang();
    const parsed = parseConfig(trap);
    if (!parsed.ok) {
      return { ok: false, problems: [{ key: 'config.fixFirst' }] };
    }
    const e = { ...parsed.config };
    const list = Array.isArray(e.scenery) ? [...e.scenery] : [];
    const verb = choice(params[0]);
    if (verb === 'remove') {
      const i = toNumber(params[1]);
      if (i === null || i < 0 || i >= list.length) {
        return { ok: false, problems: [{ key: 'problems.badChoice', vars: { value: params[1] } }] };
      }
      list.splice(i, 1);
    } else if (verb === 'add') {
      const op = choice(params[1]);
      const tokens = selected
        .filter((o) => o?.get('_type') === 'graphic' && o.id !== trap.id && !isTrap(o))
        .map((o) => o.id);
      if (!tokens.length) {
        return { ok: false, problems: [{ key: 'problems.selectTokens' }] };
      }
      const action = { op, tokens, reset: isYes(params[2], lang) };
      if (op === 'reveal') {
        action.layer = REVEAL_LAYERS.includes(choice(params[3])) ? choice(params[3]) : 'map';
      } else if (op === 'side') {
        const side = toNumber(params[3]);
        if (side === null || side < 1) {
          return {
            ok: false,
            problems: [{ key: 'problems.notANumber', vars: { value: params[3] } }],
          };
        }
        action.side = Math.round(side);
      } else if (op !== 'hide') {
        return { ok: false, problems: [{ key: 'problems.badChoice', vars: { value: params[1] } }] };
      }
      list.push(action);
    } else {
      return { ok: false, problems: [{ key: 'problems.badChoice', vars: { value: params[0] } }] };
    }
    e.scenery = list.length ? list : undefined;
    const saved = writeConfig(trap, e);
    return saved.ok ? { ok: true } : { ok: false, fields: saved.fields };
  }

  /**
   * Changes a theme property, keeping the old settings if the theme leaves the
   * notes unreadable.
   *
   * @param {object} trap Trap token.
   * @param {string[]} argv Property ID then values.
   * @param {object[]} selected Selected objects.
   * @returns {{ok: boolean, problems?: object[]}} Result.
   */
  function setThemeProperty(trap, argv, selected) {
    const theme = getTheme();
    const before = trap.get('gmnotes');
    if (!parseConfig(trap).ok) {
      return { ok: false, problems: [{ key: 'config.fixFirst' }] };
    }
    try {
      theme.modifyTrapProperty(trap, argv, selected);
    } catch (err) {
      trap.set('gmnotes', before);
      return {
        ok: false,
        problems: [
          {
            key: 'diagnostics.themeFailed',
            vars: { theme: theme.name, error: err?.message || String(err) },
          },
        ],
      };
    }
    const after = parseConfig(trap);
    if (!after.ok) {
      trap.set('gmnotes', before);
      return { ok: false, problems: [{ key: 'config.themeBroke', vars: { theme: theme.name } }] };
    }
    // Dice the theme stores under "damage" are checked so typos show at once.
    const damage = after.config.damage;
    if (damage && argv[0] === 'damage' && !checkDice(damage).ok) {
      return { ok: true, problems: [{ key: 'problems.badDice', vars: { value: damage } }] };
    }
    writeConfig(trap, after.config);
    return { ok: true };
  }

  /**
   * Reports the result of a change to the GM.
   *
   * @param {string|null} playerId GM.
   * @param {object} result Result from a setter.
   * @returns {void}
   */
  function reportChange(playerId, result) {
    const lang = getLang();
    if (result.problems?.length) {
      const lines = result.problems.map((p) => t(p.key, lang, p.vars || {}));
      whisperError(
        playerId,
        t(result.ok ? 'messages.savedWithWarnings' : 'messages.notSaved', lang),
        lines.join(' • ')
      );
    } else if (result.fields?.length) {
      whisperError(
        playerId,
        t('messages.notSaved', lang),
        t('config.badFields', lang, { fields: result.fields.join(', ') })
      );
    }
  }

  /**
   * Puts back a trap's last good settings.
   *
   * @param {object} trap Trap token.
   * @returns {boolean} True when restored.
   */
  function restoreSettings(trap) {
    return restoreLastGood(trap);
  }

  // Chat commands: !itsatrap and its sub-commands, plus 3.x's TrapMaker and
  // remote-activate commands so old macros and buttons keep working.

  // Player ID → the trap their TrapMaker last showed (for 3.x buttons, which
  // carry no trap ID).
  const lastTrap = new Map();

  // Sub-commands a Mod (player ID "API") may send.
  const API_ALLOWED = new Set(['activate', 'rearm', 'reset']);

  /**
   * Returns the objects selected when a message was sent.
   *
   * @param {object} msg Chat message.
   * @returns {object[]} Roll20 objects.
   */
  function selectedObjects(msg) {
    return (msg.selected || []).map((s) => getObj(s._type, s._id)).filter(Boolean);
  }

  /**
   * Splits a command into words, keeping --flags apart.
   *
   * @param {string} text Text after the command.
   * @returns {{words: string[], flags: Set<string>}} Parts.
   */
  function splitWords(text) {
    const words = [];
    const flags = new Set();
    for (const w of toText(text).split(/\s+/)) {
      if (!w) {
        continue;
      }
      if (w.startsWith('--')) {
        flags.add(w.slice(2).toLowerCase());
      } else {
        words.push(w);
      }
    }
    return { words, flags };
  }

  /**
   * Finds the trap a command names, or the selected trap.
   *
   * @param {string} ref Trap ID or name.
   * @param {object} msg Chat message.
   * @returns {object|null} Trap token.
   */
  function trapFor(ref, msg) {
    if (ref) {
      return findTrap(
        decodeEntities(ref),
        msg.playerid === API_PLAYER_ID ? undefined : gmPageId(msg.playerid)
      );
    }
    return selectedObjects(msg).find((o) => o.get('_type') === 'graphic' && isTrap(o)) || null;
  }

  /**
   * Says why an activation did not happen.
   *
   * @param {string|null} playerId Who to tell.
   * @param {string} ref What was asked for.
   * @param {string} reason Reason code.
   * @returns {void}
   */
  function reportActivationFailure(playerId, ref, reason) {
    const lang = getLang();
    whisperError(playerId, t(`activation.failed.${reason}`, lang, { trap: ref }));
  }

  /**
   * Opens TrapMaker on a trap, or on the selected token (making it a trap).
   *
   * @param {object} msg Chat message.
   * @param {string} [ref] Trap ID.
   * @returns {void}
   */
  function openTrapMaker(msg, ref) {
    const lang = getLang();
    let trap = ref ? getObj('graphic', ref) : null;
    if (!trap && !ref) {
      trap = selectedObjects(msg).find((o) => o.get('_type') === 'graphic') || null;
    }
    if (!trap) {
      whisperError(
        msg.playerid,
        t(ref ? 'errors.trapNotFound' : 'errors.selectToken', lang, { trap: ref || '' })
      );
      return;
    }
    if (makeTrap(trap)) {
      whisper(
        msg.playerid,
        t('titles.trapMaker', lang, { name: trapName(trap) }),
        t('messages.madeTrap', lang)
      );
    }
    lastTrap.set(msg.playerid, trap.id);
    showTrapMaker(msg.playerid, trap);
  }

  /**
   * Handles a property change from a TrapMaker button.
   *
   * @param {object} msg Chat message.
   * @param {string} verb set|theme|scenery.
   * @param {object} trap Trap token.
   * @param {string} rest Values separated by &&.
   * @returns {void}
   */
  function changeTrap(msg, verb, trap, rest) {
    const params = toText(rest)
      .split(SEP)
      .map((p) => p.trim());
    const selected = selectedObjects(msg);
    let result;
    if (verb === 'theme') {
      result = setThemeProperty(trap, params, selected);
    } else if (verb === 'scenery') {
      result = changeScenery(trap, params, selected);
    } else {
      const [prop, ...values] = params;
      result = setProperty(trap, prop, values, selected);
    }
    reportChange(msg.playerid, result);
    lastTrap.set(msg.playerid, trap.id);
    showTrapMaker(msg.playerid, trap);
  }

  /**
   * Re-arms a trap and says what was put back.
   *
   * @param {object} msg Chat message.
   * @param {string} ref Trap ID or name.
   * @param {Set<string>} flags --detection, --no-scenery.
   * @returns {void}
   */
  function doRearm(msg, ref, flags) {
    const lang = getLang();
    const trap = trapFor(ref, msg);
    const result = rearm(trap || ref, {
      detection: flags.has('detection'),
      scenery: !flags.has('no-scenery'),
    });
    if (!result.ok) {
      if (result.reason === 'deleted') {
        whisper(
          msg.playerid,
          t('titles.rearm', lang),
          `<div>${t('messages.trapDeleted', lang)}</div>${buildButton(t('buttons.recreate', lang), `${COMMAND} recreate ${ref}`)}`
        );
      } else {
        whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: ref || '' }));
      }
      return;
    }
    if (msg.playerid === API_PLAYER_ID) {
      return;
    }
    const lines = [
      t('messages.rearmed', lang, {
        trap: trapName(trap),
        moved: result.moved,
        scenery: result.scenery,
      }),
    ];
    if (result.enabled) {
      lines.push(t('messages.rearmEnabled', lang));
    }
    if (result.detection) {
      lines.push(t('messages.detectionReset', lang, { trap: trapName(trap) }));
    }
    if (result.stillDisabled) {
      lines.push(t('messages.stillDisabled', lang));
    }
    whisper(msg.playerid, t('titles.rearm', lang), lines.map((l) => `<div>${l}</div>`).join(''));
  }

  /**
   * Handles !itsatrap set-setting.
   *
   * @param {object} msg Chat message.
   * @param {string} key Setting.
   * @param {string} value New value.
   * @returns {void}
   */
  function changeSetting(msg, key, value) {
    const lang = getLang();
    if (key === 'reset') {
      if (toText(value).toLowerCase() === 'yes') {
        resetSettings();
        installHandouts();
        whisper(
          msg.playerid,
          t('titles.settings', getLang()),
          t('messages.settingsReset', getLang())
        );
      }
      showSettings(msg.playerid);
      return;
    }
    const stored = setSetting(key, decodeEntities(value));
    if (stored === undefined) {
      whisperError(msg.playerid, t('errors.badSetting', lang, { setting: key, value }));
      return;
    }
    if (key === 'language') {
      installHandouts();
    }
    const now = getLang();
    whisper(
      msg.playerid,
      t('titles.settings', now),
      t('messages.settingChanged', now, {
        setting: t(`settings.${key}`, now),
        value: describeSetting(key, stored, now),
      })
    );
    showSettings(msg.playerid);
  }

  /**
   * Handles 3.x's TrapMaker and remote-activate commands.
   *
   * @param {object} msg Chat message.
   * @param {string} first First word.
   * @param {string} rest The rest.
   * @returns {boolean} True when the message was one of them.
   */
  function handleLegacy(msg, first, rest) {
    const lang = getLang();
    if (first === LEGACY_COMMANDS.remoteActivate) {
      // 3.x let anyone (and any Mod) send this, so it stays open.
      const ref = splitWords(rest).words[0];
      const result = activate(ref, { source: SOURCES.API, force: false });
      if (!result.ok) {
        log(`It's A Trap!: could not activate "${ref}": ${result.reason}.`);
      }
      return true;
    }
    if (
      ![LEGACY_COMMANDS.showMenu, LEGACY_COMMANDS.modifyCore, LEGACY_COMMANDS.modifyTheme].includes(
        first
      )
    ) {
      return false;
    }
    if (!playerIsGM(msg.playerid)) {
      whisperError(msg.playerid, t('errors.gmOnly', lang));
      return true;
    }
    if (first === LEGACY_COMMANDS.showMenu) {
      openTrapMaker(msg);
      return true;
    }
    const trap = getObj('graphic', lastTrap.get(msg.playerid) || '');
    if (!trap) {
      whisperError(msg.playerid, t('errors.selectToken', lang));
      return true;
    }
    changeTrap(msg, first === LEGACY_COMMANDS.modifyTheme ? 'theme' : 'set', trap, rest);
    return true;
  }

  /**
   * Handles a chat message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleChat(msg) {
    if (msg.type !== 'api') {
      return;
    }
    const content = toText(msg.content);
    const match = /^(\S+)\s*([\s\S]*)$/.exec(content);
    if (!match) {
      return;
    }
    const first = match[1];
    if (handleLegacy(msg, first, match[2])) {
      return;
    }
    if (first.toLowerCase() !== COMMAND) {
      return;
    }
    const lang = getLang();
    const subMatch = /^(\S*)\s*([\s\S]*)$/.exec(match[2]);
    const sub = (subMatch[1] || '').toLowerCase();
    const rest = subMatch[2];
    const fromApi = msg.playerid === API_PLAYER_ID;
    if (fromApi ? !API_ALLOWED.has(sub) : !playerIsGM(msg.playerid)) {
      if (!fromApi) {
        whisperError(msg.playerid, t('errors.gmOnly', lang));
      }
      return;
    }
    const { words, flags } = splitWords(rest);

    switch (sub) {
      case '':
      case 'menu':
        showMenu(msg.playerid);
        return;
      case 'trapmaker':
      case 'trap':
        openTrapMaker(msg, words[0]);
        return;
      case 'traps':
        showTraps(msg.playerid);
        return;
      case 'check':
        showCheck(msg.playerid);
        return;
      case 'set':
      case 'theme':
      case 'scenery': {
        const idMatch = /^(\S+)\s*([\s\S]*)$/.exec(rest);
        const trap = idMatch ? getObj('graphic', idMatch[1]) : null;
        if (!trap || !isTrap(trap)) {
          whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: idMatch?.[1] || '' }));
          return;
        }
        changeTrap(msg, sub, trap, idMatch[2]);
        return;
      }
      case 'restore': {
        const trap = trapFor(words[0], msg);
        if (!trap) {
          whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: words[0] || '' }));
          return;
        }
        if (!restoreSettings(trap)) {
          whisperError(msg.playerid, t('errors.nothingToRestore', lang));
        }
        showTrapMaker(msg.playerid, trap);
        return;
      }
      case 'activate': {
        const ref = words[0];
        const trap = trapFor(ref, msg);
        if (!trap) {
          reportActivationFailure(msg.playerid, ref || '', 'notFound');
          return;
        }
        const result = activate(trap, {
          source: fromApi ? SOURCES.API : SOURCES.MANUAL,
          force: flags.has('force'),
          immediate: flags.has('now'),
        });
        if (!result.ok && !fromApi) {
          reportActivationFailure(msg.playerid, trapName(trap), result.reason);
        }
        return;
      }
      case 'rearm':
        doRearm(msg, words[0], flags);
        return;
      case 'reset': {
        const trap = trapFor(words[0], msg);
        if (!trap) {
          if (!fromApi) {
            whisperError(msg.playerid, t('errors.trapNotFound', lang, { trap: words[0] || '' }));
          }
          return;
        }
        resetDetection(trap);
        if (!fromApi) {
          whisper(
            msg.playerid,
            t('titles.rearm', lang),
            t('messages.detectionReset', lang, { trap: trapName(trap) })
          );
        }
        return;
      }
      case 'recreate': {
        const result = recreate(words[0]);
        if (!result.ok) {
          whisperError(msg.playerid, t(`errors.recreate.${result.reason}`, lang));
          return;
        }
        whisper(
          msg.playerid,
          t('titles.rearm', lang),
          t('messages.recreated', lang, { trap: trapName(result.trap) })
        );
        return;
      }
      case 'pending': {
        const [verb, id] = words;
        if (verb === 'fire' && id) {
          if (!firePending(id)) {
            whisperError(msg.playerid, t('errors.noPending', lang));
          }
        } else if (verb === 'drop' && id) {
          if (!dropPending(id)) {
            whisperError(msg.playerid, t('errors.noPending', lang));
          }
        }
        showPending(msg.playerid);
        return;
      }
      case 'settings':
        showSettings(msg.playerid);
        return;
      case 'set-setting': {
        const m = /^(\S+)\s*([\s\S]*)$/.exec(rest);
        if (!m) {
          showSettings(msg.playerid);
          return;
        }
        changeSetting(msg, m[1], m[2].trim());
        return;
      }
      case 'lang':
        changeSetting(msg, 'language', words[0] || '');
        return;
      case 'journal':
        installHandouts();
        whisper(
          msg.playerid,
          t('titles.menu', getLang()),
          t('messages.journalRebuilt', getLang(), {
            help: HANDOUT_HELP_NAME,
            deck: HANDOUT_DECK_NAME,
          })
        );
        return;
      case 'help':
        showHelp(msg.playerid);
        return;
      default:
        whisperError(
          msg.playerid,
          t('errors.unknownCommand', lang, { command: sub }),
          t('errors.tryHelp', lang)
        );
    }
  }

  // Movement: when a token on the token layer moves, find the traps it crossed
  // (in the order it met them), stop it where the trap says, set the traps off,
  // then let the theme passively search for traps it can see.

  /* global TokenCollisions */

  const justAdded = new Map();

  /**
   * Notes a token that was just dropped on the table, so the drop does not
   * count as a move (3.x did the same).
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function noteAdded(token) {
    justAdded.set(token.id, Date.now());
    setTimeout(() => justAdded.delete(token.id), ADD_GRACE_MS);
  }

  /**
   * Returns the trap collisions for a token's last move, in the order met.
   * Traps with trigger lines collide through their lines.
   *
   * @param {object} token Moving token.
   * @returns {object[]} Collisions {token, other: trap, pt, dist, triggeredByPath}.
   */
  function getTrapCollisions(token) {
    const flying = !!token.get(`status_${MARKER.FLYING}`);
    const pathOwners = {};
    const targets = [];
    for (const trap of getTrapsOnPage(token.get('_pageid'))) {
      if (flying && !trap.get(`status_${MARKER.FLYING}`)) {
        continue;
      }
      const { config } = readConfig(trap);
      if (config.triggerPaths === 'none') {
        continue;
      }
      if (Array.isArray(config.triggerPaths)) {
        for (const id of config.triggerPaths) {
          const path = getPath(id);
          if (path) {
            (pathOwners[id] = pathOwners[id] || []).push(trap);
            targets.push(path);
          }
        }
      } else {
        targets.push(trap);
      }
    }
    if (!targets.length || typeof TokenCollisions === 'undefined') {
      return [];
    }
    const collisions = TokenCollisions.getCollisions(token, targets, { detailed: true }) || [];
    return collisions.flatMap((c) => {
      if (c?.other && isPath(c.other)) {
        return (pathOwners[c.other.id] || []).map((trap) => ({
          token: c.token,
          other: trap,
          pt: c.pt,
          dist: c.dist,
          triggeredByPath: true,
        }));
      }
      return c ? [c] : [];
    });
  }

  /**
   * Sets off the traps a token crossed, stopping at the first trap that stops it.
   *
   * @param {object} token Moving token.
   * @returns {string[]} Activation IDs.
   */
  function checkActivations(token) {
    const started = [];
    for (const collision of getTrapCollisions(token)) {
      const trap = collision.other;
      if (!trap || isDisabled(trap)) {
        continue;
      }
      const { config } = readConfig(trap);
      if (Array.isArray(config.ignores) && config.ignores.includes(token.id)) {
        continue;
      }
      // 3.x: a trap with a delay never stops the token that set it off.
      const stopAt = toNumber(config.delay) > 0 ? 'none' : config.stopAt || 'center';
      const selfArea = !Array.isArray(config.effectShape);
      if (stopAt === 'edge' && !config.gmOnly && collision.pt) {
        token.set({ lastmove: '', left: collision.pt[0], top: collision.pt[1] });
      } else if (stopAt === 'center' && !config.gmOnly && selfArea) {
        token.set({ lastmove: '', left: trap.get('left'), top: trap.get('top') });
      }
      const result = activate(trap, {
        source: SOURCES.MOVEMENT,
        triggerToken: token,
        // 3.x: crossing a trigger line does not by itself make the token a target.
        triggerIsTarget: !collision.triggeredByPath,
      });
      if (result.ok) {
        started.push(result.activationId);
      }
      if (stopAt !== 'none') {
        break;
      }
    }
    return started;
  }

  /**
   * Handles a token's move.
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function handleMove(token) {
    if (!token || token.get('_subtype') === 'card' || isTrap(token)) {
      return;
    }
    if (justAdded.has(token.id) || token.get('layer') !== 'objects') {
      return;
    }
    try {
      checkActivations(token);
      checkPassiveSearch(token);
    } catch (err) {
      diagnose('diagnostics.error', { error: err?.message || String(err) }, err);
    }
  }

  // Trap themes: TrapTheme, D20TrapTheme, D20TrapTheme4E (base classes the
  // system theme Mods extend) and the default theme. Their names, methods and
  // HTML are kept from 3.x so every published theme keeps working.
  //
  // 4.0: the d20 bases roll damage in the sandbox and report each target's
  // result with effect.reportOutcome(), so companion Mods get hit, miss, save
  // and damage without reading chat.

  /* global HtmlBuilder, CharSheetUtils */

  /**
   * Rolls with CharSheetUtils when it is installed (themes expect its result
   * shape), otherwise in the sandbox directly.
   *
   * @param {string} expr Dice expression.
   * @returns {Promise<object>} Roll results.
   */
  function roll(expr) {
    if (typeof CharSheetUtils !== 'undefined' && CharSheetUtils.rollAsync) {
      return CharSheetUtils.rollAsync(expr);
    }
    return rollExpression(expr);
  }

  class TrapTheme {
    /** A sample CSS object for trap HTML messages made with HTML Builder. */
    static get css() {
      return {
        bold: { 'font-weight': 'bold' },
        critFail: { border: '2px solid #B31515' },
        critSuccess: { border: '2px solid #3FB315' },
        hit: { color: '#f00', 'font-weight': 'bold' },
        miss: { color: '#620', 'font-weight': 'bold' },
        paddedRow: { padding: '1px 1em' },
        rollResult: {
          'background-color': '#FEF68E',
          cursor: 'help',
          'font-size': '1.1em',
          'font-weight': 'bold',
          padding: '0 3px',
        },
        trapMessage: { 'background-color': '#ccc', 'font-style': 'italic' },
        trapTable: {
          'background-color': '#fff',
          border: 'solid 1px #000',
          'border-collapse': 'separate',
          'border-radius': '10px',
          overflow: 'hidden',
          width: '100%',
        },
        trapTableHead: { 'background-color': '#000', color: '#fff', 'font-weight': 'bold' },
      };
    }

    get name() {
      throw new Error('Not implemented.');
    }

    /**
     * Activates a TrapEffect: shows the message and automates the system's
     * trap mechanics.
     *
     * @abstract
     * @param {TrapEffect} effect Effect for one target.
     */
    activateEffect(effect) {
      throw new Error('Not implemented.');
    }

    /**
     * Lists the theme's trap properties for TrapMaker.
     *
     * @param {object} trap Trap token.
     * @returns {object[]} Properties.
     */
    getThemeProperties(trap) {
      return [];
    }

    /**
     * Builds the message for a character noticing a trap.
     *
     * @param {object} character Character (or token).
     * @param {object} trap Trap token.
     * @returns {object} HtmlBuilder table.
     */
    static htmlNoticeTrap(character, trap) {
      const content = new HtmlBuilder();
      const effect = new TrapEffect(trap, character);
      content.append(
        '.paddedRow trapMessage',
        `${character.get('name')} notices a ${effect.type || 'trap'}:`
      );
      content.append('.paddedRow', effect.detectMessage || trap.get('name'));
      return TrapTheme.htmlTable(content, '#000', effect);
    }

    /**
     * Wraps content in the trap message table.
     *
     * @param {(object|string)} content Content.
     * @param {string} borderColor Border colour.
     * @param {TrapEffect} [effect] Effect, for the trap type.
     * @returns {object} HtmlBuilder table.
     */
    static htmlTable(content, borderColor, effect) {
      const type = (effect && effect.type) || 'trap';
      const table = new HtmlBuilder('table.trapTable', '', {
        style: { 'border-color': borderColor },
      });
      table
        .append('thead.trapTableHead', '', { style: { 'background-color': borderColor } })
        .append('th', `IT'S A ${type.toUpperCase()}!!!`);
      table
        .append('tbody')
        .append('tr')
        .append('td', content, { style: { padding: '0' } });
      return table;
    }

    /**
     * Changes a theme property for a trap.
     *
     * @param {object} trapToken Trap token.
     * @param {Array} argv Property ID then values.
     */
    modifyTrapProperty(trapToken, argv) {
      // Default: nothing.
    }

    /**
     * The system's passive search.
     *
     * @abstract
     * @param {object} trap Trap token.
     * @param {object} charToken Character's token.
     */
    passiveSearch(trap, charToken) {
      throw new Error('Not implemented.');
    }
  }

  /**
   * Reports a d20 result for one target.
   *
   * @param {TrapEffect} effect Effect.
   * @param {object} r Effect results.
   * @returns {void}
   */
  function reportD20(effect, r) {
    if (!effect.reportOutcome) {
      return;
    }
    let outcome = OUTCOMES.AFFECTED;
    if (r.attack !== undefined && r.attack !== null && r.roll) {
      outcome = r.trapHit ? OUTCOMES.HIT : OUTCOMES.MISS;
    } else if (r.save && r.roll) {
      outcome = r.trapHit ? OUTCOMES.SAVE_FAILED : OUTCOMES.SAVE_PASSED;
    }
    const damage = r.damageRoll ? [{ amount: r.damageRoll.total, type: r.damageType || null }] : [];
    effect.reportOutcome({
      outcome,
      damage,
      roll: r.roll ? r.roll.total : null,
      ac: r.ac ?? r.defenseValue ?? null,
      save: r.save || null,
      dc: r.saveDC || null,
    });
  }

  /**
   * Rolls the damage a d20 trap deals: full on a hit, half on a miss when the
   * trap says so.
   *
   * @param {object} r Effect results.
   * @returns {Promise<object>} The same results with damageRoll.
   */
  async function rollD20Damage(r) {
    if (!r.damage || !r.character || r.trapHit === 'AC unknown') {
      return r;
    }
    const hasCheck = !!r.roll;
    if (!hasCheck) {
      return r;
    }
    try {
      if (r.trapHit) {
        r.damageRoll = await roll(r.damage);
      } else if (r.missHalf) {
        r.damageRoll = await roll(`floor((${r.damage})/2)`);
      }
    } catch {
      // Fall back to an inline roll in chat.
      r.damageRoll = undefined;
    }
    return r;
  }

  class D20TrapTheme extends TrapTheme {
    /** @inheritdoc */
    activateEffect(effect) {
      const character = effect.victim ? getObj('character', effect.victim.get('represents')) : null;
      const results = effect.json;
      return Promise.resolve()
        .then(() => {
          results.character = character;
          if (character) {
            if (results.attack) {
              return this._doTrapAttack(character, results);
            }
            if (results.save && results.saveDC) {
              return this._doTrapSave(character, results);
            }
          }
          return results;
        })
        .then((r) => rollD20Damage(r))
        .then((r) => {
          reportD20(effect, r);
          const html = D20TrapTheme.htmlTrapActivation(r);
          effect.announce(html.toString(TrapTheme.css));
        })
        .catch((err) => {
          effect.reportOutcome?.({ outcome: OUTCOMES.ERROR, error: err?.message || String(err) });
          reportError(err);
        });
    }

    /** Rolls the trap's attack. */
    _doTrapAttack(character, r) {
      return Promise.all([this.getAC(character), roll(`1d20 + ${r.attack}`)]).then(([ac, atk]) => {
        r.ac = ac || 10;
        r.roll = atk;
        r.trapHit = atk.total >= r.ac;
        return r;
      });
    }

    /** Rolls the target's saving throw. */
    _doTrapSave(character, r) {
      return this.getSaveBonus(character, r.save)
        .then((bonus) => {
          r.saveBonus = bonus || 0;
          return roll(`1d20 + ${r.saveBonus}`);
        })
        .then((save) => {
          r.roll = save;
          r.trapHit = save.total < r.saveDC;
          return r;
        });
    }

    /** @abstract */
    getAC(character) {
      throw new Error('Not implemented.');
    }

    /** @abstract */
    getPassivePerception(character) {
      throw new Error('Not implemented.');
    }

    /** @abstract */
    getSaveBonus(character, saveName) {
      throw new Error('Not implemented.');
    }

    /** @inheritdoc */
    getThemeProperties(trapToken) {
      const e = new TrapEffect(trapToken).json;
      return [
        {
          id: 'attack',
          name: 'Attack Bonus',
          desc: "The trap's attack roll bonus vs AC.",
          value: e.attack || '-',
        },
        {
          id: 'damage',
          name: 'Damage',
          desc: "The dice roll expression for the trap's damage.",
          value: e.damage || '-',
        },
        {
          id: 'missHalf',
          name: 'Miss - Half Damage',
          desc: 'Does the trap deal half damage on a miss?',
          value: e.missHalf ? 'yes' : 'no',
          options: ['yes', 'no'],
        },
        {
          id: 'save',
          name: 'Saving Throw',
          desc: "The trap's saving throw.",
          value: e.save
            ? `${e.save} save DC ${e.saveDC}${e.hideSave ? ' (hide results)' : ''}`
            : 'none',
          properties: [
            {
              id: 'save',
              name: 'Saving Throw',
              desc: 'Which saving throw does the trap use?',
              options: ['none', 'str', 'dex', 'con', 'int', 'wis', 'cha'],
            },
            { id: 'dc', name: 'Save DC', desc: 'What is the DC for the saving throw?' },
            {
              id: 'hideSave',
              name: 'Hide Save Result',
              desc: 'Show the Saving Throw result only to the GM?',
              options: ['no', 'yes'],
            },
          ],
        },
        {
          id: 'spotDC',
          name: 'Passive Perception DC',
          desc: 'The passive skill check DC to detect the trap.',
          value: e.spotDC || '-',
        },
      ];
    }

    /**
     * Builds a faked inline roll result.
     *
     * @param {object} result Roll results.
     * @param {string} tooltip Tooltip.
     * @returns {object} HtmlBuilder span.
     */
    static htmlRollResult(result, tooltip) {
      const d20 = result?.rolls?.[0]?.results?.[0]?.v;
      const classes = ['rollResult'];
      if (d20 === 20) {
        classes.push('critSuccess');
      }
      if (d20 === 1) {
        classes.push('critFail');
      }
      return new HtmlBuilder(`span.${classes.join(' ')}`, result.total, { title: tooltip });
    }

    /**
     * Builds a d20 trap's activation message.
     *
     * @param {object} r Effect results.
     * @returns {object} HtmlBuilder table.
     */
    static htmlTrapActivation(r) {
      const content = new HtmlBuilder('div');
      content.append('.paddedRow trapMessage', r.message);
      const damageHtml = (half) =>
        r.damageRoll
          ? D20TrapTheme.htmlRollResult(r.damageRoll, half ? `floor((${r.damage})/2)` : r.damage)
          : half
            ? `[[floor((${r.damage})/2)]]`
            : `[[${r.damage}]]`;

      if (r.character) {
        const row = content.append('.paddedRow');
        row.append('span.bold', 'Target:');
        row.append('span', r.character.get('name'));
        let hasHitResult = false;

        if (r.attack) {
          const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.attack}`);
          content
            .append('.paddedRow')
            .append('span.bold', 'Attack roll:')
            .append('span', rollResult)
            .append('span', ` vs AC ${r.ac}`);
          hasHitResult = true;
        }

        if (r.save) {
          if (!r.saveDC) {
            throw new Error("You forgot to set the trap's save DC!");
          }
          const rollResult = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.saveBonus}`);
          const saveMsg = new HtmlBuilder('.paddedRow');
          saveMsg.append('span.bold', `${r.save.toUpperCase()} save:`);
          saveMsg.append('span', rollResult);
          saveMsg.append('span', ` vs DC ${r.saveDC}`);
          if (r.hideSave) {
            whisperGM(saveMsg.toString(TrapTheme.css));
          } else {
            content.append(saveMsg);
          }
          hasHitResult = true;
        }

        if (hasHitResult) {
          if (r.trapHit === 'AC unknown') {
            content.append(
              '.paddedRow',
              'AC could not be determined with the current version of your character sheet. For the time being, please resolve the attack against AC manually.'
            );
            if (r.damage) {
              content.append('.paddedRow', `Damage: [[${r.damage}]]`);
            }
          } else if (r.trapHit) {
            const hit = content.append('.paddedRow');
            hit.append('span.hit', 'HIT! ');
            if (r.damage) {
              hit.append('span', 'Damage: ').append('span', damageHtml(false));
            } else {
              hit.append('span', `You fall prey to the ${r.type || 'trap'}'s effects!`);
            }
          } else {
            const miss = content.append('.paddedRow');
            miss.append('span.miss', 'MISS! ');
            if (r.damage && r.missHalf) {
              miss.append('span', 'Half damage: ').append('span', damageHtml(true));
            }
          }
        }
      }
      return TrapTheme.htmlTable(content, '#a22', r);
    }

    /** @inheritdoc */
    modifyTrapProperty(trapToken, argv) {
      const e = new TrapEffect(trapToken).json;
      const [prop, ...params] = argv;
      if (prop === 'attack') {
        e.attack = parseInt(params[0], 10);
        e.save = undefined;
        e.saveDC = undefined;
      }
      if (prop === 'damage') {
        e.damage = params[0];
      }
      if (prop === 'missHalf') {
        e.missHalf = params[0] === 'yes';
      }
      if (prop === 'save') {
        e.save = params[0] === 'none' ? undefined : params[0];
        e.saveDC = parseInt(params[1], 10) || 0;
        e.hideSave = params[2] === 'yes';
        e.attack = undefined;
      }
      if (prop === 'spotDC') {
        e.spotDC = parseInt(params[0], 10);
      }
      trapToken.set('gmnotes', JSON.stringify(e));
    }

    /** @inheritdoc */
    passiveSearch(trap, charToken) {
      const effect = new TrapEffect(trap, charToken).json;
      const character = getObj('character', charToken.get('represents'));
      if (effect.spotDC && character) {
        return this.getPassivePerception(character)
          .then((passWis) => {
            if (passWis >= effect.spotDC) {
              const html = TrapTheme.htmlNoticeTrap(character, trap);
              noticeTrap(trap, html.toString(TrapTheme.css));
            }
          })
          .catch((err) => reportError(err));
      }
      return undefined;
    }
  }

  class D20TrapTheme4E extends D20TrapTheme {
    /** @inheritdoc */
    activateEffect(effect) {
      const character = effect.victim ? getObj('character', effect.victim.get('represents')) : null;
      const results = effect.json;
      return Promise.resolve()
        .then(() => {
          results.character = character;
          if (character && results.defense && results.attack) {
            return Promise.all([
              this.getDefense(character, results.defense),
              roll(`1d20 + ${results.attack}`),
            ]).then(([defenseValue, attackRoll]) => {
              results.defenseValue = defenseValue || 0;
              results.roll = attackRoll;
              results.trapHit = attackRoll.total >= results.defenseValue;
              return results;
            });
          }
          return results;
        })
        .then((r) => rollD20Damage(r))
        .then((r) => {
          reportD20(effect, r);
          const html = D20TrapTheme4E.htmlTrapActivation(r);
          effect.announce(html.toString(TrapTheme.css));
        })
        .catch((err) => {
          effect.reportOutcome?.({ outcome: OUTCOMES.ERROR, error: err?.message || String(err) });
          reportError(err);
        });
    }

    /** @abstract */
    getDefense(character, defenseName) {
      throw new Error('Not implemented.');
    }

    /** @inheritdoc */
    getThemeProperties(trapToken) {
      const e = new TrapEffect(trapToken).json;
      return [
        {
          id: 'attack',
          name: 'Attack Roll',
          desc: "The trap's attack roll bonus vs AC.",
          value: e.defense ? `+${e.attack} vs ${e.defense}` : 'none',
          properties: [
            { id: 'bonus', name: 'Attack Bonus', desc: 'What is the attack roll modifier?' },
            {
              id: 'vs',
              name: 'Defense',
              desc: 'What defense does the attack target?',
              options: ['ac', 'fort', 'ref', 'will'],
            },
          ],
        },
        {
          id: 'damage',
          name: 'Damage',
          desc: "The dice roll expression for the trap's damage.",
          value: e.damage,
        },
        {
          id: 'missHalf',
          name: 'Miss - Half Damage',
          desc: 'Does the trap deal half damage on a miss?',
          value: e.missHalf ? 'yes' : 'no',
          options: ['yes', 'no'],
        },
        {
          id: 'spotDC',
          name: 'Perception DC',
          desc: 'The skill check DC to spot the trap.',
          value: e.spotDC,
        },
      ];
    }

    /**
     * Builds a 4E-style activation message.
     *
     * @param {object} r Effect results.
     * @returns {object} HtmlBuilder table.
     */
    static htmlTrapActivation(r) {
      const content = new HtmlBuilder('div');
      content.append('.paddedRow trapMessage', r.message);
      const damageHtml = (half) =>
        r.damageRoll
          ? D20TrapTheme.htmlRollResult(r.damageRoll, half ? `floor((${r.damage})/2)` : r.damage)
          : half
            ? `[[floor((${r.damage})/2)]]`
            : `[[${r.damage}]]`;
      if (r.character) {
        if (typeof r.attack === 'number' && r.roll) {
          const rollHtml = D20TrapTheme.htmlRollResult(r.roll, `1d20 + ${r.attack}`);
          const row = content.append('.paddedRow');
          row.append('span.bold', 'Attack roll: ');
          row.append('span', `${rollHtml} vs ${r.defense} ${r.defenseValue}`);
        }
        if (r.trapHit) {
          const row = content.append('.paddedRow');
          row.append('span.hit', 'HIT! ');
          if (r.damage) {
            row.append('span', 'Damage: ').append('span', damageHtml(false));
          } else {
            row.append('span', `${r.character.get('name')} falls prey to the trap's effects!`);
          }
        } else {
          const row = content.append('.paddedRow');
          row.append('span.miss', 'MISS! ');
          if (r.damage && r.missHalf) {
            row.append('span', 'Half damage: ').append('span', damageHtml(true));
          }
        }
      }
      return TrapTheme.htmlTable(content, '#a22', r);
    }

    /** @inheritdoc */
    modifyTrapProperty(trapToken, argv) {
      const e = new TrapEffect(trapToken).json;
      const [prop, ...params] = argv;
      if (prop === 'attack') {
        const bonus = parseInt(params[0], 10);
        if (!bonus && bonus !== 0) {
          e.attack = undefined;
          e.defense = undefined;
        } else {
          e.attack = bonus;
          e.defense = params[1];
        }
      }
      if (prop === 'damage') {
        e.damage = params[0];
      }
      if (prop === 'missHalf') {
        e.missHalf = params[0] === 'yes';
      }
      if (prop === 'spotDC') {
        e.spotDC = parseInt(params[0], 10);
      }
      trapToken.set('gmnotes', JSON.stringify(e));
    }
  }

  /**
   * The default, system-agnostic Admiral Ackbar theme.
   */
  class DefaultTheme {
    get name() {
      return 'default';
    }

    /** @inheritdoc */
    activateEffect(effect) {
      const content = new HtmlBuilder('div');
      const row = content.append('.paddedRow');
      if (effect.victim) {
        row.append('span.bold', 'Target:');
        row.append('span', effect.victim.get('name'));
      }
      content.append('.paddedRow', effect.message);
      if (effect.victim) {
        effect.reportOutcome({ outcome: OUTCOMES.AFFECTED, damage: [] });
      }
      effect.announce(TrapTheme.htmlTable(content, '#a22', effect).toString(TrapTheme.css));
    }

    /** @inheritdoc */
    passiveSearch() {
      // The default theme cannot roll detection.
    }
  }

  /**
   * Registers the default theme. Called at load, before any system theme's
   * ready handler registers itself.
   *
   * @returns {void}
   */
  function registerDefaultTheme() {
    registerTheme(new DefaultTheme());
  }

  // It's a Trap!: start-up, event wiring and the public objects. Trap themes
  // written for 3.x extend TrapTheme or D20TrapTheme and call ItsATrap, so every
  // name 3.x published is published again.

  let started = false;

  /**
   * Wraps an event handler so one failure is logged instead of stopping the sandbox.
   *
   * @param {string} label Where the failure happened.
   * @param {Function} fn Handler.
   * @returns {Function} Wrapped handler.
   */
  function guarded(label, fn) {
    return (...args) => {
      try {
        fn(...args);
      } catch (e) {
        log(`It's A Trap!: ${label} failed: ${e?.stack || e}`);
      }
    };
  }

  /**
   * Makes the TrapMaker macro for each GM, points old ones at the new command
   * and removes the 3.9 macro.
   *
   * @returns {boolean} True when the 3.9 macro was found.
   */
  function installMacro() {
    const old = findObjs({ _type: 'macro', name: OLD_MACRO_NAME });
    for (const macro of old) {
      macro.remove();
    }
    const action = `${COMMAND} trapmaker`;
    const existing = findObjs({ _type: 'macro', name: MACRO_NAME });
    for (const macro of existing) {
      if (macro.get('action') === LEGACY_COMMANDS.showMenu) {
        macro.set('action', action);
      }
    }
    if (!existing.length) {
      for (const player of findObjs({ _type: 'player' })) {
        if (playerIsGM(player.id)) {
          createObj('macro', { _playerid: player.id, name: MACRO_NAME, action, visibleto: '' });
        }
      }
    }
    return old.length > 0;
  }

  /**
   * Lists the helper Mods It's a Trap! needs that are missing.
   *
   * @returns {string[]} Names.
   */
  function missingDependencies() {
    const needed = [
      ['Token Collisions', 'TokenCollisions'],
      ['Path Math', 'PathMath'],
      ['Vector Math', 'VecMath'],
      ['HTML Builder', 'HtmlBuilder'],
    ];
    return needed
      .filter(([, name]) => typeof globalThis[name] === 'undefined')
      .map(([label]) => label);
  }

  /**
   * Starts It's a Trap! once Roll20 is ready.
   *
   * @returns {void}
   */
  function start() {
    if (started) {
      return;
    }
    started = true;
    const { fresh, upgraded } = initialiseState();
    applyGlobalConfig();
    const lang = getLang();
    const hadOldMacro = installMacro();
    installHandouts();

    on('chat:message', guarded('chat:message', handleChat));
    on('change:graphic:lastmove', guarded('change:graphic:lastmove', handleMove));
    on('add:graphic', guarded('add:graphic', noteAdded));
    on(
      'change:graphic:layer',
      guarded('change:graphic:layer', (token) => {
        // A trap the GM puts back on the GM layer can be spotted again (3.x did the same).
        if (isTrap(token) && token.get('layer') === 'gmlayer') {
          resetDetection(token);
        }
      })
    );
    on(
      'destroy:graphic',
      guarded('destroy:graphic', (token) => {
        if (isTrap(token)) {
          resetDetection(token.id);
          forgetTrap(token.id, { keepDeleted: true });
        }
      })
    );

    const found = resumePending();
    log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);

    const missing = missingDependencies();
    if (missing.length) {
      whisperWarning(null, t('messages.missingDependencies', lang, { mods: missing.join(', ') }));
    }
    if (fresh || upgraded || hadOldMacro) {
      const lines = [t('messages.readyHint', lang, { macro: MACRO_NAME })];
      if (upgraded) {
        lines.push(t('messages.upgraded', lang, { version: SCRIPT_VERSION }));
      }
      whisper(null, t('titles.ready', lang), lines.map((l) => `<div>${l}</div>`).join(''));
    }
    if (found.some((p) => p.overdue) && Object.keys(getState().pending).length) {
      showPending(null);
    }
  }

  // The default theme is registered now, so a system theme registering itself
  // in its own ready handler replaces it, as in 3.x.
  registerDefaultTheme();
  on('ready', start);

  /**
   * 3.x's activateTrap(trap, victim): sets a trap off as if the victim walked
   * into it.
   *
   * @param {object} trap Trap token.
   * @param {object} [victim] Token that set it off.
   * @returns {void}
   */
  function activateTrap(trap, victim) {
    activate(trap, { source: SOURCES.API, triggerToken: victim || null });
  }

  const api = {
    version: SCRIPT_VERSION,
    // 4.0
    activate,
    on: addListener,
    addListener,
    rearm,
    recreate,
    resetDetection,
    lockPickFailed,
    checkDice,
    // 3.x
    activateTrap,
    getSearchDistance: searchDistance,
    getTheme,
    getTrapCollisions,
    getTrapsOnPage,
    noticeTrap,
    registerTheme,
    revealTrap: (trap) => revealTrap(trap, 'activate'),
    REMOTE_ACTIVATE_CMD: LEGACY_COMMANDS.remoteActivate,
    Chat,
  };

  globalThis.ItsATrap = api;
  globalThis.TrapEffect = TrapEffect;
  globalThis.TrapTheme = TrapTheme;
  globalThis.D20TrapTheme = D20TrapTheme;
  globalThis.D20TrapTheme4E = D20TrapTheme4E;
  globalThis.LineOfSight = {
    filterTokens: (token, others, range, square) => filterInSight(token, others, range, square),
  };
  globalThis.ItsATrapCreationWizard = {
    displayWizard: (who, playerId, trap) => showTrapMaker(playerId, trap),
    DISPLAY_WIZARD_CMD: LEGACY_COMMANDS.showMenu,
    MODIFY_CORE_PROPERTY_CMD: LEGACY_COMMANDS.modifyCore,
    MODIFY_THEME_PROPERTY_CMD: LEGACY_COMMANDS.modifyTheme,
  };
})();
