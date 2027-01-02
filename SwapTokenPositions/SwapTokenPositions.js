/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: SwapTokenPositions
 * Script: SwapTokenPositions.js
 * Version: 2.2.0
 * Built: 2027-01-02T15:41:21.661Z
 */
const SwapTokenPositionsMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'SwapTokenPositions';
  const SCRIPT_VERSION = '2.2.0';
  const SCRIPT_LAST_UPDATED = '2027-01-02T15:41:21.661Z';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'SwapTokenPositions';
  const COMMAND = '!swap-tokens';
  const MACRO_NAME = 'SwapTokens';

  // Handout names: this, then names.help or names.deck in the GM's language.
  const HANDOUT_PREFIX = 'SwapTokenPositions - ';
  // Journal icon (the handouts' avatar) and the icon in chat card headers, in
  // Roll20's file store.
  const HANDOUT_ICON_PATH = '/images/506991623/BH2mS8qE4wD85KEe_iGazQ/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    name: 'MidNiteShadow7',
    profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
    github: 'https://github.com/steverobertsuk',
    thread: 'https://app.roll20.net/forum/permalink/12847872/',
  };
  const HOWTO_VIDEO_URL = 'https://youtu.be/h6vKrvqYICg';

  // Colour palette for chat cards and handouts: the house dark-slate layout
  // shared by MidNiteShadow7's Mods, with SwapTokenPositions' own pink and purple.
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#ff4d6d';
  const COLOR_BUTTON_BG = '#5b21b6';
  const COLOR_BUTTON_TEXT = '#ffffff';
  const COLOR_BUTTON_ALT_BG = '#26303c';
  const COLOR_BUTTON_ALT_BORDER = '#5d7186';
  const COLOR_WARNING_BG = '#fef3c7';
  const COLOR_WARNING_BORDER = '#92400e';
  const COLOR_WARNING_TEXT = '#92400e';
  const COLOR_ERROR_BG = '#fee2e2';
  const COLOR_ERROR_BORDER = '#991b1b';
  const COLOR_ERROR_TEXT = '#991b1b';

  const TIME_MIN = 0;
  const TIME_MAX = 10;
  // How long tokens moved out of sight stay hidden, at least. A player's screen
  // still slides a token to its new place for about 0.85 seconds after a move the
  // player could not see, and would show that if the token came back sooner.
  const HIDDEN_MOVE_MS = 1200;

  const ALLOWED_TRAVEL_FX = [
    'none',
    'beam-magic',
    'beam-acid',
    'beam-charm',
    'beam-fire',
    'beam-frost',
    'beam-holy',
    'beam-death',
    'beam-energy',
    'beam-lightning',
  ];

  const ALLOWED_TRAVEL_MODES = ['normal', 'invisible'];

  const ALLOWED_TOKEN_INPUT_ACCESS_MODES = ['gm-only', 'all-players', 'selected-users'];

  const ALLOWED_POINT_FX = [
    'none',
    'nova-magic',
    'nova-acid',
    'nova-charm',
    'nova-fire',
    'nova-frost',
    'nova-holy',
    'nova-death',
    'burst-magic',
    'burst-acid',
    'burst-charm',
    'burst-fire',
    'burst-frost',
    'burst-holy',
    'burst-death',
    'burst-energy',
    'burst-smoke',
    'explode-magic',
    'explode-acid',
    'explode-charm',
    'explode-fire',
    'explode-frost',
    'explode-holy',
    'explode-death',
    'burn-magic',
    'burn-acid',
    'burn-charm',
    'burn-fire',
    'burn-frost',
    'burn-holy',
    'burn-death',
    'splatter-magic',
    'splatter-acid',
    'splatter-charm',
    'splatter-fire',
    'splatter-frost',
    'splatter-holy',
    'splatter-death',
    'splatter-dark',
    'glow-magic',
    'glow-acid',
    'glow-charm',
    'glow-fire',
    'glow-frost',
    'glow-holy',
    'glow-death',
  ];

  const FX_PRESETS = {
    portal: {
      originFx: 'nova-magic',
      travelFx: 'beam-magic',
      destinationFx: 'burst-holy',
      originTime: 1,
      travelTime: 1,
      destinationTime: 0.5,
      swapDelay: 0.5,
      destinationDelay: 1,
      travelMode: 'normal',
    },
    lightning: {
      originFx: 'none',
      travelFx: 'beam-holy',
      destinationFx: 'burst-holy',
      originTime: 0,
      travelTime: 0.3,
      destinationTime: 0,
      swapDelay: 0,
      destinationDelay: 0.3,
      travelMode: 'normal',
    },
    shadow: {
      originFx: 'burst-smoke',
      travelFx: 'none',
      destinationFx: 'burst-smoke',
      originTime: 0.5,
      travelTime: 0,
      destinationTime: 0,
      swapDelay: 0.5,
      destinationDelay: 0.5,
      travelMode: 'normal',
    },
    fire: {
      originFx: 'explode-fire',
      travelFx: 'none',
      destinationFx: 'explode-fire',
      originTime: 0.5,
      travelTime: 0,
      destinationTime: 0,
      swapDelay: 0.5,
      destinationDelay: 0.5,
      travelMode: 'normal',
    },
    magic: {
      originFx: 'nova-magic',
      travelFx: 'none',
      destinationFx: 'burst-magic',
      originTime: 0.5,
      travelTime: 0,
      destinationTime: 0,
      swapDelay: 0.5,
      destinationDelay: 0.5,
      travelMode: 'normal',
    },
    transport: {
      originFx: 'glow-magic',
      travelFx: 'none',
      destinationFx: 'glow-magic',
      originTime: 0.55,
      travelTime: 0,
      destinationTime: 0,
      swapDelay: 0.15,
      destinationDelay: 0.05,
      travelMode: 'invisible',
    },
    none: {
      originFx: 'none',
      travelFx: 'none',
      destinationFx: 'none',
      originTime: 0,
      travelTime: 0,
      destinationTime: 0,
      swapDelay: 0,
      destinationDelay: 0,
      travelMode: 'normal',
    },
  };

  const ALLOWED_PRESETS = Object.keys(FX_PRESETS);

  // The look and timing of a swap: what presets, options and --save work on.
  const SWAP_DEFAULTS = {
    originFx: 'none',
    originTime: 0,
    travelFx: 'none',
    travelTime: 0,
    travelMode: 'normal',
    swapDelay: 0,
    destinationTime: 0,
    destinationDelay: 0,
    destinationFx: 'none',
  };
  const SWAP_KEYS = Object.keys(SWAP_DEFAULTS);
  const TIME_KEYS = SWAP_KEYS.filter((key) => typeof SWAP_DEFAULTS[key] === 'number');

  // Every setting, in the order the Help handout lists them.
  const DEFAULT_SETTINGS = {
    ...SWAP_DEFAULTS,
    tokenInputAccess: 'gm-only',
    tokenInputUsers: [],
    language: DEFAULT_LOCALE$1,
    // Whisper the ready card at every sandbox start (house pattern: off).
    showReadyMessage: false,
  };

  // The values a setting with a fixed list accepts.
  const SETTING_CHOICES = {
    originFx: ALLOWED_POINT_FX,
    travelFx: ALLOWED_TRAVEL_FX,
    destinationFx: ALLOWED_POINT_FX,
    travelMode: ALLOWED_TRAVEL_MODES,
    tokenInputAccess: ALLOWED_TOKEN_INPUT_ACCESS_MODES,
  };

  // One-Click useroption names and the settings they set.
  const USEROPTIONS = {
    'origin-fx': 'originFx',
    'travel-fx': 'travelFx',
    'destination-fx': 'destinationFx',
    'origin-time': 'originTime',
    'travel-time': 'travelTime',
    'travel-mode': 'travelMode',
    'destination-time': 'destinationTime',
    'swap-delay': 'swapDelay',
    'destination-delay': 'destinationDelay',
    language: 'language',
    showReadyMessage: 'showReadyMessage',
  };

  // Every command, with the key of its description under help.*. Shared by the
  // chat help card and the Help handout; the second list is for the GM.
  const COMMAND_LIST = [
    ['', 'swap'],
    ['--instant', 'instant'],
    [`--preset ${ALLOWED_PRESETS.join('|')}`, 'preset'],
    ['--token1 <name|id> --token2 <name|id>', 'tokens'],
    ['--origin-fx|--travel-fx|--destination-fx <effect>', 'effects'],
    ['--travel-mode normal|invisible', 'mode'],
    [
      '--origin-time|--travel-time|--swap-delay|--destination-time|--destination-delay <0-10>',
      'times',
    ],
    ['--menu', 'menu'],
    ['--help', 'help'],
  ];
  const GM_COMMAND_LIST = [
    ['--save <options>', 'save'],
    ['--show-settings | --set <setting> <value>', 'settings'],
    ['--check-settings', 'check'],
    ['--reset-settings', 'reset'],
    ['--install-macro', 'macro'],
    ['--token-input-access gm-only|all-players|selected-users', 'access'],
    ['--token-input-users|--token-input-users-remove <name|id,...>', 'users'],
    ['--rebuild-handouts', 'journal'],
  ];

  const FLAG_HELP = /--help\b/i;
  const FLAG_SHOW_SETTINGS = /--show-settings\b/i;
  const FLAG_CHECK_SETTINGS = /--check-settings\b/i;
  const FLAG_RESET_SETTINGS = /--reset-settings\b/i;
  const FLAG_MENU = /--menu\b/i;
  const FLAG_SETTINGS = /--settings\b/i;
  const FLAG_SET = /--set(?![\w-])/i;
  const FLAG_REBUILD = /--rebuild-handouts\b/i;
  const FLAG_SAVE = /--save\b/i;
  const FLAG_INSTALL_MACRO = /--install-macro\b/i;

  const FLAG_INSTANT = /--instant\b/i;
  const FLAG_PRESET = /--preset\b/i;
  const FLAG_ORIGIN_FX = /--origin-fx\b/i;
  const FLAG_TRAVEL_FX = /--travel-fx\b/i;
  const FLAG_DESTINATION_FX = /--destination-fx\b/i;
  const FLAG_ORIGIN_TIME = /--origin-time\b/i;
  const FLAG_TRAVEL_TIME = /--travel-time\b/i;
  const FLAG_TRAVEL_MODE = /--travel-mode\b/i;
  const FLAG_DESTINATION_TIME = /--destination-time\b/i;
  const FLAG_SWAP_DELAY = /--swap-delay\b/i;
  const FLAG_DESTINATION_DELAY = /--destination-delay\b/i;

  const FLAG_LEGACY_BEAM_FX = /--beam-fx\b/i;
  const FLAG_LEGACY_BURST_FX = /--burst-fx\b/i;
  const FLAG_LEGACY_DURATION = /--duration\b/i;
  const FLAG_LEGACY_MODE = /--mode\b/i;

  const FLAG_TOKEN1 = /--token1\b/i;
  const FLAG_TOKEN2 = /--token2\b/i;

  const FLAG_TOKEN_INPUT_ACCESS = /--token-input-access\b/i;
  const FLAG_TOKEN_INPUT_USERS_REMOVE = /--token-input-users-remove\b/i;
  // Negative lookahead prevents matching --token-input-users-remove.
  const FLAG_TOKEN_INPUT_USERS = /--token-input-users(?!-)/i;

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

  const CHAT_ENTITIES = {
    '[': '&#91;',
    ']': '&#93;',
    '{': '&#123;',
    '}': '&#125;',
    '@': '&#64;',
    '%': '&#37;',
    '?': '&#63;',
  };

  /**
   * Escapes text for a chat message, so a name holding chat syntax such as
   * [[1d6]] or @{target|hp} is shown as written instead of being run.
   *
   * @param {*} text Text to escape.
   * @returns {string} Escaped text.
   */
  function escapeForChat(text) {
    return escapeHtml(text).replaceAll(/[[\]{}@%?]/g, (c) => CHAT_ENTITIES[c]);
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
   * Parses a number of seconds within a range.
   *
   * @param {*} raw Raw input.
   * @param {number} min Smallest allowed value.
   * @param {number} max Largest allowed value.
   * @returns {number|null} The number, or null when it is not one or is out of range.
   */
  function parseSeconds(raw, min, max) {
    const text = toText(raw);
    const value = /^(\d+(\.\d*)?|\.\d+)$/.test(text) ? Number(text) : Number.NaN;
    return value >= min && value <= max ? value : null;
  }

  // Aligned buttons (house rule, 2026-12-09; Blood and Honor's method): every
  // button in a grid or a column of label/button rows has the same width and
  // height and lines up with its neighbours.
  //
  // - Each button is a one-cell table of a set height, inside a cell of a fixed
  //   width: the inner cell draws the button (background, border) and the link
  //   fills it, so a row made taller by a wrapped label does not stretch it.
  // - Long labels wrap inside the fixed width and are never cut short.
  // - The height is guessed from the longest label, using Roll20's measured
  //   font widths and wrapping by word, and is worked out once for the whole
  //   card or handout: each grid marks the height it needs, and
  //   unifyButtonHeights gives every button the tallest of those marks.
  // - Every table and cell sets border:none, because Roll20's handout styles
  //   draw a frame round tables.
  //
  // Works on any <a href="…" style="…">…</a> made by chat.js or journals.js.

  // Style properties that make up a button's look and stay on its cell.
  const LOOK_PROPS = new Set([
    'background',
    'background-color',
    'background-image',
    'border',
    'border-radius',
  ]);
  // Style properties the link keeps (text).
  const TEXT_PROPS = new Set(['color', 'font-size', 'font-weight']);

  // Line height of a button's text, and the room its padding takes, in em.
  const LINE_EM = 1.3;
  const PADDING_EM = 0.6;

  // Usable width of a chat card's body, in pixels; the border and padding
  // round a button's text; and the room a flag before the label takes.
  const CHAT_BODY_PX = 250;
  const TEXT_INSET_PX = 14;
  const IMAGE_PX = 16;

  // Marks a button height until unifyButtonHeights settles it for the card.
  const HEIGHT_MARK_RE = /height:\{\{button-height:([\d.]+)\}\}em/g;

  const ANCHOR_RE = /^<a href="([^"]*)" style="([^"]*)">([\s\S]*)<\/a>$/;

  const TABLE_STYLE = 'width:100%;table-layout:fixed;border-collapse:separate;border:none';
  const INNER_TABLE_STYLE = `${TABLE_STYLE};border-spacing:0;margin:0`;

  /**
   * Splits a button made by buildButton (or a handout button) into its parts.
   *
   * @param {string} html Button HTML.
   * @returns {{href: string, look: string, text: string, inner: string}|null} Parts, or null
   *   when the HTML is not a single styled link.
   */
  function parseButton(html) {
    const match = ANCHOR_RE.exec(String(html).trim());
    if (!match) {
      return null;
    }
    const [, href, style, inner] = match;
    const look = [];
    const text = [];
    for (const declaration of style.split(';')) {
      const colon = declaration.indexOf(':');
      if (colon < 0) {
        continue;
      }
      const prop = declaration.slice(0, colon).trim().toLowerCase();
      if (LOOK_PROPS.has(prop)) {
        look.push(declaration.trim());
      } else if (TEXT_PROPS.has(prop)) {
        text.push(declaration.trim());
      }
    }
    return { href, look: look.join(';'), text: text.join(';'), inner };
  }

  /**
   * Returns the text a button's label shows (tags dropped, entities as one
   * character).
   *
   * @param {string} inner Label HTML.
   * @returns {string} Visible text.
   */
  function visibleText(inner) {
    // Drops tags by scanning, not with a regular expression, so the time stays linear.
    let text = '';
    let inTag = false;
    for (const c of String(inner)) {
      if (c === '<') {
        inTag = true;
      } else if (c === '>' && inTag) {
        inTag = false;
      } else if (!inTag) {
        text += c;
      }
    }
    return text.replaceAll(/&[#\w]+;/g, '_');
  }

  /**
   * Guesses a character's width in pixels in a button (Roll20's Proxima Nova
   * at the buttons' size, measured in the browser and rounded up a little).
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
    if (/[mwMWOQ%≤✕@×☐☑]/.test(c)) {
      return 10.5;
    }
    if (/[A-Z]/.test(c)) {
      return 8.8;
    }
    return 7.2;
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
    for (const word of String(text).split(/\s+/)) {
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
   * longer than that still breaks. Same method as DeathTracker's.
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
   * @param {string} inner Label HTML.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Text width in pixels.
   */
  function textRoom(inner, widthPx) {
    const room = Math.max(20, widthPx - TEXT_INSET_PX);
    return /<img\b/.test(inner) ? room - IMAGE_PX : room;
  }

  /**
   * Guesses how many lines a label takes in a text area `room` pixels wide,
   * wrapping between words as the browser does (and inside a word that is
   * longer than a line).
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
    for (const word of String(text).split(/\s+/).filter(Boolean)) {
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
   * Returns the height, in em, that fits the longest of some labels.
   *
   * @param {string[]} inners Label HTML.
   * @param {number} widthPx Button width in pixels.
   * @returns {number} Height in em.
   */
  function commonHeight(inners, widthPx) {
    const lines = Math.max(
      1,
      ...inners.map((inner) => textLines(visibleText(inner), textRoom(inner, widthPx)))
    );
    return Math.round((lines * LINE_EM * 0.9 + PADDING_EM) * 100) / 100;
  }

  /**
   * Builds one button: a cell of a fixed width holding a one-cell table of a
   * set height, which draws the button.
   *
   * @param {string} html Button HTML.
   * @param {{height: number, px: number}} size Height in em, and width in pixels (to fit the label).
   * @param {string} [width=''] Width of the outer cell.
   * @param {string} [attrs=''] More attributes for the outer cell (colspan).
   * @returns {string} HTML <td>.
   */
  function buttonCell(html, { height, px }, width = '', attrs = '') {
    const outer = [
      'padding:0',
      'border:none',
      'vertical-align:middle',
      width ? `width:${width}` : '',
    ]
      .filter(Boolean)
      .join(';');
    const parts = parseButton(html);
    if (!parts) {
      return `<td${attrs} style="${outer}">${html}</td>`;
    }
    const scale = labelScale(visibleText(parts.inner), textRoom(parts.inner, px));
    const cell = [
      parts.look,
      'padding:0',
      'text-align:center',
      'vertical-align:middle',
      `height:{{button-height:${height}}}em`,
    ]
      .filter(Boolean)
      .join(';');
    // Roll20's chat styles draw their own button on a link; the cell draws it here.
    const link = [
      'background:transparent',
      'border:none',
      'display:block',
      'padding:2px 6px',
      'text-decoration:none',
      `line-height:${LINE_EM}`,
      'white-space:normal',
      'overflow-wrap:anywhere',
      scaledText(parts.text, scale),
    ]
      .filter(Boolean)
      .join(';');
    return [
      `<td${attrs} style="${outer}">`,
      `<table style="${INNER_TABLE_STYLE}"><tr>`,
      `<td style="${cell}"><a href="${parts.href}" style="${link}">${parts.inner}</a></td>`,
      '</tr></table></td>',
    ].join('');
  }

  /**
   * Shrinks a link's text style by a scale.
   *
   * @param {string} text Text declarations (color, font-size, font-weight).
   * @param {number} scale Scale, 1 to leave them alone.
   * @returns {string} Declarations.
   */
  function scaledText(text, scale) {
    if (scale === 1) {
      return text;
    }
    const size = /font-size:\s*([\d.]+)em/.exec(text);
    const em = ((size ? Number(size[1]) : 1) * scale).toFixed(2);
    const rest = text
      .split(';')
      .filter((d) => d && !/^\s*font-size/.test(d))
      .join(';');
    return [rest, `font-size:${em}em`].filter(Boolean).join(';');
  }

  /**
   * Gives every button in a card or handout one height, the tallest any of its
   * grids or rows needs. Call it once on the finished card or handout.
   *
   * @param {string} html Card or handout HTML.
   * @returns {string} HTML with every button height settled.
   */
  function unifyButtonHeights(html) {
    const marks = [...String(html).matchAll(HEIGHT_MARK_RE)].map((m) => Number(m[1]));
    if (marks.length === 0) {
      return html;
    }
    const height = Math.max(...marks);
    return String(html).replaceAll(HEIGHT_MARK_RE, `height:${height}em`);
  }

  /**
   * Lays buttons out in equal columns, all the same height; a button left over
   * on the last row takes the whole row.
   *
   * @param {string[]} buttons Button HTML; empty items are skipped.
   * @param {object} [options] Options.
   * @param {number} [options.columns=2] Buttons per row.
   * @param {number} [options.widthPx=CHAT_BODY_PX] Width the grid has, to work out the height.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function alignedGrid(buttons, { columns = 2, widthPx = CHAT_BODY_PX } = {}) {
    const list = buttons.filter(Boolean);
    if (list.length === 0) {
      return '';
    }
    const height = commonHeight(
      list.map((b) => parseButton(b)?.inner ?? ''),
      widthPx / columns
    );
    const width = `${(100 / columns).toFixed(2)}%`;
    const rows = [];
    for (let i = 0; i < list.length; i += columns) {
      const row = list.slice(i, i + columns);
      if (row.length === 1 && columns > 1) {
        const span = ` colspan="${columns}"`;
        rows.push(`<tr>${buttonCell(row[0], { height, px: widthPx }, '', span)}</tr>`);
        continue;
      }
      // A short last row keeps the grid's columns: empty cells fill it out.
      const filler = `<td style="width:${width};border:none"></td>`.repeat(columns - row.length);
      rows.push(
        `<tr>${row.map((b) => buttonCell(b, { height, px: widthPx / columns }, width)).join('')}${filler}</tr>`
      );
    }
    return `<table style="${TABLE_STYLE};border-spacing:3px;margin:1px 0">${rows.join('')}</table>`;
  }

  /**
   * Builds label/button rows in one table: every button has the same width,
   * the same right edge and the same height; a long value wraps inside it, and
   * a long label makes its row taller without stretching the button.
   *
   * @param {Array<[string, string]>} rows Label text (escaped here) and button HTML.
   * @param {object} [options] Options.
   * @param {number} [options.buttonPx=110] Width of the button column, in pixels.
   * @param {string} [options.labelStyle=''] CSS for the labels.
   * @returns {string} HTML table, or an empty string when there are no rows.
   */
  function alignedRows(rows, { buttonPx = 110, labelStyle = '' } = {}) {
    if (rows.length === 0) {
      return '';
    }
    const height = commonHeight(
      rows.map(([, b]) => parseButton(b)?.inner ?? ''),
      buttonPx
    );
    const body = rows
      .map(
        ([label, button]) =>
          `<tr><td style="vertical-align:middle;padding:0 6px 0 0;border:none;${labelStyle}">${escapeHtml(label)}</td>` +
          buttonCell(button, { height, px: buttonPx }, `${buttonPx}px`) +
          '</tr>'
      )
      .join('');
    return `<table style="${TABLE_STYLE};border-spacing:0 3px;margin:1px 0">${body}</table>`;
  }

  var localeAf = {
    names: {
      help: 'Hulp',
      deck: 'Opdragpaneel',
    },
    titles: {
      settings: 'SwapTokenPositions-instellings',
      help: 'SwapTokenPositions-hulp',
      override: 'Net hierdie ruil',
    },
    ready: {
      body: 'SwapTokenPositions {version} is gereed.',
      hint: 'Skakel "{setting}" in Instellings aan as jy elke keer wanneer die API-sandbox begin ’n kort gereedkaart wil sien.',
    },
    menu: {
      on: 'Aan',
      off: 'Af',
      handouts: 'Volledige hulp in die uitdeelstukke:',
      swapTitle: 'Ruil twee tokens om',
      swapHint: 'Kies twee tokens op dieselfde bladsy en druk dan ’n knoppie.',
      look: 'Hoe ’n ruil lyk',
      access: 'Ruil volgens naam of ID',
      general: 'Algemeen',
    },
    values: {
      visible: 'Sigbaar',
      hidden: 'Versteek',
      gmOnly: 'Net die GM',
      allPlayers: 'Alle spelers',
      chosenPlayers: 'Gekose spelers',
      nobody: 'Niemand',
      none: 'Geen',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Kieslys',
      settings: 'Instellings',
      help: 'Hulp',
      resetSettings: 'Stel instellings terug',
      rebuild: 'Bou uitdeelstukke weer',
      hideReady: 'Versteek by laai',
      swap: 'Ruil om',
      instant: 'Ruil dadelik om',
      installMacro: 'Skep makro',
      checkSettings: 'Kontroleer instellings',
      savePreset: 'Gebruik ’n voorinstelling',
    },
    presets: {
      portal: 'Portaal',
      lightning: 'Weerlig',
      shadow: 'Skaduwee',
      fire: 'Vuur',
      magic: 'Magie',
      transport: 'Vervoerder',
      none: 'Geen effekte',
    },
    queries: {
      preset: 'Voorinstelling',
      seconds: 'Sekondes (0 tot 10)',
      players: 'Spelername met kommas tussenin',
    },
    settings: {
      language: 'Taal',
      showReadyMessage: 'Wys die gereedkaart by laai',
      originFx: 'Begin-effek',
      originTime: 'Wag ná die begin-effek',
      travelFx: 'Reiseffek',
      travelTime: 'Reistyd',
      travelMode: 'Tokens onderweg',
      swapDelay: 'Wag voor die ruil',
      destinationTime: 'Wag voor die aankoms-effek',
      destinationDelay: 'Ekstra wag voor die aankoms-effek',
      destinationFx: 'Aankoms-effek',
      tokenInputAccess: 'Wie volgens naam of ID mag ruil',
      tokenInputUsers: 'Gekose spelers',
    },
    messages: {
      settingChanged: 'Die instelling "{key}" is nou {value}.',
      handoutsRebuilt: 'Die "Hulp"- en "Opdragpaneel"-uitdeelstukke is herbou.',
      welcome:
        'Kies twee tokens op dieselfde bladsy en maak die kieslys oop om hulle om te ruil, met of sonder effekte.',
      swapped: '{first} en {second} het plekke geruil.',
      unnamed: 'Token nommer {number}',
      saved: 'Gestoor. Elke ruil lyk nou so.',
      settingsReset: 'Die instellings is terug op hul verstekwaardes.',
      settingsValid: 'Alle instellings is geldig.',
      macroInstalled: 'Die makro {macro} is gereed en alle spelers kan dit sien.',
      usersAllowed: 'Spelers wat volgens naam of ID mag ruil: {players}.',
      usersRemoved: 'Van die lys verwyder: {players}.',
      usersEmpty: 'Die lys is leeg, so net die GM kan volgens naam of ID ruil.',
      deprecated: '{old} is ’n ou opsie. Gebruik eerder {new}.',
    },
    errors: {
      unexpected: 'Iets het verkeerd geloop: {message}',
      badSetting: 'Onbekende instelling "{key}". Instellings: {settings}',
      badValue: '"{value}" is nie ’n waarde wat {key} aanvaar nie.',
      noPermission: 'Net die GM kan dit doen.',
      selectTwo: 'Kies presies twee tokens. Nou gekies: {count}.',
      tokenGone: 'Ten minste een van die gekose tokens is nie gevind nie.',
      samePage: 'Albei tokens moet op dieselfde bladsy wees.',
      sameToken: 'Kies twee verskillende tokens.',
      cancelled: 'Ruil gekanselleer: ten minste een van die tokens is nie meer daar nie.',
      failed: 'Die tokens kon nie omgeruil word nie.',
      needBoth: 'Gee ’n naam of ID vir beide --token1 en --token2.',
      notAllowed: 'Jy mag nie tokens volgens naam of ID ruil nie. Vra die GM.',
      unknownToken: 'Daar is geen token met die naam of ID "{name}" op hierdie bladsy nie.',
      manyTokens: 'Verskeie tokens se naam is "{name}". Gebruik eerder die token-ID.',
      needPlayers: 'Gee ten minste een spelernaam of ID.',
      unknownPlayer: 'Daar is geen speler met die naam of ID "{name}" nie.',
      manyPlayers: 'Verskeie spelers se naam is "{name}". Gebruik eerder die speler-ID.',
      macroExists: 'Daar is reeds ’n makro met die naam {macro}.',
      invalid: '"{value}" werk nie met {option} nie. Gebruik een van hierdie: {choices}',
      range: '{option} het ’n getal sekondes van {min} tot {max} nodig.',
      notSaved: 'Niks is gestoor nie, want ’n opsie was nie geldig nie.',
      nothingToSave: 'Voeg by wat gestoor moet word, soos --preset portal.',
      badSettings:
        'Hierdie instellings is nie geldig nie: {settings}. Stel die instellings terug om dit reg te maak.',
    },
    help: {
      settings: 'Wys of verander die instellings.',
      reset: 'Stel die instellings terug na hul verstekwaardes.',
      journal: 'Bou die "Hulp"- en "Opdragpaneel"-uitdeelstukke weer.',
      help: 'Wys hierdie lys.',
      swap: 'Ruil die twee gekose tokens om.',
      instant: 'Ruil dadelik om, sonder effekte of wagtyd.',
      preset: 'Gebruik ’n voorinstelling vir hierdie ruil.',
      tokens:
        'Ruil twee tokens om sonder om hulle te kies. Sit name met spasies tussen aanhalingstekens.',
      effects: 'Kies ’n effek vir hierdie ruil.',
      mode: 'Wys of versteek die tokens onderweg.',
      times: 'Stel hoeveel sekondes elke stap van hierdie ruil duur.',
      menu: 'Maak die kieslys oop.',
      save: 'Stoor hierdie opsies vir elke ruil. Jy hoef nie tokens te kies nie.',
      check: 'Kontroleer die gestoorde instellings.',
      macro: 'Skep ’n SwapTokens-makro vir almal.',
      access: 'Kies wie tokens volgens naam of ID mag ruil.',
      users: 'Kies watter spelers volgens naam of ID mag ruil, of haal van hulle van die lys af.',
    },
    deck: {
      footer: 'Volledige instruksies is in die "{help}"-uitdeelstuk.',
      setupTitle: 'Opstelling',
      setupDesc: 'Die kieslys, die instellings en gereedskap vir die GM.',
    },
    handout: {
      versionLabel: 'Weergawe',
      footer: 'Knoppies vir elke aksie is in die "{deck}"-uitdeelstuk.',
      overview: {
        heading: 'Oorsig',
        body: 'SwapTokenPositions laat twee tokens met een opdrag plekke ruil. Dit kan effekte wys terwyl hulle ruil, en spelers kan dit ook gebruik.',
      },
      quickStart: {
        heading: 'Vinnige begin',
        steps: [
          'Kies twee tokens op dieselfde bladsy.',
          'Maak die kieslys oop met !swap-tokens --menu en druk ’n knoppie.',
          'Om te kies hoe elke ruil lyk, maak Instellings oop of stoor ’n voorinstelling.',
        ],
      },
      commands: {
        heading: 'Opdragte',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        intro: 'Verander hierdie op die Instellings-kaart of met --set <setting> <value>.',
        colKey: 'Instelling',
        colDesc: 'Wat dit doen',
      },
      troubleshooting: {
        heading: 'Probleemoplossing',
        points: [
          '’n Naam werk nie: twee tokens deel dit, of die token is op ’n ander bladsy. Gebruik die ID.',
          'Die ruil is stadig: die gestoorde wagtye tel op. Gebruik "Ruil dadelik om" of maak hulle korter in Instellings.',
        ],
      },
      languages: {
        heading: 'Tale',
        body: 'Kies ’n taal op die Instellings-kaart, met --set language <code>, of in die Mod-instellings.',
        colLanguage: 'Taal',
        colNative: 'Eie naam',
        colCode: 'Kode',
        switch: 'Klik op ’n kode om na daardie taal oor te skakel.',
      },
      credits: {
        heading: 'Erkennings',
        thread: 'Forumdraad',
        support:
          'Het jy ’n probleem gevind of ’n idee? Plaas dit op die forumdraad of open ’n probleemverslag op GitHub.',
        author: 'Gemaak deur',
      },
      subtitle: 'Twee tokens ruil plekke, met effekte',
      stages: {
        heading: 'Die stappe van ’n ruil',
        points: [
          'Begin: ’n effek waar albei tokens begin, dan ’n wagtyd.',
          'Reis: ’n straal tussen die tokens terwyl hulle beweeg of versteek is.',
          'Ruil: die tokens neem mekaar se plekke in.',
          'Aankoms: ’n effek waar albei tokens aankom.',
        ],
      },
      presets: {
        heading: 'Voorinstellings',
        intro: 'Opsies wat jy by ’n voorinstelling voeg, vervang sy eie waardes.',
        colName: 'Naam',
        rows: {
          portal: '’n Uitbarsting van magie, ’n straal en dan ’n heilige uitbarsting.',
          lightning: '’n Vinnige straal en ’n uitbarsting.',
          shadow: 'Rook aan albei kante.',
          fire: 'Ontploffings aan albei kante.',
          magic: 'Magie aan albei kante.',
          transport: 'Die tokens glinster, verdwyn en verskyn op hul nuwe plekke.',
          none: 'Die tokens ruil dadelik om.',
        },
      },
      names: {
        points: [
          'Name word gesoek op die bladsy waar die spelers is. ID’s werk op enige bladsy.',
          'Aanvanklik mag net die GM dit doen. In Instellings kan die GM dit vir alle of gekose spelers toelaat.',
        ],
      },
      upgrading: {
        heading: 'Ou opsies',
        intro: 'Opsies uit weergawe 1 werk steeds, met ’n herinnering.',
        colOld: 'Oud',
        colNew: 'Nuut',
      },
    },
  };

  var localeCa = {
    names: {
      help: 'Ajuda',
      deck: 'Tauler d’ordres',
    },
    titles: {
      settings: 'Opcions del SwapTokenPositions',
      help: 'Ajuda del SwapTokenPositions',
      override: 'Només aquest intercanvi',
    },
    ready: {
      body: 'SwapTokenPositions {version} està a punt.',
      hint: "Per veure una targeta breu cada vegada que s'inicia el sandbox de l'API, activa «{setting}» a Opcions.",
    },
    menu: {
      on: 'Activat',
      off: 'Desactivat',
      handouts: 'Ajuda completa als documents:',
      swapTitle: 'Intercanvia dues fitxes',
      swapHint: 'Selecciona dues fitxes de la mateixa pàgina i prem un botó.',
      look: 'Aspecte de l’intercanvi',
      access: 'Intercanviar per nom o ID',
      general: 'General',
    },
    values: {
      visible: 'Visibles',
      hidden: 'Amagades',
      gmOnly: 'Només el DJ',
      allPlayers: 'Tots els jugadors',
      chosenPlayers: 'Jugadors triats',
      nobody: 'Ningú',
      none: 'Cap',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menú',
      settings: 'Opcions',
      help: 'Ajuda',
      resetSettings: 'Restableix les opcions',
      rebuild: 'Refés els documents',
      hideReady: 'Amaga en carregar',
      swap: 'Intercanvia',
      instant: 'Intercanvi immediat',
      installMacro: 'Crea la macro',
      checkSettings: 'Comprova les opcions',
      savePreset: 'Fes servir un preajust',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Llamp',
      shadow: 'Ombra',
      fire: 'Foc',
      magic: 'Màgia',
      transport: 'Transportador',
      none: 'Sense efectes',
    },
    queries: {
      preset: 'Preajust',
      seconds: 'Segons (de 0 a 10)',
      players: 'Noms de jugadors separats per comes',
    },
    settings: {
      language: 'Idioma',
      showReadyMessage: 'Mostra el missatge de preparat en carregar',
      originFx: 'Efecte de sortida',
      originTime: 'Espera després de l’efecte de sortida',
      travelFx: 'Efecte de viatge',
      travelTime: 'Durada del viatge',
      travelMode: 'Fitxes durant el viatge',
      swapDelay: 'Espera abans de l’intercanvi',
      destinationTime: 'Espera abans de l’efecte d’arribada',
      destinationDelay: 'Espera addicional abans de l’efecte d’arribada',
      destinationFx: 'Efecte d’arribada',
      tokenInputAccess: 'Qui pot intercanviar per nom o ID',
      tokenInputUsers: 'Jugadors triats',
    },
    messages: {
      settingChanged: '«{key}» passa a {value}.',
      handoutsRebuilt: 'S’han refet els documents Ajuda i Tauler d’ordres.',
      welcome:
        'Selecciona dues fitxes de la mateixa pàgina i obre el menú per intercanviar-les, amb efectes o sense.',
      swapped: '{first} i {second} han canviat de lloc.',
      unnamed: 'Fitxa {number}',
      saved: 'Desat. Ara tots els intercanvis seran així.',
      settingsReset: 'Les opcions tornen a ser les predeterminades.',
      settingsValid: 'Totes les opcions són vàlides.',
      macroInstalled: 'La macro {macro} està a punt i tots els jugadors la poden veure.',
      usersAllowed: 'Jugadors que poden intercanviar per nom o ID: {players}.',
      usersRemoved: 'Trets de la llista: {players}.',
      usersEmpty: 'La llista és buida, així que només el DJ pot intercanviar per nom o ID.',
      deprecated: '{old} és una opció antiga. Fes servir {new}.',
    },
    errors: {
      unexpected: 'Alguna cosa ha fallat: {message}',
      badSetting: 'Opció desconeguda "{key}". Opcions: {settings}',
      badValue: '"{value}" no és un valor que {key} accepti.',
      noPermission: 'Això només ho pot fer el DJ.',
      selectTwo: 'Selecciona exactament dues fitxes. Seleccionades ara: {count}.',
      tokenGone: 'No s’ha trobat alguna de les fitxes seleccionades.',
      samePage: 'Les dues fitxes han de ser a la mateixa pàgina.',
      sameToken: 'Tria dues fitxes diferents.',
      cancelled: 'Intercanvi cancel·lat: alguna de les fitxes ja no hi és.',
      failed: 'No s’han pogut intercanviar les fitxes.',
      needBoth: 'Indica un nom o ID tant per a --token1 com per a --token2.',
      notAllowed: 'No pots intercanviar fitxes per nom o ID. Demana-ho al DJ.',
      unknownToken: 'No hi ha cap fitxa amb el nom o ID «{name}» en aquesta pàgina.',
      manyTokens: 'Hi ha diverses fitxes que es diuen «{name}». Fes servir l’ID de la fitxa.',
      needPlayers: 'Indica almenys un nom o ID de jugador.',
      unknownPlayer: 'No hi ha cap jugador amb el nom o ID «{name}».',
      manyPlayers: 'Hi ha diversos jugadors que es diuen «{name}». Fes servir l’ID del jugador.',
      macroExists: 'Ja hi ha una macro que es diu {macro}.',
      invalid: '«{value}» no serveix per a {option}. Fes servir una d’aquestes opcions: {choices}',
      range: '{option} necessita un nombre de segons entre {min} i {max}.',
      notSaved: 'No s’ha desat res, perquè una opció no era vàlida.',
      nothingToSave: 'Afegeix el que vulguis desar, per exemple --preset portal.',
      badSettings:
        'Aquestes opcions no són vàlides: {settings}. Restableix les opcions per corregir-les.',
    },
    help: {
      settings: 'Mostra o canvia les opcions.',
      reset: 'Torna les opcions als valors predeterminats.',
      journal: 'Refà els documents Ajuda i Tauler d’ordres.',
      help: 'Mostra aquesta llista.',
      swap: 'Intercanvia les dues fitxes seleccionades.',
      instant: 'Intercanvia a l’instant, sense efectes ni esperes.',
      preset: 'Fa servir un preajust per a aquest intercanvi.',
      tokens:
        'Intercanvia dues fitxes sense seleccionar-les. Posa entre cometes els noms amb espais.',
      effects: 'Tria un efecte per a aquest intercanvi.',
      mode: 'Mostra o amaga les fitxes mentre viatgen.',
      times: 'Ajusta quants segons dura cada pas d’aquest intercanvi.',
      menu: 'Obre el menú.',
      save: 'Desa aquestes opcions per a tots els intercanvis. No cal seleccionar fitxes.',
      check: 'Comprova les opcions desades.',
      macro: 'Crea una macro SwapTokens per a tothom.',
      access: 'Tria qui pot intercanviar fitxes per nom o ID.',
      users: 'Tria quins jugadors poden intercanviar per nom o ID, o en treu de la llista.',
    },
    deck: {
      footer: 'Les instruccions completes són al document {help}.',
      setupTitle: 'Preparació',
      setupDesc: 'El menú, les opcions i les eines del DJ.',
    },
    handout: {
      versionLabel: 'Versió',
      footer: 'Els botons de cada acció són al document {deck}.',
      overview: {
        heading: 'Visió general',
        body: 'SwapTokenPositions fa que dues fitxes canviïn de lloc amb una sola ordre. Pot mostrar efectes mentrestant, i els jugadors també el poden fer servir.',
      },
      quickStart: {
        heading: 'Inici ràpid',
        steps: [
          'Selecciona dues fitxes de la mateixa pàgina.',
          'Obre el menú amb !swap-tokens --menu i prem un botó.',
          'Per triar l’aspecte de tots els intercanvis, obre Opcions o desa un preajust.',
        ],
      },
      commands: {
        heading: 'Ordres',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      settings: {
        heading: 'Opcions',
        intro: 'Canvia-les des de la targeta d’Opcions o amb --set <setting> <value>.',
        colKey: 'Opció',
        colDesc: 'Què fa',
      },
      troubleshooting: {
        heading: 'Resolució de problemes',
        points: [
          'Un nom no funciona: el comparteixen dues fitxes o la fitxa és en una altra pàgina. Fes servir el seu ID.',
          'L’intercanvi és lent: les esperes desades se sumen. Fes servir «Intercanvi immediat» o redueix-les a Opcions.',
        ],
      },
      languages: {
        heading: 'Idiomes',
        body: 'Tria un idioma a la targeta d’Opcions, amb --set language <code>, o a la configuració del Mod a Roll20.',
        colLanguage: 'Idioma',
        colNative: 'Nom original',
        colCode: 'Codi',
        switch: 'Fes clic en un codi per canviar a aquella llengua.',
      },
      credits: {
        heading: 'Crèdits',
        thread: 'Fil del fòrum',
        support:
          'Has trobat un problema o tens una idea? Escriu al fil del fòrum o obre una incidència a GitHub.',
        author: 'Creat per',
      },
      subtitle: 'Dues fitxes canvien de lloc, amb efectes',
      stages: {
        heading: 'Els passos d’un intercanvi',
        points: [
          'Sortida: un efecte on comencen les dues fitxes i després una espera.',
          'Viatge: un raig entre les fitxes mentre es mouen o estan amagades.',
          'Intercanvi: cada fitxa ocupa el lloc de l’altra.',
          'Arribada: un efecte on arriben les dues fitxes.',
        ],
      },
      presets: {
        heading: 'Preajustos',
        intro: 'Les opcions que afegeixis a un preajust en substitueixen els valors.',
        colName: 'Nom',
        rows: {
          portal: 'Un esclat de màgia, un raig i després un esclat sagrat.',
          lightning: 'Un raig ràpid i un esclat.',
          shadow: 'Fum als dos extrems.',
          fire: 'Explosions als dos extrems.',
          magic: 'Màgia als dos extrems.',
          transport: 'Les fitxes brillen, desapareixen i apareixen al seu lloc nou.',
          none: 'Les fitxes s’intercanvien a l’instant.',
        },
      },
      names: {
        points: [
          'Els noms es busquen a la pàgina on són els jugadors. Els ID funcionen en qualsevol pàgina.',
          'Al principi només ho pot fer el DJ. A Opcions ho pot permetre a tots els jugadors o als que triï.',
        ],
      },
      upgrading: {
        heading: 'Opcions antigues',
        intro: 'Les opcions de la versió 1 encara funcionen, amb un avís.',
        colOld: 'Abans',
        colNew: 'Ara',
      },
    },
  };

  var localeZhTW = {
    names: {
      help: '說明',
      deck: '指令面板',
    },
    titles: {
      settings: 'SwapTokenPositions 設定',
      help: 'SwapTokenPositions 說明',
      override: '僅限這次交換',
    },
    ready: {
      body: 'SwapTokenPositions {version} 已就緒。',
      hint: '若要在每次 API 沙箱啟動時看到簡短的就緒卡片，請在設定中開啟「{setting}」。',
    },
    menu: {
      on: '開啟',
      off: '關閉',
      handouts: '完整說明請見講義：',
      swapTitle: '交換兩個指示物',
      swapHint: '在同一頁面選取兩個指示物，然後按下按鈕。',
      look: '交換的呈現方式',
      access: '依名稱或 ID 交換',
      general: '一般',
    },
    values: {
      visible: '顯示',
      hidden: '隱藏',
      gmOnly: '僅限 GM',
      allPlayers: '所有玩家',
      chosenPlayers: '指定玩家',
      nobody: '沒有人',
      none: '無',
      seconds: '{count} 秒',
    },
    buttons: {
      menu: '選單',
      settings: '設定',
      help: '說明',
      resetSettings: '重設設定',
      rebuild: '重建講義',
      hideReady: '載入時隱藏',
      swap: '交換',
      instant: '立即交換',
      installMacro: '建立巨集',
      checkSettings: '檢查設定',
      savePreset: '使用預設組合',
    },
    presets: {
      portal: '傳送門',
      lightning: '閃電',
      shadow: '暗影',
      fire: '火焰',
      magic: '魔法',
      transport: '傳送器',
      none: '無特效',
    },
    queries: {
      preset: '預設組合',
      seconds: '秒數（0 到 10）',
      players: '玩家名稱（以半形逗號分隔）',
    },
    settings: {
      language: '語言',
      showReadyMessage: '載入時顯示就緒訊息',
      originFx: '起點特效',
      originTime: '起點特效後的等待',
      travelFx: '移動特效',
      travelTime: '移動時間',
      travelMode: '移動中的指示物',
      swapDelay: '交換前的等待',
      destinationTime: '終點特效前的等待',
      destinationDelay: '終點特效前的額外等待',
      destinationFx: '終點特效',
      tokenInputAccess: '誰可以依名稱或 ID 交換',
      tokenInputUsers: '指定玩家',
    },
    messages: {
      settingChanged: '「{key}」已設為{value}。',
      handoutsRebuilt: '已重建「說明」和「指令面板」講義。',
      welcome: '在同一頁面選取兩個指示物並開啟選單，即可交換位置，可搭配特效或不使用特效。',
      swapped: '{first} 和 {second} 已交換位置。',
      unnamed: '指示物 {number}',
      saved: '已儲存。之後每次交換都會這樣呈現。',
      settingsReset: '設定已恢復為預設值。',
      settingsValid: '所有設定皆有效。',
      macroInstalled: '巨集 {macro} 已就緒，所有玩家都看得到。',
      usersAllowed: '可依名稱或 ID 交換的玩家：{players}。',
      usersRemoved: '已從清單移除：{players}。',
      usersEmpty: '清單是空的，因此只有 GM 可以依名稱或 ID 交換。',
      deprecated: '{old} 是舊選項，請改用 {new}。',
    },
    errors: {
      unexpected: '發生錯誤：{message}',
      badSetting: '未知的設定「{key}」。可用設定：{settings}',
      badValue: '「{value}」不是 {key} 可接受的值。',
      noPermission: '只有 GM 可以這麼做。',
      selectTwo: '請剛好選取兩個指示物。目前已選取：{count}。',
      tokenGone: '找不到其中一個或兩個選取的指示物。',
      samePage: '兩個指示物必須在同一頁面。',
      sameToken: '請選擇兩個不同的指示物。',
      cancelled: '交換已取消：其中一個或兩個指示物已不存在。',
      failed: '無法交換這兩個指示物。',
      needBoth: '請為 --token1 和 --token2 都提供名稱或 ID。',
      notAllowed: '你不能依名稱或 ID 交換指示物，請詢問 GM。',
      unknownToken: '此頁面沒有名稱或 ID 為「{name}」的指示物。',
      manyTokens: '有多個指示物名為「{name}」，請改用指示物 ID。',
      needPlayers: '請至少提供一個玩家名稱或 ID。',
      unknownPlayer: '沒有名稱或 ID 為「{name}」的玩家。',
      manyPlayers: '有多位玩家名為「{name}」，請改用玩家 ID。',
      macroExists: '已經有名為 {macro} 的巨集。',
      invalid: '「{value}」不適用於 {option}。請使用下列其中之一：{choices}',
      range: '{option} 需要 {min} 到 {max} 之間的秒數。',
      notSaved: '有選項無效，因此沒有儲存任何內容。',
      nothingToSave: '請加上要儲存的內容，例如 --preset portal。',
      badSettings: '這些設定無效：{settings}。請重設設定來修正。',
    },
    help: {
      settings: '顯示或變更設定。',
      reset: '將設定恢復為預設值。',
      journal: '重建「說明」和「指令面板」講義。',
      help: '顯示這份清單。',
      swap: '交換兩個選取的指示物。',
      instant: '立即交換，沒有特效或等待。',
      preset: '這次交換使用預設組合。',
      tokens: '不必選取即可交換兩個指示物。名稱含空格時請加上引號。',
      effects: '選擇這次交換的特效。',
      mode: '移動時顯示或隱藏指示物。',
      times: '設定這次交換每個步驟的秒數。',
      menu: '開啟選單。',
      save: '將這些選項儲存為每次交換的設定。不需要選取指示物。',
      check: '檢查已儲存的設定。',
      macro: '為所有人建立 SwapTokens 巨集。',
      access: '選擇誰可以依名稱或 ID 交換指示物。',
      users: '選擇可以依名稱或 ID 交換的玩家，或將玩家從清單移除。',
    },
    deck: {
      footer: '完整說明請見「{help}」講義。',
      setupTitle: '準備',
      setupDesc: '選單、設定和 GM 工具。',
    },
    handout: {
      versionLabel: '版本',
      footer: '所有動作的按鈕都在「{deck}」講義中。',
      overview: {
        heading: '概覽',
        body: 'SwapTokenPositions 用一個指令就能讓兩個指示物交換位置。過程中可以顯示特效，玩家也能使用。',
      },
      quickStart: {
        heading: '快速入門',
        steps: [
          '在同一頁面選取兩個指示物。',
          '用 !swap-tokens --menu 開啟選單，然後按下按鈕。',
          '若要決定每次交換的呈現方式，請開啟設定或儲存預設組合。',
        ],
      },
      commands: {
        heading: '指令',
        colCommand: '指令',
        colDesc: '作用',
      },
      settings: {
        heading: '設定',
        intro: '可在設定卡片中變更，或使用 --set <setting> <value>。',
        colKey: '設定',
        colDesc: '作用',
      },
      troubleshooting: {
        heading: '疑難排解',
        points: [
          '名稱無效：有兩個指示物同名，或指示物在其他頁面。請使用它的 ID。',
          '交換很慢：儲存的等待時間會累加。請使用「立即交換」，或在設定中縮短。',
        ],
      },
      languages: {
        heading: '語言',
        body: '可在設定卡片中、使用 --set language <code>，或在 Mod 設定中選擇語言。',
        colLanguage: '語言',
        colNative: '該語言中的名稱',
        colCode: '代碼',
        switch: '點選代碼即可切換到該語言。',
      },
      credits: {
        heading: '致謝',
        thread: '論壇討論串',
        support: '發現問題或有想法嗎？請在論壇討論串留言，或在 GitHub 上開 issue。',
        author: '製作者：',
      },
      subtitle: '兩個指示物交換位置，並搭配特效',
      stages: {
        heading: '交換的步驟',
        points: [
          '起點：在兩個指示物的起始位置顯示特效，然後等待。',
          '移動：指示物移動或隱藏時，兩者之間出現光束。',
          '交換：兩個指示物互換位置。',
          '終點：在兩個指示物抵達的位置顯示特效。',
        ],
      },
      presets: {
        heading: '預設組合一覽',
        intro: '加在預設組合後的選項會取代它原本的值。',
        colName: '名稱',
        rows: {
          portal: '一陣魔法爆發、一道光束，接著是神聖爆發。',
          lightning: '一道快速光束和一陣爆發。',
          shadow: '兩端都有煙霧。',
          fire: '兩端都有爆炸。',
          magic: '兩端都有魔法。',
          transport: '指示物閃爍、消失，然後出現在新位置。',
          none: '指示物立即交換。',
        },
      },
      names: {
        points: [
          '名稱會在玩家所在的頁面中尋找。ID 在任何頁面都有效。',
          '一開始只有 GM 可以這麼做。GM 可在設定中開放給所有玩家或指定玩家。',
        ],
      },
      upgrading: {
        heading: '舊選項',
        intro: '第 1 版的選項仍然有效，但會顯示提醒。',
        colOld: '舊',
        colNew: '新',
      },
    },
  };

  var localeCs = {
    names: {
      help: 'Nápověda',
      deck: 'Panel příkazů',
    },
    titles: {
      settings: 'SwapTokenPositions – nastavení',
      help: 'SwapTokenPositions – nápověda',
      override: 'Jen tato výměna',
    },
    ready: {
      body: 'SwapTokenPositions {version} je připraven.',
      hint: 'Chceš-li při každém spuštění sandboxu API vidět krátkou kartu připravenosti, zapni v Nastavení „{setting}“.',
    },
    menu: {
      on: 'Zapnuto',
      off: 'Vypnuto',
      handouts: 'Úplná nápověda v podkladech:',
      swapTitle: 'Prohodit dva žetony',
      swapHint: 'Vyber dva žetony na stejné stránce a stiskni tlačítko.',
      look: 'Jak výměna vypadá',
      access: 'Výměna podle jména nebo ID',
      general: 'Obecné',
    },
    values: {
      visible: 'Viditelné',
      hidden: 'Skryté',
      gmOnly: 'Jen PJ',
      allPlayers: 'Všichni hráči',
      chosenPlayers: 'Vybraní hráči',
      nobody: 'Nikdo',
      none: 'Žádný',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Nastavení',
      help: 'Nápověda',
      resetSettings: 'Obnovit nastavení',
      rebuild: 'Znovu vytvořit podklady',
      hideReady: 'Skrýt při načtení',
      swap: 'Prohodit',
      instant: 'Prohodit ihned',
      installMacro: 'Vytvořit makro',
      checkSettings: 'Zkontrolovat nastavení',
      savePreset: 'Použít předvolbu',
    },
    presets: {
      portal: 'Portál',
      lightning: 'Blesk',
      shadow: 'Stín',
      fire: 'Oheň',
      magic: 'Magie',
      transport: 'Transportér',
      none: 'Bez efektů',
    },
    queries: {
      preset: 'Předvolba',
      seconds: 'Sekundy (0 až 10)',
      players: 'Jména hráčů oddělená čárkami',
    },
    settings: {
      language: 'Jazyk',
      showReadyMessage: 'Zobrazit zprávu o připravenosti při načtení',
      originFx: 'Počáteční efekt',
      originTime: 'Pauza po počátečním efektu',
      travelFx: 'Efekt přesunu',
      travelTime: 'Doba přesunu',
      travelMode: 'Žetony při přesunu',
      swapDelay: 'Pauza před výměnou',
      destinationTime: 'Pauza před cílovým efektem',
      destinationDelay: 'Další pauza před cílovým efektem',
      destinationFx: 'Cílový efekt',
      tokenInputAccess: 'Kdo smí měnit podle jména nebo ID',
      tokenInputUsers: 'Vybraní hráči',
    },
    messages: {
      settingChanged: 'Nastavení „{key}“ je nyní {value}.',
      handoutsRebuilt: 'Podklady „Nápověda“ a „Panel příkazů“ byly znovu vytvořeny.',
      welcome:
        'Vyber dva žetony na stejné stránce a otevři menu, kde je prohodíš s efekty nebo bez nich.',
      swapped: '{first} a {second} si vyměnili místa.',
      unnamed: 'Žeton {number}',
      saved: 'Uloženo. Takto teď bude vypadat každá výměna.',
      settingsReset: 'Nastavení jsou zpět na výchozích hodnotách.',
      settingsValid: 'Všechna nastavení jsou platná.',
      macroInstalled: 'Makro {macro} je připravené a vidí ho všichni hráči.',
      usersAllowed: 'Hráči, kteří smějí měnit podle jména nebo ID: {players}.',
      usersRemoved: 'Odebráno ze seznamu: {players}.',
      usersEmpty: 'Seznam je prázdný, takže podle jména nebo ID může měnit jen PJ.',
      deprecated: '{old} je stará volba. Použij místo ní {new}.',
    },
    errors: {
      unexpected: 'Něco se pokazilo: {message}',
      badSetting: 'Neznámé nastavení "{key}". Nastavení: {settings}',
      badValue: '"{value}" není hodnota, kterou {key} přijímá.',
      noPermission: 'To může jen PJ.',
      selectTwo: 'Vyber přesně dva žetony. Teď vybráno: {count}.',
      tokenGone: 'Alespoň jeden z vybraných žetonů nebyl nalezen.',
      samePage: 'Oba žetony musí být na stejné stránce.',
      sameToken: 'Vyber dva různé žetony.',
      cancelled: 'Výměna zrušena: alespoň jeden z žetonů už tam není.',
      failed: 'Žetony se nepodařilo prohodit.',
      needBoth: 'Zadej jméno nebo ID pro --token1 i --token2.',
      notAllowed: 'Nesmíš měnit žetony podle jména nebo ID. Zeptej se PJ.',
      unknownToken: 'Na této stránce není žádný žeton se jménem nebo ID „{name}“.',
      manyTokens: 'Několik žetonů se jmenuje „{name}“. Použij ID žetonu.',
      needPlayers: 'Zadej alespoň jedno jméno nebo ID hráče.',
      unknownPlayer: 'Žádný hráč nemá jméno nebo ID „{name}“.',
      manyPlayers: 'Několik hráčů se jmenuje „{name}“. Použij ID hráče.',
      macroExists: 'Makro s názvem {macro} už existuje.',
      invalid: '„{value}“ nelze použít pro {option}. Použij jednu z těchto hodnot: {choices}',
      range: '{option} potřebuje počet sekund od {min} do {max}.',
      notSaved: 'Nic se neuložilo, protože jedna z voleb nebyla platná.',
      nothingToSave: 'Přidej, co se má uložit, například --preset portal.',
      badSettings:
        'Tato nastavení nejsou platná: {settings}. Opravíš je obnovením výchozího nastavení.',
    },
    help: {
      settings: 'Ukáže nebo změní nastavení.',
      reset: 'Vrátí nastavení na výchozí hodnoty.',
      journal: 'Znovu vytvoří podklady „Nápověda“ a „Panel příkazů“.',
      help: 'Ukáže tento seznam.',
      swap: 'Prohodí dva vybrané žetony.',
      instant: 'Prohodí ihned, bez efektů a pauz.',
      preset: 'Použije pro tuto výměnu předvolbu.',
      tokens: 'Prohodí dva žetony bez vybírání. Jména s mezerami dej do uvozovek.',
      effects: 'Zvolí efekt pro tuto výměnu.',
      mode: 'Ukáže nebo skryje žetony při přesunu.',
      times: 'Určí, kolik sekund trvá každý krok této výměny.',
      menu: 'Otevře menu.',
      save: 'Uloží tyto volby pro každou výměnu. Žetony není třeba vybírat.',
      check: 'Zkontroluje uložená nastavení.',
      macro: 'Vytvoří pro všechny makro SwapTokens.',
      access: 'Určí, kdo smí měnit žetony podle jména nebo ID.',
      users: 'Určí, kteří hráči smějí měnit podle jména nebo ID, nebo je odebere ze seznamu.',
    },
    deck: {
      footer: 'Úplné pokyny najdeš v podkladu „{help}“.',
      setupTitle: 'Příprava',
      setupDesc: 'Menu, nastavení a nástroje pro PJ.',
    },
    handout: {
      versionLabel: 'Verze',
      footer: 'Tlačítka pro každou akci najdeš v podkladu „{deck}“.',
      overview: {
        heading: 'Přehled',
        body: 'SwapTokenPositions prohodí jedním příkazem dva žetony. Může přitom ukázat efekty a používat ho mohou i hráči.',
      },
      quickStart: {
        heading: 'Rychlý start',
        steps: [
          'Vyber dva žetony na stejné stránce.',
          'Otevři menu příkazem !swap-tokens --menu a stiskni tlačítko.',
          'Jak bude vypadat každá výměna, zvolíš v Nastavení nebo uložením předvolby.',
        ],
      },
      commands: {
        heading: 'Příkazy',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        intro: 'Měň je na kartě Nastavení nebo příkazem --set <setting> <value>.',
        colKey: 'Nastavení',
        colDesc: 'Co dělá',
      },
      troubleshooting: {
        heading: 'Řešení potíží',
        points: [
          'Jméno nefunguje: mají ho dva žetony, nebo je žeton na jiné stránce. Použij jeho ID.',
          'Výměna je pomalá: uložené pauzy se sčítají. Použij „Prohodit ihned“ nebo je v Nastavení zkrať.',
        ],
      },
      languages: {
        heading: 'Jazyky',
        body: 'Vyber jazyk na kartě Nastavení, příkazem --set language <code> nebo v nastavení Modu.',
        colLanguage: 'Jazyk',
        colNative: 'Původní název',
        colCode: 'Kód',
        switch: 'Kliknutím na kód přepneš na daný jazyk.',
      },
      credits: {
        heading: 'Autoři',
        thread: 'Vlákno na fóru',
        support:
          'Našel jsi problém nebo máš nápad? Napiš do vlákna na fóru nebo založ issue na GitHubu.',
        author: 'Vytvořil',
      },
      subtitle: 'Dva žetony si vymění místa, s efekty',
      stages: {
        heading: 'Kroky výměny',
        points: [
          'Začátek: efekt tam, kde oba žetony stojí, a pak pauza.',
          'Přesun: paprsek mezi žetony, když se pohybují nebo jsou skryté.',
          'Výměna: každý žeton zaujme místo toho druhého.',
          'Cíl: efekt tam, kam oba žetony dorazí.',
        ],
      },
      presets: {
        heading: 'Předvolby',
        intro: 'Volby přidané k předvolbě nahradí její vlastní hodnoty.',
        colName: 'Název',
        rows: {
          portal: 'Výbuch magie, paprsek a pak posvátný výbuch.',
          lightning: 'Rychlý paprsek a výbuch.',
          shadow: 'Kouř na obou koncích.',
          fire: 'Exploze na obou koncích.',
          magic: 'Magie na obou koncích.',
          transport: 'Žetony se zatřpytí, zmizí a objeví se na nových místech.',
          none: 'Žetony se prohodí ihned.',
        },
      },
      names: {
        points: [
          'Jména se hledají na stránce, kde jsou hráči. ID fungují na každé stránce.',
          'Zpočátku to smí jen PJ. V Nastavení to může povolit všem nebo vybraným hráčům.',
        ],
      },
      upgrading: {
        heading: 'Staré volby',
        intro: 'Volby z verze 1 stále fungují, s upozorněním.',
        colOld: 'Dříve',
        colNew: 'Nyní',
      },
    },
  };

  var localeDa = {
    names: {
      help: 'Hjælp',
      deck: 'Kommandopanel',
    },
    titles: {
      settings: 'SwapTokenPositions-indstillinger',
      help: 'SwapTokenPositions-hjælp',
      override: 'Kun dette bytte',
    },
    ready: {
      body: 'SwapTokenPositions {version} er klar.',
      hint: 'Slå "{setting}" til under Indstillinger, hvis du vil se et lille startkort, hver gang API-sandkassen starter.',
    },
    menu: {
      on: 'Til',
      off: 'Fra',
      handouts: 'Fuld hjælp i handoutsene:',
      swapTitle: 'Byt om på to tokens',
      swapHint: 'Vælg to tokens på samme side, og tryk på en knap.',
      look: 'Sådan ser et bytte ud',
      access: 'Byt efter navn eller ID',
      general: 'Generelt',
    },
    values: {
      visible: 'Synlige',
      hidden: 'Skjulte',
      gmOnly: 'Kun GM',
      allPlayers: 'Alle spillere',
      chosenPlayers: 'Valgte spillere',
      nobody: 'Ingen',
      none: 'Ingen',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Indstillinger',
      help: 'Hjælp',
      resetSettings: 'Nulstil indstillinger',
      rebuild: 'Genopbyg handouts',
      hideReady: 'Skjul ved indlæsning',
      swap: 'Byt',
      instant: 'Byt med det samme',
      installMacro: 'Opret makro',
      checkSettings: 'Tjek indstillinger',
      savePreset: 'Brug en forudindstilling',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Lyn',
      shadow: 'Skygge',
      fire: 'Ild',
      magic: 'Magi',
      transport: 'Teleporter',
      none: 'Ingen effekter',
    },
    queries: {
      preset: 'Forudindstilling',
      seconds: 'Sekunder (0 til 10)',
      players: 'Spillernavne adskilt af kommaer',
    },
    settings: {
      language: 'Sprog',
      showReadyMessage: 'Vis startkortet ved indlæsning',
      originFx: 'Starteffekt',
      originTime: 'Ventetid efter starteffekten',
      travelFx: 'Rejseeffekt',
      travelTime: 'Rejsetid',
      travelMode: 'Tokens undervejs',
      swapDelay: 'Ventetid før byttet',
      destinationTime: 'Ventetid før sluteffekten',
      destinationDelay: 'Ekstra ventetid før sluteffekten',
      destinationFx: 'Sluteffekt',
      tokenInputAccess: 'Hvem der må bytte efter navn eller ID',
      tokenInputUsers: 'Valgte spillere',
    },
    messages: {
      settingChanged: 'Indstillingen "{key}" er nu {value}.',
      handoutsRebuilt: 'Handoutsene "Hjælp" og "Kommandopanel" blev genopbygget.',
      welcome:
        'Vælg to tokens på samme side, og åbn menuen for at bytte om på dem, med eller uden effekter.',
      swapped: '{first} og {second} har byttet plads.',
      unnamed: 'Token nr. {number}',
      saved: 'Gemt. Alle bytter ser nu sådan ud.',
      settingsReset: 'Indstillingerne er nulstillet.',
      settingsValid: 'Alle indstillinger er gyldige.',
      macroInstalled: 'Makroen {macro} er klar, og alle spillere kan se den.',
      usersAllowed: 'Spillere, der må bytte efter navn eller ID: {players}.',
      usersRemoved: 'Fjernet fra listen: {players}.',
      usersEmpty: 'Listen er tom, så kun GM kan bytte efter navn eller ID.',
      deprecated: '{old} er en gammel mulighed. Brug {new} i stedet.',
    },
    errors: {
      unexpected: 'Noget gik galt: {message}',
      badSetting: 'Ukendt indstilling "{key}". Indstillinger: {settings}',
      badValue: '"{value}" er ikke en værdi, som {key} accepterer.',
      noPermission: 'Det kan kun GM gøre.',
      selectTwo: 'Vælg præcis to tokens. Valgt nu: {count}.',
      tokenGone: 'Mindst ét af de valgte tokens blev ikke fundet.',
      samePage: 'Begge tokens skal være på samme side.',
      sameToken: 'Vælg to forskellige tokens.',
      cancelled: 'Byttet blev afbrudt: Mindst ét af de to tokens er der ikke længere.',
      failed: 'Der kunne ikke byttes om på de to tokens.',
      needBoth: 'Angiv et navn eller ID til både --token1 og --token2.',
      notAllowed: 'Du må ikke bytte tokens efter navn eller ID. Spørg GM.',
      unknownToken: 'Der er intet token med navnet eller ID\'et "{name}" på denne side.',
      manyTokens: 'Flere tokens hedder "{name}". Brug tokenets ID i stedet.',
      needPlayers: 'Angiv mindst ét spillernavn eller ID.',
      unknownPlayer: 'Der er ingen spiller med navnet eller ID\'et "{name}".',
      manyPlayers: 'Flere spillere hedder "{name}". Brug spillerens ID i stedet.',
      macroExists: 'Der findes allerede en makro, der hedder {macro}.',
      invalid: '"{value}" kan ikke bruges til {option}. Brug en af disse: {choices}',
      range: '{option} skal have et antal sekunder fra {min} til {max}.',
      notSaved: 'Intet blev gemt, fordi en mulighed ikke var gyldig.',
      nothingToSave: 'Tilføj det, der skal gemmes, f.eks. --preset portal.',
      badSettings:
        'Disse indstillinger er ikke gyldige: {settings}. Nulstil indstillingerne for at rette dem.',
    },
    help: {
      settings: 'Vis eller skift indstillingerne.',
      reset: 'Sæt indstillingerne tilbage til standard.',
      journal: 'Genopbyg handoutsene "Hjælp" og "Kommandopanel".',
      help: 'Vis denne liste.',
      swap: 'Bytter om på de to valgte tokens.',
      instant: 'Bytter med det samme uden effekter eller ventetid.',
      preset: 'Bruger en forudindstilling til dette bytte.',
      tokens: 'Bytter om på to tokens uden at vælge dem. Sæt navne med mellemrum i anførselstegn.',
      effects: 'Vælger en effekt til dette bytte.',
      mode: 'Viser eller skjuler tokens undervejs.',
      times: 'Bestemmer, hvor mange sekunder hvert trin i dette bytte tager.',
      menu: 'Åbner menuen.',
      save: 'Gemmer disse valg til alle bytter. Du behøver ikke vælge tokens.',
      check: 'Tjekker de gemte indstillinger.',
      macro: 'Opretter en SwapTokens-makro til alle.',
      access: 'Bestemmer, hvem der må bytte tokens efter navn eller ID.',
      users:
        'Bestemmer, hvilke spillere der må bytte efter navn eller ID, eller fjerner nogle fra listen.',
    },
    deck: {
      footer: 'Den fulde vejledning står i handouten "{help}".',
      setupTitle: 'Opsætning',
      setupDesc: 'Menuen, indstillingerne og værktøjer til GM.',
    },
    handout: {
      versionLabel: 'Version',
      footer: 'Knapper til alle handlinger findes i handouten "{deck}".',
      overview: {
        heading: 'Oversigt',
        body: 'SwapTokenPositions får to tokens til at bytte plads med én kommando. Den kan vise effekter undervejs, og spillerne kan også bruge den.',
      },
      quickStart: {
        heading: 'Kom i gang',
        steps: [
          'Vælg to tokens på samme side.',
          'Åbn menuen med !swap-tokens --menu, og tryk på en knap.',
          'Åbn Indstillinger, eller gem en forudindstilling for at vælge, hvordan alle bytter ser ud.',
        ],
      },
      commands: {
        heading: 'Kommandoer',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        intro: 'Skift dem fra Indstillinger-menuen eller med --set <setting> <value>.',
        colKey: 'Indstilling',
        colDesc: 'Hvad den gør',
      },
      troubleshooting: {
        heading: 'Fejlfinding',
        points: [
          'Et navn virker ikke: To tokens hedder det samme, eller tokenet er på en anden side. Brug dets ID.',
          'Byttet er langsomt: De gemte ventetider lægges sammen. Brug "Byt med det samme", eller sæt dem ned i Indstillinger.',
        ],
      },
      languages: {
        heading: 'Sprog',
        body: 'Vælg et sprog i Indstillinger-menuen, med --set language <code>, eller i Mod-indstillingerne.',
        colLanguage: 'Sprog',
        colNative: 'Eget navn',
        colCode: 'Kode',
        switch: 'Klik på en kode for at skifte til det sprog.',
      },
      credits: {
        heading: 'Tak til',
        thread: 'Forumtråd',
        support:
          'Fundet et problem eller har en idé? Skriv i forumtråden eller opret en sag på GitHub.',
        author: 'Lavet af',
      },
      subtitle: 'To tokens bytter plads, med effekter',
      stages: {
        heading: 'Trinene i et bytte',
        points: [
          'Start: en effekt, hvor begge tokens begynder, og så en ventetid.',
          'Rejse: en stråle mellem de to tokens, mens de bevæger sig eller er skjult.',
          'Bytte: De to tokens overtager hinandens pladser.',
          'Slut: en effekt, hvor begge tokens ankommer.',
        ],
      },
      presets: {
        heading: 'Forudindstillinger',
        intro: 'Muligheder, du føjer til en forudindstilling, erstatter dens egne værdier.',
        colName: 'Navn',
        rows: {
          portal: 'Et udbrud af magi, en stråle og så et helligt udbrud.',
          lightning: 'En hurtig stråle og et udbrud.',
          shadow: 'Røg i begge ender.',
          fire: 'Eksplosioner i begge ender.',
          magic: 'Magi i begge ender.',
          transport: 'De to tokens glimter, forsvinder og dukker op på deres nye pladser.',
          none: 'De to tokens bytter med det samme.',
        },
      },
      names: {
        points: [
          "Der søges efter navne på den side, spillerne er på. ID'er virker på alle sider.",
          'Til at begynde med må kun GM gøre det. GM kan give alle eller udvalgte spillere lov i Indstillinger.',
        ],
      },
      upgrading: {
        heading: 'Gamle muligheder',
        intro: 'Muligheder fra version 1 virker stadig, med en påmindelse.',
        colOld: 'Før',
        colNew: 'Nu',
      },
    },
  };

  var localeNl = {
    names: {
      help: 'Hulp',
      deck: 'Command Deck',
    },
    titles: {
      settings: 'SwapTokenPositions-instellingen',
      help: 'SwapTokenPositions-hulp',
      override: 'Alleen deze wissel',
    },
    ready: {
      body: 'SwapTokenPositions {version} is klaar.',
      hint: 'Zet "{setting}" aan bij Instellingen om elke keer dat de API-sandbox start een korte klaar-kaart te zien.',
    },
    menu: {
      on: 'Aan',
      off: 'Uit',
      handouts: 'Volledige hulp in de handouts:',
      swapTitle: 'Twee tokens wisselen',
      swapHint: 'Selecteer twee tokens op dezelfde pagina en klik op een knop.',
      look: 'Zo ziet een wissel eruit',
      access: 'Wisselen op naam of ID',
      general: 'Algemeen',
    },
    values: {
      visible: 'Zichtbaar',
      hidden: 'Verborgen',
      gmOnly: 'Alleen de GM',
      allPlayers: 'Alle spelers',
      chosenPlayers: 'Gekozen spelers',
      nobody: 'Niemand',
      none: 'Geen',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Instellingen',
      help: 'Hulp',
      resetSettings: 'Instellingen herstellen',
      rebuild: 'Handouts opnieuw maken',
      hideReady: 'Verbergen bij laden',
      swap: 'Wisselen',
      instant: 'Direct wisselen',
      installMacro: 'Macro maken',
      checkSettings: 'Instellingen controleren',
      savePreset: 'Voorinstelling gebruiken',
    },
    presets: {
      portal: 'Portaal',
      lightning: 'Bliksem',
      shadow: 'Schaduw',
      fire: 'Vuur',
      magic: 'Magie',
      transport: 'Transporter',
      none: 'Geen effecten',
    },
    queries: {
      preset: 'Voorinstelling',
      seconds: 'Seconden (0 tot 10)',
      players: "Spelersnamen gescheiden door komma's",
    },
    settings: {
      language: 'Taal',
      showReadyMessage: 'Klaar-bericht tonen bij laden',
      originFx: 'Starteffect',
      originTime: 'Wachttijd na het starteffect',
      travelFx: 'Reiseffect',
      travelTime: 'Reistijd',
      travelMode: 'Tokens onderweg',
      swapDelay: 'Wachttijd voor de wissel',
      destinationTime: 'Wachttijd voor het aankomsteffect',
      destinationDelay: 'Extra wachttijd voor het aankomsteffect',
      destinationFx: 'Aankomsteffect',
      tokenInputAccess: 'Wie op naam of ID mag wisselen',
      tokenInputUsers: 'Gekozen spelers',
    },
    messages: {
      settingChanged: '"{key}" staat nu op {value}.',
      handoutsRebuilt: 'De handouts Hulp en Command Deck zijn opnieuw gemaakt.',
      welcome:
        'Selecteer twee tokens op dezelfde pagina en open het menu om ze te wisselen, met of zonder effecten.',
      swapped: '{first} en {second} zijn van plaats gewisseld.',
      unnamed: 'Token {number}',
      saved: 'Opgeslagen. Elke wissel ziet er nu zo uit.',
      settingsReset: 'De instellingen staan weer op de standaardwaarden.',
      settingsValid: 'Alle instellingen zijn geldig.',
      macroInstalled: 'De macro {macro} staat klaar en alle spelers kunnen hem zien.',
      usersAllowed: 'Spelers die op naam of ID mogen wisselen: {players}.',
      usersRemoved: 'Van de lijst gehaald: {players}.',
      usersEmpty: 'De lijst is leeg, dus alleen de GM kan op naam of ID wisselen.',
      deprecated: '{old} is een oude optie. Gebruik in plaats daarvan {new}.',
    },
    errors: {
      unexpected: 'Er ging iets mis: {message}',
      badSetting: 'Onbekende instelling "{key}". Instellingen: {settings}',
      badValue: '"{value}" is geen waarde die {key} accepteert.',
      noPermission: 'Dat mag alleen de GM.',
      selectTwo: 'Selecteer precies twee tokens. Nu geselecteerd: {count}.',
      tokenGone: 'Minstens één van de geselecteerde tokens is niet gevonden.',
      samePage: 'Beide tokens moeten op dezelfde pagina staan.',
      sameToken: 'Kies twee verschillende tokens.',
      cancelled: 'Wissel afgebroken: minstens één van de tokens is er niet meer.',
      failed: 'De tokens konden niet worden gewisseld.',
      needBoth: 'Geef een naam of ID op voor zowel --token1 als --token2.',
      notAllowed: 'Je mag geen tokens wisselen op naam of ID. Vraag het de GM.',
      unknownToken: 'Er is op deze pagina geen token met de naam of ID "{name}".',
      manyTokens: 'Meerdere tokens heten "{name}". Gebruik in plaats daarvan het token-ID.',
      needPlayers: 'Geef minstens één spelersnaam of ID op.',
      unknownPlayer: 'Er is geen speler met de naam of ID "{name}".',
      manyPlayers: 'Meerdere spelers heten "{name}". Gebruik in plaats daarvan het speler-ID.',
      macroExists: 'Er is al een macro met de naam {macro}.',
      invalid: '"{value}" werkt niet bij {option}. Gebruik een van deze: {choices}',
      range: '{option} heeft een aantal seconden van {min} tot {max} nodig.',
      notSaved: 'Er is niets opgeslagen, omdat een optie niet geldig was.',
      nothingToSave: 'Voeg toe wat je wilt opslaan, zoals --preset portal.',
      badSettings:
        'Deze instellingen zijn niet geldig: {settings}. Zet de instellingen terug om dit op te lossen.',
    },
    help: {
      settings: 'Toont of wijzigt de instellingen.',
      reset: 'Zet de instellingen terug op de standaardwaarden.',
      journal: 'Maakt de handouts Hulp en Command Deck opnieuw.',
      help: 'Toont deze lijst.',
      swap: 'Wisselt de twee geselecteerde tokens.',
      instant: 'Wisselt direct, zonder effecten of wachttijd.',
      preset: 'Gebruikt een voorinstelling voor deze wissel.',
      tokens:
        'Wisselt twee tokens zonder ze te selecteren. Zet namen met spaties tussen aanhalingstekens.',
      effects: 'Kiest een effect voor deze wissel.',
      mode: 'Toont of verbergt de tokens onderweg.',
      times: 'Stelt in hoeveel seconden elke stap van deze wissel duurt.',
      menu: 'Opent het menu.',
      save: 'Slaat deze opties op voor elke wissel. Je hoeft geen tokens te selecteren.',
      check: 'Controleert de opgeslagen instellingen.',
      macro: 'Maakt een macro SwapTokens voor iedereen.',
      access: 'Kiest wie tokens op naam of ID mag wisselen.',
      users: 'Kiest welke spelers op naam of ID mogen wisselen, of haalt spelers van de lijst.',
    },
    deck: {
      footer: 'De volledige uitleg staat in de handout {help}.',
      setupTitle: 'Inrichting',
      setupDesc: 'Het menu, de instellingen en hulpmiddelen voor de GM.',
    },
    handout: {
      versionLabel: 'Versie',
      footer: 'Knoppen voor elke actie staan in de handout {deck}.',
      overview: {
        heading: 'Overzicht',
        body: 'SwapTokenPositions laat twee tokens met één opdracht van plaats wisselen. Dat kan met effecten, en spelers kunnen het ook gebruiken.',
      },
      quickStart: {
        heading: 'Snel aan de slag',
        steps: [
          'Selecteer twee tokens op dezelfde pagina.',
          'Open het menu met !swap-tokens --menu en klik op een knop.',
          'Wil je kiezen hoe elke wissel eruitziet? Open Instellingen of sla een voorinstelling op.',
        ],
      },
      commands: {
        heading: 'Commando’s',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        intro: 'Wijzig ze op de kaart Instellingen of met --set <setting> <value>.',
        colKey: 'Instelling',
        colDesc: 'Wat het doet',
      },
      troubleshooting: {
        heading: 'Problemen oplossen',
        points: [
          'Een naam werkt niet: twee tokens heten zo, of de token staat op een andere pagina. Gebruik het ID.',
          'De wissel is traag: de opgeslagen wachttijden tellen op. Gebruik Direct wisselen of verlaag ze in Instellingen.',
        ],
      },
      languages: {
        heading: 'Talen',
        body: 'Kies een taal op de kaart Instellingen, met --set language <code>, of in de Mod-instellingen van Roll20.',
        colLanguage: 'Taal',
        colNative: 'Eigen naam',
        colCode: 'Code',
        switch: 'Klik op een code om naar die taal over te schakelen.',
      },
      credits: {
        heading: 'Met dank aan',
        thread: 'Forumdraad',
        support:
          'Een probleem gevonden of een idee? Reageer in de forumdraad of open een issue op GitHub.',
        author: 'Gemaakt door',
      },
      subtitle: 'Twee tokens wisselen van plaats, met effecten',
      stages: {
        heading: 'De stappen van een wissel',
        points: [
          'Start: een effect waar beide tokens beginnen, daarna een wachttijd.',
          'Reis: een straal tussen de tokens terwijl ze bewegen of verborgen zijn.',
          'Wissel: de tokens nemen elkaars plaats in.',
          'Aankomst: een effect waar beide tokens aankomen.',
        ],
      },
      presets: {
        heading: 'Voorinstellingen',
        intro: 'Opties die je aan een voorinstelling toevoegt, vervangen de waarden ervan.',
        colName: 'Naam',
        rows: {
          portal: 'Een uitbarsting van magie, een straal en dan een heilige uitbarsting.',
          lightning: 'Een snelle straal en een uitbarsting.',
          shadow: 'Rook aan beide kanten.',
          fire: 'Explosies aan beide kanten.',
          magic: 'Magie aan beide kanten.',
          transport: 'De tokens glinsteren, verdwijnen en verschijnen op hun nieuwe plaats.',
          none: 'De tokens wisselen direct.',
        },
      },
      names: {
        points: [
          "Namen worden gezocht op de pagina waar de spelers zijn. ID's werken op elke pagina.",
          'In het begin mag alleen de GM dit. Die kan het in Instellingen toestaan voor alle of gekozen spelers.',
        ],
      },
      upgrading: {
        heading: 'Oude opties',
        intro: 'Opties uit versie 1 werken nog, met een herinnering.',
        colOld: 'Oud',
        colNew: 'Nieuw',
      },
    },
  };

  var localeEnUS = {
    names: {
      help: 'Help',
      deck: 'Command Deck',
    },
    titles: {
      settings: 'SwapTokenPositions Settings',
      help: 'SwapTokenPositions Help',
      override: 'This swap only',
    },
    ready: {
      body: 'SwapTokenPositions {version} is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    menu: {
      on: 'On',
      off: 'Off',
      handouts: 'Full help in the handouts:',
      swapTitle: 'Swap two tokens',
      swapHint: 'Select two tokens on the same page, then press a button.',
      look: 'How a swap looks',
      access: 'Swapping by name or ID',
      general: 'General',
    },
    values: {
      visible: 'Visible',
      hidden: 'Hidden',
      gmOnly: 'GM only',
      allPlayers: 'All players',
      chosenPlayers: 'Chosen players',
      nobody: 'Nobody',
      none: 'None',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Settings',
      help: 'Help',
      resetSettings: 'Reset settings',
      rebuild: 'Rebuild handouts',
      hideReady: 'Hide at load',
      swap: 'Swap',
      instant: 'Swap instantly',
      installMacro: 'Install macro',
      checkSettings: 'Check settings',
      savePreset: 'Use a preset',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Lightning',
      shadow: 'Shadow',
      fire: 'Fire',
      magic: 'Magic',
      transport: 'Transporter',
      none: 'No effects',
    },
    queries: {
      preset: 'Preset',
      seconds: 'Seconds (0 to 10)',
      players: 'Player names separated by commas',
    },
    settings: {
      language: 'Language',
      showReadyMessage: 'Show the ready message at load',
      originFx: 'Origin effect',
      originTime: 'Wait after the origin effect',
      travelFx: 'Travel effect',
      travelTime: 'Travel time',
      travelMode: 'Tokens while travelling',
      swapDelay: 'Wait before the swap',
      destinationTime: 'Wait before the destination effect',
      destinationDelay: 'Extra wait before the destination effect',
      destinationFx: 'Destination effect',
      tokenInputAccess: 'Who may swap by name or ID',
      tokenInputUsers: 'Chosen players',
    },
    messages: {
      settingChanged: '{key} is now {value}.',
      handoutsRebuilt: 'The Help and Command Deck handouts were rebuilt.',
      welcome:
        'Select two tokens on the same page and open the menu to swap them, with or without effects.',
      swapped: 'Swapped {first} and {second}.',
      unnamed: 'Token {number}',
      saved: 'Saved. Every swap now looks like this.',
      settingsReset: 'Settings are back to their defaults.',
      settingsValid: 'All settings are valid.',
      macroInstalled: 'The {macro} macro is ready, and every player can see it.',
      usersAllowed: 'Players who may swap by name or ID: {players}.',
      usersRemoved: 'Taken off the list: {players}.',
      usersEmpty: 'The list is empty, so only the GM can swap by name or ID.',
      deprecated: '{old} is an old option. Use {new} instead.',
    },
    errors: {
      unexpected: 'Something went wrong: {message}',
      badSetting: 'Unknown setting "{key}". Settings: {settings}',
      badValue: '"{value}" is not a value {key} accepts.',
      noPermission: 'Only the GM can do that.',
      selectTwo: 'Select exactly two tokens. Selected now: {count}.',
      tokenGone: 'One or both selected tokens could not be found.',
      samePage: 'Both tokens must be on the same page.',
      sameToken: 'Choose two different tokens.',
      cancelled: 'Swap cancelled: one or both tokens are no longer there.',
      failed: 'The tokens could not be swapped.',
      needBoth: 'Give a name or ID for both --token1 and --token2.',
      notAllowed: 'You may not swap tokens by name or ID. Ask the GM.',
      unknownToken: 'There is no token with the name or ID "{name}" on this page.',
      manyTokens: 'Several tokens are called "{name}". Use the token ID instead.',
      needPlayers: 'Give at least one player name or ID.',
      unknownPlayer: 'There is no player with the name or ID "{name}".',
      manyPlayers: 'Several players are called "{name}". Use the player ID instead.',
      macroExists: 'There is already a macro called {macro}.',
      invalid: '"{value}" does not work with {option}. Use one of these: {choices}',
      range: '{option} needs a number of seconds from {min} to {max}.',
      notSaved: 'Nothing was saved, because an option was not valid.',
      nothingToSave: 'Add what to save, such as --preset portal.',
      badSettings: 'These settings are not valid: {settings}. Reset the settings to fix them.',
    },
    help: {
      settings: 'Show or change the settings.',
      reset: 'Put the settings back to their defaults.',
      journal: 'Rebuild the Help and Command Deck handouts.',
      help: 'Show this list.',
      swap: 'Swap the two selected tokens.',
      instant: 'Swap at once, with no effects or waiting.',
      preset: 'Use a preset for this swap.',
      tokens: 'Swap two tokens without selecting them. Put names with spaces in quotes.',
      effects: 'Choose an effect for this swap.',
      mode: 'Show or hide the tokens while they travel.',
      times: 'Set how long each step of this swap takes, in seconds.',
      menu: 'Open the menu.',
      save: 'Save these options for every swap. You do not need to select tokens.',
      check: 'Check the saved settings.',
      macro: 'Create a SwapTokens macro for everyone.',
      access: 'Choose who may swap tokens by name or ID.',
      users: 'Choose the players who may swap by name or ID, or take some off the list.',
    },
    deck: {
      footer: 'Full instructions are in the {help} handout.',
      setupTitle: 'Setup',
      setupDesc: 'The menu, the settings and tools for the GM.',
    },
    handout: {
      versionLabel: 'Version',
      footer: 'Buttons for every action are in the {deck} handout.',
      overview: {
        heading: 'Overview',
        body: 'SwapTokenPositions makes two tokens change places with one command. It can show effects as they go, and players can use it too.',
      },
      quickStart: {
        heading: 'Quick start',
        steps: [
          'Select two tokens on the same page.',
          'Open the menu with !swap-tokens --menu and press a button.',
          'To choose how every swap looks, open Settings or save a preset.',
        ],
      },
      commands: {
        heading: 'Commands',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro: 'Change these from the Settings card or with --set <setting> <value>.',
        colKey: 'Setting',
        colDesc: 'What it does',
      },
      troubleshooting: {
        heading: 'Troubleshooting',
        points: [
          'A name does not work: two tokens share it, or the token is on another page. Use its ID.',
          'The swap is slow: the saved waits add up. Use Swap instantly, or lower them in Settings.',
        ],
      },
      languages: {
        heading: 'Languages',
        body: 'Choose a language in the Settings card, with --set language <code>, or in the Mod settings.',
        colLanguage: 'Language',
        colNative: 'Native name',
        colCode: 'Code',
        switch: 'Click a code to switch to that language.',
      },
      credits: {
        heading: 'Credits',
        thread: 'Forum thread',
        support:
          'Found a problem or have an idea? Post on the forum thread or open an issue on GitHub.',
        author: 'Made by',
      },
      subtitle: 'Two tokens change places, with effects',
      stages: {
        heading: 'The steps of a swap',
        points: [
          'Origin: an effect where both tokens start, then a wait.',
          'Travel: a beam between the tokens while they move, or while they are hidden.',
          "Swap: the tokens take each other's places.",
          'Destination: an effect where both tokens arrive.',
        ],
      },
      presets: {
        heading: 'Presets',
        intro: 'Options you add to a preset replace its own values.',
        colName: 'Name',
        rows: {
          portal: 'A burst of magic, a beam, then a holy burst.',
          lightning: 'A quick beam and a burst.',
          shadow: 'Smoke at both ends.',
          fire: 'Explosions at both ends.',
          magic: 'Magic at both ends.',
          transport: 'The tokens shimmer, vanish and appear in their new places.',
          none: 'The tokens swap at once.',
        },
      },
      names: {
        points: [
          'Names are looked up on the page the players are on. IDs work on any page.',
          'At first only the GM may do this. The GM can allow all players or chosen players in Settings.',
        ],
      },
      upgrading: {
        heading: 'Old options',
        intro: 'Options from version 1 still work, with a reminder.',
        colOld: 'Old',
        colNew: 'New',
      },
    },
  };

  var localeFi = {
    names: {
      help: 'Ohje',
      deck: 'Komentopaneeli',
    },
    titles: {
      settings: 'SwapTokenPositions – asetukset',
      help: 'SwapTokenPositions – ohje',
      override: 'Vain tämä vaihto',
    },
    ready: {
      body: 'SwapTokenPositions {version} on valmis.',
      hint: 'Jos haluat nähdä lyhyen käynnistyskortin aina, kun API-hiekkalaatikko käynnistyy, ota asetus ”{setting}” käyttöön Asetuksissa.',
    },
    menu: {
      on: 'Päällä',
      off: 'Pois päältä',
      handouts: 'Täydet ohjeet monisteissa:',
      swapTitle: 'Vaihda kahden tokenin paikat',
      swapHint: 'Valitse kaksi tokenia samalta sivulta ja paina painiketta.',
      look: 'Vaihdon ulkoasu',
      access: 'Vaihto nimen tai ID:n perusteella',
      general: 'Yleiset',
    },
    values: {
      visible: 'Näkyvissä',
      hidden: 'Piilossa',
      gmOnly: 'Vain pelinjohtaja',
      allPlayers: 'Kaikki pelaajat',
      chosenPlayers: 'Valitut pelaajat',
      nobody: 'Ei kukaan',
      none: 'Ei mitään',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Valikko',
      settings: 'Asetukset',
      help: 'Ohje',
      resetSettings: 'Palauta asetukset',
      rebuild: 'Luo monisteet uudelleen',
      hideReady: 'Piilota latauksessa',
      swap: 'Vaihda paikat',
      instant: 'Vaihda heti',
      installMacro: 'Luo makro',
      checkSettings: 'Tarkista asetukset',
      savePreset: 'Käytä esiasetusta',
    },
    presets: {
      portal: 'Portaali',
      lightning: 'Salama',
      shadow: 'Varjo',
      fire: 'Tuli',
      magic: 'Taika',
      transport: 'Teleportti',
      none: 'Ei tehosteita',
    },
    queries: {
      preset: 'Esiasetus',
      seconds: 'Sekunnit (0–10)',
      players: 'Pelaajien nimet pilkuilla erotettuina',
    },
    settings: {
      language: 'Kieli',
      showReadyMessage: 'Näytä käynnistyskortti latauksessa',
      originFx: 'Lähtötehoste',
      originTime: 'Odotus lähtötehosteen jälkeen',
      travelFx: 'Matkatehoste',
      travelTime: 'Matka-aika',
      travelMode: 'Tokenit matkan aikana',
      swapDelay: 'Odotus ennen vaihtoa',
      destinationTime: 'Odotus ennen saapumistehostetta',
      destinationDelay: 'Lisäodotus ennen saapumistehostetta',
      destinationFx: 'Saapumistehoste',
      tokenInputAccess: 'Kuka saa vaihtaa nimen tai ID:n perusteella',
      tokenInputUsers: 'Valitut pelaajat',
    },
    messages: {
      settingChanged: 'Asetus ”{key}” on nyt {value}.',
      handoutsRebuilt: 'Monisteet ”Ohje” ja ”Komentopaneeli” luotiin uudelleen.',
      welcome:
        'Valitse kaksi tokenia samalta sivulta ja vaihda niiden paikat valikosta, tehosteilla tai ilman.',
      swapped: '{first} ja {second} vaihtoivat paikkaa.',
      unnamed: 'Token nro {number}',
      saved: 'Tallennettu. Kaikki vaihdot näyttävät nyt tältä.',
      settingsReset: 'Asetukset on palautettu oletuksiin.',
      settingsValid: 'Kaikki asetukset kelpaavat.',
      macroInstalled: 'Makro {macro} on valmis, ja kaikki pelaajat näkevät sen.',
      usersAllowed: 'Pelaajat, jotka saavat vaihtaa nimen tai ID:n perusteella: {players}.',
      usersRemoved: 'Poistettu listalta: {players}.',
      usersEmpty: 'Lista on tyhjä, joten vain pelinjohtaja voi vaihtaa nimen tai ID:n perusteella.',
      deprecated: '{old} on vanha valinta. Käytä sen sijaan valintaa {new}.',
    },
    errors: {
      unexpected: 'Jokin meni vikaan: {message}',
      badSetting: 'Tuntematon asetus "{key}". Asetukset: {settings}',
      badValue: '"{value}" ei ole arvo, jonka {key} hyväksyy.',
      noPermission: 'Vain pelinjohtaja voi tehdä tämän.',
      selectTwo: 'Valitse tasan kaksi tokenia. Valittuna nyt: {count}.',
      tokenGone: 'Ainakin yhtä valituista tokeneista ei löytynyt.',
      samePage: 'Molempien tokenien on oltava samalla sivulla.',
      sameToken: 'Valitse kaksi eri tokenia.',
      cancelled: 'Vaihto peruttiin: ainakin yksi tokeneista ei ole enää paikalla.',
      failed: 'Tokenien paikkoja ei voitu vaihtaa.',
      needBoth: 'Anna nimi tai ID sekä valinnalle --token1 että valinnalle --token2.',
      notAllowed: 'Et saa vaihtaa tokeneita nimen tai ID:n perusteella. Kysy pelinjohtajalta.',
      unknownToken: 'Tällä sivulla ei ole tokenia, jonka nimi tai ID on ”{name}”.',
      manyTokens: 'Usean tokenin nimi on ”{name}”. Käytä sen sijaan tokenin ID:tä.',
      needPlayers: 'Anna vähintään yhden pelaajan nimi tai ID.',
      unknownPlayer: 'Pelaajaa, jonka nimi tai ID on ”{name}”, ei ole.',
      manyPlayers: 'Usean pelaajan nimi on ”{name}”. Käytä sen sijaan pelaajan ID:tä.',
      macroExists: 'Makro nimeltä {macro} on jo olemassa.',
      invalid: '”{value}” ei käy valinnalle {option}. Käytä jotakin näistä: {choices}',
      range: '{option} tarvitsee sekuntimäärän väliltä {min}–{max}.',
      notSaved: 'Mitään ei tallennettu, koska jokin valinta ei kelvannut.',
      nothingToSave: 'Lisää tallennettavat valinnat, esimerkiksi --preset portal.',
      badSettings:
        'Nämä asetukset eivät kelpaa: {settings}. Korjaa ne palauttamalla asetukset oletuksiin.',
    },
    help: {
      settings: 'Näytä tai muuta asetuksia.',
      reset: 'Palauta asetukset oletuksiin.',
      journal: 'Luo monisteet ”Ohje” ja ”Komentopaneeli” uudelleen.',
      help: 'Näytä tämä luettelo.',
      swap: 'Vaihtaa kahden valitun tokenin paikat.',
      instant: 'Vaihtaa heti ilman tehosteita tai odotusta.',
      preset: 'Käyttää esiasetusta tässä vaihdossa.',
      tokens:
        'Vaihtaa kahden tokenin paikat ilman valitsemista. Kirjoita välilyöntejä sisältävät nimet lainausmerkkeihin.',
      effects: 'Valitsee tehosteen tähän vaihtoon.',
      mode: 'Näyttää tai piilottaa tokenit matkan aikana.',
      times: 'Määrittää, montako sekuntia vaihdon kukin vaihe kestää.',
      menu: 'Avaa valikon.',
      save: 'Tallentaa nämä valinnat kaikkiin vaihtoihin. Tokeneita ei tarvitse valita.',
      check: 'Tarkistaa tallennetut asetukset.',
      macro: 'Luo SwapTokens-makron kaikille.',
      access: 'Määrittää, kuka saa vaihtaa tokeneita nimen tai ID:n perusteella.',
      users:
        'Määrittää, ketkä pelaajat saavat vaihtaa nimen tai ID:n perusteella, tai poistaa pelaajia listalta.',
    },
    deck: {
      footer: 'Täydet ohjeet ovat monisteessa ”{help}”.',
      setupTitle: 'Käyttöönotto',
      setupDesc: 'Valikko, asetukset ja pelinjohtajan työkalut.',
    },
    handout: {
      versionLabel: 'Versio',
      footer: 'Jokaisen toiminnon painikkeet ovat monisteessa ”{deck}”.',
      overview: {
        heading: 'Yleiskatsaus',
        body: 'SwapTokenPositions vaihtaa kahden tokenin paikat yhdellä komennolla. Se voi näyttää samalla tehosteita, ja myös pelaajat voivat käyttää sitä.',
      },
      quickStart: {
        heading: 'Pika-aloitus',
        steps: [
          'Valitse kaksi tokenia samalta sivulta.',
          'Avaa valikko komennolla !swap-tokens --menu ja paina painiketta.',
          'Valitse kaikkien vaihtojen ulkoasu Asetuksista tai tallentamalla esiasetus.',
        ],
      },
      commands: {
        heading: 'Komennot',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        intro: 'Muuta näitä Asetukset-kortilta tai komennolla --set <setting> <value>.',
        colKey: 'Asetus',
        colDesc: 'Mitä se tekee',
      },
      troubleshooting: {
        heading: 'Vianmääritys',
        points: [
          'Nimi ei toimi: se on kahdella tokenilla, tai token on toisella sivulla. Käytä sen ID:tä.',
          'Vaihto on hidas: tallennetut odotukset lasketaan yhteen. Käytä painiketta ”Vaihda heti” tai lyhennä niitä Asetuksissa.',
        ],
      },
      languages: {
        heading: 'Kielet',
        body: 'Valitse kieli Asetukset-kortilta, komennolla --set language <code> tai Modin asetuksista.',
        colLanguage: 'Kieli',
        colNative: 'Nimi omalla kielellä',
        colCode: 'Koodi',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
      },
      credits: {
        heading: 'Tekijät',
        thread: 'Foorumiketju',
        support:
          'Löysitkö ongelman tai onko sinulla idea? Kirjoita foorumiketjuun tai avaa issue GitHubissa.',
        author: 'Tekijä:',
      },
      subtitle: 'Kaksi tokenia vaihtaa paikkaa tehosteiden kera',
      stages: {
        heading: 'Vaihdon vaiheet',
        points: [
          'Lähtö: tehoste molempien tokenien lähtöpaikassa ja sitten odotus.',
          'Matka: säde tokenien välillä, kun ne liikkuvat tai ovat piilossa.',
          'Vaihto: tokenit siirtyvät toistensa paikoille.',
          'Saapuminen: tehoste siellä, minne tokenit saapuvat.',
        ],
      },
      presets: {
        heading: 'Esiasetukset',
        intro: 'Esiasetukseen lisätyt valinnat korvaavat sen omat arvot.',
        colName: 'Nimi',
        rows: {
          portal: 'Taikapurkaus, säde ja sitten pyhä purkaus.',
          lightning: 'Nopea säde ja purkaus.',
          shadow: 'Savua molemmissa päissä.',
          fire: 'Räjähdyksiä molemmissa päissä.',
          magic: 'Taikaa molemmissa päissä.',
          transport: 'Tokenit väreilevät, katoavat ja ilmestyvät uusille paikoilleen.',
          none: 'Tokenit vaihtavat paikkaa heti.',
        },
      },
      names: {
        points: [
          'Nimiä haetaan sivulta, jolla pelaajat ovat. ID:t toimivat millä tahansa sivulla.',
          'Aluksi vain pelinjohtaja saa tehdä näin. Hän voi sallia sen Asetuksissa kaikille tai valituille pelaajille.',
        ],
      },
      upgrading: {
        heading: 'Vanhat valinnat',
        intro: 'Version 1 valinnat toimivat edelleen, mutta niistä muistutetaan.',
        colOld: 'Vanha',
        colNew: 'Uusi',
      },
    },
  };

  var localeFr = {
    names: {
      help: 'Aide',
      deck: 'Panneau de commandes',
    },
    titles: {
      settings: 'Réglages de SwapTokenPositions',
      help: 'Aide de SwapTokenPositions',
      override: 'Cet échange seulement',
    },
    ready: {
      body: 'SwapTokenPositions {version} est prêt.',
      hint: "Pour voir une courte carte « prêt » à chaque démarrage du bac à sable de l'API, activez « {setting} » dans les Réglages.",
    },
    menu: {
      on: 'Activé',
      off: 'Désactivé',
      handouts: 'Aide complète dans les documents :',
      swapTitle: 'Échanger deux jetons',
      swapHint: 'Sélectionnez deux jetons sur la même page, puis appuyez sur un bouton.',
      look: 'Apparence d’un échange',
      access: 'Échanger par nom ou ID',
      general: 'Général',
    },
    values: {
      visible: 'Visibles',
      hidden: 'Cachés',
      gmOnly: 'MJ seulement',
      allPlayers: 'Tous les joueurs',
      chosenPlayers: 'Joueurs choisis',
      nobody: 'Personne',
      none: 'Aucun',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Réglages',
      help: 'Aide',
      resetSettings: 'Réinitialiser les réglages',
      rebuild: 'Recréer les documents',
      hideReady: 'Masquer au chargement',
      swap: 'Échanger',
      instant: 'Échange immédiat',
      installMacro: 'Créer la macro',
      checkSettings: 'Vérifier les réglages',
      savePreset: 'Utiliser un préréglage',
    },
    presets: {
      portal: 'Portail',
      lightning: 'Éclair',
      shadow: 'Ombre',
      fire: 'Feu',
      magic: 'Magie',
      transport: 'Téléporteur',
      none: 'Aucun effet',
    },
    queries: {
      preset: 'Préréglage',
      seconds: 'Secondes (0 à 10)',
      players: 'Noms des joueurs séparés par des virgules',
    },
    settings: {
      language: 'Langue',
      showReadyMessage: 'Afficher le message « prêt » au chargement',
      originFx: 'Effet de départ',
      originTime: 'Attente après l’effet de départ',
      travelFx: 'Effet de trajet',
      travelTime: 'Durée du trajet',
      travelMode: 'Jetons pendant le trajet',
      swapDelay: 'Attente avant l’échange',
      destinationTime: 'Attente avant l’effet d’arrivée',
      destinationDelay: 'Attente en plus avant l’effet d’arrivée',
      destinationFx: 'Effet d’arrivée',
      tokenInputAccess: 'Qui peut échanger par nom ou ID',
      tokenInputUsers: 'Joueurs choisis',
    },
    messages: {
      settingChanged: '« {key} » passe à {value}.',
      handoutsRebuilt: 'Les documents Aide et Panneau de commandes ont été recréés.',
      welcome:
        'Sélectionnez deux jetons sur la même page et ouvrez le menu pour les échanger, avec ou sans effets.',
      swapped: '{first} et {second} ont échangé leurs places.',
      unnamed: 'Jeton {number}',
      saved: 'Enregistré. Tous les échanges auront cette apparence.',
      settingsReset: 'Les réglages sont revenus par défaut.',
      settingsValid: 'Tous les réglages sont valides.',
      macroInstalled: 'La macro {macro} est prête et visible par tous les joueurs.',
      usersAllowed: 'Joueurs pouvant échanger par nom ou ID : {players}.',
      usersRemoved: 'Retirés de la liste : {players}.',
      usersEmpty: 'La liste est vide : seul le MJ peut échanger par nom ou ID.',
      deprecated: '{old} est une ancienne option. Utilisez plutôt {new}.',
    },
    errors: {
      unexpected: 'Une erreur s’est produite : {message}',
      badSetting: 'Réglage inconnu « {key} ». Réglages : {settings}',
      badValue: '« {value} » n’est pas une valeur acceptée par {key}.',
      noPermission: 'Seul le MJ peut faire cela.',
      selectTwo: 'Sélectionnez exactement deux jetons. Sélection actuelle : {count}.',
      tokenGone: 'Au moins un des jetons sélectionnés est introuvable.',
      samePage: 'Les deux jetons doivent être sur la même page.',
      sameToken: 'Choisissez deux jetons différents.',
      cancelled: 'Échange annulé : au moins un des jetons n’est plus là.',
      failed: 'Les jetons n’ont pas pu être échangés.',
      needBoth: 'Donnez un nom ou un ID pour --token1 et pour --token2.',
      notAllowed: 'Vous ne pouvez pas échanger des jetons par nom ou ID. Demandez au MJ.',
      unknownToken: 'Aucun jeton n’a le nom ou l’ID « {name} » sur cette page.',
      manyTokens: 'Plusieurs jetons s’appellent « {name} ». Utilisez plutôt l’ID du jeton.',
      needPlayers: 'Donnez au moins un nom ou un ID de joueur.',
      unknownPlayer: 'Aucun joueur n’a le nom ou l’ID « {name} ».',
      manyPlayers: 'Plusieurs joueurs s’appellent « {name} ». Utilisez plutôt l’ID du joueur.',
      macroExists: 'Il existe déjà une macro appelée {macro}.',
      invalid: '« {value} » ne convient pas à {option}. Choix possibles : {choices}',
      range: '{option} demande un nombre de secondes entre {min} et {max}.',
      notSaved: 'Rien n’a été enregistré, car une option n’était pas valide.',
      nothingToSave: 'Ajoutez ce qu’il faut enregistrer, par exemple --preset portal.',
      badSettings:
        'Ces réglages ne sont pas valides : {settings}. Réinitialisez les réglages pour les corriger.',
    },
    help: {
      settings: 'Affiche ou modifie les réglages.',
      reset: 'Remet les réglages par défaut.',
      journal: 'Recrée les documents Aide et Panneau de commandes.',
      help: 'Affiche cette liste.',
      swap: 'Échange les deux jetons sélectionnés.',
      instant: 'Échange tout de suite, sans effet ni attente.',
      preset: 'Utilise un préréglage pour cet échange.',
      tokens:
        'Échange deux jetons sans les sélectionner. Mettez entre guillemets les noms contenant des espaces.',
      effects: 'Choisit un effet pour cet échange.',
      mode: 'Montre ou cache les jetons pendant le trajet.',
      times: 'Règle la durée de chaque étape de cet échange, en secondes.',
      menu: 'Ouvre le menu.',
      save: 'Enregistre ces options pour tous les échanges. Inutile de sélectionner des jetons.',
      check: 'Vérifie les réglages enregistrés.',
      macro: 'Crée une macro SwapTokens pour tout le monde.',
      access: 'Choisit qui peut échanger des jetons par nom ou ID.',
      users: 'Choisit les joueurs qui peuvent échanger par nom ou ID, ou en retire de la liste.',
    },
    deck: {
      footer: 'Les instructions complètes sont dans le document {help}.',
      setupTitle: 'Configuration',
      setupDesc: 'Le menu, les réglages et les outils du MJ.',
    },
    handout: {
      versionLabel: 'Version',
      footer: 'Les boutons de chaque action sont dans le document {deck}.',
      overview: {
        heading: 'Présentation',
        body: 'SwapTokenPositions fait changer de place deux jetons en une commande. Des effets peuvent accompagner l’échange, et les joueurs peuvent aussi s’en servir.',
      },
      quickStart: {
        heading: 'Démarrage rapide',
        steps: [
          'Sélectionnez deux jetons sur la même page.',
          'Ouvrez le menu avec !swap-tokens --menu et appuyez sur un bouton.',
          'Pour choisir l’apparence de tous les échanges, ouvrez les Réglages ou enregistrez un préréglage.',
        ],
      },
      commands: {
        heading: 'Commandes',
        colCommand: 'Commande',
        colDesc: 'Effet',
      },
      settings: {
        heading: 'Réglages',
        intro: 'Modifiez-les depuis la carte Réglages ou avec --set <setting> <value>.',
        colKey: 'Réglage',
        colDesc: 'Effet',
      },
      troubleshooting: {
        heading: 'Dépannage',
        points: [
          'Un nom ne marche pas : deux jetons le portent, ou le jeton est sur une autre page. Utilisez son ID.',
          'L’échange est lent : les attentes enregistrées s’additionnent. Utilisez « Échange immédiat » ou réduisez-les dans les Réglages.',
        ],
      },
      languages: {
        heading: 'Langues',
        body: 'Choisissez une langue depuis la carte Réglages, avec --set language <code>, ou dans les paramètres du Mod sur Roll20.',
        colLanguage: 'Langue',
        colNative: 'Nom dans la langue',
        colCode: 'Code',
        switch: 'Cliquez sur un code pour passer à cette langue.',
      },
      credits: {
        heading: 'Crédits',
        thread: 'Fil du forum',
        support:
          'Un problème ou une idée ? Écrivez sur le fil du forum ou ouvrez un ticket sur GitHub.',
        author: 'Créé par',
      },
      subtitle: 'Deux jetons changent de place, avec des effets',
      stages: {
        heading: 'Les étapes d’un échange',
        points: [
          'Départ : un effet là où se trouvent les deux jetons, puis une attente.',
          'Trajet : un rayon entre les jetons pendant qu’ils se déplacent ou qu’ils sont cachés.',
          'Échange : chaque jeton prend la place de l’autre.',
          'Arrivée : un effet là où arrivent les deux jetons.',
        ],
      },
      presets: {
        heading: 'Préréglages',
        intro: 'Les options ajoutées à un préréglage remplacent ses propres valeurs.',
        colName: 'Nom',
        rows: {
          portal: 'Une explosion de magie, un rayon, puis une explosion sacrée.',
          lightning: 'Un rayon rapide et une explosion.',
          shadow: 'De la fumée aux deux extrémités.',
          fire: 'Des explosions aux deux extrémités.',
          magic: 'De la magie aux deux extrémités.',
          transport:
            'Les jetons scintillent, disparaissent et réapparaissent à leur nouvelle place.',
          none: 'Les jetons changent de place immédiatement.',
        },
      },
      names: {
        points: [
          'Les noms sont cherchés sur la page où se trouvent les joueurs. Les ID marchent sur toutes les pages.',
          'Au début, seul le MJ peut le faire. Il peut l’autoriser à tous les joueurs ou à certains dans les Réglages.',
        ],
      },
      upgrading: {
        heading: 'Anciennes options',
        intro: 'Les options de la version 1 marchent encore, avec un rappel.',
        colOld: 'Avant',
        colNew: 'Maintenant',
      },
    },
  };

  var localeDe = {
    names: {
      help: 'Hilfe',
      deck: 'Command Deck',
    },
    titles: {
      settings: 'SwapTokenPositions-Einstellungen',
      help: 'SwapTokenPositions-Hilfe',
      override: 'Nur dieser Tausch',
    },
    ready: {
      body: 'SwapTokenPositions {version} ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    menu: {
      on: 'An',
      off: 'Aus',
      handouts: 'Vollständige Hilfe in den Handouts:',
      swapTitle: 'Zwei Token tauschen',
      swapHint: 'Wähle zwei Token auf derselben Seite aus und klicke auf eine Schaltfläche.',
      look: 'So sieht ein Tausch aus',
      access: 'Tauschen per Name oder ID',
      general: 'Allgemein',
    },
    values: {
      visible: 'Sichtbar',
      hidden: 'Verborgen',
      gmOnly: 'Nur SL',
      allPlayers: 'Alle Spieler',
      chosenPlayers: 'Ausgewählte Spieler',
      nobody: 'Niemand',
      none: 'Keiner',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menü',
      settings: 'Einstellungen',
      help: 'Hilfe',
      resetSettings: 'Einstellungen zurücksetzen',
      rebuild: 'Handouts neu erstellen',
      hideReady: 'Beim Laden ausblenden',
      swap: 'Tauschen',
      instant: 'Sofort tauschen',
      installMacro: 'Makro anlegen',
      checkSettings: 'Einstellungen prüfen',
      savePreset: 'Vorlage verwenden',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Blitz',
      shadow: 'Schatten',
      fire: 'Feuer',
      magic: 'Magie',
      transport: 'Transporter',
      none: 'Keine Effekte',
    },
    queries: {
      preset: 'Vorlage',
      seconds: 'Sekunden (0 bis 10)',
      players: 'Spielernamen durch Kommas getrennt',
    },
    settings: {
      language: 'Sprache',
      showReadyMessage: 'Bereit-Meldung beim Laden zeigen',
      originFx: 'Starteffekt',
      originTime: 'Pause nach dem Starteffekt',
      travelFx: 'Reiseeffekt',
      travelTime: 'Reisezeit',
      travelMode: 'Token unterwegs',
      swapDelay: 'Pause vor dem Tausch',
      destinationTime: 'Pause vor dem Zieleffekt',
      destinationDelay: 'Zusätzliche Pause vor dem Zieleffekt',
      destinationFx: 'Zieleffekt',
      tokenInputAccess: 'Wer per Name oder ID tauschen darf',
      tokenInputUsers: 'Ausgewählte Spieler',
    },
    messages: {
      settingChanged: '„{key}“ steht jetzt auf {value}.',
      handoutsRebuilt: 'Die Handouts Hilfe und Command Deck wurden neu erstellt.',
      welcome:
        'Wähle zwei Token auf derselben Seite aus und öffne das Menü, um sie mit oder ohne Effekte zu tauschen.',
      swapped: '{first} und {second} haben die Plätze getauscht.',
      unnamed: 'Token {number}',
      saved: 'Gespeichert. Jeder Tausch sieht jetzt so aus.',
      settingsReset: 'Die Einstellungen stehen wieder auf Standard.',
      settingsValid: 'Alle Einstellungen sind gültig.',
      macroInstalled: 'Das Makro {macro} ist bereit und für alle Spieler sichtbar.',
      usersAllowed: 'Diese Spieler dürfen per Name oder ID tauschen: {players}.',
      usersRemoved: 'Von der Liste entfernt: {players}.',
      usersEmpty: 'Die Liste ist leer, daher kann nur die SL per Name oder ID tauschen.',
      deprecated: '{old} ist eine alte Option. Verwende stattdessen {new}.',
    },
    errors: {
      unexpected: 'Etwas ist schiefgelaufen: {message}',
      badSetting: 'Unbekannte Einstellung „{key}“. Einstellungen: {settings}',
      badValue: '„{value}“ ist kein gültiger Wert für {key}.',
      noPermission: 'Das darf nur die SL.',
      selectTwo: 'Wähle genau zwei Token aus. Zurzeit ausgewählt: {count}.',
      tokenGone: 'Mindestens einer der ausgewählten Token wurde nicht gefunden.',
      samePage: 'Beide Token müssen auf derselben Seite sein.',
      sameToken: 'Wähle zwei verschiedene Token.',
      cancelled: 'Tausch abgebrochen: Mindestens einer der Token ist nicht mehr da.',
      failed: 'Die Token konnten nicht getauscht werden.',
      needBoth: 'Gib für --token1 und --token2 jeweils einen Namen oder eine ID an.',
      notAllowed: 'Du darfst Token nicht per Name oder ID tauschen. Frag die SL.',
      unknownToken: 'Auf dieser Seite gibt es keinen Token mit dem Namen oder der ID „{name}“.',
      manyTokens: 'Mehrere Token heißen „{name}“. Verwende stattdessen die Token-ID.',
      needPlayers: 'Gib mindestens einen Spielernamen oder eine ID an.',
      unknownPlayer: 'Es gibt keinen Spieler mit dem Namen oder der ID „{name}“.',
      manyPlayers: 'Mehrere Spieler heißen „{name}“. Verwende stattdessen die Spieler-ID.',
      macroExists: 'Es gibt schon ein Makro namens {macro}.',
      invalid: '„{value}“ passt nicht zu {option}. Möglich sind: {choices}',
      range: '{option} braucht eine Zahl von {min} bis {max} Sekunden.',
      notSaved: 'Nichts wurde gespeichert, weil eine Option ungültig war.',
      nothingToSave: 'Gib an, was gespeichert werden soll, zum Beispiel --preset portal.',
      badSettings:
        'Diese Einstellungen sind ungültig: {settings}. Setze die Einstellungen zurück, um das zu beheben.',
    },
    help: {
      settings: 'Zeigt oder ändert die Einstellungen.',
      reset: 'Setzt die Einstellungen auf Standard zurück.',
      journal: 'Erstellt die Handouts Hilfe und Command Deck neu.',
      help: 'Zeigt diese Liste.',
      swap: 'Tauscht die zwei ausgewählten Token.',
      instant: 'Tauscht sofort, ohne Effekte und Pausen.',
      preset: 'Verwendet eine Vorlage für diesen Tausch.',
      tokens:
        'Tauscht zwei Token, ohne sie auszuwählen. Setze Namen mit Leerzeichen in Anführungszeichen.',
      effects: 'Wählt einen Effekt für diesen Tausch.',
      mode: 'Zeigt oder verbirgt die Token unterwegs.',
      times: 'Legt fest, wie viele Sekunden jeder Schritt dieses Tauschs dauert.',
      menu: 'Öffnet das Menü.',
      save: 'Speichert diese Optionen für jeden Tausch. Dafür müssen keine Token ausgewählt sein.',
      check: 'Prüft die gespeicherten Einstellungen.',
      macro: 'Legt für alle ein Makro namens SwapTokens an.',
      access: 'Legt fest, wer Token per Name oder ID tauschen darf.',
      users:
        'Legt fest, welche Spieler per Name oder ID tauschen dürfen, oder streicht sie von der Liste.',
    },
    deck: {
      footer: 'Die vollständige Anleitung steht im Handout {help}.',
      setupTitle: 'Einrichtung',
      setupDesc: 'Das Menü, die Einstellungen und Werkzeuge für die SL.',
    },
    handout: {
      versionLabel: 'Version',
      footer: 'Schaltflächen für jede Aktion findest du im Handout {deck}.',
      overview: {
        heading: 'Überblick',
        body: 'Mit SwapTokenPositions tauschen zwei Token mit einem Befehl die Plätze. Dabei können Effekte erscheinen, und auch Spieler können den Befehl nutzen.',
      },
      quickStart: {
        heading: 'Schnellstart',
        steps: [
          'Wähle zwei Token auf derselben Seite aus.',
          'Öffne das Menü mit !swap-tokens --menu und klicke auf eine Schaltfläche.',
          'Wie jeder Tausch aussieht, legst du in den Einstellungen oder mit einer gespeicherten Vorlage fest.',
        ],
      },
      commands: {
        heading: 'Befehle',
        colCommand: 'Befehl',
        colDesc: 'Wirkung',
      },
      settings: {
        heading: 'Einstellungen',
        intro: 'Ändere sie auf der Karte Einstellungen oder mit --set <setting> <value>.',
        colKey: 'Einstellung',
        colDesc: 'Wirkung',
      },
      troubleshooting: {
        heading: 'Fehlerbehebung',
        points: [
          'Ein Name funktioniert nicht: Zwei Token heißen so, oder der Token ist auf einer anderen Seite. Verwende die ID.',
          'Der Tausch ist langsam: Die gespeicherten Pausen summieren sich. Nutze „Sofort tauschen“ oder verkürze sie in den Einstellungen.',
        ],
      },
      languages: {
        heading: 'Sprachen',
        body: 'Wähle eine Sprache auf der Karte Einstellungen, mit --set language <code> oder in den Mod-Einstellungen von Roll20.',
        colLanguage: 'Sprache',
        colNative: 'Eigenname',
        colCode: 'Code',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
      },
      credits: {
        heading: 'Danksagung',
        thread: 'Forenthread',
        support:
          'Ein Problem gefunden oder eine Idee? Schreib im Forenthread oder eröffne ein Issue auf GitHub.',
        author: 'Erstellt von',
      },
      subtitle: 'Zwei Token tauschen die Plätze, mit Effekten',
      stages: {
        heading: 'Die Schritte eines Tauschs',
        points: [
          'Start: ein Effekt am Ausgangspunkt beider Token, dann eine Pause.',
          'Reise: ein Strahl zwischen den Token, während sie sich bewegen oder verborgen sind.',
          'Tausch: Die Token nehmen den Platz des jeweils anderen ein.',
          'Ziel: ein Effekt dort, wo beide Token ankommen.',
        ],
      },
      presets: {
        heading: 'Vorlagen',
        intro: 'Optionen, die du zu einer Vorlage angibst, ersetzen deren eigene Werte.',
        colName: 'Name',
        rows: {
          portal: 'Ein magischer Ausbruch, ein Strahl, dann ein heiliger Ausbruch.',
          lightning: 'Ein schneller Strahl und ein Ausbruch.',
          shadow: 'Rauch an beiden Enden.',
          fire: 'Explosionen an beiden Enden.',
          magic: 'Magie an beiden Enden.',
          transport: 'Die Token schimmern, verschwinden und tauchen an ihren neuen Plätzen auf.',
          none: 'Die Token tauschen sofort.',
        },
      },
      names: {
        points: [
          'Namen werden auf der Seite gesucht, auf der die Spieler sind. IDs funktionieren auf jeder Seite.',
          'Anfangs darf das nur die SL. In den Einstellungen kann sie es allen oder ausgewählten Spielern erlauben.',
        ],
      },
      upgrading: {
        heading: 'Alte Optionen',
        intro: 'Optionen aus Version 1 funktionieren weiterhin, mit einem Hinweis.',
        colOld: 'Alt',
        colNew: 'Neu',
      },
    },
  };

  var localeEl = {
    names: {
      help: 'Βοήθεια',
      deck: 'Πίνακας εντολών',
    },
    titles: {
      settings: 'SwapTokenPositions: Ρυθμίσεις',
      help: 'SwapTokenPositions: Βοήθεια',
      override: 'Μόνο αυτή η ανταλλαγή',
    },
    ready: {
      body: 'Το SwapTokenPositions {version} είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    menu: {
      on: 'Ενεργό',
      off: 'Ανενεργό',
      handouts: 'Πλήρης βοήθεια στα φυλλάδια:',
      swapTitle: 'Ανταλλαγή δύο πιονιών',
      swapHint: 'Επιλέξτε δύο πιόνια στην ίδια σελίδα και πατήστε ένα κουμπί.',
      look: 'Εμφάνιση της ανταλλαγής',
      access: 'Ανταλλαγή με όνομα ή ID',
      general: 'Γενικά',
    },
    values: {
      visible: 'Ορατά',
      hidden: 'Κρυφά',
      gmOnly: 'Μόνο ο GM',
      allPlayers: 'Όλοι οι παίκτες',
      chosenPlayers: 'Επιλεγμένοι παίκτες',
      nobody: 'Κανένας',
      none: 'Κανένα',
      seconds: '{count} δ.',
    },
    buttons: {
      menu: 'Μενού',
      settings: 'Ρυθμίσεις',
      help: 'Βοήθεια',
      resetSettings: 'Επαναφορά ρυθμίσεων',
      rebuild: 'Αναδημιουργία φυλλαδίων',
      hideReady: 'Απόκρυψη κατά τη φόρτωση',
      swap: 'Ανταλλαγή',
      instant: 'Άμεση ανταλλαγή',
      installMacro: 'Δημιουργία μακροεντολής',
      checkSettings: 'Έλεγχος ρυθμίσεων',
      savePreset: 'Χρήση προτύπου',
    },
    presets: {
      portal: 'Πύλη',
      lightning: 'Αστραπή',
      shadow: 'Σκιά',
      fire: 'Φωτιά',
      magic: 'Μαγεία',
      transport: 'Τηλεμεταφορά',
      none: 'Χωρίς εφέ',
    },
    queries: {
      preset: 'Πρότυπο',
      seconds: 'Δευτερόλεπτα (0 έως 10)',
      players: 'Ονόματα παικτών χωρισμένα με κόμμα',
    },
    settings: {
      language: 'Γλώσσα',
      showReadyMessage: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
      originFx: 'Εφέ αφετηρίας',
      originTime: 'Αναμονή μετά το εφέ αφετηρίας',
      travelFx: 'Εφέ διαδρομής',
      travelTime: 'Διάρκεια διαδρομής',
      travelMode: 'Πιόνια στη διαδρομή',
      swapDelay: 'Αναμονή πριν από την ανταλλαγή',
      destinationTime: 'Αναμονή πριν από το εφέ άφιξης',
      destinationDelay: 'Επιπλέον αναμονή πριν από το εφέ άφιξης',
      destinationFx: 'Εφέ άφιξης',
      tokenInputAccess: 'Ποιος μπορεί να ανταλλάσσει με όνομα ή ID',
      tokenInputUsers: 'Επιλεγμένοι παίκτες',
    },
    messages: {
      settingChanged: '{key}: τώρα {value}.',
      handoutsRebuilt: 'Τα φυλλάδια «Βοήθεια» και «Πίνακας εντολών» δημιουργήθηκαν ξανά.',
      welcome:
        'Επιλέξτε δύο πιόνια στην ίδια σελίδα και ανοίξτε το μενού για να αλλάξουν θέσεις, με ή χωρίς εφέ.',
      swapped: '{first} και {second}: άλλαξαν θέσεις.',
      unnamed: 'Πιόνι {number}',
      saved: 'Αποθηκεύτηκε. Έτσι θα φαίνεται πλέον κάθε ανταλλαγή.',
      settingsReset: 'Οι ρυθμίσεις επανήλθαν στις προεπιλογές.',
      settingsValid: 'Όλες οι ρυθμίσεις είναι έγκυρες.',
      macroInstalled: 'Η μακροεντολή {macro} είναι έτοιμη και τη βλέπουν όλοι οι παίκτες.',
      usersAllowed: 'Παίκτες που μπορούν να ανταλλάσσουν με όνομα ή ID: {players}.',
      usersRemoved: 'Αφαιρέθηκαν από τη λίστα: {players}.',
      usersEmpty: 'Η λίστα είναι κενή, οπότε μόνο ο GM μπορεί να ανταλλάσσει με όνομα ή ID.',
      deprecated: 'Η επιλογή {old} είναι παλιά. Χρησιμοποιήστε την {new}.',
    },
    errors: {
      unexpected: 'Κάτι πήγε στραβά: {message}',
      badSetting: 'Άγνωστη ρύθμιση "{key}". Ρυθμίσεις: {settings}',
      badValue: 'Το "{value}" δεν είναι αποδεκτή τιμή για το {key}.',
      noPermission: 'Αυτό μπορεί να το κάνει μόνο ο GM.',
      selectTwo: 'Επιλέξτε ακριβώς δύο πιόνια. Επιλεγμένα τώρα: {count}.',
      tokenGone: 'Τουλάχιστον ένα από τα επιλεγμένα πιόνια δεν βρέθηκε.',
      samePage: 'Τα δύο πιόνια πρέπει να είναι στην ίδια σελίδα.',
      sameToken: 'Επιλέξτε δύο διαφορετικά πιόνια.',
      cancelled: 'Η ανταλλαγή ακυρώθηκε: τουλάχιστον ένα από τα πιόνια δεν υπάρχει πια.',
      failed: 'Δεν ήταν δυνατή η ανταλλαγή των πιονιών.',
      needBoth: 'Δώστε όνομα ή ID και για το --token1 και για το --token2.',
      notAllowed: 'Δεν μπορείτε να ανταλλάσσετε πιόνια με όνομα ή ID. Ρωτήστε τον GM.',
      unknownToken: 'Δεν υπάρχει πιόνι με όνομα ή ID «{name}» σε αυτή τη σελίδα.',
      manyTokens: 'Πολλά πιόνια λέγονται «{name}». Χρησιμοποιήστε το ID του πιονιού.',
      needPlayers: 'Δώστε τουλάχιστον ένα όνομα ή ID παίκτη.',
      unknownPlayer: 'Δεν υπάρχει παίκτης με όνομα ή ID «{name}».',
      manyPlayers: 'Πολλοί παίκτες λέγονται «{name}». Χρησιμοποιήστε το ID του παίκτη.',
      macroExists: 'Υπάρχει ήδη μακροεντολή με όνομα {macro}.',
      invalid: 'Το «{value}» δεν ταιριάζει στο {option}. Χρησιμοποιήστε ένα από αυτά: {choices}',
      range: 'Το {option} χρειάζεται αριθμό δευτερολέπτων από {min} έως {max}.',
      notSaved: 'Δεν αποθηκεύτηκε τίποτα, επειδή μια επιλογή δεν ήταν έγκυρη.',
      nothingToSave: 'Προσθέστε αυτό που θέλετε να αποθηκευτεί, όπως --preset portal.',
      badSettings:
        'Αυτές οι ρυθμίσεις δεν είναι έγκυρες: {settings}. Επαναφέρετε τις ρυθμίσεις για να διορθωθούν.',
    },
    help: {
      settings: 'Εμφάνιση ή αλλαγή των ρυθμίσεων.',
      reset: 'Επαναφορά των ρυθμίσεων στις προεπιλογές.',
      journal: 'Αναδημιουργία των φυλλαδίων «Βοήθεια» και «Πίνακας εντολών».',
      help: 'Εμφάνιση αυτής της λίστας.',
      swap: 'Ανταλλάσσει τα δύο επιλεγμένα πιόνια.',
      instant: 'Ανταλλάσσει αμέσως, χωρίς εφέ ή αναμονή.',
      preset: 'Χρησιμοποιεί ένα πρότυπο για αυτή την ανταλλαγή.',
      tokens:
        'Ανταλλάσσει δύο πιόνια χωρίς να τα επιλέξετε. Βάλτε σε εισαγωγικά τα ονόματα με κενά.',
      effects: 'Ορίζει ένα εφέ για αυτή την ανταλλαγή.',
      mode: 'Δείχνει ή κρύβει τα πιόνια στη διαδρομή.',
      times: 'Ορίζει πόσα δευτερόλεπτα διαρκεί κάθε βήμα αυτής της ανταλλαγής.',
      menu: 'Ανοίγει το μενού.',
      save: 'Αποθηκεύει αυτές τις επιλογές για κάθε ανταλλαγή. Δεν χρειάζεται να επιλέξετε πιόνια.',
      check: 'Ελέγχει τις αποθηκευμένες ρυθμίσεις.',
      macro: 'Δημιουργεί μια μακροεντολή SwapTokens για όλους.',
      access: 'Ορίζει ποιος μπορεί να ανταλλάσσει πιόνια με όνομα ή ID.',
      users:
        'Ορίζει ποιοι παίκτες μπορούν να ανταλλάσσουν με όνομα ή ID ή αφαιρεί κάποιους από τη λίστα.',
    },
    deck: {
      footer: 'Πλήρεις οδηγίες θα βρείτε στο φυλλάδιο «{help}».',
      setupTitle: 'Προετοιμασία',
      setupDesc: 'Το μενού, οι ρυθμίσεις και τα εργαλεία του GM.',
    },
    handout: {
      versionLabel: 'Έκδοση',
      footer: 'Κουμπιά για κάθε ενέργεια θα βρείτε στο φυλλάδιο «{deck}».',
      overview: {
        heading: 'Επισκόπηση',
        body: 'Το SwapTokenPositions αλλάζει τις θέσεις δύο πιονιών με μία εντολή. Μπορεί να δείχνει και εφέ, και το χρησιμοποιούν και οι παίκτες.',
      },
      quickStart: {
        heading: 'Γρήγορη εκκίνηση',
        steps: [
          'Επιλέξτε δύο πιόνια στην ίδια σελίδα.',
          'Ανοίξτε το μενού με !swap-tokens --menu και πατήστε ένα κουμπί.',
          'Για να ορίσετε πώς φαίνεται κάθε ανταλλαγή, ανοίξτε τις Ρυθμίσεις ή αποθηκεύστε ένα πρότυπο.',
        ],
      },
      commands: {
        heading: 'Εντολές',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro: 'Αλλάξτε τις από την κάρτα Ρυθμίσεων ή με --set <setting> <value>.',
        colKey: 'Ρύθμιση',
        colDesc: 'Τι κάνει',
      },
      troubleshooting: {
        heading: 'Αντιμετώπιση προβλημάτων',
        points: [
          'Ένα όνομα δεν λειτουργεί: το έχουν δύο πιόνια ή το πιόνι είναι σε άλλη σελίδα. Χρησιμοποιήστε το ID του.',
          'Η ανταλλαγή αργεί: οι αποθηκευμένες αναμονές αθροίζονται. Πατήστε «Άμεση ανταλλαγή» ή μειώστε τις στις Ρυθμίσεις.',
        ],
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Επιλέξτε γλώσσα στην κάρτα Ρυθμίσεων, με --set language <code> ή στις ρυθμίσεις του Mod.',
        colLanguage: 'Γλώσσα',
        colNative: 'Όνομα στη γλώσσα',
        colCode: 'Κωδικός',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
      },
      credits: {
        heading: 'Συντελεστές',
        thread: 'Θέμα στο φόρουμ',
        support:
          'Βρήκατε πρόβλημα ή έχετε μια ιδέα; Γράψτε στο θέμα του φόρουμ ή ανοίξτε ένα αίτημα στο GitHub.',
        author: 'Δημιουργός:',
      },
      subtitle: 'Δύο πιόνια αλλάζουν θέσεις, με εφέ',
      stages: {
        heading: 'Τα βήματα μιας ανταλλαγής',
        points: [
          'Αφετηρία: ένα εφέ εκεί όπου ξεκινούν τα δύο πιόνια και μετά αναμονή.',
          'Διαδρομή: μια δέσμη ανάμεσα στα πιόνια όσο κινούνται ή είναι κρυφά.',
          'Ανταλλαγή: κάθε πιόνι παίρνει τη θέση του άλλου.',
          'Άφιξη: ένα εφέ εκεί όπου φτάνουν τα δύο πιόνια.',
        ],
      },
      presets: {
        heading: 'Πρότυπα',
        intro: 'Οι επιλογές που προσθέτετε σε ένα πρότυπο αντικαθιστούν τις δικές του τιμές.',
        colName: 'Όνομα',
        rows: {
          portal: 'Μια έκρηξη μαγείας, μια δέσμη και μετά μια ιερή έκρηξη.',
          lightning: 'Μια γρήγορη δέσμη και μια έκρηξη.',
          shadow: 'Καπνός και στα δύο άκρα.',
          fire: 'Εκρήξεις και στα δύο άκρα.',
          magic: 'Μαγεία και στα δύο άκρα.',
          transport: 'Τα πιόνια λαμπυρίζουν, χάνονται και εμφανίζονται στις νέες τους θέσεις.',
          none: 'Τα πιόνια αλλάζουν θέσεις αμέσως.',
        },
      },
      names: {
        points: [
          'Τα ονόματα αναζητούνται στη σελίδα όπου βρίσκονται οι παίκτες. Τα ID λειτουργούν σε κάθε σελίδα.',
          'Στην αρχή αυτό το κάνει μόνο ο GM. Στις Ρυθμίσεις μπορεί να το επιτρέψει σε όλους ή σε επιλεγμένους παίκτες.',
        ],
      },
      upgrading: {
        heading: 'Παλιές επιλογές',
        intro: 'Οι επιλογές της έκδοσης 1 λειτουργούν ακόμη, με υπενθύμιση.',
        colOld: 'Πριν',
        colNew: 'Τώρα',
      },
    },
  };

  var localeHe = {
    names: {
      help: 'עזרה',
      deck: 'לוח פקודות',
    },
    titles: {
      settings: 'SwapTokenPositions - הגדרות',
      help: 'SwapTokenPositions - עזרה',
      override: 'רק ההחלפה הזאת',
    },
    ready: {
      body: 'SwapTokenPositions {version} מוכן.',
      hint: 'כדי לראות כרטיס "מוכן" קצר בכל הפעלה של ארגז החול של ה-API, הפעילו את "{setting}" בהגדרות.',
    },
    menu: {
      on: 'פעיל',
      off: 'כבוי',
      handouts: 'עזרה מלאה בדפי המידע:',
      swapTitle: 'החלפה בין שני אסימונים',
      swapHint: 'בחרו שני אסימונים באותו עמוד ולחצו על כפתור.',
      look: 'איך נראית החלפה',
      access: 'החלפה לפי שם או מזהה',
      general: 'כללי',
    },
    values: {
      visible: 'גלויים',
      hidden: 'מוסתרים',
      gmOnly: 'המנחה בלבד',
      allPlayers: 'כל השחקנים',
      chosenPlayers: 'שחקנים נבחרים',
      nobody: 'אף אחד',
      none: 'ללא',
      seconds: "{count} שנ'",
    },
    buttons: {
      menu: 'תפריט',
      settings: 'הגדרות',
      help: 'עזרה',
      resetSettings: 'איפוס הגדרות',
      rebuild: 'בנייה מחדש של דפי המידע',
      hideReady: 'הסתרה בטעינה',
      swap: 'החלפה',
      instant: 'החלפה מיידית',
      installMacro: 'יצירת מאקרו',
      checkSettings: 'בדיקת ההגדרות',
      savePreset: 'שימוש בתבנית',
    },
    presets: {
      portal: 'שער',
      lightning: 'ברק',
      shadow: 'צל',
      fire: 'אש',
      magic: 'קסם',
      transport: 'שיגור',
      none: 'ללא אפקטים',
    },
    queries: {
      preset: 'תבנית',
      seconds: 'שניות (0 עד 10)',
      players: 'שמות שחקנים מופרדים בפסיקים',
    },
    settings: {
      language: 'שפה',
      showReadyMessage: 'הצגת הודעת "מוכן" בטעינה',
      originFx: 'אפקט מוצא',
      originTime: 'המתנה אחרי אפקט המוצא',
      travelFx: 'אפקט דרך',
      travelTime: 'משך הדרך',
      travelMode: 'האסימונים בדרך',
      swapDelay: 'המתנה לפני ההחלפה',
      destinationTime: 'המתנה לפני אפקט היעד',
      destinationDelay: 'המתנה נוספת לפני אפקט היעד',
      destinationFx: 'אפקט יעד',
      tokenInputAccess: 'מי רשאי להחליף לפי שם או מזהה',
      tokenInputUsers: 'שחקנים נבחרים',
    },
    messages: {
      settingChanged: '{key}: כעת {value}.',
      handoutsRebuilt: 'דפי המידע "עזרה" ו"לוח פקודות" נבנו מחדש.',
      welcome:
        'בחרו שני אסימונים באותו עמוד ופתחו את התפריט כדי להחליף ביניהם, עם אפקטים או בלעדיהם.',
      swapped: '{first} ו-{second} החליפו מקומות.',
      unnamed: 'אסימון {number}',
      saved: 'נשמר. מעכשיו כל החלפה תיראה כך.',
      settingsReset: 'ההגדרות חזרו לברירת המחדל.',
      settingsValid: 'כל ההגדרות תקינות.',
      macroInstalled: 'המאקרו {macro} מוכן, וכל השחקנים רואים אותו.',
      usersAllowed: 'שחקנים שרשאים להחליף לפי שם או מזהה: {players}.',
      usersRemoved: 'הוסרו מהרשימה: {players}.',
      usersEmpty: 'הרשימה ריקה, ולכן רק המנחה יכול להחליף לפי שם או מזהה.',
      deprecated: '{old} היא אפשרות ישנה. השתמשו במקומה ב-{new}.',
    },
    errors: {
      unexpected: 'משהו השתבש: {message}',
      badSetting: 'הגדרה לא מוכרת "{key}". הגדרות: {settings}',
      badValue: '"{value}" אינו ערך ש-{key} מקבל.',
      noPermission: 'רק המנחה יכול לעשות את זה.',
      selectTwo: 'בחרו בדיוק שני אסימונים. נבחרו כעת: {count}.',
      tokenGone: 'לפחות אחד מהאסימונים שנבחרו לא נמצא.',
      samePage: 'שני האסימונים חייבים להיות באותו עמוד.',
      sameToken: 'בחרו שני אסימונים שונים.',
      cancelled: 'ההחלפה בוטלה: לפחות אחד מהאסימונים כבר לא שם.',
      failed: 'לא ניתן היה להחליף בין האסימונים.',
      needBoth: 'תנו שם או מזהה גם ל- --token1 וגם ל- --token2.',
      notAllowed: 'אינכם רשאים להחליף אסימונים לפי שם או מזהה. פנו למנחה.',
      unknownToken: 'אין בעמוד הזה אסימון עם השם או המזהה "{name}".',
      manyTokens: 'יש כמה אסימונים בשם "{name}". השתמשו במזהה האסימון.',
      needPlayers: 'תנו לפחות שם או מזהה אחד של שחקן.',
      unknownPlayer: 'אין שחקן עם השם או המזהה "{name}".',
      manyPlayers: 'יש כמה שחקנים בשם "{name}". השתמשו במזהה השחקן.',
      macroExists: 'כבר קיים מאקרו בשם {macro}.',
      invalid: '"{value}" לא מתאים ל- {option}. השתמשו באחד מאלה: {choices}',
      range: '{option} דורש מספר שניות מ-{min} עד {max}.',
      notSaved: 'דבר לא נשמר, כי אחת האפשרויות לא הייתה תקינה.',
      nothingToSave: 'הוסיפו מה לשמור, למשל --preset portal.',
      badSettings: 'ההגדרות האלה אינן תקינות: {settings}. אפסו את ההגדרות כדי לתקן.',
    },
    help: {
      settings: 'הצגה או שינוי של ההגדרות.',
      reset: 'החזרת ההגדרות לברירת המחדל.',
      journal: 'בנייה מחדש של דפי המידע "עזרה" ו"לוח פקודות".',
      help: 'הצגת הרשימה הזו.',
      swap: 'מחליפה בין שני האסימונים שנבחרו.',
      instant: 'מחליפה מיד, ללא אפקטים או המתנה.',
      preset: 'משתמשת בתבנית להחלפה הזאת.',
      tokens: 'מחליפה בין שני אסימונים בלי לבחור אותם. שימו שמות עם רווחים במירכאות.',
      effects: 'בוחרת אפקט להחלפה הזאת.',
      mode: 'מציגה או מסתירה את האסימונים בדרך.',
      times: 'קובעת כמה שניות נמשך כל שלב בהחלפה הזאת.',
      menu: 'פותחת את התפריט.',
      save: 'שומרת את האפשרויות האלה לכל החלפה. אין צורך לבחור אסימונים.',
      check: 'בודקת את ההגדרות השמורות.',
      macro: 'יוצרת מאקרו SwapTokens לכולם.',
      access: 'קובעת מי רשאי להחליף אסימונים לפי שם או מזהה.',
      users: 'קובעת אילו שחקנים רשאים להחליף לפי שם או מזהה, או מסירה שחקנים מהרשימה.',
    },
    deck: {
      footer: 'הוראות מלאות נמצאות בדף המידע "{help}".',
      setupTitle: 'הכנה',
      setupDesc: 'התפריט, ההגדרות וכלים למנחה.',
    },
    handout: {
      versionLabel: 'גרסה',
      footer: 'כפתורים לכל פעולה נמצאים בדף המידע "{deck}".',
      overview: {
        heading: 'סקירה',
        body: 'SwapTokenPositions מחליף בין המקומות של שני אסימונים בפקודה אחת. אפשר להציג אפקטים תוך כדי, וגם שחקנים יכולים להשתמש בו.',
      },
      quickStart: {
        heading: 'התחלה מהירה',
        steps: [
          'בחרו שני אסימונים באותו עמוד.',
          'פתחו את התפריט עם !swap-tokens --menu ולחצו על כפתור.',
          'כדי לבחור איך תיראה כל החלפה, פתחו את ההגדרות או שמרו תבנית.',
        ],
      },
      commands: {
        heading: 'פקודות',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        intro: 'שנו אותן מכרטיס ההגדרות או עם --set <setting> <value>.',
        colKey: 'הגדרה',
        colDesc: 'מה היא עושה',
      },
      troubleshooting: {
        heading: 'פתרון בעיות',
        points: [
          'שם לא עובד: שני אסימונים חולקים אותו, או שהאסימון בעמוד אחר. השתמשו במזהה שלו.',
          'ההחלפה איטית: ההמתנות השמורות מצטברות. השתמשו ב"החלפה מיידית" או קצרו אותן בהגדרות.',
        ],
      },
      languages: {
        heading: 'שפות',
        body: 'בחרו שפה בכרטיס ההגדרות, עם --set language <code>, או בהגדרות ה-Mod.',
        colLanguage: 'שפה',
        colNative: 'שם בשפת המקור',
        colCode: 'קוד',
        switch: 'לחצו על קוד כדי לעבור לשפה זו.',
      },
      credits: {
        heading: 'קרדיטים',
        thread: 'שרשור בפורום',
        support: 'מצאתם בעיה או שיש לכם רעיון? כתבו בשרשור בפורום או פתחו דיווח ב-GitHub.',
        author: 'נוצר על ידי',
      },
      subtitle: 'שני אסימונים מחליפים מקומות, עם אפקטים',
      stages: {
        heading: 'שלבי ההחלפה',
        points: [
          'מוצא: אפקט במקום שבו עומדים שני האסימונים, ואז המתנה.',
          'דרך: קרן בין האסימונים בזמן שהם זזים או מוסתרים.',
          'החלפה: כל אסימון תופס את מקומו של האחר.',
          'יעד: אפקט במקום שאליו מגיעים שני האסימונים.',
        ],
      },
      presets: {
        heading: 'תבניות',
        intro: 'אפשרויות שמוסיפים לתבנית מחליפות את הערכים שלה.',
        colName: 'שם',
        rows: {
          portal: 'פרץ של קסם, קרן, ואז פרץ קדוש.',
          lightning: 'קרן מהירה ופרץ.',
          shadow: 'עשן בשני הקצוות.',
          fire: 'פיצוצים בשני הקצוות.',
          magic: 'קסם בשני הקצוות.',
          transport: 'האסימונים מנצנצים, נעלמים ומופיעים במקומם החדש.',
          none: 'האסימונים מתחלפים מיד.',
        },
      },
      names: {
        points: [
          'שמות מחופשים בעמוד שבו נמצאים השחקנים. מזהים פועלים בכל עמוד.',
          'בהתחלה רק המנחה רשאי לעשות זאת. בהגדרות אפשר להתיר זאת לכל השחקנים או לשחקנים נבחרים.',
        ],
      },
      upgrading: {
        heading: 'אפשרויות ישנות',
        intro: 'האפשרויות מגרסה 1 עדיין פועלות, עם תזכורת.',
        colOld: 'ישן',
        colNew: 'חדש',
      },
    },
  };

  var localeHu = {
    names: {
      help: 'Súgó',
      deck: 'Parancspult',
    },
    titles: {
      settings: 'SwapTokenPositions – beállítások',
      help: 'SwapTokenPositions – súgó',
      override: 'Csak ez a csere',
    },
    ready: {
      body: 'A SwapTokenPositions {version} készen áll.',
      hint: 'Ha az API-homokozó minden indulásakor szeretnél látni egy rövid indulási kártyát, kapcsold be a Beállításokban ezt: „{setting}”.',
    },
    menu: {
      on: 'Be',
      off: 'Ki',
      handouts: 'A teljes súgó a segédanyagokban:',
      swapTitle: 'Két token cseréje',
      swapHint: 'Jelölj ki két tokent ugyanazon az oldalon, majd nyomj meg egy gombot.',
      look: 'A csere megjelenése',
      access: 'Csere név vagy ID alapján',
      general: 'Általános',
    },
    values: {
      visible: 'Látható',
      hidden: 'Rejtett',
      gmOnly: 'Csak a KM',
      allPlayers: 'Minden játékos',
      chosenPlayers: 'Kiválasztott játékosok',
      nobody: 'Senki',
      none: 'Nincs',
      seconds: '{count} mp',
    },
    buttons: {
      menu: 'Menü',
      settings: 'Beállítások',
      help: 'Súgó',
      resetSettings: 'Beállítások visszaállítása',
      rebuild: 'Segédanyagok újrakészítése',
      hideReady: 'Elrejtés betöltéskor',
      swap: 'Csere',
      instant: 'Azonnali csere',
      installMacro: 'Makró létrehozása',
      checkSettings: 'Beállítások ellenőrzése',
      savePreset: 'Sablon használata',
    },
    presets: {
      portal: 'Portál',
      lightning: 'Villám',
      shadow: 'Árnyék',
      fire: 'Tűz',
      magic: 'Mágia',
      transport: 'Teleportáló',
      none: 'Nincs effekt',
    },
    queries: {
      preset: 'Sablon',
      seconds: 'Másodperc (0–10)',
      players: 'Játékosok nevei vesszővel elválasztva',
    },
    settings: {
      language: 'Nyelv',
      showReadyMessage: 'Indulási kártya megjelenítése betöltéskor',
      originFx: 'Kiinduló effekt',
      originTime: 'Várakozás a kiinduló effekt után',
      travelFx: 'Utazási effekt',
      travelTime: 'Utazási idő',
      travelMode: 'Tokenek utazás közben',
      swapDelay: 'Várakozás a csere előtt',
      destinationTime: 'Várakozás az érkezési effekt előtt',
      destinationDelay: 'További várakozás az érkezési effekt előtt',
      destinationFx: 'Érkezési effekt',
      tokenInputAccess: 'Ki cserélhet név vagy ID alapján',
      tokenInputUsers: 'Kiválasztott játékosok',
    },
    messages: {
      settingChanged: 'Beállítás módosítva – {key}: {value}.',
      handoutsRebuilt: 'A „Súgó” és a „Parancspult” segédanyag újra elkészült.',
      welcome:
        'Jelölj ki két tokent ugyanazon az oldalon, és nyisd meg a menüt, hogy effektekkel vagy anélkül megcseréld őket.',
      swapped: 'Helyet cserélt: {first} és {second}.',
      unnamed: '{number}. token',
      saved: 'Mentve. Mostantól minden csere így néz ki.',
      settingsReset: 'A beállítások visszaálltak alapértékre.',
      settingsValid: 'Minden beállítás érvényes.',
      macroInstalled: 'A(z) {macro} makró elkészült, és minden játékos látja.',
      usersAllowed: 'Név vagy ID alapján cserélhet: {players}.',
      usersRemoved: 'Lekerült a listáról: {players}.',
      usersEmpty: 'A lista üres, ezért csak a KM cserélhet név vagy ID alapján.',
      deprecated: '{old}: ez régi opció. Használd helyette ezt: {new}.',
    },
    errors: {
      unexpected: 'Valami hiba történt: {message}',
      badSetting: 'Ismeretlen beállítás: "{key}". Beállítások: {settings}',
      badValue: 'A(z) "{value}" nem elfogadott érték ehhez: {key}.',
      noPermission: 'Ezt csak a KM teheti meg.',
      selectTwo: 'Pontosan két tokent jelölj ki. Most kijelölve: {count}.',
      tokenGone: 'Legalább az egyik kijelölt token nem található.',
      samePage: 'Mindkét tokennek ugyanazon az oldalon kell lennie.',
      sameToken: 'Két különböző tokent válassz.',
      cancelled: 'A csere megszakadt: legalább az egyik token már nincs ott.',
      failed: 'A tokeneket nem sikerült megcserélni.',
      needBoth: 'Adj meg nevet vagy ID-t ehhez is: --token1, és ehhez is: --token2.',
      notAllowed: 'Nem cserélhetsz tokeneket név vagy ID alapján. Kérdezd meg a KM-et.',
      unknownToken: 'Ezen az oldalon nincs „{name}” nevű vagy ID-jű token.',
      manyTokens: 'Több token neve is „{name}”. Használd inkább a token ID-jét.',
      needPlayers: 'Adj meg legalább egy játékosnevet vagy ID-t.',
      unknownPlayer: 'Nincs „{name}” nevű vagy ID-jű játékos.',
      manyPlayers: 'Több játékos neve is „{name}”. Használd inkább a játékos ID-jét.',
      macroExists: 'Már van {macro} nevű makró.',
      invalid: '„{value}” nem használható ehhez: {option}. Ezek közül választhatsz: {choices}',
      range: '{option}: {min} és {max} közötti másodpercet adj meg.',
      notSaved: 'Semmi sem lett elmentve, mert az egyik opció érvénytelen volt.',
      nothingToSave: 'Add meg, mit mentsen, például: --preset portal.',
      badSettings:
        'Ezek a beállítások érvénytelenek: {settings}. A javításhoz állítsd vissza a beállításokat.',
    },
    help: {
      settings: 'Mutatja vagy módosítja a beállításokat.',
      reset: 'Visszaállítja a beállításokat alapértékre.',
      journal: 'Újra elkészíti a „Súgó” és a „Parancspult” segédanyagot.',
      help: 'Mutatja ezt a listát.',
      swap: 'Megcseréli a két kijelölt tokent.',
      instant: 'Azonnal cserél, effektek és várakozás nélkül.',
      preset: 'Sablont használ ehhez a cseréhez.',
      tokens: 'Kijelölés nélkül cserél meg két tokent. A szóközös neveket tedd idézőjelbe.',
      effects: 'Effektet választ ehhez a cseréhez.',
      mode: 'Megmutatja vagy elrejti a tokeneket utazás közben.',
      times: 'Megadja, hány másodpercig tart a csere egy-egy lépése.',
      menu: 'Megnyitja a menüt.',
      save: 'Minden cseréhez elmenti ezeket az opciókat. Nem kell tokeneket kijelölni.',
      check: 'Ellenőrzi a mentett beállításokat.',
      macro: 'Létrehoz mindenkinek egy SwapTokens makrót.',
      access: 'Megadja, ki cserélhet tokeneket név vagy ID alapján.',
      users:
        'Megadja, mely játékosok cserélhetnek név vagy ID alapján, vagy levesz közülük a listáról.',
    },
    deck: {
      footer: 'A teljes útmutató a „{help}” segédanyagban található.',
      setupTitle: 'Előkészítés',
      setupDesc: 'A menü, a beállítások és a KM eszközei.',
    },
    handout: {
      versionLabel: 'Verzió',
      footer: 'Minden művelethez van gomb a „{deck}” segédanyagban.',
      overview: {
        heading: 'Áttekintés',
        body: 'A SwapTokenPositions egyetlen paranccsal megcseréli két token helyét. Közben effekteket is mutathat, és a játékosok is használhatják.',
      },
      quickStart: {
        heading: 'Gyors kezdés',
        steps: [
          'Jelölj ki két tokent ugyanazon az oldalon.',
          'Nyisd meg a menüt ezzel: !swap-tokens --menu, és nyomj meg egy gombot.',
          'Ha minden csere megjelenését szeretnéd megadni, nyisd meg a Beállításokat, vagy ments el egy sablont.',
        ],
      },
      commands: {
        heading: 'Parancsok',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'Ezeket a Beállítások kártyán vagy a --set <setting> <value> paranccsal módosíthatod.',
        colKey: 'Beállítás',
        colDesc: 'Mit csinál',
      },
      troubleshooting: {
        heading: 'Hibaelhárítás',
        points: [
          'Egy név nem működik: két token viseli, vagy a token másik oldalon van. Használd az ID-jét.',
          'A csere lassú: a mentett várakozások összeadódnak. Használd az „Azonnali csere” gombot, vagy csökkentsd őket a Beállításokban.',
        ],
      },
      languages: {
        heading: 'Nyelvek',
        body: 'Válassz nyelvet a Beállítások kártyán, a --set language <code> paranccsal vagy a Mod beállításaiban.',
        colLanguage: 'Nyelv',
        colNative: 'Saját nyelvű név',
        colCode: 'Kód',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
      },
      credits: {
        heading: 'Készítők',
        thread: 'Fórumtéma',
        support:
          'Hibát találtál, vagy van egy ötleted? Írj a fórumtémába, vagy nyiss egy issue-t a GitHubon.',
        author: 'Készítette:',
      },
      subtitle: 'Két token helyet cserél, effektekkel',
      stages: {
        heading: 'A csere lépései',
        points: [
          'Kiindulás: effekt ott, ahol a két token áll, majd várakozás.',
          'Utazás: sugár a tokenek között, amíg mozognak vagy rejtve vannak.',
          'Csere: a tokenek elfoglalják egymás helyét.',
          'Érkezés: effekt ott, ahová a két token megérkezik.',
        ],
      },
      presets: {
        heading: 'Sablonok',
        intro: 'A sablonhoz megadott opciók felülírják a sablon saját értékeit.',
        colName: 'Név',
        rows: {
          portal: 'Mágikus kitörés, sugár, majd szent kitörés.',
          lightning: 'Gyors sugár és kitörés.',
          shadow: 'Füst mindkét végponton.',
          fire: 'Robbanás mindkét végponton.',
          magic: 'Mágia mindkét végponton.',
          transport: 'A tokenek felragyognak, eltűnnek, és megjelennek az új helyükön.',
          none: 'A tokenek azonnal helyet cserélnek.',
        },
      },
      names: {
        points: [
          'A neveket azon az oldalon keresi, ahol a játékosok vannak. Az ID-k bármelyik oldalon működnek.',
          'Eleinte ezt csak a KM teheti meg. A Beállításokban minden játékosnak vagy a kiválasztottaknak is engedélyezheti.',
        ],
      },
      upgrading: {
        heading: 'Régi opciók',
        intro: 'Az 1-es verzió opciói továbbra is működnek, emlékeztetővel.',
        colOld: 'Régi',
        colNew: 'Új',
      },
    },
  };

  var localeIt = {
    names: {
      help: 'Guida',
      deck: 'Pannello comandi',
    },
    titles: {
      settings: 'Impostazioni di SwapTokenPositions',
      help: 'Guida di SwapTokenPositions',
      override: 'Solo questo scambio',
    },
    ready: {
      body: 'SwapTokenPositions {version} è pronto.',
      hint: "Per vedere una breve scheda di avvio ogni volta che parte la sandbox dell'API, attiva «{setting}» nelle Impostazioni.",
    },
    menu: {
      on: 'Attivo',
      off: 'Disattivo',
      handouts: 'Guida completa nelle dispense:',
      swapTitle: 'Scambia due token',
      swapHint: 'Seleziona due token nella stessa pagina, poi premi un pulsante.',
      look: 'Aspetto dello scambio',
      access: 'Scambiare per nome o ID',
      general: 'Generali',
    },
    values: {
      visible: 'Visibili',
      hidden: 'Nascosti',
      gmOnly: 'Solo il GM',
      allPlayers: 'Tutti i giocatori',
      chosenPlayers: 'Giocatori scelti',
      nobody: 'Nessuno',
      none: 'Nessuno',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Impostazioni',
      help: 'Guida',
      resetSettings: 'Ripristina impostazioni',
      rebuild: 'Ricrea dispense',
      hideReady: 'Nascondi al caricamento',
      swap: 'Scambia',
      instant: 'Scambio immediato',
      installMacro: 'Crea la macro',
      checkSettings: 'Controlla impostazioni',
      savePreset: 'Usa un modello',
    },
    presets: {
      portal: 'Portale',
      lightning: 'Fulmine',
      shadow: 'Ombra',
      fire: 'Fuoco',
      magic: 'Magia',
      transport: 'Teletrasporto',
      none: 'Nessun effetto',
    },
    queries: {
      preset: 'Modello',
      seconds: 'Secondi (da 0 a 10)',
      players: 'Nomi dei giocatori separati da virgole',
    },
    settings: {
      language: 'Lingua',
      showReadyMessage: 'Mostra il messaggio di pronto al caricamento',
      originFx: 'Effetto di partenza',
      originTime: 'Attesa dopo l’effetto di partenza',
      travelFx: 'Effetto di viaggio',
      travelTime: 'Durata del viaggio',
      travelMode: 'Token durante il viaggio',
      swapDelay: 'Attesa prima dello scambio',
      destinationTime: 'Attesa prima dell’effetto di arrivo',
      destinationDelay: 'Attesa aggiuntiva prima dell’effetto di arrivo',
      destinationFx: 'Effetto di arrivo',
      tokenInputAccess: 'Chi può scambiare per nome o ID',
      tokenInputUsers: 'Giocatori scelti',
    },
    messages: {
      settingChanged: '«{key}» ora è {value}.',
      handoutsRebuilt: 'Le dispense Guida e Pannello comandi sono state ricreate.',
      welcome:
        'Seleziona due token nella stessa pagina e apri il menu per scambiarli, con o senza effetti.',
      swapped: '{first} e {second} si sono scambiati di posto.',
      unnamed: 'Token {number}',
      saved: 'Salvato. Ora tutti gli scambi avranno questo aspetto.',
      settingsReset: 'Le impostazioni sono tornate ai valori predefiniti.',
      settingsValid: 'Tutte le impostazioni sono valide.',
      macroInstalled: 'La macro {macro} è pronta e visibile a tutti i giocatori.',
      usersAllowed: 'Giocatori che possono scambiare per nome o ID: {players}.',
      usersRemoved: 'Tolti dall’elenco: {players}.',
      usersEmpty: 'L’elenco è vuoto, quindi solo il GM può scambiare per nome o ID.',
      deprecated: '{old} è una vecchia opzione. Usa invece {new}.',
    },
    errors: {
      unexpected: 'Qualcosa è andato storto: {message}',
      badSetting: 'Impostazione sconosciuta «{key}». Impostazioni: {settings}',
      badValue: '«{value}» non è un valore accettato da {key}.',
      noPermission: 'Solo il GM può farlo.',
      selectTwo: 'Seleziona esattamente due token. Selezionati ora: {count}.',
      tokenGone: 'Almeno uno dei token selezionati non è stato trovato.',
      samePage: 'I due token devono essere nella stessa pagina.',
      sameToken: 'Scegli due token diversi.',
      cancelled: 'Scambio annullato: almeno uno dei token non c’è più.',
      failed: 'Non è stato possibile scambiare i token.',
      needBoth: 'Indica un nome o un ID sia per --token1 sia per --token2.',
      notAllowed: 'Non puoi scambiare i token per nome o ID. Chiedi al GM.',
      unknownToken: 'In questa pagina non c’è nessun token con nome o ID «{name}».',
      manyTokens: 'Più token si chiamano «{name}». Usa invece l’ID del token.',
      needPlayers: 'Indica almeno un nome o ID di giocatore.',
      unknownPlayer: 'Non c’è nessun giocatore con nome o ID «{name}».',
      manyPlayers: 'Più giocatori si chiamano «{name}». Usa invece l’ID del giocatore.',
      macroExists: 'Esiste già una macro chiamata {macro}.',
      invalid: '«{value}» non va bene per {option}. Usa uno di questi: {choices}',
      range: '{option} richiede un numero di secondi da {min} a {max}.',
      notSaved: 'Non è stato salvato nulla, perché un’opzione non era valida.',
      nothingToSave: 'Aggiungi che cosa salvare, per esempio --preset portal.',
      badSettings:
        'Queste impostazioni non sono valide: {settings}. Ripristina le impostazioni per correggerle.',
    },
    help: {
      settings: 'Mostra o cambia le impostazioni.',
      reset: 'Riporta le impostazioni ai valori predefiniti.',
      journal: 'Ricrea le dispense Guida e Pannello comandi.',
      help: 'Mostra questo elenco.',
      swap: 'Scambia i due token selezionati.',
      instant: 'Scambia subito, senza effetti né attese.',
      preset: 'Usa un modello per questo scambio.',
      tokens: 'Scambia due token senza selezionarli. Metti tra virgolette i nomi con spazi.',
      effects: 'Sceglie un effetto per questo scambio.',
      mode: 'Mostra o nasconde i token durante il viaggio.',
      times: 'Imposta la durata in secondi di ogni fase di questo scambio.',
      menu: 'Apre il menu.',
      save: 'Salva queste opzioni per tutti gli scambi. Non serve selezionare token.',
      check: 'Controlla le impostazioni salvate.',
      macro: 'Crea una macro SwapTokens per tutti.',
      access: 'Sceglie chi può scambiare token per nome o ID.',
      users: 'Sceglie i giocatori che possono scambiare per nome o ID, o ne toglie dall’elenco.',
    },
    deck: {
      footer: 'Le istruzioni complete sono nella dispensa {help}.',
      setupTitle: 'Preparazione',
      setupDesc: 'Il menu, le impostazioni e gli strumenti del GM.',
    },
    handout: {
      versionLabel: 'Versione',
      footer: 'I pulsanti per ogni azione sono nella dispensa {deck}.',
      overview: {
        heading: 'Panoramica',
        body: 'SwapTokenPositions scambia di posto due token con un solo comando. Può mostrare effetti durante lo scambio, e possono usarlo anche i giocatori.',
      },
      quickStart: {
        heading: 'Per iniziare',
        steps: [
          'Seleziona due token nella stessa pagina.',
          'Apri il menu con !swap-tokens --menu e premi un pulsante.',
          'Per scegliere l’aspetto di tutti gli scambi, apri Impostazioni o salva un modello.',
        ],
      },
      commands: {
        heading: 'Comandi',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        intro: 'Cambiale dalla scheda Impostazioni o con --set <setting> <value>.',
        colKey: 'Impostazione',
        colDesc: 'Cosa fa',
      },
      troubleshooting: {
        heading: 'Risoluzione dei problemi',
        points: [
          'Un nome non funziona: lo hanno due token, oppure il token è in un’altra pagina. Usa il suo ID.',
          'Lo scambio è lento: le attese salvate si sommano. Usa «Scambio immediato» o riducile nelle Impostazioni.',
        ],
      },
      languages: {
        heading: 'Lingue',
        body: 'Scegli una lingua dalla scheda Impostazioni, con --set language <code> o nelle impostazioni della Mod su Roll20.',
        colLanguage: 'Lingua',
        colNative: 'Nome nativo',
        colCode: 'Codice',
        switch: 'Fai clic su un codice per passare a quella lingua.',
      },
      credits: {
        heading: 'Riconoscimenti',
        thread: 'Discussione sul forum',
        support:
          'Hai trovato un problema o hai un’idea? Scrivi nella discussione sul forum o apri una issue su GitHub.',
        author: 'Creata da',
      },
      subtitle: 'Due token si scambiano di posto, con effetti',
      stages: {
        heading: 'Le fasi di uno scambio',
        points: [
          'Partenza: un effetto dove si trovano i due token, poi un’attesa.',
          'Viaggio: un raggio tra i token mentre si muovono o sono nascosti.',
          'Scambio: ogni token prende il posto dell’altro.',
          'Arrivo: un effetto dove arrivano i due token.',
        ],
      },
      presets: {
        heading: 'Modelli',
        intro: 'Le opzioni aggiunte a un modello sostituiscono i suoi valori.',
        colName: 'Nome',
        rows: {
          portal: 'Un’esplosione di magia, un raggio, poi un’esplosione sacra.',
          lightning: 'Un raggio veloce e un’esplosione.',
          shadow: 'Fumo a entrambe le estremità.',
          fire: 'Esplosioni a entrambe le estremità.',
          magic: 'Magia a entrambe le estremità.',
          transport: 'I token luccicano, svaniscono e compaiono al nuovo posto.',
          none: 'I token si scambiano subito.',
        },
      },
      names: {
        points: [
          'I nomi vengono cercati nella pagina in cui si trovano i giocatori. Gli ID funzionano in ogni pagina.',
          'All’inizio può farlo solo il GM, che nelle Impostazioni può permetterlo a tutti i giocatori o a quelli scelti.',
        ],
      },
      upgrading: {
        heading: 'Vecchie opzioni',
        intro: 'Le opzioni della versione 1 funzionano ancora, con un promemoria.',
        colOld: 'Prima',
        colNew: 'Ora',
      },
    },
  };

  var localeJa = {
    names: {
      help: 'ヘルプ',
      deck: 'コマンドデッキ',
    },
    titles: {
      settings: 'SwapTokenPositions 設定',
      help: 'SwapTokenPositions ヘルプ',
      override: '今回の入れ替えのみ',
    },
    ready: {
      body: 'SwapTokenPositions {version} の準備ができました。',
      hint: 'API サンドボックスが起動するたびに短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    menu: {
      on: 'オン',
      off: 'オフ',
      handouts: '詳しいヘルプはハンドアウトにあります:',
      swapTitle: '2つのトークンを入れ替える',
      swapHint: '同じページのトークンを2つ選択し、ボタンを押してください。',
      look: '入れ替えの見た目',
      access: '名前または ID で入れ替え',
      general: '全般',
    },
    values: {
      visible: '表示',
      hidden: '非表示',
      gmOnly: 'GM のみ',
      allPlayers: '全プレイヤー',
      chosenPlayers: '選んだプレイヤー',
      nobody: 'なし',
      none: 'なし',
      seconds: '{count} 秒',
    },
    buttons: {
      menu: 'メニュー',
      settings: '設定',
      help: 'ヘルプ',
      resetSettings: '設定をリセット',
      rebuild: 'ハンドアウトを作り直す',
      hideReady: '読み込み時に隠す',
      swap: '入れ替え',
      instant: 'すぐに入れ替え',
      installMacro: 'マクロを作成',
      checkSettings: '設定を確認',
      savePreset: 'プリセットを使う',
    },
    presets: {
      portal: 'ポータル',
      lightning: '稲妻',
      shadow: '影',
      fire: '炎',
      magic: '魔法',
      transport: '転送',
      none: '効果なし',
    },
    queries: {
      preset: 'プリセット',
      seconds: '秒数 (0～10)',
      players: 'プレイヤー名 (半角コンマ区切り)',
    },
    settings: {
      language: '言語',
      showReadyMessage: '読み込み時に準備完了メッセージを表示',
      originFx: '出発時の効果',
      originTime: '出発時の効果後の待ち時間',
      travelFx: '移動中の効果',
      travelTime: '移動時間',
      travelMode: '移動中のトークン',
      swapDelay: '入れ替え前の待ち時間',
      destinationTime: '到着時の効果前の待ち時間',
      destinationDelay: '到着時の効果前の追加の待ち時間',
      destinationFx: '到着時の効果',
      tokenInputAccess: '名前または ID で入れ替えできる人',
      tokenInputUsers: '選んだプレイヤー',
    },
    messages: {
      settingChanged: '「{key}」を{value}にしました。',
      handoutsRebuilt: '「ヘルプ」と「コマンドデッキ」のハンドアウトを作り直しました。',
      welcome:
        '同じページのトークンを2つ選択してメニューを開くと、効果つき、または効果なしで入れ替えられます。',
      swapped: '{first} と {second} を入れ替えました。',
      unnamed: 'トークン {number}',
      saved: '保存しました。今後の入れ替えはすべてこの見た目になります。',
      settingsReset: '設定を初期値に戻しました。',
      settingsValid: '設定はすべて有効です。',
      macroInstalled: 'マクロ {macro} を作成しました。全プレイヤーに表示されます。',
      usersAllowed: '名前または ID で入れ替えできるプレイヤー: {players}',
      usersRemoved: 'リストから外しました: {players}',
      usersEmpty: 'リストが空のため、名前または ID で入れ替えできるのは GM だけです。',
      deprecated: '{old} は古いオプションです。代わりに {new} を使ってください。',
    },
    errors: {
      unexpected: '問題が発生しました: {message}',
      badSetting: '不明な設定「{key}」です。設定: {settings}',
      badValue: '「{value}」は {key} に使える値ではありません。',
      noPermission: 'この操作は GM だけができます。',
      selectTwo: 'トークンをちょうど2つ選択してください。現在の選択数: {count}',
      tokenGone: '選択したトークンの一方または両方が見つかりません。',
      samePage: '2つのトークンは同じページにある必要があります。',
      sameToken: '別々のトークンを2つ選んでください。',
      cancelled: '入れ替えを中止しました。トークンの一方または両方がなくなっています。',
      failed: 'トークンを入れ替えられませんでした。',
      needBoth: '--token1 と --token2 の両方に名前または ID を指定してください。',
      notAllowed: '名前または ID でトークンを入れ替える権限がありません。GM に相談してください。',
      unknownToken: 'このページには、名前または ID が「{name}」のトークンがありません。',
      manyTokens:
        '「{name}」という名前のトークンが複数あります。代わりにトークン ID を使ってください。',
      needPlayers: 'プレイヤーの名前または ID を1つ以上指定してください。',
      unknownPlayer: '名前または ID が「{name}」のプレイヤーはいません。',
      manyPlayers:
        '「{name}」という名前のプレイヤーが複数います。代わりにプレイヤー ID を使ってください。',
      macroExists: '{macro} という名前のマクロはすでにあります。',
      invalid: '「{value}」は {option} に使えません。次のいずれかを使ってください: {choices}',
      range: '{option} には {min}～{max} の秒数を指定してください。',
      notSaved: '無効なオプションがあったため、何も保存しませんでした。',
      nothingToSave: '保存する内容を付けてください。例: --preset portal',
      badSettings: '次の設定は無効です: {settings}。設定をリセットすると直ります。',
    },
    help: {
      settings: '設定を表示または変更します。',
      reset: '設定を初期値に戻します。',
      journal: '「ヘルプ」と「コマンドデッキ」のハンドアウトを作り直します。',
      help: 'この一覧を表示します。',
      swap: '選択した2つのトークンを入れ替えます。',
      instant: '効果も待ち時間もなしで、すぐに入れ替えます。',
      preset: '今回の入れ替えにプリセットを使います。',
      tokens: 'トークンを選択せずに入れ替えます。空白を含む名前は引用符で囲んでください。',
      effects: '今回の入れ替えの効果を選びます。',
      mode: '移動中のトークンを表示するか隠すかを選びます。',
      times: '今回の入れ替えの各段階の秒数を設定します。',
      menu: 'メニューを開きます。',
      save: '指定したオプションを今後のすべての入れ替え用に保存します。トークンの選択は不要です。',
      check: '保存した設定を確認します。',
      macro: '全員が使える SwapTokens マクロを作成します。',
      access: '名前または ID でトークンを入れ替えできる人を選びます。',
      users: '名前または ID で入れ替えできるプレイヤーを選ぶか、リストから外します。',
    },
    deck: {
      footer: '詳しい説明は「{help}」ハンドアウトにあります。',
      setupTitle: '準備',
      setupDesc: 'メニュー、設定、GM 用のツールです。',
    },
    handout: {
      versionLabel: 'バージョン',
      footer: 'すべての操作のボタンは「{deck}」ハンドアウトにあります。',
      overview: {
        heading: '概要',
        body: 'SwapTokenPositions は、コマンド1つで2つのトークンの位置を入れ替えます。効果を表示することもでき、プレイヤーも使えます。',
      },
      quickStart: {
        heading: 'クイックスタート',
        steps: [
          '同じページのトークンを2つ選択します。',
          '!swap-tokens --menu でメニューを開き、ボタンを押します。',
          'すべての入れ替えの見た目を決めるには、設定を開くか、プリセットを保存します。',
        ],
      },
      commands: {
        heading: 'コマンド',
        colCommand: 'コマンド',
        colDesc: '内容',
      },
      settings: {
        heading: '設定',
        intro: '設定カード、または --set <setting> <value> で変更できます。',
        colKey: '設定',
        colDesc: '内容',
      },
      troubleshooting: {
        heading: 'トラブルシューティング',
        points: [
          '名前が使えない: 同じ名前のトークンが2つあるか、トークンが別のページにあります。ID を使ってください。',
          '入れ替えが遅い: 保存した待ち時間が合計されます。「すぐに入れ替え」を使うか、設定で短くしてください。',
        ],
      },
      languages: {
        heading: '言語',
        body: '言語は、設定カード、--set language <code>、または Mod の設定で選べます。',
        colLanguage: '言語',
        colNative: 'その言語での名前',
        colCode: 'コード',
        switch: 'コードをクリックするとその言語に切り替わります。',
      },
      credits: {
        heading: 'クレジット',
        thread: 'フォーラムのスレッド',
        support:
          '問題を見つけた、またはアイデアがありますか？フォーラムのスレッドに投稿するか、GitHub で issue を作成してください。',
        author: '作者:',
      },
      subtitle: '2つのトークンを効果つきで入れ替え',
      stages: {
        heading: '入れ替えの流れ',
        points: [
          '出発: 両方のトークンの元の位置に効果を表示し、少し待ちます。',
          '移動: トークンが動いている間、または隠れている間、トークンの間に光線を表示します。',
          '入れ替え: トークンが互いの位置に移ります。',
          '到着: 両方のトークンの到着位置に効果を表示します。',
        ],
      },
      presets: {
        heading: 'プリセット一覧',
        intro: 'プリセットと一緒に指定したオプションは、プリセットの値より優先されます。',
        colName: '名前',
        rows: {
          portal: '魔法の爆発、光線、そして聖なる爆発。',
          lightning: '素早い光線と爆発。',
          shadow: '両方の位置に煙。',
          fire: '両方の位置で爆発。',
          magic: '両方の位置に魔法の輝き。',
          transport: 'トークンがきらめいて消え、新しい位置に現れます。',
          none: 'トークンがすぐに入れ替わります。',
        },
      },
      names: {
        points: [
          '名前はプレイヤーがいるページで検索します。ID はどのページでも使えます。',
          '最初は GM だけが使えます。GM は設定で、全プレイヤーまたは選んだプレイヤーに許可できます。',
        ],
      },
      upgrading: {
        heading: '古いオプション',
        intro: 'バージョン 1 のオプションも使えますが、お知らせが表示されます。',
        colOld: '旧',
        colNew: '新',
      },
    },
  };

  var localeKo = {
    names: {
      help: '도움말',
      deck: '명령 덱',
    },
    titles: {
      settings: 'SwapTokenPositions 설정',
      help: 'SwapTokenPositions 도움말',
      override: '이번 교환만',
    },
    ready: {
      body: 'SwapTokenPositions {version} 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    menu: {
      on: '켜짐',
      off: '꺼짐',
      handouts: '전체 도움말은 핸드아웃에 있습니다:',
      swapTitle: '토큰 두 개 맞바꾸기',
      swapHint: '같은 페이지에서 토큰 두 개를 선택한 다음 버튼을 누르세요.',
      look: '교환 모습',
      access: '이름 또는 ID로 교환',
      general: '일반',
    },
    values: {
      visible: '보임',
      hidden: '숨김',
      gmOnly: 'GM만',
      allPlayers: '모든 플레이어',
      chosenPlayers: '선택한 플레이어',
      nobody: '아무도 없음',
      none: '없음',
      seconds: '{count}초',
    },
    buttons: {
      menu: '메뉴',
      settings: '설정',
      help: '도움말',
      resetSettings: '설정 초기화',
      rebuild: '핸드아웃 다시 만들기',
      hideReady: '불러올 때 숨기기',
      swap: '맞바꾸기',
      instant: '즉시 맞바꾸기',
      installMacro: '매크로 만들기',
      checkSettings: '설정 확인',
      savePreset: '프리셋 사용',
    },
    presets: {
      portal: '포털',
      lightning: '번개',
      shadow: '그림자',
      fire: '불',
      magic: '마법',
      transport: '순간이동',
      none: '효과 없음',
    },
    queries: {
      preset: '프리셋',
      seconds: '초 (0~10)',
      players: '쉼표로 구분한 플레이어 이름',
    },
    settings: {
      language: '언어',
      showReadyMessage: '불러올 때 준비 메시지 표시',
      originFx: '출발 효과',
      originTime: '출발 효과 후 대기',
      travelFx: '이동 효과',
      travelTime: '이동 시간',
      travelMode: '이동 중 토큰',
      swapDelay: '교환 전 대기',
      destinationTime: '도착 효과 전 대기',
      destinationDelay: '도착 효과 전 추가 대기',
      destinationFx: '도착 효과',
      tokenInputAccess: '이름 또는 ID로 교환할 수 있는 사람',
      tokenInputUsers: '선택한 플레이어',
    },
    messages: {
      settingChanged: '{key}: 이제 {value}입니다.',
      handoutsRebuilt: '"도움말"과 "명령 덱" 핸드아웃을 다시 만들었습니다.',
      welcome:
        '같은 페이지에서 토큰 두 개를 선택하고 메뉴를 열면 효과를 넣거나 빼고 맞바꿀 수 있습니다.',
      swapped: '자리를 맞바꿨습니다: {first}, {second}.',
      unnamed: '토큰 {number}',
      saved: '저장했습니다. 이제 모든 교환이 이렇게 보입니다.',
      settingsReset: '설정을 기본값으로 되돌렸습니다.',
      settingsValid: '모든 설정이 올바릅니다.',
      macroInstalled: '{macro} 매크로가 준비되었으며 모든 플레이어가 볼 수 있습니다.',
      usersAllowed: '이름 또는 ID로 교환할 수 있는 플레이어: {players}.',
      usersRemoved: '목록에서 뺐습니다: {players}.',
      usersEmpty: '목록이 비어 있어 GM만 이름 또는 ID로 교환할 수 있습니다.',
      deprecated: '{old}: 예전 옵션입니다. 대신 {new}을(를) 사용하세요.',
    },
    errors: {
      unexpected: '문제가 발생했습니다: {message}',
      badSetting: '알 수 없는 설정 "{key}"입니다. 설정: {settings}',
      badValue: '"{value}"은(는) {key}에 쓸 수 있는 값이 아닙니다.',
      noPermission: 'GM만 할 수 있습니다.',
      selectTwo: '토큰을 정확히 두 개 선택하세요. 현재 선택: {count}개.',
      tokenGone: '선택한 토큰 중 하나 이상을 찾을 수 없습니다.',
      samePage: '두 토큰은 같은 페이지에 있어야 합니다.',
      sameToken: '서로 다른 토큰 두 개를 고르세요.',
      cancelled: '교환이 취소되었습니다. 토큰 중 하나 이상이 사라졌습니다.',
      failed: '토큰을 맞바꾸지 못했습니다.',
      needBoth: '--token1 및 --token2 모두에 이름 또는 ID를 입력하세요.',
      notAllowed: '이름 또는 ID로 토큰을 교환할 수 없습니다. GM에게 문의하세요.',
      unknownToken: '이 페이지에는 이름 또는 ID가 "{name}"인 토큰이 없습니다.',
      manyTokens: '이름이 "{name}"인 토큰이 여러 개입니다. 대신 토큰 ID를 사용하세요.',
      needPlayers: '플레이어 이름 또는 ID를 하나 이상 입력하세요.',
      unknownPlayer: '이름 또는 ID가 "{name}"인 플레이어가 없습니다.',
      manyPlayers: '이름이 "{name}"인 플레이어가 여러 명입니다. 대신 플레이어 ID를 사용하세요.',
      macroExists: '{macro} 매크로가 이미 있습니다.',
      invalid:
        '"{value}"은(는) {option}에 사용할 수 없습니다. 다음 중 하나를 사용하세요: {choices}',
      range: '{option}에는 {min}~{max}초를 입력해야 합니다.',
      notSaved: '올바르지 않은 옵션이 있어 아무것도 저장하지 않았습니다.',
      nothingToSave: '저장할 내용을 추가하세요. 예: --preset portal',
      badSettings: '올바르지 않은 설정입니다: {settings}. 설정을 초기화하면 고쳐집니다.',
    },
    help: {
      settings: '설정을 보거나 바꿉니다.',
      reset: '설정을 기본값으로 되돌립니다.',
      journal: '"도움말"과 "명령 덱" 핸드아웃을 다시 만듭니다.',
      help: '이 목록을 보여 줍니다.',
      swap: '선택한 토큰 두 개를 맞바꿉니다.',
      instant: '효과나 대기 없이 즉시 맞바꿉니다.',
      preset: '이번 교환에 프리셋을 사용합니다.',
      tokens: '토큰을 선택하지 않고 맞바꿉니다. 공백이 있는 이름은 따옴표로 묶으세요.',
      effects: '이번 교환의 효과를 고릅니다.',
      mode: '이동하는 동안 토큰을 보이거나 숨깁니다.',
      times: '이번 교환의 각 단계가 몇 초 걸릴지 정합니다.',
      menu: '메뉴를 엽니다.',
      save: '이 옵션을 모든 교환에 쓰도록 저장합니다. 토큰을 선택할 필요가 없습니다.',
      check: '저장된 설정을 확인합니다.',
      macro: '모두가 쓸 수 있는 SwapTokens 매크로를 만듭니다.',
      access: '이름 또는 ID로 토큰을 교환할 수 있는 사람을 정합니다.',
      users: '이름 또는 ID로 교환할 수 있는 플레이어를 정하거나 목록에서 뺍니다.',
    },
    deck: {
      footer: '전체 설명은 "{help}" 핸드아웃에 있습니다.',
      setupTitle: '준비',
      setupDesc: '메뉴, 설정 및 GM용 도구입니다.',
    },
    handout: {
      versionLabel: '버전',
      footer: '모든 동작의 버튼은 "{deck}" 핸드아웃에 있습니다.',
      overview: {
        heading: '개요',
        body: 'SwapTokenPositions는 명령 하나로 토큰 두 개의 자리를 맞바꿉니다. 그동안 효과를 보여 줄 수 있고, 플레이어도 사용할 수 있습니다.',
      },
      quickStart: {
        heading: '빠른 시작',
        steps: [
          '같은 페이지에서 토큰 두 개를 선택합니다.',
          '!swap-tokens --menu 명령으로 메뉴를 열고 버튼을 누릅니다.',
          '모든 교환의 모습을 정하려면 설정을 열거나 프리셋을 저장하세요.',
        ],
      },
      commands: {
        heading: '명령어',
        colCommand: '명령어',
        colDesc: '하는 일',
      },
      settings: {
        heading: '설정',
        intro: '설정 카드에서 또는 --set <setting> <value>로 바꿀 수 있습니다.',
        colKey: '설정',
        colDesc: '하는 일',
      },
      troubleshooting: {
        heading: '문제 해결',
        points: [
          '이름이 안 됩니다: 두 토큰의 이름이 같거나 토큰이 다른 페이지에 있습니다. ID를 사용하세요.',
          '교환이 느립니다: 저장된 대기 시간이 모두 더해집니다. "즉시 맞바꾸기"를 쓰거나 설정에서 줄이세요.',
        ],
      },
      languages: {
        heading: '언어',
        body: '설정 카드, --set language <code> 또는 Mod 설정에서 언어를 고르세요.',
        colLanguage: '언어',
        colNative: '해당 언어로 된 이름',
        colCode: '코드',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
      },
      credits: {
        heading: '만든 사람',
        thread: '포럼 스레드',
        support:
          '문제를 찾았거나 아이디어가 있나요? 포럼 스레드에 글을 올리거나 GitHub에 이슈를 등록하세요.',
        author: '만든 사람:',
      },
      subtitle: '효과와 함께 토큰 두 개의 자리 맞바꾸기',
      stages: {
        heading: '교환 단계',
        points: [
          '출발: 두 토큰이 있던 자리에 효과가 나타나고 잠시 기다립니다.',
          '이동: 토큰이 움직이거나 숨겨진 동안 둘 사이에 광선이 나타납니다.',
          '교환: 토큰이 서로의 자리로 갑니다.',
          '도착: 두 토큰이 도착한 자리에 효과가 나타납니다.',
        ],
      },
      presets: {
        heading: '프리셋 목록',
        intro: '프리셋에 덧붙인 옵션은 프리셋의 값을 대신합니다.',
        colName: '이름',
        rows: {
          portal: '마법 폭발, 광선, 그리고 신성한 폭발.',
          lightning: '빠른 광선과 폭발.',
          shadow: '양쪽에 연기.',
          fire: '양쪽에 폭발.',
          magic: '양쪽에 마법.',
          transport: '토큰이 반짝이며 사라졌다가 새 자리에 나타납니다.',
          none: '토큰이 즉시 자리를 바꿉니다.',
        },
      },
      names: {
        points: [
          '이름은 플레이어가 있는 페이지에서 찾습니다. ID는 어느 페이지에서나 됩니다.',
          '처음에는 GM만 할 수 있습니다. GM은 설정에서 모든 플레이어나 선택한 플레이어에게 허용할 수 있습니다.',
        ],
      },
      upgrading: {
        heading: '예전 옵션',
        intro: '버전 1의 옵션도 계속 작동하며 알림이 표시됩니다.',
        colOld: '이전',
        colNew: '현재',
      },
    },
  };

  var localePl = {
    names: {
      help: 'Pomoc',
      deck: 'Panel poleceń',
    },
    titles: {
      settings: 'SwapTokenPositions – ustawienia',
      help: 'SwapTokenPositions – pomoc',
      override: 'Tylko ta zamiana',
    },
    ready: {
      body: 'SwapTokenPositions {version} jest gotowy.',
      hint: 'Aby przy każdym uruchomieniu piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    menu: {
      on: 'Włączone',
      off: 'Wyłączone',
      handouts: 'Pełna pomoc w materiałach:',
      swapTitle: 'Zamień miejscami dwa żetony',
      swapHint: 'Zaznacz dwa żetony na tej samej stronie i naciśnij przycisk.',
      look: 'Wygląd zamiany',
      access: 'Zamiana według nazwy lub ID',
      general: 'Ogólne',
    },
    values: {
      visible: 'Widoczne',
      hidden: 'Ukryte',
      gmOnly: 'Tylko MG',
      allPlayers: 'Wszyscy gracze',
      chosenPlayers: 'Wybrani gracze',
      nobody: 'Nikt',
      none: 'Brak',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Ustawienia',
      help: 'Pomoc',
      resetSettings: 'Przywróć ustawienia',
      rebuild: 'Odtwórz materiały',
      hideReady: 'Ukryj przy wczytaniu',
      swap: 'Zamień',
      instant: 'Zamień od razu',
      installMacro: 'Utwórz makro',
      checkSettings: 'Sprawdź ustawienia',
      savePreset: 'Użyj szablonu',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Błyskawica',
      shadow: 'Cień',
      fire: 'Ogień',
      magic: 'Magia',
      transport: 'Teleporter',
      none: 'Bez efektów',
    },
    queries: {
      preset: 'Szablon',
      seconds: 'Sekundy (od 0 do 10)',
      players: 'Nazwy graczy rozdzielone przecinkami',
    },
    settings: {
      language: 'Język',
      showReadyMessage: 'Pokazuj komunikat gotowości przy wczytaniu',
      originFx: 'Efekt początkowy',
      originTime: 'Pauza po efekcie początkowym',
      travelFx: 'Efekt podróży',
      travelTime: 'Czas podróży',
      travelMode: 'Żetony w podróży',
      swapDelay: 'Pauza przed zamianą',
      destinationTime: 'Pauza przed efektem końcowym',
      destinationDelay: 'Dodatkowa pauza przed efektem końcowym',
      destinationFx: 'Efekt końcowy',
      tokenInputAccess: 'Kto może zamieniać według nazwy lub ID',
      tokenInputUsers: 'Wybrani gracze',
    },
    messages: {
      settingChanged: 'Ustawienie „{key}” ma teraz wartość {value}.',
      handoutsRebuilt: 'Materiały „Pomoc” i „Panel poleceń” zostały utworzone na nowo.',
      welcome:
        'Zaznacz dwa żetony na tej samej stronie i otwórz menu, aby zamienić je miejscami, z efektami lub bez.',
      swapped: 'Zamieniono miejscami: {first} i {second}.',
      unnamed: 'Żeton {number}',
      saved: 'Zapisano. Każda zamiana będzie teraz tak wyglądać.',
      settingsReset: 'Przywrócono domyślne ustawienia.',
      settingsValid: 'Wszystkie ustawienia są poprawne.',
      macroInstalled: 'Makro {macro} jest gotowe i widzą je wszyscy gracze.',
      usersAllowed: 'Gracze, którzy mogą zamieniać według nazwy lub ID: {players}.',
      usersRemoved: 'Usunięto z listy: {players}.',
      usersEmpty: 'Lista jest pusta, więc tylko MG może zamieniać według nazwy lub ID.',
      deprecated: '{old} to stara opcja. Użyj zamiast niej {new}.',
    },
    errors: {
      unexpected: 'Coś poszło nie tak: {message}',
      badSetting: 'Nieznane ustawienie "{key}". Ustawienia: {settings}',
      badValue: '"{value}" nie jest wartością, którą przyjmuje {key}.',
      noPermission: 'Może to zrobić tylko MG.',
      selectTwo: 'Zaznacz dokładnie dwa żetony. Zaznaczone teraz: {count}.',
      tokenGone: 'Nie znaleziono co najmniej jednego z zaznaczonych żetonów.',
      samePage: 'Oba żetony muszą być na tej samej stronie.',
      sameToken: 'Wybierz dwa różne żetony.',
      cancelled: 'Zamiana przerwana: co najmniej jednego z żetonów już nie ma.',
      failed: 'Nie udało się zamienić żetonów.',
      needBoth: 'Podaj nazwę lub ID zarówno dla --token1, jak i dla --token2.',
      notAllowed: 'Nie możesz zamieniać żetonów według nazwy lub ID. Zapytaj MG.',
      unknownToken: 'Na tej stronie nie ma żetonu o nazwie lub ID „{name}”.',
      manyTokens: 'Kilka żetonów ma nazwę „{name}”. Użyj ID żetonu.',
      needPlayers: 'Podaj co najmniej jedną nazwę lub ID gracza.',
      unknownPlayer: 'Nie ma gracza o nazwie lub ID „{name}”.',
      manyPlayers: 'Kilku graczy ma nazwę „{name}”. Użyj ID gracza.',
      macroExists: 'Makro o nazwie {macro} już istnieje.',
      invalid: '„{value}” nie pasuje do {option}. Użyj jednej z tych wartości: {choices}',
      range: '{option} wymaga liczby sekund od {min} do {max}.',
      notSaved: 'Nic nie zapisano, ponieważ jedna z opcji była niepoprawna.',
      nothingToSave: 'Dodaj to, co chcesz zapisać, na przykład --preset portal.',
      badSettings:
        'Te ustawienia są niepoprawne: {settings}. Zresetuj ustawienia, aby je naprawić.',
    },
    help: {
      settings: 'Pokaż lub zmień ustawienia.',
      reset: 'Przywróć domyślne ustawienia.',
      journal: 'Utwórz na nowo materiały „Pomoc” i „Panel poleceń”.',
      help: 'Pokaż tę listę.',
      swap: 'Zamienia miejscami dwa zaznaczone żetony.',
      instant: 'Zamienia od razu, bez efektów i pauz.',
      preset: 'Używa szablonu w tej zamianie.',
      tokens: 'Zamienia dwa żetony bez zaznaczania. Nazwy ze spacjami ujmij w cudzysłów.',
      effects: 'Wybiera efekt tej zamiany.',
      mode: 'Pokazuje lub ukrywa żetony w podróży.',
      times: 'Ustala, ile sekund trwa każdy etap tej zamiany.',
      menu: 'Otwiera menu.',
      save: 'Zapisuje te opcje dla każdej zamiany. Nie trzeba zaznaczać żetonów.',
      check: 'Sprawdza zapisane ustawienia.',
      macro: 'Tworzy makro SwapTokens dla wszystkich.',
      access: 'Określa, kto może zamieniać żetony według nazwy lub ID.',
      users: 'Określa, którzy gracze mogą zamieniać według nazwy lub ID, albo usuwa ich z listy.',
    },
    deck: {
      footer: 'Pełne instrukcje znajdziesz w materiale „{help}”.',
      setupTitle: 'Przygotowanie',
      setupDesc: 'Menu, ustawienia i narzędzia MG.',
    },
    handout: {
      versionLabel: 'Wersja',
      footer: 'Przyciski do każdej czynności znajdziesz w materiale „{deck}”.',
      overview: {
        heading: 'Przegląd',
        body: 'SwapTokenPositions zamienia miejscami dwa żetony jednym poleceniem. Może przy tym pokazywać efekty, a korzystać mogą z niego także gracze.',
      },
      quickStart: {
        heading: 'Szybki start',
        steps: [
          'Zaznacz dwa żetony na tej samej stronie.',
          'Otwórz menu poleceniem !swap-tokens --menu i naciśnij przycisk.',
          'Aby wybrać wygląd każdej zamiany, otwórz Ustawienia lub zapisz szablon.',
        ],
      },
      commands: {
        heading: 'Polecenia',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      settings: {
        heading: 'Ustawienia',
        intro: 'Zmieniaj je na karcie Ustawienia lub poleceniem --set <setting> <value>.',
        colKey: 'Ustawienie',
        colDesc: 'Co robi',
      },
      troubleshooting: {
        heading: 'Rozwiązywanie problemów',
        points: [
          'Nazwa nie działa: mają ją dwa żetony albo żeton jest na innej stronie. Użyj jego ID.',
          'Zamiana trwa długo: zapisane pauzy się sumują. Użyj „Zamień od razu” lub skróć je w Ustawieniach.',
        ],
      },
      languages: {
        heading: 'Języki',
        body: 'Wybierz język na karcie Ustawienia, poleceniem --set language <code> lub w ustawieniach Moda.',
        colLanguage: 'Język',
        colNative: 'Nazwa rodzima',
        colCode: 'Kod',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
      },
      credits: {
        heading: 'Autorzy',
        thread: 'Wątek na forum',
        support:
          'Znalazłeś problem lub masz pomysł? Napisz w wątku na forum lub zgłoś issue na GitHubie.',
        author: 'Autor:',
      },
      subtitle: 'Dwa żetony zamieniają się miejscami, z efektami',
      stages: {
        heading: 'Etapy zamiany',
        points: [
          'Początek: efekt tam, gdzie stoją oba żetony, a potem pauza.',
          'Podróż: promień między żetonami, gdy się poruszają lub są ukryte.',
          'Zamiana: każdy żeton zajmuje miejsce drugiego.',
          'Koniec: efekt tam, gdzie trafiają oba żetony.',
        ],
      },
      presets: {
        heading: 'Szablony',
        intro: 'Opcje dodane do szablonu zastępują jego własne wartości.',
        colName: 'Nazwa',
        rows: {
          portal: 'Wybuch magii, promień, a potem święty wybuch.',
          lightning: 'Szybki promień i wybuch.',
          shadow: 'Dym na obu końcach.',
          fire: 'Eksplozje na obu końcach.',
          magic: 'Magia na obu końcach.',
          transport: 'Żetony migoczą, znikają i pojawiają się w nowych miejscach.',
          none: 'Żetony zamieniają się od razu.',
        },
      },
      names: {
        points: [
          'Nazwy są wyszukiwane na stronie, na której są gracze. ID działają na każdej stronie.',
          'Na początku może to robić tylko MG. W Ustawieniach może pozwolić na to wszystkim lub wybranym graczom.',
        ],
      },
      upgrading: {
        heading: 'Stare opcje',
        intro: 'Opcje z wersji 1 nadal działają, z przypomnieniem.',
        colOld: 'Dawniej',
        colNew: 'Teraz',
      },
    },
  };

  var localePtPT = {
    names: {
      help: 'Ajuda',
      deck: 'Painel de comandos',
    },
    titles: {
      settings: 'Definições do SwapTokenPositions',
      help: 'Ajuda do SwapTokenPositions',
      override: 'Só esta troca',
    },
    ready: {
      body: 'SwapTokenPositions {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    menu: {
      on: 'Ligado',
      off: 'Desligado',
      handouts: 'Ajuda completa nos folhetos:',
      swapTitle: 'Trocar dois tokens',
      swapHint: 'Selecione dois tokens na mesma página e carregue num botão.',
      look: 'Aspeto da troca',
      access: 'Trocar por nome ou ID',
      general: 'Geral',
    },
    values: {
      visible: 'Visíveis',
      hidden: 'Ocultos',
      gmOnly: 'Só o Mestre',
      allPlayers: 'Todos os jogadores',
      chosenPlayers: 'Jogadores escolhidos',
      nobody: 'Ninguém',
      none: 'Nenhum',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Definições',
      help: 'Ajuda',
      resetSettings: 'Repor definições',
      rebuild: 'Recriar folhetos',
      hideReady: 'Ocultar ao carregar',
      swap: 'Trocar',
      instant: 'Troca imediata',
      installMacro: 'Criar a macro',
      checkSettings: 'Verificar definições',
      savePreset: 'Usar uma predefinição',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Relâmpago',
      shadow: 'Sombra',
      fire: 'Fogo',
      magic: 'Magia',
      transport: 'Teletransporte',
      none: 'Sem efeitos',
    },
    queries: {
      preset: 'Predefinição',
      seconds: 'Segundos (0 a 10)',
      players: 'Nomes dos jogadores separados por vírgulas',
    },
    settings: {
      language: 'Idioma',
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
      originFx: 'Efeito de partida',
      originTime: 'Espera após o efeito de partida',
      travelFx: 'Efeito de viagem',
      travelTime: 'Duração da viagem',
      travelMode: 'Tokens durante a viagem',
      swapDelay: 'Espera antes da troca',
      destinationTime: 'Espera antes do efeito de chegada',
      destinationDelay: 'Espera extra antes do efeito de chegada',
      destinationFx: 'Efeito de chegada',
      tokenInputAccess: 'Quem pode trocar por nome ou ID',
      tokenInputUsers: 'Jogadores escolhidos',
    },
    messages: {
      settingChanged: '"{key}" passou a {value}.',
      handoutsRebuilt: 'Os folhetos Ajuda e Painel de comandos foram recriados.',
      welcome:
        'Selecione dois tokens na mesma página e abra o menu para os trocar de lugar, com ou sem efeitos.',
      swapped: '{first} e {second} trocaram de lugar.',
      unnamed: 'Token {number}',
      saved: 'Guardado. Agora todas as trocas serão assim.',
      settingsReset: 'As definições voltaram aos valores predefinidos.',
      settingsValid: 'Todas as definições são válidas.',
      macroInstalled: 'A macro {macro} está pronta e todos os jogadores a podem ver.',
      usersAllowed: 'Jogadores que podem trocar por nome ou ID: {players}.',
      usersRemoved: 'Retirados da lista: {players}.',
      usersEmpty: 'A lista está vazia, por isso só o Mestre pode trocar por nome ou ID.',
      deprecated: '{old} é uma opção antiga. Use antes {new}.',
    },
    errors: {
      unexpected: 'Ocorreu um erro: {message}',
      badSetting: 'Definição desconhecida "{key}". Definições: {settings}',
      badValue: '"{value}" não é um valor aceite por {key}.',
      noPermission: 'Só o Mestre pode fazer isso.',
      selectTwo: 'Selecione exatamente dois tokens. Selecionados agora: {count}.',
      tokenGone: 'Pelo menos um dos tokens selecionados não foi encontrado.',
      samePage: 'Os dois tokens têm de estar na mesma página.',
      sameToken: 'Escolha dois tokens diferentes.',
      cancelled: 'Troca cancelada: pelo menos um dos tokens já não está lá.',
      failed: 'Não foi possível trocar os tokens.',
      needBoth: 'Indique um nome ou ID para --token1 e para --token2.',
      notAllowed: 'Não pode trocar tokens por nome ou ID. Fale com o Mestre.',
      unknownToken: 'Não há nenhum token com o nome ou ID "{name}" nesta página.',
      manyTokens: 'Há vários tokens chamados "{name}". Use antes o ID do token.',
      needPlayers: 'Indique pelo menos um nome ou ID de jogador.',
      unknownPlayer: 'Não há nenhum jogador com o nome ou ID "{name}".',
      manyPlayers: 'Há vários jogadores chamados "{name}". Use antes o ID do jogador.',
      macroExists: 'Já existe uma macro chamada {macro}.',
      invalid: '"{value}" não serve para {option}. Use uma destas opções: {choices}',
      range: '{option} precisa de um número de segundos de {min} a {max}.',
      notSaved: 'Nada foi guardado, porque uma opção não era válida.',
      nothingToSave: 'Acrescente o que quer guardar, como --preset portal.',
      badSettings:
        'Estas definições não são válidas: {settings}. Reponha as definições para as corrigir.',
    },
    help: {
      settings: 'Mostra ou altera as definições.',
      reset: 'Repõe as definições predefinidas.',
      journal: 'Recria os folhetos Ajuda e Painel de comandos.',
      help: 'Mostra esta lista.',
      swap: 'Troca os dois tokens selecionados.',
      instant: 'Troca de imediato, sem efeitos nem esperas.',
      preset: 'Usa uma predefinição nesta troca.',
      tokens: 'Troca dois tokens sem os selecionar. Ponha entre aspas os nomes com espaços.',
      effects: 'Escolhe um efeito para esta troca.',
      mode: 'Mostra ou oculta os tokens durante a viagem.',
      times: 'Define quantos segundos dura cada passo desta troca.',
      menu: 'Abre o menu.',
      save: 'Guarda estas opções para todas as trocas. Não é preciso selecionar tokens.',
      check: 'Verifica as definições guardadas.',
      macro: 'Cria uma macro SwapTokens para todos.',
      access: 'Escolhe quem pode trocar tokens por nome ou ID.',
      users: 'Escolhe os jogadores que podem trocar por nome ou ID, ou retira alguns da lista.',
    },
    deck: {
      footer: 'As instruções completas estão no folheto {help}.',
      setupTitle: 'Preparação',
      setupDesc: 'O menu, as definições e as ferramentas do Mestre.',
    },
    handout: {
      versionLabel: 'Versão',
      footer: 'Os botões para cada ação estão no folheto {deck}.',
      overview: {
        heading: 'Visão geral',
        body: 'O SwapTokenPositions faz dois tokens trocarem de lugar com um só comando. Pode mostrar efeitos durante a troca, e os jogadores também o podem usar.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Selecione dois tokens na mesma página.',
          'Abra o menu com !swap-tokens --menu e carregue num botão.',
          'Para escolher o aspeto de todas as trocas, abra as Definições ou guarde uma predefinição.',
        ],
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        intro: 'Altere-as no cartão de Definições ou com --set <setting> <value>.',
        colKey: 'Definição',
        colDesc: 'O que faz',
      },
      troubleshooting: {
        heading: 'Resolução de problemas',
        points: [
          'Um nome não funciona: dois tokens têm esse nome, ou o token está noutra página. Use o ID dele.',
          'A troca está lenta: as esperas guardadas somam-se. Use "Troca imediata" ou reduza-as nas Definições.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha um idioma no cartão de Definições, com --set language <code>, ou nas definições do Mod no Roll20.',
        colLanguage: 'Idioma',
        colNative: 'Nome nativo',
        colCode: 'Código',
        switch: 'Clique num código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        thread: 'Tópico no fórum',
        support:
          'Encontrou um problema ou tem uma ideia? Publique no tópico do fórum ou abra um pedido no GitHub.',
        author: 'Criado por',
      },
      subtitle: 'Dois tokens trocam de lugar, com efeitos',
      stages: {
        heading: 'Os passos de uma troca',
        points: [
          'Partida: um efeito onde os dois tokens começam e depois uma espera.',
          'Viagem: um raio entre os tokens enquanto se movem ou estão ocultos.',
          'Troca: cada token fica com o lugar do outro.',
          'Chegada: um efeito onde os dois tokens chegam.',
        ],
      },
      presets: {
        heading: 'Predefinições',
        intro: 'As opções acrescentadas a uma predefinição substituem os valores dela.',
        colName: 'Nome',
        rows: {
          portal: 'Uma explosão de magia, um raio e depois uma explosão sagrada.',
          lightning: 'Um raio rápido e uma explosão.',
          shadow: 'Fumo nas duas pontas.',
          fire: 'Explosões nas duas pontas.',
          magic: 'Magia nas duas pontas.',
          transport: 'Os tokens cintilam, desaparecem e surgem nos novos lugares.',
          none: 'Os tokens trocam de imediato.',
        },
      },
      names: {
        points: [
          'Os nomes são procurados na página em que os jogadores estão. Os IDs funcionam em qualquer página.',
          'No início, só o Mestre pode fazer isto. Nas Definições, pode permiti-lo a todos os jogadores ou aos escolhidos.',
        ],
      },
      upgrading: {
        heading: 'Opções antigas',
        intro: 'As opções da versão 1 ainda funcionam, com um lembrete.',
        colOld: 'Antes',
        colNew: 'Agora',
      },
    },
  };

  var localePtBR = {
    names: {
      help: 'Ajuda',
      deck: 'Painel de comandos',
    },
    titles: {
      settings: 'Configurações do SwapTokenPositions',
      help: 'Ajuda do SwapTokenPositions',
      override: 'Só esta troca',
    },
    ready: {
      body: 'SwapTokenPositions {version} está pronto.',
      hint: 'Para ver um cartão curto de pronto sempre que o sandbox da API iniciar, ative "{setting}" em Configurações.',
    },
    menu: {
      on: 'Ligado',
      off: 'Desligado',
      handouts: 'Ajuda completa nos folhetos:',
      swapTitle: 'Trocar dois tokens',
      swapHint: 'Selecione dois tokens na mesma página e clique em um botão.',
      look: 'Aparência da troca',
      access: 'Trocar por nome ou ID',
      general: 'Geral',
    },
    values: {
      visible: 'Visíveis',
      hidden: 'Ocultos',
      gmOnly: 'Só o Mestre',
      allPlayers: 'Todos os jogadores',
      chosenPlayers: 'Jogadores escolhidos',
      nobody: 'Ninguém',
      none: 'Nenhum',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menu',
      settings: 'Configurações',
      help: 'Ajuda',
      resetSettings: 'Redefinir configurações',
      rebuild: 'Recriar folhetos',
      hideReady: 'Ocultar ao carregar',
      swap: 'Trocar',
      instant: 'Troca imediata',
      installMacro: 'Criar a macro',
      checkSettings: 'Verificar configurações',
      savePreset: 'Usar uma predefinição',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Relâmpago',
      shadow: 'Sombra',
      fire: 'Fogo',
      magic: 'Magia',
      transport: 'Teletransporte',
      none: 'Sem efeitos',
    },
    queries: {
      preset: 'Predefinição',
      seconds: 'Segundos (0 a 10)',
      players: 'Nomes dos jogadores separados por vírgulas',
    },
    settings: {
      language: 'Idioma',
      showReadyMessage: 'Mostrar a mensagem de pronto ao carregar',
      originFx: 'Efeito de saída',
      originTime: 'Espera após o efeito de saída',
      travelFx: 'Efeito de viagem',
      travelTime: 'Duração da viagem',
      travelMode: 'Tokens durante a viagem',
      swapDelay: 'Espera antes da troca',
      destinationTime: 'Espera antes do efeito de chegada',
      destinationDelay: 'Espera extra antes do efeito de chegada',
      destinationFx: 'Efeito de chegada',
      tokenInputAccess: 'Quem pode trocar por nome ou ID',
      tokenInputUsers: 'Jogadores escolhidos',
    },
    messages: {
      settingChanged: '"{key}" passou para {value}.',
      handoutsRebuilt: 'Os folhetos Ajuda e Painel de comandos foram recriados.',
      welcome:
        'Selecione dois tokens na mesma página e abra o menu para trocá-los de lugar, com ou sem efeitos.',
      swapped: '{first} e {second} trocaram de lugar.',
      unnamed: 'Token {number}',
      saved: 'Salvo. Agora todas as trocas serão assim.',
      settingsReset: 'As configurações voltaram ao padrão.',
      settingsValid: 'Todas as configurações são válidas.',
      macroInstalled: 'A macro {macro} está pronta e todos os jogadores podem vê-la.',
      usersAllowed: 'Jogadores que podem trocar por nome ou ID: {players}.',
      usersRemoved: 'Retirados da lista: {players}.',
      usersEmpty: 'A lista está vazia, então só o Mestre pode trocar por nome ou ID.',
      deprecated: '{old} é uma opção antiga. Use {new} no lugar dela.',
    },
    errors: {
      unexpected: 'Algo deu errado: {message}',
      badSetting: 'Configuração desconhecida "{key}". Configurações: {settings}',
      badValue: '"{value}" não é um valor aceito por {key}.',
      noPermission: 'Só o Mestre pode fazer isso.',
      selectTwo: 'Selecione exatamente dois tokens. Selecionados agora: {count}.',
      tokenGone: 'Pelo menos um dos tokens selecionados não foi encontrado.',
      samePage: 'Os dois tokens precisam estar na mesma página.',
      sameToken: 'Escolha dois tokens diferentes.',
      cancelled: 'Troca cancelada: pelo menos um dos tokens não está mais lá.',
      failed: 'Não foi possível trocar os tokens.',
      needBoth: 'Informe um nome ou ID para --token1 e para --token2.',
      notAllowed: 'Você não pode trocar tokens por nome ou ID. Fale com o Mestre.',
      unknownToken: 'Não há nenhum token com o nome ou ID "{name}" nesta página.',
      manyTokens: 'Vários tokens se chamam "{name}". Use o ID do token.',
      needPlayers: 'Informe pelo menos um nome ou ID de jogador.',
      unknownPlayer: 'Não há nenhum jogador com o nome ou ID "{name}".',
      manyPlayers: 'Vários jogadores se chamam "{name}". Use o ID do jogador.',
      macroExists: 'Já existe uma macro chamada {macro}.',
      invalid: '"{value}" não serve para {option}. Use uma destas opções: {choices}',
      range: '{option} precisa de um número de segundos de {min} a {max}.',
      notSaved: 'Nada foi salvo, porque uma opção não era válida.',
      nothingToSave: 'Acrescente o que deve ser salvo, como --preset portal.',
      badSettings:
        'Estas configurações não são válidas: {settings}. Redefina as configurações para corrigi-las.',
    },
    help: {
      settings: 'Mostra ou altera as configurações.',
      reset: 'Volta as configurações ao padrão.',
      journal: 'Recria os folhetos Ajuda e Painel de comandos.',
      help: 'Mostra esta lista.',
      swap: 'Troca os dois tokens selecionados.',
      instant: 'Troca na hora, sem efeitos nem esperas.',
      preset: 'Usa uma predefinição nesta troca.',
      tokens: 'Troca dois tokens sem selecioná-los. Coloque entre aspas os nomes com espaços.',
      effects: 'Escolhe um efeito para esta troca.',
      mode: 'Mostra ou oculta os tokens durante a viagem.',
      times: 'Define quantos segundos dura cada etapa desta troca.',
      menu: 'Abre o menu.',
      save: 'Salva estas opções para todas as trocas. Não é preciso selecionar tokens.',
      check: 'Verifica as configurações salvas.',
      macro: 'Cria uma macro SwapTokens para todos.',
      access: 'Escolhe quem pode trocar tokens por nome ou ID.',
      users: 'Escolhe os jogadores que podem trocar por nome ou ID, ou retira alguns da lista.',
    },
    deck: {
      footer: 'As instruções completas estão no folheto {help}.',
      setupTitle: 'Preparação',
      setupDesc: 'O menu, as configurações e as ferramentas do Mestre.',
    },
    handout: {
      versionLabel: 'Versão',
      footer: 'Os botões para cada ação estão no folheto {deck}.',
      overview: {
        heading: 'Visão geral',
        body: 'SwapTokenPositions faz dois tokens trocarem de lugar com um só comando. Pode mostrar efeitos durante a troca, e os jogadores também podem usar.',
      },
      quickStart: {
        heading: 'Início rápido',
        steps: [
          'Selecione dois tokens na mesma página.',
          'Abra o menu com !swap-tokens --menu e clique em um botão.',
          'Para escolher a aparência de todas as trocas, abra Configurações ou salve uma predefinição.',
        ],
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        intro: 'Altere-as no cartão de Configurações ou com --set <setting> <value>.',
        colKey: 'Configuração',
        colDesc: 'O que faz',
      },
      troubleshooting: {
        heading: 'Solução de problemas',
        points: [
          'Um nome não funciona: dois tokens têm esse nome, ou o token está em outra página. Use o ID dele.',
          'A troca está lenta: as esperas salvas se somam. Use "Troca imediata" ou diminua-as em Configurações.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Escolha um idioma no cartão de Configurações, com --set language <code>, ou nas configurações do Mod no Roll20.',
        colLanguage: 'Idioma',
        colNative: 'Nome nativo',
        colCode: 'Código',
        switch: 'Clique em um código para mudar para esse idioma.',
      },
      credits: {
        heading: 'Créditos',
        thread: 'Tópico no fórum',
        support:
          'Encontrou um problema ou tem uma ideia? Poste no tópico do fórum ou abra um chamado no GitHub.',
        author: 'Criado por',
      },
      subtitle: 'Dois tokens trocam de lugar, com efeitos',
      stages: {
        heading: 'As etapas de uma troca',
        points: [
          'Saída: um efeito onde os dois tokens começam e depois uma espera.',
          'Viagem: um raio entre os tokens enquanto se movem ou estão ocultos.',
          'Troca: cada token fica com o lugar do outro.',
          'Chegada: um efeito onde os dois tokens chegam.',
        ],
      },
      presets: {
        heading: 'Predefinições',
        intro: 'As opções adicionadas a uma predefinição substituem os valores dela.',
        colName: 'Nome',
        rows: {
          portal: 'Uma explosão de magia, um raio e depois uma explosão sagrada.',
          lightning: 'Um raio rápido e uma explosão.',
          shadow: 'Fumaça nas duas pontas.',
          fire: 'Explosões nas duas pontas.',
          magic: 'Magia nas duas pontas.',
          transport: 'Os tokens cintilam, somem e aparecem nos novos lugares.',
          none: 'Os tokens trocam na hora.',
        },
      },
      names: {
        points: [
          'Os nomes são procurados na página em que os jogadores estão. Os IDs funcionam em qualquer página.',
          'No início, só o Mestre pode fazer isso. Em Configurações, ele pode liberar para todos os jogadores ou para os escolhidos.',
        ],
      },
      upgrading: {
        heading: 'Opções antigas',
        intro: 'As opções da versão 1 ainda funcionam, com um lembrete.',
        colOld: 'Antes',
        colNew: 'Agora',
      },
    },
  };

  var localeRu = {
    names: {
      help: 'Справка',
      deck: 'Панель команд',
    },
    titles: {
      settings: 'SwapTokenPositions: настройки',
      help: 'SwapTokenPositions: справка',
      override: 'Только этот обмен',
    },
    ready: {
      body: 'SwapTokenPositions {version} готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    menu: {
      on: 'Вкл',
      off: 'Выкл',
      handouts: 'Полная справка в раздаточных материалах:',
      swapTitle: 'Поменять местами два токена',
      swapHint: 'Выберите два токена на одной странице и нажмите кнопку.',
      look: 'Как выглядит обмен',
      access: 'Обмен по имени или ID',
      general: 'Общее',
    },
    values: {
      visible: 'Видны',
      hidden: 'Скрыты',
      gmOnly: 'Только мастер',
      allPlayers: 'Все игроки',
      chosenPlayers: 'Выбранные игроки',
      nobody: 'Никто',
      none: 'Нет',
      seconds: '{count} с',
    },
    buttons: {
      menu: 'Меню',
      settings: 'Настройки',
      help: 'Справка',
      resetSettings: 'Сбросить настройки',
      rebuild: 'Пересоздать раздаточные материалы',
      hideReady: 'Скрыть при загрузке',
      swap: 'Поменять',
      instant: 'Поменять сразу',
      installMacro: 'Создать макрос',
      checkSettings: 'Проверить настройки',
      savePreset: 'Выбрать шаблон',
    },
    presets: {
      portal: 'Портал',
      lightning: 'Молния',
      shadow: 'Тень',
      fire: 'Огонь',
      magic: 'Магия',
      transport: 'Телепорт',
      none: 'Без эффектов',
    },
    queries: {
      preset: 'Шаблон',
      seconds: 'Секунды (от 0 до 10)',
      players: 'Имена игроков через запятую',
    },
    settings: {
      language: 'Язык',
      showReadyMessage: 'Показывать сообщение о готовности при загрузке',
      originFx: 'Начальный эффект',
      originTime: 'Пауза после начального эффекта',
      travelFx: 'Эффект в пути',
      travelTime: 'Время в пути',
      travelMode: 'Токены в пути',
      swapDelay: 'Пауза перед обменом',
      destinationTime: 'Пауза перед конечным эффектом',
      destinationDelay: 'Дополнительная пауза перед конечным эффектом',
      destinationFx: 'Конечный эффект',
      tokenInputAccess: 'Кто может менять по имени или ID',
      tokenInputUsers: 'Выбранные игроки',
    },
    messages: {
      settingChanged: '{key}: теперь {value}.',
      handoutsRebuilt: 'Раздаточные материалы «Справка» и «Панель команд» пересозданы.',
      welcome:
        'Выберите два токена на одной странице и откройте меню, чтобы поменять их местами с эффектами или без них.',
      swapped: '{first} и {second}: места поменялись.',
      unnamed: 'Токен {number}',
      saved: 'Сохранено. Теперь каждый обмен выглядит так.',
      settingsReset: 'Настройки возвращены к значениям по умолчанию.',
      settingsValid: 'Все настройки верны.',
      macroInstalled: 'Макрос {macro} готов, его видят все игроки.',
      usersAllowed: 'Могут менять по имени или ID: {players}.',
      usersRemoved: 'Убраны из списка: {players}.',
      usersEmpty: 'Список пуст, поэтому менять по имени или ID может только мастер.',
      deprecated: '{old} — старый параметр. Используйте вместо него {new}.',
    },
    errors: {
      unexpected: 'Что-то пошло не так: {message}',
      badSetting: 'Неизвестная настройка «{key}». Настройки: {settings}',
      badValue: '«{value}» не подходит для {key}.',
      noPermission: 'Это может только мастер.',
      selectTwo: 'Выберите ровно два токена. Сейчас выбрано: {count}.',
      tokenGone: 'Не удалось найти хотя бы один из выбранных токенов.',
      samePage: 'Оба токена должны быть на одной странице.',
      sameToken: 'Выберите два разных токена.',
      cancelled: 'Обмен отменён: хотя бы одного из токенов уже нет.',
      failed: 'Не удалось поменять токены местами.',
      needBoth: 'Укажите имя или ID и для --token1, и для --token2.',
      notAllowed: 'Вам нельзя менять токены по имени или ID. Обратитесь к мастеру.',
      unknownToken: 'На этой странице нет токена с именем или ID «{name}».',
      manyTokens: 'Имя «{name}» носят несколько токенов. Укажите ID токена.',
      needPlayers: 'Укажите хотя бы одно имя или ID игрока.',
      unknownPlayer: 'Нет игрока с именем или ID «{name}».',
      manyPlayers: 'Имя «{name}» носят несколько игроков. Укажите ID игрока.',
      macroExists: 'Макрос {macro} уже существует.',
      invalid: '«{value}» не подходит для {option}. Возможные значения: {choices}',
      range: 'Для {option} нужно число секунд от {min} до {max}.',
      notSaved: 'Ничего не сохранено: один из параметров неверен.',
      nothingToSave: 'Добавьте то, что нужно сохранить, например --preset portal.',
      badSettings: 'Эти настройки неверны: {settings}. Сбросьте настройки, чтобы исправить их.',
    },
    help: {
      settings: 'Показать или изменить настройки.',
      reset: 'Вернуть настройки по умолчанию.',
      journal: 'Пересоздать раздаточные материалы «Справка» и «Панель команд».',
      help: 'Показать этот список.',
      swap: 'Меняет местами два выбранных токена.',
      instant: 'Меняет сразу, без эффектов и пауз.',
      preset: 'Использует шаблон для этого обмена.',
      tokens: 'Меняет два токена без их выбора. Имена с пробелами берите в кавычки.',
      effects: 'Выбирает эффект для этого обмена.',
      mode: 'Показывает или скрывает токены в пути.',
      times: 'Задаёт, сколько секунд длится каждый шаг этого обмена.',
      menu: 'Открывает меню.',
      save: 'Сохраняет эти параметры для всех обменов. Выбирать токены не нужно.',
      check: 'Проверяет сохранённые настройки.',
      macro: 'Создаёт макрос SwapTokens для всех.',
      access: 'Задаёт, кто может менять токены по имени или ID.',
      users: 'Задаёт, какие игроки могут менять по имени или ID, или убирает их из списка.',
    },
    deck: {
      footer: 'Полные инструкции — в раздаточном материале «{help}».',
      setupTitle: 'Подготовка',
      setupDesc: 'Меню, настройки и инструменты мастера.',
    },
    handout: {
      versionLabel: 'Версия',
      footer: 'Кнопки для всех действий — в раздаточном материале «{deck}».',
      overview: {
        heading: 'Обзор',
        body: 'SwapTokenPositions меняет местами два токена одной командой. При этом можно показать эффекты, а пользоваться модом могут и игроки.',
      },
      quickStart: {
        heading: 'Быстрый старт',
        steps: [
          'Выберите два токена на одной странице.',
          'Откройте меню командой !swap-tokens --menu и нажмите кнопку.',
          'Чтобы задать вид всех обменов, откройте Настройки или сохраните шаблон.',
        ],
      },
      commands: {
        heading: 'Команды',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        intro: 'Меняйте их в карточке настроек или командой --set <setting> <value>.',
        colKey: 'Настройка',
        colDesc: 'Что делает',
      },
      troubleshooting: {
        heading: 'Решение проблем',
        points: [
          'Имя не работает: его носят два токена или токен на другой странице. Укажите его ID.',
          'Обмен идёт медленно: сохранённые паузы складываются. Нажмите «Поменять сразу» или уменьшите их в Настройках.',
        ],
      },
      languages: {
        heading: 'Языки',
        body: 'Выберите язык в карточке настроек, командой --set language <code> или в настройках мода.',
        colLanguage: 'Язык',
        colNative: 'Название на языке',
        colCode: 'Код',
        switch: 'Нажмите на код, чтобы переключиться на этот язык.',
      },
      credits: {
        heading: 'Авторы',
        thread: 'Тема на форуме',
        support:
          'Нашли проблему или есть идея? Напишите в теме на форуме или создайте запрос на GitHub.',
        author: 'Автор:',
      },
      subtitle: 'Два токена меняются местами, с эффектами',
      stages: {
        heading: 'Шаги обмена',
        points: [
          'Начало: эффект там, где стоят оба токена, затем пауза.',
          'Путь: луч между токенами, пока они движутся или скрыты.',
          'Обмен: каждый токен занимает место другого.',
          'Конец: эффект там, куда прибывают оба токена.',
        ],
      },
      presets: {
        heading: 'Шаблоны',
        intro: 'Параметры, добавленные к шаблону, заменяют его собственные значения.',
        colName: 'Имя',
        rows: {
          portal: 'Вспышка магии, луч, затем священная вспышка.',
          lightning: 'Быстрый луч и вспышка.',
          shadow: 'Дым с обеих сторон.',
          fire: 'Взрывы с обеих сторон.',
          magic: 'Магия с обеих сторон.',
          transport: 'Токены мерцают, исчезают и появляются на новых местах.',
          none: 'Токены меняются сразу.',
        },
      },
      names: {
        points: [
          'Имена ищутся на странице, где находятся игроки. ID работают на любой странице.',
          'Сначала это может делать только мастер. В Настройках он может разрешить это всем или выбранным игрокам.',
        ],
      },
      upgrading: {
        heading: 'Старые параметры',
        intro: 'Параметры версии 1 по-прежнему работают, с напоминанием.',
        colOld: 'Раньше',
        colNew: 'Теперь',
      },
    },
  };

  var localeEs = {
    names: {
      help: 'Ayuda',
      deck: 'Panel de comandos',
    },
    titles: {
      settings: 'Ajustes de SwapTokenPositions',
      help: 'Ayuda de SwapTokenPositions',
      override: 'Solo este intercambio',
    },
    ready: {
      body: 'SwapTokenPositions {version} está listo.',
      hint: 'Para ver una tarjeta breve cada vez que se inicie el sandbox de la API, activa «{setting}» en Ajustes.',
    },
    menu: {
      on: 'Activado',
      off: 'Desactivado',
      handouts: 'Ayuda completa en los documentos:',
      swapTitle: 'Intercambiar dos fichas',
      swapHint: 'Selecciona dos fichas de la misma página y pulsa un botón.',
      look: 'Aspecto del intercambio',
      access: 'Intercambiar por nombre o ID',
      general: 'General',
    },
    values: {
      visible: 'Visibles',
      hidden: 'Ocultas',
      gmOnly: 'Solo el DJ',
      allPlayers: 'Todos los jugadores',
      chosenPlayers: 'Jugadores elegidos',
      nobody: 'Nadie',
      none: 'Ninguno',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Menú',
      settings: 'Ajustes',
      help: 'Ayuda',
      resetSettings: 'Restablecer ajustes',
      rebuild: 'Regenerar documentos',
      hideReady: 'Ocultar al cargar',
      swap: 'Intercambiar',
      instant: 'Intercambio inmediato',
      installMacro: 'Crear la macro',
      checkSettings: 'Comprobar ajustes',
      savePreset: 'Usar un preajuste',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Relámpago',
      shadow: 'Sombra',
      fire: 'Fuego',
      magic: 'Magia',
      transport: 'Transportador',
      none: 'Sin efectos',
    },
    queries: {
      preset: 'Preajuste',
      seconds: 'Segundos (de 0 a 10)',
      players: 'Nombres de jugadores separados por comas',
    },
    settings: {
      language: 'Idioma',
      showReadyMessage: 'Mostrar el mensaje de listo al cargar',
      originFx: 'Efecto de salida',
      originTime: 'Espera tras el efecto de salida',
      travelFx: 'Efecto de viaje',
      travelTime: 'Duración del viaje',
      travelMode: 'Fichas durante el viaje',
      swapDelay: 'Espera antes del intercambio',
      destinationTime: 'Espera antes del efecto de llegada',
      destinationDelay: 'Espera adicional antes del efecto de llegada',
      destinationFx: 'Efecto de llegada',
      tokenInputAccess: 'Quién puede intercambiar por nombre o ID',
      tokenInputUsers: 'Jugadores elegidos',
    },
    messages: {
      settingChanged: '«{key}» pasa a {value}.',
      handoutsRebuilt: 'Se regeneraron los documentos Ayuda y Panel de comandos.',
      welcome:
        'Selecciona dos fichas de la misma página y abre el menú para intercambiarlas, con o sin efectos.',
      swapped: '{first} y {second} han cambiado de sitio.',
      unnamed: 'Ficha {number}',
      saved: 'Guardado. Ahora todos los intercambios serán así.',
      settingsReset: 'Los ajustes vuelven a sus valores por defecto.',
      settingsValid: 'Todos los ajustes son válidos.',
      macroInstalled: 'La macro {macro} está lista y todos los jugadores pueden verla.',
      usersAllowed: 'Jugadores que pueden intercambiar por nombre o ID: {players}.',
      usersRemoved: 'Quitados de la lista: {players}.',
      usersEmpty: 'La lista está vacía, así que solo el DJ puede intercambiar por nombre o ID.',
      deprecated: '{old} es una opción antigua. Usa {new} en su lugar.',
    },
    errors: {
      unexpected: 'Algo salió mal: {message}',
      badSetting: 'Ajuste desconocido «{key}». Ajustes: {settings}',
      badValue: '«{value}» no es un valor que acepte {key}.',
      noPermission: 'Solo el DJ puede hacer eso.',
      selectTwo: 'Selecciona exactamente dos fichas. Seleccionadas ahora: {count}.',
      tokenGone: 'No se ha encontrado alguna de las fichas seleccionadas.',
      samePage: 'Las dos fichas tienen que estar en la misma página.',
      sameToken: 'Elige dos fichas distintas.',
      cancelled: 'Intercambio cancelado: alguna de las fichas ya no está.',
      failed: 'No se han podido intercambiar las fichas.',
      needBoth: 'Indica un nombre o ID tanto para --token1 como para --token2.',
      notAllowed: 'No puedes intercambiar fichas por nombre o ID. Pídeselo al DJ.',
      unknownToken: 'No hay ninguna ficha con el nombre o ID «{name}» en esta página.',
      manyTokens: 'Hay varias fichas llamadas «{name}». Usa el ID de la ficha.',
      needPlayers: 'Indica al menos un nombre o ID de jugador.',
      unknownPlayer: 'No hay ningún jugador con el nombre o ID «{name}».',
      manyPlayers: 'Hay varios jugadores llamados «{name}». Usa el ID del jugador.',
      macroExists: 'Ya existe una macro llamada {macro}.',
      invalid: '«{value}» no sirve para {option}. Usa una de estas opciones: {choices}',
      range: '{option} necesita un número de segundos entre {min} y {max}.',
      notSaved: 'No se ha guardado nada porque una opción no era válida.',
      nothingToSave: 'Añade lo que quieras guardar, por ejemplo --preset portal.',
      badSettings:
        'Estos ajustes no son válidos: {settings}. Restablece los ajustes para corregirlos.',
    },
    help: {
      settings: 'Muestra o cambia los ajustes.',
      reset: 'Devuelve los ajustes a sus valores por defecto.',
      journal: 'Regenera los documentos Ayuda y Panel de comandos.',
      help: 'Muestra esta lista.',
      swap: 'Intercambia las dos fichas seleccionadas.',
      instant: 'Intercambia al momento, sin efectos ni esperas.',
      preset: 'Usa un preajuste para este intercambio.',
      tokens:
        'Intercambia dos fichas sin seleccionarlas. Pon entre comillas los nombres con espacios.',
      effects: 'Elige un efecto para este intercambio.',
      mode: 'Muestra u oculta las fichas mientras viajan.',
      times: 'Ajusta cuántos segundos dura cada paso de este intercambio.',
      menu: 'Abre el menú.',
      save: 'Guarda estas opciones para todos los intercambios. No hace falta seleccionar fichas.',
      check: 'Comprueba los ajustes guardados.',
      macro: 'Crea una macro SwapTokens para todos.',
      access: 'Elige quién puede intercambiar fichas por nombre o ID.',
      users:
        'Elige qué jugadores pueden intercambiar por nombre o ID, o quita a alguno de la lista.',
    },
    deck: {
      footer: 'Las instrucciones completas están en el documento {help}.',
      setupTitle: 'Preparación',
      setupDesc: 'El menú, los ajustes y las herramientas del DJ.',
    },
    handout: {
      versionLabel: 'Versión',
      footer: 'Los botones de cada acción están en el documento {deck}.',
      overview: {
        heading: 'Descripción general',
        body: 'SwapTokenPositions hace que dos fichas cambien de sitio con una sola orden. Puede mostrar efectos mientras tanto, y los jugadores también pueden usarlo.',
      },
      quickStart: {
        heading: 'Inicio rápido',
        steps: [
          'Selecciona dos fichas de la misma página.',
          'Abre el menú con !swap-tokens --menu y pulsa un botón.',
          'Para elegir el aspecto de todos los intercambios, abre Ajustes o guarda un preajuste.',
        ],
      },
      commands: {
        heading: 'Comandos',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        intro: 'Cámbialos desde la tarjeta de Ajustes o con --set <setting> <value>.',
        colKey: 'Ajuste',
        colDesc: 'Qué hace',
      },
      troubleshooting: {
        heading: 'Solución de problemas',
        points: [
          'Un nombre no funciona: lo comparten dos fichas o la ficha está en otra página. Usa su ID.',
          'El intercambio es lento: las esperas guardadas se suman. Usa «Intercambio inmediato» o redúcelas en Ajustes.',
        ],
      },
      languages: {
        heading: 'Idiomas',
        body: 'Elige un idioma en la tarjeta de Ajustes, con --set language <code> o en la configuración del Mod en Roll20.',
        colLanguage: 'Idioma',
        colNative: 'Nombre nativo',
        colCode: 'Código',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
      },
      credits: {
        heading: 'Créditos',
        thread: 'Hilo del foro',
        support:
          '¿Has encontrado un problema o tienes una idea? Escribe en el hilo del foro o abre una incidencia en GitHub.',
        author: 'Creado por',
      },
      subtitle: 'Dos fichas cambian de sitio, con efectos',
      stages: {
        heading: 'Los pasos de un intercambio',
        points: [
          'Salida: un efecto donde empiezan las dos fichas y después una espera.',
          'Viaje: un rayo entre las fichas mientras se mueven o están ocultas.',
          'Intercambio: cada ficha ocupa el sitio de la otra.',
          'Llegada: un efecto donde llegan las dos fichas.',
        ],
      },
      presets: {
        heading: 'Preajustes',
        intro: 'Las opciones que añadas a un preajuste sustituyen a sus valores.',
        colName: 'Nombre',
        rows: {
          portal: 'Un estallido de magia, un rayo y después un estallido sagrado.',
          lightning: 'Un rayo rápido y un estallido.',
          shadow: 'Humo en ambos extremos.',
          fire: 'Explosiones en ambos extremos.',
          magic: 'Magia en ambos extremos.',
          transport: 'Las fichas brillan, desaparecen y aparecen en su nuevo sitio.',
          none: 'Las fichas se intercambian al momento.',
        },
      },
      names: {
        points: [
          'Los nombres se buscan en la página donde están los jugadores. Los ID funcionan en cualquier página.',
          'Al principio solo puede hacerlo el DJ. En Ajustes puede permitírselo a todos los jugadores o a los que elija.',
        ],
      },
      upgrading: {
        heading: 'Opciones antiguas',
        intro: 'Las opciones de la versión 1 siguen funcionando, con un aviso.',
        colOld: 'Antes',
        colNew: 'Ahora',
      },
    },
  };

  var localeSv = {
    names: {
      help: 'Hjälp',
      deck: 'Kommandopanel',
    },
    titles: {
      settings: 'SwapTokenPositions-inställningar',
      help: 'SwapTokenPositions-hjälp',
      override: 'Bara det här bytet',
    },
    ready: {
      body: 'SwapTokenPositions {version} är redo.',
      hint: 'Slå på "{setting}" under Inställningar om du vill få ett litet startkort varje gång API-sandlådan startar.',
    },
    menu: {
      on: 'På',
      off: 'Av',
      handouts: 'Fullständig hjälp finns i handoutsen:',
      swapTitle: 'Byt plats på två tokens',
      swapHint: 'Markera två tokens på samma sida och tryck sedan på en knapp.',
      look: 'Så ser ett byte ut',
      access: 'Byta efter namn eller ID',
      general: 'Allmänt',
    },
    values: {
      visible: 'Synliga',
      hidden: 'Dolda',
      gmOnly: 'Bara SL',
      allPlayers: 'Alla spelare',
      chosenPlayers: 'Valda spelare',
      nobody: 'Ingen',
      none: 'Ingen',
      seconds: '{count} s',
    },
    buttons: {
      menu: 'Meny',
      settings: 'Inställningar',
      help: 'Hjälp',
      resetSettings: 'Återställ inställningar',
      rebuild: 'Bygg om handouts',
      hideReady: 'Dölj vid laddning',
      swap: 'Byt plats',
      instant: 'Byt direkt',
      installMacro: 'Skapa makro',
      checkSettings: 'Kontrollera inställningar',
      savePreset: 'Använd en förinställning',
    },
    presets: {
      portal: 'Portal',
      lightning: 'Blixt',
      shadow: 'Skugga',
      fire: 'Eld',
      magic: 'Magi',
      transport: 'Transportör',
      none: 'Inga effekter',
    },
    queries: {
      preset: 'Förinställning',
      seconds: 'Sekunder (0 till 10)',
      players: 'Spelarnamn med kommatecken emellan',
    },
    settings: {
      language: 'Språk',
      showReadyMessage: 'Visa startkortet vid laddning',
      originFx: 'Starteffekt',
      originTime: 'Väntan efter starteffekten',
      travelFx: 'Reseffekt',
      travelTime: 'Restid',
      travelMode: 'Tokens under resan',
      swapDelay: 'Väntan före bytet',
      destinationTime: 'Väntan före sluteffekten',
      destinationDelay: 'Extra väntan före sluteffekten',
      destinationFx: 'Sluteffekt',
      tokenInputAccess: 'Vem som får byta efter namn eller ID',
      tokenInputUsers: 'Valda spelare',
    },
    messages: {
      settingChanged: 'Inställningen "{key}" är nu {value}.',
      handoutsRebuilt: 'Handoutsen "Hjälp" och "Kommandopanel" byggdes om.',
      welcome:
        'Markera två tokens på samma sida och öppna menyn för att byta plats på dem, med eller utan effekter.',
      swapped: '{first} och {second} har bytt plats.',
      unnamed: 'Token nr {number}',
      saved: 'Sparat. Alla byten ser nu ut så här.',
      settingsReset: 'Inställningarna är återställda.',
      settingsValid: 'Alla inställningar är giltiga.',
      macroInstalled: 'Makrot {macro} är klart och alla spelare kan se det.',
      usersAllowed: 'Spelare som får byta efter namn eller ID: {players}.',
      usersRemoved: 'Borttagna från listan: {players}.',
      usersEmpty: 'Listan är tom, så bara SL kan byta efter namn eller ID.',
      deprecated: '{old} är ett gammalt alternativ. Använd {new} i stället.',
    },
    errors: {
      unexpected: 'Något gick fel: {message}',
      badSetting: 'Okänd inställning "{key}". Inställningar: {settings}',
      badValue: '"{value}" är inte ett värde som {key} godtar.',
      noPermission: 'Det kan bara SL göra.',
      selectTwo: 'Markera exakt två tokens. Markerade nu: {count}.',
      tokenGone: 'Minst en av de markerade tokens hittades inte.',
      samePage: 'Båda tokens måste vara på samma sida.',
      sameToken: 'Välj två olika tokens.',
      cancelled: 'Bytet avbröts: minst en av de två tokens finns inte kvar.',
      failed: 'Det gick inte att byta plats på de två tokens.',
      needBoth: 'Ange ett namn eller ID för både --token1 och --token2.',
      notAllowed: 'Du får inte byta tokens efter namn eller ID. Fråga SL.',
      unknownToken: 'Det finns ingen token med namnet eller ID:t "{name}" på den här sidan.',
      manyTokens: 'Flera tokens heter "{name}". Använd tokenens ID i stället.',
      needPlayers: 'Ange minst ett spelarnamn eller ID.',
      unknownPlayer: 'Det finns ingen spelare med namnet eller ID:t "{name}".',
      manyPlayers: 'Flera spelare heter "{name}". Använd spelarens ID i stället.',
      macroExists: 'Det finns redan ett makro som heter {macro}.',
      invalid: '"{value}" fungerar inte med {option}. Använd något av dessa: {choices}',
      range: '{option} behöver ett antal sekunder från {min} till {max}.',
      notSaved: 'Inget sparades, eftersom ett alternativ inte var giltigt.',
      nothingToSave: 'Lägg till det som ska sparas, till exempel --preset portal.',
      badSettings:
        'De här inställningarna är inte giltiga: {settings}. Återställ inställningarna för att rätta till det.',
    },
    help: {
      settings: 'Visa eller ändra inställningarna.',
      reset: 'Återställ inställningarna till standard.',
      journal: 'Bygg om handoutsen "Hjälp" och "Kommandopanel".',
      help: 'Visa den här listan.',
      swap: 'Byter plats på de två markerade tokens.',
      instant: 'Byter direkt, utan effekter eller väntan.',
      preset: 'Använder en förinställning för det här bytet.',
      tokens:
        'Byter plats på två tokens utan att markera dem. Sätt namn med mellanslag inom citattecken.',
      effects: 'Väljer en effekt för det här bytet.',
      mode: 'Visar eller döljer tokens under resan.',
      times: 'Ställer in hur många sekunder varje steg i bytet tar.',
      menu: 'Öppnar menyn.',
      save: 'Sparar alternativen för alla byten. Du behöver inte markera några tokens.',
      check: 'Kontrollerar de sparade inställningarna.',
      macro: 'Skapar ett SwapTokens-makro för alla.',
      access: 'Väljer vem som får byta tokens efter namn eller ID.',
      users:
        'Väljer vilka spelare som får byta efter namn eller ID, eller tar bort några från listan.',
    },
    deck: {
      footer: 'Fullständiga instruktioner finns i handouten "{help}".',
      setupTitle: 'Förberedelser',
      setupDesc: 'Menyn, inställningarna och verktyg för SL.',
    },
    handout: {
      versionLabel: 'Version',
      footer: 'Knappar för varje åtgärd finns i handouten "{deck}".',
      overview: {
        heading: 'Översikt',
        body: 'SwapTokenPositions låter två tokens byta plats med ett enda kommando. Det kan visa effekter under tiden, och spelarna kan också använda det.',
      },
      quickStart: {
        heading: 'Kom igång',
        steps: [
          'Markera två tokens på samma sida.',
          'Öppna menyn med !swap-tokens --menu och tryck på en knapp.',
          'Öppna Inställningar eller spara en förinställning för att välja hur alla byten ser ut.',
        ],
      },
      commands: {
        heading: 'Kommandon',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        intro: 'Ändra dem från kortet Inställningar eller med --set <setting> <value>.',
        colKey: 'Inställning',
        colDesc: 'Vad den gör',
      },
      troubleshooting: {
        heading: 'Felsökning',
        points: [
          'Ett namn fungerar inte: två tokens har samma namn, eller så är den på en annan sida. Använd dess ID.',
          'Bytet är långsamt: de sparade väntetiderna läggs ihop. Använd "Byt direkt" eller sänk dem i Inställningar.',
        ],
      },
      languages: {
        heading: 'Språk',
        body: 'Välj ett språk på kortet Inställningar, med --set language <code>, eller i Mod-inställningarna.',
        colLanguage: 'Språk',
        colNative: 'Eget namn',
        colCode: 'Kod',
        switch: 'Klicka på en kod för att byta till det språket.',
      },
      credits: {
        heading: 'Tack till',
        thread: 'Forumtråd',
        support:
          'Hittat ett problem eller har en idé? Skriv i forumtråden eller öppna ett ärende på GitHub.',
        author: 'Skapad av',
      },
      subtitle: 'Två tokens byter plats, med effekter',
      stages: {
        heading: 'Stegen i ett byte',
        points: [
          'Start: en effekt där båda tokens börjar, sedan en väntan.',
          'Resa: en stråle mellan de två tokens medan de rör sig eller är dolda.',
          'Byte: de två tokens tar varandras platser.',
          'Slut: en effekt där båda tokens kommer fram.',
        ],
      },
      presets: {
        heading: 'Förinställningar',
        intro: 'Alternativ som du lägger till ersätter förinställningens egna värden.',
        colName: 'Namn',
        rows: {
          portal: 'Ett utbrott av magi, en stråle och sedan ett heligt utbrott.',
          lightning: 'En snabb stråle och ett utbrott.',
          shadow: 'Rök i båda ändar.',
          fire: 'Explosioner i båda ändar.',
          magic: 'Magi i båda ändar.',
          transport: 'De två tokens skimrar, försvinner och dyker upp på sina nya platser.',
          none: 'De två tokens byter plats direkt.',
        },
      },
      names: {
        points: [
          'Namn söks på den sida där spelarna är. ID:n fungerar på alla sidor.',
          'Till en början får bara SL göra det här. SL kan tillåta alla eller valda spelare i Inställningar.',
        ],
      },
      upgrading: {
        heading: 'Gamla alternativ',
        intro: 'Alternativ från version 1 fungerar fortfarande, med en påminnelse.',
        colOld: 'Förr',
        colNew: 'Nu',
      },
    },
  };

  var localeTr = {
    names: {
      help: 'Yardım',
      deck: 'Komut Paneli',
    },
    titles: {
      settings: 'SwapTokenPositions – ayarlar',
      help: 'SwapTokenPositions – yardım',
      override: 'Yalnızca bu takas',
    },
    ready: {
      body: 'SwapTokenPositions {version} hazır.',
      hint: 'API korumalı alanı her başladığında kısa bir hazır kartı görmek istersen Ayarlar\'da "{setting}" seçeneğini aç.',
    },
    menu: {
      on: 'Açık',
      off: 'Kapalı',
      handouts: 'Tüm yardım belgelerde:',
      swapTitle: 'İki tokenin yerini değiştir',
      swapHint: 'Aynı sayfada iki token seç, sonra bir düğmeye bas.',
      look: 'Takasın görünümü',
      access: 'Ad veya ID ile takas',
      general: 'Genel',
    },
    values: {
      visible: 'Görünür',
      hidden: 'Gizli',
      gmOnly: 'Yalnızca GM',
      allPlayers: 'Tüm oyuncular',
      chosenPlayers: 'Seçilen oyuncular',
      nobody: 'Hiç kimse',
      none: 'Yok',
      seconds: '{count} sn',
    },
    buttons: {
      menu: 'Menü',
      settings: 'Ayarlar',
      help: 'Yardım',
      resetSettings: 'Ayarları sıfırla',
      rebuild: 'Belgeleri yeniden oluştur',
      hideReady: 'Yüklemede gizle',
      swap: 'Yer değiştir',
      instant: 'Anında değiştir',
      installMacro: 'Makro oluştur',
      checkSettings: 'Ayarları denetle',
      savePreset: 'Hazır ayar kullan',
    },
    presets: {
      portal: 'Geçit',
      lightning: 'Yıldırım',
      shadow: 'Gölge',
      fire: 'Ateş',
      magic: 'Büyü',
      transport: 'Işınlayıcı',
      none: 'Efekt yok',
    },
    queries: {
      preset: 'Hazır ayar',
      seconds: 'Saniye (0 ile 10 arası)',
      players: 'Virgülle ayrılmış oyuncu adları',
    },
    settings: {
      language: 'Dil',
      showReadyMessage: 'Yüklemede hazır mesajını göster',
      originFx: 'Başlangıç efekti',
      originTime: 'Başlangıç efektinden sonra bekleme',
      travelFx: 'Yolculuk efekti',
      travelTime: 'Yolculuk süresi',
      travelMode: 'Yolculukta tokenler',
      swapDelay: 'Takastan önce bekleme',
      destinationTime: 'Varış efektinden önce bekleme',
      destinationDelay: 'Varış efektinden önce ek bekleme',
      destinationFx: 'Varış efekti',
      tokenInputAccess: 'Ad veya ID ile kimler takas yapabilir',
      tokenInputUsers: 'Seçilen oyuncular',
    },
    messages: {
      settingChanged: '"{key}" ayarı artık {value}.',
      handoutsRebuilt: '"Yardım" ve "Komut Paneli" belgeler yeniden oluşturuldu.',
      welcome:
        'Aynı sayfada iki token seç ve efektli ya da efektsiz yer değiştirmeleri için menüyü aç.',
      swapped: '{first} ve {second} yer değiştirdi.',
      unnamed: '{number}. token',
      saved: 'Kaydedildi. Artık her takas böyle görünecek.',
      settingsReset: 'Ayarlar varsayılanlarına döndü.',
      settingsValid: 'Tüm ayarlar geçerli.',
      macroInstalled: '{macro} makrosu hazır ve tüm oyuncular görebiliyor.',
      usersAllowed: 'Ad veya ID ile takas yapabilen oyuncular: {players}.',
      usersRemoved: 'Listeden çıkarılanlar: {players}.',
      usersEmpty: 'Liste boş, bu yüzden ad veya ID ile yalnızca GM takas yapabilir.',
      deprecated: '{old} eski bir seçenek. Yerine {new} kullan.',
    },
    errors: {
      unexpected: 'Bir şeyler ters gitti: {message}',
      badSetting: 'Bilinmeyen ayar "{key}". Ayarlar: {settings}',
      badValue: '"{value}", {key} için geçerli bir değer değil.',
      noPermission: 'Bunu yalnızca GM yapabilir.',
      selectTwo: 'Tam olarak iki token seç. Şu an seçili: {count}.',
      tokenGone: 'Seçilen tokenlerden en az biri bulunamadı.',
      samePage: 'İki token de aynı sayfada olmalı.',
      sameToken: 'İki farklı token seç.',
      cancelled: 'Takas iptal edildi: Tokenlerden en az biri artık yok.',
      failed: 'Tokenlerin yeri değiştirilemedi.',
      needBoth: 'Hem --token1 hem de --token2 için bir ad veya ID ver.',
      notAllowed: 'Ad veya ID ile token takas edemezsin. GM ile konuş.',
      unknownToken: 'Bu sayfada adı veya ID değeri "{name}" olan bir token yok.',
      manyTokens: 'Birden fazla tokenin adı "{name}". Bunun yerine token ID değerini kullan.',
      needPlayers: 'En az bir oyuncu adı veya ID ver.',
      unknownPlayer: 'Adı veya ID değeri "{name}" olan bir oyuncu yok.',
      manyPlayers: 'Birden fazla oyuncunun adı "{name}". Bunun yerine oyuncu ID değerini kullan.',
      macroExists: '{macro} adında bir makro zaten var.',
      invalid: '"{value}", {option} için kullanılamaz. Şunlardan birini kullan: {choices}',
      range: '{option} için {min} ile {max} arasında bir saniye değeri gerekir.',
      notSaved: 'Bir seçenek geçersiz olduğu için hiçbir şey kaydedilmedi.',
      nothingToSave: 'Kaydedilecek seçenekleri ekle, örneğin --preset portal.',
      badSettings: 'Şu ayarlar geçersiz: {settings}. Düzeltmek için ayarları sıfırla.',
    },
    help: {
      settings: 'Ayarları gösterir ya da değiştirir.',
      reset: 'Ayarları varsayılanlarına döndürür.',
      journal: '"Yardım" ve "Komut Paneli" belgeleri yeniden oluşturur.',
      help: 'Bu listeyi gösterir.',
      swap: 'Seçili iki tokenin yerini değiştirir.',
      instant: 'Efekt ve bekleme olmadan anında değiştirir.',
      preset: 'Bu takas için bir hazır ayar kullanır.',
      tokens: 'İki tokeni seçmeden yer değiştirir. Boşluk içeren adları tırnak içine al.',
      effects: 'Bu takas için bir efekt seçer.',
      mode: 'Yolculuk sırasında tokenleri gösterir veya gizler.',
      times: 'Bu takasın her adımının kaç saniye süreceğini ayarlar.',
      menu: 'Menüyü açar.',
      save: 'Bu seçenekleri her takas için kaydeder. Token seçmen gerekmez.',
      check: 'Kayıtlı ayarları denetler.',
      macro: 'Herkes için bir SwapTokens makrosu oluşturur.',
      access: 'Ad veya ID ile kimlerin token takas edebileceğini seçer.',
      users: 'Ad veya ID ile takas yapabilecek oyuncuları seçer ya da bazılarını listeden çıkarır.',
    },
    deck: {
      footer: 'Tüm talimatlar "{help}" belgesinde.',
      setupTitle: 'Kurulum',
      setupDesc: 'Menü, ayarlar ve GM araçları.',
    },
    handout: {
      versionLabel: 'Sürüm',
      footer: 'Her işlem için düğmeler "{deck}" belgesinde.',
      overview: {
        heading: 'Genel bakış',
        body: 'SwapTokenPositions tek komutla iki tokenin yerini değiştirir. Bu sırada efekt gösterebilir ve oyuncular da kullanabilir.',
      },
      quickStart: {
        heading: 'Hızlı başlangıç',
        steps: [
          'Aynı sayfada iki token seç.',
          'Menüyü !swap-tokens --menu ile aç ve bir düğmeye bas.',
          "Her takasın nasıl görüneceğini seçmek için Ayarlar'ı aç veya bir hazır ayar kaydet.",
        ],
      },
      commands: {
        heading: 'Komutlar',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        intro: 'Bunları Ayarlar kartından ya da --set <setting> <value> ile değiştir.',
        colKey: 'Ayar',
        colDesc: 'Ne yapar',
      },
      troubleshooting: {
        heading: 'Sorun giderme',
        points: [
          'Bir ad çalışmıyor: İki token aynı adı taşıyor ya da token başka bir sayfada. ID değerini kullan.',
          'Takas yavaş: Kayıtlı beklemeler üst üste eklenir. "Anında değiştir" düğmesini kullan veya Ayarlar\'da süreleri kısalt.',
        ],
      },
      languages: {
        heading: 'Diller',
        body: 'Dili Ayarlar kartında, --set language <code> ile ya da Mod ayarlarında seç.',
        colLanguage: 'Dil',
        colNative: 'Yerel adı',
        colCode: 'Kod',
        switch: 'O dile geçmek için bir koda tıkla.',
      },
      credits: {
        heading: 'Emeği geçenler',
        thread: 'Forum başlığı',
        support:
          'Bir sorun mu buldun ya da bir fikrin mi var? Forum başlığına yaz ya da GitHub üzerinde bir issue aç.',
        author: 'Yapan:',
      },
      subtitle: 'İki token efektlerle yer değiştirir',
      stages: {
        heading: 'Takasın adımları',
        points: [
          'Başlangıç: İki tokenin başladığı yerde bir efekt, sonra bekleme.',
          'Yolculuk: Tokenler hareket ederken veya gizliyken aralarında bir ışın.',
          'Takas: Tokenler birbirinin yerini alır.',
          'Varış: İki tokenin vardığı yerde bir efekt.',
        ],
      },
      presets: {
        heading: 'Hazır ayarlar',
        intro: 'Bir hazır ayara eklediğin seçenekler onun kendi değerlerinin yerine geçer.',
        colName: 'Ad',
        rows: {
          portal: 'Bir büyü patlaması, bir ışın, sonra kutsal bir patlama.',
          lightning: 'Hızlı bir ışın ve bir patlama.',
          shadow: 'İki uçta da duman.',
          fire: 'İki uçta da patlama.',
          magic: 'İki uçta da büyü.',
          transport: 'Tokenler parıldar, kaybolur ve yeni yerlerinde belirir.',
          none: 'Tokenler anında yer değiştirir.',
        },
      },
      names: {
        points: [
          'Adlar, oyuncuların bulunduğu sayfada aranır. ID değerleri her sayfada çalışır.',
          "Başlangıçta bunu yalnızca GM yapabilir. GM, Ayarlar'da tüm oyunculara veya seçtiklerine izin verebilir.",
        ],
      },
      upgrading: {
        heading: 'Eski seçenekler',
        intro: 'Sürüm 1 seçenekleri hâlâ çalışır, bir hatırlatma gösterilir.',
        colOld: 'Eski',
        colNew: 'Yeni',
      },
    },
  };

  var localeUk = {
    names: {
      help: 'Довідка',
      deck: 'Панель команд',
    },
    titles: {
      settings: 'SwapTokenPositions: налаштування',
      help: 'SwapTokenPositions: довідка',
      override: 'Лише цей обмін',
    },
    ready: {
      body: 'SwapTokenPositions {version} готовий.',
      hint: 'Щоб бачити коротку картку готовності під час кожного запуску пісочниці API, увімкніть «{setting}» у Налаштуваннях.',
    },
    menu: {
      on: 'Увімк',
      off: 'Вимк',
      handouts: 'Повна довідка в роздаткових матеріалах:',
      swapTitle: 'Поміняти місцями два токени',
      swapHint: 'Виберіть два токени на одній сторінці й натисніть кнопку.',
      look: 'Вигляд обміну',
      access: 'Обмін за іменем або ID',
      general: 'Загальне',
    },
    values: {
      visible: 'Видимі',
      hidden: 'Приховані',
      gmOnly: 'Лише майстер',
      allPlayers: 'Усі гравці',
      chosenPlayers: 'Вибрані гравці',
      nobody: 'Ніхто',
      none: 'Немає',
      seconds: '{count} с',
    },
    buttons: {
      menu: 'Меню',
      settings: 'Налаштування',
      help: 'Довідка',
      resetSettings: 'Скинути налаштування',
      rebuild: 'Перестворити роздаткові матеріали',
      hideReady: 'Не показувати під час запуску',
      swap: 'Поміняти',
      instant: 'Поміняти одразу',
      installMacro: 'Створити макрос',
      checkSettings: 'Перевірити налаштування',
      savePreset: 'Вибрати шаблон',
    },
    presets: {
      portal: 'Портал',
      lightning: 'Блискавка',
      shadow: 'Тінь',
      fire: 'Вогонь',
      magic: 'Магія',
      transport: 'Телепорт',
      none: 'Без ефектів',
    },
    queries: {
      preset: 'Шаблон',
      seconds: 'Секунди (від 0 до 10)',
      players: 'Імена гравців через кому',
    },
    settings: {
      language: 'Мова',
      showReadyMessage: 'Показувати повідомлення про готовність під час завантаження',
      originFx: 'Початковий ефект',
      originTime: 'Пауза після початкового ефекту',
      travelFx: 'Ефект у дорозі',
      travelTime: 'Час у дорозі',
      travelMode: 'Токени в дорозі',
      swapDelay: 'Пауза перед обміном',
      destinationTime: 'Пауза перед кінцевим ефектом',
      destinationDelay: 'Додаткова пауза перед кінцевим ефектом',
      destinationFx: 'Кінцевий ефект',
      tokenInputAccess: 'Хто може міняти за іменем або ID',
      tokenInputUsers: 'Вибрані гравці',
    },
    messages: {
      settingChanged: '{key}: тепер {value}.',
      handoutsRebuilt: 'Роздаткові матеріали «Довідка» та «Панель команд» перестворено.',
      welcome:
        'Виберіть два токени на одній сторінці й відкрийте меню, щоб поміняти їх місцями з ефектами або без них.',
      swapped: '{first} і {second}: місця змінено.',
      unnamed: 'Токен {number}',
      saved: 'Збережено. Тепер кожен обмін виглядає так.',
      settingsReset: 'Налаштування скинуто до типових.',
      settingsValid: 'Усі налаштування правильні.',
      macroInstalled: 'Макрос {macro} готовий, його бачать усі гравці.',
      usersAllowed: 'Можуть міняти за іменем або ID: {players}.',
      usersRemoved: 'Вилучено зі списку: {players}.',
      usersEmpty: 'Список порожній, тому міняти за іменем або ID може лише майстер.',
      deprecated: '{old} — старий параметр. Використовуйте замість нього {new}.',
    },
    errors: {
      unexpected: 'Щось пішло не так: {message}',
      badSetting: 'Невідоме налаштування «{key}». Налаштування: {settings}',
      badValue: '«{value}» не підходить для {key}.',
      noPermission: 'Це може лише майстер.',
      selectTwo: 'Виберіть рівно два токени. Зараз вибрано: {count}.',
      tokenGone: 'Не вдалося знайти принаймні один із вибраних токенів.',
      samePage: 'Обидва токени мають бути на одній сторінці.',
      sameToken: 'Виберіть два різні токени.',
      cancelled: 'Обмін скасовано: принаймні одного з токенів уже немає.',
      failed: 'Не вдалося поміняти токени місцями.',
      needBoth: 'Укажіть ім’я або ID і для --token1, і для --token2.',
      notAllowed: 'Вам не можна міняти токени за іменем або ID. Зверніться до майстра.',
      unknownToken: 'На цій сторінці немає токена з іменем або ID «{name}».',
      manyTokens: 'Кілька токенів мають ім’я «{name}». Укажіть ID токена.',
      needPlayers: 'Укажіть принаймні одне ім’я або ID гравця.',
      unknownPlayer: 'Немає гравця з іменем або ID «{name}».',
      manyPlayers: 'Кілька гравців мають ім’я «{name}». Укажіть ID гравця.',
      macroExists: 'Макрос {macro} уже існує.',
      invalid: '«{value}» не підходить для {option}. Можливі значення: {choices}',
      range: 'Для {option} потрібна кількість секунд від {min} до {max}.',
      notSaved: 'Нічого не збережено: один із параметрів неправильний.',
      nothingToSave: 'Додайте те, що треба зберегти, наприклад --preset portal.',
      badSettings:
        'Ці налаштування неправильні: {settings}. Скиньте налаштування, щоб виправити їх.',
    },
    help: {
      settings: 'Показати або змінити налаштування.',
      reset: 'Повернути типові налаштування.',
      journal: 'Перестворити роздаткові матеріали «Довідка» та «Панель команд».',
      help: 'Показати цей список.',
      swap: 'Міняє місцями два вибрані токени.',
      instant: 'Міняє одразу, без ефектів і пауз.',
      preset: 'Використовує шаблон для цього обміну.',
      tokens: 'Міняє два токени без вибору. Імена з пробілами беріть у лапки.',
      effects: 'Вибирає ефект для цього обміну.',
      mode: 'Показує або приховує токени в дорозі.',
      times: 'Задає, скільки секунд триває кожен крок цього обміну.',
      menu: 'Відкриває меню.',
      save: 'Зберігає ці параметри для всіх обмінів. Вибирати токени не потрібно.',
      check: 'Перевіряє збережені налаштування.',
      macro: 'Створює макрос SwapTokens для всіх.',
      access: 'Задає, хто може міняти токени за іменем або ID.',
      users: 'Задає, які гравці можуть міняти за іменем або ID, або вилучає їх зі списку.',
    },
    deck: {
      footer: 'Повні інструкції — у роздатковому матеріалі «{help}».',
      setupTitle: 'Підготовка',
      setupDesc: 'Меню, налаштування та інструменти майстра.',
    },
    handout: {
      versionLabel: 'Версія',
      footer: 'Кнопки для всіх дій — у роздатковому матеріалі «{deck}».',
      overview: {
        heading: 'Огляд',
        body: 'SwapTokenPositions міняє місцями два токени однією командою. Водночас можна показати ефекти, а користуватися модом можуть і гравці.',
      },
      quickStart: {
        heading: 'Швидкий старт',
        steps: [
          'Виберіть два токени на одній сторінці.',
          'Відкрийте меню командою !swap-tokens --menu і натисніть кнопку.',
          'Щоб задати вигляд усіх обмінів, відкрийте Налаштування або збережіть шаблон.',
        ],
      },
      commands: {
        heading: 'Команди',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        intro: 'Змінюйте їх у картці налаштувань або командою --set <setting> <value>.',
        colKey: 'Налаштування',
        colDesc: 'Що робить',
      },
      troubleshooting: {
        heading: 'Розв’язання проблем',
        points: [
          'Ім’я не працює: його мають два токени або токен на іншій сторінці. Укажіть його ID.',
          'Обмін повільний: збережені паузи додаються. Натисніть «Поміняти одразу» або зменште їх у Налаштуваннях.',
        ],
      },
      languages: {
        heading: 'Мови',
        body: 'Виберіть мову в картці налаштувань, командою --set language <code> або в налаштуваннях мода.',
        colLanguage: 'Мова',
        colNative: 'Назва мовою оригіналу',
        colCode: 'Код',
        switch: 'Натисніть код, щоб перейти на цю мову.',
      },
      credits: {
        heading: 'Автори',
        thread: 'Тема на форумі',
        support:
          'Знайшли проблему або маєте ідею? Напишіть у темі на форумі або створіть запит на GitHub.',
        author: 'Автор:',
      },
      subtitle: 'Два токени міняються місцями, з ефектами',
      stages: {
        heading: 'Кроки обміну',
        points: [
          'Початок: ефект там, де стоять обидва токени, потім пауза.',
          'Дорога: промінь між токенами, поки вони рухаються або приховані.',
          'Обмін: кожен токен займає місце іншого.',
          'Кінець: ефект там, куди прибувають обидва токени.',
        ],
      },
      presets: {
        heading: 'Шаблони',
        intro: 'Параметри, додані до шаблону, замінюють його власні значення.',
        colName: 'Назва',
        rows: {
          portal: 'Спалах магії, промінь, потім священний спалах.',
          lightning: 'Швидкий промінь і спалах.',
          shadow: 'Дим з обох боків.',
          fire: 'Вибухи з обох боків.',
          magic: 'Магія з обох боків.',
          transport: 'Токени мерехтять, зникають і з’являються на нових місцях.',
          none: 'Токени міняються одразу.',
        },
      },
      names: {
        points: [
          'Імена шукаються на сторінці, де перебувають гравці. ID працюють на будь-якій сторінці.',
          'Спочатку це може робити лише майстер. У Налаштуваннях він може дозволити це всім або вибраним гравцям.',
        ],
      },
      upgrading: {
        heading: 'Старі параметри',
        intro: 'Параметри версії 1 досі працюють, із нагадуванням.',
        colOld: 'Раніше',
        colNew: 'Тепер',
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

  /**
   * Returns the CSS that keeps code left to right in a right-to-left locale.
   *
   * @param {string} locale Locale code.
   * @returns {string} CSS declarations, empty for left-to-right locales.
   */
  function getCodeDirectionStyle(locale) {
    return isRtl(locale) ? LTR_CODE_STYLE : '';
  }

  // What can come before a word and follows the sentence, not the code: an
  // opening bracket or quote, or a Hebrew prefix and its hyphen.
  const WORD_START = /^(?:&quot;|\(|\p{Script=Hebrew}+-)*/u;
  // A bracketed word and the punctuation after it, as in "Hex (V):".
  const BRACKETED = /^(\([\w-]+\))([.,:;]*)$/;

  // What comes out in the wrong order in right-to-left text.
  const NEEDS_LTR = [
    /![a-z]/i, // a chat command
    /(?:^| )[+-]{1,2}[a-z]/i, // an option
    /&lt;|\[|\(/, // a placeholder or a name with brackets
    /×/, // a size or a zoom factor
    /\d [a-z\d]|\d\/[a-z]/i, // a number and its unit, or two numbers
  ];

  /**
   * Returns the length of the punctuation mark that ends a word, if one does.
   *
   * @param {string} word Word (escaped HTML text).
   * @returns {number} Characters, 0 when it ends in something else.
   */
  function endMark(word) {
    if (word.endsWith('&quot;')) {
      return '&quot;'.length;
    }
    const isEntity = /&#?\w{1,9};$/.test(word);
    return !isEntity && /[).,:;]$/.test(word) ? 1 : 0;
  }

  /**
   * Splits a word into its opening punctuation, its core and its closing
   * punctuation. A bracketed word after another, as in "Hex (V)", stays whole.
   *
   * @param {string} word Word (escaped HTML text).
   * @param {boolean} follows True when it comes straight after a left-to-right word.
   * @returns {string[]} Start, core and end.
   */
  function wordParts(word, follows) {
    const bracketed = follows && BRACKETED.exec(word);
    if (bracketed) {
      return ['', bracketed[1], bracketed[2]];
    }
    const start = WORD_START.exec(word)[0];
    const rest = word.slice(start.length);
    let length = rest.length;
    let mark = endMark(rest);
    while (mark > 0) {
      length -= mark;
      mark = endMark(rest.slice(0, length));
    }
    return [start, rest.slice(0, length), rest.slice(length)];
  }

  /**
   * Wraps the commands, options, placeholders and sizes in a piece of text, each
   * with the plain words next to it, so a command and its options stay together.
   *
   * @param {string} text Text between two tags (escaped HTML).
   * @returns {string} HTML.
   */
  function wrapLtr(text) {
    let out = '';
    // Left-to-right words not written out yet, and the space after them
    let run = '';
    let space = '';
    const flush = () => {
      const wrap = NEEDS_LTR.some((pattern) => pattern.test(run));
      out += (wrap ? `<span style="${LTR_CODE_STYLE}">${run}</span>` : run) + space;
      run = '';
      space = '';
    };
    const pieces = text.split(/(\s+)/);
    for (const [i, piece] of pieces.entries()) {
      if (piece.trim() === '') {
        space += piece;
        continue;
      }
      const [start, core, end] = wordParts(piece, run !== '');
      if (/\p{Script=Hebrew}/u.test(core) || !/[\p{L}\p{N}×]/u.test(core)) {
        flush();
        out += piece;
        continue;
      }
      if (start !== '') {
        flush();
        out += start;
      }
      if (run === '') {
        out += space;
        space = '';
      }
      run += space + core;
      space = '';
      // A list of names after an option, as in "--pages Town, Docks", stays whole
      if (end === ',' && run.includes('--') && /^[a-z]/i.test(pieces[i + 2] ?? '')) {
        run += end;
      } else if (end !== '') {
        flush();
        out += end;
      }
    }
    flush();
    return out;
  }

  /**
   * Keeps the commands and sizes shown in a message or handout left to right, so
   * a right-to-left language does not turn them round. Other languages get the
   * HTML back unchanged.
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
    const [first, ...rest] = html.split('<');
    let inCode = false;
    const parts = rest.map((part) => {
      const end = part.indexOf('>');
      const tag = part.slice(0, end);
      const text = part.slice(end + 1);
      if (tag === 'code' || tag === '/code') {
        inCode = tag === 'code';
      }
      const opened = inCode && tag === 'code' ? `code style="${LTR_CODE_STYLE}"` : tag;
      const isLtr = inCode || tag.includes(LTR_CODE_STYLE);
      return `<${opened}>${isLtr ? text : wrapLtr(text)}`;
    });
    return wrapLtr(first) + parts.join('');
  }

  /**
   * Returns the translated string for a dot-separated key, interpolating {placeholder} vars.
   * Falls back to en-US when the key is missing in the requested locale. When
   * vars.count is 1, a sibling key ending in _one is used if it exists.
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
    // A count of 1 uses the key's "_one" form when there is one (in that
    // language, before falling back to its plain form).
    const single = [...parts.slice(0, -1), `${parts.at(-1)}_one`];
    const pick = (translations) =>
      (vars.count === 1 || vars.count === '1' ? getNestedValue(translations, single) : undefined) ??
      getNestedValue(translations, parts);
    let value = pick(TRANSLATIONS[lang]);

    if (value === undefined && lang !== DEFAULT_LOCALE) {
      value = pick(TRANSLATIONS[DEFAULT_LOCALE]);
    }

    if (typeof value !== 'string') {
      return key;
    }

    return value.replaceAll(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  // Persistent state: state.SwapTokenPositions. The settings sit at its top
  // level, as they have since 1.0.0, next to the Mod's own notes (notices).

  /**
   * Returns fresh default settings.
   *
   * @returns {object} Settings.
   */
  function defaults() {
    return { ...DEFAULT_SETTINGS, tokenInputUsers: [] };
  }

  /**
   * Loads the persistent state, filling in anything missing. Saved values are
   * kept as they are, so findBadSettings can report a damaged one.
   *
   * @returns {void}
   */
  function initialiseState() {
    const saved = isRecord(state[STATE_KEY]) ? state[STATE_KEY] : {};
    const notices = isRecord(saved.notices) ? saved.notices : {};
    state[STATE_KEY] = {
      ...defaults(),
      ...saved,
      version: SCRIPT_VERSION,
      // installed: the welcome card has been shown (see ready.js).
      notices: { installed: false, useroptions: {}, ...notices },
    };
  }

  /**
   * Returns the persistent state, creating it when missing.
   *
   * @returns {object} State branch, which holds the settings too.
   */
  function getState() {
    if (!isRecord(state[STATE_KEY]) || !isRecord(state[STATE_KEY].notices)) {
      initialiseState();
    }
    return state[STATE_KEY];
  }

  /**
   * Returns the GM's language.
   *
   * @returns {string} Locale code.
   */
  function getLang() {
    return getLocale(getState().language);
  }

  /**
   * Turns typed or One-Click input into a setting's value.
   *
   * @param {string} key Setting name.
   * @param {*} raw Input.
   * @returns {*} Value, or null when the setting does not accept it.
   */
  function readValue(key, raw) {
    if (key === 'language') {
      return normalizeLocale(toText(raw)) || null;
    }
    if (key === 'showReadyMessage') {
      return parseBoolean(raw);
    }
    if (TIME_KEYS.includes(key)) {
      return parseSeconds(raw, TIME_MIN, TIME_MAX);
    }
    const value = toText(raw).toLowerCase();
    return SETTING_CHOICES[key]?.includes(value) ? value : null;
  }

  /**
   * Changes a setting after checking its value.
   *
   * @param {string} key Setting name.
   * @param {*} raw New value.
   * @returns {boolean} True when the value was accepted.
   */
  function setSetting(key, raw) {
    const value = readValue(key, raw);
    if (value === null) {
      return false;
    }
    getState()[key] = value;
    return true;
  }

  /**
   * Puts every setting back to its default.
   *
   * @returns {void}
   */
  function resetSettings() {
    Object.assign(getState(), defaults());
  }

  /**
   * Lists the saved settings whose value is not valid.
   *
   * @returns {string[]} Setting names.
   */
  function findBadSettings() {
    const saved = getState();
    return Object.keys(DEFAULT_SETTINGS).filter((key) => {
      if (key === 'tokenInputUsers') {
        const users = saved[key];
        return !Array.isArray(users) || users.some((id) => typeof id !== 'string' || id === '');
      }
      return (
        typeof saved[key] !== typeof DEFAULT_SETTINGS[key] || readValue(key, saved[key]) === null
      );
    });
  }

  /**
   * Applies the One-Click useroptions when the GM has changed them. Roll20 sends
   * every option at every start, so the last value seen is remembered; otherwise
   * a change made in chat would be lost at each restart.
   *
   * An option seen for the first time only replaces a setting that is still at
   * its default: versions before 2.2.0 never read these options, so a saved
   * setting must win over them.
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
    const saved = getState();
    const seen = saved.notices.useroptions;
    for (const [name, key] of Object.entries(USEROPTIONS)) {
      if (!(name in options) || options[name] === seen[name]) {
        continue;
      }
      if (name in seen || saved[key] === DEFAULT_SETTINGS[key]) {
        // Roll20 sends an unticked checkbox as an empty string
        const isUnticked = key === 'showReadyMessage' && toText(options[name]) === '';
        setSetting(key, isUnticked ? false : options[name]);
      }
      seen[name] = options[name];
    }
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

  // A one-line message (a confirmation after a change): a small box with its
  // own background and text colour, so it reads the same in Roll20's light and
  // dark themes.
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

  // How a button sits in a line of text (grids and rows re-lay it out; see buttons.js).
  const BUTTON_INLINE_LAYOUT = 'display:inline-block;margin:1px 2px';

  const BUTTON_STYLE = [
    `background:${COLOR_BUTTON_BG}`,
    `color:${COLOR_BUTTON_TEXT}`,
    // Same width of border as the secondary button, so both are the same height.
    `border:1px solid ${COLOR_BUTTON_BG}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    BUTTON_INLINE_LAYOUT,
  ].join(';');

  const BUTTON_SECONDARY_STYLE = [
    `background:${COLOR_BUTTON_ALT_BG}`,
    `color:${COLOR_TEXT}`,
    `border:1px solid ${COLOR_BUTTON_ALT_BORDER}`,
    'padding:2px 7px',
    'border-radius:3px',
    'text-decoration:none',
    'font-size:0.9em',
    BUTTON_INLINE_LAYOUT,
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

  const DIVIDER_STYLE = `border:none;border-top:1px solid ${COLOR_BORDER};margin:6px 0 4px 0`;

  /**
   * Adds the text direction of the language in use to a box's style. It goes
   * last, because it has to win over a card's own text-align.
   *
   * @param {string} style CSS declarations.
   * @returns {string} The same CSS, with the direction for a right-to-left language.
   */
  function directed(style) {
    const direction = getDirectionStyle(getLang());
    return direction ? `${style};${direction}` : style;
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
   * Whispers a one-line message (see buildLine) to a player, or to every GM.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} html Trusted HTML.
   * @returns {void}
   */
  function whisperLine(playerId, html) {
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildLine(html)}`, null, {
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
    const html = keepCodeLtr(
      `<div style="${directed(style)}">${escapeForChat(message)}</div>`,
      getLang()
    );
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${html}`, null, { noarchive: true });
  }

  /**
   * Sends an error whispered to a player (or every GM).
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} message What went wrong.
   * @returns {void}
   */
  function whisperError(playerId, message) {
    const style = [
      `background:${COLOR_ERROR_BG}`,
      `color:${COLOR_ERROR_TEXT}`,
      `border:1px solid ${COLOR_ERROR_BORDER}`,
      'padding:4px 8px',
      'border-radius:4px',
      'font-size:0.95em',
    ].join(';');
    const html = keepCodeLtr(
      `<div style="${directed(style)}"><strong>${escapeForChat(message)}</strong></div>`,
      getLang()
    );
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
    const html = [
      `<div style="${directed(CHAT_CARD_STYLE)}">`,
      `<div style="${CHAT_HEADER_STYLE}">${icon}${escapeHtml(title)}</div>`,
      `<div style="${CHAT_CONTENT_STYLE}">${unifyButtonHeights(body)}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, getLang());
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
    return keepCodeLtr(`<div style="${directed(style)}">${html}</div>`, getLang());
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
   * Lays buttons out in equal columns, all the same width and height; a button
   * left over on the last row takes the whole row.
   *
   * @param {string[]} buttons Button HTML from buildButton or buildSecondaryButton; empty items are skipped.
   * @param {number} [columns=2] Buttons per row.
   * @returns {string} HTML table, or an empty string when there are no buttons.
   */
  function buildButtonGrid(buttons, columns = 2) {
    return alignedGrid(buttons, { columns });
  }

  /**
   * Builds label/button rows (settings, page picker): every button has one
   * width, one right edge and one height; long values wrap inside the button.
   *
   * @param {Array<[string, string]>} rows Label text (escaped here) and button HTML.
   * @returns {string} HTML table.
   */
  function buildButtonRows(rows) {
    // The label's gap goes between it and the button
    const gap = isRtl(getLang()) ? ';padding:0 0 0 6px' : '';
    return alignedRows(rows, {
      buttonPx: 110,
      labelStyle: `color:${COLOR_MUTED};font-size:0.9em${gap}`,
    });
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
   * @param {boolean} [keepTogether=false] Keeps the value on one line and lets the label take what is left, for a button whose words should not wrap.
   * @returns {string} HTML string.
   */
  function buildRow(label, valueHtml, keepTogether = false) {
    const labelWidth = keepTogether ? '' : 'width:50%;';
    const valueWidth = keepTogether ? 'white-space:nowrap;' : 'width:50%;';
    // The value sits at the far edge from its label
    const valueAlign = isRtl(getLang()) ? 'left' : 'right';
    return [
      '<table style="width:100%;border-collapse:collapse;margin:2px 0"><tr>',
      `<td style="color:${COLOR_MUTED};${labelWidth}font-size:0.9em;vertical-align:middle">${escapeHtml(label)}</td>`,
      `<td style="text-align:${valueAlign};${valueWidth}vertical-align:middle">${valueHtml}</td>`,
      '</tr></table>',
    ].join('');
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
    // The gap goes between the flag and the words after it
    const gap = isRtl(getLang()) ? 'margin-left' : 'margin-right';
    return `<img src="${escapeHtml(url)}" alt="${label}" title="${label}" style="width:1.1em;height:1.1em;vertical-align:-0.15em;${gap}:4px;" />`;
  }

  // Reads the options of a !swap-tokens command.

  /**
   * Parses a comma-separated list flag, supporting quoted and bare entries.
   *
   * Each member may be single-quoted, double-quoted, or bare (no commas within).
   * Empty members and whitespace-only entries are filtered silently.
   *
   * @param {string} content Full command content.
   * @param {RegExp} flagRegex Regex for the flag name.
   * @returns {string[]} Values, empty when the flag has none.
   */
  function parseCommaListFlag(content, flagRegex) {
    const match = flagRegex.exec(content);
    if (!match) {
      return [];
    }
    const [list] = content.slice(match.index + match[0].length).split(/\s--/, 1);
    return list
      .split(',')
      .map((part) =>
        part
          .trim()
          .replace(/^(['"])(.*)\1$/, '$2')
          .trim()
      )
      .filter(Boolean);
  }

  /**
   * Parses a string flag whose value may be quoted (allowing spaces) or unquoted.
   *
   * @param {string} content Full command content.
   * @param {RegExp} flagRegex Regex for the flag name.
   * @returns {string} Value, or an empty string when there is none.
   */
  function parseFreeStringFlag(content, flagRegex) {
    const match = new RegExp(
      String.raw`${flagRegex.source}\s+(?:"([^"]+)"|'([^']+)'|(\S+))`,
      'i'
    ).exec(content);
    return match ? (match[1] ?? match[2] ?? match[3]).trim() : '';
  }

  /**
   * Returns the word after a flag, without quotes or closing punctuation.
   *
   * @param {string} content Full command content.
   * @param {RegExp} flagRegex Regex for the flag name.
   * @returns {string|null} Value as typed, or null when the flag is not there or has no value.
   */
  function parseWordFlag(content, flagRegex) {
    const match = new RegExp(String.raw`${flagRegex.source}\s+(\S+)`, 'i').exec(content);
    if (!match || match[1].startsWith('--')) {
      return null;
    }
    return match[1].replaceAll(/^['"]|['".,;]{1,9}$/g, '');
  }

  // Works out how one swap looks: the saved settings, then a preset, then the
  // old options, then the options typed with the command.

  const LEGACY_MODES = { beams: 'lightning', transport: 'transport' };

  // Options from version 1 and what replaced them.
  const LEGACY_FLAGS = [
    [FLAG_LEGACY_BEAM_FX, '--beam-fx', 'travelFx', '--travel-fx'],
    [FLAG_LEGACY_BURST_FX, '--burst-fx', 'destinationFx', '--destination-fx'],
    [FLAG_LEGACY_DURATION, '--duration', 'swapDelay', '--swap-delay'],
  ];

  const FLAGS = [
    [FLAG_ORIGIN_FX, '--origin-fx', 'originFx'],
    [FLAG_TRAVEL_FX, '--travel-fx', 'travelFx'],
    [FLAG_TRAVEL_MODE, '--travel-mode', 'travelMode'],
    [FLAG_DESTINATION_FX, '--destination-fx', 'destinationFx'],
    [FLAG_ORIGIN_TIME, '--origin-time', 'originTime'],
    [FLAG_TRAVEL_TIME, '--travel-time', 'travelTime'],
    [FLAG_DESTINATION_TIME, '--destination-time', 'destinationTime'],
    [FLAG_SWAP_DELAY, '--swap-delay', 'swapDelay'],
    [FLAG_DESTINATION_DELAY, '--destination-delay', 'destinationDelay'],
  ];

  /**
   * Reads one option into the swap's look, or whispers what is wrong with it.
   *
   * @param {object} ctx Command context (see buildSwapConfig).
   * @param {RegExp} flag Option to look for.
   * @param {string} name Option as typed, for messages.
   * @param {string} key Setting it changes.
   * @returns {void}
   */
  function applyFlag(ctx, flag, name, key) {
    const typed = parseWordFlag(ctx.content, flag);
    if (typed === null) {
      return;
    }
    if (TIME_KEYS.includes(key)) {
      const seconds = parseSeconds(typed, TIME_MIN, TIME_MAX);
      if (seconds === null) {
        ctx.refuse(t('errors.range', ctx.lang, { option: name, min: TIME_MIN, max: TIME_MAX }));
        return;
      }
      ctx.accept({ [key]: seconds });
      return;
    }
    ctx.choose(name, typed, SETTING_CHOICES[key], (value) => ({ [key]: value }));
  }

  /**
   * Works out the look of a swap.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {{config: object, valid: number, invalid: number}} The look, and how many
   *   options were accepted and refused.
   */
  function buildSwapConfig(msg) {
    const lang = getLang();
    const saved = getState();
    const result = {
      config: Object.fromEntries(SWAP_KEYS.map((key) => [key, saved[key]])),
      valid: 0,
      invalid: 0,
    };
    const ctx = {
      content: msg.content,
      lang,
      accept(values) {
        Object.assign(result.config, values);
        result.valid++;
      },
      refuse(text) {
        result.invalid++;
        whisperError(msg.playerid, text);
      },
      choose(option, typed, choices, toValues) {
        const value = typed.toLowerCase();
        if (choices.includes(value)) {
          ctx.accept(toValues(value));
          return;
        }
        ctx.refuse(
          t('errors.invalid', lang, { value: typed, option, choices: choices.join(', ') })
        );
      },
    };
    const deprecated = (old, replacement) =>
      whisperWarning(msg.playerid, t('messages.deprecated', lang, { old, new: replacement }));

    const preset = parseWordFlag(msg.content, FLAG_PRESET);
    if (preset !== null) {
      ctx.choose('--preset', preset, ALLOWED_PRESETS, (name) => FX_PRESETS[name]);
    }

    const mode = parseWordFlag(msg.content, FLAG_LEGACY_MODE);
    if (mode !== null) {
      ctx.choose('--mode', mode, Object.keys(LEGACY_MODES), (name) => {
        deprecated('--mode', `--preset ${LEGACY_MODES[name]}`);
        return FX_PRESETS[LEGACY_MODES[name]];
      });
    }
    for (const [flag, old, key, replacement] of LEGACY_FLAGS) {
      if (parseWordFlag(msg.content, flag) !== null) {
        deprecated(old, replacement);
        applyFlag(ctx, flag, old, key);
      }
    }
    for (const [flag, name, key] of FLAGS) {
      applyFlag(ctx, flag, name, key);
    }
    return result;
  }

  // The names of SwapTokenPositions' handouts. They follow the GM's language, so a handout
  // may still carry its name in the language used before.

  /**
   * Returns a handout's name in a language.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @param {string} [lang] Locale, the GM's by default.
   * @returns {string} Name such as "SwapTokenPositions - Help".
   */
  function handoutName(kind, lang = getLang()) {
    const key = `names.${kind}`;
    return HANDOUT_PREFIX + t(key, lang);
  }

  /**
   * Lists the handouts of a kind, under their name in any language: the one
   * named in the GM's language first.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @returns {object[]} Roll20 handouts.
   */
  function findHandouts(kind) {
    const names = new Set([
      handoutName(kind),
      ...SUPPORTED_LOCALES.map((lang) => handoutName(kind, lang)),
    ]);
    return [...names].flatMap((name) => findObjs({ _type: 'handout', name }));
  }

  /**
   * Returns a handout whatever language its name is in.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @returns {object|null} Roll20 handout.
   */
  function findHandout(kind) {
    return findHandouts(kind)[0] || null;
  }

  /**
   * Returns a link that opens a handout, or a command when the handout is missing.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @param {string} fallback Command to run when there is no such handout.
   * @returns {string} Link target.
   */
  function handoutTarget(kind, fallback) {
    const handout = findHandout(kind);
    return handout ? `http://journal.roll20.net/handout/${handout.id}` : fallback;
  }

  // Chat cards: the menu, the settings and the command list. Buttons run the
  // same commands a player can type; Roll20 queries (?{…}) ask for the values.

  // Values shown in words; effects keep the names Roll20 gives them.
  const VALUE_KEYS = {
    normal: 'values.visible',
    invisible: 'values.hidden',
    'gm-only': 'values.gmOnly',
    'all-players': 'values.allPlayers',
    'selected-users': 'values.chosenPlayers',
    none: 'values.none',
  };

  /**
   * Makes text safe inside a Roll20 query, where | , { and } have meaning.
   *
   * @param {string} text Label.
   * @returns {string} Safe label.
   */
  function queryText(text) {
    return String(text)
      .replaceAll(/[|,{}]/g, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim();
  }

  /**
   * Builds a Roll20 drop-down query.
   *
   * @param {string} prompt Question.
   * @param {Array<[string, string]>} options Label and value pairs.
   * @param {string} [current] Value to offer first.
   * @returns {string} Query text.
   */
  function choiceQuery(prompt, options, current) {
    const sorted = [
      ...options.filter(([, value]) => value === current),
      ...options.filter(([, value]) => value !== current),
    ];
    const list = sorted.map(([label, value]) => `${queryText(label)},${value}`).join('|');
    return `?{${queryText(prompt)}|${list}}`;
  }

  /**
   * Lists the presets for a query.
   *
   * @param {string} lang Locale.
   * @returns {Array<[string, string]>} Label and value pairs.
   */
  function presetOptions(lang) {
    return ALLOWED_PRESETS.map((name) => [t(`presets.${name}`, lang), name]);
  }

  /**
   * Returns a player's name, or the ID when the player is not in the game.
   *
   * @param {string} id Player ID.
   * @returns {string} Name.
   */
  function playerName(id) {
    return toText(getObj('player', id)?.get('_displayname')) || id;
  }

  /**
   * Says what a setting's value is, as cards show it.
   *
   * @param {string} key Setting name.
   * @param {*} value Value.
   * @param {string} lang Locale.
   * @returns {string} Text such as "On", "Deutsch", "0.5 s" or "nova-magic".
   */
  function valueText(key, value, lang) {
    if (key === 'language') {
      const locale = LOCALE_DEFINITIONS.find((d) => d.code === value);
      return locale?.nativeName || locale?.name || String(value);
    }
    if (key === 'showReadyMessage') {
      return t(value ? 'menu.on' : 'menu.off', lang);
    }
    if (key === 'tokenInputUsers') {
      const names = Array.isArray(value) ? value.map(playerName) : [];
      return names.join(', ') || t('values.nobody', lang);
    }
    if (TIME_KEYS.includes(key)) {
      return t('values.seconds', lang, { count: value });
    }
    return VALUE_KEYS[value] ? t(VALUE_KEYS[value], lang) : String(value);
  }

  /**
   * Builds the buttons that swap the selected tokens: as saved, at once, and
   * with each preset.
   *
   * @param {string} lang Locale.
   * @returns {string[]} Buttons.
   */
  function swapButtons(lang) {
    return [
      buildButton(t('buttons.swap', lang), COMMAND),
      buildButton(t('buttons.instant', lang), `${COMMAND} --instant`),
      ...presetOptions(lang)
        .filter(([, name]) => name !== 'none')
        .map(([label, name]) => buildSecondaryButton(label, `${COMMAND} --preset ${name}`)),
    ];
  }

  /**
   * Shows the menu.
   *
   * @param {string} playerId Who to show it to.
   * @param {boolean} isGM True to add the GM's buttons.
   * @returns {void}
   */
  function showMenu(playerId, isGM) {
    const lang = getLang();
    const help = buildSecondaryButton(t('buttons.help', lang), `${COMMAND} --help`);
    const gmButtons = [
      buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} --settings`),
      buildSecondaryButton(t('buttons.installMacro', lang), `${COMMAND} --install-macro`),
    ];
    whisper(playerId, `${SCRIPT_NAME} v${SCRIPT_VERSION}`, [
      buildSectionLabel(t('menu.swapTitle', lang)),
      buildNote(t('menu.swapHint', lang)),
      buildButtonGrid(swapButtons(lang)),
      buildDivider(),
      buildButtonGrid(isGM ? [...gmButtons, help] : [help]),
    ]);
  }

  /**
   * Shows the look of one swap when it differs from the saved settings.
   *
   * @param {string} playerId Who to show it to.
   * @param {object} config Look of the swap.
   * @returns {void}
   */
  function showOverrides(playerId, config) {
    const lang = getLang();
    whisper(
      playerId,
      t('titles.override', lang),
      SWAP_KEYS.map((key) =>
        buildRow(t(`settings.${key}`, lang), escapeHtml(valueText(key, config[key], lang)))
      )
    );
  }

  /**
   * Builds the button that changes a setting, labelled with its value.
   *
   * @param {string} key Setting name.
   * @param {string} lang Locale.
   * @returns {string} Button.
   */
  function settingButton(key, lang) {
    const value = getState()[key];
    const label = t(`settings.${key}`, lang);
    const text = valueText(key, value, lang);
    const set = (answer) => `${COMMAND} --set ${key} ${answer} --settings`;
    if (key === 'language') {
      const options = LOCALE_DEFINITIONS.map((d) => [d.nativeName || d.name, d.code]);
      const flag = buildLocaleFlag(LOCALE_DEFINITIONS.find((d) => d.code === lang));
      return buildSecondaryButton(text, set(choiceQuery(label, options, lang)), flag);
    }
    if (key === 'showReadyMessage') {
      return buildSecondaryButton(text, set(value ? 'off' : 'on'));
    }
    if (key === 'tokenInputUsers') {
      return buildSecondaryButton(
        text,
        `${COMMAND} --token-input-users ?{${queryText(t('queries.players', lang))}} --settings`
      );
    }
    if (TIME_KEYS.includes(key)) {
      return buildSecondaryButton(
        text,
        set(`?{${queryText(t('queries.seconds', lang))}|${value}}`)
      );
    }
    const options = SETTING_CHOICES[key].map((choice) => [valueText(key, choice, lang), choice]);
    return buildSecondaryButton(text, set(choiceQuery(label, options, value)));
  }

  /**
   * Shows the settings.
   *
   * @param {string} playerId Who to show it to.
   * @returns {void}
   */
  function showSettings(playerId) {
    const lang = getLang();
    const rows = (keys) =>
      buildButtonRows(keys.map((key) => [t(`settings.${key}`, lang), settingButton(key, lang)]));
    const access = ['tokenInputAccess'];
    if (getState().tokenInputAccess === 'selected-users') {
      access.push('tokenInputUsers');
    }
    const presetQuery = choiceQuery(t('queries.preset', lang), presetOptions(lang));
    whisper(playerId, t('titles.settings', lang), [
      buildSectionLabel(t('menu.look', lang)),
      rows(SWAP_KEYS),
      buildButtonGrid([
        buildButton(
          t('buttons.savePreset', lang),
          `${COMMAND} --set preset ${presetQuery} --settings`
        ),
      ]),
      buildSectionLabel(t('menu.access', lang)),
      rows(access),
      buildSectionLabel(t('menu.general', lang)),
      rows(['language', 'showReadyMessage']),
      buildDivider(),
      buildButtonGrid([
        buildSecondaryButton(t('buttons.checkSettings', lang), `${COMMAND} --check-settings`),
        buildSecondaryButton(t('buttons.resetSettings', lang), `${COMMAND} --reset-settings`),
        buildSecondaryButton(t('buttons.rebuild', lang), `${COMMAND} --rebuild-handouts`),
        buildSecondaryButton(t('buttons.menu', lang), `${COMMAND} --menu`),
      ]),
    ]);
  }

  /**
   * Shows the command list, with links to the handouts for the GM.
   *
   * @param {string} playerId Who to show it to.
   * @param {boolean} isGM True to add the GM's commands.
   * @returns {void}
   */
  function showHelp(playerId, isGM) {
    const lang = getLang();
    const rebuild = `${COMMAND} --rebuild-handouts`;
    const link = (kind) =>
      `<a href="${handoutTarget(kind, rebuild)}" style="color:inherit">${escapeHtml(handoutName(kind, lang))}</a>`;
    const rows = [...COMMAND_LIST, ...(isGM ? GM_COMMAND_LIST : [])].map(([options, key]) => {
      const command = escapeForChat(`${COMMAND} ${options}`.trim());
      const description = escapeHtml(t(`help.${key}`, lang));
      return `<div style="margin-bottom:4px"><code>${command}</code> – ${description}</div>`;
    });
    const handouts = [
      buildDivider(),
      `<div style="font-size:0.85em">${escapeHtml(t('menu.handouts', lang))} ${link('help')} • ${link('deck')}</div>`,
    ];
    whisper(playerId, t('titles.help', lang), [
      `<div style="font-size:0.9em">${rows.join('')}</div>`,
      ...(isGM ? handouts : []),
    ]);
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
    code: `font-family:monospace;overflow-wrap:anywhere;color:${COLOR_ACCENT};`,
    link: `color:${COLOR_ACCENT};`,
    footer: `color:${COLOR_MUTED};font-size:0.85em;text-align:center;margin-top:16px;border-top:1px solid ${COLOR_BORDER};padding-top:8px;`,
    btn: `background:${COLOR_BUTTON_BG};color:${COLOR_BUTTON_TEXT};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;font-weight:bold;`,
    btnDark: `background:${COLOR_BUTTON_ALT_BG};color:${COLOR_TEXT};border:1px solid ${COLOR_BUTTON_ALT_BORDER};padding:3px 9px;border-radius:3px;text-decoration:none;font-size:0.9em;display:inline-block;margin:2px 3px;`,
    section: `background:${COLOR_HEADER_BG};color:${COLOR_ACCENT};padding:4px 8px;font-variant:small-caps;font-weight:bold;letter-spacing:0.05em;border-left:3px solid ${COLOR_ACCENT};margin:12px 0 4px 0;`,
    desc: `color:${COLOR_MUTED};font-size:0.85em;margin:0 0 4px 8px;`,
  };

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
   * Builds the first cell of a Languages-table row: a button with the flag and
   * code that switches to that language. The language in use is highlighted.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Code of the language in use.
   * @returns {string} HTML anchor.
   */
  function buildLocaleButton(locale, current) {
    const style = locale.code === current ? STYLE.btn : STYLE.btnDark;
    const command = `${COMMAND} --set language ${locale.code}`;
    // One fixed width for every code, so the buttons form a straight column.
    const size = 'display:block;width:7em;box-sizing:border-box;margin:0;text-align:center;';
    return `<a href="${escapeHtml(command)}" style="${style}${size}white-space:nowrap;">${buildLocaleFlag(locale)}${escapeHtml(locale.code)}</a>`;
  }

  /**
   * Builds a table.
   *
   * @param {string[]} headings Column headings (escaped here).
   * @param {string[][]} rows Row cells (trusted HTML).
   * @param {string} direction Direction CSS of the language, empty for left to right.
   * @returns {string} HTML string.
   */
  function directedTable(headings, rows, direction) {
    const head = headings
      .map((h) => `<th style="${STYLE.th}${direction}">${escapeHtml(h)}</th>`)
      .join('');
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
    const text = (key, vars) => t(`handout.${key}`, lang, vars);
    const direction = getDirectionStyle(lang);
    const table = (headings, rows) => directedTable(headings.map(text), rows, direction);
    const code = (words) =>
      `<span style="${STYLE.code}${getCodeDirectionStyle(lang)}">${escapeHtml(words)}</span>`;
    const p = (key) => `<p style="${STYLE.p}">${escapeHtml(text(key))}</p>`;
    const points = (key, ordered) => list(tRaw(`handout.${key}`, lang), ordered);
    const section = (heading, body) => `<h2 style="${STYLE.h2}">${escapeHtml(heading)}</h2>${body}`;

    const commands = [...COMMAND_LIST, ...GM_COMMAND_LIST].map(([options, key]) => [
      code(`${COMMAND} ${options}`.trim()),
      escapeHtml(t(`help.${key}`, lang)),
    ]);
    const presets = ALLOWED_PRESETS.map((name) => [
      code(name),
      escapeHtml(t(`presets.${name}`, lang)),
      escapeHtml(t(`handout.presets.rows.${name}`, lang)),
    ]);
    const settings = Object.keys(DEFAULT_SETTINGS)
      .filter((key) => key !== 'tokenInputUsers')
      .map((key) => [code(key), escapeHtml(t(`settings.${key}`, lang))]);
    const old = [
      ['--mode beams', '--preset lightning'],
      ['--mode transport', '--preset transport'],
      ['--beam-fx', '--travel-fx'],
      ['--burst-fx', '--destination-fx'],
      ['--duration', '--swap-delay'],
    ].map((row) => row.map(code));
    const locales = LOCALE_DEFINITIONS.map((entry) => [
      buildLocaleButton(entry, lang),
      escapeHtml(entry.name),
      escapeHtml(entry.nativeName || entry.name),
    ]);
    const examples = [
      '--preset portal --travel-time 3',
      '--token1 "Goblin A" --token2 "Goblin B"',
      '--token1 @{selected|token_id} --token2 @{target|token_id} --preset portal',
    ]
      .map((options) => code(`${COMMAND} ${options}`))
      .map((example) => `<li style="${STYLE.li}">${example}</li>`)
      .join('');
    const credits = [
      `${escapeHtml(text('credits.author'))} ${link(AUTHOR_LINKS.profile, AUTHOR_LINKS.name)}`,
      link(AUTHOR_LINKS.thread, text('credits.thread')),
      link(AUTHOR_LINKS.github, 'GitHub'),
      link(HOWTO_VIDEO_URL, 'YouTube'),
    ].join(' • ');
    const subtitle = `${text('versionLabel')} ${SCRIPT_VERSION} • ${text('subtitle')}`;

    const html = [
      `<div style="${STYLE.outer}${direction}">`,
      handoutHeader(SCRIPT_NAME, subtitle),
      section(text('overview.heading'), p('overview.body')),
      section(text('quickStart.heading'), points('quickStart.steps', true)),
      section(text('stages.heading'), points('stages.points')),
      section(
        text('presets.heading'),
        p('presets.intro') +
          table(['presets.colName', 'presets.heading', 'commands.colDesc'], presets)
      ),
      section(t('menu.access', lang), points('names.points')),
      section(
        text('commands.heading'),
        table(['commands.colCommand', 'commands.colDesc'], commands) + `<ul>${examples}</ul>`
      ),
      section(
        text('settings.heading'),
        p('settings.intro') + table(['settings.colKey', 'settings.colDesc'], settings)
      ),
      section(
        text('upgrading.heading'),
        p('upgrading.intro') + table(['upgrading.colOld', 'upgrading.colNew'], old)
      ),
      section(text('troubleshooting.heading'), points('troubleshooting.points')),
      section(
        text('languages.heading'),
        p('languages.body') +
          p('languages.switch') +
          table(['languages.colCode', 'languages.colLanguage', 'languages.colNative'], locales)
      ),
      section(
        text('credits.heading'),
        `<p style="${STYLE.p}">${credits}</p>${p('credits.support')}`
      ),
      `<div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${escapeHtml(text('footer', { deck: handoutName('deck', lang) }))}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, lang);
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
    const btn = (key, options, dark = true) => {
      const href = escapeHtml(`${COMMAND} ${options}`.trim());
      return `<a href="${href}" style="${dark ? STYLE.btnDark : STYLE.btn}">${escapeHtml(tr(key))}</a>`;
    };
    const group = (title, desc, buttons) =>
      `<div style="${STYLE.section}">${escapeHtml(tr(title))}</div><div style="${STYLE.desc}">${escapeHtml(tr(desc))}</div>${alignedGrid(buttons, { columns: 3, widthPx: 520 })}`;
    const presetQuery = choiceQuery(tr('queries.preset'), presetOptions(lang));
    const swaps = [
      btn('buttons.swap', '', false),
      btn('buttons.instant', '--instant', false),
      ...ALLOWED_PRESETS.filter((name) => name !== 'none').map((name) =>
        btn(`presets.${name}`, `--preset ${name}`)
      ),
    ];
    const setup = [
      btn('buttons.menu', '--menu', false),
      btn('buttons.settings', '--settings'),
      btn('buttons.help', '--help'),
      btn('buttons.savePreset', `--set preset ${presetQuery} --settings`),
      btn('buttons.installMacro', '--install-macro'),
      btn('buttons.checkSettings', '--check-settings'),
    ];
    const html = [
      `<div style="${STYLE.outer}${getDirectionStyle(lang)}">`,
      handoutHeader(SCRIPT_NAME, `${tr('names.deck')} • v${SCRIPT_VERSION}`),
      group('menu.swapTitle', 'menu.swapHint', swaps),
      group('deck.setupTitle', 'deck.setupDesc', setup),
      `<div style="${STYLE.footer}">${escapeHtml(tr('deck.footer', { help: handoutName('help', lang) }))}</div>`,
      '</div>',
    ].join('');
    return keepCodeLtr(html, lang);
  }

  /**
   * Creates or updates a handout, removing duplicates with the same name.
   *
   * @param {'help'|'deck'} kind Which handout.
   * @param {string} html Handout notes HTML.
   * @returns {void}
   */
  function upsertHandout(kind, html) {
    const name = handoutName(kind);
    const [primary, ...duplicates] = findHandouts(kind);
    const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
    if (!handout) {
      return;
    }
    // A handout named in the language used before takes the new language's name
    if (handout.get('name') !== name) {
      handout.set('name', name);
    }
    handout.set({ inplayerjournals: '', controlledby: '' });
    if (HANDOUT_ICON && !String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
      handout.set('avatar', HANDOUT_ICON);
    }
    handout.set('notes', unifyButtonHeights(html));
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
    upsertHandout('help', buildHelpHtml(lang));
    upsertHandout('deck', buildDeckHtml(lang));
  }

  /**
   * Spawns a point FX on a page when enabled.
   *
   * @param {number} x X coordinate.
   * @param {number} y Y coordinate.
   * @param {string} fxType Roll20 FX type.
   * @param {string} pageId Roll20 page id.
   * @returns {void}
   */
  function spawnPointFx(x, y, fxType, pageId) {
    if (fxType === 'none') {
      return;
    }
    try {
      spawnFx(x, y, fxType, pageId);
    } catch (error) {
      log(`${SCRIPT_NAME}: Point FX failed, but swap will continue: ${error.message}`);
    }
  }

  /**
   * Spawns travel FX between two positions when enabled.
   *
   * @param {{left:number, top:number, page:string}} pos1 Source position.
   * @param {{left:number, top:number, page:string}} pos2 Destination position.
   * @param {string} fxType Roll20 FX type.
   * @returns {void}
   */
  function spawnTravelFx(pos1, pos2, fxType) {
    if (fxType === 'none') {
      return;
    }
    try {
      spawnFxBetweenPoints(
        { x: pos1.left, y: pos1.top, pageid: pos1.page },
        { x: pos2.left, y: pos2.top, pageid: pos2.page },
        fxType
      );
    } catch (error) {
      log(`${SCRIPT_NAME}: Travel FX failed, but swap will continue: ${error.message}`);
    }
  }

  /**
   * Whispers an error to whoever sent a command.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} key Message key under errors.*.
   * @param {object} [vars] Values for the message.
   * @returns {null} Nothing, so a failed lookup can return it.
   */
  function refuse$1(msg, key, vars) {
    whisperError(msg.playerid, t(`errors.${key}`, getLang(), vars));
    return null;
  }

  /**
   * Tells whoever sent the command that two tokens have swapped.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {object} token1 First token object.
   * @param {object} token2 Second token object.
   * @returns {void}
   */
  function reportSwap(msg, token1, token2) {
    const lang = getLang();
    const [first, second] = [token1, token2].map(
      (token, i) => toText(token.get('name')) || t('messages.unnamed', lang, { number: i + 1 })
    );
    whisperLine(msg.playerid, escapeForChat(t('messages.swapped', lang, { first, second })));
  }

  /**
   * Resolves a token object by its Roll20 graphic ID.
   *
   * @param {string} id Token graphic ID.
   * @returns {object|null} Token object or null when not found.
   */
  function resolveTokenById(id) {
    return getObj('graphic', id) ?? null;
  }

  /**
   * Finds all graphic tokens with a given name on a specific page.
   *
   * @param {string} name Token name to search for.
   * @param {string} pageId Page to search on.
   * @returns {object[]} Array of matching token objects.
   */
  function resolveTokensByName(name, pageId) {
    return findObjs({ type: 'graphic', pageid: pageId, name }).filter(
      (t) => t.get('subtype') === 'token'
    );
  }

  /**
   * Resolves a token by ID first, then by name on the page the players are on.
   *
   * @param {string} input Token ID or name.
   * @param {object} msg Roll20 chat message object.
   * @returns {object|null} Token, or null when there is not exactly one.
   */
  function resolveTokenInput(input, msg) {
    const byId = resolveTokenById(input);
    if (byId) {
      return byId;
    }
    const byName = resolveTokensByName(input, Campaign().get('playerpageid'));
    if (byName.length === 1) {
      return byName[0];
    }
    return refuse$1(msg, byName.length > 1 ? 'manyTokens' : 'unknownToken', { name: input });
  }

  /**
   * Resolves the two tokens named with --token1 and --token2.
   *
   * @param {string} token1Input ID or name for the first token.
   * @param {string} token2Input ID or name for the second token.
   * @param {object} msg Roll20 chat message object.
   * @returns {Array<object>|null} Two token objects, or null when they cannot be swapped.
   */
  function resolveExplicitTokenPair(token1Input, token2Input, msg) {
    const token1 = resolveTokenInput(token1Input, msg);
    const token2 = token1 && resolveTokenInput(token2Input, msg);
    if (!token2) {
      return null;
    }
    if (token1.get('_id') === token2.get('_id')) {
      return refuse$1(msg, 'sameToken');
    }
    if (token1.get('pageid') !== token2.get('pageid')) {
      return refuse$1(msg, 'samePage');
    }
    return [token1, token2];
  }

  /**
   * Resolves the two selected tokens.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {Array<object>|null} Two token objects, or null when they cannot be swapped.
   */
  function getSelectedTokens(msg) {
    const selected = msg.selected || [];
    if (selected.length !== 2) {
      return refuse$1(msg, 'selectTwo', { count: selected.length });
    }
    const [token1, token2] = selected.map(({ _id }) => getObj('graphic', _id));
    if (!token1 || !token2) {
      return refuse$1(msg, 'tokenGone');
    }
    if (token1.get('pageid') !== token2.get('pageid')) {
      return refuse$1(msg, 'samePage');
    }
    return [token1, token2];
  }

  /**
   * Confirms both tokens reached their intended destination coordinates.
   *
   * @param {object} token1 First token object.
   * @param {object} token2 Second token object.
   * @param {{left:number, top:number}} pos1 Original position for token1.
   * @param {{left:number, top:number}} pos2 Original position for token2.
   * @returns {boolean} True when both tokens match expected post-swap coordinates.
   */
  function hasVerifiedSwapPosition(token1, token2, pos1, pos2) {
    return (
      token1.get('left') === pos2.left &&
      token1.get('top') === pos2.top &&
      token2.get('left') === pos1.left &&
      token2.get('top') === pos1.top
    );
  }

  /**
   * Resolves the current live token objects from stored ids.
   *
   * @param {string} token1Id First token id.
   * @param {string} token2Id Second token id.
   * @returns {{token1:object, token2:object}|null} Live tokens or null when missing.
   */
  function getLiveTokenPair(token1Id, token2Id) {
    const token1 = getObj('graphic', token1Id);
    const token2 = getObj('graphic', token2Id);
    if (!token1 || !token2) {
      return null;
    }
    return { token1, token2 };
  }

  /**
   * Puts back whichever token is left when the other one was deleted mid-swap.
   * In a hidden swap, one that had already moved stays hidden until players
   * cannot see it slide back.
   *
   * @param {object} context Token IDs and starting positions, and the starting
   *   layers when the swap hides the tokens.
   * @returns {void}
   */
  function returnSurvivor({ token1Id, token2Id, pos1, pos2, layer1, layer2 }) {
    for (const [id, { left, top }, layer] of [
      [token1Id, pos1, layer1],
      [token2Id, pos2, layer2],
    ]) {
      const token = getObj('graphic', id);
      if (!token) {
        continue;
      }
      const hasMoved = token.get('left') !== left || token.get('top') !== top;
      token.set({ left, top });
      if (layer && hasMoved) {
        setTimeout(() => getObj('graphic', id)?.set({ layer }), HIDDEN_MOVE_MS);
      } else if (layer) {
        token.set({ layer });
      }
    }
  }

  /**
   * Resolves live tokens. When one is gone, cancels the swap and puts the other
   * one back where it started.
   *
   * @param {object} context Token IDs, starting positions and layers, and the message.
   * @param {(tokens:{token1:object, token2:object})=>void} callback Work to execute when tokens are live.
   * @returns {boolean} True when callback ran; false when tokens were missing.
   */
  function withLiveTokens(context, callback) {
    const livePair = getLiveTokenPair(context.token1Id, context.token2Id);
    if (!livePair) {
      returnSurvivor(context);
      refuse$1(context.msg, 'cancelled');
      return false;
    }
    callback(livePair);
    return true;
  }

  /**
   * Spawns destination FX at both destination points after an optional delay.
   *
   * @param {{left:number, top:number, page:string}} pos1 Original position for token1.
   * @param {{left:number, top:number, page:string}} pos2 Original position for token2.
   * @param {string} destinationFx FX to spawn at destination points.
   * @param {number} delayMs Delay in milliseconds before spawning FX.
   * @returns {void}
   */
  function scheduleDestinationFx(pos1, pos2, destinationFx, delayMs) {
    const spawn = () => {
      spawnPointFx(pos2.left, pos2.top, destinationFx, pos2.page);
      spawnPointFx(pos1.left, pos1.top, destinationFx, pos1.page);
    };

    if (delayMs > 0) {
      setTimeout(spawn, delayMs);
      return;
    }

    spawn();
  }

  /**
   * Keeps travel FX visible for the configured travel duration.
   *
   * Roll20's spawnFxBetweenPoints API does not expose a duration argument for
   * built-in beam FX, so persistence is achieved by re-spawning bursts across
   * the travel window.
   *
   * @param {{left:number, top:number, page:string}} pos1 Start position.
   * @param {{left:number, top:number, page:string}} pos2 End position.
   * @param {string} travelFx Travel FX type.
   * @param {number} durationMs Duration in milliseconds.
   * @param {Function} onComplete Callback when the FX window completes.
   * @returns {void}
   */
  function sustainTravelFx(pos1, pos2, travelFx, durationMs, onComplete) {
    if (travelFx === 'none') {
      onComplete();
      return;
    }

    if (durationMs <= 0) {
      spawnTravelFx(pos1, pos2, travelFx);
      onComplete();
      return;
    }

    const pulseMs = 350;
    const startedAt = Date.now();

    const pulse = () => {
      spawnTravelFx(pos1, pos2, travelFx);
      if (Date.now() - startedAt >= durationMs) {
        onComplete();
        return;
      }
      setTimeout(pulse, pulseMs);
    };

    pulse();
  }

  /**
   * Animates both tokens toward their destination over the configured travel duration.
   *
   * @param {object} token1 First token object.
   * @param {object} token2 Second token object.
   * @param {{left:number, top:number}} pos1 Original position for token1.
   * @param {{left:number, top:number}} pos2 Original position for token2.
   * @param {number} durationMs Travel animation duration in milliseconds.
   * @param {object} msg Roll20 chat message object.
   * @param {Function} onComplete Callback after animation reaches the destination.
   * @returns {void}
   */
  function animateTravel(token1, token2, pos1, pos2, durationMs, msg, onComplete) {
    if (durationMs <= 0) {
      onComplete();
      return;
    }

    const token1Id = token1.get('_id');
    const token2Id = token2.get('_id');
    const context = { token1Id, token2Id, pos1, pos2, msg };
    // Roll20 can coalesce very frequent token updates. Use paced, fixed steps so
    // travel visibly spans the configured duration.
    const maxTickMs = 120;
    const stepCount = Math.max(1, Math.ceil(durationMs / maxTickMs));
    const stepIntervalMs = durationMs / stepCount;
    let stepIndex = 0;

    const step = () => {
      stepIndex += 1;
      const progress = Math.min(stepIndex / stepCount, 1);

      const nextToken1Left = pos1.left + (pos2.left - pos1.left) * progress;
      const nextToken1Top = pos1.top + (pos2.top - pos1.top) * progress;
      const nextToken2Left = pos2.left + (pos1.left - pos2.left) * progress;
      const nextToken2Top = pos2.top + (pos1.top - pos2.top) * progress;

      if (
        !withLiveTokens(context, ({ token1: liveToken1, token2: liveToken2 }) => {
          liveToken1.set({ left: nextToken1Left, top: nextToken1Top });
          liveToken2.set({ left: nextToken2Left, top: nextToken2Top });
        })
      ) {
        return;
      }

      if (progress >= 1) {
        onComplete();
        return;
      }

      setTimeout(step, stepIntervalMs);
    };

    setTimeout(step, stepIntervalMs);
  }

  /**
   * Swaps token coordinates, verifies the result, and runs a completion callback.
   *
   * @param {object} token1 First token object.
   * @param {object} token2 Second token object.
   * @param {{left:number, top:number, page:string}} pos1 Original position for token1.
   * @param {{left:number, top:number, page:string}} pos2 Original position for token2.
   * @param {object} msg Roll20 chat message object.
   * @param {Function} [onVerified] Optional callback executed after verification.
   * @param {Function} [onFailed] Optional callback executed when verification fails.
   * @returns {void}
   */
  function performSwap(token1, token2, pos1, pos2, msg, onVerified, onFailed) {
    const token1Id = token1.get('_id');
    const token2Id = token2.get('_id');
    const context = { token1Id, token2Id, pos1, pos2, msg };

    if (
      !withLiveTokens(context, ({ token1: liveToken1, token2: liveToken2 }) => {
        liveToken1.set({ left: pos2.left, top: pos2.top });
        liveToken2.set({ left: pos1.left, top: pos1.top });
      })
    ) {
      return;
    }

    const maxVerificationAttempts = 8;
    const verificationRetryMs = 50;
    let attempt = 0;

    const verifyThenFinalize = () => {
      const livePair = getLiveTokenPair(token1Id, token2Id);
      if (!livePair) {
        returnSurvivor(context);
        refuse$1(msg, 'cancelled');
        return;
      }

      if (hasVerifiedSwapPosition(livePair.token1, livePair.token2, pos1, pos2)) {
        reportSwap(msg, livePair.token1, livePair.token2);
        if (typeof onVerified === 'function') {
          onVerified();
        }
        return;
      }

      attempt += 1;
      if (attempt >= maxVerificationAttempts) {
        refuse$1(msg, 'failed');
        return;
      }

      setTimeout(verifyThenFinalize, verificationRetryMs);
    };

    verifyThenFinalize();
  }

  /**
   * Moves the tokens in view of everyone, with the travel effect between them.
   *
   * @param {object} context Tokens, positions, effects and waits of the swap.
   * @returns {void}
   */
  function runNormalTravelPhase(context) {
    const {
      token1,
      token2,
      pos1,
      pos2,
      travelFx,
      destinationFx,
      msg,
      msTravelTime,
      msSwapDelay,
      msBeforeDestinationFx,
    } = context;

    const runSwap = () => {
      performSwap(token1, token2, pos1, pos2, msg, () => {
        scheduleDestinationFx(pos1, pos2, destinationFx, msBeforeDestinationFx);
      });
    };

    let completedTracks = 0;
    const finishTravelPhase = () => {
      completedTracks += 1;
      if (completedTracks < 2) {
        return;
      }
      if (msSwapDelay > 0) {
        setTimeout(runSwap, msSwapDelay);
      } else {
        runSwap();
      }
    };

    animateTravel(token1, token2, pos1, pos2, msTravelTime, msg, finishTravelPhase);
    sustainTravelFx(pos1, pos2, travelFx, msTravelTime, finishTravelPhase);
  }

  /**
   * Hides the tokens on the GM layer while they change places, and for at least
   * HIDDEN_MOVE_MS after that.
   *
   * @param {object} context Tokens, positions, effects and waits of the swap.
   * @returns {void}
   */
  function runInvisibleTravelPhase(context) {
    const {
      token1,
      token2,
      pos1,
      pos2,
      travelFx,
      destinationFx,
      msg,
      msTravelTime,
      msSwapDelay,
      msBeforeDestinationFx,
    } = context;
    const hideRenderBufferMs = 80;
    const revealRenderBufferMs = 120;
    const token1Id = token1.get('_id');
    const token2Id = token2.get('_id');

    const layer1 = token1.get('layer');
    const layer2 = token2.get('layer');

    const swap = { token1Id, token2Id, pos1, pos2, layer1, layer2, msg };

    const revealThenFx = () => {
      withLiveTokens(swap, (live) => {
        // Restore layer — tokens appear at their new positions with no render artifact.
        live.token1.set({ layer: layer1 });
        live.token2.set({ layer: layer2 });
        setTimeout(() => scheduleDestinationFx(pos1, pos2, destinationFx, 0), revealRenderBufferMs);
      });
    };

    const doMove = () => {
      withLiveTokens(swap, (live) => {
        // Tokens are on the GM layer so the position change is invisible to players.
        live.token1.set({ left: pos2.left, top: pos2.top });
        live.token2.set({ left: pos1.left, top: pos1.top });
        reportSwap(msg, live.token1, live.token2);

        setTimeout(revealThenFx, Math.max(msBeforeDestinationFx, HIDDEN_MOVE_MS));
      });
    };

    // Moving to gmlayer removes tokens from the player canvas instantly — no
    // position-change flash, unlike baseOpacity which Roll20 ignores on move renders.
    if (
      !withLiveTokens(swap, ({ token1: liveToken1, token2: liveToken2 }) => {
        liveToken1.set({ layer: 'gmlayer' });
        liveToken2.set({ layer: 'gmlayer' });
      })
    ) {
      return;
    }

    setTimeout(() => {
      sustainTravelFx(pos1, pos2, travelFx, msTravelTime, () => {});

      const msBeforeHiddenSwap = msTravelTime + msSwapDelay;
      if (msBeforeHiddenSwap > 0) {
        setTimeout(doMove, msBeforeHiddenSwap);
        return;
      }
      doMove();
    }, hideRenderBufferMs);
  }

  /**
   * Executes staged FX before performing the final swap.
   *
   * @param {object} config Effective swap configuration.
   * @param {object} token1 First token object.
   * @param {object} token2 Second token object.
   * @param {{left:number, top:number, page:string}} pos1 Original position for token1.
   * @param {{left:number, top:number, page:string}} pos2 Original position for token2.
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function executeSwapPipeline(config, token1, token2, pos1, pos2, msg) {
    const {
      originFx,
      travelFx,
      travelMode,
      destinationFx,
      originTime,
      travelTime,
      swapDelay,
      destinationDelay,
      destinationTime,
    } = config;

    const msBeforeTravel = originTime * 1000;
    const msTravelTime = travelTime * 1000;
    const msSwapDelay = swapDelay * 1000;
    const msBeforeDestinationFx = (destinationDelay + destinationTime) * 1000;
    const useInvisibleTravel = travelMode === 'invisible';

    spawnPointFx(pos1.left, pos1.top, originFx, pos1.page);
    spawnPointFx(pos2.left, pos2.top, originFx, pos2.page);

    setTimeout(() => {
      if (useInvisibleTravel) {
        runInvisibleTravelPhase({
          token1,
          token2,
          pos1,
          pos2,
          travelFx,
          destinationFx,
          msg,
          msTravelTime,
          msSwapDelay,
          msBeforeDestinationFx,
        });
        return;
      }

      runNormalTravelPhase({
        token1,
        token2,
        pos1,
        pos2,
        travelFx,
        destinationFx,
        msg,
        msTravelTime,
        msSwapDelay,
        msBeforeDestinationFx,
      });
    }, msBeforeTravel);
  }

  // The !swap-tokens command: who may do what, and which part of the Mod does it.

  /**
   * Whispers an error to whoever sent a command.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} key Message key under errors.*.
   * @param {object} [vars] Values for the message.
   * @returns {null} Nothing, so a failed lookup can return it.
   */
  function refuse(msg, key, vars) {
    whisperError(msg.playerid, t(`errors.${key}`, getLang(), vars));
    return null;
  }

  /**
   * Whispers a one-line confirmation to whoever sent a command.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} key Message key under messages.*.
   * @param {object} [vars] Values for the message.
   * @returns {void}
   */
  function confirm(msg, key, vars) {
    whisperLine(msg.playerid, escapeForChat(t(`messages.${key}`, getLang(), vars)));
  }

  /**
   * Turns player IDs and display names into player IDs, without repeats.
   *
   * @param {RegExp} flag Option that holds the list.
   * @param {object} msg Roll20 chat message object.
   * @returns {string[]|null} Player IDs, or null when one is unknown or unclear.
   */
  function resolvePlayers(flag, msg) {
    const entries = parseCommaListFlag(msg.content, flag);
    if (entries.length === 0) {
      return refuse(msg, 'needPlayers');
    }
    const ids = new Set();
    for (const entry of entries) {
      const found = getObj('player', entry)
        ? [entry]
        : findObjs({ _type: 'player' })
            .filter((p) => toText(p.get('_displayname')).toLowerCase() === entry.toLowerCase())
            .map((p) => p.id);
      if (found.length !== 1) {
        return refuse(msg, found.length > 1 ? 'manyPlayers' : 'unknownPlayer', { name: entry });
      }
      ids.add(found[0]);
    }
    return [...ids];
  }

  /**
   * Creates a SwapTokens macro for everyone, unless there is one already.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function installMacro(msg) {
    if (findObjs({ _type: 'macro', name: MACRO_NAME }).length > 0) {
      refuse(msg, 'macroExists', { macro: MACRO_NAME });
      return;
    }
    createObj('macro', {
      name: MACRO_NAME,
      action: COMMAND,
      playerid: msg.playerid,
      visibleto: 'all',
    });
    confirm(msg, 'macroInstalled', { macro: MACRO_NAME });
  }

  /**
   * Saves a preset's look for every swap: --set preset <name>. Unlike --save, it
   * never swaps, whatever is selected.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {string} value Preset name.
   * @returns {void}
   */
  function savePreset(msg, value) {
    const name = value.toLowerCase();
    if (!Object.hasOwn(FX_PRESETS, name)) {
      refuse(msg, 'badValue', { key: 'preset', value });
      return;
    }
    Object.assign(getState(), FX_PRESETS[name]);
    confirm(msg, 'saved');
  }

  /**
   * Changes one setting, or the whole look with a preset: --set <setting> <value>.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function changeSetting(msg) {
    const [, rawKey = '', value = ''] = /--set\s+(\S+)(?:\s+(?!--)(\S+))?/i.exec(msg.content) ?? [];
    if (rawKey.toLowerCase() === 'preset') {
      savePreset(msg, value);
      return;
    }
    const known = Object.keys(DEFAULT_SETTINGS).filter((key) => key !== 'tokenInputUsers');
    const key = known.find((name) => name.toLowerCase() === rawKey.toLowerCase());
    if (!key) {
      refuse(msg, 'badSetting', { key: rawKey, settings: known.join(', ') });
      return;
    }
    if (!setSetting(key, value)) {
      refuse(msg, 'badValue', { key, value });
      return;
    }
    if (key === 'language') {
      installHandouts();
    }
    const lang = getLang();
    confirm(msg, 'settingChanged', {
      key: t(`settings.${key}`, lang),
      value: valueText(key, getState()[key], lang),
    });
  }

  /**
   * Sets who may use --token1 and --token2.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function setAccess(msg) {
    const value = parseWordFlag(msg.content, FLAG_TOKEN_INPUT_ACCESS) ?? '';
    if (!setSetting('tokenInputAccess', value)) {
      refuse(msg, 'invalid', {
        value,
        option: '--token-input-access',
        choices: ALLOWED_TOKEN_INPUT_ACCESS_MODES.join(', '),
      });
      return;
    }
    const lang = getLang();
    confirm(msg, 'settingChanged', {
      key: t('settings.tokenInputAccess', lang),
      value: valueText('tokenInputAccess', getState().tokenInputAccess, lang),
    });
  }

  /**
   * Replaces the list of players who may use --token1 and --token2.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function setUsers(msg) {
    const ids = resolvePlayers(FLAG_TOKEN_INPUT_USERS, msg);
    if (ids) {
      getState().tokenInputUsers = ids;
      confirm(msg, 'usersAllowed', { players: ids.map(playerName).join(', ') });
    }
  }

  /**
   * Takes players off the list of those who may use --token1 and --token2.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function removeUsers(msg) {
    const ids = resolvePlayers(FLAG_TOKEN_INPUT_USERS_REMOVE, msg);
    if (!ids) {
      return;
    }
    const saved = getState();
    saved.tokenInputUsers = saved.tokenInputUsers.filter((id) => !ids.includes(id));
    confirm(msg, 'usersRemoved', { players: ids.map(playerName).join(', ') });
    if (saved.tokenInputAccess === 'selected-users' && saved.tokenInputUsers.length === 0) {
      whisperWarning(msg.playerid, t('messages.usersEmpty', getLang()));
    }
  }

  /**
   * Reports saved settings that are not valid.
   *
   * @param {string|null} playerId Who to tell, or null for every GM.
   * @returns {boolean} True when every setting is valid.
   */
  function reportBadSettings(playerId) {
    const bad = findBadSettings();
    if (bad.length > 0) {
      whisperError(playerId, t('errors.badSettings', getLang(), { settings: bad.join(', ') }));
    }
    return bad.length === 0;
  }

  // The GM's commands. The first one whose option is in the message runs.
  const GM_COMMANDS = [
    [FLAG_SET, changeSetting],
    [
      FLAG_CHECK_SETTINGS,
      (msg) => {
        if (reportBadSettings(msg.playerid)) {
          confirm(msg, 'settingsValid');
        }
      },
    ],
    [
      FLAG_RESET_SETTINGS,
      (msg) => {
        resetSettings();
        installHandouts();
        confirm(msg, 'settingsReset');
        showSettings(msg.playerid);
      },
    ],
    [FLAG_INSTALL_MACRO, installMacro],
    [
      FLAG_REBUILD,
      (msg) => {
        installHandouts();
        confirm(msg, 'handoutsRebuilt');
      },
    ],
    [FLAG_TOKEN_INPUT_ACCESS, setAccess],
    [FLAG_TOKEN_INPUT_USERS_REMOVE, removeUsers],
    [FLAG_TOKEN_INPUT_USERS, setUsers],
    [FLAG_SHOW_SETTINGS, (msg) => showSettings(msg.playerid)],
  ];

  /**
   * Handles everything except swaps and --save: help, the menu and the GM's commands.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {boolean} True when the message was one of these.
   */
  function handleManagement(msg, isGM) {
    if (FLAG_HELP.test(msg.content)) {
      showHelp(msg.playerid, isGM);
      return true;
    }
    if (FLAG_MENU.test(msg.content)) {
      showMenu(msg.playerid, isGM);
      return true;
    }
    const command = GM_COMMANDS.find(([flag]) => flag.test(msg.content));
    // On its own --settings opens the card; after a command it shows it again
    const wantsSettings = FLAG_SETTINGS.test(msg.content);
    if (!command && !wantsSettings) {
      return false;
    }
    if (!isGM) {
      refuse(msg, 'noPermission');
      return true;
    }
    command?.[1](msg);
    if (wantsSettings) {
      showSettings(msg.playerid);
    }
    return true;
  }

  /**
   * Saves a swap's look for every swap, when --save was given.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {{config: object, valid: number, invalid: number}} look Look of the swap.
   * @returns {void}
   */
  function saveLook(msg, look) {
    if (look.invalid > 0) {
      refuse(msg, 'notSaved');
      return;
    }
    if (look.valid === 0) {
      refuse(msg, 'nothingToSave');
      return;
    }
    Object.assign(getState(), look.config);
    confirm(msg, 'saved');
    showSettings(msg.playerid);
  }

  /**
   * Finds the two tokens to swap: those named with --token1 and --token2, or
   * the selected ones.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {Array<object>|null} Two token objects, or null when they cannot be swapped.
   */
  function findTokens(msg, isGM) {
    const named = [FLAG_TOKEN1, FLAG_TOKEN2].filter((flag) => flag.test(msg.content));
    if (named.length === 0) {
      return getSelectedTokens(msg);
    }
    const { tokenInputAccess, tokenInputUsers } = getState();
    const isAllowed =
      isGM ||
      tokenInputAccess === 'all-players' ||
      (tokenInputAccess === 'selected-users' && tokenInputUsers.includes(msg.playerid));
    if (!isAllowed) {
      return refuse(msg, 'notAllowed');
    }
    const first = parseFreeStringFlag(msg.content, FLAG_TOKEN1);
    const second = parseFreeStringFlag(msg.content, FLAG_TOKEN2);
    return first && second ? resolveExplicitTokenPair(first, second, msg) : refuse(msg, 'needBoth');
  }

  /**
   * Returns where a token is.
   *
   * @param {object} token Token object.
   * @returns {{left: number, top: number, page: string}} Position.
   */
  function positionOf(token) {
    return { left: token.get('left'), top: token.get('top'), page: token.get('pageid') };
  }

  /**
   * Swaps two tokens, and saves the look when the GM asked to.
   *
   * @param {object} msg Roll20 chat message object.
   * @param {boolean} isGM Whether the sender is a GM.
   * @returns {void}
   */
  function handleSwap(msg, isGM) {
    const wantsSave = FLAG_SAVE.test(msg.content);
    const hasTokens =
      (msg.selected || []).length > 0 ||
      FLAG_TOKEN1.test(msg.content) ||
      FLAG_TOKEN2.test(msg.content);
    if (wantsSave && isGM && !hasTokens) {
      saveLook(msg, buildSwapConfig(msg));
      return;
    }
    const tokens = findTokens(msg, isGM);
    if (!tokens) {
      return;
    }
    const [token1, token2] = tokens;
    const pos1 = positionOf(token1);
    const pos2 = positionOf(token2);
    if (FLAG_INSTANT.test(msg.content)) {
      performSwap(token1, token2, pos1, pos2, msg);
      return;
    }

    const look = buildSwapConfig(msg);
    if (wantsSave && isGM) {
      saveLook(msg, look);
    } else {
      if (wantsSave) {
        refuse(msg, 'noPermission');
      }
      if (look.valid > 0) {
        showOverrides(msg.playerid, look.config);
      }
    }

    const { config } = look;
    const hasFx = [config.originFx, config.travelFx, config.destinationFx].some(
      (fx) => fx !== 'none'
    );
    const isHidden = config.travelMode === 'invisible';
    if (hasFx || isHidden || TIME_KEYS.some((key) => config[key] > 0)) {
      executeSwapPipeline(config, token1, token2, pos1, pos2, msg);
    } else {
      performSwap(token1, token2, pos1, pos2, msg);
    }
  }

  /**
   * Handles a chat message.
   *
   * @param {object} msg Roll20 chat message object.
   * @returns {void}
   */
  function handleInput(msg) {
    if (msg.type !== 'api' || !/^!swap-tokens(?![\w-])/i.test(msg.content)) {
      return;
    }
    try {
      const isGM = playerIsGM(msg.playerid);
      if (!handleManagement(msg, isGM)) {
        handleSwap(msg, isGM);
      }
    } catch (err) {
      log(`${SCRIPT_NAME} ERROR: ${err?.stack || err}`);
      refuse(msg, 'unexpected', { message: err?.message || String(err) });
    }
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

  /**
   * Returns the "SwapTokenPositions x.y.z is ready." line.
   *
   * @param {string} lang Locale.
   * @returns {string} HTML.
   */
  function readyLine(lang) {
    return `<div><strong>${escapeHtml(t('ready.body', lang, { version: SCRIPT_VERSION }))}</strong></div>`;
  }

  /**
   * Builds the ready card's body.
   *
   * @returns {string[]} HTML parts.
   */
  function buildReadyBody() {
    const lang = getLang();
    return [
      readyLine(lang),
      buildButtonGrid([
        buildButton(t('buttons.menu', lang), `${COMMAND} --menu`),
        buildSecondaryButton(t('buttons.help', lang), handoutTarget('help', `${COMMAND} --help`)),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} --settings`),
        buildSecondaryButton(t('buttons.hideReady', lang), `${COMMAND} --set showReadyMessage off`),
      ]),
    ];
  }

  /**
   * Builds the welcome card's body.
   *
   * @returns {string[]} HTML parts.
   */
  function buildWelcomeBody() {
    const lang = getLang();
    return [
      readyLine(lang),
      `<div style="margin-top:3px">${escapeHtml(t('messages.welcome', lang))}</div>`,
      buildButtonGrid([
        buildButton(t('buttons.menu', lang), `${COMMAND} --menu`),
        buildButton(t('names.deck', lang), handoutTarget('deck', `${COMMAND} --rebuild-handouts`)),
        buildSecondaryButton(t('buttons.help', lang), handoutTarget('help', `${COMMAND} --help`)),
        buildSecondaryButton(t('buttons.settings', lang), `${COMMAND} --settings`),
      ]),
      buildNote(t('ready.hint', lang, { setting: t('settings.showReadyMessage', lang) })),
    ];
  }

  /**
   * Whispers the GM the welcome card on the first start of 2.2.0 or later, or
   * the ready card when the setting is on. Call once at start-up, after the
   * handouts are made (so the buttons can open them).
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const saved = getState();
    if (!saved.notices.installed) {
      saved.notices.installed = true;
      whisper(null, SCRIPT_NAME, buildWelcomeBody());
      return 'welcome';
    }
    if (saved.showReadyMessage === true) {
      whisper(null, SCRIPT_NAME, buildReadyBody());
      return 'ready';
    }
    return '';
  }

  /**
   * Starts the Mod: loads the settings, writes the handouts and greets the GM
   * (the first time only, unless the ready message is turned on).
   *
   * @returns {void}
   */
  function start() {
    initialiseState();
    applyGlobalConfig();
    reportBadSettings(null);
    try {
      installHandouts();
    } catch (err) {
      log(`${SCRIPT_NAME}: could not write the handouts: ${err?.message || err}`);
    }
    log(`-=> ${SCRIPT_NAME} v${SCRIPT_VERSION} [Updated: ${SCRIPT_LAST_UPDATED}] <=-`);
    sendStartMessage();
    on('chat:message', handleInput);
  }

  on('ready', start);
})();
