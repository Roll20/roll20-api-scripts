/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: RowForge
 * Script: RowForge.js
 * Version: 1.0.0
 * Built: 2026-12-10T18:00:15.290Z
 */
const RowForgeMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'RowForge';
  const SCRIPT_VERSION = '1.0.0';
  const SCRIPT_LAST_UPDATED = '2026-12-10T18:00:15.290Z';

  const STATE_KEY = SCRIPT_NAME;
  const SCHEMA_VERSION = 1;

  // One command word only, so no other Mod's command is taken. Derived from the
  // Mod's name so a rename is made in script.json alone.
  const COMMAND = `!${SCRIPT_NAME.toLowerCase()}`;

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  const HANDOUT_HELP_NAME = `${SCRIPT_NAME} - Help`;
  // Journal icon (the handout's avatar) and chat-card header icon: the purple
  // RowForge icon in Roll20's file store, a 100 pixel copy because Roll20 shows
  // the full-size file at the top of an open handout. Roll20 keeps an avatar as
  // `.../max.webp?<number>`, so an icon is matched on its image path. Only the
  // webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/509885781/srr7N0mDBo8RNSy_ZFYlKQ/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;
  // A chat link to this opens a handout in the journal.
  const HANDOUT_URL = 'http://journal.roll20.net/handout/';

  const AUTHOR_LINKS = {
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // The template format (TEMPLATE_FORMAT.md). The attribute names are fixed by
  // the format, whatever the Mod is called, so rows made by one Mod can be
  // re-applied by another.
  const FORMAT_VERSION = 1;
  const TRACK_FIELD = 'rowforge';
  const MASTER_FIELD = 'rowforge_master';
  const RESERVED_FIELD_PREFIX = 'rowforge';
  const DEFAULT_NAME_PATTERN = '%%ask:Name%%';

  // How long one character's attributes are kept in memory between reads.
  const ATTR_CACHE_MS = 1500;
  // How many rows a list shows before it says how many more there are.
  const LIST_LIMIT = 40;

  const DEFAULT_SETTINGS = {
    language: 'en-US',
    // The character that holds the masters: a name or an ID. Empty until chosen.
    template: '',
    // Rows on the template character are listed as masters when their name
    // starts with this. Empty lists every row.
    masterPrefix: 'Master',
    // Fields that hold a row's name, first match wins. * stands for any run of characters.
    nameFields: 'name, weapon, spellname, itemname, atkname, title, label, *_name, *_item',
    // Fields that are never copied, unless a master has its own list. * stands for
    // any run of characters. Empty by default: on some sheets the workers do not
    // run for changes made by a Mod, so a row must arrive complete.
    skipFields: '',
    // Fields written when a row is made and never by a re-apply: what the sheet
    // goes on to calculate for itself. A master can have its own list.
    onceFields: '',
    // Whisper the GM a ready card with Menu, Help and Settings buttons each time
    // the API sandbox starts (house pattern: off by default).
    showReadyMessage: false,
  };

  // Settings that are on or off.
  const BOOLEAN_SETTINGS = Object.freeze(['showReadyMessage']);

  // Settings that One-Click install options (script.json useroptions) can set.
  const USEROPTION_KEYS = Object.freeze(['showReadyMessage']);

  // House colours shared by MidNiteShadow7's Mods: the dark slate card, border
  // and text, with RowForge's own forge orange as the accent and primary button.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#ff8a3d';
  const COLOR_BUTTON_BG = '#c2410c';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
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

  // Characters Roll20's chat would act on: rolls, attribute and ability calls,
  // queries and macros. Sheet values shown in menus go through this.
  const CHAT_ENTITIES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
    '[': '&#91;',
    ']': '&#93;',
    '{': '&#123;',
    '}': '&#125;',
    '@': '&#64;',
    '%': '&#37;',
    '?': '&#63;',
    '#': '&#35;',
    '|': '&#124;',
    '`': '&#96;',
    '~': '&#126;',
    // Roll20 reads *text* as italics.
    '*': '&#42;',
  };

  /**
   * Escapes text so Roll20's chat shows it as written instead of running it.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeForChat(text) {
    return String(text).replaceAll(/[&<>"'[\]{}@%?#|`~*]/g, (c) => CHAT_ENTITIES[c]);
  }

  /**
   * Escapes text for use as an option label inside a roll query. The characters
   * that would end the option or the query become HTML entities, which Roll20
   * shows as the characters themselves.
   *
   * @param {*} text Label text.
   * @returns {string} Safe label.
   */
  function escapeQueryLabel(text) {
    return String(text).replaceAll(/[|,{}&()]/g, (c) => `&#${c.codePointAt(0)};`);
  }

  /**
   * Shortens text to a maximum length.
   *
   * @param {*} text Text.
   * @param {number} max Maximum length.
   * @returns {string} Text, cut with an ellipsis when too long.
   */
  function truncate(text, max) {
    const s = toText(text);
    return s.length > max ? `${s.slice(0, max - 1)}…` : s;
  }

  /**
   * Gives a handout the Mod's journal icon, unless it already has it or there
   * is no icon to give.
   *
   * @param {object} handout Roll20 handout.
   * @param {string} icon Icon URL.
   * @param {string} iconPath The part of the URL that identifies the image.
   * @returns {void}
   */
  function ensureIcon(handout, icon, iconPath) {
    if (handout && icon && !String(handout.get('avatar') || '').includes(iconPath)) {
      handout.set('avatar', icon);
    }
  }

  /**
   * Makes a short, stable hash of a piece of text (TEMPLATE_FORMAT.md, section 8).
   *
   * @param {string} text Text to hash.
   * @returns {string} Hash such as "q1x9f3a".
   */
  function hashKey(text) {
    const s = String(text ?? '');
    let h = 5381;
    for (let i = 0; i < s.length; i += 1) {
      // codePointAt at each UTF-16 index, as TEMPLATE_FORMAT.md section 8 and ActionDeck do.
      h = ((h << 5) + h + s.codePointAt(i)) >>> 0;
    }
    return `q${h.toString(36)}`;
  }

  /**
   * Splits a comma-separated list into trimmed, non-empty items.
   *
   * @param {*} text List text, or an array.
   * @returns {string[]} Items.
   */
  function splitList(text) {
    const parts = Array.isArray(text) ? text : String(text ?? '').split(',');
    return parts.map((item) => toText(item)).filter(Boolean);
  }

  /**
   * Builds a test for field names from patterns in which * stands for any run
   * of characters. Case is ignored.
   *
   * @param {string[]} patterns Patterns.
   * @returns {(name: string) => boolean} True when a name matches any pattern.
   */
  function globMatcher(patterns) {
    const tests = patterns.map(
      (pattern) =>
        new RegExp(
          `^${pattern
            .split('*')
            .map((part) => part.replaceAll(/[.+?^${}()|[\]\\]/g, String.raw`\$&`))
            .join('.*')}$`,
          'i'
        )
    );
    return (name) => tests.some((re) => re.test(name));
  }

  /**
   * Reads JSON without throwing.
   *
   * @param {*} text JSON text.
   * @returns {object|null} The record, or null when the text is not a JSON object.
   */
  function parseRecord(text) {
    try {
      const value = JSON.parse(String(text ?? ''));
      return isRecord(value) ? value : null;
    } catch {
      // Text that is not JSON is simply not a record.
      return null;
    }
  }

  /**
   * Reads a record's own value for a key typed by a user, so that names such
   * as "constructor" never reach the object's built-in properties.
   *
   * @param {object|null|undefined} record The record.
   * @param {string} key The key.
   * @returns {*} The value, or undefined when the record has no such key of its own.
   */
  function ownValue(record, key) {
    return record && Object.hasOwn(record, key) ? record[key] : undefined;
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

  // Small print under an item or at the foot of a card.
  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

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

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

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
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    return [
      `<div style="${CHAT_CARD_STYLE}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${body}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Builds a line of small print. The text is escaped for chat, so sheet text
   * in it cannot run as Roll20 codes.
   *
   * @param {string} text Text (escaped).
   * @returns {string} HTML string.
   */
  function buildNote(text) {
    return `<div style="${NOTE_STYLE}">${escapeForChat(text)}</div>`;
  }

  // Aligned buttons (house rule, 2026-12-09, as Blood and Honor): every button in
  // a grid or a column of rows has the same width and height and lines up with
  // its neighbours. Each button is a one-cell table with a set height, inside a
  // cell of a fixed width: labels wrap instead of widening a button, the height
  // is set from the longest label so a wrapped label does not leave the other
  // buttons shorter, and a row made taller by its label does not stretch the
  // button.

  // Usable width of a chat card's body; the usual character width at the
  // buttons' font size (lower-case letters and digits, measured in Roll20,
  // rounded up); and the border and padding around a button's text. Used to
  // guess how many lines a label needs.
  const CHAT_BODY_PX = 250;
  const CHAR_PX = 7.2;
  const BUTTON_TEXT_INSET_PX = 12;
  const BUTTON_LINE_EM = 1.35;
  const BUTTON_CELL_PAD_EM = 0.45;

  // The width of every button beside a label (Change, Create, Details,
  // Re-apply, Forget, Delete), so they form straight columns.
  // 66px fits Re-apply on one line by the measured-font guess (at 64px its
  // 52px sum of character widths comes out a hair over the 52px of room).
  const ROW_BUTTON_PX = 66;

  // Rows and grids use the same spacing, so their buttons share a right-hand edge.
  // border:none on every table and cell: Roll20's handout styles draw a frame
  // round them otherwise.
  const BUTTON_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:0;border:none';
  const INNER_TABLE_STYLE =
    'width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;margin:0;border:none';

  /**
   * Describes a primary button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
   */
  function buildButton(label, command) {
    return { label: String(label), command, primary: true, prefixHtml: '' };
  }

  /**
   * Describes a secondary button for buildButtonGrid and buildButtonRows.
   *
   * @param {string} label Button label (escaped when drawn).
   * @param {string} command Chat command or link the button runs.
   * @param {string} [prefixHtml=''] Trusted HTML shown before the label.
   * @returns {{label: string, command: string, primary: boolean, prefixHtml: string}} Button.
   */
  function buildSecondaryButton(label, command, prefixHtml = '') {
    return { label: String(label), command, primary: false, prefixHtml };
  }

  /**
   * Guesses a character's width in pixels in a chat button (Roll20's Proxima
   * Nova at 12.3 px, measured in the browser; rounded up a little).
   *
   * @param {string} c One character.
   * @returns {number} Width in pixels.
   */
  function charWidth(c) {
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
   * @param {Array<object|null|undefined|string>} buttons Buttons; empty items are skipped.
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
   * @param {object} b Button from buildButton or buildSecondaryButton.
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
    // wrapped label or small print does not stretch it.
    return [
      `<td${span} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${escapeHtml(b.command)}" style="${anchor}">${b.prefixHtml}${escapeHtml(b.label)}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Lays buttons out in equal columns, every button the same size. A single
   * button left over on the last row takes the whole row; other short rows
   * keep the column widths.
   *
   * @param {Array<object|null|undefined|string>} buttons Buttons; empty items are skipped.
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
    return `<table style="${BUTTON_TABLE_STYLE}">${rows.join('')}</table>`;
  }

  /**
   * Works out the height in lines for every button-row table of one card, so
   * tables split by section labels still share one button height.
   *
   * @param {Array<{buttons?: Array<object|string|null|undefined>}>} rows All the card's rows.
   * @param {number} columns Button columns.
   * @returns {number} Lines, at least 1.
   */
  function rowButtonLines(rows, columns) {
    let lines = 1;
    for (let i = 0; i < columns; i++) {
      lines = Math.max(
        lines,
        buttonLines(
          rows.map((r) => (r.buttons || [])[i]),
          ROW_BUTTON_PX
        )
      );
    }
    return lines;
  }

  /**
   * Builds rows of a label with buttons in fixed-width columns at the right-hand
   * edge, so the buttons of every row form straight columns of one width and
   * height. An empty item leaves its column free. The label is shown as
   * written, so sheet text in it cannot run as chat commands.
   *
   * @param {Array<{label: string, noteHtml?: string, buttons?: Array<object|string|null|undefined>}>} rows
   *   Rows: label text (escaped), trusted small print under it, buttons.
   * @param {{columns?: number, lines?: number}} [layout] Button columns (default: the longest row) and a
   *   height in lines (worked out from the labels when left out; pass rowButtonLines for a whole card).
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    const columns = layout.columns || Math.max(1, ...rows.map((r) => (r.buttons || []).length));
    const lines = layout.lines || rowButtonLines(rows, columns);
    const body = rows.map((row) => {
      const note = row.noteHtml ? `<div style="${NOTE_STYLE}">${row.noteHtml}</div>` : '';
      const cells = [
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-right:4px;border:none">${escapeForChat(row.label)}${note}</td>`,
      ];
      for (let i = 0; i < columns; i++) {
        const b = (row.buttons || [])[i];
        cells.push(
          b
            ? buttonCell(b, { lines, width: `${ROW_BUTTON_PX}px` })
            : `<td style="width:${ROW_BUTTON_PX}px;padding:0;border:none"></td>`
        );
      }
      return `<tr>${cells.join('')}</tr>`;
    });
    return `<table style="${BUTTON_TABLE_STYLE}">${body.join('')}</table>`;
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
   * Builds a label/value row. The value may be trusted HTML. The label is shown
   * as written, so sheet text in it cannot run as chat commands. Rows with
   * buttons use buildButtonRows.
   *
   * @param {string} label Label text (escaped).
   * @param {string} valueHtml Value HTML.
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml) {
    return [
      '<table style="width:100%;border-collapse:collapse;margin:1px 0;border:none"><tr>',
      `<td style="color:${COLOR_MUTED};width:50%;font-size:0.9em;vertical-align:middle;border:none">${escapeForChat(label)}</td>`,
      `<td style="text-align:right;width:50%;vertical-align:middle;border:none">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
  }

  // Reading and writing character sheets: attributes and repeating rows.
  // Nothing here knows about any game system.

  // repeating_<section>_<row id>_<field>. Row IDs are 20 characters, start with
  // "-" and can themselves hold "_" and "-".
  const ROW_ATTR = /^repeating_([^_]+)_(-[A-Za-z0-9_-]{19})_(.+)$/;

  const cache = new Map();

  /**
   * @typedef {object} Row
   * @property {string} section Section name as the attributes spell it.
   * @property {string} id Row ID as the attributes spell it.
   * @property {Map<string, object>} fields Roll20 attributes by field name, in the order Roll20 lists them.
   */

  /**
   * Reads every attribute of a character once and sorts the repeating ones into
   * rows. Kept for a moment so one command does one read.
   *
   * @param {string} charId Character ID.
   * @returns {{byName: Map<string, object>, sections: Map<string, Map<string, Row>>}} Index.
   */
  function attrIndex(charId) {
    const hit = cache.get(charId);
    if (hit && Date.now() - hit.at < ATTR_CACHE_MS) {
      return hit;
    }
    const byName = new Map();
    const sections = new Map();
    for (const attr of findObjs({ _type: 'attribute', _characterid: charId })) {
      const name = String(attr.get('name') || '');
      if (!byName.has(name.toLowerCase())) {
        byName.set(name.toLowerCase(), attr);
      }
      const m = ROW_ATTR.exec(name);
      if (!m) {
        continue;
      }
      const sectionKey = m[1].toLowerCase();
      if (!sections.has(sectionKey)) {
        sections.set(sectionKey, new Map());
      }
      const rows = sections.get(sectionKey);
      const rowKey = m[2].toLowerCase();
      if (!rows.has(rowKey)) {
        rows.set(rowKey, { section: m[1], id: m[2], fields: new Map() });
      }
      const { fields } = rows.get(rowKey);
      if (!fields.has(m[3])) {
        fields.set(m[3], attr);
      }
    }
    const entry = { byName, sections, at: Date.now() };
    cache.set(charId, entry);
    return entry;
  }

  /**
   * Forgets what is remembered about a character's attributes.
   *
   * @param {string} [charId] Character ID; every character when omitted.
   * @returns {void}
   */
  function forgetAttrs(charId) {
    if (charId) {
      cache.delete(charId);
    } else {
      cache.clear();
    }
  }

  /**
   * Splits a repeating attribute name into its parts.
   *
   * @param {string} name Attribute name.
   * @returns {{section: string, rowId: string, field: string}|null} Parts, or null.
   */
  function parseRowAttr(name) {
    const m = ROW_ATTR.exec(String(name || ''));
    return m ? { section: m[1], rowId: m[2], field: m[3] } : null;
  }

  /**
   * Lists the rows of a repeating section in the order the sheet shows them:
   * the saved order first, then the rest as created.
   *
   * @param {string} charId Character ID.
   * @param {string} section Section name without "repeating_".
   * @returns {Row[]} Rows.
   */
  function listRows(charId, section) {
    const index = attrIndex(charId);
    const rows = new Map(index.sections.get(String(section).toLowerCase()) || []);
    const orderAttr = index.byName.get(`_reporder_repeating_${String(section).toLowerCase()}`);
    const ordered = [];
    for (const id of toText(orderAttr?.get('current')).split(',')) {
      const key = id.trim().toLowerCase();
      if (rows.has(key)) {
        ordered.push(rows.get(key));
        rows.delete(key);
      }
    }
    return [...ordered, ...rows.values()];
  }

  /**
   * Returns one row.
   *
   * @param {string} charId Character ID.
   * @param {string} section Section name.
   * @param {string} rowId Row ID.
   * @returns {Row|undefined} Row.
   */
  function getRow(charId, section, rowId) {
    return attrIndex(charId)
      .sections.get(String(section).toLowerCase())
      ?.get(String(rowId).toLowerCase());
  }

  /**
   * Returns a row field's current value.
   *
   * @param {Row} row Row.
   * @param {string} field Field name.
   * @param {'current'|'max'} [which='current'] Which value.
   * @returns {string|undefined} Value, or undefined when the row has no such field.
   */
  function fieldValue(row, field, which = 'current') {
    let attr = row?.fields.get(field);
    if (!attr && row) {
      const wanted = String(field).toLowerCase();
      for (const [name, candidate] of row.fields) {
        if (name.toLowerCase() === wanted) {
          attr = candidate;
          break;
        }
      }
    }
    if (!attr) {
      return undefined;
    }
    const value = attr.get(which);
    return value === null || value === undefined ? '' : String(value);
  }

  /**
   * Returns an attribute of a character as text, falling back to the sheet's
   * default when the character has not stored it.
   *
   * @param {string} charId Character ID.
   * @param {string} name Attribute name.
   * @param {'current'|'max'} [which='current'] Which value.
   * @returns {string|undefined} Value, or undefined when there is none.
   */
  function attrValue(charId, name, which = 'current') {
    const attr = attrIndex(charId).byName.get(String(name).toLowerCase());
    if (attr) {
      const value = attr.get(which);
      return value === null || value === undefined ? '' : String(value);
    }
    if (!String(name).toLowerCase().startsWith('repeating_')) {
      try {
        const value = getAttrByName(charId, name, which);
        if (value !== undefined && value !== null && value !== '') {
          return String(value);
        }
      } catch (e) {
        // No sheet default: fall through.
      }
    }
    return undefined;
  }

  /**
   * Works out which field holds a row's name: the first of the candidates the
   * row has.
   *
   * @param {Row} row Row.
   * @param {string[]} candidates Field names or patterns (* for any run of characters), most likely first.
   * @returns {string} Field name as the row spells it, or an empty string.
   */
  function nameFieldOf(row, candidates) {
    for (const candidate of candidates) {
      const matches = globMatcher([candidate]);
      for (const name of row.fields.keys()) {
        if (matches(name)) {
          return name;
        }
      }
    }
    return '';
  }

  /**
   * Returns a row's name.
   *
   * @param {Row} row Row.
   * @param {string[]} candidates Name field candidates.
   * @returns {string} Name, or an empty string.
   */
  function rowName(row, candidates) {
    const field = nameFieldOf(row, candidates);
    return field ? toText(fieldValue(row, field)) : '';
  }

  /**
   * Finds a row by its ID or its name.
   *
   * @param {string} charId Character ID.
   * @param {string} section Section name.
   * @param {string} ref Row ID or row name.
   * @param {string[]} candidates Name field candidates.
   * @returns {Row|undefined} Row.
   */
  function findRow(charId, section, ref, candidates) {
    const text = toText(ref);
    if (!text) {
      return undefined;
    }
    const wanted = text.toLowerCase();
    return (
      getRow(charId, section, text) ||
      listRows(charId, section).find((row) => rowName(row, candidates).toLowerCase() === wanted)
    );
  }

  /**
   * Makes a new row ID in Roll20's time-ordered form, with no "_" in it.
   *
   * @returns {string} Row ID.
   */
  const newRowId = (() => {
    const CHARS = '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
    let lastTime = 0;
    let lastRandom = [];
    return () => {
      let now = Date.now();
      const repeat = now === lastTime;
      lastTime = now;
      const stamp = new Array(8);
      for (let i = 7; i >= 0; i -= 1) {
        stamp[i] = CHARS.charAt(now % 64);
        now = Math.floor(now / 64);
      }
      if (repeat) {
        let i = 11;
        while (i >= 0 && lastRandom[i] === 63) {
          lastRandom[i] = 0;
          i -= 1;
        }
        if (i >= 0) {
          lastRandom[i] += 1;
        }
      } else {
        lastRandom = Array.from({ length: 12 }, () => Math.floor(Math.random() * 64));
      }
      const id = `${stamp.join('')}${lastRandom.map((n) => CHARS.charAt(n)).join('')}`;
      return `-${id.slice(1)}`.replaceAll('_', 'Z');
    };
  })();

  /**
   * Deletes a row: every attribute it has, and its place in the saved order.
   *
   * @param {string} charId Character ID.
   * @param {string} section Section name.
   * @param {string} rowId Row ID.
   * @returns {number} How many attributes were removed.
   */
  function removeRow(charId, section, rowId) {
    const row = getRow(charId, section, rowId);
    if (!row) {
      return 0;
    }
    let count = 0;
    for (const attr of row.fields.values()) {
      attr.remove();
      count += 1;
    }
    const orderAttr = attrIndex(charId).byName.get(
      `_reporder_repeating_${String(section).toLowerCase()}`
    );
    if (orderAttr) {
      const kept = toText(orderAttr.get('current'))
        .split(',')
        .filter((id) => id.trim() && id.trim().toLowerCase() !== String(rowId).toLowerCase());
      orderAttr.set('current', kept.join(','));
    }
    forgetAttrs(charId);
    return count;
  }

  /**
   * Finds a character by ID or by exact name.
   *
   * @param {string} ref Character ID or name.
   * @returns {object|undefined} Roll20 character.
   */
  function findCharacter(ref) {
    const text = toText(ref);
    if (!text) {
      return undefined;
    }
    return getObj('character', text) || findObjs({ _type: 'character', name: text })[0];
  }

  /**
   * Returns the characters represented by the selected tokens.
   *
   * @param {object} msg Chat message.
   * @returns {object[]} Characters, without repeats.
   */
  function selectedCharacters(msg) {
    const found = new Map();
    for (const sel of msg.selected || []) {
      const token = getObj('graphic', sel._id);
      const character = token && getObj('character', token.get('represents'));
      if (character) {
        found.set(character.id, character);
      }
    }
    return [...found.values()];
  }

  // English. The source for every other language.
  var localeEnUS = {
    welcome: {
      body: '<b>RowForge {version}</b> is installed. It copies master rows from a template character to other characters as new rows. Start by choosing the template character: select its token and press the button below.',
    },
    ready: {
      body: '<b>RowForge {version}</b> is ready.',
      hint: 'To see a card like this each time the API starts, turn on "{setting}" in Settings.',
    },
    titles: {
      ready: 'RowForge is ready',
      master: 'Master: {name}',
      rows: 'Rows made from masters',
      settings: 'RowForge settings',
      help: 'RowForge commands',
      created: 'Row created',
      reapply: 'Masters re-applied',
      preview: 'Preview: nothing changed yet',
      adopted: 'Master created',
    },
    labels: {
      section: 'Section: {section}',
      template: 'Template character',
      createOn: 'Create on {character}',
      sectionName: 'Section',
      fieldsCopied: 'Fields copied',
      rowsMade: 'Rows made from it',
      asks: 'What it asks',
      askList: 'Typed answers',
      pickList: 'Rows to choose',
      naming: 'How new rows are named',
      skipped: 'Fields never copied',
      once: 'Fields written once, never re-applied',
      calc: 'Fields the master works out',
    },
    buttons: {
      details: 'Details',
      create: 'Create',
      useSelected: 'Use the selected token as the template character',
      rows: 'Rows made',
      settings: 'Settings',
      refresh: 'Refresh',
      help: 'Help',
      nameAsk: 'Ask for a name each time',
      nameFromPick: 'Name it after the chosen {section} row',
      preview: 'Preview re-apply',
      reapplyAll: 'Re-apply to all',
      menu: 'Menu',
      reapply: 'Re-apply',
      forget: 'Forget',
      delete: 'Delete',
      previewAll: 'Preview re-apply to all',
      change: 'Change',
      openHelp: 'Open the Help handout',
      undo: 'Undo: delete this row',
      reapplyNow: 'Re-apply now',
      overwrite: 'Overwrite hand-made changes too',
      useSelectedShort: 'Use selected as template',
      hideReady: 'Hide at load',
    },
    prompts: {
      pick: 'Which {section} row',
      delete: 'Delete this row from the sheet',
      no: 'No',
      yes: 'Yes',
    },
    messages: {
      noTemplate:
        'No template character is chosen yet. That is the character whose sheet holds your master rows. Select its token and press the button, or set its name in Settings.',
      noMasters:
        '{character} has no rows whose name starts with "{prefix}". Add a row to its sheet, name it for example "{prefix} Bomb", and press Refresh.',
      selectTarget:
        'Select the token of the character that should get a new row, then press Refresh.',
      noRowsToPick: 'no {section} rows to choose from',
      unknown: 'Not understood and left as typed:',
      listOwn: 'This master has its own list.',
      onceDefault: 'From the onceFields setting.',
      calcNone:
        'None. Add one with --calc field|text, or copy another master\u2019s with --calc-from.',
      skipDefault: 'From the skipFields setting.',
      noRows: 'No rows have been made from masters yet.',
      masterGone: 'This master can no longer be found, so these rows cannot be re-applied.',
      more: '...and {count} more.',
      refHint:
        'A master or row is written Character|section|Row name, for example Actions mule|ranged-strikes|Master Bomb. The menu buttons fill this in for you.',
      created: '<b>{name}</b> was added to {character} from {master}. {count} fields written.',
      wouldChange: 'Would change {count}',
      changed: 'Changed {count}',
      kept: 'Changed on the sheet since, left alone ({count})',
      upToDate: 'Already up to date.',
      keptHint:
        'Fields changed on the sheet since the row was made are left alone, so your own edits and the sheet\u2019s own sums are safe.',
      adopted: '<b>{name}</b> was added to {character}. {count} fields copied.',
      adoptSelf: 'References to the row itself swapped: {count}.',
      adoptLinked: 'References to linked rows swapped: {list}.',
      adoptLeft: 'References by position left as they were:',
      attached:
        '{name} on {character} is now linked to {master}. Nothing on the row was changed. Preview a re-apply to see what differs.',
      forgotten:
        '{name} on {character} is no longer linked to its master. The row itself is unchanged.',
      notDeleted: '{name} on {character} was not deleted.',
      deleted: '{name} was deleted from {character}.',
      settingSaved: '{setting} is now: {value}',
    },
    errors: {
      gmOnly: 'Only the GM can use RowForge.',
      unknownCommand: 'RowForge does not know the command "{sub}".',
      unknownCommandHint: 'Type {command} help for the list.',
      badRef: 'That is not a full reference.',
      badRefHint: 'Write it as Character|section|Row name.',
      noCharacter: 'No character with that name or ID was found.',
      noCharacterHint: 'Check the spelling: the name must match exactly.',
      noRow: 'That character has no such row in that section.',
      noMaster: 'That master was not found.',
      noMasterHint: 'Check the character, the section and the row name.',
      noNameField: 'RowForge cannot tell which field holds that row’s name.',
      noNameFieldHint: 'Add the field to the nameFields setting.',
      noTarget: 'No character was chosen.',
      noTargetHint: 'Select a token that represents a character, or add --to and its name.',
      missing: 'The master needs answers that were not given: {missing}',
      missingHint: 'Use the Create button in the {command} menu: it asks for each one.',
      badPick: 'The row chosen for {picks} is not on {character}.',
      badCalc: 'A calculation in the master could not be worked out: {problems}',
      badCalcHint:
        'Check the names inside the calculation against the sheet. A name must hold a plain number.',
      noName: 'The new row has no name.',
      noNameHint: 'Add --name and the name.',
      notTracked: 'That row was not made from a master.',
      attached:
        'That row existed before it was linked to a master, so RowForge will not delete it.',
      wrongSection: 'The row and the master are in different sections.',
      masterExists: 'The template character already has a row called {name} in that section.',
      noTemplate: 'No template character is chosen.',
      noTemplateHint: 'Choose one in {command} settings, or add --to and its name.',
      noAs: 'The new master needs a name.',
      noAsHint: 'Add --as and the name, for example --as Master Bomb.',
      reapplyWhat: 'Say what to re-apply.',
      reapplyWhatHint: 'Add --master and a master, --row and a row, or --all.',
      badCalcOption:
        'A --calc option is written field|text, for example --calc weapon_strike|%%calc:weapon_ability+weapon_proficiency%%.',
      badCalcOptionHint: 'Type {command} help for the list.',
      badSkip:
        'A skip list is field names separated by commas. * stands for any run of characters.',
      badSetting: 'There is no such setting. The settings are: {settings}',
      badValue: 'That value cannot be used for {setting}.',
    },
    help: {
      menu: 'The menu. Select a token first to get a Create button for each master.',
      masters: 'The same menu for a named character, with no token selected.',
      master:
        'One master: what it copies and asks. Add --name and a pattern to change how new rows are named, --once and a list of fields a re-apply must never touch, or --skip and a list of fields never to copy (default goes back to the setting, none empties the list).',
      masterCalc:
        'Gives a field a text the master works out for each new row, kept in the master\u2019s options where the sheet cannot overwrite it. Inside %%calc:…%% write names bare, such as level+2. An empty text removes it. --calc-from and another master copies that master\u2019s; --calc-store moves calculations typed in the row itself.',
      create:
        'Makes a row. Add --name for its name, --a Label|answer for each typed answer and --p section|row for each chosen row. The menu button does all of this.',
      rows: 'Lists every row made from a master. Add --master to list one master’s rows.',
      reapply: 'Pushes a changed master to every row made from it.',
      reapplyPreview: 'Shows what a re-apply would change, without changing anything.',
      reapplyForce:
        'Re-applies every master, overwriting fields that were changed by hand as well.',
      adopt:
        'Copies an existing row to the template character as a new master, swapping its references by position for placeholders.',
      attach:
        'Links a row that already exists to a master, so the master can be re-applied to it. Give --a and --p as for create.',
      forget: 'Unlinks a row from its master. The row is not changed.',
      delete: 'Deletes a row that RowForge made.',
      settings: 'Shows the settings.',
      set: 'Changes a setting.',
      help: 'This list.',
    },
    settings: {
      language: { label: 'Language', help: 'The language of menus and the Help handout.' },
      template: {
        label: 'Template character',
        help: 'The character whose sheet holds your master rows.',
      },
      masterPrefix: {
        label: 'Master name prefix',
        help: 'Rows on the template character are listed as masters when their name starts with this. Leave it empty to list every row.',
      },
      nameFields: {
        label: 'Name fields',
        help: 'The fields that can hold a row’s name, most likely first.',
      },
      skipFields: {
        label: 'Fields never copied',
        help: 'Fields that are never copied from a master. * stands for any run of characters. Type none for an empty list. Leave it empty unless you know the sheet fills these fields in by itself when a Mod makes a row.',
      },
      onceFields: {
        label: 'Fields written once',
        help: 'Fields written when a row is made and never by a re-apply: numbers the sheet goes on to work out for itself, such as a total attack bonus. * stands for any run of characters. Type none for an empty list.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        help: 'Whisper the GM a card with Menu, Help and Settings buttons each time the API sandbox starts.',
        options: { on: 'On', off: 'Off' },
      },
    },
    handout: {
      versionLabel: 'Version',
      subtitle: 'Build a row once, make it anywhere',
      overview: {
        heading: 'What RowForge does',
        body: 'You build a master row once, on the sheet of a template character, typing into the sheet exactly as you always do. One button then copies that master to any other character as a new row and asks only for what differs.',
        points: [
          'Everything you typed arrives unchanged, including Roll20 codes such as }} {{, @{...}, [[...]], > and %NEWLINE%. RowForge reads the sheet directly and the text never passes through chat, so nothing needs escaping.',
          'Fix a mistake in the master and re-apply it: every row made from it is corrected in one go.',
          'It works in any repeating section of any character sheet that keeps its rows as attributes.',
        ],
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          'Choose a template character: a character that exists only to hold masters. Select its token, type !rowforge and press "Use the selected token as the template character".',
          'Open the template character’s sheet and add a row where the new rows should go, for example an attack. Give it a name that starts with Master, such as Master Melee, and fill in every field the way you want new rows to start.',
          'Select the token of the character that needs the row and type !rowforge.',
          'Press Create beside the master. Roll20 asks for the new row’s name, and for anything else the master asks.',
          'The row is on the character’s sheet. Made one by mistake? Press "Undo: delete this row".',
        ],
      },
      placeholders: {
        heading: 'Placeholders',
        intro:
          'A placeholder is a marker you type into any field of a master. When a row is made, RowForge swaps it for the real thing.',
        colWrite: 'You type',
        colGet: 'The new row gets',
        rows: [
          ['%%row%%', 'Its own row ID. Use it where a row has to refer to itself.'],
          ['%%name%%', 'Its own name.'],
          ['%%character%%', 'The name of the character it is made on.'],
          ['%%characterid%%', 'The ID of the character it is made on.'],
          [
            '%%ask:Label%%',
            'What you type when asked "Label". Asked once, however many fields use it.',
          ],
          ['%%ask:Label|20%%', 'The same, with 20 already filled in.'],
          ['%%ask:Label|a|b|c%%', 'What you choose from the list a, b, c.'],
          [
            '%%pick:bombs%%',
            'The ID of a row you choose by name from that character’s bombs section.',
          ],
          ['%%pick:bombs|traits%%', 'What the traits field of that chosen row holds.'],
          ['%%pick:bombs|name%%', 'The name of that chosen row.'],
          [
            '%%attr:level%%',
            'What the character\u2019s level attribute holds when the row is made.',
          ],
          [
            '%%calc:level+weapon_rank%%',
            'The answer to a sum. A name is a field of the new row itself or, failing that, an attribute of the character.',
          ],
          ['%%field:weapon_traits%%', 'What another field of the new row will hold.'],
        ],
        points: [
          'A row ID does the same job as $0, $1 and so on, and does not break when rows are moved or deleted.',
          'The answers you give are sent through chat, so keep them to plain words and numbers.',
          'For a second, separate choice from the same section write %%pick:bombs#2%%.',
          'A calculation can use + - * / and brackets, the comparisons < > <= >= == != (which give 1 or 0), and floor, ceil, round, abs, min and max. A name that is not stored counts as 0.',
        ],
      },
      example: {
        heading: 'Worked example: a bomb attack',
        intro:
          'In Pathfinder Second Edition by Roll20, a bomb is thrown with a ranged strike whose fields point at the bomb’s own row. Typed by hand, each attack points at its bomb by position.',
        before: 'Traits, as typed by hand for the second bomb on the sheet:',
        beforeText: '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_$1_traits}',
        after: 'The same field in the master, with a placeholder where the position was:',
        afterText: '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_%%pick:bombs%%_traits}',
        steps: [
          'On the template character add a ranged strike called Master Bomb and fill in every field as you would for a bomb.',
          'Wherever a field points at the bomb (repeating_bombs_$1_...), type %%pick:bombs%% in place of $1.',
          'Where the Attack #2 and Attack #3 buttons point at the strike itself (repeating_ranged-strikes_$2_...), type %%row%% in place of $2.',
          'Type !rowforge, press Details beside Master Bomb, then "Name it after the chosen bombs row".',
          'Add the bomb to the character’s sheet in the usual way. Select the character’s token, type !rowforge and press Create beside Master Bomb. Choose the bomb from the list.',
        ],
        result: 'The new attack carries the bomb’s name, and its Traits field reads, for example:',
        resultText:
          '}} {{info10_name=Traits}} {{info10=@{repeating_bombs_-P-SbnGXnZsSHj6QiZWq_traits}',
      },
      reapply: {
        heading: 'Changing a master later',
        points: [
          'Every row RowForge makes remembers its master and the answers it was given.',
          'Change the master on the template character, then press Details and "Re-apply to all". Every row made from it gets the new text. Nothing is asked again.',
          '"Preview re-apply" shows what would change without changing anything.',
          'A field you changed by hand on a row since it was made is left alone and listed, so your own edits are safe. "Overwrite hand-made changes too" replaces those as well.',
          '"Rows made" lists every row with its own Re-apply, Forget and Delete buttons. Forget unlinks a row from its master and leaves the row as it is.',
          'Rows you typed by hand before RowForge can be linked to a master with the attach command, and then corrected by a re-apply.',
        ],
      },
      adopt: {
        heading: 'Making a master from a row you already have',
        intro:
          'If a character already has a row that works, RowForge can copy it to the template character and put the placeholders in for you:',
        command: 'adopt --row Ophilia|ranged-strikes|Glue Bomb --as Master Bomb --link bombs',
        points: [
          'References to the row itself by position ($2) become %%row%%.',
          'References by position to rows in the sections named after --link become %%pick:section%%. Name several sections with commas between them.',
          'Other references by position are left as they are and listed, because some are meant, such as "the first condition".',
          'The original row is not changed. Check the new master on the template character’s sheet before using it.',
        ],
      },
      skipped: {
        heading: 'Fields the sheet calculates',
        points: [
          'RowForge copies every field of a master, including the ones the sheet filled in itself, such as the text of a roll. That way a new row rolls exactly as the master would, straight away.',
          'Some of those fields are numbers the sheet works out for each character, such as a total attack bonus. They arrive as they stand in the master. The sheet works them out again the next time you change the row on the sheet, for example its proficiency. Check them on a new row.',
          'A master can work such a number out itself when the row is made. Tell it which field with one command: !rowforge master --master <master> --calc weapon_strike|%%calc:weapon_ability+weapon_proficiency+weapon_item+weapon_temporary%% for a Pathfinder attack total. The new row then starts with the right number for that character.',
          'These calculations are kept in the master\u2019s options, not in its row, so the sheet cannot overwrite them and you can go on editing the master on the sheet. Its Details card lists them. --calc field| with nothing after the bar removes one, --calc-from <master> copies another master\u2019s, and --calc-store moves calculations typed straight into the row.',
          'In a chat command write the names bare, such as level or weapon_item: Roll20 tries to fill in @{name} itself. %%field:weapon_traits%% brings in another field of the new row, for a display line such as T +%%calc:weapon_strike%% (%%field:weapon_traits%%).',
          'That number is right on the day the row is made. A Mod cannot make the sheet work it out again, so after a level-up either change one field of the row on the sheet and change it back (the sheet then recalculates the row), or delete the row and make it again.',
          'List such fields in the onceFields setting, or for one master with !rowforge master --master <master> --once field1, field2. They are written when the row is made and a re-apply never touches them again.',
          'The skipFields setting, or --skip for one master, lists fields that are never copied at all. Use it only on a sheet that fills those fields in by itself when a Mod makes a row.',
          '* stands for any run of characters, so *_display means every field whose name ends in _display.',
        ],
      },
      commands: {
        heading: 'Commands',
        intro:
          'The menu does everything. The commands are here for macros and for other Mods. A master or row is written Character|section|Row name.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro: 'Change these from the Settings button in the menu.',
        colKey: 'Setting',
        colDesc: 'What it does',
        colDefault: 'Starts as',
      },
      limits: {
        heading: 'Good to know',
        points: [
          'Only the GM can use RowForge.',
          'A new row goes at the end of its section.',
          'Sheets built for Roll20’s newer Beacon system, such as the D&D 2024 sheet, do not keep their rows where a Mod can write them. RowForge cannot make rows on those.',
          'Deleting a row on the sheet in the usual way also removes what RowForge remembers about it.',
        ],
      },
      credits: {
        heading: 'Credits',
        maintainer: 'Written and maintained by',
      },
    },
  };

  const DEFAULT_LOCALE = 'en-US';

  // English only for now. To add a language, add its definition here, its file
  // under locale/ and its import in index.js.
  const LOCALE_DEFINITIONS = Object.freeze([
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
    'en-US': localeEnUS,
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

  // Persistent state: the settings only. Masters, their options and what made
  // each row are kept on the character sheets themselves (TEMPLATE_FORMAT.md),
  // so they survive a game copy and travel with a character.

  /**
   * Returns a fresh state.
   *
   * @returns {object} State.
   */
  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      version: SCRIPT_VERSION,
      settings: { ...DEFAULT_SETTINGS },
      // installed: the welcome card was shown. useroptions: the One-Click
      // options last applied, so a later change in chat is not undone at start.
      notices: { installed: false, useroptions: {} },
    };
  }

  const REFUSED = Object.freeze({ ok: false });

  /**
   * Checks a field list: field names or patterns separated by commas. "none"
   * empties a list that may be empty.
   *
   * @param {string} text Typed list.
   * @param {boolean} mayBeEmpty Whether the list may be empty.
   * @returns {{ok: boolean, value?: string}} Result with the cleaned list.
   */
  function checkFieldList(text, mayBeEmpty) {
    if (text.toLowerCase() === 'none') {
      return mayBeEmpty ? { ok: true, value: '' } : REFUSED;
    }
    const items = splitList(text);
    const valid = items.every((item) => /^[\w*-]+$/.test(item));
    if (!valid || (!mayBeEmpty && items.length === 0)) {
      return REFUSED;
    }
    return { ok: true, value: items.join(', ') };
  }

  /**
   * Accepts text up to a length.
   *
   * @param {number} max Longest text allowed.
   * @returns {(text: string) => {ok: boolean, value?: string}} Checker.
   */
  const textUpTo = (max) => (text) => (text.length <= max ? { ok: true, value: text } : REFUSED);

  // How each setting that is not on or off checks its typed text.
  const SETTING_CHECKS = {
    language: (text) => {
      const locale = normalizeLocale(text);
      return locale ? { ok: true, value: locale } : REFUSED;
    },
    template: textUpTo(200),
    masterPrefix: textUpTo(40),
    nameFields: (text) => checkFieldList(text, false),
    skipFields: (text) => checkFieldList(text, true),
    onceFields: (text) => checkFieldList(text, true),
  };

  /**
   * Checks a value for a setting.
   *
   * @param {string} key Setting name.
   * @param {*} value Proposed value.
   * @returns {{ok: boolean, value?: string|boolean}} Result with the cleaned value.
   */
  function checkSetting(key, value) {
    if (BOOLEAN_SETTINGS.includes(key)) {
      const flag = readFlag(value);
      return flag === null ? REFUSED : { ok: true, value: flag };
    }
    if (!Object.hasOwn(DEFAULT_SETTINGS, key) || !Object.hasOwn(SETTING_CHECKS, key)) {
      return REFUSED;
    }
    return SETTING_CHECKS[key](toText(value));
  }

  /**
   * Reads an on/off value typed in chat or sent by a One-Click option.
   *
   * @param {*} value The value.
   * @returns {boolean|null} The value, or null when it is not on or off.
   */
  function readFlag(value) {
    if (typeof value === 'boolean') {
      return value;
    }
    const text = toText(value).toLowerCase();
    if (['on', 'true', 'yes', '1'].includes(text)) {
      return true;
    }
    if (['off', 'false', 'no', '0'].includes(text)) {
      return false;
    }
    return null;
  }

  /**
   * Brings stored state up to date, keeping what is valid.
   *
   * @param {*} raw Stored state.
   * @returns {object} Clean state.
   */
  function migrateState(raw) {
    const clean = createDefaultState();
    if (isRecord(raw) && isRecord(raw.settings)) {
      for (const key of Object.keys(DEFAULT_SETTINGS)) {
        // A setting added by a newer version is not in older state: it keeps its default.
        if (!Object.hasOwn(raw.settings, key)) {
          continue;
        }
        const checked = checkSetting(key, raw.settings[key]);
        if (checked.ok) {
          clean.settings[key] = checked.value;
        }
      }
    }
    if (isRecord(raw)) {
      // State that already exists comes from an earlier install, so the welcome
      // card is not shown again.
      const notices = isRecord(raw.notices) ? raw.notices : {};
      clean.notices = {
        installed: true,
        useroptions: isRecord(notices.useroptions) ? { ...notices.useroptions } : {},
      };
    }
    return clean;
  }

  /**
   * Loads state at start-up.
   *
   * @returns {void}
   */
  function initialiseState() {
    state[STATE_KEY] = migrateState(state[STATE_KEY]);
  }

  /**
   * Reads a One-Click option. Roll20 sends an unticked checkbox as an empty
   * string, which means off.
   *
   * @param {string} key Setting name.
   * @param {*} raw Value from globalconfig.
   * @returns {*} The value to set.
   */
  function useroptionValue(key, raw) {
    return BOOLEAN_SETTINGS.includes(key) && toText(raw) === '' ? false : raw;
  }

  /**
   * Applies One-Click install options that changed since they were last
   * applied, so a GM's later chat changes are not overwritten at every start.
   *
   * @returns {void}
   */
  function applyGlobalConfig() {
    if (typeof globalconfig === 'undefined' || !isRecord(globalconfig)) {
      return;
    }
    const options = globalconfig[STATE_KEY.toLowerCase()] || globalconfig[STATE_KEY];
    if (!isRecord(options)) {
      return;
    }
    const s = getState();
    const applied = { ...s.notices.useroptions };
    for (const key of USEROPTION_KEYS.filter((k) => Object.hasOwn(options, k))) {
      if (applied[key] !== options[key]) {
        setSetting(key, useroptionValue(key, options[key]));
        applied[key] = options[key];
      }
    }
    s.notices.useroptions = applied;
  }

  /**
   * Returns the live state object.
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
   * Returns the settings.
   *
   * @returns {object} Settings.
   */
  function getSettings() {
    return getState().settings;
  }

  /**
   * Returns the language menus and handouts are written in.
   *
   * @returns {string} Locale code.
   */
  function getLang() {
    return getLocale(getSettings().language);
  }

  /**
   * Changes a setting.
   *
   * @param {string} key Setting name.
   * @param {*} value New value.
   * @returns {boolean} True when it was accepted.
   */
  function setSetting(key, value) {
    const checked = checkSetting(key, value);
    if (checked.ok) {
      getSettings()[key] = checked.value;
    }
    return checked.ok;
  }

  // The template format (TEMPLATE_FORMAT.md): finding and replacing %%…%%
  // placeholders, and swapping a hand-typed row's references for placeholders.
  // Pure text work: nothing here touches Roll20.

  // %%word%% or %%word:body%%. The word must start straight after %%, so
  // "%NEWLINE%%%row%%" is read as %NEWLINE% followed by %%row%%.
  const PLACEHOLDER = /%%([a-z]+)(?::([^%]*))?%%/gi;
  const SIMPLE = new Set(['row', 'name', 'character', 'characterid']);
  const BAD_LABEL = /[%|{},]/;

  /**
   * @typedef {object} Placeholder
   * @property {'row'|'name'|'character'|'characterid'|'ask'|'pick'|'attr'|'field'|'calc'} kind What it is.
   * @property {string} [label] ask: the label.
   * @property {string[]} [options] ask: the options (one is a starting value, more a list).
   * @property {string} [key] pick: "section" or "section#tag".
   * @property {string} [section] pick: the section.
   * @property {string} [field] pick: the field to read, when the value is wanted and not the ID.
   * @property {string} [attr] attr: the attribute of the target character.
   * @property {string} [name] field: the field of the new row itself.
   * @property {'current'|'max'} [which] attr: which value.
   * @property {object} [tree] calc: the calculation, read into a tree.
   */

  // --- Calculations: %%calc:…%% -------------------------------------------

  const CALC_FUNCTIONS = {
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    abs: Math.abs,
    min: Math.min,
    max: Math.max,
  };
  // The kinds of token in a calculation, tried in this order at each position.
  const CALC_TOKENS = [
    [/(\d+(?:\.\d+)?|\.\d+)/y, (m) => ({ type: 'num', value: Number(m[1]) })],
    [
      /@\{([^}|]+)(?:\|(max))?\}/iy,
      (m) => ({ type: 'ref', name: m[1].trim(), which: m[2] ? 'max' : 'current' }),
    ],
    [/([a-z_]\w*)/iy, (m) => ({ type: 'id', value: m[1] })],
    [/(<=|>=|==|!=|[-+*/(),<>])/y, (m) => ({ type: 'op', value: m[1] })],
  ];
  const CALC_SPACE = /\s+/y;
  // Comparisons give 1 or 0.
  const CALC_OPERATORS = {
    '+': (a, b) => a + b,
    '-': (a, b) => a - b,
    '*': (a, b) => a * b,
    '/': (a, b) => {
      if (b === 0) {
        throw new Error('cannot divide by zero');
      }
      return a / b;
    },
    '<': (a, b) => Number(a < b),
    '>': (a, b) => Number(a > b),
    '<=': (a, b) => Number(a <= b),
    '>=': (a, b) => Number(a >= b),
    '==': (a, b) => Number(a === b),
    '!=': (a, b) => Number(a !== b),
  };
  // How many times a value that is itself one reference is followed.
  const CALC_FOLLOW = 5;
  // A plain number, as text.
  const PLAIN_NUMBER = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/;

  /**
   * Reads the token that starts at a position.
   *
   * @param {string} source The calculation.
   * @param {number} at Where the token starts.
   * @returns {{token: object, end: number}|null} The token and where it ends, or null.
   */
  function readCalcToken(source, at) {
    for (const [re, make] of CALC_TOKENS) {
      re.lastIndex = at;
      const m = re.exec(source);
      if (m) {
        return { token: make(m), end: re.lastIndex };
      }
    }
    return null;
  }

  /**
   * Splits a calculation into tokens.
   *
   * @param {string} source The calculation.
   * @returns {object[]|null} The tokens, or null when some text is not a token.
   */
  function tokenizeCalc(source) {
    const tokens = [];
    let at = 0;
    while (at < source.length) {
      CALC_SPACE.lastIndex = at;
      if (CALC_SPACE.exec(source)) {
        at = CALC_SPACE.lastIndex;
        continue;
      }
      const read = readCalcToken(source, at);
      if (!read) {
        return null;
      }
      tokens.push(read.token);
      at = read.end;
    }
    return tokens;
  }

  /**
   * A recursive-descent reader over calculation tokens.
   */
  class CalcParser {
    /**
     * @param {object[]} tokens The tokens.
     */
    constructor(tokens) {
      this.tokens = tokens;
      this.pos = 0;
    }

    fail() {
      throw new Error('syntax');
    }

    take(value) {
      const token = this.tokens[this.pos];
      if (token?.type === 'op' && token.value === value) {
        this.pos += 1;
        return true;
      }
      return false;
    }

    expect(value) {
      if (!this.take(value)) {
        this.fail();
      }
    }

    binary(next, ops) {
      let left = next();
      while (this.tokens[this.pos]?.type === 'op' && ops.includes(this.tokens[this.pos].value)) {
        const op = this.tokens[this.pos].value;
        this.pos += 1;
        left = { op, left, right: next() };
      }
      return left;
    }

    comparison() {
      return this.binary(() => this.sum(), ['<', '>', '<=', '>=', '==', '!=']);
    }

    sum() {
      return this.binary(() => this.product(), ['+', '-']);
    }

    product() {
      return this.binary(() => this.primary(), ['*', '/']);
    }

    // A name is a function only when a bracket follows; otherwise it is a reference.
    nameOrCall(name) {
      const fn = name.toLowerCase();
      if (!Object.hasOwn(CALC_FUNCTIONS, fn) || !this.take('(')) {
        return { ref: name, which: 'current' };
      }
      const args = [];
      do {
        args.push(this.comparison());
      } while (this.take(','));
      this.expect(')');
      return { fn, args };
    }

    primary() {
      const token = this.tokens[this.pos];
      if (!token) {
        return this.fail();
      }
      this.pos += 1;
      switch (token.type) {
        case 'num':
          return { num: token.value };
        case 'ref':
          return { ref: token.name, which: token.which };
        case 'id':
          return this.nameOrCall(token.value);
        default:
          return this.operator(token.value);
      }
    }

    operator(value) {
      if (value === '(') {
        const inner = this.comparison();
        this.expect(')');
        return inner;
      }
      if (value === '-') {
        return { op: '*', left: { num: -1 }, right: this.primary() };
      }
      if (value === '+') {
        return this.primary();
      }
      return this.fail();
    }
  }

  /**
   * Reads a calculation into a tree. Numbers, + - * /, brackets, comparisons
   * (which give 1 or 0), the functions floor, ceil, round, abs, min and max, and
   * references: @{name}, @{name|max}, or a bare name, which can be typed in a
   * chat command where Roll20 would try to fill in @{name} itself.
   *
   * @param {string} text The calculation.
   * @returns {object|null} The tree, or null when the text is not a calculation.
   */
  function parseCalc(text) {
    const tokens = tokenizeCalc(String(text ?? ''));
    if (!tokens) {
      return null;
    }
    const parser = new CalcParser(tokens);
    try {
      const tree = parser.comparison();
      return parser.pos === tokens.length ? tree : null;
    } catch {
      // A parse error means the calculation is not valid: the caller reports it.
      return null;
    }
  }

  /**
   * Turns a looked-up value into a number. Nothing and an empty value count as
   * 0. A value that is itself one @{reference} is followed.
   *
   * @param {string} name The name looked up.
   * @param {'current'|'max'} which Which value.
   * @param {(name: string, which: string) => string|undefined} lookup Finds a value.
   * @returns {number} The number.
   */
  function calcNumber(name, which, lookup) {
    let value = lookup(name, which);
    for (let i = 0; i < CALC_FOLLOW; i += 1) {
      const text = String(value ?? '').trim();
      if (text === '') {
        return 0;
      }
      if (PLAIN_NUMBER.test(text)) {
        return Number(text);
      }
      const again = /^@\{([^}|]+)(?:\|(max))?\}$/.exec(text);
      if (!again) {
        break;
      }
      value = lookup(again[1].trim(), again[2] ? 'max' : 'current');
    }
    throw new Error(`"${name}" is not a number`);
  }

  /**
   * Works out a calculation tree.
   *
   * @param {object} tree Tree from parseCalc.
   * @param {(name: string, which: string) => string|undefined} lookup Finds the value of a reference.
   * @returns {number} The result.
   */
  function evaluateCalc(tree, lookup) {
    if ('num' in tree) {
      return tree.num;
    }
    if ('ref' in tree) {
      return calcNumber(tree.ref, tree.which, lookup);
    }
    if ('fn' in tree) {
      return CALC_FUNCTIONS[tree.fn](...tree.args.map((arg) => evaluateCalc(arg, lookup)));
    }
    return CALC_OPERATORS[tree.op](
      evaluateCalc(tree.left, lookup),
      evaluateCalc(tree.right, lookup)
    );
  }

  /**
   * Writes a calculated number as text: whole numbers plainly, others to four places.
   *
   * @param {number} value The number.
   * @returns {string} Text.
   */
  function calcText(value) {
    return String(Number.isInteger(value) ? value : Math.round(value * 1e4) / 1e4);
  }

  /**
   * Reads one placeholder.
   *
   * @param {string} word The word after %%.
   * @param {string|undefined} body The text after the colon.
   * @returns {Placeholder|null} What it is, or null when it is not a placeholder.
   */
  function readPlaceholder(word, body) {
    const kind = word.toLowerCase();
    if (SIMPLE.has(kind)) {
      return body === undefined ? { kind } : null;
    }
    if (body === undefined || !Object.hasOwn(PLACEHOLDER_READERS, kind)) {
      return null;
    }
    return PLACEHOLDER_READERS[kind](body);
  }

  /**
   * Splits a placeholder body at its bars, checking the part before the first.
   *
   * @param {string} body The text after the colon.
   * @returns {{first: string, rest: string[]}|null} The parts, or null when the first is not a label.
   */
  function labelParts(body) {
    const [head, ...rest] = body.split('|');
    const first = head.trim();
    return !first || BAD_LABEL.test(first) ? null : { first, rest };
  }

  /**
   * Reads the body of %%attr:name%% or %%attr:name|max%%.
   *
   * @param {string} body The text after the colon.
   * @returns {Placeholder|null} The placeholder.
   */
  function readAttrPlaceholder(body) {
    const parts = body.trim().split('|');
    const attr = parts[0].trim();
    if (!attr || /[{}]/.test(attr) || parts.length > 2) {
      return null;
    }
    if (parts.length === 2 && parts[1].trim().toLowerCase() !== 'max') {
      return null;
    }
    return { kind: 'attr', attr, which: parts.length === 2 ? 'max' : 'current' };
  }

  /**
   * Reads the body of %%pick:section%%, %%pick:section#tag%% or %%pick:section|field%%.
   *
   * @param {string} body The text after the colon.
   * @returns {Placeholder|null} The placeholder.
   */
  function readPickPlaceholder(body) {
    const parts = labelParts(body);
    if (!parts) {
      return null;
    }
    const { first, rest } = parts;
    const field = (rest[0] || '').trim();
    if (rest.length > 1 || !/^[^_#\s]+(#\w+)?$/.test(first) || (rest.length === 1 && !field)) {
      return null;
    }
    const [section, tag] = first.split('#');
    const key = tag ? `${section.toLowerCase()}#${tag}` : section.toLowerCase();
    return { kind: 'pick', key, section, field };
  }

  // Readers for placeholders that need a body, by kind.
  const PLACEHOLDER_READERS = {
    calc: (body) => {
      const tree = parseCalc(body);
      return tree ? { kind: 'calc', tree } : null;
    },
    field: (body) => {
      const name = body.trim();
      return /^[\w-]+$/.test(name) ? { kind: 'field', name } : null;
    },
    attr: readAttrPlaceholder,
    ask: (body) => {
      const parts = labelParts(body);
      return parts ? { kind: 'ask', label: parts.first, options: parts.rest } : null;
    },
    pick: readPickPlaceholder,
  };

  /**
   * Lists what a set of values asks for.
   *
   * @param {string[]} values Field values, in order.
   * @returns {{asks: {label: string, options: string[]}[], picks: {key: string, section: string}[], unknown: string[]}} What is needed and what was not understood.
   */
  function scanValues(values) {
    const asks = new Map();
    const picks = new Map();
    const unknown = new Set();
    for (const value of values) {
      for (const m of String(value ?? '').matchAll(PLACEHOLDER)) {
        const found = readPlaceholder(m[1], m[2]);
        if (!found) {
          unknown.add(m[0]);
        } else if (found.kind === 'ask') {
          // The first use of a label that gives options supplies them.
          const known = asks.get(found.label);
          if (!known || (known.options.length === 0 && found.options.length > 0)) {
            asks.set(found.label, { label: found.label, options: found.options });
          }
        } else if (found.kind === 'pick' && !picks.has(found.key)) {
          picks.set(found.key, { key: found.key, section: found.section });
        }
      }
    }
    return { asks: [...asks.values()], picks: [...picks.values()], unknown: [...unknown] };
  }

  /**
   * @typedef {object} RenderContext
   * @property {string} row The new row's ID.
   * @property {string} name The new row's name.
   * @property {string} character The target character's name.
   * @property {string} characterId The target character's ID.
   * @property {Record<string, string>} ask Answers by label.
   * @property {Record<string, string>} pick Chosen row IDs by key.
   * @property {(section: string, rowId: string, field: string) => string|undefined} [readField] Reads a field of a chosen row.
   * @property {(name: string, which: string) => string|undefined} [readAttr] Reads an attribute of the target character.
   * @property {(name: string, which: string) => string|undefined} [lookup] Finds what a reference in a calculation stands for.
   * @property {(name: string) => string|undefined} [field] Reads a field of the new row itself, as it will be written.
   */

  /**
   * Replaces the placeholders in a value. Text that is not a placeholder, and
   * placeholders with no answer, are left as they are.
   *
   * @param {string} value Field value.
   * @param {RenderContext} ctx What to replace them with.
   * @param {Set<string>} [missing] Gathers what had no answer: "ask:Label" or "pick:key".
   * @param {Set<string>} [problems] Gathers why a calculation could not be worked out.
   * @returns {string} The value with placeholders replaced.
   */
  function renderValue(value, ctx, missing, problems) {
    return String(value ?? '').replaceAll(PLACEHOLDER, (whole, word, body) => {
      const found = readPlaceholder(word, body);
      if (!found) {
        return whole;
      }
      const render = PLACEHOLDER_RENDERERS[found.kind];
      return render ? render(found, ctx, whole, missing, problems) : (ctx[found.kind] ?? '');
    });
  }

  /**
   * Wraps a renderer that can fail: the reason is gathered and the placeholder left.
   *
   * @param {(found: Placeholder, ctx: RenderContext) => string} fn The renderer.
   * @returns {Function} The wrapped renderer.
   */
  function reporting(fn) {
    return (found, ctx, whole, missing, problems) => {
      try {
        return fn(found, ctx);
      } catch (e) {
        problems?.add(e.message);
        return whole;
      }
    };
  }

  // How each placeholder kind is filled in; the plain kinds read ctx[kind].
  const PLACEHOLDER_RENDERERS = {
    ask: (found, ctx, whole, missing) => {
      if (ctx.ask && Object.hasOwn(ctx.ask, found.label)) {
        return String(ctx.ask[found.label]);
      }
      missing?.add(`ask:${found.label}`);
      return whole;
    },
    pick: (found, ctx, whole, missing) => {
      const rowId =
        ctx.pick && Object.hasOwn(ctx.pick, found.key) ? ctx.pick[found.key] : undefined;
      if (!rowId) {
        missing?.add(`pick:${found.key}`);
        return whole;
      }
      return found.field ? (ctx.readField?.(found.section, rowId, found.field) ?? '') : rowId;
    },
    attr: (found, ctx) => ctx.readAttr?.(found.attr, found.which) ?? '',
    field: reporting((found, ctx) => ctx.field?.(found.name) ?? ''),
    calc: reporting((found, ctx) =>
      calcText(evaluateCalc(found.tree, ctx.lookup || (() => undefined)))
    ),
    characterid: (found, ctx) => ctx.characterId ?? '',
  };

  /**
   * Escapes text for use inside a regular expression.
   *
   * @param {string} text Text.
   * @returns {string} Escaped text.
   */
  function escapeRegExp(text) {
    return text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  }

  /**
   * @typedef {object} AdoptSource
   * @property {string} section The row's own section.
   * @property {string} rowId The row's own ID.
   * @property {number} index The row's own position in its section.
   * @property {string} name The row's own name.
   * @property {{section: string, rowIds: string[]}[]} links Linked sections and the IDs of their rows, in sheet order.
   */

  /**
   * Makes a swapper that turns a hand-typed row's references into placeholders
   * (TEMPLATE_FORMAT.md, section 9). One swapper is used for all of a row's
   * values so the same linked row always gets the same placeholder.
   *
   * @param {AdoptSource} source The row being turned into a master.
   * @returns {{swap: (value: string, isNameField?: boolean) => string, report: () => {self: number, linked: Record<string, number>, named: number, left: string[]}}} The swapper and what it did.
   */
  function createAdopter(source) {
    const counts = { self: 0, linked: {}, named: 0 };
    const left = new Set();
    // Per linked section: which row (by position or ID) got which pick key.
    const keys = new Map();
    const linkBySection = new Map(source.links.map((l) => [l.section.toLowerCase(), l]));

    const pickFor = (link, rowKey) => {
      const lower = link.section.toLowerCase();
      if (!keys.has(lower)) {
        keys.set(lower, new Map());
      }
      const known = keys.get(lower);
      if (!known.has(rowKey)) {
        known.set(rowKey, known.size === 0 ? link.section : `${link.section}#${known.size + 1}`);
      }
      counts.linked[lower] = (counts.linked[lower] || 0) + 1;
      return `%%pick:${known.get(rowKey)}%%`;
    };

    // A linked row is one row whether a value names it by position or by ID.
    const rowKeyOf = (link, position, rowId) => {
      if (rowId) {
        const at = link.rowIds.findIndex((id) => id.toLowerCase() === rowId.toLowerCase());
        return at >= 0 ? `#${at}` : rowId.toLowerCase();
      }
      return `#${position}`;
    };

    const swap = (value, isNameField = false) => {
      let text = String(value ?? '');
      if (isNameField) {
        return text;
      }
      // References by position: repeating_<section>_$<n>_
      text = text.replaceAll(/repeating_([^_\s|{}@]+)_\$(\d+)_/gi, (whole, section, n) => {
        const lower = section.toLowerCase();
        if (lower === source.section.toLowerCase()) {
          if (Number(n) === source.index) {
            counts.self += 1;
            return `repeating_${section}_%%row%%_`;
          }
          left.add(whole);
          return whole;
        }
        const link = linkBySection.get(lower);
        if (link) {
          return `repeating_${section}_${pickFor(link, rowKeyOf(link, Number(n)))}_`;
        }
        left.add(whole);
        return whole;
      });
      // The row's own ID.
      text = text.replaceAll(new RegExp(escapeRegExp(source.rowId), 'gi'), () => {
        counts.self += 1;
        return '%%row%%';
      });
      // IDs of rows in linked sections.
      for (const link of source.links) {
        for (const rowId of link.rowIds) {
          text = text.replaceAll(new RegExp(escapeRegExp(rowId), 'gi'), () =>
            pickFor(link, rowKeyOf(link, -1, rowId))
          );
        }
      }
      // The row's own name.
      if (source.name.length >= 3) {
        text = text.replaceAll(source.name, () => {
          counts.named += 1;
          return '%%name%%';
        });
      }
      return text;
    };

    return { swap, report: () => ({ ...counts, left: [...left] }) };
  }

  // What RowForge does to sheets: making a row from a master, re-applying a
  // master, and turning an existing row into a master. Nothing here talks to
  // chat; commands.js and the public RowForge object call it.

  /**
   * @typedef {object} Master
   * @property {object} character Roll20 character that holds the master.
   * @property {import('./sheet.js').Row} row The master row.
   * @property {string} section Section name.
   * @property {string} nameField The field that holds a row's name.
   * @property {string} name The master's name.
   * @property {{name: string, skip: string[]|null, once: string[]|null, calc: Record<string, string>}} options The master's options.
   */

  /**
   * Returns the fields that can hold a row's name, most likely first.
   *
   * @returns {string[]} Field names.
   */
  function nameCandidates() {
    return splitList(getSettings().nameFields);
  }

  /**
   * Says whether a field belongs to the template format and not to the sheet.
   *
   * @param {string} field Field name.
   * @returns {boolean} True when it is never copied.
   */
  function isReserved(field) {
    return field.toLowerCase().startsWith(RESERVED_FIELD_PREFIX);
  }

  /**
   * Reads a master's options from its row.
   *
   * @param {import('./sheet.js').Row} row Master row.
   * @returns {{name: string, skip: string[]|null, once: string[]|null}} Options, with defaults filled in.
   */
  function readMasterOptions(row) {
    const raw = parseRecord(fieldValue(row, MASTER_FIELD)) || {};
    return {
      name:
        typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : DEFAULT_NAME_PATTERN,
      skip: Array.isArray(raw.skip) ? splitList(raw.skip) : null,
      once: Array.isArray(raw.once) ? splitList(raw.once) : null,
      calc: readCalc(raw.calc),
    };
  }

  /**
   * Reads the "calc" option: for each field named, the text the master gives it
   * in place of what its row holds.
   *
   * @param {unknown} raw Stored value.
   * @returns {Record<string, string>} Text by field name.
   */
  function readCalc(raw) {
    const calc = {};
    if (isRecord(raw)) {
      for (const [field, text] of Object.entries(raw)) {
        if (/^[\w-]+$/.test(field) && typeof text === 'string' && text !== '') {
          calc[field] = text;
        }
      }
    }
    return calc;
  }

  /**
   * Writes one attribute of a row. A new attribute is created empty first and
   * then set, because the sheet's workers do not run for createObj.
   *
   * @param {string} charId Character ID.
   * @param {import('./sheet.js').Row|{section: string, id: string, fields: Map}} row Row, or the outline of a new one.
   * @param {string} field Field name.
   * @param {{current?: string, max?: string}} values What to write.
   * @param {boolean} [quiet=false] Write without running the sheet's workers.
   * @returns {void}
   */
  function writeField(charId, row, field, values, quiet = false) {
    let attr = row.fields.get(field);
    if (!attr) {
      attr = createObj('attribute', {
        _characterid: charId,
        name: `repeating_${row.section}_${row.id}_${field}`,
        current: '',
        max: '',
      });
      if (!attr) {
        return;
      }
      row.fields.set(field, attr);
    }
    if (quiet || typeof attr.setWithWorker !== 'function') {
      attr.set(values);
    } else {
      attr.setWithWorker(values);
    }
  }

  /**
   * Changes a master's options.
   *
   * @param {Master} master Master.
   * @param {{name?: string, skip?: string[]|null, once?: string[]|null, calc?: Record<string, string>}} changes New values; a null list goes back to the Mod's own.
   * @returns {void}
   */
  function writeMasterOptions(master, changes) {
    const next = { ...master.options, ...changes };
    const stored = { v: FORMAT_VERSION };
    if (next.name && next.name !== DEFAULT_NAME_PATTERN) {
      stored.name = next.name;
    }
    if (Array.isArray(next.skip)) {
      stored.skip = next.skip;
    }
    if (Array.isArray(next.once)) {
      stored.once = next.once;
    }
    next.calc = readCalc(next.calc);
    if (Object.keys(next.calc).length) {
      stored.calc = next.calc;
    }
    writeField(
      master.character.id,
      master.row,
      MASTER_FIELD,
      { current: JSON.stringify(stored) },
      true
    );
    forgetAttrs(master.character.id);
    master.options = next;
  }

  /**
   * Splits "Character|section|Row" into its parts.
   *
   * @param {string|object} ref Reference text, or an object with the parts.
   * @returns {{character: string, section: string, row: string}} Parts (empty when missing).
   */
  function parseRowRef(ref) {
    if (isRecord(ref)) {
      return {
        character: toText(ref.character),
        section: toText(ref.section),
        row: toText(ref.row),
      };
    }
    const text = toText(ref);
    const first = text.indexOf('|');
    const second = first < 0 ? -1 : text.indexOf('|', first + 1);
    if (second < 0) {
      return { character: '', section: '', row: '' };
    }
    return {
      character: text.slice(0, first).trim(),
      section: text.slice(first + 1, second).trim(),
      row: text.slice(second + 1).trim(),
    };
  }

  /**
   * Finds a row from a reference.
   *
   * @param {string|object} ref "Character|section|Row", by names or IDs.
   * @returns {{character?: object, row?: import('./sheet.js').Row, error?: string}} The row, or which part was not found.
   */
  function resolveRow(ref) {
    const parts = parseRowRef(ref);
    if (!parts.character || !parts.section || !parts.row) {
      return { error: 'badRef' };
    }
    const character = findCharacter(parts.character);
    if (!character) {
      return { error: 'noCharacter' };
    }
    const row = findRow(character.id, parts.section, parts.row, nameCandidates());
    return row ? { character, row } : { character, error: 'noRow' };
  }

  /**
   * Builds a master from its row.
   *
   * @param {object} character Roll20 character.
   * @param {import('./sheet.js').Row} row Master row.
   * @returns {Master} Master.
   */
  function toMaster(character, row) {
    const nameField = nameFieldOf(row, nameCandidates());
    return {
      character,
      row,
      section: row.section,
      nameField,
      name: nameField ? toText(fieldValue(row, nameField)) : '',
      options: readMasterOptions(row),
    };
  }

  /**
   * Finds a master from a reference.
   *
   * @param {string|object} ref "Character|section|Row", by names or IDs.
   * @returns {{master?: Master, error?: string}} The master, or why not.
   */
  function resolveMaster(ref) {
    const found = resolveRow(ref);
    if (found.error) {
      return { error: found.error };
    }
    const master = toMaster(found.character, found.row);
    return master.nameField ? { master } : { error: 'noNameField' };
  }

  /**
   * Lists the masters on the template character: its rows whose name starts
   * with the master prefix.
   *
   * @returns {{character?: object, masters: Master[]}} The template character and its masters.
   */
  function listMasters() {
    const settings = getSettings();
    const character = findCharacter(settings.template);
    if (!character) {
      return { masters: [] };
    }
    const prefix = settings.masterPrefix.toLowerCase();
    const candidates = nameCandidates();
    const sections = new Set();
    for (const attr of findObjs({ _type: 'attribute', _characterid: character.id })) {
      const parts = parseRowAttr(attr.get('name'));
      if (parts) {
        sections.add(parts.section.toLowerCase());
      }
    }
    const masters = [];
    for (const section of [...sections].sort()) {
      for (const row of listRows(character.id, section)) {
        const name = rowName(row, candidates);
        if (name?.toLowerCase().startsWith(prefix)) {
          masters.push(toMaster(character, row));
        }
      }
    }
    return { character, masters };
  }

  /**
   * Returns the test for fields a master does not copy.
   *
   * @param {Master} master Master.
   * @returns {(field: string) => boolean} True when a field is left to the sheet.
   */
  function skipTest(master) {
    const matches = globMatcher(master.options.skip ?? splitList(getSettings().skipFields));
    return (field) => isReserved(field) || (field !== master.nameField && matches(field));
  }

  /**
   * Returns the test for fields a master writes when a row is made and never
   * again: what the sheet goes on to calculate for itself.
   *
   * @param {Master} master Master.
   * @returns {(field: string) => boolean} True when a field is written once only.
   */
  function onceTest(master) {
    const matches = globMatcher(master.options.once ?? splitList(getSettings().onceFields));
    return (field) => field !== master.nameField && matches(field);
  }

  /**
   * Lists the fields of a master that are written once only.
   *
   * @param {Master} master Master.
   * @returns {string[]} Field names.
   */
  function onceFields(master) {
    const once = onceTest(master);
    return masterFields(master)
      .map(({ field }) => field)
      .filter(once);
  }

  /**
   * Lists the fields a master copies, as typed.
   *
   * @param {Master} master Master.
   * @returns {{field: string, current: string, max: string}[]} Fields in sheet order.
   */
  function masterFields(master) {
    const skipped = skipTest(master);
    const fields = [];
    for (const [field, attr] of master.row.fields) {
      if (!skipped(field)) {
        fields.push({
          field,
          current: String(attr.get('current') ?? ''),
          max: String(attr.get('max') ?? ''),
        });
      }
    }
    // What the master's options give a field wins over what its row holds, so
    // the sheet may overwrite the row's own copy without harm.
    for (const [name, text] of Object.entries(master.options.calc || {})) {
      const known = fields.find((f) => f.field.toLowerCase() === name.toLowerCase());
      if (known) {
        if (known.field !== master.nameField) {
          known.current = text;
        }
      } else if (!skipped(name)) {
        fields.push({ field: name, current: text, max: '' });
      }
    }
    return fields;
  }

  /**
   * Moves every calculation typed into a field of the master's row into the
   * master's options, where the sheet cannot overwrite it.
   *
   * @param {Master} master Master.
   * @returns {string[]} The fields moved.
   */
  function storeCalcs(master) {
    const calc = { ...master.options.calc };
    const moved = [];
    for (const [field, attr] of master.row.fields) {
      const text = String(attr.get('current') ?? '');
      if (field !== master.nameField && !isReserved(field) && /%%(calc|field):/i.test(text)) {
        calc[field] = text;
        moved.push(field);
      }
    }
    if (moved.length) {
      writeMasterOptions(master, { calc });
    }
    return moved;
  }

  /**
   * Lists the fields of a master that are left to the sheet.
   *
   * @param {Master} master Master.
   * @returns {string[]} Field names.
   */
  function skippedFields(master) {
    const skipped = skipTest(master);
    return [...master.row.fields.keys()].filter((field) => !isReserved(field) && skipped(field));
  }

  /**
   * Lists what must be answered before a master can make a row.
   *
   * @param {Master} master Master.
   * @param {boolean} [named=false] The row's name is already given, so the name pattern asks nothing.
   * @returns {{asks: {label: string, options: string[]}[], picks: {key: string, section: string}[], unknown: string[]}} What is needed.
   */
  function requirements(master, named = false) {
    const values = [];
    if (!named) {
      values.push(master.options.name);
    }
    for (const { field, current, max } of masterFields(master)) {
      if (field !== master.nameField) {
        values.push(current, max);
      }
    }
    return scanValues(values);
  }

  /**
   * Builds what placeholders are replaced with for one target row.
   *
   * @param {object} target Target character.
   * @param {string} rowId The row's ID.
   * @param {{name?: string, ask?: Record<string, string>, pick?: Record<string, string>}} answers Answers.
   * @returns {import('./template.js').RenderContext} Context.
   */
  function contextFor(target, rowId, answers) {
    const candidates = nameCandidates();
    const readAttr = (name, which) => attrValue(target.id, name, which);
    return {
      readAttr,
      // Until the row's own fields are known (computeFields), a reference in a
      // calculation is an attribute of the character.
      lookup: readAttr,
      row: rowId,
      name: answers.name ?? '',
      character: target.get('name') || '',
      characterId: target.id,
      ask: answers.ask || {},
      pick: answers.pick || {},
      readField: (section, pickedId, field) => {
        const picked = getRow(target.id, section, pickedId);
        if (!picked) {
          return '';
        }
        const value = fieldValue(picked, field);
        // "name" reads the row's name whatever its name field is called.
        return value === undefined && field.toLowerCase() === 'name'
          ? rowName(picked, candidates)
          : (value ?? '');
      },
    };
  }

  /**
   * Works out every field of a row from its master.
   *
   * @param {Master} master Master.
   * @param {import('./template.js').RenderContext} ctx Context, with the row's name set.
   * @param {import('./sheet.js').Row} [existing] The row as it is now, when re-applying.
   * @returns {{fields: {field: string, current: string, max: string}[], missing: string[], problems: string[]}} Values to write, what had no answer, and calculations that failed.
   */
  function computeFields(master, ctx, existing) {
    const missing = new Set();
    const problems = new Set();
    const source = masterFields(master);
    // In a calculation @{name} is first a field of the row itself, as the sheet
    // reads it: the row's present value when re-applying, otherwise what the
    // master gives that field. Failing that it is an attribute of the character.
    const byName = new Map(source.map((f) => [f.field.toLowerCase(), f]));
    const worked = new Map();
    const busy = new Set();
    const rowField = (name) => {
      const key = name.toLowerCase();
      const present = existing ? fieldValue(existing, name) : undefined;
      if (present !== undefined) {
        return present;
      }
      const own = byName.get(key);
      if (!own) {
        return undefined;
      }
      if (own.field === master.nameField) {
        return ctx.name;
      }
      if (!worked.has(key)) {
        if (busy.has(key)) {
          throw new Error(`"${name}" refers to itself`);
        }
        busy.add(key);
        try {
          worked.set(key, renderValue(own.current, ctx, missing, problems));
        } finally {
          busy.delete(key);
        }
      }
      return worked.get(key);
    };
    const readAttr = ctx.readAttr || (() => undefined);
    ctx.field = (name) => rowField(name);
    ctx.lookup = (name, which) => {
      const own = which === 'max' ? undefined : rowField(name);
      return own === undefined ? readAttr(name, which) : own;
    };
    const fields = source.map(({ field, current, max }) =>
      field === master.nameField
        ? { field, current: ctx.name, max: '' }
        : {
            field,
            current: renderValue(current, ctx, missing, problems),
            max: renderValue(max, ctx, missing, problems),
          }
    );
    return { fields, missing: [...missing], problems: [...problems] };
  }

  /**
   * Checks that every chosen row exists on the target.
   *
   * @param {object} target Target character.
   * @param {{key: string, section: string}[]} picks Picks the master needs.
   * @param {Record<string, string>} chosen Chosen row IDs by key.
   * @returns {string[]} Keys whose row was not found.
   */
  function badPicks(target, picks, chosen) {
    return picks
      .filter(({ key, section }) => {
        const rowId = ownValue(chosen, key);
        return rowId && !getRow(target.id, section, rowId);
      })
      .map(({ key }) => key);
  }

  /**
   * Builds the tracking record kept on a row.
   *
   * @param {Master} master Master.
   * @param {{name: string, ask: Record<string, string>, pick: Record<string, string>}} answers Answers used.
   * @param {Record<string, string>} applied Hashes of what was written.
   * @param {boolean} attached Whether the row existed before.
   * @returns {object} Tracking record.
   */
  function trackingRecord(master, answers, applied, attached) {
    return {
      v: FORMAT_VERSION,
      by: `${SCRIPT_NAME} ${SCRIPT_VERSION}`,
      master: {
        character: master.character.get('name') || '',
        characterId: master.character.id,
        section: master.section,
        row: master.row.id,
        name: master.name,
      },
      name: answers.name,
      ask: answers.ask,
      pick: answers.pick,
      applied,
      attached,
    };
  }

  /**
   * Keeps only the answers a master uses, so stray ones are not stored.
   *
   * @param {{asks: {label: string}[], picks: {key: string}[]}} needs What the master needs.
   * @param {{ask?: Record<string, string>, pick?: Record<string, string>}} answers Answers given.
   * @returns {{ask: Record<string, string>, pick: Record<string, string>}} The answers used.
   */
  function usedAnswers(needs, answers) {
    const ask = {};
    const pick = {};
    for (const { label } of needs.asks) {
      if (answers.ask && Object.hasOwn(answers.ask, label)) {
        ask[label] = String(answers.ask[label]);
      }
    }
    for (const { key } of needs.picks) {
      const chosen = ownValue(answers.pick, key);
      if (chosen) {
        pick[key] = String(chosen);
      }
    }
    return { ask, pick };
  }

  /**
   * Makes a new row on a character from a master.
   *
   * @param {Master} master Master.
   * @param {object} target Target character.
   * @param {{name?: string, ask?: Record<string, string>, pick?: Record<string, string>}} [answers] Answers.
   * @returns {{ok: boolean, error?: string, missing?: string[], badPicks?: string[], rowId?: string, name?: string, written?: number, unknown?: string[]}} Result.
   */
  function createRow(master, target, answers = {}) {
    const given = toText(answers.name);
    const needs = requirements(master, !!given);
    const used = usedAnswers(needs, answers);
    const bad = badPicks(target, needs.picks, used.pick);
    if (bad.length) {
      return { ok: false, error: 'badPick', badPicks: bad };
    }
    const rowId = newRowId();
    const ctx = contextFor(target, rowId, { ...used, name: '' });
    const nameMissing = new Set();
    const nameProblems = new Set();
    ctx.name = given || renderValue(master.options.name, ctx, nameMissing, nameProblems).trim();
    const { fields, missing, problems } = computeFields(master, ctx);
    const allMissing = [...new Set([...nameMissing, ...missing])];
    if (allMissing.length) {
      return { ok: false, error: 'missing', missing: allMissing };
    }
    const allProblems = [...new Set([...nameProblems, ...problems])];
    if (allProblems.length) {
      return { ok: false, error: 'badCalc', problems: allProblems };
    }
    if (!ctx.name) {
      return { ok: false, error: 'noName' };
    }
    const row = { section: master.section, id: rowId, fields: new Map() };
    const applied = {};
    for (const { field, current, max } of fields) {
      const values = { current };
      applied[field] = hashKey(current);
      if (max !== '') {
        values.max = max;
        applied[`${field}|max`] = hashKey(max);
      }
      writeField(target.id, row, field, values);
    }
    const record = trackingRecord(master, { ...used, name: ctx.name }, applied, false);
    writeField(target.id, row, TRACK_FIELD, { current: JSON.stringify(record) }, true);
    forgetAttrs(target.id);
    return { ok: true, rowId, name: ctx.name, written: fields.length, unknown: needs.unknown };
  }

  /**
   * Reads the tracking record of a row.
   *
   * @param {import('./sheet.js').Row} row Row.
   * @returns {object|null} Tracking record, or null when the row was not made from a master.
   */
  function readTracking(row) {
    const record = parseRecord(fieldValue(row, TRACK_FIELD));
    return record && isRecord(record.master) ? record : null;
  }

  /**
   * Finds the master a tracking record names: the character by ID then by name,
   * the row by ID then by name.
   *
   * @param {object} tracking Tracking record.
   * @returns {Master|null} Master, or null when it is gone.
   */
  function masterOf(tracking) {
    const ref = tracking.master;
    const character = findCharacter(ref.characterId) || findCharacter(ref.character);
    if (!character) {
      return null;
    }
    const candidates = nameCandidates();
    const row =
      findRow(character.id, ref.section, ref.row, candidates) ||
      findRow(character.id, ref.section, ref.name, candidates);
    const master = row ? toMaster(character, row) : null;
    return master?.nameField ? master : null;
  }

  /**
   * Lists every row made from a master, in the whole game.
   *
   * @param {Master} [master] Only rows made from this master.
   * @returns {{character: object, row: import('./sheet.js').Row, tracking: object}[]} Rows.
   */
  function trackedRows(master) {
    const suffix = `_${TRACK_FIELD}`;
    const found = [];
    for (const attr of findObjs({ _type: 'attribute' })) {
      const name = String(attr.get('name') || '');
      if (!name.toLowerCase().endsWith(suffix)) {
        continue;
      }
      const parts = parseRowAttr(name);
      const character = parts && getObj('character', attr.get('_characterid'));
      const row = character && getRow(character.id, parts.section, parts.rowId);
      const tracking = row && parts.field.toLowerCase() === TRACK_FIELD && readTracking(row);
      if (!tracking) {
        continue;
      }
      if (master) {
        const ref = tracking.master;
        const sameRow = toText(ref.row).toLowerCase() === master.row.id.toLowerCase();
        const sameName =
          toText(ref.name).toLowerCase() === master.name.toLowerCase() &&
          toText(ref.section).toLowerCase() === master.section.toLowerCase() &&
          (ref.characterId === master.character.id ||
            toText(ref.character) === master.character.get('name'));
        if (!sameRow && !sameName) {
          continue;
        }
      }
      found.push({ character, row, tracking });
    }
    return found;
  }

  /**
   * Decides what a re-apply does with one value of one field: leave it (it
   * already holds the master's text), write it, or keep a hand-made change.
   *
   * @param {import('./sheet.js').Row} row The row.
   * @param {string} field Field name.
   * @param {'current'|'max'} which Which value.
   * @param {string} value The master's text for it.
   * @param {Record<string, string>} applied Hashes of what was last written; updated here.
   * @param {boolean} force Overwrite hand-made changes.
   * @returns {'same'|'write'|'keep'|'skip'} What to do.
   */
  function compareValue(row, field, which, value, applied, force) {
    const key = which === 'max' ? `${field}|max` : field;
    const now = fieldValue(row, field, which);
    if (which === 'max' && value === '' && !now) {
      return 'skip';
    }
    if (now === value) {
      applied[key] = hashKey(value);
      return 'same';
    }
    if (force || !now || applied[key] === hashKey(now)) {
      applied[key] = hashKey(value);
      return 'write';
    }
    return 'keep';
  }

  /**
   * Works out, field by field, what a re-apply writes and keeps.
   *
   * @param {Master} master Master.
   * @param {import('./sheet.js').Row} row The row.
   * @param {{field: string, current: string, max: string}[]} fields The master's text for each field.
   * @param {Record<string, string>} applied Hashes of what was last written; updated here.
   * @param {boolean} force Overwrite hand-made changes.
   * @returns {{writes: {field: string, values: object}[], written: string[], kept: string[], same: number}} The plan.
   */
  function planReapply(master, row, fields, applied, force) {
    const plan = { writes: [], written: [], kept: [], same: 0 };
    const once = onceTest(master);
    for (const { field, current, max } of fields.filter(({ field: f }) => !once(f))) {
      const values = {};
      for (const [which, value] of [
        ['current', current],
        ['max', max],
      ]) {
        const key = which === 'max' ? `${field}|max` : field;
        const action = compareValue(row, field, which, value, applied, force);
        if (action === 'same') {
          plan.same += 1;
        } else if (action === 'write') {
          values[which] = value;
          plan.written.push(key);
        } else if (action === 'keep') {
          plan.kept.push(key);
        }
      }
      if (Object.keys(values).length) {
        plan.writes.push({ field, values });
      }
    }
    return plan;
  }

  /**
   * Pushes a master's current text to a row made from it. Fields changed by
   * hand since they were last written are left alone unless forced.
   *
   * @param {object} character The row's character.
   * @param {import('./sheet.js').Row} row The row.
   * @param {{preview?: boolean, force?: boolean}} [options] Preview only; overwrite hand-made changes.
   * @returns {{ok: boolean, error?: string, missing?: string[], written?: string[], kept?: string[], same?: number, name?: string}} Result.
   */
  function reapplyRow(character, row, { preview = false, force = false } = {}) {
    const tracking = readTracking(row);
    if (!tracking) {
      return { ok: false, error: 'notTracked' };
    }
    const master = masterOf(tracking);
    if (!master) {
      return { ok: false, error: 'noMaster', name: toText(tracking.name) };
    }
    const ctx = contextFor(character, row.id, {
      name: toText(tracking.name),
      ask: isRecord(tracking.ask) ? tracking.ask : {},
      pick: isRecord(tracking.pick) ? tracking.pick : {},
    });
    const { fields, missing, problems } = computeFields(master, ctx, row);
    if (missing.length) {
      return { ok: false, error: 'missing', missing, name: ctx.name };
    }
    if (problems.length) {
      return { ok: false, error: 'badCalc', problems, name: ctx.name };
    }
    const applied = isRecord(tracking.applied) ? { ...tracking.applied } : {};
    const { writes, written, kept, same } = planReapply(master, row, fields, applied, force);
    if (!preview) {
      for (const { field, values } of writes) {
        writeField(character.id, row, field, values);
      }
      const record = { ...tracking, applied, by: `${SCRIPT_NAME} ${SCRIPT_VERSION}` };
      record.master = trackingRecord(master, {}, {}, false).master;
      writeField(character.id, row, TRACK_FIELD, { current: JSON.stringify(record) }, true);
      forgetAttrs(character.id);
    }
    return { ok: true, written, kept, same, name: ctx.name };
  }

  /**
   * Links an existing row to a master, so the master can be re-applied to it.
   * Nothing but the tracking record is written.
   *
   * @param {Master} master Master.
   * @param {object} character The row's character.
   * @param {import('./sheet.js').Row} row The row.
   * @param {{ask?: Record<string, string>, pick?: Record<string, string>}} [answers] Answers.
   * @returns {{ok: boolean, error?: string, missing?: string[], badPicks?: string[], name?: string}} Result.
   */
  function attachRow(master, character, row, answers = {}) {
    if (row.section.toLowerCase() !== master.section.toLowerCase()) {
      return { ok: false, error: 'wrongSection' };
    }
    const name = rowName(row, nameCandidates());
    const needs = requirements(master, true);
    const used = usedAnswers(needs, answers);
    const bad = badPicks(character, needs.picks, used.pick);
    if (bad.length) {
      return { ok: false, error: 'badPick', badPicks: bad };
    }
    const missing = [
      ...needs.asks
        .filter(({ label }) => !Object.hasOwn(used.ask, label))
        .map((a) => `ask:${a.label}`),
      ...needs.picks.filter(({ key }) => !ownValue(used.pick, key)).map((p) => `pick:${p.key}`),
    ];
    if (missing.length) {
      return { ok: false, error: 'missing', missing };
    }
    const record = trackingRecord(master, { ...used, name }, {}, true);
    writeField(character.id, row, TRACK_FIELD, { current: JSON.stringify(record) }, true);
    forgetAttrs(character.id);
    return { ok: true, name };
  }

  /**
   * Stops tracking a row. The row itself is left as it is.
   *
   * @param {object} character The row's character.
   * @param {import('./sheet.js').Row} row The row.
   * @returns {boolean} True when it was tracked.
   */
  function forgetRow(character, row) {
    const attr = row.fields.get(TRACK_FIELD);
    if (!attr) {
      return false;
    }
    attr.remove();
    forgetAttrs(character.id);
    return true;
  }

  /**
   * Deletes a row that was made from a master. Rows that were only linked, and
   * rows RowForge knows nothing about, are never deleted.
   *
   * @param {object} character The row's character.
   * @param {import('./sheet.js').Row} row The row.
   * @returns {{ok: boolean, error?: string, name?: string}} Result.
   */
  function deleteRow(character, row) {
    const tracking = readTracking(row);
    if (!tracking) {
      return { ok: false, error: 'notTracked' };
    }
    if (tracking.attached) {
      return { ok: false, error: 'attached' };
    }
    const name = rowName(row, nameCandidates());
    removeRow(character.id, row.section, row.id);
    return { ok: true, name };
  }

  /**
   * Turns an existing row into a master on the template character, swapping its
   * references by position for placeholders (TEMPLATE_FORMAT.md, section 9).
   *
   * @param {object} sourceCharacter The row's character.
   * @param {import('./sheet.js').Row} sourceRow The row to copy.
   * @param {object} template The template character.
   * @param {string} masterName The new master's name.
   * @param {string[]} [links] Sections whose references become picks.
   * @returns {{ok: boolean, error?: string, master?: Master, report?: object}} Result.
   */
  function adoptRow(sourceCharacter, sourceRow, template, masterName, links = []) {
    const candidates = nameCandidates();
    const nameField = nameFieldOf(sourceRow, candidates);
    if (!nameField) {
      return { ok: false, error: 'noNameField' };
    }
    if (findRow(template.id, sourceRow.section, masterName, candidates)) {
      return { ok: false, error: 'masterExists' };
    }
    const index = listRows(sourceCharacter.id, sourceRow.section).findIndex(
      (row) => row.id === sourceRow.id
    );
    const adopter = createAdopter({
      section: sourceRow.section,
      rowId: sourceRow.id,
      index,
      name: toText(fieldValue(sourceRow, nameField)),
      links: links.map((section) => ({
        section,
        rowIds: listRows(sourceCharacter.id, section).map((row) => row.id),
      })),
    });
    const skipped = globMatcher(splitList(getSettings().skipFields));
    const row = { section: sourceRow.section, id: newRowId(), fields: new Map() };
    let copied = 0;
    for (const [field, attr] of sourceRow.fields) {
      if (isReserved(field) || (field !== nameField && skipped(field))) {
        continue;
      }
      const values =
        field === nameField
          ? { current: masterName }
          : { current: adopter.swap(String(attr.get('current') ?? '')) };
      const max = String(attr.get('max') ?? '');
      if (max !== '' && field !== nameField) {
        values.max = adopter.swap(max);
      }
      writeField(template.id, row, field, values);
      copied += 1;
    }
    forgetAttrs(template.id);
    const made = getRow(template.id, row.section, row.id);
    return {
      ok: true,
      master: toMaster(template, made),
      report: { ...adopter.report(), copied },
    };
  }

  // Chat menus: the main menu, a master's page, the rows made and the settings.

  // Every sub-command with its help key, for the menu's help and the handout.
  const COMMAND_LIST = [
    ['', 'menu'],
    ['masters --to <character>', 'masters'],
    ['master --master <master>', 'master'],
    ['master --master <master> --calc <field>|<text>', 'masterCalc'],
    ['create --master <master> --to <character>', 'create'],
    ['rows', 'rows'],
    ['reapply --master <master>', 'reapply'],
    ['reapply --row <row> --preview', 'reapplyPreview'],
    ['reapply --all --force', 'reapplyForce'],
    ['adopt --row <row> --as <name> --link <sections>', 'adopt'],
    ['attach --master <master> --row <row>', 'attach'],
    ['forget --row <row>', 'forget'],
    ['delete --row <row> --confirm yes', 'delete'],
    ['settings', 'settings'],
    ['set <setting> <value>', 'set'],
    ['help', 'help'],
  ];

  /**
   * Writes a row reference by IDs, for use in a button.
   *
   * @param {object} character Roll20 character.
   * @param {{section: string, id: string}} row Row.
   * @returns {string} "characterId|section|rowId".
   */
  function refOf(character, row) {
    return `${character.id}|${row.section}|${row.id}`;
  }

  /**
   * Makes text safe inside a roll query that sits in a button link. A * becomes
   * an entity too: Roll20 reads a pair of them in a chat message as italics, so
   * "*_name, *_item" arrived as "<em>_name, </em>_item".
   *
   * @param {string} text Text.
   * @returns {string} Safe text.
   */
  function queryText(text) {
    return String(text).replaceAll(/[{}*]/g, (c) => `&#${c.codePointAt(0)};`);
  }

  /**
   * Builds the command a master's Create button sends for one target, with a
   * Roll20 prompt for each thing the master asks.
   *
   * @param {import('./forge.js').Master} master Master.
   * @param {object} target Target character.
   * @returns {{command?: string, blocked?: string}} The command, or the section the target has no rows in.
   */
  function createCommand(master, target) {
    const lang = getLang();
    const needs = requirements(master);
    const candidates = nameCandidates();
    let command = `${COMMAND} create --master ${refOf(master.character, master.row)} --to ${target.id}`;
    for (const { label, options } of needs.asks) {
      const list = options.length ? `|${options.map(queryText).join('|')}` : '';
      command += ` --a ${label}|?{${queryText(label)}${list}}`;
    }
    for (const { key, section } of needs.picks) {
      const rows = listRows(target.id, section);
      if (rows.length === 0) {
        return { blocked: section };
      }
      if (rows.length === 1) {
        // Roll20 shows a one-option query as a text box, so the only row is used.
        command += ` --p ${key}|${rows[0].id}`;
        continue;
      }
      const choices = rows
        .map((row) => `${escapeQueryLabel(rowName(row, candidates) || row.id)},${row.id}`)
        .join('|');
      const tag = key.includes('#') ? ` ${key.slice(key.indexOf('#'))}` : '';
      command += ` --p ${key}|?{${queryText(t('prompts.pick', lang, { section }))}${tag}|${choices}}`;
    }
    return { command };
  }

  /**
   * Builds the Create buttons of every master for one target, grouped by
   * section. Every section's buttons share one width and height.
   *
   * @param {import('./forge.js').Master[]} masters Masters.
   * @param {object} target Target character.
   * @returns {string} HTML.
   */
  function masterButtons(masters, target) {
    const lang = getLang();
    const sections = new Map();
    for (const master of masters) {
      const { command, blocked } = createCommand(master, target);
      const details = buildSecondaryButton(
        t('buttons.details', lang),
        `${COMMAND} master --master ${refOf(master.character, master.row)}`
      );
      // A master that cannot make a row here keeps its Create slot free and says why.
      const create = blocked ? null : buildButton(t('buttons.create', lang), command);
      const noteHtml = blocked
        ? escapeForChat(t('messages.noRowsToPick', lang, { section: blocked }))
        : '';
      if (!sections.has(master.section)) {
        sections.set(master.section, []);
      }
      sections
        .get(master.section)
        .push({ label: master.name, noteHtml, buttons: [create, details] });
    }
    const lines = rowButtonLines([...sections.values()].flat(), 2);
    const parts = [];
    for (const [section, rows] of sections) {
      parts.push(
        buildNote(t('labels.section', lang, { section })),
        buildButtonRows(rows, { columns: 2, lines })
      );
    }
    return parts.join('');
  }

  /**
   * Shows the main menu: the masters, with a Create button for each target.
   *
   * @param {string} playerId Who asked.
   * @param {object[]} targets Target characters (from --to or the selected tokens).
   * @returns {void}
   */
  function showMenu(playerId, targets) {
    const lang = getLang();
    const { character, masters } = listMasters();
    const body = [];
    if (!character) {
      body.push(
        `<div>${escapeForChat(t('messages.noTemplate', lang))}</div>`,
        buildButtonGrid(
          [buildButton(t('buttons.useSelected', lang), `${COMMAND} set template selected`)],
          1
        )
      );
    } else {
      body.push(buildRow(t('labels.template', lang), escapeForChat(character.get('name'))));
      if (masters.length === 0) {
        body.push(
          `<div>${escapeForChat(t('messages.noMasters', lang, { character: character.get('name'), prefix: getSettings().masterPrefix }))}</div>`
        );
      } else if (targets.length === 0) {
        body.push(
          `<div>${escapeForChat(t('messages.selectTarget', lang))}</div>`,
          buildButtonRows(
            masters.map((master) => ({
              label: `${master.name} (${master.section})`,
              buttons: [
                buildSecondaryButton(
                  t('buttons.details', lang),
                  `${COMMAND} master --master ${refOf(master.character, master.row)}`
                ),
              ],
            }))
          )
        );
      }
      for (const target of targets) {
        body.push(
          buildSectionLabel(t('labels.createOn', lang, { character: target.get('name') })),
          masterButtons(masters, target)
        );
      }
    }
    body.push(
      buildDivider(),
      buildButtonGrid([
        buildSecondaryButton(t('buttons.rows', lang), `${COMMAND} rows`),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
        buildSecondaryButton(t('buttons.refresh', lang), COMMAND),
        buildSecondaryButton(t('buttons.help', lang), `${COMMAND} help`),
      ])
    );
    whisper(playerId, SCRIPT_NAME, body);
  }

  /**
   * Shows one master: what it copies, what it asks, its options and its rows.
   *
   * @param {string} playerId Who asked.
   * @param {import('./forge.js').Master} master Master.
   * @returns {void}
   */
  function showMaster(playerId, master) {
    const lang = getLang();
    const ref = refOf(master.character, master.row);
    const needs = requirements(master);
    const skipped = skippedFields(master);
    const made = trackedRows(master);
    const list = (items) => (items.length ? escapeForChat(items.join(', ')) : '—');
    const body = [
      buildRow(t('labels.template', lang), escapeForChat(master.character.get('name'))),
      buildRow(t('labels.sectionName', lang), escapeForChat(master.section)),
      buildRow(t('labels.fieldsCopied', lang), String(masterFields(master).length)),
      buildRow(t('labels.rowsMade', lang), String(made.length)),
      buildSectionLabel(t('labels.asks', lang)),
      `<div>${t('labels.askList', lang)}: ${list(needs.asks.map((a) => a.label))}</div>`,
      `<div>${t('labels.pickList', lang)}: ${list(needs.picks.map((p) => p.key))}</div>`,
    ];
    if (needs.unknown.length) {
      body.push(
        `<div>${escapeForChat(t('messages.unknown', lang))} ${list(needs.unknown.map((u) => truncate(u, 40)))}</div>`
      );
    }
    body.push(
      buildSectionLabel(t('labels.naming', lang)),
      `<div>${escapeForChat(master.options.name)}</div>`
    );
    const nameButtons = [
      buildSecondaryButton(
        t('buttons.nameAsk', lang),
        `${COMMAND} master --master ${ref} --name ${DEFAULT_NAME_PATTERN}`
      ),
      ...needs.picks
        .filter((p) => !p.key.includes('#'))
        .map((p) =>
          buildSecondaryButton(
            t('buttons.nameFromPick', lang, { section: p.section }),
            `${COMMAND} master --master ${ref} --name %%pick:${p.section}|name%%`
          )
        ),
    ];
    body.push(
      buildButtonGrid(nameButtons, 1),
      buildSectionLabel(t('labels.calc', lang)),
      ...(Object.keys(master.options.calc).length
        ? Object.entries(master.options.calc).map(
            ([field, text]) =>
              `<div style="font-size:0.9em"><b>${escapeForChat(field)}</b>: ${escapeForChat(truncate(text, 120))}</div>`
          )
        : [buildNote(t('messages.calcNone', lang))]),
      buildSectionLabel(t('labels.once', lang)),
      `<div style="font-size:0.9em">${list(onceFields(master))}</div>`,
      buildNote(t(master.options.once ? 'messages.listOwn' : 'messages.onceDefault', lang)),
      buildSectionLabel(t('labels.skipped', lang)),
      `<div style="font-size:0.9em">${list(skipped)}</div>`,
      buildNote(t(master.options.skip ? 'messages.listOwn' : 'messages.skipDefault', lang)),
      buildDivider(),
      buildButtonGrid([
        buildSecondaryButton(t('buttons.rows', lang), `${COMMAND} rows --master ${ref}`),
        buildSecondaryButton(
          t('buttons.preview', lang),
          `${COMMAND} reapply --master ${ref} --preview`
        ),
        buildButton(t('buttons.reapplyAll', lang), `${COMMAND} reapply --master ${ref}`),
        buildSecondaryButton(t('buttons.menu', lang), COMMAND),
      ])
    );
    whisper(playerId, t('titles.master', lang, { name: master.name }), body);
  }

  /**
   * Groups rows made from masters by the master they came from.
   *
   * @param {{tracking: object}[]} rows Tracked rows.
   * @returns {Map<string, object[]>} Rows by a title naming their master.
   */
  function groupByMaster(rows) {
    const groups = new Map();
    for (const item of rows) {
      const ref = item.tracking.master;
      const key = `${ref.name} (${ref.character} · ${ref.section})`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(item);
    }
    return groups;
  }

  /**
   * Describes one line of the rows list: the row's name and its buttons.
   *
   * @param {{character: object, row: object, tracking: object}} item Tracked row.
   * @param {string[]} candidates Name fields.
   * @param {string} lang Language.
   * @returns {{label: string, buttons: Array<object|null>}} Row for buildButtonRows.
   */
  function rowLine({ character, row, tracking }, candidates, lang) {
    const ref = refOf(character, row);
    const buttons = [
      buildSecondaryButton(t('buttons.reapply', lang), `${COMMAND} reapply --row ${ref}`),
      buildSecondaryButton(t('buttons.forget', lang), `${COMMAND} forget --row ${ref}`),
    ];
    // A linked row cannot be deleted by RowForge: its Delete slot stays free.
    const prompt = `?{${queryText(t('prompts.delete', lang))}|${t('prompts.no', lang)},no|${t('prompts.yes', lang)},yes}`;
    buttons.push(
      tracking.attached
        ? null
        : buildSecondaryButton(
            t('buttons.delete', lang),
            `${COMMAND} delete --row ${ref} --confirm ${prompt}`
          )
    );
    return { label: `${character.get('name')}: ${rowName(row, candidates) || row.id}`, buttons };
  }

  /**
   * Shows the rows made from masters, with their buttons.
   *
   * @param {string} playerId Who asked.
   * @param {import('./forge.js').Master} [master] Only this master's rows.
   * @returns {void}
   */
  function showRows(playerId, master) {
    const lang = getLang();
    const rows = trackedRows(master);
    const candidates = nameCandidates();
    const body = [];
    if (rows.length === 0) {
      body.push(`<div>${escapeForChat(t('messages.noRows', lang))}</div>`);
    }
    // Work out the rows first, so every group's buttons share one height.
    const groups = [];
    let shown = 0;
    for (const [title, items] of groupByMaster(rows)) {
      const room = Math.max(0, LIST_LIMIT - shown);
      const lines = items.slice(0, room).map((item) => rowLine(item, candidates, lang));
      groups.push({ title, gone: !masterOf(items[0].tracking), lines });
      shown += Math.min(room, items.length);
    }
    const height = rowButtonLines(
      groups.flatMap((g) => g.lines),
      3
    );
    for (const { title, gone, lines } of groups) {
      body.push(buildSectionLabel(title));
      if (gone) {
        body.push(buildNote(t('messages.masterGone', lang)));
      }
      if (lines.length > 0) {
        body.push(buildButtonRows(lines, { columns: 3, lines: height }));
      }
    }
    if (rows.length > shown) {
      body.push(
        `<div>${escapeForChat(t('messages.more', lang, { count: rows.length - shown }))}</div>`
      );
    }
    body.push(
      buildDivider(),
      buildButtonGrid([
        buildSecondaryButton(t('buttons.previewAll', lang), `${COMMAND} reapply --all --preview`),
        buildSecondaryButton(t('buttons.menu', lang), COMMAND),
      ])
    );
    whisper(playerId, t('titles.rows', lang), body);
  }

  /**
   * Writes a setting's value for a person to read.
   *
   * @param {string} key Setting name.
   * @param {*} value Its value.
   * @param {string} lang Language.
   * @returns {string} Text.
   */
  function settingText(key, value, lang) {
    if (BOOLEAN_SETTINGS.includes(key)) {
      return t(`settings.${key}.options.${value ? 'on' : 'off'}`, lang);
    }
    return toText(value) || '—';
  }

  /**
   * Builds the command a setting's Change button sends, with a Roll20 prompt
   * for the new value: On or Off for a setting that is on or off, otherwise a
   * text box holding the value now.
   *
   * @param {string} key Setting name.
   * @param {*} value Its value now.
   * @param {string} label Its label.
   * @param {string} lang Language.
   * @returns {string} Chat command.
   */
  function settingCommand(key, value, label, lang) {
    if (BOOLEAN_SETTINGS.includes(key)) {
      const option = (c) => `${settingText(key, c === 'on', lang)},${c}`;
      return `${COMMAND} set ${key} ?{${queryText(label)}|${option('on')}|${option('off')}}`;
    }
    return `${COMMAND} set ${key} ?{${queryText(label)}|${queryText(value)}}`;
  }

  /**
   * Shows the settings.
   *
   * @param {string} playerId Who asked.
   * @returns {void}
   */
  function showSettings(playerId) {
    const lang = getLang();
    const settings = getSettings();
    const rows = Object.keys(DEFAULT_SETTINGS)
      .filter((k) => k !== 'language')
      .map((key) => {
        const label = t(`settings.${key}.label`, lang);
        return {
          label: `${label}: ${settingText(key, settings[key], lang)}`,
          noteHtml: escapeForChat(t(`settings.${key}.help`, lang)),
          buttons: [
            buildSecondaryButton(
              t('buttons.change', lang),
              settingCommand(key, settings[key], label, lang)
            ),
          ],
        };
      });
    const body = [buildButtonRows(rows)];
    body.push(
      buildDivider(),
      buildButtonGrid([
        buildSecondaryButton(
          t('buttons.useSelectedShort', lang),
          `${COMMAND} set template selected`
        ),
        buildSecondaryButton(t('buttons.menu', lang), COMMAND),
      ])
    );
    whisper(playerId, t('titles.settings', lang), body);
  }

  // A command in the help card sets its own colours, so Roll20's light theme does
  // not draw it as red text on a white box.
  const CODE_STYLE = `background:${COLOR_HEADER_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BORDER};border-radius:3px;padding:0 3px`;

  /**
   * Shows the list of commands and where the Help handout is.
   *
   * @param {string} playerId Who asked.
   * @returns {void}
   */
  function showHelp(playerId) {
    const lang = getLang();
    const lines = COMMAND_LIST.map(([cmd, key]) => {
      const usage = escapeForChat(`${COMMAND} ${cmd}`.trim());
      const text = escapeForChat(t(`help.${key}`, lang));
      return `<div style="margin:2px 0"><code style="${CODE_STYLE}">${usage}</code><br><span style="font-size:0.85em">${text}</span></div>`;
    });
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    const link = handout
      ? buildButtonGrid(
          [
            buildButton(
              t('buttons.openHelp', lang),
              `http://journal.roll20.net/handout/${handout.id}`
            ),
          ],
          1
        )
      : '';
    whisper(playerId, t('titles.help', lang), [
      `<div>${escapeForChat(t('messages.refHint', lang))}</div>`,
      buildDivider(),
      ...lines,
      link,
    ]);
  }

  // The Help handout, rebuilt on every start so it always matches the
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
    code: 'font-family:monospace;color:#ffd0a8;',
    pre: `font-family:monospace;color:#ffd0a8;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};border-radius:4px;padding:6px 8px;margin:6px 0;white-space:pre-wrap;word-break:break-all;font-size:0.9em;`,
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  };

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped here).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @returns {string} HTML string.
   */
  function table(headings, rows) {
    const head = headings.map((h) => `<th style="${STYLE.th}">${escapeHtml(h)}</th>`).join('');
    const cell = (c) => `<td style="${STYLE.td}">${c}</td>`;
    const body = rows.map((cells) => `<tr>${cells.map(cell).join('')}</tr>`).join('');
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
    const pre = (text) => `<div style="${STYLE.pre}">${escapeHtml(text)}</div>`;
    const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
    const section = (key, body) => {
      const heading = h(`${key}.heading`);
      return `<h2 style="${STYLE.h2}">${heading}</h2>${body}`;
    };
    const pairs = (key) =>
      (Array.isArray(raw(key)) ? raw(key) : []).map(([a, b]) => [code(a), escapeHtml(b)]);
    const commands = COMMAND_LIST.map(([cmd, key]) => [
      code(`${COMMAND} ${cmd}`.trim()),
      escapeHtml(t(`help.${key}`, lang)),
    ]);
    const settings = Object.keys(DEFAULT_SETTINGS)
      .filter((key) => key !== 'language')
      .map((key) => [
        code(key),
        escapeHtml(t(`settings.${key}.help`, lang)),
        code(settingText(key, DEFAULT_SETTINGS[key], lang)),
      ]);
    const { maintainer } = AUTHOR_LINKS;
    const example = raw('example') || {};
    const adoptCommand = `${COMMAND} ${t('handout.adopt.command', lang)}`;

    return `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    <div style="${STYLE.header}">
      <h1 style="${STYLE.h1}">✦ ${SCRIPT_NAME} ✦</h1>
      <p style="${STYLE.subtitle}">${h('versionLabel')} ${SCRIPT_VERSION} • ${h('subtitle')}</p>
    </div>
    ${section('overview', `${p('overview.body')}${list(raw('overview.points'))}`)}
    ${section('quickStart', list(raw('quickStart.steps'), true))}
    ${section('placeholders', `${p('placeholders.intro')}${table([t('handout.placeholders.colWrite', lang), t('handout.placeholders.colGet', lang)], pairs('placeholders.rows'))}${list(raw('placeholders.points'))}`)}
    ${section(
      'example',
      `${p('example.intro')}${p('example.before')}${pre(example.beforeText || '')}${p('example.after')}${pre(example.afterText || '')}${list(example.steps, true)}${p('example.result')}${pre(example.resultText || '')}`
    )}
    ${section('reapply', list(raw('reapply.points')))}
    ${section('adopt', `${p('adopt.intro')}${pre(adoptCommand)}${list(raw('adopt.points'))}`)}
    ${section('skipped', list(raw('skipped.points')))}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colDesc', lang), t('handout.settings.colDefault', lang)], settings)}`)}
    ${section('limits', list(raw('limits.points')))}
    ${section(
      'credits',
      `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${escapeHtml(maintainer.profile)}" style="${STYLE.link}">${escapeHtml(maintainer.name)}</a> • <a href="${escapeHtml(maintainer.github)}" style="${STYLE.link}">GitHub</a></p>`
    )}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>
  </div>`;
  }

  /**
   * Creates or refreshes the Help handout in the GM's language.
   *
   * @returns {void}
   */
  function installHandouts() {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
    const handout = primary || createObj('handout', { name: HANDOUT_HELP_NAME });
    if (!handout) {
      return;
    }
    ensureIcon(handout, HANDOUT_ICON, HANDOUT_ICON_PATH);
    handout.set('notes', buildHelpHtml(getLang()));
    for (const dup of duplicates) {
      dup.remove();
    }
  }

  // Chat commands: the one command word and its sub-commands.

  /**
   * Splits a flag value at its first bar.
   *
   * @param {string} value Flag value.
   * @returns {[string, string]|null} The text before and after the bar, or null when no text comes before one.
   */
  function splitAtBar(value) {
    const bar = value.indexOf('|');
    return bar > 0 ? [value.slice(0, bar), value.slice(bar + 1)] : null;
  }

  // Flags that may be given many times, each gathered into its own record.
  const FLAG_READERS = {
    a: (parsed, value) => {
      const parts = splitAtBar(value);
      if (parts) {
        parsed.ask[parts[0].trim()] = parts[1];
      }
    },
    p: (parsed, value) => {
      const parts = splitAtBar(value);
      if (parts) {
        parsed.pick[parts[0].trim().toLowerCase()] = parts[1].trim();
      }
    },
    calc: (parsed, value) => {
      const parts = splitAtBar(value);
      const field = parts?.[0].trim();
      if (parts && /^[\w-]+$/.test(field)) {
        parsed.calc[field] = parts[1].trim();
      } else {
        parsed.badCalc = true;
      }
    },
  };

  /**
   * Splits a command line into words and --flags. A flag's value runs to the
   * next " --", so values can hold spaces. --a (an answer), --p (a chosen row)
   * and --calc (a field the master works out) may be given many times, each as
   * key|value.
   *
   * @param {string} content Message text.
   * @returns {{command: string, words: string[], flags: Record<string, string>, ask: Record<string, string>, pick: Record<string, string>, calc: Record<string, string>, badCalc: boolean}} Parts.
   */
  function parseCommand(content) {
    // Split at "--" after a space; each value is trimmed, so extra spaces do not matter.
    const [head, ...rest] = String(content ?? '').split(/\s--/);
    const words = head.trim().split(/\s+/);
    const parsed = {
      command: (words.shift() || '').toLowerCase(),
      words,
      flags: {},
      ask: {},
      pick: {},
      calc: {},
      badCalc: false,
    };
    for (const part of rest) {
      const space = part.search(/\s/);
      const name = (space < 0 ? part : part.slice(0, space)).toLowerCase();
      const value = space < 0 ? '' : part.slice(space + 1).trim();
      if (Object.hasOwn(FLAG_READERS, name)) {
        FLAG_READERS[name](parsed, value);
      } else if (name) {
        parsed.flags[name] = value;
      }
    }
    return parsed;
  }

  /**
   * Turns what a placeholder lacked ("ask:Range", "pick:bombs") into words.
   *
   * @param {string[]} missing What had no answer.
   * @returns {string} A list for a message.
   */
  function describeMissing(missing) {
    return missing.map((m) => m.replace(/^ask:/, '--a ').replace(/^pick:/, '--p ')).join(', ');
  }

  /**
   * Whispers why something could not be done.
   *
   * @param {object} msg Chat message.
   * @param {{error?: string, missing?: string[], badPicks?: string[]}} result A failed result.
   * @param {Record<string, string>} [vars] Extra words for the message.
   * @returns {void}
   */
  function explain(msg, result, vars = {}) {
    const lang = getLang();
    const all = {
      missing: describeMissing(result.missing || []),
      picks: (result.badPicks || []).join(', '),
      problems: (result.problems || []).join('; '),
      command: COMMAND,
      ...vars,
    };
    const key = `errors.${result.error}`;
    const hintKey = `${key}Hint`;
    const hint = t(hintKey, lang, all);
    whisperError(msg.playerid, t(key, lang, all), hint === hintKey ? undefined : hint);
  }

  /**
   * Finds the master a command names, whispering the reason when it cannot.
   *
   * @param {object} msg Chat message.
   * @param {string} ref Master reference.
   * @returns {import('./forge.js').Master|null} Master.
   */
  function masterFor(msg, ref) {
    const found = resolveMaster(ref);
    if (found.error) {
      explain(msg, { error: found.error === 'noRow' ? 'noMaster' : found.error });
      return null;
    }
    return found.master;
  }

  /**
   * Finds the row a command names, whispering the reason when it cannot.
   *
   * @param {object} msg Chat message.
   * @param {string} ref Row reference.
   * @returns {{character: object, row: object}|null} The row and its character.
   */
  function rowFor(msg, ref) {
    const found = resolveRow(ref);
    if (found.error) {
      explain(msg, found);
      return null;
    }
    return found;
  }

  /**
   * Works out which characters a command is for: --to, or the selected tokens.
   *
   * @param {object} msg Chat message.
   * @param {Record<string, string>} flags Flags.
   * @returns {object[]|null} Characters, or null when --to named one that does not exist.
   */
  function targetsFor(msg, flags) {
    if (!toText(flags.to)) {
      return selectedCharacters(msg);
    }
    const character = findCharacter(flags.to);
    if (!character) {
      explain(msg, { error: 'noCharacter' });
      return null;
    }
    return [character];
  }

  /**
   * Handles `create`: makes a row from a master on each target.
   *
   * @param {object} msg Chat message.
   * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
   * @returns {void}
   */
  function handleCreate(msg, parsed) {
    const lang = getLang();
    const master = masterFor(msg, parsed.flags.master);
    const targets = master && targetsFor(msg, parsed.flags);
    if (!targets) {
      return;
    }
    if (targets.length === 0) {
      explain(msg, { error: 'noTarget' });
      return;
    }
    for (const target of targets) {
      const result = createRow(master, target, {
        name: parsed.flags.name,
        ask: parsed.ask,
        pick: parsed.pick,
      });
      if (!result.ok) {
        explain(msg, result, { character: target.get('name') });
        continue;
      }
      const ref = `${target.id}|${master.section}|${result.rowId}`;
      const vars = {
        name: escapeForChat(result.name),
        character: escapeForChat(target.get('name')),
        master: escapeForChat(master.name),
        count: result.written,
      };
      const body = [`<div>${t('messages.created', lang, vars)}</div>`];
      if (result.unknown.length) {
        body.push(buildNote(`${t('messages.unknown', lang)} ${result.unknown.join(', ')}`));
      }
      body.push(
        buildButtonGrid([
          buildSecondaryButton(
            t('buttons.undo', lang),
            `${COMMAND} delete --row ${ref} --confirm yes`
          ),
          buildSecondaryButton(t('buttons.menu', lang), `${COMMAND} masters --to ${target.id}`),
        ])
      );
      whisper(msg.playerid, t('titles.created', lang), body);
    }
  }

  /**
   * Works out which rows a re-apply is for, and the flags that name them again.
   *
   * @param {object} msg Chat message.
   * @param {Record<string, string>} flags Flags.
   * @returns {{rows: {character: object, row: object}[], again: string}|null} The rows, or null when the command could not name them (already explained).
   */
  function reapplyTargets(msg, flags) {
    if (toText(flags.row)) {
      const found = rowFor(msg, flags.row);
      return found && { rows: [found], again: `--row ${refOf(found.character, found.row)}` };
    }
    if (toText(flags.master)) {
      const master = masterFor(msg, flags.master);
      return (
        master && {
          rows: trackedRows(master),
          again: `--master ${refOf(master.character, master.row)}`,
        }
      );
    }
    if ('all' in flags) {
      return { rows: trackedRows(), again: '--all' };
    }
    explain(msg, { error: 'reapplyWhat' });
    return null;
  }

  /**
   * Describes what a re-apply did (or would do) to one row.
   *
   * @param {object} result What reapplyRow returned.
   * @param {string} label The row's name, as HTML.
   * @param {boolean} preview Whether nothing was written.
   * @param {string} lang Language.
   * @returns {string} HTML.
   */
  function reapplyLine(result, label, preview, lang) {
    if (!result.ok) {
      const reason = t(`errors.${result.error}`, lang, {
        missing: describeMissing(result.missing || []),
        problems: (result.problems || []).join('; '),
        command: COMMAND,
      });
      return `<div>${label}<br>${escapeForChat(reason)}</div>`;
    }
    const parts = [];
    if (result.written.length) {
      const said = t(preview ? 'messages.wouldChange' : 'messages.changed', lang, {
        count: result.written.length,
      });
      parts.push(`${said}: ${escapeForChat(result.written.join(', '))}`);
    }
    if (result.kept.length) {
      const said = t('messages.kept', lang, { count: result.kept.length });
      parts.push(`${said}: ${escapeForChat(result.kept.join(', '))}`);
    }
    if (parts.length === 0) {
      parts.push(t('messages.upToDate', lang));
    }
    return `<div style="margin:3px 0">${label}<br>${parts.join('<br>')}</div>`;
  }

  /**
   * Handles `reapply`: pushes masters to the rows made from them.
   *
   * @param {object} msg Chat message.
   * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
   * @returns {void}
   */
  function handleReapply(msg, parsed) {
    const lang = getLang();
    const { flags } = parsed;
    const preview = 'preview' in flags;
    const force = 'force' in flags;
    const targets = reapplyTargets(msg, flags);
    if (!targets) {
      return;
    }
    const { rows, again } = targets;
    if (rows.length === 0) {
      whisper(msg.playerid, t('titles.reapply', lang), `<div>${t('messages.noRows', lang)}</div>`);
      return;
    }
    const candidates = nameCandidates();
    const lines = [];
    let anyKept = false;
    let anyWritten = false;
    for (const { character, row } of rows) {
      const result = reapplyRow(character, row, { preview, force });
      const name = result.name || rowName(row, candidates) || row.id;
      const label = `<b>${escapeForChat(character.get('name'))}: ${escapeForChat(name)}</b>`;
      lines.push(reapplyLine(result, label, preview, lang));
      anyKept = anyKept || (result.ok && result.kept.length > 0);
      anyWritten = anyWritten || (result.ok && result.written.length > 0);
    }
    const buttons = [];
    if (preview && anyWritten) {
      buttons.push(buildButton(t('buttons.reapplyNow', lang), `${COMMAND} reapply ${again}`));
    }
    if (anyKept) {
      const tail = preview ? ' --preview' : '';
      buttons.push(
        buildSecondaryButton(
          t('buttons.overwrite', lang),
          `${COMMAND} reapply ${again} --force${tail}`
        )
      );
      lines.push(buildNote(t('messages.keptHint', lang)));
    }
    whisper(msg.playerid, t(preview ? 'titles.preview' : 'titles.reapply', lang), [
      ...lines,
      buildButtonGrid(buttons),
    ]);
  }

  /**
   * Reads the master's two field lists from --skip and --once: "default" goes
   * back to the setting, "none" empties the list.
   *
   * @param {Record<string, string>} flags Flags.
   * @param {object} changes Changes to the master's options; filled in here.
   * @returns {boolean} False when a list holds a name that is not a field name or pattern.
   */
  function readFieldLists(flags, changes) {
    for (const key of ['skip', 'once'].filter((k) => k in flags)) {
      const text = toText(flags[key]).toLowerCase();
      if (text === 'default' || text === '') {
        changes[key] = null;
      } else if (text === 'none') {
        changes[key] = [];
      } else {
        const items = splitList(flags[key]);
        if (!items.every((item) => /^[\w*-]+$/.test(item))) {
          return false;
        }
        changes[key] = items;
      }
    }
    return true;
  }

  /**
   * Works out the master's new calculations: copied from another master, set
   * one at a time (an empty text removes one).
   *
   * @param {object} msg Chat message.
   * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
   * @param {import('./forge.js').Master} master Master.
   * @returns {{ok: boolean, calc?: Record<string, string>|null}} The new map (null for no change), or not ok when --calc-from named no master (already explained).
   */
  function readCalcChanges(msg, parsed, master) {
    let calc = null;
    if (toText(parsed.flags['calc-from'])) {
      const from = masterFor(msg, parsed.flags['calc-from']);
      if (!from) {
        return { ok: false };
      }
      calc = { ...from.options.calc };
    }
    for (const [field, text] of Object.entries(parsed.calc)) {
      calc = calc || { ...master.options.calc };
      const known = Object.keys(calc).find((k) => k.toLowerCase() === field.toLowerCase());
      if (known) {
        delete calc[known];
      }
      if (text) {
        calc[field] = text;
      }
    }
    return { ok: true, calc };
  }

  /**
   * Handles `master`: shows a master, or changes its options.
   *
   * @param {object} msg Chat message.
   * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
   * @returns {void}
   */
  function handleMaster(msg, parsed) {
    const master = masterFor(msg, parsed.flags.master);
    if (!master) {
      return;
    }
    const changes = {};
    if (toText(parsed.flags.name)) {
      changes.name = toText(parsed.flags.name);
    }
    if (!readFieldLists(parsed.flags, changes)) {
      explain(msg, { error: 'badSkip' });
      return;
    }
    // Fields the master works out: copied from another master, set one at a
    // time, or moved out of the row's own fields (--calc-store).
    if (parsed.badCalc) {
      explain(msg, { error: 'badCalcOption' }, { command: COMMAND });
      return;
    }
    const { ok, calc } = readCalcChanges(msg, parsed, master);
    if (!ok) {
      return;
    }
    if (calc) {
      changes.calc = calc;
    }
    if (Object.keys(changes).length) {
      writeMasterOptions(master, changes);
    }
    if ('calc-store' in parsed.flags) {
      storeCalcs(master);
    }
    showMaster(msg.playerid, master);
  }

  /**
   * Handles `adopt`: turns an existing row into a master.
   *
   * @param {object} msg Chat message.
   * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
   * @returns {void}
   */
  function handleAdopt(msg, parsed) {
    const lang = getLang();
    const source = rowFor(msg, parsed.flags.row);
    if (!source) {
      return;
    }
    const template = findCharacter(parsed.flags.to) || findCharacter(getSettings().template);
    if (!template) {
      explain(msg, { error: 'noTemplate' });
      return;
    }
    const name = toText(parsed.flags.as);
    if (!name) {
      explain(msg, { error: 'noAs' });
      return;
    }
    const result = adoptRow(
      source.character,
      source.row,
      template,
      name,
      splitList(parsed.flags.link)
    );
    if (!result.ok) {
      explain(msg, result, { name });
      return;
    }
    const { report } = result;
    const linked = Object.entries(report.linked)
      .map(([section, count]) => `${section} × ${count}`)
      .join(', ');
    const body = [
      `<div>${t('messages.adopted', lang, {
        name: escapeForChat(name),
        character: escapeForChat(template.get('name')),
        count: report.copied,
      })}</div>`,
      `<div>${t('messages.adoptSelf', lang, { count: report.self })}</div>`,
      `<div>${t('messages.adoptLinked', lang, { list: escapeForChat(linked || '—') })}</div>`,
    ];
    if (report.left.length) {
      body.push(
        `<div>${t('messages.adoptLeft', lang)} ${escapeForChat(report.left.join(', '))}</div>`
      );
    }
    body.push(
      buildButtonGrid(
        [
          buildButton(
            t('buttons.details', lang),
            `${COMMAND} master --master ${refOf(result.master.character, result.master.row)}`
          ),
        ],
        1
      )
    );
    whisper(msg.playerid, t('titles.adopted', lang), body);
  }

  /**
   * Handles `attach`, `forget` and `delete`, which each act on one row.
   *
   * @param {object} msg Chat message.
   * @param {string} sub Sub-command.
   * @param {ReturnType<typeof parseCommand>} parsed Parsed command.
   * @returns {void}
   */
  function handleRowAction(msg, sub, parsed) {
    const lang = getLang();
    const found = rowFor(msg, parsed.flags.row);
    if (!found) {
      return;
    }
    const { character, row } = found;
    const vars = {
      name: escapeForChat(rowName(row, nameCandidates()) || row.id),
      character: escapeForChat(character.get('name')),
    };
    if (sub === 'attach') {
      const master = masterFor(msg, parsed.flags.master);
      if (!master) {
        return;
      }
      const result = attachRow(master, character, row, { ask: parsed.ask, pick: parsed.pick });
      if (!result.ok) {
        explain(msg, result, vars);
        return;
      }
      const ref = refOf(character, row);
      whisper(msg.playerid, SCRIPT_NAME, [
        `<div>${t('messages.attached', lang, { ...vars, master: escapeForChat(master.name) })}</div>`,
        buildButtonGrid(
          [buildButton(t('buttons.preview', lang), `${COMMAND} reapply --row ${ref} --preview`)],
          1
        ),
      ]);
      return;
    }
    if (sub === 'forget') {
      const done = forgetRow(character, row);
      whisper(
        msg.playerid,
        SCRIPT_NAME,
        `<div>${t(done ? 'messages.forgotten' : 'errors.notTracked', lang, vars)}</div>`
      );
      return;
    }
    if (toText(parsed.flags.confirm).toLowerCase() !== 'yes') {
      if (readTracking(row)) {
        whisper(msg.playerid, SCRIPT_NAME, `<div>${t('messages.notDeleted', lang, vars)}</div>`);
      } else {
        explain(msg, { error: 'notTracked' });
      }
      return;
    }
    const result = deleteRow(character, row);
    if (!result.ok) {
      explain(msg, result, vars);
      return;
    }
    whisper(msg.playerid, SCRIPT_NAME, `<div>${t('messages.deleted', lang, vars)}</div>`);
  }

  /**
   * Handles `set`: changes a setting.
   *
   * @param {object} msg Chat message.
   * @param {string[]} words Words after the sub-command.
   * @returns {void}
   */
  function handleSet(msg, words) {
    const lang = getLang();
    const key = Object.keys(DEFAULT_SETTINGS).find(
      (k) => k.toLowerCase() === toText(words[0]).toLowerCase()
    );
    let value = words.slice(1).join(' ');
    if (!key) {
      explain(msg, { error: 'badSetting' }, { settings: Object.keys(DEFAULT_SETTINGS).join(', ') });
      return;
    }
    if (key === 'template') {
      const character =
        value.toLowerCase() === 'selected' ? selectedCharacters(msg)[0] : findCharacter(value);
      if (!character && value !== '') {
        explain(msg, { error: value.toLowerCase() === 'selected' ? 'noTarget' : 'noCharacter' });
        return;
      }
      value = character ? character.get('name') : '';
    }
    if (!setSetting(key, value)) {
      explain(msg, { error: 'badValue' }, { setting: key });
      return;
    }
    whisper(
      msg.playerid,
      SCRIPT_NAME,
      `<div>${t('messages.settingSaved', lang, {
        setting: escapeForChat(t(`settings.${key}.label`, lang)),
        value: escapeForChat(settingText(key, getSettings()[key], lang)),
      })}</div>`
    );
    if (key === 'language') {
      installHandouts();
    }
    showSettings(msg.playerid);
  }

  /**
   * Handles a chat message.
   *
   * @param {object} msg Chat message.
   * @returns {void}
   */
  function handleChat(msg) {
    if (msg.type !== 'api') {
      return;
    }
    const parsed = parseCommand(msg.content);
    if (parsed.command !== COMMAND) {
      return;
    }
    // The GM, or another Mod sending the command.
    if (msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid)) {
      whisperError(msg.playerid, t('errors.gmOnly', getLang()));
      return;
    }
    const sub = (parsed.words.shift() || '').toLowerCase();
    switch (sub) {
      case '':
      case 'menu':
      case 'masters': {
        const targets = targetsFor(msg, parsed.flags);
        if (targets) {
          showMenu(msg.playerid, targets);
        }
        break;
      }
      case 'master':
        handleMaster(msg, parsed);
        break;
      case 'create':
        handleCreate(msg, parsed);
        break;
      case 'rows':
      case 'list': {
        const master = toText(parsed.flags.master)
          ? masterFor(msg, parsed.flags.master)
          : undefined;
        if (master !== null) {
          showRows(msg.playerid, master);
        }
        break;
      }
      case 'reapply':
        handleReapply(msg, parsed);
        break;
      case 'adopt':
        handleAdopt(msg, parsed);
        break;
      case 'attach':
      case 'forget':
      case 'delete':
        handleRowAction(msg, sub, parsed);
        break;
      case 'settings':
        showSettings(msg.playerid);
        break;
      case 'set':
        handleSet(msg, parsed.words);
        break;
      case 'help':
        showHelp(msg.playerid);
        break;
      default:
        explain(msg, { error: 'unknownCommand' }, { sub: escapeForChat(sub) });
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // MidNiteShadow7's Mods: off by default; Menu, Help, Settings and Hide at
  // load buttons.

  /**
   * Returns a button that opens the Help handout, or runs `help` when the
   * handout is missing.
   *
   * @param {string} lang Locale code.
   * @returns {string} HTML anchor.
   */
  function helpButton(lang) {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    const target = handout ? `${HANDOUT_URL}${handout.id}` : `${COMMAND} help`;
    return buildSecondaryButton(t('buttons.help', lang), target);
  }

  /**
   * Builds the ready card's body.
   *
   * @param {string} lang Locale code.
   * @returns {string[]} HTML parts.
   */
  function buildReadyBody(lang) {
    return [
      `<div>${t('ready.body', lang, { version: SCRIPT_VERSION })}</div>`,
      buildButtonGrid([
        buildButton(t('buttons.menu', lang), COMMAND),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
        buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} set showReadyMessage off`),
      ]),
    ];
  }

  /**
   * Builds the welcome card's body (first install only). Its first step is
   * choosing the template character.
   *
   * @param {string} lang Locale code.
   * @returns {string[]} HTML parts.
   */
  function buildWelcomeBody(lang) {
    return [
      `<div>${t('welcome.body', lang, { version: SCRIPT_VERSION })}</div>`,
      buildButtonGrid([
        buildButton(t('buttons.menu', lang), COMMAND),
        buildButton(t('buttons.useSelectedShort', lang), `${COMMAND} set template selected`),
        helpButton(lang),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} settings`),
      ]),
      buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage.label', lang) })),
    ];
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Called once from the ready handler, after the Help
   * handout is made, so the Help button can open it.
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const s = getState();
    const lang = getLang();
    if (!s.notices.installed) {
      s.notices.installed = true;
      whisper(null, t('titles.ready', lang), buildWelcomeBody(lang));
      return 'welcome';
    }
    if (getSettings().showReadyMessage) {
      whisper(null, t('titles.ready', lang), buildReadyBody(lang));
      return 'ready';
    }
    return '';
  }

  // RowForge: start-up, event wiring and the public RowForge object.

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
        log(`${SCRIPT_NAME}: ${label} failed: ${e?.stack || e}`);
      }
    };
  }

  /**
   * Forgets what is remembered about a character when its sheet changes.
   *
   * @param {object} attr Roll20 attribute.
   * @returns {void}
   */
  function handleAttribute(attr) {
    forgetAttrs(attr.get('_characterid'));
  }

  /**
   * Starts RowForge once Roll20 is ready.
   *
   * @returns {void}
   */
  function start() {
    if (started) {
      return;
    }
    started = true;
    initialiseState();
    applyGlobalConfig();
    on('chat:message', guarded('chat:message', handleChat));
    on('change:attribute', guarded('change:attribute', handleAttribute));
    on('add:attribute', guarded('add:attribute', handleAttribute));
    on('destroy:attribute', guarded('destroy:attribute', handleAttribute));
    guarded('handouts', installHandouts)();

    log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);
    guarded('ready message', sendStartMessage)();
  }

  on('ready', start);

  /** The public RowForge object, for other Mods. */
  globalThis[SCRIPT_NAME] = {
    version: SCRIPT_VERSION,
    /** Lists what a piece of master text asks for. */
    scan: (values) => scanValues(Array.isArray(values) ? values : [values]),
    /** Replaces the placeholders in a piece of text. */
    render: (value, context) => renderValue(value, context || {}),
    /** Lists the masters on the template character: { character, section, row, name }. */
    masters: () =>
      listMasters().masters.map((m) => ({
        character: m.character.id,
        section: m.section,
        row: m.row.id,
        name: m.name,
      })),
    /** Lists what a master asks for before it can make a row. */
    requirements: (masterRef) => {
      const { master } = resolveMaster(masterRef);
      return master ? requirements(master) : null;
    },
    /**
     * Makes a row from a master. `masterRef` is "Character|section|Row" by
     * names or IDs; `answers` is { name, ask: {Label: value}, pick: {section: rowId} }.
     */
    create: (masterRef, target, answers) => {
      const found = resolveMaster(masterRef);
      const character = findCharacter(target);
      if (!found.master || !character) {
        return { ok: false, error: found.error || 'noCharacter' };
      }
      return createRow(found.master, character, answers || {});
    },
    /** Re-applies its master to one row: "Character|section|Row". */
    reapply: (rowRef, options) => {
      const found = resolveRow(rowRef);
      return found.error
        ? { ok: false, error: found.error }
        : reapplyRow(found.character, found.row, options || {});
    },
    /** Lists the rows made from masters: { character, section, row, master }. */
    rows: () =>
      trackedRows().map(({ character, row, tracking }) => ({
        character: character.id,
        section: row.section,
        row: row.id,
        master: tracking.master,
      })),
  };
})();
