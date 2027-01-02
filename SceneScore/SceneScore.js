/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: SceneScore
 * Script: SceneScore.js
 * Version: 1.2.0
 * Built: 2027-01-02T08:33:59.698Z
 */
const SceneScoreMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'SceneScore';
  const SCRIPT_VERSION = '1.2.0';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'SceneScore';
  const SCHEMA_VERSION = 1;
  const API_VERSION = 1;
  const COMMAND = '!scenescore';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  // The Mod Panel marker: a hidden span the Mod Panel extension looks for.
  const MARKER_PREFIX = 'MODPANEL';
  const PANEL_MOD_ID = 'scenescore';
  const MAX_MARKER_ID = 40;
  const MAX_MARKER_TITLE = 80;
  const MAX_MARKER_INPUT = 400;

  // The hidden messages the SceneScore extension reads (see signals.js).
  const SIGNAL_CLASS = 'scenescore-signal';
  const SIGNAL_FORMAT = 1;

  // The Mod's icon in Roll20's image store, for card headers and handouts.
  const HANDOUT_ICON_PATH = '/images/511143991/jJwh2TcGS_hkkU1sTogzow/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const HANDOUT_HELP_NAME = 'SceneScore - Help';
  const HANDOUT_BOARD_NAME = 'SceneScore - Soundboard';
  const HANDOUT_EXPORT_NAME = 'SceneScore - Export';
  const HANDOUT_IMPORT_NAME = 'SceneScore - Import';

  // Limits that keep the saved data and the chat cards a sensible size.
  const MAX_PLAYLISTS = 250;
  const MAX_SOUNDS = 40;
  // Sounds in all the playlists together, as they fill the saved data and what the panel is sent.
  const MAX_SOUNDS_IN_ALL = 2000;
  const MAX_TRIGGERS = 500;
  const MAX_NAME = 60;
  const MAX_DELAY = 600;
  // Sounds on one chat card, and the soundboard's own groups.
  const SOUNDS_PER_CARD = 8;
  // Playlists or triggers on one chat card.
  const ROWS_PER_CARD = 50;
  const MAX_GROUPS = 30;
  const MAX_GROUP_BUTTONS = 60;
  const MAX_TRACKS_SENT = 300;
  const MAX_SENT_CUES = 200;
  // Effects started in one second, whatever starts them.
  const MAX_EFFECTS_PER_SECOND = 6;
  // A video that has "run" this long was left over from an earlier session.
  const STALE_VIDEO_MS = 6 * 60 * 60 * 1000;

  // Playlist kinds: background replaces the music; effect plays over the top.
  const KINDS = ['background', 'effect'];
  // Whether a playlist plays all its sounds or one, picked at random.
  const PICKS = ['all', 'one'];
  // What each listener has a volume for, in the extension.
  const CHANNELS = ['music', 'ambience', 'effects', 'voice'];
  const SOURCES = ['mood', 'element', 'jukebox', 'youtube'];

  // What decides the background music, highest first. When one ends, the next
  // one down takes over again.
  const SLOTS = ['manual', 'turn', 'combat', 'area', 'split', 'page'];

  // Triggers that last (the music plays while they hold), and those that happen.
  const LASTING_TRIGGERS = ['page', 'split', 'combat', 'turn', 'area'];
  const MOMENT_TRIGGERS = [
    'round',
    'death',
    'revive',
    'damage',
    'crit',
    'fumble',
    'text',
    'leave',
    'door',
  ];
  const TRIGGERS = [...LASTING_TRIGGERS, ...MOMENT_TRIGGERS];
  const WHO = ['any', 'players', 'others'];

  const AUTHOR_LINKS = {
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // Default configuration for new installs.
  const DEFAULT_CONFIG = {
    language: DEFAULT_LOCALE$1,
    hpBar: '1',
    cooldown: 3,
    hiddenTokens: false,
    showReadyMessage: false,
  };

  // Settings the GM can change on the Mod's page in the API Scripts screen.
  const USEROPTION_KEYS = ['language', 'showReadyMessage'];

  // Settings shown in the settings menu, in order, with their kinds.
  const SETTINGS = [
    ['language', 'language'],
    ['hpBar', 'bar'],
    ['cooldown', 'seconds'],
    ['hiddenTokens', 'boolean'],
    ['showReadyMessage', 'boolean'],
  ];

  // How loud each source is for everyone: where it is saved, and the most it can be.
  const OVERALL = {
    syrinscape: { key: 'volume', max: 150 },
    jukebox: { key: 'jukeboxVolume', max: 100 },
    youtube: { key: 'youtubeVolume', max: 100 },
  };

  // Commands listed by `help`, with their help keys.
  const HELP_COMMANDS = [
    ['', 'menu'],
    ['play|stop <playlist>', 'play'],
    ['auto', 'auto'],
    ['stopall', 'stopall'],
    ['pause|resume', 'pause'],
    ['volume [jukebox|youtube] <0 to 150, or +10>', 'volume'],
    ['playlists', 'playlists'],
    ['new background|effect <name>', 'new'],
    ['add <playlist ID> mood|element <Syrinscape ID> [name]', 'addSyrinscape'],
    ['add <playlist ID> jukebox <track title>', 'addJukebox'],
    ['add <playlist ID> youtube <link> [name]', 'addYoutube'],
    ['sound <playlist ID> <sound ID> volume|loop|delay|channel <value>', 'sound'],
    ['triggers', 'triggers'],
    ['board', 'board'],
    ['press <playlist ID> [sound ID]', 'press'],
    ['export', 'export'],
    ['import', 'import'],
    ['handouts', 'handouts'],
    ['link <players’ link>|off', 'link'],
    ['status', 'status'],
    ['set [<setting> <value>]', 'set'],
    ['help', 'help'],
  ];

  // Colour palette for chat cards. The house layout (every Mod): dark slate
  // backgrounds with light text, so they read the same in Roll20's light and
  // dark themes; each Mod has its own accent and button colour (SceneScore:
  // amber, with white button text at more than 6:1).
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#ffb86b';
  const COLOR_BUTTON_BG = '#964b00';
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
   * Makes a name safe to keep, show on a card and put in a chat button: one
   * line, without the characters Roll20 reads as rolls, links or queries.
   *
   * @param {*} value Name.
   * @param {number} max Longest length kept.
   * @returns {string} Clean name (may be empty).
   */
  function cleanName(value, max) {
    return toText(value)
      .slice(0, 400)
      .replaceAll('[', '(')
      .replaceAll(']', ')')
      .replaceAll(/[{}|@%*<>`\\]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim()
      .slice(0, max)
      .trim();
  }

  /**
   * Percent-encodes text, so that Roll20 can read nothing in it as a roll, a link or HTML.
   *
   * @param {string} text Text.
   * @returns {string} Letters, digits and % - _ . ~ only.
   */
  function encodeSafely(text) {
    return encodeURIComponent(text).replaceAll(
      /[!'()*]/g,
      (c) => `%${c.codePointAt(0).toString(16).toUpperCase()}`
    );
  }

  /**
   * Keeps a number between two limits.
   *
   * @param {*} value Number or text.
   * @param {number} low Lowest.
   * @param {number} high Highest.
   * @returns {number|null} Whole number, or null when it is not a number.
   */
  function clampNumber(value, low, high) {
    const text = toText(value);
    const number = Number(text);
    return text === '' || !Number.isFinite(number)
      ? null
      : Math.min(high, Math.max(low, Math.round(number)));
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
   * @param {{widths?: number[], valuePx?: number, lines?: number, rtl?: boolean}} [layout] Button column widths in pixels,
   *   the value column's width (0 for none) and a height in lines (worked out from the labels when left out).
   * @returns {string} HTML table.
   */
  function buildButtonRows$1(rows, layout = {}) {
    const widths = layout.widths || [VALUE_BUTTON_PX];
    const valuePx = layout.valuePx || 0;
    const end = layout.rtl ? 'left' : 'right';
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
        `<td style="color:${COLOR_MUTED};font-size:0.9em;vertical-align:middle;padding-${end}:4px;border:none">${label}</td>`,
      ];
      if (valuePx) {
        cells.push(
          `<td style="width:${valuePx}px;text-align:${end};white-space:nowrap;vertical-align:middle;padding-${end}:6px;border:none">${row.value || ''}</td>`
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
      menu: 'SceneScore',
      playlists: 'Speellyste',
      triggers: 'Triggers',
      trigger: 'Trigger',
      newTrigger: 'Nuwe trigger',
      settings: 'SceneScore-instellings',
      status: 'SceneScore-status',
      help: 'SceneScore-opdragte',
      link: 'Spelerskakel',
      board: 'Klankbord',
      export: 'SceneScore-uitvoer',
      import: 'SceneScore-invoer',
      volume: 'Volume',
    },
    welcome: {
      body: '**SceneScore {version}** is geïnstalleer. Maak ’n speellys en voeg dan ’n trigger by wat dit speel. Jukebox-snitte speel dadelik. Vir Syrinscape en YouTube het jy die blaaieruitbreiding SceneScore for Roll20 nodig.',
    },
    ready: {
      body: '**SceneScore {version}** is gereed.',
      hint: 'Skakel “{setting}” in Instellings aan om elke keer as die API sandbox begin ’n kort gereedkaart te sien.',
    },
    menu: {
      music: 'Musiek: **{name}**',
      musicManual: 'Musiek: **{name}** (jou keuse)',
      noMusic: 'Geen agtergrondmusiek nie.',
      effects: 'Effekte: {names}',
      paused: 'Die triggers is onderbreek. Speellyste wat jy self speel, werk steeds.',
      noExtension:
        'Die uitbreiding is nie gekoppel nie, so klanke van Syrinscape kan nie speel nie.',
    },
    playlists: {
      none: 'Daar is nog geen speellyste nie.',
      empty: 'Hierdie speellys het nog geen klanke nie.',
      background: '**Agtergrondmusiek**',
      effect: '**Effekte**',
      kinds:
        'Net een speellys met agtergrondmusiek speel op ’n slag, en dit stop wanneer sy trigger eindig. Effekte speel bo-oor.',
      add: '**Voeg ’n klank by**',
      whole: '**Hele speellys**',
    },
    volumes: {
      body: 'Hoe hard elke bron vir almal speel. Jukebox geld net vir snitte wat SceneScore speel.',
    },
    sources: {
      mood: 'Syrinscape-stemming',
      element: 'Syrinscape-element',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape-volume',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musiek',
      ambience: 'Atmosfeer',
      effects: 'Effekte',
      voice: 'Stem',
    },
    names: {
      video: 'YouTube-video',
      list: 'YouTube-speellys',
    },
    triggerKinds: {
      page: 'Spelers op ’n bladsy',
      split: 'Verdeelde groep op ’n bladsy',
      combat: 'Turn Tracker oop',
      turn: 'Wese se beurt',
      area: 'Token in ’n gebied',
      round: 'Nuwe ronde',
      death: 'Val tot 0 HP',
      revive: 'Genees vanaf 0 HP',
      damage: 'Kry skade',
      crit: 'Natuurlike 20',
      fumble: 'Natuurlike 1',
      text: 'Kletsteks',
      leave: 'Token verlaat ’n gebied',
      door: 'Deur',
    },
    who: {
      any: 'enigiemand',
      players: 'spelers se karakters',
      others: 'almal anders',
      anyRolls: 'enigiemand',
      playersRolls: 'spelers',
      othersRolls: 'die GM',
    },
    triggers: {
      none: 'Daar is nog geen triggers nie.',
      needPlaylist: 'Maak eers ’n speellys: ’n trigger speel ’n speellys.',
      plays: 'Speel **{name}**',
      chooseKind: 'Wat moet die klank laat begin?',
      choosePlaylist: '**{kind}**: watter speellys moet speel?',
      chooseWhat: '**{kind}** speel **{name}**. Kies een:',
      pageHint: 'Dit is die bladsy waarna jy nou kyk, nie die een waarop die spelers is nie.',
      splitHint:
        'Dit is die bladsy waarna jy nou kyk. Dit speel solank enige speler wat van die ander geskei is, daar is.',
      areaHint: 'Kies eers die token wat die gebied merk. Dit kan op enige laag wees.',
      doorHint:
        'Vir een spesifieke deur, maak dit eers oop of toe. Mods kan nie sien watter deur jy gekies het nie.',
      textHint:
        'Dit speel wanneer enigiemand se openbare kletsboodskap of rol hierdie woorde bevat, soos ’n towerspreuk se naam.',
      onPage: 'net op {page}',
      damageDetail: '{amount} of meer, {who}',
      textDetail: '“{text}”',
      opensAny: 'enige deur gaan oop',
      closesAny: 'enige deur gaan toe',
      eitherAny: 'enige deur gaan oop of toe',
      opensOne: 'een spesifieke deur gaan oop',
      closesOne: 'een spesifieke deur gaan toe',
      eitherOne: 'een spesifieke deur gaan oop of toe',
      deletedPage: '’n geskrapte bladsy',
      deletedToken: '’n geskrapte karakter',
      oneToken: 'een spesifieke token',
    },
    choices: {
      selected: 'Gekose token',
      byName: 'Volgens naam',
      players: 'Spelers',
      others: 'Almal anders',
      any: 'Enigiemand',
      anyPage: 'Enige bladsy',
      thisPage: 'Hierdie bladsy',
      text: 'Tik die woorde',
      doorOpens: 'Enige deur oop',
      doorCloses: 'Enige deur toe',
      lastOpens: 'Laaste deur oop',
      lastCloses: 'Laaste deur toe',
    },
    buttons: {
      menu: 'Kieslys',
      play: 'Speel',
      stop: 'Stop',
      stopall: 'Stop alles',
      pause: 'Onderbreek triggers',
      resume: 'Hervat triggers',
      auto: 'Terug na triggers',
      playlists: 'Speellyste',
      triggers: 'Triggers',
      board: 'Klankbord',
      link: 'Spelerskakel',
      status: 'Status',
      settings: 'Instellings',
      help: 'Help',
      hideReady: 'Versteek by laai',
      edit: 'Wysig',
      on: 'Aan',
      off: 'Af',
      newBackground: 'Nuwe musiek',
      newEffect: 'Nuwe effek',
      percent: '{volume}%',
      volume: 'Volume {volume}%',
      loops: 'Herhaal',
      once: 'Een keer',
      remove: 'Skrap',
      delay: 'Vertraag {delay} s',
      addMood: 'Stemming',
      addElement: 'Element',
      addJukebox: 'Jukebox-snit',
      addYoutube: 'YouTube',
      pickAll: 'Speel alle klanke',
      pickOne: 'Speel een lukraak',
      toEffect: 'Maak dit ’n effek',
      toBackground: 'Maak dit musiek',
      addTrigger: 'Voeg trigger by',
      macro: 'Maak ’n makro',
      rename: 'Hernoem',
      delete: 'Skrap',
      turnOn: 'Skakel aan',
      turnOff: 'Skakel af',
      test: 'Toets',
      changePlaylist: 'Ander speellys',
      chance: 'Kans {chance}%',
      cooldown: 'Wag {cooldown} s',
      thisPage: 'Net hierdie bladsy',
      anyPage: 'Enige bladsy',
      editBoard: 'Verander klankbord',
      newGroup: 'Nuwe groep',
      addPlaylist: 'Voeg speellys by',
      addSounds: 'Voeg klanke by',
      allSounds: 'Almal',
      back: 'Terug',
      export: 'Uitvoer',
      import: 'Invoer',
    },
    board: {
      subtitle: 'Net die GM kan hierdie uitdeelstuk sien',
      open: 'Maak die klankbord-uitdeelstuk oop',
      background: 'Musiek',
      effect: 'Effekte',
      empty: 'Daar is nog niks om te speel nie. Maak eers ’n speellys.',
      none: 'Jy het nog geen groepe nie, so die uitdeelstuk wys elke speellys. Maak ’n groep om self die knoppies te kies.',
      noButtons: 'Hierdie groep het nog geen knoppies nie.',
      chooseSounds: 'Voeg klanke van **{name}** by **{group}**:',
    },
    transfer: {
      open: 'Maak die uitdeelstuk oop',
      exported:
        'Jou speellyste, triggers en klankbordgroepe is in ’n uitdeelstuk, gereed vir ’n ander speletjie.',
      tied: 'Triggers uitgelaat omdat hulle by een token of deur in hierdie speletjie hoort: {count}.',
      exportBody:
        'Om dit in ’n ander speletjie te gebruik, kopieer al die teks hieronder. Tik !scenescore import in die ander speletjie, plak die teks in die uitdeelstuk wat dit maak, stoor dit en klik dan “Invoer”.',
      importBody:
        'Vervang hierdie teks met die teks van die uitdeelstuk SceneScore - Export uit jou ander speletjie. Stoor die uitdeelstuk en klik dan “Invoer” in die klets.',
      paste:
        'Plak die teks van die uitdeelstuk SceneScore - Export uit jou ander speletjie in die invoer-uitdeelstuk en stoor dit. Klik dan “Invoer”.',
      imported:
        'Speellyste bygevoeg: {playlists}. Triggers: {triggers}. Klankbordgroepe: {groups}.',
      same: 'Reeds hier, so nie weer bygevoeg nie: {count}.',
      left: 'Uitgelaat omdat hierdie speletjie nie die bladsy, karakter of snit het nie:',
    },
    ask: {
      channel: 'Kanaal',
      name: 'Naam',
      nameOptional: 'Naam (opsioneel)',
      volume: 'Volume, 0 tot 100',
      syrinscapeId: 'Syrinscape-ID-nommer',
      track: 'Jukebox-snit',
      youtube: 'Skakel na ’n YouTube-video of -speellys',
      playlist: 'Speellys',
      tokenName: 'Token se naam',
      damage: 'Minste skade op een slag',
      text: 'Woorde om voor uit te kyk',
      chance: 'Kans dat dit speel, 1 tot 100',
      cooldown: 'Sekondes voordat dit weer kan speel',
      bar: 'Watter balk van die token hou die trefpunte?',
      link: 'Spelerskakel van Syrinscape',
      delete: 'Skrap {name} en sy triggers?',
      deleteGroup: 'Skrap die groep {name}?',
      delay: 'Sekondes om te wag voordat dit speel',
      language: 'Taal',
    },
    values: {
      on: 'Aan',
      off: 'Af',
      yes: 'Ja',
      no: 'Nee',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Taal', desc: 'Die taal van die kaarte en uitdeelstukke.' },
      hpBar: {
        label: 'Tokenbalk met trefpunte (HP)',
        desc: 'Die balk wat die triggers vir 0 HP, genesing en skade dophou: 1, 2 of 3.',
      },
      cooldown: {
        label: 'Wagtyd voordat ’n trigger weer kan speel',
        desc: 'In sekondes. Elke trigger kan ook sy eie hê.',
      },
      hiddenTokens: {
        label: 'Tokens op die GM-laag tel ook',
        desc: 'By verstek af, sodat ’n klank nie ’n hinderlaag verklap nie.',
      },
      showReadyMessage: {
        label: 'Wys die gereedboodskap by laai',
        desc: '’n Kort kaart vir die GM elke keer as die API sandbox begin.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Uitbreiding: **gekoppel** ({version})',
      notConnected: 'Uitbreiding: **nie gekoppel nie**',
      linkSet: 'Die spelerskakel is gestel.',
      linkNotSet: 'Die spelerskakel is nie gestel nie, so spelers kan nie Syrinscape hoor nie.',
      counts: 'Speellyste: {playlists}. Triggers wat aan is: {triggers}.',
      problem: 'Laaste probleem: {problem}',
    },
    link: {
      join: '**Klank vir hierdie speletjie.** Met die SceneScore-uitbreiding, klik sy “Join audio”-knoppie (skakel klank aan). Daarsonder, {open} en klik een keer daarin.',
      open: 'maak die klankspeler oop',
      removed:
        'Die spelerskakel is uit hierdie speletjie verwyder. Spelers wat dit reeds het, kan dit steeds gebruik.',
    },
    tube: {
      playing: 'Speel nou: {video}',
      stopped: 'Die video het gestop.',
      volume: 'Videovolume: {volume}%',
    },
    macro: {
      made: 'Die makro **{name}** is in jou versameling.',
    },
    help: {
      menu: 'Maak die kieslys oop.',
      play: 'Speel of stop ’n speellys, volgens sy naam of ID.',
      auto: 'Gee die musiek terug aan die triggers.',
      stopall: 'Stop alles.',
      pause: 'Onderbreek of hervat die triggers.',
      volume:
        'Stel hoe hard Syrinscape, die Jukebox of YouTube vir almal speel, of verander dit met ’n hoeveelheid. Met niks daarna nie, maak dit die Volume-kaart oop.',
      playlists: 'Wys die speellyste.',
      new: 'Maak ’n speellys van agtergrondmusiek of effekte.',
      addSyrinscape: 'Voeg ’n stemming of element van Syrinscape by ’n speellys.',
      addJukebox: 'Voeg ’n Jukebox-snit by ’n speellys.',
      addYoutube: 'Voeg ’n video of speellys van YouTube by ’n speellys.',
      sound: 'Verander een klank van ’n speellys. ’n Vertraging is in sekondes.',
      triggers: 'Wys die triggers, of voeg een by.',
      board: 'Kies die knoppies van die klankbord-uitdeelstuk.',
      press: 'Speel of stop ’n speellys of een van sy klanke. Vir makro’s en die klankbord.',
      export:
        'Sit die speellyste, triggers en klankbord in ’n uitdeelstuk, vir ’n ander speletjie.',
      import: 'Voeg by wat uit ’n ander speletjie uitgevoer is.',
      handouts: 'Skryf die Help- en klankbord-uitdeelstukke oor.',
      link: 'Stoor die spelers se Syrinscape-skakel en stuur dit vir hulle, of verwyder dit.',
      status: 'Wys of die uitbreiding gekoppel is.',
      set: 'Maak die instellings oop, of verander een.',
      help: 'Wys hierdie opdraglys.',
    },
    failures: {
      'http-401':
        'Syrinscape het nie jou toegangstoken aanvaar nie. Gaan dit na in die uitbreiding se opsies.',
      'http-403': 'Syrinscape het geweier. Jou intekening sluit dalk nie hierdie klank in nie.',
      'http-404': 'Syrinscape het geen klank met daardie ID nie.',
      'no-token': 'Voeg eers jou Syrinscape-toegangstoken in die uitbreiding se opsies by.',
      timeout: 'Syrinscape het nie betyds geantwoord nie.',
      network: 'Syrinscape kon nie bereik word nie.',
      late: 'Dit het te laat aangekom en is dus nie gespeel nie.',
      other: 'Dit het nie gewerk nie ({reason}).',
    },
    errors: {
      gmOnly: 'Net die GM kan SceneScore-opdragte gebruik.',
      unknownCommand: 'Onbekende SceneScore-opdrag: {command}',
      noPlaylist: 'Daar is geen speellys met die naam “{name}” nie.',
      emptyPlaylist: 'Die speellys “{name}” het nog geen klanke nie.',
      noSound: 'Daardie klank is nie meer in die speellys nie.',
      noTrigger: 'Daardie trigger bestaan nie meer nie.',
      unknownTrigger: 'Daardie soort trigger bestaan nie.',
      notConnected:
        'Die SceneScore-uitbreiding is nie gekoppel nie, so Syrinscape kan nie speel nie. Installeer dit en herlaai dan hierdie bladsy.',
      newUsage: 'Om ’n speellys te maak, gebruik: new background of new effect, en dan ’n naam.',
      addUsage:
        'Om ’n klank by te voeg, gebruik: add, die speellys se ID, en dan mood, element, jukebox of youtube.',
      nameUsed: 'Daar is reeds ’n speellys met die naam “{name}”.',
      badValue: '“{value}” kan nie daar gebruik word nie.',
      badSetting: 'Kan {key} nie op “{value}” stel nie.',
      badSyrinscapeId: 'Dit is nie ’n Syrinscape-ID nie. Dit is ’n getal, soos 1234.',
      badYoutube: 'Dit is nie ’n skakel na ’n video of speellys op YouTube nie.',
      badLink: 'Dit is nie ’n spelerskakel van Syrinscape nie. Dit eindig op /player/.',
      noLink: 'Geen spelerskakel is nog gestel nie. Kopieer dit uit Syrinscape se Online Player.',
      noTrack:
        'Daar is geen Jukebox-snit met die naam “{title}” in hierdie speletjie nie. Mods kan net snitte sien wat by die speletjie gevoeg is.',
      soundUsed: 'Daardie klank is reeds in hierdie speellys.',
      oneMood:
        'Syrinscape speel een stemming op ’n slag, so ’n speellys wat alles speel, kan net een bevat.',
      oneYoutube:
        'Net een YouTube-item kan op ’n slag speel, so ’n speellys wat alles speel, kan net een bevat.',
      tooManyPlaylists: '’n Speletjie kan hoogstens {max} speellyste bevat.',
      tooManySounds: '’n Speellys kan hoogstens {max} klanke bevat.',
      tooManySoundsInAll:
        'Die speellyste in ’n speletjie kan altesaam hoogstens {max} klanke bevat.',
      tooManyTriggers: '’n Speletjie kan hoogstens {max} triggers bevat.',
      tooManyGroups: 'Die klankbord kan hoogstens {max} groepe bevat.',
      tooManyButtons: '’n Klankbordgroep kan hoogstens {max} knoppies bevat.',
      noGroup: 'Daardie klankbordgroep bestaan nie meer nie.',
      needsPage:
        'Daardie trigger het ’n bladsy nodig. Gaan na die bladsy en kies dan “Hierdie bladsy”.',
      needsText: 'Daardie trigger het woorde nodig om voor uit te kyk.',
      noDoor: 'Maak eers die deur oop of toe en voeg dan die trigger by.',
      selectToken: 'Kies eers die wese se token en klik dan weer die knoppie.',
      selectArea: 'Kies eers die token wat die gebied merk en klik dan weer die knoppie.',
      internal: 'Iets het in SceneScore verkeerd geloop. Die API-konsole het die besonderhede.',
    },
    handout: {
      open: 'Maak die Help-uitdeelstuk oop',
      subtitle: 'Musiek en klanke by wat in jou speletjie gebeur',
      columns: {
        command: 'Opdrag',
        does: 'Wat dit doen',
        key: 'Sleutel',
        setting: 'Instelling',
        code: 'Kode',
        language: 'Taal',
        native: 'Eie naam',
        trigger: 'Trigger',
        when: 'Wanneer dit speel',
        kind: 'Soort',
        default: 'Verstek',
      },
      overview: {
        heading: 'Oorsig',
        body: 'SceneScore speel musiek en klankeffekte by wat in jou speletjie gebeur, soos wanneer die spelers na ’n bladsy skuif, ’n geveg begin of ’n wese tot 0 HP val. Jy sit klanke in speellyste en kies dan wat elke speellys laat speel.',
        needs:
          'Vir snitte uit Roll20 se Jukebox het jy net hierdie Mod nodig. Syrinscape en YouTube het ook die blaaieruitbreiding SceneScore for Roll20 nodig, en vir Syrinscape het jy jou eie Syrinscape-rekening nodig.',
      },
      start: {
        heading: 'Hoe om te begin',
        steps: [
          'Vir Syrinscape of YouTube, installeer die uitbreiding SceneScore for Roll20 en maak dan hierdie speletjie weer oop.',
          'Klik die SceneScore-knoppie bo-aan Roll20 se kantbalk en stem in tot die kennisgewing.',
          'Vir Syrinscape, maak die uitbreiding se opsies oop en stoor jou Syrinscape-toegangstoken daar. Moet nooit die toegangstoken in Roll20 invoer nie.',
          'Klik “Join audio” (skakel klank aan) op die “Audio”-oortjie om self die klank te hoor.',
          'Maak ’n speellys, voeg klanke daarby en voeg dan ’n trigger by wat dit speel. Gebruik die uitbreiding se paneel, of maak die kieslys in die klets oop met !scenescore.',
        ],
      },
      players: {
        heading: 'Wat spelers nodig het',
        body: 'Spelers hoor Jukebox-snitte soos gewoonlik. Vir Syrinscape, stuur een keer die spelerskakel vir hulle: klik “Send the link to players” (stuur die skakel vir spelers) op die paneel se “Audio”-oortjie, of “Spelerskakel” in die kieslys.',
        points: [
          'Met die uitbreiding klik spelers een keer “Join audio” en hoor alles binne Roll20. Hulle het geen toegangstoken of instellings nodig nie.',
          'Sonder die uitbreiding klik hulle die skakel in die klets, wat Syrinscape se klankspeler in ’n ander oortjie oopmaak. YouTube-video’s verskyn as ’n skakel in die klets.',
          'Elke speler kan sy of haar eie volume stel sonder om iemand anders s’n te verander.',
        ],
      },
      playlists: {
        heading: 'Speellyste',
        body: '’n Speellys is ’n klein stel klanke. Dit kan stemmings en elemente van Syrinscape, Jukebox-snitte en YouTube meng.',
        points: [
          'Net een speellys met agtergrondmusiek speel op ’n slag, en dit stop wanneer sy trigger eindig. Effekte speel bo-oor.',
          'Elke klank het sy eie volume en kan herhaal of een keer speel. Die hele speellys het ook ’n volume.',
          'Elke klank het ’n kanaal: Musiek, Atmosfeer, Effekte of Stem. In die SceneScore-uitbreiding kan elke luisteraar stel hoe hard elke kanaal vir hulself speel.',
          '“Volume” in die kieslys stel hoe hard Syrinscape, die Jukebox en YouTube elk vir almal speel. Die Jukebox-volume geld net vir snitte wat SceneScore speel.',
          '’n Vertraging laat ’n klank ’n paar sekondes ná die res van sy speellys begin, soos donderweer ná weerlig.',
          '’n Speellys kan al sy klanke speel, of een lukraak.',
          'Syrinscape herhaal stemmings, musiek en SFX vanself totdat hulle gestop word, so “Een keer” doen niks vir hulle nie.',
          'Net een stemming van Syrinscape en een YouTube-video kan op ’n slag speel.',
        ],
        limits: '’n Speletjie kan {playlists} speellyste van {sounds} klanke elk bevat.',
      },
      triggers: {
        heading: 'Triggers',
        body: '’n Trigger speel ’n speellys wanneer iets gebeur. As meer as een agtergrondmusiek vra, wen die eerste van hierdie: jou eie keuse, ’n wese se beurt, ’n geveg, ’n gebied, ’n verdeelde groep se bladsy, die spelers se bladsy. Wanneer dit eindig, neem die volgende een weer oor.',
        points: [
          'Bladsytriggers gebruik die bladsy waarna jy kyk wanneer jy hulle byvoeg, nie die een waarop die spelers is nie.',
          'Vir ’n gebied, sit ’n token daaroor, kies daardie token en voeg dan die trigger by. Die token kan op enige laag wees.',
          '’n Gebied speel net terwyl die spelers se lint, of ’n speler wat apart van die ander geskuif is, op daardie bladsy is.',
          'Vir een spesifieke deur, maak eers daardie deur oop of toe en kies dan “Laaste deur”.',
          'Tokens op die GM-laag speel niks nie, tensy jy dit in Instellings aanskakel.',
          'Skade, genesing en 0 HP volg die tokenbalk wat in Instellings gekies is.',
          '“Onderbreek triggers” stop hulle almal. Speellyste wat jy self speel, werk steeds.',
          'Ná “Stop alles” bly ’n trigger stil totdat dit weer afgaan. “Terug na triggers” speel wat nou by die speletjie pas.',
        ],
        lasting: 'Aanhoudend',
        moment: 'Oomblik',
        kinds:
          '’n Aanhoudende trigger speel agtergrondmusiek solank dit geld. ’n Oomblik gebeur een keer.',
        options:
          'Elke trigger kan ook ’n kans hê dat dit speel, ’n wagtyd voordat dit weer kan speel, en een bladsy waartoe dit beperk is. ’n Speletjie kan {triggers} triggers bevat, en hoogstens {effects} effekte begin binne een sekonde.',
        when: {
          page: 'Speel solank die spelers se lint op die bladsy is',
          split: 'Speel solank ’n speler wat van die ander geskei is, op die bladsy is',
          combat: 'Speel solank die Turn Tracker oop is, op enige bladsy of net een',
          turn: 'Speel tydens die beurt van ’n token, ’n naam, spelers of almal anders',
          area: 'Speel solank ’n token binne die gebied is wat ’n ander token merk',
          round: 'Die Turn Tracker kom terug by die eerste wese, of ’n rondeteller gaan op',
          death: '’n Token se trefpunte val tot 0',
          revive: '’n Token se trefpunte styg vanaf 0',
          damage: '’n Token verloor op een slag minstens soveel trefpunte as wat jy kies',
          crit: '’n d20 wat tel, wys 20',
          fumble: '’n d20 wat tel, wys 1',
          text: '’n Openbare boodskap of rol bevat jou woorde',
          leave: '’n Token beweeg uit die gebied',
          door: 'Enige deur, of een spesifieke deur, gaan oop of toe',
        },
      },
      board: {
        heading: 'Klankbord',
        body: 'Die uitdeelstuk SceneScore - Soundboard het ’n knoppie vir elke speellys. Om self die knoppies te kies, tik !scenescore board en maak groepe van speellyste en enkele klanke. As iets aanhou speel, stop jy dit deur weer sy knoppie te klik.',
      },
      panel: {
        heading: 'Die uitbreiding se paneel',
        points: [
          'Dit wys wat speel, met ’n stopknoppie vir elke klank, en bevat jou speellyste en triggers.',
          'Op die “Audio”-oortjie kan jy dit langs die kantbalk vasmaak, of sy knoppie na die bokant of onderkant van die kantbalk of oor die kaart skuif.',
          'Syrinscape se klankspeler bly buite sig. “Show Syrinscape’s player” (wys die klankspeler) maak dit oop, vir sy eie kennisgewings en die keuse van luidsprekers of oorfone.',
          'YouTube se reëls sê sy video’s moet sigbaar bly, so ’n video het sy eie klein venster. Jy kan dit skuif en sy grootte verander.',
        ],
      },
      transfer: {
        heading: 'Gebruik jou speellyste in ’n ander speletjie',
        steps: [
          'Tik !scenescore export in hierdie speletjie. Maak die uitdeelstuk oop wat dit maak en kopieer die teks.',
          'Tik !scenescore import in die ander speletjie. Plak die teks in die uitdeelstuk wat dit maak en stoor dit.',
          'Klik “Invoer” op die kaart in die klets.',
        ],
        body: 'Invoer voeg net by: dit verander of skrap niks nie. Bladsye, karakters en Jukebox-snitte word volgens hul name gevind. Triggers vir een spesifieke token, gebied of deur word nie uitgevoer nie.',
      },
      trouble: {
        heading: 'As jy niks hoor nie',
        points: [
          'Tik !scenescore status. Dit wys of die uitbreiding gekoppel is en wat die laaste probleem was.',
          'Maak seker dat jy “Join audio” geklik het en dat die oortjie nie gedemp is nie.',
          'As die paneel sê Syrinscape het nie begin nie, klik een keer binne sy klankspeler.',
          'As die uitbreiding nie gekoppel is nie, herlaai die speletjie.',
          'Sommige YouTube-video’s kan nie op ander webwerwe gespeel word nie, en sommige wys eers advertensies.',
          'Sien jy steeds advertensies met YouTube Premium? Die blaaier blokkeer dalk derdepartykoekies, en dan weet YouTube nie dat jy aangemeld is nie. Meld in dieselfde blaaier by YouTube aan en laat dan derdepartykoekies vir app.roll20.net in die blaaier se instellings toe.',
        ],
      },
      privacy: {
        heading: 'Privaatheid',
        body: 'Jou Syrinscape-toegangstoken bly in die blaaieruitbreiding en word net na Syrinscape gestuur. Hierdie Mod stoor speellyste, triggers en die spelerskakel in hierdie speletjie, en nooit die toegangstoken nie.',
        youtube:
          'Wanneer ’n klank speel, kan Syrinscape of YouTube die luisteraar se IP-adres sien, soos op hul eie webwerwe. Hierdie bepalings geld vir YouTube-video’s:',
      },
      authors: {
        heading: 'Vir Mod-outeurs',
        body: 'Ander Mods kan speellyste volgens naam of ID speel. Elke oproep gee false terug wanneer daar nie so ’n speellys is nie, behalwe stopAll, wat niks teruggee nie.',
        ready:
          'Voordat Roll20 gereed is, gee play en stop false terug. Ander Mods kan ook SceneScore se opdragte met sendChat stuur.',
      },
      commands: {
        heading: 'Opdragte',
        body: 'Net die GM kan hierdie opdragte gebruik.',
      },
      settings: {
        heading: 'Instellings',
        body: '“{language}” en “{ready}” kan ook op die Mod se bladsy in die API Scripts-skerm gestel word.',
      },
      languages: {
        heading: 'Tale',
        body: 'Klik ’n kode om die taal van die kaarte en uitdeelstukke te verander.',
        panel: 'Die blaaieruitbreiding se eie paneel is in Engels.',
      },
      credits: {
        heading: 'Erkennings',
        unofficial:
          'SceneScore is nie amptelik nie. Dit word nie deur Roll20, Syrinscape of YouTube gemaak of ondersteun nie.',
      },
    },
  };

  const TRANSLATION$m = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Disparadors',
      trigger: 'Disparador',
      newTrigger: 'Disparador nou',
      settings: 'Configuració de SceneScore',
      status: 'Estat de SceneScore',
      help: 'Ordres de SceneScore',
      link: 'Enllaç dels jugadors',
      board: 'Botonera',
      export: 'Exportació de SceneScore',
      import: 'Importació a SceneScore',
      volume: 'Volum',
    },
    welcome: {
      body: '**SceneScore {version}** està instal·lat. Crea una playlist i afegeix un disparador que la posi. Les pistes del Jukebox sonen sense res més. Syrinscape i YouTube necessiten l’extensió de navegador SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** està a punt.',
      hint: 'Per veure una targeta breu cada vegada que s’inicia l’API sandbox, activa «{setting}» a Configuració.',
    },
    menu: {
      music: 'Música: **{name}**',
      musicManual: 'Música: **{name}** (l’has triada tu)',
      noMusic: 'No hi ha música de fons.',
      effects: 'Efectes: {names}',
      paused: 'Els disparadors estan en pausa. Les playlists que posis tu continuen funcionant.',
      noExtension: 'L’extensió no està connectada, així que els sons de Syrinscape no poden sonar.',
    },
    playlists: {
      none: 'Encara no hi ha cap playlist.',
      empty: 'Aquesta playlist encara no té sons.',
      background: '**Música de fons**',
      effect: '**Efectes**',
      kinds:
        'La música de fons posa una sola playlist alhora i s’atura quan s’acaba el seu disparador. Els efectes sonen per sobre.',
      add: '**Afegeix un so**',
      whole: '**Tota la playlist**',
    },
    volumes: {
      body: 'El volum de cada font per a tothom. El del Jukebox només afecta les pistes que posa SceneScore.',
    },
    sources: {
      mood: 'Ambient de Syrinscape',
      element: 'Element de Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Volum de Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Música',
      ambience: 'Ambient',
      effects: 'Efectes',
      voice: 'Veu',
    },
    names: {
      video: 'Vídeo de YouTube',
      list: 'Playlist de YouTube',
    },
    triggerKinds: {
      page: 'Jugadors en una pàgina',
      split: 'Grup dividit en una pàgina',
      combat: 'Ordre de torns obert',
      turn: 'Torn d’una criatura',
      area: 'Fitxa en una zona',
      round: 'Nova ronda',
      death: 'Cau a 0 PV',
      revive: 'Es recupera de 0 PV',
      damage: 'Rep dany',
      crit: '20 natural',
      fumble: '1 natural',
      text: 'Text del xat',
      leave: 'Fitxa que surt d’una zona',
      door: 'Porta',
    },
    who: {
      any: 'qualsevol',
      players: 'personatges dels jugadors',
      others: 'tots els altres',
      anyRolls: 'qualsevol',
      playersRolls: 'els jugadors',
      othersRolls: 'el DJ',
    },
    triggers: {
      none: 'Encara no hi ha cap disparador.',
      needPlaylist: 'Crea primer una playlist: un disparador posa una playlist.',
      plays: 'Posa **{name}**',
      chooseKind: 'Què ha de fer començar el so?',
      choosePlaylist: '**{kind}**: quina playlist ha de sonar?',
      chooseWhat: '**{kind}** posa **{name}**. Tria una opció:',
      pageHint: 'Vol dir la pàgina que estàs mirant ara, no la dels jugadors.',
      splitHint:
        'Vol dir la pàgina que estàs mirant ara. Sona mentre hi hagi algun jugador separat dels altres.',
      areaHint: 'Selecciona primer la fitxa que marca la zona. Pot ser a qualsevol capa.',
      doorHint:
        'Per a una porta concreta, obre-la o tanca-la primer. Els Mods no poden veure quina porta tens seleccionada.',
      textHint:
        'Sona quan un missatge públic o una tirada de qualsevol al xat conté aquestes paraules, per exemple el nom d’un encanteri.',
      onPage: 'només a {page}',
      damageDetail: '{amount} o més, {who}',
      textDetail: '«{text}»',
      opensAny: 's’obre qualsevol porta',
      closesAny: 'es tanca qualsevol porta',
      eitherAny: 's’obre o es tanca qualsevol porta',
      opensOne: 's’obre una porta concreta',
      closesOne: 'es tanca una porta concreta',
      eitherOne: 's’obre o es tanca una porta concreta',
      deletedPage: 'una pàgina suprimida',
      deletedToken: 'un personatge suprimit',
      oneToken: 'una fitxa concreta',
    },
    choices: {
      selected: 'Fitxa seleccionada',
      byName: 'Per nom',
      players: 'Jugadors',
      others: 'Els altres',
      any: 'Qualsevol',
      anyPage: 'Qualsevol pàgina',
      thisPage: 'Aquesta pàgina',
      text: 'Escriu les paraules',
      doorOpens: 'S’obre qualsevol porta',
      doorCloses: 'Es tanca qualsevol porta',
      lastOpens: 'S’obre l’última porta',
      lastCloses: 'Es tanca l’última porta',
    },
    buttons: {
      menu: 'Menú',
      play: 'Posa',
      stop: 'Atura',
      stopall: 'Atura-ho tot',
      pause: 'Pausa els disparadors',
      resume: 'Reprèn els disparadors',
      auto: 'Torna als disparadors',
      playlists: 'Playlists',
      triggers: 'Disparadors',
      board: 'Botonera',
      link: 'Enllaç dels jugadors',
      status: 'Estat',
      settings: 'Configuració',
      help: 'Ajuda',
      hideReady: 'Amaga en carregar',
      edit: 'Edita',
      on: 'Activat',
      off: 'Desactivat',
      newBackground: 'Música nova',
      newEffect: 'Efecte nou',
      percent: '{volume} %',
      volume: 'Volum {volume} %',
      loops: 'En bucle',
      once: 'Un cop',
      remove: 'Suprimeix',
      delay: 'Retard {delay} s',
      addMood: 'Ambient',
      addElement: 'Element',
      addJukebox: 'Pista del Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Sonen tots',
      pickOne: 'En sona un a l’atzar',
      toEffect: 'Passa a efecte',
      toBackground: 'Passa a música',
      addTrigger: 'Afegeix un disparador',
      macro: 'Crea una macro',
      rename: 'Canvia el nom',
      delete: 'Suprimeix',
      turnOn: 'Activa',
      turnOff: 'Desactiva',
      test: 'Prova',
      changePlaylist: 'Canvia la playlist',
      chance: 'Probabilitat {chance} %',
      cooldown: 'Espera {cooldown} s',
      thisPage: 'Només aquesta pàgina',
      anyPage: 'Qualsevol pàgina',
      editBoard: 'Canvia la botonera',
      newGroup: 'Grup nou',
      addPlaylist: 'Afegeix una playlist',
      addSounds: 'Afegeix sons',
      allSounds: 'Tots',
      back: 'Enrere',
      export: 'Exporta',
      import: 'Importa',
    },
    board: {
      subtitle: 'Només el DJ pot veure aquest document',
      open: 'Obre el document de la Botonera',
      background: 'Música',
      effect: 'Efectes',
      empty: 'Encara no hi ha res per posar. Crea primer una playlist.',
      none: 'Encara no tens cap grup, així que el document mostra totes les playlists. Crea un grup per triar-ne tu els botons.',
      noButtons: 'Aquest grup encara no té botons.',
      chooseSounds: 'Afegeix sons de **{name}** a **{group}**:',
    },
    transfer: {
      open: 'Obre el document',
      exported:
        'Les teves playlists, els disparadors i els grups de la botonera són en un document, a punt per a una altra partida.',
      tied: 'Disparadors omesos perquè pertanyen a una fitxa o porta d’aquesta partida: {count}.',
      exportBody:
        'Per fer servir això en una altra partida, copia tot el text de sota. A l’altra partida, escriu !scenescore import, enganxa el text al document que es crea, desa’l i fes clic a Importa.',
      importBody:
        'Substitueix aquest text pel del document SceneScore - Export de l’altra partida. Desa el document i fes clic a Importa al xat.',
      paste:
        'Enganxa el text del document SceneScore - Export de l’altra partida al document d’importació i desa’l. Després fes clic a Importa.',
      imported:
        'Playlists afegides: {playlists}. Disparadors: {triggers}. Grups de la botonera: {groups}.',
      same: 'Ja hi eren, així que no s’han tornat a afegir: {count}.',
      left: 'Omesos perquè aquesta partida no té la pàgina, el personatge o la pista:',
    },
    ask: {
      channel: 'Canal',
      name: 'Nom',
      nameOptional: 'Nom (opcional)',
      volume: 'Volum, de 0 a 100',
      syrinscapeId: 'Número d’ID de Syrinscape',
      track: 'Pista del Jukebox',
      youtube: 'Enllaç a un vídeo o una playlist de YouTube',
      playlist: 'Playlist',
      tokenName: 'Nom de la fitxa',
      damage: 'Dany mínim d’un sol cop',
      text: 'Paraules que cal detectar',
      chance: 'Probabilitat que soni, d’1 a 100',
      cooldown: 'Segons fins que pugui tornar a sonar',
      bar: 'Quina barra de la fitxa conté els punts de vida?',
      link: 'Enllaç dels jugadors de Syrinscape',
      delete: 'Vols suprimir {name} i els seus disparadors?',
      deleteGroup: 'Vols suprimir el grup {name}?',
      delay: 'Segons d’espera abans de sonar',
      language: 'Idioma',
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
      yes: 'Sí',
      no: 'No',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Idioma', desc: 'Idioma de les targetes i dels documents.' },
      hpBar: {
        label: 'Barra de la fitxa amb els punts de vida',
        desc: 'La barra que vigilen els disparadors de 0 PV, curació i dany: 1, 2 o 3.',
      },
      cooldown: {
        label: 'Espera fins que un disparador pugui tornar a sonar',
        desc: 'En segons. Cada disparador també pot tenir la seva.',
      },
      hiddenTokens: {
        label: 'Compta també les fitxes de la capa del DJ',
        desc: 'Desactivat d’entrada, perquè un so no delati una emboscada.',
      },
      showReadyMessage: {
        label: 'Mostra el missatge d’inici en carregar',
        desc: 'Una targeta breu per al DJ cada vegada que s’inicia l’API sandbox.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Extensió: **connectada** ({version})',
      notConnected: 'Extensió: **no connectada**',
      linkSet: 'L’enllaç dels jugadors està desat.',
      linkNotSet:
        'L’enllaç dels jugadors no està desat, així que els jugadors no poden sentir Syrinscape.',
      counts: 'Playlists: {playlists}. Disparadors activats: {triggers}.',
      problem: 'Últim problema: {problem}',
    },
    link: {
      join: '**Àudio d’aquesta partida.** Amb l’extensió SceneScore, fes clic al seu botó Join audio (uneix-te a l’àudio). Sense ella, {open} i fes-hi clic un cop.',
      open: 'obre el reproductor',
      removed:
        'S’ha tret l’enllaç dels jugadors d’aquesta partida. Els jugadors que ja el tenen encara el poden fer servir.',
    },
    tube: {
      playing: 'Ara sona: {video}',
      stopped: 'El vídeo s’ha aturat.',
      volume: 'Volum del vídeo: {volume} %',
    },
    macro: {
      made: 'La macro **{name}** és a la teva col·lecció.',
    },
    help: {
      menu: 'Obre el menú.',
      play: 'Posa o atura una playlist, pel nom o l’ID.',
      auto: 'Torna la música als disparadors.',
      stopall: 'Ho atura tot.',
      pause: 'Pausa o reprèn els disparadors.',
      volume:
        'Ajusta el volum de Syrinscape, del Jukebox o de YouTube per a tothom, o l’apuja o l’abaixa una quantitat. Sense res al darrere, obre la targeta Volum.',
      playlists: 'Mostra la llista de playlists.',
      new: 'Crea una playlist de música de fons o d’efectes.',
      addSyrinscape: 'Afegeix un ambient o un element de Syrinscape a una playlist.',
      addJukebox: 'Afegeix una pista del Jukebox a una playlist.',
      addYoutube: 'Afegeix un vídeo o una playlist de YouTube a una playlist.',
      sound: 'Canvia un so d’una playlist. El retard és en segons.',
      triggers: 'Mostra la llista de disparadors, o n’afegeix un.',
      board: 'Tria els botons del document de la Botonera.',
      press: 'Posa una playlist o un dels seus sons, o l’atura. Per a macros i la botonera.',
      export:
        'Posa les playlists, els disparadors i la botonera en un document, per a una altra partida.',
      import: 'Afegeix el que ha exportat una altra partida.',
      handouts: 'Torna a escriure els documents d’Ajuda i de la Botonera.',
      link: 'Desa l’enllaç de Syrinscape dels jugadors i els l’envia, o el treu.',
      status: 'Mostra si l’extensió està connectada.',
      set: 'Obre la configuració, o en canvia un valor.',
      help: 'Mostra aquesta llista d’ordres.',
    },
    failures: {
      'http-401':
        'Syrinscape no ha acceptat el teu token d’accés. Revisa’l a les opcions de l’extensió.',
      'http-403': 'Syrinscape ho ha rebutjat. Potser la teva subscripció no inclou aquest so.',
      'http-404': 'Syrinscape no té cap so amb aquest ID.',
      'no-token': 'Afegeix primer el teu token d’accés de Syrinscape a les opcions de l’extensió.',
      timeout: 'Syrinscape no ha respost a temps.',
      network: 'No s’ha pogut connectar amb Syrinscape.',
      late: 'Ha arribat massa tard, així que no ha sonat.',
      other: 'No ha funcionat ({reason}).',
    },
    errors: {
      gmOnly: 'Només el DJ pot fer servir les ordres de SceneScore.',
      unknownCommand: 'Ordre de SceneScore desconeguda: {command}',
      noPlaylist: 'No hi ha cap playlist que es digui «{name}».',
      emptyPlaylist: 'La playlist «{name}» encara no té sons.',
      noSound: 'Aquest so ja no és a la playlist.',
      noTrigger: 'Aquest disparador ja no existeix.',
      unknownTrigger: 'Aquest tipus de disparador no existeix.',
      notConnected:
        'L’extensió SceneScore no està connectada, així que Syrinscape no pot sonar. Instal·la-la i torna a carregar aquesta pàgina.',
      newUsage:
        'Per crear una playlist, fes servir: new background o new effect, i després un nom.',
      addUsage:
        'Per afegir un so, fes servir: add, l’ID de la playlist i després mood, element, jukebox o youtube.',
      nameUsed: 'Ja hi ha una playlist que es diu «{name}».',
      badValue: '«{value}» no es pot fer servir aquí.',
      badSetting: 'No es pot posar {key} a «{value}».',
      badSyrinscapeId: 'Això no és un ID de Syrinscape. És un número, per exemple 1234.',
      badYoutube: 'Això no és un enllaç a un vídeo o una playlist de YouTube.',
      badLink: 'Això no és un enllaç dels jugadors de Syrinscape. Acaba en /player/.',
      noLink: 'Encara no hi ha cap enllaç dels jugadors. Copia’l de l’Online Player de Syrinscape.',
      noTrack:
        'No hi ha cap pista del Jukebox que es digui «{title}» en aquesta partida. Els Mods només veuen les pistes que s’han afegit a la partida.',
      soundUsed: 'Aquest so ja és en aquesta playlist.',
      oneMood:
        'Syrinscape només posa un ambient alhora, així que una playlist en què sona tot només en pot tenir un.',
      oneYoutube:
        'Només pot sonar un element de YouTube alhora, així que una playlist en què sona tot només en pot tenir un.',
      tooManyPlaylists: 'Una partida pot tenir {max} playlists com a màxim.',
      tooManySounds: 'Una playlist pot tenir {max} sons com a màxim.',
      tooManySoundsInAll:
        'Les playlists d’una partida poden tenir {max} sons en total com a màxim.',
      tooManyTriggers: 'Una partida pot tenir {max} disparadors com a màxim.',
      tooManyGroups: 'La botonera pot tenir {max} grups com a màxim.',
      tooManyButtons: 'Un grup de la botonera pot tenir {max} botons com a màxim.',
      noGroup: 'Aquest grup de la botonera ja no existeix.',
      needsPage: 'Aquest disparador necessita una pàgina. Ves a la pàgina i tria Aquesta pàgina.',
      needsText: 'Aquest disparador necessita paraules per detectar.',
      noDoor: 'Obre o tanca primer la porta i després afegeix el disparador.',
      selectToken: 'Selecciona primer la fitxa de la criatura i torna a fer clic al botó.',
      selectArea: 'Selecciona primer la fitxa que marca la zona i torna a fer clic al botó.',
      internal: 'Alguna cosa ha fallat a SceneScore. La consola de l’API té els detalls.',
    },
    handout: {
      open: 'Obre el document d’Ajuda',
      subtitle: 'Música i sons segons el que passa a la teva partida',
      columns: {
        command: 'Ordre',
        does: 'Què fa',
        key: 'Clau',
        setting: 'Opció',
        code: 'Codi',
        language: 'Idioma',
        native: 'Nom natiu',
        trigger: 'Disparador',
        when: 'Quan sona',
        kind: 'Tipus',
        default: 'Valor inicial',
      },
      overview: {
        heading: 'Què és',
        body: 'SceneScore posa música i efectes de so segons el que passa a la teva partida, per exemple quan els jugadors canvien de pàgina, comença un combat o una criatura cau a 0 PV. Tu reuneixes sons en playlists i tries què fa sonar cadascuna.',
        needs:
          'Les pistes del Jukebox de Roll20 només necessiten aquest Mod. Syrinscape i YouTube necessiten també l’extensió de navegador SceneScore for Roll20, i per a Syrinscape cal el teu propi compte de Syrinscape.',
      },
      start: {
        heading: 'Primers passos',
        steps: [
          'Per a Syrinscape o YouTube, instal·la l’extensió SceneScore for Roll20 i torna a obrir aquesta partida.',
          'Fes clic al botó SceneScore, a la part superior de la barra lateral de Roll20, i accepta l’avís.',
          'Per a Syrinscape, obre les opcions de l’extensió i desa-hi el teu token d’accés de Syrinscape. No posis mai aquest token a Roll20.',
          'A la pestanya Audio, fes clic a Join audio (uneix-te a l’àudio) per sentir tu el so.',
          'Crea una playlist, afegeix-hi sons i després afegeix un disparador que la posi. Fes servir el panell de l’extensió, o obre el menú al xat escrivint !scenescore.',
        ],
      },
      players: {
        heading: 'Què necessiten els jugadors',
        body: 'Els jugadors senten les pistes del Jukebox com sempre. Per a Syrinscape, envia’ls un cop l’enllaç dels jugadors: fes clic a Send the link to players (envia l’enllaç als jugadors) a la pestanya Audio del panell, o a Enllaç dels jugadors al menú.',
        points: [
          'Amb l’extensió, els jugadors fan clic un cop a Join audio (uneix-te a l’àudio) i ho senten tot dins de Roll20. No necessiten cap token d’accés ni cap configuració.',
          'Sense l’extensió, fan clic a l’enllaç del xat, que obre el reproductor de Syrinscape en una altra pestanya. Els vídeos de YouTube apareixen com un enllaç al xat.',
          'Cada jugador pot ajustar el seu propi volum sense canviar el dels altres.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Una playlist és un petit conjunt de sons. Pot barrejar ambients i elements de Syrinscape, pistes del Jukebox i YouTube.',
        points: [
          'La música de fons posa una sola playlist alhora i s’atura quan s’acaba el seu disparador. Els efectes sonen per sobre.',
          'Cada so té el seu propi volum i pot sonar en bucle o un cop. La playlist sencera també té volum.',
          'Cada so té un canal: Música, Ambient, Efectes o Veu. A l’extensió SceneScore, cada oient pot ajustar el volum de cada canal només per a si mateix.',
          '«Volum», al menú, ajusta per separat el volum de Syrinscape, del Jukebox i de YouTube per a tothom. El volum del Jukebox només afecta les pistes que posa SceneScore.',
          'Un retard fa que un so comenci uns segons després de la resta de la playlist, com el tro després del llamp.',
          'En una playlist poden sonar tots els sons, o un a l’atzar.',
          'Syrinscape repeteix pel seu compte els ambients, la música i els SFX fins que s’aturen, així que «Un cop» no els afecta.',
          'Només poden sonar alhora un ambient de Syrinscape i un vídeo de YouTube.',
        ],
        limits: 'Una partida pot tenir fins a {playlists} playlists de {sounds} sons cadascuna.',
      },
      triggers: {
        heading: 'Disparadors',
        body: 'Un disparador posa una playlist quan passa alguna cosa. Si n’hi ha més d’un que demana música de fons, guanya el primer d’aquesta llista: el que triïs tu, el torn d’una criatura, el combat, una zona, la pàgina d’un grup dividit, la pàgina dels jugadors. Quan s’acaba, el següent pren el relleu.',
        points: [
          'Els disparadors de pàgina fan servir la pàgina que estàs mirant quan els afegeixes, no la dels jugadors.',
          'Per a una zona, posa-hi una fitxa a sobre, selecciona-la i afegeix el disparador. La fitxa pot ser a qualsevol capa.',
          'Una zona només sona mentre els jugadors, o un jugador separat dels altres, són a la seva pàgina.',
          'Per a una porta concreta, obre-la o tanca-la primer i després tria l’opció de l’última porta.',
          'Les fitxes de la capa del DJ no fan sonar res, tret que ho activis a Configuració.',
          'El dany, la curació i els 0 PV segueixen la barra de la fitxa triada a Configuració.',
          '«Pausa els disparadors» els atura tots. Les playlists que posis tu continuen funcionant.',
          'Després d’«Atura-ho tot», un disparador no sona fins que torna a començar. «Torna als disparadors» posa el que demana la partida en aquell moment.',
        ],
        lasting: 'Continu',
        moment: 'Puntual',
        kinds:
          'Un disparador continu posa música de fons mentre dura la situació. Un de puntual respon a un fet que passa un sol cop.',
        options:
          'Cada disparador també pot tenir una probabilitat de sonar, una espera abans de tornar a sonar i una única pàgina on funcioni. Una partida pot tenir fins a {triggers} disparadors, i en un segon poden començar {effects} efectes com a màxim.',
        when: {
          page: 'Sona mentre els jugadors són a la pàgina',
          split: 'Sona mentre és a la pàgina un jugador separat dels altres',
          combat:
            'Sona mentre l’ordre de torns està obert, en qualsevol pàgina o en una de concreta',
          turn: 'Sona mentre és el torn d’una fitxa, d’un nom, dels personatges dels jugadors o de tots els altres',
          area: 'Sona mentre una fitxa és dins de la zona que marca una altra fitxa',
          round: 'L’ordre de torns torna a la primera criatura, o puja un comptador de rondes',
          death: 'Els punts de vida d’una fitxa arriben a 0',
          revive: 'Els punts de vida d’una fitxa pugen des de 0',
          damage: 'Una fitxa perd d’un sol cop com a mínim la quantitat que triïs',
          crit: 'Surt un 20 en un d20 que compta per a la tirada',
          fumble: 'Surt un 1 en un d20 que compta per a la tirada',
          text: 'Un missatge públic o una tirada conté les paraules que has triat',
          leave: 'Una fitxa surt de la zona',
          door: 'S’obre o es tanca qualsevol porta, o una de concreta',
        },
      },
      board: {
        heading: 'Botonera',
        body: 'El document SceneScore - Soundboard té un botó per a cada playlist. Per triar tu els botons, escriu !scenescore board i crea grups de playlists i sons individuals. Si una cosa sona de manera contínua, s’atura quan tornes a fer clic al seu botó.',
      },
      panel: {
        heading: 'El panell de l’extensió',
        points: [
          'Mostra el que està sonant, amb un botó per aturar cada so, i conté les teves playlists i disparadors.',
          'A la pestanya Audio, pots acoblar-lo al costat de la barra lateral, o moure’n el botó a la part superior o inferior d’aquesta barra o sobre el mapa.',
          'El reproductor de Syrinscape es manté amagat. Show Syrinscape’s player (mostra el reproductor) l’obre, per veure’n els avisos i triar entre altaveus i auriculars.',
          'Les normes de YouTube exigeixen que els seus vídeos estiguin sempre a la vista, així que cada vídeo té el seu propi requadre petit. Pots moure’l i canviar-ne la mida.',
        ],
      },
      transfer: {
        heading: 'Fer servir les teves playlists en una altra partida',
        steps: [
          'En aquesta partida, escriu !scenescore export. Obre el document que es crea i copia’n el text.',
          'A l’altra partida, escriu !scenescore import. Enganxa el text al document que es crea i desa’l.',
          'Fes clic a Importa a la targeta del xat.',
        ],
        body: 'Importar només afegeix: no canvia ni suprimeix res. Les pàgines, els personatges i les pistes del Jukebox es busquen pel nom. Els disparadors d’una fitxa, zona o porta concreta no s’exporten.',
      },
      trouble: {
        heading: 'Si no sents res',
        points: [
          'Escriu !scenescore status. Mostra si l’extensió està connectada i quin ha estat l’últim problema.',
          'Comprova que has fet clic a Join audio (uneix-te a l’àudio) i que la pestanya no està silenciada.',
          'Si el panell diu que Syrinscape no s’ha iniciat, fes clic un cop dins del seu reproductor.',
          'Si l’extensió no està connectada, torna a carregar la partida.',
          'Alguns vídeos de YouTube no es poden reproduir en altres llocs web, i alguns mostren anuncis abans.',
          'Encara veus anuncis amb YouTube Premium? Potser el navegador bloca les galetes de tercers i YouTube no pot saber que has iniciat la sessió. Inicia la sessió a YouTube al mateix navegador i després permet les galetes de tercers per a app.roll20.net a la configuració del navegador.',
        ],
      },
      privacy: {
        heading: 'Privadesa',
        body: 'El teu token d’accés de Syrinscape es queda a l’extensió de navegador i només s’envia a Syrinscape. Aquest Mod desa en aquesta partida les playlists, els disparadors i l’enllaç dels jugadors, però mai el token.',
        youtube:
          'Quan sona alguna cosa, Syrinscape o YouTube poden veure l’adreça IP de qui escolta, igual que als seus propis llocs web. Els vídeos de YouTube estan subjectes a aquestes condicions:',
      },
      authors: {
        heading: 'Per a autors de Mods',
        body: 'Altres Mods poden posar playlists pel nom o l’ID. Cada crida retorna false quan no existeix la playlist, excepte stopAll, que no retorna res.',
        ready:
          'Fins que Roll20 no ha acabat de carregar, play i stop retornen false. Altres Mods també poden enviar les ordres de SceneScore amb sendChat.',
      },
      commands: {
        heading: 'Ordres',
        body: 'Només el DJ pot fer servir aquestes ordres.',
      },
      settings: {
        heading: 'Configuració',
        body: '«{language}» i «{ready}» també es poden canviar a la pàgina del Mod, a la pantalla API Scripts.',
      },
      languages: {
        heading: 'Idiomes',
        body: 'Fes clic a un codi per canviar l’idioma de les targetes i dels documents.',
        panel: 'El panell de l’extensió de navegador només està disponible en anglès.',
      },
      credits: {
        heading: 'Crèdits',
        unofficial:
          'SceneScore no és oficial. Ni Roll20, ni Syrinscape, ni YouTube l’han creat ni hi donen suport.',
      },
    },
  };

  const TRANSLATION$l = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlisty',
      triggers: 'Spouštěče',
      trigger: 'Spouštěč',
      newTrigger: 'Nový spouštěč',
      settings: 'Nastavení SceneScore',
      status: 'Stav SceneScore',
      help: 'Příkazy SceneScore',
      link: 'Odkaz pro hráče',
      board: 'Soundboard',
      export: 'Export SceneScore',
      import: 'Import SceneScore',
      volume: 'Hlasitost',
    },
    welcome: {
      body: '**SceneScore {version}** je nainstalován. Vytvoř playlist a pak přidej spouštěč, který ho přehraje. Skladby z Jukeboxu hrají hned. Syrinscape a YouTube potřebují rozšíření prohlížeče SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** je připraven.',
      hint: 'Chceš-li při každém spuštění API sandboxu vidět krátkou kartu, zapni v Nastavení „{setting}“.',
    },
    menu: {
      music: 'Hudba: **{name}**',
      musicManual: 'Hudba: **{name}** (tvoje volba)',
      noMusic: 'Nehraje žádná hudba na pozadí.',
      effects: 'Efekty: {names}',
      paused: 'Spouštěče jsou pozastavené. Playlisty, které pustíš ručně, fungují dál.',
      noExtension: 'Rozšíření není připojené, takže zvuky ze Syrinscape nelze přehrát.',
    },
    playlists: {
      none: 'Zatím tu nejsou žádné playlisty.',
      empty: 'V tomto playlistu zatím nejsou žádné zvuky.',
      background: '**Hudba na pozadí**',
      effect: '**Efekty**',
      kinds:
        'Na pozadí hraje vždy jen jeden playlist a skončí, když skončí jeho spouštěč. Efekty hrají současně s hudbou.',
      add: '**Přidat zvuk**',
      whole: '**Celý playlist**',
    },
    volumes: {
      body: 'Jak hlasitě hraje každý zdroj pro všechny. Jukebox zahrnuje jen skladby, které přehrává SceneScore.',
    },
    sources: {
      mood: 'Atmosféra Syrinscape',
      element: 'Prvek Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Hlasitost Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Hudba',
      ambience: 'Atmosféra',
      effects: 'Efekty',
      voice: 'Hlas',
    },
    names: {
      video: 'Video z YouTube',
      list: 'Playlist z YouTube',
    },
    triggerKinds: {
      page: 'Hráči na stránce',
      split: 'Rozdělená družina na stránce',
      combat: 'Otevřené pořadí tahů',
      turn: 'Tah bytosti',
      area: 'Žeton v oblasti',
      round: 'Nové kolo',
      death: 'Pokles na 0 životů',
      revive: 'Vyléčení z 0 životů',
      damage: 'Utrpěné zranění',
      crit: 'Přirozená 20',
      fumble: 'Přirozená 1',
      text: 'Text v chatu',
      leave: 'Žeton opustí oblast',
      door: 'Dveře',
    },
    who: {
      any: 'kdokoli',
      players: 'postavy hráčů',
      others: 'všichni ostatní',
      anyRolls: 'kdokoli',
      playersRolls: 'hráči',
      othersRolls: 'PJ',
    },
    triggers: {
      none: 'Zatím tu nejsou žádné spouštěče.',
      needPlaylist: 'Nejdřív vytvoř playlist: spouštěč přehrává playlist.',
      plays: 'Přehraje: **{name}**',
      chooseKind: 'Co má zvuk spustit?',
      choosePlaylist: '**{kind}**: který playlist se má přehrát?',
      chooseWhat: '**{kind}**: přehraje se **{name}**. Vyber jednu možnost:',
      pageHint: 'Myslí se stránka, na kterou se právě díváš, ne ta, na které jsou hráči.',
      splitHint:
        'Myslí se stránka, na kterou se právě díváš. Hraje, dokud je na ní některý z hráčů přesunutých mimo ostatní.',
      areaHint: 'Nejdřív vyber žeton, který oblast vyznačuje. Může být v kterékoli vrstvě.',
      doorHint:
        'Pokud jde o jedny konkrétní dveře, nejdřív je otevři nebo zavři. Mody nevidí, které dveře máš vybrané.',
      textHint:
        'Hraje, když něčí veřejná zpráva nebo hod v chatu obsahuje tato slova, třeba název kouzla.',
      onPage: 'jen na stránce {page}',
      damageDetail: '{amount} a více, {who}',
      textDetail: '„{text}“',
      opensAny: 'otevřou se jakékoli dveře',
      closesAny: 'zavřou se jakékoli dveře',
      eitherAny: 'otevřou nebo zavřou se jakékoli dveře',
      opensOne: 'otevřou se jedny dveře',
      closesOne: 'zavřou se jedny dveře',
      eitherOne: 'otevřou nebo zavřou se jedny dveře',
      deletedPage: 'smazaná stránka',
      deletedToken: 'smazaná postava',
      oneToken: 'jeden žeton',
    },
    choices: {
      selected: 'Vybraný žeton',
      byName: 'Podle jména',
      players: 'Hráči',
      others: 'Ostatní',
      any: 'Kdokoli',
      anyPage: 'Každá stránka',
      thisPage: 'Tato stránka',
      text: 'Napsat slova',
      doorOpens: 'Jakékoli dveře: otevření',
      doorCloses: 'Jakékoli dveře: zavření',
      lastOpens: 'Poslední dveře: otevření',
      lastCloses: 'Poslední dveře: zavření',
    },
    buttons: {
      menu: 'Nabídka',
      play: 'Přehrát',
      stop: 'Stop',
      stopall: 'Zastavit vše',
      pause: 'Pozastavit spouštěče',
      resume: 'Obnovit spouštěče',
      auto: 'Zpět na spouštěče',
      playlists: 'Playlisty',
      triggers: 'Spouštěče',
      board: 'Soundboard',
      link: 'Odkaz pro hráče',
      status: 'Stav',
      settings: 'Nastavení',
      help: 'Nápověda',
      hideReady: 'Skrýt při načtení',
      edit: 'Upravit',
      on: 'Zapnuto',
      off: 'Vypnuto',
      newBackground: 'Nová hudba',
      newEffect: 'Nový efekt',
      percent: '{volume} %',
      volume: 'Hlasitost {volume} %',
      loops: 'Smyčka',
      once: 'Jednou',
      remove: 'Smazat',
      delay: 'Zpoždění {delay} s',
      addMood: 'Atmosféra',
      addElement: 'Prvek',
      addJukebox: 'Skladba z Jukeboxu',
      addYoutube: 'YouTube',
      pickAll: 'Hraje všechny',
      pickOne: 'Hraje náhodný',
      toEffect: 'Změnit na efekt',
      toBackground: 'Změnit na hudbu',
      addTrigger: 'Přidat spouštěč',
      macro: 'Vytvořit makro',
      rename: 'Přejmenovat',
      delete: 'Smazat',
      turnOn: 'Zapnout',
      turnOff: 'Vypnout',
      test: 'Vyzkoušet',
      changePlaylist: 'Změnit playlist',
      chance: 'Šance {chance} %',
      cooldown: 'Pauza {cooldown} s',
      thisPage: 'Jen tato stránka',
      anyPage: 'Každá stránka',
      editBoard: 'Upravit soundboard',
      newGroup: 'Nová skupina',
      addPlaylist: 'Přidat playlist',
      addSounds: 'Přidat zvuky',
      allSounds: 'Všechny',
      back: 'Zpět',
      export: 'Exportovat',
      import: 'Importovat',
    },
    board: {
      subtitle: 'Tento podklad vidí jen PJ',
      open: 'Otevřít podklad se soundboardem',
      background: 'Hudba',
      effect: 'Efekty',
      empty: 'Zatím není co přehrávat. Nejdřív vytvoř playlist.',
      none: 'Zatím nemáš žádné skupiny, takže podklad ukazuje všechny playlisty. Vytvoř skupinu a vyber si její tlačítka podle sebe.',
      noButtons: 'V této skupině zatím nejsou žádná tlačítka.',
      chooseSounds: 'Přidat zvuky z playlistu **{name}** do skupiny **{group}**:',
    },
    transfer: {
      open: 'Otevřít podklad',
      exported:
        'Tvoje playlisty, spouštěče a skupiny soundboardu jsou v podkladu, připravené pro jinou hru.',
      tied: 'Vynechané spouštěče, které patří k jednomu žetonu nebo dveřím v této hře: {count}.',
      exportBody:
        'Chceš-li tohle použít v jiné hře, zkopíruj celý text níže. V druhé hře napiš !scenescore import, vlož text do podkladu, který se vytvoří, ulož ho a klikni na Importovat.',
      importBody:
        'Nahraď tento text textem podkladu SceneScore - Export ze své druhé hry. Podklad ulož a pak v chatu klikni na Importovat.',
      paste:
        'Vlož text podkladu SceneScore - Export ze své druhé hry do podkladu pro import a ulož ho. Pak klikni na Importovat.',
      imported:
        'Přidané playlisty: {playlists}. Spouštěče: {triggers}. Skupiny soundboardu: {groups}.',
      same: 'Už tu jsou, takže se znovu nepřidaly: {count}.',
      left: 'Vynecháno, protože v této hře chybí daná stránka, postava nebo skladba:',
    },
    ask: {
      channel: 'Kanál',
      name: 'Název',
      nameOptional: 'Název (nepovinný)',
      volume: 'Hlasitost, 0 až 100',
      syrinscapeId: 'Číslo ID ze Syrinscape',
      track: 'Skladba z Jukeboxu',
      youtube: 'Odkaz na video nebo playlist z YouTube',
      playlist: 'Playlist',
      tokenName: 'Jméno žetonu',
      damage: 'Nejmenší zranění najednou',
      text: 'Slova, na která reagovat',
      chance: 'Šance na přehrání, 1 až 100',
      cooldown: 'Za kolik sekund může hrát znovu',
      bar: 'Který ukazatel žetonu obsahuje životy?',
      link: 'Odkaz pro hráče ze Syrinscape',
      delete: 'Smazat {name} i se spouštěči?',
      deleteGroup: 'Smazat skupinu {name}?',
      delay: 'Kolik sekund počkat před přehráním',
      language: 'Jazyk',
    },
    values: {
      on: 'Zapnuto',
      off: 'Vypnuto',
      yes: 'Ano',
      no: 'Ne',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Jazyk', desc: 'Jazyk karet a podkladů.' },
      hpBar: {
        label: 'Ukazatel žetonu s životy',
        desc: 'Ukazatel, který sledují spouštěče pro 0 životů, léčení a zranění: 1, 2 nebo 3.',
      },
      cooldown: {
        label: 'Pauza, než může spouštěč hrát znovu',
        desc: 'V sekundách. Každý spouštěč může mít i vlastní.',
      },
      hiddenTokens: {
        label: 'Počítat i žetony ve vrstvě PJ',
        desc: 'Ve výchozím stavu vypnuto, aby zvuk neprozradil přepadení.',
      },
      showReadyMessage: {
        label: 'Zobrazit úvodní zprávu při načtení',
        desc: 'Krátká karta pro PJ při každém spuštění API sandboxu.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Rozšíření: **připojeno** ({version})',
      notConnected: 'Rozšíření: **nepřipojeno**',
      linkSet: 'Odkaz pro hráče je nastavený.',
      linkNotSet: 'Odkaz pro hráče není nastavený, takže hráči Syrinscape neslyší.',
      counts: 'Playlisty: {playlists}. Zapnuté spouštěče: {triggers}.',
      problem: 'Poslední problém: {problem}',
    },
    link: {
      join: '**Zvuk k této hře.** Máš-li rozšíření SceneScore, klikni v něm na tlačítko Join audio (připojit zvuk). Bez něj {open} a jednou do něj klikni.',
      open: 'otevři přehrávač',
      removed:
        'Odkaz pro hráče byl z této hry odstraněn. Hráči, kteří ho už mají, ho mohou používat dál.',
    },
    tube: {
      playing: 'Právě hraje: {video}',
      stopped: 'Video se zastavilo.',
      volume: 'Hlasitost videa: {volume} %',
    },
    macro: {
      made: 'Makro **{name}** najdeš ve své sbírce.',
    },
    help: {
      menu: 'Otevře nabídku.',
      play: 'Přehraje nebo zastaví playlist podle názvu nebo ID.',
      auto: 'Vrátí řízení hudby spouštěčům.',
      stopall: 'Zastaví všechno.',
      pause: 'Pozastaví nebo obnoví spouštěče.',
      volume:
        'Nastaví hlasitost Syrinscape, Jukeboxu nebo YouTube pro všechny, nebo ji o něco změní. Bez dalších údajů otevře kartu Hlasitost.',
      playlists: 'Vypíše playlisty.',
      new: 'Vytvoří playlist s hudbou na pozadí nebo efekty.',
      addSyrinscape: 'Přidá do playlistu atmosféru nebo prvek ze Syrinscape.',
      addJukebox: 'Přidá do playlistu skladbu z Jukeboxu.',
      addYoutube: 'Přidá do playlistu video nebo playlist z YouTube.',
      sound: 'Změní jeden zvuk v playlistu. Zpoždění je v sekundách.',
      triggers: 'Vypíše spouštěče, nebo jeden přidá.',
      board: 'Umožní vybrat tlačítka v podkladu se soundboardem.',
      press: 'Přehraje nebo zastaví playlist či jeden z jeho zvuků. Pro makra a soundboard.',
      export: 'Uloží playlisty, spouštěče a soundboard do podkladu pro jinou hru.',
      import: 'Přidá to, co bylo exportováno z jiné hry.',
      handouts: 'Znovu sestaví podklady s nápovědou a soundboardem.',
      link: 'Uloží odkaz Syrinscape pro hráče a pošle jim ho, nebo ho odstraní.',
      status: 'Ukáže, jestli je rozšíření připojené.',
      set: 'Otevře nastavení, nebo jedno změní.',
      help: 'Zobrazí tento seznam příkazů.',
    },
    failures: {
      'http-401': 'Syrinscape nepřijal tvůj token. Zkontroluj ho v možnostech rozšíření.',
      'http-403': 'Syrinscape požadavek odmítl. Tvoje předplatné možná tento zvuk nezahrnuje.',
      'http-404': 'Syrinscape nemá žádný zvuk s tímto ID.',
      'no-token': 'Nejdřív v možnostech rozšíření zadej svůj token Syrinscape.',
      timeout: 'Syrinscape neodpověděl včas.',
      network: 'K Syrinscape se nepodařilo připojit.',
      late: 'Příkaz dorazil příliš pozdě, takže se zvuk nepřehrál.',
      other: 'Nepovedlo se to ({reason}).',
    },
    errors: {
      gmOnly: 'Příkazy SceneScore může používat jen PJ.',
      unknownCommand: 'Neznámý příkaz SceneScore: {command}',
      noPlaylist: 'Playlist s názvem „{name}“ neexistuje.',
      emptyPlaylist: 'V playlistu „{name}“ zatím nejsou žádné zvuky.',
      noSound: 'Tento zvuk už v playlistu není.',
      noTrigger: 'Tento spouštěč už neexistuje.',
      unknownTrigger: 'Takový druh spouštěče neexistuje.',
      notConnected:
        'Rozšíření SceneScore není připojené, takže Syrinscape nemůže hrát. Nainstaluj ho a pak znovu načti tuto stránku.',
      newUsage: 'Playlist vytvoříš takto: new background nebo new effect a pak název.',
      addUsage: 'Zvuk přidáš takto: add, ID playlistu a pak mood, element, jukebox nebo youtube.',
      nameUsed: 'Playlist s názvem „{name}“ už existuje.',
      badValue: '„{value}“ tu nelze použít.',
      badSetting: '{key} nelze nastavit na „{value}“.',
      badSyrinscapeId: 'Tohle není ID ze Syrinscape. Je to číslo, například 1234.',
      badYoutube: 'Tohle není odkaz na video ani playlist z YouTube.',
      badLink: 'Tohle není odkaz Syrinscape pro hráče. Ten končí na /player/.',
      noLink:
        'Odkaz pro hráče zatím není nastavený. Zkopíruj ho z přehrávače Online Player v Syrinscape.',
      noTrack:
        'V této hře není v Jukeboxu žádná skladba „{title}“. Mody vidí jen skladby, které byly do hry přidány.',
      soundUsed: 'Tento zvuk už v playlistu je.',
      oneMood:
        'Syrinscape hraje vždy jen jednu atmosféru, takže playlist, který hraje všechno, může mít jen jednu.',
      oneYoutube:
        'Z YouTube může najednou hrát jen jedna položka, takže playlist, který hraje všechno, může mít jen jednu.',
      tooManyPlaylists: 'Nejvyšší počet playlistů ve hře: {max}.',
      tooManySounds: 'Nejvyšší počet zvuků v playlistu: {max}.',
      tooManySoundsInAll: 'Nejvyšší celkový počet zvuků ve všech playlistech ve hře: {max}.',
      tooManyTriggers: 'Nejvyšší počet spouštěčů ve hře: {max}.',
      tooManyGroups: 'Nejvyšší počet skupin v soundboardu: {max}.',
      tooManyButtons: 'Nejvyšší počet tlačítek ve skupině soundboardu: {max}.',
      noGroup: 'Tato skupina soundboardu už neexistuje.',
      needsPage: 'Tento spouštěč potřebuje stránku. Přejdi na ni a pak zvol Tato stránka.',
      needsText: 'Tento spouštěč potřebuje slova, na která má reagovat.',
      noDoor: 'Nejdřív dveře otevři nebo zavři a pak přidej spouštěč.',
      selectToken: 'Nejdřív vyber žeton bytosti a pak znovu klikni na tlačítko.',
      selectArea: 'Nejdřív vyber žeton, který oblast vyznačuje, a pak znovu klikni na tlačítko.',
      internal: 'V SceneScore se něco pokazilo. Podrobnosti najdeš v konzoli API.',
    },
    handout: {
      open: 'Otevřít podklad s nápovědou',
      subtitle: 'Hudba a zvuky podle toho, co se děje ve hře',
      columns: {
        command: 'Příkaz',
        does: 'Co dělá',
        key: 'Klíč',
        setting: 'Nastavení',
        code: 'Kód',
        language: 'Jazyk',
        native: 'Původní název',
        trigger: 'Spouštěč',
        when: 'Kdy hraje',
        kind: 'Druh',
        default: 'Výchozí hodnota',
      },
      overview: {
        heading: 'Co to je',
        body: 'SceneScore přehrává hudbu a zvukové efekty podle toho, co se děje ve hře: když se hráči přesunou na jinou stránku, začne boj nebo bytost klesne na 0 životů. Zvuky vložíš do playlistů a pak určíš, co který playlist spustí.',
        needs:
          'Skladbám z Jukeboxu v Roll20 stačí tento Mod. Syrinscape a YouTube potřebují navíc rozšíření prohlížeče SceneScore for Roll20 a Syrinscape také tvůj vlastní účet Syrinscape.',
      },
      start: {
        heading: 'Začínáme',
        steps: [
          'Pro Syrinscape nebo YouTube nainstaluj rozšíření SceneScore for Roll20 a pak tuto hru znovu otevři.',
          'Klikni na tlačítko SceneScore nahoře v postranním panelu Roll20 a potvrď upozornění.',
          'Pro Syrinscape otevři možnosti rozšíření a ulož tam svůj token Syrinscape. Nikdy token nevkládej do Roll20.',
          'Na kartě Audio klikni na Join audio (připojit zvuk), ať zvuk slyšíš i ty.',
          'Vytvoř playlist, přidej do něj zvuky a pak přidej spouštěč, který ho přehraje. Použij panel rozšíření, nebo napiš !scenescore a otevře se nabídka v chatu.',
        ],
      },
      players: {
        heading: 'Co potřebují hráči',
        body: 'Skladby z Jukeboxu slyší hráči jako obvykle. Kvůli Syrinscape jim jednou pošli odkaz pro hráče: klikni na Send the link to players (poslat odkaz hráčům) na kartě Audio v panelu, nebo na Odkaz pro hráče v nabídce.',
        points: [
          'S rozšířením hráči jednou kliknou na Join audio a všechno slyší přímo v Roll20. Nepotřebují token ani žádné nastavení.',
          'Bez rozšíření kliknou na odkaz v chatu, který otevře přehrávač Syrinscape na jiné kartě. Videa z YouTube se v chatu objeví jako odkaz.',
          'Každý hráč si může nastavit vlastní hlasitost, aniž by ji změnil ostatním.',
        ],
      },
      playlists: {
        heading: 'Playlisty',
        body: 'Playlist je malá sada zvuků. Může kombinovat atmosféry a prvky ze Syrinscape, skladby z Jukeboxu a YouTube.',
        points: [
          'Na pozadí hraje vždy jen jeden playlist a skončí, když skončí jeho spouštěč. Efekty hrají současně s hudbou.',
          'Každý zvuk má vlastní hlasitost a může hrát ve smyčce, nebo jednou. Hlasitost má i celý playlist.',
          'Každý zvuk má kanál: Hudba, Atmosféra, Efekty nebo Hlas. V rozšíření SceneScore si každý posluchač může nastavit hlasitost každého kanálu jen pro sebe.',
          'Tlačítko Hlasitost v nabídce nastavuje, jak hlasitě hraje Syrinscape, Jukebox a YouTube pro všechny, každý zvlášť. Hlasitost Jukeboxu platí jen pro skladby, které přehrává SceneScore.',
          'Se zpožděním začne zvuk až pár sekund po zbytku playlistu, třeba hrom po blesku.',
          'Playlist může přehrát všechny své zvuky, nebo jeden náhodný.',
          'Syrinscape sám opakuje atmosféry, hudbu a SFX, dokud je někdo nezastaví, takže volba Jednou na ně nemá vliv.',
          'Najednou může hrát jen jedna atmosféra ze Syrinscape a jedno video z YouTube.',
        ],
        limits:
          'Nejvyšší počet playlistů ve hře: {playlists}. Nejvyšší počet zvuků v jednom playlistu: {sounds}.',
      },
      triggers: {
        heading: 'Spouštěče',
        body: 'Spouštěč přehraje playlist, když se něco stane. Když si o hudbu na pozadí řekne víc spouštěčů najednou, vyhraje první z tohoto pořadí: tvoje vlastní volba, tah bytosti, boj, oblast, stránka rozdělené družiny, stránka hráčů. Když skončí, převezme hudbu další.',
        points: [
          'Spouštěče stránek platí pro stránku, na kterou se díváš při jejich přidání, ne pro tu, na které jsou hráči.',
          'Oblast vytvoříš tak, že na ni položíš žeton, vybereš ho a pak přidáš spouštěč. Žeton může být v kterékoli vrstvě.',
          'Oblast hraje, jen když jsou na její stránce hráči nebo hráč oddělený od ostatních.',
          'Pokud jde o jedny konkrétní dveře, nejdřív je otevři nebo zavři a pak zvol Poslední dveře.',
          'Žetony ve vrstvě PJ nic nespustí, pokud to nezapneš v Nastavení.',
          'Zranění, léčení a 0 životů se řídí ukazatelem žetonu zvoleným v Nastavení.',
          'Tlačítko Pozastavit spouštěče je zastaví všechny. Playlisty, které pustíš ručně, fungují dál.',
          'Po kliknutí na Zastavit vše spouštěč mlčí, dokud se znovu nespustí. Tlačítko Zpět na spouštěče přehraje to, co se právě hodí k dění ve hře.',
        ],
        lasting: 'Trvající',
        moment: 'Okamžitý',
        kinds:
          'Trvající spouštěč přehrává hudbu na pozadí, dokud platí jeho podmínka. Okamžitý reaguje na jednorázovou událost.',
        options:
          'Každému spouštěči můžeš nastavit i šanci na přehrání, pauzu, než může hrát znovu, a jednu stránku, na kterou se omezí. Nejvyšší počet spouštěčů ve hře: {triggers}. Nejvyšší počet efektů spuštěných během jedné sekundy: {effects}.',
        when: {
          page: 'Hraje, dokud jsou na stránce hráči',
          split: 'Hraje, dokud je na stránce hráč přesunutý mimo ostatní',
          combat: 'Hraje, dokud je otevřené pořadí tahů, na kterékoli stránce nebo jen na jedné',
          turn: 'Hraje, dokud je na tahu daný žeton, dané jméno, postavy hráčů nebo všichni ostatní',
          area: 'Hraje, dokud je žeton v oblasti, kterou vyznačuje jiný žeton',
          round: 'Pořadí tahů se vrátí k první bytosti nebo se zvýší počítadlo kol',
          death: 'Životy žetonu klesnou na 0',
          revive: 'Životy žetonu stoupnou z 0',
          damage: 'Žeton najednou ztratí aspoň tolik životů, kolik určíš',
          crit: 'Na d20, která se počítá, padne 20',
          fumble: 'Na d20, která se počítá, padne 1',
          text: 'Veřejná zpráva nebo hod obsahuje tvoje slova',
          leave: 'Žeton opustí oblast',
          door: 'Otevřou nebo zavřou se jakékoli dveře, nebo jedny konkrétní',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'Podklad SceneScore - Soundboard má tlačítko pro každý playlist. Chceš-li si tlačítka vybrat podle sebe, napiš !scenescore board a vytvoř skupiny z playlistů a jednotlivých zvuků. Když klikneš na tlačítko něčeho, co hraje nepřetržitě, zastavíš to.',
      },
      panel: {
        heading: 'Panel rozšíření',
        points: [
          'Ukazuje, co právě hraje, s tlačítkem pro zastavení u každého zvuku, a najdeš v něm své playlisty a spouštěče.',
          'Na kartě Audio ho můžeš ukotvit vedle postranního panelu, nebo přesunout jeho tlačítko nahoru či dolů v postranním panelu nebo nad mapu.',
          'Přehrávač Syrinscape zůstává skrytý. Show Syrinscape’s player (zobrazit přehrávač) ho otevře, když chceš vidět jeho oznámení nebo zvolit reproduktory či sluchátka.',
          'Podle pravidel YouTube musí být videa stále vidět, takže video má vlastní malé okénko. Můžeš ho přesouvat a měnit jeho velikost.',
        ],
      },
      transfer: {
        heading: 'Použití playlistů v jiné hře',
        steps: [
          'V této hře napiš !scenescore export. Otevři podklad, který se vytvoří, a zkopíruj jeho text.',
          'V druhé hře napiš !scenescore import. Vlož text do podkladu, který se vytvoří, a ulož ho.',
          'Na kartě v chatu klikni na Importovat.',
        ],
        body: 'Import jen přidává: nic nemění ani nemaže. Stránky, postavy a skladby z Jukeboxu se hledají podle názvu. Spouštěče pro jeden konkrétní žeton, oblast nebo dveře se neexportují.',
      },
      trouble: {
        heading: 'Když nic neslyšíš',
        points: [
          'Napiš !scenescore status. Ukáže, jestli je rozšíření připojené a jaký byl poslední problém.',
          'Zkontroluj, jestli proběhlo kliknutí na Join audio a jestli karta prohlížeče není ztlumená.',
          'Pokud panel hlásí, že se Syrinscape nespustil, klikni jednou dovnitř jeho přehrávače.',
          'Pokud rozšíření není připojené, načti hru znovu.',
          'Některá videa z YouTube nelze přehrát na jiných webech a u některých se nejdřív přehraje reklama.',
          'Vidíte reklamy i s YouTube Premium? Prohlížeč možná blokuje soubory cookie třetích stran, takže YouTube nepozná, že jste přihlášeni. Přihlaste se k YouTube ve stejném prohlížeči a potom v jeho nastavení povolte soubory cookie třetích stran pro app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'Soukromí',
        body: 'Tvůj token Syrinscape zůstává v rozšíření prohlížeče a posílá se jen do Syrinscape. Tento Mod ukládá do této hry playlisty, spouštěče a odkaz pro hráče, ale nikdy token.',
        youtube:
          'Když hraje zvuk, Syrinscape nebo YouTube vidí IP adresu posluchače, stejně jako na svých vlastních stránkách. Na videa z YouTube se vztahují tyto podmínky:',
      },
      authors: {
        heading: 'Pro autory Modů',
        body: 'Jiné Mody mohou přehrávat playlisty podle názvu nebo ID. Každé volání vrátí false, když takový playlist neexistuje, kromě stopAll, které nevrací nic.',
        ready:
          'Dokud se Roll20 nenačte, play a stop vracejí false. Jiné Mody mohou příkazy SceneScore posílat také pomocí sendChat.',
      },
      commands: {
        heading: 'Příkazy',
        body: 'Tyto příkazy může používat jen PJ.',
      },
      settings: {
        heading: 'Nastavení',
        body: 'Nastavení „{language}“ a „{ready}“ můžeš změnit také na stránce tohoto Modu na obrazovce API Scripts.',
      },
      languages: {
        heading: 'Jazyky',
        body: 'Kliknutím na kód změníš jazyk karet a podkladů.',
        panel: 'Samotný panel rozšíření prohlížeče je v angličtině.',
      },
      credits: {
        heading: 'Autoři',
        unofficial:
          'SceneScore je neoficiální. Roll20, Syrinscape ani YouTube ho nevytvořily a nepodporují.',
      },
    },
  };

  const TRANSLATION$k = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlister',
      triggers: 'Triggere',
      trigger: 'Trigger',
      newTrigger: 'Ny trigger',
      settings: 'SceneScore-indstillinger',
      status: 'SceneScore-status',
      help: 'SceneScore-kommandoer',
      link: 'Spillerlink',
      board: 'Soundboard',
      export: 'SceneScore-eksport',
      import: 'SceneScore-import',
      volume: 'Lydstyrke',
    },
    welcome: {
      body: '**SceneScore {version}** er installeret. Lav en playliste, og tilføj så en trigger, der afspiller den. Jukebox-numre spiller med det samme. Til Syrinscape og YouTube skal du bruge browserudvidelsen SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** er klar.',
      hint: 'Slå ”{setting}” til under Indstillinger for at se et kort klarkort, hver gang API sandbox starter.',
    },
    menu: {
      music: 'Musik: **{name}**',
      musicManual: 'Musik: **{name}** (dit valg)',
      noMusic: 'Ingen baggrundsmusik.',
      effects: 'Effekter: {names}',
      paused: 'Triggerne er på pause. Playlister, du selv afspiller, virker stadig.',
      noExtension: 'Udvidelsen er ikke forbundet, så lyde fra Syrinscape kan ikke afspilles.',
    },
    playlists: {
      none: 'Der er ingen playlister endnu.',
      empty: 'Denne playliste har ingen lyde endnu.',
      background: '**Baggrundsmusik**',
      effect: '**Effekter**',
      kinds:
        'Der spilles kun én playliste med baggrundsmusik ad gangen, og den stopper, når dens trigger slutter. Effekter afspilles oven i.',
      add: '**Tilføj en lyd**',
      whole: '**Hele playlisten**',
    },
    volumes: {
      body: 'Hvor højt hver kilde spiller for alle. Jukebox gælder kun numre, som SceneScore afspiller.',
    },
    sources: {
      mood: 'Syrinscape-stemning',
      element: 'Syrinscape-element',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape-lydstyrke',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musik',
      ambience: 'Stemning',
      effects: 'Effekter',
      voice: 'Stemme',
    },
    names: {
      video: 'YouTube-video',
      list: 'YouTube-playliste',
    },
    triggerKinds: {
      page: 'Spillere på en side',
      split: 'Delt gruppe på en side',
      combat: 'Turn Tracker åben',
      turn: 'Et væsens tur',
      area: 'Token i et område',
      round: 'Ny runde',
      death: 'Falder til 0 HP',
      revive: 'Helet fra 0 HP',
      damage: 'Tager skade',
      crit: 'Naturlig 20’er',
      fumble: 'Naturlig 1’er',
      text: 'Chattekst',
      leave: 'Token forlader et område',
      door: 'Dør',
    },
    who: {
      any: 'alle',
      players: 'spillernes karakterer',
      others: 'alle andre',
      anyRolls: 'alle',
      playersRolls: 'spillere',
      othersRolls: 'GM’en',
    },
    triggers: {
      none: 'Der er ingen triggere endnu.',
      needPlaylist: 'Lav en playliste først: en trigger afspiller en playliste.',
      plays: 'Afspiller **{name}**',
      chooseKind: 'Hvad skal starte lyden?',
      choosePlaylist: '**{kind}**: hvilken playliste skal afspilles?',
      chooseWhat: '**{kind}** afspiller **{name}**. Vælg en mulighed:',
      pageHint: 'Det er den side, du ser på nu, ikke den, spillerne er på.',
      splitHint:
        'Det er den side, du ser på nu. Lyden spiller, så længe en spiller, der er skilt fra de andre, er der.',
      areaHint:
        'Vælg først det token, der markerer området. Det kan ligge på et hvilket som helst lag.',
      doorHint:
        'Hvis det kun skal gælde én dør, så åbn eller luk den først. Mods kan ikke se, hvilken dør du har valgt.',
      textHint:
        'Afspilles, når en offentlig chatbesked eller et offentligt slag fra hvem som helst indeholder disse ord, for eksempel navnet på en besværgelse.',
      onPage: 'kun på {page}',
      damageDetail: '{amount} eller mere, {who}',
      textDetail: '”{text}”',
      opensAny: 'en vilkårlig dør åbnes',
      closesAny: 'en vilkårlig dør lukkes',
      eitherAny: 'en vilkårlig dør åbnes eller lukkes',
      opensOne: 'én bestemt dør åbnes',
      closesOne: 'én bestemt dør lukkes',
      eitherOne: 'én bestemt dør åbnes eller lukkes',
      deletedPage: 'en slettet side',
      deletedToken: 'en slettet karakter',
      oneToken: 'ét bestemt token',
    },
    choices: {
      selected: 'Valgt token',
      byName: 'Efter navn',
      players: 'Spillere',
      others: 'Alle andre',
      any: 'Alle',
      anyPage: 'Alle sider',
      thisPage: 'Denne side',
      text: 'Skriv ordene',
      doorOpens: 'Alle døre: åbnes',
      doorCloses: 'Alle døre: lukkes',
      lastOpens: 'Sidste dør: åbnes',
      lastCloses: 'Sidste dør: lukkes',
    },
    buttons: {
      menu: 'Menu',
      play: 'Afspil',
      stop: 'Stop',
      stopall: 'Stop alt',
      pause: 'Sæt triggere på pause',
      resume: 'Genoptag triggere',
      auto: 'Tilbage til triggere',
      playlists: 'Playlister',
      triggers: 'Triggere',
      board: 'Soundboard',
      link: 'Spillerlink',
      status: 'Status',
      settings: 'Indstillinger',
      help: 'Hjælp',
      hideReady: 'Skjul ved start',
      edit: 'Rediger',
      on: 'Til',
      off: 'Fra',
      newBackground: 'Ny musik',
      newEffect: 'Ny effekt',
      percent: '{volume} %',
      volume: 'Lydstyrke {volume} %',
      loops: 'Gentag',
      once: 'Én gang',
      remove: 'Slet',
      delay: 'Forsink {delay} s',
      addMood: 'Stemning',
      addElement: 'Element',
      addJukebox: 'Jukebox-nummer',
      addYoutube: 'YouTube',
      pickAll: 'Afspiller alle lyde',
      pickOne: 'Afspiller en tilfældig',
      toEffect: 'Gør til effekt',
      toBackground: 'Gør til musik',
      addTrigger: 'Tilføj trigger',
      macro: 'Lav en makro',
      rename: 'Omdøb',
      delete: 'Slet',
      turnOn: 'Slå til',
      turnOff: 'Slå fra',
      test: 'Test',
      changePlaylist: 'Skift playliste',
      chance: 'Chance {chance} %',
      cooldown: 'Vent {cooldown} s',
      thisPage: 'Kun denne side',
      anyPage: 'Alle sider',
      editBoard: 'Ret soundboard',
      newGroup: 'Ny gruppe',
      addPlaylist: 'Tilføj playliste',
      addSounds: 'Tilføj lyde',
      allSounds: 'Alle',
      back: 'Tilbage',
      export: 'Eksporter',
      import: 'Importer',
    },
    board: {
      subtitle: 'Kun GM’en kan se dette handout',
      open: 'Åbn Soundboard-handoutet',
      background: 'Musik',
      effect: 'Effekter',
      empty: 'Der er ikke noget at afspille endnu. Lav en playliste først.',
      none: 'Du har ingen grupper endnu, så handoutet viser alle playlister. Lav en gruppe for selv at vælge knapperne.',
      noButtons: 'Denne gruppe har ingen knapper endnu.',
      chooseSounds: 'Føj lyde fra **{name}** til **{group}**:',
    },
    transfer: {
      open: 'Åbn handoutet',
      exported:
        'Dine playlister, triggere og soundboard-grupper ligger i et handout, klar til et andet spil.',
      tied: 'Triggere udeladt, fordi de hører til ét token eller én dør i dette spil: {count}.',
      exportBody:
        'Kopiér al teksten herunder for at bruge den i et andet spil. I det andet spil skal du skrive !scenescore import, indsætte teksten i det handout, der bliver lavet, gemme det og derefter klikke på Importer.',
      importBody:
        'Erstat denne tekst med teksten fra handoutet SceneScore - Export i dit andet spil. Gem handoutet, og klik så på Importer i chatten.',
      paste:
        'Indsæt teksten fra handoutet SceneScore - Export i dit andet spil i import-handoutet, og gem det. Klik derefter på Importer.',
      imported:
        'Tilføjede playlister: {playlists}. Triggere: {triggers}. Soundboard-grupper: {groups}.',
      same: 'Findes allerede her, så ikke tilføjet igen: {count}.',
      left: 'Udeladt, fordi dette spil ikke har siden, karakteren eller nummeret:',
    },
    ask: {
      channel: 'Kanal',
      name: 'Navn',
      nameOptional: 'Navn (valgfrit)',
      volume: 'Lydstyrke, 0 til 100',
      syrinscapeId: 'ID-nummer fra Syrinscape',
      track: 'Jukebox-nummer',
      youtube: 'Link til en YouTube-video eller -playliste',
      playlist: 'Playliste',
      tokenName: 'Tokenets navn',
      damage: 'Mindste skade på én gang',
      text: 'Ord, der skal lyttes efter',
      chance: 'Chance for afspilning, 1 til 100',
      cooldown: 'Sekunder, før den kan afspilles igen',
      bar: 'Hvilken bjælke på tokenet viser hit points?',
      link: 'Spillerlink fra Syrinscape',
      delete: 'Slet {name} og de tilhørende triggere?',
      deleteGroup: 'Slet gruppen {name}?',
      delay: 'Sekunder at vente før afspilning',
      language: 'Sprog',
    },
    values: {
      on: 'Til',
      off: 'Fra',
      yes: 'Ja',
      no: 'Nej',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Sprog', desc: 'Sproget på kort og handouts.' },
      hpBar: {
        label: 'Tokenbjælke med hit points',
        desc: 'Den bjælke, som triggerne for 0 HP, heling og skade holder øje med: 1, 2 eller 3.',
      },
      cooldown: {
        label: 'Ventetid, før en trigger kan afspille igen',
        desc: 'I sekunder. Hver trigger kan også have sin egen.',
      },
      hiddenTokens: {
        label: 'Tokens på GM-laget tæller også med',
        desc: 'Slået fra som standard, så en lyd ikke afslører et baghold.',
      },
      showReadyMessage: {
        label: 'Vis klarbeskeden ved start',
        desc: 'Et lille kort til GM’en, hver gang API sandbox starter.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Udvidelse: **forbundet** ({version})',
      notConnected: 'Udvidelse: **ikke forbundet**',
      linkSet: 'Spillerlinket er angivet.',
      linkNotSet: 'Spillerlinket er ikke angivet, så spillerne kan ikke høre Syrinscape.',
      counts: 'Playlister: {playlists}. Triggere, der er slået til: {triggers}.',
      problem: 'Seneste problem: {problem}',
    },
    link: {
      join: '**Lyd til dette spil.** Har du SceneScore-udvidelsen, så klik på dens knap ”Join audio” (slå lyden til). Har du den ikke, så {open}, og klik i den én gang.',
      open: 'åbn afspilleren',
      removed:
        'Spillerlinket er fjernet fra dette spil. Spillere, der allerede har det, kan stadig bruge det.',
    },
    tube: {
      playing: 'Afspiller nu: {video}',
      stopped: 'Videoen er stoppet.',
      volume: 'Videoens lydstyrke: {volume} %',
    },
    macro: {
      made: 'Makroen **{name}** ligger i din samling.',
    },
    help: {
      menu: 'Åbn menuen.',
      play: 'Afspil eller stop en playliste ud fra dens navn eller ID.',
      auto: 'Overlad musikken til triggerne igen.',
      stopall: 'Stop alt.',
      pause: 'Sæt triggerne på pause, eller genoptag dem.',
      volume:
        'Indstil, hvor højt Syrinscape, Jukebox eller YouTube spiller for alle, eller skru et stykke op eller ned. Uden noget efter åbner kommandoen kortet ”Lydstyrke”.',
      playlists: 'Vis playlisterne.',
      new: 'Lav en playliste med baggrundsmusik eller effekter.',
      addSyrinscape: 'Føj en stemning eller et element fra Syrinscape til en playliste.',
      addJukebox: 'Føj et Jukebox-nummer til en playliste.',
      addYoutube: 'Føj en video eller playliste fra YouTube til en playliste.',
      sound: 'Ret én lyd i en playliste. Forsinkelsen angives i sekunder.',
      triggers: 'Vis triggerne, eller tilføj en.',
      board: 'Vælg knapperne i Soundboard-handoutet.',
      press: 'Afspil eller stop en playliste eller en af dens lyde. Til makroer og soundboardet.',
      export: 'Læg playlister, triggere og soundboard i et handout til et andet spil.',
      import: 'Tilføj det, der er eksporteret fra et andet spil.',
      handouts: 'Skriv handouts for Hjælp og Soundboard på ny.',
      link: 'Gem spillernes Syrinscape-link og send det til dem, eller fjern det.',
      status: 'Vis, om udvidelsen er forbundet.',
      set: 'Åbn indstillingerne, eller ændr én.',
      help: 'Vis denne kommandoliste.',
    },
    failures: {
      'http-401':
        'Syrinscape godkendte ikke dit adgangstoken. Tjek det i udvidelsens indstillinger.',
      'http-403': 'Syrinscape afviste. Dit abonnement omfatter måske ikke denne lyd.',
      'http-404': 'Syrinscape har ingen lyd med det ID.',
      'no-token': 'Tilføj først dit Syrinscape-adgangstoken i udvidelsens indstillinger.',
      timeout: 'Syrinscape svarede ikke i tide.',
      network: 'Der var ikke forbindelse til Syrinscape.',
      late: 'Den kom for sent frem og blev derfor ikke afspillet.',
      other: 'Det virkede ikke ({reason}).',
    },
    errors: {
      gmOnly: 'Kun GM’en kan bruge SceneScore-kommandoer.',
      unknownCommand: 'Ukendt SceneScore-kommando: {command}',
      noPlaylist: 'Der er ingen playliste med navnet ”{name}”.',
      emptyPlaylist: 'Playlisten ”{name}” har ingen lyde endnu.',
      noSound: 'Den lyd er ikke længere i playlisten.',
      noTrigger: 'Den trigger findes ikke længere.',
      unknownTrigger: 'Den slags trigger findes ikke.',
      notConnected:
        'SceneScore-udvidelsen er ikke forbundet, så Syrinscape kan ikke afspille. Installer den, og genindlæs så denne side.',
      newUsage: 'Sådan laver du en playliste: new background eller new effect, og så et navn.',
      addUsage:
        'Sådan tilføjer du en lyd: add, playlistens ID, og så mood, element, jukebox eller youtube.',
      nameUsed: 'Der er allerede en playliste med navnet ”{name}”.',
      badValue: '”{value}” kan ikke bruges der.',
      badSetting: 'Kan ikke sætte {key} til ”{value}”.',
      badSyrinscapeId: 'Det er ikke et Syrinscape-ID. Det er et tal, for eksempel 1234.',
      badYoutube: 'Det er ikke et link til en video eller playliste på YouTube.',
      badLink: 'Det er ikke et spillerlink fra Syrinscape. Det ender på /player/.',
      noLink:
        'Der er ikke angivet noget spillerlink endnu. Kopiér det fra Online Player hos Syrinscape.',
      noTrack:
        'Der er intet Jukebox-nummer med navnet ”{title}” i dette spil. Mods kan kun se numre, der er føjet til spillet.',
      soundUsed: 'Den lyd er allerede i denne playliste.',
      oneMood:
        'Syrinscape afspiller én stemning ad gangen, så en playliste, der afspiller alt, kan kun indeholde én.',
      oneYoutube:
        'Der kan kun afspilles ét element fra YouTube ad gangen, så en playliste, der afspiller alt, kan kun indeholde ét.',
      tooManyPlaylists: 'Et spil kan højst have {max} playlister.',
      tooManySounds: 'En playliste kan højst have {max} lyde.',
      tooManySoundsInAll: 'Playlisterne i et spil kan højst have {max} lyde i alt.',
      tooManyTriggers: 'Et spil kan højst have {max} triggere.',
      tooManyGroups: 'Soundboardet kan højst have {max} grupper.',
      tooManyButtons: 'En soundboard-gruppe kan højst have {max} knapper.',
      noGroup: 'Den soundboard-gruppe findes ikke længere.',
      needsPage: 'Den trigger skal bruge en side. Gå til siden, og vælg så ”Denne side”.',
      needsText: 'Den trigger skal bruge nogle ord at lytte efter.',
      noDoor: 'Åbn eller luk døren først, og tilføj så triggeren.',
      selectToken: 'Vælg væsenets token først, og klik så på knappen igen.',
      selectArea: 'Vælg først det token, der markerer området, og klik så på knappen igen.',
      internal: 'Noget gik galt i SceneScore. API-konsollen har detaljerne.',
    },
    handout: {
      open: 'Åbn Hjælp-handoutet',
      subtitle: 'Musik og lyde ud fra det, der sker i dit spil',
      columns: {
        command: 'Kommando',
        does: 'Hvad den gør',
        key: 'Nøgle',
        setting: 'Indstilling',
        code: 'Kode',
        language: 'Sprog',
        native: 'Eget navn',
        trigger: 'Trigger',
        when: 'Hvornår den afspiller',
        kind: 'Type',
        default: 'Standard',
      },
      overview: {
        heading: 'Overblik',
        body: 'SceneScore afspiller musik og lydeffekter ud fra det, der sker i dit spil, for eksempel når spillerne flyttes til en side, en kamp begynder, eller et væsen falder til 0 HP. Du lægger lyde i playlister og vælger så, hvad der starter hver playliste.',
        needs:
          'Numre fra Roll20s Jukebox kræver kun denne Mod. Syrinscape og YouTube kræver også browserudvidelsen SceneScore for Roll20, og til Syrinscape skal du have din egen Syrinscape-konto.',
      },
      start: {
        heading: 'Kom i gang',
        steps: [
          'Til Syrinscape eller YouTube skal du installere udvidelsen SceneScore for Roll20 og derefter åbne dette spil igen.',
          'Klik på SceneScore-knappen øverst i Roll20s sidepanel, og accepter meddelelsen.',
          'Til Syrinscape skal du åbne udvidelsens indstillinger og gemme dit Syrinscape-adgangstoken der. Skriv aldrig adgangstokenet i Roll20.',
          'Klik på ”Join audio” (slå lyden til) på fanen ”Audio” for selv at høre lyden.',
          'Lav en playliste, føj lyde til den, og tilføj så en trigger, der afspiller den. Brug udvidelsens panel, eller skriv !scenescore for at åbne menuen i chatten.',
        ],
      },
      players: {
        heading: 'Hvad spillerne skal bruge',
        body: 'Spillerne hører Jukebox-numre som normalt. Til Syrinscape skal du sende dem spillerlinket én gang: klik på ”Send the link to players” (send linket til spillerne) på panelets fane ”Audio” eller på ”Spillerlink” i menuen.',
        points: [
          'Med udvidelsen klikker spillerne på ”Join audio” én gang og hører alt inde i Roll20. De skal hverken bruge adgangstoken eller indstillinger.',
          'Uden udvidelsen klikker de på linket i chatten, som åbner afspilleren fra Syrinscape i en anden fane. YouTube-videoer vises som et link i chatten.',
          'Hver spiller kan indstille sin egen lydstyrke uden at ændre de andres.',
        ],
      },
      playlists: {
        heading: 'Playlister',
        body: 'En playliste er en lille samling lyde. Den kan blande stemninger og elementer fra Syrinscape, Jukebox-numre og YouTube.',
        points: [
          'Der spilles kun én playliste med baggrundsmusik ad gangen, og den stopper, når dens trigger slutter. Effekter afspilles oven i.',
          'Hver lyd har sin egen lydstyrke og kan gentages eller afspilles én gang. Hele playlisten har også en lydstyrke.',
          'Hver lyd har en kanal: Musik, Stemning, Effekter eller Stemme. I SceneScore-udvidelsen kan hver lytter indstille, hvor høj hver kanal er for dem selv.',
          '”Lydstyrke” i menuen bestemmer, hvor højt Syrinscape, Jukebox og YouTube hver især spiller for alle. Lydstyrken for Jukebox gælder kun numre, som SceneScore afspiller.',
          'En forsinkelse får en lyd til at starte nogle sekunder efter resten af playlisten, for eksempel torden efter et lyn.',
          'En playliste kan afspille alle sine lyde eller en tilfældig.',
          'Syrinscape gentager selv stemninger, musik og SFX, indtil de stoppes, så ”Én gang” gør ingen forskel for dem.',
          'Der kan kun afspilles én stemning fra Syrinscape og én YouTube-video ad gangen.',
        ],
        limits: 'Et spil kan have {playlists} playlister med {sounds} lyde i hver.',
      },
      triggers: {
        heading: 'Triggere',
        body: 'En trigger afspiller en playliste, når noget sker. Hvis flere kræver baggrundsmusik, vinder den første af disse: dit eget valg, et væsens tur, kamp, et område, en delt gruppes side, spillernes side. Når den slutter, tager den næste over igen.',
        points: [
          'Sidetriggere bruger den side, du ser på, når du tilføjer dem, ikke den, spillerne er på.',
          'Til et område skal du lægge et token over det, vælge tokenet og så tilføje triggeren. Tokenet kan ligge på et hvilket som helst lag.',
          'Et område afspiller kun, mens spillerne, eller en spiller der er flyttet væk fra de andre, er på dets side.',
          'Til én bestemt dør skal du først åbne eller lukke døren og derefter vælge ”Sidste dør”.',
          'Tokens på GM-laget afspiller ikke noget, medmindre du slår det til under Indstillinger.',
          'Skade, heling og 0 HP følger den tokenbjælke, der er valgt under Indstillinger.',
          '”Sæt triggere på pause” stopper dem alle. Playlister, du selv afspiller, virker stadig.',
          'Efter ”Stop alt” er en trigger stille, indtil den udløses igen. ”Tilbage til triggere” afspiller det, der passer til spillet lige nu.',
        ],
        lasting: 'Vedvarende',
        moment: 'Øjeblik',
        kinds:
          'En vedvarende trigger afspiller baggrundsmusik, så længe den gælder. Et øjeblik sker én gang.',
        options:
          'Hver trigger kan også have en chance for afspilning, en ventetid, før den kan afspille igen, og én side, den er begrænset til. Et spil kan have {triggers} triggere, og højst {effects} effekter starter inden for ét sekund.',
        when: {
          page: 'Afspiller, så længe spillerne er på siden',
          split: 'Afspiller, så længe en spiller, der er skilt fra de andre, er på siden',
          combat: 'Afspiller, så længe Turn Tracker er åben, på alle sider eller kun én',
          turn: 'Afspiller, så længe det er et tokens, et navns, spillernes eller alle andres tur',
          area: 'Afspiller, så længe et token er i det område, som et andet token markerer',
          round: 'Turn Tracker når tilbage til det første væsen, eller en rundetæller går op',
          death: 'Et tokens hit points falder til 0',
          revive: 'Et tokens hit points stiger fra 0',
          damage: 'Et token mister på én gang mindst det antal hit points, du vælger',
          crit: 'En d20, der tæller, viser 20',
          fumble: 'En d20, der tæller, viser 1',
          text: 'En offentlig besked eller et offentligt slag indeholder dine ord',
          leave: 'Et token flytter ud af området',
          door: 'En vilkårlig dør, eller én bestemt dør, åbnes eller lukkes',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'Handoutet SceneScore - Soundboard har en knap til hver playliste. Vil du selv vælge knapperne, så skriv !scenescore board, og lav grupper af playlister og enkelte lyde. Hvis noget bliver ved med at spille, stopper du det ved at klikke på dets knap igen.',
      },
      panel: {
        heading: 'Udvidelsens panel',
        points: [
          'Det viser, hvad der afspilles, med en stopknap til hver lyd, og indeholder dine playlister og triggere.',
          'På fanen ”Audio” kan du fastgøre det ved siden af sidepanelet eller flytte dets knap til toppen eller bunden af sidepanelet eller hen over kortet.',
          'Afspilleren fra Syrinscape holdes skjult. ”Show Syrinscape’s player” (vis afspilleren) åbner den, så du kan se dens egne meddelelser og vælge højttalere eller hovedtelefoner.',
          'Ifølge reglerne hos YouTube skal videoer være synlige, så en video har sit eget lille vindue. Du kan flytte det og ændre størrelsen.',
        ],
      },
      transfer: {
        heading: 'Brug dine playlister i et andet spil',
        steps: [
          'Skriv !scenescore export i dette spil. Åbn det handout, der bliver lavet, og kopiér teksten.',
          'Skriv !scenescore import i det andet spil. Indsæt teksten i det handout, der bliver lavet, og gem det.',
          'Klik på Importer på kortet i chatten.',
        ],
        body: 'Import tilføjer kun: intet ændres eller slettes. Sider, karakterer og Jukebox-numre findes ud fra deres navne. Triggere til ét bestemt token, område eller én bestemt dør eksporteres ikke.',
      },
      trouble: {
        heading: 'Hvis du ikke kan høre noget',
        points: [
          'Skriv !scenescore status. Så kan du se, om udvidelsen er forbundet, og hvad det seneste problem var.',
          'Tjek, at du har klikket på ”Join audio”, og at fanen ikke er slået på lydløs.',
          'Hvis panelet siger, at Syrinscape ikke er startet, så klik én gang inde i afspilleren.',
          'Hvis udvidelsen ikke er forbundet, så genindlæs spillet.',
          'Nogle YouTube-videoer kan ikke afspilles på andre websteder, og nogle viser reklamer først.',
          'Ser du stadig reklamer med YouTube Premium? Browseren blokerer måske tredjepartscookies, så YouTube ikke kan se, at du er logget ind. Log ind på YouTube i samme browser, og tillad derefter tredjepartscookies for app.roll20.net i browserens indstillinger.',
        ],
      },
      privacy: {
        heading: 'Privatliv',
        body: 'Dit Syrinscape-adgangstoken bliver i browserudvidelsen og sendes kun til Syrinscape. Denne Mod gemmer playlister, triggere og spillerlinket i dette spil, men aldrig adgangstokenet.',
        youtube:
          'Når en lyd afspilles, kan Syrinscape eller YouTube se lytterens IP-adresse, ligesom på deres egne websteder. Disse vilkår gælder for YouTube-videoer:',
      },
      authors: {
        heading: 'Til Mod-udviklere',
        body: 'Andre Mods kan afspille playlister ud fra navn eller ID. Hvert kald returnerer false, når playlisten ikke findes, undtagen stopAll, som ikke returnerer noget.',
        ready:
          'Indtil Roll20 er klar, returnerer play og stop false. Andre Mods kan også sende SceneScores kommandoer med sendChat.',
      },
      commands: {
        heading: 'Kommandoer',
        body: 'Kun GM’en kan bruge disse kommandoer.',
      },
      settings: {
        heading: 'Indstillinger',
        body: '”{language}” og ”{ready}” kan også indstilles på Mod-siden på skærmen API Scripts.',
      },
      languages: {
        heading: 'Sprog',
        body: 'Klik på en kode for at ændre sproget på kort og handouts.',
        panel: 'Browserudvidelsens eget panel er på engelsk.',
      },
      credits: {
        heading: 'Medvirkende',
        unofficial:
          'SceneScore er uofficiel. Den er ikke lavet eller understøttet af Roll20, Syrinscape eller YouTube.',
      },
    },
  };

  const TRANSLATION$j = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Auslöser',
      trigger: 'Auslöser',
      newTrigger: 'Neuer Auslöser',
      settings: 'SceneScore-Einstellungen',
      status: 'SceneScore-Status',
      help: 'SceneScore-Befehle',
      link: 'Spieler-Link',
      board: 'Soundboard',
      export: 'SceneScore-Export',
      import: 'SceneScore-Import',
      volume: 'Lautstärke',
    },
    welcome: {
      body: '**SceneScore {version}** ist installiert. Erstelle eine Playlist und füge dann einen Auslöser hinzu, der sie abspielt. Jukebox-Titel laufen sofort. Für Syrinscape und YouTube brauchst du die Browsererweiterung SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    menu: {
      music: 'Musik: **{name}**',
      musicManual: 'Musik: **{name}** (von dir gewählt)',
      noMusic: 'Keine Hintergrundmusik.',
      effects: 'Effekte: {names}',
      paused: 'Die Auslöser sind pausiert. Playlists, die du selbst startest, laufen trotzdem.',
      noExtension:
        'Die Erweiterung ist nicht verbunden, daher können keine Sounds von Syrinscape laufen.',
    },
    playlists: {
      none: 'Es gibt noch keine Playlists.',
      empty: 'Diese Playlist enthält noch keine Sounds.',
      background: '**Hintergrundmusik**',
      effect: '**Effekte**',
      kinds:
        'Bei Hintergrundmusik läuft immer nur eine Playlist, und sie stoppt, wenn ihr Auslöser endet. Effekte laufen zusätzlich darüber.',
      add: '**Sound hinzufügen**',
      whole: '**Ganze Playlist**',
    },
    volumes: {
      body: 'Wie laut jede Quelle für alle ist. Jukebox gilt nur für Titel, die SceneScore abspielt.',
    },
    sources: {
      mood: 'Syrinscape-Stimmung',
      element: 'Syrinscape-Element',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape-Lautstärke',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musik',
      ambience: 'Atmosphäre',
      effects: 'Effekte',
      voice: 'Stimme',
    },
    names: {
      video: 'YouTube-Video',
      list: 'YouTube-Playlist',
    },
    triggerKinds: {
      page: 'Spieler auf einer Seite',
      split: 'Getrennte Gruppe auf einer Seite',
      combat: 'Turn Tracker offen',
      turn: 'Zug einer Kreatur',
      area: 'Token in einem Bereich',
      round: 'Neue Runde',
      death: 'Fällt auf 0 TP',
      revive: 'Von 0 TP geheilt',
      damage: 'Erleidet Schaden',
      crit: 'Natürliche 20',
      fumble: 'Natürliche 1',
      text: 'Chattext',
      leave: 'Token verlässt einen Bereich',
      door: 'Tür',
    },
    who: {
      any: 'alle',
      players: 'Spielercharaktere',
      others: 'alle anderen',
      anyRolls: 'alle',
      playersRolls: 'Spieler',
      othersRolls: 'die SL',
    },
    triggers: {
      none: 'Es gibt noch keine Auslöser.',
      needPlaylist: 'Erstelle zuerst eine Playlist: Ein Auslöser spielt eine Playlist ab.',
      plays: 'Spielt **{name}**',
      chooseKind: 'Was soll den Sound starten?',
      choosePlaylist: '**{kind}**: Welche Playlist soll laufen?',
      chooseWhat: '**{kind}** spielt **{name}**. Wähle aus:',
      pageHint:
        'Gemeint ist die Seite, die du gerade ansiehst, nicht die, auf der die Spieler sind.',
      splitHint:
        'Gemeint ist die Seite, die du gerade ansiehst. Der Sound läuft, solange ein von den anderen getrennter Spieler dort ist.',
      areaHint:
        'Wähle zuerst das Token aus, das den Bereich markiert. Es kann auf jeder Ebene liegen.',
      doorHint:
        'Für eine einzelne Tür öffne oder schließe sie zuerst. Mods können nicht sehen, welche Tür du ausgewählt hast.',
      textHint:
        'Läuft, wenn eine öffentliche Chatnachricht oder ein öffentlicher Wurf diese Wörter enthält, zum Beispiel den Namen eines Zaubers.',
      onPage: 'nur auf {page}',
      damageDetail: '{amount} oder mehr, {who}',
      textDetail: '„{text}“',
      opensAny: 'eine beliebige Tür geht auf',
      closesAny: 'eine beliebige Tür geht zu',
      eitherAny: 'eine beliebige Tür geht auf oder zu',
      opensOne: 'eine bestimmte Tür geht auf',
      closesOne: 'eine bestimmte Tür geht zu',
      eitherOne: 'eine bestimmte Tür geht auf oder zu',
      deletedPage: 'eine gelöschte Seite',
      deletedToken: 'ein gelöschter Charakter',
      oneToken: 'ein bestimmtes Token',
    },
    choices: {
      selected: 'Gewähltes Token',
      byName: 'Nach Name',
      players: 'Spieler',
      others: 'Alle anderen',
      any: 'Alle',
      anyPage: 'Jede Seite',
      thisPage: 'Diese Seite',
      text: 'Wörter eingeben',
      doorOpens: 'Jede Tür: auf',
      doorCloses: 'Jede Tür: zu',
      lastOpens: 'Letzte Tür: auf',
      lastCloses: 'Letzte Tür: zu',
    },
    buttons: {
      menu: 'Menü',
      play: 'Abspielen',
      stop: 'Stopp',
      stopall: 'Alles stoppen',
      pause: 'Auslöser pausieren',
      resume: 'Auslöser fortsetzen',
      auto: 'Zurück zu Auslösern',
      playlists: 'Playlists',
      triggers: 'Auslöser',
      board: 'Soundboard',
      link: 'Spieler-Link',
      status: 'Status',
      settings: 'Einstellungen',
      help: 'Hilfe',
      hideReady: 'Beim Laden ausblenden',
      edit: 'Bearbeiten',
      on: 'An',
      off: 'Aus',
      newBackground: 'Neue Musik',
      newEffect: 'Neuer Effekt',
      percent: '{volume} %',
      volume: 'Lautstärke {volume} %',
      loops: 'Schleife',
      once: 'Einmal',
      remove: 'Löschen',
      delay: 'Verzögert {delay} s',
      addMood: 'Stimmung',
      addElement: 'Element',
      addJukebox: 'Jukebox-Titel',
      addYoutube: 'YouTube',
      pickAll: 'Spielt alle Sounds',
      pickOne: 'Spielt einen zufällig',
      toEffect: 'Zum Effekt machen',
      toBackground: 'Zu Musik machen',
      addTrigger: 'Neuer Auslöser',
      macro: 'Makro erstellen',
      rename: 'Umbenennen',
      delete: 'Löschen',
      turnOn: 'Einschalten',
      turnOff: 'Ausschalten',
      test: 'Testen',
      changePlaylist: 'Playlist ändern',
      chance: 'Chance {chance} %',
      cooldown: '{cooldown} s warten',
      thisPage: 'Nur diese Seite',
      anyPage: 'Jede Seite',
      editBoard: 'Soundboard ändern',
      newGroup: 'Neue Gruppe',
      addPlaylist: 'Playlist hinzufügen',
      addSounds: 'Sounds hinzufügen',
      allSounds: 'Alle',
      back: 'Zurück',
      export: 'Exportieren',
      import: 'Importieren',
    },
    board: {
      subtitle: 'Nur die SL kann dieses Handout sehen',
      open: 'Soundboard-Handout öffnen',
      background: 'Musik',
      effect: 'Effekte',
      empty: 'Es gibt noch nichts abzuspielen. Erstelle zuerst eine Playlist.',
      none: 'Du hast noch keine Gruppen, daher zeigt das Handout alle Playlists. Erstelle eine Gruppe, um die Schaltflächen selbst auszuwählen.',
      noButtons: 'Diese Gruppe hat noch keine Schaltflächen.',
      chooseSounds: 'Sounds aus **{name}** zu **{group}** hinzufügen:',
    },
    transfer: {
      open: 'Handout öffnen',
      exported:
        'Deine Playlists, Auslöser und Soundboard-Gruppen stehen in einem Handout, bereit für ein anderes Spiel.',
      tied: 'Ausgelassene Auslöser, weil sie zu einem bestimmten Token oder einer bestimmten Tür in diesem Spiel gehören: {count}.',
      exportBody:
        'Um das in einem anderen Spiel zu verwenden, kopiere den gesamten Text unten. Tippe im anderen Spiel !scenescore import, füge den Text in das Handout ein, das dabei entsteht, speichere es und klicke dann auf Importieren.',
      importBody:
        'Ersetze diesen Text durch den Text des Handouts SceneScore - Export aus deinem anderen Spiel. Speichere das Handout und klicke dann im Chat auf Importieren.',
      paste:
        'Füge den Text des Handouts SceneScore - Export aus deinem anderen Spiel in das Import-Handout ein und speichere es. Klicke dann auf Importieren.',
      imported:
        'Hinzugefügte Playlists: {playlists}. Auslöser: {triggers}. Soundboard-Gruppen: {groups}.',
      same: 'Schon vorhanden, daher nicht noch einmal hinzugefügt: {count}.',
      left: 'Ausgelassen, weil es die Seite, den Charakter oder den Titel in diesem Spiel nicht gibt:',
    },
    ask: {
      channel: 'Kanal',
      name: 'Name',
      nameOptional: 'Name (optional)',
      volume: 'Lautstärke, 0 bis 100',
      syrinscapeId: 'ID-Nummer bei Syrinscape',
      track: 'Jukebox-Titel',
      youtube: 'Link zu einem YouTube-Video oder einer Playlist',
      playlist: 'Playlist',
      tokenName: 'Name des Tokens',
      damage: 'Mindestschaden auf einmal',
      text: 'Wörter, auf die geachtet wird',
      chance: 'Chance, dass es läuft, 1 bis 100',
      cooldown: 'Sekunden, bis es wieder laufen kann',
      bar: 'Welcher Token-Balken enthält die Trefferpunkte?',
      link: 'Spieler-Link von Syrinscape',
      delete: '{name} und die zugehörigen Auslöser löschen?',
      deleteGroup: 'Die Gruppe {name} löschen?',
      delay: 'Sekunden Wartezeit vor dem Abspielen',
      language: 'Sprache',
    },
    values: {
      on: 'An',
      off: 'Aus',
      yes: 'Ja',
      no: 'Nein',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Sprache', desc: 'Die Sprache der Karten und Handouts.' },
      hpBar: {
        label: 'Token-Balken mit Trefferpunkten',
        desc: 'Der Balken, den die Auslöser für 0 TP, Heilung und Schaden beobachten: 1, 2 oder 3.',
      },
      cooldown: {
        label: 'Wartezeit, bis ein Auslöser wieder abspielen kann',
        desc: 'In Sekunden. Jeder Auslöser kann auch eine eigene haben.',
      },
      hiddenTokens: {
        label: 'Tokens auf der SL-Ebene zählen auch',
        desc: 'Anfangs aus, damit kein Sound einen Hinterhalt verrät.',
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Eine kurze Karte für die SL bei jedem Start der API-Sandbox.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Erweiterung: **verbunden** ({version})',
      notConnected: 'Erweiterung: **nicht verbunden**',
      linkSet: 'Der Spieler-Link ist hinterlegt.',
      linkNotSet:
        'Der Spieler-Link ist nicht hinterlegt, daher können die Spieler Syrinscape nicht hören.',
      counts: 'Playlists: {playlists}. Eingeschaltete Auslöser: {triggers}.',
      problem: 'Letztes Problem: {problem}',
    },
    link: {
      join: '**Audio für dieses Spiel.** Mit der SceneScore-Erweiterung klickst du auf ihre Schaltfläche „Join audio“ (Audio einschalten). Ohne sie: {open} und einmal hineinklicken.',
      open: 'Player öffnen',
      removed:
        'Der Spieler-Link wurde aus diesem Spiel entfernt. Spieler, die ihn schon haben, können ihn weiter benutzen.',
    },
    tube: {
      playing: 'Läuft gerade: {video}',
      stopped: 'Das Video wurde gestoppt.',
      volume: 'Videolautstärke: {volume} %',
    },
    macro: {
      made: 'Das Makro **{name}** ist jetzt in deiner Sammlung.',
    },
    help: {
      menu: 'Das Menü öffnen.',
      play: 'Eine Playlist über ihren Namen oder ihre ID abspielen oder stoppen.',
      auto: 'Die Musik wieder den Auslösern überlassen.',
      stopall: 'Alles stoppen.',
      pause: 'Die Auslöser pausieren oder fortsetzen.',
      volume:
        'Die Lautstärke von Syrinscape, der Jukebox oder YouTube für alle festlegen oder um einen Wert ändern. Ohne weitere Angabe öffnet der Befehl die Karte „Lautstärke“.',
      playlists: 'Die Playlists auflisten.',
      new: 'Eine Playlist für Hintergrundmusik oder Effekte erstellen.',
      addSyrinscape: 'Eine Stimmung oder ein Element von Syrinscape zu einer Playlist hinzufügen.',
      addJukebox: 'Einen Jukebox-Titel zu einer Playlist hinzufügen.',
      addYoutube: 'Ein Video oder eine Playlist von YouTube zu einer Playlist hinzufügen.',
      sound: 'Einen Sound einer Playlist ändern. Die Verzögerung wird in Sekunden angegeben.',
      triggers: 'Die Auslöser auflisten oder einen hinzufügen.',
      board: 'Die Schaltflächen des Soundboard-Handouts auswählen.',
      press:
        'Eine Playlist oder einen ihrer Sounds abspielen oder stoppen. Für Makros und das Soundboard.',
      export: 'Playlists, Auslöser und Soundboard für ein anderes Spiel in ein Handout schreiben.',
      import: 'Hinzufügen, was ein anderes Spiel exportiert hat.',
      handouts: 'Die Handouts für Hilfe und Soundboard neu schreiben.',
      link: 'Den Syrinscape-Link für die Spieler speichern und ihnen senden oder ihn entfernen.',
      status: 'Zeigen, ob die Erweiterung verbunden ist.',
      set: 'Die Einstellungen öffnen oder eine ändern.',
      help: 'Diese Befehlsliste zeigen.',
    },
    failures: {
      'http-401':
        'Syrinscape hat deinen Zugangs-Token nicht akzeptiert. Prüfe ihn in den Optionen der Erweiterung.',
      'http-403':
        'Syrinscape hat abgelehnt. Vielleicht ist dieser Sound nicht in deinem Abo enthalten.',
      'http-404': 'Syrinscape hat keinen Sound mit dieser ID.',
      'no-token':
        'Trage zuerst deinen Syrinscape-Zugangs-Token in den Optionen der Erweiterung ein.',
      timeout: 'Syrinscape hat nicht rechtzeitig geantwortet.',
      network: 'Syrinscape war nicht erreichbar.',
      late: 'Der Sound kam zu spät an und wurde deshalb nicht abgespielt.',
      other: 'Das hat nicht geklappt ({reason}).',
    },
    errors: {
      gmOnly: 'Nur die SL kann SceneScore-Befehle verwenden.',
      unknownCommand: 'Unbekannter SceneScore-Befehl: {command}',
      noPlaylist: 'Es gibt keine Playlist namens „{name}“.',
      emptyPlaylist: 'Die Playlist „{name}“ enthält noch keine Sounds.',
      noSound: 'Dieser Sound ist nicht mehr in der Playlist.',
      noTrigger: 'Diesen Auslöser gibt es nicht mehr.',
      unknownTrigger: 'Diese Art von Auslöser gibt es nicht.',
      notConnected:
        'Die SceneScore-Erweiterung ist nicht verbunden, daher kann Syrinscape nichts abspielen. Installiere sie und lade diese Seite neu.',
      newUsage: 'So erstellst du eine Playlist: new background oder new effect, dann ein Name.',
      addUsage:
        'So fügst du einen Sound hinzu: add, die ID der Playlist, dann mood, element, jukebox oder youtube.',
      nameUsed: 'Es gibt schon eine Playlist namens „{name}“.',
      badValue: '„{value}“ kann dort nicht verwendet werden.',
      badSetting: '{key} kann nicht auf „{value}“ gesetzt werden.',
      badSyrinscapeId: 'Das ist keine Syrinscape-ID. Sie ist eine Zahl, zum Beispiel 1234.',
      badYoutube: 'Das ist kein Link zu einem Video oder einer Playlist auf YouTube.',
      badLink: 'Das ist kein Spieler-Link von Syrinscape. Er endet auf /player/.',
      noLink:
        'Es ist noch kein Spieler-Link hinterlegt. Kopiere ihn aus dem Online Player von Syrinscape.',
      noTrack:
        'In diesem Spiel gibt es keinen Jukebox-Titel namens „{title}“. Mods sehen nur Titel, die dem Spiel hinzugefügt wurden.',
      soundUsed: 'Dieser Sound ist schon in dieser Playlist.',
      oneMood:
        'Syrinscape spielt immer nur eine Stimmung, daher kann eine Playlist, die alles abspielt, nur eine enthalten.',
      oneYoutube:
        'Von YouTube kann immer nur ein Eintrag laufen, daher kann eine Playlist, die alles abspielt, nur einen enthalten.',
      tooManyPlaylists: 'Ein Spiel kann höchstens {max} Playlists enthalten.',
      tooManySounds: 'Eine Playlist kann höchstens {max} Sounds enthalten.',
      tooManySoundsInAll:
        'Die Playlists eines Spiels können zusammen höchstens {max} Sounds enthalten.',
      tooManyTriggers: 'Ein Spiel kann höchstens {max} Auslöser enthalten.',
      tooManyGroups: 'Das Soundboard kann höchstens {max} Gruppen enthalten.',
      tooManyButtons: 'Eine Soundboard-Gruppe kann höchstens {max} Schaltflächen enthalten.',
      noGroup: 'Diese Soundboard-Gruppe gibt es nicht mehr.',
      needsPage:
        'Dieser Auslöser braucht eine Seite. Rufe die Seite auf und wähle dann „Diese Seite“.',
      needsText: 'Dieser Auslöser braucht Wörter, auf die er achten soll.',
      noDoor: 'Öffne oder schließe zuerst die Tür und füge dann den Auslöser hinzu.',
      selectToken:
        'Wähle zuerst das Token der Kreatur aus und klicke dann noch einmal auf die Schaltfläche.',
      selectArea:
        'Wähle zuerst das Token aus, das den Bereich markiert, und klicke dann noch einmal auf die Schaltfläche.',
      internal: 'In SceneScore ist etwas schiefgelaufen. Die Details stehen in der API-Konsole.',
    },
    handout: {
      open: 'Hilfe-Handout öffnen',
      subtitle: 'Musik und Sounds, passend zum Geschehen in deinem Spiel',
      columns: {
        command: 'Befehl',
        does: 'Funktion',
        key: 'Schlüssel',
        setting: 'Einstellung',
        code: 'Code',
        language: 'Sprache',
        native: 'Eigenbezeichnung',
        trigger: 'Auslöser',
        when: 'Wann er spielt',
        kind: 'Art',
        default: 'Standard',
      },
      overview: {
        heading: 'Überblick',
        body: 'SceneScore spielt Musik und Soundeffekte passend zu dem, was in deinem Spiel passiert: Die Spieler wechseln auf eine Seite, ein Kampf beginnt oder eine Kreatur fällt auf 0 TP. Du legst Sounds in Playlists ab und bestimmst dann, was welche Playlist startet.',
        needs:
          'Für Titel aus der Roll20-Jukebox genügt dieser Mod. Syrinscape und YouTube brauchen außerdem die Browsererweiterung SceneScore for Roll20, und für Syrinscape brauchst du ein eigenes Syrinscape-Konto.',
      },
      start: {
        heading: 'Erste Schritte',
        steps: [
          'Für Syrinscape oder YouTube installiere die Erweiterung SceneScore for Roll20 und öffne dieses Spiel dann neu.',
          'Klicke oben in der Seitenleiste von Roll20 auf die SceneScore-Schaltfläche und stimme dem Hinweis zu.',
          'Für Syrinscape öffne die Optionen der Erweiterung und speichere dort deinen Syrinscape-Zugangs-Token. Gib diesen Token niemals in Roll20 ein.',
          'Klicke auf dem Tab „Audio“ auf „Join audio“ (Audio einschalten), um den Ton selbst zu hören.',
          'Erstelle eine Playlist, füge Sounds hinzu und dann einen Auslöser, der sie abspielt. Nutze dafür das Panel der Erweiterung oder öffne das Menü im Chat mit !scenescore.',
        ],
      },
      players: {
        heading: 'Was Spieler brauchen',
        body: 'Jukebox-Titel hören die Spieler wie gewohnt. Für Syrinscape sende ihnen einmal den Spieler-Link: Klicke im Panel auf dem Tab „Audio“ auf „Send the link to players“ (Link an Spieler senden) oder im Menü auf „Spieler-Link“.',
        points: [
          'Mit der Erweiterung klicken Spieler einmal auf „Join audio“ und hören alles direkt in Roll20. Sie brauchen weder einen Zugangs-Token noch Einstellungen.',
          'Ohne die Erweiterung klicken sie auf den Link im Chat, der den Player von Syrinscape in einem anderen Tab öffnet. YouTube-Videos erscheinen als Link im Chat.',
          'Jeder Spieler kann seine eigene Lautstärke einstellen, ohne die der anderen zu verändern.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Eine Playlist ist eine kleine Sammlung von Sounds. Sie kann Stimmungen und Elemente von Syrinscape, Jukebox-Titel und YouTube mischen.',
        points: [
          'Bei Hintergrundmusik läuft immer nur eine Playlist, und sie stoppt, wenn ihr Auslöser endet. Effekte laufen zusätzlich darüber.',
          'Jeder Sound hat seine eigene Lautstärke und kann in Schleife oder einmal laufen. Auch die ganze Playlist hat eine Lautstärke.',
          'Jeder Sound hat einen Kanal: Musik, Atmosphäre, Effekte oder Stimme. In der SceneScore-Erweiterung kann jede Person einstellen, wie laut jeder Kanal für sie selbst ist.',
          'Mit „Lautstärke“ im Menü legst du fest, wie laut Syrinscape, die Jukebox und YouTube jeweils für alle sind. Die Jukebox-Lautstärke gilt nur für Titel, die SceneScore abspielt.',
          'Mit einer Verzögerung startet ein Sound einige Sekunden nach dem Rest seiner Playlist, zum Beispiel der Donner nach dem Blitz.',
          'Eine Playlist kann alle ihre Sounds abspielen oder einen zufälligen.',
          'Syrinscape wiederholt Stimmungen, Musik und SFX von selbst, bis sie gestoppt werden. „Einmal“ bewirkt bei ihnen daher nichts.',
          'Es können immer nur eine Stimmung von Syrinscape und ein Video von YouTube gleichzeitig laufen.',
        ],
        limits: 'Ein Spiel kann {playlists} Playlists mit je {sounds} Sounds enthalten.',
      },
      triggers: {
        heading: 'Auslöser',
        body: 'Ein Auslöser spielt eine Playlist ab, wenn etwas passiert. Verlangen mehrere nach Hintergrundmusik, gewinnt der erste in dieser Reihenfolge: deine eigene Wahl, der Zug einer Kreatur, Kampf, ein Bereich, die Seite einer getrennten Gruppe, die Seite der Spieler. Endet er, übernimmt wieder der nächste.',
        points: [
          'Auslöser für Seiten verwenden die Seite, die du beim Hinzufügen ansiehst, nicht die, auf der die Spieler sind.',
          'Für einen Bereich lege ein Token darüber, wähle dieses Token aus und füge dann den Auslöser hinzu. Das Token kann auf jeder Ebene liegen.',
          'Ein Bereich spielt nur, solange die Spieler oder ein von den anderen getrennter Spieler auf seiner Seite sind.',
          'Für eine einzelne Tür öffne oder schließe zuerst diese Tür und wähle dann „Letzte Tür“.',
          'Tokens auf der SL-Ebene lösen nichts aus, außer du schaltest das in den Einstellungen ein.',
          'Schaden, Heilung und 0 TP richten sich nach dem Token-Balken, der in den Einstellungen gewählt ist.',
          '„Auslöser pausieren“ hält alle an. Playlists, die du selbst startest, laufen trotzdem.',
          'Nach „Alles stoppen“ bleibt ein Auslöser still, bis er das nächste Mal ausgelöst wird. „Zurück zu Auslösern“ spielt, was im Spiel gerade passt.',
        ],
        lasting: 'Anhaltend',
        moment: 'Moment',
        kinds:
          'Ein anhaltender Auslöser spielt Hintergrundmusik, solange er gilt. Ein Moment passiert einmal.',
        options:
          'Jeder Auslöser kann außerdem eine Chance haben, dass er spielt, eine Wartezeit, bis er wieder spielen kann, und eine Seite, auf die er beschränkt ist. Ein Spiel kann {triggers} Auslöser enthalten, und innerhalb einer Sekunde starten höchstens {effects} Effekte.',
        when: {
          page: 'Spielt, solange die Spieler auf der Seite sind',
          split: 'Spielt, solange ein von den anderen getrennter Spieler auf der Seite ist',
          combat: 'Spielt, solange der Turn Tracker offen ist, auf jeder Seite oder nur auf einer',
          turn: 'Spielt, solange ein Token, ein Name, die Spieler oder alle anderen am Zug sind',
          area: 'Spielt, solange ein Token in dem Bereich ist, den ein anderes Token markiert',
          round: 'Der Turn Tracker ist wieder bei der ersten Kreatur, oder ein Rundenzähler steigt',
          death: 'Die Trefferpunkte eines Tokens fallen auf 0',
          revive: 'Die Trefferpunkte eines Tokens steigen von 0 aus wieder',
          damage:
            'Ein Token verliert auf einmal mindestens so viele Trefferpunkte, wie du festlegst',
          crit: 'Ein d20, der zählt, zeigt 20',
          fumble: 'Ein d20, der zählt, zeigt 1',
          text: 'Eine öffentliche Nachricht oder ein öffentlicher Wurf enthält deine Wörter',
          leave: 'Ein Token verlässt den Bereich',
          door: 'Eine beliebige oder eine bestimmte Tür geht auf oder zu',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'Das Handout SceneScore - Soundboard hat eine Schaltfläche für jede Playlist. Um die Schaltflächen selbst auszuwählen, tippe !scenescore board und stelle Gruppen aus Playlists und einzelnen Sounds zusammen. Läuft etwas dauerhaft, stoppt ein Klick auf seine Schaltfläche es wieder.',
      },
      panel: {
        heading: 'Das Panel der Erweiterung',
        points: [
          'Es zeigt, was gerade läuft, mit einem Stopp für jeden Sound, und enthält deine Playlists und Auslöser.',
          'Auf dem Tab „Audio“ kannst du es neben der Seitenleiste andocken oder seine Schaltfläche oben oder unten in die Seitenleiste oder über die Karte verschieben.',
          'Der Player von Syrinscape bleibt unsichtbar. „Show Syrinscape’s player“ (Player anzeigen) öffnet ihn, falls du seine Hinweise sehen oder Lautsprecher oder Kopfhörer auswählen willst.',
          'Nach den Regeln von YouTube müssen die Videos sichtbar bleiben, daher hat ein Video ein eigenes kleines Fenster. Du kannst es verschieben und seine Größe ändern.',
        ],
      },
      transfer: {
        heading: 'Deine Playlists in einem anderen Spiel verwenden',
        steps: [
          'Tippe in diesem Spiel !scenescore export. Öffne das Handout, das dabei entsteht, und kopiere seinen Text.',
          'Tippe im anderen Spiel !scenescore import. Füge den Text in das Handout ein, das dabei entsteht, und speichere es.',
          'Klicke auf der Karte im Chat auf Importieren.',
        ],
        body: 'Beim Importieren wird nur hinzugefügt: Nichts wird geändert oder gelöscht. Seiten, Charaktere und Jukebox-Titel werden über ihren Namen gefunden. Auslöser für ein bestimmtes Token, einen Bereich oder eine einzelne Tür werden nicht exportiert.',
      },
      trouble: {
        heading: 'Wenn du nichts hörst',
        points: [
          'Tippe !scenescore status. Du siehst dann, ob die Erweiterung verbunden ist und was das letzte Problem war.',
          'Prüfe, ob du auf „Join audio“ geklickt hast und ob der Tab nicht stummgeschaltet ist.',
          'Wenn das Panel meldet, dass Syrinscape nicht gestartet ist, klicke einmal in dessen Player.',
          'Wenn die Erweiterung nicht verbunden ist, lade das Spiel neu.',
          'Manche YouTube-Videos lassen sich nicht auf anderen Websites abspielen, und manche zeigen zuerst Werbung.',
          'Siehst du trotz YouTube Premium noch Werbung? Vielleicht blockiert der Browser Drittanbieter-Cookies, sodass YouTube nicht erkennt, dass du angemeldet bist. Melde dich im selben Browser bei YouTube an und erlaube dann in den Einstellungen des Browsers Drittanbieter-Cookies für app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'Datenschutz',
        body: 'Dein Syrinscape-Zugangs-Token bleibt in der Browsererweiterung und wird nur an Syrinscape gesendet. Dieser Mod speichert Playlists, Auslöser und den Spieler-Link in diesem Spiel, aber niemals den Zugangs-Token.',
        youtube:
          'Wenn ein Sound läuft, kann Syrinscape oder YouTube die IP-Adresse der Zuhörer sehen, wie auf den eigenen Websites. Für YouTube-Videos gelten diese Bedingungen:',
      },
      authors: {
        heading: 'Für Mod-Autoren',
        body: 'Andere Mods können Playlists über Name oder ID abspielen. Jeder Aufruf gibt false zurück, wenn es die Playlist nicht gibt, außer stopAll, das nichts zurückgibt.',
        ready:
          'Solange Roll20 noch nicht bereit ist, geben play und stop false zurück. Andere Mods können die Befehle von SceneScore auch mit sendChat senden.',
      },
      commands: {
        heading: 'Befehle',
        body: 'Nur die SL kann diese Befehle verwenden.',
      },
      settings: {
        heading: 'Einstellungen',
        body: '„{language}“ und „{ready}“ lassen sich auch auf der Seite des Mods im Bereich API Scripts einstellen.',
      },
      languages: {
        heading: 'Sprachen',
        body: 'Klicke auf einen Code, um die Sprache der Karten und Handouts zu ändern.',
        panel: 'Das Panel der Browsererweiterung selbst ist auf Englisch.',
      },
      credits: {
        heading: 'Mitwirkende',
        unofficial:
          'SceneScore ist inoffiziell. Es wird nicht von Roll20, Syrinscape oder YouTube hergestellt oder unterstützt.',
      },
    },
  };

  const TRANSLATION$i = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlist',
      triggers: 'Εναύσματα',
      trigger: 'Έναυσμα',
      newTrigger: 'Νέο έναυσμα',
      settings: 'Ρυθμίσεις SceneScore',
      status: 'Κατάσταση SceneScore',
      help: 'Εντολές SceneScore',
      link: 'Σύνδεσμος παικτών',
      board: 'Soundboard',
      export: 'Εξαγωγή SceneScore',
      import: 'Εισαγωγή SceneScore',
      volume: 'Ένταση',
    },
    welcome: {
      body: 'Το **SceneScore {version}** εγκαταστάθηκε. Φτιάξτε μια playlist και μετά προσθέστε ένα έναυσμα που την παίζει. Τα κομμάτια του Jukebox παίζουν αμέσως. Το Syrinscape και το YouTube χρειάζονται την επέκταση προγράμματος περιήγησης SceneScore for Roll20.',
    },
    ready: {
      body: 'Το **SceneScore {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το API sandbox, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    menu: {
      music: 'Μουσική: **{name}**',
      musicManual: 'Μουσική: **{name}** (δική σας επιλογή)',
      noMusic: 'Δεν παίζει μουσική υπόκρουση.',
      effects: 'Εφέ: {names}',
      paused: 'Τα εναύσματα είναι σε παύση. Οι playlist που βάζετε εσείς παίζουν κανονικά.',
      noExtension: 'Η επέκταση δεν είναι συνδεδεμένη, οπότε οι ήχοι του Syrinscape δεν παίζουν.',
    },
    playlists: {
      none: 'Δεν υπάρχουν ακόμα playlist.',
      empty: 'Αυτή η playlist δεν έχει ακόμα ήχους.',
      background: '**Μουσική υπόκρουση**',
      effect: '**Εφέ**',
      kinds:
        'Ως μουσική υπόκρουση παίζει μία playlist τη φορά και σταματά όταν τελειώσει το έναυσμά της. Τα εφέ ακούγονται πάνω από τη μουσική.',
      add: '**Προσθήκη ήχου**',
      whole: '**Ολόκληρη η playlist**',
    },
    volumes: {
      body: 'Πόσο δυνατά ακούγεται κάθε πηγή για όλους. Το Jukebox αφορά μόνο τα κομμάτια που παίζει το SceneScore.',
    },
    sources: {
      mood: 'Ατμόσφαιρα Syrinscape',
      element: 'Στοιχείο Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Ένταση Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Μουσική',
      ambience: 'Ατμόσφαιρα',
      effects: 'Εφέ',
      voice: 'Φωνή',
    },
    names: {
      video: 'Βίντεο YouTube',
      list: 'Playlist YouTube',
    },
    triggerKinds: {
      page: 'Παίκτες σε σελίδα',
      split: 'Χωρισμένη ομάδα σε σελίδα',
      combat: 'Ανοιχτή σειρά πρωτοβουλίας',
      turn: 'Σειρά πλάσματος',
      area: 'Πιόνι σε περιοχή',
      round: 'Νέος γύρος',
      death: 'Πτώση στα 0 HP',
      revive: 'Θεραπεία από 0 HP',
      damage: 'Λήψη ζημιάς',
      crit: 'Φυσικό 20',
      fumble: 'Φυσικό 1',
      text: 'Κείμενο στη συνομιλία',
      leave: 'Πιόνι φεύγει από περιοχή',
      door: 'Πόρτα',
    },
    who: {
      any: 'οποιοσδήποτε',
      players: 'χαρακτήρες των παικτών',
      others: 'όλοι οι υπόλοιποι',
      anyRolls: 'οποιοσδήποτε',
      playersRolls: 'παίκτες',
      othersRolls: 'ο GM',
    },
    triggers: {
      none: 'Δεν υπάρχουν ακόμα εναύσματα.',
      needPlaylist: 'Φτιάξτε πρώτα μια playlist: ένα έναυσμα παίζει μια playlist.',
      plays: 'Παίζει: **{name}**',
      chooseKind: 'Τι θα ξεκινά τον ήχο;',
      choosePlaylist: '**{kind}**: ποια playlist να παίζει;',
      chooseWhat: '**{kind}**: θα παίζει **{name}**. Επιλέξτε ένα:',
      pageHint: 'Εννοείται η σελίδα που βλέπετε τώρα, όχι εκείνη όπου βρίσκονται οι παίκτες.',
      splitHint:
        'Εννοείται η σελίδα που βλέπετε τώρα. Παίζει όσο βρίσκεται εκεί κάποιος παίκτης που μεταφέρθηκε χωριστά από τους άλλους.',
      areaHint:
        'Επιλέξτε πρώτα το πιόνι που ορίζει την περιοχή. Μπορεί να είναι σε οποιοδήποτε επίπεδο.',
      doorHint:
        'Για μία συγκεκριμένη πόρτα, ανοίξτε την ή κλείστε την πρώτα. Τα Mod δεν βλέπουν ποια πόρτα έχετε επιλέξει.',
      textHint:
        'Παίζει όταν ένα δημόσιο μήνυμα ή μια ζαριά οποιουδήποτε στη συνομιλία περιέχει αυτές τις λέξεις, όπως το όνομα ενός ξορκιού.',
      onPage: 'μόνο στη σελίδα {page}',
      damageDetail: '{amount} ή περισσότερο, {who}',
      textDetail: '«{text}»',
      opensAny: 'ανοίγει οποιαδήποτε πόρτα',
      closesAny: 'κλείνει οποιαδήποτε πόρτα',
      eitherAny: 'ανοίγει ή κλείνει οποιαδήποτε πόρτα',
      opensOne: 'ανοίγει μία πόρτα',
      closesOne: 'κλείνει μία πόρτα',
      eitherOne: 'ανοίγει ή κλείνει μία πόρτα',
      deletedPage: 'διαγραμμένη σελίδα',
      deletedToken: 'διαγραμμένος χαρακτήρας',
      oneToken: 'ένα πιόνι',
    },
    choices: {
      selected: 'Επιλεγμένο πιόνι',
      byName: 'Με όνομα',
      players: 'Παίκτες',
      others: 'Οι υπόλοιποι',
      any: 'Όλοι',
      anyPage: 'Κάθε σελίδα',
      thisPage: 'Αυτή η σελίδα',
      text: 'Γράψτε τις λέξεις',
      doorOpens: 'Ανοίγει κάθε πόρτα',
      doorCloses: 'Κλείνει κάθε πόρτα',
      lastOpens: 'Τελευταία πόρτα: ανοίγει',
      lastCloses: 'Τελευταία πόρτα: κλείνει',
    },
    buttons: {
      menu: 'Μενού',
      play: 'Έναρξη',
      stop: 'Στοπ',
      stopall: 'Διακοπή όλων',
      pause: 'Παύση εναυσμάτων',
      resume: 'Συνέχεια εναυσμάτων',
      auto: 'Πίσω στα εναύσματα',
      playlists: 'Playlist',
      triggers: 'Εναύσματα',
      board: 'Soundboard',
      link: 'Σύνδεσμος παικτών',
      status: 'Κατάσταση',
      settings: 'Ρυθμίσεις',
      help: 'Βοήθεια',
      hideReady: 'Απόκρυψη στη φόρτωση',
      edit: 'Αλλαγή',
      on: 'Ενεργό',
      off: 'Ανενεργό',
      newBackground: 'Νέα μουσική',
      newEffect: 'Νέο εφέ',
      percent: '{volume}%',
      volume: 'Ένταση {volume}%',
      loops: 'Επανάληψη',
      once: 'Μία φορά',
      remove: 'Διαγραφή',
      delay: 'Καθυστέρηση {delay} δ.',
      addMood: 'Ατμόσφαιρα',
      addElement: 'Στοιχείο',
      addJukebox: 'Κομμάτι Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Παίζει όλους',
      pickOne: 'Παίζει έναν τυχαίο',
      toEffect: 'Να γίνει εφέ',
      toBackground: 'Να γίνει μουσική',
      addTrigger: 'Νέο έναυσμα',
      macro: 'Νέα μακροεντολή',
      rename: 'Μετονομασία',
      delete: 'Διαγραφή',
      turnOn: 'Ενεργοποίηση',
      turnOff: 'Απενεργοποίηση',
      test: 'Δοκιμή',
      changePlaylist: 'Αλλαγή playlist',
      chance: 'Πιθανότητα {chance}%',
      cooldown: 'Αναμονή {cooldown} δ.',
      thisPage: 'Μόνο αυτή η σελίδα',
      anyPage: 'Κάθε σελίδα',
      editBoard: 'Αλλαγή soundboard',
      newGroup: 'Νέα ομάδα',
      addPlaylist: 'Προσθήκη playlist',
      addSounds: 'Προσθήκη ήχων',
      allSounds: 'Όλοι',
      back: 'Πίσω',
      export: 'Εξαγωγή',
      import: 'Εισαγωγή',
    },
    board: {
      subtitle: 'Μόνο ο GM βλέπει αυτό το φυλλάδιο',
      open: 'Άνοιγμα του φυλλαδίου Soundboard',
      background: 'Μουσική',
      effect: 'Εφέ',
      empty: 'Δεν υπάρχει ακόμα τίποτα να παίξει. Φτιάξτε πρώτα μια playlist.',
      none: 'Δεν έχετε ακόμα ομάδες, οπότε το φυλλάδιο δείχνει όλες τις playlist. Φτιάξτε μια ομάδα για να διαλέξετε εσείς τα κουμπιά της.',
      noButtons: 'Αυτή η ομάδα δεν έχει ακόμα κουμπιά.',
      chooseSounds: 'Προσθήκη ήχων από την playlist **{name}** στην ομάδα **{group}**:',
    },
    transfer: {
      open: 'Άνοιγμα του φυλλαδίου',
      exported:
        'Οι playlist, τα εναύσματα και οι ομάδες του soundboard σας βρίσκονται σε ένα φυλλάδιο, έτοιμα για άλλο παιχνίδι.',
      tied: 'Εναύσματα που παραλείφθηκαν, επειδή αφορούν ένα πιόνι ή μία πόρτα αυτού του παιχνιδιού: {count}.',
      exportBody:
        'Για να τα χρησιμοποιήσετε σε άλλο παιχνίδι, αντιγράψτε όλο το παρακάτω κείμενο. Στο άλλο παιχνίδι, γράψτε !scenescore import, επικολλήστε το κείμενο στο φυλλάδιο που δημιουργείται, αποθηκεύστε το και κάντε κλικ στο «Εισαγωγή».',
      importBody:
        'Αντικαταστήστε αυτό το κείμενο με το κείμενο του φυλλαδίου SceneScore - Export από το άλλο σας παιχνίδι. Αποθηκεύστε το φυλλάδιο και μετά κάντε κλικ στο «Εισαγωγή» στη συνομιλία.',
      paste:
        'Επικολλήστε το κείμενο του φυλλαδίου SceneScore - Export από το άλλο σας παιχνίδι στο φυλλάδιο εισαγωγής και αποθηκεύστε το. Μετά κάντε κλικ στο «Εισαγωγή».',
      imported:
        'Playlist που προστέθηκαν: {playlists}. Εναύσματα: {triggers}. Ομάδες soundboard: {groups}.',
      same: 'Υπήρχαν ήδη εδώ, οπότε δεν προστέθηκαν ξανά: {count}.',
      left: 'Παραλείφθηκαν, επειδή αυτό το παιχνίδι δεν έχει τη σελίδα, τον χαρακτήρα ή το κομμάτι:',
    },
    ask: {
      channel: 'Κανάλι',
      name: 'Όνομα',
      nameOptional: 'Όνομα (προαιρετικό)',
      volume: 'Ένταση, 0 έως 100',
      syrinscapeId: 'Αριθμός ID του Syrinscape',
      track: 'Κομμάτι Jukebox',
      youtube: 'Σύνδεσμος για βίντεο ή playlist του YouTube',
      playlist: 'Playlist',
      tokenName: 'Όνομα πιονιού',
      damage: 'Ελάχιστη ζημιά με τη μία',
      text: 'Λέξεις που θα το ενεργοποιούν',
      chance: 'Πιθανότητα να παίξει, 1 έως 100',
      cooldown: 'Δευτερόλεπτα μέχρι να μπορεί να ξαναπαίξει',
      bar: 'Ποια μπάρα του πιονιού έχει τα HP;',
      link: 'Σύνδεσμος παικτών από το Syrinscape',
      delete: 'Να διαγραφεί η playlist {name} μαζί με τα εναύσματά της;',
      deleteGroup: 'Να διαγραφεί η ομάδα {name};',
      delay: 'Δευτερόλεπτα αναμονής πριν παίξει',
      language: 'Γλώσσα',
    },
    values: {
      on: 'Ενεργό',
      off: 'Ανενεργό',
      yes: 'Ναι',
      no: 'Όχι',
      seconds: '{value} δ.',
    },
    settings: {
      language: { label: 'Γλώσσα', desc: 'Η γλώσσα για τις κάρτες και τα φυλλάδια.' },
      hpBar: {
        label: 'Μπάρα πιονιού με τα HP',
        desc: 'Η μπάρα που παρακολουθούν τα εναύσματα για 0 HP, θεραπεία και ζημιά: 1, 2 ή 3.',
      },
      cooldown: {
        label: 'Αναμονή μέχρι να ξαναπαίξει ένα έναυσμα',
        desc: 'Σε δευτερόλεπτα. Κάθε έναυσμα μπορεί να έχει και τη δική του.',
      },
      hiddenTokens: {
        label: 'Να μετρούν και τα πιόνια στο επίπεδο GM',
        desc: 'Αρχικά ανενεργό, ώστε ένας ήχος να μην προδώσει μια ενέδρα.',
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας στη φόρτωση',
        desc: 'Μια σύντομη κάρτα για τον GM κάθε φορά που ξεκινά το API sandbox.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Επέκταση: **συνδεδεμένη** ({version})',
      notConnected: 'Επέκταση: **μη συνδεδεμένη**',
      linkSet: 'Ο σύνδεσμος παικτών έχει οριστεί.',
      linkNotSet: 'Ο σύνδεσμος παικτών δεν έχει οριστεί, οπότε οι παίκτες δεν ακούν το Syrinscape.',
      counts: 'Playlist: {playlists}. Ενεργά εναύσματα: {triggers}.',
      problem: 'Τελευταίο πρόβλημα: {problem}',
    },
    link: {
      join: '**Ήχος για αυτό το παιχνίδι.** Αν έχετε την επέκταση SceneScore, κάντε κλικ στο κουμπί της Join audio (σύνδεση ήχου). Αν όχι, {open} και κάντε κλικ μέσα του μία φορά.',
      open: 'ανοίξτε το πρόγραμμα αναπαραγωγής',
      removed:
        'Ο σύνδεσμος παικτών αφαιρέθηκε από αυτό το παιχνίδι. Όσοι παίκτες τον έχουν ήδη μπορούν ακόμα να τον χρησιμοποιούν.',
    },
    tube: {
      playing: 'Παίζει τώρα: {video}',
      stopped: 'Το βίντεο σταμάτησε.',
      volume: 'Ένταση βίντεο: {volume}%',
    },
    macro: {
      made: 'Η μακροεντολή **{name}** είναι στη συλλογή σας.',
    },
    help: {
      menu: 'Άνοιγμα του μενού.',
      play: 'Αναπαραγωγή ή διακοπή μιας playlist, με το όνομα ή το ID της.',
      auto: 'Επιστροφή της μουσικής στα εναύσματα.',
      stopall: 'Διακοπή των πάντων.',
      pause: 'Παύση ή συνέχεια των εναυσμάτων.',
      volume:
        'Ορισμός της έντασης του Syrinscape, του Jukebox ή του YouTube για όλους ή αυξομείωσή της. Χωρίς τίποτα άλλο, η εντολή ανοίγει την κάρτα «Ένταση».',
      playlists: 'Λίστα με τις playlist.',
      new: 'Δημιουργία playlist με μουσική υπόκρουση ή εφέ.',
      addSyrinscape: 'Προσθήκη ατμόσφαιρας ή στοιχείου του Syrinscape σε playlist.',
      addJukebox: 'Προσθήκη κομματιού του Jukebox σε playlist.',
      addYoutube: 'Προσθήκη βίντεο ή playlist του YouTube σε μια playlist.',
      sound: 'Αλλαγή ενός ήχου μιας playlist. Η καθυστέρηση είναι σε δευτερόλεπτα.',
      triggers: 'Λίστα με τα εναύσματα ή προσθήκη ενός.',
      board: 'Επιλογή των κουμπιών του φυλλαδίου Soundboard.',
      press:
        'Αναπαραγωγή ή διακοπή μιας playlist ή ενός ήχου της. Για μακροεντολές και το soundboard.',
      export:
        'Αποθήκευση των playlist, των εναυσμάτων και του soundboard σε φυλλάδιο, για άλλο παιχνίδι.',
      import: 'Προσθήκη όσων εξήχθησαν από άλλο παιχνίδι.',
      handouts: 'Αναδημιουργία των φυλλαδίων Βοήθειας και Soundboard.',
      link: 'Αποθήκευση του συνδέσμου παικτών του Syrinscape και αποστολή του στους παίκτες, ή αφαίρεσή του.',
      status: 'Δείχνει αν η επέκταση είναι συνδεδεμένη.',
      set: 'Άνοιγμα των ρυθμίσεων ή αλλαγή μίας.',
      help: 'Εμφάνιση αυτής της λίστας εντολών.',
    },
    failures: {
      'http-401': 'Το Syrinscape δεν δέχτηκε το token σας. Ελέγξτε το στις επιλογές της επέκτασης.',
      'http-403': 'Το Syrinscape αρνήθηκε. Ίσως η συνδρομή σας δεν περιλαμβάνει αυτόν τον ήχο.',
      'http-404': 'Το Syrinscape δεν έχει ήχο με αυτό το ID.',
      'no-token': 'Προσθέστε πρώτα το token σας για το Syrinscape στις επιλογές της επέκτασης.',
      timeout: 'Το Syrinscape δεν απάντησε εγκαίρως.',
      network: 'Δεν ήταν δυνατή η σύνδεση με το Syrinscape.',
      late: 'Η εντολή έφτασε πολύ αργά, οπότε ο ήχος δεν έπαιξε.',
      other: 'Δεν πέτυχε ({reason}).',
    },
    errors: {
      gmOnly: 'Μόνο ο GM μπορεί να χρησιμοποιεί τις εντολές του SceneScore.',
      unknownCommand: 'Άγνωστη εντολή SceneScore: {command}',
      noPlaylist: 'Δεν υπάρχει playlist με όνομα «{name}».',
      emptyPlaylist: 'Η playlist «{name}» δεν έχει ακόμα ήχους.',
      noSound: 'Αυτός ο ήχος δεν είναι πια στην playlist.',
      noTrigger: 'Αυτό το έναυσμα δεν υπάρχει πια.',
      unknownTrigger: 'Δεν υπάρχει τέτοιο είδος εναύσματος.',
      notConnected:
        'Η επέκταση SceneScore δεν είναι συνδεδεμένη, οπότε το Syrinscape δεν μπορεί να παίξει. Εγκαταστήστε την και μετά φορτώστε ξανά αυτή τη σελίδα.',
      newUsage: 'Για να φτιάξετε playlist, γράψτε: new background ή new effect και μετά ένα όνομα.',
      addUsage:
        'Για να προσθέσετε ήχο, γράψτε: add, το ID της playlist και μετά mood, element, jukebox ή youtube.',
      nameUsed: 'Υπάρχει ήδη playlist με όνομα «{name}».',
      badValue: 'Το «{value}» δεν μπορεί να χρησιμοποιηθεί εδώ.',
      badSetting: 'Δεν είναι δυνατό να οριστεί το {key} σε «{value}».',
      badSyrinscapeId: 'Αυτό δεν είναι ID του Syrinscape. Είναι αριθμός, όπως 1234.',
      badYoutube: 'Αυτό δεν είναι σύνδεσμος για βίντεο ή playlist του YouTube.',
      badLink:
        'Αυτός δεν είναι σύνδεσμος παικτών του Syrinscape. Ο σωστός σύνδεσμος τελειώνει σε /player/.',
      noLink:
        'Δεν έχει οριστεί ακόμα σύνδεσμος παικτών. Αντιγράψτε τον από το Online Player του Syrinscape.',
      noTrack:
        'Δεν υπάρχει κομμάτι «{title}» στο Jukebox αυτού του παιχνιδιού. Τα Mod βλέπουν μόνο κομμάτια που έχουν προστεθεί στο παιχνίδι.',
      soundUsed: 'Αυτός ο ήχος είναι ήδη στην playlist.',
      oneMood:
        'Το Syrinscape παίζει μία ατμόσφαιρα τη φορά, οπότε μια playlist που παίζει όλους τους ήχους της μπορεί να έχει μόνο μία.',
      oneYoutube:
        'Μόνο ένας ήχος από το YouTube μπορεί να παίζει τη φορά, οπότε μια playlist που παίζει όλους τους ήχους της μπορεί να έχει μόνο έναν.',
      tooManyPlaylists: 'Μέγιστος αριθμός playlist ανά παιχνίδι: {max}.',
      tooManySounds: 'Μέγιστος αριθμός ήχων ανά playlist: {max}.',
      tooManySoundsInAll:
        'Μέγιστος συνολικός αριθμός ήχων σε όλες τις playlist ενός παιχνιδιού: {max}.',
      tooManyTriggers: 'Μέγιστος αριθμός εναυσμάτων ανά παιχνίδι: {max}.',
      tooManyGroups: 'Μέγιστος αριθμός ομάδων στο soundboard: {max}.',
      tooManyButtons: 'Μέγιστος αριθμός κουμπιών ανά ομάδα του soundboard: {max}.',
      noGroup: 'Αυτή η ομάδα του soundboard δεν υπάρχει πια.',
      needsPage:
        'Αυτό το έναυσμα χρειάζεται σελίδα. Πηγαίνετε στη σελίδα και μετά επιλέξτε «Αυτή η σελίδα».',
      needsText: 'Αυτό το έναυσμα χρειάζεται λέξεις που θα το ενεργοποιούν.',
      noDoor: 'Ανοίξτε ή κλείστε πρώτα την πόρτα και μετά προσθέστε το έναυσμα.',
      selectToken: 'Επιλέξτε πρώτα το πιόνι του πλάσματος και μετά κάντε ξανά κλικ στο κουμπί.',
      selectArea:
        'Επιλέξτε πρώτα το πιόνι που ορίζει την περιοχή και μετά κάντε ξανά κλικ στο κουμπί.',
      internal: 'Κάτι πήγε στραβά στο SceneScore. Οι λεπτομέρειες βρίσκονται στην κονσόλα API.',
    },
    handout: {
      open: 'Άνοιγμα του φυλλαδίου Βοήθειας',
      subtitle: 'Μουσική και ήχοι από όσα συμβαίνουν στο παιχνίδι σας',
      columns: {
        command: 'Εντολή',
        does: 'Τι κάνει',
        key: 'Κλειδί',
        setting: 'Ρύθμιση',
        code: 'Κωδικός',
        language: 'Γλώσσα',
        native: 'Τοπική ονομασία',
        trigger: 'Έναυσμα',
        when: 'Πότε παίζει',
        kind: 'Είδος',
        default: 'Αρχική τιμή',
      },
      overview: {
        heading: 'Τι είναι',
        body: 'Το SceneScore παίζει μουσική και ηχητικά εφέ ανάλογα με όσα συμβαίνουν στο παιχνίδι σας, όπως όταν οι παίκτες πηγαίνουν σε μια σελίδα, ξεκινά μια μάχη ή ένα πλάσμα πέφτει στα 0 HP. Βάζετε ήχους σε playlist και μετά επιλέγετε τι θα ξεκινά την καθεμία.',
        needs:
          'Τα κομμάτια του Jukebox του Roll20 χρειάζονται μόνο αυτό το Mod. Το Syrinscape και το YouTube χρειάζονται και την επέκταση προγράμματος περιήγησης SceneScore for Roll20, ενώ για το Syrinscape χρειάζεστε και δικό σας λογαριασμό Syrinscape.',
      },
      start: {
        heading: 'Πρώτα βήματα',
        steps: [
          'Για Syrinscape ή YouTube, εγκαταστήστε την επέκταση SceneScore for Roll20 και μετά ανοίξτε ξανά αυτό το παιχνίδι.',
          'Κάντε κλικ στο κουμπί SceneScore στο πάνω μέρος της πλαϊνής στήλης του Roll20 και αποδεχτείτε την ειδοποίηση.',
          'Για το Syrinscape, ανοίξτε τις επιλογές της επέκτασης και αποθηκεύστε εκεί το token σας για το Syrinscape. Μη βάλετε ποτέ το token στο Roll20.',
          'Στην καρτέλα Audio, κάντε κλικ στο Join audio (σύνδεση ήχου) για να ακούτε κι εσείς τον ήχο.',
          'Φτιάξτε μια playlist, προσθέστε ήχους και μετά ένα έναυσμα που την παίζει. Χρησιμοποιήστε το πάνελ της επέκτασης ή γράψτε !scenescore για το μενού στη συνομιλία.',
        ],
      },
      players: {
        heading: 'Τι χρειάζονται οι παίκτες',
        body: 'Οι παίκτες ακούν τα κομμάτια του Jukebox όπως πάντα. Για το Syrinscape, στείλτε τους μία φορά τον σύνδεσμο παικτών: κάντε κλικ στο Send the link to players (αποστολή του συνδέσμου στους παίκτες) στην καρτέλα Audio του πάνελ ή στο «Σύνδεσμος παικτών» στο μενού.',
        points: [
          'Με την επέκταση, οι παίκτες κάνουν μία φορά κλικ στο Join audio και ακούν τα πάντα μέσα στο Roll20. Δεν χρειάζονται token ούτε ρυθμίσεις.',
          'Χωρίς την επέκταση, κάνουν κλικ στον σύνδεσμο στη συνομιλία, που ανοίγει το πρόγραμμα αναπαραγωγής του Syrinscape σε άλλη καρτέλα. Τα βίντεο του YouTube εμφανίζονται ως σύνδεσμος στη συνομιλία.',
          'Κάθε παίκτης μπορεί να ρυθμίσει τη δική του ένταση χωρίς να αλλάξει των άλλων.',
        ],
      },
      playlists: {
        heading: 'Playlist',
        body: 'Μια playlist είναι ένα μικρό σύνολο ήχων. Μπορεί να συνδυάζει ατμόσφαιρες και στοιχεία του Syrinscape, κομμάτια του Jukebox και YouTube.',
        points: [
          'Ως μουσική υπόκρουση παίζει μία playlist τη φορά και σταματά όταν τελειώσει το έναυσμά της. Τα εφέ ακούγονται πάνω από τη μουσική.',
          'Κάθε ήχος έχει τη δική του ένταση και μπορεί να παίζει σε επανάληψη ή μία φορά. Ένταση έχει και ολόκληρη η playlist.',
          'Κάθε ήχος έχει ένα κανάλι: Μουσική, Ατμόσφαιρα, Εφέ ή Φωνή. Στην επέκταση SceneScore, κάθε ακροατής μπορεί να ορίσει πόσο δυνατά ακούει ο ίδιος κάθε κανάλι.',
          'Το κουμπί «Ένταση» στο μενού ορίζει πόσο δυνατά ακούγεται για όλους καθένα από τα Syrinscape, Jukebox και YouTube. Η ένταση του Jukebox αφορά μόνο τα κομμάτια που παίζει το SceneScore.',
          'Με την καθυστέρηση, ένας ήχος ξεκινά μερικά δευτερόλεπτα μετά την υπόλοιπη playlist, όπως η βροντή μετά την αστραπή.',
          'Μια playlist μπορεί να παίζει όλους τους ήχους της ή έναν τυχαίο.',
          'Το Syrinscape επαναλαμβάνει μόνο του τις ατμόσφαιρες, τη μουσική και τα SFX μέχρι να τα σταματήσετε, οπότε η επιλογή «Μία φορά» δεν τα επηρεάζει.',
          'Μόνο μία ατμόσφαιρα του Syrinscape και ένα βίντεο του YouTube μπορούν να παίζουν ταυτόχρονα.',
        ],
        limits:
          'Ένα παιχνίδι μπορεί να έχει έως {playlists} playlist, με έως {sounds} ήχους η καθεμία.',
      },
      triggers: {
        heading: 'Εναύσματα',
        body: 'Ένα έναυσμα παίζει μια playlist όταν συμβαίνει κάτι. Όταν περισσότερα από ένα ζητούν μουσική υπόκρουση, κερδίζει το πρώτο από αυτά: η δική σας επιλογή, η σειρά ενός πλάσματος, η μάχη, μια περιοχή, η σελίδα μιας χωρισμένης ομάδας, η σελίδα των παικτών. Όταν τελειώσει, αναλαμβάνει το επόμενο.',
        points: [
          'Τα εναύσματα σελίδας αφορούν τη σελίδα που βλέπετε όταν τα προσθέτετε, όχι εκείνη όπου βρίσκονται οι παίκτες.',
          'Για μια περιοχή, βάλτε ένα πιόνι από πάνω της, επιλέξτε το και μετά προσθέστε το έναυσμα. Το πιόνι μπορεί να είναι σε οποιοδήποτε επίπεδο.',
          'Μια περιοχή παίζει μόνο όσο οι παίκτες, ή ένας παίκτης χωρισμένος από τους άλλους, βρίσκονται στη σελίδα της.',
          'Για μία συγκεκριμένη πόρτα, ανοίξτε την ή κλείστε την πρώτα και μετά επιλέξτε «Τελευταία πόρτα».',
          'Τα πιόνια στο επίπεδο GM δεν παίζουν τίποτα, εκτός αν το ενεργοποιήσετε στις Ρυθμίσεις.',
          'Η ζημιά, η θεραπεία και τα 0 HP ακολουθούν την μπάρα πιονιού που έχει επιλεγεί στις Ρυθμίσεις.',
          'Το «Παύση εναυσμάτων» τα σταματά όλα. Οι playlist που βάζετε εσείς παίζουν κανονικά.',
          'Μετά το «Διακοπή όλων», ένα έναυσμα μένει σιωπηλό μέχρι να ξεκινήσει ξανά. Το «Πίσω στα εναύσματα» παίζει ό,τι ταιριάζει σε αυτό που συμβαίνει τώρα στο παιχνίδι.',
        ],
        lasting: 'Διαρκές',
        moment: 'Στιγμιαίο',
        kinds:
          'Ένα διαρκές έναυσμα παίζει μουσική υπόκρουση για όσο ισχύει. Ένα στιγμιαίο συμβαίνει μία φορά.',
        options:
          'Κάθε έναυσμα μπορεί επίσης να έχει πιθανότητα να παίξει, αναμονή μέχρι να μπορεί να ξαναπαίξει και μία σελίδα στην οποία περιορίζεται. Ένα παιχνίδι μπορεί να έχει έως {triggers} εναύσματα, και σε ένα δευτερόλεπτο ξεκινούν το πολύ {effects} εφέ.',
        when: {
          page: 'Όσο οι παίκτες βρίσκονται στη σελίδα',
          split: 'Όσο βρίσκεται στη σελίδα ένας παίκτης που μεταφέρθηκε χωριστά από τους άλλους',
          combat: 'Όσο είναι ανοιχτή η σειρά πρωτοβουλίας, σε κάθε σελίδα ή μόνο σε μία',
          turn: 'Όσο είναι η σειρά του πλάσματος που επιλέξατε: ένα πιόνι, ένα όνομα, οι παίκτες ή όλοι οι υπόλοιποι',
          area: 'Όσο ένα πιόνι βρίσκεται μέσα στην περιοχή που ορίζει ένα άλλο πιόνι',
          round: 'Η σειρά πρωτοβουλίας επιστρέφει στο πρώτο πλάσμα ή ανεβαίνει ένας μετρητής γύρων',
          death: 'Τα HP ενός πιονιού πέφτουν στα 0',
          revive: 'Τα HP ενός πιονιού ανεβαίνουν από τα 0',
          damage: 'Ένα πιόνι χάνει με τη μία τουλάχιστον όσα HP ορίσατε',
          crit: 'Ένα d20 που μετράει φέρνει 20',
          fumble: 'Ένα d20 που μετράει φέρνει 1',
          text: 'Ένα δημόσιο μήνυμα ή μια ζαριά περιέχει τις λέξεις σας',
          leave: 'Ένα πιόνι φεύγει από την περιοχή',
          door: 'Ανοίγει ή κλείνει οποιαδήποτε πόρτα ή μία συγκεκριμένη',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'Το φυλλάδιο SceneScore - Soundboard έχει ένα κουμπί για κάθε playlist. Για να διαλέξετε εσείς τα κουμπιά, γράψτε !scenescore board και φτιάξτε ομάδες με playlist και μεμονωμένους ήχους. Αν κάτι παίζει συνεχώς, ένα κλικ στο κουμπί του το σταματά.',
      },
      panel: {
        heading: 'Το πάνελ της επέκτασης',
        points: [
          'Δείχνει τι παίζει, με ένα κουμπί διακοπής για κάθε ήχο, και περιέχει τις playlist και τα εναύσματά σας.',
          'Στην καρτέλα Audio, μπορείτε να το στερεώσετε δίπλα στην πλαϊνή στήλη ή να μετακινήσετε το κουμπί του στο πάνω ή στο κάτω μέρος της στήλης ή πάνω από τον χάρτη.',
          'Το πρόγραμμα αναπαραγωγής του Syrinscape μένει κρυφό. Το Show Syrinscape’s player (εμφάνισή του) το ανοίγει, για να δείτε τις ειδοποιήσεις του ή να επιλέξετε ηχεία ή ακουστικά.',
          'Οι κανόνες του YouTube λένε ότι τα βίντεο πρέπει να μένουν ορατά, οπότε κάθε βίντεο έχει το δικό του μικρό πλαίσιο. Μπορείτε να το μετακινήσετε και να αλλάξετε το μέγεθός του.',
        ],
      },
      transfer: {
        heading: 'Οι playlist σας σε άλλο παιχνίδι',
        steps: [
          'Σε αυτό το παιχνίδι, γράψτε !scenescore export. Ανοίξτε το φυλλάδιο που δημιουργείται και αντιγράψτε το κείμενό του.',
          'Στο άλλο παιχνίδι, γράψτε !scenescore import. Επικολλήστε το κείμενο στο φυλλάδιο που δημιουργείται και αποθηκεύστε το.',
          'Κάντε κλικ στο «Εισαγωγή» στην κάρτα στη συνομιλία.',
        ],
        body: 'Η εισαγωγή μόνο προσθέτει: δεν αλλάζει ούτε διαγράφει τίποτα. Οι σελίδες, οι χαρακτήρες και τα κομμάτια του Jukebox εντοπίζονται με το όνομά τους. Τα εναύσματα για ένα συγκεκριμένο πιόνι, μια περιοχή ή μια πόρτα δεν εξάγονται.',
      },
      trouble: {
        heading: 'Αν δεν ακούτε τίποτα',
        points: [
          'Γράψτε !scenescore status. Δείχνει αν η επέκταση είναι συνδεδεμένη και ποιο ήταν το τελευταίο πρόβλημα.',
          'Ελέγξτε ότι έχετε κάνει κλικ στο Join audio και ότι η καρτέλα δεν είναι σε σίγαση.',
          'Αν το πάνελ λέει ότι το Syrinscape δεν έχει ξεκινήσει, κάντε κλικ μία φορά μέσα στο πρόγραμμα αναπαραγωγής του.',
          'Αν η επέκταση δεν είναι συνδεδεμένη, φορτώστε ξανά το παιχνίδι.',
          'Μερικά βίντεο του YouTube δεν παίζουν σε άλλους ιστότοπους και μερικά δείχνουν πρώτα διαφημίσεις.',
          'Βλέπεις ακόμα διαφημίσεις με το YouTube Premium; Ίσως το πρόγραμμα περιήγησης αποκλείει τα cookie τρίτων, οπότε το YouTube δεν ξέρει ότι έχεις συνδεθεί. Συνδέσου στο YouTube στο ίδιο πρόγραμμα περιήγησης και μετά επίτρεψε τα cookie τρίτων για το app.roll20.net στις ρυθμίσεις του.',
        ],
      },
      privacy: {
        heading: 'Απόρρητο',
        body: 'Το token σας για το Syrinscape μένει στην επέκταση του προγράμματος περιήγησης και στέλνεται μόνο στο Syrinscape. Αυτό το Mod αποθηκεύει στο παιχνίδι τις playlist, τα εναύσματα και τον σύνδεσμο παικτών, ποτέ όμως το token.',
        youtube:
          'Όταν παίζει ένας ήχος, το Syrinscape ή το YouTube μπορεί να δει τη διεύθυνση IP του ακροατή, όπως και στον δικό του ιστότοπο. Για τα βίντεο του YouTube ισχύουν αυτοί οι όροι:',
      },
      authors: {
        heading: 'Για δημιουργούς Mod',
        body: 'Άλλα Mod μπορούν να παίζουν playlist με το όνομα ή το ID τους. Κάθε κλήση επιστρέφει false όταν δεν υπάρχει τέτοια playlist, εκτός από τη stopAll, που δεν επιστρέφει τίποτα.',
        ready:
          'Μέχρι να ολοκληρωθεί η φόρτωση του Roll20, οι play και stop επιστρέφουν false. Άλλα Mod μπορούν επίσης να στέλνουν τις εντολές του SceneScore με τη sendChat.',
      },
      commands: {
        heading: 'Εντολές',
        body: 'Μόνο ο GM μπορεί να τις χρησιμοποιεί.',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        body: 'Οι ρυθμίσεις «{language}» και «{ready}» αλλάζουν και από τη σελίδα του Mod στην οθόνη API Scripts.',
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε τη γλώσσα στις κάρτες και τα φυλλάδια.',
        panel: 'Το πάνελ της επέκτασης είναι μόνο στα αγγλικά.',
      },
      credits: {
        heading: 'Συντελεστές',
        unofficial:
          'Το SceneScore είναι ανεπίσημο. Δεν δημιουργήθηκε ούτε υποστηρίζεται από το Roll20, το Syrinscape ή το YouTube.',
      },
    },
  };

  const TRANSLATION$h = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Triggers',
      trigger: 'Trigger',
      newTrigger: 'New Trigger',
      settings: 'SceneScore Settings',
      status: 'SceneScore Status',
      help: 'SceneScore Commands',
      link: 'Players’ Link',
      board: 'Soundboard',
      export: 'SceneScore Export',
      import: 'SceneScore Import',
      volume: 'Volume',
    },
    welcome: {
      body: '**SceneScore {version}** is installed. Make a playlist, then add a trigger that plays it. Jukebox tracks play straight away. Syrinscape and YouTube need the SceneScore for Roll20 browser extension.',
    },
    ready: {
      body: '**SceneScore {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    menu: {
      music: 'Music: **{name}**',
      musicManual: 'Music: **{name}** (your choice)',
      noMusic: 'No background music.',
      effects: 'Effects: {names}',
      paused: 'Triggers are paused. Playlists you play yourself still work.',
      noExtension: 'The extension is not connected, so Syrinscape sounds cannot play.',
    },
    playlists: {
      none: 'There are no playlists yet.',
      empty: 'This playlist has no sounds yet.',
      background: '**Background music**',
      effect: '**Effects**',
      kinds:
        'Background music plays one playlist at a time and stops when its trigger ends. Effects play over the top.',
      add: '**Add a sound**',
      whole: '**Whole playlist**',
    },
    volumes: {
      body: 'How loud each source is for everyone. Jukebox covers only tracks that SceneScore plays.',
    },
    sources: {
      mood: 'Syrinscape mood',
      element: 'Syrinscape element',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape volume',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Music',
      ambience: 'Ambience',
      effects: 'Effects',
      voice: 'Voice',
    },
    names: {
      video: 'YouTube video',
      list: 'YouTube playlist',
    },
    triggerKinds: {
      page: 'Players on a page',
      split: 'Split party on a page',
      combat: 'Turn tracker open',
      turn: 'Creature’s turn',
      area: 'Token in an area',
      round: 'New round',
      death: 'Drops to 0 HP',
      revive: 'Healed from 0 HP',
      damage: 'Takes damage',
      crit: 'Natural 20',
      fumble: 'Natural 1',
      text: 'Chat text',
      leave: 'Token leaves an area',
      door: 'Door',
    },
    who: {
      any: 'anyone',
      players: 'players’ characters',
      others: 'everyone else',
      anyRolls: 'anyone',
      playersRolls: 'players',
      othersRolls: 'the GM',
    },
    triggers: {
      none: 'There are no triggers yet.',
      needPlaylist: 'Make a playlist first: a trigger plays a playlist.',
      plays: 'Plays **{name}**',
      chooseKind: 'What should start the sound?',
      choosePlaylist: '**{kind}**: which playlist should it play?',
      chooseWhat: '**{kind}** plays **{name}**. Choose one:',
      pageHint: 'This means the page you are looking at now, not the one the players are on.',
      splitHint:
        'This means the page you are looking at now. It plays while any player who was moved apart from the others is there.',
      areaHint: 'First select the token that marks the area. It can be on any layer.',
      doorHint:
        'For one door, open or close it first. Mods cannot see which door you have selected.',
      textHint:
        'It plays when anyone’s public chat message or roll holds these words, such as a spell’s name.',
      onPage: 'only on {page}',
      damageDetail: '{amount} or more, {who}',
      textDetail: '“{text}”',
      opensAny: 'any door opens',
      closesAny: 'any door closes',
      eitherAny: 'any door opens or closes',
      opensOne: 'one door opens',
      closesOne: 'one door closes',
      eitherOne: 'one door opens or closes',
      deletedPage: 'a deleted page',
      deletedToken: 'a deleted character',
      oneToken: 'one token',
    },
    choices: {
      selected: 'Selected token',
      byName: 'By name',
      players: 'Players',
      others: 'Everyone else',
      any: 'Anyone',
      anyPage: 'Any page',
      thisPage: 'This page',
      text: 'Type the words',
      doorOpens: 'Any door opens',
      doorCloses: 'Any door closes',
      lastOpens: 'Last door opens',
      lastCloses: 'Last door closes',
    },
    buttons: {
      menu: 'Menu',
      play: 'Play',
      stop: 'Stop',
      stopall: 'Stop all',
      pause: 'Pause triggers',
      resume: 'Resume triggers',
      auto: 'Back to triggers',
      playlists: 'Playlists',
      triggers: 'Triggers',
      board: 'Soundboard',
      link: 'Players’ link',
      status: 'Status',
      settings: 'Settings',
      help: 'Help',
      hideReady: 'Hide at load',
      edit: 'Edit',
      on: 'On',
      off: 'Off',
      newBackground: 'New music',
      newEffect: 'New effect',
      percent: '{volume}%',
      volume: 'Volume {volume}%',
      loops: 'Loop',
      once: 'Once',
      remove: 'Delete',
      delay: 'Delay {delay} s',
      addMood: 'Mood',
      addElement: 'Element',
      addJukebox: 'Jukebox track',
      addYoutube: 'YouTube',
      pickAll: 'Plays all sounds',
      pickOne: 'Plays one at random',
      toEffect: 'Make an effect',
      toBackground: 'Make it music',
      addTrigger: 'Add a trigger',
      macro: 'Make a macro',
      rename: 'Rename',
      delete: 'Delete',
      turnOn: 'Turn on',
      turnOff: 'Turn off',
      test: 'Test',
      changePlaylist: 'Change playlist',
      chance: 'Chance {chance}%',
      cooldown: 'Wait {cooldown} s',
      thisPage: 'Only this page',
      anyPage: 'Any page',
      editBoard: 'Change this board',
      newGroup: 'New group',
      addPlaylist: 'Add a playlist',
      addSounds: 'Add sounds',
      allSounds: 'All of them',
      back: 'Back',
      export: 'Export',
      import: 'Import',
    },
    board: {
      subtitle: 'Only the GM can see this handout',
      open: 'Open the Soundboard handout',
      background: 'Music',
      effect: 'Effects',
      empty: 'There is nothing to play yet. Make a playlist first.',
      none: 'You have no groups yet, so the handout shows every playlist. Make a group to choose its buttons yourself.',
      noButtons: 'This group has no buttons yet.',
      chooseSounds: 'Add sounds from **{name}** to **{group}**:',
    },
    transfer: {
      open: 'Open the handout',
      exported:
        'Your playlists, triggers and soundboard groups are in a handout, ready for another game.',
      tied: 'Triggers left out, as they belong to one token or door in this game: {count}.',
      exportBody:
        'To use this in another game, copy all the text below. In the other game, type !scenescore import, paste the text into the handout it makes, save it, then click Import.',
      importBody:
        'Replace this text with the text of the SceneScore - Export handout from your other game. Save the handout, then click Import in the chat.',
      paste:
        'Paste the text of the SceneScore - Export handout from your other game into the import handout and save it. Then click Import.',
      imported: 'Added playlists: {playlists}. Triggers: {triggers}. Soundboard groups: {groups}.',
      same: 'Already here, so not added again: {count}.',
      left: 'Left out, as this game does not have the page, character or track:',
    },
    ask: {
      channel: 'Channel',
      name: 'Name',
      nameOptional: 'Name (optional)',
      volume: 'Volume, 0 to 100',
      syrinscapeId: 'Syrinscape ID number',
      track: 'Jukebox track',
      youtube: 'YouTube video or playlist link',
      playlist: 'Playlist',
      tokenName: 'Token name',
      damage: 'Least damage in one go',
      text: 'Words to listen for',
      chance: 'Chance of playing, 1 to 100',
      cooldown: 'Seconds before it can play again',
      bar: 'Which token bar holds hit points?',
      link: 'Players’ link from Syrinscape',
      delete: 'Delete {name} and its triggers?',
      deleteGroup: 'Delete the group {name}?',
      delay: 'Seconds to wait before it plays',
      language: 'Language',
    },
    values: {
      on: 'On',
      off: 'Off',
      yes: 'Yes',
      no: 'No',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Language', desc: 'The language of the cards and handouts.' },
      hpBar: {
        label: 'Token bar with hit points',
        desc: 'The bar that the 0 HP, healing and damage triggers watch: 1, 2 or 3.',
      },
      cooldown: {
        label: 'Wait before a trigger can play again',
        desc: 'In seconds. Each trigger can also have its own.',
      },
      hiddenTokens: {
        label: 'Tokens on the GM layer count too',
        desc: 'Off by default, so that a sound does not give an ambush away.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'A short card for the GM each time the API sandbox starts.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Extension: **connected** ({version})',
      notConnected: 'Extension: **not connected**',
      linkSet: 'The players’ link is set.',
      linkNotSet: 'The players’ link is not set, so players cannot hear Syrinscape.',
      counts: 'Playlists: {playlists}. Triggers turned on: {triggers}.',
      problem: 'Last problem: {problem}',
    },
    link: {
      join: '**Audio for this game.** With the SceneScore extension, click its Join audio button. Without it, {open} and click it once.',
      open: 'open the player',
      removed:
        'The players’ link has been removed from this game. Players who already have it can still use it.',
    },
    tube: {
      playing: 'Now playing: {video}',
      stopped: 'The video has stopped.',
      volume: 'Video volume: {volume}%',
    },
    macro: {
      made: 'The macro **{name}** is in your collection.',
    },
    help: {
      menu: 'Open the menu.',
      play: 'Play or stop a playlist, by its name or ID.',
      auto: 'Give the music back to the triggers.',
      stopall: 'Stop everything.',
      pause: 'Pause or resume the triggers.',
      volume:
        'Set how loud Syrinscape, the Jukebox or YouTube is for everyone, or change it by an amount. With nothing after it, it opens the Volume card.',
      playlists: 'List the playlists.',
      new: 'Make a playlist of background music or effects.',
      addSyrinscape: 'Add a Syrinscape mood or element to a playlist.',
      addJukebox: 'Add a Jukebox track to a playlist.',
      addYoutube: 'Add a YouTube video or playlist to a playlist.',
      sound: 'Change one sound of a playlist. A delay is in seconds.',
      triggers: 'List the triggers, or add one.',
      board: 'Choose the buttons of the Soundboard handout.',
      press: 'Play a playlist or one of its sounds, or stop it. For macros and the soundboard.',
      export: 'Put the playlists, triggers and soundboard in a handout, for another game.',
      import: 'Add what another game exported.',
      handouts: 'Write the Help and Soundboard handouts again.',
      link: 'Save the players’ Syrinscape link and send it to them, or remove it.',
      status: 'Show whether the extension is connected.',
      set: 'Open the settings, or change one.',
      help: 'Show this command list.',
    },
    failures: {
      'http-401': 'Syrinscape did not accept your token. Check it in the extension’s options.',
      'http-403': 'Syrinscape refused. Your subscription may not include this sound.',
      'http-404': 'Syrinscape has no sound with that ID.',
      'no-token': 'Add your Syrinscape token in the extension’s options first.',
      timeout: 'Syrinscape did not answer in time.',
      network: 'Syrinscape could not be reached.',
      late: 'It arrived too late, so it was not played.',
      other: 'It did not work ({reason}).',
    },
    errors: {
      gmOnly: 'Only the GM can use SceneScore commands.',
      unknownCommand: 'Unknown SceneScore command: {command}',
      noPlaylist: 'There is no playlist called "{name}".',
      emptyPlaylist: 'The playlist "{name}" has no sounds yet.',
      noSound: 'That sound is no longer in the playlist.',
      noTrigger: 'That trigger no longer exists.',
      unknownTrigger: 'That is not a kind of trigger.',
      notConnected:
        'The SceneScore extension is not connected, so Syrinscape cannot play. Install it, then reload this page.',
      newUsage: 'To make a playlist, use: new background or new effect, then a name.',
      addUsage:
        'To add a sound, use: add, the playlist’s ID, then mood, element, jukebox or youtube.',
      nameUsed: 'There is already a playlist called "{name}".',
      badValue: '"{value}" cannot be used there.',
      badSetting: 'Cannot set {key} to "{value}".',
      badSyrinscapeId: 'That is not a Syrinscape ID. It is a number, such as 1234.',
      badYoutube: 'That is not a link to a YouTube video or playlist.',
      badLink: 'That is not a Syrinscape players’ link. It ends in /player/.',
      noLink: 'No players’ link is set yet. Copy it from Syrinscape’s Online Player.',
      noTrack:
        'There is no Jukebox track called "{title}" in this game. Mods can see only tracks that have been added to the game.',
      soundUsed: 'That sound is already in this playlist.',
      oneMood:
        'Syrinscape plays one mood at a time, so a playlist that plays everything can hold only one.',
      oneYoutube:
        'Only one YouTube item can play at a time, so a playlist that plays everything can hold only one.',
      tooManyPlaylists: 'A game can hold {max} playlists at most.',
      tooManySounds: 'A playlist can hold {max} sounds at most.',
      tooManySoundsInAll: 'The playlists in a game can hold {max} sounds in total.',
      tooManyTriggers: 'A game can hold {max} triggers at most.',
      tooManyGroups: 'The soundboard can hold {max} groups at most.',
      tooManyButtons: 'A soundboard group can hold {max} buttons at most.',
      noGroup: 'That soundboard group no longer exists.',
      needsPage: 'That trigger needs a page. Look at the page, then choose This page.',
      needsText: 'That trigger needs some words to listen for.',
      noDoor: 'Open or close the door first, then add the trigger.',
      selectToken: 'Select the creature’s token first, then click the button again.',
      selectArea: 'Select the token that marks the area first, then click the button again.',
      internal: 'Something went wrong in SceneScore. The API console has the details.',
    },
    handout: {
      open: 'Open the Help handout',
      subtitle: 'Music and sounds from what happens in your game',
      columns: {
        command: 'Command',
        does: 'What it does',
        key: 'Key',
        setting: 'Setting',
        code: 'Code',
        language: 'Language',
        native: 'Native name',
        trigger: 'Trigger',
        when: 'When it plays',
        kind: 'Kind',
        default: 'Default',
      },
      overview: {
        heading: 'Overview',
        body: 'SceneScore plays music and sound effects from what happens in your game, such as the players moving to a page, combat starting or a creature dropping to 0 HP. You put sounds into playlists, then choose what plays each playlist.',
        needs:
          'Roll20 Jukebox tracks need only this Mod. Syrinscape and YouTube also need the SceneScore for Roll20 browser extension, and Syrinscape needs your own Syrinscape account.',
      },
      start: {
        heading: 'Getting started',
        steps: [
          'For Syrinscape or YouTube, install the SceneScore for Roll20 extension, then open this game again.',
          'Click the SceneScore button at the top of Roll20’s sidebar and agree to the notice.',
          'For Syrinscape, open the extension’s options and save your Syrinscape token there. Never put the token in Roll20.',
          'On the Audio tab, click Join audio to hear the sound yourself.',
          'Make a playlist, add sounds to it, then add a trigger that plays it. Use the extension’s panel, or type !scenescore for the menu in chat.',
        ],
      },
      players: {
        heading: 'What players need',
        body: 'Players hear Jukebox tracks as usual. For Syrinscape, send them the players’ link once: click Send the link to players on the panel’s Audio tab, or Players’ link in the menu.',
        points: [
          'With the extension, players click Join audio once and hear everything inside Roll20. They need no token and no settings.',
          'Without the extension, they click the link in chat, which opens Syrinscape’s player in another tab. YouTube videos appear as a link in chat.',
          'Every player can set their own volume without changing anyone else’s.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'A playlist is a small set of sounds. It can mix Syrinscape moods and elements, Jukebox tracks and YouTube.',
        points: [
          'Background music plays one playlist at a time and stops when its trigger ends. Effects play over the top.',
          'Each sound has its own volume, and can loop or play once. The whole playlist has a volume too.',
          'Each sound has a channel: Music, Ambience, Effects or Voice. In the SceneScore extension, each listener can set how loud each channel is for them.',
          'Volume in the menu sets how loud Syrinscape, the Jukebox and YouTube each are for everyone. The Jukebox volume covers only tracks that SceneScore plays.',
          'A delay makes a sound start some seconds after the rest of its playlist, such as thunder after lightning.',
          'A playlist can play all its sounds, or one at random.',
          'Syrinscape repeats moods, music and SFX by itself until they are stopped, so Play once does nothing for those.',
          'Only one Syrinscape mood and one YouTube video can play at a time.',
        ],
        limits: 'A game can hold {playlists} playlists of {sounds} sounds each.',
      },
      triggers: {
        heading: 'Triggers',
        body: 'A trigger plays a playlist when something happens. When more than one calls for background music, the first of these wins: your own choice, a creature’s turn, combat, an area, a split party’s page, the players’ page. When it ends, the next one takes over again.',
        points: [
          'Page triggers use the page you are looking at when you add them, not the one the players are on.',
          'For an area, put a token over it, select that token, then add the trigger. The token can be on any layer.',
          'An area only plays while the players’ ribbon, or a player moved apart from the others, is on its page.',
          'For one door, open or close that door first, then choose Last door.',
          'Tokens on the GM layer play nothing unless you turn that on in Settings.',
          'Damage, healing and 0 HP follow the token bar chosen in Settings.',
          'Pause triggers stops them all. Playlists you play yourself still work.',
          'After Stop all, a trigger stays quiet until it next starts. Back to triggers plays what the game calls for now.',
        ],
        lasting: 'Lasting',
        moment: 'Moment',
        kinds:
          'A lasting trigger plays background music for as long as it holds. A moment happens once.',
        options:
          'Each trigger can also have a chance of playing, a wait before it can play again, and one page it is limited to. A game can hold {triggers} triggers, and at most {effects} effects start in one second.',
        when: {
          page: 'Plays while the players’ ribbon is on the page',
          split: 'Plays while a player moved apart from the others is on the page',
          combat: 'Plays while the turn tracker is open, on any page or one page',
          turn: 'Plays while it is the turn of a token, a name, players or everyone else',
          area: 'Plays while a token is inside the area that another token marks',
          round: 'The turn tracker comes back to the first creature, or a round counter goes up',
          death: 'A token’s hit points reach 0',
          revive: 'A token’s hit points rise from 0',
          damage: 'A token loses at least the amount you choose in one go',
          crit: 'A d20 that counts shows 20',
          fumble: 'A d20 that counts shows 1',
          text: 'A public message or roll holds your words',
          leave: 'A token moves out of the area',
          door: 'Any door, or one door, opens or closes',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'The SceneScore - Soundboard handout has a button for each playlist. To choose the buttons yourself, type !scenescore board and make groups of playlists and single sounds. Clicking the button of something that keeps playing stops it.',
      },
      panel: {
        heading: 'The extension’s panel',
        points: [
          'It shows what is playing, with a Stop for each sound, and holds your playlists and triggers.',
          'On the Audio tab, you can dock it beside the sidebar, or move its button to the top or bottom of the sidebar or over the map.',
          'Syrinscape’s player stays out of sight. Show Syrinscape’s player opens it, for its own notices and the choice of speakers or headphones.',
          'YouTube’s rules say its videos must stay in view, so a video has a small box of its own. You can move it and change its size.',
        ],
      },
      transfer: {
        heading: 'Using your playlists in another game',
        steps: [
          'In this game, type !scenescore export. Open the handout it makes and copy its text.',
          'In the other game, type !scenescore import. Paste the text into the handout it makes and save it.',
          'Click Import on the card in chat.',
        ],
        body: 'Importing only adds: it changes and deletes nothing. Pages, characters and Jukebox tracks are found by their names. Triggers for one token, area or door are not exported.',
      },
      trouble: {
        heading: 'If you hear nothing',
        points: [
          'Type !scenescore status. It shows whether the extension is connected and the last problem.',
          'Check that you have clicked Join audio, and that the tab is not muted.',
          'If the panel says Syrinscape has not started, click once inside its player.',
          'If the extension is not connected, reload the game.',
          'Some YouTube videos cannot be played on other sites, and some show adverts first.',
          'Still seeing adverts with YouTube Premium? The browser may be blocking third-party cookies, so YouTube cannot tell that you are signed in. Sign in to YouTube in the same browser, then allow third-party cookies for app.roll20.net in the browser’s settings.',
        ],
      },
      privacy: {
        heading: 'Privacy',
        body: 'Your Syrinscape token stays in the browser extension and is sent only to Syrinscape. This Mod saves playlists, triggers and the players’ link in this game, and never the token.',
        youtube:
          'When a sound plays, Syrinscape or YouTube can see the listener’s internet address, as on their own sites. YouTube videos are covered by these terms:',
      },
      authors: {
        heading: 'For Mod authors',
        body: 'Other Mods can play playlists by name or ID. Each call returns false when there is no such playlist, except stopAll, which returns nothing.',
        ready:
          'Before Roll20 is ready, play and stop return false. Other Mods can also send SceneScore’s commands with sendChat.',
      },
      commands: {
        heading: 'Commands',
        body: 'Only the GM can use these.',
      },
      settings: {
        heading: 'Settings',
        body: '{language} and {ready} can also be set on the Mod’s page in the API Scripts screen.',
      },
      languages: {
        heading: 'Languages',
        body: 'Click a code to change the language of the cards and handouts.',
        panel: 'The browser extension’s own panel is in English.',
      },
      credits: {
        heading: 'Credits',
        unofficial:
          'SceneScore is unofficial. It is not made or supported by Roll20, Syrinscape or YouTube.',
      },
    },
  };

  const TRANSLATION$g = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Disparadores',
      trigger: 'Disparador',
      newTrigger: 'Nuevo disparador',
      settings: 'Ajustes de SceneScore',
      status: 'Estado de SceneScore',
      help: 'Comandos de SceneScore',
      link: 'Enlace de jugadores',
      board: 'Botonera',
      export: 'Exportación de SceneScore',
      import: 'Importación a SceneScore',
      volume: 'Volumen',
    },
    welcome: {
      body: '**SceneScore {version}** está instalado. Crea una playlist y añade un disparador que la ponga. Las pistas del Jukebox suenan sin nada más. Syrinscape y YouTube necesitan la extensión de navegador SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** está listo.',
      hint: 'Para ver una breve tarjeta de listo cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    menu: {
      music: 'Música: **{name}**',
      musicManual: 'Música: **{name}** (la has elegido tú)',
      noMusic: 'No hay música de fondo.',
      effects: 'Efectos: {names}',
      paused: 'Los disparadores están en pausa. Las playlists que pongas tú siguen funcionando.',
      noExtension:
        'La extensión no está conectada, así que los sonidos de Syrinscape no pueden sonar.',
    },
    playlists: {
      none: 'Todavía no hay playlists.',
      empty: 'Esta playlist todavía no tiene sonidos.',
      background: '**Música de fondo**',
      effect: '**Efectos**',
      kinds:
        'La música de fondo pone una sola playlist a la vez y se para cuando termina su disparador. Los efectos suenan por encima.',
      add: '**Añadir un sonido**',
      whole: '**Toda la playlist**',
    },
    volumes: {
      body: 'El volumen de cada fuente para todos. El del Jukebox solo afecta a las pistas que pone SceneScore.',
    },
    sources: {
      mood: 'Ambiente de Syrinscape',
      element: 'Elemento de Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Volumen de Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Música',
      ambience: 'Ambiente',
      effects: 'Efectos',
      voice: 'Voz',
    },
    names: {
      video: 'Vídeo de YouTube',
      list: 'Playlist de YouTube',
    },
    triggerKinds: {
      page: 'Jugadores en una página',
      split: 'Grupo dividido en una página',
      combat: 'Orden de turnos abierto',
      turn: 'Turno de una criatura',
      area: 'Ficha en una zona',
      round: 'Nuevo asalto',
      death: 'Cae a 0 PG',
      revive: 'Se recupera de 0 PG',
      damage: 'Recibe daño',
      crit: '20 natural',
      fumble: '1 natural',
      text: 'Texto del chat',
      leave: 'Ficha que sale de una zona',
      door: 'Puerta',
    },
    who: {
      any: 'cualquiera',
      players: 'personajes de los jugadores',
      others: 'todos los demás',
      anyRolls: 'cualquiera',
      playersRolls: 'los jugadores',
      othersRolls: 'el DJ',
    },
    triggers: {
      none: 'Todavía no hay disparadores.',
      needPlaylist: 'Crea antes una playlist: un disparador pone una playlist.',
      plays: 'Pone **{name}**',
      chooseKind: '¿Qué debe hacer que empiece el sonido?',
      choosePlaylist: '**{kind}**: ¿qué playlist debe sonar?',
      chooseWhat: '**{kind}** pone **{name}**. Elige una opción:',
      pageHint: 'Se refiere a la página que estás viendo ahora, no a la de los jugadores.',
      splitHint:
        'Se refiere a la página que estás viendo ahora. Suena mientras esté en ella algún jugador separado de los demás.',
      areaHint: 'Selecciona antes la ficha que marca la zona. Puede estar en cualquier capa.',
      doorHint:
        'Para una puerta concreta, ábrela o ciérrala antes. Los Mods no pueden ver qué puerta tienes seleccionada.',
      textHint:
        'Suena cuando un mensaje público o una tirada de cualquiera en el chat contiene estas palabras, por ejemplo el nombre de un conjuro.',
      onPage: 'solo en {page}',
      damageDetail: '{amount} o más, {who}',
      textDetail: '«{text}»',
      opensAny: 'se abre cualquier puerta',
      closesAny: 'se cierra cualquier puerta',
      eitherAny: 'se abre o se cierra cualquier puerta',
      opensOne: 'se abre una puerta concreta',
      closesOne: 'se cierra una puerta concreta',
      eitherOne: 'se abre o se cierra una puerta concreta',
      deletedPage: 'una página eliminada',
      deletedToken: 'un personaje eliminado',
      oneToken: 'una ficha concreta',
    },
    choices: {
      selected: 'Ficha seleccionada',
      byName: 'Por nombre',
      players: 'Jugadores',
      others: 'Los demás',
      any: 'Cualquiera',
      anyPage: 'Cualquier página',
      thisPage: 'Esta página',
      text: 'Escribir las palabras',
      doorOpens: 'Se abre cualquier puerta',
      doorCloses: 'Se cierra cualquier puerta',
      lastOpens: 'Se abre la última puerta',
      lastCloses: 'Se cierra la última puerta',
    },
    buttons: {
      menu: 'Menú',
      play: 'Poner',
      stop: 'Parar',
      stopall: 'Parar todo',
      pause: 'Pausar disparadores',
      resume: 'Reanudar disparadores',
      auto: 'Volver a los disparadores',
      playlists: 'Playlists',
      triggers: 'Disparadores',
      board: 'Botonera',
      link: 'Enlace de jugadores',
      status: 'Estado',
      settings: 'Ajustes',
      help: 'Ayuda',
      hideReady: 'Ocultar al cargar',
      edit: 'Editar',
      on: 'Activado',
      off: 'Desactivado',
      newBackground: 'Nueva música',
      newEffect: 'Nuevo efecto',
      percent: '{volume} %',
      volume: 'Volumen {volume} %',
      loops: 'En bucle',
      once: 'Una vez',
      remove: 'Eliminar',
      delay: 'Retardo {delay} s',
      addMood: 'Ambiente',
      addElement: 'Elemento',
      addJukebox: 'Pista del Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Suenan todos',
      pickOne: 'Suena uno al azar',
      toEffect: 'Pasar a efecto',
      toBackground: 'Pasar a música',
      addTrigger: 'Añadir disparador',
      macro: 'Crear una macro',
      rename: 'Renombrar',
      delete: 'Eliminar',
      turnOn: 'Activar',
      turnOff: 'Desactivar',
      test: 'Probar',
      changePlaylist: 'Cambiar playlist',
      chance: 'Probabilidad {chance} %',
      cooldown: 'Espera {cooldown} s',
      thisPage: 'Solo esta página',
      anyPage: 'Cualquier página',
      editBoard: 'Cambiar botonera',
      newGroup: 'Nuevo grupo',
      addPlaylist: 'Añadir playlist',
      addSounds: 'Añadir sonidos',
      allSounds: 'Todos',
      back: 'Volver',
      export: 'Exportar',
      import: 'Importar',
    },
    board: {
      subtitle: 'Solo el DJ puede ver este documento',
      open: 'Abrir el documento de la Botonera',
      background: 'Música',
      effect: 'Efectos',
      empty: 'Todavía no hay nada que poner. Crea antes una playlist.',
      none: 'Todavía no tienes grupos, así que el documento muestra todas las playlists. Crea un grupo para elegir tú los botones.',
      noButtons: 'Este grupo todavía no tiene botones.',
      chooseSounds: 'Añadir sonidos de **{name}** a **{group}**:',
    },
    transfer: {
      open: 'Abrir el documento',
      exported:
        'Tus playlists, tus disparadores y los grupos de la botonera están en un documento, listos para otra partida.',
      tied: 'Disparadores omitidos por pertenecer a una ficha o puerta de esta partida: {count}.',
      exportBody:
        'Para usar esto en otra partida, copia todo el texto de abajo. En la otra partida, escribe !scenescore import, pega el texto en el documento que se crea, guárdalo y haz clic en Importar.',
      importBody:
        'Sustituye este texto por el del documento SceneScore - Export de tu otra partida. Guarda el documento y haz clic en Importar en el chat.',
      paste:
        'Pega el texto del documento SceneScore - Export de tu otra partida en el documento de importación y guárdalo. Después haz clic en Importar.',
      imported:
        'Playlists añadidas: {playlists}. Disparadores: {triggers}. Grupos de la botonera: {groups}.',
      same: 'Ya estaban aquí, así que no se han vuelto a añadir: {count}.',
      left: 'Omitidos porque esta partida no tiene la página, el personaje o la pista:',
    },
    ask: {
      channel: 'Canal',
      name: 'Nombre',
      nameOptional: 'Nombre (opcional)',
      volume: 'Volumen, de 0 a 100',
      syrinscapeId: 'Número de ID de Syrinscape',
      track: 'Pista del Jukebox',
      youtube: 'Enlace a un vídeo o una playlist de YouTube',
      playlist: 'Playlist',
      tokenName: 'Nombre de la ficha',
      damage: 'Daño mínimo de una sola vez',
      text: 'Palabras que detectar',
      chance: 'Probabilidad de que suene, de 1 a 100',
      cooldown: 'Segundos hasta que pueda volver a sonar',
      bar: '¿Qué barra de la ficha contiene los puntos de golpe?',
      link: 'Enlace de jugadores de Syrinscape',
      delete: '¿Eliminar {name} y sus disparadores?',
      deleteGroup: '¿Eliminar el grupo {name}?',
      delay: 'Segundos de espera antes de sonar',
      language: 'Idioma',
    },
    values: {
      on: 'Activado',
      off: 'Desactivado',
      yes: 'Sí',
      no: 'No',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Idioma', desc: 'Idioma de las tarjetas y los documentos.' },
      hpBar: {
        label: 'Barra de la ficha con los puntos de golpe',
        desc: 'La barra que vigilan los disparadores de 0 PG, curación y daño: 1, 2 o 3.',
      },
      cooldown: {
        label: 'Espera hasta que un disparador pueda volver a sonar',
        desc: 'En segundos. Cada disparador también puede tener la suya.',
      },
      hiddenTokens: {
        label: 'Contar también las fichas de la capa del DJ',
        desc: 'Desactivado de inicio, para que un sonido no delate una emboscada.',
      },
      showReadyMessage: {
        label: 'Mostrar el mensaje de listo al cargar',
        desc: 'Una breve tarjeta para el DJ cada vez que se inicia el sandbox de la API.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Extensión: **conectada** ({version})',
      notConnected: 'Extensión: **no conectada**',
      linkSet: 'El enlace de jugadores está guardado.',
      linkNotSet:
        'El enlace de jugadores no está guardado, así que los jugadores no pueden oír Syrinscape.',
      counts: 'Playlists: {playlists}. Disparadores activados: {triggers}.',
      problem: 'Último problema: {problem}',
    },
    link: {
      join: '**Audio de esta partida.** Con la extensión SceneScore, haz clic en su botón Join audio (unirse al audio). Sin ella, {open} y haz clic en él una vez.',
      open: 'abre el reproductor',
      removed:
        'Se ha quitado de esta partida el enlace de jugadores. Quienes ya lo tengan pueden seguir usándolo.',
    },
    tube: {
      playing: 'Suena ahora: {video}',
      stopped: 'El vídeo se ha parado.',
      volume: 'Volumen del vídeo: {volume} %',
    },
    macro: {
      made: 'La macro **{name}** está en tu colección.',
    },
    help: {
      menu: 'Abre el menú.',
      play: 'Pone o para una playlist, por su nombre o ID.',
      auto: 'Devuelve la música a los disparadores.',
      stopall: 'Lo para todo.',
      pause: 'Pausa o reanuda los disparadores.',
      volume:
        'Ajusta el volumen de Syrinscape, del Jukebox o de YouTube para todos, o lo sube o baja una cantidad. Sin nada detrás, abre la tarjeta Volumen.',
      playlists: 'Muestra la lista de playlists.',
      new: 'Crea una playlist de música de fondo o de efectos.',
      addSyrinscape: 'Añade un ambiente o un elemento de Syrinscape a una playlist.',
      addJukebox: 'Añade una pista del Jukebox a una playlist.',
      addYoutube: 'Añade un vídeo o una playlist de YouTube a una playlist.',
      sound: 'Cambia un sonido de una playlist. El retardo va en segundos.',
      triggers: 'Muestra la lista de disparadores o añade uno.',
      board: 'Elige los botones del documento de la Botonera.',
      press: 'Pone una playlist o uno de sus sonidos, o lo para. Para macros y la botonera.',
      export:
        'Pone las playlists, los disparadores y la botonera en un documento, para otra partida.',
      import: 'Añade lo que exportó otra partida.',
      handouts: 'Vuelve a escribir los documentos de Ayuda y de la Botonera.',
      link: 'Guarda el enlace de jugadores de Syrinscape y se lo envía, o lo quita.',
      status: 'Muestra si la extensión está conectada.',
      set: 'Abre los ajustes o cambia uno.',
      help: 'Muestra esta lista de comandos.',
    },
    failures: {
      'http-401':
        'Syrinscape no ha aceptado tu token de acceso. Revísalo en las opciones de la extensión.',
      'http-403': 'Syrinscape lo ha rechazado. Puede que tu suscripción no incluya este sonido.',
      'http-404': 'Syrinscape no tiene ningún sonido con ese ID.',
      'no-token': 'Añade antes tu token de acceso de Syrinscape en las opciones de la extensión.',
      timeout: 'Syrinscape no ha respondido a tiempo.',
      network: 'No se ha podido conectar con Syrinscape.',
      late: 'Ha llegado demasiado tarde, así que no ha sonado.',
      other: 'No ha funcionado ({reason}).',
    },
    errors: {
      gmOnly: 'Solo el DJ puede usar los comandos de SceneScore.',
      unknownCommand: 'Comando de SceneScore desconocido: {command}',
      noPlaylist: 'No hay ninguna playlist llamada «{name}».',
      emptyPlaylist: 'La playlist «{name}» todavía no tiene sonidos.',
      noSound: 'Ese sonido ya no está en la playlist.',
      noTrigger: 'Ese disparador ya no existe.',
      unknownTrigger: 'Ese tipo de disparador no existe.',
      notConnected:
        'La extensión SceneScore no está conectada, así que Syrinscape no puede sonar. Instálala y recarga esta página.',
      newUsage: 'Para crear una playlist, usa: new background o new effect, y después un nombre.',
      addUsage:
        'Para añadir un sonido, usa: add, el ID de la playlist y después mood, element, jukebox o youtube.',
      nameUsed: 'Ya hay una playlist llamada «{name}».',
      badValue: '«{value}» no se puede usar ahí.',
      badSetting: 'No se puede poner {key} en «{value}».',
      badSyrinscapeId: 'Eso no es un ID de Syrinscape. Es un número, por ejemplo 1234.',
      badYoutube: 'Eso no es un enlace a un vídeo o una playlist de YouTube.',
      badLink: 'Eso no es un enlace de jugadores de Syrinscape. Termina en /player/.',
      noLink: 'Todavía no hay enlace de jugadores. Cópialo del Online Player de Syrinscape.',
      noTrack:
        'No hay ninguna pista del Jukebox llamada «{title}» en esta partida. Los Mods solo ven las pistas que se han añadido a la partida.',
      soundUsed: 'Ese sonido ya está en esta playlist.',
      oneMood:
        'Syrinscape solo pone un ambiente a la vez, así que una playlist en la que suena todo solo puede tener uno.',
      oneYoutube:
        'Solo puede sonar un elemento de YouTube a la vez, así que una playlist en la que suena todo solo puede tener uno.',
      tooManyPlaylists: 'Una partida puede tener {max} playlists como máximo.',
      tooManySounds: 'Una playlist puede tener {max} sonidos como máximo.',
      tooManySoundsInAll:
        'Las playlists de una partida pueden tener {max} sonidos en total como máximo.',
      tooManyTriggers: 'Una partida puede tener {max} disparadores como máximo.',
      tooManyGroups: 'La botonera puede tener {max} grupos como máximo.',
      tooManyButtons: 'Un grupo de la botonera puede tener {max} botones como máximo.',
      noGroup: 'Ese grupo de la botonera ya no existe.',
      needsPage: 'Ese disparador necesita una página. Ve a la página y elige Esta página.',
      needsText: 'Ese disparador necesita palabras que detectar.',
      noDoor: 'Abre o cierra antes la puerta y después añade el disparador.',
      selectToken: 'Selecciona antes la ficha de la criatura y vuelve a hacer clic en el botón.',
      selectArea: 'Selecciona antes la ficha que marca la zona y vuelve a hacer clic en el botón.',
      internal: 'Algo ha fallado en SceneScore. La consola de la API tiene los detalles.',
    },
    handout: {
      open: 'Abrir el documento de Ayuda',
      subtitle: 'Música y sonidos según lo que pasa en tu partida',
      columns: {
        command: 'Comando',
        does: 'Qué hace',
        key: 'Clave',
        setting: 'Ajuste',
        code: 'Código',
        language: 'Idioma',
        native: 'Nombre nativo',
        trigger: 'Disparador',
        when: 'Cuándo suena',
        kind: 'Tipo',
        default: 'Valor inicial',
      },
      overview: {
        heading: 'Qué es',
        body: 'SceneScore pone música y efectos de sonido según lo que pasa en tu partida, por ejemplo cuando los jugadores cambian de página, empieza un combate o una criatura cae a 0 PG. Tú reúnes sonidos en playlists y eliges qué hace sonar cada una.',
        needs:
          'Las pistas del Jukebox de Roll20 solo necesitan este Mod. Syrinscape y YouTube necesitan además la extensión de navegador SceneScore for Roll20, y para Syrinscape hace falta tu propia cuenta de Syrinscape.',
      },
      start: {
        heading: 'Primeros pasos',
        steps: [
          'Para Syrinscape o YouTube, instala la extensión SceneScore for Roll20 y vuelve a abrir esta partida.',
          'Haz clic en el botón SceneScore, en la parte superior de la barra lateral de Roll20, y acepta el aviso.',
          'Para Syrinscape, abre las opciones de la extensión y guarda allí tu token de acceso de Syrinscape. No pongas nunca ese token en Roll20.',
          'En la pestaña Audio, haz clic en Join audio (unirse al audio) para oír tú el sonido.',
          'Crea una playlist, añádele sonidos y después añade un disparador que la ponga. Usa el panel de la extensión, o abre el menú en el chat escribiendo !scenescore.',
        ],
      },
      players: {
        heading: 'Qué necesitan los jugadores',
        body: 'Los jugadores oyen las pistas del Jukebox como siempre. Para Syrinscape, envíales una vez el enlace de jugadores: haz clic en Send the link to players (enviar el enlace a los jugadores) en la pestaña Audio del panel, o en Enlace de jugadores en el menú.',
        points: [
          'Con la extensión, los jugadores hacen clic una vez en Join audio (unirse al audio) y lo oyen todo dentro de Roll20. No necesitan token de acceso ni ajustes.',
          'Sin la extensión, hacen clic en el enlace del chat, que abre el reproductor de Syrinscape en otra pestaña. Los vídeos de YouTube aparecen como un enlace en el chat.',
          'Cada jugador puede ajustar su propio volumen sin cambiar el de los demás.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Una playlist es un pequeño conjunto de sonidos. Puede mezclar ambientes y elementos de Syrinscape, pistas del Jukebox y YouTube.',
        points: [
          'La música de fondo pone una sola playlist a la vez y se para cuando termina su disparador. Los efectos suenan por encima.',
          'Cada sonido tiene su propio volumen y puede sonar en bucle o una vez. La playlist entera también tiene volumen.',
          'Cada sonido tiene un canal: Música, Ambiente, Efectos o Voz. En la extensión SceneScore, cada oyente puede ajustar el volumen de cada canal solo para sí.',
          '«Volumen», en el menú, ajusta por separado el volumen de Syrinscape, del Jukebox y de YouTube para todos. El volumen del Jukebox solo afecta a las pistas que pone SceneScore.',
          'Un retardo hace que un sonido empiece unos segundos después que el resto de su playlist, como el trueno tras el relámpago.',
          'En una playlist pueden sonar todos los sonidos o uno al azar.',
          'Syrinscape repite por su cuenta los ambientes, la música y los SFX hasta que se paran, así que «Una vez» no les afecta.',
          'Solo pueden sonar a la vez un ambiente de Syrinscape y un vídeo de YouTube.',
        ],
        limits: 'Una partida puede tener hasta {playlists} playlists de {sounds} sonidos cada una.',
      },
      triggers: {
        heading: 'Disparadores',
        body: 'Un disparador pone una playlist cuando ocurre algo. Si varios piden música de fondo, gana el primero de esta lista: lo que elijas tú, el turno de una criatura, el combate, una zona, la página de un grupo dividido, la página de los jugadores. Cuando termina, toma el relevo el siguiente.',
        points: [
          'Los disparadores de página usan la página que estás viendo al añadirlos, no la de los jugadores.',
          'Para una zona, pon una ficha encima, selecciónala y añade el disparador. La ficha puede estar en cualquier capa.',
          'Una zona solo suena mientras los jugadores, o un jugador separado de los demás, están en su página.',
          'Para una puerta concreta, ábrela o ciérrala antes y después elige la opción de la última puerta.',
          'Las fichas de la capa del DJ no hacen sonar nada, salvo que lo actives en Ajustes.',
          'El daño, la curación y los 0 PG siguen la barra de la ficha elegida en Ajustes.',
          '«Pausar disparadores» los detiene todos. Las playlists que pongas tú siguen funcionando.',
          'Después de «Parar todo», un disparador no suena hasta que vuelva a empezar. «Volver a los disparadores» pone lo que pide la partida en ese momento.',
        ],
        lasting: 'Continuo',
        moment: 'Puntual',
        kinds:
          'Un disparador continuo pone música de fondo mientras dura la situación. Uno puntual responde a algo que ocurre una sola vez.',
        options:
          'Cada disparador también puede tener una probabilidad de sonar, una espera antes de volver a sonar y una única página en la que funcione. Una partida puede tener hasta {triggers} disparadores, y en un segundo pueden empezar {effects} efectos como máximo.',
        when: {
          page: 'Suena mientras los jugadores están en la página',
          split: 'Suena mientras está en la página un jugador separado de los demás',
          combat:
            'Suena mientras el orden de turnos está abierto, en cualquier página o en una concreta',
          turn: 'Suena mientras es el turno de una ficha, de un nombre, de los personajes de los jugadores o de todos los demás',
          area: 'Suena mientras una ficha está dentro de la zona que marca otra ficha',
          round: 'El orden de turnos vuelve a la primera criatura, o sube un contador de asaltos',
          death: 'Los puntos de golpe de una ficha llegan a 0',
          revive: 'Los puntos de golpe de una ficha suben desde 0',
          damage: 'Una ficha pierde de una sola vez al menos la cantidad que elijas',
          crit: 'Sale un 20 en un d20 que cuenta para la tirada',
          fumble: 'Sale un 1 en un d20 que cuenta para la tirada',
          text: 'Un mensaje público o una tirada contiene las palabras que has elegido',
          leave: 'Una ficha sale de la zona',
          door: 'Se abre o se cierra cualquier puerta, o una concreta',
        },
      },
      board: {
        heading: 'Botonera',
        body: 'El documento SceneScore - Soundboard tiene un botón para cada playlist. Para elegir tú los botones, escribe !scenescore board y crea grupos de playlists y sonidos sueltos. Si algo suena de forma continua, al volver a hacer clic en su botón se para.',
      },
      panel: {
        heading: 'El panel de la extensión',
        points: [
          'Muestra lo que está sonando, con un botón para parar cada sonido, y contiene tus playlists y disparadores.',
          'En la pestaña Audio, puedes acoplarlo junto a la barra lateral, o mover su botón a la parte superior o inferior de esa barra o encima del mapa.',
          'El reproductor de Syrinscape permanece oculto. Show Syrinscape’s player (mostrar el reproductor) lo abre, para ver sus avisos y elegir entre altavoces y auriculares.',
          'Las normas de YouTube exigen que sus vídeos estén siempre a la vista, así que cada vídeo tiene su propio recuadro pequeño. Puedes moverlo y cambiar su tamaño.',
        ],
      },
      transfer: {
        heading: 'Usar tus playlists en otra partida',
        steps: [
          'En esta partida, escribe !scenescore export. Abre el documento que se crea y copia su texto.',
          'En la otra partida, escribe !scenescore import. Pega el texto en el documento que se crea y guárdalo.',
          'Haz clic en Importar en la tarjeta del chat.',
        ],
        body: 'Importar solo añade: no cambia ni elimina nada. Las páginas, los personajes y las pistas del Jukebox se buscan por su nombre. Los disparadores de una ficha, zona o puerta concreta no se exportan.',
      },
      trouble: {
        heading: 'Si no oyes nada',
        points: [
          'Escribe !scenescore status. Muestra si la extensión está conectada y cuál fue el último problema.',
          'Comprueba que has hecho clic en Join audio (unirse al audio) y que la pestaña no está silenciada.',
          'Si el panel dice que Syrinscape no se ha iniciado, haz clic una vez dentro de su reproductor.',
          'Si la extensión no está conectada, recarga la partida.',
          'Algunos vídeos de YouTube no se pueden reproducir en otros sitios, y algunos muestran antes anuncios.',
          '¿Sigues viendo anuncios con YouTube Premium? Puede que el navegador bloquee las cookies de terceros y que YouTube no sepa que has iniciado sesión. Inicia sesión en YouTube en el mismo navegador y luego permite las cookies de terceros para app.roll20.net en los ajustes del navegador.',
        ],
      },
      privacy: {
        heading: 'Privacidad',
        body: 'Tu token de acceso de Syrinscape se queda en la extensión de navegador y solo se envía a Syrinscape. Este Mod guarda en esta partida las playlists, los disparadores y el enlace de jugadores, pero nunca el token.',
        youtube:
          'Cuando suena algo, Syrinscape o YouTube pueden ver la dirección IP de quien escucha, igual que en sus propios sitios. Los vídeos de YouTube están sujetos a estas condiciones:',
      },
      authors: {
        heading: 'Para autores de Mods',
        body: 'Otros Mods pueden poner playlists por nombre o ID. Cada llamada devuelve false cuando no existe esa playlist, excepto stopAll, que no devuelve nada.',
        ready:
          'Hasta que Roll20 termina de cargar, play y stop devuelven false. Otros Mods también pueden enviar los comandos de SceneScore con sendChat.',
      },
      commands: {
        heading: 'Comandos',
        body: 'Solo el DJ puede usar estos comandos.',
      },
      settings: {
        heading: 'Ajustes',
        body: '«{language}» y «{ready}» también se pueden cambiar en la página del Mod, en la pantalla API Scripts.',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Haz clic en un código para cambiar el idioma de las tarjetas y los documentos.',
        panel: 'El panel de la extensión de navegador solo está disponible en inglés.',
      },
      credits: {
        heading: 'Créditos',
        unofficial:
          'SceneScore no es oficial. No está hecho ni respaldado por Roll20, Syrinscape ni YouTube.',
      },
    },
  };

  const TRANSLATION$f = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Soittolistat',
      triggers: 'Laukaisimet',
      trigger: 'Laukaisin',
      newTrigger: 'Uusi laukaisin',
      settings: 'SceneScore-asetukset',
      status: 'SceneScoren tila',
      help: 'SceneScore-komennot',
      link: 'Pelaajalinkki',
      board: 'Äänitaulu',
      export: 'SceneScore-vienti',
      import: 'SceneScore-tuonti',
      volume: 'Voimakkuus',
    },
    welcome: {
      body: '**SceneScore {version}** on asennettu. Tee soittolista ja lisää sitten laukaisin, joka soittaa sen. Jukebox-kappaleet toimivat heti. Syrinscape ja YouTube vaativat SceneScore for Roll20 -selainlaajennuksen.',
    },
    ready: {
      body: '**SceneScore {version}** on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API sandbox käynnistyy, ota ”{setting}” käyttöön Asetuksista.',
    },
    menu: {
      music: 'Musiikki: **{name}**',
      musicManual: 'Musiikki: **{name}** (oma valintasi)',
      noMusic: 'Ei taustamusiikkia.',
      effects: 'Tehosteet: {names}',
      paused: 'Laukaisimet on keskeytetty. Itse soittamasi soittolistat toimivat silti.',
      noExtension: 'Laajennus ei ole yhteydessä, joten Syrinscape-ääniä ei voi soittaa.',
    },
    playlists: {
      none: 'Soittolistoja ei ole vielä.',
      empty: 'Tällä soittolistalla ei ole vielä ääniä.',
      background: '**Taustamusiikki**',
      effect: '**Tehosteet**',
      kinds:
        'Taustamusiikkina soi yksi soittolista kerrallaan, ja se loppuu, kun sen laukaisin päättyy. Tehosteet soivat sen päällä.',
      add: '**Lisää ääni**',
      whole: '**Koko soittolista**',
    },
    volumes: {
      body: 'Kuinka kovaa kukin lähde soi kaikille. Jukeboxin voimakkuus koskee vain kappaleita, jotka SceneScore soittaa.',
    },
    sources: {
      mood: 'Syrinscape-tunnelma',
      element: 'Syrinscape-elementti',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscapen voimakkuus',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musiikki',
      ambience: 'Tunnelma',
      effects: 'Tehosteet',
      voice: 'Puhe',
    },
    names: {
      video: 'YouTube-video',
      list: 'YouTube-soittolista',
    },
    triggerKinds: {
      page: 'Pelaajat sivulla',
      split: 'Jakautunut ryhmä sivulla',
      combat: 'Vuorolista auki',
      turn: 'Olennon vuoro',
      area: 'Token alueella',
      round: 'Uusi kierros',
      death: 'Putoaa 0 HP:hen',
      revive: 'Parantuu 0 HP:stä',
      damage: 'Ottaa vahinkoa',
      crit: 'Luonnollinen 20',
      fumble: 'Luonnollinen 1',
      text: 'Chatin teksti',
      leave: 'Token poistuu alueelta',
      door: 'Ovi',
    },
    who: {
      any: 'kuka tahansa',
      players: 'pelaajien hahmot',
      others: 'kaikki muut',
      anyRolls: 'kuka tahansa',
      playersRolls: 'pelaajat',
      othersRolls: 'pelinjohtaja',
    },
    triggers: {
      none: 'Laukaisimia ei ole vielä.',
      needPlaylist: 'Tee ensin soittolista: laukaisin soittaa soittolistan.',
      plays: 'Soittaa: **{name}**',
      chooseKind: 'Mikä käynnistää äänen?',
      choosePlaylist: '**{kind}**: mikä soittolista soitetaan?',
      chooseWhat: '**{kind}**, soitetaan **{name}**. Valitse yksi:',
      pageHint: 'Tämä tarkoittaa sivua, jota katsot nyt, ei sitä, jolla pelaajat ovat.',
      splitHint:
        'Tämä tarkoittaa sivua, jota katsot nyt. Se soi niin kauan kuin sivulla on yksikin muista erilleen siirretty pelaaja.',
      areaHint: 'Valitse ensin token, joka merkitsee alueen. Se voi olla millä tasolla tahansa.',
      doorHint:
        'Jos haluat tietyn oven, avaa tai sulje se ensin. Modit eivät näe, minkä oven olet valinnut.',
      textHint:
        'Se soi, kun kenen tahansa julkisessa chat-viestissä tai heitossa on nämä sanat, esimerkiksi loitsun nimi.',
      onPage: 'vain sivulla {page}',
      damageDetail: 'vähintään {amount}, {who}',
      textDetail: '”{text}”',
      opensAny: 'mikä tahansa ovi avautuu',
      closesAny: 'mikä tahansa ovi sulkeutuu',
      eitherAny: 'mikä tahansa ovi avautuu tai sulkeutuu',
      opensOne: 'tietty ovi avautuu',
      closesOne: 'tietty ovi sulkeutuu',
      eitherOne: 'tietty ovi avautuu tai sulkeutuu',
      deletedPage: 'poistettu sivu',
      deletedToken: 'poistettu hahmo',
      oneToken: 'tietty token',
    },
    choices: {
      selected: 'Valittu token',
      byName: 'Nimen mukaan',
      players: 'Pelaajat',
      others: 'Kaikki muut',
      any: 'Kuka tahansa',
      anyPage: 'Mikä tahansa sivu',
      thisPage: 'Tämä sivu',
      text: 'Kirjoita sanat',
      doorOpens: 'Jokin ovi avautuu',
      doorCloses: 'Jokin ovi sulkeutuu',
      lastOpens: 'Viime ovi avautuu',
      lastCloses: 'Viime ovi sulkeutuu',
    },
    buttons: {
      menu: 'Valikko',
      play: 'Soita',
      stop: 'Pysäytä',
      stopall: 'Pysäytä kaikki',
      pause: 'Keskeytä laukaisimet',
      resume: 'Jatka laukaisimia',
      auto: 'Takaisin laukaisimiin',
      playlists: 'Soittolistat',
      triggers: 'Laukaisimet',
      board: 'Äänitaulu',
      link: 'Pelaajalinkki',
      status: 'Tila',
      settings: 'Asetukset',
      help: 'Ohje',
      hideReady: 'Piilota latauksessa',
      edit: 'Muokkaa',
      on: 'Päällä',
      off: 'Pois',
      newBackground: 'Uusi musiikki',
      newEffect: 'Uusi tehoste',
      percent: '{volume} %',
      volume: 'Voimakkuus {volume} %',
      loops: 'Jatkuva',
      once: 'Kerran',
      remove: 'Poista',
      delay: 'Viive {delay} s',
      addMood: 'Tunnelma',
      addElement: 'Elementti',
      addJukebox: 'Jukebox-kappale',
      addYoutube: 'YouTube',
      pickAll: 'Soittaa kaikki äänet',
      pickOne: 'Soittaa yhden arvalla',
      toEffect: 'Muuta tehosteeksi',
      toBackground: 'Muuta musiikiksi',
      addTrigger: 'Lisää laukaisin',
      macro: 'Tee makro',
      rename: 'Nimeä uudelleen',
      delete: 'Poista',
      turnOn: 'Ota käyttöön',
      turnOff: 'Poista käytöstä',
      test: 'Testaa',
      changePlaylist: 'Vaihda soittolista',
      chance: 'Mahdollisuus {chance} %',
      cooldown: 'Tauko {cooldown} s',
      thisPage: 'Vain tämä sivu',
      anyPage: 'Mikä tahansa sivu',
      editBoard: 'Muuta taulua',
      newGroup: 'Uusi ryhmä',
      addPlaylist: 'Lisää soittolista',
      addSounds: 'Lisää ääniä',
      allSounds: 'Kaikki',
      back: 'Takaisin',
      export: 'Vie',
      import: 'Tuo',
    },
    board: {
      subtitle: 'Vain pelinjohtaja näkee tämän monisteen',
      open: 'Avaa Äänitaulu-moniste',
      background: 'Musiikki',
      effect: 'Tehosteet',
      empty: 'Soitettavaa ei ole vielä. Tee ensin soittolista.',
      none: 'Sinulla ei ole vielä ryhmiä, joten moniste näyttää kaikki soittolistat. Tee ryhmä, niin voit valita painikkeet itse.',
      noButtons: 'Tässä ryhmässä ei ole vielä painikkeita.',
      chooseSounds: 'Lisää ääniä soittolistalta **{name}** ryhmään **{group}**:',
    },
    transfer: {
      open: 'Avaa moniste',
      exported:
        'Soittolistasi, laukaisimesi ja äänitaulun ryhmät ovat monisteessa valmiina toista peliä varten.',
      tied: 'Pois jätetyt laukaisimet, jotka kuuluvat tämän pelin tiettyyn tokeniin tai oveen: {count}.',
      exportBody:
        'Jos haluat käyttää tätä toisessa pelissä, kopioi kaikki alla oleva teksti. Kirjoita toisessa pelissä !scenescore import, liitä teksti syntyvään monisteeseen, tallenna se ja napsauta sitten Tuo.',
      importBody:
        'Korvaa tämä teksti toisen pelisi SceneScore - Export -monisteen tekstillä. Tallenna moniste ja napsauta sitten chatissa Tuo.',
      paste:
        'Liitä toisen pelisi SceneScore - Export -monisteen teksti tuontimonisteeseen ja tallenna se. Napsauta sitten Tuo.',
      imported:
        'Lisättyjä soittolistoja: {playlists}. Laukaisimia: {triggers}. Äänitaulun ryhmiä: {groups}.',
      same: 'Jo valmiiksi täällä, joten ei lisätty uudelleen: {count}.',
      left: 'Jätetty pois, koska tässä pelissä ei ole kyseistä sivua, hahmoa tai kappaletta:',
    },
    ask: {
      channel: 'Kanava',
      name: 'Nimi',
      nameOptional: 'Nimi (valinnainen)',
      volume: 'Voimakkuus, 0–100',
      syrinscapeId: 'Syrinscape-ID (numero)',
      track: 'Jukebox-kappale',
      youtube: 'YouTube-videon tai -soittolistan linkki',
      playlist: 'Soittolista',
      tokenName: 'Tokenin nimi',
      damage: 'Pienin vahinko yhdellä kertaa',
      text: 'Tunnistettavat sanat',
      chance: 'Soittamisen mahdollisuus, 1–100',
      cooldown: 'Montako sekuntia ennen kuin voi soida uudelleen',
      bar: 'Missä tokenin palkissa osumapisteet ovat?',
      link: 'Syrinscapen pelaajalinkki',
      delete: 'Poistetaanko {name} ja sen laukaisimet?',
      deleteGroup: 'Poistetaanko ryhmä {name}?',
      delay: 'Montako sekuntia odotetaan ennen soittoa',
      language: 'Kieli',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
      yes: 'Kyllä',
      no: 'Ei',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Kieli', desc: 'Korttien ja monisteiden kieli.' },
      hpBar: {
        label: 'Tokenin osumapistepalkki',
        desc: 'Palkki, jota 0 HP:n, parantumisen ja vahingon laukaisimet seuraavat: 1, 2 tai 3.',
      },
      cooldown: {
        label: 'Tauko ennen kuin laukaisin voi soida uudelleen',
        desc: 'Sekunteina. Jokaisella laukaisimella voi olla myös omansa.',
      },
      hiddenTokens: {
        label: 'Myös pelinjohtajan tason tokenit lasketaan',
        desc: 'Oletuksena pois päältä, jottei ääni paljasta väijytystä.',
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Lyhyt kortti pelinjohtajalle aina, kun API sandbox käynnistyy.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Laajennus: **yhteydessä** ({version})',
      notConnected: 'Laajennus: **ei yhteydessä**',
      linkSet: 'Pelaajalinkki on asetettu.',
      linkNotSet: 'Pelaajalinkkiä ei ole asetettu, joten pelaajat eivät kuule Syrinscapea.',
      counts: 'Soittolistoja: {playlists}. Laukaisimia käytössä: {triggers}.',
      problem: 'Viimeisin ongelma: {problem}',
    },
    link: {
      join: '**Tämän pelin äänet.** Jos sinulla on SceneScore-laajennus, napsauta sen Join audio -painiketta (liity ääneen). Ilman sitä {open} ja napsauta sitä kerran.',
      open: 'avaa soitin',
      removed:
        'Pelaajalinkki on poistettu tästä pelistä. Pelaajat, joilla se jo on, voivat yhä käyttää sitä.',
    },
    tube: {
      playing: 'Nyt soi: {video}',
      stopped: 'Video on pysähtynyt.',
      volume: 'Videon voimakkuus: {volume} %',
    },
    macro: {
      made: 'Makro **{name}** on kokoelmassasi.',
    },
    help: {
      menu: 'Avaa valikko.',
      play: 'Soita tai pysäytä soittolista nimen tai ID:n perusteella.',
      auto: 'Anna musiikki takaisin laukaisimille.',
      stopall: 'Pysäytä kaikki.',
      pause: 'Keskeytä laukaisimet tai jatka niitä.',
      volume:
        'Aseta Syrinscapen, Jukeboxin tai YouTuben voimakkuus kaikille tai muuta sitä tietyn verran. Pelkkä komento avaa Voimakkuus-kortin.',
      playlists: 'Luettele soittolistat.',
      new: 'Tee soittolista taustamusiikille tai tehosteille.',
      addSyrinscape: 'Lisää Syrinscape-tunnelma tai -elementti soittolistalle.',
      addJukebox: 'Lisää Jukebox-kappale soittolistalle.',
      addYoutube: 'Lisää YouTube-video tai -soittolista soittolistalle.',
      sound: 'Muuta yhtä soittolistan ääntä. Viive on sekunteina.',
      triggers: 'Luettele laukaisimet tai lisää uusi.',
      board: 'Valitse Äänitaulu-monisteen painikkeet.',
      press: 'Soita tai pysäytä soittolista tai yksi sen äänistä. Makroja ja äänitaulua varten.',
      export: 'Kokoa soittolistat, laukaisimet ja äänitaulu monisteeseen toista peliä varten.',
      import: 'Lisää se, mitä toisesta pelistä vietiin.',
      handouts: 'Kirjoita Ohje- ja Äänitaulu-monisteet uudelleen.',
      link: 'Tallenna Syrinscapen pelaajalinkki ja lähetä se pelaajille, tai poista se.',
      status: 'Näytä, onko laajennus yhteydessä.',
      set: 'Avaa asetukset tai muuta yhtä.',
      help: 'Näytä tämä komentoluettelo.',
    },
    failures: {
      'http-401': 'Syrinscape ei hyväksynyt tokeniasi. Tarkista se laajennuksen asetuksista.',
      'http-403': 'Syrinscape kieltäytyi. Tilauksesi ei ehkä sisällä tätä ääntä.',
      'http-404': 'Syrinscapessa ei ole ääntä tällä ID:llä.',
      'no-token': 'Lisää ensin Syrinscape-tokenisi laajennuksen asetuksiin.',
      timeout: 'Syrinscape ei vastannut ajoissa.',
      network: 'Syrinscapeen ei saatu yhteyttä.',
      late: 'Se saapui liian myöhään, joten sitä ei soitettu.',
      other: 'Se ei onnistunut ({reason}).',
    },
    errors: {
      gmOnly: 'Vain pelinjohtaja voi käyttää SceneScore-komentoja.',
      unknownCommand: 'Tuntematon SceneScore-komento: {command}',
      noPlaylist: 'Soittolistaa ”{name}” ei ole.',
      emptyPlaylist: 'Soittolistalla ”{name}” ei ole vielä ääniä.',
      noSound: 'Tuo ääni ei ole enää soittolistalla.',
      noTrigger: 'Tuota laukaisinta ei enää ole.',
      unknownTrigger: 'Tuollaista laukaisintyyppiä ei ole.',
      notConnected:
        'SceneScore-laajennus ei ole yhteydessä, joten Syrinscape ei voi soittaa. Asenna se ja lataa tämä sivu uudelleen.',
      newUsage: 'Tee soittolista näin: new background tai new effect ja sitten nimi.',
      addUsage:
        'Lisää ääni näin: add, soittolistan ID ja sitten mood, element, jukebox tai youtube.',
      nameUsed: 'Soittolista ”{name}” on jo olemassa.',
      badValue: '”{value}” ei kelpaa tähän.',
      badSetting: 'Asetukselle {key} ei voi antaa arvoa ”{value}”.',
      badSyrinscapeId: 'Tuo ei ole Syrinscape-ID. Se on numero, esimerkiksi 1234.',
      badYoutube: 'Tuo ei ole YouTube-videon tai -soittolistan linkki.',
      badLink: 'Tuo ei ole Syrinscapen pelaajalinkki. Sen lopussa on /player/.',
      noLink: 'Pelaajalinkkiä ei ole vielä asetettu. Kopioi se Syrinscapen Online Playerista.',
      noTrack:
        'Tässä pelissä ei ole Jukebox-kappaletta ”{title}”. Modit näkevät vain peliin lisätyt kappaleet.',
      soundUsed: 'Tuo ääni on jo tällä soittolistalla.',
      oneMood:
        'Syrinscape soittaa yhtä tunnelmaa kerrallaan, joten kaiken soittavalla soittolistalla voi olla vain yksi.',
      oneYoutube:
        'Vain yksi YouTube-kohde voi soida kerrallaan, joten kaiken soittavalla soittolistalla voi olla vain yksi.',
      tooManyPlaylists: 'Pelissä voi olla enintään {max} soittolistaa.',
      tooManySounds: 'Soittolistalla voi olla enintään {max} ääntä.',
      tooManySoundsInAll: 'Pelin soittolistoilla voi olla yhteensä enintään {max} ääntä.',
      tooManyTriggers: 'Pelissä voi olla enintään {max} laukaisinta.',
      tooManyGroups: 'Äänitaulussa voi olla enintään {max} ryhmää.',
      tooManyButtons: 'Äänitaulun ryhmässä voi olla enintään {max} painiketta.',
      noGroup: 'Tuota äänitaulun ryhmää ei enää ole.',
      needsPage: 'Tuo laukaisin tarvitsee sivun. Siirry sivulle ja valitse sitten Tämä sivu.',
      needsText: 'Tuo laukaisin tarvitsee tunnistettavia sanoja.',
      noDoor: 'Avaa tai sulje ovi ensin ja lisää laukaisin vasta sitten.',
      selectToken: 'Valitse ensin olennon token ja napsauta sitten painiketta uudelleen.',
      selectArea: 'Valitse ensin alueen merkitsevä token ja napsauta sitten painiketta uudelleen.',
      internal: 'SceneScoressa meni jotain vikaan. API-konsolissa on tiedot.',
    },
    handout: {
      open: 'Avaa Ohje-moniste',
      subtitle: 'Musiikkia ja ääniä pelisi tapahtumien mukaan',
      columns: {
        command: 'Komento',
        does: 'Mitä se tekee',
        key: 'Avain',
        setting: 'Asetus',
        code: 'Koodi',
        language: 'Kieli',
        native: 'Oma nimi',
        trigger: 'Laukaisin',
        when: 'Milloin se soi',
        kind: 'Tyyppi',
        default: 'Oletus',
      },
      overview: {
        heading: 'Yleiskatsaus',
        body: 'SceneScore soittaa musiikkia ja äänitehosteita pelisi tapahtumien mukaan, esimerkiksi kun pelaajat siirtyvät sivulle, taistelu alkaa tai olento putoaa 0 HP:hen. Kokoat äänet soittolistoiksi ja valitset sitten, mikä käynnistää minkäkin soittolistan.',
        needs:
          'Roll20:n Jukebox-kappaleisiin riittää tämä Mod. Syrinscape ja YouTube vaativat lisäksi SceneScore for Roll20 -selainlaajennuksen, ja Syrinscape vaatii oman Syrinscape-tilin.',
      },
      start: {
        heading: 'Alkuun pääseminen',
        steps: [
          'Jos käytät Syrinscapea tai YouTubea, asenna SceneScore for Roll20 -laajennus ja avaa tämä peli uudelleen.',
          'Napsauta SceneScore-painiketta Roll20:n sivupalkin yläreunassa ja hyväksy ilmoitus.',
          'Jos käytät Syrinscapea, avaa laajennuksen asetukset ja tallenna Syrinscape-tokenisi sinne. Älä koskaan laita tokenia Roll20:een.',
          'Napsauta Audio-välilehdellä (ääni) Join audio (liity ääneen), niin kuulet äänet itsekin.',
          'Tee soittolista, lisää siihen ääniä ja lisää sitten laukaisin, joka soittaa sen. Käytä laajennuksen paneelia tai avaa valikko chatissa kirjoittamalla !scenescore.',
        ],
      },
      players: {
        heading: 'Mitä pelaajat tarvitsevat',
        body: 'Pelaajat kuulevat Jukebox-kappaleet tavalliseen tapaan. Lähetä heille Syrinscapea varten pelaajalinkki kerran: napsauta paneelin Audio-välilehdellä Send the link to players (lähetä linkki pelaajille) tai valikossa Pelaajalinkki.',
        points: [
          'Jos pelaajilla on laajennus, he napsauttavat kerran Join audio ja kuulevat kaiken Roll20:ssa. He eivät tarvitse tokenia eivätkä asetuksia.',
          'Ilman laajennusta he napsauttavat chatissa olevaa linkkiä, joka avaa Syrinscapen soittimen toiseen välilehteen. YouTube-videot näkyvät chatissa linkkinä.',
          'Jokainen pelaaja voi säätää omaa äänenvoimakkuuttaan vaikuttamatta muihin.',
        ],
      },
      playlists: {
        heading: 'Soittolistat',
        body: 'Soittolista on pieni joukko ääniä. Siinä voi olla sekaisin Syrinscape-tunnelmia ja -elementtejä, Jukebox-kappaleita ja YouTubea.',
        points: [
          'Taustamusiikkina soi yksi soittolista kerrallaan, ja se loppuu, kun sen laukaisin päättyy. Tehosteet soivat sen päällä.',
          'Jokaisella äänellä on oma voimakkuutensa, ja se voi soida jatkuvasti tai kerran. Myös koko soittolistalla on voimakkuus.',
          'Jokaisella äänellä on kanava: Musiikki, Tunnelma, Tehosteet tai Puhe. SceneScore-laajennuksessa jokainen kuuntelija voi säätää, kuinka kovaa kukin kanava soi hänelle itselleen.',
          'Valikon Voimakkuus-painikkeella säädät erikseen, kuinka kovaa Syrinscape, Jukebox ja YouTube soivat kaikille. Jukeboxin voimakkuus koskee vain kappaleita, jotka SceneScore soittaa.',
          'Viive saa äänen alkamaan muutaman sekunnin muun soittolistan jälkeen, kuten ukkosen jyrinä salaman jälkeen.',
          'Soittolista voi soittaa kaikki äänensä tai yhden satunnaisen.',
          'Syrinscape toistaa tunnelmia, musiikkia ja SFX-ääniä itsestään, kunnes ne pysäytetään, joten kerran soittaminen ei vaikuta niihin.',
          'Vain yksi Syrinscape-tunnelma ja yksi YouTube-video voi soida kerrallaan.',
        ],
        limits:
          'Pelissä voi olla enintään {playlists} soittolistaa ja kullakin niistä enintään {sounds} ääntä.',
      },
      triggers: {
        heading: 'Laukaisimet',
        body: 'Laukaisin soittaa soittolistan, kun jotain tapahtuu. Kun useampi kuin yksi pyytää taustamusiikkia, näistä ensimmäinen voittaa: oma valintasi, olennon vuoro, taistelu, alue, jakautuneen ryhmän sivu, pelaajien sivu. Kun se päättyy, seuraava ottaa taas vuoron.',
        points: [
          'Sivulaukaisimet käyttävät sivua, jota katsot lisätessäsi ne, eivät sitä, jolla pelaajat ovat.',
          'Kun haluat alueen, aseta sen päälle token, valitse se ja lisää sitten laukaisin. Token voi olla millä tasolla tahansa.',
          'Alue soi vain, kun pelaajat tai muista erotettu pelaaja ovat sen sivulla.',
          'Kun haluat tietyn oven, avaa tai sulje se ensin ja valitse sitten Viime ovi.',
          'Pelinjohtajan tason tokenit eivät soita mitään, ellet ota sitä käyttöön Asetuksista.',
          'Vahinko, parantuminen ja 0 HP seuraavat Asetuksissa valittua tokenin palkkia.',
          'Keskeytä laukaisimet pysäyttää ne kaikki. Itse soittamasi soittolistat toimivat silti.',
          'Kun olet valinnut Pysäytä kaikki, laukaisin on hiljaa, kunnes se käynnistyy seuraavan kerran. Takaisin laukaisimiin soittaa sen, mitä pelin tilanne juuri nyt vaatii.',
        ],
        lasting: 'Jatkuva',
        moment: 'Hetkellinen',
        kinds:
          'Jatkuva laukaisin soittaa taustamusiikkia niin kauan kuin sen ehto täyttyy. Hetkellinen reagoi yksittäiseen tapahtumaan.',
        options:
          'Jokaiselle laukaisimelle voi asettaa myös soittamisen mahdollisuuden, tauon ennen kuin se voi soida uudelleen ja yhden sivun, johon se rajataan. Pelissä voi olla enintään {triggers} laukaisinta, ja yhden sekunnin aikana käynnistyy enintään {effects} tehostetta.',
        when: {
          page: 'Soi niin kauan kuin pelaajat ovat sivulla',
          split: 'Soi niin kauan kuin sivulla on muista erilleen siirretty pelaaja',
          combat: 'Soi niin kauan kuin vuorolista on auki, millä tahansa sivulla tai vain yhdellä',
          turn: 'Soi niin kauan kuin on tietyn tokenin, tietyn nimisen olennon, pelaajien hahmojen tai kaikkien muiden vuoro',
          area: 'Soi niin kauan kuin token on alueella, jonka toinen token merkitsee',
          round: 'Vuorolista palaa ensimmäiseen olentoon tai kierroslaskuri kasvaa',
          death: 'Tokenin osumapisteet putoavat nollaan',
          revive: 'Tokenin osumapisteet nousevat nollasta',
          damage: 'Token menettää yhdellä kertaa vähintään valitsemasi määrän osumapisteitä',
          crit: 'Heitossa huomioitava d20 näyttää lukua 20',
          fumble: 'Heitossa huomioitava d20 näyttää lukua 1',
          text: 'Julkisessa viestissä tai heitossa on valitsemasi sanat',
          leave: 'Token poistuu alueelta',
          door: 'Mikä tahansa ovi tai tietty ovi avautuu tai sulkeutuu',
        },
      },
      board: {
        heading: 'Äänitaulu',
        body: 'SceneScore - Soundboard -monisteessa on painike jokaiselle soittolistalle. Jos haluat valita painikkeet itse, kirjoita !scenescore board ja tee ryhmiä soittolistoista ja yksittäisistä äänistä. Jos jokin soi jatkuvasti, sen painikkeen napsauttaminen pysäyttää sen.',
      },
      panel: {
        heading: 'Laajennuksen paneeli',
        points: [
          'Se näyttää, mikä soi, ja jokaisella äänellä on oma pysäytyspainike. Paneelissa ovat myös soittolistasi ja laukaisimesi.',
          'Audio-välilehdellä voit telakoida sen sivupalkin viereen tai siirtää sen painikkeen sivupalkin ylä- tai alareunaan tai kartan päälle.',
          'Syrinscapen soitin pysyy piilossa. Show Syrinscape’s player (näytä soitin) avaa sen, jotta näet sen omat ilmoitukset ja voit valita kaiuttimet tai kuulokkeet.',
          'YouTuben sääntöjen mukaan videoiden on pysyttävä näkyvissä, joten videolla on oma pieni ruutunsa. Voit siirtää sitä ja muuttaa sen kokoa.',
        ],
      },
      transfer: {
        heading: 'Soittolistojen käyttö toisessa pelissä',
        steps: [
          'Kirjoita tässä pelissä !scenescore export. Avaa syntyvä moniste ja kopioi sen teksti.',
          'Kirjoita toisessa pelissä !scenescore import. Liitä teksti syntyvään monisteeseen ja tallenna se.',
          'Napsauta chatin kortissa Tuo.',
        ],
        body: 'Tuonti vain lisää: se ei muuta eikä poista mitään. Sivut, hahmot ja Jukebox-kappaleet etsitään nimen perusteella. Tietyn tokenin, alueen tai oven laukaisimia ei viedä.',
      },
      trouble: {
        heading: 'Jos et kuule mitään',
        points: [
          'Kirjoita !scenescore status. Se näyttää, onko laajennus yhteydessä, sekä viimeisimmän ongelman.',
          'Tarkista, että olet napsauttanut Join audio ja ettei välilehteä ole mykistetty.',
          'Jos paneelin mukaan Syrinscape ei ole käynnistynyt, napsauta kerran sen soittimen sisällä.',
          'Jos laajennus ei ole yhteydessä, lataa peli uudelleen.',
          'Joitakin YouTube-videoita ei voi toistaa muilla sivustoilla, ja jotkin näyttävät ensin mainoksia.',
          'Näetkö mainoksia, vaikka sinulla on YouTube Premium? Selain saattaa estää kolmannen osapuolen evästeet, jolloin YouTube ei tiedä, että olet kirjautunut sisään. Kirjaudu palveluun YouTube samassa selaimessa ja salli sitten kolmannen osapuolen evästeet sivustolle app.roll20.net selaimen asetuksissa.',
        ],
      },
      privacy: {
        heading: 'Yksityisyys',
        body: 'Syrinscape-tokenisi pysyy selainlaajennuksessa, ja se lähetetään vain Syrinscapelle. Tämä Mod tallentaa tähän peliin soittolistat, laukaisimet ja pelaajalinkin, mutta ei koskaan tokenia.',
        youtube:
          'Kun ääni soi, Syrinscape tai YouTube voi nähdä kuuntelijan IP-osoitteen, kuten omilla sivustoillaankin. YouTube-videoita koskevat nämä ehdot:',
      },
      authors: {
        heading: 'Mod-tekijöille',
        body: 'Muut Modit voivat soittaa soittolistoja nimen tai ID:n perusteella. Jokainen kutsu palauttaa arvon false, jos soittolistaa ei ole. Poikkeus on stopAll, joka ei palauta mitään.',
        ready:
          'Ennen kuin Roll20 on latautunut, play ja stop palauttavat arvon false. Muut Modit voivat lähettää SceneScore-komentoja myös sendChat-kutsulla.',
      },
      commands: {
        heading: 'Komennot',
        body: 'Vain pelinjohtaja voi käyttää näitä.',
      },
      settings: {
        heading: 'Asetukset',
        body: 'Asetukset ”{language}” ja ”{ready}” voi muuttaa myös Modin sivulla API Scripts -näkymässä.',
      },
      languages: {
        heading: 'Kielet',
        body: 'Vaihda korttien ja monisteiden kieli napsauttamalla koodia.',
        panel: 'Selainlaajennuksen oma paneeli on englanninkielinen.',
      },
      credits: {
        heading: 'Tekijät',
        unofficial:
          'SceneScore on epävirallinen. Roll20, Syrinscape tai YouTube ei ole tehnyt sitä eikä tue sitä.',
      },
    },
  };

  const TRANSLATION$e = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Déclencheurs',
      trigger: 'Déclencheur',
      newTrigger: 'Nouveau déclencheur',
      settings: 'Paramètres de SceneScore',
      status: 'État de SceneScore',
      help: 'Commandes de SceneScore',
      link: 'Lien des joueurs',
      board: 'Boîte à sons',
      export: 'Export de SceneScore',
      import: 'Import dans SceneScore',
      volume: 'Volume',
    },
    welcome: {
      body: '**SceneScore {version}** est installé. Créez une playlist, puis ajoutez un déclencheur qui la lance. Les pistes du Jukebox fonctionnent tout de suite. Syrinscape et YouTube nécessitent l’extension de navigateur SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** est prêt.',
      hint: 'Pour voir une courte carte « prêt » à chaque démarrage du bac à sable API, activez « {setting} » dans les Paramètres.',
    },
    menu: {
      music: 'Musique : **{name}**',
      musicManual: 'Musique : **{name}** (votre choix)',
      noMusic: 'Pas de musique de fond.',
      effects: 'Effets : {names}',
      paused:
        'Les déclencheurs sont suspendus. Les playlists que vous lancez vous-même fonctionnent toujours.',
      noExtension:
        'L’extension n’est pas connectée : les sons Syrinscape ne peuvent pas être joués.',
    },
    playlists: {
      none: 'Il n’y a pas encore de playlist.',
      empty: 'Cette playlist n’a pas encore de sons.',
      background: '**Musique de fond**',
      effect: '**Effets**',
      kinds:
        'La musique de fond joue une seule playlist à la fois et s’arrête quand son déclencheur prend fin. Les effets se superposent à elle.',
      add: '**Ajouter un son**',
      whole: '**Toute la playlist**',
    },
    volumes: {
      body: 'Le volume de chaque source pour tout le monde. Celui du Jukebox ne concerne que les pistes lancées par SceneScore.',
    },
    sources: {
      mood: 'Ambiance Syrinscape',
      element: 'Élément Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Volume de Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musique',
      ambience: 'Ambiance',
      effects: 'Effets',
      voice: 'Voix',
    },
    names: {
      video: 'Vidéo YouTube',
      list: 'Playlist YouTube',
    },
    triggerKinds: {
      page: 'Joueurs sur une page',
      split: 'Groupe séparé sur une page',
      combat: 'Suivi des tours ouvert',
      turn: 'Tour d’une créature',
      area: 'Jeton dans une zone',
      round: 'Nouveau round',
      death: 'Tombe à 0 PV',
      revive: 'Se relève de 0 PV',
      damage: 'Subit des dégâts',
      crit: '20 naturel',
      fumble: '1 naturel',
      text: 'Texte du chat',
      leave: 'Jeton qui quitte une zone',
      door: 'Porte',
    },
    who: {
      any: 'n’importe qui',
      players: 'personnages des joueurs',
      others: 'tous les autres',
      anyRolls: 'n’importe qui',
      playersRolls: 'les joueurs',
      othersRolls: 'le MJ',
    },
    triggers: {
      none: 'Il n’y a pas encore de déclencheur.',
      needPlaylist: 'Créez d’abord une playlist : un déclencheur lance une playlist.',
      plays: 'Lance **{name}**',
      chooseKind: 'Qu’est-ce qui doit lancer le son ?',
      choosePlaylist: '**{kind}** : quelle playlist lancer ?',
      chooseWhat: '**{kind}** lance **{name}**. Choisissez :',
      pageHint: 'Il s’agit de la page que vous regardez en ce moment, pas de celle des joueurs.',
      splitHint:
        'Il s’agit de la page que vous regardez en ce moment. Le son est joué tant qu’un joueur séparé des autres s’y trouve.',
      areaHint:
        'Sélectionnez d’abord le jeton qui marque la zone. Il peut être sur n’importe quel calque.',
      doorHint:
        'Pour une porte précise, ouvrez-la ou fermez-la d’abord. Les Mods ne peuvent pas voir quelle porte est sélectionnée.',
      textHint:
        'Se lance quand un message public ou un jet dans le chat, de n’importe qui, contient ces mots, par exemple le nom d’un sort.',
      onPage: 'seulement sur {page}',
      damageDetail: '{amount} ou plus, {who}',
      textDetail: '« {text} »',
      opensAny: 'n’importe quelle porte s’ouvre',
      closesAny: 'n’importe quelle porte se ferme',
      eitherAny: 'n’importe quelle porte s’ouvre ou se ferme',
      opensOne: 'une porte précise s’ouvre',
      closesOne: 'une porte précise se ferme',
      eitherOne: 'une porte précise s’ouvre ou se ferme',
      deletedPage: 'une page supprimée',
      deletedToken: 'un personnage supprimé',
      oneToken: 'un jeton précis',
    },
    choices: {
      selected: 'Jeton sélectionné',
      byName: 'Par nom',
      players: 'Joueurs',
      others: 'Tous les autres',
      any: 'N’importe qui',
      anyPage: 'Toute page',
      thisPage: 'Cette page',
      text: 'Saisir les mots',
      doorOpens: 'Toute porte s’ouvre',
      doorCloses: 'Toute porte se ferme',
      lastOpens: 'Dernière porte s’ouvre',
      lastCloses: 'Dernière porte se ferme',
    },
    buttons: {
      menu: 'Menu',
      play: 'Lancer',
      stop: 'Arrêter',
      stopall: 'Tout arrêter',
      pause: 'Suspendre les déclencheurs',
      resume: 'Reprendre les déclencheurs',
      auto: 'Retour aux déclencheurs',
      playlists: 'Playlists',
      triggers: 'Déclencheurs',
      board: 'Boîte à sons',
      link: 'Lien des joueurs',
      status: 'État',
      settings: 'Paramètres',
      help: 'Aide',
      hideReady: 'Masquer au chargement',
      edit: 'Modifier',
      on: 'Activé',
      off: 'Désactivé',
      newBackground: 'Nouvelle musique',
      newEffect: 'Nouvel effet',
      percent: '{volume} %',
      volume: 'Volume {volume} %',
      loops: 'En boucle',
      once: 'Une fois',
      remove: 'Supprimer',
      delay: 'Délai {delay} s',
      addMood: 'Ambiance',
      addElement: 'Élément',
      addJukebox: 'Piste du Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Joue tous les sons',
      pickOne: 'Joue un son au hasard',
      toEffect: 'Changer en effet',
      toBackground: 'Changer en musique',
      addTrigger: 'Ajouter un déclencheur',
      macro: 'Créer une macro',
      rename: 'Renommer',
      delete: 'Supprimer',
      turnOn: 'Activer',
      turnOff: 'Désactiver',
      test: 'Tester',
      changePlaylist: 'Changer de playlist',
      chance: 'Chance {chance} %',
      cooldown: 'Attente {cooldown} s',
      thisPage: 'Cette page seulement',
      anyPage: 'Toute page',
      editBoard: 'Modifier la boîte',
      newGroup: 'Nouveau groupe',
      addPlaylist: 'Ajouter une playlist',
      addSounds: 'Ajouter des sons',
      allSounds: 'Tous',
      back: 'Retour',
      export: 'Exporter',
      import: 'Importer',
    },
    board: {
      subtitle: 'Seul le MJ peut voir ce document',
      open: 'Ouvrir le document Boîte à sons',
      background: 'Musique',
      effect: 'Effets',
      empty: 'Il n’y a encore rien à jouer. Créez d’abord une playlist.',
      none: 'Vous n’avez pas encore de groupe, donc le document affiche toutes les playlists. Créez un groupe pour choisir vous-même ses boutons.',
      noButtons: 'Ce groupe n’a pas encore de boutons.',
      chooseSounds: 'Ajouter des sons de **{name}** à **{group}** :',
    },
    transfer: {
      open: 'Ouvrir le document',
      exported:
        'Vos playlists, vos déclencheurs et les groupes de votre boîte à sons sont dans un document, prêts pour une autre partie.',
      tied: 'Déclencheurs laissés de côté, car liés à un jeton ou à une porte de cette partie : {count}.',
      exportBody:
        'Pour utiliser ceci dans une autre partie, copiez tout le texte ci-dessous. Dans l’autre partie, tapez !scenescore import, collez le texte dans le document créé, enregistrez-le, puis cliquez sur Importer.',
      importBody:
        'Remplacez ce texte par celui du document SceneScore - Export de votre autre partie. Enregistrez le document, puis cliquez sur Importer dans le chat.',
      paste:
        'Collez le texte du document SceneScore - Export de votre autre partie dans le document d’import et enregistrez-le. Cliquez ensuite sur Importer.',
      imported:
        'Playlists ajoutées : {playlists}. Déclencheurs : {triggers}. Groupes de la boîte à sons : {groups}.',
      same: 'Déjà présents, donc pas ajoutés de nouveau : {count}.',
      left: 'Laissés de côté, car cette partie n’a pas la page, le personnage ou la piste :',
    },
    ask: {
      channel: 'Canal',
      name: 'Nom',
      nameOptional: 'Nom (facultatif)',
      volume: 'Volume, de 0 à 100',
      syrinscapeId: 'Numéro d’ID Syrinscape',
      track: 'Piste du Jukebox',
      youtube: 'Lien d’une vidéo ou d’une playlist YouTube',
      playlist: 'Playlist',
      tokenName: 'Nom du jeton',
      damage: 'Dégâts minimums en une seule fois',
      text: 'Mots à repérer',
      chance: 'Chance de se lancer, de 1 à 100',
      cooldown: 'Secondes avant de pouvoir se relancer',
      bar: 'Quelle barre du jeton contient les points de vie ?',
      link: 'Lien des joueurs fourni par Syrinscape',
      delete: 'Supprimer {name} et ses déclencheurs ?',
      deleteGroup: 'Supprimer le groupe {name} ?',
      delay: 'Secondes à attendre avant de jouer',
      language: 'Langue',
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
      yes: 'Oui',
      no: 'Non',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Langue', desc: 'Langue des cartes et des documents.' },
      hpBar: {
        label: 'Barre de jeton des points de vie',
        desc: 'La barre que surveillent les déclencheurs de 0 PV, de soins et de dégâts : 1, 2 ou 3.',
      },
      cooldown: {
        label: 'Attente avant qu’un déclencheur puisse se relancer',
        desc: 'En secondes. Chaque déclencheur peut aussi avoir la sienne.',
      },
      hiddenTokens: {
        label: 'Prendre aussi en compte les jetons du calque MJ',
        desc: 'Désactivé par défaut, pour qu’un son ne trahisse pas une embuscade.',
      },
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: 'Une courte carte pour le MJ à chaque démarrage du bac à sable API.',
      },
    },
    status: {
      mod: 'Mod : **{version}**',
      connected: 'Extension : **connectée** ({version})',
      notConnected: 'Extension : **non connectée**',
      linkSet: 'Le lien des joueurs est défini.',
      linkNotSet:
        'Le lien des joueurs n’est pas défini : les joueurs ne peuvent donc pas entendre Syrinscape.',
      counts: 'Playlists : {playlists}. Déclencheurs activés : {triggers}.',
      problem: 'Dernier problème : {problem}',
    },
    link: {
      join: '**Audio de cette partie.** Avec l’extension SceneScore, cliquez sur son bouton Join audio (rejoindre l’audio). Sans elle, {open} et cliquez dedans une fois.',
      open: 'ouvrez le lecteur',
      removed:
        'Le lien des joueurs a été retiré de cette partie. Les joueurs qui l’ont déjà peuvent encore s’en servir.',
    },
    tube: {
      playing: 'En cours de lecture : {video}',
      stopped: 'La vidéo est arrêtée.',
      volume: 'Volume de la vidéo : {volume} %',
    },
    macro: {
      made: 'La macro **{name}** est dans votre collection.',
    },
    help: {
      menu: 'Ouvrir le menu.',
      play: 'Lancer ou arrêter une playlist, par son nom ou son ID.',
      auto: 'Rendre la musique aux déclencheurs.',
      stopall: 'Tout arrêter.',
      pause: 'Suspendre ou reprendre les déclencheurs.',
      volume:
        'Régler le volume de Syrinscape, du Jukebox ou de YouTube pour tout le monde, ou le monter ou le baisser. Sans rien après, la commande ouvre la carte Volume.',
      playlists: 'Afficher la liste des playlists.',
      new: 'Créer une playlist de musique de fond ou d’effets.',
      addSyrinscape: 'Ajouter une ambiance ou un élément Syrinscape à une playlist.',
      addJukebox: 'Ajouter une piste du Jukebox à une playlist.',
      addYoutube: 'Ajouter une vidéo ou une playlist YouTube à une playlist.',
      sound: 'Modifier un son d’une playlist. Le délai est en secondes.',
      triggers: 'Afficher la liste des déclencheurs, ou en ajouter un.',
      board: 'Choisir les boutons du document Boîte à sons.',
      press:
        'Lancer une playlist ou l’un de ses sons, ou l’arrêter. Pour les macros et la boîte à sons.',
      export:
        'Mettre les playlists, les déclencheurs et la boîte à sons dans un document, pour une autre partie.',
      import: 'Ajouter ce qu’une autre partie a exporté.',
      handouts: 'Réécrire les documents Aide et Boîte à sons.',
      link: 'Enregistrer le lien Syrinscape des joueurs et le leur envoyer, ou le retirer.',
      status: 'Indiquer si l’extension est connectée.',
      set: 'Ouvrir les paramètres, ou en modifier un.',
      help: 'Afficher cette liste de commandes.',
    },
    failures: {
      'http-401':
        'Syrinscape n’a pas accepté votre jeton d’accès. Vérifiez-le dans les options de l’extension.',
      'http-403': 'Syrinscape a refusé. Votre abonnement ne comprend peut-être pas ce son.',
      'http-404': 'Syrinscape n’a aucun son avec cet ID.',
      'no-token': 'Ajoutez d’abord votre jeton d’accès Syrinscape dans les options de l’extension.',
      timeout: 'Syrinscape n’a pas répondu à temps.',
      network: 'Impossible de joindre Syrinscape.',
      late: 'La demande est arrivée trop tard, le son n’a donc pas été joué.',
      other: 'Cela n’a pas fonctionné ({reason}).',
    },
    errors: {
      gmOnly: 'Seul le MJ peut utiliser les commandes de SceneScore.',
      unknownCommand: 'Commande SceneScore inconnue : {command}',
      noPlaylist: 'Aucune playlist ne s’appelle « {name} ».',
      emptyPlaylist: 'La playlist « {name} » n’a pas encore de sons.',
      noSound: 'Ce son n’est plus dans la playlist.',
      noTrigger: 'Ce déclencheur n’existe plus.',
      unknownTrigger: 'Ce type de déclencheur n’existe pas.',
      notConnected:
        'L’extension SceneScore n’est pas connectée, donc Syrinscape ne peut rien jouer. Installez-la, puis rechargez cette page.',
      newUsage: 'Pour créer une playlist, utilisez : new background ou new effect, puis un nom.',
      addUsage:
        'Pour ajouter un son, utilisez : add, l’ID de la playlist, puis mood, element, jukebox ou youtube.',
      nameUsed: 'Il y a déjà une playlist appelée « {name} ».',
      badValue: '« {value} » ne convient pas ici.',
      badSetting: 'Impossible de régler {key} sur « {value} ».',
      badSyrinscapeId: 'Ce n’est pas un ID Syrinscape. C’est un nombre, par exemple 1234.',
      badYoutube: 'Ce n’est pas le lien d’une vidéo ou d’une playlist YouTube.',
      badLink: 'Ce n’est pas un lien des joueurs Syrinscape. Il se termine par /player/.',
      noLink:
        'Aucun lien des joueurs n’est encore défini. Copiez-le depuis l’Online Player de Syrinscape.',
      noTrack:
        'Aucune piste du Jukebox ne s’appelle « {title} » dans cette partie. Les Mods ne voient que les pistes ajoutées à la partie.',
      soundUsed: 'Ce son est déjà dans cette playlist.',
      oneMood:
        'Syrinscape joue une seule ambiance à la fois : une playlist qui joue tous ses sons ne peut donc en contenir qu’une.',
      oneYoutube:
        'Un seul élément YouTube peut être joué à la fois : une playlist qui joue tous ses sons ne peut donc en contenir qu’un.',
      tooManyPlaylists: 'Une partie peut contenir {max} playlists au maximum.',
      tooManySounds: 'Une playlist peut contenir {max} sons au maximum.',
      tooManySoundsInAll:
        'Les playlists d’une partie peuvent contenir {max} sons au total au maximum.',
      tooManyTriggers: 'Une partie peut contenir {max} déclencheurs au maximum.',
      tooManyGroups: 'La boîte à sons peut contenir {max} groupes au maximum.',
      tooManyButtons: 'Un groupe de la boîte à sons peut contenir {max} boutons au maximum.',
      noGroup: 'Ce groupe de la boîte à sons n’existe plus.',
      needsPage:
        'Ce déclencheur a besoin d’une page. Affichez la page, puis choisissez Cette page.',
      needsText: 'Ce déclencheur a besoin de mots à repérer.',
      noDoor: 'Ouvrez ou fermez d’abord la porte, puis ajoutez le déclencheur.',
      selectToken:
        'Sélectionnez d’abord le jeton de la créature, puis cliquez de nouveau sur le bouton.',
      selectArea:
        'Sélectionnez d’abord le jeton qui marque la zone, puis cliquez de nouveau sur le bouton.',
      internal: 'Un problème est survenu dans SceneScore. La console API contient les détails.',
    },
    handout: {
      open: 'Ouvrir le document d’aide',
      subtitle: 'De la musique et des sons selon ce qui se passe dans votre partie',
      columns: {
        command: 'Commande',
        does: 'Effet',
        key: 'Clé',
        setting: 'Paramètre',
        code: 'Code',
        language: 'Langue',
        native: 'Nom d’origine',
        trigger: 'Déclencheur',
        when: 'Quand il se lance',
        kind: 'Type',
        default: 'Par défaut',
      },
      overview: {
        heading: 'Présentation',
        body: 'SceneScore joue de la musique et des effets sonores selon ce qui se passe dans votre partie, par exemple quand les joueurs arrivent sur une page, qu’un combat commence ou qu’une créature tombe à 0 PV. Vous rangez des sons dans des playlists, puis vous choisissez ce qui lance chacune d’elles.',
        needs:
          'Les pistes du Jukebox de Roll20 ne demandent que ce Mod. Syrinscape et YouTube demandent aussi l’extension de navigateur SceneScore for Roll20, et Syrinscape exige votre propre compte Syrinscape.',
      },
      start: {
        heading: 'Pour commencer',
        steps: [
          'Pour Syrinscape ou YouTube, installez l’extension SceneScore for Roll20, puis rouvrez cette partie.',
          'Cliquez sur le bouton SceneScore en haut de la barre latérale de Roll20 et acceptez l’avertissement.',
          'Pour Syrinscape, ouvrez les options de l’extension et enregistrez-y votre jeton d’accès Syrinscape. Ne mettez jamais ce jeton d’accès dans Roll20.',
          'Dans l’onglet Audio, cliquez sur Join audio (rejoindre l’audio) pour entendre le son vous-même.',
          'Créez une playlist, ajoutez-y des sons, puis ajoutez un déclencheur qui la lance. Utilisez le panneau de l’extension, ou ouvrez le menu dans le chat en tapant !scenescore.',
        ],
      },
      players: {
        heading: 'Ce qu’il faut aux joueurs',
        body: 'Les joueurs entendent les pistes du Jukebox comme d’habitude. Pour Syrinscape, envoyez-leur une fois le lien des joueurs : cliquez sur Send the link to players (envoyer le lien aux joueurs) dans l’onglet Audio du panneau, ou sur Lien des joueurs dans le menu.',
        points: [
          'Avec l’extension, les joueurs cliquent une fois sur Join audio (rejoindre l’audio) et entendent tout dans Roll20. Ils n’ont besoin ni de jeton d’accès ni de réglages.',
          'Sans l’extension, ils cliquent sur le lien dans le chat, qui ouvre le lecteur de Syrinscape dans un autre onglet. Les vidéos YouTube apparaissent sous forme de lien dans le chat.',
          'Chaque joueur peut régler son propre volume sans changer celui des autres.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Une playlist est un petit ensemble de sons. Elle peut mélanger des ambiances et des éléments Syrinscape, des pistes du Jukebox et YouTube.',
        points: [
          'La musique de fond joue une seule playlist à la fois et s’arrête quand son déclencheur prend fin. Les effets se superposent à elle.',
          'Chaque son a son propre volume et peut être joué en boucle ou une seule fois. La playlist entière a aussi un volume.',
          'Chaque son a un canal : Musique, Ambiance, Effets ou Voix. Dans l’extension SceneScore, chaque auditeur peut régler le volume de chaque canal pour lui seul.',
          '« Volume », dans le menu, règle séparément le volume de Syrinscape, du Jukebox et de YouTube pour tout le monde. Le volume du Jukebox ne concerne que les pistes lancées par SceneScore.',
          'Un délai fait commencer un son quelques secondes après le reste de sa playlist, comme le tonnerre après l’éclair.',
          'Une playlist peut jouer tous ses sons, ou un seul au hasard.',
          'Syrinscape répète de lui-même les ambiances, la musique et les SFX jusqu’à ce qu’on les arrête : « Une fois » est donc sans effet sur eux.',
          'Une seule ambiance Syrinscape et une seule vidéo YouTube peuvent être jouées à la fois.',
        ],
        limits: 'Une partie peut contenir jusqu’à {playlists} playlists de {sounds} sons chacune.',
      },
      triggers: {
        heading: 'Déclencheurs',
        body: 'Un déclencheur lance une playlist quand quelque chose se produit. Si plusieurs demandent une musique de fond, le premier de cette liste l’emporte : votre propre choix, le tour d’une créature, le combat, une zone, la page d’un groupe séparé, la page des joueurs. Quand il prend fin, le suivant reprend la main.',
        points: [
          'Les déclencheurs de page utilisent la page que vous regardez en les ajoutant, pas celle des joueurs.',
          'Pour une zone, posez un jeton dessus, sélectionnez ce jeton, puis ajoutez le déclencheur. Le jeton peut être sur n’importe quel calque.',
          'Une zone ne joue que lorsque les joueurs, ou un joueur séparé des autres, sont sur sa page.',
          'Pour une porte précise, ouvrez-la ou fermez-la d’abord, puis choisissez « Dernière porte ».',
          'Les jetons du calque MJ ne lancent rien, sauf si vous l’activez dans les Paramètres.',
          'Les dégâts, les soins et les 0 PV suivent la barre de jeton choisie dans les Paramètres.',
          '« Suspendre les déclencheurs » les arrête tous. Les playlists que vous lancez vous-même fonctionnent toujours.',
          'Après « Tout arrêter », un déclencheur reste muet jusqu’à sa prochaine activation. « Retour aux déclencheurs » joue ce que la partie demande en ce moment.',
        ],
        lasting: 'Continu',
        moment: 'Ponctuel',
        kinds:
          'Un déclencheur continu joue une musique de fond tant que la situation dure. Un déclencheur ponctuel réagit à un événement qui ne se produit qu’une fois.',
        options:
          'Chaque déclencheur peut aussi avoir une chance de se lancer, une attente avant de pouvoir se relancer et une seule page où il fonctionne. Une partie peut contenir jusqu’à {triggers} déclencheurs, et {effects} effets au maximum peuvent commencer en une seconde.',
        when: {
          page: 'Joue tant que les joueurs sont sur la page',
          split: 'Joue tant qu’un joueur séparé des autres est sur la page',
          combat:
            'Joue tant que le suivi des tours est ouvert, sur n’importe quelle page ou sur une seule',
          turn: 'Joue pendant le tour d’un jeton, d’un nom, des personnages des joueurs ou de tous les autres',
          area: 'Joue tant qu’un jeton se trouve dans la zone marquée par un autre jeton',
          round:
            'Le suivi des tours revient à la première créature, ou un compteur de rounds augmente',
          death: 'Les points de vie d’un jeton tombent à 0',
          revive: 'Les points de vie d’un jeton remontent de 0',
          damage: 'Un jeton perd en une seule fois au moins le nombre de points de vie choisi',
          crit: 'Un d20 pris en compte dans le jet donne 20',
          fumble: 'Un d20 pris en compte dans le jet donne 1',
          text: 'Un message public ou un jet contient les mots choisis',
          leave: 'Un jeton quitte la zone',
          door: 'N’importe quelle porte, ou une porte précise, s’ouvre ou se ferme',
        },
      },
      board: {
        heading: 'Boîte à sons',
        body: 'Le document SceneScore - Soundboard a un bouton pour chaque playlist. Pour choisir les boutons vous-même, tapez !scenescore board et créez des groupes de playlists et de sons isolés. Si un son joue en continu, cliquer de nouveau sur son bouton l’arrête.',
      },
      panel: {
        heading: 'Le panneau de l’extension',
        points: [
          'Il montre ce qui est en cours de lecture, avec un bouton d’arrêt pour chaque son, et contient vos playlists et vos déclencheurs.',
          'Dans l’onglet Audio, vous pouvez l’ancrer à côté de la barre latérale, ou placer son bouton en haut ou en bas de cette barre ou sur la carte de jeu.',
          'Le lecteur de Syrinscape reste caché. Show Syrinscape’s player (afficher le lecteur) l’ouvre, pour voir ses propres messages et choisir entre haut-parleurs et casque.',
          'Les règles de YouTube imposent que ses vidéos restent visibles : une vidéo a donc sa propre petite fenêtre, que vous pouvez déplacer et redimensionner.',
        ],
      },
      transfer: {
        heading: 'Utiliser vos playlists dans une autre partie',
        steps: [
          'Dans cette partie, tapez !scenescore export. Ouvrez le document créé et copiez son texte.',
          'Dans l’autre partie, tapez !scenescore import. Collez le texte dans le document créé et enregistrez-le.',
          'Cliquez sur Importer sur la carte dans le chat.',
        ],
        body: 'L’import ne fait qu’ajouter : il ne modifie et ne supprime rien. Les pages, les personnages et les pistes du Jukebox sont retrouvés par leur nom. Les déclencheurs liés à un jeton, une zone ou une porte précise ne sont pas exportés.',
      },
      trouble: {
        heading: 'Si vous n’entendez rien',
        points: [
          'Tapez !scenescore status. Vous verrez si l’extension est connectée et quel a été le dernier problème.',
          'Vérifiez que vous avez cliqué sur Join audio (rejoindre l’audio) et que le son de l’onglet n’est pas coupé.',
          'Si le panneau indique que Syrinscape n’a pas démarré, cliquez une fois dans son lecteur.',
          'Si l’extension n’est pas connectée, rechargez la partie.',
          'Certaines vidéos YouTube ne peuvent pas être lues sur d’autres sites, et certaines affichent d’abord des publicités.',
          'Vous voyez encore des publicités avec YouTube Premium ? Le navigateur bloque peut-être les cookies tiers, et YouTube ne peut alors pas savoir que vous êtes connecté. Connectez-vous à YouTube dans le même navigateur, puis autorisez les cookies tiers pour app.roll20.net dans les paramètres du navigateur.',
        ],
      },
      privacy: {
        heading: 'Confidentialité',
        body: 'Votre jeton d’accès Syrinscape reste dans l’extension de navigateur et n’est envoyé qu’à Syrinscape. Ce Mod enregistre dans cette partie les playlists, les déclencheurs et le lien des joueurs, mais jamais le jeton d’accès.',
        youtube:
          'Quand un son est joué, Syrinscape ou YouTube peut voir l’adresse IP de l’auditeur, comme sur leurs propres sites. Les vidéos YouTube sont soumises à ces conditions :',
      },
      authors: {
        heading: 'Pour les auteurs de Mods',
        body: 'Les autres Mods peuvent lancer des playlists par nom ou par ID. Chaque appel renvoie false si la playlist n’existe pas, sauf stopAll, qui ne renvoie rien.',
        ready:
          'Tant que Roll20 n’a pas fini de charger, play et stop renvoient false. Les autres Mods peuvent aussi envoyer les commandes de SceneScore avec sendChat.',
      },
      commands: {
        heading: 'Commandes',
        body: 'Seul le MJ peut utiliser ces commandes.',
      },
      settings: {
        heading: 'Paramètres',
        body: '« {language} » et « {ready} » peuvent aussi se régler sur la page du Mod, dans l’écran API Scripts.',
      },
      languages: {
        heading: 'Langues',
        body: 'Cliquez sur un code pour changer la langue des cartes et des documents.',
        panel: 'Le panneau de l’extension de navigateur est uniquement en anglais.',
      },
      credits: {
        heading: 'Crédits',
        unofficial:
          'SceneScore n’est pas officiel. Il n’est ni créé ni pris en charge par Roll20, Syrinscape ou YouTube.',
      },
    },
  };

  const TRANSLATION$d = {
    titles: {
      menu: 'SceneScore',
      playlists: 'רשימות השמעה',
      triggers: 'טריגרים',
      trigger: 'טריגר',
      newTrigger: 'טריגר חדש',
      settings: 'הגדרות SceneScore',
      status: 'מצב SceneScore',
      help: 'פקודות SceneScore',
      link: 'קישור לשחקנים',
      board: 'לוח צלילים',
      export: 'ייצוא SceneScore',
      import: 'ייבוא SceneScore',
      volume: 'עוצמה',
    },
    welcome: {
      body: '**SceneScore {version}** הותקן. צרו רשימת השמעה, ואז הוסיפו טריגר שמנגן אותה. רצועות Jukebox מתנגנות מיד. בשביל Syrinscape ו-YouTube צריך את תוסף הדפדפן SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** מוכן.',
      hint: 'כדי לראות כרטיס מוכנות קצר בכל הפעלה של ה-API sandbox, הפעילו את "{setting}" בהגדרות.',
    },
    menu: {
      music: 'מוזיקה: **{name}**',
      musicManual: 'מוזיקה: **{name}** (בחירה שלכם)',
      noMusic: 'אין מוזיקת רקע.',
      effects: 'אפקטים: {names}',
      paused: 'הטריגרים מושהים. רשימות השמעה שתפעילו בעצמכם עדיין יעבדו.',
      noExtension: 'התוסף לא מחובר, ולכן אי אפשר לנגן צלילים של Syrinscape.',
    },
    playlists: {
      none: 'אין עדיין רשימות השמעה.',
      empty: 'אין עדיין צלילים ברשימת ההשמעה הזו.',
      background: '**מוזיקת רקע**',
      effect: '**אפקטים**',
      kinds:
        'מוזיקת רקע מנגנת רשימת השמעה אחת בכל פעם ונעצרת כשהטריגר שלה מסתיים. אפקטים מתנגנים מעליה.',
      add: '**הוספת צליל**',
      whole: '**כל רשימת ההשמעה**',
    },
    volumes: {
      body: 'העוצמה של כל מקור לכולם. העוצמה של Jukebox חלה רק על רצועות ש-SceneScore מנגן.',
    },
    sources: {
      mood: 'אווירה של Syrinscape',
      element: 'אלמנט של Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'עוצמת Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'מוזיקה',
      ambience: 'אווירה',
      effects: 'אפקטים',
      voice: 'קול',
    },
    names: {
      video: 'סרטון YouTube',
      list: 'רשימת השמעה של YouTube',
    },
    triggerKinds: {
      page: 'השחקנים בעמוד',
      split: 'חבורה מפוצלת בעמוד',
      combat: 'מעקב התורות פתוח',
      turn: 'התור של יצור',
      area: 'אסימון באזור',
      round: 'סיבוב חדש',
      death: 'ירידה ל-0 נק״פ',
      revive: 'ריפוי מ-0 נק״פ',
      damage: 'ספיגת נזק',
      crit: '20 טבעי',
      fumble: '1 טבעי',
      text: 'טקסט בצ׳אט',
      leave: 'אסימון יוצא מאזור',
      door: 'דלת',
    },
    who: {
      any: 'כולם',
      players: 'דמויות השחקנים',
      others: 'כל השאר',
      anyRolls: 'כולם',
      playersRolls: 'השחקנים',
      othersRolls: 'המנחה',
    },
    triggers: {
      none: 'אין עדיין טריגרים.',
      needPlaylist: 'קודם צרו רשימת השמעה: טריגר מנגן רשימת השמעה.',
      plays: 'מנגן את **{name}**',
      chooseKind: 'מה יפעיל את הצליל?',
      choosePlaylist: '**{kind}**: איזו רשימת השמעה לנגן?',
      chooseWhat: '**{kind}** מנגן את **{name}**. בחרו אפשרות:',
      pageHint: 'הכוונה לעמוד שאתם צופים בו עכשיו, לא לזה שהשחקנים נמצאים בו.',
      splitHint:
        'הכוונה לעמוד שאתם צופים בו עכשיו. הרשימה מתנגנת כל עוד נמצא בו שחקן שהופרד מהאחרים.',
      areaHint: 'קודם בחרו את האסימון שמסמן את האזור. הוא יכול להיות בכל שכבה.',
      doorHint: 'כדי לבחור דלת אחת, קודם פתחו או סגרו אותה. Mods לא יכולים לראות איזו דלת בחרתם.',
      textHint:
        'מתנגן כשהודעה ציבורית או הטלה של מישהו בצ׳אט מכילה את המילים האלה, למשל שם של לחש.',
      onPage: 'רק בעמוד {page}',
      damageDetail: '{amount} או יותר, {who}',
      textDetail: '"{text}"',
      opensAny: 'דלת כלשהי נפתחת',
      closesAny: 'דלת כלשהי נסגרת',
      eitherAny: 'דלת כלשהי נפתחת או נסגרת',
      opensOne: 'דלת מסוימת נפתחת',
      closesOne: 'דלת מסוימת נסגרת',
      eitherOne: 'דלת מסוימת נפתחת או נסגרת',
      deletedPage: 'עמוד שנמחק',
      deletedToken: 'דמות שנמחקה',
      oneToken: 'אסימון אחד',
    },
    choices: {
      selected: 'האסימון הנבחר',
      byName: 'לפי שם',
      players: 'השחקנים',
      others: 'כל השאר',
      any: 'כולם',
      anyPage: 'כל עמוד',
      thisPage: 'העמוד הזה',
      text: 'הקלדת המילים',
      doorOpens: 'כל דלת נפתחת',
      doorCloses: 'כל דלת נסגרת',
      lastOpens: 'הדלת האחרונה נפתחת',
      lastCloses: 'הדלת האחרונה נסגרת',
    },
    buttons: {
      menu: 'תפריט',
      play: 'נגן',
      stop: 'עצור',
      stopall: 'עצור הכול',
      pause: 'השהה טריגרים',
      resume: 'המשך טריגרים',
      auto: 'חזרה לטריגרים',
      playlists: 'רשימות השמעה',
      triggers: 'טריגרים',
      board: 'לוח צלילים',
      link: 'קישור לשחקנים',
      status: 'מצב',
      settings: 'הגדרות',
      help: 'עזרה',
      hideReady: 'הסתר בטעינה',
      edit: 'עריכה',
      on: 'פעיל',
      off: 'כבוי',
      newBackground: 'מוזיקה חדשה',
      newEffect: 'אפקט חדש',
      percent: '{volume}%',
      volume: 'עוצמה {volume}%',
      loops: 'בלולאה',
      once: 'פעם אחת',
      remove: 'מחיקה',
      delay: 'השהיה {delay} שנ׳',
      addMood: 'אווירה',
      addElement: 'אלמנט',
      addJukebox: 'רצועת Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'מנגן הכול',
      pickOne: 'מנגן אחד אקראי',
      toEffect: 'הפוך לאפקט',
      toBackground: 'הפוך למוזיקה',
      addTrigger: 'הוסף טריגר',
      macro: 'צור מאקרו',
      rename: 'שינוי שם',
      delete: 'מחיקה',
      turnOn: 'הפעל',
      turnOff: 'כבה',
      test: 'בדיקה',
      changePlaylist: 'החלף רשימה',
      chance: 'סיכוי {chance}%',
      cooldown: 'המתנה {cooldown} שנ׳',
      thisPage: 'רק העמוד הזה',
      anyPage: 'כל עמוד',
      editBoard: 'שינוי הלוח',
      newGroup: 'קבוצה חדשה',
      addPlaylist: 'הוסף רשימה',
      addSounds: 'הוסף צלילים',
      allSounds: 'כולם',
      back: 'חזרה',
      export: 'ייצוא',
      import: 'ייבוא',
    },
    board: {
      subtitle: 'רק המנחה יכול לראות את דף המידע הזה',
      open: 'פתיחת דף המידע של לוח הצלילים',
      background: 'מוזיקה',
      effect: 'אפקטים',
      empty: 'אין עדיין מה לנגן. קודם צרו רשימת השמעה.',
      none: 'אין לכם עדיין קבוצות, ולכן דף המידע מציג את כל רשימות ההשמעה. צרו קבוצה כדי לבחור את הכפתורים בעצמכם.',
      noButtons: 'אין עדיין כפתורים בקבוצה הזו.',
      chooseSounds: 'הוספת צלילים מתוך **{name}** אל **{group}**:',
    },
    transfer: {
      open: 'פתיחת דף המידע',
      exported:
        'רשימות ההשמעה, הטריגרים וקבוצות לוח הצלילים שלכם נמצאים בדף מידע, מוכנים למשחק אחר.',
      tied: 'טריגרים שלא נכללו, כי הם שייכים לאסימון או לדלת מסוימים במשחק הזה: {count}.',
      exportBody:
        'כדי להשתמש בזה במשחק אחר, העתיקו את כל הטקסט שלמטה. במשחק האחר הקלידו !scenescore import, הדביקו את הטקסט בדף המידע שייווצר, שמרו אותו ולחצו על ייבוא.',
      importBody:
        'החליפו את הטקסט הזה בטקסט של דף המידע SceneScore - Export מהמשחק האחר שלכם. שמרו את דף המידע ולחצו על ייבוא בצ׳אט.',
      paste:
        'הדביקו את הטקסט של דף המידע SceneScore - Export מהמשחק האחר שלכם בדף המידע לייבוא ושמרו אותו. אחר כך לחצו על ייבוא.',
      imported:
        'נוספו רשימות השמעה: {playlists}. טריגרים: {triggers}. קבוצות בלוח הצלילים: {groups}.',
      same: 'כבר קיימים כאן, ולכן לא נוספו שוב: {count}.',
      left: 'לא נכללו, כי העמוד, הדמות או הרצועה לא קיימים במשחק הזה:',
    },
    ask: {
      channel: 'ערוץ',
      name: 'שם',
      nameOptional: 'שם (לא חובה)',
      volume: 'עוצמה, 0 עד 100',
      syrinscapeId: 'מספר מזהה ב-Syrinscape',
      track: 'רצועת Jukebox',
      youtube: 'קישור לסרטון או לרשימת השמעה ב-YouTube',
      playlist: 'רשימת השמעה',
      tokenName: 'שם האסימון',
      damage: 'הנזק המזערי במכה אחת',
      text: 'המילים שיפעילו את הטריגר',
      chance: 'הסיכוי להתנגן, 1 עד 100',
      cooldown: 'כמה שניות עד שאפשר לנגן שוב',
      bar: 'באיזה פס של האסימון נמצאות נקודות הפגיעה?',
      link: 'הקישור לשחקנים מ-Syrinscape',
      delete: 'למחוק את {name} ואת הטריגרים שלה?',
      deleteGroup: 'למחוק את הקבוצה {name}?',
      delay: 'כמה שניות להמתין לפני הניגון',
      language: 'שפה',
    },
    values: {
      on: 'פעיל',
      off: 'כבוי',
      yes: 'כן',
      no: 'לא',
      seconds: '{value} שנ׳',
    },
    settings: {
      language: { label: 'שפה', desc: 'השפה של הכרטיסים ושל דפי המידע.' },
      hpBar: {
        label: 'פס האסימון עם נקודות הפגיעה',
        desc: 'הפס שאחריו עוקבים הטריגרים של 0 נק״פ, ריפוי ונזק: 1, 2 או 3.',
      },
      cooldown: {
        label: 'המתנה לפני שטריגר יכול לנגן שוב',
        desc: 'בשניות. אפשר גם לקבוע זמן נפרד לכל טריגר.',
      },
      hiddenTokens: {
        label: 'גם אסימונים בשכבת המנחה נחשבים',
        desc: 'כבוי כברירת מחדל, כדי שצליל לא יסגיר מארב.',
      },
      showReadyMessage: {
        label: 'הצג את הודעת המוכנות בטעינה',
        desc: 'כרטיס קצר למנחה בכל הפעלה של ה-API sandbox.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'תוסף: **מחובר** ({version})',
      notConnected: 'תוסף: **לא מחובר**',
      linkSet: 'הקישור לשחקנים מוגדר.',
      linkNotSet: 'הקישור לשחקנים לא מוגדר, ולכן השחקנים לא יכולים לשמוע את Syrinscape.',
      counts: 'רשימות השמעה: {playlists}. טריגרים פעילים: {triggers}.',
      problem: 'הבעיה האחרונה: {problem}',
    },
    link: {
      join: '**הסאונד של המשחק הזה.** עם התוסף SceneScore, לחצו על הכפתור Join audio (הצטרפות לסאונד) שלו. בלעדיו, {open} ולחצו בתוכו פעם אחת.',
      open: 'פתחו את הנגן',
      removed: 'הקישור לשחקנים הוסר מהמשחק הזה. שחקנים שכבר קיבלו אותו עדיין יכולים להשתמש בו.',
    },
    tube: {
      playing: 'מתנגן עכשיו: {video}',
      stopped: 'הסרטון נעצר.',
      volume: 'עוצמת הסרטון: {volume}%',
    },
    macro: {
      made: 'המאקרו **{name}** נמצא באוסף שלכם.',
    },
    help: {
      menu: 'פתיחת התפריט.',
      play: 'ניגון או עצירה של רשימת השמעה, לפי השם או המזהה שלה.',
      auto: 'החזרת השליטה במוזיקה לטריגרים.',
      stopall: 'עצירת הכול.',
      pause: 'השהיית הטריגרים או המשך שלהם.',
      volume:
        'קביעת העוצמה של Syrinscape, של Jukebox או של YouTube לכולם, או שינוי שלה בכמות מסוימת. הפקודה לבדה פותחת את הכרטיס "עוצמה".',
      playlists: 'הצגת רשימות ההשמעה.',
      new: 'יצירת רשימת השמעה של מוזיקת רקע או אפקטים.',
      addSyrinscape: 'הוספת אווירה או אלמנט של Syrinscape לרשימת השמעה.',
      addJukebox: 'הוספת רצועת Jukebox לרשימת השמעה.',
      addYoutube: 'הוספת סרטון או רשימה מ-YouTube לרשימת השמעה.',
      sound: 'שינוי צליל אחד ברשימת השמעה. ההשהיה היא בשניות.',
      triggers: 'הצגת הטריגרים, או הוספת טריגר.',
      board: 'בחירת הכפתורים בדף המידע של לוח הצלילים.',
      press: 'ניגון או עצירה של רשימת השמעה או של צליל מתוכה. למאקרו וללוח הצלילים.',
      export: 'שמירת רשימות ההשמעה, הטריגרים ולוח הצלילים בדף מידע, למשחק אחר.',
      import: 'הוספת מה שיוצא ממשחק אחר.',
      handouts: 'כתיבה מחדש של דפי המידע של העזרה ושל לוח הצלילים.',
      link: 'שמירת הקישור לשחקנים של Syrinscape ושליחתו אליהם, או הסרתו.',
      status: 'הצגה אם התוסף מחובר.',
      set: 'פתיחת ההגדרות, או שינוי של אחת מהן.',
      help: 'הצגת רשימת הפקודות הזו.',
    },
    failures: {
      'http-401': 'Syrinscape לא קיבל את אסימון האימות שלכם. בדקו אותו באפשרויות של התוסף.',
      'http-403': 'Syrinscape סירב. ייתכן שהמינוי שלכם לא כולל את הצליל הזה.',
      'http-404': 'אין ב-Syrinscape צליל עם המזהה הזה.',
      'no-token': 'קודם הוסיפו את אסימון האימות של Syrinscape באפשרויות של התוסף.',
      timeout: 'Syrinscape לא ענה בזמן.',
      network: 'לא ניתן להתחבר אל Syrinscape.',
      late: 'הבקשה הגיעה מאוחר מדי, ולכן הצליל לא נוגן.',
      other: 'זה לא הצליח ({reason}).',
    },
    errors: {
      gmOnly: 'רק המנחה יכול להשתמש בפקודות SceneScore.',
      unknownCommand: 'פקודת SceneScore לא מוכרת: {command}',
      noPlaylist: 'אין רשימת השמעה בשם "{name}".',
      emptyPlaylist: 'אין עדיין צלילים ברשימת ההשמעה "{name}".',
      noSound: 'הצליל הזה כבר לא נמצא ברשימת ההשמעה.',
      noTrigger: 'הטריגר הזה כבר לא קיים.',
      unknownTrigger: 'אין סוג טריגר כזה.',
      notConnected:
        'התוסף SceneScore לא מחובר, ולכן אי אפשר לנגן את Syrinscape. התקינו אותו וטענו מחדש את הדף.',
      newUsage: 'כדי ליצור רשימת השמעה, השתמשו ב: new background או new effect, ואחריו שם.',
      addUsage:
        'כדי להוסיף צליל, השתמשו ב: add, אחריו המזהה של רשימת ההשמעה, ואז mood, element, jukebox או youtube.',
      nameUsed: 'כבר יש רשימת השמעה בשם "{name}".',
      badValue: 'אי אפשר להשתמש שם ב-"{value}".',
      badSetting: 'לא ניתן להגדיר את {key} לערך "{value}".',
      badSyrinscapeId: 'זה לא מזהה של Syrinscape. מזהה הוא מספר, למשל 1234.',
      badYoutube: 'זה לא קישור לסרטון או לרשימת השמעה ב-YouTube.',
      badLink: 'זה לא קישור לשחקנים של Syrinscape. הקישור מסתיים ב-/player/.',
      noLink: 'עדיין לא הוגדר קישור לשחקנים. העתיקו אותו מה-Online Player של Syrinscape.',
      noTrack:
        'אין במשחק הזה רצועת Jukebox בשם "{title}". Mods יכולים לראות רק רצועות שנוספו למשחק.',
      soundUsed: 'הצליל הזה כבר נמצא ברשימת ההשמעה הזו.',
      oneMood:
        'Syrinscape מנגן אווירה אחת בכל פעם, ולכן רשימת השמעה שמנגנת הכול יכולה להכיל רק אחת.',
      oneYoutube:
        'רק פריט YouTube אחד יכול להתנגן בכל פעם, ולכן רשימת השמעה שמנגנת הכול יכולה להכיל רק אחד.',
      tooManyPlaylists: 'משחק יכול להכיל לכל היותר {max} רשימות השמעה.',
      tooManySounds: 'רשימת השמעה יכולה להכיל לכל היותר {max} צלילים.',
      tooManySoundsInAll: 'כל רשימות ההשמעה במשחק יכולות להכיל יחד לכל היותר {max} צלילים.',
      tooManyTriggers: 'משחק יכול להכיל לכל היותר {max} טריגרים.',
      tooManyGroups: 'לוח הצלילים יכול להכיל לכל היותר {max} קבוצות.',
      tooManyButtons: 'קבוצה בלוח הצלילים יכולה להכיל לכל היותר {max} כפתורים.',
      noGroup: 'הקבוצה הזו כבר לא קיימת בלוח הצלילים.',
      needsPage: 'הטריגר הזה צריך עמוד. עברו לעמוד הרצוי ובחרו העמוד הזה.',
      needsText: 'הטריגר הזה צריך מילים שיפעילו אותו.',
      noDoor: 'קודם פתחו או סגרו את הדלת, ואז הוסיפו את הטריגר.',
      selectToken: 'קודם בחרו את האסימון של היצור, ואז לחצו שוב על הכפתור.',
      selectArea: 'קודם בחרו את האסימון שמסמן את האזור, ואז לחצו שוב על הכפתור.',
      internal: 'משהו השתבש ב-SceneScore. הפרטים נמצאים במסוף ה-API.',
    },
    handout: {
      open: 'פתיחת דף העזרה',
      subtitle: 'מוזיקה וצלילים לפי מה שקורה במשחק שלכם',
      columns: {
        command: 'פקודה',
        does: 'מה היא עושה',
        key: 'מפתח',
        setting: 'הגדרה',
        code: 'קוד',
        language: 'שפה',
        native: 'שם מקורי',
        trigger: 'טריגר',
        when: 'מתי הוא מתנגן',
        kind: 'סוג',
        default: 'ברירת מחדל',
      },
      overview: {
        heading: 'סקירה',
        body: 'SceneScore מנגן מוזיקה ואפקטים קוליים לפי מה שקורה במשחק שלכם, למשל כשהשחקנים עוברים לעמוד, כשמתחיל קרב או כשיצור יורד ל-0 נק״פ. אתם מכניסים צלילים לרשימות השמעה, ואז בוחרים מה יפעיל כל רשימה.',
        needs:
          'לרצועות Jukebox של Roll20 מספיק ה-Mod הזה. בשביל Syrinscape ו-YouTube צריך גם את תוסף הדפדפן SceneScore for Roll20, ובשביל Syrinscape צריך גם חשבון Syrinscape משלכם.',
      },
      start: {
        heading: 'צעדים ראשונים',
        steps: [
          'בשביל Syrinscape או YouTube, התקינו את התוסף SceneScore for Roll20 ופתחו שוב את המשחק הזה.',
          'לחצו על הכפתור SceneScore בראש סרגל הצד של Roll20 ואשרו את ההודעה.',
          'בשביל Syrinscape, פתחו את האפשרויות של התוסף ושמרו שם את אסימון האימות של Syrinscape. לעולם אל תכניסו אותו ל-Roll20.',
          'בלשונית Audio (סאונד), לחצו על Join audio (הצטרפות לסאונד) כדי לשמוע בעצמכם.',
          'צרו רשימת השמעה, הוסיפו לה צלילים, ואז הוסיפו טריגר שמנגן אותה. השתמשו בלוח של התוסף, או הקלידו !scenescore כדי לפתוח את התפריט בצ׳אט.',
        ],
      },
      players: {
        heading: 'מה השחקנים צריכים',
        body: 'השחקנים שומעים רצועות Jukebox כרגיל. בשביל Syrinscape, שלחו להם פעם אחת את הקישור לשחקנים: לחצו על Send the link to players (שליחת הקישור לשחקנים) בלשונית Audio של הלוח, או על קישור לשחקנים בתפריט.',
        points: [
          'עם התוסף, השחקנים לוחצים פעם אחת על Join audio ושומעים הכול בתוך Roll20. הם לא צריכים אסימון אימות ולא הגדרות.',
          'בלי התוסף, הם לוחצים על הקישור בצ׳אט, והנגן של Syrinscape נפתח בלשונית אחרת. סרטוני YouTube מופיעים כקישור בצ׳אט.',
          'כל שחקן יכול לקבוע את העוצמה שלו בלי לשנות אותה לאחרים.',
        ],
      },
      playlists: {
        heading: 'רשימות השמעה',
        body: 'רשימת השמעה היא אוסף קטן של צלילים. אפשר לשלב בה אווירות ואלמנטים של Syrinscape, רצועות Jukebox ו-YouTube.',
        points: [
          'מוזיקת רקע מנגנת רשימת השמעה אחת בכל פעם ונעצרת כשהטריגר שלה מסתיים. אפקטים מתנגנים מעליה.',
          'לכל צליל יש עוצמה משלו, והוא יכול להתנגן בלולאה או פעם אחת. גם לרשימת ההשמעה כולה יש עוצמה.',
          'לכל צליל יש ערוץ: מוזיקה, אווירה, אפקטים או קול. בתוסף SceneScore, כל מאזין יכול לקבוע את העוצמה של כל ערוץ לעצמו בלבד.',
          'הכפתור "עוצמה" בתפריט קובע בנפרד את העוצמה של Syrinscape, של Jukebox ושל YouTube לכולם. העוצמה של Jukebox חלה רק על רצועות ש-SceneScore מנגן.',
          'השהיה גורמת לצליל להתחיל כמה שניות אחרי שאר הרשימה, למשל רעם אחרי ברק.',
          'רשימת השמעה יכולה לנגן את כל הצלילים שלה, או אחד אקראי.',
          'Syrinscape חוזר מעצמו על אווירות, מוזיקה ו-SFX עד שעוצרים אותם, ולכן פעם אחת לא משפיע עליהם.',
          'רק אווירה אחת של Syrinscape וסרטון YouTube אחד יכולים להתנגן בכל פעם.',
        ],
        limits: 'משחק יכול להכיל עד {playlists} רשימות השמעה, ובכל אחת עד {sounds} צלילים.',
      },
      triggers: {
        heading: 'טריגרים',
        body: 'טריגר מנגן רשימת השמעה כשמשהו קורה. כשיותר מטריגר אחד מבקש מוזיקת רקע, הראשון ברשימה הזו קובע: הבחירה שלכם, התור של יצור, קרב, אזור, העמוד של חבורה מפוצלת, העמוד של השחקנים. כשהוא מסתיים, הבא בתור נכנס שוב לפעולה.',
        points: [
          'טריגרים של עמוד משתמשים בעמוד שאתם צופים בו כשאתם מוסיפים אותם, לא בזה שהשחקנים נמצאים בו.',
          'כדי לסמן אזור, הניחו עליו אסימון, בחרו אותו והוסיפו את הטריגר. האסימון יכול להיות בכל שכבה.',
          'אזור מתנגן רק כשהשחקנים, או שחקן שהופרד מהאחרים, נמצאים בעמוד שלו.',
          'כדי לבחור דלת אחת, קודם פתחו או סגרו אותה, ואז בחרו באפשרות של הדלת האחרונה.',
          'אסימונים בשכבת המנחה לא מפעילים דבר, אלא אם תפעילו זאת בהגדרות.',
          'נזק, ריפוי ו-0 נק״פ נקבעים לפי פס האסימון שנבחר בהגדרות.',
          'השהה טריגרים עוצר את כולם. רשימות השמעה שתפעילו בעצמכם עדיין יעבדו.',
          'אחרי עצור הכול, טריגר נשאר שקט עד לפעם הבאה שהוא מתחיל. חזרה לטריגרים מנגן את מה שמתאים למצב המשחק עכשיו.',
        ],
        lasting: 'מתמשך',
        moment: 'רגעי',
        kinds: 'טריגר מתמשך מנגן מוזיקת רקע כל עוד המצב שהפעיל אותו נמשך. טריגר רגעי קורה פעם אחת.',
        options:
          'לכל טריגר אפשר גם לקבוע סיכוי להתנגן, המתנה לפני שיוכל לנגן שוב ועמוד אחד שרק בו הוא פועל. משחק יכול להכיל עד {triggers} טריגרים, ולכל היותר {effects} אפקטים מתחילים בשנייה אחת.',
        when: {
          page: 'כל עוד השחקנים נמצאים בעמוד',
          split: 'כל עוד נמצא בעמוד שחקן שהופרד מהאחרים',
          combat: 'כל עוד מעקב התורות פתוח, בכל עמוד או בעמוד אחד',
          turn: 'כל עוד נמשך התור של היצור שבחרתם: אסימון אחד, שם, השחקנים או כל השאר',
          area: 'כל עוד אסימון נמצא בתוך האזור שאסימון אחר מסמן',
          round: 'מעקב התורות חוזר ליצור הראשון, או שהמונה של הסיבובים עולה',
          death: 'נקודות הפגיעה של אסימון יורדות ל-0',
          revive: 'נקודות הפגיעה של אסימון עולות מ-0',
          damage: 'אסימון מאבד במכה אחת לפחות את כמות נקודות הפגיעה שבחרתם',
          crit: 'ב-d20 שקובע יוצא 20',
          fumble: 'ב-d20 שקובע יוצא 1',
          text: 'הודעה ציבורית או הטלה מכילה את המילים שלכם',
          leave: 'אסימון יוצא מהאזור',
          door: 'דלת כלשהי, או דלת מסוימת, נפתחת או נסגרת',
        },
      },
      board: {
        heading: 'לוח צלילים',
        body: 'בדף המידע SceneScore - Soundboard יש כפתור לכל רשימת השמעה. כדי לבחור את הכפתורים בעצמכם, הקלידו !scenescore board וצרו קבוצות של רשימות השמעה ושל צלילים בודדים. לחיצה על כפתור של משהו שממשיך להתנגן עוצרת אותו.',
      },
      panel: {
        heading: 'הלוח של התוסף',
        points: [
          'הוא מראה מה מתנגן, עם כפתור עצירה לכל צליל, ומכיל את רשימות ההשמעה והטריגרים שלכם.',
          'בלשונית Audio אפשר להצמיד אותו לסרגל הצד, או להעביר את הכפתור שלו לראש סרגל הצד, לתחתיתו או אל מעל המפה.',
          'הנגן של Syrinscape נשאר מוסתר. Show Syrinscape’s player (הצגת הנגן) פותח אותו, בשביל ההודעות שלו ובחירת הרמקולים או האוזניות.',
          'לפי הכללים של YouTube, הסרטונים חייבים להישאר גלויים, ולכן לסרטון יש תיבה קטנה משלו. אפשר להזיז אותה ולשנות את גודלה.',
        ],
      },
      transfer: {
        heading: 'שימוש ברשימות ההשמעה שלכם במשחק אחר',
        steps: [
          'במשחק הזה, הקלידו !scenescore export. פתחו את דף המידע שנוצר והעתיקו את הטקסט שלו.',
          'במשחק האחר, הקלידו !scenescore import. הדביקו את הטקסט בדף המידע שנוצר ושמרו אותו.',
          'לחצו על ייבוא בכרטיס שבצ׳אט.',
        ],
        body: 'הייבוא רק מוסיף: הוא לא משנה ולא מוחק דבר. עמודים, דמויות ורצועות Jukebox מזוהים לפי השם. טריגרים של אסימון, אזור או דלת מסוימים לא מיוצאים.',
      },
      trouble: {
        heading: 'אם לא שומעים כלום',
        points: [
          'הקלידו !scenescore status. הפקודה מראה אם התוסף מחובר ומה הייתה הבעיה האחרונה.',
          'ודאו שלחצתם על Join audio ושהלשונית לא מושתקת.',
          'אם בלוח כתוב ש-Syrinscape לא התחיל, לחצו פעם אחת בתוך הנגן שלו.',
          'אם התוסף לא מחובר, טענו מחדש את המשחק.',
          'יש סרטוני YouTube שאי אפשר לנגן באתרים אחרים, ויש כאלה שמציגים קודם פרסומות.',
          'עדיין מוצגות פרסומות עם YouTube Premium? ייתכן שהדפדפן חוסם קובצי Cookie של צד שלישי, ואז YouTube לא יכול לדעת שנכנסת לחשבון. יש להיכנס אל YouTube באותו דפדפן, ואז לאפשר בהגדרות הדפדפן קובצי Cookie של צד שלישי עבור app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'פרטיות',
        body: 'אסימון האימות של Syrinscape נשאר בתוסף הדפדפן ונשלח רק אל Syrinscape. ה-Mod הזה שומר במשחק את רשימות ההשמעה, הטריגרים והקישור לשחקנים, ולעולם לא את אסימון האימות.',
        youtube:
          'כשצליל מתנגן, Syrinscape או YouTube יכולים לראות את כתובת האינטרנט של המאזין, כמו באתרים שלהם. על סרטוני YouTube חלים התנאים האלה:',
      },
      authors: {
        heading: 'למחברי Mods',
        body: 'Mods אחרים יכולים לנגן רשימות השמעה לפי שם או מזהה. כל קריאה מחזירה false כשאין רשימת השמעה כזו, חוץ מ-stopAll, שלא מחזירה דבר.',
        ready:
          'לפני ש-Roll20 מסיים להיטען, play ו-stop מחזירות false. Mods אחרים יכולים גם לשלוח את הפקודות של SceneScore באמצעות sendChat.',
      },
      commands: {
        heading: 'פקודות',
        body: 'רק המנחה יכול להשתמש בהן.',
      },
      settings: {
        heading: 'הגדרות',
        body: 'את ההגדרות "{language}" ו-"{ready}" אפשר לשנות גם בעמוד של ה-Mod במסך API Scripts.',
      },
      languages: {
        heading: 'שפות',
        body: 'לחצו על קוד כדי לשנות את השפה של הכרטיסים ושל דפי המידע.',
        panel: 'הלוח של תוסף הדפדפן זמין רק באנגלית.',
      },
      credits: {
        heading: 'קרדיטים',
        unofficial:
          'SceneScore אינו מוצר רשמי. הוא לא נוצר על ידי Roll20, Syrinscape או YouTube ואינו נתמך על ידם.',
      },
    },
  };

  const TRANSLATION$c = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Lejátszási listák',
      triggers: 'Indítók',
      trigger: 'Indító',
      newTrigger: 'Új indító',
      settings: 'SceneScore beállítások',
      status: 'SceneScore állapot',
      help: 'SceneScore parancsok',
      link: 'Játékoslink',
      board: 'Hangtábla',
      export: 'SceneScore exportálás',
      import: 'SceneScore importálás',
      volume: 'Hangerő',
    },
    welcome: {
      body: 'A **SceneScore {version}** telepítve. Készíts egy lejátszási listát, majd adj hozzá egy indítót, amely lejátssza. A Jukebox számai azonnal működnek. A Syrinscape és a YouTube használatához a SceneScore for Roll20 böngészőbővítmény is kell.',
    },
    ready: {
      body: 'A **SceneScore {version}** készen áll.',
      hint: 'Ha az API sandbox minden indulásakor egy rövid indulási kártyát szeretnél látni, kapcsold be a(z) „{setting}” beállítást a Beállításokban.',
    },
    menu: {
      music: 'Zene: **{name}**',
      musicManual: 'Zene: **{name}** (te választottad)',
      noMusic: 'Nincs háttérzene.',
      effects: 'Effektek: {names}',
      paused:
        'Az indítók szünetelnek. Az általad elindított lejátszási listák továbbra is szólnak.',
      noExtension:
        'A bővítmény nincs csatlakoztatva, ezért a Syrinscape hangjai nem szólalhatnak meg.',
    },
    playlists: {
      none: 'Még nincsenek lejátszási listák.',
      empty: 'Ezen a lejátszási listán még nincsenek hangok.',
      background: '**Háttérzene**',
      effect: '**Effektek**',
      kinds:
        'Háttérzeneként egyszerre egy lejátszási lista szól, és leáll, amikor az indítója véget ér. Az effektek a zene fölött szólnak.',
      add: '**Hang hozzáadása**',
      whole: '**Teljes lejátszási lista**',
    },
    volumes: {
      body: 'Az egyes források hangereje mindenkinél. A Jukebox hangereje csak a SceneScore által lejátszott számokra vonatkozik.',
    },
    sources: {
      mood: 'Syrinscape-hangulat',
      element: 'Syrinscape-elem',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape hangereje',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Zene',
      ambience: 'Hangulat',
      effects: 'Effektek',
      voice: 'Beszéd',
    },
    names: {
      video: 'YouTube-videó',
      list: 'YouTube lejátszási lista',
    },
    triggerKinds: {
      page: 'Játékosok egy oldalon',
      split: 'Szétvált csapat egy oldalon',
      combat: 'Körkövető nyitva',
      turn: 'Egy lény köre',
      area: 'Token egy területen',
      round: 'Új harci kör',
      death: '0 HP-ra esik',
      revive: '0 HP-ról gyógyul',
      damage: 'Sebződik',
      crit: 'Natúr 20',
      fumble: 'Natúr 1',
      text: 'Chatszöveg',
      leave: 'Token elhagy egy területet',
      door: 'Ajtó',
    },
    who: {
      any: 'bárki',
      players: 'a játékosok karakterei',
      others: 'mindenki más',
      anyRolls: 'bárki',
      playersRolls: 'a játékosok',
      othersRolls: 'a KM',
    },
    triggers: {
      none: 'Még nincsenek indítók.',
      needPlaylist: 'Előbb készíts egy lejátszási listát: az indító azt játssza le.',
      plays: 'Lejátssza: **{name}**',
      chooseKind: 'Mi indítsa el a hangot?',
      choosePlaylist: '**{kind}**: melyik lejátszási lista szóljon?',
      chooseWhat: '**{kind}**, lejátssza: **{name}**. Válassz egyet:',
      pageHint: 'Ez az az oldal, amelyet most nézel, nem az, amelyen a játékosok vannak.',
      splitHint:
        'Ez az az oldal, amelyet most nézel. Addig szól, amíg van rajta olyan játékos, akit a többiektől külön helyeztél át.',
      areaHint: 'Előbb jelöld ki a területet jelző tokent. Bármelyik rétegen lehet.',
      doorHint:
        'Ha egy adott ajtót szeretnél, előbb nyisd ki vagy csukd be. A Modok nem látják, melyik ajtót jelölted ki.',
      textHint:
        'Akkor szól, ha bárki nyilvános chatüzenetében vagy dobásában szerepelnek ezek a szavak, például egy varázslat neve.',
      onPage: 'csak itt: {page}',
      damageDetail: 'legalább {amount}, {who}',
      textDetail: '„{text}”',
      opensAny: 'bármelyik ajtó kinyílik',
      closesAny: 'bármelyik ajtó becsukódik',
      eitherAny: 'bármelyik ajtó kinyílik vagy becsukódik',
      opensOne: 'egy adott ajtó kinyílik',
      closesOne: 'egy adott ajtó becsukódik',
      eitherOne: 'egy adott ajtó kinyílik vagy becsukódik',
      deletedPage: 'egy törölt oldal',
      deletedToken: 'egy törölt karakter',
      oneToken: 'egy adott token',
    },
    choices: {
      selected: 'Kijelölt token',
      byName: 'Név szerint',
      players: 'Játékosok',
      others: 'Mindenki más',
      any: 'Bárki',
      anyPage: 'Bármelyik oldal',
      thisPage: 'Ez az oldal',
      text: 'Szavak beírása',
      doorOpens: 'Bármely ajtó nyílik',
      doorCloses: 'Bármely ajtó csukódik',
      lastOpens: 'Utolsó ajtó nyílik',
      lastCloses: 'Utolsó ajtó csukódik',
    },
    buttons: {
      menu: 'Menü',
      play: 'Lejátszás',
      stop: 'Leállítás',
      stopall: 'Mindent leállít',
      pause: 'Indítók szünete',
      resume: 'Indítók folytatása',
      auto: 'Vissza az indítókra',
      playlists: 'Lejátszási listák',
      triggers: 'Indítók',
      board: 'Hangtábla',
      link: 'Játékoslink',
      status: 'Állapot',
      settings: 'Beállítások',
      help: 'Súgó',
      hideReady: 'Elrejtés betöltéskor',
      edit: 'Szerkesztés',
      on: 'Be',
      off: 'Ki',
      newBackground: 'Új zene',
      newEffect: 'Új effekt',
      percent: '{volume}%',
      volume: 'Hangerő {volume}%',
      loops: 'Ismétlés',
      once: 'Egyszer',
      remove: 'Törlés',
      delay: 'Késleltetés {delay} mp',
      addMood: 'Hangulat',
      addElement: 'Elem',
      addJukebox: 'Jukebox-szám',
      addYoutube: 'YouTube',
      pickAll: 'Minden hang szól',
      pickOne: 'Egy véletlen hang szól',
      toEffect: 'Legyen effekt',
      toBackground: 'Legyen zene',
      addTrigger: 'Új indító',
      macro: 'Makró készítése',
      rename: 'Átnevezés',
      delete: 'Törlés',
      turnOn: 'Bekapcsolás',
      turnOff: 'Kikapcsolás',
      test: 'Próba',
      changePlaylist: 'Másik lista',
      chance: 'Esély {chance}%',
      cooldown: 'Szünet {cooldown} mp',
      thisPage: 'Csak ez az oldal',
      anyPage: 'Bármelyik oldal',
      editBoard: 'Tábla módosítása',
      newGroup: 'Új csoport',
      addPlaylist: 'Lista hozzáadása',
      addSounds: 'Hangok hozzáadása',
      allSounds: 'Mindegyik',
      back: 'Vissza',
      export: 'Exportálás',
      import: 'Importálás',
    },
    board: {
      subtitle: 'Ezt a segédanyagot csak a KM láthatja',
      open: 'A Hangtábla segédanyag megnyitása',
      background: 'Zene',
      effect: 'Effektek',
      empty: 'Még nincs mit lejátszani. Előbb készíts egy lejátszási listát.',
      none: 'Még nincsenek csoportjaid, ezért a segédanyag minden lejátszási listát mutat. Ha magad választanád ki a gombokat, hozz létre egy csoportot.',
      noButtons: 'Ebben a csoportban még nincsenek gombok.',
      chooseSounds: 'Hangok hozzáadása innen: **{name}**, ide: **{group}**:',
    },
    transfer: {
      open: 'A segédanyag megnyitása',
      exported:
        'A lejátszási listáid, az indítóid és a hangtábla csoportjai egy segédanyagban vannak, készen egy másik játékhoz.',
      tied: 'Kihagyott indítók, mert ennek a játéknak egy adott tokenjéhez vagy ajtajához tartoznak: {count}.',
      exportBody:
        'Ha egy másik játékban is használnád, másold ki az alábbi teljes szöveget. A másik játékban írd be: !scenescore import, illeszd be a szöveget a létrejövő segédanyagba, mentsd el, majd kattints az Importálás gombra.',
      importBody:
        'Cseréld le ezt a szöveget a másik játékod SceneScore - Export segédanyagának szövegére. Mentsd el a segédanyagot, majd kattints a chatben az Importálás gombra.',
      paste:
        'Illeszd be a másik játékod SceneScore - Export segédanyagának szövegét az importáló segédanyagba, és mentsd el. Ezután kattints az Importálás gombra.',
      imported:
        'Hozzáadott lejátszási listák: {playlists}. Indítók: {triggers}. Hangtáblacsoportok: {groups}.',
      same: 'Már megvolt, ezért nem lett újra hozzáadva: {count}.',
      left: 'Kimaradt, mert ebben a játékban nincs meg az oldal, a karakter vagy a szám:',
    },
    ask: {
      channel: 'Csatorna',
      name: 'Név',
      nameOptional: 'Név (nem kötelező)',
      volume: 'Hangerő, 0 és 100 között',
      syrinscapeId: 'Syrinscape-azonosító (szám)',
      track: 'Jukebox-szám',
      youtube: 'YouTube-videó vagy lejátszási lista linkje',
      playlist: 'Lejátszási lista',
      tokenName: 'Token neve',
      damage: 'Legkisebb sebzés egyszerre',
      text: 'Figyelt szavak',
      chance: 'A lejátszás esélye, 1 és 100 között',
      cooldown: 'Hány másodperc múlva szólhat újra',
      bar: 'Melyik tokensáv tartalmazza az életerőpontokat?',
      link: 'A Syrinscape játékoslinkje',
      delete: 'Törlöd ezt az indítóival együtt: {name}?',
      deleteGroup: 'Törlöd ezt a csoportot: {name}?',
      delay: 'Hány másodpercet várjon a lejátszás előtt',
      language: 'Nyelv',
    },
    values: {
      on: 'Be',
      off: 'Ki',
      yes: 'Igen',
      no: 'Nem',
      seconds: '{value} mp',
    },
    settings: {
      language: { label: 'Nyelv', desc: 'A kártyák és a segédanyagok nyelve.' },
      hpBar: {
        label: 'Az életerőpontok tokensávja',
        desc: 'Az a sáv, amelyet a 0 HP-s, a gyógyulási és a sebzési indítók figyelnek: 1, 2 vagy 3.',
      },
      cooldown: {
        label: 'Szünet, mielőtt egy indító újra szólhat',
        desc: 'Másodpercben. Minden indítónak lehet saját értéke is.',
      },
      hiddenTokens: {
        label: 'A KM réteg tokenjei is számítanak',
        desc: 'Alapból ki van kapcsolva, nehogy egy hang eláruljon egy rajtaütést.',
      },
      showReadyMessage: {
        label: 'Indulási üzenet megjelenítése betöltéskor',
        desc: 'Rövid kártya a KM-nek az API sandbox minden indulásakor.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Bővítmény: **csatlakoztatva** ({version})',
      notConnected: 'Bővítmény: **nincs csatlakoztatva**',
      linkSet: 'A játékoslink be van állítva.',
      linkNotSet:
        'A játékoslink nincs beállítva, ezért a játékosok nem hallják a Syrinscape hangjait.',
      counts: 'Lejátszási listák: {playlists}. Bekapcsolt indítók: {triggers}.',
      problem: 'Utolsó hiba: {problem}',
    },
    link: {
      join: '**A játék hangja.** Ha megvan a SceneScore bővítmény, kattints a Join audio (csatlakozás a hanghoz) gombjára. Ha nincs, {open}, és kattints rá egyszer.',
      open: 'nyisd meg a lejátszót',
      removed:
        'A játékoslink törölve lett ebből a játékból. Akinek már megvan, az továbbra is használhatja.',
    },
    tube: {
      playing: 'Most szól: {video}',
      stopped: 'A videó leállt.',
      volume: 'A videó hangereje: {volume}%',
    },
    macro: {
      made: 'A(z) **{name}** makró bekerült a gyűjteményedbe.',
    },
    help: {
      menu: 'A menü megnyitása.',
      play: 'Lejátszási lista elindítása vagy leállítása név vagy azonosító alapján.',
      auto: 'A zene visszaadása az indítóknak.',
      stopall: 'Minden leállítása.',
      pause: 'Az indítók szüneteltetése vagy folytatása.',
      volume:
        'A Syrinscape, a Jukebox vagy a YouTube hangerejének beállítása mindenkinél, vagy módosítása adott értékkel. Ha semmit sem írsz utána, a parancs a Hangerő kártyát nyitja meg.',
      playlists: 'A lejátszási listák felsorolása.',
      new: 'Háttérzenéből vagy effektekből álló lejátszási lista készítése.',
      addSyrinscape: 'Syrinscape-hangulat vagy -elem hozzáadása egy lejátszási listához.',
      addJukebox: 'Jukebox-szám hozzáadása egy lejátszási listához.',
      addYoutube: 'YouTube-videó vagy ottani lejátszási lista hozzáadása egy lejátszási listához.',
      sound: 'Egy lejátszási lista egyik hangjának módosítása. A késleltetés másodpercben értendő.',
      triggers: 'Az indítók felsorolása vagy új hozzáadása.',
      board: 'A Hangtábla segédanyag gombjainak kiválasztása.',
      press:
        'Egy lejátszási lista vagy egyik hangjának elindítása vagy leállítása. Makrókhoz és a hangtáblához.',
      export:
        'A lejátszási listák, az indítók és a hangtábla kiírása egy segédanyagba, másik játékhoz.',
      import: 'Egy másik játékból exportált tartalom hozzáadása.',
      handouts: 'A Súgó és a Hangtábla segédanyag újraírása.',
      link: 'A Syrinscape játékoslinkjének mentése és elküldése a játékosoknak, vagy törlése.',
      status: 'Megmutatja, hogy a bővítmény csatlakozik-e.',
      set: 'A beállítások megnyitása vagy egy módosítása.',
      help: 'Ennek a parancslistának a megjelenítése.',
    },
    failures: {
      'http-401': 'A Syrinscape nem fogadta el a tokenedet. Ellenőrizd a bővítmény beállításaiban.',
      'http-403':
        'A Syrinscape elutasította. Lehet, hogy az előfizetésed nem tartalmazza ezt a hangot.',
      'http-404': 'A Syrinscape nem ismer ilyen azonosítójú hangot.',
      'no-token': 'Előbb add meg a Syrinscape-tokenedet a bővítmény beállításaiban.',
      timeout: 'A Syrinscape nem válaszolt időben.',
      network: 'A Syrinscape nem érhető el.',
      late: 'Túl későn érkezett, ezért nem szólalt meg.',
      other: 'Nem sikerült ({reason}).',
    },
    errors: {
      gmOnly: 'A SceneScore parancsait csak a KM használhatja.',
      unknownCommand: 'Ismeretlen SceneScore parancs: {command}',
      noPlaylist: 'Nincs „{name}” nevű lejátszási lista.',
      emptyPlaylist: 'A(z) „{name}” lejátszási listán még nincsenek hangok.',
      noSound: 'Ez a hang már nincs a lejátszási listán.',
      noTrigger: 'Ez az indító már nem létezik.',
      unknownTrigger: 'Nincs ilyen fajta indító.',
      notConnected:
        'A SceneScore bővítmény nincs csatlakoztatva, ezért a Syrinscape nem szólalhat meg. Telepítsd, majd töltsd újra ezt az oldalt.',
      newUsage:
        'Lejátszási lista készítéséhez ezt használd: new background vagy new effect, majd egy név.',
      addUsage:
        'Hang hozzáadásához ezt használd: add, a lejátszási lista azonosítója, majd mood, element, jukebox vagy youtube.',
      nameUsed: 'Már van „{name}” nevű lejátszási lista.',
      badValue: 'A(z) „{value}” itt nem használható.',
      badSetting: 'A(z) {key} nem állítható erre: „{value}”.',
      badSyrinscapeId: 'Ez nem Syrinscape-azonosító. Az egy szám, például 1234.',
      badYoutube: 'Ez nem YouTube-videó vagy lejátszási lista linkje.',
      badLink: 'Ez nem a Syrinscape játékoslinkje. Annak a vége /player/.',
      noLink: 'Még nincs beállítva játékoslink. Másold ki a Syrinscape Online Playeréből.',
      noTrack:
        'Ebben a játékban nincs „{title}” című Jukebox-szám. A Modok csak a játékhoz hozzáadott számokat látják.',
      soundUsed: 'Ez a hang már rajta van ezen a lejátszási listán.',
      oneMood:
        'A Syrinscape egyszerre egy hangulatot játszik le, ezért a mindent lejátszó listán csak egy lehet.',
      oneYoutube:
        'Egyszerre csak egy YouTube-elem szólhat, ezért a mindent lejátszó listán csak egy lehet.',
      tooManyPlaylists: 'Egy játékban legfeljebb {max} lejátszási lista lehet.',
      tooManySounds: 'Egy lejátszási listán legfeljebb {max} hang lehet.',
      tooManySoundsInAll: 'Egy játék lejátszási listáin összesen legfeljebb {max} hang lehet.',
      tooManyTriggers: 'Egy játékban legfeljebb {max} indító lehet.',
      tooManyGroups: 'A hangtáblán legfeljebb {max} csoport lehet.',
      tooManyButtons: 'A hangtábla egy csoportjában legfeljebb {max} gomb lehet.',
      noGroup: 'A hangtáblának ez a csoportja már nem létezik.',
      needsPage:
        'Ehhez az indítóhoz egy oldal kell. Lépj az oldalra, majd válaszd az Ez az oldal gombot.',
      needsText: 'Ehhez az indítóhoz meg kell adni a figyelt szavakat.',
      noDoor: 'Előbb nyisd ki vagy csukd be az ajtót, aztán add hozzá az indítót.',
      selectToken: 'Előbb jelöld ki a lény tokenjét, majd kattints újra a gombra.',
      selectArea: 'Előbb jelöld ki a területet jelző tokent, majd kattints újra a gombra.',
      internal: 'Hiba történt a SceneScore működésében. A részletek az API konzolon láthatók.',
    },
    handout: {
      open: 'A Súgó segédanyag megnyitása',
      subtitle: 'Zene és hangok a játékod eseményeihez',
      columns: {
        command: 'Parancs',
        does: 'Mit csinál',
        key: 'Kulcs',
        setting: 'Beállítás',
        code: 'Kód',
        language: 'Nyelv',
        native: 'Saját név',
        trigger: 'Indító',
        when: 'Mikor szól',
        kind: 'Fajta',
        default: 'Alapérték',
      },
      overview: {
        heading: 'Áttekintés',
        body: 'A SceneScore zenét és hangeffekteket játszik le a játékod eseményei alapján, például amikor a játékosok egy oldalra lépnek, harc kezdődik, vagy egy lény 0 HP-ra esik. A hangokat lejátszási listákba rendezed, majd kiválasztod, mi indítsa el az egyes listákat.',
        needs:
          'A Roll20 Jukebox számaihoz elég ez a Mod. A Syrinscape és a YouTube használatához a SceneScore for Roll20 böngészőbővítmény is kell, a Syrinscape esetében pedig saját Syrinscape-fiók is.',
      },
      start: {
        heading: 'Első lépések',
        steps: [
          'A Syrinscape vagy a YouTube használatához telepítsd a SceneScore for Roll20 bővítményt, majd nyisd meg újra ezt a játékot.',
          'Kattints a SceneScore gombra a Roll20 oldalsávjának tetején, és fogadd el a tájékoztatót.',
          'A Syrinscape használatához nyisd meg a bővítmény beállításait, és ott mentsd el a Syrinscape-tokenedet. A tokent soha ne írd be a Roll20-ba.',
          'Az Audio (hang) lapon kattints a Join audio (csatlakozás a hanghoz) gombra, hogy te is halld a hangokat.',
          'Készíts egy lejátszási listát, tegyél rá hangokat, majd adj hozzá egy indítót, amely lejátssza. Használd a bővítmény paneljét, vagy a chatben nyisd meg a menüt ezzel: !scenescore.',
        ],
      },
      players: {
        heading: 'Mire van szükségük a játékosoknak',
        body: 'A Jukebox számait a játékosok a szokásos módon hallják. A Syrinscape használatához küldd el nekik egyszer a játékoslinket: kattints a panel Audio lapján a Send the link to players (link küldése a játékosoknak) gombra, vagy a menüben a Játékoslink gombra.',
        points: [
          'A bővítménnyel a játékosok egyszer rákattintanak a Join audio gombra, és mindent a Roll20-on belül hallanak. Nem kell hozzá se token, se beállítás.',
          'A bővítmény nélkül a chatben lévő linkre kattintanak, amely egy másik lapon nyitja meg a Syrinscape lejátszóját. A YouTube-videók linkként jelennek meg a chatben.',
          'Minden játékos beállíthatja a saját hangerejét anélkül, hogy másokét megváltoztatná.',
        ],
      },
      playlists: {
        heading: 'Lejátszási listák',
        body: 'A lejátszási lista néhány hangból álló gyűjtemény. Vegyesen lehetnek rajta Syrinscape-hangulatok és -elemek, Jukebox-számok és YouTube-videók.',
        points: [
          'Háttérzeneként egyszerre egy lejátszási lista szól, és leáll, amikor az indítója véget ér. Az effektek a zene fölött szólnak.',
          'Minden hangnak saját hangereje van, és szólhat ismétlődve vagy egyszer. A teljes lejátszási listának is van hangereje.',
          'Minden hangnak van csatornája: Zene, Hangulat, Effektek vagy Beszéd. A SceneScore bővítményben minden hallgató beállíthatja, milyen hangosan szóljon nála az egyes csatornák hangja.',
          'A menü Hangerő gombjával külön-külön beállíthatod, milyen hangosan szóljon mindenkinél a Syrinscape, a Jukebox és a YouTube. A Jukebox hangereje csak a SceneScore által lejátszott számokra vonatkozik.',
          'A késleltetéssel egy hang néhány másodperccel a lejátszási lista többi része után indul, mint a mennydörgés a villám után.',
          'Egy lejátszási lista lejátszhatja az összes hangját, vagy egyet véletlenszerűen.',
          'A Syrinscape magától ismétli a hangulatokat, a zenét és az SFX-eket, amíg le nem állítod őket, ezért ezeknél az egyszeri lejátszásnak nincs hatása.',
          'Egyszerre csak egy Syrinscape-hangulat és egy YouTube-videó szólhat.',
        ],
        limits:
          'Egy játékban legfeljebb {playlists} lejátszási lista lehet, listánként legfeljebb {sounds} hanggal.',
      },
      triggers: {
        heading: 'Indítók',
        body: 'Az indító lejátszik egy lejátszási listát, amikor történik valami. Ha több is háttérzenét kér, ezek közül az első nyer: a saját választásod, egy lény köre, a harc, egy terület, a szétvált csapat oldala, a játékosok oldala. Amikor véget ér, újra a következő veszi át a helyét.',
        points: [
          'Az oldalhoz kötött indítók azt az oldalt használják, amelyet a hozzáadásukkor nézel, nem azt, amelyen a játékosok vannak.',
          'Területhez tegyél rá egy tokent, jelöld ki, majd add hozzá az indítót. A token bármelyik rétegen lehet.',
          'Egy terület csak akkor szól, amikor a játékosok vagy egy többiektől különválasztott játékos az oldalán van.',
          'Egy adott ajtóhoz előbb nyisd ki vagy csukd be azt az ajtót, majd válaszd az Utolsó ajtó lehetőséget.',
          'A KM réteg tokenjei semmit sem indítanak el, hacsak be nem kapcsolod ezt a Beállításokban.',
          'A sebzés, a gyógyulás és a 0 HP a Beállításokban kiválasztott tokensávot követi.',
          'Az Indítók szünete mindet megállítja. Az általad elindított lejátszási listák továbbra is szólnak.',
          'A Mindent leállít után egy indító csendben marad, amíg legközelebb működésbe nem lép. A Vissza az indítókra azt játssza le, amit a játék éppen kíván.',
        ],
        lasting: 'Tartós',
        moment: 'Pillanatnyi',
        kinds:
          'A tartós indító addig játszik háttérzenét, amíg a feltétele fennáll. A pillanatnyi egy egyszeri eseményre szólal meg.',
        options:
          'Minden indítónak megadhatod a lejátszás esélyét, a szünetet, mielőtt újra szólhat, és egy oldalt, amelyre korlátozódik. Egy játékban legfeljebb {triggers} indító lehet, és egy másodperc alatt legfeljebb {effects} effekt indul el.',
        when: {
          page: 'Addig szól, amíg a játékosok az oldalon vannak',
          split:
            'Addig szól, amíg az oldalon van egy olyan játékos, akit a többiektől külön helyeztél át',
          combat:
            'Addig szól, amíg a körkövető nyitva van, bármelyik oldalon vagy csak egy adott oldalon',
          turn: 'Addig szól, amíg egy adott token, egy adott nevű lény, a játékosok karakterei vagy mindenki más köre tart',
          area: 'Addig szól, amíg egy token a másik token által jelölt területen van',
          round: 'A körkövető visszaér az első lényhez, vagy nő egy körszámláló értéke',
          death: 'Egy token életerőpontjai 0-ra csökkennek',
          revive: 'Egy token életerőpontjai 0-ról emelkednek',
          damage: 'Egy token egyszerre legalább annyi életerőpontot veszít, amennyit megadsz',
          crit: 'Egy beszámító d20 20-at mutat',
          fumble: 'Egy beszámító d20 1-et mutat',
          text: 'Egy nyilvános üzenetben vagy dobásban szerepelnek a megadott szavak',
          leave: 'Egy token elhagyja a területet',
          door: 'Bármelyik ajtó vagy egy adott ajtó kinyílik vagy becsukódik',
        },
      },
      board: {
        heading: 'Hangtábla',
        body: 'A SceneScore - Soundboard segédanyagban minden lejátszási listának van egy gombja. Ha magad választanád ki a gombokat, írd be: !scenescore board, és hozz létre csoportokat lejátszási listákból és egyes hangokból. Ha valami folyamatosan szól, a gombjára kattintva leáll.',
      },
      panel: {
        heading: 'A bővítmény panelje',
        points: [
          'Megmutatja, mi szól éppen, és minden hangot külön leállíthatsz. Itt vannak a lejátszási listáid és az indítóid is.',
          'Az Audio lapon az oldalsáv mellé rögzítheted, vagy a gombját az oldalsáv tetejére, aljára vagy a térkép fölé helyezheted.',
          'A Syrinscape lejátszója rejtve marad. A Show Syrinscape’s player (lejátszó megjelenítése) megnyitja, hogy lásd a saját értesítéseit, és hangszórót vagy fejhallgatót válassz.',
          'A YouTube szabályai szerint a videóknak látszaniuk kell, ezért a videó saját kis dobozt kap. Áthelyezheted és átméretezheted.',
        ],
      },
      transfer: {
        heading: 'A lejátszási listáid használata másik játékban',
        steps: [
          'Ebben a játékban írd be: !scenescore export. Nyisd meg a létrejövő segédanyagot, és másold ki a szövegét.',
          'A másik játékban írd be: !scenescore import. Illeszd be a szöveget a létrejövő segédanyagba, és mentsd el.',
          'Kattints az Importálás gombra a chatben megjelenő kártyán.',
        ],
        body: 'Az importálás csak hozzáad: semmit sem módosít vagy töröl. Az oldalakat, a karaktereket és a Jukebox számait a nevük alapján keresi meg. Az egy adott tokenhez, területhez vagy ajtóhoz tartozó indítók nem kerülnek exportálásra.',
      },
      trouble: {
        heading: 'Ha nem hallasz semmit',
        points: [
          'Írd be: !scenescore status. Megmutatja, hogy csatlakozik-e a bővítmény, és mi volt az utolsó hiba.',
          'Ellenőrizd, hogy rákattintottál-e a Join audio gombra, és hogy nincs-e elnémítva a lap.',
          'Ha a panel szerint a Syrinscape nem indult el, kattints egyszer a lejátszóján belülre.',
          'Ha a bővítmény nincs csatlakoztatva, töltsd újra a játékot.',
          'Egyes YouTube-videók más oldalakon nem játszhatók le, mások előtt pedig reklám megy.',
          'YouTube Premium mellett is látsz reklámokat? Lehet, hogy a böngésző letiltja a harmadik féltől származó sütiket, így a YouTube nem tudja, hogy be vagy jelentkezve. Jelentkezz be a YouTube oldalán ugyanebben a böngészőben, majd a böngésző beállításaiban engedélyezd a harmadik féltől származó sütiket a app.roll20.net számára.',
        ],
      },
      privacy: {
        heading: 'Adatvédelem',
        body: 'A Syrinscape-tokened a böngészőbővítményben marad, és csak a Syrinscape kapja meg. Ez a Mod a lejátszási listákat, az indítókat és a játékoslinket menti ebben a játékban, a tokent soha.',
        youtube:
          'Amikor egy hang szól, a Syrinscape vagy a YouTube láthatja a hallgató IP-címét, ahogy a saját oldalukon is. A YouTube-videókra ezek a feltételek vonatkoznak:',
      },
      authors: {
        heading: 'Mod-szerzőknek',
        body: 'Más Modok név vagy azonosító alapján játszhatnak le lejátszási listákat. Minden hívás false értéket ad vissza, ha nincs ilyen lejátszási lista, kivéve a stopAll hívást, amely semmit sem ad vissza.',
        ready:
          'Amíg a Roll20 nem töltődött be, a play és a stop false értéket ad vissza. Más Modok a sendChat használatával is küldhetnek SceneScore parancsokat.',
      },
      commands: {
        heading: 'Parancsok',
        body: 'Ezeket csak a KM használhatja.',
      },
      settings: {
        heading: 'Beállítások',
        body: 'A(z) „{language}” és a(z) „{ready}” beállítás a Mod oldalán, az API Scripts képernyőn is megadható.',
      },
      languages: {
        heading: 'Nyelvek',
        body: 'Kattints egy kódra a kártyák és a segédanyagok nyelvének módosításához.',
        panel: 'A böngészőbővítmény saját panelje angol nyelvű.',
      },
      credits: {
        heading: 'Készítők',
        unofficial:
          'A SceneScore nem hivatalos. Nem a Roll20, a Syrinscape vagy a YouTube készítette, és nem is ők támogatják.',
      },
    },
  };

  const TRANSLATION$b = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlist',
      triggers: 'Trigger',
      trigger: 'Trigger',
      newTrigger: 'Nuovo trigger',
      settings: 'Impostazioni di SceneScore',
      status: 'Stato di SceneScore',
      help: 'Comandi di SceneScore',
      link: 'Link dei giocatori',
      board: 'Soundboard',
      export: 'Esportazione da SceneScore',
      import: 'Importazione in SceneScore',
      volume: 'Volume',
    },
    welcome: {
      body: '**SceneScore {version}** è installato. Crea una playlist, poi aggiungi un trigger che la avvii. Le tracce del Jukebox funzionano subito. Per Syrinscape e YouTube serve l’estensione per browser SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** è pronto.',
      hint: 'Per vedere una breve scheda a ogni avvio della sandbox API, attiva «{setting}» nelle Impostazioni.',
    },
    menu: {
      music: 'Musica: **{name}**',
      musicManual: 'Musica: **{name}** (scelta da te)',
      noMusic: 'Nessuna musica di sottofondo.',
      effects: 'Effetti: {names}',
      paused: 'I trigger sono in pausa. Le playlist che avvii tu funzionano comunque.',
      noExtension:
        'L’estensione non è connessa, quindi i suoni di Syrinscape non possono essere riprodotti.',
    },
    playlists: {
      none: 'Non ci sono ancora playlist.',
      empty: 'Questa playlist non ha ancora suoni.',
      background: '**Musica di sottofondo**',
      effect: '**Effetti**',
      kinds:
        'La musica di sottofondo riproduce una playlist alla volta e si ferma quando finisce il suo trigger. Gli effetti si sovrappongono alla musica.',
      add: '**Aggiungi un suono**',
      whole: '**Tutta la playlist**',
    },
    volumes: {
      body: 'Il volume di ogni sorgente per tutti. Quello del Jukebox riguarda solo le tracce avviate da SceneScore.',
    },
    sources: {
      mood: 'Atmosfera di Syrinscape',
      element: 'Elemento di Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Volume di Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musica',
      ambience: 'Atmosfera',
      effects: 'Effetti',
      voice: 'Voce',
    },
    names: {
      video: 'Video di YouTube',
      list: 'Playlist di YouTube',
    },
    triggerKinds: {
      page: 'Giocatori in una pagina',
      split: 'Gruppo diviso in una pagina',
      combat: 'Ordine dei turni aperto',
      turn: 'Turno di una creatura',
      area: 'Token in un’area',
      round: 'Nuovo round',
      death: 'Scende a 0 PF',
      revive: 'Si riprende da 0 PF',
      damage: 'Subisce danni',
      crit: '20 naturale',
      fumble: '1 naturale',
      text: 'Testo in chat',
      leave: 'Token che lascia un’area',
      door: 'Porta',
    },
    who: {
      any: 'chiunque',
      players: 'personaggi dei giocatori',
      others: 'tutti gli altri',
      anyRolls: 'chiunque',
      playersRolls: 'i giocatori',
      othersRolls: 'il GM',
    },
    triggers: {
      none: 'Non ci sono ancora trigger.',
      needPlaylist: 'Crea prima una playlist: un trigger avvia una playlist.',
      plays: 'Avvia **{name}**',
      chooseKind: 'Che cosa deve far partire il suono?',
      choosePlaylist: '**{kind}**: quale playlist deve avviare?',
      chooseWhat: '**{kind}** avvia **{name}**. Scegli un’opzione:',
      pageHint: 'Si intende la pagina che stai guardando ora, non quella dei giocatori.',
      splitHint:
        'Si intende la pagina che stai guardando ora. Il suono continua finché vi si trova un giocatore separato dagli altri.',
      areaHint: 'Seleziona prima il token che segna l’area. Può essere su qualsiasi livello.',
      doorHint:
        'Per una porta specifica, prima aprila o chiudila. I Mod non possono vedere quale porta hai selezionato.',
      textHint:
        'Parte quando un messaggio pubblico o un tiro di chiunque in chat contiene queste parole, per esempio il nome di un incantesimo.',
      onPage: 'solo in {page}',
      damageDetail: '{amount} o più, {who}',
      textDetail: '«{text}»',
      opensAny: 'si apre una porta qualsiasi',
      closesAny: 'si chiude una porta qualsiasi',
      eitherAny: 'si apre o si chiude una porta qualsiasi',
      opensOne: 'si apre una porta specifica',
      closesOne: 'si chiude una porta specifica',
      eitherOne: 'si apre o si chiude una porta specifica',
      deletedPage: 'una pagina eliminata',
      deletedToken: 'un personaggio eliminato',
      oneToken: 'un token specifico',
    },
    choices: {
      selected: 'Token selezionato',
      byName: 'Per nome',
      players: 'Giocatori',
      others: 'Tutti gli altri',
      any: 'Chiunque',
      anyPage: 'Ogni pagina',
      thisPage: 'Questa pagina',
      text: 'Scrivi le parole',
      doorOpens: 'Si apre una porta',
      doorCloses: 'Si chiude una porta',
      lastOpens: 'Si apre l’ultima porta',
      lastCloses: 'Si chiude l’ultima porta',
    },
    buttons: {
      menu: 'Menu',
      play: 'Avvia',
      stop: 'Ferma',
      stopall: 'Ferma tutto',
      pause: 'Metti in pausa i trigger',
      resume: 'Riprendi i trigger',
      auto: 'Torna ai trigger',
      playlists: 'Playlist',
      triggers: 'Trigger',
      board: 'Soundboard',
      link: 'Link dei giocatori',
      status: 'Stato',
      settings: 'Impostazioni',
      help: 'Aiuto',
      hideReady: 'Nascondi all’avvio',
      edit: 'Modifica',
      on: 'Attivo',
      off: 'Disattivo',
      newBackground: 'Nuova musica',
      newEffect: 'Nuovo effetto',
      percent: '{volume}%',
      volume: 'Volume {volume}%',
      loops: 'In loop',
      once: 'Una volta',
      remove: 'Elimina',
      delay: 'Ritardo {delay} s',
      addMood: 'Atmosfera',
      addElement: 'Elemento',
      addJukebox: 'Traccia del Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Tutti i suoni',
      pickOne: 'Un suono a caso',
      toEffect: 'Rendi effetto',
      toBackground: 'Rendi musica',
      addTrigger: 'Aggiungi trigger',
      macro: 'Crea una macro',
      rename: 'Rinomina',
      delete: 'Elimina',
      turnOn: 'Attiva',
      turnOff: 'Disattiva',
      test: 'Prova',
      changePlaylist: 'Cambia playlist',
      chance: 'Probabilità {chance}%',
      cooldown: 'Attesa {cooldown} s',
      thisPage: 'Solo questa pagina',
      anyPage: 'Ogni pagina',
      editBoard: 'Modifica soundboard',
      newGroup: 'Nuovo gruppo',
      addPlaylist: 'Aggiungi playlist',
      addSounds: 'Aggiungi suoni',
      allSounds: 'Tutti',
      back: 'Indietro',
      export: 'Esporta',
      import: 'Importa',
    },
    board: {
      subtitle: 'Solo il GM può vedere questa dispensa',
      open: 'Apri la dispensa Soundboard',
      background: 'Musica',
      effect: 'Effetti',
      empty: 'Non c’è ancora niente da riprodurre. Crea prima una playlist.',
      none: 'Non hai ancora gruppi, quindi la dispensa mostra tutte le playlist. Crea un gruppo per scegliere tu i pulsanti.',
      noButtons: 'Questo gruppo non ha ancora pulsanti.',
      chooseSounds: 'Aggiungi suoni da **{name}** a **{group}**:',
    },
    transfer: {
      open: 'Apri la dispensa',
      exported:
        'Le tue playlist, i trigger e i gruppi della soundboard sono in una dispensa, pronti per un’altra partita.',
      tied: 'Trigger esclusi perché legati a un token o a una porta di questa partita: {count}.',
      exportBody:
        'Per usare tutto questo in un’altra partita, copia l’intero testo qui sotto. Nell’altra partita, digita !scenescore import, incolla il testo nella dispensa che viene creata, salvala e fai clic su Importa.',
      importBody:
        'Sostituisci questo testo con quello della dispensa SceneScore - Export dell’altra partita. Salva la dispensa, poi fai clic su Importa in chat.',
      paste:
        'Incolla il testo della dispensa SceneScore - Export dell’altra partita nella dispensa di importazione e salvala. Poi fai clic su Importa.',
      imported:
        'Playlist aggiunte: {playlists}. Trigger: {triggers}. Gruppi della soundboard: {groups}.',
      same: 'Già presenti, quindi non aggiunti di nuovo: {count}.',
      left: 'Esclusi perché questa partita non ha la pagina, il personaggio o la traccia:',
    },
    ask: {
      channel: 'Canale',
      name: 'Nome',
      nameOptional: 'Nome (facoltativo)',
      volume: 'Volume, da 0 a 100',
      syrinscapeId: 'Numero ID di Syrinscape',
      track: 'Traccia del Jukebox',
      youtube: 'Link a un video o a una playlist di YouTube',
      playlist: 'Playlist',
      tokenName: 'Nome del token',
      damage: 'Danni minimi in un colpo solo',
      text: 'Parole da riconoscere',
      chance: 'Probabilità che parta, da 1 a 100',
      cooldown: 'Secondi prima che possa ripartire',
      bar: 'Quale barra del token contiene i punti ferita?',
      link: 'Link dei giocatori fornito da Syrinscape',
      delete: 'Eliminare {name} e i suoi trigger?',
      deleteGroup: 'Eliminare il gruppo {name}?',
      delay: 'Secondi di attesa prima che parta',
      language: 'Lingua',
    },
    values: {
      on: 'Attivo',
      off: 'Disattivo',
      yes: 'Sì',
      no: 'No',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Lingua', desc: 'La lingua delle schede e delle dispense.' },
      hpBar: {
        label: 'Barra del token con i punti ferita',
        desc: 'La barra controllata dai trigger per 0 PF, cure e danni: 1, 2 o 3.',
      },
      cooldown: {
        label: 'Attesa prima che un trigger possa ripartire',
        desc: 'In secondi. Ogni trigger può anche avere la propria.',
      },
      hiddenTokens: {
        label: 'Considera anche i token sul livello GM',
        desc: 'Disattivo all’inizio, così un suono non tradisce un’imboscata.',
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: 'Una breve scheda per il GM a ogni avvio della sandbox API.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Estensione: **connessa** ({version})',
      notConnected: 'Estensione: **non connessa**',
      linkSet: 'Il link dei giocatori è impostato.',
      linkNotSet:
        'Il link dei giocatori non è impostato, quindi i giocatori non possono sentire Syrinscape.',
      counts: 'Playlist: {playlists}. Trigger attivi: {triggers}.',
      problem: 'Ultimo problema: {problem}',
    },
    link: {
      join: '**Audio di questa partita.** Con l’estensione SceneScore, fai clic sul suo pulsante Join audio (unisciti all’audio). Senza, {open} e fai clic al suo interno una volta.',
      open: 'apri il lettore',
      removed:
        'Il link dei giocatori è stato rimosso da questa partita. I giocatori che lo hanno già possono ancora usarlo.',
    },
    tube: {
      playing: 'In riproduzione: {video}',
      stopped: 'Il video si è fermato.',
      volume: 'Volume del video: {volume}%',
    },
    macro: {
      made: 'La macro **{name}** è nella tua collezione.',
    },
    help: {
      menu: 'Apri il menu.',
      play: 'Avvia o ferma una playlist, tramite nome o ID.',
      auto: 'Restituisci la musica ai trigger.',
      stopall: 'Ferma tutto.',
      pause: 'Metti in pausa o riprendi i trigger.',
      volume:
        'Imposta il volume di Syrinscape, del Jukebox o di YouTube per tutti, oppure alzalo o abbassalo. Senza altro dopo, il comando apre la scheda Volume.',
      playlists: 'Mostra l’elenco delle playlist.',
      new: 'Crea una playlist di musica di sottofondo o di effetti.',
      addSyrinscape: 'Aggiungi un’atmosfera o un elemento di Syrinscape a una playlist.',
      addJukebox: 'Aggiungi una traccia del Jukebox a una playlist.',
      addYoutube: 'Aggiungi un video o una playlist di YouTube a una playlist.',
      sound: 'Modifica un suono di una playlist. Il ritardo è in secondi.',
      triggers: 'Mostra l’elenco dei trigger, o aggiungine uno.',
      board: 'Scegli i pulsanti della dispensa Soundboard.',
      press: 'Avvia o ferma una playlist o uno dei suoi suoni. Per le macro e la soundboard.',
      export: 'Metti le playlist, i trigger e la soundboard in una dispensa, per un’altra partita.',
      import: 'Aggiungi ciò che un’altra partita ha esportato.',
      handouts: 'Riscrivi le dispense Aiuto e Soundboard.',
      link: 'Salva il link di Syrinscape dei giocatori e inviaglielo, oppure rimuovilo.',
      status: 'Mostra se l’estensione è connessa.',
      set: 'Apri le impostazioni, o modificane una.',
      help: 'Mostra questo elenco di comandi.',
    },
    failures: {
      'http-401':
        'Syrinscape non ha accettato il tuo token di accesso. Controllalo nelle opzioni dell’estensione.',
      'http-403': 'Syrinscape ha rifiutato. Forse il tuo abbonamento non include questo suono.',
      'http-404': 'Syrinscape non ha nessun suono con quell’ID.',
      'no-token':
        'Aggiungi prima il tuo token di accesso di Syrinscape nelle opzioni dell’estensione.',
      timeout: 'Syrinscape non ha risposto in tempo.',
      network: 'Impossibile raggiungere Syrinscape.',
      late: 'La richiesta è arrivata troppo tardi, quindi il suono non è partito.',
      other: 'Non ha funzionato ({reason}).',
    },
    errors: {
      gmOnly: 'Solo il GM può usare i comandi di SceneScore.',
      unknownCommand: 'Comando SceneScore sconosciuto: {command}',
      noPlaylist: 'Non c’è nessuna playlist chiamata «{name}».',
      emptyPlaylist: 'La playlist «{name}» non ha ancora suoni.',
      noSound: 'Quel suono non è più nella playlist.',
      noTrigger: 'Quel trigger non esiste più.',
      unknownTrigger: 'Quel tipo di trigger non esiste.',
      notConnected:
        'L’estensione SceneScore non è connessa, quindi Syrinscape non può riprodurre nulla. Installala, poi ricarica questa pagina.',
      newUsage: 'Per creare una playlist, usa: new background o new effect, poi un nome.',
      addUsage:
        'Per aggiungere un suono, usa: add, l’ID della playlist, poi mood, element, jukebox o youtube.',
      nameUsed: 'C’è già una playlist chiamata «{name}».',
      badValue: '«{value}» non si può usare lì.',
      badSetting: 'Impossibile impostare {key} su «{value}».',
      badSyrinscapeId: 'Non è un ID di Syrinscape. È un numero, per esempio 1234.',
      badYoutube: 'Non è un link a un video o a una playlist di YouTube.',
      badLink: 'Non è un link dei giocatori di Syrinscape. Finisce con /player/.',
      noLink:
        'Il link dei giocatori non è ancora impostato. Copialo dall’Online Player di Syrinscape.',
      noTrack:
        'In questa partita non c’è nessuna traccia del Jukebox chiamata «{title}». I Mod vedono solo le tracce aggiunte alla partita.',
      soundUsed: 'Quel suono è già in questa playlist.',
      oneMood:
        'Syrinscape riproduce una sola atmosfera alla volta, quindi una playlist che riproduce tutto può contenerne solo una.',
      oneYoutube:
        'Si può riprodurre un solo contenuto di YouTube alla volta, quindi una playlist che riproduce tutto può contenerne solo uno.',
      tooManyPlaylists: 'Una partita può contenere al massimo {max} playlist.',
      tooManySounds: 'Una playlist può contenere al massimo {max} suoni.',
      tooManySoundsInAll:
        'Le playlist di una partita possono contenere al massimo {max} suoni in totale.',
      tooManyTriggers: 'Una partita può contenere al massimo {max} trigger.',
      tooManyGroups: 'La soundboard può contenere al massimo {max} gruppi.',
      tooManyButtons: 'Un gruppo della soundboard può contenere al massimo {max} pulsanti.',
      noGroup: 'Quel gruppo della soundboard non esiste più.',
      needsPage:
        'Quel trigger ha bisogno di una pagina. Vai alla pagina, poi scegli Questa pagina.',
      needsText: 'Quel trigger ha bisogno di parole da riconoscere.',
      noDoor: 'Prima apri o chiudi la porta, poi aggiungi il trigger.',
      selectToken: 'Seleziona prima il token della creatura, poi fai di nuovo clic sul pulsante.',
      selectArea: 'Seleziona prima il token che segna l’area, poi fai di nuovo clic sul pulsante.',
      internal: 'Qualcosa è andato storto in SceneScore. I dettagli sono nella console API.',
    },
    handout: {
      open: 'Apri la dispensa di Aiuto',
      subtitle: 'Musica e suoni in base a ciò che succede nella tua partita',
      columns: {
        command: 'Comando',
        does: 'Che cosa fa',
        key: 'Chiave',
        setting: 'Impostazione',
        code: 'Codice',
        language: 'Lingua',
        native: 'Nome nativo',
        trigger: 'Trigger',
        when: 'Quando parte',
        kind: 'Tipo',
        default: 'Predefinito',
      },
      overview: {
        heading: 'Che cos’è',
        body: 'SceneScore riproduce musica ed effetti sonori in base a ciò che succede nella tua partita, per esempio quando i giocatori passano a una pagina, inizia un combattimento o una creatura scende a 0 PF. Tu raccogli i suoni in playlist, poi scegli che cosa avvia ciascuna.',
        needs:
          'Per le tracce del Jukebox di Roll20 basta questo Mod. Per Syrinscape e YouTube serve anche l’estensione per browser SceneScore for Roll20, e per Syrinscape serve un tuo account Syrinscape.',
      },
      start: {
        heading: 'Per iniziare',
        steps: [
          'Per Syrinscape o YouTube, installa l’estensione SceneScore for Roll20, poi riapri questa partita.',
          'Fai clic sul pulsante SceneScore in cima alla barra laterale di Roll20 e accetta l’avviso.',
          'Per Syrinscape, apri le opzioni dell’estensione e salva lì il tuo token di accesso di Syrinscape. Non inserire mai quel token in Roll20.',
          'Nella scheda Audio del pannello, fai clic su Join audio (unisciti all’audio) per sentire anche tu il suono.',
          'Crea una playlist, aggiungi dei suoni, poi aggiungi un trigger che la avvii. Usa il pannello dell’estensione, oppure apri il menu in chat digitando !scenescore.',
        ],
      },
      players: {
        heading: 'Che cosa serve ai giocatori',
        body: 'I giocatori sentono le tracce del Jukebox come al solito. Per Syrinscape, invia loro una volta il link dei giocatori: fai clic su Send the link to players (invia il link ai giocatori) nella scheda Audio del pannello, o su Link dei giocatori nel menu.',
        points: [
          'Con l’estensione, i giocatori fanno clic una volta su Join audio (unisciti all’audio) e sentono tutto dentro Roll20. Non servono token di accesso né impostazioni.',
          'Senza l’estensione, fanno clic sul link in chat, che apre il lettore di Syrinscape in un’altra scheda del browser. I video di YouTube compaiono come link in chat.',
          'Ogni giocatore può regolare il proprio volume senza cambiare quello degli altri.',
        ],
      },
      playlists: {
        heading: 'Playlist',
        body: 'Una playlist è un piccolo insieme di suoni. Può mescolare atmosfere ed elementi di Syrinscape, tracce del Jukebox e YouTube.',
        points: [
          'La musica di sottofondo riproduce una playlist alla volta e si ferma quando finisce il suo trigger. Gli effetti si sovrappongono alla musica.',
          'Ogni suono ha il proprio volume e può andare in loop o partire una volta sola. Anche l’intera playlist ha un volume.',
          'Ogni suono ha un canale: Musica, Atmosfera, Effetti o Voce. Nell’estensione SceneScore, ogni ascoltatore può regolare il volume di ciascun canale solo per sé.',
          '«Volume», nel menu, imposta separatamente il volume di Syrinscape, del Jukebox e di YouTube per tutti. Il volume del Jukebox riguarda solo le tracce avviate da SceneScore.',
          'Un ritardo fa partire un suono qualche secondo dopo il resto della playlist, come il tuono dopo il fulmine.',
          'Una playlist può riprodurre tutti i suoi suoni, o uno a caso.',
          'Syrinscape ripete da solo atmosfere, musica e SFX finché non vengono fermati, quindi «Una volta» non ha effetto su di essi.',
          'Si possono riprodurre una sola atmosfera di Syrinscape e un solo video di YouTube alla volta.',
        ],
        limits: 'Una partita può contenere fino a {playlists} playlist di {sounds} suoni ciascuna.',
      },
      triggers: {
        heading: 'Trigger',
        body: 'Un trigger avvia una playlist quando succede qualcosa. Se più di uno richiede la musica di sottofondo, vince il primo di questo elenco: la tua scelta, il turno di una creatura, il combattimento, un’area, la pagina di un gruppo diviso, la pagina dei giocatori. Quando finisce, subentra il successivo.',
        points: [
          'I trigger di pagina usano la pagina che stai guardando quando li aggiungi, non quella dei giocatori.',
          'Per un’area, mettici sopra un token, selezionalo, poi aggiungi il trigger. Il token può essere su qualsiasi livello.',
          'Un’area suona solo mentre i giocatori, o un giocatore separato dagli altri, sono sulla sua pagina.',
          'Per una porta specifica, prima aprila o chiudila, poi scegli l’opzione dell’ultima porta.',
          'I token sul livello GM non avviano nulla, a meno che tu non lo attivi nelle Impostazioni.',
          'Danni, cure e 0 PF seguono la barra del token scelta nelle Impostazioni.',
          '«Metti in pausa i trigger» li ferma tutti. Le playlist che avvii tu funzionano comunque.',
          'Dopo «Ferma tutto», un trigger resta in silenzio finché non scatta di nuovo. «Torna ai trigger» riproduce ciò che la partita richiede in quel momento.',
        ],
        lasting: 'Continuo',
        moment: 'Istantaneo',
        kinds:
          'Un trigger continuo riproduce musica di sottofondo finché dura la situazione. Uno istantaneo risponde a qualcosa che succede una volta sola.',
        options:
          'Ogni trigger può anche avere una probabilità di partire, un’attesa prima di poter ripartire e una sola pagina in cui funziona. Una partita può contenere fino a {triggers} trigger, e in un secondo possono partire al massimo {effects} effetti.',
        when: {
          page: 'Suona finché i giocatori sono sulla pagina',
          split: 'Suona finché sulla pagina c’è un giocatore separato dagli altri',
          combat: 'Suona finché l’ordine dei turni è aperto, su qualsiasi pagina o su una sola',
          turn: 'Suona durante il turno di un token, di un nome, dei personaggi dei giocatori o di tutti gli altri',
          area: 'Suona finché un token è dentro l’area segnata da un altro token',
          round: 'L’ordine dei turni torna alla prima creatura, o un contatore dei round aumenta',
          death: 'I punti ferita di un token scendono a 0',
          revive: 'I punti ferita di un token risalgono da 0',
          damage: 'Un token perde in un colpo solo almeno la quantità che scegli',
          crit: 'Un d20 valido per il tiro fa 20',
          fumble: 'Un d20 valido per il tiro fa 1',
          text: 'Un messaggio pubblico o un tiro contiene le parole che hai scelto',
          leave: 'Un token lascia l’area',
          door: 'Si apre o si chiude una porta qualsiasi, o una specifica',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'La dispensa SceneScore - Soundboard ha un pulsante per ogni playlist. Per scegliere tu i pulsanti, digita !scenescore board e crea gruppi di playlist e singoli suoni. Se qualcosa suona di continuo, un altro clic sul suo pulsante lo ferma.',
      },
      panel: {
        heading: 'Il pannello dell’estensione',
        points: [
          'Mostra che cosa è in riproduzione, con un pulsante per fermare ogni suono, e contiene le tue playlist e i tuoi trigger.',
          'Nella scheda Audio puoi agganciarlo accanto alla barra laterale, o spostare il suo pulsante in cima o in fondo alla barra o sopra la mappa.',
          'Il lettore di Syrinscape resta nascosto. Show Syrinscape’s player (mostra il lettore) lo apre, per vedere i suoi avvisi e scegliere tra altoparlanti e cuffie.',
          'Le regole di YouTube impongono che i suoi video restino visibili, quindi ogni video ha un piccolo riquadro tutto suo. Puoi spostarlo e ridimensionarlo.',
        ],
      },
      transfer: {
        heading: 'Usare le tue playlist in un’altra partita',
        steps: [
          'In questa partita, digita !scenescore export. Apri la dispensa che viene creata e copiane il testo.',
          'Nell’altra partita, digita !scenescore import. Incolla il testo nella dispensa che viene creata e salvala.',
          'Fai clic su Importa nella scheda in chat.',
        ],
        body: 'L’importazione aggiunge soltanto: non modifica e non elimina nulla. Pagine, personaggi e tracce del Jukebox vengono trovati per nome. I trigger per un token, un’area o una porta specifica non vengono esportati.',
      },
      trouble: {
        heading: 'Se non senti nulla',
        points: [
          'Digita !scenescore status. Mostra se l’estensione è connessa e qual è stato l’ultimo problema.',
          'Controlla di aver fatto clic su Join audio (unisciti all’audio) e che l’audio della scheda del browser non sia disattivato.',
          'Se il pannello dice che Syrinscape non si è avviato, fai clic una volta dentro il suo lettore.',
          'Se l’estensione non è connessa, ricarica la partita.',
          'Alcuni video di YouTube non si possono riprodurre su altri siti, e alcuni mostrano prima la pubblicità.',
          'Vedi ancora la pubblicità con YouTube Premium? Forse il browser blocca i cookie di terze parti, quindi YouTube non può sapere che hai effettuato l’accesso. Accedi a YouTube nello stesso browser, poi consenti i cookie di terze parti per app.roll20.net nelle impostazioni del browser.',
        ],
      },
      privacy: {
        heading: 'Privacy',
        body: 'Il tuo token di accesso di Syrinscape resta nell’estensione per browser e viene inviato solo a Syrinscape. Questo Mod salva in questa partita le playlist, i trigger e il link dei giocatori, ma mai il token di accesso.',
        youtube:
          'Quando parte un suono, Syrinscape o YouTube possono vedere l’indirizzo IP di chi ascolta, come sui loro siti. I video di YouTube sono soggetti a questi termini:',
      },
      authors: {
        heading: 'Per gli autori di Mod',
        body: 'Gli altri Mod possono avviare le playlist per nome o ID. Ogni chiamata restituisce false quando la playlist non esiste, tranne stopAll, che non restituisce nulla.',
        ready:
          'Finché Roll20 non ha finito di caricarsi, play e stop restituiscono false. Gli altri Mod possono anche inviare i comandi di SceneScore con sendChat.',
      },
      commands: {
        heading: 'Comandi',
        body: 'Solo il GM può usare questi comandi.',
      },
      settings: {
        heading: 'Impostazioni',
        body: '«{language}» e «{ready}» si possono impostare anche nella pagina del Mod, nella schermata API Scripts.',
      },
      languages: {
        heading: 'Lingue',
        body: 'Fai clic su un codice per cambiare la lingua delle schede e delle dispense.',
        panel: 'Il pannello dell’estensione per browser è solo in inglese.',
      },
      credits: {
        heading: 'Riconoscimenti',
        unofficial:
          'SceneScore non è ufficiale. Non è realizzato né supportato da Roll20, Syrinscape o YouTube.',
      },
    },
  };

  const TRANSLATION$a = {
    titles: {
      menu: 'SceneScore',
      playlists: 'プレイリスト',
      triggers: 'トリガー',
      trigger: 'トリガー',
      newTrigger: '新しいトリガー',
      settings: 'SceneScore の設定',
      status: 'SceneScore の状態',
      help: 'SceneScore のコマンド',
      link: 'プレイヤー用リンク',
      board: 'サウンドボード',
      export: 'SceneScore のエクスポート',
      import: 'SceneScore のインポート',
      volume: '音量',
    },
    welcome: {
      body: '**SceneScore {version}** をインストールしました。プレイリストを作り、それを再生するトリガーを追加してください。Jukebox のトラックはすぐに再生できます。Syrinscape と YouTube には、ブラウザー拡張機能 SceneScore for Roll20 が必要です。',
    },
    ready: {
      body: '**SceneScore {version}** の準備ができました。',
      hint: 'API サンドボックスの起動時に毎回短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    menu: {
      music: '音楽：**{name}**',
      musicManual: '音楽：**{name}**（手動で選択）',
      noMusic: 'BGM は流れていません。',
      effects: '効果音：{names}',
      paused: 'トリガーは一時停止中です。自分で再生するプレイリストは使えます。',
      noExtension: '拡張機能が接続されていないため、Syrinscape のサウンドは再生できません。',
    },
    playlists: {
      none: 'プレイリストはまだありません。',
      empty: 'このプレイリストにはまだサウンドがありません。',
      background: '**BGM**',
      effect: '**効果音**',
      kinds:
        'BGM は一度に 1 つのプレイリストだけが流れ、トリガーが終わると止まります。効果音は BGM に重ねて再生されます。',
      add: '**サウンドを追加**',
      whole: '**プレイリスト全体**',
    },
    volumes: {
      body: '全員に聞こえる音量を、音源ごとに設定します。Jukebox の音量は、SceneScore が再生するトラックだけに適用されます。',
    },
    sources: {
      mood: 'Syrinscape のムード',
      element: 'Syrinscape のエレメント',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape の音量',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: '音楽',
      ambience: '環境音',
      effects: '効果音',
      voice: '音声',
    },
    names: {
      video: 'YouTube の動画',
      list: 'YouTube のプレイリスト',
    },
    triggerKinds: {
      page: 'プレイヤーがページにいる',
      split: '別行動の仲間がページにいる',
      combat: 'ターントラッカー表示中',
      turn: 'クリーチャーのターン',
      area: 'トークンがエリア内にいる',
      round: '新しいラウンド',
      death: 'HP が 0 になる',
      revive: 'HP 0 から回復',
      damage: 'ダメージを受ける',
      crit: 'ナチュラル 20',
      fumble: 'ナチュラル 1',
      text: 'チャットの言葉',
      leave: 'トークンがエリアを出る',
      door: 'ドア',
    },
    who: {
      any: '全員',
      players: 'プレイヤーのキャラクター',
      others: 'それ以外',
      anyRolls: '全員',
      playersRolls: 'プレイヤー',
      othersRolls: 'GM',
    },
    triggers: {
      none: 'トリガーはまだありません。',
      needPlaylist: '先にプレイリストを作ってください。トリガーはプレイリストを再生するものです。',
      plays: '**{name}** を再生',
      chooseKind: '何をきっかけに再生しますか？',
      choosePlaylist: '**{kind}**：どのプレイリストを再生しますか？',
      chooseWhat: '**{kind}**：**{name}** を再生します。1 つ選んでください：',
      pageHint: 'プレイヤーがいるページではなく、あなたが今見ているページが対象です。',
      splitHint:
        'あなたが今見ているページが対象です。ほかの仲間と別のページに移されたプレイヤーがそこにいる間、再生されます。',
      areaHint:
        '先に、エリアの目印になるトークンを選択してください。どのレイヤーにあっても構いません。',
      doorHint:
        '特定のドアにするには、先にそのドアを開けるか閉めてください。Mod には、どのドアが選択されているかがわかりません。',
      textHint:
        '誰かの公開チャットやロールにこの言葉が含まれていると再生されます。呪文の名前などに使えます。',
      onPage: '{page} のみ',
      damageDetail: '{amount} 以上、{who}',
      textDetail: '「{text}」',
      opensAny: 'いずれかのドアが開く',
      closesAny: 'いずれかのドアが閉まる',
      eitherAny: 'いずれかのドアが開閉する',
      opensOne: '特定のドアが開く',
      closesOne: '特定のドアが閉まる',
      eitherOne: '特定のドアが開閉する',
      deletedPage: '削除されたページ',
      deletedToken: '削除されたキャラクター',
      oneToken: '特定のトークン',
    },
    choices: {
      selected: '選択中のトークン',
      byName: '名前で指定',
      players: 'プレイヤー',
      others: 'それ以外',
      any: '全員',
      anyPage: 'すべてのページ',
      thisPage: 'このページ',
      text: '言葉を入力',
      doorOpens: 'どれかが開く',
      doorCloses: 'どれかが閉まる',
      lastOpens: '最後のドアが開く',
      lastCloses: '最後のドアが閉まる',
    },
    buttons: {
      menu: 'メニュー',
      play: '再生',
      stop: '停止',
      stopall: 'すべて停止',
      pause: 'トリガー停止',
      resume: 'トリガー再開',
      auto: 'トリガーに戻す',
      playlists: 'プレイリスト',
      triggers: 'トリガー',
      board: 'サウンドボード',
      link: 'プレイヤー用リンク',
      status: '状態',
      settings: '設定',
      help: 'ヘルプ',
      hideReady: '起動時に非表示',
      edit: '編集',
      on: 'オン',
      off: 'オフ',
      newBackground: '音楽を作成',
      newEffect: '効果音を作成',
      percent: '{volume}%',
      volume: '音量 {volume}%',
      loops: 'ループ',
      once: '1 回だけ',
      remove: '削除',
      delay: '遅延 {delay} 秒',
      addMood: 'ムード',
      addElement: 'エレメント',
      addJukebox: 'Jukebox の曲',
      addYoutube: 'YouTube',
      pickAll: 'すべて再生',
      pickOne: 'ランダムに 1 つ',
      toEffect: '効果音にする',
      toBackground: '音楽にする',
      addTrigger: 'トリガー追加',
      macro: 'マクロ作成',
      rename: '名前を変更',
      delete: '削除',
      turnOn: 'オンにする',
      turnOff: 'オフにする',
      test: 'テスト',
      changePlaylist: 'リストを変更',
      chance: '確率 {chance}%',
      cooldown: '間隔 {cooldown} 秒',
      thisPage: 'このページのみ',
      anyPage: 'すべてのページ',
      editBoard: 'ボードを編集',
      newGroup: '新しいグループ',
      addPlaylist: 'リストを追加',
      addSounds: 'サウンド追加',
      allSounds: 'すべて',
      back: '戻る',
      export: 'エクスポート',
      import: 'インポート',
    },
    board: {
      subtitle: 'このハンドアウトは GM だけに見えます',
      open: 'サウンドボードのハンドアウトを開く',
      background: '音楽',
      effect: '効果音',
      empty: '再生できるものがまだありません。先にプレイリストを作ってください。',
      none: 'グループがまだないため、ハンドアウトにはすべてのプレイリストが表示されます。ボタンを自分で選ぶには、グループを作ってください。',
      noButtons: 'このグループにはまだボタンがありません。',
      chooseSounds: '**{name}** のサウンドを **{group}** に追加：',
    },
    transfer: {
      open: 'ハンドアウトを開く',
      exported:
        'プレイリスト、トリガー、サウンドボードのグループをハンドアウトに書き出しました。別のゲームで使えます。',
      tied: 'このゲームの特定のトークンやドア専用のため、含めなかったトリガー：{count}。',
      exportBody:
        '別のゲームで使うには、以下のテキストをすべてコピーします。別のゲームで !scenescore import と入力し、作成されたハンドアウトにテキストを貼り付けて保存してから、「インポート」をクリックしてください。',
      importBody:
        'このテキストを、別のゲームの SceneScore - Export ハンドアウトのテキストに置き換えてください。ハンドアウトを保存してから、チャットの「インポート」をクリックします。',
      paste:
        '別のゲームの SceneScore - Export ハンドアウトのテキストを、インポート用のハンドアウトに貼り付けて保存してください。その後、「インポート」をクリックします。',
      imported:
        '追加したプレイリスト：{playlists}。トリガー：{triggers}。サウンドボードのグループ：{groups}。',
      same: 'すでにあるため追加しなかったもの：{count}。',
      left: 'ページ、キャラクター、またはトラックがこのゲームにないため、追加しなかったもの：',
    },
    ask: {
      channel: 'チャンネル',
      name: '名前',
      nameOptional: '名前（省略可）',
      volume: '音量（0〜100）',
      syrinscapeId: 'Syrinscape の ID 番号',
      track: 'Jukebox のトラック',
      youtube: 'YouTube の動画またはプレイリストのリンク',
      playlist: 'プレイリスト',
      tokenName: 'トークンの名前',
      damage: '一度に受けるダメージの下限',
      text: '反応する言葉',
      chance: '再生される確率（1〜100）',
      cooldown: '再び再生できるまでの秒数',
      bar: 'ヒットポイントが入っているトークンのバーは？',
      link: 'Syrinscape のプレイヤー用リンク',
      delete: '{name} とそのトリガーを削除しますか？',
      deleteGroup: 'グループ {name} を削除しますか？',
      delay: '再生を始めるまでの秒数',
      language: '言語',
    },
    values: {
      on: 'オン',
      off: 'オフ',
      yes: 'はい',
      no: 'いいえ',
      seconds: '{value} 秒',
    },
    settings: {
      language: { label: '言語', desc: 'カードとハンドアウトの言語。' },
      hpBar: {
        label: 'ヒットポイントのトークンバー',
        desc: 'HP 0、回復、ダメージのトリガーが見るバー：1、2、3 のいずれか。',
      },
      cooldown: {
        label: 'トリガーが再び再生できるまでの間隔',
        desc: '秒単位。トリガーごとに設定することもできます。',
      },
      hiddenTokens: {
        label: 'GM レイヤーのトークンも対象にする',
        desc: '音で待ち伏せがばれないよう、初期設定ではオフです。',
      },
      showReadyMessage: {
        label: '起動時に準備完了メッセージを表示',
        desc: 'API サンドボックスの起動時に毎回、GM に短いカードを表示します。',
      },
    },
    status: {
      mod: 'Mod：**{version}**',
      connected: '拡張機能：**接続済み**（{version}）',
      notConnected: '拡張機能：**未接続**',
      linkSet: 'プレイヤー用リンクは設定済みです。',
      linkNotSet:
        'プレイヤー用リンクが設定されていないため、プレイヤーには Syrinscape の音が聞こえません。',
      counts: 'プレイリスト：{playlists}。オンのトリガー：{triggers}。',
      problem: '直近の問題：{problem}',
    },
    link: {
      join: '**このゲームの音声。** SceneScore 拡張機能がある場合は、Join audio（音声に参加）ボタンをクリックしてください。ない場合は、{open}、その中を 1 回クリックしてください。',
      open: 'プレーヤーを開いて',
      removed:
        'プレイヤー用リンクをこのゲームから削除しました。すでにリンクを受け取ったプレイヤーは引き続き使えます。',
    },
    tube: {
      playing: '再生中：{video}',
      stopped: '動画を停止しました。',
      volume: '動画の音量：{volume}%',
    },
    macro: {
      made: 'マクロ **{name}** をコレクションに追加しました。',
    },
    help: {
      menu: 'メニューを開きます。',
      play: '名前または ID で指定したプレイリストを再生または停止します。',
      auto: '音楽をトリガーに任せる状態に戻します。',
      stopall: 'すべて停止します。',
      pause: 'トリガーを一時停止または再開します。',
      volume:
        '全員に聞こえる Syrinscape、Jukebox、YouTube の音量を設定するか、指定した分だけ上げ下げします。コマンドだけを入力すると、「音量」カードを開きます。',
      playlists: 'プレイリストの一覧を表示します。',
      new: 'BGM または効果音のプレイリストを作ります。',
      addSyrinscape: 'Syrinscape のムードまたはエレメントをプレイリストに追加します。',
      addJukebox: 'Jukebox のトラックをプレイリストに追加します。',
      addYoutube: 'YouTube の動画やプレイリストを、このゲームのプレイリストに追加します。',
      sound: 'プレイリスト内のサウンドを 1 つ変更します。遅延は秒単位です。',
      triggers: 'トリガーの一覧を表示するか、トリガーを追加します。',
      board: 'サウンドボードのハンドアウトに並べるボタンを選びます。',
      press:
        'プレイリストまたはその中のサウンドを再生または停止します。マクロとサウンドボード用です。',
      export:
        '別のゲームで使えるよう、プレイリスト、トリガー、サウンドボードをハンドアウトに書き出します。',
      import: '別のゲームでエクスポートしたものを追加します。',
      handouts: 'ヘルプとサウンドボードのハンドアウトを作り直します。',
      link: 'Syrinscape のプレイヤー用リンクを保存してプレイヤーに送るか、リンクを削除します。',
      status: '拡張機能が接続されているかどうかを表示します。',
      set: '設定を開くか、設定を 1 つ変更します。',
      help: 'このコマンド一覧を表示します。',
    },
    failures: {
      'http-401':
        'Syrinscape が認証トークンを受け付けませんでした。拡張機能のオプションで確認してください。',
      'http-403':
        'Syrinscape に拒否されました。このサウンドは契約中のプランに含まれていない可能性があります。',
      'http-404': 'その ID のサウンドは Syrinscape にありません。',
      'no-token': '先に、拡張機能のオプションで Syrinscape の認証トークンを追加してください。',
      timeout: 'Syrinscape から時間内に応答がありませんでした。',
      network: 'Syrinscape に接続できませんでした。',
      late: '届くのが遅すぎたため、再生しませんでした。',
      other: 'うまくいきませんでした（{reason}）。',
    },
    errors: {
      gmOnly: 'SceneScore のコマンドは GM だけが使えます。',
      unknownCommand: '不明な SceneScore コマンド：{command}',
      noPlaylist: '「{name}」というプレイリストはありません。',
      emptyPlaylist: 'プレイリスト「{name}」にはまだサウンドがありません。',
      noSound: 'そのサウンドはもうプレイリストにありません。',
      noTrigger: 'そのトリガーはもうありません。',
      unknownTrigger: 'そのような種類のトリガーはありません。',
      notConnected:
        'SceneScore 拡張機能が接続されていないため、Syrinscape を再生できません。インストールしてから、このページを再読み込みしてください。',
      newUsage:
        'プレイリストを作るには、new background または new effect の後に名前を入力してください。',
      addUsage:
        'サウンドを追加するには、add、プレイリストの ID、続けて mood、element、jukebox、youtube のいずれかを入力してください。',
      nameUsed: '「{name}」というプレイリストはすでにあります。',
      badValue: 'そこに「{value}」は使えません。',
      badSetting: '{key} を「{value}」に設定できません。',
      badSyrinscapeId: 'それは Syrinscape の ID ではありません。ID は 1234 のような数字です。',
      badYoutube: 'それは YouTube の動画やプレイリストのリンクではありません。',
      badLink:
        'それは Syrinscape のプレイヤー用リンクではありません。リンクの末尾は /player/ です。',
      noLink:
        'プレイヤー用リンクがまだ設定されていません。Syrinscape の Online Player からコピーしてください。',
      noTrack:
        'このゲームには「{title}」という Jukebox のトラックがありません。Mod から見えるのは、ゲームに追加済みのトラックだけです。',
      soundUsed: 'そのサウンドはすでにこのプレイリストにあります。',
      oneMood:
        'Syrinscape が一度に再生できるムードは 1 つなので、すべて再生するプレイリストには 1 つしか入れられません。',
      oneYoutube:
        '一度に再生できる YouTube の項目は 1 つなので、すべて再生するプレイリストには 1 つしか入れられません。',
      tooManyPlaylists: '1 つのゲームに作れるプレイリストは {max} 個までです。',
      tooManySounds: '1 つのプレイリストに入れられるサウンドは {max} 個までです。',
      tooManySoundsInAll:
        '1 つのゲームのすべてのプレイリストに入れられるサウンドは、合計 {max} 個までです。',
      tooManyTriggers: '1 つのゲームに作れるトリガーは {max} 個までです。',
      tooManyGroups: 'サウンドボードに作れるグループは {max} 個までです。',
      tooManyButtons: 'サウンドボードの 1 グループに置けるボタンは {max} 個までです。',
      noGroup: 'そのサウンドボードのグループはもうありません。',
      needsPage:
        'そのトリガーにはページの指定が必要です。対象のページを表示してから「このページ」を選んでください。',
      needsText: 'そのトリガーには、反応する言葉が必要です。',
      noDoor: '先にドアを開けるか閉めてから、トリガーを追加してください。',
      selectToken:
        '先にクリーチャーのトークンを選択してから、もう一度ボタンをクリックしてください。',
      selectArea:
        '先にエリアの目印になるトークンを選択してから、もう一度ボタンをクリックしてください。',
      internal: 'SceneScore で問題が発生しました。詳細は API コンソールにあります。',
    },
    handout: {
      open: 'ヘルプのハンドアウトを開く',
      subtitle: 'ゲーム内の出来事に合わせて流れる音楽とサウンド',
      columns: {
        command: 'コマンド',
        does: '機能',
        key: 'キー',
        setting: '設定',
        code: 'コード',
        language: '言語',
        native: '現地語名',
        trigger: 'トリガー',
        when: '再生されるとき',
        kind: '種類',
        default: '初期設定',
      },
      overview: {
        heading: '概要',
        body: 'SceneScore は、プレイヤーがページに移動した、戦闘が始まった、クリーチャーの HP が 0 になったなど、ゲーム内の出来事に合わせて音楽や効果音を再生します。サウンドをプレイリストに入れ、それぞれのプレイリストを何をきっかけに再生するかを選びます。',
        needs:
          'Roll20 の Jukebox のトラックは、この Mod だけで使えます。Syrinscape と YouTube にはブラウザー拡張機能 SceneScore for Roll20 も必要です。Syrinscape にはさらに自分の Syrinscape アカウントが必要です。',
      },
      start: {
        heading: 'はじめに',
        steps: [
          'Syrinscape または YouTube を使う場合は、拡張機能 SceneScore for Roll20 をインストールしてから、このゲームを開き直します。',
          'Roll20 のサイドバー上部にある SceneScore ボタンをクリックし、表示される確認事項に同意します。',
          'Syrinscape を使う場合は、拡張機能のオプションを開き、Syrinscape の認証トークンを保存します。認証トークンは絶対に Roll20 に入力しないでください。',
          'Audio（音声）タブで Join audio（音声に参加）をクリックすると、自分にも音が聞こえるようになります。',
          'プレイリストを作ってサウンドを追加し、それを再生するトリガーを追加します。拡張機能のパネルを使うか、!scenescore と入力してチャットにメニューを開いてください。',
        ],
      },
      players: {
        heading: 'プレイヤーに必要なもの',
        body: 'Jukebox のトラックは、いつもどおりプレイヤーに聞こえます。Syrinscape を使う場合は、プレイヤー用リンクを一度だけ送ってください。パネルの Audio タブにある Send the link to players（プレイヤーにリンクを送る）か、メニューの「プレイヤー用リンク」をクリックします。',
        points: [
          '拡張機能がある場合、プレイヤーは Join audio を 1 回クリックするだけで、すべての音を Roll20 の中で聞けます。認証トークンも設定も必要ありません。',
          '拡張機能がない場合は、チャットのリンクをクリックすると、Syrinscape のプレーヤーが別のタブで開きます。YouTube の動画はチャットにリンクで表示されます。',
          '音量はプレイヤーごとに調整でき、ほかの人の音量には影響しません。',
        ],
      },
      playlists: {
        heading: 'プレイリスト',
        body: 'プレイリストは、サウンドを集めた小さなセットです。Syrinscape のムードとエレメント、Jukebox のトラック、YouTube を組み合わせられます。',
        points: [
          'BGM は一度に 1 つのプレイリストだけが流れ、トリガーが終わると止まります。効果音は BGM に重ねて再生されます。',
          'サウンドごとに音量があり、ループするか 1 回だけ再生するかを選べます。プレイリスト全体の音量もあります。',
          'サウンドごとにチャンネル（音楽、環境音、効果音、音声）があります。SceneScore 拡張機能では、聞く人それぞれが、自分に聞こえる各チャンネルの音量を設定できます。',
          'メニューの「音量」では、全員に聞こえる Syrinscape、Jukebox、YouTube の音量をそれぞれ設定できます。Jukebox の音量は、SceneScore が再生するトラックだけに適用されます。',
          '遅延を使うと、稲妻の後の雷鳴のように、プレイリストのほかの音より数秒遅れてサウンドを始められます。',
          'プレイリストは、すべてのサウンドを再生することも、ランダムに 1 つだけ再生することもできます。',
          'Syrinscape のムード、音楽、SFX は、停止するまで自動で繰り返されます。そのため「1 回だけ」にしても効果はありません。',
          '一度に再生できるのは、Syrinscape のムード 1 つと YouTube の動画 1 つだけです。',
        ],
        limits:
          '1 つのゲームに作れるプレイリストは {playlists} 個まで、1 つのプレイリストに入れられるサウンドは {sounds} 個までです。',
      },
      triggers: {
        heading: 'トリガー',
        body: 'トリガーは、何かが起きたときにプレイリストを再生します。複数のトリガーが BGM を流そうとした場合は、次の順で先にあるものが優先されます：自分で選んだもの、クリーチャーのターン、戦闘、エリア、別行動の仲間がいるページ、プレイヤーのページ。それが終わると、次のものに切り替わります。',
        points: [
          'ページのトリガーは、プレイヤーがいるページではなく、追加するときにあなたが見ているページを対象にします。',
          'エリアを指定するには、その上にトークンを置いて選択し、トリガーを追加します。トークンはどのレイヤーにあっても構いません。',
          'エリアは、プレイヤーたち、またはほかの人と別に移動されたプレイヤーが、そのページにいる間だけ再生されます。',
          '特定のドアにするには、先にそのドアを開けるか閉めてから、「最後のドア」を選びます。',
          'GM レイヤーのトークンでは何も再生されません。再生したい場合は設定でオンにしてください。',
          'ダメージ、回復、HP 0 は、設定で選んだトークンのバーで判定されます。',
          '「トリガー停止」は、すべてのトリガーを一時停止します。自分で再生するプレイリストは使えます。',
          '「すべて停止」の後、トリガーは次にきっかけが起きるまで鳴りません。「トリガーに戻す」を使うと、今の状況に合ったものが再生されます。',
        ],
        lasting: '継続',
        moment: '単発',
        kinds:
          '継続トリガーは、その状況が続いている間 BGM を流します。単発トリガーは、その瞬間に一度だけ反応します。',
        options:
          'トリガーごとに、再生される確率、再び再生できるまでの間隔、対象にする 1 つのページも設定できます。1 つのゲームに作れるトリガーは {triggers} 個まで、1 秒間に再生を始められる効果音は {effects} 個までです。',
        when: {
          page: 'プレイヤーがそのページにいる間',
          split: 'ほかの仲間と別のページに移されたプレイヤーがそこにいる間',
          combat: 'ターントラッカーが開いている間（すべてのページ、または 1 つのページ）',
          turn: '選んだクリーチャーのターンの間（特定のトークン、名前、プレイヤー、それ以外）',
          area: '別のトークンが示すエリアの中にトークンがいる間',
          round: 'ターントラッカーが最初のクリーチャーに戻るか、ラウンドカウンターが増えたとき',
          death: 'トークンのヒットポイントが 0 になったとき',
          revive: 'トークンのヒットポイントが 0 から回復したとき',
          damage: 'トークンが、指定した値以上のヒットポイントを一度に失ったとき',
          crit: '判定に使われる d20 の出目が 20 のとき',
          fumble: '判定に使われる d20 の出目が 1 のとき',
          text: '公開チャットやロールに、指定した言葉が含まれているとき',
          leave: 'トークンがエリアを出たとき',
          door: 'いずれかのドア、または特定のドアが開閉したとき',
        },
      },
      board: {
        heading: 'サウンドボード',
        body: 'SceneScore - Soundboard ハンドアウトには、プレイリストごとのボタンがあります。ボタンを自分で選ぶには、!scenescore board と入力して、プレイリストや個別のサウンドのグループを作ります。流れ続けているもののボタンをクリックすると、停止します。',
      },
      panel: {
        heading: '拡張機能のパネル',
        points: [
          '再生中のものがサウンドごとの停止ボタン付きで表示され、プレイリストとトリガーもここにまとまっています。',
          'Audio タブでは、パネルをサイドバーの横に固定したり、パネルのボタンをサイドバーの上部や下部、マップの上に移動したりできます。',
          'Syrinscape のプレーヤーは普段は隠れています。お知らせを見たり、スピーカーやヘッドホンを選んだりするときは、Show Syrinscape’s player（プレーヤーを表示）で開きます。',
          'YouTube の規約では動画を見える状態にしておく必要があるため、動画は専用の小さな枠に表示されます。枠は移動もサイズ変更もできます。',
        ],
      },
      transfer: {
        heading: '別のゲームでプレイリストを使う',
        steps: [
          'このゲームで !scenescore export と入力します。作成されたハンドアウトを開き、テキストをコピーします。',
          '別のゲームで !scenescore import と入力します。作成されたハンドアウトにテキストを貼り付けて保存します。',
          'チャットのカードにある「インポート」をクリックします。',
        ],
        body: 'インポートは追加するだけで、何も変更も削除もしません。ページ、キャラクター、Jukebox のトラックは名前で照合されます。特定のトークン、エリア、ドアのトリガーはエクスポートされません。',
      },
      trouble: {
        heading: '何も聞こえないとき',
        points: [
          '!scenescore status と入力してください。拡張機能が接続されているかどうかと、直近の問題が表示されます。',
          'Join audio をクリックしたか、タブがミュートになっていないかを確認してください。',
          'Syrinscape がまだ開始していないとパネルに表示されたら、そのプレーヤーの中を 1 回クリックしてください。',
          '拡張機能が接続されていない場合は、ゲームを再読み込みしてください。',
          'YouTube の動画には、ほかのサイトで再生できないものや、最初に広告が流れるものがあります。',
          'YouTube Premium なのに広告が出る場合は、ブラウザーがサードパーティ Cookie をブロックしていて、ログイン中であることが YouTube に伝わっていないのかもしれません。同じブラウザーで YouTube にログインし、ブラウザーの設定で app.roll20.net のサードパーティ Cookie を許可してください。',
        ],
      },
      privacy: {
        heading: 'プライバシー',
        body: 'Syrinscape の認証トークンはブラウザー拡張機能の中に保存され、Syrinscape 以外には送信されません。この Mod がゲームに保存するのは、プレイリスト、トリガー、プレイヤー用リンクだけです。認証トークンを保存することはありません。',
        youtube:
          'サウンドの再生時には、それぞれのサイトを利用するときと同じように、聞いている人の IP アドレスが Syrinscape または YouTube に伝わります。YouTube の動画には次の規約が適用されます：',
      },
      authors: {
        heading: 'Mod 作者向け',
        body: 'ほかの Mod から、名前または ID でプレイリストを再生できます。該当するプレイリストがない場合、各呼び出しは false を返します。ただし stopAll は何も返しません。',
        ready:
          'Roll20 の読み込みが終わるまで、play と stop は false を返します。ほかの Mod から sendChat で SceneScore のコマンドを送ることもできます。',
      },
      commands: {
        heading: 'コマンド',
        body: 'これらのコマンドは GM だけが使えます。',
      },
      settings: {
        heading: '設定',
        body: '「{language}」と「{ready}」は、API Scripts 画面にあるこの Mod のページでも設定できます。',
      },
      languages: {
        heading: '言語',
        body: 'コードをクリックすると、カードとハンドアウトの言語が変わります。',
        panel: 'ブラウザー拡張機能のパネルは英語のみです。',
      },
      credits: {
        heading: 'クレジット',
        unofficial:
          'SceneScore は非公式の Mod です。Roll20、Syrinscape、YouTube が制作やサポートをしているものではありません。',
      },
    },
  };

  const TRANSLATION$9 = {
    titles: {
      menu: 'SceneScore',
      playlists: '재생목록',
      triggers: '트리거',
      trigger: '트리거',
      newTrigger: '새 트리거',
      settings: 'SceneScore 설정',
      status: 'SceneScore 상태',
      help: 'SceneScore 명령어',
      link: '플레이어용 링크',
      board: '사운드보드',
      export: 'SceneScore 내보내기',
      import: 'SceneScore 가져오기',
      volume: '음량',
    },
    welcome: {
      body: '**SceneScore {version}**이(가) 설치되었습니다. 재생목록을 만든 다음, 그 목록을 재생할 트리거를 추가하세요. Jukebox 트랙은 바로 재생됩니다. Syrinscape와 YouTube를 쓰려면 SceneScore for Roll20 브라우저 확장 프로그램이 필요합니다.',
    },
    ready: {
      body: '**SceneScore {version}** 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    menu: {
      music: '음악: **{name}**',
      musicManual: '음악: **{name}** (직접 선택)',
      noMusic: '배경 음악이 없습니다.',
      effects: '효과음: {names}',
      paused: '트리거가 일시 정지되었습니다. 직접 재생하는 재생목록은 그대로 쓸 수 있습니다.',
      noExtension: '확장 프로그램이 연결되어 있지 않아 Syrinscape 사운드를 재생할 수 없습니다.',
    },
    playlists: {
      none: '아직 재생목록이 없습니다.',
      empty: '이 재생목록에는 아직 사운드가 없습니다.',
      background: '**배경 음악**',
      effect: '**효과음**',
      kinds:
        '배경 음악은 한 번에 재생목록 하나만 재생되며, 트리거가 끝나면 멈춥니다. 효과음은 그 위에 겹쳐서 재생됩니다.',
      add: '**사운드 추가**',
      whole: '**재생목록 전체**',
    },
    volumes: {
      body: '모두에게 들리는 소스별 음량입니다. Jukebox 음량은 SceneScore가 재생하는 트랙에만 적용됩니다.',
    },
    sources: {
      mood: 'Syrinscape 무드',
      element: 'Syrinscape 엘리먼트',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape 음량',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: '음악',
      ambience: '환경음',
      effects: '효과음',
      voice: '음성',
    },
    names: {
      video: 'YouTube 동영상',
      list: 'YouTube 재생목록',
    },
    triggerKinds: {
      page: '플레이어가 페이지에 있음',
      split: '나뉜 파티가 페이지에 있음',
      combat: '턴 트래커 열림',
      turn: '크리처의 턴',
      area: '토큰이 구역 안에 있음',
      round: '새 라운드',
      death: 'HP가 0이 됨',
      revive: 'HP 0에서 회복',
      damage: '피해를 받음',
      crit: '자연 20',
      fumble: '자연 1',
      text: '채팅 문구',
      leave: '토큰이 구역을 벗어남',
      door: '문',
    },
    who: {
      any: '모두',
      players: '플레이어 캐릭터',
      others: '그 외 모두',
      anyRolls: '모두',
      playersRolls: '플레이어',
      othersRolls: 'GM',
    },
    triggers: {
      none: '아직 트리거가 없습니다.',
      needPlaylist: '먼저 재생목록을 만드세요. 트리거는 재생목록을 재생합니다.',
      plays: '**{name}** 재생',
      chooseKind: '언제 사운드를 재생할까요?',
      choosePlaylist: '**{kind}**: 어떤 재생목록을 재생할까요?',
      chooseWhat: '**{kind}**: **{name}** 재생. 하나를 고르세요:',
      pageHint: '플레이어가 있는 페이지가 아니라 지금 보고 있는 페이지를 뜻합니다.',
      splitHint:
        '지금 보고 있는 페이지를 뜻합니다. 일행과 따로 옮겨진 플레이어가 그 페이지에 있는 동안 재생됩니다.',
      areaHint: '먼저 구역을 표시하는 토큰을 선택하세요. 어느 레이어에 있어도 됩니다.',
      doorHint:
        '문 하나를 지정하려면 먼저 그 문을 열거나 닫으세요. Mod는 어떤 문을 선택했는지 알 수 없습니다.',
      textHint:
        '누군가의 공개 채팅 메시지나 굴림에 이 문구가 있으면 재생됩니다. 예를 들어 주문 이름을 넣을 수 있습니다.',
      onPage: '{page}에서만',
      damageDetail: '{amount} 이상, {who}',
      textDetail: '“{text}”',
      opensAny: '아무 문이나 열릴 때',
      closesAny: '아무 문이나 닫힐 때',
      eitherAny: '아무 문이나 열리거나 닫힐 때',
      opensOne: '특정 문이 열릴 때',
      closesOne: '특정 문이 닫힐 때',
      eitherOne: '특정 문이 열리거나 닫힐 때',
      deletedPage: '삭제된 페이지',
      deletedToken: '삭제된 캐릭터',
      oneToken: '특정 토큰',
    },
    choices: {
      selected: '선택한 토큰',
      byName: '이름으로',
      players: '플레이어',
      others: '그 외 모두',
      any: '모두',
      anyPage: '모든 페이지',
      thisPage: '이 페이지',
      text: '문구 입력',
      doorOpens: '아무 문 열림',
      doorCloses: '아무 문 닫힘',
      lastOpens: '마지막 문 열림',
      lastCloses: '마지막 문 닫힘',
    },
    buttons: {
      menu: '메뉴',
      play: '재생',
      stop: '정지',
      stopall: '모두 정지',
      pause: '트리거 일시 정지',
      resume: '트리거 재개',
      auto: '트리거로 복귀',
      playlists: '재생목록',
      triggers: '트리거',
      board: '사운드보드',
      link: '플레이어용 링크',
      status: '상태',
      settings: '설정',
      help: '도움말',
      hideReady: '시작 시 숨기기',
      edit: '편집',
      on: '켜짐',
      off: '꺼짐',
      newBackground: '새 음악',
      newEffect: '새 효과음',
      percent: '{volume}%',
      volume: '음량 {volume}%',
      loops: '반복',
      once: '한 번',
      remove: '삭제',
      delay: '지연 {delay}초',
      addMood: '무드',
      addElement: '엘리먼트',
      addJukebox: 'Jukebox 트랙',
      addYoutube: 'YouTube',
      pickAll: '모두 재생',
      pickOne: '무작위 하나 재생',
      toEffect: '효과음으로 변경',
      toBackground: '음악으로 변경',
      addTrigger: '트리거 추가',
      macro: '매크로 만들기',
      rename: '이름 변경',
      delete: '삭제',
      turnOn: '켜기',
      turnOff: '끄기',
      test: '테스트',
      changePlaylist: '재생목록 변경',
      chance: '확률 {chance}%',
      cooldown: '대기 {cooldown}초',
      thisPage: '이 페이지만',
      anyPage: '모든 페이지',
      editBoard: '보드 편집',
      newGroup: '새 그룹',
      addPlaylist: '재생목록 추가',
      addSounds: '사운드 추가',
      allSounds: '전부',
      back: '뒤로',
      export: '내보내기',
      import: '가져오기',
    },
    board: {
      subtitle: '이 핸드아웃은 GM만 볼 수 있습니다',
      open: '사운드보드 핸드아웃 열기',
      background: '음악',
      effect: '효과음',
      empty: '아직 재생할 것이 없습니다. 먼저 재생목록을 만드세요.',
      none: '아직 그룹이 없어서 핸드아웃에 모든 재생목록이 표시됩니다. 버튼을 직접 고르려면 그룹을 만드세요.',
      noButtons: '이 그룹에는 아직 버튼이 없습니다.',
      chooseSounds: '**{name}**의 사운드를 **{group}**에 추가:',
    },
    transfer: {
      open: '핸드아웃 열기',
      exported:
        '재생목록, 트리거, 사운드보드 그룹을 핸드아웃에 담았습니다. 이제 다른 게임에서 쓸 수 있습니다.',
      tied: '이 게임의 특정 토큰이나 문에 묶여 있어 제외한 트리거: {count}개.',
      exportBody:
        '다른 게임에서 쓰려면 아래 텍스트를 모두 복사하세요. 다른 게임에서 !scenescore import 명령어를 입력하고, 만들어진 핸드아웃에 텍스트를 붙여넣어 저장한 다음 가져오기를 클릭하세요.',
      importBody:
        '이 텍스트를 다른 게임의 SceneScore - Export 핸드아웃 텍스트로 바꾸세요. 핸드아웃을 저장한 다음 채팅에서 가져오기를 클릭하세요.',
      paste:
        '다른 게임의 SceneScore - Export 핸드아웃 텍스트를 가져오기용 핸드아웃에 붙여넣고 저장하세요. 그런 다음 가져오기를 클릭하세요.',
      imported:
        '추가한 재생목록: {playlists}개. 트리거: {triggers}개. 사운드보드 그룹: {groups}개.',
      same: '이미 있어서 다시 추가하지 않은 항목: {count}개.',
      left: '이 게임에 해당 페이지, 캐릭터 또는 트랙이 없어 제외한 항목:',
    },
    ask: {
      channel: '채널',
      name: '이름',
      nameOptional: '이름(선택 사항)',
      volume: '음량, 0~100',
      syrinscapeId: 'Syrinscape ID 번호',
      track: 'Jukebox 트랙',
      youtube: 'YouTube 동영상 또는 재생목록 링크',
      playlist: '재생목록',
      tokenName: '토큰 이름',
      damage: '한 번에 받는 최소 피해',
      text: '감지할 문구',
      chance: '재생될 확률, 1~100',
      cooldown: '다시 재생되기까지의 시간(초)',
      bar: 'HP가 들어 있는 토큰 막대는 무엇인가요?',
      link: 'Syrinscape의 플레이어용 링크',
      delete: '{name} 재생목록과 그 트리거를 삭제할까요?',
      deleteGroup: '{name} 그룹을 삭제할까요?',
      delay: '재생 전 기다릴 시간(초)',
      language: '언어',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
      yes: '예',
      no: '아니요',
      seconds: '{value}초',
    },
    settings: {
      language: { label: '언어', desc: '카드와 핸드아웃의 언어.' },
      hpBar: {
        label: 'HP가 들어 있는 토큰 막대',
        desc: 'HP 0, 회복, 피해 트리거가 확인하는 막대: 1, 2 또는 3.',
      },
      cooldown: {
        label: '트리거가 다시 재생되기까지의 대기 시간',
        desc: '초 단위입니다. 트리거마다 따로 정할 수도 있습니다.',
      },
      hiddenTokens: {
        label: 'GM 레이어의 토큰도 포함',
        desc: '소리 때문에 매복이 들통나지 않도록 기본적으로 꺼져 있습니다.',
      },
      showReadyMessage: {
        label: '시작 시 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 GM에게 짧은 카드를 보여 줍니다.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: '확장 프로그램: **연결됨** ({version})',
      notConnected: '확장 프로그램: **연결 안 됨**',
      linkSet: '플레이어용 링크가 설정되어 있습니다.',
      linkNotSet: '플레이어용 링크가 설정되지 않아 플레이어가 Syrinscape 소리를 들을 수 없습니다.',
      counts: '재생목록: {playlists}개. 켜진 트리거: {triggers}개.',
      problem: '최근 문제: {problem}',
    },
    link: {
      join: '**이 게임의 오디오.** SceneScore 확장 프로그램이 있으면 Join audio(오디오 참여) 버튼을 클릭하세요. 없으면 {open} 그 안을 한 번 클릭하세요.',
      open: '재생기를 열고',
      removed:
        '이 게임에서 플레이어용 링크를 제거했습니다. 이미 링크를 받은 플레이어는 계속 쓸 수 있습니다.',
    },
    tube: {
      playing: '재생 중: {video}',
      stopped: '동영상이 멈췄습니다.',
      volume: '동영상 음량: {volume}%',
    },
    macro: {
      made: '**{name}** 매크로가 컬렉션에 추가되었습니다.',
    },
    help: {
      menu: '메뉴를 엽니다.',
      play: '이름이나 ID로 재생목록을 재생하거나 정지합니다.',
      auto: '음악을 다시 트리거에 맡깁니다.',
      stopall: '모두 정지합니다.',
      pause: '트리거를 일시 정지하거나 재개합니다.',
      volume:
        '모두에게 들리는 Syrinscape, Jukebox, YouTube의 음량을 정하거나 일정량만큼 조절합니다. 명령어만 입력하면 음량 카드를 엽니다.',
      playlists: '재생목록을 모두 보여 줍니다.',
      new: '배경 음악이나 효과음 재생목록을 만듭니다.',
      addSyrinscape: 'Syrinscape 무드나 엘리먼트를 재생목록에 추가합니다.',
      addJukebox: 'Jukebox 트랙을 재생목록에 추가합니다.',
      addYoutube: 'YouTube 동영상이나 재생목록을 재생목록에 추가합니다.',
      sound: '재생목록의 사운드 하나를 변경합니다. 지연은 초 단위입니다.',
      triggers: '트리거를 모두 보여 주거나 하나를 추가합니다.',
      board: '사운드보드 핸드아웃의 버튼을 고릅니다.',
      press:
        '재생목록이나 그 안의 사운드 하나를 재생하거나 정지합니다. 매크로와 사운드보드용입니다.',
      export: '다른 게임에서 쓸 수 있도록 재생목록, 트리거, 사운드보드를 핸드아웃에 담습니다.',
      import: '다른 게임에서 내보낸 내용을 추가합니다.',
      handouts: '도움말과 사운드보드 핸드아웃을 다시 만듭니다.',
      link: '플레이어용 Syrinscape 링크를 저장해 플레이어에게 보내거나, 링크를 제거합니다.',
      status: '확장 프로그램이 연결되어 있는지 보여 줍니다.',
      set: '설정을 열거나 하나를 변경합니다.',
      help: '이 명령어 목록을 표시합니다.',
    },
    failures: {
      'http-401':
        'Syrinscape에서 인증 토큰을 받아들이지 않았습니다. 확장 프로그램 옵션에서 확인하세요.',
      'http-403': 'Syrinscape에서 거부했습니다. 구독에 이 사운드가 포함되어 있지 않을 수 있습니다.',
      'http-404': 'Syrinscape에 해당 ID의 사운드가 없습니다.',
      'no-token': '먼저 확장 프로그램 옵션에 Syrinscape 인증 토큰을 추가하세요.',
      timeout: 'Syrinscape가 제시간에 응답하지 않았습니다.',
      network: 'Syrinscape에 연결할 수 없습니다.',
      late: '너무 늦게 도착해서 재생하지 않았습니다.',
      other: '실패했습니다({reason}).',
    },
    errors: {
      gmOnly: 'SceneScore 명령어는 GM만 사용할 수 있습니다.',
      unknownCommand: '알 수 없는 SceneScore 명령어: {command}',
      noPlaylist: '"{name}" 재생목록이 없습니다.',
      emptyPlaylist: '"{name}" 재생목록에는 아직 사운드가 없습니다.',
      noSound: '그 사운드는 이제 재생목록에 없습니다.',
      noTrigger: '그 트리거는 더 이상 없습니다.',
      unknownTrigger: '그런 종류의 트리거는 없습니다.',
      notConnected:
        'SceneScore 확장 프로그램이 연결되어 있지 않아 Syrinscape를 재생할 수 없습니다. 설치한 다음 이 페이지를 새로 고치세요.',
      newUsage: '재생목록을 만들려면 new background 또는 new effect 다음에 이름을 입력하세요.',
      addUsage:
        '사운드를 추가하려면 add, 재생목록 ID, 그리고 mood, element, jukebox, youtube 중 하나를 차례로 입력하세요.',
      nameUsed: '"{name}" 재생목록이 이미 있습니다.',
      badValue: '거기에는 "{value}"을(를) 쓸 수 없습니다.',
      badSetting: '{key}을(를) "{value}"(으)로 설정할 수 없습니다.',
      badSyrinscapeId: 'Syrinscape ID가 아닙니다. ID는 1234 같은 숫자입니다.',
      badYoutube: 'YouTube 동영상이나 재생목록 링크가 아닙니다.',
      badLink: 'Syrinscape 플레이어용 링크가 아닙니다. 링크는 /player/로 끝납니다.',
      noLink:
        '아직 플레이어용 링크가 설정되지 않았습니다. Syrinscape의 Online Player에서 복사하세요.',
      noTrack:
        '이 게임에 "{title}" Jukebox 트랙이 없습니다. Mod는 게임에 추가된 트랙만 볼 수 있습니다.',
      soundUsed: '그 사운드는 이미 이 재생목록에 있습니다.',
      oneMood:
        'Syrinscape는 한 번에 무드 하나만 재생하므로, 모두 재생하는 재생목록에는 하나만 넣을 수 있습니다.',
      oneYoutube:
        'YouTube 항목은 한 번에 하나만 재생되므로, 모두 재생하는 재생목록에는 하나만 넣을 수 있습니다.',
      tooManyPlaylists: '한 게임에 재생목록은 최대 {max}개까지 만들 수 있습니다.',
      tooManySounds: '한 재생목록에 사운드는 최대 {max}개까지 넣을 수 있습니다.',
      tooManySoundsInAll:
        '한 게임의 모든 재생목록에 넣을 수 있는 사운드는 모두 합쳐 최대 {max}개입니다.',
      tooManyTriggers: '한 게임에 트리거는 최대 {max}개까지 만들 수 있습니다.',
      tooManyGroups: '사운드보드에 그룹은 최대 {max}개까지 만들 수 있습니다.',
      tooManyButtons: '사운드보드 그룹 하나에 버튼은 최대 {max}개까지 넣을 수 있습니다.',
      noGroup: '그 사운드보드 그룹은 더 이상 없습니다.',
      needsPage:
        '그 트리거에는 페이지가 필요합니다. 원하는 페이지로 이동한 다음 이 페이지를 고르세요.',
      needsText: '그 트리거에는 감지할 문구가 필요합니다.',
      noDoor: '먼저 문을 열거나 닫은 다음 트리거를 추가하세요.',
      selectToken: '먼저 크리처의 토큰을 선택한 다음 버튼을 다시 클릭하세요.',
      selectArea: '먼저 구역을 표시하는 토큰을 선택한 다음 버튼을 다시 클릭하세요.',
      internal: 'SceneScore에서 문제가 발생했습니다. 자세한 내용은 API 콘솔에 있습니다.',
    },
    handout: {
      open: '도움말 핸드아웃 열기',
      subtitle: '게임 속 상황에 맞춰 흐르는 음악과 사운드',
      columns: {
        command: '명령어',
        does: '기능',
        key: '키',
        setting: '설정',
        code: '코드',
        language: '언어',
        native: '현지어 이름',
        trigger: '트리거',
        when: '재생 시점',
        kind: '종류',
        default: '기본값',
      },
      overview: {
        heading: '소개',
        body: 'SceneScore는 플레이어가 어떤 페이지로 이동하거나, 전투가 시작되거나, 크리처의 HP가 0이 되는 등 게임에서 일어나는 일에 맞춰 음악과 효과음을 재생합니다. 사운드를 재생목록에 넣고, 각 재생목록을 언제 재생할지 고르면 됩니다.',
        needs:
          'Roll20 Jukebox 트랙은 이 Mod만 있으면 됩니다. Syrinscape와 YouTube에는 SceneScore for Roll20 브라우저 확장 프로그램도 필요하고, Syrinscape에는 본인의 Syrinscape 계정도 필요합니다.',
      },
      start: {
        heading: '시작하기',
        steps: [
          'Syrinscape나 YouTube를 쓰려면 SceneScore for Roll20 확장 프로그램을 설치한 다음 이 게임을 다시 여세요.',
          'Roll20 사이드바 맨 위의 SceneScore 버튼을 클릭하고 안내에 동의하세요.',
          'Syrinscape를 쓰려면 확장 프로그램 옵션을 열고 Syrinscape 인증 토큰을 저장하세요. 인증 토큰을 Roll20에는 절대 입력하지 마세요.',
          'Audio(오디오) 탭에서 Join audio(오디오 참여)를 클릭하면 본인도 소리를 들을 수 있습니다.',
          '재생목록을 만들어 사운드를 넣고, 그 목록을 재생할 트리거를 추가하세요. 확장 프로그램 패널을 쓰거나, !scenescore 명령어를 입력해 채팅에서 메뉴를 여세요.',
        ],
      },
      players: {
        heading: '플레이어에게 필요한 것',
        body: 'Jukebox 트랙은 평소처럼 플레이어에게 들립니다. Syrinscape를 쓰려면 플레이어용 링크를 한 번 보내세요. 패널의 Audio 탭에서 Send the link to players(플레이어에게 링크 보내기)를 클릭하거나, 메뉴에서 플레이어용 링크를 클릭하면 됩니다.',
        points: [
          '확장 프로그램이 있으면 플레이어는 Join audio를 한 번만 클릭하면 Roll20 안에서 모든 소리를 들을 수 있습니다. 인증 토큰이나 설정은 필요 없습니다.',
          '확장 프로그램이 없으면 채팅의 링크를 클릭합니다. 그러면 Syrinscape 재생기가 다른 탭에서 열립니다. YouTube 동영상은 채팅에 링크로 나타납니다.',
          '플레이어마다 다른 사람에게 영향을 주지 않고 자기 음량을 조절할 수 있습니다.',
        ],
      },
      playlists: {
        heading: '재생목록',
        body: '재생목록은 사운드 몇 개를 모아 둔 것입니다. Syrinscape 무드와 엘리먼트, Jukebox 트랙, YouTube를 섞어 넣을 수 있습니다.',
        points: [
          '배경 음악은 한 번에 재생목록 하나만 재생되며, 트리거가 끝나면 멈춥니다. 효과음은 그 위에 겹쳐서 재생됩니다.',
          '사운드마다 음량이 따로 있고, 반복하거나 한 번만 재생할 수 있습니다. 재생목록 전체의 음량도 있습니다.',
          '사운드마다 채널이 있습니다: 음악, 환경음, 효과음, 음성. SceneScore 확장 프로그램에서 듣는 사람마다 자신에게 들리는 각 채널의 음량을 정할 수 있습니다.',
          '메뉴의 음량에서 모두에게 들리는 Syrinscape, Jukebox, YouTube의 음량을 각각 정할 수 있습니다. Jukebox 음량은 SceneScore가 재생하는 트랙에만 적용됩니다.',
          '지연을 쓰면 번개 뒤의 천둥처럼 사운드가 재생목록의 나머지보다 몇 초 늦게 시작됩니다.',
          '재생목록은 모든 사운드를 재생하거나 무작위로 하나만 재생할 수 있습니다.',
          'Syrinscape는 무드, 음악, SFX를 정지할 때까지 알아서 반복하므로, 한 번으로 설정해도 효과가 없습니다.',
          'Syrinscape 무드와 YouTube 동영상은 각각 한 번에 하나만 재생할 수 있습니다.',
        ],
        limits:
          '한 게임에 재생목록은 최대 {playlists}개까지 만들 수 있고, 재생목록마다 사운드를 최대 {sounds}개까지 넣을 수 있습니다.',
      },
      triggers: {
        heading: '트리거',
        body: '트리거는 어떤 일이 일어나면 재생목록을 재생합니다. 둘 이상이 배경 음악을 재생하려 하면 다음 순서에서 앞선 것이 우선합니다: 직접 고른 것, 크리처의 턴, 전투, 구역, 나뉜 파티의 페이지, 플레이어의 페이지. 그것이 끝나면 다음 순서의 음악이 다시 이어집니다.',
        points: [
          '페이지 트리거는 플레이어가 있는 페이지가 아니라, 추가할 때 보고 있는 페이지를 씁니다.',
          '구역을 지정하려면 그 위에 토큰을 놓고 선택한 다음 트리거를 추가하세요. 토큰은 어느 레이어에 있어도 됩니다.',
          '구역은 플레이어들이나 따로 떨어진 플레이어가 그 페이지에 있는 동안에만 재생됩니다.',
          '문 하나를 지정하려면 먼저 그 문을 열거나 닫은 다음 마지막 문을 고르세요.',
          'GM 레이어의 토큰은 설정에서 켜지 않는 한 아무것도 재생하지 않습니다.',
          '피해, 회복, HP 0은 설정에서 고른 토큰 막대를 따릅니다.',
          '트리거 일시 정지는 모든 트리거를 멈춥니다. 직접 재생하는 재생목록은 그대로 쓸 수 있습니다.',
          '모두 정지를 누르면 트리거는 다음에 다시 발동할 때까지 조용히 있습니다. 트리거로 복귀를 누르면 지금 상황에 맞는 음악이 재생됩니다.',
        ],
        lasting: '지속',
        moment: '순간',
        kinds:
          '지속 트리거는 해당 상황이 이어지는 동안 배경 음악을 재생합니다. 순간 트리거는 한 번만 발동합니다.',
        options:
          '트리거마다 재생될 확률, 다시 재생되기까지의 대기 시간, 트리거를 적용할 페이지 하나도 정할 수 있습니다. 한 게임에 트리거는 최대 {triggers}개까지 만들 수 있고, 효과음은 1초에 최대 {effects}개까지 시작됩니다.',
        when: {
          page: '플레이어가 그 페이지에 있는 동안',
          split: '일행과 따로 옮겨진 플레이어가 그 페이지에 있는 동안',
          combat: '턴 트래커가 열려 있는 동안(모든 페이지 또는 한 페이지)',
          turn: '선택한 크리처의 턴 동안(특정 토큰, 이름, 플레이어 또는 그 외 모두)',
          area: '다른 토큰이 표시하는 구역 안에 토큰이 있는 동안',
          round: '턴 트래커가 첫 번째 크리처로 돌아오거나 라운드 카운터가 올라갈 때',
          death: '토큰의 HP가 0이 될 때',
          revive: '토큰의 HP가 0에서 회복될 때',
          damage: '토큰이 정해 둔 수치 이상의 HP를 한 번에 잃을 때',
          crit: '실제로 적용되는 d20이 20일 때',
          fumble: '실제로 적용되는 d20이 1일 때',
          text: '공개 메시지나 굴림에 지정한 문구가 있을 때',
          leave: '토큰이 구역을 벗어날 때',
          door: '아무 문이나 특정 문이 열리거나 닫힐 때',
        },
      },
      board: {
        heading: '사운드보드',
        body: 'SceneScore - Soundboard 핸드아웃에는 재생목록마다 버튼이 하나씩 있습니다. 버튼을 직접 고르려면 !scenescore board 명령어를 입력하고 재생목록과 개별 사운드로 그룹을 만드세요. 계속 재생 중인 항목의 버튼을 클릭하면 정지합니다.',
      },
      panel: {
        heading: '확장 프로그램 패널',
        points: [
          '지금 재생 중인 사운드를 각각의 정지 버튼과 함께 보여 주며, 재생목록과 트리거도 여기에 있습니다.',
          'Audio 탭에서 패널을 사이드바 옆에 고정하거나, 패널 버튼을 사이드바의 위나 아래 또는 지도 위로 옮길 수 있습니다.',
          'Syrinscape 재생기는 평소에 보이지 않습니다. 재생기의 알림을 보거나 스피커나 헤드폰을 고르려면 Show Syrinscape’s player(재생기 표시)로 여세요.',
          'YouTube 규정상 동영상은 화면에 보여야 하므로, 동영상은 작은 전용 창에 표시됩니다. 이 창은 옮기거나 크기를 바꿀 수 있습니다.',
        ],
      },
      transfer: {
        heading: '다른 게임에서 재생목록 쓰기',
        steps: [
          '이 게임에서 !scenescore export 명령어를 입력하세요. 만들어진 핸드아웃을 열고 텍스트를 복사하세요.',
          '다른 게임에서 !scenescore import 명령어를 입력하세요. 만들어진 핸드아웃에 텍스트를 붙여넣고 저장하세요.',
          '채팅 카드에서 가져오기를 클릭하세요.',
        ],
        body: '가져오기는 추가만 할 뿐, 아무것도 바꾸거나 삭제하지 않습니다. 페이지, 캐릭터, Jukebox 트랙은 이름으로 찾습니다. 특정 토큰, 구역, 문에 묶인 트리거는 내보내지 않습니다.',
      },
      trouble: {
        heading: '아무 소리도 들리지 않을 때',
        points: [
          '!scenescore status 명령어를 입력하세요. 확장 프로그램이 연결되어 있는지와 최근 문제를 보여 줍니다.',
          'Join audio를 클릭했는지, 탭이 음소거되어 있지 않은지 확인하세요.',
          '패널에 Syrinscape가 시작되지 않았다고 나오면 재생기 안을 한 번 클릭하세요.',
          '확장 프로그램이 연결되어 있지 않으면 게임을 새로 고치세요.',
          '일부 YouTube 동영상은 다른 사이트에서 재생할 수 없고, 광고가 먼저 나오는 것도 있습니다.',
          'YouTube Premium을 쓰는데도 광고가 나오나요? 브라우저가 서드 파티 쿠키를 차단해서 YouTube가 로그인 상태를 알 수 없는 것일 수 있습니다. 같은 브라우저에서 YouTube에 로그인한 다음, 브라우저 설정에서 app.roll20.net의 서드 파티 쿠키를 허용하세요.',
        ],
      },
      privacy: {
        heading: '개인 정보',
        body: 'Syrinscape 인증 토큰은 브라우저 확장 프로그램에만 저장되고 Syrinscape로만 전송됩니다. 이 Mod는 재생목록, 트리거, 플레이어용 링크를 이 게임에 저장하며, 인증 토큰은 절대 저장하지 않습니다.',
        youtube:
          '사운드가 재생되면 해당 사이트를 직접 이용할 때와 마찬가지로 Syrinscape나 YouTube가 듣는 사람의 IP 주소를 볼 수 있습니다. YouTube 동영상에는 다음 약관이 적용됩니다:',
      },
      authors: {
        heading: 'Mod 제작자용',
        body: '다른 Mod에서 이름이나 ID로 재생목록을 재생할 수 있습니다. 해당 재생목록이 없으면 각 호출은 false를 반환합니다. 단, stopAll은 아무것도 반환하지 않습니다.',
        ready:
          'Roll20 로딩이 끝나기 전에는 play와 stop이 false를 반환합니다. 다른 Mod에서 sendChat으로 SceneScore 명령어를 보낼 수도 있습니다.',
      },
      commands: {
        heading: '명령어',
        body: '이 명령어는 GM만 사용할 수 있습니다.',
      },
      settings: {
        heading: '설정',
        body: '"{language}" 설정과 "{ready}" 설정은 API Scripts 화면의 Mod 페이지에서도 바꿀 수 있습니다.',
      },
      languages: {
        heading: '언어',
        body: '코드를 클릭하면 카드와 핸드아웃의 언어가 바뀝니다.',
        panel: '브라우저 확장 프로그램의 패널은 영어로만 제공됩니다.',
      },
      credits: {
        heading: '제작',
        unofficial:
          'SceneScore는 비공식 Mod입니다. Roll20, Syrinscape, YouTube에서 만들거나 지원하지 않습니다.',
      },
    },
  };

  const TRANSLATION$8 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Triggers',
      trigger: 'Trigger',
      newTrigger: 'Nieuwe trigger',
      settings: 'SceneScore-instellingen',
      status: 'SceneScore-status',
      help: 'SceneScore-commando’s',
      link: 'Spelerslink',
      board: 'Soundboard',
      export: 'SceneScore-export',
      import: 'SceneScore-import',
      volume: 'Volume',
    },
    welcome: {
      body: '**SceneScore {version}** is geïnstalleerd. Maak een playlist en voeg daarna een trigger toe die hem afspeelt. Jukebox-nummers spelen meteen. Voor Syrinscape en YouTube heb je de browserextensie SceneScore for Roll20 nodig.',
    },
    ready: {
      body: '**SceneScore {version}** is klaar.',
      hint: 'Zet “{setting}” aan in Instellingen om elke keer dat de API sandbox start een korte kaart te zien.',
    },
    menu: {
      music: 'Muziek: **{name}**',
      musicManual: 'Muziek: **{name}** (jouw keuze)',
      noMusic: 'Geen achtergrondmuziek.',
      effects: 'Effecten: {names}',
      paused: 'De triggers zijn gepauzeerd. Playlists die je zelf afspeelt, werken nog wel.',
      noExtension:
        'De extensie is niet verbonden, dus geluiden van Syrinscape kunnen niet worden afgespeeld.',
    },
    playlists: {
      none: 'Er zijn nog geen playlists.',
      empty: 'Deze playlist heeft nog geen geluiden.',
      background: '**Achtergrondmuziek**',
      effect: '**Effecten**',
      kinds:
        'Van achtergrondmuziek speelt er één playlist tegelijk, en die stopt als de trigger eindigt. Effecten klinken eroverheen.',
      add: '**Geluid toevoegen**',
      whole: '**Hele playlist**',
    },
    volumes: {
      body: 'Hoe hard elke bron voor iedereen klinkt. Jukebox geldt alleen voor nummers die SceneScore afspeelt.',
    },
    sources: {
      mood: 'Syrinscape-sfeer',
      element: 'Syrinscape-element',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape-volume',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Muziek',
      ambience: 'Sfeer',
      effects: 'Effecten',
      voice: 'Stem',
    },
    names: {
      video: 'YouTube-video',
      list: 'YouTube-playlist',
    },
    triggerKinds: {
      page: 'Spelers op een pagina',
      split: 'Opgesplitste groep op een pagina',
      combat: 'Turn Tracker open',
      turn: 'Beurt van een wezen',
      area: 'Token in een gebied',
      round: 'Nieuwe ronde',
      death: 'Zakt naar 0 HP',
      revive: 'Genezen vanaf 0 HP',
      damage: 'Krijgt schade',
      crit: 'Natuurlijke 20',
      fumble: 'Natuurlijke 1',
      text: 'Chattekst',
      leave: 'Token verlaat een gebied',
      door: 'Deur',
    },
    who: {
      any: 'iedereen',
      players: 'personages van spelers',
      others: 'alle anderen',
      anyRolls: 'iedereen',
      playersRolls: 'spelers',
      othersRolls: 'de GM',
    },
    triggers: {
      none: 'Er zijn nog geen triggers.',
      needPlaylist: 'Maak eerst een playlist: een trigger speelt een playlist af.',
      plays: 'Speelt **{name}**',
      chooseKind: 'Waardoor moet het geluid starten?',
      choosePlaylist: '**{kind}**: welke playlist moet er spelen?',
      chooseWhat: '**{kind}** speelt **{name}**. Maak een keuze:',
      pageHint: 'Dit is de pagina die jij nu bekijkt, niet die waar de spelers zijn.',
      splitHint:
        'Dit is de pagina die jij nu bekijkt. Het geluid speelt zolang daar een speler is die van de anderen is gescheiden.',
      areaHint: 'Selecteer eerst het token dat het gebied markeert. Het mag op elke laag staan.',
      doorHint:
        'Voor één bepaalde deur open of sluit je die eerst. Mods kunnen niet zien welke deur je hebt geselecteerd.',
      textHint:
        'Speelt als een openbaar chatbericht of een openbare worp van wie dan ook deze woorden bevat, zoals de naam van een spreuk.',
      onPage: 'alleen op {page}',
      damageDetail: '{amount} of meer, {who}',
      textDetail: '“{text}”',
      opensAny: 'een willekeurige deur gaat open',
      closesAny: 'een willekeurige deur gaat dicht',
      eitherAny: 'een willekeurige deur gaat open of dicht',
      opensOne: 'één bepaalde deur gaat open',
      closesOne: 'één bepaalde deur gaat dicht',
      eitherOne: 'één bepaalde deur gaat open of dicht',
      deletedPage: 'een verwijderde pagina',
      deletedToken: 'een verwijderd personage',
      oneToken: 'één bepaald token',
    },
    choices: {
      selected: 'Gekozen token',
      byName: 'Op naam',
      players: 'Spelers',
      others: 'Alle anderen',
      any: 'Iedereen',
      anyPage: 'Elke pagina',
      thisPage: 'Deze pagina',
      text: 'Typ de woorden',
      doorOpens: 'Elke deur: open',
      doorCloses: 'Elke deur: dicht',
      lastOpens: 'Laatste deur: open',
      lastCloses: 'Laatste deur: dicht',
    },
    buttons: {
      menu: 'Menu',
      play: 'Afspelen',
      stop: 'Stop',
      stopall: 'Alles stoppen',
      pause: 'Triggers pauzeren',
      resume: 'Triggers hervatten',
      auto: 'Terug naar triggers',
      playlists: 'Playlists',
      triggers: 'Triggers',
      board: 'Soundboard',
      link: 'Spelerslink',
      status: 'Status',
      settings: 'Instellingen',
      help: 'Help',
      hideReady: 'Verbergen bij laden',
      edit: 'Bewerken',
      on: 'Aan',
      off: 'Uit',
      newBackground: 'Nieuwe muziek',
      newEffect: 'Nieuw effect',
      percent: '{volume}%',
      volume: 'Volume {volume}%',
      loops: 'Herhalen',
      once: 'Eén keer',
      remove: 'Verwijderen',
      delay: 'Vertraging {delay} s',
      addMood: 'Sfeer',
      addElement: 'Element',
      addJukebox: 'Jukebox-nummer',
      addYoutube: 'YouTube',
      pickAll: 'Speelt alle geluiden',
      pickOne: 'Speelt er willekeurig één',
      toEffect: 'Maak er een effect van',
      toBackground: 'Maak er muziek van',
      addTrigger: 'Trigger toevoegen',
      macro: 'Macro maken',
      rename: 'Hernoemen',
      delete: 'Verwijderen',
      turnOn: 'Aanzetten',
      turnOff: 'Uitzetten',
      test: 'Testen',
      changePlaylist: 'Andere playlist',
      chance: 'Kans {chance}%',
      cooldown: 'Wacht {cooldown} s',
      thisPage: 'Alleen deze pagina',
      anyPage: 'Elke pagina',
      editBoard: 'Soundboard aanpassen',
      newGroup: 'Nieuwe groep',
      addPlaylist: 'Playlist toevoegen',
      addSounds: 'Geluiden toevoegen',
      allSounds: 'Allemaal',
      back: 'Terug',
      export: 'Exporteren',
      import: 'Importeren',
    },
    board: {
      subtitle: 'Alleen de GM kan deze handout zien',
      open: 'Open de Soundboard-handout',
      background: 'Muziek',
      effect: 'Effecten',
      empty: 'Er is nog niets om af te spelen. Maak eerst een playlist.',
      none: 'Je hebt nog geen groepen, dus de handout toont alle playlists. Maak een groep om zelf de knoppen te kiezen.',
      noButtons: 'Deze groep heeft nog geen knoppen.',
      chooseSounds: 'Voeg geluiden uit **{name}** toe aan **{group}**:',
    },
    transfer: {
      open: 'Open de handout',
      exported:
        'Je playlists, triggers en soundboardgroepen staan in een handout, klaar voor een ander spel.',
      tied: 'Weggelaten triggers, omdat ze bij één token of deur in dit spel horen: {count}.',
      exportBody:
        'Kopieer alle tekst hieronder om dit in een ander spel te gebruiken. Typ in het andere spel !scenescore import, plak de tekst in de handout die dan wordt gemaakt, sla die op en klik op Importeren.',
      importBody:
        'Vervang deze tekst door de tekst van de handout SceneScore - Export uit je andere spel. Sla de handout op en klik daarna in de chat op Importeren.',
      paste:
        'Plak de tekst van de handout SceneScore - Export uit je andere spel in de importhandout en sla die op. Klik daarna op Importeren.',
      imported:
        'Toegevoegde playlists: {playlists}. Triggers: {triggers}. Soundboardgroepen: {groups}.',
      same: 'Al aanwezig, dus niet opnieuw toegevoegd: {count}.',
      left: 'Weggelaten, omdat dit spel de pagina, het personage of het nummer niet heeft:',
    },
    ask: {
      channel: 'Kanaal',
      name: 'Naam',
      nameOptional: 'Naam (optioneel)',
      volume: 'Volume, 0 tot 100',
      syrinscapeId: 'ID-nummer van Syrinscape',
      track: 'Jukebox-nummer',
      youtube: 'Link naar een YouTube-video of -playlist',
      playlist: 'Playlist',
      tokenName: 'Naam van het token',
      damage: 'Minimale schade in één keer',
      text: 'Woorden om op te letten',
      chance: 'Kans op afspelen, 1 tot 100',
      cooldown: 'Seconden voordat het weer kan spelen',
      bar: 'Welke balk van het token bevat de hitpoints?',
      link: 'Spelerslink van Syrinscape',
      delete: '{name} en de bijbehorende triggers verwijderen?',
      deleteGroup: 'De groep {name} verwijderen?',
      delay: 'Seconden wachten voor het afspelen',
      language: 'Taal',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
      yes: 'Ja',
      no: 'Nee',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Taal', desc: 'De taal van de kaarten en handouts.' },
      hpBar: {
        label: 'Tokenbalk met hitpoints',
        desc: 'De balk waar de triggers voor 0 HP, genezing en schade op letten: 1, 2 of 3.',
      },
      cooldown: {
        label: 'Wachttijd voordat een trigger weer kan spelen',
        desc: 'In seconden. Elke trigger kan ook een eigen wachttijd hebben.',
      },
      hiddenTokens: {
        label: 'Tokens op de GM-laag tellen ook mee',
        desc: 'Staat standaard uit, zodat een geluid geen hinderlaag verraadt.',
      },
      showReadyMessage: {
        label: 'Startbericht tonen bij laden',
        desc: 'Een korte kaart voor de GM elke keer dat de API sandbox start.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Extensie: **verbonden** ({version})',
      notConnected: 'Extensie: **niet verbonden**',
      linkSet: 'De spelerslink is ingesteld.',
      linkNotSet: 'De spelerslink is niet ingesteld, dus spelers kunnen Syrinscape niet horen.',
      counts: 'Playlists: {playlists}. Triggers die aan staan: {triggers}.',
      problem: 'Laatste probleem: {problem}',
    },
    link: {
      join: '**Audio voor dit spel.** Heb je de SceneScore-extensie, klik dan op de knop “Join audio” (audio aanzetten). Heb je die niet, {open} en klik er één keer in.',
      open: 'open dan de player',
      removed:
        'De spelerslink is uit dit spel verwijderd. Spelers die hem al hebben, kunnen hem nog gebruiken.',
    },
    tube: {
      playing: 'Speelt nu: {video}',
      stopped: 'De video is gestopt.',
      volume: 'Videovolume: {volume}%',
    },
    macro: {
      made: 'De macro **{name}** staat in je verzameling.',
    },
    help: {
      menu: 'Open het menu.',
      play: 'Speel of stop een playlist, op naam of ID.',
      auto: 'Laat de muziek weer aan de triggers over.',
      stopall: 'Stop alles.',
      pause: 'Pauzeer of hervat de triggers.',
      volume:
        'Stel in hoe hard Syrinscape, de Jukebox of YouTube voor iedereen klinkt, of zet het volume een stukje hoger of lager. Zonder iets erachter opent het de kaart Volume.',
      playlists: 'Toon de playlists.',
      new: 'Maak een playlist met achtergrondmuziek of effecten.',
      addSyrinscape: 'Voeg een sfeer of element van Syrinscape toe aan een playlist.',
      addJukebox: 'Voeg een Jukebox-nummer toe aan een playlist.',
      addYoutube: 'Voeg een video of playlist van YouTube toe aan een playlist.',
      sound: 'Wijzig één geluid van een playlist. Een vertraging is in seconden.',
      triggers: 'Toon de triggers, of voeg er één toe.',
      board: 'Kies de knoppen van de Soundboard-handout.',
      press:
        'Speel of stop een playlist of een van de geluiden erin. Voor macro’s en het soundboard.',
      export: 'Zet de playlists, triggers en het soundboard in een handout, voor een ander spel.',
      import: 'Voeg toe wat uit een ander spel is geëxporteerd.',
      handouts: 'Schrijf de Help- en Soundboard-handouts opnieuw.',
      link: 'Sla de Syrinscape-link voor de spelers op en stuur hem naar hen, of verwijder hem.',
      status: 'Toon of de extensie verbonden is.',
      set: 'Open de instellingen, of wijzig er één.',
      help: 'Toon deze lijst met commando’s.',
    },
    failures: {
      'http-401':
        'Syrinscape accepteerde je toegangstoken niet. Controleer het in de opties van de extensie.',
      'http-403': 'Syrinscape weigerde. Misschien zit dit geluid niet in je abonnement.',
      'http-404': 'Syrinscape heeft geen geluid met die ID.',
      'no-token': 'Vul eerst je Syrinscape-toegangstoken in bij de opties van de extensie.',
      timeout: 'Syrinscape antwoordde niet op tijd.',
      network: 'Syrinscape was niet bereikbaar.',
      late: 'Het kwam te laat aan en is daarom niet afgespeeld.',
      other: 'Het is niet gelukt ({reason}).',
    },
    errors: {
      gmOnly: 'Alleen de GM kan SceneScore-commando’s gebruiken.',
      unknownCommand: 'Onbekend SceneScore-commando: {command}',
      noPlaylist: 'Er is geen playlist met de naam “{name}”.',
      emptyPlaylist: 'De playlist “{name}” heeft nog geen geluiden.',
      noSound: 'Dat geluid staat niet meer in de playlist.',
      noTrigger: 'Die trigger bestaat niet meer.',
      unknownTrigger: 'Dat soort trigger bestaat niet.',
      notConnected:
        'De SceneScore-extensie is niet verbonden, dus Syrinscape kan niets afspelen. Installeer de extensie en laad deze pagina opnieuw.',
      newUsage: 'Zo maak je een playlist: new background of new effect, en dan een naam.',
      addUsage:
        'Zo voeg je een geluid toe: add, de ID van de playlist, en dan mood, element, jukebox of youtube.',
      nameUsed: 'Er is al een playlist met de naam “{name}”.',
      badValue: '“{value}” kan daar niet worden gebruikt.',
      badSetting: 'Kan {key} niet op “{value}” zetten.',
      badSyrinscapeId: 'Dat is geen Syrinscape-ID. Het is een getal, zoals 1234.',
      badYoutube: 'Dat is geen link naar een video of playlist op YouTube.',
      badLink: 'Dat is geen spelerslink van Syrinscape. Die eindigt op /player/.',
      noLink:
        'Er is nog geen spelerslink ingesteld. Kopieer hem uit de Online Player van Syrinscape.',
      noTrack:
        'Er is in dit spel geen Jukebox-nummer met de naam “{title}”. Mods zien alleen nummers die aan het spel zijn toegevoegd.',
      soundUsed: 'Dat geluid staat al in deze playlist.',
      oneMood:
        'Syrinscape speelt één sfeer tegelijk, dus een playlist die alles afspeelt, kan er maar één bevatten.',
      oneYoutube:
        'Er kan maar één item van YouTube tegelijk spelen, dus een playlist die alles afspeelt, kan er maar één bevatten.',
      tooManyPlaylists: 'Een spel kan maximaal {max} playlists bevatten.',
      tooManySounds: 'Een playlist kan maximaal {max} geluiden bevatten.',
      tooManySoundsInAll: 'De playlists in een spel kunnen samen maximaal {max} geluiden bevatten.',
      tooManyTriggers: 'Een spel kan maximaal {max} triggers bevatten.',
      tooManyGroups: 'Het soundboard kan maximaal {max} groepen bevatten.',
      tooManyButtons: 'Een soundboardgroep kan maximaal {max} knoppen bevatten.',
      noGroup: 'Die soundboardgroep bestaat niet meer.',
      needsPage: 'Die trigger heeft een pagina nodig. Ga naar de pagina en kies “Deze pagina”.',
      needsText: 'Die trigger heeft woorden nodig om op te letten.',
      noDoor: 'Open of sluit eerst de deur en voeg dan de trigger toe.',
      selectToken: 'Selecteer eerst het token van het wezen en klik dan opnieuw op de knop.',
      selectArea:
        'Selecteer eerst het token dat het gebied markeert en klik dan opnieuw op de knop.',
      internal: 'Er ging iets mis in SceneScore. De API-console heeft de details.',
    },
    handout: {
      open: 'Open de Help-handout',
      subtitle: 'Muziek en geluiden bij wat er in je spel gebeurt',
      columns: {
        command: 'Commando',
        does: 'Wat het doet',
        key: 'Sleutel',
        setting: 'Instelling',
        code: 'Code',
        language: 'Taal',
        native: 'Eigen naam',
        trigger: 'Trigger',
        when: 'Wanneer hij speelt',
        kind: 'Soort',
        default: 'Standaard',
      },
      overview: {
        heading: 'Overzicht',
        body: 'SceneScore speelt muziek en geluidseffecten af bij wat er in je spel gebeurt: de spelers gaan naar een pagina, een gevecht begint of een wezen zakt naar 0 HP. Je zet geluiden in playlists en kiest daarna wat elke playlist laat spelen.',
        needs:
          'Voor nummers uit de Roll20-Jukebox heb je alleen deze Mod nodig. Voor Syrinscape en YouTube heb je ook de browserextensie SceneScore for Roll20 nodig, en voor Syrinscape een eigen Syrinscape-account.',
      },
      start: {
        heading: 'Aan de slag',
        steps: [
          'Installeer voor Syrinscape of YouTube de extensie SceneScore for Roll20 en open dit spel daarna opnieuw.',
          'Klik op de SceneScore-knop boven in de zijbalk van Roll20 en ga akkoord met de melding.',
          'Open voor Syrinscape de opties van de extensie en sla daar je Syrinscape-toegangstoken op. Zet dat toegangstoken nooit in Roll20.',
          'Klik op het tabblad “Audio” op “Join audio” (audio aanzetten) om het geluid zelf te horen.',
          'Maak een playlist, voeg er geluiden aan toe en voeg dan een trigger toe die hem afspeelt. Gebruik het paneel van de extensie, of open het menu in de chat met !scenescore.',
        ],
      },
      players: {
        heading: 'Wat spelers nodig hebben',
        body: 'Spelers horen Jukebox-nummers zoals altijd. Stuur ze voor Syrinscape één keer de spelerslink: klik op “Send the link to players” (link naar spelers sturen) op het tabblad “Audio” van het paneel, of op “Spelerslink” in het menu.',
        points: [
          'Met de extensie klikken spelers één keer op “Join audio” en horen ze alles binnen Roll20. Ze hebben geen toegangstoken nodig en hoeven niets in te stellen.',
          'Zonder de extensie klikken ze op de link in de chat, die de player van Syrinscape in een ander tabblad opent. Video’s van YouTube verschijnen als link in de chat.',
          'Elke speler kan het eigen volume instellen zonder dat van anderen te veranderen.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Een playlist is een kleine verzameling geluiden. Je kunt sferen en elementen van Syrinscape, Jukebox-nummers en YouTube door elkaar gebruiken.',
        points: [
          'Van achtergrondmuziek speelt er één playlist tegelijk, en die stopt als de trigger eindigt. Effecten klinken eroverheen.',
          'Elk geluid heeft een eigen volume en kan herhalen of één keer spelen. De hele playlist heeft ook een volume.',
          'Elk geluid heeft een kanaal: Muziek, Sfeer, Effecten of Stem. In de SceneScore-extensie kan elke luisteraar instellen hoe hard elk kanaal voor diegene zelf klinkt.',
          'Met “Volume” in het menu stel je in hoe hard Syrinscape, de Jukebox en YouTube elk voor iedereen klinken. Het Jukebox-volume geldt alleen voor nummers die SceneScore afspeelt.',
          'Met een vertraging start een geluid enkele seconden na de rest van de playlist, zoals donder na bliksem.',
          'Een playlist kan alle geluiden afspelen, of er willekeurig één.',
          'Syrinscape herhaalt sferen, muziek en SFX vanzelf tot ze worden gestopt, dus “Eén keer” heeft daarbij geen effect.',
          'Er kunnen maar één sfeer van Syrinscape en één video van YouTube tegelijk spelen.',
        ],
        limits: 'Een spel kan {playlists} playlists van elk {sounds} geluiden bevatten.',
      },
      triggers: {
        heading: 'Triggers',
        body: 'Een trigger speelt een playlist af als er iets gebeurt. Vragen er meerdere om achtergrondmuziek, dan wint de eerste uit deze rij: je eigen keuze, de beurt van een wezen, een gevecht, een gebied, de pagina van een opgesplitste groep, de pagina van de spelers. Als die eindigt, neemt de volgende het weer over.',
        points: [
          'Paginatriggers gebruiken de pagina die jij bekijkt als je ze toevoegt, niet die waar de spelers zijn.',
          'Leg voor een gebied een token eroverheen, selecteer dat token en voeg dan de trigger toe. Het token mag op elke laag staan.',
          'Een gebied speelt alleen terwijl de spelers, of een speler die apart van de anderen is gezet, op die pagina zijn.',
          'Voor één bepaalde deur open of sluit je eerst die deur en kies je daarna “Laatste deur”.',
          'Tokens op de GM-laag laten niets spelen, tenzij je dat aanzet in Instellingen.',
          'Schade, genezing en 0 HP volgen de tokenbalk die in Instellingen is gekozen.',
          '“Triggers pauzeren” zet ze allemaal stil. Playlists die je zelf afspeelt, werken nog wel.',
          'Na “Alles stoppen” blijft een trigger stil tot hij opnieuw afgaat. “Terug naar triggers” speelt wat er nu bij het spel past.',
        ],
        lasting: 'Doorlopend',
        moment: 'Moment',
        kinds:
          'Een doorlopende trigger speelt achtergrondmuziek zolang hij geldt. Een moment gebeurt één keer.',
        options:
          'Elke trigger kan ook een kans op afspelen hebben, een wachttijd voordat hij weer kan spelen, en één pagina waartoe hij beperkt is. Een spel kan {triggers} triggers bevatten, en er starten maximaal {effects} effecten binnen één seconde.',
        when: {
          page: 'Speelt zolang de spelers op de pagina zijn',
          split: 'Speelt zolang een speler die van de anderen is gescheiden op de pagina is',
          combat: 'Speelt zolang de Turn Tracker open is, op elke pagina of op één pagina',
          turn: 'Speelt tijdens de beurt van een token, een naam, spelers of alle anderen',
          area: 'Speelt zolang een token in het gebied is dat een ander token markeert',
          round: 'De Turn Tracker komt weer bij het eerste wezen, of een rondeteller loopt op',
          death: 'De hitpoints van een token zakken naar 0',
          revive: 'De hitpoints van een token stijgen vanaf 0',
          damage: 'Een token verliest in één keer minstens het aantal hitpoints dat je kiest',
          crit: 'Een d20 die telt, toont 20',
          fumble: 'Een d20 die telt, toont 1',
          text: 'Een openbaar bericht of een openbare worp bevat jouw woorden',
          leave: 'Een token gaat het gebied uit',
          door: 'Een willekeurige deur, of één bepaalde deur, gaat open of dicht',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'De handout SceneScore - Soundboard heeft een knop voor elke playlist. Wil je zelf de knoppen kiezen, typ dan !scenescore board en maak groepen van playlists en losse geluiden. Blijft iets doorspelen, dan stop je het door nog eens op de knop te klikken.',
      },
      panel: {
        heading: 'Het paneel van de extensie',
        points: [
          'Het toont wat er speelt, met een stopknop voor elk geluid, en bevat je playlists en triggers.',
          'Op het tabblad “Audio” kun je het naast de zijbalk vastzetten, of de knop ervan boven of onder in de zijbalk of op de kaart zetten.',
          'De player van Syrinscape blijft uit beeld. “Show Syrinscape’s player” (player tonen) opent hem, voor zijn eigen meldingen en de keuze tussen luidsprekers en koptelefoon.',
          'Volgens de regels van YouTube moeten video’s in beeld blijven, dus een video krijgt een eigen klein venster. Je kunt het verplaatsen en de grootte wijzigen.',
        ],
      },
      transfer: {
        heading: 'Je playlists in een ander spel gebruiken',
        steps: [
          'Typ in dit spel !scenescore export. Open de handout die wordt gemaakt en kopieer de tekst.',
          'Typ in het andere spel !scenescore import. Plak de tekst in de handout die wordt gemaakt en sla die op.',
          'Klik op Importeren op de kaart in de chat.',
        ],
        body: 'Importeren voegt alleen toe: er wordt niets gewijzigd of verwijderd. Pagina’s, personages en Jukebox-nummers worden op naam gevonden. Triggers voor één bepaald token, gebied of één bepaalde deur worden niet geëxporteerd.',
      },
      trouble: {
        heading: 'Als je niets hoort',
        points: [
          'Typ !scenescore status. Je ziet dan of de extensie verbonden is en wat het laatste probleem was.',
          'Controleer of je op “Join audio” hebt geklikt en of het tabblad niet gedempt is.',
          'Als het paneel zegt dat Syrinscape niet is gestart, klik dan één keer in de player ervan.',
          'Als de extensie niet verbonden is, laad het spel dan opnieuw.',
          'Sommige YouTube-video’s kunnen niet op andere sites worden afgespeeld, en sommige tonen eerst reclame.',
          'Zie je nog steeds reclame met YouTube Premium? Misschien blokkeert de browser cookies van derden, waardoor YouTube niet kan zien dat je bent ingelogd. Log in dezelfde browser in bij YouTube en sta daarna in de instellingen van de browser cookies van derden toe voor app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'Privacy',
        body: 'Je Syrinscape-toegangstoken blijft in de browserextensie en wordt alleen naar Syrinscape gestuurd. Deze Mod bewaart playlists, triggers en de spelerslink in dit spel, en nooit het toegangstoken.',
        youtube:
          'Als er een geluid speelt, kan Syrinscape of YouTube het IP-adres van de luisteraar zien, net als op hun eigen sites. Voor video’s van YouTube gelden deze voorwaarden:',
      },
      authors: {
        heading: 'Voor Mod-auteurs',
        body: 'Andere Mods kunnen playlists afspelen op naam of ID. Elke aanroep geeft false terug als de playlist niet bestaat, behalve stopAll, dat niets teruggeeft.',
        ready:
          'Zolang Roll20 nog niet klaar is, geven play en stop false terug. Andere Mods kunnen de commando’s van SceneScore ook met sendChat versturen.',
      },
      commands: {
        heading: 'Commando’s',
        body: 'Alleen de GM kan deze commando’s gebruiken.',
      },
      settings: {
        heading: 'Instellingen',
        body: '“{language}” en “{ready}” kun je ook instellen op de pagina van de Mod in het scherm API Scripts.',
      },
      languages: {
        heading: 'Talen',
        body: 'Klik op een code om de taal van de kaarten en handouts te wijzigen.',
        panel: 'Het paneel van de browserextensie zelf is in het Engels.',
      },
      credits: {
        heading: 'Credits',
        unofficial:
          'SceneScore is niet officieel. Het wordt niet gemaakt of ondersteund door Roll20, Syrinscape of YouTube.',
      },
    },
  };

  const TRANSLATION$7 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlisty',
      triggers: 'Wyzwalacze',
      trigger: 'Wyzwalacz',
      newTrigger: 'Nowy wyzwalacz',
      settings: 'Ustawienia SceneScore',
      status: 'Stan SceneScore',
      help: 'Polecenia SceneScore',
      link: 'Link dla graczy',
      board: 'Soundboard',
      export: 'Eksport SceneScore',
      import: 'Import SceneScore',
      volume: 'Głośność',
    },
    welcome: {
      body: '**SceneScore {version}** jest zainstalowany. Utwórz playlistę, a potem dodaj wyzwalacz, który ją odtworzy. Utwory z Jukeboxa grają od razu. Syrinscape i YouTube wymagają rozszerzenia przeglądarki SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** jest gotowy.',
      hint: 'Aby przy każdym starcie piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    menu: {
      music: 'Muzyka: **{name}**',
      musicManual: 'Muzyka: **{name}** (Twój wybór)',
      noMusic: 'Brak muzyki w tle.',
      effects: 'Efekty: {names}',
      paused: 'Wyzwalacze są wstrzymane. Playlisty puszczane ręcznie nadal działają.',
      noExtension: 'Rozszerzenie nie jest połączone, więc dźwięki Syrinscape nie zagrają.',
    },
    playlists: {
      none: 'Nie ma jeszcze żadnych playlist.',
      empty: 'Ta playlista nie ma jeszcze dźwięków.',
      background: '**Muzyka w tle**',
      effect: '**Efekty**',
      kinds:
        'W tle gra tylko jedna playlista naraz i milknie, gdy kończy się jej wyzwalacz. Efekty grają równocześnie z muzyką.',
      add: '**Dodaj dźwięk**',
      whole: '**Cała playlista**',
    },
    volumes: {
      body: 'Jak głośno gra każde źródło dla wszystkich. Jukebox obejmuje tylko utwory odtwarzane przez SceneScore.',
    },
    sources: {
      mood: 'Nastrój Syrinscape',
      element: 'Element Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Głośność Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Muzyka',
      ambience: 'Otoczenie',
      effects: 'Efekty',
      voice: 'Głos',
    },
    names: {
      video: 'Film z YouTube',
      list: 'Playlista z YouTube',
    },
    triggerKinds: {
      page: 'Gracze na stronie',
      split: 'Rozdzielona drużyna na stronie',
      combat: 'Otwarta lista inicjatywy',
      turn: 'Tura istoty',
      area: 'Żeton w obszarze',
      round: 'Nowa runda',
      death: 'Spadek do 0 PW',
      revive: 'Wyleczenie z 0 PW',
      damage: 'Otrzymanie obrażeń',
      crit: 'Naturalna 20',
      fumble: 'Naturalna 1',
      text: 'Tekst na czacie',
      leave: 'Żeton opuszcza obszar',
      door: 'Drzwi',
    },
    who: {
      any: 'ktokolwiek',
      players: 'postacie graczy',
      others: 'wszyscy pozostali',
      anyRolls: 'ktokolwiek',
      playersRolls: 'gracze',
      othersRolls: 'MG',
    },
    triggers: {
      none: 'Nie ma jeszcze żadnych wyzwalaczy.',
      needPlaylist: 'Najpierw utwórz playlistę: to ją odtwarza wyzwalacz.',
      plays: 'Odtwarza: **{name}**',
      chooseKind: 'Co ma uruchamiać dźwięk?',
      choosePlaylist: '**{kind}**: którą playlistę odtworzyć?',
      chooseWhat: '**{kind}**: zagra **{name}**. Wybierz jedną z opcji:',
      pageHint: 'Chodzi o stronę, którą teraz oglądasz, a nie o tę, na której są gracze.',
      splitHint:
        'Chodzi o stronę, którą teraz oglądasz. Playlista gra, dopóki jest na niej ktoś z graczy przeniesionych osobno.',
      areaHint: 'Najpierw zaznacz żeton, który wyznacza obszar. Może leżeć na dowolnej warstwie.',
      doorHint:
        'Jeśli chodzi o konkretne drzwi, najpierw je otwórz lub zamknij. Mody nie widzą, które drzwi są zaznaczone.',
      textHint:
        'Gra, gdy czyjaś publiczna wiadomość lub rzut na czacie zawiera te słowa, na przykład nazwę czaru.',
      onPage: 'tylko na stronie {page}',
      damageDetail: 'co najmniej {amount}, {who}',
      textDetail: '„{text}”',
      opensAny: 'otwarcie dowolnych drzwi',
      closesAny: 'zamknięcie dowolnych drzwi',
      eitherAny: 'otwarcie lub zamknięcie dowolnych drzwi',
      opensOne: 'otwarcie konkretnych drzwi',
      closesOne: 'zamknięcie konkretnych drzwi',
      eitherOne: 'otwarcie lub zamknięcie konkretnych drzwi',
      deletedPage: 'usunięta strona',
      deletedToken: 'usunięta postać',
      oneToken: 'jeden żeton',
    },
    choices: {
      selected: 'Zaznaczony żeton',
      byName: 'Po nazwie',
      players: 'Gracze',
      others: 'Pozostali',
      any: 'Ktokolwiek',
      anyPage: 'Dowolna strona',
      thisPage: 'Ta strona',
      text: 'Wpisz słowa',
      doorOpens: 'Dowolne drzwi: otwarcie',
      doorCloses: 'Dowolne drzwi: zamknięcie',
      lastOpens: 'Ostatnie drzwi: otwarcie',
      lastCloses: 'Ostatnie drzwi: zamknięcie',
    },
    buttons: {
      menu: 'Menu',
      play: 'Odtwórz',
      stop: 'Stop',
      stopall: 'Zatrzymaj wszystko',
      pause: 'Wstrzymaj wyzwalacze',
      resume: 'Wznów wyzwalacze',
      auto: 'Wróć do wyzwalaczy',
      playlists: 'Playlisty',
      triggers: 'Wyzwalacze',
      board: 'Soundboard',
      link: 'Link dla graczy',
      status: 'Stan',
      settings: 'Ustawienia',
      help: 'Pomoc',
      hideReady: 'Ukryj przy starcie',
      edit: 'Edytuj',
      on: 'Wł.',
      off: 'Wył.',
      newBackground: 'Nowa muzyka',
      newEffect: 'Nowy efekt',
      percent: '{volume}%',
      volume: 'Głośność {volume}%',
      loops: 'W pętli',
      once: 'Raz',
      remove: 'Usuń',
      delay: 'Opóźnienie {delay} s',
      addMood: 'Nastrój',
      addElement: 'Element',
      addJukebox: 'Utwór z Jukeboxa',
      addYoutube: 'YouTube',
      pickAll: 'Gra wszystkie',
      pickOne: 'Gra jeden losowy',
      toEffect: 'Zmień na efekt',
      toBackground: 'Zmień na muzykę',
      addTrigger: 'Dodaj wyzwalacz',
      macro: 'Utwórz makro',
      rename: 'Zmień nazwę',
      delete: 'Usuń',
      turnOn: 'Włącz',
      turnOff: 'Wyłącz',
      test: 'Testuj',
      changePlaylist: 'Zmień playlistę',
      chance: 'Szansa {chance}%',
      cooldown: 'Przerwa {cooldown} s',
      thisPage: 'Tylko ta strona',
      anyPage: 'Dowolna strona',
      editBoard: 'Zmień soundboard',
      newGroup: 'Nowa grupa',
      addPlaylist: 'Dodaj playlistę',
      addSounds: 'Dodaj dźwięki',
      allSounds: 'Wszystkie',
      back: 'Wróć',
      export: 'Eksportuj',
      import: 'Importuj',
    },
    board: {
      subtitle: 'Ten materiał widzi tylko MG',
      open: 'Otwórz materiał z soundboardem',
      background: 'Muzyka',
      effect: 'Efekty',
      empty: 'Nie ma jeszcze czego odtwarzać. Najpierw utwórz playlistę.',
      none: 'Nie masz jeszcze żadnych grup, więc materiał pokazuje wszystkie playlisty. Utwórz grupę, aby samodzielnie dobrać jej przyciski.',
      noButtons: 'Ta grupa nie ma jeszcze przycisków.',
      chooseSounds: 'Dodaj dźwięki z playlisty **{name}** do grupy **{group}**:',
    },
    transfer: {
      open: 'Otwórz materiał',
      exported:
        'Twoje playlisty, wyzwalacze i grupy soundboardu są w materiale, gotowe do przeniesienia do innej gry.',
      tied: 'Wyzwalacze pominięte, bo dotyczą konkretnego żetonu lub drzwi w tej grze: {count}.',
      exportBody:
        'Aby użyć tego w innej grze, skopiuj cały tekst poniżej. W drugiej grze wpisz !scenescore import, wklej tekst do utworzonego materiału, zapisz go i kliknij Importuj.',
      importBody:
        'Zastąp ten tekst tekstem z materiału SceneScore - Export z drugiej gry. Zapisz materiał, a potem kliknij Importuj na czacie.',
      paste:
        'Wklej tekst z materiału SceneScore - Export z drugiej gry do materiału importu i zapisz go. Potem kliknij Importuj.',
      imported:
        'Dodane playlisty: {playlists}. Wyzwalacze: {triggers}. Grupy soundboardu: {groups}.',
      same: 'Już tu były, więc nie dodano ich ponownie: {count}.',
      left: 'Pominięte, bo w tej grze nie ma takiej strony, postaci lub utworu:',
    },
    ask: {
      channel: 'Kanał',
      name: 'Nazwa',
      nameOptional: 'Nazwa (opcjonalnie)',
      volume: 'Głośność, od 0 do 100',
      syrinscapeId: 'Numer ID w Syrinscape',
      track: 'Utwór z Jukeboxa',
      youtube: 'Link do filmu lub playlisty z YouTube',
      playlist: 'Playlista',
      tokenName: 'Nazwa żetonu',
      damage: 'Najmniejsze obrażenia za jednym razem',
      text: 'Słowa, na które reagować',
      chance: 'Szansa na odtworzenie, od 1 do 100',
      cooldown: 'Ile sekund musi minąć, zanim zagra ponownie',
      bar: 'Który pasek żetonu pokazuje punkty wytrzymałości?',
      link: 'Link dla graczy z Syrinscape',
      delete: 'Usunąć {name} razem z wyzwalaczami?',
      deleteGroup: 'Usunąć grupę {name}?',
      delay: 'Ile sekund odczekać przed odtworzeniem',
      language: 'Język',
    },
    values: {
      on: 'Wł.',
      off: 'Wył.',
      yes: 'Tak',
      no: 'Nie',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Język', desc: 'Język kart i materiałów.' },
      hpBar: {
        label: 'Pasek żetonu z punktami wytrzymałości',
        desc: 'Pasek, który śledzą wyzwalacze 0 PW, leczenia i obrażeń: 1, 2 lub 3.',
      },
      cooldown: {
        label: 'Przerwa, zanim wyzwalacz zadziała ponownie',
        desc: 'W sekundach. Każdy wyzwalacz może też mieć własną.',
      },
      hiddenTokens: {
        label: 'Uwzględniaj żetony na warstwie MG',
        desc: 'Domyślnie wyłączone, żeby dźwięk nie zdradził zasadzki.',
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy starcie',
        desc: 'Krótka karta dla MG przy każdym starcie piaskownicy API.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Rozszerzenie: **połączone** ({version})',
      notConnected: 'Rozszerzenie: **niepołączone**',
      linkSet: 'Link dla graczy jest ustawiony.',
      linkNotSet: 'Link dla graczy nie jest ustawiony, więc gracze nie słyszą Syrinscape.',
      counts: 'Playlisty: {playlists}. Włączone wyzwalacze: {triggers}.',
      problem: 'Ostatni problem: {problem}',
    },
    link: {
      join: '**Dźwięk w tej grze.** Jeśli masz rozszerzenie SceneScore, kliknij w nim przycisk Join audio (dołącz do dźwięku). Jeśli nie, {open} i kliknij w nim raz.',
      open: 'otwórz odtwarzacz',
      removed:
        'Link dla graczy został usunięty z tej gry. Gracze, którzy już go mają, nadal mogą z niego korzystać.',
    },
    tube: {
      playing: 'Teraz gra: {video}',
      stopped: 'Film został zatrzymany.',
      volume: 'Głośność filmu: {volume}%',
    },
    macro: {
      made: 'Makro **{name}** jest w Twojej kolekcji.',
    },
    help: {
      menu: 'Otwiera menu.',
      play: 'Odtwarza lub zatrzymuje playlistę o podanej nazwie lub ID.',
      auto: 'Oddaje muzykę z powrotem wyzwalaczom.',
      stopall: 'Zatrzymuje wszystko.',
      pause: 'Wstrzymuje lub wznawia wyzwalacze.',
      volume:
        'Ustawia głośność Syrinscape, Jukeboxa lub YouTube dla wszystkich albo zmienia ją o podaną wartość. Bez dodatkowych parametrów otwiera kartę Głośność.',
      playlists: 'Pokazuje listę playlist.',
      new: 'Tworzy playlistę z muzyką w tle lub efektami.',
      addSyrinscape: 'Dodaje do playlisty nastrój lub element Syrinscape.',
      addJukebox: 'Dodaje do playlisty utwór z Jukeboxa.',
      addYoutube: 'Dodaje do playlisty film lub playlistę z YouTube.',
      sound: 'Zmienia jeden dźwięk playlisty. Opóźnienie podaje się w sekundach.',
      triggers: 'Pokazuje listę wyzwalaczy lub dodaje nowy.',
      board: 'Pozwala wybrać przyciski w materiale z soundboardem.',
      press: 'Odtwarza lub zatrzymuje playlistę albo jeden z jej dźwięków. Do makr i soundboardu.',
      export: 'Zapisuje playlisty, wyzwalacze i soundboard w materiale, do użycia w innej grze.',
      import: 'Dodaje to, co wyeksportowano z innej gry.',
      handouts: 'Tworzy od nowa materiały pomocy i soundboardu.',
      link: 'Zapisuje link Syrinscape dla graczy i im go wysyła albo go usuwa.',
      status: 'Pokazuje, czy rozszerzenie jest połączone.',
      set: 'Otwiera ustawienia lub zmienia jedno z nich.',
      help: 'Pokazuje tę listę poleceń.',
    },
    failures: {
      'http-401': 'Syrinscape nie przyjął Twojego tokena. Sprawdź go w opcjach rozszerzenia.',
      'http-403': 'Syrinscape odmówił. Twoja subskrypcja może nie obejmować tego dźwięku.',
      'http-404': 'Syrinscape nie ma dźwięku o tym ID.',
      'no-token': 'Najpierw dodaj swój token Syrinscape w opcjach rozszerzenia.',
      timeout: 'Syrinscape nie odpowiedział na czas.',
      network: 'Nie udało się połączyć z Syrinscape.',
      late: 'Polecenie dotarło za późno, więc dźwięk nie został odtworzony.',
      other: 'Nie udało się ({reason}).',
    },
    errors: {
      gmOnly: 'Tylko MG może używać poleceń SceneScore.',
      unknownCommand: 'Nieznane polecenie SceneScore: {command}',
      noPlaylist: 'Nie ma playlisty o nazwie „{name}”.',
      emptyPlaylist: 'Playlista „{name}” nie ma jeszcze dźwięków.',
      noSound: 'Tego dźwięku nie ma już na playliście.',
      noTrigger: 'Ten wyzwalacz już nie istnieje.',
      unknownTrigger: 'Nie ma takiego rodzaju wyzwalacza.',
      notConnected:
        'Rozszerzenie SceneScore nie jest połączone, więc Syrinscape nie może grać. Zainstaluj je, a potem przeładuj tę stronę.',
      newUsage: 'Aby utworzyć playlistę, wpisz: new background lub new effect, a potem nazwę.',
      addUsage:
        'Aby dodać dźwięk, wpisz: add, ID playlisty, a potem mood, element, jukebox lub youtube.',
      nameUsed: 'Playlista o nazwie „{name}” już istnieje.',
      badValue: 'Nie można tu użyć „{value}”.',
      badSetting: 'Nie można ustawić {key} na „{value}”.',
      badSyrinscapeId: 'To nie jest ID z Syrinscape. Powinna to być liczba, na przykład 1234.',
      badYoutube: 'To nie jest link do filmu ani playlisty z YouTube.',
      badLink: 'To nie jest link Syrinscape dla graczy. Taki link kończy się na /player/.',
      noLink:
        'Link dla graczy nie jest jeszcze ustawiony. Skopiuj go z Online Player w Syrinscape.',
      noTrack:
        'W tej grze nie ma w Jukeboxie utworu „{title}”. Mody widzą tylko utwory dodane do gry.',
      soundUsed: 'Ten dźwięk już jest na tej playliście.',
      oneMood:
        'Syrinscape odtwarza jeden nastrój naraz, więc playlista, która gra wszystko, może mieć tylko jeden.',
      oneYoutube:
        'Naraz może grać tylko jedna pozycja z YouTube, więc playlista, która gra wszystko, może mieć tylko jedną.',
      tooManyPlaylists: 'Maksymalna liczba playlist w grze: {max}.',
      tooManySounds: 'Maksymalna liczba dźwięków na playliście: {max}.',
      tooManySoundsInAll:
        'Maksymalna łączna liczba dźwięków na wszystkich playlistach w grze: {max}.',
      tooManyTriggers: 'Maksymalna liczba wyzwalaczy w grze: {max}.',
      tooManyGroups: 'Maksymalna liczba grup w soundboardzie: {max}.',
      tooManyButtons: 'Maksymalna liczba przycisków w grupie soundboardu: {max}.',
      noGroup: 'Ta grupa soundboardu już nie istnieje.',
      needsPage: 'Ten wyzwalacz wymaga strony. Przejdź na nią, a potem wybierz Ta strona.',
      needsText: 'Ten wyzwalacz wymaga słów, na które ma reagować.',
      noDoor: 'Najpierw otwórz lub zamknij drzwi, a potem dodaj wyzwalacz.',
      selectToken: 'Najpierw zaznacz żeton istoty, a potem kliknij przycisk ponownie.',
      selectArea:
        'Najpierw zaznacz żeton, który wyznacza obszar, a potem kliknij przycisk ponownie.',
      internal: 'W SceneScore coś poszło nie tak. Szczegóły są w konsoli API.',
    },
    handout: {
      open: 'Otwórz materiał z pomocą',
      subtitle: 'Muzyka i dźwięki, które reagują na wydarzenia w grze',
      columns: {
        command: 'Polecenie',
        does: 'Co robi',
        key: 'Klucz',
        setting: 'Ustawienie',
        code: 'Kod',
        language: 'Język',
        native: 'Nazwa rodzima',
        trigger: 'Wyzwalacz',
        when: 'Kiedy gra',
        kind: 'Rodzaj',
        default: 'Domyślnie',
      },
      overview: {
        heading: 'Co to jest',
        body: 'SceneScore odtwarza muzykę i efekty dźwiękowe w reakcji na to, co dzieje się w grze: gdy gracze przechodzą na inną stronę, zaczyna się walka albo istota spada do 0 PW. Umieszczasz dźwięki na playlistach, a potem wybierasz, co uruchamia każdą z nich.',
        needs:
          'Utwory z Jukeboxa w Roll20 wymagają tylko tego Moda. Syrinscape i YouTube wymagają też rozszerzenia przeglądarki SceneScore for Roll20, a Syrinscape dodatkowo Twojego własnego konta Syrinscape.',
      },
      start: {
        heading: 'Pierwsze kroki',
        steps: [
          'Jeśli chcesz używać Syrinscape lub YouTube, zainstaluj rozszerzenie SceneScore for Roll20, a potem otwórz tę grę ponownie.',
          'Kliknij przycisk SceneScore u góry panelu bocznego Roll20 i zaakceptuj informację.',
          'Jeśli używasz Syrinscape, otwórz opcje rozszerzenia i zapisz tam swój token Syrinscape. Nigdy nie wpisuj tokena w Roll20.',
          'Na karcie Audio kliknij Join audio (dołącz do dźwięku), aby samemu słyszeć dźwięk.',
          'Utwórz playlistę, dodaj do niej dźwięki, a potem dodaj wyzwalacz, który ją odtworzy. Użyj panelu rozszerzenia albo wpisz !scenescore, aby otworzyć menu na czacie.',
        ],
      },
      players: {
        heading: 'Czego potrzebują gracze',
        body: 'Utwory z Jukeboxa gracze słyszą jak zwykle. W przypadku Syrinscape wyślij im raz link dla graczy: kliknij Send the link to players (wyślij link graczom) na karcie Audio panelu albo Link dla graczy w menu.',
        points: [
          'Z rozszerzeniem gracze klikają raz Join audio i słyszą wszystko w Roll20. Nie potrzebują tokena ani żadnych ustawień.',
          'Bez rozszerzenia klikają link na czacie, który otwiera odtwarzacz Syrinscape w innej karcie. Filmy z YouTube pojawiają się na czacie jako link.',
          'Każdy gracz może ustawić własną głośność, nie zmieniając jej innym.',
        ],
      },
      playlists: {
        heading: 'Playlisty',
        body: 'Playlista to mały zestaw dźwięków. Może łączyć nastroje i elementy Syrinscape, utwory z Jukeboxa i YouTube.',
        points: [
          'W tle gra tylko jedna playlista naraz i milknie, gdy kończy się jej wyzwalacz. Efekty grają równocześnie z muzyką.',
          'Każdy dźwięk ma własną głośność i może grać w pętli lub raz. Cała playlista też ma swoją głośność.',
          'Każdy dźwięk ma kanał: Muzyka, Otoczenie, Efekty lub Głos. W rozszerzeniu SceneScore każdy słuchacz może ustawić głośność każdego kanału tylko dla siebie.',
          'Przycisk Głośność w menu ustawia dla wszystkich głośność Syrinscape, Jukeboxa i YouTube, każdego z osobna. Głośność Jukeboxa dotyczy tylko utworów odtwarzanych przez SceneScore.',
          'Opóźnienie sprawia, że dźwięk zaczyna się kilka sekund po reszcie playlisty, jak grzmot po błyskawicy.',
          'Playlista może odtwarzać wszystkie swoje dźwięki albo jeden losowy.',
          'Syrinscape sam powtarza nastroje, muzykę i SFX, dopóki się ich nie zatrzyma, więc opcja Raz nic dla nich nie zmienia.',
          'Naraz może grać tylko jeden nastrój Syrinscape i jeden film z YouTube.',
        ],
        limits:
          'Maksymalna liczba playlist w grze: {playlists}. Maksymalna liczba dźwięków na jednej playliście: {sounds}.',
      },
      triggers: {
        heading: 'Wyzwalacze',
        body: 'Wyzwalacz odtwarza playlistę, gdy coś się wydarzy. Jeśli kilka naraz chce puścić muzykę w tle, wygrywa pierwszy z tej listy: Twój własny wybór, tura istoty, walka, obszar, strona rozdzielonej drużyny, strona graczy. Gdy się skończy, muzykę przejmuje następny.',
        points: [
          'Wyzwalacze stron dotyczą strony, którą oglądasz przy ich dodawaniu, a nie tej, na której są gracze.',
          'Aby wyznaczyć obszar, połóż na nim żeton, zaznacz go, a potem dodaj wyzwalacz. Żeton może leżeć na dowolnej warstwie.',
          'Obszar gra tylko wtedy, gdy na jego stronie są gracze lub gracz oddzielony od reszty.',
          'Jeśli chodzi o konkretne drzwi, najpierw je otwórz lub zamknij, a potem wybierz Ostatnie drzwi.',
          'Żetony na warstwie MG niczego nie odtwarzają, chyba że włączysz to w Ustawieniach.',
          'Obrażenia, leczenie i 0 PW są odczytywane z paska żetonu wybranego w Ustawieniach.',
          'Przycisk Wstrzymaj wyzwalacze zatrzymuje je wszystkie. Playlisty puszczane ręcznie nadal działają.',
          'Po kliknięciu Zatrzymaj wszystko wyzwalacz milczy, dopóki nie uruchomi się ponownie. Przycisk Wróć do wyzwalaczy odtwarza to, co pasuje do obecnej sytuacji w grze.',
        ],
        lasting: 'Ciągły',
        moment: 'Moment',
        kinds:
          'Ciągły wyzwalacz odtwarza muzykę w tle, dopóki trwa jego warunek. Moment to jednorazowe zdarzenie.',
        options:
          'Każdy wyzwalacz może też mieć szansę na odtworzenie, przerwę, zanim zadziała ponownie, i jedną stronę, do której jest ograniczony. Maksymalna liczba wyzwalaczy w grze: {triggers}. Maksymalna liczba efektów uruchamianych w ciągu jednej sekundy: {effects}.',
        when: {
          page: 'Gra, dopóki na stronie są gracze',
          split: 'Gra, dopóki na stronie jest gracz przeniesiony osobno',
          combat:
            'Gra, dopóki lista inicjatywy jest otwarta, na dowolnej stronie lub tylko na jednej',
          turn: 'Gra, dopóki trwa tura żetonu, istoty o danej nazwie, postaci graczy lub wszystkich pozostałych',
          area: 'Gra, dopóki żeton jest w obszarze wyznaczonym przez inny żeton',
          round: 'Lista inicjatywy wraca do pierwszej istoty albo rośnie licznik rund',
          death: 'Punkty wytrzymałości żetonu spadają do 0',
          revive: 'Punkty wytrzymałości żetonu rosną z 0',
          damage: 'Żeton traci za jednym razem co najmniej tyle PW, ile ustawisz',
          crit: 'Na d20, która się liczy, wypada 20',
          fumble: 'Na d20, która się liczy, wypada 1',
          text: 'Publiczna wiadomość lub rzut zawiera Twoje słowa',
          leave: 'Żeton opuszcza obszar',
          door: 'Otwierają się lub zamykają dowolne albo konkretne drzwi',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'Materiał SceneScore - Soundboard ma przycisk dla każdej playlisty. Aby samodzielnie dobrać przyciski, wpisz !scenescore board i utwórz grupy z playlist i pojedynczych dźwięków. Kliknięcie przycisku czegoś, co gra bez przerwy, zatrzymuje to.',
      },
      panel: {
        heading: 'Panel rozszerzenia',
        points: [
          'Pokazuje, co teraz gra, z przyciskiem zatrzymania przy każdym dźwięku, i zawiera Twoje playlisty oraz wyzwalacze.',
          'Na karcie Audio możesz zadokować go obok panelu bocznego albo przenieść jego przycisk na górę lub dół panelu bocznego bądź nad mapę.',
          'Odtwarzacz Syrinscape pozostaje ukryty. Show Syrinscape’s player (pokaż odtwarzacz) otwiera go, gdy chcesz zobaczyć jego komunikaty lub wybrać głośniki albo słuchawki.',
          'Zasady YouTube wymagają, by filmy były cały czas widoczne, dlatego film ma własne małe okienko. Możesz je przesuwać i zmieniać jego rozmiar.',
        ],
      },
      transfer: {
        heading: 'Jak przenieść playlisty do innej gry',
        steps: [
          'W tej grze wpisz !scenescore export. Otwórz utworzony materiał i skopiuj jego tekst.',
          'W drugiej grze wpisz !scenescore import. Wklej tekst do utworzonego materiału i zapisz go.',
          'Kliknij Importuj na karcie na czacie.',
        ],
        body: 'Import tylko dodaje: niczego nie zmienia ani nie usuwa. Strony, postacie i utwory z Jukeboxa są rozpoznawane po nazwach. Wyzwalacze dla konkretnego żetonu, obszaru lub drzwi nie są eksportowane.',
      },
      trouble: {
        heading: 'Jeśli nic nie słychać',
        points: [
          'Wpisz !scenescore status. Zobaczysz, czy rozszerzenie jest połączone i jaki był ostatni problem.',
          'Sprawdź, czy kliknięto Join audio i czy karta przeglądarki nie jest wyciszona.',
          'Jeśli panel informuje, że Syrinscape nie wystartował, kliknij raz wewnątrz jego odtwarzacza.',
          'Jeśli rozszerzenie nie jest połączone, przeładuj grę.',
          'Niektórych filmów z YouTube nie można odtwarzać na innych stronach, a przed niektórymi najpierw lecą reklamy.',
          'Nadal widzisz reklamy mimo YouTube Premium? Przeglądarka może blokować pliki cookie innych firm, więc YouTube nie wie, że użytkownik jest zalogowany. Zaloguj się do YouTube w tej samej przeglądarce, a potem w jej ustawieniach zezwól na pliki cookie innych firm dla app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'Prywatność',
        body: 'Twój token Syrinscape zostaje w rozszerzeniu przeglądarki i jest wysyłany tylko do Syrinscape. Ten Mod zapisuje w tej grze playlisty, wyzwalacze i link dla graczy, ale nigdy token.',
        youtube:
          'Gdy gra dźwięk, Syrinscape lub YouTube widzi adres IP słuchacza, tak jak na własnych stronach. Filmy z YouTube podlegają tym warunkom:',
      },
      authors: {
        heading: 'Dla autorów Modów',
        body: 'Inne Mody mogą odtwarzać playlisty po nazwie lub ID. Każde wywołanie zwraca false, gdy nie ma takiej playlisty, z wyjątkiem stopAll, które nic nie zwraca.',
        ready:
          'Dopóki Roll20 się nie załaduje, play i stop zwracają false. Inne Mody mogą też wysyłać polecenia SceneScore przez sendChat.',
      },
      commands: {
        heading: 'Polecenia',
        body: 'Tych poleceń może używać tylko MG.',
      },
      settings: {
        heading: 'Ustawienia',
        body: 'Ustawienia „{language}” i „{ready}” można też zmienić na stronie tego Moda na ekranie API Scripts.',
      },
      languages: {
        heading: 'Języki',
        body: 'Kliknij kod, aby zmienić język kart i materiałów.',
        panel: 'Sam panel rozszerzenia przeglądarki jest po angielsku.',
      },
      credits: {
        heading: 'Autorzy',
        unofficial:
          'SceneScore jest nieoficjalny. Roll20, Syrinscape ani YouTube go nie tworzą i nie wspierają.',
      },
    },
  };

  const TRANSLATION$6 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Gatilhos',
      trigger: 'Gatilho',
      newTrigger: 'Novo gatilho',
      settings: 'Configurações do SceneScore',
      status: 'Status do SceneScore',
      help: 'Comandos do SceneScore',
      link: 'Link dos jogadores',
      board: 'Painel de sons',
      export: 'Exportação do SceneScore',
      import: 'Importação do SceneScore',
      volume: 'Volume',
    },
    welcome: {
      body: 'O **SceneScore {version}** está instalado. Crie uma playlist e depois adicione um gatilho que a toque. As faixas do Jukebox já funcionam de imediato. Syrinscape e YouTube precisam da extensão de navegador SceneScore for Roll20.',
    },
    ready: {
      body: 'O **SceneScore {version}** está pronto.',
      hint: 'Para ver um breve cartão de pronto sempre que a sandbox da API iniciar, ative “{setting}” nas Configurações.',
    },
    menu: {
      music: 'Música: **{name}**',
      musicManual: 'Música: **{name}** (escolha sua)',
      noMusic: 'Sem música de fundo.',
      effects: 'Efeitos: {names}',
      paused: 'Os gatilhos estão pausados. As playlists que você mesmo toca continuam funcionando.',
      noExtension: 'A extensão não está conectada, então os sons do Syrinscape não podem tocar.',
    },
    playlists: {
      none: 'Ainda não há playlists.',
      empty: 'Esta playlist ainda não tem sons.',
      background: '**Música de fundo**',
      effect: '**Efeitos**',
      kinds:
        'A música de fundo toca uma playlist por vez e para quando o gatilho dela termina. Os efeitos tocam por cima.',
      add: '**Adicionar um som**',
      whole: '**Playlist inteira**',
    },
    volumes: {
      body: 'O volume de cada fonte para todos. O do Jukebox só afeta as faixas que o SceneScore toca.',
    },
    sources: {
      mood: 'Clima do Syrinscape',
      element: 'Elemento do Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Volume do Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Música',
      ambience: 'Ambiente',
      effects: 'Efeitos',
      voice: 'Voz',
    },
    names: {
      video: 'Vídeo do YouTube',
      list: 'Playlist do YouTube',
    },
    triggerKinds: {
      page: 'Jogadores em uma página',
      split: 'Grupo dividido em uma página',
      combat: 'Ordem de turnos aberta',
      turn: 'Turno da criatura',
      area: 'Token em uma área',
      round: 'Nova rodada',
      death: 'Cai a 0 PV',
      revive: 'Curado de 0 PV',
      damage: 'Sofre dano',
      crit: '20 natural',
      fumble: '1 natural',
      text: 'Texto no chat',
      leave: 'Token sai de uma área',
      door: 'Porta',
    },
    who: {
      any: 'qualquer um',
      players: 'personagens dos jogadores',
      others: 'todos os demais',
      anyRolls: 'qualquer um',
      playersRolls: 'jogadores',
      othersRolls: 'o Mestre',
    },
    triggers: {
      none: 'Ainda não há gatilhos.',
      needPlaylist: 'Crie uma playlist primeiro: um gatilho toca uma playlist.',
      plays: 'Toca **{name}**',
      chooseKind: 'O que deve iniciar o som?',
      choosePlaylist: '**{kind}**: qual playlist deve tocar?',
      chooseWhat: '**{kind}** toca **{name}**. Escolha uma opção:',
      pageHint: 'Vale a página que você está vendo agora, não aquela em que os jogadores estão.',
      splitHint:
        'Vale a página que você está vendo agora. Toca enquanto estiver nela algum jogador que foi separado dos outros.',
      areaHint: 'Primeiro selecione o token que marca a área. Ele pode estar em qualquer camada.',
      doorHint:
        'Para uma porta específica, abra-a ou feche-a primeiro. Os Mods não conseguem ver qual porta você selecionou.',
      textHint:
        'Toca quando uma mensagem pública ou rolagem de qualquer pessoa no chat contém estas palavras, como o nome de uma magia.',
      onPage: 'só em {page}',
      damageDetail: '{amount} ou mais, {who}',
      textDetail: '“{text}”',
      opensAny: 'qualquer porta abre',
      closesAny: 'qualquer porta fecha',
      eitherAny: 'qualquer porta abre ou fecha',
      opensOne: 'uma porta específica abre',
      closesOne: 'uma porta específica fecha',
      eitherOne: 'uma porta específica abre ou fecha',
      deletedPage: 'uma página excluída',
      deletedToken: 'um personagem excluído',
      oneToken: 'um token específico',
    },
    choices: {
      selected: 'Token selecionado',
      byName: 'Por nome',
      players: 'Jogadores',
      others: 'Todos os demais',
      any: 'Qualquer um',
      anyPage: 'Qualquer página',
      thisPage: 'Esta página',
      text: 'Digitar as palavras',
      doorOpens: 'Qualquer porta abre',
      doorCloses: 'Qualquer porta fecha',
      lastOpens: 'Última porta abre',
      lastCloses: 'Última porta fecha',
    },
    buttons: {
      menu: 'Menu',
      play: 'Tocar',
      stop: 'Parar',
      stopall: 'Parar tudo',
      pause: 'Pausar gatilhos',
      resume: 'Retomar gatilhos',
      auto: 'Voltar aos gatilhos',
      playlists: 'Playlists',
      triggers: 'Gatilhos',
      board: 'Painel de sons',
      link: 'Link dos jogadores',
      status: 'Status',
      settings: 'Configurações',
      help: 'Ajuda',
      hideReady: 'Ocultar ao carregar',
      edit: 'Editar',
      on: 'Ativado',
      off: 'Desativado',
      newBackground: 'Nova música',
      newEffect: 'Novo efeito',
      percent: '{volume}%',
      volume: 'Volume {volume}%',
      loops: 'Repetir',
      once: 'Uma vez',
      remove: 'Excluir',
      delay: 'Atraso {delay} s',
      addMood: 'Clima',
      addElement: 'Elemento',
      addJukebox: 'Faixa do Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Toca todos os sons',
      pickOne: 'Toca um ao acaso',
      toEffect: 'Tornar efeito',
      toBackground: 'Tornar música',
      addTrigger: 'Adicionar gatilho',
      macro: 'Criar macro',
      rename: 'Renomear',
      delete: 'Excluir',
      turnOn: 'Ativar',
      turnOff: 'Desativar',
      test: 'Testar',
      changePlaylist: 'Trocar playlist',
      chance: 'Chance {chance}%',
      cooldown: 'Espera {cooldown} s',
      thisPage: 'Só esta página',
      anyPage: 'Qualquer página',
      editBoard: 'Alterar este painel',
      newGroup: 'Novo grupo',
      addPlaylist: 'Adicionar playlist',
      addSounds: 'Adicionar sons',
      allSounds: 'Todos eles',
      back: 'Voltar',
      export: 'Exportar',
      import: 'Importar',
    },
    board: {
      subtitle: 'Só o Mestre pode ver este folheto',
      open: 'Abrir o folheto do Painel de sons',
      background: 'Música',
      effect: 'Efeitos',
      empty: 'Ainda não há nada para tocar. Crie uma playlist primeiro.',
      none: 'Você ainda não tem grupos, então o folheto mostra todas as playlists. Crie um grupo para escolher você mesmo os botões.',
      noButtons: 'Este grupo ainda não tem botões.',
      chooseSounds: 'Adicionar sons de **{name}** a **{group}**:',
    },
    transfer: {
      open: 'Abrir o folheto',
      exported:
        'Suas playlists, seus gatilhos e os grupos do painel de sons estão em um folheto, prontos para outro jogo.',
      tied: 'Gatilhos deixados de fora, pois pertencem a um token ou a uma porta deste jogo: {count}.',
      exportBody:
        'Para usar isto em outro jogo, copie todo o texto abaixo. No outro jogo, digite !scenescore import, cole o texto no folheto que será criado, salve-o e clique em Importar.',
      importBody:
        'Substitua este texto pelo texto do folheto SceneScore - Export do seu outro jogo. Salve o folheto e clique em Importar no chat.',
      paste:
        'Cole o texto do folheto SceneScore - Export do seu outro jogo no folheto de importação e salve-o. Depois clique em Importar.',
      imported:
        'Playlists adicionadas: {playlists}. Gatilhos: {triggers}. Grupos do painel de sons: {groups}.',
      same: 'Já estavam aqui, então não foram adicionados de novo: {count}.',
      left: 'Deixados de fora, pois este jogo não tem a página, o personagem ou a faixa:',
    },
    ask: {
      channel: 'Canal',
      name: 'Nome',
      nameOptional: 'Nome (opcional)',
      volume: 'Volume, de 0 a 100',
      syrinscapeId: 'Número de ID do Syrinscape',
      track: 'Faixa do Jukebox',
      youtube: 'Link de vídeo ou playlist do YouTube',
      playlist: 'Playlist',
      tokenName: 'Nome do token',
      damage: 'Dano mínimo de uma só vez',
      text: 'Palavras a detectar',
      chance: 'Chance de tocar, de 1 a 100',
      cooldown: 'Segundos até poder tocar de novo',
      bar: 'Qual barra do token guarda os pontos de vida?',
      link: 'Link dos jogadores do Syrinscape',
      delete: 'Excluir {name} e seus gatilhos?',
      deleteGroup: 'Excluir o grupo {name}?',
      delay: 'Segundos de espera antes de tocar',
      language: 'Idioma',
    },
    values: {
      on: 'Ativado',
      off: 'Desativado',
      yes: 'Sim',
      no: 'Não',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Idioma', desc: 'O idioma dos cartões e folhetos.' },
      hpBar: {
        label: 'Barra do token com os pontos de vida',
        desc: 'A barra que os gatilhos de 0 PV, cura e dano acompanham: 1, 2 ou 3.',
      },
      cooldown: {
        label: 'Espera até um gatilho poder tocar de novo',
        desc: 'Em segundos. Cada gatilho também pode ter a sua.',
      },
      hiddenTokens: {
        label: 'Tokens na camada do Mestre também contam',
        desc: 'Vem desativado, para que um som não entregue uma emboscada.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Um breve cartão para o Mestre sempre que a sandbox da API inicia.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Extensão: **conectada** ({version})',
      notConnected: 'Extensão: **não conectada**',
      linkSet: 'O link dos jogadores está definido.',
      linkNotSet:
        'O link dos jogadores não está definido, então eles não conseguem ouvir o Syrinscape.',
      counts: 'Playlists: {playlists}. Gatilhos ativados: {triggers}.',
      problem: 'Último problema: {problem}',
    },
    link: {
      join: '**Áudio deste jogo.** Com a extensão SceneScore, clique no botão Join audio (entrar no áudio) dela. Sem a extensão, {open} e clique nele uma vez.',
      open: 'abra o player',
      removed:
        'O link dos jogadores foi removido deste jogo. Os jogadores que já o têm ainda podem usá-lo.',
    },
    tube: {
      playing: 'Tocando agora: {video}',
      stopped: 'O vídeo parou.',
      volume: 'Volume do vídeo: {volume}%',
    },
    macro: {
      made: 'A macro **{name}** está na sua coleção.',
    },
    help: {
      menu: 'Abre o menu.',
      play: 'Toca ou para uma playlist, pelo nome ou ID.',
      auto: 'Devolve a música aos gatilhos.',
      stopall: 'Para tudo.',
      pause: 'Pausa ou retoma os gatilhos.',
      volume:
        'Define o volume do Syrinscape, do Jukebox ou do YouTube para todos ou o aumenta ou diminui. Sem nada depois, abre o cartão Volume.',
      playlists: 'Lista as playlists.',
      new: 'Cria uma playlist de música de fundo ou de efeitos.',
      addSyrinscape: 'Adiciona um clima ou elemento do Syrinscape a uma playlist.',
      addJukebox: 'Adiciona uma faixa do Jukebox a uma playlist.',
      addYoutube: 'Adiciona um vídeo ou uma playlist do YouTube a uma playlist.',
      sound: 'Altera um som de uma playlist. O atraso é em segundos.',
      triggers: 'Lista os gatilhos ou adiciona um.',
      board: 'Escolhe os botões do folheto do Painel de sons.',
      press: 'Toca ou para uma playlist ou um dos seus sons. Para macros e para o painel de sons.',
      export: 'Coloca as playlists, os gatilhos e o painel de sons em um folheto, para outro jogo.',
      import: 'Adiciona o que outro jogo exportou.',
      handouts: 'Recria os folhetos de Ajuda e do Painel de sons.',
      link: 'Salva o link dos jogadores do Syrinscape e o envia a eles, ou o remove.',
      status: 'Mostra se a extensão está conectada.',
      set: 'Abre as configurações ou altera uma delas.',
      help: 'Mostra esta lista de comandos.',
    },
    failures: {
      'http-401': 'O Syrinscape não aceitou seu token. Confira-o nas opções da extensão.',
      'http-403': 'O Syrinscape recusou. Talvez sua assinatura não inclua este som.',
      'http-404': 'O Syrinscape não tem nenhum som com esse ID.',
      'no-token': 'Primeiro adicione seu token do Syrinscape nas opções da extensão.',
      timeout: 'O Syrinscape não respondeu a tempo.',
      network: 'Não foi possível acessar o Syrinscape.',
      late: 'Chegou tarde demais, então não foi tocado.',
      other: 'Não funcionou ({reason}).',
    },
    errors: {
      gmOnly: 'Só o Mestre pode usar os comandos do SceneScore.',
      unknownCommand: 'Comando do SceneScore desconhecido: {command}',
      noPlaylist: 'Não há nenhuma playlist chamada “{name}”.',
      emptyPlaylist: 'A playlist “{name}” ainda não tem sons.',
      noSound: 'Esse som não está mais na playlist.',
      noTrigger: 'Esse gatilho não existe mais.',
      unknownTrigger: 'Esse tipo de gatilho não existe.',
      notConnected:
        'A extensão SceneScore não está conectada, então o Syrinscape não pode tocar. Instale-a e recarregue esta página.',
      newUsage: 'Para criar uma playlist, use: new background ou new effect, seguido de um nome.',
      addUsage:
        'Para adicionar um som, use: add, o ID da playlist e depois mood, element, jukebox ou youtube.',
      nameUsed: 'Já existe uma playlist chamada “{name}”.',
      badValue: '“{value}” não pode ser usado aí.',
      badSetting: 'Não é possível definir {key} como “{value}”.',
      badSyrinscapeId: 'Isso não é um ID do Syrinscape. O ID é um número, como 1234.',
      badYoutube: 'Isso não é um link de vídeo ou playlist do YouTube.',
      badLink: 'Isso não é um link dos jogadores do Syrinscape. Ele termina em /player/.',
      noLink:
        'O link dos jogadores ainda não foi definido. Copie-o do Online Player do Syrinscape.',
      noTrack:
        'Não há nenhuma faixa do Jukebox chamada “{title}” neste jogo. Os Mods só veem as faixas que foram adicionadas ao jogo.',
      soundUsed: 'Esse som já está nesta playlist.',
      oneMood:
        'O Syrinscape toca um clima por vez, então uma playlist que toca tudo só pode ter um.',
      oneYoutube:
        'Só um item do YouTube pode tocar por vez, então uma playlist que toca tudo só pode ter um.',
      tooManyPlaylists: 'Um jogo pode ter no máximo {max} playlists.',
      tooManySounds: 'Uma playlist pode ter no máximo {max} sons.',
      tooManySoundsInAll: 'As playlists de um jogo podem ter no máximo {max} sons no total.',
      tooManyTriggers: 'Um jogo pode ter no máximo {max} gatilhos.',
      tooManyGroups: 'O painel de sons pode ter no máximo {max} grupos.',
      tooManyButtons: 'Um grupo do painel de sons pode ter no máximo {max} botões.',
      noGroup: 'Esse grupo do painel de sons não existe mais.',
      needsPage: 'Esse gatilho precisa de uma página. Vá até a página e escolha Esta página.',
      needsText: 'Esse gatilho precisa de palavras a detectar.',
      noDoor: 'Primeiro abra ou feche a porta, depois adicione o gatilho.',
      selectToken: 'Primeiro selecione o token da criatura, depois clique no botão de novo.',
      selectArea: 'Primeiro selecione o token que marca a área, depois clique no botão de novo.',
      internal: 'Algo deu errado no SceneScore. O console da API tem os detalhes.',
    },
    handout: {
      open: 'Abrir o folheto de Ajuda',
      subtitle: 'Música e sons a partir do que acontece no seu jogo',
      columns: {
        command: 'Comando',
        does: 'O que faz',
        key: 'Chave',
        setting: 'Configuração',
        code: 'Código',
        language: 'Idioma',
        native: 'Nome nativo',
        trigger: 'Gatilho',
        when: 'Quando toca',
        kind: 'Tipo',
        default: 'Padrão',
      },
      overview: {
        heading: 'Visão geral',
        body: 'O SceneScore toca música e efeitos sonoros a partir do que acontece no seu jogo, como os jogadores mudarem de página, um combate começar ou uma criatura cair a 0 PV. Você coloca sons em playlists e depois escolhe o que faz cada playlist tocar.',
        needs:
          'As faixas do Jukebox do Roll20 só precisam deste Mod. Syrinscape e YouTube também precisam da extensão de navegador SceneScore for Roll20, e o Syrinscape exige sua própria conta do Syrinscape.',
      },
      start: {
        heading: 'Primeiros passos',
        steps: [
          'Para usar Syrinscape ou YouTube, instale a extensão SceneScore for Roll20 e abra este jogo de novo.',
          'Clique no botão do SceneScore no topo da barra lateral do Roll20 e aceite o aviso.',
          'Para o Syrinscape, abra as opções da extensão e salve ali seu token do Syrinscape. Nunca coloque o token no Roll20.',
          'Na aba Audio (áudio), clique em Join audio (entrar no áudio) para você também ouvir o som.',
          'Crie uma playlist, adicione sons a ela e depois adicione um gatilho que a toque. Use o painel da extensão ou, para abrir o menu no chat, digite !scenescore.',
        ],
      },
      players: {
        heading: 'O que os jogadores precisam',
        body: 'Os jogadores ouvem as faixas do Jukebox normalmente. Para o Syrinscape, envie a eles o link dos jogadores uma vez: clique em Send the link to players (enviar o link aos jogadores) na aba Audio do painel, ou em Link dos jogadores no menu.',
        points: [
          'Com a extensão, os jogadores clicam em Join audio uma vez e ouvem tudo dentro do Roll20. Não precisam de token nem de configurações.',
          'Sem a extensão, eles clicam no link no chat, que abre o player do Syrinscape em outra aba. Os vídeos do YouTube aparecem como um link no chat.',
          'Cada jogador pode ajustar o próprio volume sem mudar o dos outros.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Uma playlist é um pequeno conjunto de sons. Ela pode misturar climas e elementos do Syrinscape, faixas do Jukebox e YouTube.',
        points: [
          'A música de fundo toca uma playlist por vez e para quando o gatilho dela termina. Os efeitos tocam por cima.',
          'Cada som tem seu próprio volume e pode se repetir ou tocar uma vez. A playlist inteira também tem um volume.',
          'Cada som tem um canal: Música, Ambiente, Efeitos ou Voz. Na extensão SceneScore, cada ouvinte pode definir o volume de cada canal só para si.',
          'Volume, no menu, define separadamente o volume do Syrinscape, do Jukebox e do YouTube para todos. O volume do Jukebox só afeta as faixas que o SceneScore toca.',
          'Um atraso faz um som começar alguns segundos depois do resto da playlist, como o trovão depois do relâmpago.',
          'Uma playlist pode tocar todos os seus sons ou um ao acaso.',
          'O Syrinscape repete climas, músicas e SFX por conta própria até serem parados, então tocar uma vez não tem efeito neles.',
          'Só um clima do Syrinscape e um vídeo do YouTube podem tocar por vez.',
        ],
        limits: 'Um jogo pode ter até {playlists} playlists de {sounds} sons cada.',
      },
      triggers: {
        heading: 'Gatilhos',
        body: 'Um gatilho toca uma playlist quando algo acontece. Quando mais de um pede música de fundo, vence o primeiro desta lista: sua própria escolha, o turno de uma criatura, o combate, uma área, a página de um grupo dividido, a página dos jogadores. Quando ele termina, o seguinte volta a assumir.',
        points: [
          'Os gatilhos de página usam a página que você está vendo ao adicioná-los, não aquela em que os jogadores estão.',
          'Para uma área, coloque um token sobre ela, selecione esse token e adicione o gatilho. O token pode estar em qualquer camada.',
          'Uma área só toca enquanto os jogadores, ou um jogador separado dos outros, estão na página dela.',
          'Para uma porta específica, primeiro abra ou feche essa porta e depois escolha Última porta.',
          'Tokens na camada do Mestre não tocam nada, a menos que você ative isso nas Configurações.',
          'Dano, cura e 0 PV seguem a barra do token escolhida nas Configurações.',
          'Pausar gatilhos interrompe todos eles. As playlists que você mesmo toca continuam funcionando.',
          'Depois de Parar tudo, um gatilho fica em silêncio até ser acionado de novo. Voltar aos gatilhos toca o que o jogo pede no momento.',
        ],
        lasting: 'Contínuo',
        moment: 'Pontual',
        kinds:
          'Um gatilho contínuo toca música de fundo enquanto a situação durar. Um gatilho pontual responde a algo que acontece uma única vez.',
        options:
          'Cada gatilho também pode ter uma chance de tocar, uma espera até poder tocar de novo e uma única página em que funciona. Um jogo pode ter até {triggers} gatilhos, e no máximo {effects} efeitos podem começar em um segundo.',
        when: {
          page: 'Toca enquanto os jogadores estão na página',
          split: 'Toca enquanto um jogador separado dos outros está na página',
          combat: 'Toca enquanto a ordem de turnos está aberta, em qualquer página ou em uma só',
          turn: 'Toca enquanto é o turno de um token, de um nome, dos personagens dos jogadores ou de todos os demais',
          area: 'Toca enquanto um token está dentro da área marcada por outro token',
          round: 'A ordem de turnos volta à primeira criatura, ou um contador de rodadas aumenta',
          death: 'Os pontos de vida de um token chegam a 0',
          revive: 'Os pontos de vida de um token sobem a partir de 0',
          damage: 'Um token perde de uma só vez pelo menos a quantidade que você escolher',
          crit: 'Um d20 que vale para a rolagem dá 20',
          fumble: 'Um d20 que vale para a rolagem dá 1',
          text: 'Uma mensagem pública ou rolagem contém as palavras que você escolheu',
          leave: 'Um token sai da área',
          door: 'Qualquer porta, ou uma porta específica, abre ou fecha',
        },
      },
      board: {
        heading: 'Painel de sons',
        body: 'O folheto SceneScore - Soundboard tem um botão para cada playlist. Para escolher você mesmo os botões, digite !scenescore board e crie grupos de playlists e sons avulsos. Se algo toca continuamente, clicar no botão dele o para.',
      },
      panel: {
        heading: 'O painel da extensão',
        points: [
          'Ele mostra o que está tocando, com um botão para parar cada som, e reúne suas playlists e seus gatilhos.',
          'Na aba Audio, você pode encaixá-lo ao lado da barra lateral ou mover o botão dele para o topo ou a base da barra lateral, ou para cima do mapa.',
          'O player do Syrinscape fica escondido. Show Syrinscape’s player (mostrar o player) o abre, para ver os avisos dele e escolher entre alto-falantes e fones de ouvido.',
          'As regras do YouTube dizem que os vídeos devem ficar à vista, então cada vídeo tem sua própria caixinha. Você pode movê-la e mudar o tamanho dela.',
        ],
      },
      transfer: {
        heading: 'Usando suas playlists em outro jogo',
        steps: [
          'Neste jogo, digite !scenescore export. Abra o folheto criado e copie o texto dele.',
          'No outro jogo, digite !scenescore import. Cole o texto no folheto criado e salve-o.',
          'Clique em Importar no cartão no chat.',
        ],
        body: 'Importar só adiciona: não altera nem exclui nada. Páginas, personagens e faixas do Jukebox são encontrados pelo nome. Gatilhos ligados a um token, uma área ou uma porta específica não são exportados.',
      },
      trouble: {
        heading: 'Se você não ouvir nada',
        points: [
          'Digite !scenescore status. Ele mostra se a extensão está conectada e qual foi o último problema.',
          'Confira se você clicou em Join audio e se a aba não está sem som.',
          'Se o painel disser que o Syrinscape não iniciou, clique uma vez dentro do player dele.',
          'Se a extensão não estiver conectada, recarregue o jogo.',
          'Alguns vídeos do YouTube não podem ser tocados em outros sites, e alguns mostram anúncios antes.',
          'Ainda vê anúncios com o YouTube Premium? O navegador pode estar bloqueando cookies de terceiros, e aí o YouTube não sabe que você fez login. Faça login no YouTube no mesmo navegador e depois permita cookies de terceiros para app.roll20.net nas configurações do navegador.',
        ],
      },
      privacy: {
        heading: 'Privacidade',
        body: 'Seu token do Syrinscape fica na extensão do navegador e só é enviado ao Syrinscape. Este Mod salva neste jogo as playlists, os gatilhos e o link dos jogadores, e nunca o token.',
        youtube:
          'Quando um som toca, o Syrinscape ou o YouTube pode ver o endereço IP de quem ouve, como nos próprios sites deles. Os vídeos do YouTube estão sujeitos a estes termos:',
      },
      authors: {
        heading: 'Para autores de Mods',
        body: 'Outros Mods podem tocar playlists pelo nome ou ID. Cada chamada retorna false quando a playlist não existe, exceto stopAll, que não retorna nada.',
        ready:
          'Enquanto o Roll20 não terminar de carregar, play e stop retornam false. Outros Mods também podem enviar os comandos do SceneScore com sendChat.',
      },
      commands: {
        heading: 'Comandos',
        body: 'Só o Mestre pode usar estes comandos.',
      },
      settings: {
        heading: 'Configurações',
        body: '“{language}” e “{ready}” também podem ser definidos na página do Mod, na tela API Scripts.',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Clique em um código para mudar o idioma dos cartões e folhetos.',
        panel: 'O painel da extensão de navegador só está disponível em inglês.',
      },
      credits: {
        heading: 'Créditos',
        unofficial:
          'O SceneScore não é oficial. Não é feito nem apoiado por Roll20, Syrinscape ou YouTube.',
      },
    },
  };

  const TRANSLATION$5 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Playlists',
      triggers: 'Acionadores',
      trigger: 'Acionador',
      newTrigger: 'Novo acionador',
      settings: 'Definições do SceneScore',
      status: 'Estado do SceneScore',
      help: 'Comandos do SceneScore',
      link: 'Link dos jogadores',
      board: 'Mesa de sons',
      export: 'Exportação do SceneScore',
      import: 'Importação para o SceneScore',
      volume: 'Volume',
    },
    welcome: {
      body: 'O **SceneScore {version}** está instalado. Crie uma playlist e depois adicione um acionador que a ponha a tocar. As faixas do Jukebox tocam de imediato. O Syrinscape e o YouTube precisam da extensão de browser SceneScore for Roll20.',
    },
    ready: {
      body: 'O **SceneScore {version}** está pronto.',
      hint: 'Para ver um breve cartão de pronto sempre que a sandbox da API arrancar, ative «{setting}» nas Definições.',
    },
    menu: {
      music: 'Música: **{name}**',
      musicManual: 'Música: **{name}** (escolha sua)',
      noMusic: 'Sem música de fundo.',
      effects: 'Efeitos: {names}',
      paused:
        'Os acionadores estão em pausa. As playlists que puser a tocar continuam a funcionar.',
      noExtension: 'A extensão não está ligada, por isso os sons do Syrinscape não podem tocar.',
    },
    playlists: {
      none: 'Ainda não há playlists.',
      empty: 'Esta playlist ainda não tem sons.',
      background: '**Música de fundo**',
      effect: '**Efeitos**',
      kinds:
        'A música de fundo toca uma playlist de cada vez e para quando o seu acionador termina. Os efeitos tocam por cima.',
      add: '**Adicionar um som**',
      whole: '**Toda a playlist**',
    },
    volumes: {
      body: 'O volume de cada fonte para todos. O do Jukebox só afeta as faixas que o SceneScore toca.',
    },
    sources: {
      mood: 'Ambiente do Syrinscape',
      element: 'Elemento do Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Volume do Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Música',
      ambience: 'Ambiente',
      effects: 'Efeitos',
      voice: 'Voz',
    },
    names: {
      video: 'Vídeo do YouTube',
      list: 'Playlist do YouTube',
    },
    triggerKinds: {
      page: 'Jogadores numa página',
      split: 'Grupo dividido numa página',
      combat: 'Ordem de turnos aberta',
      turn: 'Turno de uma criatura',
      area: 'Token numa área',
      round: 'Nova ronda',
      death: 'Cai para 0 PV',
      revive: 'Recupera de 0 PV',
      damage: 'Sofre dano',
      crit: '20 natural',
      fumble: '1 natural',
      text: 'Texto no chat',
      leave: 'Token que sai de uma área',
      door: 'Porta',
    },
    who: {
      any: 'qualquer um',
      players: 'personagens dos jogadores',
      others: 'todos os outros',
      anyRolls: 'qualquer um',
      playersRolls: 'os jogadores',
      othersRolls: 'o Mestre',
    },
    triggers: {
      none: 'Ainda não há acionadores.',
      needPlaylist: 'Crie primeiro uma playlist: um acionador põe uma playlist a tocar.',
      plays: 'Toca **{name}**',
      chooseKind: 'O que deve iniciar o som?',
      choosePlaylist: '**{kind}**: que playlist deve tocar?',
      chooseWhat: '**{kind}** toca **{name}**. Escolha uma opção:',
      pageHint: 'Refere-se à página que está a ver agora, não à página onde estão os jogadores.',
      splitHint:
        'Refere-se à página que está a ver agora. Toca enquanto lá estiver algum jogador separado dos outros.',
      areaHint: 'Selecione primeiro o token que marca a área. Pode estar em qualquer camada.',
      doorHint:
        'Para uma porta específica, abra-a ou feche-a primeiro. Os Mods não conseguem ver que porta está selecionada.',
      textHint:
        'Toca quando uma mensagem pública ou um lançamento de qualquer pessoa no chat contém estas palavras, por exemplo o nome de uma magia.',
      onPage: 'só em {page}',
      damageDetail: '{amount} ou mais, {who}',
      textDetail: '«{text}»',
      opensAny: 'qualquer porta abre',
      closesAny: 'qualquer porta fecha',
      eitherAny: 'qualquer porta abre ou fecha',
      opensOne: 'uma porta específica abre',
      closesOne: 'uma porta específica fecha',
      eitherOne: 'uma porta específica abre ou fecha',
      deletedPage: 'uma página eliminada',
      deletedToken: 'uma personagem eliminada',
      oneToken: 'um token específico',
    },
    choices: {
      selected: 'Token selecionado',
      byName: 'Por nome',
      players: 'Jogadores',
      others: 'Os outros',
      any: 'Qualquer um',
      anyPage: 'Qualquer página',
      thisPage: 'Esta página',
      text: 'Escrever as palavras',
      doorOpens: 'Qualquer porta abre',
      doorCloses: 'Qualquer porta fecha',
      lastOpens: 'Última porta abre',
      lastCloses: 'Última porta fecha',
    },
    buttons: {
      menu: 'Menu',
      play: 'Tocar',
      stop: 'Parar',
      stopall: 'Parar tudo',
      pause: 'Pausar acionadores',
      resume: 'Retomar acionadores',
      auto: 'Voltar aos acionadores',
      playlists: 'Playlists',
      triggers: 'Acionadores',
      board: 'Mesa de sons',
      link: 'Link dos jogadores',
      status: 'Estado',
      settings: 'Definições',
      help: 'Ajuda',
      hideReady: 'Ocultar ao carregar',
      edit: 'Editar',
      on: 'Ligado',
      off: 'Desligado',
      newBackground: 'Nova música',
      newEffect: 'Novo efeito',
      percent: '{volume}%',
      volume: 'Volume {volume}%',
      loops: 'Em ciclo',
      once: 'Uma vez',
      remove: 'Eliminar',
      delay: 'Atraso {delay} s',
      addMood: 'Ambiente',
      addElement: 'Elemento',
      addJukebox: 'Faixa do Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Toca todos os sons',
      pickOne: 'Toca um ao acaso',
      toEffect: 'Passar a efeito',
      toBackground: 'Passar a música',
      addTrigger: 'Adicionar acionador',
      macro: 'Criar uma macro',
      rename: 'Mudar o nome',
      delete: 'Eliminar',
      turnOn: 'Ligar',
      turnOff: 'Desligar',
      test: 'Testar',
      changePlaylist: 'Mudar playlist',
      chance: 'Probabilidade {chance}%',
      cooldown: 'Espera {cooldown} s',
      thisPage: 'Só esta página',
      anyPage: 'Qualquer página',
      editBoard: 'Alterar esta mesa',
      newGroup: 'Novo grupo',
      addPlaylist: 'Adicionar playlist',
      addSounds: 'Adicionar sons',
      allSounds: 'Todos',
      back: 'Voltar',
      export: 'Exportar',
      import: 'Importar',
    },
    board: {
      subtitle: 'Só o Mestre pode ver este folheto',
      open: 'Abrir o folheto da Mesa de sons',
      background: 'Música',
      effect: 'Efeitos',
      empty: 'Ainda não há nada para tocar. Crie primeiro uma playlist.',
      none: 'Ainda não tem grupos, por isso o folheto mostra todas as playlists. Crie um grupo para escolher os botões.',
      noButtons: 'Este grupo ainda não tem botões.',
      chooseSounds: 'Adicionar sons de **{name}** a **{group}**:',
    },
    transfer: {
      open: 'Abrir o folheto',
      exported:
        'As suas playlists, os acionadores e os grupos da mesa de sons estão num folheto, prontos para outro jogo.',
      tied: 'Acionadores deixados de fora, por pertencerem a um token ou a uma porta deste jogo: {count}.',
      exportBody:
        'Para usar isto noutro jogo, copie todo o texto abaixo. No outro jogo, escreva !scenescore import, cole o texto no folheto que é criado, guarde-o e clique em Importar.',
      importBody:
        'Substitua este texto pelo do folheto SceneScore - Export do seu outro jogo. Guarde o folheto e clique em Importar no chat.',
      paste:
        'Cole o texto do folheto SceneScore - Export do seu outro jogo no folheto de importação e guarde-o. Depois clique em Importar.',
      imported:
        'Playlists adicionadas: {playlists}. Acionadores: {triggers}. Grupos da mesa de sons: {groups}.',
      same: 'Já cá estavam, por isso não foram adicionados de novo: {count}.',
      left: 'Deixados de fora, porque este jogo não tem a página, a personagem ou a faixa:',
    },
    ask: {
      channel: 'Canal',
      name: 'Nome',
      nameOptional: 'Nome (opcional)',
      volume: 'Volume, de 0 a 100',
      syrinscapeId: 'Número de ID do Syrinscape',
      track: 'Faixa do Jukebox',
      youtube: 'Link de um vídeo ou de uma playlist do YouTube',
      playlist: 'Playlist',
      tokenName: 'Nome do token',
      damage: 'Dano mínimo de uma só vez',
      text: 'Palavras a detetar',
      chance: 'Probabilidade de tocar, de 1 a 100',
      cooldown: 'Segundos até poder tocar de novo',
      bar: 'Que barra do token contém os pontos de vida?',
      link: 'Link dos jogadores do Syrinscape',
      delete: 'Eliminar {name} e os seus acionadores?',
      deleteGroup: 'Eliminar o grupo {name}?',
      delay: 'Segundos de espera antes de tocar',
      language: 'Idioma',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
      yes: 'Sim',
      no: 'Não',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Idioma', desc: 'Idioma dos cartões e dos folhetos.' },
      hpBar: {
        label: 'Barra do token com os pontos de vida',
        desc: 'A barra que os acionadores de 0 PV, cura e dano vigiam: 1, 2 ou 3.',
      },
      cooldown: {
        label: 'Espera até um acionador poder tocar de novo',
        desc: 'Em segundos. Cada acionador também pode ter a sua.',
      },
      hiddenTokens: {
        label: 'Contar também os tokens da camada do Mestre',
        desc: 'Desligado de início, para que um som não denuncie uma emboscada.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Um breve cartão para o Mestre sempre que a sandbox da API arranca.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Extensão: **ligada** ({version})',
      notConnected: 'Extensão: **não ligada**',
      linkSet: 'O link dos jogadores está definido.',
      linkNotSet:
        'O link dos jogadores não está definido, por isso os jogadores não conseguem ouvir o Syrinscape.',
      counts: 'Playlists: {playlists}. Acionadores ligados: {triggers}.',
      problem: 'Último problema: {problem}',
    },
    link: {
      join: '**Áudio deste jogo.** Com a extensão SceneScore, clique no botão Join audio (entrar no áudio). Sem ela, {open} e clique nele uma vez.',
      open: 'abra o leitor',
      removed:
        'O link dos jogadores foi removido deste jogo. Os jogadores que já o têm podem continuar a usá-lo.',
    },
    tube: {
      playing: 'A tocar: {video}',
      stopped: 'O vídeo parou.',
      volume: 'Volume do vídeo: {volume}%',
    },
    macro: {
      made: 'A macro **{name}** está na sua coleção.',
    },
    help: {
      menu: 'Abre o menu.',
      play: 'Toca ou para uma playlist, pelo nome ou ID.',
      auto: 'Devolve a música aos acionadores.',
      stopall: 'Para tudo.',
      pause: 'Pausa ou retoma os acionadores.',
      volume:
        'Define o volume do Syrinscape, do Jukebox ou do YouTube para todos, ou aumenta-o ou diminui-o. Sem nada a seguir, abre o cartão Volume.',
      playlists: 'Mostra a lista de playlists.',
      new: 'Cria uma playlist de música de fundo ou de efeitos.',
      addSyrinscape: 'Adiciona um ambiente ou um elemento do Syrinscape a uma playlist.',
      addJukebox: 'Adiciona uma faixa do Jukebox a uma playlist.',
      addYoutube: 'Adiciona um vídeo ou uma playlist do YouTube a uma playlist.',
      sound: 'Altera um som de uma playlist. O atraso é em segundos.',
      triggers: 'Mostra a lista de acionadores, ou adiciona um.',
      board: 'Escolhe os botões do folheto da Mesa de sons.',
      press: 'Toca ou para uma playlist ou um dos seus sons. Para macros e para a mesa de sons.',
      export: 'Põe as playlists, os acionadores e a mesa de sons num folheto, para outro jogo.',
      import: 'Adiciona o que outro jogo exportou.',
      handouts: 'Volta a escrever os folhetos de Ajuda e da Mesa de sons.',
      link: 'Guarda o link do Syrinscape para os jogadores e envia-lho, ou remove-o.',
      status: 'Mostra se a extensão está ligada.',
      set: 'Abre as definições, ou altera uma delas.',
      help: 'Mostra esta lista de comandos.',
    },
    failures: {
      'http-401':
        'O Syrinscape não aceitou o seu token de acesso. Verifique-o nas opções da extensão.',
      'http-403': 'O Syrinscape recusou. A sua subscrição pode não incluir este som.',
      'http-404': 'O Syrinscape não tem nenhum som com esse ID.',
      'no-token': 'Adicione primeiro o seu token de acesso do Syrinscape nas opções da extensão.',
      timeout: 'O Syrinscape não respondeu a tempo.',
      network: 'Não foi possível contactar o Syrinscape.',
      late: 'Chegou demasiado tarde, por isso não tocou.',
      other: 'Não funcionou ({reason}).',
    },
    errors: {
      gmOnly: 'Só o Mestre pode utilizar os comandos do SceneScore.',
      unknownCommand: 'Comando do SceneScore desconhecido: {command}',
      noPlaylist: 'Não há nenhuma playlist chamada «{name}».',
      emptyPlaylist: 'A playlist «{name}» ainda não tem sons.',
      noSound: 'Esse som já não está na playlist.',
      noTrigger: 'Esse acionador já não existe.',
      unknownTrigger: 'Esse tipo de acionador não existe.',
      notConnected:
        'A extensão SceneScore não está ligada, por isso o Syrinscape não pode tocar. Instale-a e recarregue esta página.',
      newUsage: 'Para criar uma playlist, use: new background ou new effect, e depois um nome.',
      addUsage:
        'Para adicionar um som, use: add, o ID da playlist e depois mood, element, jukebox ou youtube.',
      nameUsed: 'Já há uma playlist chamada «{name}».',
      badValue: '«{value}» não pode ser usado aí.',
      badSetting: 'Não é possível definir {key} como «{value}».',
      badSyrinscapeId: 'Isso não é um ID do Syrinscape. É um número, por exemplo 1234.',
      badYoutube: 'Isso não é um link de um vídeo ou de uma playlist do YouTube.',
      badLink: 'Isso não é um link dos jogadores do Syrinscape. Termina em /player/.',
      noLink:
        'O link dos jogadores ainda não está definido. Copie-o do Online Player do Syrinscape.',
      noTrack:
        'Não há nenhuma faixa do Jukebox chamada «{title}» neste jogo. Os Mods só veem as faixas que foram adicionadas ao jogo.',
      soundUsed: 'Esse som já está nesta playlist.',
      oneMood:
        'O Syrinscape toca um ambiente de cada vez, por isso uma playlist que toca tudo só pode ter um.',
      oneYoutube:
        'Só pode tocar um item do YouTube de cada vez, por isso uma playlist que toca tudo só pode ter um.',
      tooManyPlaylists: 'Um jogo pode ter, no máximo, {max} playlists.',
      tooManySounds: 'Uma playlist pode ter, no máximo, {max} sons.',
      tooManySoundsInAll: 'As playlists de um jogo podem ter, no máximo, {max} sons no total.',
      tooManyTriggers: 'Um jogo pode ter, no máximo, {max} acionadores.',
      tooManyGroups: 'A mesa de sons pode ter, no máximo, {max} grupos.',
      tooManyButtons: 'Um grupo da mesa de sons pode ter, no máximo, {max} botões.',
      noGroup: 'Esse grupo da mesa de sons já não existe.',
      needsPage: 'Esse acionador precisa de uma página. Vá à página e escolha Esta página.',
      needsText: 'Esse acionador precisa de palavras a detetar.',
      noDoor: 'Abra ou feche primeiro a porta e depois adicione o acionador.',
      selectToken: 'Selecione primeiro o token da criatura e clique novamente no botão.',
      selectArea: 'Selecione primeiro o token que marca a área e clique novamente no botão.',
      internal: 'Algo correu mal no SceneScore. A consola da API tem os detalhes.',
    },
    handout: {
      open: 'Abrir o folheto de Ajuda',
      subtitle: 'Música e sons a partir do que acontece no seu jogo',
      columns: {
        command: 'Comando',
        does: 'O que faz',
        key: 'Chave',
        setting: 'Definição',
        code: 'Código',
        language: 'Idioma',
        native: 'Nome nativo',
        trigger: 'Acionador',
        when: 'Quando toca',
        kind: 'Tipo',
        default: 'Predefinição',
      },
      overview: {
        heading: 'O que é',
        body: 'O SceneScore toca música e efeitos sonoros a partir do que acontece no seu jogo, por exemplo quando os jogadores mudam de página, começa um combate ou uma criatura cai para 0 PV. Junte sons em playlists e depois escolha o que põe cada uma a tocar.',
        needs:
          'As faixas do Jukebox do Roll20 só precisam deste Mod. O Syrinscape e o YouTube precisam também da extensão de browser SceneScore for Roll20, e para o Syrinscape é preciso ter uma conta Syrinscape própria.',
      },
      start: {
        heading: 'Primeiros passos',
        steps: [
          'Para o Syrinscape ou o YouTube, instale a extensão SceneScore for Roll20 e volte a abrir este jogo.',
          'Clique no botão SceneScore no topo da barra lateral do Roll20 e aceite o aviso.',
          'Para o Syrinscape, abra as opções da extensão e guarde lá o seu token de acesso do Syrinscape. Nunca ponha esse token no Roll20.',
          'No separador Audio, clique em Join audio (entrar no áudio) para também ouvir o som.',
          'Crie uma playlist, adicione-lhe sons e depois adicione um acionador que a ponha a tocar. Use o painel da extensão, ou abra o menu no chat escrevendo !scenescore.',
        ],
      },
      players: {
        heading: 'O que os jogadores precisam',
        body: 'Os jogadores ouvem as faixas do Jukebox como habitualmente. Para o Syrinscape, envie-lhes uma vez o link dos jogadores: clique em Send the link to players (enviar o link aos jogadores) no separador Audio do painel, ou em Link dos jogadores no menu.',
        points: [
          'Com a extensão, os jogadores clicam uma vez em Join audio (entrar no áudio) e ouvem tudo dentro do Roll20. Não precisam de token de acesso nem de definições.',
          'Sem a extensão, clicam no link no chat, que abre o leitor do Syrinscape noutro separador. Os vídeos do YouTube aparecem como um link no chat.',
          'Cada jogador pode ajustar o seu próprio volume sem alterar o dos outros.',
        ],
      },
      playlists: {
        heading: 'Playlists',
        body: 'Uma playlist é um pequeno conjunto de sons. Pode misturar ambientes e elementos do Syrinscape, faixas do Jukebox e YouTube.',
        points: [
          'A música de fundo toca uma playlist de cada vez e para quando o seu acionador termina. Os efeitos tocam por cima.',
          'Cada som tem o seu próprio volume e pode tocar em ciclo ou uma vez. A playlist inteira também tem um volume.',
          'Cada som tem um canal: Música, Ambiente, Efeitos ou Voz. Na extensão SceneScore, cada ouvinte pode definir o volume de cada canal só para si.',
          '«Volume», no menu, define separadamente o volume do Syrinscape, do Jukebox e do YouTube para todos. O volume do Jukebox só afeta as faixas que o SceneScore toca.',
          'Um atraso faz um som começar alguns segundos depois do resto da playlist, como o trovão depois do relâmpago.',
          'Uma playlist pode tocar todos os seus sons, ou um ao acaso.',
          'O Syrinscape repete sozinho os ambientes, a música e os SFX até serem parados, por isso «Uma vez» não tem efeito neles.',
          'Só podem tocar um ambiente do Syrinscape e um vídeo do YouTube de cada vez.',
        ],
        limits: 'Um jogo pode ter até {playlists} playlists de {sounds} sons cada uma.',
      },
      triggers: {
        heading: 'Acionadores',
        body: 'Um acionador põe uma playlist a tocar quando algo acontece. Se mais do que um pedir música de fundo, ganha o primeiro desta lista: a sua própria escolha, o turno de uma criatura, o combate, uma área, a página de um grupo dividido, a página dos jogadores. Quando termina, entra o seguinte.',
        points: [
          'Os acionadores de página usam a página que está a ver quando os adiciona, não a página onde estão os jogadores.',
          'Para uma área, ponha um token por cima, selecione-o e adicione o acionador. O token pode estar em qualquer camada.',
          'Uma área só toca enquanto os jogadores, ou um jogador separado dos outros, estão na página dela.',
          'Para uma porta específica, abra-a ou feche-a primeiro e depois escolha «Última porta».',
          'Os tokens da camada do Mestre não fazem tocar nada, a não ser que ligue essa opção nas Definições.',
          'O dano, a cura e os 0 PV seguem a barra do token escolhida nas Definições.',
          '«Pausar acionadores» para-os a todos. As playlists que puser a tocar continuam a funcionar.',
          'Depois de «Parar tudo», um acionador fica em silêncio até voltar a disparar. «Voltar aos acionadores» toca o que o jogo pede nesse momento.',
        ],
        lasting: 'Contínuo',
        moment: 'Pontual',
        kinds:
          'Um acionador contínuo toca música de fundo enquanto a situação durar. Um acionador pontual responde a algo que acontece uma só vez.',
        options:
          'Cada acionador também pode ter uma probabilidade de tocar, uma espera até poder tocar de novo e uma única página onde funciona. Um jogo pode ter até {triggers} acionadores e, num segundo, podem começar, no máximo, {effects} efeitos.',
        when: {
          page: 'Toca enquanto os jogadores estão na página',
          split: 'Toca enquanto está na página um jogador separado dos outros',
          combat: 'Toca enquanto a ordem de turnos está aberta, em qualquer página ou só numa',
          turn: 'Toca enquanto é o turno de um token, de um nome, das personagens dos jogadores ou de todos os outros',
          area: 'Toca enquanto um token está dentro da área marcada por outro token',
          round: 'A ordem de turnos volta à primeira criatura, ou um contador de rondas aumenta',
          death: 'Os pontos de vida de um token chegam a 0',
          revive: 'Os pontos de vida de um token sobem a partir de 0',
          damage: 'Um token perde de uma só vez, pelo menos, a quantidade que escolher',
          crit: 'Sai 20 num d20 que conta para o lançamento',
          fumble: 'Sai 1 num d20 que conta para o lançamento',
          text: 'Uma mensagem pública ou um lançamento contém as palavras que escolheu',
          leave: 'Um token sai da área',
          door: 'Qualquer porta, ou uma porta específica, abre ou fecha',
        },
      },
      board: {
        heading: 'Mesa de sons',
        body: 'O folheto SceneScore - Soundboard tem um botão para cada playlist. Para escolher os botões, escreva !scenescore board e crie grupos de playlists e de sons individuais. Se algo ficar a tocar continuamente, clique de novo no botão para o parar.',
      },
      panel: {
        heading: 'O painel da extensão',
        points: [
          'Mostra o que está a tocar, com um botão para parar cada som, e contém as suas playlists e acionadores.',
          'No separador Audio, pode acoplá-lo ao lado da barra lateral, ou mover o botão dele para o topo ou o fundo dessa barra ou para cima do mapa.',
          'O leitor do Syrinscape fica escondido. Show Syrinscape’s player (mostrar o leitor) abre-o, para ver os avisos dele e escolher entre colunas e auscultadores.',
          'As regras do YouTube exigem que os vídeos estejam sempre à vista, por isso cada vídeo tem a sua própria caixa pequena. Pode movê-la e mudar-lhe o tamanho.',
        ],
      },
      transfer: {
        heading: 'Usar as suas playlists noutro jogo',
        steps: [
          'Neste jogo, escreva !scenescore export. Abra o folheto que é criado e copie o texto.',
          'No outro jogo, escreva !scenescore import. Cole o texto no folheto que é criado e guarde-o.',
          'Clique em Importar no cartão do chat.',
        ],
        body: 'Importar só adiciona: não altera nem elimina nada. As páginas, as personagens e as faixas do Jukebox são encontradas pelo nome. Os acionadores de um token, uma área ou uma porta específica não são exportados.',
      },
      trouble: {
        heading: 'Se não ouvir nada',
        points: [
          'Escreva !scenescore status. Mostra se a extensão está ligada e qual foi o último problema.',
          'Confirme que clicou em Join audio (entrar no áudio) e que o separador não está sem som.',
          'Se o painel disser que o Syrinscape não arrancou, clique uma vez dentro do leitor dele.',
          'Se a extensão não estiver ligada, recarregue o jogo.',
          'Alguns vídeos do YouTube não podem ser reproduzidos noutros sites, e alguns mostram primeiro anúncios.',
          'Continua a ver anúncios com o YouTube Premium? O navegador pode estar a bloquear cookies de terceiros, e assim o YouTube não sabe que tem a sessão iniciada. Inicie sessão no YouTube no mesmo navegador e depois permita cookies de terceiros para app.roll20.net nas definições do navegador.',
        ],
      },
      privacy: {
        heading: 'Privacidade',
        body: 'O seu token de acesso do Syrinscape fica na extensão de browser e só é enviado ao Syrinscape. Este Mod guarda neste jogo as playlists, os acionadores e o link dos jogadores, mas nunca o token de acesso.',
        youtube:
          'Quando um som toca, o Syrinscape ou o YouTube podem ver o endereço IP de quem ouve, tal como nos seus próprios sites. Os vídeos do YouTube estão sujeitos a estes termos:',
      },
      authors: {
        heading: 'Para autores de Mods',
        body: 'Outros Mods podem tocar playlists pelo nome ou ID. Cada chamada devolve false quando a playlist não existe, exceto stopAll, que não devolve nada.',
        ready:
          'Enquanto o Roll20 não acabar de carregar, play e stop devolvem false. Outros Mods também podem enviar os comandos do SceneScore com sendChat.',
      },
      commands: {
        heading: 'Comandos',
        body: 'Só o Mestre pode utilizar estes comandos.',
      },
      settings: {
        heading: 'Definições',
        body: '«{language}» e «{ready}» também podem ser definidos na página do Mod, no ecrã API Scripts.',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Clique num código para mudar o idioma dos cartões e dos folhetos.',
        panel: 'O painel da extensão de browser só está disponível em inglês.',
      },
      credits: {
        heading: 'Créditos',
        unofficial:
          'O SceneScore não é oficial. Não é feito nem apoiado pelo Roll20, pelo Syrinscape ou pelo YouTube.',
      },
    },
  };

  const TRANSLATION$4 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Плейлисты',
      triggers: 'Триггеры',
      trigger: 'Триггер',
      newTrigger: 'Новый триггер',
      settings: 'Настройки SceneScore',
      status: 'Состояние SceneScore',
      help: 'Команды SceneScore',
      link: 'Ссылка для игроков',
      board: 'Саундборд',
      export: 'Экспорт SceneScore',
      import: 'Импорт SceneScore',
      volume: 'Громкость',
    },
    welcome: {
      body: '**SceneScore {version}** установлен. Создайте плейлист, затем добавьте триггер, который его включит. Треки Jukebox играют сразу. Для Syrinscape и YouTube нужно браузерное расширение SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    menu: {
      music: 'Музыка: **{name}**',
      musicManual: 'Музыка: **{name}** (ваш выбор)',
      noMusic: 'Фоновая музыка не играет.',
      effects: 'Эффекты: {names}',
      paused: 'Триггеры на паузе. Плейлисты, которые вы включаете сами, по-прежнему работают.',
      noExtension: 'Расширение не подключено, поэтому звуки Syrinscape не будут играть.',
    },
    playlists: {
      none: 'Плейлистов пока нет.',
      empty: 'В этом плейлисте пока нет звуков.',
      background: '**Фоновая музыка**',
      effect: '**Эффекты**',
      kinds:
        'В фоне играет только один плейлист за раз; он умолкает, когда заканчивается его триггер. Эффекты звучат поверх музыки.',
      add: '**Добавить звук**',
      whole: '**Весь плейлист**',
    },
    volumes: {
      body: 'Громкость каждого источника для всех. Для Jukebox она действует только на треки, которые включает SceneScore.',
    },
    sources: {
      mood: 'Атмосфера Syrinscape',
      element: 'Элемент Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Громкость Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Музыка',
      ambience: 'Окружение',
      effects: 'Эффекты',
      voice: 'Голос',
    },
    names: {
      video: 'Видео YouTube',
      list: 'Плейлист YouTube',
    },
    triggerKinds: {
      page: 'Игроки на странице',
      split: 'Разделённый отряд на странице',
      combat: 'Открыт трекер ходов',
      turn: 'Ход существа',
      area: 'Токен в области',
      round: 'Новый раунд',
      death: 'Падение до 0 хитов',
      revive: 'Лечение с 0 хитов',
      damage: 'Получение урона',
      crit: 'Натуральная 20',
      fumble: 'Натуральная 1',
      text: 'Текст в чате',
      leave: 'Токен покидает область',
      door: 'Дверь',
    },
    who: {
      any: 'кто угодно',
      players: 'персонажи игроков',
      others: 'все остальные',
      anyRolls: 'кто угодно',
      playersRolls: 'игроки',
      othersRolls: 'мастер',
    },
    triggers: {
      none: 'Триггеров пока нет.',
      needPlaylist: 'Сначала создайте плейлист: триггер включает именно его.',
      plays: 'Включает: **{name}**',
      chooseKind: 'Что должно запускать звук?',
      choosePlaylist: '**{kind}**: какой плейлист включить?',
      chooseWhat: '**{kind}**: включится **{name}**. Выберите вариант:',
      pageHint: 'Имеется в виду страница, которую вы сейчас видите, а не та, где находятся игроки.',
      splitHint:
        'Имеется в виду страница, которую вы сейчас видите. Плейлист играет, пока на ней есть хотя бы один игрок, перемещённый отдельно от остальных.',
      areaHint: 'Сначала выделите токен, который обозначает область. Он может быть на любом слое.',
      doorHint:
        'Если нужна одна конкретная дверь, сначала откройте или закройте её. Mod не видит, какую дверь вы выделили.',
      textHint:
        'Срабатывает, когда в чьём-либо открытом сообщении или броске в чате есть эти слова, например название заклинания.',
      onPage: 'только на странице {page}',
      damageDetail: '{amount} и больше, {who}',
      textDetail: '«{text}»',
      opensAny: 'открывается любая дверь',
      closesAny: 'закрывается любая дверь',
      eitherAny: 'открывается или закрывается любая дверь',
      opensOne: 'открывается одна дверь',
      closesOne: 'закрывается одна дверь',
      eitherOne: 'открывается или закрывается одна дверь',
      deletedPage: 'удалённая страница',
      deletedToken: 'удалённый персонаж',
      oneToken: 'один токен',
    },
    choices: {
      selected: 'Выделенный токен',
      byName: 'По имени',
      players: 'Игроки',
      others: 'Все остальные',
      any: 'Кто угодно',
      anyPage: 'Любая страница',
      thisPage: 'Эта страница',
      text: 'Ввести слова',
      doorOpens: 'Любая дверь: открытие',
      doorCloses: 'Любая дверь: закрытие',
      lastOpens: 'Последняя дверь: открытие',
      lastCloses: 'Последняя дверь: закрытие',
    },
    buttons: {
      menu: 'Меню',
      play: 'Играть',
      stop: 'Стоп',
      stopall: 'Остановить всё',
      pause: 'Пауза триггеров',
      resume: 'Возобновить триггеры',
      auto: 'Назад к триггерам',
      playlists: 'Плейлисты',
      triggers: 'Триггеры',
      board: 'Саундборд',
      link: 'Ссылка для игроков',
      status: 'Состояние',
      settings: 'Настройки',
      help: 'Справка',
      hideReady: 'Скрыть при запуске',
      edit: 'Изменить',
      on: 'Вкл.',
      off: 'Выкл.',
      newBackground: 'Новая музыка',
      newEffect: 'Новый эффект',
      percent: '{volume}%',
      volume: 'Громкость {volume}%',
      loops: 'По кругу',
      once: 'Один раз',
      remove: 'Удалить',
      delay: 'Задержка {delay} с',
      addMood: 'Атмосфера',
      addElement: 'Элемент',
      addJukebox: 'Трек Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Играют все звуки',
      pickOne: 'Играет случайный',
      toEffect: 'Сделать эффектом',
      toBackground: 'Сделать музыкой',
      addTrigger: 'Добавить триггер',
      macro: 'Создать макрос',
      rename: 'Переименовать',
      delete: 'Удалить',
      turnOn: 'Включить',
      turnOff: 'Выключить',
      test: 'Проверить',
      changePlaylist: 'Сменить плейлист',
      chance: 'Шанс {chance}%',
      cooldown: 'Перерыв {cooldown} с',
      thisPage: 'Только эта страница',
      anyPage: 'Любая страница',
      editBoard: 'Изменить саундборд',
      newGroup: 'Новая группа',
      addPlaylist: 'Добавить плейлист',
      addSounds: 'Добавить звуки',
      allSounds: 'Все',
      back: 'Назад',
      export: 'Экспорт',
      import: 'Импорт',
    },
    board: {
      subtitle: 'Этот раздаточный материал видит только мастер',
      open: 'Открыть раздаточный материал с саундбордом',
      background: 'Музыка',
      effect: 'Эффекты',
      empty: 'Включать пока нечего. Сначала создайте плейлист.',
      none: 'Групп пока нет, поэтому раздаточный материал показывает все плейлисты. Создайте группу, чтобы самим выбрать её кнопки.',
      noButtons: 'В этой группе пока нет кнопок.',
      chooseSounds: 'Добавить звуки из плейлиста **{name}** в группу **{group}**:',
    },
    transfer: {
      open: 'Открыть раздаточный материал',
      exported:
        'Ваши плейлисты, триггеры и группы саундборда сохранены в раздаточном материале и готовы для другой игры.',
      tied: 'Пропущено триггеров, привязанных к одному токену или одной двери в этой игре: {count}.',
      exportBody:
        'Чтобы использовать это в другой игре, скопируйте весь текст ниже. В другой игре введите !scenescore import, вставьте текст в созданный раздаточный материал, сохраните его и нажмите «Импорт».',
      importBody:
        'Замените этот текст текстом раздаточного материала SceneScore - Export из другой вашей игры. Сохраните материал, затем нажмите «Импорт» в чате.',
      paste:
        'Вставьте текст раздаточного материала SceneScore - Export из другой вашей игры в материал для импорта и сохраните его. Затем нажмите «Импорт».',
      imported:
        'Добавлено плейлистов: {playlists}. Триггеров: {triggers}. Групп саундборда: {groups}.',
      same: 'Уже есть здесь, поэтому не добавлено повторно: {count}.',
      left: 'Пропущено, потому что в этой игре нет такой страницы, персонажа или трека:',
    },
    ask: {
      channel: 'Канал',
      name: 'Название',
      nameOptional: 'Название (необязательно)',
      volume: 'Громкость, от 0 до 100',
      syrinscapeId: 'Номер ID в Syrinscape',
      track: 'Трек Jukebox',
      youtube: 'Ссылка на видео или плейлист YouTube',
      playlist: 'Плейлист',
      tokenName: 'Имя токена',
      damage: 'Минимальный урон за один раз',
      text: 'На какие слова реагировать',
      chance: 'Шанс срабатывания, от 1 до 100',
      cooldown: 'Через сколько секунд можно сыграть снова',
      bar: 'В какой полоске токена указаны хиты?',
      link: 'Ссылка для игроков из Syrinscape',
      delete: 'Удалить {name} вместе с триггерами?',
      deleteGroup: 'Удалить группу {name}?',
      delay: 'Сколько секунд ждать перед началом',
      language: 'Язык',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
      yes: 'Да',
      no: 'Нет',
      seconds: '{value} с',
    },
    settings: {
      language: { label: 'Язык', desc: 'Язык карточек и раздаточных материалов.' },
      hpBar: {
        label: 'Полоска токена с хитами',
        desc: 'Полоска, за которой следят триггеры 0 хитов, лечения и урона: 1, 2 или 3.',
      },
      cooldown: {
        label: 'Перерыв перед повторным срабатыванием триггера',
        desc: 'В секундах. Каждому триггеру можно задать и свой.',
      },
      hiddenTokens: {
        label: 'Учитывать токены на слое мастера',
        desc: 'По умолчанию выключено, чтобы звук не выдал засаду.',
      },
      showReadyMessage: {
        label: 'Сообщение о готовности при запуске',
        desc: 'Короткая карточка для мастера при каждом запуске песочницы API.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Расширение: **подключено** ({version})',
      notConnected: 'Расширение: **не подключено**',
      linkSet: 'Ссылка для игроков задана.',
      linkNotSet: 'Ссылка для игроков не задана, поэтому игроки не слышат Syrinscape.',
      counts: 'Плейлистов: {playlists}. Включённых триггеров: {triggers}.',
      problem: 'Последняя проблема: {problem}',
    },
    link: {
      join: '**Звук для этой игры.** Если у вас есть расширение SceneScore, нажмите в нём кнопку Join audio (подключить звук). Если нет, {open} и щёлкните в нём один раз.',
      open: 'откройте плеер',
      removed:
        'Ссылка для игроков удалена из этой игры. Те, у кого она уже есть, по-прежнему могут ею пользоваться.',
    },
    tube: {
      playing: 'Сейчас играет: {video}',
      stopped: 'Видео остановлено.',
      volume: 'Громкость видео: {volume}%',
    },
    macro: {
      made: 'Макрос **{name}** добавлен в вашу коллекцию.',
    },
    help: {
      menu: 'Открыть меню.',
      play: 'Включить или остановить плейлист по названию или ID.',
      auto: 'Вернуть управление музыкой триггерам.',
      stopall: 'Остановить всё.',
      pause: 'Поставить триггеры на паузу или возобновить их.',
      volume:
        'Задать громкость Syrinscape, Jukebox или YouTube для всех или изменить её на указанную величину. Без параметров команда открывает карточку «Громкость».',
      playlists: 'Показать список плейлистов.',
      new: 'Создать плейлист с фоновой музыкой или эффектами.',
      addSyrinscape: 'Добавить в плейлист атмосферу или элемент Syrinscape.',
      addJukebox: 'Добавить в плейлист трек Jukebox.',
      addYoutube: 'Добавить в плейлист видео или плейлист YouTube.',
      sound: 'Изменить один звук плейлиста. Задержка указывается в секундах.',
      triggers: 'Показать список триггеров или добавить новый.',
      board: 'Выбрать кнопки для раздаточного материала с саундбордом.',
      press: 'Включить или остановить плейлист либо один из его звуков. Для макросов и саундборда.',
      export: 'Сохранить плейлисты, триггеры и саундборд в раздаточный материал для другой игры.',
      import: 'Добавить то, что экспортировано из другой игры.',
      handouts: 'Пересоздать раздаточные материалы со справкой и саундбордом.',
      link: 'Сохранить ссылку Syrinscape для игроков и отправить её им или удалить её.',
      status: 'Показать, подключено ли расширение.',
      set: 'Открыть настройки или изменить одну из них.',
      help: 'Показать этот список команд.',
    },
    failures: {
      'http-401': 'Syrinscape не принял ваш токен доступа. Проверьте его в параметрах расширения.',
      'http-403': 'Syrinscape отказал. Возможно, этот звук не входит в вашу подписку.',
      'http-404': 'В Syrinscape нет звука с таким ID.',
      'no-token': 'Сначала добавьте свой токен доступа Syrinscape в параметрах расширения.',
      timeout: 'Syrinscape не ответил вовремя.',
      network: 'Не удалось связаться с Syrinscape.',
      late: 'Команда пришла слишком поздно, поэтому звук не включился.',
      other: 'Не получилось ({reason}).',
    },
    errors: {
      gmOnly: 'Команды SceneScore может использовать только мастер.',
      unknownCommand: 'Неизвестная команда SceneScore: {command}',
      noPlaylist: 'Плейлиста «{name}» нет.',
      emptyPlaylist: 'В плейлисте «{name}» пока нет звуков.',
      noSound: 'Этого звука больше нет в плейлисте.',
      noTrigger: 'Этого триггера больше нет.',
      unknownTrigger: 'Такого вида триггеров нет.',
      notConnected:
        'Расширение SceneScore не подключено, поэтому Syrinscape не может играть. Установите его, затем перезагрузите эту страницу.',
      newUsage: 'Чтобы создать плейлист, введите: new background или new effect, затем название.',
      addUsage:
        'Чтобы добавить звук, введите: add, ID плейлиста, затем mood, element, jukebox или youtube.',
      nameUsed: 'Плейлист «{name}» уже есть.',
      badValue: 'Значение «{value}» здесь не подходит.',
      badSetting: 'Нельзя установить {key} в «{value}».',
      badSyrinscapeId: 'Это не ID из Syrinscape. Нужно число, например 1234.',
      badYoutube: 'Это не ссылка на видео или плейлист YouTube.',
      badLink: 'Это не ссылка Syrinscape для игроков. Такая ссылка заканчивается на /player/.',
      noLink: 'Ссылка для игроков ещё не задана. Скопируйте её из Online Player в Syrinscape.',
      noTrack:
        'В Jukebox этой игры нет трека «{title}». Mod видит только треки, добавленные в игру.',
      soundUsed: 'Этот звук уже есть в плейлисте.',
      oneMood:
        'Syrinscape играет только одну атмосферу за раз, поэтому в плейлисте, где играют все звуки, может быть лишь одна.',
      oneYoutube:
        'Одновременно может играть только одна запись YouTube, поэтому в плейлисте, где играют все звуки, может быть лишь одна.',
      tooManyPlaylists: 'Максимум плейлистов в игре: {max}.',
      tooManySounds: 'Максимум звуков в плейлисте: {max}.',
      tooManySoundsInAll: 'Максимум звуков во всех плейлистах игры вместе: {max}.',
      tooManyTriggers: 'Максимум триггеров в игре: {max}.',
      tooManyGroups: 'Максимум групп в саундборде: {max}.',
      tooManyButtons: 'Максимум кнопок в группе саундборда: {max}.',
      noGroup: 'Этой группы саундборда больше нет.',
      needsPage: 'Этому триггеру нужна страница. Перейдите на неё, затем выберите «Эта страница».',
      needsText: 'Этому триггеру нужны слова, на которые он будет реагировать.',
      noDoor: 'Сначала откройте или закройте дверь, затем добавьте триггер.',
      selectToken: 'Сначала выделите токен существа, затем нажмите кнопку ещё раз.',
      selectArea:
        'Сначала выделите токен, который обозначает область, затем нажмите кнопку ещё раз.',
      internal: 'В SceneScore что-то пошло не так. Подробности в консоли API.',
    },
    handout: {
      open: 'Открыть раздаточный материал со справкой',
      subtitle: 'Музыка и звуки в ответ на события вашей игры',
      columns: {
        command: 'Команда',
        does: 'Что делает',
        key: 'Ключ',
        setting: 'Настройка',
        code: 'Код',
        language: 'Язык',
        native: 'Самоназвание',
        trigger: 'Триггер',
        when: 'Когда играет',
        kind: 'Тип',
        default: 'По умолчанию',
      },
      overview: {
        heading: 'Что это',
        body: 'SceneScore включает музыку и звуковые эффекты в ответ на события игры: игроки перешли на другую страницу, начался бой, хиты существа упали до 0. Вы собираете звуки в плейлисты, а затем выбираете, что запускает каждый из них.',
        needs:
          'Для треков Jukebox в Roll20 достаточно этого Mod. Для Syrinscape и YouTube нужно ещё браузерное расширение SceneScore for Roll20, а для Syrinscape — и ваша собственная учётная запись Syrinscape.',
      },
      start: {
        heading: 'С чего начать',
        steps: [
          'Для Syrinscape или YouTube установите расширение SceneScore for Roll20, затем откройте эту игру заново.',
          'Нажмите кнопку SceneScore вверху боковой панели Roll20 и примите уведомление.',
          'Для Syrinscape откройте параметры расширения и сохраните там свой токен доступа Syrinscape. Никогда не вводите его в Roll20.',
          'На вкладке Audio нажмите Join audio (подключить звук), чтобы слышать звук самим.',
          'Создайте плейлист, добавьте в него звуки, затем добавьте триггер, который его включит. Используйте панель расширения или введите !scenescore, чтобы открыть меню в чате.',
        ],
      },
      players: {
        heading: 'Что нужно игрокам',
        body: 'Треки Jukebox игроки слышат как обычно. Для Syrinscape один раз отправьте им ссылку для игроков: нажмите Send the link to players (отправить ссылку игрокам) на вкладке Audio панели или «Ссылка для игроков» в меню.',
        points: [
          'С расширением игроки один раз нажимают Join audio и слышат всё прямо в Roll20. Ни токен доступа, ни настройки им не нужны.',
          'Без расширения они нажимают ссылку в чате, и плеер Syrinscape открывается в другой вкладке. Видео YouTube появляются в чате в виде ссылки.',
          'Каждый игрок может настроить громкость у себя, не меняя её у других.',
        ],
      },
      playlists: {
        heading: 'Плейлисты',
        body: 'Плейлист — это небольшой набор звуков. В нём можно сочетать атмосферы и элементы Syrinscape, треки Jukebox и YouTube.',
        points: [
          'В фоне играет только один плейлист за раз; он умолкает, когда заканчивается его триггер. Эффекты звучат поверх музыки.',
          'У каждого звука своя громкость, и он может играть по кругу или один раз. Громкость есть и у всего плейлиста.',
          'У каждого звука есть канал: Музыка, Окружение, Эффекты или Голос. В расширении SceneScore каждый слушатель может настроить громкость каждого канала только для себя.',
          'Кнопка «Громкость» в меню задаёт для всех громкость Syrinscape, Jukebox и YouTube, каждого по отдельности. Громкость Jukebox действует только на треки, которые включает SceneScore.',
          'С задержкой звук начинается через несколько секунд после остального плейлиста, как гром после молнии.',
          'Плейлист может играть все свои звуки или один случайный.',
          'Syrinscape сам повторяет атмосферы, музыку и SFX, пока их не остановят, поэтому «Один раз» на них не действует.',
          'Одновременно могут играть только одна атмосфера Syrinscape и одно видео YouTube.',
        ],
        limits:
          'Максимум плейлистов в игре: {playlists}. Максимум звуков в одном плейлисте: {sounds}.',
      },
      triggers: {
        heading: 'Триггеры',
        body: 'Триггер включает плейлист, когда что-то происходит. Если фоновую музыку требуют сразу несколько, побеждает первый по этому списку: ваш собственный выбор, ход существа, бой, область, страница разделённого отряда, страница игроков. Когда он заканчивается, музыку берёт на себя следующий.',
        points: [
          'Триггеры страниц относятся к странице, которую вы видите при их добавлении, а не к той, где находятся игроки.',
          'Чтобы задать область, накройте её токеном, выделите его, затем добавьте триггер. Токен может быть на любом слое.',
          'Область звучит, только пока на её странице находятся игроки или игрок, отделённый от остальных.',
          'Если нужна одна конкретная дверь, сначала откройте или закройте её, затем выберите «Последняя дверь».',
          'Токены на слое мастера ничего не включают, если не разрешить это в Настройках.',
          'Урон, лечение и 0 хитов определяются по полоске токена, выбранной в Настройках.',
          '«Пауза триггеров» останавливает их все. Плейлисты, которые вы включаете сами, по-прежнему работают.',
          'После «Остановить всё» триггер молчит, пока не сработает снова. «Назад к триггерам» включает то, что подходит к текущему моменту игры.',
        ],
        lasting: 'Длительный',
        moment: 'Мгновенный',
        kinds:
          'Длительный триггер играет фоновую музыку, пока выполняется его условие. Мгновенный срабатывает на разовое событие.',
        options:
          'Каждому триггеру можно также задать шанс срабатывания, перерыв перед повторным срабатыванием и одну страницу, которой он ограничен. Максимум триггеров в игре: {triggers}. Максимум эффектов, запускаемых за одну секунду: {effects}.',
        when: {
          page: 'Играет, пока на странице находятся игроки',
          split: 'Играет, пока на странице есть игрок, перемещённый отдельно от остальных',
          combat: 'Играет, пока открыт трекер ходов, на любой странице или только на одной',
          turn: 'Играет, пока ходит выбранный токен, существо с заданным именем, персонажи игроков или все остальные',
          area: 'Играет, пока токен находится в области, которую обозначает другой токен',
          round: 'Трекер ходов возвращается к первому существу, или растёт счётчик раундов',
          death: 'Хиты токена падают до 0',
          revive: 'Хиты токена поднимаются с 0',
          damage: 'Токен теряет за один раз не меньше хитов, чем вы указали',
          crit: 'На d20, который идёт в зачёт, выпадает 20',
          fumble: 'На d20, который идёт в зачёт, выпадает 1',
          text: 'В открытом сообщении или броске есть ваши слова',
          leave: 'Токен покидает область',
          door: 'Открывается или закрывается любая дверь или одна конкретная',
        },
      },
      board: {
        heading: 'Саундборд',
        body: 'В раздаточном материале SceneScore - Soundboard есть кнопка для каждого плейлиста. Чтобы выбрать кнопки самим, введите !scenescore board и создайте группы из плейлистов и отдельных звуков. Если что-то играет непрерывно, повторное нажатие его кнопки остановит звук.',
      },
      panel: {
        heading: 'Панель расширения',
        points: [
          'Она показывает, что сейчас играет, с кнопкой остановки у каждого звука, и содержит ваши плейлисты и триггеры.',
          'На вкладке Audio её можно закрепить рядом с боковой панелью или переместить её кнопку вверх или вниз боковой панели либо поверх карты.',
          'Плеер Syrinscape остаётся скрытым. Show Syrinscape’s player (показать плеер) открывает его, чтобы увидеть его уведомления или выбрать динамики либо наушники.',
          'По правилам YouTube видео должно оставаться на виду, поэтому у него есть своё небольшое окошко. Его можно двигать и менять в размере.',
        ],
      },
      transfer: {
        heading: 'Как перенести плейлисты в другую игру',
        steps: [
          'В этой игре введите !scenescore export. Откройте созданный раздаточный материал и скопируйте его текст.',
          'В другой игре введите !scenescore import. Вставьте текст в созданный раздаточный материал и сохраните его.',
          'Нажмите «Импорт» на карточке в чате.',
        ],
        body: 'Импорт только добавляет: он ничего не меняет и не удаляет. Страницы, персонажи и треки Jukebox находятся по названиям. Триггеры для одного токена, одной области или одной двери не экспортируются.',
      },
      trouble: {
        heading: 'Если ничего не слышно',
        points: [
          'Введите !scenescore status. Вы увидите, подключено ли расширение и какой была последняя проблема.',
          'Проверьте, что вы нажали Join audio и что звук вкладки не выключен.',
          'Если панель сообщает, что Syrinscape не запустился, щёлкните один раз внутри его плеера.',
          'Если расширение не подключено, перезагрузите игру.',
          'Некоторые видео YouTube нельзя смотреть на других сайтах, а перед некоторыми сначала идёт реклама.',
          'Видите рекламу даже с YouTube Premium? Возможно, браузер блокирует сторонние файлы cookie, и YouTube не знает, что вы вошли в аккаунт. Войдите в YouTube в том же браузере, а затем разрешите в его настройках сторонние файлы cookie для app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'Конфиденциальность',
        body: 'Ваш токен доступа Syrinscape хранится в браузерном расширении и отправляется только в Syrinscape. Этот Mod сохраняет в игре плейлисты, триггеры и ссылку для игроков, но никогда не сохраняет токен доступа.',
        youtube:
          'Когда играет звук, Syrinscape или YouTube видит IP-адрес слушателя, как и на собственном сайте. На видео YouTube распространяются эти условия:',
      },
      authors: {
        heading: 'Для авторов Mod',
        body: 'Другие Mod могут включать плейлисты по названию или ID. Каждый вызов возвращает false, если такого плейлиста нет, кроме stopAll, который ничего не возвращает.',
        ready:
          'Пока Roll20 не загрузится, play и stop возвращают false. Другие Mod могут также отправлять команды SceneScore через sendChat.',
      },
      commands: {
        heading: 'Команды',
        body: 'Эти команды может использовать только мастер.',
      },
      settings: {
        heading: 'Настройки',
        body: 'Настройки «{language}» и «{ready}» можно также изменить на странице этого Mod на экране API Scripts.',
      },
      languages: {
        heading: 'Языки',
        body: 'Нажмите код, чтобы сменить язык карточек и раздаточных материалов.',
        panel: 'Сама панель браузерного расширения доступна только на английском.',
      },
      credits: {
        heading: 'Авторы',
        unofficial:
          'SceneScore — неофициальный Mod. Roll20, Syrinscape и YouTube его не создавали и не поддерживают.',
      },
    },
  };

  const TRANSLATION$3 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Spellistor',
      triggers: 'Utlösare',
      trigger: 'Utlösare',
      newTrigger: 'Ny utlösare',
      settings: 'Inställningar för SceneScore',
      status: 'Status för SceneScore',
      help: 'Kommandon för SceneScore',
      link: 'Spelarlänk',
      board: 'Soundboard',
      export: 'Export från SceneScore',
      import: 'Import till SceneScore',
      volume: 'Volym',
    },
    welcome: {
      body: '**SceneScore {version}** är installerat. Skapa en spellista och lägg sedan till en utlösare som spelar den. Jukebox-spår spelas direkt. För Syrinscape och YouTube behövs webbläsartillägget SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** är redo.',
      hint: 'Slå på ”{setting}” under Inställningar för att se ett kort redo-kort varje gång API-sandlådan startar.',
    },
    menu: {
      music: 'Musik: **{name}**',
      musicManual: 'Musik: **{name}** (ditt val)',
      noMusic: 'Ingen bakgrundsmusik.',
      effects: 'Effekter: {names}',
      paused: 'Utlösarna är pausade. Spellistor som du spelar själv fungerar fortfarande.',
      noExtension: 'Tillägget är inte anslutet, så ljud från Syrinscape kan inte spelas.',
    },
    playlists: {
      none: 'Det finns inga spellistor än.',
      empty: 'Den här spellistan har inga ljud än.',
      background: '**Bakgrundsmusik**',
      effect: '**Effekter**',
      kinds:
        'Bara en spellista med bakgrundsmusik spelas i taget, och den stoppas när dess utlösare upphör. Effekter spelas ovanpå.',
      add: '**Lägg till ett ljud**',
      whole: '**Hela spellistan**',
    },
    volumes: {
      body: 'Hur högt varje källa låter för alla. Jukebox gäller bara spår som SceneScore spelar.',
    },
    sources: {
      mood: 'Syrinscape-stämning',
      element: 'Syrinscape-element',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape-volym',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Musik',
      ambience: 'Atmosfär',
      effects: 'Effekter',
      voice: 'Röst',
    },
    names: {
      video: 'YouTube-video',
      list: 'YouTube-spellista',
    },
    triggerKinds: {
      page: 'Spelare på en sida',
      split: 'Delad grupp på en sida',
      combat: 'Turn Tracker öppen',
      turn: 'En varelses tur',
      area: 'Token i ett område',
      round: 'Ny runda',
      death: 'Faller till 0 KP',
      revive: 'Helad från 0 KP',
      damage: 'Tar skada',
      crit: 'Naturlig 20',
      fumble: 'Naturlig 1',
      text: 'Chattext',
      leave: 'Token lämnar ett område',
      door: 'Dörr',
    },
    who: {
      any: 'vem som helst',
      players: 'spelarnas rollpersoner',
      others: 'alla andra',
      anyRolls: 'vem som helst',
      playersRolls: 'spelare',
      othersRolls: 'SL',
    },
    triggers: {
      none: 'Det finns inga utlösare än.',
      needPlaylist: 'Skapa en spellista först: en utlösare spelar en spellista.',
      plays: 'Spelar **{name}**',
      chooseKind: 'Vad ska starta ljudet?',
      choosePlaylist: '**{kind}**: vilken spellista ska spelas?',
      chooseWhat: '**{kind}** spelar **{name}**. Välj ett alternativ:',
      pageHint: 'Det gäller sidan du tittar på nu, inte den som spelarna är på.',
      splitHint:
        'Det gäller sidan du tittar på nu. Ljudet spelas så länge någon spelare som skilts från de andra är där.',
      areaHint:
        'Markera först den token som visar området. Den kan ligga på vilket lager som helst.',
      doorHint:
        'Om det bara ska gälla en viss dörr öppnar eller stänger du den först. Mods kan inte se vilken dörr du har markerat.',
      textHint:
        'Spelas när någons offentliga chattmeddelande eller slag innehåller de här orden, till exempel namnet på en besvärjelse.',
      onPage: 'bara på {page}',
      damageDetail: '{amount} eller mer, {who}',
      textDetail: '”{text}”',
      opensAny: 'vilken dörr som helst öppnas',
      closesAny: 'vilken dörr som helst stängs',
      eitherAny: 'vilken dörr som helst öppnas eller stängs',
      opensOne: 'en viss dörr öppnas',
      closesOne: 'en viss dörr stängs',
      eitherOne: 'en viss dörr öppnas eller stängs',
      deletedPage: 'en borttagen sida',
      deletedToken: 'en borttagen rollperson',
      oneToken: 'en viss token',
    },
    choices: {
      selected: 'Markerad token',
      byName: 'Efter namn',
      players: 'Spelare',
      others: 'Alla andra',
      any: 'Vem som helst',
      anyPage: 'Alla sidor',
      thisPage: 'Den här sidan',
      text: 'Skriv orden',
      doorOpens: 'Alla dörrar: öppnas',
      doorCloses: 'Alla dörrar: stängs',
      lastOpens: 'Senaste dörren: öppnas',
      lastCloses: 'Senaste dörren: stängs',
    },
    buttons: {
      menu: 'Meny',
      play: 'Spela',
      stop: 'Stoppa',
      stopall: 'Stoppa allt',
      pause: 'Pausa utlösare',
      resume: 'Återuppta utlösare',
      auto: 'Tillbaka till utlösare',
      playlists: 'Spellistor',
      triggers: 'Utlösare',
      board: 'Soundboard',
      link: 'Spelarlänk',
      status: 'Status',
      settings: 'Inställningar',
      help: 'Hjälp',
      hideReady: 'Dölj vid start',
      edit: 'Redigera',
      on: 'På',
      off: 'Av',
      newBackground: 'Ny musik',
      newEffect: 'Ny effekt',
      percent: '{volume} %',
      volume: 'Volym {volume} %',
      loops: 'Upprepa',
      once: 'En gång',
      remove: 'Ta bort',
      delay: 'Fördröj {delay} s',
      addMood: 'Stämning',
      addElement: 'Element',
      addJukebox: 'Jukebox-spår',
      addYoutube: 'YouTube',
      pickAll: 'Spelar alla ljud',
      pickOne: 'Spelar ett slumpat',
      toEffect: 'Gör till effekt',
      toBackground: 'Gör till musik',
      addTrigger: 'Ny utlösare',
      macro: 'Skapa ett makro',
      rename: 'Byt namn',
      delete: 'Ta bort',
      turnOn: 'Slå på',
      turnOff: 'Stäng av',
      test: 'Testa',
      changePlaylist: 'Byt spellista',
      chance: 'Chans {chance} %',
      cooldown: 'Vänta {cooldown} s',
      thisPage: 'Bara den här sidan',
      anyPage: 'Alla sidor',
      editBoard: 'Ändra soundboard',
      newGroup: 'Ny grupp',
      addPlaylist: 'Lägg till spellista',
      addSounds: 'Lägg till ljud',
      allSounds: 'Alla',
      back: 'Tillbaka',
      export: 'Exportera',
      import: 'Importera',
    },
    board: {
      subtitle: 'Bara spelledaren kan se den här handouten',
      open: 'Öppna Soundboard-handouten',
      background: 'Musik',
      effect: 'Effekter',
      empty: 'Det finns inget att spela än. Skapa en spellista först.',
      none: 'Du har inga grupper än, så handouten visar alla spellistor. Skapa en grupp för att välja knapparna själv.',
      noButtons: 'Den här gruppen har inga knappar än.',
      chooseSounds: 'Lägg till ljud från **{name}** i **{group}**:',
    },
    transfer: {
      open: 'Öppna handouten',
      exported:
        'Dina spellistor, utlösare och soundboardgrupper ligger i en handout, redo för ett annat spel.',
      tied: 'Utelämnade utlösare, eftersom de hör till en viss token eller dörr i det här spelet: {count}.',
      exportBody:
        'Kopiera all text nedan för att använda den i ett annat spel. Skriv !scenescore import i det andra spelet, klistra in texten i handouten som skapas, spara den och klicka sedan på Importera.',
      importBody:
        'Ersätt den här texten med texten från handouten SceneScore - Export i ditt andra spel. Spara handouten och klicka sedan på Importera i chatten.',
      paste:
        'Klistra in texten från handouten SceneScore - Export i ditt andra spel i importhandouten och spara den. Klicka sedan på Importera.',
      imported:
        'Tillagda spellistor: {playlists}. Utlösare: {triggers}. Soundboardgrupper: {groups}.',
      same: 'Finns redan här, så de lades inte till igen: {count}.',
      left: 'Utelämnat, eftersom sidan, rollpersonen eller spåret inte finns i det här spelet:',
    },
    ask: {
      channel: 'Kanal',
      name: 'Namn',
      nameOptional: 'Namn (valfritt)',
      volume: 'Volym, 0 till 100',
      syrinscapeId: 'ID-nummer från Syrinscape',
      track: 'Jukebox-spår',
      youtube: 'Länk till en YouTube-video eller -spellista',
      playlist: 'Spellista',
      tokenName: 'Tokens namn',
      damage: 'Minsta skada på en gång',
      text: 'Ord att lyssna efter',
      chance: 'Chans att det spelas, 1 till 100',
      cooldown: 'Sekunder innan det kan spelas igen',
      bar: 'Vilken av tokens mätare visar kroppspoäng?',
      link: 'Spelarlänk från Syrinscape',
      delete: 'Ta bort {name} och tillhörande utlösare?',
      deleteGroup: 'Ta bort gruppen {name}?',
      delay: 'Sekunder att vänta innan det spelas',
      language: 'Språk',
    },
    values: {
      on: 'På',
      off: 'Av',
      yes: 'Ja',
      no: 'Nej',
      seconds: '{value} s',
    },
    settings: {
      language: { label: 'Språk', desc: 'Språket på korten och handoutsen.' },
      hpBar: {
        label: 'Tokenmätare med kroppspoäng',
        desc: 'Mätaren som utlösarna för 0 KP, helning och skada håller koll på: 1, 2 eller 3.',
      },
      cooldown: {
        label: 'Väntetid innan en utlösare kan spela igen',
        desc: 'I sekunder. Varje utlösare kan också ha en egen.',
      },
      hiddenTokens: {
        label: 'Tokens på SL-lagret räknas också',
        desc: 'Av som standard, så att ett ljud inte avslöjar ett bakhåll.',
      },
      showReadyMessage: {
        label: 'Visa redo-meddelandet vid start',
        desc: 'Ett litet kort till spelledaren varje gång API-sandlådan startar.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Tillägg: **anslutet** ({version})',
      notConnected: 'Tillägg: **inte anslutet**',
      linkSet: 'Spelarlänken är angiven.',
      linkNotSet: 'Spelarlänken är inte angiven, så spelarna kan inte höra Syrinscape.',
      counts: 'Spellistor: {playlists}. Påslagna utlösare: {triggers}.',
      problem: 'Senaste problemet: {problem}',
    },
    link: {
      join: '**Ljud för det här spelet.** Om du har SceneScore-tillägget klickar du på dess knapp ”Join audio” (slå på ljudet). Annars: {open} och klicka i den en gång.',
      open: 'öppna ljudspelaren',
      removed:
        'Spelarlänken har tagits bort från det här spelet. Spelare som redan har den kan fortfarande använda den.',
    },
    tube: {
      playing: 'Spelas nu: {video}',
      stopped: 'Videon har stoppats.',
      volume: 'Videovolym: {volume} %',
    },
    macro: {
      made: 'Makrot **{name}** finns i din samling.',
    },
    help: {
      menu: 'Öppna menyn.',
      play: 'Spela eller stoppa en spellista, med dess namn eller ID.',
      auto: 'Låt utlösarna styra musiken igen.',
      stopall: 'Stoppa allt.',
      pause: 'Pausa eller återuppta utlösarna.',
      volume:
        'Ställ in hur högt Syrinscape, Jukebox eller YouTube låter för alla, eller höj eller sänk volymen en bit. Utan något efter öppnar kommandot kortet ”Volym”.',
      playlists: 'Visa spellistorna.',
      new: 'Skapa en spellista med bakgrundsmusik eller effekter.',
      addSyrinscape: 'Lägg till en stämning eller ett element från Syrinscape i en spellista.',
      addJukebox: 'Lägg till ett Jukebox-spår i en spellista.',
      addYoutube: 'Lägg till en video eller spellista från YouTube i en spellista.',
      sound: 'Ändra ett ljud i en spellista. Fördröjningen anges i sekunder.',
      triggers: 'Visa utlösarna, eller lägg till en.',
      board: 'Välj knapparna i Soundboard-handouten.',
      press: 'Spela eller stoppa en spellista eller ett av dess ljud. För makron och soundboarden.',
      export: 'Lägg spellistor, utlösare och soundboard i en handout, för ett annat spel.',
      import: 'Lägg till det som exporterats från ett annat spel.',
      handouts: 'Skriv om handoutsen för hjälp och soundboard.',
      link: 'Spara spelarnas Syrinscape-länk och skicka den till dem, eller ta bort den.',
      status: 'Visa om tillägget är anslutet.',
      set: 'Öppna inställningarna, eller ändra en av dem.',
      help: 'Visa den här kommandolistan.',
    },
    failures: {
      'http-401':
        'Syrinscape godkände inte din åtkomsttoken. Kontrollera den i tilläggets alternativ.',
      'http-403': 'Syrinscape nekade. Ljudet kanske inte ingår i din prenumeration.',
      'http-404': 'Syrinscape har inget ljud med det ID:t.',
      'no-token': 'Lägg först in din åtkomsttoken för Syrinscape i tilläggets alternativ.',
      timeout: 'Syrinscape svarade inte i tid.',
      network: 'Det gick inte att nå Syrinscape.',
      late: 'Det kom fram för sent och spelades därför inte.',
      other: 'Det fungerade inte ({reason}).',
    },
    errors: {
      gmOnly: 'Bara spelledaren kan använda SceneScore-kommandon.',
      unknownCommand: 'Okänt SceneScore-kommando: {command}',
      noPlaylist: 'Det finns ingen spellista som heter ”{name}”.',
      emptyPlaylist: 'Spellistan ”{name}” har inga ljud än.',
      noSound: 'Det ljudet finns inte längre i spellistan.',
      noTrigger: 'Den utlösaren finns inte längre.',
      unknownTrigger: 'Den sortens utlösare finns inte.',
      notConnected:
        'SceneScore-tillägget är inte anslutet, så Syrinscape kan inte spela. Installera det och ladda sedan om den här sidan.',
      newUsage:
        'Så här skapar du en spellista: new background eller new effect, och sedan ett namn.',
      addUsage:
        'Så här lägger du till ett ljud: add, spellistans ID, och sedan mood, element, jukebox eller youtube.',
      nameUsed: 'Det finns redan en spellista som heter ”{name}”.',
      badValue: '”{value}” kan inte användas där.',
      badSetting: 'Kan inte sätta {key} till ”{value}”.',
      badSyrinscapeId: 'Det är inte ett Syrinscape-ID. Det är ett tal, till exempel 1234.',
      badYoutube: 'Det är inte en länk till en video eller spellista på YouTube.',
      badLink: 'Det är inte en spelarlänk från Syrinscape. Den slutar på /player/.',
      noLink: 'Ingen spelarlänk är angiven än. Kopiera den från Online Player hos Syrinscape.',
      noTrack:
        'Det finns inget Jukebox-spår som heter ”{title}” i det här spelet. Mods kan bara se spår som har lagts till i spelet.',
      soundUsed: 'Det ljudet finns redan i den här spellistan.',
      oneMood:
        'Syrinscape spelar en stämning i taget, så en spellista som spelar allt kan bara innehålla en.',
      oneYoutube:
        'Bara ett klipp från YouTube kan spelas i taget, så en spellista som spelar allt kan bara innehålla ett.',
      tooManyPlaylists: 'Ett spel kan ha högst {max} spellistor.',
      tooManySounds: 'En spellista kan ha högst {max} ljud.',
      tooManySoundsInAll: 'Spellistorna i ett spel kan ha högst {max} ljud totalt.',
      tooManyTriggers: 'Ett spel kan ha högst {max} utlösare.',
      tooManyGroups: 'Soundboarden kan ha högst {max} grupper.',
      tooManyButtons: 'En soundboardgrupp kan ha högst {max} knappar.',
      noGroup: 'Den soundboardgruppen finns inte längre.',
      needsPage: 'Den utlösaren behöver en sida. Gå till sidan och välj sedan ”Den här sidan”.',
      needsText: 'Den utlösaren behöver några ord att lyssna efter.',
      noDoor: 'Öppna eller stäng dörren först och lägg sedan till utlösaren.',
      selectToken: 'Markera varelsens token först och klicka sedan på knappen igen.',
      selectArea: 'Markera först den token som visar området och klicka sedan på knappen igen.',
      internal: 'Något gick fel i SceneScore. API-konsolen har detaljerna.',
    },
    handout: {
      open: 'Öppna hjälp-handouten',
      subtitle: 'Musik och ljud utifrån det som händer i ditt spel',
      columns: {
        command: 'Kommando',
        does: 'Vad det gör',
        key: 'Nyckel',
        setting: 'Inställning',
        code: 'Kod',
        language: 'Språk',
        native: 'Eget namn',
        trigger: 'Utlösare',
        when: 'När den spelar',
        kind: 'Typ',
        default: 'Standard',
      },
      overview: {
        heading: 'Översikt',
        body: 'SceneScore spelar musik och ljudeffekter utifrån det som händer i ditt spel, till exempel när spelarna flyttas till en sida, en strid börjar eller en varelse faller till 0 KP. Du lägger ljud i spellistor och väljer sedan vad som startar varje spellista.',
        needs:
          'För spår i Roll20:s Jukebox räcker den här Mod:en. Syrinscape och YouTube kräver också webbläsartillägget SceneScore for Roll20, och för Syrinscape behöver du ett eget Syrinscape-konto.',
      },
      start: {
        heading: 'Kom igång',
        steps: [
          'För Syrinscape eller YouTube installerar du tillägget SceneScore for Roll20 och öppnar sedan det här spelet igen.',
          'Klicka på SceneScore-knappen högst upp i Roll20:s sidofält och godkänn meddelandet.',
          'För Syrinscape öppnar du tilläggets alternativ och sparar din åtkomsttoken för Syrinscape där. Skriv aldrig in åtkomsttoken i Roll20.',
          'Klicka på ”Join audio” (slå på ljudet) på fliken ”Audio” för att själv höra ljudet.',
          'Skapa en spellista, lägg till ljud i den och lägg sedan till en utlösare som spelar den. Använd tilläggets panel, eller öppna menyn i chatten med !scenescore.',
        ],
      },
      players: {
        heading: 'Vad spelarna behöver',
        body: 'Spelarna hör Jukebox-spår som vanligt. För Syrinscape skickar du spelarlänken till dem en gång: klicka på ”Send the link to players” (skicka länken till spelarna) på panelens flik ”Audio”, eller på ”Spelarlänk” i menyn.',
        points: [
          'Med tillägget klickar spelarna på ”Join audio” en gång och hör allt inne i Roll20. De behöver ingen åtkomsttoken och inga inställningar.',
          'Utan tillägget klickar de på länken i chatten, som öppnar ljudspelaren från Syrinscape i en annan flik. YouTube-videor visas som en länk i chatten.',
          'Varje spelare kan ställa in sin egen volym utan att ändra någon annans.',
        ],
      },
      playlists: {
        heading: 'Spellistor',
        body: 'En spellista är en liten samling ljud. Den kan blanda stämningar och element från Syrinscape, Jukebox-spår och YouTube.',
        points: [
          'Bara en spellista med bakgrundsmusik spelas i taget, och den stoppas när dess utlösare upphör. Effekter spelas ovanpå.',
          'Varje ljud har sin egen volym och kan upprepas eller spelas en gång. Hela spellistan har också en volym.',
          'Varje ljud har en kanal: Musik, Atmosfär, Effekter eller Röst. I SceneScore-tillägget kan varje lyssnare ställa in hur högt varje kanal låter för just den personen.',
          '”Volym” i menyn ställer in hur högt Syrinscape, Jukebox och YouTube var för sig låter för alla. Jukebox-volymen gäller bara spår som SceneScore spelar.',
          'Med en fördröjning startar ett ljud några sekunder efter resten av spellistan, till exempel åskan efter blixten.',
          'En spellista kan spela alla sina ljud, eller ett slumpat.',
          'Syrinscape upprepar själv stämningar, musik och SFX tills de stoppas, så ”En gång” har ingen verkan på dem.',
          'Bara en stämning från Syrinscape och en YouTube-video kan spelas i taget.',
        ],
        limits: 'Ett spel kan ha {playlists} spellistor med {sounds} ljud i varje.',
      },
      triggers: {
        heading: 'Utlösare',
        body: 'En utlösare spelar en spellista när något händer. När flera vill spela bakgrundsmusik vinner den första av dessa: ditt eget val, en varelses tur, strid, ett område, en delad grupps sida, spelarnas sida. När den upphör tar nästa över igen.',
        points: [
          'Utlösare för sidor använder den sida du tittar på när du lägger till dem, inte den som spelarna är på.',
          'För ett område lägger du en token över det, markerar den och lägger sedan till utlösaren. Den kan ligga på vilket lager som helst.',
          'Ett område spelar bara medan spelarna, eller en spelare som har flyttats från de andra, är på dess sida.',
          'För en viss dörr öppnar eller stänger du först dörren och väljer sedan ”Senaste dörren”.',
          'Tokens på SL-lagret spelar ingenting om du inte slår på det under Inställningar.',
          'Skada, helning och 0 KP följer den tokenmätare som valts under Inställningar.',
          '”Pausa utlösare” stoppar alla. Spellistor som du spelar själv fungerar fortfarande.',
          'Efter ”Stoppa allt” är en utlösare tyst tills den utlöses igen. ”Tillbaka till utlösare” spelar det som passar i spelet just nu.',
        ],
        lasting: 'Varaktig',
        moment: 'Ögonblick',
        kinds:
          'En varaktig utlösare spelar bakgrundsmusik så länge den gäller. Ett ögonblick händer en gång.',
        options:
          'Varje utlösare kan också ha en chans att spela, en väntetid innan den kan spela igen och en sida som den är begränsad till. Ett spel kan ha {triggers} utlösare, och högst {effects} effekter startar inom en sekund.',
        when: {
          page: 'Spelar så länge spelarna är på sidan',
          split: 'Spelar så länge en spelare som skilts från de andra är på sidan',
          combat: 'Spelar så länge Turn Tracker är öppen, på alla sidor eller bara en',
          turn: 'Spelar så länge det är en tokens, ett namns, spelarnas eller alla andras tur',
          area: 'Spelar så länge en token är i området som en annan token visar',
          round: 'Turn Tracker kommer tillbaka till den första varelsen, eller en rundräknare ökar',
          death: 'En tokens kroppspoäng faller till 0',
          revive: 'En tokens kroppspoäng stiger från 0',
          damage: 'En token förlorar på en gång minst så många kroppspoäng som du väljer',
          crit: 'En d20 som räknas visar 20',
          fumble: 'En d20 som räknas visar 1',
          text: 'Ett offentligt meddelande eller slag innehåller dina ord',
          leave: 'En token flyttas ut ur området',
          door: 'Vilken dörr som helst, eller en viss dörr, öppnas eller stängs',
        },
      },
      board: {
        heading: 'Soundboard',
        body: 'Handouten SceneScore - Soundboard har en knapp för varje spellista. Vill du välja knapparna själv skriver du !scenescore board och skapar grupper av spellistor och enstaka ljud. Om något fortsätter att spela stoppar du det genom att klicka på dess knapp igen.',
      },
      panel: {
        heading: 'Tilläggets panel',
        points: [
          'Den visar vad som spelas, med en stoppknapp för varje ljud, och innehåller dina spellistor och utlösare.',
          'På fliken ”Audio” kan du docka den bredvid sidofältet, eller flytta dess knapp högst upp eller längst ner i sidofältet eller ovanpå kartan.',
          'Ljudspelaren från Syrinscape hålls dold. ”Show Syrinscape’s player” (visa ljudspelaren) öppnar den, för dess egna meddelanden och valet av högtalare eller hörlurar.',
          'Enligt reglerna för YouTube måste videor vara synliga, så en video har en egen liten ruta. Du kan flytta den och ändra storleken.',
        ],
      },
      transfer: {
        heading: 'Använda dina spellistor i ett annat spel',
        steps: [
          'Skriv !scenescore export i det här spelet. Öppna handouten som skapas och kopiera texten.',
          'Skriv !scenescore import i det andra spelet. Klistra in texten i handouten som skapas och spara den.',
          'Klicka på Importera på kortet i chatten.',
        ],
        body: 'Importen lägger bara till: inget ändras eller tas bort. Sidor, rollpersoner och Jukebox-spår hittas via sina namn. Utlösare för en viss token, ett visst område eller en viss dörr exporteras inte.',
      },
      trouble: {
        heading: 'Om du inte hör något',
        points: [
          'Skriv !scenescore status. Då ser du om tillägget är anslutet och vad det senaste problemet var.',
          'Kontrollera att du har klickat på ”Join audio” och att fliken inte är tystad.',
          'Om panelen säger att Syrinscape inte har startat klickar du en gång inne i ljudspelaren.',
          'Om tillägget inte är anslutet laddar du om spelet.',
          'En del YouTube-videor kan inte spelas på andra webbplatser, och en del visar reklam först.',
          'Ser du fortfarande reklam med YouTube Premium? Webbläsaren kanske blockerar tredjepartscookies, så att YouTube inte vet att du är inloggad. Logga in på YouTube i samma webbläsare och tillåt sedan tredjepartscookies för app.roll20.net i webbläsarens inställningar.',
        ],
      },
      privacy: {
        heading: 'Integritet',
        body: 'Din åtkomsttoken för Syrinscape stannar i webbläsartillägget och skickas bara till Syrinscape. Den här Mod:en sparar spellistor, utlösare och spelarlänken i det här spelet, men aldrig din åtkomsttoken.',
        youtube:
          'När ett ljud spelas kan Syrinscape eller YouTube se lyssnarens IP-adress, precis som på sina egna webbplatser. De här villkoren gäller för YouTube-videor:',
      },
      authors: {
        heading: 'För Mod-utvecklare',
        body: 'Andra Mods kan spela spellistor via namn eller ID. Varje anrop returnerar false när spellistan inte finns, utom stopAll, som inte returnerar något.',
        ready:
          'Innan Roll20 är redo returnerar play och stop false. Andra Mods kan också skicka SceneScores kommandon med sendChat.',
      },
      commands: {
        heading: 'Kommandon',
        body: 'Bara spelledaren kan använda de här kommandona.',
      },
      settings: {
        heading: 'Inställningar',
        body: '”{language}” och ”{ready}” kan också ställas in på Mod:ens sida på skärmen API Scripts.',
      },
      languages: {
        heading: 'Språk',
        body: 'Klicka på en kod för att ändra språket på korten och handoutsen.',
        panel: 'Webbläsartilläggets egen panel är på engelska.',
      },
      credits: {
        heading: 'Medverkande',
        unofficial:
          'SceneScore är inofficiellt. Det varken skapas eller stöds av Roll20, Syrinscape eller YouTube.',
      },
    },
  };

  const TRANSLATION$2 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Çalma Listeleri',
      triggers: 'Tetikleyiciler',
      trigger: 'Tetikleyici',
      newTrigger: 'Yeni Tetikleyici',
      settings: 'SceneScore Ayarları',
      status: 'SceneScore Durumu',
      help: 'SceneScore Komutları',
      link: 'Oyuncu Bağlantısı',
      board: 'Ses Panosu',
      export: 'SceneScore Dışa Aktarma',
      import: 'SceneScore İçe Aktarma',
      volume: 'Ses düzeyi',
    },
    welcome: {
      body: '**SceneScore {version}** yüklendi. Bir çalma listesi oluşturun, sonra onu çalacak bir tetikleyici ekleyin. Jukebox parçaları hemen çalışır. Syrinscape ve YouTube için SceneScore for Roll20 tarayıcı uzantısı gerekir.',
    },
    ready: {
      body: '**SceneScore {version}** hazır.',
      hint: 'API sandbox her başladığında kısa bir hazır kartı görmek için Ayarlar’da “{setting}” seçeneğini açın.',
    },
    menu: {
      music: 'Müzik: **{name}**',
      musicManual: 'Müzik: **{name}** (sizin seçiminiz)',
      noMusic: 'Arka plan müziği yok.',
      effects: 'Efektler: {names}',
      paused: 'Tetikleyiciler duraklatıldı. Kendi başlattığınız çalma listeleri yine çalışır.',
      noExtension: 'Uzantı bağlı değil, bu yüzden Syrinscape sesleri çalınamaz.',
    },
    playlists: {
      none: 'Henüz çalma listesi yok.',
      empty: 'Bu çalma listesinde henüz ses yok.',
      background: '**Arka plan müziği**',
      effect: '**Efektler**',
      kinds:
        'Arka plan müziğinde aynı anda tek bir çalma listesi çalar ve tetikleyicisi bitince durur. Efektler müziğin üstüne çalar.',
      add: '**Ses ekle**',
      whole: '**Tüm çalma listesi**',
    },
    volumes: {
      body: 'Her kaynağın herkes için ses düzeyi. Jukebox ses düzeyi yalnızca SceneScore’un çaldığı parçaları etkiler.',
    },
    sources: {
      mood: 'Syrinscape atmosferi',
      element: 'Syrinscape ögesi',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape ses düzeyi',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Müzik',
      ambience: 'Ortam',
      effects: 'Efektler',
      voice: 'Konuşma',
    },
    names: {
      video: 'YouTube videosu',
      list: 'YouTube çalma listesi',
    },
    triggerKinds: {
      page: 'Oyuncular bir sayfada',
      split: 'Bölünmüş grup bir sayfada',
      combat: 'İnisiyatif listesi açık',
      turn: 'Yaratığın sırası',
      area: 'Token bir alanda',
      round: 'Yeni tur',
      death: '0 HP’ye düşme',
      revive: '0 HP’den iyileşme',
      damage: 'Hasar alma',
      crit: 'Doğal 20',
      fumble: 'Doğal 1',
      text: 'Sohbet metni',
      leave: 'Token alandan çıkıyor',
      door: 'Kapı',
    },
    who: {
      any: 'herkes',
      players: 'oyuncu karakterleri',
      others: 'diğer herkes',
      anyRolls: 'herkes',
      playersRolls: 'oyuncular',
      othersRolls: 'GM',
    },
    triggers: {
      none: 'Henüz tetikleyici yok.',
      needPlaylist: 'Önce bir çalma listesi oluşturun: tetikleyici bir çalma listesi çalar.',
      plays: 'Çaldığı liste: **{name}**',
      chooseKind: 'Sesi ne başlatsın?',
      choosePlaylist: '**{kind}**: hangi çalma listesi çalsın?',
      chooseWhat: '**{kind}**, çalacak liste: **{name}**. Birini seçin:',
      pageHint: 'Bu, oyuncuların bulunduğu sayfa değil, şu anda baktığınız sayfadır.',
      splitHint:
        'Bu, şu anda baktığınız sayfadır. Diğerlerinden ayrı taşınmış herhangi bir oyuncu orada olduğu sürece çalar.',
      areaHint: 'Önce alanı işaretleyen token’ı seçin. Herhangi bir katmanda olabilir.',
      doorHint:
        'Belirli bir kapı için önce o kapıyı açın ya da kapatın. Modlar hangi kapıyı seçtiğinizi göremez.',
      textHint:
        'Herhangi birinin herkese açık sohbet mesajında ya da zar atışında bu sözcükler geçince çalar; örneğin bir büyünün adı.',
      onPage: 'yalnızca şu sayfada: {page}',
      damageDetail: '{amount} veya üstü, {who}',
      textDetail: '“{text}”',
      opensAny: 'herhangi bir kapı açılınca',
      closesAny: 'herhangi bir kapı kapanınca',
      eitherAny: 'herhangi bir kapı açılınca ya da kapanınca',
      opensOne: 'belirli bir kapı açılınca',
      closesOne: 'belirli bir kapı kapanınca',
      eitherOne: 'belirli bir kapı açılınca ya da kapanınca',
      deletedPage: 'silinmiş bir sayfa',
      deletedToken: 'silinmiş bir karakter',
      oneToken: 'belirli bir token',
    },
    choices: {
      selected: 'Seçili token',
      byName: 'Ada göre',
      players: 'Oyuncular',
      others: 'Diğer herkes',
      any: 'Herkes',
      anyPage: 'Herhangi bir sayfa',
      thisPage: 'Bu sayfa',
      text: 'Sözcükleri yaz',
      doorOpens: 'Bir kapı açılınca',
      doorCloses: 'Bir kapı kapanınca',
      lastOpens: 'Son kapı açılınca',
      lastCloses: 'Son kapı kapanınca',
    },
    buttons: {
      menu: 'Menü',
      play: 'Çal',
      stop: 'Durdur',
      stopall: 'Tümünü durdur',
      pause: 'Tetiklemeyi duraklat',
      resume: 'Tetiklemeyi sürdür',
      auto: 'Tetikleyiciye dön',
      playlists: 'Çalma listeleri',
      triggers: 'Tetikleyiciler',
      board: 'Ses panosu',
      link: 'Oyuncu bağlantısı',
      status: 'Durum',
      settings: 'Ayarlar',
      help: 'Yardım',
      hideReady: 'Açılışta gizle',
      edit: 'Düzenle',
      on: 'Açık',
      off: 'Kapalı',
      newBackground: 'Yeni müzik',
      newEffect: 'Yeni efekt',
      percent: '%{volume}',
      volume: 'Ses düzeyi %{volume}',
      loops: 'Döngü',
      once: 'Bir kez',
      remove: 'Sil',
      delay: 'Gecikme {delay} sn',
      addMood: 'Atmosfer',
      addElement: 'Öge',
      addJukebox: 'Jukebox parçası',
      addYoutube: 'YouTube',
      pickAll: 'Tüm sesleri çalar',
      pickOne: 'Rastgele birini çalar',
      toEffect: 'Efekte çevir',
      toBackground: 'Müziğe çevir',
      addTrigger: 'Tetikleyici ekle',
      macro: 'Makro oluştur',
      rename: 'Yeniden adlandır',
      delete: 'Sil',
      turnOn: 'Aç',
      turnOff: 'Kapat',
      test: 'Dene',
      changePlaylist: 'Listeyi değiştir',
      chance: 'Olasılık %{chance}',
      cooldown: 'Bekleme {cooldown} sn',
      thisPage: 'Yalnızca bu sayfa',
      anyPage: 'Herhangi bir sayfa',
      editBoard: 'Panoyu değiştir',
      newGroup: 'Yeni grup',
      addPlaylist: 'Çalma listesi ekle',
      addSounds: 'Ses ekle',
      allSounds: 'Hepsi',
      back: 'Geri',
      export: 'Dışa aktar',
      import: 'İçe aktar',
    },
    board: {
      subtitle: 'Bu belgeyi yalnızca GM görebilir',
      open: 'Ses Panosu belgesini aç',
      background: 'Müzik',
      effect: 'Efektler',
      empty: 'Henüz çalınacak bir şey yok. Önce bir çalma listesi oluşturun.',
      none: 'Henüz grubunuz yok, bu yüzden belge tüm çalma listelerini gösterir. Düğmeleri kendiniz seçmek için bir grup oluşturun.',
      noButtons: 'Bu grupta henüz düğme yok.',
      chooseSounds: '**{name}** listesinden **{group}** grubuna ses ekleyin:',
    },
    transfer: {
      open: 'Belgeyi aç',
      exported:
        'Çalma listeleriniz, tetikleyicileriniz ve ses panosu gruplarınız bir belgede, başka bir oyun için hazır.',
      tied: 'Bu oyundaki belirli bir token’a ya da kapıya ait olduğu için dışarıda bırakılan tetikleyiciler: {count}.',
      exportBody:
        'Bunu başka bir oyunda kullanmak için aşağıdaki metnin tamamını kopyalayın. Diğer oyunda !scenescore import yazın, metni oluşan belgeye yapıştırıp kaydedin, sonra İçe aktar düğmesine tıklayın.',
      importBody:
        'Bu metnin yerine diğer oyununuzdaki SceneScore - Export belgesinin metnini koyun. Belgeyi kaydedin, sonra sohbette İçe aktar düğmesine tıklayın.',
      paste:
        'Diğer oyununuzdaki SceneScore - Export belgesinin metnini içe aktarma belgesine yapıştırıp kaydedin. Sonra İçe aktar düğmesine tıklayın.',
      imported:
        'Eklenen çalma listeleri: {playlists}. Tetikleyiciler: {triggers}. Ses panosu grupları: {groups}.',
      same: 'Zaten burada olduğu için yeniden eklenmeyenler: {count}.',
      left: 'Bu oyunda ilgili sayfa, karakter ya da parça olmadığı için dışarıda bırakılanlar:',
    },
    ask: {
      channel: 'Kanal',
      name: 'Ad',
      nameOptional: 'Ad (isteğe bağlı)',
      volume: 'Ses düzeyi, 0 ile 100 arası',
      syrinscapeId: 'Syrinscape kimlik numarası',
      track: 'Jukebox parçası',
      youtube: 'YouTube videosu ya da çalma listesi bağlantısı',
      playlist: 'Çalma listesi',
      tokenName: 'Token adı',
      damage: 'Tek seferde en az hasar',
      text: 'Aranacak sözcükler',
      chance: 'Çalma olasılığı, 1 ile 100 arası',
      cooldown: 'Yeniden çalabilmesi için geçecek saniye',
      bar: 'Can puanı hangi token çubuğunda?',
      link: 'Syrinscape oyuncu bağlantısı',
      delete: '{name} ve tetikleyicileri silinsin mi?',
      deleteGroup: '{name} grubu silinsin mi?',
      delay: 'Çalmadan önce beklenecek saniye',
      language: 'Dil',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
      yes: 'Evet',
      no: 'Hayır',
      seconds: '{value} sn',
    },
    settings: {
      language: { label: 'Dil', desc: 'Kartların ve belgelerin dili.' },
      hpBar: {
        label: 'Can puanını tutan token çubuğu',
        desc: '0 HP, iyileşme ve hasar tetikleyicilerinin izlediği çubuk: 1, 2 ya da 3.',
      },
      cooldown: {
        label: 'Bir tetikleyicinin yeniden çalması için bekleme',
        desc: 'Saniye olarak. Her tetikleyicinin kendi süresi de olabilir.',
      },
      hiddenTokens: {
        label: 'GM katmanındaki token’lar da sayılsın',
        desc: 'Bir ses pusuyu ele vermesin diye başlangıçta kapalıdır.',
      },
      showReadyMessage: {
        label: 'Açılışta hazır mesajını göster',
        desc: 'API sandbox her başladığında GM için kısa bir kart.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Uzantı: **bağlı** ({version})',
      notConnected: 'Uzantı: **bağlı değil**',
      linkSet: 'Oyuncu bağlantısı ayarlandı.',
      linkNotSet:
        'Oyuncu bağlantısı ayarlanmadı, bu yüzden oyuncular Syrinscape seslerini duyamaz.',
      counts: 'Çalma listeleri: {playlists}. Açık tetikleyiciler: {triggers}.',
      problem: 'Son sorun: {problem}',
    },
    link: {
      join: '**Bu oyunun sesi.** SceneScore uzantınız varsa Join audio (sese katıl) düğmesine tıklayın. Yoksa {open} ve içine bir kez tıklayın.',
      open: 'oynatıcıyı açın',
      removed:
        'Oyuncu bağlantısı bu oyundan kaldırıldı. Bağlantıyı daha önce almış oyuncular onu kullanmaya devam edebilir.',
    },
    tube: {
      playing: 'Şimdi çalan: {video}',
      stopped: 'Video durdu.',
      volume: 'Video ses düzeyi: %{volume}',
    },
    macro: {
      made: '**{name}** makrosu koleksiyonunuzda.',
    },
    help: {
      menu: 'Menüyü açar.',
      play: 'Adını ya da kimliğini verdiğiniz çalma listesini çalar veya durdurur.',
      auto: 'Müziği yeniden tetikleyicilere bırakır.',
      stopall: 'Her şeyi durdurur.',
      pause: 'Tetikleyicileri duraklatır ya da sürdürür.',
      volume:
        'Syrinscape, Jukebox ya da YouTube ses düzeyini herkes için ayarlar ya da belirli bir miktar değiştirir. Komut tek başına yazılırsa Ses düzeyi kartını açar.',
      playlists: 'Çalma listelerini gösterir.',
      new: 'Arka plan müziği ya da efektler için bir çalma listesi oluşturur.',
      addSyrinscape: 'Bir çalma listesine Syrinscape atmosferi ya da ögesi ekler.',
      addJukebox: 'Bir çalma listesine Jukebox parçası ekler.',
      addYoutube: 'Bir çalma listesine YouTube videosu ya da çalma listesi ekler.',
      sound: 'Çalma listesindeki bir sesi değiştirir. Gecikme saniye cinsindendir.',
      triggers: 'Tetikleyicileri gösterir ya da yeni bir tane ekler.',
      board: 'Ses Panosu belgesindeki düğmeleri seçer.',
      press:
        'Bir çalma listesini ya da içindeki bir sesi çalar veya durdurur. Makrolar ve ses panosu içindir.',
      export:
        'Çalma listelerini, tetikleyicileri ve ses panosunu başka bir oyun için bir belgeye koyar.',
      import: 'Başka bir oyundan dışa aktarılanları ekler.',
      handouts: 'Yardım ve Ses Panosu belgelerini yeniden yazar.',
      link: 'Syrinscape oyuncu bağlantısını kaydedip oyunculara gönderir ya da kaldırır.',
      status: 'Uzantının bağlı olup olmadığını gösterir.',
      set: 'Ayarları açar ya da birini değiştirir.',
      help: 'Bu komut listesini gösterir.',
    },
    failures: {
      'http-401': 'Syrinscape token’ınızı kabul etmedi. Uzantının seçeneklerinden kontrol edin.',
      'http-403': 'Syrinscape reddetti. Aboneliğiniz bu sesi kapsamıyor olabilir.',
      'http-404': 'Syrinscape’te bu kimliğe sahip bir ses yok.',
      'no-token': 'Önce uzantının seçeneklerine Syrinscape token’ınızı ekleyin.',
      timeout: 'Syrinscape zamanında yanıt vermedi.',
      network: 'Syrinscape’e ulaşılamadı.',
      late: 'Çok geç ulaştığı için çalınmadı.',
      other: 'Olmadı ({reason}).',
    },
    errors: {
      gmOnly: 'SceneScore komutlarını yalnızca GM kullanabilir.',
      unknownCommand: 'Bilinmeyen SceneScore komutu: {command}',
      noPlaylist: '“{name}” adında bir çalma listesi yok.',
      emptyPlaylist: '“{name}” çalma listesinde henüz ses yok.',
      noSound: 'Bu ses artık çalma listesinde değil.',
      noTrigger: 'Bu tetikleyici artık yok.',
      unknownTrigger: 'Böyle bir tetikleyici türü yok.',
      notConnected:
        'SceneScore uzantısı bağlı değil, bu yüzden Syrinscape çalamaz. Uzantıyı kurun, sonra bu sayfayı yeniden yükleyin.',
      newUsage:
        'Çalma listesi oluşturmak için şunu kullanın: new background ya da new effect, ardından bir ad.',
      addUsage:
        'Ses eklemek için şunu kullanın: add, çalma listesinin kimliği, ardından mood, element, jukebox ya da youtube.',
      nameUsed: '“{name}” adında bir çalma listesi zaten var.',
      badValue: '“{value}” burada kullanılamaz.',
      badSetting: '{key} ayarı “{value}” olarak ayarlanamıyor.',
      badSyrinscapeId: 'Bu bir Syrinscape kimliği değil. Kimlik, 1234 gibi bir sayıdır.',
      badYoutube: 'Bu bir YouTube videosu ya da çalma listesi bağlantısı değil.',
      badLink: 'Bu bir Syrinscape oyuncu bağlantısı değil. Bağlantının sonu /player/ olmalı.',
      noLink:
        'Henüz oyuncu bağlantısı ayarlanmadı. Bağlantıyı Syrinscape Online Player’dan kopyalayın.',
      noTrack:
        'Bu oyunda “{title}” adında bir Jukebox parçası yok. Modlar yalnızca oyuna eklenmiş parçaları görebilir.',
      soundUsed: 'Bu ses zaten bu çalma listesinde.',
      oneMood:
        'Syrinscape aynı anda tek bir atmosfer çalar, bu yüzden her şeyi çalan bir çalma listesinde yalnızca bir tane olabilir.',
      oneYoutube:
        'Aynı anda yalnızca bir YouTube içeriği çalabilir, bu yüzden her şeyi çalan bir çalma listesinde yalnızca bir tane olabilir.',
      tooManyPlaylists: 'Bir oyunda en fazla {max} çalma listesi olabilir.',
      tooManySounds: 'Bir çalma listesinde en fazla {max} ses olabilir.',
      tooManySoundsInAll: 'Bir oyundaki tüm çalma listelerinde toplam en fazla {max} ses olabilir.',
      tooManyTriggers: 'Bir oyunda en fazla {max} tetikleyici olabilir.',
      tooManyGroups: 'Ses panosunda en fazla {max} grup olabilir.',
      tooManyButtons: 'Bir ses panosu grubunda en fazla {max} düğme olabilir.',
      noGroup: 'Bu ses panosu grubu artık yok.',
      needsPage: 'Bu tetikleyiciye bir sayfa gerekiyor. Sayfaya gidin, sonra Bu sayfa’yı seçin.',
      needsText: 'Bu tetikleyiciye aranacak sözcükler gerekiyor.',
      noDoor: 'Önce kapıyı açın ya da kapatın, sonra tetikleyiciyi ekleyin.',
      selectToken: 'Önce yaratığın token’ını seçin, sonra düğmeye yeniden tıklayın.',
      selectArea: 'Önce alanı işaretleyen token’ı seçin, sonra düğmeye yeniden tıklayın.',
      internal: 'SceneScore’da bir şeyler ters gitti. Ayrıntılar API konsolunda.',
    },
    handout: {
      open: 'Yardım belgesini aç',
      subtitle: 'Oyununuzda olanlara göre müzik ve sesler',
      columns: {
        command: 'Komut',
        does: 'Ne yapar',
        key: 'Anahtar',
        setting: 'Ayar',
        code: 'Kod',
        language: 'Dil',
        native: 'Yerel adı',
        trigger: 'Tetikleyici',
        when: 'Ne zaman çalar',
        kind: 'Tür',
        default: 'Varsayılan',
      },
      overview: {
        heading: 'Genel bakış',
        body: 'SceneScore, oyununuzda olanlara göre müzik ve ses efektleri çalar: örneğin oyuncular bir sayfaya geçince, savaş başlayınca ya da bir yaratık 0 HP’ye düşünce. Sesleri çalma listelerine koyar, sonra her listeyi neyin çalacağını seçersiniz.',
        needs:
          'Roll20 Jukebox parçaları için yalnızca bu Mod yeterlidir. Syrinscape ve YouTube için ayrıca SceneScore for Roll20 tarayıcı uzantısı, Syrinscape için de kendi Syrinscape hesabınız gerekir.',
      },
      start: {
        heading: 'Başlarken',
        steps: [
          'Syrinscape ya da YouTube için SceneScore for Roll20 uzantısını kurun, sonra bu oyunu yeniden açın.',
          'Roll20 kenar çubuğunun üstündeki SceneScore düğmesine tıklayın ve bildirimi kabul edin.',
          'Syrinscape için uzantının seçeneklerini açın ve Syrinscape token’ınızı oraya kaydedin. Token’ı asla Roll20’ye yazmayın.',
          'Sesi kendiniz de duymak için Audio (ses) sekmesinde Join audio (sese katıl) düğmesine tıklayın.',
          'Bir çalma listesi oluşturun, içine ses ekleyin, sonra onu çalacak bir tetikleyici ekleyin. Uzantının panelini kullanın ya da sohbette menüyü açmak için şunu yazın: !scenescore.',
        ],
      },
      players: {
        heading: 'Oyunculara gerekenler',
        body: 'Oyuncular Jukebox parçalarını her zamanki gibi duyar. Syrinscape için onlara oyuncu bağlantısını bir kez gönderin: panelin Audio sekmesinde Send the link to players (bağlantıyı oyunculara gönder) düğmesine ya da menüde Oyuncu bağlantısı düğmesine tıklayın.',
        points: [
          'Uzantısı olan oyuncular bir kez Join audio düğmesine tıklar ve her şeyi Roll20 içinde duyar. Token’a da ayara da gerek yoktur.',
          'Uzantısı olmayanlar sohbetteki bağlantıya tıklar; bağlantı Syrinscape oynatıcısını başka bir sekmede açar. YouTube videoları sohbette bağlantı olarak görünür.',
          'Her oyuncu, başkalarınınkini değiştirmeden kendi ses düzeyini ayarlayabilir.',
        ],
      },
      playlists: {
        heading: 'Çalma listeleri',
        body: 'Çalma listesi, küçük bir ses kümesidir. Syrinscape atmosferleri ve ögeleri, Jukebox parçaları ve YouTube bir arada olabilir.',
        points: [
          'Arka plan müziğinde aynı anda tek bir çalma listesi çalar ve tetikleyicisi bitince durur. Efektler müziğin üstüne çalar.',
          'Her sesin kendi ses düzeyi vardır; döngüde ya da bir kez çalabilir. Çalma listesinin tamamının da bir ses düzeyi vardır.',
          'Her sesin bir kanalı vardır: Müzik, Ortam, Efektler veya Konuşma. SceneScore uzantısında her dinleyici, her kanalın ses düzeyini yalnızca kendisi için ayarlayabilir.',
          'Menüdeki Ses düzeyi düğmesi; Syrinscape, Jukebox ve YouTube ses düzeylerini herkes için ayrı ayrı ayarlar. Jukebox ses düzeyi yalnızca SceneScore’un çaldığı parçaları etkiler.',
          'Gecikme, bir sesi çalma listesinin geri kalanından birkaç saniye sonra başlatır; şimşekten sonra gelen gök gürültüsü gibi.',
          'Bir çalma listesi tüm seslerini ya da rastgele birini çalabilir.',
          'Syrinscape atmosferleri, müzikleri ve SFX’leri durdurulana kadar kendiliğinden tekrarlar; bu yüzden bir kez çalma seçeneği bunlarda işe yaramaz.',
          'Aynı anda yalnızca bir Syrinscape atmosferi ve bir YouTube videosu çalabilir.',
        ],
        limits:
          'Bir oyunda en fazla {playlists} çalma listesi, her listede en fazla {sounds} ses olabilir.',
      },
      triggers: {
        heading: 'Tetikleyiciler',
        body: 'Tetikleyici, bir şey olduğunda bir çalma listesi çalar. Birden fazlası arka plan müziği isterse şu sıradaki ilki kazanır: kendi seçiminiz, bir yaratığın sırası, savaş, bir alan, bölünmüş grubun sayfası, oyuncuların sayfası. O bitince sıradaki yeniden devreye girer.',
        points: [
          'Sayfa tetikleyicileri, oyuncuların bulunduğu sayfayı değil, eklediğiniz sırada baktığınız sayfayı kullanır.',
          'Bir alan için üzerine bir token koyun, o token’ı seçin, sonra tetikleyiciyi ekleyin. Token herhangi bir katmanda olabilir.',
          'Bir alan yalnızca oyuncular ya da diğerlerinden ayrılmış bir oyuncu onun sayfasındayken çalar.',
          'Belirli bir kapı için önce o kapıyı açın ya da kapatın, sonra Son kapı seçeneğini kullanın.',
          'Ayarlar’dan açmadığınız sürece GM katmanındaki token’lar hiçbir şey çalmaz.',
          'Hasar, iyileşme ve 0 HP, Ayarlar’da seçilen token çubuğunu izler.',
          'Tetiklemeyi duraklat hepsini durdurur. Kendi başlattığınız çalma listeleri yine çalışır.',
          'Tümünü durdur’dan sonra bir tetikleyici, yeniden devreye girene kadar sessiz kalır. Tetikleyiciye dön, oyunun o anda gerektirdiğini çalar.',
        ],
        lasting: 'Sürekli',
        moment: 'Anlık',
        kinds:
          'Sürekli bir tetikleyici, koşulu geçerli olduğu sürece arka plan müziği çalar. Anlık bir tetikleyici ise bir kez gerçekleşir.',
        options:
          'Her tetikleyiciye ayrıca bir çalma olasılığı, yeniden çalmadan önce bir bekleme süresi ve yalnızca geçerli olacağı bir sayfa verebilirsiniz. Bir oyunda en fazla {triggers} tetikleyici olabilir ve bir saniyede en fazla {effects} efekt başlar.',
        when: {
          page: 'Oyuncular sayfada olduğu sürece',
          split: 'Diğerlerinden ayrı taşınmış bir oyuncu sayfada olduğu sürece',
          combat:
            'İnisiyatif listesi açık olduğu sürece, herhangi bir sayfada ya da tek bir sayfada',
          turn: 'Sıra seçtiğiniz yaratıkta olduğu sürece: belirli bir token, bir ad, oyuncular ya da diğer herkes',
          area: 'Bir token, başka bir token’ın işaretlediği alanın içinde olduğu sürece',
          round: 'İnisiyatif listesi ilk yaratığa dönünce ya da bir tur sayacı artınca',
          death: 'Bir token’ın can puanı 0’a düşünce',
          revive: 'Bir token’ın can puanı 0’dan yukarı çıkınca',
          damage: 'Bir token tek seferde en az seçtiğiniz kadar can puanı kaybedince',
          crit: 'Geçerli sayılan d20’de 20 gelince',
          fumble: 'Geçerli sayılan d20’de 1 gelince',
          text: 'Herkese açık bir mesajda ya da zar atışında sözcükleriniz geçince',
          leave: 'Bir token alandan çıkınca',
          door: 'Herhangi bir kapı ya da belirli bir kapı açılınca veya kapanınca',
        },
      },
      board: {
        heading: 'Ses panosu',
        body: 'SceneScore - Soundboard belgesinde her çalma listesi için bir düğme vardır. Düğmeleri kendiniz seçmek için !scenescore board yazın, çalma listelerinden ve tek tek seslerden gruplar oluşturun. Sürekli çalan bir şeyin düğmesine tıklamak onu durdurur.',
      },
      panel: {
        heading: 'Uzantının paneli',
        points: [
          'Çalanları, her ses için bir durdurma düğmesiyle gösterir; çalma listeleriniz ve tetikleyicileriniz de buradadır.',
          'Audio sekmesinde paneli kenar çubuğunun yanına sabitleyebilir ya da düğmesini kenar çubuğunun üstüne, altına veya haritanın üzerine taşıyabilirsiniz.',
          'Syrinscape oynatıcısı gizli kalır. Show Syrinscape’s player (oynatıcıyı göster) onu açar; böylece kendi bildirimlerini görebilir, hoparlör ya da kulaklık seçebilirsiniz.',
          'YouTube kurallarına göre videolar görünür kalmalıdır, bu yüzden videonun kendi küçük kutusu vardır. Kutuyu taşıyabilir ve boyutunu değiştirebilirsiniz.',
        ],
      },
      transfer: {
        heading: 'Çalma listelerinizi başka bir oyunda kullanmak',
        steps: [
          'Bu oyunda !scenescore export yazın. Oluşan belgeyi açın ve metnini kopyalayın.',
          'Diğer oyunda !scenescore import yazın. Metni oluşan belgeye yapıştırıp kaydedin.',
          'Sohbetteki kartta İçe aktar düğmesine tıklayın.',
        ],
        body: 'İçe aktarma yalnızca ekler: hiçbir şeyi değiştirmez ya da silmez. Sayfalar, karakterler ve Jukebox parçaları adlarına göre bulunur. Belirli bir token, alan ya da kapıya ait tetikleyiciler dışa aktarılmaz.',
      },
      trouble: {
        heading: 'Hiçbir şey duymuyorsanız',
        points: [
          '!scenescore status yazın. Uzantının bağlı olup olmadığını ve son sorunu gösterir.',
          'Join audio düğmesine tıkladığınızdan ve sekmenin sessize alınmadığından emin olun.',
          'Panel Syrinscape’in başlamadığını söylüyorsa oynatıcısının içine bir kez tıklayın.',
          'Uzantı bağlı değilse oyunu yeniden yükleyin.',
          'Bazı YouTube videoları başka sitelerde oynatılamaz, bazıları da önce reklam gösterir.',
          'YouTube Premium varken hâlâ reklam mı görüyorsun? Tarayıcı üçüncü taraf çerezlerini engelliyor olabilir, bu yüzden YouTube oturum açtığını bilemez. Aynı tarayıcıda YouTube hesabında oturum aç, sonra tarayıcının ayarlarında app.roll20.net için üçüncü taraf çerezlerine izin ver.',
        ],
      },
      privacy: {
        heading: 'Gizlilik',
        body: 'Syrinscape token’ınız tarayıcı uzantısında kalır ve yalnızca Syrinscape’e gönderilir. Bu Mod çalma listelerini, tetikleyicileri ve oyuncu bağlantısını bu oyuna kaydeder, token’ı ise asla kaydetmez.',
        youtube:
          'Bir ses çalarken Syrinscape ya da YouTube, kendi sitelerinde olduğu gibi, dinleyenin IP adresini görebilir. YouTube videoları şu koşullara tabidir:',
      },
      authors: {
        heading: 'Mod yazarları için',
        body: 'Diğer Modlar çalma listelerini adıyla ya da kimliğiyle çalabilir. Böyle bir çalma listesi yoksa her çağrı false döndürür; hiçbir şey döndürmeyen stopAll bunun dışındadır.',
        ready:
          'Roll20’nin yüklenmesi bitmeden play ve stop, false döndürür. Diğer Modlar SceneScore komutlarını sendChat ile de gönderebilir.',
      },
      commands: {
        heading: 'Komutlar',
        body: 'Bunları yalnızca GM kullanabilir.',
      },
      settings: {
        heading: 'Ayarlar',
        body: '“{language}” ve “{ready}” ayarları, API Scripts ekranındaki Mod sayfasından da değiştirilebilir.',
      },
      languages: {
        heading: 'Diller',
        body: 'Kartların ve belgelerin dilini değiştirmek için bir koda tıklayın.',
        panel: 'Tarayıcı uzantısının paneli yalnızca İngilizcedir.',
      },
      credits: {
        heading: 'Emeği geçenler',
        unofficial:
          'SceneScore resmî değildir. Roll20, Syrinscape ya da YouTube tarafından yapılmamıştır ve desteklenmez.',
      },
    },
  };

  const TRANSLATION$1 = {
    titles: {
      menu: 'SceneScore',
      playlists: 'Плейлисти',
      triggers: 'Тригери',
      trigger: 'Тригер',
      newTrigger: 'Новий тригер',
      settings: 'Налаштування SceneScore',
      status: 'Стан SceneScore',
      help: 'Команди SceneScore',
      link: 'Посилання для гравців',
      board: 'Саундборд',
      export: 'Експорт SceneScore',
      import: 'Імпорт SceneScore',
      volume: 'Гучність',
    },
    welcome: {
      body: '**SceneScore {version}** встановлено. Створіть плейлист, а потім додайте тригер, який його вмикатиме. Треки Jukebox грають одразу. Для Syrinscape і YouTube потрібне браузерне розширення SceneScore for Roll20.',
    },
    ready: {
      body: '**SceneScore {version}** готовий.',
      hint: 'Щоб під час кожного запуску пісочниці API бачити коротку картку готовності, увімкніть «{setting}» у Налаштуваннях.',
    },
    menu: {
      music: 'Музика: **{name}**',
      musicManual: 'Музика: **{name}** (ваш вибір)',
      noMusic: 'Фонова музика не грає.',
      effects: 'Ефекти: {names}',
      paused: 'Тригери на паузі. Плейлисти, які ви вмикаєте самі, і далі працюють.',
      noExtension: 'Розширення не під’єднане, тому звуки Syrinscape не гратимуть.',
    },
    playlists: {
      none: 'Плейлистів ще немає.',
      empty: 'У цьому плейлисті ще немає звуків.',
      background: '**Фонова музика**',
      effect: '**Ефекти**',
      kinds:
        'На фоні грає лише один плейлист за раз; він стихає, коли закінчується його тригер. Ефекти звучать поверх музики.',
      add: '**Додати звук**',
      whole: '**Увесь плейлист**',
    },
    volumes: {
      body: 'Гучність кожного джерела для всіх. Для Jukebox вона діє лише на треки, які вмикає SceneScore.',
    },
    sources: {
      mood: 'Атмосфера Syrinscape',
      element: 'Елемент Syrinscape',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Гучність Syrinscape',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: 'Музика',
      ambience: 'Оточення',
      effects: 'Ефекти',
      voice: 'Голос',
    },
    names: {
      video: 'Відео YouTube',
      list: 'Плейлист YouTube',
    },
    triggerKinds: {
      page: 'Гравці на сторінці',
      split: 'Розділений загін на сторінці',
      combat: 'Відкрито трекер ходів',
      turn: 'Хід істоти',
      area: 'Токен в області',
      round: 'Новий раунд',
      death: 'Падіння до 0 хітів',
      revive: 'Зцілення з 0 хітів',
      damage: 'Отримання шкоди',
      crit: 'Натуральна 20',
      fumble: 'Натуральна 1',
      text: 'Текст у чаті',
      leave: 'Токен залишає область',
      door: 'Двері',
    },
    who: {
      any: 'будь-хто',
      players: 'персонажі гравців',
      others: 'усі інші',
      anyRolls: 'будь-хто',
      playersRolls: 'гравці',
      othersRolls: 'майстер',
    },
    triggers: {
      none: 'Тригерів ще немає.',
      needPlaylist: 'Спершу створіть плейлист: саме його вмикає тригер.',
      plays: 'Вмикає: **{name}**',
      chooseKind: 'Що має запускати звук?',
      choosePlaylist: '**{kind}**: який плейлист увімкнути?',
      chooseWhat: '**{kind}**: увімкнеться **{name}**. Виберіть варіант:',
      pageHint: 'Ідеться про сторінку, яку ви зараз бачите, а не про ту, де перебувають гравці.',
      splitHint:
        'Ідеться про сторінку, яку ви зараз бачите. Плейлист грає, доки на ній є хоча б один гравець, переміщений окремо від решти.',
      areaHint: 'Спершу виділіть токен, який позначає область. Він може бути на будь-якому шарі.',
      doorHint:
        'Якщо потрібні одні конкретні двері, спершу відчиніть або зачиніть їх. Mod не бачить, які двері ви виділили.',
      textHint:
        'Спрацьовує, коли в чиємусь відкритому повідомленні або кидку в чаті є ці слова, наприклад назва закляття.',
      onPage: 'лише на сторінці {page}',
      damageDetail: '{amount} і більше, {who}',
      textDetail: '«{text}»',
      opensAny: 'відчиняються будь-які двері',
      closesAny: 'зачиняються будь-які двері',
      eitherAny: 'відчиняються або зачиняються будь-які двері',
      opensOne: 'відчиняються одні двері',
      closesOne: 'зачиняються одні двері',
      eitherOne: 'відчиняються або зачиняються одні двері',
      deletedPage: 'видалена сторінка',
      deletedToken: 'видалений персонаж',
      oneToken: 'один токен',
    },
    choices: {
      selected: 'Виділений токен',
      byName: 'За іменем',
      players: 'Гравці',
      others: 'Усі інші',
      any: 'Будь-хто',
      anyPage: 'Будь-яка сторінка',
      thisPage: 'Ця сторінка',
      text: 'Ввести слова',
      doorOpens: 'Будь-які двері: відчинення',
      doorCloses: 'Будь-які двері: зачинення',
      lastOpens: 'Останні двері: відчинення',
      lastCloses: 'Останні двері: зачинення',
    },
    buttons: {
      menu: 'Меню',
      play: 'Грати',
      stop: 'Стоп',
      stopall: 'Зупинити все',
      pause: 'Пауза тригерів',
      resume: 'Відновити тригери',
      auto: 'Назад до тригерів',
      playlists: 'Плейлисти',
      triggers: 'Тригери',
      board: 'Саундборд',
      link: 'Посилання для гравців',
      status: 'Стан',
      settings: 'Налаштування',
      help: 'Довідка',
      hideReady: 'Сховати при запуску',
      edit: 'Змінити',
      on: 'Увімк.',
      off: 'Вимк.',
      newBackground: 'Нова музика',
      newEffect: 'Новий ефект',
      percent: '{volume}%',
      volume: 'Гучність {volume}%',
      loops: 'По колу',
      once: 'Один раз',
      remove: 'Видалити',
      delay: 'Затримка {delay} с',
      addMood: 'Атмосфера',
      addElement: 'Елемент',
      addJukebox: 'Трек Jukebox',
      addYoutube: 'YouTube',
      pickAll: 'Грають усі звуки',
      pickOne: 'Грає випадковий',
      toEffect: 'Зробити ефектом',
      toBackground: 'Зробити музикою',
      addTrigger: 'Додати тригер',
      macro: 'Створити макрос',
      rename: 'Перейменувати',
      delete: 'Видалити',
      turnOn: 'Увімкнути',
      turnOff: 'Вимкнути',
      test: 'Перевірити',
      changePlaylist: 'Змінити плейлист',
      chance: 'Шанс {chance}%',
      cooldown: 'Перерва {cooldown} с',
      thisPage: 'Лише ця сторінка',
      anyPage: 'Будь-яка сторінка',
      editBoard: 'Змінити саундборд',
      newGroup: 'Нова група',
      addPlaylist: 'Додати плейлист',
      addSounds: 'Додати звуки',
      allSounds: 'Усі',
      back: 'Назад',
      export: 'Експорт',
      import: 'Імпорт',
    },
    board: {
      subtitle: 'Цей роздатковий матеріал бачить лише майстер',
      open: 'Відкрити роздатковий матеріал із саундбордом',
      background: 'Музика',
      effect: 'Ефекти',
      empty: 'Вмикати ще нічого. Спершу створіть плейлист.',
      none: 'Груп ще немає, тому роздатковий матеріал показує всі плейлисти. Створіть групу, щоб самостійно вибрати її кнопки.',
      noButtons: 'У цій групі ще немає кнопок.',
      chooseSounds: 'Додати звуки з плейлиста **{name}** до групи **{group}**:',
    },
    transfer: {
      open: 'Відкрити роздатковий матеріал',
      exported:
        'Ваші плейлисти, тригери й групи саундборда збережено в роздатковому матеріалі, готовому для іншої гри.',
      tied: 'Пропущено тригерів, прив’язаних до одного токена або одних дверей у цій грі: {count}.',
      exportBody:
        'Щоб використати це в іншій грі, скопіюйте весь текст нижче. В іншій грі введіть !scenescore import, вставте текст у створений роздатковий матеріал, збережіть його й натисніть «Імпорт».',
      importBody:
        'Замініть цей текст текстом роздаткового матеріалу SceneScore - Export з іншої вашої гри. Збережіть матеріал, а потім натисніть «Імпорт» у чаті.',
      paste:
        'Вставте текст роздаткового матеріалу SceneScore - Export з іншої вашої гри в матеріал для імпорту й збережіть його. Потім натисніть «Імпорт».',
      imported: 'Додано плейлистів: {playlists}. Тригерів: {triggers}. Груп саундборда: {groups}.',
      same: 'Уже є тут, тому повторно не додано: {count}.',
      left: 'Пропущено, бо в цій грі немає такої сторінки, персонажа або треку:',
    },
    ask: {
      channel: 'Канал',
      name: 'Назва',
      nameOptional: 'Назва (необов’язково)',
      volume: 'Гучність, від 0 до 100',
      syrinscapeId: 'Номер ID у Syrinscape',
      track: 'Трек Jukebox',
      youtube: 'Посилання на відео або плейлист YouTube',
      playlist: 'Плейлист',
      tokenName: 'Ім’я токена',
      damage: 'Найменша шкода за один раз',
      text: 'На які слова реагувати',
      chance: 'Шанс спрацювання, від 1 до 100',
      cooldown: 'Через скільки секунд можна зіграти знову',
      bar: 'У якій смужці токена вказано хіти?',
      link: 'Посилання для гравців із Syrinscape',
      delete: 'Видалити {name} разом із тригерами?',
      deleteGroup: 'Видалити групу {name}?',
      delay: 'Скільки секунд чекати перед початком',
      language: 'Мова',
    },
    values: {
      on: 'Увімк.',
      off: 'Вимк.',
      yes: 'Так',
      no: 'Ні',
      seconds: '{value} с',
    },
    settings: {
      language: { label: 'Мова', desc: 'Мова карток і роздаткових матеріалів.' },
      hpBar: {
        label: 'Смужка токена з хітами',
        desc: 'Смужка, за якою стежать тригери 0 хітів, зцілення та шкоди: 1, 2 або 3.',
      },
      cooldown: {
        label: 'Перерва перед повторним спрацюванням тригера',
        desc: 'У секундах. Кожному тригеру можна задати й власну.',
      },
      hiddenTokens: {
        label: 'Враховувати токени на шарі майстра',
        desc: 'Типово вимкнено, щоб звук не видав засідку.',
      },
      showReadyMessage: {
        label: 'Повідомлення про готовність під час запуску',
        desc: 'Коротка картка для майстра під час кожного запуску пісочниці API.',
      },
    },
    status: {
      mod: 'Mod: **{version}**',
      connected: 'Розширення: **під’єднано** ({version})',
      notConnected: 'Розширення: **не під’єднано**',
      linkSet: 'Посилання для гравців задано.',
      linkNotSet: 'Посилання для гравців не задано, тому гравці не чують Syrinscape.',
      counts: 'Плейлистів: {playlists}. Увімкнених тригерів: {triggers}.',
      problem: 'Остання проблема: {problem}',
    },
    link: {
      join: '**Звук для цієї гри.** Якщо у вас є розширення SceneScore, натисніть у ньому кнопку Join audio (під’єднати звук). Якщо ні, {open} і клацніть у ньому один раз.',
      open: 'відкрийте програвач',
      removed:
        'Посилання для гравців видалено з цієї гри. Ті, хто вже його має, і далі можуть ним користуватися.',
    },
    tube: {
      playing: 'Зараз грає: {video}',
      stopped: 'Відео зупинено.',
      volume: 'Гучність відео: {volume}%',
    },
    macro: {
      made: 'Макрос **{name}** додано до вашої колекції.',
    },
    help: {
      menu: 'Відкрити меню.',
      play: 'Увімкнути або зупинити плейлист за назвою чи ID.',
      auto: 'Повернути керування музикою тригерам.',
      stopall: 'Зупинити все.',
      pause: 'Поставити тригери на паузу або відновити їх.',
      volume:
        'Задати гучність Syrinscape, Jukebox або YouTube для всіх або змінити її на вказану величину. Без параметрів команда відкриває картку «Гучність».',
      playlists: 'Показати список плейлистів.',
      new: 'Створити плейлист із фоновою музикою або ефектами.',
      addSyrinscape: 'Додати до плейлиста атмосферу або елемент Syrinscape.',
      addJukebox: 'Додати до плейлиста трек Jukebox.',
      addYoutube: 'Додати до плейлиста відео або плейлист YouTube.',
      sound: 'Змінити один звук плейлиста. Затримка вказується в секундах.',
      triggers: 'Показати список тригерів або додати новий.',
      board: 'Вибрати кнопки для роздаткового матеріалу із саундбордом.',
      press: 'Увімкнути або зупинити плейлист чи один із його звуків. Для макросів і саундборда.',
      export: 'Зберегти плейлисти, тригери й саундборд у роздатковий матеріал для іншої гри.',
      import: 'Додати те, що експортовано з іншої гри.',
      handouts: 'Перебудувати роздаткові матеріали з довідкою та саундбордом.',
      link: 'Зберегти посилання Syrinscape для гравців і надіслати його їм або видалити його.',
      status: 'Показати, чи під’єднане розширення.',
      set: 'Відкрити налаштування або змінити одне з них.',
      help: 'Показати цей список команд.',
    },
    failures: {
      'http-401':
        'Syrinscape не прийняв ваш токен доступу. Перевірте його в параметрах розширення.',
      'http-403': 'Syrinscape відмовив. Можливо, цей звук не входить до вашої підписки.',
      'http-404': 'У Syrinscape немає звуку з таким ID.',
      'no-token': 'Спершу додайте свій токен доступу Syrinscape у параметрах розширення.',
      timeout: 'Syrinscape не відповів вчасно.',
      network: 'Не вдалося зв’язатися із Syrinscape.',
      late: 'Команда надійшла запізно, тому звук не ввімкнувся.',
      other: 'Не вийшло ({reason}).',
    },
    errors: {
      gmOnly: 'Команди SceneScore може використовувати лише майстер.',
      unknownCommand: 'Невідома команда SceneScore: {command}',
      noPlaylist: 'Плейлиста «{name}» немає.',
      emptyPlaylist: 'У плейлисті «{name}» ще немає звуків.',
      noSound: 'Цього звуку більше немає в плейлисті.',
      noTrigger: 'Цього тригера більше немає.',
      unknownTrigger: 'Такого виду тригерів немає.',
      notConnected:
        'Розширення SceneScore не під’єднане, тому Syrinscape не може грати. Встановіть його, а потім перезавантажте цю сторінку.',
      newUsage: 'Щоб створити плейлист, введіть: new background або new effect, а потім назву.',
      addUsage:
        'Щоб додати звук, введіть: add, ID плейлиста, а потім mood, element, jukebox або youtube.',
      nameUsed: 'Плейлист «{name}» уже є.',
      badValue: 'Значення «{value}» тут не підходить.',
      badSetting: 'Не вдається встановити {key} на «{value}».',
      badSyrinscapeId: 'Це не ID із Syrinscape. Потрібне число, наприклад 1234.',
      badYoutube: 'Це не посилання на відео або плейлист YouTube.',
      badLink: 'Це не посилання Syrinscape для гравців. Таке посилання закінчується на /player/.',
      noLink: 'Посилання для гравців ще не задано. Скопіюйте його з Online Player у Syrinscape.',
      noTrack: 'У Jukebox цієї гри немає треку «{title}». Mod бачить лише треки, додані до гри.',
      soundUsed: 'Цей звук уже є в плейлисті.',
      oneMood:
        'Syrinscape грає лише одну атмосферу за раз, тому в плейлисті, де грають усі звуки, може бути тільки одна.',
      oneYoutube:
        'Водночас може грати лише один запис YouTube, тому в плейлисті, де грають усі звуки, може бути тільки один.',
      tooManyPlaylists: 'Максимум плейлистів у грі: {max}.',
      tooManySounds: 'Максимум звуків у плейлисті: {max}.',
      tooManySoundsInAll: 'Максимум звуків у всіх плейлистах гри разом: {max}.',
      tooManyTriggers: 'Максимум тригерів у грі: {max}.',
      tooManyGroups: 'Максимум груп у саундборді: {max}.',
      tooManyButtons: 'Максимум кнопок у групі саундборда: {max}.',
      noGroup: 'Цієї групи саундборда більше немає.',
      needsPage:
        'Цьому тригеру потрібна сторінка. Перейдіть на неї, а потім виберіть «Ця сторінка».',
      needsText: 'Цьому тригеру потрібні слова, на які він реагуватиме.',
      noDoor: 'Спершу відчиніть або зачиніть двері, а потім додайте тригер.',
      selectToken: 'Спершу виділіть токен істоти, а потім натисніть кнопку ще раз.',
      selectArea: 'Спершу виділіть токен, який позначає область, а потім натисніть кнопку ще раз.',
      internal: 'У SceneScore щось пішло не так. Подробиці в консолі API.',
    },
    handout: {
      open: 'Відкрити роздатковий матеріал із довідкою',
      subtitle: 'Музика та звуки у відповідь на події вашої гри',
      columns: {
        command: 'Команда',
        does: 'Що робить',
        key: 'Ключ',
        setting: 'Налаштування',
        code: 'Код',
        language: 'Мова',
        native: 'Самоназва',
        trigger: 'Тригер',
        when: 'Коли грає',
        kind: 'Тип',
        default: 'Типово',
      },
      overview: {
        heading: 'Що це',
        body: 'SceneScore вмикає музику та звукові ефекти у відповідь на події гри: гравці перейшли на іншу сторінку, почався бій, хіти істоти впали до 0. Ви збираєте звуки в плейлисти, а потім вибираєте, що запускає кожен із них.',
        needs:
          'Для треків Jukebox у Roll20 достатньо цього Mod. Для Syrinscape і YouTube потрібне ще браузерне розширення SceneScore for Roll20, а для Syrinscape — і ваш власний обліковий запис Syrinscape.',
      },
      start: {
        heading: 'З чого почати',
        steps: [
          'Для Syrinscape або YouTube встановіть розширення SceneScore for Roll20, а потім відкрийте цю гру знову.',
          'Натисніть кнопку SceneScore вгорі бічної панелі Roll20 і прийміть сповіщення.',
          'Для Syrinscape відкрийте параметри розширення й збережіть там свій токен доступу Syrinscape. Ніколи не вводьте його в Roll20.',
          'На вкладці Audio натисніть Join audio (під’єднати звук), щоб чути звук самим.',
          'Створіть плейлист, додайте до нього звуки, а потім додайте тригер, який його вмикатиме. Скористайтеся панеллю розширення або введіть !scenescore, щоб відкрити меню в чаті.',
        ],
      },
      players: {
        heading: 'Що потрібно гравцям',
        body: 'Треки Jukebox гравці чують як зазвичай. Для Syrinscape один раз надішліть їм посилання для гравців: натисніть Send the link to players (надіслати посилання гравцям) на вкладці Audio панелі або «Посилання для гравців» у меню.',
        points: [
          'З розширенням гравці один раз натискають Join audio і чують усе просто в Roll20. Ні токен доступу, ні налаштування їм не потрібні.',
          'Без розширення вони натискають посилання в чаті, і програвач Syrinscape відкривається в іншій вкладці. Відео YouTube з’являються в чаті як посилання.',
          'Кожен гравець може налаштувати гучність у себе, не змінюючи її в інших.',
        ],
      },
      playlists: {
        heading: 'Плейлисти',
        body: 'Плейлист — це невеликий набір звуків. У ньому можна поєднувати атмосфери та елементи Syrinscape, треки Jukebox і YouTube.',
        points: [
          'На фоні грає лише один плейлист за раз; він стихає, коли закінчується його тригер. Ефекти звучать поверх музики.',
          'Кожен звук має власну гучність і може грати по колу або один раз. Гучність має й увесь плейлист.',
          'Кожен звук має канал: Музика, Оточення, Ефекти або Голос. У розширенні SceneScore кожен слухач може налаштувати гучність кожного каналу лише для себе.',
          'Кнопка «Гучність» у меню задає для всіх гучність Syrinscape, Jukebox і YouTube, кожного окремо. Гучність Jukebox діє лише на треки, які вмикає SceneScore.',
          'Із затримкою звук починається через кілька секунд після решти плейлиста, як грім після блискавки.',
          'Плейлист може грати всі свої звуки або один випадковий.',
          'Syrinscape сам повторює атмосфери, музику та SFX, доки їх не зупинять, тому «Один раз» на них не діє.',
          'Водночас можуть грати лише одна атмосфера Syrinscape й одне відео YouTube.',
        ],
        limits:
          'Максимум плейлистів у грі: {playlists}. Максимум звуків в одному плейлисті: {sounds}.',
      },
      triggers: {
        heading: 'Тригери',
        body: 'Тригер вмикає плейлист, коли щось стається. Якщо фонової музики потребують одразу кілька, перемагає перший за цим списком: ваш власний вибір, хід істоти, бій, область, сторінка розділеного загону, сторінка гравців. Коли він закінчується, музику перебирає наступний.',
        points: [
          'Тригери сторінок стосуються сторінки, яку ви бачите під час їх додавання, а не тієї, де перебувають гравці.',
          'Щоб задати область, накрийте її токеном, виділіть його, а потім додайте тригер. Токен може бути на будь-якому шарі.',
          'Область звучить, лише поки на її сторінці є гравці або гравець, відокремлений від решти.',
          'Якщо потрібні одні конкретні двері, спершу відчиніть або зачиніть їх, а потім виберіть «Останні двері».',
          'Токени на шарі майстра нічого не вмикають, якщо не дозволити це в Налаштуваннях.',
          'Шкода, зцілення та 0 хітів визначаються за смужкою токена, вибраною в Налаштуваннях.',
          '«Пауза тригерів» зупиняє їх усі. Плейлисти, які ви вмикаєте самі, і далі працюють.',
          'Після «Зупинити все» тригер мовчить, доки не спрацює знову. «Назад до тригерів» вмикає те, що пасує до поточного моменту гри.',
        ],
        lasting: 'Тривалий',
        moment: 'Миттєвий',
        kinds:
          'Тривалий тригер грає фонову музику, доки виконується його умова. Миттєвий спрацьовує на разову подію.',
        options:
          'Кожному тригеру можна також задати шанс спрацювання, перерву перед повторним спрацюванням і одну сторінку, якою він обмежений. Максимум тригерів у грі: {triggers}. Максимум ефектів, що запускаються за одну секунду: {effects}.',
        when: {
          page: 'Грає, доки на сторінці перебувають гравці',
          split: 'Грає, доки на сторінці є гравець, переміщений окремо від решти',
          combat: 'Грає, доки відкрито трекер ходів, на будь-якій сторінці або лише на одній',
          turn: 'Грає, доки ходить вибраний токен, істота із заданим ім’ям, персонажі гравців або всі інші',
          area: 'Грає, доки токен перебуває в області, яку позначає інший токен',
          round: 'Трекер ходів повертається до першої істоти, або зростає лічильник раундів',
          death: 'Хіти токена падають до 0',
          revive: 'Хіти токена піднімаються з 0',
          damage: 'Токен втрачає за один раз не менше хітів, ніж ви вказали',
          crit: 'На d20, який зараховується, випадає 20',
          fumble: 'На d20, який зараховується, випадає 1',
          text: 'У відкритому повідомленні або кидку є ваші слова',
          leave: 'Токен залишає область',
          door: 'Відчиняються або зачиняються будь-які двері або одні конкретні',
        },
      },
      board: {
        heading: 'Саундборд',
        body: 'У роздатковому матеріалі SceneScore - Soundboard є кнопка для кожного плейлиста. Щоб вибрати кнопки самостійно, введіть !scenescore board і створіть групи з плейлистів та окремих звуків. Якщо щось грає безперервно, повторне натискання його кнопки зупинить звук.',
      },
      panel: {
        heading: 'Панель розширення',
        points: [
          'Вона показує, що зараз грає, з кнопкою зупинки біля кожного звуку, і містить ваші плейлисти й тригери.',
          'На вкладці Audio її можна закріпити поруч із бічною панеллю або перемістити її кнопку вгору чи вниз бічної панелі або поверх мапи.',
          'Програвач Syrinscape лишається прихованим. Show Syrinscape’s player (показати програвач) відкриває його, щоб побачити його сповіщення або вибрати динаміки чи навушники.',
          'За правилами YouTube відео має лишатися на видноті, тому воно має власне невелике віконце. Його можна рухати й змінювати його розмір.',
        ],
      },
      transfer: {
        heading: 'Як перенести плейлисти до іншої гри',
        steps: [
          'У цій грі введіть !scenescore export. Відкрийте створений роздатковий матеріал і скопіюйте його текст.',
          'В іншій грі введіть !scenescore import. Вставте текст у створений роздатковий матеріал і збережіть його.',
          'Натисніть «Імпорт» на картці в чаті.',
        ],
        body: 'Імпорт лише додає: він нічого не змінює й не видаляє. Сторінки, персонажі й треки Jukebox знаходяться за назвами. Тригери для одного токена, однієї області або одних дверей не експортуються.',
      },
      trouble: {
        heading: 'Якщо нічого не чути',
        points: [
          'Введіть !scenescore status. Ви побачите, чи під’єднане розширення і якою була остання проблема.',
          'Перевірте, чи натиснули ви Join audio і чи не вимкнено звук вкладки.',
          'Якщо панель повідомляє, що Syrinscape не запустився, клацніть один раз усередині його програвача.',
          'Якщо розширення не під’єднане, перезавантажте гру.',
          'Деякі відео YouTube не можна дивитися на інших сайтах, а перед деякими спершу йде реклама.',
          'Бачите рекламу навіть із YouTube Premium? Можливо, браузер блокує сторонні файли cookie, і YouTube не знає, що ви ввійшли в акаунт. Увійдіть у YouTube у тому самому браузері, а потім дозвольте в його налаштуваннях сторонні файли cookie для app.roll20.net.',
        ],
      },
      privacy: {
        heading: 'Конфіденційність',
        body: 'Ваш токен доступу Syrinscape зберігається в браузерному розширенні й надсилається лише до Syrinscape. Цей Mod зберігає у грі плейлисти, тригери й посилання для гравців, але ніколи не зберігає токен доступу.',
        youtube:
          'Коли грає звук, Syrinscape або YouTube бачить IP-адресу слухача, як і на власному сайті. На відео YouTube поширюються ці умови:',
      },
      authors: {
        heading: 'Для авторів Mod',
        body: 'Інші Mod можуть вмикати плейлисти за назвою або ID. Кожен виклик повертає false, якщо такого плейлиста немає, крім stopAll, який нічого не повертає.',
        ready:
          'Доки Roll20 не завантажиться, play і stop повертають false. Інші Mod можуть також надсилати команди SceneScore через sendChat.',
      },
      commands: {
        heading: 'Команди',
        body: 'Ці команди може використовувати лише майстер.',
      },
      settings: {
        heading: 'Налаштування',
        body: 'Налаштування «{language}» і «{ready}» можна також змінити на сторінці цього Mod на екрані API Scripts.',
      },
      languages: {
        heading: 'Мови',
        body: 'Натисніть код, щоб змінити мову карток і роздаткових матеріалів.',
        panel: 'Сама панель браузерного розширення доступна лише англійською.',
      },
      credits: {
        heading: 'Автори',
        unofficial:
          'SceneScore — неофіційний Mod. Roll20, Syrinscape і YouTube його не створювали й не підтримують.',
      },
    },
  };

  const TRANSLATION = {
    titles: {
      menu: 'SceneScore',
      playlists: '播放清單',
      triggers: '觸發器',
      trigger: '觸發器',
      newTrigger: '新增觸發器',
      settings: 'SceneScore 設定',
      status: 'SceneScore 狀態',
      help: 'SceneScore 指令',
      link: '玩家連結',
      board: '音效板',
      export: 'SceneScore 匯出',
      import: 'SceneScore 匯入',
      volume: '音量',
    },
    welcome: {
      body: '**SceneScore {version}** 已安裝。請先建立播放清單，再新增會播放它的觸發器。Jukebox 曲目可以直接播放。Syrinscape 與 YouTube 則需要 SceneScore for Roll20 瀏覽器擴充功能。',
    },
    ready: {
      body: '**SceneScore {version}** 已就緒。',
      hint: '若要在每次 API 沙盒啟動時顯示簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    menu: {
      music: '音樂：**{name}**',
      musicManual: '音樂：**{name}**（你的選擇）',
      noMusic: '沒有背景音樂。',
      effects: '音效：{names}',
      paused: '觸發器已暫停。你自己播放的播放清單仍可使用。',
      noExtension: '擴充功能未連線，因此無法播放 Syrinscape 的聲音。',
    },
    playlists: {
      none: '還沒有播放清單。',
      empty: '這個播放清單還沒有聲音。',
      background: '**背景音樂**',
      effect: '**音效**',
      kinds: '背景音樂一次只播放一個播放清單，觸發器結束時就會停止。音效會疊加在音樂上播放。',
      add: '**新增聲音**',
      whole: '**整個播放清單**',
    },
    volumes: {
      body: '各個來源對所有人的音量。Jukebox 音量只影響 SceneScore 播放的曲目。',
    },
    sources: {
      mood: 'Syrinscape 氛圍',
      element: 'Syrinscape 元素',
      jukebox: 'Jukebox',
      youtube: 'YouTube',
      global: 'Syrinscape 音量',
      syrinscape: 'Syrinscape',
    },
    channels: {
      music: '音樂',
      ambience: '環境音',
      effects: '音效',
      voice: '語音',
    },
    names: {
      video: 'YouTube 影片',
      list: 'YouTube 播放清單',
    },
    triggerKinds: {
      page: '玩家位於頁面',
      split: '分頭行動的玩家位於頁面',
      combat: '先攻表開啟',
      turn: '生物的回合',
      area: '指示物位於區域內',
      round: '新的一輪',
      death: 'HP 降至 0',
      revive: '從 0 HP 恢復',
      damage: '受到傷害',
      crit: '自然 20',
      fumble: '自然 1',
      text: '聊天文字',
      leave: '指示物離開區域',
      door: '門',
    },
    who: {
      any: '任何人',
      players: '玩家角色',
      others: '其他所有人',
      anyRolls: '任何人',
      playersRolls: '玩家',
      othersRolls: 'GM',
    },
    triggers: {
      none: '還沒有觸發器。',
      needPlaylist: '請先建立播放清單：觸發器的作用就是播放播放清單。',
      plays: '播放 **{name}**',
      chooseKind: '要由什麼來觸發聲音？',
      choosePlaylist: '**{kind}**：要播放哪個播放清單？',
      chooseWhat: '**{kind}**：播放 **{name}**。請選擇一項：',
      pageHint: '這是指你目前正在看的頁面，而不是玩家所在的頁面。',
      splitHint: '這是指你目前正在看的頁面。只要有與隊伍分開的玩家在該頁面，就會播放。',
      areaHint: '請先選取用來標示區域的指示物。它可以在任何圖層上。',
      doorHint: '若要指定某一扇門，請先開啟或關閉它。Mod 無法得知你選取了哪扇門。',
      textHint: '任何人的公開聊天訊息或擲骰包含這些文字時就會播放，例如法術名稱。',
      onPage: '僅限 {page}',
      damageDetail: '{amount} 點以上，{who}',
      textDetail: '「{text}」',
      opensAny: '任何門開啟',
      closesAny: '任何門關閉',
      eitherAny: '任何門開啟或關閉',
      opensOne: '指定的門開啟',
      closesOne: '指定的門關閉',
      eitherOne: '指定的門開啟或關閉',
      deletedPage: '已刪除的頁面',
      deletedToken: '已刪除的角色',
      oneToken: '指定的指示物',
    },
    choices: {
      selected: '選取的指示物',
      byName: '依名稱',
      players: '玩家',
      others: '其他所有人',
      any: '任何人',
      anyPage: '任何頁面',
      thisPage: '這個頁面',
      text: '輸入文字',
      doorOpens: '任何門開啟',
      doorCloses: '任何門關閉',
      lastOpens: '上一扇門開啟',
      lastCloses: '上一扇門關閉',
    },
    buttons: {
      menu: '選單',
      play: '播放',
      stop: '停止',
      stopall: '全部停止',
      pause: '暫停觸發器',
      resume: '恢復觸發器',
      auto: '回到觸發器',
      playlists: '播放清單',
      triggers: '觸發器',
      board: '音效板',
      link: '玩家連結',
      status: '狀態',
      settings: '設定',
      help: '說明',
      hideReady: '載入時隱藏',
      edit: '編輯',
      on: '開',
      off: '關',
      newBackground: '新增音樂',
      newEffect: '新增音效',
      percent: '{volume}%',
      volume: '音量 {volume}%',
      loops: '循環',
      once: '一次',
      remove: '刪除',
      delay: '延遲 {delay} 秒',
      addMood: '氛圍',
      addElement: '元素',
      addJukebox: 'Jukebox 曲目',
      addYoutube: 'YouTube',
      pickAll: '播放全部聲音',
      pickOne: '隨機播放一個',
      toEffect: '改為音效',
      toBackground: '改為音樂',
      addTrigger: '新增觸發器',
      macro: '建立巨集',
      rename: '重新命名',
      delete: '刪除',
      turnOn: '開啟',
      turnOff: '關閉',
      test: '測試',
      changePlaylist: '更換播放清單',
      chance: '機率 {chance}%',
      cooldown: '間隔 {cooldown} 秒',
      thisPage: '僅限這個頁面',
      anyPage: '任何頁面',
      editBoard: '編輯音效板',
      newGroup: '新增群組',
      addPlaylist: '加入播放清單',
      addSounds: '加入聲音',
      allSounds: '全部',
      back: '返回',
      export: '匯出',
      import: '匯入',
    },
    board: {
      subtitle: '只有 GM 看得到這份講義',
      open: '開啟音效板講義',
      background: '音樂',
      effect: '音效',
      empty: '還沒有可播放的內容。請先建立播放清單。',
      none: '你還沒有群組，因此講義會顯示所有播放清單。建立群組即可自行選擇按鈕。',
      noButtons: '這個群組還沒有按鈕。',
      chooseSounds: '將 **{name}** 的聲音加入 **{group}**：',
    },
    transfer: {
      open: '開啟講義',
      exported: '你的播放清單、觸發器與音效板群組已存入講義，可以帶到另一個遊戲使用。',
      tied: '因屬於這個遊戲中特定的指示物或門而未納入的觸發器：{count}。',
      exportBody:
        '若要在另一個遊戲中使用，請複製下方所有文字。在另一個遊戲中輸入 !scenescore import，將文字貼到它建立的講義中並儲存，然後按一下「匯入」。',
      importBody:
        '請將這段文字換成另一個遊戲中 SceneScore - Export 講義的文字。儲存講義，然後在聊天中按一下「匯入」。',
      paste:
        '請將另一個遊戲中 SceneScore - Export 講義的文字貼到匯入用的講義並儲存，然後按一下「匯入」。',
      imported: '已新增播放清單：{playlists}。觸發器：{triggers}。音效板群組：{groups}。',
      same: '已經存在，因此未重複新增：{count}。',
      left: '因這個遊戲沒有對應的頁面、角色或曲目而未納入：',
    },
    ask: {
      channel: '頻道',
      name: '名稱',
      nameOptional: '名稱（選填）',
      volume: '音量，0 到 100',
      syrinscapeId: 'Syrinscape ID 編號',
      track: 'Jukebox 曲目',
      youtube: 'YouTube 影片或播放清單連結',
      playlist: '播放清單',
      tokenName: '指示物名稱',
      damage: '單次傷害至少多少',
      text: '要偵測的文字',
      chance: '播放機率，1 到 100',
      cooldown: '幾秒後才能再次播放',
      bar: '指示物的哪一條數值條是生命值？',
      link: 'Syrinscape 的玩家連結',
      delete: '要刪除 {name} 及其觸發器嗎？',
      deleteGroup: '要刪除群組 {name} 嗎？',
      delay: '播放前要等待幾秒',
      language: '語言',
    },
    values: {
      on: '開',
      off: '關',
      yes: '是',
      no: '否',
      seconds: '{value} 秒',
    },
    settings: {
      language: { label: '語言', desc: '卡片與講義使用的語言。' },
      hpBar: {
        label: '代表生命值的指示物數值條',
        desc: '0 HP、治療與傷害觸發器所依據的數值條：1、2 或 3。',
      },
      cooldown: {
        label: '觸發器再次播放前的間隔',
        desc: '以秒為單位。每個觸發器也可以有自己的間隔。',
      },
      hiddenTokens: {
        label: 'GM 圖層上的指示物也算在內',
        desc: '預設為關閉，以免聲音洩漏了埋伏。',
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時，向 GM 顯示一張簡短的卡片。',
      },
    },
    status: {
      mod: 'Mod：**{version}**',
      connected: '擴充功能：**已連線**（{version}）',
      notConnected: '擴充功能：**未連線**',
      linkSet: '玩家連結已設定。',
      linkNotSet: '玩家連結尚未設定，因此玩家聽不到 Syrinscape。',
      counts: '播放清單：{playlists}。已開啟的觸發器：{triggers}。',
      problem: '最近的問題：{problem}',
    },
    link: {
      join: '**這個遊戲的音訊。** 如果有 SceneScore 擴充功能，請按一下它的 Join audio（加入音訊）按鈕。如果沒有，請{open}，並在其中按一下。',
      open: '開啟播放器',
      removed: '玩家連結已從這個遊戲移除。已經拿到連結的玩家仍可使用。',
    },
    tube: {
      playing: '正在播放：{video}',
      stopped: '影片已停止。',
      volume: '影片音量：{volume}%',
    },
    macro: {
      made: '巨集 **{name}** 已加入你的收藏。',
    },
    help: {
      menu: '開啟選單。',
      play: '依名稱或 ID 播放或停止播放清單。',
      auto: '將音樂交回給觸發器控制。',
      stopall: '停止所有聲音。',
      pause: '暫停或恢復觸發器。',
      volume:
        '設定所有人的 Syrinscape、Jukebox 或 YouTube 音量，或依指定的量調整。只輸入指令本身時，會開啟「音量」卡片。',
      playlists: '列出播放清單。',
      new: '建立背景音樂或音效的播放清單。',
      addSyrinscape: '將 Syrinscape 氛圍或元素加入播放清單。',
      addJukebox: '將 Jukebox 曲目加入播放清單。',
      addYoutube: '將 YouTube 影片或播放清單加入播放清單。',
      sound: '變更播放清單中的一個聲音。延遲以秒為單位。',
      triggers: '列出觸發器，或新增一個。',
      board: '選擇音效板講義上的按鈕。',
      press: '播放或停止播放清單或其中一個聲音。供巨集與音效板使用。',
      export: '將播放清單、觸發器與音效板存入講義，供另一個遊戲使用。',
      import: '加入從另一個遊戲匯出的內容。',
      handouts: '重建說明與音效板講義。',
      link: '儲存 Syrinscape 的玩家連結並傳送給玩家，或將它移除。',
      status: '顯示擴充功能是否已連線。',
      set: '開啟設定，或變更其中一項。',
      help: '顯示這份指令清單。',
    },
    failures: {
      'http-401': 'Syrinscape 不接受你的驗證權杖。請在擴充功能的選項中檢查。',
      'http-403': 'Syrinscape 拒絕了要求。你的訂閱方案可能不包含這個聲音。',
      'http-404': 'Syrinscape 沒有這個 ID 的聲音。',
      'no-token': '請先在擴充功能的選項中加入你的 Syrinscape 驗證權杖。',
      timeout: 'Syrinscape 沒有及時回應。',
      network: '無法連線到 Syrinscape。',
      late: '要求太晚送達，因此沒有播放。',
      other: '操作失敗（{reason}）。',
    },
    errors: {
      gmOnly: '只有 GM 可以使用 SceneScore 指令。',
      unknownCommand: '未知的 SceneScore 指令：{command}',
      noPlaylist: '沒有名為「{name}」的播放清單。',
      emptyPlaylist: '播放清單「{name}」還沒有聲音。',
      noSound: '那個聲音已不在播放清單中。',
      noTrigger: '那個觸發器已不存在。',
      unknownTrigger: '沒有這種觸發器。',
      notConnected:
        'SceneScore 擴充功能未連線，因此無法播放 Syrinscape。請安裝它，然後重新載入這個頁面。',
      newUsage: '若要建立播放清單，請使用：new background 或 new effect，後面接名稱。',
      addUsage:
        '若要新增聲音，請使用：add、播放清單的 ID，再接 mood、element、jukebox 或 youtube。',
      nameUsed: '已經有名為「{name}」的播放清單。',
      badValue: '此處不能使用「{value}」。',
      badSetting: '無法將 {key} 設為「{value}」。',
      badSyrinscapeId: '這不是 Syrinscape ID。ID 是一組數字，例如 1234。',
      badYoutube: '這不是 YouTube 影片或播放清單的連結。',
      badLink: '這不是 Syrinscape 的玩家連結。連結的結尾是 /player/。',
      noLink: '尚未設定玩家連結。請從 Syrinscape 的 Online Player 複製。',
      noTrack: '這個遊戲中沒有名為「{title}」的 Jukebox 曲目。Mod 只能看到已加入遊戲的曲目。',
      soundUsed: '那個聲音已經在這個播放清單中。',
      oneMood: 'Syrinscape 一次只能播放一個氛圍，因此播放全部聲音的播放清單只能放一個。',
      oneYoutube: '一次只能播放一個 YouTube 項目，因此播放全部聲音的播放清單只能放一個。',
      tooManyPlaylists: '一個遊戲最多可以有 {max} 個播放清單。',
      tooManySounds: '一個播放清單最多可以有 {max} 個聲音。',
      tooManySoundsInAll: '一個遊戲的所有播放清單合計最多可以有 {max} 個聲音。',
      tooManyTriggers: '一個遊戲最多可以有 {max} 個觸發器。',
      tooManyGroups: '音效板最多可以有 {max} 個群組。',
      tooManyButtons: '一個音效板群組最多可以有 {max} 個按鈕。',
      noGroup: '那個音效板群組已不存在。',
      needsPage: '那個觸發器需要指定頁面。請切換到該頁面，然後選擇「這個頁面」。',
      needsText: '那個觸發器需要指定要偵測的文字。',
      noDoor: '請先開啟或關閉那扇門，再新增觸發器。',
      selectToken: '請先選取該生物的指示物，再按一次按鈕。',
      selectArea: '請先選取用來標示區域的指示物，再按一次按鈕。',
      internal: 'SceneScore 發生問題。詳細資訊請見 API 主控台。',
    },
    handout: {
      open: '開啟說明講義',
      subtitle: '隨遊戲情況播放的音樂與聲音',
      columns: {
        command: '指令',
        does: '用途',
        key: '鍵',
        setting: '設定',
        code: '代碼',
        language: '語言',
        native: '原文名稱',
        trigger: '觸發器',
        when: '播放時機',
        kind: '種類',
        default: '預設值',
      },
      overview: {
        heading: '簡介',
        body: 'SceneScore 會依遊戲中發生的事播放音樂與音效，例如玩家移動到某個頁面、戰鬥開始，或生物的 HP 降至 0。你只要將聲音放進播放清單，再選擇各個播放清單由什麼來觸發。',
        needs:
          'Roll20 的 Jukebox 曲目只需要這個 Mod。Syrinscape 與 YouTube 還需要 SceneScore for Roll20 瀏覽器擴充功能，而 Syrinscape 另外需要你自己的 Syrinscape 帳號。',
      },
      start: {
        heading: '開始使用',
        steps: [
          '若要使用 Syrinscape 或 YouTube，請安裝 SceneScore for Roll20 擴充功能，然後重新開啟這個遊戲。',
          '按一下 Roll20 側邊欄頂端的 SceneScore 按鈕，並同意顯示的聲明。',
          '若要使用 Syrinscape，請開啟擴充功能的選項，並在那裡儲存你的 Syrinscape 驗證權杖。絕對不要將驗證權杖輸入 Roll20。',
          '在 Audio（音訊）分頁中，按一下 Join audio（加入音訊），你自己才聽得到聲音。',
          '建立播放清單、加入聲音，再新增會播放它的觸發器。你可以使用擴充功能的面板，或輸入 !scenescore 在聊天中開啟選單。',
        ],
      },
      players: {
        heading: '玩家需要什麼',
        body: '玩家會照常聽到 Jukebox 曲目。若要使用 Syrinscape，請將玩家連結傳給他們一次：在面板的 Audio 分頁按一下 Send the link to players（將連結傳給玩家），或在選單中按一下「玩家連結」。',
        points: [
          '有擴充功能時，玩家只要按一次 Join audio，就能在 Roll20 裡聽到所有聲音，不需要驗證權杖，也不需要任何設定。',
          '沒有擴充功能時，玩家可以按聊天中的連結，在另一個分頁開啟 Syrinscape 的播放器。YouTube 影片會以連結的形式出現在聊天中。',
          '每位玩家都可以調整自己的音量，不會影響其他人。',
        ],
      },
      playlists: {
        heading: '播放清單',
        body: '播放清單是一小組聲音，可以混合 Syrinscape 的氛圍與元素、Jukebox 曲目以及 YouTube。',
        points: [
          '背景音樂一次只播放一個播放清單，觸發器結束時就會停止。音效會疊加在音樂上播放。',
          '每個聲音都有自己的音量，可以循環播放或只播放一次。整個播放清單也有音量。',
          '每個聲音都有一個頻道：音樂、環境音、音效或語音。在 SceneScore 擴充功能中，每位聽眾都可以設定自己聽到的各頻道音量。',
          '選單中的「音量」可以分別設定所有人的 Syrinscape、Jukebox 與 YouTube 音量。Jukebox 音量只影響 SceneScore 播放的曲目。',
          '延遲會讓聲音比播放清單中的其他聲音晚幾秒開始，例如閃電之後的雷聲。',
          '播放清單可以播放其中所有聲音，或隨機播放一個。',
          'Syrinscape 會自動重複播放氛圍、音樂與 SFX，直到停止為止，因此設為「一次」對它們沒有作用。',
          '一次只能播放一個 Syrinscape 氛圍和一部 YouTube 影片。',
        ],
        limits:
          '一個遊戲最多可以有 {playlists} 個播放清單，每個播放清單最多可以有 {sounds} 個聲音。',
      },
      triggers: {
        heading: '觸發器',
        body: '觸發器會在某件事發生時播放播放清單。當不只一個觸發器要播放背景音樂時，以下順序中排在最前面的優先：你自己的選擇、生物的回合、戰鬥、區域、分頭行動的玩家所在頁面、玩家所在頁面。它結束後，會換回順序中的下一個。',
        points: [
          '頁面觸發器使用的是你新增它時正在看的頁面，而不是玩家所在的頁面。',
          '若要指定區域，請在上面放一個指示物並選取它，再新增觸發器。指示物可以在任何圖層上。',
          '只有當玩家們，或與其他人分開的玩家，位於該區域所在的頁面時，區域才會播放。',
          '若要指定某一扇門，請先開啟或關閉那扇門，再選擇「上一扇門」。',
          'GM 圖層上的指示物不會觸發任何聲音，除非你在設定中開啟。',
          '傷害、治療與 0 HP 會依據設定中所選的指示物數值條。',
          '「暫停觸發器」會停下所有觸發器。你自己播放的播放清單仍可使用。',
          '按下「全部停止」後，觸發器會保持安靜，直到下次觸發。「回到觸發器」會播放符合目前遊戲情況的內容。',
        ],
        lasting: '持續',
        moment: '單次',
        kinds: '持續觸發器會在情況持續期間播放背景音樂。單次觸發器則只在事件發生時觸發一次。',
        options:
          '每個觸發器還可以設定播放機率、再次播放前的間隔，以及僅限於某一個頁面。一個遊戲最多可以有 {triggers} 個觸發器，每秒最多開始播放 {effects} 個音效。',
        when: {
          page: '玩家位於該頁面期間',
          split: '有與隊伍分開的玩家位於該頁面期間',
          combat: '先攻表開啟期間，可為任何頁面或單一頁面',
          turn: '所選生物的回合期間：指定的指示物、名稱、玩家或其他所有人',
          area: '有指示物位於另一個指示物所標示的區域內期間',
          round: '先攻表回到第一個生物，或輪數計數器增加時',
          death: '指示物的生命值降至 0 時',
          revive: '指示物的生命值從 0 恢復時',
          damage: '指示物單次失去的生命值達到你設定的數值時',
          crit: '實際採用的 d20 擲出 20 時',
          fumble: '實際採用的 d20 擲出 1 時',
          text: '公開訊息或擲骰包含你指定的文字時',
          leave: '指示物離開區域時',
          door: '任何門或指定的門開啟或關閉時',
        },
      },
      board: {
        heading: '音效板',
        body: 'SceneScore - Soundboard 講義為每個播放清單提供一個按鈕。若要自行選擇按鈕，請輸入 !scenescore board，並用播放清單與個別聲音建立群組。如果某項內容正在持續播放，按一下它的按鈕就會停止。',
      },
      panel: {
        heading: '擴充功能的面板',
        points: [
          '它會顯示正在播放的內容，每個聲音都有停止按鈕，你的播放清單與觸發器也都在這裡。',
          '在 Audio 分頁中，你可以將面板固定在側邊欄旁，或將它的按鈕移到側邊欄的頂端或底部，或是地圖上方。',
          'Syrinscape 的播放器平時不會顯示。按一下 Show Syrinscape’s player（顯示播放器）即可開啟它，查看它的通知，或選擇喇叭或耳機。',
          'YouTube 規定影片必須保持可見，因此影片會有自己的小視窗。你可以移動它並調整大小。',
        ],
      },
      transfer: {
        heading: '在另一個遊戲中使用你的播放清單',
        steps: [
          '在這個遊戲中輸入 !scenescore export。開啟它建立的講義並複製其中的文字。',
          '在另一個遊戲中輸入 !scenescore import。將文字貼到它建立的講義中並儲存。',
          '在聊天中的卡片上按一下「匯入」。',
        ],
        body: '匯入只會新增內容，不會變更或刪除任何東西。頁面、角色與 Jukebox 曲目會依名稱尋找。屬於特定指示物、區域或門的觸發器不會匯出。',
      },
      trouble: {
        heading: '如果聽不到任何聲音',
        points: [
          '輸入 !scenescore status。它會顯示擴充功能是否已連線，以及最近的問題。',
          '確認你已按下 Join audio，而且分頁沒有設為靜音。',
          '如果面板顯示 Syrinscape 尚未啟動，請在它的播放器中按一下。',
          '如果擴充功能未連線，請重新載入遊戲。',
          '有些 YouTube 影片無法在其他網站播放，有些則會先播放廣告。',
          '有 YouTube Premium 卻仍看到廣告嗎？瀏覽器可能封鎖了第三方 Cookie，使 YouTube 無法得知你已登入。請在同一個瀏覽器登入 YouTube，然後在瀏覽器設定中允許 app.roll20.net 使用第三方 Cookie。',
        ],
      },
      privacy: {
        heading: '隱私',
        body: '你的 Syrinscape 驗證權杖會留在瀏覽器擴充功能中，而且只會傳送給 Syrinscape。這個 Mod 會在這個遊戲中儲存播放清單、觸發器與玩家連結，但絕不會儲存驗證權杖。',
        youtube:
          '播放聲音時，Syrinscape 或 YouTube 可以看到聆聽者的 IP 位址，就像在它們自己的網站上一樣。YouTube 影片適用以下條款：',
      },
      authors: {
        heading: '給 Mod 作者',
        body: '其他 Mod 可以依名稱或 ID 播放播放清單。沒有該播放清單時，每個呼叫都會傳回 false，但 stopAll 除外，它不會傳回任何值。',
        ready:
          '在 Roll20 載入完成之前，play 與 stop 會傳回 false。其他 Mod 也可以用 sendChat 傳送 SceneScore 的指令。',
      },
      commands: {
        heading: '指令',
        body: '只有 GM 可以使用這些指令。',
      },
      settings: {
        heading: '設定',
        body: '「{language}」與「{ready}」也可以在 API Scripts 畫面中這個 Mod 的頁面上設定。',
      },
      languages: {
        heading: '語言',
        body: '按一下代碼即可變更卡片與講義的語言。',
        panel: '瀏覽器擴充功能的面板只有英文版。',
      },
      credits: {
        heading: '製作人員',
        unofficial:
          'SceneScore 是非官方作品，並非由 Roll20、Syrinscape 或 YouTube 製作或提供支援。',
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
    cs: TRANSLATION$l,
    da: TRANSLATION$k,
    de: TRANSLATION$j,
    el: TRANSLATION$i,
    'en-US': TRANSLATION$h,
    es: TRANSLATION$g,
    fi: TRANSLATION$f,
    fr: TRANSLATION$e,
    he: TRANSLATION$d,
    hu: TRANSLATION$c,
    it: TRANSLATION$b,
    ja: TRANSLATION$a,
    ko: TRANSLATION$9,
    nl: TRANSLATION$8,
    pl: TRANSLATION$7,
    'pt-BR': TRANSLATION$6,
    'pt-PT': TRANSLATION$5,
    ru: TRANSLATION$4,
    sv: TRANSLATION$3,
    tr: TRANSLATION$2,
    uk: TRANSLATION$1,
    'zh-TW': TRANSLATION,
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

  // An option such as --dry-run or +name (not a hyphen inside a word).
  const OPTION_IN_TEXT = /(?<![\p{L}\p{N}])[+-]{1,2}[a-z][\w-]*/giu;

  // A chat command with the plain words after it.
  const COMMAND_IN_TEXT = /![a-z][\w-]*(?: [a-z][\w-]*)*/gi;

  /**
   * Keeps the chat commands shown in a message or handout left to right, so a
   * right-to-left language does not move a command's "!" to its far end. Other
   * languages get the HTML back unchanged.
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
    const ltr = (code) => `<span style="${LTR_CODE_STYLE}">${code}</span>`;
    const spans = (text) => text.replaceAll(OPTION_IN_TEXT, ltr).replaceAll(COMMAND_IN_TEXT, ltr);
    let inCode = false;
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (tag === 'code' || tag === '/code') {
        inCode = tag === 'code';
      }
      const opened = inCode && tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
      return `<${opened}>${inCode ? text : spans(text)}`;
    });
    return spans(start) + parts.join('');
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

  // The Mod Panel marker: a hidden span that tells the Mod Panel for Roll20
  // browser extension to move a card from chat into its side panel.
  //
  //   <span style="display:none">MODPANEL|<mod>|<key>|<title></span>
  //
  // mod groups the cards; a card with a key replaces the earlier card with the
  // same mod and key; cards with no key stack; the title is shown in the
  // panel's card header. Without the extension the span is invisible.

  /**
   * Keeps an id to letters, digits, "-" and "_", at most MAX_MARKER_ID long.
   *
   * @param {*} value Mod id or key.
   * @returns {string} Clean id (may be empty).
   */
  function cleanId(value) {
    if (value === null || value === undefined) {
      return '';
    }
    return String(value)
      .slice(0, MAX_MARKER_INPUT)
      .replaceAll(/[^\w-]/g, '')
      .slice(0, MAX_MARKER_ID);
  }

  /**
   * Makes a title safe for the marker: one line, no "|", HTML-escaped, and
   * with "[", "]" and "*" written as entities, so Roll20 never reads "[[…]]"
   * as an inline roll, "[text](link)" as a link or "*…*" as italics.
   *
   * @param {*} value Title.
   * @returns {string} Escaped title.
   */
  function cleanTitle(value) {
    if (value === null || value === undefined) {
      return '';
    }
    const text = String(value)
      .slice(0, MAX_MARKER_INPUT)
      .replaceAll('|', ' ')
      .replaceAll(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_MARKER_TITLE)
      .trim();
    return escapeHtml(text)
      .replaceAll('[', '&#91;')
      .replaceAll(']', '&#93;')
      .replaceAll('*', '&#42;');
  }

  /**
   * Builds the hidden marker span for a card.
   *
   * @param {string} mod Mod id: groups the cards in the panel.
   * @param {string} [key] Cards with the same mod and key replace each other.
   * @param {string} [title] Shown in the panel's card header.
   * @returns {string} The span, or an empty string when the mod id is empty.
   */
  function tag(mod, key = '', title = '') {
    const modId = cleanId(mod);
    if (!modId) {
      return '';
    }
    return `<span style="display:none">${MARKER_PREFIX}|${modId}|${cleanId(key)}|${cleanTitle(title)}</span>`;
  }

  // Persistent state: settings, playlists, triggers and what is playing.

  const CHECKS = {
    language: (raw) => normalizeLocale(toText(raw)) || null,
    boolean: (raw) => parseBoolean(raw),
    bar: (raw) => (['1', '2', '3'].includes(toText(raw)) ? toText(raw) : null),
    seconds: (raw) => clampNumber(raw, 0, 600),
  };

  /**
   * Checks a setting value.
   *
   * @param {string} key Setting.
   * @param {*} raw Value given.
   * @returns {{ok: boolean, value?: *}} Checked value.
   */
  function validateConfigValue(key, raw) {
    const entry = SETTINGS.find(([k]) => k === key);
    const value = entry ? CHECKS[entry[1]](raw) : null;
    return value === null ? { ok: false } : { ok: true, value };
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
        const checked = key in config ? validateConfigValue(key, config[key]) : { ok: false };
        if (checked.ok) {
          out[key] = checked.value;
        }
      }
    }
    return out;
  }

  /**
   * Returns what is saved about playing when nothing plays.
   *
   * @returns {object} manual: the playlist the GM chose; scene: the background
   *   music and its sounds; over: effects; owed: Syrinscape sounds still to be
   *   stopped once the extension connects; tube: the YouTube item playing;
   *   muted: lasting triggers that Stop all silenced until they next start.
   */
  function freshPlaying() {
    return {
      manual: '',
      scene: { playlist: '', sounds: [] },
      over: [],
      owed: [],
      tube: null,
      muted: [],
    };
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
      notices: {},
      nextId: 1,
      paused: false,
      session: '',
      playlists: [],
      triggers: [],
      groups: [],
      // The players whose extensions asked for the sounds' channels.
      listeners: [],
      // How loud each source is for everyone. The first is Syrinscape's.
      volume: 100,
      jukeboxVolume: 100,
      youtubeVolume: 100,
      playing: freshPlaying(),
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
      const same = typeof s[key] === typeof fresh[key] && s[key] !== null;
      if (!same || Array.isArray(s[key]) !== Array.isArray(fresh[key])) {
        s[key] = fresh[key];
      }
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
   * Makes a short ID that is easy to type: a letter and a number.
   *
   * @param {string} letter p for a playlist, s for a sound, t for a trigger.
   * @returns {string} ID.
   */
  function newId(letter) {
    const s = getState();
    const id = `${letter}${s.nextId}`;
    s.nextId += 1;
    return id;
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
   * Applies One-Click useroptions that changed since they were last applied, so
   * a GM's later chat changes are not overwritten on every restart. An unticked
   * checkbox comes through as an empty value, which means off.
   *
   * @returns {void}
   */
  function applyGlobalConfig() {
    const all = typeof globalconfig === 'undefined' ? null : globalconfig;
    const branch = isRecord(all) ? all[STATE_KEY.toLowerCase()] || all[STATE_KEY] : null;
    if (!isRecord(branch)) {
      return;
    }
    const options = isRecord(branch.useroptions) ? branch.useroptions : branch;
    const s = getState();
    const applied = isRecord(s.notices.useroptions) ? s.notices.useroptions : {};
    for (const key of USEROPTION_KEYS) {
      if (key in options && options[key] !== applied[key]) {
        setConfigValue(key, toText(options[key]) === '' ? false : options[key]);
        applied[key] = options[key];
      }
    }
    s.notices.useroptions = applied;
  }

  // Chat cards in the house style. Every card SceneScore whispers carries a Mod
  // Panel marker (mod id "scenescore"), so that extension can show it in its
  // panel; a card with a key replaces the one before.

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

  // While the extension's panel sends a command, the cards that would answer it
  // in chat are left out: the panel shows the result itself.
  let quiet = false;

  /**
   * Runs something without its cards. Errors are still shown.
   *
   * @param {Function} fn What to run.
   * @returns {void}
   */
  function withoutCards(fn) {
    quiet = true;
    try {
      fn();
    } finally {
      quiet = false;
    }
  }

  const NOTE_STYLE = `color:${COLOR_MUTED};font-size:0.85em;line-height:1.35;margin:2px 0`;

  /**
   * Adds the language's text direction to the style of a card or message. It
   * goes last, as the card's own text-align would win otherwise.
   *
   * @param {string} style CSS declarations.
   * @returns {string} CSS declarations, unchanged for left-to-right languages.
   */
  function directed(style) {
    const direction = getDirectionStyle(getConfig().language);
    return direction ? `${style};${direction}` : style;
  }

  /**
   * Keeps the commands in a message left to right. Never give it a marker, as
   * the extension reads that text as it is.
   *
   * @param {string} html Trusted HTML.
   * @returns {string} HTML, unchanged for left-to-right languages.
   */
  const ltrCode = (html) => keepCodeLtr(html, getConfig().language);

  /**
   * Lays out rows of a label and its buttons, in the language's direction.
   *
   * @param {object[]} rows Rows, as for buildButtonRows() in buttons.js.
   * @param {object} [layout] Layout, as for buildButtonRows() in buttons.js.
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows, layout = {}) {
    return buildButtonRows$1(rows, { ...layout, rtl: isRtl(getConfig().language) });
  }

  /**
   * Returns the whisper target for a player: `gm` for every GM (or when no
   * player is given), or the player's display name in double quotes.
   *
   * Double quotes are stripped so the name is safe inside /w "name".
   *
   * @param {string|null} [playerId] Roll20 player ID.
   * @returns {string} Whisper target text.
   */
  function whisperTarget(playerId) {
    const player = playerId ? getObj('player', playerId) : null;
    if (!player || playerIsGM(playerId)) {
      return 'gm';
    }
    return `"${String(player.get('displayname') || playerId).replaceAll('"', '')}"`;
  }

  /**
   * Builds a styled chat card.
   *
   * @param {string} title Header text (escaped).
   * @param {string} body Body HTML (trusted).
   * @param {string} [markerHtml=''] The Mod Panel marker, from tag().
   * @returns {string} HTML string.
   */
  function buildCard(title, body, markerHtml = '') {
    const icon = HANDOUT_ICON
      ? `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`
      : '';
    return [
      `<div style="${directed(CHAT_CARD_STYLE)}">`,
      markerHtml,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${ltrCode(escapeHtml(title))}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${ltrCode(body)}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Sends a styled card, marked for Mod Panel for Roll20, whispered to a player, or to
   * every GM when no player (or a GM) is given.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} title Card header text.
   * @param {string|string[]} content HTML body content.
   * @param {{key?: string, panelTitle?: string, always?: boolean}} [panel] Mod Panel key (cards
   *   with a key replace each other; cards without one stack) and title (the
   *   card's title when left out). With `always`, the panel's commands send it too.
   * @returns {void}
   */
  function whisper(playerId, title, content, panel = {}) {
    if (quiet && !panel.always) {
      return;
    }
    const body = Array.isArray(content) ? content.join('') : content;
    const marker = tag(PANEL_MOD_ID, panel.key || '', panel.panelTitle ?? title);
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body, marker)}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends an error whispered to a player (or every GM), marked for the panel
   * with no key, so notices stack.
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
    const marker = tag(PANEL_MOD_ID, '', SCRIPT_NAME);
    const html = `<div style="${directed(style)}">${marker}${ltrCode(`<strong>${escapeHtml(message)}</strong>${hintHtml}`)}</div>`;
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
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
    // The whole line, as [a|b] would swap places with the words before it.
    const ltr = isRtl(getConfig().language) ? ';direction:ltr;text-align:right' : '';
    return [
      `<div style="margin:7px 0 1px 0;font-family:monospace;font-size:0.85em;color:${COLOR_ACCENT};word-break:break-word${ltr}">${escapeHtml(command)}</div>`,
      `<div style="font-size:0.9em;line-height:1.35">${escapeHtml(description)}</div>`,
    ].join('');
  }

  // The hidden messages between the Mod and the SceneScore browser extension.
  //
  // To the GM's extension, as whispers that are not archived:
  //   SCENESCORE|1|<run>|<number>|<sent>|<item>;<item>…
  //     One cue. Each item is action,type,id,volume,loop. The actions are play,
  //     stop, volume, loop, stopall and ready. IDs only, never an address.
  //   SCENESCORESTATE|1|<run>|<part>|<encoded JSON>
  //     What the extension's panel shows.
  // To everyone's extension:
  //   SCENESCORETUBE|1|<run>|<number>|<action>|<video>|<list>|<loop>|<volume>|<seconds>
  //   SCENESCORELINK|1|<session>
  // To each extension that asked, as whispers:
  //   SCENESCORECHANNELS|1|<run>|<all or some>|<encoded JSON>
  //     The sounds of each channel: {"music":["m12","e34"],"voice":["j-Nabc"]}. The
  //     letter is the source: mood, element, jukebox or youtube.
  //
  // <run> is new each time the sandbox starts, so the extension can tell a
  // restart from a replay. The extension answers with !scenescore ext …

  const LINE_STYLE = [
    `border:1px solid ${COLOR_BORDER}`,
    `border-left:3px solid ${COLOR_ACCENT}`,
    'border-radius:3px',
    'padding:3px 6px',
    `background:${COLOR_CARD_BG_BOTTOM}`,
    `color:${COLOR_TEXT}`,
  ].join(';');

  const runtime = { run: '', cues: 0, tubes: 0, connected: false, version: '', sent: new Map() };

  /** Starts a new run. Call once, when the sandbox is ready. */
  function startRun() {
    runtime.run = `${Date.now().toString(36)}${randomInteger(1679615).toString(36)}`;
  }

  /**
   * Whether the GM's extension is connected.
   *
   * @returns {boolean} True once it has said hello.
   */
  function isConnected() {
    return runtime.connected;
  }

  /**
   * Notes that the extension has connected or gone.
   *
   * @param {boolean} connected Connected.
   * @param {string} [version] The extension's version.
   * @returns {void}
   */
  function setConnected(connected, version = '') {
    runtime.connected = connected;
    runtime.version = version;
  }

  /**
   * Returns the connected extension's version.
   *
   * @returns {string} Version, or an empty string.
   */
  function extensionVersion() {
    return runtime.version;
  }

  /** Wraps a signal so that the extension's stylesheet hides its message. */
  const hidden = (text) => `<span class="${SIGNAL_CLASS}" style="display:none">${text}</span>`;

  /** Whispers a signal to a target, without archiving it. */
  const whisperSignal = (target, parts) =>
    sendChat(SCRIPT_NAME, `/w ${target} ${hidden(parts.join('|'))}`, null, { noarchive: true });

  /**
   * Sends one cue to the GM's extension.
   *
   * @param {Array<{action: string, type?: string, ref?: string, volume?: number, loop?: boolean}>} items What to do, in order.
   * @returns {number} The cue's number.
   */
  function sendCue(items) {
    runtime.cues += 1;
    const number = runtime.cues;
    runtime.sent.set(number, items);
    runtime.sent.delete(number - MAX_SENT_CUES);
    const text = items
      .map((i) =>
        [
          i.action,
          i.type || '',
          i.ref || '',
          i.volume ?? '',
          i.loop === undefined ? '' : Number(i.loop),
        ].join(',')
      )
      .join(';');
    whisperSignal('gm', ['SCENESCORE', SIGNAL_FORMAT, runtime.run, number, Date.now(), text]);
    return number;
  }

  /**
   * Returns one item of a cue the extension is reporting on.
   *
   * @param {number} number Cue number.
   * @param {number} index Item, from 0.
   * @returns {object|undefined} Item.
   */
  function sentItem(number, index) {
    return runtime.sent.get(number)?.[index];
  }

  /**
   * Sends the panel's data. It is percent-encoded, so nothing in a name can be
   * read by Roll20 as a roll, a link or HTML.
   *
   * @param {string} part setup or now.
   * @param {object} data Data.
   * @returns {void}
   */
  function sendPanelData(part, data) {
    const text = encodeSafely(JSON.stringify(data));
    whisperSignal('gm', ['SCENESCORESTATE', SIGNAL_FORMAT, runtime.run, part, text]);
  }

  /**
   * Sends an extension the channels of sounds.
   *
   * @param {string} target Whisper target.
   * @param {string} part all, or some when it only adds to what was sent before.
   * @param {object} channels The sounds of each channel.
   * @returns {void}
   */
  function sendChannels(target, part, channels) {
    const text = encodeSafely(JSON.stringify(channels));
    whisperSignal(target, ['SCENESCORECHANNELS', SIGNAL_FORMAT, runtime.run, part, text]);
  }

  /** Lays out a YouTube signal. Sends how long it has run, as clocks differ. */
  const tubeParts = (action, tube) => [
    'SCENESCORETUBE',
    SIGNAL_FORMAT,
    runtime.run,
    runtime.tubes,
    action,
    tube?.video || '',
    tube?.list || '',
    Number(Boolean(tube?.loop)),
    tube?.volume ?? '',
    tube ? Math.max(0, Math.round((Date.now() - tube.at) / 1000)) : 0,
  ];

  /**
   * Builds a link for a line of text in chat. It has a colour of its own, as
   * Roll20's is hard to read on the dark background in light mode.
   *
   * @param {string} url Address (trusted).
   * @param {string} text Text (escaped).
   * @returns {string} HTML anchor.
   */
  function lineLink(url, text) {
    return `<a href="${url}" style="color:${COLOR_ACCENT}">${escapeHtml(text)}</a>`;
  }

  /**
   * Sends a YouTube signal to everyone, with a line of text, so that players
   * without the extension see the text instead of a blank message.
   *
   * @param {string} action play, stop or volume.
   * @param {object|null} tube What is playing.
   * @param {string} html The line of text (trusted HTML).
   * @returns {void}
   */
  function sendTube(action, tube, html) {
    runtime.tubes += 1;
    sendChat(
      SCRIPT_NAME,
      `<div style="${directed(LINE_STYLE)}">${ltrCode(html)}</div><span style="display:none">${tubeParts(action, tube).join('|')}</span>`,
      null,
      { noarchive: true }
    );
  }

  /**
   * Whispers a player's extension what is needed to join: the YouTube item
   * playing, and the session to listen to. It is answered even when there is
   * neither, so that the player's panel knows the Mod is there.
   *
   * @param {string} target Whisper target.
   * @param {object|null} tube YouTube item playing.
   * @param {string} session Syrinscape session, or an empty string.
   * @returns {void}
   */
  function sendJoin(target, tube, session) {
    if (tube) {
      whisperSignal(target, tubeParts('play', tube));
    }
    whisperSignal(target, ['SCENESCORELINK', SIGNAL_FORMAT, session]);
  }

  /**
   * Sends everyone the way to listen. It is archived, so players can find it
   * later.
   *
   * @param {string} session Syrinscape session.
   * @param {string} html What to do (trusted HTML).
   * @returns {void}
   */
  function sendLink(session, html) {
    sendChat(
      SCRIPT_NAME,
      `<div style="${directed(LINE_STYLE)}">${ltrCode(html)}</div><span style="display:none">SCENESCORELINK|${SIGNAL_FORMAT}|${session}</span>`
    );
  }

  // Channels: music, ambience, effects and voice. Each sound has one, and each
  // listener's extension has a volume for each, which changes only what they hear.
  //
  // The extensions need to know the channel of every sound. Each one that asks is
  // sent the whole list once, then only what changes. They are told in whispers,
  // as a hidden message to everyone would be a blank line for players without the
  // extension.

  // Changes that come together are sent together.
  const DELAY_MS$2 = 300;
  const LETTERS = { mood: 'm', element: 'e', jukebox: 'j', youtube: 'y' };
  // Another Mod can have hundreds of voices, so a long list goes in parts.
  const PART_SIZE = 200;
  // Listing the voices looks through the whole Jukebox, so the list is kept this long.
  const VOICES_MS = 200;
  let voices = { at: 0, ids: new Set() };
  let timer$2 = null;
  let sent = new Map();

  /** The Jukebox tracks that are voice recordings of the Parley Mod, by ID. */
  function parleyVoices() {
    const now = Date.now();
    if (Math.abs(now - voices.at) >= VOICES_MS) {
      let ids = [];
      try {
        ids = globalThis.Parley?.voices?.() || [];
      } catch (err) {
        log(`${SCRIPT_NAME}: ${err?.stack || err}`);
      }
      voices = { at: now, ids: new Set(ids) };
    }
    return voices.ids;
  }

  const usualChannel = (playlist, sound) => {
    if (sound.source === 'jukebox' && parleyVoices().has(sound.ref)) {
      return 'voice';
    }
    return playlist.kind === 'background' ? 'music' : 'effects';
  };

  /**
   * Returns a sound's channel: the GM's choice, or the usual one. That is voice
   * for a recording of the Parley Mod, and otherwise depends on the playlist.
   *
   * @param {object} playlist Playlist.
   * @param {object} sound Sound.
   * @returns {string} music, ambience, effects or voice.
   */
  function channelOf(playlist, sound) {
    return sound.channel || usualChannel(playlist, sound);
  }

  /** Maps every sound to its channel. One in two playlists follows the one that played last. */
  function buildMap() {
    const { playlists, playing } = getState();
    const map = new Map([...parleyVoices()].map((id) => [`${LETTERS.jukebox}${id}`, 'voice']));
    const add = (playlist, sound) =>
      map.set(`${LETTERS[sound.source]}${sound.ref}`, channelOf(playlist, sound));
    playlists.forEach((playlist) => playlist.sounds.forEach((sound) => add(playlist, sound)));
    for (const entry of [...playing.scene.sounds, ...playing.over].filter((e) => !e.due)) {
      const playlist = playlists.find((p) => p.id === entry.playlist);
      const sound = playlist?.sounds.find((s) => s.id === entry.sound);
      if (sound) {
        add(playlist, sound);
      }
    }
    return map;
  }

  /** Lists the sounds of a map by channel. */
  const byChannel = (map) =>
    Object.fromEntries(
      CHANNELS.map((channel) => [
        channel,
        [...map].filter(([, its]) => its === channel).map(([key]) => key),
      ]).filter(([, keys]) => keys.length)
    );

  /** Sends sounds and their channels, in parts when there are many. */
  function sendMap(target, part, map) {
    const all = [...map];
    for (let at = 0; at === 0 || at < all.length; at += PART_SIZE) {
      sendChannels(target, at ? 'some' : part, byChannel(new Map(all.slice(at, at + PART_SIZE))));
    }
  }

  /** The whisper targets of those who asked and are still in the game. */
  function targets() {
    const s = getState();
    s.listeners = s.listeners.filter((id) => getObj('player', id)?.get('online'));
    return new Set(s.listeners.map(whisperTarget));
  }

  function sendChanges() {
    timer$2 = null;
    const map = buildMap();
    const changed = new Map([...map].filter(([key, channel]) => sent.get(key) !== channel));
    sent = map;
    if (changed.size) {
      targets().forEach((target) => sendMap(target, 'some', changed));
    }
  }

  /**
   * Tells the extensions about changed channels, shortly.
   *
   * @returns {void}
   */
  function scheduleChannels() {
    if (!timer$2 && getState().listeners.length) {
      timer$2 = setTimeout(sendChanges, DELAY_MS$2);
    }
  }

  /**
   * Sends one listener's extension every sound's channel, and the changes from now on.
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {void}
   */
  function addListener(playerId) {
    const { listeners } = getState();
    if (!getObj('player', playerId)) {
      return;
    }
    if (!listeners.includes(playerId)) {
      listeners.push(playerId);
    }
    // Anything new since the last change goes to the others first.
    if (listeners.length > 1) {
      sendChanges();
    }
    sent = buildMap();
    sendMap(whisperTarget(playerId), 'all', sent);
  }

  /**
   * Sends everyone who was listening the whole list again, after the sandbox restarts.
   *
   * @returns {void}
   */
  function recallListeners() {
    sent = buildMap();
    targets().forEach((target) => sendMap(target, 'all', sent));
  }

  // Shared look and saving for SceneScore's handouts.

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
    pre: `font-family:monospace;font-size:0.88em;color:#ffd58a;background:${COLOR_HEADER_BG};border:1px solid ${COLOR_BORDER};border-left:3px solid ${COLOR_ACCENT};border-radius:3px;padding:6px 8px;margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere;`,
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
  };

  /**
   * Builds a handout's header: the title (escaped) and a line of small print
   * under it (escaped). The Mod's icon, when it has one, is the handout's
   * journal avatar, so the header does not repeat it.
   *
   * @param {string} title Title text.
   * @param {string} subtitle Small print.
   * @returns {string} HTML.
   */
  function handoutHeader(title, subtitle) {
    return `<div style="${STYLE.header}"><h1 style="${STYLE.h1}">${escapeHtml(title)}</h1><p style="${STYLE.subtitle}">${escapeHtml(subtitle)}</p></div>`;
  }

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string} locale Locale code, for the side the headings are on.
   * @returns {string} HTML.
   */
  function table(headings, rows, locale) {
    const th = `${STYLE.th}${getDirectionStyle(locale)}`;
    const head = headings.map((h) => `<th style="${th}">${escapeHtml(h)}</th>`).join('');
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
   * Builds a block of code (escaped).
   *
   * @param {string} code Code text.
   * @param {string} locale Locale code of the text around it.
   * @returns {string} HTML.
   */
  function codeBlock(code, locale) {
    const ltr = isRtl(locale) ? 'direction:ltr;text-align:left;' : '';
    return `<div style="${STYLE.pre}${ltr}">${escapeHtml(code)}</div>`;
  }

  /**
   * Creates or updates a GM-only handout. Others with the same name are left alone:
   * the GM may have brought one from another game.
   *
   * @param {string} name Handout name.
   * @param {string} html Notes HTML.
   * @returns {object|null} The handout.
   */
  function upsertHandout(name, html) {
    const [primary] = findObjs({ _type: 'handout', name });
    const handout =
      primary || createObj('handout', HANDOUT_ICON ? { name, avatar: HANDOUT_ICON } : { name });
    if (!handout) {
      return null;
    }
    if (handout.get('inplayerjournals')) {
      handout.set('inplayerjournals', '');
    }
    if (handout.get('controlledby')) {
      handout.set('controlledby', '');
    }
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', html);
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
      .replaceAll(/\*\*([^*]{1,200})\*\*/g, '<strong>$1</strong>');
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

  // The Help handout (GM only). Keep it in step with README.md.

  // Width of a language code button in the Languages table.
  const LOCALE_BUTTON_PX = 80;

  // Code shown in the For Mod Authors section (not translated).
  const API_EXAMPLE = [
    "if (globalThis.SceneScore) SceneScore.play('Battle');",
    "SceneScore.stop('Battle');",
    'SceneScore.stopAll();',
    'SceneScore.list(); // [{ id, name, kind }]',
    "SceneScore.isReady(); // whether the GM's extension is connected",
  ].join('\n');

  const LINKS = {
    extension: [
      'SceneScore for Roll20',
      'https://midniteshadow.online/projects/roll20-mods/scenescore/',
    ],
    extensionPrivacy: [
      'SceneScore for Roll20 Privacy Statement',
      'https://midniteshadow.online/privacy/scenescore/',
    ],
    terms: ['YouTube Terms of Service', 'https://www.youtube.com/t/terms'],
    privacy: ['Google Privacy Policy', 'https://policies.google.com/privacy'],
  };

  /** Builds a flag, as Roll20 on Windows shows emoji flags as letter pairs. */
  function buildFlag(locale) {
    const codes = Array.from(locale.flag).map((c) => c.codePointAt(0).toString(16));
    const label = escapeHtml(locale.flagLabel);
    return `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codes.join('-')}.svg" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;margin-right:4px;" />`;
  }

  /** Builds the button that switches the Mod to a language. */
  function buildLocaleButton(locale) {
    const code = button(locale.code, `${COMMAND} set language ${locale.code}`, {
      primary: locale.code === getConfig().language,
      prefixHtml: buildFlag(locale),
    });
    return `<div style="width:${LOCALE_BUTTON_PX}px">${buildButtonGrid([code], 1, LOCALE_BUTTON_PX)}</div>`;
  }

  const h = (key, vars) => escapeHtml(tr(`handout.${key}`, vars));
  const p = (key, vars) => `<p style="${STYLE.p}">${h(key, vars)}</p>`;
  const link = ([text, href]) => `<a href="${href}" style="${STYLE.link}">${text}</a>`;
  const code = (text) =>
    `<span style="${STYLE.code}white-space:normal;direction:ltr;unicode-bidi:embed">${escapeHtml(text)}</span>`;
  const section = (key, ...body) =>
    [`<h2 style="${STYLE.h2}">`, h(`${key}.heading`), '</h2>', ...body].join('');
  const points = (key, ordered) => list(trRaw(`handout.${key}`), ordered);
  const columns = (...keys) => keys.map((key) => tr(`handout.columns.${key}`));

  /** Shows a setting's default: On or Off, or the value itself. */
  function showDefault(key) {
    const value = DEFAULT_CONFIG[key];
    if (typeof value === 'boolean') {
      return tr(value ? 'values.on' : 'values.off');
    }
    return String(value);
  }

  /**
   * Builds the Help handout in the GM's language.
   *
   * @returns {string} HTML.
   */
  function buildHelpHtml() {
    const commands = HELP_COMMANDS.map(([text, key]) => [
      code(`${COMMAND} ${text}`.trim()),
      escapeHtml(tr(`help.${key}`)),
    ]);
    const settings = SETTINGS.map(([key]) => [
      code(key),
      escapeHtml(tr(`settings.${key}.label`)),
      escapeHtml(showDefault(key)),
      escapeHtml(tr(`settings.${key}.desc`)),
    ]);
    const triggers = TRIGGERS.map((type) => [
      escapeHtml(tr(`triggerKinds.${type}`)),
      h(`triggers.when.${type}`),
      h(`triggers.${LASTING_TRIGGERS.includes(type) ? 'lasting' : 'moment'}`),
    ]);
    const locales = LOCALE_DEFINITIONS.map((l) => [
      buildLocaleButton(l),
      escapeHtml(l.name),
      escapeHtml(l.nativeName || l.name),
    ]);
    const lang = getConfig().language;
    const { maintainer } = AUTHOR_LINKS;
    const html = [
      `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
      handoutHeader(SCRIPT_NAME, `${SCRIPT_VERSION} • ${tr('handout.subtitle')}`),
      section('overview', p('overview.body'), p('overview.needs')),
      section('start', points('start.steps', true)),
      `<p style="${STYLE.p}">${link(LINKS.extension)}</p>`,
      section('players', p('players.body'), points('players.points')),
      section(
        'playlists',
        p('playlists.body'),
        points('playlists.points'),
        p('playlists.limits', { playlists: MAX_PLAYLISTS, sounds: MAX_SOUNDS }),
        `<p style="${STYLE.p}">${escapeHtml(tr('errors.tooManySoundsInAll', { max: MAX_SOUNDS_IN_ALL }))}</p>`
      ),
      section(
        'triggers',
        p('triggers.body'),
        table(columns('trigger', 'when', 'kind'), triggers, lang),
        p('triggers.kinds'),
        points('triggers.points'),
        p('triggers.options', { triggers: MAX_TRIGGERS, effects: MAX_EFFECTS_PER_SECOND })
      ),
      section('board', p('board.body')),
      section('panel', points('panel.points')),
      section('transfer', points('transfer.steps', true), p('transfer.body')),
      section('trouble', points('trouble.points')),
      section('privacy', p('privacy.body'), p('privacy.youtube')),
      `<p style="${STYLE.p}">${link(LINKS.extensionPrivacy)} • ${link(LINKS.terms)} • ${link(LINKS.privacy)}</p>`,
      section('authors', p('authors.body'), codeBlock(API_EXAMPLE, lang), p('authors.ready')),
      section('commands', p('commands.body'), table(columns('command', 'does'), commands, lang)),
      section(
        'settings',
        table(columns('key', 'setting', 'default', 'does'), settings, lang),
        p('settings.body', {
          language: tr('settings.language.label'),
          ready: tr('settings.showReadyMessage.label'),
        })
      ),
      section(
        'languages',
        p('languages.body'),
        p('languages.panel'),
        table(columns('code', 'language', 'native'), locales, lang)
      ),
      section(
        'credits',
        `<p style="${STYLE.p}">${link([maintainer.name, maintainer.profile])} • ${link(['GitHub', maintainer.github])}</p>`,
        p('credits.unofficial')
      ),
      `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, lang);
  }

  /**
   * Makes the Help handout, or brings it up to date for a new version or language.
   *
   * @param {boolean} [again] Write it even if it is up to date.
   * @returns {object|null} The handout.
   */
  function updateHelp(again = false) {
    const { notices } = getState();
    const [handout] = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME });
    const wanted = `${SCRIPT_VERSION} ${getConfig().language}`;
    if (handout && notices.help === wanted && !again) {
      return handout;
    }
    notices.help = wanted;
    return upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml());
  }

  // Playlists: small named sets of sounds, each with its own volume and Play
  // once or Loop. They are data only; player.js plays them.

  const SYRINSCAPE_ID = /^\d{1,12}$/;
  const YOUTUBE_HOST = /^https:\/\/(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)\//;
  const YOUTUBE_VIDEO = /(?:[?&]v=|youtu\.be\/|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/;
  const YOUTUBE_LIST = /[?&]list=([\w-]{10,60})(?![\w-])/;

  /** A result that says why something could not be done (an errors.* key). */
  const fail$2 = (error, vars = {}) => ({ ok: false, error, vars });

  /**
   * Finds a playlist by its ID or its name.
   *
   * @param {*} wanted ID or name, in any case.
   * @returns {object|undefined} Playlist.
   */
  function findPlaylist(wanted) {
    const text = toText(wanted).toLowerCase();
    const all = getState().playlists;
    return text
      ? all.find((p) => p.id === text) || all.find((p) => p.name.toLowerCase() === text)
      : undefined;
  }

  /**
   * Makes a playlist.
   *
   * @param {string} kind background or effect.
   * @param {*} rawName Name.
   * @returns {{ok: boolean, playlist?: object, error?: string, vars?: object}} Result.
   */
  function createPlaylist(kind, rawName) {
    const name = cleanName(rawName, MAX_NAME);
    if (!KINDS.includes(kind) || !name) {
      return fail$2('newUsage');
    }
    if (findPlaylist(name)) {
      return fail$2('nameUsed', { name });
    }
    if (getState().playlists.length >= MAX_PLAYLISTS) {
      return fail$2('tooManyPlaylists', { max: MAX_PLAYLISTS });
    }
    const playlist = { id: newId('p'), name, kind, pick: 'all', volume: 100, sounds: [] };
    getState().playlists.push(playlist);
    return { ok: true, playlist };
  }

  /**
   * Deletes a playlist and every trigger that plays it.
   *
   * @param {object} playlist Playlist.
   * @returns {void}
   */
  function deletePlaylist(playlist) {
    const s = getState();
    s.playlists = s.playlists.filter((p) => p !== playlist);
    s.triggers = s.triggers.filter((t) => t.playlist !== playlist.id);
  }

  // The parts of a playlist the GM can change: how to check each.
  const PLAYLIST_FIELDS = {
    volume: (raw) => clampNumber(raw, 0, 100),
    kind: (raw) => (KINDS.includes(toText(raw)) ? toText(raw) : null),
    pick: (raw) => (PICKS.includes(toText(raw)) ? toText(raw) : null),
    name: (raw) => cleanName(raw, MAX_NAME) || null,
  };

  /** Counts the sounds in all the playlists. */
  const countSounds = () => getState().playlists.reduce((sum, p) => sum + p.sounds.length, 0);

  /** Whether a playlist that plays everything would play two of a source at once. */
  const hasTwo = (playlist, source) =>
    playlist.sounds.filter((s) => s.source === source).length > 1;

  /**
   * Changes one part of a playlist.
   *
   * @param {object} playlist Playlist.
   * @param {string} field volume, kind, pick or name.
   * @param {*} raw New value.
   * @returns {{ok: boolean, error?: string, vars?: object}} Result.
   */
  function changePlaylist(playlist, field, raw) {
    const value = Object.hasOwn(PLAYLIST_FIELDS, field) ? PLAYLIST_FIELDS[field](raw) : null;
    if (value === null) {
      return fail$2('badValue', { value: toText(raw) });
    }
    if (field === 'name') {
      const other = findPlaylist(value);
      if (other && other !== playlist) {
        return fail$2('nameUsed', { name: value });
      }
    }
    if (field === 'pick' && value === 'all') {
      if (hasTwo(playlist, 'mood')) {
        return fail$2('oneMood');
      }
      if (hasTwo(playlist, 'youtube')) {
        return fail$2('oneYoutube');
      }
    }
    playlist[field] = value;
    return { ok: true };
  }

  /**
   * Finds a Jukebox track by its ID or title.
   *
   * @param {*} wanted ID or title.
   * @returns {object|undefined} Track.
   */
  function findTrack(wanted) {
    const text = toText(wanted);
    const tracks = findObjs({ _type: 'jukeboxtrack' });
    return (
      tracks.find((t) => t.id === text) ||
      tracks.find((t) => toText(t.get('title')).toLowerCase() === text.toLowerCase())
    );
  }

  /**
   * Reads a YouTube link.
   *
   * @param {string} url Link.
   * @returns {{video: string, list: string}|null} IDs, or null when it is not one.
   */
  function readYoutube(url) {
    if (!YOUTUBE_HOST.test(url)) {
      return null;
    }
    const video = YOUTUBE_VIDEO.exec(url)?.[1] || '';
    const list = YOUTUBE_LIST.exec(url)?.[1] || '';
    return video || list ? { video, list } : null;
  }

  /** Reads the ID and name of a Syrinscape mood or element. */
  function readSyrinscape(source, [ref, ...name]) {
    const kind = tr(`sources.${source}`);
    return SYRINSCAPE_ID.test(ref || '')
      ? { ok: true, ref, name: name.join(' ') || `${kind} ${ref}` }
      : fail$2('badSyrinscapeId');
  }

  /** Finds the Jukebox track named. */
  function readJukebox(words) {
    const title = words.join(' ');
    const track = findTrack(title);
    return track
      ? { ok: true, ref: track.id, name: track.get('title') }
      : fail$2('noTrack', { title: cleanName(title, MAX_NAME) });
  }

  /** Reads a YouTube link and an optional name. */
  function readTube([url, ...name]) {
    const found = readYoutube(url || '');
    if (!found) {
      return fail$2('badYoutube');
    }
    const usual = tr(found.video ? 'names.video' : 'names.list');
    return { ok: true, ref: `${found.video}/${found.list}`, name: name.join(' ') || usual };
  }

  /** Reads what follows the source in `add`. */
  function readSound(source, words) {
    if (source === 'jukebox') {
      return readJukebox(words);
    }
    return source === 'youtube' ? readTube(words) : readSyrinscape(source, words);
  }

  /**
   * Adds a sound to a playlist. A playlist that plays everything holds one
   * Syrinscape mood, because a mood takes over from the one before, and one
   * YouTube item, because YouTube allows one to start by itself.
   *
   * @param {object} playlist Playlist.
   * @param {string} source mood, element, jukebox or youtube.
   * @param {string[]} words What follows it: an ID, a title or a link, then a name.
   * @returns {{ok: boolean, sound?: object, error?: string, vars?: object}} Result.
   */
  function addSound(playlist, source, words) {
    if (!SOURCES.includes(source)) {
      return fail$2('addUsage');
    }
    if (playlist.sounds.length >= MAX_SOUNDS) {
      return fail$2('tooManySounds', { max: MAX_SOUNDS });
    }
    if (countSounds() >= MAX_SOUNDS_IN_ALL) {
      return fail$2('tooManySoundsInAll', { max: MAX_SOUNDS_IN_ALL });
    }
    const read = readSound(source, words);
    if (!read.ok) {
      return read;
    }
    const same = playlist.sounds.filter((s) => s.source === source);
    if (same.some((s) => s.ref === read.ref)) {
      return fail$2('soundUsed');
    }
    if (playlist.pick === 'all' && same.length && source === 'mood') {
      return fail$2('oneMood');
    }
    if (playlist.pick === 'all' && same.length && source === 'youtube') {
      return fail$2('oneYoutube');
    }
    const sound = {
      id: newId('s'),
      source,
      ref: read.ref,
      name: cleanName(read.name, MAX_NAME) || source,
      volume: 100,
      loop: playlist.kind === 'background',
      delay: 0,
    };
    playlist.sounds.push(sound);
    return { ok: true, sound };
  }

  // The parts of a sound the GM can change: how to check each.
  const SOUND_FIELDS = {
    volume: (raw) => clampNumber(raw, 0, 100),
    loop: (raw) => parseBoolean(raw),
    delay: (raw) => clampNumber(raw, 0, MAX_DELAY),
    channel: (raw) => (CHANNELS.includes(toText(raw)) ? toText(raw) : null),
    name: (raw) => cleanName(raw, MAX_NAME) || null,
  };

  /**
   * Changes one part of a sound.
   *
   * @param {object} sound Sound.
   * @param {string} field volume, loop, delay (seconds), channel or name.
   * @param {*} raw New value.
   * @returns {{ok: boolean, error?: string, vars?: object}} Result.
   */
  function changeSound(sound, field, raw) {
    const value = Object.hasOwn(SOUND_FIELDS, field) ? SOUND_FIELDS[field](raw) : null;
    if (value === null) {
      return fail$2('badValue', { value: toText(raw) });
    }
    sound[field] = value;
    return { ok: true };
  }

  // Triggers: what in the game plays which playlist. This file holds the data,
  // how each is described, and which tokens it is about; conductor.js runs them.

  const PARAM_NAMES = ['who', 'name', 'page', 'amount', 'text', 'door', 'moves'];
  const PARAMS = new RegExp(String.raw`(?:^|\s)(${PARAM_NAMES.join('|')})=`, 'g');
  const ABOUT_TOKENS = new Set(['turn', 'death', 'revive', 'damage', 'area', 'leave']);
  const ABOUT_ROLLS = new Set(['crit', 'fumble']);
  const NEEDS_PAGE = new Set(['page', 'split']);
  const NEEDS_AREA = new Set(['area', 'leave']);
  const DOOR_MOVES = new Set(['opens', 'closes', 'either']);
  const DEFAULT_DAMAGE = 10;

  const fail$1 = (error, vars = {}) => ({ ok: false, error, vars });

  /**
   * Reads "who=players amount=10" into its parts. A value runs up to the next
   * name, so it may hold spaces.
   *
   * @param {string} text Words after the playlist.
   * @returns {object} Values by name.
   */
  function readParams(text) {
    const found = [...text.matchAll(PARAMS)];
    return Object.fromEntries(
      found.map((m, i) => [m[1], text.slice(m.index + m[0].length, found[i + 1]?.index).trim()])
    );
  }

  /** Works out whom a trigger is about: anyone, players, others, a name or the selected token. */
  function readWho(type, params, selected) {
    if (params.name) {
      const name = cleanName(params.name, MAX_NAME);
      return name ? { ok: true, name } : fail$1('badValue', { value: '' });
    }
    if (params.who === 'selected') {
      if (!selected || !ABOUT_TOKENS.has(type) || NEEDS_AREA.has(type)) {
        return fail$1('selectToken');
      }
      const character = selected.get('represents');
      return { ok: true, name: '', ...(character ? { character } : { token: selected.id }) };
    }
    const usual = NEEDS_AREA.has(type) ? 'players' : 'any';
    const who = params.who || usual;
    return WHO.includes(who) ? { ok: true, who } : fail$1('badValue', { value: who });
  }

  /** Works out the page a trigger is limited to, if any. */
  function readPage(type, params, here) {
    const page = params.page === 'here' ? here : '';
    return NEEDS_PAGE.has(type) && !page ? fail$1('needsPage') : { ok: true, page };
  }

  /** Reads the parts that only one kind of trigger has. */
  const EXTRAS = {
    damage(params) {
      const amount = clampNumber(params.amount ?? DEFAULT_DAMAGE, 1, 9999);
      return amount === null ? fail$1('badValue', { value: params.amount }) : { amount };
    },
    text(params) {
      const text = cleanName(params.text, MAX_NAME);
      return text ? { text } : fail$1('needsText');
    },
    door(params, context) {
      const moves = params.moves || 'opens';
      if (!DOOR_MOVES.has(moves)) {
        return fail$1('badValue', { value: moves });
      }
      if (params.door === 'last' && !context.lastDoor) {
        return fail$1('noDoor');
      }
      return { moves, door: params.door === 'last' ? context.lastDoor : '' };
    },
    area: (_params, context) =>
      context.selected ? { area: context.selected.id } : fail$1('selectArea'),
  };
  EXTRAS.leave = EXTRAS.area;

  /**
   * Adds a trigger.
   *
   * @param {string} type Kind of trigger.
   * @param {object} playlist Playlist it plays.
   * @param {object} params From readParams().
   * @param {{selected?: object, here?: string, lastDoor?: string}} context The
   *   selected token, the page the GM is looking at, and the last door moved.
   * @returns {{ok: boolean, trigger?: object, error?: string, vars?: object}} Result.
   */
  function addTrigger(type, playlist, params, context) {
    if (!TRIGGERS.includes(type)) {
      return fail$1('unknownTrigger');
    }
    if (getState().triggers.length >= MAX_TRIGGERS) {
      return fail$1('tooManyTriggers', { max: MAX_TRIGGERS });
    }
    const about = ABOUT_TOKENS.has(type) || ABOUT_ROLLS.has(type);
    const who = about ? readWho(type, params, context.selected) : { ok: true };
    const page = readPage(type, params, context.here);
    const extra = EXTRAS[type]?.(params, context) || {};
    const problem = [who, page, extra].find((part) => part.ok === false);
    if (problem) {
      return problem;
    }
    const trigger = {
      id: newId('t'),
      on: true,
      type,
      playlist: playlist.id,
      chance: 100,
      cooldown: null,
      ...who,
      ...page,
      ...extra,
    };
    delete trigger.ok;
    getState().triggers.push(trigger);
    return { ok: true, trigger };
  }

  /**
   * Finds a trigger.
   *
   * @param {*} id Trigger ID.
   * @returns {object|undefined} Trigger.
   */
  function findTrigger(id) {
    return getState().triggers.find((t) => t.id === toText(id).toLowerCase());
  }

  /**
   * Deletes a trigger.
   *
   * @param {object} trigger Trigger.
   * @returns {void}
   */
  function deleteTrigger(trigger) {
    const s = getState();
    s.triggers = s.triggers.filter((t) => t !== trigger);
  }

  // The parts of a trigger the GM can change afterwards: how to check each.
  const FIELDS = {
    on: (raw) => parseBoolean(raw),
    chance: (raw) => clampNumber(raw, 1, 100),
    cooldown: (raw) => clampNumber(raw, 0, 600),
    playlist: (raw) => findPlaylist(raw)?.id ?? null,
    page: (raw, { here }) => ({ here, any: '' })[raw] ?? null,
  };

  /**
   * Changes one part of a trigger.
   *
   * @param {object} trigger Trigger.
   * @param {string} field on, chance, cooldown, playlist or page.
   * @param {*} raw New value.
   * @param {{here?: string}} context The page the GM is looking at.
   * @returns {{ok: boolean, error?: string, vars?: object}} Result.
   */
  function changeTrigger(trigger, field, raw, context) {
    const value = Object.hasOwn(FIELDS, field) ? FIELDS[field](toText(raw), context) : null;
    if (value === null || value === undefined) {
      return fail$1('badValue', { value: toText(raw) });
    }
    if (field === 'page' && !value && NEEDS_PAGE.has(trigger.type)) {
      return fail$1('needsPage');
    }
    trigger[field] = value;
    return { ok: true };
  }

  const pageName = (id) => getObj('page', id)?.get('name') || tr('triggers.deletedPage');

  /** Names whom a trigger is about. */
  function describeWho(trigger) {
    if (trigger.name) {
      return trigger.name;
    }
    if (trigger.character) {
      return getObj('character', trigger.character)?.get('name') || tr('triggers.deletedToken');
    }
    if (trigger.token) {
      return getObj('graphic', trigger.token)?.get('name') || tr('triggers.oneToken');
    }
    const rolls = ABOUT_ROLLS.has(trigger.type) ? 'Rolls' : '';
    return tr(`who.${trigger.who}${rolls}`);
  }

  /** Says what each kind is about, after its name. */
  const DETAILS = {
    damage: (t) => tr('triggers.damageDetail', { amount: t.amount, who: describeWho(t) }),
    text: (t) => tr('triggers.textDetail', { text: t.text }),
    door: (t) => tr(`triggers.${t.moves}${t.door ? 'One' : 'Any'}`),
  };

  /**
   * Describes a trigger in one line.
   *
   * @param {object} trigger Trigger.
   * @returns {string} Text (not escaped).
   */
  function describeTrigger(trigger) {
    const parts = [];
    if (DETAILS[trigger.type]) {
      parts.push(DETAILS[trigger.type](trigger));
    } else if (ABOUT_TOKENS.has(trigger.type) || ABOUT_ROLLS.has(trigger.type)) {
      parts.push(describeWho(trigger));
    }
    if (trigger.page) {
      const name = pageName(trigger.page);
      parts.push(NEEDS_PAGE.has(trigger.type) ? name : tr('triggers.onPage', { page: name }));
    }
    const kind = tr(`triggerKinds.${trigger.type}`);
    return parts.length ? `${kind}: ${parts.join(', ')}` : kind;
  }

  /** Whether a player, and not only the GM, controls something. */
  function hasPlayer(controlledby) {
    return toText(controlledby)
      .split(',')
      .some((id) => id === 'all' || (id && !playerIsGM(id)));
  }

  /**
   * Whether a token belongs to a player: its character's controllers count
   * when it has a character, and its own when it does not.
   *
   * @param {object} token Token.
   * @returns {boolean} True for players' tokens.
   */
  function isPlayerToken(token) {
    const character = getObj('character', token.get('represents') || '');
    return hasPlayer((character || token).get('controlledby'));
  }

  /** Whether a name is the wanted one, or a numbered copy of it ("Goblin 3"). */
  function matchesName(name, wanted) {
    const have = toText(name).toLowerCase();
    const want = wanted.toLowerCase();
    return have === want || have.startsWith(`${want} `);
  }

  /**
   * Whether a trigger is about a token. Hidden tokens never count, unless the
   * GM allows it, so a sound does not give an ambush away.
   *
   * @param {object} trigger Trigger.
   * @param {object} token Token.
   * @param {string} [layer] The layer to judge it by, if not the one it is on now.
   * @returns {boolean} True when it is.
   */
  function matchesToken(trigger, token, layer = token.get('layer')) {
    if (layer !== 'objects' && !getConfig().hiddenTokens) {
      return false;
    }
    if (trigger.name) {
      return matchesName(token.get('name'), trigger.name);
    }
    if (trigger.character) {
      return token.get('represents') === trigger.character;
    }
    if (trigger.token) {
      return token.id === trigger.token;
    }
    return trigger.who === 'any' || isPlayerToken(token) === (trigger.who === 'players');
  }

  // Keeps the extension's panel up to date with the playlists, the triggers and
  // what is playing.

  // Changes that come together are sent together.
  const DELAY_MS$1 = 300;
  let timer$1 = null;
  let sentSetup = '';

  /** Gathers the playlists, triggers and Jukebox tracks. */
  function buildSetup() {
    const s = getState();
    return {
      version: SCRIPT_VERSION,
      session: s.session,
      playlists: s.playlists,
      triggers: s.triggers.map((t) => ({
        id: t.id,
        on: t.on,
        type: t.type,
        playlist: t.playlist,
        text: describeTrigger(t),
      })),
      tracks: findObjs({ _type: 'jukeboxtrack' })
        .slice(0, MAX_TRACKS_SENT)
        .map((t) => [t.id, cleanName(t.get('title'), 80)]),
    };
  }

  /** Gathers what is playing. */
  function buildNow() {
    const { paused, playing, volume, jukeboxVolume, youtubeVolume } = getState();
    const { manual, scene, over, tube } = playing;
    return { paused, manual, scene, over, tube, volume, jukeboxVolume, youtubeVolume };
  }

  function send() {
    timer$1 = null;
    if (!isConnected()) {
      return;
    }
    const setup = buildSetup();
    const text = JSON.stringify(setup);
    if (text !== sentSetup) {
      sentSetup = text;
      sendPanelData('setup', setup);
    }
    sendPanelData('now', buildNow());
  }

  /**
   * Sends the panel what is playing, shortly, and the rest if it has changed.
   *
   * @param {boolean} [everything] Send the rest too: the panel has just opened.
   * @returns {void}
   */
  function schedulePanel(everything = false) {
    sentSetup = everything ? '' : sentSetup;
    scheduleChannels();
    if (!timer$1 && isConnected()) {
      timer$1 = setTimeout(send, DELAY_MS$1);
    }
  }

  // Starts and stops sounds, and keeps the list of what is playing. It knows
  // nothing about triggers: conductor.js decides which playlist plays.
  //
  // The Mod plays Jukebox tracks itself. Syrinscape and YouTube are played by
  // the extension, so Syrinscape sounds that should be playing while no
  // extension is connected wait until it is (sent: false). A sound with a delay
  // is in the list from the start, with the time it is due.

  const TUBE_VOLUME_DELAY_MS = 1200;

  /** What is playing, kept in the game so that a restarted sandbox knows it. */
  const playing$1 = () => getState().playing;
  const isSyrinscape = (entry) => entry.source === 'mood' || entry.source === 'element';
  const sameSound = (a) => (b) => a.source === b.source && a.ref === b.ref;

  /**
   * How loud the Jukebox or YouTube plays a sound: its own volume, turned down by
   * the volume for everyone. Syrinscape does this itself.
   */
  const levelOf = ({ source, volume }) =>
    Math.round((volume * getState()[OVERALL[source].key]) / 100);

  // Syrinscape orders collected while something changes, sent as one cue.
  let batch = [];
  let tubeTimer = null;
  const lastPicks = new Map();

  const ORDER = { stop: 0, play: 1, volume: 2, loop: 3 };

  /** Sends what was collected: stops, then the mood, then the other sounds. */
  function flush() {
    if (batch.length) {
      const rank = (i) => ORDER[i.action] * 2 + Number(i.type !== 'mood');
      sendCue([...batch].sort((a, b) => rank(a) - rank(b)));
      batch = [];
    }
  }

  const order = (action, entry) =>
    batch.push({
      action,
      type: entry.source,
      ref: entry.ref,
      volume: entry.volume,
      loop: entry.loop,
    });

  // ------------------------------------------------------------------ YouTube

  /** Builds the link that players without the extension see. */
  function tubeLink(entry) {
    const [video, list] = entry.ref.split('/');
    const query = [video && `v=${video}`, list && `list=${list}`].filter(Boolean).join('&amp;');
    const url = `https://www.youtube.com/${video ? 'watch' : 'playlist'}?${query}`;
    return lineLink(url, entry.name);
  }

  function startTube(entry) {
    const [video, list] = entry.ref.split('/');
    const { loop, ref } = entry;
    playing$1().tube = { ref, video, list, volume: levelOf(entry), loop, at: Date.now() };
    sendTube(
      'play',
      playing$1().tube,
      escapeHtml(tr('tube.playing')).replace('{video}', tubeLink(entry))
    );
  }

  /** Stops the video, if it is this one. */
  function stopTube(ref) {
    if (playing$1().tube?.ref === ref) {
      playing$1().tube = null;
      sendTube('stop', null, escapeHtml(tr('tube.stopped')));
    }
  }

  /** Goes back to the background music's video after an effect's video ends. */
  function resumeTube() {
    const entry = playing$1().scene.sounds.find((s) => s.source === 'youtube' && !s.due);
    if (entry && !playing$1().tube) {
      startTube(entry);
    }
  }

  /** Tells everyone a new volume once the GM has finished moving the slider. */
  function changeTube(entry) {
    const { tube } = playing$1();
    if (tube?.ref !== entry.ref) {
      return;
    }
    tube.volume = levelOf(entry);
    tube.loop = entry.loop;
    clearTimeout(tubeTimer);
    tubeTimer = setTimeout(() => {
      if (playing$1().tube) {
        const html = rich('tube.volume', { volume: playing$1().tube.volume });
        sendTube('volume', playing$1().tube, html);
      }
    }, TUBE_VOLUME_DELAY_MS);
  }

  // ------------------------------------------------------------------ one sound

  function startSound(entry) {
    if (entry.source === 'jukebox') {
      const track = getObj('jukeboxtrack', entry.ref);
      // A finished track can still say it is playing, and then would not start.
      track?.set({ playing: false, softstop: false });
      track?.set({ playing: true, softstop: false, volume: levelOf(entry), loop: entry.loop });
    } else if (entry.source === 'youtube') {
      startTube(entry);
    } else {
      entry.sent = isConnected();
      if (entry.sent) {
        order('play', entry);
      }
    }
  }

  /** Starts the sounds whose delay is over. */
  function startDue() {
    const p = playing$1();
    const isDue = (e) => e.due && e.due <= Date.now();
    // Effects are not played late, so without the extension they are dropped.
    p.over = p.over.filter((e) => !isDue(e) || isConnected() || !isSyrinscape(e));
    for (const entry of [...p.scene.sounds, ...p.over].filter(isDue)) {
      delete entry.due;
      startSound(entry);
    }
    flush();
    schedulePanel();
  }

  const waitFor = (entry) => setTimeout(startDue, Math.max(0, entry.due - Date.now()));

  /** Starts a sound of a playlist now, or once its delay is over. */
  function beginSound(entry) {
    const { delay } = entry;
    delete entry.delay;
    if (delay) {
      entry.due = Date.now() + delay * 1000;
      entry.sent = false;
      waitFor(entry);
    } else {
      startSound(entry);
    }
  }

  function stopSound(entry) {
    if (entry.due) {
      return;
    }
    if (entry.source === 'jukebox') {
      getObj('jukeboxtrack', entry.ref)?.set({ playing: false, softstop: false });
    } else if (entry.source === 'youtube') {
      stopTube(entry.ref);
    } else if (entry.sent && isConnected()) {
      order('stop', entry);
    } else if (entry.sent) {
      playing$1().owed.push({ source: entry.source, ref: entry.ref });
    }
  }

  /** Gives a playing sound a new volume or loop, without restarting it. */
  function adjustSound(entry, { volume, loop }) {
    const louder = entry.volume !== volume;
    const looped = entry.loop !== loop;
    Object.assign(entry, { volume, loop });
    if (entry.due || (!louder && !looped)) {
      return;
    }
    if (entry.source === 'jukebox') {
      getObj('jukeboxtrack', entry.ref)?.set({ volume: levelOf(entry), loop });
    } else if (entry.source === 'youtube') {
      changeTube(entry);
    } else if (entry.sent && isConnected()) {
      order(louder ? 'volume' : 'loop', entry);
    }
  }

  // ------------------------------------------------------------------ playlists

  const makeEntry = (playlist, sound) => ({
    playlist: playlist.id,
    sound: sound.id,
    source: sound.source,
    ref: sound.ref,
    name: sound.name,
    volume: Math.round((playlist.volume * sound.volume) / 100),
    loop: sound.loop,
    delay: sound.delay || 0,
  });

  /** Lists the sounds to play: all of them, or one that differs from last time. */
  function chooseSounds(playlist) {
    let { sounds } = playlist;
    if (playlist.pick === 'one' && sounds.length > 1) {
      const others = sounds.filter((s) => s.id !== lastPicks.get(playlist.id));
      sounds = [others[randomInteger(others.length) - 1]];
      lastPicks.set(playlist.id, sounds[0].id);
    }
    return sounds.map((s) => makeEntry(playlist, s));
  }

  /**
   * Changes the background music. Sounds in both the old and the new playlist
   * carry on without restarting.
   *
   * @param {string} id Playlist ID, or an empty string for silence.
   * @param {boolean} [again] Start sounds that have ended, even if this playlist is already playing.
   * @returns {void}
   */
  function setScene(id, again = false) {
    const { scene } = playing$1();
    if (scene.playlist === id && !again) {
      return;
    }
    const playlist = findPlaylist(id);
    const old = scene.sounds;
    const wanted = playlist ? chooseSounds(playlist) : [];
    const newMood = isConnected() && wanted.some((s) => s.source === 'mood' && !s.delay);
    scene.playlist = playlist ? playlist.id : '';
    scene.sounds = wanted;
    for (const entry of old) {
      // A new Syrinscape mood takes over from the old one by itself.
      const replaced = newMood && entry.source === 'mood';
      if (entry.due || (!replaced && !wanted.some(sameSound(entry)))) {
        stopSound(entry);
      }
    }
    wanted.forEach((entry, i) => {
      const before = old.find((e) => sameSound(entry)(e) && !e.due);
      if (before) {
        delete entry.delay;
        scene.sounds[i] = { ...entry, sent: before.sent, volume: before.volume, loop: before.loop };
        adjustSound(scene.sounds[i], entry);
      } else {
        beginSound(entry);
      }
    });
    resumeTube();
    flush();
  }

  /** Adds an effect to the list, in place of the same sound started earlier. */
  function addOver(entry) {
    const p = playing$1();
    p.over = [...p.over.filter((e) => !sameSound(entry)(e)), entry].slice(-30);
  }

  /**
   * Plays a playlist, or one of its sounds, over the top of everything. While
   * no extension is connected its Syrinscape sounds are dropped, not played late.
   *
   * @param {object} playlist Playlist.
   * @param {object} [sound] One sound; all of them when left out.
   * @returns {void}
   */
  function playOver(playlist, sound) {
    // One sound on its own plays at once: the GM pressed its button.
    const entries = sound ? [{ ...makeEntry(playlist, sound), delay: 0 }] : chooseSounds(playlist);
    for (const entry of entries) {
      const inScene = playing$1().scene.sounds.some(sameSound(entry));
      if (!inScene && (isConnected() || !isSyrinscape(entry))) {
        beginSound(entry);
        addOver(entry);
      }
    }
    flush();
  }

  /**
   * Starts one sound of a playlist: as part of the background music when that
   * playlist is playing, otherwise over the top.
   *
   * @param {object} playlist Playlist.
   * @param {object} sound Sound.
   * @returns {void}
   */
  function playSound(playlist, sound) {
    const { scene } = playing$1();
    if (scene.playlist !== playlist.id) {
      playOver(playlist, sound);
      return;
    }
    const entry = { ...makeEntry(playlist, sound), delay: 0 };
    scene.sounds = [...scene.sounds.filter((s) => !sameSound(entry)(s)), entry];
    beginSound(entry);
    flush();
  }

  /**
   * Stops the sounds that match, wherever they are playing.
   *
   * @param {Function} match Tells whether to stop an entry.
   * @param {boolean} [effectsOnly] Leave the background music alone.
   * @returns {void}
   */
  function stopWhere(match, effectsOnly = false) {
    const p = playing$1();
    const stopping = p.over.filter(match);
    p.over = p.over.filter((e) => !match(e));
    if (!effectsOnly) {
      stopping.push(...p.scene.sounds.filter(match));
      p.scene.sounds = p.scene.sounds.filter((e) => !match(e));
    }
    stopping.forEach(stopSound);
    resumeTube();
    flush();
  }

  /**
   * Stops everything this Mod started, and everything Syrinscape is playing.
   *
   * @returns {void}
   */
  function stopEverything() {
    const p = playing$1();
    const jukeboxAndTube = [...p.scene.sounds, ...p.over].filter((e) => !isSyrinscape(e));
    p.scene = { playlist: '', sounds: [] };
    p.over = [];
    p.owed = [];
    jukeboxAndTube.forEach(stopSound);
    batch = [];
    if (isConnected()) {
      sendCue([{ action: 'stopall' }]);
    }
  }

  /**
   * Applies a playlist's changed volumes and loops to its sounds that are playing.
   *
   * @param {object} playlist Playlist.
   * @returns {void}
   */
  function applyLevels(playlist) {
    const p = playing$1();
    for (const entry of [...p.scene.sounds, ...p.over]) {
      const sound = playlist.sounds.find((s) => s.id === entry.sound);
      if (entry.playlist === playlist.id && sound) {
        adjustSound(entry, makeEntry(playlist, sound));
      }
    }
    flush();
  }

  /**
   * Sets how loud the Jukebox or YouTube is for everyone, at once for what is playing.
   *
   * @param {string} source jukebox or youtube.
   * @param {number} volume 0 to 100.
   * @returns {void}
   */
  function setOverall(source, volume) {
    getState()[OVERALL[source].key] = volume;
    const { scene, over } = playing$1();
    const live = [...scene.sounds, ...over].filter((e) => e.source === source && !e.due);
    for (const entry of live) {
      if (source === 'jukebox') {
        getObj('jukeboxtrack', entry.ref)?.set({ volume: levelOf(entry) });
      } else {
        changeTube(entry);
      }
    }
  }

  /**
   * Forgets a sound that has ended, or that failed to start.
   *
   * @param {string} source mood, element or youtube.
   * @param {string} ref Its ID.
   * @returns {boolean} Whether it was in the list.
   */
  function forget(source, ref) {
    const p = playing$1();
    const match = sameSound({ source, ref });
    const known = p.over.some(match) || p.scene.sounds.some(match);
    p.over = p.over.filter((e) => !match(e));
    p.scene.sounds = p.scene.sounds.filter((e) => !match(e));
    if (source === 'youtube' && p.tube?.ref === ref) {
      p.tube = null;
      resumeTube();
    }
    return known;
  }

  // ------------------------------------------------------------------ restarts

  /**
   * Tidies the saved list after the sandbox restarts. The Mod cannot tell
   * whether Syrinscape is still playing what it left, so that is stopped and
   * started afresh once the extension connects. Sounds that play once are not
   * played again.
   *
   * @returns {void}
   */
  function recallPlaying() {
    const p = playing$1();
    for (const entry of [...p.scene.sounds, ...p.over]) {
      if (isSyrinscape(entry) && entry.sent) {
        p.owed.push({ source: entry.source, ref: entry.ref });
      }
      entry.sent = false;
    }
    p.over = [];
    p.scene.sounds = p.scene.sounds.filter((e) => e.loop || e.due || e.source === 'mood');
    p.scene.sounds.filter((e) => e.due).forEach(waitFor);
    for (const entry of p.scene.sounds.filter((e) => e.source === 'jukebox' && !e.due)) {
      const track = getObj('jukeboxtrack', entry.ref);
      if (track && (!track.get('playing') || track.get('softstop'))) {
        startSound(entry);
      }
    }
    if (p.tube && Date.now() - p.tube.at > STALE_VIDEO_MS) {
      p.tube = null;
    }
    resumeTube();
  }

  /**
   * Catches up when the extension connects: stops what was left playing, then
   * starts the background sounds that were waiting.
   *
   * @returns {void}
   */
  function catchUp() {
    const p = playing$1();
    p.owed
      .filter((e, i, all) => all.findIndex(sameSound(e)) === i)
      .forEach((entry) => order('stop', entry));
    p.owed = [];
    p.scene.sounds.filter((e) => isSyrinscape(e) && !e.sent && !e.due).forEach(startSound);
    flush();
  }

  // Decides which playlist plays. Background music follows the game: the GM's
  // own choice first, then the creature whose turn it is, combat, areas, a split
  // party's page, and the page the players are on. Effects play over the top.

  // The playlist the triggers call for, below the GM's own choice.
  let auto = '';
  // Lasting triggers that held when last looked at, so each starts once.
  let holding = new Set();
  const lastFired = new Map();
  let effectTimes = [];

  // ------------------------------------------------------------------ the game now

  /** Reads the turn at the top of the tracker. */
  function topTurn() {
    return readTurns()[0];
  }

  /**
   * Reads the turn order.
   *
   * @returns {object[]} Turns, empty when there are none or they cannot be read.
   */
  function readTurns() {
    try {
      const turns = JSON.parse(Campaign().get('turnorder') || '[]');
      return Array.isArray(turns) ? turns : [];
    } catch {
      return [];
    }
  }

  const inCombat = () => Boolean(Campaign().get('initiativepage'));

  /** Lists the pages that players moved apart from the others are on. */
  function splitPages() {
    const pages = Campaign().get('playerspecificpages');
    return isRecord(pages) ? Object.values(pages) : [];
  }

  /** Whether the players, or a player moved apart from the others, are on an area's page. */
  function hasPlayersOnAreaPage(trigger) {
    const page = getObj('graphic', trigger.area)?.get('pageid');
    return Boolean(page) && [Campaign().get('playerpageid'), ...splitPages()].includes(page);
  }

  /** Whether a token's centre is inside an area token. */
  function isInside(token, area) {
    return (
      Math.abs(token.get('left') - area.get('left')) <= area.get('width') / 2 &&
      Math.abs(token.get('top') - area.get('top')) <= area.get('height') / 2
    );
  }

  /**
   * Lists the tokens a trigger is about that are inside its area. The area is
   * read from its token each time, so it can be moved or resized.
   *
   * @param {object} trigger An area or leave trigger.
   * @returns {object[]} Tokens.
   */
  function tokensInArea(trigger) {
    const area = getObj('graphic', trigger.area);
    if (!area) {
      return [];
    }
    return findObjs({ _type: 'graphic', _pageid: area.get('pageid') }).filter(
      (token) => token.id !== area.id && matchesToken(trigger, token) && isInside(token, area)
    );
  }

  /** Whether it is the turn of whoever a trigger is about. */
  function isTurn(trigger) {
    const turn = topTurn();
    if (!turn || !inCombat()) {
      return false;
    }
    const token = getObj('graphic', turn.id);
    return token
      ? matchesToken(trigger, token)
      : Boolean(trigger.name) && matchesName(turn.custom, trigger.name);
  }

  const HOLDS = {
    page: (t) => t.page === Campaign().get('playerpageid'),
    split: (t) => splitPages().includes(t.page),
    combat: (t) => inCombat() && isOnPage(t, Campaign().get('playerpageid')),
    turn: (t) => isTurn(t) && isOnPage(t, Campaign().get('playerpageid')),
    area: (t) => hasPlayersOnAreaPage(t) && tokensInArea(t).length > 0,
  };

  const isOnPage = (trigger, page) => !trigger.page || trigger.page === page;

  // ------------------------------------------------------------------ playing

  const playing = () => getState().playing;

  function applyScene(again = false) {
    setScene(playing().manual || auto, again);
    schedulePanel();
  }

  /** Plays an effect, unless too many have just started. */
  function playEffect(playlist) {
    const now = Date.now();
    effectTimes = effectTimes.filter((at) => now - at < 1000);
    if (effectTimes.length < MAX_EFFECTS_PER_SECOND) {
      effectTimes.push(now);
      playOver(playlist);
      schedulePanel();
    }
  }

  /**
   * Looks at the game and plays what its lasting triggers call for.
   *
   * @param {boolean} [silent] Start no effects: the triggers may have held for some time.
   * @returns {void}
   */
  function refresh(silent = false) {
    const s = getState();
    if (s.paused) {
      return;
    }
    const lasting = s.triggers.filter((t) => t.on && LASTING_TRIGGERS.includes(t.type));
    const active = lasting.filter((t) => HOLDS[t.type](t));
    const now = new Set(active.map((t) => t.id));
    s.playing.muted = s.playing.muted.filter((id) => now.has(id));
    const slots = {};
    for (const trigger of active) {
      const playlist = findPlaylist(trigger.playlist);
      if (playlist?.kind === 'background' && !s.playing.muted.includes(trigger.id)) {
        slots[trigger.type] = playlist.id;
      } else if (playlist?.kind === 'effect' && !silent && !holding.has(trigger.id)) {
        playEffect(playlist);
      }
    }
    for (const trigger of s.triggers.filter((t) => holding.has(t.id) && !now.has(t.id))) {
      // An effect that loops ends with its trigger.
      stopWhere((e) => e.loop && e.playlist === trigger.playlist, true);
    }
    holding = now;
    auto = SLOTS.map((slot) => slots[slot]).find(Boolean) || '';
    applyScene();
  }

  /**
   * Plays a playlist: background music becomes the GM's own choice, and an
   * effect plays over the top.
   *
   * @param {object} playlist Playlist.
   * @returns {void}
   */
  function play(playlist) {
    if (playlist.kind === 'effect') {
      playEffect(playlist);
      return;
    }
    playing().manual = playlist.id;
    applyScene(true);
  }

  /** Keeps the lasting triggers that hold now quiet, until they next start. */
  function mute(match) {
    const holdingNow = getState().triggers.filter((t) => holding.has(t.id) && match(t));
    playing().muted = [...new Set([...playing().muted, ...holdingNow.map((t) => t.id)])];
  }

  /**
   * Stops a playlist. If a trigger started it, that trigger stays quiet until
   * it next starts.
   *
   * @param {object} playlist Playlist.
   * @returns {void}
   */
  function stop(playlist) {
    const p = playing();
    if (p.manual === playlist.id) {
      p.manual = '';
    }
    mute((t) => t.playlist === playlist.id);
    auto = auto === playlist.id ? '' : auto;
    stopWhere((e) => e.playlist === playlist.id, true);
    refresh(true);
    applyScene();
  }

  /**
   * Gives the music back to the triggers.
   *
   * @returns {void}
   */
  function playAutomatically() {
    playing().manual = '';
    playing().muted = [];
    refresh(true);
    applyScene();
  }

  /**
   * Stops everything. Triggers that hold now stay quiet until they next start.
   *
   * @returns {void}
   */
  function stopAll() {
    playing().manual = '';
    mute(() => true);
    auto = '';
    stopEverything();
    schedulePanel();
  }

  /**
   * Pauses or resumes the triggers. What is playing carries on.
   *
   * @param {boolean} paused Paused.
   * @returns {void}
   */
  function setPaused(paused) {
    getState().paused = paused;
    refresh(true);
    schedulePanel();
  }

  /**
   * Runs the triggers of one kind that match something that has just happened.
   *
   * @param {string} type Kind of trigger.
   * @param {string} page The page it happened on.
   * @param {Function} [matches] Tells whether a trigger is about it.
   * @returns {void}
   */
  function fire(type, page, matches = () => true) {
    const s = getState();
    if (s.paused) {
      return;
    }
    const now = Date.now();
    for (const trigger of s.triggers.filter((t) => t.on && t.type === type)) {
      const playlist = findPlaylist(trigger.playlist);
      const wait = (trigger.cooldown ?? getConfig().cooldown) * 1000;
      const rested = now - (lastFired.get(trigger.id) ?? -Infinity) >= wait;
      const due = playlist && rested && isOnPage(trigger, page) && matches(trigger);
      if (due && (trigger.chance >= 100 || randomInteger(100) <= trigger.chance)) {
        lastFired.set(trigger.id, now);
        play(playlist);
      }
    }
  }

  /**
   * Starts after the sandbox does: works out what should be playing, without
   * starting effects for things that happened earlier.
   *
   * @returns {void}
   */
  function startConductor() {
    recallPlaying();
    if (getState().paused) {
      auto = playing().manual ? '' : playing().scene.playlist;
    }
    refresh(true);
  }

  /**
   * Catches up when the extension connects.
   *
   * @returns {void}
   */
  function extensionConnected() {
    catchUp();
    schedulePanel(true);
  }

  // Turns Roll20's events into triggers.

  // Roll20 raises no event when another Mod moves the players, opens the
  // tracker or advances the turn, so the campaign is also looked at this often.
  const POLL_MS = 1000;
  // The same change can be reported by Roll20 and by another Mod.
  const REPEAT_MS = 2000;
  const OBSERVER_DELAY_MS = 1000;

  const playersPage = () => Campaign().get('playerpageid');

  // ------------------------------------------------------------------ pages and turns

  let lastLook = '';
  const round = { first: '', order: [], counter: null };

  const turnKey = (turn) => (turn.id === '-1' ? `custom ${turn.custom}` : turn.id);

  /** Reads a turn-order entry such as "Round 3" that counts up by itself. */
  function readCounter(turns) {
    const entry = turns.find((t) => t.id === '-1' && t.formula && /round/i.test(toText(t.custom)));
    return entry ? Number(entry.pr) : null;
  }

  /**
   * Tells whether a new round has just begun: a round counter went up, or,
   * without one, the turn came back to whoever was first.
   *
   * @param {object[]} turns Turn order.
   * @returns {boolean} True when it has.
   */
  function isNewRound(turns) {
    const order = turns.map(turnKey);
    const counter = readCounter(turns);
    const before = { ...round };
    Object.assign(round, { order, counter });
    const { length } = order;
    if (!before.order.length || !length) {
      round.first = order[0] || '';
      return false;
    }
    if (counter !== null && before.counter !== null) {
      return counter > before.counter;
    }
    const advanced =
      length > 1 &&
      length === before.order.length &&
      order.every((key, i) => key === before.order[(i + 1) % length]);
    if (advanced) {
      return order[0] === round.first;
    }
    const sorted = length === before.order.length && order.every((k) => before.order.includes(k));
    const same = sorted && order[0] === before.order[0];
    if (!order.includes(round.first) || (sorted && !same)) {
      round.first = order[0];
    }
    return false;
  }

  /** Looks at the players' page, the split party and the tracker. */
  function lookAtCampaign(silent = false) {
    const campaign = Campaign();
    const look = JSON.stringify(
      ['playerpageid', 'playerspecificpages', 'initiativepage', 'turnorder'].map((key) =>
        campaign.get(key)
      )
    );
    if (look === lastLook) {
      return;
    }
    lastLook = look;
    const begun = isNewRound(campaign.get('initiativepage') ? readTurns() : []);
    if (silent) {
      return;
    }
    refresh();
    if (begun) {
      fire('round', playersPage());
    }
  }

  // ------------------------------------------------------------------ tokens

  const reported = new Map();

  /** Whether this very change was reported a moment ago. */
  function isRepeat(id, change) {
    const now = Date.now();
    const last = reported.get(id);
    if (reported.size > 500) {
      reported.clear();
    }
    reported.set(id, { change, at: now });
    return last?.change === change && now - last.at < REPEAT_MS;
  }

  /** Reads a hit point value, or null when the bar is empty or holds text. */
  function readPoints(value) {
    const text = toText(value);
    const number = Number(text);
    return text === '' || !Number.isFinite(number) ? null : number;
  }

  function checkPoints(token, prev) {
    const bar = `bar${getConfig().hpBar}_value`;
    const was = readPoints(prev?.[bar]);
    const now = readPoints(token.get(bar));
    if (was === null || now === null || was === now || isRepeat(token.id, `${was} ${now}`)) {
      return;
    }
    const page = token.get('pageid');
    // DeathTracker may have moved the body to another layer already, so a hit
    // counts if the token was in sight before it.
    const layer = now < was ? prev.layer : undefined;
    const about = (trigger) => matchesToken(trigger, token, layer);
    if (was > 0 && now <= 0) {
      fire('death', page, about);
    } else if (was <= 0 && now > 0) {
      fire('revive', page, about);
    } else if (now < was) {
      fire('damage', page, (t) => was - now >= t.amount && about(t));
    }
  }

  const insideBefore = new Map();

  /** Fires for each token that was in a trigger's area and has moved out. */
  function checkLeaving(silent = false) {
    for (const trigger of getState().triggers.filter((t) => t.on && t.type === 'leave')) {
      const inside = new Set(tokensInArea(trigger).map((t) => t.id));
      const before = insideBefore.get(trigger.id) || new Set();
      insideBefore.set(trigger.id, inside);
      // A deleted token has not walked out.
      const left = [...before].some((id) => !inside.has(id) && getObj('graphic', id));
      if (left && !silent) {
        fire('leave', getObj('graphic', trigger.area)?.get('pageid'), (t) => t === trigger);
      }
    }
  }

  function checkAreas() {
    const { triggers } = getState();
    if (triggers.some((t) => t.type === 'leave')) {
      checkLeaving();
    }
    if (triggers.some((t) => t.type === 'area')) {
      refresh();
    }
  }

  const AREA_KEYS = ['left', 'top', 'width', 'height', 'layer', 'pageid', '_pageid'];

  function onToken(token, prev) {
    checkPoints(token, prev);
    const moved = AREA_KEYS.some(
      (key) => prev?.[key] !== undefined && prev[key] !== token.get(key)
    );
    if (moved) {
      checkAreas();
    }
  }

  // ------------------------------------------------------------------ doors

  let doorMoved = '';

  /**
   * Returns the last door that was opened or closed, so a trigger can be about
   * one door: Roll20 does not let a GM select a door for a Mod.
   *
   * @returns {string} Door ID, or an empty string.
   */
  function lastDoor() {
    return doorMoved;
  }

  function onDoor(door, prev) {
    const open = Boolean(door.get('isOpen'));
    if (prev?.isOpen === undefined || Boolean(prev.isOpen) === open) {
      return;
    }
    doorMoved = door.id;
    const moves = open ? 'opens' : 'closes';
    fire(
      'door',
      door.get('pageid'),
      (t) => (t.moves === 'either' || t.moves === moves) && (!t.door || t.door === door.id)
    );
  }

  // ------------------------------------------------------------------ chat

  /** Finds the d20 results that count anywhere in a roll, whatever its shape. */
  function findD20s(value, found = []) {
    if (value && typeof value === 'object') {
      if (value.sides === 20 && Array.isArray(value.results)) {
        found.push(...value.results.filter((r) => r && !r.d).map((r) => r.v));
      }
      Object.values(value).forEach((child) => findD20s(child, found));
    }
    return found;
  }

  /** Reads a template's parts: {{name=Fireball}} {{r1=$[[0]]}}. */
  function readTemplate(content) {
    return Object.fromEntries(
      [...content.matchAll(/\{\{([\w-]{1,40})=([^}]{0,400})\}\}/g)].map((m) => [m[1], m[2].trim()])
    );
  }

  /**
   * Lists the d20 results that count. The D&D 5E sheet always rolls two dice,
   * r1 and r2, and says separately whether the roll had advantage.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {number[]} Results.
   */
  function readD20s(msg) {
    const content = toText(msg.content);
    // The D&D 2024 sheet and others like it. Dice that advantage drops are marked.
    if (msg.type === 'advancedroll') {
      return findD20s(msg.rolls);
    }
    if (msg.type === 'rollresult') {
      try {
        return findD20s(JSON.parse(content));
      } catch {
        return [];
      }
    }
    const rolls = msg.inlinerolls || [];
    const fields = msg.rolltemplate ? readTemplate(content) : {};
    const pair = ['r1', 'r2'].map((key) => {
      const index = /^\$\[\[(\d+)\]\]$/.exec(fields[key] || '')?.[1];
      return index === undefined ? undefined : findD20s(rolls[Number(index)])[0];
    });
    if (pair[0] === undefined) {
      return findD20s(rolls);
    }
    const both = pair.filter((v) => v !== undefined);
    if (fields.advantage) {
      return [Math.max(...both)];
    }
    return [fields.disadvantage ? Math.min(...both) : pair[0]];
  }

  /** Reads the words of a message, without its HTML and template names. */
  function readWords(content) {
    return content
      .replaceAll(/\{\{[\w-]{1,40}=/g, ' ')
      .replaceAll(/<[^>]{0,2000}>/g, ' ')
      .replaceAll(/[{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .toLowerCase();
  }

  const isLetter = (c) => /[\p{L}\p{N}]/u.test(c || '');

  /**
   * Whether text holds some words, as whole words: "fire" is not in "campfire".
   *
   * @param {string} text Lower-case text.
   * @param {string} words Words to find.
   * @returns {boolean} True when it does.
   */
  function hasWords(text, words) {
    const wanted = words.toLowerCase();
    let at = text.indexOf(wanted);
    while (at !== -1) {
      if (!isLetter(text[at - 1]) && !isLetter(text[at + wanted.length])) {
        return true;
      }
      at = text.indexOf(wanted, at + 1);
    }
    return false;
  }

  /** Whether a roll trigger is about whoever sent a message. */
  function matchesSpeaker(trigger, msg) {
    if (trigger.name) {
      // Newer sheets speak as the player, and give the character apart.
      const character = getObj('character', msg.rolledByCharacterId || msg.characterId || '');
      return [msg.who, character?.get('name')].some((name) => matchesName(name, trigger.name));
    }
    if (trigger.who === 'any') {
      return true;
    }
    const isPlayer = msg.playerid !== API_PLAYER_ID && !playerIsGM(msg.playerid);
    return isPlayer === (trigger.who === 'players');
  }

  /** Whether only some people can see a message. Newer sheets' whispers are not of the type whisper. */
  function isSecret(msg) {
    return (
      ['whisper', 'gmrollresult'].includes(msg.type) ||
      Boolean(msg.whisper || msg.secret || msg.targetID) ||
      (msg.secrecy ?? 'public') !== 'public'
    );
  }

  /**
   * Handles a chat message that is not a command. Whispers and rolls to the GM
   * are secret, so they never play a sound.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function onTalk(msg) {
    if (isSecret(msg) || msg.who === SCRIPT_NAME) {
      return;
    }
    const types = new Set(
      getState()
        .triggers.filter((t) => t.on)
        .map((t) => t.type)
    );
    const speaks = (t) => matchesSpeaker(t, msg);
    if (types.has('crit') || types.has('fumble')) {
      const results = readD20s(msg);
      if (results.includes(20)) {
        fire('crit', playersPage(), speaks);
      } else if (results.includes(1)) {
        fire('fumble', playersPage(), speaks);
      }
    }
    if (types.has('text') && msg.type !== 'rollresult') {
      const words = readWords(toText(msg.content));
      fire('text', playersPage(), (t) => hasWords(words, t.text));
    }
  }

  // ------------------------------------------------------------------ start

  /** Asks Mods that change tokens to say so, because Roll20 does not. */
  function watchOtherMods() {
    // Not from globalThis: most Mods declare themselves with const, which it does not hold.
    const watch = {
      TokenMod: typeof TokenMod === 'undefined' ? null : TokenMod,
      SmartAoE: typeof SmartAoE === 'undefined' ? null : SmartAoE,
      DeathTracker: typeof DeathTracker === 'undefined' ? null : DeathTracker,
    };
    for (const [name, mod] of Object.entries(watch)) {
      try {
        mod?.ObserveTokenChange?.(onToken);
      } catch (err) {
        log(`${SCRIPT_NAME}: ${name}: ${err?.message || err}`);
      }
    }
  }

  /**
   * Starts listening. Call once, from the ready handler.
   *
   * @returns {void}
   */
  function startEvents() {
    lookAtCampaign(true);
    checkLeaving(true);
    for (const key of ['playerpageid', 'playerspecificpages', 'initiativepage', 'turnorder']) {
      on(`change:campaign:${key}`, () => lookAtCampaign());
    }
    on('change:graphic', onToken);
    on('add:graphic', checkAreas);
    on('destroy:graphic', checkAreas);
    on('change:door', onDoor);
    setInterval(lookAtCampaign, POLL_MS);
    setTimeout(watchOtherMods, OBSERVER_DELAY_MS);
  }

  // The Soundboard handout: the GM's own groups of buttons, each of which plays a
  // playlist or one of its sounds. Until the GM makes a group, it shows every
  // playlist.

  const COLUMNS = 3;
  // Changes that come together make the handout once.
  const DELAY_MS = 1000;
  let timer = null;
  let built = '';

  const fail = (error, vars = {}) => ({ ok: false, error, vars });

  /**
   * Finds a group of buttons.
   *
   * @param {*} id Group ID.
   * @returns {object|undefined} Group.
   */
  function findGroup(id) {
    return getState().groups.find((g) => g.id === toText(id).toLowerCase());
  }

  /**
   * Makes a group of buttons.
   *
   * @param {*} rawName Name.
   * @returns {{ok: boolean, group?: object, error?: string, vars?: object}} Result.
   */
  function createGroup(rawName) {
    const { groups } = getState();
    const name = cleanName(rawName, MAX_NAME);
    if (!name) {
      return fail('badValue', { value: '' });
    }
    if (groups.length >= MAX_GROUPS) {
      return fail('tooManyGroups', { max: MAX_GROUPS });
    }
    const group = { id: newId('g'), name, buttons: [] };
    groups.push(group);
    return { ok: true, group };
  }

  /**
   * Lists a group's buttons whose playlist and sound still exist, with their names.
   *
   * @param {object} group Group.
   * @returns {Array<{playlist: string, sound: string, name: string}>} Buttons.
   */
  function groupButtons(group) {
    return group.buttons.flatMap((b) => {
      const playlist = findPlaylist(b.playlist);
      const sound = playlist?.sounds.find((s) => s.id === b.sound);
      return playlist && (sound || !b.sound) ? [{ ...b, name: (sound || playlist).name }] : [];
    });
  }

  /**
   * Adds buttons to a group, leaving out those it already has.
   *
   * @param {object} group Group.
   * @param {object} playlist Playlist.
   * @param {string} [which] A sound's ID, `all` for a button for each sound, or nothing for the playlist.
   * @returns {{ok: boolean, error?: string, vars?: object}} Result.
   */
  function addButtons(group, playlist, which = '') {
    const wanted = which === 'all' ? playlist.sounds.map((s) => s.id) : [which];
    if (which && which !== 'all' && !playlist.sounds.some((s) => s.id === which)) {
      return fail('noSound');
    }
    // Buttons for what has been deleted make way for new ones.
    const have = groupButtons(group).map(({ playlist: p, sound }) => ({ playlist: p, sound }));
    const isNew = (id) => !have.some((b) => b.playlist === playlist.id && b.sound === id);
    const added = wanted.filter(isNew).map((sound) => ({ playlist: playlist.id, sound }));
    if (have.length + added.length > MAX_GROUP_BUTTONS) {
      return fail('tooManyButtons', { max: MAX_GROUP_BUTTONS });
    }
    group.buttons = [...have, ...added];
    return { ok: true };
  }

  /** Draws a group's heading and its buttons. */
  function buildGroup(name, buttons) {
    const cells = buttons.map((b) =>
      button(b.name, `${COMMAND} press ${b.playlist} ${b.sound}`.trim(), { primary: true })
    );
    return cells.length
      ? `<h2 style="${STYLE.h2}">${escapeHtml(name)}</h2>${buildButtonGrid(cells, COLUMNS, HANDOUT_BODY_PX)}`
      : '';
  }

  /** Lists the groups to show: the GM's own, or every playlist by its kind. */
  function shownGroups() {
    const { groups, playlists } = getState();
    if (groups.length) {
      return groups.map((g) => [g.name, groupButtons(g)]);
    }
    return KINDS.map((kind) => [
      tr(`board.${kind}`),
      playlists
        .filter((p) => p.kind === kind && p.sounds.length)
        .map((p) => ({ playlist: p.id, sound: '', name: p.name })),
    ]);
  }

  /**
   * Builds the Soundboard handout.
   *
   * @returns {string} HTML.
   */
  function buildBoardHtml() {
    const control = (key, command) => button(tr(`buttons.${key}`), `${COMMAND} ${command}`.trim());
    const groups = shownGroups().map(([name, buttons]) => buildGroup(name, buttons));
    const empty = `<p style="${STYLE.p}">${escapeHtml(tr('board.empty'))}</p>`;
    return [
      `<div style="${STYLE.outer}${getDirectionStyle(getConfig().language)}">`,
      handoutHeader(tr('titles.board'), tr('board.subtitle')),
      buildButtonGrid(
        [
          control('stopall', 'press stopall'),
          control('auto', 'press auto'),
          control('editBoard', 'board'),
        ],
        COLUMNS,
        HANDOUT_BODY_PX
      ),
      groups.join('') || empty,
      `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION}</div>`,
      '</div>',
    ].join('');
  }

  /**
   * Makes the Soundboard handout, or brings it up to date.
   *
   * @param {boolean} [again] Write it even if nothing has changed.
   * @returns {object|null} The handout.
   */
  function updateBoard(again = false) {
    const html = buildBoardHtml();
    const [handout] = findObjs({ _type: 'handout', name: HANDOUT_BOARD_NAME });
    if (handout && html === built && !again) {
      return handout;
    }
    built = html;
    return upsertHandout(HANDOUT_BOARD_NAME, html);
  }

  /**
   * Brings the Soundboard handout up to date shortly.
   *
   * @returns {void}
   */
  function scheduleBoard() {
    clearTimeout(timer);
    timer = setTimeout(updateBoard, DELAY_MS);
  }

  // The GM's cards: menu, playlists, triggers, settings, status and commands.

  const PERCENTS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
  const DELAYS = [0, 1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120];
  const LISTED_TRACKS = 150;
  const LISTED_LEFT = 15;
  const LONGEST_WORD = 11;
  // Not <small>: Roll20 makes that a grey too dark for the cards.
  const SOURCE_STYLE = `color:${COLOR_MUTED};font-size:0.85em`;

  const line = (html) => `<div>${html}</div>`;
  const go = (key, command, vars) => buildSecondaryButton(tr(`buttons.${key}`, vars), command);
  const run = (key, command, vars) => buildButton(tr(`buttons.${key}`, vars), command);
  /** A question, as Roll20 writes them, with the text it starts with or its choices. */
  const query = (question, ...choices) => `?{${[queryText(question), ...choices].join('|')}}`;
  const ask = (key, usual = '') => query(tr(`ask.${key}`), ...(usual === '' ? [] : [usual]));

  /** A drop-down that starts at the value in use. */
  function askFrom(key, values, current) {
    return query(tr(`ask.${key}`), ...new Set([current, ...values]));
  }

  const askYes = (key, vars) =>
    query(
      tr(`ask.${key}`, vars),
      `${queryText(tr('values.no'))},no`,
      `${queryText(tr('values.yes'))},yes`
    );

  /** Lists the names of what is playing. */
  function describePlaying() {
    const { scene, over, manual } = getState().playing;
    const rows = [];
    const playlist = findPlaylist(scene.playlist);
    if (playlist) {
      const key = manual === playlist.id ? 'menu.musicManual' : 'menu.music';
      rows.push(
        line(rich(key, { name: playlist.name })),
        ...scene.sounds.map((s) => buildNote(`${s.name} (${s.volume}%)`))
      );
    } else {
      rows.push(line(escapeHtml(tr('menu.noMusic'))));
    }
    if (over.length) {
      rows.push(line(rich('menu.effects', { names: over.map((s) => s.name).join(', ') })));
    }
    return rows;
  }

  /** Whether any playlist needs the extension, which is not connected. */
  const lacksExtension = () =>
    !isConnected() &&
    getState().playlists.some((p) => p.sounds.some((s) => ['mood', 'element'].includes(s.source)));

  /**
   * Sends the menu.
   *
   * @returns {void}
   */
  function sendMainMenu() {
    const { paused, playing } = getState();
    whisper(
      null,
      tr('titles.menu'),
      [
        ...describePlaying(),
        lacksExtension() ? buildNote(tr('menu.noExtension')) : '',
        paused ? buildNote(tr('menu.paused')) : '',
        buildButtonGrid([
          run('stopall', `${COMMAND} stopall`),
          paused ? run('resume', `${COMMAND} resume`) : go('pause', `${COMMAND} pause`),
          playing.manual ? go('auto', `${COMMAND} auto`) : null,
          go('playlists', `${COMMAND} playlists`),
          go('triggers', `${COMMAND} triggers`),
          buildSecondaryButton(tr('titles.volume'), `${COMMAND} volume`),
          go('board', `${COMMAND} board`),
          go('link', `${COMMAND} link ${ask('link')}`),
          go('status', `${COMMAND} status`),
          go('settings', `${COMMAND} set`),
          go('help', `${COMMAND} help`),
        ]),
      ],
      { key: 'menu' }
    );
  }

  /**
   * Sends the card with how loud each source is for everyone. Syrinscape's can
   * only be changed while the extension is connected.
   *
   * @returns {void}
   */
  function sendVolumes() {
    const s = getState();
    const rows = Object.entries(OVERALL)
      .filter(([source]) => source !== 'syrinscape' || isConnected())
      .map(([source, { key, max }]) => {
        const levels = [150, 140, 130, 120, 110, ...PERCENTS].filter((v) => v <= max);
        const choose = query(tr('titles.volume'), ...new Set([s[key], ...levels]));
        const change = `${COMMAND} volume ${source} ${choose}`;
        return {
          label: tr(`sources.${source}`),
          buttons: [go('percent', change, { volume: s[key] })],
        };
      });
    whisper(
      null,
      tr('titles.volume'),
      [
        buildNote(tr('volumes.body')),
        buildButtonRows(rows, { widths: [80] }),
        buildButtonGrid([go('menu', COMMAND)], 1),
      ],
      { key: 'volume' }
    );
  }

  const isPlaying = (playlist) => {
    const { scene, over } = getState().playing;
    return scene.playlist === playlist.id || over.some((e) => e.playlist === playlist.id);
  };

  const playButton = (playlist) =>
    isPlaying(playlist)
      ? go('stop', `${COMMAND} stop ${playlist.id}`)
      : run('play', `${COMMAND} play ${playlist.id}`);

  /** The part of a long list to show, and the buttons to its other parts. */
  function takePart(list, from, command) {
    const last = Math.max(0, list.length - 1);
    const first = Math.floor(Math.min(Math.max(0, from), last) / ROWS_PER_CARD) * ROWS_PER_CARD;
    return {
      shown: list.slice(first, first + ROWS_PER_CARD),
      pages:
        list.length > ROWS_PER_CARD ? buildPages(list.length, first, command, ROWS_PER_CARD) : '',
    };
  }

  /**
   * Sends the list of playlists.
   *
   * @param {number} [from] The place in the list of a playlist to show, as a long list has several cards.
   * @returns {void}
   */
  function sendPlaylists(from = 0) {
    const { playlists } = getState();
    const inOrder = KINDS.flatMap((kind) => playlists.filter((p) => p.kind === kind));
    const { shown, pages } = takePart(inOrder, from, `${COMMAND} playlists`);
    const rows = (kind) =>
      shown
        .filter((p) => p.kind === kind)
        .map((p) => ({
          label: p.name,
          buttons: [playButton(p), go('edit', `${COMMAND} playlist ${p.id}`)],
        }));
    const group = (kind) => {
      const found = rows(kind);
      return found.length
        ? line(rich(`playlists.${kind}`)) + buildButtonRows(found, { widths: [55, 55] })
        : '';
    };
    whisper(
      null,
      tr('titles.playlists'),
      [
        playlists.length ? '' : line(escapeHtml(tr('playlists.none'))),
        group('background'),
        group('effect'),
        pages,
        buildNote(tr('playlists.kinds')),
        buildButtonGrid([
          run('newBackground', `${COMMAND} new background ${ask('name')}`),
          run('newEffect', `${COMMAND} new effect ${ask('name')}`),
          go('triggers', `${COMMAND} triggers`),
          go('menu', COMMAND),
        ]),
      ],
      { key: 'playlists' }
    );
  }

  /** One sound of a playlist: its name, then its controls. */
  function soundRow(playlist, sound) {
    const { scene, over } = getState().playing;
    const live = [...scene.sounds, ...over].some(
      (e) => e.playlist === playlist.id && e.sound === sound.id
    );
    const command = `${COMMAND} sound ${playlist.id} ${sound.id}`;
    const source = escapeHtml(tr(`sources.${sound.source}`));
    const channel = channelOf(playlist, sound);
    const choices = [...new Set([channel, ...CHANNELS])].map(
      (c) => `${queryText(tr(`channels.${c}`))},${c}`
    );
    const buttons = [
      live ? go('stop', `${command} stop`) : run('play', `${command} play`),
      go('percent', `${command} volume ${askFrom('volume', PERCENTS, sound.volume)}`, {
        volume: sound.volume,
      }),
      go(sound.loop ? 'loops' : 'once', `${command} loop ${sound.loop ? 'off' : 'on'}`),
      go('delay', `${command} delay ${askFrom('delay', DELAYS, sound.delay || 0)}`, {
        delay: sound.delay || 0,
      }),
      buildSecondaryButton(
        tr(`channels.${channel}`),
        `${command} channel ${query(tr('ask.channel'), ...choices)}`
      ),
      go('rename', `${command} name ${ask('name', queryText(sound.name))}`),
      go('remove', `${command} remove`),
    ];
    // A long word, such as Перейменувати, would break in a third of the card.
    const labels = [
      ...['play', 'stop', 'loops', 'once', 'rename', 'remove'].map((key) => tr(`buttons.${key}`)),
      ...CHANNELS.map((c) => tr(`channels.${c}`)),
    ];
    const words = labels.flatMap((label) => label.split(/\s/));
    const isNarrow = words.every((word) => word.length <= LONGEST_WORD);
    return [
      line(`${escapeHtml(sound.name)} <span style="${SOURCE_STYLE}">(${source})</span>`),
      buildButtonGrid(buttons, isNarrow ? 3 : 2),
    ].join('');
  }

  /** A button that adds a Jukebox track from a drop-down, when there are any. */
  function trackButton(playlist) {
    const tracks = findObjs({ _type: 'jukeboxtrack' })
      .slice(0, LISTED_TRACKS)
      .map((t) => `${queryText(t.get('title'))},${t.id}`);
    return tracks.length
      ? go(
          'addJukebox',
          `${COMMAND} add ${playlist.id} jukebox ?{${queryText(tr('ask.track'))}|${tracks.join('|')}}`
        )
      : null;
  }

  /** Buttons to the other parts of a list too long for one card. */
  function buildPages(count, from, command, size = SOUNDS_PER_CARD) {
    const pages = Array.from({ length: Math.ceil(count / size) }, (_, i) => i);
    const here = Math.floor(from / size);
    // Left-to-right marks, or 1–50 reads 50–1 in a right-to-left language.
    const dash = isRtl(getConfig().language) ? '\u200E–\u200E' : '–';
    return buildButtonGrid(
      pages.map((page) => {
        const first = page * size;
        const label = `${first + 1}${dash}${Math.min(count, first + size)}`;
        return (page === here ? buildButton : buildSecondaryButton)(label, `${command} ${first}`);
      }),
      3
    );
  }

  /**
   * Sends one playlist, with its sounds and their controls.
   *
   * @param {object} playlist Playlist.
   * @param {number} [from] The place in the list of a sound to show, as a long list has several cards.
   * @returns {void}
   */
  function sendPlaylist(playlist, from = 0) {
    const { id, name, kind, pick, volume, sounds } = playlist;
    const change = `${COMMAND} playlist ${id}`;
    const add = `${COMMAND} add ${id}`;
    const isLong = sounds.length > SOUNDS_PER_CARD;
    const first = Math.floor(from / SOUNDS_PER_CARD) * SOUNDS_PER_CARD;
    const shown = sounds.slice(first, first + SOUNDS_PER_CARD);
    whisper(
      null,
      name,
      [
        line(rich(`playlists.${kind}`)),
        sounds.length ? '' : line(escapeHtml(tr('playlists.empty'))),
        ...shown.map((s) => soundRow(playlist, s)),
        isLong ? buildPages(sounds.length, first, `${change} from`) : '',
        line(rich('playlists.add')),
        buildButtonGrid([
          go('addMood', `${add} mood ${ask('syrinscapeId')} ${ask('nameOptional')}`),
          go('addElement', `${add} element ${ask('syrinscapeId')} ${ask('nameOptional')}`),
          trackButton(playlist),
          go('addYoutube', `${add} youtube ${ask('youtube')} ${ask('nameOptional')}`),
        ]),
        line(rich('playlists.whole')),
        buildButtonGrid([
          playButton(playlist),
          go('volume', `${change} volume ${askFrom('volume', PERCENTS, volume)}`, { volume }),
          go(
            pick === 'all' ? 'pickAll' : 'pickOne',
            `${change} pick ${pick === 'all' ? 'one' : 'all'}`
          ),
          go(
            kind === 'background' ? 'toEffect' : 'toBackground',
            `${change} kind ${kind === 'background' ? 'effect' : 'background'}`
          ),
          go('addTrigger', `${COMMAND} trigger new any ${id}`),
          go('macro', `${COMMAND} macro ${id}`),
          go('rename', `${change} name ${ask('name', queryText(name))}`),
          go('delete', `${change} delete ${askYes('delete', { name })}`),
          go('playlists', `${COMMAND} playlists`),
        ]),
      ],
      { key: 'playlist', panelTitle: name }
    );
  }

  /**
   * Sends the list of triggers.
   *
   * @param {number} [from] The place in the list of a trigger to show, as a long list has several cards.
   * @returns {void}
   */
  function sendTriggers(from = 0) {
    const { triggers, playlists } = getState();
    const { shown, pages } = takePart(triggers, from, `${COMMAND} triggers`);
    const arrow = isRtl(getConfig().language) ? '←' : '→';
    const rows = shown.map((t) => ({
      label: `${describeTrigger(t)} ${arrow} ${findPlaylist(t.playlist)?.name || ''}`,
      buttons: [
        go(t.on ? 'on' : 'off', `${COMMAND} trigger ${t.id} on ${t.on ? 'off' : 'on'} list`),
        go('edit', `${COMMAND} trigger ${t.id}`),
      ],
    }));
    whisper(
      null,
      tr('titles.triggers'),
      [
        rows.length
          ? buildButtonRows(rows, { widths: [45, 45] })
          : line(escapeHtml(tr('triggers.none'))),
        pages,
        playlists.length ? '' : buildNote(tr('triggers.needPlaylist')),
        buildButtonGrid([
          playlists.length ? run('addTrigger', `${COMMAND} trigger new`) : null,
          go('playlists', `${COMMAND} playlists`),
          go('menu', COMMAND),
        ]),
      ],
      { key: 'triggers' }
    );
  }

  /**
   * Sends one trigger with its options.
   *
   * @param {object} trigger Trigger.
   * @returns {void}
   */
  function sendTrigger(trigger) {
    const change = `${COMMAND} trigger ${trigger.id}`;
    const cooldown = trigger.cooldown ?? getConfig().cooldown;
    const choices = getState()
      .playlists.map((p) => `${queryText(p.name)},${p.id}`)
      .join('|');
    const lasting = ['page', 'split', 'combat', 'turn', 'area'].includes(trigger.type);
    const hasOwnPage = ['page', 'split'].includes(trigger.type);
    whisper(
      null,
      tr('titles.trigger'),
      [
        line(`<strong>${escapeHtml(describeTrigger(trigger))}</strong>`),
        line(rich('triggers.plays', { name: findPlaylist(trigger.playlist)?.name || '' })),
        buildButtonGrid([
          go(trigger.on ? 'turnOff' : 'turnOn', `${change} on ${trigger.on ? 'off' : 'on'}`),
          run('test', `${change} test`),
          go('changePlaylist', `${change} playlist ?{${queryText(tr('ask.playlist'))}|${choices}}`),
          lasting
            ? null
            : go('chance', `${change} chance ${ask('chance', trigger.chance)}`, {
                chance: trigger.chance,
              }),
          lasting
            ? null
            : go('cooldown', `${change} cooldown ${ask('cooldown', cooldown)}`, { cooldown }),
          go('thisPage', `${change} page here`),
          hasOwnPage || !trigger.page ? null : go('anyPage', `${change} page any`),
          go('delete', `${change} delete`),
          go('triggers', `${COMMAND} triggers`),
        ]),
      ],
      { key: 'trigger' }
    );
  }

  /**
   * Asks which kind of trigger to add.
   *
   * @param {string} [playlistId] The playlist, when it is already chosen.
   * @returns {void}
   */
  function askKind(playlistId = '') {
    whisper(
      null,
      tr('titles.newTrigger'),
      [
        line(escapeHtml(tr('triggers.chooseKind'))),
        buildButtonGrid(
          TRIGGERS.map((type) =>
            buildSecondaryButton(
              tr(`triggerKinds.${type}`),
              `${COMMAND} trigger new ${type} ${playlistId}`.trim()
            )
          )
        ),
      ],
      { key: 'trigger' }
    );
  }

  /**
   * Asks which playlist a new trigger plays.
   *
   * @param {string} type Kind of trigger.
   * @returns {void}
   */
  function askPlaylist(type) {
    whisper(
      null,
      tr('titles.newTrigger'),
      [
        line(rich('triggers.choosePlaylist', { kind: tr(`triggerKinds.${type}`) })),
        buildButtonGrid(
          getState().playlists.map((p) =>
            buildSecondaryButton(p.name, `${COMMAND} trigger new ${type} ${p.id}`)
          )
        ),
      ],
      { key: 'trigger' }
    );
  }

  const whoButtons = (before = '') => [
    ['selected', `${before}who=selected`],
    ['byName', `${before}name=${ask('tokenName')}`],
    ['players', `${before}who=players`],
    ['others', `${before}who=others`],
    ['any', `${before}who=any`],
  ];
  const pageButtons = () => [
    ['anyPage', ''],
    ['thisPage', 'page=here'],
  ];
  const rollButtons = () => whoButtons().slice(2);

  // The choices each kind of trigger needs. Kinds with one choice ask nothing.
  const CHOICES = {
    page: () => [['thisPage', 'page=here']],
    split: () => [['thisPage', 'page=here']],
    combat: pageButtons,
    round: pageButtons,
    turn: () => whoButtons(),
    death: () => whoButtons(),
    revive: () => whoButtons(),
    damage: () => whoButtons(`amount=${ask('damage', 10)} `),
    crit: rollButtons,
    fumble: rollButtons,
    text: () => [['text', `text=${ask('text')}`]],
    area: () => [
      ['players', 'who=players'],
      ['any', 'who=any'],
    ],
    door: () => [
      ['doorOpens', 'moves=opens'],
      ['doorCloses', 'moves=closes'],
      ['lastOpens', 'moves=opens door=last'],
      ['lastCloses', 'moves=closes door=last'],
    ],
  };
  CHOICES.leave = CHOICES.area;

  const HINTS = {
    page: 'pageHint',
    split: 'splitHint',
    area: 'areaHint',
    leave: 'areaHint',
    door: 'doorHint',
    text: 'textHint',
  };

  /**
   * Asks the last question about a new trigger; each answer adds it.
   *
   * @param {string} type Kind of trigger.
   * @param {object} playlist Playlist.
   * @returns {void}
   */
  function askChoices(type, playlist) {
    const add = `${COMMAND} trigger add ${type} ${playlist.id}`;
    whisper(
      null,
      tr('titles.newTrigger'),
      [
        line(
          rich('triggers.chooseWhat', { kind: tr(`triggerKinds.${type}`), name: playlist.name })
        ),
        HINTS[type] ? buildNote(tr(`triggers.${HINTS[type]}`)) : '',
        buildButtonGrid(
          CHOICES[type]().map(([key, params]) =>
            buildButton(tr(`choices.${key}`), `${add} ${params}`.trim())
          )
        ),
      ],
      { key: 'trigger' }
    );
  }

  // ------------------------------------------------------------------ soundboard

  /** A drop-down of every playlist. */
  const playlistQuery = () =>
    `?{${queryText(tr('ask.playlist'))}|${getState()
      .playlists.map((p) => `${queryText(p.name)},${p.id}`)
      .join('|')}}`;

  /**
   * Sends the soundboard's groups.
   *
   * @param {object|null} handout The Soundboard handout.
   * @returns {void}
   */
  function sendBoard(handout) {
    const { groups } = getState();
    const rows = groups.map((g) => ({
      label: g.name,
      buttons: [go('edit', `${COMMAND} board ${g.id}`)],
    }));
    whisper(
      null,
      tr('titles.board'),
      [
        line(journalLink(handout, tr('board.open'))),
        rows.length ? buildButtonRows(rows, { widths: [70] }) : buildNote(tr('board.none')),
        buildButtonGrid([
          run('newGroup', `${COMMAND} board new ${ask('name')}`),
          go('menu', COMMAND),
        ]),
      ],
      { key: 'board' }
    );
  }

  /**
   * Sends one of the soundboard's groups.
   *
   * @param {object} group Group.
   * @returns {void}
   */
  function sendGroup(group) {
    const command = `${COMMAND} board ${group.id}`;
    const rows = groupButtons(group).map((b, i) => ({
      label: b.name,
      buttons: [go('remove', `${command} remove ${i + 1}`)],
    }));
    const hasPlaylists = getState().playlists.length > 0;
    whisper(
      null,
      tr('titles.board'),
      [
        line(`<strong>${escapeHtml(group.name)}</strong>`),
        rows.length ? buildButtonRows(rows, { widths: [70] }) : buildNote(tr('board.noButtons')),
        buildButtonGrid([
          hasPlaylists ? run('addPlaylist', `${command} add ${playlistQuery()}`) : null,
          hasPlaylists ? run('addSounds', `${command} from ${playlistQuery()}`) : null,
          go('rename', `${command} name ${ask('name', queryText(group.name))}`),
          go('delete', `${command} delete ${askYes('deleteGroup', { name: group.name })}`),
          go('board', `${COMMAND} board`),
        ]),
      ],
      { key: 'board' }
    );
  }

  /**
   * Asks which of a playlist's sounds to put in a group.
   *
   * @param {object} group Group.
   * @param {object} playlist Playlist.
   * @returns {void}
   */
  function askSounds(group, playlist) {
    const add = `${COMMAND} board ${group.id} add ${playlist.id}`;
    whisper(
      null,
      tr('titles.board'),
      [
        line(rich('board.chooseSounds', { group: group.name, name: playlist.name })),
        buildButtonGrid(playlist.sounds.map((s) => buildSecondaryButton(s.name, `${add} ${s.id}`))),
        buildButtonGrid([
          playlist.sounds.length ? run('allSounds', `${add} all`) : null,
          go('back', `${COMMAND} board ${group.id}`),
        ]),
      ],
      { key: 'board' }
    );
  }

  // ------------------------------------------------------------------ moving to another game

  /**
   * Says where the export is.
   *
   * @param {{handout: object|null, left: number}} result From exportAll().
   * @returns {void}
   */
  function sendExport({ handout, left }) {
    whisper(
      null,
      tr('titles.export'),
      [
        line(escapeHtml(tr('transfer.exported'))),
        line(journalLink(handout, tr('transfer.open'))),
        left ? buildNote(tr('transfer.tied', { count: left })) : '',
      ],
      { key: 'transfer', always: true }
    );
  }

  /**
   * Says what an import added, or how to start one.
   *
   * @param {object|null} handout The import handout.
   * @param {object|null} report What was added, from importAll().
   * @returns {void}
   */
  function sendImport(handout, report) {
    const left = report?.left ?? [];
    const more = left.length > LISTED_LEFT ? '…' : '';
    whisper(
      null,
      tr('titles.import'),
      [
        line(escapeHtml(tr(report ? 'transfer.imported' : 'transfer.paste', report ?? {}))),
        report?.same ? line(escapeHtml(tr('transfer.same', { count: report.same }))) : '',
        left.length
          ? line(escapeHtml(tr('transfer.left'))) +
            buildNote(`${left.slice(0, LISTED_LEFT).join('; ')}${more}`)
          : '',
        report ? '' : line(journalLink(handout, tr('transfer.open'))),
        buildButtonGrid([
          report ? go('playlists', `${COMMAND} playlists`) : run('import', `${COMMAND} import`),
          go('menu', COMMAND),
        ]),
      ],
      { key: 'transfer', always: true }
    );
  }

  // ------------------------------------------------------------------ settings, status and help

  /** Returns the button that changes one setting. */
  function settingButton(key, kind, value) {
    const set = `${COMMAND} set ${key}`;
    if (kind === 'language') {
      const names = LOCALE_DEFINITIONS.map((l) => `${queryText(l.nativeName || l.name)},${l.code}`);
      const query = `?{${queryText(tr('ask.language'))}|${names.join('|')}}`;
      return buildSecondaryButton(value, `${set} ${query}`);
    }
    if (kind === 'boolean') {
      return buildSecondaryButton(
        tr(value ? 'values.on' : 'values.off'),
        `${set} ${value ? 'off' : 'on'}`
      );
    }
    return kind === 'bar'
      ? buildSecondaryButton(value, `${set} ${askFrom('bar', ['1', '2', '3'], value)}`)
      : buildSecondaryButton(tr('values.seconds', { value }), `${set} ${ask('cooldown', value)}`);
  }

  /**
   * Sends the settings card.
   *
   * @returns {void}
   */
  function sendSettingsMenu() {
    const config = getConfig();
    const rows = SETTINGS.map(([key, kind]) => ({
      label: tr(`settings.${key}.label`),
      buttons: [settingButton(key, kind, config[key])],
    }));
    whisper(
      null,
      tr('titles.settings'),
      [
        buildButtonRows(rows, { widths: [80] }),
        buildButtonGrid([
          go('export', `${COMMAND} export`),
          go('import', `${COMMAND} import`),
          go('menu', COMMAND),
        ]),
      ],
      { key: 'settings' }
    );
  }

  /**
   * Sends what is connected, in plain words.
   *
   * @returns {void}
   */
  function sendStatus() {
    const { session, paused, triggers, playlists, notices } = getState();
    const connected = isConnected();
    whisper(
      null,
      tr('titles.status'),
      [
        line(rich('status.mod', { version: SCRIPT_VERSION })),
        line(
          connected
            ? rich('status.connected', { version: extensionVersion() || '?' })
            : rich('status.notConnected')
        ),
        line(escapeHtml(tr(session ? 'status.linkSet' : 'status.linkNotSet'))),
        line(
          rich('status.counts', {
            playlists: playlists.length,
            triggers: triggers.filter((t) => t.on).length,
          })
        ),
        paused ? line(escapeHtml(tr('menu.paused'))) : '',
        notices.lastProblem ? line(rich('status.problem', { problem: notices.lastProblem })) : '',
        buildButtonGrid([go('menu', COMMAND)], 1),
      ],
      { key: 'status' }
    );
  }

  /**
   * Sends the command list.
   *
   * @returns {void}
   */
  function sendHelp() {
    whisper(
      null,
      tr('titles.help'),
      [
        line(
          journalLink(
            findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0],
            tr('handout.open')
          )
        ),
        ...HELP_COMMANDS.map(([text, key]) =>
          buildCommandHelp(`${COMMAND} ${text}`.trim(), tr(`help.${key}`))
        ),
      ],
      { key: 'help' }
    );
  }

  // Moves playlists, triggers and soundboard groups to another game, as text in a
  // handout. IDs differ from game to game, so pages, characters and Jukebox tracks
  // go by name. An import only adds: it changes and deletes nothing.

  const DATA = /SCENESCORE-EXPORT\|1\|([\w%.~-]+)\|END/;
  const MAX_TEXT = 4_000_000;
  const TRIGGER_PARTS = ['who', 'name', 'amount', 'text', 'moves'];

  const listOf = (value, max) => (Array.isArray(value) ? value.filter(Boolean).slice(0, max) : []);

  // ------------------------------------------------------------------ export

  const nameOf = (type, id) => getObj(type, id || '')?.get('name') || '';

  /** What another game can find a sound by. */
  const refOf = (sound) =>
    sound.source === 'jukebox' ? getObj('jukeboxtrack', sound.ref)?.get('title') || '' : sound.ref;

  /** Whether a trigger belongs to one token or door, which no other game has. */
  const isTiedHere = (t) => Boolean(t.token || t.area || t.door);

  /** Gathers everything in a form that holds no IDs of this game. */
  function gather() {
    const { playlists, triggers, groups } = getState();
    const place = (id) => playlists.findIndex((p) => p.id === id);
    return {
      playlists: playlists.map(({ name, kind, pick, volume, sounds }) => ({
        name,
        kind,
        pick,
        volume,
        sounds: sounds.map((s) => ({
          source: s.source,
          ref: refOf(s),
          name: s.name,
          volume: s.volume,
          loop: s.loop,
          delay: s.delay || 0,
          channel: s.channel,
        })),
      })),
      triggers: triggers
        .filter((t) => !isTiedHere(t))
        .map((t) => ({
          ...Object.fromEntries(TRIGGER_PARTS.filter((key) => t[key]).map((key) => [key, t[key]])),
          type: t.type,
          on: t.on,
          chance: t.chance,
          cooldown: t.cooldown,
          playlist: place(t.playlist),
          character: nameOf('character', t.character),
          page: nameOf('page', t.page),
        })),
      groups: groups.map((g) => ({
        name: g.name,
        buttons: g.buttons.map((b) => [
          place(b.playlist),
          findPlaylist(b.playlist)?.sounds.findIndex((s) => s.id === b.sound) ?? -1,
        ]),
      })),
    };
  }

  /** Lays out one of the two handouts. */
  function buildPage(titleKey, bodyKey, text) {
    return [
      `<div style="${STYLE.outer}${getDirectionStyle(getConfig().language)}">`,
      handoutHeader(tr(titleKey), tr('board.subtitle')),
      `<p style="${STYLE.p}">${keepCodeLtr(escapeHtml(tr(bodyKey)), getConfig().language)}</p>`,
      '</div>',
      text ? `<p style="word-break:break-all;font-size:0.8em">${text}</p>` : '',
    ].join('');
  }

  /**
   * Writes everything to the export handout.
   *
   * @returns {{handout: object|null, left: number}} The handout, and how many
   *   triggers were left out because they belong to one token or door.
   */
  function exportAll() {
    const text = `SCENESCORE-EXPORT|1|${encodeSafely(JSON.stringify(gather()))}|END`;
    return {
      handout: upsertHandout(
        HANDOUT_EXPORT_NAME,
        buildPage('titles.export', 'transfer.exportBody', text)
      ),
      left: getState().triggers.filter(isTiedHere).length,
    };
  }

  // ------------------------------------------------------------------ import

  /** Reads the exported text out of a handout's notes. Returns null when there is none. */
  function readData(notes) {
    const plain = toText(notes)
      .slice(0, MAX_TEXT)
      .replaceAll(/<[^<>]*>|&nbsp;|\s/g, '');
    try {
      const data = JSON.parse(decodeURIComponent(DATA.exec(plain)?.[1] || ''));
      return isRecord(data) ? data : null;
    } catch {
      return null;
    }
  }

  /** The words that `add` takes for a sound. */
  function wordsFor({ source, ref, name }) {
    const words = toText(name).split(/\s+/);
    if (source === 'jukebox') {
      return [toText(ref)];
    }
    if (source === 'youtube') {
      const [video, list = ''] = toText(ref).split('/');
      const query = [video && `v=${video}`, list && `list=${list}`].filter(Boolean).join('&');
      return [`https://www.youtube.com/${video ? 'watch' : 'playlist'}?${query}`, ...words];
    }
    return [toText(ref), ...words];
  }

  const keysOf = (sounds) =>
    sounds
      .map((s) => `${s.source} ${s.ref}`)
      .sort((a, b) => a.localeCompare(b))
      .join();

  /** Finds a playlist that an earlier import, or the GM, has already made here. */
  function findSame({ name, kind, sounds }) {
    const here = sounds
      .map((s) => (s.source === 'jukebox' ? { ...s, ref: findTrack(s.ref)?.id } : s))
      .filter((s) => s.ref);
    const isNamed = (p) => p.name === name || p.name.replace(/ \d+$/, '') === name;
    return getState().playlists.find(
      (p) => isNamed(p) && p.kind === kind && keysOf(p.sounds) === keysOf(here)
    );
  }

  /** A name that no playlist has: "Tavern", then "Tavern 2". */
  function freeName(name) {
    let free = name;
    let n = 1;
    while (findPlaylist(free)) {
      n += 1;
      free = `${name.slice(0, MAX_NAME - 5)} ${n}`;
    }
    return free;
  }

  /** Adds one playlist. Returns it with its sounds in their old order, some of them missing. */
  function importPlaylist(raw, report) {
    const name = cleanName(raw.name, MAX_NAME);
    const sounds = listOf(raw.sounds, MAX_SOUNDS).filter(isRecord);
    const same = findSame({ name, kind: raw.kind, sounds });
    if (same) {
      report.same += 1;
      const find = (s) =>
        same.sounds.find(
          (have) =>
            have.source === s.source &&
            have.ref === (s.source === 'jukebox' ? findTrack(s.ref)?.id : s.ref)
        );
      return { playlist: same, sounds: sounds.map(find) };
    }
    const made = createPlaylist(raw.kind, freeName(name));
    if (!made.ok) {
      report.left.push(name || '?');
      return null;
    }
    const { playlist } = made;
    report.playlists += 1;
    changePlaylist(playlist, 'pick', raw.pick);
    changePlaylist(playlist, 'volume', raw.volume);
    const added = sounds.map((s) => {
      const result = addSound(playlist, s.source, wordsFor(s));
      if (!result.ok) {
        report.left.push(`${playlist.name}: ${cleanName(s.name || s.ref, MAX_NAME)}`);
        return undefined;
      }
      ['name', 'volume', 'loop', 'delay', 'channel'].forEach((key) =>
        changeSound(result.sound, key, s[key])
      );
      return result.sound;
    });
    return { playlist, sounds: added };
  }

  const findNamed = (type, name) => findObjs({ _type: type, name })[0];

  const isSameTrigger = (a) => (b) =>
    a !== b &&
    ['type', 'playlist', 'page', 'character', ...TRIGGER_PARTS].every(
      (key) => (a[key] || '') === (b[key] || '')
    );

  /** Adds one trigger, unless its page or character is not in this game. */
  function importTrigger(raw, playlist, report) {
    const page = raw.page ? findNamed('page', raw.page) : undefined;
    const character = raw.character ? findNamed('character', raw.character) : undefined;
    const leave = () =>
      report.left.push(
        [tr(`triggerKinds.${cleanName(raw.type, 20)}`), raw.character, raw.page]
          .filter(Boolean)
          .map((part) => cleanName(part, MAX_NAME))
          .join(', ')
      );
    if (!playlist || (raw.page && !page) || (raw.character && !character)) {
      leave();
      return;
    }
    const params = Object.fromEntries(
      TRIGGER_PARTS.filter((key) => raw[key]).map((key) => [key, toText(raw[key])])
    );
    const result = addTrigger(
      raw.type,
      playlist,
      { ...params, page: page ? 'here' : '' },
      { here: page?.id }
    );
    if (!result.ok) {
      leave();
      return;
    }
    const { trigger } = result;
    if (character) {
      delete trigger.who;
      Object.assign(trigger, { name: '', character: character.id });
    }
    const s = getState();
    if (s.triggers.some(isSameTrigger(trigger))) {
      s.triggers = s.triggers.filter((t) => t !== trigger);
      report.same += 1;
      return;
    }
    ['on', 'chance', 'cooldown'].forEach((key) => changeTrigger(trigger, key, raw[key], {}));
    report.triggers += 1;
  }

  /** Adds one soundboard group, unless there is one with its name. */
  function importGroup(raw, made, report) {
    const name = cleanName(raw.name, MAX_NAME);
    if (getState().groups.some((g) => g.name === name)) {
      report.same += 1;
      return;
    }
    const result = createGroup(name);
    if (!result.ok) {
      report.left.push(name || '?');
      return;
    }
    report.groups += 1;
    for (const [place, sound] of listOf(raw.buttons, MAX_SOUNDS * 2).filter(Array.isArray)) {
      const found = made[place];
      const wanted = sound >= 0 ? found?.sounds[sound]?.id : '';
      if (found && wanted !== undefined) {
        addButtons(result.group, found.playlist, wanted);
      }
    }
  }

  /** Adds everything in the exported data. */
  function addAll(data) {
    const report = { playlists: 0, triggers: 0, groups: 0, same: 0, left: [] };
    const made = listOf(data.playlists, MAX_PLAYLISTS)
      .filter(isRecord)
      .map((p) => importPlaylist(p, report));
    listOf(data.triggers, MAX_TRIGGERS)
      .filter(isRecord)
      .forEach((t) => importTrigger(t, made[t.playlist]?.playlist, report));
    listOf(data.groups, MAX_PLAYLISTS)
      .filter(isRecord)
      .forEach((g) => importGroup(g, made, report));
    return report;
  }

  /**
   * Adds what is in the import handout, or makes that handout for the GM to paste into.
   *
   * @param {Function} done Gets {handout, report}. With no report, there was nothing to read.
   * @returns {void}
   */
  function importAll(done) {
    const [handout] = findObjs({ _type: 'handout', name: HANDOUT_IMPORT_NAME });
    if (!handout) {
      const page = buildPage('titles.import', 'transfer.importBody', '');
      done({ handout: upsertHandout(HANDOUT_IMPORT_NAME, page), report: null });
      return;
    }
    handout.get('notes', (notes) => {
      const data = readData(notes);
      done({ handout, report: data && addAll(data) });
    });
  }

  // The !scenescore command, for the GM's typing, buttons and extension.

  // A players' link holds a session ID, never the GM's token.
  const PLAYER_LINK = /^https:\/\/app\.syrinscape\.com\/([\w-]{1,100})\/player\/?$/;

  const refuse = (key, vars) => whisperError(null, tr(`errors.${key}`, vars));

  /** Shows why something failed. Returns whether it worked. */
  function check(result) {
    if (!result.ok) {
      refuse(result.error, result.vars);
    }
    return result.ok;
  }

  /** Finds a playlist, or says that there is none. */
  function wanted(name) {
    const playlist = findPlaylist(name);
    if (!playlist) {
      refuse('noPlaylist', { name: cleanName(name, 60) });
    }
    return playlist;
  }

  /** What a trigger can be about: the GM's selection and page, and the last door moved. */
  function contextOf(msg) {
    const player = getObj('player', msg.playerid);
    return {
      selected: getObj('graphic', msg.selected?.[0]?._id || ''),
      here: player?.get('_lastpage') || Campaign().get('playerpageid'),
      lastDoor: lastDoor(),
    };
  }

  // ------------------------------------------------------------------ playing

  function doPlay(words) {
    const playlist = wanted(words.join(' '));
    if (!playlist) {
      return;
    }
    const silent = playlist.sounds.every((s) => ['mood', 'element'].includes(s.source));
    if (!playlist.sounds.length) {
      refuse('emptyPlaylist', { name: playlist.name });
    } else if (silent && !isConnected()) {
      refuse('notConnected');
    }
    play(playlist);
  }

  function doStop(words) {
    const playlist = wanted(words.join(' '));
    if (playlist) {
      stop(playlist);
    }
  }

  /**
   * Sets how loud a source is for everyone, or changes it by an amount: 80, +10
   * or -10. Without a source it is Syrinscape's; with nothing, it shows them all.
   */
  function doVolume(words) {
    if (!words.length) {
      sendVolumes();
      return;
    }
    const named = toText(words[0]).toLowerCase();
    const isNamed = Object.hasOwn(OVERALL, named);
    const source = isNamed ? named : 'syrinscape';
    const raw = words[Number(isNamed)];
    const { key, max } = OVERALL[source];
    const s = getState();
    const amount = clampNumber(raw, -max, max);
    const from = /^[+-]/.test(raw || '') ? s[key] : 0;
    const volume = clampNumber(from + amount, 0, max);
    if (amount === null) {
      refuse('badValue', { value: toText(raw) });
    } else if (source !== 'syrinscape') {
      setOverall(source, volume);
    } else if (isConnected()) {
      s.volume = volume;
      sendCue([{ action: 'volume', type: 'global', volume }]);
    } else {
      refuse('notConnected');
    }
    if (isNamed) {
      sendVolumes();
    }
  }

  /**
   * A soundboard button: plays a playlist or one of its sounds with no card, and
   * stops it if it is playing and would not stop by itself.
   */
  function doPress([name, soundId], msg) {
    if (name === 'stopall' || name === 'auto') {
      withoutCards(() => runCommand([name], msg));
      return;
    }
    const playlist = wanted(name);
    if (!playlist) {
      return;
    }
    const { scene, over } = getState().playing;
    const isThis = (e) => e.playlist === playlist.id && (!soundId || e.sound === soundId);
    const isOn = soundId
      ? [...scene.sounds, ...over].some((e) => isThis(e) && (e.loop || e.source === 'mood'))
      : scene.playlist === playlist.id || over.some((e) => isThis(e) && e.loop);
    if (soundId) {
      withoutCards(() => doSound([playlist.id, soundId, isOn ? 'stop' : 'play']));
    } else if (isOn) {
      stop(playlist);
    } else {
      doPlay([playlist.id]);
    }
  }

  // ------------------------------------------------------------------ playlists

  function doNew([kind, ...name]) {
    const result = createPlaylist(toText(kind), name.join(' '));
    if (check(result)) {
      sendPlaylist(result.playlist);
    }
  }

  function doPlaylist([name, field, ...rest]) {
    const playlist = wanted(name);
    if (!playlist || !field) {
      if (playlist) {
        sendPlaylist(playlist);
      }
      return;
    }
    if (field === 'from') {
      sendPlaylist(playlist, clampNumber(rest[0], 0, playlist.sounds.length) || 0);
      return;
    }
    if (field === 'delete') {
      if (rest[0] === 'yes') {
        stop(playlist);
        deletePlaylist(playlist);
        refresh();
        sendPlaylists();
      }
      return;
    }
    if (field === 'kind' && rest[0] !== playlist.kind) {
      // Music becomes an effect, or the reverse, so it starts afresh.
      stop(playlist);
    }
    if (check(changePlaylist(playlist, field, rest.join(' ')))) {
      applyLevels(playlist);
      sendPlaylist(playlist);
    }
  }

  function doAdd([name, source, ...rest]) {
    const playlist = wanted(name);
    if (playlist && check(addSound(playlist, SOURCES.includes(source) ? source : '', rest))) {
      sendPlaylist(playlist);
    }
  }

  function doSound([name, soundId, action, ...rest]) {
    const playlist = wanted(name);
    const sound = playlist?.sounds.find((s) => s.id === soundId);
    if (!playlist) {
      return;
    }
    if (!sound) {
      refuse('noSound');
      return;
    }
    const isThis = (e) => e.playlist === playlist.id && e.sound === sound.id;
    if (action === 'play') {
      if (['mood', 'element'].includes(sound.source) && !isConnected()) {
        refuse('notConnected');
        return;
      }
      playSound(playlist, sound);
    } else if (action === 'stop') {
      stopWhere(isThis);
    } else if (action === 'remove') {
      stopWhere(isThis);
      playlist.sounds = playlist.sounds.filter((s) => s !== sound);
    } else if (check(changeSound(sound, action, rest.join(' ')))) {
      applyLevels(playlist);
    } else {
      return;
    }
    // Back to the part of the list that holds the sound.
    sendPlaylist(playlist, Math.max(0, playlist.sounds.indexOf(sound)));
  }

  /** Makes a macro in the GM's bar that plays a playlist. */
  function doMacro([name], msg) {
    const playlist = wanted(name);
    if (!playlist) {
      return;
    }
    const title = `Play-${playlist.name.replaceAll(/[^\p{L}\p{N}]+/gu, '-')}`;
    const action = `${COMMAND} play ${playlist.id}`;
    const [macro] = findObjs({ _type: 'macro', _playerid: msg.playerid, name: title });
    if (macro) {
      macro.set('action', action);
    } else {
      createObj('macro', { _playerid: msg.playerid, name: title, action });
    }
    whisper(null, tr('titles.menu'), `<div>${rich('macro.made', { name: title })}</div>`, {
      key: 'macro',
    });
  }

  // ------------------------------------------------------------------ soundboard

  /** What can be done with a group of buttons. */
  const GROUP_ACTIONS = {
    add(group, [name, which]) {
      const playlist = wanted(name);
      return playlist ? addButtons(group, playlist, which) : null;
    },
    remove(group, [number]) {
      const buttons = groupButtons(group);
      buttons.splice((clampNumber(number, 1, buttons.length + 1) || 0) - 1, 1);
      group.buttons = buttons.map(({ playlist, sound }) => ({ playlist, sound }));
      return { ok: true };
    },
    name(group, words) {
      group.name = cleanName(words.join(' '), MAX_NAME) || group.name;
      return { ok: true };
    },
  };

  function deleteGroup(group, answer) {
    if (answer === 'yes') {
      const s = getState();
      s.groups = s.groups.filter((g) => g !== group);
    }
    sendBoard(updateBoard());
  }

  function pickSounds(group, name) {
    const playlist = wanted(name);
    if (playlist) {
      askSounds(group, playlist);
    }
  }

  function doBoard([first, action, ...rest]) {
    if (first === 'new') {
      const result = createGroup([action, ...rest].join(' '));
      if (check(result)) {
        sendGroup(result.group);
      }
      return;
    }
    const group = findGroup(first);
    if (!first) {
      sendBoard(updateBoard());
    } else if (!group) {
      refuse('noGroup');
    } else if (action === 'delete') {
      deleteGroup(group, rest[0]);
    } else if (action === 'from') {
      pickSounds(group, rest[0]);
    } else if (Object.hasOwn(GROUP_ACTIONS, action || '')) {
      const result = GROUP_ACTIONS[action](group, rest);
      if (result && check(result)) {
        sendGroup(group);
      }
    } else {
      sendGroup(group);
    }
  }

  // ------------------------------------------------------------------ moving to another game

  function doImport() {
    importAll(({ handout, report }) => {
      if (report) {
        refresh(true);
        schedulePanel();
        scheduleBoard();
      }
      sendImport(handout, report);
    });
  }

  // ------------------------------------------------------------------ triggers

  function askTrigger([type, name]) {
    const playlist = name ? wanted(name) : null;
    if (name && !playlist) {
      return;
    }
    if (!TRIGGERS.includes(type)) {
      askKind(playlist?.id);
    } else if (playlist) {
      askChoices(type, playlist);
    } else {
      askPlaylist(type);
    }
  }

  function doTrigger([first, ...rest], msg) {
    if (first === 'new') {
      askTrigger(rest);
      return;
    }
    const context = contextOf(msg);
    if (first === 'add') {
      const [type, name, ...params] = rest;
      const playlist = wanted(name);
      const result = playlist && addTrigger(type, playlist, readParams(params.join(' ')), context);
      if (result && check(result)) {
        refresh();
        sendTrigger(result.trigger);
      }
      return;
    }
    const trigger = findTrigger(first);
    const [field, value, then] = rest;
    if (!trigger) {
      refuse('noTrigger');
    } else if (field === 'test') {
      const playlist = findPlaylist(trigger.playlist);
      doPlay([playlist?.id]);
    } else if (field === 'delete') {
      stopWhere((e) => e.loop && e.playlist === trigger.playlist, true);
      const place = getState().triggers.indexOf(trigger);
      deleteTrigger(trigger);
      refresh();
      sendTriggers(place);
    } else if (!field || check(changeTrigger(trigger, field, value, context))) {
      refresh();
      if (then === 'list') {
        sendTriggers(getState().triggers.indexOf(trigger));
      } else {
        sendTrigger(trigger);
      }
    }
  }

  // ------------------------------------------------------------------ settings and players

  function doSet([key, ...rest]) {
    const value = rest.join(' ');
    if (key === 'reset') {
      resetConfig();
    } else if (key && !setConfigValue(key, value).ok) {
      refuse('badSetting', { key: cleanName(key, 40), value: cleanName(value, 40) });
      return;
    }
    updateHelp();
    sendSettingsMenu();
  }

  /** Writes the Help and Soundboard handouts again. */
  function doHandouts() {
    updateHelp(true);
    updateBoard(true);
    sendHelp();
  }

  /** Saves the players' link and sends it to them; with no link, sends it again. */
  function doLink([url]) {
    const s = getState();
    if (url === 'off') {
      s.session = '';
      whisper(null, tr('titles.link'), `<div>${escapeHtml(tr('link.removed'))}</div>`, {
        key: 'link',
      });
      return;
    }
    const session = PLAYER_LINK.exec(url || '')?.[1] || '';
    if (url && !session) {
      refuse('badLink');
      return;
    }
    s.session = session || s.session;
    if (!s.session) {
      refuse('noLink');
      return;
    }
    const address = `https://app.syrinscape.com/${s.session}/player/`;
    const open = lineLink(address, tr('link.open'));
    sendLink(s.session, rich('link.join').replace('{open}', open));
  }

  // ------------------------------------------------------------------ the extension

  function onFail([number, index, code]) {
    const item = sentItem(Number(number), Number(index));
    if (!item || code === 'replaced') {
      return;
    }
    if (item.action === 'play') {
      forget(item.type, item.ref);
    }
    const reason = cleanName(code, 40) || 'unknown';
    const known = tr(`failures.${reason}`);
    const why = known.startsWith('failures.') ? tr('failures.other', { reason }) : known;
    const source = tr(`sources.${item.type || 'syrinscape'}`);
    const what = `${source} ${item.ref || ''}`.trim();
    getState().notices.lastProblem = `${what}: ${why}`;
    whisperError(null, `${what}: ${why}`);
  }

  const FROM_EXTENSION = {
    hello([version]) {
      const isNew = !isConnected();
      getState().notices.extensionSeen = true;
      setConnected(true, cleanName(version, 20));
      sendCue([{ action: 'ready' }]);
      if (isNew) {
        extensionConnected();
      } else {
        schedulePanel(true);
      }
    },
    bye: () => setConnected(false),
    done: () => {},
    fail: onFail,
    ended: ([source, ref]) => forget(source, ref),
    data: () => schedulePanel(true),
    // The GM has moved the panel's volume slider, which works without this Mod.
    level([raw]) {
      getState().volume = clampNumber(raw, 0, 150) ?? getState().volume;
    },
    do: (words, msg) => withoutCards(() => runCommand(words, msg)),
  };

  /** Answers a player's extension, which asks when the game opens. */
  function onJoin(playerId) {
    const { playing, session } = getState();
    sendJoin(whisperTarget(playerId), playing.tube, session);
  }

  // ------------------------------------------------------------------ the command

  const COMMANDS = {
    '': sendMainMenu,
    menu: sendMainMenu,
    help: sendHelp,
    status: sendStatus,
    playlists: ([from]) => sendPlaylists(clampNumber(from, 0, MAX_PLAYLISTS) || 0),
    triggers: ([from]) => sendTriggers(clampNumber(from, 0, MAX_TRIGGERS) || 0),
    play: doPlay,
    stop: doStop,
    auto: () => playAutomatically(),
    stopall: () => stopAll(),
    pause: () => setPaused(true),
    resume: () => setPaused(false),
    volume: doVolume,
    new: doNew,
    playlist: doPlaylist,
    add: doAdd,
    sound: doSound,
    macro: doMacro,
    board: doBoard,
    press: doPress,
    export: () => sendExport(exportAll()),
    import: doImport,
    handouts: doHandouts,
    trigger: doTrigger,
    link: doLink,
    set: doSet,
    settings: doSet,
  };
  // These change what is playing, so the menu is shown again afterwards.
  const SHOWS_MENU = new Set(['auto', 'stopall', 'pause', 'resume']);

  function runCommand([word, ...rest], msg) {
    const name = toText(word).toLowerCase();
    if (!Object.hasOwn(COMMANDS, name)) {
      whisperError(
        null,
        tr('errors.unknownCommand', { command: cleanName(name, 40) }),
        `${COMMAND} help`
      );
      return;
    }
    COMMANDS[name](rest, msg);
    if (SHOWS_MENU.has(name)) {
      sendMainMenu();
    }
    schedulePanel();
    scheduleBoard();
  }

  /**
   * Handles one !scenescore message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleCommand(msg) {
    const words = toText(msg.content).split(/\s+/).slice(1);
    const fromExtension = words[0] === 'ext';
    if (fromExtension && words[1] === 'link') {
      // Players may ask for this, and for the channels below.
      onJoin(msg.playerid);
      return;
    }
    if (fromExtension && words[1] === 'channels') {
      addListener(msg.playerid);
      return;
    }
    if (!isGmOrMod(msg.playerid, API_PLAYER_ID)) {
      // Every extension says hello, as it cannot tell a GM from a player. Only a
      // GM's is answered, and a player must not be sent an error they did not cause.
      if (!fromExtension) {
        whisperError(msg.playerid, tr('errors.gmOnly'));
      }
      return;
    }
    if (!fromExtension) {
      runCommand(words, msg);
    } else if (Object.hasOwn(FROM_EXTENSION, words[1])) {
      FROM_EXTENSION[words[1]](words.slice(2), msg);
      schedulePanel();
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // every Mod: off by default.

  /** Builds a start-up card's body: a line of text and its buttons. */
  function buildBody(key, last) {
    return [
      `<div>${rich(key, { version: SCRIPT_VERSION })}</div>`,
      buildButtonGrid([
        buildButton(tr('buttons.menu'), COMMAND),
        buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
        buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        last,
      ]),
    ];
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on.
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const { notices } = getState();
    if (!notices.installed) {
      notices.installed = true;
      const body = buildBody(
        'welcome.body',
        buildSecondaryButton(tr('buttons.playlists'), `${COMMAND} playlists`)
      );
      const hint = tr('ready.hint', { setting: tr('settings.showReadyMessage.label') });
      whisper(null, SCRIPT_NAME, [...body, buildNote(hint)], { key: 'ready' });
      return 'welcome';
    }
    if (!getConfig().showReadyMessage) {
      return '';
    }
    const hide = buildSecondaryButton(
      tr('buttons.hideReady'),
      `${COMMAND} set showReadyMessage off`
    );
    whisper(null, SCRIPT_NAME, buildBody('ready.body', hide), { key: 'ready' });
    return 'ready';
  }

  // SceneScore: plays Syrinscape, Jukebox and YouTube playlists from what
  // happens in the game. The SceneScore for Roll20 browser extension plays
  // Syrinscape and YouTube; this Mod decides what to play, and when.

  const PARLEY = '!parley';

  let started = false;

  /**
   * Handles every chat message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function onChat(msg) {
    try {
      if (msg.type !== 'api') {
        onTalk(msg);
        return;
      }
      const content = toText(msg.content);
      if (content === COMMAND || content.startsWith(`${COMMAND} `)) {
        handleCommand(msg);
      } else if (content.startsWith(PARLEY)) {
        // Its voices may have changed: there is no event for that.
        scheduleChannels();
      }
    } catch (err) {
      log(`${SCRIPT_NAME}: ${err?.stack || err}`);
      whisperError(null, tr('errors.internal'));
    }
  }

  /** Runs something with a playlist, for another Mod. Returns whether it exists. */
  function withPlaylist(name, action) {
    const playlist = started ? findPlaylist(name) : undefined;
    if (playlist) {
      action(playlist);
    }
    return Boolean(playlist);
  }

  /**
   * Publishes SceneScore's API for other Mods, as soon as the script loads.
   *
   * @returns {void}
   */
  function publishApi() {
    globalThis.SceneScore = Object.freeze({
      version: SCRIPT_VERSION,
      apiVersion: API_VERSION,
      /** Plays a playlist by name or ID. Returns false when there is none. */
      play: (name) => withPlaylist(name, play),
      /** Stops a playlist by name or ID. Returns false when there is none. */
      stop: (name) => withPlaylist(name, stop),
      /** Stops everything. */
      stopAll() {
        if (started) {
          stopAll();
        }
      },
      /** Lists the playlists: id, name and kind. */
      list: () =>
        started ? getState().playlists.map(({ id, name, kind }) => ({ id, name, kind })) : [],
      /** Whether the GM's extension is connected, so Syrinscape can play. */
      isReady: () => isConnected(),
    });
  }

  /**
   * Starts SceneScore once Roll20 is ready.
   *
   * @returns {void}
   */
  function start() {
    if (started) {
      return;
    }
    started = true;
    const { notices } = getState();
    applyGlobalConfig();
    startRun();
    recallListeners();
    // The Parley Mod may start after this one, and only then knows its voices.
    scheduleChannels();
    startConductor();
    startEvents();
    on('chat:message', onChat);
    if (notices.extensionSeen) {
      // Tells an extension that is already open that the sandbox has restarted.
      sendCue([{ action: 'ready' }]);
    }
    updateHelp();
    updateBoard();
    sendStartMessage();
    log(`${SCRIPT_NAME} ${SCRIPT_VERSION} ready: ${COMMAND}`);
  }

  publishApi();
  on('ready', start);
})();
