/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: GMEyesOnly
 * Script: GMEyesOnly.js
 * Version: 1.1.0
 * Built: 2026-12-12T13:50:20.601Z
 */
const GMEyesOnlyMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'GMEyesOnly';
  const SCRIPT_VERSION = '1.1.0';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'GMEyesOnly';
  const SCHEMA_VERSION = 1;
  const COMMAND = '!eyesonly';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  // Roll20's chat commands and the message types they arrive as.
  const MODE_SECRET = 'sr';
  const MODE_SUPER = 'ssr';
  const MODES = [MODE_SECRET, MODE_SUPER];
  const SECRET_TYPES = {
    secretrollresult: MODE_SECRET,
    supersecretrollresult: MODE_SUPER,
  };

  // Whether the game's client shows Roll20's own secret roll cards.
  const SUPPORT_UNKNOWN = 'unknown';
  const SUPPORT_YES = 'yes';
  const SUPPORT_NO = 'no';

  // The client check: a macro whose /sr runs in the clicker's own browser.
  const CHECK_MACRO_NAME = 'EyesOnlyCheck';
  const CHECK_LABEL = 'GMEyesOnly check';
  const CHECK_ACTION = `/sr 1d1[${CHECK_LABEL}]`;

  // How long to wait for a roll sent with /sr to come back through chat:message.
  const ROLL_TIMEOUT_MS = 8000;

  // Handouts.
  const HANDOUT_HELP_NAME = 'GMEyesOnly - Help';
  const HANDOUT_DECK_NAME = 'GMEyesOnly - Command Deck';
  const HANDOUT_PARTY_NAME = 'GMEyesOnly - Party';
  const HANDOUT_LOG_NAME = 'GMEyesOnly - Secret Rolls Log';
  const HANDOUT_TRAY_NAME = 'GMEyesOnly - Secret Dice Tray';
  const HANDOUT_SUPER_TRAY_NAME = 'GMEyesOnly - Super-Secret Dice Tray';
  // Journal icon (the handouts' avatar): the 100 px purple icon in Roll20's file store
  const HANDOUT_ICON_PATH = '/images/509621163/h8t4r26_J6tNBW2QErNouw/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // Dice tray: dice sizes by row and how many dice by column.
  const TRAY_DICE = [4, 6, 8, 10, 12, 20, 100];
  const TRAY_COUNTS = [1, 2, 3, 4, 5, 6];
  const MAX_DICE = 100;
  const MAX_SIDES = 1000;
  const MAX_MODIFIER = 1000;
  const MAX_DC = 100;

  // Settings: option lists.
  const ASK_DC_OPTIONS = ['always', 'group', 'never'];
  const REVEAL_TO_OPTIONS = ['roller', 'all'];
  const DEATH_RECORD_OPTIONS = ['sheet', 'off'];
  const TRIGGER_ONCE_OPTIONS = ['each', 'first', 'always'];
  const PACK_OPTIONS = ['auto', 'generic', 'dnd5e', 'pf2e'];

  // Default configuration for new installs.
  const DEFAULT_CONFIG = {
    language: DEFAULT_LOCALE$1,
    pack: 'auto',
    defaultMode: MODE_SECRET,
    playerSuperSecret: false,
    askDc: 'group',
    askOptions: true,
    revealEvery: false,
    revealTo: 'roller',
    showDcOnReveal: true,
    groupRoll20Cards: false,
    playerTray: false,
    logSize: 50,
    deathSaveRecord: 'sheet',
    deathSavePrompt: true,
    deathSaveTurn: false,
    triggerOnce: 'each',
    showReadyMessage: false,
  };

  // Settings the GM can change on the Mod's page in the API Scripts screen.
  const USEROPTION_KEYS = [
    'language',
    'pack',
    'playerSuperSecret',
    'playerTray',
    'showReadyMessage',
  ];

  // Settings shown in the settings menu, in order, with their kinds.
  const SETTINGS = [
    ['language', 'locale'],
    ['pack', PACK_OPTIONS],
    ['defaultMode', MODES],
    ['playerSuperSecret', 'boolean'],
    ['askDc', ASK_DC_OPTIONS],
    ['askOptions', 'boolean'],
    ['revealEvery', 'boolean'],
    ['revealTo', REVEAL_TO_OPTIONS],
    ['showDcOnReveal', 'boolean'],
    ['groupRoll20Cards', 'boolean'],
    ['playerTray', 'boolean'],
    ['logSize', 'number'],
    ['deathSaveRecord', DEATH_RECORD_OPTIONS],
    ['deathSavePrompt', 'boolean'],
    ['deathSaveTurn', 'boolean'],
    ['triggerOnce', TRIGGER_ONCE_OPTIONS],
    ['showReadyMessage', 'boolean'],
  ];
  const MAX_LOG_SIZE = 500;

  // How many recent rolls are kept for Reveal and Re-roll.
  const MAX_KEPT_ROLLS = 200;

  // D&D 5e death saves: three of either ends it.
  const DEATH_SAVES_NEEDED = 3;
  const DND_SUCCESS_FIELDS = ['deathsave_succ1', 'deathsave_succ2', 'deathsave_succ3'];
  const DND_FAILURE_FIELDS = ['deathsave_fail1', 'deathsave_fail2', 'deathsave_fail3'];
  const BEACON_STORE_ATTR = 'store';

  // Commands listed by `help` and the Help handout, with their help keys.
  const HELP_COMMANDS = [
    ['', 'menu'],
    ['roll <group> <roll> [--dc N] [--adv|--dis] [--mod N] [--sr|--ssr]', 'roll'],
    ['roll … --ids <token;token;…>', 'ids'],
    ['dice <dice> [--sr|--ssr]', 'dice'],
    ['group <group> <roll> [--dc N]', 'group'],
    ['party', 'party'],
    ['deathsaves', 'deathsaves'],
    ['reveal <roll> [all]', 'reveal'],
    ['reroll <roll>', 'reroll'],
    ['log [clear]', 'log'],
    ['tray', 'tray'],
    ['trigger set <group> <roll> [--dc N] [--once each|first|always] [--radius N]', 'triggerSet'],
    ['trigger clear | trigger list | trigger reset', 'trigger'],
    ['check', 'check'],
    ['set [<setting> <value>]', 'set'],
    ['status', 'status'],
    ['journal rebuild', 'journal'],
    ['help', 'help'],
  ];

  // Colour palette for chat cards and handouts. The house layout (every Mod):
  // dark slate card and handout backgrounds with light text, so they read the
  // same in Roll20's light and dark themes; each Mod has its own accent and
  // button colour (GMEyesOnly: violet).
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#c4a6ff';
  const COLOR_BUTTON_BG = '#6a4fb3';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_SUCCESS = '#5fd38d';
  const COLOR_FAILURE = '#ff7b7b';
  const COLOR_SPECIAL = '#f2c94c';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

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
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  /**
   * Parses a yes/no style value.
   *
   * @param {*} raw Raw input.
   * @returns {boolean|null} Parsed boolean, or null when not recognised.
   */
  function parseBoolean(raw) {
    if (typeof raw === 'boolean') {
      return raw;
    }
    const text = toText(raw).toLowerCase();
    if (['on', 'true', 'yes', '1'].includes(text)) {
      return true;
    }
    if (['off', 'false', 'no', '0'].includes(text)) {
      return false;
    }
    return null;
  }

  /**
   * Reads a number from a value, accepting "+3" and " 4 ".
   *
   * @param {*} value Value.
   * @returns {number|null} Number, or null when it is not one.
   */
  function toNumber(value) {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : null;
    }
    const text = toText(value).replace(/^\+/, '');
    if (!/^-?\d+(\.\d+)?$/.test(text)) {
      return null;
    }
    return Number(text);
  }

  /**
   * Keeps a number between two limits.
   *
   * @param {number} n Number.
   * @param {number} lo Lowest.
   * @param {number} hi Highest.
   * @returns {number} Clamped number.
   */
  function clamp(n, lo, hi) {
    return Math.min(hi, Math.max(lo, n));
  }

  /**
   * Formats a modifier with its sign.
   *
   * @param {number} n Modifier.
   * @returns {string} "+3", "-1" or "+0".
   */
  function signed(n) {
    return n < 0 ? String(n) : `+${n}`;
  }

  /**
   * Makes text safe inside a Roll20 roll label (`1d20+3[Label]`).
   *
   * @param {string} text Text.
   * @returns {string} Text without brackets, braces or bars.
   */
  function labelText(text) {
    return toText(text)
      .replaceAll(/[[\]{}|]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  /**
   * Splits command text into words, keeping "double quoted" phrases together.
   *
   * @param {string} text Command text.
   * @returns {string[]} Words in order.
   */
  function tokenize(text) {
    const words = [];
    const pattern = /"([^"]*)"?|(\S+)/g;
    for (const match of toText(text).matchAll(pattern)) {
      words.push(match[1] === undefined ? match[2] : match[1].trim());
    }
    return words;
  }

  /**
   * Splits a list written with commas or semicolons.
   *
   * @param {string} text List.
   * @returns {string[]} Items.
   */
  function splitList(text) {
    return toText(text)
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  /**
   * Returns true when a graphic is a token (not a card or map image).
   *
   * @param {object} obj Roll20 object.
   * @returns {boolean} True for tokens.
   */
  function isToken(obj) {
    return Boolean(obj) && obj.get('_type') === 'graphic' && obj.get('_subtype') === 'token';
  }

  /**
   * Returns a token's name, or its character's name.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string} Name.
   */
  function tokenName(token) {
    const name = toText(token?.get('name'));
    if (name) {
      return name;
    }
    const ch = token ? getObj('character', token.get('represents')) : null;
    return ch ? toText(ch.get('name')) : '';
  }

  /**
   * Returns true when a player may act as GM: a real GM, or another Mod
   * sending commands with sendChat.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {string} apiId The ID Roll20 gives Mod messages.
   * @returns {boolean} True for GMs and Mods.
   */
  function isGmOrMod(playerId, apiId) {
    return playerId === apiId || playerIsGM(playerId);
  }

  /**
   * Makes text safe inside a Roll20 roll query option (`?{Q|label,value}`).
   *
   * @param {string} text Text.
   * @returns {string} Text without the characters that end a query option.
   */
  function queryText(text) {
    return toText(text)
      .replaceAll(/[|,{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  /**
   * Returns a short random ID.
   *
   * @returns {string} ID.
   */
  function shortId() {
    return Math.random().toString(36).slice(2, 8);
  }

  // Ported from Blood and Honor (sr/bloodandhonor-v1-1-0, src/chat.js, up to
  // commit 528f21ca), the reference for every Mod. GMEyesOnly adds
  // HANDOUT_BODY_PX and button()'s `href` option, for a link that must not be
  // escaped (the check macro's `!&#13;#Macro`).

  // Aligned buttons (house rule, 2026-12-09): every button in a grid or a
  // column of rows has the same width and height and lines up with its
  // neighbours. Each button is a one-cell table with a set height, inside a
  // cell of a fixed width: labels wrap instead of widening a button, the
  // height is set from the longest label so a wrapped label does not leave the
  // other buttons shorter, and a row made taller by its label does not stretch
  // the button.

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const HANDOUT_BODY_PX = 440;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of the button column in rows of a label and a button.
  const VALUE_BUTTON_PX = 120;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const GRID_TABLE_STYLE = BUTTON_TABLE_STYLE;
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {{primary?: boolean, prefixHtml?: string, href?: string}} [options] Main colour, trusted HTML before
   *   the label (a swatch or flag), and a trusted link used as it is instead of the command (GMEyesOnly).
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string, href: string}} Button.
   */
  function button(label, command, options = {}) {
    return {
      label: String(label),
      command,
      primary: Boolean(options.primary),
      prefixHtml: options.prefixHtml || '',
      href: options.href || '',
    };
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima
   * Nova at 12.3 px, measured in the browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
    // CJK, Hangul, CJK compatibility and full-width forms, written as escapes:
    // U+F900 typed as itself is turned into U+8C48 by Unicode normalisation.
    if (/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(c)) {
      return 12.5;
    }
    if (/[ijlI.,:;'!|]/.test(c)) {
      return 3;
    }
    if (/[\sftr()[\]\-1]/.test(c)) {
      return 4.2;
    }
    if (/[mwMWOQ%≤✕@]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return CHAR_PX;
  }

  /**
   * Guesses how many lines a label takes in a button whose text area is
   * `room` pixels wide, wrapping between words as the browser does (and inside
   * a word that is longer than a line).
   *
   * @param {string} text Label.
   * @param {number} room Text width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function textLines(text, room) {
    const space = charWidth(' ');
    let lines = 1;
    let used = 0;
    for (const word of text.split(/\s+/).filter(Boolean)) {
      const width = Array.from(word).reduce((sum, c) => sum + charWidth(c), 0);
      const needed = used ? used + space + width : width;
      if (needed <= room) {
        used = needed;
      } else if (width <= room) {
        lines += used ? 1 : 0;
        used = width;
      } else {
        lines += (used ? 1 : 0) + Math.ceil(width / room) - 1;
        used = width % room;
      }
    }
    return lines;
  }

  /**
   * Guesses how many lines the longest label needs in a button of a given width.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Lines, at least 1.
   */
  function buttonLines(buttons, widthPx) {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    const lines = buttons
      .filter(Boolean)
      .map((b) => textLines(b.label, b.prefixHtml ? room - 14 : room));
    return Math.max(1, ...lines);
  }

  /**
   * Draws one button as a table cell.
   *
   * @param {object} b Button from button().
   * @param {{lines: number, width?: string, colspan?: number}} layout Height in lines, width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, width = '', colspan = 1 }) {
    const height = (lines * BUTTON_LINE_EM * 0.9 + BUTTON_CELL_PAD_EM).toFixed(2);
    const cell = [
      `background:${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BG}`,
      `border:1px solid ${b.primary ? COLOR_BUTTON_BG : COLOR_BUTTON_ALT_BORDER}`,
      'border-radius:3px',
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:${height}em`,
    ].join(';');
    const anchor = [
      `color:${b.primary ? COLOR_BUTTON_TEXT : COLOR_TEXT}`,
      'background:transparent',
      'border:none',
      'display:block',
      'padding:1px 4px',
      'text-decoration:none',
      'font-size:0.9em',
      `line-height:${BUTTON_LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:anywhere',
    ].join(';');
    const span = colspan > 1 ? ` colspan="${colspan}"` : '';
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    // The button is a one-cell table of its own, so a row made taller by a
    // wrapped label does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${b.href || escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single
   * button left over on the last row takes the whole row; other short rows
   * keep the column widths.
   *
   * @param {Array<object|null|undefined>} buttons Buttons from button(); empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @param {number} [widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const lines = buttonLines(list, widthPx / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(`<tr>${buttonCell(row[0], { lines, colspan: columns })}</tr>`);
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};border:none"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${GRID_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Builds rows of a label (and an optional value) with buttons in fixed-width
   * columns at the right-hand edge, so the buttons of every row form straight
   * columns of one width and height. A row may leave a column empty.
   *
   * @param {Array<{label: string, labelHtml?: string, value?: string, buttons?: Array<object|null|undefined>}>} rows
   *   Rows: label text (escaped), or trusted labelHtml; trusted value HTML; buttons from button().
   * @param {{widths?: number[], valuePx?: number, valueSide?: 'left'|'right', lines?: number}} [layout] Button column widths in pixels,
   *   the value column's width (0 for none), the side its values sit at ('left' in a right-to-left language) and a height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const widths = layout.widths || [VALUE_BUTTON_PX];
    const valuePx = layout.valuePx || 0;
    const valueSide = layout.valueSide || 'right';
    const lines =
      layout.lines ||
      Math.max(
        1,
        ...widths.map((w, i) =>
          buttonLines(
            rows.map((r) => (r.buttons || [])[i]),
            w
          )
        )
      );
    const body = rows.map((row) => {
      const label = row.labelHtml ?? escapeHtml(row.label);
      const cells = [
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${label}</td>`,
      ];
      if (valuePx) {
        cells.push(
          `<td style="width:${valuePx}px;text-align:${valueSide};white-space:nowrap;vertical-align:middle;padding-right:6px;border:none">${row.value || ''}</td>`
        );
      }
      widths.forEach((w, i) => {
        const b = (row.buttons || [])[i];
        cells.push(
          b
            ? buttonCell(b, { lines, width: `${w}px` })
            : `<td style="width:${w}px;padding:0;border:none"></td>`
        );
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  const TRANSLATION$n = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Geheime gooi',
      secretRoll: 'Geheime gooi',
      superSecretRoll: 'Supergeheime gooi',
      revealed: 'Geheime gooi onthul',
      group: 'Groepgooi: {roll}',
      groupRevealed: 'Groepgooi onthul: {roll}',
      check: 'Toets vir geheime gooie',
      deathSave: 'Doodsredding',
      trigger: 'Sneller',
      triggers: 'Snellers',
      settings: 'GMEyesOnly-instellings',
      status: 'GMEyesOnly-status',
      help: 'GMEyesOnly-opdragte',
      party: 'Groep',
      log: 'Logboek van geheime gooie',
      trays: 'Dobbelsteenbakke',
      journal: 'Uitdeelstukke',
    },
    welcome: {
      body: '**GMEyesOnly {version}** is gereed. Maak die kieslys oop om geheime gooie te doen, of doen die toets om te sien of hierdie spel Roll20 se eie geheime kaarte wys.',
    },
    ready: {
      body: '**GMEyesOnly {version}** is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan om elke keer as die API-sandbox begin \'n kort gereed-kaart te sien.',
    },
    menu: {
      rolls: 'Geheime gooie',
      tools: 'Gereedskap',
      pickCharacter: 'Wie gooi?',
      noCharacters: "Jy beheer geen karakters nie. Kies 'n token wat jy beheer, of vra die GM.",
      rollingFor: 'Gooi vir **{who}**.',
      optionsFor: '**{roll}** vir **{who}**.',
      theParty: 'die groep',
      pack: 'Gooie van: {pack}',
    },
    groups: {
      save: 'Reddingsgooie',
      ability: 'Vermoëtoetse',
      skill: 'Vaardighede',
      passive: 'Passief',
      other: 'Doodsredding en meer',
      check: 'Dobbelstene',
      flat: 'Plat toetse',
    },
    rollLabels: {
      save: 'Reddingsgooi vir {name}',
      ability: '{name}-toets',
      lore: 'Kennis: {name}',
    },
    rollNames: {
      str: 'Krag',
      dex: 'Behendigheid',
      con: 'Gestel',
      int: 'Intelligensie',
      wis: 'Wysheid',
      cha: 'Charisma',
      acrobatics: 'Akrobatiek',
      animal_handling: 'Dierehantering',
      arcana: 'Arkana',
      athletics: 'Atletiek',
      deception: 'Misleiding',
      history: 'Geskiedenis',
      insight: 'Insig',
      intimidation: 'Intimidasie',
      investigation: 'Ondersoek',
      medicine: 'Geneeskunde',
      nature: 'Natuur',
      perception: 'Waarneming',
      performance: 'Opvoering',
      persuasion: 'Oorreding',
      religion: 'Godsdiens',
      sleight_of_hand: 'Vingervlugheid',
      stealth: 'Sluipwerk',
      survival: 'Oorlewing',
      crafting: 'Vakmanskap',
      diplomacy: 'Diplomasie',
      occultism: 'Okkultisme',
      society: 'Samelewing',
      thievery: 'Diewery',
      fortitude: 'Taaiheid',
      reflex: 'Refleks',
      will: 'Wilskrag',
      passive_perception: 'Passiewe Waarneming',
      passive_investigation: 'Passiewe Ondersoek',
      passive_insight: 'Passiewe Insig',
      death: 'Doodsredding',
      initiative: 'Inisiatief',
      concentration: 'Konsentrasie',
      flat_concealed: 'Plat toets (verberg, DC 5)',
      flat_hidden: 'Plat toets (versteek, DC 11)',
      flat_persistent: 'Plat toets (aanhoudende skade, DC 15)',
      flat_custom: 'Plat toets',
      recovery: 'Hersteltoets',
      check_d20: 'd20 + wysiger',
      check_d100: 'd100 onder teiken',
      check_2d6: '2d6 + wysiger',
      check_3d6: '3d6 onder teiken',
      check_xin6: 'X uit 6',
    },
    rollModes: {
      normal: 'Normaal',
      adv: 'Voordeel',
      dis: 'Nadeel',
    },
    modes: {
      sr: 'Geheim',
      ssr: 'Supergeheim',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Kritieke sukses',
      success: 'Sukses',
      failure: 'Mislukking',
      critFailure: 'Kritieke mislukking',
      revive: 'Natuurlike 20: weer op die been',
      twoFailures: 'Natuurlike 1: twee mislukkings',
    },
    flags: {
      nat20: 'natuurlike 20',
      nat1: 'natuurlike 1',
    },
    card: {
      character: 'Karakter',
      roll: 'Gooi',
      dice: 'Dobbelstene',
      modifier: 'Wysiger',
      total: 'Totaal',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Passief',
      noDice: 'Geen dobbelstene nie: die waarde op die blad',
      noResult:
        "Roll20 het nie 'n uitslag teruggestuur nie. Probeer weer, of kyk na die dobbelstene.",
      notOnSheet: 'Nie op die blad gevind nie: met +0 gegooi.',
      supportUnknown:
        'Hierdie kaart is hier omdat Roll20 se eie geheime kaart dalk nie in hierdie spel wys nie.',
      revealedTo: 'Aan {count} speler(s) gewys.',
      revealedNobody: 'Geen speler beheer hierdie karakter nie, so net die GM het dit gesien.',
    },
    player: {
      sent: "Jy het 'n geheime gooi na die GM gestuur",
    },
    group: {
      passes: '{passes} van {total} het geslaag.',
      skipped: 'Geen sodanige gooi vir: {names}',
      revealedTo: 'Gewys aan die spelers van: {names}',
      revealedNobody: 'Geen speler beheer: {names}',
    },
    death: {
      prompt: '**{name}** is besig om dood te gaan.',
      count: 'Doodsreddings: **{s}** suksesse, **{f}** mislukkings.',
      stable: '**{name}** is stabiel.',
      dead: '**{name}** is dood.',
      revive: "**{name}** het 'n natuurlike 20 gegooi en kry 1 trefpunt terug.",
      written: 'Op die blad geskryf.',
      notWritten: 'Nie op die blad geskryf nie (instelling “Teken doodsreddings aan”).',
      nobody:
        'Niemand is besig om dood te gaan nie. Kies tokens om doodsreddings vir hulle te gooi.',
      recovered: '**{name}** is nie meer besig om dood te gaan nie (Sterwend {from} → 0).',
      dyingNow: '**{name}**: Sterwend {from} → {to}.',
      recoveryManual: 'Verander die Sterwend-waarde op die blad.',
    },
    check: {
      intro:
        "Klik op die knoppie hieronder. Dit stuur 'n klein geheime gooi **vanuit jou eie blaaier**; so sien jy of hierdie spel Roll20 se geheime gooie ondersteun.",
      legacyHint:
        'As Roll20 **Unrecognized command** sê, is hierdie spel op die Legacy-kliënt: klik op **Legacy-kliënt**. GMEyesOnly stuur dan altyd sy eie kaart.',
      works:
        'Geheime gooie werk in hierdie spel. GMEyesOnly laat die kaarte nou aan Roll20 oor en voeg net DC, uitslag en Onthul by wanneer daar iets by te voeg is.',
      learned:
        "'n Geheime gooi wat in hierdie spel getik is, het GMEyesOnly bereik, so Roll20 se eie geheime kaarte wys hier. GMEyesOnly sal ophou om hulle te herhaal.",
      recorded: 'Ondersteuning vir geheime gooie: **{status}**.',
      status: 'Ondersteuning vir geheime gooie: **{status}**.',
    },
    support: {
      unknown: 'nog nie getoets nie',
      yes: 'Roll20 wys geheime kaarte',
      no: 'Legacy-kliënt: GMEyesOnly wys sy eie kaarte',
      since: '{status} (sedert {date})',
    },
    party: {
      title: 'Groep',
      intro:
        "Merk wie aan groepgooie deelneem en kies dan 'n gooi hieronder. Elke gooi vra vir 'n DC (laat dit leeg vir geen).",
      none: "Nog geen spelerkarakters nie: 'n karakter tel sodra 'n speler dit beheer of sy blad 'n spelerkarakterblad is.",
      mode: 'Groepgooie is',
      packNote: 'Gooie van: {pack}',
      open: 'Die groeplys en die groepgooi-knoppies is in die uitdeelstuk:',
    },
    tray: {
      title: 'Geheime dobbelsteenbak',
      superTitle: 'Supergeheime dobbelsteenbak',
      intro:
        "Klik om in die geheim te gooi: die GM sien die uitslag; jy sien “Jy het 'n geheime gooi na die GM gestuur”.",
      superIntro:
        'Supergeheime gooie: niemand behalwe die GM weet dat hulle gebeur het nie. Roll20 se eie dobbelsteengooier het geen oortjie vir supergeheime gooie nie.',
      advantage: 'Voordeel',
      disadvantage: 'Nadeel',
      modifier: '+ wysiger',
      custom: 'Ander dobbelstene…',
      forSelected: 'Gooi vir die gekose token',
      shared: 'Spelers kan die Geheime dobbelsteenbak sien.',
      notShared:
        'Net die GM sien die dobbelsteenbakke. Skakel “Spelers kry die Geheime dobbelsteenbak” aan om die geheime een te deel.',
    },
    log: {
      title: 'Logboek van geheime gooie',
      subtitle: 'nuutste eerste, tot {count}',
      empty: 'Nog geen geheime gooie nie.',
      time: 'Tyd (UTC)',
      who: 'Wie',
      roll: 'Gooi',
      total: 'Totaal',
      dc: 'DC',
      outcome: 'Uitslag',
      revealed: 'Onthul',
      yes: 'ja',
    },
    trigger: {
      set: '{count} sneller(s) gestel.',
      cleared: '{count} sneller(s) verwyder.',
      reset: '{count} sneller(s) weer gereed.',
      none: 'Nog geen snellers nie.',
      howTo:
        "Kies 'n token ('n versteekte een op die GM-laag werk goed), dan: !eyesonly trigger set save dex --dc 13",
      fired: 'Sneller: **{area}**',
      noRoll: "**{name}** het 'n sneller laat afgaan, maar hul blad het geen gooi “{roll}” nie.",
      unnamed: 'naamlose sneller',
      spent: 'opgebruik',
      once_each: 'een keer per karakter',
      once_first: 'net die eerste karakter',
      once_always: 'elke keer',
      firedCount: '{count}× gegooi',
    },
    status: {
      version: 'Weergawe',
      support: 'Ondersteuning vir geheime gooie',
      pack: 'Stelsel',
      partyPack: 'Groepgooie van',
      triggers: 'Snellers',
      mods: 'Ander Mods gevind',
      noMods: 'geen',
    },
    journal: {
      rebuilt: 'Hulp-, Opdragpaneel-, Groep-, Logboek- en Dobbelsteenbak-uitdeelstukke herbou.',
    },
    values: {
      on: 'Aan',
      off: 'Af',
    },
    prompts: {
      dc: 'DC (leeg vir geen)',
      modifier: 'Ekstra wysiger',
      dice: 'Dobbelstene (byvoorbeeld 2d6+1)',
    },
    buttons: {
      menu: 'Kieslys',
      rollSelected: 'Gooi vir gekose',
      groupRoll: 'Groepgooi',
      party: 'Groep',
      deathSaves: 'Doodsreddings',
      deathSave: 'Geheime doodsredding',
      deathSaveSuper: 'Supergeheim',
      dice: 'Dobbelstene',
      diceSecret: 'Geheime dobbelstene',
      diceSuper: 'Supergeheime dobbelstene',
      trays: 'Bakke vir dobbelstene',
      log: 'Logboek',
      triggers: 'Snellers',
      triggerReset: 'Stel alle snellers terug',
      settings: 'Instellings',
      help: 'Hulp',
      status: 'Status',
      check: 'Toets',
      checkNow: 'Toets geheime gooie',
      legacy: 'Legacy-kliënt',
      works: 'Dit het gewerk',
      reveal: 'Onthul',
      revealShort: 'Onthul',
      revealAll: 'Onthul aan almal',
      revealAllPlayers: 'Onthul aan elke speler',
      reroll: 'Gooi weer',
      extraMod: '+ wysiger',
      back: 'Terug',
      all: 'Almal',
      none: 'Geen',
      playersPage: 'Spelers se bladsy',
      clearLog: 'Maak logboek skoon',
      reset: 'Stel terug',
      remove: 'Verwyder',
      hideReady: 'Versteek by laai',
    },
    errors: {
      internal: 'Iets het verkeerd geloop. Die API-konsole het die besonderhede.',
      gmOnly: 'Net die GM kan dit doen.',
      noTarget: 'Wie gooi?',
      noTargetHint: "Kies 'n token wat jy beheer, of maak die kieslys oop met !eyesonly.",
      rollUsage: "Sê watter gooi: 'n soort gooi en 'n gooi.",
      unknownRoll: 'Onbekende gooi: {roll}',
      unknownRollHint: 'Maak die kieslys oop met !eyesonly om die gooie vir hierdie blad te sien.',
      unknownGroup: 'Onbekende soort gooi: {group}',
      badDice: 'Daardie dobbelstene kan nie gegooi word nie: {dice}',
      badDiceHint: 'Gebruik dobbelstene soos 1d20+3, 2d20kh1, 4d6 of 3dF.',
      badSetting: 'Kan nie {key} op “{value}” stel nie.',
      badSettingHint: 'Maak die instellings oop met !eyesonly set.',
      badSupport: 'Gebruik: !eyesonly support yes, no of unknown.',
      rollGone: 'Daardie gooi word nie meer gehou nie.',
      cannotReroll: 'Daardie gooi kan nie weer gegooi word nie.',
      nobodyRolled: 'Niemand kon daardie gooi doen nie.',
      nobodyRolledHint: 'Merk groeplede in die Groep-uitdeelstuk (!eyesonly party).',
      noDeathSave: '{name} het geen doodsredding op hierdie blad nie.',
      triggerUsage: 'Kies die sneller-token(s) en sê watter gooi.',
      unknownCommand: 'Onbekende opdrag: {command}',
      groupDeath: 'Doodsreddings word vir die sterwendes gegooi: gebruik Doodsreddings.',
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal vir kieslyste, kaarte en uitdeelstukke.',
      },
      pack: {
        label: 'Spelstelsel',
        desc: 'Watter gooie die kieslyste aanbied. Outo kies volgens elke karakter se blad.',
        options: {
          auto: 'Outo (volgens blad)',
          generic: 'Algemene dobbelstene',
          dnd5e: 'D&D 5e (2014 en 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Verstekgooi',
        desc: 'Geheim of supergeheim, vir gooie wat dit nie sê nie.',
        options: { sr: 'Geheim', ssr: 'Supergeheim' },
      },
      playerSuperSecret: {
        label: 'Spelers mag supergeheim gooi',
        desc: "Af: spelers doen net geheime gooie, want 'n speler wat weet dat 'n gooi gebeur het, maak 'n supergeheime een nutteloos.",
      },
      askDc: {
        label: "Vra vir 'n DC",
        desc: 'Elke gooi, net groepgooie, of nooit. Net die GM word gevra.',
        options: { always: 'Elke gooi', group: 'Groepgooie', never: 'Nooit' },
      },
      askOptions: {
        label: 'Wys die opsiestap',
        desc: 'Voordeel, ekstra wysiger, geheim of supergeheim voor elke gooi. Af: gooi dadelik.',
      },
      revealEvery: {
        label: 'Onthul-knoppie op elke gooi',
        desc: "Voeg 'n GM-reël met Onthul by selfs as daar geen DC is nie (spelle waar Roll20 sy eie kaart wys).",
      },
      revealTo: {
        label: 'Onthul wys aan',
        desc: 'Die gooier en die karakter se spelers, of almal.',
        options: { roller: 'Die gooier', all: 'Almal' },
      },
      showDcOnReveal: {
        label: 'Wys die DC by onthulling',
        desc: "Sluit die DC en die uitslag in wanneer 'n gooi onthul word.",
      },
      groupRoll20Cards: {
        label: 'Groepgooie wys Roll20 se kaarte',
        desc: "Af: 'n groepgooi stuur een groepkaart in plaas van een Roll20-kaart per karakter.",
      },
      playerTray: {
        label: 'Spelers kry die Geheime dobbelsteenbak',
        desc: 'Plaas die Geheime dobbelsteenbak-uitdeelstuk in elke speler se joernaal.',
      },
      logSize: {
        label: 'Logboekgrootte',
        desc: 'Hoeveel gooie die Logboek van geheime gooie wys.',
      },
      deathSaveRecord: {
        label: 'Teken doodsreddings aan',
        desc: 'D&D 5e: merk die doodsreddingsblokkies op die blad, sodat DeathTracker of HealthColors hulle tel. Die sterwende speler kan die blokkies sien.',
        options: { sheet: 'Op die blad', off: 'Net die kaart' },
      },
      deathSavePrompt: {
        label: "Waarsku wanneer 'n spelerkarakter sterwend is",
        desc: "Met DeathTracker: fluister vir die GM 'n doodsredding-knoppie wanneer 'n spelerkarakter begin sterf.",
      },
      deathSaveTurn: {
        label: 'Waarsku aan die begin van hul beurt',
        desc: "Met DeathTracker: fluister vir die GM 'n doodsredding-knoppie wanneer 'n sterwende karakter se beurt aanbreek.",
      },
      triggerOnce: {
        label: 'Snellers gaan af',
        desc: 'Die verstek vir nuwe snellers.',
        options: {
          each: 'Een keer per karakter',
          first: 'Net die eerste karakter',
          always: 'Elke keer',
        },
      },
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: "Fluister vir die GM 'n kort kaart met Kieslys-, Hulp- en Instellings-knoppies elke keer as die API-sandbox begin.",
      },
    },
    help: {
      menu: 'Maak die kieslys oop.',
      roll: 'Gooi vir die gekose token(s) of jou karakter, bv. “roll skill stealth --dc 15 --ssr”.',
      ids: 'Gooi vir hierdie tokens of karakters in plaas van dié wat gekies is.',
      dice: 'Gooi gewone dobbelstene in die geheim, bv. “dice 2d6+1 --ssr”.',
      group: 'GM: gooi vir elke gemerkte groeplid; een groepkaart met geslaag of gedruip.',
      party: 'GM: maak die Groep-uitdeelstuk oop om te merk wie aan groepgooie deelneem.',
      deathsaves:
        'GM: geheime doodsreddings vir almal wat sterwend is (DeathTracker), of vir die gekose tokens.',
      reveal: "GM: wys 'n geheime gooi aan die gooier, of aan almal met “all”.",
      reroll: 'GM: gooi dit weer met dieselfde keuses.',
      log: 'GM: maak die Logboek van geheime gooie-uitdeelstuk oop (“clear” maak dit leeg).',
      tray: 'GM: bou die Geheime en Supergeheime dobbelsteenbak-uitdeelstukke.',
      triggerSet: "GM: maak die gekose token(s) 'n strikvalsneller.",
      trigger: 'GM: verwyder, lys of stel snellers terug.',
      check: 'GM: toets of hierdie spel Roll20 se eie geheime kaarte wys.',
      set: 'GM: wys of verander instellings.',
      status: 'GM: weergawe, ondersteuning vir geheime gooie en ander Mods wat gevind is.',
      journal: 'GM: herbou die uitdeelstukke.',
      help: 'Wys hierdie lys.',
    },
    deck: {
      subtitle: 'Opdragpaneel',
      rollsDesc: 'Geheime gooie vir die gekose tokens, die groep of die sterwendes.',
      diceTitle: 'Dobbelstene',
      diceDesc: 'Gewone dobbelstene, geheim of supergeheim, en die dobbelsteenbakke.',
      partyTitle: 'Groep en logboek',
      partyDesc: 'Wie aan groepgooie deelneem, en elke geheime gooi tot dusver.',
      triggersTitle: 'Snellers',
      triggersDesc: 'Strikvaltokens wat gooi vir wie ook al daarop trap.',
      toolsDesc: 'Instellings, die toets vir geheime gooie, status en hulp.',
      footer: 'Volledige instruksies is in die “{help}”-uitdeelstuk.',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Geheime en supergeheime gooie vir enige spel',
      footer: 'Knoppies vir elke opdrag is in die “{deck}”-uitdeelstuk.',
      overview: {
        heading: 'Oorsig',
        body: "GMEyesOnly maak Roll20 se geheime gooie (/sr) en supergeheime gooie (/ssr) maklik: kieslyste vir reddingsgooie, vermoëtoetse, vaardighede en doodsreddings lees die wysiger van die blad af, die GM sien of 'n gooi die DC haal, gooie kan later onthul word, en 'n logboek hou hulle almal by. Groepgooie, dobbelsteenbakke en strikvalsnellers is ingesluit. Dit werk met enige spel: D&D 5e (2014- en 2024-blaaie) en Pathfinder 2e het hul gooie ingebou, en gewone dobbelstene werk oral.",
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          'Tik !eyesonly (of maak die Opdragpaneel oop) en klik op “Toets”. Die toets wys of hierdie spel Roll20 se geheime kaarte het.',
          "Kies 'n token en klik op “Gooi vir gekose”: kies eers 'n soort gooi, dan die gooi en dan die opsies.",
          'Spelers tik !eyesonly om vir hul eie karakters te gooi.',
          "Vir 'n groepgooi maak jy “Groep” oop, merk wie deelneem en klik op 'n gooi.",
          "Klik op 'n kaart op “Onthul” wanneer die oomblik aanbreek.",
        ],
      },
      cards: {
        heading: 'Wat die GM sien',
        points: [
          "Elke gooi word as 'n regte /sr of /ssr gestuur; in spelle wat dit ondersteun, sien die GM dus Roll20 se eie geheime kaart.",
          "Wanneer daar iets is wat Roll20 se kaart nie kan wys nie ('n DC, geslaag of gedruip, 'n groepgooi, 'n doodsredding), volg 'n kort GM-reël met die uitslag en 'n Onthul-knoppie.",
          'In spelle op Roll20 se Legacy-kliënt wys geheime gooie glad nie, so GMEyesOnly stuur eerder sy eie kaart met die gooi. Totdat die toets gedoen is, stuur dit ook sy eie kaart, sodat niks verlore gaan nie.',
          "'n Speler wat 'n geheime gooi doen, sien “Jy het 'n geheime gooi na die GM gestuur”, soos in Roll20. 'n Supergeheime gooi wys die speler niks.",
          'Geheime gooie wat met die hand getik is, of met Roll20 se dobbelsteengooier of token-reaksies gedoen is, word ook aangeteken.',
        ],
      },
      players: {
        heading: 'Spelers',
        points: [
          'Spelers gooi vir karakters wat hulle beheer, vanaf !eyesonly of die Geheime dobbelsteenbak.',
          'Spelers gooi in die geheim; supergeheime gooie is net vir die GM, tensy “Spelers mag supergeheim gooi” aan is.',
          'Wysigers kom van die blad af, so spelers hoef nie eienskapname te ken nie.',
        ],
      },
      group: {
        heading: 'Groepgooie',
        points: [
          "Die Groep-uitdeelstuk lys elke spelerkarakter (deur 'n speler beheer, of 'n spelerkarakter op sy blad) met 'n merkblokkie. Klik op 'n naam om dit te merk of te ontmerk; “Almal”, “Geen” en “Spelers se bladsy” merk of ontmerk hulle almal tegelyk.",
          "Klik op 'n gooi in die Groep-uitdeelstuk, of op “Groepgooi” in die kieslys, om vir almal wat gemerk is te gooi. Een groepkaart wys elke totaal en of dit geslaag of gedruip het.",
          "Onthul met “Onthul aan elke speler”, met “Onthul aan almal”, of een ry op 'n slag. Met “Onthul aan elke speler” sien elke speler net sy eie gooi, en die GM kry een opsomming.",
          "As jy verskeie tokens kies en gooi, kry jy ook 'n groepkaart.",
          'Passiewe Waarneming en die ander passiewe waardes het geen dobbelstene nodig nie.',
        ],
      },
      deathSaves: {
        heading: 'Doodsreddings',
        points: [
          "D&D 5e-doodsreddings: 10 of meer slaag, 'n natuurlike 1 tel as twee mislukkings, 'n natuurlike 20 bring die karakter terug met 1 trefpunt. Drie suksesse: stabiel; drie mislukkings: dood.",
          'Met “Teken doodsreddings aan” aan, merk GMEyesOnly die blad se blokkies, en DeathTracker of HealthColors tel hulle soos gewoonlik. Die sterwende speler kan die blokkies op hul blad sien.',
          "Met DeathTracker geïnstalleer, kry die GM 'n doodsredding-knoppie wanneer 'n spelerkarakter begin sterf, en !eyesonly deathsaves gooi vir almal wat sterwend is.",
          'Pathfinder 2e: die hersteltoets gebruik DC 10 + die Sterwend-waarde; verander Sterwend daarna op die blad.',
        ],
      },
      trays: {
        heading: 'Dobbelsteenbakke',
        points: [
          'Die Supergeheime dobbelsteenbak (net die GM) en die Geheime dobbelsteenbak is uitgelê soos Roll20 se dobbelsteengooier: een klik gooi 1 tot 6 van enige dobbelsteen.',
          'Roll20 se dobbelsteengooier het geen oortjie vir supergeheime gooie nie; die Supergeheime dobbelsteenbak vul daardie gaping.',
          'Die Geheime dobbelsteenbak bereik spelers net wanneer “Spelers kry die Geheime dobbelsteenbak” aan is.',
          'Die knoppies onder die rooster maak die gooi-kieslys vir die gekose token oop.',
        ],
      },
      triggers: {
        heading: 'Strikvalsnellers',
        points: [
          "Kies 'n token ('n versteekte token op die GM-laag werk goed) en voer !eyesonly trigger set save dex --dc 13 uit.",
          "Wanneer 'n spelerkarakter se token daarbinne stilhou, gooi GMEyesOnly supergeheim vir hulle en fluister die uitslag vir die GM.",
          "--once each: elke karakter gooi een keer; --once first: net die eerste karakter; --once always: elke keer as 'n token binnekom.",
          "--radius 2 gebruik 'n sirkel van 2 roostervierkante om die sneller in plaas van sy eie grootte.",
          'Bewegings wat met TokenMod gemaak is, word ook raakgesien.',
        ],
      },
      systems: {
        heading: 'Spelstelsels',
        points: [
          'D&D 5e, 2014- en 2024-blaaie: reddingsgooie, vermoëtoetse, al 18 vaardighede, passiewe Waarneming, Ondersoek en Insig, doodsreddings, inisiatief en konsentrasie, met voordeel en nadeel.',
          'Pathfinder 2e (Roll20-blad): reddingsgooie, Waarneming, vaardighede en elke Kennis-vaardigheid, plat toetse en hersteltoetse, met vier grade van sukses.',
          "Algemeen: d20 + wysiger, d100 onder 'n teiken, 2d6, 3d6 en X uit 6, vir enige spel sonder bladondersteuning.",
          'Outo kies volgens elke karakter se blad; die Spelstelsel-instelling bepaal een vir die hele spel.',
        ],
      },
      handouts: {
        heading: 'Uitdeelstukke',
        colName: 'Uitdeelstuk',
        colDesc: 'Waarvoor dit is',
        party: 'Net die GM: merkblokkies vir groepgooie, en die groepgooi-knoppies.',
        superTray: 'Net die GM: dobbelsteenrooster vir supergeheime gooie.',
        tray: 'Dobbelsteenrooster vir geheime gooie; in spelers se joernale wanneer die GM dit toelaat.',
        log: 'Net die GM: die nuutste geheime gooie, met Onthul-knoppies.',
        deck: 'Net die GM: knoppies vir elke opdrag.',
      },
      mods: {
        heading: 'Werk saam met ander Mods',
        points: [
          'DeathTracker: doodsredding-knoppies vir die sterwendes, en doodsreddings op die blad word dadelik getel.',
          'HealthColors: doodsreddings wat op die blad geskryf is, word soos gewoonlik getel.',
          'TokenMod: snellertokens sien bewegings wat met TokenMod gemaak is.',
          'Ander Mods kan in die geheim gooi via GMEyesOnly.roll() en elke gooi hoor met GMEyesOnly.onRoll(); sien die README.',
        ],
      },
      commands: {
        heading: 'Opdragte',
        intro:
          'Elke opdrag begin met !eyesonly. Vlae: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        intro: 'Verander instellings met !eyesonly set, of met die Instellings-knoppie.',
        colKey: 'Sleutel',
        colName: 'Instelling',
        colDesc: 'Wat dit doen',
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          'Geen Roll20-geheime kaart wys nie: die spel is dalk op die Legacy-kliënt. Doen die toets (!eyesonly check); GMEyesOnly stuur dan sy eie kaarte.',
          "'n Wysiger wys +0: die blad het nie daardie waarde nie. Die kaart sê “Nie op die blad gevind nie”.",
          'D&D 2024-blaaie het die sandbox nodig wat getSheetItem ondersteun (API-bediener v1.5 of Experimental).',
          "Roll20 speel dalk steeds sy kletsklank wanneer 'n supergeheime gooi aankom.",
        ],
      },
      languages: {
        heading: 'Tale',
        body: 'Kies die taal met !eyesonly set language <kode>.',
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Naam in eie taal',
        switch: "Klik op 'n kode om na daardie taal oor te skakel.",
      },
      credits: {
        heading: 'Erkennings',
        maintainer: 'Geskryf deur',
        thanks: 'Dankie aan Hellion vir die idee.',
      },
    },
  };

  const TRANSLATION$m = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Tirada secreta',
      secretRoll: 'Tirada secreta',
      superSecretRoll: 'Tirada supersecreta',
      revealed: 'Tirada secreta revelada',
      group: 'Tirada de grup: {roll}',
      groupRevealed: 'Tirada de grup revelada: {roll}',
      check: 'Comprovació de tirades secretes',
      deathSave: 'Salvació contra la mort',
      trigger: 'Activador',
      triggers: 'Activadors',
      settings: 'Configuració de GMEyesOnly',
      status: 'Estat de GMEyesOnly',
      help: 'Ordres de GMEyesOnly',
      party: 'Grup',
      log: 'Registre de tirades secretes',
      trays: 'Safates de daus',
      journal: 'Documents',
    },
    welcome: {
      body: '**GMEyesOnly {version}** està a punt. Obre el menú per fer tirades secretes, o fes la comprovació per saber si aquesta partida mostra les targetes de tirada secreta del mateix Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** està a punt.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Configuració.",
    },
    menu: {
      rolls: 'Tirades secretes',
      tools: 'Eines',
      pickCharacter: 'Qui tira?',
      noCharacters:
        'No controles cap personatge. Selecciona una fitxa que controlis, o demana-ho al DJ.',
      rollingFor: 'Tirant per **{who}**.',
      optionsFor: '**{roll}** per **{who}**.',
      theParty: 'el grup',
      pack: 'Tirades de: {pack}',
    },
    groups: {
      save: 'Salvacions',
      ability: 'Proves de característica',
      skill: 'Habilitats',
      passive: 'Passives',
      other: 'Contra la mort i altres',
      check: 'Daus',
      flat: 'Proves planes',
    },
    rollLabels: {
      save: 'Salvació de {name}',
      ability: 'Prova de {name}',
      lore: 'Saber: {name}',
    },
    rollNames: {
      str: 'Força',
      dex: 'Destresa',
      con: 'Constitució',
      int: 'Intel·ligència',
      wis: 'Saviesa',
      cha: 'Carisma',
      acrobatics: 'Acrobàcies',
      animal_handling: 'Tracte amb animals',
      arcana: 'Arcans',
      athletics: 'Atletisme',
      deception: 'Engany',
      history: 'Història',
      insight: 'Perspicàcia',
      intimidation: 'Intimidació',
      investigation: 'Investigació',
      medicine: 'Medicina',
      nature: 'Natura',
      perception: 'Percepció',
      performance: 'Interpretació',
      persuasion: 'Persuasió',
      religion: 'Religió',
      sleight_of_hand: 'Joc de mans',
      stealth: 'Sigil',
      survival: 'Supervivència',
      crafting: 'Artesania',
      diplomacy: 'Diplomàcia',
      occultism: 'Ocultisme',
      society: 'Societat',
      thievery: 'Lladronici',
      fortitude: 'Fortalesa',
      reflex: 'Reflexos',
      will: 'Voluntat',
      passive_perception: 'Percepció passiva',
      passive_investigation: 'Investigació passiva',
      passive_insight: 'Perspicàcia passiva',
      death: 'Salvació contra la mort',
      initiative: 'Iniciativa',
      concentration: 'Concentració',
      flat_concealed: 'Prova plana (ocult, CD 5)',
      flat_hidden: 'Prova plana (amagat, CD 11)',
      flat_persistent: 'Prova plana (dany persistent, CD 15)',
      flat_custom: 'Prova plana',
      recovery: 'Prova de recuperació',
      check_d20: 'd20 + modificador',
      check_d100: "d100 per sota de l'objectiu",
      check_2d6: '2d6 + modificador',
      check_3d6: "3d6 per sota de l'objectiu",
      check_xin6: 'X de 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Avantatge',
      dis: 'Desavantatge',
    },
    modes: {
      sr: 'Secreta',
      ssr: 'Supersecreta',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Èxit crític',
      success: 'Èxit',
      failure: 'Fracàs',
      critFailure: 'Fracàs crític',
      revive: '20 natural: torna a estar dempeus',
      twoFailures: '1 natural: dos fracassos',
    },
    flags: {
      nat20: '20 natural',
      nat1: '1 natural',
    },
    card: {
      character: 'Personatge',
      roll: 'Tirada',
      dice: 'Daus',
      modifier: 'Modificador',
      total: 'Total',
      dc: 'CD',
      dcValue: 'CD {dc}',
      passive: 'Passiva',
      noDice: 'Sense daus: el valor del full de personatge',
      noResult: 'Roll20 no ha retornat cap resultat. Torna-ho a provar, o revisa els daus.',
      notOnSheet: 'No trobat al full de personatge: tirat amb +0.',
      supportUnknown:
        'Aquesta targeta és aquí perquè la targeta secreta del mateix Roll20 pot no aparèixer en aquesta partida.',
      revealedTo: 'Mostrada a {count} jugador(s).',
      revealedNobody: 'Cap jugador controla aquest personatge, així que només el DJ la va veure.',
    },
    player: {
      sent: 'Has enviat una tirada secreta al DJ',
    },
    group: {
      passes: '{passes} de {total} han superat la prova.',
      skipped: 'No hi ha aquesta tirada per a: {names}',
      revealedTo: 'Mostrada als jugadors de: {names}',
      revealedNobody: 'Cap jugador controla: {names}',
    },
    death: {
      prompt: "**{name}** s'està morint.",
      count: 'Salvacions contra la mort: **{s}** èxits, **{f}** fracassos.',
      stable: '**{name}** està estable.',
      dead: '**{name}** ha mort.',
      revive: '**{name}** ha tret un 20 natural i recupera 1 punt de vida.',
      written: 'Escrit al full de personatge.',
      notWritten: 'No escrit al full de personatge (opció «Anota les salvacions contra la mort»).',
      nobody: "Ningú s'està morint. Selecciona fitxes per tirar-los salvacions contra la mort.",
      recovered: "**{name}** ja no s'està morint (Moribund {from} → 0).",
      dyingNow: '**{name}**: Moribund {from} → {to}.',
      recoveryManual: 'Canvia el valor de Moribund al full de personatge.',
    },
    check: {
      intro:
        'Fes clic al botó de sota. Envia una petita tirada secreta **des del teu propi navegador**, que mostra si aquesta partida té les tirades secretes de Roll20.',
      legacyHint:
        'Si Roll20 diu **Unrecognized command**, aquesta partida és al client Legacy: fes clic a **Client Legacy**. Llavors GMEyesOnly sempre envia la seva pròpia targeta.',
      works:
        'Les tirades secretes funcionen en aquesta partida. GMEyesOnly ara deixa les targetes a Roll20 i només hi afegeix CD, resultat i Revela quan hi ha alguna cosa a afegir.',
      learned:
        'Una tirada secreta escrita en aquesta partida ha arribat a GMEyesOnly, així que les targetes secretes del mateix Roll20 es mostren aquí. GMEyesOnly deixarà de repetir-les.',
      recorded: 'Compatibilitat amb tirades secretes: **{status}**.',
      status: 'Compatibilitat amb tirades secretes: **{status}**.',
    },
    support: {
      unknown: 'encara no comprovat',
      yes: 'Roll20 mostra targetes secretes',
      no: 'Client Legacy: GMEyesOnly mostra les seves pròpies targetes',
      since: '{status} (des de {date})',
    },
    party: {
      title: 'Grup',
      intro:
        'Marca qui participa en les tirades de grup i tria una tirada de sota. Cada tirada demana una CD (deixa-la buida per no posar-ne cap).',
      none: 'Encara no hi ha personatges jugadors: un personatge compta quan un jugador el controla o el seu full de personatge el marca com a personatge jugador.',
      mode: 'Les tirades de grup són',
      packNote: 'Tirades de: {pack}',
      open: 'La llista del grup i els botons de tirada de grup són al document:',
    },
    tray: {
      title: 'Safata de daus secreta',
      superTitle: 'Safata de daus supersecreta',
      intro:
        'Fes clic per tirar en secret: el DJ veu el resultat; tu veus «Has enviat una tirada secreta al DJ».',
      superIntro:
        'Tirades supersecretes: ningú excepte el DJ sap que han passat. El llançador de daus del mateix Roll20 no té la pestanya Super-Secret.',
      advantage: 'Avantatge',
      disadvantage: 'Desavantatge',
      modifier: '+ modificador',
      custom: 'Altres daus…',
      forSelected: 'Tira per la fitxa seleccionada',
      shared: 'Els jugadors poden veure la Safata de daus secreta.',
      notShared:
        'Només el DJ veu les safates. Activa «Els jugadors reben la Safata de daus secreta» per compartir la secreta.',
    },
    log: {
      title: 'Registre de tirades secretes',
      subtitle: 'les més noves primer, fins a {count}',
      empty: 'Encara no hi ha tirades secretes.',
      time: 'Hora (UTC)',
      who: 'Qui',
      roll: 'Tirada',
      total: 'Total',
      dc: 'CD',
      outcome: 'Resultat',
      revealed: 'Revelada',
      yes: 'sí',
    },
    trigger: {
      set: '{count} activador(s) definit(s).',
      cleared: '{count} activador(s) eliminat(s).',
      reset: '{count} activador(s) a punt de nou.',
      none: 'Encara no hi ha activadors.',
      howTo:
        "Selecciona una fitxa (una d'amagada a la capa del DJ funciona bé) i després: !eyesonly trigger set save dex --dc 13",
      fired: 'Activador: **{area}**',
      noRoll:
        '**{name}** ha disparat un activador, però el seu full de personatge no té la tirada «{roll}».',
      unnamed: 'activador sense nom',
      spent: 'gastat',
      once_each: 'un cop per personatge',
      once_first: 'només el primer personatge',
      once_always: 'cada vegada',
      firedCount: 'ha tirat {count}×',
    },
    status: {
      version: 'Versió',
      support: 'Compatibilitat amb tirades secretes',
      pack: 'Sistema',
      partyPack: 'Tirades de grup segons',
      triggers: 'Activadors',
      mods: 'Altres Mods trobats',
      noMods: 'cap',
    },
    journal: {
      rebuilt: "Documents d'Ajuda, Tauler d'ordres, Grup, Registre i Safata de daus refets.",
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
    },
    prompts: {
      dc: 'CD (buida per a cap)',
      modifier: 'Modificador extra',
      dice: 'Daus (per exemple 2d6+1)',
    },
    buttons: {
      menu: 'Menú',
      rollSelected: 'Tira pels seleccionats',
      groupRoll: 'Tirada de grup',
      party: 'Grup',
      deathSaves: 'Salvacions contra la mort',
      deathSave: 'Salvació contra la mort secreta',
      deathSaveSuper: 'Supersecreta',
      dice: 'Daus',
      diceSecret: 'Daus secrets',
      diceSuper: 'Daus supersecrets',
      trays: 'Safates de daus',
      log: 'Registre',
      triggers: 'Activadors',
      triggerReset: 'Reinicia tots els activadors',
      settings: 'Configuració',
      help: 'Ajuda',
      status: 'Estat',
      check: 'Comprova',
      checkNow: 'Comprova les tirades secretes',
      legacy: 'Client Legacy',
      works: 'Ha funcionat',
      reveal: 'Revela',
      revealShort: 'Revela',
      revealAll: 'Revela a tothom',
      revealAllPlayers: 'Revela a cada jugador',
      reroll: 'Torna a tirar',
      extraMod: '+ modificador',
      back: 'Enrere',
      all: 'Tots',
      none: 'Cap',
      playersPage: 'Pàgina dels jugadors',
      clearLog: 'Buida el registre',
      reset: 'Reinicia',
      remove: 'Elimina',
      hideReady: 'Amaga en carregar',
    },
    errors: {
      internal: "Alguna cosa ha anat malament. La consola de l'API té els detalls.",
      gmOnly: 'Només el DJ pot fer això.',
      noTarget: 'Qui tira?',
      noTargetHint: 'Selecciona una fitxa que controlis, o obre el menú amb !eyesonly.',
      rollUsage: 'Digues quina tirada: un grup i una tirada.',
      unknownRoll: 'Tirada desconeguda: {roll}',
      unknownRollHint:
        "Obre el menú amb !eyesonly per veure les tirades d'aquest full de personatge.",
      unknownGroup: 'Tipus de tirada desconegut: {group}',
      badDice: 'Aquests daus no es poden tirar: {dice}',
      badDiceHint: 'Fes servir daus com 1d20+3, 2d20kh1, 4d6 o 3dF.',
      badSetting: 'No es pot posar {key} a «{value}».',
      badSettingHint: 'Obre la configuració amb !eyesonly set.',
      badSupport: 'Fes servir: !eyesonly support yes, no o unknown.',
      rollGone: 'Aquesta tirada ja no es conserva.',
      cannotReroll: 'Aquesta tirada no es pot tornar a fer.',
      nobodyRolled: 'Ningú no ha pogut fer aquesta tirada.',
      nobodyRolledHint: 'Marca membres del grup al document Grup (!eyesonly party).',
      noDeathSave: '{name} no té salvació contra la mort en aquest full de personatge.',
      triggerUsage: "Selecciona la fitxa o les fitxes d'activador i digues quina tirada.",
      unknownCommand: 'Ordre desconeguda: {command}',
      groupDeath:
        'Les salvacions contra la mort es tiren per als moribunds: fes servir Salvacions contra la mort.',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dels menús, targetes i documents.',
      },
      pack: {
        label: 'Sistema de joc',
        desc: 'Quines tirades ofereixen els menús. Automàtic tria segons el full de cada personatge.',
        options: {
          auto: 'Automàtic (segons el full)',
          generic: 'Daus genèrics',
          dnd5e: 'D&D 5e (2014 i 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Tirada per defecte',
        desc: 'Secreta o supersecreta, per a les tirades que no ho diuen.',
        options: { sr: 'Secreta', ssr: 'Supersecreta' },
      },
      playerSuperSecret: {
        label: 'Els jugadors poden tirar en supersecret',
        desc: 'Desactivat: els jugadors només fan tirades secretes, ja que un jugador que sap que hi ha hagut una tirada anul·la una de supersecreta.',
      },
      askDc: {
        label: 'Demana una CD',
        desc: 'A cada tirada, només a les tirades de grup, o mai. Només es pregunta al DJ.',
        options: { always: 'Cada tirada', group: 'Tirades de grup', never: 'Mai' },
      },
      askOptions: {
        label: "Mostra el pas d'opcions",
        desc: 'Avantatge, modificador extra, secreta o supersecreta abans de cada tirada. Desactivat: tira de seguida.',
      },
      revealEvery: {
        label: 'Botó Revela a cada tirada',
        desc: 'Afegeix una línia per al DJ amb Revela fins i tot sense CD (partides on Roll20 mostra la seva pròpia targeta).',
      },
      revealTo: {
        label: 'Revela a',
        desc: 'Qui ha tirat i els jugadors del personatge, o tothom.',
        options: { roller: 'Qui ha tirat', all: 'Tothom' },
      },
      showDcOnReveal: {
        label: 'Mostra la CD en revelar',
        desc: 'Inclou la CD i el resultat quan es revela una tirada.',
      },
      groupRoll20Cards: {
        label: 'Les tirades de grup mostren targetes de Roll20',
        desc: "Desactivat: una tirada de grup envia una targeta de grup en lloc d'una targeta de Roll20 per personatge.",
      },
      playerTray: {
        label: 'Els jugadors reben la Safata de daus secreta',
        desc: 'Posa el document Safata de daus secreta al diari de cada jugador.',
      },
      logSize: {
        label: 'Mida del registre',
        desc: 'Quantes tirades mostra el Registre de tirades secretes.',
      },
      deathSaveRecord: {
        label: 'Anota les salvacions contra la mort',
        desc: 'D&D 5e: marca les caselles de salvació contra la mort al full de personatge, perquè DeathTracker o HealthColors les comptin. El jugador moribund pot veure les caselles.',
        options: { sheet: 'Al full', off: 'Només la targeta' },
      },
      deathSavePrompt: {
        label: "Avisa quan un PJ s'està morint",
        desc: 'Amb DeathTracker: xiuxiueja al DJ un botó de salvació contra la mort quan un personatge jugador comença a morir-se.',
      },
      deathSaveTurn: {
        label: "Avisa a l'inici del seu torn",
        desc: "Amb DeathTracker: xiuxiueja al DJ un botó de salvació contra la mort quan arriba el torn d'un personatge moribund.",
      },
      triggerOnce: {
        label: 'Els activadors tiren',
        desc: 'El valor per defecte per als activadors nous.',
        options: {
          each: 'Un cop per personatge',
          first: 'Només el primer personatge',
          always: 'Cada vegada',
        },
      },
      showReadyMessage: {
        label: 'Mostra el missatge «a punt» en carregar',
        desc: "Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s'inicia el sandbox de l'API.",
      },
    },
    help: {
      menu: 'Obre el menú.',
      roll: 'Tira per la fitxa o les fitxes seleccionades o pel teu personatge, p. ex. «roll skill stealth --dc 15 --ssr».',
      ids: 'Tira per aquestes fitxes o personatges en lloc dels seleccionats.',
      dice: 'Tira daus simples en secret, p. ex. «dice 2d6+1 --ssr».',
      group: 'DJ: tira per cada membre del grup marcat; una targeta de grup amb èxit o fracàs.',
      party: 'DJ: obre el document Grup per marcar qui participa en les tirades de grup.',
      deathsaves:
        'DJ: salvacions contra la mort secretes per a tots els moribunds (DeathTracker), o per a les fitxes seleccionades.',
      reveal: "DJ: mostra una tirada secreta a qui l'ha feta, o a tothom amb «all».",
      reroll: 'DJ: torna-la a tirar amb les mateixes opcions.',
      log: 'DJ: obre el document Registre de tirades secretes («clear» el buida).',
      tray: 'DJ: crea els documents Safata de daus secreta i supersecreta.',
      triggerSet: 'DJ: converteix la fitxa o les fitxes seleccionades en un activador de trampa.',
      trigger: 'DJ: elimina, llista o reinicia activadors.',
      check: 'DJ: comprova si aquesta partida mostra les targetes secretes del mateix Roll20.',
      set: 'DJ: mostra o canvia la configuració.',
      status: 'DJ: versió, compatibilitat amb tirades secretes i altres Mods trobats.',
      journal: 'DJ: refà els documents.',
      help: 'Mostra aquesta llista.',
    },
    deck: {
      subtitle: "Tauler d'ordres",
      rollsDesc: 'Tirades secretes per a les fitxes seleccionades, el grup o els moribunds.',
      diceTitle: 'Daus',
      diceDesc: 'Daus simples, secrets o supersecrets, i les safates de daus.',
      partyTitle: 'Grup i registre',
      partyDesc: 'Qui participa en les tirades de grup, i totes les tirades secretes fins ara.',
      triggersTitle: 'Activadors',
      triggersDesc: 'Fitxes de trampa que tiren per qui les trepitja.',
      toolsDesc: 'Configuració, la comprovació de tirades secretes, estat i ajuda.',
      footer: 'Les instruccions completes són al document «{help}».',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Tirades secretes i supersecretes per a qualsevol joc',
      footer: 'Els botons de cada ordre són al document «{deck}».',
      overview: {
        heading: 'Visió general',
        body: "GMEyesOnly facilita les tirades secretes (/sr) i supersecretes (/ssr) de Roll20: menús per a salvacions, proves de característica, habilitats i salvacions contra la mort llegeixen el modificador del full de personatge, el DJ veu l'èxit o el fracàs contra una CD, les tirades es poden revelar més tard i un registre les guarda totes. Inclou tirades de grup, safates de daus i activadors de trampa. Funciona amb qualsevol joc: D&D 5e (fulls de personatge de 2014 i 2024) i Pathfinder 2e tenen les seves tirades incorporades, i els daus simples funcionen a tot arreu.",
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          "Escriu !eyesonly (o obre el Tauler d'ordres) i fes clic a Comprova. La comprovació mostra si aquesta partida té les targetes de tirada secreta de Roll20.",
          'Selecciona una fitxa i fes clic a Tira pels seleccionats: tria un tipus de tirada, després la tirada i després les opcions.',
          'Els jugadors escriuen !eyesonly per tirar pels seus propis personatges.',
          'Per a una tirada de grup, obre Grup, marca qui hi participa i fes clic a una tirada.',
          'Fes clic a Revela en una targeta quan arribi el moment.',
        ],
      },
      cards: {
        heading: 'Què veu el DJ',
        points: [
          "Cada tirada s'envia com un /sr o /ssr de veritat, així que en les partides que els tenen el DJ veu la targeta secreta del mateix Roll20.",
          'Quan hi ha alguna cosa que la targeta de Roll20 no pot mostrar (una CD, èxit o fracàs, una tirada de grup, una salvació contra la mort), la segueix una línia curta per al DJ amb el resultat i un botó Revela.',
          "En les partides al client Legacy de Roll20, les tirades secretes no es mostren gens, així que GMEyesOnly envia la seva pròpia targeta amb la tirada. Fins que no s'ha fet la comprovació, també envia la seva pròpia targeta, perquè no es perdi res.",
          'Un jugador que fa una tirada secreta veu «Has enviat una tirada secreta al DJ», com a Roll20. Una tirada supersecreta no mostra res al jugador.',
          'Les tirades secretes escrites a mà, o fetes amb el llançador de daus de Roll20 o les Reaccions de les fitxes, també queden registrades.',
        ],
      },
      players: {
        heading: 'Jugadors',
        points: [
          'Els jugadors tiren pels personatges que controlen, des de !eyesonly o la Safata de daus secreta.',
          'Els jugadors fan tirades secretes; les supersecretes són per al DJ tret que «Els jugadors poden tirar en supersecret» estigui activat.',
          'Els modificadors surten del full de personatge, així que els jugadors no necessiten saber els noms dels atributs.',
        ],
      },
      group: {
        heading: 'Tirades de grup',
        points: [
          'El document Grup llista cada personatge jugador (controlat per un jugador, o personatge jugador segons el seu full de personatge) amb una casella. Fes clic a un nom per marcar-lo o desmarcar-lo; Tots, Cap i Pàgina dels jugadors els posen tots alhora.',
          "Fes clic a una tirada al document Grup, o a Tirada de grup al menú, per tirar per tots els marcats. Una targeta de grup mostra cada total i l'èxit o el fracàs.",
          'Revela a cada jugador, Revela a tothom, o revela una fila cada vegada. Amb Revela a cada jugador, cada jugador només veu la seva tirada i el DJ rep un sol resum.',
          'Seleccionar diverses fitxes i tirar també crea una targeta de grup.',
          'La Percepció passiva i els altres valors passius no necessiten daus.',
        ],
      },
      deathSaves: {
        heading: 'Salvacions contra la mort',
        points: [
          'Salvacions contra la mort de D&D 5e: 10 o més és un èxit, un 1 natural compta com dos fracassos, un 20 natural torna el personatge amb 1 punt de vida. Tres èxits: estable; tres fracassos: mort.',
          'Amb «Anota les salvacions contra la mort» activat, GMEyesOnly marca les caselles del full de personatge, i DeathTracker o HealthColors les compten com sempre. El jugador moribund pot veure les caselles al seu full de personatge.',
          'Amb DeathTracker instal·lat, el DJ rep un botó de salvació contra la mort quan un personatge jugador comença a morir-se, i !eyesonly deathsaves tira per tots els moribunds.',
          'Pathfinder 2e: la prova de recuperació fa servir CD 10 + el valor de Moribund; després canvia Moribund al full de personatge.',
        ],
      },
      trays: {
        heading: 'Safates de daus',
        points: [
          "La Safata de daus supersecreta (només el DJ) i la Safata de daus secreta estan disposades com el llançador de daus de Roll20: un clic tira d'1 a 6 daus de qualsevol mena.",
          'El llançador de daus de Roll20 no té la pestanya Super-Secret; la Safata de daus supersecreta omple aquest buit.',
          'La Safata de daus secreta només arriba als jugadors quan «Els jugadors reben la Safata de daus secreta» està activat.',
          'Els botons de sota la graella obren el menú de tirades per a la fitxa seleccionada.',
        ],
      },
      triggers: {
        heading: 'Activadors de trampa',
        points: [
          'Selecciona una fitxa (una fitxa amagada a la capa del DJ funciona bé) i executa !eyesonly trigger set save dex --dc 13.',
          "Quan la fitxa d'un personatge jugador s'atura a dins, GMEyesOnly tira de manera supersecreta per ell i xiuxiueja el resultat al DJ.",
          '--once each: cada personatge tira un cop; --once first: només el primer personatge; --once always: cada vegada que entra una fitxa.',
          "--radius 2 fa servir un cercle de 2 caselles de la graella al voltant de l'activador en lloc de la seva pròpia mida.",
          'També es detecten els moviments fets amb TokenMod.',
        ],
      },
      systems: {
        heading: 'Sistemes de joc',
        points: [
          'D&D 5e, fulls de personatge de 2014 i 2024: salvacions, proves de característica, les 18 habilitats, Percepció, Investigació i Perspicàcia passives, salvacions contra la mort, iniciativa i concentració, amb avantatge i desavantatge.',
          "Pathfinder 2e (full de personatge de Roll20): salvacions, Percepció, habilitats i tots els Sabers, proves planes i proves de recuperació, amb quatre graus d'èxit.",
          "Genèric: d20 + modificador, d100 per sota d'un objectiu, 2d6, 3d6 i X de 6, per a qualsevol joc sense full de personatge compatible.",
          "Automàtic tria segons el full de cada personatge; l'opció Sistema de joc en fixa un per a tota la partida.",
        ],
      },
      handouts: {
        heading: 'Documents',
        colName: 'Document',
        colDesc: 'Per a què serveix',
        party: 'Només el DJ: caselles per a les tirades de grup, i els botons de tirada de grup.',
        superTray: 'Només el DJ: graella de daus per a tirades supersecretes.',
        tray: 'Graella de daus per a tirades secretes; als diaris dels jugadors quan el DJ ho permet.',
        log: 'Només el DJ: les tirades secretes més noves, amb botons Revela.',
        deck: 'Només el DJ: botons per a cada ordre.',
      },
      mods: {
        heading: 'Treballar amb altres Mods',
        points: [
          'DeathTracker: botons de salvació contra la mort per als moribunds, i les salvacions contra la mort al full de personatge es compten de seguida.',
          'HealthColors: les salvacions contra la mort escrites al full de personatge es compten com sempre.',
          'TokenMod: les fitxes activadores detecten els moviments fets amb TokenMod.',
          'Altres Mods poden tirar en secret mitjançant GMEyesOnly.roll() i escoltar cada tirada amb GMEyesOnly.onRoll(); consulta el README.',
        ],
      },
      commands: {
        heading: 'Ordres',
        intro:
          'Totes les ordres comencen per !eyesonly. Opcions: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        intro: 'Canvia la configuració amb !eyesonly set, o des del botó Configuració.',
        colKey: 'Clau',
        colName: 'Opció',
        colDesc: 'Què fa',
      },
      troubleshooting: {
        heading: 'Resolució de problemes',
        points: [
          'No es mostra cap targeta secreta de Roll20: potser la partida és al client Legacy. Fes la comprovació (!eyesonly check); llavors GMEyesOnly envia les seves pròpies targetes.',
          'Un modificador surt com a +0: el full de personatge no té aquest valor. La targeta diu «No trobat al full de personatge».',
          "Els fulls de personatge de D&D 2024 necessiten el sandbox que admet getSheetItem (servidor de l'API v1.5 o Experimental).",
          'Pot ser que Roll20 encara faci sonar el so del xat quan arriba una tirada supersecreta.',
        ],
      },
      languages: {
        heading: 'Idiomes',
        body: "Tria l'idioma amb !eyesonly set language <codi>.",
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
        switch: 'Fes clic en un codi per canviar a aquella llengua.',
      },
      credits: {
        heading: 'Crèdits',
        maintainer: 'Escrit per',
        thanks: 'Gràcies a Hellion per la idea.',
      },
    },
  };

  const TRANSLATION$l = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: '秘密擲骰',
      secretRoll: '秘密擲骰',
      superSecretRoll: '超秘密擲骰',
      revealed: '秘密擲骰已公開',
      group: '團體擲骰：{roll}',
      groupRevealed: '團體擲骰已公開：{roll}',
      check: '秘密擲骰檢查',
      deathSave: '死亡豁免',
      trigger: '觸發點',
      triggers: '觸發點',
      settings: 'GMEyesOnly 設定',
      status: 'GMEyesOnly 狀態',
      help: 'GMEyesOnly 指令',
      party: '隊伍',
      log: '秘密擲骰紀錄',
      trays: '骰盤',
      journal: '講義',
    },
    welcome: {
      body: '**GMEyesOnly {version}** 已就緒。打開選單來進行秘密擲骰，或執行檢查，看看這個遊戲是否會顯示 Roll20 自己的秘密擲骰卡。',
    },
    ready: {
      body: '**GMEyesOnly {version}** 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    menu: {
      rolls: '秘密擲骰',
      tools: '工具',
      pickCharacter: '誰要擲骰？',
      noCharacters: '你沒有控制任何角色。請選取你控制的指示物，或詢問 GM。',
      rollingFor: '為 **{who}** 擲骰。',
      optionsFor: '**{who}** 的 **{roll}**。',
      theParty: '隊伍',
      pack: '擲骰來源：{pack}',
    },
    groups: {
      save: '豁免',
      ability: '屬性檢定',
      skill: '技能',
      passive: '被動',
      other: '死亡豁免與其他',
      check: '骰子',
      flat: '平骰檢定',
    },
    rollLabels: {
      save: '{name}豁免',
      ability: '{name}檢定',
      lore: '學識：{name}',
    },
    rollNames: {
      str: '力量',
      dex: '敏捷',
      con: '體質',
      int: '智力',
      wis: '感知',
      cha: '魅力',
      acrobatics: '特技',
      animal_handling: '馴養動物',
      arcana: '奧秘',
      athletics: '運動',
      deception: '欺瞞',
      history: '歷史',
      insight: '洞悉',
      intimidation: '威嚇',
      investigation: '調查',
      medicine: '醫療',
      nature: '自然',
      perception: '察覺',
      performance: '表演',
      persuasion: '說服',
      religion: '宗教',
      sleight_of_hand: '巧手',
      stealth: '隱匿',
      survival: '求生',
      crafting: '工藝',
      diplomacy: '外交',
      occultism: '神秘學',
      society: '社會',
      thievery: '盜術',
      fortitude: '強韌',
      reflex: '反射',
      will: '意志',
      passive_perception: '被動察覺',
      passive_investigation: '被動調查',
      passive_insight: '被動洞悉',
      death: '死亡豁免',
      initiative: '先攻',
      concentration: '專注',
      flat_concealed: '平骰檢定（隱蔽，DC 5）',
      flat_hidden: '平骰檢定（隱藏，DC 11）',
      flat_persistent: '平骰檢定（持續傷害，DC 15）',
      flat_custom: '平骰檢定',
      recovery: '恢復檢定',
      check_d20: 'd20 + 調整值',
      check_d100: 'd100 低於目標',
      check_2d6: '2d6 + 調整值',
      check_3d6: '3d6 低於目標',
      check_xin6: '6 中 X',
    },
    rollModes: {
      normal: '一般',
      adv: '優勢',
      dis: '劣勢',
    },
    modes: {
      sr: '秘密',
      ssr: '超秘密',
      ssrShort: '超秘密',
    },
    outcomes: {
      critSuccess: '大成功',
      success: '成功',
      failure: '失敗',
      critFailure: '大失敗',
      revive: '骰出 20：重新站起',
      twoFailures: '骰出 1：兩次失敗',
    },
    flags: {
      nat20: '骰出 20',
      nat1: '骰出 1',
    },
    card: {
      character: '角色',
      roll: '擲骰',
      dice: '骰子',
      modifier: '調整值',
      total: '總計',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: '被動',
      noDice: '不擲骰：角色卡上的數值',
      noResult: 'Roll20 沒有傳回結果。請再試一次，或檢查骰子。',
      notOnSheet: '角色卡上找不到：以 +0 擲骰。',
      supportUnknown: '因為這個遊戲可能不會顯示 Roll20 自己的秘密卡，所以顯示這張卡。',
      revealedTo: '已向 {count} 位玩家公開。',
      revealedNobody: '沒有玩家控制這個角色，所以只有 GM 看到。',
    },
    player: {
      sent: '你已向 GM 送出一次秘密擲骰',
    },
    group: {
      passes: '{total} 人中 {passes} 人通過。',
      skipped: '沒有這項擲骰：{names}',
      revealedTo: '已向這些角色的玩家公開：{names}',
      revealedNobody: '沒有玩家控制：{names}',
    },
    death: {
      prompt: '**{name}** 瀕臨死亡。',
      count: '死亡豁免：成功 **{s}** 次，失敗 **{f}** 次。',
      stable: '**{name}** 已穩定。',
      dead: '**{name}** 已死亡。',
      revive: '**{name}** 骰出 20，恢復 1 點生命值。',
      written: '已寫入角色卡。',
      notWritten: '未寫入角色卡（設定「記錄死亡豁免」）。',
      nobody: '沒有人瀕臨死亡。選取指示物即可為他們擲死亡豁免。',
      recovered: '**{name}** 不再瀕死（瀕死 {from} → 0）。',
      dyingNow: '**{name}**：瀕死 {from} → {to}。',
      recoveryManual: '請在角色卡上修改瀕死數值。',
    },
    check: {
      intro:
        '點擊下面的按鈕。它會**從你自己的瀏覽器**送出一次小小的秘密擲骰，藉此得知這個遊戲是否有 Roll20 的秘密擲骰。',
      legacyHint:
        '如果 Roll20 顯示 **Unrecognized command**，這個遊戲使用的是Legacy 客戶端：請點擊**Legacy 客戶端**。之後 GMEyesOnly 會一律送出自己的卡片。',
      works:
        '這個遊戲可以使用秘密擲骰。GMEyesOnly 現在會把卡片交給 Roll20，只在需要時補上 DC、結果和公開。',
      learned:
        '這個遊戲中輸入的秘密擲骰已送達 GMEyesOnly，因此這裡會顯示 Roll20 自己的秘密卡。GMEyesOnly 將不再重複顯示。',
      recorded: '秘密擲骰支援：**{status}**。',
      status: '秘密擲骰支援：**{status}**。',
    },
    support: {
      unknown: '尚未檢查',
      yes: 'Roll20 會顯示秘密卡',
      no: 'Legacy 客戶端：GMEyesOnly 顯示自己的卡片',
      since: '{status}（自 {date} 起）',
    },
    party: {
      title: '隊伍',
      intro: '勾選參加團體擲骰的人，然後在下面選擇擲骰。每次擲骰都會詢問 DC（不需要就留空）。',
      none: '還沒有玩家角色：角色要由玩家控制，或角色卡是玩家角色卡，才算數。',
      mode: '團體擲骰為',
      packNote: '擲骰來源：{pack}',
      open: '隊伍名單和團體擲骰按鈕在講義中：',
    },
    tray: {
      title: '秘密骰盤',
      superTitle: '超秘密骰盤',
      intro: '點擊即可秘密擲骰：GM 會看到結果；你會看到「你已向 GM 送出一次秘密擲骰」。',
      superIntro: '超秘密擲骰：除了 GM 以外，沒有人知道擲過骰。Roll20 自己的擲骰器沒有超秘密分頁。',
      advantage: '優勢',
      disadvantage: '劣勢',
      modifier: '+ 調整值',
      custom: '其他骰子…',
      forSelected: '為選取的指示物擲骰',
      shared: '玩家可以看到秘密骰盤。',
      notShared: '只有 GM 看得到骰盤。開啟「玩家可取得秘密骰盤」即可分享秘密骰盤。',
    },
    log: {
      title: '秘密擲骰紀錄',
      subtitle: '最新的在前，最多 {count} 筆',
      empty: '還沒有秘密擲骰。',
      time: '時間（UTC）',
      who: '誰',
      roll: '擲骰',
      total: '總計',
      dc: 'DC',
      outcome: '結果',
      revealed: '已公開',
      yes: '是',
    },
    trigger: {
      set: '已設定 {count} 個觸發點。',
      cleared: '已移除 {count} 個觸發點。',
      reset: '{count} 個觸發點已重新就緒。',
      none: '還沒有觸發點。',
      howTo:
        '選取一個指示物（GM 圖層上的隱藏指示物很好用），然後輸入：!eyesonly trigger set save dex --dc 13',
      fired: '觸發點：**{area}**',
      noRoll: '**{name}** 觸發了觸發點，但其角色卡上沒有「{roll}」擲骰。',
      unnamed: '未命名的觸發點',
      spent: '已用過',
      once_each: '每個角色一次',
      once_first: '僅第一個角色',
      once_always: '每次',
      firedCount: '已擲 {count} 次',
    },
    status: {
      version: '版本',
      support: '秘密擲骰支援',
      pack: '系統',
      partyPack: '隊伍擲骰來源',
      triggers: '觸發點',
      mods: '找到的其他 Mod',
      noMods: '無',
    },
    journal: {
      rebuilt: '已重建說明、指令面板、隊伍、紀錄和骰盤講義。',
    },
    values: {
      on: '開',
      off: '關',
    },
    prompts: {
      dc: 'DC（不需要就留空）',
      modifier: '額外調整值',
      dice: '骰子（例如 2d6+1）',
    },
    buttons: {
      menu: '選單',
      rollSelected: '為選取指示物擲骰',
      groupRoll: '團體擲骰',
      party: '隊伍',
      deathSaves: '死亡豁免',
      deathSave: '秘密死亡豁免',
      deathSaveSuper: '超秘密',
      dice: '骰子',
      diceSecret: '秘密骰子',
      diceSuper: '超秘密骰子',
      trays: '骰盤',
      log: '紀錄',
      triggers: '觸發點',
      triggerReset: '重設所有觸發點',
      settings: '設定',
      help: '說明',
      status: '狀態',
      check: '檢查',
      checkNow: '檢查秘密擲骰',
      legacy: 'Legacy 客戶端',
      works: '成功了',
      reveal: '公開',
      revealShort: '公開',
      revealAll: '向所有人公開',
      revealAllPlayers: '向每位玩家公開',
      reroll: '重擲',
      extraMod: '+ 調整值',
      back: '返回',
      all: '全部',
      none: '全不選',
      playersPage: '玩家頁面',
      clearLog: '清除紀錄',
      reset: '重設',
      remove: '移除',
      hideReady: '載入時隱藏',
    },
    errors: {
      internal: '發生錯誤。詳細資訊在 API 主控台中。',
      gmOnly: '只有 GM 可以這樣做。',
      noTarget: '誰要擲骰？',
      noTargetHint: '請選取你控制的指示物，或用 !eyesonly 打開選單。',
      rollUsage: '請指定擲骰：類別和擲骰。',
      unknownRoll: '未知的擲骰：{roll}',
      unknownRollHint: '用 !eyesonly 打開選單，查看這張角色卡的擲骰。',
      unknownGroup: '未知的擲骰類別：{group}',
      badDice: '無法擲這些骰子：{dice}',
      badDiceHint: '請使用像 1d20+3、2d20kh1、4d6 或 3dF 這樣的骰子。',
      badSetting: '無法將 {key} 設為「{value}」。',
      badSettingHint: '用 !eyesonly set 打開設定。',
      badSupport: '用法：!eyesonly support yes、no 或 unknown。',
      rollGone: '那次擲骰已不再保存。',
      cannotReroll: '那次擲骰無法重擲。',
      nobodyRolled: '沒有人能進行那次擲骰。',
      nobodyRolledHint: '請在隊伍講義中勾選隊伍成員（!eyesonly party）。',
      noDeathSave: '{name} 的角色卡上沒有死亡豁免。',
      triggerUsage: '請選取觸發點指示物，並指定擲骰。',
      unknownCommand: '未知的指令：{command}',
      groupDeath: '死亡豁免由瀕死者擲骰：請使用死亡豁免。',
    },
    settings: {
      language: {
        label: '語言',
        desc: '選單、卡片和講義的語言。',
      },
      pack: {
        label: '遊戲系統',
        desc: '選單提供哪些擲骰。自動會依每個角色的角色卡選擇。',
        options: {
          auto: '自動（依角色卡）',
          generic: '通用骰子',
          dnd5e: 'D&D 5e（2014 與 2024）',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: '預設擲骰',
        desc: '未指定的擲骰要用秘密還是超秘密。',
        options: { sr: '秘密', ssr: '超秘密' },
      },
      playerSuperSecret: {
        label: '玩家可以超秘密擲骰',
        desc: '關：玩家只能秘密擲骰，因為玩家若知道有擲骰，超秘密就失去意義了。',
      },
      askDc: {
        label: '詢問 DC',
        desc: '每次擲骰、僅團體擲骰，或從不。只會詢問 GM。',
        options: { always: '每次擲骰', group: '團體擲骰', never: '從不' },
      },
      askOptions: {
        label: '顯示選項步驟',
        desc: '每次擲骰前選擇優勢、額外調整值、秘密或超秘密。關：立即擲骰。',
      },
      revealEvery: {
        label: '每次擲骰都有公開按鈕',
        desc: '即使沒有 DC，也加上一行附公開按鈕的 GM 訊息（適用於 Roll20 會顯示自己卡片的遊戲）。',
      },
      revealTo: {
        label: '公開給',
        desc: '擲骰者和該角色的玩家，或所有人。',
        options: { roller: '擲骰者', all: '所有人' },
      },
      showDcOnReveal: {
        label: '公開時顯示 DC',
        desc: '公開擲骰時包含 DC 和結果。',
      },
      groupRoll20Cards: {
        label: '團體擲骰顯示 Roll20 的卡片',
        desc: '關：團體擲骰只送出一張團體卡片，而不是每個角色一張 Roll20 卡片。',
      },
      playerTray: {
        label: '玩家可取得秘密骰盤',
        desc: '把秘密骰盤講義放進每位玩家的日誌。',
      },
      logSize: {
        label: '紀錄筆數',
        desc: '秘密擲骰紀錄顯示多少次擲骰。',
      },
      deathSaveRecord: {
        label: '記錄死亡豁免',
        desc: 'D&D 5e：勾選角色卡上的死亡豁免格，讓 DeathTracker 或 HealthColors 計算。瀕死的玩家看得到這些格子。',
        options: { sheet: '寫在角色卡', off: '僅卡片' },
      },
      deathSavePrompt: {
        label: 'PC 瀕死時提示',
        desc: '搭配 DeathTracker：玩家角色開始瀕死時，向 GM 密語一個死亡豁免按鈕。',
      },
      deathSaveTurn: {
        label: '在其回合開始時提示',
        desc: '搭配 DeathTracker：輪到瀕死角色的回合時，向 GM 密語一個死亡豁免按鈕。',
      },
      triggerOnce: {
        label: '觸發點擲骰',
        desc: '新觸發點的預設值。',
        options: { each: '每個角色一次', first: '僅第一個角色', always: '每次' },
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和設定按鈕的簡短卡片。',
      },
    },
    help: {
      menu: '打開選單。',
      roll: '為選取的指示物或你的角色擲骰，例如「roll skill stealth --dc 15 --ssr」。',
      ids: '為這些指示物或角色擲骰，而不是選取的那些。',
      dice: '秘密擲一般骰子，例如「dice 2d6+1 --ssr」。',
      group: 'GM：為每位勾選的隊伍成員擲骰；一張團體卡片顯示通過或失敗。',
      party: 'GM：打開隊伍講義，勾選參加團體擲骰的人。',
      deathsaves: 'GM：為所有瀕死者（DeathTracker）或選取的指示物進行秘密死亡豁免。',
      reveal: 'GM：向擲骰者公開秘密擲骰，或用「all」向所有人公開。',
      reroll: 'GM：以相同選擇再擲一次。',
      log: 'GM：打開秘密擲骰紀錄講義（「clear」會清空）。',
      tray: 'GM：建立秘密和超秘密骰盤講義。',
      triggerSet: 'GM：把選取的指示物設為陷阱觸發點。',
      trigger: 'GM：移除、列出或重設觸發點。',
      check: 'GM：檢查這個遊戲是否會顯示 Roll20 自己的秘密卡。',
      set: 'GM：顯示或修改設定。',
      status: 'GM：版本、秘密擲骰支援和找到的其他 Mod。',
      journal: 'GM：重建講義。',
      help: '顯示這份清單。',
    },
    deck: {
      subtitle: '指令面板',
      rollsDesc: '為選取的指示物、隊伍或瀕死者秘密擲骰。',
      diceTitle: '骰子',
      diceDesc: '秘密或超秘密的一般骰子，以及骰盤。',
      partyTitle: '隊伍與紀錄',
      partyDesc: '誰參加團體擲骰，以及至今所有秘密擲骰。',
      triggersTitle: '觸發點',
      triggersDesc: '有人踩上時就為其擲骰的陷阱指示物。',
      toolsDesc: '設定、秘密擲骰檢查、狀態和說明。',
      footer: '完整說明在「{help}」講義中。',
    },
    handout: {
      versionLabel: '版本',
      subtitle: '適用於任何遊戲的秘密與超秘密擲骰',
      footer: '每個指令的按鈕都在「{deck}」講義中。',
      overview: {
        heading: '概覽',
        body: 'GMEyesOnly 讓 Roll20 的秘密擲骰（/sr）和超秘密擲骰（/ssr）變得簡單：豁免、屬性檢定、技能和死亡豁免的選單會從角色卡讀取調整值，GM 能看到對照 DC 的成功或失敗，擲骰可以稍後公開，紀錄會保存全部擲骰。還包含團體擲骰、骰盤和陷阱觸發點。適用於任何遊戲：D&D 5e（2014 與 2024 角色卡）和 Pathfinder 2e 已內建擲骰，一般骰子在任何地方都能用。',
      },
      quickStart: {
        heading: '快速開始',
        steps: [
          '輸入 !eyesonly（或打開指令面板）並點擊檢查。檢查會告訴你這個遊戲是否有 Roll20 的秘密擲骰卡。',
          '選取一個指示物並點擊為選取指示物擲骰：依序選擇擲骰類別、擲骰，再選選項。',
          '玩家輸入 !eyesonly 為自己的角色擲骰。',
          '要隊伍擲骰，打開隊伍，勾選參加的人並點擊一項擲骰。',
          '時機到了，就點擊卡片上的公開。',
        ],
      },
      cards: {
        heading: 'GM 看到什麼',
        points: [
          '每次擲骰都以真正的 /sr 或 /ssr 送出，所以在支援的遊戲中，GM 會看到 Roll20 自己的秘密卡。',
          '當有 Roll20 卡片無法顯示的內容（DC、成功或失敗、團體擲骰、死亡豁免）時，後面會接一行簡短的 GM 訊息，附上結果和公開按鈕。',
          '在使用 Roll20 Legacy 客戶端的遊戲中，秘密擲骰完全不會顯示，所以 GMEyesOnly 會改送附有擲骰結果的自己的卡片。在執行檢查之前，它也會送出自己的卡片，所以什麼都不會遺漏。',
          '進行秘密擲骰的玩家會看到「你已向 GM 送出一次秘密擲骰」，與 Roll20 相同。超秘密擲骰則不會讓玩家看到任何東西。',
          '手動輸入的秘密擲骰，或用 Roll20 擲骰器或指示物反應進行的秘密擲骰，也會被記錄。',
        ],
      },
      players: {
        heading: '玩家',
        points: [
          '玩家從 !eyesonly 或秘密骰盤為自己控制的角色擲骰。',
          '玩家進行秘密擲骰；除非開啟「玩家可以超秘密擲骰」，超秘密擲骰只供 GM 使用。',
          '調整值取自角色卡，所以玩家不需要知道角色卡的欄位名稱。',
        ],
      },
      group: {
        heading: '團體擲骰',
        points: [
          '隊伍講義列出每個玩家角色（由玩家控制，或在角色卡上是玩家角色）和一個勾選框。點擊名字可勾選或取消；全部、全不選和玩家頁面可一次設定所有人。',
          '點擊隊伍講義中的擲骰，或選單中的團體擲骰，為所有勾選的人擲骰。一張團體卡片顯示每個總計和通過或失敗。',
          '可以向每位玩家公開、向所有人公開，或一次公開一行。使用「向每位玩家公開」時，每位玩家只會看到自己的擲骰，GM 則收到一份摘要。',
          '選取多個指示物並擲骰，也會產生團體卡片。',
          '被動察覺和其他被動數值不需要擲骰。',
        ],
      },
      deathSaves: {
        heading: '死亡豁免',
        points: [
          'D&D 5e 死亡豁免：10 以上成功，骰出 1 算兩次失敗，骰出 20 則角色以 1 點生命值回來。三次成功：穩定；三次失敗：死亡。',
          '開啟「記錄死亡豁免」時，GMEyesOnly 會勾選角色卡上的格子，DeathTracker 或 HealthColors 會照常計算。瀕死的玩家可以在自己的角色卡上看到這些格子。',
          '安裝 DeathTracker 後，玩家角色開始瀕死時 GM 會收到一個死亡豁免按鈕，而 !eyesonly deathsaves 會為所有瀕死者擲骰。',
          'Pathfinder 2e：恢復檢定使用 DC 10 + 瀕死數值；之後請在角色卡上修改瀕死。',
        ],
      },
      trays: {
        heading: '骰盤',
        points: [
          '超秘密骰盤（僅 GM）和秘密骰盤的排列和 Roll20 擲骰器一樣：點一下就擲 1 到 6 顆任何骰子。',
          'Roll20 擲骰器沒有超秘密分頁；超秘密骰盤補上了這個空缺。',
          '只有在開啟「玩家可取得秘密骰盤」時，秘密骰盤才會給玩家。',
          '格子下方的按鈕會為選取的指示物打開擲骰選單。',
        ],
      },
      triggers: {
        heading: '陷阱觸發點',
        points: [
          '選取一個指示物（GM 圖層上的隱藏指示物很好用），然後執行 !eyesonly trigger set save dex --dc 13。',
          '當玩家角色的指示物停在其中時，GMEyesOnly 會為他們超秘密擲骰，並把結果密語給 GM。',
          '--once each：每個角色擲一次；--once first：僅第一個角色；--once always：每次有指示物進入時。',
          '--radius 2 使用觸發點周圍 2 格的圓形，而不是它本身的大小。',
          '用 TokenMod 進行的移動也會被偵測到。',
        ],
      },
      systems: {
        heading: '遊戲系統',
        points: [
          'D&D 5e，2014 與 2024 角色卡：豁免、屬性檢定、全部 18 項技能、被動察覺、調查和洞悉、死亡豁免、先攻和專注，支援優勢和劣勢。',
          'Pathfinder 2e（Roll20 角色卡）：豁免、察覺、技能和所有學識、平骰檢定和恢復檢定，支援四種成功程度。',
          '通用：d20 + 調整值、d100 低於目標、2d6、3d6 和 6 中 X，適用於沒有角色卡支援的任何遊戲。',
          '自動會依每個角色的角色卡選擇；遊戲系統設定可為整個遊戲固定一種。',
        ],
      },
      handouts: {
        heading: '講義',
        colName: '講義',
        colDesc: '用途',
        party: '僅 GM：團體擲骰的勾選框和團體擲骰按鈕。',
        superTray: '僅 GM：超秘密擲骰用的骰子格。',
        tray: '秘密擲骰用的骰子格；GM 允許時會放進玩家的日誌。',
        log: '僅 GM：最新的秘密擲骰，附公開按鈕。',
        deck: '僅 GM：每個指令的按鈕。',
      },
      mods: {
        heading: '與其他 Mod 搭配',
        points: [
          'DeathTracker：為瀕死者提供死亡豁免按鈕，角色卡上的死亡豁免也會立即計算。',
          'HealthColors：寫入角色卡的死亡豁免會照常計算。',
          'TokenMod：觸發點指示物能偵測用 TokenMod 進行的移動。',
          '其他 Mod 可以透過 GMEyesOnly.roll() 秘密擲骰，並透過 GMEyesOnly.onRoll() 接收每次擲骰；詳見 README。',
        ],
      },
      commands: {
        heading: '指令',
        intro:
          '每個指令都以 !eyesonly 開頭。旗標：--dc N、--adv、--dis、--mod N、--sr、--ssr、--ids <token,token>。',
        colCommand: '指令',
        colDesc: '作用',
      },
      settings: {
        heading: '設定',
        intro: '用 !eyesonly set 或設定按鈕修改設定。',
        colKey: '鍵名',
        colName: '設定',
        colDesc: '作用',
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          '沒有顯示 Roll20 秘密卡：遊戲可能使用Legacy 客戶端。執行檢查（!eyesonly check）；之後 GMEyesOnly 會送出自己的卡片。',
          '調整值顯示 +0：角色卡上沒有該數值。卡片會顯示「角色卡上找不到」。',
          'D&D 2024 角色卡需要支援 getSheetItem 的沙盒（API 伺服器 v1.5 或 Experimental）。',
          '超秘密擲骰送達時，Roll20 仍可能播放聊天音效。',
        ],
      },
      languages: {
        heading: '語言',
        body: '用 !eyesonly set language <code> 選擇語言。',
        colCode: '代碼',
        colName: '語言',
        colNative: '本地名稱',
        switch: '點選代碼即可切換到該語言。',
      },
      credits: {
        heading: '致謝',
        maintainer: '作者',
        thanks: '感謝 Hellion 提供點子。',
      },
    },
  };

  const TRANSLATION$k = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Tajný hod',
      secretRoll: 'Tajný hod',
      superSecretRoll: 'Přísně tajný hod',
      revealed: 'Tajný hod odhalen',
      group: 'Skupinový hod: {roll}',
      groupRevealed: 'Skupinový hod odhalen: {roll}',
      check: 'Kontrola tajných hodů',
      deathSave: 'Hod proti smrti',
      trigger: 'Spoušť',
      triggers: 'Spouště',
      settings: 'Nastavení GMEyesOnly',
      status: 'Stav GMEyesOnly',
      help: 'Příkazy GMEyesOnly',
      party: 'Družina',
      log: 'Záznam tajných hodů',
      trays: 'Misky na kostky',
      journal: 'Podklady',
    },
    welcome: {
      body: '**GMEyesOnly {version}** je připraven. Otevři nabídku a házej tajně, nebo spusť kontrolu a zjisti, zda tato hra ukazuje vlastní karty tajných hodů Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** je připraven.',
      hint: 'Pokud chceš při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapni v Nastavení „{setting}“.',
    },
    menu: {
      rolls: 'Tajné hody',
      tools: 'Nástroje',
      pickCharacter: 'Kdo hází?',
      noCharacters: 'Neovládáš žádnou postavu. Vyber žeton, který ovládáš, nebo se zeptej PJ.',
      rollingFor: 'Hod za: **{who}**.',
      optionsFor: '**{roll}** za: **{who}**.',
      theParty: 'družina',
      pack: 'Hody z: {pack}',
    },
    groups: {
      save: 'Záchranné hody',
      ability: 'Ověření vlastností',
      skill: 'Dovednosti',
      passive: 'Pasivní',
      other: 'Hod proti smrti a další',
      check: 'Kostky',
      flat: 'Prosté ověření',
    },
    rollLabels: {
      save: 'Záchranný hod: {name}',
      ability: 'Ověření: {name}',
      lore: 'Znalost: {name}',
    },
    rollNames: {
      str: 'Síla',
      dex: 'Obratnost',
      con: 'Odolnost',
      int: 'Inteligence',
      wis: 'Moudrost',
      cha: 'Charisma',
      acrobatics: 'Akrobacie',
      animal_handling: 'Zacházení se zvířaty',
      arcana: 'Mystika',
      athletics: 'Atletika',
      deception: 'Klamání',
      history: 'Historie',
      insight: 'Vhled',
      intimidation: 'Zastrašování',
      investigation: 'Pátrání',
      medicine: 'Lékařství',
      nature: 'Příroda',
      perception: 'Vnímání',
      performance: 'Vystupování',
      persuasion: 'Přesvědčování',
      religion: 'Náboženství',
      sleight_of_hand: 'Čachry',
      stealth: 'Nenápadnost',
      survival: 'Přežití',
      crafting: 'Řemeslo',
      diplomacy: 'Diplomacie',
      occultism: 'Okultismus',
      society: 'Společnost',
      thievery: 'Zlodějství',
      fortitude: 'Výdrž',
      reflex: 'Reflexy',
      will: 'Vůle',
      passive_perception: 'Pasivní Vnímání',
      passive_investigation: 'Pasivní Pátrání',
      passive_insight: 'Pasivní Vhled',
      death: 'Hod proti smrti',
      initiative: 'Iniciativa',
      concentration: 'Soustředění',
      flat_concealed: 'Prosté ověření (zakrytý, SO 5)',
      flat_hidden: 'Prosté ověření (skrytý, SO 11)',
      flat_persistent: 'Prosté ověření (trvalé zranění, SO 15)',
      flat_custom: 'Prosté ověření',
      recovery: 'Ověření zotavení',
      check_d20: 'd20 + oprava',
      check_d100: 'd100 pod cíl',
      check_2d6: '2d6 + oprava',
      check_3d6: '3d6 pod cíl',
      check_xin6: 'X ze 6',
    },
    rollModes: {
      normal: 'Normální',
      adv: 'Výhoda',
      dis: 'Nevýhoda',
    },
    modes: {
      sr: 'Tajný',
      ssr: 'Přísně tajný',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Kritický úspěch',
      success: 'Úspěch',
      failure: 'Neúspěch',
      critFailure: 'Kritický neúspěch',
      revive: 'Přirozená 20: zpátky na nohou',
      twoFailures: 'Přirozená 1: dva neúspěchy',
    },
    flags: {
      nat20: 'přirozená 20',
      nat1: 'přirozená 1',
    },
    card: {
      character: 'Postava',
      roll: 'Hod',
      dice: 'Kostky',
      modifier: 'Oprava',
      total: 'Celkem',
      dc: 'SO',
      dcValue: 'SO {dc}',
      passive: 'Pasivní',
      noDice: 'Bez kostek: hodnota z deníku postavy',
      noResult: 'Roll20 nevrátil výsledek. Zkus to znovu, nebo zkontroluj kostky.',
      notOnSheet: 'Nenalezeno v deníku postavy: hozeno s +0.',
      supportUnknown:
        'Tato karta je tu, protože vlastní karta tajného hodu Roll20 se v této hře nemusí zobrazit.',
      revealedTo: 'Ukázáno hráčům: {count}.',
      revealedNobody: 'Tuto postavu neovládá žádný hráč, takže to viděl jen PJ.',
    },
    player: {
      sent: 'Poslal(a) jsi tajný hod PJ',
    },
    group: {
      passes: 'Uspělo {passes} z {total}.',
      skipped: 'Takový hod nemají: {names}',
      revealedTo: 'Ukázáno hráčům postav: {names}',
      revealedNobody: 'Žádný hráč neovládá: {names}',
    },
    death: {
      prompt: '**{name}** umírá.',
      count: 'Hody proti smrti: úspěchy **{s}**, neúspěchy **{f}**.',
      stable: '**{name}** je stabilizován(a).',
      dead: '**{name}** zemřel(a).',
      revive: '**{name}** hodil(a) přirozenou 20 a získává zpět 1 život.',
      written: 'Zapsáno do deníku postavy.',
      notWritten: 'Nezapsáno do deníku postavy (nastavení „Zapisovat hody proti smrti“).',
      nobody: 'Nikdo neumírá. Vyber žetony a hoď za ně proti smrti.',
      recovered: '**{name}** už neumírá (Umírající {from} → 0).',
      dyingNow: '**{name}**: Umírající {from} → {to}.',
      recoveryManual: 'Změň hodnotu Umírající v deníku postavy.',
    },
    check: {
      intro:
        'Klikni na tlačítko níže. Pošle drobný tajný hod **z tvého vlastního prohlížeče**, což ukáže, zda tato hra má tajné hody Roll20.',
      legacyHint:
        'Pokud Roll20 odpoví **Unrecognized command**, hra běží na starém klientovi: klikni na **Klient Legacy**. GMEyesOnly pak vždy pošle vlastní kartu.',
      works:
        'Tajné hody v této hře fungují. GMEyesOnly teď nechává karty na Roll20 a přidává jen SO, výsledek a Odhalit, když je co přidat.',
      learned:
        'Tajný hod napsaný v této hře dorazil do GMEyesOnly, takže se tu vlastní karty tajných hodů Roll20 zobrazují. GMEyesOnly je přestane opakovat.',
      recorded: 'Podpora tajných hodů: **{status}**.',
      status: 'Podpora tajných hodů: **{status}**.',
    },
    support: {
      unknown: 'zatím nezkontrolováno',
      yes: 'Roll20 ukazuje tajné karty',
      no: 'Klient Legacy: GMEyesOnly ukazuje vlastní karty',
      since: '{status} (od {date})',
    },
    party: {
      title: 'Družina',
      intro:
        'Zaškrtni, kdo se účastní skupinových hodů, a pak vyber hod níže. Každý hod se zeptá na SO (nech prázdné, pokud žádné není).',
      none: 'Zatím žádné hráčské postavy: postava se počítá, jakmile ji ovládá hráč nebo je ve svém deníku postavy vedena jako hráčská postava.',
      mode: 'Skupinové hody jsou',
      packNote: 'Hody z: {pack}',
      open: 'Seznam družiny a tlačítka skupinových hodů jsou v podkladu:',
    },
    tray: {
      title: 'Tajná miska na kostky',
      superTitle: 'Přísně tajná miska na kostky',
      intro: 'Klikni a házej tajně: PJ vidí výsledek, ty vidíš „Poslal(a) jsi tajný hod PJ“.',
      superIntro:
        'Přísně tajné hody: nikdo kromě PJ neví, že proběhly. Vlastní Dice Roller v Roll20 nemá záložku Super-Secret.',
      advantage: 'Výhoda',
      disadvantage: 'Nevýhoda',
      modifier: '+ oprava',
      custom: 'Jiné kostky…',
      forSelected: 'Hodit za vybraný žeton',
      shared: 'Hráči vidí Tajnou misku na kostky.',
      notShared:
        'Misky vidí jen PJ. Zapni „Hráči dostanou Tajnou misku na kostky“ a sdílej tu tajnou.',
    },
    log: {
      title: 'Záznam tajných hodů',
      subtitle: 'nejnovější nahoře, nejvýše {count}',
      empty: 'Zatím žádné tajné hody.',
      time: 'Čas (UTC)',
      who: 'Kdo',
      roll: 'Hod',
      total: 'Celkem',
      dc: 'SO',
      outcome: 'Výsledek',
      revealed: 'Odhaleno',
      yes: 'ano',
    },
    trigger: {
      set: 'Nastavené spouště: {count}.',
      cleared: 'Odebrané spouště: {count}.',
      reset: 'Spouště znovu připravené: {count}.',
      none: 'Zatím žádné spouště.',
      howTo:
        'Vyber žeton (dobře poslouží skrytý na vrstvě PJ) a pak: !eyesonly trigger set save dex --dc 13',
      fired: 'Spoušť: **{area}**',
      noRoll: '**{name}** aktivoval(a) spoušť, ale v deníku postavy chybí hod „{roll}“.',
      unnamed: 'nepojmenovaná spoušť',
      spent: 'vyčerpaná',
      once_each: 'jednou za postavu',
      once_first: 'jen první postava',
      once_always: 'pokaždé',
      firedCount: 'hozeno {count}×',
    },
    status: {
      version: 'Verze',
      support: 'Podpora tajných hodů',
      pack: 'Systém',
      partyPack: 'Hody družiny z',
      triggers: 'Spouště',
      mods: 'Nalezené další Mody',
      noMods: 'žádné',
    },
    journal: {
      rebuilt:
        'Podklady Nápověda, Panel příkazů, Družina, Záznam a Miska na kostky byly znovu vytvořeny.',
    },
    values: {
      on: 'Zapnuto',
      off: 'Vypnuto',
    },
    prompts: {
      dc: 'SO (prázdné = žádné)',
      modifier: 'Další oprava',
      dice: 'Kostky (například 2d6+1)',
    },
    buttons: {
      menu: 'Nabídka',
      rollSelected: 'Hodit za vybrané',
      groupRoll: 'Skupinový hod',
      party: 'Družina',
      deathSaves: 'Hody proti smrti',
      deathSave: 'Tajný hod proti smrti',
      deathSaveSuper: 'Přísně tajný',
      dice: 'Kostky',
      diceSecret: 'Tajné kostky',
      diceSuper: 'Přísně tajné kostky',
      trays: 'Misky na kostky',
      log: 'Záznam',
      triggers: 'Spouště',
      triggerReset: 'Obnovit všechny spouště',
      settings: 'Nastavení',
      help: 'Nápověda',
      status: 'Stav',
      check: 'Kontrola',
      checkNow: 'Zkontrolovat tajné hody',
      legacy: 'Klient Legacy',
      works: 'Fungovalo to',
      reveal: 'Odhalit',
      revealShort: 'Odhalit',
      revealAll: 'Odhalit všem',
      revealAllPlayers: 'Odhalit každému hráči',
      reroll: 'Hodit znovu',
      extraMod: '+ oprava',
      back: 'Zpět',
      all: 'Všichni',
      none: 'Nikdo',
      playersPage: 'Stránka hráčů',
      clearLog: 'Vymazat záznam',
      reset: 'Obnovit',
      remove: 'Odebrat',
      hideReady: 'Skrýt při načtení',
    },
    errors: {
      internal: 'Něco se pokazilo. Podrobnosti jsou v konzoli API.',
      gmOnly: 'To může udělat jen PJ.',
      noTarget: 'Kdo hází?',
      noTargetHint: 'Vyber žeton, který ovládáš, nebo otevři nabídku příkazem !eyesonly.',
      rollUsage: 'Řekni, jaký hod: skupinu a hod.',
      unknownRoll: 'Neznámý hod: {roll}',
      unknownRollHint: 'Otevři nabídku příkazem !eyesonly a uvidíš hody pro tento deník postavy.',
      unknownGroup: 'Neznámý druh hodu: {group}',
      badDice: 'Těmito kostkami nelze hodit: {dice}',
      badDiceHint: 'Použij kostky jako 1d20+3, 2d20kh1, 4d6 nebo 3dF.',
      badSetting: 'Nelze nastavit {key} na „{value}“.',
      badSettingHint: 'Otevři nastavení příkazem !eyesonly set.',
      badSupport: 'Použij: !eyesonly support yes, no nebo unknown.',
      rollGone: 'Tento hod už není uložen.',
      cannotReroll: 'Tento hod nelze hodit znovu.',
      nobodyRolled: 'Tento hod nemohl hodit nikdo.',
      nobodyRolledHint: 'Zaškrtni členy družiny v podkladu Družina (!eyesonly party).',
      noDeathSave: '{name} nemá v tomto deníku postavy hod proti smrti.',
      triggerUsage: 'Vyber žeton(y) spouště a řekni, jaký hod.',
      unknownCommand: 'Neznámý příkaz: {command}',
      groupDeath: 'Hody proti smrti se házejí za umírající: použij Hody proti smrti.',
    },
    settings: {
      language: {
        label: 'Jazyk',
        desc: 'Jazyk nabídek, karet a podkladů.',
      },
      pack: {
        label: 'Herní systém',
        desc: 'Jaké hody nabídky nabízejí. Auto vybírá podle deníku každé postavy.',
        options: {
          auto: 'Auto (podle deníku)',
          generic: 'Obecné kostky',
          dnd5e: 'D&D 5e (2014 a 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Výchozí hod',
        desc: 'Tajný nebo přísně tajný, pro hody, které to neuvádějí.',
        options: { sr: 'Tajný', ssr: 'Přísně tajný' },
      },
      playerSuperSecret: {
        label: 'Hráči smějí házet přísně tajně',
        desc: 'Vypnuto: hráči házejí jen tajně, protože hráč, který o hodu ví, maří přísně tajný hod.',
      },
      askDc: {
        label: 'Ptát se na SO',
        desc: 'U každého hodu, jen u skupinových hodů, nebo nikdy. Ptá se jen PJ.',
        options: { always: 'Každý hod', group: 'Skupinové hody', never: 'Nikdy' },
      },
      askOptions: {
        label: 'Ukázat krok možností',
        desc: 'Výhoda, další oprava, tajný nebo přísně tajný před každým hodem. Vypnuto: hodit hned.',
      },
      revealEvery: {
        label: 'Tlačítko Odhalit u každého hodu',
        desc: 'Přidá řádek pro PJ s Odhalit, i když není SO (ve hrách, kde Roll20 ukazuje vlastní kartu).',
      },
      revealTo: {
        label: 'Odhalení ukáže',
        desc: 'Házejícímu a hráčům postavy, nebo všem.',
        options: { roller: 'Házejícímu', all: 'Všem' },
      },
      showDcOnReveal: {
        label: 'Ukázat SO při odhalení',
        desc: 'Při odhalení hodu přidá SO a výsledek.',
      },
      groupRoll20Cards: {
        label: 'Skupinové hody ukazují karty Roll20',
        desc: 'Vypnuto: skupinový hod pošle jednu skupinovou kartu místo jedné karty Roll20 za každou postavu.',
      },
      playerTray: {
        label: 'Hráči dostanou Tajnou misku na kostky',
        desc: 'Vloží podklad Tajná miska na kostky do záložky Journal každého hráče.',
      },
      logSize: {
        label: 'Velikost záznamu',
        desc: 'Kolik hodů Záznam tajných hodů ukazuje.',
      },
      deathSaveRecord: {
        label: 'Zapisovat hody proti smrti',
        desc: 'D&D 5e: zaškrtne políčka hodů proti smrti v deníku postavy, aby je DeathTracker nebo HealthColors započítaly. Umírající hráč políčka vidí.',
        options: { sheet: 'V deníku postavy', off: 'Jen karta v chatu' },
      },
      deathSavePrompt: {
        label: 'Upozornit, když postava hráče umírá',
        desc: 'S DeathTracker: pošle PJ šeptem tlačítko hodu proti smrti, když hráčská postava začne umírat.',
      },
      deathSaveTurn: {
        label: 'Upozornit na začátku tahu',
        desc: 'S DeathTracker: pošle PJ šeptem tlačítko hodu proti smrti, když přijde na řadu umírající postava.',
      },
      triggerOnce: {
        label: 'Spouště házejí',
        desc: 'Výchozí hodnota pro nové spouště.',
        options: { each: 'Jednou za postavu', first: 'Jen první postava', always: 'Pokaždé' },
      },
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při načtení',
        desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
      },
    },
    help: {
      menu: 'Otevře nabídku.',
      roll: 'Hod za vybrané žetony nebo tvou postavu, např. „roll skill stealth --dc 15 --ssr“.',
      ids: 'Hod za tyto žetony nebo postavy místo vybraných.',
      dice: 'Tajný hod obyčejnými kostkami, např. „dice 2d6+1 --ssr“.',
      group:
        'PJ: hod za každého zaškrtnutého člena družiny; jedna skupinová karta s úspěchem či neúspěchem.',
      party: 'PJ: otevře podklad Družina, kde zaškrtneš, kdo se účastní skupinových hodů.',
      deathsaves:
        'PJ: tajné hody proti smrti za všechny umírající (DeathTracker), nebo za vybrané žetony.',
      reveal: 'PJ: ukáže tajný hod házejícímu, nebo všem s „all“.',
      reroll: 'PJ: hodí znovu se stejnými volbami.',
      log: 'PJ: otevře podklad Záznam tajných hodů („clear“ ho vymaže).',
      tray: 'PJ: vytvoří podklady Tajná a Přísně tajná miska na kostky.',
      triggerSet: 'PJ: udělá z vybraných žetonů spoušť pasti.',
      trigger: 'PJ: odebere, vypíše nebo obnoví spouště.',
      check: 'PJ: zkontroluje, zda tato hra ukazuje vlastní karty tajných hodů Roll20.',
      set: 'PJ: ukáže nebo změní nastavení.',
      status: 'PJ: verze, podpora tajných hodů a nalezené další Mody.',
      journal: 'PJ: znovu vytvoří podklady.',
      help: 'Ukáže tento seznam.',
    },
    deck: {
      subtitle: 'Panel příkazů',
      rollsDesc: 'Tajné hody za vybrané žetony, družinu nebo umírající.',
      diceTitle: 'Kostky',
      diceDesc: 'Obyčejné kostky, tajné nebo přísně tajné, a misky na kostky.',
      partyTitle: 'Družina a záznam',
      partyDesc: 'Kdo se účastní skupinových hodů a všechny dosavadní tajné hody.',
      triggersTitle: 'Spouště',
      triggersDesc: 'Žetony pastí, které házejí za každého, kdo na ně šlápne.',
      toolsDesc: 'Nastavení, kontrola tajných hodů, stav a nápověda.',
      footer: 'Úplný návod je v podkladu „{help}“.',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Tajné a přísně tajné hody pro každou hru',
      footer: 'Tlačítka pro všechny příkazy jsou v podkladu „{deck}“.',
      overview: {
        heading: 'Přehled',
        body: 'GMEyesOnly usnadňuje tajné hody (/sr) a přísně tajné hody (/ssr) v Roll20: nabídky záchranných hodů, ověření vlastností, dovedností a hodů proti smrti čtou opravu z deníku postavy, PJ vidí úspěch či neúspěch proti SO, hody lze odhalit později a záznam je všechny uchovává. Součástí jsou i skupinové hody, misky na kostky a spouště pastí. Funguje s každou hrou: D&D 5e (deníky 2014 i 2024) a Pathfinder 2e mají hody vestavěné a obyčejné kostky fungují všude.',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Napiš !eyesonly (nebo otevři Panel příkazů) a klikni na Kontrola. Kontrola ukáže, zda tato hra má karty tajných hodů Roll20.',
          'Vyber žeton a klikni na Hodit za vybrané: zvol druh hodu, pak hod, pak možnosti.',
          'Hráči píšou !eyesonly a házejí za své postavy.',
          'Pro hod družiny otevři Družina, zaškrtni účastníky a klikni na hod.',
          'Až nastane ta chvíle, klikni na kartě na Odhalit.',
        ],
      },
      cards: {
        heading: 'Co vidí PJ',
        points: [
          'Každý hod se posílá jako skutečný /sr nebo /ssr, takže ve hrách, které je mají, vidí PJ vlastní kartu tajného hodu Roll20.',
          'Když je něco, co karta Roll20 neukáže (SO, úspěch či neúspěch, skupinový hod, hod proti smrti), následuje krátký řádek pro PJ s výsledkem a tlačítkem Odhalit.',
          'Ve hrách na starém klientovi Roll20 (Legacy) se tajné hody vůbec nezobrazí, takže GMEyesOnly místo nich pošle vlastní kartu s hodem. Dokud kontrola neproběhla, posílá také vlastní kartu, takže se nic neztratí.',
          'Hráč, který hodí tajně, vidí „Poslal(a) jsi tajný hod PJ“, stejně jako v Roll20. Přísně tajný hod hráči neukáže nic.',
          'Do záznamu se zapisují i tajné hody napsané ručně nebo hozené přes Dice Roller v Roll20 či reakce žetonů.',
        ],
      },
      players: {
        heading: 'Hráči',
        points: [
          'Hráči házejí za postavy, které ovládají, přes !eyesonly nebo Tajnou misku na kostky.',
          'Hráči házejí tajně; přísně tajné hody jsou pro PJ, pokud není zapnuto „Hráči smějí házet přísně tajně“.',
          'Opravy se berou z deníku postavy, takže hráči nemusí znát názvy atributů.',
        ],
      },
      group: {
        heading: 'Skupinové hody',
        points: [
          'Podklad Družina uvádí každou hráčskou postavu (ovládanou hráčem nebo vedenou v deníku postavy jako hráčská postava) se zaškrtávacím políčkem. Kliknutím na jméno ho zaškrtneš nebo odškrtneš; Všichni, Nikdo a Stránka hráčů nastaví všechny najednou.',
          'Klikni na hod v podkladu Družina, nebo na Skupinový hod v nabídce, a hodí se za všechny zaškrtnuté. Jedna skupinová karta ukáže každý součet a úspěch či neúspěch.',
          'Odhalit každému hráči, Odhalit všem, nebo odhalovat po jednom řádku. S volbou Odhalit každému hráči vidí každý hráč jen svůj hod a PJ dostane jedno shrnutí.',
          'Výběr několika žetonů a hod také vytvoří skupinovou kartu.',
          'Pasivní Vnímání a ostatní pasivní hodnoty nepotřebují kostky.',
        ],
      },
      deathSaves: {
        heading: 'Hody proti smrti',
        points: [
          'Hody proti smrti v D&D 5e: 10 a víc je úspěch, přirozená 1 se počítá jako dva neúspěchy, přirozená 20 vrátí postavu s 1 životem. Tři úspěchy: stabilizace; tři neúspěchy: smrt.',
          'Se zapnutým „Zapisovat hody proti smrti“ zaškrtává GMEyesOnly políčka v deníku postavy a DeathTracker nebo HealthColors je počítají jako obvykle. Umírající hráč políčka vidí ve svém deníku.',
          'S nainstalovaným DeathTracker dostane PJ tlačítko hodu proti smrti, když hráčská postava začne umírat, a !eyesonly deathsaves hází za všechny umírající.',
          'Pathfinder 2e: ověření zotavení má SO 10 + hodnota Umírající; potom změň Umírající v deníku postavy.',
        ],
      },
      trays: {
        heading: 'Misky na kostky',
        points: [
          'Přísně tajná miska na kostky (jen PJ) a Tajná miska na kostky jsou rozvržené jako Dice Roller v Roll20: jedno kliknutí hodí 1 až 6 kostek libovolného typu.',
          'Dice Roller v Roll20 nemá záložku Super-Secret; Přísně tajná miska na kostky tuto mezeru vyplňuje.',
          'Tajná miska na kostky se k hráčům dostane, jen když je zapnuto „Hráči dostanou Tajnou misku na kostky“.',
          'Tlačítka pod mřížkou otevřou nabídku hodů pro vybraný žeton.',
        ],
      },
      triggers: {
        heading: 'Spouště pastí',
        points: [
          'Vyber žeton (dobře poslouží skrytý žeton na vrstvě PJ) a spusť !eyesonly trigger set save dex --dc 13.',
          'Když se žeton hráčské postavy zastaví uvnitř, GMEyesOnly za ni hodí přísně tajně a pošle PJ výsledek šeptem.',
          '--once each: každá postava hází jednou; --once first: jen první postava; --once always: pokaždé, když žeton vstoupí.',
          '--radius 2 použije kruh o 2 políčkách mřížky kolem spouště místo její vlastní velikosti.',
          'Zachytí se i pohyby provedené přes TokenMod.',
        ],
      },
      systems: {
        heading: 'Herní systémy',
        points: [
          'D&D 5e, deníky 2014 i 2024: záchranné hody, ověření vlastností, všech 18 dovedností, pasivní Vnímání, Pátrání a Vhled, hody proti smrti, iniciativa a soustředění, s výhodou i nevýhodou.',
          'Pathfinder 2e (deník Roll20): záchranné hody, Vnímání, dovednosti a každá Znalost (Lore), prostá ověření a ověření zotavení, se čtyřmi stupni úspěchu.',
          'Obecné: d20 + oprava, d100 pod cíl, 2d6, 3d6 a X ze 6, pro každou hru bez podpory deníků.',
          'Auto vybírá podle deníku každé postavy; nastavení Herní systém určí jeden pro celou hru.',
        ],
      },
      handouts: {
        heading: 'Podklady',
        colName: 'Podklad',
        colDesc: 'K čemu slouží',
        party: 'Jen PJ: zaškrtávací políčka pro skupinové hody a tlačítka skupinových hodů.',
        superTray: 'Jen PJ: mřížka kostek pro přísně tajné hody.',
        tray: 'Mřížka kostek pro tajné hody; v záložce Journal hráčů, když to PJ dovolí.',
        log: 'Jen PJ: nejnovější tajné hody s tlačítky Odhalit.',
        deck: 'Jen PJ: tlačítka pro všechny příkazy.',
      },
      mods: {
        heading: 'Spolupráce s dalšími Mody',
        points: [
          'DeathTracker: tlačítka hodů proti smrti pro umírající a hody proti smrti v deníku postavy se započítají hned.',
          'HealthColors: hody proti smrti zapsané do deníku postavy se počítají jako obvykle.',
          'TokenMod: žetony spouští zachytí pohyby provedené přes TokenMod.',
          'Další Mody mohou házet tajně přes GMEyesOnly.roll() a slyšet každý hod přes GMEyesOnly.onRoll(); viz README.',
        ],
      },
      commands: {
        heading: 'Příkazy',
        intro:
          'Každý příkaz začíná !eyesonly. Přepínače: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        intro: 'Nastavení měň příkazem !eyesonly set nebo tlačítkem Nastavení.',
        colKey: 'Klíč',
        colName: 'Nastavení',
        colDesc: 'Co dělá',
      },
      troubleshooting: {
        heading: 'Řešení potíží',
        points: [
          'Nezobrazí se karta tajného hodu Roll20: hra možná běží na starém klientovi (Legacy). Spusť kontrolu (!eyesonly check); GMEyesOnly pak pošle vlastní karty.',
          'Oprava ukazuje +0: deník postavy tu hodnotu nemá. Karta říká „Nenalezeno v deníku postavy“.',
          'Deníky D&D 2024 potřebují sandbox s podporou getSheetItem (API server v1.5 nebo Experimental).',
          'Roll20 může i při příchodu přísně tajného hodu přehrát zvuk chatu.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Jazyk vyber příkazem !eyesonly set language <kód>.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Původní název',
        switch: 'Kliknutím na kód přepneš na daný jazyk.',
      },
      credits: {
        heading: 'Poděkování',
        maintainer: 'Autor',
        thanks: 'Díky Hellion za nápad.',
      },
    },
  };

  const TRANSLATION$j = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Hemmeligt slag',
      secretRoll: 'Hemmeligt slag',
      superSecretRoll: 'Superhemmeligt slag',
      revealed: 'Hemmeligt slag afsløret',
      group: 'Gruppeslag: {roll}',
      groupRevealed: 'Gruppeslag afsløret: {roll}',
      check: 'Test af hemmelige slag',
      deathSave: 'Dødsredning',
      trigger: 'Udløser',
      triggers: 'Udløsere',
      settings: 'GMEyesOnly-indstillinger',
      status: 'GMEyesOnly-status',
      help: 'GMEyesOnly-kommandoer',
      party: 'Gruppe',
      log: 'Log over hemmelige slag',
      trays: 'Terningbakker',
      journal: 'Handouts',
    },
    welcome: {
      body: '**GMEyesOnly {version}** er klar. Åbn menuen for at slå hemmelige slag, eller kør testen for at se, om dette spil viser Roll20s egne hemmelige kort.',
    },
    ready: {
      body: '**GMEyesOnly {version}** er klar.',
      hint: 'Slå "{setting}" til under Indstillinger for at se et lille klar-kort, hver gang API-sandkassen starter.',
    },
    menu: {
      rolls: 'Hemmelige slag',
      tools: 'Værktøjer',
      pickCharacter: 'Hvem slår?',
      noCharacters: 'Du styrer ingen karakterer. Vælg en token, du styrer, eller spørg GM.',
      rollingFor: 'Slår for **{who}**.',
      optionsFor: '**{roll}** for **{who}**.',
      theParty: 'gruppen',
      pack: 'Slag fra: {pack}',
    },
    groups: {
      save: 'Redningsslag',
      ability: 'Evnetjek',
      skill: 'Færdigheder',
      passive: 'Passive',
      other: 'Dødsredning og andet',
      check: 'Terninger',
      flat: 'Flade tjek',
    },
    rollLabels: {
      save: 'Redningsslag på {name}',
      ability: '{name}-tjek',
      lore: 'Viden: {name}',
    },
    rollNames: {
      str: 'Styrke',
      dex: 'Smidighed',
      con: 'Konstitution',
      int: 'Intelligens',
      wis: 'Visdom',
      cha: 'Karisma',
      acrobatics: 'Akrobatik',
      animal_handling: 'Dyrehåndtering',
      arcana: 'Arkana',
      athletics: 'Atletik',
      deception: 'Bedrag',
      history: 'Historie',
      insight: 'Indsigt',
      intimidation: 'Intimidering',
      investigation: 'Efterforskning',
      medicine: 'Medicin',
      nature: 'Natur',
      perception: 'Opmærksomhed',
      performance: 'Optræden',
      persuasion: 'Overtalelse',
      religion: 'Religion',
      sleight_of_hand: 'Fingerfærdighed',
      stealth: 'Snigen',
      survival: 'Overlevelse',
      crafting: 'Håndværk',
      diplomacy: 'Diplomati',
      occultism: 'Okkultisme',
      society: 'Samfund',
      thievery: 'Tyveri',
      fortitude: 'Udholdenhed',
      reflex: 'Refleks',
      will: 'Vilje',
      passive_perception: 'Passiv opmærksomhed',
      passive_investigation: 'Passiv efterforskning',
      passive_insight: 'Passiv indsigt',
      death: 'Dødsredning',
      initiative: 'Initiativ',
      concentration: 'Koncentration',
      flat_concealed: 'Fladt tjek (tilsløret, DC 5)',
      flat_hidden: 'Fladt tjek (skjult, DC 11)',
      flat_persistent: 'Fladt tjek (vedvarende skade, DC 15)',
      flat_custom: 'Fladt tjek',
      recovery: 'Bedringstjek',
      check_d20: 'd20 + modifikator',
      check_d100: 'd100 under mål',
      check_2d6: '2d6 + modifikator',
      check_3d6: '3d6 under mål',
      check_xin6: 'X ud af 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Fordel',
      dis: 'Ulempe',
    },
    modes: {
      sr: 'Hemmelig',
      ssr: 'Superhemmelig',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Kritisk succes',
      success: 'Succes',
      failure: 'Fiasko',
      critFailure: 'Kritisk fiasko',
      revive: 'Naturlig 20: på benene igen',
      twoFailures: 'Naturlig 1: to fiaskoer',
    },
    flags: {
      nat20: 'naturlig 20',
      nat1: 'naturlig 1',
    },
    card: {
      character: 'Karakter',
      roll: 'Slag',
      dice: 'Terninger',
      modifier: 'Modifikator',
      total: 'I alt',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Passiv',
      noDice: 'Ingen terninger: værdien fra arket',
      noResult: 'Roll20 gav intet resultat. Prøv igen, eller tjek terningerne.',
      notOnSheet: 'Ikke fundet på arket: slået med +0.',
      supportUnknown:
        'Dette kort er her, fordi Roll20s eget hemmelige kort måske ikke vises i dette spil.',
      revealedTo: 'Vist til {count} spiller(e).',
      revealedNobody: 'Ingen spiller styrer denne karakter, så kun GM så det.',
    },
    player: {
      sent: 'Du har sendt et hemmeligt slag til GM',
    },
    group: {
      passes: '{passes} af {total} klarede den.',
      skipped: 'Det slag findes ikke for: {names}',
      revealedTo: 'Vist til spillerne bag: {names}',
      revealedNobody: 'Ingen spiller styrer: {names}',
    },
    death: {
      prompt: '**{name}** er døende.',
      count: 'Dødsredninger: **{s}** succeser, **{f}** fiaskoer.',
      stable: '**{name}** er stabil.',
      dead: '**{name}** er død.',
      revive: '**{name}** slog en naturlig 20 og får 1 livspoint tilbage.',
      written: 'Skrevet på arket.',
      notWritten: 'Ikke skrevet på arket (indstillingen "Registrér dødsredninger").',
      nobody: 'Ingen er døende. Vælg tokens for at slå dødsredninger for dem.',
      recovered: '**{name}** er ikke længere døende (Døende {from} → 0).',
      dyingNow: '**{name}**: Døende {from} → {to}.',
      recoveryManual: 'Ret Døende-værdien på arket.',
    },
    check: {
      intro:
        'Klik på knappen nedenfor. Den sender et lille hemmeligt slag **fra din egen browser**; så kan du se, om dette spil har Roll20s hemmelige slag.',
      legacyHint:
        'Hvis Roll20 siger **Unrecognized command**, kører dette spil på Legacy-klienten: klik på **Legacy-klient**. GMEyesOnly sender så altid sit eget kort.',
      works:
        'Hemmelige slag virker i dette spil. GMEyesOnly overlader nu kortene til Roll20 og tilføjer kun DC, udfald og Afslør, når der er noget at tilføje.',
      learned:
        'Et hemmeligt slag skrevet i dette spil nåede GMEyesOnly, så Roll20s egne hemmelige kort vises her. GMEyesOnly holder op med at gentage dem.',
      recorded: 'Understøttelse af hemmelige slag: **{status}**.',
      status: 'Understøttelse af hemmelige slag: **{status}**.',
    },
    support: {
      unknown: 'ikke testet endnu',
      yes: 'Roll20 viser hemmelige kort',
      no: 'Legacy-klient: GMEyesOnly viser sine egne kort',
      since: '{status} (siden {date})',
    },
    party: {
      title: 'Gruppe',
      intro:
        'Sæt flueben ved dem, der deltager i gruppeslag, og vælg så et slag nedenfor. Hvert slag beder om en DC (lad den stå tom for ingen).',
      none: 'Ingen spillerkarakterer endnu: en karakter tæller, når en spiller styrer den, eller dens ark er et spillerkarakterark.',
      mode: 'Gruppeslag er',
      packNote: 'Slag fra: {pack}',
      open: 'Gruppelisten og knapperne til gruppeslag er i handoutet:',
    },
    tray: {
      title: 'Hemmelig terningbakke',
      superTitle: 'Superhemmelig terningbakke',
      intro:
        'Klik for at slå i hemmelighed: GM ser resultatet; du ser "Du har sendt et hemmeligt slag til GM".',
      superIntro:
        'Superhemmelige slag: ingen andre end GM ved, at de skete. Roll20s egen terningkaster har ingen fane til superhemmelige slag.',
      advantage: 'Fordel',
      disadvantage: 'Ulempe',
      modifier: '+ modifikator',
      custom: 'Andre terninger…',
      forSelected: 'Slå for den valgte token',
      shared: 'Spillerne kan se den hemmelige terningbakke.',
      notShared:
        'Kun GM ser terningbakkerne. Slå "Spillere får den hemmelige terningbakke" til for at dele den hemmelige.',
    },
    log: {
      title: 'Log over hemmelige slag',
      subtitle: 'nyeste først, op til {count}',
      empty: 'Ingen hemmelige slag endnu.',
      time: 'Tid (UTC)',
      who: 'Hvem',
      roll: 'Slag',
      total: 'I alt',
      dc: 'DC',
      outcome: 'Udfald',
      revealed: 'Afsløret',
      yes: 'ja',
    },
    trigger: {
      set: '{count} udløser(e) sat.',
      cleared: '{count} udløser(e) fjernet.',
      reset: '{count} udløser(e) klar igen.',
      none: 'Ingen udløsere endnu.',
      howTo:
        'Vælg en token (en skjult en på GM-laget fungerer godt), og så: !eyesonly trigger set save dex --dc 13',
      fired: 'Udløser: **{area}**',
      noRoll: '**{name}** satte en udløser i gang, men deres ark har intet slag "{roll}".',
      unnamed: 'unavngiven udløser',
      spent: 'opbrugt',
      once_each: 'én gang pr. karakter',
      once_first: 'kun første karakter',
      once_always: 'hver gang',
      firedCount: 'slået {count}×',
    },
    status: {
      version: 'Version',
      support: 'Understøttelse af hemmelige slag',
      pack: 'System',
      partyPack: 'Gruppeslag fra',
      triggers: 'Udløsere',
      mods: 'Andre Mods fundet',
      noMods: 'ingen',
    },
    journal: {
      rebuilt: 'Handouts for Hjælp, Kommandopanel, Gruppe, Log og Terningbakke genopbygget.',
    },
    values: {
      on: 'Til',
      off: 'Fra',
    },
    prompts: {
      dc: 'DC (tom for ingen)',
      modifier: 'Ekstra modifikator',
      dice: 'Terninger (for eksempel 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Slå for valgte',
      groupRoll: 'Gruppeslag',
      party: 'Gruppe',
      deathSaves: 'Dødsredninger',
      deathSave: 'Hemmelig dødsredning',
      deathSaveSuper: 'Superhemmelig',
      dice: 'Terninger',
      diceSecret: 'Hemmelige terninger',
      diceSuper: 'Superhemmelige terninger',
      trays: 'Terningbakker',
      log: 'Log',
      triggers: 'Udløsere',
      triggerReset: 'Nulstil alle udløsere',
      settings: 'Indstillinger',
      help: 'Hjælp',
      status: 'Status',
      check: 'Test',
      checkNow: 'Test hemmelige slag',
      legacy: 'Legacy-klient',
      works: 'Det virkede',
      reveal: 'Afslør',
      revealShort: 'Afslør',
      revealAll: 'Afslør for alle',
      revealAllPlayers: 'Afslør for hver spiller',
      reroll: 'Slå igen',
      extraMod: '+ modifikator',
      back: 'Tilbage',
      all: 'Alle',
      none: 'Ingen',
      playersPage: 'Spillernes side',
      clearLog: 'Ryd log',
      reset: 'Nulstil',
      remove: 'Fjern',
      hideReady: 'Skjul ved indlæsning',
    },
    errors: {
      internal: 'Noget gik galt. API-konsollen har detaljerne.',
      gmOnly: 'Kun GM kan gøre det.',
      noTarget: 'Hvem slår?',
      noTargetHint: 'Vælg en token, du styrer, eller åbn menuen med !eyesonly.',
      rollUsage: 'Sig, hvilket slag: en slagtype og et slag.',
      unknownRoll: 'Ukendt slag: {roll}',
      unknownRollHint: 'Åbn menuen med !eyesonly for at se slagene for dette ark.',
      unknownGroup: 'Ukendt slags slag: {group}',
      badDice: 'De terninger kan ikke slås: {dice}',
      badDiceHint: 'Brug terninger som 1d20+3, 2d20kh1, 4d6 eller 3dF.',
      badSetting: 'Kan ikke sætte {key} til "{value}".',
      badSettingHint: 'Åbn indstillingerne med !eyesonly set.',
      badSupport: 'Brug: !eyesonly support yes, no eller unknown.',
      rollGone: 'Det slag gemmes ikke længere.',
      cannotReroll: 'Det slag kan ikke slås igen.',
      nobodyRolled: 'Ingen kunne slå det slag.',
      nobodyRolledHint: 'Sæt flueben ved gruppemedlemmer i Gruppe-handoutet (!eyesonly party).',
      noDeathSave: '{name} har ingen dødsredning på dette ark.',
      triggerUsage: 'Vælg udløser-token(s), og sig hvilket slag.',
      unknownCommand: 'Ukendt kommando: {command}',
      groupDeath: 'Dødsredninger slås for de døende: brug Dødsredninger.',
    },
    settings: {
      language: {
        label: 'Sprog',
        desc: 'Sprog for menuer, kort og handouts.',
      },
      pack: {
        label: 'Spilsystem',
        desc: 'Hvilke slag menuerne tilbyder. Auto vælger efter hver karakters ark.',
        options: {
          auto: 'Auto (efter ark)',
          generic: 'Generelle terninger',
          dnd5e: 'D&D 5e (2014 og 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Standardslag',
        desc: 'Hemmelig eller superhemmelig, for slag der ikke angiver det.',
        options: { sr: 'Hemmelig', ssr: 'Superhemmelig' },
      },
      playerSuperSecret: {
        label: 'Spillere må slå superhemmeligt',
        desc: 'Fra: spillere slår kun hemmelige slag, da en spiller, der ved, at et slag skete, ødelægger et superhemmeligt.',
      },
      askDc: {
        label: 'Spørg om en DC',
        desc: 'Hvert slag, kun gruppeslag, eller aldrig. Kun GM bliver spurgt.',
        options: { always: 'Hvert slag', group: 'Gruppeslag', never: 'Aldrig' },
      },
      askOptions: {
        label: 'Vis valgmulighedstrinnet',
        desc: 'Fordel, ekstra modifikator, hemmelig eller superhemmelig før hvert slag. Fra: slå med det samme.',
      },
      revealEvery: {
        label: 'Afslør-knap på hvert slag',
        desc: 'Tilføj en GM-linje med Afslør, selv når der ikke er nogen DC (spil hvor Roll20 viser sit eget kort).',
      },
      revealTo: {
        label: 'Afslør viser til',
        desc: 'Den der slog og karakterens spillere, eller alle.',
        options: { roller: 'Den der slog', all: 'Alle' },
      },
      showDcOnReveal: {
        label: 'Vis DC ved afsløring',
        desc: 'Medtag DC og udfaldet, når et slag afsløres.',
      },
      groupRoll20Cards: {
        label: 'Gruppeslag viser Roll20s kort',
        desc: 'Fra: et gruppeslag sender ét gruppekort i stedet for ét Roll20-kort pr. karakter.',
      },
      playerTray: {
        label: 'Spillere får den hemmelige terningbakke',
        desc: 'Læg handoutet Hemmelig terningbakke i hver spillers journal.',
      },
      logSize: {
        label: 'Logstørrelse',
        desc: 'Hvor mange slag Log over hemmelige slag viser.',
      },
      deathSaveRecord: {
        label: 'Registrér dødsredninger',
        desc: 'D&D 5e: sæt kryds i dødsredningsfelterne på arket, så DeathTracker eller HealthColors tæller dem. Den døende spiller kan se felterne.',
        options: { sheet: 'På arket', off: 'Kun kortet' },
      },
      deathSavePrompt: {
        label: 'Giv besked, når en spillerkarakter er døende',
        desc: 'Med DeathTracker: hvisk GM en dødsredningsknap, når en spillerkarakter begynder at dø.',
      },
      deathSaveTurn: {
        label: 'Giv besked ved starten af deres tur',
        desc: 'Med DeathTracker: hvisk GM en dødsredningsknap, når en døende karakters tur kommer.',
      },
      triggerOnce: {
        label: 'Udløsere slår',
        desc: 'Standarden for nye udløsere.',
        options: {
          each: 'Én gang pr. karakter',
          first: 'Kun første karakter',
          always: 'Hver gang',
        },
      },
      showReadyMessage: {
        label: 'Vis klar-beskeden ved indlæsning',
        desc: 'Hvisk et lille kort med knapperne Menu, Hjælp og Indstillinger til GM, hver gang API-sandkassen starter.',
      },
    },
    help: {
      menu: 'Åbn menuen.',
      roll: 'Slå for den/de valgte token(s) eller din karakter, f.eks. "roll skill stealth --dc 15 --ssr".',
      ids: 'Slå for disse tokens eller karakterer i stedet for de valgte.',
      dice: 'Slå almindelige terninger i hemmelighed, f.eks. "dice 2d6+1 --ssr".',
      group: 'GM: slå for hvert afkrydset gruppemedlem; ét gruppekort med klaret eller fejlet.',
      party: 'GM: åbn Gruppe-handoutet for at markere, hvem der deltager i gruppeslag.',
      deathsaves:
        'GM: hemmelige dødsredninger for alle døende (DeathTracker), eller for de valgte tokens.',
      reveal: 'GM: vis et hemmeligt slag til den, der slog, eller til alle med "all".',
      reroll: 'GM: slå det igen med de samme valg.',
      log: 'GM: åbn handoutet Log over hemmelige slag ("clear" tømmer det).',
      tray: 'GM: byg handoutene Hemmelig og Superhemmelig terningbakke.',
      triggerSet: 'GM: gør den/de valgte token(s) til en fældeudløser.',
      trigger: 'GM: fjern, vis eller nulstil udløsere.',
      check: 'GM: test om dette spil viser Roll20s egne hemmelige kort.',
      set: 'GM: vis eller ændr indstillinger.',
      status: 'GM: version, understøttelse af hemmelige slag og andre fundne Mods.',
      journal: 'GM: genopbyg handoutene.',
      help: 'Vis denne liste.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      rollsDesc: 'Hemmelige slag for de valgte tokens, gruppen eller de døende.',
      diceTitle: 'Terninger',
      diceDesc: 'Almindelige terninger, hemmelige eller superhemmelige, og terningbakkerne.',
      partyTitle: 'Gruppe og log',
      partyDesc: 'Hvem der deltager i gruppeslag, og hvert hemmeligt slag indtil nu.',
      triggersTitle: 'Udløsere',
      triggersDesc: 'Fældetokens der slår for den, der træder på dem.',
      toolsDesc: 'Indstillinger, testen af hemmelige slag, status og hjælp.',
      footer: 'Den fulde vejledning er i handoutet "{help}".',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hemmelige og superhemmelige slag til ethvert spil',
      footer: 'Knapper til hver kommando er i handoutet "{deck}".',
      overview: {
        heading: 'Overblik',
        body: 'GMEyesOnly gør Roll20s hemmelige slag (/sr) og superhemmelige slag (/ssr) nemme: menuer til redningsslag, evnetjek, færdigheder og dødsredninger læser modifikatoren fra arket, GM ser, om slaget klarer DC, slag kan afsløres senere, og en log gemmer dem alle. Gruppeslag, terningbakker og fældeudløsere er med. Det virker med ethvert spil: D&D 5e (2014- og 2024-ark) og Pathfinder 2e har deres slag indbygget, og almindelige terninger virker overalt.',
      },
      quickStart: {
        heading: 'Kom hurtigt i gang',
        steps: [
          'Skriv !eyesonly (eller åbn Kommandopanelet) og klik på "Test". Testen viser, om dette spil har Roll20s hemmelige kort.',
          'Vælg en token og klik på "Slå for valgte": vælg først en slagtype, så slaget og til sidst valgmulighederne.',
          'Spillere skriver !eyesonly for at slå for deres egne karakterer.',
          'For et gruppeslag skal du åbne "Gruppe", sætte flueben ved deltagerne og klikke på et slag.',
          'Klik på "Afslør" på et kort, når tiden er inde.',
        ],
      },
      cards: {
        heading: 'Hvad GM ser',
        points: [
          'Hvert slag sendes som et ægte /sr eller /ssr; i spil, der understøtter det, ser GM derfor Roll20s eget hemmelige kort.',
          'Når der er noget, Roll20s kort ikke kan vise (en DC, klaret eller fejlet, et gruppeslag, en dødsredning), følger en kort GM-linje med udfaldet og en Afslør-knap.',
          'I spil på Roll20s Legacy-klient vises hemmelige slag slet ikke, så GMEyesOnly sender i stedet sit eget kort med slaget. Indtil testen er kørt, sender den også sit eget kort, så intet går tabt.',
          'En spiller, der slår et hemmeligt slag, ser "Du har sendt et hemmeligt slag til GM", som i Roll20. Et superhemmeligt slag viser spilleren intet.',
          'Hemmelige slag skrevet i hånden, eller slået med Roll20s terningkaster eller token-reaktioner, kommer også i loggen.',
        ],
      },
      players: {
        heading: 'Spillere',
        points: [
          'Spillere slår for karakterer, de styrer, fra !eyesonly eller den hemmelige terningbakke.',
          'Spillere slår hemmelige slag; superhemmelige slag er forbeholdt GM, medmindre "Spillere må slå superhemmeligt" er slået til.',
          'Modifikatorer kommer fra arket, så spillere behøver ikke kende attributnavne.',
        ],
      },
      group: {
        heading: 'Gruppeslag',
        points: [
          'Gruppe-handoutet viser hver spillerkarakter (styret af en spiller eller en spillerkarakter ifølge sit ark) med et afkrydsningsfelt. Klik på et navn for at sætte eller fjerne flueben; "Alle", "Ingen" og "Spillernes side" sætter eller fjerner dem alle på én gang.',
          'Klik på et slag i Gruppe-handoutet, eller på "Gruppeslag" i menuen, for at slå for alle afkrydsede. Ét gruppekort viser hvert resultat, og om det er klaret eller fejlet.',
          'Afslør med "Afslør for hver spiller", med "Afslør for alle" eller én række ad gangen. Med "Afslør for hver spiller" ser hver spiller kun sit eget slag, og GM får én opsummering.',
          'Vælger du flere tokens og slår, får du også et gruppekort.',
          'Passiv opmærksomhed og de andre passive værdier kræver ingen terninger.',
        ],
      },
      deathSaves: {
        heading: 'Dødsredninger',
        points: [
          'D&D 5e-dødsredninger: 10 eller mere lykkes, en naturlig 1 tæller som to fiaskoer, en naturlig 20 bringer karakteren tilbage med 1 livspoint. Tre succeser: stabil; tre fiaskoer: død.',
          'Med "Registrér dødsredninger" slået til sætter GMEyesOnly kryds i arkets felter, og DeathTracker eller HealthColors tæller dem som normalt. Den døende spiller kan se felterne på sit ark.',
          'Med DeathTracker installeret får GM en dødsredningsknap, når en spillerkarakter begynder at dø, og !eyesonly deathsaves slår for alle døende.',
          'Pathfinder 2e: bedringstjekket bruger DC 10 + Døende-værdien; ret Døende på arket bagefter.',
        ],
      },
      trays: {
        heading: 'Terningbakker',
        points: [
          'Den superhemmelige terningbakke (kun GM) og den hemmelige terningbakke er sat op som Roll20s terningkaster: ét klik slår 1 til 6 af en hvilken som helst terning.',
          'Roll20s terningkaster har ingen fane til superhemmelige slag; den superhemmelige terningbakke udfylder det hul.',
          'Den hemmelige terningbakke når kun spillerne, når "Spillere får den hemmelige terningbakke" er slået til.',
          'Knapperne under gitteret åbner slagmenuen for den valgte token.',
        ],
      },
      triggers: {
        heading: 'Fældeudløsere',
        points: [
          'Vælg en token (en skjult token på GM-laget fungerer godt), og kør !eyesonly trigger set save dex --dc 13.',
          'Når en spillerkarakters token stopper inden i den, slår GMEyesOnly superhemmeligt for dem og hvisker resultatet til GM.',
          '--once each: hver karakter slår én gang; --once first: kun den første karakter; --once always: hver gang en token går ind.',
          '--radius 2 bruger en cirkel på 2 felter omkring udløseren i stedet for dens egen størrelse.',
          'Bevægelser lavet med TokenMod registreres også.',
        ],
      },
      systems: {
        heading: 'Spilsystemer',
        points: [
          'D&D 5e, 2014- og 2024-ark: redningsslag, evnetjek, alle 18 færdigheder, passiv Opmærksomhed, Efterforskning og Indsigt, dødsredninger, initiativ og koncentration, med fordel og ulempe.',
          'Pathfinder 2e (Roll20-ark): redningsslag, Opmærksomhed, færdigheder og alle Viden-færdigheder, flade tjek og bedringstjek, med fire grader af succes.',
          'Generelt: d20 + modifikator, d100 under et mål, 2d6, 3d6 og X ud af 6, til ethvert spil uden arkunderstøttelse.',
          'Auto vælger efter hver karakters ark; indstillingen Spilsystem fastlægger ét for hele spillet.',
        ],
      },
      handouts: {
        heading: 'Handouts',
        colName: 'Handout',
        colDesc: 'Hvad det er til',
        party: 'Kun GM: afkrydsningsfelter til gruppeslag og knapperne til gruppeslag.',
        superTray: 'Kun GM: terninggitter til superhemmelige slag.',
        tray: 'Terninggitter til hemmelige slag; i spillernes journaler, når GM tillader det.',
        log: 'Kun GM: de nyeste hemmelige slag med Afslør-knapper.',
        deck: 'Kun GM: knapper til hver kommando.',
      },
      mods: {
        heading: 'Samspil med andre Mods',
        points: [
          'DeathTracker: dødsredningsknapper for de døende, og dødsredninger på arket tælles med det samme.',
          'HealthColors: dødsredninger skrevet på arket tælles som normalt.',
          'TokenMod: udløser-tokens ser bevægelser lavet med TokenMod.',
          'Andre Mods kan slå hemmeligt gennem GMEyesOnly.roll() og høre hvert slag med GMEyesOnly.onRoll(); se README.',
        ],
      },
      commands: {
        heading: 'Kommandoer',
        intro:
          'Hver kommando starter med !eyesonly. Flag: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        intro: 'Ændr indstillinger med !eyesonly set, eller fra knappen Indstillinger.',
        colKey: 'Nøgle',
        colName: 'Indstilling',
        colDesc: 'Hvad den gør',
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'Intet hemmeligt Roll20-kort vises: spillet kører måske på Legacy-klienten. Kør testen (!eyesonly check); GMEyesOnly sender så sine egne kort.',
          'En modifikator viser +0: arket har ikke den værdi. Kortet siger "Ikke fundet på arket".',
          'D&D 2024-ark kræver den sandbox, der understøtter getSheetItem (API-server v1.5 eller Experimental).',
          'Roll20 afspiller måske stadig sin chatlyd, når et superhemmeligt slag ankommer.',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Vælg sproget med !eyesonly set language <kode>.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Navn på sproget',
        switch: 'Klik på en kode for at skifte til det sprog.',
      },
      credits: {
        heading: 'Tak',
        maintainer: 'Skrevet af',
        thanks: 'Tak til Hellion for idéen.',
      },
    },
  };

  const TRANSLATION$i = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Geheime worp',
      secretRoll: 'Geheime worp',
      superSecretRoll: 'Supergeheime worp',
      revealed: 'Geheime worp onthuld',
      group: 'Groepsworp: {roll}',
      groupRevealed: 'Groepsworp onthuld: {roll}',
      check: 'Controle geheime worpen',
      deathSave: 'Doodsworp',
      trigger: 'Trigger',
      triggers: 'Triggers',
      settings: 'GMEyesOnly-instellingen',
      status: 'GMEyesOnly-status',
      help: 'GMEyesOnly-commando’s',
      party: 'Groep',
      log: 'Logboek geheime worpen',
      trays: 'Dobbelbakken',
      journal: 'Handouts',
    },
    welcome: {
      body: '**GMEyesOnly {version}** is klaar. Open het menu om geheime worpen te doen, of voer de controle uit om te zien of dit spel de eigen geheime worpkaarten van Roll20 toont.',
    },
    ready: {
      body: '**GMEyesOnly {version}** is klaar.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    menu: {
      rolls: 'Geheime worpen',
      tools: 'Hulpmiddelen',
      pickCharacter: 'Wie gooit er?',
      noCharacters:
        'Je bestuurt geen personages. Selecteer een token dat je bestuurt, of vraag het de GM.',
      rollingFor: 'Worp voor **{who}**.',
      optionsFor: '**{roll}** voor **{who}**.',
      theParty: 'de groep',
      pack: 'Worpen uit: {pack}',
    },
    groups: {
      save: 'Reddingsworpen',
      ability: 'Eigenschappen',
      skill: 'Vaardigheden',
      passive: 'Passief',
      other: 'Doodsworp en overig',
      check: 'Dobbelstenen',
      flat: 'Vlakke proeven',
    },
    rollLabels: {
      save: 'Reddingsworp op {name}',
      ability: 'Proef op {name}',
      lore: 'Kennis: {name}',
    },
    rollNames: {
      str: 'Kracht',
      dex: 'Behendigheid',
      con: 'Constitutie',
      int: 'Intelligentie',
      wis: 'Wijsheid',
      cha: 'Charisma',
      acrobatics: 'Acrobatiek',
      animal_handling: 'Omgaan met dieren',
      arcana: 'Arcana',
      athletics: 'Atletiek',
      deception: 'Misleiding',
      history: 'Geschiedenis',
      insight: 'Inzicht',
      intimidation: 'Intimidatie',
      investigation: 'Onderzoek',
      medicine: 'Geneeskunde',
      nature: 'Natuur',
      perception: 'Waarneming',
      performance: 'Optreden',
      persuasion: 'Overtuigen',
      religion: 'Religie',
      sleight_of_hand: 'Vingervlugheid',
      stealth: 'Sluipen',
      survival: 'Overleven',
      crafting: 'Ambacht',
      diplomacy: 'Diplomatie',
      occultism: 'Occultisme',
      society: 'Maatschappij',
      thievery: 'Dieverij',
      fortitude: 'Weerstand',
      reflex: 'Reflex',
      will: 'Wilskracht',
      passive_perception: 'Passieve Waarneming',
      passive_investigation: 'Passief Onderzoek',
      passive_insight: 'Passief Inzicht',
      death: 'Doodsworp',
      initiative: 'Initiatief',
      concentration: 'Concentratie',
      flat_concealed: 'Vlakke proef (verhuld, DC 5)',
      flat_hidden: 'Vlakke proef (verborgen, DC 11)',
      flat_persistent: 'Vlakke proef (aanhoudende schade, DC 15)',
      flat_custom: 'Vlakke proef',
      recovery: 'Herstelproef',
      check_d20: 'd20 + modifier',
      check_d100: 'd100 onder doel',
      check_2d6: '2d6 + modifier',
      check_3d6: '3d6 onder doel',
      check_xin6: 'X op 6',
    },
    rollModes: {
      normal: 'Normaal',
      adv: 'Voordeel',
      dis: 'Nadeel',
    },
    modes: {
      sr: 'Geheim',
      ssr: 'Supergeheim',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Kritiek succes',
      success: 'Succes',
      failure: 'Mislukking',
      critFailure: 'Kritieke mislukking',
      revive: 'Natuurlijke 20: weer op de been',
      twoFailures: 'Natuurlijke 1: twee mislukkingen',
    },
    flags: {
      nat20: 'natuurlijke 20',
      nat1: 'natuurlijke 1',
    },
    card: {
      character: 'Personage',
      roll: 'Worp',
      dice: 'Dobbelstenen',
      modifier: 'Modifier',
      total: 'Totaal',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Passief',
      noDice: 'Geen dobbelstenen: de waarde van het blad',
      noResult: 'Roll20 gaf geen resultaat. Probeer het opnieuw, of controleer de dobbelstenen.',
      notOnSheet: 'Niet gevonden op het blad: gegooid met +0.',
      supportUnknown:
        'Deze kaart staat hier omdat de eigen geheime kaart van Roll20 in dit spel misschien niet verschijnt.',
      revealedTo: 'Getoond aan {count} speler(s).',
      revealedNobody: 'Geen speler bestuurt dit personage, dus alleen de GM zag het.',
    },
    player: {
      sent: 'Je hebt een geheime worp naar de GM gestuurd',
    },
    group: {
      passes: '{passes} van {total} geslaagd.',
      skipped: 'Deze worp bestaat niet voor: {names}',
      revealedTo: 'Getoond aan de spelers van: {names}',
      revealedNobody: 'Geen speler bestuurt: {names}',
    },
    death: {
      prompt: '**{name}** is stervende.',
      count: 'Doodsworpen: **{s}** successen, **{f}** mislukkingen.',
      stable: '**{name}** is stabiel.',
      dead: '**{name}** is gestorven.',
      revive: '**{name}** gooide een natuurlijke 20 en krijgt 1 hitpoint terug.',
      written: 'Op het blad gezet.',
      notWritten: 'Niet op het blad gezet (instelling ‘Doodsworpen vastleggen’).',
      nobody: 'Niemand is stervende. Selecteer tokens om doodsworpen voor ze te gooien.',
      recovered: '**{name}** is niet meer stervende (Stervende {from} → 0).',
      dyingNow: '**{name}**: Stervende {from} → {to}.',
      recoveryManual: 'Pas de waarde Stervende aan op het blad.',
    },
    check: {
      intro:
        'Klik op de knop hieronder. Die stuurt een piepkleine geheime worp **vanuit je eigen browser**; zo zie je of dit spel de geheime worpen van Roll20 kent.',
      legacyHint:
        'Als Roll20 **Unrecognized command** zegt, draait dit spel op de Legacy-client: klik op **Legacy-client**. GMEyesOnly stuurt dan altijd zijn eigen kaart.',
      works:
        'Geheime worpen werken in dit spel. GMEyesOnly laat de kaarten nu aan Roll20 over en voegt alleen DC, uitkomst en Onthullen toe als er iets toe te voegen is.',
      learned:
        'Een in dit spel getypte geheime worp bereikte GMEyesOnly, dus de eigen geheime kaarten van Roll20 verschijnen hier. GMEyesOnly herhaalt ze niet meer.',
      recorded: 'Ondersteuning geheime worpen: **{status}**.',
      status: 'Ondersteuning geheime worpen: **{status}**.',
    },
    support: {
      unknown: 'nog niet gecontroleerd',
      yes: 'Roll20 toont geheime kaarten',
      no: 'Legacy-client: GMEyesOnly toont eigen kaarten',
      since: '{status} (sinds {date})',
    },
    party: {
      title: 'Groep',
      intro:
        'Vink aan wie meedoet aan groepsworpen en kies dan hieronder een worp. Elke worp vraagt om een DC (leeg laten voor geen).',
      none: 'Nog geen spelerspersonages: een personage telt zodra een speler het bestuurt of het blad een spelerspersonageblad is.',
      mode: 'Groepsworpen zijn',
      packNote: 'Worpen uit: {pack}',
      open: 'De groepslijst en de knoppen voor groepsworpen staan in de handout:',
    },
    tray: {
      title: 'Geheime dobbelbak',
      superTitle: 'Supergeheime dobbelbak',
      intro:
        'Klik om in het geheim te gooien: de GM ziet het resultaat; jij ziet ‘Je hebt een geheime worp naar de GM gestuurd’.',
      superIntro:
        'Supergeheime worpen: niemand behalve de GM weet dat ze gebeurd zijn. De Dice Roller van Roll20 heeft geen tabblad voor supergeheime worpen.',
      advantage: 'Voordeel',
      disadvantage: 'Nadeel',
      modifier: '+ modifier',
      custom: 'Andere dobbelstenen…',
      forSelected: 'Gooi voor het geselecteerde token',
      shared: 'Spelers kunnen de geheime dobbelbak zien.',
      notShared:
        'Alleen de GM ziet de dobbelbakken. Zet ‘Spelers krijgen de geheime dobbelbak’ aan om de geheime te delen.',
    },
    log: {
      title: 'Logboek geheime worpen',
      subtitle: 'nieuwste eerst, tot {count}',
      empty: 'Nog geen geheime worpen.',
      time: 'Tijd (UTC)',
      who: 'Wie',
      roll: 'Worp',
      total: 'Totaal',
      dc: 'DC',
      outcome: 'Uitkomst',
      revealed: 'Onthuld',
      yes: 'ja',
    },
    trigger: {
      set: '{count} trigger(s) geplaatst.',
      cleared: '{count} trigger(s) verwijderd.',
      reset: '{count} trigger(s) weer klaar.',
      none: 'Nog geen triggers.',
      howTo:
        'Selecteer een token (een verborgen token op de GM-laag werkt goed), en dan: !eyesonly trigger set save dex --dc 13',
      fired: 'Trigger: **{area}**',
      noRoll: '**{name}** liet een trigger afgaan, maar het blad heeft geen worp ‘{roll}’.',
      unnamed: 'naamloze trigger',
      spent: 'verbruikt',
      once_each: 'één keer per personage',
      once_first: 'alleen het eerste personage',
      once_always: 'elke keer',
      firedCount: '{count}× gegooid',
    },
    status: {
      version: 'Versie',
      support: 'Ondersteuning geheime worpen',
      pack: 'Systeem',
      partyPack: 'Groepsworpen uit',
      triggers: 'Triggers',
      mods: 'Andere Mods gevonden',
      noMods: 'geen',
    },
    journal: {
      rebuilt: 'Handouts Help, Command Deck, Groep, Logboek en Dobbelbak opnieuw gemaakt.',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
    },
    prompts: {
      dc: 'DC (leeg voor geen)',
      modifier: 'Extra modifier',
      dice: 'Dobbelstenen (bijvoorbeeld 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Gooi voor selectie',
      groupRoll: 'Groepsworp',
      party: 'Groep',
      deathSaves: 'Doodsworpen',
      deathSave: 'Geheime doodsworp',
      deathSaveSuper: 'Supergeheim',
      dice: 'Dobbelstenen',
      diceSecret: 'Geheime dobbelstenen',
      diceSuper: 'Supergeheime dobbelstenen',
      trays: 'Dobbelbakken',
      log: 'Logboek',
      triggers: 'Triggers',
      triggerReset: 'Alle triggers resetten',
      settings: 'Instellingen',
      help: 'Help',
      status: 'Status',
      check: 'Controle',
      checkNow: 'Geheime worpen controleren',
      legacy: 'Legacy-client',
      works: 'Gelukt',
      reveal: 'Onthullen',
      revealShort: 'Onthullen',
      revealAll: 'Aan iedereen onthullen',
      revealAllPlayers: 'Aan elke speler onthullen',
      reroll: 'Opnieuw gooien',
      extraMod: '+ modifier',
      back: 'Terug',
      all: 'Alle',
      none: 'Geen',
      playersPage: 'Spelerspagina',
      clearLog: 'Logboek wissen',
      reset: 'Resetten',
      remove: 'Verwijderen',
      hideReady: 'Verbergen bij laden',
    },
    errors: {
      internal: 'Er ging iets mis. De API-console heeft de details.',
      gmOnly: 'Alleen de GM kan dat doen.',
      noTarget: 'Wie gooit er?',
      noTargetHint: 'Selecteer een token dat je bestuurt, of open het menu met !eyesonly.',
      rollUsage: 'Geef aan welke worp: een soort worp en een worp.',
      unknownRoll: 'Onbekende worp: {roll}',
      unknownRollHint: 'Open het menu met !eyesonly om de worpen voor dit blad te zien.',
      unknownGroup: 'Onbekende soort worp: {group}',
      badDice: 'Die dobbelstenen kunnen niet gegooid worden: {dice}',
      badDiceHint: 'Gebruik dobbelstenen zoals 1d20+3, 2d20kh1, 4d6 of 3dF.',
      badSetting: 'Kan {key} niet op ‘{value}’ zetten.',
      badSettingHint: 'Open de instellingen met !eyesonly set.',
      badSupport: 'Gebruik: !eyesonly support yes, no of unknown.',
      rollGone: 'Die worp wordt niet meer bewaard.',
      cannotReroll: 'Die worp kan niet opnieuw gegooid worden.',
      nobodyRolled: 'Niemand kon die worp doen.',
      nobodyRolledHint: 'Vink groepsleden aan in de handout Groep (!eyesonly party).',
      noDeathSave: '{name} heeft geen doodsworp op dit blad.',
      triggerUsage: 'Selecteer het trigger-token of de trigger-tokens en zeg welke worp.',
      unknownCommand: 'Onbekend commando: {command}',
      groupDeath: 'Doodsworpen worden voor de stervenden gegooid: gebruik Doodsworpen.',
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal voor menu’s, kaarten en handouts.',
      },
      pack: {
        label: 'Spelsysteem',
        desc: 'Welke worpen de menu’s aanbieden. ‘Automatisch’ kiest op basis van het blad van elk personage.',
        options: {
          auto: 'Automatisch (per blad)',
          generic: 'Algemene dobbelstenen',
          dnd5e: 'D&D 5e (2014 en 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Standaardworp',
        desc: 'Geheim of supergeheim, voor worpen die het niet zeggen.',
        options: { sr: 'Geheim', ssr: 'Supergeheim' },
      },
      playerSuperSecret: {
        label: 'Spelers mogen supergeheim gooien',
        desc: 'Uit: spelers doen alleen geheime worpen, want een speler die weet dat er gegooid is, maakt een supergeheime worp zinloos.',
      },
      askDc: {
        label: 'Om een DC vragen',
        desc: 'Bij elke worp, alleen bij groepsworpen, of nooit. Alleen de GM krijgt die vraag.',
        options: { always: 'Elke worp', group: 'Groepsworpen', never: 'Nooit' },
      },
      askOptions: {
        label: 'Optiestap tonen',
        desc: 'Voordeel, extra modifier, geheim of supergeheim vóór elke worp. Uit: meteen gooien.',
      },
      revealEvery: {
        label: 'Onthulknop bij elke worp',
        desc: 'Een GM-regel met Onthullen toevoegen, ook zonder DC (spellen waarin Roll20 zijn eigen kaart toont).',
      },
      revealTo: {
        label: 'Onthullen aan',
        desc: 'De gooier en de spelers van het personage, of iedereen.',
        options: { roller: 'De gooier', all: 'Iedereen' },
      },
      showDcOnReveal: {
        label: 'DC tonen bij onthullen',
        desc: 'De DC en de uitkomst meesturen als een worp onthuld wordt.',
      },
      groupRoll20Cards: {
        label: 'Groepsworpen tonen Roll20-kaarten',
        desc: 'Uit: een groepsworp stuurt één groepskaart in plaats van één Roll20-kaart per personage.',
      },
      playerTray: {
        label: 'Spelers krijgen de geheime dobbelbak',
        desc: 'De handout Geheime dobbelbak in het journaal van elke speler zetten.',
      },
      logSize: {
        label: 'Grootte logboek',
        desc: 'Hoeveel worpen het Logboek geheime worpen toont.',
      },
      deathSaveRecord: {
        label: 'Doodsworpen vastleggen',
        desc: 'D&D 5e: de vakjes voor doodsworpen op het blad aanvinken, zodat DeathTracker of HealthColors ze tellen. De stervende speler kan de vakjes zien.',
        options: { sheet: 'Op het blad', off: 'Alleen kaart' },
      },
      deathSavePrompt: {
        label: 'Melden als een spelerspersonage stervende is',
        desc: 'Met DeathTracker: de GM een doodsworpknop fluisteren als een spelerspersonage begint te sterven.',
      },
      deathSaveTurn: {
        label: 'Melden aan het begin van de beurt',
        desc: 'Met DeathTracker: de GM een doodsworpknop fluisteren als een stervend personage aan de beurt is.',
      },
      triggerOnce: {
        label: 'Triggers gaan af',
        desc: 'De standaard voor nieuwe triggers.',
        options: {
          each: 'Eén keer per personage',
          first: 'Alleen het eerste personage',
          always: 'Elke keer',
        },
      },
      showReadyMessage: {
        label: 'Klaar-bericht tonen bij laden',
        desc: 'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
    },
    help: {
      menu: 'Het menu openen.',
      roll: 'Gooien voor de geselecteerde token(s) of je personage, bijv. ‘roll skill stealth --dc 15 --ssr’.',
      ids: 'Gooien voor deze tokens of personages in plaats van de geselecteerde.',
      dice: 'Gewone dobbelstenen in het geheim gooien, bijv. ‘dice 2d6+1 --ssr’.',
      group: 'GM: gooien voor elk aangevinkt groepslid; één groepskaart met geslaagd of mislukt.',
      party: 'GM: de handout Groep openen om aan te vinken wie meedoet aan groepsworpen.',
      deathsaves:
        'GM: geheime doodsworpen voor iedereen die stervende is (DeathTracker), of voor de geselecteerde tokens.',
      reveal: 'GM: een geheime worp aan de gooier tonen, of aan iedereen met ‘all’.',
      reroll: 'GM: opnieuw gooien met dezelfde keuzes.',
      log: 'GM: de handout Logboek geheime worpen openen (‘clear’ maakt het leeg).',
      tray: 'GM: de handouts Geheime en Supergeheime dobbelbak maken.',
      triggerSet: 'GM: de geselecteerde token(s) tot valtrigger maken.',
      trigger: 'GM: triggers verwijderen, tonen of resetten.',
      check: 'GM: controleren of dit spel de eigen geheime kaarten van Roll20 toont.',
      set: 'GM: instellingen tonen of wijzigen.',
      status: 'GM: versie, ondersteuning geheime worpen en andere gevonden Mods.',
      journal: 'GM: de handouts opnieuw maken.',
      help: 'Deze lijst tonen.',
    },
    deck: {
      subtitle: 'Command Deck',
      rollsDesc: 'Geheime worpen voor de geselecteerde tokens, de groep of de stervenden.',
      diceTitle: 'Dobbelstenen',
      diceDesc: 'Gewone dobbelstenen, geheim of supergeheim, en de dobbelbakken.',
      partyTitle: 'Groep en logboek',
      partyDesc: 'Wie meedoet aan groepsworpen, en elke geheime worp tot nu toe.',
      triggersTitle: 'Triggers',
      triggersDesc: 'Valtokens die gooien voor wie erop stapt.',
      toolsDesc: 'Instellingen, de controle geheime worpen, status en help.',
      footer: 'De volledige uitleg staat in de handout ‘{help}’.',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Geheime en supergeheime worpen voor elk spel',
      footer: 'Knoppen voor elk commando staan in de handout ‘{deck}’.',
      overview: {
        heading: 'Overzicht',
        body: 'GMEyesOnly maakt de geheime worpen (/sr) en supergeheime worpen (/ssr) van Roll20 makkelijk: menu’s voor reddingsworpen, eigenschapsproeven, vaardigheden en doodsworpen lezen de modifier van het blad, de GM ziet of een worp de DC haalt, worpen kunnen later onthuld worden, en een logboek bewaart ze allemaal. Groepsworpen, dobbelbakken en valtriggers zitten erbij. Het werkt met elk spel: D&D 5e (bladen uit 2014 en 2024) en Pathfinder 2e hebben hun worpen ingebouwd, en gewone dobbelstenen werken overal.',
      },
      quickStart: {
        heading: 'Snel aan de slag',
        steps: [
          'Typ !eyesonly (of open het Command Deck) en klik op ‘Controle’. De controle laat zien of dit spel de geheime worpkaarten van Roll20 heeft.',
          'Selecteer een token en klik op ‘Gooi voor selectie’: kies eerst een soort worp, dan de worp en dan de opties.',
          'Spelers typen !eyesonly om voor hun eigen personages te gooien.',
          'Voor een groepsworp open je ‘Groep’, vink je aan wie meedoet en klik je op een worp.',
          'Klik op een kaart op ‘Onthullen’ zodra het moment daar is.',
        ],
      },
      cards: {
        heading: 'Wat de GM ziet',
        points: [
          'Elke worp gaat als echte /sr of /ssr de deur uit; in spellen die dat ondersteunen ziet de GM dus de eigen geheime kaart van Roll20.',
          'Als er iets is dat de kaart van Roll20 niet kan tonen (een DC, geslaagd of mislukt, een groepsworp, een doodsworp), volgt een korte GM-regel met de uitkomst en een Onthullen-knop.',
          'In spellen op de Legacy-client van Roll20 verschijnen geheime worpen helemaal niet, dus stuurt GMEyesOnly in plaats daarvan zijn eigen kaart met de worp. Tot de controle is uitgevoerd stuurt het ook zijn eigen kaart, zodat er niets verloren gaat.',
          'Een speler die geheim gooit, ziet ‘Je hebt een geheime worp naar de GM gestuurd’, net als in Roll20. Een supergeheime worp toont de speler niets.',
          'Geheime worpen die met de hand getypt zijn, of gedaan met de Dice Roller van Roll20 of token-reacties, komen ook in het logboek.',
        ],
      },
      players: {
        heading: 'Spelers',
        points: [
          'Spelers gooien voor personages die ze besturen, via !eyesonly of de geheime dobbelbak.',
          'Spelers gooien geheim; supergeheime worpen zijn voorbehouden aan de GM, tenzij ‘Spelers mogen supergeheim gooien’ aan staat.',
          'Modifiers komen van het blad, dus spelers hoeven geen attribuutnamen te kennen.',
        ],
      },
      group: {
        heading: 'Groepsworpen',
        points: [
          'De handout Groep toont elk spelerspersonage (bestuurd door een speler, of een spelerspersonage volgens het blad) met een vinkvakje. Klik op een naam om die aan of uit te vinken; ‘Alle’, ‘Geen’ en ‘Spelerspagina’ vinken ze allemaal tegelijk aan of uit.',
          'Klik op een worp in de handout Groep, of op ‘Groepsworp’ in het menu, om voor iedereen die aangevinkt is te gooien. Eén groepskaart toont elk totaal en of het geslaagd of mislukt is.',
          'Onthullen kan met ‘Aan elke speler onthullen’, met ‘Aan iedereen onthullen’ of rij voor rij. Bij ‘Aan elke speler onthullen’ ziet elke speler alleen zijn eigen worp en krijgt de GM één samenvatting.',
          'Wie meerdere tokens selecteert en gooit, krijgt ook een groepskaart.',
          'Passieve Waarneming en de andere passieve waarden hebben geen dobbelstenen nodig.',
        ],
      },
      deathSaves: {
        heading: 'Doodsworpen',
        points: [
          'Doodsworpen in D&D 5e: 10 of hoger slaagt, een natuurlijke 1 telt als twee mislukkingen, een natuurlijke 20 brengt het personage terug met 1 hitpoint. Drie successen: stabiel; drie mislukkingen: dood.',
          'Met ‘Doodsworpen vastleggen’ aan vinkt GMEyesOnly de vakjes op het blad aan, en DeathTracker of HealthColors tellen ze zoals gewoonlijk. De stervende speler kan de vakjes op zijn blad zien.',
          'Met DeathTracker geïnstalleerd krijgt de GM een doodsworpknop als een spelerspersonage begint te sterven, en !eyesonly deathsaves gooit voor iedereen die stervende is.',
          'Pathfinder 2e: de herstelproef gebruikt DC 10 + de waarde Stervende; pas Stervende daarna aan op het blad.',
        ],
      },
      trays: {
        heading: 'Dobbelbakken',
        points: [
          'De supergeheime dobbelbak (alleen GM) en de geheime dobbelbak zijn ingedeeld zoals de Dice Roller van Roll20: één klik gooit 1 tot 6 van elke dobbelsteen.',
          'De Dice Roller van Roll20 heeft geen tabblad voor supergeheime worpen; de supergeheime dobbelbak vult dat gat.',
          'De geheime dobbelbak bereikt spelers alleen als ‘Spelers krijgen de geheime dobbelbak’ aan staat.',
          'De knoppen onder het raster openen het worpmenu voor het geselecteerde token.',
        ],
      },
      triggers: {
        heading: 'Valtriggers',
        points: [
          'Selecteer een token (een verborgen token op de GM-laag werkt goed) en voer !eyesonly trigger set save dex --dc 13 uit.',
          'Als het token van een spelerspersonage erin stopt, gooit GMEyesOnly supergeheim voor dat personage en fluistert de GM het resultaat.',
          '--once each: elk personage gooit één keer; --once first: alleen het eerste personage; --once always: elke keer dat een token binnenkomt.',
          '--radius 2 gebruikt een cirkel van 2 rastervakken rond de trigger in plaats van zijn eigen grootte.',
          'Bewegingen met TokenMod worden ook gezien.',
        ],
      },
      systems: {
        heading: 'Spelsystemen',
        points: [
          'D&D 5e, bladen uit 2014 en 2024: reddingsworpen, eigenschapsproeven, alle 18 vaardigheden, passieve Waarneming, Onderzoek en Inzicht, doodsworpen, initiatief en concentratie, met voordeel en nadeel.',
          'Pathfinder 2e (Roll20-blad): reddingsworpen, Waarneming, vaardigheden en elke Kennis-vaardigheid, vlakke proeven en herstelproeven, met vier graden van succes.',
          'Algemeen: d20 + modifier, d100 onder een doel, 2d6, 3d6 en X op 6, voor elk spel zonder bladondersteuning.',
          '‘Automatisch’ kiest op basis van het blad van elk personage; de instelling Spelsysteem legt er één vast voor het hele spel.',
        ],
      },
      handouts: {
        heading: 'Handouts',
        colName: 'Handout',
        colDesc: 'Waarvoor het dient',
        party: 'Alleen GM: vinkvakjes voor groepsworpen, en de knoppen voor groepsworpen.',
        superTray: 'Alleen GM: dobbelraster voor supergeheime worpen.',
        tray: 'Dobbelraster voor geheime worpen; in het journaal van spelers als de GM het toestaat.',
        log: 'Alleen GM: de nieuwste geheime worpen, met Onthullen-knoppen.',
        deck: 'Alleen GM: knoppen voor elk commando.',
      },
      mods: {
        heading: 'Samen met andere Mods',
        points: [
          'DeathTracker: doodsworpknoppen voor de stervenden, en doodsworpen op het blad worden meteen geteld.',
          'HealthColors: doodsworpen op het blad worden zoals gewoonlijk geteld.',
          'TokenMod: trigger-tokens zien bewegingen met TokenMod.',
          'Andere Mods kunnen geheim gooien via GMEyesOnly.roll() en elke worp horen met GMEyesOnly.onRoll(); zie de README.',
        ],
      },
      commands: {
        heading: 'Commando’s',
        intro:
          'Elk commando begint met !eyesonly. Vlaggen: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        intro: 'Wijzig instellingen met !eyesonly set, of via de knop Instellingen.',
        colKey: 'Sleutel',
        colName: 'Instelling',
        colDesc: 'Wat het doet',
      },
      troubleshooting: {
        heading: 'Problemen oplossen',
        points: [
          'Er verschijnt geen geheime kaart van Roll20: het spel draait misschien op de Legacy-client. Voer de controle uit (!eyesonly check); GMEyesOnly stuurt dan zijn eigen kaarten.',
          'Een modifier toont +0: het blad heeft die waarde niet. De kaart zegt ‘Niet gevonden op het blad’.',
          'Bladen voor D&D 2024 hebben de sandbox nodig die getSheetItem ondersteunt (API-server v1.5 of Experimental).',
          'Roll20 kan nog steeds zijn chatgeluid afspelen als er een supergeheime worp binnenkomt.',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Kies de taal met !eyesonly set language <code>.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Naam in eigen taal',
        switch: 'Klik op een code om naar die taal over te schakelen.',
      },
      credits: {
        heading: 'Credits',
        maintainer: 'Geschreven door',
        thanks: 'Met dank aan Hellion voor het idee.',
      },
    },
  };

  const TRANSLATION$h = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Secret Roll',
      secretRoll: 'Secret Roll',
      superSecretRoll: 'Super-Secret Roll',
      revealed: 'Secret Roll Revealed',
      group: 'Group Roll: {roll}',
      groupRevealed: 'Group Roll Revealed: {roll}',
      check: 'Secret Roll Check',
      deathSave: 'Death Save',
      trigger: 'Trigger',
      triggers: 'Triggers',
      settings: 'GMEyesOnly Settings',
      status: 'GMEyesOnly Status',
      help: 'GMEyesOnly Commands',
      party: 'Party',
      log: 'Secret Rolls Log',
      trays: 'Dice Trays',
      journal: 'Handouts',
    },
    welcome: {
      body: "**GMEyesOnly {version}** is ready. Open the menu to make secret rolls, or run the check to see whether this game shows Roll20's own secret roll cards.",
    },
    ready: {
      body: '**GMEyesOnly {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    menu: {
      rolls: 'Secret rolls',
      tools: 'Tools',
      pickCharacter: 'Who is rolling?',
      noCharacters: 'You do not control any characters. Select a token you control, or ask the GM.',
      rollingFor: 'Rolling for **{who}**.',
      optionsFor: '**{roll}** for **{who}**.',
      theParty: 'the party',
      pack: 'Rolls from: {pack}',
    },
    groups: {
      save: 'Saves',
      ability: 'Ability Checks',
      skill: 'Skills',
      passive: 'Passive',
      other: 'Death Save and Other',
      check: 'Dice',
      flat: 'Flat Checks',
    },
    rollLabels: {
      save: '{name} save',
      ability: '{name} check',
      lore: 'Lore: {name}',
    },
    rollNames: {
      str: 'Strength',
      dex: 'Dexterity',
      con: 'Constitution',
      int: 'Intelligence',
      wis: 'Wisdom',
      cha: 'Charisma',
      acrobatics: 'Acrobatics',
      animal_handling: 'Animal Handling',
      arcana: 'Arcana',
      athletics: 'Athletics',
      deception: 'Deception',
      history: 'History',
      insight: 'Insight',
      intimidation: 'Intimidation',
      investigation: 'Investigation',
      medicine: 'Medicine',
      nature: 'Nature',
      perception: 'Perception',
      performance: 'Performance',
      persuasion: 'Persuasion',
      religion: 'Religion',
      sleight_of_hand: 'Sleight of Hand',
      stealth: 'Stealth',
      survival: 'Survival',
      crafting: 'Crafting',
      diplomacy: 'Diplomacy',
      occultism: 'Occultism',
      society: 'Society',
      thievery: 'Thievery',
      fortitude: 'Fortitude',
      reflex: 'Reflex',
      will: 'Will',
      passive_perception: 'Passive Perception',
      passive_investigation: 'Passive Investigation',
      passive_insight: 'Passive Insight',
      death: 'Death save',
      initiative: 'Initiative',
      concentration: 'Concentration',
      flat_concealed: 'Flat check (concealed, DC 5)',
      flat_hidden: 'Flat check (hidden, DC 11)',
      flat_persistent: 'Flat check (persistent damage, DC 15)',
      flat_custom: 'Flat check',
      recovery: 'Recovery check',
      check_d20: 'd20 + modifier',
      check_d100: 'd100 under target',
      check_2d6: '2d6 + modifier',
      check_3d6: '3d6 under target',
      check_xin6: 'X in 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Advantage',
      dis: 'Disadvantage',
    },
    modes: {
      sr: 'Secret',
      ssr: 'Super-secret',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Critical success',
      success: 'Success',
      failure: 'Failure',
      critFailure: 'Critical failure',
      revive: 'Natural 20: back on their feet',
      twoFailures: 'Natural 1: two failures',
    },
    flags: {
      nat20: 'natural 20',
      nat1: 'natural 1',
    },
    card: {
      character: 'Character',
      roll: 'Roll',
      dice: 'Dice',
      modifier: 'Modifier',
      total: 'Total',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Passive',
      noDice: 'No dice: the sheet value',
      noResult: 'Roll20 did not return a result. Try again, or check the dice.',
      notOnSheet: 'Not found on the sheet: rolled with +0.',
      supportUnknown:
        "This card is here because Roll20's own secret card may not show in this game.",
      revealedTo: 'Shown to {count} player(s).',
      revealedNobody: 'No player controls this character, so only the GM saw it.',
    },
    player: {
      sent: 'You have sent a secret roll to the GM',
    },
    group: {
      passes: '{passes} of {total} passed.',
      skipped: 'No such roll for: {names}',
      revealedTo: 'Shown to the players of: {names}',
      revealedNobody: 'No player controls: {names}',
    },
    death: {
      prompt: '**{name}** is dying.',
      count: 'Death saves: **{s}** successes, **{f}** failures.',
      stable: '**{name}** is stable.',
      dead: '**{name}** has died.',
      revive: '**{name}** rolled a natural 20 and regains 1 hit point.',
      written: 'Written to the sheet.',
      notWritten: 'Not written to the sheet (setting "Record death saves").',
      nobody: 'Nobody is dying. Select tokens to roll death saves for them.',
      recovered: '**{name}** is no longer dying (Dying {from} → 0).',
      dyingNow: '**{name}**: Dying {from} → {to}.',
      recoveryManual: 'Change the Dying value on the sheet.',
    },
    check: {
      intro:
        "Click the button below. It sends a tiny secret roll **from your own browser**, which shows whether this game has Roll20's secret rolls.",
      legacyHint:
        'If Roll20 says **Unrecognized command**, this game is on the Legacy client: click **Legacy client**. GMEyesOnly then always sends its own card.',
      works:
        'Secret rolls work in this game. GMEyesOnly now leaves the cards to Roll20 and only adds DC, outcome and Reveal when there is something to add.',
      learned:
        "A secret roll typed in this game reached GMEyesOnly, so Roll20's own secret cards show here. GMEyesOnly will stop repeating them.",
      recorded: 'Secret roll support: **{status}**.',
      status: 'Secret roll support: **{status}**.',
    },
    support: {
      unknown: 'not checked yet',
      yes: 'Roll20 shows secret cards',
      no: 'Legacy client: GMEyesOnly shows its own cards',
      since: '{status} (since {date})',
    },
    party: {
      title: 'Party',
      intro:
        'Tick who takes part in group rolls, then pick a roll below. Each roll asks for a DC (leave it empty for none).',
      none: 'No player characters yet: a character counts once a player controls it or its sheet is a player character sheet.',
      mode: 'Group rolls are',
      packNote: 'Rolls from: {pack}',
      open: 'The party list and group roll buttons are in the handout:',
    },
    tray: {
      title: 'Secret Dice Tray',
      superTitle: 'Super-Secret Dice Tray',
      intro:
        'Click to roll in secret: the GM sees the result; you see "You have sent a secret roll to the GM".',
      superIntro:
        "Super-secret rolls: nobody but the GM knows they happened. Roll20's own Dice Roller has no Super-Secret tab.",
      advantage: 'Advantage',
      disadvantage: 'Disadvantage',
      modifier: '+ modifier',
      custom: 'Other dice…',
      forSelected: 'Roll for the selected token',
      shared: 'Players can see the Secret Dice Tray.',
      notShared:
        'Only the GM sees the trays. Turn on "Players get the Secret Dice Tray" to share the Secret one.',
    },
    log: {
      title: 'Secret Rolls Log',
      subtitle: 'newest first, up to {count}',
      empty: 'No secret rolls yet.',
      time: 'Time (UTC)',
      who: 'Who',
      roll: 'Roll',
      total: 'Total',
      dc: 'DC',
      outcome: 'Outcome',
      revealed: 'Revealed',
      yes: 'yes',
    },
    trigger: {
      set: '{count} trigger(s) set.',
      cleared: '{count} trigger(s) removed.',
      reset: '{count} trigger(s) ready again.',
      none: 'No triggers yet.',
      howTo:
        'Select a token (a hidden one on the GM layer works well), then: !eyesonly trigger set save dex --dc 13',
      fired: 'Trigger: **{area}**',
      noRoll: '**{name}** set off a trigger, but their sheet has no roll "{roll}".',
      unnamed: 'unnamed trigger',
      spent: 'spent',
      once_each: 'once per character',
      once_first: 'first character only',
      once_always: 'every time',
      firedCount: 'rolled {count}×',
    },
    status: {
      version: 'Version',
      support: 'Secret roll support',
      pack: 'System',
      partyPack: 'Party rolls from',
      triggers: 'Triggers',
      mods: 'Other Mods found',
      noMods: 'none',
    },
    journal: {
      rebuilt: 'Help, Command Deck, Party, Log and Dice Tray handouts rebuilt.',
    },
    values: {
      on: 'On',
      off: 'Off',
    },
    prompts: {
      dc: 'DC (empty for none)',
      modifier: 'Extra modifier',
      dice: 'Dice (for example 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Roll for selected',
      groupRoll: 'Group roll',
      party: 'Party',
      deathSaves: 'Death saves',
      deathSave: 'Secret death save',
      deathSaveSuper: 'Super-secret',
      dice: 'Dice',
      diceSecret: 'Secret dice',
      diceSuper: 'Super-secret dice',
      trays: 'Dice trays',
      log: 'Log',
      triggers: 'Triggers',
      triggerReset: 'Reset all triggers',
      settings: 'Settings',
      help: 'Help',
      status: 'Status',
      check: 'Check',
      checkNow: 'Check secret rolls',
      legacy: 'Legacy client',
      works: 'It worked',
      reveal: 'Reveal',
      revealShort: 'Reveal',
      revealAll: 'Reveal to all',
      revealAllPlayers: 'Reveal to each player',
      reroll: 'Re-roll',
      extraMod: '+ modifier',
      back: 'Back',
      all: 'All',
      none: 'None',
      playersPage: "Players' page",
      clearLog: 'Clear log',
      reset: 'Reset',
      remove: 'Remove',
      hideReady: 'Hide at load',
    },
    errors: {
      internal: 'Something went wrong. The API console has the details.',
      gmOnly: 'Only the GM can do that.',
      noTarget: 'Who is rolling?',
      noTargetHint: 'Select a token you control, or open the menu with !eyesonly.',
      rollUsage: 'Say which roll: a group and a roll.',
      unknownRoll: 'Unknown roll: {roll}',
      unknownRollHint: 'Open the menu with !eyesonly to see the rolls for this sheet.',
      unknownGroup: 'Unknown kind of roll: {group}',
      badDice: 'Those dice cannot be rolled: {dice}',
      badDiceHint: 'Use dice like 1d20+3, 2d20kh1, 4d6 or 3dF.',
      badSetting: 'Cannot set {key} to "{value}".',
      badSettingHint: 'Open the settings with !eyesonly set.',
      badSupport: 'Use: !eyesonly support yes, no or unknown.',
      rollGone: 'That roll is no longer kept.',
      cannotReroll: 'That roll cannot be rolled again.',
      nobodyRolled: 'Nobody could make that roll.',
      nobodyRolledHint: 'Tick party members in the Party handout (!eyesonly party).',
      noDeathSave: '{name} has no death save on this sheet.',
      triggerUsage: 'Select the trigger token(s) and say which roll.',
      unknownCommand: 'Unknown command: {command}',
      groupDeath: 'Death saves are rolled for the dying: use Death saves.',
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'Language for menus, cards and handouts.',
      },
      pack: {
        label: 'Game system',
        desc: "Which rolls the menus offer. Auto picks by each character's sheet.",
        options: {
          auto: 'Auto (by sheet)',
          generic: 'Generic dice',
          dnd5e: 'D&D 5e (2014 and 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Default roll',
        desc: 'Secret or super-secret, for rolls that do not say.',
        options: { sr: 'Secret', ssr: 'Super-secret' },
      },
      playerSuperSecret: {
        label: 'Players may roll super-secret',
        desc: 'Off: players only make secret rolls, as a player who knows a roll happened defeats a super-secret one.',
      },
      askDc: {
        label: 'Ask for a DC',
        desc: 'Every roll, group rolls only, or never. Only the GM is asked.',
        options: { always: 'Every roll', group: 'Group rolls', never: 'Never' },
      },
      askOptions: {
        label: 'Show the options step',
        desc: 'Advantage, extra modifier, secret or super-secret before each roll. Off: roll at once.',
      },
      revealEvery: {
        label: 'Reveal button on every roll',
        desc: 'Add a GM line with Reveal even when there is no DC (games where Roll20 shows its own card).',
      },
      revealTo: {
        label: 'Reveal shows to',
        desc: "The roller and the character's players, or everyone.",
        options: { roller: 'The roller', all: 'Everyone' },
      },
      showDcOnReveal: {
        label: 'Show the DC on reveal',
        desc: 'Include the DC and the outcome when a roll is revealed.',
      },
      groupRoll20Cards: {
        label: "Group rolls show Roll20's cards",
        desc: 'Off: a group roll sends one group card instead of one Roll20 card per character.',
      },
      playerTray: {
        label: 'Players get the Secret Dice Tray',
        desc: "Put the Secret Dice Tray handout in every player's journal.",
      },
      logSize: {
        label: 'Log size',
        desc: 'How many rolls the Secret Rolls Log shows.',
      },
      deathSaveRecord: {
        label: 'Record death saves',
        desc: 'D&D 5e: tick the death save boxes on the sheet, so DeathTracker or HealthColors count them. The dying player can see the boxes.',
        options: { sheet: 'On the sheet', off: 'Card only' },
      },
      deathSavePrompt: {
        label: 'Prompt when a PC is dying',
        desc: 'With DeathTracker: whisper the GM a death save button when a player character starts dying.',
      },
      deathSaveTurn: {
        label: 'Prompt at the start of their turn',
        desc: "With DeathTracker: whisper the GM a death save button when a dying character's turn comes up.",
      },
      triggerOnce: {
        label: 'Triggers roll',
        desc: 'The default for new triggers.',
        options: {
          each: 'Once per character',
          first: 'First character only',
          always: 'Every time',
        },
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      },
    },
    help: {
      menu: 'Open the menu.',
      roll: 'Roll for the selected token(s) or your character, e.g. "roll skill stealth --dc 15 --ssr".',
      ids: 'Roll for these tokens or characters instead of the selected ones.',
      dice: 'Roll plain dice secretly, e.g. "dice 2d6+1 --ssr".',
      group: 'GM: roll for every ticked party member; one group card with pass or fail.',
      party: 'GM: open the Party handout to tick who takes part in group rolls.',
      deathsaves:
        'GM: secret death saves for everyone dying (DeathTracker), or for the selected tokens.',
      reveal: 'GM: show a secret roll to its roller, or to everyone with "all".',
      reroll: 'GM: roll it again with the same choices.',
      log: 'GM: open the Secret Rolls Log handout ("clear" empties it).',
      tray: 'GM: build the Secret and Super-Secret Dice Tray handouts.',
      triggerSet: 'GM: make the selected token(s) a trap trigger.',
      trigger: 'GM: remove, list or reset triggers.',
      check: "GM: check whether this game shows Roll20's own secret cards.",
      set: 'GM: show or change settings.',
      status: 'GM: version, secret roll support and other Mods found.',
      journal: 'GM: rebuild the handouts.',
      help: 'Show this list.',
    },
    deck: {
      subtitle: 'Command Deck',
      rollsDesc: 'Secret rolls for the selected tokens, the party or the dying.',
      diceTitle: 'Dice',
      diceDesc: 'Plain dice, secret or super-secret, and the dice trays.',
      partyTitle: 'Party and log',
      partyDesc: 'Who takes part in group rolls, and every secret roll so far.',
      triggersTitle: 'Triggers',
      triggersDesc: 'Trap tokens that roll for whoever steps on them.',
      toolsDesc: 'Settings, the secret roll check, status and help.',
      footer: 'Full instructions are in the "{help}" handout.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Secret and super-secret rolls for any game',
      footer: 'Buttons for every command are in the "{deck}" handout.',
      overview: {
        heading: 'Overview',
        body: "GMEyesOnly makes Roll20's Secret Rolls (/sr) and Super-Secret Rolls (/ssr) easy: menus for saves, ability checks, skills and death saves read the modifier from the sheet, the GM sees pass or fail against a DC, rolls can be revealed later, and a log keeps them all. Group rolls, dice trays and trap triggers are included. It works with any game: D&D 5e (2014 and 2024 sheets) and Pathfinder 2e have their rolls built in, and plain dice work everywhere.",
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          "Type !eyesonly (or open the Command Deck) and click Check. The check shows whether this game has Roll20's secret roll cards.",
          'Select a token and click Roll for selected: pick a kind of roll, then the roll, then the options.',
          'Players type !eyesonly to roll for their own characters.',
          'For a party roll, open Party, tick who takes part and click a roll.',
          'Click Reveal on a card when the moment comes.',
        ],
      },
      cards: {
        heading: 'What the GM sees',
        points: [
          "Every roll is sent as a real /sr or /ssr, so in games that have them the GM sees Roll20's own secret card.",
          "When there is something Roll20's card cannot show (a DC, pass or fail, a group roll, a death save), a short GM line follows it with the outcome and a Reveal button.",
          "In games on Roll20's Legacy client, secret rolls do not show at all, so GMEyesOnly sends its own card with the roll instead. Until the check has been run, it sends its own card too, so nothing is lost.",
          'A player who makes a secret roll sees "You have sent a secret roll to the GM", as in Roll20. A super-secret roll shows the player nothing.',
          "Secret rolls typed by hand, or made with Roll20's Dice Roller or token Reactions, are logged too.",
        ],
      },
      players: {
        heading: 'Players',
        points: [
          'Players roll for characters they control, from !eyesonly or the Secret Dice Tray.',
          'Players make secret rolls; super-secret rolls are for the GM unless "Players may roll super-secret" is on.',
          'Modifiers come from the sheet, so players do not need to know attribute names.',
        ],
      },
      group: {
        heading: 'Group rolls',
        points: [
          "The Party handout lists every player character (controlled by a player, or a player character on its sheet) with a tick box. Click a name to tick or untick it; All, None and Players' page set them all.",
          'Click a roll in the Party handout, or Group roll in the menu, to roll for everyone ticked. One group card shows each total and pass or fail.',
          'Reveal to each player, Reveal to all, or reveal one row at a time. With Reveal to each player, each player sees only their own roll, and the GM gets one summary.',
          'Selecting several tokens and rolling also makes a group card.',
          'Passive Perception and the other passive values need no dice.',
        ],
      },
      deathSaves: {
        heading: 'Death saves',
        points: [
          'D&D 5e death saves: 10 or more succeeds, a natural 1 counts as two failures, a natural 20 brings the character back with 1 hit point. Three successes: stable; three failures: dead.',
          'With "Record death saves" on, GMEyesOnly ticks the sheet\'s boxes, and DeathTracker or HealthColors count them as usual. The dying player can see the boxes on their sheet.',
          'With DeathTracker installed, the GM gets a death save button when a player character starts dying, and !eyesonly deathsaves rolls for everyone dying.',
          'Pathfinder 2e: the recovery check uses DC 10 + the Dying value; change Dying on the sheet afterwards.',
        ],
      },
      trays: {
        heading: 'Dice trays',
        points: [
          "The Super-Secret Dice Tray (GM only) and the Secret Dice Tray are laid out like Roll20's Dice Roller: one click rolls 1 to 6 of any die.",
          "Roll20's Dice Roller has no Super-Secret tab; the Super-Secret Dice Tray fills that gap.",
          'The Secret Dice Tray reaches players only when "Players get the Secret Dice Tray" is on.',
          'The buttons under the grid open the roll menu for the selected token.',
        ],
      },
      triggers: {
        heading: 'Trap triggers',
        points: [
          'Select a token (a hidden token on the GM layer works well) and run !eyesonly trigger set save dex --dc 13.',
          "When a player character's token stops inside it, GMEyesOnly rolls super-secretly for them and whispers the GM the result.",
          '--once each: every character rolls once; --once first: only the first character; --once always: every time a token enters.',
          '--radius 2 uses a circle of 2 grid squares around the trigger instead of its own size.',
          'Moves made with TokenMod are seen too.',
        ],
      },
      systems: {
        heading: 'Game systems',
        points: [
          'D&D 5e, 2014 and 2024 sheets: saves, ability checks, all 18 skills, passive Perception, Investigation and Insight, death saves, initiative and concentration, with advantage and disadvantage.',
          'Pathfinder 2e (Roll20 sheet): saves, Perception, skills and every Lore, flat checks, and recovery checks, with four degrees of success.',
          'Generic: d20 + modifier, d100 under a target, 2d6, 3d6 and X in 6, for any game with no sheet support.',
          "Auto picks by each character's sheet; the Game system setting fixes one for the whole game.",
        ],
      },
      handouts: {
        heading: 'Handouts',
        colName: 'Handout',
        colDesc: 'What it is for',
        party: 'GM only: tick boxes for group rolls, and the group roll buttons.',
        superTray: 'GM only: dice grid for super-secret rolls.',
        tray: "Dice grid for secret rolls; in players' journals when the GM allows it.",
        log: 'GM only: the newest secret rolls, with Reveal buttons.',
        deck: 'GM only: buttons for every command.',
      },
      mods: {
        heading: 'Working with other Mods',
        points: [
          'DeathTracker: death save buttons for the dying, and death saves on the sheet are counted at once.',
          'HealthColors: death saves written to the sheet are counted as usual.',
          'TokenMod: trigger tokens see moves made with TokenMod.',
          'Other Mods can roll secretly through GMEyesOnly.roll() and hear every roll with GMEyesOnly.onRoll(); see the README.',
        ],
      },
      commands: {
        heading: 'Commands',
        intro:
          'Every command starts with !eyesonly. Flags: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro: 'Change settings with !eyesonly set, or from the Settings button.',
        colKey: 'Key',
        colName: 'Setting',
        colDesc: 'What it does',
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'No Roll20 secret card shows: the game may be on the Legacy client. Run the check (!eyesonly check); GMEyesOnly then sends its own cards.',
          'A modifier shows +0: the sheet does not have that value. The card says "Not found on the sheet".',
          'D&D 2024 sheets need the sandbox that supports getSheetItem (API server v1.5 or Experimental).',
          'Roll20 may still play its chat sound when a super-secret roll arrives.',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Choose the language with !eyesonly set language <code>.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
        switch: 'Click a code to switch to that language.',
      },
      credits: {
        heading: 'Credits',
        maintainer: 'Written by',
        thanks: 'Thanks to Hellion for the idea.',
      },
    },
  };

  const TRANSLATION$g = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Salainen heitto',
      secretRoll: 'Salainen heitto',
      superSecretRoll: 'Supersalainen heitto',
      revealed: 'Salainen heitto paljastettu',
      group: 'Ryhmäheitto: {roll}',
      groupRevealed: 'Ryhmäheitto paljastettu: {roll}',
      check: 'Salaisten heittojen tarkistus',
      deathSave: 'Kuolemanheitto',
      trigger: 'Laukaisin',
      triggers: 'Laukaisimet',
      settings: 'GMEyesOnly-asetukset',
      status: 'GMEyesOnly-tila',
      help: 'GMEyesOnly-komennot',
      party: 'Seurue',
      log: 'Salaisten heittojen loki',
      trays: 'Noppa-alustat',
      journal: 'Monisteet',
    },
    welcome: {
      body: '**GMEyesOnly {version}** on valmis. Avaa valikko tehdäksesi salaisia heittoja, tai suorita tarkistus nähdäksesi, näyttääkö tämä peli Roll20:n omat salaisten heittojen kortit.',
    },
    ready: {
      body: '**GMEyesOnly {version}** on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    menu: {
      rolls: 'Salaiset heitot',
      tools: 'Työkalut',
      pickCharacter: 'Kuka heittää?',
      noCharacters:
        'Et hallitse yhtään hahmoa. Valitse hallitsemasi token tai kysy pelinjohtajalta.',
      rollingFor: 'Heitetään hahmolle **{who}**.',
      optionsFor: '**{roll}** hahmolle **{who}**.',
      theParty: 'seurue',
      pack: 'Heitot järjestelmästä: {pack}',
    },
    groups: {
      save: 'Pelastusheitot',
      ability: 'Ominaisuudet',
      skill: 'Taidot',
      passive: 'Passiiviset',
      other: 'Kuolemanheitto ja muut',
      check: 'Nopat',
      flat: 'Tasaheitot',
    },
    rollLabels: {
      save: 'Pelastusheitto: {name}',
      ability: 'Ominaisuusheitto: {name}',
      lore: 'Tietämys: {name}',
    },
    rollNames: {
      str: 'Voima',
      dex: 'Ketteryys',
      con: 'Kestävyys',
      int: 'Älykkyys',
      wis: 'Viisaus',
      cha: 'Karisma',
      acrobatics: 'Akrobatia',
      animal_handling: 'Eläinten käsittely',
      arcana: 'Mystiikka',
      athletics: 'Atletiikka',
      deception: 'Harhautus',
      history: 'Historia',
      insight: 'Ihmistuntemus',
      intimidation: 'Pelottelu',
      investigation: 'Tutkiminen',
      medicine: 'Lääkintä',
      nature: 'Luonto',
      perception: 'Havaitseminen',
      performance: 'Esiintyminen',
      persuasion: 'Suostuttelu',
      religion: 'Uskonto',
      sleight_of_hand: 'Näppäryys',
      stealth: 'Hiiviskely',
      survival: 'Selviytyminen',
      crafting: 'Käsityö',
      diplomacy: 'Diplomatia',
      occultism: 'Okkultismi',
      society: 'Yhteiskunta',
      thievery: 'Varastelu',
      fortitude: 'Sitkeys',
      reflex: 'Refleksit',
      will: 'Tahto',
      passive_perception: 'Passiivinen havaitseminen',
      passive_investigation: 'Passiivinen tutkiminen',
      passive_insight: 'Passiivinen ihmistuntemus',
      death: 'Kuolemanheitto',
      initiative: 'Aloite',
      concentration: 'Keskittyminen',
      flat_concealed: 'Tasaheitto (peitetty, DC 5)',
      flat_hidden: 'Tasaheitto (piilossa, DC 11)',
      flat_persistent: 'Tasaheitto (jatkuva vahinko, DC 15)',
      flat_custom: 'Tasaheitto',
      recovery: 'Toipumisheitto',
      check_d20: 'd20 + muunnin',
      check_d100: 'd100 tavoitteen alle',
      check_2d6: '2d6 + muunnin',
      check_3d6: '3d6 tavoitteen alle',
      check_xin6: 'X kuudesta',
    },
    rollModes: {
      normal: 'Tavallinen',
      adv: 'Etu',
      dis: 'Haitta',
    },
    modes: {
      sr: 'Salainen',
      ssr: 'Supersalainen',
      ssrShort: 'supersalainen',
    },
    outcomes: {
      critSuccess: 'Kriittinen onnistuminen',
      success: 'Onnistuminen',
      failure: 'Epäonnistuminen',
      critFailure: 'Kriittinen epäonnistuminen',
      revive: 'Luonnollinen 20: takaisin jaloilleen',
      twoFailures: 'Luonnollinen 1: kaksi epäonnistumista',
    },
    flags: {
      nat20: 'luonnollinen 20',
      nat1: 'luonnollinen 1',
    },
    card: {
      character: 'Hahmo',
      roll: 'Heitto',
      dice: 'Nopat',
      modifier: 'Muunnin',
      total: 'Yhteensä',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Passiivinen',
      noDice: 'Ei noppia: lomakkeen arvo',
      noResult: 'Roll20 ei palauttanut tulosta. Yritä uudelleen tai tarkista nopat.',
      notOnSheet: 'Ei löytynyt lomakkeelta: heitetty +0:lla.',
      supportUnknown:
        'Tämä kortti näkyy, koska Roll20:n oma salainen kortti ei ehkä näy tässä pelissä.',
      revealedTo: 'Näytetty {count} pelaajalle.',
      revealedNobody: 'Kukaan pelaaja ei hallitse tätä hahmoa, joten vain pelinjohtaja näki sen.',
    },
    player: {
      sent: 'Lähetit salaisen heiton pelinjohtajalle',
    },
    group: {
      passes: '{passes}/{total} onnistui.',
      skipped: 'Ei tätä heittoa: {names}',
      revealedTo: 'Näytetty näiden pelaajille: {names}',
      revealedNobody: 'Kukaan pelaaja ei hallitse: {names}',
    },
    death: {
      prompt: '**{name}** on kuolemaisillaan.',
      count: 'Kuolemanheitot: **{s}** onnistumista, **{f}** epäonnistumista.',
      stable: '**{name}** on vakaa.',
      dead: '**{name}** on kuollut.',
      revive: '**{name}** heitti luonnollisen 20:n ja saa takaisin 1 osumapisteen.',
      written: 'Kirjattu lomakkeelle.',
      notWritten: 'Ei kirjattu lomakkeelle (asetus "Kirjaa kuolemanheitot").',
      nobody: 'Kukaan ei ole kuolemaisillaan. Valitse tokenit heittääksesi niille kuolemanheitot.',
      recovered: '**{name}** ei ole enää kuolemaisillaan (Kuoleva {from} → 0).',
      dyingNow: '**{name}**: Kuoleva {from} → {to}.',
      recoveryManual: 'Muuta Kuoleva-arvoa lomakkeella.',
    },
    check: {
      intro:
        'Napsauta alla olevaa painiketta. Se lähettää pienen salaisen heiton **omasta selaimestasi**, mikä näyttää, onko tässä pelissä Roll20:n salaiset heitot.',
      legacyHint:
        'Jos Roll20 sanoo **Unrecognized command**, tämä peli käyttää Legacy-asiakasohjelmaa: napsauta **Legacy-asiakas**. GMEyesOnly lähettää silloin aina oman korttinsa.',
      works:
        'Salaiset heitot toimivat tässä pelissä. GMEyesOnly jättää nyt kortit Roll20:lle ja lisää vain DC:n, tuloksen ja Paljasta-painikkeen, kun lisättävää on.',
      learned:
        'Tässä pelissä kirjoitettu salainen heitto saapui GMEyesOnlylle, joten Roll20:n omat salaiset kortit näkyvät täällä. GMEyesOnly lakkaa toistamasta niitä.',
      recorded: 'Salaisten heittojen tuki: **{status}**.',
      status: 'Salaisten heittojen tuki: **{status}**.',
    },
    support: {
      unknown: 'ei vielä tarkistettu',
      yes: 'Roll20 näyttää salaiset kortit',
      no: 'Legacy-asiakas: GMEyesOnly näyttää omat korttinsa',
      since: '{status} ({date} alkaen)',
    },
    party: {
      title: 'Seurue',
      intro:
        'Rastita, ketkä osallistuvat ryhmäheittoihin, ja valitse sitten heitto alta. Jokainen heitto kysyy DC:tä (jätä tyhjäksi, jos ei ole).',
      none: 'Ei vielä pelaajahahmoja: hahmo lasketaan mukaan, kun pelaaja hallitsee sitä tai sen lomake on pelaajahahmon lomake.',
      mode: 'Ryhmäheitot ovat',
      packNote: 'Heitot järjestelmästä: {pack}',
      open: 'Seurueen luettelo ja ryhmäheittojen painikkeet ovat monisteessa:',
    },
    tray: {
      title: 'Salainen noppa-alusta',
      superTitle: 'Supersalainen noppa-alusta',
      intro:
        'Napsauta heittääksesi salaa: pelinjohtaja näkee tuloksen; sinä näet "Lähetit salaisen heiton pelinjohtajalle".',
      superIntro:
        'Supersalaiset heitot: kukaan muu kuin pelinjohtaja ei tiedä niistä. Roll20:n omassa Dice Rollerissa ei ole Super-Secret-välilehteä.',
      advantage: 'Etu',
      disadvantage: 'Haitta',
      modifier: '+ muunnin',
      custom: 'Muut nopat…',
      forSelected: 'Heitä valitulle tokenille',
      shared: 'Pelaajat näkevät Salaisen noppa-alustan.',
      notShared:
        'Vain pelinjohtaja näkee alustat. Ota käyttöön "Pelaajat saavat Salaisen noppa-alustan" jakaaksesi Salaisen.',
    },
    log: {
      title: 'Salaisten heittojen loki',
      subtitle: 'uusin ensin, enintään {count}',
      empty: 'Ei vielä salaisia heittoja.',
      time: 'Aika (UTC)',
      who: 'Kuka',
      roll: 'Heitto',
      total: 'Yhteensä',
      dc: 'DC',
      outcome: 'Tulos',
      revealed: 'Paljastettu',
      yes: 'kyllä',
    },
    trigger: {
      set: 'Laukaisimia asetettu: {count}.',
      cleared: 'Laukaisimia poistettu: {count}.',
      reset: 'Laukaisimia taas valmiina: {count}.',
      none: 'Ei vielä laukaisimia.',
      howTo:
        'Valitse token (piilotettu token pelinjohtajan tasolla toimii hyvin) ja sitten: !eyesonly trigger set save dex --dc 13',
      fired: 'Laukaisin: **{area}**',
      noRoll: '**{name}** aktivoi laukaisimen, mutta lomakkeella ei ole heittoa "{roll}".',
      unnamed: 'nimetön laukaisin',
      spent: 'käytetty',
      once_each: 'kerran hahmoa kohden',
      once_first: 'vain ensimmäinen hahmo',
      once_always: 'joka kerta',
      firedCount: 'heitetty {count}×',
    },
    status: {
      version: 'Versio',
      support: 'Salaisten heittojen tuki',
      pack: 'Järjestelmä',
      partyPack: 'Seurueen heitot järjestelmästä',
      triggers: 'Laukaisimet',
      mods: 'Muut löydetyt Modit',
      noMods: 'ei yhtään',
    },
    journal: {
      rebuilt:
        'Ohje-, Komentopaneeli-, Seurue-, Loki- ja Noppa-alusta-monisteet rakennettu uudelleen.',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
    },
    prompts: {
      dc: 'DC (tyhjä = ei mitään)',
      modifier: 'Lisämuunnin',
      dice: 'Nopat (esimerkiksi 2d6+1)',
    },
    buttons: {
      menu: 'Valikko',
      rollSelected: 'Heitä valituille',
      groupRoll: 'Ryhmäheitto',
      party: 'Seurue',
      deathSaves: 'Kuolemanheitot',
      deathSave: 'Salainen kuolemanheitto',
      deathSaveSuper: 'Supersalainen',
      dice: 'Nopat',
      diceSecret: 'Salaiset nopat',
      diceSuper: 'Supersalaiset nopat',
      trays: 'Noppa-alustat',
      log: 'Loki',
      triggers: 'Laukaisimet',
      triggerReset: 'Nollaa kaikki laukaisimet',
      settings: 'Asetukset',
      help: 'Ohje',
      status: 'Tila',
      check: 'Tarkista',
      checkNow: 'Tarkista salaiset heitot',
      legacy: 'Legacy-asiakas',
      works: 'Se toimi',
      reveal: 'Paljasta',
      revealShort: 'Paljasta',
      revealAll: 'Paljasta kaikille',
      revealAllPlayers: 'Paljasta jokaiselle pelaajalle',
      reroll: 'Heitä uudelleen',
      extraMod: '+ muunnin',
      back: 'Takaisin',
      all: 'Kaikki',
      none: 'Ei ketään',
      playersPage: 'Pelaajien sivu',
      clearLog: 'Tyhjennä loki',
      reset: 'Nollaa',
      remove: 'Poista',
      hideReady: 'Piilota latauksessa',
    },
    errors: {
      internal: 'Jokin meni vikaan. API-konsolissa on lisätiedot.',
      gmOnly: 'Vain pelinjohtaja voi tehdä tuon.',
      noTarget: 'Kuka heittää?',
      noTargetHint: 'Valitse hallitsemasi token tai avaa valikko komennolla !eyesonly.',
      rollUsage: 'Kerro, mikä heitto: ryhmä ja heitto.',
      unknownRoll: 'Tuntematon heitto: {roll}',
      unknownRollHint: 'Avaa valikko komennolla !eyesonly nähdäksesi tämän lomakkeen heitot.',
      unknownGroup: 'Tuntematon heittotyyppi: {group}',
      badDice: 'Näitä noppia ei voi heittää: {dice}',
      badDiceHint: 'Käytä noppia kuten 1d20+3, 2d20kh1, 4d6 tai 3dF.',
      badSetting: 'Asetusta {key} ei voi asettaa arvoon "{value}".',
      badSettingHint: 'Avaa asetukset komennolla !eyesonly set.',
      badSupport: 'Käytä: !eyesonly support yes, no tai unknown.',
      rollGone: 'Tätä heittoa ei enää säilytetä.',
      cannotReroll: 'Tätä heittoa ei voi heittää uudelleen.',
      nobodyRolled: 'Kukaan ei voinut tehdä tätä heittoa.',
      nobodyRolledHint: 'Rastita seurueen jäseniä Seurue-monisteessa (!eyesonly party).',
      noDeathSave: 'Hahmolla {name} ei ole kuolemanheittoa tällä lomakkeella.',
      triggerUsage: 'Valitse laukaisintokenit ja kerro, mikä heitto.',
      unknownCommand: 'Tuntematon komento: {command}',
      groupDeath:
        'Kuolemanheitot heitetään kuolemaisillaan oleville: käytä painiketta Kuolemanheitot.',
    },
    settings: {
      language: {
        label: 'Kieli',
        desc: 'Valikkojen, korttien ja monisteiden kieli.',
      },
      pack: {
        label: 'Pelijärjestelmä',
        desc: 'Mitä heittoja valikot tarjoavat. Automaattinen valitsee kunkin hahmon lomakkeen mukaan.',
        options: {
          auto: 'Automaattinen (lomakkeen mukaan)',
          generic: 'Yleiset nopat',
          dnd5e: 'D&D 5e (2014 ja 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Oletusheitto',
        desc: 'Salainen tai supersalainen heitoille, joissa sitä ei kerrota.',
        options: { sr: 'Salainen', ssr: 'Supersalainen' },
      },
      playerSuperSecret: {
        label: 'Pelaajat saavat heittää supersalaisesti',
        desc: 'Pois: pelaajat tekevät vain salaisia heittoja, sillä pelaaja, joka tietää heiton tapahtuneen, vie supersalaiselta heitolta sen tarkoituksen.',
      },
      askDc: {
        label: 'Kysy DC',
        desc: 'Joka heitossa, vain ryhmäheitoissa tai ei koskaan. Vain pelinjohtajalta kysytään.',
        options: { always: 'Joka heitto', group: 'Ryhmäheitot', never: 'Ei koskaan' },
      },
      askOptions: {
        label: 'Näytä valintavaihe',
        desc: 'Etu, lisämuunnin, salainen tai supersalainen ennen jokaista heittoa. Pois: heitä heti.',
      },
      revealEvery: {
        label: 'Paljasta-painike joka heitossa',
        desc: 'Lisää pelinjohtajalle rivi, jossa on Paljasta, vaikka DC:tä ei olisi (pelit, joissa Roll20 näyttää oman korttinsa).',
      },
      revealTo: {
        label: 'Paljastus näytetään',
        desc: 'Heittäjälle ja hahmon pelaajille, tai kaikille.',
        options: { roller: 'Heittäjälle', all: 'Kaikille' },
      },
      showDcOnReveal: {
        label: 'Näytä DC paljastettaessa',
        desc: 'Sisällytä DC ja tulos, kun heitto paljastetaan.',
      },
      groupRoll20Cards: {
        label: 'Ryhmäheitot näyttävät Roll20:n kortit',
        desc: 'Pois: ryhmäheitto lähettää yhden ryhmäkortin yhden Roll20-kortin sijaan hahmoa kohden.',
      },
      playerTray: {
        label: 'Pelaajat saavat Salaisen noppa-alustan',
        desc: 'Lisää Salainen noppa-alusta -moniste jokaisen pelaajan päiväkirjaan.',
      },
      logSize: {
        label: 'Lokin koko',
        desc: 'Kuinka monta heittoa Salaisten heittojen loki näyttää.',
      },
      deathSaveRecord: {
        label: 'Kirjaa kuolemanheitot',
        desc: 'D&D 5e: rastita lomakkeen kuolemanheittoruudut, jotta DeathTracker tai HealthColors laskee ne. Kuolemaisillaan oleva pelaaja näkee ruudut.',
        options: { sheet: 'Lomakkeelle', off: 'Vain kortti' },
      },
      deathSavePrompt: {
        label: 'Muistutus, kun pelaajahahmo on kuolemaisillaan',
        desc: 'DeathTrackerin kanssa: kuiskaa pelinjohtajalle kuolemanheittopainike, kun pelaajahahmo alkaa tehdä kuolemaa.',
      },
      deathSaveTurn: {
        label: 'Muistutus vuoron alussa',
        desc: 'DeathTrackerin kanssa: kuiskaa pelinjohtajalle kuolemanheittopainike, kun kuolemaisillaan olevan hahmon vuoro tulee.',
      },
      triggerOnce: {
        label: 'Laukaisimet heittävät',
        desc: 'Oletus uusille laukaisimille.',
        options: {
          each: 'Kerran hahmoa kohden',
          first: 'Vain ensimmäinen hahmo',
          always: 'Joka kerta',
        },
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Asetukset-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
      },
    },
    help: {
      menu: 'Avaa valikko.',
      roll: 'Heitä valituille tokeneille tai omalle hahmollesi, esim. "roll skill stealth --dc 15 --ssr".',
      ids: 'Heitä näille tokeneille tai hahmoille valittujen sijaan.',
      dice: 'Heitä tavallisia noppia salaa, esim. "dice 2d6+1 --ssr".',
      group:
        'Pelinjohtaja: heitä jokaiselle rastitetulle seurueen jäsenelle; yksi ryhmäkortti onnistumisineen ja epäonnistumisineen.',
      party:
        'Pelinjohtaja: avaa Seurue-moniste rastittaaksesi, ketkä osallistuvat ryhmäheittoihin.',
      deathsaves:
        'Pelinjohtaja: salaiset kuolemanheitot kaikille kuolemaisillaan oleville (DeathTracker) tai valituille tokeneille.',
      reveal: 'Pelinjohtaja: näytä salainen heitto heittäjälleen tai kaikille sanalla "all".',
      reroll: 'Pelinjohtaja: heitä uudelleen samoilla valinnoilla.',
      log: 'Pelinjohtaja: avaa Salaisten heittojen loki -moniste ("clear" tyhjentää sen).',
      tray: 'Pelinjohtaja: rakenna Salainen ja Supersalainen noppa-alusta -monisteet.',
      triggerSet: 'Pelinjohtaja: tee valituista tokeneista ansan laukaisimia.',
      trigger: 'Pelinjohtaja: poista, listaa tai nollaa laukaisimet.',
      check: 'Pelinjohtaja: tarkista, näyttääkö tämä peli Roll20:n omat salaiset kortit.',
      set: 'Pelinjohtaja: näytä tai muuta asetuksia.',
      status: 'Pelinjohtaja: versio, salaisten heittojen tuki ja muut löydetyt Modit.',
      journal: 'Pelinjohtaja: rakenna monisteet uudelleen.',
      help: 'Näytä tämä luettelo.',
    },
    deck: {
      subtitle: 'Komentopaneeli',
      rollsDesc: 'Salaiset heitot valituille tokeneille, seurueelle tai kuolemaisillaan oleville.',
      diceTitle: 'Nopat',
      diceDesc: 'Tavalliset nopat, salaiset tai supersalaiset, ja noppa-alustat.',
      partyTitle: 'Seurue ja loki',
      partyDesc: 'Ketkä osallistuvat ryhmäheittoihin, ja jokainen tähänastinen salainen heitto.',
      triggersTitle: 'Laukaisimet',
      triggersDesc: 'Ansatokenit, jotka heittävät sille, joka astuu niiden päälle.',
      toolsDesc: 'Asetukset, salaisten heittojen tarkistus, tila ja ohje.',
      footer: 'Täydelliset ohjeet ovat monisteessa "{help}".',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Salaiset ja supersalaiset heitot mihin tahansa peliin',
      footer: 'Painikkeet jokaiselle komennolle ovat monisteessa "{deck}".',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'GMEyesOnly tekee Roll20:n salaisista heitoista (/sr) ja supersalaisista heitoista (/ssr) helppoja: pelastusheittojen, ominaisuusheittojen, taitojen ja kuolemanheittojen valikot lukevat muuntimen lomakkeelta, pelinjohtaja näkee onnistumisen tai epäonnistumisen DC:tä vastaan, heitot voi paljastaa myöhemmin ja loki säilyttää ne kaikki. Mukana ovat ryhmäheitot, noppa-alustat ja ansojen laukaisimet. Se toimii minkä tahansa pelin kanssa: D&D 5e:ssä (2014- ja 2024-lomakkeet) ja Pathfinder 2e:ssä on omat heitot valmiina, ja tavalliset nopat toimivat kaikkialla.',
      },
      quickStart: {
        heading: 'Pika-aloitus',
        steps: [
          'Kirjoita !eyesonly (tai avaa Komentopaneeli) ja napsauta Tarkista. Tarkistus näyttää, onko tässä pelissä Roll20:n salaisten heittojen kortit.',
          'Valitse token ja napsauta Heitä valituille: valitse heittotyyppi, sitten heitto ja sitten valinnat.',
          'Pelaajat kirjoittavat !eyesonly heittääkseen omille hahmoilleen.',
          'Seurueen heittoa varten avaa Seurue, rastita osallistujat ja napsauta heittoa.',
          'Napsauta kortin Paljasta-painiketta, kun hetki koittaa.',
        ],
      },
      cards: {
        heading: 'Mitä pelinjohtaja näkee',
        points: [
          'Jokainen heitto lähetetään oikeana /sr- tai /ssr-heittona, joten peleissä, joissa ne ovat, pelinjohtaja näkee Roll20:n oman salaisen kortin.',
          'Kun on jotain, mitä Roll20:n kortti ei voi näyttää (DC, onnistuminen tai epäonnistuminen, ryhmäheitto, kuolemanheitto), sen perään tulee lyhyt pelinjohtajan rivi, jossa on tulos ja Paljasta-painike.',
          'Roll20:n Legacy-asiakasohjelmaa käyttävissä peleissä salaiset heitot eivät näy lainkaan, joten GMEyesOnly lähettää niiden sijaan oman korttinsa heiton kanssa. Kunnes tarkistus on suoritettu, se lähettää myös oman korttinsa, joten mitään ei menetetä.',
          'Salaisen heiton tekevä pelaaja näkee "Lähetit salaisen heiton pelinjohtajalle", kuten Roll20:ssä. Supersalainen heitto ei näytä pelaajalle mitään.',
          'Myös käsin kirjoitetut tai Roll20:n Dice Rollerilla tai tokenien reaktioilla (Reactions) tehdyt salaiset heitot kirjataan lokiin.',
        ],
      },
      players: {
        heading: 'Pelaajat',
        points: [
          'Pelaajat heittävät hallitsemilleen hahmoille komennolla !eyesonly tai Salaiselta noppa-alustalta.',
          'Pelaajat tekevät salaisia heittoja; supersalaiset heitot ovat pelinjohtajalle, ellei "Pelaajat saavat heittää supersalaisesti" ole päällä.',
          'Muuntimet tulevat lomakkeelta, joten pelaajien ei tarvitse tietää attribuuttien nimiä.',
        ],
      },
      group: {
        heading: 'Ryhmäheitot',
        points: [
          'Seurue-moniste luettelee jokaisen pelaajahahmon (pelaajan hallitseman tai lomakkeellaan pelaajahahmoksi merkityn) valintaruudun kanssa. Napsauta nimeä rastittaaksesi tai poistaaksesi rastin; Kaikki, Ei ketään ja Pelaajien sivu asettavat ne kaikki.',
          'Napsauta heittoa Seurue-monisteessa tai Ryhmäheitto-painiketta valikossa heittääksesi kaikille rastitetuille. Yksi ryhmäkortti näyttää jokaisen tuloksen ja onnistumisen tai epäonnistumisen.',
          'Paljasta jokaiselle pelaajalle, Paljasta kaikille tai paljasta rivi kerrallaan. Paljasta jokaiselle pelaajalle -toiminnolla kukin pelaaja näkee vain oman heittonsa ja pelinjohtaja saa yhden yhteenvedon.',
          'Usean tokenin valitseminen ja heittäminen tekee myös ryhmäkortin.',
          'Passiivinen havaitseminen ja muut passiiviset arvot eivät tarvitse noppia.',
        ],
      },
      deathSaves: {
        heading: 'Kuolemanheitot',
        points: [
          'D&D 5e:n kuolemanheitot: 10 tai enemmän onnistuu, luonnollinen 1 lasketaan kahdeksi epäonnistumiseksi, luonnollinen 20 tuo hahmon takaisin 1 osumapisteellä. Kolme onnistumista: vakaa; kolme epäonnistumista: kuollut.',
          'Kun "Kirjaa kuolemanheitot" on päällä, GMEyesOnly rastittaa lomakkeen ruudut, ja DeathTracker tai HealthColors laskee ne tavalliseen tapaan. Kuolemaisillaan oleva pelaaja näkee ruudut lomakkeellaan.',
          'Kun DeathTracker on asennettu, pelinjohtaja saa kuolemanheittopainikkeen, kun pelaajahahmo alkaa tehdä kuolemaa, ja !eyesonly deathsaves heittää kaikille kuolemaisillaan oleville.',
          'Pathfinder 2e: toipumisheiton DC on 10 + Kuoleva-arvo; muuta Kuoleva-arvoa lomakkeella jälkeenpäin.',
        ],
      },
      trays: {
        heading: 'Noppa-alustat',
        points: [
          'Supersalainen noppa-alusta (vain pelinjohtajalle) ja Salainen noppa-alusta on aseteltu kuten Roll20:n Dice Roller: yksi napsautus heittää 1–6 mitä tahansa noppaa.',
          'Roll20:n Dice Rollerissa ei ole Super-Secret-välilehteä; Supersalainen noppa-alusta täyttää tämän aukon.',
          'Salainen noppa-alusta tavoittaa pelaajat vain, kun "Pelaajat saavat Salaisen noppa-alustan" on päällä.',
          'Ruudukon alla olevat painikkeet avaavat heittovalikon valitulle tokenille.',
        ],
      },
      triggers: {
        heading: 'Ansojen laukaisimet',
        points: [
          'Valitse token (piilotettu token pelinjohtajan tasolla toimii hyvin) ja suorita !eyesonly trigger set save dex --dc 13.',
          'Kun pelaajahahmon token pysähtyy sen sisälle, GMEyesOnly heittää hahmolle supersalaisesti ja kuiskaa tuloksen pelinjohtajalle.',
          '--once each: jokainen hahmo heittää kerran; --once first: vain ensimmäinen hahmo; --once always: joka kerta, kun token tulee alueelle.',
          '--radius 2 käyttää laukaisimen ympärillä 2 ruudun säteistä ympyrää sen oman koon sijaan.',
          'Myös TokenModilla tehdyt siirrot huomataan.',
        ],
      },
      systems: {
        heading: 'Pelijärjestelmät',
        points: [
          'D&D 5e, 2014- ja 2024-lomakkeet: pelastusheitot, ominaisuusheitot, kaikki 18 taitoa, passiivinen havaitseminen, tutkiminen ja ihmistuntemus, kuolemanheitot, aloite ja keskittyminen, edun ja haitan kanssa.',
          'Pathfinder 2e (Roll20-lomake): pelastusheitot, havaitseminen, taidot ja kaikki Tietämys-taidot (Lore), tasaheitot ja toipumisheitot, neljällä onnistumisasteella.',
          'Yleiset: d20 + muunnin, d100 tavoitteen alle, 2d6, 3d6 ja X kuudesta, mihin tahansa peliin ilman lomaketukea.',
          'Automaattinen valitsee kunkin hahmon lomakkeen mukaan; Pelijärjestelmä-asetus kiinnittää yhden koko peliin.',
        ],
      },
      handouts: {
        heading: 'Monisteet',
        colName: 'Moniste',
        colDesc: 'Mihin se on',
        party: 'Vain pelinjohtajalle: valintaruudut ryhmäheittoihin ja ryhmäheittojen painikkeet.',
        superTray: 'Vain pelinjohtajalle: nopparuudukko supersalaisille heitoille.',
        tray: 'Nopparuudukko salaisille heitoille; pelaajien päiväkirjoissa, kun pelinjohtaja sallii sen.',
        log: 'Vain pelinjohtajalle: uusimmat salaiset heitot Paljasta-painikkeineen.',
        deck: 'Vain pelinjohtajalle: painikkeet jokaiselle komennolle.',
      },
      mods: {
        heading: 'Yhteistyö muiden Modien kanssa',
        points: [
          'DeathTracker: kuolemanheittopainikkeet kuolemaisillaan oleville, ja lomakkeen kuolemanheitot lasketaan heti.',
          'HealthColors: lomakkeelle kirjatut kuolemanheitot lasketaan tavalliseen tapaan.',
          'TokenMod: laukaisintokenit huomaavat TokenModilla tehdyt siirrot.',
          'Muut Modit voivat heittää salaa GMEyesOnly.roll()-funktiolla ja kuulla jokaisen heiton GMEyesOnly.onRoll()-funktiolla; katso README.',
        ],
      },
      commands: {
        heading: 'Komennot',
        intro:
          'Jokainen komento alkaa sanalla !eyesonly. Liput: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        intro: 'Muuta asetuksia komennolla !eyesonly set tai Asetukset-painikkeesta.',
        colKey: 'Avain',
        colName: 'Asetus',
        colDesc: 'Mitä se tekee',
      },
      troubleshooting: {
        heading: 'Vianmääritys',
        points: [
          'Roll20:n salaista korttia ei näy: peli saattaa käyttää Legacy-asiakasohjelmaa. Suorita tarkistus (!eyesonly check); GMEyesOnly lähettää silloin omat korttinsa.',
          'Muunnin näyttää +0: lomakkeella ei ole tätä arvoa. Kortissa lukee "Ei löytynyt lomakkeelta".',
          'D&D 2024 -lomakkeet tarvitsevat hiekkalaatikon, joka tukee getSheetItem-funktiota (API-palvelin v1.5 tai Experimental).',
          'Roll20 saattaa silti soittaa keskusteluäänensä, kun supersalainen heitto saapuu.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Valitse kieli komennolla !eyesonly set language <code>.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellä',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      },
      credits: {
        heading: 'Kiitokset',
        maintainer: 'Kirjoittanut',
        thanks: 'Kiitos Hellionille ideasta.',
      },
    },
  };

  const TRANSLATION$f = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Jet secret',
      secretRoll: 'Jet secret',
      superSecretRoll: 'Jet super-secret',
      revealed: 'Jet secret révélé',
      group: 'Jet de groupe : {roll}',
      groupRevealed: 'Jet de groupe révélé : {roll}',
      check: 'Vérification des jets secrets',
      deathSave: 'Jet de sauvegarde contre la mort',
      trigger: 'Déclencheur',
      triggers: 'Déclencheurs',
      settings: 'Réglages GMEyesOnly',
      status: 'État de GMEyesOnly',
      help: 'Commandes GMEyesOnly',
      party: 'Groupe',
      log: 'Historique des jets secrets',
      trays: 'Plateaux de dés',
      journal: 'Documents',
    },
    welcome: {
      body: '**GMEyesOnly {version}** est prêt. Ouvrez le menu pour faire des jets secrets, ou lancez la vérification pour savoir si cette partie affiche les cartes de jet secret propres à Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Réglages.",
    },
    menu: {
      rolls: 'Jets secrets',
      tools: 'Outils',
      pickCharacter: 'Qui lance les dés ?',
      noCharacters:
        'Vous ne contrôlez aucun personnage. Sélectionnez un jeton que vous contrôlez, ou demandez au MJ.',
      rollingFor: 'Jet pour **{who}**.',
      optionsFor: '**{roll}** pour **{who}**.',
      theParty: 'le groupe',
      pack: 'Jets de : {pack}',
    },
    groups: {
      save: 'Jets de sauvegarde',
      ability: 'Tests de caractéristique',
      skill: 'Compétences',
      passive: 'Passif',
      other: 'Sauvegarde contre la mort et autres',
      check: 'Dés',
      flat: 'Tests nus',
    },
    rollLabels: {
      save: 'Sauvegarde de {name}',
      ability: 'Test de {name}',
      lore: 'Connaissance : {name}',
    },
    rollNames: {
      str: 'Force',
      dex: 'Dextérité',
      con: 'Constitution',
      int: 'Intelligence',
      wis: 'Sagesse',
      cha: 'Charisme',
      acrobatics: 'Acrobaties',
      animal_handling: 'Dressage',
      arcana: 'Arcanes',
      athletics: 'Athlétisme',
      deception: 'Tromperie',
      history: 'Histoire',
      insight: 'Perspicacité',
      intimidation: 'Intimidation',
      investigation: 'Investigation',
      medicine: 'Médecine',
      nature: 'Nature',
      perception: 'Perception',
      performance: 'Représentation',
      persuasion: 'Persuasion',
      religion: 'Religion',
      sleight_of_hand: 'Escamotage',
      stealth: 'Discrétion',
      survival: 'Survie',
      crafting: 'Artisanat',
      diplomacy: 'Diplomatie',
      occultism: 'Occultisme',
      society: 'Société',
      thievery: 'Vol',
      fortitude: 'Vigueur',
      reflex: 'Réflexes',
      will: 'Volonté',
      passive_perception: 'Perception passive',
      passive_investigation: 'Investigation passive',
      passive_insight: 'Perspicacité passive',
      death: 'Sauvegarde contre la mort',
      initiative: 'Initiative',
      concentration: 'Concentration',
      flat_concealed: 'Test nu (masqué, DD 5)',
      flat_hidden: 'Test nu (caché, DD 11)',
      flat_persistent: 'Test nu (dégâts persistants, DD 15)',
      flat_custom: 'Test nu',
      recovery: 'Test de récupération',
      check_d20: 'd20 + modificateur',
      check_d100: 'd100 sous la cible',
      check_2d6: '2d6 + modificateur',
      check_3d6: '3d6 sous la cible',
      check_xin6: 'X sur 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Avantage',
      dis: 'Désavantage',
    },
    modes: {
      sr: 'Secret',
      ssr: 'Super-secret',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Réussite critique',
      success: 'Réussite',
      failure: 'Échec',
      critFailure: 'Échec critique',
      revive: 'Un 20 naturel : de nouveau sur pied',
      twoFailures: 'Un 1 naturel : deux échecs',
    },
    flags: {
      nat20: '20 naturel',
      nat1: '1 naturel',
    },
    card: {
      character: 'Personnage',
      roll: 'Jet',
      dice: 'Dés',
      modifier: 'Modificateur',
      total: 'Total',
      dc: 'DD',
      dcValue: 'DD {dc}',
      passive: 'Passif',
      noDice: 'Pas de dés : la valeur de la fiche',
      noResult: 'Roll20 n’a renvoyé aucun résultat. Réessayez, ou vérifiez les dés.',
      notOnSheet: 'Introuvable sur la fiche : lancé avec +0.',
      supportUnknown:
        'Cette carte est là parce que la carte secrète propre à Roll20 ne s’affiche peut-être pas dans cette partie.',
      revealedTo: 'Montré à {count} joueur(s).',
      revealedNobody: 'Aucun joueur ne contrôle ce personnage, donc seul le MJ l’a vu.',
    },
    player: {
      sent: 'Vous avez envoyé un jet secret au MJ',
    },
    group: {
      passes: '{passes} sur {total} ont réussi.',
      skipped: 'Ce jet n’existe pas pour : {names}',
      revealedTo: 'Montré aux joueurs de : {names}',
      revealedNobody: 'Aucun joueur ne contrôle : {names}',
    },
    death: {
      prompt: '**{name}** est mourant.',
      count: 'Sauvegardes contre la mort : **{s}** réussites, **{f}** échecs.',
      stable: '**{name}** est stabilisé.',
      dead: '**{name}** est mort.',
      revive: '**{name}** a obtenu un 20 naturel et récupère 1 point de vie.',
      written: 'Inscrit sur la fiche.',
      notWritten: 'Non inscrit sur la fiche (réglage « Noter les sauvegardes contre la mort »).',
      nobody:
        'Personne n’est mourant. Sélectionnez des jetons pour lancer leurs sauvegardes contre la mort.',
      recovered: '**{name}** n’est plus mourant (Mourant {from} → 0).',
      dyingNow: '**{name}** : Mourant {from} → {to}.',
      recoveryManual: 'Modifiez la valeur Mourant sur la fiche.',
    },
    check: {
      intro:
        'Cliquez sur le bouton ci-dessous. Il envoie un tout petit jet secret **depuis votre propre navigateur**, qui montre si cette partie dispose des jets secrets de Roll20.',
      legacyHint:
        'Si Roll20 répond **Unrecognized command**, cette partie utilise le client Legacy : cliquez sur **Client Legacy**. GMEyesOnly enverra alors toujours sa propre carte.',
      works:
        'Les jets secrets fonctionnent dans cette partie. GMEyesOnly laisse désormais les cartes à Roll20 et n’ajoute le DD, le résultat et Révéler que s’il y a quelque chose à ajouter.',
      learned:
        'Un jet secret tapé dans cette partie a atteint GMEyesOnly, donc les cartes secrètes propres à Roll20 s’affichent ici. GMEyesOnly cessera de les répéter.',
      recorded: 'Prise en charge des jets secrets : **{status}**.',
      status: 'Prise en charge des jets secrets : **{status}**.',
    },
    support: {
      unknown: 'pas encore vérifié',
      yes: 'Roll20 affiche les cartes secrètes',
      no: 'Client Legacy : GMEyesOnly affiche ses propres cartes',
      since: '{status} (depuis le {date})',
    },
    party: {
      title: 'Groupe',
      intro:
        'Cochez qui participe aux jets de groupe, puis choisissez un jet ci-dessous. Chaque jet demande un DD (laissez vide pour aucun).',
      none: 'Pas encore de personnage joueur : un personnage compte dès qu’un joueur le contrôle ou que sa fiche est une fiche de personnage joueur.',
      mode: 'Les jets de groupe sont',
      packNote: 'Jets de : {pack}',
      open: 'La liste du groupe et les boutons de jet de groupe sont dans le document :',
    },
    tray: {
      title: 'Plateau de dés secret',
      superTitle: 'Plateau de dés super-secret',
      intro:
        'Cliquez pour lancer en secret : le MJ voit le résultat ; vous voyez « Vous avez envoyé un jet secret au MJ ».',
      superIntro:
        'Jets super-secrets : personne d’autre que le MJ ne sait qu’ils ont eu lieu. Le lanceur de dés propre à Roll20 n’a pas d’onglet Super-Secret.',
      advantage: 'Avantage',
      disadvantage: 'Désavantage',
      modifier: '+ modificateur',
      custom: 'Autres dés…',
      forSelected: 'Lancer pour le jeton sélectionné',
      shared: 'Les joueurs peuvent voir le plateau de dés secret.',
      notShared:
        'Seul le MJ voit les plateaux. Activez « Les joueurs reçoivent le plateau de dés secret » pour partager le plateau secret.',
    },
    log: {
      title: 'Historique des jets secrets',
      subtitle: 'du plus récent au plus ancien, jusqu’à {count}',
      empty: 'Pas encore de jet secret.',
      time: 'Heure (UTC)',
      who: 'Qui',
      roll: 'Jet',
      total: 'Total',
      dc: 'DD',
      outcome: 'Résultat',
      revealed: 'Révélé',
      yes: 'oui',
    },
    trigger: {
      set: '{count} déclencheur(s) placé(s).',
      cleared: '{count} déclencheur(s) supprimé(s).',
      reset: '{count} déclencheur(s) de nouveau prêt(s).',
      none: 'Pas encore de déclencheur.',
      howTo:
        'Sélectionnez un jeton (un jeton caché sur le calque MJ convient bien), puis : !eyesonly trigger set save dex --dc 13',
      fired: 'Déclencheur : **{area}**',
      noRoll: '**{name}** a activé un déclencheur, mais sa fiche n’a pas de jet « {roll} ».',
      unnamed: 'déclencheur sans nom',
      spent: 'épuisé',
      once_each: 'une fois par personnage',
      once_first: 'premier personnage seulement',
      once_always: 'à chaque fois',
      firedCount: 'lancé {count}×',
    },
    status: {
      version: 'Version',
      support: 'Prise en charge des jets secrets',
      pack: 'Système',
      partyPack: 'Jets de groupe selon',
      triggers: 'Déclencheurs',
      mods: 'Autres Mods trouvés',
      noMods: 'aucun',
    },
    journal: {
      rebuilt:
        'Documents Aide, Panneau de commandes, Groupe, Historique et Plateau de dés recréés.',
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
    },
    prompts: {
      dc: 'DD (vide pour aucun)',
      modifier: 'Modificateur en plus',
      dice: 'Dés (par exemple 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Lancer pour la sélection',
      groupRoll: 'Jet de groupe',
      party: 'Groupe',
      deathSaves: 'Sauvegardes contre la mort',
      deathSave: 'Jet secret contre la mort',
      deathSaveSuper: 'Super-secret',
      dice: 'Dés',
      diceSecret: 'Dés secrets',
      diceSuper: 'Dés super-secrets',
      trays: 'Plateaux de dés',
      log: 'Historique',
      triggers: 'Déclencheurs',
      triggerReset: 'Réinitialiser les déclencheurs',
      settings: 'Réglages',
      help: 'Aide',
      status: 'État',
      check: 'Vérifier',
      checkNow: 'Vérifier les jets secrets',
      legacy: 'Client Legacy',
      works: 'Ça a marché',
      reveal: 'Révéler',
      revealShort: 'Révéler',
      revealAll: 'Révéler à tous',
      revealAllPlayers: 'Révéler à chaque joueur',
      reroll: 'Relancer',
      extraMod: '+ modificateur',
      back: 'Retour',
      all: 'Tous',
      none: 'Aucun',
      playersPage: 'Page des joueurs',
      clearLog: 'Vider l’historique',
      reset: 'Réinitialiser',
      remove: 'Supprimer',
      hideReady: 'Masquer au chargement',
    },
    errors: {
      internal: 'Un problème est survenu. La console de l’API donne les détails.',
      gmOnly: 'Seul le MJ peut faire cela.',
      noTarget: 'Qui lance les dés ?',
      noTargetHint: 'Sélectionnez un jeton que vous contrôlez, ou ouvrez le menu avec !eyesonly.',
      rollUsage: 'Indiquez quel jet : un type et un jet.',
      unknownRoll: 'Jet inconnu : {roll}',
      unknownRollHint: 'Ouvrez le menu avec !eyesonly pour voir les jets de cette fiche.',
      unknownGroup: 'Type de jet inconnu : {group}',
      badDice: 'Impossible de lancer ces dés : {dice}',
      badDiceHint: 'Utilisez des dés comme 1d20+3, 2d20kh1, 4d6 ou 3dF.',
      badSetting: 'Impossible de régler {key} sur « {value} ».',
      badSettingHint: 'Ouvrez les réglages avec !eyesonly set.',
      badSupport: 'Utilisez : !eyesonly support yes, no ou unknown.',
      rollGone: 'Ce jet n’est plus conservé.',
      cannotReroll: 'Ce jet ne peut pas être relancé.',
      nobodyRolled: 'Personne n’a pu faire ce jet.',
      nobodyRolledHint: 'Cochez des membres dans le document Groupe (!eyesonly party).',
      noDeathSave: '{name} n’a pas de sauvegarde contre la mort sur cette fiche.',
      triggerUsage: 'Sélectionnez le ou les jetons déclencheurs et indiquez quel jet.',
      unknownCommand: 'Commande inconnue : {command}',
      groupDeath:
        'Les sauvegardes contre la mort se lancent pour les mourants : utilisez Sauvegardes contre la mort.',
    },
    settings: {
      language: {
        label: 'Langue',
        desc: 'Langue des menus, des cartes et des documents.',
      },
      pack: {
        label: 'Système de jeu',
        desc: 'Les jets proposés par les menus. Auto choisit selon la fiche de chaque personnage.',
        options: {
          auto: 'Auto (selon la fiche)',
          generic: 'Dés génériques',
          dnd5e: 'D&D 5e (2014 et 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Jet par défaut',
        desc: 'Secret ou super-secret, pour les jets qui ne le précisent pas.',
        options: { sr: 'Secret', ssr: 'Super-secret' },
      },
      playerSuperSecret: {
        label: 'Les joueurs peuvent lancer en super-secret',
        desc: 'Désactivé : les joueurs ne font que des jets secrets, car un joueur qui sait qu’un jet a eu lieu annule l’intérêt du super-secret.',
      },
      askDc: {
        label: 'Demander un DD',
        desc: 'À chaque jet, pour les jets de groupe seulement, ou jamais. Seul le MJ est interrogé.',
        options: { always: 'Chaque jet', group: 'Jets de groupe', never: 'Jamais' },
      },
      askOptions: {
        label: 'Afficher l’étape des options',
        desc: 'Avantage, modificateur en plus, secret ou super-secret avant chaque jet. Désactivé : lancer tout de suite.',
      },
      revealEvery: {
        label: 'Bouton Révéler sur chaque jet',
        desc: 'Ajouter une ligne MJ avec Révéler même sans DD (parties où Roll20 affiche sa propre carte).',
      },
      revealTo: {
        label: 'Révéler à',
        desc: 'Celui qui a lancé et les joueurs du personnage, ou tout le monde.',
        options: { roller: 'Celui qui a lancé', all: 'Tout le monde' },
      },
      showDcOnReveal: {
        label: 'Montrer le DD à la révélation',
        desc: 'Inclure le DD et le résultat quand un jet est révélé.',
      },
      groupRoll20Cards: {
        label: 'Les jets de groupe affichent les cartes Roll20',
        desc: 'Désactivé : un jet de groupe envoie une seule carte de groupe au lieu d’une carte Roll20 par personnage.',
      },
      playerTray: {
        label: 'Les joueurs reçoivent le plateau de dés secret',
        desc: 'Mettre le document Plateau de dés secret dans le journal de chaque joueur.',
      },
      logSize: {
        label: 'Taille de l’historique',
        desc: 'Combien de jets affiche l’Historique des jets secrets.',
      },
      deathSaveRecord: {
        label: 'Noter les sauvegardes contre la mort',
        desc: 'D&D 5e : cocher les cases de sauvegarde contre la mort sur la fiche, pour que DeathTracker ou HealthColors les comptent. Le joueur mourant peut voir les cases.',
        options: { sheet: 'Sur la fiche', off: 'Carte seulement' },
      },
      deathSavePrompt: {
        label: 'Prévenir quand un PJ est mourant',
        desc: 'Avec DeathTracker : chuchoter au MJ un bouton de sauvegarde contre la mort quand un personnage joueur commence à mourir.',
      },
      deathSaveTurn: {
        label: 'Prévenir au début de son tour',
        desc: 'Avec DeathTracker : chuchoter au MJ un bouton de sauvegarde contre la mort quand vient le tour d’un personnage mourant.',
      },
      triggerOnce: {
        label: 'Jets des déclencheurs',
        desc: 'La valeur par défaut des nouveaux déclencheurs.',
        options: {
          each: 'Une fois par personnage',
          first: 'Premier personnage seulement',
          always: 'À chaque fois',
        },
      },
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: "Chuchote au MJ une courte carte avec les boutons Menu, Aide et Réglages à chaque démarrage du bac à sable de l'API.",
      },
    },
    help: {
      menu: 'Ouvrir le menu.',
      roll: 'Lancer pour le ou les jetons sélectionnés ou votre personnage, par ex. « roll skill stealth --dc 15 --ssr ».',
      ids: 'Lancer pour ces jetons ou personnages au lieu de ceux sélectionnés.',
      dice: 'Lancer des dés simples en secret, par ex. « dice 2d6+1 --ssr ».',
      group: 'MJ : lancer pour chaque membre coché ; une carte de groupe avec réussite ou échec.',
      party: 'MJ : ouvrir le document Groupe pour cocher qui participe aux jets de groupe.',
      deathsaves:
        'MJ : sauvegardes contre la mort secrètes pour tous les mourants (DeathTracker), ou pour les jetons sélectionnés.',
      reveal: 'MJ : montrer un jet secret à celui qui l’a lancé, ou à tous avec « all ».',
      reroll: 'MJ : le relancer avec les mêmes choix.',
      log: 'MJ : ouvrir le document Historique des jets secrets (« clear » le vide).',
      tray: 'MJ : créer les documents Plateau de dés secret et super-secret.',
      triggerSet: 'MJ : faire du ou des jetons sélectionnés un déclencheur de piège.',
      trigger: 'MJ : supprimer, lister ou réinitialiser les déclencheurs.',
      check: 'MJ : vérifier si cette partie affiche les cartes secrètes propres à Roll20.',
      set: 'MJ : afficher ou modifier les réglages.',
      status: 'MJ : version, prise en charge des jets secrets et autres Mods trouvés.',
      journal: 'MJ : recréer les documents.',
      help: 'Afficher cette liste.',
    },
    deck: {
      subtitle: 'Panneau de commandes',
      rollsDesc: 'Jets secrets pour les jetons sélectionnés, le groupe ou les mourants.',
      diceTitle: 'Dés',
      diceDesc: 'Dés simples, secrets ou super-secrets, et les plateaux de dés.',
      partyTitle: 'Groupe et historique',
      partyDesc: 'Qui participe aux jets de groupe, et tous les jets secrets jusqu’ici.',
      triggersTitle: 'Déclencheurs',
      triggersDesc: 'Jetons piégés qui lancent les dés pour quiconque marche dessus.',
      toolsDesc: 'Réglages, vérification des jets secrets, état et aide.',
      footer: 'Les instructions complètes sont dans le document « {help} ».',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Jets secrets et super-secrets pour tous les jeux',
      footer: 'Les boutons de chaque commande sont dans le document « {deck} ».',
      overview: {
        heading: 'Présentation',
        body: 'GMEyesOnly simplifie les jets secrets (/sr) et super-secrets (/ssr) de Roll20 : des menus pour les jets de sauvegarde, tests de caractéristique, compétences et sauvegardes contre la mort lisent le modificateur sur la fiche, le MJ voit la réussite ou l’échec contre un DD, les jets peuvent être révélés plus tard, et un historique les conserve tous. Jets de groupe, plateaux de dés et déclencheurs de piège sont inclus. Il fonctionne avec tous les jeux : D&D 5e (fiches 2014 et 2024) et Pathfinder 2e ont leurs jets intégrés, et les dés simples marchent partout.',
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Tapez !eyesonly (ou ouvrez le Panneau de commandes) et cliquez sur Vérifier. La vérification montre si cette partie dispose des cartes de jet secret de Roll20.',
          'Sélectionnez un jeton et cliquez sur Lancer pour la sélection : choisissez un type de jet, puis le jet, puis les options.',
          'Les joueurs tapent !eyesonly pour lancer pour leurs propres personnages.',
          'Pour un jet de groupe, ouvrez Groupe, cochez qui participe et cliquez sur un jet.',
          'Cliquez sur Révéler sur une carte quand le moment est venu.',
        ],
      },
      cards: {
        heading: 'Ce que voit le MJ',
        points: [
          'Chaque jet est envoyé comme un vrai /sr ou /ssr, donc dans les parties qui les ont, le MJ voit la carte secrète propre à Roll20.',
          'Quand la carte de Roll20 ne peut pas montrer quelque chose (un DD, réussite ou échec, un jet de groupe, une sauvegarde contre la mort), une courte ligne MJ suit avec le résultat et un bouton Révéler.',
          'Dans les parties sur le client Legacy de Roll20, les jets secrets ne s’affichent pas du tout, donc GMEyesOnly envoie sa propre carte avec le jet à la place. Tant que la vérification n’a pas été faite, il envoie aussi sa propre carte, pour ne rien perdre.',
          'Un joueur qui fait un jet secret voit « Vous avez envoyé un jet secret au MJ », comme dans Roll20. Un jet super-secret ne montre rien au joueur.',
          'Les jets secrets tapés à la main, ou faits avec le lanceur de dés de Roll20 ou les Réactions de jeton, sont aussi notés dans l’historique.',
        ],
      },
      players: {
        heading: 'Joueurs',
        points: [
          'Les joueurs lancent pour les personnages qu’ils contrôlent, depuis !eyesonly ou le plateau de dés secret.',
          'Les joueurs font des jets secrets ; les jets super-secrets sont pour le MJ, sauf si « Les joueurs peuvent lancer en super-secret » est activé.',
          'Les modificateurs viennent de la fiche, les joueurs n’ont donc pas besoin de connaître les noms d’attributs.',
        ],
      },
      group: {
        heading: 'Jets de groupe',
        points: [
          'Le document Groupe liste chaque personnage joueur (contrôlé par un joueur, ou personnage joueur selon sa fiche) avec une case à cocher. Cliquez sur un nom pour le cocher ou le décocher ; Tous, Aucun et Page des joueurs les règlent tous.',
          'Cliquez sur un jet dans le document Groupe, ou sur Jet de groupe dans le menu, pour lancer pour tous ceux cochés. Une carte de groupe montre chaque total et la réussite ou l’échec.',
          'Révéler à chaque joueur, Révéler à tous, ou révéler une ligne à la fois. Avec Révéler à chaque joueur, chaque joueur ne voit que son propre jet et le MJ reçoit un seul résumé.',
          'Sélectionner plusieurs jetons et lancer donne aussi une carte de groupe.',
          'La Perception passive et les autres valeurs passives n’ont pas besoin de dés.',
        ],
      },
      deathSaves: {
        heading: 'Sauvegardes contre la mort',
        points: [
          'Sauvegardes contre la mort de D&D 5e : 10 ou plus réussit, un 1 naturel compte pour deux échecs, un 20 naturel ramène le personnage avec 1 point de vie. Trois réussites : stabilisé ; trois échecs : mort.',
          'Avec « Noter les sauvegardes contre la mort » activé, GMEyesOnly coche les cases de la fiche, et DeathTracker ou HealthColors les comptent comme d’habitude. Le joueur mourant peut voir les cases sur sa fiche.',
          'Avec DeathTracker installé, le MJ reçoit un bouton de sauvegarde contre la mort quand un personnage joueur commence à mourir, et !eyesonly deathsaves lance pour tous les mourants.',
          'Pathfinder 2e : le test de récupération utilise DD 10 + la valeur Mourant ; modifiez Mourant sur la fiche ensuite.',
        ],
      },
      trays: {
        heading: 'Plateaux de dés',
        points: [
          'Le plateau de dés super-secret (MJ seulement) et le plateau de dés secret sont disposés comme le lanceur de dés de Roll20 : un clic lance de 1 à 6 dés de n’importe quel type.',
          'Le lanceur de dés de Roll20 n’a pas d’onglet Super-Secret ; le plateau de dés super-secret comble ce manque.',
          'Le plateau de dés secret n’arrive chez les joueurs que si « Les joueurs reçoivent le plateau de dés secret » est activé.',
          'Les boutons sous la grille ouvrent le menu des jets pour le jeton sélectionné.',
        ],
      },
      triggers: {
        heading: 'Déclencheurs de piège',
        points: [
          'Sélectionnez un jeton (un jeton caché sur le calque MJ convient bien) et lancez !eyesonly trigger set save dex --dc 13.',
          'Quand le jeton d’un personnage joueur s’arrête dedans, GMEyesOnly lance en super-secret pour lui et chuchote le résultat au MJ.',
          '--once each : chaque personnage lance une fois ; --once first : seulement le premier personnage ; --once always : à chaque fois qu’un jeton entre.',
          '--radius 2 utilise un cercle de 2 cases de la grille autour du déclencheur au lieu de sa propre taille.',
          'Les déplacements faits avec TokenMod sont aussi détectés.',
        ],
      },
      systems: {
        heading: 'Systèmes de jeu',
        points: [
          'D&D 5e, fiches 2014 et 2024 : jets de sauvegarde, tests de caractéristique, les 18 compétences, Perception, Investigation et Perspicacité passives, sauvegardes contre la mort, initiative et concentration, avec avantage et désavantage.',
          'Pathfinder 2e (fiche Roll20) : jets de sauvegarde, Perception, compétences et chaque Connaissance, tests nus et tests de récupération, avec quatre degrés de réussite.',
          'Générique : d20 + modificateur, d100 sous une cible, 2d6, 3d6 et X sur 6, pour tout jeu sans prise en charge de fiche.',
          'Auto choisit selon la fiche de chaque personnage ; le réglage Système de jeu en fixe un pour toute la partie.',
        ],
      },
      handouts: {
        heading: 'Documents',
        colName: 'Document',
        colDesc: 'À quoi il sert',
        party:
          'MJ seulement : cases à cocher pour les jets de groupe, et les boutons de jet de groupe.',
        superTray: 'MJ seulement : grille de dés pour les jets super-secrets.',
        tray: 'Grille de dés pour les jets secrets ; dans le journal des joueurs quand le MJ l’autorise.',
        log: 'MJ seulement : les jets secrets les plus récents, avec des boutons Révéler.',
        deck: 'MJ seulement : des boutons pour chaque commande.',
      },
      mods: {
        heading: 'Avec d’autres Mods',
        points: [
          'DeathTracker : boutons de sauvegarde contre la mort pour les mourants, et les sauvegardes contre la mort sur la fiche sont comptées tout de suite.',
          'HealthColors : les sauvegardes contre la mort inscrites sur la fiche sont comptées comme d’habitude.',
          'TokenMod : les jetons déclencheurs voient les déplacements faits avec TokenMod.',
          'D’autres Mods peuvent lancer en secret via GMEyesOnly.roll() et suivre chaque jet avec GMEyesOnly.onRoll() ; voir le README.',
        ],
      },
      commands: {
        heading: 'Commandes',
        intro:
          'Chaque commande commence par !eyesonly. Options : --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Commande',
        colDesc: 'Ce qu’elle fait',
      },
      settings: {
        heading: 'Réglages',
        intro: 'Modifiez les réglages avec !eyesonly set, ou avec le bouton Réglages.',
        colKey: 'Clé',
        colName: 'Réglage',
        colDesc: 'Ce qu’il fait',
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          'Aucune carte secrète de Roll20 ne s’affiche : la partie est peut-être sur le client Legacy. Lancez la vérification (!eyesonly check) ; GMEyesOnly enverra alors ses propres cartes.',
          'Un modificateur affiche +0 : la fiche n’a pas cette valeur. La carte indique « Introuvable sur la fiche ».',
          'Les fiches D&D 2024 nécessitent le bac à sable de l’API qui prend en charge getSheetItem (serveur API v1.5 ou Experimental).',
          'Roll20 peut encore jouer le son du chat quand un jet super-secret arrive.',
        ],
      },
      languages: {
        heading: 'Langues',
        body: 'Choisissez la langue avec !eyesonly set language <code>.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom natif',
        switch: 'Cliquez sur un code pour passer à cette langue.',
      },
      credits: {
        heading: 'Remerciements',
        maintainer: 'Écrit par',
        thanks: 'Merci à Hellion pour l’idée.',
      },
    },
  };

  const TRANSLATION$e = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Geheimer Wurf',
      secretRoll: 'Geheimer Wurf',
      superSecretRoll: 'Supergeheimer Wurf',
      revealed: 'Geheimer Wurf aufgedeckt',
      group: 'Gruppenwurf: {roll}',
      groupRevealed: 'Gruppenwurf aufgedeckt: {roll}',
      check: 'Test für geheime Würfe',
      deathSave: 'Todesrettungswurf',
      trigger: 'Auslöser',
      triggers: 'Auslöser',
      settings: 'GMEyesOnly-Einstellungen',
      status: 'GMEyesOnly-Status',
      help: 'GMEyesOnly-Befehle',
      party: 'Gruppe',
      log: 'Protokoll geheimer Würfe',
      trays: 'Würfelschalen',
      journal: 'Handouts',
    },
    welcome: {
      body: '**GMEyesOnly {version}** ist bereit. Öffne das Menü für geheime Würfe, oder führe den Test aus, um zu sehen, ob dieses Spiel die eigenen geheimen Wurfkarten von Roll20 zeigt.',
    },
    ready: {
      body: '**GMEyesOnly {version}** ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    menu: {
      rolls: 'Geheime Würfe',
      tools: 'Werkzeuge',
      pickCharacter: 'Wer würfelt?',
      noCharacters:
        'Du steuerst keine Charaktere. Wähle einen Token aus, den du steuerst, oder frag die SL.',
      rollingFor: 'Wurf für **{who}**.',
      optionsFor: '**{roll}** für **{who}**.',
      theParty: 'die Gruppe',
      pack: 'Würfe aus: {pack}',
    },
    groups: {
      save: 'Rettungswürfe',
      ability: 'Attributswürfe',
      skill: 'Fertigkeiten',
      passive: 'Passiv',
      other: 'Sterben und Weiteres',
      check: 'Würfel',
      flat: 'Glatte Würfe',
    },
    rollLabels: {
      save: 'Rettungswurf auf {name}',
      ability: 'Attributswurf auf {name}',
      lore: 'Wissen: {name}',
    },
    rollNames: {
      str: 'Stärke',
      dex: 'Geschicklichkeit',
      con: 'Konstitution',
      int: 'Intelligenz',
      wis: 'Weisheit',
      cha: 'Charisma',
      acrobatics: 'Akrobatik',
      animal_handling: 'Mit Tieren umgehen',
      arcana: 'Arkane Kunde',
      athletics: 'Athletik',
      deception: 'Täuschen',
      history: 'Geschichte',
      insight: 'Motiv erkennen',
      intimidation: 'Einschüchtern',
      investigation: 'Nachforschungen',
      medicine: 'Heilkunde',
      nature: 'Naturkunde',
      perception: 'Wahrnehmung',
      performance: 'Auftreten',
      persuasion: 'Überzeugen',
      religion: 'Religion',
      sleight_of_hand: 'Fingerfertigkeit',
      stealth: 'Heimlichkeit',
      survival: 'Überlebenskunst',
      crafting: 'Handwerk',
      diplomacy: 'Diplomatie',
      occultism: 'Okkultismus',
      society: 'Gesellschaft',
      thievery: 'Diebeskunst',
      fortitude: 'Zähigkeit',
      reflex: 'Reflex',
      will: 'Willen',
      passive_perception: 'Passive Wahrnehmung',
      passive_investigation: 'Passive Nachforschungen',
      passive_insight: 'Passives Motiv erkennen',
      death: 'Rettungswurf gegen den Tod',
      initiative: 'Initiative',
      concentration: 'Konzentration',
      flat_concealed: 'Glatter Wurf (verborgen, SG 5)',
      flat_hidden: 'Glatter Wurf (versteckt, SG 11)',
      flat_persistent: 'Glatter Wurf (anhaltender Schaden, SG 15)',
      flat_custom: 'Glatter Wurf',
      recovery: 'Erholungswurf',
      check_d20: 'd20 + Modifikator',
      check_d100: 'd100 unter Zielwert',
      check_2d6: '2d6 + Modifikator',
      check_3d6: '3d6 unter Zielwert',
      check_xin6: 'X von 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Vorteil',
      dis: 'Nachteil',
    },
    modes: {
      sr: 'Geheim',
      ssr: 'Supergeheim',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Kritischer Erfolg',
      success: 'Erfolg',
      failure: 'Fehlschlag',
      critFailure: 'Kritischer Fehlschlag',
      revive: 'Natürliche 20: wieder auf den Beinen',
      twoFailures: 'Natürliche 1: zwei Fehlschläge',
    },
    flags: {
      nat20: 'natürliche 20',
      nat1: 'natürliche 1',
    },
    card: {
      character: 'Charakter',
      roll: 'Wurf',
      dice: 'Würfel',
      modifier: 'Modifikator',
      total: 'Gesamt',
      dc: 'SG',
      dcValue: 'SG {dc}',
      passive: 'Passiv',
      noDice: 'Keine Würfel: der Wert vom Bogen',
      noResult: 'Roll20 hat kein Ergebnis geliefert. Versuch es noch einmal oder prüfe die Würfel.',
      notOnSheet: 'Nicht auf dem Bogen gefunden: mit +0 gewürfelt.',
      supportUnknown:
        'Diese Karte erscheint, weil die eigene geheime Karte von Roll20 in diesem Spiel vielleicht nicht angezeigt wird.',
      revealedTo: '{count} Spieler(n) gezeigt.',
      revealedNobody: 'Kein Spieler steuert diesen Charakter, daher hat nur die SL es gesehen.',
    },
    player: {
      sent: 'Du hast der SL einen geheimen Wurf geschickt',
    },
    group: {
      passes: '{passes} von {total} bestanden.',
      skipped: 'Diesen Wurf gibt es nicht für: {names}',
      revealedTo: 'Den Spielern dieser Charaktere gezeigt: {names}',
      revealedNobody: 'Kein Spieler steuert: {names}',
    },
    death: {
      prompt: '**{name}** liegt im Sterben.',
      count: 'Todesrettungswürfe: **{s}** Erfolge, **{f}** Fehlschläge.',
      stable: '**{name}** ist stabil.',
      dead: '**{name}** ist gestorben.',
      revive: '**{name}** hat eine natürliche 20 gewürfelt und erhält 1 Trefferpunkt zurück.',
      written: 'Auf den Bogen geschrieben.',
      notWritten: 'Nicht auf den Bogen geschrieben (Einstellung „Todesrettungswürfe festhalten“).',
      nobody:
        'Niemand liegt im Sterben. Wähle Token aus, um Todesrettungswürfe für sie zu würfeln.',
      recovered: '**{name}** liegt nicht mehr im Sterben (Sterbend {from} → 0).',
      dyingNow: '**{name}**: Sterbend {from} → {to}.',
      recoveryManual: 'Ändere den Wert „Sterbend“ auf dem Bogen.',
    },
    check: {
      intro:
        'Klicke auf die Schaltfläche unten. Sie schickt einen winzigen geheimen Wurf **aus deinem eigenen Browser**; daran zeigt sich, ob dieses Spiel die geheimen Würfe von Roll20 kennt.',
      legacyHint:
        'Wenn Roll20 **Unrecognized command** meldet, läuft dieses Spiel auf dem Legacy-Client: Klicke auf **Legacy-Client**. GMEyesOnly schickt dann immer seine eigene Karte.',
      works:
        'Geheime Würfe funktionieren in diesem Spiel. GMEyesOnly überlässt die Karten jetzt Roll20 und ergänzt nur SG, Ergebnis und Aufdecken, wenn es etwas zu ergänzen gibt.',
      learned:
        'Ein in diesem Spiel getippter geheimer Wurf hat GMEyesOnly erreicht, also zeigt Roll20 hier seine eigenen geheimen Karten. GMEyesOnly wiederholt sie nicht mehr.',
      recorded: 'Unterstützung geheimer Würfe: **{status}**.',
      status: 'Unterstützung geheimer Würfe: **{status}**.',
    },
    support: {
      unknown: 'noch nicht geprüft',
      yes: 'Roll20 zeigt geheime Karten',
      no: 'Legacy-Client: GMEyesOnly zeigt eigene Karten',
      since: '{status} (seit {date})',
    },
    party: {
      title: 'Gruppe',
      intro:
        'Hake an, wer an Gruppenwürfen teilnimmt, und wähle dann unten einen Wurf. Jeder Wurf fragt nach einem SG (leer lassen für keinen).',
      none: 'Noch keine Spielercharaktere: Ein Charakter zählt, sobald ein Spieler ihn steuert oder sein Bogen ein Spielercharakterbogen ist.',
      mode: 'Gruppenwürfe sind',
      packNote: 'Würfe aus: {pack}',
      open: 'Die Gruppenliste und die Schaltflächen für Gruppenwürfe stehen im Handout:',
    },
    tray: {
      title: 'Geheime Würfelschale',
      superTitle: 'Supergeheime Würfelschale',
      intro:
        'Klicken, um geheim zu würfeln: Die SL sieht das Ergebnis; du siehst „Du hast der SL einen geheimen Wurf geschickt“.',
      superIntro:
        'Supergeheime Würfe: Niemand außer der SL weiß, dass sie stattgefunden haben. Der Würfelroller von Roll20 hat keinen Reiter für supergeheime Würfe.',
      advantage: 'Vorteil',
      disadvantage: 'Nachteil',
      modifier: '+ Modifikator',
      custom: 'Andere Würfel…',
      forSelected: 'Für den ausgewählten Token würfeln',
      shared: 'Spieler sehen die geheime Würfelschale.',
      notShared:
        'Nur die SL sieht die Würfelschalen. Schalte „Spieler bekommen die geheime Würfelschale“ ein, um die geheime zu teilen.',
    },
    log: {
      title: 'Protokoll geheimer Würfe',
      subtitle: 'neueste zuerst, bis zu {count}',
      empty: 'Noch keine geheimen Würfe.',
      time: 'Zeit (UTC)',
      who: 'Wer',
      roll: 'Wurf',
      total: 'Gesamt',
      dc: 'SG',
      outcome: 'Ergebnis',
      revealed: 'Aufgedeckt',
      yes: 'ja',
    },
    trigger: {
      set: '{count} Auslöser gesetzt.',
      cleared: '{count} Auslöser entfernt.',
      reset: '{count} Auslöser wieder bereit.',
      none: 'Noch keine Auslöser.',
      howTo:
        'Wähle einen Token aus (ein versteckter auf der SL-Ebene eignet sich gut), dann: !eyesonly trigger set save dex --dc 13',
      fired: 'Auslöser: **{area}**',
      noRoll: '**{name}** hat einen Auslöser ausgelöst, aber der Bogen hat keinen Wurf „{roll}“.',
      unnamed: 'unbenannter Auslöser',
      spent: 'verbraucht',
      once_each: 'einmal pro Charakter',
      once_first: 'nur der erste Charakter',
      once_always: 'jedes Mal',
      firedCount: '{count}× gewürfelt',
    },
    status: {
      version: 'Version',
      support: 'Unterstützung geheimer Würfe',
      pack: 'System',
      partyPack: 'Gruppenwürfe aus',
      triggers: 'Auslöser',
      mods: 'Andere gefundene Mods',
      noMods: 'keine',
    },
    journal: {
      rebuilt: 'Handouts Hilfe, Command Deck, Gruppe, Protokoll und Würfelschale neu erstellt.',
    },
    values: {
      on: 'An',
      off: 'Aus',
    },
    prompts: {
      dc: 'SG (leer für keinen)',
      modifier: 'Zusätzlicher Modifikator',
      dice: 'Würfel (zum Beispiel 2d6+1)',
    },
    buttons: {
      menu: 'Menü',
      rollSelected: 'Für Auswahl würfeln',
      groupRoll: 'Gruppenwurf',
      party: 'Gruppe',
      deathSaves: 'Rettungswürfe gegen den Tod',
      deathSave: 'Geheimer Wurf gegen den Tod',
      deathSaveSuper: 'Supergeheim',
      dice: 'Würfel',
      diceSecret: 'Geheime Würfel',
      diceSuper: 'Supergeheime Würfel',
      trays: 'Würfelschalen',
      log: 'Protokoll',
      triggers: 'Auslöser',
      triggerReset: 'Alle Auslöser zurücksetzen',
      settings: 'Einstellungen',
      help: 'Hilfe',
      status: 'Status',
      check: 'Test',
      checkNow: 'Geheime Würfe testen',
      legacy: 'Legacy-Client',
      works: 'Hat geklappt',
      reveal: 'Aufdecken',
      revealShort: 'Aufdecken',
      revealAll: 'Allen aufdecken',
      revealAllPlayers: 'Jedem Spieler aufdecken',
      reroll: 'Neu würfeln',
      extraMod: '+ Modifikator',
      back: 'Zurück',
      all: 'Alle',
      none: 'Keine',
      playersPage: 'Spielerseite',
      clearLog: 'Protokoll leeren',
      reset: 'Zurücksetzen',
      remove: 'Entfernen',
      hideReady: 'Beim Laden ausblenden',
    },
    errors: {
      internal: 'Etwas ist schiefgelaufen. Die API-Konsole zeigt die Details.',
      gmOnly: 'Nur die SL kann das tun.',
      noTarget: 'Wer würfelt?',
      noTargetHint: 'Wähle einen Token aus, den du steuerst, oder öffne das Menü mit !eyesonly.',
      rollUsage: 'Gib den Wurf an: eine Wurfart und einen Wurf.',
      unknownRoll: 'Unbekannter Wurf: {roll}',
      unknownRollHint: 'Öffne das Menü mit !eyesonly, um die Würfe für diesen Bogen zu sehen.',
      unknownGroup: 'Unbekannte Wurfart: {group}',
      badDice: 'Diese Würfel lassen sich nicht würfeln: {dice}',
      badDiceHint: 'Verwende Würfel wie 1d20+3, 2d20kh1, 4d6 oder 3dF.',
      badSetting: '{key} kann nicht auf „{value}“ gesetzt werden.',
      badSettingHint: 'Öffne die Einstellungen mit !eyesonly set.',
      badSupport: 'Verwende: !eyesonly support yes, no oder unknown.',
      rollGone: 'Dieser Wurf wird nicht mehr aufbewahrt.',
      cannotReroll: 'Dieser Wurf kann nicht erneut gewürfelt werden.',
      nobodyRolled: 'Niemand konnte diesen Wurf machen.',
      nobodyRolledHint: 'Hake Gruppenmitglieder im Handout Gruppe an (!eyesonly party).',
      noDeathSave: '{name} hat auf diesem Bogen keinen Todesrettungswurf.',
      triggerUsage: 'Wähle den oder die Auslöser-Token aus und gib an, welcher Wurf.',
      unknownCommand: 'Unbekannter Befehl: {command}',
      groupDeath:
        'Todesrettungswürfe werden für die Sterbenden gewürfelt: Verwende „Rettungswürfe gegen den Tod“.',
    },
    settings: {
      language: {
        label: 'Sprache',
        desc: 'Sprache für Menüs, Karten und Handouts.',
      },
      pack: {
        label: 'Spielsystem',
        desc: 'Welche Würfe die Menüs anbieten. Automatisch wählt nach dem Bogen jedes Charakters.',
        options: {
          auto: 'Automatisch (nach Bogen)',
          generic: 'Allgemeine Würfel',
          dnd5e: 'D&D 5e (2014 und 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Standardwurf',
        desc: 'Geheim oder supergeheim, für Würfe, die es nicht angeben.',
        options: { sr: 'Geheim', ssr: 'Supergeheim' },
      },
      playerSuperSecret: {
        label: 'Spieler dürfen supergeheim würfeln',
        desc: 'Aus: Spieler machen nur geheime Würfe, denn ein Spieler, der von einem Wurf weiß, macht einen supergeheimen Wurf zunichte.',
      },
      askDc: {
        label: 'Nach einem SG fragen',
        desc: 'Bei jedem Wurf, nur bei Gruppenwürfen oder nie. Gefragt wird nur die SL.',
        options: { always: 'Jeder Wurf', group: 'Gruppenwürfe', never: 'Nie' },
      },
      askOptions: {
        label: 'Optionsschritt zeigen',
        desc: 'Vorteil, zusätzlicher Modifikator, geheim oder supergeheim vor jedem Wurf. Aus: sofort würfeln.',
      },
      revealEvery: {
        label: 'Aufdecken-Schaltfläche bei jedem Wurf',
        desc: 'Eine SL-Zeile mit Aufdecken hinzufügen, auch wenn es keinen SG gibt (Spiele, in denen Roll20 seine eigene Karte zeigt).',
      },
      revealTo: {
        label: 'Aufdecken zeigt es',
        desc: 'Dem Würfelnden und den Spielern des Charakters, oder allen.',
        options: { roller: 'Dem Würfelnden', all: 'Allen' },
      },
      showDcOnReveal: {
        label: 'SG beim Aufdecken zeigen',
        desc: 'SG und Ergebnis mitzeigen, wenn ein Wurf aufgedeckt wird.',
      },
      groupRoll20Cards: {
        label: 'Gruppenwürfe zeigen Roll20-Karten',
        desc: 'Aus: Ein Gruppenwurf schickt eine Gruppenkarte statt einer Roll20-Karte pro Charakter.',
      },
      playerTray: {
        label: 'Spieler bekommen die geheime Würfelschale',
        desc: 'Das Handout Geheime Würfelschale in das Journal jedes Spielers legen.',
      },
      logSize: {
        label: 'Protokollgröße',
        desc: 'Wie viele Würfe das Protokoll geheimer Würfe zeigt.',
      },
      deathSaveRecord: {
        label: 'Todesrettungswürfe festhalten',
        desc: 'D&D 5e: Die Kästchen für Todesrettungswürfe auf dem Bogen ankreuzen, damit DeathTracker oder HealthColors sie zählen. Der sterbende Spieler kann die Kästchen sehen.',
        options: { sheet: 'Auf dem Bogen', off: 'Nur Karte' },
      },
      deathSavePrompt: {
        label: 'Nachfragen, wenn ein SC im Sterben liegt',
        desc: 'Mit DeathTracker: Der SL eine Schaltfläche für den Todesrettungswurf flüstern, wenn ein Spielercharakter zu sterben beginnt.',
      },
      deathSaveTurn: {
        label: 'Zu Beginn seines Zuges nachfragen',
        desc: 'Mit DeathTracker: Der SL eine Schaltfläche für den Todesrettungswurf flüstern, wenn ein sterbender Charakter am Zug ist.',
      },
      triggerOnce: {
        label: 'Auslöser lösen aus',
        desc: 'Die Vorgabe für neue Auslöser.',
        options: {
          each: 'Einmal pro Charakter',
          first: 'Nur der erste Charakter',
          always: 'Jedes Mal',
        },
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      },
    },
    help: {
      menu: 'Das Menü öffnen.',
      roll: 'Für den oder die ausgewählten Token oder deinen Charakter würfeln, z. B. „roll skill stealth --dc 15 --ssr“.',
      ids: 'Für diese Token oder Charaktere statt der ausgewählten würfeln.',
      dice: 'Einfache Würfel geheim würfeln, z. B. „dice 2d6+1 --ssr“.',
      group:
        'SL: Für jedes angehakte Gruppenmitglied würfeln; eine Gruppenkarte mit bestanden oder nicht bestanden.',
      party: 'SL: Das Handout Gruppe öffnen, um anzuhaken, wer an Gruppenwürfen teilnimmt.',
      deathsaves:
        'SL: Geheime Todesrettungswürfe für alle Sterbenden (DeathTracker) oder für die ausgewählten Token.',
      reveal: 'SL: Einen geheimen Wurf dem Würfelnden zeigen, oder mit „all“ allen.',
      reroll: 'SL: Mit denselben Entscheidungen erneut würfeln.',
      log: 'SL: Das Handout Protokoll geheimer Würfe öffnen („clear“ leert es).',
      tray: 'SL: Die Handouts Geheime und Supergeheime Würfelschale erstellen.',
      triggerSet: 'SL: Den oder die ausgewählten Token zum Fallenauslöser machen.',
      trigger: 'SL: Auslöser entfernen, auflisten oder zurücksetzen.',
      check: 'SL: Prüfen, ob dieses Spiel die eigenen geheimen Karten von Roll20 zeigt.',
      set: 'SL: Einstellungen zeigen oder ändern.',
      status: 'SL: Version, Unterstützung geheimer Würfe und andere gefundene Mods.',
      journal: 'SL: Die Handouts neu erstellen.',
      help: 'Diese Liste zeigen.',
    },
    deck: {
      subtitle: 'Command Deck',
      rollsDesc: 'Geheime Würfe für die ausgewählten Token, die Gruppe oder die Sterbenden.',
      diceTitle: 'Würfel',
      diceDesc: 'Einfache Würfel, geheim oder supergeheim, und die Würfelschalen.',
      partyTitle: 'Gruppe und Protokoll',
      partyDesc: 'Wer an Gruppenwürfen teilnimmt, und jeder geheime Wurf bisher.',
      triggersTitle: 'Auslöser',
      triggersDesc: 'Fallen-Token, die für jeden würfeln, der sie betritt.',
      toolsDesc: 'Einstellungen, der Test für geheime Würfe, Status und Hilfe.',
      footer: 'Die vollständige Anleitung steht im Handout „{help}“.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Geheime und supergeheime Würfe für jedes Spiel',
      footer: 'Schaltflächen für jeden Befehl stehen im Handout „{deck}“.',
      overview: {
        heading: 'Überblick',
        body: 'GMEyesOnly macht die geheimen Würfe (/sr) und supergeheimen Würfe (/ssr) von Roll20 einfach: Menüs für Rettungswürfe, Attributswürfe, Fertigkeiten und Todesrettungswürfe lesen den Modifikator vom Bogen, die SL sieht, ob ein Wurf gegen den SG gelingt, Würfe lassen sich später aufdecken, und ein Protokoll hält sie alle fest. Gruppenwürfe, Würfelschalen und Fallenauslöser sind dabei. Es funktioniert mit jedem Spiel: D&D 5e (Bögen 2014 und 2024) und Pathfinder 2e haben ihre Würfe eingebaut, und einfache Würfel funktionieren überall.',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Tippe !eyesonly (oder öffne das Command Deck) und klicke auf „Test“. Der Test zeigt, ob dieses Spiel die geheimen Wurfkarten von Roll20 hat.',
          'Wähle einen Token aus und klicke auf „Für Auswahl würfeln“: erst die Wurfart, dann den Wurf, dann die Optionen.',
          'Spieler tippen !eyesonly, um für ihre eigenen Charaktere zu würfeln.',
          'Für einen Gruppenwurf öffne „Gruppe“, hake an, wer mitmacht, und klicke auf einen Wurf.',
          'Klicke auf einer Karte auf „Aufdecken“, sobald der richtige Moment gekommen ist.',
        ],
      },
      cards: {
        heading: 'Was die SL sieht',
        points: [
          'Jeder Wurf geht als echtes /sr oder /ssr hinaus; in Spielen, die das unterstützen, sieht die SL also die eigene geheime Karte von Roll20.',
          'Wenn es etwas gibt, das die Karte von Roll20 nicht zeigen kann (ein SG, bestanden oder nicht, ein Gruppenwurf, ein Todesrettungswurf), folgt eine kurze SL-Zeile mit dem Ergebnis und einer Aufdecken-Schaltfläche.',
          'In Spielen auf dem Legacy-Client von Roll20 erscheinen geheime Würfe gar nicht, daher schickt GMEyesOnly stattdessen seine eigene Karte mit dem Wurf. Bis der Test ausgeführt wurde, schickt es ebenfalls seine eigene Karte, damit nichts verloren geht.',
          'Ein Spieler, der geheim würfelt, sieht „Du hast der SL einen geheimen Wurf geschickt“, wie in Roll20. Ein supergeheimer Wurf zeigt dem Spieler nichts.',
          'Von Hand getippte geheime Würfe oder solche aus dem Würfelroller von Roll20 oder aus Token-Reaktionen werden ebenfalls protokolliert.',
        ],
      },
      players: {
        heading: 'Spieler',
        points: [
          'Spieler würfeln für Charaktere, die sie steuern, über !eyesonly oder die geheime Würfelschale.',
          'Spieler würfeln geheim; supergeheime Würfe bleiben der SL vorbehalten, es sei denn, „Spieler dürfen supergeheim würfeln“ ist an.',
          'Modifikatoren kommen vom Bogen, Spieler müssen also keine Attributnamen kennen.',
        ],
      },
      group: {
        heading: 'Gruppenwürfe',
        points: [
          'Das Handout Gruppe listet jeden Spielercharakter (von einem Spieler gesteuert oder laut Bogen ein Spielercharakter) mit einem Kästchen. Klicke auf einen Namen, um ihn an- oder abzuhaken; „Alle“, „Keine“ und „Spielerseite“ setzen alle auf einmal.',
          'Klicke auf einen Wurf im Handout Gruppe oder auf „Gruppenwurf“ im Menü, um für alle Angehakten zu würfeln. Eine Gruppenkarte zeigt jedes Ergebnis und ob es bestanden ist.',
          'Aufdecken lässt sich mit „Jedem Spieler aufdecken“, mit „Allen aufdecken“ oder Zeile für Zeile. Bei „Jedem Spieler aufdecken“ sieht jeder Spieler nur seinen eigenen Wurf, und die SL bekommt eine Zusammenfassung.',
          'Wer mehrere Token auswählt und würfelt, bekommt ebenfalls eine Gruppenkarte.',
          'Passive Wahrnehmung und die anderen passiven Werte brauchen keine Würfel.',
        ],
      },
      deathSaves: {
        heading: 'Todesrettungswürfe',
        points: [
          'Todesrettungswürfe in D&D 5e: 10 oder mehr ist ein Erfolg, eine natürliche 1 zählt als zwei Fehlschläge, eine natürliche 20 bringt den Charakter mit 1 Trefferpunkt zurück. Drei Erfolge: stabil; drei Fehlschläge: tot.',
          'Mit „Todesrettungswürfe festhalten“ an kreuzt GMEyesOnly die Kästchen auf dem Bogen an, und DeathTracker oder HealthColors zählen sie wie gewohnt. Der sterbende Spieler kann die Kästchen auf seinem Bogen sehen.',
          'Mit installiertem DeathTracker bekommt die SL eine Schaltfläche für den Todesrettungswurf, wenn ein Spielercharakter zu sterben beginnt, und !eyesonly deathsaves würfelt für alle Sterbenden.',
          'Pathfinder 2e: Der Erholungswurf nutzt SG 10 + den Wert Sterbend; ändere Sterbend danach auf dem Bogen.',
        ],
      },
      trays: {
        heading: 'Würfelschalen',
        points: [
          'Die supergeheime Würfelschale (nur SL) und die geheime Würfelschale sind wie der Würfelroller von Roll20 aufgebaut: Ein Klick würfelt 1 bis 6 eines beliebigen Würfels.',
          'Der Würfelroller von Roll20 hat keinen Super-Secret-Reiter; die supergeheime Würfelschale füllt diese Lücke.',
          'Die geheime Würfelschale erreicht Spieler nur, wenn „Spieler bekommen die geheime Würfelschale“ an ist.',
          'Die Schaltflächen unter dem Raster öffnen das Wurfmenü für den ausgewählten Token.',
        ],
      },
      triggers: {
        heading: 'Fallenauslöser',
        points: [
          'Wähle einen Token aus (ein versteckter Token auf der SL-Ebene eignet sich gut) und führe !eyesonly trigger set save dex --dc 13 aus.',
          'Wenn der Token eines Spielercharakters darin stehen bleibt, würfelt GMEyesOnly supergeheim für ihn und flüstert der SL das Ergebnis.',
          '--once each: Jeder Charakter würfelt einmal; --once first: nur der erste Charakter; --once always: jedes Mal, wenn ein Token hineinkommt.',
          '--radius 2 nutzt einen Kreis von 2 Rasterfeldern um den Auslöser statt seiner eigenen Größe.',
          'Bewegungen mit TokenMod werden ebenfalls erkannt.',
        ],
      },
      systems: {
        heading: 'Spielsysteme',
        points: [
          'D&D 5e, Bögen 2014 und 2024: Rettungswürfe, Attributswürfe, alle 18 Fertigkeiten, passive Wahrnehmung, Nachforschungen und Motiv erkennen, Todesrettungswürfe, Initiative und Konzentration, mit Vorteil und Nachteil.',
          'Pathfinder 2e (Roll20-Bogen): Rettungswürfe, Wahrnehmung, Fertigkeiten und alle Wissensfertigkeiten, glatte Würfe und Erholungswürfe, mit vier Erfolgsgraden.',
          'Allgemein: d20 + Modifikator, d100 unter einem Zielwert, 2d6, 3d6 und X von 6, für jedes Spiel ohne Bogenunterstützung.',
          'Automatisch wählt nach dem Bogen jedes Charakters; die Einstellung Spielsystem legt eines für das ganze Spiel fest.',
        ],
      },
      handouts: {
        heading: 'Handouts',
        colName: 'Handout',
        colDesc: 'Wozu es dient',
        party: 'Nur SL: Kästchen für Gruppenwürfe und die Schaltflächen für Gruppenwürfe.',
        superTray: 'Nur SL: Würfelraster für supergeheime Würfe.',
        tray: 'Würfelraster für geheime Würfe; in den Journalen der Spieler, wenn die SL es erlaubt.',
        log: 'Nur SL: die neuesten geheimen Würfe, mit Aufdecken-Schaltflächen.',
        deck: 'Nur SL: Schaltflächen für jeden Befehl.',
      },
      mods: {
        heading: 'Zusammenarbeit mit anderen Mods',
        points: [
          'DeathTracker: Schaltflächen für Todesrettungswürfe für die Sterbenden, und Todesrettungswürfe auf dem Bogen werden sofort gezählt.',
          'HealthColors: Auf den Bogen geschriebene Todesrettungswürfe werden wie gewohnt gezählt.',
          'TokenMod: Auslöser-Token erkennen Bewegungen mit TokenMod.',
          'Andere Mods können über GMEyesOnly.roll() geheim würfeln und mit GMEyesOnly.onRoll() jeden Wurf mitbekommen; siehe die README.',
        ],
      },
      commands: {
        heading: 'Befehle',
        intro:
          'Jeder Befehl beginnt mit !eyesonly. Flags: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Befehl',
        colDesc: 'Was er tut',
      },
      settings: {
        heading: 'Einstellungen',
        intro: 'Ändere Einstellungen mit !eyesonly set oder über die Schaltfläche Einstellungen.',
        colKey: 'Schlüssel',
        colName: 'Einstellung',
        colDesc: 'Was sie tut',
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'Keine geheime Karte von Roll20 erscheint: Das Spiel läuft vielleicht auf dem Legacy-Client. Führe den Test aus (!eyesonly check); GMEyesOnly schickt dann seine eigenen Karten.',
          'Ein Modifikator zeigt +0: Der Bogen hat diesen Wert nicht. Die Karte sagt „Nicht auf dem Bogen gefunden“.',
          'Bögen für D&D 2024 brauchen die Sandbox, die getSheetItem unterstützt (API-Server v1.5 oder Experimental).',
          'Roll20 spielt vielleicht trotzdem seinen Chat-Ton, wenn ein supergeheimer Wurf ankommt.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Wähle die Sprache mit !eyesonly set language <code>.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenbezeichnung',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      },
      credits: {
        heading: 'Mitwirkende',
        maintainer: 'Geschrieben von',
        thanks: 'Danke an Hellion für die Idee.',
      },
    },
  };

  const TRANSLATION$d = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Μυστική ρίψη',
      secretRoll: 'Μυστική ρίψη',
      superSecretRoll: 'Υπερμυστική ρίψη',
      revealed: 'Η μυστική ρίψη αποκαλύφθηκε',
      group: 'Ομαδική ρίψη: {roll}',
      groupRevealed: 'Η ομαδική ρίψη αποκαλύφθηκε: {roll}',
      check: 'Έλεγχος μυστικών ρίψεων',
      deathSave: 'Σωτήρια ρίψη θανάτου',
      trigger: 'Πυροδότης',
      triggers: 'Πυροδότες',
      settings: 'Ρυθμίσεις GMEyesOnly',
      status: 'Κατάσταση GMEyesOnly',
      help: 'Εντολές GMEyesOnly',
      party: 'Ομάδα',
      log: 'Αρχείο μυστικών ρίψεων',
      trays: 'Δίσκοι ζαριών',
      journal: 'Φυλλάδια',
    },
    welcome: {
      body: 'Το **GMEyesOnly {version}** είναι έτοιμο. Ανοίξτε το μενού για μυστικές ρίψεις ή εκτελέστε τον έλεγχο για να δείτε αν αυτό το παιχνίδι εμφανίζει τις κάρτες μυστικών ρίψεων του ίδιου του Roll20.',
    },
    ready: {
      body: 'Το **GMEyesOnly {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    menu: {
      rolls: 'Μυστικές ρίψεις',
      tools: 'Εργαλεία',
      pickCharacter: 'Ποιος ρίχνει;',
      noCharacters:
        'Δεν ελέγχετε κανέναν χαρακτήρα. Επιλέξτε ένα πιόνι που ελέγχετε ή ρωτήστε τον GM.',
      rollingFor: 'Ρίψη για **{who}**.',
      optionsFor: '**{roll}** για **{who}**.',
      theParty: 'την ομάδα',
      pack: 'Ρίψεις από: {pack}',
    },
    groups: {
      save: 'Σωτήριες ρίψεις',
      ability: 'Έλεγχοι ικανοτήτων',
      skill: 'Δεξιότητες',
      passive: 'Παθητικές',
      other: 'Σωτήρια ρίψη θανάτου και άλλα',
      check: 'Ζάρια',
      flat: 'Απλοί έλεγχοι',
    },
    rollLabels: {
      save: '{name}: σωτήρια ρίψη',
      ability: '{name}: έλεγχος',
      lore: 'Γνώση: {name}',
    },
    rollNames: {
      str: 'Δύναμη',
      dex: 'Επιδεξιότητα',
      con: 'Κράση',
      int: 'Ευφυΐα',
      wis: 'Σοφία',
      cha: 'Χάρισμα',
      acrobatics: 'Ακροβατικά',
      animal_handling: 'Χειρισμός ζώων',
      arcana: 'Απόκρυφη γνώση',
      athletics: 'Αθλητισμός',
      deception: 'Εξαπάτηση',
      history: 'Ιστορία',
      insight: 'Διορατικότητα',
      intimidation: 'Εκφοβισμός',
      investigation: 'Διερεύνηση',
      medicine: 'Ιατρική',
      nature: 'Φύση',
      perception: 'Αντίληψη',
      performance: 'Παράσταση',
      persuasion: 'Πειθώ',
      religion: 'Θρησκεία',
      sleight_of_hand: 'Επιδεξιότητα χεριών',
      stealth: 'Αθόρυβη κίνηση',
      survival: 'Επιβίωση',
      crafting: 'Χειροτεχνία',
      diplomacy: 'Διπλωματία',
      occultism: 'Αποκρυφισμός',
      society: 'Κοινωνία',
      thievery: 'Κλεψιά',
      fortitude: 'Αντοχή',
      reflex: 'Αντανακλαστικά',
      will: 'Θέληση',
      passive_perception: 'Παθητική αντίληψη',
      passive_investigation: 'Παθητική διερεύνηση',
      passive_insight: 'Παθητική διορατικότητα',
      death: 'Σωτήρια ρίψη θανάτου',
      initiative: 'Πρωτοβουλία',
      concentration: 'Συγκέντρωση',
      flat_concealed: 'Απλός έλεγχος (καλυμμένος, DC 5)',
      flat_hidden: 'Απλός έλεγχος (κρυμμένος, DC 11)',
      flat_persistent: 'Απλός έλεγχος (επίμονη ζημιά, DC 15)',
      flat_custom: 'Απλός έλεγχος',
      recovery: 'Έλεγχος ανάκαμψης',
      check_d20: 'd20 + τροποποιητής',
      check_d100: 'd100 κάτω από τον στόχο',
      check_2d6: '2d6 + τροποποιητής',
      check_3d6: '3d6 κάτω από τον στόχο',
      check_xin6: 'X στα 6',
    },
    rollModes: {
      normal: 'Κανονική',
      adv: 'Πλεονέκτημα',
      dis: 'Μειονέκτημα',
    },
    modes: {
      sr: 'Μυστική',
      ssr: 'Υπερμυστική',
      ssrShort: 'υπερ',
    },
    outcomes: {
      critSuccess: 'Κρίσιμη επιτυχία',
      success: 'Επιτυχία',
      failure: 'Αποτυχία',
      critFailure: 'Κρίσιμη αποτυχία',
      revive: 'Φυσικό 20: ξανά στα πόδια του',
      twoFailures: 'Φυσικό 1: δύο αποτυχίες',
    },
    flags: {
      nat20: 'φυσικό 20',
      nat1: 'φυσικό 1',
    },
    card: {
      character: 'Χαρακτήρας',
      roll: 'Ρίψη',
      dice: 'Ζάρια',
      modifier: 'Τροποποιητής',
      total: 'Σύνολο',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Παθητική',
      noDice: 'Χωρίς ζάρια: η τιμή του φύλλου',
      noResult: 'Το Roll20 δεν επέστρεψε αποτέλεσμα. Δοκιμάστε ξανά ή ελέγξτε τα ζάρια.',
      notOnSheet: 'Δεν βρέθηκε στο φύλλο: ρίχτηκε με +0.',
      supportUnknown:
        'Αυτή η κάρτα εμφανίζεται επειδή η μυστική κάρτα του ίδιου του Roll20 ίσως δεν εμφανίζεται σε αυτό το παιχνίδι.',
      revealedTo: 'Εμφανίστηκε σε {count} παίκτη(-ες).',
      revealedNobody: 'Κανένας παίκτης δεν ελέγχει αυτόν τον χαρακτήρα, οπότε μόνο ο GM την είδε.',
    },
    player: {
      sent: 'Στείλατε μια μυστική ρίψη στον GM',
    },
    group: {
      passes: '{passes} από {total} πέτυχαν.',
      skipped: 'Δεν υπάρχει τέτοια ρίψη για: {names}',
      revealedTo: 'Εμφανίστηκε στους παίκτες των: {names}',
      revealedNobody: 'Κανένας παίκτης δεν ελέγχει: {names}',
    },
    death: {
      prompt: '**{name}**: πεθαίνει.',
      count: 'Σωτήριες ρίψεις θανάτου: **{s}** επιτυχίες, **{f}** αποτυχίες.',
      stable: '**{name}**: σταθεροποιήθηκε.',
      dead: '**{name}**: πέθανε.',
      revive: '**{name}**: έφερε φυσικό 20 και ανακτά 1 πόντο ζωής.',
      written: 'Καταγράφηκε στο φύλλο.',
      notWritten: 'Δεν καταγράφηκε στο φύλλο (ρύθμιση «Καταγραφή σωτήριων ρίψεων θανάτου»).',
      nobody:
        'Κανείς δεν πεθαίνει. Επιλέξτε πιόνια για να ρίξετε σωτήριες ρίψεις θανάτου γι’ αυτά.',
      recovered: '**{name}**: δεν πεθαίνει πια (Ετοιμοθάνατος {from} → 0).',
      dyingNow: '**{name}**: Ετοιμοθάνατος {from} → {to}.',
      recoveryManual: 'Αλλάξτε την τιμή Ετοιμοθάνατος (Dying) στο φύλλο.',
    },
    check: {
      intro:
        'Πατήστε το παρακάτω κουμπί. Στέλνει μια μικρή μυστική ρίψη **από το δικό σας πρόγραμμα περιήγησης**, που δείχνει αν αυτό το παιχνίδι έχει τις μυστικές ρίψεις του Roll20.',
      legacyHint:
        'Αν το Roll20 πει **Unrecognized command**, αυτό το παιχνίδι τρέχει στον Legacy client: πατήστε **Legacy client**. Τότε το GMEyesOnly στέλνει πάντα τη δική του κάρτα.',
      works:
        'Οι μυστικές ρίψεις λειτουργούν σε αυτό το παιχνίδι. Το GMEyesOnly αφήνει πλέον τις κάρτες στο Roll20 και προσθέτει μόνο DC, αποτέλεσμα και Αποκάλυψη όταν υπάρχει κάτι να προσθέσει.',
      learned:
        'Μια μυστική ρίψη που πληκτρολογήθηκε σε αυτό το παιχνίδι έφτασε στο GMEyesOnly, άρα οι μυστικές κάρτες του ίδιου του Roll20 εμφανίζονται εδώ. Το GMEyesOnly θα σταματήσει να τις επαναλαμβάνει.',
      recorded: 'Υποστήριξη μυστικών ρίψεων: **{status}**.',
      status: 'Υποστήριξη μυστικών ρίψεων: **{status}**.',
    },
    support: {
      unknown: 'δεν έχει ελεγχθεί ακόμα',
      yes: 'Το Roll20 εμφανίζει μυστικές κάρτες',
      no: 'Legacy client: το GMEyesOnly εμφανίζει τις δικές του κάρτες',
      since: '{status} (από {date})',
    },
    party: {
      title: 'Ομάδα',
      intro:
        'Τσεκάρετε ποιοι συμμετέχουν στις ομαδικές ρίψεις και διαλέξτε μια ρίψη παρακάτω. Κάθε ρίψη ζητά ένα DC (αφήστε το κενό για κανένα).',
      none: 'Δεν υπάρχουν ακόμα χαρακτήρες παικτών: ένας χαρακτήρας μετράει μόλις τον ελέγχει ένας παίκτης ή αν το φύλλο του τον δηλώνει ως χαρακτήρα παίκτη.',
      mode: 'Οι ομαδικές ρίψεις είναι',
      packNote: 'Ρίψεις από: {pack}',
      open: 'Η λίστα της ομάδας και τα κουμπιά ομαδικών ρίψεων βρίσκονται στο φυλλάδιο:',
    },
    tray: {
      title: 'Μυστικός δίσκος ζαριών',
      superTitle: 'Υπερμυστικός δίσκος ζαριών',
      intro:
        'Πατήστε για μυστική ρίψη: ο GM βλέπει το αποτέλεσμα· εσείς βλέπετε «Στείλατε μια μυστική ρίψη στον GM».',
      superIntro:
        'Υπερμυστικές ρίψεις: κανείς εκτός από τον GM δεν ξέρει ότι έγιναν. Το Dice Roller του ίδιου του Roll20 δεν έχει καρτέλα Super-Secret.',
      advantage: 'Πλεονέκτημα',
      disadvantage: 'Μειονέκτημα',
      modifier: '+ τροποποιητής',
      custom: 'Άλλα ζάρια…',
      forSelected: 'Ρίψη για το επιλεγμένο πιόνι',
      shared: 'Οι παίκτες βλέπουν τον Μυστικό δίσκο ζαριών.',
      notShared:
        'Μόνο ο GM βλέπει τους δίσκους. Ενεργοποιήστε το «Οι παίκτες παίρνουν τον Μυστικό δίσκο ζαριών» για να μοιραστείτε τον Μυστικό.',
    },
    log: {
      title: 'Αρχείο μυστικών ρίψεων',
      subtitle: 'νεότερες πρώτα, έως {count}',
      empty: 'Δεν υπάρχουν ακόμα μυστικές ρίψεις.',
      time: 'Ώρα (UTC)',
      who: 'Ποιος',
      roll: 'Ρίψη',
      total: 'Σύνολο',
      dc: 'DC',
      outcome: 'Αποτέλεσμα',
      revealed: 'Αποκαλύφθηκε',
      yes: 'ναι',
    },
    trigger: {
      set: 'Ορίστηκαν {count} πυροδότες.',
      cleared: 'Αφαιρέθηκαν {count} πυροδότες.',
      reset: '{count} πυροδότες είναι ξανά έτοιμοι.',
      none: 'Δεν υπάρχουν ακόμα πυροδότες.',
      howTo:
        'Επιλέξτε ένα πιόνι (ένα κρυφό στο επίπεδο του GM κάνει καλή δουλειά) και μετά: !eyesonly trigger set save dex --dc 13',
      fired: 'Πυροδότης: **{area}**',
      noRoll: '**{name}**: ενεργοποίησε έναν πυροδότη, αλλά το φύλλο δεν έχει τη ρίψη «{roll}».',
      unnamed: 'ανώνυμος πυροδότης',
      spent: 'εξαντλήθηκε',
      once_each: 'μία φορά ανά χαρακτήρα',
      once_first: 'μόνο ο πρώτος χαρακτήρας',
      once_always: 'κάθε φορά',
      firedCount: 'ρίψεις: {count}',
    },
    status: {
      version: 'Έκδοση',
      support: 'Υποστήριξη μυστικών ρίψεων',
      pack: 'Σύστημα',
      partyPack: 'Ρίψεις ομάδας από',
      triggers: 'Πυροδότες',
      mods: 'Άλλα Mods που βρέθηκαν',
      noMods: 'κανένα',
    },
    journal: {
      rebuilt:
        'Τα φυλλάδια Βοήθεια, Πίνακας εντολών, Ομάδα, Αρχείο και Δίσκος ζαριών ξαναφτιάχτηκαν.',
    },
    values: {
      on: 'Ενεργό',
      off: 'Ανενεργό',
    },
    prompts: {
      dc: 'DC (κενό για κανένα)',
      modifier: 'Επιπλέον τροποποιητής',
      dice: 'Ζάρια (για παράδειγμα 2d6+1)',
    },
    buttons: {
      menu: 'Μενού',
      rollSelected: 'Ρίψη για επιλεγμένα',
      groupRoll: 'Ομαδική ρίψη',
      party: 'Ομάδα',
      deathSaves: 'Σωτήριες ρίψεις θανάτου',
      deathSave: 'Μυστική σωτήρια ρίψη θανάτου',
      deathSaveSuper: 'Υπερμυστική',
      dice: 'Ζάρια',
      diceSecret: 'Μυστικά ζάρια',
      diceSuper: 'Υπερμυστικά ζάρια',
      trays: 'Δίσκοι ζαριών',
      log: 'Αρχείο',
      triggers: 'Πυροδότες',
      triggerReset: 'Επαναφορά πυροδοτών',
      settings: 'Ρυθμίσεις',
      help: 'Βοήθεια',
      status: 'Κατάσταση',
      check: 'Έλεγχος',
      checkNow: 'Έλεγχος μυστικών ρίψεων',
      legacy: 'Legacy client',
      works: 'Λειτούργησε',
      reveal: 'Αποκάλυψη',
      revealShort: 'Αποκάλυψη',
      revealAll: 'Αποκάλυψη σε όλους',
      revealAllPlayers: 'Αποκάλυψη σε κάθε παίκτη',
      reroll: 'Νέα ρίψη',
      extraMod: '+ τροποποιητής',
      back: 'Πίσω',
      all: 'Όλοι',
      none: 'Κανένας',
      playersPage: 'Σελίδα παικτών',
      clearLog: 'Καθαρισμός αρχείου',
      reset: 'Επαναφορά',
      remove: 'Αφαίρεση',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
    },
    errors: {
      internal: 'Κάτι πήγε στραβά. Η κονσόλα του API έχει τις λεπτομέρειες.',
      gmOnly: 'Μόνο ο GM μπορεί να το κάνει αυτό.',
      noTarget: 'Ποιος ρίχνει;',
      noTargetHint: 'Επιλέξτε ένα πιόνι που ελέγχετε ή ανοίξτε το μενού με !eyesonly.',
      rollUsage: 'Πείτε ποια ρίψη: μια κατηγορία και μια ρίψη.',
      unknownRoll: 'Άγνωστη ρίψη: {roll}',
      unknownRollHint: 'Ανοίξτε το μενού με !eyesonly για να δείτε τις ρίψεις αυτού του φύλλου.',
      unknownGroup: 'Άγνωστο είδος ρίψης: {group}',
      badDice: 'Αυτά τα ζάρια δεν μπορούν να ριχτούν: {dice}',
      badDiceHint: 'Χρησιμοποιήστε ζάρια όπως 1d20+3, 2d20kh1, 4d6 ή 3dF.',
      badSetting: 'Δεν είναι δυνατό να οριστεί το {key} σε «{value}».',
      badSettingHint: 'Ανοίξτε τις ρυθμίσεις με !eyesonly set.',
      badSupport: 'Χρήση: !eyesonly support yes, no ή unknown.',
      rollGone: 'Αυτή η ρίψη δεν διατηρείται πια.',
      cannotReroll: 'Αυτή η ρίψη δεν μπορεί να ριχτεί ξανά.',
      nobodyRolled: 'Κανείς δεν μπόρεσε να κάνει αυτή τη ρίψη.',
      nobodyRolledHint: 'Τσεκάρετε μέλη της ομάδας στο φυλλάδιο Ομάδα (!eyesonly party).',
      noDeathSave: '{name}: δεν υπάρχει σωτήρια ρίψη θανάτου σε αυτό το φύλλο.',
      triggerUsage: 'Επιλέξτε τα πιόνια-πυροδότες και πείτε ποια ρίψη.',
      unknownCommand: 'Άγνωστη εντολή: {command}',
      groupDeath:
        'Οι σωτήριες ρίψεις θανάτου γίνονται για όσους πεθαίνουν: χρησιμοποιήστε το κουμπί Σωτήριες ρίψεις θανάτου.',
    },
    settings: {
      language: {
        label: 'Γλώσσα',
        desc: 'Γλώσσα για μενού, κάρτες και φυλλάδια.',
      },
      pack: {
        label: 'Σύστημα παιχνιδιού',
        desc: 'Ποιες ρίψεις προσφέρουν τα μενού. Το Αυτόματο επιλέγει με βάση το φύλλο κάθε χαρακτήρα.',
        options: {
          auto: 'Αυτόματο (από το φύλλο)',
          generic: 'Γενικά ζάρια',
          dnd5e: 'D&D 5e (2014 και 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Προεπιλεγμένη ρίψη',
        desc: 'Μυστική ή υπερμυστική, για ρίψεις που δεν το ορίζουν.',
        options: { sr: 'Μυστική', ssr: 'Υπερμυστική' },
      },
      playerSuperSecret: {
        label: 'Οι παίκτες μπορούν να κάνουν υπερμυστικές ρίψεις',
        desc: 'Ανενεργό: οι παίκτες κάνουν μόνο μυστικές ρίψεις, αφού ένας παίκτης που ξέρει ότι έγινε ρίψη ακυρώνει τον σκοπό μιας υπερμυστικής.',
      },
      askDc: {
        label: 'Ερώτηση για DC',
        desc: 'Σε κάθε ρίψη, μόνο σε ομαδικές ρίψεις ή ποτέ. Ερωτάται μόνο ο GM.',
        options: { always: 'Κάθε ρίψη', group: 'Ομαδικές ρίψεις', never: 'Ποτέ' },
      },
      askOptions: {
        label: 'Εμφάνιση βήματος επιλογών',
        desc: 'Πλεονέκτημα, επιπλέον τροποποιητής, μυστική ή υπερμυστική πριν από κάθε ρίψη. Ανενεργό: άμεση ρίψη.',
      },
      revealEvery: {
        label: 'Κουμπί Αποκάλυψη σε κάθε ρίψη',
        desc: 'Προσθήκη γραμμής για τον GM με Αποκάλυψη ακόμα και χωρίς DC (παιχνίδια όπου το Roll20 εμφανίζει τη δική του κάρτα).',
      },
      revealTo: {
        label: 'Η Αποκάλυψη εμφανίζεται σε',
        desc: 'Σε αυτόν που έριξε και στους παίκτες του χαρακτήρα ή σε όλους.',
        options: { roller: 'Αυτόν που έριξε', all: 'Όλους' },
      },
      showDcOnReveal: {
        label: 'Εμφάνιση DC στην αποκάλυψη',
        desc: 'Να περιλαμβάνονται το DC και το αποτέλεσμα όταν αποκαλύπτεται μια ρίψη.',
      },
      groupRoll20Cards: {
        label: 'Οι ομαδικές ρίψεις δείχνουν κάρτες Roll20',
        desc: 'Ανενεργό: μια ομαδική ρίψη στέλνει μία ομαδική κάρτα αντί για μία κάρτα Roll20 ανά χαρακτήρα.',
      },
      playerTray: {
        label: 'Οι παίκτες παίρνουν τον Μυστικό δίσκο ζαριών',
        desc: 'Τοποθέτηση του φυλλαδίου Μυστικός δίσκος ζαριών στο ημερολόγιο κάθε παίκτη.',
      },
      logSize: {
        label: 'Μέγεθος αρχείου',
        desc: 'Πόσες ρίψεις δείχνει το Αρχείο μυστικών ρίψεων.',
      },
      deathSaveRecord: {
        label: 'Καταγραφή σωτήριων ρίψεων θανάτου',
        desc: 'D&D 5e: τσεκάρισμα των κουτιών σωτήριων ρίψεων θανάτου στο φύλλο, ώστε να τα μετρούν το DeathTracker ή το HealthColors. Ο παίκτης που πεθαίνει βλέπει τα κουτιά.',
        options: { sheet: 'Στο φύλλο', off: 'Μόνο κάρτα' },
      },
      deathSavePrompt: {
        label: 'Υπενθύμιση όταν πεθαίνει χαρακτήρας παίκτη',
        desc: 'Με το DeathTracker: ψιθυρίζει στον GM ένα κουμπί σωτήριας ρίψης θανάτου όταν ένας χαρακτήρας παίκτη αρχίζει να πεθαίνει.',
      },
      deathSaveTurn: {
        label: 'Υπενθύμιση στην αρχή της σειράς του',
        desc: 'Με το DeathTracker: ψιθυρίζει στον GM ένα κουμπί σωτήριας ρίψης θανάτου όταν έρχεται η σειρά ενός χαρακτήρα που πεθαίνει.',
      },
      triggerOnce: {
        label: 'Οι πυροδότες ρίχνουν',
        desc: 'Η προεπιλογή για νέους πυροδότες.',
        options: {
          each: 'Μία φορά ανά χαρακτήρα',
          first: 'Μόνο ο πρώτος χαρακτήρας',
          always: 'Κάθε φορά',
        },
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
      },
    },
    help: {
      menu: 'Άνοιγμα του μενού.',
      roll: 'Ρίψη για τα επιλεγμένα πιόνια ή τον χαρακτήρα σας, π.χ. «roll skill stealth --dc 15 --ssr».',
      ids: 'Ρίψη για αυτά τα πιόνια ή τους χαρακτήρες αντί για τα επιλεγμένα.',
      dice: 'Μυστική ρίψη απλών ζαριών, π.χ. «dice 2d6+1 --ssr».',
      group:
        'GM: ρίψη για κάθε τσεκαρισμένο μέλος της ομάδας· μία ομαδική κάρτα με επιτυχία ή αποτυχία.',
      party:
        'GM: άνοιγμα του φυλλαδίου Ομάδα για να τσεκάρετε ποιοι συμμετέχουν στις ομαδικές ρίψεις.',
      deathsaves:
        'GM: μυστικές σωτήριες ρίψεις θανάτου για όλους όσους πεθαίνουν (DeathTracker) ή για τα επιλεγμένα πιόνια.',
      reveal: 'GM: εμφάνιση μιας μυστικής ρίψης σε αυτόν που την έριξε ή σε όλους με «all».',
      reroll: 'GM: νέα ρίψη με τις ίδιες επιλογές.',
      log: 'GM: άνοιγμα του φυλλαδίου Αρχείο μυστικών ρίψεων (το «clear» το αδειάζει).',
      tray: 'GM: δημιουργία των φυλλαδίων Μυστικός και Υπερμυστικός δίσκος ζαριών.',
      triggerSet: 'GM: τα επιλεγμένα πιόνια γίνονται πυροδότες παγίδας.',
      trigger: 'GM: αφαίρεση, λίστα ή επαναφορά πυροδοτών.',
      check: 'GM: έλεγχος αν αυτό το παιχνίδι εμφανίζει τις μυστικές κάρτες του ίδιου του Roll20.',
      set: 'GM: εμφάνιση ή αλλαγή ρυθμίσεων.',
      status: 'GM: έκδοση, υποστήριξη μυστικών ρίψεων και άλλα Mods που βρέθηκαν.',
      journal: 'GM: αναδημιουργία των φυλλαδίων.',
      help: 'Εμφάνιση αυτής της λίστας.',
    },
    deck: {
      subtitle: 'Πίνακας εντολών',
      rollsDesc: 'Μυστικές ρίψεις για τα επιλεγμένα πιόνια, την ομάδα ή όσους πεθαίνουν.',
      diceTitle: 'Ζάρια',
      diceDesc: 'Απλά ζάρια, μυστικά ή υπερμυστικά, και οι δίσκοι ζαριών.',
      partyTitle: 'Ομάδα και αρχείο',
      partyDesc: 'Ποιοι συμμετέχουν στις ομαδικές ρίψεις και κάθε μυστική ρίψη μέχρι τώρα.',
      triggersTitle: 'Πυροδότες',
      triggersDesc: 'Πιόνια παγίδας που ρίχνουν για όποιον πατήσει πάνω τους.',
      toolsDesc: 'Ρυθμίσεις, ο έλεγχος μυστικών ρίψεων, κατάσταση και βοήθεια.',
      footer: 'Πλήρεις οδηγίες υπάρχουν στο φυλλάδιο «{help}».',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Μυστικές και υπερμυστικές ρίψεις για κάθε παιχνίδι',
      footer: 'Κουμπιά για κάθε εντολή υπάρχουν στο φυλλάδιο «{deck}».',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το GMEyesOnly κάνει εύκολες τις Μυστικές ρίψεις (/sr) και τις Υπερμυστικές ρίψεις (/ssr) του Roll20: τα μενού για σωτήριες ρίψεις, ελέγχους ικανοτήτων, δεξιότητες και σωτήριες ρίψεις θανάτου διαβάζουν τον τροποποιητή από το φύλλο, ο GM βλέπει επιτυχία ή αποτυχία έναντι ενός DC, οι ρίψεις μπορούν να αποκαλυφθούν αργότερα και ένα αρχείο τις κρατά όλες. Περιλαμβάνονται ομαδικές ρίψεις, δίσκοι ζαριών και πυροδότες παγίδων. Λειτουργεί με κάθε παιχνίδι: το D&D 5e (φύλλα 2014 και 2024) και το Pathfinder 2e έχουν ενσωματωμένες τις ρίψεις τους, και τα απλά ζάρια λειτουργούν παντού.',
      },
      quickStart: {
        heading: 'Γρήγορη εκκίνηση',
        steps: [
          'Πληκτρολογήστε !eyesonly (ή ανοίξτε τον Πίνακα εντολών) και πατήστε Έλεγχος. Ο έλεγχος δείχνει αν αυτό το παιχνίδι έχει τις κάρτες μυστικών ρίψεων του Roll20.',
          'Επιλέξτε ένα πιόνι και πατήστε Ρίψη για επιλεγμένα: διαλέξτε είδος ρίψης, μετά τη ρίψη και μετά τις επιλογές.',
          'Οι παίκτες πληκτρολογούν !eyesonly για να ρίξουν για τους δικούς τους χαρακτήρες.',
          'Για ρίψη της ομάδας, ανοίξτε το φυλλάδιο Ομάδα, τσεκάρετε ποιοι συμμετέχουν και πατήστε μια ρίψη.',
          'Πατήστε Αποκάλυψη σε μια κάρτα όταν έρθει η στιγμή.',
        ],
      },
      cards: {
        heading: 'Τι βλέπει ο GM',
        points: [
          'Κάθε ρίψη στέλνεται ως πραγματικό /sr ή /ssr, οπότε στα παιχνίδια που τα έχουν ο GM βλέπει τη μυστική κάρτα του ίδιου του Roll20.',
          'Όταν υπάρχει κάτι που η κάρτα του Roll20 δεν μπορεί να δείξει (ένα DC, επιτυχία ή αποτυχία, μια ομαδική ρίψη, μια σωτήρια ρίψη θανάτου), ακολουθεί μια σύντομη γραμμή για τον GM με το αποτέλεσμα και ένα κουμπί Αποκάλυψη.',
          'Στα παιχνίδια που τρέχουν στον Legacy client του Roll20, οι μυστικές ρίψεις δεν εμφανίζονται καθόλου, οπότε το GMEyesOnly στέλνει αντί γι’ αυτές τη δική του κάρτα με τη ρίψη. Μέχρι να εκτελεστεί ο έλεγχος, στέλνει επίσης τη δική του κάρτα, ώστε να μη χάνεται τίποτα.',
          'Ένας παίκτης που κάνει μυστική ρίψη βλέπει «Στείλατε μια μυστική ρίψη στον GM», όπως στο Roll20. Μια υπερμυστική ρίψη δεν δείχνει τίποτα στον παίκτη.',
          'Καταγράφονται επίσης μυστικές ρίψεις που πληκτρολογούνται με το χέρι ή γίνονται με το Dice Roller ή τις αντιδράσεις πιονιών (Reactions) του Roll20.',
        ],
      },
      players: {
        heading: 'Παίκτες',
        points: [
          'Οι παίκτες ρίχνουν για χαρακτήρες που ελέγχουν, από το !eyesonly ή τον Μυστικό δίσκο ζαριών.',
          'Οι παίκτες κάνουν μυστικές ρίψεις· οι υπερμυστικές ρίψεις είναι για τον GM, εκτός αν είναι ενεργό το «Οι παίκτες μπορούν να κάνουν υπερμυστικές ρίψεις».',
          'Οι τροποποιητές έρχονται από το φύλλο, οπότε οι παίκτες δεν χρειάζεται να ξέρουν ονόματα χαρακτηριστικών.',
        ],
      },
      group: {
        heading: 'Ομαδικές ρίψεις',
        points: [
          'Το φυλλάδιο Ομάδα δείχνει κάθε χαρακτήρα παίκτη (που τον ελέγχει ένας παίκτης ή που είναι χαρακτήρας παίκτη στο φύλλο του) με ένα κουτάκι. Πατήστε ένα όνομα για να το τσεκάρετε ή να το ξετσεκάρετε· τα κουμπιά Όλοι, Κανένας και Σελίδα παικτών αλλάζουν όλα τα κουτάκια μαζί.',
          'Πατήστε μια ρίψη στο φυλλάδιο Ομάδα ή το Ομαδική ρίψη στο μενού για να ρίξετε για όλους τους τσεκαρισμένους. Μία ομαδική κάρτα δείχνει κάθε σύνολο και επιτυχία ή αποτυχία.',
          'Αποκαλύψτε με τα κουμπιά Αποκάλυψη σε κάθε παίκτη και Αποκάλυψη σε όλους, ή μία γραμμή κάθε φορά. Με την Αποκάλυψη σε κάθε παίκτη, κάθε παίκτης βλέπει μόνο τη δική του ρίψη και ο GM παίρνει μία σύνοψη.',
          'Αν επιλέξετε πολλά πιόνια και ρίξετε, βγαίνει επίσης ομαδική κάρτα.',
          'Η Παθητική αντίληψη και οι άλλες παθητικές τιμές δεν χρειάζονται ζάρια.',
        ],
      },
      deathSaves: {
        heading: 'Σωτήριες ρίψεις θανάτου',
        points: [
          'Σωτήριες ρίψεις θανάτου D&D 5e: 10 ή περισσότερο είναι επιτυχία, ένα φυσικό 1 μετράει ως δύο αποτυχίες, ένα φυσικό 20 επαναφέρει τον χαρακτήρα με 1 πόντο ζωής. Με τρεις επιτυχίες ο χαρακτήρας σταθεροποιείται, με τρεις αποτυχίες πεθαίνει.',
          'Με ενεργό το «Καταγραφή σωτήριων ρίψεων θανάτου», το GMEyesOnly τσεκάρει τα κουτιά του φύλλου, και το DeathTracker ή το HealthColors τα μετρούν κανονικά. Ο παίκτης που πεθαίνει βλέπει τα κουτιά στο φύλλο του.',
          'Με εγκατεστημένο το DeathTracker, ο GM παίρνει ένα κουμπί σωτήριας ρίψης θανάτου όταν ένας χαρακτήρας παίκτη αρχίζει να πεθαίνει, και το !eyesonly deathsaves ρίχνει για όλους όσους πεθαίνουν.',
          'Pathfinder 2e: ο έλεγχος ανάκαμψης χρησιμοποιεί DC 10 + την τιμή Ετοιμοθάνατος· αλλάξτε το Ετοιμοθάνατος στο φύλλο μετά.',
        ],
      },
      trays: {
        heading: 'Δίσκοι ζαριών',
        points: [
          'Ο Υπερμυστικός δίσκος ζαριών (μόνο για τον GM) και ο Μυστικός δίσκος ζαριών είναι διατεταγμένοι όπως το Dice Roller του Roll20: ένα κλικ ρίχνει από 1 έως 6 ζάρια οποιουδήποτε τύπου.',
          'Το Dice Roller του Roll20 δεν έχει καρτέλα Super-Secret· ο Υπερμυστικός δίσκος ζαριών καλύπτει αυτό το κενό.',
          'Ο Μυστικός δίσκος ζαριών φτάνει στους παίκτες μόνο όταν είναι ενεργό το «Οι παίκτες παίρνουν τον Μυστικό δίσκο ζαριών».',
          'Τα κουμπιά κάτω από το πλέγμα ανοίγουν το μενού ρίψεων για το επιλεγμένο πιόνι.',
        ],
      },
      triggers: {
        heading: 'Πυροδότες παγίδων',
        points: [
          'Επιλέξτε ένα πιόνι (ένα κρυφό πιόνι στο επίπεδο του GM κάνει καλή δουλειά) και εκτελέστε !eyesonly trigger set save dex --dc 13.',
          'Όταν το πιόνι ενός χαρακτήρα παίκτη σταματήσει μέσα στον πυροδότη, το GMEyesOnly ρίχνει υπερμυστικά γι’ αυτόν και ψιθυρίζει το αποτέλεσμα στον GM.',
          '--once each: κάθε χαρακτήρας ρίχνει μία φορά· --once first: μόνο ο πρώτος χαρακτήρας· --once always: κάθε φορά που μπαίνει ένα πιόνι.',
          'Το --radius 2 χρησιμοποιεί κύκλο 2 τετραγώνων πλέγματος γύρω από τον πυροδότη αντί για το δικό του μέγεθος.',
          'Εντοπίζονται και οι μετακινήσεις που γίνονται με το TokenMod.',
        ],
      },
      systems: {
        heading: 'Συστήματα παιχνιδιού',
        points: [
          'D&D 5e, φύλλα 2014 και 2024: σωτήριες ρίψεις, έλεγχοι ικανοτήτων, και οι 18 δεξιότητες, παθητική Αντίληψη, Διερεύνηση και Διορατικότητα, σωτήριες ρίψεις θανάτου, πρωτοβουλία και συγκέντρωση, με πλεονέκτημα και μειονέκτημα.',
          'Pathfinder 2e (φύλλο Roll20): σωτήριες ρίψεις, Αντίληψη, δεξιότητες και κάθε Lore, απλοί έλεγχοι και έλεγχοι ανάκαμψης, με τέσσερις βαθμούς επιτυχίας.',
          'Γενικά: d20 + τροποποιητής, d100 κάτω από στόχο, 2d6, 3d6 και X στα 6, για κάθε παιχνίδι χωρίς υποστήριξη φύλλου.',
          'Το Αυτόματο επιλέγει με βάση το φύλλο κάθε χαρακτήρα· η ρύθμιση Σύστημα παιχνιδιού ορίζει ένα για όλο το παιχνίδι.',
        ],
      },
      handouts: {
        heading: 'Φυλλάδια',
        colName: 'Φυλλάδιο',
        colDesc: 'Σε τι χρησιμεύει',
        party: 'Μόνο για τον GM: κουτάκια για ομαδικές ρίψεις και τα κουμπιά ομαδικών ρίψεων.',
        superTray: 'Μόνο για τον GM: πλέγμα ζαριών για υπερμυστικές ρίψεις.',
        tray: 'Πλέγμα ζαριών για μυστικές ρίψεις· στα ημερολόγια των παικτών όταν το επιτρέπει ο GM.',
        log: 'Μόνο για τον GM: οι νεότερες μυστικές ρίψεις, με κουμπιά Αποκάλυψη.',
        deck: 'Μόνο για τον GM: κουμπιά για κάθε εντολή.',
      },
      mods: {
        heading: 'Συνεργασία με άλλα Mods',
        points: [
          'DeathTracker: κουμπιά σωτήριας ρίψης θανάτου για όσους πεθαίνουν, και οι σωτήριες ρίψεις θανάτου στο φύλλο μετρώνται αμέσως.',
          'HealthColors: οι σωτήριες ρίψεις θανάτου που γράφονται στο φύλλο μετρώνται κανονικά.',
          'TokenMod: τα πιόνια-πυροδότες βλέπουν τις μετακινήσεις που γίνονται με το TokenMod.',
          'Άλλα Mods μπορούν να κάνουν μυστικές ρίψεις μέσω του GMEyesOnly.roll() και να ενημερώνονται για κάθε ρίψη μέσω του GMEyesOnly.onRoll()· δείτε το README.',
        ],
      },
      commands: {
        heading: 'Εντολές',
        intro:
          'Κάθε εντολή ξεκινά με !eyesonly. Σημαίες: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro: 'Αλλάξτε τις ρυθμίσεις με !eyesonly set ή από το κουμπί Ρυθμίσεις.',
        colKey: 'Κλειδί',
        colName: 'Ρύθμιση',
        colDesc: 'Τι κάνει',
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'Δεν εμφανίζεται μυστική κάρτα του Roll20: το παιχνίδι ίσως τρέχει στον Legacy client. Εκτελέστε τον έλεγχο (!eyesonly check)· τότε το GMEyesOnly στέλνει τις δικές του κάρτες.',
          'Ένας τροποποιητής δείχνει +0: το φύλλο δεν έχει αυτή την τιμή. Η κάρτα γράφει «Δεν βρέθηκε στο φύλλο».',
          'Τα φύλλα D&D 2024 χρειάζονται το sandbox που υποστηρίζει το getSheetItem (API server v1.5 ή Experimental).',
          'Το Roll20 μπορεί να παίξει ακόμα τον ήχο συνομιλίας όταν φτάνει μια υπερμυστική ρίψη.',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Επιλέξτε τη γλώσσα με !eyesonly set language <code>.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
      },
      credits: {
        heading: 'Ευχαριστίες',
        maintainer: 'Γράφτηκε από',
        thanks: 'Ευχαριστώ τον Hellion για την ιδέα.',
      },
    },
  };

  const TRANSLATION$c = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'הטלה סודית',
      secretRoll: 'הטלה סודית',
      superSecretRoll: 'הטלה סודית ביותר',
      revealed: 'הטלה סודית נחשפה',
      group: 'הטלה קבוצתית: {roll}',
      groupRevealed: 'הטלה קבוצתית נחשפה: {roll}',
      check: 'בדיקת הטלות סודיות',
      deathSave: 'הטלת הצלה ממוות',
      trigger: 'מפעיל',
      triggers: 'מפעילים',
      settings: 'הגדרות GMEyesOnly',
      status: 'מצב GMEyesOnly',
      help: 'פקודות GMEyesOnly',
      party: 'חבורה',
      log: 'יומן הטלות סודיות',
      trays: 'מגשי קוביות',
      journal: 'דפי מידע',
    },
    welcome: {
      body: '**GMEyesOnly {version}** מוכן. פתחו את התפריט כדי להטיל בסוד, או הריצו את הבדיקה כדי לראות אם המשחק הזה מציג את כרטיסי ההטלה הסודית של Roll20 עצמו.',
    },
    ready: {
      body: '**GMEyesOnly {version}** מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    menu: {
      rolls: 'הטלות סודיות',
      tools: 'כלים',
      pickCharacter: 'מי מטיל?',
      noCharacters: 'אינכם שולטים באף דמות. בחרו אסימון שבשליטתכם, או בקשו מהמנחה.',
      rollingFor: 'הטלה עבור **{who}**.',
      optionsFor: '**{roll}** עבור **{who}**.',
      theParty: 'החבורה',
      pack: 'הטלות מתוך: {pack}',
    },
    groups: {
      save: 'הטלות הצלה',
      ability: 'בדיקות תכונה',
      skill: 'מיומנויות',
      passive: 'סביל',
      other: 'הטלת הצלה ממוות ועוד',
      check: 'קוביות',
      flat: 'בדיקות שטוחות',
    },
    rollLabels: {
      save: 'הצלת {name}',
      ability: 'בדיקת {name}',
      lore: 'ידע: {name}',
    },
    rollNames: {
      str: 'כוח',
      dex: 'זריזות',
      con: 'חוסן',
      int: 'תבונה',
      wis: 'חוכמה',
      cha: 'כריזמה',
      acrobatics: 'אקרובטיקה',
      animal_handling: 'טיפול בבעלי חיים',
      arcana: 'ידע קסום',
      athletics: 'אתלטיקה',
      deception: 'הונאה',
      history: 'היסטוריה',
      insight: 'תובנה',
      intimidation: 'הפחדה',
      investigation: 'חקירה',
      medicine: 'רפואה',
      nature: 'טבע',
      perception: 'תפיסה',
      performance: 'הופעה',
      persuasion: 'שכנוע',
      religion: 'דת',
      sleight_of_hand: 'קלות ידיים',
      stealth: 'התגנבות',
      survival: 'הישרדות',
      crafting: 'מלאכה',
      diplomacy: 'דיפלומטיה',
      occultism: 'תורת הנסתר',
      society: 'חברה',
      thievery: 'גנבות',
      fortitude: 'עמידות',
      reflex: 'רפלקס',
      will: 'רצון',
      passive_perception: 'תפיסה סבילה',
      passive_investigation: 'חקירה סבילה',
      passive_insight: 'תובנה סבילה',
      death: 'הטלת הצלה ממוות',
      initiative: 'יוזמה',
      concentration: 'ריכוז',
      flat_concealed: 'בדיקה שטוחה (מוסתר, DC 5)',
      flat_hidden: 'בדיקה שטוחה (נסתר, DC 11)',
      flat_persistent: 'בדיקה שטוחה (נזק מתמשך, DC 15)',
      flat_custom: 'בדיקה שטוחה',
      recovery: 'בדיקת התאוששות',
      check_d20: 'd20 + מתאם',
      check_d100: 'd100 מתחת ליעד',
      check_2d6: '2d6 + מתאם',
      check_3d6: '3d6 מתחת ליעד',
      check_xin6: 'X מתוך 6',
    },
    rollModes: {
      normal: 'רגיל',
      adv: 'יתרון',
      dis: 'חיסרון',
    },
    modes: {
      sr: 'סודי',
      ssr: 'סודי ביותר',
      ssrShort: 'סודי ביותר',
    },
    outcomes: {
      critSuccess: 'הצלחה קריטית',
      success: 'הצלחה',
      failure: 'כישלון',
      critFailure: 'כישלון קריטי',
      revive: '20 טבעי: חוזר לעמוד על רגליו',
      twoFailures: '1 טבעי: שני כישלונות',
    },
    flags: {
      nat20: '20 טבעי',
      nat1: '1 טבעי',
    },
    card: {
      character: 'דמות',
      roll: 'הטלה',
      dice: 'קוביות',
      modifier: 'מתאם',
      total: 'סה״כ',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'סביל',
      noDice: 'ללא קוביות: הערך מהגיליון',
      noResult: 'Roll20 לא החזיר תוצאה. נסו שוב, או בדקו את הקוביות.',
      notOnSheet: 'לא נמצא בגיליון: הוטל עם +0.',
      supportUnknown: 'הכרטיס הזה מופיע כי ייתכן שהכרטיס הסודי של Roll20 עצמו לא מוצג במשחק הזה.',
      revealedTo: 'נחשף ל-{count} שחקנים.',
      revealedNobody: 'אף שחקן לא שולט בדמות הזו, ולכן רק המנחה ראה אותה.',
    },
    player: {
      sent: 'שלחתם הטלה סודית למנחה',
    },
    group: {
      passes: '{passes} מתוך {total} הצליחו.',
      skipped: 'אין הטלה כזו עבור: {names}',
      revealedTo: 'נחשף לשחקנים של: {names}',
      revealedNobody: 'אף שחקן לא שולט בדמויות: {names}',
    },
    death: {
      prompt: '**{name}** גוסס.',
      count: 'הטלות הצלה ממוות: **{s}** הצלחות, **{f}** כישלונות.',
      stable: '**{name}** יציב.',
      dead: '**{name}** מת.',
      revive: '**{name}** הטיל 20 טבעי ומקבל בחזרה נקודת פגיעה אחת.',
      written: 'נרשם בגיליון.',
      notWritten: 'לא נרשם בגיליון (ההגדרה "רישום הטלות הצלה ממוות").',
      nobody: 'אף אחד לא גוסס. בחרו אסימונים כדי להטיל עבורם הטלות הצלה ממוות.',
      recovered: '**{name}** כבר לא גוסס (גוסס {from} ← 0).',
      dyingNow: '**{name}**: גוסס {from} ← {to}.',
      recoveryManual: 'שנו את ערך הגסיסה בגיליון.',
    },
    check: {
      intro:
        'לחצו על הכפתור למטה. הוא שולח הטלה סודית קטנה **מהדפדפן שלכם**, וכך מתברר אם במשחק הזה יש הטלות סודיות של Roll20.',
      legacyHint:
        'אם Roll20 אומר **Unrecognized command**, המשחק הזה רץ על לקוח ה-Legacy: לחצו על **לקוח Legacy**. מעתה GMEyesOnly ישלח תמיד כרטיס משלו.',
      works:
        'הטלות סודיות עובדות במשחק הזה. מעתה GMEyesOnly משאיר את הכרטיסים ל-Roll20 ומוסיף DC, תוצאה וחשיפה רק כשיש מה להוסיף.',
      learned:
        'הטלה סודית שהוקלדה במשחק הזה הגיעה ל-GMEyesOnly, כך שהכרטיסים הסודיים של Roll20 עצמו מוצגים כאן. GMEyesOnly יפסיק לחזור עליהם.',
      recorded: 'תמיכה בהטלות סודיות: **{status}**.',
      status: 'תמיכה בהטלות סודיות: **{status}**.',
    },
    support: {
      unknown: 'עדיין לא נבדק',
      yes: 'Roll20 מציג כרטיסים סודיים',
      no: 'לקוח Legacy: GMEyesOnly מציג כרטיסים משלו',
      since: '{status} (מאז {date})',
    },
    party: {
      title: 'חבורה',
      intro:
        'סמנו מי משתתף בהטלות קבוצתיות, ואז בחרו הטלה למטה. כל הטלה שואלת על DC (השאירו ריק אם אין).',
      none: 'עדיין אין דמויות שחקן: דמות נספרת ברגע ששחקן שולט בה או שהגיליון שלה הוא גיליון של דמות שחקן.',
      mode: 'הטלות קבוצתיות הן',
      packNote: 'הטלות מתוך: {pack}',
      open: 'רשימת החבורה וכפתורי ההטלה הקבוצתית נמצאים בדף המידע:',
    },
    tray: {
      title: 'מגש קוביות סודי',
      superTitle: 'מגש קוביות סודי ביותר',
      intro: 'לחצו כדי להטיל בסוד: המנחה רואה את התוצאה; אתם רואים "שלחתם הטלה סודית למנחה".',
      superIntro:
        'הטלות סודיות ביותר: איש מלבד המנחה לא יודע שהן קרו. במטיל הקוביות של Roll20 עצמו אין לשונית סודי ביותר.',
      advantage: 'יתרון',
      disadvantage: 'חיסרון',
      modifier: '+ מתאם',
      custom: 'קוביות אחרות…',
      forSelected: 'הטלה עבור האסימון הנבחר',
      shared: 'שחקנים יכולים לראות את מגש הקוביות הסודי.',
      notShared:
        'רק המנחה רואה את המגשים. הפעילו את "שחקנים מקבלים את מגש הקוביות הסודי" כדי לשתף את המגש הסודי.',
    },
    log: {
      title: 'יומן הטלות סודיות',
      subtitle: 'החדשות קודם, עד {count}',
      empty: 'עדיין אין הטלות סודיות.',
      time: 'שעה (UTC)',
      who: 'מי',
      roll: 'הטלה',
      total: 'סה״כ',
      dc: 'DC',
      outcome: 'תוצאה',
      revealed: 'נחשף',
      yes: 'כן',
    },
    trigger: {
      set: 'הוגדרו {count} מפעילים.',
      cleared: 'הוסרו {count} מפעילים.',
      reset: '{count} מפעילים מוכנים שוב.',
      none: 'עדיין אין מפעילים.',
      howTo:
        'בחרו אסימון (אסימון מוסתר בשכבת המנחה עובד היטב), ואז: !eyesonly trigger set save dex --dc 13',
      fired: 'מפעיל: **{area}**',
      noRoll: '**{name}** הפעיל מפעיל, אבל בגיליון שלו אין הטלה "{roll}".',
      unnamed: 'מפעיל ללא שם',
      spent: 'נוצל',
      once_each: 'פעם אחת לכל דמות',
      once_first: 'רק הדמות הראשונה',
      once_always: 'בכל פעם',
      firedCount: 'הוטל {count} פעמים',
    },
    status: {
      version: 'גרסה',
      support: 'תמיכה בהטלות סודיות',
      pack: 'שיטת משחק',
      partyPack: 'הטלות חבורה מתוך',
      triggers: 'מפעילים',
      mods: 'Mods אחרים שנמצאו',
      noMods: 'אין',
    },
    journal: {
      rebuilt: 'דפי המידע עזרה, לוח פקודות, חבורה, יומן ומגש קוביות נבנו מחדש.',
    },
    values: {
      on: 'פועל',
      off: 'כבוי',
    },
    prompts: {
      dc: 'DC (ריק אם אין)',
      modifier: 'מתאם נוסף',
      dice: 'קוביות (לדוגמה 2d6+1)',
    },
    buttons: {
      menu: 'תפריט',
      rollSelected: 'הטלה לנבחרים',
      groupRoll: 'הטלה קבוצתית',
      party: 'חבורה',
      deathSaves: 'הטלות הצלה ממוות',
      deathSave: 'הטלת הצלה ממוות סודית',
      deathSaveSuper: 'סודי ביותר',
      dice: 'קוביות',
      diceSecret: 'קוביות סודיות',
      diceSuper: 'קוביות סודיות ביותר',
      trays: 'מגשי קוביות',
      log: 'יומן',
      triggers: 'מפעילים',
      triggerReset: 'איפוס כל המפעילים',
      settings: 'הגדרות',
      help: 'עזרה',
      status: 'מצב',
      check: 'בדיקה',
      checkNow: 'בדיקת הטלות סודיות',
      legacy: 'לקוח Legacy',
      works: 'זה עבד',
      reveal: 'חשיפה',
      revealShort: 'חשיפה',
      revealAll: 'חשיפה לכולם',
      revealAllPlayers: 'חשיפה לכל שחקן',
      reroll: 'הטלה חוזרת',
      extraMod: '+ מתאם',
      back: 'חזרה',
      all: 'כולם',
      none: 'אף אחד',
      playersPage: 'עמוד השחקנים',
      clearLog: 'ניקוי היומן',
      reset: 'איפוס',
      remove: 'הסרה',
      hideReady: 'הסתרה בטעינה',
    },
    errors: {
      internal: 'משהו השתבש. הפרטים נמצאים במסוף ה-API.',
      gmOnly: 'רק המנחה יכול לעשות זאת.',
      noTarget: 'מי מטיל?',
      noTargetHint: 'בחרו אסימון שבשליטתכם, או פתחו את התפריט עם !eyesonly.',
      rollUsage: 'ציינו איזו הטלה: סוג והטלה.',
      unknownRoll: 'הטלה לא מוכרת: {roll}',
      unknownRollHint: 'פתחו את התפריט עם !eyesonly כדי לראות את ההטלות של הגיליון הזה.',
      unknownGroup: 'סוג הטלה לא מוכר: {group}',
      badDice: 'אי אפשר להטיל את הקוביות האלה: {dice}',
      badDiceHint: 'השתמשו בקוביות כמו 1d20+3, 2d20kh1, 4d6 או 3dF.',
      badSetting: 'אי אפשר להגדיר את {key} ל-"{value}".',
      badSettingHint: 'פתחו את ההגדרות עם !eyesonly set.',
      badSupport: 'שימוש: !eyesonly support yes, no או unknown.',
      rollGone: 'ההטלה הזו כבר לא שמורה.',
      cannotReroll: 'אי אפשר להטיל שוב את ההטלה הזו.',
      nobodyRolled: 'אף אחד לא יכול היה לבצע את ההטלה הזו.',
      nobodyRolledHint: 'סמנו את חברי החבורה בדף המידע חבורה (!eyesonly party).',
      noDeathSave: 'לא קיימת הטלת הצלה ממוות בגיליון של {name}.',
      triggerUsage: 'בחרו את אסימוני המפעיל וציינו איזו הטלה.',
      unknownCommand: 'פקודה לא מוכרת: {command}',
      groupDeath: 'הטלות הצלה ממוות הן רק לגוססים: השתמשו בכפתור הטלות הצלה ממוות.',
    },
    settings: {
      language: {
        label: 'שפה',
        desc: 'השפה של התפריטים, הכרטיסים ודפי המידע.',
      },
      pack: {
        label: 'שיטת משחק',
        desc: 'אילו הטלות התפריטים מציעים. אוטומטי בוחר לפי הגיליון של כל דמות.',
        options: {
          auto: 'אוטומטי (לפי גיליון)',
          generic: 'קוביות כלליות',
          dnd5e: 'D&D 5e, גיליונות 2014 ו-2024',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'הטלת ברירת מחדל',
        desc: 'סודי או סודי ביותר, להטלות שלא מציינות.',
        options: { sr: 'סודי', ssr: 'סודי ביותר' },
      },
      playerSuperSecret: {
        label: 'שחקנים רשאים להטיל סודי ביותר',
        desc: 'כבוי: שחקנים מטילים רק הטלות סודיות, כי שחקן שיודע שהייתה הטלה מסכל הטלה סודית ביותר.',
      },
      askDc: {
        label: 'לשאול על DC',
        desc: 'בכל הטלה, רק בהטלות קבוצתיות, או אף פעם. רק המנחה נשאל.',
        options: { always: 'כל הטלה', group: 'הטלות קבוצתיות', never: 'אף פעם' },
      },
      askOptions: {
        label: 'להציג את שלב האפשרויות',
        desc: 'יתרון, מתאם נוסף, סודי או סודי ביותר לפני כל הטלה. כבוי: הטלה מיידית.',
      },
      revealEvery: {
        label: 'כפתור חשיפה בכל הטלה',
        desc: 'הוספת שורת מנחה עם חשיפה גם כשאין DC (למשחקים שבהם Roll20 מציג כרטיס משלו).',
      },
      revealTo: {
        label: 'החשיפה מוצגת ל',
        desc: 'למטיל ולשחקני הדמות, או לכולם.',
        options: { roller: 'המטיל', all: 'כולם' },
      },
      showDcOnReveal: {
        label: 'הצגת ה-DC בחשיפה',
        desc: 'לכלול את ה-DC ואת התוצאה כשהטלה נחשפת.',
      },
      groupRoll20Cards: {
        label: 'הטלות קבוצתיות מציגות כרטיסי Roll20',
        desc: 'כבוי: הטלה קבוצתית שולחת כרטיס קבוצתי אחד במקום כרטיס Roll20 לכל דמות.',
      },
      playerTray: {
        label: 'שחקנים מקבלים את מגש הקוביות הסודי',
        desc: 'הצבת דף המידע מגש הקוביות הסודי ביומן של כל שחקן.',
      },
      logSize: {
        label: 'גודל היומן',
        desc: 'כמה הטלות יומן ההטלות הסודיות מציג.',
      },
      deathSaveRecord: {
        label: 'רישום הטלות הצלה ממוות',
        desc: 'D&D 5e: סימון התיבות של הטלות ההצלה ממוות בגיליון, כך ש-DeathTracker או HealthColors סופרים אותן. השחקן הגוסס יכול לראות את התיבות.',
        options: { sheet: 'בגיליון', off: 'כרטיס בלבד' },
      },
      deathSavePrompt: {
        label: 'התראה כשדמות שחקן גוססת',
        desc: 'עם DeathTracker: לחישה למנחה של כפתור הטלת הצלה ממוות כשדמות שחקן מתחילה לגסוס.',
      },
      deathSaveTurn: {
        label: 'התראה בתחילת התור שלה',
        desc: 'עם DeathTracker: לחישה למנחה של כפתור הטלת הצלה ממוות כשמגיע תורה של דמות גוססת.',
      },
      triggerOnce: {
        label: 'מפעילים מטילים',
        desc: 'ברירת המחדל למפעילים חדשים.',
        options: { each: 'פעם אחת לכל דמות', first: 'רק הדמות הראשונה', always: 'בכל פעם' },
      },
      showReadyMessage: {
        label: 'הצגת הודעת "מוכן" בטעינה',
        desc: 'לחישה למנחה של כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל הפעלה של ארגז החול של ה-API.',
      },
    },
    help: {
      menu: 'פתיחת התפריט.',
      roll: 'הטלה עבור האסימונים הנבחרים או הדמות שלכם, למשל "roll skill stealth --dc 15 --ssr".',
      ids: 'הטלה עבור האסימונים או הדמויות האלה במקום הנבחרים.',
      dice: 'הטלת קוביות רגילות בסוד, למשל "dice 2d6+1 --ssr".',
      group: 'מנחה: הטלה עבור כל חבר חבורה מסומן; כרטיס קבוצתי אחד עם הצלחה או כישלון.',
      party: 'מנחה: פתיחת דף המידע חבורה כדי לסמן מי משתתף בהטלות קבוצתיות.',
      deathsaves: 'מנחה: הטלות הצלה ממוות סודיות לכל הגוססים (DeathTracker), או לאסימונים הנבחרים.',
      reveal: 'מנחה: חשיפת הטלה סודית למטיל שלה, או לכולם עם "all".',
      reroll: 'מנחה: הטלה חוזרת עם אותן בחירות.',
      log: 'מנחה: פתיחת דף המידע יומן הטלות סודיות ("clear" מרוקן אותו).',
      tray: 'מנחה: בניית דפי המידע של מגשי הקוביות הסודי והסודי ביותר.',
      triggerSet: 'מנחה: הפיכת האסימונים הנבחרים למפעיל מלכודת.',
      trigger: 'מנחה: הסרה, רשימה או איפוס של מפעילים.',
      check: 'מנחה: בדיקה אם המשחק הזה מציג את הכרטיסים הסודיים של Roll20 עצמו.',
      set: 'מנחה: הצגה או שינוי של הגדרות.',
      status: 'מנחה: גרסה, תמיכה בהטלות סודיות ו-Mods אחרים שנמצאו.',
      journal: 'מנחה: בנייה מחדש של דפי המידע.',
      help: 'הצגת הרשימה הזו.',
    },
    deck: {
      subtitle: 'לוח פקודות',
      rollsDesc: 'הטלות סודיות עבור האסימונים הנבחרים, החבורה או הגוססים.',
      diceTitle: 'קוביות',
      diceDesc: 'קוביות רגילות, סודיות או סודיות ביותר, ומגשי הקוביות.',
      partyTitle: 'חבורה ויומן',
      partyDesc: 'מי משתתף בהטלות קבוצתיות, וכל הטלה סודית עד כה.',
      triggersTitle: 'מפעילים',
      triggersDesc: 'אסימוני מלכודת שמטילים עבור מי שדורך עליהם.',
      toolsDesc: 'הגדרות, בדיקת ההטלות הסודיות, מצב ועזרה.',
      footer: 'ההוראות המלאות נמצאות בדף המידע "{help}".',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'הטלות סודיות וסודיות ביותר לכל משחק',
      footer: 'כפתורים לכל פקודה נמצאים בדף המידע "{deck}".',
      overview: {
        heading: 'סקירה',
        body: 'GMEyesOnly הופך את ההטלות הסודיות (/sr) וההטלות הסודיות ביותר (/ssr) של Roll20 לפשוטות: תפריטים להטלות הצלה, בדיקות תכונה, מיומנויות והטלות הצלה ממוות קוראים את המתאם מהגיליון, המנחה רואה הצלחה או כישלון מול DC, אפשר לחשוף הטלות מאוחר יותר, ויומן שומר את כולן. כלולים גם הטלות קבוצתיות, מגשי קוביות ומפעילי מלכודות. הוא עובד עם כל משחק: ל-D&D 5e (גיליונות 2014 ו-2024) ול-Pathfinder 2e יש הטלות מובנות, וקוביות רגילות עובדות בכל מקום.',
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'הקלידו !eyesonly (או פתחו את לוח הפקודות) ולחצו על בדיקה. הבדיקה מראה אם במשחק הזה יש כרטיסי הטלה סודית של Roll20.',
          'בחרו אסימון ולחצו על הטלה לנבחרים: בחרו סוג הטלה, אחר כך את ההטלה, ואז את האפשרויות.',
          'שחקנים מקלידים !eyesonly כדי להטיל עבור הדמויות שלהם.',
          'להטלת חבורה, פתחו את חבורה, סמנו מי משתתף ולחצו על הטלה.',
          'לחצו על חשיפה בכרטיס כשמגיע הרגע.',
        ],
      },
      cards: {
        heading: 'מה המנחה רואה',
        points: [
          'כל הטלה נשלחת כ-/sr או /ssr אמיתי, כך שבמשחקים שתומכים בהם המנחה רואה את הכרטיס הסודי של Roll20 עצמו.',
          'כשיש משהו שהכרטיס של Roll20 לא יכול להציג (DC, הצלחה או כישלון, הטלה קבוצתית, הטלת הצלה ממוות), אחריו מופיעה שורת מנחה קצרה עם התוצאה וכפתור חשיפה.',
          'במשחקים על לקוח ה-Legacy של Roll20 הטלות סודיות לא מוצגות בכלל, ולכן GMEyesOnly שולח במקום זאת כרטיס משלו עם ההטלה. עד שהבדיקה מורצת הוא שולח גם כרטיס משלו, כך ששום דבר לא הולך לאיבוד.',
          'שחקן שמבצע הטלה סודית רואה "שלחתם הטלה סודית למנחה", כמו ב-Roll20. הטלה סודית ביותר לא מציגה לשחקן דבר.',
          'הטלות סודיות שהוקלדו ידנית, או שבוצעו עם מטיל הקוביות של Roll20 או עם תגובות אסימון, נרשמות גם הן.',
        ],
      },
      players: {
        heading: 'שחקנים',
        points: [
          'שחקנים מטילים עבור דמויות שבשליטתם, מ-!eyesonly או ממגש הקוביות הסודי.',
          'שחקנים מבצעים הטלות סודיות; הטלות סודיות ביותר הן למנחה, אלא אם "שחקנים רשאים להטיל סודי ביותר" פועל.',
          'המתאמים מגיעים מהגיליון, כך שהשחקנים לא צריכים לדעת שמות של מאפיינים.',
        ],
      },
      group: {
        heading: 'הטלות קבוצתיות',
        points: [
          'דף המידע חבורה מציג כל דמות שחקן (שבשליטת שחקן, או דמות שחקן לפי הגיליון שלה) עם תיבת סימון. לחצו על שם כדי לסמן או לבטל סימון; כולם, אף אחד ועמוד השחקנים קובעים את כולם בבת אחת.',
          'לחצו על הטלה בדף המידע חבורה, או על הטלה קבוצתית בתפריט, כדי להטיל עבור כל המסומנים. כרטיס קבוצתי אחד מציג כל סכום והצלחה או כישלון.',
          'חשיפה לכל שחקן, חשיפה לכולם, או חשיפת שורה אחת בכל פעם. בחשיפה לכל שחקן, כל שחקן רואה רק את ההטלה שלו, והמנחה מקבל סיכום אחד.',
          'גם בחירת כמה אסימונים והטלה יוצרת כרטיס קבוצתי.',
          'תפיסה סבילה ושאר הערכים הסבילים לא צריכים קוביות.',
        ],
      },
      deathSaves: {
        heading: 'הטלות הצלה ממוות',
        points: [
          'הטלות הצלה ממוות ב-D&D 5e: 10 ומעלה מצליח, 1 טבעי נחשב לשני כישלונות, 20 טבעי מחזיר את הדמות עם נקודת פגיעה אחת. שלוש הצלחות: יציב; שלושה כישלונות: מת.',
          'כש"רישום הטלות הצלה ממוות" פועל, GMEyesOnly מסמן את התיבות בגיליון, ו-DeathTracker או HealthColors סופרים אותן כרגיל. השחקן הגוסס יכול לראות את התיבות בגיליון שלו.',
          'כש-DeathTracker מותקן, המנחה מקבל כפתור הטלת הצלה ממוות כשדמות שחקן מתחילה לגסוס, ו-!eyesonly deathsaves מטיל עבור כל הגוססים.',
          'Pathfinder 2e: בדיקת ההתאוששות משתמשת ב-DC 10 + ערך הגסיסה; אחר כך שנו את ערך הגסיסה בגיליון.',
        ],
      },
      trays: {
        heading: 'מגשי קוביות',
        points: [
          'מגש הקוביות הסודי ביותר (למנחה בלבד) ומגש הקוביות הסודי מסודרים כמו מטיל הקוביות של Roll20: לחיצה אחת מטילה 1 עד 6 קוביות מכל סוג.',
          'במטיל הקוביות של Roll20 אין לשונית סודי ביותר; מגש הקוביות הסודי ביותר ממלא את החסר.',
          'מגש הקוביות הסודי מגיע לשחקנים רק כש"שחקנים מקבלים את מגש הקוביות הסודי" פועל.',
          'הכפתורים מתחת לרשת פותחים את תפריט ההטלות עבור האסימון הנבחר.',
        ],
      },
      triggers: {
        heading: 'מפעילי מלכודות',
        points: [
          'בחרו אסימון (אסימון מוסתר בשכבת המנחה עובד היטב) והריצו !eyesonly trigger set save dex --dc 13.',
          'כשאסימון של דמות שחקן נעצר בתוכו, GMEyesOnly מטיל עבורה בסוד מוחלט ולוחש את התוצאה למנחה.',
          '--once each: כל דמות מטילה פעם אחת; --once first: רק הדמות הראשונה; --once always: בכל פעם שאסימון נכנס.',
          '--radius 2 משתמש במעגל של 2 משבצות רשת סביב המפעיל במקום בגודל שלו.',
          'גם תזוזות שבוצעו עם TokenMod נקלטות.',
        ],
      },
      systems: {
        heading: 'שיטות משחק',
        points: [
          'D&D 5e, גיליונות 2014 ו-2024: הטלות הצלה, בדיקות תכונה, כל 18 המיומנויות, תפיסה, חקירה ותובנה סבילות, הטלות הצלה ממוות, יוזמה וריכוז, עם יתרון וחיסרון.',
          'Pathfinder 2e (גיליון Roll20): הטלות הצלה, תפיסה, מיומנויות וכל תחומי הידע (Lore), בדיקות שטוחות ובדיקות התאוששות, עם ארבע דרגות הצלחה.',
          'כללי: d20 + מתאם, d100 מתחת ליעד, 2d6, 3d6 ו-X מתוך 6, לכל משחק ללא תמיכת גיליון.',
          'אוטומטי בוחר לפי הגיליון של כל דמות; ההגדרה שיטת משחק קובעת אחת לכל המשחק.',
        ],
      },
      handouts: {
        heading: 'דפי מידע',
        colName: 'דף מידע',
        colDesc: 'למה הוא משמש',
        party: 'למנחה בלבד: תיבות סימון להטלות קבוצתיות, וכפתורי ההטלה הקבוצתית.',
        superTray: 'למנחה בלבד: רשת קוביות להטלות סודיות ביותר.',
        tray: 'רשת קוביות להטלות סודיות; ביומני השחקנים כשהמנחה מאפשר זאת.',
        log: 'למנחה בלבד: ההטלות הסודיות האחרונות, עם כפתורי חשיפה.',
        deck: 'למנחה בלבד: כפתורים לכל פקודה.',
      },
      mods: {
        heading: 'עבודה עם Mods אחרים',
        points: [
          'DeathTracker: כפתורי הטלת הצלה ממוות לגוססים, והטלות הצלה ממוות בגיליון נספרות מיד.',
          'HealthColors: הטלות הצלה ממוות שנרשמו בגיליון נספרות כרגיל.',
          'TokenMod: אסימוני מפעיל קולטים תזוזות שבוצעו עם TokenMod.',
          'Mods אחרים יכולים להטיל בסוד דרך GMEyesOnly.roll() ולשמוע כל הטלה עם GMEyesOnly.onRoll(); ראו את ה-README.',
        ],
      },
      commands: {
        heading: 'פקודות',
        intro:
          'כל פקודה מתחילה ב-!eyesonly. דגלים: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        intro: 'שנו הגדרות עם !eyesonly set, או מהכפתור הגדרות.',
        colKey: 'מפתח',
        colName: 'הגדרה',
        colDesc: 'מה היא עושה',
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'לא מוצג כרטיס סודי של Roll20: ייתכן שהמשחק על לקוח ה-Legacy. הריצו את הבדיקה (!eyesonly check); GMEyesOnly ישלח אז כרטיסים משלו.',
          'מתאם מוצג כ-+0: אין את הערך הזה בגיליון. הכרטיס אומר "לא נמצא בגיליון".',
          'גיליונות D&D 2024 דורשים את ארגז החול שתומך ב-getSheetItem (שרת API v1.5 או Experimental).',
          'ייתכן ש-Roll20 עדיין ישמיע את צליל הצ׳אט כשמגיעה הטלה סודית ביותר.',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'בחרו את השפה עם !eyesonly set language <code>.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם מקורי',
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
      },
      credits: {
        heading: 'קרדיטים',
        maintainer: 'נכתב על ידי',
        thanks: 'תודה ל-Hellion על הרעיון.',
      },
    },
  };

  const TRANSLATION$b = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Titkos dobás',
      secretRoll: 'Titkos dobás',
      superSecretRoll: 'Szupertitkos dobás',
      revealed: 'Titkos dobás felfedve',
      group: 'Csoportos dobás: {roll}',
      groupRevealed: 'Csoportos dobás felfedve: {roll}',
      check: 'Titkos dobások ellenőrzése',
      deathSave: 'Halálmentő dobás',
      trigger: 'Kioldó',
      triggers: 'Kioldók',
      settings: 'GMEyesOnly beállítások',
      status: 'GMEyesOnly állapot',
      help: 'GMEyesOnly parancsok',
      party: 'Csapat',
      log: 'Titkos dobások naplója',
      trays: 'Kockatálcák',
      journal: 'Segédanyagok',
    },
    welcome: {
      body: 'A **GMEyesOnly {version}** készen áll. Nyisd meg a menüt titkos dobásokhoz, vagy futtasd az ellenőrzést, hogy kiderüljön, mutatja-e ez a játék a Roll20 saját titkos dobás kártyáit.',
    },
    ready: {
      body: 'A **GMEyesOnly {version}** készen áll.',
      hint: 'Ha minden API-homokozó indításkor szeretnél egy rövid indulási kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    menu: {
      rolls: 'Titkos dobások',
      tools: 'Eszközök',
      pickCharacter: 'Ki dob?',
      noCharacters:
        'Nem irányítasz egyetlen karaktert sem. Jelölj ki egy általad irányított tokent, vagy kérdezd a KM-et.',
      rollingFor: 'Dobó: **{who}**.',
      optionsFor: '**{roll}** – dobó: **{who}**.',
      theParty: 'a csapat',
      pack: 'Dobások innen: {pack}',
    },
    groups: {
      save: 'Mentődobások',
      ability: 'Képességpróbák',
      skill: 'Jártasságok',
      passive: 'Passzív',
      other: 'Halálmentő és egyéb',
      check: 'Kockák',
      flat: 'Egyszerű próbák',
    },
    rollLabels: {
      save: '{name} mentődobás',
      ability: '{name} próba',
      lore: 'Tudás: {name}',
    },
    rollNames: {
      str: 'Erő',
      dex: 'Ügyesség',
      con: 'Állóképesség',
      int: 'Intelligencia',
      wis: 'Bölcsesség',
      cha: 'Karizma',
      acrobatics: 'Akrobatika',
      animal_handling: 'Állatidomítás',
      arcana: 'Mágiaismeret',
      athletics: 'Atlétika',
      deception: 'Megtévesztés',
      history: 'Történelem',
      insight: 'Belátás',
      intimidation: 'Megfélemlítés',
      investigation: 'Nyomozás',
      medicine: 'Gyógyítás',
      nature: 'Természet',
      perception: 'Észlelés',
      performance: 'Előadás',
      persuasion: 'Meggyőzés',
      religion: 'Vallás',
      sleight_of_hand: 'Kézügyesség',
      stealth: 'Lopakodás',
      survival: 'Túlélés',
      crafting: 'Mesterség',
      diplomacy: 'Diplomácia',
      occultism: 'Okkultizmus',
      society: 'Társadalom',
      thievery: 'Tolvajlás',
      fortitude: 'Szívósság',
      reflex: 'Reflex',
      will: 'Akarat',
      passive_perception: 'Passzív Észlelés',
      passive_investigation: 'Passzív Nyomozás',
      passive_insight: 'Passzív Belátás',
      death: 'Halálmentő dobás',
      initiative: 'Kezdeményezés',
      concentration: 'Koncentráció',
      flat_concealed: 'Egyszerű próba (homályban, NF 5)',
      flat_hidden: 'Egyszerű próba (rejtve, NF 11)',
      flat_persistent: 'Egyszerű próba (tartós sebzés, NF 15)',
      flat_custom: 'Egyszerű próba',
      recovery: 'Felépülési próba',
      check_d20: 'd20 + módosító',
      check_d100: 'd100 a cél alatt',
      check_2d6: '2d6 + módosító',
      check_3d6: '3d6 a cél alatt',
      check_xin6: 'X a 6-ból',
    },
    rollModes: {
      normal: 'Normál',
      adv: 'Előny',
      dis: 'Hátrány',
    },
    modes: {
      sr: 'Titkos',
      ssr: 'Szupertitkos',
      ssrShort: 'szuper',
    },
    outcomes: {
      critSuccess: 'Kritikus siker',
      success: 'Siker',
      failure: 'Kudarc',
      critFailure: 'Kritikus kudarc',
      revive: 'Természetes 20: újra talpon',
      twoFailures: 'Természetes 1: két kudarc',
    },
    flags: {
      nat20: 'természetes 20',
      nat1: 'természetes 1',
    },
    card: {
      character: 'Karakter',
      roll: 'Dobás',
      dice: 'Kockák',
      modifier: 'Módosító',
      total: 'Összesen',
      dc: 'NF',
      dcValue: 'NF {dc}',
      passive: 'Passzív',
      noDice: 'Nincs kocka: a karakterlap értéke',
      noResult: 'A Roll20 nem adott vissza eredményt. Próbáld újra, vagy ellenőrizd a kockákat.',
      notOnSheet: 'Nem található a karakterlapon: +0-val dobva.',
      supportUnknown:
        'Ez a kártya azért van itt, mert a Roll20 saját titkos kártyája lehet, hogy nem jelenik meg ebben a játékban.',
      revealedTo: 'Megmutatva {count} játékosnak.',
      revealedNobody: 'Egy játékos sem irányítja ezt a karaktert, így csak a KM látta.',
    },
    player: {
      sent: 'Titkos dobást küldtél a KM-nek',
    },
    group: {
      passes: '{total} közül {passes} sikerült.',
      skipped: 'Nincs ilyen dobásuk: {names}',
      revealedTo: 'Megmutatva e karakterek játékosainak: {names}',
      revealedNobody: 'Egy játékos sem irányítja: {names}',
    },
    death: {
      prompt: '**{name}** haldoklik.',
      count: 'Halálmentő dobások: **{s}** siker, **{f}** kudarc.',
      stable: '**{name}** stabil.',
      dead: '**{name}** meghalt.',
      revive: '**{name}** természetes 20-at dobott, és visszanyer 1 életerőpontot.',
      written: 'Beírva a karakterlapra.',
      notWritten: 'Nincs beírva a karakterlapra („Halálmentők rögzítése” beállítás).',
      nobody: 'Senki sem haldoklik. Jelölj ki tokeneket, hogy halálmentőt dobj nekik.',
      recovered: '**{name}** már nem haldoklik (Haldokló {from} → 0).',
      dyingNow: '**{name}**: Haldokló {from} → {to}.',
      recoveryManual: 'Módosítsd a Haldokló értéket a karakterlapon.',
    },
    check: {
      intro:
        'Kattints az alábbi gombra. Egy apró titkos dobást küld **a saját böngésződből**, ami megmutatja, hogy ebben a játékban vannak-e Roll20 titkos dobások.',
      legacyHint:
        'Ha a Roll20 azt írja: **Unrecognized command**, ez a játék a régi kliensen fut: kattints a **Legacy kliens** gombra. A GMEyesOnly ezután mindig a saját kártyáját küldi.',
      works:
        'A titkos dobások működnek ebben a játékban. A GMEyesOnly mostantól a Roll20-ra hagyja a kártyákat, és csak NF-et, eredményt és Felfedés gombot ad hozzá, ha van mit.',
      learned:
        'Egy ebben a játékban beírt titkos dobás eljutott a GMEyesOnly-hoz, tehát a Roll20 saját titkos kártyái itt megjelennek. A GMEyesOnly nem ismétli meg őket.',
      recorded: 'Titkos dobás támogatás: **{status}**.',
      status: 'Titkos dobás támogatás: **{status}**.',
    },
    support: {
      unknown: 'még nincs ellenőrizve',
      yes: 'A Roll20 mutatja a titkos kártyákat',
      no: 'Legacy kliens: a GMEyesOnly a saját kártyáit mutatja',
      since: '{status} ({date} óta)',
    },
    party: {
      title: 'Csapat',
      intro:
        'Pipáld ki, ki vesz részt a csoportos dobásokban, majd válassz lent egy dobást. Minden dobás rákérdez az NF-re (hagyd üresen, ha nincs).',
      none: 'Még nincsenek játékoskarakterek: egy karakter akkor számít, ha egy játékos irányítja, vagy a karakterlapja játékoskarakter-lap.',
      mode: 'A csoportos dobások:',
      packNote: 'Dobások innen: {pack}',
      open: 'A csapatlista és a csoportos dobás gombjai a segédanyagban vannak:',
    },
    tray: {
      title: 'Titkos kockatálca',
      superTitle: 'Szupertitkos kockatálca',
      intro:
        'Kattints a titkos dobáshoz: a KM látja az eredményt, te ezt látod: „Titkos dobást küldtél a KM-nek”.',
      superIntro:
        'Szupertitkos dobások: a KM-en kívül senki sem tudja, hogy megtörténtek. A Roll20 saját Dice Rollerében nincs Super-Secret fül.',
      advantage: 'Előny',
      disadvantage: 'Hátrány',
      modifier: '+ módosító',
      custom: 'Más kockák…',
      forSelected: 'Dobás a kijelölt tokennek',
      shared: 'A játékosok látják a Titkos kockatálcát.',
      notShared:
        'Csak a KM látja a tálcákat. Kapcsold be a „Játékosok megkapják a Titkos kockatálcát” beállítást a Titkos tálca megosztásához.',
    },
    log: {
      title: 'Titkos dobások naplója',
      subtitle: 'legújabb elöl, legfeljebb {count}',
      empty: 'Még nincsenek titkos dobások.',
      time: 'Idő (UTC)',
      who: 'Ki',
      roll: 'Dobás',
      total: 'Összesen',
      dc: 'NF',
      outcome: 'Eredmény',
      revealed: 'Felfedve',
      yes: 'igen',
    },
    trigger: {
      set: '{count} kioldó beállítva.',
      cleared: '{count} kioldó eltávolítva.',
      reset: '{count} kioldó újra kész.',
      none: 'Még nincsenek kioldók.',
      howTo:
        'Jelölj ki egy tokent (jól működik egy rejtett a KM rétegen), majd: !eyesonly trigger set save dex --dc 13',
      fired: 'Kioldó: **{area}**',
      noRoll: '**{name}** beindított egy kioldót, de a karakterlapján nincs „{roll}” dobás.',
      unnamed: 'névtelen kioldó',
      spent: 'elhasználva',
      once_each: 'karakterenként egyszer',
      once_first: 'csak az első karakter',
      once_always: 'minden alkalommal',
      firedCount: '{count} dobás',
    },
    status: {
      version: 'Verzió',
      support: 'Titkos dobás támogatás',
      pack: 'Rendszer',
      partyPack: 'Csapatdobások innen',
      triggers: 'Kioldók',
      mods: 'Talált egyéb Modok',
      noMods: 'nincs',
    },
    journal: {
      rebuilt: 'A Súgó, Parancspult, Csapat, Napló és Kockatálca segédanyagok újraépítve.',
    },
    values: {
      on: 'Be',
      off: 'Ki',
    },
    prompts: {
      dc: 'NF (üres = nincs)',
      modifier: 'Extra módosító',
      dice: 'Kockák (például 2d6+1)',
    },
    buttons: {
      menu: 'Menü',
      rollSelected: 'Dobás a kijelöltnek',
      groupRoll: 'Csoportos dobás',
      party: 'Csapat',
      deathSaves: 'Halálmentők',
      deathSave: 'Titkos halálmentő',
      deathSaveSuper: 'Szupertitkos',
      dice: 'Kockák',
      diceSecret: 'Titkos kockák',
      diceSuper: 'Szupertitkos kockák',
      trays: 'Kockatálcák',
      log: 'Napló',
      triggers: 'Kioldók',
      triggerReset: 'Minden kioldó visszaállítása',
      settings: 'Beállítások',
      help: 'Súgó',
      status: 'Állapot',
      check: 'Ellenőrzés',
      checkNow: 'Titkos dobások ellenőrzése',
      legacy: 'Legacy kliens',
      works: 'Működött',
      reveal: 'Felfedés',
      revealShort: 'Felfedés',
      revealAll: 'Felfedés mindenkinek',
      revealAllPlayers: 'Felfedés minden játékosnak',
      reroll: 'Újradobás',
      extraMod: '+ módosító',
      back: 'Vissza',
      all: 'Mind',
      none: 'Egyik sem',
      playersPage: 'Játékosok oldala',
      clearLog: 'Napló törlése',
      reset: 'Visszaállítás',
      remove: 'Eltávolítás',
      hideReady: 'Elrejtés betöltéskor',
    },
    errors: {
      internal: 'Valami hiba történt. A részletek az API konzolban vannak.',
      gmOnly: 'Ezt csak a KM teheti meg.',
      noTarget: 'Ki dob?',
      noTargetHint: 'Jelölj ki egy általad irányított tokent, vagy nyisd meg a menüt: !eyesonly.',
      rollUsage: 'Add meg a dobást: egy csoportot és egy dobást.',
      unknownRoll: 'Ismeretlen dobás: {roll}',
      unknownRollHint: 'Nyisd meg a menüt (!eyesonly), hogy lásd a karakterlap dobásait.',
      unknownGroup: 'Ismeretlen dobásfajta: {group}',
      badDice: 'Ezekkel a kockákkal nem lehet dobni: {dice}',
      badDiceHint: 'Használj ilyen kockákat: 1d20+3, 2d20kh1, 4d6 vagy 3dF.',
      badSetting: '{key} nem állítható erre: „{value}”.',
      badSettingHint: 'Nyisd meg a beállításokat: !eyesonly set.',
      badSupport: 'Használat: !eyesonly support yes, no vagy unknown.',
      rollGone: 'Ez a dobás már nincs megőrizve.',
      cannotReroll: 'Ezt a dobást nem lehet újradobni.',
      nobodyRolled: 'Senki sem tudta elvégezni ezt a dobást.',
      nobodyRolledHint: 'Pipáld ki a csapattagokat a Csapat segédanyagban (!eyesonly party).',
      noDeathSave: '{name} karakterlapján nincs halálmentő dobás.',
      triggerUsage: 'Jelöld ki a kioldó token(eke)t, és add meg a dobást.',
      unknownCommand: 'Ismeretlen parancs: {command}',
      groupDeath: 'Halálmentőt a haldoklók dobnak: használd a Halálmentők gombot.',
    },
    settings: {
      language: {
        label: 'Nyelv',
        desc: 'A menük, kártyák és segédanyagok nyelve.',
      },
      pack: {
        label: 'Játékrendszer',
        desc: 'Milyen dobásokat kínálnak a menük. Az Auto minden karakter lapja alapján választ.',
        options: {
          auto: 'Auto (lap szerint)',
          generic: 'Általános kockák',
          dnd5e: 'D&D 5e (2014 és 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Alapértelmezett dobás',
        desc: 'Titkos vagy szupertitkos, azokhoz a dobásokhoz, amelyek nem adják meg.',
        options: { sr: 'Titkos', ssr: 'Szupertitkos' },
      },
      playerSuperSecret: {
        label: 'A játékosok dobhatnak szupertitkosan',
        desc: 'Ki: a játékosok csak titkos dobást tesznek, mert ha egy játékos tud a dobásról, az meghiúsítja a szupertitkosat.',
      },
      askDc: {
        label: 'NF bekérése',
        desc: 'Minden dobásnál, csak csoportos dobásnál, vagy soha. Csak a KM-et kérdezi.',
        options: { always: 'Minden dobás', group: 'Csoportos dobások', never: 'Soha' },
      },
      askOptions: {
        label: 'Dobásopciók megjelenítése',
        desc: 'Előny, extra módosító, titkos vagy szupertitkos minden dobás előtt. Ki: azonnali dobás.',
      },
      revealEvery: {
        label: 'Felfedés gomb minden dobáson',
        desc: 'Felfedés gombos KM-sort ad hozzá akkor is, ha nincs NF (olyan játékokban, ahol a Roll20 a saját kártyáját mutatja).',
      },
      revealTo: {
        label: 'Kinek szól a felfedés',
        desc: 'A dobónak és a karakter játékosainak, vagy mindenkinek.',
        options: { roller: 'A dobónak', all: 'Mindenkinek' },
      },
      showDcOnReveal: {
        label: 'NF mutatása felfedéskor',
        desc: 'Az NF és az eredmény megjelenítése, amikor egy dobást felfednek.',
      },
      groupRoll20Cards: {
        label: 'A csoportos dobások Roll20 kártyákat mutatnak',
        desc: 'Ki: a csoportos dobás egyetlen csoportkártyát küld karakterenkénti Roll20 kártya helyett.',
      },
      playerTray: {
        label: 'Játékosok megkapják a Titkos kockatálcát',
        desc: 'A Titkos kockatálca segédanyag minden játékosnál megjelenik a Journal fülön.',
      },
      logSize: {
        label: 'Napló mérete',
        desc: 'Hány dobást mutat a Titkos dobások naplója.',
      },
      deathSaveRecord: {
        label: 'Halálmentők rögzítése',
        desc: 'D&D 5e: bepipálja a halálmentő négyzeteket a karakterlapon, így a DeathTracker vagy a HealthColors számolja őket. A haldokló játékos látja a négyzeteket.',
        options: { sheet: 'A karakterlapon', off: 'Csak kártya' },
      },
      deathSavePrompt: {
        label: 'Jelzés, ha egy JK haldoklik',
        desc: 'DeathTrackerrel: halálmentő gombot suttog a KM-nek, amikor egy játékoskarakter haldokolni kezd.',
      },
      deathSaveTurn: {
        label: 'Jelzés a köre elején',
        desc: 'DeathTrackerrel: halálmentő gombot suttog a KM-nek, amikor egy haldokló karakter köre következik.',
      },
      triggerOnce: {
        label: 'A kioldók dobnak',
        desc: 'Az új kioldók alapértéke.',
        options: {
          each: 'Karakterenként egyszer',
          first: 'Csak az első karakter',
          always: 'Minden alkalommal',
        },
      },
      showReadyMessage: {
        label: 'Indulási üzenet megjelenítése betöltéskor',
        desc: 'Minden API-homokozó indításkor rövid kártyát suttog a KM-nek Menü, Súgó és Beállítások gombokkal.',
      },
    },
    help: {
      menu: 'Megnyitja a menüt.',
      roll: 'Dobás a kijelölt token(ek)nek vagy a karakterednek, pl. „roll skill stealth --dc 15 --ssr”.',
      ids: 'Dobás ezeknek a tokeneknek vagy karaktereknek a kijelöltek helyett.',
      dice: 'Sima kockák titkos dobása, pl. „dice 2d6+1 --ssr”.',
      group: 'KM: dobás minden kipipált csapattagnak; egy csoportkártya sikerrel vagy kudarccal.',
      party:
        'KM: megnyitja a Csapat segédanyagot, hogy kipipáld, ki vesz részt a csoportos dobásokban.',
      deathsaves:
        'KM: titkos halálmentők minden haldoklónak (DeathTracker), vagy a kijelölt tokeneknek.',
      reveal: 'KM: megmutat egy titkos dobást a dobónak, vagy az „all” szóval mindenkinek.',
      reroll: 'KM: újradobás ugyanazokkal a választásokkal.',
      log: 'KM: megnyitja a Titkos dobások naplója segédanyagot (a „clear” kiüríti).',
      tray: 'KM: létrehozza a Titkos és a Szupertitkos kockatálca segédanyagokat.',
      triggerSet: 'KM: a kijelölt token(ok)ból csapdakioldót csinál.',
      trigger: 'KM: kioldók eltávolítása, listázása vagy visszaállítása.',
      check: 'KM: ellenőrzi, hogy ez a játék mutatja-e a Roll20 saját titkos kártyáit.',
      set: 'KM: beállítások megtekintése vagy módosítása.',
      status: 'KM: verzió, titkos dobás támogatás és a talált egyéb Modok.',
      journal: 'KM: a segédanyagok újraépítése.',
      help: 'Megmutatja ezt a listát.',
    },
    deck: {
      subtitle: 'Parancspult',
      rollsDesc: 'Titkos dobások a kijelölt tokeneknek, a csapatnak vagy a haldoklóknak.',
      diceTitle: 'Kockák',
      diceDesc: 'Sima kockák, titkosan vagy szupertitkosan, és a kockatálcák.',
      partyTitle: 'Csapat és napló',
      partyDesc: 'Ki vesz részt a csoportos dobásokban, és minden eddigi titkos dobás.',
      triggersTitle: 'Kioldók',
      triggersDesc: 'Csapdatokenek, amelyek dobnak mindenkinek, aki rájuk lép.',
      toolsDesc: 'Beállítások, titkos dobás ellenőrzés, állapot és súgó.',
      footer: 'A teljes útmutató a(z) „{help}” segédanyagban van.',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Titkos és szupertitkos dobások bármilyen játékhoz',
      footer: 'Minden parancs gombja a(z) „{deck}” segédanyagban van.',
      overview: {
        heading: 'Áttekintés',
        body: 'A GMEyesOnly megkönnyíti a Roll20 titkos dobásait (/sr) és szupertitkos dobásait (/ssr): a mentődobások, képességpróbák, jártasságok és halálmentők menüi a karakterlapról olvassák a módosítót, a KM látja a sikert vagy kudarcot az NF ellen, a dobások később felfedhetők, és egy napló mindet megőrzi. Csoportos dobások, kockatálcák és csapdakioldók is vannak benne. Bármilyen játékkal működik: a D&D 5e (2014-es és 2024-es lapok) és a Pathfinder 2e dobásai beépítettek, a sima kockák pedig mindenhol működnek.',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Írd be: !eyesonly (vagy nyisd meg a Parancspultot), és kattints az Ellenőrzés gombra. Az ellenőrzés megmutatja, vannak-e ebben a játékban Roll20 titkos dobás kártyák.',
          'Jelölj ki egy tokent, és kattints a Dobás a kijelöltnek gombra: válassz dobásfajtát, aztán dobást, aztán beállításokat.',
          'A játékosok a !eyesonly paranccsal dobnak a saját karaktereiknek.',
          'Csapatdobáshoz nyisd meg a Csapat segédanyagot, pipáld ki a résztvevőket, és kattints egy dobásra.',
          'Kattints a kártyán a Felfedés gombra, amikor eljön a pillanat.',
        ],
      },
      cards: {
        heading: 'Mit lát a KM',
        points: [
          'Minden dobás valódi /sr vagy /ssr formában megy el, így azokban a játékokban, ahol ezek elérhetők, a KM a Roll20 saját titkos kártyáját látja.',
          'Ha van valami, amit a Roll20 kártyája nem tud megmutatni (NF, siker vagy kudarc, csoportos dobás, halálmentő), egy rövid KM-sor követi az eredménnyel és egy Felfedés gombbal.',
          'A Roll20 régi (Legacy) kliensén futó játékokban a titkos dobások egyáltalán nem jelennek meg, ezért a GMEyesOnly helyettük a saját kártyáját küldi a dobással. Amíg az ellenőrzés nem futott le, szintén a saját kártyáját küldi, így semmi sem vész el.',
          'A titkos dobást tevő játékos ezt látja: „Titkos dobást küldtél a KM-nek”, mint a Roll20-ban. A szupertitkos dobás semmit sem mutat a játékosnak.',
          'A kézzel beírt, vagy a Roll20 Dice Rollerével, illetve token Reakciókkal tett titkos dobások is bekerülnek a naplóba.',
        ],
      },
      players: {
        heading: 'Játékosok',
        points: [
          'A játékosok az általuk irányított karaktereknek dobnak, a !eyesonly paranccsal vagy a Titkos kockatálcáról.',
          'A játékosok titkos dobásokat tesznek; a szupertitkos dobások a KM-é, hacsak nincs bekapcsolva „A játékosok dobhatnak szupertitkosan”.',
          'A módosítók a karakterlapról jönnek, így a játékosoknak nem kell ismerniük az attribútumok nevét.',
        ],
      },
      group: {
        heading: 'Csoportos dobások',
        points: [
          'A Csapat segédanyag minden játékoskaraktert (amelyet egy játékos irányít, vagy a karakterlapja szerint játékoskarakter) felsorol egy jelölőnégyzettel. Kattints egy névre a ki- vagy bepipáláshoz; a Mind, Egyik sem és Játékosok oldala gomb egyszerre állítja be az összeset.',
          'Kattints egy dobásra a Csapat segédanyagban, vagy a menüben a Csoportos dobás gombra, hogy minden kipipáltnak dobj. Egy csoportkártya mutatja az összes eredményt és a sikert vagy kudarcot.',
          'Felfedhetsz a Felfedés minden játékosnak vagy a Felfedés mindenkinek gombbal, vagy soronként. A Felfedés minden játékosnak gombbal minden játékos csak a saját dobását látja, a KM pedig egy összefoglalót kap.',
          'Ha több tokent jelölsz ki és dobsz, az is csoportkártyát ad.',
          'A Passzív Észleléshez és a többi passzív értékhez nem kell kocka.',
        ],
      },
      deathSaves: {
        heading: 'Halálmentő dobások',
        points: [
          'D&D 5e halálmentők: a 10 vagy több siker, a természetes 1 két kudarcnak számít, a természetes 20 1 életerőponttal hozza vissza a karaktert. Három siker után a karakter stabil, három kudarc után meghal.',
          'Ha a „Halálmentők rögzítése” be van kapcsolva, a GMEyesOnly bepipálja a karakterlap négyzeteit, a DeathTracker vagy a HealthColors pedig a szokásos módon számolja őket. A haldokló játékos látja a négyzeteket a lapján.',
          'Telepített DeathTrackerrel a KM halálmentő gombot kap, amikor egy játékoskarakter haldokolni kezd, a !eyesonly deathsaves pedig minden haldoklónak dob.',
          'Pathfinder 2e: a felépülési próba NF-je 10 + a Haldokló érték; utána módosítsd a Haldokló értéket a lapon.',
        ],
      },
      trays: {
        heading: 'Kockatálcák',
        points: [
          'A Szupertitkos kockatálca (csak KM) és a Titkos kockatálca úgy néz ki, mint a Roll20 Dice Rollere: egy kattintással 1–6 darabot dobhatsz bármilyen kockából.',
          'A Roll20 Dice Rollerében nincs Super-Secret fül; a Szupertitkos kockatálca ezt a hiányt pótolja.',
          'A Titkos kockatálca csak akkor jut el a játékosokhoz, ha „Játékosok megkapják a Titkos kockatálcát” be van kapcsolva.',
          'A rács alatti gombok megnyitják a dobásmenüt a kijelölt tokennek.',
        ],
      },
      triggers: {
        heading: 'Csapdakioldók',
        points: [
          'Jelölj ki egy tokent (jól működik egy rejtett token a KM rétegen), és futtasd: !eyesonly trigger set save dex --dc 13.',
          'Amikor egy játékoskarakter tokenje a kioldón belül áll meg, a GMEyesOnly szupertitkosan dob neki, és az eredményt a KM-nek suttogja.',
          '--once each: minden karakter egyszer dob; --once first: csak az első karakter; --once always: minden alkalommal, amikor egy token belép.',
          'A --radius 2 a kioldó körüli 2 rácsmezős kört használja a saját mérete helyett.',
          'A TokenModdal végzett mozgásokat is érzékeli.',
        ],
      },
      systems: {
        heading: 'Játékrendszerek',
        points: [
          'D&D 5e, 2014-es és 2024-es lapok: mentődobások, képességpróbák, mind a 18 jártasság, passzív Észlelés, Nyomozás és Belátás, halálmentők, kezdeményezés és koncentráció, előnnyel és hátránnyal.',
          'Pathfinder 2e (Roll20 lap): mentődobások, Észlelés, jártasságok és minden Lore, egyszerű próbák és felépülési próbák, négy sikerfokozattal.',
          'Általános: d20 + módosító, d100 a cél alatt, 2d6, 3d6 és X a 6-ból, bármilyen játékhoz, amelynek lapja nem támogatott.',
          'Az Auto minden karakter lapja alapján választ; a Játékrendszer beállítás egyet rögzít az egész játékra.',
        ],
      },
      handouts: {
        heading: 'Segédanyagok',
        colName: 'Segédanyag',
        colDesc: 'Mire való',
        party: 'Csak KM: jelölőnégyzetek a csoportos dobásokhoz és a csoportos dobás gombjai.',
        superTray: 'Csak KM: kockarács szupertitkos dobásokhoz.',
        tray: 'Kockarács titkos dobásokhoz; a játékosok Journal fülén is, ha a KM engedi.',
        log: 'Csak KM: a legújabb titkos dobások Felfedés gombokkal.',
        deck: 'Csak KM: gombok minden parancshoz.',
      },
      mods: {
        heading: 'Együttműködés más Modokkal',
        points: [
          'DeathTracker: halálmentő gombok a haldoklóknak, a karakterlapon lévő halálmentőket pedig azonnal számolja.',
          'HealthColors: a karakterlapra írt halálmentőket a szokásos módon számolja.',
          'TokenMod: a kioldó tokenek érzékelik a TokenModdal végzett mozgásokat.',
          'Más Modok titkosan dobhatnak a GMEyesOnly.roll() segítségével, és a GMEyesOnly.onRoll() révén minden dobásról értesülhetnek; lásd a README-t.',
        ],
      },
      commands: {
        heading: 'Parancsok',
        intro:
          'Minden parancs így kezdődik: !eyesonly. Kapcsolók: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'A beállításokat a !eyesonly set paranccsal vagy a Beállítások gombbal módosíthatod.',
        colKey: 'Kulcs',
        colName: 'Beállítás',
        colDesc: 'Mit csinál',
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'Nem jelenik meg Roll20 titkos kártya: lehet, hogy a játék a régi (Legacy) kliensen fut. Futtasd az ellenőrzést (!eyesonly check); a GMEyesOnly ezután a saját kártyáit küldi.',
          'Egy módosító +0-t mutat: a karakterlapon nincs ilyen érték. A kártyán ez áll: „Nem található a karakterlapon”.',
          'A D&D 2024 lapokhoz a getSheetItem-et támogató sandbox kell (API szerver v1.5 vagy Experimental).',
          'A Roll20 szupertitkos dobás érkezésekor is lejátszhatja a csevegés hangját.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A nyelvet a !eyesonly set language <code> paranccsal választhatod ki.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját név',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
      },
      credits: {
        heading: 'Köszönet',
        maintainer: 'Készítette',
        thanks: 'Köszönet az ötletért: Hellion.',
      },
    },
  };

  const TRANSLATION$a = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Tiro segreto',
      secretRoll: 'Tiro segreto',
      superSecretRoll: 'Tiro super-segreto',
      revealed: 'Tiro segreto rivelato',
      group: 'Tiro di gruppo: {roll}',
      groupRevealed: 'Tiro di gruppo rivelato: {roll}',
      check: 'Verifica dei tiri segreti',
      deathSave: 'Tiro salvezza contro morte',
      trigger: 'Innesco',
      triggers: 'Inneschi',
      settings: 'Impostazioni di GMEyesOnly',
      status: 'Stato di GMEyesOnly',
      help: 'Comandi di GMEyesOnly',
      party: 'Gruppo',
      log: 'Registro dei tiri segreti',
      trays: 'Vassoi dei dadi',
      journal: 'Dispense',
    },
    welcome: {
      body: '**GMEyesOnly {version}** è pronto. Apri il menu per fare tiri segreti, o esegui la verifica per vedere se questa partita mostra i riquadri dei tiri segreti di Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** è pronto.',
      hint: "Per vedere un breve riquadro di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    menu: {
      rolls: 'Tiri segreti',
      tools: 'Strumenti',
      pickCharacter: 'Chi tira?',
      noCharacters:
        'Non controlli nessun personaggio. Seleziona un token che controlli, o chiedi al GM.',
      rollingFor: 'Tiro per **{who}**.',
      optionsFor: '**{roll}** per **{who}**.',
      theParty: 'il gruppo',
      pack: 'Tiri da: {pack}',
    },
    groups: {
      save: 'Tiri salvezza',
      ability: 'Prove di caratteristica',
      skill: 'Abilità',
      passive: 'Passivi',
      other: 'Contro morte e altri',
      check: 'Dadi',
      flat: 'Prove secche',
    },
    rollLabels: {
      save: 'Tiro salvezza su {name}',
      ability: 'Prova di {name}',
      lore: 'Conoscenze: {name}',
    },
    rollNames: {
      str: 'Forza',
      dex: 'Destrezza',
      con: 'Costituzione',
      int: 'Intelligenza',
      wis: 'Saggezza',
      cha: 'Carisma',
      acrobatics: 'Acrobazia',
      animal_handling: 'Addestrare Animali',
      arcana: 'Arcano',
      athletics: 'Atletica',
      deception: 'Inganno',
      history: 'Storia',
      insight: 'Intuizione',
      intimidation: 'Intimidire',
      investigation: 'Indagare',
      medicine: 'Medicina',
      nature: 'Natura',
      perception: 'Percezione',
      performance: 'Intrattenere',
      persuasion: 'Persuasione',
      religion: 'Religione',
      sleight_of_hand: 'Rapidità di Mano',
      stealth: 'Furtività',
      survival: 'Sopravvivenza',
      crafting: 'Artigianato',
      diplomacy: 'Diplomazia',
      occultism: 'Occultismo',
      society: 'Società',
      thievery: 'Furto',
      fortitude: 'Tempra',
      reflex: 'Riflessi',
      will: 'Volontà',
      passive_perception: 'Percezione passiva',
      passive_investigation: 'Indagare passiva',
      passive_insight: 'Intuizione passiva',
      death: 'Tiro salvezza contro morte',
      initiative: 'Iniziativa',
      concentration: 'Concentrazione',
      flat_concealed: 'Prova secca (occultato, CD 5)',
      flat_hidden: 'Prova secca (nascosto, CD 11)',
      flat_persistent: 'Prova secca (danni persistenti, CD 15)',
      flat_custom: 'Prova secca',
      recovery: 'Prova di recupero',
      check_d20: 'd20 + modificatore',
      check_d100: 'd100 sotto il bersaglio',
      check_2d6: '2d6 + modificatore',
      check_3d6: '3d6 sotto il bersaglio',
      check_xin6: 'X su 6',
    },
    rollModes: {
      normal: 'Normale',
      adv: 'Vantaggio',
      dis: 'Svantaggio',
    },
    modes: {
      sr: 'Segreto',
      ssr: 'Super-segreto',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Successo critico',
      success: 'Successo',
      failure: 'Fallimento',
      critFailure: 'Fallimento critico',
      revive: '20 naturale: di nuovo in piedi',
      twoFailures: '1 naturale: due fallimenti',
    },
    flags: {
      nat20: '20 naturale',
      nat1: '1 naturale',
    },
    card: {
      character: 'Personaggio',
      roll: 'Tiro',
      dice: 'Dadi',
      modifier: 'Modificatore',
      total: 'Totale',
      dc: 'CD',
      dcValue: 'CD {dc}',
      passive: 'Passivo',
      noDice: 'Niente dadi: il valore della scheda',
      noResult: 'Roll20 non ha restituito un risultato. Riprova, o controlla i dadi.',
      notOnSheet: 'Non trovato sulla scheda: tirato con +0.',
      supportUnknown:
        'Questo riquadro è qui perché il riquadro segreto di Roll20 potrebbe non comparire in questa partita.',
      revealedTo: 'Mostrato a {count} giocatore/i.',
      revealedNobody:
        'Nessun giocatore controlla questo personaggio, quindi l’ha visto solo il GM.',
    },
    player: {
      sent: 'Hai inviato un tiro segreto al GM',
    },
    group: {
      passes: '{passes} su {total} riusciti.',
      skipped: 'Nessun tiro simile per: {names}',
      revealedTo: 'Mostrato ai giocatori di: {names}',
      revealedNobody: 'Nessun giocatore controlla: {names}',
    },
    death: {
      prompt: '**{name}** sta morendo.',
      count: 'Tiri salvezza contro morte: **{s}** successi, **{f}** fallimenti.',
      stable: '**{name}** è stabile.',
      dead: '**{name}** è morto.',
      revive: '**{name}** ha ottenuto un 20 naturale e recupera 1 punto ferita.',
      written: 'Scritto sulla scheda.',
      notWritten:
        'Non scritto sulla scheda (impostazione «Registra i tiri salvezza contro morte»).',
      nobody:
        'Nessuno sta morendo. Seleziona dei token per tirare i loro tiri salvezza contro morte.',
      recovered: '**{name}** non sta più morendo (Morente {from} → 0).',
      dyingNow: '**{name}**: Morente {from} → {to}.',
      recoveryManual: 'Cambia il valore Morente sulla scheda.',
    },
    check: {
      intro:
        'Fai clic sul pulsante qui sotto. Invia un piccolo tiro segreto **dal tuo browser**, che mostra se questa partita ha i tiri segreti di Roll20.',
      legacyHint:
        'Se Roll20 risponde **Unrecognized command**, questa partita usa il client Legacy: fai clic su **Client Legacy**. GMEyesOnly invierà allora sempre il proprio riquadro.',
      works:
        'I tiri segreti funzionano in questa partita. GMEyesOnly ora lascia i riquadri a Roll20 e aggiunge solo CD, esito e Rivela quando c’è qualcosa da aggiungere.',
      learned:
        'Un tiro segreto digitato in questa partita ha raggiunto GMEyesOnly, quindi qui compaiono i riquadri segreti di Roll20. GMEyesOnly smetterà di ripeterle.',
      recorded: 'Supporto dei tiri segreti: **{status}**.',
      status: 'Supporto dei tiri segreti: **{status}**.',
    },
    support: {
      unknown: 'non ancora verificato',
      yes: 'Roll20 mostra i riquadri segreti',
      no: 'Client Legacy: GMEyesOnly mostra i propri riquadri',
      since: '{status} (dal {date})',
    },
    party: {
      title: 'Gruppo',
      intro:
        'Spunta chi partecipa ai tiri di gruppo, poi scegli un tiro qui sotto. Ogni tiro chiede una CD (lascia vuoto per nessuna).',
      none: 'Ancora nessun personaggio giocante: un personaggio conta appena un giocatore lo controlla o la sua scheda è una scheda di personaggio giocante.',
      mode: 'I tiri di gruppo sono',
      packNote: 'Tiri da: {pack}',
      open: 'L’elenco del gruppo e i pulsanti dei tiri di gruppo sono nella dispensa:',
    },
    tray: {
      title: 'Vassoio dei dadi segreto',
      superTitle: 'Vassoio dei dadi super-segreto',
      intro:
        'Fai clic per tirare in segreto: il GM vede il risultato; tu vedi «Hai inviato un tiro segreto al GM».',
      superIntro:
        'Tiri super-segreti: nessuno tranne il GM sa che sono avvenuti. Il Dice Roller di Roll20 non ha la scheda Super-Secret.',
      advantage: 'Vantaggio',
      disadvantage: 'Svantaggio',
      modifier: '+ modificatore',
      custom: 'Altri dadi…',
      forSelected: 'Tira per il token selezionato',
      shared: 'I giocatori possono vedere il vassoio dei dadi segreto.',
      notShared:
        'Solo il GM vede i vassoi. Attiva «I giocatori ricevono il vassoio dei dadi segreto» per condividere quello segreto.',
    },
    log: {
      title: 'Registro dei tiri segreti',
      subtitle: 'dal più recente, fino a {count}',
      empty: 'Ancora nessun tiro segreto.',
      time: 'Ora (UTC)',
      who: 'Chi',
      roll: 'Tiro',
      total: 'Totale',
      dc: 'CD',
      outcome: 'Esito',
      revealed: 'Rivelato',
      yes: 'sì',
    },
    trigger: {
      set: '{count} innesco/i impostato/i.',
      cleared: '{count} innesco/i rimosso/i.',
      reset: '{count} innesco/i di nuovo pronto/i.',
      none: 'Ancora nessun innesco.',
      howTo:
        'Seleziona un token (uno nascosto sul livello del GM va bene), poi: !eyesonly trigger set save dex --dc 13',
      fired: 'Innesco: **{area}**',
      noRoll: '**{name}** ha fatto scattare un innesco, ma la sua scheda non ha il tiro «{roll}».',
      unnamed: 'innesco senza nome',
      spent: 'esaurito',
      once_each: 'una volta per personaggio',
      once_first: 'solo il primo personaggio',
      once_always: 'ogni volta',
      firedCount: 'tirato {count}×',
    },
    status: {
      version: 'Versione',
      support: 'Supporto dei tiri segreti',
      pack: 'Sistema',
      partyPack: 'Tiri di gruppo secondo',
      triggers: 'Inneschi',
      mods: 'Altre Mod trovate',
      noMods: 'nessuna',
    },
    journal: {
      rebuilt: 'Dispense Aiuto, Pannello comandi, Gruppo, Registro e Vassoio dei dadi ricreate.',
    },
    values: {
      on: 'Sì',
      off: 'No',
    },
    prompts: {
      dc: 'CD (vuoto per nessuna)',
      modifier: 'Modificatore extra',
      dice: 'Dadi (per esempio 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Tira per i selezionati',
      groupRoll: 'Tiro di gruppo',
      party: 'Gruppo',
      deathSaves: 'Tiri salvezza contro morte',
      deathSave: 'Tiro salvezza contro morte segreto',
      deathSaveSuper: 'Super-segreto',
      dice: 'Dadi',
      diceSecret: 'Dadi segreti',
      diceSuper: 'Dadi super-segreti',
      trays: 'Vassoi dei dadi',
      log: 'Registro',
      triggers: 'Inneschi',
      triggerReset: 'Ripristina tutti gli inneschi',
      settings: 'Impostazioni',
      help: 'Aiuto',
      status: 'Stato',
      check: 'Verifica',
      checkNow: 'Verifica i tiri segreti',
      legacy: 'Client Legacy',
      works: 'Ha funzionato',
      reveal: 'Rivela',
      revealShort: 'Rivela',
      revealAll: 'Rivela a tutti',
      revealAllPlayers: 'Rivela a ogni giocatore',
      reroll: 'Ritira',
      extraMod: '+ modificatore',
      back: 'Indietro',
      all: 'Tutti',
      none: 'Nessuno',
      playersPage: 'Pagina dei giocatori',
      clearLog: 'Svuota registro',
      reset: 'Ripristina',
      remove: 'Rimuovi',
      hideReady: 'Nascondi al caricamento',
    },
    errors: {
      internal: 'Qualcosa è andato storto. La console dell’API ha i dettagli.',
      gmOnly: 'Solo il GM può farlo.',
      noTarget: 'Chi tira?',
      noTargetHint: 'Seleziona un token che controlli, o apri il menu con !eyesonly.',
      rollUsage: 'Indica quale tiro: un tipo e un tiro.',
      unknownRoll: 'Tiro sconosciuto: {roll}',
      unknownRollHint: 'Apri il menu con !eyesonly per vedere i tiri di questa scheda.',
      unknownGroup: 'Tipo di tiro sconosciuto: {group}',
      badDice: 'Questi dadi non si possono tirare: {dice}',
      badDiceHint: 'Usa dadi come 1d20+3, 2d20kh1, 4d6 o 3dF.',
      badSetting: 'Impossibile impostare {key} a «{value}».',
      badSettingHint: 'Apri le impostazioni con !eyesonly set.',
      badSupport: 'Usa: !eyesonly support yes, no o unknown.',
      rollGone: 'Quel tiro non è più conservato.',
      cannotReroll: 'Quel tiro non si può ripetere.',
      nobodyRolled: 'Nessuno ha potuto fare quel tiro.',
      nobodyRolledHint: 'Spunta i membri del gruppo nella dispensa Gruppo (!eyesonly party).',
      noDeathSave: '{name} non ha un tiro salvezza contro morte su questa scheda.',
      triggerUsage: 'Seleziona il token o i token di innesco e indica quale tiro.',
      unknownCommand: 'Comando sconosciuto: {command}',
      groupDeath:
        'I tiri salvezza contro morte si fanno per chi sta morendo: usa Tiri salvezza contro morte.',
    },
    settings: {
      language: {
        label: 'Lingua',
        desc: 'Lingua di menu, riquadri e dispense.',
      },
      pack: {
        label: 'Sistema di gioco',
        desc: 'Quali tiri offrono i menu. Automatico sceglie in base alla scheda di ogni personaggio.',
        options: {
          auto: 'Automatico (dalla scheda)',
          generic: 'Dadi generici',
          dnd5e: 'D&D 5e (2014 e 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Tiro predefinito',
        desc: 'Segreto o super-segreto, per i tiri che non lo dicono.',
        options: { sr: 'Segreto', ssr: 'Super-segreto' },
      },
      playerSuperSecret: {
        label: 'I giocatori possono tirare in super-segreto',
        desc: 'No: i giocatori fanno solo tiri segreti, perché un giocatore che sa di un tiro vanifica un tiro super-segreto.',
      },
      askDc: {
        label: 'Chiedi una CD',
        desc: 'A ogni tiro, solo nei tiri di gruppo, o mai. Viene chiesto solo al GM.',
        options: { always: 'Ogni tiro', group: 'Tiri di gruppo', never: 'Mai' },
      },
      askOptions: {
        label: 'Mostra il passaggio delle opzioni',
        desc: 'Vantaggio, modificatore extra, segreto o super-segreto prima di ogni tiro. No: tira subito.',
      },
      revealEvery: {
        label: 'Pulsante Rivela su ogni tiro',
        desc: 'Aggiungi una riga per il GM con Rivela anche senza CD (partite in cui Roll20 mostra il proprio riquadro).',
      },
      revealTo: {
        label: 'Rivela a',
        desc: 'Chi ha tirato e i giocatori del personaggio, o tutti.',
        options: { roller: 'Chi ha tirato', all: 'Tutti' },
      },
      showDcOnReveal: {
        label: 'Mostra la CD alla rivelazione',
        desc: 'Includi la CD e l’esito quando un tiro viene rivelato.',
      },
      groupRoll20Cards: {
        label: 'I tiri di gruppo mostrano i riquadri di Roll20',
        desc: 'No: un tiro di gruppo invia un solo riquadro di gruppo invece di un riquadro di Roll20 per personaggio.',
      },
      playerTray: {
        label: 'I giocatori ricevono il vassoio dei dadi segreto',
        desc: 'Metti la dispensa Vassoio dei dadi segreto nel diario di ogni giocatore.',
      },
      logSize: {
        label: 'Dimensione del registro',
        desc: 'Quanti tiri mostra il Registro dei tiri segreti.',
      },
      deathSaveRecord: {
        label: 'Registra i tiri salvezza contro morte',
        desc: 'D&D 5e: spunta le caselle dei tiri salvezza contro morte sulla scheda, così DeathTracker o HealthColors li contano. Il giocatore morente può vedere le caselle.',
        options: { sheet: 'Sulla scheda', off: 'Solo riquadro' },
      },
      deathSavePrompt: {
        label: 'Avvisa quando un PG sta morendo',
        desc: 'Con DeathTracker: sussurra al GM un pulsante per il tiro salvezza contro morte quando un personaggio giocante inizia a morire.',
      },
      deathSaveTurn: {
        label: 'Avvisa all’inizio del suo turno',
        desc: 'Con DeathTracker: sussurra al GM un pulsante per il tiro salvezza contro morte quando arriva il turno di un personaggio morente.',
      },
      triggerOnce: {
        label: 'Gli inneschi tirano',
        desc: 'Il valore predefinito per i nuovi inneschi.',
        options: {
          each: 'Una volta per personaggio',
          first: 'Solo il primo personaggio',
          always: 'Ogni volta',
        },
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: "Sussurra al GM un breve riquadro con i pulsanti Menu, Aiuto e Impostazioni ogni volta che parte la sandbox dell'API.",
      },
    },
    help: {
      menu: 'Apri il menu.',
      roll: 'Tira per il token o i token selezionati o per il tuo personaggio, es. «roll skill stealth --dc 15 --ssr».',
      ids: 'Tira per questi token o personaggi invece di quelli selezionati.',
      dice: 'Tira dadi semplici in segreto, es. «dice 2d6+1 --ssr».',
      group: 'GM: tira per ogni membro spuntato; un riquadro di gruppo con successo o fallimento.',
      party: 'GM: apri la dispensa Gruppo per spuntare chi partecipa ai tiri di gruppo.',
      deathsaves:
        'GM: tiri salvezza contro morte segreti per chiunque stia morendo (DeathTracker), o per i token selezionati.',
      reveal: 'GM: mostra un tiro segreto a chi l’ha fatto, o a tutti con «all».',
      reroll: 'GM: ritiralo con le stesse scelte.',
      log: 'GM: apri la dispensa Registro dei tiri segreti («clear» la svuota).',
      tray: 'GM: crea le dispense Vassoio dei dadi segreto e super-segreto.',
      triggerSet: 'GM: rendi il token o i token selezionati un innesco di trappola.',
      trigger: 'GM: rimuovi, elenca o ripristina gli inneschi.',
      check: 'GM: verifica se questa partita mostra i riquadri segreti di Roll20.',
      set: 'GM: mostra o cambia le impostazioni.',
      status: 'GM: versione, supporto dei tiri segreti e altre Mod trovate.',
      journal: 'GM: ricrea le dispense.',
      help: 'Mostra questo elenco.',
    },
    deck: {
      subtitle: 'Pannello comandi',
      rollsDesc: 'Tiri segreti per i token selezionati, il gruppo o chi sta morendo.',
      diceTitle: 'Dadi',
      diceDesc: 'Dadi semplici, segreti o super-segreti, e i vassoi dei dadi.',
      partyTitle: 'Gruppo e registro',
      partyDesc: 'Chi partecipa ai tiri di gruppo, e ogni tiro segreto finora.',
      triggersTitle: 'Inneschi',
      triggersDesc: 'Token trappola che tirano per chiunque ci passi sopra.',
      toolsDesc: 'Impostazioni, la verifica dei tiri segreti, stato e aiuto.',
      footer: 'Le istruzioni complete sono nella dispensa «{help}».',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Tiri segreti e super-segreti per qualsiasi gioco',
      footer: 'I pulsanti per ogni comando sono nella dispensa «{deck}».',
      overview: {
        heading: 'Panoramica',
        body: 'GMEyesOnly rende facili i tiri segreti (/sr) e super-segreti (/ssr) di Roll20: i menu per tiri salvezza, prove di caratteristica, abilità e tiri salvezza contro morte leggono il modificatore dalla scheda, il GM vede successo o fallimento rispetto a una CD, i tiri si possono rivelare in seguito, e un registro li conserva tutti. Sono inclusi tiri di gruppo, vassoi dei dadi e inneschi di trappole. Funziona con qualsiasi gioco: D&D 5e (schede 2014 e 2024) e Pathfinder 2e hanno i loro tiri integrati, e i dadi semplici funzionano ovunque.',
      },
      quickStart: {
        heading: 'Per iniziare',
        steps: [
          'Digita !eyesonly (o apri il Pannello comandi) e fai clic su Verifica. La verifica mostra se questa partita ha i riquadri dei tiri segreti di Roll20.',
          'Seleziona un token e fai clic su Tira per i selezionati: scegli un tipo di tiro, poi il tiro, poi le opzioni.',
          'I giocatori digitano !eyesonly per tirare per i propri personaggi.',
          'Per un tiro di gruppo, apri Gruppo, spunta chi partecipa e fai clic su un tiro.',
          'Fai clic su Rivela in un riquadro quando arriva il momento.',
        ],
      },
      cards: {
        heading: 'Cosa vede il GM',
        points: [
          'Ogni tiro viene inviato come un vero /sr o /ssr, quindi nelle partite che li hanno il GM vede il riquadro segreto di Roll20.',
          'Quando c’è qualcosa che il riquadro di Roll20 non può mostrare (una CD, successo o fallimento, un tiro di gruppo, un tiro salvezza contro morte), segue una breve riga per il GM con l’esito e un pulsante Rivela.',
          'Nelle partite con il client Legacy di Roll20, i tiri segreti non compaiono affatto, quindi GMEyesOnly invia invece il proprio riquadro con il tiro. Finché la verifica non è stata eseguita, invia comunque il proprio riquadro, così non si perde nulla.',
          'Un giocatore che fa un tiro segreto vede «Hai inviato un tiro segreto al GM», come in Roll20. Un tiro super-segreto non mostra nulla al giocatore.',
          'Anche i tiri segreti digitati a mano, o fatti con il Dice Roller di Roll20 o con le Reazioni dei token, vengono registrati.',
        ],
      },
      players: {
        heading: 'Giocatori',
        points: [
          'I giocatori tirano per i personaggi che controllano, da !eyesonly o dal vassoio dei dadi segreto.',
          'I giocatori fanno tiri segreti; i tiri super-segreti sono per il GM, a meno che «I giocatori possono tirare in super-segreto» sia attivo.',
          'I modificatori vengono dalla scheda, quindi i giocatori non devono conoscere i nomi degli attributi.',
        ],
      },
      group: {
        heading: 'Tiri di gruppo',
        points: [
          'La dispensa Gruppo elenca ogni personaggio giocante (controllato da un giocatore, o personaggio giocante secondo la sua scheda) con una casella. Fai clic su un nome per spuntarlo o togliere la spunta; Tutti, Nessuno e Pagina dei giocatori li impostano tutti.',
          'Fai clic su un tiro nella dispensa Gruppo, o su Tiro di gruppo nel menu, per tirare per tutti gli spuntati. Un riquadro di gruppo mostra ogni totale e il successo o il fallimento.',
          'Rivela a ogni giocatore, Rivela a tutti, o rivela una riga alla volta. Con Rivela a ogni giocatore, ogni giocatore vede solo il proprio tiro e il GM riceve un unico riepilogo.',
          'Anche selezionare più token e tirare crea un riquadro di gruppo.',
          'La Percezione passiva e gli altri valori passivi non richiedono dadi.',
        ],
      },
      deathSaves: {
        heading: 'Tiri salvezza contro morte',
        points: [
          'Tiri salvezza contro morte di D&D 5e: 10 o più è un successo, un 1 naturale conta come due fallimenti, un 20 naturale riporta il personaggio in piedi con 1 punto ferita. Tre successi: stabile; tre fallimenti: morto.',
          'Con «Registra i tiri salvezza contro morte» attivo, GMEyesOnly spunta le caselle della scheda, e DeathTracker o HealthColors le contano come al solito. Il giocatore morente può vedere le caselle sulla sua scheda.',
          'Con DeathTracker installato, il GM riceve un pulsante per il tiro salvezza contro morte quando un personaggio giocante inizia a morire, e !eyesonly deathsaves tira per chiunque stia morendo.',
          'Pathfinder 2e: la prova di recupero usa CD 10 + il valore Morente; cambia Morente sulla scheda dopo.',
        ],
      },
      trays: {
        heading: 'Vassoi dei dadi',
        points: [
          'Il vassoio dei dadi super-segreto (solo GM) e il vassoio dei dadi segreto sono disposti come il Dice Roller di Roll20: un clic tira da 1 a 6 dadi di qualsiasi tipo.',
          'Il Dice Roller di Roll20 non ha la scheda Super-Secret; il vassoio dei dadi super-segreto colma questa lacuna.',
          'Il vassoio dei dadi segreto arriva ai giocatori solo quando «I giocatori ricevono il vassoio dei dadi segreto» è attivo.',
          'I pulsanti sotto la griglia aprono il menu dei tiri per il token selezionato.',
        ],
      },
      triggers: {
        heading: 'Inneschi di trappole',
        points: [
          'Seleziona un token (un token nascosto sul livello del GM va bene) ed esegui !eyesonly trigger set save dex --dc 13.',
          'Quando il token di un personaggio giocante si ferma al suo interno, GMEyesOnly tira in super-segreto per lui e sussurra il risultato al GM.',
          '--once each: ogni personaggio tira una volta; --once first: solo il primo personaggio; --once always: ogni volta che un token entra.',
          '--radius 2 usa un cerchio di 2 quadretti della griglia attorno all’innesco invece della sua dimensione.',
          'Anche gli spostamenti fatti con TokenMod vengono rilevati.',
        ],
      },
      systems: {
        heading: 'Sistemi di gioco',
        points: [
          'D&D 5e, schede 2014 e 2024: tiri salvezza, prove di caratteristica, tutte le 18 abilità, Percezione, Indagare e Intuizione passive, tiri salvezza contro morte, iniziativa e concentrazione, con vantaggio e svantaggio.',
          'Pathfinder 2e (scheda di Roll20): tiri salvezza, Percezione, abilità e tutte le Conoscenze, prove secche e prove di recupero, con quattro gradi di successo.',
          'Generico: d20 + modificatore, d100 sotto un bersaglio, 2d6, 3d6 e X su 6, per qualsiasi gioco senza una scheda supportata.',
          'Automatico sceglie in base alla scheda di ogni personaggio; l’impostazione Sistema di gioco ne fissa uno per tutta la partita.',
        ],
      },
      handouts: {
        heading: 'Dispense',
        colName: 'Dispensa',
        colDesc: 'A cosa serve',
        party: 'Solo GM: caselle per i tiri di gruppo, e i pulsanti dei tiri di gruppo.',
        superTray: 'Solo GM: griglia di dadi per i tiri super-segreti.',
        tray: 'Griglia di dadi per i tiri segreti; nei diari dei giocatori quando il GM lo permette.',
        log: 'Solo GM: i tiri segreti più recenti, con pulsanti Rivela.',
        deck: 'Solo GM: pulsanti per ogni comando.',
      },
      mods: {
        heading: 'Con altre Mod',
        points: [
          'DeathTracker: pulsanti per i tiri salvezza contro morte di chi sta morendo, e i tiri salvezza contro morte sulla scheda vengono contati subito.',
          'HealthColors: i tiri salvezza contro morte scritti sulla scheda vengono contati come al solito.',
          'TokenMod: i token di innesco vedono gli spostamenti fatti con TokenMod.',
          'Altre Mod possono tirare in segreto tramite GMEyesOnly.roll() e ricevere ogni tiro con GMEyesOnly.onRoll(); vedi il README.',
        ],
      },
      commands: {
        heading: 'Comandi',
        intro:
          'Ogni comando inizia con !eyesonly. Opzioni: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        intro: 'Cambia le impostazioni con !eyesonly set, o dal pulsante Impostazioni.',
        colKey: 'Chiave',
        colName: 'Impostazione',
        colDesc: 'Cosa fa',
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          'Non compare nessun riquadro segreto di Roll20: la partita potrebbe usare il client Legacy. Esegui la verifica (!eyesonly check); GMEyesOnly invierà allora i propri riquadri.',
          'Un modificatore mostra +0: la scheda non ha quel valore. Il riquadro dice «Non trovato sulla scheda».',
          'Le schede di D&D 2024 richiedono la sandbox che supporta getSheetItem (server API v1.5 o Experimental).',
          'Roll20 potrebbe comunque riprodurre il suono della chat quando arriva un tiro super-segreto.',
        ],
      },
      languages: {
        heading: 'Lingue',
        body: 'Scegli la lingua con !eyesonly set language <code>.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome nativo',
        switch: 'Fai clic su un codice per passare a quella lingua.',
      },
      credits: {
        heading: 'Riconoscimenti',
        maintainer: 'Scritto da',
        thanks: 'Grazie a Hellion per l’idea.',
      },
    },
  };

  const TRANSLATION$9 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'シークレット・ロール',
      secretRoll: 'シークレット・ロール',
      superSecretRoll: 'スーパーシークレット・ロール',
      revealed: 'シークレット・ロール公開',
      group: 'グループ・ロール：{roll}',
      groupRevealed: 'グループ・ロール公開：{roll}',
      check: 'シークレット・ロールの確認',
      deathSave: '死亡セーヴ',
      trigger: 'トリガー',
      triggers: 'トリガー',
      settings: 'GMEyesOnly 設定',
      status: 'GMEyesOnly ステータス',
      help: 'GMEyesOnly コマンド',
      party: 'パーティ',
      log: 'シークレット・ロール記録',
      trays: 'ダイス・トレイ',
      journal: 'ハンドアウト',
    },
    welcome: {
      body: '**GMEyesOnly {version}** の準備ができました。メニューを開いてシークレット・ロールを行うか、確認を実行して、このゲームで Roll20 自身のシークレット・ロール・カードが表示されるか調べてください。',
    },
    ready: {
      body: '**GMEyesOnly {version}** の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    menu: {
      rolls: 'シークレット・ロール',
      tools: 'ツール',
      pickCharacter: '誰がロールしますか？',
      noCharacters:
        '操作できるキャラクターがいません。自分が操作するトークンを選択するか、GM に頼んでください。',
      rollingFor: '**{who}** のロール。',
      optionsFor: '**{who}** の **{roll}**。',
      theParty: 'パーティ',
      pack: 'ロールの出典：{pack}',
    },
    groups: {
      save: 'セーヴィング・スロー',
      ability: '能力値判定',
      skill: '技能',
      passive: '受動',
      other: '死亡セーヴその他',
      check: 'ダイス',
      flat: 'フラット・チェック',
    },
    rollLabels: {
      save: '{name}セーヴ',
      ability: '{name}判定',
      lore: '伝承：{name}',
    },
    rollNames: {
      str: '筋力',
      dex: '敏捷力',
      con: '耐久力',
      int: '知力',
      wis: '判断力',
      cha: '魅力',
      acrobatics: '軽業',
      animal_handling: '動物使い',
      arcana: '魔法学',
      athletics: '運動',
      deception: 'ペテン',
      history: '歴史',
      insight: '看破',
      intimidation: '威圧',
      investigation: '捜査',
      medicine: '医術',
      nature: '自然',
      perception: '知覚',
      performance: '芸能',
      persuasion: '説得',
      religion: '宗教',
      sleight_of_hand: '手先の早業',
      stealth: '隠密',
      survival: '生存',
      crafting: '製作',
      diplomacy: '交渉',
      occultism: '神秘学',
      society: '社会',
      thievery: '盗賊術',
      fortitude: '頑健',
      reflex: '反応',
      will: '意志',
      passive_perception: '受動知覚',
      passive_investigation: '受動捜査',
      passive_insight: '受動看破',
      death: '死亡セーヴ',
      initiative: 'イニシアチブ',
      concentration: '精神集中',
      flat_concealed: 'フラット・チェック（視認困難、難易度5）',
      flat_hidden: 'フラット・チェック（隠れ状態、難易度11）',
      flat_persistent: 'フラット・チェック（持続ダメージ、難易度15）',
      flat_custom: 'フラット・チェック',
      recovery: '回復判定',
      check_d20: 'd20 + 修正値',
      check_d100: 'd100 で目標値以下',
      check_2d6: '2d6 + 修正値',
      check_3d6: '3d6 で目標値以下',
      check_xin6: '6 分の X',
    },
    rollModes: {
      normal: '通常',
      adv: '有利',
      dis: '不利',
    },
    modes: {
      sr: 'シークレット',
      ssr: 'スーパーシークレット',
      ssrShort: 'スーパー',
    },
    outcomes: {
      critSuccess: 'クリティカル成功',
      success: '成功',
      failure: '失敗',
      critFailure: 'クリティカル失敗',
      revive: '出目 20：意識を取り戻す',
      twoFailures: '出目 1：失敗 2 回',
    },
    flags: {
      nat20: '出目 20',
      nat1: '出目 1',
    },
    card: {
      character: 'キャラクター',
      roll: 'ロール',
      dice: 'ダイス',
      modifier: '修正値',
      total: '合計',
      dc: '難易度',
      dcValue: '難易度{dc}',
      passive: '受動',
      noDice: 'ダイスなし：シートの値',
      noResult: 'Roll20 から結果が返ってきませんでした。もう一度試すか、ダイスを確認してください。',
      notOnSheet: 'シートに見つかりません：+0 でロールしました。',
      supportUnknown:
        'このゲームでは Roll20 自身のシークレット・カードが表示されない可能性があるため、このカードを出しています。',
      revealedTo: '{count} 人のプレイヤーに公開しました。',
      revealedNobody: 'このキャラクターを操作するプレイヤーがいないため、GM だけが見ました。',
    },
    player: {
      sent: 'GM にシークレット・ロールを送りました',
    },
    group: {
      passes: '{total} 人中 {passes} 人が成功。',
      skipped: 'このロールがないキャラクター：{names}',
      revealedTo: '次のキャラクターのプレイヤーに公開しました：{names}',
      revealedNobody: '操作するプレイヤーがいないキャラクター：{names}',
    },
    death: {
      prompt: '**{name}** は死にかけています。',
      count: '死亡セーヴ：成功 **{s}** 回、失敗 **{f}** 回。',
      stable: '**{name}** は容態安定しました。',
      dead: '**{name}** は死亡しました。',
      revive: '**{name}** は出目 20 を出し、ヒット・ポイントを 1 回復しました。',
      written: 'シートに記録しました。',
      notWritten: 'シートには記録していません（設定「死亡セーヴを記録」）。',
      nobody: '死にかけている者はいません。トークンを選択すると、その死亡セーヴをロールできます。',
      recovered: '**{name}** はもう瀕死ではありません（瀕死 {from} → 0）。',
      dyingNow: '**{name}**：瀕死 {from} → {to}。',
      recoveryManual: 'シートの瀕死の値を変更してください。',
    },
    check: {
      intro:
        '下のボタンをクリックしてください。**あなた自身のブラウザから** 小さなシークレット・ロールを送り、このゲームに Roll20 のシークレット・ロールがあるかを調べます。',
      legacyHint:
        'Roll20 が **Unrecognized command** と表示した場合、このゲームはLegacy クライアントです：**Legacy クライアント** をクリックしてください。以後 GMEyesOnly は常に独自のカードを送ります。',
      works:
        'このゲームではシークレット・ロールが使えます。今後 GMEyesOnly はカードを Roll20 に任せ、追加すべきものがあるときだけ難易度、結果、公開を加えます。',
      learned:
        'このゲームで入力されたシークレット・ロールが GMEyesOnly に届いたので、ここでは Roll20 自身のシークレット・カードが表示されます。GMEyesOnly は同じ内容の繰り返しをやめます。',
      recorded: 'シークレット・ロール対応：**{status}**。',
      status: 'シークレット・ロール対応：**{status}**。',
    },
    support: {
      unknown: 'まだ確認していません',
      yes: 'Roll20 がシークレット・カードを表示',
      no: 'Legacy クライアント：GMEyesOnly が独自のカードを表示',
      since: '{status}（{date} から）',
    },
    party: {
      title: 'パーティ',
      intro:
        'グループ・ロールに参加する人にチェックを入れ、下のロールを選んでください。各ロールで難易度を尋ねます（なしなら空欄）。',
      none: 'プレイヤー・キャラクターはまだいません：プレイヤーが操作するか、シートがプレイヤー・キャラクターのシートであれば、キャラクターに数えられます。',
      mode: 'グループ・ロールの方式',
      packNote: 'ロールの出典：{pack}',
      open: 'パーティ一覧とグループ・ロールのボタンはハンドアウトにあります：',
    },
    tray: {
      title: 'シークレット・ダイス・トレイ',
      superTitle: 'スーパーシークレット・ダイス・トレイ',
      intro:
        'クリックでシークレット・ロール：GM には結果が見え、あなたには「GM にシークレット・ロールを送りました」と表示されます。',
      superIntro:
        'スーパーシークレット・ロール：ロールしたことは GM 以外誰にも分かりません。Roll20 自身のダイス・ローラーにはスーパーシークレットのタブがありません。',
      advantage: '有利',
      disadvantage: '不利',
      modifier: '+ 修正値',
      custom: 'その他のダイス…',
      forSelected: '選択中のトークンでロール',
      shared: 'プレイヤーはシークレット・ダイス・トレイを見られます。',
      notShared:
        'トレイは GM だけが見られます。シークレットのトレイを共有するには「プレイヤーにシークレット・ダイス・トレイを渡す」をオンにしてください。',
    },
    log: {
      title: 'シークレット・ロール記録',
      subtitle: '新しい順、最大 {count} 件',
      empty: 'シークレット・ロールはまだありません。',
      time: '時刻（UTC）',
      who: '誰',
      roll: 'ロール',
      total: '合計',
      dc: '難易度',
      outcome: '結果',
      revealed: '公開',
      yes: 'はい',
    },
    trigger: {
      set: 'トリガーを {count} 個設定しました。',
      cleared: 'トリガーを {count} 個削除しました。',
      reset: 'トリガー {count} 個が再び有効になりました。',
      none: 'トリガーはまだありません。',
      howTo:
        'トークンを選択し（GM レイヤーの隠れたトークンが便利です）、次を実行：!eyesonly trigger set save dex --dc 13',
      fired: 'トリガー：**{area}**',
      noRoll:
        '**{name}** がトリガーを作動させましたが、そのシートにはロール「{roll}」がありません。',
      unnamed: '名前のないトリガー',
      spent: '使用済み',
      once_each: 'キャラクターごとに 1 回',
      once_first: '最初のキャラクターのみ',
      once_always: '毎回',
      firedCount: '{count} 回ロール',
    },
    status: {
      version: 'バージョン',
      support: 'シークレット・ロール対応',
      pack: 'システム',
      partyPack: 'パーティ・ロールの出典',
      triggers: 'トリガー',
      mods: '見つかった他の Mod',
      noMods: 'なし',
    },
    journal: {
      rebuilt:
        'ヘルプ、コマンドデッキ、パーティ、記録、ダイス・トレイのハンドアウトを作り直しました。',
    },
    values: {
      on: 'オン',
      off: 'オフ',
    },
    prompts: {
      dc: '難易度（なしなら空欄）',
      modifier: '追加の修正値',
      dice: 'ダイス（例：2d6+1）',
    },
    buttons: {
      menu: 'メニュー',
      rollSelected: '選択トークンでロール',
      groupRoll: 'グループ・ロール',
      party: 'パーティ',
      deathSaves: '死亡セーヴ',
      deathSave: 'シークレット死亡セーヴ',
      deathSaveSuper: 'スーパーシークレット',
      dice: 'ダイス',
      diceSecret: 'シークレット・ダイス',
      diceSuper: 'スーパーシークレット・ダイス',
      trays: 'ダイス・トレイ',
      log: '記録',
      triggers: 'トリガー',
      triggerReset: 'トリガーを全てリセット',
      settings: '設定',
      help: 'ヘルプ',
      status: 'ステータス',
      check: '確認',
      checkNow: 'シークレット・ロールを確認',
      legacy: 'Legacy クライアント',
      works: 'うまくいきました',
      reveal: '公開',
      revealShort: '公開',
      revealAll: '全員に公開',
      revealAllPlayers: '各プレイヤーに公開',
      reroll: '振り直し',
      extraMod: '+ 修正値',
      back: '戻る',
      all: '全員',
      none: 'なし',
      playersPage: 'プレイヤーのページ',
      clearLog: '記録を消去',
      reset: 'リセット',
      remove: '削除',
      hideReady: '読み込み時に隠す',
    },
    errors: {
      internal: '問題が発生しました。詳細は API コンソールにあります。',
      gmOnly: 'それができるのは GM だけです。',
      noTarget: '誰がロールしますか？',
      noTargetHint: '自分が操作するトークンを選択するか、!eyesonly でメニューを開いてください。',
      rollUsage: 'ロールを指定してください：種類とロール。',
      unknownRoll: '不明なロール：{roll}',
      unknownRollHint: '!eyesonly でメニューを開くと、このシートのロールが見られます。',
      unknownGroup: '不明なロールの種類：{group}',
      badDice: 'そのダイスはロールできません：{dice}',
      badDiceHint: '1d20+3、2d20kh1、4d6、3dF のようなダイスを使ってください。',
      badSetting: '{key} を「{value}」に設定できません。',
      badSettingHint: '!eyesonly set で設定を開いてください。',
      badSupport: '使い方：!eyesonly support yes、no、unknown のいずれか。',
      rollGone: 'そのロールはもう保存されていません。',
      cannotReroll: 'そのロールは振り直せません。',
      nobodyRolled: 'そのロールを行えるキャラクターがいませんでした。',
      nobodyRolledHint:
        'パーティのハンドアウトでメンバーにチェックを入れてください（!eyesonly party）。',
      noDeathSave: '{name} のシートには死亡セーヴがありません。',
      triggerUsage: 'トリガーのトークンを選択し、ロールを指定してください。',
      unknownCommand: '不明なコマンド：{command}',
      groupDeath: '死亡セーヴは死にかけている者がロールします：死亡セーヴを使ってください。',
    },
    settings: {
      language: {
        label: '言語',
        desc: 'メニュー、カード、ハンドアウトの言語。',
      },
      pack: {
        label: 'ゲーム・システム',
        desc: 'メニューに出すロール。自動では各キャラクターのシートで選びます。',
        options: {
          auto: '自動（シートで判断）',
          generic: '汎用ダイス',
          dnd5e: 'D&D 5e（2014 と 2024）',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: '既定のロール',
        desc: '指定のないロールをシークレットにするかスーパーシークレットにするか。',
        options: { sr: 'シークレット', ssr: 'スーパーシークレット' },
      },
      playerSuperSecret: {
        label: 'プレイヤーもスーパーシークレット可',
        desc: 'オフ：プレイヤーはシークレット・ロールのみ。ロールしたことを知っているプレイヤーがいると、スーパーシークレットの意味がなくなるためです。',
      },
      askDc: {
        label: '難易度を尋ねる',
        desc: '全てのロール、グループ・ロールのみ、または尋ねない。尋ねられるのは GM だけです。',
        options: { always: '全てのロール', group: 'グループ・ロール', never: '尋ねない' },
      },
      askOptions: {
        label: 'オプション画面を表示',
        desc: '各ロールの前に有利、追加の修正値、シークレットかスーパーシークレットかを選びます。オフ：すぐにロール。',
      },
      revealEvery: {
        label: '全てのロールに公開ボタン',
        desc: '難易度がないときも公開付きの GM 用の行を加えます（Roll20 が独自のカードを表示するゲーム向け）。',
      },
      revealTo: {
        label: '公開先',
        desc: 'ロールした人とキャラクターのプレイヤー、または全員。',
        options: { roller: 'ロールした人', all: '全員' },
      },
      showDcOnReveal: {
        label: '公開時に難易度を表示',
        desc: 'ロールを公開するときに難易度と結果を含めます。',
      },
      groupRoll20Cards: {
        label: 'グループ・ロールで Roll20 のカードを表示',
        desc: 'オフ：グループ・ロールはキャラクターごとの Roll20 カードの代わりに、グループ・カードを 1 枚送ります。',
      },
      playerTray: {
        label: 'プレイヤーにシークレット・ダイス・トレイを渡す',
        desc: '全プレイヤーのジャーナルにシークレット・ダイス・トレイのハンドアウトを置きます。',
      },
      logSize: {
        label: '記録の件数',
        desc: 'シークレット・ロール記録に表示するロールの数。',
      },
      deathSaveRecord: {
        label: '死亡セーヴを記録',
        desc: 'D&D 5e：シートの死亡セーヴ欄にチェックを入れ、DeathTracker や HealthColors が数えられるようにします。死にかけているプレイヤーにはその欄が見えます。',
        options: { sheet: 'シートに記録', off: 'カードのみ' },
      },
      deathSavePrompt: {
        label: 'PC が瀕死になったら知らせる',
        desc: 'DeathTracker 使用時：プレイヤー・キャラクターが死にかけ始めたら、死亡セーヴのボタンを GM にささやきます。',
      },
      deathSaveTurn: {
        label: '手番の開始時に知らせる',
        desc: 'DeathTracker 使用時：死にかけているキャラクターの手番が来たら、死亡セーヴのボタンを GM にささやきます。',
      },
      triggerOnce: {
        label: 'トリガーのロール',
        desc: '新しいトリガーの既定値。',
        options: {
          each: 'キャラクターごとに 1 回',
          first: '最初のキャラクターのみ',
          always: '毎回',
        },
      },
      showReadyMessage: {
        label: '読み込み時に準備完了メッセージを表示',
        desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
      },
    },
    help: {
      menu: 'メニューを開きます。',
      roll: '選択中のトークンまたは自分のキャラクターでロールします。例：「roll skill stealth --dc 15 --ssr」。',
      ids: '選択中のものの代わりに、これらのトークンやキャラクターでロールします。',
      dice: '普通のダイスをシークレットでロールします。例：「dice 2d6+1 --ssr」。',
      group:
        'GM：チェックの入った全パーティ・メンバーでロール。成否付きのグループ・カード 1 枚になります。',
      party: 'GM：パーティのハンドアウトを開き、グループ・ロールに参加する人にチェックを入れます。',
      deathsaves:
        'GM：死にかけている全員（DeathTracker）または選択中のトークンのシークレット死亡セーヴ。',
      reveal: 'GM：シークレット・ロールをロールした人に、または「all」で全員に公開します。',
      reroll: 'GM：同じ選択でもう一度ロールします。',
      log: 'GM：シークレット・ロール記録のハンドアウトを開きます（「clear」で空にします）。',
      tray: 'GM：シークレットとスーパーシークレットのダイス・トレイのハンドアウトを作ります。',
      triggerSet: 'GM：選択中のトークンを罠のトリガーにします。',
      trigger: 'GM：トリガーの削除、一覧、リセット。',
      check: 'GM：このゲームで Roll20 自身のシークレット・カードが表示されるか確認します。',
      set: 'GM：設定を表示または変更します。',
      status: 'GM：バージョン、シークレット・ロール対応、見つかった他の Mod。',
      journal: 'GM：ハンドアウトを作り直します。',
      help: 'この一覧を表示します。',
    },
    deck: {
      subtitle: 'コマンドデッキ',
      rollsDesc: '選択中のトークン、パーティ、死にかけている者のシークレット・ロール。',
      diceTitle: 'ダイス',
      diceDesc: 'シークレットまたはスーパーシークレットの普通のダイスと、ダイス・トレイ。',
      partyTitle: 'パーティと記録',
      partyDesc: 'グループ・ロールに参加する人と、これまでの全シークレット・ロール。',
      triggersTitle: 'トリガー',
      triggersDesc: '踏んだ者のロールを自動で行う罠のトークン。',
      toolsDesc: '設定、シークレット・ロールの確認、ステータス、ヘルプ。',
      footer: '詳しい説明は「{help}」ハンドアウトにあります。',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: 'どんなゲームでも使えるシークレットとスーパーシークレットのロール',
      footer: '全コマンドのボタンは「{deck}」ハンドアウトにあります。',
      overview: {
        heading: '概要',
        body: 'GMEyesOnly は Roll20 のシークレット・ロール（/sr）とスーパーシークレット・ロール（/ssr）を簡単にします：セーヴ、能力値判定、技能、死亡セーヴのメニューはシートから修正値を読み取り、GM には難易度に対する成否が見え、ロールは後から公開でき、記録が全てを残します。グループ・ロール、ダイス・トレイ、罠のトリガーも含まれます。どんなゲームでも使えます：D&D 5e（2014 と 2024 のシート）と Pathfinder 2e のロールは組み込み済みで、普通のダイスはどこでも使えます。',
      },
      quickStart: {
        heading: 'クイック・スタート',
        steps: [
          '!eyesonly と入力し（またはコマンドデッキを開き）、確認をクリック。このゲームに Roll20 のシークレット・ロール・カードがあるかが分かります。',
          'トークンを選択して選択トークンでロールをクリック：ロールの種類、ロール、オプションの順に選びます。',
          'プレイヤーは !eyesonly と入力して自分のキャラクターでロールします。',
          'パーティでロールするには、パーティを開き、参加する人にチェックを入れてロールをクリック。',
          'その時が来たら、カードの公開をクリック。',
        ],
      },
      cards: {
        heading: 'GM に見えるもの',
        points: [
          '全てのロールは本物の /sr または /ssr として送られるので、それがあるゲームでは GM に Roll20 自身のシークレット・カードが見えます。',
          'Roll20 のカードでは表示できないもの（難易度、成否、グループ・ロール、死亡セーヴ）があるときは、結果と公開ボタン付きの短い GM 用の行が続きます。',
          'Roll20 のLegacy クライアントのゲームではシークレット・ロールが全く表示されないため、代わりに GMEyesOnly がロール付きの独自のカードを送ります。確認を実行するまでも独自のカードを送るので、何も失われません。',
          'シークレット・ロールをしたプレイヤーには、Roll20 と同じく「GM にシークレット・ロールを送りました」と表示されます。スーパーシークレット・ロールではプレイヤーに何も表示されません。',
          '手入力したシークレット・ロールや、Roll20 のダイス・ローラーやトークンのリアクションで行ったものも記録されます。',
        ],
      },
      players: {
        heading: 'プレイヤー',
        points: [
          'プレイヤーは !eyesonly またはシークレット・ダイス・トレイから、自分が操作するキャラクターでロールします。',
          'プレイヤーはシークレット・ロールを行います。スーパーシークレット・ロールは「プレイヤーもスーパーシークレット可」がオンでない限り GM 用です。',
          '修正値はシートから取るので、プレイヤーはアトリビュート名を知らなくても大丈夫です。',
        ],
      },
      group: {
        heading: 'グループ・ロール',
        points: [
          'パーティのハンドアウトには全プレイヤー・キャラクター（プレイヤーが操作するもの、またはシート上でプレイヤー・キャラクターのもの）がチェック欄付きで並びます。名前をクリックするとチェックの付け外しができ、全員、なし、プレイヤーのページで一度に設定できます。',
          'パーティのハンドアウトのロール、またはメニューのグループ・ロールをクリックすると、チェックの入った全員でロールします。グループ・カード 1 枚に各合計と成否が表示されます。',
          '各プレイヤーに公開、全員に公開、または 1 行ずつ公開できます。各プレイヤーに公開では、各プレイヤーは自分のロールだけを見て、GM はまとめを 1 つ受け取ります。',
          '複数のトークンを選択してロールしても、グループ・カードになります。',
          '受動知覚などの受動の値にはダイスは要りません。',
        ],
      },
      deathSaves: {
        heading: '死亡セーヴ',
        points: [
          'D&D 5e の死亡セーヴ：10 以上で成功、出目 1 は失敗 2 回、出目 20 ならヒット・ポイント 1 で復帰。成功 3 回で容態安定、失敗 3 回で死亡。',
          '「死亡セーヴを記録」がオンなら、GMEyesOnly がシートの欄にチェックを入れ、DeathTracker や HealthColors がいつも通り数えます。死にかけているプレイヤーには自分のシートの欄が見えます。',
          'DeathTracker が入っていれば、プレイヤー・キャラクターが死にかけ始めたときに GM に死亡セーヴのボタンが届き、!eyesonly deathsaves で死にかけている全員がロールします。',
          'Pathfinder 2e：回復判定の難易度は 10 + 瀕死の値です。その後シートの瀕死を変更してください。',
        ],
      },
      trays: {
        heading: 'ダイス・トレイ',
        points: [
          'スーパーシークレット・ダイス・トレイ（GM のみ）とシークレット・ダイス・トレイは Roll20 のダイス・ローラーと同じ配置で、1 クリックで任意のダイスを 1～6 個ロールします。',
          'Roll20 のダイス・ローラーにはスーパーシークレットのタブがありません。スーパーシークレット・ダイス・トレイがその穴を埋めます。',
          'シークレット・ダイス・トレイがプレイヤーに届くのは「プレイヤーにシークレット・ダイス・トレイを渡す」がオンのときだけです。',
          'グリッドの下のボタンは、選択中のトークンのロール・メニューを開きます。',
        ],
      },
      triggers: {
        heading: '罠のトリガー',
        points: [
          'トークンを選択し（GM レイヤーの隠れたトークンが便利です）、!eyesonly trigger set save dex --dc 13 を実行します。',
          'プレイヤー・キャラクターのトークンがその中で止まると、GMEyesOnly がスーパーシークレットでロールし、結果を GM にささやきます。',
          '--once each：各キャラクターが 1 回ロール。--once first：最初のキャラクターのみ。--once always：トークンが入るたび。',
          '--radius 2 ではトリガー自身の大きさの代わりに、トリガーの周囲 2 マスの円を使います。',
          'TokenMod による移動も検知します。',
        ],
      },
      systems: {
        heading: 'ゲーム・システム',
        points: [
          'D&D 5e（2014 と 2024 のシート）：セーヴ、能力値判定、18 の全技能、受動知覚・受動捜査・受動看破、死亡セーヴ、イニシアチブ、精神集中。有利・不利にも対応。',
          'Pathfinder 2e（Roll20 のシート）：セーヴ、知覚、技能と全ての伝承、フラット・チェック、回復判定。4 段階の成功度に対応。',
          '汎用：d20 + 修正値、d100 で目標値以下、2d6、3d6、6 分の X。シート対応のないどんなゲームにも。',
          '自動では各キャラクターのシートで選びます。ゲーム・システムの設定でゲーム全体を 1 つに固定できます。',
        ],
      },
      handouts: {
        heading: 'ハンドアウト',
        colName: 'ハンドアウト',
        colDesc: '用途',
        party: 'GM のみ：グループ・ロールのチェック欄と、グループ・ロールのボタン。',
        superTray: 'GM のみ：スーパーシークレット・ロール用のダイス・グリッド。',
        tray: 'シークレット・ロール用のダイス・グリッド。GM が許可すればプレイヤーのジャーナルにも。',
        log: 'GM のみ：最新のシークレット・ロールと公開ボタン。',
        deck: 'GM のみ：全コマンドのボタン。',
      },
      mods: {
        heading: '他の Mod との連携',
        points: [
          'DeathTracker：死にかけている者への死亡セーヴのボタン。シートの死亡セーヴもすぐに数えられます。',
          'HealthColors：シートに記録された死亡セーヴがいつも通り数えられます。',
          'TokenMod：トリガーのトークンは TokenMod による移動も検知します。',
          '他の Mod は GMEyesOnly.roll() でシークレット・ロールを行い、GMEyesOnly.onRoll() で全てのロールを受け取れます。README を参照してください。',
        ],
      },
      commands: {
        heading: 'コマンド',
        intro:
          '全てのコマンドは !eyesonly で始まります。フラグ：--dc N、--adv、--dis、--mod N、--sr、--ssr、--ids <token,token>。',
        colCommand: 'コマンド',
        colDesc: '内容',
      },
      settings: {
        heading: '設定',
        intro: '!eyesonly set または設定ボタンから設定を変更します。',
        colKey: 'キー',
        colName: '設定',
        colDesc: '内容',
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          'Roll20 のシークレット・カードが表示されない：ゲームがLegacy クライアントかもしれません。確認（!eyesonly check）を実行すると、GMEyesOnly が独自のカードを送ります。',
          '修正値が +0 になる：シートにその値がありません。カードに「シートに見つかりません」と表示されます。',
          'D&D 2024 のシートには getSheetItem に対応したサンドボックス（API サーバー v1.5 または Experimental）が必要です。',
          'スーパーシークレット・ロールが届いたとき、Roll20 がチャットの効果音を鳴らすことがあります。',
        ],
      },
      languages: {
        heading: '言語',
        body: '!eyesonly set language <code> で言語を選びます。',
        colCode: 'コード',
        colName: '言語',
        colNative: 'その言語での名称',
        switch: 'コードをクリックするとその言語に切り替わります。',
      },
      credits: {
        heading: 'クレジット',
        maintainer: '作者',
        thanks: 'アイデアをくれた Hellion に感謝します。',
      },
    },
  };

  const TRANSLATION$8 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: '비밀 굴림',
      secretRoll: '비밀 굴림',
      superSecretRoll: '초비밀 굴림',
      revealed: '비밀 굴림 공개',
      group: '단체 굴림: {roll}',
      groupRevealed: '단체 굴림 공개: {roll}',
      check: '비밀 굴림 확인',
      deathSave: '죽음 내성 굴림',
      trigger: '트리거',
      triggers: '트리거',
      settings: 'GMEyesOnly 설정',
      status: 'GMEyesOnly 상태',
      help: 'GMEyesOnly 명령어',
      party: '파티',
      log: '비밀 굴림 기록',
      trays: '주사위 트레이',
      journal: '핸드아웃',
    },
    welcome: {
      body: '**GMEyesOnly {version}** 준비 완료. 메뉴를 열어 비밀 굴림을 하거나, 확인을 실행해 이 게임에서 Roll20 자체 비밀 굴림 카드가 보이는지 알아보세요.',
    },
    ready: {
      body: '**GMEyesOnly {version}** 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    menu: {
      rolls: '비밀 굴림',
      tools: '도구',
      pickCharacter: '누가 굴리나요?',
      noCharacters:
        '조종하는 캐릭터가 없습니다. 내가 조종하는 토큰을 선택하거나 GM에게 요청하세요.',
      rollingFor: '**{who}**의 굴림.',
      optionsFor: '**{who}**의 **{roll}**.',
      theParty: '파티',
      pack: '굴림 출처: {pack}',
    },
    groups: {
      save: '내성 굴림',
      ability: '능력 판정',
      skill: '기술',
      passive: '상시',
      other: '죽음 내성 굴림 및 기타',
      check: '주사위',
      flat: '단순 판정',
    },
    rollLabels: {
      save: '{name} 내성 굴림',
      ability: '{name} 판정',
      lore: '학식: {name}',
    },
    rollNames: {
      str: '근력',
      dex: '민첩',
      con: '건강',
      int: '지능',
      wis: '지혜',
      cha: '매력',
      acrobatics: '곡예',
      animal_handling: '동물 조련',
      arcana: '비전학',
      athletics: '운동',
      deception: '기만',
      history: '역사',
      insight: '통찰',
      intimidation: '위협',
      investigation: '수사',
      medicine: '의학',
      nature: '자연',
      perception: '감지',
      performance: '공연',
      persuasion: '설득',
      religion: '종교',
      sleight_of_hand: '손재주',
      stealth: '은신',
      survival: '생존',
      crafting: '제작',
      diplomacy: '외교',
      occultism: '신비학',
      society: '사회',
      thievery: '도둑질',
      fortitude: '인내',
      reflex: '반사',
      will: '의지',
      passive_perception: '상시 감지',
      passive_investigation: '상시 수사',
      passive_insight: '상시 통찰',
      death: '죽음 내성 굴림',
      initiative: '우선권',
      concentration: '집중',
      flat_concealed: '단순 판정 (은폐, DC 5)',
      flat_hidden: '단순 판정 (숨음, DC 11)',
      flat_persistent: '단순 판정 (지속 피해, DC 15)',
      flat_custom: '단순 판정',
      recovery: '회복 판정',
      check_d20: 'd20 + 수정치',
      check_d100: 'd100 목표값 이하',
      check_2d6: '2d6 + 수정치',
      check_3d6: '3d6 목표값 이하',
      check_xin6: '6 중 X',
    },
    rollModes: {
      normal: '보통',
      adv: '이점',
      dis: '불리점',
    },
    modes: {
      sr: '비밀',
      ssr: '초비밀',
      ssrShort: '초비밀',
    },
    outcomes: {
      critSuccess: '대성공',
      success: '성공',
      failure: '실패',
      critFailure: '대실패',
      revive: '내추럴 20: 다시 일어섬',
      twoFailures: '내추럴 1: 실패 2회',
    },
    flags: {
      nat20: '내추럴 20',
      nat1: '내추럴 1',
    },
    card: {
      character: '캐릭터',
      roll: '굴림',
      dice: '주사위',
      modifier: '수정치',
      total: '합계',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: '상시',
      noDice: '주사위 없음: 시트의 값',
      noResult: 'Roll20이 결과를 돌려주지 않았습니다. 다시 시도하거나 주사위를 확인하세요.',
      notOnSheet: '시트에서 찾지 못함: +0으로 굴렸습니다.',
      supportUnknown:
        '이 게임에서는 Roll20 자체 비밀 카드가 보이지 않을 수 있어 이 카드를 표시합니다.',
      revealedTo: '플레이어 {count}명에게 공개했습니다.',
      revealedNobody: '이 캐릭터를 조종하는 플레이어가 없어 GM만 보았습니다.',
    },
    player: {
      sent: 'GM에게 비밀 굴림을 보냈습니다',
    },
    group: {
      passes: '{total}명 중 {passes}명 성공.',
      skipped: '이 굴림이 없는 캐릭터: {names}',
      revealedTo: '다음 캐릭터의 플레이어에게 공개했습니다: {names}',
      revealedNobody: '조종하는 플레이어가 없는 캐릭터: {names}',
    },
    death: {
      prompt: '**{name}**이(가) 죽어가고 있습니다.',
      count: '죽음 내성 굴림: 성공 **{s}**회, 실패 **{f}**회.',
      stable: '**{name}**이(가) 안정되었습니다.',
      dead: '**{name}**이(가) 사망했습니다.',
      revive: '**{name}**이(가) 내추럴 20을 굴려 히트 포인트 1을 회복합니다.',
      written: '시트에 기록했습니다.',
      notWritten: '시트에 기록하지 않았습니다 (설정 "죽음 내성 굴림 기록").',
      nobody: '죽어가는 캐릭터가 없습니다. 토큰을 선택하면 그 캐릭터의 죽음 내성 굴림을 굴립니다.',
      recovered: '**{name}**은(는) 더 이상 빈사 상태가 아닙니다 (빈사 {from} → 0).',
      dyingNow: '**{name}**: 빈사 {from} → {to}.',
      recoveryManual: '시트의 빈사 값을 바꾸세요.',
    },
    check: {
      intro:
        '아래 버튼을 클릭하세요. **내 브라우저에서** 작은 비밀 굴림을 보내, 이 게임에 Roll20의 비밀 굴림이 있는지 알려 줍니다.',
      legacyHint:
        'Roll20이 **Unrecognized command**라고 하면 이 게임은 Legacy 클라이언트입니다: **Legacy 클라이언트**를 클릭하세요. 그러면 GMEyesOnly가 항상 자체 카드를 보냅니다.',
      works:
        '이 게임에서는 비밀 굴림이 작동합니다. 이제 GMEyesOnly는 카드를 Roll20에 맡기고, 더할 것이 있을 때만 DC, 결과, 공개를 덧붙입니다.',
      learned:
        '이 게임에서 입력한 비밀 굴림이 GMEyesOnly에 도착했으므로 여기서는 Roll20 자체 비밀 카드가 보입니다. GMEyesOnly는 같은 카드를 반복하지 않습니다.',
      recorded: '비밀 굴림 지원: **{status}**.',
      status: '비밀 굴림 지원: **{status}**.',
    },
    support: {
      unknown: '아직 확인하지 않음',
      yes: 'Roll20이 비밀 카드를 보여 줌',
      no: 'Legacy 클라이언트: GMEyesOnly가 자체 카드를 보여 줌',
      since: '{status} ({date}부터)',
    },
    party: {
      title: '파티',
      intro:
        '단체 굴림에 참여할 사람을 체크한 뒤 아래에서 굴림을 고르세요. 굴림마다 DC를 묻습니다 (없으면 비워 두세요).',
      none: '아직 플레이어 캐릭터가 없습니다: 플레이어가 조종하거나 시트가 플레이어 캐릭터 시트인 캐릭터부터 포함됩니다.',
      mode: '단체 굴림 방식',
      packNote: '굴림 출처: {pack}',
      open: '파티 목록과 단체 굴림 버튼은 핸드아웃에 있습니다:',
    },
    tray: {
      title: '비밀 주사위 트레이',
      superTitle: '초비밀 주사위 트레이',
      intro:
        '클릭하면 비밀로 굴립니다: GM은 결과를 보고, 나에게는 "GM에게 비밀 굴림을 보냈습니다"가 보입니다.',
      superIntro:
        '초비밀 굴림: GM 말고는 아무도 굴렸다는 사실조차 모릅니다. Roll20 자체 주사위 굴리기에는 초비밀 탭이 없습니다.',
      advantage: '이점',
      disadvantage: '불리점',
      modifier: '+ 수정치',
      custom: '다른 주사위…',
      forSelected: '선택한 토큰으로 굴리기',
      shared: '플레이어가 비밀 주사위 트레이를 볼 수 있습니다.',
      notShared:
        'GM만 트레이를 봅니다. 비밀 트레이를 공유하려면 "플레이어에게 비밀 주사위 트레이 제공"을 켜세요.',
    },
    log: {
      title: '비밀 굴림 기록',
      subtitle: '최신순, 최대 {count}개',
      empty: '아직 비밀 굴림이 없습니다.',
      time: '시간 (UTC)',
      who: '누가',
      roll: '굴림',
      total: '합계',
      dc: 'DC',
      outcome: '결과',
      revealed: '공개됨',
      yes: '예',
    },
    trigger: {
      set: '트리거 {count}개를 설정했습니다.',
      cleared: '트리거 {count}개를 제거했습니다.',
      reset: '트리거 {count}개가 다시 준비되었습니다.',
      none: '아직 트리거가 없습니다.',
      howTo:
        '토큰을 선택한 뒤 (GM 레이어의 숨긴 토큰이 좋습니다) 다음을 실행하세요: !eyesonly trigger set save dex --dc 13',
      fired: '트리거: **{area}**',
      noRoll: '**{name}**이(가) 트리거를 작동시켰지만, 시트에 "{roll}" 굴림이 없습니다.',
      unnamed: '이름 없는 트리거',
      spent: '사용됨',
      once_each: '캐릭터마다 한 번',
      once_first: '첫 캐릭터만',
      once_always: '매번',
      firedCount: '{count}회 굴림',
    },
    status: {
      version: '버전',
      support: '비밀 굴림 지원',
      pack: '시스템',
      partyPack: '파티 굴림 출처',
      triggers: '트리거',
      mods: '찾은 다른 Mod',
      noMods: '없음',
    },
    journal: {
      rebuilt: '도움말, 명령 덱, 파티, 기록, 주사위 트레이 핸드아웃을 다시 만들었습니다.',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
    },
    prompts: {
      dc: 'DC (없으면 비워 두기)',
      modifier: '추가 수정치',
      dice: '주사위 (예: 2d6+1)',
    },
    buttons: {
      menu: '메뉴',
      rollSelected: '선택한 토큰 굴리기',
      groupRoll: '단체 굴림',
      party: '파티',
      deathSaves: '죽음 내성 굴림',
      deathSave: '비밀 죽음 내성 굴림',
      deathSaveSuper: '초비밀',
      dice: '주사위',
      diceSecret: '비밀 주사위',
      diceSuper: '초비밀 주사위',
      trays: '주사위 트레이',
      log: '기록',
      triggers: '트리거',
      triggerReset: '트리거 모두 초기화',
      settings: '설정',
      help: '도움말',
      status: '상태',
      check: '확인',
      checkNow: '비밀 굴림 확인',
      legacy: 'Legacy 클라이언트',
      works: '작동했습니다',
      reveal: '공개',
      revealShort: '공개',
      revealAll: '모두에게 공개',
      revealAllPlayers: '각 플레이어에게 공개',
      reroll: '다시 굴리기',
      extraMod: '+ 수정치',
      back: '뒤로',
      all: '모두',
      none: '모두 해제',
      playersPage: '플레이어 페이지',
      clearLog: '기록 지우기',
      reset: '초기화',
      remove: '제거',
      hideReady: '불러올 때 숨기기',
    },
    errors: {
      internal: '문제가 생겼습니다. 자세한 내용은 API 콘솔에 있습니다.',
      gmOnly: 'GM만 할 수 있습니다.',
      noTarget: '누가 굴리나요?',
      noTargetHint: '내가 조종하는 토큰을 선택하거나 !eyesonly로 메뉴를 여세요.',
      rollUsage: '굴림을 지정하세요: 종류와 굴림.',
      unknownRoll: '알 수 없는 굴림: {roll}',
      unknownRollHint: '!eyesonly로 메뉴를 열면 이 시트의 굴림을 볼 수 있습니다.',
      unknownGroup: '알 수 없는 굴림 종류: {group}',
      badDice: '그 주사위는 굴릴 수 없습니다: {dice}',
      badDiceHint: '1d20+3, 2d20kh1, 4d6, 3dF 같은 주사위를 쓰세요.',
      badSetting: '{key}을(를) "{value}"(으)로 설정할 수 없습니다.',
      badSettingHint: '!eyesonly set으로 설정을 여세요.',
      badSupport: '사용법: !eyesonly support yes, no 또는 unknown.',
      rollGone: '그 굴림은 더 이상 보관되어 있지 않습니다.',
      cannotReroll: '그 굴림은 다시 굴릴 수 없습니다.',
      nobodyRolled: '그 굴림을 할 수 있는 캐릭터가 없었습니다.',
      nobodyRolledHint: '파티 핸드아웃에서 파티원을 체크하세요 (!eyesonly party).',
      noDeathSave: '{name}의 시트에는 죽음 내성 굴림이 없습니다.',
      triggerUsage: '트리거 토큰을 선택하고 굴림을 지정하세요.',
      unknownCommand: '알 수 없는 명령어: {command}',
      groupDeath: '죽음 내성 굴림은 죽어가는 캐릭터가 굴립니다: 죽음 내성 굴림을 쓰세요.',
    },
    settings: {
      language: {
        label: '언어',
        desc: '메뉴, 카드, 핸드아웃의 언어.',
      },
      pack: {
        label: '게임 시스템',
        desc: '메뉴에 나오는 굴림. 자동은 각 캐릭터의 시트로 고릅니다.',
        options: {
          auto: '자동 (시트 기준)',
          generic: '일반 주사위',
          dnd5e: 'D&D 5e (2014 및 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: '기본 굴림',
        desc: '따로 지정하지 않은 굴림을 비밀로 할지 초비밀로 할지.',
        options: { sr: '비밀', ssr: '초비밀' },
      },
      playerSuperSecret: {
        label: '플레이어도 초비밀 굴림 가능',
        desc: '꺼짐: 플레이어는 비밀 굴림만 합니다. 굴림이 있었음을 아는 플레이어가 있으면 초비밀의 의미가 없기 때문입니다.',
      },
      askDc: {
        label: 'DC 묻기',
        desc: '모든 굴림, 단체 굴림만, 또는 묻지 않음. GM에게만 묻습니다.',
        options: { always: '모든 굴림', group: '단체 굴림', never: '묻지 않음' },
      },
      askOptions: {
        label: '옵션 단계 보이기',
        desc: '굴리기 전에 이점, 추가 수정치, 비밀 또는 초비밀을 고릅니다. 꺼짐: 바로 굴립니다.',
      },
      revealEvery: {
        label: '모든 굴림에 공개 버튼',
        desc: 'DC가 없어도 공개 버튼이 있는 GM용 줄을 덧붙입니다 (Roll20이 자체 카드를 보여 주는 게임용).',
      },
      revealTo: {
        label: '공개 대상',
        desc: '굴린 사람과 그 캐릭터의 플레이어, 또는 모두.',
        options: { roller: '굴린 사람', all: '모두' },
      },
      showDcOnReveal: {
        label: '공개할 때 DC 보이기',
        desc: '굴림을 공개할 때 DC와 결과를 포함합니다.',
      },
      groupRoll20Cards: {
        label: '단체 굴림에 Roll20 카드 보이기',
        desc: '꺼짐: 단체 굴림은 캐릭터마다 Roll20 카드를 보내는 대신 단체 카드 한 장을 보냅니다.',
      },
      playerTray: {
        label: '플레이어에게 비밀 주사위 트레이 제공',
        desc: '모든 플레이어의 저널에 비밀 주사위 트레이 핸드아웃을 넣습니다.',
      },
      logSize: {
        label: '기록 크기',
        desc: '비밀 굴림 기록에 보여 줄 굴림 수.',
      },
      deathSaveRecord: {
        label: '죽음 내성 굴림 기록',
        desc: 'D&D 5e: 시트의 죽음 내성 굴림 칸에 체크해 DeathTracker나 HealthColors가 셀 수 있게 합니다. 죽어가는 플레이어는 그 칸을 볼 수 있습니다.',
        options: { sheet: '시트에', off: '카드만' },
      },
      deathSavePrompt: {
        label: 'PC가 죽어갈 때 알림',
        desc: 'DeathTracker 사용 시: 플레이어 캐릭터가 죽어가기 시작하면 GM에게 죽음 내성 굴림 버튼을 귓속말로 보냅니다.',
      },
      deathSaveTurn: {
        label: '차례 시작 때 알림',
        desc: 'DeathTracker 사용 시: 죽어가는 캐릭터의 차례가 오면 GM에게 죽음 내성 굴림 버튼을 귓속말로 보냅니다.',
      },
      triggerOnce: {
        label: '트리거 굴림',
        desc: '새 트리거의 기본값.',
        options: { each: '캐릭터마다 한 번', first: '첫 캐릭터만', always: '매번' },
      },
      showReadyMessage: {
        label: '불러올 때 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
    },
    help: {
      menu: '메뉴를 엽니다.',
      roll: '선택한 토큰이나 내 캐릭터로 굴립니다. 예: "roll skill stealth --dc 15 --ssr".',
      ids: '선택한 것 대신 이 토큰이나 캐릭터로 굴립니다.',
      dice: '일반 주사위를 비밀로 굴립니다. 예: "dice 2d6+1 --ssr".',
      group: 'GM: 체크한 모든 파티원으로 굴립니다. 성공/실패가 담긴 단체 카드 한 장.',
      party: 'GM: 파티 핸드아웃을 열어 단체 굴림에 참여할 사람을 체크합니다.',
      deathsaves: 'GM: 죽어가는 모두 (DeathTracker) 또는 선택한 토큰의 비밀 죽음 내성 굴림.',
      reveal: 'GM: 비밀 굴림을 굴린 사람에게, 또는 "all"로 모두에게 공개합니다.',
      reroll: 'GM: 같은 선택으로 다시 굴립니다.',
      log: 'GM: 비밀 굴림 기록 핸드아웃을 엽니다 ("clear"로 비움).',
      tray: 'GM: 비밀 및 초비밀 주사위 트레이 핸드아웃을 만듭니다.',
      triggerSet: 'GM: 선택한 토큰을 함정 트리거로 만듭니다.',
      trigger: 'GM: 트리거 제거, 목록, 초기화.',
      check: 'GM: 이 게임에서 Roll20 자체 비밀 카드가 보이는지 확인합니다.',
      set: 'GM: 설정을 보거나 바꿉니다.',
      status: 'GM: 버전, 비밀 굴림 지원, 찾은 다른 Mod.',
      journal: 'GM: 핸드아웃을 다시 만듭니다.',
      help: '이 목록을 보여 줍니다.',
    },
    deck: {
      subtitle: '명령 덱',
      rollsDesc: '선택한 토큰, 파티, 죽어가는 캐릭터의 비밀 굴림.',
      diceTitle: '주사위',
      diceDesc: '비밀 또는 초비밀 일반 주사위와 주사위 트레이.',
      partyTitle: '파티와 기록',
      partyDesc: '단체 굴림 참여자와 지금까지의 모든 비밀 굴림.',
      triggersTitle: '트리거',
      triggersDesc: '밟은 캐릭터 대신 자동으로 굴려 주는 함정 토큰.',
      toolsDesc: '설정, 비밀 굴림 확인, 상태, 도움말.',
      footer: '자세한 설명은 "{help}" 핸드아웃에 있습니다.',
    },
    handout: {
      versionLabel: '버전',
      subtitle: '어떤 게임에서나 쓰는 비밀 및 초비밀 굴림',
      footer: '모든 명령어 버튼은 "{deck}" 핸드아웃에 있습니다.',
      overview: {
        heading: '개요',
        body: 'GMEyesOnly는 Roll20의 비밀 굴림(/sr)과 초비밀 굴림(/ssr)을 쉽게 만들어 줍니다: 내성 굴림, 능력 판정, 기술, 죽음 내성 굴림 메뉴가 시트에서 수정치를 읽고, GM은 DC에 대한 성공/실패를 보며, 굴림은 나중에 공개할 수 있고, 기록이 모두 남깁니다. 단체 굴림, 주사위 트레이, 함정 트리거도 들어 있습니다. 어떤 게임에서나 작동합니다: D&D 5e (2014 및 2024 시트)와 Pathfinder 2e는 굴림이 내장되어 있고, 일반 주사위는 어디서나 됩니다.',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '!eyesonly를 입력하고 (또는 명령 덱을 열고) 확인을 클릭하세요. 이 게임에 Roll20의 비밀 굴림 카드가 있는지 알려 줍니다.',
          '토큰을 선택하고 선택한 토큰 굴리기를 클릭하세요: 굴림 종류, 굴림, 옵션 순으로 고릅니다.',
          '플레이어는 !eyesonly를 입력해 자기 캐릭터로 굴립니다.',
          '파티 굴림은 파티를 열고 참여자를 체크한 뒤 굴림을 클릭하세요.',
          '때가 되면 카드의 공개를 클릭하세요.',
        ],
      },
      cards: {
        heading: 'GM에게 보이는 것',
        points: [
          '모든 굴림은 진짜 /sr 또는 /ssr로 보내지므로, 이를 지원하는 게임에서는 GM이 Roll20 자체 비밀 카드를 봅니다.',
          'Roll20 카드로 보여 줄 수 없는 것 (DC, 성공/실패, 단체 굴림, 죽음 내성 굴림)이 있으면 결과와 공개 버튼이 있는 짧은 GM용 줄이 뒤따릅니다.',
          'Roll20 Legacy 클라이언트 게임에서는 비밀 굴림이 전혀 보이지 않으므로, GMEyesOnly가 대신 굴림이 담긴 자체 카드를 보냅니다. 확인을 실행하기 전까지도 자체 카드를 보내므로 놓치는 것이 없습니다.',
          '비밀 굴림을 한 플레이어에게는 Roll20처럼 "GM에게 비밀 굴림을 보냈습니다"가 보입니다. 초비밀 굴림은 플레이어에게 아무것도 보이지 않습니다.',
          '직접 입력한 비밀 굴림이나 Roll20 주사위 굴리기, 토큰 반응으로 한 굴림도 기록됩니다.',
        ],
      },
      players: {
        heading: '플레이어',
        points: [
          '플레이어는 !eyesonly나 비밀 주사위 트레이에서 자기가 조종하는 캐릭터로 굴립니다.',
          '플레이어는 비밀 굴림을 합니다. 초비밀 굴림은 "플레이어도 초비밀 굴림 가능"이 켜져 있지 않으면 GM 전용입니다.',
          '수정치는 시트에서 가져오므로 플레이어는 속성 이름을 몰라도 됩니다.',
        ],
      },
      group: {
        heading: '단체 굴림',
        points: [
          '파티 핸드아웃에는 모든 플레이어 캐릭터(플레이어가 조종하거나 시트상 플레이어 캐릭터인 캐릭터)가 체크 칸과 함께 나옵니다. 이름을 클릭해 체크하거나 해제하고, 모두, 모두 해제, 플레이어 페이지로 한꺼번에 설정합니다.',
          '파티 핸드아웃의 굴림이나 메뉴의 단체 굴림을 클릭하면 체크한 모두가 굴립니다. 단체 카드 한 장에 각자의 합계와 성공/실패가 나옵니다.',
          '각 플레이어에게 공개, 모두에게 공개, 또는 한 줄씩 공개할 수 있습니다. 각 플레이어에게 공개를 쓰면 각 플레이어는 자기 굴림만 보고, GM은 요약 하나를 받습니다.',
          '토큰 여러 개를 선택해 굴려도 단체 카드가 됩니다.',
          '상시 감지 등 상시 값은 주사위가 필요 없습니다.',
        ],
      },
      deathSaves: {
        heading: '죽음 내성 굴림',
        points: [
          'D&D 5e 죽음 내성 굴림: 10 이상이면 성공, 내추럴 1은 실패 2회, 내추럴 20이면 히트 포인트 1로 일어납니다. 성공 3회면 안정, 실패 3회면 사망.',
          '"죽음 내성 굴림 기록"이 켜져 있으면 GMEyesOnly가 시트의 칸에 체크하고, DeathTracker나 HealthColors가 평소처럼 셉니다. 죽어가는 플레이어는 자기 시트에서 그 칸을 볼 수 있습니다.',
          'DeathTracker가 설치되어 있으면 플레이어 캐릭터가 죽어가기 시작할 때 GM이 죽음 내성 굴림 버튼을 받고, !eyesonly deathsaves로 죽어가는 모두가 굴립니다.',
          'Pathfinder 2e: 회복 판정은 DC 10 + 빈사 값을 씁니다. 그 뒤 시트의 빈사 값을 바꾸세요.',
        ],
      },
      trays: {
        heading: '주사위 트레이',
        points: [
          '초비밀 주사위 트레이 (GM 전용)와 비밀 주사위 트레이는 Roll20 주사위 굴리기처럼 배치되어 있습니다: 한 번 클릭으로 어떤 주사위든 1~6개를 굴립니다.',
          'Roll20 주사위 굴리기에는 초비밀 탭이 없습니다. 초비밀 주사위 트레이가 그 빈자리를 채웁니다.',
          '비밀 주사위 트레이는 "플레이어에게 비밀 주사위 트레이 제공"이 켜져 있을 때만 플레이어에게 갑니다.',
          '격자 아래 버튼은 선택한 토큰의 굴림 메뉴를 엽니다.',
        ],
      },
      triggers: {
        heading: '함정 트리거',
        points: [
          '토큰을 선택하고 (GM 레이어의 숨긴 토큰이 좋습니다) !eyesonly trigger set save dex --dc 13을 실행하세요.',
          '플레이어 캐릭터의 토큰이 그 안에서 멈추면 GMEyesOnly가 초비밀로 굴리고 결과를 GM에게 귓속말로 보냅니다.',
          '--once each: 캐릭터마다 한 번. --once first: 첫 캐릭터만. --once always: 토큰이 들어올 때마다.',
          '--radius 2는 트리거 자체 크기 대신 트리거 주변 2칸 반경의 원을 씁니다.',
          'TokenMod로 한 이동도 감지합니다.',
        ],
      },
      systems: {
        heading: '게임 시스템',
        points: [
          'D&D 5e, 2014 및 2024 시트: 내성 굴림, 능력 판정, 18개 기술 전부, 상시 감지·수사·통찰, 죽음 내성 굴림, 우선권, 집중. 이점과 불리점 지원.',
          'Pathfinder 2e (Roll20 시트): 내성 굴림, 감지, 기술과 모든 학식, 단순 판정, 회복 판정. 네 단계 성공도 지원.',
          '일반: d20 + 수정치, d100 목표값 이하, 2d6, 3d6, 6 중 X. 시트 지원이 없는 어떤 게임에도.',
          '자동은 각 캐릭터의 시트로 고릅니다. 게임 시스템 설정으로 게임 전체를 하나로 고정할 수 있습니다.',
        ],
      },
      handouts: {
        heading: '핸드아웃',
        colName: '핸드아웃',
        colDesc: '용도',
        party: 'GM 전용: 단체 굴림 체크 칸과 단체 굴림 버튼.',
        superTray: 'GM 전용: 초비밀 굴림용 주사위 격자.',
        tray: '비밀 굴림용 주사위 격자. GM이 허락하면 플레이어 저널에도 들어갑니다.',
        log: 'GM 전용: 최근 비밀 굴림과 공개 버튼.',
        deck: 'GM 전용: 모든 명령어 버튼.',
      },
      mods: {
        heading: '다른 Mod와 함께 쓰기',
        points: [
          'DeathTracker: 죽어가는 캐릭터용 죽음 내성 굴림 버튼. 시트의 죽음 내성 굴림도 바로 셉니다.',
          'HealthColors: 시트에 기록된 죽음 내성 굴림을 평소처럼 셉니다.',
          'TokenMod: 트리거 토큰이 TokenMod로 한 이동도 감지합니다.',
          '다른 Mod는 GMEyesOnly.roll()로 비밀 굴림을 하고 GMEyesOnly.onRoll()로 모든 굴림을 받을 수 있습니다. README를 참고하세요.',
        ],
      },
      commands: {
        heading: '명령어',
        intro:
          '모든 명령어는 !eyesonly로 시작합니다. 플래그: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: '명령어',
        colDesc: '하는 일',
      },
      settings: {
        heading: '설정',
        intro: '!eyesonly set 또는 설정 버튼으로 설정을 바꿉니다.',
        colKey: '키',
        colName: '설정',
        colDesc: '하는 일',
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          'Roll20 비밀 카드가 보이지 않음: 게임이 Legacy 클라이언트일 수 있습니다. 확인 (!eyesonly check)을 실행하면 GMEyesOnly가 자체 카드를 보냅니다.',
          '수정치가 +0으로 나옴: 시트에 그 값이 없습니다. 카드에 "시트에서 찾지 못함"이라고 나옵니다.',
          'D&D 2024 시트에는 getSheetItem을 지원하는 샌드박스 (API 서버 v1.5 또는 Experimental)가 필요합니다.',
          '초비밀 굴림이 도착할 때 Roll20이 채팅 알림음을 낼 수 있습니다.',
        ],
      },
      languages: {
        heading: '언어',
        body: '!eyesonly set language <code>로 언어를 고르세요.',
        colCode: '코드',
        colName: '언어',
        colNative: '해당 언어 표기',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
      },
      credits: {
        heading: '크레디트',
        maintainer: '작성자',
        thanks: '아이디어를 준 Hellion에게 감사드립니다.',
      },
    },
  };

  const TRANSLATION$7 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Tajny rzut',
      secretRoll: 'Tajny rzut',
      superSecretRoll: 'Supertajny rzut',
      revealed: 'Tajny rzut ujawniony',
      group: 'Rzut grupowy: {roll}',
      groupRevealed: 'Rzut grupowy ujawniony: {roll}',
      check: 'Sprawdzenie tajnych rzutów',
      deathSave: 'Rzut przeciw śmierci',
      trigger: 'Wyzwalacz',
      triggers: 'Wyzwalacze',
      settings: 'Ustawienia GMEyesOnly',
      status: 'Stan GMEyesOnly',
      help: 'Polecenia GMEyesOnly',
      party: 'Drużyna',
      log: 'Rejestr tajnych rzutów',
      trays: 'Tacki na kości',
      journal: 'Materiały',
    },
    welcome: {
      body: '**GMEyesOnly {version}** jest gotowy. Otwórz menu, aby wykonywać tajne rzuty, albo uruchom sprawdzenie, aby zobaczyć, czy ta gra pokazuje własne karty tajnych rzutów Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    menu: {
      rolls: 'Tajne rzuty',
      tools: 'Narzędzia',
      pickCharacter: 'Kto rzuca?',
      noCharacters: 'Nie kontrolujesz żadnej postaci. Zaznacz swój żeton albo zapytaj MG.',
      rollingFor: 'Rzut dla: **{who}**.',
      optionsFor: '**{roll}** dla: **{who}**.',
      theParty: 'drużyna',
      pack: 'Rzuty z: {pack}',
    },
    groups: {
      save: 'Rzuty obronne',
      ability: 'Testy cech',
      skill: 'Umiejętności',
      passive: 'Pasywne',
      other: 'Rzut przeciw śmierci i inne',
      check: 'Kości',
      flat: 'Testy płaskie',
    },
    rollLabels: {
      save: 'Rzut obronny: {name}',
      ability: 'Test: {name}',
      lore: 'Wiedza: {name}',
    },
    rollNames: {
      str: 'Siła',
      dex: 'Zręczność',
      con: 'Kondycja',
      int: 'Inteligencja',
      wis: 'Mądrość',
      cha: 'Charyzma',
      acrobatics: 'Akrobatyka',
      animal_handling: 'Opieka nad zwierzętami',
      arcana: 'Wiedza tajemna',
      athletics: 'Atletyka',
      deception: 'Oszustwo',
      history: 'Historia',
      insight: 'Intuicja',
      intimidation: 'Zastraszanie',
      investigation: 'Śledztwo',
      medicine: 'Medycyna',
      nature: 'Przyroda',
      perception: 'Percepcja',
      performance: 'Występy',
      persuasion: 'Perswazja',
      religion: 'Religia',
      sleight_of_hand: 'Zwinne dłonie',
      stealth: 'Skradanie się',
      survival: 'Sztuka przetrwania',
      crafting: 'Rzemiosło',
      diplomacy: 'Dyplomacja',
      occultism: 'Okultyzm',
      society: 'Społeczeństwo',
      thievery: 'Złodziejstwo',
      fortitude: 'Wytrwałość',
      reflex: 'Refleks',
      will: 'Wola',
      passive_perception: 'Pasywna Percepcja',
      passive_investigation: 'Pasywne Śledztwo',
      passive_insight: 'Pasywna Intuicja',
      death: 'Rzut przeciw śmierci',
      initiative: 'Inicjatywa',
      concentration: 'Koncentracja',
      flat_concealed: 'Test płaski (zasłonięty, ST 5)',
      flat_hidden: 'Test płaski (ukryty, ST 11)',
      flat_persistent: 'Test płaski (obrażenia trwałe, ST 15)',
      flat_custom: 'Test płaski',
      recovery: 'Test powrotu do sił',
      check_d20: 'd20 + modyfikator',
      check_d100: 'd100 poniżej celu',
      check_2d6: '2d6 + modyfikator',
      check_3d6: '3d6 poniżej celu',
      check_xin6: 'X na 6',
    },
    rollModes: {
      normal: 'Zwykły',
      adv: 'Ułatwienie',
      dis: 'Utrudnienie',
    },
    modes: {
      sr: 'Tajny',
      ssr: 'Supertajny',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Sukces krytyczny',
      success: 'Sukces',
      failure: 'Porażka',
      critFailure: 'Porażka krytyczna',
      revive: 'Naturalna 20: znów na nogach',
      twoFailures: 'Naturalna 1: dwie porażki',
    },
    flags: {
      nat20: 'naturalna 20',
      nat1: 'naturalna 1',
    },
    card: {
      character: 'Postać',
      roll: 'Rzut',
      dice: 'Kości',
      modifier: 'Modyfikator',
      total: 'Wynik',
      dc: 'ST',
      dcValue: 'ST {dc}',
      passive: 'Pasywny',
      noDice: 'Bez kości: wartość z karty',
      noResult: 'Roll20 nie zwrócił wyniku. Spróbuj ponownie albo sprawdź kości.',
      notOnSheet: 'Nie znaleziono na karcie: rzut z +0.',
      supportUnknown:
        'Ta karta jest tu, bo własna karta tajnego rzutu Roll20 może się w tej grze nie pokazywać.',
      revealedTo: 'Pokazano graczom: {count}.',
      revealedNobody: 'Żaden gracz nie kontroluje tej postaci, więc widział to tylko MG.',
    },
    player: {
      sent: 'Wysłano tajny rzut do MG',
    },
    group: {
      passes: 'Zdało: {passes} z {total}.',
      skipped: 'Brak takiego rzutu dla: {names}',
      revealedTo: 'Pokazano graczom postaci: {names}',
      revealedNobody: 'Żaden gracz nie kontroluje: {names}',
    },
    death: {
      prompt: '**{name}** umiera.',
      count: 'Rzuty przeciw śmierci: sukcesy **{s}**, porażki **{f}**.',
      stable: '**{name}** jest w stanie stabilnym.',
      dead: '**{name}** nie żyje.',
      revive: '**{name}** wyrzuca naturalną 20 i odzyskuje 1 punkt wytrzymałości.',
      written: 'Zapisano na karcie.',
      notWritten: 'Nie zapisano na karcie (ustawienie „Zapisuj rzuty przeciw śmierci”).',
      nobody: 'Nikt nie umiera. Zaznacz żetony, aby wykonać dla nich rzuty przeciw śmierci.',
      recovered: '**{name}** już nie umiera (Umierający {from} → 0).',
      dyingNow: '**{name}**: Umierający {from} → {to}.',
      recoveryManual: 'Zmień wartość Umierający na karcie.',
    },
    check: {
      intro:
        'Kliknij przycisk poniżej. Wysyła on maleńki tajny rzut **z Twojej własnej przeglądarki**, co pokazuje, czy ta gra ma tajne rzuty Roll20.',
      legacyHint:
        'Jeśli Roll20 odpowie **Unrecognized command**, ta gra działa na starszym kliencie: kliknij **Klient Legacy**. GMEyesOnly będzie wtedy zawsze wysyłać własną kartę.',
      works:
        'Tajne rzuty działają w tej grze. GMEyesOnly zostawia teraz karty Roll20 i dodaje tylko ST, rezultat i Ujawnij, gdy jest coś do dodania.',
      learned:
        'Tajny rzut wpisany w tej grze dotarł do GMEyesOnly, więc własne karty tajnych rzutów Roll20 się tu pokazują. GMEyesOnly przestanie je powtarzać.',
      recorded: 'Obsługa tajnych rzutów: **{status}**.',
      status: 'Obsługa tajnych rzutów: **{status}**.',
    },
    support: {
      unknown: 'jeszcze nie sprawdzono',
      yes: 'Roll20 pokazuje tajne karty',
      no: 'Klient Legacy: GMEyesOnly pokazuje własne karty',
      since: '{status} (od {date})',
    },
    party: {
      title: 'Drużyna',
      intro:
        'Zaznacz, kto bierze udział w rzutach grupowych, a potem wybierz rzut poniżej. Każdy rzut pyta o ST (zostaw puste, jeśli brak).',
      none: 'Brak postaci graczy: postać się liczy, gdy kontroluje ją gracz lub jej karta jest kartą postaci gracza.',
      mode: 'Rzuty grupowe są',
      packNote: 'Rzuty z: {pack}',
      open: 'Lista drużyny i przyciski rzutów grupowych są w materiale:',
    },
    tray: {
      title: 'Tajna tacka na kości',
      superTitle: 'Supertajna tacka na kości',
      intro:
        'Kliknij, aby rzucić w tajemnicy: MG widzi wynik, Ty widzisz „Wysłano tajny rzut do MG”.',
      superIntro:
        'Rzuty supertajne: nikt poza MG nie wie, że się odbyły. Kreator rzutów Roll20 nie ma zakładki Super-Secret.',
      advantage: 'Ułatwienie',
      disadvantage: 'Utrudnienie',
      modifier: '+ modyfikator',
      custom: 'Inne kości…',
      forSelected: 'Rzuć dla zaznaczonego żetonu',
      shared: 'Gracze widzą Tajną tackę na kości.',
      notShared:
        'Tylko MG widzi tacki. Włącz „Gracze dostają Tajną tackę na kości”, aby udostępnić tę tajną.',
    },
    log: {
      title: 'Rejestr tajnych rzutów',
      subtitle: 'najnowsze na górze, do {count}',
      empty: 'Jeszcze nie ma tajnych rzutów.',
      time: 'Czas (UTC)',
      who: 'Kto',
      roll: 'Rzut',
      total: 'Wynik',
      dc: 'ST',
      outcome: 'Rezultat',
      revealed: 'Ujawniony',
      yes: 'tak',
    },
    trigger: {
      set: 'Ustawiono wyzwalacze: {count}.',
      cleared: 'Usunięto wyzwalacze: {count}.',
      reset: 'Wyzwalacze znów gotowe: {count}.',
      none: 'Jeszcze nie ma wyzwalaczy.',
      howTo:
        'Zaznacz żeton (dobrze sprawdza się ukryty na warstwie MG), a potem: !eyesonly trigger set save dex --dc 13',
      fired: 'Wyzwalacz: **{area}**',
      noRoll: '**{name}** uruchamia wyzwalacz, ale karta nie ma rzutu „{roll}”.',
      unnamed: 'wyzwalacz bez nazwy',
      spent: 'zużyty',
      once_each: 'raz na postać',
      once_first: 'tylko pierwsza postać',
      once_always: 'za każdym razem',
      firedCount: 'rzucono {count}×',
    },
    status: {
      version: 'Wersja',
      support: 'Obsługa tajnych rzutów',
      pack: 'System',
      partyPack: 'Rzuty drużyny z',
      triggers: 'Wyzwalacze',
      mods: 'Znalezione inne Mody',
      noMods: 'brak',
    },
    journal: {
      rebuilt: 'Odbudowano materiały Pomoc, Panel poleceń, Drużyna, Rejestr i Tacka na kości.',
    },
    values: {
      on: 'Włączone',
      off: 'Wyłączone',
    },
    prompts: {
      dc: 'ST (puste = brak)',
      modifier: 'Dodatkowy modyfikator',
      dice: 'Kości (na przykład 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Rzuć dla zaznaczonych',
      groupRoll: 'Rzut grupowy',
      party: 'Drużyna',
      deathSaves: 'Rzuty przeciw śmierci',
      deathSave: 'Tajny rzut przeciw śmierci',
      deathSaveSuper: 'Supertajny',
      dice: 'Kości',
      diceSecret: 'Tajne kości',
      diceSuper: 'Supertajne kości',
      trays: 'Tacki na kości',
      log: 'Rejestr',
      triggers: 'Wyzwalacze',
      triggerReset: 'Zresetuj wszystkie wyzwalacze',
      settings: 'Ustawienia',
      help: 'Pomoc',
      status: 'Stan',
      check: 'Sprawdź',
      checkNow: 'Sprawdź tajne rzuty',
      legacy: 'Klient Legacy',
      works: 'Zadziałało',
      reveal: 'Ujawnij',
      revealShort: 'Ujawnij',
      revealAll: 'Ujawnij wszystkim',
      revealAllPlayers: 'Ujawnij każdemu graczowi',
      reroll: 'Rzuć ponownie',
      extraMod: '+ modyfikator',
      back: 'Wstecz',
      all: 'Wszyscy',
      none: 'Nikt',
      playersPage: 'Strona graczy',
      clearLog: 'Wyczyść rejestr',
      reset: 'Resetuj',
      remove: 'Usuń',
      hideReady: 'Ukryj przy wczytaniu',
    },
    errors: {
      internal: 'Coś poszło nie tak. Szczegóły są w konsoli API.',
      gmOnly: 'Tylko MG może to zrobić.',
      noTarget: 'Kto rzuca?',
      noTargetHint: 'Zaznacz swój żeton albo otwórz menu poleceniem !eyesonly.',
      rollUsage: 'Podaj rzut: grupę i rzut.',
      unknownRoll: 'Nieznany rzut: {roll}',
      unknownRollHint: 'Otwórz menu poleceniem !eyesonly, aby zobaczyć rzuty dla tej karty.',
      unknownGroup: 'Nieznany rodzaj rzutu: {group}',
      badDice: 'Tymi kośćmi nie da się rzucić: {dice}',
      badDiceHint: 'Użyj kości takich jak 1d20+3, 2d20kh1, 4d6 albo 3dF.',
      badSetting: 'Nie można ustawić {key} na „{value}”.',
      badSettingHint: 'Otwórz ustawienia poleceniem !eyesonly set.',
      badSupport: 'Użyj: !eyesonly support yes, no albo unknown.',
      rollGone: 'Ten rzut nie jest już przechowywany.',
      cannotReroll: 'Tego rzutu nie można powtórzyć.',
      nobodyRolled: 'Nikt nie mógł wykonać tego rzutu.',
      nobodyRolledHint: 'Zaznacz członków drużyny w materiale Drużyna (!eyesonly party).',
      noDeathSave: '{name} nie ma na tej karcie rzutu przeciw śmierci.',
      triggerUsage: 'Zaznacz żeton(y) wyzwalacza i podaj rzut.',
      unknownCommand: 'Nieznane polecenie: {command}',
      groupDeath:
        'Rzuty przeciw śmierci wykonuje się dla umierających: użyj Rzuty przeciw śmierci.',
    },
    settings: {
      language: {
        label: 'Język',
        desc: 'Język menu, kart i materiałów.',
      },
      pack: {
        label: 'System gry',
        desc: 'Jakie rzuty oferują menu. Auto wybiera według karty każdej postaci.',
        options: {
          auto: 'Auto (według karty)',
          generic: 'Zwykłe kości',
          dnd5e: 'D&D 5e (2014 i 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Domyślny rzut',
        desc: 'Tajny albo supertajny, dla rzutów, które tego nie określają.',
        options: { sr: 'Tajny', ssr: 'Supertajny' },
      },
      playerSuperSecret: {
        label: 'Gracze mogą rzucać supertajnie',
        desc: 'Wyłączone: gracze wykonują tylko tajne rzuty, bo gracz, który wie o rzucie, niweczy rzut supertajny.',
      },
      askDc: {
        label: 'Pytaj o ST',
        desc: 'Przy każdym rzucie, tylko przy rzutach grupowych albo nigdy. Pytany jest tylko MG.',
        options: { always: 'Każdy rzut', group: 'Rzuty grupowe', never: 'Nigdy' },
      },
      askOptions: {
        label: 'Pokazuj krok opcji',
        desc: 'Ułatwienie, dodatkowy modyfikator, tajny albo supertajny przed każdym rzutem. Wyłączone: rzut od razu.',
      },
      revealEvery: {
        label: 'Przycisk Ujawnij przy każdym rzucie',
        desc: 'Dodaje wiersz MG z Ujawnij nawet bez ST (w grach, w których Roll20 pokazuje własną kartę).',
      },
      revealTo: {
        label: 'Ujawnienie pokazuje',
        desc: 'Rzucającemu i graczom postaci albo wszystkim.',
        options: { roller: 'Rzucającemu', all: 'Wszystkim' },
      },
      showDcOnReveal: {
        label: 'Pokazuj ST przy ujawnieniu',
        desc: 'Dołącza ST i rezultat, gdy rzut zostaje ujawniony.',
      },
      groupRoll20Cards: {
        label: 'Rzuty grupowe pokazują karty Roll20',
        desc: 'Wyłączone: rzut grupowy wysyła jedną kartę grupową zamiast jednej karty Roll20 na postać.',
      },
      playerTray: {
        label: 'Gracze dostają Tajną tackę na kości',
        desc: 'Umieszcza materiał Tajna tacka na kości w dzienniku każdego gracza.',
      },
      logSize: {
        label: 'Rozmiar rejestru',
        desc: 'Ile rzutów pokazuje Rejestr tajnych rzutów.',
      },
      deathSaveRecord: {
        label: 'Zapisuj rzuty przeciw śmierci',
        desc: 'D&D 5e: zaznacza pola rzutów przeciw śmierci na karcie, aby DeathTracker lub HealthColors je liczyły. Umierający gracz widzi te pola.',
        options: { sheet: 'Na karcie', off: 'Tylko karta czatu' },
      },
      deathSavePrompt: {
        label: 'Przypomnij, gdy BG umiera',
        desc: 'Z DeathTracker: szepcze MG przycisk rzutu przeciw śmierci, gdy bohater gracza zaczyna umierać.',
      },
      deathSaveTurn: {
        label: 'Przypomnij na początku tury',
        desc: 'Z DeathTracker: szepcze MG przycisk rzutu przeciw śmierci, gdy nadchodzi tura umierającej postaci.',
      },
      triggerOnce: {
        label: 'Wyzwalacze rzucają',
        desc: 'Wartość domyślna dla nowych wyzwalaczy.',
        options: {
          each: 'Raz na postać',
          first: 'Tylko pierwsza postać',
          always: 'Za każdym razem',
        },
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy wczytaniu',
        desc: 'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
      },
    },
    help: {
      menu: 'Otwiera menu.',
      roll: 'Rzut dla zaznaczonych żetonów lub Twojej postaci, np. „roll skill stealth --dc 15 --ssr”.',
      ids: 'Rzut dla tych żetonów lub postaci zamiast zaznaczonych.',
      dice: 'Tajny rzut zwykłymi kośćmi, np. „dice 2d6+1 --ssr”.',
      group:
        'MG: rzut dla każdego zaznaczonego członka drużyny; jedna karta grupowa ze zdane/niezdane.',
      party: 'MG: otwiera materiał Drużyna, aby zaznaczyć, kto bierze udział w rzutach grupowych.',
      deathsaves:
        'MG: tajne rzuty przeciw śmierci dla wszystkich umierających (DeathTracker) lub dla zaznaczonych żetonów.',
      reveal: 'MG: pokazuje tajny rzut rzucającemu albo wszystkim z „all”.',
      reroll: 'MG: rzuca ponownie z tymi samymi wyborami.',
      log: 'MG: otwiera materiał Rejestr tajnych rzutów („clear” go czyści).',
      tray: 'MG: tworzy materiały Tajna i Supertajna tacka na kości.',
      triggerSet: 'MG: zmienia zaznaczone żetony w wyzwalacz pułapki.',
      trigger: 'MG: usuwa, wyświetla albo resetuje wyzwalacze.',
      check: 'MG: sprawdza, czy ta gra pokazuje własne karty tajnych rzutów Roll20.',
      set: 'MG: pokazuje lub zmienia ustawienia.',
      status: 'MG: wersja, obsługa tajnych rzutów i znalezione inne Mody.',
      journal: 'MG: odbudowuje materiały.',
      help: 'Pokazuje tę listę.',
    },
    deck: {
      subtitle: 'Panel poleceń',
      rollsDesc: 'Tajne rzuty dla zaznaczonych żetonów, drużyny lub umierających.',
      diceTitle: 'Kości',
      diceDesc: 'Zwykłe kości, tajne lub supertajne, oraz tacki na kości.',
      partyTitle: 'Drużyna i rejestr',
      partyDesc: 'Kto bierze udział w rzutach grupowych i wszystkie dotychczasowe tajne rzuty.',
      triggersTitle: 'Wyzwalacze',
      triggersDesc: 'Żetony pułapek, które rzucają dla każdego, kto na nie wejdzie.',
      toolsDesc: 'Ustawienia, sprawdzenie tajnych rzutów, stan i pomoc.',
      footer: 'Pełne instrukcje są w materiale „{help}”.',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Tajne i supertajne rzuty do każdej gry',
      footer: 'Przyciski wszystkich poleceń są w materiale „{deck}”.',
      overview: {
        heading: 'Przegląd',
        body: 'GMEyesOnly ułatwia tajne rzuty (/sr) i supertajne rzuty (/ssr) Roll20: menu rzutów obronnych, testów cech, umiejętności i rzutów przeciw śmierci odczytują modyfikator z karty, MG widzi zdane lub niezdane wobec ST, rzuty można ujawnić później, a rejestr przechowuje je wszystkie. W zestawie są też rzuty grupowe, tacki na kości i wyzwalacze pułapek. Działa z każdą grą: D&D 5e (karty 2014 i 2024) i Pathfinder 2e mają wbudowane rzuty, a zwykłe kości działają wszędzie.',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Wpisz !eyesonly (albo otwórz Panel poleceń) i kliknij Sprawdź. Sprawdzenie pokazuje, czy ta gra ma karty tajnych rzutów Roll20.',
          'Zaznacz żeton i kliknij Rzuć dla zaznaczonych: wybierz rodzaj rzutu, potem rzut, potem opcje.',
          'Gracze wpisują !eyesonly, aby rzucać dla własnych postaci.',
          'Aby rzucić dla drużyny, otwórz Drużyna, zaznacz uczestników i kliknij rzut.',
          'Kliknij Ujawnij na karcie, gdy nadejdzie odpowiednia chwila.',
        ],
      },
      cards: {
        heading: 'Co widzi MG',
        points: [
          'Każdy rzut jest wysyłany jako prawdziwe /sr lub /ssr, więc w grach, które je mają, MG widzi własną kartę tajnego rzutu Roll20.',
          'Gdy jest coś, czego karta Roll20 nie pokaże (ST, zdane lub niezdane, rzut grupowy, rzut przeciw śmierci), pojawia się po niej krótki wiersz MG z rezultatem i przyciskiem Ujawnij.',
          'W grach na starszym kliencie Roll20 (Legacy) tajne rzuty w ogóle się nie pokazują, więc GMEyesOnly wysyła zamiast nich własną kartę z rzutem. Dopóki sprawdzenie nie zostało uruchomione, też wysyła własną kartę, więc nic nie ginie.',
          'Gracz, który wykonuje tajny rzut, widzi „Wysłano tajny rzut do MG”, jak w Roll20. Rzut supertajny nie pokazuje graczowi niczego.',
          'Tajne rzuty wpisane ręcznie albo wykonane Kreatorem rzutów Roll20 lub reakcjami żetonów też trafiają do rejestru.',
        ],
      },
      players: {
        heading: 'Gracze',
        points: [
          'Gracze rzucają dla kontrolowanych postaci przez !eyesonly lub Tajną tackę na kości.',
          'Gracze wykonują tajne rzuty; supertajne są dla MG, chyba że włączono „Gracze mogą rzucać supertajnie”.',
          'Modyfikatory pochodzą z karty, więc gracze nie muszą znać nazw atrybutów.',
        ],
      },
      group: {
        heading: 'Rzuty grupowe',
        points: [
          'Materiał Drużyna wymienia każdą postać gracza (kontrolowaną przez gracza lub oznaczoną na karcie jako postać gracza) z polem wyboru. Kliknij imię, aby je zaznaczyć lub odznaczyć; Wszyscy, Nikt i Strona graczy ustawiają wszystkie naraz.',
          'Kliknij rzut w materiale Drużyna albo Rzut grupowy w menu, aby rzucić dla wszystkich zaznaczonych. Jedna karta grupowa pokazuje każdy wynik i zdane lub niezdane.',
          'Ujawnij każdemu graczowi, Ujawnij wszystkim albo ujawniaj po jednym wierszu. Przy opcji Ujawnij każdemu graczowi każdy gracz widzi tylko swój rzut, a MG dostaje jedno podsumowanie.',
          'Zaznaczenie kilku żetonów i rzut też tworzy kartę grupową.',
          'Pasywna Percepcja i inne wartości pasywne nie wymagają kości.',
        ],
      },
      deathSaves: {
        heading: 'Rzuty przeciw śmierci',
        points: [
          'Rzuty przeciw śmierci w D&D 5e: 10 lub więcej to sukces, naturalna 1 liczy się jako dwie porażki, naturalna 20 przywraca postać z 1 punktem wytrzymałości. Trzy sukcesy: stan stabilny; trzy porażki: śmierć.',
          'Przy włączonym „Zapisuj rzuty przeciw śmierci” GMEyesOnly zaznacza pola na karcie, a DeathTracker lub HealthColors liczą je jak zwykle. Umierający gracz widzi te pola na swojej karcie.',
          'Gdy zainstalowany jest DeathTracker, MG dostaje przycisk rzutu przeciw śmierci, gdy bohater gracza zaczyna umierać, a !eyesonly deathsaves rzuca dla wszystkich umierających.',
          'Pathfinder 2e: test powrotu do sił ma ST 10 + wartość Umierający; potem zmień Umierający na karcie.',
        ],
      },
      trays: {
        heading: 'Tacki na kości',
        points: [
          'Supertajna tacka na kości (tylko MG) i Tajna tacka na kości są ułożone jak Kreator rzutów Roll20: jedno kliknięcie rzuca od 1 do 6 kości dowolnego typu.',
          'Kreator rzutów Roll20 nie ma zakładki Super-Secret; Supertajna tacka na kości wypełnia tę lukę.',
          'Tajna tacka na kości trafia do graczy tylko przy włączonym „Gracze dostają Tajną tackę na kości”.',
          'Przyciski pod siatką otwierają menu rzutów dla zaznaczonego żetonu.',
        ],
      },
      triggers: {
        heading: 'Wyzwalacze pułapek',
        points: [
          'Zaznacz żeton (dobrze sprawdza się ukryty żeton na warstwie MG) i uruchom !eyesonly trigger set save dex --dc 13.',
          'Gdy żeton postaci gracza zatrzyma się w jego obrębie, GMEyesOnly wykonuje dla niej supertajny rzut i szepcze MG wynik.',
          '--once each: każda postać rzuca raz; --once first: tylko pierwsza postać; --once always: za każdym razem, gdy żeton wejdzie.',
          '--radius 2 używa koła o promieniu 2 pól siatki wokół wyzwalacza zamiast jego własnego rozmiaru.',
          'Ruchy wykonane przez TokenMod też są wykrywane.',
        ],
      },
      systems: {
        heading: 'Systemy gry',
        points: [
          'D&D 5e, karty 2014 i 2024: rzuty obronne, testy cech, wszystkie 18 umiejętności, pasywna Percepcja, Śledztwo i Intuicja, rzuty przeciw śmierci, inicjatywa i koncentracja, z ułatwieniem i utrudnieniem.',
          'Pathfinder 2e (karta Roll20): rzuty obronne, Percepcja, umiejętności i każda Wiedza (Lore), testy płaskie i testy powrotu do sił, z czterema stopniami sukcesu.',
          'Zwykłe: d20 + modyfikator, d100 poniżej celu, 2d6, 3d6 i X na 6, dla każdej gry bez obsługi kart.',
          'Auto wybiera według karty każdej postaci; ustawienie System gry ustala jeden dla całej gry.',
        ],
      },
      handouts: {
        heading: 'Materiały',
        colName: 'Materiał',
        colDesc: 'Do czego służy',
        party: 'Tylko MG: pola wyboru dla rzutów grupowych i przyciski rzutów grupowych.',
        superTray: 'Tylko MG: siatka kości dla rzutów supertajnych.',
        tray: 'Siatka kości dla tajnych rzutów; w dziennikach graczy, gdy MG na to pozwoli.',
        log: 'Tylko MG: najnowsze tajne rzuty z przyciskami Ujawnij.',
        deck: 'Tylko MG: przyciski wszystkich poleceń.',
      },
      mods: {
        heading: 'Współpraca z innymi Modami',
        points: [
          'DeathTracker: przyciski rzutów przeciw śmierci dla umierających, a rzuty przeciw śmierci na karcie są liczone od razu.',
          'HealthColors: rzuty przeciw śmierci zapisane na karcie są liczone jak zwykle.',
          'TokenMod: żetony wyzwalaczy widzą ruchy wykonane przez TokenMod.',
          'Inne Mody mogą rzucać w tajemnicy przez GMEyesOnly.roll() i słyszeć każdy rzut przez GMEyesOnly.onRoll(); zobacz README.',
        ],
      },
      commands: {
        heading: 'Polecenia',
        intro:
          'Każde polecenie zaczyna się od !eyesonly. Flagi: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      settings: {
        heading: 'Ustawienia',
        intro: 'Zmieniaj ustawienia poleceniem !eyesonly set albo przyciskiem Ustawienia.',
        colKey: 'Klucz',
        colName: 'Ustawienie',
        colDesc: 'Co robi',
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'Nie pokazuje się karta tajnego rzutu Roll20: gra może działać na starszym kliencie (Legacy). Uruchom sprawdzenie (!eyesonly check); GMEyesOnly wyśle wtedy własne karty.',
          'Modyfikator pokazuje +0: karta postaci nie ma tej wartości. Karta czatu mówi „Nie znaleziono na karcie”.',
          'Karty D&D 2024 wymagają piaskownicy obsługującej getSheetItem (serwer API v1.5 lub Experimental).',
          'Roll20 może nadal odtwarzać dźwięk czatu, gdy przychodzi rzut supertajny.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Wybierz język poleceniem !eyesonly set language <kod>.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
      },
      credits: {
        heading: 'Podziękowania',
        maintainer: 'Autor',
        thanks: 'Podziękowania dla Hellion za pomysł.',
      },
    },
  };

  const TRANSLATION$6 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Lançamento secreto',
      secretRoll: 'Lançamento secreto',
      superSecretRoll: 'Lançamento supersecreto',
      revealed: 'Lançamento secreto revelado',
      group: 'Lançamento de grupo: {roll}',
      groupRevealed: 'Lançamento de grupo revelado: {roll}',
      check: 'Verificação de lançamentos secretos',
      deathSave: 'Teste contra a morte',
      trigger: 'Gatilho',
      triggers: 'Gatilhos',
      settings: 'Definições do GMEyesOnly',
      status: 'Estado do GMEyesOnly',
      help: 'Comandos do GMEyesOnly',
      party: 'Grupo',
      log: 'Registo de lançamentos secretos',
      trays: 'Tabuleiros de dados',
      journal: 'Folhetos',
    },
    welcome: {
      body: '**GMEyesOnly {version}** está pronto. Abra o menu para fazer lançamentos secretos, ou execute a verificação para saber se este jogo mostra os cartões de lançamento secreto do próprio Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    menu: {
      rolls: 'Lançamentos secretos',
      tools: 'Ferramentas',
      pickCharacter: 'Quem vai lançar?',
      noCharacters:
        'Não controla nenhuma personagem. Selecione um token que controle, ou peça ao Mestre.',
      rollingFor: 'A lançar por **{who}**.',
      optionsFor: '**{roll}** por **{who}**.',
      theParty: 'o grupo',
      pack: 'Lançamentos de: {pack}',
    },
    groups: {
      save: 'Testes de resistência',
      ability: 'Testes de habilidade',
      skill: 'Perícias',
      passive: 'Passivos',
      other: 'Contra a morte e outros',
      check: 'Dados',
      flat: 'Testes simples',
    },
    rollLabels: {
      save: 'Resistência de {name}',
      ability: 'Teste de {name}',
      lore: 'Saber: {name}',
    },
    rollNames: {
      str: 'Força',
      dex: 'Destreza',
      con: 'Constituição',
      int: 'Inteligência',
      wis: 'Sabedoria',
      cha: 'Carisma',
      acrobatics: 'Acrobacia',
      animal_handling: 'Adestrar Animais',
      arcana: 'Arcanismo',
      athletics: 'Atletismo',
      deception: 'Enganação',
      history: 'História',
      insight: 'Intuição',
      intimidation: 'Intimidação',
      investigation: 'Investigação',
      medicine: 'Medicina',
      nature: 'Natureza',
      perception: 'Perceção',
      performance: 'Atuação',
      persuasion: 'Persuasão',
      religion: 'Religião',
      sleight_of_hand: 'Prestidigitação',
      stealth: 'Furtividade',
      survival: 'Sobrevivência',
      crafting: 'Artesanato',
      diplomacy: 'Diplomacia',
      occultism: 'Ocultismo',
      society: 'Sociedade',
      thievery: 'Ladroagem',
      fortitude: 'Fortitude',
      reflex: 'Reflexos',
      will: 'Vontade',
      passive_perception: 'Perceção passiva',
      passive_investigation: 'Investigação passiva',
      passive_insight: 'Intuição passiva',
      death: 'Teste contra a morte',
      initiative: 'Iniciativa',
      concentration: 'Concentração',
      flat_concealed: 'Teste simples (ocultado, CD 5)',
      flat_hidden: 'Teste simples (escondido, CD 11)',
      flat_persistent: 'Teste simples (dano persistente, CD 15)',
      flat_custom: 'Teste simples',
      recovery: 'Teste de recuperação',
      check_d20: 'd20 + modificador',
      check_d100: 'd100 abaixo do alvo',
      check_2d6: '2d6 + modificador',
      check_3d6: '3d6 abaixo do alvo',
      check_xin6: 'X em 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Vantagem',
      dis: 'Desvantagem',
    },
    modes: {
      sr: 'Secreto',
      ssr: 'Supersecreto',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Sucesso crítico',
      success: 'Sucesso',
      failure: 'Falha',
      critFailure: 'Falha crítica',
      revive: '20 natural: de pé outra vez',
      twoFailures: '1 natural: duas falhas',
    },
    flags: {
      nat20: '20 natural',
      nat1: '1 natural',
    },
    card: {
      character: 'Personagem',
      roll: 'Lançamento',
      dice: 'Dados',
      modifier: 'Modificador',
      total: 'Total',
      dc: 'CD',
      dcValue: 'CD {dc}',
      passive: 'Passivo',
      noDice: 'Sem dados: o valor da ficha',
      noResult: 'O Roll20 não devolveu um resultado. Tente outra vez, ou verifique os dados.',
      notOnSheet: 'Não encontrado na ficha: lançado com +0.',
      supportUnknown:
        'Este cartão está aqui porque o cartão secreto do próprio Roll20 pode não aparecer neste jogo.',
      revealedTo: 'Mostrado a {count} jogador(es).',
      revealedNobody: 'Nenhum jogador controla esta personagem, por isso só o Mestre o viu.',
    },
    player: {
      sent: 'Enviou um lançamento secreto ao Mestre',
    },
    group: {
      passes: '{passes} de {total} passaram.',
      skipped: 'Não há esse lançamento para: {names}',
      revealedTo: 'Mostrado aos jogadores de: {names}',
      revealedNobody: 'Nenhum jogador controla: {names}',
    },
    death: {
      prompt: '**{name}** está a morrer.',
      count: 'Testes contra a morte: **{s}** sucessos, **{f}** falhas.',
      stable: '**{name}** está estável.',
      dead: '**{name}** morreu.',
      revive: '**{name}** tirou um 20 natural e recupera 1 ponto de vida.',
      written: 'Escrito na ficha.',
      notWritten: 'Não escrito na ficha (definição «Registar testes contra a morte»).',
      nobody: 'Ninguém está a morrer. Selecione tokens para lançar testes contra a morte por eles.',
      recovered: '**{name}** já não está a morrer (A Morrer {from} → 0).',
      dyingNow: '**{name}**: A Morrer {from} → {to}.',
      recoveryManual: 'Altere o valor de A Morrer na ficha.',
    },
    check: {
      intro:
        'Clique no botão abaixo. Envia um pequeno lançamento secreto **a partir do seu próprio navegador**, que mostra se este jogo tem os lançamentos secretos do Roll20.',
      legacyHint:
        'Se o Roll20 disser **Unrecognized command**, este jogo está no cliente Legacy: clique em **Cliente Legacy**. O GMEyesOnly passa então a enviar sempre o seu próprio cartão.',
      works:
        'Os lançamentos secretos funcionam neste jogo. O GMEyesOnly deixa agora os cartões ao Roll20 e só acrescenta CD, resultado e Revelar quando há algo a acrescentar.',
      learned:
        'Um lançamento secreto escrito neste jogo chegou ao GMEyesOnly, por isso os cartões secretos do próprio Roll20 aparecem aqui. O GMEyesOnly deixará de os repetir.',
      recorded: 'Suporte de lançamentos secretos: **{status}**.',
      status: 'Suporte de lançamentos secretos: **{status}**.',
    },
    support: {
      unknown: 'ainda não verificado',
      yes: 'o Roll20 mostra cartões secretos',
      no: 'Cliente Legacy: o GMEyesOnly mostra os seus próprios cartões',
      since: '{status} (desde {date})',
    },
    party: {
      title: 'Grupo',
      intro:
        'Marque quem participa nos lançamentos de grupo e escolha um lançamento abaixo. Cada lançamento pede uma CD (deixe em branco para nenhuma).',
      none: 'Ainda não há personagens de jogadores: uma personagem conta quando um jogador a controla ou a sua ficha é uma ficha de personagem de jogador.',
      mode: 'Os lançamentos de grupo são',
      packNote: 'Lançamentos de: {pack}',
      open: 'A lista do grupo e os botões de lançamento de grupo estão no folheto:',
    },
    tray: {
      title: 'Tabuleiro de dados secreto',
      superTitle: 'Tabuleiro de dados supersecreto',
      intro:
        'Clique para lançar em segredo: o Mestre vê o resultado e a si só aparece «Enviou um lançamento secreto ao Mestre».',
      superIntro:
        'Lançamentos supersecretos: ninguém além do Mestre sabe que aconteceram. O lançador de dados do próprio Roll20 não tem separador Supersecreto.',
      advantage: 'Vantagem',
      disadvantage: 'Desvantagem',
      modifier: '+ modificador',
      custom: 'Outros dados…',
      forSelected: 'Lançar pelo token selecionado',
      shared: 'Os jogadores podem ver o Tabuleiro de dados secreto.',
      notShared:
        'Só o Mestre vê os tabuleiros. Ative «Jogadores recebem o Tabuleiro de dados secreto» para partilhar o secreto.',
    },
    log: {
      title: 'Registo de lançamentos secretos',
      subtitle: 'mais recentes primeiro, até {count}',
      empty: 'Ainda não há lançamentos secretos.',
      time: 'Hora (UTC)',
      who: 'Quem',
      roll: 'Lançamento',
      total: 'Total',
      dc: 'CD',
      outcome: 'Resultado',
      revealed: 'Revelado',
      yes: 'sim',
    },
    trigger: {
      set: '{count} gatilho(s) definido(s).',
      cleared: '{count} gatilho(s) removido(s).',
      reset: '{count} gatilho(s) pronto(s) outra vez.',
      none: 'Ainda não há gatilhos.',
      howTo:
        'Selecione um token (um escondido na camada do Mestre funciona bem) e depois: !eyesonly trigger set save dex --dc 13',
      fired: 'Gatilho: **{area}**',
      noRoll: '**{name}** ativou um gatilho, mas a sua ficha não tem o lançamento «{roll}».',
      unnamed: 'gatilho sem nome',
      spent: 'gasto',
      once_each: 'uma vez por personagem',
      once_first: 'só a primeira personagem',
      once_always: 'sempre',
      firedCount: 'lançou {count}×',
    },
    status: {
      version: 'Versão',
      support: 'Suporte de lançamentos secretos',
      pack: 'Sistema',
      partyPack: 'Lançamentos do grupo de',
      triggers: 'Gatilhos',
      mods: 'Outros Mods encontrados',
      noMods: 'nenhum',
    },
    journal: {
      rebuilt:
        'Folhetos de Ajuda, Painel de comandos, Grupo, Registo e Tabuleiro de dados reconstruídos.',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
    },
    prompts: {
      dc: 'CD (em branco para nenhuma)',
      modifier: 'Modificador extra',
      dice: 'Dados (por exemplo 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Lançar pelos selecionados',
      groupRoll: 'Lançamento de grupo',
      party: 'Grupo',
      deathSaves: 'Testes contra a morte',
      deathSave: 'Teste contra a morte secreto',
      deathSaveSuper: 'Supersecreto',
      dice: 'Dados',
      diceSecret: 'Dados secretos',
      diceSuper: 'Dados supersecretos',
      trays: 'Tabuleiros de dados',
      log: 'Registo',
      triggers: 'Gatilhos',
      triggerReset: 'Repor todos os gatilhos',
      settings: 'Definições',
      help: 'Ajuda',
      status: 'Estado',
      check: 'Verificar',
      checkNow: 'Verificar lançamentos secretos',
      legacy: 'Cliente Legacy',
      works: 'Funcionou',
      reveal: 'Revelar',
      revealShort: 'Revelar',
      revealAll: 'Revelar a todos',
      revealAllPlayers: 'Revelar a cada jogador',
      reroll: 'Relançar',
      extraMod: '+ modificador',
      back: 'Voltar',
      all: 'Todos',
      none: 'Nenhum',
      playersPage: 'Página dos jogadores',
      clearLog: 'Limpar registo',
      reset: 'Repor',
      remove: 'Remover',
      hideReady: 'Ocultar ao carregar',
    },
    errors: {
      internal: 'Algo correu mal. A consola da API tem os detalhes.',
      gmOnly: 'Só o Mestre pode fazer isso.',
      noTarget: 'Quem vai lançar?',
      noTargetHint: 'Selecione um token que controle, ou abra o menu com !eyesonly.',
      rollUsage: 'Diga qual lançamento: um grupo e um lançamento.',
      unknownRoll: 'Lançamento desconhecido: {roll}',
      unknownRollHint: 'Abra o menu com !eyesonly para ver os lançamentos desta ficha.',
      unknownGroup: 'Tipo de lançamento desconhecido: {group}',
      badDice: 'Não é possível lançar esses dados: {dice}',
      badDiceHint: 'Use dados como 1d20+3, 2d20kh1, 4d6 ou 3dF.',
      badSetting: 'Não é possível definir {key} como «{value}».',
      badSettingHint: 'Abra as definições com !eyesonly set.',
      badSupport: 'Use: !eyesonly support yes, no ou unknown.',
      rollGone: 'Esse lançamento já não está guardado.',
      cannotReroll: 'Esse lançamento não pode ser repetido.',
      nobodyRolled: 'Ninguém pôde fazer esse lançamento.',
      nobodyRolledHint: 'Marque membros do grupo no folheto Grupo (!eyesonly party).',
      noDeathSave: '{name} não tem teste contra a morte nesta ficha.',
      triggerUsage: 'Selecione o(s) token(s) de gatilho e diga qual lançamento.',
      unknownCommand: 'Comando desconhecido: {command}',
      groupDeath:
        'Os testes contra a morte lançam-se por quem está a morrer: use Testes contra a morte.',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, cartões e folhetos.',
      },
      pack: {
        label: 'Sistema de jogo',
        desc: 'Que lançamentos os menus oferecem. Automático escolhe pela ficha de cada personagem.',
        options: {
          auto: 'Automático (pela ficha)',
          generic: 'Dados genéricos',
          dnd5e: 'D&D 5e (2014 e 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Lançamento predefinido',
        desc: 'Secreto ou supersecreto, para lançamentos que não o indiquem.',
        options: { sr: 'Secreto', ssr: 'Supersecreto' },
      },
      playerSuperSecret: {
        label: 'Jogadores podem fazer lançamentos supersecretos',
        desc: 'Desligado: os jogadores só fazem lançamentos secretos, pois um jogador que sabe que houve um lançamento anula um supersecreto.',
      },
      askDc: {
        label: 'Pedir uma CD',
        desc: 'Em cada lançamento, só em lançamentos de grupo, ou nunca. Só o Mestre é questionado.',
        options: { always: 'Cada lançamento', group: 'Lançamentos de grupo', never: 'Nunca' },
      },
      askOptions: {
        label: 'Mostrar o passo de opções',
        desc: 'Vantagem, modificador extra, secreto ou supersecreto antes de cada lançamento. Desligado: lança de imediato.',
      },
      revealEvery: {
        label: 'Botão Revelar em cada lançamento',
        desc: 'Acrescenta uma linha para o Mestre com Revelar mesmo sem CD (jogos em que o Roll20 mostra o seu próprio cartão).',
      },
      revealTo: {
        label: 'Revelar mostra a',
        desc: 'Quem lançou e os jogadores da personagem, ou toda a gente.',
        options: { roller: 'Quem lançou', all: 'Toda a gente' },
      },
      showDcOnReveal: {
        label: 'Mostrar a CD ao revelar',
        desc: 'Inclui a CD e o resultado quando um lançamento é revelado.',
      },
      groupRoll20Cards: {
        label: 'Lançamentos de grupo mostram cartões do Roll20',
        desc: 'Desligado: um lançamento de grupo envia um cartão de grupo em vez de um cartão do Roll20 por personagem.',
      },
      playerTray: {
        label: 'Jogadores recebem o Tabuleiro de dados secreto',
        desc: 'Coloca o folheto Tabuleiro de dados secreto no diário de cada jogador.',
      },
      logSize: {
        label: 'Tamanho do registo',
        desc: 'Quantos lançamentos o Registo de lançamentos secretos mostra.',
      },
      deathSaveRecord: {
        label: 'Registar testes contra a morte',
        desc: 'D&D 5e: marca as caixas de teste contra a morte na ficha, para que o DeathTracker ou o HealthColors as contem. O jogador que está a morrer pode ver as caixas.',
        options: { sheet: 'Na ficha', off: 'Só o cartão' },
      },
      deathSavePrompt: {
        label: 'Avisar quando uma PJ está a morrer',
        desc: 'Com o DeathTracker: sussurra ao Mestre um botão de teste contra a morte quando uma personagem de jogador começa a morrer.',
      },
      deathSaveTurn: {
        label: 'Avisar no início do seu turno',
        desc: 'Com o DeathTracker: sussurra ao Mestre um botão de teste contra a morte quando chega o turno de uma personagem a morrer.',
      },
      triggerOnce: {
        label: 'Os gatilhos lançam',
        desc: 'O valor predefinido para gatilhos novos.',
        options: {
          each: 'Uma vez por personagem',
          first: 'Só a primeira personagem',
          always: 'Sempre',
        },
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      },
    },
    help: {
      menu: 'Abre o menu.',
      roll: 'Lança pelo(s) token(s) selecionado(s) ou pela sua personagem, p. ex. «roll skill stealth --dc 15 --ssr».',
      ids: 'Lança por estes tokens ou personagens em vez dos selecionados.',
      dice: 'Lança dados simples em segredo, p. ex. «dice 2d6+1 --ssr».',
      group:
        'Mestre: lança por cada membro do grupo marcado; um cartão de grupo com sucesso ou falha.',
      party: 'Mestre: abre o folheto Grupo para marcar quem participa nos lançamentos de grupo.',
      deathsaves:
        'Mestre: testes contra a morte secretos para todos os que estão a morrer (DeathTracker), ou para os tokens selecionados.',
      reveal: 'Mestre: mostra um lançamento secreto a quem o lançou, ou a todos com «all».',
      reroll: 'Mestre: lança outra vez com as mesmas escolhas.',
      log: 'Mestre: abre o folheto Registo de lançamentos secretos («clear» esvazia-o).',
      tray: 'Mestre: cria os folhetos Tabuleiro de dados secreto e supersecreto.',
      triggerSet: 'Mestre: torna o(s) token(s) selecionado(s) um gatilho de armadilha.',
      trigger: 'Mestre: remove, lista ou repõe gatilhos.',
      check: 'Mestre: verifica se este jogo mostra os cartões secretos do próprio Roll20.',
      set: 'Mestre: mostra ou altera definições.',
      status: 'Mestre: versão, suporte de lançamentos secretos e outros Mods encontrados.',
      journal: 'Mestre: reconstrói os folhetos.',
      help: 'Mostra esta lista.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      rollsDesc:
        'Lançamentos secretos pelos tokens selecionados, pelo grupo ou por quem está a morrer.',
      diceTitle: 'Dados',
      diceDesc: 'Dados simples, secretos ou supersecretos, e os tabuleiros de dados.',
      partyTitle: 'Grupo e registo',
      partyDesc:
        'Quem participa nos lançamentos de grupo, e todos os lançamentos secretos até agora.',
      triggersTitle: 'Gatilhos',
      triggersDesc: 'Tokens de armadilha que lançam por quem os pisa.',
      toolsDesc: 'Definições, a verificação de lançamentos secretos, estado e ajuda.',
      footer: 'As instruções completas estão no folheto «{help}».',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Lançamentos secretos e supersecretos para qualquer jogo',
      footer: 'Os botões para cada comando estão no folheto «{deck}».',
      overview: {
        heading: 'Visão geral',
        body: 'O GMEyesOnly facilita os lançamentos secretos (/sr) e supersecretos (/ssr) do Roll20: menus para testes de resistência, testes de habilidade, perícias e testes contra a morte leem o modificador da ficha, o Mestre vê sucesso ou falha contra uma CD, os lançamentos podem ser revelados mais tarde e um registo guarda-os todos. Inclui lançamentos de grupo, tabuleiros de dados e gatilhos de armadilha. Funciona com qualquer jogo: D&D 5e (fichas de 2014 e 2024) e Pathfinder 2e têm os seus lançamentos incluídos, e os dados simples funcionam em todo o lado.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Escreva !eyesonly (ou abra o Painel de comandos) e clique em Verificar. A verificação mostra se este jogo tem os cartões de lançamento secreto do Roll20.',
          'Selecione um token e clique em Lançar pelos selecionados: escolha um tipo de lançamento, depois o lançamento e depois as opções.',
          'Os jogadores escrevem !eyesonly para lançar pelas suas próprias personagens.',
          'Para um lançamento do grupo, abra Grupo, marque quem participa e clique num lançamento.',
          'Clique em Revelar num cartão quando chegar o momento.',
        ],
      },
      cards: {
        heading: 'O que o Mestre vê',
        points: [
          'Cada lançamento é enviado como um verdadeiro /sr ou /ssr, por isso nos jogos que os têm o Mestre vê o cartão secreto do próprio Roll20.',
          'Quando há algo que o cartão do Roll20 não consegue mostrar (uma CD, sucesso ou falha, um lançamento de grupo, um teste contra a morte), segue-se uma curta linha para o Mestre com o resultado e um botão Revelar.',
          'Nos jogos no cliente Legacy do Roll20, os lançamentos secretos não aparecem de todo, por isso o GMEyesOnly envia o seu próprio cartão com o lançamento. Até a verificação ser feita, também envia o seu próprio cartão, para que nada se perca.',
          'Um jogador que faz um lançamento secreto vê «Enviou um lançamento secreto ao Mestre», como no Roll20. Um lançamento supersecreto não mostra nada ao jogador.',
          'Os lançamentos secretos escritos à mão, ou feitos com o lançador de dados do Roll20 ou com as Reações dos tokens, também ficam registados.',
        ],
      },
      players: {
        heading: 'Jogadores',
        points: [
          'Os jogadores lançam pelas personagens que controlam, a partir de !eyesonly ou do Tabuleiro de dados secreto.',
          'Os jogadores fazem lançamentos secretos; os supersecretos são para o Mestre, a menos que «Jogadores podem fazer lançamentos supersecretos» esteja ligado.',
          'Os modificadores vêm da ficha, por isso os jogadores não precisam de saber os nomes dos atributos.',
        ],
      },
      group: {
        heading: 'Lançamentos de grupo',
        points: [
          'O folheto Grupo lista cada personagem de jogador (controlada por um jogador, ou personagem de jogador segundo a ficha) com uma caixa. Clique num nome para o marcar ou desmarcar; Todos, Nenhum e Página dos jogadores definem todos de uma vez.',
          'Clique num lançamento no folheto Grupo, ou em Lançamento de grupo no menu, para lançar por todos os marcados. Um cartão de grupo mostra cada total e sucesso ou falha.',
          'Revelar a cada jogador, Revelar a todos, ou revelar uma linha de cada vez. Com Revelar a cada jogador, cada jogador vê só o seu próprio lançamento e o Mestre recebe um único resumo.',
          'Selecionar vários tokens e lançar também cria um cartão de grupo.',
          'A Perceção passiva e os outros valores passivos não precisam de dados.',
        ],
      },
      deathSaves: {
        heading: 'Testes contra a morte',
        points: [
          'Testes contra a morte de D&D 5e: 10 ou mais é sucesso, um 1 natural conta como duas falhas, um 20 natural traz a personagem de volta com 1 ponto de vida. Três sucessos: estável; três falhas: morta.',
          'Com «Registar testes contra a morte» ligado, o GMEyesOnly marca as caixas da ficha, e o DeathTracker ou o HealthColors contam-nas como habitualmente. O jogador que está a morrer pode ver as caixas na sua ficha.',
          'Com o DeathTracker instalado, o Mestre recebe um botão de teste contra a morte quando uma personagem de jogador começa a morrer, e !eyesonly deathsaves lança por todos os que estão a morrer.',
          'Pathfinder 2e: o teste de recuperação usa CD 10 + o valor de A Morrer; altere A Morrer na ficha depois.',
        ],
      },
      trays: {
        heading: 'Tabuleiros de dados',
        points: [
          'O Tabuleiro de dados supersecreto (só o Mestre) e o Tabuleiro de dados secreto estão dispostos como o lançador de dados do Roll20: um clique lança de 1 a 6 de qualquer dado.',
          'O lançador de dados do Roll20 não tem separador Supersecreto; o Tabuleiro de dados supersecreto preenche essa lacuna.',
          'O Tabuleiro de dados secreto só chega aos jogadores quando «Jogadores recebem o Tabuleiro de dados secreto» está ligado.',
          'Os botões por baixo da grelha abrem o menu de lançamentos para o token selecionado.',
        ],
      },
      triggers: {
        heading: 'Gatilhos de armadilha',
        points: [
          'Selecione um token (um token escondido na camada do Mestre funciona bem) e execute !eyesonly trigger set save dex --dc 13.',
          'Quando o token de uma personagem de jogador para dentro dele, o GMEyesOnly lança de forma supersecreta por ela e sussurra o resultado ao Mestre.',
          '--once each: cada personagem lança uma vez; --once first: só a primeira personagem; --once always: sempre que um token entra.',
          '--radius 2 usa um círculo de 2 quadrados da grelha à volta do gatilho em vez do seu próprio tamanho.',
          'Os movimentos feitos com o TokenMod também são detetados.',
        ],
      },
      systems: {
        heading: 'Sistemas de jogo',
        points: [
          'D&D 5e, fichas de 2014 e 2024: testes de resistência, testes de habilidade, as 18 perícias, Perceção, Investigação e Intuição passivas, testes contra a morte, iniciativa e concentração, com vantagem e desvantagem.',
          'Pathfinder 2e (ficha do Roll20): testes de resistência, Perceção, perícias e todos os Conhecimentos, testes simples e testes de recuperação, com quatro graus de sucesso.',
          'Genérico: d20 + modificador, d100 abaixo de um alvo, 2d6, 3d6 e X em 6, para qualquer jogo sem suporte de ficha.',
          'Automático escolhe pela ficha de cada personagem; a definição Sistema de jogo fixa um para todo o jogo.',
        ],
      },
      handouts: {
        heading: 'Folhetos',
        colName: 'Folheto',
        colDesc: 'Para que serve',
        party: 'Só o Mestre: caixas para lançamentos de grupo, e os botões de lançamento de grupo.',
        superTray: 'Só o Mestre: grelha de dados para lançamentos supersecretos.',
        tray: 'Grelha de dados para lançamentos secretos; nos diários dos jogadores quando o Mestre o permite.',
        log: 'Só o Mestre: os lançamentos secretos mais recentes, com botões Revelar.',
        deck: 'Só o Mestre: botões para cada comando.',
      },
      mods: {
        heading: 'Trabalhar com outros Mods',
        points: [
          'DeathTracker: botões de teste contra a morte para quem está a morrer, e os testes contra a morte na ficha são contados de imediato.',
          'HealthColors: os testes contra a morte escritos na ficha são contados como habitualmente.',
          'TokenMod: os tokens de gatilho detetam os movimentos feitos com o TokenMod.',
          'Outros Mods podem lançar em segredo através de GMEyesOnly.roll() e ouvir cada lançamento com GMEyesOnly.onRoll(); veja o README.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Cada comando começa por !eyesonly. Opções: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        intro: 'Altere as definições com !eyesonly set, ou a partir do botão Definições.',
        colKey: 'Chave',
        colName: 'Definição',
        colDesc: 'O que faz',
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'Não aparece nenhum cartão secreto do Roll20: o jogo pode estar no cliente Legacy. Execute a verificação (!eyesonly check); o GMEyesOnly passa então a enviar os seus próprios cartões.',
          'Um modificador aparece como +0: a ficha não tem esse valor. O cartão diz «Não encontrado na ficha».',
          'As fichas de D&D 2024 precisam da sandbox que suporta getSheetItem (servidor da API v1.5 ou Experimental).',
          'O Roll20 pode ainda tocar o som do chat quando chega um lançamento supersecreto.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha o idioma com !eyesonly set language <código>.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
        switch: 'Clique num código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        maintainer: 'Escrito por',
        thanks: 'Obrigado ao Hellion pela ideia.',
      },
    },
  };

  const TRANSLATION$5 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Rolagem secreta',
      secretRoll: 'Rolagem secreta',
      superSecretRoll: 'Rolagem supersecreta',
      revealed: 'Rolagem secreta revelada',
      group: 'Rolagem em grupo: {roll}',
      groupRevealed: 'Rolagem em grupo revelada: {roll}',
      check: 'Verificação de rolagens secretas',
      deathSave: 'Teste contra a morte',
      trigger: 'Gatilho',
      triggers: 'Gatilhos',
      settings: 'Configurações do GMEyesOnly',
      status: 'Status do GMEyesOnly',
      help: 'Comandos do GMEyesOnly',
      party: 'Grupo',
      log: 'Registro de rolagens secretas',
      trays: 'Bandejas de dados',
      journal: 'Folhetos',
    },
    welcome: {
      body: '**GMEyesOnly {version}** está pronto. Abra o menu para fazer rolagens secretas, ou execute a verificação para saber se este jogo mostra os cartões de rolagem secreta do próprio Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    menu: {
      rolls: 'Rolagens secretas',
      tools: 'Ferramentas',
      pickCharacter: 'Quem vai rolar?',
      noCharacters:
        'Você não controla nenhum personagem. Selecione um token que você controla, ou peça ao Mestre.',
      rollingFor: 'Rolando por **{who}**.',
      optionsFor: '**{roll}** por **{who}**.',
      theParty: 'o grupo',
      pack: 'Rolagens de: {pack}',
    },
    groups: {
      save: 'Testes de resistência',
      ability: 'Testes de habilidade',
      skill: 'Perícias',
      passive: 'Passivas',
      other: 'Contra a morte e outros',
      check: 'Dados',
      flat: 'Testes simples',
    },
    rollLabels: {
      save: 'Resistência de {name}',
      ability: 'Teste de {name}',
      lore: 'Saber: {name}',
    },
    rollNames: {
      str: 'Força',
      dex: 'Destreza',
      con: 'Constituição',
      int: 'Inteligência',
      wis: 'Sabedoria',
      cha: 'Carisma',
      acrobatics: 'Acrobacia',
      animal_handling: 'Adestrar Animais',
      arcana: 'Arcanismo',
      athletics: 'Atletismo',
      deception: 'Enganação',
      history: 'História',
      insight: 'Intuição',
      intimidation: 'Intimidação',
      investigation: 'Investigação',
      medicine: 'Medicina',
      nature: 'Natureza',
      perception: 'Percepção',
      performance: 'Atuação',
      persuasion: 'Persuasão',
      religion: 'Religião',
      sleight_of_hand: 'Prestidigitação',
      stealth: 'Furtividade',
      survival: 'Sobrevivência',
      crafting: 'Manufatura',
      diplomacy: 'Diplomacia',
      occultism: 'Ocultismo',
      society: 'Sociedade',
      thievery: 'Ladroagem',
      fortitude: 'Fortitude',
      reflex: 'Reflexos',
      will: 'Vontade',
      passive_perception: 'Percepção passiva',
      passive_investigation: 'Investigação passiva',
      passive_insight: 'Intuição passiva',
      death: 'Teste contra a morte',
      initiative: 'Iniciativa',
      concentration: 'Concentração',
      flat_concealed: 'Teste simples (oculto, CD 5)',
      flat_hidden: 'Teste simples (escondido, CD 11)',
      flat_persistent: 'Teste simples (dano persistente, CD 15)',
      flat_custom: 'Teste simples',
      recovery: 'Teste de recuperação',
      check_d20: 'd20 + modificador',
      check_d100: 'd100 abaixo do alvo',
      check_2d6: '2d6 + modificador',
      check_3d6: '3d6 abaixo do alvo',
      check_xin6: 'X em 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Vantagem',
      dis: 'Desvantagem',
    },
    modes: {
      sr: 'Secreta',
      ssr: 'Supersecreta',
      ssrShort: 'super',
    },
    outcomes: {
      critSuccess: 'Sucesso crítico',
      success: 'Sucesso',
      failure: 'Falha',
      critFailure: 'Falha crítica',
      revive: '20 natural: de pé outra vez',
      twoFailures: '1 natural: duas falhas',
    },
    flags: {
      nat20: '20 natural',
      nat1: '1 natural',
    },
    card: {
      character: 'Personagem',
      roll: 'Rolagem',
      dice: 'Dados',
      modifier: 'Modificador',
      total: 'Total',
      dc: 'CD',
      dcValue: 'CD {dc}',
      passive: 'Passiva',
      noDice: 'Sem dados: o valor da ficha',
      noResult: 'O Roll20 não retornou um resultado. Tente de novo, ou confira os dados.',
      notOnSheet: 'Não encontrado na ficha: rolado com +0.',
      supportUnknown:
        'Este cartão está aqui porque o cartão secreto do próprio Roll20 pode não aparecer neste jogo.',
      revealedTo: 'Mostrada a {count} jogador(es).',
      revealedNobody: 'Nenhum jogador controla este personagem, então só o Mestre viu.',
    },
    player: {
      sent: 'Você enviou uma rolagem secreta ao Mestre',
    },
    group: {
      passes: '{passes} de {total} passaram.',
      skipped: 'Essa rolagem não existe para: {names}',
      revealedTo: 'Mostrada aos jogadores de: {names}',
      revealedNobody: 'Nenhum jogador controla: {names}',
    },
    death: {
      prompt: '**{name}** está morrendo.',
      count: 'Testes contra a morte: **{s}** sucessos, **{f}** falhas.',
      stable: '**{name}** está estável.',
      dead: '**{name}** morreu.',
      revive: '**{name}** tirou um 20 natural e recupera 1 ponto de vida.',
      written: 'Anotado na ficha.',
      notWritten: 'Não anotado na ficha (configuração "Registrar testes contra a morte").',
      nobody: 'Ninguém está morrendo. Selecione tokens para rolar testes contra a morte por eles.',
      recovered: '**{name}** não está mais morrendo (Morrendo {from} → 0).',
      dyingNow: '**{name}**: Morrendo {from} → {to}.',
      recoveryManual: 'Altere o valor de Morrendo na ficha.',
    },
    check: {
      intro:
        'Clique no botão abaixo. Ele envia uma pequena rolagem secreta **do seu próprio navegador**, que mostra se este jogo tem as rolagens secretas do Roll20.',
      legacyHint:
        'Se o Roll20 disser **Unrecognized command**, este jogo está no cliente Legacy: clique em **Cliente Legacy**. O GMEyesOnly passa então a enviar sempre o próprio cartão.',
      works:
        'As rolagens secretas funcionam neste jogo. O GMEyesOnly agora deixa os cartões para o Roll20 e só acrescenta CD, resultado e Revelar quando há algo a acrescentar.',
      learned:
        'Uma rolagem secreta digitada neste jogo chegou ao GMEyesOnly, então os cartões secretos do próprio Roll20 aparecem aqui. O GMEyesOnly vai parar de repeti-los.',
      recorded: 'Suporte a rolagens secretas: **{status}**.',
      status: 'Suporte a rolagens secretas: **{status}**.',
    },
    support: {
      unknown: 'ainda não verificado',
      yes: 'o Roll20 mostra cartões secretos',
      no: 'Cliente Legacy: o GMEyesOnly mostra os próprios cartões',
      since: '{status} (desde {date})',
    },
    party: {
      title: 'Grupo',
      intro:
        'Marque quem participa das rolagens em grupo e escolha uma rolagem abaixo. Cada rolagem pede uma CD (deixe vazio para nenhuma).',
      none: 'Ainda não há personagens de jogadores: um personagem conta quando um jogador o controla ou a ficha dele é uma ficha de personagem de jogador.',
      mode: 'As rolagens em grupo são',
      packNote: 'Rolagens de: {pack}',
      open: 'A lista do grupo e os botões de rolagem em grupo estão no folheto:',
    },
    tray: {
      title: 'Bandeja de dados secreta',
      superTitle: 'Bandeja de dados supersecreta',
      intro:
        'Clique para rolar em segredo: o Mestre vê o resultado; você vê "Você enviou uma rolagem secreta ao Mestre".',
      superIntro:
        'Rolagens supersecretas: ninguém além do Mestre sabe que aconteceram. O Rolador de Dados do próprio Roll20 não tem aba Supersecreta.',
      advantage: 'Vantagem',
      disadvantage: 'Desvantagem',
      modifier: '+ modificador',
      custom: 'Outros dados…',
      forSelected: 'Rolar pelo token selecionado',
      shared: 'Os jogadores podem ver a Bandeja de dados secreta.',
      notShared:
        'Só o Mestre vê as bandejas. Ative "Jogadores recebem a Bandeja de dados secreta" para compartilhar a secreta.',
    },
    log: {
      title: 'Registro de rolagens secretas',
      subtitle: 'mais recentes primeiro, até {count}',
      empty: 'Ainda não há rolagens secretas.',
      time: 'Hora (UTC)',
      who: 'Quem',
      roll: 'Rolagem',
      total: 'Total',
      dc: 'CD',
      outcome: 'Resultado',
      revealed: 'Revelada',
      yes: 'sim',
    },
    trigger: {
      set: '{count} gatilho(s) definido(s).',
      cleared: '{count} gatilho(s) removido(s).',
      reset: '{count} gatilho(s) pronto(s) de novo.',
      none: 'Ainda não há gatilhos.',
      howTo:
        'Selecione um token (um escondido na camada do Mestre funciona bem) e depois: !eyesonly trigger set save dex --dc 13',
      fired: 'Gatilho: **{area}**',
      noRoll: '**{name}** ativou um gatilho, mas a ficha não tem a rolagem "{roll}".',
      unnamed: 'gatilho sem nome',
      spent: 'usado',
      once_each: 'uma vez por personagem',
      once_first: 'só o primeiro personagem',
      once_always: 'sempre',
      firedCount: 'rolou {count}×',
    },
    status: {
      version: 'Versão',
      support: 'Suporte a rolagens secretas',
      pack: 'Sistema',
      partyPack: 'Rolagens do grupo de',
      triggers: 'Gatilhos',
      mods: 'Outros Mods encontrados',
      noMods: 'nenhum',
    },
    journal: {
      rebuilt:
        'Folhetos de Ajuda, Painel de comandos, Grupo, Registro e Bandeja de dados recriados.',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
    },
    prompts: {
      dc: 'CD (vazio para nenhuma)',
      modifier: 'Modificador extra',
      dice: 'Dados (por exemplo 2d6+1)',
    },
    buttons: {
      menu: 'Menu',
      rollSelected: 'Rolar pelos selecionados',
      groupRoll: 'Rolagem em grupo',
      party: 'Grupo',
      deathSaves: 'Testes contra a morte',
      deathSave: 'Teste contra a morte secreto',
      deathSaveSuper: 'Supersecreto',
      dice: 'Dados',
      diceSecret: 'Dados secretos',
      diceSuper: 'Dados supersecretos',
      trays: 'Bandejas de dados',
      log: 'Registro',
      triggers: 'Gatilhos',
      triggerReset: 'Reiniciar todos os gatilhos',
      settings: 'Configurações',
      help: 'Ajuda',
      status: 'Status',
      check: 'Verificar',
      checkNow: 'Verificar rolagens secretas',
      legacy: 'Cliente Legacy',
      works: 'Funcionou',
      reveal: 'Revelar',
      revealShort: 'Revelar',
      revealAll: 'Revelar a todos',
      revealAllPlayers: 'Revelar a cada jogador',
      reroll: 'Rolar de novo',
      extraMod: '+ modificador',
      back: 'Voltar',
      all: 'Todos',
      none: 'Nenhum',
      playersPage: 'Página dos jogadores',
      clearLog: 'Limpar registro',
      reset: 'Reiniciar',
      remove: 'Remover',
      hideReady: 'Ocultar ao carregar',
    },
    errors: {
      internal: 'Algo deu errado. O console da API tem os detalhes.',
      gmOnly: 'Só o Mestre pode fazer isso.',
      noTarget: 'Quem vai rolar?',
      noTargetHint: 'Selecione um token que você controla, ou abra o menu com !eyesonly.',
      rollUsage: 'Diga qual rolagem: um grupo e uma rolagem.',
      unknownRoll: 'Rolagem desconhecida: {roll}',
      unknownRollHint: 'Abra o menu com !eyesonly para ver as rolagens desta ficha.',
      unknownGroup: 'Tipo de rolagem desconhecido: {group}',
      badDice: 'Não é possível rolar esses dados: {dice}',
      badDiceHint: 'Use dados como 1d20+3, 2d20kh1, 4d6 ou 3dF.',
      badSetting: 'Não é possível definir {key} como "{value}".',
      badSettingHint: 'Abra as configurações com !eyesonly set.',
      badSupport: 'Use: !eyesonly support yes, no ou unknown.',
      rollGone: 'Essa rolagem não está mais guardada.',
      cannotReroll: 'Essa rolagem não pode ser rolada de novo.',
      nobodyRolled: 'Ninguém pôde fazer essa rolagem.',
      nobodyRolledHint: 'Marque membros do grupo no folheto Grupo (!eyesonly party).',
      noDeathSave: '{name} não tem teste contra a morte nesta ficha.',
      triggerUsage: 'Selecione o(s) token(s) de gatilho e diga qual rolagem.',
      unknownCommand: 'Comando desconhecido: {command}',
      groupDeath:
        'Testes contra a morte são rolados por quem está morrendo: use Testes contra a morte.',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos menus, cartões e folhetos.',
      },
      pack: {
        label: 'Sistema de jogo',
        desc: 'Quais rolagens os menus oferecem. Automático escolhe pela ficha de cada personagem.',
        options: {
          auto: 'Automático (pela ficha)',
          generic: 'Dados genéricos',
          dnd5e: 'D&D 5e (2014 e 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Rolagem padrão',
        desc: 'Secreta ou supersecreta, para rolagens que não indicam.',
        options: { sr: 'Secreta', ssr: 'Supersecreta' },
      },
      playerSuperSecret: {
        label: 'Jogadores podem fazer rolagens supersecretas',
        desc: 'Desligado: os jogadores só fazem rolagens secretas, pois um jogador que sabe que houve uma rolagem anula uma supersecreta.',
      },
      askDc: {
        label: 'Pedir uma CD',
        desc: 'Em cada rolagem, só em rolagens em grupo, ou nunca. Só o Mestre é perguntado.',
        options: { always: 'Cada rolagem', group: 'Rolagens em grupo', never: 'Nunca' },
      },
      askOptions: {
        label: 'Mostrar a etapa de opções',
        desc: 'Vantagem, modificador extra, secreta ou supersecreta antes de cada rolagem. Desligado: rola na hora.',
      },
      revealEvery: {
        label: 'Botão Revelar em cada rolagem',
        desc: 'Acrescenta uma linha para o Mestre com Revelar mesmo sem CD (jogos em que o Roll20 mostra o próprio cartão).',
      },
      revealTo: {
        label: 'Revelar mostra para',
        desc: 'Quem rolou e os jogadores do personagem, ou todo mundo.',
        options: { roller: 'Quem rolou', all: 'Todo mundo' },
      },
      showDcOnReveal: {
        label: 'Mostrar a CD ao revelar',
        desc: 'Inclui a CD e o resultado quando uma rolagem é revelada.',
      },
      groupRoll20Cards: {
        label: 'Rolagens em grupo mostram cartões do Roll20',
        desc: 'Desligado: uma rolagem em grupo envia um cartão de grupo em vez de um cartão do Roll20 por personagem.',
      },
      playerTray: {
        label: 'Jogadores recebem a Bandeja de dados secreta',
        desc: 'Coloca o folheto Bandeja de dados secreta no diário de cada jogador.',
      },
      logSize: {
        label: 'Tamanho do registro',
        desc: 'Quantas rolagens o Registro de rolagens secretas mostra.',
      },
      deathSaveRecord: {
        label: 'Registrar testes contra a morte',
        desc: 'D&D 5e: marca as caixas de teste contra a morte na ficha, para que o DeathTracker ou o HealthColors as contem. O jogador que está morrendo pode ver as caixas.',
        options: { sheet: 'Na ficha', off: 'Só o cartão' },
      },
      deathSavePrompt: {
        label: 'Avisar quando um PJ está morrendo',
        desc: 'Com o DeathTracker: sussurra ao Mestre um botão de teste contra a morte quando um personagem de jogador começa a morrer.',
      },
      deathSaveTurn: {
        label: 'Avisar no início do turno dele',
        desc: 'Com o DeathTracker: sussurra ao Mestre um botão de teste contra a morte quando chega o turno de um personagem que está morrendo.',
      },
      triggerOnce: {
        label: 'Os gatilhos rolam',
        desc: 'O padrão para gatilhos novos.',
        options: {
          each: 'Uma vez por personagem',
          first: 'Só o primeiro personagem',
          always: 'Sempre',
        },
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Configurações sempre que o sandbox da API inicia.',
      },
    },
    help: {
      menu: 'Abre o menu.',
      roll: 'Rola pelo(s) token(s) selecionado(s) ou pelo seu personagem, ex.: "roll skill stealth --dc 15 --ssr".',
      ids: 'Rola por estes tokens ou personagens em vez dos selecionados.',
      dice: 'Rola dados simples em segredo, ex.: "dice 2d6+1 --ssr".',
      group:
        'Mestre: rola por cada membro do grupo marcado; um cartão de grupo com sucesso ou falha.',
      party: 'Mestre: abre o folheto Grupo para marcar quem participa das rolagens em grupo.',
      deathsaves:
        'Mestre: testes contra a morte secretos para todos que estão morrendo (DeathTracker), ou para os tokens selecionados.',
      reveal: 'Mestre: mostra uma rolagem secreta para quem rolou, ou para todos com "all".',
      reroll: 'Mestre: rola de novo com as mesmas escolhas.',
      log: 'Mestre: abre o folheto Registro de rolagens secretas ("clear" o esvazia).',
      tray: 'Mestre: cria os folhetos Bandeja de dados secreta e Bandeja de dados supersecreta.',
      triggerSet: 'Mestre: transforma o(s) token(s) selecionado(s) em gatilho de armadilha.',
      trigger: 'Mestre: remove, lista ou reinicia gatilhos.',
      check: 'Mestre: verifica se este jogo mostra os cartões secretos do próprio Roll20.',
      set: 'Mestre: mostra ou altera as configurações.',
      status: 'Mestre: versão, suporte a rolagens secretas e outros Mods encontrados.',
      journal: 'Mestre: recria os folhetos.',
      help: 'Mostra esta lista.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      rollsDesc:
        'Rolagens secretas pelos tokens selecionados, pelo grupo ou por quem está morrendo.',
      diceTitle: 'Dados',
      diceDesc: 'Dados simples, secretos ou supersecretos, e as bandejas de dados.',
      partyTitle: 'Grupo e registro',
      partyDesc: 'Quem participa das rolagens em grupo, e todas as rolagens secretas até agora.',
      triggersTitle: 'Gatilhos',
      triggersDesc: 'Tokens de armadilha que rolam por quem pisa neles.',
      toolsDesc: 'Configurações, a verificação de rolagens secretas, status e ajuda.',
      footer: 'As instruções completas estão no folheto "{help}".',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Rolagens secretas e supersecretas para qualquer jogo',
      footer: 'Os botões de cada comando estão no folheto "{deck}".',
      overview: {
        heading: 'Visão geral',
        body: 'O GMEyesOnly facilita as Rolagens Secretas (/sr) e Supersecretas (/ssr) do Roll20: menus de testes de resistência, testes de habilidade, perícias e testes contra a morte leem o modificador da ficha, o Mestre vê sucesso ou falha contra uma CD, as rolagens podem ser reveladas depois e um registro guarda todas elas. Inclui rolagens em grupo, bandejas de dados e gatilhos de armadilha. Funciona com qualquer jogo: D&D 5e (fichas de 2014 e 2024) e Pathfinder 2e têm suas rolagens embutidas, e dados simples funcionam em qualquer lugar.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Digite !eyesonly (ou abra o Painel de comandos) e clique em Verificar. A verificação mostra se este jogo tem os cartões de rolagem secreta do Roll20.',
          'Selecione um token e clique em Rolar pelos selecionados: escolha um tipo de rolagem, depois a rolagem e depois as opções.',
          'Os jogadores digitam !eyesonly para rolar pelos próprios personagens.',
          'Para uma rolagem do grupo, abra Grupo, marque quem participa e clique em uma rolagem.',
          'Clique em Revelar em um cartão quando chegar a hora.',
        ],
      },
      cards: {
        heading: 'O que o Mestre vê',
        points: [
          'Cada rolagem é enviada como um /sr ou /ssr de verdade, então nos jogos que os têm o Mestre vê o cartão secreto do próprio Roll20.',
          'Quando há algo que o cartão do Roll20 não consegue mostrar (uma CD, sucesso ou falha, uma rolagem em grupo, um teste contra a morte), uma linha curta para o Mestre vem logo depois com o resultado e um botão Revelar.',
          'Nos jogos no cliente Legacy do Roll20, as rolagens secretas não aparecem de jeito nenhum, então o GMEyesOnly envia o próprio cartão com a rolagem. Até a verificação ser feita, ele também envia o próprio cartão, para que nada se perca.',
          'Um jogador que faz uma rolagem secreta vê "Você enviou uma rolagem secreta ao Mestre", como no Roll20. Uma rolagem supersecreta não mostra nada ao jogador.',
          'Rolagens secretas digitadas à mão, ou feitas com o Rolador de Dados do Roll20 ou com as Reações de tokens, também são registradas.',
        ],
      },
      players: {
        heading: 'Jogadores',
        points: [
          'Os jogadores rolam pelos personagens que controlam, pelo !eyesonly ou pela Bandeja de dados secreta.',
          'Os jogadores fazem rolagens secretas; as supersecretas são para o Mestre, a menos que "Jogadores podem fazer rolagens supersecretas" esteja ligado.',
          'Os modificadores vêm da ficha, então os jogadores não precisam saber os nomes dos atributos.',
        ],
      },
      group: {
        heading: 'Rolagens em grupo',
        points: [
          'O folheto Grupo lista cada personagem de jogador (controlado por um jogador, ou personagem de jogador segundo a ficha) com uma caixa de marcação. Clique em um nome para marcar ou desmarcar; Todos, Nenhum e Página dos jogadores definem todos de uma vez.',
          'Clique em uma rolagem no folheto Grupo, ou em Rolagem em grupo no menu, para rolar por todos os marcados. Um cartão de grupo mostra cada total e sucesso ou falha.',
          'Revelar a cada jogador, Revelar a todos, ou revelar uma linha de cada vez. Com Revelar a cada jogador, cada jogador vê só a própria rolagem e o Mestre recebe um único resumo.',
          'Selecionar vários tokens e rolar também cria um cartão de grupo.',
          'Percepção passiva e os outros valores passivos não precisam de dados.',
        ],
      },
      deathSaves: {
        heading: 'Testes contra a morte',
        points: [
          'Testes contra a morte de D&D 5e: 10 ou mais é sucesso, um 1 natural conta como duas falhas, um 20 natural traz o personagem de volta com 1 ponto de vida. Três sucessos: estável; três falhas: morto.',
          'Com "Registrar testes contra a morte" ligado, o GMEyesOnly marca as caixas da ficha, e o DeathTracker ou o HealthColors as contam normalmente. O jogador que está morrendo pode ver as caixas na ficha.',
          'Com o DeathTracker instalado, o Mestre recebe um botão de teste contra a morte quando um personagem de jogador começa a morrer, e !eyesonly deathsaves rola por todos que estão morrendo.',
          'Pathfinder 2e: o teste de recuperação usa CD 10 + o valor de Morrendo; altere Morrendo na ficha depois.',
        ],
      },
      trays: {
        heading: 'Bandejas de dados',
        points: [
          'A Bandeja de dados supersecreta (só o Mestre) e a Bandeja de dados secreta seguem o layout do Rolador de Dados do Roll20: um clique rola de 1 a 6 de qualquer dado.',
          'O Rolador de Dados do Roll20 não tem aba Supersecreta; a Bandeja de dados supersecreta preenche essa lacuna.',
          'A Bandeja de dados secreta só chega aos jogadores quando "Jogadores recebem a Bandeja de dados secreta" está ligado.',
          'Os botões abaixo da grade abrem o menu de rolagens para o token selecionado.',
        ],
      },
      triggers: {
        heading: 'Gatilhos de armadilha',
        points: [
          'Selecione um token (um token escondido na camada do Mestre funciona bem) e execute !eyesonly trigger set save dex --dc 13.',
          'Quando o token de um personagem de jogador para dentro dele, o GMEyesOnly rola de forma supersecreta por ele e sussurra o resultado ao Mestre.',
          '--once each: cada personagem rola uma vez; --once first: só o primeiro personagem; --once always: toda vez que um token entra.',
          '--radius 2 usa um círculo de 2 quadrados da grade ao redor do gatilho em vez do tamanho dele.',
          'Os movimentos feitos com o TokenMod também são detectados.',
        ],
      },
      systems: {
        heading: 'Sistemas de jogo',
        points: [
          'D&D 5e, fichas de 2014 e 2024: testes de resistência, testes de habilidade, as 18 perícias, Percepção, Investigação e Intuição passivas, testes contra a morte, iniciativa e concentração, com vantagem e desvantagem.',
          'Pathfinder 2e (ficha do Roll20): testes de resistência, Percepção, perícias e todos os Conhecimentos, testes simples e testes de recuperação, com quatro graus de sucesso.',
          'Genérico: d20 + modificador, d100 abaixo de um alvo, 2d6, 3d6 e X em 6, para qualquer jogo sem suporte de ficha.',
          'Automático escolhe pela ficha de cada personagem; a configuração Sistema de jogo fixa um para o jogo inteiro.',
        ],
      },
      handouts: {
        heading: 'Folhetos',
        colName: 'Folheto',
        colDesc: 'Para que serve',
        party:
          'Só o Mestre: caixas de marcação para rolagens em grupo, e os botões de rolagem em grupo.',
        superTray: 'Só o Mestre: grade de dados para rolagens supersecretas.',
        tray: 'Grade de dados para rolagens secretas; nos diários dos jogadores quando o Mestre permite.',
        log: 'Só o Mestre: as rolagens secretas mais recentes, com botões Revelar.',
        deck: 'Só o Mestre: botões para cada comando.',
      },
      mods: {
        heading: 'Trabalhando com outros Mods',
        points: [
          'DeathTracker: botões de teste contra a morte para quem está morrendo, e os testes contra a morte na ficha são contados na hora.',
          'HealthColors: os testes contra a morte anotados na ficha são contados normalmente.',
          'TokenMod: os tokens de gatilho detectam os movimentos feitos com o TokenMod.',
          'Outros Mods podem rolar em segredo por meio de GMEyesOnly.roll() e ouvir cada rolagem com GMEyesOnly.onRoll(); veja o README.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Todo comando começa com !eyesonly. Opções: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        intro: 'Altere as configurações com !eyesonly set, ou pelo botão Configurações.',
        colKey: 'Chave',
        colName: 'Configuração',
        colDesc: 'O que faz',
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'Nenhum cartão secreto do Roll20 aparece: o jogo pode estar no cliente Legacy. Execute a verificação (!eyesonly check); o GMEyesOnly passa então a enviar os próprios cartões.',
          'Um modificador aparece como +0: a ficha não tem esse valor. O cartão diz "Não encontrado na ficha".',
          'As fichas de D&D 2024 precisam do sandbox que suporta getSheetItem (servidor da API v1.5 ou Experimental).',
          'O Roll20 ainda pode tocar o som do chat quando chega uma rolagem supersecreta.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha o idioma com !eyesonly set language <código>.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
        switch: 'Clique em um código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        maintainer: 'Escrito por',
        thanks: 'Obrigado ao Hellion pela ideia.',
      },
    },
  };

  const TRANSLATION$4 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Тайный бросок',
      secretRoll: 'Тайный бросок',
      superSecretRoll: 'Сверхтайный бросок',
      revealed: 'Тайный бросок раскрыт',
      group: 'Групповой бросок: {roll}',
      groupRevealed: 'Групповой бросок раскрыт: {roll}',
      check: 'Проверка тайных бросков',
      deathSave: 'Спасбросок от смерти',
      trigger: 'Триггер',
      triggers: 'Триггеры',
      settings: 'Настройки GMEyesOnly',
      status: 'Состояние GMEyesOnly',
      help: 'Команды GMEyesOnly',
      party: 'Группа',
      log: 'Журнал тайных бросков',
      trays: 'Лотки для кубиков',
      journal: 'Раздаточные материалы',
    },
    welcome: {
      body: '**GMEyesOnly {version}** готов. Откройте меню, чтобы делать тайные броски, или запустите проверку, чтобы узнать, показывает ли эта игра собственные карточки тайных бросков Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    menu: {
      rolls: 'Тайные броски',
      tools: 'Инструменты',
      pickCharacter: 'Кто бросает?',
      noCharacters:
        'Вы не управляете ни одним персонажем. Выберите свой токен или спросите Мастера.',
      rollingFor: 'Бросок за: **{who}**.',
      optionsFor: '**{roll}** за: **{who}**.',
      theParty: 'группа',
      pack: 'Броски из: {pack}',
    },
    groups: {
      save: 'Спасброски',
      ability: 'Проверки характеристик',
      skill: 'Навыки',
      passive: 'Пассивные',
      other: 'Спасбросок от смерти и прочее',
      check: 'Кубики',
      flat: 'Чистые проверки',
    },
    rollLabels: {
      save: 'Спасбросок: {name}',
      ability: 'Проверка: {name}',
      lore: 'Знания: {name}',
    },
    rollNames: {
      str: 'Сила',
      dex: 'Ловкость',
      con: 'Телосложение',
      int: 'Интеллект',
      wis: 'Мудрость',
      cha: 'Харизма',
      acrobatics: 'Акробатика',
      animal_handling: 'Уход за животными',
      arcana: 'Магия',
      athletics: 'Атлетика',
      deception: 'Обман',
      history: 'История',
      insight: 'Проницательность',
      intimidation: 'Запугивание',
      investigation: 'Анализ',
      medicine: 'Медицина',
      nature: 'Природа',
      perception: 'Внимательность',
      performance: 'Выступление',
      persuasion: 'Убеждение',
      religion: 'Религия',
      sleight_of_hand: 'Ловкость рук',
      stealth: 'Скрытность',
      survival: 'Выживание',
      crafting: 'Ремесло',
      diplomacy: 'Дипломатия',
      occultism: 'Оккультизм',
      society: 'Общество',
      thievery: 'Воровство',
      fortitude: 'Стойкость',
      reflex: 'Реакция',
      will: 'Воля',
      passive_perception: 'Пассивная Внимательность',
      passive_investigation: 'Пассивный Анализ',
      passive_insight: 'Пассивная Проницательность',
      death: 'Спасбросок от смерти',
      initiative: 'Инициатива',
      concentration: 'Концентрация',
      flat_concealed: 'Чистая проверка (скрыт, Сл 5)',
      flat_hidden: 'Чистая проверка (спрятан, Сл 11)',
      flat_persistent: 'Чистая проверка (Сл 15, продолжительный урон)',
      flat_custom: 'Чистая проверка',
      recovery: 'Проверка восстановления',
      check_d20: 'd20 + модификатор',
      check_d100: 'd100 ниже цели',
      check_2d6: '2d6 + модификатор',
      check_3d6: '3d6 ниже цели',
      check_xin6: 'X из 6',
    },
    rollModes: {
      normal: 'Обычный',
      adv: 'Преимущество',
      dis: 'Помеха',
    },
    modes: {
      sr: 'Тайный',
      ssr: 'Сверхтайный',
      ssrShort: 'сверх',
    },
    outcomes: {
      critSuccess: 'Критический успех',
      success: 'Успех',
      failure: 'Провал',
      critFailure: 'Критический провал',
      revive: 'Натуральная 20: снова на ногах',
      twoFailures: 'Натуральная 1: два провала',
    },
    flags: {
      nat20: 'натуральная 20',
      nat1: 'натуральная 1',
    },
    card: {
      character: 'Персонаж',
      roll: 'Бросок',
      dice: 'Кубики',
      modifier: 'Модификатор',
      total: 'Итог',
      dc: 'Сл',
      dcValue: 'Сл {dc}',
      passive: 'Пассивное',
      noDice: 'Без кубиков: значение из листа',
      noResult: 'Roll20 не вернул результат. Попробуйте ещё раз или проверьте кубики.',
      notOnSheet: 'Не найдено в листе персонажа: брошено с +0.',
      supportUnknown:
        'Эта карточка здесь, потому что собственная тайная карточка Roll20 может не показываться в этой игре.',
      revealedTo: 'Показано игрокам: {count}.',
      revealedNobody:
        'Этим персонажем не управляет ни один игрок, поэтому это видел только Мастер.',
    },
    player: {
      sent: 'Вы отправили Мастеру тайный бросок',
    },
    group: {
      passes: 'Прошли: {passes} из {total}.',
      skipped: 'Нет такого броска у: {names}',
      revealedTo: 'Показано игрокам персонажей: {names}',
      revealedNobody: 'Ни один игрок не управляет: {names}',
    },
    death: {
      prompt: '**{name}** при смерти.',
      count: 'Спасброски от смерти: успехов **{s}**, провалов **{f}**.',
      stable: '**{name}** в стабильном состоянии.',
      dead: '**{name}** погиб(ла).',
      revive: '**{name}** выбрасывает натуральную 20 и восстанавливает 1 хит.',
      written: 'Записано в лист персонажа.',
      notWritten: 'Не записано в лист персонажа (настройка «Записывать спасброски от смерти»).',
      nobody: 'Никто не при смерти. Выберите токены, чтобы бросить за них спасброски от смерти.',
      recovered: '**{name}** больше не при смерти (Умирающий {from} → 0).',
      dyingNow: '**{name}**: Умирающий {from} → {to}.',
      recoveryManual: 'Измените значение «Умирающий» в листе персонажа.',
    },
    check: {
      intro:
        'Нажмите кнопку ниже. Она отправит крошечный тайный бросок **из вашего собственного браузера**, и станет видно, есть ли в этой игре тайные броски Roll20.',
      legacyHint:
        'Если Roll20 ответит **Unrecognized command**, игра работает на старом клиенте: нажмите **Клиент Legacy**. Тогда GMEyesOnly всегда будет отправлять свою карточку.',
      works:
        'Тайные броски в этой игре работают. Теперь GMEyesOnly оставляет карточки Roll20 и добавляет только Сл, исход и «Раскрыть», когда есть что добавить.',
      learned:
        'Тайный бросок, набранный в этой игре, дошёл до GMEyesOnly, значит собственные тайные карточки Roll20 здесь видны. GMEyesOnly перестанет их дублировать.',
      recorded: 'Поддержка тайных бросков: **{status}**.',
      status: 'Поддержка тайных бросков: **{status}**.',
    },
    support: {
      unknown: 'ещё не проверено',
      yes: 'Roll20 показывает тайные карточки',
      no: 'Клиент Legacy: GMEyesOnly показывает свои карточки',
      since: '{status} (с {date})',
    },
    party: {
      title: 'Группа',
      intro:
        'Отметьте, кто участвует в групповых бросках, затем выберите бросок ниже. Каждый бросок спрашивает Сл (оставьте пустым, если её нет).',
      none: 'Пока нет персонажей игроков: персонаж учитывается, если им управляет игрок или в его листе он указан как персонаж игрока.',
      mode: 'Групповые броски:',
      packNote: 'Броски из: {pack}',
      open: 'Список группы и кнопки групповых бросков находятся в раздаточном материале:',
    },
    tray: {
      title: 'Тайный лоток для кубиков',
      superTitle: 'Сверхтайный лоток для кубиков',
      intro:
        'Нажмите, чтобы бросить тайно: Мастер видит результат, а вы видите «Вы отправили Мастеру тайный бросок».',
      superIntro:
        'Сверхтайные броски: никто, кроме Мастера, не знает, что они были. В собственном Dice Roller Roll20 нет вкладки Super-Secret.',
      advantage: 'Преимущество',
      disadvantage: 'Помеха',
      modifier: '+ модификатор',
      custom: 'Другие кубики…',
      forSelected: 'Бросок за выбранный токен',
      shared: 'Игроки видят Тайный лоток для кубиков.',
      notShared:
        'Лотки видит только Мастер. Включите «Игроки получают Тайный лоток», чтобы поделиться тайным.',
    },
    log: {
      title: 'Журнал тайных бросков',
      subtitle: 'новые сверху, до {count}',
      empty: 'Тайных бросков пока нет.',
      time: 'Время (UTC)',
      who: 'Кто',
      roll: 'Бросок',
      total: 'Итог',
      dc: 'Сл',
      outcome: 'Исход',
      revealed: 'Раскрыт',
      yes: 'да',
    },
    trigger: {
      set: 'Установлено триггеров: {count}.',
      cleared: 'Удалено триггеров: {count}.',
      reset: 'Снова готово триггеров: {count}.',
      none: 'Триггеров пока нет.',
      howTo:
        'Выберите токен (хорошо подходит скрытый на слое Мастера), затем: !eyesonly trigger set save dex --dc 13',
      fired: 'Триггер: **{area}**',
      noRoll: '**{name}** задевает триггер, но в листе персонажа нет броска «{roll}».',
      unnamed: 'безымянный триггер',
      spent: 'израсходован',
      once_each: 'раз на персонажа',
      once_first: 'только первый персонаж',
      once_always: 'каждый раз',
      firedCount: 'бросков: {count}',
    },
    status: {
      version: 'Версия',
      support: 'Поддержка тайных бросков',
      pack: 'Система',
      partyPack: 'Броски группы из',
      triggers: 'Триггеры',
      mods: 'Найденные другие Моды',
      noMods: 'нет',
    },
    journal: {
      rebuilt:
        'Раздаточные материалы «Справка», «Панель команд», «Группа», «Журнал» и «Лоток для кубиков» пересозданы.',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
    },
    prompts: {
      dc: 'Сл (пусто = нет)',
      modifier: 'Доп. модификатор',
      dice: 'Кубики (например 2d6+1)',
    },
    buttons: {
      menu: 'Меню',
      rollSelected: 'Бросок за выбранных',
      groupRoll: 'Групповой бросок',
      party: 'Группа',
      deathSaves: 'Спасброски от смерти',
      deathSave: 'Тайный спасбросок от смерти',
      deathSaveSuper: 'Сверхтайный',
      dice: 'Кубики',
      diceSecret: 'Тайные кубики',
      diceSuper: 'Сверхтайные кубики',
      trays: 'Лотки',
      log: 'Журнал',
      triggers: 'Триггеры',
      triggerReset: 'Сбросить все триггеры',
      settings: 'Настройки',
      help: 'Справка',
      status: 'Состояние',
      check: 'Проверить',
      checkNow: 'Проверить тайные броски',
      legacy: 'Клиент Legacy',
      works: 'Сработало',
      reveal: 'Раскрыть',
      revealShort: 'Раскрыть',
      revealAll: 'Раскрыть всем',
      revealAllPlayers: 'Раскрыть каждому игроку',
      reroll: 'Перебросить',
      extraMod: '+ модификатор',
      back: 'Назад',
      all: 'Все',
      none: 'Никто',
      playersPage: 'Страница игроков',
      clearLog: 'Очистить журнал',
      reset: 'Сбросить',
      remove: 'Удалить',
      hideReady: 'Скрыть при загрузке',
    },
    errors: {
      internal: 'Что-то пошло не так. Подробности в консоли API.',
      gmOnly: 'Это может сделать только Мастер.',
      noTarget: 'Кто бросает?',
      noTargetHint: 'Выберите свой токен или откройте меню командой !eyesonly.',
      rollUsage: 'Укажите бросок: группу и бросок.',
      unknownRoll: 'Неизвестный бросок: {roll}',
      unknownRollHint: 'Откройте меню командой !eyesonly, чтобы увидеть броски для этого листа.',
      unknownGroup: 'Неизвестный вид броска: {group}',
      badDice: 'Эти кубики нельзя бросить: {dice}',
      badDiceHint: 'Используйте кубики вроде 1d20+3, 2d20kh1, 4d6 или 3dF.',
      badSetting: 'Нельзя установить {key} в «{value}».',
      badSettingHint: 'Откройте настройки командой !eyesonly set.',
      badSupport: 'Используйте: !eyesonly support yes, no или unknown.',
      rollGone: 'Этот бросок больше не хранится.',
      cannotReroll: 'Этот бросок нельзя повторить.',
      nobodyRolled: 'Никто не смог сделать этот бросок.',
      nobodyRolledHint: 'Отметьте участников в раздаточном материале «Группа» (!eyesonly party).',
      noDeathSave: 'У {name} в этом листе нет спасброска от смерти.',
      triggerUsage: 'Выберите токен(ы) триггера и укажите бросок.',
      unknownCommand: 'Неизвестная команда: {command}',
      groupDeath: 'Спасброски от смерти делаются за умирающих: используйте «Спасброски от смерти».',
    },
    settings: {
      language: {
        label: 'Язык',
        desc: 'Язык меню, карточек и раздаточных материалов.',
      },
      pack: {
        label: 'Игровая система',
        desc: 'Какие броски предлагают меню. Авто выбирает по листу каждого персонажа.',
        options: {
          auto: 'Авто (по листу)',
          generic: 'Обычные кубики',
          dnd5e: 'D&D 5e (2014 и 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Бросок по умолчанию',
        desc: 'Тайный или сверхтайный, для бросков, где это не указано.',
        options: { sr: 'Тайный', ssr: 'Сверхтайный' },
      },
      playerSuperSecret: {
        label: 'Игроки могут бросать сверхтайно',
        desc: 'Выкл.: игроки делают только тайные броски, ведь игрок, знающий о броске, сводит сверхтайный бросок на нет.',
      },
      askDc: {
        label: 'Спрашивать Сл',
        desc: 'Для каждого броска, только для групповых или никогда. Спрашивают только Мастера.',
        options: { always: 'Каждый бросок', group: 'Групповые броски', never: 'Никогда' },
      },
      askOptions: {
        label: 'Показывать шаг параметров',
        desc: 'Преимущество, доп. модификатор, тайный или сверхтайный перед каждым броском. Выкл.: бросок сразу.',
      },
      revealEvery: {
        label: 'Кнопка «Раскрыть» у каждого броска',
        desc: 'Добавляет строку для Мастера с «Раскрыть», даже без Сл (в играх, где Roll20 показывает свою карточку).',
      },
      revealTo: {
        label: 'Раскрытие показывает',
        desc: 'Бросавшему и игрокам персонажа или всем.',
        options: { roller: 'Бросавшему', all: 'Всем' },
      },
      showDcOnReveal: {
        label: 'Показывать Сл при раскрытии',
        desc: 'Добавлять Сл и исход, когда бросок раскрывается.',
      },
      groupRoll20Cards: {
        label: 'Групповые броски показывают карточки Roll20',
        desc: 'Выкл.: групповой бросок отправляет одну групповую карточку вместо карточки Roll20 на каждого персонажа.',
      },
      playerTray: {
        label: 'Игроки получают Тайный лоток',
        desc: 'Помещает раздаточный материал «Тайный лоток для кубиков» в журнал каждого игрока.',
      },
      logSize: {
        label: 'Размер журнала',
        desc: 'Сколько бросков показывает Журнал тайных бросков.',
      },
      deathSaveRecord: {
        label: 'Записывать спасброски от смерти',
        desc: 'D&D 5e: отмечает ячейки спасбросков от смерти в листе, чтобы DeathTracker или HealthColors их учитывали. Умирающий игрок видит ячейки.',
        options: { sheet: 'В листе', off: 'Только карточка' },
      },
      deathSavePrompt: {
        label: 'Напоминать, когда персонаж при смерти',
        desc: 'С DeathTracker: шепчет Мастеру кнопку спасброска от смерти, когда персонаж игрока оказывается при смерти.',
      },
      deathSaveTurn: {
        label: 'Напоминать в начале хода',
        desc: 'С DeathTracker: шепчет Мастеру кнопку спасброска от смерти, когда наступает ход умирающего персонажа.',
      },
      triggerOnce: {
        label: 'Триггеры бросают',
        desc: 'Значение по умолчанию для новых триггеров.',
        options: {
          each: 'Раз на персонажа',
          first: 'Только первый персонаж',
          always: 'Каждый раз',
        },
      },
      showReadyMessage: {
        label: 'Показывать сообщение о готовности при загрузке',
        desc: 'При каждом запуске песочницы API шепчет Мастеру короткую карточку с кнопками Меню, Справка и Настройки.',
      },
    },
    help: {
      menu: 'Открыть меню.',
      roll: 'Бросок за выбранные токены или вашего персонажа, напр. «roll skill stealth --dc 15 --ssr».',
      ids: 'Бросок за эти токены или персонажей вместо выбранных.',
      dice: 'Тайный бросок обычных кубиков, напр. «dice 2d6+1 --ssr».',
      group:
        'Мастер: бросок за каждого отмеченного участника группы; одна групповая карточка с успехом или провалом.',
      party:
        'Мастер: открыть раздаточный материал «Группа», чтобы отметить участников групповых бросков.',
      deathsaves:
        'Мастер: тайные спасброски от смерти для всех умирающих (DeathTracker) или для выбранных токенов.',
      reveal: 'Мастер: показать тайный бросок бросавшему или всем с «all».',
      reroll: 'Мастер: перебросить с теми же параметрами.',
      log: 'Мастер: открыть раздаточный материал «Журнал тайных бросков» («clear» очищает его).',
      tray: 'Мастер: создать раздаточные материалы «Тайный» и «Сверхтайный лоток для кубиков».',
      triggerSet: 'Мастер: сделать выбранные токены триггером ловушки.',
      trigger: 'Мастер: удалить, перечислить или сбросить триггеры.',
      check: 'Мастер: проверить, показывает ли эта игра собственные тайные карточки Roll20.',
      set: 'Мастер: показать или изменить настройки.',
      status: 'Мастер: версия, поддержка тайных бросков и найденные другие Моды.',
      journal: 'Мастер: пересоздать раздаточные материалы.',
      help: 'Показать этот список.',
    },
    deck: {
      subtitle: 'Панель команд',
      rollsDesc: 'Тайные броски за выбранные токены, группу или умирающих.',
      diceTitle: 'Кубики',
      diceDesc: 'Обычные кубики, тайно или сверхтайно, и лотки для кубиков.',
      partyTitle: 'Группа и журнал',
      partyDesc: 'Кто участвует в групповых бросках, и все сделанные тайные броски.',
      triggersTitle: 'Триггеры',
      triggersDesc: 'Токены ловушек, которые бросают за любого, кто на них наступит.',
      toolsDesc: 'Настройки, проверка тайных бросков, состояние и справка.',
      footer: 'Полная инструкция в раздаточном материале «{help}».',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Тайные и сверхтайные броски для любой игры',
      footer: 'Кнопки для всех команд в раздаточном материале «{deck}».',
      overview: {
        heading: 'Обзор',
        body: 'GMEyesOnly упрощает тайные броски (/sr) и сверхтайные броски (/ssr) Roll20: меню спасбросков, проверок характеристик, навыков и спасбросков от смерти берут модификатор из листа персонажа, Мастер видит успех или провал против Сл, броски можно раскрыть позже, а журнал хранит их все. Есть также групповые броски, лотки для кубиков и триггеры ловушек. Работает с любой игрой: в D&D 5e (листы 2014 и 2024) и Pathfinder 2e броски встроены, а обычные кубики работают везде.',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Введите !eyesonly (или откройте Панель команд) и нажмите «Проверить». Проверка покажет, есть ли в этой игре тайные карточки Roll20.',
          'Выберите токен и нажмите «Бросок за выбранных»: выберите вид броска, затем бросок, затем параметры.',
          'Игроки вводят !eyesonly, чтобы бросать за своих персонажей.',
          'Для броска группы откройте «Группа», отметьте участников и нажмите нужный бросок.',
          'Нажмите «Раскрыть» на карточке, когда придёт время.',
        ],
      },
      cards: {
        heading: 'Что видит Мастер',
        points: [
          'Каждый бросок отправляется как настоящий /sr или /ssr, поэтому в играх, где они есть, Мастер видит собственную тайную карточку Roll20.',
          'Когда есть то, чего карточка Roll20 показать не может (Сл, успех или провал, групповой бросок, спасбросок от смерти), за ней следует короткая строка для Мастера с исходом и кнопкой «Раскрыть».',
          'В играх на старом клиенте Roll20 (Legacy) тайные броски вообще не отображаются, поэтому GMEyesOnly вместо них отправляет свою карточку с броском. Пока проверка не запущена, он тоже отправляет свою карточку, так что ничего не теряется.',
          'Игрок, сделавший тайный бросок, видит «Вы отправили Мастеру тайный бросок», как в Roll20. Сверхтайный бросок игроку ничего не показывает.',
          'Тайные броски, набранные вручную или сделанные через Dice Roller Roll20 и реакции токенов, тоже попадают в журнал.',
        ],
      },
      players: {
        heading: 'Игроки',
        points: [
          'Игроки бросают за персонажей, которыми управляют, через !eyesonly или Тайный лоток для кубиков.',
          'Игроки делают тайные броски; сверхтайные — для Мастера, если не включено «Игроки могут бросать сверхтайно».',
          'Модификаторы берутся из листа, поэтому игрокам не нужно знать названия атрибутов.',
        ],
      },
      group: {
        heading: 'Групповые броски',
        points: [
          'Раздаточный материал «Группа» перечисляет каждого персонажа игрока (которым управляет игрок или который указан как персонаж игрока в своём листе) с флажком. Нажмите на имя, чтобы отметить или снять отметку; «Все», «Никто» и «Страница игроков» меняют отметки сразу у всех.',
          'Нажмите на бросок в раздаточном материале «Группа» или на «Групповой бросок» в меню, чтобы бросить за всех отмеченных. Одна групповая карточка показывает каждый итог и успех или провал.',
          'Раскрывайте кнопками «Раскрыть каждому игроку» и «Раскрыть всем» или по одной строке. При «Раскрыть каждому игроку» каждый игрок видит только свой бросок, а Мастер получает одну сводку.',
          'Бросок за несколько выбранных токенов тоже даёт групповую карточку.',
          'Пассивной Внимательности и другим пассивным значениям кубики не нужны.',
        ],
      },
      deathSaves: {
        heading: 'Спасброски от смерти',
        points: [
          'Спасброски от смерти в D&D 5e: 10 или больше — успех, натуральная 1 считается двумя провалами, натуральная 20 возвращает персонажа с 1 хитом. Три успеха — персонаж стабилизирован, три провала — он погибает.',
          'При включённом «Записывать спасброски от смерти» GMEyesOnly отмечает ячейки в листе, а DeathTracker или HealthColors учитывают их как обычно. Умирающий игрок видит ячейки в своём листе.',
          'С установленным DeathTracker Мастер получает кнопку спасброска от смерти, когда персонаж игрока оказывается при смерти, а !eyesonly deathsaves бросает за всех умирающих.',
          'Pathfinder 2e: проверка восстановления имеет Сл 10 + значение «Умирающий»; после этого измените «Умирающий» в листе.',
        ],
      },
      trays: {
        heading: 'Лотки для кубиков',
        points: [
          'Сверхтайный лоток для кубиков (только Мастер) и Тайный лоток для кубиков устроены как Dice Roller Roll20: один щелчок бросает от 1 до 6 кубиков любого типа.',
          'В Dice Roller Roll20 нет вкладки Super-Secret; Сверхтайный лоток для кубиков восполняет этот пробел.',
          'Тайный лоток для кубиков доходит до игроков, только если включено «Игроки получают Тайный лоток».',
          'Кнопки под сеткой открывают меню бросков для выбранного токена.',
        ],
      },
      triggers: {
        heading: 'Триггеры ловушек',
        points: [
          'Выберите токен (хорошо подходит скрытый токен на слое Мастера) и выполните !eyesonly trigger set save dex --dc 13.',
          'Когда токен персонажа игрока останавливается внутри него, GMEyesOnly сверхтайно бросает за него и шепчет Мастеру результат.',
          '--once each: каждый персонаж бросает один раз; --once first: только первый персонаж; --once always: каждый раз, когда входит токен.',
          '--radius 2 использует круг радиусом 2 клетки сетки вокруг триггера вместо его собственного размера.',
          'Перемещения через TokenMod тоже отслеживаются.',
        ],
      },
      systems: {
        heading: 'Игровые системы',
        points: [
          'D&D 5e, листы 2014 и 2024: спасброски, проверки характеристик, все 18 навыков, пассивные Внимательность, Анализ и Проницательность, спасброски от смерти, инициатива и концентрация, с преимуществом и помехой.',
          'Pathfinder 2e (лист Roll20): спасброски, Внимательность, навыки и все Знания (Lore), чистые проверки и проверки восстановления, с четырьмя степенями успеха.',
          'Обычные: d20 + модификатор, d100 ниже цели, 2d6, 3d6 и X из 6, для любой игры без поддержки листа.',
          'Авто выбирает по листу каждого персонажа; настройка «Игровая система» задаёт одну для всей игры.',
        ],
      },
      handouts: {
        heading: 'Раздаточные материалы',
        colName: 'Раздаточный материал',
        colDesc: 'Для чего',
        party: 'Только Мастер: флажки для групповых бросков и кнопки групповых бросков.',
        superTray: 'Только Мастер: сетка кубиков для сверхтайных бросков.',
        tray: 'Сетка кубиков для тайных бросков; в журналах игроков, если Мастер разрешит.',
        log: 'Только Мастер: последние тайные броски с кнопками «Раскрыть».',
        deck: 'Только Мастер: кнопки для всех команд.',
      },
      mods: {
        heading: 'Работа с другими Модами',
        points: [
          'DeathTracker: кнопки спасбросков от смерти для умирающих, а спасброски от смерти в листе учитываются сразу.',
          'HealthColors: спасброски от смерти, записанные в лист, учитываются как обычно.',
          'TokenMod: токены триггеров видят перемещения, сделанные через TokenMod.',
          'Другие Моды могут бросать тайно через GMEyesOnly.roll() и получать каждый бросок через GMEyesOnly.onRoll(); см. README.',
        ],
      },
      commands: {
        heading: 'Команды',
        intro:
          'Каждая команда начинается с !eyesonly. Флаги: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        intro: 'Меняйте настройки командой !eyesonly set или кнопкой «Настройки».',
        colKey: 'Ключ',
        colName: 'Настройка',
        colDesc: 'Что делает',
      },
      troubleshooting: {
        heading: 'Решение проблем',
        points: [
          'Тайная карточка Roll20 не появляется: возможно, игра работает на старом клиенте (Legacy). Запустите проверку (!eyesonly check); тогда GMEyesOnly будет отправлять свои карточки.',
          'Модификатор показывает +0: в листе нет этого значения. На карточке написано «Не найдено в листе персонажа».',
          'Листам D&D 2024 нужна песочница с поддержкой getSheetItem (сервер API v1.5 или Experimental).',
          'Roll20 всё равно может проигрывать звук чата, когда приходит сверхтайный бросок.',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Выберите язык командой !eyesonly set language <code>.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Родное название',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
      },
      credits: {
        heading: 'Благодарности',
        maintainer: 'Автор',
        thanks: 'Спасибо Hellion за идею.',
      },
    },
  };

  const TRANSLATION$3 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Tirada secreta',
      secretRoll: 'Tirada secreta',
      superSecretRoll: 'Tirada supersecreta',
      revealed: 'Tirada secreta revelada',
      group: 'Tirada de grupo: {roll}',
      groupRevealed: 'Tirada de grupo revelada: {roll}',
      check: 'Comprobación de tiradas secretas',
      deathSave: 'Tirada de salvación contra muerte',
      trigger: 'Activador',
      triggers: 'Activadores',
      settings: 'Ajustes de GMEyesOnly',
      status: 'Estado de GMEyesOnly',
      help: 'Comandos de GMEyesOnly',
      party: 'Grupo',
      log: 'Registro de tiradas secretas',
      trays: 'Bandejas de dados',
      journal: 'Documentos',
    },
    welcome: {
      body: '**GMEyesOnly {version}** está listo. Abre el menú para hacer tiradas secretas, o haz la comprobación para ver si esta partida muestra las tarjetas de tirada secreta propias de Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    menu: {
      rolls: 'Tiradas secretas',
      tools: 'Herramientas',
      pickCharacter: '¿Quién tira?',
      noCharacters:
        'No controlas ningún personaje. Selecciona una ficha que controles, o pregunta al DJ.',
      rollingFor: 'Tirada para **{who}**.',
      optionsFor: '**{roll}** para **{who}**.',
      theParty: 'el grupo',
      pack: 'Tiradas de: {pack}',
    },
    groups: {
      save: 'Tiradas de salvación',
      ability: 'Pruebas de característica',
      skill: 'Habilidades',
      passive: 'Pasivas',
      other: 'Salvación contra muerte y otras',
      check: 'Dados',
      flat: 'Pruebas planas',
    },
    rollLabels: {
      save: 'Salvación de {name}',
      ability: 'Prueba de {name}',
      lore: 'Saber: {name}',
    },
    rollNames: {
      str: 'Fuerza',
      dex: 'Destreza',
      con: 'Constitución',
      int: 'Inteligencia',
      wis: 'Sabiduría',
      cha: 'Carisma',
      acrobatics: 'Acrobacias',
      animal_handling: 'Trato con animales',
      arcana: 'Conocimiento arcano',
      athletics: 'Atletismo',
      deception: 'Engaño',
      history: 'Historia',
      insight: 'Perspicacia',
      intimidation: 'Intimidación',
      investigation: 'Investigación',
      medicine: 'Medicina',
      nature: 'Naturaleza',
      perception: 'Percepción',
      performance: 'Interpretación',
      persuasion: 'Persuasión',
      religion: 'Religión',
      sleight_of_hand: 'Juego de manos',
      stealth: 'Sigilo',
      survival: 'Supervivencia',
      crafting: 'Artesanía',
      diplomacy: 'Diplomacia',
      occultism: 'Ocultismo',
      society: 'Sociedad',
      thievery: 'Latrocinio',
      fortitude: 'Fortaleza',
      reflex: 'Reflejos',
      will: 'Voluntad',
      passive_perception: 'Percepción pasiva',
      passive_investigation: 'Investigación pasiva',
      passive_insight: 'Perspicacia pasiva',
      death: 'Salvación contra muerte',
      initiative: 'Iniciativa',
      concentration: 'Concentración',
      flat_concealed: 'Prueba plana (oculto, CD 5)',
      flat_hidden: 'Prueba plana (escondido, CD 11)',
      flat_persistent: 'Prueba plana (daño persistente, CD 15)',
      flat_custom: 'Prueba plana',
      recovery: 'Prueba de recuperación',
      check_d20: 'd20 + modificador',
      check_d100: 'd100 por debajo del objetivo',
      check_2d6: '2d6 + modificador',
      check_3d6: '3d6 por debajo del objetivo',
      check_xin6: 'X de 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Ventaja',
      dis: 'Desventaja',
    },
    modes: {
      sr: 'Secreta',
      ssr: 'Supersecreta',
      ssrShort: 'súper',
    },
    outcomes: {
      critSuccess: 'Éxito crítico',
      success: 'Éxito',
      failure: 'Fallo',
      critFailure: 'Fallo crítico',
      revive: '20 natural: vuelve a ponerse en pie',
      twoFailures: '1 natural: dos fallos',
    },
    flags: {
      nat20: '20 natural',
      nat1: '1 natural',
    },
    card: {
      character: 'Personaje',
      roll: 'Tirada',
      dice: 'Dados',
      modifier: 'Modificador',
      total: 'Total',
      dc: 'CD',
      dcValue: 'CD {dc}',
      passive: 'Pasiva',
      noDice: 'Sin dados: el valor de la hoja',
      noResult: 'Roll20 no devolvió ningún resultado. Inténtalo de nuevo, o revisa los dados.',
      notOnSheet: 'No está en la hoja: tirado con +0.',
      supportUnknown:
        'Esta tarjeta aparece porque puede que la tarjeta secreta propia de Roll20 no se muestre en esta partida.',
      revealedTo: 'Mostrada a {count} jugador(es).',
      revealedNobody: 'Ningún jugador controla este personaje, así que solo la vio el DJ.',
    },
    player: {
      sent: 'Has enviado una tirada secreta al DJ',
    },
    group: {
      passes: '{passes} de {total} superaron la prueba.',
      skipped: 'No existe esa tirada para: {names}',
      revealedTo: 'Mostrada a los jugadores de: {names}',
      revealedNobody: 'Ningún jugador controla: {names}',
    },
    death: {
      prompt: '**{name}** se está muriendo.',
      count: 'Salvaciones contra muerte: **{s}** éxitos, **{f}** fallos.',
      stable: '**{name}** está estable.',
      dead: '**{name}** ha muerto.',
      revive: '**{name}** sacó un 20 natural y recupera 1 punto de golpe.',
      written: 'Anotado en la hoja.',
      notWritten: 'No anotado en la hoja (ajuste «Anotar salvaciones contra muerte»).',
      nobody:
        'Nadie se está muriendo. Selecciona fichas para tirar salvaciones contra muerte por ellas.',
      recovered: '**{name}** ya no se está muriendo (Moribundo {from} → 0).',
      dyingNow: '**{name}**: Moribundo {from} → {to}.',
      recoveryManual: 'Cambia el valor de Moribundo en la hoja.',
    },
    check: {
      intro:
        'Haz clic en el botón de abajo. Envía una pequeña tirada secreta **desde tu propio navegador**, que muestra si esta partida tiene las tiradas secretas de Roll20.',
      legacyHint:
        'Si Roll20 dice **Unrecognized command**, esta partida usa el cliente Legacy: haz clic en **Cliente Legacy**. GMEyesOnly enviará entonces siempre su propia tarjeta.',
      works:
        'Las tiradas secretas funcionan en esta partida. GMEyesOnly deja ahora las tarjetas a Roll20 y solo añade CD, resultado y Revelar cuando hay algo que añadir.',
      learned:
        'Una tirada secreta escrita en esta partida llegó a GMEyesOnly, así que aquí se muestran las tarjetas secretas propias de Roll20. GMEyesOnly dejará de repetirlas.',
      recorded: 'Compatibilidad con tiradas secretas: **{status}**.',
      status: 'Compatibilidad con tiradas secretas: **{status}**.',
    },
    support: {
      unknown: 'aún sin comprobar',
      yes: 'Roll20 muestra tarjetas secretas',
      no: 'Cliente Legacy: GMEyesOnly muestra sus propias tarjetas',
      since: '{status} (desde {date})',
    },
    party: {
      title: 'Grupo',
      intro:
        'Marca quién participa en las tiradas de grupo y elige una tirada abajo. Cada tirada pide una CD (déjala vacía para ninguna).',
      none: 'Aún no hay personajes jugadores: un personaje cuenta en cuanto un jugador lo controla o su hoja es una hoja de personaje jugador.',
      mode: 'Las tiradas de grupo son',
      packNote: 'Tiradas de: {pack}',
      open: 'La lista del grupo y los botones de tirada de grupo están en el documento:',
    },
    tray: {
      title: 'Bandeja de dados secreta',
      superTitle: 'Bandeja de dados supersecreta',
      intro:
        'Haz clic para tirar en secreto: el DJ ve el resultado; tú ves «Has enviado una tirada secreta al DJ».',
      superIntro:
        'Tiradas supersecretas: nadie salvo el DJ sabe que ocurrieron. El lanzador de dados propio de Roll20 no tiene pestaña Super-Secret.',
      advantage: 'Ventaja',
      disadvantage: 'Desventaja',
      modifier: '+ modificador',
      custom: 'Otros dados…',
      forSelected: 'Tirar para la ficha seleccionada',
      shared: 'Los jugadores pueden ver la bandeja de dados secreta.',
      notShared:
        'Solo el DJ ve las bandejas. Activa «Los jugadores reciben la bandeja de dados secreta» para compartir la secreta.',
    },
    log: {
      title: 'Registro de tiradas secretas',
      subtitle: 'las más recientes primero, hasta {count}',
      empty: 'Aún no hay tiradas secretas.',
      time: 'Hora (UTC)',
      who: 'Quién',
      roll: 'Tirada',
      total: 'Total',
      dc: 'CD',
      outcome: 'Resultado',
      revealed: 'Revelada',
      yes: 'sí',
    },
    trigger: {
      set: '{count} activador(es) colocado(s).',
      cleared: '{count} activador(es) eliminado(s).',
      reset: '{count} activador(es) listo(s) de nuevo.',
      none: 'Aún no hay activadores.',
      howTo:
        'Selecciona una ficha (una oculta en la capa del DJ va bien), y luego: !eyesonly trigger set save dex --dc 13',
      fired: 'Activador: **{area}**',
      noRoll: '**{name}** ha disparado un activador, pero su hoja no tiene la tirada «{roll}».',
      unnamed: 'activador sin nombre',
      spent: 'agotado',
      once_each: 'una vez por personaje',
      once_first: 'solo el primer personaje',
      once_always: 'cada vez',
      firedCount: 'tirado {count}×',
    },
    status: {
      version: 'Versión',
      support: 'Compatibilidad con tiradas secretas',
      pack: 'Sistema',
      partyPack: 'Tiradas de grupo según',
      triggers: 'Activadores',
      mods: 'Otros Mods encontrados',
      noMods: 'ninguno',
    },
    journal: {
      rebuilt:
        'Documentos de Ayuda, Panel de comandos, Grupo, Registro y Bandeja de dados reconstruidos.',
    },
    values: {
      on: 'Sí',
      off: 'No',
    },
    prompts: {
      dc: 'CD (vacío para ninguna)',
      modifier: 'Modificador adicional',
      dice: 'Dados (por ejemplo 2d6+1)',
    },
    buttons: {
      menu: 'Menú',
      rollSelected: 'Tirar por seleccionadas',
      groupRoll: 'Tirada de grupo',
      party: 'Grupo',
      deathSaves: 'Salvaciones contra muerte',
      deathSave: 'Salvación contra muerte secreta',
      deathSaveSuper: 'Supersecreta',
      dice: 'Dados',
      diceSecret: 'Dados secretos',
      diceSuper: 'Dados supersecretos',
      trays: 'Bandejas de dados',
      log: 'Registro',
      triggers: 'Activadores',
      triggerReset: 'Reiniciar todos los activadores',
      settings: 'Ajustes',
      help: 'Ayuda',
      status: 'Estado',
      check: 'Comprobar',
      checkNow: 'Comprobar tiradas secretas',
      legacy: 'Cliente Legacy',
      works: 'Ha funcionado',
      reveal: 'Revelar',
      revealShort: 'Revelar',
      revealAll: 'Revelar a todos',
      revealAllPlayers: 'Revelar a cada jugador',
      reroll: 'Repetir tirada',
      extraMod: '+ modificador',
      back: 'Atrás',
      all: 'Todos',
      none: 'Ninguno',
      playersPage: 'Página de los jugadores',
      clearLog: 'Vaciar registro',
      reset: 'Reiniciar',
      remove: 'Quitar',
      hideReady: 'Ocultar al cargar',
    },
    errors: {
      internal: 'Algo salió mal. La consola de la API tiene los detalles.',
      gmOnly: 'Solo el DJ puede hacer eso.',
      noTarget: '¿Quién tira?',
      noTargetHint: 'Selecciona una ficha que controles, o abre el menú con !eyesonly.',
      rollUsage: 'Indica qué tirada: un tipo y una tirada.',
      unknownRoll: 'Tirada desconocida: {roll}',
      unknownRollHint: 'Abre el menú con !eyesonly para ver las tiradas de esta hoja.',
      unknownGroup: 'Tipo de tirada desconocido: {group}',
      badDice: 'Esos dados no se pueden tirar: {dice}',
      badDiceHint: 'Usa dados como 1d20+3, 2d20kh1, 4d6 o 3dF.',
      badSetting: 'No se puede poner {key} en «{value}».',
      badSettingHint: 'Abre los ajustes con !eyesonly set.',
      badSupport: 'Usa: !eyesonly support yes, no o unknown.',
      rollGone: 'Esa tirada ya no se conserva.',
      cannotReroll: 'Esa tirada no se puede repetir.',
      nobodyRolled: 'Nadie pudo hacer esa tirada.',
      nobodyRolledHint: 'Marca miembros del grupo en el documento Grupo (!eyesonly party).',
      noDeathSave: '{name} no tiene salvación contra muerte en esta hoja.',
      triggerUsage: 'Selecciona la ficha o fichas activadoras e indica qué tirada.',
      unknownCommand: 'Comando desconocido: {command}',
      groupDeath:
        'Las salvaciones contra muerte se tiran por los moribundos: usa Salvaciones contra muerte.',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma de los menús, tarjetas y documentos.',
      },
      pack: {
        label: 'Sistema de juego',
        desc: 'Qué tiradas ofrecen los menús. Automático elige según la hoja de cada personaje.',
        options: {
          auto: 'Automático (según la hoja)',
          generic: 'Dados genéricos',
          dnd5e: 'D&D 5e (2014 y 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Tirada por defecto',
        desc: 'Secreta o supersecreta, para las tiradas que no lo indican.',
        options: { sr: 'Secreta', ssr: 'Supersecreta' },
      },
      playerSuperSecret: {
        label: 'Los jugadores pueden tirar en supersecreto',
        desc: 'No: los jugadores solo hacen tiradas secretas, ya que un jugador que sabe que hubo una tirada arruina una supersecreta.',
      },
      askDc: {
        label: 'Pedir una CD',
        desc: 'En cada tirada, solo en tiradas de grupo, o nunca. Solo se le pregunta al DJ.',
        options: { always: 'Cada tirada', group: 'Tiradas de grupo', never: 'Nunca' },
      },
      askOptions: {
        label: 'Mostrar el paso de opciones',
        desc: 'Ventaja, modificador adicional, secreta o supersecreta antes de cada tirada. No: tirar al momento.',
      },
      revealEvery: {
        label: 'Botón Revelar en cada tirada',
        desc: 'Añadir una línea para el DJ con Revelar aunque no haya CD (partidas donde Roll20 muestra su propia tarjeta).',
      },
      revealTo: {
        label: 'Revelar a',
        desc: 'Quien tiró y los jugadores del personaje, o todos.',
        options: { roller: 'Quien tiró', all: 'Todos' },
      },
      showDcOnReveal: {
        label: 'Mostrar la CD al revelar',
        desc: 'Incluir la CD y el resultado cuando se revela una tirada.',
      },
      groupRoll20Cards: {
        label: 'Las tiradas de grupo muestran tarjetas de Roll20',
        desc: 'No: una tirada de grupo envía una tarjeta de grupo en lugar de una tarjeta de Roll20 por personaje.',
      },
      playerTray: {
        label: 'Los jugadores reciben la bandeja de dados secreta',
        desc: 'Poner el documento Bandeja de dados secreta en el diario de cada jugador.',
      },
      logSize: {
        label: 'Tamaño del registro',
        desc: 'Cuántas tiradas muestra el Registro de tiradas secretas.',
      },
      deathSaveRecord: {
        label: 'Anotar salvaciones contra muerte',
        desc: 'D&D 5e: marcar las casillas de salvación contra muerte en la hoja, para que DeathTracker o HealthColors las cuenten. El jugador moribundo puede ver las casillas.',
        options: { sheet: 'En la hoja', off: 'Solo tarjeta' },
      },
      deathSavePrompt: {
        label: 'Avisar cuando un PJ se está muriendo',
        desc: 'Con DeathTracker: susurrar al DJ un botón de salvación contra muerte cuando un personaje jugador empieza a morir.',
      },
      deathSaveTurn: {
        label: 'Avisar al empezar su turno',
        desc: 'Con DeathTracker: susurrar al DJ un botón de salvación contra muerte cuando llega el turno de un personaje moribundo.',
      },
      triggerOnce: {
        label: 'Los activadores tiran',
        desc: 'El valor por defecto para los activadores nuevos.',
        options: {
          each: 'Una vez por personaje',
          first: 'Solo el primer personaje',
          always: 'Cada vez',
        },
      },
      showReadyMessage: {
        label: 'Mostrar el aviso «listo» al cargar',
        desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
      },
    },
    help: {
      menu: 'Abrir el menú.',
      roll: 'Tirar por la ficha o fichas seleccionadas o por tu personaje, p. ej. «roll skill stealth --dc 15 --ssr».',
      ids: 'Tirar por estas fichas o personajes en lugar de los seleccionados.',
      dice: 'Tirar dados simples en secreto, p. ej. «dice 2d6+1 --ssr».',
      group: 'DJ: tirar por cada miembro marcado; una tarjeta de grupo con éxito o fallo.',
      party: 'DJ: abrir el documento Grupo para marcar quién participa en las tiradas de grupo.',
      deathsaves:
        'DJ: salvaciones contra muerte secretas para todos los moribundos (DeathTracker), o para las fichas seleccionadas.',
      reveal: 'DJ: mostrar una tirada secreta a quien la hizo, o a todos con «all».',
      reroll: 'DJ: repetirla con las mismas opciones.',
      log: 'DJ: abrir el documento Registro de tiradas secretas («clear» lo vacía).',
      tray: 'DJ: crear los documentos Bandeja de dados secreta y supersecreta.',
      triggerSet: 'DJ: convertir la ficha o fichas seleccionadas en activador de trampa.',
      trigger: 'DJ: quitar, listar o reiniciar activadores.',
      check: 'DJ: comprobar si esta partida muestra las tarjetas secretas propias de Roll20.',
      set: 'DJ: mostrar o cambiar los ajustes.',
      status: 'DJ: versión, compatibilidad con tiradas secretas y otros Mods encontrados.',
      journal: 'DJ: reconstruir los documentos.',
      help: 'Mostrar esta lista.',
    },
    deck: {
      subtitle: 'Panel de comandos',
      rollsDesc: 'Tiradas secretas para las fichas seleccionadas, el grupo o los moribundos.',
      diceTitle: 'Dados',
      diceDesc: 'Dados simples, secretos o supersecretos, y las bandejas de dados.',
      partyTitle: 'Grupo y registro',
      partyDesc:
        'Quién participa en las tiradas de grupo, y todas las tiradas secretas hasta ahora.',
      triggersTitle: 'Activadores',
      triggersDesc: 'Fichas trampa que tiran por quien las pise.',
      toolsDesc: 'Ajustes, la comprobación de tiradas secretas, estado y ayuda.',
      footer: 'Las instrucciones completas están en el documento «{help}».',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Tiradas secretas y supersecretas para cualquier juego',
      footer: 'Los botones de cada comando están en el documento «{deck}».',
      overview: {
        heading: 'Resumen',
        body: 'GMEyesOnly facilita las tiradas secretas (/sr) y supersecretas (/ssr) de Roll20: los menús de tiradas de salvación, pruebas de característica, habilidades y salvaciones contra muerte leen el modificador de la hoja, el DJ ve el éxito o el fallo contra una CD, las tiradas se pueden revelar después, y un registro las guarda todas. Incluye tiradas de grupo, bandejas de dados y activadores de trampas. Funciona con cualquier juego: D&D 5e (hojas de 2014 y 2024) y Pathfinder 2e traen sus tiradas incorporadas, y los dados simples funcionan en todas partes.',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Escribe !eyesonly (o abre el Panel de comandos) y haz clic en Comprobar. La comprobación muestra si esta partida tiene las tarjetas de tirada secreta de Roll20.',
          'Selecciona una ficha y haz clic en Tirar por seleccionadas: elige un tipo de tirada, luego la tirada, luego las opciones.',
          'Los jugadores escriben !eyesonly para tirar por sus propios personajes.',
          'Para una tirada de grupo, abre Grupo, marca quién participa y haz clic en una tirada.',
          'Haz clic en Revelar en una tarjeta cuando llegue el momento.',
        ],
      },
      cards: {
        heading: 'Lo que ve el DJ',
        points: [
          'Cada tirada se envía como un /sr o /ssr de verdad, así que en las partidas que los tienen el DJ ve la tarjeta secreta propia de Roll20.',
          'Cuando hay algo que la tarjeta de Roll20 no puede mostrar (una CD, éxito o fallo, una tirada de grupo, una salvación contra muerte), le sigue una línea breve para el DJ con el resultado y un botón Revelar.',
          'En las partidas con el cliente Legacy de Roll20, las tiradas secretas no se muestran en absoluto, así que GMEyesOnly envía en su lugar su propia tarjeta con la tirada. Hasta que se haga la comprobación, también envía su propia tarjeta, para que no se pierda nada.',
          'Un jugador que hace una tirada secreta ve «Has enviado una tirada secreta al DJ», como en Roll20. Una tirada supersecreta no le muestra nada al jugador.',
          'Las tiradas secretas escritas a mano, o hechas con el lanzador de dados de Roll20 o con las Reacciones de ficha, también se registran.',
        ],
      },
      players: {
        heading: 'Jugadores',
        points: [
          'Los jugadores tiran por los personajes que controlan, desde !eyesonly o la bandeja de dados secreta.',
          'Los jugadores hacen tiradas secretas; las supersecretas son para el DJ salvo que «Los jugadores pueden tirar en supersecreto» esté activado.',
          'Los modificadores salen de la hoja, así que los jugadores no necesitan saber nombres de atributos.',
        ],
      },
      group: {
        heading: 'Tiradas de grupo',
        points: [
          'El documento Grupo lista cada personaje jugador (controlado por un jugador, o personaje jugador según su hoja) con una casilla. Haz clic en un nombre para marcarlo o desmarcarlo; Todos, Ninguno y Página de los jugadores los cambian todos.',
          'Haz clic en una tirada del documento Grupo, o en Tirada de grupo en el menú, para tirar por todos los marcados. Una tarjeta de grupo muestra cada total y el éxito o el fallo.',
          'Revelar a cada jugador, Revelar a todos, o revelar fila por fila. Con Revelar a cada jugador, cada jugador solo ve su propia tirada y el DJ recibe un único resumen.',
          'Seleccionar varias fichas y tirar también crea una tarjeta de grupo.',
          'La Percepción pasiva y los demás valores pasivos no necesitan dados.',
        ],
      },
      deathSaves: {
        heading: 'Salvaciones contra muerte',
        points: [
          'Salvaciones contra muerte de D&D 5e: 10 o más es un éxito, un 1 natural cuenta como dos fallos, un 20 natural devuelve al personaje con 1 punto de golpe. Tres éxitos: estable; tres fallos: muerto.',
          'Con «Anotar salvaciones contra muerte» activado, GMEyesOnly marca las casillas de la hoja, y DeathTracker o HealthColors las cuentan como siempre. El jugador moribundo puede ver las casillas en su hoja.',
          'Con DeathTracker instalado, el DJ recibe un botón de salvación contra muerte cuando un personaje jugador empieza a morir, y !eyesonly deathsaves tira por todos los moribundos.',
          'Pathfinder 2e: la prueba de recuperación usa CD 10 + el valor de Moribundo; cambia Moribundo en la hoja después.',
        ],
      },
      trays: {
        heading: 'Bandejas de dados',
        points: [
          'La bandeja de dados supersecreta (solo el DJ) y la bandeja de dados secreta están dispuestas como el lanzador de dados de Roll20: un clic tira de 1 a 6 dados de cualquier tipo.',
          'El lanzador de dados de Roll20 no tiene pestaña Super-Secret; la bandeja de dados supersecreta cubre ese hueco.',
          'La bandeja de dados secreta solo llega a los jugadores cuando «Los jugadores reciben la bandeja de dados secreta» está activado.',
          'Los botones bajo la cuadrícula abren el menú de tiradas para la ficha seleccionada.',
        ],
      },
      triggers: {
        heading: 'Activadores de trampas',
        points: [
          'Selecciona una ficha (una ficha oculta en la capa del DJ va bien) y ejecuta !eyesonly trigger set save dex --dc 13.',
          'Cuando la ficha de un personaje jugador se detiene dentro, GMEyesOnly tira en supersecreto por él y le susurra el resultado al DJ.',
          '--once each: cada personaje tira una vez; --once first: solo el primer personaje; --once always: cada vez que entra una ficha.',
          '--radius 2 usa un círculo de 2 casillas de la cuadrícula alrededor del activador en lugar de su propio tamaño.',
          'También se detectan los movimientos hechos con TokenMod.',
        ],
      },
      systems: {
        heading: 'Sistemas de juego',
        points: [
          'D&D 5e, hojas de 2014 y 2024: tiradas de salvación, pruebas de característica, las 18 habilidades, Percepción, Investigación y Perspicacia pasivas, salvaciones contra muerte, iniciativa y concentración, con ventaja y desventaja.',
          'Pathfinder 2e (hoja de Roll20): tiradas de salvación, Percepción, habilidades y cada Saber, pruebas planas y pruebas de recuperación, con cuatro grados de éxito.',
          'Genérico: d20 + modificador, d100 por debajo de un objetivo, 2d6, 3d6 y X de 6, para cualquier juego sin hoja compatible.',
          'Automático elige según la hoja de cada personaje; el ajuste Sistema de juego fija uno para toda la partida.',
        ],
      },
      handouts: {
        heading: 'Documentos',
        colName: 'Documento',
        colDesc: 'Para qué sirve',
        party: 'Solo el DJ: casillas para las tiradas de grupo, y los botones de tirada de grupo.',
        superTray: 'Solo el DJ: cuadrícula de dados para tiradas supersecretas.',
        tray: 'Cuadrícula de dados para tiradas secretas; en el diario de los jugadores cuando el DJ lo permite.',
        log: 'Solo el DJ: las tiradas secretas más recientes, con botones Revelar.',
        deck: 'Solo el DJ: botones para cada comando.',
      },
      mods: {
        heading: 'Con otros Mods',
        points: [
          'DeathTracker: botones de salvación contra muerte para los moribundos, y las salvaciones contra muerte en la hoja se cuentan al momento.',
          'HealthColors: las salvaciones contra muerte anotadas en la hoja se cuentan como siempre.',
          'TokenMod: las fichas activadoras detectan los movimientos hechos con TokenMod.',
          'Otros Mods pueden tirar en secreto con GMEyesOnly.roll() y recibir cada tirada con GMEyesOnly.onRoll(); consulta el README.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Todos los comandos empiezan por !eyesonly. Opciones: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        intro: 'Cambia los ajustes con !eyesonly set, o desde el botón Ajustes.',
        colKey: 'Clave',
        colName: 'Ajuste',
        colDesc: 'Qué hace',
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'No aparece ninguna tarjeta secreta de Roll20: puede que la partida use el cliente Legacy. Haz la comprobación (!eyesonly check); GMEyesOnly enviará entonces sus propias tarjetas.',
          'Un modificador muestra +0: la hoja no tiene ese valor. La tarjeta dice «No está en la hoja».',
          'Las hojas de D&D 2024 necesitan el sandbox compatible con getSheetItem (servidor de API v1.5 o Experimental).',
          'Puede que Roll20 siga reproduciendo su sonido de chat cuando llega una tirada supersecreta.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Elige el idioma con !eyesonly set language <code>.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
      },
      credits: {
        heading: 'Créditos',
        maintainer: 'Escrito por',
        thanks: 'Gracias a Hellion por la idea.',
      },
    },
  };

  const TRANSLATION$2 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Hemligt slag',
      secretRoll: 'Hemligt slag',
      superSecretRoll: 'Superhemligt slag',
      revealed: 'Hemligt slag avslöjat',
      group: 'Gruppslag: {roll}',
      groupRevealed: 'Gruppslag avslöjat: {roll}',
      check: 'Kontroll av hemliga slag',
      deathSave: 'Dödsslag',
      trigger: 'Utlösare',
      triggers: 'Utlösare',
      settings: 'GMEyesOnly-inställningar',
      status: 'GMEyesOnly-status',
      help: 'GMEyesOnly-kommandon',
      party: 'Gruppen',
      log: 'Logg över hemliga slag',
      trays: 'Tärningsbrickor',
      journal: 'Handouts',
    },
    welcome: {
      body: '**GMEyesOnly {version}** är redo. Öppna menyn för att slå hemliga slag, eller kör kontrollen för att se om det här spelet visar Roll20:s egna kort för hemliga slag.',
    },
    ready: {
      body: '**GMEyesOnly {version}** är redo.',
      hint: 'Slå på "{setting}" under Inställningar om du vill få ett litet startkort varje gång API-sandlådan startar.',
    },
    menu: {
      rolls: 'Hemliga slag',
      tools: 'Verktyg',
      pickCharacter: 'Vem slår?',
      noCharacters: 'Du styr inga rollpersoner. Välj en token du styr, eller fråga SL.',
      rollingFor: 'Slår för **{who}**.',
      optionsFor: '**{roll}** för **{who}**.',
      theParty: 'gruppen',
      pack: 'Slag från: {pack}',
    },
    groups: {
      save: 'Räddningsslag',
      ability: 'Egenskapsslag',
      skill: 'Färdigheter',
      passive: 'Passiva',
      other: 'Dödsslag och övrigt',
      check: 'Tärningar',
      flat: 'Raka slag',
    },
    rollLabels: {
      save: 'Räddningsslag: {name}',
      ability: 'Egenskapsslag: {name}',
      lore: 'Kunskap: {name}',
    },
    rollNames: {
      str: 'Styrka',
      dex: 'Smidighet',
      con: 'Tålighet',
      int: 'Intelligens',
      wis: 'Visdom',
      cha: 'Karisma',
      acrobatics: 'Akrobatik',
      animal_handling: 'Djurhantering',
      arcana: 'Arkana',
      athletics: 'Atletik',
      deception: 'Bedrägeri',
      history: 'Historia',
      insight: 'Insikt',
      intimidation: 'Hotfullhet',
      investigation: 'Undersökning',
      medicine: 'Medicin',
      nature: 'Natur',
      perception: 'Uppmärksamhet',
      performance: 'Uppträdande',
      persuasion: 'Övertalning',
      religion: 'Religion',
      sleight_of_hand: 'Fingerfärdighet',
      stealth: 'Smygande',
      survival: 'Överlevnad',
      crafting: 'Hantverk',
      diplomacy: 'Diplomati',
      occultism: 'Ockultism',
      society: 'Samhälle',
      thievery: 'Tjuvkonster',
      fortitude: 'Uthållighet',
      reflex: 'Reflexer',
      will: 'Vilja',
      passive_perception: 'Passiv uppmärksamhet',
      passive_investigation: 'Passiv undersökning',
      passive_insight: 'Passiv insikt',
      death: 'Dödsslag',
      initiative: 'Initiativ',
      concentration: 'Koncentration',
      flat_concealed: 'Rakt slag (skymd, DC 5)',
      flat_hidden: 'Rakt slag (gömd, DC 11)',
      flat_persistent: 'Rakt slag (ihållande skada, DC 15)',
      flat_custom: 'Rakt slag',
      recovery: 'Slag för återhämtning',
      check_d20: 'd20 + modifikator',
      check_d100: 'd100 under målvärdet',
      check_2d6: '2d6 + modifikator',
      check_3d6: '3d6 under målvärdet',
      check_xin6: 'X på 6',
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Fördel',
      dis: 'Nackdel',
    },
    modes: {
      sr: 'Hemligt',
      ssr: 'Superhemligt',
      ssrShort: 'superhemligt',
    },
    outcomes: {
      critSuccess: 'Kritisk framgång',
      success: 'Framgång',
      failure: 'Misslyckande',
      critFailure: 'Kritiskt misslyckande',
      revive: 'Naturlig 20: på fötter igen',
      twoFailures: 'Naturlig 1: två misslyckanden',
    },
    flags: {
      nat20: 'naturlig 20',
      nat1: 'naturlig 1',
    },
    card: {
      character: 'Rollperson',
      roll: 'Slag',
      dice: 'Tärningar',
      modifier: 'Modifikator',
      total: 'Totalt',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Passivt',
      noDice: 'Inga tärningar: värdet från formuläret',
      noResult: 'Roll20 gav inget resultat. Försök igen, eller kontrollera tärningarna.',
      notOnSheet: 'Hittades inte på formuläret: slogs med +0.',
      supportUnknown:
        'Det här kortet visas eftersom Roll20:s eget hemliga kort kanske inte syns i det här spelet.',
      revealedTo: 'Visat för {count} spelare.',
      revealedNobody: 'Ingen spelare styr den här rollpersonen, så bara SL såg det.',
    },
    player: {
      sent: 'Du har skickat ett hemligt slag till SL',
    },
    group: {
      passes: '{passes} av {total} klarade slaget.',
      skipped: 'Inget sådant slag för: {names}',
      revealedTo: 'Visat för spelarna som styr: {names}',
      revealedNobody: 'Ingen spelare styr: {names}',
    },
    death: {
      prompt: '**{name}** är döende.',
      count: 'Dödsslag: **{s}** framgångar, **{f}** misslyckanden.',
      stable: '**{name}** är stabil.',
      dead: '**{name}** har dött.',
      revive: '**{name}** slog en naturlig 20 och får tillbaka 1 kroppspoäng.',
      written: 'Skrivet på formuläret.',
      notWritten: 'Inte skrivet på formuläret (inställningen "Registrera dödsslag").',
      nobody: 'Ingen är döende. Välj tokens för att slå dödsslag för dem.',
      recovered: '**{name}** är inte längre döende (Döende {from} → 0).',
      dyingNow: '**{name}**: Döende {from} → {to}.',
      recoveryManual: 'Ändra värdet för Döende på formuläret.',
    },
    check: {
      intro:
        'Klicka på knappen nedan. Den skickar ett litet hemligt slag **från din egen webbläsare**, vilket visar om det här spelet har Roll20:s hemliga slag.',
      legacyHint:
        'Om Roll20 svarar **Unrecognized command** körs spelet på Legacy-klienten: klicka på **Legacy-klient**. GMEyesOnly skickar då alltid sitt eget kort.',
      works:
        'Hemliga slag fungerar i det här spelet. GMEyesOnly lämnar nu korten till Roll20 och lägger bara till DC, utfall och Avslöja när det finns något att lägga till.',
      learned:
        'Ett hemligt slag som skrevs i det här spelet nådde GMEyesOnly, så Roll20:s egna hemliga kort syns här. GMEyesOnly slutar upprepa dem.',
      recorded: 'Stöd för hemliga slag: **{status}**.',
      status: 'Stöd för hemliga slag: **{status}**.',
    },
    support: {
      unknown: 'inte kontrollerat än',
      yes: 'Roll20 visar hemliga kort',
      no: 'Legacy-klient: GMEyesOnly visar sina egna kort',
      since: '{status} (sedan {date})',
    },
    party: {
      title: 'Gruppen',
      intro:
        'Kryssa i vilka som deltar i gruppslag och välj sedan ett slag nedan. Varje slag frågar efter en DC (lämna tomt för ingen).',
      none: 'Inga spelarrollpersoner än: en rollperson räknas när en spelare styr den eller när formuläret är för en spelarrollperson.',
      mode: 'Gruppslag är',
      packNote: 'Slag från: {pack}',
      open: 'Grupplistan och knapparna för gruppslag finns i handouten:',
    },
    tray: {
      title: 'Hemlig tärningsbricka',
      superTitle: 'Superhemlig tärningsbricka',
      intro:
        'Klicka för att slå i hemlighet: SL ser resultatet; du ser "Du har skickat ett hemligt slag till SL".',
      superIntro:
        'Superhemliga slag: ingen utom SL vet att de hände. Roll20:s egen Dice Roller har ingen flik för superhemliga slag.',
      advantage: 'Fördel',
      disadvantage: 'Nackdel',
      modifier: '+ modifikator',
      custom: 'Andra tärningar…',
      forSelected: 'Slå för vald token',
      shared: 'Spelarna kan se den hemliga tärningsbrickan.',
      notShared:
        'Bara SL ser brickorna. Slå på "Spelarna får den hemliga tärningsbrickan" för att dela den hemliga.',
    },
    log: {
      title: 'Logg över hemliga slag',
      subtitle: 'nyaste först, upp till {count}',
      empty: 'Inga hemliga slag än.',
      time: 'Tid (UTC)',
      who: 'Vem',
      roll: 'Slag',
      total: 'Totalt',
      dc: 'DC',
      outcome: 'Utfall',
      revealed: 'Avslöjat',
      yes: 'ja',
    },
    trigger: {
      set: '{count} utlösare har placerats.',
      cleared: '{count} utlösare har tagits bort.',
      reset: '{count} utlösare är redo igen.',
      none: 'Inga utlösare än.',
      howTo:
        'Välj en token (en dold på SL-lagret fungerar bra), och sedan: !eyesonly trigger set save dex --dc 13',
      fired: 'Utlösare: **{area}**',
      noRoll: '**{name}** aktiverade en utlösare, men formuläret saknar slaget "{roll}".',
      unnamed: 'namnlös utlösare',
      spent: 'förbrukad',
      once_each: 'en gång per rollperson',
      once_first: 'bara första rollpersonen',
      once_always: 'varje gång',
      firedCount: 'slog {count}×',
    },
    status: {
      version: 'Version',
      support: 'Stöd för hemliga slag',
      pack: 'System',
      partyPack: 'Gruppslag från',
      triggers: 'Utlösare',
      mods: 'Andra Mods som hittades',
      noMods: 'inga',
    },
    journal: {
      rebuilt: 'Handouts för Hjälp, Kommandopanel, Gruppen, Logg och Tärningsbricka har byggts om.',
    },
    values: {
      on: 'På',
      off: 'Av',
    },
    prompts: {
      dc: 'DC (tomt för ingen)',
      modifier: 'Extra modifikator',
      dice: 'Tärningar (till exempel 2d6+1)',
    },
    buttons: {
      menu: 'Meny',
      rollSelected: 'Slå för valda',
      groupRoll: 'Gruppslag',
      party: 'Gruppen',
      deathSaves: 'Dödsslag',
      deathSave: 'Hemligt dödsslag',
      deathSaveSuper: 'Superhemligt',
      dice: 'Tärningar',
      diceSecret: 'Hemliga tärningar',
      diceSuper: 'Superhemliga tärningar',
      trays: 'Tärningsbrickor',
      log: 'Logg',
      triggers: 'Utlösare',
      triggerReset: 'Återställ alla utlösare',
      settings: 'Inställningar',
      help: 'Hjälp',
      status: 'Status',
      check: 'Kontrollera',
      checkNow: 'Kontrollera hemliga slag',
      legacy: 'Legacy-klient',
      works: 'Det fungerade',
      reveal: 'Avslöja',
      revealShort: 'Avslöja',
      revealAll: 'Avslöja för alla',
      revealAllPlayers: 'Avslöja för varje spelare',
      reroll: 'Slå om',
      extraMod: '+ modifikator',
      back: 'Tillbaka',
      all: 'Alla',
      none: 'Inga',
      playersPage: 'Spelarnas sida',
      clearLog: 'Töm loggen',
      reset: 'Återställ',
      remove: 'Ta bort',
      hideReady: 'Dölj vid start',
    },
    errors: {
      internal: 'Något gick fel. API-konsolen har detaljerna.',
      gmOnly: 'Bara SL kan göra det.',
      noTarget: 'Vem slår?',
      noTargetHint: 'Välj en token du styr, eller öppna menyn med !eyesonly.',
      rollUsage: 'Ange vilket slag: en grupp och ett slag.',
      unknownRoll: 'Okänt slag: {roll}',
      unknownRollHint: 'Öppna menyn med !eyesonly för att se slagen för det här formuläret.',
      unknownGroup: 'Okänd sorts slag: {group}',
      badDice: 'De tärningarna kan inte slås: {dice}',
      badDiceHint: 'Använd tärningar som 1d20+3, 2d20kh1, 4d6 eller 3dF.',
      badSetting: 'Kan inte sätta {key} till "{value}".',
      badSettingHint: 'Öppna inställningarna med !eyesonly set.',
      badSupport: 'Använd: !eyesonly support yes, no eller unknown.',
      rollGone: 'Det slaget sparas inte längre.',
      cannotReroll: 'Det slaget kan inte slås om.',
      nobodyRolled: 'Ingen kunde slå det slaget.',
      nobodyRolledHint: 'Kryssa i gruppmedlemmar i handouten Gruppen (!eyesonly party).',
      noDeathSave: '{name} har inget dödsslag på det här formuläret.',
      triggerUsage: 'Välj utlösarens token(s) och ange vilket slag.',
      unknownCommand: 'Okänt kommando: {command}',
      groupDeath: 'Dödsslag slås för de döende: använd Dödsslag.',
    },
    settings: {
      language: {
        label: 'Språk',
        desc: 'Språk för menyer, kort och handouts.',
      },
      pack: {
        label: 'Spelsystem',
        desc: 'Vilka slag menyerna erbjuder. Auto väljer efter varje rollpersons formulär.',
        options: {
          auto: 'Auto (efter formulär)',
          generic: 'Allmänna tärningar',
          dnd5e: 'D&D 5e (2014 och 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Standardslag',
        desc: 'Hemligt eller superhemligt, för slag som inte anger det.',
        options: { sr: 'Hemligt', ssr: 'Superhemligt' },
      },
      playerSuperSecret: {
        label: 'Spelare får slå superhemligt',
        desc: 'Av: spelare slår bara hemliga slag, eftersom en spelare som vet att ett slag skett gör ett superhemligt slag meningslöst.',
      },
      askDc: {
        label: 'Fråga efter DC',
        desc: 'Varje slag, bara gruppslag, eller aldrig. Bara SL tillfrågas.',
        options: { always: 'Varje slag', group: 'Gruppslag', never: 'Aldrig' },
      },
      askOptions: {
        label: 'Visa steget med alternativ',
        desc: 'Fördel, extra modifikator, hemligt eller superhemligt före varje slag. Av: slå direkt.',
      },
      revealEvery: {
        label: 'Avslöja-knapp på varje slag',
        desc: 'Lägg till en SL-rad med Avslöja även när det inte finns någon DC (spel där Roll20 visar sitt eget kort).',
      },
      revealTo: {
        label: 'Avslöja visar för',
        desc: 'Den som slog och rollpersonens spelare, eller alla.',
        options: { roller: 'Den som slog', all: 'Alla' },
      },
      showDcOnReveal: {
        label: 'Visa DC vid avslöjande',
        desc: 'Ta med DC och utfallet när ett slag avslöjas.',
      },
      groupRoll20Cards: {
        label: 'Gruppslag visar Roll20:s kort',
        desc: 'Av: ett gruppslag skickar ett gruppkort i stället för ett Roll20-kort per rollperson.',
      },
      playerTray: {
        label: 'Spelarna får den hemliga tärningsbrickan',
        desc: 'Lägg handouten Hemlig tärningsbricka i varje spelares journal.',
      },
      logSize: {
        label: 'Loggens storlek',
        desc: 'Hur många slag Logg över hemliga slag visar.',
      },
      deathSaveRecord: {
        label: 'Registrera dödsslag',
        desc: 'D&D 5e: kryssa i dödsslagsrutorna på formuläret, så att DeathTracker eller HealthColors räknar dem. Den döende spelaren kan se rutorna.',
        options: { sheet: 'På formuläret', off: 'Bara kortet' },
      },
      deathSavePrompt: {
        label: 'Påminn när en spelarrollperson är döende',
        desc: 'Med DeathTracker: viska en dödsslagsknapp till SL när en spelarrollperson börjar dö.',
      },
      deathSaveTurn: {
        label: 'Påminn i början av deras tur',
        desc: 'Med DeathTracker: viska en dödsslagsknapp till SL när en döende rollpersons tur kommer.',
      },
      triggerOnce: {
        label: 'Utlösare slår',
        desc: 'Standardvärdet för nya utlösare.',
        options: {
          each: 'En gång per rollperson',
          first: 'Bara första rollpersonen',
          always: 'Varje gång',
        },
      },
      showReadyMessage: {
        label: 'Visa startkortet vid start',
        desc: 'Viska ett litet kort med knapparna Meny, Hjälp och Inställningar till SL varje gång API-sandlådan startar.',
      },
    },
    help: {
      menu: 'Öppna menyn.',
      roll: 'Slå för vald(a) token(s) eller din rollperson, t.ex. "roll skill stealth --dc 15 --ssr".',
      ids: 'Slå för dessa tokens eller rollpersoner i stället för de valda.',
      dice: 'Slå vanliga tärningar i hemlighet, t.ex. "dice 2d6+1 --ssr".',
      group: 'SL: slå för varje ikryssad gruppmedlem; ett gruppkort med klarat eller misslyckat.',
      party: 'SL: öppna handouten Gruppen för att kryssa i vilka som deltar i gruppslag.',
      deathsaves: 'SL: hemliga dödsslag för alla döende (DeathTracker), eller för valda tokens.',
      reveal: 'SL: visa ett hemligt slag för den som slog, eller för alla med "all".',
      reroll: 'SL: slå om med samma val.',
      log: 'SL: öppna handouten Logg över hemliga slag ("clear" tömmer den).',
      tray: 'SL: bygg handouterna Hemlig tärningsbricka och Superhemlig tärningsbricka.',
      triggerSet: 'SL: gör vald(a) token(s) till en fällutlösare.',
      trigger: 'SL: ta bort, lista eller återställ utlösare.',
      check: 'SL: kontrollera om det här spelet visar Roll20:s egna hemliga kort.',
      set: 'SL: visa eller ändra inställningar.',
      status: 'SL: version, stöd för hemliga slag och andra Mods som hittades.',
      journal: 'SL: bygg om handouterna.',
      help: 'Visa den här listan.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      rollsDesc: 'Hemliga slag för valda tokens, gruppen eller de döende.',
      diceTitle: 'Tärningar',
      diceDesc: 'Vanliga tärningar, hemliga eller superhemliga, och tärningsbrickorna.',
      partyTitle: 'Gruppen och loggen',
      partyDesc: 'Vilka som deltar i gruppslag, och alla hemliga slag hittills.',
      triggersTitle: 'Utlösare',
      triggersDesc: 'Fälltokens som slår för den som kliver på dem.',
      toolsDesc: 'Inställningar, kontrollen av hemliga slag, status och hjälp.',
      footer: 'Fullständiga instruktioner finns i handouten "{help}".',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Hemliga och superhemliga slag för alla spel',
      footer: 'Knappar för varje kommando finns i handouten "{deck}".',
      overview: {
        heading: 'Översikt',
        body: 'GMEyesOnly gör Roll20:s hemliga slag (/sr) och superhemliga slag (/ssr) enkla: menyer för räddningsslag, egenskapsslag, färdigheter och dödsslag läser modifikatorn från formuläret, SL ser klarat eller misslyckat mot en DC, slag kan avslöjas senare och en logg sparar dem alla. Gruppslag, tärningsbrickor och fällutlösare ingår. Det fungerar med alla spel: D&D 5e (formulär från 2014 och 2024) och Pathfinder 2e har sina slag inbyggda, och vanliga tärningar fungerar överallt.',
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Skriv !eyesonly (eller öppna Kommandopanelen) och klicka på Kontrollera. Kontrollen visar om det här spelet har Roll20:s kort för hemliga slag.',
          'Välj en token och klicka på Slå för valda: välj en sorts slag, sedan slaget, sedan alternativen.',
          'Spelarna skriver !eyesonly för att slå för sina egna rollpersoner.',
          'För ett gruppslag: öppna Gruppen, kryssa i vilka som deltar och klicka på ett slag.',
          'Klicka på Avslöja på ett kort när ögonblicket kommer.',
        ],
      },
      cards: {
        heading: 'Vad SL ser',
        points: [
          'Varje slag skickas som ett riktigt /sr eller /ssr, så i spel som har dem ser SL Roll20:s eget hemliga kort.',
          'När det finns något som Roll20:s kort inte kan visa (en DC, klarat eller misslyckat, ett gruppslag, ett dödsslag), följer en kort SL-rad med utfallet och en Avslöja-knapp.',
          'I spel på Roll20:s Legacy-klient syns hemliga slag inte alls, så GMEyesOnly skickar i stället sitt eget kort med slaget. Tills kontrollen har körts skickar det också sitt eget kort, så att inget går förlorat.',
          'En spelare som slår ett hemligt slag ser "Du har skickat ett hemligt slag till SL", som i Roll20. Ett superhemligt slag visar ingenting för spelaren.',
          'Hemliga slag som skrivs för hand, eller slås med Roll20:s Dice Roller eller token-reaktioner, loggas också.',
        ],
      },
      players: {
        heading: 'Spelare',
        points: [
          'Spelare slår för rollpersoner de styr, från !eyesonly eller den hemliga tärningsbrickan.',
          'Spelare slår hemliga slag; superhemliga slag är för SL om inte "Spelare får slå superhemligt" är på.',
          'Modifikatorerna kommer från formuläret, så spelarna behöver inte kunna attributnamnen.',
        ],
      },
      group: {
        heading: 'Gruppslag',
        points: [
          'Handouten Gruppen listar varje spelarrollperson (styrd av en spelare, eller en spelarrollperson enligt sitt formulär) med en kryssruta. Klicka på ett namn för att kryssa i eller ur det; Alla, Inga och Spelarnas sida ställer in alla på en gång.',
          'Klicka på ett slag i handouten Gruppen, eller på Gruppslag i menyn, för att slå för alla ikryssade. Ett gruppkort visar varje summa och klarat eller misslyckat.',
          'Avslöja för varje spelare, Avslöja för alla, eller avslöja en rad i taget. Med Avslöja för varje spelare ser varje spelare bara sitt eget slag, och SL får en sammanfattning.',
          'Att välja flera tokens och slå ger också ett gruppkort.',
          'Passiv uppmärksamhet och de andra passiva värdena behöver inga tärningar.',
        ],
      },
      deathSaves: {
        heading: 'Dödsslag',
        points: [
          'Dödsslag i D&D 5e: 10 eller mer lyckas, en naturlig 1 räknas som två misslyckanden, en naturlig 20 ställer rollpersonen på fötter igen med 1 kroppspoäng. Tre framgångar: stabil; tre misslyckanden: död.',
          'Med "Registrera dödsslag" på kryssar GMEyesOnly i formulärets rutor, och DeathTracker eller HealthColors räknar dem som vanligt. Den döende spelaren kan se rutorna på sitt formulär.',
          'När DeathTracker är installerat får SL en dödsslagsknapp när en spelarrollperson börjar dö, och !eyesonly deathsaves slår för alla döende.',
          'Pathfinder 2e: återhämtningsslaget använder DC 10 + värdet för Döende; ändra Döende på formuläret efteråt.',
        ],
      },
      trays: {
        heading: 'Tärningsbrickor',
        points: [
          'Den superhemliga tärningsbrickan (bara SL) och den hemliga tärningsbrickan är upplagda som Roll20:s Dice Roller: ett klick slår 1 till 6 av vilken tärning som helst.',
          'Roll20:s Dice Roller har ingen flik för superhemliga slag; den superhemliga tärningsbrickan fyller den luckan.',
          'Den hemliga tärningsbrickan når spelarna bara när "Spelarna får den hemliga tärningsbrickan" är på.',
          'Knapparna under rutnätet öppnar slagmenyn för vald token.',
        ],
      },
      triggers: {
        heading: 'Fällutlösare',
        points: [
          'Välj en token (en dold token på SL-lagret fungerar bra) och kör !eyesonly trigger set save dex --dc 13.',
          'När en spelarrollpersons token stannar inuti den slår GMEyesOnly superhemligt för rollpersonen och viskar resultatet till SL.',
          '--once each: varje rollperson slår en gång; --once first: bara den första rollpersonen; --once always: varje gång en token kommer in.',
          '--radius 2 använder en cirkel på 2 rutor runt utlösaren i stället för dess egen storlek.',
          'Förflyttningar gjorda med TokenMod upptäcks också.',
        ],
      },
      systems: {
        heading: 'Spelsystem',
        points: [
          'D&D 5e, formulär från 2014 och 2024: räddningsslag, egenskapsslag, alla 18 färdigheter, passiv uppmärksamhet, undersökning och insikt, dödsslag, initiativ och koncentration, med fördel och nackdel.',
          'Pathfinder 2e (Roll20-formuläret): räddningsslag, Uppmärksamhet, färdigheter med alla kunskapsfärdigheter (Lore), raka slag och återhämtningsslag, med fyra grader av framgång.',
          'Allmänt: d20 + modifikator, d100 under ett målvärde, 2d6, 3d6 och X på 6, för alla spel utan formulärstöd.',
          'Auto väljer efter varje rollpersons formulär; inställningen Spelsystem bestämmer ett för hela spelet.',
        ],
      },
      handouts: {
        heading: 'Handouts',
        colName: 'Handout',
        colDesc: 'Vad den är till för',
        party: 'Bara SL: kryssrutor för gruppslag, och knapparna för gruppslag.',
        superTray: 'Bara SL: tärningsrutnät för superhemliga slag.',
        tray: 'Tärningsrutnät för hemliga slag; i spelarnas journaler när SL tillåter det.',
        log: 'Bara SL: de nyaste hemliga slagen, med Avslöja-knappar.',
        deck: 'Bara SL: knappar för varje kommando.',
      },
      mods: {
        heading: 'Samarbete med andra Mods',
        points: [
          'DeathTracker: dödsslagsknappar för de döende, och dödsslag på formuläret räknas direkt.',
          'HealthColors: dödsslag som skrivs på formuläret räknas som vanligt.',
          'TokenMod: utlösartokens ser förflyttningar gjorda med TokenMod.',
          'Andra Mods kan slå hemligt via GMEyesOnly.roll() och lyssna på varje slag med GMEyesOnly.onRoll(); se README.',
        ],
      },
      commands: {
        heading: 'Kommandon',
        intro:
          'Varje kommando börjar med !eyesonly. Flaggor: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        intro: 'Ändra inställningar med !eyesonly set, eller via knappen Inställningar.',
        colKey: 'Nyckel',
        colName: 'Inställning',
        colDesc: 'Vad den gör',
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'Inget hemligt kort från Roll20 syns: spelet kan köras på Legacy-klienten. Kör kontrollen (!eyesonly check); GMEyesOnly skickar då sina egna kort.',
          'En modifikator visas som +0: formuläret har inte det värdet. Kortet säger "Hittades inte på formuläret".',
          'Formulär för D&D 2024 kräver sandlådan som stöder getSheetItem (API-server v1.5 eller Experimental).',
          'Roll20 kan fortfarande spela sitt chattljud när ett superhemligt slag kommer in.',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Välj språk med !eyesonly set language <kod>.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
        switch: 'Klicka på en kod för att byta till det språket.',
      },
      credits: {
        heading: 'Medverkande',
        maintainer: 'Skrivet av',
        thanks: 'Tack till Hellion för idén.',
      },
    },
  };

  const TRANSLATION$1 = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Gizli Atış',
      secretRoll: 'Gizli Atış',
      superSecretRoll: 'Çok Gizli Atış',
      revealed: 'Gizli Atış Açıklandı',
      group: 'Grup Atışı: {roll}',
      groupRevealed: 'Grup Atışı Açıklandı: {roll}',
      check: 'Gizli Atış Kontrolü',
      deathSave: 'Ölüm Kurtarma Zarı',
      trigger: 'Tetik',
      triggers: 'Tetikler',
      settings: 'GMEyesOnly Ayarları',
      status: 'GMEyesOnly Durumu',
      help: 'GMEyesOnly Komutları',
      party: 'Parti',
      log: 'Gizli Atış Kaydı',
      trays: 'Zar Tepsileri',
      journal: 'Belgeler',
    },
    welcome: {
      body: "**GMEyesOnly {version}** hazır. Gizli atış yapmak için menüyü açın ya da bu oyunun Roll20'nin kendi gizli atış kartlarını gösterip göstermediğini görmek için kontrolü çalıştırın.",
    },
    ready: {
      body: '**GMEyesOnly {version}** hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    menu: {
      rolls: 'Gizli atışlar',
      tools: 'Araçlar',
      pickCharacter: 'Kim atıyor?',
      noCharacters:
        "Kontrol ettiğiniz bir karakter yok. Kontrol ettiğiniz bir tokeni seçin ya da GM'ye sorun.",
      rollingFor: 'Atan: **{who}**.',
      optionsFor: '**{roll}** — **{who}**.',
      theParty: 'parti',
      pack: 'Atışların kaynağı: {pack}',
    },
    groups: {
      save: 'Kurtarma Zarları',
      ability: 'Yetenek Kontrolleri',
      skill: 'Beceriler',
      passive: 'Pasif',
      other: 'Ölüm Kurtarma Zarı ve Diğerleri',
      check: 'Zarlar',
      flat: 'Düz Kontroller',
    },
    rollLabels: {
      save: '{name} kurtarma zarı',
      ability: '{name} kontrolü',
      lore: 'Bilgi: {name}',
    },
    rollNames: {
      str: 'Güç',
      dex: 'Çeviklik',
      con: 'Dayanıklılık',
      int: 'Zekâ',
      wis: 'Bilgelik',
      cha: 'Karizma',
      acrobatics: 'Akrobasi',
      animal_handling: 'Hayvan Terbiyesi',
      arcana: 'Gizem Bilgisi',
      athletics: 'Atletizm',
      deception: 'Aldatma',
      history: 'Tarih',
      insight: 'Sezgi',
      intimidation: 'Gözdağı',
      investigation: 'Araştırma',
      medicine: 'Tıp',
      nature: 'Doğa',
      perception: 'Algı',
      performance: 'Gösteri',
      persuasion: 'İkna',
      religion: 'Din',
      sleight_of_hand: 'El Çabukluğu',
      stealth: 'Gizlilik',
      survival: 'Hayatta Kalma',
      crafting: 'Zanaat',
      diplomacy: 'Diplomasi',
      occultism: 'Okültizm',
      society: 'Toplum',
      thievery: 'Hırsızlık',
      fortitude: 'Metanet',
      reflex: 'Refleks',
      will: 'İrade',
      passive_perception: 'Pasif Algı',
      passive_investigation: 'Pasif Araştırma',
      passive_insight: 'Pasif Sezgi',
      death: 'Ölüm kurtarma zarı',
      initiative: 'İnisiyatif',
      concentration: 'Konsantrasyon',
      flat_concealed: 'Düz kontrol (örtülü, DC 5)',
      flat_hidden: 'Düz kontrol (gizlenmiş, DC 11)',
      flat_persistent: 'Düz kontrol (kalıcı hasar, DC 15)',
      flat_custom: 'Düz kontrol',
      recovery: 'İyileşme kontrolü',
      check_d20: 'd20 + değiştirici',
      check_d100: 'hedefin altında d100',
      check_2d6: '2d6 + değiştirici',
      check_3d6: 'hedefin altında 3d6',
      check_xin6: "6'da X",
    },
    rollModes: {
      normal: 'Normal',
      adv: 'Avantaj',
      dis: 'Dezavantaj',
    },
    modes: {
      sr: 'Gizli',
      ssr: 'Çok gizli',
      ssrShort: 'çok gizli',
    },
    outcomes: {
      critSuccess: 'Kritik başarı',
      success: 'Başarı',
      failure: 'Başarısızlık',
      critFailure: 'Kritik başarısızlık',
      revive: 'Doğal 20: yeniden ayakta',
      twoFailures: 'Doğal 1: iki başarısızlık',
    },
    flags: {
      nat20: 'doğal 20',
      nat1: 'doğal 1',
    },
    card: {
      character: 'Karakter',
      roll: 'Atış',
      dice: 'Zarlar',
      modifier: 'Değiştirici',
      total: 'Toplam',
      dc: 'DC',
      dcValue: 'DC {dc}',
      passive: 'Pasif',
      noDice: 'Zar yok: kağıttaki değer',
      noResult: 'Roll20 bir sonuç döndürmedi. Yeniden deneyin ya da zarları kontrol edin.',
      notOnSheet: 'Kağıtta bulunamadı: +0 ile atıldı.',
      supportUnknown:
        "Bu kart burada, çünkü Roll20'nin kendi gizli kartı bu oyunda görünmeyebilir.",
      revealedTo: '{count} oyuncuya gösterildi.',
      revealedNobody: 'Bu karakteri hiçbir oyuncu kontrol etmiyor, bu yüzden yalnızca GM gördü.',
    },
    player: {
      sent: "GM'ye gizli bir atış gönderdiniz",
    },
    group: {
      passes: '{total} kişiden {passes} kişi geçti.',
      skipped: 'Bu atış şunlarda yok: {names}',
      revealedTo: 'Şunların oyuncularına gösterildi: {names}',
      revealedNobody: 'Hiçbir oyuncunun kontrol etmediği: {names}',
    },
    death: {
      prompt: '**{name}** ölmek üzere.',
      count: 'Ölüm kurtarma zarları: **{s}** başarı, **{f}** başarısızlık.',
      stable: '**{name}** artık dengede.',
      dead: '**{name}** öldü.',
      revive: '**{name}** doğal 20 attı ve 1 can puanı kazandı.',
      written: 'Kağıda yazıldı.',
      notWritten: 'Kağıda yazılmadı ("Ölüm kurtarma zarlarını kaydet" ayarı).',
      nobody: 'Ölmek üzere olan kimse yok. Ölüm kurtarma zarı atmak için tokenleri seçin.',
      recovered: '**{name}** artık ölmekte değil (Ölmekte {from} → 0).',
      dyingNow: '**{name}**: Ölmekte {from} → {to}.',
      recoveryManual: 'Kağıttaki Ölmekte değerini değiştirin.',
    },
    check: {
      intro:
        "Aşağıdaki düğmeye tıklayın. **Kendi tarayıcınızdan** küçük bir gizli atış gönderir ve bu oyunda Roll20'nin gizli atışlarının olup olmadığını gösterir.",
      legacyHint:
        'Roll20 **Unrecognized command** derse, bu oyun Legacy istemcidedir: **Legacy istemci** düğmesine tıklayın. GMEyesOnly bundan sonra hep kendi kartını gönderir.',
      works:
        "Bu oyunda gizli atışlar çalışıyor. GMEyesOnly artık kartları Roll20'ye bırakır ve yalnızca eklenecek bir şey olduğunda DC, sonuç ve Açıkla düğmesini ekler.",
      learned:
        "Bu oyunda yazılan bir gizli atış GMEyesOnly'ye ulaştı, yani Roll20'nin kendi gizli kartları burada görünüyor. GMEyesOnly onları tekrarlamayı bırakacak.",
      recorded: 'Gizli atış desteği: **{status}**.',
      status: 'Gizli atış desteği: **{status}**.',
    },
    support: {
      unknown: 'henüz kontrol edilmedi',
      yes: 'Roll20 gizli kartları gösteriyor',
      no: 'Legacy istemci: GMEyesOnly kendi kartlarını gösteriyor',
      since: '{status} ({date} itibarıyla)',
    },
    party: {
      title: 'Parti',
      intro:
        'Grup atışlarına kimlerin katılacağını işaretleyin, sonra aşağıdan bir atış seçin. Her atış bir DC sorar (yoksa boş bırakın).',
      none: 'Henüz oyuncu karakteri yok: bir karakter, bir oyuncu onu kontrol ettiğinde ya da kağıdı bir oyuncu karakteri kağıdı olduğunda sayılır.',
      mode: 'Grup atışları:',
      packNote: 'Atışların kaynağı: {pack}',
      open: 'Parti listesi ve grup atışı düğmeleri belgede:',
    },
    tray: {
      title: 'Gizli Zar Tepsisi',
      superTitle: 'Çok Gizli Zar Tepsisi',
      intro:
        'Gizlice atmak için tıklayın: GM sonucu görür; siz "GM\'e gizli bir atış gönderdiniz" mesajını görürsünüz.',
      superIntro:
        "Çok gizli atışlar: GM dışında kimse atış yapıldığını bilmez. Roll20'nin kendi Zar Atıcısında Çok Gizli sekmesi yoktur.",
      advantage: 'Avantaj',
      disadvantage: 'Dezavantaj',
      modifier: '+ değiştirici',
      custom: 'Diğer zarlar…',
      forSelected: 'Seçili token için at',
      shared: 'Oyuncular Gizli Zar Tepsisini görebilir.',
      notShared:
        'Tepsileri yalnızca GM görür. Gizli olanı paylaşmak için "Oyunculara Gizli Zar Tepsisi verilsin" ayarını açın.',
    },
    log: {
      title: 'Gizli Atış Kaydı',
      subtitle: 'en yenisi başta, en fazla {count}',
      empty: 'Henüz gizli atış yok.',
      time: 'Saat (UTC)',
      who: 'Kim',
      roll: 'Atış',
      total: 'Toplam',
      dc: 'DC',
      outcome: 'Sonuç',
      revealed: 'Açıklandı',
      yes: 'evet',
    },
    trigger: {
      set: '{count} tetik kuruldu.',
      cleared: '{count} tetik kaldırıldı.',
      reset: '{count} tetik yeniden hazır.',
      none: 'Henüz tetik yok.',
      howTo:
        'Bir token seçin (GM katmanında gizli bir token iyi iş görür), sonra: !eyesonly trigger set save dex --dc 13',
      fired: 'Tetik: **{area}**',
      noRoll: '**{name}** bir tetiği çalıştırdı, ama kağıdında "{roll}" atışı yok.',
      unnamed: 'adsız tetik',
      spent: 'kullanıldı',
      once_each: 'karakter başına bir kez',
      once_first: 'yalnızca ilk karakter',
      once_always: 'her seferinde',
      firedCount: '{count} kez atıldı',
    },
    status: {
      version: 'Sürüm',
      support: 'Gizli atış desteği',
      pack: 'Sistem',
      partyPack: 'Parti atışlarının kaynağı',
      triggers: 'Tetikler',
      mods: "Bulunan diğer Mod'lar",
      noMods: 'yok',
    },
    journal: {
      rebuilt: 'Yardım, Komut Paneli, Parti, Kayıt ve Zar Tepsisi belgeleri yeniden oluşturuldu.',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
    },
    prompts: {
      dc: 'DC (yoksa boş)',
      modifier: 'Ek değiştirici',
      dice: 'Zarlar (örneğin 2d6+1)',
    },
    buttons: {
      menu: 'Menü',
      rollSelected: 'Seçililer için at',
      groupRoll: 'Grup atışı',
      party: 'Parti',
      deathSaves: 'Ölüm kurtarma zarları',
      deathSave: 'Gizli ölüm kurtarma zarı',
      deathSaveSuper: 'Çok gizli',
      dice: 'Zarlar',
      diceSecret: 'Gizli zarlar',
      diceSuper: 'Çok gizli zarlar',
      trays: 'Zar tepsileri',
      log: 'Kayıt',
      triggers: 'Tetikler',
      triggerReset: 'Tüm tetikleri sıfırla',
      settings: 'Ayarlar',
      help: 'Yardım',
      status: 'Durum',
      check: 'Kontrol',
      checkNow: 'Gizli atışları kontrol et',
      legacy: 'Legacy istemci',
      works: 'Çalıştı',
      reveal: 'Açıkla',
      revealShort: 'Açıkla',
      revealAll: 'Herkese açıkla',
      revealAllPlayers: 'Her oyuncuya açıkla',
      reroll: 'Yeniden at',
      extraMod: '+ değiştirici',
      back: 'Geri',
      all: 'Hepsi',
      none: 'Hiçbiri',
      playersPage: 'Oyuncuların sayfası',
      clearLog: 'Kaydı temizle',
      reset: 'Sıfırla',
      remove: 'Kaldır',
      hideReady: 'Başlangıçta gizle',
    },
    errors: {
      internal: 'Bir şeyler ters gitti. Ayrıntılar API konsolunda.',
      gmOnly: 'Bunu yalnızca GM yapabilir.',
      noTarget: 'Kim atıyor?',
      noTargetHint: 'Kontrol ettiğiniz bir tokeni seçin ya da menüyü !eyesonly ile açın.',
      rollUsage: 'Hangi atış olduğunu söyleyin: bir tür ve bir atış.',
      unknownRoll: 'Bilinmeyen atış: {roll}',
      unknownRollHint: 'Bu kağıdın atışlarını görmek için menüyü !eyesonly ile açın.',
      unknownGroup: 'Bilinmeyen atış türü: {group}',
      badDice: 'Bu zarlar atılamaz: {dice}',
      badDiceHint: '1d20+3, 2d20kh1, 4d6 ya da 3dF gibi zarlar kullanın.',
      badSetting: '{key} "{value}" olarak ayarlanamıyor.',
      badSettingHint: 'Ayarları !eyesonly set ile açın.',
      badSupport: 'Kullanım: !eyesonly support yes, no ya da unknown.',
      rollGone: 'Bu atış artık saklanmıyor.',
      cannotReroll: 'Bu atış yeniden atılamaz.',
      nobodyRolled: 'Bu atışı kimse yapamadı.',
      nobodyRolledHint: 'Parti belgesinde parti üyelerini işaretleyin (!eyesonly party).',
      noDeathSave: 'Bu kağıtta ölüm kurtarma zarı yok: {name}',
      triggerUsage: 'Tetik tokenlerini seçin ve hangi atış olduğunu söyleyin.',
      unknownCommand: 'Bilinmeyen komut: {command}',
      groupDeath:
        'Ölüm kurtarma zarlarını ölmek üzere olanlar atar: Ölüm kurtarma zarları düğmesini kullanın.',
    },
    settings: {
      language: {
        label: 'Dil',
        desc: 'Menüler, kartlar ve belgeler için dil.',
      },
      pack: {
        label: 'Oyun sistemi',
        desc: 'Menülerin hangi atışları sunacağı. Otomatik, her karakterin kağıdına göre seçer.',
        options: {
          auto: 'Otomatik (kağıda göre)',
          generic: 'Genel zarlar',
          dnd5e: 'D&D 5e (2014 ve 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Varsayılan atış',
        desc: 'Belirtilmeyen atışlar için gizli ya da çok gizli.',
        options: { sr: 'Gizli', ssr: 'Çok gizli' },
      },
      playerSuperSecret: {
        label: 'Oyuncular çok gizli atabilir',
        desc: 'Kapalı: oyuncular yalnızca gizli atış yapar, çünkü atışın yapıldığını bilen bir oyuncu çok gizli atışın amacını boşa çıkarır.',
      },
      askDc: {
        label: 'DC sor',
        desc: "Her atışta, yalnızca grup atışlarında ya da hiçbir zaman. Yalnızca GM'ye sorulur.",
        options: { always: 'Her atış', group: 'Grup atışları', never: 'Hiçbir zaman' },
      },
      askOptions: {
        label: 'Seçenekler adımını göster',
        desc: 'Her atıştan önce avantaj, ek değiştirici, gizli ya da çok gizli. Kapalı: hemen at.',
      },
      revealEvery: {
        label: 'Her atışta Açıkla düğmesi',
        desc: "DC olmasa bile Açıkla düğmeli bir GM satırı ekler (Roll20'nin kendi kartını gösterdiği oyunlar için).",
      },
      revealTo: {
        label: 'Açıklama kime gösterilir',
        desc: 'Atana ve karakterin oyuncularına ya da herkese.',
        options: { roller: 'Atan kişi', all: 'Herkes' },
      },
      showDcOnReveal: {
        label: "Açıklarken DC'yi göster",
        desc: "Bir atış açıklandığında DC'yi ve sonucu da ekle.",
      },
      groupRoll20Cards: {
        label: 'Grup atışları Roll20 kartlarını gösterir',
        desc: 'Kapalı: grup atışı, her karakter için bir Roll20 kartı yerine tek bir grup kartı gönderir.',
      },
      playerTray: {
        label: 'Oyunculara Gizli Zar Tepsisi verilsin',
        desc: 'Gizli Zar Tepsisi belgesini her oyuncunun günlüğüne koy.',
      },
      logSize: {
        label: 'Kayıt boyutu',
        desc: 'Gizli Atış Kaydının kaç atış göstereceği.',
      },
      deathSaveRecord: {
        label: 'Ölüm kurtarma zarlarını kaydet',
        desc: 'D&D 5e: kağıttaki ölüm kurtarma kutularını işaretle, böylece DeathTracker ya da HealthColors onları sayar. Ölmek üzere olan oyuncu kutuları görebilir.',
        options: { sheet: 'Kağıda', off: 'Yalnızca kart' },
      },
      deathSavePrompt: {
        label: 'Bir oyuncu karakteri ölmek üzereyken uyar',
        desc: "DeathTracker ile: bir oyuncu karakteri ölmeye başladığında GM'ye bir ölüm kurtarma zarı düğmesi fısılda.",
      },
      deathSaveTurn: {
        label: 'Sırası başladığında uyar',
        desc: "DeathTracker ile: ölmek üzere olan bir karakterin sırası geldiğinde GM'ye bir ölüm kurtarma zarı düğmesi fısılda.",
      },
      triggerOnce: {
        label: 'Tetikler atar',
        desc: 'Yeni tetikler için varsayılan.',
        options: {
          each: 'Karakter başına bir kez',
          first: 'Yalnızca ilk karakter',
          always: 'Her seferinde',
        },
      },
      showReadyMessage: {
        label: 'Başlangıçta hazır mesajını göster',
        desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Ayarlar düğmeli kısa bir kart fısıldar.",
      },
    },
    help: {
      menu: 'Menüyü açar.',
      roll: 'Seçili token(ler) ya da karakteriniz için atar, örneğin "roll skill stealth --dc 15 --ssr".',
      ids: 'Seçili olanlar yerine bu tokenler ya da karakterler için atar.',
      dice: 'Sıradan zarları gizlice atar, örneğin "dice 2d6+1 --ssr".',
      group:
        'GM: işaretli her parti üyesi için atar; geçti ya da kaldı bilgisiyle tek bir grup kartı.',
      party: 'GM: grup atışlarına kimin katılacağını işaretlemek için Parti belgesini açar.',
      deathsaves:
        'GM: ölmek üzere olan herkes (DeathTracker) ya da seçili tokenler için gizli ölüm kurtarma zarları.',
      reveal: 'GM: gizli bir atışı atana, ya da "all" ile herkese gösterir.',
      reroll: 'GM: aynı seçimlerle yeniden atar.',
      log: 'GM: Gizli Atış Kaydı belgesini açar ("clear" onu boşaltır).',
      tray: 'GM: Gizli ve Çok Gizli Zar Tepsisi belgelerini oluşturur.',
      triggerSet: 'GM: seçili token(ler)i bir tuzak tetiği yapar.',
      trigger: 'GM: tetikleri kaldırır, listeler ya da sıfırlar.',
      check:
        "GM: bu oyunun Roll20'nin kendi gizli kartlarını gösterip göstermediğini kontrol eder.",
      set: 'GM: ayarları gösterir ya da değiştirir.',
      status: "GM: sürüm, gizli atış desteği ve bulunan diğer Mod'lar.",
      journal: 'GM: belgeleri yeniden oluşturur.',
      help: 'Bu listeyi gösterir.',
    },
    deck: {
      subtitle: 'Komut Paneli',
      rollsDesc: 'Seçili tokenler, parti ya da ölmek üzere olanlar için gizli atışlar.',
      diceTitle: 'Zarlar',
      diceDesc: 'Gizli ya da çok gizli sıradan zarlar ve zar tepsileri.',
      partyTitle: 'Parti ve kayıt',
      partyDesc: 'Grup atışlarına kimin katıldığı ve şimdiye kadarki tüm gizli atışlar.',
      triggersTitle: 'Tetikler',
      triggersDesc: 'Üzerine basan kim olursa onun için atan tuzak tokenleri.',
      toolsDesc: 'Ayarlar, gizli atış kontrolü, durum ve yardım.',
      footer: 'Tam açıklamalar "{help}" belgesinde.',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'Her oyun için gizli ve çok gizli atışlar',
      footer: 'Her komutun düğmesi "{deck}" belgesinde.',
      overview: {
        heading: 'Genel bakış',
        body: "GMEyesOnly, Roll20'nin Gizli Atışlarını (/sr) ve Çok Gizli Atışlarını (/ssr) kolaylaştırır: kurtarma zarları, yetenek kontrolleri, beceriler ve ölüm kurtarma zarları için menüler değiştiriciyi kağıttan okur, GM bir DC'ye karşı geçti ya da kaldı sonucunu görür, atışlar sonradan açıklanabilir ve bir kayıt hepsini tutar. Grup atışları, zar tepsileri ve tuzak tetikleri de dahildir. Her oyunla çalışır: D&D 5e (2014 ve 2024 kağıtları) ve Pathfinder 2e atışları yerleşiktir, sıradan zarlar her yerde çalışır.",
      },
      quickStart: {
        heading: 'Hızlı başlangıç',
        steps: [
          "!eyesonly yazın (ya da Komut Panelini açın) ve Kontrol düğmesine tıklayın. Kontrol, bu oyunda Roll20'nin gizli atış kartlarının olup olmadığını gösterir.",
          'Bir token seçin ve Seçililer için at düğmesine tıklayın: önce atış türünü, sonra atışı, sonra seçenekleri seçin.',
          'Oyuncular kendi karakterleri için atmak üzere !eyesonly yazar.',
          'Parti atışı için Parti belgesini açın, katılanları işaretleyin ve bir atışa tıklayın.',
          'Zamanı gelince karttaki Açıkla düğmesine tıklayın.',
        ],
      },
      cards: {
        heading: 'GM ne görür',
        points: [
          "Her atış gerçek bir /sr ya da /ssr olarak gönderilir, böylece bunların olduğu oyunlarda GM Roll20'nin kendi gizli kartını görür.",
          "Roll20'nin kartının gösteremediği bir şey olduğunda (DC, geçti ya da kaldı, grup atışı, ölüm kurtarma zarı), ardından sonucu ve Açıkla düğmesini içeren kısa bir GM satırı gelir.",
          "Roll20'nin Legacy istemcisindeki oyunlarda gizli atışlar hiç görünmez, bu yüzden GMEyesOnly bunun yerine atışla birlikte kendi kartını gönderir. Kontrol çalıştırılana kadar da kendi kartını gönderir, böylece hiçbir şey kaybolmaz.",
          'Gizli atış yapan oyuncu, Roll20\'deki gibi "GM\'e gizli bir atış gönderdiniz" mesajını görür. Çok gizli atış oyuncuya hiçbir şey göstermez.',
          "Elle yazılan ya da Roll20'nin Zar Atıcısı veya token Tepkileri ile yapılan gizli atışlar da kaydedilir.",
        ],
      },
      players: {
        heading: 'Oyuncular',
        points: [
          'Oyuncular, kontrol ettikleri karakterler için !eyesonly ya da Gizli Zar Tepsisi ile atar.',
          'Oyuncular gizli atış yapar; "Oyuncular çok gizli atabilir" açık değilse çok gizli atışlar GM içindir.',
          'Değiştiriciler kağıttan gelir, bu yüzden oyuncuların öznitelik adlarını bilmesi gerekmez.',
        ],
      },
      group: {
        heading: 'Grup atışları',
        points: [
          'Parti belgesi her oyuncu karakterini (bir oyuncunun kontrol ettiği ya da kağıdına göre oyuncu karakteri olan) bir onay kutusuyla listeler. İşaretlemek ya da işareti kaldırmak için bir ada tıklayın; Hepsi, Hiçbiri ve Oyuncuların sayfası hepsini birden ayarlar.',
          'İşaretli herkes için atmak üzere Parti belgesinde bir atışa ya da menüde Grup atışı düğmesine tıklayın. Tek bir grup kartı her toplamı ve geçti ya da kaldı sonucunu gösterir.',
          'Her oyuncuya açıkla, Herkese açıkla ya da satırları tek tek açıklayın. Her oyuncuya açıkla ile her oyuncu yalnızca kendi atışını görür, GM ise tek bir özet alır.',
          'Birkaç token seçip atmak da bir grup kartı oluşturur.',
          'Pasif Algı ve diğer pasif değerler zar gerektirmez.',
        ],
      },
      deathSaves: {
        heading: 'Ölüm kurtarma zarları',
        points: [
          'D&D 5e ölüm kurtarma zarları: 10 ya da üstü başarılıdır, doğal 1 iki başarısızlık sayılır, doğal 20 karakteri 1 can puanıyla geri getirir. Üç başarı: dengede; üç başarısızlık: ölü.',
          '"Ölüm kurtarma zarlarını kaydet" açıkken GMEyesOnly kağıttaki kutuları işaretler, DeathTracker ya da HealthColors da onları her zamanki gibi sayar. Ölmek üzere olan oyuncu kutuları kendi kağıdında görebilir.',
          'DeathTracker kuruluysa, bir oyuncu karakteri ölmeye başladığında GM bir ölüm kurtarma zarı düğmesi alır ve !eyesonly deathsaves ölmek üzere olan herkes için atar.',
          'Pathfinder 2e: iyileşme kontrolü DC 10 + Ölmekte değerini kullanır; ardından kağıttaki Ölmekte değerini değiştirin.',
        ],
      },
      trays: {
        heading: 'Zar tepsileri',
        points: [
          "Çok Gizli Zar Tepsisi (yalnızca GM) ve Gizli Zar Tepsisi, Roll20'nin Zar Atıcısı gibi düzenlenmiştir: tek tıklama herhangi bir zardan 1 ile 6 arası atar.",
          "Roll20'nin Zar Atıcısında Çok Gizli sekmesi yoktur; Çok Gizli Zar Tepsisi bu boşluğu doldurur.",
          'Gizli Zar Tepsisi oyunculara yalnızca "Oyunculara Gizli Zar Tepsisi verilsin" açıkken ulaşır.',
          'Izgaranın altındaki düğmeler seçili token için atış menüsünü açar.',
        ],
      },
      triggers: {
        heading: 'Tuzak tetikleri',
        points: [
          'Bir token seçin (GM katmanında gizli bir token iyi iş görür) ve !eyesonly trigger set save dex --dc 13 komutunu çalıştırın.',
          "Bir oyuncu karakterinin tokeni içinde durduğunda GMEyesOnly onun için çok gizli atar ve sonucu GM'ye fısıldar.",
          '--once each: her karakter bir kez atar; --once first: yalnızca ilk karakter; --once always: bir token her girdiğinde.',
          '--radius 2, tetiğin kendi boyutu yerine çevresinde 2 kareli bir daire kullanır.',
          'TokenMod ile yapılan hareketler de görülür.',
        ],
      },
      systems: {
        heading: 'Oyun sistemleri',
        points: [
          'D&D 5e, 2014 ve 2024 kağıtları: kurtarma zarları, yetenek kontrolleri, 18 becerinin tümü, pasif Algı, Araştırma ve Sezgi, ölüm kurtarma zarları, inisiyatif ve konsantrasyon; avantaj ve dezavantajla.',
          'Pathfinder 2e (Roll20 kağıdı): kurtarma zarları, Algı, beceriler ve her Bilgi (Lore), düz kontroller ve iyileşme kontrolleri; dört başarı derecesiyle.',
          "Genel: d20 + değiştirici, hedefin altında d100, 2d6, 3d6 ve 6'da X; kağıt desteği olmayan her oyun için.",
          'Otomatik, her karakterin kağıdına göre seçer; Oyun sistemi ayarı tüm oyun için birini sabitler.',
        ],
      },
      handouts: {
        heading: 'Belgeler',
        colName: 'Belge',
        colDesc: 'Ne işe yarar',
        party: 'Yalnızca GM: grup atışları için onay kutuları ve grup atışı düğmeleri.',
        superTray: 'Yalnızca GM: çok gizli atışlar için zar ızgarası.',
        tray: 'Gizli atışlar için zar ızgarası; GM izin verirse oyuncuların günlüklerinde.',
        log: 'Yalnızca GM: Açıkla düğmeleriyle en yeni gizli atışlar.',
        deck: 'Yalnızca GM: her komut için düğmeler.',
      },
      mods: {
        heading: "Diğer Mod'larla çalışma",
        points: [
          'DeathTracker: ölmek üzere olanlar için ölüm kurtarma zarı düğmeleri; kağıttaki ölüm kurtarma zarları da hemen sayılır.',
          'HealthColors: kağıda yazılan ölüm kurtarma zarları her zamanki gibi sayılır.',
          'TokenMod: tetik tokenleri TokenMod ile yapılan hareketleri görür.',
          "Diğer Mod'lar GMEyesOnly.roll() ile gizlice atabilir ve GMEyesOnly.onRoll() ile her atışı duyabilir; README'ye bakın.",
        ],
      },
      commands: {
        heading: 'Komutlar',
        intro:
          'Her komut !eyesonly ile başlar. Bayraklar: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        intro: 'Ayarları !eyesonly set ile ya da Ayarlar düğmesinden değiştirin.',
        colKey: 'Anahtar',
        colName: 'Ayar',
        colDesc: 'Ne yapar',
      },
      troubleshooting: {
        heading: 'Sorun giderme',
        points: [
          'Roll20 gizli kartı görünmüyor: oyun Legacy istemcide olabilir. Kontrolü çalıştırın (!eyesonly check); GMEyesOnly sonra kendi kartlarını gönderir.',
          'Bir değiştirici +0 gösteriyor: kağıtta o değer yok. Kart "Kağıtta bulunamadı" der.',
          "D&D 2024 kağıtları getSheetItem'ı destekleyen API korumalı alanını gerektirir (API sunucusu v1.5 ya da Experimental).",
          'Çok gizli bir atış geldiğinde Roll20 yine de sohbet sesini çalabilir.',
        ],
      },
      languages: {
        heading: 'Diller',
        body: 'Dili !eyesonly set language <code> ile seçin.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel ad',
        switch: 'O dile geçmek için bir koda tıklayın.',
      },
      credits: {
        heading: 'Emeği geçenler',
        maintainer: 'Yazan',
        thanks: "Fikir için Hellion'a teşekkürler.",
      },
    },
  };

  const TRANSLATION = {
    titles: {
      menu: 'GMEyesOnly',
      kinds: 'Таємний кидок',
      secretRoll: 'Таємний кидок',
      superSecretRoll: 'Надтаємний кидок',
      revealed: 'Таємний кидок розкрито',
      group: 'Груповий кидок: {roll}',
      groupRevealed: 'Груповий кидок розкрито: {roll}',
      check: 'Перевірка таємних кидків',
      deathSave: 'Рятівний кидок від смерті',
      trigger: 'Тригер',
      triggers: 'Тригери',
      settings: 'Налаштування GMEyesOnly',
      status: 'Стан GMEyesOnly',
      help: 'Команди GMEyesOnly',
      party: 'Загін',
      log: 'Журнал таємних кидків',
      trays: 'Лотки для кубиків',
      journal: 'Роздаткові матеріали',
    },
    welcome: {
      body: '**GMEyesOnly {version}** готовий. Відкрийте меню, щоб робити таємні кидки, або запустіть перевірку, щоб дізнатися, чи показує ця гра власні картки таємних кидків Roll20.',
    },
    ready: {
      body: '**GMEyesOnly {version}** готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    menu: {
      rolls: 'Таємні кидки',
      tools: 'Інструменти',
      pickCharacter: 'Хто кидає?',
      noCharacters: 'Ви не керуєте жодним персонажем. Виберіть свій токен або запитайте Майстра.',
      rollingFor: 'Кидок за: **{who}**.',
      optionsFor: '**{roll}** за: **{who}**.',
      theParty: 'загін',
      pack: 'Кидки з: {pack}',
    },
    groups: {
      save: 'Рятівні кидки',
      ability: 'Перевірки характеристик',
      skill: 'Навички',
      passive: 'Пасивні',
      other: 'Рятівний кидок від смерті та інше',
      check: 'Кубики',
      flat: 'Чисті перевірки',
    },
    rollLabels: {
      save: 'Рятівний кидок: {name}',
      ability: 'Перевірка: {name}',
      lore: 'Знання: {name}',
    },
    rollNames: {
      str: 'Сила',
      dex: 'Спритність',
      con: 'Статура',
      int: 'Інтелект',
      wis: 'Мудрість',
      cha: 'Харизма',
      acrobatics: 'Акробатика',
      animal_handling: 'Поводження з тваринами',
      arcana: 'Магія',
      athletics: 'Атлетика',
      deception: 'Обман',
      history: 'Історія',
      insight: 'Проникливість',
      intimidation: 'Залякування',
      investigation: 'Розслідування',
      medicine: 'Медицина',
      nature: 'Природа',
      perception: 'Уважність',
      performance: 'Виступ',
      persuasion: 'Переконання',
      religion: 'Релігія',
      sleight_of_hand: 'Спритність рук',
      stealth: 'Непомітність',
      survival: 'Виживання',
      crafting: 'Ремесло',
      diplomacy: 'Дипломатія',
      occultism: 'Окультизм',
      society: 'Суспільство',
      thievery: 'Злодійство',
      fortitude: 'Стійкість',
      reflex: 'Реакція',
      will: 'Воля',
      passive_perception: 'Пасивна Уважність',
      passive_investigation: 'Пасивне Розслідування',
      passive_insight: 'Пасивна Проникливість',
      death: 'Рятівний кидок від смерті',
      initiative: 'Ініціатива',
      concentration: 'Концентрація',
      flat_concealed: 'Чиста перевірка (прихований, КС 5)',
      flat_hidden: 'Чиста перевірка (схований, КС 11)',
      flat_persistent: 'Чиста перевірка (тривала шкода, КС 15)',
      flat_custom: 'Чиста перевірка',
      recovery: 'Перевірка відновлення',
      check_d20: 'd20 + модифікатор',
      check_d100: 'd100 нижче цілі',
      check_2d6: '2d6 + модифікатор',
      check_3d6: '3d6 нижче цілі',
      check_xin6: 'X з 6',
    },
    rollModes: {
      normal: 'Звичайний',
      adv: 'Перевага',
      dis: 'Перешкода',
    },
    modes: {
      sr: 'Таємний',
      ssr: 'Надтаємний',
      ssrShort: 'над',
    },
    outcomes: {
      critSuccess: 'Критичний успіх',
      success: 'Успіх',
      failure: 'Провал',
      critFailure: 'Критичний провал',
      revive: 'Натуральна 20: знову на ногах',
      twoFailures: 'Натуральна 1: два провали',
    },
    flags: {
      nat20: 'натуральна 20',
      nat1: 'натуральна 1',
    },
    card: {
      character: 'Персонаж',
      roll: 'Кидок',
      dice: 'Кубики',
      modifier: 'Модифікатор',
      total: 'Підсумок',
      dc: 'КС',
      dcValue: 'КС {dc}',
      passive: 'Пасивне',
      noDice: 'Без кубиків: значення з аркуша',
      noResult: 'Roll20 не повернув результат. Спробуйте ще раз або перевірте кубики.',
      notOnSheet: 'Не знайдено в аркуші персонажа: кинуто з +0.',
      supportUnknown:
        'Ця картка тут, бо власна таємна картка Roll20 може не показуватися в цій грі.',
      revealedTo: 'Показано гравцям: {count}.',
      revealedNobody: 'Цим персонажем не керує жоден гравець, тож це бачив лише Майстер.',
    },
    player: {
      sent: 'Ви надіслали Майстру таємний кидок',
    },
    group: {
      passes: 'Пройшли: {passes} з {total}.',
      skipped: 'Немає такого кидка в: {names}',
      revealedTo: 'Показано гравцям персонажів: {names}',
      revealedNobody: 'Жоден гравець не керує: {names}',
    },
    death: {
      prompt: '**{name}** помирає.',
      count: 'Рятівні кидки від смерті: успіхів **{s}**, провалів **{f}**.',
      stable: '**{name}** у стабільному стані.',
      dead: '**{name}** загинув(ла).',
      revive: '**{name}** викидає натуральну 20 і відновлює 1 хіт.',
      written: 'Записано в аркуш персонажа.',
      notWritten:
        'Не записано в аркуш персонажа (налаштування «Записувати рятівні кидки від смерті»).',
      nobody: 'Ніхто не помирає. Виберіть токени, щоб кинути за них рятівні кидки від смерті.',
      recovered: '**{name}** більше не помирає (При смерті {from} → 0).',
      dyingNow: '**{name}**: При смерті {from} → {to}.',
      recoveryManual: 'Змініть значення «При смерті» в аркуші персонажа.',
    },
    check: {
      intro:
        'Натисніть кнопку нижче. Вона надішле крихітний таємний кидок **з вашого власного браузера**, і стане видно, чи є в цій грі таємні кидки Roll20.',
      legacyHint:
        'Якщо Roll20 відповість **Unrecognized command**, гра працює на старому клієнті: натисніть **Клієнт Legacy**. Тоді GMEyesOnly завжди надсилатиме власну картку.',
      works:
        'Таємні кидки в цій грі працюють. Тепер GMEyesOnly залишає картки Roll20 і додає лише КС, результат і «Розкрити», коли є що додати.',
      learned:
        'Таємний кидок, набраний у цій грі, дійшов до GMEyesOnly, отже власні таємні картки Roll20 тут видно. GMEyesOnly більше не дублюватиме їх.',
      recorded: 'Підтримка таємних кидків: **{status}**.',
      status: 'Підтримка таємних кидків: **{status}**.',
    },
    support: {
      unknown: 'ще не перевірено',
      yes: 'Roll20 показує таємні картки',
      no: 'Клієнт Legacy: GMEyesOnly показує власні картки',
      since: '{status} (з {date})',
    },
    party: {
      title: 'Загін',
      intro:
        'Позначте, хто бере участь у групових кидках, потім виберіть кидок нижче. Кожен кидок запитує КС (залиште порожнім, якщо її немає).',
      none: 'Поки немає персонажів гравців: персонаж враховується, якщо ним керує гравець або в його аркуші він указаний як персонаж гравця.',
      mode: 'Групові кидки:',
      packNote: 'Кидки з: {pack}',
      open: 'Список загону та кнопки групових кидків — у роздатковому матеріалі:',
    },
    tray: {
      title: 'Таємний лоток для кубиків',
      superTitle: 'Надтаємний лоток для кубиків',
      intro:
        'Натисніть, щоб кинути таємно: Майстер бачить результат, а ви бачите «Ви надіслали Майстру таємний кидок».',
      superIntro:
        'Надтаємні кидки: ніхто, крім Майстра, не знає, що вони відбулися. У власному Dice Roller Roll20 немає вкладки Super-Secret.',
      advantage: 'Перевага',
      disadvantage: 'Перешкода',
      modifier: '+ модифікатор',
      custom: 'Інші кубики…',
      forSelected: 'Кидок за вибраний токен',
      shared: 'Гравці бачать Таємний лоток для кубиків.',
      notShared:
        'Лотки бачить лише Майстер. Увімкніть «Гравці отримують Таємний лоток», щоб поділитися таємним.',
    },
    log: {
      title: 'Журнал таємних кидків',
      subtitle: 'нові зверху, до {count}',
      empty: 'Таємних кидків поки немає.',
      time: 'Час (UTC)',
      who: 'Хто',
      roll: 'Кидок',
      total: 'Підсумок',
      dc: 'КС',
      outcome: 'Результат',
      revealed: 'Розкрито',
      yes: 'так',
    },
    trigger: {
      set: 'Встановлено тригерів: {count}.',
      cleared: 'Видалено тригерів: {count}.',
      reset: 'Знову готово тригерів: {count}.',
      none: 'Тригерів поки немає.',
      howTo:
        'Виберіть токен (добре підходить прихований на шарі Майстра), потім: !eyesonly trigger set save dex --dc 13',
      fired: 'Тригер: **{area}**',
      noRoll: '**{name}** зачіпає тригер, але в аркуші персонажа немає кидка «{roll}».',
      unnamed: 'тригер без назви',
      spent: 'використано',
      once_each: 'раз на персонажа',
      once_first: 'лише перший персонаж',
      once_always: 'щоразу',
      firedCount: 'кидків: {count}',
    },
    status: {
      version: 'Версія',
      support: 'Підтримка таємних кидків',
      pack: 'Система',
      partyPack: 'Кидки загону з',
      triggers: 'Тригери',
      mods: 'Знайдені інші Моди',
      noMods: 'немає',
    },
    journal: {
      rebuilt:
        'Роздаткові матеріали «Довідка», «Панель команд», «Загін», «Журнал» і «Лоток для кубиків» створено заново.',
    },
    values: {
      on: 'Увімк.',
      off: 'Вимк.',
    },
    prompts: {
      dc: 'КС (порожньо = немає)',
      modifier: 'Дод. модифікатор',
      dice: 'Кубики (наприклад 2d6+1)',
    },
    buttons: {
      menu: 'Меню',
      rollSelected: 'Кидок за вибраних',
      groupRoll: 'Груповий кидок',
      party: 'Загін',
      deathSaves: 'Рятівні кидки від смерті',
      deathSave: 'Таємний рятівний кидок від смерті',
      deathSaveSuper: 'Надтаємний',
      dice: 'Кубики',
      diceSecret: 'Таємні кубики',
      diceSuper: 'Надтаємні кубики',
      trays: 'Лотки',
      log: 'Журнал',
      triggers: 'Тригери',
      triggerReset: 'Скинути всі тригери',
      settings: 'Налаштування',
      help: 'Довідка',
      status: 'Стан',
      check: 'Перевірити',
      checkNow: 'Перевірити таємні кидки',
      legacy: 'Клієнт Legacy',
      works: 'Спрацювало',
      reveal: 'Розкрити',
      revealShort: 'Розкрити',
      revealAll: 'Розкрити всім',
      revealAllPlayers: 'Розкрити кожному гравцю',
      reroll: 'Перекинути',
      extraMod: '+ модифікатор',
      back: 'Назад',
      all: 'Усі',
      none: 'Ніхто',
      playersPage: 'Сторінка гравців',
      clearLog: 'Очистити журнал',
      reset: 'Скинути',
      remove: 'Видалити',
      hideReady: 'Не показувати при запуску',
    },
    errors: {
      internal: 'Щось пішло не так. Подробиці в консолі API.',
      gmOnly: 'Це може зробити лише Майстер.',
      noTarget: 'Хто кидає?',
      noTargetHint: 'Виберіть свій токен або відкрийте меню командою !eyesonly.',
      rollUsage: 'Вкажіть кидок: групу і кидок.',
      unknownRoll: 'Невідомий кидок: {roll}',
      unknownRollHint: 'Відкрийте меню командою !eyesonly, щоб побачити кидки для цього аркуша.',
      unknownGroup: 'Невідомий вид кидка: {group}',
      badDice: 'Цими кубиками не можна кинути: {dice}',
      badDiceHint: 'Використовуйте кубики на кшталт 1d20+3, 2d20kh1, 4d6 або 3dF.',
      badSetting: 'Не можна встановити {key} у «{value}».',
      badSettingHint: 'Відкрийте налаштування командою !eyesonly set.',
      badSupport: 'Використовуйте: !eyesonly support yes, no або unknown.',
      rollGone: 'Цей кидок більше не зберігається.',
      cannotReroll: 'Цей кидок не можна повторити.',
      nobodyRolled: 'Ніхто не зміг зробити цей кидок.',
      nobodyRolledHint: 'Позначте учасників у роздатковому матеріалі «Загін» (!eyesonly party).',
      noDeathSave: 'У {name} в цьому аркуші немає рятівного кидка від смерті.',
      triggerUsage: 'Виберіть токен(и) тригера і вкажіть кидок.',
      unknownCommand: 'Невідома команда: {command}',
      groupDeath:
        'Рятівні кидки від смерті роблять за тих, хто помирає: використайте «Рятівні кидки від смерті».',
    },
    settings: {
      language: {
        label: 'Мова',
        desc: 'Мова меню, карток і роздаткових матеріалів.',
      },
      pack: {
        label: 'Ігрова система',
        desc: 'Які кидки пропонують меню. Авто вибирає за аркушем кожного персонажа.',
        options: {
          auto: 'Авто (за аркушем)',
          generic: 'Звичайні кубики',
          dnd5e: 'D&D 5e (2014 і 2024)',
          pf2e: 'Pathfinder 2e',
        },
      },
      defaultMode: {
        label: 'Кидок за замовчуванням',
        desc: 'Таємний або надтаємний, для кидків, де це не вказано.',
        options: { sr: 'Таємний', ssr: 'Надтаємний' },
      },
      playerSuperSecret: {
        label: 'Гравці можуть кидати надтаємно',
        desc: 'Вимк.: гравці роблять лише таємні кидки, адже гравець, який знає про кидок, зводить надтаємний кидок нанівець.',
      },
      askDc: {
        label: 'Запитувати КС',
        desc: 'Для кожного кидка, лише для групових або ніколи. Питають лише Майстра.',
        options: { always: 'Кожен кидок', group: 'Групові кидки', never: 'Ніколи' },
      },
      askOptions: {
        label: 'Показувати крок параметрів',
        desc: 'Перевага, дод. модифікатор, таємний або надтаємний перед кожним кидком. Вимк.: кидок одразу.',
      },
      revealEvery: {
        label: 'Кнопка «Розкрити» біля кожного кидка',
        desc: 'Додає рядок для Майстра з «Розкрити», навіть без КС (в іграх, де Roll20 показує власну картку).',
      },
      revealTo: {
        label: 'Розкриття показує',
        desc: 'Тому, хто кидав, і гравцям персонажа, або всім.',
        options: { roller: 'Тому, хто кидав', all: 'Усім' },
      },
      showDcOnReveal: {
        label: 'Показувати КС при розкритті',
        desc: 'Додавати КС і результат, коли кидок розкривається.',
      },
      groupRoll20Cards: {
        label: 'Групові кидки показують картки Roll20',
        desc: 'Вимк.: груповий кидок надсилає одну групову картку замість картки Roll20 на кожного персонажа.',
      },
      playerTray: {
        label: 'Гравці отримують Таємний лоток',
        desc: 'Додає роздатковий матеріал «Таємний лоток для кубиків» у журнал кожного гравця.',
      },
      logSize: {
        label: 'Розмір журналу',
        desc: 'Скільки кидків показує Журнал таємних кидків.',
      },
      deathSaveRecord: {
        label: 'Записувати рятівні кидки від смерті',
        desc: 'D&D 5e: позначає клітинки рятівних кидків від смерті в аркуші, щоб DeathTracker або HealthColors їх враховували. Гравець, чий персонаж помирає, бачить клітинки.',
        options: { sheet: 'В аркуші', off: 'Лише картка' },
      },
      deathSavePrompt: {
        label: 'Нагадувати, коли персонаж помирає',
        desc: 'З DeathTracker: шепоче Майстру кнопку рятівного кидка від смерті, коли персонаж гравця починає помирати.',
      },
      deathSaveTurn: {
        label: 'Нагадувати на початку ходу',
        desc: 'З DeathTracker: шепоче Майстру кнопку рятівного кидка від смерті, коли настає хід персонажа, що помирає.',
      },
      triggerOnce: {
        label: 'Тригери кидають',
        desc: 'Значення за замовчуванням для нових тригерів.',
        options: { each: 'Раз на персонажа', first: 'Лише перший персонаж', always: 'Щоразу' },
      },
      showReadyMessage: {
        label: 'Показувати повідомлення про готовність при запуску',
        desc: 'Під час кожного запуску пісочниці API шепоче Майстру коротку картку з кнопками Меню, Довідка та Налаштування.',
      },
    },
    help: {
      menu: 'Відкрити меню.',
      roll: 'Кидок за вибрані токени або вашого персонажа, напр. «roll skill stealth --dc 15 --ssr».',
      ids: 'Кидок за ці токени або персонажів замість вибраних.',
      dice: 'Таємний кидок звичайних кубиків, напр. «dice 2d6+1 --ssr».',
      group:
        'Майстер: кидок за кожного позначеного учасника загону; одна групова картка з успіхом чи провалом.',
      party:
        'Майстер: відкрити роздатковий матеріал «Загін», щоб позначити учасників групових кидків.',
      deathsaves:
        'Майстер: таємні рятівні кидки від смерті для всіх, хто помирає (DeathTracker), або для вибраних токенів.',
      reveal: 'Майстер: показати таємний кидок тому, хто кидав, або всім з «all».',
      reroll: 'Майстер: перекинути з тими самими параметрами.',
      log: 'Майстер: відкрити роздатковий матеріал «Журнал таємних кидків» («clear» очищає його).',
      tray: 'Майстер: створити роздаткові матеріали «Таємний» і «Надтаємний лоток для кубиків».',
      triggerSet: 'Майстер: зробити вибрані токени тригером пастки.',
      trigger: 'Майстер: видалити, перелічити або скинути тригери.',
      check: 'Майстер: перевірити, чи показує ця гра власні таємні картки Roll20.',
      set: 'Майстер: показати або змінити налаштування.',
      status: 'Майстер: версія, підтримка таємних кидків і знайдені інші Моди.',
      journal: 'Майстер: створити роздаткові матеріали заново.',
      help: 'Показати цей список.',
    },
    deck: {
      subtitle: 'Панель команд',
      rollsDesc: 'Таємні кидки за вибрані токени, загін або тих, хто помирає.',
      diceTitle: 'Кубики',
      diceDesc: 'Звичайні кубики, таємно або надтаємно, і лотки для кубиків.',
      partyTitle: 'Загін і журнал',
      partyDesc: 'Хто бере участь у групових кидках, і всі зроблені таємні кидки.',
      triggersTitle: 'Тригери',
      triggersDesc: 'Токени пасток, які кидають за кожного, хто на них ступить.',
      toolsDesc: 'Налаштування, перевірка таємних кидків, стан і довідка.',
      footer: 'Повна інструкція — у роздатковому матеріалі «{help}».',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Таємні та надтаємні кидки для будь-якої гри',
      footer: 'Кнопки для всіх команд — у роздатковому матеріалі «{deck}».',
      overview: {
        heading: 'Огляд',
        body: 'GMEyesOnly спрощує таємні кидки (/sr) і надтаємні кидки (/ssr) Roll20: меню рятівних кидків, перевірок характеристик, навичок і рятівних кидків від смерті беруть модифікатор з аркуша персонажа, Майстер бачить успіх чи провал проти КС, кидки можна розкрити пізніше, а журнал зберігає їх усі. Є також групові кидки, лотки для кубиків і тригери пасток. Працює з будь-якою грою: у D&D 5e (аркуші 2014 і 2024) і Pathfinder 2e кидки вбудовані, а звичайні кубики працюють усюди.',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Введіть !eyesonly (або відкрийте Панель команд) і натисніть «Перевірити». Перевірка покаже, чи є в цій грі таємні картки Roll20.',
          'Виберіть токен і натисніть «Кидок за вибраних»: виберіть вид кидка, потім кидок, потім параметри.',
          'Гравці вводять !eyesonly, щоб кидати за своїх персонажів.',
          'Для кидка загону відкрийте «Загін», позначте учасників і натисніть потрібний кидок.',
          'Натисніть «Розкрити» на картці, коли настане час.',
        ],
      },
      cards: {
        heading: 'Що бачить Майстер',
        points: [
          'Кожен кидок надсилається як справжній /sr або /ssr, тож в іграх, де вони є, Майстер бачить власну таємну картку Roll20.',
          'Коли є те, чого картка Roll20 показати не може (КС, успіх чи провал, груповий кидок, рятівний кидок від смерті), за нею йде короткий рядок для Майстра з результатом і кнопкою «Розкрити».',
          'В іграх на старому клієнті Roll20 (Legacy) таємні кидки взагалі не відображаються, тому GMEyesOnly натомість надсилає власну картку з кидком. Поки перевірку не запущено, він теж надсилає власну картку, тож нічого не губиться.',
          'Гравець, який зробив таємний кидок, бачить «Ви надіслали Майстру таємний кидок», як у Roll20. Надтаємний кидок гравцеві нічого не показує.',
          'Таємні кидки, набрані вручну або зроблені через Dice Roller Roll20 чи реакції токенів, теж потрапляють у журнал.',
        ],
      },
      players: {
        heading: 'Гравці',
        points: [
          'Гравці кидають за персонажів, якими керують, через !eyesonly або Таємний лоток для кубиків.',
          'Гравці роблять таємні кидки; надтаємні — для Майстра, якщо не ввімкнено «Гравці можуть кидати надтаємно».',
          'Модифікатори беруться з аркуша, тож гравцям не треба знати назви атрибутів.',
        ],
      },
      group: {
        heading: 'Групові кидки',
        points: [
          'Роздатковий матеріал «Загін» перелічує кожного персонажа гравця (яким керує гравець або який указаний як персонаж гравця у своєму аркуші) з прапорцем. Натисніть на ім’я, щоб позначити чи зняти позначку; «Усі», «Ніхто» і «Сторінка гравців» змінюють позначки одразу в усіх.',
          'Натисніть кидок у роздатковому матеріалі «Загін» або «Груповий кидок» у меню, щоб кинути за всіх позначених. Одна групова картка показує кожен підсумок і успіх чи провал.',
          'Розкривайте кнопками «Розкрити кожному гравцю» і «Розкрити всім» або по одному рядку. З «Розкрити кожному гравцю» кожен гравець бачить лише свій кидок, а Майстер отримує одне зведення.',
          'Кидок за кілька вибраних токенів теж дає групову картку.',
          'Пасивній Уважності та іншим пасивним значенням кубики не потрібні.',
        ],
      },
      deathSaves: {
        heading: 'Рятівні кидки від смерті',
        points: [
          'Рятівні кидки від смерті в D&D 5e: 10 або більше — успіх, натуральна 1 рахується як два провали, натуральна 20 повертає персонажа з 1 хітом. Три успіхи — персонаж стабілізується, три провали — він гине.',
          'З увімкненим «Записувати рятівні кидки від смерті» GMEyesOnly позначає клітинки в аркуші, а DeathTracker або HealthColors враховують їх як зазвичай. Гравець, чий персонаж помирає, бачить клітинки у своєму аркуші.',
          'Зі встановленим DeathTracker Майстер отримує кнопку рятівного кидка від смерті, коли персонаж гравця починає помирати, а !eyesonly deathsaves кидає за всіх, хто помирає.',
          'Pathfinder 2e: перевірка відновлення має КС 10 + значення «При смерті»; після цього змініть «При смерті» в аркуші.',
        ],
      },
      trays: {
        heading: 'Лотки для кубиків',
        points: [
          'Надтаємний лоток для кубиків (лише Майстер) і Таємний лоток для кубиків влаштовані як Dice Roller Roll20: одне натискання кидає від 1 до 6 кубиків будь-якого типу.',
          'У Dice Roller Roll20 немає вкладки Super-Secret; Надтаємний лоток для кубиків заповнює цю прогалину.',
          'Таємний лоток для кубиків доходить до гравців, лише якщо ввімкнено «Гравці отримують Таємний лоток».',
          'Кнопки під сіткою відкривають меню кидків для вибраного токена.',
        ],
      },
      triggers: {
        heading: 'Тригери пасток',
        points: [
          'Виберіть токен (добре підходить прихований токен на шарі Майстра) і виконайте !eyesonly trigger set save dex --dc 13.',
          'Коли токен персонажа гравця зупиняється всередині нього, GMEyesOnly надтаємно кидає за нього і шепоче Майстру результат.',
          '--once each: кожен персонаж кидає один раз; --once first: лише перший персонаж; --once always: щоразу, коли входить токен.',
          '--radius 2 використовує коло радіусом 2 клітинки сітки навколо тригера замість його власного розміру.',
          'Переміщення через TokenMod теж відстежуються.',
        ],
      },
      systems: {
        heading: 'Ігрові системи',
        points: [
          'D&D 5e, аркуші 2014 і 2024: рятівні кидки, перевірки характеристик, усі 18 навичок, пасивні Уважність, Розслідування і Проникливість, рятівні кидки від смерті, ініціатива і концентрація, з перевагою і перешкодою.',
          'Pathfinder 2e (аркуш Roll20): рятівні кидки, Уважність, навички та всі Знання (Lore), чисті перевірки і перевірки відновлення, з чотирма ступенями успіху.',
          'Звичайні: d20 + модифікатор, d100 нижче цілі, 2d6, 3d6 і X з 6, для будь-якої гри без підтримки аркуша.',
          'Авто вибирає за аркушем кожного персонажа; налаштування «Ігрова система» задає одну для всієї гри.',
        ],
      },
      handouts: {
        heading: 'Роздаткові матеріали',
        colName: 'Роздатковий матеріал',
        colDesc: 'Для чого',
        party: 'Лише Майстер: прапорці для групових кидків і кнопки групових кидків.',
        superTray: 'Лише Майстер: сітка кубиків для надтаємних кидків.',
        tray: 'Сітка кубиків для таємних кидків; у журналах гравців, якщо Майстер дозволить.',
        log: 'Лише Майстер: останні таємні кидки з кнопками «Розкрити».',
        deck: 'Лише Майстер: кнопки для всіх команд.',
      },
      mods: {
        heading: 'Робота з іншими Модами',
        points: [
          'DeathTracker: кнопки рятівних кидків від смерті для тих, хто помирає, а рятівні кидки від смерті в аркуші враховуються одразу.',
          'HealthColors: рятівні кидки від смерті, записані в аркуш, враховуються як зазвичай.',
          'TokenMod: токени тригерів бачать переміщення, зроблені через TokenMod.',
          'Інші Моди можуть кидати таємно через GMEyesOnly.roll() і отримувати кожен кидок через GMEyesOnly.onRoll(); див. README.',
        ],
      },
      commands: {
        heading: 'Команди',
        intro:
          'Кожна команда починається з !eyesonly. Прапорці: --dc N, --adv, --dis, --mod N, --sr, --ssr, --ids <token,token>.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        intro: 'Змінюйте налаштування командою !eyesonly set або кнопкою «Налаштування».',
        colKey: 'Ключ',
        colName: 'Налаштування',
        colDesc: 'Що робить',
      },
      troubleshooting: {
        heading: 'Розв’язання проблем',
        points: [
          'Таємна картка Roll20 не з’являється: можливо, гра працює на старому клієнті (Legacy). Запустіть перевірку (!eyesonly check); тоді GMEyesOnly надсилатиме власні картки.',
          'Модифікатор показує +0: в аркуші немає цього значення. На картці написано «Не знайдено в аркуші персонажа».',
          'Аркушам D&D 2024 потрібна пісочниця з підтримкою getSheetItem (сервер API v1.5 або Experimental).',
          'Roll20 усе одно може відтворювати звук чату, коли надходить надтаємний кидок.',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Виберіть мову командою !eyesonly set language <code>.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Рідна назва',
        switch: 'Натисніть код, щоб перейти на цю мову.',
      },
      credits: {
        heading: 'Подяки',
        maintainer: 'Автор',
        thanks: 'Дякуємо Hellion за ідею.',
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
    af: TRANSLATION$n,
    ca: TRANSLATION$m,
    'zh-TW': TRANSLATION$l,
    cs: TRANSLATION$k,
    da: TRANSLATION$j,
    nl: TRANSLATION$i,
    'en-US': TRANSLATION$h,
    fi: TRANSLATION$g,
    fr: TRANSLATION$f,
    de: TRANSLATION$e,
    el: TRANSLATION$d,
    he: TRANSLATION$c,
    hu: TRANSLATION$b,
    it: TRANSLATION$a,
    ja: TRANSLATION$9,
    ko: TRANSLATION$8,
    pl: TRANSLATION$7,
    'pt-PT': TRANSLATION$6,
    'pt-BR': TRANSLATION$5,
    ru: TRANSLATION$4,
    es: TRANSLATION$3,
    sv: TRANSLATION$2,
    tr: TRANSLATION$1,
    uk: TRANSLATION,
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
    if (Object.hasOwn(LOCALE_ALIASES, s)) {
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
   * Says whether a locale is written from right to left.
   *
   * @param {string} locale Locale code.
   * @returns {boolean} True for a right-to-left locale.
   */
  function isRtl(locale) {
    const lang = getLocale(locale);
    return LOCALE_DEFINITIONS.find((d) => d.code === lang)?.direction === 'rtl';
  }

  /**
   * Returns the text direction CSS for a locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getDirectionStyle(locale) {
    return isRtl(locale) ? 'direction:rtl;text-align:right;' : '';
  }

  // Keeps code left to right inside right-to-left text.
  const LTR_CODE_STYLE = 'direction:ltr;text-align:left;unicode-bidi:embed;display:inline-block;';

  // Words of code or plain Latin text with single spaces between them, with any
  // <placeholders> (escaped): the whole of "!eyesonly trigger set save dex --dc 13".
  const LATIN_WORDS =
    /(?:[!/\w+-][\w+,-]*|&lt;[\w,;]+&gt;)(?: (?:[!/\w+-][\w+,-]*|&lt;[\w,;]+&gt;))*/g;

  // What makes such words code: a !command, a --option or a /sr.
  const CODE_MARK = /(?:^| )(?:[!/]|--)[a-z]/;

  // An API call such as GMEyesOnly.roll(), or dice such as "2d20 (4, ~17~)".
  const CALL_OR_DICE = /GMEyesOnly\.\w+\(\)|\d{1,3}d\w{1,4} \([\d~, -]+\)/g;

  // A number with a sign, but not the hyphen that joins a word to a number.
  const SIGNED_NUMBER = /(?<![\p{L}\p{N}])[+-]\d/gu;

  const LTR_MARK = String.fromCodePoint(0x200e);

  /**
   * Returns the CSS that keeps code left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtl(locale) ? LTR_CODE_STYLE : '';
  }

  /**
   * Marks the code and the signed numbers in a piece of text as left to right.
   *
   * @param {string} text Escaped text, no tags.
   * @returns {string} HTML.
   */
  function markCode(text) {
    const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
    return text
      .replaceAll(LATIN_WORDS, (words) => (CODE_MARK.test(words) ? ltr(words) : words))
      .replaceAll(CALL_OR_DICE, ltr)
      .replaceAll(SIGNED_NUMBER, (number) => LTR_MARK + number);
  }

  /**
   * Keeps the commands, dice and signed numbers shown in a message or handout
   * left to right, so a right-to-left language does not move a command's "!"
   * or a number's "+" to its far end. Other languages get the HTML back
   * unchanged.
   *
   * @param {string} html Trusted HTML.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) {
      return html;
    }
    // Only text is searched: a tag holds the commands of links
    const [start, ...rest] = html.split('<');
    const parts = rest.map((part) => {
      const end = part.indexOf('>') + 1;
      return `<${part.slice(0, end)}${markCode(part.slice(end))}`;
    });
    return markCode(start) + parts.join('');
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

  // Persistent state: settings, the game's secret roll support, the party,
  // recent rolls (for Reveal, Re-roll and the log), group rolls and triggers.

  const MAX_GROUPS = 30;

  /**
   * Checks a setting value.
   *
   * @param {string} key Setting.
   * @param {*} raw Value given.
   * @returns {{ok: boolean, value?: *}} Checked value.
   */
  function validateConfigValue(key, raw) {
    const entry = SETTINGS.find(([k]) => k === key);
    if (!entry) {
      return { ok: false };
    }
    const kind = entry[1];
    if (kind === 'boolean') {
      const b = parseBoolean(raw);
      return b === null ? { ok: false } : { ok: true, value: b };
    }
    if (kind === 'number') {
      const n = toNumber(raw);
      return n === null || n < 1 || n > MAX_LOG_SIZE
        ? { ok: false }
        : { ok: true, value: Math.round(n) };
    }
    if (kind === 'locale') {
      const locale = normalizeLocale(toText(raw));
      return locale ? { ok: true, value: locale } : { ok: false };
    }
    const text = toText(raw).toLowerCase();
    const found = kind.find((o) => o.toLowerCase() === text);
    return found ? { ok: true, value: found } : { ok: false };
  }

  /**
   * Fills in missing or broken settings with defaults.
   *
   * @param {object} config Stored settings.
   * @returns {object} Settings.
   */
  function mergeConfig(config) {
    const out = { ...DEFAULT_CONFIG };
    if (isRecord(config)) {
      for (const [key] of SETTINGS) {
        if (key in config) {
          const checked = validateConfigValue(key, config[key]);
          if (checked.ok) {
            out[key] = checked.value;
          }
        }
      }
    }
    return out;
  }

  /**
   * Returns a fresh state.
   *
   * @returns {object} State.
   */
  function freshState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      config: { ...DEFAULT_CONFIG },
      support: { status: SUPPORT_UNKNOWN, at: 0, by: '' },
      party: { ticked: {} },
      rolls: [],
      groups: {},
      triggers: {},
      check: { madeMacro: false },
      notices: {},
    };
  }

  /**
   * Returns the Mod's state, creating or repairing it.
   *
   * @returns {object} State.
   */
  function getState() {
    if (!isRecord(state[STATE_KEY])) {
      state[STATE_KEY] = freshState();
    }
    const s = state[STATE_KEY];
    const fresh = freshState();
    for (const key of Object.keys(fresh)) {
      if (!(key in s) || typeof s[key] !== typeof fresh[key]) {
        s[key] = fresh[key];
      }
    }
    if (!Array.isArray(s.rolls)) {
      s.rolls = [];
    }
    if (!isRecord(s.party.ticked)) {
      s.party.ticked = {};
    }
    if (![SUPPORT_UNKNOWN, SUPPORT_YES, SUPPORT_NO].includes(s.support.status)) {
      s.support = fresh.support;
    }
    return s;
  }

  /**
   * Returns the settings.
   *
   * @returns {object} Settings.
   */
  function getConfig() {
    const s = getState();
    s.config = mergeConfig(s.config);
    return s.config;
  }

  /**
   * Changes one setting.
   *
   * @param {string} key Setting.
   * @param {*} raw Value.
   * @returns {{ok: boolean, value?: *}} Result.
   */
  function setConfigValue(key, raw) {
    const checked = validateConfigValue(key, raw);
    if (checked.ok) {
      getConfig()[key] = checked.value;
    }
    return checked;
  }

  /**
   * Puts every setting back to its default.
   *
   * @returns {void}
   */
  function resetConfig() {
    getState().config = { ...DEFAULT_CONFIG };
  }

  /**
   * Reads a One-Click useroption: an unticked checkbox comes through as an
   * empty value, which means off.
   *
   * @param {string} key Setting.
   * @param {*} raw Value from globalconfig.
   * @returns {*} Value for setConfigValue.
   */
  function useroptionValue(key, raw) {
    const entry = SETTINGS.find(([k]) => k === key);
    return entry?.[1] === 'boolean' && toText(raw) === '' ? false : raw;
  }

  /**
   * Applies One-Click useroptions that changed since they were last applied, so
   * a GM's later chat changes are not overwritten on every restart.
   *
   * @returns {void}
   */
  function applyGlobalConfig() {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
      return;
    }
    const branch = globalconfig[STATE_KEY.toLowerCase()] || globalconfig[STATE_KEY];
    if (!isRecord(branch)) {
      return;
    }
    const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
    const s = getState();
    const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    for (const key of USEROPTION_KEYS) {
      if (key in options && options[key] !== applied[key]) {
        setConfigValue(key, useroptionValue(key, options[key]));
        applied[key] = options[key];
      }
    }
    s.notices.useroptions = applied;
  }

  // ---------------------------------------------------------------------------
  // Secret roll support (§4.3–4.4 of the plan): does this game's client show
  // Roll20's own secret roll cards?
  // ---------------------------------------------------------------------------

  /**
   * Returns the game's secret roll support.
   *
   * @returns {{status: string, at: number, by: string}} Status, when it was found, and how.
   */
  function getSupport() {
    return getState().support;
  }

  /**
   * Records the game's secret roll support.
   *
   * @param {string} status yes, no or unknown.
   * @param {string} by How it was found (passive, check, gm).
   * @param {number} [now] Time.
   * @returns {boolean} True when it changed.
   */
  function setSupport(status, by, now = Date.now()) {
    const s = getState();
    const changed = s.support.status !== status;
    s.support = { status, at: now, by };
    return changed;
  }

  // ---------------------------------------------------------------------------
  // The party: which characters group rolls are for.
  // ---------------------------------------------------------------------------

  /**
   * Says whether a character is ticked for group rolls. Characters not seen
   * before count as ticked.
   *
   * @param {string} charId Character ID.
   * @returns {boolean} True when ticked.
   */
  function isTicked$1(charId) {
    return getState().party.ticked[charId] !== false;
  }

  /**
   * Ticks or unticks a character.
   *
   * @param {string} charId Character ID.
   * @param {boolean} on Ticked.
   * @returns {void}
   */
  function setTicked(charId, on) {
    getState().party.ticked[charId] = Boolean(on);
  }

  // ---------------------------------------------------------------------------
  // Recent rolls.
  // ---------------------------------------------------------------------------

  /**
   * Stores a roll and returns it with its ID.
   *
   * @param {object} roll Roll record.
   * @returns {object} The stored roll.
   */
  function keepRoll(roll) {
    const s = getState();
    const stored = { id: shortId(), at: Date.now(), revealed: false, ...roll };
    s.rolls.push(stored);
    const max = Math.max(MAX_KEPT_ROLLS, getConfig().logSize);
    if (s.rolls.length > max) {
      s.rolls.splice(0, s.rolls.length - max);
    }
    return stored;
  }

  /**
   * Finds a kept roll.
   *
   * @param {string} id Roll ID.
   * @returns {object|null} Roll.
   */
  function getRoll(id) {
    return getState().rolls.find((r) => r.id === id) || null;
  }

  /**
   * Returns the newest rolls, newest first.
   *
   * @param {number} n How many.
   * @returns {object[]} Rolls.
   */
  function recentRolls(n) {
    return getState().rolls.slice(-n).reverse();
  }

  /**
   * Forgets every kept roll.
   *
   * @returns {void}
   */
  function clearRolls() {
    const s = getState();
    s.rolls = [];
    s.groups = {};
  }

  /**
   * Stores a group roll.
   *
   * @param {object} group Group record ({label, dc, mode, rollIds}).
   * @returns {object} Stored group with its ID.
   */
  function keepGroup(group) {
    const s = getState();
    const stored = { id: shortId(), at: Date.now(), ...group };
    s.groups[stored.id] = stored;
    const ids = Object.keys(s.groups).sort((a, b) => s.groups[a].at - s.groups[b].at);
    while (ids.length > MAX_GROUPS) {
      delete s.groups[ids.shift()];
    }
    return stored;
  }

  /**
   * Finds a group roll.
   *
   * @param {string} id Group ID.
   * @returns {object|null} Group.
   */
  function getGroup(id) {
    return getState().groups[id] || null;
  }

  // ---------------------------------------------------------------------------
  // Triggers.
  // ---------------------------------------------------------------------------

  /**
   * Returns every trigger, by token ID.
   *
   * @returns {object} Triggers.
   */
  function getTriggers() {
    return getState().triggers;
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

  // The Mod's icon at the left of every card header (house style).
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // A one-line message (a GM extras line, a player's confirmation, the ready
  // line): a small card with its own background and text colour, so it reads
  // the same in Roll20's light and dark themes.
  const LINE_STYLE = [
    `border:1px solid ${COLOR_BORDER}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'border-radius:3px',
    'padding:3px 6px',
    'margin:2px 0',
    `background:${COLOR_CARD_BG_BOTTOM}`,
    `color:${COLOR_TEXT}`,
    'font-size:0.92em',
  ].join(';');

  // Matches the section headings of the Help and Command Deck handouts.
  const SECTION_LABEL_STYLE = [
    `background:${COLOR_HEADER_BG}`,
    `color:${COLOR_ACCENT}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'padding:2px 8px',
    'font-variant:small-caps',
    'font-weight:bold',
    'letter-spacing:0.05em',
    'margin:8px 0 3px 0',
  ].join(';');

  // Small print under an item or at the foot of a card.
  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  /**
   * Adds the text direction of the language in use to a box's style. It goes
   * last, because it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style) {
    const direction = getDirectionStyle(getConfig().language);
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Builds a box in the direction of the language in use, with the code inside
   * it kept left to right.
   *
   * @param {string} style CSS declarations.
   * @param {string} html Trusted HTML.
   * @returns {string} HTML string.
   */
  function directedBox(style, html) {
    return keepCodeLtr(`<div style="${directed(style)}">${html}</div>`, getConfig().language);
  }

  /**
   * Returns the side a row's value sits at: the far edge from its label.
   *
   * @returns {'left'|'right'} Side.
   */
  function farSide() {
    return isRtl(getConfig().language) ? 'left' : 'right';
  }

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
    const html = directedBox(style, `<strong>${escapeHtml(message)}</strong>${hintHtml}`);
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
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    return directedBox(
      CHAT_CARD_STYLE,
      [
        `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
        `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      ].join('')
    );
  }

  /**
   * Builds a one-line message: a small box with its own colours, for a line
   * that does not need a whole card.
   *
   * @param {string} html Trusted HTML.
   * @param {string} [extraStyle=''] More CSS, such as 'font-style:italic'.
   * @returns {string} HTML string.
   */
  function buildLine(html, extraStyle = '') {
    const style = extraStyle ? `${LINE_STYLE};${extraStyle}` : LINE_STYLE;
    return directedBox(style, html);
  }

  /**
   * Describes a primary action button, for buildButtonGrid or buildButtonRows.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command the button runs.
   * @returns {object} Button from button().
   */
  function buildButton(label, command) {
    return button(label, command, { primary: true });
  }

  /**
   * Describes a secondary action button, for buildButtonGrid or buildButtonRows.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command the button runs.
   * @returns {object} Button from button().
   */
  function buildSecondaryButton(label, command) {
    return button(label, command);
  }

  /**
   * Builds a line of small print.
   *
   * @param {string} text Text (escaped).
   * @returns {string} HTML string.
   */
  function buildNote(text) {
    return `<div style="${NOTE_STYLE}">${escapeHtml(text)}</div>`;
  }

  /**
   * Builds one entry of a command list: the command in the accent colour, with
   * what it does underneath.
   *
   * @param {string} command Command text (escaped).
   * @param {string} description What it does (escaped).
   * @returns {string} HTML string.
   */
  function buildCommandHelp(command, description) {
    // The whole command reads left to right, with its [options] and <values>
    const direction = isRtl(getConfig().language) ? ';direction:ltr;text-align:right' : '';
    return [
      `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word${direction}">${escapeHtml(command)}</div>`,
      `<div style="font-size:0.9em;line-height:1.35">${escapeHtml(description)}</div>`,
    ].join('');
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
   * Builds a label/value row. The value may be trusted HTML. For rows whose
   * value is a button use buildButtonRows, which lines the buttons up.
   *
   * @param {string} label Label text (escaped).
   * @param {string} valueHtml Value HTML.
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml) {
    return [
      '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
      `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
      `<td style="text-align:${farSide()};width:50%;vertical-align:middle">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  // Reading sheets: modifiers by name on any sheet, the D&D 2024 sheet's
  // "store" attribute, and D&D 5e death saves.
  //
  // Mods cannot use @{...} inside /sr (Roll20 drops the roll silently), so every
  // modifier is read here and sent as a plain number.

  /**
   * Finds a character's attribute by name, whatever its case.
   *
   * @param {string} charId Character ID.
   * @param {string} name Attribute name.
   * @returns {object|null} Roll20 attribute.
   */
  function findAttribute(charId, name) {
    const exact = findObjs({ _type: 'attribute', _characterid: charId, name });
    if (exact.length) {
      return exact[0];
    }
    const wanted = name.toLowerCase();
    return (
      findObjs({ _type: 'attribute', _characterid: charId }).find(
        (a) => toText(a.get('name')).toLowerCase() === wanted
      ) || null
    );
  }

  /**
   * Returns the D&D 2024 sheet's store, or null for other sheets.
   *
   * @param {string} charId Character ID.
   * @returns {object|null} Store contents.
   */
  function readStore(charId) {
    const attr = findObjs({ _type: 'attribute', _characterid: charId, name: BEACON_STORE_ATTR })[0];
    if (!attr) {
      return null;
    }
    let value = attr.get('current');
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        return null;
      }
    }
    return isRecord(value) ? value : null;
  }

  /**
   * Reads one value from a sheet: getSheetItem (D&D 2024 and other Beacon
   * sheets, sandbox v1.5), then getAttrByName, then the attribute itself.
   *
   * @param {string} charId Character ID.
   * @param {string} name Sheet name.
   * @returns {Promise<*>} Value, or undefined.
   */
  async function readValue(charId, name) {
    if (typeof getSheetItem === 'function') {
      try {
        const v = await getSheetItem(charId, name);
        if (v !== undefined && v !== null && v !== '') {
          return v;
        }
      } catch (err) {
        log(`${SCRIPT_NAME}: getSheetItem(${name}) failed: ${err?.message || err}`);
      }
    }
    if (typeof getAttrByName === 'function') {
      try {
        const v = getAttrByName(charId, name);
        if (v !== undefined && v !== null && v !== '') {
          return v;
        }
      } catch {
        // A sheet without this name.
      }
    }
    const attr = findAttribute(charId, name);
    const v = attr ? attr.get('current') : undefined;
    return v === '' ? undefined : v;
  }

  /**
   * Reads the first of several names that holds a number.
   *
   * @param {string} charId Character ID.
   * @param {string[]} names Sheet names in order.
   * @returns {Promise<{value: number, name: string}|null>} Number and where it came from.
   */
  async function readFirstNumber(charId, names = []) {
    for (const name of names) {
      const n = toNumber(await readValue(charId, name));
      if (n !== null) {
        return { value: Math.trunc(n), name };
      }
    }
    return null;
  }

  /**
   * Says whether a character is an NPC on a D&D sheet.
   *
   * @param {string} charId Character ID.
   * @returns {Promise<boolean>} True for NPCs.
   */
  async function isNpc(charId) {
    const n = toNumber(await readValue(charId, 'npc'));
    if (n !== null) {
      return n > 0;
    }
    const store = readStore(charId);
    return store?.settings?.layoutState === 'Stat Block';
  }

  /**
   * Works out a roll's modifier for a character.
   *
   * @param {object} roll Pack roll.
   * @param {string} [charId] Character ID.
   * @returns {Promise<{mod: number, base: number, found: boolean, name: string}>} Modifier, the base added for passive values, whether the sheet had it, and its sheet name.
   */
  async function rollModifier(roll, charId) {
    const base = roll.base ?? 0;
    if (!charId || (!roll.mod && !roll.npc && !roll.fallback)) {
      return { mod: 0, base, found: false, name: '' };
    }
    const npc = roll.npc ? await isNpc(charId) : false;
    if (npc) {
      const hit = await readFirstNumber(charId, roll.npc);
      if (hit) {
        return { mod: hit.value, base, found: true, name: hit.name };
      }
    }
    const hit = await readFirstNumber(charId, roll.mod || []);
    if (hit) {
      return { mod: hit.value, base, found: true, name: hit.name };
    }
    const fb = await readFirstNumber(charId, roll.fallback || []);
    if (fb) {
      return { mod: fb.value, base: roll.fallbackBase ?? base, found: true, name: fb.name };
    }
    return { mod: 0, base, found: false, name: '' };
  }

  /**
   * Returns true when a checkbox-style value is ticked.
   *
   * @param {*} raw Attribute value.
   * @returns {boolean} True when ticked.
   */
  function isTicked(raw) {
    if (raw === true) {
      return true;
    }
    const text = toText(raw).toLowerCase();
    if (['on', 'true', 'yes', 'checked'].includes(text)) {
      return true;
    }
    const n = toNumber(text);
    return n !== null && n > 0;
  }

  /**
   * Reads a character's D&D 5e death saves from the sheet.
   *
   * @param {string} charId Character ID.
   * @returns {{s: number, f: number, source: string}|null} Counts, or null when the sheet has none.
   */
  function readDeathSaves(charId) {
    const store = readStore(charId);
    if (store) {
      const saves = isRecord(store.hitpoints?.deathSaves) ? store.hitpoints.deathSaves : {};
      return {
        s: Math.max(0, Math.round(toNumber(saves.successes) ?? 0)),
        f: Math.max(0, Math.round(toNumber(saves.failures) ?? 0)),
        source: 'store',
      };
    }
    const count = (fields) => {
      let found = false;
      let n = 0;
      for (const name of fields) {
        const attr = findAttribute(charId, name);
        if (attr) {
          found = true;
          n += isTicked(attr.get('current')) ? 1 : 0;
        }
      }
      return found ? n : null;
    };
    const s = count(DND_SUCCESS_FIELDS);
    const f = count(DND_FAILURE_FIELDS);
    if (s === null && f === null && !findAttribute(charId, 'hit_dice')) {
      return null;
    }
    return { s: s ?? 0, f: f ?? 0, source: 'attributes' };
  }

  /**
   * Writes D&D 5e death saves to the sheet: the 2024 sheet's store (a changed
   * copy, as the sheet itself does), or the 2014 sheet's six checkboxes
   * (created when the sheet has not made them yet).
   *
   * @param {string} charId Character ID.
   * @param {{s: number, f: number}} counts New counts.
   * @returns {boolean} True when the sheet was written.
   */
  function writeDeathSaves(charId, counts) {
    const s = Math.min(DEATH_SAVES_NEEDED, Math.max(0, counts.s));
    const f = Math.min(DEATH_SAVES_NEEDED, Math.max(0, counts.f));
    const attr = findObjs({ _type: 'attribute', _characterid: charId, name: BEACON_STORE_ATTR })[0];
    const store = readStore(charId);
    if (attr && store) {
      // A new object along the changed path only; the rest is not changed.
      const hitpoints = isRecord(store.hitpoints) ? store.hitpoints : {};
      const old = isRecord(hitpoints.deathSaves) ? hitpoints.deathSaves : {};
      const copy = {
        ...store,
        hitpoints: { ...hitpoints, deathSaves: { ...old, successes: s, failures: f, open: true } },
      };
      attr.set('current', copy);
      return true;
    }
    const tick = (fields, n) => {
      fields.forEach((name, i) => {
        const value = i < n ? 'on' : '0';
        const a = findAttribute(charId, name);
        if (a) {
          a.set('current', value);
        } else if (i < n) {
          createObj('attribute', { characterid: charId, name, current: value });
        }
      });
    };
    tick(DND_SUCCESS_FIELDS, s);
    tick(DND_FAILURE_FIELDS, f);
    return true;
  }

  /**
   * Reads the PF2 sheet's Dying value.
   *
   * @param {string} charId Character ID.
   * @returns {Promise<number|null>} Dying value, or null when the sheet has none.
   */
  async function readDying(charId) {
    const hit = await readFirstNumber(charId, ['dying', 'condition_dying', 'dying_value']);
    return hit ? hit.value : null;
  }

  // Characters and tokens: who controls them, who counts as a player
  // character, and turning selected tokens or IDs into roll targets.

  /**
   * Returns the player IDs in a controlledby list ("all" stays as "all").
   *
   * @param {*} raw controlledby value.
   * @returns {string[]} Player IDs.
   */
  function controllerList(raw) {
    return splitList(raw);
  }

  /**
   * Returns the players (not GMs) who control a character.
   *
   * @param {object} character Roll20 character.
   * @returns {string[]} Player IDs; "all" when everyone does.
   */
  function characterPlayers(character) {
    return controllerList(character?.get('controlledby')).filter(
      (id) => id === 'all' || !playerIsGM(id)
    );
  }

  /**
   * Says whether a character's D&D sheet calls it a player character: the 2024
   * sheet's layout is not a stat block, or the 2014 sheet's npc box is not
   * ticked. Sheets that say nothing either way give false.
   *
   * @param {object} character Roll20 character.
   * @returns {boolean} True when the sheet says PC.
   */
  function sheetSaysPc(character) {
    if (!character) {
      return false;
    }
    const store = readStore(character.id);
    if (store) {
      return store.settings?.layoutState !== 'Stat Block';
    }
    const npc = findAttribute(character.id, 'npc');
    return Boolean(npc) && toText(npc.get('current')) !== '1';
  }

  /**
   * Says whether a character is a player character: a player who is not a GM
   * controls it, or its sheet says so (as DeathTracker's "players or sheet").
   *
   * @param {object} character Roll20 character.
   * @returns {boolean} True for PCs.
   */
  function isPlayerCharacter(character) {
    return characterPlayers(character).length > 0 || sheetSaysPc(character);
  }

  /**
   * Says whether a player may roll for a character.
   *
   * @param {object} character Roll20 character.
   * @param {string} playerId Player ID.
   * @returns {boolean} True for the GM, Mods, and the character's players.
   */
  function canRollFor(character, playerId) {
    if (playerId === API_PLAYER_ID || playerIsGM(playerId)) {
      return true;
    }
    const list = controllerList(character?.get('controlledby'));
    return list.includes('all') || list.includes(playerId);
  }

  /**
   * Returns the characters a player controls, by name.
   *
   * @param {string} playerId Player ID.
   * @returns {object[]} Roll20 characters.
   */
  function controlledCharacters(playerId) {
    return findObjs({ _type: 'character' })
      .filter((c) => !c.get('archived') && canRollFor(c, playerId) && !playerIsGM(playerId))
      .sort((a, b) => toText(a.get('name')).localeCompare(toText(b.get('name'))));
  }

  /**
   * Returns every player character, by name.
   *
   * @returns {object[]} Roll20 characters.
   */
  function playerCharacters() {
    return findObjs({ _type: 'character' })
      .filter((c) => !c.get('archived') && isPlayerCharacter(c))
      .sort((a, b) => toText(a.get('name')).localeCompare(toText(b.get('name'))));
  }

  /**
   * Returns the player ribbon's page ID.
   *
   * @returns {string} Page ID.
   */
  function playerPageId() {
    return toText(Campaign().get('playerpageid'));
  }

  /**
   * Finds a character's token on a page (or any page).
   *
   * @param {string} charId Character ID.
   * @param {string} [pageId] Page to prefer.
   * @returns {object|null} Roll20 graphic.
   */
  function tokenFor(charId, pageId) {
    const tokens = findObjs({ _type: 'graphic', _subtype: 'token', represents: charId });
    return tokens.find((t) => t.get('_pageid') === pageId) || tokens[0] || null;
  }

  /**
   * A roll target: a token and its character, or a character alone.
   *
   * @typedef {{charId: string, tokenId: string, name: string, character: object|null, token: object|null}} Target
   */

  /**
   * Makes a target from a token.
   *
   * @param {object} token Roll20 graphic.
   * @returns {Target} Target.
   */
  function targetFromToken(token) {
    const character = getObj('character', toText(token.get('represents')));
    return {
      charId: character ? character.id : '',
      tokenId: token.id,
      name: tokenName(token) || toText(character?.get('name')),
      character: character || null,
      token,
    };
  }

  /**
   * Makes a target from a character, with its token on the players' page.
   *
   * @param {object} character Roll20 character.
   * @returns {Target} Target.
   */
  function targetFromCharacter(character) {
    const token = tokenFor(character.id, playerPageId());
    return {
      charId: character.id,
      tokenId: token ? token.id : '',
      name: toText(character.get('name')),
      character,
      token,
    };
  }

  /**
   * Turns IDs (tokens or characters) into targets.
   *
   * @param {string[]} ids Token or character IDs.
   * @returns {Target[]} Targets, in order, without repeats.
   */
  function targetsFromIds(ids) {
    const out = [];
    const seen = new Set();
    for (const id of ids) {
      const token = getObj('graphic', id);
      let target = null;
      if (isToken(token)) {
        target = targetFromToken(token);
      } else {
        const character = getObj('character', id);
        target = character ? targetFromCharacter(character) : null;
      }
      const key = target ? target.tokenId || target.charId : '';
      if (target && !seen.has(key)) {
        seen.add(key);
        out.push(target);
      }
    }
    return out;
  }

  /**
   * Returns the targets of a chat message's selected tokens.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {Target[]} Targets.
   */
  function selectedTargets(msg) {
    return targetsFromIds((msg.selected || []).map((s) => s._id));
  }

  // Translated text in the GM's chosen language.

  /**
   * Returns translated text in the Mod's language.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Values for {placeholders}.
   * @returns {string} Text.
   */
  function tr(key, vars = {}) {
    return t(key, getConfig().language, vars);
  }

  /**
   * Returns translated text with **bold** turned into <strong>, the values
   * escaped first.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Values.
   * @returns {string} HTML.
   */
  function rich(key, vars = {}) {
    const safe = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, escapeHtml(v)]));
    return escapeHtml(tr(key, safe))
      .replaceAll('&amp;', '&')
      .replaceAll(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  /**
   * Returns a raw translated value (string, array or object).
   *
   * @param {string} key Translation key.
   * @returns {*} Value.
   */
  function trRaw(key) {
    return tRaw(key, getConfig().language);
  }

  /**
   * Returns the name of a pack roll in the Mod's language: "Dexterity save",
   * "Stealth", "Passive Perception".
   *
   * @param {string} groupId Group ID.
   * @param {object} roll Pack roll.
   * @returns {string} Name.
   */
  function rollName(groupId, roll) {
    if (roll.lore !== undefined) {
      return tr('rollLabels.lore', { name: roll.lore });
    }
    const own = trRaw(`rollNames.${groupId}_${roll.id}`);
    if (typeof own === 'string') {
      return own;
    }
    const base = trRaw(`rollNames.${roll.id}`);
    const name = typeof base === 'string' ? base : roll.label;
    const pattern = trRaw(`rollLabels.${groupId}`);
    return typeof pattern === 'string' ? pattern.replace('{name}', name) : name;
  }

  /**
   * Returns a game system's name in the Mod's language.
   *
   * @param {object} pack Pack.
   * @returns {string} Name.
   */
  function packName(pack) {
    const v = trRaw(`settings.pack.options.${pack.id}`);
    return typeof v === 'string' ? v : pack.label;
  }

  /**
   * Returns a group's name in the Mod's language.
   *
   * @param {string} groupId Group ID.
   * @returns {string} Name.
   */
  function groupName(groupId) {
    const v = trRaw(`groups.${groupId}`);
    return typeof v === 'string' ? v : groupId;
  }

  // What the GM and the players see after a secret roll (plan §4.4):
  // - Roll20's own card always shows where the client has secret rolls.
  // - The Mod's own card repeats the roll only when the game's support is "no"
  //   (Legacy client) or not known yet, or when Roll20's roll did not go through.
  // - Where Roll20's card shows, one short GM line adds what it cannot carry
  //   (DC, outcome, Reveal), only when there is something to add.
  // - The player gets Roll20's own line for /sr, and nothing for /ssr.

  /**
   * Says whether Roll20's own card showed for a roll.
   *
   * @param {object} record Roll record.
   * @returns {boolean} True when the GM saw Roll20's card.
   */
  function roll20CardShown(record) {
    return record.viaRoll20 && !record.passive && getSupport().status === SUPPORT_YES;
  }

  /**
   * Says whether a roll has something Roll20's card cannot show.
   *
   * @param {object} record Roll record.
   * @returns {boolean} True when the extras line is worth sending.
   */
  function hasExtras(record) {
    return (
      (record.dc !== null && record.dc !== undefined) ||
      record.death ||
      Boolean(record.groupKey) ||
      getConfig().revealEvery
    );
  }

  /**
   * Returns the outcome text for a roll: "Pass (+3)", "Critical failure".
   *
   * @param {object} record Roll record.
   * @returns {string} Text, empty when there is no outcome.
   */
  function outcomeText(record) {
    if (!record.degree || record.degree === 'none') {
      return '';
    }
    const word = tr(`outcomes.${record.degree}`);
    const margin =
      record.margin === null || record.margin === undefined || record.death
        ? ''
        : ` (${signed(record.margin)})`;
    const flag = record.flag ? ' · ' + tr('flags.' + record.flag) : '';
    return `${word}${margin}${flag}`;
  }

  /**
   * Builds the coloured outcome HTML.
   *
   * @param {object} record Roll record.
   * @returns {string} HTML, empty when there is none.
   */
  function outcomeHtml(record) {
    const text = outcomeText(record);
    return text
      ? `<strong style="color:${record.colour || COLOR_ACCENT}">${escapeHtml(text)}</strong>`
      : '';
  }

  /**
   * Builds the Reveal and Re-roll buttons for a roll.
   *
   * @param {object} record Roll record.
   * @returns {string} HTML.
   */
  function rollButtons(record) {
    const buttons = [buildButton(tr('buttons.reveal'), `${COMMAND} reveal ${record.id}`)];
    if (getConfig().revealTo !== 'all') {
      buttons.push(
        buildSecondaryButton(tr('buttons.revealAll'), `${COMMAND} reveal ${record.id} all`)
      );
    }
    if (record.source !== 'typed' && record.source !== 'tray') {
      buttons.push(buildSecondaryButton(tr('buttons.reroll'), `${COMMAND} reroll ${record.id}`));
    }
    return buildButtonGrid(buttons);
  }

  /**
   * Builds the one-line GM note under Roll20's own card.
   *
   * @param {object} record Roll record.
   * @param {string} [extraHtml] Trusted HTML added at the end (death save count).
   * @returns {string} HTML.
   */
  function buildExtrasLine(record, extraHtml = '') {
    const dc =
      record.dc === null || record.dc === undefined
        ? ''
        : ` · ${tr('card.dcValue', { dc: record.dc })}`;
    const total = record.total === null ? '' : ` = <strong>${record.total}</strong>`;
    const outcome = outcomeHtml(record);
    const outcomePart = outcome ? ' · ' + outcome : '';
    return buildLine(
      [
        `<div><strong>${escapeHtml(record.name)}</strong> · ${escapeHtml(record.label)}${escapeHtml(dc)}${total}${outcomePart}</div>`,
        extraHtml,
        `<div style="margin-top:2px">${rollButtons(record)}</div>`,
      ].join('')
    );
  }

  /**
   * Builds the Mod's own card body for a roll.
   *
   * @param {object} record Roll record.
   * @param {string} [extraHtml] Trusted HTML added before the buttons.
   * @returns {string} HTML.
   */
  function buildRollBody(record, extraHtml = '') {
    const lines = [
      buildRow(tr('card.character'), `<strong>${escapeHtml(record.name)}</strong>`),
      buildRow(tr('card.roll'), escapeHtml(record.label)),
    ];
    if (record.passive) {
      lines.push(buildRow(tr('card.passive'), escapeHtml(tr('card.noDice'))));
    } else if (record.diceText) {
      lines.push(buildRow(tr('card.dice'), escapeHtml(record.diceText)));
    }
    if (record.mod || record.extra) {
      lines.push(
        buildRow(tr('card.modifier'), escapeHtml(signed((record.mod || 0) + (record.extra || 0))))
      );
    }
    if (record.total !== null) {
      lines.push(
        `<div style="text-align:center;margin:6px 0 2px 0"><span style="display:inline-block;min-width:2.2em;padding:2px 8px;border:2px solid ${record.colour || COLOR_ACCENT};border-radius:4px;font-size:1.6em;font-weight:bold">${record.total}</span></div>`
      );
    } else {
      lines.push(buildNote(tr('card.noResult')));
    }
    if (record.dc !== null && record.dc !== undefined) {
      lines.push(buildRow(tr('card.dc'), `<strong>${record.dc}</strong>`));
    }
    const outcome = outcomeHtml(record);
    if (outcome) {
      lines.push(`<div style="text-align:center;font-size:1.1em;margin:2px 0">${outcome}</div>`);
    }
    if (
      !record.found &&
      record.charId &&
      !record.passive &&
      record.mod === 0 &&
      record.groupId !== 'flat'
    ) {
      lines.push(buildNote(tr('card.notOnSheet')));
    }
    lines.push(extraHtml, `<div style="margin-top:4px">${rollButtons(record)}</div>`);
    if (!record.passive && getSupport().status === SUPPORT_UNKNOWN) {
      const check = buildSecondaryButton(tr('buttons.check'), `${COMMAND} check`);
      lines.push(
        `<div style="border-top:1px solid ${COLOR_BORDER};margin-top:5px;padding-top:3px;color:${COLOR_MUTED};font-size:0.85em">${rich('card.supportUnknown')}${buildButtonGrid([check])}</div>`
      );
    }
    return lines.join('');
  }

  /**
   * Card title for a roll.
   *
   * @param {object} record Roll record.
   * @returns {string} Title.
   */
  function rollTitle(record) {
    return tr(record.secrecy === MODE_SUPER ? 'titles.superSecretRoll' : 'titles.secretRoll');
  }

  /**
   * Sends the GM what a single roll needs (nothing, the extras line, or the
   * Mod's own card).
   *
   * @param {object} record Roll record.
   * @param {string} [extraHtml] Trusted HTML (death save counts, trigger name).
   * @param {boolean} [force] Send the extras line even with nothing to add.
   * @returns {void}
   */
  function sendGmCard(record, extraHtml = '', force = false) {
    if (roll20CardShown(record)) {
      if (hasExtras(record) || extraHtml || force) {
        sendGmHtml(buildExtrasLine(record, extraHtml));
      }
      return;
    }
    whisper(null, rollTitle(record), buildRollBody(record, extraHtml));
  }

  /**
   * Whispers trusted HTML to every GM.
   *
   * @param {string} html HTML.
   * @returns {void}
   */
  function sendGmHtml(html) {
    sendChat(SCRIPT_NAME, `/w gm ${html}`, null, { noarchive: true });
  }

  /**
   * Tells the player who made a /sr roll that it was sent, as Roll20 does for a
   * roll typed by hand. Roll20 does not do this for a Mod's roll. /ssr says
   * nothing, as in Roll20.
   *
   * @param {object} record Roll record.
   * @returns {void}
   */
  function confirmToPlayer(record) {
    const id = record.requestedBy;
    if (record.secrecy === MODE_SUPER || !id || id === API_PLAYER_ID || playerIsGM(id)) {
      return;
    }
    const player = getObj('player', id);
    if (!player) {
      return;
    }
    const name = String(player.get('displayname') || '').replaceAll('"', '');
    sendChat(
      SCRIPT_NAME,
      `/w "${name}" ${buildLine(escapeHtml(tr('player.sent')), 'font-style:italic')}`,
      null,
      { noarchive: true }
    );
  }

  /**
   * Returns who a reveal goes to: the player who rolled and the character's
   * players.
   *
   * @param {object} record Roll record.
   * @returns {string[]} Player IDs (not GMs).
   */
  function revealPlayers(record) {
    const ids = new Set();
    if (
      record.requestedBy &&
      record.requestedBy !== API_PLAYER_ID &&
      !playerIsGM(record.requestedBy)
    ) {
      ids.add(record.requestedBy);
    }
    const character = record.charId ? getObj('character', record.charId) : null;
    for (const id of characterPlayers(character)) {
      if (id !== 'all') {
        ids.add(id);
      }
    }
    return [...ids];
  }

  /**
   * Builds the reveal card body.
   *
   * @param {object} record Roll record.
   * @returns {string} HTML.
   */
  function buildRevealBody(record) {
    const lines = [
      buildRow(tr('card.character'), `<strong>${escapeHtml(record.name)}</strong>`),
      buildRow(tr('card.roll'), escapeHtml(record.label)),
    ];
    if (record.diceText) {
      lines.push(buildRow(tr('card.dice'), escapeHtml(record.diceText)));
    }
    lines.push(buildRow(tr('card.total'), `<strong>${record.total ?? '—'}</strong>`));
    if (getConfig().showDcOnReveal && record.dc !== null && record.dc !== undefined) {
      lines.push(buildRow(tr('card.dc'), String(record.dc)));
    }
    const outcome = getConfig().showDcOnReveal || record.dc === null ? outcomeHtml(record) : '';
    if (outcome) {
      lines.push(`<div style="text-align:center;margin:3px 0">${outcome}</div>`);
    }
    return lines.join('');
  }

  /**
   * Reveals a roll.
   *
   * @param {object} record Roll record.
   * @param {boolean} toAll Reveal to everyone.
   * @param {object} [options] Options.
   * @param {boolean} [options.gmCopy] Whisper the GM a copy (a group reveal sends one summary instead).
   * @returns {string[]|'all'} Who it went to.
   */
  function revealRoll(record, toAll, { gmCopy = true } = {}) {
    const title = tr('titles.revealed');
    const body = buildRevealBody(record);
    record.revealed = true;
    if (toAll) {
      sendChat(SCRIPT_NAME, buildCard(title, body));
      return 'all';
    }
    const players = revealPlayers(record);
    for (const id of players) {
      whisper(id, title, body);
    }
    if (!gmCopy) {
      return players;
    }
    whisper(
      null,
      title,
      `${body}${buildNote(players.length ? tr('card.revealedTo', { count: players.length }) : tr('card.revealedNobody'))}`
    );
    return players;
  }

  // Other Mods GMEyesOnly works with. Every link is optional: each Mod is
  // looked for when it is needed, never required.
  //
  // - DeathTracker 1.0+: getStatus(token), onStatusChange(fn), check(token),
  //   isManagingDeathSaves(); state.ModOwners.deathSaves says which Mod counts
  //   death saves (shared with HealthColors 2.5+).
  // - TokenMod: ObserveTokenChange, so triggers see moves made by TokenMod.

  /**
   * Returns DeathTracker's API when it is installed.
   *
   * @returns {object|null} API.
   */
  function deathTracker() {
    const dt = globalThis.DeathTracker;
    return dt && typeof dt.getStatus === 'function' ? dt : null;
  }

  /**
   * Returns HealthColors' API when it is installed.
   *
   * @returns {object|null} API.
   */
  function healthColors() {
    return globalThis.HealthColors || null;
  }

  /**
   * Says which Mod counts death saves: 'DeathTracker', 'HealthColors', 'off',
   * or '' when neither is installed.
   *
   * @returns {string} Owner.
   */
  function deathSaveOwner() {
    const owners = typeof state !== 'undefined' && isRecord(state.ModOwners) ? state.ModOwners : {};
    if (typeof owners.deathSaves === 'string' && owners.deathSaves) {
      return owners.deathSaves;
    }
    if (deathTracker()) {
      return 'DeathTracker';
    }
    return healthColors() ? 'HealthColors' : '';
  }

  /**
   * Returns a token's DeathTracker status, or null.
   *
   * @param {object|string} token Token or its ID.
   * @returns {string|null} healthy, bloodied, dying, stable, dead, or null.
   */
  function deathStatus(token) {
    const dt = deathTracker();
    if (!dt) {
      return null;
    }
    try {
      return dt.getStatus(token) || null;
    } catch {
      return null;
    }
  }

  /**
   * Asks DeathTracker to judge a token now (after a death save was written to
   * the sheet: a Mod's own attribute change raises no event for other Mods).
   *
   * @param {object} token Roll20 graphic.
   * @returns {string|null} New status.
   */
  function deathCheck(token) {
    const dt = deathTracker();
    if (!dt || typeof dt.check !== 'function' || !token) {
      return null;
    }
    try {
      return dt.check(token) || null;
    } catch {
      return null;
    }
  }

  /**
   * Lists the other Mods found, for the status card.
   *
   * @returns {string[]} Names with versions.
   */
  function foundMods() {
    const out = [];
    for (const name of ['DeathTracker', 'HealthColors', 'TokenMod', 'Concentration', 'CRL']) {
      const api = globalThis[name];
      if (api) {
        out.push(api.version ? `${name} ${api.version}` : name);
      }
    }
    return out;
  }

  // Judging a total: pass or fail, degrees of success, and special results.
  //
  // Models:
  // - d20: total vs DC; natural 20 and 1 are flagged, not automatic (D&D 5e).
  // - pf2: four degrees, ±10 from the DC, natural 20 and 1 shift one step.
  // - flat: the natural die alone vs the DC (PF2 flat checks).
  // - over / under: total at least / at most the target (generic packs).
  // - death5e: D&D 5e death save (10+ succeeds, natural 1 is two failures,
  //   natural 20 brings the character back with 1 hit point).

  const DEGREES = {
    critSuccess: { pass: true, colour: COLOR_SPECIAL },
    success: { pass: true, colour: COLOR_SUCCESS },
    failure: { pass: false, colour: COLOR_FAILURE },
    critFailure: { pass: false, colour: COLOR_FAILURE },
    revive: { pass: true, colour: COLOR_SPECIAL },
    twoFailures: { pass: false, colour: COLOR_FAILURE },
    none: { pass: null, colour: COLOR_MUTED },
  };

  const PF2_ORDER = ['critFailure', 'failure', 'success', 'critSuccess'];

  /**
   * Returns the natural 20 / natural 1 flag.
   *
   * @param {number|null} natural First kept d20.
   * @returns {string} nat20, nat1 or ''.
   */
  function naturalFlag(natural) {
    if (natural === 20) {
      return 'nat20';
    }
    return natural === 1 ? 'nat1' : '';
  }

  /**
   * Returns the Pathfinder 2e degree: four steps ±10 from the DC, and a
   * natural 20 or 1 moves it one step.
   *
   * @param {number} total Total.
   * @param {number|null} natural First kept d20.
   * @param {number} dc DC.
   * @returns {string} Degree key.
   */
  function pf2Degree(total, natural, dc) {
    let step = 1;
    if (total >= dc + 10) {
      step = 3;
    } else if (total >= dc) {
      step = 2;
    } else if (total <= dc - 10) {
      step = 0;
    }
    if (natural === 20) {
      step = Math.min(3, step + 1);
    } else if (natural === 1) {
      step = Math.max(0, step - 1);
    }
    return PF2_ORDER[step];
  }

  /**
   * Returns the D&D 5e death save degree and flag.
   *
   * @param {number} total Total.
   * @param {number|null} natural First kept d20.
   * @param {number|null} dc DC (10 when none).
   * @returns {[string, string]} Degree key and flag.
   */
  function deathDegree(total, natural, dc) {
    if (natural === 20) {
      return ['revive', 'nat20'];
    }
    if (natural === 1) {
      return ['twoFailures', 'nat1'];
    }
    return [total >= (dc ?? 10) ? 'success' : 'failure', ''];
  }

  /**
   * Returns the degree and flag for a model, when there is a DC.
   *
   * @param {string} model Outcome model.
   * @param {number} total Total.
   * @param {number|null} natural First kept d20.
   * @param {number} dc DC or target.
   * @returns {[string, string]} Degree key and flag.
   */
  function degreeFor(model, total, natural, dc) {
    const natFlag = naturalFlag(natural);
    switch (model) {
      case 'pf2':
        return [pf2Degree(total, natural, dc), natFlag];
      case 'flat':
        return [(natural ?? total) >= dc ? 'success' : 'failure', ''];
      case 'under':
        return [total <= dc ? 'success' : 'failure', ''];
      case 'd20':
        return [total >= dc ? 'success' : 'failure', natFlag];
      default:
        // over
        return [total >= dc ? 'success' : 'failure', ''];
    }
  }

  /**
   * Judges a result.
   *
   * @param {string} model Outcome model.
   * @param {object} result Result.
   * @param {number} result.total Total.
   * @param {number|null} [result.natural] First kept d20.
   * @param {number|null} [result.dc] DC or target; none means no judgement.
   * @returns {{degree: string, pass: boolean|null, margin: number|null, flag: string, colour: string}} Degree key (see DEGREES), pass/fail, total minus DC, a natural 20/1 flag, and the colour to show it in.
   */
  function judge(model, { total, natural = null, dc = null }) {
    const hasDc = dc !== null && dc !== undefined;
    let degree;
    let flag;
    if (model === 'death5e') {
      [degree, flag] = deathDegree(total, natural, dc);
    } else if (!hasDc || !Number.isFinite(dc)) {
      [degree, flag] = ['none', naturalFlag(natural)];
    } else {
      [degree, flag] = degreeFor(model, total, natural, dc);
    }
    return {
      degree,
      pass: DEGREES[degree].pass,
      margin: hasDc ? total - dc : null,
      flag,
      colour: DEGREES[degree].colour,
    };
  }

  /**
   * Works out how a D&D 5e death save changes the count.
   *
   * @param {string} degree Degree from judge('death5e').
   * @param {{s: number, f: number}} before Counts before.
   * @returns {{s: number, f: number, revive: boolean}} Counts after, and whether the character regains 1 hit point.
   */
  function applyDeathSave(degree, before) {
    if (degree === 'revive') {
      return { s: 0, f: 0, revive: true };
    }
    if (degree === 'twoFailures') {
      return { s: before.s, f: before.f + 2, revive: false };
    }
    if (degree === 'success') {
      return { s: before.s + 1, f: before.f, revive: false };
    }
    return { s: before.s, f: before.f + 1, revive: false };
  }

  // Death saves: D&D 5e death saves and PF2 recovery checks, rolled secretly,
  // counted, and (D&D 5e, when the GM wants it) written to the sheet so
  // DeathTracker or HealthColors count them as usual.

  /**
   * Works out what a death save does and records it. Returns HTML for the GM
   * card.
   *
   * @param {object} record Roll record (a death roll).
   * @returns {string} HTML describing the count.
   */
  function settleDeathSave(record) {
    if (record.total === null) {
      return '';
    }
    if (record.packId === 'pf2e') {
      return recoveryNote(record);
    }
    if (!record.charId) {
      return '';
    }
    const before = readDeathSaves(record.charId) || { s: 0, f: 0 };
    const after = applyDeathSave(record.degree, before);
    record.deathSaves = { s: after.s, f: after.f };
    const lines = [];
    let wrote = false;
    if (getConfig().deathSaveRecord === 'sheet' && !after.revive) {
      wrote = writeDeathSaves(record.charId, after);
      const token = record.tokenId ? getObj('graphic', record.tokenId) : null;
      if (wrote && token && deathSaveOwner() === 'DeathTracker') {
        deathCheck(token);
      }
    }
    if (after.revive) {
      lines.push(rich('death.revive', { name: record.name }));
    } else if (after.s >= DEATH_SAVES_NEEDED) {
      lines.push(rich('death.stable', { name: record.name }));
    } else if (after.f >= DEATH_SAVES_NEEDED) {
      lines.push(rich('death.dead', { name: record.name }));
    }
    lines.unshift(
      rich('death.count', {
        s: Math.min(after.s, DEATH_SAVES_NEEDED),
        f: Math.min(after.f, DEATH_SAVES_NEEDED),
      })
    );
    const note = wrote ? tr('death.written') : tr('death.notWritten');
    return `<div>${lines.join('<br>')}</div>${buildNote(note)}`;
  }

  /**
   * Describes a PF2 recovery check's effect on the Dying value.
   *
   * @param {object} record Roll record.
   * @returns {string} HTML.
   */
  function recoveryNote(record) {
    const change = { critSuccess: -2, success: -1, failure: 1, critFailure: 2 }[record.degree];
    if (change === undefined) {
      return '';
    }
    const dying = record.dying ?? 1;
    const next = Math.max(0, dying + change);
    return `<div>${rich(next === 0 ? 'death.recovered' : 'death.dyingNow', { name: record.name, from: dying, to: next })}</div>${buildNote(tr('death.recoveryManual'))}`;
  }

  /**
   * Returns the tokens DeathTracker has as dying.
   *
   * @returns {object[]} Roll20 graphics.
   */
  function dyingTokens() {
    if (!deathTracker()) {
      return [];
    }
    return findObjs({ _type: 'graphic', _subtype: 'token' }).filter(
      (t) => t.get('represents') && deathStatus(t) === 'dying'
    );
  }

  /**
   * Tells the GM a PC is dying, with a secret death save button (DeathTracker's
   * status change).
   *
   * @param {object} token Roll20 graphic.
   * @param {string} name Name.
   * @returns {void}
   */
  function promptDeathSave(token, name) {
    const secret = buildButton(
      tr('buttons.deathSave'),
      `${COMMAND} roll other death --ids ${token.id}`
    );
    const superSecret = buildButton(
      tr('buttons.deathSaveSuper'),
      `${COMMAND} roll other death --ssr --ids ${token.id}`
    );
    whisper(null, tr('titles.deathSave'), [
      `<div>${rich('death.prompt', { name })}</div>`,
      `<div style="margin-top:4px">${buildButtonGrid([secret, superSecret])}</div>`,
    ]);
  }

  // Dice expressions sent with /sr and /ssr, and reading their results.
  //
  // Found live (23 Nov 2026): /sr takes a plain dice expression with Roll20
  // labels (`1d20+7[Stealth]`); roll templates and @{...} are dropped, and an
  // inline roll inside it is rolled first, so none of those are used.

  /**
   * Builds the dice part of a roll.
   *
   * @param {string} dice Base die ('d20') or a fixed expression ('2d6').
   * @param {string} [mode] normal, adv or dis (d20 only).
   * @returns {string} Dice expression.
   */
  function baseDice(dice, mode = 'normal') {
    if (dice === 'd20') {
      if (mode === 'adv') {
        return '2d20kh1';
      }
      if (mode === 'dis') {
        return '2d20kl1';
      }
      return '1d20';
    }
    return dice;
  }

  /**
   * Builds the expression sent after /sr or /ssr.
   *
   * @param {object} parts Parts.
   * @param {string} parts.dice Base die or expression.
   * @param {string} [parts.mode] Roll mode.
   * @param {number} [parts.mod] Modifier from the sheet.
   * @param {number} [parts.extra] Extra modifier asked for.
   * @param {string} [parts.label] Label shown on Roll20's card.
   * @returns {string} Expression, such as `2d20kh1+5[Stealth]`.
   */
  function buildExpression({ dice, mode = 'normal', mod = 0, extra = 0, label = '' }) {
    let expr = baseDice(dice, mode);
    for (const n of [mod, extra]) {
      if (n) {
        expr += signed(n);
      }
    }
    const text = labelText(label);
    return text ? `${expr}[${text}]` : expr;
  }

  /**
   * Checks a dice expression typed by a person or sent by a tray link: dice
   * terms (`3d6`, `2d20kh1`, `4dF`), whole numbers and + or - between them.
   *
   * @param {string} raw Expression.
   * @returns {string|null} Cleaned expression, or null when it is not allowed.
   */
  function cleanDiceExpression(raw) {
    // A modifier query answered with "-2" gives "1d20+-2".
    const text = toText(raw)
      .replaceAll(/\s+/g, '')
      .toLowerCase()
      .replaceAll('+-', '-')
      .replaceAll('-+', '-')
      .replaceAll('--', '+')
      .replaceAll('++', '+');
    if (!text || text.length > 80) {
      return null;
    }
    const kinds = new Set(text.split(/(?=[+-])/).map(termKind));
    if (kinds.has(null) || !kinds.has('dice')) {
      return null;
    }
    return text.replaceAll('df', 'dF');
  }

  /**
   * Says what one term of a dice expression is.
   *
   * @param {string} term Term with its sign, such as "+2d6" or "-3".
   * @returns {'dice'|'number'|null} Dice, a whole number, or null when it is not allowed.
   */
  function termKind(term) {
    const body = term.replace(/^[+-]/, '');
    const dice = /^(\d{0,3})d(\d{1,4}|f)(k[hl]\d{1,3}|d[hl]\d{1,3})?$/.exec(body);
    if (dice) {
      const count = dice[1] === '' ? 1 : Number(dice[1]);
      const sides = dice[2] === 'f' ? 3 : Number(dice[2]);
      return count < 1 || count > MAX_DICE || sides < 2 || sides > MAX_SIDES ? null : 'dice';
    }
    return /^\d{1,4}$/.test(body) && Number(body) <= MAX_MODIFIER ? 'number' : null;
  }

  /**
   * Describes one dice group, dropped dice between tildes: "2d20 (4, ~17~)".
   *
   * @param {{count: number, sides: number, values: object[]}} group Dice group.
   * @returns {string} Text.
   */
  function diceGroupText(group) {
    const values = group.values.map((v) => (v.dropped ? '~' + v.v + '~' : String(v.v)));
    return `${group.count}d${group.sides} (${values.join(', ')})`;
  }

  /**
   * Normalises an expression for matching what Roll20 echoes back in origRoll.
   *
   * @param {string} expr Expression.
   * @returns {string} Lower case, without spaces or brackets.
   */
  function matchKey(expr) {
    return toText(expr)
      .toLowerCase()
      .replaceAll(/[\s[\](){}]/g, '');
  }

  /**
   * Reads a /sr result's roll JSON.
   *
   * @param {string|object} content The message content.
   * @returns {{total: number, dice: object[], natural: number|null, text: string}|null} Total, each dice group's kept and dropped values, the first kept d20, and a short "[4, 17]" text; null when it cannot be read.
   */
  function readResult(content) {
    let data = content;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return null;
      }
    }
    const total = Number(data?.total);
    if (!Number.isFinite(total)) {
      return null;
    }
    const dice = [];
    let natural = null;
    for (const part of data.rolls || []) {
      if (part?.type !== 'R') {
        continue;
      }
      const values = (part.results || []).map((r) => ({ v: Number(r.v), dropped: r.d === true }));
      dice.push({ sides: part.sides, count: part.dice, values });
      if (natural === null && Number(part.sides) === 20) {
        const kept = values.find((v) => !v.dropped);
        natural = kept ? kept.v : null;
      }
    }
    const text = dice.map(diceGroupText).join(' ');
    return { total, dice, natural, text };
  }

  // Shared look and saving for GMEyesOnly's handouts.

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
    tdCenter: `padding:3px;border:1px solid ${COLOR_BORDER};text-align:center;vertical-align:middle;color:${COLOR_TEXT};`,
    code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    cell: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:4px 0;border-radius:3px;text-decoration:none;display:block;font-weight:bold;`,
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

  /**
   * Builds a handout's header: the title (escaped) and a line of small print
   * under it (escaped). Every GMEyesOnly handout uses it. The Mod's icon is the
   * handout's journal avatar, which Roll20 shows above the notes and in the
   * Journal list, so the header does not repeat it.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Describes a handout button, for buildButtonGrid with HANDOUT_BODY_PX.
   *
   * @param {string} label Text.
   * @param {string} command Chat command.
   * @param {boolean} [dark] Secondary look.
   * @returns {object} Button from button().
   */
  function handoutButton(label, command, dark = false) {
    return button(label, command, { primary: !dark });
  }

  /**
   * Returns the style of a table heading, which starts at the same side as the
   * language.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations.
   */
  function headingStyle(locale) {
    return isRtl(locale) ? `${STYLE.th}text-align:right;` : STYLE.th;
  }

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string} locale Locale code.
   * @param {boolean} [narrow] Less padding, for a table of many columns.
   * @returns {string} HTML.
   */
  function table(headings, rows, locale, narrow = false) {
    const pad = (style) => (narrow ? `${style}padding:4px 3px;` : style);
    const th = pad(headingStyle(locale));
    const td = pad(STYLE.td);
    const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
    const body = rows
      .map((cells) => '<tr>' + cells.map((c) => `<td style="${td}">${c}</td>`).join('') + '</tr>')
      .join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a list from a translated array.
   *
   * @param {*} items Strings.
   * @param {boolean} [ordered] Numbered list.
   * @returns {string} HTML.
   */
  function list(items, ordered = false) {
    const tag = ordered ? 'ol' : 'ul';
    const lis = (Array.isArray(items) ? items : [])
      .map((item) => `<li style="${STYLE.li}">${escapeHtml(item)}</li>`)
      .join('');
    return `<${tag}>${lis}</${tag}>`;
  }

  /**
   * Gives every GMEyesOnly handout that already exists the journal icon, so
   * handouts made before the icon (or by an older version) get it at start-up.
   *
   * @returns {number} How many handouts were changed.
   */
  function ensureHandoutIcons() {
    if (!HANDOUT_ICON) {
      return 0;
    }
    let changed = 0;
    for (const name of [
      HANDOUT_HELP_NAME,
      HANDOUT_DECK_NAME,
      HANDOUT_PARTY_NAME,
      HANDOUT_LOG_NAME,
      HANDOUT_TRAY_NAME,
      HANDOUT_SUPER_TRAY_NAME,
    ]) {
      for (const handout of findObjs({ _type: 'handout', name })) {
        if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
          handout.set('avatar', HANDOUT_ICON);
          changed += 1;
        }
      }
    }
    return changed;
  }

  /**
   * Creates or updates a handout, removing duplicates with the same name.
   *
   * @param {string} name Handout name.
   * @param {string} html Notes HTML.
   * @param {object} [options] Options.
   * @param {boolean} [options.players] Show it in every player's journal.
   * @returns {object|null} The handout.
   */
  function upsertHandout(name, html, { players = false } = {}) {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
    const handout =
      primary || createObj('handout', HANDOUT_ICON ? { name, avatar: HANDOUT_ICON } : { name });
    if (!handout) {
      return null;
    }
    const journals = players ? 'all' : '';
    if (handout.get('inplayerjournals') !== journals) {
      handout.set('inplayerjournals', journals);
    }
    if (handout.get('controlledby')) {
      handout.set('controlledby', '');
    }
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
    return handout;
  }

  /**
   * Returns a handout's link for chat.
   *
   * @param {object} handout Roll20 handout.
   * @param {string} label Text.
   * @returns {string} HTML anchor.
   */
  function journalLink(handout, label) {
    return handout
      ? `<a href="http://journal.roll20.net/handout/${handout.id}" style="${STYLE.link}">${escapeHtml(label)}</a>`
      : escapeHtml(label);
  }

  // The Help and Command Deck handouts (GM only).

  // Width of a language code button in the Help handout's Languages table.
  const LOCALE_BUTTON_PX = 80;
  /**
   * Builds a flag image for a locale (Roll20 on Windows shows emoji flags as
   * letter pairs).
   *
   * @param {object} locale Locale metadata.
   * @returns {string} HTML.
   */
  function buildLocaleFlag(locale) {
    const codepoints = Array.from(String(locale.flag || '').trim())
      .map((c) => c.codePointAt(0).toString(16))
      .join('-');
    if (!codepoints) {
      return '';
    }
    const label = escapeHtml(locale.flagLabel || locale.name);
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /**
   * Builds the first cell of a Languages table row: the flag and code as a
   * button that switches the Mod to that language. The language in use is a
   * primary button; the others are secondary ones. Each fills its table cell,
   * so the column of buttons is one width and one height.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale code in use.
   * @returns {string} HTML table holding the button.
   */
  function buildLocaleButton(locale, current) {
    const code = button(locale.code, `${COMMAND} set language ${locale.code}`, {
      primary: locale.code === current,
      prefixHtml: buildLocaleFlag(locale),
    });
    // A one-button grid in a fixed-width box, so every code button is one size.
    return `<div style="width:${LOCALE_BUTTON_PX}px">${buildButtonGrid([code], 1, LOCALE_BUTTON_PX)}</div>`;
  }

  /**
   * Builds the Help handout.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function buildHelpHtml(locale) {
    const lang = getLocale(locale);
    const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
    const raw = (key) => tRaw(`handout.${key}`, lang);
    const code = (text) =>
      `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
    const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;
    const commands = HELP_COMMANDS.map(([text, key]) => [
      code(`${COMMAND} ${text}`.trim()),
      escapeHtml(t(`help.${key}`, lang)),
    ]);
    const settings = SETTINGS.map(([key]) => [
      code(key),
      escapeHtml(t(`settings.${key}.label`, lang)),
      escapeHtml(t(`settings.${key}.desc`, lang)),
    ]);
    const locales = LOCALE_DEFINITIONS.map((l) => [
      buildLocaleButton(l, lang),
      escapeHtml(l.name),
      escapeHtml(l.nativeName || l.name),
    ]);
    const handouts = [
      [HANDOUT_PARTY_NAME, 'handouts.party'],
      [HANDOUT_SUPER_TRAY_NAME, 'handouts.superTray'],
      [HANDOUT_TRAY_NAME, 'handouts.tray'],
      [HANDOUT_LOG_NAME, 'handouts.log'],
      [HANDOUT_DECK_NAME, 'handouts.deck'],
    ].map(([name, key]) => [escapeHtml(name), h(key)]);
    const { maintainer } = AUTHOR_LINKS;
    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('cards', list(raw('cards.points')))}
    ${section('players', list(raw('players.points')))}
    ${section('group', list(raw('group.points')))}
    ${section('deathSaves', list(raw('deathSaves.points')))}
    ${section('trays', list(raw('trays.points')))}
    ${section('triggers', list(raw('triggers.points')))}
    ${section('systems', list(raw('systems.points')))}
    ${section('handouts', table([t('handout.handouts.colName', lang), t('handout.handouts.colDesc', lang)], handouts, lang))}
    ${section('mods', list(raw('mods.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p>${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section('credits', `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${maintainer.profile}" style="${STYLE.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${STYLE.link}">GitHub</a></p><p style="${STYLE.p}">${h('credits.thanks')}</p>`)}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Builds the Command Deck handout.
   *
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function buildDeckHtml(locale) {
    const lang = getLocale(locale);
    const tr = (key, vars) => t(key, lang, vars);
    const btn = (key, args, dark = false) =>
      handoutButton(tr(`buttons.${key}`), `${COMMAND} ${args}`.trim(), dark);
    const group = (titleKey, descKey, buttons) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, 3, HANDOUT_BODY_PX)}`;
    const dice = queryText(tr('prompts.dice'));
    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${group('menu.rolls', 'deck.rollsDesc', [btn('menu', ''), btn('rollSelected', 'kinds --selected', true), btn('groupRoll', 'kinds --group', true), btn('deathSaves', 'deathsaves', true)])}
    ${group('deck.diceTitle', 'deck.diceDesc', [btn('diceSecret', `dice ?{${dice}|1d20} --sr`), btn('diceSuper', `dice ?{${dice}|1d20} --ssr`, true), btn('trays', 'tray', true)])}
    ${group('deck.partyTitle', 'deck.partyDesc', [btn('party', 'party'), btn('log', 'log', true)])}
    ${group('deck.triggersTitle', 'deck.triggersDesc', [btn('triggers', 'trigger list'), btn('triggerReset', 'trigger reset', true)])}
    ${group('menu.tools', 'deck.toolsDesc', [btn('settings', 'set', true), btn('check', 'check', true), btn('status', 'status', true), btn('help', 'help', true)])}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
  }

  /**
   * Creates or refreshes the Help and Command Deck handouts.
   *
   * @returns {void}
   */
  function installHandouts() {
    const lang = getConfig().language;
    upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(lang));
    upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(lang));
  }

  // The GM-only "Secret Rolls Log" handout: the newest rolls with who, what,
  // total, DC, outcome and whether they were revealed.

  let timer = null;

  // Width of the Reveal buttons in the log's last column.
  const REVEAL_BUTTON_PX = 80;
  /**
   * Builds the log handout.
   *
   * @returns {string} HTML.
   */
  function buildLogHtml() {
    const config = getConfig();
    const rolls = recentRolls(config.logSize);
    const superTag = ` <span style="color:${COLOR_ACCENT}">(${escapeHtml(tr('modes.ssrShort'))})</span>`;
    const rows = rolls.map((r) => [
      escapeHtml(new Date(r.at).toISOString().slice(5, 16).replace('T', ' ')),
      escapeHtml(r.name),
      escapeHtml(r.label) + (r.secrecy === MODE_SUPER ? superTag : ''),
      `<strong>${r.total ?? '—'}</strong>`,
      r.dc === null || r.dc === undefined ? '' : String(r.dc),
      `<span style="color:${r.colour || 'inherit'}">${escapeHtml(outcomeText(r))}</span>`,
      r.revealed
        ? escapeHtml(tr('log.yes'))
        : buildButtonGrid(
            [handoutButton(tr('buttons.revealShort'), `${COMMAND} reveal ${r.id}`, true)],
            1,
            REVEAL_BUTTON_PX
          ),
    ]);
    const body = rows.length
      ? table(
          [
            'log.time',
            'log.who',
            'log.roll',
            'log.total',
            'log.dc',
            'log.outcome',
            'log.revealed',
          ].map((k) => tr(k)),
          rows,
          config.language,
          true
        )
      : `<p style="${STYLE.p}">${escapeHtml(tr('log.empty'))}</p>`;
    const html = `<div style="${STYLE.outer}${getDirectionStyle(config.language)}">
    ${handoutHeader(tr('log.title'), `${SCRIPT_NAME} ${SCRIPT_VERSION} • ${tr('log.subtitle', { count: config.logSize })}`)}
    ${body}
    <div style="margin-top:6px">${buildButtonGrid([handoutButton(tr('buttons.clearLog'), `${COMMAND} log clear`, true)], 3, HANDOUT_BODY_PX)}</div>
  </div>`;
    return keepCodeLtr(html, config.language);
  }

  /**
   * Rebuilds the log handout now.
   *
   * @returns {object|null} Handout.
   */
  function refreshLog() {
    clearTimeout(timer);
    timer = null;
    return upsertHandout(HANDOUT_LOG_NAME, buildLogHtml());
  }

  /**
   * Rebuilds the log handout soon, once a burst of rolls (a group roll) is done.
   *
   * @returns {void}
   */
  function scheduleLog() {
    if (timer) {
      return;
    }
    timer = setTimeout(() => {
      timer = null;
      refreshLog();
    }, 1500);
  }

  // System packs: which rolls each game system has, where each roll's modifier
  // lives on the sheet, and how its result is judged.
  //
  // A roll is { id, dice, mod, npc, fallback, outcome, passive, dc, label }:
  // - dice: the base die ('d20'), or a fixed expression ('1d100'); 'none' for a
  //   passive value, which is read, not rolled.
  // - mod: sheet names to try in order (getSheetItem first, then getAttrByName);
  //   the first number found is the modifier.
  // - npc: names tried first for NPCs, before mod; fallback: names tried last.
  // - outcome: how the total is judged (see outcomes.js).
  // - dc: a fixed DC the roll always uses (flat checks, death saves).
  // - label: English name, used when the language has no translation.
  //
  // Checked live on 23 Nov 2026 (sandbox v1.5, Jumpgate): the D&D 2024 sheet's
  // getSheetItem answers the 2014 OGL sheet's names (strength_save_bonus,
  // stealth_bonus, strength_mod, initiative_bonus, passive_wisdom,
  // death_save_bonus, npc, npc_dex_save …), so one pack covers both sheets.

  const ABILITIES = [
    ['str', 'strength', 'Strength'],
    ['dex', 'dexterity', 'Dexterity'],
    ['con', 'constitution', 'Constitution'],
    ['int', 'intelligence', 'Intelligence'],
    ['wis', 'wisdom', 'Wisdom'],
    ['cha', 'charisma', 'Charisma'],
  ];

  const DND_SKILLS = [
    ['acrobatics', 'dexterity', 'Acrobatics'],
    ['animal_handling', 'wisdom', 'Animal Handling'],
    ['arcana', 'intelligence', 'Arcana'],
    ['athletics', 'strength', 'Athletics'],
    ['deception', 'charisma', 'Deception'],
    ['history', 'intelligence', 'History'],
    ['insight', 'wisdom', 'Insight'],
    ['intimidation', 'charisma', 'Intimidation'],
    ['investigation', 'intelligence', 'Investigation'],
    ['medicine', 'wisdom', 'Medicine'],
    ['nature', 'intelligence', 'Nature'],
    ['perception', 'wisdom', 'Perception'],
    ['performance', 'charisma', 'Performance'],
    ['persuasion', 'charisma', 'Persuasion'],
    ['religion', 'intelligence', 'Religion'],
    ['sleight_of_hand', 'dexterity', 'Sleight of Hand'],
    ['stealth', 'dexterity', 'Stealth'],
    ['survival', 'wisdom', 'Survival'],
  ];

  const PF2_SKILLS = [
    ['acrobatics', 'Acrobatics'],
    ['arcana', 'Arcana'],
    ['athletics', 'Athletics'],
    ['crafting', 'Crafting'],
    ['deception', 'Deception'],
    ['diplomacy', 'Diplomacy'],
    ['intimidation', 'Intimidation'],
    ['medicine', 'Medicine'],
    ['nature', 'Nature'],
    ['occultism', 'Occultism'],
    ['performance', 'Performance'],
    ['religion', 'Religion'],
    ['society', 'Society'],
    ['stealth', 'Stealth'],
    ['survival', 'Survival'],
    ['thievery', 'Thievery'],
  ];

  /** Generic pack: plain dice for any game, no sheet needed. */
  const GENERIC = {
    id: 'generic',
    label: 'Generic',
    groups: [
      {
        id: 'check',
        rolls: [
          { id: 'd20', label: 'd20 + modifier', dice: 'd20', outcome: 'd20', ask: ['mod'] },
          { id: 'd100', label: 'd100 under target', dice: '1d100', outcome: 'under', ask: ['dc'] },
          { id: '2d6', label: '2d6 + modifier', dice: '2d6', outcome: 'over', ask: ['mod'] },
          { id: '3d6', label: '3d6 under target', dice: '3d6', outcome: 'under', ask: ['dc'] },
          { id: 'xin6', label: 'X in 6', dice: '1d6', outcome: 'under', ask: ['dc'] },
        ],
      },
    ],
  };

  /** D&D 5e: the 2014 OGL sheet and the 2024 (5E & 5.5E) sheet. */
  const DND5E = {
    id: 'dnd5e',
    label: 'D&D 5e (2014 and 2024)',
    modes: true,
    groups: [
      {
        id: 'save',
        rolls: ABILITIES.map(([id, name, label]) => ({
          id,
          label,
          dice: 'd20',
          outcome: 'd20',
          mod: [`${name}_save_bonus`],
          npc: [`npc_${id}_save`],
          fallback: [`${name}_mod`],
        })),
      },
      {
        id: 'ability',
        rolls: ABILITIES.map(([id, name, label]) => ({
          id,
          label,
          dice: 'd20',
          outcome: 'd20',
          mod: [`${name}_mod`],
        })),
      },
      {
        id: 'skill',
        rolls: DND_SKILLS.map(([id, ability, label]) => ({
          id,
          label,
          dice: 'd20',
          outcome: 'd20',
          mod: [`${id}_bonus`],
          npc: [`npc_${id}`],
          fallback: [`${ability}_mod`],
        })),
      },
      {
        id: 'passive',
        rolls: [
          {
            id: 'perception',
            label: 'Passive Perception',
            dice: 'none',
            passive: true,
            outcome: 'd20',
            mod: ['passive_wisdom'],
            base: 0,
            fallbackBase: 10,
            fallback: ['perception_bonus', 'npc_perception', 'wisdom_mod'],
          },
          {
            id: 'investigation',
            label: 'Passive Investigation',
            dice: 'none',
            passive: true,
            outcome: 'd20',
            base: 10,
            mod: ['investigation_bonus'],
            npc: ['npc_investigation'],
            fallback: ['intelligence_mod'],
          },
          {
            id: 'insight',
            label: 'Passive Insight',
            dice: 'none',
            passive: true,
            outcome: 'd20',
            base: 10,
            mod: ['insight_bonus'],
            npc: ['npc_insight'],
            fallback: ['wisdom_mod'],
          },
        ],
      },
      {
        id: 'other',
        rolls: [
          {
            id: 'death',
            label: 'Death Save',
            dice: 'd20',
            outcome: 'death5e',
            dc: 10,
            mod: ['death_save_bonus'],
            death: true,
          },
          {
            id: 'initiative',
            label: 'Initiative',
            dice: 'd20',
            outcome: 'd20',
            mod: ['initiative_bonus'],
            fallback: ['dexterity_mod'],
          },
          {
            id: 'concentration',
            label: 'Concentration',
            dice: 'd20',
            outcome: 'd20',
            dcDefault: 10,
            mod: ['constitution_save_bonus'],
            npc: ['npc_con_save'],
            fallback: ['constitution_mod'],
          },
        ],
      },
    ],
  };

  /** Pathfinder 2e: the Roll20 PF2 sheet (by Roll20). */
  const PF2E = {
    id: 'pf2e',
    label: 'Pathfinder 2e',
    groups: [
      {
        id: 'save',
        rolls: [
          ['fortitude', 'Fortitude'],
          ['reflex', 'Reflex'],
          ['will', 'Will'],
        ].map(([id, label]) => ({
          id,
          label,
          dice: 'd20',
          outcome: 'pf2',
          mod: [`saving_throws_${id}`, id],
        })),
      },
      {
        id: 'skill',
        rolls: [
          {
            id: 'perception',
            label: 'Perception',
            dice: 'd20',
            outcome: 'pf2',
            mod: ['perception'],
          },
          ...PF2_SKILLS.map(([id, label]) => ({
            id,
            label,
            dice: 'd20',
            outcome: 'pf2',
            mod: [id],
          })),
        ],
        lore: true,
      },
      {
        id: 'flat',
        rolls: [
          { id: 'concealed', label: 'Flat check: concealed', dice: '1d20', outcome: 'flat', dc: 5 },
          { id: 'hidden', label: 'Flat check: hidden', dice: '1d20', outcome: 'flat', dc: 11 },
          {
            id: 'persistent',
            label: 'Flat check: persistent damage',
            dice: '1d20',
            outcome: 'flat',
            dc: 15,
          },
          { id: 'custom', label: 'Flat check', dice: '1d20', outcome: 'flat', ask: ['dc'] },
        ],
      },
      {
        id: 'other',
        rolls: [
          {
            id: 'recovery',
            label: 'Recovery check',
            dice: '1d20',
            outcome: 'pf2',
            recovery: true,
            death: true,
          },
        ],
      },
    ],
  };

  const PACKS = { generic: GENERIC, dnd5e: DND5E, pf2e: PF2E };

  /**
   * Says which pack fits a character's sheet.
   *
   * @param {string} charId Character ID.
   * @returns {string} Pack ID.
   */
  function detectPack(charId) {
    if (!charId) {
      return 'generic';
    }
    const attrs = findObjs({ _type: 'attribute', _characterid: charId });
    const names = new Set(attrs.map((a) => String(a.get('name') || '').toLowerCase()));
    if (names.has('saving_throws_fortitude') || names.has('ancestry_heritage')) {
      return 'pf2e';
    }
    if (
      readStore(charId) ||
      names.has('strength_save_bonus') ||
      names.has('npc_str_save') ||
      names.has('deathsave_succ1') ||
      names.has('hit_dice')
    ) {
      return 'dnd5e';
    }
    return 'generic';
  }

  /**
   * Returns a pack by ID, or the generic pack.
   *
   * @param {string} id Pack ID.
   * @returns {object} Pack.
   */
  function getPack(id) {
    return PACKS[id] || GENERIC;
  }

  /**
   * Returns a character's Lore rows on the PF2 sheet, as rolls.
   *
   * @param {string} charId Character ID.
   * @returns {object[]} Rolls.
   */
  function loreRolls(charId) {
    if (!charId) {
      return [];
    }
    const rows = new Map();
    for (const attr of findObjs({ _type: 'attribute', _characterid: charId })) {
      const m = /^repeating_lore_([^_]+)_(lore_name|lore)$/i.exec(String(attr.get('name') || ''));
      if (m) {
        const row = rows.get(m[1]) || {};
        row[m[2].toLowerCase()] = attr.get('current');
        rows.set(m[1], row);
      }
    }
    const out = [];
    for (const [rowId, row] of rows) {
      const name = String(row.lore_name || '').trim();
      if (!name) {
        continue;
      }
      out.push({
        id: `lore-${rowId}`,
        label: `Lore: ${name}`,
        lore: name,
        dice: 'd20',
        outcome: 'pf2',
        mod: [`repeating_lore_${rowId}_lore`],
      });
    }
    return out;
  }

  /**
   * Returns the rolls of one group for a character, including sheet rows such
   * as PF2 Lore.
   *
   * @param {object} pack Pack.
   * @param {string} groupId Group ID.
   * @param {string} [charId] Character ID.
   * @returns {object[]} Rolls.
   */
  function groupRolls(pack, groupId, charId) {
    const group = pack.groups.find((g) => g.id === groupId);
    if (!group) {
      return [];
    }
    return group.lore ? [...group.rolls, ...loreRolls(charId)] : group.rolls;
  }

  /**
   * Finds a roll in a pack.
   *
   * @param {object} pack Pack.
   * @param {string} groupId Group ID.
   * @param {string} rollId Roll ID.
   * @param {string} [charId] Character, for sheet rows such as Lore.
   * @returns {object|null} Roll.
   */
  function findRoll(pack, groupId, rollId, charId) {
    return groupRolls(pack, groupId, charId).find((r) => r.id === rollId) || null;
  }

  /**
   * Finds a roll by a loose name, for typed commands: "dex", "dexterity",
   * "Sleight of Hand" and "sleight_of_hand" all work.
   *
   * @param {object} pack Pack.
   * @param {string} groupId Group ID.
   * @param {string} name Typed name.
   * @param {string} [charId] Character.
   * @returns {object|null} Roll.
   */
  function matchRoll(pack, groupId, name, charId) {
    const want = String(name || '')
      .toLowerCase()
      .replaceAll(/[\s-]+/g, '_');
    if (!want) {
      return null;
    }
    const rolls = groupRolls(pack, groupId, charId);
    return (
      rolls.find((r) => r.id === want) ||
      rolls.find((r) => r.label.toLowerCase().replaceAll(/[\s-]+/g, '_') === want) ||
      rolls.find((r) => (r.mod || []).some((m) => m.toLowerCase().startsWith(want))) ||
      null
    );
  }

  /**
   * Finds a group by a loose name ("save", "saves", "skill", "skills" …).
   *
   * @param {object} pack Pack.
   * @param {string} name Typed name.
   * @returns {object|null} Group.
   */
  function matchGroup(pack, name) {
    const want = String(name || '')
      .toLowerCase()
      .replace(/s$/, '');
    const alias = { check: 'ability', abilitie: 'ability', death: 'other', dice: 'check' };
    return (
      pack.groups.find((g) => g.id === want) ||
      pack.groups.find((g) => g.id === alias[want]) ||
      null
    );
  }

  // Sending real /sr and /ssr rolls and catching their results.
  //
  // Every roll is sent as a visible /sr or /ssr, so the GM sees Roll20's own
  // secret card where the game's client has them. Roll20 then raises
  // chat:message for the Mod's own roll (type secretrollresult or
  // supersecretrollresult, playerid "API"), in every client; that is where the
  // total is read. Rolls are matched by their expression, oldest first.
  //
  // If nothing comes back in time (the roll was refused), the same expression
  // is rolled silently with an inline roll so the GM still gets a result, and
  // the caller is told Roll20's card did not show.

  const pending = [];

  /**
   * Rolls an expression silently with an inline roll.
   *
   * @param {string} expr Dice expression.
   * @returns {Promise<object|null>} Result (see readResult), or null.
   */
  function rollQuietly(expr) {
    return new Promise((resolve) => {
      try {
        sendChat('', `[[${expr}]]`, (ops) => {
          const roll = ops?.[0]?.inlinerolls?.[0];
          if (!roll?.results) {
            resolve(null);
            return;
          }
          resolve(readResult({ ...roll.results, total: roll.results.total }));
        });
      } catch (err) {
        log(`${SCRIPT_NAME}: inline roll failed: ${err?.message || err}`);
        resolve(null);
      }
    });
  }

  /**
   * Sends a secret roll and waits for its result.
   *
   * @param {object} options Options.
   * @param {string} options.speaker sendChat speaker (`character|<id>`, `player|<id>` or a name).
   * @param {string} options.expr Dice expression.
   * @param {string} options.mode sr or ssr.
   * @param {number} [options.timeout] How long to wait.
   * @returns {Promise<{result: object|null, viaRoll20: boolean}>} Result, and whether it came back through Roll20's secret roll.
   */
  function sendSecretRoll({ speaker, expr, mode, timeout = ROLL_TIMEOUT_MS }) {
    return new Promise((resolve) => {
      const entry = { key: matchKey(expr), mode, done: false };
      entry.finish = (result) => {
        if (entry.done) {
          return;
        }
        entry.done = true;
        clearTimeout(entry.timer);
        const i = pending.indexOf(entry);
        if (i >= 0) {
          pending.splice(i, 1);
        }
        if (result) {
          resolve({ result, viaRoll20: true });
          return;
        }
        rollQuietly(expr).then((quiet) => resolve({ result: quiet, viaRoll20: false }));
      };
      entry.timer = setTimeout(() => entry.finish(null), timeout);
      pending.push(entry);
      try {
        sendChat(speaker, `/${mode} ${expr}`);
      } catch (err) {
        log(`${SCRIPT_NAME}: /${mode} failed: ${err?.message || err}`);
        entry.finish(null);
      }
    });
  }

  /**
   * Takes a secret roll result if it answers one of the Mod's own rolls.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {boolean} True when it was the Mod's own roll.
   */
  function takeOwnRoll(msg) {
    if (msg.playerid !== API_PLAYER_ID || !SECRET_TYPES[msg.type]) {
      return false;
    }
    const key = matchKey(msg.origRoll);
    const mode = SECRET_TYPES[msg.type];
    const entry = pending.find((p) => p.key === key && p.mode === mode && !p.done);
    if (!entry) {
      return false;
    }
    entry.finish(readResult(msg.content));
    return true;
  }

  // Making a secret roll: working out the modifier, sending /sr or /ssr,
  // judging the result and keeping it for Reveal and the log.

  const listeners = [];

  /**
   * Adds a function called with every roll GMEyesOnly records.
   *
   * @param {Function} fn Listener.
   * @returns {void}
   */
  function onRoll(fn) {
    if (typeof fn === 'function') {
      listeners.push(fn);
    }
  }

  /**
   * Tells the listeners about a roll.
   *
   * @param {object} record Roll record.
   * @returns {void}
   */
  function notifyRoll(record) {
    for (const fn of listeners) {
      try {
        fn({ ...record });
      } catch (err) {
        log(`GMEyesOnly: a roll listener failed: ${err?.message || err}`);
      }
    }
  }

  /**
   * Returns the pack used for a character.
   *
   * @param {string} [charId] Character ID.
   * @returns {object} Pack.
   */
  function packFor(charId) {
    const chosen = getConfig().pack;
    return getPack(chosen === 'auto' ? detectPack(charId) : chosen);
  }

  /**
   * Finds a roll for a character from a group and roll name.
   *
   * @param {string} charId Character ID.
   * @param {string} groupName Group name or ID.
   * @param {string} rollNameText Roll name or ID.
   * @returns {{pack: object, group: object, roll: object}|null} What was found.
   */
  function resolveRoll(charId, groupName, rollNameText) {
    const pack = packFor(charId);
    const group = matchGroup(pack, groupName);
    if (!group) {
      return null;
    }
    const roll =
      findRoll(pack, group.id, rollNameText, charId) ||
      matchRoll(pack, group.id, rollNameText, charId);
    return roll ? { pack, group, roll } : null;
  }

  /**
   * Checks a DC.
   *
   * @param {*} raw DC given.
   * @returns {number|null} DC, or null for none.
   */
  function cleanDc(raw) {
    const n = Number(toText(raw));
    if (toText(raw) === '' || !Number.isFinite(n)) {
      return null;
    }
    return clamp(Math.round(n), -MAX_DC, MAX_DC);
  }

  /**
   * Makes one secret roll.
   *
   * @param {object} request Request.
   * @param {object} request.target Target (see characters.js).
   * @param {object} request.pack Pack.
   * @param {string} request.groupId Group ID.
   * @param {object} request.roll Pack roll.
   * @param {number|null} [request.dc] DC asked for.
   * @param {string} [request.mode] normal, adv or dis.
   * @param {number} [request.extra] Extra modifier.
   * @param {string} [request.secrecy] sr or ssr.
   * @param {string} request.requestedBy Player who asked.
   * @param {string} [request.groupKey] Group roll this belongs to.
   * @param {string} [request.source] menu, command, tray, trigger, api.
   * @returns {Promise<object>} Roll record.
   */
  async function makeRoll(request) {
    const { target, pack, groupId, roll } = request;
    const secrecy = request.secrecy === MODE_SUPER ? MODE_SUPER : MODE_SECRET;
    const mode = pack.modes && roll.dice === 'd20' ? request.mode || 'normal' : 'normal';
    const extra = Number(request.extra) || 0;
    const { mod, base, found } = await rollModifier(roll, target.charId);
    let dc = request.dc ?? roll.dc ?? null;
    let dying = null;
    if (roll.recovery) {
      dying = target.charId ? await readDying(target.charId) : null;
      dc = 10 + (dying ?? 1);
    }
    const label = rollName(groupId, roll);
    const base_ = {
      charId: target.charId,
      tokenId: target.tokenId,
      name: target.name,
      packId: pack.id,
      groupId,
      rollId: roll.id,
      label,
      secrecy,
      mode,
      extra,
      mod,
      found,
      dc,
      dying,
      outcomeModel: roll.outcome,
      death: Boolean(roll.death),
      requestedBy: request.requestedBy,
      groupKey: request.groupKey || '',
      source: request.source || 'menu',
    };
    if (roll.passive) {
      const total = base + mod + extra;
      const judged = judge(roll.outcome, { total, natural: null, dc });
      const record = keepRoll({
        ...base_,
        passive: true,
        expr: '',
        total,
        natural: null,
        diceText: '',
        viaRoll20: false,
        ...judged,
      });
      notifyRoll(record);
      return record;
    }
    const expr = buildExpression({ dice: roll.dice, mode, mod: mod + base, extra, label });
    const speaker = target.charId ? `character|${target.charId}` : target.name || 'GMEyesOnly';
    // A group roll can skip Roll20's cards (one per character) and roll quietly.
    const { result, viaRoll20 } = request.quiet
      ? { result: await rollQuietly(expr), viaRoll20: false }
      : await sendSecretRoll({ speaker, expr, mode: secrecy });
    const total = result ? result.total : null;
    const judged =
      total === null
        ? { degree: 'none', pass: null, margin: null, flag: '', colour: '' }
        : judge(roll.outcome, { total, natural: result.natural, dc });
    const record = keepRoll({
      ...base_,
      passive: false,
      expr,
      total,
      natural: result ? result.natural : null,
      diceText: result ? result.text : '',
      viaRoll20,
      failed: total === null,
      ...judged,
    });
    notifyRoll(record);
    return record;
  }

  /**
   * Rolls a plain dice expression secretly (dice trays and `dice`).
   *
   * @param {object} request Request.
   * @param {string} request.expr Checked expression.
   * @param {string} request.secrecy sr or ssr.
   * @param {string} request.requestedBy Player who rolled.
   * @param {number|null} [request.dc] DC.
   * @returns {Promise<object>} Roll record.
   */
  async function makeDiceRoll({ expr, secrecy, requestedBy, dc = null }) {
    const player = getObj('player', requestedBy);
    const name = player ? toText(player.get('displayname')) : 'GM';
    const speaker = player ? `player|${requestedBy}` : 'GMEyesOnly';
    const mode = secrecy === MODE_SUPER ? MODE_SUPER : MODE_SECRET;
    const { result, viaRoll20 } = await sendSecretRoll({ speaker, expr, mode });
    const total = result ? result.total : null;
    const judged =
      total === null || dc === null
        ? { degree: 'none', pass: null, margin: null, flag: '', colour: '' }
        : judge('over', { total, natural: result.natural, dc });
    const record = keepRoll({
      charId: '',
      tokenId: '',
      name,
      packId: '',
      groupId: 'dice',
      rollId: '',
      label: expr,
      secrecy: mode,
      mode: 'normal',
      extra: 0,
      mod: 0,
      found: false,
      dc,
      outcomeModel: 'over',
      death: false,
      requestedBy,
      groupKey: '',
      source: 'tray',
      passive: false,
      expr,
      total,
      natural: result ? result.natural : null,
      diceText: result ? result.text : '',
      viaRoll20,
      failed: total === null,
      ...judged,
    });
    notifyRoll(record);
    return record;
  }

  /**
   * Records a secret roll someone typed by hand (or made with Roll20's Dice
   * Roller or a token Reaction), so it is logged and can be revealed.
   *
   * @param {object} msg Roll20 chat message.
   * @param {object} result Result (see readResult).
   * @param {string} secrecy sr or ssr.
   * @returns {object} Roll record.
   */
  function recordTypedRoll(msg, result, secrecy) {
    const record = keepRoll({
      charId: '',
      tokenId: '',
      name: toText(msg.who).replace(/ \(GM\)$/, ''),
      packId: '',
      groupId: 'typed',
      rollId: '',
      label: toText(msg.origRoll),
      secrecy,
      mode: 'normal',
      extra: 0,
      mod: 0,
      found: false,
      dc: null,
      outcomeModel: 'over',
      death: false,
      requestedBy: msg.playerid,
      groupKey: '',
      source: 'typed',
      passive: false,
      expr: toText(msg.origRoll),
      total: result.total,
      natural: result.natural,
      diceText: result.text,
      viaRoll20: true,
      failed: false,
      degree: 'none',
      pass: null,
      margin: null,
      flag: '',
      colour: '',
    });
    notifyRoll(record);
    return record;
  }

  // The party and group rolls (plan §3.2).
  //
  // Chat has no checkboxes and a chat card cannot change once sent, so the
  // party lives in a GM-only handout: a ☑/☐ link per player character, which
  // rewrites the handout in place, and the group roll buttons underneath.

  // The group card's column of Reveal buttons: one width, so they line up.
  const REVEAL_COLUMN_WIDTH = 70;
  /**
   * Returns the group roll mode chosen in the party handout.
   *
   * @returns {string} sr or ssr.
   */
  function partyMode() {
    const mode = getState().party.mode;
    return mode === MODE_SUPER || mode === MODE_SECRET ? mode : getConfig().defaultMode;
  }

  /**
   * Returns the ticked player characters.
   *
   * @returns {object[]} Roll20 characters.
   */
  function tickedCharacters() {
    return playerCharacters().filter((c) => isTicked$1(c.id));
  }

  /**
   * Ticks, unticks or toggles party members.
   *
   * @param {string} how toggle, all, none or page.
   * @param {string} [charId] Character for toggle.
   * @returns {void}
   */
  function changeParty(how, charId) {
    const pcs = playerCharacters();
    if (how === 'toggle' && charId) {
      setTicked(charId, !isTicked$1(charId));
    } else if (how === 'all' || how === 'none') {
      for (const c of pcs) {
        setTicked(c.id, how === 'all');
      }
    } else if (how === 'page') {
      const page = playerPageId();
      for (const c of pcs) {
        const token = tokenFor(c.id, page);
        setTicked(c.id, Boolean(token && token.get('_pageid') === page));
      }
    } else if (how === 'secret' || how === 'super') {
      getState().party.mode = how === 'super' ? MODE_SUPER : MODE_SECRET;
    }
  }

  /**
   * Returns the DC part of a group roll link, as the settings ask.
   *
   * @returns {string} Command text.
   */
  function dcQuery() {
    return getConfig().askDc === 'never' ? '' : ` --dc ?{${queryText(tr('prompts.dc'))}|}`;
  }

  /**
   * Builds the party handout.
   *
   * @returns {string} HTML.
   */
  function buildPartyHtml() {
    const lang = getConfig().language;
    const pcs = playerCharacters();
    const rows = pcs.length
      ? pcs
          .map((c) => {
            const on = isTicked$1(c.id);
            const box = on ? '☑' : '☐';
            const toggle = escapeHtml(`${COMMAND} party toggle ${c.id}`);
            return `<div style="margin:2px 0"><a href="${toggle}" style="text-decoration:none;color:${COLOR_TEXT};font-size:1.05em">${box} ${escapeHtml(c.get('name'))}</a></div>`;
          })
          .join('')
      : `<p style="${STYLE.p}">${escapeHtml(tr('party.none'))}</p>`;
    const mode = partyMode();
    const modeButtons = [
      handoutButton(
        `${mode === MODE_SECRET ? '● ' : ''}${tr('modes.sr')}`,
        `${COMMAND} party secret`,
        mode !== MODE_SECRET
      ),
      handoutButton(
        `${mode === MODE_SUPER ? '● ' : ''}${tr('modes.ssr')}`,
        `${COMMAND} party super`,
        mode !== MODE_SUPER
      ),
    ];
    const pack = partyPack();
    const groups = pack.groups
      .map((g) => {
        const buttons = g.rolls
          .filter((r) => !r.death)
          .map((r) =>
            handoutButton(
              rollName(g.id, r),
              `${COMMAND} group ${g.id} ${r.id}${r.dc || r.recovery ? '' : dcQuery()}`,
              true
            )
          );
        return `<div style="${STYLE.section}">${escapeHtml(groupName(g.id))}</div>${buildButtonGrid(buttons, 3, HANDOUT_BODY_PX)}`;
      })
      .join('');
    const tickButtons = [
      ['all', 'all'],
      ['none', 'none'],
      ['playersPage', 'page'],
    ].map(([key, how]) => handoutButton(tr('buttons.' + key), `${COMMAND} party ${how}`, true));
    const subtitle = `${SCRIPT_NAME} ${SCRIPT_VERSION}`;
    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(tr('party.title'), subtitle)}
    <p style="${STYLE.p}">${escapeHtml(tr('party.intro'))}</p>
    ${rows}
    <div style="margin:6px 0">${buildButtonGrid(tickButtons, 3, HANDOUT_BODY_PX)}</div>
    <div style="${STYLE.section}">${escapeHtml(tr('party.mode'))}</div>${buildButtonGrid(modeButtons, 2, HANDOUT_BODY_PX)}
    <p style="${STYLE.desc}">${escapeHtml(tr('party.packNote', { pack: packName(pack) }))}</p>
    ${groups}
  </div>`;
  }

  /**
   * Rebuilds the party handout.
   *
   * @returns {object|null} Handout.
   */
  function refreshParty() {
    return upsertHandout(HANDOUT_PARTY_NAME, buildPartyHtml());
  }

  /**
   * Makes a group roll for the ticked party (or given targets) and sends the
   * group card.
   *
   * @param {object} options Options.
   * @param {string} options.groupId Group name.
   * @param {string} options.rollId Roll name.
   * @param {number|null} options.dc DC.
   * @param {string} [options.mode] normal, adv or dis.
   * @param {number} [options.extra] Extra modifier.
   * @param {string} [options.secrecy] sr or ssr.
   * @param {object[]} [options.targets] Targets instead of the party.
   * @param {string} options.requestedBy GM's player ID.
   * @returns {Promise<object|null>} Group record, or null when nobody could roll.
   */
  async function groupRoll({ groupId, rollId, dc, mode, extra, secrecy, targets, requestedBy }) {
    const list = targets || tickedCharacters().map((c) => targetFromCharacter(c));
    const records = [];
    const skipped = [];
    let deathRefused = false;
    let label = '';
    const quiet = !getConfig().groupRoll20Cards;
    const group = keepGroup({ label: '', dc, secrecy: secrecy || partyMode(), rollIds: [] });
    for (const target of list) {
      const found = resolveRoll(target.charId, groupId, rollId);
      if (!found) {
        skipped.push(target.name);
        continue;
      }
      // Death saves only make sense for the dying: !eyesonly deathsaves.
      if (found.roll.death) {
        deathRefused = true;
        continue;
      }
      label = label || rollName(found.group.id, found.roll);
      const record = await makeRoll({
        target,
        pack: found.pack,
        groupId: found.group.id,
        roll: found.roll,
        dc,
        mode,
        extra,
        secrecy: group.secrecy,
        requestedBy,
        groupKey: group.id,
        quiet,
        source: 'group',
      });
      records.push(record);
      group.rollIds.push(record.id);
    }
    group.label = label || rollId;
    if (!records.length) {
      if (deathRefused) {
        whisperError(null, tr('errors.groupDeath'), `${COMMAND} deathsaves`);
        return false;
      }
      return null;
    }
    whisper(
      null,
      tr('titles.group', { roll: group.label }),
      buildGroupBody(group, records, skipped)
    );
    return group;
  }

  /**
   * Builds the group card: a row per character with total and outcome.
   *
   * @param {object} group Group record.
   * @param {object[]} records Roll records.
   * @param {string[]} [skipped] Names that had no such roll.
   * @returns {string} HTML.
   */
  function buildGroupBody(group, records, skipped = []) {
    const rows = records
      .map((r) => {
        const token = r.tokenId ? getObj('graphic', r.tokenId) : null;
        const img = token
          ? `<img src="${escapeHtml(String(token.get('imgsrc') || '').replace(/(max|med|original)\./, 'thumb.'))}" style="width:22px;height:22px;vertical-align:middle;margin-right:4px">`
          : '';
        const outcome = outcomeText(r);
        const reveal = buildSecondaryButton(tr('buttons.revealShort'), `${COMMAND} reveal ${r.id}`);
        return [
          `<tr style="border-bottom:1px solid ${COLOR_BORDER}">`,
          `<td style="padding:2px">${img}${escapeHtml(r.name)}</td>`,
          `<td style="padding:2px;text-align:center;font-weight:bold">${r.total ?? '—'}</td>`,
          `<td style="padding:2px;color:${r.colour || COLOR_MUTED}">${escapeHtml(outcome)}</td>`,
          `<td style="padding:0;width:${REVEAL_COLUMN_WIDTH}px;vertical-align:middle">${buildButtonGrid([reveal], 1, REVEAL_COLUMN_WIDTH)}</td>`,
          '</tr>',
        ].join('');
      })
      .join('');
    const revealEach = buildButton(
      tr('buttons.revealAllPlayers'),
      `${COMMAND} reveal group ${group.id}`
    );
    const revealAll = buildSecondaryButton(
      tr('buttons.revealAll'),
      `${COMMAND} reveal group ${group.id} all`
    );
    const passes = records.filter((r) => r.pass === true).length;
    const judged = records.some((r) => r.pass !== null);
    const lines = [
      group.dc === null || group.dc === undefined
        ? ''
        : `<div>${escapeHtml(tr('card.dcValue', { dc: group.dc }))}</div>`,
      `<table style="width:100%;border-collapse:collapse;font-size:0.92em">${rows}</table>`,
      judged
        ? `<div style="margin-top:3px">${escapeHtml(tr('group.passes', { passes, total: records.length }))}</div>`
        : '',
      skipped.length ? buildNote(tr('group.skipped', { names: skipped.join(', ') })) : '',
      `<div style="margin-top:4px">${buildButtonGrid([revealEach, revealAll])}</div>`,
    ];
    return lines.join('');
  }

  /**
   * Reveals every roll of a group.
   *
   * @param {string} groupId Group ID.
   * @param {boolean} toAll Reveal to everyone (one card) or to each roller.
   * @returns {number} Rolls revealed, or -1 when the group is gone.
   */
  function revealGroup(groupId, toAll) {
    const group = getGroup(groupId);
    if (!group) {
      return -1;
    }
    const records = group.rollIds.map((id) => getRoll(id)).filter(Boolean);
    if (toAll) {
      const body = records
        .map((r) => {
          const outcome = getConfig().showDcOnReveal ? outcomeText(r) : '';
          const outcomePart = outcome ? ' · ' + escapeHtml(outcome) : '';
          return `<div><strong>${escapeHtml(r.name)}</strong>: ${r.total ?? '—'}${outcomePart}</div>`;
        })
        .join('');
      const dc =
        getConfig().showDcOnReveal && group.dc !== null && group.dc !== undefined
          ? `<div>${escapeHtml(tr('card.dcValue', { dc: group.dc }))}</div>`
          : '';
      sendChat(
        SCRIPT_NAME,
        buildCard(tr('titles.groupRevealed', { roll: group.label }), `${dc}${body}`)
      );
      records.forEach((r) => {
        r.revealed = true;
      });
      return records.length;
    }
    // Each player gets their own character's roll; the GM gets one line, not a copy of every card.
    const shown = [];
    const nobody = [];
    for (const r of records) {
      (revealRoll(r, false, { gmCopy: false }).length ? shown : nobody).push(r.name);
    }
    whisper(null, tr('titles.groupRevealed', { roll: group.label }), [
      shown.length
        ? `<div>${escapeHtml(tr('group.revealedTo', { names: shown.join(', ') }))}</div>`
        : '',
      nobody.length ? buildNote(tr('group.revealedNobody', { names: nobody.join(', ') })) : '',
    ]);
    return records.length;
  }

  /**
   * Returns the pack used for group rolls (the first ticked character's).
   *
   * @returns {object} Pack.
   */
  function partyPack() {
    // A character with no sheet (a Mod's helper token, say) has the generic pack,
    // so the first ticked character with a system of its own decides.
    const packs = tickedCharacters().map((c) => packFor(c.id));
    return (
      packs.find((p) => p.id !== 'generic') ||
      packs[0] ||
      getPack(getConfig().pack === 'auto' ? 'generic' : getConfig().pack)
    );
  }

  // Does this game's client show Roll20's own secret roll cards?
  //
  // The sandbox cannot tell: Campaign().get('_release') says "jumpgate" in
  // games served the Legacy client too (23 Nov 2026). Two ways round it:
  // - Passive: a secret roll typed by a real player reaches the Mod only from a
  //   client that has secret rolls.
  // - The check: a macro holding `/sr 1d1[GMEyesOnly check]`, clicked from a
  //   button, runs in the clicker's own browser. A client with secret rolls
  //   sends it and the Mod sees it; the Legacy client says "Unrecognized
  //   command" and sends nothing, so the GM answers with the Legacy button.

  /**
   * Says whether a message is the client check's roll.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {boolean} True for the check.
   */
  function isCheckRoll(msg) {
    return Boolean(SECRET_TYPES[msg.type]) && toText(msg.origRoll).includes(CHECK_LABEL);
  }

  /**
   * Learns from a secret roll typed by a real person.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {'check'|'passive'|null} What it was.
   */
  function noteSecretMessage(msg) {
    if (!SECRET_TYPES[msg.type] || !msg.playerid || msg.playerid === API_PLAYER_ID) {
      return null;
    }
    if (isCheckRoll(msg)) {
      setSupport(SUPPORT_YES, 'check');
      whisper(null, tr('titles.check'), rich('check.works'));
      removeCheckMacro();
      return 'check';
    }
    if (setSupport(SUPPORT_YES, 'passive')) {
      whisper(null, tr('titles.check'), rich('check.learned'));
    }
    return 'passive';
  }

  /**
   * Starts the client check: makes the macro and whispers the GM its button.
   *
   * @param {string} playerId GM's player ID (the macro's owner).
   * @returns {void}
   */
  function startCheck(playerId) {
    const s = getState();
    const macro = findObjs({ _type: 'macro', name: CHECK_MACRO_NAME })[0];
    if (macro) {
      macro.set({ action: CHECK_ACTION, visibleto: '' });
    } else {
      createObj('macro', {
        _playerid: playerId,
        name: CHECK_MACRO_NAME,
        action: CHECK_ACTION,
        visibleto: '',
        istokenaction: false,
      });
      s.check.madeMacro = true;
    }
    // The macro link is used as it is: escaping it would break `!&#13;#`.
    const button$1 = button(tr('buttons.checkNow'), '', {
      primary: true,
      href: `!&#13;#${CHECK_MACRO_NAME}`,
    });
    const legacy = buildSecondaryButton(tr('buttons.legacy'), `${COMMAND} support no`);
    const works = buildSecondaryButton(tr('buttons.works'), `${COMMAND} support yes`);
    whisper(null, tr('titles.check'), [
      `<div>${rich('check.intro')}</div>`,
      buildButtonGrid([button$1]),
      `<div>${rich('check.legacyHint')}</div>`,
      buildButtonGrid([legacy, works]),
      buildNote(tr('check.status', { status: statusText() })),
    ]);
  }

  /**
   * Deletes the check macro if GMEyesOnly made it.
   *
   * @returns {void}
   */
  function removeCheckMacro() {
    const s = getState();
    if (!s.check.madeMacro) {
      return;
    }
    for (const macro of findObjs({ _type: 'macro', name: CHECK_MACRO_NAME })) {
      macro.remove();
    }
    s.check.madeMacro = false;
  }

  /**
   * Records the GM's own answer.
   *
   * @param {string} status yes, no or unknown.
   * @returns {boolean} True when the status was known.
   */
  function setSupportByGm(status) {
    if (![SUPPORT_YES, SUPPORT_NO, SUPPORT_UNKNOWN].includes(status)) {
      return false;
    }
    setSupport(status, 'gm');
    if (status !== SUPPORT_UNKNOWN) {
      removeCheckMacro();
    }
    return true;
  }

  /**
   * Describes the support status in words.
   *
   * @returns {string} Text.
   */
  function statusText() {
    const { status, at } = getSupport();
    const word = tr(`support.${status}`);
    if (!at || status === SUPPORT_UNKNOWN) {
      return word;
    }
    return tr('support.since', { status: word, date: new Date(at).toISOString().slice(0, 10) });
  }

  /**
   * Builds the support line for the settings menu.
   *
   * @returns {string} HTML.
   */
  function supportLine() {
    const check = buildButton(tr('buttons.check'), `${COMMAND} check`);
    return `${rich('check.status', { status: statusText() })}${buildButtonGrid([check])}`;
  }

  // Chat menus: the step-by-step roll menu (who → what kind → which →
  // options → roll), the GM's main menu and the settings menu.
  //
  // Targets travel in each button's command (`--ids`, `--char`, `--group`),
  // so a later click does not depend on what is selected by then.

  /**
   * A target spec: how a menu names who the roll is for.
   *
   * @typedef {{kind: 'ids'|'char'|'group', ids: string[]}} Spec
   */

  /**
   * Turns a spec into command text.
   *
   * @param {Spec} spec Spec.
   * @returns {string} Command flags.
   */
  function specFlags(spec) {
    if (spec.kind === 'group') {
      return '--group';
    }
    if (spec.kind === 'char') {
      return `--char ${spec.ids[0]}`;
    }
    return `--ids ${spec.ids.join(',')}`;
  }

  /**
   * Returns the character to take the pack from.
   *
   * @param {Spec} spec Spec.
   * @returns {string} Character ID.
   */
  function specCharId(spec) {
    if (spec.kind === 'char') {
      return spec.ids[0];
    }
    if (spec.kind === 'ids') {
      const id = spec.ids[0];
      const token = getObj('graphic', id);
      return token ? String(token.get('represents') || '') : id;
    }
    return '';
  }

  /**
   * Returns the pack a spec rolls with.
   *
   * @param {Spec} spec Spec.
   * @returns {object} Pack.
   */
  function specPack(spec) {
    return spec.kind === 'group' ? partyPack() : packFor(specCharId(spec));
  }

  /**
   * Says whether a roll should ask for a DC.
   *
   * @param {object} roll Pack roll.
   * @param {Spec} spec Spec.
   * @param {boolean} gm Whether the menu is the GM's.
   * @returns {boolean} True when the button asks.
   */
  function asksDc(roll, spec, gm) {
    if (roll.dc || roll.recovery) {
      return false;
    }
    // A target the roll cannot do without (a generic "under target" roll) is
    // asked of anyone; a DC is the GM's to set, never the player's.
    if ((roll.ask || []).includes('dc')) {
      return true;
    }
    if (!gm) {
      return false;
    }
    const ask = getConfig().askDc;
    return ask === 'always' || (ask === 'group' && spec.kind === 'group');
  }

  /**
   * Builds the final roll command for a menu button.
   *
   * @param {string} groupId Group ID.
   * @param {object} roll Pack roll.
   * @param {Spec} spec Spec.
   * @param {object} [options] Options.
   * @param {string} [options.mode] adv or dis.
   * @param {string} [options.secrecy] sr or ssr.
   * @param {boolean} [options.askMod] Ask for an extra modifier.
   * @param {boolean} [options.gm] Whether the menu is the GM's (only the GM is asked for a DC).
   * @returns {string} Command.
   */
  function rollCommand(groupId, roll, spec, { mode, secrecy, askMod, gm = true } = {}) {
    const verb = spec.kind === 'group' ? 'group' : 'roll';
    const parts = [COMMAND, verb, groupId, roll.id];
    if (spec.kind !== 'group') {
      parts.push(specFlags(spec));
    }
    if (mode === 'adv' || mode === 'dis') {
      parts.push(`--${mode}`);
    }
    if (secrecy) {
      parts.push(`--${secrecy}`);
    }
    if (asksDc(roll, spec, gm)) {
      const def = roll.dcDefault ?? '';
      parts.push(`--dc ?{${queryText(tr('prompts.dc'))}|${def}}`);
    }
    if (askMod || (roll.ask || []).includes('mod')) {
      parts.push(`--mod ?{${queryText(tr('prompts.modifier'))}|0}`);
    }
    return parts.join(' ');
  }

  /**
   * Says which secrecy choices a player has.
   *
   * @param {string} playerId Player ID.
   * @returns {string[]} sr and/or ssr.
   */
  function secrecyChoices(playerId) {
    if (playerIsGM(playerId) || getConfig().playerSuperSecret) {
      return getConfig().defaultMode === MODE_SUPER
        ? [MODE_SUPER, MODE_SECRET]
        : [MODE_SECRET, MODE_SUPER];
    }
    return [MODE_SECRET];
  }

  /**
   * Sends the GM's main menu, or a player's.
   *
   * @param {string} playerId Who asked.
   * @returns {void}
   */
  function sendMainMenu(playerId) {
    if (!playerIsGM(playerId)) {
      sendPlayerMenu(playerId);
      return;
    }
    const support = getSupport().status;
    whisper(null, tr('titles.menu'), [
      buildSectionLabel(tr('menu.rolls')),
      buildButtonGrid([
        buildButton(tr('buttons.rollSelected'), `${COMMAND} kinds --selected`),
        buildButton(tr('buttons.groupRoll'), `${COMMAND} kinds --group`),
        buildSecondaryButton(tr('buttons.party'), `${COMMAND} party`),
        buildSecondaryButton(tr('buttons.deathSaves'), `${COMMAND} deathsaves`),
        buildSecondaryButton(
          tr('buttons.dice'),
          `${COMMAND} dice ?{${queryText(tr('prompts.dice'))}|1d20} --${getConfig().defaultMode}`
        ),
        buildSecondaryButton(tr('buttons.trays'), `${COMMAND} tray`),
      ]),
      buildSectionLabel(tr('menu.tools')),
      buildButtonGrid([
        buildSecondaryButton(tr('buttons.log'), `${COMMAND} log`),
        buildSecondaryButton(tr('buttons.triggers'), `${COMMAND} trigger list`),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
      ]),
      support === SUPPORT_YES ? '' : `<div style="margin-top:4px">${supportLine()}</div>`,
    ]);
  }

  /**
   * Sends a player the characters they can roll for.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function sendPlayerMenu(playerId) {
    const chars = controlledCharacters(playerId);
    const buttons = chars.map((c) => buildButton(c.get('name'), `${COMMAND} kinds --char ${c.id}`));
    whisper(playerId, tr('titles.menu'), [
      `<div>${escapeHtml(tr(chars.length ? 'menu.pickCharacter' : 'menu.noCharacters'))}</div>`,
      buildButtonGrid(buttons),
      buildButtonGrid([
        buildSecondaryButton(tr('buttons.rollSelected'), `${COMMAND} kinds --selected`),
        buildSecondaryButton(
          tr('buttons.dice'),
          `${COMMAND} dice ?{${queryText(tr('prompts.dice'))}|1d20} --sr`
        ),
      ]),
    ]);
  }

  /**
   * Sends step 2: what kind of roll.
   *
   * @param {string} playerId Who asked.
   * @param {Spec} spec Who for.
   * @param {string} who Names, for the heading.
   * @returns {void}
   */
  function sendKinds(playerId, spec, who) {
    const pack = specPack(spec);
    const buttons = pack.groups.map((g) =>
      buildButton(groupName(g.id), `${COMMAND} pick ${g.id} ${specFlags(spec)}`)
    );
    whisper(playerIsGM(playerId) ? null : playerId, tr('titles.kinds'), [
      `<div>${rich('menu.rollingFor', { who })}</div>`,
      buildButtonGrid(buttons),
      buildNote(tr('menu.pack', { pack: packName(pack) })),
    ]);
  }

  /**
   * Sends step 3: which roll.
   *
   * @param {string} playerId Who asked.
   * @param {Spec} spec Who for.
   * @param {string} groupId Group ID.
   * @param {string} who Names, for the heading.
   * @returns {boolean} False when the pack has no such group.
   */
  function sendPick(playerId, spec, groupId, who) {
    const pack = specPack(spec);
    if (!pack.groups.some((g) => g.id === groupId)) {
      return false;
    }
    const rolls = groupRolls(pack, groupId, specCharId(spec)).filter(
      (r) => spec.kind !== 'group' || !r.death
    );
    const quick = !getConfig().askOptions;
    const buttons = rolls.map((r) =>
      buildButton(
        rollName(groupId, r),
        quick
          ? rollCommand(groupId, r, spec, {
              secrecy: secrecyChoices(playerId)[0],
              gm: playerIsGM(playerId),
            })
          : `${COMMAND} opts ${groupId} ${r.id} ${specFlags(spec)}`
      )
    );
    whisper(playerIsGM(playerId) ? null : playerId, groupName(groupId), [
      `<div>${rich('menu.rollingFor', { who })}</div>`,
      buildButtonGrid(buttons),
      buildButtonGrid([
        buildSecondaryButton(tr('buttons.back'), `${COMMAND} kinds ${specFlags(spec)}`),
      ]),
    ]);
    return true;
  }

  /**
   * Sends step 4: options (advantage, extra modifier, secret or super-secret).
   *
   * @param {string} playerId Who asked.
   * @param {Spec} spec Who for.
   * @param {string} groupId Group ID.
   * @param {object} roll Pack roll.
   * @param {string} who Names.
   * @returns {void}
   */
  function sendOptions(playerId, spec, groupId, roll, who) {
    const pack = specPack(spec);
    const modes = pack.modes && roll.dice === 'd20' ? ['normal', 'adv', 'dis'] : ['normal'];
    const lines = [`<div>${rich('menu.optionsFor', { who, roll: rollName(groupId, roll) })}</div>`];
    for (const secrecy of secrecyChoices(playerId)) {
      lines.push(buildSectionLabel(tr(`modes.${secrecy}`)));
      const buttons = modes.map((mode) =>
        (mode === 'normal' ? buildButton : buildSecondaryButton)(
          tr(`rollModes.${mode}`),
          rollCommand(groupId, roll, spec, { mode, secrecy, gm: playerIsGM(playerId) })
        )
      );
      if (!roll.passive) {
        buttons.push(
          buildSecondaryButton(
            tr('buttons.extraMod'),
            rollCommand(groupId, roll, spec, { secrecy, askMod: true, gm: playerIsGM(playerId) })
          )
        );
      }
      lines.push(buildButtonGrid(buttons, Math.min(buttons.length, 2)));
    }
    lines.push(
      buildButtonGrid([
        buildSecondaryButton(tr('buttons.back'), `${COMMAND} pick ${groupId} ${specFlags(spec)}`),
      ])
    );
    whisper(playerIsGM(playerId) ? null : playerId, rollName(groupId, roll), lines);
  }

  /**
   * Sends the settings menu.
   *
   * @returns {void}
   */
  function sendSettingsMenu() {
    const config = getConfig();
    const rows = SETTINGS.map(([key, kind]) => {
      const value = config[key];
      const label = tr(`settings.${key}.label`);
      // A Roll20 query asking for the new value: ?{Label|choices}.
      const ask = (choices) => `${COMMAND} set ${key} ?{${queryText(label)}|${choices}}`;
      let control;
      if (kind === 'boolean') {
        control = buildSecondaryButton(
          tr(value ? 'values.on' : 'values.off'),
          `${COMMAND} set ${key} ${value ? 'off' : 'on'}`
        );
      } else if (kind === 'number') {
        control = buildSecondaryButton(String(value), ask(value));
      } else if (kind === 'locale') {
        const options = LOCALE_DEFINITIONS.map(
          (l) => `${queryText(l.nativeName || l.name)},${l.code}`
        ).join('|');
        control = buildSecondaryButton(value, ask(options));
      } else {
        const optionLabel = (o) => tr(`settings.${key}.options.${o}`);
        const options = kind.map((o) => `${queryText(optionLabel(o))},${o}`).join('|');
        control = buildSecondaryButton(optionLabel(value), ask(options));
      }
      return { label, buttons: [control] };
    });
    whisper(null, tr('titles.settings'), [
      buildButtonRows(rows),
      `<div style="margin-top:4px">${supportLine()}</div>`,
    ]);
  }

  // Dice tray handouts (plan §3.6), laid out like Roll20's Dice Roller: a row
  // per die, a column per number of dice. Roll20's roller has no Super-Secret
  // tab, so the GM's Super-Secret tray is the main one; the players' Secret tray
  // is only shared when the GM allows it.
  //
  // Handout links run as whoever clicks them, so the Mod knows who rolled.

  /**
   * Builds one tray.
   *
   * @param {string} mode sr or ssr.
   * @returns {string} HTML.
   */
  function buildTrayHtml(mode) {
    const lang = getConfig().language;
    const flag = `--${mode}`;
    const th = headingStyle(lang);
    const cell = (label, expr) => {
      const command = escapeHtml(`${COMMAND} dice ${expr} ${flag}`);
      return `<td style="${STYLE.tdCenter}"><a href="${command}" style="${STYLE.cell}">${escapeHtml(label)}</a></td>`;
    };
    const countHeads = TRAY_COUNTS.map(
      (n) => `<th style="${STYLE.th};text-align:center">${n}</th>`
    ).join('');
    const head = `<tr><th style="${STYLE.th}"></th>${countHeads}</tr>`;
    const rows = TRAY_DICE.map((sides) => {
      const cells = TRAY_COUNTS.map((n) => cell(n + 'd' + sides, n + 'd' + sides)).join('');
      return `<tr><th style="${th}">D${sides}</th>${cells}</tr>`;
    }).join('');
    const mod = queryText(tr('prompts.modifier'));
    const modifierCell = cell(tr('tray.modifier'), '1d20+?{' + mod + '|0}');
    const extra = `<tr><th style="${th}">D20</th>${cell(tr('tray.advantage'), '2d20kh1')}${cell(tr('tray.disadvantage'), '2d20kl1')}${modifierCell}<td style="${STYLE.tdCenter}" colspan="3"></td></tr>`;
    const custom = handoutButton(
      tr('tray.custom'),
      `${COMMAND} dice ?{${queryText(tr('prompts.dice'))}|1d20} ${flag}`,
      true
    );
    const selected = ['save', 'ability', 'skill', 'other'].map((g) =>
      handoutButton(tr(`groups.${g}`), `${COMMAND} pick ${g} --selected`, true)
    );
    const title = tr(mode === MODE_SUPER ? 'tray.superTitle' : 'tray.title');
    const intro = tr(mode === MODE_SUPER ? 'tray.superIntro' : 'tray.intro');
    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(title, `${SCRIPT_NAME} ${SCRIPT_VERSION}`)}
    <p style="${STYLE.p}">${escapeHtml(intro)}</p>
    <table style="${STYLE.table};table-layout:fixed">${head}${rows}${extra}</table>
    ${buildButtonGrid([custom], 1, HANDOUT_BODY_PX)}
    <div style="${STYLE.section}">${escapeHtml(tr('tray.forSelected'))}</div>
    ${buildButtonGrid(selected, 4, HANDOUT_BODY_PX)}
  </div>`;
  }

  /**
   * Builds or rebuilds both trays. The Secret tray is in players' journals only
   * when the GM allows it.
   *
   * @returns {{superTray: object|null, tray: object|null}} The handouts.
   */
  function buildTrays() {
    const superTray = upsertHandout(HANDOUT_SUPER_TRAY_NAME, buildTrayHtml(MODE_SUPER));
    const tray = upsertHandout(HANDOUT_TRAY_NAME, buildTrayHtml(MODE_SECRET), {
      players: getConfig().playerTray,
    });
    return { superTray, tray };
  }

  /**
   * Updates who sees the Secret tray after the setting changes.
   *
   * @returns {void}
   */
  function refreshTrayAccess() {
    if (findObjs({ _type: 'handout', name: HANDOUT_TRAY_NAME }).length) {
      buildTrays();
    }
  }

  // Triggers (plan §3.4): a token the GM marks, usually hidden on the GM layer,
  // that rolls super-secretly for a character whose token stops inside it.
  //
  // once: "each" — each character rolls once; "first" — the first character in
  // rolls, then the trigger is spent; "always" — every time a token enters.
  // Moves made by other Mods raise no events, so TokenMod's observer is used too.

  /**
   * Marks tokens as triggers.
   *
   * @param {object[]} tokens Roll20 graphics.
   * @param {object} options Trigger options.
   * @returns {number} How many were set.
   */
  function setTriggers(tokens, options) {
    const triggers = getTriggers();
    const once = TRIGGER_ONCE_OPTIONS.includes(options.once)
      ? options.once
      : getConfig().triggerOnce;
    for (const token of tokens) {
      triggers[token.id] = {
        pageId: token.get('_pageid'),
        groupId: options.groupId,
        rollId: options.rollId,
        dc: options.dc ?? null,
        once,
        radius: options.radius ?? null,
        who: options.who === 'all' ? 'all' : 'pcs',
        secrecy: options.secrecy === MODE_SECRET ? MODE_SECRET : MODE_SUPER,
        fired: [],
        inside: [],
        spent: false,
      };
    }
    return tokens.length;
  }

  /**
   * Removes triggers.
   *
   * @param {string[]} ids Trigger token IDs.
   * @returns {number} How many were removed.
   */
  function clearTriggers(ids) {
    const triggers = getTriggers();
    let n = 0;
    for (const id of ids) {
      if (triggers[id]) {
        delete triggers[id];
        n += 1;
      }
    }
    return n;
  }

  /**
   * Makes triggers ready to fire again.
   *
   * @param {string[]} [ids] Trigger token IDs; all when empty.
   * @returns {number} How many were reset.
   */
  function resetTriggers(ids) {
    const triggers = getTriggers();
    const list = ids?.length ? ids : Object.keys(triggers);
    let n = 0;
    for (const id of list) {
      if (triggers[id]) {
        Object.assign(triggers[id], { fired: [], inside: [], spent: false });
        n += 1;
      }
    }
    return n;
  }

  /**
   * Says whether a token's centre is inside a trigger's area.
   *
   * @param {object} token Moving token.
   * @param {object} trigger Trigger token.
   * @param {number|null} radius Radius in grid squares, or null for the token's own area.
   * @returns {boolean} True when inside.
   */
  function isInside(token, trigger, radius) {
    const x = Number(token.get('left'));
    const y = Number(token.get('top'));
    const tx = Number(trigger.get('left'));
    const ty = Number(trigger.get('top'));
    if (radius !== null && radius !== undefined) {
      const page = getObj('page', trigger.get('_pageid'));
      const unit = 70 * (toNumber(page?.get('snapping_increment')) || 1);
      return Math.hypot(x - tx, y - ty) <= radius * unit + 0.5;
    }
    const w = Number(trigger.get('width')) / 2;
    const h = Number(trigger.get('height')) / 2;
    return Math.abs(x - tx) <= w && Math.abs(y - ty) <= h;
  }

  /**
   * Notes whether a token is inside a trigger, and says whether it has just
   * come in and should set the trigger off.
   *
   * @param {object} trig Trigger record (its inside list is updated).
   * @param {object} area Trigger token.
   * @param {object} token Token that moved.
   * @returns {boolean} True when the trigger should fire for this token.
   */
  function entersAndCounts(trig, area, token) {
    const inside = isInside(token, area, trig.radius);
    const was = trig.inside.includes(token.id);
    trig.inside = inside
      ? [...new Set([...trig.inside, token.id])]
      : trig.inside.filter((t) => t !== token.id);
    if (!inside || was || trig.spent) {
      return false;
    }
    const character = getObj('character', token.get('represents'));
    if (!character || (trig.who === 'pcs' && !isPlayerCharacter(character))) {
      return false;
    }
    return !(trig.once === 'each' && trig.fired.includes(character.id));
  }

  /**
   * Checks a moved token against every trigger on its page.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} [prev] Previous attributes.
   * @returns {Promise<number>} How many triggers fired.
   */
  async function handleMove(token, prev) {
    if (!isToken(token) || !token.get('represents')) {
      return 0;
    }
    if (prev && prev.left === token.get('left') && prev.top === token.get('top')) {
      return 0;
    }
    const triggers = getTriggers();
    let fired = 0;
    for (const [id, trig] of Object.entries(triggers)) {
      if (id === token.id || trig.pageId !== token.get('_pageid')) {
        continue;
      }
      const area = getObj('graphic', id);
      if (!area) {
        delete triggers[id];
        continue;
      }
      if (entersAndCounts(trig, area, token)) {
        await fire(trig, area, token);
        fired += 1;
      }
    }
    return fired;
  }

  /**
   * Fires a trigger for a token.
   *
   * @param {object} trig Trigger record.
   * @param {object} area Trigger token.
   * @param {object} token Token that entered.
   * @returns {Promise<void>}
   */
  async function fire(trig, area, token) {
    const target = targetFromToken(token);
    trig.fired.push(target.charId);
    if (trig.once === 'first') {
      trig.spent = true;
    }
    const found = resolveRoll(target.charId, trig.groupId, trig.rollId);
    if (!found) {
      whisper(
        null,
        tr('titles.trigger'),
        rich('trigger.noRoll', { name: target.name, roll: trig.rollId })
      );
      return;
    }
    const record = await makeRoll({
      target,
      pack: found.pack,
      groupId: found.group.id,
      roll: found.roll,
      dc: trig.dc,
      secrecy: trig.secrecy,
      requestedBy: 'API',
      source: 'trigger',
    });
    const areaName = tokenName(area) || tr('trigger.unnamed');
    sendGmCard(record, `<div>${rich('trigger.fired', { area: areaName })}</div>`, true);
    scheduleLog();
  }

  /**
   * Builds the trigger list for the GM.
   *
   * @returns {string} HTML.
   */
  function buildTriggerList() {
    const triggers = getTriggers();
    const ids = Object.keys(triggers);
    if (!ids.length) {
      return `<div>${escapeHtml(tr('trigger.none'))}</div>${buildNote(tr('trigger.howTo'))}`;
    }
    return ids.map((id) => buildTriggerEntry(id, triggers[id])).join('');
  }

  /**
   * Builds one trigger's entry in the trigger list.
   *
   * @param {string} id Trigger token ID.
   * @param {object} trig Trigger record.
   * @returns {string} HTML.
   */
  function buildTriggerEntry(id, trig) {
    const area = getObj('graphic', id);
    const page = area ? getObj('page', area.get('_pageid')) : null;
    const name = (area && tokenName(area)) || tr('trigger.unnamed');
    const details = [
      trig.groupId + ' ' + trig.rollId,
      trig.dc === null ? '' : tr('card.dcValue', { dc: trig.dc }),
      tr('modes.' + trig.secrecy),
      trig.spent ? tr('trigger.spent') : tr('trigger.once_' + trig.once),
      tr('trigger.firedCount', { count: trig.fired.length }),
    ]
      .filter(Boolean)
      .map((part) => escapeHtml(part))
      .join(' · ');
    const reset = buildSecondaryButton(tr('buttons.reset'), `${COMMAND} trigger reset --ids ${id}`);
    const remove = buildSecondaryButton(
      tr('buttons.remove'),
      `${COMMAND} trigger clear --ids ${id}`
    );
    return [
      `<div style="margin:4px 0"><strong>${escapeHtml(name)}</strong> · ${escapeHtml(page ? page.get('name') : '?')}</div>`,
      `<div style="font-size:0.9em">${details}</div>`,
      buildButtonGrid([reset, remove]),
    ].join('');
  }

  // The !eyesonly command.

  const VALUE_FLAGS = new Set(['dc', 'mod', 'ids', 'char', 'once', 'radius', 'who']);

  /**
   * Splits command words into positional words and --flags.
   *
   * @param {string[]} words Words after the command.
   * @returns {{args: string[], flags: object}} Parsed words.
   */
  function parseWords(words) {
    const args = [];
    const flags = {};
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      if (w.startsWith('--')) {
        const name = w.slice(2).toLowerCase();
        if (VALUE_FLAGS.has(name)) {
          flags[name] = words[i + 1] ?? '';
          i += 1;
        } else {
          flags[name] = true;
        }
      } else {
        args.push(w);
      }
    }
    return { args, flags };
  }

  /**
   * Returns the secrecy a command's flags ask for: --ssr, --sr, or the fallback.
   *
   * @param {object} flags Flags.
   * @param {string} fallback sr or ssr when neither flag is given.
   * @returns {string} sr or ssr.
   */
  function flagSecrecy(flags, fallback) {
    if (flags.ssr) {
      return MODE_SUPER;
    }
    return flags.sr ? MODE_SECRET : fallback;
  }

  /**
   * Works out the secrecy asked for: --sr, --ssr, or the default, limited to
   * what the player may use.
   *
   * @param {object} flags Flags.
   * @param {string} playerId Player ID.
   * @returns {string} sr or ssr.
   */
  function secrecyFrom(flags, playerId) {
    const allowed =
      playerId === API_PLAYER_ID ? [MODE_SECRET, MODE_SUPER] : secrecyChoices(playerId);
    const want = flagSecrecy(flags, getConfig().defaultMode);
    return allowed.includes(want) ? want : allowed[0];
  }

  /**
   * Works out the roll mode from --adv and --dis.
   *
   * @param {object} flags Flags.
   * @returns {string} normal, adv or dis.
   */
  function modeFrom(flags) {
    if (flags.adv && !flags.dis) {
      return 'adv';
    }
    if (flags.dis && !flags.adv) {
      return 'dis';
    }
    return 'normal';
  }

  /**
   * Turns flags into roll targets: --ids, --char, or the selected tokens.
   *
   * @param {object} flags Flags.
   * @param {object} msg Chat message.
   * @returns {object[]} Targets.
   */
  function targetsFrom(flags, msg) {
    if (flags.ids) {
      return targetsFromIds(splitList(flags.ids));
    }
    if (flags.char) {
      const character = getObj('character', flags.char);
      return character ? [targetFromCharacter(character)] : [];
    }
    return selectedTargets(msg);
  }

  /**
   * Names a list of targets.
   *
   * @param {object[]} targets Targets.
   * @returns {string} Names.
   */
  function names(targets) {
    return targets.map((t) => t.name).join(', ');
  }

  /**
   * Turns targets into a menu spec.
   *
   * @param {object[]} targets Targets.
   * @returns {object} Spec.
   */
  function specFor(targets) {
    return { kind: 'ids', ids: targets.map((t) => t.tokenId || t.charId) };
  }

  /**
   * Works out who a menu step is for, or tells the player how to choose.
   *
   * @param {object} flags Flags.
   * @param {object} msg Chat message.
   * @returns {{spec: object, who: string}|null} Spec and names, or null.
   */
  function menuTarget(flags, msg) {
    const pid = msg.playerid;
    if (flags.group) {
      if (!playerIsGM(pid)) {
        return null;
      }
      return { spec: { kind: 'group', ids: [] }, who: tr('menu.theParty') };
    }
    let targets = targetsFrom(flags, msg).filter(
      (t) => t.character && canRollFor(t.character, pid)
    );
    if (!targets.length && !playerIsGM(pid) && !flags.ids && !flags.char) {
      const mine = controlledCharacters(pid);
      if (mine.length === 1) {
        targets = [targetFromCharacter(mine[0])];
      }
    }
    if (!targets.length) {
      askWho(msg);
      return null;
    }
    return { spec: specFor(targets), who: names(targets) };
  }

  /**
   * Tells a player (or the GM) that nobody was chosen. A player with several
   * characters gets a button for each, which runs the same command for it.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function askWho(msg) {
    const pid = msg.playerid;
    const mine = playerIsGM(pid) ? [] : controlledCharacters(pid);
    if (mine.length > 1) {
      const base = toText(msg.content).replaceAll(/\s--(selected|ids \S+|char \S+)/g, '');
      whisper(pid, tr('titles.menu'), [
        `<div>${escapeHtml(tr('menu.pickCharacter'))}</div>`,
        buildButtonGrid(mine.map((c) => buildButton(c.get('name'), `${base} --char ${c.id}`))),
      ]);
      return;
    }
    whisperError(playerIsGM(pid) ? null : pid, tr('errors.noTarget'), tr('errors.noTargetHint'));
  }

  /**
   * Makes rolls for targets and sends the cards. Several targets make a group
   * roll with one group card.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Group and roll.
   * @param {object} flags Flags.
   * @returns {Promise<void>}
   */
  async function doRoll(msg, args, flags) {
    const pid = msg.playerid;
    const [groupArg, rollArg] = args;
    const reply = playerIsGM(pid) || pid === API_PLAYER_ID ? null : pid;
    if (!groupArg || !rollArg) {
      whisperError(reply, tr('errors.rollUsage'), `${COMMAND} roll save dex --dc 15`);
      return;
    }
    let targets = targetsFrom(flags, msg);
    if (!targets.length && !playerIsGM(pid)) {
      const mine = controlledCharacters(pid);
      if (mine.length === 1) {
        targets = [targetFromCharacter(mine[0])];
      }
    }
    const allowed = targets.filter((t) => t.character && canRollFor(t.character, pid));
    if (!allowed.length) {
      if (targets.length || pid === API_PLAYER_ID) {
        whisperError(reply, tr('errors.noTarget'), tr('errors.noTargetHint'));
      } else {
        askWho(msg);
      }
      return;
    }
    const dc = cleanDc(flags.dc);
    const extra = toNumber(flags.mod) ?? 0;
    const secrecy = secrecyFrom(flags, pid);
    const mode = modeFrom(flags);
    if (allowed.length > 1) {
      const group = await groupRoll({
        groupId: groupArg,
        rollId: rollArg,
        dc,
        mode,
        extra,
        secrecy,
        targets: allowed,
        requestedBy: pid,
      });
      if (group === null) {
        whisperError(reply, tr('errors.unknownRoll', { roll: `${groupArg} ${rollArg}` }));
      }
      scheduleLog();
      return;
    }
    const target = allowed[0];
    const found = resolveRoll(target.charId, groupArg, rollArg);
    if (!found) {
      whisperError(
        reply,
        tr('errors.unknownRoll', { roll: `${groupArg} ${rollArg}` }),
        tr('errors.unknownRollHint')
      );
      return;
    }
    const record = await makeRoll({
      target,
      pack: found.pack,
      groupId: found.group.id,
      roll: found.roll,
      dc,
      mode,
      extra,
      secrecy,
      requestedBy: pid,
      source: 'menu',
    });
    const extraHtml = record.death ? settleDeathSave(record) : '';
    sendGmCard(record, extraHtml);
    confirmToPlayer(record);
    scheduleLog();
  }

  /**
   * Rolls a plain dice expression secretly.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Expression words.
   * @param {object} flags Flags.
   * @returns {Promise<void>}
   */
  async function doDice(msg, args, flags) {
    const pid = msg.playerid;
    const reply = playerIsGM(pid) ? null : pid;
    const expr = cleanDiceExpression(args.join(''));
    if (!expr) {
      whisperError(reply, tr('errors.badDice', { dice: args.join(' ') }), tr('errors.badDiceHint'));
      return;
    }
    const record = await makeDiceRoll({
      expr,
      secrecy: secrecyFrom(flags, pid),
      requestedBy: pid,
      dc: cleanDc(flags.dc),
    });
    sendGmCard(record);
    confirmToPlayer(record);
    scheduleLog();
  }

  /**
   * Re-rolls a kept roll with the same choices.
   *
   * @param {object} record Roll record.
   * @returns {Promise<void>}
   */
  async function doReroll(record) {
    const targets = targetsFromIds([record.tokenId || record.charId].filter(Boolean));
    const target = targets[0];
    const found = target ? resolveRoll(target.charId, record.groupId, record.rollId) : null;
    if (!found) {
      whisperError(null, tr('errors.cannotReroll'));
      return;
    }
    const again = await makeRoll({
      target,
      pack: found.pack,
      groupId: found.group.id,
      roll: found.roll,
      dc: record.dc,
      mode: record.mode,
      extra: record.extra,
      secrecy: record.secrecy,
      requestedBy: record.requestedBy,
      source: 'reroll',
    });
    sendGmCard(again, record.death ? settleDeathSave(again) : '', true);
    scheduleLog();
  }

  /**
   * Rolls death saves (or PF2 recovery checks) for the dying.
   *
   * @param {object} msg Chat message.
   * @param {object} flags Flags.
   * @returns {Promise<void>}
   */
  async function doDeathSaves(msg, flags) {
    let targets = flags.ids ? targetsFromIds(splitList(flags.ids)) : selectedTargets(msg);
    if (!targets.length) {
      targets = dyingTokens()
        .map((t) => targetsFromIds([t.id])[0])
        .filter(Boolean);
    }
    if (!targets.length) {
      whisper(null, tr('titles.deathSave'), `<div>${rich('death.nobody')}</div>`);
      return;
    }
    for (const target of targets) {
      const pack = packFor(target.charId);
      const roll = findRoll(
        pack,
        'other',
        pack.id === 'pf2e' ? 'recovery' : 'death',
        target.charId
      );
      if (!roll) {
        whisperError(null, tr('errors.noDeathSave', { name: target.name }));
        continue;
      }
      const record = await makeRoll({
        target,
        pack,
        groupId: 'other',
        roll,
        secrecy: secrecyFrom(flags, msg.playerid),
        requestedBy: msg.playerid,
        source: 'deathsaves',
      });
      sendGmCard(record, settleDeathSave(record));
    }
    scheduleLog();
  }

  /**
   * Handles trigger commands.
   *
   * @param {object} msg Chat message.
   * @param {string[]} args Words after "trigger".
   * @param {object} flags Flags.
   * @returns {void}
   */
  function doTrigger(msg, args, flags) {
    const [sub, groupArg, rollArg] = args;
    const ids = flags.ids ? splitList(flags.ids) : (msg.selected || []).map((s) => s._id);
    if (sub === 'set') {
      const tokens = ids.map((id) => getObj('graphic', id)).filter(isToken);
      if (!tokens.length || !groupArg || !rollArg) {
        whisperError(
          null,
          tr('errors.triggerUsage'),
          `${COMMAND} trigger set save dex --dc 13 --once each`
        );
        return;
      }
      const n = setTriggers(tokens, {
        groupId: groupArg,
        rollId: rollArg,
        dc: cleanDc(flags.dc),
        once: toText(flags.once).toLowerCase(),
        radius: toNumber(flags.radius),
        who: toText(flags.who).toLowerCase(),
        secrecy: flags.sr ? MODE_SECRET : MODE_SUPER,
      });
      whisper(
        null,
        tr('titles.trigger'),
        `<div>${rich('trigger.set', { count: n })}</div>${buildTriggerList()}`
      );
      return;
    }
    if (sub === 'clear') {
      const n = clearTriggers(ids);
      whisper(
        null,
        tr('titles.trigger'),
        `<div>${rich('trigger.cleared', { count: n })}</div>${buildTriggerList()}`
      );
      return;
    }
    if (sub === 'reset') {
      const n = resetTriggers(flags.ids || msg.selected?.length ? ids : []);
      whisper(
        null,
        tr('titles.trigger'),
        `<div>${rich('trigger.reset', { count: n })}</div>${buildTriggerList()}`
      );
      return;
    }
    whisper(null, tr('titles.triggers'), buildTriggerList());
  }

  /**
   * Handles `set`.
   *
   * @param {string[]} args Setting and value.
   * @returns {void}
   */
  function doSet(args) {
    const [key, ...rest] = args;
    if (!key) {
      sendSettingsMenu();
      return;
    }
    if (key === 'reset') {
      resetConfig();
      installHandouts();
      sendSettingsMenu();
      return;
    }
    const result = setConfigValue(key, rest.join(' '));
    if (!result.ok) {
      whisperError(
        null,
        tr('errors.badSetting', { key, value: rest.join(' ') }),
        tr('errors.badSettingHint')
      );
      return;
    }
    if (key === 'language') {
      installHandouts();
    }
    if (key === 'playerTray') {
      refreshTrayAccess();
    }
    if (key === 'language' || key === 'pack' || key === 'askDc') {
      if (findObjs({ _type: 'handout', name: HANDOUT_PARTY_NAME }).length) {
        refreshParty();
      }
    }
    sendSettingsMenu();
  }

  /**
   * Sends the status card.
   *
   * @returns {void}
   */
  function doStatus() {
    const mods = foundMods();
    whisper(null, tr('titles.status'), [
      buildRow(tr('status.version'), escapeHtml(SCRIPT_VERSION)),
      buildRow(tr('status.support'), escapeHtml(statusText())),
      buildRow(tr('status.pack'), escapeHtml(tr(`settings.pack.options.${getConfig().pack}`))),
      buildRow(tr('status.partyPack'), escapeHtml(packName(partyPack()))),
      buildRow(tr('status.triggers'), String(Object.keys(getTriggers()).length)),
      buildRow(tr('status.mods'), escapeHtml(mods.length ? mods.join(', ') : tr('status.noMods'))),
    ]);
  }

  /**
   * Sends the command list.
   *
   * @returns {void}
   */
  function doHelp() {
    const help = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    whisper(null, tr('titles.help'), [
      ...HELP_COMMANDS.map(([text, key]) =>
        buildCommandHelp(`${COMMAND} ${text}`.trim(), tr(`help.${key}`))
      ),
      `<div style="margin-top:6px">${journalLink(help, HANDOUT_HELP_NAME)}</div>`,
    ]);
  }

  /**
   * Says whether a command word asks for everyone ("all").
   *
   * @param {*} word Word.
   * @returns {boolean} True for "all", or when Reveal shows to everyone.
   */
  function revealToAll(word) {
    return toText(word).toLowerCase() === 'all' || getConfig().revealTo === 'all';
  }

  /**
   * Runs `menu`, `kinds`, `pick` or `opts`: the menu steps anyone may use.
   *
   * @param {object} ctx Command context.
   * @returns {void}
   */
  function doOpts({ msg, args, flags, pid, reply }) {
    const t = menuTarget(flags, msg);
    if (!t) {
      return;
    }
    const isGroup = t.spec.kind === 'group';
    const charId = isGroup ? '' : targetsFromIds(t.spec.ids)[0]?.charId;
    const pack = isGroup ? partyPack() : packFor(charId);
    const roll = findRoll(pack, args[0], args[1], charId);
    if (!roll) {
      whisperError(reply, tr('errors.unknownRoll', { roll: args.join(' ') }));
      return;
    }
    sendOptions(pid, t.spec, args[0], roll, t.who);
  }

  // Commands anyone may use; a handler gets {msg, args, flags, pid, reply}.
  const PUBLIC_COMMANDS = {
    '': ({ pid }) => sendMainMenu(pid),
    menu: ({ pid }) => sendMainMenu(pid),
    kinds: ({ msg, flags, pid }) => {
      const t = menuTarget(flags, msg);
      if (t) {
        sendKinds(pid, t.spec, t.who);
      }
    },
    pick: ({ msg, args, flags, pid, reply }) => {
      const t = menuTarget(flags, msg);
      if (t && !sendPick(pid, t.spec, toText(args[0]).toLowerCase(), t.who)) {
        whisperError(reply, tr('errors.unknownGroup', { group: args[0] || '' }));
      }
    },
    opts: doOpts,
    roll: ({ msg, args, flags }) => doRoll(msg, args, flags),
    dice: ({ msg, args, flags }) => doDice(msg, args, flags),
  };

  /**
   * Handles `group`.
   *
   * @param {object} ctx Command context.
   * @returns {Promise<void>}
   */
  async function doGroup({ args, flags, pid }) {
    const [groupArg, rollArg] = args;
    if (!groupArg || !rollArg) {
      sendKinds(pid, { kind: 'group', ids: [] }, tr('menu.theParty'));
      return;
    }
    const group = await groupRoll({
      groupId: groupArg,
      rollId: rollArg,
      dc: cleanDc(flags.dc),
      mode: modeFrom(flags),
      extra: toNumber(flags.mod) ?? 0,
      secrecy: flagSecrecy(flags, partyMode()),
      targets: flags.ids ? targetsFromIds(splitList(flags.ids)) : undefined,
      requestedBy: pid,
    });
    if (group === null) {
      whisperError(null, tr('errors.nobodyRolled'), tr('errors.nobodyRolledHint'));
    }
    scheduleLog();
  }

  /**
   * Handles `party`.
   *
   * @param {object} ctx Command context.
   * @returns {void}
   */
  function doParty({ args }) {
    const how = toText(args[0]).toLowerCase();
    if (how) {
      changeParty(how, args[1]);
    }
    const handout = refreshParty();
    if (!how) {
      whisper(
        null,
        tr('titles.party'),
        `<div>${rich('party.open')}</div><div>${journalLink(handout, HANDOUT_PARTY_NAME)}</div>`
      );
    }
  }

  /**
   * Handles `reveal <roll> [all]` and `reveal group <group> [all]`.
   *
   * @param {object} ctx Command context.
   * @returns {void}
   */
  function doReveal({ args }) {
    if (toText(args[0]).toLowerCase() === 'group') {
      if (revealGroup(args[1], revealToAll(args[2])) < 0) {
        whisperError(null, tr('errors.rollGone'));
      }
      scheduleLog();
      return;
    }
    const record = getRoll(args[0]);
    if (!record) {
      whisperError(null, tr('errors.rollGone'));
      return;
    }
    revealRoll(record, revealToAll(args[1]));
    scheduleLog();
  }

  /**
   * Handles `reroll <roll>`.
   *
   * @param {object} ctx Command context.
   * @returns {Promise<void>}
   */
  async function doRerollCommand({ args }) {
    const record = getRoll(args[0]);
    if (!record) {
      whisperError(null, tr('errors.rollGone'));
      return;
    }
    await doReroll(record);
  }

  /**
   * Handles `log [clear]`.
   *
   * @param {object} ctx Command context.
   * @returns {void}
   */
  function doLog({ args }) {
    if (toText(args[0]).toLowerCase() === 'clear') {
      clearRolls();
    }
    const handout = refreshLog();
    whisper(null, tr('titles.log'), `<div>${journalLink(handout, HANDOUT_LOG_NAME)}</div>`);
  }

  /**
   * Handles `tray`.
   *
   * @returns {void}
   */
  function doTray() {
    const { superTray, tray } = buildTrays();
    whisper(null, tr('titles.trays'), [
      `<div>${journalLink(superTray, HANDOUT_SUPER_TRAY_NAME)}</div>`,
      `<div>${journalLink(tray, HANDOUT_TRAY_NAME)}</div>`,
      buildNote(tr(getConfig().playerTray ? 'tray.shared' : 'tray.notShared')),
    ]);
  }

  /**
   * Handles `support yes|no|unknown`.
   *
   * @param {object} ctx Command context.
   * @returns {void}
   */
  function doSupport({ args }) {
    const status = toText(args[0]).toLowerCase() || SUPPORT_UNKNOWN;
    if (!setSupportByGm(status)) {
      whisperError(null, tr('errors.badSupport'));
      return;
    }
    whisper(
      null,
      tr('titles.check'),
      `<div>${rich('check.recorded', { status: statusText() })}</div>`
    );
  }

  /**
   * Handles `journal rebuild`.
   *
   * @returns {void}
   */
  function doJournal() {
    installHandouts();
    refreshLog();
    if (findObjs({ _type: 'handout', name: HANDOUT_PARTY_NAME }).length) {
      refreshParty();
    }
    refreshTrayAccess();
    whisper(null, tr('titles.journal'), `<div>${escapeHtml(tr('journal.rebuilt'))}</div>`);
  }

  // Commands only the GM (or another Mod) may use.
  const GM_COMMANDS = {
    group: doGroup,
    party: doParty,
    deathsaves: ({ msg, flags }) => doDeathSaves(msg, flags),
    deathsave: ({ msg, flags }) => doDeathSaves(msg, flags),
    reveal: doReveal,
    reroll: doRerollCommand,
    log: doLog,
    tray: doTray,
    trays: doTray,
    trigger: ({ msg, args, flags }) =>
      doTrigger(
        msg,
        args.map((a) => a.toLowerCase()),
        flags
      ),
    check: ({ pid }) => startCheck(pid === API_PLAYER_ID ? '' : pid),
    support: doSupport,
    set: ({ args }) => doSet(args),
    status: doStatus,
    journal: doJournal,
    help: doHelp,
  };
  GM_COMMANDS.triggers = GM_COMMANDS.trigger;
  GM_COMMANDS.config = GM_COMMANDS.set;
  GM_COMMANDS.settings = GM_COMMANDS.set;

  /**
   * Handles one !eyesonly message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {Promise<void>}
   */
  async function handleCommand(msg) {
    const words = tokenize(msg.content).slice(1);
    const { args, flags } = parseWords(words);
    const sub = toText(args.shift()).toLowerCase();
    const pid = msg.playerid;
    const gm = isGmOrMod(pid, API_PLAYER_ID);
    const ctx = { msg, args, flags, pid, reply: gm ? null : pid };

    if (Object.hasOwn(PUBLIC_COMMANDS, sub)) {
      await PUBLIC_COMMANDS[sub](ctx);
      return;
    }
    if (!gm) {
      whisperError(pid, tr('errors.gmOnly'));
      return;
    }
    if (Object.hasOwn(GM_COMMANDS, sub)) {
      await GM_COMMANDS[sub](ctx);
      return;
    }
    whisperError(null, tr('errors.unknownCommand', { command: sub }), `${COMMAND} help`);
    whisper(null, tr('titles.menu'), buildButtonGrid([buildButton(tr('buttons.menu'), COMMAND)]));
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

  /**
   * Returns a button that opens the Help handout, or runs `help` when the
   * handout is missing.
   *
   * @returns {string} HTML anchor.
   */
  function helpButton() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
    return buildSecondaryButton(tr('buttons.help'), target);
  }

  /**
   * Builds the ready card's body.
   *
   * @returns {string[]} HTML parts.
   */
  function buildReadyBody() {
    return [
      `<div>${rich('ready.body', { version: SCRIPT_VERSION })}</div>`,
      buildButtonGrid(
        [
          buildButton(tr('buttons.menu'), COMMAND),
          helpButton(),
          buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
          buildSecondaryButton(tr('buttons.hideReady'), `${COMMAND} set showReadyMessage off`),
        ],
        2
      ),
    ];
  }

  /**
   * Builds the welcome card's body (first install only).
   *
   * @returns {string[]} HTML parts.
   */
  function buildWelcomeBody() {
    return [
      `<div>${rich('welcome.body', { version: SCRIPT_VERSION })}</div>`,
      buildButtonGrid(
        [
          buildButton(tr('buttons.menu'), COMMAND),
          buildButton(tr('buttons.check'), `${COMMAND} check`),
          helpButton(),
          buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        ],
        2
      ),
      buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
    ];
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Call once from the ready handler, after the handouts
   * are made (so the Help button can open the Help handout).
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const s = getState();
    if (!s.notices.installed) {
      s.notices.installed = true;
      whisper(null, SCRIPT_NAME, buildWelcomeBody());
      return 'welcome';
    }
    if (getConfig().showReadyMessage) {
      whisper(null, SCRIPT_NAME, buildReadyBody());
      return 'ready';
    }
    return '';
  }

  // GMEyesOnly: secret and super-secret rolls for any game system, with menus,
  // group rolls, reveals, a log, dice trays and trap triggers.

  let started = false;
  let lastTurnToken = '';

  /**
   * Handles a secret roll result: the Mod's own, the client check, or one
   * someone typed by hand.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleSecretResult(msg) {
    if (takeOwnRoll(msg)) {
      return;
    }
    if (msg.playerid === API_PLAYER_ID) {
      return;
    }
    noteSecretMessage(msg);
    if (isCheckRoll(msg)) {
      return;
    }
    const result = readResult(msg.content);
    if (!result) {
      return;
    }
    const record = recordTypedRoll(msg, result, SECRET_TYPES[msg.type]);
    if (getConfig().revealEvery) {
      sendGmCard(record);
    }
    scheduleLog();
  }

  /**
   * Handles every chat message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function onChat(msg) {
    if (SECRET_TYPES[msg.type]) {
      handleSecretResult(msg);
      return;
    }
    if (msg.type !== 'api') {
      return;
    }
    const content = toText(msg.content);
    if (content !== COMMAND && !content.startsWith(`${COMMAND} `)) {
      return;
    }
    handleCommand(msg).catch((err) => {
      log(`${SCRIPT_NAME}: ${err?.stack || err}`);
      whisper(null, SCRIPT_NAME, `<div>${tr('errors.internal')}</div>`);
    });
  }

  /**
   * Handles a token move for triggers.
   *
   * @param {object} obj Roll20 graphic.
   * @param {object} [prev] Previous attributes.
   * @returns {void}
   */
  function onMove(obj, prev) {
    if (!Object.keys(getTriggers()).length) {
      return;
    }
    handleMove(obj, prev).catch((err) =>
      log(`${SCRIPT_NAME}: trigger failed: ${err?.message || err}`)
    );
  }

  /**
   * Prompts a death save when the turn comes to a dying character (setting
   * "Ask at the start of their turn", needs DeathTracker).
   *
   * @returns {void}
   */
  function onTurnOrder() {
    const config = getConfig();
    if (!config.deathSaveTurn || !deathTracker()) {
      return;
    }
    let order = [];
    try {
      order = JSON.parse(Campaign().get('turnorder') || '[]');
    } catch {
      return;
    }
    const top = order[0];
    const id = toText(top?.id);
    if (!id || id === lastTurnToken) {
      return;
    }
    lastTurnToken = id;
    const token = getObj('graphic', id);
    if (token && deathStatus(token) === 'dying') {
      promptDeathSave(token, tokenName(token));
    }
  }

  /**
   * Publishes GMEyesOnly's API for other Mods (plan §8.2).
   *
   * @returns {void}
   */
  function publishApi() {
    globalThis.GMEyesOnly = Object.freeze({
      version: SCRIPT_VERSION,
      /**
       * Makes a secret roll for a token or character.
       *
       * @param {object} options Options.
       * @param {string} options.id Token or character ID.
       * @param {string} options.group Group name ("save", "skill" …).
       * @param {string} options.roll Roll name ("dex", "stealth" …).
       * @param {number} [options.dc] DC.
       * @param {string} [options.mode] normal, adv or dis.
       * @param {string} [options.secrecy] sr or ssr (default ssr).
       * @param {boolean} [options.card] Send the GM card (default true).
       * @returns {Promise<object|null>} Roll record, or null when the roll is unknown.
       */
      async roll({ id, group, roll, dc, mode, secrecy, card = true } = {}) {
        const target = targetsFromIds([toText(id)])[0];
        const found = target ? resolveRoll(target.charId, group, roll) : null;
        if (!found) {
          return null;
        }
        const record = await makeRoll({
          target,
          pack: found.pack,
          groupId: found.group.id,
          roll: found.roll,
          dc: cleanDc(dc),
          mode,
          secrecy: secrecy === MODE_SECRET ? MODE_SECRET : MODE_SUPER,
          requestedBy: API_PLAYER_ID,
          source: 'api',
        });
        if (card) {
          sendGmCard(record);
        }
        scheduleLog();
        return { ...record };
      },
      /** @param {Function} fn Called with each roll record. */
      onRoll(fn) {
        onRoll(fn);
      },
      /**
       * Reveals a roll.
       *
       * @param {string} rollId Roll ID.
       * @param {boolean} [toAll] To everyone.
       * @returns {boolean} False when the roll is gone.
       */
      reveal(rollId, toAll = false) {
        const record = getRoll(rollId);
        if (!record) {
          return false;
        }
        revealRoll(record, Boolean(toAll));
        return true;
      },
      /** @returns {string} 'yes', 'no' or 'unknown'. */
      secretRollSupport() {
        return getSupport().status;
      },
      /**
       * Lists the rolls a character's pack offers.
       *
       * @param {string} [charId] Character ID.
       * @returns {object[]} Groups with roll IDs.
       */
      rolls(charId) {
        const pack = packFor(charId);
        return pack.groups.map((g) => ({
          group: g.id,
          rolls: g.rolls.map((r) => r.id).filter((r) => findRoll(pack, g.id, r, charId)),
        }));
      },
    });
  }

  /**
   * Starts GMEyesOnly once Roll20 is ready.
   *
   * @returns {void}
   */
  function start() {
    if (started) {
      return;
    }
    started = true;
    const s = getState();
    applyGlobalConfig();
    if (s.notices.handoutVersion !== SCRIPT_VERSION) {
      installHandouts();
      s.notices.handoutVersion = SCRIPT_VERSION;
    }
    ensureHandoutIcons();
    on('chat:message', onChat);
    on('change:graphic', onMove);
    on('change:campaign:turnorder', onTurnOrder);
    on('destroy:graphic', (obj) => {
      delete getTriggers()[obj.id];
    });
    if (typeof TokenMod !== 'undefined' && typeof TokenMod?.ObserveTokenChange === 'function') {
      TokenMod.ObserveTokenChange(onMove);
    }
    const dt = deathTracker();
    if (dt && typeof dt.onStatusChange === 'function') {
      dt.onStatusChange(({ token, status, isPc }) => {
        const character = token ? getObj('character', token.get('represents')) : null;
        if (
          status === 'dying' &&
          getConfig().deathSavePrompt &&
          (isPc || isPlayerCharacter(character))
        ) {
          promptDeathSave(token, tokenName(token));
        }
      });
    }
    publishApi();
    sendStartMessage();
    log(`${SCRIPT_NAME} ${SCRIPT_VERSION} ready (secret roll support: ${getSupport().status}).`);
  }

  on('ready', start);
})();
