/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: Concentration
 * Script: Concentration.js
 * Version: 1.2.0
 * Built: 2026-12-12T13:16:44.442Z
 */
const ConcentrationMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'Concentration';
  const SCRIPT_VERSION = '1.2.0';
  const SCRIPT_LAST_UPDATED = '2026-12-12T13:16:44.442Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  // Version 1.0 kept its settings here, so the key is unchanged.
  const STATE_KEY = 'CONCENTRATION';
  const SCHEMA_VERSION = 2;

  // The command word without "!". The GM can change it with the `command` setting.
  const DEFAULT_COMMAND = 'concentration';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  const HANDOUT_HELP_NAME = 'Concentration - Help';
  const HANDOUT_DECK_NAME = 'Concentration - Command Deck';
  // Journal icon (the handouts' avatar): the plain Concentration icon in Roll20's
  // file store. Roll20 keeps it as `.../max.webp?<number>`, so an icon is matched
  // on its image path. Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/506991604/a1UiVOI8fGKK8iOrNd_Cdw/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    original: {
      name: 'Robin Kuiper',
      profile: 'https://app.roll20.net/users/1226016/robin',
      patreon: 'https://www.patreon.com/robinkuiper',
    },
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // Who sees concentration notices and saves.
  const SEND_TO_OPTIONS = ['everyone', 'character', 'gm'];
  const SUPPORT_MODE_OPTIONS = ['basic', 'detailed'];
  const BAR_OPTIONS = [1, 2, 3];

  // Default configuration. Keys keep version 1.0's names so existing macros such
  // as `!concentration config auto_roll_save|false` keep working.
  const DEFAULT_CONFIG = {
    language: DEFAULT_LOCALE$1,
    command: DEFAULT_COMMAND,
    statusmarker: 'stopwatch',
    bar: 1,
    send_reminder_to: 'everyone',
    auto_add_concentration_marker: true,
    auto_roll_save: true,
    show_roll_button: true,
    end_at_zero: true,
    bonus_attribute: 'constitution_save_mod',
    debug: false,
    support_mode: 'basic',
    // House pattern: the ready card at each sandbox start is off by default.
    showReadyMessage: false,
  };

  // Settings that take true or false.
  const TOGGLE_KEYS = [
    'auto_add_concentration_marker',
    'auto_roll_save',
    'show_roll_button',
    'end_at_zero',
    'debug',
    'showReadyMessage',
  ];

  // Settings the GM can change on the Mod's page in the API Scripts screen.
  const USEROPTION_KEYS = [
    'language',
    'command',
    'statusmarker',
    'bar',
    'send_reminder_to',
    'auto_add_concentration_marker',
    'auto_roll_save',
    'end_at_zero',
    'bonus_attribute',
    'showReadyMessage',
  ];

  // One-Click checkboxes: Roll20 sends an unticked box as an empty string.
  const CHECKBOX_USEROPTIONS = new Set(['showReadyMessage']);

  // Rules for concentration saves: DC 10 or half the damage, up to DC 30.
  const MIN_SAVE_DC = 10;
  const MAX_SAVE_DC = 30;

  // Roll and Advantage buttons stop working after this long.
  const PENDING_ROLL_TTL_MS = 10 * 60 * 1000;
  const MAX_PENDING_ROLLS = 100;

  // Linked bars change every token of a character at once; damage seen again
  // for the same character within this time is the same hit.
  const DAMAGE_DEBOUNCE_MS = 1000;

  // Roll20 reports no bar change another Mod makes, so hit points are checked
  // this long after each Mod command (AlterBars sets the bar after a dice roll).
  const BAR_CHECK_DELAYS_MS = [500, 2000];

  // Limits on text typed into commands.
  const MAX_SPELL_LENGTH = 80;
  const MAX_ATTRIBUTE_LENGTH = 80;

  // Version 1.0's marker names, offered when the game has no custom token markers.
  const DEFAULT_MARKERS = [
    'blue',
    'brown',
    'green',
    'pink',
    'purple',
    'red',
    'yellow',
    'all-for-one',
    'angel-outfit',
    'archery-target',
    'arrowed',
    'aura',
    'back-pain',
    'black-flag',
    'bleeding-eye',
    'bolt-shield',
    'broken-heart',
    'broken-shield',
    'broken-skull',
    'chained-heart',
    'chemical-bolt',
    'cobweb',
    'dead',
    'death-zone',
    'drink-me',
    'edge-crack',
    'fishing-net',
    'fist',
    'fluffy-wing',
    'flying-flag',
    'frozen-orb',
    'grab',
    'grenade',
    'half-haze',
    'half-heart',
    'interdiction',
    'lightning-helix',
    'ninja-mask',
    'overdrive',
    'padlock',
    'pummeled',
    'radioactive',
    'rolling-tomb',
    'screaming',
    'sentry-gun',
    'skull',
    'sleepy',
    'snail',
    'spanner',
    'stopwatch',
    'strong',
    'three-leaves',
    'tread',
    'trophy',
    'white-tower',
  ];

  // Commands listed by `help` and the Help handout, with their help keys.
  const HELP_COMMANDS = [
    ['', 'menu'],
    ['<spell>', 'toggle'],
    ['end', 'end'],
    ['status', 'status'],
    ['config [<setting>|<value>]', 'config'],
    ['advantage-menu', 'advantageMenu'],
    ['toggle-advantage <character id>', 'toggleAdvantage'],
    ['roll <id> / advantage <id>', 'roll'],
    ['journal', 'journal'],
    ['reset', 'reset'],
    ['help', 'help'],
  ];

  // Colour palette for chat cards and handouts: the dark slate shared by
  // MidNiteShadow7's Mods, with Concentration's own amber accent and blue button.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#f6ae2d';
  const COLOR_BUTTON_BG = '#33658a';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_SUCCESS = '#4ade80';
  const COLOR_FAILURE = '#f87171';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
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
   * Escapes text for an HTML attribute such as a button's href. Roll20 queries
   * (?{...}) must survive, so only HTML characters are encoded.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeAttr(text) {
    return String(text ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  /**
   * Escapes text for display. Roll20 syntax characters are encoded too:
   * sendChat resolves @{...} and %{...} and rolls [[...]] even in a Mod's
   * whispers, and drops the whole message when a reference cannot be found.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeHtml(text) {
    return escapeAttr(text)
      .replaceAll('@', '&#64;')
      .replaceAll('%', '&#37;')
      .replaceAll('[', '&#91;')
      .replaceAll(']', '&#93;')
      .replaceAll('{', '&#123;')
      .replaceAll('}', '&#125;');
  }

  /**
   * Decodes the handful of HTML entities Roll20 puts into chat content.
   *
   * @param {string} text HTML text.
   * @returns {string} Decoded text.
   */
  function decodeEntities(text) {
    return toText(text)
      .replaceAll(/&nbsp;/gi, ' ')
      .replaceAll(/&quot;/gi, '"')
      .replaceAll(/&#0?39;/g, "'")
      .replaceAll(/&lt;/gi, '<')
      .replaceAll(/&gt;/gi, '>')
      .replaceAll(/&amp;/gi, '&');
  }

  /**
   * Shortens text to a maximum length.
   *
   * @param {*} value Text.
   * @param {number} maxLength Maximum length.
   * @returns {string} Text, cut short with "..." when too long.
   */
  function truncate(value, maxLength) {
    const text = toText(value);
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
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
   * Parses a number from a bar or attribute value.
   *
   * @param {*} raw Raw value.
   * @returns {number|null} Number, or null when it is not one.
   */
  function parseNumber(raw) {
    if (typeof raw === 'number') {
      return Number.isFinite(raw) ? raw : null;
    }
    const text = toText(raw);
    if (!/^[+-]?\d+(\.\d+)?$/.test(text)) {
      return null;
    }
    return Number(text);
  }

  /**
   * Clamps a number into a range.
   *
   * @param {number} value Value.
   * @param {number} min Minimum.
   * @param {number} max Maximum.
   * @returns {number} Clamped value.
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Cleans a spell name typed into a command: no HTML or Roll20 syntax
   * characters, and a sensible length.
   *
   * @param {*} raw Raw text.
   * @param {number} maxLength Maximum length.
   * @returns {string} Clean spell name (may be empty).
   */
  function cleanSpellName(raw, maxLength) {
    return truncate(
      toText(raw)
        .replaceAll(/[<>|{}[\]@%\\]/g, '')
        .replaceAll(/\s+/g, ' '),
      maxLength
    );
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
   * Returns true when a statusmarkers string holds a marker, with or without a
   * number badge (`stopwatch@3`).
   *
   * @param {string} statusmarkers Comma-separated markers.
   * @param {string} marker Marker tag.
   * @returns {boolean} True when present.
   */
  function hasMarkerIn(statusmarkers, marker) {
    return toText(statusmarkers)
      .split(',')
      .some((tag) => tag?.split('@')[0] === marker);
  }

  /**
   * Returns true when a token has a marker.
   *
   * @param {object} token Roll20 graphic.
   * @param {string} marker Marker tag.
   * @returns {boolean} True when present.
   */
  function hasMarker(token, marker) {
    return hasMarkerIn(token?.get('statusmarkers'), marker);
  }

  /**
   * Adds or removes a status marker, keeping the token's other markers.
   *
   * @param {object} token Roll20 graphic.
   * @param {string} marker Marker tag.
   * @param {boolean} on Add when true, remove when false.
   * @returns {boolean} True when the token changed.
   */
  function setMarker(token, marker, on) {
    if (hasMarker(token, marker) === on) {
      return false;
    }
    const markers = toText(token.get('statusmarkers'))
      .split(',')
      .filter((tag) => tag && tag.split('@')[0] !== marker);
    if (on) {
      markers.push(marker);
    }
    token.set('statusmarkers', markers.join(','));
    return true;
  }

  /**
   * Returns a token's display name, falling back to its character's name.
   *
   * @param {object|null} token Roll20 graphic.
   * @returns {string} Name (may be empty).
   */
  function tokenName(token) {
    const name = toText(token?.get('name'));
    if (name) {
      return name;
    }
    const characterId = toText(token?.get('represents'));
    const character = characterId ? getObj('character', characterId) : null;
    return toText(character?.get('name'));
  }

  /**
   * Returns the IDs in a comma-separated controlledby list.
   *
   * @param {*} raw controlledby value.
   * @returns {string[]} Player IDs (and "all").
   */
  function splitControllers(raw) {
    return toText(raw)
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
  }

  // Aligned buttons (house rule, 2026-12-09): every button in a grid or a
  // column of rows has the same width and height and lines up with its
  // neighbours. Each button is a one-cell table with a set height, inside a
  // cell of a fixed width: labels wrap instead of widening a button, the
  // height is set from the longest label so a wrapped label does not leave the
  // other buttons shorter, and a row made taller by its label does not stretch
  // the button. Ported from Blood and Honor (sr/bloodandhonor-v1-1-0, commits
  // 0fb6754b, 48d4fe63 and 528f21ca).

  // Usable width of a chat card's body and of a handout's body; the usual
  // character width at the buttons' font size (lower-case letters and digits,
  // measured in Roll20, rounded up); and the border and padding around a
  // button's text. Used to guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const HANDOUT_BODY_PX = 460;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of the button column in rows of a label and a button.
  const VALUE_BUTTON_PX = 120;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  // An empty cell keeps a column's width; Roll20's handout styles would otherwise
  // draw a border round it.
  const EMPTY_CELL_STYLE = 'padding:0;border:none;background:transparent';

  /**
   * Describes a button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {{primary?: boolean, prefixHtml?: string}} [options] Main colour, and trusted HTML before the label (a flag).
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
   */
  function button(label, command, options = {}) {
    return {
      label: String(label),
      command,
      primary: Boolean(options.primary),
      prefixHtml: options.prefixHtml || '',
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
    // CJK, Hangul, CJK compatibility and full-width forms.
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

  // Letters of scripts that may wrap between any two of them (Chinese,
  // Japanese and Korean), so a run of them is never one long word.
  const WRAPS_ANYWHERE = /[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/u;

  // The smallest a label may shrink to, to keep its longest word whole.
  const MIN_LABEL_SCALE = 0.75;

  // Share of a button's text width a word may fill before it shrinks.
  const LABEL_FIT = 0.94;

  /**
   * Measures the widest word of a label: the part that cannot wrap.
   *
   * @param {string} text Label.
   * @returns {number} Width in pixels.
   */
  function widestWord(text) {
    let widest = 0;
    for (const word of text.split(/\s+/)) {
      let run = 0;
      for (const c of word) {
        run = WRAPS_ANYWHERE.test(c) ? 0 : run + charWidth(c);
        widest = Math.max(widest, WRAPS_ANYWHERE.test(c) ? charWidth(c) : run);
      }
    }
    return widest;
  }

  /**
   * Works out how much a label has to shrink so that its longest word fits on
   * one line, rather than breaking in the middle (a German label such as
   * "Einstellungen" in a narrow button). Never below MIN_LABEL_SCALE: a word
   * longer than that still breaks.
   *
   * @param {string} text Label.
   * @param {number} room Text width in pixels.
   * @returns {number} Scale, 1 when the label fits as it is.
   */
  function labelScale(text, room) {
    // The widths are a guess: leave a little to spare
    const fit = room * LABEL_FIT;
    const widest = widestWord(text);
    return widest > fit ? Math.max(MIN_LABEL_SCALE, Math.floor((fit / widest) * 100) / 100) : 1;
  }

  /**
   * Returns the width a button has for its label.
   *
   * @param {object} b Button from button().
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Text width in pixels.
   */
  function textRoom(b, widthPx) {
    const room = Math.max(20, widthPx - BUTTON_TEXT_INSET_PX);
    return b.prefixHtml ? room - 14 : room;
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
    // A shrunk label fits more of itself on a line
    room /= labelScale(text, room);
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
    const lines = buttons.filter(Boolean).map((b) => textLines(b.label, textRoom(b, widthPx)));
    return Math.max(1, ...lines);
  }

  /**
   * Draws one button as a table cell.
   *
   * @param {object} b Button from button().
   * @param {{lines: number, px: number, width?: string, colspan?: number}} layout Height in lines,
   *   width in pixels (to fit the label), width and span.
   * @returns {string} HTML table cell.
   */
  function buttonCell(b, { lines, px, width = '', colspan = 1 }) {
    const scale = labelScale(b.label, textRoom(b, px));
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
      `font-size:${scale === 1 ? '0.9' : (0.9 * scale).toFixed(2)}em`,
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
      `<td style="${cell}"><a href="${escapeAttr(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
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
   * @param {number} [lines=0] Height in lines, to share one height with the rest of a card (worked out from the labels when 0).
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2, widthPx = CHAT_BODY_PX, lines = 0) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const height = lines || buttonLines(list, widthPx / columns);
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        rows.push(
          `<tr>${buttonCell(row[0], { lines: height, px: widthPx, colspan: columns })}</tr>`
        );
        continue;
      }
      const cells = row.map((b) => buttonCell(b, { lines: height, px: widthPx / columns, width }));
      while (cells.length < columns) {
        cells.push(`<td style="width:${width};${EMPTY_CELL_STYLE}"></td>`);
      }
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Works out the height in lines for rows of buttons: enough for the longest
   * label in any column.
   *
   * @param {Array<{buttons?: Array<object|null|undefined>}>} rows Rows for buildButtonRows.
   * @param {number[]} [widths] Button column widths in pixels.
   * @returns {number} Lines, at least 1.
   */
  function rowLines(rows, widths = [VALUE_BUTTON_PX]) {
    return Math.max(
      1,
      ...widths.map((w, i) =>
        buttonLines(
          rows.map((r) => (r.buttons || [])[i]),
          w
        )
      )
    );
  }

  /**
   * Builds rows of a label with buttons in fixed-width columns at the right-hand
   * edge, so the buttons of every row form straight columns of one width and
   * height. A row may leave a column empty.
   *
   * @param {Array<{label?: string, labelHtml?: string, buttons?: Array<object|null|undefined>}>} rows
   *   Rows: label text (escaped), or trusted labelHtml; buttons from button().
   * @param {{widths?: number[], lines?: number, rtl?: boolean}} [layout] Button column widths in pixels,
   *   a height in lines (worked out from the labels when left out), and whether the text runs from right
   *   to left, which puts the buttons at the left-hand edge.
   * @returns {string} HTML table, or an empty string when there are no rows.
   */
  function buildButtonRows(rows, layout = {}) {
    if (rows.length === 0) {
      return '';
    }
    const widths = layout.widths || [VALUE_BUTTON_PX];
    const lines = layout.lines || rowLines(rows, widths);
    const labelPadding = layout.rtl ? '0 0 0 4px' : '0 4px 0 0';
    const body = rows.map((row) => {
      const label = row.labelHtml ?? escapeHtml(row.label);
      const cells = [
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding:${labelPadding};border:none">${label}</td>`,
      ];
      widths.forEach((w, i) => {
        const b = (row.buttons || [])[i];
        cells.push(
          b
            ? buttonCell(b, { lines, px: w, width: `${w}px` })
            : `<td style="width:${w}px;${EMPTY_CELL_STYLE}"></td>`
        );
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
  }

  const TRANSLATION$n = {
    titles: {
      menu: 'Instellings vir konsentrasie',
      help: 'Opdragte vir konsentrasie',
      status: 'Wie konsentreer?',
      advantage: 'Voordeel op konsentrasiegooie',
      reset: 'Stel konsentrasie terug',
      concentration: 'Konsentrasie',
      save: 'Reddingsgooi vir konsentrasie',
      check: 'Konsentrasiegooi',
    },
    welcome: {
      body: 'Concentration {version} is gereed. Om te begin, kies ’n spreukwerper se token en tik {command} met die naam van enige towerspreuk. Die instellings is in die kieslys.',
    },
    ready: {
      body: 'Concentration {version} is gereed.',
      hint: 'Wil jy elke keer as die API-sandbox begin ’n kort gereed-kaart sien? Skakel dan “{setting}” in Instellings aan.',
    },
    messages: {
      migrated:
        'Opgegradeer van weergawe 1.0. Jou instellings en voordeellys is behou, en jou ou makro’s werk steeds.',
      reconciled:
        'Met die kaart gesinkroniseer: {added} konsentrerende tokens gevind, {dropped} ou inskrywings verwyder.',
      settingChanged: '{setting} is nou {value}.',
      confirmReset:
        'Stel elke instelling terug na sy verstekwaarde en maak die voordeellys skoon? Konsentrasiemerkers op die kaart bly staan.',
      reset: 'Instellings is teruggestel na hul verstekwaardes.',
      journal: 'Uitdeelstukke herbou: {help} en {deck}.',
    },
    notices: {
      started: '{name} konsentreer nou op {spell}.',
      startedNoSpell: '{name} konsentreer nou.',
      switched: '{name} hou op om op {old} te konsentreer en konsentreer nou op {spell}.',
      switchedNoSpell: '{name} konsentreer nou.',
      ended: '{name} konsentreer nie meer op {spell} nie.',
      endedNoSpell: '{name} konsentreer nie meer nie.',
      lost: '{name} verloor konsentrasie op {spell}.',
      lostNoSpell: '{name} verloor konsentrasie.',
      kept: '{name} hou konsentrasie op {spell}.',
      keptNoSpell: '{name} hou konsentrasie.',
      zeroHp: '{name} sak na 0 trefpunte en verloor konsentrasie op {spell}.',
      zeroHpNoSpell: '{name} sak na 0 trefpunte en verloor konsentrasie.',
      checkNeeded: '{name} moet ’n Gestel-reddingsgooi maak om aan te hou konsentreer: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Wysiger',
      roll: 'Gooi',
      advantageRoll: '{first} en {second} (voordeel)',
      success: 'Sukses',
      failure: 'Mislukking',
    },
    menu: {
      concentratingCount: 'Konsentreer tans: {count}',
      settings: 'Instellings',
      footer:
        'Tik {command} om hierheen terug te kom. Elke knoppie is ook in die “{deck}”-uitdeelstuk.',
    },
    status: {
      none: 'Niemand konsentreer nie.',
    },
    advantage: {
      intro:
        'Karakters wat op Aan gestel is, gooi hul konsentrasiegooie met voordeel, soos met die War Caster-prestasie. Dit geld vir outomatiese reddingsgooie.',
      none: 'Daar is geen karakters in hierdie speletjie nie.',
    },
    buttons: {
      roll: 'Gooi',
      advantage: 'Voordeel',
      status: 'Status',
      advantageMenu: 'Voordeelkieslys',
      help: 'Hulp',
      reset: 'Stel terug',
      confirmReset: 'Stel instellings terug',
      end: 'Beëindig',
      menu: 'Kieslys',
      concentrate: 'Konsentreer op…',
      toggle: 'Wissel',
      journal: 'Herbou uitdeelstukke',
      deck: 'Opdragpaneel',
      hideReady: 'Versteek by laai',
    },
    prompts: {
      spell: 'Towerspreuk',
    },
    values: {
      on: 'Aan',
      off: 'Af',
      bar: 'Balk {bar}',
      unnamed: 'Naamloos',
      sendTo: {
        everyone: 'Almal',
        character: 'Karakter',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Basies',
        detailed: 'Uitvoerig',
      },
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Die taal van kletsboodskappe en uitdeelstukke.',
      },
      command: {
        label: 'Opdrag',
        desc: 'Die kletsopdrag, sonder die “!”. Makro’s van weergawe 1.0 gebruik concentration.',
      },
      statusmarker: {
        label: 'Statusmerker',
        desc: 'Die tokenmerker wat konsentrasie wys. Eie tokenmerkers kan ook gebruik word.',
      },
      bar: {
        label: 'HP-balk',
        desc: 'Die tokenbalk wat die trefpunte hou. Skade daaraan vra vir ’n konsentrasiegooi.',
      },
      send_reminder_to: {
        label: 'Stuur herinnering na',
        desc: 'Wie konsentrasieboodskappe en reddingsgooie sien: almal, die GM, of die karakter se spelers (die GM kry ’n afskrif).',
      },
      auto_add_concentration_marker: {
        label: 'Outo-merker',
        desc: 'Sit die merker by wanneer ’n konsentrasiespreuk van ’n karakterblad af uitgespreek word.',
        hint: 'D&D 5e 2014 (OGL) en 2024 karakterblaaie.',
      },
      auto_roll_save: {
        label: 'Outo-reddingsgooi',
        desc: 'Gooi die reddingsgooi sodra ’n konsentrerende token skade kry. As dit af is, het die herinnering Gooi- en Voordeel-knoppies.',
      },
      show_roll_button: {
        label: 'Gooi-knoppies',
        desc: 'Sit Gooi- en Voordeel-knoppies by die herinnering wanneer Outo-reddingsgooi af is.',
      },
      end_at_zero: {
        label: 'Eindig by 0 HP',
        desc: 'Beëindig konsentrasie sonder ’n reddingsgooi wanneer ’n token tot 0 trefpunte sak.',
      },
      bonus_attribute: {
        label: 'Bonuskenmerk',
        desc: 'Die karakterbladkenmerk wat by konsentrasiegooie getel word. constitution_save_mod werk op D&D 5e 2014- en 2024-karakterblaaie.',
      },
      debug: {
        label: 'Ontfoutmodus',
        desc: 'Skryf notas oor spreukherkenning en reddingsgooie na die API-konsole, vir ondersteuningsversoeke.',
      },
      support_mode: {
        label: 'Ondersteuningsmodus',
        desc: 'Hoeveel Ontfoutmodus skryf: Basies (kort) of Uitvoerig.',
      },
      showReadyMessage: {
        label: 'Wys die gereed-boodskap by laai',
        desc: 'Fluister die GM ’n kort kaart met Kieslys-, Hulp- en Status-knoppies elke keer as die API-sandbox begin.',
      },
    },
    help: {
      menu: 'Met niks gekies nie (GM): maak die instellings oop. Met tokens gekies: begin of beëindig konsentrasie.',
      toggle:
        'Begin konsentreer op ’n towerspreuk met die gekose tokens. Noem ’n ander towerspreuk om oor te skakel; voer dit weer uit om te beëindig.',
      end: 'Beëindig konsentrasie vir die gekose tokens.',
      status: 'Wys wie konsentreer, met Beëindig-knoppies.',
      config: 'Verander ’n instelling, byvoorbeeld config auto_roll_save|false.',
      advantageMenu: 'Kies watter karakters konsentrasiegooie met voordeel gooi.',
      toggleAdvantage: 'Skakel voordeel aan of af vir een karakter.',
      roll: 'Gooi ’n reddingsgooi met ’n herinnering se Gooi- of Voordeel-knoppie.',
      journal: 'Herbou die Hulp- en Opdragpaneel-uitdeelstukke.',
      reset: 'Stel elke instelling terug na sy verstekwaarde.',
      help: 'Wys hierdie lys.',
      footer:
        'Volledige instruksies is in die “{help}”-uitdeelstuk; knoppies is in die “{deck}”-uitdeelstuk.',
      playerFooter: 'Kies eers jou token.',
    },
    errors: {
      noSelection: 'Kies eers ’n token.',
      notYours: 'Jy kan net konsentrasie verander vir tokens wat jy beheer.',
      gmOnly: 'Net die GM kan daardie opdrag gebruik.',
      notConcentrating: 'Daardie token konsentreer nie.',
      unknownSetting: 'Daar is geen instelling genaamd “{key}” nie.',
      badSettingValue: '“{value}” is nie ’n geldige waarde vir {key} nie.',
      rollExpired: 'Daardie knoppie het verval.',
      unknownCharacter: 'Daardie karakter bestaan nie meer nie.',
      internal: 'Iets het verkeerd geloop. Die besonderhede is in die API-konsole.',
    },
    hints: {
      noSelection: 'Kies die spreukwerper se token en voer die opdrag dan weer uit.',
      rollExpired:
        'Knoppies werk een keer en vir 10 minute. Doen weer skade aan die token vir ’n nuwe een.',
      unknownSetting: 'Tik die opdrag met niks gekies nie om die instellings te sien.',
    },
    warnings: {
      unknownMarker:
        'Die statusmerker “{marker}” is nie een van hierdie speletjie se merkers nie. Kies ’n ander een in die instellings.',
    },
    deck: {
      subtitle: 'Opdragpaneel',
      selected: 'Gekose tokens',
      selectedDesc: 'Kies eers die spreukwerper se token.',
      table: 'Aan die tafel',
      tableDesc: 'Sien wie konsentreer, en wie voordeel op hul reddingsgooie het.',
      tools: 'Gereedskap',
      toolsDesc: 'Instellings, die opdraglys en die uitdeelstukke.',
      footer: 'Volledige instruksies is in die “{help}”-uitdeelstuk.',
    },
    handout: {
      versionLabel: 'Weergawe',
      subtitle: 'Konsentrasiemerkers, herinneringe en reddingsgooie vir D&D 5e',
      overview: {
        heading: 'Oorsig',
        body: 'Concentration hou boek van wie op watter towerspreuk konsentreer. Dit sit ’n merker op die spreukwerper se token, gooi (of vra vir) ’n Gestel-reddingsgooi wanneer daardie token skade kry, en laat die groep weet wanneer konsentrasie eindig.',
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          'Kies die spreukwerper se token en tik !concentration gevolg deur die towerspreuk, byvoorbeeld !concentration Bless.',
          'Verander die token se trefpunte in sy balkborrel. ’n Reddingsgooi word teen DC 10 gegooi, of die helfte van die skade as dit hoër is.',
          'Voer dieselfde opdrag weer uit, of haal die merker af, om konsentrasie te beëindig.',
          'Tik !concentration met niks gekies nie om die instellings oop te maak.',
        ],
      },
      concentrating: {
        heading: 'Konsentreer',
        points: [
          'As jy ’n ander towerspreuk noem, skuif konsentrasie daarheen, net soos wanneer ’n nuwe konsentrasiespreuk uitgespreek word.',
          'As jy die merker met die hand op ’n token sit, begin konsentrasie sonder ’n towerspreuk; as jy dit afhaal, of die token uitvee, eindig dit.',
          '’n Nuwe gekoppelde token van ’n konsentrerende karakter kry die merker, en ’n geplakte token wat die merker dra, word gevolg.',
          'Tokens van een karakter met ’n gekoppelde trefpuntbalk deel konsentrasie. Ongekoppelde tokens, soos ’n trop goblins van een karakterblad, konsentreer elkeen op hul eie.',
          'Almal sien ’n boodskap wanneer konsentrasie begin, oorskakel of eindig, tensy Stuur herinnering na anders sê.',
        ],
      },
      saves: {
        heading: 'Konsentrasiegooie',
        points: [
          'Die DC is 10 of die helfte van die skade, watter ook al die hoogste is, tot hoogstens DC 30.',
          'Die wysiger kom van die Bonuskenmerk op die karakter se blad; ’n ontbrekende waarde tel as 0.',
          'Outo-reddingsgooi gooi dadelik. As dit af is, het die herinnering Gooi- en Voordeel-knoppies vir die speler of GM.',
          '’n Mislukte reddingsgooi beëindig konsentrasie. As Eindig by 0 HP aan is, eindig konsentrasie sonder ’n reddingsgooi sodra die token tot 0 trefpunte sak.',
          'Die Voordeelkieslys gee ’n karakter voordeel op outomatiese reddingsgooie, soos die War Caster-prestasie doen.',
        ],
      },
      automatic: {
        heading: 'Towerspreuke van ’n karakterblad',
        points: [
          'As Outo-merker aan is, kry die token die merker sodra ’n konsentrasiespreuk van ’n D&D 5e 2014 (OGL)- of 2024-karakterblad af uitgespreek word.',
          'Die spreukwerper se tokens op die bladsy wat hulle bekyk, kry die merker; as daar geen is nie, kry tokens op enige bladsy dit.',
          'Net kaarte van die GM, ’n ander Mod of een van die karakter se spelers tel. Om dieselfde towerspreuk weer uit te spreek, verander niks nie.',
          '’n D&D 2024-kaart wat konsentrasie net in sy teks noem, soos die War Caster-prestasie, kan konsentrasie begin, maar vervang nooit ’n towerspreuk nie.',
          'D&D 2024-karakterblaaie het dalk die Experimental API-bediener nodig. Skakel Ontfoutmodus aan om te sien hoekom ’n towerspreuk wel of nie herken is nie.',
        ],
      },
      players: {
        heading: 'Spelers',
        points: [
          'Spelers kan konsentrasie begin en beëindig vir tokens wat hulle beheer, en Gooi- en Voordeel-knoppies op hul eie reddingsgooie gebruik.',
          'As Stuur herinnering na op Karakter gestel is, word boodskappe na die karakter se spelers en die GM gefluister.',
        ],
      },
      commands: {
        heading: 'Opdragte',
        intro: 'Ander Mods, soos ScriptCards, kan ook hierdie opdragte stuur.',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        intro:
          'Verander instellings met die knoppies op die instellingskaart, of met config <key>|<value>. Sommige kan ook op die Mod se bladsy gestel word.',
        colKey: 'Sleutel',
        colName: 'Naam',
        colDesc: 'Wat dit doen',
      },
      upgrading: {
        heading: 'Opgradering van weergawe 1.0',
        points: [
          'Instellings, die voordeellys en elke opdrag werk steeds.',
          'Boodskappe sê nou wanneer konsentrasie eindig, en op watter towerspreuk.',
          'Tokens wat reeds die merker dra, word by opstart opgetel.',
        ],
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          'Geen reddingsgooi wanneer trefpunte daal nie: kyk of die token die merker het en of HP-balk die balk is wat jy verander het. Skade van ander Mods, soos AlterBars, word binne 2 sekondes ná hul opdrag opgemerk.',
          'Die wysiger is 0: vergelyk die Bonuskenmerk met die karakter se blad.',
          'Towerspreuke van die karakterblad word nie herken nie: skakel Ontfoutmodus aan, spreek die towerspreuk weer uit en lees die API-konsole.',
          'Twee karakters het dieselfde naam: herkenning gebruik die eerste treffer. Gee karakters unieke name.',
        ],
      },
      languages: {
        heading: 'Tale',
        body: 'Concentration is in die tale hieronder vertaal. Kies een met die Taal-instelling.',
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Naam in eie taal',
        switch: 'Klik op ’n kode om na daardie taal oor te skakel.',
      },
      credits: {
        heading: 'Erkennings',
        original: 'Oorspronklike Mod deur',
        maintainer: 'Onderhou deur',
        support: 'Meld foute en idees op die Roll20 Mod-forum of op GitHub.',
      },
      footer: 'Knoppies vir elke aksie is in die “{deck}”-uitdeelstuk.',
    },
  };

  const TRANSLATION$m = {
    titles: {
      menu: 'Configuració de Concentration',
      help: 'Ordres de Concentration',
      status: 'Qui s’està concentrant',
      advantage: 'Avantatge a les salvacions de concentració',
      reset: 'Reinicia Concentration',
      concentration: 'Concentració',
      save: 'Salvació de concentració',
      check: 'Prova de concentració',
    },
    welcome: {
      body: 'Concentration {version} està a punt. Per començar, selecciona la fitxa d’un llançador d’encanteris i escriu {command} seguit del nom d’un encanteri. Al menú hi ha la configuració.',
    },
    ready: {
      body: 'Concentration {version} està a punt.',
      hint: 'Per veure una targeta breu cada vegada que s’inicia el sandbox de l’API, activa «{setting}» a Configuració.',
    },
    messages: {
      migrated:
        'Actualitzat des de la versió 1.0. S’han conservat la configuració i la llista d’avantatge, i les macros antigues continuen funcionant.',
      reconciled:
        'Sincronitzat amb el mapa: fitxes en concentració trobades: {added}; entrades antigues eliminades: {dropped}.',
      settingChanged: '{setting} ara és {value}.',
      confirmReset:
        'Vols tornar tota la configuració als valors per defecte i buidar la llista d’avantatge? Els marcadors de concentració del mapa es mantenen.',
      reset: 'Configuració tornada als valors per defecte.',
      journal: 'Documents refets: {help} i {deck}.',
    },
    notices: {
      started: '{name} ara es concentra en {spell}.',
      startedNoSpell: '{name} ara es concentra.',
      switched: '{name} deixa de concentrar-se en {old} i ara es concentra en {spell}.',
      switchedNoSpell: '{name} ara es concentra.',
      ended: '{name} ja no es concentra en {spell}.',
      endedNoSpell: '{name} ja no es concentra.',
      lost: '{name} perd la concentració en {spell}.',
      lostNoSpell: '{name} perd la concentració.',
      kept: '{name} manté la concentració en {spell}.',
      keptNoSpell: '{name} manté la concentració.',
      zeroHp: '{name} cau a 0 punts de vida i perd la concentració en {spell}.',
      zeroHpNoSpell: '{name} cau a 0 punts de vida i perd la concentració.',
      checkNeeded:
        '{name} ha de fer una tirada de salvació de Constitució per mantenir la concentració: {dc}.',
    },
    save: {
      dc: 'CD',
      dcValue: 'CD {dc}',
      modifier: 'Modificador',
      roll: 'Tirada',
      advantageRoll: '{first} i {second} (avantatge)',
      success: 'Èxit',
      failure: 'Fracàs',
    },
    menu: {
      concentratingCount: 'Concentrats ara: {count}',
      settings: 'Configuració',
      footer: 'Escriu {command} per tornar aquí. Tots els botons també són al document «{deck}».',
    },
    status: {
      none: 'Ningú no s’està concentrant.',
    },
    advantage: {
      intro:
        'Els personatges marcats com a Activat fan les salvacions de concentració amb avantatge, com amb la dot Llançador de guerra. Això s’aplica a les salvacions automàtiques.',
      none: 'No hi ha cap personatge en aquesta partida.',
    },
    buttons: {
      roll: 'Tira',
      advantage: 'Avantatge',
      status: 'Estat',
      advantageMenu: 'Menú d’avantatge',
      help: 'Ajuda',
      reset: 'Reinicia',
      confirmReset: 'Reinicia la configuració',
      end: 'Acaba',
      menu: 'Menú',
      concentrate: 'Concentra’t en…',
      toggle: 'Commuta',
      journal: 'Refés els documents',
      deck: 'Tauler d’ordres',
      hideReady: 'Amaga en carregar',
    },
    prompts: {
      spell: 'Encanteri',
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
      bar: 'Barra {bar}',
      unnamed: 'Sense nom',
      sendTo: {
        everyone: 'Tothom',
        character: 'Personatge',
        gm: 'DJ',
      },
      supportMode: {
        basic: 'Bàsic',
        detailed: 'Detallat',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'L’idioma dels missatges del xat i dels documents.',
      },
      command: {
        label: 'Ordre',
        desc: 'L’ordre del xat, sense el «!». Les macros de la versió 1.0 fan servir concentration.',
      },
      statusmarker: {
        label: 'Marcador d’estat',
        desc: 'El marcador de fitxa que indica la concentració. Es poden fer servir marcadors de fitxa personalitzats.',
      },
      bar: {
        label: 'Barra de PV',
        desc: 'La barra de la fitxa que conté els punts de vida. El dany que rep provoca una salvació de concentració.',
      },
      send_reminder_to: {
        label: 'Envia l’avís a',
        desc: 'Qui veu els missatges i les salvacions de concentració: tothom, el DJ o els jugadors del personatge (el DJ en rep una còpia).',
      },
      auto_add_concentration_marker: {
        label: 'Marcador auto. de conc.',
        desc: 'Posa el marcador quan es llança un encanteri de concentració des d’un full de personatge.',
        hint: 'Fitxes de D&D 5e 2014 (OGL) i 2024.',
      },
      auto_roll_save: {
        label: 'Salvació automàtica',
        desc: 'Tira la salvació tan bon punt una fitxa que es concentra rep dany. Si està desactivat, l’avís porta els botons Tira i Avantatge.',
      },
      show_roll_button: {
        label: 'Botó de tirada',
        desc: 'Afegeix els botons Tira i Avantatge a l’avís quan Salvació automàtica està desactivat.',
      },
      end_at_zero: {
        label: 'Acaba a 0 PV',
        desc: 'Acaba la concentració sense salvació quan una fitxa cau a 0 punts de vida.',
      },
      bonus_attribute: {
        label: 'Atribut de bonificació',
        desc: 'L’atribut del full de personatge que se suma a les salvacions de concentració. constitution_save_mod funciona als fulls de personatge de D&D 5e 2014 i 2024.',
      },
      debug: {
        label: 'Mode de depuració',
        desc: 'Escriu notes sobre la detecció d’encanteris i les salvacions a la consola de l’API, per a les peticions de suport.',
      },
      support_mode: {
        label: 'Mode de suport',
        desc: 'Quant escriu Mode de depuració: Bàsic (breu) o Detallat.',
      },
      showReadyMessage: {
        label: 'Mostra el missatge de preparat en carregar',
        desc: 'Xiuxiueja al DJ una targeta breu amb els botons Menú, Ajuda i Estat cada vegada que s’inicia el sandbox de l’API.',
      },
    },
    help: {
      menu: 'Sense res seleccionat (DJ): obre la configuració. Amb fitxes seleccionades: comença o acaba la concentració.',
      toggle:
        'Les fitxes seleccionades es concentren en un encanteri. Anomena un altre encanteri per canviar-hi; torna a executar l’ordre per acabar.',
      end: 'Acaba la concentració de les fitxes seleccionades.',
      status: 'Mostra qui s’està concentrant, amb botons Acaba.',
      config: 'Canvia un paràmetre, per exemple config auto_roll_save|false.',
      advantageMenu: 'Tria quins personatges fan les salvacions de concentració amb avantatge.',
      toggleAdvantage: 'Activa o desactiva l’avantatge d’un personatge.',
      roll: 'Tira una salvació des del botó Tira o Avantatge d’un avís.',
      journal: 'Refà els documents d’ajuda i del tauler d’ordres.',
      reset: 'Torna tota la configuració als valors per defecte.',
      help: 'Mostra aquesta llista.',
      footer:
        'Les instruccions completes són al document «{help}»; els botons, al document «{deck}».',
      playerFooter: 'Primer selecciona la teva fitxa.',
    },
    errors: {
      noSelection: 'Primer selecciona una fitxa.',
      notYours: 'Només pots canviar la concentració de les fitxes que controles.',
      gmOnly: 'Només el DJ pot fer servir aquesta ordre.',
      notConcentrating: 'Aquesta fitxa no s’està concentrant.',
      unknownSetting: 'No hi ha cap paràmetre anomenat «{key}».',
      badSettingValue: '«{value}» no és un valor vàlid per a {key}.',
      rollExpired: 'Aquest botó ha caducat.',
      unknownCharacter: 'Aquest personatge ja no existeix.',
      internal: 'Alguna cosa ha anat malament. La consola de l’API té els detalls.',
    },
    hints: {
      noSelection: 'Selecciona la fitxa del llançador d’encanteris i torna a executar l’ordre.',
      rollExpired:
        'Els botons funcionen un sol cop i durant 10 minuts. Torna a fer mal a la fitxa per obtenir-ne un de nou.',
      unknownSetting: 'Escriu l’ordre sense res seleccionat per veure la configuració.',
    },
    warnings: {
      unknownMarker:
        'El marcador d’estat «{marker}» no és cap dels marcadors d’aquesta partida. Tria’n un altre a la configuració.',
    },
    deck: {
      subtitle: 'Tauler d’ordres',
      selected: 'Fitxes seleccionades',
      selectedDesc: 'Primer selecciona la fitxa del llançador d’encanteris.',
      table: 'La taula',
      tableDesc: 'Mira qui s’està concentrant i qui té avantatge a les salvacions.',
      tools: 'Eines',
      toolsDesc: 'La configuració, la llista d’ordres i els documents.',
      footer: 'Les instruccions completes són al document «{help}».',
    },
    handout: {
      versionLabel: 'Versió',
      subtitle: 'Marcadors, avisos i salvacions de concentració per a D&D 5e',
      overview: {
        heading: 'Visió general',
        body: 'Concentration porta el compte de qui es concentra en quin encanteri. Posa un marcador a la fitxa del llançador d’encanteris, tira (o demana) una salvació de Constitució quan aquesta fitxa rep dany i avisa la taula quan s’acaba la concentració.',
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Selecciona la fitxa del llançador d’encanteris i escriu !concentration seguit de l’encanteri, per exemple !concentration Benedicció.',
          'Canvia els punts de vida de la fitxa a la bombolla de la seva barra. Es tira una salvació amb CD 10, o igual a la meitat del dany si aquesta és més alta.',
          'Torna a executar la mateixa ordre, o treu el marcador, per acabar la concentració.',
          'Escriu !concentration sense res seleccionat per obrir la configuració.',
        ],
      },
      concentrating: {
        heading: 'Concentrar-se',
        points: [
          'Anomenar un altre encanteri hi passa la concentració, igual que llançar un nou encanteri de concentració.',
          'Posar el marcador a mà en una fitxa comença la concentració sense encanteri; treure’l, o esborrar la fitxa, l’acaba.',
          'Una nova fitxa vinculada d’un personatge que es concentra rep el marcador, i una fitxa enganxada que porta el marcador queda registrada.',
          'Les fitxes d’un mateix personatge amb la barra de punts de vida vinculada comparteixen la concentració. Les fitxes no vinculades, com una colla de goblins d’un sol full de personatge, es concentren cadascuna pel seu compte.',
          'Tothom veu un missatge quan la concentració comença, canvia o s’acaba, tret que Envia l’avís a indiqui una altra cosa.',
        ],
      },
      saves: {
        heading: 'Salvacions de concentració',
        points: [
          'La CD és 10 o la meitat del dany rebut, el que sigui més alt, fins a un màxim de CD 30.',
          'El modificador surt de l’Atribut de bonificació del full de personatge; si no hi ha valor, compta com a 0.',
          'Salvació automàtica tira de seguida. Si està desactivat, l’avís porta els botons Tira i Avantatge per al jugador o el DJ.',
          'Una salvació fallada acaba la concentració. Amb Acaba a 0 PV activat, caure a 0 punts de vida l’acaba sense salvació.',
          'El Menú d’avantatge dona a un personatge avantatge a les salvacions automàtiques, com fa la dot Llançador de guerra (War Caster).',
        ],
      },
      automatic: {
        heading: 'Encanteris llançats des d’un full de personatge',
        points: [
          'Amb Marcador auto. de conc. activat, llançar un encanteri de concentració des d’un full de personatge de D&D 5e 2014 (OGL) o 2024 hi posa el marcador.',
          'Es marquen les fitxes del llançador d’encanteris a la pàgina que està mirant; si no n’hi ha cap, les de qualsevol pàgina.',
          'Només compten les targetes del DJ, d’un altre Mod o d’un dels jugadors del personatge. Tornar a llançar el mateix encanteri no canvia res.',
          'Una targeta de D&D 2024 que només esmenta la concentració al text, com la dot Llançador de guerra, pot començar la concentració però mai no substitueix un encanteri.',
          'Els fulls de personatge de D&D 2024 poden necessitar el servidor de l’API Experimental. Activa Mode de depuració per veure per què s’ha detectat o no un encanteri.',
        ],
      },
      players: {
        heading: 'Jugadors',
        points: [
          'Els jugadors poden començar i acabar la concentració de les fitxes que controlen, i fer servir els botons Tira i Avantatge a les seves salvacions.',
          'Amb Envia l’avís a en Personatge, els missatges es xiuxiuegen als jugadors del personatge i al DJ.',
        ],
      },
      commands: {
        heading: 'Ordres',
        intro: 'Altres Mods, com ScriptCards, també poden enviar aquestes ordres.',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        intro:
          'Canvia la configuració amb els botons de la targeta de configuració, o amb config <key>|<value>. Alguns paràmetres també es poden definir a la pàgina del Mod.',
        colKey: 'Clau',
        colName: 'Nom',
        colDesc: 'Què fa',
      },
      upgrading: {
        heading: 'Actualitzar des de la versió 1.0',
        points: [
          'La configuració, la llista d’avantatge i totes les ordres continuen funcionant.',
          'Ara els missatges diuen quan s’acaba la concentració, i en quin encanteri.',
          'Les fitxes que ja porten el marcador es detecten en arrencar.',
        ],
      },
      troubleshooting: {
        heading: 'Resolució de problemes',
        points: [
          'No hi ha salvació quan baixen els punts de vida: comprova que la fitxa porta el marcador i que Barra de PV és la barra que has canviat. El dany d’altres Mods, com AlterBars, es detecta en els 2 segons següents a la seva ordre.',
          'El modificador és 0: compara l’Atribut de bonificació amb el full de personatge.',
          'No es detecten els encanteris llançats des del full de personatge: activa Mode de depuració, torna a llançar l’encanteri i llegeix la consola de l’API.',
          'Dos personatges tenen el mateix nom: la detecció fa servir la primera coincidència. Dona a cada personatge un nom únic.',
        ],
      },
      languages: {
        heading: 'Idiomes',
        body: 'Concentration està traduït als idiomes següents. Tria’n un amb el paràmetre Idioma.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom original',
        switch: 'Fes clic en un codi per canviar a aquest idioma.',
      },
      credits: {
        heading: 'Crèdits',
        original: 'Mod original de',
        maintainer: 'Mantingut per',
        support: 'Informa d’errors i proposa idees al fòrum de Mods de Roll20 o a GitHub.',
      },
      footer: 'Els botons de cada acció són al document «{deck}».',
    },
  };

  const TRANSLATION$l = {
    titles: {
      menu: 'Concentration 設定',
      help: 'Concentration 指令',
      status: '誰在專注',
      advantage: '專注豁免的優勢',
      reset: '重設專注',
      concentration: '專注',
      save: '專注豁免',
      check: '專注檢定',
    },
    welcome: {
      body: 'Concentration {version} 已就緒。開始時，請選取施法者的指示物，輸入 {command} 再加上法術名稱。設定在選單中。',
    },
    ready: {
      body: 'Concentration {version} 已就緒。',
      hint: '若要在每次 API 沙盒啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    messages: {
      migrated: '已從 1.0 版升級。你的設定和優勢清單都已保留，舊的巨集也照樣能用。',
      reconciled: '已與地圖同步：找到 {added} 個正在專注的指示物，移除 {dropped} 筆舊紀錄。',
      settingChanged: '{setting} 現在是 {value}。',
      confirmReset: '要將所有設定恢復為預設值並清空優勢清單嗎？地圖上的專注圖示會保留。',
      reset: '設定已恢復為預設值。',
      journal: '已重建講義：{help} 和 {deck}。',
    },
    notices: {
      started: '{name} 開始專注於 {spell}。',
      startedNoSpell: '{name} 開始專注。',
      switched: '{name} 停止專注於 {old}，改為專注於 {spell}。',
      switchedNoSpell: '{name} 開始專注。',
      ended: '{name} 不再專注於 {spell}。',
      endedNoSpell: '{name} 不再專注。',
      lost: '{name} 失去對 {spell} 的專注。',
      lostNoSpell: '{name} 失去專注。',
      kept: '{name} 維持對 {spell} 的專注。',
      keptNoSpell: '{name} 維持專注。',
      zeroHp: '{name} 的生命值降到 0，失去對 {spell} 的專注。',
      zeroHpNoSpell: '{name} 的生命值降到 0，失去專注。',
      checkNeeded: '{name} 必須通過體質豁免檢定（{dc}）才能維持專注。',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: '調整值',
      roll: '擲骰',
      advantageRoll: '{first} 和 {second}（優勢）',
      success: '成功',
      failure: '失敗',
    },
    menu: {
      concentratingCount: '目前專注中：{count}',
      settings: '設定',
      footer: '輸入 {command} 即可回到這裡。所有按鈕也都在「{deck}」講義中。',
    },
    status: {
      none: '沒有人在專注。',
    },
    advantage: {
      intro:
        '設為「開」的角色進行專注豁免時具有優勢，效果如同戰爭施法者專長。這適用於自動擲骰的豁免。',
      none: '這個遊戲中沒有角色。',
    },
    buttons: {
      roll: '擲骰',
      advantage: '優勢',
      status: '狀態',
      advantageMenu: '優勢選單',
      help: '說明',
      reset: '重設',
      confirmReset: '重設所有設定',
      end: '結束',
      menu: '選單',
      concentrate: '專注於…',
      toggle: '切換',
      journal: '重建講義',
      deck: '指令面板',
      hideReady: '載入時隱藏',
    },
    prompts: {
      spell: '法術',
    },
    values: {
      on: '開',
      off: '關',
      bar: '第 {bar} 條',
      unnamed: '未命名',
      sendTo: {
        everyone: '所有人',
        character: '角色',
        gm: 'GM',
      },
      supportMode: {
        basic: '基本',
        detailed: '詳細',
      },
    },
    settings: {
      language: {
        label: '語言',
        desc: '聊天訊息和講義所用的語言。',
      },
      command: {
        label: '指令',
        desc: '聊天指令，不含「!」。1.0 版的巨集使用 concentration。',
      },
      statusmarker: {
        label: '狀態圖示',
        desc: '指示物上用來表示專注的狀態圖示。也可以使用自訂的狀態圖示。',
      },
      bar: {
        label: 'HP 條',
        desc: '指示物上存放生命值的數值條。這條受到傷害時就需要專注豁免。',
      },
      send_reminder_to: {
        label: '提醒對象',
        desc: '誰能看到專注訊息和豁免：所有人、GM，或角色的玩家（GM 也會收到一份）。',
      },
      auto_add_concentration_marker: {
        label: '自動加專注圖示',
        desc: '從角色卡施放專注法術時，自動加上狀態圖示。',
        hint: 'D&D 5e 2014（OGL）與 2024 角色卡。',
      },
      auto_roll_save: {
        label: '自動擲豁免',
        desc: '專注中的指示物一受到傷害就立即擲豁免。關閉時，提醒訊息會附上「擲骰」和「優勢」按鈕。',
      },
      show_roll_button: {
        label: '擲骰按鈕',
        desc: '「自動擲豁免」關閉時，在提醒訊息上加上「擲骰」和「優勢」按鈕。',
      },
      end_at_zero: {
        label: '0 HP 時結束',
        desc: '指示物的生命值降到 0 時，不擲豁免直接結束專注。',
      },
      bonus_attribute: {
        label: '加值屬性',
        desc: '加到專注豁免上的角色卡屬性。constitution_save_mod 適用於 D&D 5e 2014 與 2024 角色卡。',
      },
      debug: {
        label: '除錯模式',
        desc: '把法術偵測和豁免的相關紀錄寫到 API 主控台，方便尋求支援。',
      },
      support_mode: {
        label: '支援模式',
        desc: '「除錯模式」要寫多少紀錄：基本（簡短）或詳細。',
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 密語一張附有選單、說明和狀態按鈕的簡短卡片。',
      },
    },
    help: {
      menu: '未選取任何東西時（GM）：開啟設定。選取指示物時：開始或結束專注。',
      toggle: '讓選取的指示物開始專注於某個法術。換一個法術名稱即可切換；再執行一次即可結束。',
      end: '結束選取指示物的專注。',
      status: '列出正在專注的人，並附上「結束」按鈕。',
      config: '變更設定，例如 config auto_roll_save|false。',
      advantageMenu: '選擇哪些角色的專注豁免具有優勢。',
      toggleAdvantage: '開啟或關閉單一角色的優勢。',
      roll: '從提醒訊息的「擲骰」或「優勢」按鈕擲豁免。',
      journal: '重建「說明」和「指令面板」講義。',
      reset: '將所有設定恢復為預設值。',
      help: '顯示這份清單。',
      footer: '完整說明在「{help}」講義中；按鈕在「{deck}」講義中。',
      playerFooter: '請先選取你的指示物。',
    },
    errors: {
      noSelection: '請先選取一個指示物。',
      notYours: '你只能變更自己控制的指示物的專注。',
      gmOnly: '只有 GM 可以使用這個指令。',
      notConcentrating: '這個指示物沒有在專注。',
      unknownSetting: '沒有名為「{key}」的設定。',
      badSettingValue: '「{value}」不是 {key} 的有效值。',
      rollExpired: '這個按鈕已失效。',
      unknownCharacter: '這個角色已不存在。',
      internal: '發生錯誤。詳細資訊請看 API 主控台。',
    },
    hints: {
      noSelection: '請選取施法者的指示物，然後再執行一次指令。',
      rollExpired: '按鈕只能用一次，且只在 10 分鐘內有效。要新按鈕，請再對指示物造成一次傷害。',
      unknownSetting: '在未選取任何東西的情況下輸入指令，即可看到設定。',
    },
    warnings: {
      unknownMarker: '狀態圖示「{marker}」不是這個遊戲的圖示。請在設定中另選一個。',
    },
    deck: {
      subtitle: '指令面板',
      selected: '選取的指示物',
      selectedDesc: '請先選取施法者的指示物。',
      table: '遊戲桌',
      tableDesc: '查看誰正在專注，以及誰的豁免具有優勢。',
      tools: '工具',
      toolsDesc: '設定、指令清單和講義。',
      footer: '完整說明在「{help}」講義中。',
    },
    handout: {
      versionLabel: '版本',
      subtitle: 'D&D 5e 的專注圖示、提醒與豁免',
      overview: {
        heading: '概覽',
        body: 'Concentration 會記錄誰正在專注於哪個法術。它會在施法者的指示物上加上狀態圖示，在該指示物受到傷害時擲（或要求）體質豁免，並在專注結束時通知整桌玩家。',
      },
      quickStart: {
        heading: '快速上手',
        steps: [
          '選取施法者的指示物，輸入 !concentration 再加上法術名稱，例如 !concentration Bless。',
          '在指示物的數值條泡泡中修改生命值。系統會擲豁免，DC 為 10 或所受傷害的一半，取較高者。',
          '再執行一次相同的指令，或移除狀態圖示，即可結束專注。',
          '在未選取任何東西的情況下輸入 !concentration，即可開啟設定。',
        ],
      },
      concentrating: {
        heading: '專注',
        points: [
          '指定另一個法術名稱，專注就會切換到該法術，就像施放新的專注法術一樣。',
          '手動在指示物上加上狀態圖示，會開始沒有指定法術的專注；移除圖示或刪除指示物即結束。',
          '專注中角色的新連結指示物會自動加上狀態圖示，貼上的指示物若帶有該圖示也會被追蹤。',
          '生命值條有連結的同一角色的指示物會共享專注。未連結的指示物（例如用同一張角色卡建立的一群哥布林）則各自專注。',
          '專注開始、切換或結束時，所有人都會看到訊息，除非「提醒對象」另有設定。',
        ],
      },
      saves: {
        heading: '專注豁免',
        points: [
          'DC 為 10 或所受傷害的一半，取較高者，最高 DC 30。',
          '調整值取自角色卡上的「加值屬性」；沒有數值時視為 0。',
          '「自動擲豁免」會立即擲骰。關閉時，提醒訊息會為玩家或 GM 附上「擲骰」和「優勢」按鈕。',
          '豁免失敗即結束專注。開啟「0 HP 時結束」時，生命值降到 0 會直接結束專注，不需豁免。',
          '「優勢選單」可以讓角色的自動豁免具有優勢，效果如同戰爭施法者（War Caster）專長。',
        ],
      },
      automatic: {
        heading: '從角色卡施放的法術',
        points: [
          '開啟「自動加專注圖示」時，從 D&D 5e 2014（OGL）或 2024 角色卡施放專注法術會加上狀態圖示。',
          '施法者正在檢視的頁面上的指示物會被加上圖示；若該頁沒有，則加在任何頁面上的指示物。',
          '只有 GM、其他 Mod 或該角色玩家發出的卡片才算數。再次施放同一個法術不會有任何變化。',
          '只在內文中提到專注的 D&D 2024 卡片（例如戰爭施法者專長）可以開始專注，但絕不會取代法術。',
          'D&D 2024 角色卡可能需要 Experimental API 伺服器。開啟「除錯模式」可查看法術為何有或沒有被偵測到。',
        ],
      },
      players: {
        heading: '玩家',
        points: [
          '玩家可以開始和結束自己控制的指示物的專注，並在自己的豁免上使用「擲骰」和「優勢」按鈕。',
          '「提醒對象」設為「角色」時，訊息會以密語傳給角色的玩家和 GM。',
        ],
      },
      commands: {
        heading: '指令',
        intro: '其他 Mod（例如 ScriptCards）也可以發送這些指令。',
        colCommand: '指令',
        colDesc: '用途',
      },
      settings: {
        heading: '設定',
        intro:
          '用設定卡片上的按鈕，或用 config <key>|<value> 變更設定。部分設定也可以在 Mod 的頁面上設定。',
        colKey: '鍵',
        colName: '名稱',
        colDesc: '用途',
      },
      upgrading: {
        heading: '從 1.0 版升級',
        points: [
          '設定、優勢清單和所有指令都照樣能用。',
          '現在訊息會說明專注何時結束，以及結束的是哪個法術。',
          '已帶有狀態圖示的指示物會在啟動時自動納入追蹤。',
        ],
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          '生命值下降卻沒有豁免：請確認指示物上有狀態圖示，且「HP 條」就是你修改的那一條。其他 Mod（例如 AlterBars）造成的傷害，會在其指令後 2 秒內偵測到。',
          '調整值為 0：請對照角色卡檢查「加值屬性」。',
          '偵測不到從角色卡施放的法術：開啟「除錯模式」，再施放一次法術，然後查看 API 主控台。',
          '兩個角色同名：偵測會使用第一個符合的角色。請替角色取不同的名字。',
        ],
      },
      languages: {
        heading: '語言',
        body: 'Concentration 已翻譯成下列語言。請用「語言」設定選擇。',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
        switch: '點選代碼即可切換到該語言。',
      },
      credits: {
        heading: '致謝',
        original: '原始 Mod 作者：',
        maintainer: '維護者：',
        support: '請到 Roll20 Mod 論壇或 GitHub 回報錯誤和提供點子。',
      },
      footer: '所有操作的按鈕都在「{deck}」講義中。',
    },
  };

  const TRANSLATION$k = {
    titles: {
      menu: 'Nastavení soustředění',
      help: 'Příkazy soustředění',
      status: 'Kdo se soustředí?',
      advantage: 'Výhoda na záchranné hody na soustředění',
      reset: 'Obnovení výchozího nastavení',
      concentration: 'Soustředění',
      save: 'Záchranný hod na soustředění',
      check: 'Ověření soustředění',
    },
    welcome: {
      body: 'Concentration {version} je připraven. Pro začátek vyber žeton sesilatele a napiš {command} s názvem libovolného kouzla. Nastavení najdeš v nabídce.',
    },
    ready: {
      body: 'Concentration {version} je připraven.',
      hint: 'Chceš-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapni v Nastavení „{setting}“.',
    },
    messages: {
      migrated:
        'Aktualizováno z verze 1.0. Tvoje nastavení i seznam výhod zůstaly zachovány a stará makra dál fungují.',
      reconciled:
        'Synchronizováno s mapou: nalezené soustředící se žetony: {added}, odstraněné staré záznamy: {dropped}.',
      settingChanged: '{setting} je nyní {value}.',
      confirmReset:
        'Vrátit všechna nastavení na výchozí hodnoty a vymazat seznam výhod? Značky soustředění na mapě zůstanou.',
      reset: 'Nastavení byla vrácena na výchozí hodnoty.',
      journal: 'Podklady znovu vytvořeny: {help} a {deck}.',
    },
    notices: {
      started: '{name} se nyní soustředí na kouzlo {spell}.',
      startedNoSpell: '{name} se nyní soustředí.',
      switched:
        '{name} se přestává soustředit na kouzlo {old} a nyní se soustředí na kouzlo {spell}.',
      switchedNoSpell: '{name} se nyní soustředí.',
      ended: '{name} se už nesoustředí na kouzlo {spell}.',
      endedNoSpell: '{name} se už nesoustředí.',
      lost: '{name} ztrácí soustředění na kouzlo {spell}.',
      lostNoSpell: '{name} ztrácí soustředění.',
      kept: '{name} udržuje soustředění na kouzlo {spell}.',
      keptNoSpell: '{name} udržuje soustředění.',
      zeroHp: '{name} klesá na 0 životů a ztrácí soustředění na kouzlo {spell}.',
      zeroHpNoSpell: '{name} klesá na 0 životů a ztrácí soustředění.',
      checkNeeded: '{name} si musí hodit záchranný hod na Odolnost, aby udržel soustředění: {dc}.',
    },
    save: {
      dc: 'SO',
      dcValue: 'SO {dc}',
      modifier: 'Oprava',
      roll: 'Hod',
      advantageRoll: '{first} a {second} (výhoda)',
      success: 'Úspěch',
      failure: 'Neúspěch',
    },
    menu: {
      concentratingCount: 'Právě se soustředí: {count}',
      settings: 'Nastavení',
      footer: 'Napiš {command} a vrátíš se sem. Všechna tlačítka jsou i v podkladu „{deck}“.',
    },
    status: {
      none: 'Nikdo se nesoustředí.',
    },
    advantage: {
      intro:
        'Postavy nastavené na Zap. si házejí záchranné hody na soustředění s výhodou, jako s odborností Válečný sesilatel. Platí to pro automatické hody.',
      none: 'V této hře nejsou žádné postavy.',
    },
    buttons: {
      roll: 'Hodit',
      advantage: 'Výhoda',
      status: 'Stav',
      advantageMenu: 'Nabídka výhod',
      help: 'Nápověda',
      reset: 'Obnovit výchozí',
      confirmReset: 'Obnovit nastavení',
      end: 'Ukončit',
      menu: 'Nabídka',
      concentrate: 'Soustředit se na…',
      toggle: 'Přepnout',
      journal: 'Znovu vytvořit podklady',
      deck: 'Panel příkazů',
      hideReady: 'Skrýt při načtení',
    },
    prompts: {
      spell: 'Kouzlo',
    },
    values: {
      on: 'Zap.',
      off: 'Vyp.',
      bar: 'Lišta {bar}',
      unnamed: 'Bez jména',
      sendTo: {
        everyone: 'Všichni',
        character: 'Postava',
        gm: 'PJ',
      },
      supportMode: {
        basic: 'Základní',
        detailed: 'Podrobný',
      },
    },
    settings: {
      language: {
        label: 'Jazyk',
        desc: 'Jazyk zpráv v chatu a podkladů.',
      },
      command: {
        label: 'Příkaz',
        desc: 'Příkaz do chatu bez „!“. Makra z verze 1.0 používají concentration.',
      },
      statusmarker: {
        label: 'Značka stavu',
        desc: 'Značka žetonu, která ukazuje soustředění. Lze použít i vlastní značky.',
      },
      bar: {
        label: 'Lišta životů',
        desc: 'Lišta žetonu, ve které jsou životy. Zranění na ní vyžaduje záchranný hod na soustředění.',
      },
      send_reminder_to: {
        label: 'Posílat připomínky',
        desc: 'Kdo vidí zprávy a hody na soustředění: všichni, PJ, nebo hráči dané postavy (PJ dostane kopii).',
      },
      auto_add_concentration_marker: {
        label: 'Automatická značka',
        desc: 'Přidá značku, když je z deníku postavy sesláno kouzlo vyžadující soustředění.',
        hint: 'Deníky D&D 5e 2014 (OGL) a 2024.',
      },
      auto_roll_save: {
        label: 'Automatický hod',
        desc: 'Hodí záchranný hod hned, jak soustředící se žeton utrpí zranění. Když je vypnuto, má připomínka tlačítka Hodit a Výhoda.',
      },
      show_roll_button: {
        label: 'Tlačítko hodu',
        desc: 'Přidá do připomínky tlačítka Hodit a Výhoda, když je Automatický hod vypnutý.',
      },
      end_at_zero: {
        label: 'Konec při 0 životů',
        desc: 'Ukončí soustředění bez záchranného hodu, když žeton klesne na 0 životů.',
      },
      bonus_attribute: {
        label: 'Atribut bonusu',
        desc: 'Atribut z deníku postavy přičítaný k hodům na soustředění. constitution_save_mod funguje v denících D&D 5e 2014 i 2024.',
      },
      debug: {
        label: 'Ladicí režim',
        desc: 'Zapisuje do konzole API poznámky o rozpoznávání kouzel a hodech, pro žádosti o podporu.',
      },
      support_mode: {
        label: 'Režim podpory',
        desc: 'Kolik Ladicí režim zapisuje: Základní (stručně) nebo Podrobný.',
      },
      showReadyMessage: {
        label: 'Zobrazit zprávu o připravenosti při načtení',
        desc: 'Při každém spuštění sandboxu API pošle PJ šeptem krátkou kartu s tlačítky Nabídka, Nápověda a Stav.',
      },
    },
    help: {
      menu: 'Bez výběru (PJ): otevře nastavení. S vybranými žetony: zahájí nebo ukončí soustředění.',
      toggle:
        'Vybrané žetony se začnou soustředit na kouzlo. Uveď jiné kouzlo a soustředění se přepne; spusť znovu a skončí.',
      end: 'Ukončí soustředění vybraných žetonů.',
      status: 'Vypíše, kdo se soustředí, s tlačítky Ukončit.',
      config: 'Změní nastavení, například config auto_roll_save|false.',
      advantageMenu:
        'Umožní vybrat, které postavy si házejí záchranné hody na soustředění s výhodou.',
      toggleAdvantage: 'Zapne nebo vypne výhodu pro jednu postavu.',
      roll: 'Hodí záchranný hod z tlačítka Hodit nebo Výhoda v připomínce.',
      journal: 'Znovu vytvoří podklady Nápověda a Panel příkazů.',
      reset: 'Vrátí všechna nastavení na výchozí hodnoty.',
      help: 'Ukáže tento seznam.',
      footer: 'Úplný návod je v podkladu „{help}“; tlačítka jsou v podkladu „{deck}“.',
      playerFooter: 'Nejdřív vyber svůj žeton.',
    },
    errors: {
      noSelection: 'Nejdřív vyber žeton.',
      notYours: 'Soustředění můžeš měnit jen u žetonů, které ovládáš.',
      gmOnly: 'Tento příkaz může použít jen PJ.',
      notConcentrating: 'Tento žeton se nesoustředí.',
      unknownSetting: 'Nastavení „{key}“ neexistuje.',
      badSettingValue: '„{value}“ není platná hodnota pro {key}.',
      rollExpired: 'Platnost tohoto tlačítka vypršela.',
      unknownCharacter: 'Tato postava už neexistuje.',
      internal: 'Něco se pokazilo. Podrobnosti najdeš v konzoli API.',
    },
    hints: {
      noSelection: 'Vyber žeton sesilatele a spusť příkaz znovu.',
      rollExpired: 'Tlačítka fungují jednou a po dobu 10 minut. Pro nové znovu zraň žeton.',
      unknownSetting: 'Napiš příkaz bez výběru a uvidíš nastavení.',
    },
    warnings: {
      unknownMarker:
        'Značka stavu „{marker}“ nepatří mezi značky této hry. Vyber jinou v nastavení.',
    },
    deck: {
      subtitle: 'Panel příkazů',
      selected: 'Vybrané žetony',
      selectedDesc: 'Nejdřív vyber žeton sesilatele.',
      table: 'U stolu',
      tableDesc: 'Kdo se soustředí a kdo má na záchranné hody výhodu.',
      tools: 'Nástroje',
      toolsDesc: 'Nastavení, seznam příkazů a podklady.',
      footer: 'Úplný návod je v podkladu „{help}“.',
    },
    handout: {
      versionLabel: 'Verze',
      subtitle: 'Značky soustředění, připomínky a záchranné hody pro D&D 5e',
      overview: {
        heading: 'Přehled',
        body: 'Concentration sleduje, kdo se soustředí na které kouzlo. Dá značku na žeton sesilatele, hodí (nebo si vyžádá) záchranný hod na Odolnost, když tento žeton utrpí zranění, a oznámí družině, když soustředění skončí.',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Vyber žeton sesilatele a napiš !concentration a za ním kouzlo, například !concentration Bless.',
          'Změň životy žetonu v bublině jeho lišty. Záchranný hod se hází proti SO 10, nebo polovině zranění, je-li vyšší.',
          'Soustředění ukončíš stejným příkazem znovu, nebo sundáním značky.',
          'Napiš !concentration bez výběru a otevře se nastavení.',
        ],
      },
      concentrating: {
        heading: 'Soustředění',
        points: [
          'Když uvedeš jiné kouzlo, soustředění se přepne na něj, stejně jako při seslání nového kouzla vyžadujícího soustředění.',
          'Když na žeton ručně přidáš značku, soustředění začne bez kouzla; sundáním značky nebo smazáním žetonu skončí.',
          'Nový propojený žeton soustředící se postavy dostane značku a vložený žeton se značkou se začne sledovat.',
          'Žetony jedné postavy s propojenou lištou životů sdílejí soustředění. Nepropojené žetony, třeba smečka goblinů z jednoho deníku, se soustředí každý zvlášť.',
          'Když soustředění začne, přepne se nebo skončí, všichni uvidí zprávu, pokud Posílat připomínky neříká jinak.',
        ],
      },
      saves: {
        heading: 'Záchranné hody na soustředění',
        points: [
          'SO je 10, nebo polovina utrpěného zranění, podle toho, co je vyšší, nejvýše SO 30.',
          'Oprava se bere z deníku postavy podle nastavení Atribut bonusu; chybějící hodnota se počítá jako 0.',
          'Automatický hod hází okamžitě. Když je vypnutý, má připomínka tlačítka Hodit a Výhoda pro hráče nebo PJ.',
          'Neúspěšný záchranný hod ukončí soustředění. Je-li zapnuto Konec při 0 životů, soustředění skončí bez hodu, jakmile žeton klesne na 0 životů.',
          'Nabídka výhod dává postavě výhodu na automatické hody, stejně jako odbornost Válečný sesilatel.',
        ],
      },
      automatic: {
        heading: 'Kouzla seslaná z deníku',
        points: [
          'Když je zapnutá Automatická značka, žeton dostane značku, jakmile je z deníku D&D 5e 2014 (OGL) nebo 2024 sesláno kouzlo vyžadující soustředění.',
          'Označí se žetony sesilatele na stránce, kterou si prohlíží; když tam žádné nejsou, tak žetony na kterékoli stránce.',
          'Počítají se jen karty od PJ, jiného Modu nebo některého z hráčů postavy. Nové seslání stejného kouzla nic nemění.',
          'Karta D&D 2024, která soustředění jen zmiňuje v textu, třeba odbornost Válečný sesilatel, může zahájit soustředění, ale nikdy nenahradí kouzlo.',
          'Deníky D&D 2024 mohou vyžadovat API server Experimental. Zapni Ladicí režim a uvidíš, proč bylo či nebylo kouzlo rozpoznáno.',
        ],
      },
      players: {
        heading: 'Hráči',
        points: [
          'Hráči mohou zahájit a ukončit soustředění u žetonů, které ovládají, a používat tlačítka Hodit a Výhoda u svých záchranných hodů.',
          'Když je Posílat připomínky nastaveno na Postava, zprávy se šeptají hráčům postavy a PJ.',
        ],
      },
      commands: {
        heading: 'Příkazy',
        intro: 'Tyto příkazy mohou posílat i jiné Mody, například ScriptCards.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        intro:
          'Nastavení změníš tlačítky na kartě nastavení nebo příkazem config <key>|<value>. Některá lze nastavit i na stránce Modu.',
        colKey: 'Klíč',
        colName: 'Název',
        colDesc: 'Co dělá',
      },
      upgrading: {
        heading: 'Přechod z verze 1.0',
        points: [
          'Nastavení, seznam výhod i všechny příkazy dál fungují.',
          'Zprávy teď oznamují, kdy soustředění skončí a na které kouzlo.',
          'Žetony, které už značku mají, se při spuštění převezmou.',
        ],
      },
      troubleshooting: {
        heading: 'Řešení problémů',
        points: [
          'Při poklesu životů se nehází: zkontroluj, že žeton má značku a že Lišta životů je ta lišta, kterou jsi změnil. Zranění z jiných Modů, například AlterBars, se zachytí do 2 sekund od jejich příkazu.',
          'Oprava je 0: porovnej nastavení Atribut bonusu s deníkem postavy.',
          'Kouzla seslaná z deníku se nerozpoznají: zapni Ladicí režim, sešli kouzlo znovu a přečti si konzoli API.',
          'Dvě postavy mají stejné jméno: rozpoznávání použije první shodu. Dej postavám jedinečná jména.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Concentration je přeložen do níže uvedených jazyků. Vyber jeden v nastavení Jazyk.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Název v jazyce',
        switch: 'Kliknutím na kód přepneš na daný jazyk.',
      },
      credits: {
        heading: 'Poděkování',
        original: 'Původní Mod:',
        maintainer: 'Správce:',
        support: 'Chyby a nápady hlas na fóru Modů Roll20 nebo na GitHubu.',
      },
      footer: 'Tlačítka pro všechny akce jsou v podkladu „{deck}“.',
    },
  };

  const TRANSLATION$j = {
    titles: {
      menu: 'Indstillinger for koncentration',
      help: 'Kommandoer for koncentration',
      status: 'Hvem koncentrerer sig?',
      advantage: 'Fordel på koncentrationsslag',
      reset: 'Nulstil koncentration',
      concentration: 'Koncentration',
      save: 'Redningsslag for koncentration',
      check: 'Koncentrationsslag',
    },
    welcome: {
      body: 'Concentration {version} er klar. Vælg en besværgelseskasters token, og skriv {command} med navnet på en besværgelse for at komme i gang. Indstillingerne finder du i menuen.',
    },
    ready: {
      body: 'Concentration {version} er klar.',
      hint: 'Slå »{setting}« til under Indstillinger for at få en kort klar-besked, hver gang API-sandboxen starter.',
    },
    messages: {
      migrated:
        'Opgraderet fra version 1.0. Dine indstillinger og fordelslisten er bevaret, og dine gamle makroer virker stadig.',
      reconciled:
        'Synkroniseret med kortet: {added} koncentrerende tokens fundet, {dropped} gamle poster fjernet.',
      settingChanged: '{setting} er nu {value}.',
      confirmReset:
        'Sæt alle indstillinger tilbage til standard og ryd fordelslisten? Koncentrationsmarkører på kortet bliver.',
      reset: 'Indstillingerne er sat tilbage til standard.',
      journal: 'Handouts genopbygget: {help} og {deck}.',
    },
    notices: {
      started: '{name} koncentrerer sig nu om {spell}.',
      startedNoSpell: '{name} koncentrerer sig nu.',
      switched:
        '{name} holder op med at koncentrere sig om {old} og koncentrerer sig nu om {spell}.',
      switchedNoSpell: '{name} koncentrerer sig nu.',
      ended: '{name} koncentrerer sig ikke længere om {spell}.',
      endedNoSpell: '{name} koncentrerer sig ikke længere.',
      lost: '{name} mister koncentrationen om {spell}.',
      lostNoSpell: '{name} mister koncentrationen.',
      kept: '{name} holder koncentrationen om {spell}.',
      keptNoSpell: '{name} holder koncentrationen.',
      zeroHp: '{name} falder til 0 livspoint og mister koncentrationen om {spell}.',
      zeroHpNoSpell: '{name} falder til 0 livspoint og mister koncentrationen.',
      checkNeeded:
        '{name} skal slå et redningsslag på Konstitution for at holde koncentrationen: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Modifikator',
      roll: 'Slag',
      advantageRoll: '{first} og {second} (fordel)',
      success: 'Succes',
      failure: 'Fiasko',
    },
    menu: {
      concentratingCount: 'Koncentrerer sig nu: {count}',
      settings: 'Indstillinger',
      footer:
        'Skriv {command} for at komme tilbage hertil. Alle knapper findes også i handoutet »{deck}«.',
    },
    status: {
      none: 'Ingen koncentrerer sig.',
    },
    advantage: {
      intro:
        'Karakterer, der står på Til, slår deres koncentrationsslag med fordel, som med featen War Caster. Det gælder de automatiske redningsslag.',
      none: 'Der er ingen karakterer i dette spil.',
    },
    buttons: {
      roll: 'Slå',
      advantage: 'Fordel',
      status: 'Status',
      advantageMenu: 'Fordelsmenu',
      help: 'Hjælp',
      reset: 'Nulstil',
      confirmReset: 'Nulstil indstillinger',
      end: 'Afslut',
      menu: 'Menu',
      concentrate: 'Koncentrér om…',
      toggle: 'Til/fra',
      journal: 'Genopbyg handouts',
      deck: 'Kommandopanel',
      hideReady: 'Skjul ved indlæsning',
    },
    prompts: {
      spell: 'Besværgelse',
    },
    values: {
      on: 'Til',
      off: 'Fra',
      bar: 'Bjælke {bar}',
      unnamed: 'Unavngivet',
      sendTo: {
        everyone: 'Alle',
        character: 'Karakter',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Basis',
        detailed: 'Detaljeret',
      },
    },
    settings: {
      language: {
        label: 'Sprog',
        desc: 'Sproget i chatbeskeder og handouts.',
      },
      command: {
        label: 'Kommando',
        desc: 'Chatkommandoen uden »!«. Makroer fra version 1.0 bruger concentration.',
      },
      statusmarker: {
        label: 'Statusmarkør',
        desc: 'Den tokenmarkør, der viser koncentration. Egne tokenmarkører kan også bruges.',
      },
      bar: {
        label: 'HP-bjælke',
        desc: 'Den tokenbjælke, der holder livspointene. Skade på den kræver et koncentrationsslag.',
      },
      send_reminder_to: {
        label: 'Send påmindelse til',
        desc: 'Hvem der ser koncentrationsbeskeder og redningsslag: alle, GM eller karakterens spillere (GM får en kopi).',
      },
      auto_add_concentration_marker: {
        label: 'Auto-markør',
        desc: 'Sæt markøren på, når en koncentrationsbesværgelse kastes fra et ark.',
        hint: 'Ark til D&D 5e 2014 (OGL) og 2024.',
      },
      auto_roll_save: {
        label: 'Auto-redningsslag',
        desc: 'Slå redningsslaget, så snart en koncentrerende token tager skade. Når den er slået fra, har påmindelsen knapperne Slå og Fordel.',
      },
      show_roll_button: {
        label: 'Slå-knapper',
        desc: 'Tilføj knapperne Slå og Fordel til påmindelsen, når Auto-redningsslag er slået fra.',
      },
      end_at_zero: {
        label: 'Afslut ved 0 HP',
        desc: 'Afslut koncentrationen uden redningsslag, når en token falder til 0 livspoint.',
      },
      bonus_attribute: {
        label: 'Bonusattribut',
        desc: 'Den arkattribut, der lægges til koncentrationsslag. constitution_save_mod virker på ark til D&D 5e 2014 og 2024.',
      },
      debug: {
        label: 'Fejlsøgning',
        desc: 'Skriv noter om genkendelse af besværgelser og redningsslag i API-konsollen, til supporthenvendelser.',
      },
      support_mode: {
        label: 'Supporttilstand',
        desc: 'Hvor meget Fejlsøgning skriver: Basis (kort) eller Detaljeret.',
      },
      showReadyMessage: {
        label: 'Vis klar-beskeden ved indlæsning',
        desc: 'Hvisk en kort besked med knapperne Menu, Hjælp og Status til GM, hver gang API-sandboxen starter.',
      },
    },
    help: {
      menu: 'Uden noget valgt (GM): åbn indstillingerne. Med valgte tokens: start eller afslut koncentration.',
      toggle:
        'Lad de valgte tokens koncentrere sig om en besværgelse. Nævn en anden besværgelse for at skifte; kør kommandoen igen for at afslutte.',
      end: 'Afslut koncentrationen for de valgte tokens.',
      status: 'Vis, hvem der koncentrerer sig, med Afslut-knapper.',
      config: 'Skift en indstilling, for eksempel config auto_roll_save|false.',
      advantageMenu: 'Vælg, hvilke karakterer slår koncentrationsslag med fordel.',
      toggleAdvantage: 'Slå fordel til eller fra for én karakter.',
      roll: 'Slå et redningsslag med en påmindelses Slå- eller Fordel-knap.',
      journal: 'Genopbyg handoutene Hjælp og Kommandopanel.',
      reset: 'Sæt alle indstillinger tilbage til standard.',
      help: 'Vis denne liste.',
      footer: 'Den fulde vejledning er i handoutet »{help}«; knapperne er i handoutet »{deck}«.',
      playerFooter: 'Vælg din token først.',
    },
    errors: {
      noSelection: 'Vælg en token først.',
      notYours: 'Du kan kun ændre koncentration for tokens, du styrer.',
      gmOnly: 'Kun GM kan bruge den kommando.',
      notConcentrating: 'Den token koncentrerer sig ikke.',
      unknownSetting: 'Der er ingen indstilling ved navn »{key}«.',
      badSettingValue: '»{value}« er ikke en gyldig værdi for {key}.',
      rollExpired: 'Den knap er udløbet.',
      unknownCharacter: 'Den karakter findes ikke længere.',
      internal: 'Noget gik galt. Detaljerne står i API-konsollen.',
    },
    hints: {
      noSelection: 'Vælg besværgelseskasterens token, og kør så kommandoen igen.',
      rollExpired:
        'Knapper virker én gang og i 10 minutter. Giv tokenen skade igen for at få en ny.',
      unknownSetting: 'Skriv kommandoen uden noget valgt for at se indstillingerne.',
    },
    warnings: {
      unknownMarker:
        'Statusmarkøren »{marker}« er ikke en af dette spils markører. Vælg en anden i indstillingerne.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      selected: 'Valgte tokens',
      selectedDesc: 'Vælg besværgelseskasterens token først.',
      table: 'Ved bordet',
      tableDesc: 'Se, hvem der koncentrerer sig, og hvem der har fordel på deres redningsslag.',
      tools: 'Værktøjer',
      toolsDesc: 'Indstillinger, kommandolisten og handoutene.',
      footer: 'Den fulde vejledning er i handoutet »{help}«.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Koncentrationsmarkører, påmindelser og redningsslag til D&D 5e',
      overview: {
        heading: 'Overblik',
        body: 'Concentration holder styr på, hvem der koncentrerer sig om hvilken besværgelse. Den sætter en markør på besværgelseskasterens token, slår (eller beder om) et redningsslag på Konstitution, når den token tager skade, og giver gruppen besked, når koncentrationen slutter.',
      },
      quickStart: {
        heading: 'Kom hurtigt i gang',
        steps: [
          'Vælg besværgelseskasterens token, og skriv !concentration efterfulgt af besværgelsen, for eksempel !concentration Bless.',
          'Ændr tokenens livspoint i dens bjælkeboble. Der slås et redningsslag mod DC 10, eller halvdelen af skaden, hvis det er højere.',
          'Kør den samme kommando igen, eller fjern markøren, for at afslutte koncentrationen.',
          'Skriv !concentration uden noget valgt for at åbne indstillingerne.',
        ],
      },
      concentrating: {
        heading: 'Koncentration',
        points: [
          'Nævner du en anden besværgelse, flyttes koncentrationen til den, ligesom når man kaster en ny koncentrationsbesværgelse.',
          'Sætter du markøren på en token med hånden, starter koncentration uden besværgelse; fjerner du den, eller sletter du tokenen, slutter den.',
          'En ny forbundet token for en karakter, der koncentrerer sig, får markøren, og en indsat token med markøren bliver fulgt.',
          'Tokens for én karakter med en forbundet livspointbjælke deler koncentration. Uforbundne tokens, såsom en flok goblins fra ét ark, koncentrerer sig hver for sig.',
          'Alle ser en besked, når koncentration starter, skifter eller slutter, medmindre Send påmindelse til siger noget andet.',
        ],
      },
      saves: {
        heading: 'Koncentrationsslag',
        points: [
          'DC er 10 eller halvdelen af den modtagne skade, alt efter hvad der er højest, op til DC 30.',
          'Modifikatoren kommer fra Bonusattribut på karakterens ark; en manglende værdi tæller som 0.',
          'Auto-redningsslag slår med det samme. Når den er slået fra, har påmindelsen knapperne Slå og Fordel til spilleren eller GM.',
          'Et mislykket redningsslag afslutter koncentrationen. Er Afslut ved 0 HP slået til, slutter koncentrationen uden redningsslag, når tokenen falder til 0 livspoint.',
          'Fordelsmenu giver en karakter fordel på automatiske redningsslag, som featen War Caster gør.',
        ],
      },
      automatic: {
        heading: 'Besværgelser kastet fra et ark',
        points: [
          'Er Auto-markør slået til, får tokenen markøren, når en koncentrationsbesværgelse kastes fra et ark til D&D 5e 2014 (OGL) eller 2024.',
          'Besværgelseskasterens tokens på den side, de ser på, får markøren; er der ingen, får tokens på en vilkårlig side den.',
          'Kun kort fra GM, en anden Mod eller en af karakterens spillere tæller. At kaste den samme besværgelse igen ændrer intet.',
          'Et kort fra D&D 2024, der kun nævner koncentration i teksten, såsom featen War Caster, kan starte koncentration, men erstatter aldrig en besværgelse.',
          'Ark til D&D 2024 kan kræve Experimental API-serveren. Slå Fejlsøgning til for at se, hvorfor en besværgelse blev eller ikke blev genkendt.',
        ],
      },
      players: {
        heading: 'Spillere',
        points: [
          'Spillere kan starte og afslutte koncentration for tokens, de styrer, og bruge knapperne Slå og Fordel på deres egne redningsslag.',
          'Når Send påmindelse til står på Karakter, hviskes beskeder til karakterens spillere og til GM.',
        ],
      },
      commands: {
        heading: 'Kommandoer',
        intro: 'Andre Mods, såsom ScriptCards, kan også sende disse kommandoer.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        intro:
          'Skift indstillinger med knapperne på indstillingskortet eller med config <key>|<value>. Nogle kan også sættes på Mod’ens side.',
        colKey: 'Nøgle',
        colName: 'Navn',
        colDesc: 'Hvad den gør',
      },
      upgrading: {
        heading: 'Opgradering fra version 1.0',
        points: [
          'Indstillinger, fordelslisten og alle kommandoer virker stadig.',
          'Beskeder fortæller nu, hvornår koncentrationen slutter, og om hvilken besværgelse.',
          'Tokens, der allerede har markøren, bliver fundet ved opstart.',
        ],
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'Intet redningsslag, når livspointene falder: tjek, at tokenen har markøren, og at HP-bjælke er den bjælke, du ændrede. Skade fra andre Mods, såsom AlterBars, opdages inden for 2 sekunder efter deres kommando.',
          'Modifikatoren er 0: tjek Bonusattribut mod karakterens ark.',
          'Besværgelser kastet fra arket bliver ikke genkendt: slå Fejlsøgning til, kast besværgelsen igen, og læs API-konsollen.',
          'To karakterer har samme navn: genkendelsen bruger det første match. Giv karaktererne unikke navne.',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Concentration er oversat til sprogene nedenfor. Vælg et med indstillingen Sprog.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Navn på sproget',
        switch: 'Klik på en kode for at skifte til det sprog.',
      },
      credits: {
        heading: 'Tak',
        original: 'Oprindelig Mod af',
        maintainer: 'Vedligeholdt af',
        support: 'Rapportér fejl og idéer på Roll20’s Mod-forum eller på GitHub.',
      },
      footer: 'Knapper til alle handlinger findes i handoutet »{deck}«.',
    },
  };

  const TRANSLATION$i = {
    titles: {
      menu: 'Instellingen voor concentratie',
      help: 'Commando’s voor concentratie',
      status: 'Wie concentreert zich?',
      advantage: 'Voordeel op concentratieworpen',
      reset: 'Concentratie resetten',
      concentration: 'Concentratie',
      save: 'Reddingsworp voor concentratie',
      check: 'Concentratieworp',
    },
    welcome: {
      body: 'Concentration {version} is klaar. Selecteer om te beginnen het token van een spreukwerper en typ {command} met de naam van een spreuk. In het menu vind je de instellingen.',
    },
    ready: {
      body: 'Concentration {version} is klaar.',
      hint: 'Wil je elke keer dat de API-sandbox start een kort klaar-bericht zien? Zet dan “{setting}” aan bij Instellingen.',
    },
    messages: {
      migrated:
        'Bijgewerkt vanaf versie 1.0. Je instellingen en de voordeellijst zijn bewaard, en je oude macro’s werken nog steeds.',
      reconciled:
        'Gelijkgetrokken met de kaart: {added} concentrerende tokens gevonden, {dropped} oude vermeldingen verwijderd.',
      settingChanged: '{setting} staat nu op {value}.',
      confirmReset:
        'Alle instellingen terugzetten naar de standaardwaarden en de voordeellijst leegmaken? Concentratiemarkers op de kaart blijven staan.',
      reset: 'Instellingen teruggezet naar de standaardwaarden.',
      journal: 'Handouts opnieuw gemaakt: {help} en {deck}.',
    },
    notices: {
      started: '{name} concentreert zich nu op {spell}.',
      startedNoSpell: '{name} concentreert zich nu.',
      switched: '{name} stopt de concentratie op {old} en concentreert zich nu op {spell}.',
      switchedNoSpell: '{name} concentreert zich nu.',
      ended: '{name} concentreert zich niet meer op {spell}.',
      endedNoSpell: '{name} concentreert zich niet meer.',
      lost: '{name} verliest de concentratie op {spell}.',
      lostNoSpell: '{name} verliest de concentratie.',
      kept: '{name} houdt de concentratie op {spell} vast.',
      keptNoSpell: '{name} houdt de concentratie vast.',
      zeroHp: '{name} zakt naar 0 hitpoints en verliest de concentratie op {spell}.',
      zeroHpNoSpell: '{name} zakt naar 0 hitpoints en verliest de concentratie.',
      checkNeeded:
        '{name} moet een Constitutie-reddingsworp doen om geconcentreerd te blijven: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Modifier',
      roll: 'Worp',
      advantageRoll: '{first} en {second} (voordeel)',
      success: 'Gelukt',
      failure: 'Mislukt',
    },
    menu: {
      concentratingCount: 'Nu geconcentreerd: {count}',
      settings: 'Instellingen',
      footer: 'Typ {command} om hier terug te komen. Elke knop staat ook in de handout “{deck}”.',
    },
    status: {
      none: 'Niemand concentreert zich.',
    },
    advantage: {
      intro:
        'Personages die op Aan staan, doen hun concentratieworpen met voordeel, zoals met de feat War Caster. Dit geldt voor automatisch gegooide reddingsworpen.',
      none: 'Er zijn geen personages in dit spel.',
    },
    buttons: {
      roll: 'Gooien',
      advantage: 'Voordeel',
      status: 'Status',
      advantageMenu: 'Voordeelmenu',
      help: 'Help',
      reset: 'Resetten',
      confirmReset: 'Instellingen resetten',
      end: 'Stoppen',
      menu: 'Menu',
      concentrate: 'Concentreren op…',
      toggle: 'Aan/uit',
      journal: 'Handouts opnieuw maken',
      deck: 'Command Deck',
      hideReady: 'Verbergen bij laden',
    },
    prompts: {
      spell: 'Spreuk',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
      bar: 'Balk {bar}',
      unnamed: 'Naamloos',
      sendTo: {
        everyone: 'Iedereen',
        character: 'Personage',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Basis',
        detailed: 'Uitgebreid',
      },
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'De taal van chatberichten en handouts.',
      },
      command: {
        label: 'Commando',
        desc: 'Het chatcommando, zonder de “!”. Macro’s uit versie 1.0 gebruiken concentration.',
      },
      statusmarker: {
        label: 'Statusmarker',
        desc: 'De tokenmarker die concentratie aangeeft. Eigen tokenmarkers kunnen ook.',
      },
      bar: {
        label: 'HP-balk',
        desc: 'De tokenbalk met de hitpoints. Schade daarop vraagt om een concentratieworp.',
      },
      send_reminder_to: {
        label: 'Herinnering naar',
        desc: 'Wie concentratieberichten en reddingsworpen ziet: iedereen, de GM of de spelers van het personage (de GM krijgt een kopie).',
      },
      auto_add_concentration_marker: {
        label: 'Marker automatisch',
        desc: 'Zet de marker neer als een concentratiespreuk vanaf een sheet wordt gecast.',
        hint: 'Sheets voor D&D 5e 2014 (OGL) en 2024.',
      },
      auto_roll_save: {
        label: 'Worp automatisch',
        desc: 'Gooi de reddingsworp zodra een concentrerend token schade krijgt. Staat dit uit, dan heeft de herinnering de knoppen Gooien en Voordeel.',
      },
      show_roll_button: {
        label: 'Worpknoppen',
        desc: 'Zet de knoppen Gooien en Voordeel in de herinnering als Worp automatisch uit staat.',
      },
      end_at_zero: {
        label: 'Stoppen bij 0 HP',
        desc: 'Stop de concentratie zonder reddingsworp als een token naar 0 hitpoints zakt.',
      },
      bonus_attribute: {
        label: 'Bonusattribuut',
        desc: 'Het sheetattribuut dat bij concentratieworpen wordt opgeteld. constitution_save_mod werkt op sheets voor D&D 5e 2014 en 2024.',
      },
      debug: {
        label: 'Debugmodus',
        desc: 'Schrijf notities over spreukherkenning en reddingsworpen naar de API-console, voor supportvragen.',
      },
      support_mode: {
        label: 'Supportmodus',
        desc: 'Hoeveel Debugmodus schrijft: Basis (kort) of Uitgebreid.',
      },
      showReadyMessage: {
        label: 'Klaar-bericht tonen bij laden',
        desc: 'Fluistert de GM elke keer dat de API-sandbox start een korte kaart met de knoppen Menu, Help en Status.',
      },
    },
    help: {
      menu: 'Zonder selectie (GM): de instellingen openen. Met geselecteerde tokens: concentratie starten of stoppen.',
      toggle:
        'De geselecteerde tokens laten concentreren op een spreuk. Noem een andere spreuk om te wisselen; voer het opnieuw uit om te stoppen.',
      end: 'De concentratie van de geselecteerde tokens stoppen.',
      status: 'Tonen wie zich concentreert, met knoppen Stoppen.',
      config: 'Een instelling wijzigen, bijvoorbeeld config auto_roll_save|false.',
      advantageMenu: 'Kiezen welke personages concentratieworpen met voordeel doen.',
      toggleAdvantage: 'Voordeel voor één personage aan- of uitzetten.',
      roll: 'Een reddingsworp doen via de knop Gooien of Voordeel van een herinnering.',
      journal: 'De handouts Help en Command Deck opnieuw maken.',
      reset: 'Alle instellingen terugzetten naar de standaardwaarden.',
      help: 'Deze lijst tonen.',
      footer:
        'De volledige uitleg staat in de handout “{help}”; de knoppen staan in de handout “{deck}”.',
      playerFooter: 'Selecteer eerst je token.',
    },
    errors: {
      noSelection: 'Selecteer eerst een token.',
      notYours: 'Je kunt de concentratie alleen wijzigen voor tokens die je bestuurt.',
      gmOnly: 'Alleen de GM kan dat commando gebruiken.',
      notConcentrating: 'Dat token concentreert zich niet.',
      unknownSetting: 'Er is geen instelling met de naam “{key}”.',
      badSettingValue: '“{value}” is geen geldige waarde voor {key}.',
      rollExpired: 'Die knop is verlopen.',
      unknownCharacter: 'Dat personage bestaat niet meer.',
      internal: 'Er ging iets mis. De details staan in de API-console.',
    },
    hints: {
      noSelection: 'Selecteer het token van de spreukwerper en voer het commando opnieuw uit.',
      rollExpired:
        'Knoppen werken één keer en 10 minuten lang. Breng het token opnieuw schade toe voor een nieuwe knop.',
      unknownSetting: 'Typ het commando zonder selectie om de instellingen te zien.',
    },
    warnings: {
      unknownMarker:
        'De statusmarker “{marker}” is geen marker van dit spel. Kies een andere bij de instellingen.',
    },
    deck: {
      subtitle: 'Command Deck',
      selected: 'Geselecteerde tokens',
      selectedDesc: 'Selecteer eerst het token van de spreukwerper.',
      table: 'Aan tafel',
      tableDesc: 'Zie wie zich concentreert en wie voordeel heeft op de reddingsworpen.',
      tools: 'Hulpmiddelen',
      toolsDesc: 'Instellingen, de lijst met commando’s en de handouts.',
      footer: 'De volledige uitleg staat in de handout “{help}”.',
    },
    handout: {
      versionLabel: 'Versie',
      subtitle: 'Concentratiemarkers, herinneringen en reddingsworpen voor D&D 5e',
      overview: {
        heading: 'Overzicht',
        body: 'Concentration houdt bij wie zich op welke spreuk concentreert. Het zet een marker op het token van de spreukwerper, gooit een Constitutie-reddingsworp (of vraagt erom) als dat token schade krijgt, en laat de groep weten wanneer de concentratie eindigt.',
      },
      quickStart: {
        heading: 'Snel aan de slag',
        steps: [
          'Selecteer het token van de spreukwerper en typ !concentration gevolgd door de spreuk, bijvoorbeeld !concentration Bless.',
          'Verander de hitpoints van het token in de bel van zijn balk. Er wordt een reddingsworp gegooid tegen DC 10, of de helft van de schade als dat hoger is.',
          'Voer hetzelfde commando opnieuw uit, of haal de marker weg, om de concentratie te stoppen.',
          'Typ !concentration zonder selectie om de instellingen te openen.',
        ],
      },
      concentrating: {
        heading: 'Concentreren',
        points: [
          'Noem je een andere spreuk, dan gaat de concentratie naar die spreuk over, net als wanneer je een nieuwe concentratiespreuk cast.',
          'Zet je de marker met de hand op een token, dan begint de concentratie zonder spreuk; haal je de marker weg of verwijder je het token, dan stopt ze.',
          'Een nieuw gekoppeld token van een concentrerend personage krijgt de marker, en een geplakt token met de marker wordt gevolgd.',
          'Tokens van één personage met een gekoppelde hitpointbalk delen de concentratie. Niet-gekoppelde tokens, zoals een groep goblins van één sheet, concentreren zich elk apart.',
          'Iedereen ziet een bericht als de concentratie begint, wisselt of eindigt, tenzij Herinnering naar iets anders zegt.',
        ],
      },
      saves: {
        heading: 'Concentratieworpen',
        points: [
          'De DC is 10 of de helft van de opgelopen schade, welke van de twee hoger is, tot maximaal DC 30.',
          'De modifier komt uit het Bonusattribuut op de sheet van het personage; een ontbrekende waarde telt als 0.',
          'Worp automatisch gooit meteen. Staat dit uit, dan heeft de herinnering de knoppen Gooien en Voordeel voor de speler of de GM.',
          'Een mislukte reddingsworp stopt de concentratie. Staat Stoppen bij 0 HP aan, dan stopt de concentratie zonder reddingsworp zodra het token op 0 hitpoints komt.',
          'Het Voordeelmenu geeft een personage voordeel op automatische reddingsworpen, zoals de feat War Caster doet.',
        ],
      },
      automatic: {
        heading: 'Spreuken vanaf een sheet',
        points: [
          'Met Marker automatisch aan zet het casten van een concentratiespreuk vanaf een sheet voor D&D 5e 2014 (OGL) of 2024 de marker neer.',
          'De tokens van de spreukwerper op de pagina die hij bekijkt krijgen de marker; zijn daar geen, dan de tokens op een willekeurige pagina.',
          'Alleen kaarten van de GM, een andere Mod of een van de spelers van het personage tellen mee. Dezelfde spreuk opnieuw casten verandert niets.',
          'Een kaart uit D&D 2024 die concentratie alleen in de tekst noemt, zoals de feat War Caster, kan concentratie starten maar vervangt nooit een spreuk.',
          'Sheets voor D&D 2024 hebben mogelijk de Experimental API-server nodig. Zet Debugmodus aan om te zien waarom een spreuk wel of niet werd herkend.',
        ],
      },
      players: {
        heading: 'Spelers',
        points: [
          'Spelers kunnen concentratie starten en stoppen voor tokens die ze besturen, en de knoppen Gooien en Voordeel gebruiken bij hun eigen reddingsworpen.',
          'Staat Herinnering naar op Personage, dan worden berichten gefluisterd naar de spelers van het personage en naar de GM.',
        ],
      },
      commands: {
        heading: 'Commando’s',
        intro: 'Andere Mods, zoals ScriptCards, kunnen deze commando’s ook sturen.',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        intro:
          'Wijzig instellingen met de knoppen op de instellingenkaart, of met config <key>|<value>. Sommige kun je ook op de pagina van de Mod instellen.',
        colKey: 'Sleutel',
        colName: 'Naam',
        colDesc: 'Wat het doet',
      },
      upgrading: {
        heading: 'Bijwerken vanaf versie 1.0',
        points: [
          'Instellingen, de voordeellijst en alle commando’s blijven werken.',
          'Berichten zeggen nu wanneer de concentratie eindigt, en op welke spreuk.',
          'Tokens die de marker al hebben, worden bij het starten opgepikt.',
        ],
      },
      troubleshooting: {
        heading: 'Problemen oplossen',
        points: [
          'Geen reddingsworp als de hitpoints dalen: controleer of het token de marker heeft en of HP-balk de balk is die je hebt veranderd. Schade van andere Mods, zoals AlterBars, wordt binnen 2 seconden na hun commando opgemerkt.',
          'De modifier is 0: controleer het Bonusattribuut aan de hand van de sheet van het personage.',
          'Spreuken vanaf de sheet worden niet herkend: zet Debugmodus aan, cast de spreuk opnieuw en lees de API-console.',
          'Twee personages hebben dezelfde naam: de herkenning gebruikt de eerste treffer. Geef personages unieke namen.',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Concentration is vertaald in de talen hieronder. Kies er een met de instelling Taal.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Naam in eigen taal',
        switch: 'Klik op een code om naar die taal over te schakelen.',
      },
      credits: {
        heading: 'Met dank aan',
        original: 'Oorspronkelijke Mod door',
        maintainer: 'Onderhouden door',
        support: 'Meld bugs en ideeën op het Roll20 Mod-forum of op GitHub.',
      },
      footer: 'Knoppen voor elke actie staan in de handout “{deck}”.',
    },
  };

  const TRANSLATION$h = {
    titles: {
      menu: 'Concentration Settings',
      help: 'Concentration Commands',
      status: 'Who Is Concentrating',
      advantage: 'Advantage on Concentration Saves',
      reset: 'Reset Concentration',
      concentration: 'Concentration',
      save: 'Concentration Save',
      check: 'Concentration Check',
    },
    welcome: {
      body: 'Concentration {version} is ready. To start, select a caster’s token and type {command} with any spell name. The menu has the settings.',
    },
    ready: {
      body: 'Concentration {version} is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    messages: {
      migrated:
        'Upgraded from version 1.0. Your settings and advantage list were kept, and your old macros still work.',
      reconciled:
        'Caught up with the map: concentrating tokens found {added}, old entries removed {dropped}.',
      settingChanged: '{setting} is now {value}.',
      confirmReset:
        'Put every setting back to its default and clear the advantage list? Concentration markers on the map stay.',
      reset: 'Settings put back to their defaults.',
      journal: 'Handouts rebuilt: {help} and {deck}.',
    },
    notices: {
      started: '{name} is now concentrating on {spell}.',
      startedNoSpell: '{name} is now concentrating.',
      switched: '{name} stops concentrating on {old} and is now concentrating on {spell}.',
      switchedNoSpell: '{name} is now concentrating.',
      ended: '{name} is no longer concentrating on {spell}.',
      endedNoSpell: '{name} is no longer concentrating.',
      lost: '{name} loses concentration on {spell}.',
      lostNoSpell: '{name} loses concentration.',
      kept: '{name} keeps concentrating on {spell}.',
      keptNoSpell: '{name} keeps concentrating.',
      zeroHp: '{name} drops to 0 hit points and loses concentration on {spell}.',
      zeroHpNoSpell: '{name} drops to 0 hit points and loses concentration.',
      checkNeeded: '{name} must make a Constitution saving throw to keep concentrating: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Modifier',
      roll: 'Roll',
      advantageRoll: '{first} and {second} (advantage)',
      success: 'Success',
      failure: 'Failure',
    },
    menu: {
      concentratingCount: 'Concentrating now: {count}',
      settings: 'Settings',
      footer: 'Type {command} to come back here. Every button is also in the "{deck}" handout.',
    },
    status: {
      none: 'Nobody is concentrating.',
    },
    advantage: {
      intro:
        'Characters set to On roll their concentration saves with advantage, as with the War Caster feat. This applies to automatic saves.',
      none: 'There are no characters in this game.',
    },
    buttons: {
      roll: 'Roll',
      advantage: 'Advantage',
      status: 'Status',
      advantageMenu: 'Advantage Menu',
      help: 'Help',
      reset: 'Reset',
      confirmReset: 'Reset Settings',
      end: 'End',
      menu: 'Menu',
      concentrate: 'Concentrate on…',
      toggle: 'Toggle',
      journal: 'Rebuild Handouts',
      deck: 'Command Deck',
      hideReady: 'Hide at load',
    },
    prompts: {
      spell: 'Spell',
    },
    values: {
      on: 'On',
      off: 'Off',
      bar: 'Bar {bar}',
      unnamed: 'Unnamed',
      sendTo: {
        everyone: 'Everyone',
        character: 'Character',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Basic',
        detailed: 'Detailed',
      },
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'The language of chat messages and handouts.',
      },
      command: {
        label: 'Command',
        desc: 'The chat command, without the "!". Version 1.0 macros use concentration.',
      },
      statusmarker: {
        label: 'Status Marker',
        desc: 'The token marker that shows concentration. Custom token markers can be used.',
      },
      bar: {
        label: 'HP Bar',
        desc: 'The token bar that holds hit points. Damage to it calls for a concentration save.',
      },
      send_reminder_to: {
        label: 'Send Reminder To',
        desc: 'Who sees concentration messages and saves: everyone, the GM, or the character’s players (the GM gets a copy).',
      },
      auto_add_concentration_marker: {
        label: 'Auto Add Con. Marker',
        desc: 'Add the marker when a concentration spell is cast from a sheet.',
        hint: 'D&D 5e 2014 (OGL) and 2024 sheets.',
      },
      auto_roll_save: {
        label: 'Auto Roll Save',
        desc: 'Roll the save as soon as a concentrating token takes damage. When off, the reminder has Roll and Advantage buttons.',
      },
      show_roll_button: {
        label: 'Roll Button',
        desc: 'Add Roll and Advantage buttons to the reminder when Auto Roll Save is off.',
      },
      end_at_zero: {
        label: 'End at 0 HP',
        desc: 'End concentration without a save when a token drops to 0 hit points.',
      },
      bonus_attribute: {
        label: 'Bonus Attribute',
        desc: 'The sheet attribute added to concentration saves. constitution_save_mod works on D&D 5e 2014 and 2024 sheets.',
      },
      debug: {
        label: 'Debug Mode',
        desc: 'Write notes about spell detection and saves to the API console, for support requests.',
      },
      support_mode: {
        label: 'Support Mode',
        desc: 'How much Debug Mode writes: Basic (short) or Detailed.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Status buttons each time the API sandbox starts.',
      },
    },
    help: {
      menu: 'With nothing selected (GM): open the settings. With tokens selected: start or end concentration.',
      toggle:
        'Start concentrating on a spell with the selected tokens. Name a different spell to switch; run it again to end.',
      end: 'End concentration for the selected tokens.',
      status: 'List who is concentrating, with End buttons.',
      config: 'Change a setting, for example config auto_roll_save|false.',
      advantageMenu: 'Choose which characters roll concentration saves with advantage.',
      toggleAdvantage: 'Switch advantage on or off for one character.',
      roll: 'Roll a save from a reminder’s Roll or Advantage button.',
      journal: 'Rebuild the Help and Command Deck handouts.',
      reset: 'Put every setting back to its default.',
      help: 'Show this list.',
      footer: 'Full instructions are in the "{help}" handout; buttons are in the "{deck}" handout.',
      playerFooter: 'Select your token first.',
    },
    errors: {
      noSelection: 'Select a token first.',
      notYours: 'You can only change concentration for tokens you control.',
      gmOnly: 'Only the GM can use that command.',
      notConcentrating: 'That token is not concentrating.',
      unknownSetting: 'There is no setting called "{key}".',
      badSettingValue: '"{value}" is not a valid value for {key}.',
      rollExpired: 'That button has expired.',
      unknownCharacter: 'That character no longer exists.',
      internal: 'Something went wrong. The API console has the details.',
    },
    hints: {
      noSelection: 'Select the caster’s token, then run the command again.',
      rollExpired: 'Buttons work once and for 10 minutes. Damage the token again for a new one.',
      unknownSetting: 'Type the command with nothing selected to see the settings.',
    },
    warnings: {
      unknownMarker:
        'The status marker "{marker}" is not one of this game’s markers. Choose another in the settings.',
    },
    deck: {
      subtitle: 'Command Deck',
      selected: 'Selected Tokens',
      selectedDesc: 'Select the caster’s token first.',
      table: 'The Table',
      tableDesc: 'See who is concentrating, and who has advantage on their saves.',
      tools: 'Tools',
      toolsDesc: 'Settings, the command list and the handouts.',
      footer: 'Full instructions are in the "{help}" handout.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Concentration markers, reminders and saves for D&D 5e',
      overview: {
        heading: 'Overview',
        body: 'Concentration keeps track of who is concentrating on which spell. It puts a marker on the caster’s token, rolls (or asks for) a Constitution save when that token takes damage, and tells the table when concentration ends.',
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          'Select the caster’s token and type !concentration followed by the spell, for example !concentration Bless.',
          'Change the token’s hit points in its bar bubble. A save is rolled at DC 10, or half the damage if that is higher.',
          'Run the same command again, or take the marker off, to end concentration.',
          'Type !concentration with nothing selected to open the settings.',
        ],
      },
      concentrating: {
        heading: 'Concentrating',
        points: [
          'Naming a different spell switches concentration to it, as casting a new concentration spell does.',
          'Putting the marker on a token by hand starts concentration without a spell; taking it off, or deleting the token, ends it.',
          'A new linked token of a concentrating character gets the marker, and a pasted token that carries the marker is tracked.',
          'Tokens of one character with a linked hit point bar share concentration. Unlinked tokens, such as a pack of goblins from one sheet, concentrate on their own.',
          'Everyone sees a message when concentration starts, switches or ends, unless Send Reminder To says otherwise.',
        ],
      },
      saves: {
        heading: 'Concentration saves',
        points: [
          'The DC is 10 or half the damage taken, whichever is higher, up to DC 30.',
          'The modifier comes from the Bonus Attribute on the character’s sheet; a missing value counts as 0.',
          'Auto Roll Save rolls at once. When it is off, the reminder has Roll and Advantage buttons for the player or GM.',
          'A failed save ends concentration. With End at 0 HP on, dropping to 0 hit points ends it without a save.',
          'The Advantage Menu gives a character advantage on automatic saves, as the War Caster feat does.',
        ],
      },
      automatic: {
        heading: 'Spells cast from a sheet',
        points: [
          'With Auto Add Con. Marker on, casting a concentration spell from a D&D 5e 2014 (OGL) or 2024 sheet adds the marker.',
          'The caster’s tokens on the page they are viewing are marked; if there are none, tokens on any page are.',
          'Only cards from the GM, another Mod or one of the character’s players count. Casting the same spell again changes nothing.',
          'A D&D 2024 card that only mentions concentration in its text, such as the War Caster feat, can start concentration but never replaces a spell.',
          'D&D 2024 sheets may need the Experimental API server. Turn on Debug Mode to see why a spell was or was not detected.',
        ],
      },
      players: {
        heading: 'Players',
        points: [
          'Players can start and end concentration for tokens they control, and use Roll and Advantage buttons on their own saves.',
          'With Send Reminder To set to Character, messages are whispered to the character’s players and to the GM.',
        ],
      },
      commands: {
        heading: 'Commands',
        intro: 'Other Mods, such as ScriptCards, can send these commands too.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro:
          'Change settings with the buttons in the settings card, or with config <key>|<value>. Some can also be set on the Mod’s page.',
        colKey: 'Key',
        colName: 'Name',
        colDesc: 'What it does',
      },
      upgrading: {
        heading: 'Upgrading from version 1.0',
        points: [
          'Settings, the advantage list and every command keep working.',
          'Messages now say when concentration ends, and on which spell.',
          'Tokens that already carry the marker are picked up on startup.',
        ],
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'No save when hit points drop: check that the token has the marker and that HP Bar is the bar you changed. Damage from other Mods, such as AlterBars, is noticed within 2 seconds of their command.',
          'The modifier is 0: check the Bonus Attribute against the character’s sheet.',
          'Spells cast from the sheet are not detected: turn on Debug Mode, cast the spell again and read the API console.',
          'Two characters share a name: detection uses the first match. Give characters unique names.',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Concentration is translated into the languages below. Choose one with the Language setting.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
        switch: 'Click a code to switch to that language.',
      },
      credits: {
        heading: 'Credits',
        original: 'Original Mod by',
        maintainer: 'Maintained by',
        support: 'Report bugs and ideas on the Roll20 Mod forum or on GitHub.',
      },
      footer: 'Buttons for every action are in the "{deck}" handout.',
    },
  };

  const TRANSLATION$g = {
    titles: {
      menu: 'Keskittymisen asetukset',
      help: 'Keskittymisen komennot',
      status: 'Kuka keskittyy?',
      advantage: 'Etu keskittymisen pelastusheittoihin',
      reset: 'Keskittymisen nollaus',
      concentration: 'Keskittyminen',
      save: 'Keskittymisen pelastusheitto',
      check: 'Keskittymisheitto',
    },
    welcome: {
      body: 'Concentration {version} on valmis. Aloita valitsemalla loitsijan token ja kirjoittamalla {command} ja minkä tahansa loitsun nimi. Asetukset löytyvät valikosta.',
    },
    ready: {
      body: 'Concentration {version} on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    messages: {
      migrated:
        'Päivitetty versiosta 1.0. Asetuksesi ja etuluettelosi säilyivät, ja vanhat makrosi toimivat yhä.',
      reconciled:
        'Tilanne tarkistettu kartalta: keskittyviä tokeneita löytyi {added}, vanhoja merkintöjä poistettiin {dropped}.',
      settingChanged: '{setting}: nyt {value}.',
      confirmReset:
        'Palautetaanko kaikki asetukset oletuksiin ja tyhjennetäänkö etuluettelo? Kartalla olevat keskittymismerkit jäävät paikoilleen.',
      reset: 'Asetukset palautettiin oletuksiin.',
      journal: 'Monisteet luotiin uudelleen: {help} ja {deck}.',
    },
    notices: {
      started: '{name} keskittyy nyt loitsuun {spell}.',
      startedNoSpell: '{name} keskittyy nyt.',
      switched: '{name} lopettaa keskittymisen loitsuun {old} ja keskittyy nyt loitsuun {spell}.',
      switchedNoSpell: '{name} keskittyy nyt.',
      ended: '{name} ei enää keskity loitsuun {spell}.',
      endedNoSpell: '{name} ei enää keskity.',
      lost: '{name} menettää keskittymisensä loitsuun {spell}.',
      lostNoSpell: '{name} menettää keskittymisensä.',
      kept: '{name} pitää keskittymisensä loitsuun {spell}.',
      keptNoSpell: '{name} pitää keskittymisensä.',
      zeroHp: '{name} putoaa 0 osumapisteeseen ja menettää keskittymisensä loitsuun {spell}.',
      zeroHpNoSpell: '{name} putoaa 0 osumapisteeseen ja menettää keskittymisensä.',
      checkNeeded: '{name} tarvitsee Kestävyyden pelastusheiton pitääkseen keskittymisensä: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Muunnin',
      roll: 'Heitto',
      advantageRoll: '{first} ja {second} (etu)',
      success: 'Onnistui',
      failure: 'Epäonnistui',
    },
    menu: {
      concentratingCount: 'Keskittymässä nyt: {count}',
      settings: 'Asetukset',
      footer:
        'Kirjoita {command} palataksesi tänne. Kaikki painikkeet ovat myös monisteessa ”{deck}”.',
    },
    status: {
      none: 'Kukaan ei keskity.',
    },
    advantage: {
      intro:
        'Hahmot, joiden asetus on Päällä, heittävät keskittymisen pelastusheitot edulla, kuten Sotaloitsija-erikoiskyvyllä. Tämä koskee automaattisesti heitettäviä pelastusheittoja.',
      none: 'Tässä pelissä ei ole hahmoja.',
    },
    buttons: {
      roll: 'Heitä',
      advantage: 'Etu',
      status: 'Tila',
      advantageMenu: 'Etuvalikko',
      help: 'Ohje',
      reset: 'Nollaa',
      confirmReset: 'Nollaa asetukset',
      end: 'Lopeta',
      menu: 'Valikko',
      concentrate: 'Keskity…',
      toggle: 'Vaihda',
      journal: 'Luo monisteet uudelleen',
      deck: 'Komentopaneeli',
      hideReady: 'Piilota latauksessa',
    },
    prompts: {
      spell: 'Loitsu',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
      bar: 'Palkki {bar}',
      unnamed: 'Nimetön',
      sendTo: {
        everyone: 'Kaikki',
        character: 'Hahmo',
        gm: 'Pelinjohtaja',
      },
      supportMode: {
        basic: 'Perus',
        detailed: 'Yksityiskohtainen',
      },
    },
    settings: {
      language: {
        label: 'Kieli',
        desc: 'Chat-viestien ja monisteiden kieli.',
      },
      command: {
        label: 'Komento',
        desc: 'Chat-komento ilman ”!”-merkkiä. Version 1.0 makrot käyttävät komentoa concentration.',
      },
      statusmarker: {
        label: 'Tilamerkki',
        desc: 'Nappulan merkki, joka osoittaa keskittymisen. Myös omia merkkejä voi käyttää.',
      },
      bar: {
        label: 'HP-palkki',
        desc: 'Nappulan palkki, jossa osumapisteet ovat. Siihen osuva vahinko vaatii keskittymisen pelastusheiton.',
      },
      send_reminder_to: {
        label: 'Muistutuksen vastaanottaja',
        desc: 'Kuka näkee keskittymisviestit ja pelastusheitot: kaikki, pelinjohtaja tai hahmon pelaajat (pelinjohtaja saa kopion).',
      },
      auto_add_concentration_marker: {
        label: 'Autom. keskittymismerkki',
        desc: 'Lisää merkin, kun keskittymistä vaativa loitsu loitsitaan hahmolomakkeelta.',
        hint: 'D&D 5e 2014 (OGL)- ja 2024-lomakkeet.',
      },
      auto_roll_save: {
        label: 'Automaattinen pelastusheitto',
        desc: 'Heittää pelastusheiton heti, kun keskittyvä token ottaa vahinkoa. Kun asetus on pois päältä, muistutuksessa on Heitä- ja Etu-painikkeet.',
      },
      show_roll_button: {
        label: 'Heitä-painike',
        desc: 'Lisää muistutukseen Heitä- ja Etu-painikkeet, kun Automaattinen pelastusheitto -asetus on pois päältä.',
      },
      end_at_zero: {
        label: 'Lopeta 0 HP:ssa',
        desc: 'Lopettaa keskittymisen ilman pelastusheittoa, kun token putoaa 0 osumapisteeseen.',
      },
      bonus_attribute: {
        label: 'Bonusattribuutti',
        desc: 'Lomakkeen attribuutti, joka lisätään keskittymisen pelastusheittoihin. constitution_save_mod toimii D&D 5e 2014- ja 2024-lomakkeilla.',
      },
      debug: {
        label: 'Vianetsintätila',
        desc: 'Kirjoittaa API-konsoliin tietoja loitsujen tunnistamisesta ja pelastusheitoista tukipyyntöjä varten.',
      },
      support_mode: {
        label: 'Tukitila',
        desc: 'Kuinka paljon Vianetsintätila kirjoittaa: Perus (lyhyesti) tai Yksityiskohtainen.',
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Kuiskaa pelinjohtajalle lyhyen kortin Valikko-, Ohje- ja Tila-painikkeineen aina, kun API-hiekkalaatikko käynnistyy.',
      },
    },
    help: {
      menu: 'Kun mitään ei ole valittu (pelinjohtaja): avaa asetukset. Kun tokeneita on valittu: aloittaa tai lopettaa keskittymisen.',
      toggle:
        'Aloittaa valittujen tokenien keskittymisen loitsuun. Anna toisen loitsun nimi vaihtaaksesi; suorita uudelleen lopettaaksesi.',
      end: 'Lopettaa valittujen tokenien keskittymisen.',
      status: 'Luettelee keskittyvät Lopeta-painikkeineen.',
      config: 'Muuttaa asetusta, esimerkiksi config auto_roll_save|false.',
      advantageMenu:
        'Avaa valikon, josta valitaan, mitkä hahmot heittävät keskittymisen pelastusheitot edulla.',
      toggleAdvantage: 'Kytkee edun päälle tai pois yhdeltä hahmolta.',
      roll: 'Heittää pelastusheiton muistutuksen Heitä- tai Etu-painikkeesta.',
      journal: 'Luo Ohje- ja Komentopaneeli-monisteet uudelleen.',
      reset: 'Palauttaa kaikki asetukset oletuksiin.',
      help: 'Näyttää tämän luettelon.',
      footer: 'Täydelliset ohjeet ovat monisteessa ”{help}”; painikkeet ovat monisteessa ”{deck}”.',
      playerFooter: 'Valitse ensin tokenisi.',
    },
    errors: {
      noSelection: 'Valitse ensin token.',
      notYours: 'Voit muuttaa keskittymistä vain hallitsemillesi tokeneille.',
      gmOnly: 'Vain pelinjohtaja voi käyttää tätä komentoa.',
      notConcentrating: 'Tämä token ei keskity.',
      unknownSetting: 'Asetusta ”{key}” ei ole.',
      badSettingValue: '”{value}” ei ole kelvollinen arvo asetukselle {key}.',
      rollExpired: 'Tämä painike on vanhentunut.',
      unknownCharacter: 'Tätä hahmoa ei ole enää olemassa.',
      internal: 'Jokin meni pieleen. Tiedot löytyvät API-konsolista.',
    },
    hints: {
      noSelection: 'Valitse loitsijan token ja suorita komento uudelleen.',
      rollExpired:
        'Painikkeet toimivat kerran ja 10 minuutin ajan. Saat uuden aiheuttamalla tokenille vahinkoa uudelleen.',
      unknownSetting: 'Näet asetukset kirjoittamalla komennon, kun mitään ei ole valittu.',
    },
    warnings: {
      unknownMarker:
        'Tilamerkki ”{marker}” ei ole tämän pelin merkkejä. Valitse toinen asetuksista.',
    },
    deck: {
      subtitle: 'Komentopaneeli',
      selected: 'Valitut tokenit',
      selectedDesc: 'Valitse ensin loitsijan token.',
      table: 'Pöydän ääressä',
      tableDesc: 'Katso, kuka keskittyy ja kenellä on etu pelastusheittoihin.',
      tools: 'Työkalut',
      toolsDesc: 'Asetukset, komentoluettelo ja monisteet.',
      footer: 'Täydelliset ohjeet ovat monisteessa ”{help}”.',
    },
    handout: {
      versionLabel: 'Versio',
      subtitle: 'Keskittymismerkit, muistutukset ja pelastusheitot D&D 5e:hen',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'Concentration pitää kirjaa siitä, kuka keskittyy mihinkin loitsuun. Se lisää merkin loitsijan tokeniin, heittää (tai pyytää) Kestävyyden pelastusheiton, kun token ottaa vahinkoa, ja kertoo ryhmälle, kun keskittyminen päättyy.',
      },
      quickStart: {
        heading: 'Pikaopas',
        steps: [
          'Valitse loitsijan token ja kirjoita !concentration ja loitsun nimi, esimerkiksi !concentration Bless.',
          'Muuta tokenin osumapisteitä sen palkin kuplasta. Pelastusheiton DC on 10 tai puolet vahingosta, jos se on suurempi.',
          'Lopeta keskittyminen suorittamalla sama komento uudelleen tai poistamalla merkki.',
          'Avaa asetukset kirjoittamalla !concentration, kun mitään ei ole valittu.',
        ],
      },
      concentrating: {
        heading: 'Keskittyminen',
        points: [
          'Jos annat toisen loitsun nimen, keskittyminen siirtyy siihen, aivan kuin loitsisit uuden keskittymisloitsun.',
          'Jos lisäät merkin tokeniin käsin, keskittyminen alkaa ilman loitsua; jos poistat merkin tai koko tokenin, keskittyminen päättyy.',
          'Keskittyvän hahmon uusi linkitetty token saa merkin, ja liitetty token, jossa merkki on, otetaan seurantaan.',
          'Saman hahmon tokenit, joilla on linkitetty osumapistepalkki, jakavat keskittymisen. Linkittämättömät tokenit, kuten saman lomakkeen goblinlauma, keskittyvät kukin erikseen.',
          'Kaikki näkevät viestin, kun keskittyminen alkaa, vaihtuu tai päättyy, ellei Muistutuksen vastaanottaja -asetus määrää toisin.',
        ],
      },
      saves: {
        heading: 'Keskittymisen pelastusheitot',
        points: [
          'DC on 10 tai puolet saadusta vahingosta, kumpi on suurempi, enintään DC 30.',
          'Muunnin tulee hahmolomakkeelta Bonusattribuutti-asetuksen nimeämästä attribuutista; puuttuva arvo lasketaan nollaksi.',
          'Automaattinen pelastusheitto heittää heti. Kun se on pois päältä, muistutuksessa on Heitä- ja Etu-painikkeet pelaajalle tai pelinjohtajalle.',
          'Epäonnistunut pelastusheitto lopettaa keskittymisen. Kun Lopeta 0 HP:ssa on päällä, keskittyminen päättyy ilman pelastusheittoa, jos token putoaa 0 osumapisteeseen.',
          'Etuvalikko antaa hahmolle edun automaattisiin pelastusheittoihin, kuten Sotaloitsija-erikoiskyky.',
        ],
      },
      automatic: {
        heading: 'Lomakkeelta loitsitut loitsut',
        points: [
          'Kun Autom. keskittymismerkki on päällä, token saa merkin, kun keskittymisloitsu loitsitaan D&D 5e 2014 (OGL)- tai 2024-lomakkeelta.',
          'Merkitään loitsijan tokenit sivulla, jota hahmon pelaajat katsovat; jos siellä ei ole yhtään, merkitään tokenit millä tahansa sivulla.',
          'Vain pelinjohtajan, toisen Modin tai hahmon pelaajan kortit lasketaan. Saman loitsun loitsiminen uudelleen ei muuta mitään.',
          'D&D 2024 -kortti, joka vain mainitsee keskittymisen tekstissään, kuten Sotaloitsija-erikoiskyky, voi aloittaa keskittymisen mutta ei koskaan korvaa loitsua.',
          'D&D 2024 -lomakkeet voivat vaatia Experimental API -palvelimen. Ota Vianetsintätila käyttöön nähdäksesi, miksi loitsu tunnistettiin tai jäi tunnistamatta.',
        ],
      },
      players: {
        heading: 'Pelaajat',
        points: [
          'Pelaajat voivat aloittaa ja lopettaa keskittymisen hallitsemillaan tokeneilla sekä käyttää Heitä- ja Etu-painikkeita omissa pelastusheitoissaan.',
          'Kun Muistutuksen vastaanottaja on Hahmo, viestit kuiskataan hahmon pelaajille ja pelinjohtajalle.',
        ],
      },
      commands: {
        heading: 'Komennot',
        intro: 'Myös muut Modit, kuten ScriptCards, voivat lähettää näitä komentoja.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        intro:
          'Muuta asetuksia asetuskortin painikkeilla tai komennolla config <key>|<value>. Osan voi asettaa myös Modin sivulla.',
        colKey: 'Avain',
        colName: 'Nimi',
        colDesc: 'Mitä se tekee',
      },
      upgrading: {
        heading: 'Päivitys versiosta 1.0',
        points: [
          'Asetukset, etuluettelo ja kaikki komennot toimivat edelleen.',
          'Viestit kertovat nyt, milloin keskittyminen päättyy ja mihin loitsuun.',
          'Nappulat, joissa merkki jo on, otetaan seurantaan käynnistyksessä.',
        ],
      },
      troubleshooting: {
        heading: 'Vianmääritys',
        points: [
          'Pelastusheittoa ei tule, kun osumapisteet laskevat: tarkista, että tokenissa on merkki ja että HP-palkki on se palkki, jota muutit. Muiden Modien, kuten AlterBarsin, aiheuttama vahinko huomataan 2 sekunnin kuluessa niiden komennosta.',
          'Muunnin on 0: vertaa Bonusattribuutti-asetusta hahmolomakkeeseen.',
          'Lomakkeelta loitsittuja loitsuja ei tunnisteta: ota Vianetsintätila käyttöön, loitsi loitsu uudelleen ja lue API-konsoli.',
          'Kahdella hahmolla on sama nimi: tunnistus käyttää ensimmäistä osumaa. Anna hahmoille yksilölliset nimet.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Concentration on käännetty alla oleville kielille. Valitse kieli Kieli-asetuksella.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Nimi omalla kielellä',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      },
      credits: {
        heading: 'Kiitokset',
        original: 'Alkuperäisen Modin tekijä',
        maintainer: 'Ylläpitäjä',
        support: 'Ilmoita virheistä ja ideoista Roll20:n Mod-foorumilla tai GitHubissa.',
      },
      footer: 'Painikkeet jokaiselle toiminnolle ovat monisteessa ”{deck}”.',
    },
  };

  const TRANSLATION$f = {
    titles: {
      menu: 'Réglages de Concentration',
      help: 'Commandes de Concentration',
      status: 'Qui se concentre',
      advantage: 'Avantage aux jets de concentration',
      reset: 'Réinitialiser Concentration',
      concentration: 'Concentration',
      save: 'Jet de sauvegarde de concentration',
      check: 'Test de concentration',
    },
    welcome: {
      body: 'Concentration {version} est prêt. Pour commencer, sélectionnez le jeton d’un lanceur de sorts et tapez {command} suivi du nom d’un sort. Le menu donne accès aux réglages.',
    },
    ready: {
      body: 'Concentration {version} est prêt.',
      hint: 'Pour voir une courte carte « prêt » à chaque démarrage du sandbox de l’API, activez « {setting} » dans les Réglages.',
    },
    messages: {
      migrated:
        'Mise à niveau depuis la version 1.0 effectuée. Vos réglages et votre liste d’avantages ont été conservés, et vos anciennes macros fonctionnent toujours.',
      reconciled:
        'Synchronisé avec la carte : jetons en concentration trouvés : {added} ; anciennes entrées supprimées : {dropped}.',
      settingChanged: '{setting} vaut désormais {value}.',
      confirmReset:
        'Remettre tous les réglages par défaut et vider la liste d’avantages ? Les marqueurs de concentration présents sur la carte restent en place.',
      reset: 'Réglages remis par défaut.',
      journal: 'Documents recréés : {help} et {deck}.',
    },
    notices: {
      started: '{name} se concentre désormais sur {spell}.',
      startedNoSpell: '{name} se concentre désormais.',
      switched: '{name} cesse de se concentrer sur {old} et se concentre désormais sur {spell}.',
      switchedNoSpell: '{name} se concentre désormais.',
      ended: '{name} ne se concentre plus sur {spell}.',
      endedNoSpell: '{name} ne se concentre plus.',
      lost: '{name} perd sa concentration sur {spell}.',
      lostNoSpell: '{name} perd sa concentration.',
      kept: '{name} maintient sa concentration sur {spell}.',
      keptNoSpell: '{name} maintient sa concentration.',
      zeroHp: '{name} tombe à 0 point de vie et perd sa concentration sur {spell}.',
      zeroHpNoSpell: '{name} tombe à 0 point de vie et perd sa concentration.',
      checkNeeded:
        '{name} doit réussir un jet de sauvegarde de Constitution pour maintenir sa concentration : {dc}.',
    },
    save: {
      dc: 'DD',
      dcValue: 'DD {dc}',
      modifier: 'Modificateur',
      roll: 'Jet',
      advantageRoll: '{first} et {second} (avantage)',
      success: 'Réussite',
      failure: 'Échec',
    },
    menu: {
      concentratingCount: 'En concentration : {count}',
      settings: 'Réglages',
      footer:
        'Tapez {command} pour revenir ici. Tous les boutons se trouvent aussi dans le document « {deck} ».',
    },
    status: {
      none: 'Personne ne se concentre.',
    },
    advantage: {
      intro:
        'Les personnages réglés sur Activé effectuent leurs jets de sauvegarde de concentration avec avantage, comme avec le don Mage de guerre. Cela vaut pour les jets automatiques.',
      none: 'Il n’y a aucun personnage dans cette partie.',
    },
    buttons: {
      roll: 'Lancer',
      advantage: 'Avantage',
      status: 'État',
      advantageMenu: 'Menu Avantage',
      help: 'Aide',
      reset: 'Réinitialiser',
      confirmReset: 'Réinitialiser les réglages',
      end: 'Fin',
      menu: 'Menu',
      concentrate: 'Se concentrer sur…',
      toggle: 'Basculer',
      journal: 'Recréer les documents',
      deck: 'Panneau de commandes',
      hideReady: 'Masquer au chargement',
    },
    prompts: {
      spell: 'Sort',
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
      bar: 'Barre {bar}',
      unnamed: 'Sans nom',
      sendTo: {
        everyone: 'Tout le monde',
        character: 'Personnage',
        gm: 'MJ',
      },
      supportMode: {
        basic: 'Basique',
        detailed: 'Détaillé',
      },
    },
    settings: {
      language: {
        label: 'Langue',
        desc: 'La langue des messages du chat et des documents.',
      },
      command: {
        label: 'Commande',
        desc: 'La commande de chat, sans le « ! ». Les macros de la version 1.0 utilisent concentration.',
      },
      statusmarker: {
        label: 'Marqueur d’état',
        desc: 'Le marqueur de jeton qui indique la concentration. Les marqueurs de jeton personnalisés sont acceptés.',
      },
      bar: {
        label: 'Barre de PV',
        desc: 'La barre du jeton qui contient les points de vie. Des dégâts sur cette barre déclenchent un jet de sauvegarde de concentration.',
      },
      send_reminder_to: {
        label: 'Envoyer le rappel à',
        desc: 'Qui voit les messages et les jets de concentration : tout le monde, le MJ ou les joueurs du personnage (le MJ en reçoit une copie).',
      },
      auto_add_concentration_marker: {
        label: 'Marqueur auto. de conc.',
        desc: 'Ajoute le marqueur quand un sort de concentration est lancé depuis une fiche.',
        hint: 'Fiches D&D 5e 2014 (OGL) et 2024.',
      },
      auto_roll_save: {
        label: 'Jet de sauvegarde auto.',
        desc: 'Lance le jet de sauvegarde dès qu’un jeton en concentration subit des dégâts. Sinon, le rappel propose les boutons Lancer et Avantage.',
      },
      show_roll_button: {
        label: 'Bouton de jet',
        desc: 'Ajoute les boutons Lancer et Avantage au rappel quand Jet de sauvegarde auto. est désactivé.',
      },
      end_at_zero: {
        label: 'Fin à 0 PV',
        desc: 'Met fin à la concentration sans jet de sauvegarde quand un jeton tombe à 0 point de vie.',
      },
      bonus_attribute: {
        label: 'Attribut de bonus',
        desc: 'L’attribut de la fiche ajouté aux jets de sauvegarde de concentration. constitution_save_mod fonctionne avec les fiches D&D 5e 2014 et 2024.',
      },
      debug: {
        label: 'Mode débogage',
        desc: 'Écrit des notes sur la détection des sorts et les jets de sauvegarde dans la console de l’API, pour les demandes d’assistance.',
      },
      support_mode: {
        label: 'Mode d’assistance',
        desc: 'Quantité d’informations écrites par Mode débogage : Basique (court) ou Détaillé.',
      },
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: 'Chuchote au MJ une courte carte avec les boutons Menu, Aide et État à chaque démarrage du sandbox de l’API.',
      },
    },
    help: {
      menu: 'Sans sélection (MJ) : ouvre les réglages. Avec des jetons sélectionnés : commence ou termine la concentration.',
      toggle:
        'Les jetons sélectionnés se concentrent sur un sort. Nommez un autre sort pour changer ; relancez la commande pour terminer.',
      end: 'Termine la concentration des jetons sélectionnés.',
      status: 'Liste ceux qui se concentrent, avec des boutons Fin.',
      config: 'Modifie un réglage, par exemple config auto_roll_save|false.',
      advantageMenu:
        'Choisit les personnages qui effectuent leurs jets de sauvegarde de concentration avec avantage.',
      toggleAdvantage: 'Active ou désactive l’avantage pour un personnage.',
      roll: 'Lance un jet de sauvegarde depuis le bouton Lancer ou Avantage d’un rappel.',
      journal: 'Recrée les documents d’aide et le panneau de commandes.',
      reset: 'Remet tous les réglages par défaut.',
      help: 'Affiche cette liste.',
      footer:
        'Les instructions complètes sont dans le document « {help} » ; les boutons sont dans le document « {deck} ».',
      playerFooter: 'Sélectionnez d’abord votre jeton.',
    },
    errors: {
      noSelection: 'Sélectionnez d’abord un jeton.',
      notYours: 'Vous ne pouvez modifier la concentration que des jetons que vous contrôlez.',
      gmOnly: 'Seul le MJ peut utiliser cette commande.',
      notConcentrating: 'Ce jeton n’est pas en concentration.',
      unknownSetting: 'Il n’existe aucun réglage nommé « {key} ».',
      badSettingValue: '« {value} » n’est pas une valeur valide pour {key}.',
      rollExpired: 'Ce bouton a expiré.',
      unknownCharacter: 'Ce personnage n’existe plus.',
      internal: 'Un problème est survenu. La console de l’API donne les détails.',
    },
    hints: {
      noSelection: 'Sélectionnez le jeton du lanceur de sorts, puis relancez la commande.',
      rollExpired:
        'Les boutons ne servent qu’une fois et pendant 10 minutes. Infligez de nouveau des dégâts au jeton pour en obtenir un nouveau.',
      unknownSetting: 'Tapez la commande sans rien sélectionner pour voir les réglages.',
    },
    warnings: {
      unknownMarker:
        'Le marqueur d’état « {marker} » ne fait pas partie des marqueurs de cette partie. Choisissez-en un autre dans les réglages.',
    },
    deck: {
      subtitle: 'Panneau de commandes',
      selected: 'Jetons sélectionnés',
      selectedDesc: 'Sélectionnez d’abord le jeton du lanceur de sorts.',
      table: 'La table',
      tableDesc: 'Voir qui se concentre, et qui a l’avantage à ses jets de sauvegarde.',
      tools: 'Outils',
      toolsDesc: 'Les réglages, la liste des commandes et les documents.',
      footer: 'Les instructions complètes sont dans le document « {help} ».',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Marqueurs, rappels et jets de sauvegarde de concentration pour D&D 5e',
      overview: {
        heading: 'Présentation',
        body: 'Concentration indique qui se concentre sur quel sort. Il place un marqueur sur le jeton du lanceur de sorts, lance (ou demande) un jet de sauvegarde de Constitution quand ce jeton subit des dégâts, et prévient la table quand la concentration prend fin.',
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Sélectionnez le jeton du lanceur de sorts et tapez !concentration suivi du sort, par exemple !concentration Bénédiction.',
          'Modifiez les points de vie du jeton dans la bulle de sa barre. Un jet de sauvegarde est lancé contre un DD de 10, ou de la moitié des dégâts si ce nombre est plus élevé.',
          'Relancez la même commande, ou retirez le marqueur, pour mettre fin à la concentration.',
          'Tapez !concentration sans rien sélectionner pour ouvrir les réglages.',
        ],
      },
      concentrating: {
        heading: 'Se concentrer',
        points: [
          'Nommer un autre sort y transfère la concentration, comme le fait le lancement d’un nouveau sort de concentration.',
          'Poser le marqueur à la main sur un jeton démarre une concentration sans sort ; le retirer, ou supprimer le jeton, y met fin.',
          'Un nouveau jeton lié d’un personnage en concentration reçoit le marqueur, et un jeton collé qui porte le marqueur est suivi.',
          'Les jetons d’un même personnage dont la barre de points de vie est liée partagent la concentration. Les jetons non liés, comme une bande de gobelins issue d’une seule fiche, se concentrent chacun de leur côté.',
          'Tout le monde voit un message quand la concentration commence, change ou prend fin, sauf si Envoyer le rappel à en décide autrement.',
        ],
      },
      saves: {
        heading: 'Jets de sauvegarde de concentration',
        points: [
          'Le DD est égal à 10 ou à la moitié des dégâts subis, selon la valeur la plus élevée, avec un maximum de 30.',
          'Le modificateur vient de l’Attribut de bonus de la fiche du personnage ; une valeur absente compte pour 0.',
          'Jet de sauvegarde auto. lance le jet immédiatement. S’il est désactivé, le rappel propose les boutons Lancer et Avantage au joueur ou au MJ.',
          'Un jet de sauvegarde raté met fin à la concentration. Avec Fin à 0 PV activé, tomber à 0 point de vie y met fin sans jet de sauvegarde.',
          'Le Menu Avantage donne à un personnage l’avantage aux jets de sauvegarde automatiques, comme le don Mage de guerre (War Caster).',
        ],
      },
      automatic: {
        heading: 'Sorts lancés depuis une fiche',
        points: [
          'Avec Marqueur auto. de conc. activé, lancer un sort de concentration depuis une fiche D&D 5e 2014 (OGL) ou 2024 ajoute le marqueur.',
          'Les jetons du lanceur de sorts sur la page qu’il regarde sont marqués ; s’il n’y en a aucun, ceux de n’importe quelle page le sont.',
          'Seules comptent les cartes du MJ, d’un autre Mod ou d’un des joueurs du personnage. Relancer le même sort ne change rien.',
          'Une carte D&D 2024 qui mentionne seulement la concentration dans son texte, comme le don Mage de guerre, peut démarrer une concentration mais ne remplace jamais un sort.',
          'Les fiches D&D 2024 peuvent nécessiter le serveur API Experimental. Activez Mode débogage pour savoir pourquoi un sort a été détecté ou non.',
        ],
      },
      players: {
        heading: 'Joueurs',
        points: [
          'Les joueurs peuvent démarrer et terminer la concentration des jetons qu’ils contrôlent, et utiliser les boutons Lancer et Avantage pour leurs propres jets de sauvegarde.',
          'Avec Envoyer le rappel à réglé sur Personnage, les messages sont chuchotés aux joueurs du personnage et au MJ.',
        ],
      },
      commands: {
        heading: 'Commandes',
        intro: 'D’autres Mods, comme ScriptCards, peuvent aussi envoyer ces commandes.',
        colCommand: 'Commande',
        colDesc: 'Effet',
      },
      settings: {
        heading: 'Réglages',
        intro:
          'Modifiez les réglages avec les boutons de la carte des réglages, ou avec config <key>|<value>. Certains se règlent aussi sur la page du Mod.',
        colKey: 'Clé',
        colName: 'Nom',
        colDesc: 'Effet',
      },
      upgrading: {
        heading: 'Mise à niveau depuis la version 1.0',
        points: [
          'Les réglages, la liste d’avantages et toutes les commandes continuent de fonctionner.',
          'Les messages indiquent désormais quand la concentration prend fin, et sur quel sort.',
          'Les jetons qui portent déjà le marqueur sont repris au démarrage.',
        ],
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          'Pas de jet de sauvegarde quand les points de vie baissent : vérifiez que le jeton porte le marqueur et que Barre de PV correspond à la barre modifiée. Les dégâts infligés par d’autres Mods, comme AlterBars, sont détectés dans les 2 secondes suivant leur commande.',
          'Le modificateur vaut 0 : comparez l’Attribut de bonus avec la fiche du personnage.',
          'Les sorts lancés depuis la fiche ne sont pas détectés : activez Mode débogage, relancez le sort et lisez la console de l’API.',
          'Deux personnages portent le même nom : la détection retient le premier trouvé. Donnez des noms uniques aux personnages.',
        ],
      },
      languages: {
        heading: 'Langues',
        body: 'Concentration est traduit dans les langues ci-dessous. Choisissez-en une avec le réglage Langue.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: 'Nom d’origine',
        switch: 'Cliquez sur un code pour passer à cette langue.',
      },
      credits: {
        heading: 'Crédits',
        original: 'Mod d’origine par',
        maintainer: 'Maintenu par',
        support: 'Signalez bugs et idées sur le forum Mod de Roll20 ou sur GitHub.',
      },
      footer: 'Les boutons de chaque action sont dans le document « {deck} ».',
    },
  };

  const TRANSLATION$e = {
    titles: {
      menu: 'Einstellungen für Konzentration',
      help: 'Befehle für Konzentration',
      status: 'Wer konzentriert sich?',
      advantage: 'Vorteil bei Konzentrationswürfen',
      reset: 'Konzentration zurücksetzen',
      concentration: 'Konzentration',
      save: 'Rettungswurf für Konzentration',
      check: 'Konzentrationswurf',
    },
    welcome: {
      body: 'Concentration {version} ist bereit. Wähle zum Start das Token eines Zauberwirkers aus und tippe {command} mit einem beliebigen Zaubernamen. Im Menü findest du die Einstellungen.',
    },
    ready: {
      body: 'Concentration {version} ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    messages: {
      migrated:
        'Von Version 1.0 aktualisiert. Deine Einstellungen und die Vorteilsliste bleiben erhalten, und deine alten Makros funktionieren weiter.',
      reconciled:
        'Mit der Karte abgeglichen: {added} konzentrierende Tokens gefunden, {dropped} alte Einträge entfernt.',
      settingChanged: '{setting} steht jetzt auf {value}.',
      confirmReset:
        'Alle Einstellungen auf die Standardwerte zurücksetzen und die Vorteilsliste leeren? Konzentrationsmarker auf der Karte bleiben erhalten.',
      reset: 'Einstellungen auf die Standardwerte zurückgesetzt.',
      journal: 'Handouts neu erstellt: {help} und {deck}.',
    },
    notices: {
      started: '{name} konzentriert sich jetzt auf {spell}.',
      startedNoSpell: '{name} konzentriert sich jetzt.',
      switched:
        '{name} beendet die Konzentration auf {old} und konzentriert sich jetzt auf {spell}.',
      switchedNoSpell: '{name} konzentriert sich jetzt.',
      ended: '{name} konzentriert sich nicht mehr auf {spell}.',
      endedNoSpell: '{name} konzentriert sich nicht mehr.',
      lost: '{name} verliert die Konzentration auf {spell}.',
      lostNoSpell: '{name} verliert die Konzentration.',
      kept: '{name} hält die Konzentration auf {spell}.',
      keptNoSpell: '{name} hält die Konzentration.',
      zeroHp: '{name} fällt auf 0 Trefferpunkte und verliert die Konzentration auf {spell}.',
      zeroHpNoSpell: '{name} fällt auf 0 Trefferpunkte und verliert die Konzentration.',
      checkNeeded:
        '{name} muss einen Rettungswurf auf Konstitution ablegen, um die Konzentration zu halten: {dc}.',
    },
    save: {
      dc: 'SG',
      dcValue: 'SG {dc}',
      modifier: 'Modifikator',
      roll: 'Wurf',
      advantageRoll: '{first} und {second} (Vorteil)',
      success: 'Erfolg',
      failure: 'Fehlschlag',
    },
    menu: {
      concentratingCount: 'Konzentrieren sich gerade: {count}',
      settings: 'Einstellungen',
      footer:
        'Tippe {command}, um hierher zurückzukehren. Jede Schaltfläche steht auch im Handout „{deck}“.',
    },
    status: {
      none: 'Niemand konzentriert sich.',
    },
    advantage: {
      intro:
        'Charaktere, die auf „An“ stehen, legen ihre Rettungswürfe für Konzentration mit Vorteil ab, wie mit dem Talent Kriegszauberer. Das gilt für automatisch gewürfelte Rettungswürfe.',
      none: 'In diesem Spiel gibt es keine Charaktere.',
    },
    buttons: {
      roll: 'Würfeln',
      advantage: 'Vorteil',
      status: 'Status',
      advantageMenu: 'Vorteilsmenü',
      help: 'Hilfe',
      reset: 'Zurücksetzen',
      confirmReset: 'Einstellungen zurücksetzen',
      end: 'Beenden',
      menu: 'Menü',
      concentrate: 'Konzentrieren auf…',
      toggle: 'Umschalten',
      journal: 'Handouts neu erstellen',
      deck: 'Command Deck',
      hideReady: 'Beim Laden ausblenden',
    },
    prompts: {
      spell: 'Zauber',
    },
    values: {
      on: 'An',
      off: 'Aus',
      bar: 'Leiste {bar}',
      unnamed: 'Unbenannt',
      sendTo: {
        everyone: 'Alle',
        character: 'Charakter',
        gm: 'SL',
      },
      supportMode: {
        basic: 'Einfach',
        detailed: 'Ausführlich',
      },
    },
    settings: {
      language: {
        label: 'Sprache',
        desc: 'Die Sprache für Chatnachrichten und Handouts.',
      },
      command: {
        label: 'Befehl',
        desc: 'Der Chatbefehl, ohne das „!“. Makros aus Version 1.0 verwenden concentration.',
      },
      statusmarker: {
        label: 'Statusmarker',
        desc: 'Der Marker auf dem Token, der Konzentration anzeigt. Eigene Statusmarker sind möglich.',
      },
      bar: {
        label: 'TP-Leiste',
        desc: 'Die Leiste des Tokens mit den Trefferpunkten. Schaden daran verlangt einen Rettungswurf für Konzentration.',
      },
      send_reminder_to: {
        label: 'Erinnerung senden an',
        desc: 'Wer Konzentrationsnachrichten und Rettungswürfe sieht: alle, die SL oder die Spieler des Charakters (die SL erhält eine Kopie).',
      },
      auto_add_concentration_marker: {
        label: 'Auto-Marker setzen',
        desc: 'Den Marker setzen, wenn ein Konzentrationszauber vom Bogen gewirkt wird.',
        hint: 'Bögen für D&D 5e 2014 (OGL) und 2024.',
      },
      auto_roll_save: {
        label: 'Auto-Rettungswurf',
        desc: 'Den Rettungswurf würfeln, sobald ein konzentrierendes Token Schaden nimmt. Wenn aus, hat die Erinnerung die Schaltflächen „Würfeln“ und „Vorteil“.',
      },
      show_roll_button: {
        label: 'Wurf-Schaltflächen',
        desc: 'Die Schaltflächen „Würfeln“ und „Vorteil“ zur Erinnerung hinzufügen, wenn „Auto-Rettungswurf“ aus ist.',
      },
      end_at_zero: {
        label: 'Ende bei 0 TP',
        desc: 'Die Konzentration ohne Rettungswurf beenden, wenn ein Token auf 0 Trefferpunkte fällt.',
      },
      bonus_attribute: {
        label: 'Bonusattribut',
        desc: 'Das Attribut vom Bogen, das zu Rettungswürfen für Konzentration addiert wird. constitution_save_mod funktioniert mit den Bögen für D&D 5e 2014 und 2024.',
      },
      debug: {
        label: 'Debug-Modus',
        desc: 'Notizen zur Zaubererkennung und zu Rettungswürfen in die API-Konsole schreiben, für Support-Anfragen.',
      },
      support_mode: {
        label: 'Support-Modus',
        desc: 'Wie viel der „Debug-Modus“ schreibt: Einfach (kurz) oder Ausführlich.',
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Status.',
      },
    },
    help: {
      menu: 'Ohne Auswahl (SL): die Einstellungen öffnen. Mit ausgewählten Tokens: die Konzentration beginnen oder beenden.',
      toggle:
        'Mit den ausgewählten Tokens die Konzentration auf einen Zauber beginnen. Nenne einen anderen Zauber, um zu wechseln; derselbe Befehl noch einmal beendet sie.',
      end: 'Die Konzentration der ausgewählten Tokens beenden.',
      status: 'Auflisten, wer sich konzentriert, mit Schaltflächen „Beenden“.',
      config: 'Eine Einstellung ändern, zum Beispiel config auto_roll_save|false.',
      advantageMenu:
        'Wählen, welche Charaktere Rettungswürfe für Konzentration mit Vorteil ablegen.',
      toggleAdvantage: 'Vorteil für einen Charakter an- oder ausschalten.',
      roll: 'Einen Rettungswurf über die Schaltfläche „Würfeln“ oder „Vorteil“ einer Erinnerung würfeln.',
      journal: 'Die Handouts „Hilfe“ und „Command Deck“ neu erstellen.',
      reset: 'Alle Einstellungen auf die Standardwerte zurücksetzen.',
      help: 'Diese Liste zeigen.',
      footer:
        'Die vollständige Anleitung steht im Handout „{help}“, die Schaltflächen stehen im Handout „{deck}“.',
      playerFooter: 'Wähle zuerst dein Token aus.',
    },
    errors: {
      noSelection: 'Wähle zuerst ein Token aus.',
      notYours: 'Du kannst die Konzentration nur für Tokens ändern, die du steuerst.',
      gmOnly: 'Nur die SL kann diesen Befehl verwenden.',
      notConcentrating: 'Dieses Token konzentriert sich nicht.',
      unknownSetting: 'Es gibt keine Einstellung namens „{key}“.',
      badSettingValue: '„{value}“ ist kein gültiger Wert für {key}.',
      rollExpired: 'Diese Schaltfläche ist abgelaufen.',
      unknownCharacter: 'Diesen Charakter gibt es nicht mehr.',
      internal: 'Etwas ist schiefgelaufen. Die API-Konsole zeigt die Details.',
    },
    hints: {
      noSelection: 'Wähle das Token des Zauberwirkers aus und führe den Befehl dann erneut aus.',
      rollExpired:
        'Schaltflächen funktionieren einmal und 10 Minuten lang. Füge dem Token erneut Schaden zu, um eine neue zu bekommen.',
      unknownSetting: 'Tippe den Befehl ohne Auswahl, um die Einstellungen zu sehen.',
    },
    warnings: {
      unknownMarker:
        'Der Statusmarker „{marker}“ gehört nicht zu den Markern dieses Spiels. Wähle in den Einstellungen einen anderen.',
    },
    deck: {
      subtitle: 'Command Deck',
      selected: 'Ausgewählte Tokens',
      selectedDesc: 'Wähle zuerst das Token des Zauberwirkers aus.',
      table: 'Am Spieltisch',
      tableDesc: 'Sieh nach, wer sich konzentriert und wer Vorteil auf seine Rettungswürfe hat.',
      tools: 'Werkzeuge',
      toolsDesc: 'Einstellungen, die Befehlsliste und die Handouts.',
      footer: 'Die vollständige Anleitung steht im Handout „{help}“.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Konzentrationsmarker, Erinnerungen und Rettungswürfe für D&D 5e',
      overview: {
        heading: 'Überblick',
        body: 'Concentration hält fest, wer sich auf welchen Zauber konzentriert. Es setzt einen Marker auf das Token des Zauberwirkers, würfelt einen Rettungswurf auf Konstitution (oder fordert ihn an), wenn dieses Token Schaden nimmt, und gibt der Runde Bescheid, wenn die Konzentration endet.',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Wähle das Token des Zauberwirkers aus und tippe !concentration, gefolgt vom Zauber, zum Beispiel !concentration Bless.',
          'Ändere die Trefferpunkte des Tokens in der Blase seiner Leiste. Gewürfelt wird gegen SG 10 oder gegen die Hälfte des Schadens, wenn das mehr ist.',
          'Führe denselben Befehl erneut aus oder entferne den Marker, um die Konzentration zu beenden.',
          'Tippe !concentration ohne Auswahl, um die Einstellungen zu öffnen.',
        ],
      },
      concentrating: {
        heading: 'Konzentration halten',
        points: [
          'Wer einen anderen Zauber nennt, wechselt die Konzentration auf diesen, genau wie beim Wirken eines neuen Konzentrationszaubers.',
          'Wer den Marker von Hand auf ein Token setzt, beginnt die Konzentration ohne Zauber; den Marker zu entfernen oder das Token zu löschen, beendet sie.',
          'Ein neues verknüpftes Token eines konzentrierenden Charakters bekommt den Marker, und ein eingefügtes Token mit Marker wird mitverfolgt.',
          'Tokens eines Charakters mit verknüpfter Trefferpunkteleiste teilen sich die Konzentration. Nicht verknüpfte Tokens, etwa eine Horde Goblins von einem Bogen, konzentrieren sich jedes für sich.',
          'Alle sehen eine Nachricht, wenn die Konzentration beginnt, wechselt oder endet, es sei denn, „Erinnerung senden an“ ist anders eingestellt.',
        ],
      },
      saves: {
        heading: 'Rettungswürfe für Konzentration',
        points: [
          'Der SG ist 10 oder die Hälfte des erlittenen Schadens, je nachdem, was höher ist, höchstens SG 30.',
          'Der Modifikator kommt aus dem „Bonusattribut“ auf dem Bogen des Charakters; ein fehlender Wert zählt als 0.',
          '„Auto-Rettungswurf“ würfelt sofort. Ist er aus, hat die Erinnerung die Schaltflächen „Würfeln“ und „Vorteil“ für den Spieler oder die SL.',
          'Ein misslungener Rettungswurf beendet die Konzentration. Mit „Ende bei 0 TP“ an endet sie bei 0 Trefferpunkten ohne Rettungswurf.',
          'Das „Vorteilsmenü“ gibt einem Charakter Vorteil auf automatische Rettungswürfe, wie es das Talent Kriegszauberer tut.',
        ],
      },
      automatic: {
        heading: 'Vom Bogen gewirkte Zauber',
        points: [
          'Mit „Auto-Marker setzen“ an setzt das Wirken eines Konzentrationszaubers von einem Bogen für D&D 5e 2014 (OGL) oder 2024 den Marker.',
          'Markiert werden die Tokens des Zauberwirkers auf der Seite, die er gerade ansieht; gibt es dort keine, die auf einer beliebigen Seite.',
          'Es zählen nur Karten der SL, eines anderen Mods oder eines Spielers des Charakters. Denselben Zauber erneut zu wirken, ändert nichts.',
          'Eine Karte aus D&D 2024, die Konzentration nur im Text erwähnt, etwa das Talent Kriegszauberer, kann Konzentration beginnen, ersetzt aber nie einen Zauber.',
          'Bögen für D&D 2024 brauchen eventuell den Experimental-API-Server. Schalte den „Debug-Modus“ ein, um zu sehen, warum ein Zauber erkannt wurde oder nicht.',
        ],
      },
      players: {
        heading: 'Spieler',
        points: [
          'Spieler können die Konzentration für Tokens, die sie steuern, beginnen und beenden und bei ihren eigenen Rettungswürfen die Schaltflächen „Würfeln“ und „Vorteil“ nutzen.',
          'Steht „Erinnerung senden an“ auf „Charakter“, werden Nachrichten den Spielern des Charakters und der SL zugeflüstert.',
        ],
      },
      commands: {
        heading: 'Befehle',
        intro: 'Auch andere Mods wie ScriptCards können diese Befehle senden.',
        colCommand: 'Befehl',
        colDesc: 'Was er tut',
      },
      settings: {
        heading: 'Einstellungen',
        intro:
          'Ändere Einstellungen mit den Schaltflächen auf der Einstellungskarte oder mit config <key>|<value>. Einige lassen sich auch auf der Seite des Mods festlegen.',
        colKey: 'Schlüssel',
        colName: 'Name',
        colDesc: 'Was sie tut',
      },
      upgrading: {
        heading: 'Upgrade von Version 1.0',
        points: [
          'Einstellungen, die Vorteilsliste und alle Befehle funktionieren weiter.',
          'Nachrichten sagen jetzt, wann die Konzentration endet und auf welchen Zauber.',
          'Tokens, die den Marker schon tragen, werden beim Start erkannt.',
        ],
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'Kein Rettungswurf, wenn die Trefferpunkte sinken: Prüfe, ob das Token den Marker hat und ob „TP-Leiste“ die Leiste ist, die du geändert hast. Schaden durch andere Mods wie AlterBars wird innerhalb von 2 Sekunden nach deren Befehl bemerkt.',
          'Der Modifikator ist 0: Vergleiche das „Bonusattribut“ mit dem Bogen des Charakters.',
          'Vom Bogen gewirkte Zauber werden nicht erkannt: Schalte den „Debug-Modus“ ein, wirke den Zauber erneut und lies die API-Konsole.',
          'Zwei Charaktere haben denselben Namen: Die Erkennung nimmt den ersten Treffer. Gib Charakteren eindeutige Namen.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Concentration ist in die folgenden Sprachen übersetzt. Wähle eine mit der Einstellung „Sprache“.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenbezeichnung',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      },
      credits: {
        heading: 'Mitwirkende',
        original: 'Original-Mod von',
        maintainer: 'Gepflegt von',
        support: 'Melde Fehler und Vorschläge im Roll20-Mod-Forum oder auf GitHub.',
      },
      footer: 'Schaltflächen für jede Aktion stehen im Handout „{deck}“.',
    },
  };

  const TRANSLATION$d = {
    titles: {
      menu: 'Ρυθμίσεις του Concentration',
      help: 'Εντολές του Concentration',
      status: 'Ποιος έχει συγκέντρωση',
      advantage: 'Πλεονέκτημα στις σωτήριες ρίψεις συγκέντρωσης',
      reset: 'Επαναφορά του Concentration',
      concentration: 'Συγκέντρωση',
      save: 'Σωτήρια ρίψη συγκέντρωσης',
      check: 'Έλεγχος συγκέντρωσης',
    },
    welcome: {
      body: 'Το Concentration {version} είναι έτοιμο. Για να ξεκινήσετε, επιλέξτε το πιόνι ενός χαρακτήρα που ρίχνει ξόρκια και πληκτρολογήστε {command} με το όνομα οποιουδήποτε ξορκιού. Οι ρυθμίσεις βρίσκονται στο μενού.',
    },
    ready: {
      body: 'Το Concentration {version} είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    messages: {
      migrated:
        'Έγινε αναβάθμιση από την έκδοση 1.0. Οι ρυθμίσεις σας και η λίστα πλεονεκτήματος διατηρήθηκαν, και οι παλιές σας μακροεντολές λειτουργούν ακόμα.',
      reconciled:
        'Συγχρονισμός με τον χάρτη: πιόνια με συγκέντρωση που βρέθηκαν: {added}, παλιές εγγραφές που αφαιρέθηκαν: {dropped}.',
      settingChanged: 'Η ρύθμιση «{setting}» είναι πλέον {value}.',
      confirmReset:
        'Να επανέλθουν όλες οι ρυθμίσεις στις προεπιλογές τους και να αδειάσει η λίστα πλεονεκτήματος; Οι δείκτες συγκέντρωσης στον χάρτη παραμένουν.',
      reset: 'Οι ρυθμίσεις επανήλθαν στις προεπιλογές τους.',
      journal: 'Τα φυλλάδια δημιουργήθηκαν ξανά: {help} και {deck}.',
    },
    notices: {
      started: '{name}: συγκέντρωση στο ξόρκι {spell}.',
      startedNoSpell: '{name}: ξεκινά συγκέντρωση.',
      switched: '{name}: η συγκέντρωση περνά από το ξόρκι {old} στο ξόρκι {spell}.',
      switchedNoSpell: '{name}: ξεκινά συγκέντρωση.',
      ended: '{name}: η συγκέντρωση στο ξόρκι {spell} τελείωσε.',
      endedNoSpell: '{name}: η συγκέντρωση τελείωσε.',
      lost: '{name}: χάνει τη συγκέντρωση στο ξόρκι {spell}.',
      lostNoSpell: '{name}: χάνει τη συγκέντρωση.',
      kept: '{name}: διατηρεί τη συγκέντρωση στο ξόρκι {spell}.',
      keptNoSpell: '{name}: διατηρεί τη συγκέντρωση.',
      zeroHp: '{name}: πέφτει στους 0 πόντους ζωής και χάνει τη συγκέντρωση στο ξόρκι {spell}.',
      zeroHpNoSpell: '{name}: πέφτει στους 0 πόντους ζωής και χάνει τη συγκέντρωση.',
      checkNeeded:
        '{name}: χρειάζεται σωτήρια ρίψη Σύστασης για να διατηρήσει τη συγκέντρωση: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Τροποποιητής',
      roll: 'Ρίψη',
      advantageRoll: '{first} και {second} (πλεονέκτημα)',
      success: 'Επιτυχία',
      failure: 'Αποτυχία',
    },
    menu: {
      concentratingCount: 'Με συγκέντρωση τώρα: {count}',
      settings: 'Ρυθμίσεις',
      footer:
        'Πληκτρολογήστε {command} για να επιστρέψετε εδώ. Κάθε κουμπί υπάρχει και στο φυλλάδιο «{deck}».',
    },
    status: {
      none: 'Κανείς δεν έχει συγκέντρωση.',
    },
    advantage: {
      intro:
        'Οι χαρακτήρες με Ναι ρίχνουν τις σωτήριες ρίψεις συγκέντρωσης με πλεονέκτημα, όπως με το προσόν Πολεμικός Μάγος. Ισχύει για τις αυτόματες σωτήριες ρίψεις.',
      none: 'Δεν υπάρχουν χαρακτήρες σε αυτό το παιχνίδι.',
    },
    buttons: {
      roll: 'Ρίψη',
      advantage: 'Πλεονέκτημα',
      status: 'Κατάσταση',
      advantageMenu: 'Μενού πλεονεκτήματος',
      help: 'Βοήθεια',
      reset: 'Επαναφορά',
      confirmReset: 'Επαναφορά ρυθμίσεων',
      end: 'Τέλος',
      menu: 'Μενού',
      concentrate: 'Συγκέντρωση σε…',
      toggle: 'Εναλλαγή',
      journal: 'Αναδημιουργία φυλλαδίων',
      deck: 'Πίνακας εντολών',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
    },
    prompts: {
      spell: 'Ξόρκι',
    },
    values: {
      on: 'Ναι',
      off: 'Όχι',
      bar: 'Μπάρα {bar}',
      unnamed: 'Χωρίς όνομα',
      sendTo: {
        everyone: 'Όλοι',
        character: 'Χαρακτήρας',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Βασική',
        detailed: 'Λεπτομερής',
      },
    },
    settings: {
      language: {
        label: 'Γλώσσα',
        desc: 'Η γλώσσα των μηνυμάτων στη συνομιλία και των φυλλαδίων.',
      },
      command: {
        label: 'Εντολή',
        desc: 'Η εντολή συνομιλίας, χωρίς το «!». Οι μακροεντολές της έκδοσης 1.0 χρησιμοποιούν το concentration.',
      },
      statusmarker: {
        label: 'Δείκτης κατάστασης',
        desc: 'Ο δείκτης πιονιού που δείχνει τη συγκέντρωση. Μπορούν να χρησιμοποιηθούν και προσαρμοσμένοι δείκτες.',
      },
      bar: {
        label: 'Μπάρα HP',
        desc: 'Η μπάρα του πιονιού με τους πόντους ζωής. Η ζημιά σε αυτήν προκαλεί σωτήρια ρίψη συγκέντρωσης.',
      },
      send_reminder_to: {
        label: 'Αποστολή υπενθύμισης σε',
        desc: 'Ποιος βλέπει τα μηνύματα και τις σωτήριες ρίψεις συγκέντρωσης: όλοι, ο GM ή οι παίκτες του χαρακτήρα (ο GM παίρνει αντίγραφο).',
      },
      auto_add_concentration_marker: {
        label: 'Αυτόματος δείκτης συγκ.',
        desc: 'Προσθέτει τον δείκτη όταν ένα ξόρκι συγκέντρωσης ρίχνεται από φύλλο χαρακτήρα.',
        hint: 'Φύλλα D&D 5e 2014 (OGL) και 2024.',
      },
      auto_roll_save: {
        label: 'Αυτόματη σωτήρια ρίψη',
        desc: 'Ρίχνει τη σωτήρια ρίψη μόλις ένα πιόνι με συγκέντρωση δεχτεί ζημιά. Όταν είναι Όχι, η υπενθύμιση έχει κουμπιά Ρίψη και Πλεονέκτημα.',
      },
      show_roll_button: {
        label: 'Κουμπί ρίψης',
        desc: 'Προσθέτει τα κουμπιά Ρίψη και Πλεονέκτημα στην υπενθύμιση όταν η Αυτόματη σωτήρια ρίψη είναι Όχι.',
      },
      end_at_zero: {
        label: 'Τέλος στα 0 HP',
        desc: 'Τερματίζει τη συγκέντρωση χωρίς σωτήρια ρίψη όταν ένα πιόνι πέσει στους 0 πόντους ζωής.',
      },
      bonus_attribute: {
        label: 'Χαρακτηριστικό μπόνους',
        desc: 'Το χαρακτηριστικό του φύλλου που προστίθεται στις σωτήριες ρίψεις συγκέντρωσης. Το constitution_save_mod λειτουργεί στα φύλλα D&D 5e 2014 και 2024.',
      },
      debug: {
        label: 'Λειτουργία αποσφαλμάτωσης',
        desc: 'Γράφει σημειώσεις για τον εντοπισμό ξορκιών και τις σωτήριες ρίψεις στην κονσόλα του API, για αιτήματα υποστήριξης.',
      },
      support_mode: {
        label: 'Λειτουργία υποστήριξης',
        desc: 'Πόσα γράφει η Λειτουργία αποσφαλμάτωσης: Βασική (σύντομα) ή Λεπτομερής.',
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Κατάσταση κάθε φορά που ξεκινά το sandbox του API.',
      },
    },
    help: {
      menu: 'Χωρίς επιλογή (GM): ανοίγει τις ρυθμίσεις. Με επιλεγμένα πιόνια: ξεκινά ή τερματίζει τη συγκέντρωση.',
      toggle:
        'Ξεκινά συγκέντρωση σε ένα ξόρκι για τα επιλεγμένα πιόνια. Δώστε άλλο ξόρκι για αλλαγή· εκτελέστε ξανά την εντολή για τερματισμό.',
      end: 'Τερματίζει τη συγκέντρωση των επιλεγμένων πιονιών.',
      status: 'Δείχνει ποιος έχει συγκέντρωση, με κουμπιά Τέλος.',
      config: 'Αλλάζει μια ρύθμιση, για παράδειγμα config auto_roll_save|false.',
      advantageMenu:
        'Επιλέξτε ποιοι χαρακτήρες ρίχνουν τις σωτήριες ρίψεις συγκέντρωσης με πλεονέκτημα.',
      toggleAdvantage: 'Ενεργοποιεί ή απενεργοποιεί το πλεονέκτημα για έναν χαρακτήρα.',
      roll: 'Ρίχνει σωτήρια ρίψη από το κουμπί Ρίψη ή Πλεονέκτημα μιας υπενθύμισης.',
      journal: 'Δημιουργεί ξανά τα φυλλάδια βοήθειας και πίνακα εντολών.',
      reset: 'Επαναφέρει κάθε ρύθμιση στην προεπιλογή της.',
      help: 'Εμφανίζει αυτή τη λίστα.',
      footer:
        'Πλήρεις οδηγίες υπάρχουν στο φυλλάδιο «{help}»· τα κουμπιά υπάρχουν στο φυλλάδιο «{deck}».',
      playerFooter: 'Επιλέξτε πρώτα το πιόνι σας.',
    },
    errors: {
      noSelection: 'Επιλέξτε πρώτα ένα πιόνι.',
      notYours: 'Μπορείτε να αλλάξετε τη συγκέντρωση μόνο σε πιόνια που ελέγχετε.',
      gmOnly: 'Μόνο ο GM μπορεί να χρησιμοποιήσει αυτή την εντολή.',
      notConcentrating: 'Αυτό το πιόνι δεν έχει συγκέντρωση.',
      unknownSetting: 'Δεν υπάρχει ρύθμιση με όνομα «{key}».',
      badSettingValue: 'Το «{value}» δεν είναι έγκυρη τιμή για το {key}.',
      rollExpired: 'Αυτό το κουμπί έχει λήξει.',
      unknownCharacter: 'Αυτός ο χαρακτήρας δεν υπάρχει πια.',
      internal: 'Κάτι πήγε στραβά. Οι λεπτομέρειες βρίσκονται στην κονσόλα του API.',
    },
    hints: {
      noSelection:
        'Επιλέξτε το πιόνι του χαρακτήρα που ρίχνει το ξόρκι και εκτελέστε ξανά την εντολή.',
      rollExpired:
        'Τα κουμπιά λειτουργούν μία φορά και για 10 λεπτά. Προκαλέστε ξανά ζημιά στο πιόνι για νέο κουμπί.',
      unknownSetting:
        'Πληκτρολογήστε την εντολή χωρίς επιλεγμένο πιόνι για να δείτε τις ρυθμίσεις.',
    },
    warnings: {
      unknownMarker:
        'Ο δείκτης κατάστασης «{marker}» δεν είναι από τους δείκτες αυτού του παιχνιδιού. Επιλέξτε άλλον στις ρυθμίσεις.',
    },
    deck: {
      subtitle: 'Πίνακας εντολών',
      selected: 'Επιλεγμένα πιόνια',
      selectedDesc: 'Επιλέξτε πρώτα το πιόνι του χαρακτήρα που ρίχνει το ξόρκι.',
      table: 'Το τραπέζι',
      tableDesc:
        'Δείτε ποιος έχει συγκέντρωση και ποιος έχει πλεονέκτημα στις σωτήριες ρίψεις του.',
      tools: 'Εργαλεία',
      toolsDesc: 'Οι ρυθμίσεις, η λίστα εντολών και τα φυλλάδια.',
      footer: 'Πλήρεις οδηγίες υπάρχουν στο φυλλάδιο «{help}».',
    },
    handout: {
      versionLabel: 'Έκδοση',
      subtitle: 'Δείκτες, υπενθυμίσεις και σωτήριες ρίψεις συγκέντρωσης για το D&D 5e',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το Concentration καταγράφει ποιος συγκεντρώνεται σε ποιο ξόρκι. Βάζει έναν δείκτη στο πιόνι του χαρακτήρα που ρίχνει το ξόρκι, ρίχνει (ή ζητά) σωτήρια ρίψη Σύστασης όταν το πιόνι δέχεται ζημιά, και ενημερώνει το τραπέζι όταν τελειώνει η συγκέντρωση.',
      },
      quickStart: {
        heading: 'Γρήγορη εκκίνηση',
        steps: [
          'Επιλέξτε το πιόνι του χαρακτήρα που ρίχνει το ξόρκι και πληκτρολογήστε !concentration και μετά το ξόρκι, για παράδειγμα !concentration Ευλογία.',
          'Αλλάξτε τους πόντους ζωής του πιονιού στο συννεφάκι της μπάρας του. Γίνεται σωτήρια ρίψη με DC 10 ή το μισό της ζημιάς, αν αυτό είναι μεγαλύτερο.',
          'Εκτελέστε ξανά την ίδια εντολή ή αφαιρέστε τον δείκτη για να τερματίσετε τη συγκέντρωση.',
          'Πληκτρολογήστε !concentration χωρίς επιλεγμένο πιόνι για να ανοίξετε τις ρυθμίσεις.',
        ],
      },
      concentrating: {
        heading: 'Συγκέντρωση σε ξόρκια',
        points: [
          'Αν δώσετε άλλο ξόρκι, η συγκέντρωση περνά σε αυτό, όπως όταν ρίχνετε νέο ξόρκι συγκέντρωσης.',
          'Αν βάλετε τον δείκτη σε ένα πιόνι με το χέρι, ξεκινά συγκέντρωση χωρίς ξόρκι· αν τον αφαιρέσετε ή διαγράψετε το πιόνι, η συγκέντρωση τελειώνει.',
          'Ένα νέο συνδεδεμένο πιόνι χαρακτήρα που έχει συγκέντρωση παίρνει τον δείκτη, και ένα επικολλημένο πιόνι που φέρει τον δείκτη παρακολουθείται.',
          'Τα πιόνια ενός χαρακτήρα με συνδεδεμένη μπάρα πόντων ζωής μοιράζονται τη συγκέντρωση. Τα μη συνδεδεμένα πιόνια, όπως μια ομάδα γκόμπλιν από το ίδιο φύλλο, συγκεντρώνονται το καθένα χωριστά.',
          'Όλοι βλέπουν ένα μήνυμα όταν η συγκέντρωση ξεκινά, αλλάζει ή τελειώνει, εκτός αν η ρύθμιση Αποστολή υπενθύμισης σε ορίζει κάτι άλλο.',
        ],
      },
      saves: {
        heading: 'Σωτήριες ρίψεις συγκέντρωσης',
        points: [
          'Το DC είναι 10 ή το μισό της ζημιάς που δέχτηκε το πιόνι, όποιο είναι μεγαλύτερο, έως DC 30.',
          'Ο τροποποιητής προέρχεται από το Χαρακτηριστικό μπόνους στο φύλλο του χαρακτήρα· αν λείπει, μετράει ως 0.',
          'Η Αυτόματη σωτήρια ρίψη ρίχνει αμέσως. Όταν είναι Όχι, η υπενθύμιση έχει κουμπιά Ρίψη και Πλεονέκτημα για τον παίκτη ή τον GM.',
          'Μια αποτυχημένη σωτήρια ρίψη τερματίζει τη συγκέντρωση. Με το Τέλος στα 0 HP σε Ναι, η πτώση στους 0 πόντους ζωής την τερματίζει χωρίς σωτήρια ρίψη.',
          'Το Μενού πλεονεκτήματος δίνει σε έναν χαρακτήρα πλεονέκτημα στις αυτόματες σωτήριες ρίψεις, όπως το προσόν Πολεμικός Μάγος (War Caster).',
        ],
      },
      automatic: {
        heading: 'Ξόρκια από το φύλλο',
        points: [
          'Με το Αυτόματος δείκτης συγκ. σε Ναι, όταν ρίχνεται ξόρκι συγκέντρωσης από φύλλο D&D 5e 2014 (OGL) ή 2024, προστίθεται ο δείκτης.',
          'Σημαδεύονται τα πιόνια του χαρακτήρα στη σελίδα που βλέπουν οι παίκτες του· αν δεν υπάρχουν εκεί, σημαδεύονται τα πιόνια του σε οποιαδήποτε σελίδα.',
          'Μετρούν μόνο κάρτες από τον GM, από άλλο Mod ή από κάποιον παίκτη του χαρακτήρα. Αν ριχτεί ξανά το ίδιο ξόρκι, δεν αλλάζει τίποτα.',
          'Μια κάρτα D&D 2024 που απλώς αναφέρει τη συγκέντρωση στο κείμενό της, όπως το προσόν Πολεμικός Μάγος, μπορεί να ξεκινήσει συγκέντρωση αλλά δεν αντικαθιστά ποτέ ένα ξόρκι.',
          'Τα φύλλα D&D 2024 μπορεί να χρειάζονται τον διακομιστή Experimental API. Ενεργοποιήστε τη Λειτουργία αποσφαλμάτωσης για να δείτε γιατί ένα ξόρκι εντοπίστηκε ή όχι.',
        ],
      },
      players: {
        heading: 'Παίκτες',
        points: [
          'Οι παίκτες μπορούν να ξεκινούν και να τερματίζουν τη συγκέντρωση στα πιόνια που ελέγχουν, και να χρησιμοποιούν τα κουμπιά Ρίψη και Πλεονέκτημα στις δικές τους σωτήριες ρίψεις.',
          'Όταν η ρύθμιση Αποστολή υπενθύμισης σε έχει την τιμή Χαρακτήρας, τα μηνύματα ψιθυρίζονται στους παίκτες του χαρακτήρα και στον GM.',
        ],
      },
      commands: {
        heading: 'Εντολές',
        intro: 'Και άλλα Mods, όπως το ScriptCards, μπορούν να στέλνουν αυτές τις εντολές.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro:
          'Αλλάξτε τις ρυθμίσεις με τα κουμπιά της κάρτας ρυθμίσεων ή με config <key>|<value>. Ορισμένες ορίζονται και στη σελίδα του Mod.',
        colKey: 'Κλειδί',
        colName: 'Όνομα',
        colDesc: 'Τι κάνει',
      },
      upgrading: {
        heading: 'Αναβάθμιση από την έκδοση 1.0',
        points: [
          'Οι ρυθμίσεις, η λίστα πλεονεκτήματος και όλες οι εντολές εξακολουθούν να λειτουργούν.',
          'Τα μηνύματα λένε πλέον πότε τελειώνει η συγκέντρωση και σε ποιο ξόρκι.',
          'Τα πιόνια που ήδη φέρουν τον δείκτη εντοπίζονται κατά την εκκίνηση.',
        ],
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'Δεν γίνεται σωτήρια ρίψη όταν πέφτουν οι πόντοι ζωής: ελέγξτε ότι το πιόνι έχει τον δείκτη και ότι η Μπάρα HP είναι η μπάρα που αλλάξατε. Η ζημιά από άλλα Mods, όπως το AlterBars, εντοπίζεται μέσα σε 2 δευτερόλεπτα από την εντολή τους.',
          'Ο τροποποιητής είναι 0: ελέγξτε το Χαρακτηριστικό μπόνους σε σχέση με το φύλλο του χαρακτήρα.',
          'Τα ξόρκια από το φύλλο δεν εντοπίζονται: ενεργοποιήστε τη Λειτουργία αποσφαλμάτωσης, ρίξτε ξανά το ξόρκι και διαβάστε την κονσόλα του API.',
          'Δύο χαρακτήρες έχουν το ίδιο όνομα: ο εντοπισμός κρατά τον πρώτο που ταιριάζει. Δώστε μοναδικά ονόματα στους χαρακτήρες.',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Το Concentration είναι μεταφρασμένο στις παρακάτω γλώσσες. Επιλέξτε μία με τη ρύθμιση Γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
      },
      credits: {
        heading: 'Συντελεστές',
        original: 'Αρχικό Mod από',
        maintainer: 'Συντήρηση από',
        support: 'Αναφέρετε σφάλματα και ιδέες στο φόρουμ Mod του Roll20 ή στο GitHub.',
      },
      footer: 'Κουμπιά για κάθε ενέργεια υπάρχουν στο φυλλάδιο «{deck}».',
    },
  };

  const TRANSLATION$c = {
    titles: {
      menu: 'הגדרות ריכוז',
      help: 'פקודות ריכוז',
      status: 'מי מתרכז',
      advantage: 'יתרון בהטלות הצלה לריכוז',
      reset: 'איפוס Concentration',
      concentration: 'ריכוז',
      save: 'הטלת הצלה לריכוז',
      check: 'בדיקת ריכוז',
    },
    welcome: {
      body: 'Concentration {version} מוכן. כדי להתחיל, בחרו את האסימון של מטיל הלחש והקלידו {command} עם שם של לחש כלשהו. ההגדרות נמצאות בתפריט.',
    },
    ready: {
      body: 'Concentration {version} מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    messages: {
      migrated:
        'שודרג מגרסה 1.0. ההגדרות ורשימת היתרון שלכם נשמרו, ופקודות המאקרו הישנות שלכם עדיין עובדות.',
      reconciled: 'סונכרן עם המפה: נמצאו אסימונים מתרכזים: {added}, הוסרו רשומות ישנות: {dropped}.',
      settingChanged: '{setting} כעת: {value}.',
      confirmReset:
        'להחזיר את כל ההגדרות לברירת המחדל ולנקות את רשימת היתרון? סמני הריכוז שעל המפה יישארו.',
      reset: 'ההגדרות הוחזרו לברירת המחדל.',
      journal: 'דפי המידע נבנו מחדש: {help} ו-{deck}.',
    },
    notices: {
      started: '{name} מתרכז כעת ב-{spell}.',
      startedNoSpell: '{name} מתרכז כעת.',
      switched: '{name} מפסיק להתרכז ב-{old} ומתרכז כעת ב-{spell}.',
      switchedNoSpell: '{name} מתרכז כעת.',
      ended: '{name} כבר לא מתרכז ב-{spell}.',
      endedNoSpell: '{name} כבר לא מתרכז.',
      lost: '{name} מאבד את הריכוז ב-{spell}.',
      lostNoSpell: '{name} מאבד את הריכוז.',
      kept: '{name} ממשיך להתרכז ב-{spell}.',
      keptNoSpell: '{name} ממשיך להתרכז.',
      zeroHp: '{name} יורד ל-0 נקודות פגיעה ומאבד את הריכוז ב-{spell}.',
      zeroHpNoSpell: '{name} יורד ל-0 נקודות פגיעה ומאבד את הריכוז.',
      checkNeeded: '{name} צריך לבצע הטלת הצלה של חוסן כדי לשמור על הריכוז: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'מתאם',
      roll: 'הטלה',
      advantageRoll: '{first} ו-{second} (יתרון)',
      success: 'הצלחה',
      failure: 'כישלון',
    },
    menu: {
      concentratingCount: 'מתרכזים כעת: {count}',
      settings: 'הגדרות',
      footer: 'הקלידו {command} כדי לחזור לכאן. כל הכפתורים נמצאים גם בדף המידע "{deck}".',
    },
    status: {
      none: 'אף אחד לא מתרכז.',
    },
    advantage: {
      intro:
        'דמויות שמוגדרות פועל מטילות את הטלות ההצלה לריכוז ביתרון, כמו עם ההישג מטיל קרב. זה חל על הטלות הצלה אוטומטיות.',
      none: 'אין דמויות במשחק הזה.',
    },
    buttons: {
      roll: 'הטלה',
      advantage: 'יתרון',
      status: 'מצב',
      advantageMenu: 'תפריט יתרון',
      help: 'עזרה',
      reset: 'איפוס',
      confirmReset: 'איפוס הגדרות',
      end: 'סיום',
      menu: 'תפריט',
      concentrate: 'להתרכז ב…',
      toggle: 'החלפה',
      journal: 'בנייה מחדש של דפי המידע',
      deck: 'לוח פקודות',
      hideReady: 'הסתרה בטעינה',
    },
    prompts: {
      spell: 'לחש',
    },
    values: {
      on: 'פועל',
      off: 'כבוי',
      bar: 'פס {bar}',
      unnamed: 'ללא שם',
      sendTo: {
        everyone: 'כולם',
        character: 'דמות',
        gm: 'מנחה',
      },
      supportMode: {
        basic: 'בסיסי',
        detailed: 'מפורט',
      },
    },
    settings: {
      language: {
        label: 'שפה',
        desc: "השפה של הודעות הצ'אט ודפי המידע.",
      },
      command: {
        label: 'פקודה',
        desc: 'פקודת הצ\'אט, בלי ה-"!". פקודות מאקרו מגרסה 1.0 משתמשות ב-concentration.',
      },
      statusmarker: {
        label: 'סמן מצב',
        desc: 'סמן האסימון שמציין ריכוז. אפשר להשתמש גם בסמני אסימון מותאמים אישית.',
      },
      bar: {
        label: 'פס HP',
        desc: 'פס האסימון שמחזיק את נקודות הפגיעה. נזק אליו מחייב הטלת הצלה לריכוז.',
      },
      send_reminder_to: {
        label: 'שליחת תזכורת אל',
        desc: 'מי רואה את הודעות הריכוז ואת הטלות ההצלה: כולם, המנחה או השחקנים של הדמות (המנחה מקבל עותק).',
      },
      auto_add_concentration_marker: {
        label: 'סמן ריכוז אוטומטי',
        desc: 'הוספת הסמן כשלחש ריכוז מוטל מגיליון דמות.',
        hint: 'גיליונות D&D 5e 2014 (OGL) ו-2024.',
      },
      auto_roll_save: {
        label: 'הטלת הצלה אוטומטית',
        desc: 'הטלת ההצלה מתבצעת ברגע שאסימון מתרכז סופג נזק. כשההגדרה כבויה, בתזכורת יש כפתורי הטלה ויתרון.',
      },
      show_roll_button: {
        label: 'כפתור הטלה',
        desc: 'הוספת כפתורי "הטלה" ו"יתרון" לתזכורת כשההגדרה "הטלת הצלה אוטומטית" כבויה.',
      },
      end_at_zero: {
        label: 'סיום ב-0 HP',
        desc: 'סיום הריכוז בלי הטלת הצלה כשאסימון יורד ל-0 נקודות פגיעה.',
      },
      bonus_attribute: {
        label: 'תכונת בונוס',
        desc: 'התכונה בגיליון שמתווספת להטלות ההצלה לריכוז. constitution_save_mod עובדת בגיליונות D&D 5e 2014 ו-2024.',
      },
      debug: {
        label: 'מצב ניפוי באגים',
        desc: 'כתיבת הערות על זיהוי לחשים ועל הטלות הצלה במסוף ה-API, לצורך בקשות תמיכה.',
      },
      support_mode: {
        label: 'מצב תמיכה',
        desc: 'כמה ההגדרה "מצב ניפוי באגים" כותבת: בסיסי (קצר) או מפורט.',
      },
      showReadyMessage: {
        label: 'הצגת הודעת מוכנות בטעינה',
        desc: 'לוחש למנחה כרטיס קצר עם הכפתורים תפריט, עזרה ומצב בכל הפעלה של ארגז החול של ה-API.',
      },
    },
    help: {
      menu: 'בלי שום דבר נבחר (מנחה): פתיחת ההגדרות. עם אסימונים נבחרים: התחלה או סיום של ריכוז.',
      toggle:
        'התחלת ריכוז בלחש עבור האסימונים הנבחרים. ציינו לחש אחר כדי להחליף; הריצו שוב כדי לסיים.',
      end: 'סיום הריכוז של האסימונים הנבחרים.',
      status: 'רשימת המתרכזים, עם כפתורי סיום.',
      config: 'שינוי הגדרה, לדוגמה config auto_roll_save|false.',
      advantageMenu: 'בחירת הדמויות שמטילות הטלות הצלה לריכוז ביתרון.',
      toggleAdvantage: 'הפעלה או כיבוי של יתרון לדמות אחת.',
      roll: 'הטלת הצלה מכפתור הטלה או יתרון שבתזכורת.',
      journal: 'בנייה מחדש של דפי המידע "עזרה" ו"לוח פקודות".',
      reset: 'החזרת כל ההגדרות לברירת המחדל.',
      help: 'הצגת הרשימה הזו.',
      footer: 'ההוראות המלאות נמצאות בדף המידע "{help}"; הכפתורים נמצאים בדף המידע "{deck}".',
      playerFooter: 'בחרו קודם את האסימון שלכם.',
    },
    errors: {
      noSelection: 'בחרו קודם אסימון.',
      notYours: 'אפשר לשנות ריכוז רק לאסימונים שבשליטתכם.',
      gmOnly: 'רק המנחה יכול להשתמש בפקודה הזו.',
      notConcentrating: 'האסימון הזה לא מתרכז.',
      unknownSetting: 'אין הגדרה בשם "{key}".',
      badSettingValue: '"{value}" אינו ערך תקין עבור {key}.',
      rollExpired: 'תוקף הכפתור הזה פג.',
      unknownCharacter: 'הדמות הזו כבר לא קיימת.',
      internal: 'משהו השתבש. הפרטים נמצאים במסוף ה-API.',
    },
    hints: {
      noSelection: 'בחרו את האסימון של מטיל הלחש, ואז הריצו שוב את הפקודה.',
      rollExpired:
        'כל כפתור עובד פעם אחת בלבד, ותוקפו 10 דקות. גרמו שוב נזק לאסימון כדי לקבל כפתור חדש.',
      unknownSetting: 'הקלידו את הפקודה בלי לבחור דבר כדי לראות את ההגדרות.',
    },
    warnings: {
      unknownMarker: 'סמן המצב "{marker}" אינו אחד מהסמנים של המשחק הזה. בחרו סמן אחר בהגדרות.',
    },
    deck: {
      subtitle: 'לוח פקודות',
      selected: 'אסימונים נבחרים',
      selectedDesc: 'בחרו קודם את האסימון של מטיל הלחש.',
      table: 'השולחן',
      tableDesc: 'מי מתרכז, ולמי יש יתרון בהטלות ההצלה.',
      tools: 'כלים',
      toolsDesc: 'הגדרות, רשימת הפקודות ודפי המידע.',
      footer: 'ההוראות המלאות נמצאות בדף המידע "{help}".',
    },
    handout: {
      versionLabel: 'גרסה',
      subtitle: 'סמני ריכוז, תזכורות והטלות הצלה ל-D&D 5e',
      overview: {
        heading: 'סקירה',
        body: 'Concentration עוקב אחרי מי מתרכז באיזה לחש. הוא שם סמן על האסימון של מטיל הלחש, מטיל (או מבקש) הטלת הצלה של חוסן כשהאסימון סופג נזק, ומודיע לשולחן כשהריכוז מסתיים.',
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'בחרו את האסימון של מטיל הלחש והקלידו !concentration ואחריו את הלחש, לדוגמה !concentration Bless.',
          'שנו את נקודות הפגיעה של האסימון בבועת הפס שלו. מתבצעת הטלת הצלה מול DC 10, או מחצית הנזק אם היא גבוהה יותר.',
          'כדי לסיים את הריכוז, הריצו שוב את אותה פקודה או הסירו את הסמן.',
          'הקלידו !concentration בלי לבחור דבר כדי לפתוח את ההגדרות.',
        ],
      },
      concentrating: {
        heading: 'ריכוז',
        points: [
          'ציון לחש אחר מעביר אליו את הריכוז, כמו הטלת לחש ריכוז חדש.',
          'הנחת הסמן על אסימון ידנית מתחילה ריכוז בלי לחש; הסרתו, או מחיקת האסימון, מסיימת אותו.',
          'אסימון מקושר חדש של דמות מתרכזת מקבל את הסמן, ואסימון מודבק שנושא את הסמן נכנס למעקב.',
          'אסימונים של אותה דמות עם פס נקודות פגיעה מקושר חולקים ריכוז. אסימונים לא מקושרים, כמו חבורת גובלינים מגיליון אחד, מתרכזים כל אחד בנפרד.',
          'כולם רואים הודעה כשריכוז מתחיל, מתחלף או מסתיים, אלא אם ההגדרה "שליחת תזכורת אל" קובעת אחרת.',
        ],
      },
      saves: {
        heading: 'הטלות הצלה לריכוז',
        points: [
          'ה-DC הוא 10 או מחצית הנזק שנספג, הגבוה מביניהם, עד DC 30.',
          'המתאם נלקח מגיליון הדמות לפי ההגדרה "תכונת בונוס"; ערך חסר נחשב 0.',
          'כשההגדרה "הטלת הצלה אוטומטית" פועלת, ההטלה מתבצעת מיד. כשהיא כבויה, בתזכורת יש כפתורי "הטלה" ו"יתרון" עבור השחקן או המנחה.',
          'הטלת הצלה כושלת מסיימת את הריכוז. כשההגדרה "סיום ב-0 HP" פועלת, ירידה ל-0 נקודות פגיעה מסיימת אותו בלי הטלת הצלה.',
          '"תפריט יתרון" נותן לדמות יתרון בהטלות הצלה אוטומטיות, כמו ההישג מטיל קרב (War Caster).',
        ],
      },
      automatic: {
        heading: 'לחשים שמוטלים מהגיליון',
        points: [
          'כשההגדרה "סמן ריכוז אוטומטי" פועלת, הטלת לחש ריכוז מגיליון D&D 5e 2014 (OGL) או 2024 מוסיפה את הסמן.',
          'מסומנים האסימונים של מטיל הלחש בדף שהשחקנים שלו צופים בו; אם אין כאלה, מסומנים האסימונים שלו בכל דף.',
          'נספרים רק כרטיסים מהמנחה, מ-Mod אחר או מאחד השחקנים של הדמות. הטלה חוזרת של אותו לחש לא משנה דבר.',
          'כרטיס D&D 2024 שרק מזכיר ריכוז בטקסט שלו, כמו ההישג מטיל קרב, יכול להתחיל ריכוז אבל לעולם לא מחליף לחש.',
          'גיליונות D&D 2024 עשויים לדרוש את שרת ה-API הניסיוני (Experimental). הפעילו את מצב ניפוי באגים כדי לראות למה לחש זוהה או לא זוהה.',
        ],
      },
      players: {
        heading: 'שחקנים',
        points: [
          'שחקנים יכולים להתחיל ולסיים ריכוז לאסימונים שבשליטתם, ולהשתמש בכפתורי הטלה ויתרון בהטלות ההצלה שלהם.',
          'כשההגדרה "שליחת תזכורת אל" מוגדרת ל"דמות", ההודעות נלחשות לשחקני הדמות ולמנחה.',
        ],
      },
      commands: {
        heading: 'פקודות',
        intro: 'גם Mods אחרים, כמו ScriptCards, יכולים לשלוח את הפקודות האלה.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        intro:
          'שנו הגדרות בעזרת הכפתורים בכרטיס ההגדרות, או עם config <key>|<value>. חלקן אפשר לקבוע גם בדף של ה-Mod.',
        colKey: 'מפתח',
        colName: 'שם',
        colDesc: 'מה היא עושה',
      },
      upgrading: {
        heading: 'שדרוג מגרסה 1.0',
        points: [
          'ההגדרות, רשימת היתרון וכל הפקודות ממשיכות לעבוד.',
          'ההודעות מציינות כעת מתי הריכוז מסתיים ובאיזה לחש.',
          'אסימונים שכבר נושאים את הסמן מזוהים בעת ההפעלה.',
        ],
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'אין הטלת הצלה כשנקודות הפגיעה יורדות: ודאו שלאסימון יש את הסמן ושההגדרה "פס HP" מצביעה על הפס ששיניתם. נזק מ-Mods אחרים, כמו AlterBars, נקלט תוך 2 שניות מהפקודה שלהם.',
          'המתאם הוא 0: בדקו את ההגדרה "תכונת בונוס" מול גיליון הדמות.',
          'לחשים שמוטלים מהגיליון לא מזוהים: הפעילו את מצב ניפוי באגים, הטילו שוב את הלחש וקראו את מסוף ה-API.',
          'לשתי דמויות יש אותו שם: הזיהוי משתמש בהתאמה הראשונה. תנו לדמויות שמות ייחודיים.',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'Concentration מתורגם לשפות שלהלן. בחרו שפה בהגדרה "שפה".',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם בשפת המקור',
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
      },
      credits: {
        heading: 'קרדיטים',
        original: 'ה-Mod המקורי נכתב על ידי',
        maintainer: 'מתוחזק על ידי',
        support: 'דווחו על באגים ורעיונות בפורום ה-Mods של Roll20 או ב-GitHub.',
      },
      footer: 'כפתורים לכל פעולה נמצאים בדף המידע "{deck}".',
    },
  };

  const TRANSLATION$b = {
    titles: {
      menu: 'Koncentráció – beállítások',
      help: 'Koncentráció – parancsok',
      status: 'Ki koncentrál',
      advantage: 'Előny a koncentrációs mentődobásokra',
      reset: 'Koncentráció visszaállítása',
      concentration: 'Koncentráció',
      save: 'Koncentrációs mentődobás',
      check: 'Koncentrációs próba',
    },
    welcome: {
      body: 'A Concentration {version} készen áll. Kezdésként jelöld ki a varázslat használójának tokenjét, és írd be: {command} egy tetszőleges varázslat nevével. A beállításokat a menüben találod.',
    },
    ready: {
      body: 'A Concentration {version} készen áll.',
      hint: 'Ha az API-homokozó minden indulásakor szeretnél egy rövid készenléti kártyát látni, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    messages: {
      migrated:
        'Frissítve az 1.0-s verzióról. A beállításaid és az előnylista megmaradt, a régi makróid továbbra is működnek.',
      reconciled:
        'Szinkronizálva a térképpel: talált koncentráló tokenek: {added}, törölt régi bejegyzések: {dropped}.',
      settingChanged: '{setting}: mostantól {value}.',
      confirmReset:
        'Minden beállítást visszaállítasz az alapértékre, és törlöd az előnylistát? A térképen lévő koncentrációjelölők megmaradnak.',
      reset: 'A beállítások visszaálltak az alapértékre.',
      journal: 'Segédanyagok újraépítve: {help} és {deck}.',
    },
    notices: {
      started: '{name} mostantól erre koncentrál: {spell}.',
      startedNoSpell: '{name} mostantól koncentrál.',
      switched: '{name} már nem erre koncentrál: {old}, hanem erre: {spell}.',
      switchedNoSpell: '{name} mostantól koncentrál.',
      ended: '{name} már nem koncentrál erre: {spell}.',
      endedNoSpell: '{name} már nem koncentrál.',
      lost: '{name} koncentrációja megszakad: {spell}.',
      lostNoSpell: '{name} koncentrációja megszakad.',
      kept: '{name} tovább koncentrál erre: {spell}.',
      keptNoSpell: '{name} tovább koncentrál.',
      zeroHp: '{name} 0 életerőpontra esik, és megszakad a koncentrációja: {spell}.',
      zeroHpNoSpell: '{name} 0 életerőpontra esik, és megszakad a koncentrációja.',
      checkNeeded:
        '{name} csak sikeres Állóképesség-mentődobással ({dc}) tarthatja meg a koncentrációját.',
    },
    save: {
      dc: 'NF',
      dcValue: 'NF {dc}',
      modifier: 'Módosító',
      roll: 'Dobás',
      advantageRoll: '{first} és {second} (előny)',
      success: 'Siker',
      failure: 'Kudarc',
    },
    menu: {
      concentratingCount: 'Most koncentrál: {count}',
      settings: 'Beállítások',
      footer:
        'Írd be: {command}, hogy visszatérj ide. Minden gomb megtalálható a(z) „{deck}” segédanyagban is.',
    },
    status: {
      none: 'Senki sem koncentrál.',
    },
    advantage: {
      intro:
        'A Be értékre állított karakterek előnnyel dobják a koncentrációs mentődobásokat, mint a Harci varázsló adottsággal. Ez az automatikus mentődobásokra vonatkozik.',
      none: 'Ebben a játékban nincsenek karakterek.',
    },
    buttons: {
      roll: 'Dobás',
      advantage: 'Előny',
      status: 'Állapot',
      advantageMenu: 'Előnymenü',
      help: 'Súgó',
      reset: 'Visszaállítás',
      confirmReset: 'Beállítások visszaállítása',
      end: 'Vége',
      menu: 'Menü',
      concentrate: 'Koncentrálás erre…',
      toggle: 'Váltás',
      journal: 'Segédanyagok újraépítése',
      deck: 'Parancspult',
      hideReady: 'Elrejtés betöltéskor',
    },
    prompts: {
      spell: 'Varázslat',
    },
    values: {
      on: 'Be',
      off: 'Ki',
      bar: '{bar}. sáv',
      unnamed: 'Névtelen',
      sendTo: {
        everyone: 'Mindenki',
        character: 'Karakter',
        gm: 'KM',
      },
      supportMode: {
        basic: 'Alap',
        detailed: 'Részletes',
      },
    },
    settings: {
      language: {
        label: 'Nyelv',
        desc: 'A csevegőüzenetek és a segédanyagok nyelve.',
      },
      command: {
        label: 'Parancs',
        desc: 'A csevegőparancs „!” nélkül. Az 1.0-s verzió makrói a concentration parancsot használják.',
      },
      statusmarker: {
        label: 'Állapotjelölő',
        desc: 'A koncentrációt mutató tokenjelölő. Egyéni tokenjelölők is használhatók.',
      },
      bar: {
        label: 'ÉP-sáv',
        desc: 'Az életerőpontokat tartalmazó tokensáv. Az ezen elszenvedett sebzés koncentrációs mentődobást vált ki.',
      },
      send_reminder_to: {
        label: 'Emlékeztető címzettje',
        desc: 'Ki látja a koncentrációs üzeneteket és mentődobásokat: mindenki, a KM, vagy a karakter játékosai (a KM másolatot kap).',
      },
      auto_add_concentration_marker: {
        label: 'Automatikus jelölő',
        desc: 'Felteszi a jelölőt, amikor egy koncentrációs varázslatot karakterlapról használnak.',
        hint: 'D&D 5e 2014 (OGL) és 2024 karakterlapok.',
      },
      auto_roll_save: {
        label: 'Automatikus dobás',
        desc: 'Azonnal dob, amint egy koncentráló token sebzést szenved. Kikapcsolva az emlékeztetőn Dobás és Előny gomb van.',
      },
      show_roll_button: {
        label: 'Dobásgomb',
        desc: 'Dobás és Előny gombot tesz az emlékeztetőre, ha az Automatikus dobás ki van kapcsolva.',
      },
      end_at_zero: {
        label: 'Vége 0 ÉP-nál',
        desc: 'Mentődobás nélkül véget vet a koncentrációnak, ha a token 0 életerőpontra csökken.',
      },
      bonus_attribute: {
        label: 'Bónuszattribútum',
        desc: 'A karakterlap attribútuma, amely hozzáadódik a koncentrációs mentődobásokhoz. A constitution_save_mod a D&D 5e 2014 és 2024 lapokon működik.',
      },
      debug: {
        label: 'Hibakereső mód',
        desc: 'Jegyzeteket ír az API-konzolba a varázslatfelismerésről és a mentődobásokról, hibabejelentéshez.',
      },
      support_mode: {
        label: 'Támogatási mód',
        desc: 'Mennyit ír a Hibakereső mód: Alap (röviden) vagy Részletes.',
      },
      showReadyMessage: {
        label: 'Készenléti kártya betöltéskor',
        desc: 'Az API-homokozó minden indulásakor rövid kártyát suttog a KM-nek Menü, Súgó és Állapot gombokkal.',
      },
    },
    help: {
      menu: 'Kijelölés nélkül (KM): megnyitja a beállításokat. Kijelölt tokenekkel: elindítja vagy befejezi a koncentrációt.',
      toggle:
        'A kijelölt tokenek koncentrálni kezdenek egy varázslatra. Adj meg másik varázslatot a váltáshoz; futtasd újra a befejezéshez.',
      end: 'Befejezi a kijelölt tokenek koncentrációját.',
      status: 'Kilistázza, ki koncentrál, Vége gombokkal.',
      config: 'Módosít egy beállítást, például: config auto_roll_save|false.',
      advantageMenu: 'Válaszd ki, mely karakterek dobják előnnyel a koncentrációs mentődobást.',
      toggleAdvantage: 'Be- vagy kikapcsolja az előnyt egy karakternél.',
      roll: 'Mentődobás az emlékeztető Dobás vagy Előny gombjáról.',
      journal: 'Újraépíti a Súgó és a Parancspult segédanyagot.',
      reset: 'Minden beállítást visszaállít az alapértékre.',
      help: 'Megmutatja ezt a listát.',
      footer:
        'A teljes útmutató a(z) „{help}” segédanyagban van; a gombok a(z) „{deck}” segédanyagban.',
      playerFooter: 'Előbb jelöld ki a tokenedet.',
    },
    errors: {
      noSelection: 'Előbb jelölj ki egy tokent.',
      notYours: 'Csak az általad irányított tokenek koncentrációját módosíthatod.',
      gmOnly: 'Ezt a parancsot csak a KM használhatja.',
      notConcentrating: 'Ez a token nem koncentrál.',
      unknownSetting: 'Nincs „{key}” nevű beállítás.',
      badSettingValue: 'A(z) „{value}” nem érvényes érték ehhez: {key}.',
      rollExpired: 'Ez a gomb lejárt.',
      unknownCharacter: 'Ez a karakter már nem létezik.',
      internal: 'Valami hiba történt. A részletek az API-konzolban vannak.',
    },
    hints: {
      noSelection: 'Jelöld ki a varázslat használójának tokenjét, majd futtasd újra a parancsot.',
      rollExpired:
        'A gombok egyszer és 10 percig működnek. Sebezd meg újra a tokent egy új gombért.',
      unknownSetting: 'Írd be a parancsot kijelölés nélkül a beállítások megtekintéséhez.',
    },
    warnings: {
      unknownMarker:
        'A(z) „{marker}” állapotjelölő nem tartozik a játék jelölői közé. Válassz másikat a beállításokban.',
    },
    deck: {
      subtitle: 'Parancspult',
      selected: 'Kijelölt tokenek',
      selectedDesc: 'Előbb jelöld ki a varázslat használójának tokenjét.',
      table: 'Az asztal',
      tableDesc: 'Ki koncentrál, és kinek van előnye a mentődobásokra.',
      tools: 'Eszközök',
      toolsDesc: 'Beállítások, a parancslista és a segédanyagok.',
      footer: 'A teljes útmutató a(z) „{help}” segédanyagban van.',
    },
    handout: {
      versionLabel: 'Verzió',
      subtitle: 'Koncentrációjelölők, emlékeztetők és mentődobások D&D 5e-hez',
      overview: {
        heading: 'Áttekintés',
        body: 'A Concentration nyilvántartja, ki melyik varázslatra koncentrál. Jelölőt tesz a varázslat használójának tokenjére, Állóképesség mentődobást dob (vagy kér), amikor a token sebzést szenved, és szól az asztalnak, amikor a koncentráció véget ér.',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Jelöld ki a varázslat használójának tokenjét, és írd be: !concentration, utána a varázslatot, például !concentration Bless.',
          'Módosítsd a token életerőpontjait a sávja buborékában. A mentődobás NF 10 ellen megy, vagy a sebzés fele ellen, ha az a nagyobb.',
          'A koncentráció befejezéséhez futtasd újra ugyanazt a parancsot, vagy vedd le a jelölőt.',
          'Írd be a !concentration parancsot kijelölés nélkül a beállítások megnyitásához.',
        ],
      },
      concentrating: {
        heading: 'Koncentrálás',
        points: [
          'Másik varázslat megadása átváltja rá a koncentrációt, ahogy egy új koncentrációs varázslat használata is.',
          'Ha kézzel teszed fel a jelölőt egy tokenre, az varázslat nélküli koncentrációt indít; a levétele vagy a token törlése befejezi.',
          'Egy koncentráló karakter új, összekapcsolt tokenje megkapja a jelölőt, a beillesztett, jelölőt viselő tokent pedig követi a Mod.',
          'Egy karakter összekapcsolt ÉP-sávú tokenjei közösen koncentrálnak. A nem összekapcsolt tokenek, például egy lapról készült goblincsapat, külön-külön koncentrálnak.',
          'Mindenki üzenetet lát, amikor a koncentráció elindul, vált vagy véget ér, hacsak az Emlékeztető címzettje mást nem mond.',
        ],
      },
      saves: {
        heading: 'Koncentrációs mentődobások',
        points: [
          'Az NF 10 vagy az elszenvedett sebzés fele, amelyik nagyobb, legfeljebb NF 30.',
          'A módosító a karakterlapról jön, a Bónuszattribútum beállítás szerint; a hiányzó érték 0-nak számít.',
          'Az Automatikus dobás azonnal dob. Kikapcsolva az emlékeztetőn Dobás és Előny gomb van a játékosnak vagy a KM-nek.',
          'A sikertelen mentődobás véget vet a koncentrációnak. Ha a Vége 0 ÉP-nál be van kapcsolva, a 0 életerőpontra csökkenés mentődobás nélkül véget vet neki.',
          'Az Előnymenü előnyt ad egy karakternek az automatikus mentődobásokra, ahogy a Harci varázsló (War Caster) adottság.',
        ],
      },
      automatic: {
        heading: 'Karakterlapról használt varázslatok',
        points: [
          'Ha az Automatikus jelölő be van kapcsolva, a jelölő felkerül, amikor egy D&D 5e 2014 (OGL) vagy 2024 karakterlapról koncentrációs varázslatot használnak.',
          'A varázslat használójának tokenjei azon az oldalon kapnak jelölőt, amelyet éppen néz; ha ott nincs, akkor bármely oldalon.',
          'Csak a KM, egy másik Mod vagy a karakter valamelyik játékosa által küldött kártyák számítanak. Ugyanannak a varázslatnak az ismételt használata nem változtat semmin.',
          'Egy D&D 2024 kártya, amely csak a szövegében említi a koncentrációt, például a Harci varázsló adottság, indíthat koncentrációt, de varázslatot sosem vált le.',
          'A D&D 2024 lapokhoz Experimental API-szerver kellhet. Kapcsold be a Hibakereső módot, hogy lásd, miért ismerte fel (vagy nem) a varázslatot.',
        ],
      },
      players: {
        heading: 'Játékosok',
        points: [
          'A játékosok elindíthatják és befejezhetik az általuk irányított tokenek koncentrációját, és használhatják a Dobás és Előny gombokat a saját mentődobásaiknál.',
          'Ha az Emlékeztető címzettje értéke Karakter, az üzeneteket a karakter játékosai és a KM kapják suttogva.',
        ],
      },
      commands: {
        heading: 'Parancsok',
        intro: 'Más Modok, például a ScriptCards, szintén küldhetik ezeket a parancsokat.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'A beállításokat a beállításkártya gombjaival vagy a config <key>|<value> paranccsal módosíthatod. Néhány a Mod oldalán is beállítható.',
        colKey: 'Kulcs',
        colName: 'Név',
        colDesc: 'Mit csinál',
      },
      upgrading: {
        heading: 'Frissítés az 1.0-s verzióról',
        points: [
          'A beállítások, az előnylista és minden parancs továbbra is működik.',
          'Az üzenetek már jelzik, mikor ér véget a koncentráció, és melyik varázslatra vonatkozott.',
          'A már jelölőt viselő tokeneket induláskor átveszi.',
        ],
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'Nincs mentődobás, amikor csökken az ÉP: ellenőrizd, hogy a tokenen van-e jelölő, és hogy az ÉP-sáv az a sáv-e, amelyet módosítottál. A más Modokból, például az AlterBarsból érkező sebzést a parancsuk után 2 másodpercen belül észleli.',
          'A módosító 0: vesd össze a Bónuszattribútum beállítást a karakterlappal.',
          'A karakterlapról használt varázslatokat nem ismeri fel: kapcsold be a Hibakereső módot, használd újra a varázslatot, és olvasd el az API-konzolt.',
          'Két karakter neve azonos: a felismerés az első egyezést használja. Adj a karaktereknek egyedi nevet.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A Concentration az alábbi nyelvekre van lefordítva. A Nyelv beállításban választhatsz.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Eredeti név',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
      },
      credits: {
        heading: 'Készítők',
        original: 'Eredeti Mod:',
        maintainer: 'Karbantartó:',
        support: 'Hibákat és ötleteket a Roll20 Mod fórumon vagy a GitHubon jelezhetsz.',
      },
      footer: 'Minden művelet gombja a(z) „{deck}” segédanyagban van.',
    },
  };

  const TRANSLATION$a = {
    titles: {
      menu: 'Impostazioni di Concentration',
      help: 'Comandi di Concentration',
      status: 'Chi si sta concentrando',
      advantage: 'Vantaggio ai tiri salvezza di concentrazione',
      reset: 'Ripristina Concentration',
      concentration: 'Concentrazione',
      save: 'Tiro salvezza di concentrazione',
      check: 'Prova di concentrazione',
    },
    welcome: {
      body: 'Concentration {version} è pronto. Per iniziare, seleziona il token di un incantatore e digita {command} seguito dal nome di un incantesimo. Nel menu trovi le impostazioni.',
    },
    ready: {
      body: 'Concentration {version} è pronto.',
      hint: 'Per vedere un breve riquadro di avvio ogni volta che parte la sandbox dell’API, attiva «{setting}» nelle Impostazioni.',
    },
    messages: {
      migrated:
        'Aggiornato dalla versione 1.0. Le impostazioni e l’elenco dei vantaggi sono stati mantenuti, e le vecchie macro funzionano ancora.',
      reconciled:
        'Sincronizzato con la mappa: token in concentrazione trovati: {added}; voci vecchie rimosse: {dropped}.',
      settingChanged: '{setting} ora è {value}.',
      confirmReset:
        'Riportare tutte le impostazioni ai valori predefiniti e svuotare l’elenco dei vantaggi? Gli indicatori di concentrazione sulla mappa restano.',
      reset: 'Impostazioni riportate ai valori predefiniti.',
      journal: 'Dispense ricreate: {help} e {deck}.',
    },
    notices: {
      started: '{name} ora si concentra su {spell}.',
      startedNoSpell: '{name} ora si concentra.',
      switched: '{name} smette di concentrarsi su {old} e ora si concentra su {spell}.',
      switchedNoSpell: '{name} ora si concentra.',
      ended: '{name} non si concentra più su {spell}.',
      endedNoSpell: '{name} non si concentra più.',
      lost: '{name} perde la concentrazione su {spell}.',
      lostNoSpell: '{name} perde la concentrazione.',
      kept: '{name} mantiene la concentrazione su {spell}.',
      keptNoSpell: '{name} mantiene la concentrazione.',
      zeroHp: '{name} scende a 0 punti ferita e perde la concentrazione su {spell}.',
      zeroHpNoSpell: '{name} scende a 0 punti ferita e perde la concentrazione.',
      checkNeeded:
        '{name} deve effettuare un tiro salvezza su Costituzione per mantenere la concentrazione: {dc}.',
    },
    save: {
      dc: 'CD',
      dcValue: 'CD {dc}',
      modifier: 'Modificatore',
      roll: 'Tiro',
      advantageRoll: '{first} e {second} (vantaggio)',
      success: 'Successo',
      failure: 'Fallimento',
    },
    menu: {
      concentratingCount: 'In concentrazione: {count}',
      settings: 'Impostazioni',
      footer:
        'Digita {command} per tornare qui. Tutti i pulsanti sono anche nella dispensa «{deck}».',
    },
    status: {
      none: 'Nessuno si sta concentrando.',
    },
    advantage: {
      intro:
        'I personaggi impostati su Attivo effettuano i tiri salvezza di concentrazione con vantaggio, come con il talento Incantatore da Guerra. Vale per i tiri salvezza automatici.',
      none: 'Non ci sono personaggi in questa partita.',
    },
    buttons: {
      roll: 'Tira',
      advantage: 'Vantaggio',
      status: 'Stato',
      advantageMenu: 'Menu vantaggio',
      help: 'Aiuto',
      reset: 'Ripristina',
      confirmReset: 'Ripristina impostazioni',
      end: 'Termina',
      menu: 'Menu',
      concentrate: 'Concentrati su…',
      toggle: 'Attiva/disattiva',
      journal: 'Ricrea le dispense',
      deck: 'Pannello comandi',
      hideReady: 'Nascondi al caricamento',
    },
    prompts: {
      spell: 'Incantesimo',
    },
    values: {
      on: 'Attivo',
      off: 'Disattivo',
      bar: 'Barra {bar}',
      unnamed: 'Senza nome',
      sendTo: {
        everyone: 'Tutti',
        character: 'Personaggio',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Base',
        detailed: 'Dettagliato',
      },
    },
    settings: {
      language: {
        label: 'Lingua',
        desc: 'La lingua dei messaggi in chat e delle dispense.',
      },
      command: {
        label: 'Comando',
        desc: 'Il comando di chat, senza il «!». Le macro della versione 1.0 usano concentration.',
      },
      statusmarker: {
        label: 'Indicatore di stato',
        desc: 'L’indicatore del token che mostra la concentrazione. Si possono usare indicatori personalizzati.',
      },
      bar: {
        label: 'Barra dei PF',
        desc: 'La barra del token che contiene i punti ferita. I danni su questa barra richiedono un tiro salvezza di concentrazione.',
      },
      send_reminder_to: {
        label: 'Invia promemoria a',
        desc: 'Chi vede i messaggi e i tiri salvezza di concentrazione: tutti, il GM o i giocatori del personaggio (il GM ne riceve una copia).',
      },
      auto_add_concentration_marker: {
        label: 'Indicatore auto. conc.',
        desc: 'Aggiunge l’indicatore quando un incantesimo a concentrazione viene lanciato da una scheda.',
        hint: 'Schede di D&D 5e 2014 (OGL) e 2024.',
      },
      auto_roll_save: {
        label: 'Tiro salvezza auto',
        desc: 'Effettua il tiro salvezza appena un token in concentrazione subisce danni. Se è disattivo, il promemoria ha i pulsanti Tira e Vantaggio.',
      },
      show_roll_button: {
        label: 'Pulsante di tiro',
        desc: 'Aggiunge i pulsanti Tira e Vantaggio al promemoria quando Tiro salvezza auto è disattivo.',
      },
      end_at_zero: {
        label: 'Termina a 0 PF',
        desc: 'Termina la concentrazione senza tiro salvezza quando un token scende a 0 punti ferita.',
      },
      bonus_attribute: {
        label: 'Attributo bonus',
        desc: 'L’attributo della scheda sommato ai tiri salvezza di concentrazione. constitution_save_mod funziona con le schede di D&D 5e 2014 e 2024.',
      },
      debug: {
        label: 'Modalità debug',
        desc: 'Scrive note sul rilevamento degli incantesimi e sui tiri salvezza nella console dell’API, per le richieste di supporto.',
      },
      support_mode: {
        label: 'Modalità supporto',
        desc: 'Quanto scrive Modalità debug: Base (breve) o Dettagliato.',
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di pronto al caricamento',
        desc: 'Sussurra al GM un breve riquadro con i pulsanti Menu, Aiuto e Stato ogni volta che parte la sandbox dell’API.',
      },
    },
    help: {
      menu: 'Senza nulla selezionato (GM): apre le impostazioni. Con token selezionati: avvia o termina la concentrazione.',
      toggle:
        'I token selezionati si concentrano su un incantesimo. Indica un altro incantesimo per cambiare; ripeti il comando per terminare.',
      end: 'Termina la concentrazione dei token selezionati.',
      status: 'Elenca chi si sta concentrando, con i pulsanti Termina.',
      config: 'Cambia un’impostazione, per esempio config auto_roll_save|false.',
      advantageMenu:
        'Sceglie quali personaggi effettuano i tiri salvezza di concentrazione con vantaggio.',
      toggleAdvantage: 'Attiva o disattiva il vantaggio per un personaggio.',
      roll: 'Effettua un tiro salvezza dal pulsante Tira o Vantaggio di un promemoria.',
      journal: 'Ricrea le dispense di aiuto e del pannello comandi.',
      reset: 'Riporta tutte le impostazioni ai valori predefiniti.',
      help: 'Mostra questo elenco.',
      footer:
        'Le istruzioni complete sono nella dispensa «{help}»; i pulsanti sono nella dispensa «{deck}».',
      playerFooter: 'Seleziona prima il tuo token.',
    },
    errors: {
      noSelection: 'Seleziona prima un token.',
      notYours: 'Puoi cambiare la concentrazione solo dei token che controlli.',
      gmOnly: 'Solo il GM può usare quel comando.',
      notConcentrating: 'Quel token non è in concentrazione.',
      unknownSetting: 'Non esiste un’impostazione chiamata «{key}».',
      badSettingValue: '«{value}» non è un valore valido per {key}.',
      rollExpired: 'Quel pulsante è scaduto.',
      unknownCharacter: 'Quel personaggio non esiste più.',
      internal: 'Qualcosa è andato storto. La console dell’API ha i dettagli.',
    },
    hints: {
      noSelection: 'Seleziona il token dell’incantatore, poi ripeti il comando.',
      rollExpired:
        'I pulsanti funzionano una sola volta e per 10 minuti. Infliggi di nuovo danni al token per averne uno nuovo.',
      unknownSetting: 'Digita il comando senza nulla selezionato per vedere le impostazioni.',
    },
    warnings: {
      unknownMarker:
        'L’indicatore di stato «{marker}» non è tra gli indicatori di questa partita. Scegline un altro nelle impostazioni.',
    },
    deck: {
      subtitle: 'Pannello comandi',
      selected: 'Token selezionati',
      selectedDesc: 'Seleziona prima il token dell’incantatore.',
      table: 'Il tavolo',
      tableDesc: 'Guarda chi si sta concentrando e chi ha vantaggio ai tiri salvezza.',
      tools: 'Strumenti',
      toolsDesc: 'Le impostazioni, l’elenco dei comandi e le dispense.',
      footer: 'Le istruzioni complete sono nella dispensa «{help}».',
    },
    handout: {
      versionLabel: 'Versione',
      subtitle: 'Indicatori, promemoria e tiri salvezza di concentrazione per D&D 5e',
      overview: {
        heading: 'Panoramica',
        body: 'Concentration tiene traccia di chi si concentra su quale incantesimo. Mette un indicatore sul token dell’incantatore, tira (o chiede) un tiro salvezza su Costituzione quando quel token subisce danni e avvisa il tavolo quando la concentrazione termina.',
      },
      quickStart: {
        heading: 'Guida rapida',
        steps: [
          'Seleziona il token dell’incantatore e digita !concentration seguito dall’incantesimo, per esempio !concentration Benedizione.',
          'Cambia i punti ferita del token nella bolla della sua barra. Viene effettuato un tiro salvezza con CD 10, o pari a metà dei danni se è più alta.',
          'Ripeti lo stesso comando, o togli l’indicatore, per terminare la concentrazione.',
          'Digita !concentration senza nulla selezionato per aprire le impostazioni.',
        ],
      },
      concentrating: {
        heading: 'Concentrarsi',
        points: [
          'Indicare un altro incantesimo sposta la concentrazione su di esso, come quando si lancia un nuovo incantesimo a concentrazione.',
          'Mettere a mano l’indicatore su un token avvia la concentrazione senza incantesimo; toglierlo, o eliminare il token, la termina.',
          'Un nuovo token collegato di un personaggio in concentrazione riceve l’indicatore, e un token incollato che porta l’indicatore viene seguito.',
          'I token di uno stesso personaggio con la barra dei punti ferita collegata condividono la concentrazione. I token non collegati, come una banda di goblin da un’unica scheda, si concentrano ciascuno per conto proprio.',
          'Tutti vedono un messaggio quando la concentrazione inizia, cambia o termina, a meno che Invia promemoria a non dica diversamente.',
        ],
      },
      saves: {
        heading: 'Tiri salvezza di concentrazione',
        points: [
          'La CD è 10 o la metà dei danni subiti, il valore più alto tra i due, fino a un massimo di CD 30.',
          'Il modificatore viene dall’Attributo bonus sulla scheda del personaggio; un valore mancante conta come 0.',
          'Tiro salvezza auto tira subito. Se è disattivo, il promemoria ha i pulsanti Tira e Vantaggio per il giocatore o il GM.',
          'Un tiro salvezza fallito termina la concentrazione. Con Termina a 0 PF attivo, scendere a 0 punti ferita la termina senza tiro salvezza.',
          'Il Menu vantaggio dà a un personaggio vantaggio ai tiri salvezza automatici, come il talento Incantatore da Guerra (War Caster).',
        ],
      },
      automatic: {
        heading: 'Incantesimi lanciati da una scheda',
        points: [
          'Con Indicatore auto. conc. attivo, lanciare un incantesimo a concentrazione da una scheda di D&D 5e 2014 (OGL) o 2024 aggiunge l’indicatore.',
          'Vengono contrassegnati i token dell’incantatore nella pagina che sta guardando; se non ce ne sono, quelli in qualsiasi pagina.',
          'Contano solo i riquadri inviati dal GM, da un’altra Mod o da uno dei giocatori del personaggio. Lanciare di nuovo lo stesso incantesimo non cambia nulla.',
          'Un riquadro di D&D 2024 che cita la concentrazione solo nel testo, come il talento Incantatore da Guerra, può avviare la concentrazione ma non sostituisce mai un incantesimo.',
          'Le schede di D&D 2024 potrebbero richiedere il server API Experimental. Attiva Modalità debug per vedere perché un incantesimo è stato rilevato o no.',
        ],
      },
      players: {
        heading: 'Giocatori',
        points: [
          'I giocatori possono avviare e terminare la concentrazione dei token che controllano, e usare i pulsanti Tira e Vantaggio per i propri tiri salvezza.',
          'Con Invia promemoria a impostato su Personaggio, i messaggi vengono sussurrati ai giocatori del personaggio e al GM.',
        ],
      },
      commands: {
        heading: 'Comandi',
        intro: 'Anche altre Mod, come ScriptCards, possono inviare questi comandi.',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        intro:
          'Cambia le impostazioni con i pulsanti del riquadro delle impostazioni, o con config <key>|<value>. Alcune si possono impostare anche nella pagina della Mod.',
        colKey: 'Chiave',
        colName: 'Nome',
        colDesc: 'Cosa fa',
      },
      upgrading: {
        heading: 'Aggiornamento dalla versione 1.0',
        points: [
          'Le impostazioni, l’elenco dei vantaggi e tutti i comandi continuano a funzionare.',
          'Ora i messaggi dicono quando termina la concentrazione, e su quale incantesimo.',
          'I token che hanno già l’indicatore vengono riconosciuti all’avvio.',
        ],
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          'Nessun tiro salvezza quando i punti ferita scendono: controlla che il token abbia l’indicatore e che Barra dei PF sia la barra che hai cambiato. I danni inflitti da altre Mod, come AlterBars, vengono rilevati entro 2 secondi dal loro comando.',
          'Il modificatore è 0: confronta l’Attributo bonus con la scheda del personaggio.',
          'Gli incantesimi lanciati dalla scheda non vengono rilevati: attiva Modalità debug, lancia di nuovo l’incantesimo e leggi la console dell’API.',
          'Due personaggi hanno lo stesso nome: il rilevamento usa la prima corrispondenza. Dai ai personaggi nomi unici.',
        ],
      },
      languages: {
        heading: 'Lingue',
        body: 'Concentration è tradotto nelle lingue qui sotto. Scegline una con l’impostazione Lingua.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome originale',
        switch: 'Fai clic su un codice per passare a quella lingua.',
      },
      credits: {
        heading: 'Crediti',
        original: 'Mod originale di',
        maintainer: 'Mantenuto da',
        support: 'Segnala bug e idee sul forum delle Mod di Roll20 o su GitHub.',
      },
      footer: 'I pulsanti per ogni azione sono nella dispensa «{deck}».',
    },
  };

  const TRANSLATION$9 = {
    titles: {
      menu: 'Concentration 設定',
      help: 'Concentration コマンド',
      status: '精神集中しているキャラクター',
      advantage: '精神集中セーヴの有利',
      reset: '精神集中のリセット',
      concentration: '精神集中',
      save: '精神集中セーヴ',
      check: '精神集中の判定',
    },
    welcome: {
      body: 'Concentration {version} の準備ができました。まず術者のトークンを選択し、{command} に続けて呪文名を入力してください。設定はメニューにあります。',
    },
    ready: {
      body: 'Concentration {version} の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    messages: {
      migrated:
        'バージョン 1.0 からアップグレードしました。設定と有利のリストは引き継がれ、以前のマクロもそのまま使えます。',
      reconciled:
        'マップの状態に合わせました：精神集中中のトークンを {added} 個見つけ、古い記録を {dropped} 件削除しました。',
      settingChanged: '{setting} を {value} にしました。',
      confirmReset:
        'すべての設定を初期値に戻し、有利のリストを消去しますか？マップ上の精神集中マーカーはそのまま残ります。',
      reset: '設定を初期値に戻しました。',
      journal: 'ハンドアウトを作り直しました：{help}、{deck}。',
    },
    notices: {
      started: '{name} は {spell} への精神集中を始めました。',
      startedNoSpell: '{name} は精神集中を始めました。',
      switched: '{name} は {old} への精神集中をやめ、{spell} に精神集中を切り替えました。',
      switchedNoSpell: '{name} は精神集中を始めました。',
      ended: '{name} は {spell} への精神集中を終えました。',
      endedNoSpell: '{name} は精神集中を終えました。',
      lost: '{name} の {spell} への精神集中が途切れました。',
      lostNoSpell: '{name} の精神集中が途切れました。',
      kept: '{name} は {spell} への精神集中を維持しています。',
      keptNoSpell: '{name} は精神集中を維持しています。',
      zeroHp: '{name} はヒット・ポイントが 0 になり、{spell} への精神集中が途切れました。',
      zeroHpNoSpell: '{name} はヒット・ポイントが 0 になり、精神集中が途切れました。',
      checkNeeded:
        '{name} は精神集中を維持するため、耐久力セーヴィング・スロー（{dc}）を行う必要があります。',
    },
    save: {
      dc: '難易度',
      dcValue: '難易度{dc}',
      modifier: '修正値',
      roll: 'ロール',
      advantageRoll: '{first} と {second}（有利）',
      success: '成功',
      failure: '失敗',
    },
    menu: {
      concentratingCount: '精神集中中：{count}',
      settings: '設定',
      footer:
        '{command} と入力するとここに戻ります。すべてのボタンは「{deck}」ハンドアウトにもあります。',
    },
    status: {
      none: '精神集中しているキャラクターはいません。',
    },
    advantage: {
      intro:
        'オンにしたキャラクターは、特技《ウォー・キャスター》と同じように、精神集中セーヴを有利でロールします。自動ロールのセーヴに適用されます。',
      none: 'このゲームにはキャラクターがいません。',
    },
    buttons: {
      roll: 'ロール',
      advantage: '有利',
      status: 'ステータス',
      advantageMenu: '有利メニュー',
      help: 'ヘルプ',
      reset: 'リセット',
      confirmReset: '設定をリセット',
      end: '終了',
      menu: 'メニュー',
      concentrate: '精神集中する呪文…',
      toggle: '切り替え',
      journal: 'ハンドアウト再作成',
      deck: 'コマンドデッキ',
      hideReady: '読み込み時に隠す',
    },
    prompts: {
      spell: '呪文',
    },
    values: {
      on: 'オン',
      off: 'オフ',
      bar: 'バー {bar}',
      unnamed: '名前なし',
      sendTo: {
        everyone: '全員',
        character: 'キャラクター',
        gm: 'GM',
      },
      supportMode: {
        basic: '基本',
        detailed: '詳細',
      },
    },
    settings: {
      language: {
        label: '言語',
        desc: 'チャット・メッセージとハンドアウトの言語。',
      },
      command: {
        label: 'コマンド',
        desc: '「!」を除いたチャット・コマンド。バージョン 1.0 のマクロは concentration を使います。',
      },
      statusmarker: {
        label: 'ステータス・マーカー',
        desc: '精神集中を示すトークン・マーカー。カスタムのトークン・マーカーも使えます。',
      },
      bar: {
        label: 'HP バー',
        desc: 'ヒット・ポイントを入れるトークンのバー。このバーにダメージを受けると精神集中セーヴが必要になります。',
      },
      send_reminder_to: {
        label: '通知の送信先',
        desc: '精神集中のメッセージとセーヴを見る人：全員、GM、またはキャラクターのプレイヤー（GM にも写しが届きます）。',
      },
      auto_add_concentration_marker: {
        label: '集中マーカー自動追加',
        desc: 'シートから精神集中の呪文を発動したときにマーカーを付けます。',
        hint: 'D&D 5e 2014（OGL）と 2024 のシート。',
      },
      auto_roll_save: {
        label: 'セーヴ自動ロール',
        desc: '精神集中中のトークンがダメージを受けたらすぐにセーヴをロールします。オフのときは、通知に「ロール」と「有利」のボタンが付きます。',
      },
      show_roll_button: {
        label: 'ロール・ボタン',
        desc: '「セーヴ自動ロール」がオフのとき、通知に「ロール」と「有利」のボタンを付けます。',
      },
      end_at_zero: {
        label: 'HP 0 で終了',
        desc: 'トークンのヒット・ポイントが 0 になったら、セーヴなしで精神集中を終了します。',
      },
      bonus_attribute: {
        label: 'ボーナス属性',
        desc: '精神集中セーヴに加えるシートの属性。constitution_save_mod は D&D 5e 2014 と 2024 のシートで使えます。',
      },
      debug: {
        label: 'デバッグ・モード',
        desc: 'サポート依頼用に、呪文の検出とセーヴについてのメモを API コンソールに書き出します。',
      },
      support_mode: {
        label: 'サポート・モード',
        desc: '「デバッグ・モード」が書き出す量：基本（短い）または詳細。',
      },
      showReadyMessage: {
        label: '読み込み時に準備完了メッセージを表示',
        desc: 'API サンドボックスが起動するたびに、メニュー・ヘルプ・ステータスのボタン付きの短いカードを GM にささやきます。',
      },
    },
    help: {
      menu: '何も選択していないとき（GM）：設定を開きます。トークンを選択しているとき：精神集中を開始または終了します。',
      toggle:
        '選択中のトークンで呪文への精神集中を開始します。別の呪文名を指定すると切り替わり、もう一度実行すると終了します。',
      end: '選択中のトークンの精神集中を終了します。',
      status: '精神集中しているキャラクターを「終了」ボタン付きで一覧表示します。',
      config: '設定を変更します。例：config auto_roll_save|false。',
      advantageMenu: '精神集中セーヴを有利でロールするキャラクターを選びます。',
      toggleAdvantage: 'キャラクター 1 人の有利をオンまたはオフにします。',
      roll: '通知の「ロール」または「有利」ボタンからセーヴをロールします。',
      journal: '「ヘルプ」と「コマンドデッキ」のハンドアウトを作り直します。',
      reset: 'すべての設定を初期値に戻します。',
      help: 'この一覧を表示します。',
      footer: '詳しい説明は「{help}」ハンドアウトに、ボタンは「{deck}」ハンドアウトにあります。',
      playerFooter: '先に自分のトークンを選択してください。',
    },
    errors: {
      noSelection: '先にトークンを選択してください。',
      notYours: '精神集中を変更できるのは、自分が操作するトークンだけです。',
      gmOnly: 'このコマンドは GM だけが使えます。',
      notConcentrating: 'そのトークンは精神集中していません。',
      unknownSetting: '「{key}」という設定はありません。',
      badSettingValue: '「{value}」は {key} に使える値ではありません。',
      rollExpired: 'このボタンは期限切れです。',
      unknownCharacter: 'そのキャラクターはもう存在しません。',
      internal: '問題が発生しました。詳細は API コンソールにあります。',
    },
    hints: {
      noSelection: '術者のトークンを選択してから、もう一度コマンドを実行してください。',
      rollExpired:
        'ボタンは 1 回だけ、10 分間有効です。新しいボタンが必要なら、もう一度トークンにダメージを与えてください。',
      unknownSetting: '何も選択せずにコマンドを入力すると、設定が表示されます。',
    },
    warnings: {
      unknownMarker:
        'ステータス・マーカー「{marker}」はこのゲームのマーカーにありません。設定で別のマーカーを選んでください。',
    },
    deck: {
      subtitle: 'コマンドデッキ',
      selected: '選択中のトークン',
      selectedDesc: '先に術者のトークンを選択してください。',
      table: 'テーブル',
      tableDesc: '誰が精神集中しているか、誰がセーヴに有利を得るかを確認します。',
      tools: 'ツール',
      toolsDesc: '設定、コマンド一覧、ハンドアウト。',
      footer: '詳しい説明は「{help}」ハンドアウトにあります。',
    },
    handout: {
      versionLabel: 'バージョン',
      subtitle: 'D&D 5e の精神集中マーカー、通知、セーヴ',
      overview: {
        heading: '概要',
        body: 'Concentration は、誰がどの呪文に精神集中しているかを記録します。術者のトークンにマーカーを付け、そのトークンがダメージを受けると耐久力セーヴをロール（または要求）し、精神集中が終わるとテーブルに知らせます。',
      },
      quickStart: {
        heading: 'クイック・スタート',
        steps: [
          '術者のトークンを選択し、!concentration に続けて呪文名を入力します。例：!concentration Bless。',
          'トークンのバーのバブルでヒット・ポイントを変更します。セーヴは難易度 10、または受けたダメージの半分の高い方でロールされます。',
          '同じコマンドをもう一度実行するか、マーカーを外すと、精神集中が終わります。',
          '何も選択せずに !concentration と入力すると、設定が開きます。',
        ],
      },
      concentrating: {
        heading: '精神集中',
        points: [
          '別の呪文名を指定すると、新しい精神集中の呪文を発動したときと同じように、精神集中がその呪文に切り替わります。',
          'トークンに手でマーカーを付けると、呪文なしで精神集中が始まります。マーカーを外すかトークンを削除すると終わります。',
          '精神集中中のキャラクターにリンクされた新しいトークンにはマーカーが付き、マーカー付きで貼り付けたトークンも追跡されます。',
          'ヒット・ポイントのバーがリンクされた同じキャラクターのトークンは、精神集中を共有します。1 枚のシートから出したゴブリンの群れのようなリンクなしのトークンは、それぞれ個別に精神集中します。',
          '精神集中の開始、切り替え、終了のたびに、全員にメッセージが表示されます（「通知の送信先」で別の設定にした場合を除く）。',
        ],
      },
      saves: {
        heading: '精神集中セーヴ',
        points: [
          '難易度は 10 か受けたダメージの半分の高い方で、上限は難易度 30 です。',
          '修正値はキャラクター・シートの「ボーナス属性」から取ります。値がなければ 0 として扱います。',
          '「セーヴ自動ロール」はすぐにロールします。オフのときは、通知にプレイヤーまたは GM 用の「ロール」と「有利」のボタンが付きます。',
          'セーヴに失敗すると精神集中が終わります。「HP 0 で終了」がオンなら、ヒット・ポイントが 0 になるとセーヴなしで終わります。',
          '「有利メニュー」で、特技《ウォー・キャスター》（War Caster）と同じように、キャラクターの自動セーヴに有利を与えられます。',
        ],
      },
      automatic: {
        heading: 'シートから発動した呪文',
        points: [
          '「集中マーカー自動追加」がオンなら、D&D 5e 2014（OGL）または 2024 のシートから精神集中の呪文を発動するとマーカーが付きます。',
          '術者が見ているページにあるトークンにマーカーが付きます。そこになければ、どのページのトークンでも付きます。',
          '対象になるのは GM、他の Mod、またはそのキャラクターのプレイヤーからのカードだけです。同じ呪文をもう一度発動しても何も変わりません。',
          '特技《ウォー・キャスター》のように、本文で精神集中に触れているだけの D&D 2024 のカードは、精神集中を開始することはあっても、呪文を置き換えることはありません。',
          'D&D 2024 のシートには Experimental API サーバーが必要な場合があります。呪文が検出された理由、されなかった理由は「デバッグ・モード」をオンにすると確認できます。',
        ],
      },
      players: {
        heading: 'プレイヤー',
        points: [
          'プレイヤーは自分が操作するトークンの精神集中を開始・終了でき、自分のセーヴでは「ロール」と「有利」のボタンを使えます。',
          '「通知の送信先」を「キャラクター」にすると、メッセージはキャラクターのプレイヤーと GM にささやかれます。',
        ],
      },
      commands: {
        heading: 'コマンド',
        intro: 'ScriptCards など他の Mod からも、これらのコマンドを送れます。',
        colCommand: 'コマンド',
        colDesc: '内容',
      },
      settings: {
        heading: '設定',
        intro:
          '設定カードのボタンか、config <key>|<value> で設定を変更します。一部は Mod のページでも設定できます。',
        colKey: 'キー',
        colName: '名前',
        colDesc: '内容',
      },
      upgrading: {
        heading: 'バージョン 1.0 からのアップグレード',
        points: [
          '設定、有利のリスト、すべてのコマンドはそのまま使えます。',
          'メッセージで、精神集中がいつ、どの呪文について終わったかがわかるようになりました。',
          'すでにマーカーが付いているトークンは、起動時に読み込まれます。',
        ],
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          'ヒット・ポイントが減ってもセーヴが行われない：トークンにマーカーが付いているか、「HP バー」が変更したバーと一致しているかを確認してください。AlterBars など他の Mod によるダメージは、そのコマンドから 2 秒以内に検知されます。',
          '修正値が 0 になる：「ボーナス属性」をキャラクター・シートと照らし合わせて確認してください。',
          'シートから発動した呪文が検出されない：「デバッグ・モード」をオンにして呪文をもう一度発動し、API コンソールを確認してください。',
          '2 人のキャラクターが同じ名前：検出では最初に一致したキャラクターが使われます。キャラクターには別々の名前を付けてください。',
        ],
      },
      languages: {
        heading: '言語',
        body: 'Concentration は以下の言語に翻訳されています。「言語」の設定で選んでください。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語名',
        switch: 'コードをクリックするとその言語に切り替わります。',
      },
      credits: {
        heading: 'クレジット',
        original: '元の Mod の作者：',
        maintainer: '管理者：',
        support: 'バグやアイデアは Roll20 の Mod フォーラムか GitHub でお知らせください。',
      },
      footer: 'すべての操作のボタンは「{deck}」ハンドアウトにあります。',
    },
  };

  const TRANSLATION$8 = {
    titles: {
      menu: 'Concentration 설정',
      help: 'Concentration 명령어',
      status: '집중 중인 캐릭터',
      advantage: '집중 내성 굴림의 이점',
      reset: '집중 초기화',
      concentration: '집중',
      save: '집중 내성 굴림',
      check: '집중 판정',
    },
    welcome: {
      body: 'Concentration {version} 준비 완료. 시작하려면 시전자의 토큰을 선택하고 {command} 뒤에 주문 이름을 입력하세요. 설정은 메뉴에 있습니다.',
    },
    ready: {
      body: 'Concentration {version} 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    messages: {
      migrated:
        '버전 1.0에서 업그레이드했습니다. 설정과 이점 목록은 그대로 유지되며, 기존 매크로도 계속 작동합니다.',
      reconciled:
        '맵 상태를 반영했습니다: 집중 중인 토큰 {added}개를 찾았고, 오래된 항목 {dropped}개를 지웠습니다.',
      settingChanged: '{setting}: 이제 {value}입니다.',
      confirmReset:
        '모든 설정을 기본값으로 되돌리고 이점 목록을 비울까요? 맵의 집중 마커는 그대로 남습니다.',
      reset: '설정을 기본값으로 되돌렸습니다.',
      journal: '핸드아웃을 다시 만들었습니다: {help}, {deck}.',
    },
    notices: {
      started: '{name}이(가) 이제 {spell}에 집중합니다.',
      startedNoSpell: '{name}이(가) 이제 집중합니다.',
      switched: '{name}이(가) {old}에 대한 집중을 멈추고 이제 {spell}에 집중합니다.',
      switchedNoSpell: '{name}이(가) 이제 집중합니다.',
      ended: '{name}이(가) 더 이상 {spell}에 집중하지 않습니다.',
      endedNoSpell: '{name}이(가) 더 이상 집중하지 않습니다.',
      lost: '{name}의 {spell} 집중이 깨졌습니다.',
      lostNoSpell: '{name}의 집중이 깨졌습니다.',
      kept: '{name}이(가) {spell}에 대한 집중을 유지합니다.',
      keptNoSpell: '{name}이(가) 집중을 유지합니다.',
      zeroHp: '{name}의 히트 포인트가 0이 되어 {spell} 집중이 깨졌습니다.',
      zeroHpNoSpell: '{name}의 히트 포인트가 0이 되어 집중이 깨졌습니다.',
      checkNeeded: '{name}은(는) 집중을 유지하려면 건강 내성 굴림({dc})을 해야 합니다.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: '수정치',
      roll: '굴림',
      advantageRoll: '{first}, {second} (이점)',
      success: '성공',
      failure: '실패',
    },
    menu: {
      concentratingCount: '현재 집중 중: {count}',
      settings: '설정',
      footer:
        '{command}을(를) 입력하면 여기로 돌아옵니다. 모든 버튼은 "{deck}" 핸드아웃에도 있습니다.',
    },
    status: {
      none: '집중 중인 캐릭터가 없습니다.',
    },
    advantage: {
      intro:
        '켜짐으로 설정한 캐릭터는 전쟁 시전자 재주처럼 집중 내성 굴림을 이점으로 굴립니다. 자동 내성 굴림에 적용됩니다.',
      none: '이 게임에 캐릭터가 없습니다.',
    },
    buttons: {
      roll: '굴림',
      advantage: '이점',
      status: '상태',
      advantageMenu: '이점 메뉴',
      help: '도움말',
      reset: '초기화',
      confirmReset: '설정 초기화',
      end: '종료',
      menu: '메뉴',
      concentrate: '집중할 주문…',
      toggle: '전환',
      journal: '핸드아웃 다시 만들기',
      deck: '명령 덱',
      hideReady: '불러올 때 숨기기',
    },
    prompts: {
      spell: '주문',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
      bar: '바 {bar}',
      unnamed: '이름 없음',
      sendTo: {
        everyone: '모두',
        character: '캐릭터',
        gm: 'GM',
      },
      supportMode: {
        basic: '기본',
        detailed: '상세',
      },
    },
    settings: {
      language: {
        label: '언어',
        desc: '채팅 메시지와 핸드아웃의 언어입니다.',
      },
      command: {
        label: '명령어',
        desc: '"!"를 뺀 채팅 명령어입니다. 버전 1.0 매크로는 concentration을 씁니다.',
      },
      statusmarker: {
        label: '상태 마커',
        desc: '집중을 나타내는 토큰 마커입니다. 사용자 지정 토큰 마커도 쓸 수 있습니다.',
      },
      bar: {
        label: 'HP 바',
        desc: '히트 포인트가 들어 있는 토큰 바입니다. 이 바에 피해를 입으면 집중 내성 굴림이 필요합니다.',
      },
      send_reminder_to: {
        label: '알림 대상',
        desc: '집중 메시지와 내성 굴림을 볼 사람: 모두, GM, 또는 캐릭터의 플레이어 (GM도 사본을 받습니다).',
      },
      auto_add_concentration_marker: {
        label: '집중 마커 자동 추가',
        desc: '시트에서 집중 주문을 시전하면 마커를 붙입니다.',
        hint: 'D&D 5e 2014 (OGL) 및 2024 시트.',
      },
      auto_roll_save: {
        label: '자동 내성 굴림',
        desc: '집중 중인 토큰이 피해를 입으면 바로 내성 굴림을 합니다. 꺼져 있으면 알림에 굴림 버튼과 이점 버튼이 붙습니다.',
      },
      show_roll_button: {
        label: '굴림 버튼',
        desc: '자동 내성 굴림이 꺼져 있을 때 알림에 굴림 버튼과 이점 버튼을 붙입니다.',
      },
      end_at_zero: {
        label: 'HP 0에서 종료',
        desc: '토큰의 히트 포인트가 0이 되면 내성 굴림 없이 집중을 끝냅니다.',
      },
      bonus_attribute: {
        label: '보너스 속성',
        desc: '집중 내성 굴림에 더하는 시트 속성입니다. constitution_save_mod는 D&D 5e 2014 및 2024 시트에서 작동합니다.',
      },
      debug: {
        label: '디버그 모드',
        desc: '지원 요청에 쓸 수 있도록 주문 감지와 내성 굴림에 관한 기록을 API 콘솔에 남깁니다.',
      },
      support_mode: {
        label: '지원 모드',
        desc: '디버그 모드가 남기는 기록의 양: 기본 (짧게) 또는 상세.',
      },
      showReadyMessage: {
        label: '불러올 때 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 상태 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
    },
    help: {
      menu: '아무것도 선택하지 않았을 때 (GM): 설정을 엽니다. 토큰을 선택했을 때: 집중을 시작하거나 끝냅니다.',
      toggle:
        '선택한 토큰으로 주문에 집중을 시작합니다. 다른 주문 이름을 지정하면 전환되고, 다시 실행하면 끝납니다.',
      end: '선택한 토큰의 집중을 끝냅니다.',
      status: '집중 중인 캐릭터를 종료 버튼과 함께 보여 줍니다.',
      config: '설정을 바꿉니다. 예: config auto_roll_save|false.',
      advantageMenu: '집중 내성 굴림을 이점으로 굴릴 캐릭터를 고릅니다.',
      toggleAdvantage: '캐릭터 한 명의 이점을 켜거나 끕니다.',
      roll: '알림의 굴림 또는 이점 버튼으로 내성 굴림을 합니다.',
      journal: '도움말 핸드아웃과 명령 덱 핸드아웃을 다시 만듭니다.',
      reset: '모든 설정을 기본값으로 되돌립니다.',
      help: '이 목록을 보여 줍니다.',
      footer: '자세한 설명은 "{help}" 핸드아웃에, 버튼은 "{deck}" 핸드아웃에 있습니다.',
      playerFooter: '먼저 자신의 토큰을 선택하세요.',
    },
    errors: {
      noSelection: '먼저 토큰을 선택하세요.',
      notYours: '자신이 조종하는 토큰의 집중만 바꿀 수 있습니다.',
      gmOnly: '그 명령어는 GM만 쓸 수 있습니다.',
      notConcentrating: '그 토큰은 집중하고 있지 않습니다.',
      unknownSetting: '"{key}"라는 설정은 없습니다.',
      badSettingValue: '"{value}"은(는) {key}에 쓸 수 없는 값입니다.',
      rollExpired: '그 버튼은 만료되었습니다.',
      unknownCharacter: '그 캐릭터는 더 이상 없습니다.',
      internal: '문제가 생겼습니다. 자세한 내용은 API 콘솔에 있습니다.',
    },
    hints: {
      noSelection: '시전자의 토큰을 선택한 뒤 명령어를 다시 실행하세요.',
      rollExpired:
        '버튼은 한 번만, 10분 동안 작동합니다. 새 버튼이 필요하면 토큰에 다시 피해를 주세요.',
      unknownSetting: '아무것도 선택하지 않고 명령어를 입력하면 설정이 보입니다.',
    },
    warnings: {
      unknownMarker:
        '상태 마커 "{marker}"은(는) 이 게임의 마커가 아닙니다. 설정에서 다른 마커를 고르세요.',
    },
    deck: {
      subtitle: '명령 덱',
      selected: '선택한 토큰',
      selectedDesc: '먼저 시전자의 토큰을 선택하세요.',
      table: '테이블',
      tableDesc: '누가 집중 중인지, 누가 내성 굴림에 이점을 받는지 확인합니다.',
      tools: '도구',
      toolsDesc: '설정, 명령어 목록, 핸드아웃.',
      footer: '자세한 설명은 "{help}" 핸드아웃에 있습니다.',
    },
    handout: {
      versionLabel: '버전',
      subtitle: 'D&D 5e용 집중 마커, 알림, 내성 굴림',
      overview: {
        heading: '개요',
        body: 'Concentration은 누가 어떤 주문에 집중하고 있는지 추적합니다. 시전자의 토큰에 마커를 붙이고, 그 토큰이 피해를 입으면 건강 내성 굴림을 굴리거나 요청하며, 집중이 끝나면 테이블에 알립니다.',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '시전자의 토큰을 선택하고 !concentration 뒤에 주문 이름을 입력합니다. 예: !concentration Bless.',
          '토큰의 바 버블에서 히트 포인트를 바꿉니다. 내성 굴림은 DC 10 또는 받은 피해의 절반 중 높은 쪽으로 굴립니다.',
          '같은 명령어를 다시 실행하거나 마커를 떼면 집중이 끝납니다.',
          '아무것도 선택하지 않고 !concentration을 입력하면 설정이 열립니다.',
        ],
      },
      concentrating: {
        heading: '집중',
        points: [
          '다른 주문 이름을 지정하면, 새 집중 주문을 시전할 때처럼 집중이 그 주문으로 바뀝니다.',
          '토큰에 직접 마커를 붙이면 주문 없이 집중이 시작되고, 마커를 떼거나 토큰을 지우면 끝납니다.',
          '집중 중인 캐릭터에 연결된 새 토큰에는 마커가 붙고, 마커가 붙은 채로 붙여 넣은 토큰도 추적합니다.',
          '히트 포인트 바가 연결된 같은 캐릭터의 토큰들은 집중을 공유합니다. 시트 하나로 만든 고블린 무리처럼 연결되지 않은 토큰은 각자 따로 집중합니다.',
          '집중이 시작, 전환, 종료될 때마다 모두에게 메시지가 보입니다. 알림 대상 설정으로 바꿀 수 있습니다.',
        ],
      },
      saves: {
        heading: '집중 내성 굴림',
        points: [
          'DC는 10과 받은 피해의 절반 중 높은 쪽이며, 최대 DC 30입니다.',
          '수정치는 캐릭터 시트의 보너스 속성에서 가져옵니다. 값이 없으면 0으로 계산합니다.',
          '자동 내성 굴림을 켜면 바로 굴립니다. 꺼져 있으면 알림에 플레이어나 GM을 위한 굴림 버튼과 이점 버튼이 붙습니다.',
          '내성 굴림에 실패하면 집중이 끝납니다. HP 0에서 종료가 켜져 있으면 히트 포인트가 0이 될 때 내성 굴림 없이 끝납니다.',
          '이점 메뉴로 전쟁 시전자(War Caster) 재주처럼 캐릭터의 자동 내성 굴림에 이점을 줄 수 있습니다.',
        ],
      },
      automatic: {
        heading: '시트에서 시전한 주문',
        points: [
          '집중 마커 자동 추가가 켜져 있으면, D&D 5e 2014 (OGL) 또는 2024 시트에서 집중 주문을 시전할 때 마커가 붙습니다.',
          '시전자가 보고 있는 페이지의 토큰에 마커가 붙습니다. 그 페이지에 없으면 어느 페이지의 토큰이든 붙습니다.',
          'GM, 다른 Mod, 또는 그 캐릭터의 플레이어가 보낸 카드만 인정합니다. 같은 주문을 다시 시전해도 아무것도 바뀌지 않습니다.',
          '전쟁 시전자 재주처럼 본문에서 집중을 언급하기만 하는 D&D 2024 카드는 집중을 시작할 수는 있지만 주문을 대체하지는 않습니다.',
          'D&D 2024 시트는 Experimental API 서버가 필요할 수 있습니다. 주문이 감지되거나 감지되지 않은 이유는 디버그 모드를 켜서 확인하세요.',
        ],
      },
      players: {
        heading: '플레이어',
        points: [
          '플레이어는 자신이 조종하는 토큰의 집중을 시작하고 끝낼 수 있으며, 자신의 내성 굴림에서 굴림 버튼과 이점 버튼을 쓸 수 있습니다.',
          '알림 대상을 캐릭터로 설정하면 메시지가 캐릭터의 플레이어와 GM에게 귓속말로 전달됩니다.',
        ],
      },
      commands: {
        heading: '명령어',
        intro: 'ScriptCards 같은 다른 Mod도 이 명령어를 보낼 수 있습니다.',
        colCommand: '명령어',
        colDesc: '기능',
      },
      settings: {
        heading: '설정',
        intro:
          '설정 카드의 버튼이나 config <key>|<value>로 설정을 바꿉니다. 일부는 Mod 페이지에서도 설정할 수 있습니다.',
        colKey: '키',
        colName: '이름',
        colDesc: '기능',
      },
      upgrading: {
        heading: '버전 1.0에서 업그레이드',
        points: [
          '설정, 이점 목록, 모든 명령어가 그대로 작동합니다.',
          '이제 메시지가 집중이 언제, 어떤 주문에서 끝났는지 알려 줍니다.',
          '이미 마커가 붙은 토큰은 시작할 때 자동으로 인식합니다.',
        ],
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          '히트 포인트가 줄어도 내성 굴림이 없음: 토큰에 마커가 있는지, HP 바가 바꾼 바와 같은지 확인하세요. AlterBars 같은 다른 Mod가 준 피해는 그 명령 후 2초 안에 감지됩니다.',
          '수정치가 0임: 보너스 속성을 캐릭터 시트와 대조해 확인하세요.',
          '시트에서 시전한 주문이 감지되지 않음: 디버그 모드를 켜고 주문을 다시 시전한 뒤 API 콘솔을 확인하세요.',
          '두 캐릭터의 이름이 같음: 감지는 처음 일치하는 캐릭터를 씁니다. 캐릭터마다 다른 이름을 붙이세요.',
        ],
      },
      languages: {
        heading: '언어',
        body: 'Concentration은 아래 언어로 번역되어 있습니다. 언어 설정에서 고르세요.',
        colCode: '코드',
        colName: '언어',
        colNative: '고유 이름',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
      },
      credits: {
        heading: '만든 사람',
        original: '원작 Mod 제작자:',
        maintainer: '관리자:',
        support: '버그와 아이디어는 Roll20 Mod 포럼이나 GitHub에 알려 주세요.',
      },
      footer: '모든 동작의 버튼은 "{deck}" 핸드아웃에 있습니다.',
    },
  };

  const TRANSLATION$7 = {
    titles: {
      menu: 'Ustawienia koncentracji',
      help: 'Polecenia koncentracji',
      status: 'Kto się koncentruje?',
      advantage: 'Ułatwienie w rzutach na koncentrację',
      reset: 'Resetowanie koncentracji',
      concentration: 'Koncentracja',
      save: 'Rzut obronny na koncentrację',
      check: 'Test koncentracji',
    },
    welcome: {
      body: 'Concentration {version} jest gotowy. Aby zacząć, zaznacz żeton rzucającego i wpisz {command} z nazwą dowolnego zaklęcia. Ustawienia znajdziesz w menu.',
    },
    ready: {
      body: 'Concentration {version} jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    messages: {
      migrated:
        'Zaktualizowano z wersji 1.0. Twoje ustawienia i lista ułatwień zostały zachowane, a stare makra nadal działają.',
      reconciled:
        'Zsynchronizowano z mapą: znalezione koncentrujące się żetony: {added}, usunięte stare wpisy: {dropped}.',
      settingChanged: '{setting}: teraz {value}.',
      confirmReset:
        'Przywrócić wszystkie ustawienia domyślne i wyczyścić listę ułatwień? Znaczniki koncentracji na mapie zostaną.',
      reset: 'Przywrócono ustawienia domyślne.',
      journal: 'Odtworzono materiały: {help} i {deck}.',
    },
    notices: {
      started: '{name} koncentruje się teraz na zaklęciu {spell}.',
      startedNoSpell: '{name} koncentruje się teraz.',
      switched:
        '{name} przestaje koncentrować się na zaklęciu {old} i koncentruje się teraz na zaklęciu {spell}.',
      switchedNoSpell: '{name} koncentruje się teraz.',
      ended: '{name} nie koncentruje się już na zaklęciu {spell}.',
      endedNoSpell: '{name} nie koncentruje się już.',
      lost: '{name} traci koncentrację na zaklęciu {spell}.',
      lostNoSpell: '{name} traci koncentrację.',
      kept: '{name} utrzymuje koncentrację na zaklęciu {spell}.',
      keptNoSpell: '{name} utrzymuje koncentrację.',
      zeroHp: '{name} spada do 0 punktów wytrzymałości i traci koncentrację na zaklęciu {spell}.',
      zeroHpNoSpell: '{name} spada do 0 punktów wytrzymałości i traci koncentrację.',
      checkNeeded: '{name} musi wykonać rzut obronny na Kondycję, aby utrzymać koncentrację: {dc}.',
    },
    save: {
      dc: 'ST',
      dcValue: 'ST {dc}',
      modifier: 'Modyfikator',
      roll: 'Rzut',
      advantageRoll: '{first} i {second} (ułatwienie)',
      success: 'Sukces',
      failure: 'Porażka',
    },
    menu: {
      concentratingCount: 'Koncentruje się teraz: {count}',
      settings: 'Ustawienia',
      footer: 'Wpisz {command}, aby tu wrócić. Wszystkie przyciski są też w materiale „{deck}”.',
    },
    status: {
      none: 'Nikt się nie koncentruje.',
    },
    advantage: {
      intro:
        'Postacie ustawione na Wł. wykonują rzuty na koncentrację z ułatwieniem, jak przy atucie Wojenny czarodziej. Dotyczy to rzutów wykonywanych automatycznie.',
      none: 'W tej grze nie ma żadnych postaci.',
    },
    buttons: {
      roll: 'Rzuć',
      advantage: 'Ułatwienie',
      status: 'Stan',
      advantageMenu: 'Menu ułatwień',
      help: 'Pomoc',
      reset: 'Resetuj',
      confirmReset: 'Resetuj ustawienia',
      end: 'Zakończ',
      menu: 'Menu',
      concentrate: 'Koncentruj się na…',
      toggle: 'Przełącz',
      journal: 'Odtwórz materiały',
      deck: 'Panel poleceń',
      hideReady: 'Ukryj przy wczytaniu',
    },
    prompts: {
      spell: 'Zaklęcie',
    },
    values: {
      on: 'Wł.',
      off: 'Wył.',
      bar: 'Pasek {bar}',
      unnamed: 'Bez nazwy',
      sendTo: {
        everyone: 'Wszyscy',
        character: 'Postać',
        gm: 'MG',
      },
      supportMode: {
        basic: 'Podstawowy',
        detailed: 'Szczegółowy',
      },
    },
    settings: {
      language: {
        label: 'Język',
        desc: 'Język wiadomości na czacie i materiałów.',
      },
      command: {
        label: 'Polecenie',
        desc: 'Polecenie czatu bez „!”. Makra z wersji 1.0 używają concentration.',
      },
      statusmarker: {
        label: 'Znacznik stanu',
        desc: 'Znacznik żetonu, który pokazuje koncentrację. Można użyć własnych znaczników.',
      },
      bar: {
        label: 'Pasek PW',
        desc: 'Pasek żetonu z punktami wytrzymałości. Obrażenia na nim wymagają rzutu na koncentrację.',
      },
      send_reminder_to: {
        label: 'Wysyłaj przypomnienia do',
        desc: 'Kto widzi wiadomości i rzuty na koncentrację: wszyscy, MG albo gracze danej postaci (MG dostaje kopię).',
      },
      auto_add_concentration_marker: {
        label: 'Auto znacznik koncentracji',
        desc: 'Dodaje znacznik, gdy zaklęcie wymagające koncentracji zostanie rzucone z karty postaci.',
        hint: 'Karty postaci D&D 5e 2014 (OGL) i 2024.',
      },
      auto_roll_save: {
        label: 'Automatyczny rzut',
        desc: 'Wykonuje rzut, gdy tylko koncentrujący się żeton otrzyma obrażenia. Gdy wyłączone, przypomnienie ma przyciski Rzuć i Ułatwienie.',
      },
      show_roll_button: {
        label: 'Przycisk rzutu',
        desc: 'Dodaje przyciski Rzuć i Ułatwienie do przypomnienia, gdy Automatyczny rzut jest wyłączony.',
      },
      end_at_zero: {
        label: 'Koniec przy 0 PW',
        desc: 'Kończy koncentrację bez rzutu, gdy żeton spadnie do 0 punktów wytrzymałości.',
      },
      bonus_attribute: {
        label: 'Atrybut premii',
        desc: 'Atrybut karty postaci dodawany do rzutów na koncentrację. constitution_save_mod działa na kartach D&D 5e 2014 i 2024.',
      },
      debug: {
        label: 'Tryb debugowania',
        desc: 'Zapisuje w konsoli API informacje o wykrywaniu zaklęć i rzutach, przydatne przy zgłaszaniu problemów.',
      },
      support_mode: {
        label: 'Tryb wsparcia',
        desc: 'Ile zapisuje Tryb debugowania: Podstawowy (krótko) lub Szczegółowy.',
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy wczytaniu',
        desc: 'Przy każdym uruchomieniu piaskownicy API szepcze MG krótką kartę z przyciskami Menu, Pomoc i Stan.',
      },
    },
    help: {
      menu: 'Bez zaznaczenia (MG): otwiera ustawienia. Z zaznaczonymi żetonami: rozpoczyna lub kończy koncentrację.',
      toggle:
        'Zaznaczone żetony zaczynają koncentrować się na zaklęciu. Podaj inne zaklęcie, aby je zmienić; uruchom ponownie, aby zakończyć.',
      end: 'Kończy koncentrację zaznaczonych żetonów.',
      status: 'Pokazuje, kto się koncentruje, z przyciskami Zakończ.',
      config: 'Zmienia ustawienie, na przykład config auto_roll_save|false.',
      advantageMenu: 'Pozwala wybrać, które postacie wykonują rzuty na koncentrację z ułatwieniem.',
      toggleAdvantage: 'Włącza lub wyłącza ułatwienie dla jednej postaci.',
      roll: 'Wykonuje rzut z przycisku Rzuć lub Ułatwienie w przypomnieniu.',
      journal: 'Odtwarza materiały Pomoc i Panel poleceń.',
      reset: 'Przywraca wszystkie ustawienia domyślne.',
      help: 'Pokazuje tę listę.',
      footer: 'Pełna instrukcja jest w materiale „{help}”; przyciski są w materiale „{deck}”.',
      playerFooter: 'Najpierw zaznacz swój żeton.',
    },
    errors: {
      noSelection: 'Najpierw zaznacz żeton.',
      notYours: 'Możesz zmieniać koncentrację tylko żetonów, które kontrolujesz.',
      gmOnly: 'Tylko MG może użyć tego polecenia.',
      notConcentrating: 'Ten żeton się nie koncentruje.',
      unknownSetting: 'Nie ma ustawienia o nazwie „{key}”.',
      badSettingValue: '„{value}” nie jest prawidłową wartością dla {key}.',
      rollExpired: 'Ten przycisk wygasł.',
      unknownCharacter: 'Ta postać już nie istnieje.',
      internal: 'Coś poszło nie tak. Szczegóły są w konsoli API.',
    },
    hints: {
      noSelection: 'Zaznacz żeton rzucającego i uruchom polecenie ponownie.',
      rollExpired:
        'Przyciski działają raz i przez 10 minut. Zadaj żetonowi obrażenia ponownie, aby dostać nowy.',
      unknownSetting: 'Wpisz polecenie bez zaznaczenia, aby zobaczyć ustawienia.',
    },
    warnings: {
      unknownMarker:
        'Znacznik stanu „{marker}” nie należy do znaczników tej gry. Wybierz inny w ustawieniach.',
    },
    deck: {
      subtitle: 'Panel poleceń',
      selected: 'Zaznaczone żetony',
      selectedDesc: 'Najpierw zaznacz żeton rzucającego.',
      table: 'Przy stole',
      tableDesc: 'Zobacz, kto się koncentruje i kto ma ułatwienie w rzutach.',
      tools: 'Narzędzia',
      toolsDesc: 'Ustawienia, lista poleceń i materiały.',
      footer: 'Pełna instrukcja jest w materiale „{help}”.',
    },
    handout: {
      versionLabel: 'Wersja',
      subtitle: 'Znaczniki koncentracji, przypomnienia i rzuty obronne w D&D 5e',
      overview: {
        heading: 'Przegląd',
        body: 'Concentration śledzi, kto koncentruje się na jakim zaklęciu. Umieszcza znacznik na żetonie rzucającego, wykonuje (lub prosi o) rzut obronny na Kondycję, gdy ten żeton otrzyma obrażenia, i informuje drużynę, gdy koncentracja się kończy.',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Zaznacz żeton rzucającego i wpisz !concentration z nazwą zaklęcia, na przykład !concentration Bless.',
          'Zmień punkty wytrzymałości żetonu w dymku paska. Rzut wykonywany jest przeciwko ST 10 lub połowie obrażeń, jeśli ta jest wyższa.',
          'Uruchom to samo polecenie ponownie albo zdejmij znacznik, aby zakończyć koncentrację.',
          'Wpisz !concentration bez zaznaczenia, aby otworzyć ustawienia.',
        ],
      },
      concentrating: {
        heading: 'Koncentracja',
        points: [
          'Jeśli podasz inne zaklęcie, koncentracja przechodzi na nie, tak jak po rzuceniu nowego zaklęcia wymagającego koncentracji.',
          'Jeśli ręcznie nałożysz znacznik na żeton, koncentracja zaczyna się bez zaklęcia; zdjęcie znacznika lub usunięcie żetonu ją kończy.',
          'Nowy powiązany żeton koncentrującej się postaci dostaje znacznik, a wklejony żeton ze znacznikiem jest śledzony.',
          'Żetony jednej postaci z powiązanym paskiem punktów wytrzymałości dzielą koncentrację. Niepowiązane żetony, na przykład gromada goblinów z jednej karty, koncentrują się osobno.',
          'Wszyscy widzą wiadomość, gdy koncentracja się zaczyna, zmienia lub kończy, chyba że Wysyłaj przypomnienia do mówi inaczej.',
        ],
      },
      saves: {
        heading: 'Rzuty na koncentrację',
        points: [
          'ST wynosi 10 lub połowę otrzymanych obrażeń, zależnie od tego, która wartość jest wyższa, maksymalnie ST 30.',
          'Modyfikator pochodzi z Atrybutu premii na karcie postaci; brak wartości liczy się jako 0.',
          'Automatyczny rzut wykonuje rzut od razu. Gdy jest wyłączony, przypomnienie ma przyciski Rzuć i Ułatwienie dla gracza lub MG.',
          'Nieudany rzut kończy koncentrację. Gdy Koniec przy 0 PW jest włączony, koncentracja kończy się bez rzutu, jeśli żeton spadnie do 0 punktów wytrzymałości.',
          'Menu ułatwień daje postaci ułatwienie w rzutach automatycznych, tak jak atut Wojenny czarodziej.',
        ],
      },
      automatic: {
        heading: 'Zaklęcia rzucane z karty postaci',
        points: [
          'Gdy Auto znacznik koncentracji jest włączony, żeton dostaje znacznik, kiedy z karty postaci D&D 5e 2014 (OGL) lub 2024 zostanie rzucone zaklęcie wymagające koncentracji.',
          'Oznaczane są żetony rzucającego na stronie, którą ogląda; jeśli ich tam nie ma, to żetony na dowolnej stronie.',
          'Liczą się tylko karty od MG, innego Moda lub jednego z graczy postaci. Ponowne rzucenie tego samego zaklęcia niczego nie zmienia.',
          'Karta D&D 2024, która tylko wspomina o koncentracji w tekście, na przykład atut Wojenny czarodziej, może rozpocząć koncentrację, ale nigdy nie zastępuje zaklęcia.',
          'Karty postaci D&D 2024 mogą wymagać serwera API Experimental. Włącz Tryb debugowania, aby zobaczyć, dlaczego zaklęcie zostało lub nie zostało wykryte.',
        ],
      },
      players: {
        heading: 'Gracze',
        points: [
          'Gracze mogą rozpoczynać i kończyć koncentrację żetonów, które kontrolują, oraz używać przycisków Rzuć i Ułatwienie przy własnych rzutach.',
          'Gdy Wysyłaj przypomnienia do jest ustawione na Postać, wiadomości trafiają szeptem do graczy postaci i do MG.',
        ],
      },
      commands: {
        heading: 'Polecenia',
        intro: 'Inne Mody, na przykład ScriptCards, też mogą wysyłać te polecenia.',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      settings: {
        heading: 'Ustawienia',
        intro:
          'Zmieniaj ustawienia przyciskami na karcie ustawień albo poleceniem config <key>|<value>. Niektóre można też ustawić na stronie Moda.',
        colKey: 'Klucz',
        colName: 'Nazwa',
        colDesc: 'Co robi',
      },
      upgrading: {
        heading: 'Aktualizacja z wersji 1.0',
        points: [
          'Ustawienia, lista ułatwień i wszystkie polecenia nadal działają.',
          'Wiadomości mówią teraz, kiedy kończy się koncentracja i na jakim zaklęciu.',
          'Żetony, które już mają znacznik, są rozpoznawane przy uruchomieniu.',
        ],
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'Brak rzutu po spadku punktów wytrzymałości: sprawdź, czy żeton ma znacznik i czy Pasek PW to pasek, który zmieniono. Obrażenia z innych Modów, na przykład AlterBars, są wykrywane w ciągu 2 sekund od ich polecenia.',
          'Modyfikator wynosi 0: porównaj Atrybut premii z kartą postaci.',
          'Zaklęcia rzucane z karty nie są wykrywane: włącz Tryb debugowania, rzuć zaklęcie ponownie i przeczytaj konsolę API.',
          'Dwie postacie mają tę samą nazwę: wykrywanie używa pierwszego dopasowania. Nadaj postaciom unikalne nazwy.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Concentration jest przetłumaczony na poniższe języki. Wybierz jeden w ustawieniu Język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
        switch: 'Kliknij kod, aby przełączyć się na ten język.',
      },
      credits: {
        heading: 'Autorzy',
        original: 'Oryginalny Mod:',
        maintainer: 'Opiekun:',
        support: 'Zgłaszaj błędy i pomysły na forum Modów Roll20 lub na GitHubie.',
      },
      footer: 'Przyciski do wszystkich działań są w materiale „{deck}”.',
    },
  };

  const TRANSLATION$6 = {
    titles: {
      menu: 'Definições do Concentration',
      help: 'Comandos do Concentration',
      status: 'Quem está a concentrar-se',
      advantage: 'Vantagem nos testes de concentração',
      reset: 'Repor o Concentration',
      concentration: 'Concentração',
      save: 'Teste de concentração',
      check: 'Teste de concentração necessário',
    },
    welcome: {
      body: 'O Concentration {version} está pronto. Para começar, selecione o token de um conjurador e escreva {command} seguido do nome de uma magia. O menu tem as definições.',
    },
    ready: {
      body: 'O Concentration {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative «{setting}» nas Definições.',
    },
    messages: {
      migrated:
        'Atualizado a partir da versão 1.0. As suas definições e a sua lista de vantagem foram mantidas, e as suas macros antigas continuam a funcionar.',
      reconciled:
        'Sincronizado com o mapa: tokens em concentração encontrados: {added}; entradas antigas removidas: {dropped}.',
      settingChanged: '{setting} passou a {value}.',
      confirmReset:
        'Repor todas as definições nos valores predefinidos e limpar a lista de vantagem? Os marcadores de concentração no mapa mantêm-se.',
      reset: 'Definições repostas nos valores predefinidos.',
      journal: 'Folhetos reconstruídos: {help} e {deck}.',
    },
    notices: {
      started: '{name} está agora a concentrar-se em {spell}.',
      startedNoSpell: '{name} está agora a concentrar-se.',
      switched: '{name} deixa de se concentrar em {old} e está agora a concentrar-se em {spell}.',
      switchedNoSpell: '{name} está agora a concentrar-se.',
      ended: '{name} já não está a concentrar-se em {spell}.',
      endedNoSpell: '{name} já não está a concentrar-se.',
      lost: '{name} perde a concentração em {spell}.',
      lostNoSpell: '{name} perde a concentração.',
      kept: '{name} mantém a concentração em {spell}.',
      keptNoSpell: '{name} mantém a concentração.',
      zeroHp: '{name} desce a 0 pontos de vida e perde a concentração em {spell}.',
      zeroHpNoSpell: '{name} desce a 0 pontos de vida e perde a concentração.',
      checkNeeded:
        '{name} tem de fazer um teste de resistência de Constituição para manter a concentração: {dc}.',
    },
    save: {
      dc: 'CD',
      dcValue: 'CD {dc}',
      modifier: 'Modificador',
      roll: 'Lançamento',
      advantageRoll: '{first} e {second} (vantagem)',
      success: 'Sucesso',
      failure: 'Falha',
    },
    menu: {
      concentratingCount: 'Em concentração agora: {count}',
      settings: 'Definições',
      footer:
        'Escreva {command} para voltar aqui. Todos os botões estão também no folheto «{deck}».',
    },
    status: {
      none: 'Ninguém está a concentrar-se.',
    },
    advantage: {
      intro:
        'As personagens definidas como Ativado fazem os testes de concentração com vantagem, como com o talento Conjurador de Guerra. Isto aplica-se aos testes automáticos.',
      none: 'Não há personagens neste jogo.',
    },
    buttons: {
      roll: 'Lançar',
      advantage: 'Vantagem',
      status: 'Estado',
      advantageMenu: 'Menu de vantagem',
      help: 'Ajuda',
      reset: 'Repor',
      confirmReset: 'Repor definições',
      end: 'Terminar',
      menu: 'Menu',
      concentrate: 'Concentrar-se em…',
      toggle: 'Alternar',
      journal: 'Reconstruir folhetos',
      deck: 'Painel de comandos',
      hideReady: 'Ocultar ao carregar',
    },
    prompts: {
      spell: 'Magia',
    },
    values: {
      on: 'Ativado',
      off: 'Desativado',
      bar: 'Barra {bar}',
      unnamed: 'Sem nome',
      sendTo: {
        everyone: 'Todos',
        character: 'Personagem',
        gm: 'Mestre',
      },
      supportMode: {
        basic: 'Básico',
        detailed: 'Detalhado',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'O idioma das mensagens do chat e dos folhetos.',
      },
      command: {
        label: 'Comando',
        desc: 'O comando do chat, sem o «!». As macros da versão 1.0 usam concentration.',
      },
      statusmarker: {
        label: 'Marcador de estado',
        desc: 'O marcador de token que indica a concentração. Podem ser usados marcadores de token personalizados.',
      },
      bar: {
        label: 'Barra de PV',
        desc: 'A barra do token que guarda os pontos de vida. O dano nessa barra provoca um teste de concentração.',
      },
      send_reminder_to: {
        label: 'Enviar lembrete a',
        desc: 'Quem vê as mensagens e os testes de concentração: todos, o Mestre ou os jogadores da personagem (o Mestre recebe uma cópia).',
      },
      auto_add_concentration_marker: {
        label: 'Marcador auto. de conc.',
        desc: 'Coloca o marcador quando uma magia de concentração é lançada a partir de uma ficha.',
        hint: 'Fichas de D&D 5e 2014 (OGL) e 2024.',
      },
      auto_roll_save: {
        label: 'Teste automático',
        desc: 'Lança o teste assim que um token em concentração sofre dano. Quando desativado, o lembrete tem os botões Lançar e Vantagem.',
      },
      show_roll_button: {
        label: 'Botão de lançamento',
        desc: 'Acrescenta os botões Lançar e Vantagem ao lembrete quando Teste automático está desativado.',
      },
      end_at_zero: {
        label: 'Terminar a 0 PV',
        desc: 'Termina a concentração sem teste quando um token desce a 0 pontos de vida.',
      },
      bonus_attribute: {
        label: 'Atributo de bónus',
        desc: 'O atributo da ficha somado aos testes de concentração. constitution_save_mod funciona nas fichas de D&D 5e 2014 e 2024.',
      },
      debug: {
        label: 'Modo de depuração',
        desc: 'Escreve notas sobre a deteção de magias e os testes na consola da API, para pedidos de suporte.',
      },
      support_mode: {
        label: 'Modo de suporte',
        desc: 'Quanto escreve o Modo de depuração: Básico (curto) ou Detalhado.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Estado sempre que a sandbox da API arranca.',
      },
    },
    help: {
      menu: 'Sem nada selecionado (Mestre): abre as definições. Com tokens selecionados: inicia ou termina a concentração.',
      toggle:
        'Os tokens selecionados começam a concentrar-se numa magia. Indique outra magia para mudar; execute o comando de novo para terminar.',
      end: 'Termina a concentração dos tokens selecionados.',
      status: 'Lista quem está a concentrar-se, com botões Terminar.',
      config: 'Altera uma definição, por exemplo config auto_roll_save|false.',
      advantageMenu: 'Escolhe que personagens fazem os testes de concentração com vantagem.',
      toggleAdvantage: 'Ativa ou desativa a vantagem de uma personagem.',
      roll: 'Lança um teste a partir do botão Lançar ou Vantagem de um lembrete.',
      journal: 'Reconstrói os folhetos de ajuda e do painel de comandos.',
      reset: 'Repõe todas as definições nos valores predefinidos.',
      help: 'Mostra esta lista.',
      footer:
        'As instruções completas estão no folheto «{help}»; os botões estão no folheto «{deck}».',
      playerFooter: 'Selecione primeiro o seu token.',
    },
    errors: {
      noSelection: 'Selecione primeiro um token.',
      notYours: 'Só pode alterar a concentração dos tokens que controla.',
      gmOnly: 'Só o Mestre pode usar esse comando.',
      notConcentrating: 'Esse token não está a concentrar-se.',
      unknownSetting: 'Não existe nenhuma definição chamada «{key}».',
      badSettingValue: '«{value}» não é um valor válido para {key}.',
      rollExpired: 'Esse botão expirou.',
      unknownCharacter: 'Essa personagem já não existe.',
      internal: 'Algo correu mal. A consola da API tem os detalhes.',
    },
    hints: {
      noSelection: 'Selecione o token do conjurador e execute o comando de novo.',
      rollExpired:
        'Os botões funcionam uma só vez e durante 10 minutos. Cause dano ao token outra vez para obter um novo.',
      unknownSetting: 'Escreva o comando sem nada selecionado para ver as definições.',
    },
    warnings: {
      unknownMarker:
        'O marcador de estado «{marker}» não é um dos marcadores deste jogo. Escolha outro nas definições.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      selected: 'Tokens selecionados',
      selectedDesc: 'Selecione primeiro o token do conjurador.',
      table: 'A mesa',
      tableDesc: 'Veja quem está a concentrar-se e quem tem vantagem nos testes.',
      tools: 'Ferramentas',
      toolsDesc: 'As definições, a lista de comandos e os folhetos.',
      footer: 'As instruções completas estão no folheto «{help}».',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Marcadores, lembretes e testes de concentração para D&D 5e',
      overview: {
        heading: 'Visão geral',
        body: 'O Concentration regista quem está a concentrar-se em que magia. Coloca um marcador no token do conjurador, lança (ou pede) um teste de resistência de Constituição quando esse token sofre dano e avisa a mesa quando a concentração termina.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Selecione o token do conjurador e escreva !concentration seguido da magia, por exemplo !concentration Bênção.',
          'Altere os pontos de vida do token na bolha da barra. É lançado um teste com CD 10, ou igual a metade do dano se esta for maior.',
          'Execute o mesmo comando outra vez, ou retire o marcador, para terminar a concentração.',
          'Escreva !concentration sem nada selecionado para abrir as definições.',
        ],
      },
      concentrating: {
        heading: 'Concentrar-se',
        points: [
          'Indicar outra magia passa a concentração para essa magia, tal como lançar uma nova magia de concentração.',
          'Pôr o marcador à mão num token inicia a concentração sem magia; retirá-lo, ou apagar o token, termina-a.',
          'Um novo token ligado de uma personagem em concentração recebe o marcador, e um token colado que já tem o marcador passa a ser acompanhado.',
          'Os tokens de uma mesma personagem com a barra de pontos de vida ligada partilham a concentração. Os tokens não ligados, como um bando de goblins de uma só ficha, concentram-se cada um por si.',
          'Todos veem uma mensagem quando a concentração começa, muda ou termina, a não ser que Enviar lembrete a diga o contrário.',
        ],
      },
      saves: {
        heading: 'Testes de concentração',
        points: [
          'A CD é 10 ou metade do dano sofrido, o que for maior, até um máximo de CD 30.',
          'O modificador vem do Atributo de bónus na ficha da personagem; um valor em falta conta como 0.',
          'Teste automático lança de imediato. Quando desativado, o lembrete tem os botões Lançar e Vantagem para o jogador ou o Mestre.',
          'Um teste falhado termina a concentração. Com Terminar a 0 PV ativado, descer a 0 pontos de vida termina-a sem teste.',
          'O Menu de vantagem dá a uma personagem vantagem nos testes automáticos, tal como o talento Conjurador de Guerra (War Caster).',
        ],
      },
      automatic: {
        heading: 'Magias lançadas a partir da ficha',
        points: [
          'Com Marcador auto. de conc. ativado, lançar uma magia de concentração a partir de uma ficha de D&D 5e 2014 (OGL) ou 2024 coloca o marcador.',
          'São marcados os tokens do conjurador na página que está a ver; se não houver nenhum, os de qualquer página.',
          'Só contam os cartões do Mestre, de outro Mod ou de um dos jogadores da personagem. Lançar a mesma magia outra vez não muda nada.',
          'Um cartão de D&D 2024 que só menciona concentração no texto, como o talento Conjurador de Guerra, pode iniciar a concentração, mas nunca substitui uma magia.',
          'As fichas de D&D 2024 podem precisar do servidor de API Experimental. Ative o Modo de depuração para ver porque é que uma magia foi ou não detetada.',
        ],
      },
      players: {
        heading: 'Jogadores',
        points: [
          'Os jogadores podem iniciar e terminar a concentração dos tokens que controlam, e usar os botões Lançar e Vantagem nos seus próprios testes.',
          'Com Enviar lembrete a definido como Personagem, as mensagens são sussurradas aos jogadores da personagem e ao Mestre.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro: 'Outros Mods, como o ScriptCards, também podem enviar estes comandos.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        intro:
          'Altere as definições com os botões do cartão de definições, ou com config <key>|<value>. Algumas também podem ser definidas na página do Mod.',
        colKey: 'Chave',
        colName: 'Nome',
        colDesc: 'O que faz',
      },
      upgrading: {
        heading: 'Atualizar a partir da versão 1.0',
        points: [
          'As definições, a lista de vantagem e todos os comandos continuam a funcionar.',
          'As mensagens passam a indicar quando a concentração termina, e em que magia.',
          'Os tokens que já têm o marcador são reconhecidos no arranque.',
        ],
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'Nenhum teste quando os pontos de vida descem: verifique se o token tem o marcador e se Barra de PV é a barra que alterou. O dano de outros Mods, como o AlterBars, é detetado até 2 segundos depois do respetivo comando.',
          'O modificador é 0: compare o Atributo de bónus com a ficha da personagem.',
          'As magias lançadas a partir da ficha não são detetadas: ative o Modo de depuração, lance a magia outra vez e leia a consola da API.',
          'Duas personagens têm o mesmo nome: a deteção usa a primeira correspondência. Dê nomes únicos às personagens.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'O Concentration está traduzido para os idiomas abaixo. Escolha um com a definição Idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
        switch: 'Clique num código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Mantido por',
        support: 'Comunique erros e ideias no fórum de Mods do Roll20 ou no GitHub.',
      },
      footer: 'Os botões para cada ação estão no folheto «{deck}».',
    },
  };

  const TRANSLATION$5 = {
    titles: {
      menu: 'Configurações do Concentration',
      help: 'Comandos do Concentration',
      status: 'Quem está se concentrando',
      advantage: 'Vantagem nos testes de concentração',
      reset: 'Reiniciar o Concentration',
      concentration: 'Concentração',
      save: 'Teste de concentração',
      check: 'Teste de concentração necessário',
    },
    welcome: {
      body: 'O Concentration {version} está pronto. Para começar, selecione o token de um conjurador e digite {command} seguido do nome de uma magia. O menu tem as configurações.',
    },
    ready: {
      body: 'O Concentration {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    messages: {
      migrated:
        'Atualizado da versão 1.0. Suas configurações e sua lista de vantagem foram mantidas, e suas macros antigas continuam funcionando.',
      reconciled:
        'Sincronizado com o mapa: tokens em concentração encontrados: {added}; entradas antigas removidas: {dropped}.',
      settingChanged: '{setting} agora é {value}.',
      confirmReset:
        'Voltar todas as configurações ao padrão e limpar a lista de vantagem? Os marcadores de concentração no mapa continuam lá.',
      reset: 'Configurações de volta ao padrão.',
      journal: 'Folhetos recriados: {help} e {deck}.',
    },
    notices: {
      started: '{name} agora está se concentrando em {spell}.',
      startedNoSpell: '{name} agora está se concentrando.',
      switched: '{name} para de se concentrar em {old} e agora está se concentrando em {spell}.',
      switchedNoSpell: '{name} agora está se concentrando.',
      ended: '{name} não está mais se concentrando em {spell}.',
      endedNoSpell: '{name} não está mais se concentrando.',
      lost: '{name} perde a concentração em {spell}.',
      lostNoSpell: '{name} perde a concentração.',
      kept: '{name} mantém a concentração em {spell}.',
      keptNoSpell: '{name} mantém a concentração.',
      zeroHp: '{name} cai para 0 pontos de vida e perde a concentração em {spell}.',
      zeroHpNoSpell: '{name} cai para 0 pontos de vida e perde a concentração.',
      checkNeeded:
        '{name} precisa fazer um teste de resistência de Constituição para manter a concentração: {dc}.',
    },
    save: {
      dc: 'CD',
      dcValue: 'CD {dc}',
      modifier: 'Modificador',
      roll: 'Rolagem',
      advantageRoll: '{first} e {second} (vantagem)',
      success: 'Sucesso',
      failure: 'Falha',
    },
    menu: {
      concentratingCount: 'Em concentração agora: {count}',
      settings: 'Configurações',
      footer:
        'Digite {command} para voltar aqui. Todos os botões também estão no folheto "{deck}".',
    },
    status: {
      none: 'Ninguém está se concentrando.',
    },
    advantage: {
      intro:
        'Personagens marcados como Ligado fazem os testes de concentração com vantagem, como com o talento Conjurador de Guerra. Vale para os testes automáticos.',
      none: 'Não há personagens neste jogo.',
    },
    buttons: {
      roll: 'Rolar',
      advantage: 'Vantagem',
      status: 'Status',
      advantageMenu: 'Menu de vantagem',
      help: 'Ajuda',
      reset: 'Reiniciar',
      confirmReset: 'Reiniciar configurações',
      end: 'Encerrar',
      menu: 'Menu',
      concentrate: 'Concentrar em…',
      toggle: 'Alternar',
      journal: 'Recriar folhetos',
      deck: 'Painel de comandos',
      hideReady: 'Ocultar ao carregar',
    },
    prompts: {
      spell: 'Magia',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
      bar: 'Barra {bar}',
      unnamed: 'Sem nome',
      sendTo: {
        everyone: 'Todos',
        character: 'Personagem',
        gm: 'Mestre',
      },
      supportMode: {
        basic: 'Básico',
        detailed: 'Detalhado',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'O idioma das mensagens do chat e dos folhetos.',
      },
      command: {
        label: 'Comando',
        desc: 'O comando do chat, sem o "!". As macros da versão 1.0 usam concentration.',
      },
      statusmarker: {
        label: 'Marcador de status',
        desc: 'O marcador de token que indica a concentração. Marcadores de token personalizados podem ser usados.',
      },
      bar: {
        label: 'Barra de PV',
        desc: 'A barra do token que guarda os pontos de vida. Dano nessa barra provoca um teste de concentração.',
      },
      send_reminder_to: {
        label: 'Enviar lembrete para',
        desc: 'Quem vê as mensagens e os testes de concentração: todos, o Mestre ou os jogadores do personagem (o Mestre recebe uma cópia).',
      },
      auto_add_concentration_marker: {
        label: 'Marcador auto. de conc.',
        desc: 'Coloca o marcador quando uma magia de concentração é conjurada a partir de uma ficha.',
        hint: 'Fichas de D&D 5e 2014 (OGL) e 2024.',
      },
      auto_roll_save: {
        label: 'Teste automático',
        desc: 'Rola o teste assim que um token em concentração sofre dano. Quando desligado, o lembrete tem os botões Rolar e Vantagem.',
      },
      show_roll_button: {
        label: 'Botão de rolagem',
        desc: 'Adiciona os botões Rolar e Vantagem ao lembrete quando Teste automático está desligado.',
      },
      end_at_zero: {
        label: 'Encerrar com 0 PV',
        desc: 'Encerra a concentração sem teste quando um token cai para 0 pontos de vida.',
      },
      bonus_attribute: {
        label: 'Atributo de bônus',
        desc: 'O atributo da ficha somado aos testes de concentração. constitution_save_mod funciona nas fichas de D&D 5e 2014 e 2024.',
      },
      debug: {
        label: 'Modo de depuração',
        desc: 'Escreve notas sobre a detecção de magias e os testes no console da API, para pedidos de suporte.',
      },
      support_mode: {
        label: 'Modo de suporte',
        desc: 'Quanto o Modo de depuração escreve: Básico (curto) ou Detalhado.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um cartão curto com os botões Menu, Ajuda e Status sempre que o sandbox da API inicia.',
      },
    },
    help: {
      menu: 'Sem nada selecionado (Mestre): abre as configurações. Com tokens selecionados: inicia ou encerra a concentração.',
      toggle:
        'Os tokens selecionados começam a se concentrar em uma magia. Informe outra magia para trocar; execute o comando de novo para encerrar.',
      end: 'Encerra a concentração dos tokens selecionados.',
      status: 'Lista quem está se concentrando, com botões Encerrar.',
      config: 'Altera uma configuração, por exemplo config auto_roll_save|false.',
      advantageMenu: 'Escolhe quais personagens fazem os testes de concentração com vantagem.',
      toggleAdvantage: 'Liga ou desliga a vantagem de um personagem.',
      roll: 'Rola um teste pelo botão Rolar ou Vantagem de um lembrete.',
      journal: 'Recria os folhetos de ajuda e do painel de comandos.',
      reset: 'Volta todas as configurações ao padrão.',
      help: 'Mostra esta lista.',
      footer:
        'As instruções completas estão no folheto "{help}"; os botões estão no folheto "{deck}".',
      playerFooter: 'Selecione o seu token primeiro.',
    },
    errors: {
      noSelection: 'Selecione um token primeiro.',
      notYours: 'Você só pode alterar a concentração dos tokens que controla.',
      gmOnly: 'Só o Mestre pode usar esse comando.',
      notConcentrating: 'Esse token não está se concentrando.',
      unknownSetting: 'Não existe nenhuma configuração chamada "{key}".',
      badSettingValue: '"{value}" não é um valor válido para {key}.',
      rollExpired: 'Esse botão expirou.',
      unknownCharacter: 'Esse personagem não existe mais.',
      internal: 'Algo deu errado. O console da API tem os detalhes.',
    },
    hints: {
      noSelection: 'Selecione o token do conjurador e execute o comando de novo.',
      rollExpired:
        'Os botões funcionam uma só vez e por 10 minutos. Cause dano ao token de novo para gerar um novo.',
      unknownSetting: 'Digite o comando sem nada selecionado para ver as configurações.',
    },
    warnings: {
      unknownMarker:
        'O marcador de status "{marker}" não é um dos marcadores deste jogo. Escolha outro nas configurações.',
    },
    deck: {
      subtitle: 'Painel de comandos',
      selected: 'Tokens selecionados',
      selectedDesc: 'Selecione o token do conjurador primeiro.',
      table: 'A mesa',
      tableDesc: 'Veja quem está se concentrando e quem tem vantagem nos testes.',
      tools: 'Ferramentas',
      toolsDesc: 'As configurações, a lista de comandos e os folhetos.',
      footer: 'As instruções completas estão no folheto "{help}".',
    },
    handout: {
      versionLabel: 'Versão',
      subtitle: 'Marcadores, lembretes e testes de concentração para D&D 5e',
      overview: {
        heading: 'Visão geral',
        body: 'O Concentration acompanha quem está se concentrando em qual magia. Ele coloca um marcador no token do conjurador, rola (ou pede) um teste de resistência de Constituição quando esse token sofre dano e avisa a mesa quando a concentração termina.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Selecione o token do conjurador e digite !concentration seguido da magia, por exemplo !concentration Bênção.',
          'Altere os pontos de vida do token na bolha da barra. Um teste é rolado com CD 10, ou igual à metade do dano se ela for maior.',
          'Execute o mesmo comando de novo, ou tire o marcador, para encerrar a concentração.',
          'Digite !concentration sem nada selecionado para abrir as configurações.',
        ],
      },
      concentrating: {
        heading: 'Concentrando-se',
        points: [
          'Informar outra magia troca a concentração para ela, como acontece ao conjurar uma nova magia de concentração.',
          'Colocar o marcador à mão em um token inicia a concentração sem magia; tirá-lo, ou apagar o token, a encerra.',
          'Um novo token vinculado de um personagem em concentração recebe o marcador, e um token colado que já tem o marcador é acompanhado.',
          'Tokens de um mesmo personagem com a barra de pontos de vida vinculada compartilham a concentração. Tokens não vinculados, como um bando de goblins de uma mesma ficha, se concentram cada um por conta própria.',
          'Todos veem uma mensagem quando a concentração começa, muda ou termina, a menos que Enviar lembrete para diga o contrário.',
        ],
      },
      saves: {
        heading: 'Testes de concentração',
        points: [
          'A CD é 10 ou metade do dano sofrido, o que for maior, até no máximo CD 30.',
          'O modificador vem do Atributo de bônus na ficha do personagem; um valor ausente conta como 0.',
          'Teste automático rola na hora. Quando desligado, o lembrete tem os botões Rolar e Vantagem para o jogador ou o Mestre.',
          'Uma falha no teste encerra a concentração. Com Encerrar com 0 PV ligado, cair para 0 pontos de vida a encerra sem teste.',
          'O Menu de vantagem dá a um personagem vantagem nos testes automáticos, como faz o talento Conjurador de Guerra (War Caster).',
        ],
      },
      automatic: {
        heading: 'Magias conjuradas a partir da ficha',
        points: [
          'Com Marcador auto. de conc. ligado, conjurar uma magia de concentração a partir de uma ficha de D&D 5e 2014 (OGL) ou 2024 coloca o marcador.',
          'Os tokens do conjurador na página que ele está vendo são marcados; se não houver nenhum, os de qualquer página.',
          'Só contam os cartões do Mestre, de outro Mod ou de um dos jogadores do personagem. Conjurar a mesma magia de novo não muda nada.',
          'Um cartão de D&D 2024 que só menciona concentração no texto, como o talento Conjurador de Guerra, pode iniciar a concentração, mas nunca substitui uma magia.',
          'Fichas de D&D 2024 podem precisar do servidor de API Experimental. Ligue o Modo de depuração para ver por que uma magia foi ou não detectada.',
        ],
      },
      players: {
        heading: 'Jogadores',
        points: [
          'Os jogadores podem iniciar e encerrar a concentração dos tokens que controlam, e usar os botões Rolar e Vantagem nos próprios testes.',
          'Com Enviar lembrete para definido como Personagem, as mensagens são sussurradas aos jogadores do personagem e ao Mestre.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro: 'Outros Mods, como o ScriptCards, também podem enviar estes comandos.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        intro:
          'Altere as configurações pelos botões do cartão de configurações, ou com config <key>|<value>. Algumas também podem ser definidas na página do Mod.',
        colKey: 'Chave',
        colName: 'Nome',
        colDesc: 'O que faz',
      },
      upgrading: {
        heading: 'Atualizando da versão 1.0',
        points: [
          'As configurações, a lista de vantagem e todos os comandos continuam funcionando.',
          'Agora as mensagens dizem quando a concentração termina, e em qual magia.',
          'Tokens que já têm o marcador são reconhecidos na inicialização.',
        ],
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'Nenhum teste quando os pontos de vida caem: confira se o token tem o marcador e se Barra de PV é a barra que você alterou. Dano de outros Mods, como o AlterBars, é percebido em até 2 segundos após o comando deles.',
          'O modificador é 0: compare o Atributo de bônus com a ficha do personagem.',
          'Magias conjuradas pela ficha não são detectadas: ligue o Modo de depuração, conjure a magia de novo e leia o console da API.',
          'Dois personagens têm o mesmo nome: a detecção usa o primeiro que encontrar. Dê nomes únicos aos personagens.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'O Concentration está traduzido para os idiomas abaixo. Escolha um com a configuração Idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
        switch: 'Clique em um código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Mantido por',
        support: 'Relate bugs e ideias no fórum de Mods do Roll20 ou no GitHub.',
      },
      footer: 'Os botões de cada ação estão no folheto "{deck}".',
    },
  };

  const TRANSLATION$4 = {
    titles: {
      menu: 'Настройки концентрации',
      help: 'Команды концентрации',
      status: 'Кто концентрируется',
      advantage: 'Преимущество на спасброски концентрации',
      reset: 'Сброс концентрации',
      concentration: 'Концентрация',
      save: 'Спасбросок концентрации',
      check: 'Проверка концентрации',
    },
    welcome: {
      body: 'Concentration {version} готов к работе. Чтобы начать, выберите токен заклинателя и введите {command} с названием любого заклинания. Настройки находятся в меню.',
    },
    ready: {
      body: 'Concentration {version} готов к работе.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    messages: {
      migrated:
        'Обновлено с версии 1.0. Ваши настройки и список преимуществ сохранены, старые макросы продолжают работать.',
      reconciled:
        'Сверено с картой: найдено концентрирующихся токенов — {added}, удалено старых записей — {dropped}.',
      settingChanged: '{setting}: теперь {value}.',
      confirmReset:
        'Вернуть все настройки к значениям по умолчанию и очистить список преимуществ? Маркеры концентрации на карте останутся.',
      reset: 'Настройки возвращены к значениям по умолчанию.',
      journal: 'Раздаточные материалы пересозданы: {help} и {deck}.',
    },
    notices: {
      started: '{name} теперь концентрируется на заклинании «{spell}».',
      startedNoSpell: '{name} теперь концентрируется.',
      switched:
        '{name} прекращает концентрацию на заклинании «{old}» и теперь концентрируется на заклинании «{spell}».',
      switchedNoSpell: '{name} теперь концентрируется.',
      ended: '{name} больше не концентрируется на заклинании «{spell}».',
      endedNoSpell: '{name} больше не концентрируется.',
      lost: '{name} теряет концентрацию на заклинании «{spell}».',
      lostNoSpell: '{name} теряет концентрацию.',
      kept: '{name} сохраняет концентрацию на заклинании «{spell}».',
      keptNoSpell: '{name} сохраняет концентрацию.',
      zeroHp: '{name} опускается до 0 хитов и теряет концентрацию на заклинании «{spell}».',
      zeroHpNoSpell: '{name} опускается до 0 хитов и теряет концентрацию.',
      checkNeeded:
        '{name} должен совершить спасбросок Телосложения ({dc}), чтобы сохранить концентрацию.',
    },
    save: {
      dc: 'Сл',
      dcValue: 'Сл {dc}',
      modifier: 'Модификатор',
      roll: 'Бросок',
      advantageRoll: '{first} и {second} (преимущество)',
      success: 'Успех',
      failure: 'Провал',
    },
    menu: {
      concentratingCount: 'Сейчас концентрируются: {count}',
      settings: 'Настройки',
      footer:
        'Введите {command}, чтобы вернуться сюда. Все кнопки есть также в раздаточном материале «{deck}».',
    },
    status: {
      none: 'Никто не концентрируется.',
    },
    advantage: {
      intro:
        'Персонажи со значением Вкл. совершают спасброски концентрации с преимуществом, как с чертой «Боевой заклинатель». Это относится к автоматическим спасброскам.',
      none: 'В этой игре нет персонажей.',
    },
    buttons: {
      roll: 'Бросок',
      advantage: 'Преимущество',
      status: 'Состояние',
      advantageMenu: 'Меню преимуществ',
      help: 'Справка',
      reset: 'Сброс',
      confirmReset: 'Сбросить настройки',
      end: 'Завершить',
      menu: 'Меню',
      concentrate: 'Концентрация на…',
      toggle: 'Переключить',
      journal: 'Пересоздать раздаточные материалы',
      deck: 'Панель команд',
      hideReady: 'Скрыть при загрузке',
    },
    prompts: {
      spell: 'Заклинание',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
      bar: 'Полоса {bar}',
      unnamed: 'Без имени',
      sendTo: {
        everyone: 'Все',
        character: 'Персонаж',
        gm: 'Мастер',
      },
      supportMode: {
        basic: 'Базовый',
        detailed: 'Подробный',
      },
    },
    settings: {
      language: {
        label: 'Язык',
        desc: 'Язык сообщений в чате и раздаточных материалов.',
      },
      command: {
        label: 'Команда',
        desc: 'Команда чата без «!». Макросы версии 1.0 используют concentration.',
      },
      statusmarker: {
        label: 'Маркер состояния',
        desc: 'Маркер токена, показывающий концентрацию. Можно использовать собственные маркеры.',
      },
      bar: {
        label: 'Полоса хитов',
        desc: 'Полоса токена, в которой хранятся хиты. Урон по ней требует спасброска концентрации.',
      },
      send_reminder_to: {
        label: 'Кому напоминать',
        desc: 'Кто видит сообщения и спасброски концентрации: все, мастер или игроки персонажа (мастер получает копию).',
      },
      auto_add_concentration_marker: {
        label: 'Автомаркер концентрации',
        desc: 'Ставить маркер, когда заклинание с концентрацией сотворено из листа персонажа.',
        hint: 'Листы D&D 5e 2014 (OGL) и 2024.',
      },
      auto_roll_save: {
        label: 'Автобросок',
        desc: 'Бросать спасбросок сразу, как только концентрирующийся токен получает урон. Если выключено, в напоминании есть кнопки Бросок и Преимущество.',
      },
      show_roll_button: {
        label: 'Кнопка броска',
        desc: 'Добавлять кнопки Бросок и Преимущество в напоминание, когда Автобросок выключен.',
      },
      end_at_zero: {
        label: 'Конец при 0 хитов',
        desc: 'Завершать концентрацию без спасброска, когда хиты токена падают до 0.',
      },
      bonus_attribute: {
        label: 'Атрибут бонуса',
        desc: 'Атрибут листа, добавляемый к спасброскам концентрации. constitution_save_mod работает на листах D&D 5e 2014 и 2024.',
      },
      debug: {
        label: 'Режим отладки',
        desc: 'Записывать в консоль API заметки о распознавании заклинаний и спасбросках — для обращений в поддержку.',
      },
      support_mode: {
        label: 'Режим поддержки',
        desc: 'Сколько пишет Режим отладки: Базовый (кратко) или Подробный.',
      },
      showReadyMessage: {
        label: 'Показывать карточку готовности при загрузке',
        desc: 'При каждом запуске песочницы API шептать мастеру короткую карточку с кнопками Меню, Справка и Состояние.',
      },
    },
    help: {
      menu: 'Без выделения (мастер): открыть настройки. С выделенными токенами: начать или завершить концентрацию.',
      toggle:
        'Выделенные токены начинают концентрироваться на заклинании. Укажите другое заклинание, чтобы переключиться; запустите снова, чтобы завершить.',
      end: 'Завершить концентрацию выделенных токенов.',
      status: 'Показать, кто концентрируется, с кнопками Завершить.',
      config: 'Изменить настройку, например config auto_roll_save|false.',
      advantageMenu:
        'Выбрать персонажей, которые совершают спасброски концентрации с преимуществом.',
      toggleAdvantage: 'Включить или выключить преимущество для одного персонажа.',
      roll: 'Совершить спасбросок кнопкой Бросок или Преимущество в напоминании.',
      journal: 'Пересоздать раздаточные материалы Справка и Панель команд.',
      reset: 'Вернуть все настройки к значениям по умолчанию.',
      help: 'Показать этот список.',
      footer:
        'Полная инструкция — в раздаточном материале «{help}»; кнопки — в раздаточном материале «{deck}».',
      playerFooter: 'Сначала выделите свой токен.',
    },
    errors: {
      noSelection: 'Сначала выделите токен.',
      notYours: 'Вы можете менять концентрацию только у токенов, которыми управляете.',
      gmOnly: 'Эту команду может использовать только мастер.',
      notConcentrating: 'Этот токен не концентрируется.',
      unknownSetting: 'Настройки «{key}» не существует.',
      badSettingValue: '«{value}» — недопустимое значение для {key}.',
      rollExpired: 'Срок действия этой кнопки истёк.',
      unknownCharacter: 'Этого персонажа больше не существует.',
      internal: 'Что-то пошло не так. Подробности — в консоли API.',
    },
    hints: {
      noSelection: 'Выделите токен заклинателя и снова выполните команду.',
      rollExpired:
        'Кнопки срабатывают один раз и действуют 10 минут. Нанесите токену урон ещё раз, чтобы получить новую.',
      unknownSetting: 'Введите команду без выделения, чтобы увидеть настройки.',
    },
    warnings: {
      unknownMarker:
        'Маркер состояния «{marker}» не входит в маркеры этой игры. Выберите другой в настройках.',
    },
    deck: {
      subtitle: 'Панель команд',
      selected: 'Выделенные токены',
      selectedDesc: 'Сначала выделите токен заклинателя.',
      table: 'За столом',
      tableDesc: 'Кто концентрируется и у кого преимущество на спасброски.',
      tools: 'Инструменты',
      toolsDesc: 'Настройки, список команд и раздаточные материалы.',
      footer: 'Полная инструкция — в раздаточном материале «{help}».',
    },
    handout: {
      versionLabel: 'Версия',
      subtitle: 'Маркеры концентрации, напоминания и спасброски для D&D 5e',
      overview: {
        heading: 'Обзор',
        body: 'Concentration отслеживает, кто на каком заклинании концентрируется. Он ставит маркер на токен заклинателя, бросает (или запрашивает) спасбросок Телосложения, когда этот токен получает урон, и сообщает столу, когда концентрация заканчивается.',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Выделите токен заклинателя и введите !concentration, а за ним заклинание, например !concentration Bless.',
          'Измените хиты токена в пузыре его полосы. Спасбросок совершается против Сл 10 или половины урона, если она больше.',
          'Чтобы завершить концентрацию, снова выполните ту же команду или снимите маркер.',
          'Введите !concentration без выделения, чтобы открыть настройки.',
        ],
      },
      concentrating: {
        heading: 'Концентрация',
        points: [
          'Если указать другое заклинание, концентрация переключится на него, как при сотворении нового заклинания с концентрацией.',
          'Маркер, поставленный на токен вручную, начинает концентрацию без заклинания; если его снять или удалить токен, она завершится.',
          'Новый связанный токен концентрирующегося персонажа получает маркер, а вставленный токен с маркером начинает отслеживаться.',
          'Токены одного персонажа со связанной полосой хитов концентрируются вместе. Несвязанные токены, например банда гоблинов с одного листа, концентрируются каждый сам по себе.',
          'Все видят сообщение, когда концентрация начинается, переключается или заканчивается, если настройка Кому напоминать не задаёт иное.',
        ],
      },
      saves: {
        heading: 'Спасброски концентрации',
        points: [
          'Сл равна 10 или половине полученного урона, смотря что больше, но не выше Сл 30.',
          'Модификатор берётся из листа персонажа по настройке Атрибут бонуса; отсутствующее значение считается равным 0.',
          'Автобросок бросает сразу. Если он выключен, в напоминании есть кнопки Бросок и Преимущество для игрока или мастера.',
          'Проваленный спасбросок завершает концентрацию. Если включён Конец при 0 хитов, падение хитов до 0 завершает её без спасброска.',
          'Меню преимуществ даёт персонажу преимущество на автоматические спасброски, как черта «Боевой заклинатель» (War Caster).',
        ],
      },
      automatic: {
        heading: 'Заклинания из листа персонажа',
        points: [
          'Если включён Автомаркер концентрации, сотворение заклинания с концентрацией из листа D&D 5e 2014 (OGL) или 2024 ставит маркер.',
          'Маркер получают токены заклинателя на странице, которую он просматривает; если там их нет — токены на любой странице.',
          'Учитываются только карточки от мастера, другого Мода или одного из игроков персонажа. Повторное сотворение того же заклинания ничего не меняет.',
          'Карточка D&D 2024, которая лишь упоминает концентрацию в тексте, например черта «Боевой заклинатель», может начать концентрацию, но никогда не заменяет заклинание.',
          'Листам D&D 2024 может понадобиться сервер API Experimental. Включите Режим отладки, чтобы увидеть, почему заклинание было или не было распознано.',
        ],
      },
      players: {
        heading: 'Игроки',
        points: [
          'Игроки могут начинать и завершать концентрацию токенов, которыми управляют, и пользоваться кнопками Бросок и Преимущество для своих спасбросков.',
          'Когда в Кому напоминать выбрано Персонаж, сообщения шёпотом получают игроки персонажа и мастер.',
        ],
      },
      commands: {
        heading: 'Команды',
        intro: 'Эти команды могут отправлять и другие Моды, например ScriptCards.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        intro:
          'Меняйте настройки кнопками на карточке настроек или командой config <key>|<value>. Некоторые можно задать и на странице Мода.',
        colKey: 'Ключ',
        colName: 'Название',
        colDesc: 'Что делает',
      },
      upgrading: {
        heading: 'Переход с версии 1.0',
        points: [
          'Настройки, список преимуществ и все команды продолжают работать.',
          'Теперь в сообщениях указано, когда заканчивается концентрация и на каком заклинании.',
          'Токены, на которых уже есть маркер, подхватываются при запуске.',
        ],
      },
      troubleshooting: {
        heading: 'Устранение неполадок',
        points: [
          'Нет спасброска при потере хитов: проверьте, что на токене есть маркер и что Полоса хитов — та полоса, которую вы меняли. Урон от других Модов, например AlterBars, учитывается в течение 2 секунд после их команды.',
          'Модификатор равен 0: сверьте настройку Атрибут бонуса с листом персонажа.',
          'Заклинания из листа не распознаются: включите Режим отладки, сотворите заклинание ещё раз и прочитайте консоль API.',
          'У двух персонажей одинаковое имя: распознавание берёт первое совпадение. Дайте персонажам уникальные имена.',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Concentration переведён на языки ниже. Выберите нужный в настройке Язык.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Самоназвание',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
      },
      credits: {
        heading: 'Авторы',
        original: 'Оригинальный Мод:',
        maintainer: 'Сопровождает:',
        support: 'Сообщайте об ошибках и идеях на форуме Модов Roll20 или на GitHub.',
      },
      footer: 'Кнопки для всех действий — в раздаточном материале «{deck}».',
    },
  };

  const TRANSLATION$3 = {
    titles: {
      menu: 'Ajustes de Concentration',
      help: 'Comandos de Concentration',
      status: 'Quién se está concentrando',
      advantage: 'Ventaja en las salvaciones de concentración',
      reset: 'Reiniciar Concentration',
      concentration: 'Concentración',
      save: 'Salvación de concentración',
      check: 'Prueba de concentración',
    },
    welcome: {
      body: 'Concentration {version} está listo. Para empezar, selecciona la ficha de un lanzador de conjuros y escribe {command} seguido del nombre de un conjuro. En el menú están los ajustes.',
    },
    ready: {
      body: 'Concentration {version} está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    messages: {
      migrated:
        'Actualizado desde la versión 1.0. Se han conservado tus ajustes y tu lista de ventaja, y tus macros antiguas siguen funcionando.',
      reconciled:
        'Sincronizado con el mapa: fichas en concentración encontradas: {added}; entradas antiguas eliminadas: {dropped}.',
      settingChanged: '{setting} ahora es {value}.',
      confirmReset:
        '¿Devolver todos los ajustes a sus valores por defecto y vaciar la lista de ventaja? Los marcadores de concentración del mapa se mantienen.',
      reset: 'Ajustes devueltos a sus valores por defecto.',
      journal: 'Documentos reconstruidos: {help} y {deck}.',
    },
    notices: {
      started: '{name} se concentra ahora en {spell}.',
      startedNoSpell: '{name} se concentra ahora.',
      switched: '{name} deja de concentrarse en {old} y se concentra ahora en {spell}.',
      switchedNoSpell: '{name} se concentra ahora.',
      ended: '{name} ya no se concentra en {spell}.',
      endedNoSpell: '{name} ya no se concentra.',
      lost: '{name} pierde la concentración en {spell}.',
      lostNoSpell: '{name} pierde la concentración.',
      kept: '{name} mantiene la concentración en {spell}.',
      keptNoSpell: '{name} mantiene la concentración.',
      zeroHp: '{name} cae a 0 puntos de golpe y pierde la concentración en {spell}.',
      zeroHpNoSpell: '{name} cae a 0 puntos de golpe y pierde la concentración.',
      checkNeeded:
        '{name} debe hacer una tirada de salvación de Constitución para mantener la concentración: {dc}.',
    },
    save: {
      dc: 'CD',
      dcValue: 'CD {dc}',
      modifier: 'Modificador',
      roll: 'Tirada',
      advantageRoll: '{first} y {second} (ventaja)',
      success: 'Éxito',
      failure: 'Fallo',
    },
    menu: {
      concentratingCount: 'Concentrados ahora: {count}',
      settings: 'Ajustes',
      footer:
        'Escribe {command} para volver aquí. Todos los botones están también en el documento «{deck}».',
    },
    status: {
      none: 'Nadie se está concentrando.',
    },
    advantage: {
      intro:
        'Los personajes marcados como Activado hacen sus salvaciones de concentración con ventaja, como con la dote Lanzador de guerra. Esto se aplica a las salvaciones automáticas.',
      none: 'No hay personajes en esta partida.',
    },
    buttons: {
      roll: 'Tirar',
      advantage: 'Ventaja',
      status: 'Estado',
      advantageMenu: 'Menú de ventaja',
      help: 'Ayuda',
      reset: 'Reiniciar',
      confirmReset: 'Reiniciar ajustes',
      end: 'Terminar',
      menu: 'Menú',
      concentrate: 'Concentrarse en…',
      toggle: 'Alternar',
      journal: 'Reconstruir documentos',
      deck: 'Panel de comandos',
      hideReady: 'Ocultar al cargar',
    },
    prompts: {
      spell: 'Conjuro',
    },
    values: {
      on: 'Activado',
      off: 'Desactivado',
      bar: 'Barra {bar}',
      unnamed: 'Sin nombre',
      sendTo: {
        everyone: 'Todos',
        character: 'Personaje',
        gm: 'DJ',
      },
      supportMode: {
        basic: 'Básico',
        detailed: 'Detallado',
      },
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'El idioma de los mensajes del chat y de los documentos.',
      },
      command: {
        label: 'Comando',
        desc: 'El comando del chat, sin el «!». Las macros de la versión 1.0 usan concentration.',
      },
      statusmarker: {
        label: 'Marcador de estado',
        desc: 'El marcador de ficha que indica la concentración. Se pueden usar marcadores de ficha personalizados.',
      },
      bar: {
        label: 'Barra de PG',
        desc: 'La barra de la ficha que guarda los puntos de golpe. El daño que recibe provoca una salvación de concentración.',
      },
      send_reminder_to: {
        label: 'Enviar aviso a',
        desc: 'Quién ve los mensajes y las salvaciones de concentración: todos, el DJ o los jugadores del personaje (el DJ recibe una copia).',
      },
      auto_add_concentration_marker: {
        label: 'Marcador auto. de conc.',
        desc: 'Pone el marcador cuando se lanza un conjuro de concentración desde una hoja.',
        hint: 'Hojas de D&D 5e 2014 (OGL) y 2024.',
      },
      auto_roll_save: {
        label: 'Salvación automática',
        desc: 'Tira la salvación en cuanto una ficha que se está concentrando recibe daño. Si está desactivado, el aviso trae los botones Tirar y Ventaja.',
      },
      show_roll_button: {
        label: 'Botón de tirada',
        desc: 'Añade los botones Tirar y Ventaja al aviso cuando Salvación automática está desactivado.',
      },
      end_at_zero: {
        label: 'Terminar a 0 PG',
        desc: 'Termina la concentración sin salvación cuando una ficha cae a 0 puntos de golpe.',
      },
      bonus_attribute: {
        label: 'Atributo de bonificador',
        desc: 'El atributo de la hoja que se suma a las salvaciones de concentración. constitution_save_mod funciona en las hojas de D&D 5e 2014 y 2024.',
      },
      debug: {
        label: 'Modo depuración',
        desc: 'Escribe notas sobre la detección de conjuros y las salvaciones en la consola de la API, para las peticiones de soporte.',
      },
      support_mode: {
        label: 'Modo de soporte',
        desc: 'Cuánto escribe Modo depuración: Básico (breve) o Detallado.',
      },
      showReadyMessage: {
        label: 'Mostrar el mensaje de listo al cargar',
        desc: 'Susurra al DJ una tarjeta breve con los botones Menú, Ayuda y Estado cada vez que se inicia el sandbox de la API.',
      },
    },
    help: {
      menu: 'Sin nada seleccionado (DJ): abre los ajustes. Con fichas seleccionadas: empieza o termina la concentración.',
      toggle:
        'Las fichas seleccionadas empiezan a concentrarse en un conjuro. Nombra otro conjuro para cambiar; vuelve a ejecutarlo para terminar.',
      end: 'Termina la concentración de las fichas seleccionadas.',
      status: 'Muestra quién se está concentrando, con botones Terminar.',
      config: 'Cambia un ajuste, por ejemplo config auto_roll_save|false.',
      advantageMenu: 'Elige qué personajes hacen las salvaciones de concentración con ventaja.',
      toggleAdvantage: 'Activa o desactiva la ventaja de un personaje.',
      roll: 'Tira una salvación desde el botón Tirar o Ventaja de un aviso.',
      journal: 'Reconstruye los documentos de ayuda y del panel de comandos.',
      reset: 'Devuelve todos los ajustes a sus valores por defecto.',
      help: 'Muestra esta lista.',
      footer:
        'Las instrucciones completas están en el documento «{help}»; los botones, en el documento «{deck}».',
      playerFooter: 'Selecciona antes tu ficha.',
    },
    errors: {
      noSelection: 'Selecciona antes una ficha.',
      notYours: 'Solo puedes cambiar la concentración de las fichas que controlas.',
      gmOnly: 'Solo el DJ puede usar ese comando.',
      notConcentrating: 'Esa ficha no se está concentrando.',
      unknownSetting: 'No hay ningún ajuste llamado «{key}».',
      badSettingValue: '«{value}» no es un valor válido para {key}.',
      rollExpired: 'Ese botón ha caducado.',
      unknownCharacter: 'Ese personaje ya no existe.',
      internal: 'Algo salió mal. La consola de la API tiene los detalles.',
    },
    hints: {
      noSelection: 'Selecciona la ficha del lanzador de conjuros y vuelve a ejecutar el comando.',
      rollExpired:
        'Los botones funcionan una sola vez y durante 10 minutos. Vuelve a hacer daño a la ficha para obtener uno nuevo.',
      unknownSetting: 'Escribe el comando sin nada seleccionado para ver los ajustes.',
    },
    warnings: {
      unknownMarker:
        'El marcador de estado «{marker}» no es uno de los marcadores de esta partida. Elige otro en los ajustes.',
    },
    deck: {
      subtitle: 'Panel de comandos',
      selected: 'Fichas seleccionadas',
      selectedDesc: 'Selecciona antes la ficha del lanzador de conjuros.',
      table: 'La mesa',
      tableDesc: 'Mira quién se está concentrando y quién tiene ventaja en sus salvaciones.',
      tools: 'Herramientas',
      toolsDesc: 'Los ajustes, la lista de comandos y los documentos.',
      footer: 'Las instrucciones completas están en el documento «{help}».',
    },
    handout: {
      versionLabel: 'Versión',
      subtitle: 'Marcadores, avisos y salvaciones de concentración para D&D 5e',
      overview: {
        heading: 'Descripción general',
        body: 'Concentration lleva la cuenta de quién se concentra en qué conjuro. Pone un marcador en la ficha del lanzador de conjuros, tira (o pide) una salvación de Constitución cuando esa ficha recibe daño y avisa a la mesa cuando termina la concentración.',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Selecciona la ficha del lanzador de conjuros y escribe !concentration seguido del conjuro, por ejemplo !concentration Bendición.',
          'Cambia los puntos de golpe de la ficha en la burbuja de su barra. Se tira una salvación con CD 10, o igual a la mitad del daño si esta es mayor.',
          'Vuelve a ejecutar el mismo comando, o quita el marcador, para terminar la concentración.',
          'Escribe !concentration sin nada seleccionado para abrir los ajustes.',
        ],
      },
      concentrating: {
        heading: 'Concentrarse',
        points: [
          'Nombrar otro conjuro traslada la concentración a ese conjuro, igual que al lanzar un nuevo conjuro de concentración.',
          'Poner el marcador a mano en una ficha inicia la concentración sin conjuro; quitarlo, o borrar la ficha, la termina.',
          'Una nueva ficha vinculada de un personaje que se está concentrando recibe el marcador, y una ficha pegada que lleva el marcador queda registrada.',
          'Las fichas de un mismo personaje con la barra de puntos de golpe vinculada comparten la concentración. Las fichas sin vincular, como una banda de goblins de una sola hoja, se concentran cada una por su cuenta.',
          'Todos ven un mensaje cuando la concentración empieza, cambia o termina, salvo que Enviar aviso a diga otra cosa.',
        ],
      },
      saves: {
        heading: 'Salvaciones de concentración',
        points: [
          'La CD es 10 o la mitad del daño recibido, lo que sea mayor, hasta un máximo de CD 30.',
          'El modificador sale del Atributo de bonificador de la hoja del personaje; si falta el valor, cuenta como 0.',
          'Salvación automática tira al instante. Si está desactivado, el aviso trae los botones Tirar y Ventaja para el jugador o el DJ.',
          'Una salvación fallida termina la concentración. Con Terminar a 0 PG activado, caer a 0 puntos de golpe la termina sin salvación.',
          'El Menú de ventaja da a un personaje ventaja en las salvaciones automáticas, como hace la dote Lanzador de guerra (War Caster).',
        ],
      },
      automatic: {
        heading: 'Conjuros lanzados desde una hoja',
        points: [
          'Con Marcador auto. de conc. activado, lanzar un conjuro de concentración desde una hoja de D&D 5e 2014 (OGL) o 2024 pone el marcador.',
          'Se marcan las fichas del lanzador de conjuros en la página que está viendo; si no hay ninguna, se marcan las de cualquier página.',
          'Solo cuentan las tarjetas del DJ, de otro Mod o de uno de los jugadores del personaje. Volver a lanzar el mismo conjuro no cambia nada.',
          'Una tarjeta de D&D 2024 que solo menciona la concentración en su texto, como la dote Lanzador de guerra, puede iniciar la concentración pero nunca sustituye a un conjuro.',
          'Las hojas de D&D 2024 pueden necesitar el servidor de API Experimental. Activa Modo depuración para ver por qué se detectó o no un conjuro.',
        ],
      },
      players: {
        heading: 'Jugadores',
        points: [
          'Los jugadores pueden empezar y terminar la concentración de las fichas que controlan, y usar los botones Tirar y Ventaja en sus propias salvaciones.',
          'Con Enviar aviso a en Personaje, los mensajes se susurran a los jugadores del personaje y al DJ.',
        ],
      },
      commands: {
        heading: 'Comandos',
        intro: 'Otros Mods, como ScriptCards, también pueden enviar estos comandos.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        intro:
          'Cambia los ajustes con los botones de la tarjeta de ajustes, o con config <key>|<value>. Algunos también se pueden fijar en la página del Mod.',
        colKey: 'Clave',
        colName: 'Nombre',
        colDesc: 'Qué hace',
      },
      upgrading: {
        heading: 'Actualizar desde la versión 1.0',
        points: [
          'Los ajustes, la lista de ventaja y todos los comandos siguen funcionando.',
          'Los mensajes indican ahora cuándo termina la concentración, y en qué conjuro.',
          'Las fichas que ya llevan el marcador se detectan al arrancar.',
        ],
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'No hay salvación cuando bajan los puntos de golpe: comprueba que la ficha lleva el marcador y que Barra de PG es la barra que has cambiado. El daño de otros Mods, como AlterBars, se detecta en los 2 segundos siguientes a su comando.',
          'El modificador es 0: compara el Atributo de bonificador con la hoja del personaje.',
          'No se detectan los conjuros lanzados desde la hoja: activa Modo depuración, vuelve a lanzar el conjuro y lee la consola de la API.',
          'Dos personajes tienen el mismo nombre: la detección usa la primera coincidencia. Dale a cada personaje un nombre único.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Concentration está traducido a los idiomas siguientes. Elige uno con el ajuste Idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
      },
      credits: {
        heading: 'Créditos',
        original: 'Mod original de',
        maintainer: 'Mantenido por',
        support: 'Informa de errores y propón ideas en el foro de Mods de Roll20 o en GitHub.',
      },
      footer: 'Los botones de cada acción están en el documento «{deck}».',
    },
  };

  const TRANSLATION$2 = {
    titles: {
      menu: 'Inställningar för koncentration',
      help: 'Kommandon för koncentration',
      status: 'Vem koncentrerar sig?',
      advantage: 'Fördel på koncentrationsslag',
      reset: 'Återställ koncentration',
      concentration: 'Koncentration',
      save: 'Räddningsslag för koncentration',
      check: 'Koncentrationsslag',
    },
    welcome: {
      body: 'Concentration {version} är redo. Välj en besvärjares token och skriv {command} med namnet på en besvärjelse för att börja. Inställningarna finns i menyn.',
    },
    ready: {
      body: 'Concentration {version} är redo.',
      hint: 'Slå på ”{setting}” under Inställningar för att få ett kort klar-meddelande varje gång API-sandboxen startar.',
    },
    messages: {
      migrated:
        'Uppgraderad från version 1.0. Dina inställningar och fördelslistan har behållits, och dina gamla makron fungerar fortfarande.',
      reconciled:
        'Synkad med kartan: {added} koncentrerande tokens hittades, {dropped} gamla poster togs bort.',
      settingChanged: '{setting} är nu {value}.',
      confirmReset:
        'Återställa alla inställningar till standard och tömma fördelslistan? Koncentrationsmarkörer på kartan blir kvar.',
      reset: 'Inställningarna har återställts till standard.',
      journal: 'Handouts har byggts om: {help} och {deck}.',
    },
    notices: {
      started: '{name} koncentrerar sig nu på {spell}.',
      startedNoSpell: '{name} koncentrerar sig nu.',
      switched: '{name} slutar koncentrera sig på {old} och koncentrerar sig nu på {spell}.',
      switchedNoSpell: '{name} koncentrerar sig nu.',
      ended: '{name} koncentrerar sig inte längre på {spell}.',
      endedNoSpell: '{name} koncentrerar sig inte längre.',
      lost: '{name} tappar koncentrationen på {spell}.',
      lostNoSpell: '{name} tappar koncentrationen.',
      kept: '{name} håller koncentrationen på {spell}.',
      keptNoSpell: '{name} håller koncentrationen.',
      zeroHp: '{name} sjunker till 0 träffpoäng och tappar koncentrationen på {spell}.',
      zeroHpNoSpell: '{name} sjunker till 0 träffpoäng och tappar koncentrationen.',
      checkNeeded:
        '{name} måste slå ett räddningsslag för Tålighet för att behålla koncentrationen: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Modifikator',
      roll: 'Slag',
      advantageRoll: '{first} och {second} (fördel)',
      success: 'Lyckat',
      failure: 'Misslyckat',
    },
    menu: {
      concentratingCount: 'Koncentrerar sig nu: {count}',
      settings: 'Inställningar',
      footer:
        'Skriv {command} för att komma tillbaka hit. Alla knappar finns också i handouten ”{deck}”.',
    },
    status: {
      none: 'Ingen koncentrerar sig.',
    },
    advantage: {
      intro:
        'Rollpersoner som är inställda på På slår sina koncentrationsslag med fördel, som med featen War Caster. Det gäller räddningsslag som slås automatiskt.',
      none: 'Det finns inga rollpersoner i det här spelet.',
    },
    buttons: {
      roll: 'Slå',
      advantage: 'Fördel',
      status: 'Status',
      advantageMenu: 'Fördelsmeny',
      help: 'Hjälp',
      reset: 'Återställ',
      confirmReset: 'Återställ inställningar',
      end: 'Avsluta',
      menu: 'Meny',
      concentrate: 'Koncentrera på…',
      toggle: 'På/av',
      journal: 'Bygg om handouts',
      deck: 'Kommandopanel',
      hideReady: 'Dölj vid laddning',
    },
    prompts: {
      spell: 'Besvärjelse',
    },
    values: {
      on: 'På',
      off: 'Av',
      bar: 'Stapel {bar}',
      unnamed: 'Namnlös',
      sendTo: {
        everyone: 'Alla',
        character: 'Rollperson',
        gm: 'SL',
      },
      supportMode: {
        basic: 'Enkel',
        detailed: 'Detaljerad',
      },
    },
    settings: {
      language: {
        label: 'Språk',
        desc: 'Språket i chattmeddelanden och handouts.',
      },
      command: {
        label: 'Kommando',
        desc: 'Chattkommandot, utan ”!”. Makron från version 1.0 använder concentration.',
      },
      statusmarker: {
        label: 'Statusmarkör',
        desc: 'Den tokenmarkör som visar koncentration. Egna tokenmarkörer kan också användas.',
      },
      bar: {
        label: 'HP-stapel',
        desc: 'Den tokenstapel som håller träffpoängen. Skada på den kräver ett koncentrationsslag.',
      },
      send_reminder_to: {
        label: 'Skicka påminnelse till',
        desc: 'Vem som ser koncentrationsmeddelanden och räddningsslag: alla, SL eller rollpersonens spelare (SL får en kopia).',
      },
      auto_add_concentration_marker: {
        label: 'Automarkör',
        desc: 'Sätt ut markören när en koncentrationsbesvärjelse kastas från ett rollformulär.',
        hint: 'Rollformulär för D&D 5e 2014 (OGL) och 2024.',
      },
      auto_roll_save: {
        label: 'Autoslå räddningsslag',
        desc: 'Slå räddningsslaget så fort en koncentrerande token tar skada. När det är av har påminnelsen knapparna Slå och Fördel.',
      },
      show_roll_button: {
        label: 'Slå-knappar',
        desc: 'Lägg till knapparna Slå och Fördel i påminnelsen när Autoslå räddningsslag är av.',
      },
      end_at_zero: {
        label: 'Avsluta vid 0 HP',
        desc: 'Avsluta koncentrationen utan räddningsslag när en token sjunker till 0 träffpoäng.',
      },
      bonus_attribute: {
        label: 'Bonusattribut',
        desc: 'Det attribut i rollformuläret som läggs till koncentrationsslag. constitution_save_mod fungerar på rollformulär för D&D 5e 2014 och 2024.',
      },
      debug: {
        label: 'Felsökningsläge',
        desc: 'Skriv anteckningar om upptäckta besvärjelser och räddningsslag till API-konsolen, för supportärenden.',
      },
      support_mode: {
        label: 'Supportläge',
        desc: 'Hur mycket Felsökningsläge skriver: Enkel (kort) eller Detaljerad.',
      },
      showReadyMessage: {
        label: 'Visa klar-meddelandet vid laddning',
        desc: 'Viskar ett kort meddelande med knapparna Meny, Hjälp och Status till SL varje gång API-sandboxen startar.',
      },
    },
    help: {
      menu: 'Utan något valt (SL): öppna inställningarna. Med valda tokens: börja eller avsluta koncentration.',
      toggle:
        'Låt de valda tokens koncentrera sig på en besvärjelse. Ange en annan besvärjelse för att byta; kör kommandot igen för att avsluta.',
      end: 'Avsluta koncentrationen för de valda tokens.',
      status: 'Visa vem som koncentrerar sig, med Avsluta-knappar.',
      config: 'Ändra en inställning, till exempel config auto_roll_save|false.',
      advantageMenu: 'Välj vilka rollpersoner som slår koncentrationsslag med fördel.',
      toggleAdvantage: 'Slå på eller av fördel för en rollperson.',
      roll: 'Slå ett räddningsslag med en påminnelses Slå- eller Fördel-knapp.',
      journal: 'Bygg om handouterna Hjälp och Kommandopanel.',
      reset: 'Återställ alla inställningar till standard.',
      help: 'Visa den här listan.',
      footer:
        'Fullständiga instruktioner finns i handouten ”{help}”; knapparna finns i handouten ”{deck}”.',
      playerFooter: 'Välj din token först.',
    },
    errors: {
      noSelection: 'Välj en token först.',
      notYours: 'Du kan bara ändra koncentration för tokens du styr.',
      gmOnly: 'Bara SL kan använda det kommandot.',
      notConcentrating: 'Den token koncentrerar sig inte.',
      unknownSetting: 'Det finns ingen inställning som heter ”{key}”.',
      badSettingValue: '”{value}” är inte ett giltigt värde för {key}.',
      rollExpired: 'Den knappen har gått ut.',
      unknownCharacter: 'Den rollpersonen finns inte längre.',
      internal: 'Något gick fel. Detaljerna finns i API-konsolen.',
    },
    hints: {
      noSelection: 'Välj besvärjarens token och kör sedan kommandot igen.',
      rollExpired: 'Knappar fungerar en gång och i 10 minuter. Skada token igen för att få en ny.',
      unknownSetting: 'Skriv kommandot utan något valt för att se inställningarna.',
    },
    warnings: {
      unknownMarker:
        'Statusmarkören ”{marker}” är inte en av det här spelets markörer. Välj en annan i inställningarna.',
    },
    deck: {
      subtitle: 'Kommandopanel',
      selected: 'Valda tokens',
      selectedDesc: 'Välj besvärjarens token först.',
      table: 'Vid bordet',
      tableDesc: 'Se vem som koncentrerar sig och vem som har fördel på sina räddningsslag.',
      tools: 'Verktyg',
      toolsDesc: 'Inställningar, kommandolistan och handouterna.',
      footer: 'Fullständiga instruktioner finns i handouten ”{help}”.',
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Koncentrationsmarkörer, påminnelser och räddningsslag för D&D 5e',
      overview: {
        heading: 'Översikt',
        body: 'Concentration håller reda på vem som koncentrerar sig på vilken besvärjelse. Den sätter en markör på besvärjarens token, slår (eller ber om) ett räddningsslag för Tålighet när den token tar skada, och meddelar gruppen när koncentrationen tar slut.',
      },
      quickStart: {
        heading: 'Snabbstart',
        steps: [
          'Välj besvärjarens token och skriv !concentration följt av besvärjelsen, till exempel !concentration Bless.',
          'Ändra tokenens träffpoäng i dess stapelbubbla. Ett räddningsslag slås mot DC 10, eller halva skadan om det är högre.',
          'Kör samma kommando igen, eller ta bort markören, för att avsluta koncentrationen.',
          'Skriv !concentration utan något valt för att öppna inställningarna.',
        ],
      },
      concentrating: {
        heading: 'Koncentration',
        points: [
          'Anger du en annan besvärjelse flyttas koncentrationen till den, precis som när man kastar en ny koncentrationsbesvärjelse.',
          'Sätter du markören på en token för hand börjar koncentration utan besvärjelse; tar du bort den, eller raderar token, avslutas den.',
          'En ny länkad token för en rollperson som koncentrerar sig får markören, och en inklistrad token med markören följs.',
          'Tokens för en rollperson med länkad träffpoängsstapel delar koncentration. Olänkade tokens, som en flock goblins från ett och samma rollformulär, koncentrerar sig var för sig.',
          'Alla ser ett meddelande när koncentrationen börjar, byts eller tar slut, om inte Skicka påminnelse till säger något annat.',
        ],
      },
      saves: {
        heading: 'Koncentrationsslag',
        points: [
          'DC är 10 eller halva den skada som tagits, beroende på vilket som är högst, upp till DC 30.',
          'Modifikatorn kommer från Bonusattribut i rollpersonens rollformulär; ett värde som saknas räknas som 0.',
          'Autoslå räddningsslag slår direkt. När det är av har påminnelsen knapparna Slå och Fördel för spelaren eller SL.',
          'Ett misslyckat räddningsslag avslutar koncentrationen. Är Avsluta vid 0 HP på avslutas koncentrationen utan räddningsslag när token sjunker till 0 träffpoäng.',
          'Fördelsmeny ger en rollperson fördel på automatiska räddningsslag, som featen War Caster gör.',
        ],
      },
      automatic: {
        heading: 'Besvärjelser från rollformuläret',
        points: [
          'Är Automarkör på får token markören när en koncentrationsbesvärjelse kastas från ett rollformulär för D&D 5e 2014 (OGL) eller 2024.',
          'Besvärjarens tokens på den sida de tittar på får markören; finns det inga där får tokens på valfri sida den.',
          'Bara kort från SL, en annan Mod eller någon av rollpersonens spelare räknas. Att kasta samma besvärjelse igen ändrar ingenting.',
          'Ett kort från D&D 2024 som bara nämner koncentration i texten, som featen War Caster, kan starta koncentration men ersätter aldrig en besvärjelse.',
          'Rollformulär för D&D 2024 kan behöva API-servern Experimental. Slå på Felsökningsläge för att se varför en besvärjelse upptäcktes eller inte.',
        ],
      },
      players: {
        heading: 'Spelare',
        points: [
          'Spelare kan börja och avsluta koncentration för tokens de styr, och använda knapparna Slå och Fördel på sina egna räddningsslag.',
          'När Skicka påminnelse till står på Rollperson viskas meddelanden till rollpersonens spelare och till SL.',
        ],
      },
      commands: {
        heading: 'Kommandon',
        intro: 'Andra Mods, som ScriptCards, kan också skicka de här kommandona.',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        intro:
          'Ändra inställningar med knapparna på inställningskortet, eller med config <key>|<value>. Vissa kan också ställas in på Modens sida.',
        colKey: 'Nyckel',
        colName: 'Namn',
        colDesc: 'Vad den gör',
      },
      upgrading: {
        heading: 'Uppgradera från version 1.0',
        points: [
          'Inställningar, fördelslistan och alla kommandon fungerar fortfarande.',
          'Meddelanden säger nu när koncentrationen tar slut, och på vilken besvärjelse.',
          'Tokens som redan har markören plockas upp vid start.',
        ],
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'Inget räddningsslag när träffpoängen sjunker: kontrollera att token har markören och att HP-stapel är den stapel du ändrade. Skada från andra Mods, som AlterBars, upptäcks inom 2 sekunder efter deras kommando.',
          'Modifikatorn är 0: jämför Bonusattribut med rollpersonens rollformulär.',
          'Besvärjelser från rollformuläret upptäcks inte: slå på Felsökningsläge, kasta besvärjelsen igen och läs API-konsolen.',
          'Två rollpersoner har samma namn: upptäckten använder första träffen. Ge rollpersonerna unika namn.',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Concentration är översatt till språken nedan. Välj ett med inställningen Språk.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Namn på språket',
        switch: 'Klicka på en kod för att byta till det språket.',
      },
      credits: {
        heading: 'Tack',
        original: 'Ursprunglig Mod av',
        maintainer: 'Underhålls av',
        support: 'Rapportera buggar och idéer på Roll20:s Mod-forum eller på GitHub.',
      },
      footer: 'Knappar för alla åtgärder finns i handouten ”{deck}”.',
    },
  };

  const TRANSLATION$1 = {
    titles: {
      menu: 'Concentration Ayarları',
      help: 'Concentration Komutları',
      status: 'Kim Konsantre Oluyor',
      advantage: 'Konsantrasyon Kurtarma Zarlarında Avantaj',
      reset: "Concentration'ı Sıfırla",
      concentration: 'Konsantrasyon',
      save: 'Konsantrasyon Kurtarma Zarı',
      check: 'Konsantrasyon Kontrolü',
    },
    welcome: {
      body: 'Concentration {version} hazır. Başlamak için bir büyücünün tokenini seçin ve {command} komutunu herhangi bir büyü adıyla yazın. Ayarlar menüde.',
    },
    ready: {
      body: 'Concentration {version} hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    messages: {
      migrated:
        '1.0 sürümünden yükseltildi. Ayarlarınız ve avantaj listeniz korundu, eski makrolarınız da çalışmaya devam ediyor.',
      reconciled:
        'Haritayla eşitlendi: bulunan konsantrasyondaki tokenler: {added}, kaldırılan eski kayıtlar: {dropped}.',
      settingChanged: '{setting} artık: {value}.',
      confirmReset:
        'Tüm ayarlar varsayılanlarına döndürülsün ve avantaj listesi temizlensin mi? Haritadaki konsantrasyon işaretleri yerinde kalır.',
      reset: 'Ayarlar varsayılanlarına döndürüldü.',
      journal: 'Belgeler yeniden oluşturuldu: {help} ve {deck}.',
    },
    notices: {
      started: '{name} artık {spell} büyüsüne konsantre oluyor.',
      startedNoSpell: '{name} artık konsantre oluyor.',
      switched:
        '{name}, {old} büyüsüne konsantre olmayı bırakıyor ve artık {spell} büyüsüne konsantre oluyor.',
      switchedNoSpell: '{name} artık konsantre oluyor.',
      ended: '{name} artık {spell} büyüsüne konsantre olmuyor.',
      endedNoSpell: '{name} artık konsantre olmuyor.',
      lost: '{name}, {spell} büyüsüne olan konsantrasyonunu kaybediyor.',
      lostNoSpell: '{name} konsantrasyonunu kaybediyor.',
      kept: '{name}, {spell} büyüsüne konsantre olmayı sürdürüyor.',
      keptNoSpell: '{name} konsantrasyonunu sürdürüyor.',
      zeroHp: '{name} 0 can puanına düşüyor ve {spell} büyüsüne olan konsantrasyonunu kaybediyor.',
      zeroHpNoSpell: '{name} 0 can puanına düşüyor ve konsantrasyonunu kaybediyor.',
      checkNeeded:
        '{name}, konsantrasyonunu sürdürmek için bir Dayanıklılık kurtarma zarı atmalı: {dc}.',
    },
    save: {
      dc: 'DC',
      dcValue: 'DC {dc}',
      modifier: 'Değiştirici',
      roll: 'Atış',
      advantageRoll: '{first} ve {second} (avantaj)',
      success: 'Başarılı',
      failure: 'Başarısız',
    },
    menu: {
      concentratingCount: 'Şu an konsantre olan: {count}',
      settings: 'Ayarlar',
      footer: 'Buraya dönmek için {command} yazın. Her düğme "{deck}" belgesinde da var.',
    },
    status: {
      none: 'Kimse konsantre olmuyor.',
    },
    advantage: {
      intro:
        'Açık olarak ayarlanan karakterler, Savaş Büyücüsü yeteneğinde olduğu gibi konsantrasyon kurtarma zarlarını avantajla atar. Bu, otomatik kurtarma zarları için geçerlidir.',
      none: 'Bu oyunda hiç karakter yok.',
    },
    buttons: {
      roll: 'At',
      advantage: 'Avantaj',
      status: 'Durum',
      advantageMenu: 'Avantaj Menüsü',
      help: 'Yardım',
      reset: 'Sıfırla',
      confirmReset: 'Ayarları Sıfırla',
      end: 'Bitir',
      menu: 'Menü',
      concentrate: 'Konsantre ol…',
      toggle: 'Aç/Kapat',
      journal: 'Belgeleri Yeniden Oluştur',
      deck: 'Komut Paneli',
      hideReady: 'Yüklemede gizle',
    },
    prompts: {
      spell: 'Büyü',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
      bar: 'Çubuk {bar}',
      unnamed: 'Adsız',
      sendTo: {
        everyone: 'Herkes',
        character: 'Karakter',
        gm: 'GM',
      },
      supportMode: {
        basic: 'Temel',
        detailed: 'Ayrıntılı',
      },
    },
    settings: {
      language: {
        label: 'Dil',
        desc: 'Sohbet mesajlarının ve belgelerin dili.',
      },
      command: {
        label: 'Komut',
        desc: 'Sohbet komutu, "!" olmadan. 1.0 sürümünün makroları concentration kullanır.',
      },
      statusmarker: {
        label: 'Durum İşareti',
        desc: 'Konsantrasyonu gösteren token işareti. Özel token işaretleri de kullanılabilir.',
      },
      bar: {
        label: 'HP Çubuğu',
        desc: 'Can puanlarını tutan token çubuğu. Bu çubuktaki hasar bir konsantrasyon kurtarma zarı gerektirir.',
      },
      send_reminder_to: {
        label: 'Hatırlatma Alıcısı',
        desc: "Konsantrasyon mesajlarını ve kurtarma zarlarını kim görür: herkes, GM ya da karakterin oyuncuları (GM'ye bir kopya gider).",
      },
      auto_add_concentration_marker: {
        label: 'Otomatik Kons. İşareti',
        desc: 'Karakter kağıdından bir konsantrasyon büyüsü yapıldığında işareti ekler.',
        hint: 'D&D 5e 2014 (OGL) ve 2024 kağıtları.',
      },
      auto_roll_save: {
        label: 'Otomatik Kurtarma Zarı',
        desc: 'Konsantre olan bir token hasar aldığı anda kurtarma zarını atar. Kapalıyken hatırlatmada At ve Avantaj düğmeleri bulunur.',
      },
      show_roll_button: {
        label: 'At Düğmesi',
        desc: 'Otomatik Kurtarma Zarı kapalıyken hatırlatmaya At ve Avantaj düğmelerini ekler.',
      },
      end_at_zero: {
        label: "0 HP'de Bitir",
        desc: 'Bir token 0 can puanına düştüğünde konsantrasyonu kurtarma zarı olmadan bitirir.',
      },
      bonus_attribute: {
        label: 'Bonus Niteliği',
        desc: 'Konsantrasyon kurtarma zarlarına eklenen karakter kağıdı niteliği. constitution_save_mod, D&D 5e 2014 ve 2024 kağıtlarında çalışır.',
      },
      debug: {
        label: 'Hata Ayıklama Modu',
        desc: 'Destek talepleri için büyü algılama ve kurtarma zarlarıyla ilgili notları API konsoluna yazar.',
      },
      support_mode: {
        label: 'Destek Modu',
        desc: 'Hata Ayıklama Modu ne kadar yazsın: Temel (kısa) ya da Ayrıntılı.',
      },
      showReadyMessage: {
        label: 'Yüklemede hazır mesajını göster',
        desc: "API korumalı alanı her başladığında GM'ye Menü, Yardım ve Durum düğmeli kısa bir kart fısıldar.",
      },
    },
    help: {
      menu: 'Hiçbir şey seçili değilken (GM): ayarları açar. Tokenler seçiliyken: konsantrasyonu başlatır ya da bitirir.',
      toggle:
        'Seçili tokenler bir büyüye konsantre olmaya başlar. Değiştirmek için başka bir büyü adı verin; bitirmek için yeniden çalıştırın.',
      end: 'Seçili tokenlerin konsantrasyonunu bitirir.',
      status: 'Kimin konsantre olduğunu Bitir düğmeleriyle listeler.',
      config: 'Bir ayarı değiştirir, örneğin config auto_roll_save|false.',
      advantageMenu:
        'Hangi karakterlerin konsantrasyon kurtarma zarlarını avantajla atacağını seçin.',
      toggleAdvantage: 'Bir karakter için avantajı açar ya da kapatır.',
      roll: 'Bir hatırlatmanın At ya da Avantaj düğmesinden kurtarma zarı atar.',
      journal: 'Yardım ve Komut Paneli belgelerini yeniden oluşturur.',
      reset: 'Tüm ayarları varsayılanlarına döndürür.',
      help: 'Bu listeyi gösterir.',
      footer: 'Tam açıklamalar "{help}" belgesinde; düğmeler "{deck}" belgesinde.',
      playerFooter: 'Önce tokeninizi seçin.',
    },
    errors: {
      noSelection: 'Önce bir token seçin.',
      notYours: 'Yalnızca kontrol ettiğiniz tokenlerin konsantrasyonunu değiştirebilirsiniz.',
      gmOnly: 'Bu komutu yalnızca GM kullanabilir.',
      notConcentrating: 'Bu token konsantre olmuyor.',
      unknownSetting: '"{key}" adında bir ayar yok.',
      badSettingValue: '"{value}", {key} için geçerli bir değer değil.',
      rollExpired: 'Bu düğmenin süresi doldu.',
      unknownCharacter: 'Bu karakter artık yok.',
      internal: 'Bir şeyler ters gitti. Ayrıntılar API konsolunda.',
    },
    hints: {
      noSelection: 'Büyücünün tokenini seçin, ardından komutu yeniden çalıştırın.',
      rollExpired:
        'Düğmeler bir kez ve 10 dakika boyunca çalışır. Yeni bir düğme için tokene yeniden hasar verin.',
      unknownSetting: 'Ayarları görmek için hiçbir şey seçmeden komutu yazın.',
    },
    warnings: {
      unknownMarker:
        '"{marker}" durum işareti bu oyunun işaretlerinden biri değil. Ayarlardan başka bir tane seçin.',
    },
    deck: {
      subtitle: 'Komut Paneli',
      selected: 'Seçili Tokenler',
      selectedDesc: 'Önce büyücünün tokenini seçin.',
      table: 'Masa',
      tableDesc: 'Kimin konsantre olduğunu ve kimin kurtarma zarlarında avantajı olduğunu görün.',
      tools: 'Araçlar',
      toolsDesc: 'Ayarlar, komut listesi ve belgeler.',
      footer: 'Tam açıklamalar "{help}" belgesinde.',
    },
    handout: {
      versionLabel: 'Sürüm',
      subtitle: 'D&D 5e için konsantrasyon işaretleri, hatırlatmalar ve kurtarma zarları',
      overview: {
        heading: 'Genel bakış',
        body: 'Concentration, kimin hangi büyüye konsantre olduğunu takip eder. Büyücünün tokenine bir işaret koyar, o token hasar aldığında bir Dayanıklılık kurtarma zarı atar (ya da ister) ve konsantrasyon bittiğinde masaya haber verir.',
      },
      quickStart: {
        heading: 'Hızlı başlangıç',
        steps: [
          'Büyücünün tokenini seçin ve !concentration ardından büyünün adını yazın, örneğin !concentration Kutsama.',
          'Tokenin can puanlarını çubuk balonundan değiştirin. Kurtarma zarı DC 10 ile atılır; hasarın yarısı daha yüksekse o değer kullanılır.',
          'Konsantrasyonu bitirmek için aynı komutu yeniden çalıştırın ya da işareti kaldırın.',
          'Ayarları açmak için hiçbir şey seçmeden !concentration yazın.',
        ],
      },
      concentrating: {
        heading: 'Konsantre olmak',
        points: [
          'Başka bir büyü adı vermek, yeni bir konsantrasyon büyüsü yapmak gibi, konsantrasyonu o büyüye geçirir.',
          'İşareti bir tokene elle koymak, büyü olmadan konsantrasyonu başlatır; işareti kaldırmak ya da tokeni silmek onu bitirir.',
          'Konsantre olan bir karakterin yeni bağlı tokeni işareti alır; işareti taşıyan yapıştırılmış bir token da takip edilir.',
          'Can puanı çubuğu bağlı olan aynı karakterin tokenleri konsantrasyonu paylaşır. Tek bir kağıttan gelen bir goblin sürüsü gibi bağlı olmayan tokenler her biri kendi başına konsantre olur.',
          'Hatırlatma Alıcısı aksini söylemedikçe, konsantrasyon başladığında, değiştiğinde ya da bittiğinde herkes bir mesaj görür.',
        ],
      },
      saves: {
        heading: 'Konsantrasyon kurtarma zarları',
        points: [
          'DC, 10 ya da alınan hasarın yarısıdır (hangisi yüksekse), en fazla DC 30.',
          'Değiştirici, karakter kağıdındaki Bonus Niteliği ayarından gelir; değer yoksa 0 sayılır.',
          'Otomatik Kurtarma Zarı zarı hemen atar. Kapalıyken hatırlatmada oyuncu ya da GM için At ve Avantaj düğmeleri bulunur.',
          "Başarısız bir kurtarma zarı konsantrasyonu bitirir. 0 HP'de Bitir açıkken, 0 can puanına düşmek konsantrasyonu kurtarma zarı olmadan bitirir.",
          'Avantaj Menüsü, Savaş Büyücüsü (War Caster) yeteneği gibi, bir karaktere otomatik kurtarma zarlarında avantaj verir.',
        ],
      },
      automatic: {
        heading: 'Karakter kağıdından yapılan büyüler',
        points: [
          'Otomatik Kons. İşareti açıkken, D&D 5e 2014 (OGL) ya da 2024 kağıdından bir konsantrasyon büyüsü yapmak işareti ekler.',
          'Büyücünün, oyuncularının görüntülediği sayfadaki tokenleri işaretlenir; orada token yoksa herhangi bir sayfadaki tokenleri işaretlenir.',
          'Yalnızca GM, başka bir Mod ya da karakterin oyuncularından birinden gelen kartlar sayılır. Aynı büyüyü yeniden yapmak hiçbir şeyi değiştirmez.',
          'Metninde yalnızca konsantrasyondan söz eden bir D&D 2024 kartı (örneğin Savaş Büyücüsü yeteneği) konsantrasyonu başlatabilir, ama asla bir büyünün yerini almaz.',
          'D&D 2024 kağıtları Experimental API sunucusunu gerektirebilir. Bir büyünün neden algılandığını ya da algılanmadığını görmek için Hata Ayıklama Modu ayarını açın.',
        ],
      },
      players: {
        heading: 'Oyuncular',
        points: [
          'Oyuncular, kontrol ettikleri tokenler için konsantrasyonu başlatıp bitirebilir ve kendi kurtarma zarlarında At ve Avantaj düğmelerini kullanabilir.',
          "Hatırlatma Alıcısı Karakter olarak ayarlandığında mesajlar karakterin oyuncularına ve GM'ye fısıldanır.",
        ],
      },
      commands: {
        heading: 'Komutlar',
        intro: "ScriptCards gibi diğer Mod'lar da bu komutları gönderebilir.",
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        intro:
          "Ayarları ayarlar kartındaki düğmelerle ya da config <key>|<value> ile değiştirin. Bazıları Mod'un sayfasından da ayarlanabilir.",
        colKey: 'Anahtar',
        colName: 'Ad',
        colDesc: 'Ne yapar',
      },
      upgrading: {
        heading: '1.0 sürümünden yükseltme',
        points: [
          'Ayarlar, avantaj listesi ve tüm komutlar çalışmaya devam eder.',
          'Mesajlar artık konsantrasyonun ne zaman ve hangi büyüde bittiğini söyler.',
          'İşareti zaten taşıyan tokenler başlangıçta algılanır.',
        ],
      },
      troubleshooting: {
        heading: 'Sorun giderme',
        points: [
          "Can puanı düştüğünde kurtarma zarı atılmıyor: tokende işaret olduğunu ve HP Çubuğu ayarının değiştirdiğiniz çubuk olduğunu kontrol edin. AlterBars gibi diğer Mod'ların verdiği hasar, komutlarından sonraki 2 saniye içinde fark edilir.",
          'Değiştirici 0: Bonus Niteliği ayarını karakter kağıdıyla karşılaştırın.',
          'Kağıttan yapılan büyüler algılanmıyor: Hata Ayıklama Modu ayarını açın, büyüyü yeniden yapın ve API konsolunu okuyun.',
          'İki karakterin adı aynı: algılama ilk eşleşmeyi kullanır. Karakterlere benzersiz adlar verin.',
        ],
      },
      languages: {
        heading: 'Diller',
        body: 'Concentration aşağıdaki dillere çevrildi. Dil ayarıyla birini seçin.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel ad',
        switch: 'O dile geçmek için bir koda tıklayın.',
      },
      credits: {
        heading: 'Emeği geçenler',
        original: 'Özgün Mod:',
        maintainer: 'Bakımını yapan:',
        support: "Hataları ve fikirleri Roll20 Mod forumunda ya da GitHub'da bildirin.",
      },
      footer: 'Her işlemin düğmesi "{deck}" belgesinde.',
    },
  };

  const TRANSLATION = {
    titles: {
      menu: 'Налаштування концентрації',
      help: 'Команди концентрації',
      status: 'Хто концентрується',
      advantage: 'Перевага на рятівні кидки концентрації',
      reset: 'Скидання концентрації',
      concentration: 'Концентрація',
      save: 'Рятівний кидок концентрації',
      check: 'Перевірка концентрації',
    },
    welcome: {
      body: 'Concentration {version} готовий до роботи. Щоб почати, виділіть токен заклинача і введіть {command} з назвою будь-якого заклинання. Налаштування є в меню.',
    },
    ready: {
      body: 'Concentration {version} готовий до роботи.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    messages: {
      migrated:
        'Оновлено з версії 1.0. Ваші налаштування і список переваг збережено, старі макроси й далі працюють.',
      reconciled:
        'Звірено з мапою: знайдено токенів, що концентруються, — {added}, вилучено старих записів — {dropped}.',
      settingChanged: '{setting}: тепер {value}.',
      confirmReset:
        'Повернути всі налаштування до типових і очистити список переваг? Маркери концентрації на мапі залишаться.',
      reset: 'Налаштування повернуто до типових.',
      journal: 'Роздаткові матеріали створено заново: {help} і {deck}.',
    },
    notices: {
      started: '{name} тепер концентрується на заклинанні «{spell}».',
      startedNoSpell: '{name} тепер концентрується.',
      switched:
        '{name} припиняє концентрацію на заклинанні «{old}» і тепер концентрується на заклинанні «{spell}».',
      switchedNoSpell: '{name} тепер концентрується.',
      ended: '{name} більше не концентрується на заклинанні «{spell}».',
      endedNoSpell: '{name} більше не концентрується.',
      lost: '{name} втрачає концентрацію на заклинанні «{spell}».',
      lostNoSpell: '{name} втрачає концентрацію.',
      kept: '{name} утримує концентрацію на заклинанні «{spell}».',
      keptNoSpell: '{name} утримує концентрацію.',
      zeroHp: '{name} опускається до 0 хітів і втрачає концентрацію на заклинанні «{spell}».',
      zeroHpNoSpell: '{name} опускається до 0 хітів і втрачає концентрацію.',
      checkNeeded: '{name} має зробити рятівний кидок Статури ({dc}), щоб утримати концентрацію.',
    },
    save: {
      dc: 'КС',
      dcValue: 'КС {dc}',
      modifier: 'Модифікатор',
      roll: 'Кидок',
      advantageRoll: '{first} і {second} (перевага)',
      success: 'Успіх',
      failure: 'Провал',
    },
    menu: {
      concentratingCount: 'Зараз концентруються: {count}',
      settings: 'Налаштування',
      footer:
        'Введіть {command}, щоб повернутися сюди. Усі кнопки також є в роздатковому роздатковому матеріалі «{deck}».',
    },
    status: {
      none: 'Ніхто не концентрується.',
    },
    advantage: {
      intro:
        'Персонажі зі значенням Увімк. роблять рятівні кидки концентрації з перевагою, як із рисою «Бойовий заклинач». Це стосується автоматичних кидків.',
      none: 'У цій грі немає персонажів.',
    },
    buttons: {
      roll: 'Кидок',
      advantage: 'Перевага',
      status: 'Стан',
      advantageMenu: 'Меню переваг',
      help: 'Довідка',
      reset: 'Скинути',
      confirmReset: 'Скинути налаштування',
      end: 'Завершити',
      menu: 'Меню',
      concentrate: 'Концентрація на…',
      toggle: 'Перемкнути',
      journal: 'Створити роздаткові матеріали заново',
      deck: 'Панель команд',
      hideReady: 'Сховати при завантаженні',
    },
    prompts: {
      spell: 'Заклинання',
    },
    values: {
      on: 'Увімк.',
      off: 'Вимк.',
      bar: 'Смуга {bar}',
      unnamed: 'Без імені',
      sendTo: {
        everyone: 'Усі',
        character: 'Персонаж',
        gm: 'Майстер',
      },
      supportMode: {
        basic: 'Базовий',
        detailed: 'Докладний',
      },
    },
    settings: {
      language: {
        label: 'Мова',
        desc: 'Мова повідомлень у чаті та роздаткових матеріалів.',
      },
      command: {
        label: 'Команда',
        desc: 'Команда чату без «!». Макроси версії 1.0 використовують concentration.',
      },
      statusmarker: {
        label: 'Маркер стану',
        desc: 'Маркер токена, що показує концентрацію. Можна використовувати власні маркери.',
      },
      bar: {
        label: 'Смуга хітів',
        desc: 'Смуга токена, у якій зберігаються хіти. Шкода по ній вимагає рятівного кидка концентрації.',
      },
      send_reminder_to: {
        label: 'Кому нагадувати',
        desc: 'Хто бачить повідомлення та кидки концентрації: усі, майстер або гравці персонажа (майстер отримує копію).',
      },
      auto_add_concentration_marker: {
        label: 'Автомаркер концентрації',
        desc: 'Ставити маркер, коли заклинання з концентрацією накладено з аркуша персонажа.',
        hint: 'Аркуші D&D 5e 2014 (OGL) і 2024.',
      },
      auto_roll_save: {
        label: 'Автокидок',
        desc: 'Кидати рятівний кидок, щойно токен, що концентрується, отримує шкоду. Якщо вимкнено, у нагадуванні є кнопки Кидок і Перевага.',
      },
      show_roll_button: {
        label: 'Кнопка кидка',
        desc: 'Додавати кнопки Кидок і Перевага до нагадування, коли Автокидок вимкнено.',
      },
      end_at_zero: {
        label: 'Кінець при 0 хітів',
        desc: 'Завершувати концентрацію без рятівного кидка, коли хіти токена падають до 0.',
      },
      bonus_attribute: {
        label: 'Атрибут бонусу',
        desc: 'Атрибут аркуша, що додається до рятівних кидків концентрації. constitution_save_mod працює на аркушах D&D 5e 2014 і 2024.',
      },
      debug: {
        label: 'Режим налагодження',
        desc: 'Записувати в консоль API нотатки про розпізнавання заклинань і кидки — для звернень до підтримки.',
      },
      support_mode: {
        label: 'Режим підтримки',
        desc: 'Скільки пише Режим налагодження: Базовий (коротко) або Докладний.',
      },
      showReadyMessage: {
        label: 'Показувати картку готовності при завантаженні',
        desc: 'Під час кожного запуску пісочниці API шепотіти Майстрові коротку картку з кнопками Меню, Довідка та Стан.',
      },
    },
    help: {
      menu: 'Без виділення (майстер): відкрити налаштування. З виділеними токенами: почати або завершити концентрацію.',
      toggle:
        'Виділені токени починають концентруватися на заклинанні. Вкажіть інше заклинання, щоб перемкнутися; запустіть знову, щоб завершити.',
      end: 'Завершити концентрацію виділених токенів.',
      status: 'Показати, хто концентрується, з кнопками Завершити.',
      config: 'Змінити налаштування, наприклад config auto_roll_save|false.',
      advantageMenu: 'Вибрати персонажів, які роблять рятівні кидки концентрації з перевагою.',
      toggleAdvantage: 'Увімкнути або вимкнути перевагу для одного персонажа.',
      roll: 'Зробити рятівний кидок кнопкою Кидок або Перевага в нагадуванні.',
      journal: 'Створити заново роздаткові матеріали Довідка і Панель команд.',
      reset: 'Повернути всі налаштування до типових.',
      help: 'Показати цей список.',
      footer:
        'Повна інструкція — у роздатковому матеріалі «{help}»; кнопки — у роздатковому матеріалі «{deck}».',
      playerFooter: 'Спершу виділіть свій токен.',
    },
    errors: {
      noSelection: 'Спершу виділіть токен.',
      notYours: 'Ви можете змінювати концентрацію лише токенів, якими керуєте.',
      gmOnly: 'Цю команду може використати лише майстер.',
      notConcentrating: 'Цей токен не концентрується.',
      unknownSetting: 'Налаштування «{key}» не існує.',
      badSettingValue: '«{value}» — неприпустиме значення для {key}.',
      rollExpired: 'Термін дії цієї кнопки минув.',
      unknownCharacter: 'Цього персонажа більше не існує.',
      internal: 'Щось пішло не так. Подробиці — у консолі API.',
    },
    hints: {
      noSelection: 'Виділіть токен заклинача і знову виконайте команду.',
      rollExpired:
        'Кнопки спрацьовують один раз і діють 10 хвилин. Завдайте токену шкоди ще раз, щоб отримати нову.',
      unknownSetting: 'Введіть команду без виділення, щоб побачити налаштування.',
    },
    warnings: {
      unknownMarker:
        'Маркер стану «{marker}» не належить до маркерів цієї гри. Виберіть інший у налаштуваннях.',
    },
    deck: {
      subtitle: 'Панель команд',
      selected: 'Виділені токени',
      selectedDesc: 'Спершу виділіть токен заклинача.',
      table: 'За столом',
      tableDesc: 'Хто концентрується і хто має перевагу на рятівні кидки.',
      tools: 'Інструменти',
      toolsDesc: 'Налаштування, список команд і роздаткові матеріали.',
      footer: 'Повна інструкція — у роздатковому матеріалі «{help}».',
    },
    handout: {
      versionLabel: 'Версія',
      subtitle: 'Маркери концентрації, нагадування та рятівні кидки для D&D 5e',
      overview: {
        heading: 'Огляд',
        body: 'Concentration відстежує, хто на якому заклинанні концентрується. Він ставить маркер на токен заклинача, кидає (або запитує) рятівний кидок Статури, коли цей токен отримує шкоду, і повідомляє столу, коли концентрація закінчується.',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Виділіть токен заклинача і введіть !concentration, а за ним заклинання, наприклад !concentration Bless.',
          'Змініть хіти токена в бульбашці його смуги. Рятівний кидок робиться проти КС 10 або половини шкоди, якщо вона більша.',
          'Щоб завершити концентрацію, знову виконайте ту саму команду або зніміть маркер.',
          'Введіть !concentration без виділення, щоб відкрити налаштування.',
        ],
      },
      concentrating: {
        heading: 'Концентрація',
        points: [
          'Якщо вказати інше заклинання, концентрація перемкнеться на нього, як під час накладання нового заклинання з концентрацією.',
          'Маркер, поставлений на токен вручну, починає концентрацію без заклинання; якщо його зняти або видалити токен, вона завершиться.',
          'Новий зв’язаний токен персонажа, що концентрується, отримує маркер, а вставлений токен із маркером починає відстежуватися.',
          'Токени одного персонажа зі зв’язаною смугою хітів концентруються разом. Незв’язані токени, як-от ватага гоблінів з одного аркуша, концентруються кожен окремо.',
          'Усі бачать повідомлення, коли концентрація починається, перемикається або закінчується, якщо налаштування Кому нагадувати не визначає інше.',
        ],
      },
      saves: {
        heading: 'Рятівні кидки концентрації',
        points: [
          'КС дорівнює 10 або половині отриманої шкоди, залежно від того, що більше, але не вище КС 30.',
          'Модифікатор береться з аркуша персонажа за налаштуванням Атрибут бонусу; відсутнє значення вважається 0.',
          'Автокидок кидає одразу. Якщо його вимкнено, у нагадуванні є кнопки Кидок і Перевага для гравця або Майстра.',
          'Провалений рятівний кидок завершує концентрацію. Якщо ввімкнено Кінець при 0 хітів, падіння хітів до 0 завершує її без кидка.',
          'Меню переваг дає персонажеві перевагу на автоматичні кидки, як риса «Бойовий заклинач» (War Caster).',
        ],
      },
      automatic: {
        heading: 'Заклинання з аркуша персонажа',
        points: [
          'Якщо ввімкнено Автомаркер концентрації, накладання заклинання з концентрацією з аркуша D&D 5e 2014 (OGL) або 2024 ставить маркер.',
          'Маркер отримують токени заклинача на сторінці, яку він переглядає; якщо там їх немає — токени на будь-якій сторінці.',
          'Враховуються лише картки від Майстра, іншого Моду або одного з гравців персонажа. Повторне накладання того самого заклинання нічого не змінює.',
          'Картка D&D 2024, яка лише згадує концентрацію в тексті, наприклад риса «Бойовий заклинач», може почати концентрацію, але ніколи не замінює заклинання.',
          'Аркушам D&D 2024 може знадобитися сервер API Experimental. Увімкніть Режим налагодження, щоб побачити, чому заклинання було чи не було розпізнано.',
        ],
      },
      players: {
        heading: 'Гравці',
        points: [
          'Гравці можуть починати й завершувати концентрацію токенів, якими керують, і користуватися кнопками Кидок і Перевага для своїх рятівних кидків.',
          'Коли в Кому нагадувати вибрано Персонаж, повідомлення пошепки отримують гравці персонажа і майстер.',
        ],
      },
      commands: {
        heading: 'Команди',
        intro: 'Ці команди можуть надсилати й інші Моди, наприклад ScriptCards.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        intro:
          'Змінюйте налаштування кнопками на картці налаштувань або командою config <key>|<value>. Деякі можна задати й на сторінці Моду.',
        colKey: 'Ключ',
        colName: 'Назва',
        colDesc: 'Що робить',
      },
      upgrading: {
        heading: 'Перехід з версії 1.0',
        points: [
          'Налаштування, список переваг і всі команди й далі працюють.',
          'Тепер повідомлення вказують, коли закінчується концентрація і на якому заклинанні.',
          'Токени, на яких уже є маркер, підхоплюються під час запуску.',
        ],
      },
      troubleshooting: {
        heading: 'Усунення несправностей',
        points: [
          'Немає рятівного кидка при втраті хітів: перевірте, що на токені є маркер і що Смуга хітів — це та смуга, яку ви змінювали. Шкоду від інших Модів, наприклад AlterBars, буде помічено протягом 2 секунд після їхньої команди.',
          'Модифікатор дорівнює 0: звірте налаштування Атрибут бонусу з аркушем персонажа.',
          'Заклинання з аркуша не розпізнаються: увімкніть Режим налагодження, накладіть заклинання ще раз і прочитайте консоль API.',
          'Два персонажі мають однакове ім’я: розпізнавання бере перший збіг. Дайте персонажам унікальні імена.',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Concentration перекладено мовами, наведеними нижче. Виберіть потрібну в налаштуванні Мова.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Власна назва',
        switch: 'Натисніть код, щоб перемкнутися на цю мову.',
      },
      credits: {
        heading: 'Автори',
        original: 'Оригінальний Мод:',
        maintainer: 'Супровід:',
        support: 'Повідомляйте про помилки та ідеї на форумі Модів Roll20 або на GitHub.',
      },
      footer: 'Кнопки для всіх дій — у роздатковому матеріалі «{deck}».',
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
      const displayName =
        locale.nativeName && locale.nativeName !== locale.name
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

  // What is kept left to right: a number with its sign (+3, but not the hyphen
  // of a word joined to a number), a command with placeholders (config <key>|<value>,
  // escaped), and a chat command with the plain words after it.
  const CODE_IN_TEXT = [
    /(?<![\p{L}\p{N}])[+-]\d+/gu,
    /config &lt;[a-z]+&gt;\|&lt;[a-z]+&gt;/g,
    /(?<![\p{L}\p{N}])![a-z\d][\w-]*(?: [a-z][\w-]*)*/giu,
  ];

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
   * Keeps the commands and signed numbers shown in a message or handout left to
   * right, so a right-to-left language does not move a command's "!" to its far
   * end. Spans that are left to right already are left alone, and other
   * languages get the HTML back unchanged.
   *
   * @param {string} html Trusted HTML, with "<" and ">" escaped in its text and attributes.
   * @param {string} locale Locale code.
   * @returns {string} HTML.
   */
  function keepCodeLtr(html, locale) {
    if (!isRtl(locale)) {
      return html;
    }
    const ltr = (text) =>
      CODE_IN_TEXT.reduce(
        (found, pattern) =>
          found.replaceAll(pattern, (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`),
        text
      );
    // Only text is searched: a tag holds the commands of links.
    const [start, ...rest] = html.split('<');
    const parts = rest.map((part) => {
      const end = part.indexOf('>') + 1;
      const tag = part.slice(0, end);
      const text = part.slice(end);
      return `<${tag}${tag.includes(LTR_CODE_STYLE) ? text : ltr(text)}`;
    });
    return ltr(start) + parts.join('');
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

  // Persistent state: settings, who is concentrating on what, advantage and
  // pending save buttons.

  /**
   * Validates one configuration value.
   *
   * @param {string} key Config key.
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: *}} Result; `value` is the normalised value when valid.
   */
  function validateConfigValue(key, raw) {
    const ok = (value) => ({ valid: true, value });
    const bad = { valid: false };
    const option = (list) => {
      const text = toText(raw).toLowerCase();
      const found = list.find((o) => String(o).toLowerCase() === text);
      return found === undefined ? bad : ok(found);
    };

    if (TOGGLE_KEYS.includes(key)) {
      const value = parseBoolean(raw);
      return value === null ? bad : ok(value);
    }

    switch (key) {
      case 'language': {
        const lang = normalizeLocale(raw);
        return lang ? ok(lang) : bad;
      }
      case 'command': {
        const text = toText(raw).replace(/^!/, '');
        return /^[A-Za-z0-9_-]{1,32}$/.test(text) ? ok(text) : bad;
      }
      case 'statusmarker': {
        const text = toText(raw);
        return /^[\w:-]{1,80}$/.test(text) ? ok(text) : bad;
      }
      case 'bar': {
        const text = toText(raw).replace(/^bar\s*/i, '');
        return BAR_OPTIONS.map(String).includes(text) ? ok(Number(text)) : bad;
      }
      case 'send_reminder_to':
        return option(SEND_TO_OPTIONS);
      case 'support_mode':
        return option(SUPPORT_MODE_OPTIONS);
      case 'bonus_attribute': {
        const text = toText(raw);
        return /^[\w.-]{1,80}$/.test(text) ? ok(truncate(text, MAX_ATTRIBUTE_LENGTH)) : bad;
      }
      default:
        return bad;
    }
  }

  /**
   * Merges a possibly incomplete or invalid config with defaults.
   *
   * @param {object} config Config to merge.
   * @returns {object} Complete config.
   */
  function mergeConfig(config) {
    const c = isRecord(config) ? config : {};
    const merged = {};
    for (const key of Object.keys(DEFAULT_CONFIG)) {
      const result = key in c ? validateConfigValue(key, c[key]) : { valid: false };
      merged[key] = result.valid ? result.value : DEFAULT_CONFIG[key];
    }
    return merged;
  }

  /**
   * Creates a fresh state branch.
   *
   * @returns {object} State.
   */
  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: SCRIPT_VERSION,
      config: { ...DEFAULT_CONFIG },
      concentrating: {},
      advantages: {},
      pendingRolls: {},
      notices: {},
    };
  }

  /**
   * Cleans one concentration record.
   *
   * @param {*} raw Stored record.
   * @returns {object|null} Record, or null when it is not valid.
   */
  function normaliseRecord(raw) {
    if (!isRecord(raw)) {
      return null;
    }
    return {
      spell: cleanSpellName(raw.spell, MAX_SPELL_LENGTH),
      name: truncate(raw.name, 100),
      since: Number.isFinite(raw.since) ? raw.since : 0,
    };
  }

  /**
   * Keeps the characters stored with advantage on.
   *
   * @param {*} raw Stored advantage list.
   * @returns {Object<string, true>} Clean list.
   */
  function migrateAdvantages(raw) {
    const clean = {};
    if (isRecord(raw)) {
      for (const [id, on] of Object.entries(raw)) {
        if (on === true) {
          clean[id] = true;
        }
      }
    }
    return clean;
  }

  /**
   * Keeps the valid concentration records.
   *
   * @param {*} raw Stored records.
   * @returns {object} Clean records by key.
   */
  function migrateRecords(raw) {
    const clean = {};
    if (isRecord(raw)) {
      for (const [key, record] of Object.entries(raw)) {
        const value = normaliseRecord(record);
        if (value) {
          clean[key] = value;
        }
      }
    }
    return clean;
  }

  /**
   * Brings stored state up to the current schema. Version 1.0 had no schema
   * number; its settings and advantage list are kept.
   *
   * @param {*} raw Stored state.
   * @returns {{state: object, migratedFrom: number|null}} Clean state and the old schema, if any.
   */
  function migrateState(raw) {
    const clean = createDefaultState();
    if (!isRecord(raw) || Object.keys(raw).length === 0) {
      return { state: clean, migratedFrom: null };
    }
    const migratedFrom = raw.schemaVersion === SCHEMA_VERSION ? null : raw.schemaVersion || 1;

    clean.config = mergeConfig(raw.config);
    clean.advantages = migrateAdvantages(raw.advantages);
    clean.concentrating = migrateRecords(raw.concentrating);
    if (isRecord(raw.pendingRolls)) {
      clean.pendingRolls = raw.pendingRolls;
    }
    if (isRecord(raw.notices)) {
      clean.notices = raw.notices;
    }
    // Games that ran an earlier version are not new installs: no welcome card.
    clean.notices.installed = true;
    return { state: clean, migratedFrom };
  }

  /**
   * Loads, migrates and validates the persistent state. Call once on ready.
   *
   * @returns {number|null} The schema migrated from, or null.
   */
  function initialiseState() {
    const { state: clean, migratedFrom } = migrateState(state[STATE_KEY]);
    clean.version = SCRIPT_VERSION;
    state[STATE_KEY] = clean;
    return migratedFrom;
  }

  /**
   * Returns the persistent state, creating it when missing.
   *
   * @returns {object} State branch.
   */
  function getState() {
    if (!isRecord(state[STATE_KEY]) || state[STATE_KEY].schemaVersion !== SCHEMA_VERSION) {
      initialiseState();
    }
    return state[STATE_KEY];
  }

  /**
   * Puts every setting back to its default and forgets advantage and pending
   * saves. Who is concentrating is kept, since their markers stay on the map.
   *
   * @returns {void}
   */
  function resetState() {
    const s = getState();
    const concentrating = s.concentrating;
    const fresh = createDefaultState();
    fresh.concentrating = concentrating;
    fresh.notices.installed = true;
    state[STATE_KEY] = fresh;
  }

  /**
   * Returns the configuration.
   *
   * @returns {object} Config.
   */
  function getConfig() {
    return getState().config;
  }

  /**
   * Sets one configuration value.
   *
   * @param {string} key Config key.
   * @param {*} raw Raw value.
   * @returns {{valid: boolean, value?: *}} Validation result.
   */
  function setConfigValue(key, raw) {
    if (!(key in DEFAULT_CONFIG)) {
      return { valid: false };
    }
    const result = validateConfigValue(key, raw);
    if (result.valid) {
      getState().config[key] = result.value;
    }
    return result;
  }

  /**
   * Reads a One-Click useroption. Roll20 sends an unticked checkbox as an
   * empty string, which means off.
   *
   * @param {string} key Config key.
   * @param {*} raw Value from globalconfig.
   * @returns {*} Value to validate.
   */
  function useroptionValue(key, raw) {
    return CHECKBOX_USEROPTIONS.has(key) && toText(raw) === '' ? false : raw;
  }

  /**
   * Imports Roll20 One-Click useroptions into the stored config. Options are
   * only applied again when the GM changes them, so chat changes survive restarts.
   *
   * @returns {void}
   */
  function applyGlobalConfig() {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
      return;
    }
    const branch = globalconfig[SCRIPT_NAME.toLowerCase()] || globalconfig[SCRIPT_NAME];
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
  // Concentration records, keyed by character ID (or token ID for tokens that
  // represent no character)
  // ---------------------------------------------------------------------------

  /**
   * Returns every concentration record.
   *
   * @returns {Object<string, {spell: string, name: string, since: number}>} Records by key.
   */
  function getRecords() {
    return getState().concentrating;
  }

  /**
   * Returns the record for a key. Only the records' own keys count: a GM can
   * type any ID, and names such as "constructor" are found on every object.
   *
   * @param {string} key Character or token ID.
   * @returns {{spell: string, name: string, since: number}|null} Record, or null.
   */
  function getRecord(key) {
    const records = getRecords();
    return Object.hasOwn(records, key) ? records[key] : null;
  }

  /**
   * Stores who is concentrating on what.
   *
   * @param {string} key Character or token ID.
   * @param {string} spell Spell name (may be empty).
   * @param {string} name Name shown in chat.
   * @returns {void}
   */
  function setRecord(key, spell, name) {
    getRecords()[key] = {
      spell: cleanSpellName(spell, MAX_SPELL_LENGTH),
      name: truncate(name, 100),
      since: Date.now(),
    };
  }

  /**
   * Forgets a record.
   *
   * @param {string} key Character or token ID.
   * @returns {object|null} The record that was removed, or null.
   */
  function clearRecord(key) {
    const record = getRecord(key);
    delete getRecords()[key];
    return record;
  }

  // ---------------------------------------------------------------------------
  // Advantage
  // ---------------------------------------------------------------------------

  /**
   * Returns true when a character rolls concentration saves with advantage.
   *
   * @param {string} characterId Character ID.
   * @returns {boolean} True with advantage.
   */
  function hasAdvantage(characterId) {
    return Boolean(characterId) && getState().advantages[characterId] === true;
  }

  /**
   * Switches advantage for a character.
   *
   * @param {string} characterId Character ID.
   * @returns {boolean} The new setting.
   */
  function toggleAdvantage(characterId) {
    const advantages = getState().advantages;
    if (advantages[characterId]) {
      delete advantages[characterId];
      return false;
    }
    advantages[characterId] = true;
    return true;
  }

  // ---------------------------------------------------------------------------
  // Pending saves (Roll and Advantage buttons)
  // ---------------------------------------------------------------------------

  /**
   * Forgets pending saves that have expired, and the oldest when there are too many.
   *
   * @returns {void}
   */
  function prunePendingRolls() {
    const pending = getState().pendingRolls;
    const now = Date.now();
    for (const [id, roll] of Object.entries(pending)) {
      if (
        !isRecord(roll) ||
        !Number.isFinite(roll.createdAt) ||
        now - roll.createdAt > PENDING_ROLL_TTL_MS
      ) {
        delete pending[id];
      }
    }
    const ids = Object.keys(pending).sort((a, b) => pending[a].createdAt - pending[b].createdAt);
    for (const id of ids.slice(0, Math.max(0, ids.length - MAX_PENDING_ROLLS))) {
      delete pending[id];
    }
  }

  /**
   * Stores a save to be rolled from a button.
   *
   * @param {object} roll Save details.
   * @returns {string} ID for the buttons.
   */
  function addPendingRoll(roll) {
    prunePendingRolls();
    const id = `pr_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    getState().pendingRolls[id] = { ...roll, createdAt: Date.now() };
    return id;
  }

  /**
   * Returns a pending save without using it up.
   *
   * @param {string} id Pending save ID.
   * @returns {object|null} Save details, or null when unknown or expired.
   */
  function getPendingRoll(id) {
    prunePendingRolls();
    const pending = getState().pendingRolls;
    return /^pr_\d+_[a-z0-9]+$/.test(toText(id)) && pending[id] ? pending[id] : null;
  }

  /**
   * Takes a pending save, so each button works once.
   *
   * @param {string} id Pending save ID.
   * @returns {object|null} Save details, or null when unknown or expired.
   */
  function takePendingRoll(id) {
    prunePendingRolls();
    const pending = getState().pendingRolls;
    if (!/^pr_\d+_[a-z0-9]+$/.test(toText(id)) || !pending[id]) {
      return null;
    }
    const roll = pending[id];
    delete pending[id];
    return roll;
  }

  // Translation helpers bound to the language chosen in the settings.

  /**
   * Returns the active locale.
   *
   * @returns {string} Locale code.
   */
  function lang() {
    return getConfig().language;
  }

  /**
   * Translates a key in the active locale.
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} Translated text.
   */
  function tr(key, vars) {
    return t(key, lang(), vars);
  }

  /**
   * Translates a key into HTML: the text is escaped and each {placeholder} is
   * replaced by its value in bold (also escaped).
   *
   * @param {string} key Translation key.
   * @param {object} [vars] Interpolation variables.
   * @returns {string} HTML.
   */
  function rich(key, vars = {}) {
    const template = t(key, lang());
    return template
      .split(/(\{\w+\})/)
      .map((part) => {
        const name = /^\{(\w+)\}$/.exec(part)?.[1];
        if (name && name in vars) {
          return `<strong>${escapeHtml(vars[name])}</strong>`;
        }
        return escapeHtml(part);
      })
      .join('');
  }

  /**
   * Returns the text direction CSS for the active locale.
   *
   * @returns {string} CSS declarations, empty for left-to-right languages.
   */
  function dirStyle() {
    return getDirectionStyle(lang());
  }

  /**
   * Escapes a whole command line for a card, keeping it left to right in a
   * right-to-left language.
   *
   * @param {string} text Command line.
   * @returns {string} HTML.
   */
  function codeHtml(text) {
    const style = getCodeDirectionStyle(lang());
    const html = escapeHtml(text);
    return style ? `<span style="${style}">${html}</span>` : html;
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

  const CHAT_SUBTITLE_STYLE = `color:${COLOR_MUTED};font-size:0.8em;font-variant:normal;font-weight:normal;letter-spacing:0`;

  const CHAT_CONTENT_STYLE = 'padding:5px 8px;line-height:1.5';

  // The Mod's icon at the left of every card header (house style).
  const CHAT_ICON_STYLE =
    'width:18px;height:18px;vertical-align:middle;margin:-2px 6px 0 0;border:none;border-radius:3px';

  // A one-line message: a small box with its own background and text colour,
  // so it reads the same in Roll20's light and dark themes.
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

  // A small hint under a row's label.
  const ROW_HINT_STYLE = `font-size:0.8em;color:${COLOR_MUTED};line-height:1.2`;

  // Matches the section headings of the Command Deck handout.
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

  // Small print at the foot of a card.
  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:4px 0`;

  /**
   * Adds the text direction of the language in use to a box's style. It goes
   * last, because it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style) {
    const direction = dirStyle();
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Keeps chat HTML on one line. Roll20 only whispers the first line of a
   * message and posts the rest publicly, so a stray line break would leak the
   * end of a whispered card to everyone.
   *
   * @param {string} html Chat HTML.
   * @returns {string} The same HTML without line breaks.
   */
  function oneLine(html) {
    return String(html).replaceAll(/\r?\n/g, ' ');
  }

  /**
   * Returns the whisper target for a player, falling back to all GMs.
   * Double quotes are stripped so the name is safe inside /w "name".
   *
   * @param {string} [playerId] Roll20 player ID.
   * @returns {string} Whisper target text.
   */
  function playerTarget(playerId) {
    const player = playerId ? getObj('player', playerId) : null;
    if (!player) {
      return 'gm';
    }
    return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
  }

  /**
   * Returns the whisper target for a character's players: Roll20 whispers to
   * a character by name reach everyone who controls it.
   *
   * @param {string} name Character name.
   * @returns {string} Whisper target text.
   */
  function characterTarget(name) {
    const clean = toText(name).replaceAll('"', '');
    return clean ? `"${clean}"` : 'gm';
  }

  /**
   * Sends HTML to a target: '' for everyone, otherwise a whisper.
   *
   * @param {string} target Whisper target, or '' for everyone.
   * @param {string} html Chat HTML.
   * @returns {void}
   */
  function sendTo(target, html) {
    const text = oneLine(html);
    if (target) {
      sendChat(SCRIPT_NAME, `/w ${target} ${text}`, null, { noarchive: true });
    } else {
      sendChat(SCRIPT_NAME, text);
    }
  }

  /**
   * Builds a styled chat card.
   *
   * @param {string} title Header text (escaped).
   * @param {string} body Body HTML (trusted).
   * @param {string} [subtitle] Second header line (escaped).
   * @returns {string} HTML string.
   */
  function buildCard(title, body, subtitle = '') {
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    const sub = subtitle
      ? `<br><span style="${CHAT_SUBTITLE_STYLE}">${escapeHtml(subtitle)}</span>`
      : '';
    const html = [
      `<div style="${directed(CHAT_CARD_STYLE)}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}${sub}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, lang());
  }

  /**
   * Builds a one-line message: a small box with its own colours, for a line
   * that does not need a whole card.
   *
   * @param {string} html Trusted HTML.
   * @returns {string} HTML string.
   */
  function buildLine(html) {
    return keepCodeLtr(`<div style="${directed(LINE_STYLE)}">${html}</div>`, lang());
  }

  /**
   * Whispers a one-line message to a player, or to every GM when no player is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} html Trusted HTML.
   * @returns {void}
   */
  function whisperLine(playerId, html) {
    sendTo(playerTarget(playerId), buildLine(html));
  }

  /**
   * Lays out rows of a label and a button, such as settings: the buttons form
   * one straight column of one width and height (see buildButtonRows).
   *
   * @param {Array<[string, object, string?]>} rows Label text (escaped here), a button from buildButton or buildSecondaryButton, and an optional hint under the label (escaped here).
   * @param {number} [lines=0] Height in lines, to share one height with the rest of a card (worked out from the labels when 0).
   * @returns {string} HTML table, or an empty string when there are no rows.
   */
  function buildButtonColumn(rows, lines = 0) {
    return buildButtonRows(
      rows.map(([label, b, hint]) => ({
        labelHtml:
          escapeHtml(label) +
          (hint ? `<div style="${ROW_HINT_STYLE}">${escapeHtml(hint)}</div>` : ''),
        buttons: [b],
      })),
      { lines, rtl: isRtl(lang()) }
    );
  }

  /**
   * Works out the height in lines of a button column built by buildButtonColumn,
   * so a card can give its grid the same height.
   *
   * @param {Array<[string, object, string?]>} rows Rows as for buildButtonColumn.
   * @returns {number} Lines, at least 1.
   */
  function columnLines(rows) {
    return rowLines(rows.map(([, b]) => ({ buttons: [b] })));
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
   * Sends a styled card whispered to a player, or to every GM when no player is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} title Card header text.
   * @param {string|string[]} content HTML body content.
   * @returns {void}
   */
  function whisper(playerId, title, content) {
    const body = Array.isArray(content) ? content.join('') : content;
    sendTo(playerTarget(playerId), buildCard(title, body));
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
    sendTo(
      playerTarget(playerId),
      keepCodeLtr(`<div style="${directed(style)}">${escapeHtml(message)}</div>`, lang())
    );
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
    sendTo(
      playerTarget(playerId),
      keepCodeLtr(
        `<div style="${directed(style)}"><strong>${escapeHtml(message)}</strong>${hintHtml}</div>`,
        lang()
      )
    );
  }

  /**
   * Describes a primary action button, for buildButtonGrid or buildButtonColumn.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command the button runs.
   * @returns {object} Button.
   */
  function buildButton(label, command) {
    return button(label, command, { primary: true });
  }

  /**
   * Describes a secondary action button, for buildButtonGrid or buildButtonColumn.
   *
   * @param {string} label Button label.
   * @param {string} command Chat command the button runs.
   * @returns {object} Button.
   */
  function buildSecondaryButton(label, command) {
    return button(label, command);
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
   * Builds a row of a label and a value at opposite edges of the card.
   *
   * @param {string} labelHtml Label HTML (trusted).
   * @param {string} valueHtml Value HTML (trusted).
   * @returns {string} HTML string.
   */
  function buildRow(labelHtml, valueHtml) {
    // The value sits at the far edge from its label
    const valueAlign = isRtl(lang()) ? 'padding-right:6px;text-align:left' : 'text-align:right';
    return [
      '<table style="width:100%;border-collapse:collapse;margin:1px 0"><tr>',
      `<td style="color:${COLOR_MUTED};width:55%;font-size:0.9em;vertical-align:middle">${labelHtml}</td>`,
      `<td style="${valueAlign};width:45%;vertical-align:middle">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  // Debug Mode: notes in the API console for support requests. They stay in
  // English so they can be shared on the forums.

  const FIELD_LABELS = {
    source: 'Detection Path',
    messageType: 'Message Type',
    template: 'Roll Template',
    spellName: 'Spell',
    caster: 'Caster',
    status: 'Result',
    preview: 'Message Preview',
    reason: 'Reason',
    warning: 'Warning',
    characterId: 'Character ID',
    characterName: 'Character Name',
    attribute: 'Attribute',
    value: 'Value',
    error: 'Error',
    pageId: 'Page ID',
    scope: 'Scope',
    represents: 'Represents',
    tokenId: 'Token ID',
    pendingRollId: 'Pending Roll ID',
  };

  const REASON_LABELS = {
    'not-legacy-spell-rolltemplate': 'Not a legacy spell card message',
    'legacy-spell-not-concentration': 'Legacy spell card found, but concentration was not marked',
    'legacy-spell-missing-character-or-spell':
      'Legacy spell card was missing character or spell details',
    'legacy-spell-detected': 'Legacy spell card already matched',
    'not-beacon-advancedroll': 'Not a Beacon advanced roll message',
    'advancedroll-does-not-look-like-spell-card': 'Advanced roll did not look like a spell card',
    'beacon-spell-not-concentration': 'Beacon spell card found, but concentration was not marked',
    'beacon-spell-missing-spell-name': 'Beacon spell card was missing spell name',
    'beacon-spell-missing-character': 'Beacon spell card was missing caster details',
  };

  // Fields shown in Basic support mode, in order.
  const BASIC_KEYS = [
    'reason',
    'warning',
    'error',
    'spellName',
    'caster',
    'characterName',
    'attribute',
    'value',
  ];

  /**
   * Replaces every HTML tag with a space. A loop rather than a regular
   * expression, so a message full of unclosed `<` stays linear.
   *
   * @param {string} html Text or HTML.
   * @returns {string} Text without tags.
   */
  function stripTags(html) {
    let out = '';
    let from = 0;
    while (from < html.length) {
      const open = html.indexOf('<', from);
      if (open === -1) {
        return out + html.slice(from);
      }
      const close = html.indexOf('>', open + 1);
      if (close === -1) {
        return out + html.slice(from);
      }
      out += html.slice(from, open) + ' ';
      from = close + 1;
    }
    return out;
  }

  /**
   * Turns markup into short readable text.
   *
   * @param {*} value Text or HTML.
   * @param {number} [maxLength] Maximum length.
   * @returns {string} Plain text.
   */
  function plainText(value, maxLength = 240) {
    const text = decodeEntities(stripTags(String(value ?? '')))
      .replaceAll(/\s+/g, ' ')
      .trim();
    return truncate(text || '(empty)', maxLength);
  }

  /**
   * Makes a slug such as "missing-player" readable.
   *
   * @param {*} value Slug.
   * @returns {string} Words.
   */
  function humanise(value) {
    return String(value ?? '')
      .replaceAll(/[_-]+/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  /**
   * Describes one field value.
   *
   * @param {string} key Field key.
   * @param {*} value Field value.
   * @returns {string} Text.
   */
  function describe(key, value) {
    if (value === null || value === undefined || value === '') {
      return 'n/a';
    }
    if (key === 'source') {
      return { legacy: 'Legacy sheet', beacon: 'Beacon sheet' }[value] || 'No match';
    }
    if (key === 'status') {
      return value === 'detected'
        ? 'Concentration spell detected'
        : `Skipped: ${describe('reason', value)}`;
    }
    if (key === 'reason') {
      return String(value)
        .split(';')
        .map((r) => r.trim())
        .filter(Boolean)
        .map((r) => REASON_LABELS[r] || humanise(r))
        .join('; ');
    }
    if (key === 'warning') {
      return humanise(value);
    }
    if (Array.isArray(value)) {
      return truncate(value.map((v) => describe('', v)).join(', '), 200);
    }
    if (typeof value === 'object') {
      return '[details]';
    }
    return plainText(value, 200);
  }

  /**
   * Formats a spell detection note in Basic support mode.
   *
   * @param {object} data Detection details.
   * @returns {string} Text.
   */
  function formatDetection(data) {
    if (data.status !== 'detected') {
      return `Skipped: ${describe('reason', data.status)}`;
    }
    const field = (key, label) => (data[key] ? `${label}: ${describe(key, data[key])}` : '');
    return [
      'Concentration spell detected',
      field('spellName', 'Spell'),
      field('caster', 'Caster'),
      field('source', 'Path'),
    ]
      .filter(Boolean)
      .join(' | ');
  }

  /**
   * Returns the fields of a details object to write: every field in Detailed
   * mode, otherwise the preferred ones (or the first two).
   *
   * @param {object} data Details.
   * @param {boolean} detailed Detailed support mode.
   * @returns {string[]} Keys.
   */
  function fieldsToShow(data, detailed) {
    const keys = Object.keys(data);
    if (detailed) {
      return keys;
    }
    const preferred = BASIC_KEYS.filter((key) => Object.hasOwn(data, key));
    return preferred.length > 0 ? preferred : keys.slice(0, 2);
  }

  /**
   * Formats a details object for the log.
   *
   * @param {string} label Event label.
   * @param {*} data Details.
   * @param {boolean} detailed Detailed support mode.
   * @returns {string} Text.
   */
  function formatDetails(label, data, detailed) {
    if (data === undefined) {
      return '';
    }
    if (typeof data !== 'object' || data === null) {
      return plainText(data, detailed ? 240 : 140);
    }
    if (!detailed && label === 'Spell detection') {
      return formatDetection(data);
    }
    return fieldsToShow(data, detailed)
      .map((key) => `${FIELD_LABELS[key] || humanise(key)}: ${describe(key, data[key])}`)
      .join(' | ');
  }

  /**
   * Writes a debug note to the API console when Debug Mode is on.
   *
   * @param {string} label What happened.
   * @param {*} [data] Details.
   * @returns {void}
   */
  function debugLog(label, data) {
    const config = getConfig();
    if (!config.debug) {
      return;
    }
    let details = '';
    try {
      details = formatDetails(label, data, config.support_mode === 'detailed');
    } catch (err) {
      details = `(could not format details: ${err?.message || err})`;
    }
    const suffix = details ? `: ${details}` : '';
    log(`[${SCRIPT_NAME} v${SCRIPT_VERSION}] ${label}${suffix}`);
  }

  // Finds concentration spells in sheet chat output: the 5e OGL (2014) `spell`
  // roll template and D&D 2024 (Beacon) `advancedroll` spell cards.

  /**
   * @typedef {object} SpellCast
   * @property {'legacy'|'beacon'} sheetType Sheet output that matched.
   * @property {string|null} characterName Caster's name, when the card shows it.
   * @property {string|null} characterId Caster's character ID, when known.
   * @property {string} spellName Spell name.
   * @property {boolean} [weak] Matched only by the word "concentration" in the card.
   */

  /**
   * Returns the first capture group any pattern finds.
   *
   * @param {string} content Text to search.
   * @param {RegExp[]} patterns Patterns with one capture group.
   * @returns {string|null} Decoded match, or null.
   */
  function firstMatch(content, patterns) {
    for (const pattern of patterns) {
      const match = pattern.exec(content);
      if (match?.[1]) {
        return decodeEntities(match[1]) || null;
      }
    }
    return null;
  }

  /**
   * Looks for a concentration spell on the 5e OGL `spell` roll template.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{spellCast: SpellCast|null, reason: string|null}} Result.
   */
  function detectLegacySpellCast(msg) {
    if (msg?.rolltemplate !== 'spell' || !msg?.content) {
      return { spellCast: null, reason: 'not-legacy-spell-rolltemplate' };
    }
    if (!msg.content.includes('{{concentration=1}}')) {
      return { spellCast: null, reason: 'legacy-spell-not-concentration' };
    }
    const characterName = firstMatch(msg.content, [/charname=([^\n{}]*[^"\n{}])/i]);
    // "name=" also appears inside "charname=", so the field's own braces come first.
    const spellName = firstMatch(msg.content, [
      /\{\{name=([^\n{}]*[^"\n{}])/i,
      /(?<!char)name=([^\n{}]*[^"\n{}])/i,
    ]);
    if (!characterName || !spellName) {
      return { spellCast: null, reason: 'legacy-spell-missing-character-or-spell' };
    }
    return {
      spellCast: { sheetType: 'legacy', characterName, characterId: null, spellName },
      reason: null,
    };
  }

  /**
   * Looks for a concentration spell on a D&D 2024 (Beacon) spell card.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {{spellCast: SpellCast|null, reason: string|null}} Result.
   */
  function detectBeaconSpellCast(msg) {
    if (msg?.type !== 'advancedroll' || !msg?.content) {
      return { spellCast: null, reason: 'not-beacon-advancedroll' };
    }
    const content = msg.content;
    const looksLikeSpellCard = [
      /header__title/i,
      /header__subtitle/i,
      /meta__character/i,
      /data-character-name/i,
      /spell/i,
    ].some((pattern) => pattern.test(content));
    if (!looksLikeSpellCard) {
      return { spellCast: null, reason: 'advancedroll-does-not-look-like-spell-card' };
    }
    // A concentration chip or data attribute is a sure match; the bare word is
    // weak, as feat cards such as War Caster mention concentration too.
    const strong = [
      /data-chip\s*=\s*["']?concentration["']?/i,
      /data-[a-z-]*\s*=\s*["']?concentration["']?/i,
    ].some((pattern) => pattern.test(content));
    const weak = !strong && /\bconcentration\b/i.test(content);
    if (!strong && !weak) {
      return { spellCast: null, reason: 'beacon-spell-not-concentration' };
    }
    const spellName = firstMatch(content, [
      /header__title[^>]*>([^<]*)</i,
      /data-title\s*=\s*["']([^"']+)["']/i,
      /aria-label\s*=\s*["']([^"']+)["']/i,
    ]);
    const characterName = firstMatch(content, [
      /meta__character[^>]*>([^<]*)</i,
      /data-character-name\s*=\s*["']([^"']+)["']/i,
    ]);
    // Beacon messages carry the character's ID; older cards only had it in the markup.
    const characterId =
      toText(msg.characterId) ||
      toText(msg.rolledByCharacterId) ||
      firstMatch(content, [
        /data-character-id\s*=\s*["']([^"']+)["']/i,
        /data-characterid\s*=\s*["']([^"']+)["']/i,
        /characterid\s*=\s*["']([^"']+)["']/i,
      ]);
    if (!spellName) {
      return { spellCast: null, reason: 'beacon-spell-missing-spell-name' };
    }
    if (!characterName && !characterId) {
      return { spellCast: null, reason: 'beacon-spell-missing-character' };
    }
    return {
      spellCast: {
        sheetType: 'beacon',
        characterName,
        characterId: characterId || null,
        spellName,
        weak,
      },
      reason: null,
    };
  }

  /**
   * Looks for a concentration spell in any supported sheet output, writing
   * what it found to the log in Debug Mode.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {SpellCast|null} The spell cast, or null.
   */
  function detectSpellCast(msg) {
    const legacy = detectLegacySpellCast(msg);
    const beacon = legacy.spellCast
      ? { spellCast: null, reason: 'legacy-spell-detected' }
      : detectBeaconSpellCast(msg);
    const spellCast = legacy.spellCast || beacon.spellCast;

    // Skip unrelated chat so the log stays readable.
    if (spellCast || msg?.rolltemplate === 'spell' || msg?.type === 'advancedroll') {
      let source = 'none';
      if (legacy.spellCast) {
        source = 'legacy';
      } else if (beacon.spellCast) {
        source = 'beacon';
      }
      debugLog('Spell detection', {
        source,
        messageType: msg?.type || null,
        template: msg?.rolltemplate || null,
        spellName: spellCast?.spellName || null,
        caster: spellCast?.characterName || spellCast?.characterId || null,
        status: spellCast ? 'detected' : [legacy.reason, beacon.reason].filter(Boolean).join('; '),
        preview: plainText(msg?.content, 160),
      });
    }
    return spellCast;
  }

  /**
   * Finds the character who cast a spell: by ID first, then by exact name.
   *
   * @param {SpellCast} spellCast Spell cast.
   * @returns {{character: object|null, warning: string|null}} Character, and a note when unsure.
   */
  function resolveCaster(spellCast) {
    let warning = null;
    let character = null;
    if (spellCast.characterId) {
      character = getObj('character', spellCast.characterId) || null;
      if (!character) {
        warning = `character-id-not-found: ${truncate(spellCast.characterId, 80)}`;
      }
    }
    if (!character && spellCast.characterName) {
      const matches = findObjs({ _type: 'character', name: spellCast.characterName });
      if (matches.length > 1) {
        warning = `duplicate-character-name: ${truncate(spellCast.characterName, 80)}`;
      }
      character = matches[0] || null;
    }
    return { character, warning };
  }

  // Journal handouts: the Help handout and the Command Deck. Both are GM-only.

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
    code: 'font-family:monospace;color:#ffd58a;white-space:nowrap;',
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    // Language buttons: both have the same border, so they are the same height.
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};border:1px solid ${COLOR_BUTTON_BG};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;`,
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

  /**
   * Builds a table.
   *
   * @param {string} lang Locale code, for the side the headings sit on.
   * @param {string[]} headings Column headings (escaped).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @returns {string} HTML string.
   */
  function table(lang, headings, rows) {
    const thStyle = isRtl(lang)
      ? STYLE.th.replace('text-align:left', 'text-align:right')
      : STYLE.th;
    const head = headings.map((h) => `<th style="${thStyle}">${escapeHtml(h)}</th>`).join('');
    const body = rows
      .map(
        (cells) => '<tr>' + cells.map((c) => `<td style="${STYLE.td}">${c}</td>`).join('') + '</tr>'
      )
      .join('');
    return `<table style="${STYLE.table}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  /**
   * Builds a list from a translated array.
   *
   * @param {*} items Translated value (array of strings expected).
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
    return `<a href="${escapeAttr(url)}" style="${STYLE.link}">${escapeHtml(label)}</a>`;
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
   * Builds a flag image for a locale. An image is used because Roll20 on Windows
   * shows emoji flags as letter pairs.
   *
   * @param {object} locale Locale metadata.
   * @returns {string} Trusted locale flag HTML.
   */
  function buildLocaleFlag(locale) {
    const label = escapeHtml(locale.flagLabel || locale.name);
    const url = flagAssetUrl(locale.flag);
    if (!url) {
      return '';
    }
    return `<img src="${escapeAttr(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  // The language buttons share one width (zh-TW with its flag fits), so they
  // form a straight column in the Languages table.
  const LOCALE_BUTTON_LAYOUT =
    'display:block;width:6em;box-sizing:border-box;text-align:center;margin:0;white-space:nowrap;';

  // The Command Deck's groups are grids of this many equal columns.
  const DECK_COLUMNS = 3;

  /**
   * Builds the first cell of a Languages table row: the flag and code as a
   * button that switches the Mod to that language. The language in use is a
   * primary button; the others are secondary ones.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale code in use, which the handout is written in.
   * @param {string} command The command word, without "!".
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current, command) {
    const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
    // The flag's gap is on its right, so it stays left of the code.
    const direction = isRtl(current) ? 'direction:ltr;' : '';
    const href = `!${command} config language|${locale.code}`;
    return `<a href="${escapeAttr(href)}" style="${style}${LOCALE_BUTTON_LAYOUT}${direction}">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Builds a handout's header: the title and a line of small print under it
   * (both escaped). The Mod's icon is the handout's journal avatar, which Roll20
   * shows above the notes and in the Journal list, so the header does not
   * repeat it.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds the Help handout HTML.
   *
   * @param {string} locale Locale code.
   * @param {string} command The command word, without "!".
   * @returns {string} HTML string.
   */
  function buildHelpHtml(locale, command) {
    const lang = getLocale(locale);
    const prefix = `!${command}`;
    const h = (key, vars) => escapeHtml(t(`handout.${key}`, lang, vars));
    const raw = (key) => tRaw(`handout.${key}`, lang);
    const code = (text) =>
      `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(text)}</span>`;
    const section = (key, body) => `<h2 style="${STYLE.h2}">${h(key + '.heading')}</h2>${body}`;

    const commands = HELP_COMMANDS.map(([text, key]) => [
      code(`${prefix} ${text}`.trim()),
      escapeHtml(t(`help.${key}`, lang)),
    ]);
    const settings = Object.keys(DEFAULT_CONFIG).map((key) => [
      code(key),
      escapeHtml(t(`settings.${key}.label`, lang)),
      escapeHtml(t(`settings.${key}.desc`, lang)),
    ]);
    const locales = LOCALE_DEFINITIONS.map((locale) => [
      buildLocaleButton(locale, lang, command),
      escapeHtml(locale.name),
      escapeHtml(locale.nativeName || locale.name),
    ]);
    const { original, maintainer } = AUTHOR_LINKS;

    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', `<p style="${STYLE.p}">${h('overview.body')}</p>`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('concentrating', list(raw('concentrating.points')))}
    ${section('saves', list(raw('saves.points')))}
    ${section('automatic', list(raw('automatic.points')))}
    ${section('players', list(raw('players.points')))}
    ${section('commands', `<p style="${STYLE.p}">${h('commands.intro')}</p>${table(lang, [t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `<p style="${STYLE.p}">${h('settings.intro')}</p>${table(lang, [t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings)}`)}
    ${section('upgrading', list(raw('upgrading.points')))}
    ${section('troubleshooting', list(raw('troubleshooting.points')))}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table(lang, [t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales)}`)}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.original')} ${link(original.profile, original.name)} • ${link(original.patreon, 'Patreon')}</p>
       <p style="${STYLE.p}">${h('credits.maintainer')} ${link(maintainer.profile, maintainer.name)} • ${link(maintainer.github, 'GitHub')}</p>
       <p style="${STYLE.p}">${h('credits.support')}</p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer', { deck: HANDOUT_DECK_NAME })}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Builds the Command Deck handout HTML.
   *
   * @param {string} locale Locale code.
   * @param {string} command The command word, without "!".
   * @returns {string} HTML string.
   */
  function buildDeckHtml(locale, command) {
    const lang = getLocale(locale);
    const tr = (key, vars) => t(key, lang, vars);
    const q = (key) => `?{${tr(key).replaceAll(/[|}]/g, '')}}`;
    const btn = (key, args, dark = false) =>
      button(tr('buttons.' + key), ('!' + command + ' ' + args).trim(), { primary: !dark });
    const groups = [
      [
        'deck.selected',
        'deck.selectedDesc',
        [btn('concentrate', q('prompts.spell')), btn('toggle', ''), btn('end', 'end', true)],
      ],
      [
        'deck.table',
        'deck.tableDesc',
        [btn('status', 'status'), btn('advantageMenu', 'advantage-menu')],
      ],
      [
        'deck.tools',
        'deck.toolsDesc',
        [btn('menu', 'menu', true), btn('help', 'help', true), btn('journal', 'journal', true)],
      ],
    ];
    // Every group is a grid of three equal columns, and every button has the
    // height of the longest label, so the buttons line up down the handout.
    const lines = buttonLines(
      groups.flatMap(([, , buttons]) => buttons),
      HANDOUT_BODY_PX / DECK_COLUMNS
    );
    const group = ([titleKey, descKey, buttons]) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(titleKey))}</div><div style="${STYLE.desc}">${escapeHtml(tr(descKey))}</div>${buildButtonGrid(buttons, DECK_COLUMNS, HANDOUT_BODY_PX, lines)}`;

    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${tr('deck.subtitle')} • v${SCRIPT_VERSION}`)}
    ${groups.map(group).join('')}
    <div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: HANDOUT_HELP_NAME }))}</div>
  </div>`;
  }

  /**
   * Creates or updates a GM-only handout, removing duplicates with the same name.
   *
   * @param {string} name Handout name.
   * @param {string} html Handout notes HTML.
   * @returns {void}
   */
  function upsertHandout(name, html) {
    const existing = findObjs({ _type: 'handout', name });
    const [primary, ...duplicates] = existing;
    const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
    if (!handout) {
      return;
    }
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
    for (const dup of duplicates) {
      dup.remove();
    }
  }

  /**
   * Creates or refreshes the Help and Command Deck handouts in the current
   * language.
   *
   * @returns {void}
   */
  function installHandouts() {
    const { language, command } = getConfig();
    upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(language, command));
    upsertHandout(HANDOUT_DECK_NAME, buildDeckHtml(language, command));
  }

  // Who is concentrating on what: starting, switching and ending concentration,
  // keeping the marker on the map in step, and telling the table.

  /**
   * Returns the character a token represents.
   *
   * @param {object} token Roll20 graphic.
   * @returns {object|null} Character, or null.
   */
  function characterOf(token) {
    const id = toText(token?.get('represents'));
    return id ? getObj('character', id) || null : null;
  }

  /**
   * Returns true when a token's hit point bar is linked to its character, so
   * every token of that character shares one hit point total.
   *
   * @param {object} token Roll20 graphic.
   * @returns {boolean} True when linked.
   */
  function isLinked(token) {
    return Boolean(toText(token.get(`bar${getConfig().bar}_link`)));
  }

  /**
   * Returns the key concentration is stored under. Tokens of one character with
   * a linked hit point bar (player characters, named NPCs) share it; other
   * tokens (a pack of goblins from one sheet) each concentrate on their own.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string} Character or token ID.
   */
  function keyOf(token) {
    const characterId = toText(token.get('represents'));
    return characterId && isLinked(token) ? characterId : token.id;
  }

  /**
   * Returns the tokens that show concentration for a key.
   *
   * @param {string} key Character or token ID.
   * @returns {object[]} Tokens.
   */
  function tokensFor(key) {
    const token = getObj('graphic', key);
    if (token) {
      return [token];
    }
    return findObjs({ _type: 'graphic', represents: key }).filter((t) => isToken(t) && isLinked(t));
  }

  /**
   * Returns the name shown in chat for a key.
   *
   * @param {string} key Character or token ID.
   * @param {object} [token] A token for the key, when known.
   * @returns {string} Name.
   */
  function nameFor(key, token) {
    const character = getObj('character', key);
    return (
      toText(character?.get('name')) ||
      tokenName(token || tokensFor(key)[0]) ||
      getRecord(key)?.name ||
      tr('values.unnamed')
    );
  }

  /**
   * Works out who sees messages about a key, following Send Reminder To.
   * Whispers to a character also go to the GM, who may not control it.
   *
   * @param {string} key Character or token ID.
   * @param {object} [token] A token for the key.
   * @returns {string[]} Whisper targets ('' for everyone).
   */
  function audienceFor(key, token) {
    const mode = getConfig().send_reminder_to;
    if (mode === 'everyone') {
      return [''];
    }
    if (mode === 'character') {
      const character = getObj('character', key) || characterOf(token || tokensFor(key)[0]);
      return character ? [characterTarget(character.get('name')), 'gm'] : ['gm'];
    }
    return ['gm'];
  }

  /**
   * Sends a card to everyone who should see messages about a key.
   *
   * @param {string} key Character or token ID.
   * @param {object|undefined} token A token for the key.
   * @param {string} title Card title.
   * @param {string} body Card body HTML.
   * @param {string} [subtitle] Second header line.
   * @returns {void}
   */
  function sendAbout(key, token, title, body, subtitle = '') {
    const card = buildCard(title, body, subtitle);
    for (const target of audienceFor(key, token)) {
      sendTo(target, card);
    }
  }

  /**
   * Announces a change in concentration.
   *
   * @param {string} key Character or token ID.
   * @param {object|undefined} token A token for the key.
   * @param {string} notice Key under `notices.` (with a `NoSpell` variant).
   * @param {object} vars Values: name, spell, old.
   * @returns {void}
   */
  function announce(key, token, notice, vars) {
    const variant = vars.spell ? notice : `${notice}NoSpell`;
    sendAbout(
      key,
      token,
      tr('titles.concentration'),
      `<div>${rich('notices.' + variant, vars)}</div>`
    );
  }

  /**
   * Puts the marker on (or takes it off) every token for a key.
   *
   * @param {string} key Character or token ID.
   * @param {boolean} on Add when true.
   * @returns {void}
   */
  function markAll(key, on) {
    const marker = getConfig().statusmarker;
    for (const token of tokensFor(key)) {
      setMarker(token, marker, on);
    }
  }

  /**
   * Returns true when a key is concentrating.
   *
   * @param {string} key Character or token ID.
   * @returns {boolean} True when concentrating.
   */
  function isConcentrating(key) {
    return Boolean(getRecord(key));
  }

  /**
   * Returns what a token is concentrating on.
   *
   * @param {object} token Roll20 graphic.
   * @returns {{spell: string, name: string, since: number}|null} Record, or null.
   */
  function getRecordFor(token) {
    return getRecord(keyOf(token));
  }

  /**
   * Starts concentration, or switches it to a new spell.
   *
   * @param {object} token A token for the caster.
   * @param {string} spell Spell name (may be empty).
   * @param {object} [options] Options.
   * @param {boolean} [options.announce=true] Tell the table.
   * @returns {void}
   */
  function startConcentration(token, spell, { announce: tell = true } = {}) {
    const key = keyOf(token);
    const previous = getRecord(key);
    const name = nameFor(key, token);
    // The same spell again (a repeated sheet card, such as Moonbeam's damage each
    // round) changes nothing.
    const wanted = toText(spell).toLowerCase();
    if (wanted !== '' && wanted === previous?.spell.toLowerCase()) {
      markAll(key, true);
      return;
    }
    setRecord(key, spell, name);
    markAll(key, true);
    const record = getRecord(key);
    if (!tell) {
      return;
    }
    if (
      previous?.spell &&
      record.spell &&
      previous.spell.toLowerCase() !== record.spell.toLowerCase()
    ) {
      announce(key, token, 'switched', { name, spell: record.spell, old: previous.spell });
    } else {
      announce(key, token, 'started', { name, spell: record.spell });
    }
  }

  /**
   * Ends concentration.
   *
   * @param {string} key Character or token ID.
   * @param {'ended'|'lost'|'zeroHp'} reason Why it ended.
   * @param {object} [options] Options.
   * @param {boolean} [options.announce=true] Tell the table.
   * @param {object} [options.token] A token for the key.
   * @returns {boolean} True when the key was concentrating.
   */
  function endConcentration(key, reason, { announce: tell = true, token } = {}) {
    const name = nameFor(key, token);
    const record = clearRecord(key);
    markAll(key, false);
    if (!record) {
      return false;
    }
    debugLog('Concentration ended', {
      scope: reason,
      characterName: name,
      spellName: record.spell,
    });
    if (tell) {
      announce(key, token, reason, { name, spell: record.spell });
    }
    return true;
  }

  /**
   * `!concentration [spell]` on a token: starts concentration, switches to a
   * different spell, or ends it.
   *
   * @param {object} token Roll20 graphic.
   * @param {string} spell Spell typed after the command (may be empty).
   * @returns {void}
   */
  function toggleConcentration(token, spell) {
    const key = keyOf(token);
    const record = getRecord(key);
    if (!record) {
      startConcentration(token, spell);
      return;
    }
    if (spell && spell.toLowerCase() !== record.spell.toLowerCase()) {
      startConcentration(token, spell);
      return;
    }
    endConcentration(key, 'ended', { token });
  }

  /**
   * Returns true when a player may change a token's concentration: the GM,
   * other Mods, or someone who controls the token or its character.
   *
   * @param {object} token Roll20 graphic.
   * @param {string} playerId Player ID.
   * @returns {boolean} True when allowed.
   */
  function canControl(token, playerId) {
    if (playerId === 'API' || playerIsGM(playerId)) {
      return true;
    }
    const controllers = new Set([
      ...splitControllers(token.get('controlledby')),
      ...splitControllers(characterOf(token)?.get('controlledby')),
    ]);
    return controllers.has(playerId) || controllers.has('all');
  }

  /**
   * Follows the marker being put on or taken off a token by hand.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} prev Previous attributes.
   * @returns {void}
   */
  function handleMarkerChange(token, prev) {
    const marker = getConfig().statusmarker;
    const had = hasMarker({ get: (k) => prev?.[k] }, marker);
    const has = hasMarker(token, marker);
    if (had === has) {
      return;
    }
    const key = keyOf(token);
    if (has && !isConcentrating(key)) {
      startConcentration(token, '');
    } else if (!has && isConcentrating(key)) {
      endConcentration(key, 'ended', { token });
    }
  }

  /**
   * Ends concentration when its last token is deleted: a token that
   * concentrated on its own, or the last linked token of a character.
   *
   * @param {object} token Roll20 graphic (already removed).
   * @returns {void}
   */
  function handleTokenDestroyed(token) {
    if (getRecord(token.id)) {
      endConcentration(token.id, 'ended', { token });
      return;
    }
    const characterId = toText(token.get('represents'));
    if (characterId && getRecord(characterId)) {
      const remaining = tokensFor(characterId).filter((t) => t.id !== token.id);
      if (remaining.length === 0) {
        endConcentration(characterId, 'ended', { token });
      }
    }
  }

  /**
   * Keeps one token in step with the records: a new linked token of a
   * concentrating character gets the marker, and a marked token with no record
   * (pasted, or moved between keys by a bar link change) gets one, keeping the
   * spell stored under its other key. Nothing is announced.
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function syncToken(token) {
    if (!isToken(token)) {
      return;
    }
    const marker = getConfig().statusmarker;
    const key = keyOf(token);
    if (getRecord(key)) {
      setMarker(token, marker, true);
      if (key !== token.id) {
        clearRecord(token.id);
      }
      return;
    }
    if (!hasMarker(token, marker)) {
      return;
    }
    const characterId = toText(token.get('represents'));
    const own = getRecord(token.id);
    const old = own || getRecord(characterId);
    setRecord(key, old?.spell || '', nameFor(key, token));
    if (own && key !== token.id) {
      clearRecord(token.id);
    }
  }

  /**
   * Marks the caster of an automatically detected concentration spell.
   *
   * @param {object} msg Roll20 chat message.
   * @param {import('./detect.js').SpellCast} spellCast The spell cast.
   * @returns {void}
   */
  function handleSpellCast(msg, spellCast) {
    const { character, warning } = resolveCaster(spellCast);
    if (warning) {
      debugLog('Character resolution warning', {
        warning,
        characterName: spellCast.characterName,
        characterId: spellCast.characterId,
      });
    }
    if (!character) {
      debugLog('Spell cast aborted', {
        reason: 'unresolved-character',
        characterName: spellCast.characterName,
        spellName: spellCast.spellName,
      });
      return;
    }
    const all = findObjs({ _type: 'graphic', represents: character.id }).filter(isToken);
    const pageId = toText(getObj('player', msg.playerid)?.get('_lastpage'));
    const onPage = all.filter((t) => t.get('_pageid') === pageId);
    const tokens = onPage.length > 0 ? onPage : all;
    if (tokens.length === 0) {
      debugLog('No represented tokens found for spell cast', {
        characterName: character.get('name'),
        spellName: spellCast.spellName,
        pageId,
      });
      return;
    }
    // Anyone can post a spell card naming any character, so only the GM, other
    // Mods and the character's own players count.
    const allowed = tokens.filter((token) => canControl(token, msg.playerid));
    if (allowed.length === 0) {
      debugLog('Spell cast aborted', {
        reason: 'sender-does-not-control-caster',
        characterName: character.get('name'),
        spellName: spellCast.spellName,
      });
      return;
    }
    const done = new Set();
    for (const token of allowed) {
      const key = keyOf(token);
      if (done.has(key)) {
        continue;
      }
      done.add(key);
      // A card matched only by the word "concentration" (a feat such as War
      // Caster mentions it) may start concentration but never replaces a spell.
      if (spellCast.weak && getRecord(key)?.spell) {
        debugLog('Spell cast ignored', {
          reason: 'weak-match-while-concentrating',
          characterName: character.get('name'),
          spellName: spellCast.spellName,
        });
        continue;
      }
      startConcentration(token, spellCast.spellName);
    }
  }

  /**
   * Returns the key a token's concentration is stored under now, whichever of
   * its token or character keys that is.
   *
   * @param {object} token Roll20 graphic.
   * @returns {string} Token ID, character ID, or '' when there is no record.
   */
  function storedKeyOf(token) {
    if (getRecord(token.id)) {
      return token.id;
    }
    const characterId = toText(token.get('represents'));
    return getRecord(characterId) ? characterId : '';
  }

  /**
   * Brings the records in line with the map after a restart: tokens that carry
   * the marker are concentrating, and records with no marked token are dropped.
   *
   * After a setting change (`keepUnmatched`), only records whose concentration
   * moved to another key are dropped, so nothing ends without a message.
   *
   * @param {object} [options] Options.
   * @param {boolean} [options.keepUnmatched=false] Keep records with no marked token.
   * @returns {{added: number, dropped: number}} Changes made.
   */
  function reconcile({ keepUnmatched = false } = {}) {
    const marker = getConfig().statusmarker;
    const records = getRecords();
    const marked = findObjs({ _type: 'graphic' }).filter((t) => isToken(t) && hasMarker(t, marker));
    const seen = new Set();
    const moved = new Set();
    let added = 0;
    for (const token of marked) {
      const key = keyOf(token);
      seen.add(key);
      if (getRecord(key)) {
        continue;
      }
      // A changed HP Bar can move a token between character and token keys;
      // keep the spell it was stored with.
      const oldKey = storedKeyOf(token);
      setRecord(key, getRecord(oldKey)?.spell || '', nameFor(key, token));
      if (oldKey) {
        moved.add(oldKey);
      } else {
        added += 1;
      }
    }
    const unmatched = Object.keys(records).filter(
      (key) => !seen.has(key) && (!keepUnmatched || moved.has(key))
    );
    for (const key of unmatched) {
      delete records[key];
    }
    return { added, dropped: unmatched.length };
  }

  /**
   * Lists who is concentrating, for the status card and the API.
   *
   * @returns {{key: string, name: string, spell: string, since: number}[]} Entries by name.
   */
  function listConcentrating() {
    return Object.entries(getRecords())
      .map(([key, record]) => ({ key, ...record, name: nameFor(key) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // Concentration saves: noticing damage, working out the DC, rolling the save
  // (or offering Roll and Advantage buttons) and ending concentration on a failure.

  // When each key last took damage, so one hit on linked tokens is checked once.
  const lastHit = new Map();

  /**
   * Works out the DC of a concentration save.
   *
   * @param {number} damage Damage taken.
   * @returns {number} DC 10 or half the damage (rounded down), up to DC 30.
   */
  function saveDc(damage) {
    return clamp(Math.floor(damage / 2), MIN_SAVE_DC, MAX_SAVE_DC);
  }

  /**
   * Formats a modifier with its sign.
   *
   * @param {number} mod Modifier.
   * @returns {string} "+3" or "-1".
   */
  function signed(mod) {
    return mod < 0 ? String(mod) : `+${mod}`;
  }

  /**
   * Reads a character's concentration save modifier from the Bonus Attribute.
   * D&D 2024 (Beacon) sheets are read with getSheetItem, other sheets with
   * getAttrByName. A missing or non-numeric value counts as 0.
   *
   * @param {string} characterId Character ID.
   * @returns {Promise<number>} Modifier.
   */
  async function getSaveModifier(characterId) {
    const attribute = getConfig().bonus_attribute;
    if (!characterId) {
      debugLog('Missing character for save modifier', { attribute });
      return 0;
    }
    let raw = null;
    if (typeof getSheetItem === 'function') {
      try {
        raw = await getSheetItem(characterId, attribute);
      } catch (err) {
        debugLog('getSheetItem failed', {
          characterId,
          attribute,
          error: err?.message || String(err),
        });
      }
    }
    if ((raw === null || raw === undefined || raw === '') && typeof getAttrByName === 'function') {
      try {
        raw = getAttrByName(characterId, attribute, 'current');
      } catch (err) {
        debugLog('getAttrByName failed', {
          characterId,
          attribute,
          error: err?.message || String(err),
        });
      }
    }
    const value = parseNumber(raw);
    if (value === null) {
      debugLog('Missing or non-numeric concentration modifier', {
        characterId,
        attribute,
        value: raw,
      });
      return 0;
    }
    return Math.trunc(value);
  }

  /**
   * Rolls two d20s with Roll20's dice roller.
   *
   * @returns {Promise<number[]>} The two results.
   */
  function rollTwoD20() {
    return new Promise((resolve) => {
      sendChat('', '[[1d20]] [[1d20]]', (results) => {
        const rolls = results?.[0]?.inlinerolls || [];
        const value = (i) => {
          const total = Number(rolls[i]?.results?.total);
          return Number.isFinite(total) ? total : randomInteger(20);
        };
        resolve([value(0), value(1)]);
      });
    });
  }

  /**
   * Builds the Concentration Save card body.
   *
   * @param {object} save Save details.
   * @returns {string} HTML.
   */
  function buildSaveBody(save) {
    const { dc, mod, dice, advantage, total, success, spell, name } = save;
    const colour = success ? COLOR_SUCCESS : COLOR_FAILURE;
    const rollText = advantage
      ? tr('save.advantageRoll', { first: dice[0], second: dice[1] })
      : String(dice[0]);
    const vars = { name, spell };
    const outcome = success ? 'kept' : 'lost';
    const noticeKey = 'notices.' + (spell ? outcome : outcome + 'NoSpell');
    return [
      buildRow(escapeHtml(tr('save.dc')), `<strong>${dc}</strong>`),
      buildRow(escapeHtml(tr('save.modifier')), escapeHtml(signed(mod))),
      buildRow(escapeHtml(tr('save.roll')), escapeHtml(rollText)),
      `<div style="text-align:center;margin:6px 0 2px 0"><span style="display:inline-block;min-width:2.2em;padding:2px 8px;border:2px solid ${colour};border-radius:4px;font-size:1.6em;font-weight:bold">${total}</span></div>`,
      `<div style="text-align:center;font-weight:bold;color:${colour};font-size:1.1em">${escapeHtml(tr(success ? 'save.success' : 'save.failure'))}</div>`,
      `<div style="border-top:1px solid ${COLOR_BORDER};margin-top:4px;padding-top:3px">${rich(noticeKey, vars)}</div>`,
    ].join('');
  }

  /**
   * Rolls a concentration save and reports it. A failed save ends concentration.
   *
   * @param {object} details Save details.
   * @param {string} details.key Character or token ID.
   * @param {string} [details.tokenId] Token that took the damage.
   * @param {number} details.dc DC.
   * @param {number} details.mod Modifier.
   * @param {string} details.name Name shown on the card.
   * @param {boolean} details.advantage Roll with advantage.
   * @returns {Promise<void>}
   */
  async function rollSave({ key, tokenId, dc, mod, name, advantage }) {
    const dice = await rollTwoD20();
    const natural = advantage ? Math.max(dice[0], dice[1]) : dice[0];
    const total = natural + mod;
    const success = total >= dc;
    const token = tokenId ? getObj('graphic', tokenId) : undefined;
    const spell = getRecord(key)?.spell || '';
    sendAbout(
      key,
      token,
      tr('titles.save'),
      buildSaveBody({ dc, mod, dice, advantage, total, success, spell, name }),
      name
    );
    if (!success) {
      endConcentration(key, 'lost', { announce: false, token });
    }
  }

  /**
   * Sends the "make a concentration save" reminder, with Roll and Advantage
   * buttons when Roll Button is on.
   *
   * @param {object} details Save details (see rollSave).
   * @param {object} token Token that took the damage.
   * @returns {void}
   */
  function sendReminder(details, token) {
    const { dc, name, key } = details;
    const lines = [
      `<div>${rich('notices.checkNeeded', { name, dc: tr('save.dcValue', { dc }) })}</div>`,
    ];
    if (getConfig().show_roll_button) {
      const id = addPendingRoll({ ...details, advantage: false });
      const command = `!${getConfig().command}`;
      const roll = buildButton(tr('buttons.roll'), command + ' roll ' + id);
      const advantage = buildSecondaryButton(tr('buttons.advantage'), command + ' advantage ' + id);
      lines.push(buildButtonGrid([roll, advantage]));
    }
    sendAbout(key, token, tr('titles.check'), lines.join(''), name);
  }

  /**
   * Handles a change to a token's hit point bar: damage to a concentrating
   * token calls for a save, and 0 hit points ends concentration.
   *
   * @param {object} token Roll20 graphic.
   * @param {object} prev Previous attributes.
   * @param {string|number} [current] New hit points, when the bar may not show them yet.
   * @returns {Promise<void>}
   */
  async function handleDamage(token, prev, current) {
    const bar = `bar${getConfig().bar}_value`;
    const before = parseNumber(prev?.[bar]);
    const after = parseNumber(current ?? token.get(bar));
    if (before === null || after === null || after >= before) {
      return;
    }
    const key = keyOf(token);
    if (!isConcentrating(key)) {
      return;
    }
    const config = getConfig();
    if (config.end_at_zero && after <= 0) {
      endConcentration(key, 'zeroHp', { token });
      return;
    }
    // A linked bar changes every token of the character, each with the same
    // before and after; only the first of those echoes is a hit.
    const now = Date.now();
    const hit = `${before}>${after}`;
    const last = lastHit.get(key);
    if (last?.hit === hit && now - last.at < DAMAGE_DEBOUNCE_MS) {
      return;
    }
    lastHit.set(key, { hit, at: now });
    const characterId = toText(characterOf(token)?.id);
    const details = {
      key,
      tokenId: token.id,
      dc: saveDc(before - after),
      mod: await getSaveModifier(characterId),
      name: tokenName(token) || tr('values.unnamed'),
    };
    if (config.auto_roll_save) {
      await rollSave({ ...details, advantage: hasAdvantage(characterId) });
    } else {
      sendReminder(details, token);
    }
  }

  /**
   * Rolls a save from a Roll or Advantage button.
   *
   * @param {string} id Pending save ID.
   * @param {boolean} advantage Roll with advantage.
   * @param {string} playerId Who clicked.
   * @returns {Promise<'rolled'|'expired'|'denied'>} What happened.
   */
  async function rollPending(id, advantage, playerId) {
    const pending = getPendingRoll(id);
    if (!pending) {
      return 'expired';
    }
    // Someone else's click leaves the button working for the right player; with
    // the token gone, only the GM (or another Mod) may roll.
    const token = pending.tokenId ? getObj('graphic', pending.tokenId) : null;
    const gm = playerId === 'API' || playerIsGM(playerId);
    if (token ? !canControl(token, playerId) : !gm) {
      return 'denied';
    }
    takePendingRoll(id);
    // Concentration that has ended since the reminder needs no save.
    if (!isConcentrating(pending.key)) {
      return 'expired';
    }
    await rollSave({ ...pending, advantage });
    return 'rolled';
  }

  // Chat commands: `!concentration [spell]`, the settings menu and GM tools.

  // Subcommands players may use on tokens they control. Everything else is GM only.
  const PLAYER_COMMANDS = new Set(['', 'end', 'roll', 'advantage', 'help']);

  // Words that are subcommands rather than spell names.
  const SUBCOMMANDS = new Set([
    'menu',
    'config',
    'reset',
    'end',
    'status',
    'help',
    'journal',
    'advantage-menu',
    'toggle-advantage',
    'roll',
    'advantage',
  ]);

  // Settings in the order the menu shows them.
  const SETTING_ROWS = [
    'statusmarker',
    'bar',
    'send_reminder_to',
    'auto_add_concentration_marker',
    'auto_roll_save',
    'show_roll_button',
    'end_at_zero',
    'bonus_attribute',
    'command',
    'language',
    'debug',
    'support_mode',
    'showReadyMessage',
  ];

  /**
   * Builds a command line from the configured command and arguments.
   *
   * @param {string} args Arguments.
   * @returns {string} Command.
   */
  function cmd$1(args) {
    return `!${getConfig().command} ${args}`.trim();
  }

  /**
   * Whispers a translated error with its hint.
   *
   * @param {string} playerId Player ID.
   * @param {string} key Key under `errors.` (the hint lives under `hints.`).
   * @param {object} [vars] Interpolation variables.
   * @returns {void}
   */
  function fail(playerId, key, vars) {
    const hint = tr(`hints.${key}`, vars);
    whisperError(playerId, tr(`errors.${key}`, vars), hint === `hints.${key}` ? '' : hint);
  }

  /**
   * Formats a setting value for display.
   *
   * @param {string} key Setting key.
   * @param {*} value Setting value.
   * @returns {string} Display text.
   */
  function formatValue(key, value) {
    if (TOGGLE_KEYS.includes(key)) {
      return tr(value ? 'values.on' : 'values.off');
    }
    switch (key) {
      case 'language':
        return LOCALE_LABELS[value] || value;
      case 'bar':
        return tr('values.bar', { bar: value });
      case 'command':
        return `!${value}`;
      case 'send_reminder_to':
        return tr(`values.sendTo.${value}`);
      case 'support_mode':
        return tr(`values.supportMode.${value}`);
      default:
        return String(value);
    }
  }

  /**
   * Builds a Roll20 query. Options are [label, value] pairs.
   *
   * @param {string} label Prompt label.
   * @param {Array<[string, string]>|null} options Choices, or null for free text.
   * @param {*} [current] Current value, offered as the default for free text.
   * @returns {string} Query text.
   */
  function query(label, options, current) {
    const safe = (text) => String(text).replaceAll(/[|},]/g, '');
    if (options) {
      const choices = options.map(([l, v]) => safe(l) + ',' + safe(v)).join('|');
      return `?{${safe(label)}|${choices}}`;
    }
    const shown = current === null || current === undefined ? '' : safe(current);
    return `?{${safe(label)}|${shown}}`;
  }

  /**
   * Returns the marker tags offered in the menu: the game's custom token
   * markers, then Roll20's built-in markers.
   *
   * @returns {string[]} Marker tags.
   */
  function markerChoices() {
    let custom = [];
    try {
      const parsed = JSON.parse(Campaign().get('_token_markers') || '[]');
      custom = Array.isArray(parsed) ? parsed.map((m) => toText(m?.tag)).filter(Boolean) : [];
    } catch {
      custom = [];
    }
    return [...new Set([...custom, ...DEFAULT_MARKERS])];
  }

  /**
   * Returns the button command that changes a setting.
   *
   * @param {string} key Setting key.
   * @returns {string} Command.
   */
  function settingCommand(key) {
    const config = getConfig();
    const label = tr(`settings.${key}.label`);
    if (TOGGLE_KEYS.includes(key)) {
      return cmd$1(`config ${key}|${!config[key]}`);
    }
    const options = {
      statusmarker: markerChoices().map((m) => [m, m]),
      bar: [1, 2, 3].map((b) => [tr('values.bar', { bar: b }), String(b)]),
      send_reminder_to: SEND_TO_OPTIONS.map((o) => [tr(`values.sendTo.${o}`), o]),
      support_mode: SUPPORT_MODE_OPTIONS.map((o) => [tr(`values.supportMode.${o}`), o]),
      language: SUPPORTED_LOCALES.map((l) => [LOCALE_LABELS[l] || l, l]),
    }[key];
    return cmd$1(`config ${key}|${query(label, options || null, config[key])}`);
  }

  /**
   * Shows the settings menu to the GM.
   *
   * @param {string|null} playerId Player ID.
   * @param {string} [noteHtml] A line shown above the settings, such as a confirmation.
   * @returns {void}
   */
  function showMenu(playerId, noteHtml = '') {
    const config = getConfig();
    const lines = [];
    if (noteHtml) {
      lines.push(`<div style="margin-bottom:4px">${noteHtml}</div>`, buildDivider());
    }
    const count = Object.keys(getRecords()).length;
    lines.push(
      `<div style="font-size:0.9em">${escapeHtml(tr('menu.concentratingCount', { count }))}</div>`,
      buildSectionLabel(tr('menu.settings'))
    );
    const rows = SETTING_ROWS.filter(
      (key) => !(key === 'show_roll_button' && config.auto_roll_save)
    ).map((key) => {
      const hint = tr(`settings.${key}.hint`);
      return [
        tr(`settings.${key}.label`),
        buildSecondaryButton(formatValue(key, config[key]), settingCommand(key)),
        hint === `settings.${key}.hint` ? '' : hint,
      ];
    });
    const tools = [
      buildButton(tr('buttons.status'), cmd$1('status')),
      buildButton(tr('buttons.advantageMenu'), cmd$1('advantage-menu')),
      buildSecondaryButton(tr('buttons.help'), cmd$1('help')),
      buildSecondaryButton(tr('buttons.reset'), cmd$1('reset')),
    ];
    // One height for every button on the card, settings and tools alike.
    const height = Math.max(columnLines(rows), buttonLines(tools, CHAT_BODY_PX / 2));
    lines.push(
      buildButtonColumn(rows, height),
      buildDivider(),
      buildButtonGrid(tools, 2, CHAT_BODY_PX, height),
      `<div style="font-size:0.8em;margin-top:4px">${escapeHtml(tr('menu.footer', { command: cmd$1(''), deck: HANDOUT_DECK_NAME }))}</div>`
    );
    whisper(playerId, tr('titles.menu'), lines);
  }

  /**
   * Shows the command list.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function showHelp(playerId) {
    const gm = playerId === API_PLAYER_ID || playerIsGM(playerId);
    const rows = HELP_COMMANDS.filter(([text]) => gm || ['', '<spell>', 'end'].includes(text)).map(
      ([text, key]) => buildRow(codeHtml(cmd$1(text)), escapeHtml(tr(`help.${key}`)))
    );
    rows.push(
      `<div style="font-size:0.85em;margin-top:4px">${escapeHtml(tr(gm ? 'help.footer' : 'help.playerFooter', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))}</div>`
    );
    whisper(playerId, tr('titles.help'), rows);
  }

  /**
   * Shows who is concentrating, with an End button for each.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function showStatus(playerId) {
    const entries = listConcentrating();
    const lines =
      entries.length === 0
        ? [`<div>${escapeHtml(tr('status.none'))}</div>`]
        : [
            buildButtonColumn(
              entries.map((entry) => [
                entry.spell ? `${entry.name}: ${entry.spell}` : entry.name,
                buildSecondaryButton(tr('buttons.end'), cmd$1(`end ${entry.key}`)),
              ])
            ),
          ];
    lines.push(
      buildDivider(),
      buildButtonGrid([buildSecondaryButton(tr('buttons.menu'), cmd$1(''))])
    );
    whisper(playerId, tr('titles.status'), lines);
  }

  /**
   * Shows the characters and whether they roll concentration saves with advantage.
   *
   * @param {string} playerId Player ID.
   * @returns {void}
   */
  function showAdvantageMenu(playerId) {
    const characters = findObjs({ _type: 'character' }).sort((a, b) =>
      toText(a.get('name')).localeCompare(toText(b.get('name')))
    );
    const lines = [`<div style="font-size:0.9em">${escapeHtml(tr('advantage.intro'))}</div>`];
    if (characters.length === 0) {
      lines.push(`<div>${escapeHtml(tr('advantage.none'))}</div>`);
    }
    lines.push(
      buildButtonColumn(
        characters.map((character) => {
          const on = hasAdvantage(character.id);
          const button = on ? buildButton : buildSecondaryButton;
          return [
            toText(character.get('name')) || tr('values.unnamed'),
            button(tr(on ? 'values.on' : 'values.off'), cmd$1(`toggle-advantage ${character.id}`)),
          ];
        })
      ),
      buildDivider(),
      buildButtonGrid([buildSecondaryButton(tr('buttons.menu'), cmd$1(''))])
    );
    whisper(playerId, tr('titles.advantage'), lines);
  }

  /**
   * Returns the selected tokens.
   *
   * @param {object} msg Chat message.
   * @returns {object[]} Tokens.
   */
  function selectedTokens(msg) {
    return (msg.selected || [])
      .map((s) => getObj('graphic', s._id))
      .filter((token) => isToken(token));
  }

  /**
   * `!concentration [spell]` with tokens selected: start, switch or end.
   *
   * @param {object} msg Chat message.
   * @param {string} spell Spell typed after the command.
   * @returns {void}
   */
  function commandToggle(msg, spell) {
    const tokens = selectedTokens(msg);
    if (tokens.length === 0) {
      fail(msg.playerid, 'noSelection');
      return;
    }
    const allowed = tokens.filter((token) => canControl(token, msg.playerid));
    if (allowed.length < tokens.length) {
      fail(msg.playerid, 'notYours');
    }
    const done = new Set();
    for (const token of allowed) {
      const key = keyOf(token);
      if (!done.has(key)) {
        done.add(key);
        toggleConcentration(token, spell);
      }
    }
  }

  /**
   * `end [<id>]`: ends concentration on the selected tokens, or on a character
   * or token ID (from the status card).
   *
   * @param {object} msg Chat message.
   * @param {string} ref Character or token ID, if given.
   * @returns {void}
   */
  function commandEnd(msg, ref) {
    if (ref) {
      if (!playerIsGM(msg.playerid) && msg.playerid !== API_PLAYER_ID) {
        fail(msg.playerid, 'gmOnly');
        return;
      }
      if (!endConcentration(ref, 'ended')) {
        fail(msg.playerid, 'notConcentrating');
      }
      return;
    }
    const tokens = selectedTokens(msg).filter((token) => canControl(token, msg.playerid));
    if (tokens.length === 0) {
      fail(msg.playerid, 'noSelection');
      return;
    }
    const keys = new Set(tokens.map((token) => keyOf(token)));
    let ended = 0;
    for (const key of keys) {
      const token = tokens.find((t) => keyOf(t) === key);
      ended += endConcentration(key, 'ended', { token }) ? 1 : 0;
    }
    if (ended === 0) {
      fail(msg.playerid, 'notConcentrating');
    }
  }

  /**
   * Moves every concentration marker from one marker to another.
   *
   * @param {string} from Old marker.
   * @param {string} to New marker.
   * @returns {void}
   */
  function moveMarkers(from, to) {
    for (const key of Object.keys(getRecords())) {
      for (const token of tokensFor(key)) {
        setMarker(token, from, false);
        setMarker(token, to, true);
      }
    }
  }

  /**
   * `config [<key>|<value>]` (also `config <key> <value>`): changes a setting
   * and shows the menu again.
   *
   * @param {object} msg Chat message.
   * @param {string} rest Text after `config`.
   * @returns {void}
   */
  function commandConfig(msg, rest) {
    const text = toText(rest);
    if (!text) {
      showMenu(msg.playerid);
      return;
    }
    const split = text.includes('|') ? text.indexOf('|') : text.search(/\s/);
    const rawKey = split === -1 ? text : text.slice(0, split);
    const rawValue = split === -1 ? '' : text.slice(split + 1).trim();
    const key = Object.keys(DEFAULT_CONFIG).find((k) => k.toLowerCase() === rawKey.toLowerCase());
    if (!key) {
      fail(msg.playerid, 'unknownSetting', { key: rawKey });
      return;
    }
    const before = getConfig()[key];
    const result = setConfigValue(key, rawValue);
    if (!result.valid) {
      fail(msg.playerid, 'badSettingValue', { key, value: rawValue });
      return;
    }
    if (key === 'statusmarker' && before !== result.value) {
      moveMarkers(before, result.value);
    }
    if (key === 'bar') {
      reconcile({ keepUnmatched: true });
    }
    if (key === 'language' || key === 'command') {
      installHandouts();
    }
    showMenu(
      msg.playerid,
      rich('messages.settingChanged', {
        setting: tr(`settings.${key}.label`),
        value: formatValue(key, result.value),
      })
    );
  }

  /**
   * `reset [confirm]`: puts the settings back to their defaults.
   *
   * @param {object} msg Chat message.
   * @param {string} rest Text after `reset`.
   * @returns {void}
   */
  function commandReset(msg, rest) {
    if (toText(rest).toLowerCase() !== 'confirm') {
      whisper(msg.playerid, tr('titles.reset'), [
        `<div>${escapeHtml(tr('messages.confirmReset'))}</div>`,
        buildButtonGrid([
          buildButton(tr('buttons.confirmReset'), cmd$1('reset confirm')),
          buildSecondaryButton(tr('buttons.menu'), cmd$1('')),
        ]),
      ]);
      return;
    }
    const marker = getConfig().statusmarker;
    resetState();
    if (marker !== getConfig().statusmarker) {
      moveMarkers(marker, getConfig().statusmarker);
    }
    reconcile({ keepUnmatched: true });
    installHandouts();
    showMenu(msg.playerid, escapeHtml(tr('messages.reset')));
  }

  /**
   * `roll <id>` / `advantage <id>`: rolls a save from its button.
   *
   * @param {object} msg Chat message.
   * @param {string} id Pending save ID.
   * @param {boolean} advantage Roll with advantage.
   * @returns {Promise<void>}
   */
  async function commandRoll(msg, id, advantage) {
    const result = await rollPending(id, advantage, msg.playerid);
    if (result === 'expired') {
      fail(msg.playerid, 'rollExpired');
    } else if (result === 'denied') {
      fail(msg.playerid, 'notYours');
    }
  }

  /**
   * Routes a command once the prefix has been matched.
   *
   * @param {object} msg Chat message.
   * @param {string} sub Subcommand (lower case), or '' for none.
   * @param {string} rest Text after the subcommand.
   * @param {string} all Text after the prefix.
   * @returns {Promise<void>|void}
   */
  function routeCommand(msg, sub, rest, all) {
    const gm = msg.playerid === API_PLAYER_ID || playerIsGM(msg.playerid);
    const isSub = SUBCOMMANDS.has(sub);
    if (isSub && !gm && !PLAYER_COMMANDS.has(sub)) {
      fail(msg.playerid, 'gmOnly');
      return undefined;
    }
    if (!isSub) {
      if (!all && gm && selectedTokens(msg).length === 0) {
        showMenu(msg.playerid);
        return undefined;
      }
      commandToggle(msg, cleanSpellName(all, MAX_SPELL_LENGTH));
      return undefined;
    }
    const word = toText(rest).split(/\s+/)[0] || '';
    switch (sub) {
      case 'menu':
        showMenu(msg.playerid);
        break;
      case 'config':
        commandConfig(msg, rest);
        break;
      case 'reset':
        commandReset(msg, rest);
        break;
      case 'end':
        commandEnd(msg, word);
        break;
      case 'status':
        showStatus(msg.playerid);
        break;
      case 'help':
        showHelp(msg.playerid);
        break;
      case 'journal':
        installHandouts();
        whisper(
          msg.playerid,
          SCRIPT_NAME,
          `<div>${escapeHtml(tr('messages.journal', { help: HANDOUT_HELP_NAME, deck: HANDOUT_DECK_NAME }))}</div>`
        );
        break;
      case 'advantage-menu':
        showAdvantageMenu(msg.playerid);
        break;
      case 'toggle-advantage':
        if (!getObj('character', word)) {
          fail(msg.playerid, 'unknownCharacter');
          break;
        }
        toggleAdvantage(word);
        showAdvantageMenu(msg.playerid);
        break;
      case 'roll':
      case 'advantage':
        return commandRoll(msg, word, sub === 'advantage');
    }
    return undefined;
  }

  /**
   * Handles a chat message: spell cards for automatic concentration, and
   * `!concentration` commands.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleInput(msg) {
    if (!isRecord(msg)) {
      return;
    }
    const config = getConfig();
    if (msg.type !== 'api') {
      if (config.auto_add_concentration_marker) {
        const spellCast = detectSpellCast(msg);
        if (spellCast) {
          handleSpellCast(msg, spellCast);
        }
      }
      return;
    }
    const content = toText(msg.content);
    const prefix = content.split(/\s+/)[0];
    if (prefix.toLowerCase() !== `!${config.command}`.toLowerCase()) {
      return;
    }
    const all = content.slice(prefix.length).trim();
    const sub = all.split(/\s+/)[0].toLowerCase();
    const rest = all.slice(sub.length).trim();
    const run = async () => {
      try {
        await routeCommand(msg, sub, rest, all);
      } catch (err) {
        log(`${SCRIPT_NAME} ERROR handling "${content}": ${err?.message || err}`);
        if (err?.stack) {
          log(err.stack);
        }
        fail(msg.playerid, 'internal');
      }
    };
    run();
  }

  /**
   * Warns the GM when a setting looks wrong for this game.
   *
   * @returns {void}
   */
  function checkSetup() {
    const marker = getConfig().statusmarker;
    if (!markerChoices().includes(marker)) {
      whisperWarning(null, tr('warnings.unknownMarker', { marker }));
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern shared
  // by MidNiteShadow7's Mods: off by default; Menu, Help and Hide-at-load buttons.

  /**
   * Builds a command line from the configured command and arguments.
   *
   * @param {string} args Arguments.
   * @returns {string} Command.
   */
  function cmd(args) {
    return `!${getConfig().command} ${args}`.trim();
  }

  /**
   * Returns a button that opens a handout, or runs a command when the handout
   * is missing.
   *
   * @param {string} label Button label.
   * @param {string} name Handout name.
   * @param {string} fallback Command arguments to run instead.
   * @returns {string} HTML anchor.
   */
  function handoutButton(label, name, fallback) {
    const handout = findObjs({ _type: 'handout', name })[0];
    const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : cmd(fallback);
    return buildSecondaryButton(label, target);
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
          buildButton(tr('buttons.menu'), cmd('menu')),
          handoutButton(tr('buttons.help'), HANDOUT_HELP_NAME, 'help'),
          buildSecondaryButton(tr('buttons.status'), cmd('status')),
          buildSecondaryButton(tr('buttons.hideReady'), cmd('config showReadyMessage|off')),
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
      `<div>${rich('welcome.body', { version: SCRIPT_VERSION, command: cmd('Bless') })}</div>`,
      buildButtonGrid(
        [
          buildButton(tr('buttons.menu'), cmd('menu')),
          buildSecondaryButton(tr('buttons.status'), cmd('status')),
          handoutButton(tr('buttons.help'), HANDOUT_HELP_NAME, 'help'),
          handoutButton(tr('buttons.deck'), HANDOUT_DECK_NAME, 'journal'),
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

  // Catches hit point damage that Roll20 never reports. Roll20 raises no
  // change:graphic event when another Mod (AlterBars, for example) sets a token
  // bar, so Concentration remembers the hit points of everyone concentrating and
  // looks again shortly after each Mod command, and when a linked attribute changes.

  /** Last hit points seen for each concentrating token: token ID → bar value. */
  const seen = new Map();

  /**
   * Returns the name of the hit point bar's value property.
   *
   * @returns {string} For example 'bar1_value'.
   */
  function barValue() {
    return `bar${getConfig().bar}_value`;
  }

  /**
   * Returns every token on the map for someone concentrating.
   *
   * @returns {object[]} Tokens.
   */
  function concentratingTokens() {
    return Object.keys(getRecords()).flatMap((key) => tokensFor(key));
  }

  /**
   * Treats a drop in hit points as damage, logging any error.
   *
   * @param {object} token Roll20 graphic.
   * @param {string} before Hit points before.
   * @param {string} after Hit points now.
   * @returns {void}
   */
  function damage(token, before, after) {
    handleDamage(token, { [barValue()]: before }, after).catch((err) => {
      log(`${SCRIPT_NAME} ERROR checking hit points: ${err?.message || err}`);
    });
  }

  /**
   * Remembers a token's hit points as seen.
   *
   * @param {object} token Roll20 graphic.
   * @returns {void}
   */
  function noteBar(token) {
    if (isToken(token)) {
      seen.set(token.id, toText(token.get(barValue())));
    }
  }

  /**
   * Remembers the hit points of concentrating tokens not seen yet.
   *
   * @returns {void}
   */
  function noteUnseen() {
    for (const token of concentratingTokens()) {
      if (!seen.has(token.id)) {
        noteBar(token);
      }
    }
  }

  /**
   * Looks for hit points that dropped without an event and treats each drop as
   * damage. Forgets tokens no longer concentrating.
   *
   * @returns {void}
   */
  function checkBars() {
    const live = new Set();
    for (const token of concentratingTokens()) {
      live.add(token.id);
      const before = seen.get(token.id);
      noteBar(token);
      const after = seen.get(token.id);
      if (before !== undefined && before !== after) {
        damage(token, before, after);
      }
    }
    for (const id of seen.keys()) {
      if (!live.has(id)) {
        seen.delete(id);
      }
    }
  }

  /**
   * After a Mod command, looks again once other Mods have had time to act
   * (AlterBars waits for a dice roll before it sets the bar).
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleApiCommand(msg) {
    if (msg?.type !== 'api') {
      return;
    }
    noteUnseen();
    for (const delay of BAR_CHECK_DELAYS_MS) {
      setTimeout(checkBars, delay);
    }
  }

  /**
   * A linked hit point attribute changed (by a Mod, a sheet or a person): treats a
   * drop as damage to the tokens that show it.
   *
   * @param {object} attr Roll20 attribute.
   * @param {object} prev Previous attribute values.
   * @returns {void}
   */
  function handleAttributeChange(attr, prev) {
    const characterId = toText(attr.get('characterid'));
    const before = toText(prev?.current);
    if (!characterId || before === toText(attr.get('current'))) {
      return;
    }
    const link = `bar${getConfig().bar}_link`;
    const records = getRecords();
    for (const token of tokensFor(characterId)) {
      if (toText(token.get(link)) !== attr.id || !records[keyOf(token)]) {
        continue;
      }
      // The bar may not show the new value yet; the attribute is the truth.
      const after = toText(attr.get('current'));
      seen.set(token.id, after);
      damage(token, before, after);
    }
  }

  let ready = false;

  /**
   * Runs a handler, logging instead of crashing the sandbox on errors.
   *
   * @param {string} label Handler name for the log.
   * @param {Function} fn Handler.
   * @returns {Function} Wrapped handler.
   */
  function guarded(label, fn) {
    return (...args) => {
      if (!ready) {
        return;
      }
      const report = (err) => {
        log(`${SCRIPT_NAME} ERROR in ${label}: ${err?.message || err}`);
        if (err?.stack) {
          log(err.stack);
        }
      };
      try {
        const result = fn(...args);
        if (result && typeof result.catch === 'function') {
          result.catch(report);
        }
      } catch (err) {
        report(err);
      }
    };
  }

  /**
   * Handles a changed graphic: hit point damage and the concentration marker.
   *
   * @param {object} obj Roll20 graphic.
   * @param {object} prev Previous attributes.
   * @returns {Promise<void>|void}
   */
  function handleGraphicChange(obj, prev) {
    if (!isToken(obj)) {
      return undefined;
    }
    if (prev?.statusmarkers !== obj.get('statusmarkers')) {
      handleMarkerChange(obj, prev);
    }
    // Linking or unlinking the HP bar, or changing what the token represents,
    // moves it between character and token keys.
    const link = `bar${getConfig().bar}_link`;
    if (prev?.[link] !== obj.get(link) || prev?.represents !== obj.get('represents')) {
      syncToken(obj);
    }
    const bar = `bar${getConfig().bar}_value`;
    if (String(prev?.[bar]) !== String(obj.get(bar))) {
      noteBar(obj);
      return handleDamage(obj, prev);
    }
    return undefined;
  }

  /**
   * Publishes the API other Mods can call.
   *
   * @returns {void}
   */
  function publishApi() {
    globalThis.Concentration = Object.freeze({
      version: SCRIPT_VERSION,
      /**
       * Returns true when a token is concentrating.
       *
       * @param {string} tokenId Token ID.
       * @returns {boolean} True when concentrating.
       */
      isConcentrating(tokenId) {
        const token = getObj('graphic', tokenId);
        return Boolean(ready && token && isConcentrating(keyOf(token)));
      },
      /**
       * Returns the spell a token is concentrating on.
       *
       * @param {string} tokenId Token ID.
       * @returns {string|null} Spell ('' when none was named), or null when not concentrating.
       */
      spellOf(tokenId) {
        const token = getObj('graphic', tokenId);
        const record = token ? getRecordFor(token) : null;
        return record ? record.spell : null;
      },
      /**
       * Starts (or switches) concentration on a token.
       *
       * @param {string} tokenId Token ID.
       * @param {string} [spell] Spell name.
       * @returns {boolean} True when the token exists.
       */
      start(tokenId, spell = '') {
        const token = getObj('graphic', tokenId);
        if (!ready || !isToken(token)) {
          return false;
        }
        startConcentration(token, cleanSpellName(spell, 80));
        return true;
      },
      /**
       * Ends concentration on a token.
       *
       * @param {string} tokenId Token ID.
       * @returns {boolean} True when it was concentrating.
       */
      end(tokenId) {
        const token = getObj('graphic', tokenId);
        return Boolean(ready && token && endConcentration(keyOf(token), 'ended', { token }));
      },
      /**
       * Lists who is concentrating.
       *
       * @returns {{key: string, name: string, spell: string, since: number}[]} Entries.
       */
      list() {
        return ready ? listConcentrating() : [];
      },
    });
  }

  /**
   * Startup: migrate state, catch up with the map, install handouts and greet the GM.
   *
   * @returns {void}
   */
  function checkInstall() {
    const migratedFrom = initialiseState();
    applyGlobalConfig();
    prunePendingRolls();
    const { added, dropped } = reconcile();
    installHandouts();
    publishApi();
    ready = true;

    log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);

    // What happened at start-up is worth a line whether or not the ready card is on.
    if (migratedFrom === 1) {
      whisperLine(null, escapeHtml(tr('messages.migrated')));
    }
    if (added + dropped > 0) {
      whisperLine(null, escapeHtml(tr('messages.reconciled', { added, dropped })));
    }
    checkSetup();
    sendStartMessage();
  }

  /**
   * Registers all Roll20 event handlers.
   *
   * @returns {void}
   */
  function registerEventHandlers() {
    on('ready', () => {
      try {
        checkInstall();
      } catch (err) {
        log(`${SCRIPT_NAME} ERROR during startup: ${err?.message || err}`);
        if (err?.stack) {
          log(err.stack);
        }
      }
    });
    on('chat:message', guarded('chat:message', handleInput));
    // Other Mods change bars without an event (see watch.js).
    on('chat:message', guarded('chat:message', handleApiCommand));
    on('change:attribute', guarded('change:attribute', handleAttributeChange));
    on('change:graphic', guarded('change:graphic', handleGraphicChange));
    on('destroy:graphic', guarded('destroy:graphic', handleTokenDestroyed));
    // Roll20 fills in a new token's properties just after add:graphic, so wait a moment.
    on(
      'add:graphic',
      guarded('add:graphic', (obj) =>
        setTimeout(
          guarded('add:graphic', () => syncToken(obj)),
          250
        )
      )
    );
  }

  registerEventHandlers();
})();
