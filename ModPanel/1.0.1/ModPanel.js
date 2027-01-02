/**
 * NOTE: GENERATED FILE - DO NOT EDIT DIRECTLY.
 * NOTE: Source files live under src/ and are bundled with `npm run build`.
 * ------------------------------------------------
 * Name: ModPanel
 * Script: ModPanel.js
 * Version: 1.0.1
 * Built: 2027-01-02T08:34:03.668Z
 */
const ModPanelMod = (() => {
  'use strict';

  // Build-time placeholders replaced by rollup.config.js inject-build-metadata plugin.
  const SCRIPT_NAME = 'ModPanel';
  const SCRIPT_VERSION = '1.0.1';

  const DEFAULT_LOCALE$1 = 'en-US';

  const STATE_KEY = 'ModPanel';
  const SCHEMA_VERSION = 1;
  const COMMAND = '!modpanel';

  // The player ID Roll20 gives chat messages sent by Mods with sendChat.
  const API_PLAYER_ID = 'API';

  // The Mod Panel marker: a hidden span the browser extension looks for.
  // <span style="display:none">MODPANEL|<mod>|<key>|<title></span>
  const MARKER_PREFIX = 'MODPANEL';
  // The mod id ModPanel uses for its own cards.
  const PANEL_MOD_ID = 'modpanel';
  // Longest mod id, key and title a marker keeps.
  const MAX_MARKER_ID = 40;
  const MAX_MARKER_TITLE = 80;
  // Longest text looked at before cleaning, so the cleaning stays cheap.
  const MAX_MARKER_INPUT = 400;

  // The second sender name used by the unmarked test whispers, for the
  // extension's "Always move cards from these senders" setting.
  const PLAIN_SENDER = 'ModPanel Test Sender';
  // Steps in the test wizard.
  const WIZARD_STEPS = 3;
  // Highest value on the test status card.
  const STATUS_MAX = 50;

  // Handouts.
  const HANDOUT_HELP_NAME = 'ModPanel - Help';
  // The Mod's icon: in every card's header, and the Help handout's avatar (its
  // journal icon). Roll20 keeps an avatar as `.../max.webp?<number>`, so an icon
  // is matched on its image path. Only the webp files exist (thumb.png is a 404).
  const HANDOUT_ICON_PATH = '/images/511287114/smF3xTozXhYdOuFTBe7zcA/';
  const HANDOUT_ICON = `https://files.d20.io${HANDOUT_ICON_PATH}thumb.webp`;

  const AUTHOR_LINKS = {
    maintainer: {
      name: 'MidNiteShadow7',
      profile: 'https://app.roll20.net/users/16506286/midniteshadow7',
      github: 'https://github.com/steverobertsuk',
    },
  };

  // Where to get the extension: the browser, and its store's name and page (not translated).
  const STORE_LINKS = [
    {
      browser: 'Chrome',
      name: 'Chrome Web Store',
      url: 'https://chromewebstore.google.com/detail/mod-panel-for-roll20/opkeelgblgfeianjifppgbolfennkooi',
    },
    {
      browser: 'Microsoft Edge',
      name: 'Microsoft Edge Add-ons',
      url: 'https://microsoftedge.microsoft.com/addons/detail/mod-panel-for-roll20/elbpdnkepndneekifepkopcikbakbgpn',
    },
    {
      browser: 'Firefox 140+',
      name: 'Firefox Add-ons',
      url: 'https://addons.mozilla.org/firefox/addon/mod-panel-for-roll20/',
    },
  ];

  // Default configuration for new installs.
  const DEFAULT_CONFIG = {
    language: DEFAULT_LOCALE$1,
    allowPlayerTest: true,
    showReadyMessage: false,
  };

  // Settings the GM can change on the Mod's page in the API Scripts screen.
  const USEROPTION_KEYS = ['language', 'allowPlayerTest', 'showReadyMessage'];

  // Settings shown in the settings menu, in order, with their kinds.
  const SETTINGS = [
    ['language', 'locale'],
    ['allowPlayerTest', 'boolean'],
    ['showReadyMessage', 'boolean'],
  ];

  // Commands listed by `help` and the Help handout, with their help keys.
  const HELP_COMMANDS = [
    ['', 'menu'],
    ['test', 'test'],
    ['test wizard | status | note | plain | public', 'testParts'],
    ['set [<setting> <value>]', 'set'],
    ['journal rebuild', 'journal'],
    ['help', 'help'],
  ];

  // Colour palette for chat cards and handouts. The house layout (every Mod):
  // dark slate card and handout backgrounds with light text, so they read the
  // same in Roll20's light and dark themes; each Mod has its own accent and
  // button colour (ModPanel: teal; white on the button colour is 4.8:1).
  const COLOR_HEADER_BG = '#1e2733';
  const COLOR_HEADER_TEXT = '#eef3f8';
  const COLOR_CARD_BG_TOP = '#33414f';
  const COLOR_CARD_BG_BOTTOM = '#19212b';
  const COLOR_BORDER = '#4f6276';
  const COLOR_TEXT = '#e7edf3';
  const COLOR_MUTED = '#a7b5c3';
  const COLOR_ACCENT = '#7fd8cc';
  const COLOR_BUTTON_BG = '#267f74';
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
      menu: 'ModPanel',
      settings: 'ModPanel-instellings',
      help: 'ModPanel-opdragte',
      test: 'Mod Panel for Roll20-toetskaarte',
      wizard: 'Opstelassistent',
      status: 'Groepstatus',
      note: 'Nota',
      publicCard: 'Openbare boodskap',
      journal: 'Handouts',
    },
    welcome: {
      body: '**ModPanel {version}** is geïnstalleer. Dit is die metgesel van die Mod Panel for Roll20-blaaieruitbreiding: stuur die toetskaarte om te sien hoe die uitbreiding Mod-kaarte uit die klets na sy sypaneel skuif.',
    },
    ready: {
      body: '**ModPanel {version}** is gereed.',
      hint: 'Skakel “{setting}” in Instellings aan om elke keer as die API sandbox begin ’n kort gereedkaart te sien.',
    },
    menu: {
      body: 'Stuur toetskaarte om die Mod Panel for Roll20-uitbreiding te probeer, of maak die Help-handout oop om te leer wat dit doen en hoe ander Mods dit kan gebruik.',
    },
    test: {
      intro:
        'Elke knoppie stuur ’n soort kaart. Met die uitbreiding skuif gemerkte kaarte na sy paneel; daarsonder bly hulle in die klets.',
      wizardStep: 'Stap {step} van {steps}: {text}',
      wizardSize: 'kies ’n grootte.',
      wizardColour: 'kies ’n kleur.',
      wizardConfirm: 'bevestig.',
      wizardKeyNote: 'Elke stap het dieselfde sleutel, so elkeen vervang die vorige een.',
      wizardDone: '**Klaar.** Al drie stappe is voltooi.',
      wizardCancelled: 'Gekanselleer.',
      status: 'Voorbeeld-trefpunte: **{value}** van {max} ({count} keer verfris).',
      statusNote: 'Hierdie kaart het ’n sleutel, so Verfris vervang dit in die paneel.',
      note: 'Nota {count}: notas het geen sleutel nie, so hulle stapel op.',
      plainFirst:
        'Gewone fluister A, sonder merker. Die uitbreiding skuif dit as ’n kaart van ’n Mod, tensy “{sender}” in sy lys van senders is wat nooit geskuif moet word nie.',
      plainSecond: 'Gewone fluister B, van dieselfde sender, so Roll20 laat die naam weg.',
      publicBody:
        '’n Openbare boodskap, sonder merker aan almal gestuur. Dit bly in die klets, tensy jy Include public messages from Mods in die uitbreiding se instellings (⚙) merk.',
    },
    buttons: {
      menu: 'Kieslys',
      test: 'Toetskaarte',
      help: 'Help',
      settings: 'Instellings',
      hideReady: 'Versteek by laai',
      wizard: 'Assistent',
      status: 'Status',
      note: 'Nota',
      plain: 'Gewone fluisters',
      public: 'Openbare boodskap',
      small: 'Klein',
      large: 'Groot',
      red: 'Rooi',
      blue: 'Blou',
      confirm: 'Bevestig',
      cancel: 'Kanselleer',
      startAgain: 'Begin weer',
      refresh: 'Verfris',
    },
    values: {
      on: 'Aan',
      off: 'Af',
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal vir die kaarte en die Help-handout.',
      },
      allowPlayerTest: {
        label: 'Spelers mag toetskaarte stuur',
        desc: 'Laat spelers die toetskaarte aan hulself stuur. As dit af is, kan net die GM dit doen.',
      },
      showReadyMessage: {
        label: 'Wys die gereedboodskap by laai',
        desc: 'Fluister die GM elke keer as die API sandbox begin ’n kort kaart met Kieslys-, Help- en Instellings-knoppies.',
      },
    },
    help: {
      menu: 'Maak die kieslys oop.',
      test: 'Maak die toetskaartkieslys oop.',
      testParts:
        'Stuur een toetskaart: die assistent, die statuskaart, ’n nota, twee gewone fluisters of ’n openbare boodskap.',
      set: 'Maak die instellings oop, of verander een.',
      journal: 'Herbou die Help-handout.',
      help: 'Wys hierdie opdraglys.',
      handout: 'Die volledige gids is in die {handout}-handout.',
    },
    journal: {
      rebuilt: 'Die Help-handout is herbou.',
    },
    errors: {
      gmOnly: 'Net die GM kan daardie ModPanel-opdrag gebruik.',
      playerTestOff: 'Die GM het nie toegelaat dat spelers die toetskaarte stuur nie.',
      unknownCommand: 'Onbekende ModPanel-opdrag: {command}',
      badSetting: 'Kan {key} nie op “{value}” stel nie.',
      badSettingHint: 'Maak die instellings met !modpanel set oop en gebruik die knoppies.',
      internal: 'Iets het in ModPanel verkeerd geloop. Die API-konsole het die besonderhede.',
    },
    handout: {
      subtitle: 'Metgesel van die Mod Panel for Roll20-blaaieruitbreiding',
      versionLabel: 'Weergawe',
      overview: {
        heading: 'Wat dit is',
        body: 'Mod Panel for Roll20 is ’n blaaieruitbreiding wat Mod-kaarte (kieslyste, vrae, assistente en statuskaarte) uit die klets na ’n sypaneel skuif, sodat die klets vir die spelers oorbly. Dit skuif kaarte wat ’n Mod daarvoor merk, kaarte wat enige Mod fluister, en kaarte van senders wat jy lys; openbare boodskappe en alles anders bly in die klets. ’n Instelling kan Mods se openbare boodskappe ook skuif.',
        unchanged:
          'Dit verander net wat jou eie blaaier wys. Niks word uit die speletjie of sy kletsargief verwyder nie. Sonder die uitbreiding, of as dit afgeskakel is, wys die klets elke kaart presies soos voorheen, so by een tafel kan spelers wat dit gebruik en spelers wat dit nie gebruik nie, saam speel.',
      },
      install: {
        heading: 'Die uitbreiding installeer',
        stores: 'Die uitbreiding is gratis. Kry dit in jou blaaier se winkel:',
        steps: [
          'Maak die skakel vir jou blaaier oop en installeer die uitbreiding.',
          'Maak jou Roll20-speletjie oop of herlaai dit.',
          'Lees die kennisgewing en klik dan Agree and start. Die paneel verskyn langs die klets.',
        ],
        update: 'Die winkel hou dit op datum.',
        mod: 'Hierdie Mod is opsioneel: die uitbreiding werk daarsonder. Installeer dit om die toetskaarte en hierdie gids te kry, en sodat ander Mods hul kaarte deur sy API kan merk.',
      },
      using: {
        heading: 'Die paneel gebruik',
        points: [
          'Elkeen installeer die uitbreiding vir hulself: die GM en elke speler sien net die kaarte wat aan hulle gefluister word.',
          'Die paneel volg Roll20 se ligte of donker tema, of jy kan dit in die instellings (⚙) op een van die twee vasstel.',
          'Kies in die instellings ’n swewende venster of ’n linkersypaneel. Sleep die swewende venster aan sy titelbalk en verander sy grootte vanaf die hoek. Die linkersypaneel sit teen die linkerrand van die skerm en skuif Roll20 se nutsbalk na regs.',
          '⧉ maak die paneel in sy eie venster oop, byvoorbeeld op ’n tweede skerm. Maak daardie venster toe, of klik weer ⧉, om die paneel terug te bring.',
          'Die aftreklys boaan wys kaarte van elke Mod, of net van die Mods wat jy merk.',
          'Knoppies in die paneel werk soos in die klets: ’n klik voer die Mod-opdrag as jy uit.',
          '× op ’n kaart maak dit weg; × op ’n Mod-opskrif maak daardie Mod skoon. – vou die swewende venster in tot sy titelbalk; « vou die linkersypaneel in tot ’n smal strook. Nuwe kaarte word getel terwyl dit ingevou is.',
          'Move cards from any Mod in die instellings (⚙) is aanvanklik aan: elke kaart wat ’n Mod fluister, skuif na die paneel, selfs van Mods wat nie hul kaarte merk nie. Lys daaronder senders wie se kaarte altyd moet skuif, en senders wie se kaarte nooit moet skuif nie. Merk Include public messages from Mods om ook die kaarte te skuif wat Mods aan almal stuur.',
          'Ontmerk Move Mod cards out of chat om elke kaart tegelyk terug in die klets te sit, byvoorbeeld as Roll20-ondersteuning jou vra om uitbreidings af te skakel.',
          'Ná ’n herlaai bou die paneel homself weer op uit die kletsgeskiedenis. Kaarte wat met noarchive gestuur is, is nie in daardie geskiedenis nie, so hulle is weg, net soos uit die klets.',
        ],
      },
      testing: {
        heading: 'Toetskaarte',
        intro:
          'Tik !modpanel test, of klik Toetskaarte in die kieslys. Die kaarte word gefluister aan wie ook al vra (ook spelers, as die GM dit toelaat):',
        points: [
          'Assistent: drie stappe wat een sleutel deel, so die paneel wys net die huidige stap. Kanselleer beëindig dit.',
          'Status: ’n kaart met ’n sleutel wat Verfris ter plaatse vervang.',
          'Nota: notas het geen sleutel nie, so hulle stapel op.',
          'Gewone fluisters: twee ongemerkte fluisters van ’n tweede sender, om die enige-Mod-instelling en die senderlyste te probeer.',
          'Openbare boodskap: aan almal gestuur. Dit bly in die klets, tensy jy Include public messages from Mods in die uitbreiding se instellings (⚙) merk.',
        ],
      },
      authors: {
        heading: 'Vir Mod-skrywers',
        intro:
          'Om ’n kaart na die paneel te stuur, sit ’n versteekte merker-span enige plek binne die kaart:',
        points: [
          'mod groepeer jou kaarte in die paneel. Gebruik net letters, syfers, - en _.',
          'key is opsioneel. ’n Nuwe kaart met dieselfde mod en key vervang die vorige een, so ’n assistent wys net sy huidige stap. Kaarte sonder ’n key stapel op.',
          'title is opsioneel en word in die kaart se kop gewys. Dit mag nie | bevat nie.',
          'Sonder die uitbreiding is die span onsigbaar, omdat Roll20 display:none-spans behou, so die klets wys die kaart soos gewoonlik.',
          'Sit nooit dubbele vierkantige hakies (’n inlyn-rol) in kaart-HTML nie: Roll20 rol dit, en ’n slegte een kan die API sandbox laat vashaak.',
          '’n Paar asterisks maak teks kursief in die klets. Stuur &#42; vir ’n letterlike asterisk.',
        ],
        apiIntro:
          'Met ModPanel geïnstalleer, gebruik ModPanel.tag(mod, key, title). Dit maak mod en key skoon, verwyder | uit die title, ontsnap dit en gee die span terug:',
        fallbackIntro:
          'Kopieer hierdie hulpfunksie in jou Mod sodat dit steeds sonder ModPanel werk. Sonder ModPanel skryf dit self die span, so hou die waardes by die reëls hierbo:',
      },
      privacy: {
        heading: 'Privaatheid',
        body: 'Moenie geheime in kaarte sit nie. ’n Kaart in die paneel is nie meer privaat as ’n fluister in die klets nie.',
      },
      commands: {
        heading: 'Opdragte',
        intro:
          'Spelers kan net die toetskaarte gebruik, en net as die GM dit toelaat. Elke ander opdrag is vir die GM.',
        colCommand: 'Opdrag',
        colDesc: 'Wat dit doen',
      },
      settings: {
        heading: 'Instellings',
        intro: 'Verander hulle met !modpanel set, of op die Mod-bladsy in die API Scripts-skerm.',
        colKey: 'Instelling',
        colName: 'Naam',
        colDesc: 'Wat dit doen',
      },
      languages: {
        heading: 'Tale',
        body: 'Die kaarte en hierdie handout is in 24 tale beskikbaar.',
        switch: 'Klik ’n kode om na daardie taal oor te skakel.',
        colCode: 'Kode',
        colName: 'Taal',
        colNative: 'Eie naam',
      },
      credits: {
        heading: 'Erkennings',
        maintainer: 'Geskryf deur',
      },
      footer: 'Tik !modpanel vir die kieslys.',
    },
  };

  const TRANSLATION$m = {
    titles: {
      menu: 'ModPanel',
      settings: 'Configuració de ModPanel',
      help: 'Ordres de ModPanel',
      test: 'Targetes de prova de Mod Panel for Roll20',
      wizard: 'Assistent de configuració',
      status: 'Estat del grup',
      note: 'Nota',
      publicCard: 'Missatge públic',
      journal: 'Documents',
    },
    welcome: {
      body: '**ModPanel {version}** està instal·lat. És el complement de l’extensió de navegador Mod Panel for Roll20: envia les targetes de prova per veure com l’extensió mou les targetes de Mod del xat al seu panell lateral.',
    },
    ready: {
      body: '**ModPanel {version}** està a punt.',
      hint: 'Per veure una targeta breu cada vegada que s’inicia l’API sandbox, activa «{setting}» a Configuració.',
    },
    menu: {
      body: 'Envia targetes de prova per provar l’extensió Mod Panel for Roll20, o obre el document d’ajuda per saber què fa i com la poden fer servir altres Mods.',
    },
    test: {
      intro:
        'Cada botó envia un tipus de targeta. Amb l’extensió, les targetes marcades es mouen al seu panell; sense ella, es queden al xat.',
      wizardStep: 'Pas {step} de {steps}: {text}',
      wizardSize: 'tria una mida.',
      wizardColour: 'tria un color.',
      wizardConfirm: 'confirma.',
      wizardKeyNote:
        'Tots els passos tenen la mateixa clau, així que cadascun substitueix l’anterior.',
      wizardDone: '**Fet.** Els tres passos s’han completat.',
      wizardCancelled: 'Cancel·lat.',
      status: 'Punts de vida d’exemple: **{value}** de {max} (actualitzat {count} vegades).',
      statusNote: 'Aquesta targeta té una clau, així que Actualitza la substitueix al panell.',
      note: 'Nota {count}: les notes no tenen clau, així que s’apilen.',
      plainFirst:
        'Xiuxiueig simple A, sense marcador. L’extensió el mou com a targeta d’un Mod, tret que «{sender}» sigui a la seva llista de remitents que no s’han de moure mai.',
      plainSecond: 'Xiuxiueig simple B, del mateix remitent, així que Roll20 omet el nom.',
      publicBody:
        'Un missatge públic, enviat a tothom sense marcador. Es queda al xat, tret que marquis Include public messages from Mods a la configuració (⚙) de l’extensió.',
    },
    buttons: {
      menu: 'Menú',
      test: 'Targetes de prova',
      help: 'Ajuda',
      settings: 'Configuració',
      hideReady: 'Amaga en carregar',
      wizard: 'Assistent',
      status: 'Estat',
      note: 'Nota',
      plain: 'Xiuxiuejos simples',
      public: 'Missatge públic',
      small: 'Petita',
      large: 'Gran',
      red: 'Vermell',
      blue: 'Blau',
      confirm: 'Confirma',
      cancel: 'Cancel·la',
      startAgain: 'Torna a començar',
      refresh: 'Actualitza',
    },
    values: {
      on: 'Activat',
      off: 'Desactivat',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma de les targetes i del document d’ajuda.',
      },
      allowPlayerTest: {
        label: 'Els jugadors poden enviar targetes de prova',
        desc: 'Permet que els jugadors s’enviïn les targetes de prova a si mateixos. Si està desactivat, només ho pot fer el GM.',
      },
      showReadyMessage: {
        label: 'Mostra el missatge d’inici en carregar',
        desc: 'Xiuxiueja al GM una targeta breu amb els botons Menú, Ajuda i Configuració cada vegada que s’inicia l’API sandbox.',
      },
    },
    help: {
      menu: 'Obre el menú.',
      test: 'Obre el menú de targetes de prova.',
      testParts:
        'Envia una targeta de prova: l’assistent, la targeta d’estat, una nota, dos xiuxiuejos simples o un missatge públic.',
      set: 'Obre la configuració, o canvia’n un valor.',
      journal: 'Reconstrueix el document d’ajuda.',
      help: 'Mostra aquesta llista d’ordres.',
      handout: 'La guia completa és al document {handout}.',
    },
    journal: {
      rebuilt: 'S’ha reconstruït el document d’ajuda.',
    },
    errors: {
      gmOnly: 'Només el GM pot fer servir aquesta ordre de ModPanel.',
      playerTestOff: 'El GM no ha permès que els jugadors enviïn les targetes de prova.',
      unknownCommand: 'Ordre de ModPanel desconeguda: {command}',
      badSetting: 'No es pot posar {key} a «{value}».',
      badSettingHint: 'Obre la configuració amb !modpanel set i fes servir els botons.',
      internal: 'Alguna cosa ha fallat a ModPanel. La consola de l’API té els detalls.',
    },
    handout: {
      subtitle: 'Complement de l’extensió de navegador Mod Panel for Roll20',
      versionLabel: 'Versió',
      overview: {
        heading: 'Què és',
        body: 'Mod Panel for Roll20 és una extensió de navegador que treu les targetes de Mod (menús, preguntes, assistents i targetes d’estat) del xat i les porta a un panell lateral, de manera que el xat queda per als jugadors. Mou les targetes que un Mod hi marca, les targetes que xiuxiueja qualsevol Mod i les targetes dels remitents que llistes; els missatges públics i tota la resta es queden al xat. Una opció de la configuració també pot moure els missatges públics dels Mods.',
        unchanged:
          'Només canvia el que mostra el teu propi navegador. No s’elimina res de la partida ni del seu arxiu de xat. Sense l’extensió, o amb ella desactivada, el xat mostra cada targeta exactament com abans, així que en una mateixa taula hi pot haver jugadors que la fan servir i jugadors que no.',
      },
      install: {
        heading: 'Instal·lar l’extensió',
        stores: 'L’extensió és gratuïta. Aconsegueix-la a la botiga del teu navegador:',
        steps: [
          'Obre l’enllaç del teu navegador i instal·la l’extensió.',
          'Obre o torna a carregar la partida de Roll20.',
          'Llegeix l’avís i després fes clic a Agree and start. El panell apareix al costat del xat.',
        ],
        update: 'La botiga la manté actualitzada.',
        mod: 'Aquest Mod és opcional: l’extensió funciona sense ell. Instal·la’l per tenir les targetes de prova i aquesta guia, i perquè altres Mods puguin marcar les seves targetes mitjançant la seva API.',
      },
      using: {
        heading: 'Fer servir el panell',
        points: [
          'Cadascú instal·la l’extensió per si mateix: el GM i cada jugador veuen només les targetes que se’ls xiuxiuegen.',
          'El panell segueix el tema clar o fosc de Roll20, o pots fixar-ne un a la configuració (⚙).',
          'A la configuració, tria una finestra flotant o un panell lateral esquerre. Arrossega la finestra flotant per la barra de títol i canvia’n la mida des de la cantonada. El panell lateral esquerre se situa a la vora esquerra de la pantalla i desplaça la barra d’eines de Roll20 cap a la dreta.',
          '⧉ obre el panell en una finestra pròpia, per exemple en un segon monitor. Tanca aquesta finestra, o torna a fer clic a ⧉, per recuperar el panell.',
          'El desplegable de la part superior mostra les targetes de tots els Mods, o només les dels Mods que marquis.',
          'Els botons del panell funcionen com al xat: un clic executa l’ordre del Mod en nom teu.',
          '× en una targeta la descarta; × en la capçalera d’un Mod buida aquell Mod. – plega la finestra flotant a la barra de títol; « plega el panell lateral esquerre en una franja estreta. Les targetes noves es compten mentre està plegat.',
          'Move cards from any Mod, a la configuració (⚙), està activat d’entrada: totes les targetes que xiuxiueja un Mod passen al panell, fins i tot dels Mods que no marquen les seves targetes. A sota, llista els remitents les targetes dels quals s’han de moure sempre, i els remitents les targetes dels quals no s’han de moure mai. Marca Include public messages from Mods per moure també les targetes que els Mods envien a tothom.',
          'Desmarca Move Mod cards out of chat per tornar totes les targetes al xat d’un cop, per exemple si el suport de Roll20 et demana que desactivis les extensions.',
          'Després de recarregar, el panell es reconstrueix a partir de l’historial del xat. Les targetes enviades amb noarchive no són en aquest historial, així que desapareixen, igual que del xat.',
        ],
      },
      testing: {
        heading: 'Targetes de prova',
        intro:
          'Escriu !modpanel test, o fes clic a Targetes de prova al menú. Les targetes es xiuxiuegen a qui les demana (també als jugadors, si el GM ho permet):',
        points: [
          'Assistent: tres passos que comparteixen una clau, així que el panell només mostra el pas actual. Cancel·la l’acaba.',
          'Estat: una targeta amb clau que Actualitza substitueix al seu lloc.',
          'Nota: les notes no tenen clau, així que s’apilen.',
          'Xiuxiuejos simples: dos xiuxiuejos sense marcar d’un segon remitent, per provar l’opció de qualsevol Mod i les llistes de remitents.',
          'Missatge públic: enviat a tothom. Es queda al xat, tret que marquis Include public messages from Mods a la configuració (⚙) de l’extensió.',
        ],
      },
      authors: {
        heading: 'Per als autors de Mods',
        intro:
          'Per enviar una targeta al panell, posa un span marcador ocult en qualsevol lloc dins la targeta:',
        points: [
          'mod agrupa les teves targetes al panell. Fes servir només lletres, xifres, - i _.',
          'key és opcional. Una targeta nova amb el mateix mod i key substitueix l’anterior, així que un assistent només mostra el pas actual. Les targetes sense key s’apilen.',
          'title és opcional i es mostra a la capçalera de la targeta. No pot contenir |.',
          'Sense l’extensió, l’span és invisible, perquè Roll20 conserva els span amb display:none, així que el xat mostra la targeta com sempre.',
          'No posis mai claudàtors dobles (una tirada en línia) a l’HTML de la targeta: Roll20 els tira, i un de mal format pot penjar l’API sandbox.',
          'Un parell d’asteriscs posa el text en cursiva al xat. Envia &#42; per a un asterisc literal.',
        ],
        apiIntro:
          'Amb ModPanel instal·lat, fes servir ModPanel.tag(mod, key, title). Neteja mod i key, treu | del title, l’escapa i retorna l’span:',
        fallbackIntro:
          'Perquè el teu Mod funcioni també sense ModPanel, copia-hi aquesta funció auxiliar. Sense ModPanel escriu l’span ella mateixa, així que ajusta els valors a les regles anteriors:',
      },
      privacy: {
        heading: 'Privadesa',
        body: 'No posis secrets a les targetes. Una targeta al panell no és més privada que un xiuxiueig al xat.',
      },
      commands: {
        heading: 'Ordres',
        intro:
          'Els jugadors només poden fer servir les targetes de prova, i només si el GM ho permet. Totes les altres ordres són per al GM.',
        colCommand: 'Ordre',
        colDesc: 'Què fa',
      },
      settings: {
        heading: 'Configuració',
        intro: 'Canvia-la amb !modpanel set, o a la pàgina del Mod a la pantalla API Scripts.',
        colKey: 'Opció',
        colName: 'Nom',
        colDesc: 'Què fa',
      },
      languages: {
        heading: 'Idiomes',
        body: 'Les targetes i aquest document estan disponibles en 24 idiomes.',
        switch: 'Fes clic en un codi per canviar a aquell idioma.',
        colCode: 'Codi',
        colName: 'Idioma',
        colNative: 'Nom propi',
      },
      credits: {
        heading: 'Crèdits',
        maintainer: 'Escrit per',
      },
      footer: 'Escriu !modpanel per obrir el menú.',
    },
  };

  const TRANSLATION$l = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel 設定',
      help: 'ModPanel 指令',
      test: 'Mod Panel for Roll20 測試卡片',
      wizard: '設定精靈',
      status: '隊伍狀態',
      note: '備註',
      publicCard: '公開訊息',
      journal: '講義',
    },
    welcome: {
      body: '**ModPanel {version}** 已安裝。它是 Mod Panel for Roll20 瀏覽器擴充功能的搭配 Mod:傳送測試卡片,即可看到擴充功能將 Mod 卡片從聊天移到側邊面板。',
    },
    ready: {
      body: '**ModPanel {version}** 已就緒。',
      hint: '若要在每次 API 沙盒啟動時顯示簡短的就緒卡片,請在設定中開啟「{setting}」。',
    },
    menu: {
      body: '傳送測試卡片來試用 Mod Panel for Roll20 擴充功能,或開啟說明講義,了解它的用途以及其他 Mod 如何使用它。',
    },
    test: {
      intro: '每個按鈕會傳送一種卡片。有擴充功能時,已標記的卡片會移到面板;沒有時,則留在聊天中。',
      wizardStep: '第 {step} 步,共 {steps} 步:{text}',
      wizardSize: '選擇大小。',
      wizardColour: '選擇顏色。',
      wizardConfirm: '確認。',
      wizardKeyNote: '每一步都使用相同的鍵,因此每一步都會取代前一步。',
      wizardDone: '**完成。** 三個步驟都已完成。',
      wizardCancelled: '已取消。',
      status: '範例生命值:**{value}** / {max}(已重新整理 {count} 次)。',
      statusNote: '這張卡片有鍵,因此「重新整理」會在面板中取代它。',
      note: '備註 {count}:備註沒有鍵,因此會堆疊。',
      plainFirst:
        '一般密語 A,沒有標記。擴充功能會將它視為來自 Mod 的卡片而移到面板,除非「{sender}」在其永不移動的傳送者清單中。',
      plainSecond: '一般密語 B,來自同一位傳送者,因此 Roll20 省略了名稱。',
      publicBody:
        '一則公開訊息,沒有標記並傳送給所有人。除非你在擴充功能的設定(⚙)中勾選 Include public messages from Mods,否則它會留在聊天中。',
    },
    buttons: {
      menu: '選單',
      test: '測試卡片',
      help: '說明',
      settings: '設定',
      hideReady: '載入時隱藏',
      wizard: '精靈',
      status: '狀態',
      note: '備註',
      plain: '一般密語',
      public: '公開訊息',
      small: '小',
      large: '大',
      red: '紅',
      blue: '藍',
      confirm: '確認',
      cancel: '取消',
      startAgain: '重新開始',
      refresh: '重新整理',
    },
    values: {
      on: '開',
      off: '關',
    },
    settings: {
      language: {
        label: '語言',
        desc: '卡片與說明講義使用的語言。',
      },
      allowPlayerTest: {
        label: '玩家可傳送測試卡片',
        desc: '讓玩家將測試卡片傳送給自己。關閉時,只有 GM 可以傳送。',
      },
      showReadyMessage: {
        label: '載入時顯示就緒訊息',
        desc: '每次 API 沙盒啟動時,以密語向 GM 傳送一張附有選單、說明與設定按鈕的簡短卡片。',
      },
    },
    help: {
      menu: '開啟選單。',
      test: '開啟測試卡片選單。',
      testParts: '傳送一張測試卡片:精靈、狀態卡片、備註、兩則一般密語或一則公開訊息。',
      set: '開啟設定,或變更其中一項。',
      journal: '重建說明講義。',
      help: '顯示這份指令清單。',
      handout: '完整指南在 {handout} 講義中。',
    },
    journal: {
      rebuilt: '說明講義已重建。',
    },
    errors: {
      gmOnly: '只有 GM 可以使用這個 ModPanel 指令。',
      playerTestOff: 'GM 尚未允許玩家傳送測試卡片。',
      unknownCommand: '未知的 ModPanel 指令:{command}',
      badSetting: '無法將 {key} 設為「{value}」。',
      badSettingHint: '請用 !modpanel set 開啟設定,並使用按鈕。',
      internal: 'ModPanel 發生問題。詳細資訊請見 API 主控台。',
    },
    handout: {
      subtitle: 'Mod Panel for Roll20 瀏覽器擴充功能的搭配 Mod',
      versionLabel: '版本',
      overview: {
        heading: '簡介',
        body: 'Mod Panel for Roll20 是一個瀏覽器擴充功能,能將 Mod 卡片(選單、提示、精靈與狀態卡片)從聊天移到側邊面板,讓聊天留給玩家。它會移動 Mod 為面板標記的卡片、任何 Mod 以密語傳送的卡片,以及來自你所列傳送者的卡片;公開訊息與其他內容都留在聊天中。你也可以在設定中選擇一併移動 Mod 的公開訊息。',
        unchanged:
          '它只改變你自己瀏覽器的顯示內容。遊戲及其聊天紀錄中不會刪除任何東西。沒有擴充功能或將其關閉時,聊天會像以前一樣顯示每張卡片,因此同一桌可以混合使用與不使用的玩家。',
      },
      install: {
        heading: '安裝擴充功能',
        stores: '擴充功能是免費的。請從你瀏覽器的商店取得:',
        steps: [
          '開啟你的瀏覽器對應的連結,然後安裝擴充功能。',
          '開啟或重新載入你的 Roll20 遊戲。',
          '閱讀通知,然後按一下 Agree and start。面板會出現在聊天旁邊。',
        ],
        update: '商店會自動讓它保持在最新版本。',
        mod: '這個 Mod 是選用的:擴充功能不需要它也能運作。安裝後可取得測試卡片與這份指南,其他 Mod 也能透過它的 API 標記自己的卡片。',
      },
      using: {
        heading: '使用面板',
        points: [
          '每個人都要自行安裝擴充功能:GM 與每位玩家只會看到以密語傳給自己的卡片。',
          '面板會跟隨 Roll20 的淺色或深色主題,也可以在設定(⚙)中固定為其中一種。',
          '在設定中選擇浮動視窗或左側面板。拖曳標題列可移動浮動視窗,拖曳角落可調整大小。左側面板位於螢幕左緣,會將 Roll20 的工具列移到右側。',
          '⧉ 會在獨立視窗中開啟面板,例如放在第二個螢幕上。關閉該視窗,或再按一下 ⧉,即可讓面板回到原處。',
          '頂端的下拉式選單可顯示所有 Mod 的卡片,或只顯示你勾選的 Mod 的卡片。',
          '面板中的按鈕與聊天中的運作方式相同:按下後會以你的身分執行 Mod 指令。',
          '卡片上的 × 會關閉該卡片;Mod 標題上的 × 會清除該 Mod 的卡片。– 會將浮動視窗收合為標題列;« 會將左側面板收合為窄條。收合時會計算新卡片的數量。',
          '設定(⚙)中的 Move cards from any Mod 預設為開啟:Mod 以密語傳送的每張卡片都會移到面板,即使該 Mod 沒有標記卡片也一樣。在其下方,可列出卡片一律要移動的傳送者,以及卡片永不移動的傳送者。勾選 Include public messages from Mods,即可一併移動 Mod 傳送給所有人的卡片。',
          '取消勾選 Move Mod cards out of chat,即可一次將所有卡片放回聊天,例如 Roll20 客服要求你關閉擴充功能時。',
          '重新載入後,面板會從聊天紀錄重建。以 noarchive 傳送的卡片不在紀錄中,因此會像在聊天中一樣消失。',
        ],
      },
      testing: {
        heading: '測試卡片',
        intro:
          '輸入 !modpanel test,或在選單中按一下「測試卡片」。卡片會以密語傳給提出要求的人(若 GM 允許,也包括玩家):',
        points: [
          '精靈:三個共用同一個鍵的步驟,因此面板只顯示目前的步驟。「取消」會結束它。',
          '狀態:一張有鍵的卡片,「重新整理」會就地取代它。',
          '備註:備註沒有鍵,因此會堆疊。',
          '一般密語:來自第二位傳送者的兩則未標記密語,用來試用「任何 Mod」設定與傳送者清單。',
          '公開訊息:傳送給所有人。除非你在擴充功能的設定(⚙)中勾選 Include public messages from Mods,否則它會留在聊天中。',
        ],
      },
      authors: {
        heading: '給 Mod 作者',
        intro: '要將卡片傳送到面板,請在卡片中任意位置放入一個隱藏的標記 span:',
        points: [
          'mod 用來在面板中將你的卡片分組。只能使用字母、數字、- 與 _。',
          'key 為選用。具有相同 mod 與 key 的新卡片會取代先前的卡片,因此精靈只會顯示目前的步驟。沒有 key 的卡片會堆疊。',
          'title 為選用,會顯示在卡片的標題列。不得包含 |。',
          '沒有擴充功能時 span 是看不見的,因為 Roll20 會保留 display:none 的 span,所以聊天會照常顯示卡片。',
          '絕對不要在卡片 HTML 中放入雙層方括號(行內擲骰):Roll20 會擲它們,錯誤的擲骰可能讓 API 沙盒停止回應。',
          '在聊天中,一對星號會讓文字變成斜體。若要顯示星號本身,請傳送 &#42;。',
        ],
        apiIntro:
          '安裝 ModPanel 後,請使用 ModPanel.tag(mod, key, title)。它會清理 mod 與 key,移除 title 中的 |,進行跳脫,並傳回 span:',
        fallbackIntro:
          '為了讓你的 Mod 在沒有 ModPanel 時仍能運作,請將這個輔助函式複製到你的 Mod 中。沒有 ModPanel 時它會自行產生 span,因此請讓數值符合上述規則:',
      },
      privacy: {
        heading: '隱私',
        body: '請勿在卡片中放入秘密。面板中的卡片並不比聊天中的密語更私密。',
      },
      commands: {
        heading: '指令',
        intro: '玩家只能使用測試卡片,而且只有在 GM 允許時才行。其他所有指令都是給 GM 使用的。',
        colCommand: '指令',
        colDesc: '用途',
      },
      settings: {
        heading: '設定',
        intro: '使用 !modpanel set 變更,或在 API Scripts 畫面的 Mod 頁面中變更。',
        colKey: '設定',
        colName: '名稱',
        colDesc: '用途',
      },
      languages: {
        heading: '語言',
        body: '卡片與這份講義提供 24 種語言。',
        switch: '按一下代碼即可切換到該語言。',
        colCode: '代碼',
        colName: '語言',
        colNative: '原文名稱',
      },
      credits: {
        heading: '製作人員',
        maintainer: '作者',
      },
      footer: '輸入 !modpanel 開啟選單。',
    },
  };

  const TRANSLATION$k = {
    titles: {
      menu: 'ModPanel',
      settings: 'Nastavení ModPanel',
      help: 'Příkazy ModPanel',
      test: 'Testovací karty Mod Panel for Roll20',
      wizard: 'Průvodce nastavením',
      status: 'Stav družiny',
      note: 'Poznámka',
      publicCard: 'Veřejná zpráva',
      journal: 'Handouty',
    },
    welcome: {
      body: '**ModPanel {version}** je nainstalován. Je to doprovodný Mod k rozšíření prohlížeče Mod Panel for Roll20: pošli testovací karty a uvidíš, jak rozšíření přesouvá karty Modů z chatu do svého postranního panelu.',
    },
    ready: {
      body: '**ModPanel {version}** je připraven.',
      hint: 'Chceš-li při každém spuštění API sandboxu vidět krátkou kartu, zapni v Nastavení „{setting}“.',
    },
    menu: {
      body: 'Pošli testovací karty a vyzkoušej rozšíření Mod Panel for Roll20, nebo otevři handout Nápověda a zjisti, co dělá a jak ho mohou využít jiné Mody.',
    },
    test: {
      intro:
        'Každé tlačítko pošle jeden druh karty. S rozšířením se označené karty přesunou do jeho panelu; bez něj zůstanou v chatu.',
      wizardStep: 'Krok {step} z {steps}: {text}',
      wizardSize: 'vyber velikost.',
      wizardColour: 'vyber barvu.',
      wizardConfirm: 'potvrď.',
      wizardKeyNote: 'Všechny kroky mají stejný klíč, takže každý nahradí ten předchozí.',
      wizardDone: '**Hotovo.** Všechny tři kroky jsou dokončeny.',
      wizardCancelled: 'Zrušeno.',
      status: 'Ukázkové životy: **{value}** z {max} (obnoveno {count}×).',
      statusNote: 'Tato karta má klíč, takže ji Obnovit v panelu nahradí.',
      note: 'Poznámka {count}: poznámky nemají klíč, takže se skládají na sebe.',
      plainFirst:
        'Obyčejný šepot A, bez značky. Rozšíření ho přesune jako kartu od Modu, pokud „{sender}“ není v jeho seznamu odesílatelů, kteří se nikdy nepřesouvají.',
      plainSecond: 'Obyčejný šepot B, od stejného odesílatele, takže Roll20 jméno vynechá.',
      publicBody:
        'Veřejná zpráva poslaná všem bez značky. Zůstane v chatu, pokud v nastavení (⚙) rozšíření nezaškrtneš Include public messages from Mods.',
    },
    buttons: {
      menu: 'Nabídka',
      test: 'Testovací karty',
      help: 'Nápověda',
      settings: 'Nastavení',
      hideReady: 'Skrýt při načtení',
      wizard: 'Průvodce',
      status: 'Stav',
      note: 'Poznámka',
      plain: 'Obyčejné šepoty',
      public: 'Veřejná zpráva',
      small: 'Malá',
      large: 'Velká',
      red: 'Červená',
      blue: 'Modrá',
      confirm: 'Potvrdit',
      cancel: 'Zrušit',
      startAgain: 'Začít znovu',
      refresh: 'Obnovit',
    },
    values: {
      on: 'Zapnuto',
      off: 'Vypnuto',
    },
    settings: {
      language: {
        label: 'Jazyk',
        desc: 'Jazyk karet a handoutu Nápověda.',
      },
      allowPlayerTest: {
        label: 'Hráči mohou posílat testovací karty',
        desc: 'Hráči si mohou posílat testovací karty sami sobě. Když je vypnuto, může to jen GM.',
      },
      showReadyMessage: {
        label: 'Zobrazit úvodní zprávu při načtení',
        desc: 'Při každém spuštění API sandboxu pošle GM šepotem krátkou kartu s tlačítky Nabídka, Nápověda a Nastavení.',
      },
    },
    help: {
      menu: 'Otevře nabídku.',
      test: 'Otevře nabídku testovacích karet.',
      testParts:
        'Pošle jednu testovací kartu: průvodce, stavovou kartu, poznámku, dva obyčejné šepoty nebo veřejnou zprávu.',
      set: 'Otevře nastavení, nebo jedno změní.',
      journal: 'Znovu sestaví handout Nápověda.',
      help: 'Zobrazí tento seznam příkazů.',
      handout: 'Úplný návod je v handoutu {handout}.',
    },
    journal: {
      rebuilt: 'Handout Nápověda byl znovu sestaven.',
    },
    errors: {
      gmOnly: 'Tento příkaz ModPanel může použít jen GM.',
      playerTestOff: 'GM hráčům nepovolil posílat testovací karty.',
      unknownCommand: 'Neznámý příkaz ModPanel: {command}',
      badSetting: '{key} nelze nastavit na „{value}“.',
      badSettingHint: 'Otevři nastavení pomocí !modpanel set a použij tlačítka.',
      internal: 'V ModPanel se něco pokazilo. Podrobnosti najdeš v konzoli API.',
    },
    handout: {
      subtitle: 'Doprovodný Mod k rozšíření prohlížeče Mod Panel for Roll20',
      versionLabel: 'Verze',
      overview: {
        heading: 'Co to je',
        body: 'Mod Panel for Roll20 je rozšíření prohlížeče, které přesouvá karty Modů (nabídky, dotazy, průvodce a stavové karty) z chatu do postranního panelu, takže chat zůstane hráčům. Přesouvá karty, které pro něj nějaký Mod označí, karty, které pošeptá libovolný Mod, a karty od odesílatelů, které uvedeš; veřejné zprávy a vše ostatní zůstávají v chatu. Jedno z nastavení umí přesouvat i veřejné zprávy Modů.',
        unchanged:
          'Mění jen to, co zobrazuje tvůj vlastní prohlížeč. Ze hry ani z jejího archivu chatu se nic neodstraní. Bez rozšíření, nebo když je vypnuté, chat zobrazuje každou kartu přesně jako dřív, takže u jednoho stolu mohou být hráči, kteří ho používají, i ti, kteří ne.',
      },
      install: {
        heading: 'Instalace rozšíření',
        stores: 'Rozšíření je zdarma. Najdeš ho v obchodě svého prohlížeče:',
        steps: [
          'Otevři odkaz pro svůj prohlížeč a nainstaluj rozšíření.',
          'Otevři nebo znovu načti svou hru v Roll20.',
          'Přečti si upozornění a pak klikni na Agree and start. Panel se objeví vedle chatu.',
        ],
        update: 'Obchod ho udržuje aktuální.',
        mod: 'Tento Mod je volitelný: rozšíření funguje i bez něj. Nainstaluj ho, abys měl testovací karty a tento návod a aby jiné Mody mohly své karty označovat přes jeho API.',
      },
      using: {
        heading: 'Používání panelu',
        points: [
          'Každý si rozšíření instaluje sám: GM i každý hráč vidí jen karty, které jim byly pošeptány.',
          'Panel se řídí světlým nebo tmavým motivem Roll20, nebo si jeden z nich můžeš v nastavení (⚙) napevno zvolit.',
          'V nastavení si vyber plovoucí okno, nebo levý postranní panel. Plovoucí okno přetáhneš za záhlaví a jeho velikost změníš za roh. Levý postranní panel je u levého okraje obrazovky a posune panel nástrojů Roll20 doprava.',
          '⧉ otevře panel ve vlastním okně, například na druhém monitoru. Panel vrátíš zavřením tohoto okna nebo dalším kliknutím na ⧉.',
          'Rozbalovací nabídka nahoře ukazuje karty všech Modů, nebo jen těch, které zaškrtneš.',
          'Tlačítka v panelu fungují stejně jako v chatu: kliknutí spustí příkaz Modu tvým jménem.',
          '× na kartě ji zavře; × v záhlaví Modu vyčistí daný Mod. – sbalí plovoucí okno do záhlaví; « sbalí levý postranní panel do úzkého pruhu. Dokud je sbalený, nové karty se počítají.',
          'Move cards from any Mod v nastavení (⚙) je zpočátku zapnuté: každá karta, kterou Mod pošeptá, se přesune do panelu, i od Modů, které své karty neoznačují. Pod ním uveď odesílatele, jejichž karty se mají přesouvat vždy, a odesílatele, jejichž karty se nemají přesouvat nikdy. Zaškrtni Include public messages from Mods, aby se přesouvaly i karty, které Mody posílají všem.',
          'Zruš zaškrtnutí Move Mod cards out of chat a všechny karty se najednou vrátí do chatu, například když tě podpora Roll20 požádá o vypnutí rozšíření.',
          'Po znovunačtení se panel sestaví z historie chatu. Karty poslané s noarchive v této historii nejsou, takže zmizí, stejně jako z chatu.',
        ],
      },
      testing: {
        heading: 'Testovací karty',
        intro:
          'Napiš !modpanel test, nebo klikni v nabídce na Testovací karty. Karty se pošeptají tomu, kdo o ně požádá (i hráčům, pokud to GM povolí):',
        points: [
          'Průvodce: tři kroky se společným klíčem, takže panel ukazuje jen aktuální krok. Zrušit ho ukončí.',
          'Stav: karta s klíčem, kterou Obnovit nahradí na místě.',
          'Poznámka: poznámky nemají klíč, takže se skládají na sebe.',
          'Obyčejné šepoty: dva neoznačené šepoty od druhého odesílatele, na vyzkoušení nastavení pro libovolný Mod a seznamů odesílatelů.',
          'Veřejná zpráva: poslaná všem. Zůstane v chatu, pokud v nastavení (⚙) rozšíření nezaškrtneš Include public messages from Mods.',
        ],
      },
      authors: {
        heading: 'Pro autory Modů',
        intro: 'Chceš-li poslat kartu do panelu, vlož kamkoli do karty skrytý značkovací span:',
        points: [
          'mod seskupuje tvé karty v panelu. Používej jen písmena, číslice, - a _.',
          'key je volitelný. Nová karta se stejným mod a key nahradí tu předchozí, takže průvodce ukazuje jen aktuální krok. Karty bez key se skládají na sebe.',
          'title je volitelný a zobrazí se v záhlaví karty. Nesmí obsahovat |.',
          'Bez rozšíření je span neviditelný, protože Roll20 zachovává spany s display:none, takže chat zobrazí kartu jako obvykle.',
          'Nikdy do HTML karty nedávej dvojité hranaté závorky (vložený hod): Roll20 je hodí a chybný hod může zablokovat API sandbox.',
          'Dvojice hvězdiček v chatu udělá z textu kurzívu. Pro doslovnou hvězdičku pošli &#42;.',
        ],
        apiIntro:
          'S nainstalovaným ModPanel použij ModPanel.tag(mod, key, title). Vyčistí mod a key, odstraní | z title, escapuje ho a vrátí span:',
        fallbackIntro:
          'Aby tvůj Mod fungoval i bez ModPanel, zkopíruj do něj tuto pomocnou funkci. Bez ModPanel zapíše span sama, takže dodržuj u hodnot výše uvedená pravidla:',
      },
      privacy: {
        heading: 'Soukromí',
        body: 'Nedávej do karet tajemství. Karta v panelu není o nic soukromější než šepot v chatu.',
      },
      commands: {
        heading: 'Příkazy',
        intro:
          'Hráči mohou používat jen testovací karty, a to jen tehdy, když to GM povolí. Všechny ostatní příkazy jsou pro GM.',
        colCommand: 'Příkaz',
        colDesc: 'Co dělá',
      },
      settings: {
        heading: 'Nastavení',
        intro: 'Měň je pomocí !modpanel set, nebo na stránce Modu na obrazovce API Scripts.',
        colKey: 'Nastavení',
        colName: 'Název',
        colDesc: 'Co dělá',
      },
      languages: {
        heading: 'Jazyky',
        body: 'Karty i tento handout jsou k dispozici ve 24 jazycích.',
        switch: 'Kliknutím na kód přepneš na daný jazyk.',
        colCode: 'Kód',
        colName: 'Jazyk',
        colNative: 'Původní název',
      },
      credits: {
        heading: 'Autoři',
        maintainer: 'Napsal',
      },
      footer: 'Napiš !modpanel pro nabídku.',
    },
  };

  const TRANSLATION$j = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel-indstillinger',
      help: 'ModPanel-kommandoer',
      test: 'Mod Panel for Roll20-testkort',
      wizard: 'Opsætningsguide',
      status: 'Gruppestatus',
      note: 'Note',
      publicCard: 'Offentlig besked',
      journal: 'Handouts',
    },
    welcome: {
      body: '**ModPanel {version}** er installeret. Det er ledsageren til browserudvidelsen Mod Panel for Roll20: send testkortene for at se udvidelsen flytte Mod-kort fra chatten over i sit sidepanel.',
    },
    ready: {
      body: '**ModPanel {version}** er klar.',
      hint: 'Slå ”{setting}” til under Indstillinger for at se et kort klarkort, hver gang API sandbox starter.',
    },
    menu: {
      body: 'Send testkort for at prøve Mod Panel for Roll20-udvidelsen, eller åbn Hjælp-handoutet for at se, hvad den gør, og hvordan andre Mods kan bruge den.',
    },
    test: {
      intro:
        'Hver knap sender en slags kort. Med udvidelsen flyttes markerede kort til dens panel; uden den bliver de i chatten.',
      wizardStep: 'Trin {step} af {steps}: {text}',
      wizardSize: 'vælg en størrelse.',
      wizardColour: 'vælg en farve.',
      wizardConfirm: 'bekræft.',
      wizardKeyNote: 'Alle trin har samme nøgle, så hvert trin erstatter det forrige.',
      wizardDone: '**Færdig.** Alle tre trin er gennemført.',
      wizardCancelled: 'Annulleret.',
      status: 'Eksempel på hit points: **{value}** af {max} (opdateret {count} gange).',
      statusNote: 'Dette kort har en nøgle, så Opdater erstatter det i panelet.',
      note: 'Note {count}: noter har ingen nøgle, så de lægges oven på hinanden.',
      plainFirst:
        'Almindelig hvisken A, uden markør. Udvidelsen flytter den som et kort fra en Mod, medmindre ”{sender}” står på dens liste over afsendere, der aldrig skal flyttes.',
      plainSecond: 'Almindelig hvisken B, fra samme afsender, så Roll20 udelader navnet.',
      publicBody:
        'En offentlig besked, sendt til alle uden markør. Den bliver i chatten, medmindre du sætter flueben ved Include public messages from Mods i udvidelsens indstillinger (⚙).',
    },
    buttons: {
      menu: 'Menu',
      test: 'Testkort',
      help: 'Hjælp',
      settings: 'Indstillinger',
      hideReady: 'Skjul ved start',
      wizard: 'Guide',
      status: 'Status',
      note: 'Note',
      plain: 'Almindelig hvisken',
      public: 'Offentlig besked',
      small: 'Lille',
      large: 'Stor',
      red: 'Rød',
      blue: 'Blå',
      confirm: 'Bekræft',
      cancel: 'Annuller',
      startAgain: 'Start forfra',
      refresh: 'Opdater',
    },
    values: {
      on: 'Til',
      off: 'Fra',
    },
    settings: {
      language: {
        label: 'Sprog',
        desc: 'Sprog for kortene og Hjælp-handoutet.',
      },
      allowPlayerTest: {
        label: 'Spillere må sende testkort',
        desc: 'Lad spillere sende testkortene til sig selv. Når det er slået fra, kan kun GM’en.',
      },
      showReadyMessage: {
        label: 'Vis klarbeskeden ved start',
        desc: 'Hvisk et kort kort med knapperne Menu, Hjælp og Indstillinger til GM’en, hver gang API sandbox starter.',
      },
    },
    help: {
      menu: 'Åbn menuen.',
      test: 'Åbn testkortmenuen.',
      testParts:
        'Send ét testkort: guiden, statuskortet, en note, to almindelige hviskener eller en offentlig besked.',
      set: 'Åbn indstillingerne, eller ændr én.',
      journal: 'Genopbyg Hjælp-handoutet.',
      help: 'Vis denne kommandoliste.',
      handout: 'Den fulde vejledning står i handoutet {handout}.',
    },
    journal: {
      rebuilt: 'Hjælp-handoutet er genopbygget.',
    },
    errors: {
      gmOnly: 'Kun GM’en kan bruge den ModPanel-kommando.',
      playerTestOff: 'GM’en har ikke tilladt spillere at sende testkortene.',
      unknownCommand: 'Ukendt ModPanel-kommando: {command}',
      badSetting: 'Kan ikke sætte {key} til ”{value}”.',
      badSettingHint: 'Åbn indstillingerne med !modpanel set, og brug knapperne.',
      internal: 'Noget gik galt i ModPanel. API-konsollen har detaljerne.',
    },
    handout: {
      subtitle: 'Ledsager til browserudvidelsen Mod Panel for Roll20',
      versionLabel: 'Version',
      overview: {
        heading: 'Hvad det er',
        body: 'Mod Panel for Roll20 er en browserudvidelse, der flytter Mod-kort (menuer, spørgsmål, guider og statuskort) ud af chatten og over i et sidepanel, så chatten er fri til spillerne. Den flytter kort, som en Mod markerer til den, kort, som enhver Mod hvisker, og kort fra afsendere, du har på listen; offentlige beskeder og alt andet bliver i chatten. En indstilling kan også flytte Mods’ offentlige beskeder.',
        unchanged:
          'Den ændrer kun, hvad din egen browser viser. Intet fjernes fra spillet eller dets chatarkiv. Uden udvidelsen, eller når den er slået fra, viser chatten hvert kort præcis som før, så ved samme bord kan spillere, der bruger den, og spillere, der ikke gør, sagtens blandes.',
      },
      install: {
        heading: 'Installation af udvidelsen',
        stores: 'Udvidelsen er gratis. Hent den i din browsers butik:',
        steps: [
          'Åbn linket til din browser, og installer udvidelsen.',
          'Åbn eller genindlæs dit Roll20-spil.',
          'Læs meddelelsen, og klik derefter på Agree and start. Panelet vises ved siden af chatten.',
        ],
        update: 'Butikken holder den opdateret.',
        mod: 'Denne Mod er valgfri: udvidelsen virker uden den. Installer den for at få testkortene og denne vejledning, og så andre Mods kan markere deres kort via dens API.',
      },
      using: {
        heading: 'Brug af panelet',
        points: [
          'Alle installerer udvidelsen selv: GM’en og hver spiller ser kun de kort, der hviskes til dem.',
          'Panelet følger Roll20s lyse eller mørke tema, eller du kan låse det til et af dem i indstillingerne (⚙).',
          'Vælg et flydende vindue eller et sidepanel til venstre i indstillingerne. Træk det flydende vindue i titellinjen, og ændr størrelsen fra hjørnet. Sidepanelet ligger ved skærmens venstre kant og flytter Roll20s værktøjslinje mod højre.',
          '⧉ åbner panelet i sit eget vindue, for eksempel på en ekstra skærm. Luk vinduet, eller klik på ⧉ igen, for at få panelet tilbage.',
          'Rullelisten øverst viser kort fra alle Mods eller kun fra de Mods, du sætter flueben ved.',
          'Knapper i panelet virker som i chatten: et klik kører Mod-kommandoen som dig.',
          '× på et kort lukker det; × på en Mod-overskrift rydder den Mod. – klapper det flydende vindue sammen til titellinjen; « klapper sidepanelet sammen til en smal stribe. Nye kort tælles, mens det er klappet sammen.',
          'Move cards from any Mod i indstillingerne (⚙) er slået til fra start: hvert kort, som en Mod hvisker, flyttes til panelet, også fra Mods, der ikke markerer deres kort. Under den kan du angive afsendere, hvis kort altid skal flyttes, og afsendere, hvis kort aldrig skal flyttes. Sæt flueben ved Include public messages from Mods for også at flytte de kort, som Mods sender til alle.',
          'Fjern fluebenet ved Move Mod cards out of chat for at sende alle kort tilbage til chatten på én gang, fx hvis Roll20-support beder dig slå udvidelser fra.',
          'Efter en genindlæsning genopbygges panelet fra chathistorikken. Kort sendt med noarchive er ikke i den historik, så de er væk, ligesom fra chatten.',
        ],
      },
      testing: {
        heading: 'Testkort',
        intro:
          'Skriv !modpanel test, eller klik på Testkort i menuen. Kortene hviskes til den, der beder om dem (også spillere, når GM’en tillader det):',
        points: [
          'Guide: tre trin, der deler én nøgle, så panelet kun viser det aktuelle trin. Annuller afslutter den.',
          'Status: et kort med en nøgle, som Opdater erstatter på stedet.',
          'Note: noter har ingen nøgle, så de lægges oven på hinanden.',
          'Almindelig hvisken: to umarkerede hviskener fra en anden afsender, til at prøve indstillingen for enhver Mod og afsenderlisterne.',
          'Offentlig besked: sendt til alle. Den bliver i chatten, medmindre du sætter flueben ved Include public messages from Mods i udvidelsens indstillinger (⚙).',
        ],
      },
      authors: {
        heading: 'Til Mod-forfattere',
        intro:
          'For at sende et kort til panelet skal du sætte et skjult markør-span et vilkårligt sted i kortet:',
        points: [
          'mod grupperer dine kort i panelet. Brug kun bogstaver, cifre, - og _.',
          'key er valgfri. Et nyt kort med samme mod og key erstatter det tidligere, så en guide kun viser sit aktuelle trin. Kort uden key lægges oven på hinanden.',
          'title er valgfri og vises i kortets overskrift. Den må ikke indeholde |.',
          'Uden udvidelsen er span’et usynligt, fordi Roll20 bevarer display:none-spans, så chatten viser kortet som normalt.',
          'Sæt aldrig dobbelte firkantede parenteser (et inline-slag) i kortets HTML: Roll20 slår dem, og et forkert et kan få API sandbox til at hænge.',
          'Et par stjerner gør tekst kursiv i chatten. Send &#42; for en bogstavelig stjerne.',
        ],
        apiIntro:
          'Med ModPanel installeret skal du bruge ModPanel.tag(mod, key, title). Den renser mod og key, fjerner | fra title, escaper den og returnerer span’et:',
        fallbackIntro:
          'Så din Mod stadig virker uden ModPanel, kan du kopiere denne hjælpefunktion ind i den. Uden ModPanel skriver den selv span’et, så hold værdierne inden for reglerne ovenfor:',
      },
      privacy: {
        heading: 'Privatliv',
        body: 'Læg ikke hemmeligheder i kort. Et kort i panelet er ikke mere privat end en hvisken i chatten.',
      },
      commands: {
        heading: 'Kommandoer',
        intro:
          'Spillere kan kun bruge testkortene, og kun når GM’en tillader det. Alle andre kommandoer er til GM’en.',
        colCommand: 'Kommando',
        colDesc: 'Hvad den gør',
      },
      settings: {
        heading: 'Indstillinger',
        intro: 'Skift dem med !modpanel set, eller på Mod-siden i API Scripts-skærmen.',
        colKey: 'Indstilling',
        colName: 'Navn',
        colDesc: 'Hvad den gør',
      },
      languages: {
        heading: 'Sprog',
        body: 'Kortene og dette handout findes på 24 sprog.',
        switch: 'Klik på en kode for at skifte til det sprog.',
        colCode: 'Kode',
        colName: 'Sprog',
        colNative: 'Eget navn',
      },
      credits: {
        heading: 'Tak til',
        maintainer: 'Skrevet af',
      },
      footer: 'Skriv !modpanel for at få menuen.',
    },
  };

  const TRANSLATION$i = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel-instellingen',
      help: 'ModPanel-commando’s',
      test: 'Mod Panel for Roll20-testkaarten',
      wizard: 'Installatiewizard',
      status: 'Groepsstatus',
      note: 'Notitie',
      publicCard: 'Openbaar bericht',
      journal: 'Handouts',
    },
    welcome: {
      body: '**ModPanel {version}** is geïnstalleerd. Het is de metgezel van de browserextensie Mod Panel for Roll20: stuur de testkaarten om te zien hoe de extensie Mod-kaarten uit de chat naar het zijpaneel verplaatst.',
    },
    ready: {
      body: '**ModPanel {version}** is klaar.',
      hint: 'Zet “{setting}” aan in Instellingen om elke keer dat de API sandbox start een korte kaart te zien.',
    },
    menu: {
      body: 'Stuur testkaarten om de Mod Panel for Roll20-extensie uit te proberen, of open de Help-handout om te lezen wat ze doet en hoe andere Mods ze kunnen gebruiken.',
    },
    test: {
      intro:
        'Elke knop stuurt een soort kaart. Met de extensie gaan gemarkeerde kaarten naar het paneel; zonder de extensie blijven ze in de chat.',
      wizardStep: 'Stap {step} van {steps}: {text}',
      wizardSize: 'kies een grootte.',
      wizardColour: 'kies een kleur.',
      wizardConfirm: 'bevestig.',
      wizardKeyNote: 'Elke stap heeft dezelfde sleutel, dus elke stap vervangt de vorige.',
      wizardDone: '**Klaar.** Alle drie de stappen zijn afgerond.',
      wizardCancelled: 'Geannuleerd.',
      status: 'Voorbeeld-hitpoints: **{value}** van {max} ({count} keer vernieuwd).',
      statusNote: 'Deze kaart heeft een sleutel, dus Vernieuwen vervangt hem in het paneel.',
      note: 'Notitie {count}: notities hebben geen sleutel, dus ze stapelen zich op.',
      plainFirst:
        'Gewone fluistering A, zonder markering. De extensie verplaatst deze als kaart van een Mod, tenzij “{sender}” in haar lijst staat van afzenders die nooit verplaatst worden.',
      plainSecond: 'Gewone fluistering B, van dezelfde afzender, dus Roll20 laat de naam weg.',
      publicBody:
        'Een openbaar bericht, zonder markering naar iedereen gestuurd. Het blijft in de chat, tenzij je Include public messages from Mods aanvinkt in de instellingen (⚙) van de extensie.',
    },
    buttons: {
      menu: 'Menu',
      test: 'Testkaarten',
      help: 'Help',
      settings: 'Instellingen',
      hideReady: 'Verbergen bij laden',
      wizard: 'Wizard',
      status: 'Status',
      note: 'Notitie',
      plain: 'Gewone fluisteringen',
      public: 'Openbaar bericht',
      small: 'Klein',
      large: 'Groot',
      red: 'Rood',
      blue: 'Blauw',
      confirm: 'Bevestigen',
      cancel: 'Annuleren',
      startAgain: 'Opnieuw beginnen',
      refresh: 'Vernieuwen',
    },
    values: {
      on: 'Aan',
      off: 'Uit',
    },
    settings: {
      language: {
        label: 'Taal',
        desc: 'Taal voor de kaarten en de Help-handout.',
      },
      allowPlayerTest: {
        label: 'Spelers mogen testkaarten sturen',
        desc: 'Laat spelers de testkaarten naar zichzelf sturen. Als dit uit staat, kan alleen de GM dat.',
      },
      showReadyMessage: {
        label: 'Startbericht tonen bij laden',
        desc: 'Fluister de GM elke keer dat de API sandbox start een korte kaart met de knoppen Menu, Help en Instellingen.',
      },
    },
    help: {
      menu: 'Open het menu.',
      test: 'Open het menu met testkaarten.',
      testParts:
        'Stuur één testkaart: de wizard, de statuskaart, een notitie, twee gewone fluisteringen of een openbaar bericht.',
      set: 'Open de instellingen, of wijzig er één.',
      journal: 'Bouw de Help-handout opnieuw op.',
      help: 'Toon deze lijst met commando’s.',
      handout: 'De volledige handleiding staat in de handout {handout}.',
    },
    journal: {
      rebuilt: 'De Help-handout is opnieuw opgebouwd.',
    },
    errors: {
      gmOnly: 'Alleen de GM kan dat ModPanel-commando gebruiken.',
      playerTestOff: 'De GM heeft spelers niet toegestaan de testkaarten te sturen.',
      unknownCommand: 'Onbekend ModPanel-commando: {command}',
      badSetting: 'Kan {key} niet op “{value}” zetten.',
      badSettingHint: 'Open de instellingen met !modpanel set en gebruik de knoppen.',
      internal: 'Er ging iets mis in ModPanel. De API-console heeft de details.',
    },
    handout: {
      subtitle: 'Metgezel van de browserextensie Mod Panel for Roll20',
      versionLabel: 'Versie',
      overview: {
        heading: 'Wat het is',
        body: 'Mod Panel for Roll20 is een browserextensie die Mod-kaarten (menu’s, vragen, wizards en statuskaarten) uit de chat naar een zijpaneel verplaatst, zodat de chat vrij blijft voor de spelers. Ze verplaatst kaarten die een Mod ervoor markeert, kaarten die een Mod fluistert en kaarten van afzenders die je opgeeft; openbare berichten en al het andere blijven in de chat. Met een instelling kun je ook openbare berichten van Mods verplaatsen.',
        unchanged:
          'Het verandert alleen wat je eigen browser toont. Er wordt niets uit het spel of het chatarchief verwijderd. Zonder de extensie, of als die uitgeschakeld is, toont de chat elke kaart precies zoals voorheen, dus aan één tafel kunnen spelers met en zonder de extensie gewoon samen spelen.',
      },
      install: {
        heading: 'De extensie installeren',
        stores: 'De extensie is gratis. Je vindt haar in de winkel van je browser:',
        steps: [
          'Open de link voor je browser en installeer de extensie.',
          'Open of herlaad je Roll20-spel.',
          'Lees de melding en klik daarna op Agree and start. Het paneel verschijnt naast de chat.',
        ],
        update: 'De winkel houdt haar up-to-date.',
        mod: 'Deze Mod is optioneel: de extensie werkt ook zonder. Installeer hem voor de testkaarten en deze handleiding, en zodat andere Mods hun kaarten via zijn API kunnen markeren.',
      },
      using: {
        heading: 'Het paneel gebruiken',
        points: [
          'Iedereen installeert de extensie zelf: de GM en elke speler zien alleen de kaarten die naar hen gefluisterd worden.',
          'Het paneel volgt het lichte of donkere thema van Roll20, of je zet het in de instellingen (⚙) vast op een van de twee.',
          'Kies in de instellingen een zwevend venster of een zijpaneel links. Versleep het zwevende venster aan de titelbalk en wijzig de grootte vanaf de hoek. Het zijpaneel staat aan de linkerrand van het scherm en schuift de werkbalk van Roll20 naar rechts.',
          '⧉ opent het paneel in een eigen venster, bijvoorbeeld op een tweede scherm. Sluit dat venster, of klik nogmaals op ⧉, om het paneel terug te halen.',
          'De keuzelijst bovenaan toont kaarten van alle Mods, of alleen van de Mods die je aanvinkt.',
          'Knoppen in het paneel werken zoals in de chat: een klik voert het Mod-commando uit als jou.',
          '× op een kaart sluit die; × op een Mod-kop wist die Mod. – klapt het zwevende venster in tot de titelbalk; « klapt het zijpaneel links in tot een smalle strook. Nieuwe kaarten worden geteld zolang het is ingeklapt.',
          'Move cards from any Mod staat in de instellingen (⚙) standaard aan: elke kaart die een Mod fluistert, gaat naar het paneel, ook van Mods die hun kaarten niet markeren. Geef daaronder de afzenders op van wie de kaarten altijd verplaatst moeten worden, en de afzenders van wie de kaarten nooit verplaatst mogen worden. Vink Include public messages from Mods aan om ook de kaarten te verplaatsen die Mods naar iedereen sturen.',
          'Vink Move Mod cards out of chat uit om alle kaarten in één keer terug in de chat te zetten, bijvoorbeeld als Roll20-support je vraagt extensies uit te zetten.',
          'Na herladen bouwt het paneel zich opnieuw op uit de chatgeschiedenis. Kaarten die met noarchive zijn gestuurd staan niet in die geschiedenis, dus die zijn weg, net als uit de chat.',
        ],
      },
      testing: {
        heading: 'Testkaarten',
        intro:
          'Typ !modpanel test, of klik op Testkaarten in het menu. De kaarten worden gefluisterd naar wie erom vraagt (ook spelers, als de GM dat toestaat):',
        points: [
          'Wizard: drie stappen met één gedeelde sleutel, dus het paneel toont alleen de huidige stap. Annuleren beëindigt hem.',
          'Status: een kaart met een sleutel die Vernieuwen ter plekke vervangt.',
          'Notitie: notities hebben geen sleutel, dus ze stapelen zich op.',
          'Gewone fluisteringen: twee ongemarkeerde fluisteringen van een tweede afzender, om de instelling voor fluisteringen van elke Mod en de afzenderlijsten uit te proberen.',
          'Openbaar bericht: naar iedereen gestuurd. Het blijft in de chat, tenzij je Include public messages from Mods aanvinkt in de instellingen (⚙) van de extensie.',
        ],
      },
      authors: {
        heading: 'Voor Mod-auteurs',
        intro:
          'Om een kaart naar het paneel te sturen, zet je ergens in de kaart een verborgen markeer-span:',
        points: [
          'mod groepeert je kaarten in het paneel. Gebruik alleen letters, cijfers, - en _.',
          'key is optioneel. Een nieuwe kaart met dezelfde mod en key vervangt de vorige, dus een wizard toont alleen zijn huidige stap. Kaarten zonder key stapelen zich op.',
          'title is optioneel en wordt in de kop van de kaart getoond. Hij mag geen | bevatten.',
          'Zonder de extensie is de span onzichtbaar, omdat Roll20 spans met display:none behoudt, dus de chat toont de kaart zoals gewoonlijk.',
          'Zet nooit dubbele vierkante haken (een inline-worp) in kaart-HTML: Roll20 gooit ze, en een foute kan de API sandbox laten vastlopen.',
          'Een paar sterretjes maakt tekst cursief in de chat. Stuur &#42; voor een letterlijk sterretje.',
        ],
        apiIntro:
          'Met ModPanel geïnstalleerd gebruik je ModPanel.tag(mod, key, title). Die schoont mod en key op, haalt | uit de title, escapet hem en geeft de span terug:',
        fallbackIntro:
          'Kopieer deze hulpfunctie in je Mod zodat hij ook zonder ModPanel werkt. Zonder ModPanel schrijft hij de span zelf, dus houd de waarden aan de regels hierboven:',
      },
      privacy: {
        heading: 'Privacy',
        body: 'Zet geen geheimen in kaarten. Een kaart in het paneel is niet méér privé dan een fluistering in de chat.',
      },
      commands: {
        heading: 'Commando’s',
        intro:
          'Spelers kunnen alleen de testkaarten gebruiken, en alleen als de GM dat toestaat. Alle andere commando’s zijn voor de GM.',
        colCommand: 'Commando',
        colDesc: 'Wat het doet',
      },
      settings: {
        heading: 'Instellingen',
        intro: 'Wijzig ze met !modpanel set, of op de Mod-pagina in het scherm API Scripts.',
        colKey: 'Instelling',
        colName: 'Naam',
        colDesc: 'Wat het doet',
      },
      languages: {
        heading: 'Talen',
        body: 'De kaarten en deze handout zijn beschikbaar in 24 talen.',
        switch: 'Klik op een code om naar die taal over te schakelen.',
        colCode: 'Code',
        colName: 'Taal',
        colNative: 'Eigen naam',
      },
      credits: {
        heading: 'Met dank aan',
        maintainer: 'Geschreven door',
      },
      footer: 'Typ !modpanel voor het menu.',
    },
  };

  const TRANSLATION$h = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel Settings',
      help: 'ModPanel Commands',
      test: 'Mod Panel for Roll20 Test Cards',
      wizard: 'Set-up wizard',
      status: 'Party status',
      note: 'Note',
      publicCard: 'Public message',
      journal: 'Handouts',
    },
    welcome: {
      body: '**ModPanel {version}** is installed. It is the companion to the Mod Panel for Roll20 browser extension: send the test cards to see the extension move Mod cards from chat into its side panel.',
    },
    ready: {
      body: '**ModPanel {version}** is ready.',
      hint: 'To see a short ready card each time the API sandbox starts, turn on "{setting}" in Settings.',
    },
    menu: {
      body: 'Send test cards to try the Mod Panel for Roll20 extension, or open the Help handout to learn what it does and how other Mods can use it.',
    },
    test: {
      intro:
        'Each button sends a kind of card. With the extension, marked cards move to its panel; without it, they stay in chat.',
      wizardStep: 'Step {step} of {steps}: {text}',
      wizardSize: 'pick a size.',
      wizardColour: 'pick a colour.',
      wizardConfirm: 'confirm.',
      wizardKeyNote: 'Every step has the same key, so each one replaces the one before.',
      wizardDone: '**Done.** All three steps are finished.',
      wizardCancelled: 'Cancelled.',
      status: 'Example hit points: **{value}** of {max} (refreshed {count} times).',
      statusNote: 'This card has a key, so Refresh replaces it in the panel.',
      note: 'Note {count}: notes have no key, so they stack.',
      plainFirst:
        'Plain whisper A, with no marker. The extension moves it as a card from a Mod, unless "{sender}" is in its list of senders never to move.',
      plainSecond: 'Plain whisper B, from the same sender, so Roll20 leaves out the name.',
      publicBody:
        "A public message, sent to everyone with no marker. It stays in chat, unless you tick Include public messages from Mods in the extension's settings (⚙).",
    },
    buttons: {
      menu: 'Menu',
      test: 'Test cards',
      help: 'Help',
      settings: 'Settings',
      hideReady: 'Hide at load',
      wizard: 'Wizard',
      status: 'Status',
      note: 'Note',
      plain: 'Plain whispers',
      public: 'Public message',
      small: 'Small',
      large: 'Large',
      red: 'Red',
      blue: 'Blue',
      confirm: 'Confirm',
      cancel: 'Cancel',
      startAgain: 'Start again',
      refresh: 'Refresh',
    },
    values: {
      on: 'On',
      off: 'Off',
    },
    settings: {
      language: {
        label: 'Language',
        desc: 'Language for the cards and the Help handout.',
      },
      allowPlayerTest: {
        label: 'Players may send test cards',
        desc: 'Let players send the test cards to themselves. When off, only the GM can.',
      },
      showReadyMessage: {
        label: 'Show the ready message at load',
        desc: 'Whisper the GM a short card with Menu, Help and Settings buttons each time the API sandbox starts.',
      },
    },
    help: {
      menu: 'Open the menu.',
      test: 'Open the test cards menu.',
      testParts:
        'Send one test card: the wizard, the status card, a note, two plain whispers or a public message.',
      set: 'Open the settings, or change one.',
      journal: 'Rebuild the Help handout.',
      help: 'Show this command list.',
      handout: 'The full guide is in the {handout} handout.',
    },
    journal: {
      rebuilt: 'The Help handout has been rebuilt.',
    },
    errors: {
      gmOnly: 'Only the GM can use that ModPanel command.',
      playerTestOff: 'The GM has not allowed players to send the test cards.',
      unknownCommand: 'Unknown ModPanel command: {command}',
      badSetting: 'Cannot set {key} to "{value}".',
      badSettingHint: 'Open the settings with !modpanel set and use the buttons.',
      internal: 'Something went wrong in ModPanel. The API console has the details.',
    },
    handout: {
      subtitle: 'Companion to the Mod Panel for Roll20 browser extension',
      versionLabel: 'Version',
      overview: {
        heading: 'What It Is',
        body: "Mod Panel for Roll20 is a browser extension that moves Mod cards (menus, prompts, wizards and status cards) out of the chat into a side panel, so the chat is left for the players. It moves cards a Mod marks for it, cards whispered by any Mod, and cards from senders you list; public messages and everything else stay in chat. A setting can move Mods' public messages too.",
        unchanged:
          'It changes only what your own browser shows. Nothing is removed from the game or its chat archive. Without the extension, or with it switched off, the chat shows every card exactly as before, so a table can mix players who use it with players who do not.',
      },
      install: {
        heading: 'Installing the Extension',
        stores: "The extension is free. Get it from your browser's store:",
        steps: [
          'Open the link for your browser and install the extension.',
          'Open or reload your Roll20 game.',
          'Read the notice, then click Agree and start. The panel appears beside the chat.',
        ],
        update: 'The store keeps it up to date.',
        mod: 'This Mod is optional: the extension works without it. Install it to get the test cards and this guide, and so other Mods can mark their cards through its API.',
      },
      using: {
        heading: 'Using the Panel',
        points: [
          'Everyone installs the extension for themselves: the GM and each player see only the cards whispered to them.',
          "The panel follows Roll20's light or dark theme, or you can fix it to either one in its settings (⚙).",
          "In the settings, choose a floating window or a left side panel. Drag the floating window by its title bar and resize it from its corner. The left side panel sits at the left edge of the screen and moves Roll20's toolbar to the right.",
          '⧉ opens the panel in its own window, for example on a second monitor. Close that window, or click ⧉ again, to bring the panel back.',
          'The drop-down at the top shows cards from every Mod, or only from the Mods you tick.',
          'Buttons in the panel work as they do in chat: a click runs the Mod command as you.',
          '× on a card dismisses it; × on a Mod heading clears that Mod. – collapses the floating window to its title bar; « collapses the left side panel to a narrow strip. New cards are counted while it is collapsed.',
          'Move cards from any Mod, in the settings (⚙), is on at first: every card a Mod whispers moves to the panel, even from Mods that do not mark their cards. Below it, list senders whose cards should always move, and senders whose cards should never move. Tick Include public messages from Mods to move the cards Mods send to everyone too.',
          'Untick Move Mod cards out of chat to put every card back into chat at once, for example if Roll20 support asks you to switch extensions off.',
          'After a reload, the panel rebuilds from the chat history. Cards sent with noarchive are not in that history, so they are gone, as they are from chat.',
        ],
      },
      testing: {
        heading: 'Test Cards',
        intro:
          'Type !modpanel test, or click Test cards in the menu. The cards are whispered to whoever asks (players too, when the GM allows it):',
        points: [
          'Wizard: three steps that share one key, so the panel shows only the current step. Cancel ends it.',
          'Status: a card with a key that Refresh replaces in place.',
          'Note: notes have no key, so they stack.',
          'Plain whispers: two unmarked whispers from a second sender, for trying the any-Mod setting and the sender lists.',
          "Public message: sent to everyone. It stays in chat, unless you tick Include public messages from Mods in the extension's settings (⚙).",
        ],
      },
      authors: {
        heading: 'For Mod Authors',
        intro: 'To send a card to the panel, put a hidden marker span anywhere inside the card:',
        points: [
          'mod groups your cards in the panel. Use letters, digits, - and _ only.',
          'key is optional. A new card with the same mod and key replaces the earlier one, so a wizard shows only its current step. Cards without a key stack.',
          "title is optional and shown in the card's header. It must not contain |.",
          'Without the extension the span is invisible, because Roll20 keeps display:none spans, so the chat shows the card as usual.',
          'Never put double square brackets (an inline roll) in card HTML: Roll20 rolls them, and a bad one can hang the API sandbox.',
          'A pair of asterisks turns text into italics in chat. Send &#42; for a literal asterisk.',
        ],
        apiIntro:
          'With ModPanel installed, use ModPanel.tag(mod, key, title). It cleans mod and key, removes | from the title, escapes it, and returns the span:',
        fallbackIntro:
          'So your Mod still works without ModPanel, copy this helper into it. Without ModPanel it writes the span itself, so keep the values to the rules above:',
      },
      privacy: {
        heading: 'Privacy',
        body: 'Do not put secrets in cards. A card in the panel is no more private than a whisper in chat.',
      },
      commands: {
        heading: 'Commands',
        intro:
          'Players can use only the test cards, and only when the GM allows it. Every other command is for the GM.',
        colCommand: 'Command',
        colDesc: 'What it does',
      },
      settings: {
        heading: 'Settings',
        intro: 'Change them with !modpanel set, or on the Mod page in the API Scripts screen.',
        colKey: 'Setting',
        colName: 'Name',
        colDesc: 'What it does',
      },
      languages: {
        heading: 'Languages',
        body: 'The cards and this handout come in 24 languages.',
        switch: 'Click a code to switch to that language.',
        colCode: 'Code',
        colName: 'Language',
        colNative: 'Native name',
      },
      credits: {
        heading: 'Credits',
        maintainer: 'Written by',
      },
      footer: 'Type !modpanel for the menu.',
    },
  };

  const TRANSLATION$g = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel-asetukset',
      help: 'ModPanel-komennot',
      test: 'Mod Panel for Roll20 -testikortit',
      wizard: 'Ohjattu asennus',
      status: 'Ryhmän tila',
      note: 'Muistiinpano',
      publicCard: 'Julkinen viesti',
      journal: 'Handoutit',
    },
    welcome: {
      body: '**ModPanel {version}** on asennettu. Se on Mod Panel for Roll20 -selainlaajennuksen kumppani: lähetä testikortit, niin näet, miten laajennus siirtää Mod-kortit chatista sivupaneeliinsa.',
    },
    ready: {
      body: '**ModPanel {version}** on valmis.',
      hint: 'Jos haluat nähdä lyhyen valmis-kortin aina, kun API sandbox käynnistyy, ota ”{setting}” käyttöön Asetuksista.',
    },
    menu: {
      body: 'Lähetä testikortteja kokeillaksesi Mod Panel for Roll20 -laajennusta, tai avaa Ohje-handout ja lue, mitä se tekee ja miten muut Modit voivat käyttää sitä.',
    },
    test: {
      intro:
        'Jokainen painike lähettää yhdenlaisen kortin. Laajennuksen kanssa merkityt kortit siirtyvät sen paneeliin; ilman sitä ne jäävät chattiin.',
      wizardStep: 'Vaihe {step}/{steps}: {text}',
      wizardSize: 'valitse koko.',
      wizardColour: 'valitse väri.',
      wizardConfirm: 'vahvista.',
      wizardKeyNote: 'Jokaisella vaiheella on sama avain, joten kukin korvaa edellisen.',
      wizardDone: '**Valmis.** Kaikki kolme vaihetta on tehty.',
      wizardCancelled: 'Peruttu.',
      status: 'Esimerkkiosumapisteet: **{value}**/{max} (päivitetty {count} kertaa).',
      statusNote: 'Tällä kortilla on avain, joten Päivitä korvaa sen paneelissa.',
      note: 'Muistiinpano {count}: muistiinpanoilla ei ole avainta, joten ne kasautuvat.',
      plainFirst:
        'Tavallinen kuiskaus A, ilman merkkiä. Laajennus siirtää sen Modin korttina, ellei ”{sender}” ole sen luettelossa lähettäjistä, joita ei koskaan siirretä.',
      plainSecond: 'Tavallinen kuiskaus B samalta lähettäjältä, joten Roll20 jättää nimen pois.',
      publicBody:
        'Julkinen viesti, lähetetty kaikille ilman merkkiä. Se jää chattiin, ellet valitse laajennuksen asetuksista (⚙) kohtaa Include public messages from Mods.',
    },
    buttons: {
      menu: 'Valikko',
      test: 'Testikortit',
      help: 'Ohje',
      settings: 'Asetukset',
      hideReady: 'Piilota latauksessa',
      wizard: 'Ohjattu',
      status: 'Tila',
      note: 'Muistiinpano',
      plain: 'Tavalliset kuiskaukset',
      public: 'Julkinen viesti',
      small: 'Pieni',
      large: 'Suuri',
      red: 'Punainen',
      blue: 'Sininen',
      confirm: 'Vahvista',
      cancel: 'Peruuta',
      startAgain: 'Aloita alusta',
      refresh: 'Päivitä',
    },
    values: {
      on: 'Päällä',
      off: 'Pois',
    },
    settings: {
      language: {
        label: 'Kieli',
        desc: 'Korttien ja Ohje-handoutin kieli.',
      },
      allowPlayerTest: {
        label: 'Pelaajat saavat lähettää testikortteja',
        desc: 'Anna pelaajien lähettää testikortit itselleen. Kun pois päältä, vain GM voi.',
      },
      showReadyMessage: {
        label: 'Näytä valmis-viesti latauksessa',
        desc: 'Kuiskaa GM:lle lyhyt kortti, jossa on Valikko-, Ohje- ja Asetukset-painikkeet, aina kun API sandbox käynnistyy.',
      },
    },
    help: {
      menu: 'Avaa valikko.',
      test: 'Avaa testikorttien valikko.',
      testParts:
        'Lähetä yksi testikortti: ohjattu toiminto, tilakortti, muistiinpano, kaksi tavallista kuiskausta tai julkinen viesti.',
      set: 'Avaa asetukset tai muuta yhtä.',
      journal: 'Rakenna Ohje-handout uudelleen.',
      help: 'Näytä tämä komentoluettelo.',
      handout: 'Koko opas on handoutissa {handout}.',
    },
    journal: {
      rebuilt: 'Ohje-handout on rakennettu uudelleen.',
    },
    errors: {
      gmOnly: 'Vain GM voi käyttää tätä ModPanel-komentoa.',
      playerTestOff: 'GM ei ole sallinut pelaajien lähettää testikortteja.',
      unknownCommand: 'Tuntematon ModPanel-komento: {command}',
      badSetting: 'Asetukselle {key} ei voi antaa arvoa ”{value}”.',
      badSettingHint: 'Avaa asetukset komennolla !modpanel set ja käytä painikkeita.',
      internal: 'ModPanelissa meni jotain vikaan. API-konsolissa on tiedot.',
    },
    handout: {
      subtitle: 'Mod Panel for Roll20 -selainlaajennuksen kumppani',
      versionLabel: 'Versio',
      overview: {
        heading: 'Mikä se on',
        body: 'Mod Panel for Roll20 on selainlaajennus, joka siirtää Mod-kortit (valikot, kyselyt, ohjatut toiminnot ja tilakortit) chatista sivupaneeliin, jotta chat jää pelaajille. Se siirtää kortit, jotka Mod merkitsee sitä varten, kortit, joita mikä tahansa Mod kuiskaa, sekä kortit luettelemiltasi lähettäjiltä; julkiset viestit ja kaikki muu jäävät chattiin. Yhdellä asetuksella voi siirtää myös Modien julkiset viestit.',
        unchanged:
          'Se muuttaa vain sitä, mitä oma selaimesi näyttää. Pelistä tai sen chat-arkistosta ei poisteta mitään. Ilman laajennusta, tai kun se on pois päältä, chat näyttää jokaisen kortin täsmälleen kuten ennenkin, joten samassa pöydässä voi olla sekä laajennusta käyttäviä että käyttämättömiä pelaajia.',
      },
      install: {
        heading: 'Laajennuksen asentaminen',
        stores: 'Laajennus on ilmainen. Hae se selaimesi kaupasta:',
        steps: [
          'Avaa selaimesi linkki ja asenna laajennus.',
          'Avaa tai lataa Roll20-pelisi uudelleen.',
          'Lue ilmoitus ja napsauta sitten Agree and start. Paneeli ilmestyy chatin viereen.',
        ],
        update: 'Kauppa pitää sen ajan tasalla.',
        mod: 'Tämä Mod on valinnainen: laajennus toimii ilman sitä. Asenna se, niin saat testikortit ja tämän oppaan, ja muut Modit voivat merkitä korttinsa sen API:n kautta.',
      },
      using: {
        heading: 'Paneelin käyttö',
        points: [
          'Jokainen asentaa laajennuksen itselleen: GM ja kukin pelaaja näkevät vain heille kuiskatut kortit.',
          'Paneeli seuraa Roll20:n vaaleaa tai tummaa teemaa, tai voit lukita sen jompaankumpaan asetuksissa (⚙).',
          'Valitse asetuksissa kelluva ikkuna tai vasen sivupaneeli. Siirrä kelluvaa ikkunaa otsikkopalkista ja muuta sen kokoa kulmasta. Vasen sivupaneeli on näytön vasemmassa reunassa ja siirtää Roll20:n työkalupalkkia oikealle.',
          '⧉ avaa paneelin omaan ikkunaansa, esimerkiksi toiselle näytölle. Palauta paneeli sulkemalla ikkuna tai napsauttamalla ⧉ uudelleen.',
          'Yläreunan pudotusvalikko näyttää kaikkien Modien kortit tai vain niiden Modien, jotka valitset.',
          'Paneelin painikkeet toimivat kuten chatissa: napsautus suorittaa Mod-komennon sinun nimissäsi.',
          '× kortissa sulkee sen; × Modin otsikossa tyhjentää sen Modin. – pienentää kelluvan ikkunan otsikkopalkiksi; « pienentää vasemman sivupaneelin kapeaksi kaistaleeksi. Uudet kortit lasketaan, kun se on pienennettynä.',
          'Asetusten (⚙) kohta Move cards from any Mod on aluksi päällä: jokainen Modin kuiskaama kortti siirtyy paneeliin, myös Modeilta, jotka eivät merkitse korttejaan. Luettele sen alla lähettäjät, joiden kortit siirretään aina, ja lähettäjät, joiden kortteja ei siirretä koskaan. Valitse Include public messages from Mods, jos haluat siirtää myös kortit, jotka Modit lähettävät kaikille.',
          'Poista valinta kohdasta Move Mod cards out of chat palauttaaksesi kaikki kortit chattiin kerralla, esimerkiksi jos Roll20:n tuki pyytää poistamaan laajennukset käytöstä.',
          'Uudelleenlatauksen jälkeen paneeli rakentuu uudelleen chat-historiasta. noarchive-asetuksella lähetetyt kortit eivät ole siinä historiassa, joten ne ovat poissa, kuten chatistakin.',
        ],
      },
      testing: {
        heading: 'Testikortit',
        intro:
          'Kirjoita !modpanel test tai napsauta valikossa Testikortit. Kortit kuiskataan pyytäjälle (myös pelaajille, jos GM sallii):',
        points: [
          'Ohjattu: kolme vaihetta, joilla on yhteinen avain, joten paneeli näyttää vain nykyisen vaiheen. Peruuta lopettaa sen.',
          'Tila: avaimellinen kortti, jonka Päivitä korvaa paikallaan.',
          'Muistiinpano: muistiinpanoilla ei ole avainta, joten ne kasautuvat.',
          'Tavalliset kuiskaukset: kaksi merkitsemätöntä kuiskausta toiselta lähettäjältä kaikkien Modien kuiskauksia koskevan asetuksen ja lähettäjäluetteloiden kokeilemiseen.',
          'Julkinen viesti: lähetetään kaikille. Se jää chattiin, ellet valitse laajennuksen asetuksista (⚙) kohtaa Include public messages from Mods.',
        ],
      },
      authors: {
        heading: 'Mod-tekijöille',
        intro:
          'Lähettääksesi kortin paneeliin lisää piilotettu merkki-span mihin tahansa kortin sisälle:',
        points: [
          'mod ryhmittelee korttisi paneelissa. Käytä vain kirjaimia, numeroita, - ja _.',
          'key on valinnainen. Uusi kortti, jolla on sama mod ja key, korvaa aiemman, joten ohjattu toiminto näyttää vain nykyisen vaiheensa. Kortit ilman key-arvoa kasautuvat.',
          'title on valinnainen ja näkyy kortin otsikossa. Se ei saa sisältää merkkiä |.',
          'Ilman laajennusta span on näkymätön, koska Roll20 säilyttää display:none-spanit, joten chat näyttää kortin tavalliseen tapaan.',
          'Älä koskaan laita kortin HTML:ään kaksinkertaisia hakasulkeita (rivinsisäinen heitto): Roll20 heittää ne, ja virheellinen voi jumittaa API sandboxin.',
          'Tähtimerkkipari muuttaa tekstin kursiiviksi chatissa. Lähetä &#42; kirjaimellista tähteä varten.',
        ],
        apiIntro:
          'Kun ModPanel on asennettu, käytä ModPanel.tag(mod, key, title). Se siistii mod- ja key-arvot, poistaa |-merkit title-arvosta, escapoi sen ja palauttaa spanin:',
        fallbackIntro:
          'Jotta Modisi toimii myös ilman ModPanelia, kopioi tämä apufunktio siihen. Ilman ModPanelia se kirjoittaa spanin itse, joten pidä arvot yllä olevien sääntöjen mukaisina:',
      },
      privacy: {
        heading: 'Yksityisyys',
        body: 'Älä laita salaisuuksia kortteihin. Kortti paneelissa ei ole sen yksityisempi kuin kuiskaus chatissa.',
      },
      commands: {
        heading: 'Komennot',
        intro:
          'Pelaajat voivat käyttää vain testikortteja, ja vain jos GM sallii sen. Kaikki muut komennot ovat GM:lle.',
        colCommand: 'Komento',
        colDesc: 'Mitä se tekee',
      },
      settings: {
        heading: 'Asetukset',
        intro: 'Muuta niitä komennolla !modpanel set tai Modin sivulla API Scripts -näkymässä.',
        colKey: 'Asetus',
        colName: 'Nimi',
        colDesc: 'Mitä se tekee',
      },
      languages: {
        heading: 'Kielet',
        body: 'Kortit ja tämä handout ovat saatavilla 24 kielellä.',
        switch: 'Napsauta koodia vaihtaaksesi siihen kieleen.',
        colCode: 'Koodi',
        colName: 'Kieli',
        colNative: 'Oma nimi',
      },
      credits: {
        heading: 'Tekijät',
        maintainer: 'Kirjoittanut',
      },
      footer: 'Kirjoita !modpanel avataksesi valikon.',
    },
  };

  const TRANSLATION$f = {
    titles: {
      menu: 'ModPanel',
      settings: 'Paramètres de ModPanel',
      help: 'Commandes de ModPanel',
      test: 'Cartes de test de Mod Panel for Roll20',
      wizard: 'Assistant de configuration',
      status: 'État du groupe',
      note: 'Note',
      publicCard: 'Message public',
      journal: 'Documents',
    },
    welcome: {
      body: "**ModPanel {version}** est installé. Il accompagne l'extension de navigateur Mod Panel for Roll20 : envoyez les cartes de test pour voir l'extension déplacer les cartes des Mods du chat vers son panneau latéral.",
    },
    ready: {
      body: '**ModPanel {version}** est prêt.',
      hint: 'Pour voir une courte carte « prêt » à chaque démarrage du bac à sable API, activez « {setting} » dans les Paramètres.',
    },
    menu: {
      body: "Envoyez des cartes de test pour essayer l'extension Mod Panel for Roll20, ou ouvrez le document d'aide pour découvrir ce qu'elle fait et comment les autres Mods peuvent l'utiliser.",
    },
    test: {
      intro:
        "Chaque bouton envoie un type de carte. Avec l'extension, les cartes marquées passent dans son panneau ; sans elle, elles restent dans le chat.",
      wizardStep: 'Étape {step} sur {steps} : {text}',
      wizardSize: 'choisissez une taille.',
      wizardColour: 'choisissez une couleur.',
      wizardConfirm: 'confirmez.',
      wizardKeyNote: 'Chaque étape a la même clé, donc chacune remplace la précédente.',
      wizardDone: '**Terminé.** Les trois étapes sont finies.',
      wizardCancelled: 'Annulé.',
      status: "Points de vie d'exemple : **{value}** sur {max} (actualisé {count} fois).",
      statusNote: 'Cette carte a une clé, donc Actualiser la remplace dans le panneau.',
      note: "Note {count} : les notes n'ont pas de clé, donc elles s'empilent.",
      plainFirst:
        "Chuchotement simple A, sans marqueur. L'extension le déplace comme une carte venant d'un Mod, sauf si « {sender} » figure dans sa liste des expéditeurs à ne jamais déplacer.",
      plainSecond: 'Chuchotement simple B, du même expéditeur, donc Roll20 omet le nom.',
      publicBody:
        "Un message public, envoyé à tous sans marqueur. Il reste dans le chat, sauf si vous cochez Include public messages from Mods dans les paramètres (⚙) de l'extension.",
    },
    buttons: {
      menu: 'Menu',
      test: 'Cartes de test',
      help: 'Aide',
      settings: 'Paramètres',
      hideReady: 'Masquer au chargement',
      wizard: 'Assistant',
      status: 'État',
      note: 'Note',
      plain: 'Chuchotements simples',
      public: 'Message public',
      small: 'Petit',
      large: 'Grand',
      red: 'Rouge',
      blue: 'Bleu',
      confirm: 'Confirmer',
      cancel: 'Annuler',
      startAgain: 'Recommencer',
      refresh: 'Actualiser',
    },
    values: {
      on: 'Activé',
      off: 'Désactivé',
    },
    settings: {
      language: {
        label: 'Langue',
        desc: "Langue des cartes et du document d'aide.",
      },
      allowPlayerTest: {
        label: 'Les joueurs peuvent envoyer les cartes de test',
        desc: "Permet aux joueurs de s'envoyer les cartes de test. Désactivé, seul le MJ le peut.",
      },
      showReadyMessage: {
        label: 'Afficher le message « prêt » au chargement',
        desc: 'Chuchote au MJ une courte carte avec les boutons Menu, Aide et Paramètres à chaque démarrage du bac à sable API.',
      },
    },
    help: {
      menu: 'Ouvrir le menu.',
      test: 'Ouvrir le menu des cartes de test.',
      testParts:
        "Envoyer une carte de test : l'assistant, la carte d'état, une note, deux chuchotements simples ou un message public.",
      set: 'Ouvrir les paramètres, ou en modifier un.',
      journal: "Reconstruire le document d'aide.",
      help: 'Afficher cette liste de commandes.',
      handout: 'Le guide complet se trouve dans le document {handout}.',
    },
    journal: {
      rebuilt: "Le document d'aide a été reconstruit.",
    },
    errors: {
      gmOnly: 'Seul le MJ peut utiliser cette commande de ModPanel.',
      playerTestOff: "Le MJ n'a pas autorisé les joueurs à envoyer les cartes de test.",
      unknownCommand: 'Commande ModPanel inconnue : {command}',
      badSetting: 'Impossible de régler {key} sur « {value} ».',
      badSettingHint: 'Ouvrez les paramètres avec !modpanel set et utilisez les boutons.',
      internal: 'Un problème est survenu dans ModPanel. La console API contient les détails.',
    },
    handout: {
      subtitle: "Compagnon de l'extension de navigateur Mod Panel for Roll20",
      versionLabel: 'Version',
      overview: {
        heading: 'Présentation',
        body: "Mod Panel for Roll20 est une extension de navigateur qui déplace les cartes des Mods (menus, invites, assistants et cartes d'état) hors du chat vers un panneau latéral, pour laisser le chat aux joueurs. Elle déplace les cartes qu'un Mod marque pour elle, les cartes chuchotées par n'importe quel Mod et celles des expéditeurs que vous listez ; les messages publics et tout le reste restent dans le chat. Un paramètre permet de déplacer aussi les messages publics des Mods.",
        unchanged:
          "Elle ne change que ce qu'affiche votre propre navigateur. Rien n'est retiré de la partie ni de l'archive de son chat. Sans l'extension, ou si elle est désactivée, le chat affiche chaque carte exactement comme avant : une table peut donc mêler des joueurs qui l'utilisent et d'autres qui ne l'utilisent pas.",
      },
      install: {
        heading: "Installer l'extension",
        stores:
          "L'extension est gratuite. Vous la trouverez dans la boutique de votre navigateur :",
        steps: [
          "Ouvrez le lien correspondant à votre navigateur et installez l'extension.",
          'Ouvrez ou rechargez votre partie Roll20.',
          "Lisez l'avis, puis cliquez sur Agree and start. Le panneau apparaît à côté du chat.",
        ],
        update: 'La boutique la tient à jour.',
        mod: "Ce Mod est facultatif : l'extension fonctionne sans lui. Installez-le pour obtenir les cartes de test et ce guide, et pour que les autres Mods puissent marquer leurs cartes via son API.",
      },
      using: {
        heading: 'Utiliser le panneau',
        points: [
          "Chacun installe l'extension pour soi : le MJ et chaque joueur ne voient que les cartes qui leur sont chuchotées.",
          'Le panneau suit le thème clair ou sombre de Roll20, ou vous pouvez imposer l’un des deux dans les paramètres (⚙).',
          'Dans les paramètres, choisissez une fenêtre flottante ou un panneau latéral gauche. Faites glisser la fenêtre flottante par sa barre de titre et redimensionnez-la par son coin. Le panneau latéral gauche se place au bord gauche de l’écran et décale la barre d’outils de Roll20 vers la droite.',
          '⧉ ouvre le panneau dans sa propre fenêtre, par exemple sur un second écran. Fermez cette fenêtre, ou cliquez de nouveau sur ⧉, pour ramener le panneau.',
          'La liste déroulante en haut affiche les cartes de tous les Mods, ou seulement celles des Mods que vous cochez.',
          'Les boutons du panneau fonctionnent comme dans le chat : un clic lance la commande du Mod en votre nom.',
          '× sur une carte la ferme ; × sur un titre de Mod efface ce Mod. – réduit la fenêtre flottante à sa barre de titre ; « réduit le panneau latéral gauche à une bande étroite. Les nouvelles cartes sont comptées tant qu’il est réduit.',
          "Move cards from any Mod, dans les paramètres (⚙), est activé au départ : chaque carte qu'un Mod chuchote passe dans le panneau, même venant de Mods qui ne marquent pas leurs cartes. En dessous, listez les expéditeurs dont les cartes doivent toujours être déplacées, et ceux dont les cartes ne doivent jamais l'être. Cochez Include public messages from Mods pour déplacer aussi les cartes que les Mods envoient à tous.",
          "Décochez Move Mod cards out of chat pour remettre d'un coup toutes les cartes dans le chat, par exemple si le support de Roll20 vous demande de désactiver vos extensions.",
          "Après un rechargement, le panneau se reconstruit à partir de l'historique du chat. Les cartes envoyées avec noarchive ne sont pas dans cet historique : elles ont donc disparu, comme dans le chat.",
        ],
      },
      testing: {
        heading: 'Cartes de test',
        intro:
          "Tapez !modpanel test, ou cliquez sur Cartes de test dans le menu. Les cartes sont chuchotées à qui les demande (aux joueurs aussi, si le MJ l'autorise) :",
        points: [
          "Assistant : trois étapes qui partagent une clé, donc le panneau n'affiche que l'étape en cours. Annuler y met fin.",
          "État : une carte avec une clé, qu'Actualiser remplace sur place.",
          "Note : les notes n'ont pas de clé, donc elles s'empilent.",
          "Chuchotements simples : deux chuchotements non marqués d'un second expéditeur, pour essayer le réglage des chuchotements de n'importe quel Mod et les listes d'expéditeurs.",
          "Message public : envoyé à tous. Il reste dans le chat, sauf si vous cochez Include public messages from Mods dans les paramètres (⚙) de l'extension.",
        ],
      },
      authors: {
        heading: 'Pour les auteurs de Mods',
        intro:
          "Pour envoyer une carte au panneau, placez un span marqueur caché n'importe où dans la carte :",
        points: [
          "mod regroupe vos cartes dans le panneau. N'utilisez que des lettres, des chiffres, - et _.",
          "key est facultatif. Une nouvelle carte avec les mêmes mod et key remplace la précédente, donc un assistant n'affiche que son étape en cours. Les cartes sans key s'empilent.",
          "title est facultatif et s'affiche dans l'en-tête de la carte. Il ne doit pas contenir |.",
          "Sans l'extension, le span est invisible, car Roll20 conserve les spans en display:none : le chat affiche donc la carte normalement.",
          "Ne mettez jamais de doubles crochets (un jet en ligne) dans le HTML d'une carte : Roll20 les lance, et un jet incorrect peut bloquer le bac à sable API.",
          "Une paire d'astérisques met le texte en italique dans le chat. Envoyez &#42; pour un astérisque littéral.",
        ],
        apiIntro:
          "Avec ModPanel installé, utilisez ModPanel.tag(mod, key, title). Elle nettoie mod et key, retire | du titre, l'échappe et renvoie le span :",
        fallbackIntro:
          "Pour que votre Mod fonctionne aussi sans ModPanel, copiez-y cette fonction d'aide. Sans ModPanel, elle écrit le span elle-même : respectez donc les règles ci-dessus pour les valeurs :",
      },
      privacy: {
        heading: 'Confidentialité',
        body: 'Ne mettez pas de secrets dans les cartes. Une carte dans le panneau n’est pas plus privée qu’un chuchotement dans le chat.',
      },
      commands: {
        heading: 'Commandes',
        intro:
          "Les joueurs ne peuvent utiliser que les cartes de test, et seulement si le MJ l'autorise. Toutes les autres commandes sont réservées au MJ.",
        colCommand: 'Commande',
        colDesc: 'Effet',
      },
      settings: {
        heading: 'Paramètres',
        intro: "Modifiez-les avec !modpanel set, ou sur la page du Mod dans l'écran API Scripts.",
        colKey: 'Paramètre',
        colName: 'Nom',
        colDesc: 'Effet',
      },
      languages: {
        heading: 'Langues',
        body: 'Les cartes et ce document existent en 24 langues.',
        switch: 'Cliquez sur un code pour passer à cette langue.',
        colCode: 'Code',
        colName: 'Langue',
        colNative: "Nom d'origine",
      },
      credits: {
        heading: 'Crédits',
        maintainer: 'Écrit par',
      },
      footer: 'Tapez !modpanel pour le menu.',
    },
  };

  const TRANSLATION$e = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel-Einstellungen',
      help: 'ModPanel-Befehle',
      test: 'Mod Panel for Roll20 – Testkarten',
      wizard: 'Einrichtungsassistent',
      status: 'Gruppenstatus',
      note: 'Notiz',
      publicCard: 'Öffentliche Nachricht',
      journal: 'Handouts',
    },
    welcome: {
      body: '**ModPanel {version}** ist installiert. Es ist der Begleiter der Browsererweiterung Mod Panel for Roll20: Sende die Testkarten, um zu sehen, wie die Erweiterung Mod-Karten aus dem Chat in ihr Seitenpanel verschiebt.',
    },
    ready: {
      body: '**ModPanel {version}** ist bereit.',
      hint: 'Um bei jedem Start der API-Sandbox eine kurze Bereit-Karte zu sehen, schalte „{setting}“ in den Einstellungen ein.',
    },
    menu: {
      body: 'Sende Testkarten, um die Erweiterung Mod Panel for Roll20 auszuprobieren, oder öffne das Hilfe-Handout, um zu erfahren, was sie tut und wie andere Mods sie nutzen können.',
    },
    test: {
      intro:
        'Jede Schaltfläche sendet eine Kartenart. Mit der Erweiterung wandern markierte Karten in ihr Panel; ohne sie bleiben sie im Chat.',
      wizardStep: 'Schritt {step} von {steps}: {text}',
      wizardSize: 'Wähle eine Größe.',
      wizardColour: 'Wähle eine Farbe.',
      wizardConfirm: 'Bestätige.',
      wizardKeyNote: 'Jeder Schritt hat denselben Schlüssel, daher ersetzt jeder den vorherigen.',
      wizardDone: '**Fertig.** Alle drei Schritte sind abgeschlossen.',
      wizardCancelled: 'Abgebrochen.',
      status: 'Beispiel-Trefferpunkte: **{value}** von {max} ({count}-mal aktualisiert).',
      statusNote: 'Diese Karte hat einen Schlüssel, daher ersetzt Aktualisieren sie im Panel.',
      note: 'Notiz {count}: Notizen haben keinen Schlüssel, daher stapeln sie sich.',
      plainFirst:
        'Einfaches Flüstern A, ohne Markierung. Die Erweiterung verschiebt es als Karte von einem Mod, außer „{sender}“ steht in ihrer Liste der Absender, die nie verschoben werden.',
      plainSecond: 'Einfaches Flüstern B, vom selben Absender, daher lässt Roll20 den Namen weg.',
      publicBody:
        'Eine öffentliche Nachricht an alle, ohne Markierung. Sie bleibt im Chat, außer du setzt in den Einstellungen (⚙) der Erweiterung das Häkchen bei Include public messages from Mods.',
    },
    buttons: {
      menu: 'Menü',
      test: 'Testkarten',
      help: 'Hilfe',
      settings: 'Einstellungen',
      hideReady: 'Beim Laden ausblenden',
      wizard: 'Assistent',
      status: 'Status',
      note: 'Notiz',
      plain: 'Einfaches Flüstern',
      public: 'Öffentliche Nachricht',
      small: 'Klein',
      large: 'Groß',
      red: 'Rot',
      blue: 'Blau',
      confirm: 'Bestätigen',
      cancel: 'Abbrechen',
      startAgain: 'Neu beginnen',
      refresh: 'Aktualisieren',
    },
    values: {
      on: 'An',
      off: 'Aus',
    },
    settings: {
      language: {
        label: 'Sprache',
        desc: 'Sprache der Karten und des Hilfe-Handouts.',
      },
      allowPlayerTest: {
        label: 'Spieler dürfen Testkarten senden',
        desc: 'Spieler dürfen sich die Testkarten selbst senden. Wenn aus, kann das nur die SL.',
      },
      showReadyMessage: {
        label: 'Bereit-Meldung beim Laden zeigen',
        desc: 'Flüstert der SL bei jedem Start der API-Sandbox eine kurze Karte mit den Schaltflächen Menü, Hilfe und Einstellungen.',
      },
    },
    help: {
      menu: 'Das Menü öffnen.',
      test: 'Das Testkarten-Menü öffnen.',
      testParts:
        'Eine Testkarte senden: den Assistenten, die Statuskarte, eine Notiz, zweimal einfaches Flüstern oder eine öffentliche Nachricht.',
      set: 'Die Einstellungen öffnen oder eine ändern.',
      journal: 'Das Hilfe-Handout neu erstellen.',
      help: 'Diese Befehlsliste zeigen.',
      handout: 'Die vollständige Anleitung steht im Handout {handout}.',
    },
    journal: {
      rebuilt: 'Das Hilfe-Handout wurde neu erstellt.',
    },
    errors: {
      gmOnly: 'Nur die SL kann diesen ModPanel-Befehl verwenden.',
      playerTestOff: 'Die SL hat Spielern nicht erlaubt, die Testkarten zu senden.',
      unknownCommand: 'Unbekannter ModPanel-Befehl: {command}',
      badSetting: '{key} kann nicht auf „{value}“ gesetzt werden.',
      badSettingHint: 'Öffne die Einstellungen mit !modpanel set und nutze die Schaltflächen.',
      internal: 'In ModPanel ist etwas schiefgelaufen. Die Details stehen in der API-Konsole.',
    },
    handout: {
      subtitle: 'Begleiter der Browsererweiterung Mod Panel for Roll20',
      versionLabel: 'Version',
      overview: {
        heading: 'Was es ist',
        body: 'Mod Panel for Roll20 ist eine Browsererweiterung, die Mod-Karten (Menüs, Abfragen, Assistenten und Statuskarten) aus dem Chat in ein Seitenpanel verschiebt, damit der Chat den Spielern bleibt. Sie verschiebt Karten, die ein Mod dafür markiert, Karten, die ein beliebiger Mod flüstert, und Karten von Absendern, die du einträgst; öffentliche Nachrichten und alles andere bleiben im Chat. Eine Einstellung kann auch öffentliche Nachrichten von Mods verschieben.',
        unchanged:
          'Sie ändert nur, was dein eigener Browser anzeigt. Nichts wird aus dem Spiel oder seinem Chat-Archiv entfernt. Ohne die Erweiterung oder wenn sie ausgeschaltet ist, zeigt der Chat jede Karte genau wie vorher, sodass am Tisch Spieler mit und ohne Erweiterung gemischt sein können.',
      },
      install: {
        heading: 'Die Erweiterung installieren',
        stores: 'Die Erweiterung ist kostenlos. Du bekommst sie im Store deines Browsers:',
        steps: [
          'Öffne den Link für deinen Browser und installiere die Erweiterung.',
          'Öffne oder lade dein Roll20-Spiel neu.',
          'Lies den Hinweis und klicke dann auf „Agree and start“. Das Panel erscheint neben dem Chat.',
        ],
        update: 'Der Store hält sie aktuell.',
        mod: 'Dieser Mod ist optional: Die Erweiterung funktioniert auch ohne ihn. Installiere ihn für die Testkarten und diese Anleitung, und damit andere Mods ihre Karten über seine API markieren können.',
      },
      using: {
        heading: 'Das Panel verwenden',
        points: [
          'Jeder installiert die Erweiterung für sich: Die SL und jeder Spieler sehen nur die Karten, die ihnen zugeflüstert werden.',
          'Das Panel folgt dem hellen oder dunklen Design von Roll20, oder du legst es in den Einstellungen (⚙) auf eines davon fest.',
          'Wähle in den Einstellungen ein schwebendes Fenster oder ein linkes Seitenpanel. Ziehe das schwebende Fenster an der Titelleiste und ändere seine Größe an der Ecke. Das linke Seitenpanel sitzt am linken Bildschirmrand und schiebt die Werkzeugleiste von Roll20 nach rechts.',
          '⧉ öffnet das Panel in einem eigenen Fenster, zum Beispiel auf einem zweiten Monitor. Schließe dieses Fenster oder klicke erneut auf ⧉, um das Panel zurückzuholen.',
          'Das Auswahlmenü oben zeigt die Karten aller Mods oder nur die der Mods, die du ankreuzt.',
          'Schaltflächen im Panel funktionieren wie im Chat: Ein Klick führt den Mod-Befehl als du aus.',
          '× auf einer Karte schließt sie; × auf einer Mod-Überschrift leert diesen Mod. – klappt das schwebende Fenster auf seine Titelleiste ein; « klappt das linke Seitenpanel zu einem schmalen Streifen ein. Neue Karten werden gezählt, solange es eingeklappt ist.',
          'Move cards from any Mod in den Einstellungen (⚙) ist anfangs eingeschaltet: Jede Karte, die ein Mod flüstert, wandert ins Panel, auch von Mods, die ihre Karten nicht markieren. Darunter trägst du Absender ein, deren Karten immer verschoben werden sollen, und Absender, deren Karten nie verschoben werden sollen. Setze das Häkchen bei Include public messages from Mods, um auch Karten zu verschieben, die Mods an alle senden.',
          'Entferne das Häkchen bei Move Mod cards out of chat, um alle Karten auf einmal in den Chat zurückzuholen, zum Beispiel wenn der Roll20-Support dich bittet, Erweiterungen auszuschalten.',
          'Nach einem Neuladen baut sich das Panel aus dem Chatverlauf neu auf. Karten, die mit noarchive gesendet wurden, sind nicht in diesem Verlauf und daher weg, genau wie im Chat.',
        ],
      },
      testing: {
        heading: 'Testkarten',
        intro:
          'Tippe !modpanel test oder klicke im Menü auf Testkarten. Die Karten werden dem zugeflüstert, der sie anfordert (auch Spielern, wenn die SL es erlaubt):',
        points: [
          'Assistent: drei Schritte mit einem gemeinsamen Schlüssel, daher zeigt das Panel nur den aktuellen Schritt. Abbrechen beendet ihn.',
          'Status: eine Karte mit Schlüssel, die Aktualisieren an Ort und Stelle ersetzt.',
          'Notiz: Notizen haben keinen Schlüssel, daher stapeln sie sich.',
          'Einfaches Flüstern: zwei unmarkierte Flüsternachrichten von einem zweiten Absender, um die Einstellung für jeden Mod und die Absenderlisten auszuprobieren.',
          'Öffentliche Nachricht: an alle gesendet. Sie bleibt im Chat, außer du setzt in den Einstellungen (⚙) der Erweiterung das Häkchen bei Include public messages from Mods.',
        ],
      },
      authors: {
        heading: 'Für Mod-Autoren',
        intro:
          'Um eine Karte ans Panel zu senden, setze irgendwo in die Karte einen versteckten Markierungs-Span:',
        points: [
          'mod gruppiert deine Karten im Panel. Verwende nur Buchstaben, Ziffern, - und _.',
          'key ist optional. Eine neue Karte mit demselben mod und key ersetzt die frühere, sodass ein Assistent nur seinen aktuellen Schritt zeigt. Karten ohne key stapeln sich.',
          'title ist optional und erscheint in der Kopfzeile der Karte. Er darf kein | enthalten.',
          'Ohne die Erweiterung ist der Span unsichtbar, weil Roll20 Spans mit display:none beibehält, sodass der Chat die Karte wie gewohnt zeigt.',
          'Setze nie doppelte eckige Klammern (einen Inline-Wurf) in Karten-HTML: Roll20 würfelt sie, und ein fehlerhafter Wurf kann die API-Sandbox aufhängen.',
          'Ein Paar Sternchen macht Text im Chat kursiv. Sende &#42; für ein wörtliches Sternchen.',
        ],
        apiIntro:
          'Ist ModPanel installiert, verwende ModPanel.tag(mod, key, title). Es bereinigt mod und key, entfernt | aus dem Titel, maskiert ihn und gibt den Span zurück:',
        fallbackIntro:
          'Damit dein Mod auch ohne ModPanel funktioniert, kopiere diese Hilfsfunktion hinein. Ohne ModPanel schreibt sie den Span selbst, halte dich bei den Werten also an die Regeln oben:',
      },
      privacy: {
        heading: 'Datenschutz',
        body: 'Schreibe keine Geheimnisse in Karten. Eine Karte im Panel ist nicht privater als ein Flüstern im Chat.',
      },
      commands: {
        heading: 'Befehle',
        intro:
          'Spieler können nur die Testkarten verwenden, und nur wenn die SL es erlaubt. Alle anderen Befehle sind für die SL.',
        colCommand: 'Befehl',
        colDesc: 'Funktion',
      },
      settings: {
        heading: 'Einstellungen',
        intro: 'Ändere sie mit !modpanel set oder auf der Mod-Seite im Bildschirm API Scripts.',
        colKey: 'Einstellung',
        colName: 'Name',
        colDesc: 'Funktion',
      },
      languages: {
        heading: 'Sprachen',
        body: 'Die Karten und dieses Handout gibt es in 24 Sprachen.',
        switch: 'Klicke auf einen Code, um zu dieser Sprache zu wechseln.',
        colCode: 'Code',
        colName: 'Sprache',
        colNative: 'Eigenbezeichnung',
      },
      credits: {
        heading: 'Mitwirkende',
        maintainer: 'Geschrieben von',
      },
      footer: 'Tippe !modpanel für das Menü.',
    },
  };

  const TRANSLATION$d = {
    titles: {
      menu: 'ModPanel',
      settings: 'Ρυθμίσεις ModPanel',
      help: 'Εντολές ModPanel',
      test: 'Κάρτες δοκιμής Mod Panel for Roll20',
      wizard: 'Οδηγός ρύθμισης',
      status: 'Κατάσταση ομάδας',
      note: 'Σημείωση',
      publicCard: 'Δημόσιο μήνυμα',
      journal: 'Handouts',
    },
    welcome: {
      body: 'Το **ModPanel {version}** εγκαταστάθηκε. Συνοδεύει την επέκταση προγράμματος περιήγησης Mod Panel for Roll20: στείλτε τις κάρτες δοκιμής για να δείτε την επέκταση να μεταφέρει τις κάρτες των Mod από τη συνομιλία στο πλαϊνό της πάνελ.',
    },
    ready: {
      body: 'Το **ModPanel {version}** είναι έτοιμο.',
      hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το API sandbox, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
    },
    menu: {
      body: 'Στείλτε κάρτες δοκιμής για να δοκιμάσετε την επέκταση Mod Panel for Roll20, ή ανοίξτε το handout Βοήθειας για να μάθετε τι κάνει και πώς μπορούν να τη χρησιμοποιούν άλλα Mod.',
    },
    test: {
      intro:
        'Κάθε κουμπί στέλνει ένα είδος κάρτας. Με την επέκταση, οι σημαδεμένες κάρτες μεταφέρονται στο πάνελ της· χωρίς αυτήν, μένουν στη συνομιλία.',
      wizardStep: 'Βήμα {step} από {steps}: {text}',
      wizardSize: 'επιλέξτε μέγεθος.',
      wizardColour: 'επιλέξτε χρώμα.',
      wizardConfirm: 'επιβεβαιώστε.',
      wizardKeyNote: 'Κάθε βήμα έχει το ίδιο κλειδί, οπότε το καθένα αντικαθιστά το προηγούμενο.',
      wizardDone: '**Έγινε.** Και τα τρία βήματα ολοκληρώθηκαν.',
      wizardCancelled: 'Ακυρώθηκε.',
      status: 'Παράδειγμα πόντων ζωής: **{value}** από {max} (ανανεώθηκε {count} φορές).',
      statusNote: 'Αυτή η κάρτα έχει κλειδί, οπότε η Ανανέωση την αντικαθιστά στο πάνελ.',
      note: 'Σημείωση {count}: οι σημειώσεις δεν έχουν κλειδί, οπότε στοιβάζονται.',
      plainFirst:
        'Απλός ψίθυρος Α, χωρίς σήμανση. Η επέκταση τον μεταφέρει ως κάρτα από Mod, εκτός αν το «{sender}» είναι στη λίστα της με αποστολείς που δεν μεταφέρονται ποτέ.',
      plainSecond: 'Απλός ψίθυρος Β, από τον ίδιο αποστολέα, οπότε το Roll20 παραλείπει το όνομα.',
      publicBody:
        'Ένα δημόσιο μήνυμα προς όλους, χωρίς σήμανση. Μένει στη συνομιλία, εκτός αν επιλέξετε το Include public messages from Mods στις ρυθμίσεις (⚙) της επέκτασης.',
    },
    buttons: {
      menu: 'Μενού',
      test: 'Κάρτες δοκιμής',
      help: 'Βοήθεια',
      settings: 'Ρυθμίσεις',
      hideReady: 'Απόκρυψη στη φόρτωση',
      wizard: 'Οδηγός',
      status: 'Κατάσταση',
      note: 'Σημείωση',
      plain: 'Απλοί ψίθυροι',
      public: 'Δημόσιο μήνυμα',
      small: 'Μικρό',
      large: 'Μεγάλο',
      red: 'Κόκκινο',
      blue: 'Μπλε',
      confirm: 'Επιβεβαίωση',
      cancel: 'Ακύρωση',
      startAgain: 'Από την αρχή',
      refresh: 'Ανανέωση',
    },
    values: {
      on: 'Ναι',
      off: 'Όχι',
    },
    settings: {
      language: {
        label: 'Γλώσσα',
        desc: 'Γλώσσα για τις κάρτες και το handout Βοήθειας.',
      },
      allowPlayerTest: {
        label: 'Οι παίκτες μπορούν να στέλνουν κάρτες δοκιμής',
        desc: 'Επιτρέπει στους παίκτες να στέλνουν τις κάρτες δοκιμής στον εαυτό τους. Όταν είναι ανενεργό, μόνο ο GM μπορεί.',
      },
      showReadyMessage: {
        label: 'Εμφάνιση μηνύματος ετοιμότητας στη φόρτωση',
        desc: 'Ψιθυρίζει στον GM μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το API sandbox.',
      },
    },
    help: {
      menu: 'Άνοιγμα του μενού.',
      test: 'Άνοιγμα του μενού καρτών δοκιμής.',
      testParts:
        'Αποστολή μίας κάρτας δοκιμής: ο οδηγός, η κάρτα κατάστασης, μια σημείωση, δύο απλοί ψίθυροι ή ένα δημόσιο μήνυμα.',
      set: 'Άνοιγμα των ρυθμίσεων ή αλλαγή μίας.',
      journal: 'Αναδημιουργία του handout Βοήθειας.',
      help: 'Εμφάνιση αυτής της λίστας εντολών.',
      handout: 'Ο πλήρης οδηγός βρίσκεται στο handout {handout}.',
    },
    journal: {
      rebuilt: 'Το handout Βοήθειας αναδημιουργήθηκε.',
    },
    errors: {
      gmOnly: 'Μόνο ο GM μπορεί να χρησιμοποιήσει αυτήν την εντολή του ModPanel.',
      playerTestOff: 'Ο GM δεν έχει επιτρέψει στους παίκτες να στέλνουν τις κάρτες δοκιμής.',
      unknownCommand: 'Άγνωστη εντολή ModPanel: {command}',
      badSetting: 'Δεν είναι δυνατό να οριστεί το {key} σε «{value}».',
      badSettingHint: 'Ανοίξτε τις ρυθμίσεις με !modpanel set και χρησιμοποιήστε τα κουμπιά.',
      internal: 'Κάτι πήγε στραβά στο ModPanel. Οι λεπτομέρειες βρίσκονται στην κονσόλα API.',
    },
    handout: {
      subtitle: 'Συνοδευτικό της επέκτασης προγράμματος περιήγησης Mod Panel for Roll20',
      versionLabel: 'Έκδοση',
      overview: {
        heading: 'Τι είναι',
        body: "Το Mod Panel for Roll20 είναι μια επέκταση προγράμματος περιήγησης που μεταφέρει τις κάρτες των Mod (μενού, ερωτήσεις, οδηγούς και κάρτες κατάστασης) έξω από τη συνομιλία, σε ένα πλαϊνό πάνελ, ώστε η συνομιλία να μένει για τους παίκτες. Μεταφέρει τις κάρτες που ένα Mod σημαδεύει γι' αυτήν, τις κάρτες που ψιθυρίζει οποιοδήποτε Mod και τις κάρτες από αποστολείς που ορίζετε· τα δημόσια μηνύματα και όλα τα υπόλοιπα μένουν στη συνομιλία. Μια ρύθμιση μπορεί να μεταφέρει και τα δημόσια μηνύματα των Mod.",
        unchanged:
          'Αλλάζει μόνο ό,τι δείχνει ο δικός σας περιηγητής. Τίποτα δεν αφαιρείται από το παιχνίδι ή από το αρχείο της συνομιλίας του. Χωρίς την επέκταση, ή όταν είναι απενεργοποιημένη, η συνομιλία δείχνει κάθε κάρτα ακριβώς όπως πριν, οπότε στο ίδιο τραπέζι μπορούν να παίζουν παίκτες που τη χρησιμοποιούν και παίκτες που δεν τη χρησιμοποιούν.',
      },
      install: {
        heading: 'Εγκατάσταση της επέκτασης',
        stores: 'Η επέκταση είναι δωρεάν. Αποκτήστε την από το κατάστημα του περιηγητή σας:',
        steps: [
          'Ανοίξτε τον σύνδεσμο για τον περιηγητή σας και εγκαταστήστε την επέκταση.',
          'Ανοίξτε ή φορτώστε ξανά το παιχνίδι σας στο Roll20.',
          'Διαβάστε την ειδοποίηση και μετά κάντε κλικ στο Agree and start. Το πάνελ εμφανίζεται δίπλα στη συνομιλία.',
        ],
        update: 'Το κατάστημα τη διατηρεί ενημερωμένη.',
        mod: 'Αυτό το Mod είναι προαιρετικό: η επέκταση λειτουργεί και χωρίς αυτό. Εγκαταστήστε το για τις κάρτες δοκιμής και αυτόν τον οδηγό, και για να μπορούν άλλα Mod να σημαδεύουν τις κάρτες τους μέσω του API του.',
      },
      using: {
        heading: 'Χρήση του πάνελ',
        points: [
          'Ο καθένας εγκαθιστά την επέκταση για τον εαυτό του: ο GM και κάθε παίκτης βλέπουν μόνο τις κάρτες που τους ψιθυρίζονται.',
          'Το πάνελ ακολουθεί το φωτεινό ή το σκούρο θέμα του Roll20, ή μπορείτε να ορίσετε σταθερά ένα από τα δύο στις ρυθμίσεις (⚙).',
          'Στις ρυθμίσεις, επιλέξτε αιωρούμενο παράθυρο ή αριστερό πλαϊνό πάνελ. Σύρετε το αιωρούμενο παράθυρο από τη γραμμή τίτλου και αλλάξτε το μέγεθός του από τη γωνία. Το αριστερό πλαϊνό πάνελ βρίσκεται στην αριστερή άκρη της οθόνης και μετακινεί τη γραμμή εργαλείων του Roll20 προς τα δεξιά.',
          'Το ⧉ ανοίγει το πάνελ σε δικό του παράθυρο, για παράδειγμα σε δεύτερη οθόνη. Κλείστε εκείνο το παράθυρο ή κάντε ξανά κλικ στο ⧉ για να επαναφέρετε το πάνελ.',
          'Η αναπτυσσόμενη λίστα στο επάνω μέρος δείχνει τις κάρτες όλων των Mod ή μόνο των Mod που επιλέγετε.',
          'Τα κουμπιά στο πάνελ λειτουργούν όπως στη συνομιλία: ένα κλικ εκτελεί την εντολή του Mod ως εσάς.',
          'Το × σε μια κάρτα την κλείνει· το × σε μια επικεφαλίδα Mod καθαρίζει εκείνο το Mod. Το – συμπτύσσει το αιωρούμενο παράθυρο στη γραμμή τίτλου του· το « συμπτύσσει το αριστερό πλαϊνό πάνελ σε μια στενή λωρίδα. Οι νέες κάρτες μετρώνται όσο είναι συμπτυγμένο.',
          'Η επιλογή Move cards from any Mod, στις ρυθμίσεις (⚙), είναι αρχικά ενεργή: κάθε κάρτα που ψιθυρίζει ένα Mod μεταφέρεται στο πάνελ, ακόμη και από Mod που δεν σημαδεύουν τις κάρτες τους. Από κάτω, ορίστε αποστολείς των οποίων οι κάρτες θα μεταφέρονται πάντα, και αποστολείς των οποίων οι κάρτες δεν θα μεταφέρονται ποτέ. Επιλέξτε το Include public messages from Mods για να μεταφέρονται και οι κάρτες που στέλνουν τα Mod σε όλους.',
          'Καταργήστε την επιλογή Move Mod cards out of chat για να επιστρέψουν όλες οι κάρτες μαζί στη συνομιλία, για παράδειγμα αν η υποστήριξη του Roll20 σάς ζητήσει να απενεργοποιήσετε τις επεκτάσεις.',
          'Μετά από επαναφόρτωση, το πάνελ ξαναχτίζεται από το ιστορικό της συνομιλίας. Οι κάρτες που στάλθηκαν με noarchive δεν υπάρχουν σε αυτό το ιστορικό, οπότε χάνονται, όπως και από τη συνομιλία.',
        ],
      },
      testing: {
        heading: 'Κάρτες δοκιμής',
        intro:
          'Πληκτρολογήστε !modpanel test ή κάντε κλικ στο Κάρτες δοκιμής στο μενού. Οι κάρτες ψιθυρίζονται σε όποιον τις ζητήσει (και στους παίκτες, όταν το επιτρέπει ο GM):',
        points: [
          'Οδηγός: τρία βήματα με κοινό κλειδί, οπότε το πάνελ δείχνει μόνο το τρέχον βήμα. Η Ακύρωση τον τερματίζει.',
          'Κατάσταση: μια κάρτα με κλειδί που η Ανανέωση αντικαθιστά επί τόπου.',
          'Σημείωση: οι σημειώσεις δεν έχουν κλειδί, οπότε στοιβάζονται.',
          'Απλοί ψίθυροι: δύο ψίθυροι χωρίς σήμανση από δεύτερο αποστολέα, για δοκιμή της ρύθμισης για οποιοδήποτε Mod και των λιστών αποστολέων.',
          'Δημόσιο μήνυμα: στέλνεται σε όλους. Μένει στη συνομιλία, εκτός αν επιλέξετε το Include public messages from Mods στις ρυθμίσεις (⚙) της επέκτασης.',
        ],
      },
      authors: {
        heading: 'Για δημιουργούς Mod',
        intro:
          'Για να στείλετε μια κάρτα στο πάνελ, βάλτε ένα κρυφό span σήμανσης οπουδήποτε μέσα στην κάρτα:',
        points: [
          'Το mod ομαδοποιεί τις κάρτες σας στο πάνελ. Χρησιμοποιήστε μόνο γράμματα, ψηφία, - και _.',
          'Το key είναι προαιρετικό. Μια νέα κάρτα με τα ίδια mod και key αντικαθιστά την προηγούμενη, ώστε ένας οδηγός να δείχνει μόνο το τρέχον βήμα του. Οι κάρτες χωρίς key στοιβάζονται.',
          'Το title είναι προαιρετικό και εμφανίζεται στην κεφαλίδα της κάρτας. Δεν πρέπει να περιέχει |.',
          'Χωρίς την επέκταση το span είναι αόρατο, επειδή το Roll20 διατηρεί τα span με display:none, οπότε η συνομιλία δείχνει την κάρτα κανονικά.',
          'Μη βάζετε ποτέ διπλές αγκύλες (ενσωματωμένη ζαριά) στο HTML μιας κάρτας: το Roll20 τις ρίχνει, και μια λανθασμένη μπορεί να κολλήσει το API sandbox.',
          'Ένα ζεύγος αστερίσκων κάνει το κείμενο πλάγιο στη συνομιλία. Στείλτε &#42; για κυριολεκτικό αστερίσκο.',
        ],
        apiIntro:
          'Με εγκατεστημένο το ModPanel, χρησιμοποιήστε το ModPanel.tag(mod, key, title). Καθαρίζει τα mod και key, αφαιρεί το | από τον τίτλο, τον κωδικοποιεί και επιστρέφει το span:',
        fallbackIntro:
          'Για να λειτουργεί το Mod σας και χωρίς το ModPanel, αντιγράψτε μέσα του αυτή τη βοηθητική συνάρτηση. Χωρίς το ModPanel γράφει η ίδια το span, οπότε τηρήστε τους παραπάνω κανόνες για τις τιμές:',
      },
      privacy: {
        heading: 'Απόρρητο',
        body: 'Μη βάζετε μυστικά στις κάρτες. Μια κάρτα στο πάνελ δεν είναι πιο ιδιωτική από έναν ψίθυρο στη συνομιλία.',
      },
      commands: {
        heading: 'Εντολές',
        intro:
          'Οι παίκτες μπορούν να χρησιμοποιούν μόνο τις κάρτες δοκιμής, και μόνο όταν το επιτρέπει ο GM. Όλες οι άλλες εντολές είναι για τον GM.',
        colCommand: 'Εντολή',
        colDesc: 'Τι κάνει',
      },
      settings: {
        heading: 'Ρυθμίσεις',
        intro: 'Αλλάξτε τες με !modpanel set ή στη σελίδα του Mod στην οθόνη API Scripts.',
        colKey: 'Ρύθμιση',
        colName: 'Όνομα',
        colDesc: 'Τι κάνει',
      },
      languages: {
        heading: 'Γλώσσες',
        body: 'Οι κάρτες και αυτό το handout διατίθενται σε 24 γλώσσες.',
        switch: 'Κάντε κλικ σε έναν κωδικό για να αλλάξετε σε εκείνη τη γλώσσα.',
        colCode: 'Κωδικός',
        colName: 'Γλώσσα',
        colNative: 'Εγγενές όνομα',
      },
      credits: {
        heading: 'Συντελεστές',
        maintainer: 'Γράφτηκε από',
      },
      footer: 'Πληκτρολογήστε !modpanel για το μενού.',
    },
  };

  const TRANSLATION$c = {
    titles: {
      menu: 'ModPanel',
      settings: 'הגדרות ModPanel',
      help: 'פקודות ModPanel',
      test: 'כרטיסי בדיקה של Mod Panel for Roll20',
      wizard: 'אשף הגדרה',
      status: 'מצב החבורה',
      note: 'הערה',
      publicCard: 'הודעה ציבורית',
      journal: 'דפי מידע',
    },
    welcome: {
      body: "**ModPanel {version}** הותקן. הוא המלווה של תוסף הדפדפן Mod Panel for Roll20: שלחו את כרטיסי הבדיקה כדי לראות איך התוסף מעביר כרטיסי Mod מהצ'אט ללוח הצד שלו.",
    },
    ready: {
      body: '**ModPanel {version}** מוכן.',
      hint: 'כדי לראות כרטיס מוכנות קצר בכל הפעלה של ה-API sandbox, הפעילו את "{setting}" בהגדרות.',
    },
    menu: {
      body: 'שלחו כרטיסי בדיקה כדי לנסות את התוסף Mod Panel for Roll20, או פתחו את דף העזרה כדי ללמוד מה הוא עושה ואיך Mods אחרים יכולים להשתמש בו.',
    },
    test: {
      intro:
        "כל כפתור שולח סוג אחר של כרטיס. עם התוסף, כרטיסים מסומנים עוברים ללוח שלו; בלעדיו, הם נשארים בצ'אט.",
      wizardStep: 'שלב {step} מתוך {steps}: {text}',
      wizardSize: 'בחרו גודל.',
      wizardColour: 'בחרו צבע.',
      wizardConfirm: 'אשרו.',
      wizardKeyNote: 'לכל השלבים אותו מפתח, ולכן כל שלב מחליף את הקודם.',
      wizardDone: '**סיום.** כל שלושת השלבים הושלמו.',
      wizardCancelled: 'בוטל.',
      status: 'נקודות פגיעה לדוגמה: **{value}** מתוך {max} (רוענן {count} פעמים).',
      statusNote: 'לכרטיס הזה יש מפתח, ולכן רענון מחליף אותו בלוח.',
      note: 'הערה {count}: להערות אין מפתח, ולכן הן נערמות.',
      plainFirst:
        'לחישה רגילה א\', ללא סימון. התוסף מעביר אותה ככרטיס מ-Mod, אלא אם "{sender}" נמצא ברשימת השולחים שלו שאין להעביר לעולם.',
      plainSecond: "לחישה רגילה ב', מאותו שולח, ולכן Roll20 משמיט את השם.",
      publicBody:
        "הודעה ציבורית שנשלחת לכולם ללא סימון. היא נשארת בצ'אט, אלא אם תסמנו את Include public messages from Mods בהגדרות (⚙) של התוסף.",
    },
    buttons: {
      menu: 'תפריט',
      test: 'כרטיסי בדיקה',
      help: 'עזרה',
      settings: 'הגדרות',
      hideReady: 'הסתר בטעינה',
      wizard: 'אשף',
      status: 'מצב',
      note: 'הערה',
      plain: 'לחישות רגילות',
      public: 'הודעה ציבורית',
      small: 'קטן',
      large: 'גדול',
      red: 'אדום',
      blue: 'כחול',
      confirm: 'אישור',
      cancel: 'ביטול',
      startAgain: 'התחל מחדש',
      refresh: 'רענון',
    },
    values: {
      on: 'פעיל',
      off: 'כבוי',
    },
    settings: {
      language: {
        label: 'שפה',
        desc: 'השפה של הכרטיסים ושל דף העזרה.',
      },
      allowPlayerTest: {
        label: 'שחקנים רשאים לשלוח כרטיסי בדיקה',
        desc: 'מאפשר לשחקנים לשלוח לעצמם את כרטיסי הבדיקה. כשכבוי, רק מנהל המשחק יכול.',
      },
      showReadyMessage: {
        label: 'הצג את הודעת המוכנות בטעינה',
        desc: 'לוחש למנהל המשחק כרטיס קצר עם הכפתורים תפריט, עזרה והגדרות בכל הפעלה של ה-API sandbox.',
      },
    },
    help: {
      menu: 'פתיחת התפריט.',
      test: 'פתיחת תפריט כרטיסי הבדיקה.',
      testParts:
        'שליחת כרטיס בדיקה אחד: האשף, כרטיס המצב, הערה, שתי לחישות רגילות או הודעה ציבורית.',
      set: 'פתיחת ההגדרות, או שינוי של אחת מהן.',
      journal: 'בנייה מחדש של דף העזרה.',
      help: 'הצגת רשימת הפקודות הזו.',
      handout: 'המדריך המלא נמצא בדף המידע {handout}.',
    },
    journal: {
      rebuilt: 'דף העזרה נבנה מחדש.',
    },
    errors: {
      gmOnly: 'רק מנהל המשחק יכול להשתמש בפקודת ModPanel הזו.',
      playerTestOff: 'מנהל המשחק לא התיר לשחקנים לשלוח את כרטיסי הבדיקה.',
      unknownCommand: 'פקודת ModPanel לא מוכרת: {command}',
      badSetting: 'לא ניתן להגדיר את {key} לערך "{value}".',
      badSettingHint: 'פתחו את ההגדרות עם !modpanel set והשתמשו בכפתורים.',
      internal: 'משהו השתבש ב-ModPanel. הפרטים נמצאים במסוף ה-API.',
    },
    handout: {
      subtitle: 'מלווה לתוסף הדפדפן Mod Panel for Roll20',
      versionLabel: 'גרסה',
      overview: {
        heading: 'מה זה',
        body: "Mod Panel for Roll20 הוא תוסף דפדפן שמעביר כרטיסי Mod (תפריטים, בקשות קלט, אשפים וכרטיסי מצב) מחוץ לצ'אט אל לוח צד, כך שהצ'אט נשאר לשחקנים. הוא מעביר כרטיסים ש-Mod מסמן עבורו, כרטיסים שכל Mod שולח בלחישה וכרטיסים משולחים שרשמתם; הודעות ציבוריות וכל השאר נשארים בצ'אט. אפשר לבחור בהגדרות להעביר גם הודעות ציבוריות של Mods.",
        unchanged:
          "הוא משנה רק את מה שהדפדפן שלכם מציג. שום דבר לא נמחק מהמשחק או מארכיון הצ'אט שלו. בלי התוסף, או כשהוא כבוי, הצ'אט מציג כל כרטיס בדיוק כמו קודם, כך שליד אותו שולחן יכולים לשחק יחד שחקנים שמשתמשים בו ושחקנים שלא.",
      },
      install: {
        heading: 'התקנת התוסף',
        stores: 'התוסף חינמי. אפשר להשיג אותו בחנות של הדפדפן שלכם:',
        steps: [
          'פתחו את הקישור לדפדפן שלכם והתקינו את התוסף.',
          'פתחו או טענו מחדש את משחק ה-Roll20 שלכם.',
          "קראו את ההודעה ואז לחצו על Agree and start. הלוח מופיע ליד הצ'אט.",
        ],
        update: 'החנות מעדכנת אותו אוטומטית.',
        mod: 'ה-Mod הזה אופציונלי: התוסף עובד גם בלעדיו. התקינו אותו כדי לקבל את כרטיסי הבדיקה ואת המדריך הזה, וכדי ש-Mods אחרים יוכלו לסמן את הכרטיסים שלהם דרך ה-API שלו.',
      },
      using: {
        heading: 'שימוש בלוח',
        points: [
          'כל אחד מתקין את התוסף לעצמו: מנהל המשחק וכל שחקן רואים רק את הכרטיסים שנלחשו להם.',
          'הלוח פועל לפי ערכת הנושא הבהירה או הכהה של Roll20, או שאפשר לקבע אחת מהן בהגדרות (⚙).',
          'בהגדרות, בחרו חלון צף או לוח צד שמאלי. גררו את החלון הצף בשורת הכותרת שלו ושנו את גודלו מהפינה. לוח הצד השמאלי נמצא בקצה השמאלי של המסך ומזיז את סרגל הכלים של Roll20 ימינה.',
          '⧉ פותח את הלוח בחלון משלו, למשל במסך שני. סגרו את החלון הזה, או לחצו שוב על ⧉, כדי להחזיר את הלוח.',
          'התפריט הנפתח למעלה מציג כרטיסים מכל ה-Mods, או רק מה-Mods שתסמנו.',
          "כפתורים בלוח פועלים כמו בצ'אט: לחיצה מריצה את פקודת ה-Mod בשמכם.",
          '× על כרטיס סוגר אותו; × על כותרת של Mod מנקה את אותו Mod. – מכווץ את החלון הצף לשורת הכותרת שלו; \u200E«\u200E מכווץ את לוח הצד השמאלי לרצועה צרה. כרטיסים חדשים נספרים כל עוד הוא מכווץ.',
          'בהגדרות (⚙), האפשרות Move cards from any Mod מופעלת מלכתחילה: כל כרטיס ש-Mod שולח בלחישה עובר ללוח, גם מ-Mods שלא מסמנים את הכרטיסים שלהם. מתחתיה, רשמו שולחים שהכרטיסים שלהם תמיד יועברו, ושולחים שהכרטיסים שלהם לעולם לא יועברו. סמנו את Include public messages from Mods כדי להעביר גם כרטיסים ש-Mods שולחים לכולם.',
          "בטלו את הסימון של Move Mod cards out of chat כדי להחזיר את כל הכרטיסים לצ'אט בבת אחת, למשל אם התמיכה של Roll20 מבקשת מכם לכבות תוספים.",
          "אחרי טעינה מחדש, הלוח נבנה מחדש מהיסטוריית הצ'אט. כרטיסים שנשלחו עם noarchive לא נמצאים בהיסטוריה הזו, ולכן הם נעלמים, כמו מהצ'אט.",
        ],
      },
      testing: {
        heading: 'כרטיסי בדיקה',
        intro:
          'הקלידו !modpanel test, או לחצו על כרטיסי בדיקה בתפריט. הכרטיסים נלחשים למי שמבקש אותם (גם לשחקנים, כשמנהל המשחק מתיר זאת):',
        points: [
          'אשף: שלושה שלבים עם מפתח משותף, כך שהלוח מציג רק את השלב הנוכחי. ביטול מסיים אותו.',
          'מצב: כרטיס עם מפתח שרענון מחליף במקומו.',
          'הערה: להערות אין מפתח, ולכן הן נערמות.',
          'לחישות רגילות: שתי לחישות לא מסומנות משולח שני, לניסוי ההגדרה של לחישות מכל Mod ושל רשימות השולחים.',
          "הודעה ציבורית: נשלחת לכולם. היא נשארת בצ'אט, אלא אם תסמנו את Include public messages from Mods בהגדרות (⚙) של התוסף.",
        ],
      },
      authors: {
        heading: 'למחברי Mods',
        intro: 'כדי לשלוח כרטיס ללוח, הכניסו span סימון מוסתר בכל מקום בתוך הכרטיס:',
        points: [
          'mod מקבץ את הכרטיסים שלכם בלוח. השתמשו רק באותיות לטיניות, ספרות, - ו-_.',
          'key אופציונלי. כרטיס חדש עם אותם mod ו-key מחליף את הקודם, כך שאשף מציג רק את השלב הנוכחי שלו. כרטיסים בלי key נערמים.',
          'title אופציונלי ומוצג בכותרת הכרטיס. אסור שיכיל |.',
          "בלי התוסף ה-span בלתי נראה, כי Roll20 שומר spans עם display:none, כך שהצ'אט מציג את הכרטיס כרגיל.",
          'לעולם אל תכניסו סוגריים מרובעים כפולים (הטלה מוטמעת) ל-HTML של כרטיס: Roll20 מטיל אותם, והטלה שגויה עלולה לתקוע את ה-API sandbox.',
          "זוג כוכביות הופך טקסט לנטוי בצ'אט. שלחו &#42; לכוכבית מילולית.",
        ],
        apiIntro:
          'כש-ModPanel מותקן, השתמשו ב-ModPanel.tag(mod, key, title). הפונקציה מנקה את mod ו-key, מסירה | מהכותרת, מקודדת אותה ומחזירה את ה-span:',
        fallbackIntro:
          'כדי שה-Mod שלכם יעבוד גם בלי ModPanel, העתיקו לתוכו את פונקציית העזר הזו. בלי ModPanel היא כותבת את ה-span בעצמה, אז הקפידו על הכללים שלמעלה בערכים:',
      },
      privacy: {
        heading: 'פרטיות',
        body: "אל תכניסו סודות לכרטיסים. כרטיס בלוח אינו פרטי יותר מלחישה בצ'אט.",
      },
      commands: {
        heading: 'פקודות',
        intro:
          'שחקנים יכולים להשתמש רק בכרטיסי הבדיקה, ורק כשמנהל המשחק מתיר זאת. כל שאר הפקודות מיועדות למנהל המשחק.',
        colCommand: 'פקודה',
        colDesc: 'מה היא עושה',
      },
      settings: {
        heading: 'הגדרות',
        intro: 'שנו אותן עם !modpanel set, או בדף ה-Mod במסך API Scripts.',
        colKey: 'הגדרה',
        colName: 'שם',
        colDesc: 'מה היא עושה',
      },
      languages: {
        heading: 'שפות',
        body: 'הכרטיסים ודף המידע הזה זמינים ב-24 שפות.',
        switch: 'לחצו על קוד כדי לעבור לאותה שפה.',
        colCode: 'קוד',
        colName: 'שפה',
        colNative: 'שם מקורי',
      },
      credits: {
        heading: 'קרדיטים',
        maintainer: 'נכתב על ידי',
      },
      footer: 'הקלידו !modpanel לתפריט.',
    },
  };

  const TRANSLATION$b = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel beállítások',
      help: 'ModPanel parancsok',
      test: 'Mod Panel for Roll20 tesztkártyák',
      wizard: 'Beállítási varázsló',
      status: 'Csapat állapota',
      note: 'Jegyzet',
      publicCard: 'Nyilvános üzenet',
      journal: 'Handoutok',
    },
    welcome: {
      body: 'A **ModPanel {version}** telepítve. A Mod Panel for Roll20 böngészőbővítmény társa: küldd el a tesztkártyákat, és nézd meg, hogyan helyezi át a bővítmény a Mod-kártyákat a chatből az oldalpaneljébe.',
    },
    ready: {
      body: 'A **ModPanel {version}** készen áll.',
      hint: 'Ha az API sandbox minden indulásakor egy rövid indulási kártyát szeretnél látni, kapcsold be a(z) „{setting}” beállítást a Beállításokban.',
    },
    menu: {
      body: 'Küldj tesztkártyákat a Mod Panel for Roll20 bővítmény kipróbálásához, vagy nyisd meg a Súgó handoutot, hogy megtudd, mit csinál, és hogyan használhatják más Modok.',
    },
    test: {
      intro:
        'Minden gomb egy-egy kártyafajtát küld. A bővítménnyel a megjelölt kártyák átkerülnek a paneljébe; nélküle a chatben maradnak.',
      wizardStep: '{step}/{steps}. lépés: {text}',
      wizardSize: 'válassz méretet.',
      wizardColour: 'válassz színt.',
      wizardConfirm: 'erősítsd meg.',
      wizardKeyNote: 'Minden lépésnek ugyanaz a kulcsa, így mindegyik felváltja az előzőt.',
      wizardDone: '**Kész.** Mindhárom lépés befejeződött.',
      wizardCancelled: 'Megszakítva.',
      status: 'Példa életerőpontok: **{value}** / {max} ({count} alkalommal frissítve).',
      statusNote: 'Ennek a kártyának van kulcsa, így a Frissítés lecseréli a panelen.',
      note: '{count}. jegyzet: a jegyzeteknek nincs kulcsa, így egymásra halmozódnak.',
      plainFirst:
        'A sima suttogás, jelölés nélkül. A bővítmény Modtól érkező kártyaként áthelyezi, hacsak „{sender}” nem szerepel a soha át nem helyezendő feladók listáján.',
      plainSecond: 'B sima suttogás ugyanattól a feladótól, ezért a Roll20 elhagyja a nevet.',
      publicBody:
        'Mindenkinek küldött nyilvános üzenet, jelölés nélkül. A chatben marad, hacsak be nem jelölöd a bővítmény beállításaiban (⚙) a következőt: Include public messages from Mods.',
    },
    buttons: {
      menu: 'Menü',
      test: 'Tesztkártyák',
      help: 'Súgó',
      settings: 'Beállítások',
      hideReady: 'Elrejtés betöltéskor',
      wizard: 'Varázsló',
      status: 'Állapot',
      note: 'Jegyzet',
      plain: 'Sima suttogások',
      public: 'Nyilvános üzenet',
      small: 'Kicsi',
      large: 'Nagy',
      red: 'Piros',
      blue: 'Kék',
      confirm: 'Megerősítés',
      cancel: 'Mégse',
      startAgain: 'Újrakezdés',
      refresh: 'Frissítés',
    },
    values: {
      on: 'Be',
      off: 'Ki',
    },
    settings: {
      language: {
        label: 'Nyelv',
        desc: 'A kártyák és a Súgó handout nyelve.',
      },
      allowPlayerTest: {
        label: 'A játékosok küldhetnek tesztkártyákat',
        desc: 'A játékosok elküldhetik maguknak a tesztkártyákat. Kikapcsolva csak a KM teheti meg.',
      },
      showReadyMessage: {
        label: 'Indulási üzenet megjelenítése betöltéskor',
        desc: 'Az API sandbox minden indulásakor egy rövid kártyát suttog a KM-nek a Menü, Súgó és Beállítások gombokkal.',
      },
    },
    help: {
      menu: 'A menü megnyitása.',
      test: 'A tesztkártyák menüjének megnyitása.',
      testParts:
        'Egy tesztkártya küldése: a varázsló, az állapotkártya, egy jegyzet, két sima suttogás vagy egy nyilvános üzenet.',
      set: 'A beállítások megnyitása vagy egy módosítása.',
      journal: 'A Súgó handout újraépítése.',
      help: 'Ennek a parancslistának a megjelenítése.',
      handout: 'A teljes útmutató a(z) {handout} handoutban található.',
    },
    journal: {
      rebuilt: 'A Súgó handout újraépült.',
    },
    errors: {
      gmOnly: 'Ezt a ModPanel parancsot csak a KM használhatja.',
      playerTestOff: 'A KM nem engedélyezte a játékosoknak a tesztkártyák küldését.',
      unknownCommand: 'Ismeretlen ModPanel parancs: {command}',
      badSetting: 'A(z) {key} nem állítható erre: „{value}”.',
      badSettingHint:
        'Nyisd meg a beállításokat a !modpanel set paranccsal, és használd a gombokat.',
      internal: 'Hiba történt a ModPanelben. A részletek az API konzolon láthatók.',
    },
    handout: {
      subtitle: 'A Mod Panel for Roll20 böngészőbővítmény társa',
      versionLabel: 'Verzió',
      overview: {
        heading: 'Mi ez',
        body: 'A Mod Panel for Roll20 egy böngészőbővítmény, amely a Mod-kártyákat (menüket, kérdéseket, varázslókat és állapotkártyákat) a chatből egy oldalpanelre helyezi át, így a chat a játékosoké marad. Áthelyezi azokat a kártyákat, amelyeket egy Mod megjelöl neki, a bármely Mod által suttogott kártyákat és az általad felsorolt feladók kártyáit; a nyilvános üzenetek és minden más a chatben marad. Egy beállítással a Modok nyilvános üzenetei is áthelyezhetők.',
        unchanged:
          'Csak azt változtatja meg, amit a saját böngésződ mutat. Semmi sem törlődik a játékból vagy a chat archívumából. A bővítmény nélkül, vagy kikapcsolt bővítménnyel, a chat minden kártyát pontosan úgy mutat, mint korábban, így egy asztalnál vegyesen ülhetnek olyan játékosok, akik használják, és olyanok, akik nem.',
      },
      install: {
        heading: 'A bővítmény telepítése',
        stores: 'A bővítmény ingyenes. A böngésződ áruházából szerezheted be:',
        steps: [
          'Nyisd meg a böngésződhöz tartozó linket, és telepítsd a bővítményt.',
          'Nyisd meg vagy töltsd újra a Roll20 játékodat.',
          'Olvasd el a tájékoztatót, majd kattints az Agree and start gombra. A panel a chat mellett jelenik meg.',
        ],
        update: 'Az áruház naprakészen tartja.',
        mod: 'Ez a Mod nem kötelező: a bővítmény nélküle is működik. Telepítsd, ha szeretnéd a tesztkártyákat és ezt az útmutatót, és hogy más Modok az API-ján keresztül megjelölhessék a kártyáikat.',
      },
      using: {
        heading: 'A panel használata',
        points: [
          'Mindenki maga telepíti a bővítményt: a KM és minden játékos csak a neki suttogott kártyákat látja.',
          'A panel a Roll20 világos vagy sötét témáját követi, de a beállításokban (⚙) rögzítheted is valamelyiket.',
          'A beállításokban válassz lebegő ablakot vagy bal oldali panelt. A lebegő ablakot a címsoránál fogva húzhatod, és a sarkánál méretezheted át. A bal oldali panel a képernyő bal szélén van, és jobbra tolja a Roll20 eszköztárát.',
          'A ⧉ saját ablakban nyitja meg a panelt, például egy második monitoron. A panel visszahozásához zárd be azt az ablakot, vagy kattints újra a ⧉ jelre.',
          'A felső legördülő lista minden Mod kártyáit mutatja, vagy csak azokét, amelyeket bejelölsz.',
          'A panel gombjai úgy működnek, mint a chatben: egy kattintás a te nevedben futtatja a Mod parancsát.',
          'A × egy kártyán bezárja azt; a × egy Mod fejlécén kiüríti azt a Modot. A – a címsorára csukja össze a lebegő ablakot; a « keskeny sávvá csukja össze a bal oldali panelt. Az új kártyákat összecsukva is számolja.',
          'A beállításokban (⚙) a Move cards from any Mod kezdetben be van kapcsolva: minden kártya, amelyet egy Mod suttog, átkerül a panelre, még a kártyáikat nem jelölő Modoktól is. Alatta sorold fel azokat a feladókat, akiknek a kártyái mindig átkerüljenek, és azokat, akiknek a kártyái soha ne kerüljenek át. Jelöld be a következőt, hogy a Modok által mindenkinek küldött kártyák is átkerüljenek: Include public messages from Mods.',
          'Vedd ki a pipát a Move Mod cards out of chat elől, hogy egyszerre minden kártya visszakerüljön a chatbe, például ha a Roll20 ügyfélszolgálata arra kér, hogy kapcsold ki a bővítményeket.',
          'Újratöltés után a panel a chat előzményeiből épül újra. A noarchive opcióval küldött kártyák nincsenek benne ezekben az előzményekben, ezért eltűnnek, ahogy a chatből is.',
        ],
      },
      testing: {
        heading: 'Tesztkártyák',
        intro:
          'Írd be: !modpanel test, vagy kattints a menüben a Tesztkártyák gombra. A kártyákat annak suttogja, aki kéri őket (játékosoknak is, ha a KM engedi):',
        points: [
          'Varázsló: három lépés egy közös kulccsal, így a panel csak az aktuális lépést mutatja. A Mégse befejezi.',
          'Állapot: egy kulccsal rendelkező kártya, amelyet a Frissítés helyben lecserél.',
          'Jegyzet: a jegyzeteknek nincs kulcsa, így egymásra halmozódnak.',
          'Sima suttogások: két jelöletlen suttogás egy második feladótól, a bármely Modra vonatkozó beállítás és a feladólisták kipróbálásához.',
          'Nyilvános üzenet: mindenkinek megy. A chatben marad, hacsak be nem jelölöd a bővítmény beállításaiban (⚙) a következőt: Include public messages from Mods.',
        ],
      },
      authors: {
        heading: 'Mod-szerzőknek',
        intro:
          'Ha egy kártyát a panelre szeretnél küldeni, tegyél egy rejtett jelölő spant bárhová a kártyán belül:',
        points: [
          'A mod csoportosítja a kártyáidat a panelen. Csak betűket, számjegyeket, - és _ karaktert használj.',
          'A key nem kötelező. Egy új kártya ugyanazzal a mod és key értékkel lecseréli a korábbit, így egy varázsló csak az aktuális lépését mutatja. A key nélküli kártyák egymásra halmozódnak.',
          'A title nem kötelező, és a kártya fejlécében jelenik meg. Nem tartalmazhat | karaktert.',
          'A bővítmény nélkül a span láthatatlan, mert a Roll20 megtartja a display:none spanokat, így a chat a szokásos módon mutatja a kártyát.',
          'Soha ne tegyél dupla szögletes zárójelet (beágyazott dobást) a kártya HTML-jébe: a Roll20 ledobja, és egy hibás dobás megakaszthatja az API sandboxot.',
          'Egy pár csillag dőltté teszi a szöveget a chatben. Szó szerinti csillaghoz küldd ezt: &#42;.',
        ],
        apiIntro:
          'Ha a ModPanel telepítve van, használd a ModPanel.tag(mod, key, title) függvényt. Megtisztítja a mod és a key értékét, eltávolítja a | karaktert a címből, escape-eli azt, és visszaadja a spant:',
        fallbackIntro:
          'Hogy a Modod a ModPanel nélkül is működjön, másold bele ezt a segédfüggvényt. ModPanel nélkül maga írja meg a spant, ezért az értékeknél tartsd be a fenti szabályokat:',
      },
      privacy: {
        heading: 'Adatvédelem',
        body: 'Ne tegyél titkokat a kártyákba. A panelen lévő kártya semmivel sem privátabb, mint egy suttogás a chaten.',
      },
      commands: {
        heading: 'Parancsok',
        intro:
          'A játékosok csak a tesztkártyákat használhatják, és csak ha a KM engedi. Minden más parancs a KM-é.',
        colCommand: 'Parancs',
        colDesc: 'Mit csinál',
      },
      settings: {
        heading: 'Beállítások',
        intro:
          'A !modpanel set paranccsal módosíthatod őket, vagy a Mod oldalán az API Scripts képernyőn.',
        colKey: 'Beállítás',
        colName: 'Név',
        colDesc: 'Mit csinál',
      },
      languages: {
        heading: 'Nyelvek',
        body: 'A kártyák és ez a handout 24 nyelven érhetők el.',
        switch: 'Kattints egy kódra az adott nyelvre váltáshoz.',
        colCode: 'Kód',
        colName: 'Nyelv',
        colNative: 'Saját név',
      },
      credits: {
        heading: 'Készítők',
        maintainer: 'Írta',
      },
      footer: 'A menühöz írd be: !modpanel.',
    },
  };

  const TRANSLATION$a = {
    titles: {
      menu: 'ModPanel',
      settings: 'Impostazioni di ModPanel',
      help: 'Comandi di ModPanel',
      test: 'Schede di prova di Mod Panel for Roll20',
      wizard: 'Procedura guidata',
      status: 'Stato del gruppo',
      note: 'Nota',
      publicCard: 'Messaggio pubblico',
      journal: 'Handout',
    },
    welcome: {
      body: "**ModPanel {version}** è installato. È il compagno dell'estensione per browser Mod Panel for Roll20: invia le schede di prova per vedere l'estensione spostare le schede dei Mod dalla chat al suo pannello laterale.",
    },
    ready: {
      body: '**ModPanel {version}** è pronto.',
      hint: 'Per vedere una breve scheda di avvio a ogni avvio della sandbox API, attiva «{setting}» nelle Impostazioni.',
    },
    menu: {
      body: "Invia le schede di prova per provare l'estensione Mod Panel for Roll20, oppure apri l'handout di Aiuto per scoprire cosa fa e come gli altri Mod possono usarla.",
    },
    test: {
      intro:
        "Ogni pulsante invia un tipo di scheda. Con l'estensione, le schede marcate passano nel suo pannello; senza, restano in chat.",
      wizardStep: 'Passo {step} di {steps}: {text}',
      wizardSize: 'scegli una dimensione.',
      wizardColour: 'scegli un colore.',
      wizardConfirm: 'conferma.',
      wizardKeyNote: 'Ogni passo ha la stessa chiave, quindi ognuno sostituisce il precedente.',
      wizardDone: '**Fatto.** Tutti e tre i passi sono completati.',
      wizardCancelled: 'Annullato.',
      status: 'Punti ferita di esempio: **{value}** su {max} (aggiornato {count} volte).',
      statusNote: 'Questa scheda ha una chiave, quindi Aggiorna la sostituisce nel pannello.',
      note: 'Nota {count}: le note non hanno chiave, quindi si impilano.',
      plainFirst:
        "Sussurro semplice A, senza marcatore. L'estensione lo sposta come scheda di un Mod, a meno che «{sender}» non sia nel suo elenco dei mittenti da non spostare mai.",
      plainSecond: 'Sussurro semplice B, dallo stesso mittente, quindi Roll20 omette il nome.',
      publicBody:
        "Un messaggio pubblico, inviato a tutti senza marcatore. Resta in chat, a meno che tu non spunti Include public messages from Mods nelle impostazioni (⚙) dell'estensione.",
    },
    buttons: {
      menu: 'Menu',
      test: 'Schede di prova',
      help: 'Aiuto',
      settings: 'Impostazioni',
      hideReady: "Nascondi all'avvio",
      wizard: 'Procedura',
      status: 'Stato',
      note: 'Nota',
      plain: 'Sussurri semplici',
      public: 'Messaggio pubblico',
      small: 'Piccolo',
      large: 'Grande',
      red: 'Rosso',
      blue: 'Blu',
      confirm: 'Conferma',
      cancel: 'Annulla',
      startAgain: 'Ricomincia',
      refresh: 'Aggiorna',
    },
    values: {
      on: 'Attivo',
      off: 'Disattivo',
    },
    settings: {
      language: {
        label: 'Lingua',
        desc: "Lingua delle schede e dell'handout di Aiuto.",
      },
      allowPlayerTest: {
        label: 'I giocatori possono inviare le schede di prova',
        desc: 'Consente ai giocatori di inviarsi le schede di prova. Se disattivo, può farlo solo il GM.',
      },
      showReadyMessage: {
        label: 'Mostra il messaggio di avvio al caricamento',
        desc: 'Sussurra al GM una breve scheda con i pulsanti Menu, Aiuto e Impostazioni a ogni avvio della sandbox API.',
      },
    },
    help: {
      menu: 'Apri il menu.',
      test: 'Apri il menu delle schede di prova.',
      testParts:
        'Invia una scheda di prova: la procedura guidata, la scheda di stato, una nota, due sussurri semplici o un messaggio pubblico.',
      set: 'Apri le impostazioni, o modificane una.',
      journal: "Ricrea l'handout di Aiuto.",
      help: 'Mostra questo elenco di comandi.',
      handout: "La guida completa è nell'handout {handout}.",
    },
    journal: {
      rebuilt: "L'handout di Aiuto è stato ricreato.",
    },
    errors: {
      gmOnly: 'Solo il GM può usare quel comando di ModPanel.',
      playerTestOff: 'Il GM non ha consentito ai giocatori di inviare le schede di prova.',
      unknownCommand: 'Comando ModPanel sconosciuto: {command}',
      badSetting: 'Impossibile impostare {key} su «{value}».',
      badSettingHint: 'Apri le impostazioni con !modpanel set e usa i pulsanti.',
      internal: 'Qualcosa è andato storto in ModPanel. I dettagli sono nella console API.',
    },
    handout: {
      subtitle: "Compagno dell'estensione per browser Mod Panel for Roll20",
      versionLabel: 'Versione',
      overview: {
        heading: "Che cos'è",
        body: "Mod Panel for Roll20 è un'estensione per browser che sposta le schede dei Mod (menu, richieste, procedure guidate e schede di stato) fuori dalla chat in un pannello laterale, così la chat resta ai giocatori. Sposta le schede che un Mod marca per essa, le schede sussurrate da qualsiasi Mod e quelle dei mittenti che elenchi; i messaggi pubblici e tutto il resto restano in chat. Un'impostazione può spostare anche i messaggi pubblici dei Mod.",
        unchanged:
          "Cambia solo ciò che mostra il tuo browser. Nulla viene rimosso dalla partita o dall'archivio della sua chat. Senza l'estensione, o con l'estensione disattivata, la chat mostra ogni scheda esattamente come prima, quindi allo stesso tavolo possono esserci giocatori che la usano e giocatori che non la usano.",
      },
      install: {
        heading: "Installare l'estensione",
        stores: "L'estensione è gratuita. La trovi nello store del tuo browser:",
        steps: [
          "Apri il link per il tuo browser e installa l'estensione.",
          'Apri o ricarica la tua partita Roll20.',
          "Leggi l'avviso, poi fai clic su Agree and start. Il pannello compare accanto alla chat.",
        ],
        update: 'Lo store la mantiene aggiornata.',
        mod: "Questo Mod è facoltativo: l'estensione funziona anche senza. Installalo per avere le schede di prova e questa guida, e perché gli altri Mod possano marcare le loro schede tramite la sua API.",
      },
      using: {
        heading: 'Usare il pannello',
        points: [
          "Ognuno installa l'estensione per sé: il GM e ogni giocatore vedono solo le schede sussurrate a loro.",
          'Il pannello segue il tema chiaro o scuro di Roll20, oppure puoi fissarne uno nelle impostazioni (⚙).',
          "Nelle impostazioni, scegli una finestra mobile o un pannello laterale sinistro. Trascina la finestra mobile dalla barra del titolo e ridimensionala dall'angolo. Il pannello laterale sinistro si trova sul bordo sinistro dello schermo e sposta verso destra la barra degli strumenti di Roll20.",
          '⧉ apre il pannello in una finestra propria, per esempio su un secondo monitor. Chiudi quella finestra, o fai di nuovo clic su ⧉, per riportare indietro il pannello.',
          'Il menu a discesa in alto mostra le schede di tutti i Mod, o solo quelle dei Mod che selezioni.',
          'I pulsanti nel pannello funzionano come in chat: un clic esegue il comando del Mod a tuo nome.',
          "× su una scheda la chiude; × sull'intestazione di un Mod svuota quel Mod. – comprime la finestra mobile alla barra del titolo; « comprime il pannello laterale sinistro in una striscia stretta. Le nuove schede vengono contate mentre è compresso.",
          "Move cards from any Mod, nelle impostazioni (⚙), è attivo all'inizio: ogni scheda sussurrata da un Mod passa nel pannello, anche dai Mod che non marcano le loro schede. Sotto, elenca i mittenti le cui schede vanno sempre spostate e quelli le cui schede non vanno mai spostate. Spunta Include public messages from Mods per spostare anche le schede che i Mod inviano a tutti.",
          'Togli la spunta a Move Mod cards out of chat per riportare in un colpo tutte le schede in chat, per esempio se il supporto di Roll20 ti chiede di disattivare le estensioni.',
          'Dopo un ricaricamento, il pannello si ricostruisce dalla cronologia della chat. Le schede inviate con noarchive non sono in quella cronologia, quindi spariscono, come dalla chat.',
        ],
      },
      testing: {
        heading: 'Schede di prova',
        intro:
          'Digita !modpanel test, o fai clic su Schede di prova nel menu. Le schede vengono sussurrate a chi le chiede (anche ai giocatori, se il GM lo consente):',
        points: [
          'Procedura: tre passi che condividono una chiave, quindi il pannello mostra solo il passo attuale. Annulla la termina.',
          'Stato: una scheda con una chiave che Aggiorna sostituisce sul posto.',
          'Nota: le note non hanno chiave, quindi si impilano.',
          "Sussurri semplici: due sussurri non marcati da un secondo mittente, per provare l'impostazione per i sussurri di qualsiasi Mod e gli elenchi dei mittenti.",
          "Messaggio pubblico: inviato a tutti. Resta in chat, a meno che tu non spunti Include public messages from Mods nelle impostazioni (⚙) dell'estensione.",
        ],
      },
      authors: {
        heading: 'Per gli autori di Mod',
        intro:
          'Per inviare una scheda al pannello, inserisci uno span marcatore nascosto in un punto qualsiasi della scheda:',
        points: [
          'mod raggruppa le tue schede nel pannello. Usa solo lettere, cifre, - e _.',
          'key è facoltativo. Una nuova scheda con gli stessi mod e key sostituisce quella precedente, così una procedura guidata mostra solo il passo attuale. Le schede senza key si impilano.',
          "title è facoltativo e compare nell'intestazione della scheda. Non deve contenere |.",
          "Senza l'estensione lo span è invisibile, perché Roll20 mantiene gli span con display:none, quindi la chat mostra la scheda come al solito.",
          "Non mettere mai doppie parentesi quadre (un tiro in linea) nell'HTML di una scheda: Roll20 le tira, e un tiro errato può bloccare la sandbox API.",
          'Una coppia di asterischi rende il testo in corsivo nella chat. Invia &#42; per un asterisco letterale.',
        ],
        apiIntro:
          'Con ModPanel installato, usa ModPanel.tag(mod, key, title). Pulisce mod e key, toglie | dal titolo, lo codifica e restituisce lo span:',
        fallbackIntro:
          'Perché il tuo Mod funzioni anche senza ModPanel, copiaci questa funzione di supporto. Senza ModPanel scrive lei stessa lo span, quindi rispetta le regole qui sopra per i valori:',
      },
      privacy: {
        heading: 'Privacy',
        body: 'Non mettere segreti nelle schede. Una scheda nel pannello non è più privata di un sussurro in chat.',
      },
      commands: {
        heading: 'Comandi',
        intro:
          'I giocatori possono usare solo le schede di prova, e solo se il GM lo consente. Tutti gli altri comandi sono per il GM.',
        colCommand: 'Comando',
        colDesc: 'Cosa fa',
      },
      settings: {
        heading: 'Impostazioni',
        intro: 'Modificale con !modpanel set, o nella pagina del Mod nella schermata API Scripts.',
        colKey: 'Impostazione',
        colName: 'Nome',
        colDesc: 'Cosa fa',
      },
      languages: {
        heading: 'Lingue',
        body: 'Le schede e questo handout sono disponibili in 24 lingue.',
        switch: 'Fai clic su un codice per passare a quella lingua.',
        colCode: 'Codice',
        colName: 'Lingua',
        colNative: 'Nome originale',
      },
      credits: {
        heading: 'Riconoscimenti',
        maintainer: 'Scritto da',
      },
      footer: 'Digita !modpanel per il menu.',
    },
  };

  const TRANSLATION$9 = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel の設定',
      help: 'ModPanel のコマンド',
      test: 'Mod Panel for Roll20 テストカード',
      wizard: 'セットアップウィザード',
      status: 'パーティーの状態',
      note: 'メモ',
      publicCard: '公開メッセージ',
      journal: 'ハンドアウト',
    },
    welcome: {
      body: '**ModPanel {version}** をインストールしました。これは Mod Panel for Roll20 ブラウザー拡張機能のコンパニオンです。テストカードを送ると、拡張機能が Mod のカードをチャットからサイドパネルへ移す様子を確認できます。',
    },
    ready: {
      body: '**ModPanel {version}** の準備ができました。',
      hint: 'API サンドボックスの起動時に毎回短い準備完了カードを表示するには、設定で「{setting}」をオンにしてください。',
    },
    menu: {
      body: 'テストカードを送って Mod Panel for Roll20 拡張機能を試すか、ヘルプのハンドアウトを開いて、その機能と他の Mod からの使い方を確認してください。',
    },
    test: {
      intro:
        '各ボタンは種類の異なるカードを送ります。拡張機能があれば、マーク付きのカードはパネルへ移動します。なければチャットに残ります。',
      wizardStep: 'ステップ {step}/{steps}:{text}',
      wizardSize: 'サイズを選んでください。',
      wizardColour: '色を選んでください。',
      wizardConfirm: '確定してください。',
      wizardKeyNote:
        'どのステップも同じキーを持つため、新しいステップが前のステップを置き換えます。',
      wizardDone: '**完了。** 3 つのステップがすべて終わりました。',
      wizardCancelled: 'キャンセルしました。',
      status: 'ヒットポイントの例:{max} 中 **{value}**(更新 {count} 回)。',
      statusNote: 'このカードにはキーがあるため、「更新」でパネル内のカードが置き換わります。',
      note: 'メモ {count}:メモにはキーがないため、積み重なります。',
      plainFirst:
        'マークなしの通常のささやき A。拡張機能はこれを Mod からのカードとして移動します。ただし、「{sender}」が移動しない送信者のリストにある場合は移動しません。',
      plainSecond: '通常のささやき B。同じ送信者からなので、Roll20 は名前を省略します。',
      publicBody:
        'マークなしで全員に送られる公開メッセージ。拡張機能の設定(⚙)で Include public messages from Mods をオンにしない限り、チャットに残ります。',
    },
    buttons: {
      menu: 'メニュー',
      test: 'テストカード',
      help: 'ヘルプ',
      settings: '設定',
      hideReady: '起動時に非表示',
      wizard: 'ウィザード',
      status: '状態',
      note: 'メモ',
      plain: '通常のささやき',
      public: '公開メッセージ',
      small: '小',
      large: '大',
      red: '赤',
      blue: '青',
      confirm: '確定',
      cancel: 'キャンセル',
      startAgain: 'やり直す',
      refresh: '更新',
    },
    values: {
      on: 'オン',
      off: 'オフ',
    },
    settings: {
      language: {
        label: '言語',
        desc: 'カードとヘルプのハンドアウトの言語。',
      },
      allowPlayerTest: {
        label: 'プレイヤーもテストカードを送れる',
        desc: 'プレイヤーが自分宛てにテストカードを送れるようにします。オフのときは GM だけが送れます。',
      },
      showReadyMessage: {
        label: '起動時に準備完了メッセージを表示',
        desc: 'API サンドボックスの起動時に毎回、メニュー・ヘルプ・設定ボタン付きの短いカードを GM にささやきます。',
      },
    },
    help: {
      menu: 'メニューを開きます。',
      test: 'テストカードのメニューを開きます。',
      testParts:
        'テストカードを 1 枚送ります:ウィザード、状態カード、メモ、通常のささやき 2 通、または公開メッセージ。',
      set: '設定を開くか、設定を 1 つ変更します。',
      journal: 'ヘルプのハンドアウトを作り直します。',
      help: 'このコマンド一覧を表示します。',
      handout: '詳しいガイドは {handout} ハンドアウトにあります。',
    },
    journal: {
      rebuilt: 'ヘルプのハンドアウトを作り直しました。',
    },
    errors: {
      gmOnly: 'その ModPanel コマンドは GM だけが使えます。',
      playerTestOff: 'GM はプレイヤーによるテストカードの送信を許可していません。',
      unknownCommand: '不明な ModPanel コマンド:{command}',
      badSetting: '{key} を「{value}」に設定できません。',
      badSettingHint: '!modpanel set で設定を開き、ボタンを使ってください。',
      internal: 'ModPanel で問題が発生しました。詳細は API コンソールにあります。',
    },
    handout: {
      subtitle: 'Mod Panel for Roll20 ブラウザー拡張機能のコンパニオン',
      versionLabel: 'バージョン',
      overview: {
        heading: '概要',
        body: 'Mod Panel for Roll20 は、Mod のカード(メニュー、プロンプト、ウィザード、状態カード)をチャットからサイドパネルへ移すブラウザー拡張機能です。これでチャットはプレイヤーのために空きます。移動するのは、Mod がパネル用にマークしたカード、すべての Mod がささやいたカード、リストに登録した送信者からのカードです。公開メッセージやそれ以外はすべてチャットに残ります。設定で、Mod の公開メッセージも移動できます。',
        unchanged:
          '変わるのは自分のブラウザーの表示だけです。ゲームやチャットの記録からは何も削除されません。拡張機能がない場合やオフにした場合、チャットにはこれまでどおりすべてのカードが表示されるので、使うプレイヤーと使わないプレイヤーが同じ卓に混在しても問題ありません。',
      },
      install: {
        heading: '拡張機能のインストール',
        stores: '拡張機能は無料です。お使いのブラウザーのストアから入手できます:',
        steps: [
          'お使いのブラウザーのリンクを開き、拡張機能をインストールします。',
          'Roll20 のゲームを開くか再読み込みします。',
          '表示される説明を読み、Agree and start をクリックします。チャットの横にパネルが表示されます。',
        ],
        update: 'ストアが自動的に最新の状態に保ちます。',
        mod: 'この Mod は任意です。拡張機能はこれがなくても動きます。インストールすると、テストカードとこのガイドが使え、他の Mod がその API を通じてカードにマークを付けられるようになります。',
      },
      using: {
        heading: 'パネルの使い方',
        points: [
          '拡張機能は各自がインストールします。GM も各プレイヤーも、自分宛てにささやかれたカードだけが表示されます。',
          'パネルは Roll20 のライトまたはダークテーマに合わせて変わります。設定(⚙)でどちらかに固定することもできます。',
          '設定で、フローティングウィンドウか左サイドパネルを選べます。フローティングウィンドウはタイトルバーをドラッグして動かし、角でサイズを変えます。左サイドパネルは画面の左端に表示され、Roll20 のツールバーを右へずらします。',
          '⧉ でパネルを別ウィンドウで開きます。2 台目のモニターに表示するときなどに便利です。そのウィンドウを閉じるか、もう一度 ⧉ をクリックすると、パネルが元に戻ります。',
          '上部のドロップダウンで、すべての Mod のカード、またはチェックを入れた Mod のカードだけを表示できます。',
          'パネル内のボタンはチャットと同じように動作します。クリックすると、あなたとして Mod のコマンドが実行されます。',
          'カードの × でそのカードを閉じ、Mod の見出しの × でその Mod のカードを消去します。– でフローティングウィンドウをタイトルバーだけに、« で左サイドパネルを細い帯に折りたたみます。折りたたんでいる間は新しいカードの数を数えます。',
          '設定(⚙)の Move cards from any Mod は最初からオンです。Mod がささやくカードは、カードにマークを付けない Mod のものも含めて、すべてパネルへ移動します。その下で、カードを常に移動する送信者と、カードを決して移動しない送信者を登録できます。Include public messages from Mods をオンにすると、Mod が全員に送るカードも移動します。',
          'Move Mod cards out of chat のチェックを外すと、すべてのカードが一度にチャットへ戻ります。たとえば Roll20 サポートに拡張機能をオフにするよう求められたときに使います。',
          '再読み込み後、パネルはチャット履歴から再構築されます。noarchive で送られたカードは履歴に残らないため、チャットと同様に消えます。',
        ],
      },
      testing: {
        heading: 'テストカード',
        intro:
          '!modpanel test と入力するか、メニューの「テストカード」をクリックします。カードは要求した人にささやかれます(GM が許可していればプレイヤーにも):',
        points: [
          'ウィザード:1 つのキーを共有する 3 ステップ。パネルには現在のステップだけが表示されます。「キャンセル」で終了します。',
          '状態:キー付きのカードで、「更新」でその場で置き換わります。',
          'メモ:メモにはキーがないため、積み重なります。',
          '通常のささやき:2 人目の送信者からのマークなしのささやき 2 通。すべての Mod のささやきを移動する設定と送信者リストを試すためのものです。',
          '公開メッセージ:全員に送られます。拡張機能の設定(⚙)で Include public messages from Mods をオンにしない限り、チャットに残ります。',
        ],
      },
      authors: {
        heading: 'Mod 作者向け',
        intro: 'カードをパネルへ送るには、カード内のどこかに非表示のマーカー span を入れます:',
        points: [
          'mod はパネル内でカードをまとめる単位です。英字、数字、- と _ だけを使ってください。',
          'key は任意です。同じ mod と key を持つ新しいカードは前のカードを置き換えるので、ウィザードは現在のステップだけを表示します。key のないカードは積み重なります。',
          'title は任意で、カードのヘッダーに表示されます。| を含めてはいけません。',
          '拡張機能がなければ span は見えません。Roll20 は display:none の span を残すため、チャットにはカードが通常どおり表示されます。',
          'カードの HTML に二重の角かっこ(インラインロール)を絶対に入れないでください。Roll20 がそれをロールし、不正なものは API サンドボックスを停止させることがあります。',
          'チャットでは、アスタリスクで囲んだテキストが斜体になります。アスタリスクそのものを表示するには &#42; を送ってください。',
        ],
        apiIntro:
          'ModPanel がインストールされていれば、ModPanel.tag(mod, key, title) を使います。mod と key を整え、title から | を取り除いてエスケープし、span を返します:',
        fallbackIntro:
          'ModPanel がなくても Mod が動くように、このヘルパーを Mod にコピーしてください。ModPanel がない場合は自分で span を書き出すので、値は上記のルールに従ってください:',
      },
      privacy: {
        heading: 'プライバシー',
        body: 'カードに秘密を書かないでください。パネルのカードの秘密性は、チャットのささやきと変わりません。',
      },
      commands: {
        heading: 'コマンド',
        intro:
          'プレイヤーが使えるのはテストカードだけで、それも GM が許可した場合に限ります。その他のコマンドはすべて GM 用です。',
        colCommand: 'コマンド',
        colDesc: '機能',
      },
      settings: {
        heading: '設定',
        intro: '!modpanel set で変更するか、API Scripts 画面の Mod ページで変更します。',
        colKey: '設定',
        colName: '名前',
        colDesc: '機能',
      },
      languages: {
        heading: '言語',
        body: 'カードとこのハンドアウトは 24 言語に対応しています。',
        switch: 'コードをクリックすると、その言語に切り替わります。',
        colCode: 'コード',
        colName: '言語',
        colNative: '現地語名',
      },
      credits: {
        heading: 'クレジット',
        maintainer: '作者',
      },
      footer: 'メニューを開くには !modpanel と入力します。',
    },
  };

  const TRANSLATION$8 = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel 설정',
      help: 'ModPanel 명령어',
      test: 'Mod Panel for Roll20 테스트 카드',
      wizard: '설정 마법사',
      status: '파티 상태',
      note: '메모',
      publicCard: '공개 메시지',
      journal: '핸드아웃',
    },
    welcome: {
      body: '**ModPanel {version}**이(가) 설치되었습니다. Mod Panel for Roll20 브라우저 확장 프로그램의 동반 Mod입니다. 테스트 카드를 보내면 확장 프로그램이 Mod 카드를 채팅에서 사이드 패널로 옮기는 모습을 볼 수 있습니다.',
    },
    ready: {
      body: '**ModPanel {version}** 준비 완료.',
      hint: 'API 샌드박스가 시작될 때마다 짧은 준비 카드를 보려면 설정에서 "{setting}"을(를) 켜세요.',
    },
    menu: {
      body: '테스트 카드를 보내 Mod Panel for Roll20 확장 프로그램을 사용해 보거나, 도움말 핸드아웃을 열어 기능과 다른 Mod에서 사용하는 방법을 알아보세요.',
    },
    test: {
      intro:
        '각 버튼은 서로 다른 종류의 카드를 보냅니다. 확장 프로그램이 있으면 표시된 카드는 패널로 이동하고, 없으면 채팅에 남습니다.',
      wizardStep: '{steps}단계 중 {step}단계: {text}',
      wizardSize: '크기를 고르세요.',
      wizardColour: '색을 고르세요.',
      wizardConfirm: '확인하세요.',
      wizardKeyNote: '모든 단계가 같은 키를 가지므로 각 단계가 이전 단계를 대체합니다.',
      wizardDone: '**완료.** 세 단계를 모두 마쳤습니다.',
      wizardCancelled: '취소했습니다.',
      status: '예시 HP: **{value}** / {max} ({count}번 새로 고침).',
      statusNote: '이 카드에는 키가 있으므로 새로 고침하면 패널에서 대체됩니다.',
      note: '메모 {count}: 메모에는 키가 없으므로 쌓입니다.',
      plainFirst:
        '표시 없는 일반 귓속말 A. 확장 프로그램은 이 귓속말을 Mod의 카드로 보고 옮깁니다. 단, "{sender}"이(가) 절대 옮기지 않을 발신자 목록에 있으면 옮기지 않습니다.',
      plainSecond: '같은 발신자의 일반 귓속말 B. 그래서 Roll20이 이름을 생략합니다.',
      publicBody:
        '표시 없이 모두에게 보내는 공개 메시지. 확장 프로그램 설정(⚙)에서 Include public messages from Mods를 켜지 않으면 채팅에 남습니다.',
    },
    buttons: {
      menu: '메뉴',
      test: '테스트 카드',
      help: '도움말',
      settings: '설정',
      hideReady: '시작 시 숨기기',
      wizard: '마법사',
      status: '상태',
      note: '메모',
      plain: '일반 귓속말',
      public: '공개 메시지',
      small: '작게',
      large: '크게',
      red: '빨강',
      blue: '파랑',
      confirm: '확인',
      cancel: '취소',
      startAgain: '다시 시작',
      refresh: '새로 고침',
    },
    values: {
      on: '켜짐',
      off: '꺼짐',
    },
    settings: {
      language: {
        label: '언어',
        desc: '카드와 도움말 핸드아웃의 언어.',
      },
      allowPlayerTest: {
        label: '플레이어도 테스트 카드 전송 가능',
        desc: '플레이어가 자신에게 테스트 카드를 보낼 수 있게 합니다. 끄면 GM만 보낼 수 있습니다.',
      },
      showReadyMessage: {
        label: '시작 시 준비 메시지 표시',
        desc: 'API 샌드박스가 시작될 때마다 메뉴, 도움말, 설정 버튼이 있는 짧은 카드를 GM에게 귓속말로 보냅니다.',
      },
    },
    help: {
      menu: '메뉴를 엽니다.',
      test: '테스트 카드 메뉴를 엽니다.',
      testParts:
        '테스트 카드 하나를 보냅니다: 마법사, 상태 카드, 메모, 일반 귓속말 두 개 또는 공개 메시지.',
      set: '설정을 열거나 하나를 변경합니다.',
      journal: '도움말 핸드아웃을 다시 만듭니다.',
      help: '이 명령어 목록을 표시합니다.',
      handout: '전체 안내는 {handout} 핸드아웃에 있습니다.',
    },
    journal: {
      rebuilt: '도움말 핸드아웃을 다시 만들었습니다.',
    },
    errors: {
      gmOnly: '이 ModPanel 명령어는 GM만 사용할 수 있습니다.',
      playerTestOff: 'GM이 플레이어의 테스트 카드 전송을 허용하지 않았습니다.',
      unknownCommand: '알 수 없는 ModPanel 명령어: {command}',
      badSetting: '{key}을(를) "{value}"(으)로 설정할 수 없습니다.',
      badSettingHint: '!modpanel set으로 설정을 열고 버튼을 사용하세요.',
      internal: 'ModPanel에서 문제가 발생했습니다. 자세한 내용은 API 콘솔에 있습니다.',
    },
    handout: {
      subtitle: 'Mod Panel for Roll20 브라우저 확장 프로그램의 동반 Mod',
      versionLabel: '버전',
      overview: {
        heading: '소개',
        body: 'Mod Panel for Roll20은 Mod 카드(메뉴, 프롬프트, 마법사, 상태 카드)를 채팅에서 사이드 패널로 옮겨 채팅을 플레이어에게 돌려주는 브라우저 확장 프로그램입니다. Mod가 패널용으로 표시한 카드, 모든 Mod가 귓속말로 보낸 카드, 목록에 넣은 발신자의 카드를 옮기며, 공개 메시지와 나머지는 모두 채팅에 남습니다. 설정에서 Mod의 공개 메시지도 옮기도록 선택할 수 있습니다.',
        unchanged:
          '바뀌는 것은 내 브라우저에 보이는 화면뿐입니다. 게임이나 채팅 기록에서는 아무것도 삭제되지 않습니다. 확장 프로그램이 없거나 꺼져 있으면 채팅에 모든 카드가 예전과 똑같이 보이므로, 사용하는 플레이어와 사용하지 않는 플레이어가 한 테이블에 섞여 있어도 됩니다.',
      },
      install: {
        heading: '확장 프로그램 설치',
        stores: '확장 프로그램은 무료입니다. 사용하는 브라우저의 스토어에서 받으세요:',
        steps: [
          '사용하는 브라우저의 링크를 열고 확장 프로그램을 설치합니다.',
          'Roll20 게임을 열거나 새로 고칩니다.',
          '안내를 읽고 Agree and start를 클릭합니다. 채팅 옆에 패널이 나타납니다.',
        ],
        update: '스토어가 최신 버전으로 유지해 줍니다.',
        mod: '이 Mod는 선택 사항으로, 확장 프로그램은 이 Mod 없이도 작동합니다. 설치하면 테스트 카드와 이 안내를 사용할 수 있고, 다른 Mod가 이 Mod의 API로 카드를 표시할 수 있습니다.',
      },
      using: {
        heading: '패널 사용하기',
        points: [
          '확장 프로그램은 각자 설치합니다. GM과 각 플레이어는 자신에게 귓속말로 온 카드만 봅니다.',
          '패널은 Roll20의 밝은 테마나 어두운 테마를 따르며, 설정(⚙)에서 둘 중 하나로 고정할 수도 있습니다.',
          '설정에서 떠 있는 창이나 왼쪽 사이드 패널을 선택합니다. 떠 있는 창은 제목 표시줄을 끌어 옮기고 모서리에서 크기를 조절합니다. 왼쪽 사이드 패널은 화면 왼쪽 가장자리에 놓이며 Roll20 도구 모음을 오른쪽으로 옮깁니다.',
          '⧉는 패널을 별도의 창으로 엽니다. 예를 들어 두 번째 모니터에 둘 수 있습니다. 그 창을 닫거나 ⧉를 다시 클릭하면 패널이 돌아옵니다.',
          '위쪽 드롭다운에서 모든 Mod의 카드나 선택한 Mod의 카드만 표시할 수 있습니다.',
          '패널의 버튼은 채팅에서와 똑같이 작동합니다. 클릭하면 내 이름으로 Mod 명령어가 실행됩니다.',
          '카드의 ×는 그 카드를 닫고, Mod 제목의 ×는 그 Mod의 카드를 모두 지웁니다. –는 떠 있는 창을 제목 표시줄로 접고, «는 왼쪽 사이드 패널을 좁은 띠로 접습니다. 접혀 있는 동안에는 새 카드 수를 셉니다.',
          '설정(⚙)의 Move cards from any Mod는 처음부터 켜져 있습니다. Mod가 귓속말로 보내는 카드는 카드를 표시하지 않는 Mod의 것이라도 모두 패널로 옮깁니다. 그 아래에는 카드를 항상 옮길 발신자와 카드를 절대 옮기지 않을 발신자를 넣을 수 있습니다. Include public messages from Mods를 켜면 Mod가 모두에게 보내는 카드도 옮깁니다.',
          'Move Mod cards out of chat 체크를 해제하면 모든 카드가 한 번에 채팅으로 돌아갑니다. 예를 들어 Roll20 지원팀이 확장 프로그램을 끄라고 할 때 쓰세요.',
          '새로 고침하면 패널이 채팅 기록에서 다시 만들어집니다. noarchive로 보낸 카드는 기록에 없으므로 채팅에서와 마찬가지로 사라집니다.',
        ],
      },
      testing: {
        heading: '테스트 카드',
        intro:
          '!modpanel test를 입력하거나 메뉴에서 테스트 카드를 클릭하세요. 카드는 요청한 사람에게 귓속말로 갑니다(GM이 허용하면 플레이어에게도):',
        points: [
          '마법사: 하나의 키를 공유하는 세 단계로, 패널에는 현재 단계만 보입니다. 취소하면 끝납니다.',
          '상태: 키가 있는 카드로, 새로 고침하면 제자리에서 대체됩니다.',
          '메모: 메모에는 키가 없으므로 쌓입니다.',
          '일반 귓속말: 두 번째 발신자의 표시 없는 귓속말 두 개로, 모든 Mod의 귓속말을 옮기는 설정과 발신자 목록을 시험할 때 씁니다.',
          '공개 메시지: 모두에게 보냅니다. 확장 프로그램 설정(⚙)에서 Include public messages from Mods를 켜지 않으면 채팅에 남습니다.',
        ],
      },
      authors: {
        heading: 'Mod 제작자용',
        intro: '카드를 패널로 보내려면 카드 안 아무 곳에나 숨겨진 마커 span을 넣으세요:',
        points: [
          'mod는 패널에서 카드를 묶는 단위입니다. 영문자, 숫자, - 및 _만 사용하세요.',
          'key는 선택 사항입니다. 같은 mod와 key를 가진 새 카드는 이전 카드를 대체하므로, 마법사는 현재 단계만 보여 줍니다. key가 없는 카드는 쌓입니다.',
          'title은 선택 사항이며 카드 머리글에 표시됩니다. |를 포함하면 안 됩니다.',
          '확장 프로그램이 없으면 span은 보이지 않습니다. Roll20이 display:none span을 그대로 두므로 채팅에는 카드가 평소처럼 보입니다.',
          '카드 HTML에 이중 대괄호(인라인 굴림)를 절대 넣지 마세요. Roll20이 이를 굴리며, 잘못된 것은 API 샌드박스를 멈추게 할 수 있습니다.',
          '채팅에서는 별표 두 개로 감싼 텍스트가 기울임꼴이 됩니다. 별표 문자 자체를 보내려면 &#42;를 쓰세요.',
        ],
        apiIntro:
          'ModPanel이 설치되어 있으면 ModPanel.tag(mod, key, title)을 사용하세요. mod와 key를 정리하고, title에서 |를 없애고 이스케이프한 뒤 span을 반환합니다:',
        fallbackIntro:
          'ModPanel 없이도 Mod가 작동하도록 이 도우미를 Mod에 복사하세요. ModPanel이 없으면 span을 직접 만들므로 값은 위 규칙을 지키세요:',
      },
      privacy: {
        heading: '개인 정보',
        body: '카드에 비밀을 넣지 마세요. 패널의 카드는 채팅의 귓속말보다 더 비공개인 것이 아닙니다.',
      },
      commands: {
        heading: '명령어',
        intro:
          '플레이어는 테스트 카드만, 그것도 GM이 허용할 때만 쓸 수 있습니다. 다른 명령어는 모두 GM용입니다.',
        colCommand: '명령어',
        colDesc: '기능',
      },
      settings: {
        heading: '설정',
        intro: '!modpanel set으로 바꾸거나, API Scripts 화면의 Mod 페이지에서 바꾸세요.',
        colKey: '설정',
        colName: '이름',
        colDesc: '기능',
      },
      languages: {
        heading: '언어',
        body: '카드와 이 핸드아웃은 24개 언어로 제공됩니다.',
        switch: '코드를 클릭하면 그 언어로 바뀝니다.',
        colCode: '코드',
        colName: '언어',
        colNative: '현지어 이름',
      },
      credits: {
        heading: '제작',
        maintainer: '작성자',
      },
      footer: '메뉴를 보려면 !modpanel을 입력하세요.',
    },
  };

  const TRANSLATION$7 = {
    titles: {
      menu: 'ModPanel',
      settings: 'Ustawienia ModPanel',
      help: 'Polecenia ModPanel',
      test: 'Karty testowe Mod Panel for Roll20',
      wizard: 'Kreator konfiguracji',
      status: 'Stan drużyny',
      note: 'Notatka',
      publicCard: 'Wiadomość publiczna',
      journal: 'Handouty',
    },
    welcome: {
      body: '**ModPanel {version}** jest zainstalowany. To Mod towarzyszący rozszerzeniu przeglądarki Mod Panel for Roll20: wyślij karty testowe, aby zobaczyć, jak rozszerzenie przenosi karty Modów z czatu do panelu bocznego.',
    },
    ready: {
      body: '**ModPanel {version}** jest gotowy.',
      hint: 'Aby przy każdym starcie piaskownicy API widzieć krótką kartę gotowości, włącz „{setting}” w Ustawieniach.',
    },
    menu: {
      body: 'Wyślij karty testowe, aby wypróbować rozszerzenie Mod Panel for Roll20, albo otwórz handout Pomocy, aby dowiedzieć się, co robi i jak mogą z niego korzystać inne Mody.',
    },
    test: {
      intro:
        'Każdy przycisk wysyła inny rodzaj karty. Z rozszerzeniem oznaczone karty trafiają do jego panelu; bez niego zostają na czacie.',
      wizardStep: 'Krok {step} z {steps}: {text}',
      wizardSize: 'wybierz rozmiar.',
      wizardColour: 'wybierz kolor.',
      wizardConfirm: 'potwierdź.',
      wizardKeyNote: 'Każdy krok ma ten sam klucz, więc każdy zastępuje poprzedni.',
      wizardDone: '**Gotowe.** Wszystkie trzy kroki są ukończone.',
      wizardCancelled: 'Anulowano.',
      status: 'Przykładowe punkty wytrzymałości: **{value}** z {max} (odświeżono {count} razy).',
      statusNote: 'Ta karta ma klucz, więc Odśwież zastępuje ją w panelu.',
      note: 'Notatka {count}: notatki nie mają klucza, więc się piętrzą.',
      plainFirst:
        'Zwykły szept A, bez znacznika. Rozszerzenie przenosi go jako kartę od Moda, chyba że „{sender}” jest na jego liście nadawców, których nigdy nie przenosi.',
      plainSecond: 'Zwykły szept B od tego samego nadawcy, więc Roll20 pomija nazwę.',
      publicBody:
        'Wiadomość publiczna, wysłana do wszystkich bez znacznika. Zostaje na czacie, chyba że zaznaczysz Include public messages from Mods w ustawieniach (⚙) rozszerzenia.',
    },
    buttons: {
      menu: 'Menu',
      test: 'Karty testowe',
      help: 'Pomoc',
      settings: 'Ustawienia',
      hideReady: 'Ukryj przy starcie',
      wizard: 'Kreator',
      status: 'Stan',
      note: 'Notatka',
      plain: 'Zwykłe szepty',
      public: 'Wiadomość publiczna',
      small: 'Mały',
      large: 'Duży',
      red: 'Czerwony',
      blue: 'Niebieski',
      confirm: 'Potwierdź',
      cancel: 'Anuluj',
      startAgain: 'Od nowa',
      refresh: 'Odśwież',
    },
    values: {
      on: 'Wł.',
      off: 'Wył.',
    },
    settings: {
      language: {
        label: 'Język',
        desc: 'Język kart i handoutu Pomocy.',
      },
      allowPlayerTest: {
        label: 'Gracze mogą wysyłać karty testowe',
        desc: 'Pozwala graczom wysyłać karty testowe do siebie. Gdy wyłączone, może to robić tylko GM.',
      },
      showReadyMessage: {
        label: 'Pokazuj komunikat gotowości przy starcie',
        desc: 'Przy każdym starcie piaskownicy API szepcze GM-owi krótką kartę z przyciskami Menu, Pomoc i Ustawienia.',
      },
    },
    help: {
      menu: 'Otwiera menu.',
      test: 'Otwiera menu kart testowych.',
      testParts:
        'Wysyła jedną kartę testową: kreator, kartę stanu, notatkę, dwa zwykłe szepty lub wiadomość publiczną.',
      set: 'Otwiera ustawienia lub zmienia jedno z nich.',
      journal: 'Odbudowuje handout Pomocy.',
      help: 'Pokazuje tę listę poleceń.',
      handout: 'Pełny przewodnik jest w handoucie {handout}.',
    },
    journal: {
      rebuilt: 'Handout Pomocy został odbudowany.',
    },
    errors: {
      gmOnly: 'Tylko GM może użyć tego polecenia ModPanel.',
      playerTestOff: 'GM nie pozwolił graczom wysyłać kart testowych.',
      unknownCommand: 'Nieznane polecenie ModPanel: {command}',
      badSetting: 'Nie można ustawić {key} na „{value}”.',
      badSettingHint: 'Otwórz ustawienia poleceniem !modpanel set i użyj przycisków.',
      internal: 'W ModPanel coś poszło nie tak. Szczegóły są w konsoli API.',
    },
    handout: {
      subtitle: 'Mod towarzyszący rozszerzeniu przeglądarki Mod Panel for Roll20',
      versionLabel: 'Wersja',
      overview: {
        heading: 'Co to jest',
        body: 'Mod Panel for Roll20 to rozszerzenie przeglądarki, które przenosi karty Modów (menu, monity, kreatory i karty stanu) z czatu do panelu bocznego, dzięki czemu czat zostaje dla graczy. Przenosi karty, które Mod oznaczył dla panelu, karty szeptane przez dowolnego Moda i karty od nadawców z Twojej listy; wiadomości publiczne i wszystko inne zostają na czacie. Jedno z ustawień pozwala przenosić także publiczne wiadomości Modów.',
        unchanged:
          'Zmienia się tylko to, co pokazuje Twoja własna przeglądarka. Nic nie jest usuwane z gry ani z archiwum czatu. Bez rozszerzenia lub gdy jest wyłączone, czat pokazuje każdą kartę dokładnie tak jak wcześniej, więc przy jednym stole mogą grać osoby z rozszerzeniem i bez niego.',
      },
      install: {
        heading: 'Instalacja rozszerzenia',
        stores: 'Rozszerzenie jest bezpłatne. Pobierz je ze sklepu swojej przeglądarki:',
        steps: [
          'Otwórz link dla swojej przeglądarki i zainstaluj rozszerzenie.',
          'Otwórz lub przeładuj swoją grę w Roll20.',
          'Przeczytaj informację, a potem kliknij Agree and start. Panel pojawi się obok czatu.',
        ],
        update: 'Sklep dba o jego aktualizacje.',
        mod: 'Ten Mod jest opcjonalny: rozszerzenie działa bez niego. Zainstaluj go, aby mieć karty testowe i ten przewodnik oraz aby inne Mody mogły oznaczać swoje karty przez jego API.',
      },
      using: {
        heading: 'Korzystanie z panelu',
        points: [
          'Każdy instaluje rozszerzenie u siebie: GM i każdy gracz widzą tylko karty wyszeptane do nich.',
          'Panel podąża za jasnym lub ciemnym motywem Roll20, albo możesz ustawić jeden z nich na stałe w ustawieniach (⚙).',
          'W ustawieniach wybierz pływające okno lub lewy panel boczny. Pływające okno przeciągaj za pasek tytułu, a jego rozmiar zmieniaj za róg. Lewy panel boczny znajduje się przy lewej krawędzi ekranu i przesuwa pasek narzędzi Roll20 w prawo.',
          '⧉ otwiera panel w osobnym oknie, na przykład na drugim monitorze. Zamknij to okno lub kliknij ponownie ⧉, aby przywrócić panel.',
          'Lista rozwijana u góry pokazuje karty wszystkich Modów albo tylko tych, które zaznaczysz.',
          'Przyciski w panelu działają tak samo jak na czacie: kliknięcie uruchamia polecenie Moda w Twoim imieniu.',
          '× na karcie ją zamyka; × na nagłówku Moda czyści karty tego Moda. – zwija pływające okno do paska tytułu; « zwija lewy panel boczny do wąskiego paska. Gdy jest zwinięty, nowe karty są liczone.',
          'Opcja Move cards from any Mod w ustawieniach (⚙) jest na początku włączona: każda karta szeptana przez Moda trafia do panelu, nawet od Modów, które nie oznaczają swoich kart. Pod nią wpisz nadawców, których karty mają być zawsze przenoszone, oraz nadawców, których karty nigdy nie mają być przenoszone. Zaznacz Include public messages from Mods, aby przenosić także karty, które Mody wysyłają do wszystkich.',
          'Odznacz Move Mod cards out of chat, aby od razu przywrócić wszystkie karty na czat, na przykład gdy wsparcie Roll20 poprosi o wyłączenie rozszerzeń.',
          'Po przeładowaniu panel odbudowuje się z historii czatu. Karty wysłane z noarchive nie trafiają do tej historii, więc znikają, tak jak z czatu.',
        ],
      },
      testing: {
        heading: 'Karty testowe',
        intro:
          'Wpisz !modpanel test lub kliknij Karty testowe w menu. Karty są szeptane do osoby, która o nie prosi (także do graczy, jeśli GM na to pozwala):',
        points: [
          'Kreator: trzy kroki o wspólnym kluczu, więc panel pokazuje tylko bieżący krok. Anuluj go kończy.',
          'Stan: karta z kluczem, którą Odśwież zastępuje w miejscu.',
          'Notatka: notatki nie mają klucza, więc się piętrzą.',
          'Zwykłe szepty: dwa nieoznaczone szepty od drugiego nadawcy, do wypróbowania ustawienia dla szeptów od dowolnego Moda i list nadawców.',
          'Wiadomość publiczna: wysyłana do wszystkich. Zostaje na czacie, chyba że zaznaczysz Include public messages from Mods w ustawieniach (⚙) rozszerzenia.',
        ],
      },
      authors: {
        heading: 'Dla autorów Modów',
        intro: 'Aby wysłać kartę do panelu, umieść gdziekolwiek w karcie ukryty znacznik span:',
        points: [
          'mod grupuje Twoje karty w panelu. Używaj tylko liter, cyfr, - i _.',
          'key jest opcjonalny. Nowa karta z tym samym mod i key zastępuje poprzednią, więc kreator pokazuje tylko bieżący krok. Karty bez klucza się piętrzą.',
          'title jest opcjonalny i wyświetla się w nagłówku karty. Nie może zawierać |.',
          'Bez rozszerzenia span jest niewidoczny, bo Roll20 zachowuje spany z display:none, więc czat pokazuje kartę jak zwykle.',
          'Nigdy nie umieszczaj podwójnych nawiasów kwadratowych (rzutu inline) w HTML karty: Roll20 je rzuca, a błędny rzut może zawiesić piaskownicę API.',
          'Para gwiazdek zamienia tekst na kursywę na czacie. Aby uzyskać dosłowną gwiazdkę, wyślij &#42;.',
        ],
        apiIntro:
          'Gdy ModPanel jest zainstalowany, użyj ModPanel.tag(mod, key, title). Oczyszcza mod i key, usuwa | z tytułu, escapuje go i zwraca span:',
        fallbackIntro:
          'Aby Twój Mod działał także bez ModPanel, skopiuj do niego tę funkcję pomocniczą. Bez ModPanel sama tworzy span, więc trzymaj wartości zgodne z powyższymi zasadami:',
      },
      privacy: {
        heading: 'Prywatność',
        body: 'Nie umieszczaj sekretów na kartach. Karta w panelu nie jest bardziej prywatna niż szept na czacie.',
      },
      commands: {
        heading: 'Polecenia',
        intro:
          'Gracze mogą korzystać tylko z kart testowych i tylko wtedy, gdy GM na to pozwala. Wszystkie pozostałe polecenia są dla GM.',
        colCommand: 'Polecenie',
        colDesc: 'Co robi',
      },
      settings: {
        heading: 'Ustawienia',
        intro: 'Zmieniaj je poleceniem !modpanel set lub na stronie Moda w ekranie API Scripts.',
        colKey: 'Ustawienie',
        colName: 'Nazwa',
        colDesc: 'Co robi',
      },
      languages: {
        heading: 'Języki',
        body: 'Karty i ten handout są dostępne w 24 językach.',
        switch: 'Kliknij kod, aby przełączyć na ten język.',
        colCode: 'Kod',
        colName: 'Język',
        colNative: 'Nazwa rodzima',
      },
      credits: {
        heading: 'Autorzy',
        maintainer: 'Autor',
      },
      footer: 'Wpisz !modpanel, aby otworzyć menu.',
    },
  };

  const TRANSLATION$6 = {
    titles: {
      menu: 'ModPanel',
      settings: 'Definições do ModPanel',
      help: 'Comandos do ModPanel',
      test: 'Cartões de teste do Mod Panel for Roll20',
      wizard: 'Assistente de configuração',
      status: 'Estado do grupo',
      note: 'Nota',
      publicCard: 'Mensagem pública',
      journal: 'Folhetos',
    },
    welcome: {
      body: 'O **ModPanel {version}** está instalado. É o complemento da extensão de browser Mod Panel for Roll20: envie os cartões de teste para ver a extensão passar os cartões dos Mods do chat para o seu painel lateral.',
    },
    ready: {
      body: 'O **ModPanel {version}** está pronto.',
      hint: 'Para ver um breve cartão de pronto sempre que a sandbox da API arrancar, ative "{setting}" nas Definições.',
    },
    menu: {
      body: 'Envie cartões de teste para experimentar a extensão Mod Panel for Roll20, ou abra o folheto de Ajuda para saber o que faz e como outros Mods a podem utilizar.',
    },
    test: {
      intro:
        'Cada botão envia um tipo de cartão. Com a extensão, os cartões marcados passam para o painel; sem ela, ficam no chat.',
      wizardStep: 'Passo {step} de {steps}: {text}',
      wizardSize: 'escolha um tamanho.',
      wizardColour: 'escolha uma cor.',
      wizardConfirm: 'confirme.',
      wizardKeyNote: 'Todos os passos têm a mesma chave, por isso cada um substitui o anterior.',
      wizardDone: '**Concluído.** Os três passos estão terminados.',
      wizardCancelled: 'Cancelado.',
      status: 'Pontos de vida de exemplo: **{value}** de {max} (atualizado {count} vezes).',
      statusNote: 'Este cartão tem uma chave, por isso Atualizar substitui-o no painel.',
      note: 'Nota {count}: as notas não têm chave, por isso acumulam-se.',
      plainFirst:
        'Sussurro simples A, sem marcador. A extensão passa-o para o painel como cartão de um Mod, a não ser que "{sender}" esteja na sua lista de remetentes que nunca passam.',
      plainSecond: 'Sussurro simples B, do mesmo remetente, por isso o Roll20 omite o nome.',
      publicBody:
        'Uma mensagem pública, enviada a todos sem marcador. Fica no chat, a menos que assinale "Include public messages from Mods" nas definições (⚙) da extensão.',
    },
    buttons: {
      menu: 'Menu',
      test: 'Cartões de teste',
      help: 'Ajuda',
      settings: 'Definições',
      hideReady: 'Ocultar ao carregar',
      wizard: 'Assistente',
      status: 'Estado',
      note: 'Nota',
      plain: 'Sussurros simples',
      public: 'Mensagem pública',
      small: 'Pequeno',
      large: 'Grande',
      red: 'Vermelho',
      blue: 'Azul',
      confirm: 'Confirmar',
      cancel: 'Cancelar',
      startAgain: 'Recomeçar',
      refresh: 'Atualizar',
    },
    values: {
      on: 'Ligado',
      off: 'Desligado',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos cartões e do folheto de Ajuda.',
      },
      allowPlayerTest: {
        label: 'Os jogadores podem enviar cartões de teste',
        desc: 'Permite que os jogadores enviem os cartões de teste a si próprios. Quando desligado, só o Mestre pode.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um breve cartão com os botões Menu, Ajuda e Definições sempre que a sandbox da API arranca.',
      },
    },
    help: {
      menu: 'Abre o menu.',
      test: 'Abre o menu dos cartões de teste.',
      testParts:
        'Envia um cartão de teste: o assistente, o cartão de estado, uma nota, dois sussurros simples ou uma mensagem pública.',
      set: 'Abre as definições, ou altera uma delas.',
      journal: 'Reconstrói o folheto de Ajuda.',
      help: 'Mostra esta lista de comandos.',
      handout: 'O guia completo está no folheto {handout}.',
    },
    journal: {
      rebuilt: 'O folheto de Ajuda foi reconstruído.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode utilizar esse comando do ModPanel.',
      playerTestOff: 'O Mestre não autorizou os jogadores a enviar os cartões de teste.',
      unknownCommand: 'Comando do ModPanel desconhecido: {command}',
      badSetting: 'Não é possível definir {key} como "{value}".',
      badSettingHint: 'Abra as definições com !modpanel set e utilize os botões.',
      internal: 'Ocorreu um problema no ModPanel. A consola da API tem os detalhes.',
    },
    handout: {
      subtitle: 'Complemento da extensão de browser Mod Panel for Roll20',
      versionLabel: 'Versão',
      overview: {
        heading: 'O que é',
        body: 'O Mod Panel for Roll20 é uma extensão de browser que tira os cartões dos Mods (menus, pedidos, assistentes e cartões de estado) do chat e os coloca num painel lateral, deixando o chat para os jogadores. Passam para lá os cartões que um Mod marca para ela, os cartões sussurrados por qualquer Mod e os cartões dos remetentes que indicar; as mensagens públicas e tudo o resto ficam no chat. Uma definição permite mover também as mensagens públicas dos Mods.',
        unchanged:
          'Altera apenas o que o seu próprio browser mostra. Nada é removido do jogo nem do arquivo do chat. Sem a extensão, ou com ela desligada, o chat mostra todos os cartões exatamente como antes, por isso uma mesa pode juntar jogadores que a usam com jogadores que não a usam.',
      },
      install: {
        heading: 'Instalar a extensão',
        stores: 'A extensão é gratuita. Obtenha-a na loja do seu browser:',
        steps: [
          'Abra a ligação do seu browser e instale a extensão.',
          'Abra ou recarregue o seu jogo do Roll20.',
          'Leia o aviso e depois clique em Agree and start. O painel aparece ao lado do chat.',
        ],
        update: 'A loja mantém-na atualizada.',
        mod: 'Este Mod é opcional: a extensão funciona sem ele. Instale-o para ter os cartões de teste e este guia, e para que outros Mods possam marcar os seus cartões através da API dele.',
      },
      using: {
        heading: 'Utilizar o painel',
        points: [
          'Cada pessoa instala a extensão para si: o Mestre e cada jogador veem apenas os cartões sussurrados a si.',
          'O painel segue o tema claro ou escuro do Roll20, ou pode fixar um deles nas definições (⚙).',
          'Nas definições, escolha uma janela flutuante ou um painel lateral esquerdo. Arraste a janela flutuante pela barra de título e redimensione-a pelo canto. O painel lateral esquerdo fica na margem esquerda do ecrã e desloca a barra de ferramentas do Roll20 para a direita.',
          '⧉ abre o painel numa janela própria, por exemplo num segundo monitor. Feche essa janela, ou clique novamente em ⧉, para trazer o painel de volta.',
          'A lista pendente no topo mostra os cartões de todos os Mods, ou só dos Mods que assinalar.',
          'Os botões do painel funcionam como no chat: um clique executa o comando do Mod em seu nome.',
          '× num cartão dispensa-o; × no título de um Mod limpa esse Mod. – recolhe a janela flutuante para a barra de título; « recolhe o painel lateral esquerdo para uma faixa estreita. Os cartões novos são contados enquanto está recolhido.',
          '"Move cards from any Mod", nas definições (⚙), está ligado de início: todos os cartões que um Mod sussurra passam para o painel, mesmo de Mods que não marcam os seus cartões. Por baixo, indique os remetentes cujos cartões devem passar sempre e os remetentes cujos cartões nunca devem passar. Assinale "Include public messages from Mods" para mover também os cartões que os Mods enviam a todos.',
          'Desmarque "Move Mod cards out of chat" para devolver todos os cartões ao chat de uma só vez, por exemplo se o suporte do Roll20 lhe pedir para desligar as extensões.',
          'Depois de recarregar, o painel reconstrói-se a partir do histórico do chat. Os cartões enviados com noarchive não estão nesse histórico, por isso desaparecem, tal como desaparecem do chat.',
        ],
      },
      testing: {
        heading: 'Cartões de teste',
        intro:
          'Escreva !modpanel test, ou clique em Cartões de teste no menu. Os cartões são sussurrados a quem os pede (também aos jogadores, quando o Mestre o permite):',
        points: [
          'Assistente: três passos que partilham uma chave, por isso o painel mostra só o passo atual. Cancelar termina-o.',
          'Estado: um cartão com chave que Atualizar substitui no mesmo lugar.',
          'Nota: as notas não têm chave, por isso acumulam-se.',
          'Sussurros simples: dois sussurros sem marcador de um segundo remetente, para experimentar a opção de qualquer Mod e as listas de remetentes.',
          'Mensagem pública: enviada a todos. Fica no chat, a menos que assinale "Include public messages from Mods" nas definições (⚙) da extensão.',
        ],
      },
      authors: {
        heading: 'Para autores de Mods',
        intro:
          'Para enviar um cartão para o painel, coloque um span marcador oculto em qualquer ponto do cartão:',
        points: [
          'mod agrupa os seus cartões no painel. Use apenas letras, algarismos, - e _.',
          'key é opcional. Um novo cartão com o mesmo mod e key substitui o anterior, por isso um assistente mostra só o passo atual. Os cartões sem key acumulam-se.',
          'title é opcional e aparece no cabeçalho do cartão. Não pode conter |.',
          'Sem a extensão o span é invisível, porque o Roll20 mantém os spans com display:none, por isso o chat mostra o cartão como de costume.',
          'Nunca coloque parênteses retos duplos (um lançamento inline) no HTML do cartão: o Roll20 lança-os, e um mal formado pode bloquear a sandbox da API.',
          'Um par de asteriscos põe o texto em itálico no chat. Envie &#42; para um asterisco literal.',
        ],
        apiIntro:
          'Com o ModPanel instalado, use ModPanel.tag(mod, key, title). Limpa mod e key, retira | do title, faz o escape e devolve o span:',
        fallbackIntro:
          'Para que o seu Mod funcione mesmo sem o ModPanel, copie para ele esta função auxiliar. Sem o ModPanel, é ela própria que escreve o span, por isso mantenha os valores dentro das regras acima:',
      },
      privacy: {
        heading: 'Privacidade',
        body: 'Não ponha segredos nos cartões. Um cartão no painel não é mais privado do que um sussurro no chat.',
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Os jogadores só podem usar os cartões de teste, e apenas quando o Mestre o permite. Todos os outros comandos são para o Mestre.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Definições',
        intro: 'Altere-as com !modpanel set, ou na página do Mod no ecrã API Scripts.',
        colKey: 'Definição',
        colName: 'Nome',
        colDesc: 'O que faz',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Os cartões e este folheto estão disponíveis em 24 idiomas.',
        switch: 'Clique num código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Créditos',
        maintainer: 'Escrito por',
      },
      footer: 'Escreva !modpanel para abrir o menu.',
    },
  };

  const TRANSLATION$5 = {
    titles: {
      menu: 'ModPanel',
      settings: 'Configurações do ModPanel',
      help: 'Comandos do ModPanel',
      test: 'Cartões de teste do Mod Panel for Roll20',
      wizard: 'Assistente de configuração',
      status: 'Status do grupo',
      note: 'Nota',
      publicCard: 'Mensagem pública',
      journal: 'Folhetos',
    },
    welcome: {
      body: 'O **ModPanel {version}** está instalado. Ele é o complemento da extensão de navegador Mod Panel for Roll20: envie os cartões de teste para ver a extensão levar os cartões de Mods do chat para o painel lateral.',
    },
    ready: {
      body: 'O **ModPanel {version}** está pronto.',
      hint: 'Para ver um breve cartão de pronto sempre que a sandbox da API iniciar, ative "{setting}" nas Configurações.',
    },
    menu: {
      body: 'Envie cartões de teste para experimentar a extensão Mod Panel for Roll20 ou abra o folheto de Ajuda para saber o que ela faz e como outros Mods podem usá-la.',
    },
    test: {
      intro:
        'Cada botão envia um tipo de cartão. Com a extensão, os cartões marcados vão para o painel; sem ela, ficam no chat.',
      wizardStep: 'Passo {step} de {steps}: {text}',
      wizardSize: 'escolha um tamanho.',
      wizardColour: 'escolha uma cor.',
      wizardConfirm: 'confirme.',
      wizardKeyNote: 'Todos os passos têm a mesma chave, então cada um substitui o anterior.',
      wizardDone: '**Pronto.** Os três passos foram concluídos.',
      wizardCancelled: 'Cancelado.',
      status: 'Pontos de vida de exemplo: **{value}** de {max} (atualizado {count} vezes).',
      statusNote: 'Este cartão tem uma chave, então Atualizar o substitui no painel.',
      note: 'Nota {count}: notas não têm chave, então se acumulam.',
      plainFirst:
        'Sussurro simples A, sem marcador. A extensão o move como um cartão de um Mod, a menos que "{sender}" esteja na lista de remetentes que ela nunca deve mover.',
      plainSecond: 'Sussurro simples B, do mesmo remetente, então o Roll20 omite o nome.',
      publicBody:
        'Uma mensagem pública, enviada a todos sem marcador. Ela fica no chat, a menos que você marque "Include public messages from Mods" nas configurações (⚙) da extensão.',
    },
    buttons: {
      menu: 'Menu',
      test: 'Cartões de teste',
      help: 'Ajuda',
      settings: 'Configurações',
      hideReady: 'Ocultar ao carregar',
      wizard: 'Assistente',
      status: 'Status',
      note: 'Nota',
      plain: 'Sussurros simples',
      public: 'Mensagem pública',
      small: 'Pequeno',
      large: 'Grande',
      red: 'Vermelho',
      blue: 'Azul',
      confirm: 'Confirmar',
      cancel: 'Cancelar',
      startAgain: 'Recomeçar',
      refresh: 'Atualizar',
    },
    values: {
      on: 'Ativado',
      off: 'Desativado',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma dos cartões e do folheto de Ajuda.',
      },
      allowPlayerTest: {
        label: 'Jogadores podem enviar cartões de teste',
        desc: 'Permite que os jogadores enviem os cartões de teste para si mesmos. Desativado, só o Mestre pode.',
      },
      showReadyMessage: {
        label: 'Mostrar a mensagem de pronto ao carregar',
        desc: 'Sussurra ao Mestre um breve cartão com os botões Menu, Ajuda e Configurações sempre que a sandbox da API inicia.',
      },
    },
    help: {
      menu: 'Abre o menu.',
      test: 'Abre o menu de cartões de teste.',
      testParts:
        'Envia um cartão de teste: o assistente, o cartão de status, uma nota, dois sussurros simples ou uma mensagem pública.',
      set: 'Abre as configurações ou altera uma delas.',
      journal: 'Recria o folheto de Ajuda.',
      help: 'Mostra esta lista de comandos.',
      handout: 'O guia completo está no folheto {handout}.',
    },
    journal: {
      rebuilt: 'O folheto de Ajuda foi recriado.',
    },
    errors: {
      gmOnly: 'Só o Mestre pode usar esse comando do ModPanel.',
      playerTestOff: 'O Mestre não permitiu que os jogadores enviem os cartões de teste.',
      unknownCommand: 'Comando do ModPanel desconhecido: {command}',
      badSetting: 'Não é possível definir {key} como "{value}".',
      badSettingHint: 'Abra as configurações com !modpanel set e use os botões.',
      internal: 'Algo deu errado no ModPanel. O console da API tem os detalhes.',
    },
    handout: {
      subtitle: 'Complemento da extensão de navegador Mod Panel for Roll20',
      versionLabel: 'Versão',
      overview: {
        heading: 'O que é',
        body: 'Mod Panel for Roll20 é uma extensão de navegador que leva os cartões de Mods (menus, perguntas, assistentes e cartões de status) do chat para um painel lateral, deixando o chat para os jogadores. Ela move os cartões que um Mod marca para ela, os cartões sussurrados por qualquer Mod e os cartões de remetentes que você listar; mensagens públicas e todo o resto ficam no chat. Uma configuração permite mover também as mensagens públicas dos Mods.',
        unchanged:
          'Ela muda apenas o que o seu próprio navegador mostra. Nada é removido do jogo nem do arquivo do chat. Sem a extensão, ou com ela desligada, o chat mostra todos os cartões exatamente como antes, então uma mesa pode misturar jogadores que a usam com jogadores que não a usam.',
      },
      install: {
        heading: 'Instalando a extensão',
        stores: 'A extensão é gratuita. Baixe-a na loja do seu navegador:',
        steps: [
          'Abra o link do seu navegador e instale a extensão.',
          'Abra ou recarregue seu jogo no Roll20.',
          'Leia o aviso e depois clique em Agree and start. O painel aparece ao lado do chat.',
        ],
        update: 'A loja a mantém atualizada.',
        mod: 'Este Mod é opcional: a extensão funciona sem ele. Instale-o para ter os cartões de teste e este guia, e para que outros Mods possam marcar seus cartões pela API dele.',
      },
      using: {
        heading: 'Usando o painel',
        points: [
          'Cada pessoa instala a extensão para si: o Mestre e cada jogador veem apenas os cartões sussurrados para eles.',
          'O painel segue o tema claro ou escuro do Roll20, ou você pode fixar um deles nas configurações (⚙).',
          'Nas configurações, escolha uma janela flutuante ou um painel lateral esquerdo. Arraste a janela flutuante pela barra de título e redimensione-a pelo canto. O painel lateral esquerdo fica na borda esquerda da tela e move a barra de ferramentas do Roll20 para a direita.',
          '⧉ abre o painel em uma janela própria, por exemplo em um segundo monitor. Feche essa janela, ou clique em ⧉ de novo, para trazer o painel de volta.',
          'O menu suspenso no topo mostra os cartões de todos os Mods, ou só dos Mods que você marcar.',
          'Os botões no painel funcionam como no chat: um clique executa o comando do Mod como você.',
          '× em um cartão o descarta; × no título de um Mod limpa aquele Mod. – recolhe a janela flutuante para a barra de título; « recolhe o painel lateral esquerdo para uma faixa estreita. Os cartões novos são contados enquanto ele está recolhido.',
          '"Move cards from any Mod", nas configurações (⚙), vem ativado de início: todo cartão que um Mod sussurra vai para o painel, mesmo de Mods que não marcam seus cartões. Abaixo dele, liste os remetentes cujos cartões devem sempre ser movidos e os remetentes cujos cartões nunca devem ser movidos. Marque "Include public messages from Mods" para mover também os cartões que os Mods enviam a todos.',
          'Desmarque "Move Mod cards out of chat" para devolver todos os cartões ao chat de uma vez, por exemplo se o suporte do Roll20 pedir para você desativar as extensões.',
          'Depois de recarregar, o painel se reconstrói a partir do histórico do chat. Cartões enviados com noarchive não estão nesse histórico, então somem, assim como somem do chat.',
        ],
      },
      testing: {
        heading: 'Cartões de teste',
        intro:
          'Digite !modpanel test ou clique em Cartões de teste no menu. Os cartões são sussurrados para quem pedir (jogadores também, quando o Mestre permitir):',
        points: [
          'Assistente: três passos que compartilham uma chave, então o painel mostra só o passo atual. Cancelar o encerra.',
          'Status: um cartão com chave que Atualizar substitui no lugar.',
          'Nota: notas não têm chave, então se acumulam.',
          'Sussurros simples: dois sussurros sem marcador de um segundo remetente, para testar a opção de qualquer Mod e as listas de remetentes.',
          'Mensagem pública: enviada a todos. Ela fica no chat, a menos que você marque "Include public messages from Mods" nas configurações (⚙) da extensão.',
        ],
      },
      authors: {
        heading: 'Para autores de Mods',
        intro:
          'Para enviar um cartão ao painel, coloque um span marcador oculto em qualquer lugar dentro do cartão:',
        points: [
          'mod agrupa seus cartões no painel. Use apenas letras, dígitos, - e _.',
          'key é opcional. Um novo cartão com o mesmo mod e key substitui o anterior, então um assistente mostra só o passo atual. Cartões sem key se acumulam.',
          'title é opcional e aparece no cabeçalho do cartão. Não pode conter |.',
          'Sem a extensão o span é invisível, porque o Roll20 mantém spans com display:none, então o chat mostra o cartão normalmente.',
          'Nunca coloque colchetes duplos (uma rolagem inline) no HTML do cartão: o Roll20 os rola, e um malformado pode travar a sandbox da API.',
          'Um par de asteriscos deixa o texto em itálico no chat. Envie &#42; para um asterisco literal.',
        ],
        apiIntro:
          'Com o ModPanel instalado, use ModPanel.tag(mod, key, title). Ele limpa mod e key, remove | do title, faz o escape e retorna o span:',
        fallbackIntro:
          'Para que seu Mod funcione mesmo sem o ModPanel, copie esta função auxiliar nele. Sem o ModPanel ela mesma escreve o span, então mantenha os valores dentro das regras acima:',
      },
      privacy: {
        heading: 'Privacidade',
        body: 'Não coloque segredos nos cartões. Um cartão no painel não é mais privado do que um sussurro no chat.',
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Os jogadores só podem usar os cartões de teste, e só quando o Mestre permitir. Todos os outros comandos são para o Mestre.',
        colCommand: 'Comando',
        colDesc: 'O que faz',
      },
      settings: {
        heading: 'Configurações',
        intro: 'Altere-as com !modpanel set ou na página do Mod na tela API Scripts.',
        colKey: 'Configuração',
        colName: 'Nome',
        colDesc: 'O que faz',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Os cartões e este folheto estão disponíveis em 24 idiomas.',
        switch: 'Clique em um código para mudar para esse idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nome nativo',
      },
      credits: {
        heading: 'Créditos',
        maintainer: 'Escrito por',
      },
      footer: 'Digite !modpanel para abrir o menu.',
    },
  };

  const TRANSLATION$4 = {
    titles: {
      menu: 'ModPanel',
      settings: 'Настройки ModPanel',
      help: 'Команды ModPanel',
      test: 'Тестовые карточки Mod Panel for Roll20',
      wizard: 'Мастер настройки',
      status: 'Состояние отряда',
      note: 'Заметка',
      publicCard: 'Публичное сообщение',
      journal: 'Раздаточные материалы',
    },
    welcome: {
      body: '**ModPanel {version}** установлен. Это Mod-компаньон браузерного расширения Mod Panel for Roll20: отправьте тестовые карточки, чтобы увидеть, как расширение переносит карточки Mod из чата в боковую панель.',
    },
    ready: {
      body: '**ModPanel {version}** готов.',
      hint: 'Чтобы при каждом запуске песочницы API видеть короткую карточку готовности, включите «{setting}» в Настройках.',
    },
    menu: {
      body: 'Отправьте тестовые карточки, чтобы опробовать расширение Mod Panel for Roll20, или откройте раздаточный материал Справки, чтобы узнать, что оно делает и как его могут использовать другие Mod.',
    },
    test: {
      intro:
        'Каждая кнопка отправляет свой вид карточки. С расширением отмеченные карточки переходят в его панель; без него они остаются в чате.',
      wizardStep: 'Шаг {step} из {steps}: {text}',
      wizardSize: 'выберите размер.',
      wizardColour: 'выберите цвет.',
      wizardConfirm: 'подтвердите.',
      wizardKeyNote: 'У всех шагов один и тот же ключ, поэтому каждый заменяет предыдущий.',
      wizardDone: '**Готово.** Все три шага пройдены.',
      wizardCancelled: 'Отменено.',
      status: 'Пример хитов: **{value}** из {max} (обновлено {count} раз).',
      statusNote: 'У этой карточки есть ключ, поэтому Обновить заменяет её в панели.',
      note: 'Заметка {count}: у заметок нет ключа, поэтому они накапливаются.',
      plainFirst:
        'Обычный шёпот A, без метки. Расширение переносит его как карточку от Mod, если только «{sender}» нет в его списке отправителей, которых никогда не переносить.',
      plainSecond: 'Обычный шёпот B от того же отправителя, поэтому Roll20 не показывает имя.',
      publicBody:
        'Публичное сообщение, отправленное всем без метки. Оно остаётся в чате, если не включить Include public messages from Mods в настройках (⚙) расширения.',
    },
    buttons: {
      menu: 'Меню',
      test: 'Тест-карточки',
      help: 'Справка',
      settings: 'Настройки',
      hideReady: 'Скрыть при запуске',
      wizard: 'Мастер',
      status: 'Состояние',
      note: 'Заметка',
      plain: 'Обычный шёпот',
      public: 'Публичное',
      small: 'Малый',
      large: 'Большой',
      red: 'Красный',
      blue: 'Синий',
      confirm: 'Подтвердить',
      cancel: 'Отмена',
      startAgain: 'Заново',
      refresh: 'Обновить',
    },
    values: {
      on: 'Вкл.',
      off: 'Выкл.',
    },
    settings: {
      language: {
        label: 'Язык',
        desc: 'Язык карточек и раздаточного материала Справки.',
      },
      allowPlayerTest: {
        label: 'Игроки могут отправлять тестовые карточки',
        desc: 'Разрешает игрокам отправлять тестовые карточки себе. Если выключено, это может только ГМ.',
      },
      showReadyMessage: {
        label: 'Сообщение о готовности при запуске',
        desc: 'При каждом запуске песочницы API шепчет ГМ короткую карточку с кнопками Меню, Справка и Настройки.',
      },
    },
    help: {
      menu: 'Открыть меню.',
      test: 'Открыть меню тестовых карточек.',
      testParts:
        'Отправить одну тестовую карточку: мастер, карточку состояния, заметку, два обычных шёпота или публичное сообщение.',
      set: 'Открыть настройки или изменить одну из них.',
      journal: 'Пересоздать раздаточный материал Справки.',
      help: 'Показать этот список команд.',
      handout: 'Полное руководство находится в раздаточном материале {handout}.',
    },
    journal: {
      rebuilt: 'Раздаточный материал Справки пересоздан.',
    },
    errors: {
      gmOnly: 'Эту команду ModPanel может использовать только ГМ.',
      playerTestOff: 'ГМ не разрешил игрокам отправлять тестовые карточки.',
      unknownCommand: 'Неизвестная команда ModPanel: {command}',
      badSetting: 'Нельзя установить {key} в «{value}».',
      badSettingHint: 'Откройте настройки командой !modpanel set и используйте кнопки.',
      internal: 'В ModPanel что-то пошло не так. Подробности в консоли API.',
    },
    handout: {
      subtitle: 'Компаньон браузерного расширения Mod Panel for Roll20',
      versionLabel: 'Версия',
      overview: {
        heading: 'Что это',
        body: 'Mod Panel for Roll20 — браузерное расширение, которое переносит карточки Mod (меню, запросы, мастера и карточки состояния) из чата в боковую панель, оставляя чат игрокам. Оно переносит карточки, которые Mod отметил для панели, карточки, отправленные шёпотом любым Mod, и карточки от отправителей из вашего списка; публичные сообщения и всё остальное остаются в чате. В настройках можно включить перенос и публичных сообщений от Mod.',
        unchanged:
          'Меняется только то, что показывает ваш собственный браузер. Из игры и архива чата ничего не удаляется. Без расширения или когда оно выключено, чат показывает каждую карточку точно так же, как раньше, поэтому за одним столом могут быть и игроки с расширением, и без него.',
      },
      install: {
        heading: 'Установка расширения',
        stores: 'Расширение бесплатное. Установите его из магазина своего браузера:',
        steps: [
          'Откройте ссылку для своего браузера и установите расширение.',
          'Откройте или перезагрузите свою игру Roll20.',
          'Прочитайте уведомление и нажмите Agree and start. Панель появится рядом с чатом.',
        ],
        update: 'Магазин обновляет его автоматически.',
        mod: 'Этот Mod необязателен: расширение работает и без него. Установите его, чтобы получить тестовые карточки и это руководство, а также чтобы другие Mod могли отмечать свои карточки через его API.',
      },
      using: {
        heading: 'Работа с панелью',
        points: [
          'Каждый устанавливает расширение для себя: ГМ и каждый игрок видят только карточки, прошёптанные им.',
          'Панель следует светлой или тёмной теме Roll20; в настройках (⚙) можно закрепить одну из них.',
          'В настройках выберите плавающее окно или левую боковую панель. Плавающее окно перетаскивайте за заголовок, а размер меняйте за угол. Левая боковая панель находится у левого края экрана и сдвигает панель инструментов Roll20 вправо.',
          '⧉ открывает панель в отдельном окне, например на втором мониторе. Закройте это окно или нажмите ⧉ ещё раз, чтобы вернуть панель.',
          'Раскрывающийся список вверху показывает карточки всех Mod или только тех, что вы отметите.',
          'Кнопки в панели работают так же, как в чате: нажатие запускает команду Mod от вашего имени.',
          '× на карточке закрывает её; × на заголовке Mod очищает карточки этого Mod. – сворачивает плавающее окно до заголовка; « сворачивает левую боковую панель в узкую полосу. Пока она свёрнута, новые карточки подсчитываются.',
          'Параметр Move cards from any Mod в настройках (⚙) изначально включён: каждая карточка, которую Mod отправляет шёпотом, переносится в панель, даже от Mod, которые не отмечают свои карточки. Ниже укажите отправителей, чьи карточки нужно переносить всегда, и отправителей, чьи карточки не нужно переносить никогда. Включите Include public messages from Mods, чтобы переносить и карточки, которые Mod отправляют всем.',
          'Снимите флажок Move Mod cards out of chat, чтобы сразу вернуть все карточки в чат, например если поддержка Roll20 просит отключить расширения.',
          'После перезагрузки панель восстанавливается из истории чата. Карточек, отправленных с noarchive, в этой истории нет, поэтому они исчезают, как и из чата.',
        ],
      },
      testing: {
        heading: 'Тестовые карточки',
        intro:
          'Введите !modpanel test или нажмите Тест-карточки в меню. Карточки шепчутся тому, кто их запросил (и игрокам, если ГМ это разрешает):',
        points: [
          'Мастер: три шага с общим ключом, поэтому панель показывает только текущий шаг. Отмена завершает его.',
          'Состояние: карточка с ключом, которую Обновить заменяет на месте.',
          'Заметка: у заметок нет ключа, поэтому они накапливаются.',
          'Обычный шёпот: два неотмеченных шёпота от второго отправителя, чтобы опробовать настройку для любого Mod и списки отправителей.',
          'Публичное сообщение: отправляется всем. Оно остаётся в чате, если не включить Include public messages from Mods в настройках (⚙) расширения.',
        ],
      },
      authors: {
        heading: 'Для авторов Mod',
        intro:
          'Чтобы отправить карточку в панель, поместите в любое место карточки скрытый span-маркер:',
        points: [
          'mod группирует ваши карточки в панели. Используйте только буквы, цифры, - и _.',
          'key необязателен. Новая карточка с теми же mod и key заменяет прежнюю, поэтому мастер показывает только текущий шаг. Карточки без key накапливаются.',
          'title необязателен и показывается в заголовке карточки. Он не должен содержать |.',
          'Без расширения span невидим, потому что Roll20 сохраняет span с display:none, и чат показывает карточку как обычно.',
          'Никогда не вставляйте двойные квадратные скобки (встроенный бросок) в HTML карточки: Roll20 выполняет их, а ошибочный бросок может подвесить песочницу API.',
          'Пара звёздочек делает текст в чате курсивом. Для буквальной звёздочки отправляйте &#42;.',
        ],
        apiIntro:
          'Если ModPanel установлен, используйте ModPanel.tag(mod, key, title). Функция очищает mod и key, убирает | из заголовка, экранирует его и возвращает span:',
        fallbackIntro:
          'Чтобы ваш Mod работал и без ModPanel, скопируйте в него эту вспомогательную функцию. Без ModPanel она сама создаёт span, поэтому соблюдайте для значений правила выше:',
      },
      privacy: {
        heading: 'Конфиденциальность',
        body: 'Не помещайте секреты в карточки. Карточка на панели не более приватна, чем шёпот в чате.',
      },
      commands: {
        heading: 'Команды',
        intro:
          'Игроки могут пользоваться только тестовыми карточками, и только если ГМ это разрешает. Все остальные команды — для ГМ.',
        colCommand: 'Команда',
        colDesc: 'Что делает',
      },
      settings: {
        heading: 'Настройки',
        intro: 'Меняйте их командой !modpanel set или на странице Mod на экране API Scripts.',
        colKey: 'Настройка',
        colName: 'Название',
        colDesc: 'Что делает',
      },
      languages: {
        heading: 'Языки',
        body: 'Карточки и этот материал доступны на 24 языках.',
        switch: 'Нажмите код, чтобы переключиться на этот язык.',
        colCode: 'Код',
        colName: 'Язык',
        colNative: 'Самоназвание',
      },
      credits: {
        heading: 'Авторы',
        maintainer: 'Автор',
      },
      footer: 'Введите !modpanel, чтобы открыть меню.',
    },
  };

  const TRANSLATION$3 = {
    titles: {
      menu: 'ModPanel',
      settings: 'Ajustes de ModPanel',
      help: 'Comandos de ModPanel',
      test: 'Tarjetas de prueba de Mod Panel for Roll20',
      wizard: 'Asistente de configuración',
      status: 'Estado del grupo',
      note: 'Nota',
      publicCard: 'Mensaje público',
      journal: 'Folletos',
    },
    welcome: {
      body: '**ModPanel {version}** está instalado. Es el complemento de la extensión de navegador Mod Panel for Roll20: envía las tarjetas de prueba para ver cómo la extensión pasa las tarjetas de los Mods del chat a su panel lateral.',
    },
    ready: {
      body: '**ModPanel {version}** está listo.',
      hint: 'Para ver una breve tarjeta de listo cada vez que se inicie el sandbox de la API, activa "{setting}" en Ajustes.',
    },
    menu: {
      body: 'Envía tarjetas de prueba para probar la extensión Mod Panel for Roll20, o abre el folleto de Ayuda para saber qué hace y cómo pueden usarla otros Mods.',
    },
    test: {
      intro:
        'Cada botón envía un tipo de tarjeta. Con la extensión, las tarjetas marcadas pasan a su panel; sin ella, se quedan en el chat.',
      wizardStep: 'Paso {step} de {steps}: {text}',
      wizardSize: 'elige un tamaño.',
      wizardColour: 'elige un color.',
      wizardConfirm: 'confirma.',
      wizardKeyNote:
        'Todos los pasos tienen la misma clave, así que cada uno sustituye al anterior.',
      wizardDone: '**Hecho.** Los tres pasos están terminados.',
      wizardCancelled: 'Cancelado.',
      status: 'Puntos de golpe de ejemplo: **{value}** de {max} (actualizado {count} veces).',
      statusNote: 'Esta tarjeta tiene clave, así que Actualizar la sustituye en el panel.',
      note: 'Nota {count}: las notas no tienen clave, así que se apilan.',
      plainFirst:
        'Susurro simple A, sin marcador. La extensión lo mueve como tarjeta de un Mod, salvo que "{sender}" esté en su lista de remitentes que nunca se mueven.',
      plainSecond: 'Susurro simple B, del mismo remitente, así que Roll20 omite el nombre.',
      publicBody:
        'Un mensaje público, enviado a todos sin marcador. Se queda en el chat, salvo que marques "Include public messages from Mods" en los ajustes (⚙) de la extensión.',
    },
    buttons: {
      menu: 'Menú',
      test: 'Tarjetas de prueba',
      help: 'Ayuda',
      settings: 'Ajustes',
      hideReady: 'Ocultar al cargar',
      wizard: 'Asistente',
      status: 'Estado',
      note: 'Nota',
      plain: 'Susurros simples',
      public: 'Mensaje público',
      small: 'Pequeño',
      large: 'Grande',
      red: 'Rojo',
      blue: 'Azul',
      confirm: 'Confirmar',
      cancel: 'Cancelar',
      startAgain: 'Empezar de nuevo',
      refresh: 'Actualizar',
    },
    values: {
      on: 'Activado',
      off: 'Desactivado',
    },
    settings: {
      language: {
        label: 'Idioma',
        desc: 'Idioma de las tarjetas y del folleto de Ayuda.',
      },
      allowPlayerTest: {
        label: 'Los jugadores pueden enviar tarjetas de prueba',
        desc: 'Permite que los jugadores se envíen a sí mismos las tarjetas de prueba. Si está desactivado, solo puede el DJ.',
      },
      showReadyMessage: {
        label: 'Mostrar el mensaje de listo al cargar',
        desc: 'Susurra al DJ una breve tarjeta con los botones Menú, Ayuda y Ajustes cada vez que se inicia el sandbox de la API.',
      },
    },
    help: {
      menu: 'Abre el menú.',
      test: 'Abre el menú de tarjetas de prueba.',
      testParts:
        'Envía una tarjeta de prueba: el asistente, la tarjeta de estado, una nota, dos susurros simples o un mensaje público.',
      set: 'Abre los ajustes o cambia uno.',
      journal: 'Reconstruye el folleto de Ayuda.',
      help: 'Muestra esta lista de comandos.',
      handout: 'La guía completa está en el folleto {handout}.',
    },
    journal: {
      rebuilt: 'Se ha reconstruido el folleto de Ayuda.',
    },
    errors: {
      gmOnly: 'Solo el DJ puede usar ese comando de ModPanel.',
      playerTestOff: 'El DJ no ha permitido que los jugadores envíen las tarjetas de prueba.',
      unknownCommand: 'Comando de ModPanel desconocido: {command}',
      badSetting: 'No se puede poner {key} en "{value}".',
      badSettingHint: 'Abre los ajustes con !modpanel set y usa los botones.',
      internal: 'Algo ha fallado en ModPanel. La consola de la API tiene los detalles.',
    },
    handout: {
      subtitle: 'Complemento de la extensión de navegador Mod Panel for Roll20',
      versionLabel: 'Versión',
      overview: {
        heading: 'Qué es',
        body: 'Mod Panel for Roll20 es una extensión de navegador que saca las tarjetas de los Mods (menús, preguntas, asistentes y tarjetas de estado) del chat y las lleva a un panel lateral, así el chat queda para los jugadores. Mueve las tarjetas que un Mod marca para ella, las tarjetas que susurra cualquier Mod y las tarjetas de los remitentes que indiques; los mensajes públicos y todo lo demás se quedan en el chat. Un ajuste permite mover también los mensajes públicos de los Mods.',
        unchanged:
          'Solo cambia lo que muestra tu propio navegador. No se elimina nada de la partida ni del archivo del chat. Sin la extensión, o con ella desactivada, el chat muestra todas las tarjetas exactamente igual que antes, así que en una mesa pueden convivir jugadores que la usan y jugadores que no.',
      },
      install: {
        heading: 'Instalar la extensión',
        stores: 'La extensión es gratuita. Consíguela en la tienda de tu navegador:',
        steps: [
          'Abre el enlace de tu navegador e instala la extensión.',
          'Abre o recarga tu partida de Roll20.',
          'Lee el aviso y luego haz clic en Agree and start. El panel aparece junto al chat.',
        ],
        update: 'La tienda la mantiene actualizada.',
        mod: 'Este Mod es opcional: la extensión funciona sin él. Instálalo para tener las tarjetas de prueba y esta guía, y para que otros Mods puedan marcar sus tarjetas mediante su API.',
      },
      using: {
        heading: 'Usar el panel',
        points: [
          'Cada uno instala la extensión para sí mismo: el DJ y cada jugador solo ven las tarjetas que se les susurran.',
          'El panel sigue el tema claro u oscuro de Roll20, o puedes fijar uno de ellos en los ajustes (⚙).',
          'En los ajustes, elige una ventana flotante o un panel lateral izquierdo. Arrastra la ventana flotante por su barra de título y cambia su tamaño desde la esquina. El panel lateral izquierdo se sitúa en el borde izquierdo de la pantalla y desplaza la barra de herramientas de Roll20 hacia la derecha.',
          '⧉ abre el panel en su propia ventana, por ejemplo en un segundo monitor. Cierra esa ventana o vuelve a hacer clic en ⧉ para recuperar el panel.',
          'El menú desplegable de la parte superior muestra las tarjetas de todos los Mods o solo las de los Mods que marques.',
          'Los botones del panel funcionan igual que en el chat: un clic ejecuta el comando del Mod como si fueras tú.',
          '× en una tarjeta la descarta; × en el encabezado de un Mod vacía ese Mod. – contrae la ventana flotante a su barra de título; « contrae el panel lateral izquierdo a una franja estrecha. Las tarjetas nuevas se cuentan mientras está contraído.',
          '"Move cards from any Mod", en los ajustes (⚙), está activado de inicio: todas las tarjetas que susurra un Mod pasan al panel, incluso de Mods que no marcan sus tarjetas. Debajo, indica los remitentes cuyas tarjetas deben moverse siempre y los remitentes cuyas tarjetas no deben moverse nunca. Marca "Include public messages from Mods" para mover también las tarjetas que los Mods envían a todos.',
          'Desmarca "Move Mod cards out of chat" para devolver todas las tarjetas al chat de una vez, por ejemplo si el soporte de Roll20 te pide que desactives las extensiones.',
          'Tras recargar, el panel se reconstruye a partir del historial del chat. Las tarjetas enviadas con noarchive no están en ese historial, así que desaparecen, igual que del chat.',
        ],
      },
      testing: {
        heading: 'Tarjetas de prueba',
        intro:
          'Escribe !modpanel test o haz clic en Tarjetas de prueba en el menú. Las tarjetas se susurran a quien las pida (también a los jugadores, si el DJ lo permite):',
        points: [
          'Asistente: tres pasos que comparten una clave, así que el panel solo muestra el paso actual. Cancelar lo termina.',
          'Estado: una tarjeta con clave que Actualizar sustituye en su sitio.',
          'Nota: las notas no tienen clave, así que se apilan.',
          'Susurros simples: dos susurros sin marcador de un segundo remitente, para probar el ajuste de cualquier Mod y las listas de remitentes.',
          'Mensaje público: enviado a todos. Se queda en el chat, salvo que marques "Include public messages from Mods" en los ajustes (⚙) de la extensión.',
        ],
      },
      authors: {
        heading: 'Para autores de Mods',
        intro:
          'Para enviar una tarjeta al panel, pon un span marcador oculto en cualquier parte de la tarjeta:',
        points: [
          'mod agrupa tus tarjetas en el panel. Usa solo letras, dígitos, - y _.',
          'key es opcional. Una tarjeta nueva con el mismo mod y key sustituye a la anterior, así que un asistente solo muestra su paso actual. Las tarjetas sin key se apilan.',
          'title es opcional y se muestra en la cabecera de la tarjeta. No puede contener |.',
          'Sin la extensión el span es invisible, porque Roll20 conserva los spans con display:none, así que el chat muestra la tarjeta como siempre.',
          'Nunca pongas corchetes dobles (una tirada en línea) en el HTML de la tarjeta: Roll20 los tira, y uno mal formado puede bloquear el sandbox de la API.',
          'Un par de asteriscos pone el texto en cursiva en el chat. Envía &#42; para un asterisco literal.',
        ],
        apiIntro:
          'Con ModPanel instalado, usa ModPanel.tag(mod, key, title). Limpia mod y key, quita | del title, lo escapa y devuelve el span:',
        fallbackIntro:
          'Para que tu Mod funcione también sin ModPanel, copia en él esta función auxiliar. Sin ModPanel escribe el span por sí misma, así que respeta las reglas de arriba en los valores:',
      },
      privacy: {
        heading: 'Privacidad',
        body: 'No pongas secretos en las tarjetas. Una tarjeta en el panel no es más privada que un susurro en el chat.',
      },
      commands: {
        heading: 'Comandos',
        intro:
          'Los jugadores solo pueden usar las tarjetas de prueba, y solo cuando el DJ lo permite. Todos los demás comandos son para el DJ.',
        colCommand: 'Comando',
        colDesc: 'Qué hace',
      },
      settings: {
        heading: 'Ajustes',
        intro: 'Cámbialos con !modpanel set o en la página del Mod en la pantalla API Scripts.',
        colKey: 'Ajuste',
        colName: 'Nombre',
        colDesc: 'Qué hace',
      },
      languages: {
        heading: 'Idiomas',
        body: 'Las tarjetas y este folleto están disponibles en 24 idiomas.',
        switch: 'Haz clic en un código para cambiar a ese idioma.',
        colCode: 'Código',
        colName: 'Idioma',
        colNative: 'Nombre nativo',
      },
      credits: {
        heading: 'Créditos',
        maintainer: 'Escrito por',
      },
      footer: 'Escribe !modpanel para abrir el menú.',
    },
  };

  const TRANSLATION$2 = {
    titles: {
      menu: 'ModPanel',
      settings: 'Inställningar för ModPanel',
      help: 'Kommandon för ModPanel',
      test: 'Testkort för Mod Panel for Roll20',
      wizard: 'Installationsguide',
      status: 'Gruppens status',
      note: 'Anteckning',
      publicCard: 'Offentligt meddelande',
      journal: 'Handouts',
    },
    welcome: {
      body: '**ModPanel {version}** är installerat. Det är följeslagare till webbläsartillägget Mod Panel for Roll20: skicka testkorten för att se tillägget flytta Mod-kort från chatten till sin sidopanel.',
    },
    ready: {
      body: '**ModPanel {version}** är redo.',
      hint: 'Slå på "{setting}" under Inställningar för att se ett kort redo-kort varje gång API-sandlådan startar.',
    },
    menu: {
      body: 'Skicka testkort för att prova tillägget Mod Panel for Roll20, eller öppna hjälp-handouten för att läsa vad det gör och hur andra Mods kan använda det.',
    },
    test: {
      intro:
        'Varje knapp skickar en sorts kort. Med tillägget flyttas markerade kort till dess panel; utan det stannar de i chatten.',
      wizardStep: 'Steg {step} av {steps}: {text}',
      wizardSize: 'välj en storlek.',
      wizardColour: 'välj en färg.',
      wizardConfirm: 'bekräfta.',
      wizardKeyNote: 'Alla steg har samma nyckel, så varje steg ersätter det föregående.',
      wizardDone: '**Klart.** Alla tre stegen är slutförda.',
      wizardCancelled: 'Avbrutet.',
      status: 'Exempel på kroppspoäng: **{value}** av {max} (uppdaterat {count} gånger).',
      statusNote: 'Det här kortet har en nyckel, så Uppdatera ersätter det i panelen.',
      note: 'Anteckning {count}: anteckningar har ingen nyckel, så de staplas.',
      plainFirst:
        'Vanlig viskning A, utan markör. Tillägget flyttar den som ett kort från en Mod, om inte "{sender}" finns i dess lista över avsändare som aldrig ska flyttas.',
      plainSecond: 'Vanlig viskning B, från samma avsändare, så Roll20 utelämnar namnet.',
      publicBody:
        'Ett offentligt meddelande, skickat till alla utan markör. Det stannar i chatten, om du inte markerar "Include public messages from Mods" i tilläggets inställningar (⚙).',
    },
    buttons: {
      menu: 'Meny',
      test: 'Testkort',
      help: 'Hjälp',
      settings: 'Inställningar',
      hideReady: 'Dölj vid start',
      wizard: 'Guide',
      status: 'Status',
      note: 'Anteckning',
      plain: 'Vanliga viskningar',
      public: 'Offentligt meddelande',
      small: 'Liten',
      large: 'Stor',
      red: 'Röd',
      blue: 'Blå',
      confirm: 'Bekräfta',
      cancel: 'Avbryt',
      startAgain: 'Börja om',
      refresh: 'Uppdatera',
    },
    values: {
      on: 'På',
      off: 'Av',
    },
    settings: {
      language: {
        label: 'Språk',
        desc: 'Språk för korten och hjälp-handouten.',
      },
      allowPlayerTest: {
        label: 'Spelare får skicka testkort',
        desc: 'Låt spelare skicka testkorten till sig själva. När det är av kan bara spelledaren göra det.',
      },
      showReadyMessage: {
        label: 'Visa redo-meddelandet vid start',
        desc: 'Viska ett kort kort med knapparna Meny, Hjälp och Inställningar till spelledaren varje gång API-sandlådan startar.',
      },
    },
    help: {
      menu: 'Öppna menyn.',
      test: 'Öppna menyn med testkort.',
      testParts:
        'Skicka ett testkort: guiden, statuskortet, en anteckning, två vanliga viskningar eller ett offentligt meddelande.',
      set: 'Öppna inställningarna, eller ändra en av dem.',
      journal: 'Bygg om hjälp-handouten.',
      help: 'Visa den här kommandolistan.',
      handout: 'Den fullständiga guiden finns i handouten {handout}.',
    },
    journal: {
      rebuilt: 'Hjälp-handouten har byggts om.',
    },
    errors: {
      gmOnly: 'Bara spelledaren kan använda det ModPanel-kommandot.',
      playerTestOff: 'Spelledaren har inte tillåtit spelare att skicka testkorten.',
      unknownCommand: 'Okänt ModPanel-kommando: {command}',
      badSetting: 'Kan inte sätta {key} till "{value}".',
      badSettingHint: 'Öppna inställningarna med !modpanel set och använd knapparna.',
      internal: 'Något gick fel i ModPanel. API-konsolen har detaljerna.',
    },
    handout: {
      subtitle: 'Följeslagare till webbläsartillägget Mod Panel for Roll20',
      versionLabel: 'Version',
      overview: {
        heading: 'Vad det är',
        body: 'Mod Panel for Roll20 är ett webbläsartillägg som flyttar Mod-kort (menyer, frågor, guider och statuskort) från chatten till en sidopanel, så att chatten blir kvar åt spelarna. Det flyttar kort som en Mod markerar för tillägget, kort som viskas av vilken Mod som helst och kort från avsändare du listar; offentliga meddelanden och allt annat stannar i chatten. En inställning kan flytta även offentliga meddelanden från Mods.',
        unchanged:
          'Det ändrar bara vad din egen webbläsare visar. Ingenting tas bort från spelet eller dess chattarkiv. Utan tillägget, eller när det är avstängt, visar chatten alla kort precis som förut, så vid ett bord kan spelare som använder det blandas med spelare som inte gör det.',
      },
      install: {
        heading: 'Installera tillägget',
        stores: 'Tillägget är gratis. Hämta det i webbläsarens butik:',
        steps: [
          'Öppna länken för din webbläsare och installera tillägget.',
          'Öppna eller ladda om ditt Roll20-spel.',
          'Läs meddelandet och klicka sedan på Agree and start. Panelen visas bredvid chatten.',
        ],
        update: 'Butiken håller det uppdaterat.',
        mod: 'Den här Mod:en är valfri: tillägget fungerar utan den. Installera den för att få testkorten och den här guiden, och för att andra Mods ska kunna markera sina kort via dess API.',
      },
      using: {
        heading: 'Använda panelen',
        points: [
          'Var och en installerar tillägget själv: spelledaren och varje spelare ser bara de kort som viskas till dem.',
          'Panelen följer Roll20:s ljusa eller mörka tema, eller så kan du låsa den till ett av dem i inställningarna (⚙).',
          'Välj ett flytande fönster eller en vänster sidopanel i inställningarna. Dra det flytande fönstret i namnlisten och ändra storlek från hörnet. Den vänstra sidopanelen ligger vid skärmens vänstra kant och flyttar Roll20:s verktygsfält åt höger.',
          '⧉ öppnar panelen i ett eget fönster, till exempel på en andra skärm. Stäng det fönstret, eller klicka på ⧉ igen, för att få tillbaka panelen.',
          'Rullgardinsmenyn högst upp visar kort från alla Mods, eller bara från de Mods du kryssar i.',
          'Knapparna i panelen fungerar som i chatten: ett klick kör Mod-kommandot som du.',
          '× på ett kort stänger det; × på en Mod-rubrik rensar den Mod:en. – fäller ihop det flytande fönstret till namnlisten; « fäller ihop den vänstra sidopanelen till en smal remsa. Nya kort räknas medan den är ihopfälld.',
          '"Move cards from any Mod" i inställningarna (⚙) är påslagen från början: varje kort som en Mod viskar flyttas till panelen, även från Mods som inte markerar sina kort. Under den kan du lista avsändare vars kort alltid ska flyttas, och avsändare vars kort aldrig ska flyttas. Markera "Include public messages from Mods" för att även flytta kort som Mods skickar till alla.',
          'Bocka ur "Move Mod cards out of chat" för att lägga tillbaka alla kort i chatten på en gång, till exempel om Roll20:s support ber dig stänga av tillägg.',
          'Efter en omladdning bygger panelen upp sig igen från chatthistoriken. Kort som skickats med noarchive finns inte i den historiken, så de är borta, precis som från chatten.',
        ],
      },
      testing: {
        heading: 'Testkort',
        intro:
          'Skriv !modpanel test, eller klicka på Testkort i menyn. Korten viskas till den som ber om dem (även spelare, när spelledaren tillåter det):',
        points: [
          'Guide: tre steg som delar en nyckel, så panelen visar bara det aktuella steget. Avbryt avslutar den.',
          'Status: ett kort med en nyckel som Uppdatera ersätter på plats.',
          'Anteckning: anteckningar har ingen nyckel, så de staplas.',
          'Vanliga viskningar: två omarkerade viskningar från en andra avsändare, för att prova inställningen för alla Mods och avsändarlistorna.',
          'Offentligt meddelande: skickas till alla. Det stannar i chatten, om du inte markerar "Include public messages from Mods" i tilläggets inställningar (⚙).',
        ],
      },
      authors: {
        heading: 'För Mod-författare',
        intro:
          'Lägg ett dolt markör-span var som helst i kortet för att skicka kortet till panelen:',
        points: [
          'mod grupperar dina kort i panelen. Använd bara bokstäver, siffror, - och _.',
          'key är valfri. Ett nytt kort med samma mod och key ersätter det tidigare, så en guide visar bara sitt aktuella steg. Kort utan key staplas.',
          'title är valfri och visas i kortets rubrik. Den får inte innehålla |.',
          'Utan tillägget är span-elementet osynligt, eftersom Roll20 behåller spans med display:none, så chatten visar kortet som vanligt.',
          'Lägg aldrig dubbla hakparenteser (ett inline-slag) i kortets HTML: Roll20 slår dem, och ett felaktigt slag kan låsa API-sandlådan.',
          'Ett par asterisker gör text kursiv i chatten. Skicka &#42; för en bokstavlig asterisk.',
        ],
        apiIntro:
          'När ModPanel är installerat använder du ModPanel.tag(mod, key, title). Den rensar mod och key, tar bort | från title, escapar den och returnerar span-elementet:',
        fallbackIntro:
          'Kopiera den här hjälpfunktionen till din Mod så att den fungerar även utan ModPanel. Utan ModPanel skriver den span-elementet själv, så håll värdena inom reglerna ovan:',
      },
      privacy: {
        heading: 'Integritet',
        body: 'Lägg inga hemligheter i kort. Ett kort i panelen är inte mer privat än en viskning i chatten.',
      },
      commands: {
        heading: 'Kommandon',
        intro:
          'Spelare kan bara använda testkorten, och bara när spelledaren tillåter det. Alla andra kommandon är för spelledaren.',
        colCommand: 'Kommando',
        colDesc: 'Vad det gör',
      },
      settings: {
        heading: 'Inställningar',
        intro: 'Ändra dem med !modpanel set, eller på Mod-sidan i skärmen API Scripts.',
        colKey: 'Inställning',
        colName: 'Namn',
        colDesc: 'Vad den gör',
      },
      languages: {
        heading: 'Språk',
        body: 'Korten och den här handouten finns på 24 språk.',
        switch: 'Klicka på en kod för att byta till det språket.',
        colCode: 'Kod',
        colName: 'Språk',
        colNative: 'Eget namn',
      },
      credits: {
        heading: 'Medverkande',
        maintainer: 'Skrivet av',
      },
      footer: 'Skriv !modpanel för menyn.',
    },
  };

  const TRANSLATION$1 = {
    titles: {
      menu: 'ModPanel',
      settings: 'ModPanel Ayarları',
      help: 'ModPanel Komutları',
      test: 'Mod Panel for Roll20 Test Kartları',
      wizard: 'Kurulum sihirbazı',
      status: 'Grup durumu',
      note: 'Not',
      publicCard: 'Herkese açık mesaj',
      journal: 'Belgeler',
    },
    welcome: {
      body: '**ModPanel {version}** yüklendi. Mod Panel for Roll20 tarayıcı uzantısının yardımcısıdır: uzantının Mod kartlarını sohbetten yan paneline nasıl taşıdığını görmek için test kartlarını gönderin.',
    },
    ready: {
      body: '**ModPanel {version}** hazır.',
      hint: 'API sandbox her başladığında kısa bir hazır kartı görmek için Ayarlar\'da "{setting}" seçeneğini açın.',
    },
    menu: {
      body: 'Mod Panel for Roll20 uzantısını denemek için test kartları gönderin ya da ne işe yaradığını ve diğer Modların onu nasıl kullanabileceğini öğrenmek için Yardım belgesini açın.',
    },
    test: {
      intro:
        'Her düğme bir tür kart gönderir. Uzantı varken işaretli kartlar paneline taşınır; uzantı yokken sohbette kalır.',
      wizardStep: 'Adım {step} / {steps}: {text}',
      wizardSize: 'bir boyut seçin.',
      wizardColour: 'bir renk seçin.',
      wizardConfirm: 'onaylayın.',
      wizardKeyNote: 'Her adımın anahtarı aynıdır, bu yüzden her adım bir öncekinin yerini alır.',
      wizardDone: '**Tamam.** Üç adımın hepsi bitti.',
      wizardCancelled: 'İptal edildi.',
      status: 'Örnek can puanı: **{value}** / {max} ({count} kez yenilendi).',
      statusNote: 'Bu kartın bir anahtarı var, bu yüzden Yenile onu panelde değiştirir.',
      note: 'Not {count}: notların anahtarı yoktur, bu yüzden üst üste eklenir.',
      plainFirst:
        'İşaretsiz düz fısıltı A. Uzantı bunu bir Moddan gelen kart olarak taşır; ancak "{sender}" uzantının hiç taşınmayacak göndericiler listesindeyse taşımaz.',
      plainSecond: 'Aynı göndericiden düz fısıltı B, bu yüzden Roll20 adı göstermez.',
      publicBody:
        'İşaretsiz olarak herkese gönderilen herkese açık bir mesaj. Uzantının ayarlarında (⚙) "Include public messages from Mods" seçeneğini işaretlemediğiniz sürece sohbette kalır.',
    },
    buttons: {
      menu: 'Menü',
      test: 'Test kartları',
      help: 'Yardım',
      settings: 'Ayarlar',
      hideReady: 'Açılışta gizle',
      wizard: 'Sihirbaz',
      status: 'Durum',
      note: 'Not',
      plain: 'Düz fısıltılar',
      public: 'Herkese açık mesaj',
      small: 'Küçük',
      large: 'Büyük',
      red: 'Kırmızı',
      blue: 'Mavi',
      confirm: 'Onayla',
      cancel: 'İptal',
      startAgain: 'Baştan başla',
      refresh: 'Yenile',
    },
    values: {
      on: 'Açık',
      off: 'Kapalı',
    },
    settings: {
      language: {
        label: 'Dil',
        desc: 'Kartların ve Yardım belgesinin dili.',
      },
      allowPlayerTest: {
        label: 'Oyuncular test kartı gönderebilir',
        desc: 'Oyuncuların test kartlarını kendilerine göndermesine izin verir. Kapalıyken yalnızca GM gönderebilir.',
      },
      showReadyMessage: {
        label: 'Açılışta hazır mesajını göster',
        desc: "API sandbox her başladığında GM'e Menü, Yardım ve Ayarlar düğmeleri olan kısa bir kart fısıldar.",
      },
    },
    help: {
      menu: 'Menüyü açar.',
      test: 'Test kartları menüsünü açar.',
      testParts:
        'Bir test kartı gönderir: sihirbaz, durum kartı, bir not, iki düz fısıltı ya da herkese açık bir mesaj.',
      set: 'Ayarları açar ya da birini değiştirir.',
      journal: 'Yardım belgesini yeniden oluşturur.',
      help: 'Bu komut listesini gösterir.',
      handout: 'Tam kılavuz {handout} belgesindedir.',
    },
    journal: {
      rebuilt: 'Yardım belgesi yeniden oluşturuldu.',
    },
    errors: {
      gmOnly: 'Bu ModPanel komutunu yalnızca GM kullanabilir.',
      playerTestOff: 'GM, oyuncuların test kartı göndermesine izin vermedi.',
      unknownCommand: 'Bilinmeyen ModPanel komutu: {command}',
      badSetting: '{key} ayarı "{value}" olarak ayarlanamıyor.',
      badSettingHint: 'Ayarları !modpanel set ile açın ve düğmeleri kullanın.',
      internal: "ModPanel'de bir şeyler ters gitti. Ayrıntılar API konsolunda.",
    },
    handout: {
      subtitle: 'Mod Panel for Roll20 tarayıcı uzantısının yardımcısı',
      versionLabel: 'Sürüm',
      overview: {
        heading: 'Nedir',
        body: 'Mod Panel for Roll20, Mod kartlarını (menüler, sorular, sihirbazlar ve durum kartları) sohbetten çıkarıp bir yan panele taşıyan bir tarayıcı uzantısıdır; böylece sohbet oyunculara kalır. Bir Modun onun için işaretlediği kartları, herhangi bir Modun fısıldadığı kartları ve listelediğiniz göndericilerden gelen kartları taşır; herkese açık mesajlar ve geri kalan her şey sohbette kalır. Bir ayarla Modların herkese açık mesajları da taşınabilir.',
        unchanged:
          'Yalnızca kendi tarayıcınızın gösterdiklerini değiştirir. Oyundan ya da sohbet arşivinden hiçbir şey silinmez. Uzantı yokken ya da kapalıyken sohbet her kartı tam eskisi gibi gösterir; bu yüzden aynı masada uzantıyı kullanan ve kullanmayan oyuncular bir arada oynayabilir.',
      },
      install: {
        heading: 'Uzantıyı kurmak',
        stores: 'Uzantı ücretsizdir. Tarayıcınızın mağazasından edinin:',
        steps: [
          'Tarayıcınızın bağlantısını açın ve uzantıyı kurun.',
          'Roll20 oyununuzu açın ya da yeniden yükleyin.',
          'Bildirimi okuyun, ardından Agree and start düğmesine tıklayın. Panel sohbetin yanında görünür.',
        ],
        update: 'Mağaza uzantıyı güncel tutar.',
        mod: "Bu Mod isteğe bağlıdır: uzantı onsuz da çalışır. Test kartlarını ve bu kılavuzu edinmek ve diğer Modların kartlarını onun API'si üzerinden işaretleyebilmesi için kurun.",
      },
      using: {
        heading: 'Paneli kullanmak',
        points: [
          'Herkes uzantıyı kendisi kurar: GM ve her oyuncu yalnızca kendilerine fısıldanan kartları görür.',
          'Panel, Roll20’nin açık ya da koyu temasına uyar; isterseniz ayarlarda (⚙) ikisinden birine sabitleyebilirsiniz.',
          'Ayarlarda kayan pencereyi ya da sol yan paneli seçin. Kayan pencereyi başlık çubuğundan sürükleyin, köşesinden boyutlandırın. Sol yan panel ekranın sol kenarında durur ve Roll20 araç çubuğunu sağa kaydırır.',
          '⧉ paneli kendi penceresinde açar, örneğin ikinci bir monitörde. Paneli geri getirmek için o pencereyi kapatın ya da ⧉ simgesine yeniden tıklayın.',
          'Üstteki açılır liste tüm Modların ya da yalnızca işaretlediğiniz Modların kartlarını gösterir.',
          'Paneldeki düğmeler sohbetteki gibi çalışır: bir tıklama Mod komutunu sizin adınıza çalıştırır.',
          'Bir karttaki × onu kapatır; bir Mod başlığındaki × o Modu temizler. – kayan pencereyi başlık çubuğuna daraltır; « sol yan paneli dar bir şeride daraltır. Daraltılmışken yeni kartlar sayılır.',
          'Ayarlardaki (⚙) "Move cards from any Mod" başlangıçta açıktır: bir Modun fısıldadığı her kart, kartlarını işaretlemeyen Modlardan gelse bile panele taşınır. Onun altında, kartları her zaman taşınacak göndericileri ve kartları hiçbir zaman taşınmayacak göndericileri listeleyin. Modların herkese gönderdiği kartları da taşımak için "Include public messages from Mods" seçeneğini işaretleyin.',
          'Tüm kartları bir kerede sohbete geri koymak için "Move Mod cards out of chat" işaretini kaldırın; örneğin Roll20 desteği uzantıları kapatmanızı isterse.',
          'Yeniden yüklemeden sonra panel kendini sohbet geçmişinden yeniden oluşturur. noarchive ile gönderilen kartlar bu geçmişte yoktur, bu yüzden sohbetten olduğu gibi panelden de kaybolurlar.',
        ],
      },
      testing: {
        heading: 'Test kartları',
        intro:
          "!modpanel test yazın ya da menüde Test kartları'na tıklayın. Kartlar isteyen kişiye fısıldanır (GM izin verirse oyunculara da):",
        points: [
          'Sihirbaz: tek bir anahtarı paylaşan üç adım, bu yüzden panel yalnızca geçerli adımı gösterir. İptal onu sonlandırır.',
          "Durum: Yenile'nin yerinde değiştirdiği, anahtarlı bir kart.",
          'Not: notların anahtarı yoktur, bu yüzden üst üste eklenir.',
          'Düz fısıltılar: herhangi bir Mod ayarını ve gönderen listelerini denemek için ikinci bir göndericiden iki işaretsiz fısıltı.',
          'Herkese açık mesaj: herkese gönderilir. Uzantının ayarlarında (⚙) "Include public messages from Mods" seçeneğini işaretlemediğiniz sürece sohbette kalır.',
        ],
      },
      authors: {
        heading: 'Mod yazarları için',
        intro:
          'Bir kartı panele göndermek için kartın içinde herhangi bir yere gizli bir işaretçi span koyun:',
        points: [
          'mod kartlarınızı panelde gruplar. Yalnızca harf, rakam, - ve _ kullanın.',
          'key isteğe bağlıdır. Aynı mod ve key ile gelen yeni bir kart öncekinin yerini alır, böylece bir sihirbaz yalnızca geçerli adımını gösterir. key olmayan kartlar üst üste eklenir.',
          'title isteğe bağlıdır ve kartın başlığında gösterilir. | içeremez.',
          'Uzantı yokken span görünmez, çünkü Roll20 display:none olan spanları korur; bu yüzden sohbet kartı her zamanki gibi gösterir.',
          "Kart HTML'ine asla çift köşeli parantez (satır içi zar atışı) koymayın: Roll20 onları atar ve hatalı biri API sandbox'ı kilitleyebilir.",
          'Bir çift yıldız işareti sohbette metni italik yapar. Düz bir yıldız işareti için &#42; gönderin.',
        ],
        apiIntro:
          "ModPanel kuruluyken ModPanel.tag(mod, key, title) kullanın. mod ve key değerlerini temizler, title içinden | işaretini kaldırır, kaçış uygular ve span'ı döndürür:",
        fallbackIntro:
          "Modunuzun ModPanel olmadan da çalışması için bu yardımcıyı ona kopyalayın. ModPanel yokken span'ı kendisi yazar, bu yüzden değerleri yukarıdaki kurallara uygun tutun:",
      },
      privacy: {
        heading: 'Gizlilik',
        body: 'Kartlara sır koymayın. Paneldeki bir kart, sohbetteki bir fısıltıdan daha gizli değildir.',
      },
      commands: {
        heading: 'Komutlar',
        intro:
          'Oyuncular yalnızca test kartlarını kullanabilir, o da GM izin verdiğinde. Diğer tüm komutlar GM içindir.',
        colCommand: 'Komut',
        colDesc: 'Ne yapar',
      },
      settings: {
        heading: 'Ayarlar',
        intro:
          'Bunları !modpanel set ile ya da API Scripts ekranındaki Mod sayfasından değiştirin.',
        colKey: 'Ayar',
        colName: 'Ad',
        colDesc: 'Ne yapar',
      },
      languages: {
        heading: 'Diller',
        body: 'Kartlar ve bu belge 24 dilde sunulur.',
        switch: 'O dile geçmek için bir koda tıklayın.',
        colCode: 'Kod',
        colName: 'Dil',
        colNative: 'Yerel adı',
      },
      credits: {
        heading: 'Emeği geçenler',
        maintainer: 'Yazan',
      },
      footer: 'Menü için !modpanel yazın.',
    },
  };

  const TRANSLATION = {
    titles: {
      menu: 'ModPanel',
      settings: 'Налаштування ModPanel',
      help: 'Команди ModPanel',
      test: 'Тестові картки Mod Panel for Roll20',
      wizard: 'Майстер налаштування',
      status: 'Стан загону',
      note: 'Нотатка',
      publicCard: 'Публічне повідомлення',
      journal: 'Роздаткові матеріали',
    },
    welcome: {
      body: '**ModPanel {version}** встановлено. Це Mod-компаньйон браузерного розширення Mod Panel for Roll20: надішліть тестові картки, щоб побачити, як розширення переносить картки Mod із чату до бічної панелі.',
    },
    ready: {
      body: '**ModPanel {version}** готовий.',
      hint: 'Щоб під час кожного запуску пісочниці API бачити коротку картку готовності, увімкніть «{setting}» у Налаштуваннях.',
    },
    menu: {
      body: 'Надішліть тестові картки, щоб випробувати розширення Mod Panel for Roll20, або відкрийте роздатковий матеріал Довідки, щоб дізнатися, що воно робить і як ним можуть користуватися інші Mod.',
    },
    test: {
      intro:
        'Кожна кнопка надсилає свій вид картки. З розширенням позначені картки переходять до його панелі; без нього вони лишаються в чаті.',
      wizardStep: 'Крок {step} з {steps}: {text}',
      wizardSize: 'виберіть розмір.',
      wizardColour: 'виберіть колір.',
      wizardConfirm: 'підтвердьте.',
      wizardKeyNote: 'Усі кроки мають однаковий ключ, тож кожен замінює попередній.',
      wizardDone: '**Готово.** Усі три кроки виконано.',
      wizardCancelled: 'Скасовано.',
      status: 'Приклад хітів: **{value}** з {max} (оновлено {count} разів).',
      statusNote: 'Ця картка має ключ, тож Оновити замінює її в панелі.',
      note: 'Нотатка {count}: нотатки не мають ключа, тож вони накопичуються.',
      plainFirst:
        'Звичайний шепіт A, без позначки. Розширення переносить його як картку від Mod, якщо тільки «{sender}» немає в його списку відправників, яких ніколи не переносити.',
      plainSecond: 'Звичайний шепіт B від того самого відправника, тож Roll20 не показує імені.',
      publicBody:
        'Публічне повідомлення, надіслане всім без позначки. Воно лишається в чаті, якщо не ввімкнути Include public messages from Mods у налаштуваннях (⚙) розширення.',
    },
    buttons: {
      menu: 'Меню',
      test: 'Тест-картки',
      help: 'Довідка',
      settings: 'Налаштування',
      hideReady: 'Сховати під час запуску',
      wizard: 'Майстер',
      status: 'Стан',
      note: 'Нотатка',
      plain: 'Звичайний шепіт',
      public: 'Публічне',
      small: 'Малий',
      large: 'Великий',
      red: 'Червоний',
      blue: 'Синій',
      confirm: 'Підтвердити',
      cancel: 'Скасувати',
      startAgain: 'Спочатку',
      refresh: 'Оновити',
    },
    values: {
      on: 'Увімк.',
      off: 'Вимк.',
    },
    settings: {
      language: {
        label: 'Мова',
        desc: 'Мова карток і роздаткового матеріалу Довідки.',
      },
      allowPlayerTest: {
        label: 'Гравці можуть надсилати тестові картки',
        desc: 'Дозволяє гравцям надсилати тестові картки собі. Якщо вимкнено, це може лише ГМ.',
      },
      showReadyMessage: {
        label: 'Повідомлення про готовність під час запуску',
        desc: 'Під час кожного запуску пісочниці API шепоче ГМ коротку картку з кнопками Меню, Довідка й Налаштування.',
      },
    },
    help: {
      menu: 'Відкрити меню.',
      test: 'Відкрити меню тестових карток.',
      testParts:
        'Надіслати одну тестову картку: майстер, картку стану, нотатку, два звичайні шепоти або публічне повідомлення.',
      set: 'Відкрити налаштування або змінити одне з них.',
      journal: 'Перебудувати роздатковий матеріал Довідки.',
      help: 'Показати цей список команд.',
      handout: 'Повний посібник міститься в роздатковому матеріалі {handout}.',
    },
    journal: {
      rebuilt: 'Роздатковий матеріал Довідки перебудовано.',
    },
    errors: {
      gmOnly: 'Цю команду ModPanel може використовувати лише ГМ.',
      playerTestOff: 'ГМ не дозволив гравцям надсилати тестові картки.',
      unknownCommand: 'Невідома команда ModPanel: {command}',
      badSetting: 'Не вдається встановити {key} на «{value}».',
      badSettingHint: 'Відкрийте налаштування командою !modpanel set і скористайтеся кнопками.',
      internal: 'У ModPanel щось пішло не так. Подробиці в консолі API.',
    },
    handout: {
      subtitle: 'Компаньйон браузерного розширення Mod Panel for Roll20',
      versionLabel: 'Версія',
      overview: {
        heading: 'Що це',
        body: 'Mod Panel for Roll20 — браузерне розширення, яке переносить картки Mod (меню, запити, майстри й картки стану) із чату до бічної панелі, залишаючи чат гравцям. Воно переносить картки, які Mod позначив для панелі, картки, надіслані шепотом будь-яким Mod, і картки від відправників із вашого списку; публічні повідомлення й усе інше лишаються в чаті. У налаштуваннях можна ввімкнути перенесення й публічних повідомлень від Mod.',
        unchanged:
          'Змінюється лише те, що показує ваш власний браузер. З гри та архіву чату нічого не видаляється. Без розширення або коли воно вимкнене, чат показує кожну картку точно так само, як раніше, тож за одним столом можуть бути й гравці з розширенням, і без нього.',
      },
      install: {
        heading: 'Встановлення розширення',
        stores: 'Розширення безкоштовне. Встановіть його з магазину свого браузера:',
        steps: [
          'Відкрийте посилання для свого браузера й встановіть розширення.',
          'Відкрийте або перезавантажте свою гру Roll20.',
          'Прочитайте сповіщення й натисніть Agree and start. Панель зʼявиться поруч із чатом.',
        ],
        update: 'Магазин оновлює його автоматично.',
        mod: 'Цей Mod необовʼязковий: розширення працює і без нього. Встановіть його, щоб отримати тестові картки й цей посібник, а також щоб інші Mod могли позначати свої картки через його API.',
      },
      using: {
        heading: 'Робота з панеллю',
        points: [
          'Кожен встановлює розширення для себе: ГМ і кожен гравець бачать лише картки, прошептані їм.',
          'Панель відповідає світлій або темній темі Roll20; у налаштуваннях (⚙) можна закріпити одну з них.',
          'У налаштуваннях виберіть плаваюче вікно або ліву бічну панель. Плаваюче вікно перетягуйте за заголовок, а розмір змінюйте за кут. Ліва бічна панель розташована біля лівого краю екрана й зсуває панель інструментів Roll20 праворуч.',
          '⧉ відкриває панель в окремому вікні, наприклад на другому моніторі. Закрийте це вікно або натисніть ⧉ ще раз, щоб повернути панель.',
          'Розкривний список угорі показує картки всіх Mod або лише тих, які ви позначите.',
          'Кнопки в панелі працюють так само, як у чаті: натискання запускає команду Mod від вашого імені.',
          '× на картці закриває її; × на заголовку Mod очищує картки цього Mod. – згортає плаваюче вікно до заголовка; « згортає ліву бічну панель у вузьку смугу. Поки вона згорнута, нові картки підраховуються.',
          'Параметр Move cards from any Mod у налаштуваннях (⚙) спочатку ввімкнено: кожна картка, яку Mod надсилає шепотом, переноситься до панелі, навіть від Mod, які не позначають своїх карток. Нижче вкажіть відправників, чиї картки треба переносити завжди, і відправників, чиї картки не треба переносити ніколи. Увімкніть Include public messages from Mods, щоб переносити й картки, які Mod надсилають усім.',
          'Зніміть позначку Move Mod cards out of chat, щоб одразу повернути всі картки до чату, наприклад якщо підтримка Roll20 просить вимкнути розширення.',
          'Після перезавантаження панель відновлюється з історії чату. Карток, надісланих із noarchive, у цій історії немає, тож вони зникають, як і з чату.',
        ],
      },
      testing: {
        heading: 'Тестові картки',
        intro:
          'Введіть !modpanel test або натисніть Тест-картки в меню. Картки шепочуться тому, хто їх запросив (і гравцям, якщо ГМ це дозволяє):',
        points: [
          'Майстер: три кроки зі спільним ключем, тож панель показує лише поточний крок. Скасувати завершує його.',
          'Стан: картка з ключем, яку Оновити замінює на місці.',
          'Нотатка: нотатки не мають ключа, тож вони накопичуються.',
          'Звичайний шепіт: два непозначені шепоти від другого відправника, щоб випробувати налаштування для будь-якого Mod і списки відправників.',
          'Публічне повідомлення: надсилається всім. Воно лишається в чаті, якщо не ввімкнути Include public messages from Mods у налаштуваннях (⚙) розширення.',
        ],
      },
      authors: {
        heading: 'Для авторів Mod',
        intro: 'Щоб надіслати картку до панелі, вставте будь-де в картці прихований span-маркер:',
        points: [
          'mod групує ваші картки в панелі. Використовуйте лише літери, цифри, - і _.',
          'key необовʼязковий. Нова картка з тими самими mod і key замінює попередню, тож майстер показує лише поточний крок. Картки без key накопичуються.',
          'title необовʼязковий і показується в заголовку картки. Він не повинен містити |.',
          'Без розширення span невидимий, бо Roll20 зберігає span із display:none, і чат показує картку як зазвичай.',
          'Ніколи не вставляйте подвійні квадратні дужки (вбудований кидок) у HTML картки: Roll20 їх виконує, а помилковий кидок може підвісити пісочницю API.',
          'Пара зірочок робить текст у чаті курсивом. Для буквальної зірочки надсилайте &#42;.',
        ],
        apiIntro:
          'Якщо ModPanel встановлено, використовуйте ModPanel.tag(mod, key, title). Функція очищує mod і key, прибирає | із заголовка, екранує його й повертає span:',
        fallbackIntro:
          'Щоб ваш Mod працював і без ModPanel, скопіюйте до нього цю допоміжну функцію. Без ModPanel вона сама створює span, тож дотримуйтеся для значень правил вище:',
      },
      privacy: {
        heading: 'Конфіденційність',
        body: 'Не розміщуйте секретів у картках. Картка на панелі не приватніша за шепіт у чаті.',
      },
      commands: {
        heading: 'Команди',
        intro:
          'Гравці можуть користуватися лише тестовими картками, і лише якщо ГМ це дозволяє. Усі інші команди — для ГМ.',
        colCommand: 'Команда',
        colDesc: 'Що робить',
      },
      settings: {
        heading: 'Налаштування',
        intro: 'Змінюйте їх командою !modpanel set або на сторінці Mod на екрані API Scripts.',
        colKey: 'Налаштування',
        colName: 'Назва',
        colDesc: 'Що робить',
      },
      languages: {
        heading: 'Мови',
        body: 'Картки й цей матеріал доступні 24 мовами.',
        switch: 'Натисніть код, щоб перемкнутися на цю мову.',
        colCode: 'Код',
        colName: 'Мова',
        colNative: 'Власна назва',
      },
      credits: {
        heading: 'Автори',
        maintainer: 'Автор',
      },
      footer: 'Введіть !modpanel, щоб відкрити меню.',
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

  // An option such as --dry-run or +name (not a hyphen inside a word).
  const OPTION_IN_TEXT = /(?<![\p{L}\p{N}])[+-]{1,2}[a-z][\w-]*/giu;

  // A chat command with the plain words after it.
  const COMMAND_IN_TEXT = /![a-z][\w-]*(?: [a-z][\w-]*)*/gi;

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

  // Persistent state: settings and one-time notices.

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
    if (entry[1] === 'boolean') {
      const b = parseBoolean(raw);
      return b === null ? { ok: false } : { ok: true, value: b };
    }
    const locale = normalizeLocale(toText(raw));
    return locale ? { ok: true, value: locale } : { ok: false };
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
   * Returns a fresh state.
   *
   * @returns {object} State.
   */
  function freshState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      config: { ...DEFAULT_CONFIG },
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
      if (!(key in s) || typeof s[key] !== typeof fresh[key] || s[key] === null) {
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

  // Chat cards and one-line messages in the house style. Every card ModPanel
  // whispers carries its own Mod Panel marker (mod id "modpanel"), so the
  // extension shows it in the panel; a card with a key replaces the one before.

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

  // A one-line message: a small card with its own background and text colour,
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
    const icon = `<img src="${HANDOUT_ICON}" alt="" style="${CHAT_ICON_STYLE}">`;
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
   * @param {{key?: string, panelTitle?: string}} [panel] Mod Panel key (cards
   *   with a key replace each other; cards without one stack) and title (the
   *   card's title when left out).
   * @returns {void}
   */
  function whisper(playerId, title, content, panel = {}) {
    const body = Array.isArray(content) ? content.join('') : content;
    const marker = tag(PANEL_MOD_ID, panel.key || '', panel.panelTitle ?? title);
    sendChat(SCRIPT_NAME, `/w ${whisperTarget(playerId)} ${buildCard(title, body, marker)}`, null, {
      noarchive: true,
    });
  }

  /**
   * Sends a styled card to everyone. It has no marker, so it stays in chat
   * unless the extension is set to include Mods' public messages.
   *
   * @param {string} title Card header text.
   * @param {string} body HTML body content.
   * @returns {void}
   */
  function broadcast(title, body) {
    sendChat(SCRIPT_NAME, buildCard(title, body));
  }

  /**
   * Builds a one-line message: a small box with its own colours.
   *
   * @param {string} html Trusted HTML.
   * @returns {string} HTML string.
   */
  function buildLine(html) {
    return `<div style="${directed(LINE_STYLE)}">${ltrCode(html)}</div>`;
  }

  /**
   * Sends a one-line message with no marker, from a second sender name and kept
   * in the chat archive, as an existing Mod would send it.
   *
   * @param {string|null} playerId Roll20 player ID.
   * @param {string} html Trusted HTML.
   * @returns {void}
   */
  function whisperPlain(playerId, html) {
    sendChat(PLAIN_SENDER, `/w ${whisperTarget(playerId)} ${buildLine(html)}`);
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

  // Shared look and saving for ModPanel's handouts.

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
   * under it (escaped). The Mod's icon is the handout's journal avatar, so the
   * header does not repeat it.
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
   * Gives the Help handout the journal icon, so a handout made before the icon
   * (or by an older version) gets it at start-up.
   *
   * @returns {number} How many handouts were changed.
   */
  function ensureHandoutIcons() {
    let changed = 0;
    for (const handout of findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })) {
      if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
        handout.set('avatar', HANDOUT_ICON);
        changed += 1;
      }
    }
    return changed;
  }

  /**
   * Creates or updates a GM-only handout, removing duplicates with the same name.
   *
   * @param {string} name Handout name.
   * @param {string} html Notes HTML.
   * @returns {object|null} The handout.
   */
  function upsertHandout(name, html) {
    const [primary, ...duplicates] = findObjs({ _type: 'handout', name });
    const handout = primary || createObj('handout', { name, avatar: HANDOUT_ICON });
    if (!handout) {
      return null;
    }
    if (handout.get('inplayerjournals')) {
      handout.set('inplayerjournals', '');
    }
    if (handout.get('controlledby')) {
      handout.set('controlledby', '');
    }
    if (!String(handout.get('avatar') || '').includes(HANDOUT_ICON_PATH)) {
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

  // The Help handout (GM only).

  // Width of a language code button in the Help handout's Languages table.
  const LOCALE_BUTTON_PX = 80;

  // Code shown in the For Mod Authors section (not translated).
  const MARKER_EXAMPLE = `<span style="display:none">${MARKER_PREFIX}|<mod>|<key>|<title></span>`;
  const API_EXAMPLE = [
    "const marker = ModPanel.tag('mymod', 'turn-prompt', 'Turn prompt');",
    "sendChat('MyMod', '/w gm <div style=\"…\">' + marker + '…card…</div>');",
  ].join('\n');
  const FALLBACK_EXAMPLE = [
    "const panelTag = (mod, key = '', title = '') =>",
    '  globalThis.ModPanel',
    '    ? globalThis.ModPanel.tag(mod, key, title)',
    `    : '<span style="display:none">${MARKER_PREFIX}|' + mod + '|' + key + '|' + title + '</span>';`,
  ].join('\n');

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
   * primary button; the others are secondary ones.
   *
   * @param {object} locale Locale metadata.
   * @param {string} current Locale code in use.
   * @returns {string} HTML holding the button.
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
   * Builds the list of store pages for the extension, one per browser.
   *
   * @returns {string} HTML.
   */
  function buildStoreList() {
    const items = STORE_LINKS.map(
      ({ browser, name, url }) =>
        `<li style="${STYLE.li}">${browser}: <a href="${url}" style="${STYLE.link}">${name}</a></li>`
    );
    return `<ul>${items.join('')}</ul>`;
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
    const p = (key) => `<p style="${STYLE.p}">${h(key)}</p>`;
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
    const { maintainer } = AUTHOR_LINKS;
    const html = `<div style="${STYLE.outer}${getDirectionStyle(lang)}">
    ${handoutHeader(SCRIPT_NAME, `${t('handout.versionLabel', lang)} ${SCRIPT_VERSION} • ${t('handout.subtitle', lang)}`)}
    ${section('overview', p('overview.body') + p('overview.unchanged'))}
    ${section('install', p('install.stores') + buildStoreList() + list(raw('install.steps'), true) + p('install.update') + p('install.mod'))}
    ${section('using', list(raw('using.points')))}
    ${section('testing', p('testing.intro') + list(raw('testing.points')))}
    ${section('authors', p('authors.intro') + codeBlock(MARKER_EXAMPLE, lang) + list(raw('authors.points')) + p('authors.apiIntro') + codeBlock(API_EXAMPLE, lang) + p('authors.fallbackIntro') + codeBlock(FALLBACK_EXAMPLE, lang))}
    ${section('privacy', p('privacy.body'))}
    ${section('commands', `${p('commands.intro')}${table([t('handout.commands.colCommand', lang), t('handout.commands.colDesc', lang)], commands, lang)}`)}
    ${section('settings', `${p('settings.intro')}${table([t('handout.settings.colKey', lang), t('handout.settings.colName', lang), t('handout.settings.colDesc', lang)], settings, lang)}`)}
    ${section('languages', `<p style="${STYLE.p}">${h('languages.body')} ${h('languages.switch')}</p>${table([t('handout.languages.colCode', lang), t('handout.languages.colName', lang), t('handout.languages.colNative', lang)], locales, lang)}`)}
    ${section('credits', `<p style="${STYLE.p}">${h('credits.maintainer')} <a href="${maintainer.profile}" style="${STYLE.link}">${maintainer.name}</a> • <a href="${maintainer.github}" style="${STYLE.link}">GitHub</a></p>`)}
    <div style="${STYLE.footer}">${SCRIPT_NAME} ${SCRIPT_VERSION} • ${h('footer')}</div>
  </div>`;
    return keepCodeLtr(html, lang);
  }

  /**
   * Creates or refreshes the Help handout.
   *
   * @returns {object|null} The handout.
   */
  function installHandouts() {
    return upsertHandout(HANDOUT_HELP_NAME, buildHelpHtml(getConfig().language));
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

  // The GM's menu, the settings card and the command list.

  /**
   * Returns a button that opens the Help handout, or runs `help` when the
   * handout is missing.
   *
   * @returns {object} Button from button().
   */
  function helpHandoutButton() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    const target = handout ? `http://journal.roll20.net/handout/${handout.id}` : `${COMMAND} help`;
    return buildSecondaryButton(tr('buttons.help'), target);
  }

  /**
   * Sends the GM's menu.
   *
   * @returns {void}
   */
  function sendMainMenu() {
    whisper(
      null,
      tr('titles.menu'),
      [
        `<div>${escapeHtml(tr('menu.body'))}</div>`,
        buildButtonGrid(
          [
            buildButton(tr('buttons.test'), `${COMMAND} test`),
            buildSecondaryButton(tr('buttons.help'), `${COMMAND} help`),
            buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
          ],
          2
        ),
      ],
      { key: 'menu' }
    );
  }

  /**
   * Returns the button that changes one setting.
   *
   * @param {string} key Setting.
   * @param {string} kind Setting kind (boolean or locale).
   * @param {*} value Current value.
   * @returns {object} Button from button().
   */
  function settingButton(key, kind, value) {
    if (kind === 'boolean') {
      return buildSecondaryButton(
        tr(value ? 'values.on' : 'values.off'),
        `${COMMAND} set ${key} ${value ? 'off' : 'on'}`
      );
    }
    const label = queryText(tr(`settings.${key}.label`));
    const options = LOCALE_DEFINITIONS.map(
      (l) => `${queryText(l.nativeName || l.name)},${l.code}`
    ).join('|');
    return buildSecondaryButton(value, `${COMMAND} set ${key} ?{${label}|${options}}`);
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
        buildButtonRows(rows),
        buildButtonGrid([buildSecondaryButton(tr('buttons.menu'), COMMAND)], 1),
      ],
      { key: 'settings' }
    );
  }

  /**
   * Sends the command list, with a link to the Help handout.
   *
   * @returns {void}
   */
  function sendHelp() {
    const handout = findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME })[0];
    whisper(
      null,
      tr('titles.help'),
      [
        ...HELP_COMMANDS.map(([text, key]) =>
          buildCommandHelp(`${COMMAND} ${text}`.trim(), tr(`help.${key}`))
        ),
        // The translation keeps {handout}, which is then swapped for the link.
        `<div style="margin-top:6px">${escapeHtml(tr('help.handout')).replace('{handout}', journalLink(handout, HANDOUT_HELP_NAME))}</div>`,
      ],
      { key: 'help' }
    );
  }

  // The test cards: one of each kind of card the Mod Panel for Roll20 extension
  // handles, whispered to whoever asked for them (the GM, or a player when allowed).

  // Counts per player, for the status and note cards (kept until the sandbox restarts).
  const statusCounts = new Map();
  const noteCounts = new Map();

  // The text and choices of each wizard step.
  const WIZARD = [
    { text: 'test.wizardSize', choices: ['small', 'large'] },
    { text: 'test.wizardColour', choices: ['red', 'blue'] },
    { text: 'test.wizardConfirm', choices: ['confirm'] },
  ];

  /**
   * Adds one to a player's count and returns it.
   *
   * @param {Map<string, number>} counts Counts by player.
   * @param {string} playerId Roll20 player ID.
   * @returns {number} New count.
   */
  function bump(counts, playerId) {
    const n = (counts.get(playerId) || 0) + 1;
    counts.set(playerId, n);
    return n;
  }

  /**
   * Returns a whole number from 1 to max, with Roll20's own dice when there.
   *
   * @param {number} max Highest value.
   * @returns {number} Number.
   */
  function randomValue(max) {
    return typeof randomInteger === 'function' ? randomInteger(max) : max;
  }

  /**
   * Sends the test cards menu.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {boolean} gm Whether the player is a GM (gets a Menu button).
   * @returns {void}
   */
  function sendTestMenu(playerId, gm) {
    const buttons = [
      buildButton(tr('buttons.wizard'), `${COMMAND} test wizard 1`),
      buildSecondaryButton(tr('buttons.status'), `${COMMAND} test status`),
      buildSecondaryButton(tr('buttons.note'), `${COMMAND} test note`),
      buildSecondaryButton(tr('buttons.plain'), `${COMMAND} test plain`),
      buildSecondaryButton(tr('buttons.public'), `${COMMAND} test public`),
    ];
    if (gm) {
      buttons.push(buildSecondaryButton(tr('buttons.menu'), COMMAND));
    }
    whisper(
      playerId,
      tr('titles.test'),
      [`<div>${escapeHtml(tr('test.intro'))}</div>`, buildButtonGrid(buttons, 2)],
      {
        key: 'test',
      }
    );
  }

  /**
   * Sends one wizard step, or the finished card after the last step. Every
   * card has the key "wizard", so each replaces the one before in the panel.
   *
   * @param {string} playerId Roll20 player ID.
   * @param {number} step Step, from 1; past the last step means done.
   * @returns {void}
   */
  function sendWizard(playerId, step) {
    const title = tr('titles.wizard');
    if (step > WIZARD_STEPS) {
      whisper(
        playerId,
        title,
        [
          `<div>${rich('test.wizardDone')}</div>`,
          buildButtonGrid([buildButton(tr('buttons.startAgain'), `${COMMAND} test wizard 1`)], 1),
        ],
        { key: 'wizard' }
      );
      return;
    }
    const { text, choices } = WIZARD[step - 1];
    const next = `${COMMAND} test wizard ${step + 1}`;
    const buttons = choices.map((c) => buildButton(tr(`buttons.${c}`), next));
    buttons.push(buildSecondaryButton(tr('buttons.cancel'), `${COMMAND} test cancel`));
    whisper(
      playerId,
      title,
      [
        `<div>${escapeHtml(tr('test.wizardStep', { step, steps: WIZARD_STEPS, text: tr(text) }))}</div>`,
        buildButtonGrid(buttons, 2),
        buildNote(tr('test.wizardKeyNote')),
      ],
      { key: 'wizard' }
    );
  }

  /**
   * Sends the cancelled wizard card (same key, so it replaces the current step).
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {void}
   */
  function sendWizardCancelled(playerId) {
    whisper(
      playerId,
      tr('titles.wizard'),
      [
        `<div>${escapeHtml(tr('test.wizardCancelled'))}</div>`,
        buildButtonGrid([buildButton(tr('buttons.startAgain'), `${COMMAND} test wizard 1`)], 1),
      ],
      { key: 'wizard' }
    );
  }

  /**
   * Sends the status card. It has the key "status", so Refresh replaces it.
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {void}
   */
  function sendStatus(playerId) {
    const count = bump(statusCounts, playerId);
    whisper(
      playerId,
      tr('titles.status'),
      [
        `<div>${rich('test.status', { value: randomValue(STATUS_MAX), max: STATUS_MAX, count })}</div>`,
        buildButtonGrid([buildButton(tr('buttons.refresh'), `${COMMAND} test status`)], 1),
        buildNote(tr('test.statusNote')),
      ],
      { key: 'status' }
    );
  }

  /**
   * Sends a note. Notes have no key, so they stack in the panel.
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {void}
   */
  function sendNote(playerId) {
    const count = bump(noteCounts, playerId);
    whisper(playerId, tr('titles.note'), `<div>${escapeHtml(tr('test.note', { count }))}</div>`);
  }

  /**
   * Sends two unmarked whispers from a second sender, kept in the chat archive,
   * for the extension's any-Mod setting and sender lists. Roll20 leaves out the
   * sender's name on the second one.
   *
   * @param {string} playerId Roll20 player ID.
   * @returns {void}
   */
  function sendPlain(playerId) {
    whisperPlain(playerId, escapeHtml(tr('test.plainFirst', { sender: PLAIN_SENDER })));
    whisperPlain(playerId, escapeHtml(tr('test.plainSecond')));
  }

  /**
   * Sends a public message with no marker: the extension moves it only when set to
   * include Mods' public messages.
   *
   * @returns {void}
   */
  function sendPublic() {
    broadcast(tr('titles.publicCard'), `<div>${escapeHtml(tr('test.publicBody'))}</div>`);
  }

  // The !modpanel command.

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
    const value = rest.join(' ');
    const result = setConfigValue(key, value);
    if (!result.ok) {
      whisperError(null, tr('errors.badSetting', { key, value }), tr('errors.badSettingHint'));
      return;
    }
    if (key === 'language') {
      installHandouts();
    }
    sendSettingsMenu();
  }

  /**
   * Handles `journal`: rebuilds the Help handout.
   *
   * @returns {void}
   */
  function doJournal() {
    installHandouts();
    whisper(null, tr('titles.journal'), `<div>${escapeHtml(tr('journal.rebuilt'))}</div>`, {
      key: 'journal',
    });
  }

  // Test card parts, by the word after `test`.
  const TEST_PARTS = {
    wizard: (pid, arg) => sendWizard(pid, Math.max(1, Math.trunc(Number(arg)) || 1)),
    cancel: (pid) => sendWizardCancelled(pid),
    status: (pid) => sendStatus(pid),
    note: (pid) => sendNote(pid),
    plain: (pid) => sendPlain(pid),
    public: () => sendPublic(),
  };

  /**
   * Handles `test`: the test cards menu, or one test card.
   *
   * @param {string} pid Roll20 player ID.
   * @param {boolean} gm Whether the player is a GM (or another Mod).
   * @param {string[]} args Words after `test`.
   * @returns {void}
   */
  function doTest(pid, gm, args) {
    const part = toText(args[0]).toLowerCase();
    if (Object.hasOwn(TEST_PARTS, part)) {
      TEST_PARTS[part](pid, args[1]);
      return;
    }
    sendTestMenu(pid, gm);
  }

  // Commands only the GM (or another Mod) may use.
  const GM_COMMANDS = {
    '': () => sendMainMenu(),
    menu: () => sendMainMenu(),
    set: (args) => doSet(args),
    journal: () => doJournal(),
    help: () => sendHelp(),
  };
  GM_COMMANDS.settings = GM_COMMANDS.set;
  GM_COMMANDS.config = GM_COMMANDS.set;

  /**
   * Handles a command from a player who is not a GM: only the test cards, and
   * only when the GM allows it (`!modpanel` alone opens the test cards menu).
   *
   * @param {string} pid Roll20 player ID.
   * @param {string} sub Command word.
   * @param {string[]} args Words after it.
   * @returns {void}
   */
  function handlePlayer(pid, sub, args) {
    const testing = sub === 'test' || sub === '' || sub === 'menu';
    if (!testing) {
      whisperError(pid, tr('errors.gmOnly'));
      return;
    }
    if (!getConfig().allowPlayerTest) {
      whisperError(pid, tr('errors.playerTestOff'));
      return;
    }
    doTest(pid, false, sub === 'test' ? args : []);
  }

  /**
   * Handles one !modpanel message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function handleCommand(msg) {
    const words = toText(msg.content).split(/\s+/).slice(1);
    const sub = toText(words.shift()).toLowerCase();
    const pid = msg.playerid;
    if (!isGmOrMod(pid, API_PLAYER_ID)) {
      handlePlayer(pid, sub, words);
      return;
    }
    if (sub === 'test') {
      doTest(pid, true, words);
      return;
    }
    if (Object.hasOwn(GM_COMMANDS, sub)) {
      GM_COMMANDS[sub](words);
      return;
    }
    whisperError(null, tr('errors.unknownCommand', { command: sub }), `${COMMAND} help`);
    whisper(
      null,
      tr('titles.menu'),
      buildButtonGrid([buildButton(tr('buttons.menu'), COMMAND)], 1),
      {
        key: 'menu',
      }
    );
  }

  // The welcome card (first install) and the ready card (each sandbox start,
  // when the GM turns on "Show the ready message at load"). House pattern for
  // every Mod: off by default; Menu, Help, Settings and Hide-at-load buttons.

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
          helpHandoutButton(),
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
          buildButton(tr('buttons.test'), `${COMMAND} test`),
          helpHandoutButton(),
          buildSecondaryButton(tr('buttons.settings'), `${COMMAND} set`),
        ],
        2
      ),
      buildNote(tr('ready.hint', { setting: tr('settings.showReadyMessage.label') })),
    ];
  }

  /**
   * Whispers the GM the welcome card on first install, or the ready card when
   * the setting is on. Call once from the ready handler, after the Help handout
   * is made (so the Help button can open it).
   *
   * @returns {'welcome'|'ready'|''} Which card was sent.
   */
  function sendStartMessage() {
    const s = getState();
    if (!s.notices.installed) {
      s.notices.installed = true;
      whisper(null, SCRIPT_NAME, buildWelcomeBody(), { key: 'ready' });
      return 'welcome';
    }
    if (getConfig().showReadyMessage) {
      whisper(null, SCRIPT_NAME, buildReadyBody(), { key: 'ready' });
      return 'ready';
    }
    return '';
  }

  // ModPanel: the companion Mod to the Mod Panel for Roll20 browser extension.
  // Test cards for the extension, a Help handout, and an API that other Mods
  // use to mark their cards for the panel.

  let started = false;

  /**
   * Handles every chat message.
   *
   * @param {object} msg Roll20 chat message.
   * @returns {void}
   */
  function onChat(msg) {
    if (msg.type !== 'api') {
      return;
    }
    const content = toText(msg.content);
    if (content !== COMMAND && !content.startsWith(`${COMMAND} `)) {
      return;
    }
    try {
      handleCommand(msg);
    } catch (err) {
      log(`${SCRIPT_NAME}: ${err?.stack || err}`);
      whisperError(null, tr('errors.internal'));
    }
  }

  /**
   * Publishes ModPanel's API for other Mods. It needs no state, so it is
   * published as soon as the script loads, before any Mod's ready handler.
   *
   * @returns {void}
   */
  function publishApi() {
    globalThis.ModPanel = Object.freeze({
      version: SCRIPT_VERSION,
      MARKER_PREFIX,
      /**
       * Builds the hidden marker span for a card.
       *
       * @param {string} mod Mod id (letters, digits, - and _; anything else is removed).
       * @param {string} [key] Cards with the same mod and key replace each other.
       * @param {string} [title] Shown in the panel's card header.
       * @returns {string} The span, or an empty string when the mod id is empty.
       */
      tag(mod, key = '', title = '') {
        return tag(mod, key, title);
      },
    });
  }

  /**
   * Starts ModPanel once Roll20 is ready.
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
    // Rebuild the Help handout for a new version, a new language (set on the
    // Mod's page), or when it has been deleted.
    const built = `${SCRIPT_VERSION}|${getConfig().language}`;
    if (
      s.notices.handoutBuilt !== built ||
      !findObjs({ _type: 'handout', name: HANDOUT_HELP_NAME }).length
    ) {
      installHandouts();
      s.notices.handoutBuilt = built;
    }
    ensureHandoutIcons();
    on('chat:message', onChat);
    sendStartMessage();
    log(`${SCRIPT_NAME} ${SCRIPT_VERSION} ready: ${COMMAND}`);
  }

  publishApi();
  on('ready', start);
})();
